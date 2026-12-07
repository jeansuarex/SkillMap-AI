"""Agentes de IA de la Fase 2: Coordinador, Analista, Planificador, RAG, herramientas MCP y trazas.

Como el resto de la práctica, todavía no pide sesión: el front manda su contexto (objetivos, lo que sabes, horas).
"""
from __future__ import annotations

from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import Field
from sqlalchemy import Integer, func, select
from sqlalchemy.orm import Session

from .. import models
from ..db import get_db
from ..schemas import Modelo
from ..servicios import analista, coordinador, mcp_cliente, planificador, rag, trazas

router = APIRouter(tags=['Agentes de IA'])


class ContextoIn(Modelo):
    objetivos: list[str] = Field(default=[], max_length=3)
    dominadas: list[str] = Field(default=[], max_length=100)
    basicas: list[str] = Field(default=[], max_length=100)
    horas_semana: int = Field(8, ge=1, le=80)
    plazo_meses: int | None = Field(None, ge=1, le=36)
    nivel: Literal['principiante', 'intermedio', 'avanzado'] = 'principiante'


class CoordinarIn(Modelo):
    mensaje: str = Field(min_length=2, max_length=4000)
    contexto: ContextoIn = ContextoIn()
    intencion: Literal['analizar_puesto', 'plan', 'explicar', 'entrevista'] | None = None  # botones rápidos del front


class AnalizarIn(Modelo):
    puesto: str = Field(min_length=2, max_length=200)
    descripcion: str = Field('', max_length=6000)


class PlanificarIn(Modelo):
    posiciones: list[str] = Field(default=[], max_length=3)
    habilidades: list[str] = Field(default=[], max_length=30)
    dominadas: list[str] = Field(default=[], max_length=100)
    basicas: list[str] = Field(default=[], max_length=100)
    horas_semana: int = Field(8, ge=1, le=80)
    plazo_meses: int | None = Field(None, ge=1, le=36)


def _con_traza(db: Session, agente: str, fn):
    with trazas.corrida(agente) as c:
        res = fn()
    trazas.guardar(db, c)
    return {'corrida': c.id, **res, 'trazas': trazas.salida(c)}


@router.post('/agentes/coordinar')
def coordinar(datos: CoordinarIn, db: Session = Depends(get_db)) -> dict:
    """Escribe lo que necesitas; el Coordinador decide qué agentes usar y devuelve el resultado con su traza."""
    ctx = coordinador.Contexto(**datos.contexto.model_dump())
    return coordinador.coordinar(db, datos.mensaje, ctx, datos.intencion)


@router.post('/agentes/analizar')
def analizar(datos: AnalizarIn, db: Session = Depends(get_db)) -> dict:
    """Agente Analista: qué habilidades pide un puesto cualquiera (o una oferta pegada)."""
    return _con_traza(db, 'analista', lambda: analista.analizar(datos.puesto, datos.descripcion))


@router.post('/agentes/planificar')
def planificar(datos: PlanificarIn, db: Session = Depends(get_db)) -> dict:
    """Agente Planificador: plan semana a semana para tus puestos (o para una lista de habilidades)."""
    if not datos.posiciones and not datos.habilidades:
        raise HTTPException(422, 'Da al menos un puesto o una habilidad')
    faltan = [p for p in datos.posiciones if db.get(models.Posicion, p) is None]
    if faltan:
        raise HTTPException(404, f'No existen las posiciones: {", ".join(faltan)}')
    semanas = round(datos.plazo_meses * 4.33) if datos.plazo_meses else None
    res = _con_traza(db, 'planificador', lambda: planificador.planificar(
        datos.posiciones, datos.habilidades, datos.dominadas, datos.basicas, datos.horas_semana, semanas))
    if res.get('error'):
        raise HTTPException(422, res['error'])
    return res


@router.get('/agentes/trazas')
def corridas(limite: int = Query(20, ge=1, le=100), db: Session = Depends(get_db)) -> list[dict]:
    """Las últimas corridas: cuándo, qué agentes, cuántos pasos, si algo falló y cuánto tardó."""
    filas = db.execute(
        select(models.TrazaAgente.corrida, func.min(models.TrazaAgente.fecha), func.count(), func.sum(models.TrazaAgente.ms),
               func.min(models.TrazaAgente.ok.cast(Integer)))
        .group_by(models.TrazaAgente.corrida).order_by(func.min(models.TrazaAgente.fecha).desc()).limit(limite)).all()
    agentes = {}
    for corrida_id, agente in db.execute(select(models.TrazaAgente.corrida, models.TrazaAgente.agente)
                                         .where(models.TrazaAgente.corrida.in_([f[0] for f in filas]))).all():
        agentes.setdefault(corrida_id, [])
        if agente not in agentes[corrida_id]:
            agentes[corrida_id].append(agente)
    return [{'corrida': c, 'fecha': f, 'pasos': n, 'msPasos': ms or 0, 'sinErrores': bool(ok), 'agentes': agentes.get(c, [])}
            for c, f, n, ms, ok in filas]


@router.get('/agentes/trazas/{corrida}')
def traza(corrida: str, db: Session = Depends(get_db)) -> list[dict]:
    pasos = db.scalars(select(models.TrazaAgente).where(models.TrazaAgente.corrida == corrida).order_by(models.TrazaAgente.orden)).all()
    if not pasos:
        raise HTTPException(404, 'No existe esa corrida')
    return [{'orden': p.orden, 'agente': p.agente, 'tipo': p.tipo, 'nombre': p.nombre, 'entrada': p.entrada, 'salida': p.salida,
             'proveedor': p.proveedor, 'ok': p.ok, 'ms': p.ms, 'fecha': p.fecha} for p in pasos]


@router.get('/agentes/herramientas')
def herramientas() -> list[dict]:
    """Las herramientas que publica el servidor MCP (las mismas que usan los agentes)."""
    return mcp_cliente.listar()


@router.get('/rag/buscar')
def buscar(q: str = Query(min_length=2, max_length=500), tipo: list[str] | None = Query(None), k: int = Query(5, ge=1, le=20),
           db: Session = Depends(get_db)) -> list[dict]:
    """Búsqueda semántica en el contenido de SkillMap (tipos: habilidad, tarjeta, pregunta, recurso, termino, oferta, puesto)."""
    return rag.buscar(db, q, [t for t in tipo or [] if t in rag.TIPOS] or None, k)


@router.get('/rag/estado')
def estado_rag(db: Session = Depends(get_db)) -> dict:
    return rag.estado(db)
