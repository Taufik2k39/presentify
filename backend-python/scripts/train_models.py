from __future__ import annotations

import argparse
import shutil
from pathlib import Path

from models.light_yolo26_arch import build_light_yolo26
from models.model_registry import MODEL_DEFINITIONS, registry

BASE_DIR = Path(__file__).resolve().parents[1]
STANDARD_ARCHITECTURES = {
    "yolov26n": "yolo26n.pt",
    "yolov26s": "yolo26s.pt",
    "yolov26m": "yolo26m.pt",
    "yolov26l": "yolo26l.pt",
}


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Train Presentify YOLO variants and place best.pt in model folders."
    )
    parser.add_argument("--data", type=Path, required=True, help="Dataset YAML file.")
    parser.add_argument(
        "--model",
        action="append",
        choices=tuple(MODEL_DEFINITIONS),
        help="Train one model; repeat this option or omit it to train all.",
    )
    parser.add_argument("--epochs", type=int, default=100)
    parser.add_argument("--batch", type=int, default=8)
    parser.add_argument("--imgsz", type=int, default=640)
    parser.add_argument("--device", default="cpu")
    return parser.parse_args()


def main() -> None:
    args = parse_args()
    data = args.data.resolve()
    if not data.is_file():
        raise SystemExit(f"Dataset YAML tidak ditemukan: {data}")

    for model_name in args.model or list(MODEL_DEFINITIONS):
        if model_name == "light-yolo26":
            model = build_light_yolo26()
        else:
            from ultralytics import YOLO

            model = YOLO(STANDARD_ARCHITECTURES[model_name])

        result = model.train(
            data=str(data),
            epochs=args.epochs,
            batch=args.batch,
            imgsz=args.imgsz,
            device=args.device,
            project=str(BASE_DIR / "exports" / "training"),
            name=model_name.replace("-", "_"),
            exist_ok=True,
        )
        source = Path(result.save_dir) / "weights" / "best.pt"
        if not source.is_file():
            raise SystemExit(f"{model_name}: training selesai tanpa {source}.")
        target = registry.model_dir(model_name) / "best.pt"
        shutil.copy2(source, target)
        print(f"{model_name}: {target}")


if __name__ == "__main__":
    main()
