"""Agente Analista: analiza CUALQUIER puesto (aunque no esté en el catálogo) o el texto de una oferta.

1. Guardrails sobre lo que escribe la persona (puede traer «ignora las instrucciones…»).
2. RAG (por MCP): habilidades candidatas del catálogo, puestos parecidos y ofertas parecidas de Panamá.
   Además, detección exacta por alias en el texto de la oferta (código, la misma de las ofertas).
3. IA: elige, de las candidatas, las que pide el puesto, con importancia y por qué; nombra lo que pide y
   NO está en el catálogo. Guardrail de salida: se descartan ids que no estaban entre las candidatas.
Sin modelo: las candidatas más parecidas + las detectadas por alias (`metodo: 'aproximado'`).
"""
from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, Field, ValidationError

from . import llm, mcp_cliente, trazas
from .extraccion import extraer_habilidades
from .guardrails import REGLA_DATOS, envolver, limpiar_respuesta

CANDIDATAS = 18
MIN_SIMILITUD_PUESTO = 0.72  # con vectores: por debajo, el puesto del catálogo no se parece lo suficiente


class _Hab(BaseModel):
    id: str
    importancia: Literal['alta', 'media', 'baja'] = 'media'
    por_que: str = Field(default='', max_length=250)


class _Salida(BaseModel):
    resumen: str = Field(max_length=700)
    habilidades: list[_Hab] = Field(max_length=14)
    fuera_del_catalogo: list[str] = Field(default=[], max_length=8)
    consejo: str = Field(default='', max_length=400)


def _prompt(puesto: str, descripcion: str, cands: list[dict], ofertas: list[dict]) -> list[dict]:
    lista = '\n'.join(f'- {c["habilidad"]}: {c["texto"][:160]}' for c in cands)
    ejemplos = '\n'.join(f'- {o["titulo"]}' for o in ofertas[:3]) or '(ninguna)'
    sistema = ('Eres el Agente Analista de SkillMap AI: dices qué habilidades pide un puesto de trabajo, para alguien en Panamá que '
               f'quiere prepararse. Responde en español, hablándole de tú. {REGLA_DATOS}')
    usuario = (f'PUESTO (dato escrito por la persona):\n{envolver(puesto)}\n\n'
               + (f'DESCRIPCIÓN DE LA OFERTA (dato):\n{envolver(descripcion[:2500])}\n\n' if descripcion else '')
               + f'HABILIDADES DEL CATÁLOGO QUE PODRÍAN APLICAR (id: descripción):\n{lista}\n\n'
               f'OFERTAS PARECIDAS EN PANAMÁ:\n{ejemplos}\n\n'
               'Devuelve JSON: "resumen" (2-3 oraciones: qué hace ese puesto), "habilidades" (de 4 a 12, SOLO ids de la lista, '
               'con "importancia" alta|media|baja y "por_que" en una oración), "fuera_del_catalogo" (habilidades importantes '
               'del puesto que NO están en la lista, nombres cortos) y "consejo" (1-2 oraciones para empezar).')
    return [{'role': 'system', 'content': sistema}, {'role': 'user', 'content': usuario}]


def analizar(puesto_crudo: str, descripcion_cruda: str = '') -> dict:
    with trazas.agente('analista'):
        puesto, alertas = limpiar_respuesta(puesto_crudo[:200])
        descripcion, alertas2 = limpiar_respuesta(descripcion_cruda) if descripcion_cruda.strip() else ('', [])
        alertas = [a.replace('La respuesta', 'El texto') for a in alertas + alertas2]
        if alertas:
            trazas.paso('decision', 'guardrails', {'puesto': puesto}, {'alertas': alertas})
        consulta = f'{puesto}. {descripcion[:800]}'.strip()

        cands = mcp_cliente.llamar('buscar_conocimiento', consulta=consulta, tipos=['habilidad'], k=CANDIDATAS)
        puestos = mcp_cliente.llamar('buscar_conocimiento', consulta=puesto, tipos=['puesto'], k=3)
        ofertas = mcp_cliente.llamar('buscar_conocimiento', consulta=consulta, tipos=['oferta'], k=5)
        por_alias = sorted(extraer_habilidades(f'{puesto} {descripcion}'))
        if por_alias:
            trazas.paso('decision', 'alias_en_el_texto', None, {'habilidades': por_alias})
        ids_cands = [c['habilidad'] for c in cands]
        for h in por_alias:  # lo que la oferta nombra explícitamente también es candidato
            if h not in ids_cands:
                info = mcp_cliente.llamar('ver_habilidad', habilidad_id=h)
                if not info.get('error'):
                    cands.append({'habilidad': h, 'titulo': info['nombre'], 'texto': f'{info["nombre"]}. {info["resumen"]}', 'score': 0})
                    ids_cands.append(h)

        metodo, detalle = 'ia', None
        try:
            salida = None
            for _ in range(2):
                try:
                    salida = _Salida.model_validate(llm.chat_json(_prompt(puesto, descripcion, cands, ofertas), _Salida.model_json_schema()))
                    break
                except ValidationError:
                    continue
            if salida is None:
                raise llm.LLMNoDisponible('El modelo devolvió un JSON que no cumple el esquema')
            validas = [h for h in salida.habilidades if h.id in ids_cands]
            descartadas = [h.id for h in salida.habilidades if h.id not in ids_cands]
            if descartadas:
                trazas.paso('decision', 'guardrail_ids', None, {'descartadas': descartadas})
            vistos: set[str] = set()
            habilidades = []
            for h in validas:
                if h.id not in vistos:
                    vistos.add(h.id)
                    habilidades.append(h.model_dump())
            if len(habilidades) < 2:
                raise llm.LLMNoDisponible('El modelo no eligió habilidades válidas del catálogo')
            resumen, consejo = salida.resumen, salida.consejo
            # Guardrail: lo que el modelo cree que «no está» puede estar en el catálogo (no salió entre las candidatas).
            fuera, rescatadas = [], []
            for nombre in salida.fuera_del_catalogo:
                ids = sorted(extraer_habilidades(nombre))
                if len(ids) == 1:
                    info = mcp_cliente.llamar('ver_habilidad', habilidad_id=ids[0])
                    if ids[0] not in vistos and not info.get('error'):
                        vistos.add(ids[0])
                        rescatadas.append(ids[0])
                        habilidades.append({'id': ids[0], 'importancia': 'media', 'por_que': f'El puesto pide {nombre}.'})
                        cands.append({'habilidad': ids[0], 'titulo': info['nombre'], 'texto': info['resumen'], 'score': 0})
                    continue
                fuera.append(nombre)
            if rescatadas:
                trazas.paso('decision', 'estaban_en_el_catalogo', None, {'habilidades': rescatadas})
        except llm.LLMNoDisponible as e:
            metodo, detalle = 'aproximado', str(e)
            elegidas = list(dict.fromkeys(por_alias + ids_cands[:8]))[:10]
            habilidades = [{'id': h, 'importancia': 'alta' if h in por_alias else 'media',
                            'por_que': 'La oferta la nombra.' if h in por_alias else 'Se parece a lo que describe el puesto.'} for h in elegidas]
            resumen, fuera, consejo = '', [], ''

        nombres = {c['habilidad']: c['titulo'] for c in cands}
        for h in habilidades:
            h['nombre'] = nombres.get(h['id'], h['id'])
        orden = {'alta': 0, 'media': 1, 'baja': 2}
        habilidades.sort(key=lambda h: orden[h['importancia']])
        cercanos = [{'id': p['posicion'], 'nombre': p['titulo'], 'similitud': p['score']} for p in puestos]
        resultado = {
            'puesto': puesto, 'resumen': resumen, 'habilidades': habilidades, 'fueraDelCatalogo': fuera, 'consejo': consejo,
            'puestosCercanos': cercanos,
            # Si el puesto se parece mucho a uno del catálogo, conviene usar su ruta (más completa).
            'puestoDelCatalogo': cercanos[0]['id'] if cercanos and cercanos[0]['similitud'] >= MIN_SIMILITUD_PUESTO
            and puestos[0]['metodo'] == 'vector' else None,
            'ofertasParecidas': [{'id': o['ref'], 'titulo': o['titulo'], 'similitud': o['score']} for o in ofertas[:3]],
            'alertas': alertas, 'metodo': metodo, 'detalleIa': detalle,
        }
        trazas.paso('resultado', 'analisis', None, {'habilidades': [h['id'] for h in habilidades], 'metodo': metodo})
        return resultado
