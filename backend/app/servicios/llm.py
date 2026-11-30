"""Cliente del modelo de lenguaje, intercambiable desde backend/.env:

    LLM_PROVEEDOR=ollama   (local; por defecto)     LLM_MODELO=qwen2.5:3b
    LLM_PROVEEDOR=openai   (cualquier API compatible con OpenAI: Groq, Gemini, OpenAI…)
                           LLM_BASE_URL=https://api.groq.com/openai/v1   LLM_API_KEY=...   LLM_MODELO=...
    LLM_PROVEEDOR=ninguno  (sin IA: la app usa la evaluación aproximada)

Siempre pide JSON y lo valida quien llama. Si el modelo no está disponible lanza LLMNoDisponible,
y los agentes caen a su versión sin IA en vez de romper la app.
"""
from __future__ import annotations

import json
import time

import httpx

from ..config import settings


class LLMNoDisponible(RuntimeError):
    pass


def _ollama(mensajes: list[dict], esquema: dict) -> str:
    try:
        r = httpx.post(
            f'{settings.llm_base_url or "http://127.0.0.1:11434"}/api/chat',
            json={'model': settings.llm_modelo, 'messages': mensajes, 'stream': False, 'format': esquema,
                  'options': {'temperature': 0.2}},
            timeout=settings.llm_timeout,
        )
    except httpx.HTTPError as e:
        raise LLMNoDisponible(f'Ollama no responde: {e}') from e
    if r.status_code != 200:
        raise LLMNoDisponible(f'Ollama respondió {r.status_code}: {r.text[:200]}')
    return r.json()['message']['content']


def _openai(mensajes: list[dict], esquema: dict) -> str:
    if not settings.llm_api_key or not settings.llm_base_url:
        raise LLMNoDisponible('Faltan LLM_BASE_URL o LLM_API_KEY en backend/.env')
    # El esquema va en el mensaje del sistema: no todas las APIs compatibles aceptan json_schema.
    mensajes = [{**mensajes[0], 'content': mensajes[0]['content'] + '\n\nResponde SOLO con un objeto JSON con este esquema:\n'
                 + json.dumps(esquema, ensure_ascii=False)}, *mensajes[1:]]
    try:
        r = httpx.post(
            f'{settings.llm_base_url.rstrip("/")}/chat/completions',
            headers={'Authorization': f'Bearer {settings.llm_api_key}'},
            json={'model': settings.llm_modelo, 'messages': mensajes, 'temperature': 0.2,
                  'response_format': {'type': 'json_object'}},
            timeout=settings.llm_timeout,
        )
    except httpx.HTTPError as e:
        raise LLMNoDisponible(f'La API del modelo no responde: {e}') from e
    if r.status_code != 200:
        raise LLMNoDisponible(f'La API del modelo respondió {r.status_code}: {r.text[:200]}')
    return r.json()['choices'][0]['message']['content']


_PROVEEDORES = {'ollama': _ollama, 'openai': _openai}


def chat_json(mensajes: list[dict], esquema: dict) -> dict:
    """Llama al modelo y devuelve el JSON ya parseado (sin validar: eso lo hace quien llama)."""
    fn = _PROVEEDORES.get(settings.llm_proveedor)
    if fn is None:
        raise LLMNoDisponible('IA desactivada (LLM_PROVEEDOR=ninguno)')
    inicio = time.perf_counter()
    texto = fn(mensajes, esquema)
    chat_json.ultima_duracion = time.perf_counter() - inicio  # para las trazas
    try:
        datos = json.loads(texto)
    except json.JSONDecodeError as e:
        raise LLMNoDisponible(f'El modelo no devolvió JSON válido: {texto[:120]}') from e
    if not isinstance(datos, dict):
        raise LLMNoDisponible('El modelo no devolvió un objeto JSON')
    return datos


chat_json.ultima_duracion = 0.0


def estado() -> dict:
    """¿Hay IA disponible ahora? (lo usa el front para avisar cuando la evaluación es aproximada)."""
    p = settings.llm_proveedor
    if p not in _PROVEEDORES:
        return {'proveedor': p, 'modelo': None, 'disponible': False, 'detalle': 'IA desactivada'}
    if p == 'ollama':
        try:
            tags = httpx.get(f'{settings.llm_base_url or "http://127.0.0.1:11434"}/api/tags', timeout=3).json()
        except (httpx.HTTPError, ValueError):
            return {'proveedor': p, 'modelo': settings.llm_modelo, 'disponible': False, 'detalle': 'Ollama no está corriendo'}
        nombres = {m['name'] for m in tags.get('models', [])}
        if settings.llm_modelo not in nombres:
            return {'proveedor': p, 'modelo': settings.llm_modelo, 'disponible': False,
                    'detalle': f'Falta el modelo: ollama pull {settings.llm_modelo}'}
        return {'proveedor': p, 'modelo': settings.llm_modelo, 'disponible': True, 'detalle': 'IA local (puede tardar ~30 s por respuesta)'}
    ok = bool(settings.llm_api_key and settings.llm_base_url)
    return {'proveedor': p, 'modelo': settings.llm_modelo, 'disponible': ok,
            'detalle': 'API en la nube' if ok else 'Faltan LLM_BASE_URL o LLM_API_KEY'}
