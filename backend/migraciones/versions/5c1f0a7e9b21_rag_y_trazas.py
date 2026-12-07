"""RAG (fragmentos con embedding) y trazas de los agentes

Revision ID: 5c1f0a7e9b21
Revises: 374ee61e02ee
Create Date: 2026-12-07 10:00:00

En PostgreSQL activa pgvector, la columna es vector(768) y lleva un índice HNSW (distancia coseno).
En SQLite la columna es JSON y la similitud se calcula en Python.
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = '5c1f0a7e9b21'
down_revision: Union[str, Sequence[str], None] = '374ee61e02ee'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    pg = op.get_bind().dialect.name == 'postgresql'
    if pg:
        op.execute('CREATE EXTENSION IF NOT EXISTS vector')
    op.create_table(
        'fragmentos',
        sa.Column('id', sa.Integer(), primary_key=True),
        sa.Column('tipo', sa.String(20), nullable=False),
        sa.Column('ref', sa.String(80), nullable=False),
        sa.Column('habilidad_id', sa.String(40), nullable=False, server_default=''),
        sa.Column('posicion_id', sa.String(40), nullable=False, server_default=''),
        sa.Column('titulo', sa.String(300), nullable=False),
        sa.Column('texto', sa.Text(), nullable=False),
        sa.Column('huella', sa.String(64), nullable=False),
        *([] if pg else [sa.Column('embedding', sa.JSON(), nullable=True)]),
        sa.UniqueConstraint('tipo', 'ref', name='uq_fragmento'),
    )
    if pg:
        op.execute('ALTER TABLE fragmentos ADD COLUMN embedding vector(768)')
        op.execute('CREATE INDEX ix_fragmentos_embedding ON fragmentos USING hnsw (embedding vector_cosine_ops)')
    op.create_index('ix_fragmentos_tipo', 'fragmentos', ['tipo'])
    op.create_index('ix_fragmentos_habilidad_id', 'fragmentos', ['habilidad_id'])
    op.create_index('ix_fragmentos_posicion_id', 'fragmentos', ['posicion_id'])

    op.create_table(
        'trazas_agentes',
        sa.Column('id', sa.Integer(), primary_key=True),
        sa.Column('corrida', sa.String(36), nullable=False),
        sa.Column('orden', sa.Integer(), nullable=False),
        sa.Column('agente', sa.String(40), nullable=False),
        sa.Column('tipo', sa.String(20), nullable=False),
        sa.Column('nombre', sa.String(120), nullable=False, server_default=''),
        sa.Column('entrada', sa.JSON(), nullable=True),
        sa.Column('salida', sa.JSON(), nullable=True),
        sa.Column('proveedor', sa.String(40), nullable=True),
        sa.Column('ok', sa.Boolean(), nullable=False, server_default=sa.true()),
        sa.Column('ms', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('fecha', sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index('ix_trazas_agentes_corrida', 'trazas_agentes', ['corrida'])
    op.create_index('ix_trazas_agentes_fecha', 'trazas_agentes', ['fecha'])


def downgrade() -> None:
    op.drop_table('trazas_agentes')
    op.drop_table('fragmentos')
