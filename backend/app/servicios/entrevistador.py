"""Agente Entrevistador: arma la entrevista con el banco de preguntas y, en inglés, traduce cada pregunta.

Elegir las preguntas es código (variado por área, del nivel pedido y sin repetir); el modelo solo traduce.
"""
from __future__ import annotations

import random
from collections import defaultdict

from pydantic import BaseModel, Field, ValidationError
from sqlalchemy import select
from sqlalchemy.orm import Session

from .. import models
from . import llm

ORDEN_NIVEL = {'basica': 0, 'intermedia': 1, 'avanzada': 2}


def elegir_preguntas(db: Session, posicion_id: str, tipo: str, nivel: str, n: int, semilla: int | None = None) -> list[models.PreguntaEntrevista]:
    """n preguntas repartidas entre áreas distintas, ordenadas de más fácil a más difícil.

    tipo 'mixta' = técnicas + 1 conductual al final (si hay). nivel 'mixto' = de todos los niveles.
    """
    q = select(models.PreguntaEntrevista).where(models.PreguntaEntrevista.posicion_id == posicion_id)
    todas = list(db.scalars(q.order_by(models.PreguntaEntrevista.orden)))
    rnd = random.Random(semilla)

    def filtrar(lista, t):
        r = [p for p in lista if p.tipo == t]
        if nivel == 'mixto':
            return r
        return [p for p in r if p.nivel == nivel] or r  # si no hay de ese nivel, de cualquiera

    if tipo == 'mixta':
        conductuales = filtrar(todas, 'conductual')
        n_cond = 1 if conductuales and n > 1 else 0
        tecnicas = _repartir(filtrar(todas, 'tecnica'), n - n_cond, rnd)
        return sorted(tecnicas, key=lambda p: ORDEN_NIVEL.get(p.nivel, 1)) + rnd.sample(conductuales, n_cond)
    return sorted(_repartir(filtrar(todas, tipo), n, rnd), key=lambda p: ORDEN_NIVEL.get(p.nivel, 1))


def _repartir(lista: list, n: int, rnd: random.Random) -> list:
    """Toma por turnos una pregunta de cada área para que la entrevista no sea toda de un mismo tema."""
    por_area: dict[str, list] = defaultdict(list)
    for p in lista:
        por_area[p.area].append(p)
    for v in por_area.values():
        rnd.shuffle(v)
    areas = list(por_area)
    rnd.shuffle(areas)
    elegidas: list = []
    while len(elegidas) < n and any(por_area.values()):
        for a in areas:
            if por_area[a] and len(elegidas) < n:
                elegidas.append(por_area[a].pop())
    return elegidas


class _Traduccion(BaseModel):
    traducciones: list[str] = Field(min_length=1)


def traducir_al_ingles(preguntas: list[models.PreguntaEntrevista]) -> tuple[dict[int, str], bool]:
    """Traduce las preguntas en una sola llamada. Si no hay IA, quedan en español y se avisa (False)."""
    textos = {p.id: p.pregunta for p in preguntas}
    lista = '\n'.join(f'{i}. {p.pregunta}' for i, p in enumerate(preguntas))
    mensajes = [
        {'role': 'system', 'content': 'You are a technical interviewer. Translate each interview question from Spanish to natural, '
                                      'professional English. Keep technical terms. Return them in the same order.'},
        {'role': 'user', 'content': f'Questions:\n{lista}\n\nReturn {{"traducciones": [...]}} with {len(preguntas)} strings.'},
    ]
    try:
        t = _Traduccion.model_validate(llm.chat_json(mensajes, _Traduccion.model_json_schema()))
    except (llm.LLMNoDisponible, ValidationError):
        return textos, False
    if len(t.traducciones) != len(preguntas):
        return textos, False
    return {p.id: tr.strip() or p.pregunta for p, tr in zip(preguntas, t.traducciones)}, True
