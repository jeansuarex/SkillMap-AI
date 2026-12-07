"""Herramientas de SkillMap: lo que los agentes (y cualquier cliente MCP, como Claude Desktop) pueden consultar.

Son funciones normales que devuelven dict/list JSON. El servidor MCP (app/mcp_servidor.py) las publica tal cual,
y los agentes las llaman A TRAVÉS de MCP (app/servicios/mcp_cliente.py), así una sola definición sirve para los dos.

Todas son de solo lectura: ninguna herramienta cambia datos del usuario.
"""
from __future__ import annotations

from collections.abc import Callable
from contextlib import contextmanager

from sqlalchemy import select
from sqlalchemy.orm import Session

from .. import models
from ..db import SessionLocal
from . import dominio, rag
from . import ofertas as servicio_ofertas

# Las pruebas la cambian por su base en memoria.
fabrica_sesion: Callable[[], Session] = SessionLocal


@contextmanager
def _db():
    with fabrica_sesion() as db:
        yield db


def listar_puestos() -> list[dict]:
    """Los puestos del catálogo con su id, nombre, resumen y cuántas habilidades piden."""
    with _db() as db:
        return [{'id': p.id, 'nombre': p.nombre, 'resumen': p.resumen, 'habilidades': len(p.habilidades)}
                for p in db.scalars(select(models.Posicion))]


def ver_puesto(posicion_id: str) -> dict:
    """Un puesto con sus habilidades en orden (id, nombre, nivel 1-3 y horas de estudio)."""
    with _db() as db:
        p = db.get(models.Posicion, posicion_id)
        if p is None:
            return {'error': f'No existe el puesto «{posicion_id}»'}
        habs = {h.id: h for h in db.scalars(select(models.Habilidad).where(models.Habilidad.id.in_(p.habilidades)))}
        return {'id': p.id, 'nombre': p.nombre, 'resumen': p.resumen,
                'habilidades': [{'id': h, 'nombre': habs[h].nombre, 'nivel': habs[h].nivel, 'horas': habs[h].horas}
                                for h in p.habilidades if h in habs]}


def ver_habilidad(habilidad_id: str) -> dict:
    """Detalle de una habilidad: resumen, temas por rama, prerrequisitos y horas."""
    with _db() as db:
        h = db.get(models.Habilidad, habilidad_id)
        if h is None:
            return {'error': f'No existe la habilidad «{habilidad_id}»'}
        return {'id': h.id, 'nombre': h.nombre, 'categoria': h.cat, 'nivel': h.nivel, 'horas': h.horas,
                'requiere': h.req, 'resumen': h.resumen, 'ramas': h.ramas}


def calcular_ruta(posiciones: list[str], dominadas: list[str] | None = None, basicas: list[str] | None = None) -> dict:
    """Ruta de estudio para 1 a 3 puestos, en orden de prerrequisitos, con las horas que faltan
    (lo dominado no cuenta; lo básico cuenta la mitad). Es código exacto, sin IA."""
    with _db() as db:
        cat = dominio.cargar_catalogo(db)
    ids = [p for p in dict.fromkeys(posiciones) if p in cat.posiciones][:3]
    if not ids:
        return {'error': 'Ningún puesto válido', 'fases': []}
    hechas, saberes = set(dominadas or []), {h: 'basico' for h in basicas or []}
    ruta = dominio.calcular_ruta(ids, cat)
    fases = [{'titulo': f['titulo'], 'habilidades': [
        {'id': h, 'nombre': cat.habilidades[h]['nombre'], 'estado': dominio.estado_saber(h, hechas, saberes),
         'horas': cat.habilidades[h]['horas'], 'horasPendientes': dominio.horas_pendientes(h, hechas, saberes, cat)}
        for h in f['habilidades']]} for f in ruta['fases']]
    lista = [h for f in ruta['fases'] for h in f['habilidades']]
    return {'posiciones': ids, 'fases': fases, **dominio.avance(lista, hechas, saberes, cat)}


def ordenar_habilidades(habilidades: list[str], dominadas: list[str] | None = None, basicas: list[str] | None = None) -> dict:
    """Ordena una lista libre de habilidades por prerrequisitos (agrega las previas que falten del catálogo)
    y da las horas pendientes. Sirve para un puesto que no está en el catálogo."""
    with _db() as db:
        cat = dominio.cargar_catalogo(db)
    hechas, saberes = set(dominadas or []), {h: 'basico' for h in basicas or []}
    pedidas = [h for h in dict.fromkeys(habilidades) if h in cat.habilidades]
    orden: list[str] = []
    vistas: set[str] = set()

    def visitar(h: str) -> None:
        if h in vistas:
            return
        vistas.add(h)
        for r in cat.habilidades[h]['req']:
            if r in cat.habilidades:
                visitar(r)
        orden.append(h)

    for h in sorted(pedidas, key=lambda h: cat.habilidades[h]['nivel']):
        visitar(h)
    items = [{'id': h, 'nombre': cat.habilidades[h]['nombre'], 'estado': dominio.estado_saber(h, hechas, saberes),
              'horas': cat.habilidades[h]['horas'], 'horasPendientes': dominio.horas_pendientes(h, hechas, saberes, cat),
              'previa': h not in pedidas} for h in orden]
    return {'fases': [{'titulo': 'Ruta del puesto', 'habilidades': items}], **dominio.avance(orden, hechas, saberes, cat)}


def buscar_conocimiento(consulta: str, tipos: list[str] | None = None, k: int = 5,
                        habilidad: str | None = None, posicion: str | None = None) -> list[dict]:
    """RAG: los fragmentos más parecidos a la consulta. tipos: habilidad, tarjeta, pregunta, recurso, termino, oferta, puesto."""
    tipos = [t for t in (tipos or []) if t in rag.TIPOS] or None
    with _db() as db:
        return rag.buscar(db, consulta, tipos, max(1, min(k, 20)), habilidad, posicion)


def recursos_para(habilidad_id: str, k: int = 3) -> list[dict]:
    """Certificaciones, libros y sitios de práctica que más sirven para una habilidad (búsqueda semántica)."""
    with _db() as db:
        h = db.get(models.Habilidad, habilidad_id)
        if h is None:
            return []
        temas = ', '.join(t for r in h.ramas[:3] for t in r['temas'][:2])
        posiciones = [p.posicion_id for p in db.scalars(select(models.PosicionHabilidad).where(models.PosicionHabilidad.habilidad_id == h.id))]
        encontrados = rag.buscar(db, f'Aprender {h.nombre}: {temas}', ['recurso'], k * 4)
    # Primero los de un puesto que pide la habilidad; sin repetir el mismo recurso de dos puestos.
    encontrados.sort(key=lambda r: (r['posicion'] not in posiciones, -r['score']))
    vistos, res = set(), []
    for r in encontrados:
        if r['titulo'] not in vistos:
            vistos.add(r['titulo'])
            res.append({'ref': r['ref'], 'titulo': r['titulo'], 'detalle': r['texto'], 'score': r['score']})
    return res[:k]


def demanda_en_ofertas(posicion_id: str) -> dict:
    """Qué % de las ofertas de ese puesto en Panamá pide cada habilidad (de las ofertas guardadas)."""
    with _db() as db:
        if db.get(models.Posicion, posicion_id) is None:
            return {'error': f'No existe el puesto «{posicion_id}»'}
        return servicio_ofertas.demanda(db, posicion_id)


def preguntas_de_habilidad(habilidad_id: str, k: int = 3) -> list[dict]:
    """Algunas preguntas de entrevista que evalúan esa habilidad (sin la respuesta modelo)."""
    with _db() as db:
        q = db.scalars(select(models.PreguntaEntrevista).where(models.PreguntaEntrevista.habilidad_id == habilidad_id)
                       .order_by(models.PreguntaEntrevista.nivel).limit(max(1, min(k, 10))))
        return [{'id': p.id, 'pregunta': p.pregunta, 'nivel': p.nivel, 'puesto': p.posicion_id} for p in q]


TODAS = [listar_puestos, ver_puesto, ver_habilidad, calcular_ruta, ordenar_habilidades, buscar_conocimiento,
         recursos_para, demanda_en_ofertas, preguntas_de_habilidad]
