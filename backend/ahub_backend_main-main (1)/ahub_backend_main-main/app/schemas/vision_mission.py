from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class VisionMissionBase(BaseModel):
    section_type: str = Field(..., min_length=1, max_length=20)
    heading: str = Field(..., min_length=1, max_length=255)
    description: str | None = None
    image_url: str | None = Field(default=None, max_length=500)
    display_order: int = 0


class VisionMissionCreate(VisionMissionBase):
    pass


class VisionMissionUpdate(BaseModel):
    section_type: str | None = Field(default=None, min_length=1, max_length=20)
    heading: str | None = Field(default=None, min_length=1, max_length=255)
    description: str | None = None
    image_url: str | None = Field(default=None, max_length=500)
    display_order: int | None = None


class VisionMissionResponse(VisionMissionBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime
    updated_at: datetime
