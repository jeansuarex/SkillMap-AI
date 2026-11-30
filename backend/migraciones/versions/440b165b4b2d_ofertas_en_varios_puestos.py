"""ofertas en varios puestos

Revision ID: 440b165b4b2d
Revises: 0cfcfa44e679
Create Date: 2026-11-30 02:38:14.793570

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '440b165b4b2d'
down_revision: Union[str, Sequence[str], None] = '0cfcfa44e679'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Una oferta puede pertenecer a varios puestos: se pasa ofertas.puesto_id a la tabla oferta_puesto."""
    op.create_table(
        'oferta_puesto',
        sa.Column('oferta_id', sa.Integer(), nullable=False),
        sa.Column('posicion_id', sa.String(length=40), nullable=False),
        sa.ForeignKeyConstraint(['oferta_id'], ['ofertas.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['posicion_id'], ['posiciones.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('oferta_id', 'posicion_id'),
    )
    op.create_index(op.f('ix_oferta_puesto_posicion_id'), 'oferta_puesto', ['posicion_id'], unique=False)
    op.execute('INSERT INTO oferta_puesto (oferta_id, posicion_id) SELECT id, puesto_id FROM ofertas WHERE puesto_id IS NOT NULL')
    with op.batch_alter_table('ofertas') as batch:
        batch.drop_index(batch.f('ix_ofertas_puesto_id'))
        batch.drop_column('puesto_id')


def downgrade() -> None:
    with op.batch_alter_table('ofertas') as batch:
        batch.add_column(sa.Column('puesto_id', sa.String(length=40), nullable=True))
        batch.create_index(batch.f('ix_ofertas_puesto_id'), ['puesto_id'], unique=False)
    op.execute('UPDATE ofertas SET puesto_id = (SELECT MIN(posicion_id) FROM oferta_puesto WHERE oferta_id = ofertas.id)')
    op.drop_index(op.f('ix_oferta_puesto_posicion_id'), table_name='oferta_puesto')
    op.drop_table('oferta_puesto')
