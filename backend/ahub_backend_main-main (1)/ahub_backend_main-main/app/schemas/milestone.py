from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class MilestoneBase(BaseModel):
    year_label: str = Field(..., min_length=1, max_length=50)
    image_url: str | None = Field(default=None, max_length=500)
    tagline: str | None = Field(default=None, max_length=255)
    display_order: int = 0


class MilestoneCreate(MilestoneBase):
    pass


class MilestoneUpdate(BaseModel):
    year_label: str | None = Field(default=None, min_length=1, max_length=50)
    image_url: str | None = Field(default=None, max_length=500)
    tagline: str | None = Field(default=None, max_length=255)
    display_order: int | None = None


class MilestoneResponse(MilestoneBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime
    updated_at: datetime
