"""Contraseñas (argon2), tokens JWT y dependencias de FastAPI para pedir sesión o la clave de n8n."""
from __future__ import annotations

import hmac
from datetime import datetime, timedelta, timezone

import jwt
from argon2 import PasswordHasher
from argon2.exceptions import InvalidHashError, VerifyMismatchError
from fastapi import Depends, Header, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session

from . import models
from .config import settings
from .db import get_db

_hasher = PasswordHasher()
ALGORITMO = 'HS256'
oauth2 = OAuth2PasswordBearer(tokenUrl='/api/auth/token', auto_error=False)


def hashear(clave: str) -> str:
    return _hasher.hash(clave)


def verificar(clave: str, hash_: str) -> bool:
    try:
        return _hasher.verify(hash_, clave)
    except (VerifyMismatchError, InvalidHashError):
        return False


def crear_token(usuario_id: int) -> str:
    exp = datetime.now(timezone.utc) + timedelta(minutes=settings.jwt_minutos)
    return jwt.encode({'sub': str(usuario_id), 'exp': exp}, settings.jwt_secreto, algorithm=ALGORITMO)


_NO_AUTORIZADO = HTTPException(
    status.HTTP_401_UNAUTHORIZED, 'Sesión inválida o vencida. Vuelve a iniciar sesión.', headers={'WWW-Authenticate': 'Bearer'}
)


def usuario_actual(token: str | None = Depends(oauth2), db: Session = Depends(get_db)) -> models.Usuario:
    if not token:
        raise _NO_AUTORIZADO
    try:
        datos = jwt.decode(token, settings.jwt_secreto, algorithms=[ALGORITMO])
        uid = int(datos['sub'])
    except (jwt.PyJWTError, KeyError, ValueError):
        raise _NO_AUTORIZADO from None
    u = db.get(models.Usuario, uid)
    if u is None:
        raise _NO_AUTORIZADO
    return u


def clave_ingesta(x_api_key: str | None = Header(default=None)) -> None:
    """Protege los endpoints que usa n8n. Si no hay CLAVE_INGESTA configurada, quedan apagados."""
    if not settings.clave_ingesta:
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, 'La ingesta está desactivada: falta CLAVE_INGESTA en backend/.env')
    if not x_api_key or not hmac.compare_digest(x_api_key, settings.clave_ingesta):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, 'Cabecera X-API-Key inválida')
