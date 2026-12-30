from __future__ import annotations

import json
import os
import threading
import csv
import time
from dataclasses import dataclass
from pathlib import Path
from typing import Any

import numpy as np

MODEL_DEFINITIONS = {
    "yolov26n": {"label": "YOLOv26n (Nano)", "directory": "yolov26n"},
    "yolov26s": {"label": "YOLOv26s (Small)", "directory": "yolov26s"},
    "yolov26m": {"label": "YOLOv26m (Medium)", "directory": "yolov26m"},
    "yolov26l": {"label": "YOLOv26l (Large)", "directory": "yolov26l"},
    "light-yolo26": {"label": "Light-YOLOv26", "directory": "light_yolo26"},
}


@dataclass(frozen=True)
class LoadedModel:
    model: Any
    source: Path
    source_revision: int
    metrics: dict[str, float]


class ModelRegistry:
    def __init__(self, models_dir: Path | None = None) -> None:
        self.models_dir = models_dir or Path(__file__).resolve().parent
        self._models: dict[str, LoadedModel] = {}
        self._lock = threading.Lock()
        self._inference_lock = threading.Lock()

    @property
    def supported_models(self) -> tuple[str, ...]:
        return tuple(MODEL_DEFINITIONS)

    def get_definition(self, model_name: str) -> dict[str, str]:
        definition = MODEL_DEFINITIONS.get(model_name)
        if definition is None:
            supported = ", ".join(self.supported_models)
            raise KeyError(f"Model '{model_name}' tidak didukung. Pilih: {supported}")
        return definition

    def model_dir(self, model_name: str) -> Path:
        definition = self.get_definition(model_name)
        return self.models_dir / definition["directory"]

    def resolve_source(self, model_name: str) -> Path | None:
        model_dir = self.model_dir(model_name)
        candidates = (
            model_dir / "best_int8_openvino_model",
            model_dir / "best_openvino_model",
            model_dir / "best.onnx",
            model_dir / "best.pt",
        )
        return next((candidate for candidate in candidates if candidate.exists()), None)

    def list_models(self) -> list[dict[str, Any]]:
        models = []
        for model_name, definition in MODEL_DEFINITIONS.items():
            source = self.resolve_source(model_name)
            models.append(
                {
                    "name": model_name,
                    "label": definition["label"],
                    "available": source is not None,
                    "loaded": model_name in self._models,
                    "source": str(source.relative_to(self.models_dir)) if source else None,
                    "metrics": self._read_metrics(model_name),
                }
            )
        return models

    def load(self, model_name: str) -> LoadedModel:
        self.get_definition(model_name)
        source = self.resolve_source(model_name)
        if source is None:
            raise FileNotFoundError(
                f"Bobot untuk {model_name} tidak ditemukan di {self.model_dir(model_name)}."
            )
        source_revision = self._source_revision(source)
        existing = self._models.get(model_name)
        if existing is not None and existing.source_revision == source_revision:
            return existing

        with self._lock:
            source_revision = self._source_revision(source)
            existing = self._models.get(model_name)
            if existing is not None and existing.source_revision == source_revision:
                return existing

            try:
                if model_name == "light-yolo26":
                    from .light_yolo26_arch import register_light_yolo26_modules

                    register_light_yolo26_modules()
                from ultralytics import YOLO
            except ImportError as exc:
                raise RuntimeError(
                    "Paket 'ultralytics' belum terpasang. Pasang requirements.txt "
                    "dengan interpreter virtual environment proyek."
                ) from exc

            loaded = LoadedModel(
                model=YOLO(str(source)),
                source=source,
                source_revision=source_revision,
                metrics=self._read_metrics(model_name),
            )
            self._benchmark(loaded)
            self._models[model_name] = loaded
            return loaded

    @staticmethod
    def _benchmark(loaded: LoadedModel) -> None:
        frame = np.zeros((640, 640, 3), dtype=np.uint8)
        loaded.model.predict(
            source=frame,
            imgsz=int(os.getenv("MODEL_IMAGE_SIZE", "640")),
            conf=0.25,
            iou=0.5,
            nms=True,
            device=os.getenv("MODEL_DEVICE", "cpu"),
            verbose=False,
        )
        elapsed_ms = []
        for _ in range(3):
            started = time.perf_counter()
            loaded.model.predict(
                source=frame,
                imgsz=int(os.getenv("MODEL_IMAGE_SIZE", "640")),
                conf=0.25,
                iou=0.5,
                nms=True,
                device=os.getenv("MODEL_DEVICE", "cpu"),
                verbose=False,
            )
            elapsed_ms.append((time.perf_counter() - started) * 1000)
        inference_time_ms = sum(elapsed_ms) / len(elapsed_ms)
        loaded.metrics["inference_time_ms"] = round(inference_time_ms, 2)
        loaded.metrics["fps"] = round(1000 / inference_time_ms, 2)

    def predict(
        self,
        model_name: str,
        image: Any,
        *,
        confidence: float,
        iou: float,
    ) -> tuple[Any, LoadedModel]:
        loaded = self.load(model_name)
        with self._inference_lock:
            result = loaded.model.predict(
                source=image,
                imgsz=int(os.getenv("MODEL_IMAGE_SIZE", "640")),
                conf=confidence,
                iou=iou,
                nms=True,
                agnostic_nms=True,
                max_det=int(os.getenv("MODEL_MAX_DETECTIONS", "20")),
                device=os.getenv("MODEL_DEVICE", "cpu"),
                verbose=False,
            )[0]
        return result, loaded

    def _read_metrics(self, model_name: str) -> dict[str, float]:
        metrics_path = self.model_dir(model_name) / "metrics.json"
        raw: dict[str, Any] = {}
        if metrics_path.exists():
            try:
                decoded = json.loads(metrics_path.read_text(encoding="utf-8"))
                if not isinstance(decoded, dict):
                    raise ValueError("isi metrics.json harus berupa object JSON")
                raw = decoded
            except (OSError, ValueError, json.JSONDecodeError) as exc:
                raise RuntimeError(f"Gagal membaca {metrics_path.name}: {exc}") from exc
        else:
            raw = self._read_training_results(model_name)

        precision = self._percent(self._metric_number(raw, "precision"))
        recall = self._percent(self._metric_number(raw, "recall"))
        f1_score = (
            2 * precision * recall / (precision + recall)
            if precision + recall
            else 0.0
        )
        metrics = {
            # YOLO detection training does not define multiclass accuracy. Use the
            # harmonic balance score also exposed as F1 for the legacy schema field.
            "accuracy": round(
                self._percent(self._metric_number(raw, "accuracy"))
                if "accuracy" in raw
                else f1_score,
                3,
            ),
            "precision": round(precision, 3),
            "recall": round(recall, 3),
            "f1_score": round(f1_score, 3),
            "map05": round(self._percent(self._metric_number(raw, "map05")), 3),
            "parameters_m": self._parameter_count(model_name),
        }
        return metrics

    @staticmethod
    def _source_revision(source: Path) -> int:
        if source.is_file():
            return source.stat().st_mtime_ns
        return max(
            (item.stat().st_mtime_ns for item in source.glob("*") if item.is_file()),
            default=0,
        )

    def _read_training_results(self, model_name: str) -> dict[str, float]:
        definition = self.get_definition(model_name)
        results_path = (
            Path(__file__).resolve().parents[1]
            / "exports"
            / "training"
            / definition["directory"]
            / "results.csv"
        )
        if not results_path.exists():
            return {}
        try:
            with results_path.open(encoding="utf-8", newline="") as handle:
                rows = list(csv.DictReader(handle))
            if not rows:
                return {}
            latest = rows[-1]
            return {
                "precision": float(latest["metrics/precision(B)"]),
                "recall": float(latest["metrics/recall(B)"]),
                "map05": float(latest["metrics/mAP50(B)"]),
            }
        except (OSError, KeyError, ValueError) as exc:
            raise RuntimeError(f"Gagal membaca {results_path}: {exc}") from exc

    def _parameter_count(self, model_name: str) -> float:
        weights_path = self.model_dir(model_name) / "best.pt"
        if not weights_path.exists():
            return 0.0
        try:
            if model_name == "light-yolo26":
                from .light_yolo26_arch import register_light_yolo26_modules

                register_light_yolo26_modules()
            from ultralytics import YOLO

            model = YOLO(str(weights_path)).model
            parameters = sum(parameter.numel() for parameter in model.parameters())
            return round(parameters / 1_000_000, 6)
        except (ImportError, OSError, RuntimeError) as exc:
            raise RuntimeError(
                f"Gagal menghitung parameter model {model_name}: {exc}"
            ) from exc

    @staticmethod
    def _metric_number(raw: dict[str, Any], key: str) -> float:
        value = raw.get(key, 0)
        try:
            return float(value)
        except (TypeError, ValueError):
            return 0.0

    @staticmethod
    def _percent(value: float) -> float:
        return value * 100 if value <= 1 else value


registry = ModelRegistry()
