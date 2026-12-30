from fastapi import APIRouter, Depends, HTTPException, status

from middleware.auth_middleware import verify_api_key
from models.model_registry import registry

router = APIRouter(prefix="/api/v1/models", tags=["models"])


@router.get("")
def list_models() -> dict:
    try:
        return {"models": registry.list_models()}
    except RuntimeError as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(exc)
        ) from exc


@router.post("/{model_name}/load", dependencies=[Depends(verify_api_key)])
def load_model(model_name: str) -> dict:
    try:
        loaded = registry.load(model_name)
        return {
            "name": model_name,
            "loaded": True,
            "source": str(loaded.source),
            "metrics": loaded.metrics,
        }
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    except FileNotFoundError as exc:
        raise HTTPException(status_code=409, detail=str(exc)) from exc
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
