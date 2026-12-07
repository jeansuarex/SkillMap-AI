"""Servidor MCP de SkillMap AI (Labs 7 y 16).

Publica las herramientas de app/servicios/herramientas.py (catálogo, ruta, RAG, recursos, demanda de ofertas)
para cualquier cliente MCP: Claude Desktop, Claude Code, el inspector de MCP o los propios agentes de SkillMap.

    uv run python -m app.mcp_servidor          (stdio; así lo lanzan Claude Desktop / Claude Code)

Configuración para Claude Code: el archivo .mcp.json de la raíz del repo ya lo registra.
"""
from __future__ import annotations

from mcp.server.fastmcp import FastMCP

from .servicios import herramientas

INSTRUCCIONES = (
    'Herramientas de SkillMap AI, una app que arma rutas de estudio para puestos de datos y tecnología en Panamá. '
    'Usa listar_puestos para ver los ids, calcular_ruta para el orden de estudio y las horas, buscar_conocimiento '
    'para buscar en el contenido (RAG) y recursos_para para recomendar cursos y libros. Todas son de solo lectura.'
)


def crear_servidor() -> FastMCP:
    mcp = FastMCP('skillmap', instructions=INSTRUCCIONES)
    for f in herramientas.TODAS:
        mcp.add_tool(f, name=f.__name__, description=f.__doc__)

    @mcp.resource('skillmap://puestos', mime_type='application/json')
    def puestos() -> list[dict]:
        """Lista de puestos del catálogo."""
        return herramientas.listar_puestos()

    @mcp.prompt()
    def plan_de_estudio(puesto: str, horas_semana: int = 8) -> str:
        """Pide un plan semanal para un puesto usando las herramientas de SkillMap."""
        return (f'Quiero prepararme para el puesto «{puesto}» con {horas_semana} horas por semana. '
                'Usa listar_puestos para encontrar su id, calcular_ruta para el orden y recursos_para en las 3 primeras '
                'habilidades. Dame un plan por semanas.')

    return mcp


servidor = crear_servidor()

if __name__ == '__main__':
    servidor.run()  # stdio
