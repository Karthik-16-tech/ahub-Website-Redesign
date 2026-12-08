from sqlalchemy import Column, Integer, String, Text, Boolean, DateTime, func
from app.database.connection import Base

class AssociatedWith(Base):
    __tablename__ = "associated_with"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    logo_url = Column(String(500), nullable=False)
    website_url = Column(String(500), nullable=True)
    show_in_ticker = Column(Boolean, default=True)
    display_order = Column(Integer, default=0)
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())
