"""Guardar ofertas (sin repetir), detectar sus habilidades y calcular la demanda por puesto."""
from __future__ import annotations

from collections import Counter

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from .. import models
from ..config import settings
from . import proveedores
from .extraccion import extraer_habilidades
from .fuentes import normalizar_fuente


def guardar_ofertas(db: Session, crudas: list[dict], puesto_id: str | None, origen: str, pais: str) -> dict:
    """Inserta las ofertas nuevas (la URL es la llave) y les asigna habilidades. Devuelve cuántas entraron."""
    validas = set(db.scalars(select(models.Habilidad.id)))
    urls = [c['url'] for c in crudas]
    existentes = set(db.scalars(select(models.Oferta.url).where(models.Oferta.url.in_(urls)))) if urls else set()
    nuevas = repetidas = 0
    vistas: set[str] = set()
    for c in crudas:
        if c['url'] in existentes or c['url'] in vistas:
            repetidas += 1
            continue
        vistas.add(c['url'])
        o = models.Oferta(
            url=c['url'][:1000],
            titulo=(c.get('titulo') or '')[:300],
            empresa=(c.get('empresa') or '')[:200],
            ubicacion=(c.get('ubicacion') or '')[:200],
            pais=pais,
            via=(c.get('via') or '')[:200],
            fuente=normalizar_fuente(c.get('via')),
            publicada=(c.get('publicada') or '')[:60],
            descripcion=c.get('descripcion') or '',
            puesto_id=puesto_id,
            origen=origen,
        )
        texto = f"{o.titulo}\n{o.descripcion}"
        o.habilidades = [models.OfertaHabilidad(habilidad_id=h) for h in sorted(extraer_habilidades(texto, validas))]
        db.add(o)
        nuevas += 1
    db.commit()
    return {'nuevas': nuevas, 'repetidas': repetidas}


def reextraer(db: Session) -> int:
    """Vuelve a detectar las habilidades de todas las ofertas (por ejemplo, después de mejorar los alias)."""
    validas = set(db.scalars(select(models.Habilidad.id)))
    n = 0
    for o in db.scalars(select(models.Oferta)):
        nuevas = extraer_habilidades(f"{o.titulo}\n{o.descripcion}", validas)
        o.habilidades = [models.OfertaHabilidad(habilidad_id=h) for h in sorted(nuevas)]
        n += 1
    db.commit()
    return n


def consulta_de(posicion: models.Posicion) -> str:
    return f'{posicion.nombre} {settings.pais_ofertas}'


def buscar_en_proveedor(consulta: str) -> list[proveedores.OfertaCruda]:
    if settings.proveedor_ofertas == 'serpapi':
        if not settings.serpapi_api_key:
            raise proveedores.ErrorProveedor('Falta SERPAPI_API_KEY en backend/.env')
        return proveedores.buscar_serpapi(consulta, settings.pais_ofertas, settings.serpapi_api_key)
    if not settings.jsearch_api_key:
        raise proveedores.ErrorProveedor('Falta JSEARCH_API_KEY en backend/.env')
    return proveedores.buscar_jsearch(consulta, settings.pais_codigo, settings.jsearch_api_key)


def demanda(db: Session, puesto_id: str, origen: str = 'google_jobs') -> dict:
    """Qué % de las ofertas de un puesto pide cada habilidad."""
    filtro = (models.Oferta.puesto_id == puesto_id, models.Oferta.origen == origen)
    total = db.scalar(select(func.count()).select_from(models.Oferta).where(*filtro)) or 0
    filas = db.execute(
        select(models.OfertaHabilidad.habilidad_id, func.count())
        .join(models.Oferta, models.Oferta.id == models.OfertaHabilidad.oferta_id)
        .where(*filtro)
        .group_by(models.OfertaHabilidad.habilidad_id)
    ).all()
    conteo = Counter(dict(filas))
    pos = db.get(models.Posicion, puesto_id)
    del_puesto = set(pos.habilidades) if pos else set()
    habilidades = [
        {'habilidad': h, 'ofertas': n, 'pct': round(n / total * 100) if total else 0, 'en_el_plan': h in del_puesto}
        for h, n in conteo.most_common()
    ]
    return {'puesto': puesto_id, 'origen': origen, 'total_ofertas': total, 'habilidades': habilidades}
