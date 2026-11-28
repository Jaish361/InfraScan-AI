"""
InfraScan Metrics Route
-----------------------
Serves model evaluation benchmarks and Milestone 2 metrics directly
from the existing report artifacts in read-only mode.
"""

import json
from pathlib import Path
from typing import Dict, Any
from fastapi import APIRouter, HTTPException, status

router = APIRouter(prefix="/api", tags=["Evaluation Metrics"])

PROJECT_ROOT = Path(__file__).resolve().parents[3]
REPORTS_DIR = PROJECT_ROOT / "reports"
CNN_METRICS_PATH = REPORTS_DIR / "baseline_cnn_metrics.json"
YOLO_METRICS_PATH = REPORTS_DIR / "yolo_clean_metrics.json"


@router.get("/metrics", summary="Retrieve Milestone 2 Evaluation Metrics")
async def get_metrics() -> Dict[str, Any]:
    """
    Reads and returns the evaluated performance metrics for both Baseline CNN
    and YOLO11n-cls from the precomputed reports/ directory without modifying any files.
    """
    results: Dict[str, Any] = {
        "dataset": "Concrete Crack Images for Classification",
        "models": {}
    }

    # 1. Read Baseline CNN metrics
    if CNN_METRICS_PATH.is_file():
        try:
            with open(CNN_METRICS_PATH, "r", encoding="utf-8") as f:
                results["models"]["baseline_cnn"] = json.load(f)
        except Exception as exc:
            results["models"]["baseline_cnn"] = {
                "error": f"Failed to read CNN metrics file: {str(exc)}"
            }
    else:
        results["models"]["baseline_cnn"] = {
            "error": f"Metrics file not found at {CNN_METRICS_PATH}"
        }

    # 2. Read YOLO11n Clean metrics
    if YOLO_METRICS_PATH.is_file():
        try:
            with open(YOLO_METRICS_PATH, "r", encoding="utf-8") as f:
                results["models"]["yolo_clean"] = json.load(f)
        except Exception as exc:
            results["models"]["yolo_clean"] = {
                "error": f"Failed to read YOLO metrics file: {str(exc)}"
            }
    else:
        results["models"]["yolo_clean"] = {
            "error": f"Metrics file not found at {YOLO_METRICS_PATH}"
        }

    # 3. Add comparative summary
    cnn_data = results["models"].get("baseline_cnn", {})
    yolo_data = results["models"].get("yolo_clean", {})

    if "test_accuracy" in cnn_data and "accuracy" in yolo_data:
        results["comparison_summary"] = {
            "baseline_cnn": {
                "accuracy": cnn_data.get("test_accuracy"),
                "precision": cnn_data.get("precision"),
                "recall": cnn_data.get("recall"),
                "f1_score": cnn_data.get("f1_score"),
                "test_images": cnn_data.get("test_images")
            },
            "yolo_clean": {
                "accuracy": yolo_data.get("accuracy"),
                "precision": yolo_data.get("positive_precision"),
                "recall": yolo_data.get("positive_recall"),
                "f1_score": yolo_data.get("positive_f1_score"),
                "test_images": yolo_data.get("test_images")
            },
            "note": "Evaluated on independent Milestone 2 test splits (CNN: 600 images; YOLO: 597 deduplicated images). Demonstrates individual model convergence rather than an uncontrolled head-to-head winner."
        }

    return results
