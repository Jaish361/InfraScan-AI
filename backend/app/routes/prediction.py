"""
InfraScan Prediction Routes
----------------------------
Handles image upload and classification requests for:
- POST /api/predict/cnn
- POST /api/predict/yolo
- POST /api/predict/compare
"""

from fastapi import APIRouter, File, UploadFile, HTTPException, status, Form
from backend.app.image_preprocessor import ImageProcessingError
from backend.app.model_service import predict_cnn, predict_yolo, predict_both

router = APIRouter(prefix="/api/predict", tags=["Inference"])


async def _read_and_validate_file(file: UploadFile) -> bytes:
    """Helper to read upload file bytes and perform preliminary size/type checks."""
    if not file or not file.filename:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No file uploaded or file name is missing."
        )

    # Read binary content
    contents = await file.read()
    if not contents or len(contents) == 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="The uploaded file is empty. Please upload a valid image file."
        )

    return contents


@router.post("", summary="Unified concrete crack prediction")
async def predict_unified(
    file: UploadFile = File(..., description="Concrete surface image (JPG, PNG, BMP)"),
    model: str = Form("cnn", description="Model architecture: 'cnn' or 'yolo'")
):
    """
    Unified classification endpoint accepting model parameter ('cnn' or 'yolo').
    """
    m = (model or "cnn").strip().lower()
    if m in ("yolo", "yolo11", "yolo11n", "yolo11n-cls", "yolo_clean"):
        return await predict_with_yolo(file)
    else:
        return await predict_with_cnn(file)


@router.post("/cnn", summary="Classify concrete crack using Baseline CNN")
async def predict_with_cnn(file: UploadFile = File(..., description="Concrete surface image (JPG, PNG, BMP)")):
    """
    Classifies a concrete image using the Baseline CNN model trained in Milestone 2.
    Preprocesses the image to 128x128 RGB and normalizes pixel intensities to [0, 1].
    """
    image_bytes = await _read_and_validate_file(file)
    try:
        result = predict_cnn(image_bytes)
        result["filename"] = file.filename
        return result
    except ImageProcessingError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc)
        ) from exc
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Inference error during CNN execution: {str(exc)}"
        ) from exc


@router.post("/yolo", summary="Classify concrete crack using YOLO11n-cls")
async def predict_with_yolo(file: UploadFile = File(..., description="Concrete surface image (JPG, PNG, BMP)")):
    """
    Classifies a concrete image using the YOLO11n classification model trained in Milestone 2.
    Utilizes Ultralytics native preprocessing with image resolution of 128x128.
    """
    image_bytes = await _read_and_validate_file(file)
    try:
        result = predict_yolo(image_bytes)
        result["filename"] = file.filename
        return result
    except ImageProcessingError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc)
        ) from exc
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Inference error during YOLO execution: {str(exc)}"
        ) from exc


@router.post("/compare", summary="Dual-model comparative classification (CNN vs YOLO)")
async def compare_models(file: UploadFile = File(..., description="Concrete surface image (JPG, PNG, BMP)")):
    """
    Runs both Baseline CNN and YOLO11n-cls models on the same uploaded image.
    Provides side-by-side results, confidence scores, execution times, and consensus agreement.
    """
    image_bytes = await _read_and_validate_file(file)
    try:
        result = predict_both(image_bytes)
        result["filename"] = file.filename
        return result
    except ImageProcessingError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc)
        ) from exc
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Inference error during dual-model execution: {str(exc)}"
        ) from exc
