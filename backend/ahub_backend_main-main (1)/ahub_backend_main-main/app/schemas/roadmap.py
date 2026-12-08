from datetime import datetime

from pydantic import BaseModel, ConfigDict


class RoadmapBase(BaseModel):
    image_url: str | None = None


class RoadmapCreate(RoadmapBase):
    pass


class RoadmapUpdate(BaseModel):
    image_url: str | None = None


class RoadmapResponse(RoadmapBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime
    updated_at: datetime
