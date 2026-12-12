"""Cliente del modelo de lenguaje, configurable desde backend/.env como una CADENA DE RESPALDO:

    LLM_PROVEEDOR=openai,ollama   Groq (u otra API compatible con OpenAI) y, si falla, Ollama local
                                  LLM_BASE_URL=https://api.groq.com/openai/v1   LLM_API_KEY=...   LLM_MODELO=...
    LLM_PROVEEDOR=ollama          solo local (OLLAMA_MODELO=qwen2.5:3b)
    LLM_PROVEEDOR=ninguno         sin IA: la app usa la evaluación aproximada

Si fallan todos los de la cadena (sin internet y Ollama cerrado), los agentes caen a su versión sin IA.

Siempre pide JSON y lo valida quien llama. Si el modelo no está disponible lanza LLMNoDisponible,
y los agentes caen a su versión sin IA en vez de romper la app.
"""
from __future__ import annotations

import json
import time

import httpx

from ..config import settings
from . import trazas


class LLMNoDisponible(RuntimeError):
    pass


MAX_ESPERA_429 = 20  # segundos


def _segundos(valor: str | None) -> float | None:
    try:
        return float(valor) if valor is not None else None
    except ValueError:
        return None


# Como en el RAG: con Ollama cerrado, Windows tarda ~2 s en rechazar cada conexión. Tras un fallo de conexión
# no se vuelve a intentar durante REINTENTO_OLLAMA segundos (cuando Groq falla, cada agente perdía esos 2 s).
REINTENTO_OLLAMA = 60
_ollama_caido_hasta = 0.0


def _ollama(mensajes: list[dict], esquema: dict) -> str:
    global _ollama_caido_hasta
    if time.monotonic() < _ollama_caido_hasta:
        raise LLMNoDisponible('Ollama no respondía hace un momento (se reintenta en menos de un minuto)')
    try:
        r = httpx.post(
            f'{settings.ollama_url}/api/chat',
            json={'model': settings.ollama_modelo, 'messages': mensajes, 'stream': False, 'format': esquema,
                  'options': {'temperature': 0.2}},
            timeout=httpx.Timeout(settings.llm_timeout, connect=5),
        )
    except (httpx.ConnectError, httpx.ConnectTimeout) as e:
        _ollama_caido_hasta = time.monotonic() + REINTENTO_OLLAMA
        raise LLMNoDisponible(f'Ollama no responde: {e}') from e
    except httpx.HTTPError as e:
        raise LLMNoDisponible(f'Ollama no responde: {e}') from e
    _ollama_caido_hasta = 0.0
    if r.status_code != 200:
        raise LLMNoDisponible(f'Ollama respondió {r.status_code}: {r.text[:200]}')
    return r.json()['message']['content']


def _openai(mensajes: list[dict], esquema: dict) -> str:
    if not (settings.llm_api_key and settings.llm_base_url and settings.llm_modelo):
        raise LLMNoDisponible('Faltan LLM_BASE_URL, LLM_API_KEY o LLM_MODELO en backend/.env')
    # El esquema va en el mensaje del sistema: no todas las APIs compatibles aceptan json_schema.
    mensajes = [{**mensajes[0], 'content': mensajes[0]['content'] + '\n\nResponde SOLO con un objeto JSON con este esquema:\n'
                 + json.dumps(esquema, ensure_ascii=False)}, *mensajes[1:]]
    for intento in range(2):
        try:
            r = httpx.post(
                f'{settings.llm_base_url.rstrip("/")}/chat/completions',
                headers={'Authorization': f'Bearer {settings.llm_api_key}'},
                json={'model': settings.llm_modelo, 'messages': mensajes, 'temperature': 0.2,
                      'response_format': {'type': 'json_object'}},
                timeout=min(settings.llm_timeout, 30),  # en la nube, si tarda más de 30 s mejor pasar a Ollama
            )
        except httpx.HTTPError as e:
            raise LLMNoDisponible(f'La API del modelo no responde: {e}') from e
        # Límite por minuto (Groq gratis: 8000 tokens/min). Si pide esperar poco, conviene más que caer a Ollama (~1-3 min).
        espera = _segundos(r.headers.get('retry-after'))
        if r.status_code == 429 and intento == 0 and espera is not None and espera <= MAX_ESPERA_429:
            time.sleep(espera + 0.5)
            continue
        break
    if r.status_code != 200:
        raise LLMNoDisponible(f'La API del modelo respondió {r.status_code}: {r.text[:200]}')
    return r.json()['choices'][0]['message']['content']


_PROVEEDORES = {'ollama': _ollama, 'openai': _openai}


def cadena() -> list[str]:
    return [p.strip() for p in settings.llm_proveedor.split(',') if p.strip() in _PROVEEDORES]


def _parsear(texto: str) -> dict:
    try:
        datos = json.loads(texto)
    except json.JSONDecodeError as e:
        raise LLMNoDisponible(f'El modelo no devolvió JSON válido: {texto[:120]}') from e
    if not isinstance(datos, dict):
        raise LLMNoDisponible('El modelo no devolvió un objeto JSON')
    return datos


def chat_json(mensajes: list[dict], esquema: dict) -> dict:
    """Prueba cada proveedor de la cadena en orden y devuelve el primer JSON válido (sin validar el esquema:
    eso lo hace quien llama). Guarda cuál respondió y cuánto tardó, para las trazas."""
    proveedores = cadena()
    if not proveedores:
        raise LLMNoDisponible('IA desactivada (LLM_PROVEEDOR=ninguno)')
    fallas = []
    pedido = mensajes[-1]['content'][:200]
    for nombre in proveedores:
        inicio = time.perf_counter()
        try:
            datos = _parsear(_PROVEEDORES[nombre](mensajes, esquema))
        except LLMNoDisponible as e:
            fallas.append(f'{nombre}: {e}')
            trazas.paso('llm', 'chat_json', {'pedido': pedido}, {'error': str(e)[:200]}, ok=False,
                        ms=(time.perf_counter() - inicio) * 1000, proveedor=nombre)
            continue
        chat_json.ultima_duracion = time.perf_counter() - inicio
        chat_json.ultimo_proveedor = nombre
        trazas.paso('llm', 'chat_json', {'pedido': pedido}, {'campos': list(datos)}, ms=chat_json.ultima_duracion * 1000,
                    proveedor=f'{nombre}:{settings.llm_modelo if nombre == "openai" else settings.ollama_modelo}')
        return datos
    raise LLMNoDisponible(' · '.join(fallas))


chat_json.ultima_duracion = 0.0
chat_json.ultimo_proveedor = None


def _estado_ollama() -> dict:
    base = {'proveedor': 'ollama', 'modelo': settings.ollama_modelo}
    try:
        tags = httpx.get(f'{settings.ollama_url}/api/tags', timeout=3).json()
    except (httpx.HTTPError, ValueError):
        return {**base, 'disponible': False, 'detalle': 'Ollama no está abierto'}
    if settings.ollama_modelo not in {m['name'] for m in tags.get('models', [])}:
        return {**base, 'disponible': False, 'detalle': f'Falta el modelo: ollama pull {settings.ollama_modelo}'}
    return {**base, 'disponible': True, 'detalle': 'local, ~15-30 s por respuesta'}


def _estado_openai() -> dict:
    ok = bool(settings.llm_api_key and settings.llm_base_url and settings.llm_modelo)
    return {'proveedor': 'openai', 'modelo': settings.llm_modelo or None, 'disponible': ok,
            'detalle': 'en la nube' if ok else 'Faltan LLM_BASE_URL, LLM_API_KEY o LLM_MODELO'}


def estado() -> dict:
    """¿Qué IA se usará ahora? Revisa la cadena y devuelve el primero disponible (y el detalle de cada uno).
    No llama a la API de la nube (no gasta peticiones): solo revisa que esté configurada."""
    revisar = {'ollama': _estado_ollama, 'openai': _estado_openai}
    detalle = [revisar[p]() for p in cadena()]
    if not detalle:
        return {'proveedor': 'ninguno', 'modelo': None, 'disponible': False, 'detalle': 'IA desactivada', 'cadena': []}
    activo = next((d for d in detalle if d['disponible']), detalle[0])
    return {**activo, 'cadena': detalle}
