"""rename partners is_popular to show_in_ticker

Revision ID: c5d6e7f8a9b0
Revises: b3c4d5e6f7a8
Create Date: 2026-06-29 12:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "c5d6e7f8a9b0"
down_revision: Union[str, Sequence[str], None] = "b3c4d5e6f7a8"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.alter_column("partners", "is_popular", new_column_name="show_in_ticker", existing_type=sa.Boolean())


def downgrade() -> None:
    op.alter_column("partners", "show_in_ticker", new_column_name="is_popular", existing_type=sa.Boolean())
