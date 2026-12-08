from datetime import datetime
from typing import Any

from pydantic import BaseModel, ConfigDict, Field


class FormFieldSchema(BaseModel):
    model_config = ConfigDict(extra="allow")

    id: str
    type: str = "text"
    label: str = ""
    placeholder: str = ""
    required: bool = False
    options: list[str] | None = None
    order: int = 0
    accept: str | None = None
    value: str | None = None


class JoinUsFormConfigBase(BaseModel):
    form_type: str = "join_us"
    title: str = ""
    subtitle: str | None = None
    submit_button_text: str = "Submit"
    success_message: str = "Thank you for your submission!"
    fields: list[dict[str, Any] | FormFieldSchema | Any] = []


class JoinUsFormConfigUpdate(BaseModel):
    title: str | None = None
    subtitle: str | None = None
    submit_button_text: str | None = None
    success_message: str | None = None
    fields: list[dict[str, Any] | FormFieldSchema | Any] | None = None


class JoinUsFormConfigResponse(JoinUsFormConfigBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime
    updated_at: datetime


class SubmissionData(BaseModel):
    form_type: str = "join_us"
    data: dict = {}


class SubmissionResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    form_type: str
    data: dict
    ip_address: str | None = None
    user_agent: str | None = None
    status: str = "new"
    created_at: datetime


class SubmissionListResponse(BaseModel):
    submissions: list[SubmissionResponse]
    total: int
