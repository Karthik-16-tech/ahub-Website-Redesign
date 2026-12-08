import os
import uuid
from typing import Annotated, Dict

from fastapi import APIRouter, Depends, UploadFile, File
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.dependencies.auth import get_current_admin
from app.models.admin import Admin

router = APIRouter(tags=["vision-roadmap"])


@router.post("/api/admin/vision-roadmap/upload-image/{entity_type}")
def upload_vision_roadmap_image(
    entity_type: str,
    file: UploadFile = File(...),
    db: Annotated[Session, Depends(get_db)] = None,
    current_admin: Annotated[Admin, Depends(get_current_admin)] = None,
) -> Dict[str, str]:
    _ = db
    _ = current_admin
    upload_dir = os.path.join("uploads", entity_type)
    os.makedirs(upload_dir, exist_ok=True)
    file_ext = os.path.splitext(file.filename)[1]
    unique_filename = f"{uuid.uuid4()}{file_ext}"
    file_path = os.path.join(upload_dir, unique_filename)
    with open(file_path, "wb") as buffer:
        buffer.write(file.file.read())
    relative_path = f"api/public/media/{entity_type}/{unique_filename}"
    return {"image_url": relative_path}
