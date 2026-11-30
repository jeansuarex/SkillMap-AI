"""Registro (el mismo flujo del Onboarding) e inicio de sesión."""
from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from .. import models, schemas
from ..db import get_db
from ..seguridad import crear_token, hashear, verificar

router = APIRouter(prefix='/auth', tags=['Cuenta'])


@router.post('/registro', response_model=schemas.TokenOut, status_code=status.HTTP_201_CREATED)
def registro(datos: schemas.RegistroIn, db: Session = Depends(get_db)):
    correo = datos.correo.lower()
    if db.scalar(select(models.Usuario).where(func.lower(models.Usuario.correo) == correo)):
        raise HTTPException(409, 'Ya existe una cuenta con ese correo')

    objetivos = list(dict.fromkeys(datos.objetivos))
    existentes = set(db.scalars(select(models.Posicion.id).where(models.Posicion.id.in_(objetivos))))
    if faltan := [o for o in objetivos if o not in existentes]:
        raise HTTPException(422, f'No existen las posiciones: {", ".join(faltan)}')
    habs = set(db.scalars(select(models.Habilidad.id)))
    if faltan := [h for h in datos.saberes if h not in habs]:
        raise HTTPException(422, f'No existen las habilidades: {", ".join(faltan)}')

    u = models.Usuario(
        correo=correo, nombre=datos.nombre.strip(), hash_clave=hashear(datos.clave),
        horas_semana=datos.horas_semana, motivo=datos.motivo, plazo_meses=datos.plazo_meses, preferencias={},
    )
    u.objetivos = [models.Objetivo(posicion_id=p, orden=i) for i, p in enumerate(objetivos)]
    u.progreso = [models.Progreso(habilidad_id=h, estado=e, fuente='registro') for h, e in datos.saberes.items()]
    db.add(u)
    db.commit()
    return {'access_token': crear_token(u.id)}


def _login(db: Session, correo: str, clave: str) -> dict:
    u = db.scalar(select(models.Usuario).where(func.lower(models.Usuario.correo) == correo.lower()))
    if u is None or not verificar(clave, u.hash_clave):
        raise HTTPException(401, 'Correo o contraseña incorrectos')
    return {'access_token': crear_token(u.id)}


@router.post('/login', response_model=schemas.TokenOut)
def login(datos: schemas.LoginIn, db: Session = Depends(get_db)):
    """Para el front (JSON)."""
    return _login(db, datos.correo, datos.clave)


@router.post('/token', response_model=schemas.TokenOut, include_in_schema=True)
def token(form: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    """Para el botón «Authorize» de /docs (formulario: username = correo)."""
    return _login(db, form.username, form.password)
