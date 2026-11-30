"""Mapa y ruta para cualquier combinación de puestos (sirve para Explorar, sin sesión)."""
from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from .. import schemas
from ..db import get_db
from ..servicios import dominio

router = APIRouter(prefix='/plan', tags=['Plan'])


def _ids(ids: list[str], cat: dominio.Catalogo) -> list[str]:
    faltan = [i for i in ids if i not in cat.posiciones]
    if faltan:
        raise HTTPException(404, f'No existen las posiciones: {", ".join(faltan)}')
    if len(ids) > 3:
        raise HTTPException(422, 'Máximo 3 posiciones')
    return list(dict.fromkeys(ids))  # sin repetidos, en orden


@router.get('/mapa', response_model=schemas.MapaOut)
def mapa(ids: list[str] = Query(..., description='ids de posiciones, p. ej. ?ids=ds&ids=de'), db: Session = Depends(get_db)):
    cat = dominio.cargar_catalogo(db)
    return dominio.calcular_mapa(_ids(ids, cat), cat)


@router.get('/ruta', response_model=schemas.RutaOut)
def ruta(ids: list[str] = Query(...), db: Session = Depends(get_db)):
    cat = dominio.cargar_catalogo(db)
    return dominio.calcular_ruta(_ids(ids, cat), cat)
