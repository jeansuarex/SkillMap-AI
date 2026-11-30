from collections.abc import Iterator

from sqlalchemy import create_engine, event
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

from .config import settings


class Base(DeclarativeBase):
    pass


def crear_engine(url: str):
    es_sqlite = url.startswith('sqlite')
    engine = create_engine(url, connect_args={'check_same_thread': False} if es_sqlite else {})
    if es_sqlite:
        # SQLite no revisa las llaves foráneas si no se le pide.
        @event.listens_for(engine, 'connect')
        def _fk(conn, _):
            conn.execute('PRAGMA foreign_keys=ON')

    return engine


engine = crear_engine(settings.database_url)
SessionLocal = sessionmaker(engine, autoflush=False, expire_on_commit=False)


def get_db() -> Iterator[Session]:
    with SessionLocal() as db:
        yield db
