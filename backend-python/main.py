from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles

load_dotenv()

from controllers import model_router, scanner_router  # noqa: E402
from middleware import add_cors_middleware  # noqa: E402

BASE_DIR = Path(__file__).resolve().parent
EVIDENCE_DIR = BASE_DIR / "evidence"
EVIDENCE_DIR.mkdir(parents=True, exist_ok=True)

app = FastAPI(
    title="Presentify AI Backend",
    version="0.1.0",
    description="Backend inferensi YOLO, ONNX, dan OpenVINO untuk Presentify.",
)
add_cors_middleware(app)
app.include_router(model_router)
app.include_router(scanner_router)
app.mount("/evidence", StaticFiles(directory=EVIDENCE_DIR), name="evidence")


@app.get("/health")
def health() -> dict:
    return {"status": "ok"}
