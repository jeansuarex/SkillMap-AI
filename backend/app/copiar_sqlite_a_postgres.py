"""Copia a PostgreSQL lo que `cargar_datos` no trae: cuentas, progreso, sesiones, ofertas, trazas y el índice
del RAG (con sus embeddings, para no volver a calcularlos con Ollama).

Uso (con PostgreSQL ya migrado y con el catálogo cargado):
    uv run python -m app.copiar_sqlite_a_postgres [ruta/a/skillmap.db]

Solo llena tablas que en PostgreSQL estén vacías; no borra ni pisa nada. SQLite queda igual.
"""
from __future__ import annotations

import sys

from sqlalchemy import func, select, text

from . import models  # noqa: F401  (registra las tablas en Base.metadata)
from .config import settings
from .db import Base, crear_engine


def copiar(origen_url: str, destino_url: str) -> dict[str, int]:
    origen, destino = crear_engine(origen_url), crear_engine(destino_url)
    if destino.dialect.name != 'postgresql':
        raise SystemExit(f'El destino debe ser PostgreSQL (DATABASE_URL={destino_url})')
    copiadas: dict[str, int] = {}
    with origen.connect() as o, destino.begin() as d:
        for tabla in Base.metadata.sorted_tables:  # padres antes que hijas (llaves foráneas)
            if d.scalar(select(func.count()).select_from(tabla)):
                continue
            filas = [dict(f._mapping) for f in o.execute(select(tabla))]
            if not filas:
                continue
            d.execute(tabla.insert(), filas)
            copiadas[tabla.name] = len(filas)
            # Que los próximos INSERT no choquen con los ids copiados.
            for col in tabla.primary_key.columns:
                if col.autoincrement is not False and col.type.python_type is int:
                    d.execute(text(f"SELECT setval(pg_get_serial_sequence('{tabla.name}', '{col.name}'), "
                                   f'(SELECT COALESCE(MAX({col.name}), 1) FROM {tabla.name}))'))
    return copiadas


if __name__ == '__main__':
    ruta = sys.argv[1] if len(sys.argv) > 1 else './skillmap.db'
    print('Copiado:', copiar(f'sqlite:///{ruta}', settings.database_url))
