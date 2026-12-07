"""Columna de vectores que funciona en las dos bases:

- PostgreSQL: tipo `vector(768)` de pgvector (búsqueda con el operador `<=>` y un índice HNSW).
- SQLite: lista JSON; la similitud se calcula en Python (alcanza para unos miles de fragmentos).

No usa el paquete `pgvector` de Python porque necesita numpy, y Windows bloquea sus DLL en esta máquina.
"""
from __future__ import annotations

from sqlalchemy import JSON
from sqlalchemy.types import TypeDecorator, UserDefinedType

from .config import settings


class _VectorPG(UserDefinedType):
    cache_ok = True

    def __init__(self, dim: int):
        self.dim = dim

    def get_col_spec(self, **_) -> str:
        return f'vector({self.dim})'

    def bind_processor(self, dialect):
        return lambda v: None if v is None else texto_vector(v)

    def result_processor(self, dialect, coltype):
        return lambda v: None if v is None else [float(x) for x in v.strip('[]').split(',')] if isinstance(v, str) else list(v)


def texto_vector(v: list[float]) -> str:
    return '[' + ','.join(f'{x:.7g}' for x in v) + ']'


class Vector(TypeDecorator):
    impl = JSON(none_as_null=True)  # None = NULL de SQL (no el texto JSON 'null'), para que IS NULL funcione
    cache_ok = True

    def __init__(self, dim: int | None = None):
        super().__init__()
        self.dim = dim or settings.rag_dimension

    def load_dialect_impl(self, dialect):
        if dialect.name == 'postgresql':
            return dialect.type_descriptor(_VectorPG(self.dim))
        return dialect.type_descriptor(JSON(none_as_null=True))
