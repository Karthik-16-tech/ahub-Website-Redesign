from sqlalchemy import Column, Integer, String, Text, DateTime, func
from app.database.connection import Base

class FindUsOn(Base):
    __tablename__ = "find_us_on"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    username = Column(String(255), nullable=True)
    description = Column(Text, nullable=True)
    href = Column(String(500), nullable=False)
    icon_name = Column(String(100), default="Globe")
    accent = Column(String(100), nullable=True)
    glow = Column(String(100), nullable=True)
    embed = Column(Text, nullable=True)
    tweet_url = Column(String(500), nullable=True)
    instagram_embed = Column(Text, nullable=True)
    display_order = Column(Integer, default=0)
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())
