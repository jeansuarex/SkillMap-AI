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
from .relevancia import es_del_puesto


def guardar_ofertas(db: Session, crudas: list[dict], puesto_id: str | None, origen: str, pais: str) -> dict:
    """Inserta las ofertas nuevas (la URL es la llave) y les asigna habilidades.

    Si la oferta ya existía (salió buscando otro puesto), no se duplica: solo se le agrega este puesto.
    Las de Google Jobs cuyo título no es del puesto (ruido de la búsqueda) se descartan.
    """
    validas = set(db.scalars(select(models.Habilidad.id)))
    urls = [c['url'] for c in crudas]
    existentes = {o.url: o for o in db.scalars(select(models.Oferta).where(models.Oferta.url.in_(urls)))} if urls else {}
    nuevas = repetidas = descartadas = 0
    for c in crudas:
        if origen == 'google_jobs' and not es_del_puesto(c.get('titulo') or '', puesto_id):
            descartadas += 1
            continue
        if c['url'] in existentes:
            o = existentes[c['url']]
            if puesto_id and puesto_id not in o.puesto_ids:
                o.puestos.append(models.OfertaPuesto(posicion_id=puesto_id))
            repetidas += 1
            continue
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
            origen=origen,
        )
        if puesto_id:
            o.puestos = [models.OfertaPuesto(posicion_id=puesto_id)]
        texto = f"{o.titulo}\n{o.descripcion}"
        o.habilidades = [models.OfertaHabilidad(habilidad_id=h) for h in sorted(extraer_habilidades(texto, validas))]
        db.add(o)
        existentes[o.url] = o
        nuevas += 1
    db.commit()
    return {'nuevas': nuevas, 'repetidas': repetidas, 'descartadas': descartadas}


def reextraer(db: Session) -> dict:
    """Vuelve a revisar todas las ofertas después de mejorar los alias o las reglas de títulos:
    detecta otra vez sus habilidades, les quita los puestos que no les corresponden y borra
    las de Google Jobs que se quedan sin ningún puesto."""
    validas = set(db.scalars(select(models.Habilidad.id)))
    revisadas = borradas = 0
    for o in db.scalars(select(models.Oferta)).all():
        if o.origen == 'google_jobs':
            o.puestos = [p for p in o.puestos if es_del_puesto(o.titulo, p.posicion_id)]
            if not o.puestos:
                db.delete(o)
                borradas += 1
                continue
        nuevas = extraer_habilidades(f"{o.titulo}\n{o.descripcion}", validas)
        o.habilidades = [models.OfertaHabilidad(habilidad_id=h) for h in sorted(nuevas)]
        revisadas += 1
    db.commit()
    return {'revisadas': revisadas, 'borradas': borradas}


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
    filtro = (models.Oferta.puestos.any(models.OfertaPuesto.posicion_id == puesto_id), models.Oferta.origen == origen)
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
