"""
InfraScan Health Check Route
----------------------------
Provides system status, model availability, and service readiness.
"""

from datetime import datetime, timezone
from fastapi import APIRouter
from backend.app.model_loader import is_models_ready, get_yolo_classes

router = APIRouter(prefix="/api", tags=["System"])


@router.get("/health", summary="Health and Model Readiness Check")
async def health_check():
    """
    Returns the current operational health of the InfraScan backend,
    including loaded model status and timestamp.
    """
    ready = is_models_ready()
    return {
        "status": "healthy" if ready else "initializing",
        "service": "InfraScan AI Concrete Crack Classification",
        "version": "1.0.0",
        "models_ready": ready,
        "active_models": [
            {
                "id": "baseline_cnn",
                "name": "Baseline CNN (Keras)",
                "input_resolution": "128x128x3"
            },
            {
                "id": "yolo11n_clean",
                "name": "YOLO11n Classification (Ultralytics)",
                "classes": list(get_yolo_classes().values()) if ready else ["Negative", "Positive"]
            }
        ],
        "timestamp": datetime.now(timezone.utc).isoformat()
    }
