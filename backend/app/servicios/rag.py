"""RAG de SkillMap (Lab 6): busca en el conocimiento propio de la app antes de pedirle algo al modelo.

Fuentes (tabla `fragmentos`): habilidades (resumen + temas), tarjetas de repaso, preguntas de entrevista con su
respuesta modelo, recursos (certificaciones, libros, práctica), términos del glosario, ofertas de Panamá y puestos.

- Embeddings: Ollama local con `nomic-embed-text` (768 dimensiones, gratis, sin internet).
- Búsqueda: PostgreSQL + pgvector (`<=>`, distancia coseno) o, en SQLite, coseno en Python.
- Sin Ollama (o sin índice de vectores): BM25 por palabras clave. Nunca deja a los agentes sin contexto.

Indexar (o actualizar; solo vuelve a embeber lo que cambió):  uv run python -m app.indexar_rag
"""
from __future__ import annotations

import hashlib
import math
import re
import time
from collections import Counter
from collections.abc import Iterator
from dataclasses import dataclass

import httpx
from sqlalchemy import bindparam, delete, select, text
from sqlalchemy.orm import Session

from .. import models
from ..config import settings
from ..vectores import texto_vector
from .extraccion import extraer_habilidades, normalizar

TIPOS = ('habilidad', 'tarjeta', 'pregunta', 'recurso', 'termino', 'oferta', 'puesto')
MAX_TEXTO = 2000  # nomic-embed-text en Ollama usa 2048 tokens de contexto; 2000 caracteres caben de sobra
LOTE = 48


class SinEmbeddings(RuntimeError):
    pass


@dataclass
class Doc:
    tipo: str
    ref: str
    titulo: str
    texto: str
    habilidad_id: str = ''
    posicion_id: str = ''

    @property
    def huella(self) -> str:
        return hashlib.sha256(f'{self.titulo}\n{self.texto}'.encode()).hexdigest()


# ---------- Documentos ----------

def documentos(db: Session) -> Iterator[Doc]:
    habs = {h.id: h for h in db.scalars(select(models.Habilidad))}
    for h in habs.values():
        temas = '; '.join(f'{r["nombre"]}: {", ".join(r["temas"])}' for r in h.ramas)
        previas = ', '.join(habs[r].nombre for r in h.req if r in habs)
        yield Doc('habilidad', h.id, h.nombre, f'{h.nombre} ({h.cat}). {h.resumen} Temas: {temas}.'
                  + (f' Requiere: {previas}.' if previas else '') + f' Unas {h.horas} horas.', habilidad_id=h.id)
    for p in db.scalars(select(models.Posicion)):
        nombres = ', '.join(habs[x].nombre for x in p.habilidades if x in habs)
        yield Doc('puesto', p.id, p.nombre, f'Puesto: {p.nombre}. {p.resumen} Habilidades: {nombres}.', posicion_id=p.id)
    for t in db.scalars(select(models.Tarjeta)):
        nombre = habs[t.habilidad_id].nombre if t.habilidad_id in habs else t.habilidad_id
        yield Doc('tarjeta', str(t.id), t.pregunta, f'{nombre} · {t.rama}. {t.pregunta} {t.respuesta}', habilidad_id=t.habilidad_id)
    for q in db.scalars(select(models.PreguntaEntrevista)):
        yield Doc('pregunta', str(q.id), q.pregunta, f'Pregunta de entrevista ({q.area}, {q.nivel}): {q.pregunta} '
                  f'Respuesta modelo: {q.respuesta} Puntos clave: {"; ".join(q.puntos)}', habilidad_id=q.habilidad_id, posicion_id=q.posicion_id)
    for r in db.scalars(select(models.Recurso)):
        d = r.datos
        titulo = d.get('nombre') or d.get('titulo') or 'Recurso'
        detalle = ' · '.join(str(d[k]) for k in ('emisor', 'autor', 'nivel', 'precio', 'costo', 'que', 'nota', 'url') if d.get(k))
        cuerpo = f'Recurso ({r.tipo}): {titulo}. {detalle}'
        hab = sorted(extraer_habilidades(cuerpo))
        yield Doc('recurso', str(r.id), titulo, cuerpo, habilidad_id=hab[0] if len(hab) == 1 else '', posicion_id=r.posicion_id)
    for g in db.scalars(select(models.Termino)):
        yield Doc('termino', str(g.id), g.termino, f'{g.termino}: {g.definicion}', habilidad_id=g.habilidad_id)
    for o in db.scalars(select(models.Oferta)):
        yield Doc('oferta', str(o.id), f'{o.titulo} · {o.empresa}', f'Oferta en {o.ubicacion or o.pais}: {o.titulo} en {o.empresa}. {o.descripcion}',
                  posicion_id=o.puesto_ids[0] if o.puesto_ids else '')


# ---------- Embeddings ----------

# En Windows, conectarse a un puerto cerrado tarda ~2,2 s en fallar. Sin esto, cada búsqueda con Ollama cerrado
# perdía ese tiempo (medido con Playwright: 8 búsquedas del Planificador = ~17 s de un plan de 24 s).
# Tras un fallo de conexión se va directo a palabras clave durante REINTENTO_OLLAMA segundos.
REINTENTO_OLLAMA = 60
_ollama_caido_hasta = 0.0


def embeber(textos: list[str], consulta: bool = False, forzar: bool = False) -> list[list[float]]:
    """nomic-embed-text pide un prefijo según el uso. Devuelve vectores normalizados (coseno = producto punto).
    `forzar` prueba la conexión aunque Ollama haya fallado hace poco."""
    global _ollama_caido_hasta
    if not forzar and time.monotonic() < _ollama_caido_hasta:
        raise SinEmbeddings('Ollama no respondía hace un momento: se usan palabras clave')
    prefijo = 'search_query: ' if consulta else 'search_document: '
    try:
        r = httpx.post(f'{settings.ollama_url}/api/embed', timeout=httpx.Timeout(120, connect=5),
                       json={'model': settings.rag_modelo, 'input': [prefijo + t[:MAX_TEXTO] for t in textos]})
    except (httpx.ConnectError, httpx.ConnectTimeout) as e:
        _ollama_caido_hasta = time.monotonic() + REINTENTO_OLLAMA
        raise SinEmbeddings(f'Ollama no responde: {e}') from e
    except httpx.HTTPError as e:
        raise SinEmbeddings(f'Ollama no responde: {e}') from e
    _ollama_caido_hasta = 0.0
    if r.status_code != 200:
        raise SinEmbeddings(f'Ollama respondió {r.status_code}: {r.text[:150]} (¿falta «ollama pull {settings.rag_modelo}»?)')
    return [_normalizar(v) for v in r.json()['embeddings']]


def _normalizar(v: list[float]) -> list[float]:
    n = math.sqrt(sum(x * x for x in v)) or 1.0
    return [x / n for x in v]


# ---------- Indexar ----------

def indexar(db: Session, con_embeddings: bool = True, avance=None) -> dict:
    """Arma o actualiza la tabla `fragmentos`. Lo que no cambió (misma huella y ya con vector) no se vuelve a embeber."""
    existentes = {(f.tipo, f.ref): f for f in db.scalars(select(models.Fragmento))}
    nuevos = {}
    for d in documentos(db):
        nuevos[(d.tipo, d.ref)] = d
    borrados = [f.id for k, f in existentes.items() if k not in nuevos]
    if borrados:
        db.execute(delete(models.Fragmento).where(models.Fragmento.id.in_(borrados)))

    por_embeber: list[models.Fragmento] = []
    for k, d in nuevos.items():
        f = existentes.get(k)
        if f is None:
            f = models.Fragmento(tipo=d.tipo, ref=d.ref)
            db.add(f)
        cambio = f.huella != d.huella
        f.titulo, f.texto, f.habilidad_id, f.posicion_id, f.huella = d.titulo[:300], d.texto, d.habilidad_id, d.posicion_id, d.huella
        if cambio:
            f.embedding = None
        if f.embedding is None:
            por_embeber.append(f)
    db.flush()

    con_vector, error = 0, None
    if con_embeddings and por_embeber:
        try:
            for i in range(0, len(por_embeber), LOTE):
                lote = por_embeber[i:i + LOTE]
                for f, v in zip(lote, embeber([f.texto for f in lote])):
                    f.embedding = v
                con_vector += len(lote)
                db.commit()
                if avance:
                    avance(con_vector, len(por_embeber))
        except SinEmbeddings as e:
            error = str(e)
    db.commit()
    _CACHE.clear()
    sin_vector = len(db.scalars(select(models.Fragmento.id).where(models.Fragmento.embedding.is_(None))).all())
    return {'fragmentos': len(nuevos), 'embebidos_ahora': con_vector, 'sin_vector': sin_vector, 'borrados': len(borrados),
            'por_tipo': dict(Counter(k[0] for k in nuevos)), 'error': error}


# ---------- Buscar ----------

_CACHE: dict = {}  # se limpia al indexar


def _es_postgres(db: Session) -> bool:
    return db.get_bind().dialect.name == 'postgresql'


def _filtros(tipos, habilidad, posicion):
    conds = []
    if tipos:
        conds.append(models.Fragmento.tipo.in_(list(tipos)))
    if habilidad:
        conds.append(models.Fragmento.habilidad_id == habilidad)
    if posicion:
        conds.append(models.Fragmento.posicion_id == posicion)
    return conds


def _resultado(f: models.Fragmento, score: float, metodo: str) -> dict:
    return {'tipo': f.tipo, 'ref': f.ref, 'titulo': f.titulo, 'texto': f.texto[:600], 'habilidad': f.habilidad_id or None,
            'posicion': f.posicion_id or None, 'score': round(score, 4), 'metodo': metodo}


def _vectorial(db: Session, qv: list[float], conds, k: int) -> list[dict]:
    if _es_postgres(db):
        where = ' AND '.join(['embedding IS NOT NULL'] + [str(c.compile(dialect=db.get_bind().dialect, compile_kwargs={'literal_binds': True})) for c in conds])
        filas = db.execute(text(f'SELECT id, 1 - (embedding <=> CAST(:q AS vector)) AS sim FROM fragmentos WHERE {where} '
                                'ORDER BY embedding <=> CAST(:q AS vector) LIMIT :k').bindparams(bindparam('q'), bindparam('k')),
                           {'q': texto_vector(qv), 'k': k}).all()
        frags = {f.id: f for f in db.scalars(select(models.Fragmento).where(models.Fragmento.id.in_([i for i, _ in filas])))}
        return [_resultado(frags[i], s, 'vector') for i, s in filas]
    # SQLite: coseno en Python sobre los vectores en memoria (se cargan una vez).
    clave = ('vec', db.get_bind().url.render_as_string())
    if clave not in _CACHE:
        _CACHE[clave] = [(f.id, f.tipo, f.habilidad_id, f.posicion_id, f.embedding)
                         for f in db.scalars(select(models.Fragmento).where(models.Fragmento.embedding.is_not(None)))]
    ids = None
    if conds:
        ids = set(db.scalars(select(models.Fragmento.id).where(*conds)))
    puntajes = [(sum(a * b for a, b in zip(qv, v)), i) for i, _, _, _, v in _CACHE[clave] if ids is None or i in ids]
    mejores = sorted(puntajes, reverse=True)[:k]
    frags = {f.id: f for f in db.scalars(select(models.Fragmento).where(models.Fragmento.id.in_([i for _, i in mejores])))}
    return [_resultado(frags[i], s, 'vector') for s, i in mejores]


_PALABRA = re.compile(r'[a-z0-9+#]+')
_VACIAS = {
    'de', 'la', 'el', 'los', 'las', 'un', 'una', 'y', 'o', 'en', 'para', 'por', 'con', 'que', 'del', 'al', 'se', 'es',
    'su', 'sus', 'como', 'a', 'lo', 'mas', 'the', 'of', 'and', 'to', 'in', 'for', 'on', 'with', 'is',
}


def _tokens(t: str) -> list[str]:
    return [w for w in _PALABRA.findall(normalizar(t)) if w not in _VACIAS and len(w) > 1]


def _bm25(db: Session, consulta: str, conds, k: int) -> list[dict]:
    """Respaldo sin embeddings: BM25 clásico (k1=1.5, b=0.75) sobre título + texto."""
    clave = ('bm25', db.get_bind().url.render_as_string())
    if clave not in _CACHE:
        docs = [(f.id, Counter(_tokens(f.titulo + ' ' + f.titulo + ' ' + f.texto))) for f in db.scalars(select(models.Fragmento))]
        df = Counter(w for _, c in docs for w in c)
        prom = sum(sum(c.values()) for _, c in docs) / max(len(docs), 1)
        _CACHE[clave] = (docs, df, prom)
    docs, df, prom = _CACHE[clave]
    n = len(docs)
    q = set(_tokens(consulta))
    ids = set(db.scalars(select(models.Fragmento.id).where(*conds))) if conds else None
    puntajes = []
    for i, c in docs:
        if ids is not None and i not in ids:
            continue
        largo = sum(c.values())
        s = 0.0
        for w in q:
            if w in c:
                idf = math.log(1 + (n - df[w] + 0.5) / (df[w] + 0.5))
                s += idf * c[w] * 2.5 / (c[w] + 1.5 * (0.25 + 0.75 * largo / prom))
        if s > 0:
            puntajes.append((s, i))
    mejores = sorted(puntajes, reverse=True)[:k]
    frags = {f.id: f for f in db.scalars(select(models.Fragmento).where(models.Fragmento.id.in_([i for _, i in mejores])))}
    return [_resultado(frags[i], s, 'palabras') for s, i in mejores]


def buscar(db: Session, consulta: str, tipos: list[str] | tuple | None = None, k: int = 5,
           habilidad: str | None = None, posicion: str | None = None) -> list[dict]:
    """Los k fragmentos más parecidos a la consulta. Usa vectores si hay; si no, palabras clave."""
    consulta = consulta.strip()[:1000]
    if not consulta:
        return []
    conds = _filtros(tipos, habilidad, posicion)
    hay_vectores = db.scalar(select(models.Fragmento.id).where(models.Fragmento.embedding.is_not(None)).limit(1)) is not None
    if hay_vectores:
        try:
            return _vectorial(db, embeber([consulta], consulta=True)[0], conds, k)
        except SinEmbeddings:
            pass
    return _bm25(db, consulta, conds, k)


def estado(db: Session) -> dict:
    total = len(db.scalars(select(models.Fragmento.id)).all())
    con_vector = len(db.scalars(select(models.Fragmento.id).where(models.Fragmento.embedding.is_not(None))).all())
    try:
        embeber(['prueba'], consulta=True, forzar=True)
        ollama = True
    except SinEmbeddings:
        ollama = False
    return {'fragmentos': total, 'conVector': con_vector, 'modelo': settings.rag_modelo, 'ollama': ollama,
            'base': 'pgvector' if _es_postgres(db) else 'sqlite (coseno en Python)',
            'metodo': 'vector' if con_vector and ollama else 'palabras'}
