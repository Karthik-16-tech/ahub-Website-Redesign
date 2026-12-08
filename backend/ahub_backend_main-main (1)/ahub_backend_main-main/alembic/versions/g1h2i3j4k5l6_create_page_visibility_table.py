"""create_page_visibility_table

Revision ID: g1h2i3j4k5l6
Revises: f0a1b2c3d4e5
Create Date: 2026-08-01 22:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'g1h2i3j4k5l6'
down_revision: Union[str, Sequence[str], None] = 'f0a1b2c3d4e5'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        'page_visibility',
        sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
        sa.Column('page_key', sa.String(length=100), nullable=False),
        sa.Column('is_visible', sa.Boolean(), nullable=False, server_default=sa.text('true')),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('page_key'),
    )
    op.create_index('ix_page_visibility_page_key', 'page_visibility', ['page_key'])


def downgrade() -> None:
    op.drop_index('ix_page_visibility_page_key', table_name='page_visibility')
    op.drop_table('page_visibility')
