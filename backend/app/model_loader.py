"""
InfraScan Model Loader
-----------------------
Manages singleton lifecycle and in-memory caching of the trained ML models:
1. Baseline CNN: models/infrascan_baseline_cnn.keras
2. YOLO11n Clean: runs/classify/infrascan_yolo_clean/weights/best.pt

Both models are loaded ONCE during application startup and reused across all requests.
Model files are strictly treated as read-only artifacts.
"""

import os
import sys
from pathlib import Path
from typing import Dict, Any, Optional
import numpy as np
from PIL import Image

# Ensure writable cache paths for Keras and Matplotlib in restricted environments
os.environ.setdefault("KERAS_HOME", "/tmp/keras")
os.environ.setdefault("MPLCONFIGDIR", "/tmp/mpl")

# Dynamic root resolution (backend/app/model_loader.py -> parent.parent.parent is InfraScan root)
PROJECT_ROOT = Path(__file__).resolve().parents[2]

CNN_MODEL_PATH = PROJECT_ROOT / "models" / "infrascan_baseline_cnn.keras"
YOLO_MODEL_PATH = PROJECT_ROOT / "runs" / "classify" / "infrascan_yolo_clean" / "weights" / "best.pt"


class ModelRegistry:
    """Singleton container holding loaded in-memory model instances."""
    cnn_model: Optional[Any] = None
    yolo_model: Optional[Any] = None
    yolo_names: Dict[int, str] = {}
    is_loaded: bool = False


def load_all_models() -> Dict[str, Any]:
    """
    Loads both CNN and YOLO models into memory and runs a warmup pass.
    Called once during FastAPI lifespan startup.

    Raises:
        FileNotFoundError: If any model file is missing.
        RuntimeError: If model loading fails.
    """
    if ModelRegistry.is_loaded:
        return {
            "status": "already_loaded",
            "cnn": str(CNN_MODEL_PATH),
            "yolo": str(YOLO_MODEL_PATH)
        }

    # 1. Verify existence of both model files
    if not CNN_MODEL_PATH.exists():
        raise FileNotFoundError(
            f"Baseline CNN model not found at expected path: {CNN_MODEL_PATH}. "
            "Please ensure the file exists."
        )

    if not YOLO_MODEL_PATH.exists():
        raise FileNotFoundError(
            f"Trained YOLO11n model not found at expected path: {YOLO_MODEL_PATH}. "
            "Please ensure the file exists."
        )

    print(f"[ModelLoader] Loading Baseline CNN from: {CNN_MODEL_PATH}")
    try:
        import keras
        # compile=False avoids optimizer graph compilation since we only perform inference
        cnn = keras.models.load_model(CNN_MODEL_PATH, compile=False)
        ModelRegistry.cnn_model = cnn
        print(f"[ModelLoader] Baseline CNN loaded successfully. Input shape: {cnn.input_shape}")
    except Exception as exc:
        raise RuntimeError(f"Failed to load Keras CNN model: {exc}") from exc

    print(f"[ModelLoader] Loading YOLO11n Classification from: {YOLO_MODEL_PATH}")
    try:
        from ultralytics import YOLO
        yolo = YOLO(str(YOLO_MODEL_PATH))
        ModelRegistry.yolo_model = yolo
        # Ultralytics model.names is typically {0: 'Negative', 1: 'Positive'}
        ModelRegistry.yolo_names = {int(k): str(v) for k, v in yolo.names.items()}
        print(f"[ModelLoader] YOLO11n loaded successfully. Classes: {ModelRegistry.yolo_names}")
    except Exception as exc:
        raise RuntimeError(f"Failed to load YOLO11n model: {exc}") from exc

    # 2. Warm up both models with dummy data to eliminate cold-start latency
    try:
        print("[ModelLoader] Warming up inference graphs...")
        dummy_cnn_input = np.zeros((1, 128, 128, 3), dtype=np.float32)
        _ = ModelRegistry.cnn_model.predict(dummy_cnn_input, verbose=0)

        dummy_pil = Image.new("RGB", (128, 128), color=(128, 128, 128))
        _ = ModelRegistry.yolo_model.predict(source=dummy_pil, imgsz=128, verbose=False)
        print("[ModelLoader] Model warmup complete.")
    except Exception as exc:
        print(f"[ModelLoader] Warning during model warmup (non-fatal): {exc}")

    ModelRegistry.is_loaded = True

    return {
        "status": "ready",
        "cnn_model_path": str(CNN_MODEL_PATH),
        "yolo_model_path": str(YOLO_MODEL_PATH),
        "yolo_classes": ModelRegistry.yolo_names
    }


def unload_models() -> None:
    """Releases model references on application shutdown."""
    ModelRegistry.cnn_model = None
    ModelRegistry.yolo_model = None
    ModelRegistry.yolo_names = {}
    ModelRegistry.is_loaded = False
    print("[ModelLoader] Models unloaded from memory.")


def get_cnn_model():
    """Returns the loaded Keras CNN model singleton."""
    if not ModelRegistry.is_loaded or ModelRegistry.cnn_model is None:
        raise RuntimeError("Baseline CNN model is not loaded. Ensure FastAPI lifespan startup completed.")
    return ModelRegistry.cnn_model


def get_yolo_model():
    """Returns the loaded Ultralytics YOLO model singleton."""
    if not ModelRegistry.is_loaded or ModelRegistry.yolo_model is None:
        raise RuntimeError("YOLO11n model is not loaded. Ensure FastAPI lifespan startup completed.")
    return ModelRegistry.yolo_model


def get_yolo_classes() -> Dict[int, str]:
    """Returns the class names dictionary for the loaded YOLO model."""
    return ModelRegistry.yolo_names


def is_models_ready() -> bool:
    """Checks whether both models are currently ready in memory."""
    return (
        ModelRegistry.is_loaded
        and ModelRegistry.cnn_model is not None
        and ModelRegistry.yolo_model is not None
    )
