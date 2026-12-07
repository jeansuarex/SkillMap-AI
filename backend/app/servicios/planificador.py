"""Agente Planificador: convierte la ruta en un plan semana a semana, con un recurso concreto para cada habilidad.

Reparto del trabajo (para que la IA no invente):
- Código (vía MCP `calcular_ruta` u `ordenar_habilidades`): qué habilidades, en qué orden y cuántas horas faltan.
- Código: reparte esas horas en semanas según las horas por semana de la persona. El calendario no lo toca la IA.
- MCP `recursos_para` (RAG): 3 recursos candidatos por habilidad, sacados del catálogo.
- IA: para cada habilidad, el objetivo, 2-3 actividades y cuál de los candidatos usar. Se valida contra lo dado.
Sin modelo: objetivos y actividades a partir de los temas del catálogo y el primer recurso (`metodo: 'aproximado'`).
"""
from __future__ import annotations

import math

from pydantic import BaseModel, Field, ValidationError

from . import llm, mcp_cliente, trazas

MAX_DETALLE = 8  # habilidades que la IA detalla (el plan gratis de Groq es de 8000 tokens por minuto)


class _Paso(BaseModel):
    habilidad: str
    objetivo: str = Field(max_length=300)
    actividades: list[str] = Field(default=[], max_length=4)
    recurso: int = -1  # índice del recurso candidato elegido (0, 1, 2) o -1


class _Salida(BaseModel):
    resumen: str = Field(default='', max_length=600)
    pasos: list[_Paso] = Field(default=[], max_length=MAX_DETALLE)


def repartir(items: list[dict], horas_semana: int) -> list[dict]:
    """Llena las semanas en orden: una habilidad puede ocupar varias semanas o compartir una con otra."""
    horas_semana = max(1, horas_semana)
    semanas: list[dict] = []
    actual = {'semana': 1, 'horas': 0, 'bloques': []}
    for it in items:
        faltan = it['horasPendientes']
        while faltan > 0:
            libre = horas_semana - actual['horas']
            toma = min(libre, faltan)
            actual['bloques'].append({'habilidad': it['id'], 'nombre': it['nombre'], 'horas': toma})
            actual['horas'] += toma
            faltan -= toma
            if actual['horas'] >= horas_semana:
                semanas.append(actual)
                actual = {'semana': len(semanas) + 1, 'horas': 0, 'bloques': []}
    if actual['bloques']:
        semanas.append(actual)
    return semanas


def _temas(h: dict) -> list[str]:
    return [t for r in h.get('ramas', []) for t in r['temas']]


def _prompt(detalle: list[dict], recursos: dict[str, list[dict]], perfil: str) -> list[dict]:
    bloques = []
    for h in detalle:
        # Corto a propósito: el plan gratis de Groq es de 8000 tokens por minuto.
        cands = ' | '.join(f'[{i}] {r["titulo"]}' for i, r in enumerate(recursos.get(h['id'], [])))
        bloques.append(f'- {h["id"]} · {h["nombre"]} ({h["horasPendientes"]} h). Temas: {", ".join(_temas(h)[:6])}. '
                       f'Recursos: {cands or "(ninguno)"}')
    sistema = ('Eres el Agente Planificador de SkillMap AI. Escribes planes de estudio concretos y realistas en español, hablando de tú. '
               'No cambies el orden ni las horas: ya están calculados. Usa SOLO los temas y recursos dados; no inventes cursos ni enlaces.')
    usuario = (f'PERFIL: {perfil}\n\nHABILIDADES EN ORDEN:\n' + '\n'.join(bloques) +
               '\n\nDevuelve JSON: "resumen" (2 oraciones sobre el plan) y "pasos": uno por habilidad, en el mismo orden, con '
               '"habilidad" (el id), "objetivo" (1 oración medible: qué podrá hacer al terminar), "actividades" (2 o 3, concretas y '
               'prácticas, basadas en los temas) y "recurso" (el número del candidato que más sirve, o -1 si ninguno).')
    return [{'role': 'system', 'content': sistema}, {'role': 'user', 'content': usuario}]


def _aproximado(h: dict) -> dict:
    temas = _temas(h)
    return {'objetivo': f'Dominar lo esencial de {h["nombre"]}' + (f': {", ".join(temas[:3])}.' if temas else '.'),
            'actividades': [f'Estudiar y practicar «{r["nombre"]}»: {", ".join(r["temas"][:3])}' for r in h.get('ramas', [])[:3]],
            'recurso': 0}


def planificar(posiciones: list[str] | None = None, habilidades: list[str] | None = None,
               dominadas: list[str] | None = None, basicas: list[str] | None = None,
               horas_semana: int = 8, semanas_plazo: int | None = None) -> dict:
    """Plan semanal. Da `posiciones` (ids del catálogo) o `habilidades` (lista libre, p. ej. la del Agente Analista)."""
    with trazas.agente('planificador'):
        # 1. Ruta exacta (código) por MCP
        if habilidades:
            ruta = mcp_cliente.llamar('ordenar_habilidades', habilidades=habilidades, dominadas=dominadas or [], basicas=basicas or [])
        else:
            ruta = mcp_cliente.llamar('calcular_ruta', posiciones=posiciones or [], dominadas=dominadas or [], basicas=basicas or [])
        if ruta.get('error'):
            return {'error': ruta['error']}
        pendientes = [h for f in ruta['fases'] for h in f['habilidades'] if h['horasPendientes'] > 0]
        semanas = repartir(pendientes, horas_semana)
        trazas.paso('decision', 'repartir_en_semanas', {'horasSemana': horas_semana, 'habilidades': len(pendientes)},
                    {'semanas': len(semanas), 'horas': ruta['horas_rest']})

        # 2. Detalle y recursos (RAG por MCP) de las primeras habilidades
        detalle = pendientes[:MAX_DETALLE]
        for h in detalle:
            info = mcp_cliente.llamar('ver_habilidad', habilidad_id=h['id'])
            h['ramas'] = info.get('ramas', [])
        recursos = {h['id']: mcp_cliente.llamar('recursos_para', habilidad_id=h['id'], k=3) for h in detalle}

        # 3. IA: objetivos y actividades (validados); si no hay modelo, a partir de los temas
        perfil = f'{horas_semana} h por semana' + (f', plazo de {semanas_plazo} semanas' if semanas_plazo else '')
        metodo, detalle_ia, pasos = 'ia', None, {}
        try:
            salida = None
            for _ in range(2):
                try:
                    salida = _Salida.model_validate(llm.chat_json(_prompt(detalle, recursos, perfil), _Salida.model_json_schema()))
                    break
                except ValidationError:
                    continue
            if salida is None:
                raise llm.LLMNoDisponible('El modelo devolvió un JSON que no cumple el esquema')
            validos = {h['id'] for h in detalle}
            pasos = {p.habilidad: p.model_dump() for p in salida.pasos if p.habilidad in validos}  # guardrail: solo las dadas
            resumen = salida.resumen
        except llm.LLMNoDisponible as e:
            metodo, detalle_ia, resumen = 'aproximado', str(e), ''
        for h in detalle:
            p = pasos.get(h['id']) or _aproximado(h)
            cands = recursos.get(h['id'], [])
            i = p['recurso'] if isinstance(p.get('recurso'), int) and 0 <= p['recurso'] < len(cands) else (0 if cands else -1)
            h['plan'] = {'objetivo': p['objetivo'], 'actividades': [a for a in p['actividades'] if a.strip()][:4],
                         'recurso': cands[i] if i >= 0 else None}
        if len(pasos) < len(detalle) and metodo == 'ia':
            trazas.paso('decision', 'completar_sin_ia', None, {'faltaron': [h['id'] for h in detalle if h['id'] not in pasos]})

        por_id = {h['id']: h for h in detalle}
        total = len(semanas)
        resultado = {
            'resumen': resumen or (f'{len(pendientes)} habilidades en {total} semanas a {horas_semana} h por semana.'
                                   if pendientes else 'Ya dominas todo lo de esta ruta.'),
            'horasSemana': horas_semana,
            'horasTotales': ruta['horas_rest'],
            'semanasNecesarias': total,
            'semanasPlazo': semanas_plazo,
            'vaATiempo': None if not semanas_plazo else total <= semanas_plazo,
            'horasSemanaNecesarias': math.ceil(ruta['horas_rest'] / semanas_plazo) if semanas_plazo else None,
            'semanas': semanas,
            'habilidades': [{'id': h['id'], 'nombre': h['nombre'], 'horas': h['horasPendientes'], 'estado': h['estado'],
                             'previa': h.get('previa', False), **por_id.get(h['id'], {}).get('plan', {})} for h in pendientes],
            'metodo': metodo,
            'detalleIa': detalle_ia,
        }
        trazas.paso('resultado', 'plan', None, {'semanas': total, 'metodo': metodo})
        return resultado
