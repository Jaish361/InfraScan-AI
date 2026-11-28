"""
InfraScan — AI-Powered Concrete Crack Classification Backend
-----------------------------------------------------------
Main FastAPI application entry point.
Configures CORS, lifespan model loading, centralized error handling, and routing.
"""

from contextlib import asynccontextmanager
from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from backend.app.model_loader import load_all_models, unload_models
from backend.app.image_preprocessor import ImageProcessingError
from backend.app.routes import health, prediction, metrics


@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Application lifespan manager:
    - Loads Keras CNN and Ultralytics YOLO models into memory once at startup.
    - Pre-warms models to eliminate cold-start latency.
    - Gracefully cleans up model references on shutdown.
    """
    print("==================================================")
    print(" InfraScan AI Backend — Initializing Models")
    print("==================================================")
    try:
        startup_info = load_all_models()
        print(f"[Lifespan] Models loaded successfully: {startup_info['status']}")
    except Exception as exc:
        print(f"[Lifespan] CRITICAL: Failed to load models during startup: {exc}")
        raise exc

    yield  # Application serves requests here

    print("==================================================")
    print(" InfraScan AI Backend — Shutting Down")
    print("==================================================")
    unload_models()


# Instantiate FastAPI application
app = FastAPI(
    title="InfraScan — Concrete Crack Classification API",
    description=(
        "Industrial-grade AI API for detecting and classifying concrete surface cracks "
        "using deep learning (Baseline CNN & fine-tuned YOLO11n-cls). "
        "Developed for Infosys Springboard Virtual Internship 7.0."
    ),
    version="1.0.0",
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc"
)

# Configure Cross-Origin Resource Sharing (CORS) for React + Vite frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://127.0.0.1:3000"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Global exception handler for ImageProcessingError
@app.exception_handler(ImageProcessingError)
async def image_processing_error_handler(request: Request, exc: ImageProcessingError):
    return JSONResponse(
        status_code=status.HTTP_400_BAD_REQUEST,
        content={
            "error": "ImageProcessingError",
            "message": str(exc),
            "path": request.url.path
        }
    )


# Register API routers
app.include_router(health.router)
app.include_router(prediction.router)
app.include_router(metrics.router)


@app.get("/", summary="Root Status", tags=["System"])
async def root():
    """Welcome endpoint providing service overview and documentation links."""
    return {
        "service": "InfraScan — AI-Powered Concrete Crack Classification",
        "status": "online",
        "documentation": "/docs",
        "health": "/api/health",
        "endpoints": {
            "health": "GET /api/health",
            "predict_cnn": "POST /api/predict/cnn",
            "predict_yolo": "POST /api/predict/yolo",
            "predict_compare": "POST /api/predict/compare",
            "metrics": "GET /api/metrics"
        }
    }
