"""Simulador de entrevistas y «Explícamelo».

Entrevista: el Agente Entrevistador elige N preguntas del banco (y las traduce si es en inglés);
cada respuesta la califica el Agente Evaluador con la rúbrica; al terminar hay un resumen.
Explícamelo: UNA pregunta y varios intentos; desde el 2.º se compara con el anterior; al cerrar,
la evolución y la respuesta modelo.

Por ahora no pide sesión (el inicio de sesión del front va al final del proyecto).
"""
from __future__ import annotations

import random
import uuid
from collections import defaultdict
from typing import Literal

import httpx
from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException
from pydantic import Field
from sqlalchemy import select
from sqlalchemy.orm import Session

from .. import models
from ..config import settings
from ..db import get_db
from ..models import ahora
from ..schemas import Modelo
from ..servicios import entrevistador, evaluador, habilidades, llm

router = APIRouter(tags=['Práctica con IA'])
MAX_INTENTOS = 5


# ---------- Esquemas ----------

class NuevaEntrevista(Modelo):
    posicion_id: str
    idioma: Literal['es', 'en'] = 'es'
    tipo: Literal['tecnica', 'conductual', 'mixta'] = 'mixta'
    nivel: Literal['basica', 'intermedia', 'avanzada', 'mixto'] = 'mixto'
    cantidad: int = Field(5, ge=1, le=10)


class NuevoExplicame(Modelo):
    posicion_id: str | None = None
    pregunta_id: int | None = None  # si no viene, se elige una técnica al azar
    habilidad_id: str | None = None  # «Practicar con Explícamelo» desde una habilidad
    area: str | None = None
    idioma: Literal['es', 'en'] = 'es'


class ExplicarIn(Modelo):
    nivel: Literal['principiante', 'intermedio', 'avanzado'] = 'principiante'
    idioma: Literal['es', 'en'] = 'es'
    duda: str = Field('', max_length=1000)


class RespuestaIn(Modelo):
    respuesta: str = Field(min_length=1, max_length=8000)


# ---------- Ayudas ----------

def _sesion(db: Session, sid: str, modo: str) -> models.SesionPractica:
    s = db.get(models.SesionPractica, sid)
    if s is None or s.modo != modo:
        raise HTTPException(404, 'No existe esa sesión')
    return s


def _pregunta_out(p: models.PreguntaEntrevista, s: models.SesionPractica) -> dict:
    return {'id': p.id, 'texto': s.textos.get(str(p.id), p.pregunta), 'area': p.area, 'tema': p.tema, 'nivel': p.nivel, 'tipo': p.tipo,
            'habilidad': p.habilidad_id or None}


def _salida(db: Session, s: models.SesionPractica) -> dict:
    pregs = {p.id: p for p in db.scalars(select(models.PreguntaEntrevista).where(models.PreguntaEntrevista.id.in_(s.preguntas)))}
    if s.modo == 'entrevista':
        actual = len(s.turnos) if s.estado == 'en_curso' and len(s.turnos) < len(s.preguntas) else None
    else:
        actual = 0 if s.estado == 'en_curso' and len(s.turnos) < MAX_INTENTOS else None
    mostrar_modelo = s.modo == 'entrevista' or s.estado == 'terminada'
    return {
        'id': s.id, 'modo': s.modo, 'posicionId': s.posicion_id, 'idioma': s.idioma, 'tipo': s.tipo, 'nivel': s.nivel,
        'estado': s.estado, 'total': len(s.preguntas),
        'preguntaActual': _pregunta_out(pregs[s.preguntas[actual]], s) if actual is not None else None,
        'turnos': [{
            'pregunta': _pregunta_out(pregs[t.pregunta_id], s), 'intento': t.intento, 'respuesta': t.respuesta,
            'evaluacion': t.evaluacion, 'puntaje': t.puntaje,
            'respuestaModelo': pregs[t.pregunta_id].respuesta if mostrar_modelo else None,
            # La respuesta modelo es corta: lo que pide una respuesta completa son los puntos clave (los usa el Evaluador).
            'puntosModelo': pregs[t.pregunta_id].puntos if mostrar_modelo else None,
        } for t in s.turnos],
        'resumen': s.resumen,
        'intentosMax': MAX_INTENTOS if s.modo == 'explicame' else None,
    }


def _resumen_entrevista(db: Session, s: models.SesionPractica) -> dict:
    if not s.turnos:
        return {'preguntas': 0, 'puntaje': 0, 'notas': {}, 'porArea': [], 'repasar': [], 'aproximado': False, 'ingles': None}
    pregs = {p.id: p for p in db.scalars(select(models.PreguntaEntrevista).where(models.PreguntaEntrevista.id.in_(s.preguntas)))}
    notas = {c: round(sum(t.evaluacion['notas'][c] for t in s.turnos) / len(s.turnos), 1) for c in evaluador.CRITERIOS}
    por_area: dict[str, list[int]] = defaultdict(list)
    for t in s.turnos:
        por_area[pregs[t.pregunta_id].area].append(t.puntaje)
    ingles = [t.evaluacion['ingles'] for t in s.turnos if t.evaluacion.get('ingles')]
    return {
        'preguntas': len(s.turnos),
        'puntaje': round(sum(t.puntaje for t in s.turnos) / len(s.turnos)),
        'notas': notas,
        'porArea': sorted(({'area': a, 'puntaje': round(sum(v) / len(v))} for a, v in por_area.items()), key=lambda x: x['puntaje']),
        # Lo que más costó va a repaso: preguntas bajo 60 puntos, con los puntos clave que faltaron.
        'repasar': [{'preguntaId': t.pregunta_id, 'pregunta': s.textos.get(str(t.pregunta_id), pregs[t.pregunta_id].pregunta), 'area': pregs[t.pregunta_id].area,
                     'puntaje': t.puntaje, 'falto': t.evaluacion['falto']} for t in s.turnos if t.puntaje < 60],
        'aproximado': any(t.evaluacion['metodo'] != 'ia' for t in s.turnos),
        'ingles': {k: round(sum(x[k] for x in ingles) / len(ingles), 1) for k in ('gramatica', 'vocabulario_tecnico', 'fluidez')}
        if ingles else None,
    }


def _avisar_n8n(datos: dict) -> None:
    """Webhook de fin de entrevista (n8n manda el reporte por correo). Si falla, no pasa nada."""
    try:
        httpx.post(settings.n8n_webhook_entrevista, json=datos, timeout=10)
    except httpx.HTTPError:
        pass


# ---------- Estado de la IA ----------

@router.get('/ia/estado')
def estado_ia() -> dict:
    """Para que el front avise si la evaluación será con IA o aproximada."""
    return llm.estado()


# ---------- Entrevista ----------

@router.post('/entrevistas', status_code=201)
def crear_entrevista(datos: NuevaEntrevista, db: Session = Depends(get_db)) -> dict:
    if db.get(models.Posicion, datos.posicion_id) is None:
        raise HTTPException(404, f'No existe la posición «{datos.posicion_id}»')
    pregs = entrevistador.elegir_preguntas(db, datos.posicion_id, datos.tipo, datos.nivel, datos.cantidad)
    if not pregs:
        raise HTTPException(422, 'No hay preguntas para esa combinación')
    textos, traducido = ({p.id: p.pregunta for p in pregs}, True)
    if datos.idioma == 'en':
        textos, traducido = entrevistador.traducir_al_ingles(pregs)
    s = models.SesionPractica(
        id=str(uuid.uuid4()), modo='entrevista', posicion_id=datos.posicion_id, idioma=datos.idioma, tipo=datos.tipo,
        nivel=datos.nivel, preguntas=[p.id for p in pregs], textos={str(k): v for k, v in textos.items()},
    )
    db.add(s)
    db.commit()
    return {**_salida(db, s), 'traducido': traducido}


@router.get('/entrevistas/{sid}')
def ver_entrevista(sid: str, db: Session = Depends(get_db)) -> dict:
    return _salida(db, _sesion(db, sid, 'entrevista'))


@router.post('/entrevistas/{sid}/responder')
def responder(sid: str, datos: RespuestaIn, db: Session = Depends(get_db)) -> dict:
    """Evalúa la respuesta a la pregunta actual y pasa a la siguiente. Con IA local puede tardar ~30 s."""
    s = _sesion(db, sid, 'entrevista')
    if s.estado != 'en_curso' or len(s.turnos) >= len(s.preguntas):
        raise HTTPException(409, 'La entrevista ya terminó')
    p = db.get(models.PreguntaEntrevista, s.preguntas[len(s.turnos)])
    ev = evaluador.evaluar(p, datos.respuesta, s.idioma)
    s.turnos.append(models.Turno(pregunta_id=p.id, respuesta=datos.respuesta[:8000], evaluacion=ev, puntaje=ev['puntaje'],
                                 duracion_ia=llm.chat_json.ultima_duracion if ev['metodo'] == 'ia' else 0.0))
    db.commit()
    return {'evaluacion': ev, 'sesion': _salida(db, s)}


@router.post('/entrevistas/{sid}/terminar')
def terminar_entrevista(sid: str, tareas: BackgroundTasks, db: Session = Depends(get_db)) -> dict:
    """Cierra la entrevista (aunque falten preguntas) y arma el resumen."""
    s = _sesion(db, sid, 'entrevista')
    if s.estado != 'terminada':
        s.estado, s.terminada = 'terminada', ahora()
        s.resumen = _resumen_entrevista(db, s)
        db.commit()
        if settings.n8n_webhook_entrevista:
            tareas.add_task(_avisar_n8n, {'sesion': s.id, 'posicion': s.posicion_id, 'idioma': s.idioma, **s.resumen})
    return _salida(db, s)


# ---------- Explícamelo ----------

@router.post('/explicame', status_code=201)
def crear_explicame(datos: NuevoExplicame, db: Session = Depends(get_db)) -> dict:
    if datos.pregunta_id is not None:
        p = db.get(models.PreguntaEntrevista, datos.pregunta_id)
        if p is None:
            raise HTTPException(404, 'No existe esa pregunta')
    elif datos.habilidad_id:
        p = _pregunta_de_habilidad(db, datos.habilidad_id, datos.posicion_id)
    else:
        if not datos.posicion_id:
            raise HTTPException(422, 'Falta la posición, la pregunta o la habilidad')
        q = select(models.PreguntaEntrevista).where(
            models.PreguntaEntrevista.posicion_id == datos.posicion_id, models.PreguntaEntrevista.tipo == 'tecnica',
            models.PreguntaEntrevista.nivel.in_(['basica', 'intermedia']))
        if datos.area:
            q = q.where(models.PreguntaEntrevista.area == datos.area)
        opciones = list(db.scalars(q))
        if not opciones:
            raise HTTPException(404, 'No hay preguntas para esa posición o área')
        p = random.choice(opciones)
    textos = {p.id: p.pregunta}
    if datos.idioma == 'en':
        textos, _ = entrevistador.traducir_al_ingles([p])
    s = models.SesionPractica(id=str(uuid.uuid4()), modo='explicame', posicion_id=p.posicion_id, idioma=datos.idioma,
                              tipo=p.tipo, nivel=p.nivel, preguntas=[p.id], textos={str(k): v for k, v in textos.items()})
    db.add(s)
    db.commit()
    return _salida(db, s)


def _pregunta_de_habilidad(db: Session, hid: str, posicion_id: str | None) -> models.PreguntaEntrevista:
    """Una pregunta técnica o de código de esa habilidad, de básica o intermedia si hay (y de la posición dada si hay)."""
    todas = list(db.scalars(select(models.PreguntaEntrevista).where(
        models.PreguntaEntrevista.habilidad_id == hid, models.PreguntaEntrevista.tipo != 'conductual')))
    if not todas:
        raise HTTPException(404, 'Todavía no hay preguntas de esta habilidad')
    for filtro in (lambda p: p.posicion_id == posicion_id and p.nivel != 'avanzada', lambda p: p.nivel != 'avanzada', lambda p: True):
        opciones = [p for p in todas if filtro(p)]
        if opciones:
            return random.choice(opciones)
    return random.choice(todas)


@router.get('/explicame/{sid}')
def ver_explicame(sid: str, db: Session = Depends(get_db)) -> dict:
    return _salida(db, _sesion(db, sid, 'explicame'))


@router.post('/explicame/{sid}/intento')
def intento(sid: str, datos: RespuestaIn, db: Session = Depends(get_db)) -> dict:
    """Un intento más. Desde el 2.º, la evaluación trae `comparacion` con el anterior."""
    s = _sesion(db, sid, 'explicame')
    if s.estado != 'en_curso':
        raise HTTPException(409, 'Esta práctica ya se cerró')
    if len(s.turnos) >= MAX_INTENTOS:
        raise HTTPException(409, f'Máximo {MAX_INTENTOS} intentos: ciérrala para ver la respuesta modelo')
    p = db.get(models.PreguntaEntrevista, s.preguntas[0])
    anterior = s.turnos[-1].evaluacion if s.turnos else None
    ev = evaluador.evaluar(p, datos.respuesta, s.idioma, anterior=anterior)
    s.turnos.append(models.Turno(pregunta_id=p.id, intento=len(s.turnos) + 1, respuesta=datos.respuesta[:8000], evaluacion=ev,
                                 puntaje=ev['puntaje'], duracion_ia=llm.chat_json.ultima_duracion if ev['metodo'] == 'ia' else 0.0))
    db.commit()
    return {'evaluacion': ev, 'sesion': _salida(db, s)}


@router.post('/explicame/{sid}/cerrar')
def cerrar_explicame(sid: str, db: Session = Depends(get_db)) -> dict:
    """Cierre: evolución del intento 1 al último y la respuesta modelo para comparar."""
    s = _sesion(db, sid, 'explicame')
    if s.estado != 'terminada':
        p = db.get(models.PreguntaEntrevista, s.preguntas[0])
        s.estado, s.terminada = 'terminada', ahora()
        s.resumen = {
            'evolucion': [t.puntaje for t in s.turnos],
            'mejora': (s.turnos[-1].puntaje - s.turnos[0].puntaje) if s.turnos else 0,
            # Aprobar la rúbrica (≥ 80) es una de las formas de ganar "Dominada" (decisión pendiente).
            'aprobado': bool(s.turnos) and s.turnos[-1].puntaje >= 80,
            'respuestaModelo': p.respuesta, 'puntos': p.puntos, 'ejemplo': p.ejemplo, 'errores': p.errores,
        }
        db.commit()
    return _salida(db, s)


# ---------- Agente de Habilidades ----------

@router.get('/habilidades/{hid}/practica')
def practica_de_habilidad(hid: str, db: Session = Depends(get_db)) -> dict:
    """Cuántas preguntas técnicas o de código hay de esta habilidad (para mostrar o no el botón de practicar)."""
    n = len(db.scalars(select(models.PreguntaEntrevista.id).where(
        models.PreguntaEntrevista.habilidad_id == hid, models.PreguntaEntrevista.tipo != 'conductual')).all())
    return {'habilidad': hid, 'preguntas': n}


@router.post('/habilidades/{hid}/explicar')
def explicar_habilidad(hid: str, datos: ExplicarIn, db: Session = Depends(get_db)) -> dict:
    """El Agente de Habilidades explica la habilidad según tu nivel (y responde una duda si la escribes)."""
    h = db.get(models.Habilidad, hid)
    if h is None:
        raise HTTPException(404, f'No existe la habilidad «{hid}»')
    tarjetas = list(db.scalars(select(models.Tarjeta).where(models.Tarjeta.habilidad_id == hid).order_by(models.Tarjeta.orden)))
    return habilidades.explicar(h, tarjetas, datos.nivel, datos.idioma, datos.duda)
