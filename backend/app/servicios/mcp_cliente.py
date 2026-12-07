"""Cliente MCP de los agentes: llaman a las herramientas por el protocolo MCP (no importándolas directo).

Usa el transporte en memoria del SDK: el mismo servidor de app/mcp_servidor.py, sin lanzar otro proceso
(más rápido y sin problemas con el Control de aplicaciones de Windows). Cada llamada queda en la traza.
"""
from __future__ import annotations

import asyncio
import json
import logging
import time
from typing import Any

from mcp.shared.memory import create_connected_server_and_client_session

from . import trazas

logging.getLogger('mcp').setLevel(logging.WARNING)  # sin el «Processing request…» de cada llamada
logging.getLogger('httpx').setLevel(logging.WARNING)


class ErrorHerramienta(RuntimeError):
    pass


async def _llamar(nombre: str, args: dict) -> Any:
    from ..mcp_servidor import servidor  # import tardío: el servidor importa las herramientas

    async with create_connected_server_and_client_session(servidor._mcp_server) as sesion:
        r = await sesion.call_tool(nombre, args)
    if r.isError:
        raise ErrorHerramienta(' '.join(getattr(c, 'text', '') for c in r.content)[:300] or f'Falló {nombre}')
    if r.structuredContent is not None:
        datos = r.structuredContent
        # FastMCP envuelve las listas y escalares en {"result": ...}
        return datos['result'] if set(datos) == {'result'} else datos
    textos = [c.text for c in r.content if getattr(c, 'type', '') == 'text']
    try:
        return json.loads(textos[0]) if len(textos) == 1 else [json.loads(t) for t in textos]
    except (json.JSONDecodeError, IndexError):
        return textos


async def _listar() -> list[dict]:
    from ..mcp_servidor import servidor

    async with create_connected_server_and_client_session(servidor._mcp_server) as sesion:
        r = await sesion.list_tools()
    return [{'nombre': t.name, 'descripcion': (t.description or '').strip(), 'parametros': t.inputSchema} for t in r.tools]


def llamar(nombre: str, **args) -> Any:
    """Llama a una herramienta MCP y la registra en la traza (entrada, salida resumida, ms)."""
    inicio = time.perf_counter()
    try:
        res = asyncio.run(_llamar(nombre, args))
    except Exception as e:
        trazas.paso('herramienta', f'mcp:{nombre}', args, {'error': str(e)[:300]}, ok=False, ms=(time.perf_counter() - inicio) * 1000)
        raise ErrorHerramienta(str(e)) from e
    trazas.paso('herramienta', f'mcp:{nombre}', args, res, ms=(time.perf_counter() - inicio) * 1000)
    return res


def listar() -> list[dict]:
    return asyncio.run(_listar())
