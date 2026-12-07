"""Configuración leída de variables de entorno o del archivo backend/.env (ver .env.example)."""
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file='.env', env_file_encoding='utf-8', extra='ignore')

    # SQLite sirve para desarrollar sin instalar nada. Con PostgreSQL:
    #   postgresql+pg8000://skillmap:skillmap@localhost:5432/skillmap
    # (pg8000 es Python puro: Windows bloquea la DLL de psycopg en esta máquina).
    database_url: str = 'sqlite:///./skillmap.db'

    jwt_secreto: str = 'solo-para-desarrollo-cambiar-en-produccion-0000'  # mínimo 32 caracteres
    jwt_minutos: int = 60 * 24 * 7  # una semana
    cors_origenes: list[str] = ['http://localhost:5173', 'http://127.0.0.1:5173']

    # Clave que debe mandar n8n (cabecera X-API-Key) para ingestar ofertas. Vacía = ingesta desactivada.
    clave_ingesta: str = ''
    # Proveedor de Google Jobs: 'jsearch' (RapidAPI) o 'serpapi'. Basta la clave del que se use.
    proveedor_ofertas: str = 'jsearch'
    jsearch_api_key: str = ''
    serpapi_api_key: str = ''
    pais_ofertas: str = 'Panamá'
    pais_codigo: str = 'pa'

    # Modelo de lenguaje para los agentes (ver app/servicios/llm.py).
    # Cadena de respaldo, en orden: si el primero falla (sin internet, límite, caído) se usa el siguiente.
    # Ej.: 'openai,ollama' = Groq en la nube y, si falla, Ollama local. 'ninguno' = sin IA.
    llm_proveedor: str = 'ollama'
    # API compatible con OpenAI (Groq, Gemini, OpenAI…)
    llm_modelo: str = ''
    llm_base_url: str = ''
    llm_api_key: str = ''
    # Ollama (local)
    ollama_modelo: str = 'qwen2.5:3b'
    ollama_url: str = 'http://127.0.0.1:11434'
    llm_timeout: float = 180.0
    # RAG: embeddings locales con Ollama. Sin Ollama, la búsqueda cae a palabras clave (BM25).
    rag_modelo: str = 'nomic-embed-text'
    rag_dimension: int = 768
    # Webhook de n8n al terminar una entrevista (reporte por correo). Vacío = no se avisa.
    n8n_webhook_entrevista: str = ''


settings = Settings()
