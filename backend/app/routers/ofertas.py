"""Ofertas de empleo de Panamá.

Lectura (pública): lista, conteo por fuente (para las pestañas LinkedIn · Glassdoor · BeBee · Otros) y demanda.
Escritura (solo n8n, con cabecera X-API-Key): ingestar desde Google Jobs o subir un lote ya armado.
"""
from __future__ import annotations

from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Query
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from .. import models, schemas
from ..config import settings
from ..db import get_db
from ..seguridad import clave_ingesta
from ..servicios import herramientas, rag
from ..servicios import ofertas as servicio
from ..servicios.fuentes import ETIQUETAS
from ..servicios.proveedores import ErrorProveedor

router = APIRouter(prefix='/ofertas', tags=['Ofertas de empleo'])


def _out(o: models.Oferta) -> dict:
    return {
        'id': o.id, 'url': o.url, 'titulo': o.titulo, 'empresa': o.empresa, 'ubicacion': o.ubicacion,
        'fuente': o.fuente, 'via': o.via, 'publicada': o.publicada, 'puestos': o.puesto_ids,
        'origen': o.origen, 'obtenida': o.obtenida, 'habilidades': o.habilidad_ids,
    }


@router.get('', response_model=list[schemas.OfertaOut])
def listar(
    puesto: str | None = None,
    fuente: str | None = Query(None, description='linkedin, glassdoor, bebee, computrabajo, konzerta, indeed u otros'),
    habilidad: str | None = None,
    origen: str = 'google_jobs',
    limite: int = Query(50, ge=1, le=200),
    db: Session = Depends(get_db),
):
    q = select(models.Oferta).where(models.Oferta.origen == origen)
    if puesto:
        q = q.where(models.Oferta.puestos.any(models.OfertaPuesto.posicion_id == puesto))
    if fuente:
        q = q.where(models.Oferta.fuente == fuente)
    if habilidad:
        q = q.where(models.Oferta.habilidades.any(models.OfertaHabilidad.habilidad_id == habilidad))
    return [_out(o) for o in db.scalars(q.order_by(models.Oferta.obtenida.desc(), models.Oferta.id.desc()).limit(limite))]


@router.get('/fuentes', response_model=list[schemas.FuenteConteo])
def por_fuente(puesto: str | None = None, origen: str = 'google_jobs', db: Session = Depends(get_db)):
    q = select(models.Oferta.fuente, func.count()).where(models.Oferta.origen == origen)
    if puesto:
        q = q.where(models.Oferta.puestos.any(models.OfertaPuesto.posicion_id == puesto))
    filas = db.execute(q.group_by(models.Oferta.fuente).order_by(func.count().desc())).all()
    return [{'fuente': f, 'etiqueta': ETIQUETAS.get(f, f), 'ofertas': n} for f, n in filas]


@router.get('/demanda', response_model=schemas.DemandaOut)
def demanda(puesto: str, origen: str = 'google_jobs', db: Session = Depends(get_db)):
    """«El 70 % de las ofertas de científico de datos en Panamá piden SQL». `enElPlan` dice si ya está en la ruta."""
    if db.get(models.Posicion, puesto) is None:
        raise HTTPException(404, f'No existe la posición «{puesto}»')
    return servicio.demanda(db, puesto, origen)


# ---------- Solo n8n ----------

@router.post('/ingestar', response_model=list[schemas.ResultadoIngesta], dependencies=[Depends(clave_ingesta)])
def ingestar(tareas: BackgroundTasks, puestos: list[str] | None = Query(None, description='Vacío = los 10 puestos'),
             db: Session = Depends(get_db)):
    """Busca en Google Jobs (JSearch o SerpApi) las ofertas de cada puesto en Panamá y guarda las nuevas.

    Cada puesto gasta 1 búsqueda del plan gratis.
    """
    q = select(models.Posicion)
    if puestos:
        q = q.where(models.Posicion.id.in_(puestos))
    resultados = []
    for p in db.scalars(q).all():
        try:
            crudas = servicio.buscar_en_proveedor(servicio.consulta_de(p))
        except ErrorProveedor as e:
            raise HTTPException(502, str(e)) from e
        r = servicio.guardar_ofertas(db, crudas, p.id, 'google_jobs', settings.pais_ofertas)
        resultados.append({'puesto_id': p.id, **r})
    tareas.add_task(_actualizar_rag)
    return resultados


@router.post('/lote', response_model=schemas.ResultadoIngesta, dependencies=[Depends(clave_ingesta)])
def subir_lote(lote: schemas.LoteOfertasIn, tareas: BackgroundTasks, db: Session = Depends(get_db)):
    """Para cuando n8n (u otro script) ya trae las ofertas armadas, o para cargar el respaldo de Kaggle."""
    if lote.puesto_id and db.get(models.Posicion, lote.puesto_id) is None:
        raise HTTPException(404, f'No existe la posición «{lote.puesto_id}»')
    r = servicio.guardar_ofertas(db, [o.model_dump() for o in lote.ofertas], lote.puesto_id, lote.origen, lote.pais)
    tareas.add_task(_actualizar_rag)
    return {'puesto_id': lote.puesto_id, **r}


def _actualizar_rag() -> None:
    """Las ofertas nuevas entran al RAG (solo se embeben las que cambiaron). Si Ollama está cerrado, quedan por palabras."""
    with herramientas.fabrica_sesion() as db:  # la misma base que usan las herramientas (en pruebas, la de memoria)
        rag.indexar(db)


@router.post('/reextraer', dependencies=[Depends(clave_ingesta)])
def reextraer(db: Session = Depends(get_db)) -> dict:
    """Revisa otra vez todas las ofertas (después de mejorar los alias o las reglas de títulos)."""
    return servicio.reextraer(db)
