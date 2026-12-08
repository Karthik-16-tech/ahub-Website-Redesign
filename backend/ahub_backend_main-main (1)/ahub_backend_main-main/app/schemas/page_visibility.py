from pydantic import BaseModel


class PageVisibilityResponse(BaseModel):
    page_key: str
    is_visible: bool

    model_config = {"from_attributes": True}


class PageVisibilityUpdate(BaseModel):
    is_visible: bool
