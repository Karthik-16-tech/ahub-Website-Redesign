from sqlalchemy import Column, Integer, String, Text, DateTime, func
from app.database.connection import Base

class PortfolioCompany(Base):
    __tablename__ = "portfolio_companies"

    id = Column(Integer, primary_key=True, index=True)
    slot_id = Column(String(100), unique=True, nullable=False, index=True)
    name = Column(String(255), nullable=False)
    category = Column(String(100), default="STARTUP")
    industry = Column(String(100), default="")
    short_description = Column(Text, nullable=True)
    founder_name = Column(String(255), nullable=True)
    founder_title = Column(String(255), nullable=True)
    funding_stage = Column(String(100), nullable=True)
    website_url = Column(String(500), nullable=True)
    logo_url = Column(String(500), nullable=True)
    founder_image_url = Column(String(500), nullable=True)
    display_order = Column(Integer, default=0)
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())
