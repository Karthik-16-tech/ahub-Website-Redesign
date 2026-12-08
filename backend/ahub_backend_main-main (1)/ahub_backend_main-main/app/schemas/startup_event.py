from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class StartupEventBase(BaseModel):
    title: str = Field(..., min_length=1, max_length=255)
    image_url: str | None = Field(default=None, max_length=500)
    month: str = Field(..., min_length=1, max_length=10)
    day: str = Field(..., min_length=1, max_length=10)
    year: str = Field(..., max_length=10)
    event_type: str = Field(..., min_length=1, max_length=100)
    category: str = Field(default="all", max_length=50)
    location: str = Field(..., min_length=1, max_length=255)
    time: str = Field(..., min_length=1, max_length=100)
    description: str = Field(..., min_length=1)
    detailed_description: str | None = None
    status: str = Field(default="Upcoming", max_length=20)
    instagram_link: str | None = Field(default=None, max_length=500)
    
    # New fields
    featured: bool = False
    registration_link: str | None = Field(default=None, max_length=500)
    panel_details: str | None = None
    
    display_order: int = 0


class StartupEventCreate(StartupEventBase):
    pass


class StartupEventUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=255)
    image_url: str | None = Field(default=None, max_length=500)
    month: str | None = Field(default=None, max_length=10)
    day: str | None = Field(default=None, max_length=10)
    year: str | None = Field(default=None, max_length=10)
    event_type: str | None = Field(default=None, max_length=100)
    category: str | None = Field(default=None, max_length=50)
    location: str | None = Field(default=None, max_length=255)
    time: str | None = Field(default=None, max_length=100)
    description: str | None = None
    detailed_description: str | None = None
    status: str | None = Field(default=None, max_length=20)
    instagram_link: str | None = Field(default=None, max_length=500)
    
    # New fields
    featured: bool | None = None
    registration_link: str | None = Field(default=None, max_length=500)
    panel_details: str | None = None
    
    display_order: int | None = None


class StartupEventResponse(StartupEventBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime
    updated_at: datetime
