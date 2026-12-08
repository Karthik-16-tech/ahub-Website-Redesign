"""merge multiple heads

Revision ID: cef3bd5c2549
Revises: 67596a36384a, c5d6e7f8a9b0, d6e7f8a9b0c1, g1h2i3j4k5l6
Create Date: 2026-08-01 22:30:24.904527

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'cef3bd5c2549'
down_revision: Union[str, Sequence[str], None] = ('67596a36384a', 'c5d6e7f8a9b0', 'd6e7f8a9b0c1', 'g1h2i3j4k5l6')
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    pass


def downgrade() -> None:
    """Downgrade schema."""
    pass
