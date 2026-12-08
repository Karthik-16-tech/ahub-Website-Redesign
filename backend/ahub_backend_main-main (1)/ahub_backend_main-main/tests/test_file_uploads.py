import io
import os
import pytest


def test_upload_board_image(client, auth_headers):
    fake_image = io.BytesIO(b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR\x00\x00\x00\x01\x00\x00\x00\x01\x08\x06\x00\x00\x00\x1f\x15c4")
    files = {"file": ("test_avatar.png", fake_image, "image/png")}

    res = client.post("/api/admin/board/upload-image", files=files, headers=auth_headers)
    assert res.status_code == 200, res.text
    data = res.json()
    assert "image_url" in data
    assert "uploads/board" in data["image_url"] or "api/public/media" in data["image_url"] or "test_avatar" in data["image_url"] or "png" in data["image_url"]


def test_upload_vision_roadmap_image(client, auth_headers):
    fake_image = io.BytesIO(b"fake image bytes")
    files = {"file": ("diagram.png", fake_image, "image/png")}

    res = client.post(
        "/api/admin/vision-roadmap/upload-image/vision",
        files=files,
        headers=auth_headers,
    )
    assert res.status_code == 200, res.text
    data = res.json()
    assert "image_url" in data
    assert "api/public/media/vision/" in data["image_url"]


def test_upload_requires_authentication(client):
    fake_image = io.BytesIO(b"fake image bytes")
    files = {"file": ("test.png", fake_image, "image/png")}

    res = client.post("/api/admin/board/upload-image", files=files)
    assert res.status_code == 401


def test_static_media_serving(client):
    # Ensure a file exists in uploads/
    os.makedirs("uploads/test_media", exist_ok=True)
    test_file_path = os.path.join("uploads", "test_media", "sample.txt")
    with open(test_file_path, "w") as f:
        f.write("AHUB Static Test Media")

    res = client.get("/api/public/media/test_media/sample.txt")
    assert res.status_code == 200
    assert "AHUB Static Test Media" in res.text
