"""Trazas de los agentes (Labs 8 y 16): cada corrida del coordinador deja un registro paso a paso.

    with trazas.corrida('coordinador') as c:       # abre una corrida (id uuid)
        with trazas.agente('planificador'):         # los pasos de adentro quedan a nombre de ese agente
            trazas.paso('herramienta', 'calcular_ruta', entrada=..., salida=...)
    trazas.guardar(db, c)

llm.chat_json registra solo cada llamada al modelo (proveedor, duración, si falló) cuando hay una corrida abierta.
Las entradas y salidas se recortan para no llenar la base con textos largos.
"""
from __future__ import annotations

import time
import uuid
from contextlib import contextmanager
from contextvars import ContextVar
from dataclasses import dataclass, field
from typing import Any

from sqlalchemy.orm import Session

from .. import models


@dataclass
class Corrida:
    id: str
    pasos: list[dict] = field(default_factory=list)
    inicio: float = field(default_factory=time.perf_counter)


_corrida: ContextVar[Corrida | None] = ContextVar('corrida', default=None)
_agente: ContextVar[str] = ContextVar('agente', default='sistema')


def _recortar(x: Any, largo: int = 300, prof: int = 0) -> Any:
    """Resumen del dato para la traza: textos cortos, listas de pocos elementos."""
    if isinstance(x, str):
        return x if len(x) <= largo else x[:largo] + '…'
    if isinstance(x, (int, float, bool)) or x is None:
        return x
    if prof >= 3:
        return '…'
    if isinstance(x, dict):
        return {str(k): _recortar(v, largo, prof + 1) for k, v in list(x.items())[:15]}
    if isinstance(x, (list, tuple, set)):
        lista = list(x)
        res = [_recortar(v, largo, prof + 1) for v in lista[:8]]
        return res + [f'… y {len(lista) - 8} más'] if len(lista) > 8 else res
    return str(x)[:largo]


@contextmanager
def corrida(agente_raiz: str = 'coordinador'):
    c = Corrida(id=str(uuid.uuid4()))
    t1, t2 = _corrida.set(c), _agente.set(agente_raiz)
    try:
        yield c
    finally:
        _corrida.reset(t1)
        _agente.reset(t2)


@contextmanager
def agente(nombre: str):
    t = _agente.set(nombre)
    try:
        yield
    finally:
        _agente.reset(t)


def activa() -> Corrida | None:
    return _corrida.get()


def paso(tipo: str, nombre: str = '', entrada: Any = None, salida: Any = None, ok: bool = True,
         ms: float = 0, proveedor: str | None = None) -> None:
    c = _corrida.get()
    if c is None:
        return
    c.pasos.append({
        'orden': len(c.pasos) + 1, 'agente': _agente.get(), 'tipo': tipo, 'nombre': nombre,
        'entrada': _recortar(entrada) if entrada is not None else None,
        'salida': _recortar(salida) if salida is not None else None,
        'proveedor': proveedor, 'ok': ok, 'ms': round(ms),
    })


@contextmanager
def medir(tipo: str, nombre: str, entrada: Any = None):
    """Registra un paso con su duración. `r['salida']` se puede llenar adentro; si hay excepción, queda ok=False."""
    r: dict = {'salida': None}
    t = time.perf_counter()
    try:
        yield r
    except Exception as e:
        paso(tipo, nombre, entrada, {'error': str(e)[:300]}, ok=False, ms=(time.perf_counter() - t) * 1000)
        raise
    paso(tipo, nombre, entrada, r['salida'], ms=(time.perf_counter() - t) * 1000)


def guardar(db: Session, c: Corrida) -> None:
    db.add_all(models.TrazaAgente(corrida=c.id, **p) for p in c.pasos)
    db.commit()


def salida(c: Corrida) -> list[dict]:
    return [{k: v for k, v in p.items()} for p in c.pasos]
