"""Catálogo: lo que hoy está fijo en src/data/. Es público (no pide sesión)."""
from __future__ import annotations

from collections import defaultdict
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select
from sqlalchemy.orm import Session

from .. import models, schemas
from ..db import get_db

router = APIRouter(tags=['Catálogo'])


def _posicion(db: Session, pid: str) -> models.Posicion:
    p = db.get(models.Posicion, pid)
    if p is None:
        raise HTTPException(404, f'No existe la posición «{pid}»')
    return p


@router.get('/posiciones', response_model=list[schemas.PosicionOut])
def listar_posiciones(db: Session = Depends(get_db)):
    return db.scalars(select(models.Posicion)).all()


@router.get('/posiciones/{pid}', response_model=schemas.PosicionOut)
def ver_posicion(pid: str, db: Session = Depends(get_db)):
    return _posicion(db, pid)


@router.get('/habilidades', response_model=dict[str, schemas.HabilidadOut])
def listar_habilidades(db: Session = Depends(get_db)):
    """Diccionario id → habilidad, igual que HABILIDADES en el front."""
    return {h.id: h for h in db.scalars(select(models.Habilidad))}


@router.get('/habilidades/{hid}', response_model=schemas.HabilidadDetalle)
def ver_habilidad(hid: str, db: Session = Depends(get_db)):
    """Todo lo del modal de una habilidad: resumen, ramas con temas, tarjetas y qué puestos la piden."""
    h = db.get(models.Habilidad, hid)
    if h is None:
        raise HTTPException(404, f'No existe la habilidad «{hid}»')
    tarjetas = db.scalars(select(models.Tarjeta).where(models.Tarjeta.habilidad_id == hid).order_by(models.Tarjeta.orden)).all()
    posiciones = db.scalars(select(models.PosicionHabilidad.posicion_id).where(models.PosicionHabilidad.habilidad_id == hid)).all()
    return {
        'id': h.id, 'nombre': h.nombre, 'cat': h.cat, 'nivel': h.nivel, 'horas': h.horas, 'req': h.req,
        'resumen': h.resumen, 'ramas': h.ramas, 'tarjetas': tarjetas, 'posiciones': posiciones,
    }


@router.get('/posiciones/{pid}/preguntas', response_model=list[schemas.PreguntaOut])
def preguntas_de_entrevista(
    pid: str,
    nivel: Literal['basica', 'intermedia', 'avanzada'] | None = None,
    area: str | None = None,
    tipo: Literal['tecnica', 'conductual'] | None = None,
    db: Session = Depends(get_db),
):
    _posicion(db, pid)
    q = select(models.PreguntaEntrevista).where(models.PreguntaEntrevista.posicion_id == pid)
    if nivel:
        q = q.where(models.PreguntaEntrevista.nivel == nivel)
    if area:
        q = q.where(models.PreguntaEntrevista.area == area)
    if tipo:
        q = q.where(models.PreguntaEntrevista.tipo == tipo)
    return db.scalars(q.order_by(models.PreguntaEntrevista.orden)).all()


@router.get('/posiciones/{pid}/recursos')
def recursos(pid: str, db: Session = Depends(get_db)) -> dict[str, list[dict]]:
    """{certificaciones: [...], libros: [...], practica: [...]}, igual que RECURSOS[pid] en el front."""
    _posicion(db, pid)
    res: dict[str, list[dict]] = defaultdict(list)
    for r in db.scalars(select(models.Recurso).where(models.Recurso.posicion_id == pid).order_by(models.Recurso.tipo, models.Recurso.orden)):
        res[r.tipo].append(r.datos)
    return res


@router.get('/glosario', response_model=list[schemas.TerminoOut])
def glosario(habilidades: list[str] | None = Query(None, description='Filtra por habilidad (se puede repetir)'), db: Session = Depends(get_db)):
    q = select(models.Termino)
    if habilidades:
        q = q.where(models.Termino.habilidad_id.in_(habilidades))
    return [{'habilidad': t.habilidad_id, 'termino': t.termino, 'definicion': t.definicion} for t in db.scalars(q.order_by(models.Termino.id))]


@router.get('/proximamente', response_model=list[schemas.PuestoProximoOut])
def proximamente(db: Session = Depends(get_db)):
    return db.scalars(select(models.PuestoProximo).order_by(models.PuestoProximo.orden)).all()
