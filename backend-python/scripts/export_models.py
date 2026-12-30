from __future__ import annotations

import argparse
from pathlib import Path

from models.light_yolo26_arch import register_light_yolo26_modules
from models.model_registry import MODEL_DEFINITIONS, registry

BASE_DIR = Path(__file__).resolve().parents[1]


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Export all Presentify YOLO variants to ONNX and OpenVINO."
    )
    parser.add_argument(
        "--model",
        action="append",
        choices=tuple(MODEL_DEFINITIONS),
        help="Export one model; repeat this option or omit it to export all.",
    )
    parser.add_argument("--imgsz", type=int, default=640)
    parser.add_argument(
        "--data",
        type=Path,
        help="Dataset YAML for Light-YOLOv26 INT8 calibration.",
    )
    parser.add_argument("--device", default="cpu")
    parser.add_argument(
        "--allow-missing",
        action="store_true",
        help="Skip variants whose best.pt is absent instead of failing.",
    )
    return parser.parse_args()


def main() -> None:
    args = parse_args()
    selected = args.model or list(MODEL_DEFINITIONS)
    data = str(args.data.resolve()) if args.data else None

    if "light-yolo26" in selected and not data:
        raise SystemExit(
            "Light-YOLOv26 memakai static INT8 dan memerlukan --data dataset.yaml "
            "untuk kalibrasi."
        )
    if data and not Path(data).is_file():
        raise SystemExit(f"Calibration dataset tidak ditemukan: {data}")

    register_light_yolo26_modules()
    from ultralytics import YOLO

    for model_name in selected:
        weight = registry.model_dir(model_name) / "best.pt"
        if not weight.is_file():
            message = f"{model_name}: bobot training tidak ditemukan: {weight}"
            if args.allow_missing:
                print(f"SKIP - {message}")
                continue
            raise SystemExit(message)

        print(f"Exporting {model_name}...")
        model = YOLO(str(weight), task="detect")
        onnx = model.export(
            format="onnx",
            imgsz=args.imgsz,
            simplify=True,
            nms=False,
            device=args.device,
        )
        openvino_args = {
            "format": "openvino",
            "imgsz": args.imgsz,
            "device": args.device,
            "nms": False,
            "quantize": 8 if model_name == "light-yolo26" else 16,
        }
        if model_name == "light-yolo26":
            openvino_args["data"] = data
        openvino = model.export(**openvino_args)
        print(f"{model_name} ONNX: {onnx}")
        print(f"{model_name} OpenVINO: {openvino}")


if __name__ == "__main__":
    main()
