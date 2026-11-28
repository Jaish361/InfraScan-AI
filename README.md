# InfraScan — AI-Powered Concrete Crack Classification
### Infosys Springboard Virtual Internship 7.0 — Milestone 1 to Final Deliverable

---

## 1. Project Introduction

**InfraScan** is a commercial-grade, artificial intelligence-powered concrete crack inspection and structural health monitoring application. Developed as the capstone deliverable for the **Infosys Springboard Virtual Internship 7.0**, InfraScan addresses the critical infrastructure maintenance challenge by providing instant, deterministic binary classification of concrete surfaces into **Cracked (Positive)** and **Uncracked (Negative)** states.

The platform pairs custom deep learning architectures (a 3-layer Convolutional Neural Network built with Keras 3 and a fine-tuned YOLO11n classifier from Ultralytics) with an asynchronous FastAPI backend and a dark navy, high-fidelity React dashboard.

---

## 2. Key Features

- **Overview Telemetry Dashboard**: Real-time overview of dataset distribution ($40,000$ images, 1:1 balanced), Milestone 2 benchmark convergence, and live session inspection cards.
- **AI Inspection Workstation**: Interactive inspection workspace supporting drag-and-drop uploads, dataset sample loading, file metadata inspection (dimensions, size), and dynamic neural scanning feedback.
- **Multi-Engine Inference Selector**: Toggle between **Baseline CNN**, **YOLO11n Classification**, or **Dual-Model Comparison** (Recommended).
- **Dual-Model Architecture Laboratory**: Side-by-side comparative inference running both models concurrently on the same uploaded image tensor to cross-validate results and reach consensus.
- **Analytics & Performance Dashboard**: Independent Milestone 2 evaluation benchmarks featuring 5 top-level KPI metrics, interactive Recharts comparisons, and two-by-two confusion matrices for both models.
- **Inspection Audit History**: Persistent client-side session logging backed by browser `localStorage` and canvas-generated thumbnails, featuring search, status filtering, per-record deletion, and modal-confirmed history clearing.
- **Technical Documentation & Limitations**: In-app architectural specifications covering data pipelines, tensor normalizations, and explicit civil engineering limitations.
- **Zero Disk Retention During Inference**: Streamed in-memory image evaluation using Pillow with sub-$50\text{ ms}$ response times.

---

## 3. System Architecture

```text
+-----------------------------------------------------------------------------------+
|                              REACT FRONTEND (Vite)                                |
|  - AppShell: Persistent Nav, Live Health Heartbeat, Models Ready Badges           |
|  - Pages: Overview, AI Inspection, Model Comparison, Analytics, History, About    |
|  - Styling: Tailwind CSS (Dark Navy #0A0F1D, Card #111C2F, Teal #14B8A6)          |
|  - State: Session History (localStorage + Base64 Canvas Thumbnails)               |
+------------------------------------------+----------------------------------------+
                                           | HTTP / REST (Axios)
                                           v
+-----------------------------------------------------------------------------------+
|                              FASTAPI ASGI BACKEND                                 |
|  - Lifespan Manager: Loads Models Once at Startup (Singletons in Memory)          |
|  - Endpoints:                                                                     |
|      * GET  /api/health            -> System health & model readiness status      |
|      * GET  /api/metrics           -> Precomputed Milestone 2 benchmark reports   |
|      * POST /api/predict/cnn       -> 128x128 RGB normalization + CNN inference   |
|      * POST /api/predict/yolo      -> 224x224 RGB transform + YOLO11n inference   |
|      * POST /api/predict/compare   -> Concurrent dual-model consensus evaluation  |
+---------------------+-------------------------------------+-----------------------+
                      |                                     |
                      v                                     v
+-------------------------------------+   +-----------------------------------------+
|     BASELINE CNN (Keras 3)          |   |       YOLO11n-cls (Ultralytics)         |
|  - Path: models/infrascan_...keras  |   |  - Path: runs/classify/.../best.pt      |
|  - Topology: 3x Conv2D + MaxPool    |   |  - Topology: CSPDarknet + C3k2 + SPPF   |
|  - Output: Sigmoid probability      |   |  - Output: Softmax class probabilities  |
|  - Milestone 2 Accuracy: 98.67%     |   |  - Milestone 2 Clean Accuracy: 99.50%   |
+-------------------------------------+   +-----------------------------------------+
```

---

## 4. Technology Stack

### Frontend
- **Framework**: React 18.3 + Vite 5.4
- **CSS Engine**: Tailwind CSS 3.4 (custom design tokens: `#0A0F1D`, `#0F172A`, `#111C2F`, `#14B8A6`, `#06B6D4`)
- **Icons**: Lucide React
- **Animations**: Framer Motion 11
- **Data Visualization**: Recharts 2.13
- **HTTP Client**: Axios 1.7

### Backend
- **Framework**: Python 3.13 + FastAPI 0.115
- **ASGI Server**: Uvicorn 0.32
- **Deep Learning Frameworks**: TensorFlow 2.18 / Keras 3.8 & PyTorch 2.5
- **Vision Engine**: Ultralytics 8.3 (YOLO11n classification)
- **Image Processing**: Pillow (PIL) 11.0
- **Validation**: Pydantic v2

---

## 5. Dataset Details

- **Dataset Provenance**: Middle East Technical University / SDNET2018 concrete crack classification benchmark.
- **Total Images**: $40,000$ high-resolution concrete surface crops ($227 \times 227\text{ px}$).
- **Class Balance**: Perfectly balanced 1:1 distribution:
  - **Positive (Cracked)**: $20,000$ images ($50.0\%$).
  - **Negative (Uncracked)**: $20,000$ images ($50.0\%$).
- **Milestone 2 Development Subset**: Representative $4,000$ image subset ($2,000$ Positive, $2,000$ Negative).
- **Deduplicated Clean Set**: $3,978$ unique images after exact cryptographic SHA-256 duplicate removal ($22$ duplicate pairs pruned to prevent split leakage).

---

## 6. Directory Structure

```text
InfraScan/
|-- backend/
|   |-- app/
|   |   |-- __init__.py
|   |   |-- main.py                     # FastAPI application & lifespan management
|   |   |-- model_loader.py             # Singleton in-memory model loader & warmup
|   |   |-- image_preprocessor.py       # PIL byte validation, resizing & normalization
|   |   |-- model_service.py            # CNN, YOLO & dual-model inference engines
|   |   `-- routes/
|   |       |-- health.py               # GET /api/health endpoint
|   |       |-- metrics.py              # GET /api/metrics endpoint
|   |       `-- prediction.py           # POST /api/predict/* endpoints
|   `-- tests/
|       `-- test_api.py                 # 9 automated unit/integration test suites
|-- frontend/
|   |-- public/
|   |   `-- samples/                    # Genuine concrete test samples from dataset
|   |-- src/
|   |   |-- components/
|   |   |   |-- common/                 # Brand logo & reusable UI primitives
|   |   |   |-- dashboard/              # StatsGrid, Benchmarks, ClassDistribution, Recent
|   |   |   |-- inspection/             # Dropzone, Preview, Selectors, PredictionCards
|   |   |   `-- layout/                 # AppShell, Sidebar, TopNav
|   |   |-- hooks/                      # useBackendStatus, useInspectionHistory
|   |   |-- pages/                      # Overview, Inspection, Comparison, Analytics, History, About
|   |   |-- services/api.js             # Axios API client
|   |   |-- App.jsx                     # Root application container & tab router
|   |   `-- main.jsx                    # Vite entrypoint
|   |-- package.json
|   |-- vite.config.js
|   `-- tailwind.config.js
|-- models/
|   `-- infrascan_baseline_cnn.keras    # Trained Baseline CNN (Milestone 2)
|-- runs/
|   `-- classify/
|       `-- infrascan_yolo_clean/
|           `-- weights/best.pt         # Trained YOLO11n-cls weights (Milestone 2)
|-- reports/
|   |-- baseline_cnn_metrics.json       # Precomputed CNN evaluation metrics
|   `-- yolo_clean_metrics.json         # Precomputed YOLO11n clean metrics
|-- notebooks/
|   `-- 01_dataset_exploration.ipynb    # Milestone 1 & 2 EDA & training notebook
|-- README.md                           # Master project documentation
`-- requirements.txt                    # Python environment requirements
```

---

## 7. Setup & Installation Instructions

### Prerequisites
- macOS, Linux, or Windows (WSL recommended)
- Python 3.10 to 3.13
- Node.js 18+ and npm 9+

### Backend Setup
1. Open a terminal in the project root directory:
   ```bash
   cd InfraScan
   ```
2. Activate the virtual environment:
   ```bash
   source .venv/bin/activate
   ```
3. Install backend dependencies (if not already installed):
   ```bash
   pip install fastapi uvicorn pillow python-multipart
   ```

### Frontend Setup
1. Navigate into the `frontend` directory:
   ```bash
   cd frontend
   ```
2. Install npm dependencies:
   ```bash
   npm install
   ```

---

## 8. Running the Application Locally

The application runs locally without external cloud services.

### Start the Backend (Terminal 1)
From the project root:
```bash
source .venv/bin/activate
python -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000
```
- API Root: [http://127.0.0.1:8000](http://127.0.0.1:8000)
- Interactive Swagger Docs: [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)

### Start the Frontend (Terminal 2)
From the project root:
```bash
cd frontend
npm run dev
```
- Open your browser to: [http://127.0.0.1:5173](http://127.0.0.1:5173)

---

## 9. API Endpoints Specification

| Method | Endpoint | Description | Request Body | Sample Response |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Service health & model readiness | None | `{"status": "healthy", "models_ready": true, "active_models": ["Baseline CNN", "YOLO11n-cls"]}` |
| `GET` | `/api/metrics` | Precomputed Milestone 2 report metrics | None | `{"models": {"baseline_cnn": {...}, "yolo_clean": {...}}}` |
| `POST` | `/api/predict/cnn` | Inference using Baseline CNN | Multipart `file` | `{"model": "Baseline CNN", "prediction": "Positive", "is_cracked": true, "confidence": 1.0, "latency_ms": 38.5}` |
| `POST` | `/api/predict/yolo` | Inference using YOLO11n-cls | Multipart `file` | `{"model": "YOLO11n-cls", "prediction": "Positive", "is_cracked": true, "confidence": 1.0, "latency_ms": 7.4}` |
| `POST` | `/api/predict/compare` | Concurrent dual-model comparison | Multipart `file` | `{"agreement": true, "consensus": "Positive", "cnn": {...}, "yolo": {...}, "total_latency_ms": 42.1}` |

---

## 10. Automated Testing Instructions

### Run Backend Unit & Integration Tests
Executes 9 automated test suites verifying model loading, inference correctness, hash integrity preservation, and rejection of invalid file formats:
```bash
python backend/tests/test_api.py
```
*Expected Result: All 9 test suites pass with SHA-256 verification confirmed.*

### Run Complete End-to-End Headless Chrome Test
Automates user flows across all 6 pages using Chrome DevTools Protocol, verifies live predictions, clears session history, and records zero console errors:
```bash
node --experimental-websocket frontend/test_full_suite_live.cjs
```
*Expected Result: 7 high-resolution screenshots generated in the artifact directory with 0 console errors.*

### Build Frontend for Production
```bash
npm --prefix frontend run build
```
*Expected Result: Vite bundle compiles with zero syntax or bundling errors.*

---

## 11. Model Evaluation Results (Milestone 2)

| Metric | Baseline CNN (Keras 3) | YOLO11n-cls (Ultralytics) | Evaluation Context |
| :--- | :--- | :--- | :--- |
| **Test Accuracy** | **98.67%** | **99.50%** | Independent test splits |
| **Precision** | 99.32% | 99.33% | Positive class |
| **Recall** | 98.00% | 99.67% | Positive class |
| **F1-Score** | 98.66% | 99.50% | Positive class |
| **Test Split Size** | 600 images | 597 clean images | Independent evaluation |
| **Typical CPU Latency** | ~35–50 ms | ~5–12 ms | Single image tensor |

### Confusion Matrix — Baseline CNN ($N=600$)
- True Negatives: $298$ | False Positives: $2$
- False Negatives: $6$ | True Positives: $294$

### Confusion Matrix — YOLO11n-cls Clean ($N=597$)
- True Negatives: $297$ | False Positives: $0$
- False Negatives: $3$ | True Positives: $297$

---

## 12. Project Limitations & Ethical Boundaries

1. **Image-Level Classification Only**: The models classify whether a photograph contains a surface crack. They do **not** output bounding box coordinates (object detection) or pixel-level crack masks (semantic segmentation).
2. **No Civil Engineering Load Assessment**: Predictions indicate visual concrete fissure patterns. The system does not calculate structural load-bearing capacity, rebar corrosion depth, or replace certified human structural engineering audits.
3. **Dataset Deduplication Bounds**: Bit-for-bit duplicate image files were removed using cryptographic SHA-256 hashes ($3,978$ clean images). However, overlapping crops or near-duplicate patches originating from the same physical concrete structure may still be present across splits.
4. **Independent Benchmark Splits**: Baseline CNN ($98.67\%$) and YOLO11n ($99.50\%$) were evaluated on separate Milestone 2 test splits and are indicative benchmark demonstrations rather than a controlled head-to-head competition.

---

## 13. Future Improvements

- **Instance Segmentation**: Integrate YOLO11-seg or Mask R-CNN to measure exact crack length, width, and surface area in millimeters.
- **Multimodal Sensor Fusion**: Ingest infrared/thermal imagery and ground-penetrating radar (GPR) scans to detect internal voids behind concrete facades.
- **Defect Multi-Classification**: Expand from binary crack detection to multi-class classification covering efflorescence, spalling, exposed aggregate, and honeycomb defects.
- **Offline Drone Edge Deployment**: Export models to ONNX or TensorRT for low-power edge deployment on autonomous inspection UAVs.

---

## 14. Academic & Internship Attribution

- **Project**: InfraScan — AI-Powered Concrete Crack Classification
- **Program**: Infosys Springboard Virtual Internship 7.0
- **Author**: Aditya Singh
- **Status**: Completed, Locally Verified & Ready for Mentor Evaluation
