import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ScanLine,
  Shield,
  Zap,
  Activity,
  Cpu,
  Target,
  Sparkles,
  HelpCircle,
  RotateCcw,
  Layers,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

import ImageUploader from '../components/inspection/ImageUploader';
import ImagePreview from '../components/inspection/ImagePreview';
import SampleSelector from '../components/inspection/SampleSelector';
import ModelSelector, { MODELS } from '../components/inspection/ModelSelector';
import AnalyzeButton from '../components/inspection/AnalyzeButton';
import InspectionLoading from '../components/inspection/InspectionLoading';
import InspectionError from '../components/inspection/InspectionError';
import PredictionResult from '../components/inspection/PredictionResult';

import { predictSurface, predictCNN, predictYOLO, getApiErrorMessage } from '../services/api';
import { useInspectionHistory } from '../hooks/useInspectionHistory';

// Helper to generate compact, persistent base64 thumbnail for localStorage
function createThumbnail(file, sampleUrl) {
  if (sampleUrl && !sampleUrl.startsWith('blob:')) {
    return Promise.resolve(sampleUrl);
  }
  return new Promise((resolve) => {
    try {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          canvas.width = 80;
          canvas.height = 80;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, 80, 80);
          resolve(canvas.toDataURL('image/jpeg', 0.65));
        };
        img.onerror = () => resolve(null);
        img.src = e.target.result;
      };
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(file);
    } catch {
      resolve(null);
    }
  });
}

export default function InspectionPage({ resetKey = 0 }) {
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [sampleUrl, setSampleUrl] = useState(null);
  const [selectedModel, setSelectedModel] = useState('cnn');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const { addRecord } = useInspectionHistory();

  // Reset state when parent signals a reset (e.g. from New Inspection in sidebar)
  useEffect(() => {
    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }
    setFile(null);
    setPreviewUrl(null);
    setSampleUrl(null);
    setResult(null);
    setError(null);
  }, [resetKey]);

  // Clean up object URLs on unmount
  useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleFileSelected = (selectedFile) => {
    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }
    setFile(selectedFile);
    setPreviewUrl(URL.createObjectURL(selectedFile));
    setSampleUrl(null);
    setResult(null);
    setError(null);
  };

  const handleSelectSample = (sampleFile, samplePreviewUrl, sampleMeta) => {
    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }
    setFile(sampleFile);
    setPreviewUrl(samplePreviewUrl);
    setSampleUrl(sampleMeta?.url || null);
    setResult(null);
    setError(null);
  };

  const handleClearImage = () => {
    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }
    setFile(null);
    setPreviewUrl(null);
    setSampleUrl(null);
    setResult(null);
    setError(null);
  };

  const handleModelChange = (modelId) => {
    setSelectedModel(modelId);
    setResult(null);
    setError(null);
  };

  const handleAnalyze = async () => {
    if (!file) {
      setError('Please select or upload a concrete surface image before initiating analysis.');
      return;
    }

    setIsAnalyzing(true);
    setError(null);
    setResult(null);

    try {
      // Use unified /api/predict route or specialized endpoint
      const responseData = await predictSurface(file, selectedModel);
      setResult(responseData);

      // Generate persistent thumbnail for session history
      const persistentThumb = await createThumbnail(file, sampleUrl);

      // Record genuine inspection in client-side history
      addRecord({
        filename: file.name,
        thumbnail: persistentThumb,
        modelType: selectedModel,
        modelName: responseData.model || (selectedModel === 'yolo' ? 'YOLO11n-cls' : 'Baseline CNN'),
        prediction: responseData.prediction,
        isCracked: responseData.is_cracked,
        confidence: responseData.confidence,
        latencyMs: responseData.latency_ms,
        agreement: true,
        raw: responseData
      });
    } catch (err) {
      console.error('Inspection inference failed:', err);
      setError(getApiErrorMessage(err));
    } finally {
      setIsAnalyzing(false);
    }
  };

  const activeModelMeta = MODELS.find((m) => m.id === selectedModel) || MODELS[0];

  return (
    <div className="space-y-8 pb-12">
      {/* =========================================================================
          HERO SECTION: Architectural Concrete Aesthetic & Brand Identity
         ========================================================================= */}
      <section className="relative overflow-hidden rounded-3xl border border-[#1E2D4A] bg-[#070B14] shadow-[0_20px_50px_rgba(0,0,0,0.6)]">
        {/* Subtle Concrete Texture & Gradient Backdrop */}
        <div
          className="absolute inset-0 bg-cover bg-center opacity-10 pointer-events-none"
          style={{ backgroundImage: `url('/concrete-texture.svg')` }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#070B14] via-[#0A1324]/90 to-[#070B14] pointer-events-none" />
        <div className="absolute -top-32 -left-32 w-80 h-80 rounded-full bg-cyan-500/10 blur-[100px] pointer-events-none" />
        <div className="absolute -bottom-32 -right-32 w-80 h-80 rounded-full bg-blue-600/10 blur-[100px] pointer-events-none" />

        {/* CAD Reticle Corner Marks on the Hero Card */}
        <div className="absolute top-3 left-3 w-4 h-4 border-t-2 border-l-2 border-cyan-400/40 pointer-events-none" />
        <div className="absolute top-3 right-3 w-4 h-4 border-t-2 border-r-2 border-cyan-400/40 pointer-events-none" />
        <div className="absolute bottom-3 left-3 w-4 h-4 border-b-2 border-l-2 border-cyan-400/40 pointer-events-none" />
        <div className="absolute bottom-3 right-3 w-4 h-4 border-b-2 border-r-2 border-cyan-400/40 pointer-events-none" />

        <div className="relative px-6 py-8 sm:px-10 sm:py-10 space-y-5">
          {/* Top Badges / Chips */}
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-medium bg-cyan-950/80 text-cyan-300 border border-cyan-500/40 shadow-[0_0_12px_rgba(0,240,255,0.15)]">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
              Surface AI
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-medium bg-[#0E1726] text-slate-300 border border-[#1E2D4A]">
              <Cpu className="w-3.5 h-3.5 text-cyan-400" />
              Deep Learning Vision
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-medium bg-[#0E1726] text-slate-300 border border-[#1E2D4A]">
              <Shield className="w-3.5 h-3.5 text-blue-400" />
              Structural Health Monitoring
            </span>
          </div>

          {/* Core Headlines */}
          <div className="space-y-2 max-w-3xl">
            <div className="text-xs sm:text-sm font-mono uppercase tracking-widest text-cyan-400 font-bold flex items-center gap-2">
              <span>InfraScan</span>
              <span className="text-slate-600">•</span>
              <span className="text-slate-300">AI-Powered Structural Surface Intelligence</span>
            </div>

            <h1 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-[1.15]">
              Intelligent concrete inspection.{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-sky-300 to-blue-400">
                Powered by vision.
              </span>
            </h1>

            <p className="text-sm sm:text-base text-slate-300/90 font-sans font-normal leading-relaxed pt-1">
              See structural damage before it becomes critical. Upload concrete surface imagery to execute neural classification with custom deep learning architectures.
            </p>
          </div>

          {/* Quick Telemetry Strip */}
          <div className="pt-2 flex flex-wrap items-center gap-4 text-xs font-mono text-slate-400 border-t border-white/[0.06]">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span>FastAPI Inference Node:</span>
              <span className="text-emerald-300 font-semibold">ONLINE</span>
            </div>
            <span className="text-slate-700 hidden sm:inline">•</span>
            <div className="flex items-center gap-2">
              <span>Selected Engine:</span>
              <span className="text-cyan-300 font-semibold">{activeModelMeta.name}</span>
            </div>
            <span className="text-slate-700 hidden sm:inline">•</span>
            <div className="text-slate-400">
              Dual-Model Registry: <strong className="text-slate-200">Keras CNN + YOLO11n</strong>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          CENTRAL INSPECTION WORKSPACE
         ========================================================================= */}
      <section className="space-y-6">
        <div className="flex items-center justify-between border-b border-[#1E2D4A] pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shadow-[0_0_12px_rgba(0,240,255,0.15)]">
              <ScanLine className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-white tracking-wide">
                Surface Inspection Stage
              </h2>
              <p className="text-xs text-slate-400 font-mono">
                Neural Image Ingestion & Analysis
              </p>
            </div>
          </div>

          {file && (
            <button
              onClick={handleClearImage}
              disabled={isAnalyzing}
              className="text-xs text-slate-400 hover:text-rose-400 font-mono flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Image</span>
            </button>
          )}
        </div>

        {/* Multi-Column Main Inspection Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column (7 cols): Image Upload / Preview & Verified Samples */}
          <div className="lg:col-span-7 space-y-4">
            <div className="relative rounded-2xl bg-[#090E1A] border border-[#1E2D4A] p-5 sm:p-6 space-y-4 shadow-xl">
              {/* CAD Reticles */}
              <div className="absolute top-2.5 left-2.5 w-3 h-3 border-t border-l border-cyan-400/40 pointer-events-none" />
              <div className="absolute top-2.5 right-2.5 w-3 h-3 border-t border-r border-cyan-400/40 pointer-events-none" />
              <div className="absolute bottom-2.5 left-2.5 w-3 h-3 border-b border-l border-cyan-400/40 pointer-events-none" />
              <div className="absolute bottom-2.5 right-2.5 w-3 h-3 border-b border-r border-cyan-400/40 pointer-events-none" />

              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-200 uppercase tracking-wider font-mono flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                  Concrete Surface Specimen
                </span>
                {file ? (
                  <span className="text-xs text-emerald-400 font-mono flex items-center gap-1 font-semibold">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Target Loaded
                  </span>
                ) : (
                  <span className="text-xs text-slate-400 font-mono">
                    Awaiting Upload
                  </span>
                )}
              </div>

              {/* Upload Dropzone OR Interactive Image Preview */}
              {!file ? (
                <ImageUploader
                  onFileSelected={handleFileSelected}
                  disabled={isAnalyzing}
                />
              ) : (
                <ImagePreview
                  previewUrl={previewUrl}
                  file={file}
                  onClear={handleClearImage}
                  onReplace={() => {
                    const input = document.createElement('input');
                    input.type = 'file';
                    input.accept = 'image/*';
                    input.onchange = (e) => {
                      if (e.target.files && e.target.files[0]) {
                        handleFileSelected(e.target.files[0]);
                      }
                    };
                    input.click();
                  }}
                  isAnalyzing={isAnalyzing}
                />
              )}

              {/* Quick Select Genuine Samples */}
              <SampleSelector
                onSelectSample={handleSelectSample}
                disabled={isAnalyzing}
              />
            </div>
          </div>

          {/* Right Column (5 cols): Model Selection & Execution Controls */}
          <div className="lg:col-span-5 space-y-4">
            <div className="relative rounded-2xl bg-[#090E1A] border border-[#1E2D4A] p-5 sm:p-6 space-y-5 shadow-xl">
              {/* CAD Reticles */}
              <div className="absolute top-2.5 left-2.5 w-3 h-3 border-t border-l border-cyan-400/40 pointer-events-none" />
              <div className="absolute top-2.5 right-2.5 w-3 h-3 border-t border-r border-cyan-400/40 pointer-events-none" />
              <div className="absolute bottom-2.5 left-2.5 w-3 h-3 border-b border-l border-cyan-400/40 pointer-events-none" />
              <div className="absolute bottom-2.5 right-2.5 w-3 h-3 border-b border-r border-cyan-400/40 pointer-events-none" />

              {/* Model Selector (Custom CNN vs YOLO11n Classification) */}
              <ModelSelector
                selectedModel={selectedModel}
                onSelectModel={handleModelChange}
                disabled={isAnalyzing}
              />

              {/* Primary Action Button */}
              <div className="pt-2">
                <AnalyzeButton
                  onClick={handleAnalyze}
                  disabled={!file}
                  loading={isAnalyzing}
                />
              </div>

              {/* Engineering Specifications Panel */}
              <div className="p-4 rounded-xl bg-[#070B14] border border-[#1E2D4A] space-y-2.5 text-xs text-slate-400">
                <div className="flex items-center gap-1.5 text-slate-300 font-mono font-semibold uppercase tracking-wider text-[11px]">
                  <HelpCircle className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Inference Pipeline Parameters</span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-[11px] font-mono pt-1">
                  <div className="p-2 rounded-lg bg-[#0D1526] border border-[#1A2640]">
                    <span className="text-slate-400 block text-[10px]">TENSOR SIZE</span>
                    <span className="text-cyan-300 font-semibold">{selectedModel === 'yolo' ? '224 × 224 RGB' : '128 × 128 RGB'}</span>
                  </div>
                  <div className="p-2 rounded-lg bg-[#0D1526] border border-[#1A2640]">
                    <span className="text-slate-400 block text-[10px]">MODEL BACKEND</span>
                    <span className="text-cyan-300 font-semibold">{selectedModel === 'yolo' ? 'PyTorch / YOLO11' : 'Keras 3 / TensorFlow'}</span>
                  </div>
                </div>
                <ul className="space-y-1 list-disc list-inside text-[11px] text-slate-400 leading-relaxed pt-1">
                  <li>Real-time single-pass forward propagation.</li>
                  <li>In-memory model weights loaded at FastAPI startup.</li>
                  <li>Outputs verified binary classification confidence.</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          DYNAMIC RESULTS / STATUS AREA
         ========================================================================= */}
      <section id="inspection-report-section" className="space-y-4 scroll-mt-20">
        {/* Loading Laser Scanning Indicator */}
        {isAnalyzing && (
          <InspectionLoading modelName={activeModelMeta?.name} />
        )}

        {/* Error Notification */}
        {error && (
          <InspectionError
            error={error}
            onRetry={handleAnalyze}
            onDismiss={() => setError(null)}
          />
        )}

        {/* Genuine Engineering Inspection Report */}
        {result && (
          <PredictionResult
            result={result}
            selectedModel={selectedModel}
            onNewInspection={handleClearImage}
            onSwitchModel={() => handleModelChange(selectedModel === 'cnn' ? 'yolo' : 'cnn')}
          />
        )}
      </section>
    </div>
  );
}
