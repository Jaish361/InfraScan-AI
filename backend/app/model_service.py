"""
InfraScan Model Service
-----------------------
Orchestrates preprocessing, model execution, latency tracking, and standardizes
predictions across Baseline CNN and YOLO11n classification models.
"""

import time
from typing import Dict, Any, Union
from PIL import Image
import numpy as np

from backend.app.image_preprocessor import (
    validate_and_open_image,
    preprocess_for_cnn,
    preprocess_for_yolo,
    ImageProcessingError
)
from backend.app.model_loader import (
    get_cnn_model,
    get_yolo_model,
    get_yolo_classes
)


def predict_cnn(image_input: Union[bytes, Image.Image]) -> Dict[str, Any]:
    """
    Executes inference using the Baseline CNN model.

    Args:
        image_input: Raw image bytes or a pre-opened PIL Image.

    Returns:
        dict: Standardized prediction result containing model name, prediction,
              is_cracked, confidence, probabilities, and latency_ms.
    """
    start_time = time.perf_counter()

    # 1. Image preparation
    if isinstance(image_input, bytes):
        pil_image = validate_and_open_image(image_input)
    elif isinstance(image_input, Image.Image):
        pil_image = image_input
    else:
        raise ImageProcessingError("Invalid input type provided to CNN inference.")

    cnn_tensor = preprocess_for_cnn(pil_image)

    # 2. Inference
    cnn_model = get_cnn_model()
    raw_prediction = cnn_model.predict(cnn_tensor, verbose=0)

    # Sigmoid output in [0, 1] represents the probability of 'Positive' (Cracked)
    prob_pos = float(raw_prediction[0][0])
    prob_neg = float(1.0 - prob_pos)

    # 3. Label mapping and confidence calculation
    is_cracked = prob_pos >= 0.5
    prediction = "Positive" if is_cracked else "Negative"
    confidence = prob_pos if is_cracked else prob_neg

    latency_ms = (time.perf_counter() - start_time) * 1000

    return {
        "model": "Baseline CNN",
        "prediction": prediction,
        "is_cracked": is_cracked,
        "confidence": round(confidence, 4),
        "probabilities": {
            "Positive": round(prob_pos, 4),
            "Negative": round(prob_neg, 4)
        },
        "latency_ms": round(latency_ms, 2)
    }


def predict_yolo(image_input: Union[bytes, Image.Image]) -> Dict[str, Any]:
    """
    Executes inference using the YOLO11n classification model.

    Args:
        image_input: Raw image bytes or a pre-opened PIL Image.

    Returns:
        dict: Standardized prediction result containing model name, prediction,
              is_cracked, confidence, probabilities, and latency_ms.
    """
    start_time = time.perf_counter()

    # 1. Image preparation
    if isinstance(image_input, bytes):
        pil_image = validate_and_open_image(image_input)
    elif isinstance(image_input, Image.Image):
        pil_image = image_input
    else:
        raise ImageProcessingError("Invalid input type provided to YOLO inference.")

    yolo_input = preprocess_for_yolo(pil_image)

    # 2. Inference
    yolo_model = get_yolo_model()
    # Execute inference at imgsz=128 matching training configuration
    results = yolo_model.predict(source=yolo_input, imgsz=128, verbose=False)[0]

    # 3. Class mapping and probability extraction from Ultralytics result
    names_map = yolo_model.names  # e.g. {0: 'Negative', 1: 'Positive'}
    probs_tensor = results.probs.data.cpu().numpy()

    # Build probabilities dictionary mapped by class name
    probabilities: Dict[str, float] = {}
    for idx, class_name in names_map.items():
        probabilities[class_name] = round(float(probs_tensor[idx]), 4)

    # Determine predicted class and confidence
    top1_idx = int(results.probs.top1)
    prediction = str(names_map[top1_idx])
    confidence = float(results.probs.top1conf)
    is_cracked = prediction.lower() == "positive"

    latency_ms = (time.perf_counter() - start_time) * 1000

    return {
        "model": "YOLO11n-cls",
        "prediction": prediction,
        "is_cracked": is_cracked,
        "confidence": round(confidence, 4),
        "probabilities": probabilities,
        "latency_ms": round(latency_ms, 2)
    }


def predict_both(image_bytes: bytes) -> Dict[str, Any]:
    """
    Executes dual inference on the same image using both Baseline CNN and YOLO11n-cls,
    providing side-by-side results and agreement analysis.

    Args:
        image_bytes: Raw bytes from the uploaded image.

    Returns:
        dict: Side-by-side results, consensus verdict, agreement boolean,
              and total execution latency.
    """
    total_start = time.perf_counter()

    # Validate image once to avoid duplicate decoding overhead
    pil_image = validate_and_open_image(image_bytes)

    # Run both models on the validated PIL image
    cnn_result = predict_cnn(pil_image)
    yolo_result = predict_yolo(pil_image)

    agreement = cnn_result["prediction"] == yolo_result["prediction"]
    consensus = cnn_result["prediction"] if agreement else "Disagreement"

    total_latency_ms = (time.perf_counter() - total_start) * 1000

    return {
        "agreement": agreement,
        "consensus": consensus,
        "is_cracked": (consensus == "Positive") if agreement else None,
        "cnn": cnn_result,
        "yolo": yolo_result,
        "total_latency_ms": round(total_latency_ms, 2)
    }
