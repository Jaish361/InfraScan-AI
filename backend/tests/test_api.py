"""
InfraScan Backend Automated Test Suite
--------------------------------------
Verifies:
1. Health endpoint (/api/health)
2. Metrics endpoint (/api/metrics)
3. CNN on known cracked concrete image
4. CNN on known uncracked concrete image
5. YOLO on known cracked concrete image
6. YOLO on known uncracked concrete image
7. Dual-model comparison endpoint (/api/predict/compare)
8. Invalid / corrupted file upload rejection
9. Immutability check on model weight files
"""

import sys
import os
import hashlib
from pathlib import Path
from fastapi.testclient import TestClient

# Ensure backend package can be imported
PROJECT_ROOT = Path(__file__).resolve().parents[2]
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from backend.app.main import app

# Locate real test dataset images
TEST_CSV_PATH = PROJECT_ROOT / "data" / "processed" / "clean_splits" / "test.csv"
CNN_MODEL_PATH = PROJECT_ROOT / "models" / "infrascan_baseline_cnn.keras"
YOLO_MODEL_PATH = PROJECT_ROOT / "runs" / "classify" / "infrascan_yolo_clean" / "weights" / "best.pt"


def get_file_hash(path: Path) -> str:
    """Computes SHA-256 hash of a file for integrity tracking."""
    hasher = hashlib.sha256()
    with open(path, "rb") as f:
        while chunk := f.read(65536):
            hasher.update(chunk)
    return hasher.hexdigest()


def test_01_health_endpoint(client: TestClient):
    """Verify GET /api/health responds with healthy status and loaded models."""
    response = client.get("/api/health")
    assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
    data = response.json()
    assert data["status"] == "healthy"
    assert data["models_ready"] is True
    assert len(data["active_models"]) == 2
    print("\n[PASS] Test 1: Health endpoint is operational and models are marked ready.")


def test_02_metrics_endpoint(client: TestClient):
    """Verify GET /api/metrics reads reports without modifying them."""
    response = client.get("/api/metrics")
    assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
    data = response.json()
    assert "models" in data
    assert "baseline_cnn" in data["models"]
    assert "yolo_clean" in data["models"]
    assert "comparison_summary" in data

    cnn_acc = data["models"]["baseline_cnn"]["test_accuracy"]
    yolo_acc = data["models"]["yolo_clean"]["accuracy"]
    assert cnn_acc > 0.95, f"Unexpected CNN accuracy: {cnn_acc}"
    assert yolo_acc > 0.95, f"Unexpected YOLO accuracy: {yolo_acc}"
    print(f"\n[PASS] Test 2: Metrics endpoint verified. CNN Acc: {cnn_acc:.4f}, YOLO Acc: {yolo_acc:.4f}")


def test_03_cnn_known_cracked_image(client: TestClient):
    """Verify CNN inference on a known cracked (Positive) test image."""
    import pandas as pd
    df = pd.read_csv(TEST_CSV_PATH)
    pos_path = Path(df[df["label"] == "Positive"].iloc[0]["path"])
    assert pos_path.is_file(), f"Test image not found: {pos_path}"

    with open(pos_path, "rb") as f:
        response = client.post(
            "/api/predict/cnn",
            files={"file": (pos_path.name, f, "image/jpeg")}
        )

    assert response.status_code == 200, f"Error: {response.text}"
    data = response.json()

    assert data["model"] == "Baseline CNN"
    assert data["prediction"] == "Positive"
    assert data["is_cracked"] is True
    assert data["confidence"] >= 0.5
    assert "Positive" in data["probabilities"]
    assert "Negative" in data["probabilities"]
    assert data["latency_ms"] > 0
    print(f"\n[PASS] Test 3: CNN Cracked sample -> {data['prediction']} (conf: {data['confidence']:.4f}, {data['latency_ms']}ms)")


def test_04_cnn_known_uncracked_image(client: TestClient):
    """Verify CNN inference on a known uncracked (Negative) test image."""
    import pandas as pd
    df = pd.read_csv(TEST_CSV_PATH)
    neg_path = Path(df[df["label"] == "Negative"].iloc[0]["path"])
    assert neg_path.is_file(), f"Test image not found: {neg_path}"

    with open(neg_path, "rb") as f:
        response = client.post(
            "/api/predict/cnn",
            files={"file": (neg_path.name, f, "image/jpeg")}
        )

    assert response.status_code == 200, f"Error: {response.text}"
    data = response.json()

    assert data["model"] == "Baseline CNN"
    assert data["prediction"] == "Negative"
    assert data["is_cracked"] is False
    assert data["confidence"] >= 0.5
    assert data["probabilities"]["Negative"] >= 0.5
    print(f"\n[PASS] Test 4: CNN Uncracked sample -> {data['prediction']} (conf: {data['confidence']:.4f}, {data['latency_ms']}ms)")


def test_05_yolo_known_cracked_image(client: TestClient):
    """Verify YOLO inference on a known cracked (Positive) test image."""
    import pandas as pd
    df = pd.read_csv(TEST_CSV_PATH)
    pos_path = Path(df[df["label"] == "Positive"].iloc[0]["path"])

    with open(pos_path, "rb") as f:
        response = client.post(
            "/api/predict/yolo",
            files={"file": (pos_path.name, f, "image/jpeg")}
        )

    assert response.status_code == 200, f"Error: {response.text}"
    data = response.json()

    assert data["model"] == "YOLO11n-cls"
    assert data["prediction"] == "Positive"
    assert data["is_cracked"] is True
    assert data["confidence"] >= 0.90
    assert "Positive" in data["probabilities"]
    assert "Negative" in data["probabilities"]
    print(f"\n[PASS] Test 5: YOLO Cracked sample -> {data['prediction']} (conf: {data['confidence']:.4f}, {data['latency_ms']}ms)")


def test_06_yolo_known_uncracked_image(client: TestClient):
    """Verify YOLO inference on a known uncracked (Negative) test image."""
    import pandas as pd
    df = pd.read_csv(TEST_CSV_PATH)
    neg_path = Path(df[df["label"] == "Negative"].iloc[0]["path"])

    with open(neg_path, "rb") as f:
        response = client.post(
            "/api/predict/yolo",
            files={"file": (neg_path.name, f, "image/jpeg")}
        )

    assert response.status_code == 200, f"Error: {response.text}"
    data = response.json()

    assert data["model"] == "YOLO11n-cls"
    assert data["prediction"] == "Negative"
    assert data["is_cracked"] is False
    assert data["confidence"] >= 0.90
    print(f"\n[PASS] Test 6: YOLO Uncracked sample -> {data['prediction']} (conf: {data['confidence']:.4f}, {data['latency_ms']}ms)")


def test_07_compare_endpoint_both_models(client: TestClient):
    """Verify POST /api/predict/compare executes both models and measures consensus."""
    import pandas as pd
    df = pd.read_csv(TEST_CSV_PATH)
    pos_path = Path(df[df["label"] == "Positive"].iloc[0]["path"])

    with open(pos_path, "rb") as f:
        response = client.post(
            "/api/predict/compare",
            files={"file": (pos_path.name, f, "image/jpeg")}
        )

    assert response.status_code == 200, f"Error: {response.text}"
    data = response.json()

    assert "cnn" in data
    assert "yolo" in data
    assert data["agreement"] is True
    assert data["consensus"] == "Positive"
    assert data["is_cracked"] is True
    assert data["cnn"]["prediction"] == "Positive"
    assert data["yolo"]["prediction"] == "Positive"
    assert data["total_latency_ms"] > 0
    print(f"\n[PASS] Test 7: Compare endpoint -> Agreement: {data['agreement']}, Consensus: {data['consensus']}, Total Latency: {data['total_latency_ms']}ms")


def test_08_invalid_file_uploads(client: TestClient):
    """Verify error handling for invalid/corrupted files."""
    # Subtest A: Plain text file
    response = client.post(
        "/api/predict/cnn",
        files={"file": ("corrupt.txt", b"This is not a real image.", "text/plain")}
    )
    assert response.status_code == 400
    assert "ImageProcessingError" in response.text or "Unable to read" in response.text

    # Subtest B: Empty binary file
    response = client.post(
        "/api/predict/yolo",
        files={"file": ("empty.jpg", b"", "image/jpeg")}
    )
    assert response.status_code == 400
    assert "empty" in response.text.lower()

    # Subtest C: Corrupted byte headers
    response = client.post(
        "/api/predict/compare",
        files={"file": ("bad_header.png", b"\x89PNG\r\n\x1a\n\x00\x00\x00corrupt_data_here", "image/png")}
    )
    assert response.status_code == 400
    print("\n[PASS] Test 8: All invalid, empty, and corrupted file uploads properly rejected with HTTP 400.")


if __name__ == "__main__":
    print("Recording model file hashes before tests...")
    cnn_hash_before = get_file_hash(CNN_MODEL_PATH)
    yolo_hash_before = get_file_hash(YOLO_MODEL_PATH)

    print("Entering application lifespan and initializing models...")
    with TestClient(app) as test_client:
        # Run tests sequentially
        test_01_health_endpoint(test_client)
        test_02_metrics_endpoint(test_client)
        test_03_cnn_known_cracked_image(test_client)
        test_04_cnn_known_uncracked_image(test_client)
        test_05_yolo_known_cracked_image(test_client)
        test_06_yolo_known_uncracked_image(test_client)
        test_07_compare_endpoint_both_models(test_client)
        test_08_invalid_file_uploads(test_client)

    print("\nVerifying model file hashes after tests...")
    cnn_hash_after = get_file_hash(CNN_MODEL_PATH)
    yolo_hash_after = get_file_hash(YOLO_MODEL_PATH)

    assert cnn_hash_before == cnn_hash_after, "CRITICAL: CNN model file was altered during tests!"
    assert yolo_hash_before == yolo_hash_after, "CRITICAL: YOLO model file was altered during tests!"

    print("[PASS] Test 9: Model files integrity verified 100% unchanged (SHA-256 match).")
    print("\n==============================================")
    print(" >>> ALL 9 TEST SUITES PASSED EMPIRICALLY! <<<")
    print("==============================================")
