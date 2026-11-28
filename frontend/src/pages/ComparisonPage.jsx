import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  GitCompare,
  Upload,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Cpu,
  Target,
  Sparkles,
  ArrowRight,
  Info,
  RefreshCw,
  X,
  Layers,
  ShieldCheck,
  Zap
} from 'lucide-react';
import { predictCompare, getApiErrorMessage } from '../services/api';
import { GENUINE_SAMPLES } from '../data/samples';
import { useInspectionHistory } from '../hooks/useInspectionHistory';

async function createThumbnail(file, fallbackUrl = null) {
  if (fallbackUrl && fallbackUrl.startsWith('/')) {
    return fallbackUrl;
  }
  return new Promise((resolve) => {
    try {
      const img = new Image();
      const objUrl = URL.createObjectURL(file);
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = 80;
        canvas.height = 80;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, 80, 80);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        URL.revokeObjectURL(objUrl);
        resolve(dataUrl);
      };
      img.onerror = () => {
        URL.revokeObjectURL(objUrl);
        resolve(null);
      };
      img.src = objUrl;
    } catch (e) {
      resolve(null);
    }
  });
}

export default function ComparisonPage({ onBackToOverview }) {
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [sampleMeta, setSampleMeta] = useState(null);
  const [imageMeta, setImageMeta] = useState(null);
  const [loadingSample, setLoadingSample] = useState(null);

  const [isComparing, setIsComparing] = useState(false);
  const [compareResult, setCompareResult] = useState(null);
  const [error, setError] = useState(null);

  const { addRecord } = useInspectionHistory();

  const handleSelectSample = async (sample) => {
    try {
      setLoadingSample(sample.id);
      setError(null);
      setCompareResult(null);

      const response = await fetch(sample.url);
      const blob = await response.blob();
      const sampleFile = new File([blob], sample.name, { type: blob.type || 'image/jpeg' });
      const objUrl = URL.createObjectURL(blob);

      setFile(sampleFile);
      setPreviewUrl(objUrl);
      setSampleMeta(sample);

      // Measure dimensions
      const img = new Image();
      img.onload = () => {
        setImageMeta({
          width: img.naturalWidth,
          height: img.naturalHeight,
          sizeKb: (sampleFile.size / 1024).toFixed(1)
        });
      };
      img.src = objUrl;

      // Automatically run comparison on sample click for seamless UX
      runComparison(sampleFile, sample.url);
    } catch (err) {
      console.error('Failed to load sample image:', err);
      setError('Could not load dataset sample image.');
    } finally {
      setLoadingSample(null);
    }
  };

  const handleFileUpload = (e) => {
    const selected = e.target.files && e.target.files[0];
    if (!selected) return;

    if (!selected.type.startsWith('image/')) {
      setError('Please upload a valid image file (JPG, PNG, BMP).');
      return;
    }
    if (selected.size > 10 * 1024 * 1024) {
      setError('Image file exceeds the 10 MB maximum limit.');
      return;
    }

    setError(null);
    setCompareResult(null);
    setSampleMeta(null);

    const objUrl = URL.createObjectURL(selected);
    setFile(selected);
    setPreviewUrl(objUrl);

    const img = new Image();
    img.onload = () => {
      setImageMeta({
        width: img.naturalWidth,
        height: img.naturalHeight,
        sizeKb: (selected.size / 1024).toFixed(1)
      });
    };
    img.src = objUrl;
  };

  const handleClear = () => {
    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }
    setFile(null);
    setPreviewUrl(null);
    setSampleMeta(null);
    setImageMeta(null);
    setCompareResult(null);
    setError(null);
  };

  const runComparison = async (imageFileToUse = file, sampleUrlFallback = sampleMeta?.url) => {
    const targetFile = imageFileToUse || file;
    if (!targetFile) {
      setError('Please choose or upload a concrete surface image first.');
      return;
    }

    setIsComparing(true);
    setError(null);
    setCompareResult(null);

    try {
      const data = await predictCompare(targetFile);
      setCompareResult(data);

      // Record genuine audit entry in session history
      const thumb = await createThumbnail(targetFile, sampleUrlFallback);
      addRecord({
        filename: targetFile.name,
        thumbnail: thumb,
        modelType: 'dual',
        modelName: 'Dual Model Analysis',
        prediction: data.consensus,
        isCracked: data.is_cracked,
        confidence: data.cnn?.confidence,
        latencyMs: data.total_latency_ms,
        agreement: data.agreement,
        raw: data
      });
    } catch (err) {
      console.error('Model comparison failed:', err);
      setError(getApiErrorMessage(err));
    } finally {
      setIsComparing(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.2 }}
      className="space-y-6 max-w-7xl mx-auto"
    >
      {/* Page Header matching Mockup Panel 3 */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#1E2D4A]">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <GitCompare className="w-4 h-4" />
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              Model Comparison
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Compare predictions from Baseline CNN and YOLO11n on the same image.
          </p>
        </div>

        {/* Live Status Indicators */}
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span>Backend Online</span>
          </span>
          <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono bg-cyan-500/10 text-cyan-300 border border-cyan-500/30">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Models Ready</span>
          </span>
        </div>
      </div>

      {/* Main Workspace Layout: Left (Input) & Right (Side-by-Side Predictions) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column (5 cols): Input Image & Controls */}
        <div className="lg:col-span-4 space-y-4">
          <div className="infra-card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                Input Image
              </span>
              {file && (
                <button
                  onClick={handleClear}
                  disabled={isComparing}
                  className="text-slate-400 hover:text-white transition-colors"
                  title="Remove image"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Image Preview or Dropzone */}
            {!file ? (
              <label
                id="comparison-dropzone"
                className="relative block border-2 border-dashed border-[#1E2D4A] hover:border-cyan-500/50 rounded-2xl p-6 text-center cursor-pointer transition-all bg-[#0A0F1D]/50 hover:bg-[#0D182E]/50 group"
              >
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <div className="w-12 h-12 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center mx-auto mb-3 text-cyan-400 group-hover:scale-110 transition-transform">
                  <Upload className="w-5 h-5" />
                </div>
                <div className="text-xs font-medium text-slate-200">
                  Select concrete image
                </div>
                <div className="text-[11px] text-slate-500 mt-1">
                  JPG, PNG, BMP • Up to 10 MB
                </div>
              </label>
            ) : (
              <div className="space-y-3">
                <div className="relative rounded-2xl overflow-hidden border border-[#1E2D4A] bg-[#0A0F1D] aspect-square flex items-center justify-center">
                  <img
                    src={previewUrl}
                    alt="Evaluation surface"
                    className="w-full h-full object-cover"
                  />
                  {/* Subtle Grid Overlay */}
                  <div
                    className="absolute inset-0 pointer-events-none opacity-20"
                    style={{
                      backgroundImage:
                        'radial-gradient(circle, #22d3ee 1px, transparent 1px)',
                      backgroundSize: '20px 20px'
                    }}
                  />
                </div>

                {/* Metadata details */}
                <div className="p-2.5 rounded-xl bg-[#0A0F1D] border border-[#1E2D4A] text-xs font-mono flex items-center justify-between text-slate-300">
                  <div className="truncate pr-2 font-semibold text-white">
                    {file.name}
                  </div>
                  <div className="text-slate-400 shrink-0">
                    {imageMeta ? `${imageMeta.width} × ${imageMeta.height} px • ${imageMeta.sizeKb} KB` : 'Loaded'}
                  </div>
                </div>

                {/* Run comparison button */}
                <button
                  id="btn-run-comparison"
                  onClick={() => runComparison()}
                  disabled={isComparing}
                  className={`w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold text-xs tracking-wide transition-all ${
                    isComparing
                      ? 'bg-cyan-950/80 border border-cyan-500/40 text-cyan-300 cursor-wait'
                      : 'bg-gradient-to-r from-teal-500 via-cyan-500 to-cyan-400 hover:from-teal-400 hover:to-cyan-300 text-slate-950 shadow-[0_0_20px_rgba(6,182,212,0.35)] cursor-pointer'
                  }`}
                >
                  {isComparing ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin text-cyan-400" />
                      <span>Comparing Neural Ensembles...</span>
                    </>
                  ) : (
                    <>
                      <GitCompare className="w-4 h-4" />
                      <span>Re-Run Comparison</span>
                    </>
                  )}
                </button>
              </div>
            )}

            {/* Quick Sample Selector */}
            <div className="pt-2 border-t border-[#1E2D4A] space-y-2">
              <div className="flex items-center gap-1.5 text-slate-300 text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                <span>Try a sample image</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {GENUINE_SAMPLES.map((sample) => {
                  const isLoading = loadingSample === sample.id;
                  const isCracked = sample.expected === 'Positive';
                  return (
                    <button
                      key={sample.id}
                      id={`compare-sample-${sample.id}`}
                      onClick={() => handleSelectSample(sample)}
                      disabled={isComparing || loadingSample !== null}
                      className="flex items-center gap-2 p-2 rounded-xl bg-[#0F172A] hover:bg-[#111C2F] border border-[#1E2D4A] hover:border-cyan-500/40 text-left transition-all group"
                    >
                      <img
                        src={sample.url}
                        alt={sample.label}
                        className="w-9 h-9 rounded-lg object-cover shrink-0 border border-slate-700/60"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-[11px] font-semibold text-white truncate">
                          {sample.name}
                        </div>
                        <div
                          className={`text-[10px] font-mono ${
                            isCracked ? 'text-rose-400' : 'text-emerald-400'
                          }`}
                        >
                          {isCracked ? 'Cracked' : 'Uncracked'}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column (8 cols): Side-by-Side Model Prediction Cards */}
        <div className="lg:col-span-8 space-y-4">
          {error && (
            <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{error}</span>
              </div>
              <button
                onClick={() => setError(null)}
                className="text-rose-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Comparison Cards Grid matching Panel 3 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Card 1: Baseline CNN */}
            <div
              data-testid="compare-cnn-card"
              className="infra-card p-5 space-y-4 border border-[#1E2D4A] relative overflow-hidden"
            >
              {/* Subtle top indicator bar */}
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 to-cyan-500" />

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400">
                    <Cpu className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white tracking-wide">
                      Baseline CNN
                    </h3>
                    <span className="text-[10px] text-slate-400 font-mono">
                      Keras 3 ConvNet
                    </span>
                  </div>
                </div>

                {compareResult?.cnn && (
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border shadow-sm ${
                      compareResult.cnn.is_cracked
                        ? 'bg-rose-500/15 border-rose-500/40 text-rose-300'
                        : 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                    }`}
                  >
                    {compareResult.cnn.prediction === 'Positive' ? 'Cracked' : 'Uncracked'}
                  </span>
                )}
              </div>

              {/* Confidence Metric */}
              <div>
                <div className="text-xs text-slate-400 font-mono">Confidence</div>
                <div className="text-3xl font-extrabold text-white tracking-tight mt-0.5 font-mono">
                  {compareResult?.cnn
                    ? `${(compareResult.cnn.confidence * 100).toFixed(1)}%`
                    : '—'}
                </div>
              </div>

              {/* Probabilities Progress Bars */}
              <div className="space-y-2.5 pt-2 border-t border-[#1E2D4A]/70 text-xs font-mono">
                {/* Positive (Cracked) Bar */}
                <div>
                  <div className="flex items-center justify-between text-slate-300 mb-1">
                    <span>Positive (Cracked)</span>
                    <span className="text-cyan-300 font-bold">
                      {compareResult?.cnn?.probabilities?.Positive !== undefined
                        ? Number(compareResult.cnn.probabilities.Positive).toFixed(4)
                        : '0.0000'}
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[#0A0F1D] overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-teal-500 to-cyan-400 transition-all duration-500 rounded-full"
                      style={{
                        width: `${Math.max(
                          2,
                          (compareResult?.cnn?.probabilities?.Positive || 0) * 100
                        )}%`
                      }}
                    />
                  </div>
                </div>

                {/* Negative (Uncracked) Bar */}
                <div>
                  <div className="flex items-center justify-between text-slate-300 mb-1">
                    <span>Negative (Uncracked)</span>
                    <span className="text-slate-400">
                      {compareResult?.cnn?.probabilities?.Negative !== undefined
                        ? Number(compareResult.cnn.probabilities.Negative).toFixed(4)
                        : '0.0000'}
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[#0A0F1D] overflow-hidden">
                    <div
                      className="h-full bg-slate-600 transition-all duration-500 rounded-full"
                      style={{
                        width: `${Math.max(
                          2,
                          (compareResult?.cnn?.probabilities?.Negative || 0) * 100
                        )}%`
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Inference Time Footer */}
              <div className="pt-3 border-t border-[#1E2D4A] flex items-center justify-between text-xs text-slate-400 font-mono">
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-blue-400" />
                  <span>Inference Time:</span>
                </span>
                <span className="text-slate-200 font-semibold">
                  {compareResult?.cnn?.latency_ms
                    ? `${compareResult.cnn.latency_ms.toFixed(1)} ms`
                    : '—'}
                </span>
              </div>
            </div>

            {/* Card 2: YOLO11n-cls */}
            <div
              data-testid="compare-yolo-card"
              className="infra-card p-5 space-y-4 border border-[#1E2D4A] relative overflow-hidden"
            >
              {/* Subtle top indicator bar */}
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-purple-500 to-teal-400" />

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400">
                    <Target className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white tracking-wide">
                      YOLO11n-cls
                    </h3>
                    <span className="text-[10px] text-slate-400 font-mono">
                      Ultralytics Classifier
                    </span>
                  </div>
                </div>

                {compareResult?.yolo && (
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border shadow-sm ${
                      compareResult.yolo.is_cracked
                        ? 'bg-rose-500/15 border-rose-500/40 text-rose-300'
                        : 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                    }`}
                  >
                    {compareResult.yolo.prediction === 'Positive' ? 'Cracked' : 'Uncracked'}
                  </span>
                )}
              </div>

              {/* Confidence Metric */}
              <div>
                <div className="text-xs text-slate-400 font-mono">Confidence</div>
                <div className="text-3xl font-extrabold text-white tracking-tight mt-0.5 font-mono">
                  {compareResult?.yolo
                    ? `${(compareResult.yolo.confidence * 100).toFixed(1)}%`
                    : '—'}
                </div>
              </div>

              {/* Probabilities Progress Bars */}
              <div className="space-y-2.5 pt-2 border-t border-[#1E2D4A]/70 text-xs font-mono">
                {/* Positive (Cracked) Bar */}
                <div>
                  <div className="flex items-center justify-between text-slate-300 mb-1">
                    <span>Positive (Cracked)</span>
                    <span className="text-purple-300 font-bold">
                      {compareResult?.yolo?.probabilities?.Positive !== undefined
                        ? Number(compareResult.yolo.probabilities.Positive).toFixed(4)
                        : '0.0000'}
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[#0A0F1D] overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-purple-500 to-teal-400 transition-all duration-500 rounded-full"
                      style={{
                        width: `${Math.max(
                          2,
                          (compareResult?.yolo?.probabilities?.Positive || 0) * 100
                        )}%`
                      }}
                    />
                  </div>
                </div>

                {/* Negative (Uncracked) Bar */}
                <div>
                  <div className="flex items-center justify-between text-slate-300 mb-1">
                    <span>Negative (Uncracked)</span>
                    <span className="text-slate-400">
                      {compareResult?.yolo?.probabilities?.Negative !== undefined
                        ? Number(compareResult.yolo.probabilities.Negative).toFixed(4)
                        : '0.0000'}
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[#0A0F1D] overflow-hidden">
                    <div
                      className="h-full bg-slate-600 transition-all duration-500 rounded-full"
                      style={{
                        width: `${Math.max(
                          2,
                          (compareResult?.yolo?.probabilities?.Negative || 0) * 100
                        )}%`
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Inference Time Footer */}
              <div className="pt-3 border-t border-[#1E2D4A] flex items-center justify-between text-xs text-slate-400 font-mono">
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-purple-400" />
                  <span>Inference Time:</span>
                </span>
                <span className="text-slate-200 font-semibold">
                  {compareResult?.yolo?.latency_ms
                    ? `${compareResult.yolo.latency_ms.toFixed(1)} ms`
                    : '—'}
                </span>
              </div>
            </div>
          </div>

          {/* Model Agreement / Consensus Banner matching Panel 3 */}
          {compareResult && (
            <motion.div
              data-testid="model-agreement-banner"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className={`infra-card p-5 relative overflow-hidden flex flex-col sm:flex-row sm:items-center justify-between gap-4 border transition-all ${
                compareResult.agreement
                  ? 'border-emerald-500/40 bg-gradient-to-r from-emerald-950/30 via-[#111C2F] to-[#111C2F] shadow-[0_0_20px_rgba(16,185,129,0.15)]'
                  : 'border-amber-500/40 bg-gradient-to-r from-amber-950/30 via-[#111C2F] to-[#111C2F] shadow-[0_0_20px_rgba(245,158,11,0.15)]'
              }`}
            >
              <div className="flex items-center gap-4">
                <div
                  className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 border ${
                    compareResult.agreement
                      ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400'
                      : 'bg-amber-500/15 border-amber-500/40 text-amber-400'
                  }`}
                >
                  {compareResult.agreement ? (
                    <CheckCircle2 className="w-6 h-6" />
                  ) : (
                    <AlertTriangle className="w-6 h-6" />
                  )}
                </div>

                <div>
                  <h4 className="text-base font-bold text-white tracking-wide">
                    {compareResult.agreement ? 'Model Agreement' : 'Model Disagreement'}
                  </h4>
                  <p className="text-xs text-slate-300 mt-0.5">
                    {compareResult.agreement
                      ? `Both models predict the image as ${
                          compareResult.is_cracked ? 'Cracked (Positive)' : 'Uncracked (Negative)'
                        }.`
                      : `CNN predicts ${compareResult.cnn?.prediction} while YOLO predicts ${compareResult.yolo?.prediction}. Multi-model consensus split.`}
                  </p>
                </div>
              </div>

              {/* Total Inference Time */}
              <div className="sm:text-right shrink-0 font-mono">
                <div className="text-xs text-slate-400">Total Inference Time</div>
                <div className="text-xl font-bold text-white">
                  {compareResult.total_latency_ms?.toFixed(1) || '—'} ms
                </div>
              </div>
            </motion.div>
          )}

          {/* Architecture Deep Dive & Explanations Card */}
          <div className="infra-card p-5 space-y-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-white tracking-wide uppercase">
              <Layers className="w-4 h-4 text-cyan-400" />
              <span>Architectural Comparison & Methodology</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              {/* CNN Specs */}
              <div className="p-3.5 rounded-xl bg-[#0A0F1D] border border-[#1E2D4A] space-y-2">
                <div className="flex items-center justify-between text-blue-400 font-bold font-mono">
                  <span>Baseline CNN Architecture</span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-blue-500/10 border border-blue-500/30">
                    Keras 3
                  </span>
                </div>
                <ul className="space-y-1.5 text-slate-400 list-disc list-inside leading-relaxed text-[11px]">
                  <li><strong className="text-slate-200">Layer Stack:</strong> 3 Conv2D layers (32, 64, 128 filters) with ReLU activations.</li>
                  <li><strong className="text-slate-200">Pooling:</strong> 2×2 MaxPooling following each convolution block.</li>
                  <li><strong className="text-slate-200">Classifier Head:</strong> Flatten, Dense (64 units), Dropout (0.5), Dense 1 (Sigmoid).</li>
                  <li><strong className="text-slate-200">Tensor Resolution:</strong> 128×128 RGB normalized to [0, 1].</li>
                  <li><strong className="text-slate-200">Milestone 2 Metric:</strong> 98.67% test accuracy on 600 independent test images.</li>
                </ul>
              </div>

              {/* YOLO Specs */}
              <div className="p-3.5 rounded-xl bg-[#0A0F1D] border border-[#1E2D4A] space-y-2">
                <div className="flex items-center justify-between text-purple-400 font-bold font-mono">
                  <span>YOLO11n-cls Architecture</span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-purple-500/10 border border-purple-500/30">
                    Ultralytics
                  </span>
                </div>
                <ul className="space-y-1.5 text-slate-400 list-disc list-inside leading-relaxed text-[11px]">
                  <li><strong className="text-slate-200">Backbone:</strong> Advanced CSPDarknet with C3k2 modules and SPPF pooling.</li>
                  <li><strong className="text-slate-200">Feature Extraction:</strong> Multi-scale receptive fields capturing micro-fissure textures.</li>
                  <li><strong className="text-slate-200">Training Pipeline:</strong> 10 epochs fine-tuning on deduplicated concrete split.</li>
                  <li><strong className="text-slate-200">Tensor Resolution:</strong> 224×224 RGB processed by Ultralytics transform.</li>
                  <li><strong className="text-slate-200">Milestone 2 Metric:</strong> 99.50% test accuracy on 597 clean test images.</li>
                </ul>
              </div>
            </div>

            {/* Comparison Methodology Disclaimer */}
            <div className="p-3 rounded-lg bg-[#0F172A] border border-[#1E2D4A] text-[11px] text-slate-400 flex items-start gap-2">
              <Info className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
              <span>
                <strong>Methodological Context:</strong> The Baseline CNN (98.67%) and clean YOLO11n (99.50%) were evaluated on independent Milestone 2 test splits (600 images vs 597 clean images). In live runtime, both models evaluate the exact same uploaded image tensor in parallel to cross-validate results.
              </span>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
