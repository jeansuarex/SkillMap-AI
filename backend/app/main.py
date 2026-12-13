"""API de SkillMap AI.

Correr:  uv run python -m uvicorn app.main:app --reload     ·   Documentación: http://localhost:8000/docs
"""
import httpx
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError

from .config import settings
from .db import engine
from .routers import agentes, auth, catalogo, ofertas, plan, practica, yo

app = FastAPI(
    title='SkillMap AI · API',
    version='0.1.0',
    description='Catálogo de puestos y habilidades, plan de estudio, progreso, ofertas de empleo de Panamá y práctica con IA.',
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origenes,
    allow_credentials=True,
    allow_methods=['*'],
    allow_headers=['*'],
)

for r in (catalogo.router, plan.router, auth.router, yo.router, ofertas.router, practica.router, agentes.router):
    app.include_router(r, prefix='/api')


@app.get('/api/salud', tags=['Sistema'])
def salud() -> dict:
    return {'ok': True}


@app.get('/api/estado', tags=['Sistema'])
def estado() -> dict:
    """Lo que muestra el aviso «Cargando… / Listo» del front: base de datos, IA en la nube y Ollama."""
    bd = True
    try:
        with engine.connect() as c:
            c.execute(text('SELECT 1'))
    except SQLAlchemyError:
        bd = False
    try:
        ollama = httpx.get(f'{settings.ollama_url}/api/tags', timeout=1.5).status_code == 200
    except httpx.HTTPError:
        ollama = False
    proveedores = [p.strip() for p in settings.llm_proveedor.split(',')]
    nube = 'openai' in proveedores and bool(settings.llm_api_key)
    return {
        'servidor': True,
        'baseDatos': bd,
        'motorBd': 'PostgreSQL' if settings.database_url.startswith('postgresql') else 'SQLite',
        'iaNube': nube,
        'ollama': ollama,
        'ollamaEnCadena': 'ollama' in proveedores,
    }
