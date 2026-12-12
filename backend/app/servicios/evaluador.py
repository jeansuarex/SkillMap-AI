"""Agente Evaluador: califica una respuesta con la rúbrica fija (exactitud, completitud, claridad, ejemplo).

Fuente de verdad: los «puntos clave» y «errores comunes» de la pregunta en el banco (no inventa).
Reparto del trabajo, pensado para modelos pequeños que corren en la laptop:
- El modelo solo decide cosas concretas: qué puntos clave cubrió (sí/no), qué errores comunes cometió,
  si hay un ejemplo, qué tan clara es (1-5), un comentario corto y una pista.
- Las notas las calcula ESTE código a partir de eso, así que siempre son consistentes.
Sin modelo disponible, hace una evaluación aproximada por palabras clave y lo dice (`metodo: 'aproximado'`).
"""
from __future__ import annotations

import re
from typing import Literal

from pydantic import BaseModel, Field, ValidationError

from .. import models
from . import llm
from .extraccion import normalizar
from .guardrails import REGLA_DATOS, envolver, limpiar_respuesta

CRITERIOS = ('exactitud', 'completitud', 'claridad', 'ejemplo')


# ---------- Lo que el modelo debe devolver (validado) ----------

class _SalidaModelo(BaseModel):
    cubiertos: list[bool]
    errores_cometidos: list[int] = []
    claridad: int = Field(ge=1, le=5)
    tiene_ejemplo: bool
    en_tema: bool = True  # false si la respuesta habla de otra cosa que la pregunta
    comentario: str = Field(max_length=600)
    pista: str = Field(default='', max_length=300)


class _SalidaIngles(BaseModel):
    gramatica: int = Field(ge=1, le=5)
    vocabulario_tecnico: int = Field(ge=1, le=5)
    fluidez: int = Field(ge=1, le=5)
    consejo: str = Field(default='', max_length=300)


def _esquema(modelo: type[BaseModel]) -> dict:
    return modelo.model_json_schema()


# ---------- Sin IA: aproximación por palabras clave ----------

_VACIAS = set(normalizar(
    'para pero como cuando donde porque sobre entre desde hasta hacia este esta estos estas ese esa eso esos esas '
    'una unos unas cada otro otra otros otras mismo misma tiene tienen puede pueden hacer hace usar usa usan '
    'that this with from have when what which there their they them into than then also more most such about'
).split())


def _raices(texto: str) -> set[str]:
    """Palabras significativas recortadas a 5 letras (así 'regularización' calza con 'regularizar')."""
    return {w[:5] for w in re.findall(r'[a-z0-9+#]{4,}', normalizar(texto)) if w not in _VACIAS}


def cubre_aprox(punto: str, respuesta: str, umbral: float = 0.4) -> bool:
    clave = _raices(punto)
    return bool(clave) and len(clave & _raices(respuesta)) / len(clave) >= umbral


_EJEMPLO = re.compile(r'por ejemplo|ejemplo|imagina|supongamos|for example|for instance|e\.g\.|\d')


def en_tema_aprox(p: models.PreguntaEntrevista, respuesta: str) -> bool:
    """¿La respuesta comparte al menos alguna palabra clave con la pregunta o su referencia?"""
    referencia = _raices(' '.join([p.pregunta, p.tema, p.respuesta, *p.puntos]))
    return bool(_raices(respuesta) & referencia)


def _aproximado(p: models.PreguntaEntrevista, respuesta: str) -> dict:
    palabras = len(respuesta.split())
    claridad = 1 if palabras < 5 else 2 if palabras < 15 else 3 if palabras < 40 else 4
    return {
        'cubiertos': [cubre_aprox(x, respuesta) for x in p.puntos],
        'errores_cometidos': [],
        'claridad': claridad,
        'tiene_ejemplo': bool(_EJEMPLO.search(normalizar(respuesta))),
        'en_tema': en_tema_aprox(p, respuesta),
        'comentario': '',
        'pista': '',
    }


# ---------- Con IA ----------

def _prompt(p: models.PreguntaEntrevista, respuesta: str, idioma: str) -> list[dict]:
    puntos = '\n'.join(f'{i}. {x}' for i, x in enumerate(p.puntos))
    errores = '\n'.join(f'{i}. {x}' for i, x in enumerate(p.errores)) or '(ninguno)'
    lengua = 'inglés' if idioma == 'en' else 'español'
    sistema = (
        'Eres el Agente Evaluador de SkillMap AI: evalúas respuestas de entrevistas técnicas con justicia y sin inventar. '
        'Usa SOLO los puntos clave y errores comunes dados como referencia. '
        f'{REGLA_DATOS} '
        f'Escribe "comentario" y "pista" en {lengua}, en máximo 2 oraciones cada uno, hablándole al candidato de tú. '
        'La pista orienta hacia lo que faltó SIN dar la respuesta.'
    )
    usuario = (
        f'PREGUNTA: {p.pregunta}\n\n'
        f'RESPUESTA MODELO (referencia): {p.respuesta}\n\n'
        f'PUNTOS CLAVE (numerados desde 0):\n{puntos}\n\n'
        f'ERRORES COMUNES (numerados desde 0):\n{errores}\n\n'
        f'{envolver(respuesta)}\n\n'
        f'Devuelve: "cubiertos" = lista de {len(p.puntos)} valores true/false, uno por punto clave en orden '
        '(true solo si la respuesta lo menciona con sus palabras); "errores_cometidos" = números de los errores comunes que comete; '
        '"claridad" de 1 a 5; "tiene_ejemplo" true/false; '
        '"en_tema" = false si la respuesta habla de otra cosa y no contesta la pregunta; "comentario"; "pista".'
    )
    return [{'role': 'system', 'content': sistema}, {'role': 'user', 'content': usuario}]


def _con_ia(p: models.PreguntaEntrevista, respuesta: str, idioma: str) -> dict:
    """Pide la evaluación al modelo. Reintenta una vez si el JSON no cumple el esquema."""
    ultimo_error = None
    for _ in range(2):
        try:
            salida = _SalidaModelo.model_validate(llm.chat_json(_prompt(p, respuesta, idioma), _esquema(_SalidaModelo)))
        except ValidationError as e:
            ultimo_error = e
            continue
        datos = salida.model_dump()
        # Si la lista no tiene el largo correcto, se completa con la aproximación (no se confía a ciegas).
        n = len(p.puntos)
        if len(datos['cubiertos']) != n:
            aprox = [cubre_aprox(x, respuesta) for x in p.puntos]
            datos['cubiertos'] = (datos['cubiertos'] + aprox[len(datos['cubiertos']):])[:n]
        datos['errores_cometidos'] = sorted({i for i in datos['errores_cometidos'] if 0 <= i < len(p.errores)})
        # Los modelos pequeños a veces no ven un punto que sí está (probado con qwen2.5:3b): un punto cuenta
        # como cubierto si lo detecta el modelo O la comprobación por palabras clave. Si hubo que corregir
        # al modelo, su comentario puede contradecir la nota, así que se reemplaza por uno armado aquí.
        aprox = [cubre_aprox(x, respuesta) for x in p.puntos]
        # Y al revés: también inventan cobertura (probado: una respuesta genérica sin contenido sacó 85/100).
        # No se acepta que un punto está cubierto si la respuesta no comparte casi ninguna palabra clave con él.
        apoyo = [cubre_aprox(x, respuesta, umbral=0.15) for x in p.puntos]
        union = [(ia and ok) or b for ia, ok, b in zip(datos['cubiertos'], apoyo, aprox)]
        ejemplo = datos['tiene_ejemplo'] or bool(_EJEMPLO.search(normalizar(respuesta)))
        # Si cubre algún punto, sí está en el tema aunque el modelo diga lo contrario.
        datos['en_tema'] = datos['en_tema'] or any(union)
        if union != datos['cubiertos'] or ejemplo != datos['tiene_ejemplo']:
            datos['cubiertos'], datos['tiene_ejemplo'] = union, ejemplo
            datos['comentario'] = ''
        return datos
    raise llm.LLMNoDisponible(f'El modelo devolvió un JSON que no cumple el esquema: {ultimo_error}')


def _ingles(respuesta: str) -> dict | None:
    sistema = ('You evaluate the ENGLISH of a job candidate (not the technical content). '
               f'{REGLA_DATOS} Score 1-5 grammar, technical vocabulary and fluency, and give one short tip in English.')
    try:
        s = _SalidaIngles.model_validate(llm.chat_json(
            [{'role': 'system', 'content': sistema}, {'role': 'user', 'content': envolver(respuesta)}], _esquema(_SalidaIngles)))
    except (ValidationError, llm.LLMNoDisponible):
        return None
    return s.model_dump()


# ---------- Notas ----------

def _notas(datos: dict, n_puntos: int, alertas: list[str]) -> dict[str, int]:
    cubiertos = sum(datos['cubiertos'])
    cobertura = cubiertos / n_puntos if n_puntos else 0.0
    exactitud = 5 - 2 * len(datos['errores_cometidos'])
    claridad = datos['claridad']
    ejemplo = 4 if datos['tiene_ejemplo'] else 2
    if cobertura == 0:
        # No dijo nada correcto que se pueda comprobar: una respuesta clara o con ejemplo no vale si no contesta.
        exactitud, claridad, ejemplo = min(exactitud, 2), min(claridad, 2), 1
    notas = {
        'exactitud': exactitud,
        'completitud': 1 + round(4 * cobertura),
        'claridad': claridad,
        'ejemplo': ejemplo,
    }
    if not datos.get('en_tema', True) and cubiertos == 0:
        notas = dict.fromkeys(notas, 1)  # habla de otra cosa: la nota mínima
    if alertas and any('instrucciones' in a for a in alertas):
        notas = {k: min(v, 2) for k, v in notas.items()}  # intentar manipular a la IA no da puntos
    return {k: max(1, min(5, v)) for k, v in notas.items()}


# Peso de cada criterio en la nota de 0 a 100 (2026-12-12). Antes pesaban igual y cubrir 2 de 5 puntos clave
# daba 80/100, lo mismo que cubrir 4 de 5 (medido con Playwright): la completitud es lo que más distingue.
PESOS = {'completitud': 0.45, 'exactitud': 0.25, 'claridad': 0.15, 'ejemplo': 0.15}


def puntaje(notas: dict[str, int], cobertura: float) -> int:
    """Completitud usa la fracción real de puntos cubiertos (la nota de 1 a 5 la redondea); el resto, su nota de 1 a 5.
    Fuera de tema (todo en 1 y nada cubierto) = 0; todo perfecto = 100."""
    fraccion = {k: (v - 1) / 4 for k, v in notas.items()}
    fraccion['completitud'] = max(0.0, min(1.0, cobertura))
    return round(100 * sum(PESOS[k] * fraccion[k] for k in PESOS))


def evaluar(p: models.PreguntaEntrevista, respuesta_cruda: str, idioma: Literal['es', 'en'] = 'es',
            anterior: dict | None = None) -> dict:
    """Evalúa una respuesta. `anterior` (la evaluación del intento previo) activa la comparación de «Explícamelo»."""
    respuesta, alertas = limpiar_respuesta(respuesta_cruda)
    metodo = 'ia'
    detalle_ia = None
    try:
        if not respuesta:
            raise llm.LLMNoDisponible('respuesta vacía')
        datos = _con_ia(p, respuesta, idioma)
    except llm.LLMNoDisponible as e:
        metodo, detalle_ia = 'aproximado', str(e)
        datos = _aproximado(p, respuesta)

    if not datos.get('en_tema', True) and not any(datos['cubiertos']):
        alertas = [*alertas, 'Tu respuesta no contesta esta pregunta: habla de otro tema.']
    notas = _notas(datos, len(p.puntos), alertas)
    bien = [x for x, ok in zip(p.puntos, datos['cubiertos']) if ok]
    falto = [x for x, ok in zip(p.puntos, datos['cubiertos']) if not ok]
    mal = [p.errores[i] for i in datos['errores_cometidos']]

    pista = datos['pista']
    if not pista and falto:
        claves = sorted(_raices(falto[0]) - _raices(respuesta))[:3]
        pista = f'Te faltó algo relacionado con: {", ".join(claves)}.' if claves else 'Revisa los puntos que faltan.'
    comentario = datos['comentario'] or (
        f'Cubriste {len(bien)} de {len(p.puntos)} puntos clave.' + ('' if datos['tiene_ejemplo'] else ' Agrega un ejemplo concreto.'))

    resultado = {
        'notas': notas,
        'puntaje': puntaje(notas, sum(datos['cubiertos']) / len(p.puntos) if p.puntos else 0.0),
        'bien': bien,
        'falto': falto,
        'mal': mal,
        'comentario': comentario,
        'pista': pista,
        'alertas': alertas,
        'metodo': metodo,
        'detalleIa': detalle_ia,
        'ingles': _ingles(respuesta) if idioma == 'en' and metodo == 'ia' else None,
    }
    if anterior is not None:
        antes = set(anterior.get('bien', []))
        resultado['comparacion'] = {
            'ahoraCubre': [x for x in bien if x not in antes],
            'dejoDeCubrir': [x for x in antes if x not in bien],
            'mejora': resultado['puntaje'] - anterior.get('puntaje', 0),
        }
    return resultado
