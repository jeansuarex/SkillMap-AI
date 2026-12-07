"""API de SkillMap AI.

Correr:  uv run python -m uvicorn app.main:app --reload     ·   Documentación: http://localhost:8000/docs
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .config import settings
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
