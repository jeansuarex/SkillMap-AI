"""Coordinador multiagente (Labs 8 y 16): recibe lo que la persona escribe, decide qué agentes llamar y en qué orden,
les pasa el resultado de uno al otro y deja una traza de cada paso.

Agentes:  Analista (cualquier puesto) → Planificador (plan semanal) · Habilidades (explica) · Entrevistador (va a la página).

    «Quiero ser ingeniero de MLOps, tengo 10 h a la semana»  → Analista → Planificador
    «Hazme un plan para mis objetivos»                       → Planificador
    «No entiendo qué es Docker»                              → Habilidades
    «Quiero practicar una entrevista»                        → (te manda a Entrevistas con el puesto)

La intención la decide la IA con un esquema cerrado; si no hay IA, reglas por palabras. Guardrails en la entrada.
"""
from __future__ import annotations

import re
import time
from typing import Literal

from pydantic import BaseModel, Field, ValidationError
from sqlalchemy import select
from sqlalchemy.orm import Session

from .. import models
from . import analista, habilidades, llm, mcp_cliente, planificador, trazas
from .extraccion import normalizar
from .guardrails import REGLA_DATOS, envolver, limpiar_respuesta

Intencion = Literal['analizar_puesto', 'plan', 'explicar', 'entrevista', 'otro']


class Contexto(BaseModel):
    """Lo que el front sabe de la persona (mientras no haya inicio de sesión, viene de localStorage)."""
    objetivos: list[str] = Field(default=[], max_length=3)
    dominadas: list[str] = Field(default=[], max_length=100)
    basicas: list[str] = Field(default=[], max_length=100)
    horas_semana: int = Field(8, ge=1, le=80)
    plazo_meses: int | None = Field(None, ge=1, le=36)
    nivel: Literal['principiante', 'intermedio', 'avanzado'] = 'principiante'


class _Decision(BaseModel):
    intencion: Intencion
    puesto: str = Field(default='', max_length=150)
    habilidad: str = Field(default='', max_length=80)
    horas_semana: int | None = Field(default=None, ge=1, le=80)
    razon: str = Field(default='', max_length=200)


_REGLAS: list[tuple[Intencion, str]] = [
    ('entrevista', r'entrevista|simulacro|interview'),
    ('explicar', r'explica|que es |que son |no entiendo|como funciona|para que sirve|diferencia entre'),
    ('analizar_puesto', r'quiero ser|trabajar como|puesto de|vacante|oferta|empleo de|trabajo de|rol de|cargo de|analiza'),
    ('plan', r'\bplan\b|semana|cronograma|horario|organiza|calendario|por donde empiezo|que estudio'),
]


def _por_reglas(texto: str) -> _Decision:
    t = normalizar(texto)
    for intencion, patron in _REGLAS:
        if re.search(patron, t):
            m = re.search(r'(?:quiero ser|trabajar como|puesto de|trabajo de|rol de|cargo de)\s+(?:un |una )?([^,.;]{3,60})', t)
            return _Decision(intencion=intencion, puesto=m.group(1).strip() if m else '', razon='reglas por palabras')
    return _Decision(intencion='otro', razon='reglas por palabras')


def _horas_del_texto(texto: str) -> int | None:
    m = re.search(r'(\d{1,2})\s*(?:h|horas)\b', normalizar(texto))
    return int(m.group(1)) if m and 1 <= int(m.group(1)) <= 80 else None


def _decidir(mensaje: str, ctx: Contexto) -> tuple[_Decision, str]:
    sistema = ('Eres el Coordinador de SkillMap AI. Decides qué agente atiende el mensaje. Intenciones: '
               '"analizar_puesto" (nombra un puesto que quiere o pega una oferta, aunque también pida un plan), '
               '"plan" (quiere un plan para sus objetivos actuales, sin nombrar otro puesto), '
               '"explicar" (no entiende una habilidad o concepto), "entrevista" (quiere practicar entrevistas), '
               f'"otro" (nada de lo anterior o fuera de tema). {REGLA_DATOS}')
    usuario = (f'OBJETIVOS ACTUALES: {", ".join(ctx.objetivos) or "ninguno"}\nMENSAJE:\n{envolver(mensaje)}\n\n'
               'Devuelve JSON: "intencion", "puesto" (si nombra un puesto, tal cual), "habilidad" (si pregunta por una, el nombre), '
               '"horas_semana" (si dice cuántas horas por semana, si no null) y "razon" (una frase).')
    try:
        d = _Decision.model_validate(llm.chat_json([{'role': 'system', 'content': sistema}, {'role': 'user', 'content': usuario}],
                                                   _Decision.model_json_schema()))
        return d, 'ia'
    except (llm.LLMNoDisponible, ValidationError):
        return _por_reglas(mensaje), 'reglas'


def coordinar(db: Session, mensaje_crudo: str, ctx: Contexto, forzar: Intencion | None = None) -> dict:
    inicio = time.perf_counter()
    with trazas.corrida('coordinador') as c:
        mensaje, alertas = limpiar_respuesta(mensaje_crudo)
        alertas = [a.replace('La respuesta', 'Tu mensaje') for a in alertas]
        trazas.paso('inicio', 'mensaje', {'mensaje': mensaje, 'contexto': ctx.model_dump()}, {'alertas': alertas} if alertas else None)

        if forzar:
            d, como = _Decision(intencion=forzar, puesto=mensaje if forzar == 'analizar_puesto' else ''), 'pedida'
        else:
            d, como = _decidir(mensaje, ctx)
        if any('instrucciones' in a for a in alertas) and not forzar:
            d = _Decision(intencion='otro', razon='el mensaje intentó dar órdenes a la IA')
        horas = d.horas_semana or _horas_del_texto(mensaje) or ctx.horas_semana
        semanas_plazo = round(ctx.plazo_meses * 4.33) if ctx.plazo_meses else None
        if d.intencion == 'plan' and d.puesto and not forzar:
            # «Quiero ser X, hazme un plan»: el Analista ve si X está en el catálogo y le pasa la ruta al Planificador.
            d = d.model_copy(update={'intencion': 'analizar_puesto'})
        trazas.paso('decision', 'intencion', None, {**d.model_dump(), 'decidido_por': como, 'horas_semana': horas})

        res: dict = {'intencion': d.intencion, 'decididoPor': como, 'alertas': alertas, 'agentes': []}

        if d.intencion == 'analizar_puesto':
            texto_puesto = d.puesto or mensaje
            descripcion = mensaje if len(mensaje) > 300 else ''  # pegó una oferta completa
            a = analista.analizar(texto_puesto, descripcion)
            res['agentes'].append('analista')
            res['analisis'] = a
            if a['puestoDelCatalogo']:
                trazas.paso('decision', 'usar_ruta_del_catalogo', None, {'puesto': a['puestoDelCatalogo']})
                p = planificador.planificar(posiciones=[a['puestoDelCatalogo']], dominadas=ctx.dominadas, basicas=ctx.basicas,
                                            horas_semana=horas, semanas_plazo=semanas_plazo)
            else:
                p = planificador.planificar(habilidades=[h['id'] for h in a['habilidades']], dominadas=ctx.dominadas,
                                            basicas=ctx.basicas, horas_semana=horas, semanas_plazo=semanas_plazo)
            res['agentes'].append('planificador')
            res['plan'] = p
            res['respuesta'] = (f'Analicé «{a["puesto"]}»: pide {len(a["habilidades"])} habilidades del catálogo'
                                + (f' y {len(a["fueraDelCatalogo"])} que no están en él' if a['fueraDelCatalogo'] else '')
                                + f'. Con {horas} h por semana te tomaría unas {p.get("semanasNecesarias", "?")} semanas.')

        elif d.intencion == 'plan':
            posiciones = ctx.objetivos
            if not posiciones and d.puesto:
                encontrados = mcp_cliente.llamar('buscar_conocimiento', consulta=d.puesto, tipos=['puesto'], k=1)
                posiciones = [e['posicion'] for e in encontrados]
            if not posiciones:
                res['respuesta'] = 'Primero elige un puesto meta (en Posiciones) o dime para qué puesto quieres el plan.'
            else:
                p = planificador.planificar(posiciones=posiciones, dominadas=ctx.dominadas, basicas=ctx.basicas,
                                            horas_semana=horas, semanas_plazo=semanas_plazo)
                res['agentes'].append('planificador')
                res['plan'] = p
                res['respuesta'] = (f'Tu plan: {p.get("semanasNecesarias", 0)} semanas a {horas} h por semana.'
                                    + ('' if p.get('vaATiempo') is None else ' Vas a tiempo para tu plazo.' if p['vaATiempo']
                                       else f' No alcanza para tu plazo: necesitarías {p["horasSemanaNecesarias"]} h por semana.'))

        elif d.intencion == 'explicar':
            consulta = d.habilidad or mensaje
            encontradas = mcp_cliente.llamar('buscar_conocimiento', consulta=consulta, tipos=['habilidad'], k=1)
            h = db.get(models.Habilidad, encontradas[0]['habilidad']) if encontradas else None
            if h is None:
                res['respuesta'] = 'No encontré esa habilidad en el catálogo.'
            else:
                with trazas.agente('habilidades'):
                    tarjetas = list(db.scalars(select(models.Tarjeta).where(models.Tarjeta.habilidad_id == h.id).order_by(models.Tarjeta.orden)))
                    ex = habilidades.explicar(h, tarjetas, ctx.nivel, 'es', mensaje)
                    trazas.paso('resultado', 'explicacion', None, {'habilidad': h.id, 'metodo': ex['metodo']})
                res['agentes'].append('habilidades')
                res['explicacion'] = {**ex, 'nombre': h.nombre}
                res['respuesta'] = f'Te explico {h.nombre} a nivel {ctx.nivel}.'

        elif d.intencion == 'entrevista':
            posicion = ctx.objetivos[0] if ctx.objetivos else None
            if d.puesto:
                encontrados = mcp_cliente.llamar('buscar_conocimiento', consulta=d.puesto, tipos=['puesto'], k=1)
                posicion = encontrados[0]['posicion'] if encontrados else posicion
            res['accion'] = {'ir': '/entrevistas', 'posicion': posicion}
            res['respuesta'] = 'Vamos a practicar: abre el simulador de entrevistas.'

        else:
            res['respuesta'] = ('Puedo analizar un puesto (aunque no esté en el catálogo), armarte un plan semanal, '
                                'explicarte una habilidad o llevarte a practicar entrevistas. ¿Qué necesitas?')

        res['ms'] = round((time.perf_counter() - inicio) * 1000)
        trazas.paso('resultado', 'fin', None, {'agentes': res['agentes'], 'ms': res['ms']})
    trazas.guardar(db, c)
    return {'corrida': c.id, **res, 'trazas': trazas.salida(c)}
