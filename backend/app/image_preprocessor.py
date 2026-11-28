"""
InfraScan Image Preprocessor
-----------------------------
Validates, standardizes, and prepares raw image bytes for deep learning inference.
Supports both:
1. Baseline CNN: RGB conversion -> 128x128 resize -> [0, 1] normalization -> batch dimension.
2. YOLO11n-cls: RGB PIL Image passed directly to Ultralytics native preprocessing.
"""

import io
from typing import Tuple
import numpy as np
from PIL import Image, UnidentifiedImageError


class ImageProcessingError(ValueError):
    """Raised when an uploaded file is not a valid, readable, or supported image."""
    pass


def validate_and_open_image(image_bytes: bytes) -> Image.Image:
    """
    Validates uploaded image bytes and returns a PIL Image in RGB format.

    Args:
        image_bytes: Raw bytes from the uploaded file.

    Returns:
        PIL.Image.Image: Opened and fully decoded RGB image.

    Raises:
        ImageProcessingError: If image bytes are empty, corrupt, or unsupported.
    """
    if not image_bytes or len(image_bytes) == 0:
        raise ImageProcessingError("The uploaded file is empty. Please upload a valid image.")

    try:
        # Wrap bytes in a memory stream
        stream = io.BytesIO(image_bytes)
        image = Image.open(stream)

        # Force Pillow to decode pixel data to detect corrupted or truncated files
        image.load()

        # Convert to standard 3-channel RGB (handles RGBA, Grayscale, CMYK, etc.)
        if image.mode != "RGB":
            image = image.convert("RGB")

        return image

    except (UnidentifiedImageError, OSError, SyntaxError) as exc:
        raise ImageProcessingError(
            f"Unable to read or decode image file. Ensure it is a valid JPG, PNG, or BMP image. Details: {str(exc)}"
        ) from exc
    except Exception as exc:
        raise ImageProcessingError(f"Unexpected error processing image: {str(exc)}") from exc


def preprocess_for_cnn(image: Image.Image, target_size: Tuple[int, int] = (128, 128)) -> np.ndarray:
    """
    Prepares a PIL Image for Baseline CNN inference matching Milestone 2 training specifications:
    - Resize to (128, 128)
    - Cast to float32
    - Rescale pixel intensities from [0, 255] to [0.0, 1.0]
    - Add batch dimension: output shape (1, 128, 128, 3)

    Args:
        image: Validated PIL Image in RGB mode.
        target_size: Target (width, height), defaults to (128, 128).

    Returns:
        np.ndarray: Preprocessed 4D tensor with shape (1, 128, 128, 3) and dtype float32.
    """
    # Resize using bilinear interpolation (matching TensorFlow tf.image.resize default)
    resized = image.resize(target_size, Image.Resampling.BILINEAR)

    # Convert to NumPy float32 array
    img_array = np.array(resized, dtype=np.float32)

    # Normalize pixel values to [0.0, 1.0]
    normalized = img_array / 255.0

    # Expand dimensions to create batch size of 1: (1, 128, 128, 3)
    batch = np.expand_dims(normalized, axis=0)
    return batch


def preprocess_for_yolo(image: Image.Image) -> Image.Image:
    """
    Prepares a PIL Image for YOLO11n classification inference.
    Ultralytics natively handles tensor conversion, letterboxing, and normalization,
    so returning the validated RGB PIL Image provides optimal compatibility.

    Args:
        image: Validated PIL Image in RGB mode.

    Returns:
        Image.Image: The validated RGB PIL image.
    """
    return image
