import itertools

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, event
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app import models  # noqa: F401
from app.cargar_datos import cargar, leer_archivo
from app.config import settings
from app.db import Base, get_db
from app.main import app
from app.servicios import herramientas, rag


@pytest.fixture(scope='session')
def Sesion():
    """Base SQLite en memoria con el catálogo real cargado (una vez para todas las pruebas)."""
    engine = create_engine('sqlite://', connect_args={'check_same_thread': False}, poolclass=StaticPool)

    @event.listens_for(engine, 'connect')
    def _fk(conn, _):
        conn.execute('PRAGMA foreign_keys=ON')

    Base.metadata.create_all(engine)
    S = sessionmaker(engine, autoflush=False, expire_on_commit=False)
    with S() as db:
        cargar(db, leer_archivo())
        rag.indexar(db, con_embeddings=False)  # sin Ollama: el RAG de las pruebas busca por palabras (BM25)
    herramientas.fabrica_sesion = S  # las herramientas MCP abren su propia sesión
    return S


@pytest.fixture(autouse=True)
def sin_ia(monkeypatch):
    """Ninguna prueba llama a un modelo real (Ollama o API): las que lo necesitan lo simulan."""
    monkeypatch.setattr(settings, 'llm_proveedor', 'ninguno')

    def sin_embeddings(*a, **k):
        raise rag.SinEmbeddings('Ollama desactivado en las pruebas')
    monkeypatch.setattr(rag, 'embeber', sin_embeddings)


@pytest.fixture
def db(Sesion):
    with Sesion() as s:
        yield s


@pytest.fixture
def client(Sesion, monkeypatch):
    def _get_db():
        with Sesion() as s:
            yield s

    app.dependency_overrides[get_db] = _get_db
    monkeypatch.setattr(settings, 'clave_ingesta', 'clave-de-prueba')
    with TestClient(app) as c:
        yield c
    app.dependency_overrides.clear()


_n = itertools.count()


@pytest.fixture
def registrar(client):
    """Crea un usuario nuevo y devuelve las cabeceras con su token."""
    def _registrar(**extra):
        datos = {'nombre': 'Ana Pérez', 'correo': f'ana{next(_n)}@ejemplo.com', 'clave': 'secreta123', 'objetivos': ['ds'], **extra}
        r = client.post('/api/auth/registro', json=datos)
        assert r.status_code == 201, r.text
        return {'Authorization': f"Bearer {r.json()['access_token']}"}
    return _registrar
