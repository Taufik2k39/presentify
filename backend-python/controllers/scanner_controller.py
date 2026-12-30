from __future__ import annotations

import time
import uuid
import os
from pathlib import Path

import cv2
import numpy as np
import psutil
from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from pydantic import BaseModel

from middleware.auth_middleware import verify_api_key
from models.model_registry import registry

router = APIRouter(prefix="/api/v1/scanner", tags=["scanner"])
EVIDENCE_DIR = Path(__file__).resolve().parents[1] / "evidence"
MAX_UPLOAD_BYTES = int(os.getenv("MAX_UPLOAD_BYTES", "10485760"))
EVIDENCE_DIR.mkdir(parents=True, exist_ok=True)

ATTRIBUTE_ALIASES = {
    "peci": {"peci", "kopiah"},
    "hijab": {"hijab", "jilbab", "kerudung"},
    "topi": {"topi", "cap", "hat"},
    "dasi": {"dasi", "tie", "necktie"},
    "badge_logo": {"badge_logo", "badgelogo", "badge", "logo"},
}


class DetectionResponse(BaseModel):
    model_name: str
    detections: list[dict]
    detected_attributes: dict[str, bool]
    supported_attributes: list[str]
    missing_attributes: list[str]
    compliance_status: str
    annotated_image_url: str
    metrics: dict


def _decode_image(image: UploadFile) -> tuple[np.ndarray, bytes]:
    data = image.file.read(MAX_UPLOAD_BYTES + 1)
    if not data:
        raise HTTPException(status_code=400, detail="File gambar kosong.")
    if len(data) > MAX_UPLOAD_BYTES:
        raise HTTPException(
            status_code=413,
            detail=f"Ukuran gambar melebihi batas {MAX_UPLOAD_BYTES} byte.",
        )
    content_type = image.content_type or ""
    if not content_type.startswith("image/"):
        raise HTTPException(status_code=415, detail="File harus berupa gambar.")
    decoded = cv2.imdecode(np.frombuffer(data, dtype=np.uint8), cv2.IMREAD_COLOR)
    if decoded is None:
        raise HTTPException(status_code=422, detail="Konten gambar tidak dapat dibaca.")
    return decoded, data


def _save_annotated_image(result) -> str:
    annotated = result.plot()
    filename = f"{uuid.uuid4().hex}.jpg"
    output = EVIDENCE_DIR / filename
    ok, encoded = cv2.imencode(".jpg", annotated, [cv2.IMWRITE_JPEG_QUALITY, 90])
    if not ok:
        raise HTTPException(status_code=500, detail="Gagal membuat foto bukti.")
    output.write_bytes(encoded.tobytes())
    return f"/evidence/{filename}"


def _normalize_label(value: object) -> str:
    normalized = str(value).strip().lower().replace("-", "_").replace(" ", "_")
    return "_".join(part for part in normalized.split("_") if part)


def _attributes_for_labels(labels: set[str]) -> dict[str, bool]:
    return {
        attribute: bool(labels.intersection(aliases))
        for attribute, aliases in ATTRIBUTE_ALIASES.items()
    }


@router.post("/detect", response_model=DetectionResponse)
async def detect(
    model_name: str = Form(...),
    confidence: float = Form(0.15, ge=0.0, le=1.0),
    iou: float = Form(0.7, ge=0.0, le=1.0),
    image: UploadFile = File(...),
    _: None = Depends(verify_api_key),
) -> DetectionResponse:
    frame, _ = _decode_image(image)
    process = psutil.Process()
    started = time.perf_counter()

    try:
        result, loaded = registry.predict(
            model_name, frame, confidence=confidence, iou=iou
        )
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    except FileNotFoundError as exc:
        raise HTTPException(status_code=409, detail=str(exc)) from exc
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc

    elapsed_ms = (time.perf_counter() - started) * 1000
    inference_ms = float(getattr(result, "speed", {}).get("inference", elapsed_ms))
    best_box_by_class: dict[int, int] = {}
    for index, box in enumerate(result.boxes):
        class_id = int(box.cls.item())
        previous = best_box_by_class.get(class_id)
        if previous is None or float(box.conf.item()) > float(result.boxes[previous].conf.item()):
            best_box_by_class[class_id] = index
    if best_box_by_class:
        result.boxes = result.boxes[list(best_box_by_class.values())]

    detections = []
    for box in result.boxes:
        class_id = int(box.cls.item())
        detections.append(
            {
                "class_id": class_id,
                "class_name": str(result.names[class_id]),
                "confidence": round(float(box.conf.item()), 4),
                "box_xyxy": [round(float(value), 2) for value in box.xyxy[0].tolist()],
            }
        )

    labels = {
        _normalize_label(item["class_name"])
        for item in detections
    }
    model_labels = {_normalize_label(label) for label in result.names.values()}
    model_attributes = _attributes_for_labels(model_labels)
    supported_attributes = [
        attribute for attribute, supported in model_attributes.items() if supported
    ]
    detected_attributes = _attributes_for_labels(labels)
    missing_attributes = [
        attribute for attribute in supported_attributes if not detected_attributes[attribute]
    ]
    evaluation = loaded.metrics

    return DetectionResponse(
        model_name=model_name,
        detections=detections,
        detected_attributes=detected_attributes,
        supported_attributes=supported_attributes,
        missing_attributes=missing_attributes,
        compliance_status="Lengkap" if not missing_attributes else "Tidak Lengkap",
        annotated_image_url=_save_annotated_image(result),
        metrics={
            **evaluation,
            "fps": round(1000 / inference_ms, 2) if inference_ms else 0.0,
            "inference_time_ms": round(inference_ms, 2),
            "memory_usage_mb": round(process.memory_info().rss / (1024 * 1024), 2),
        },
    )
