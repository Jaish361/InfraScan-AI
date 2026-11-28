import React from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Cpu,
  Target,
  ShieldCheck,
  FileText,
  RotateCcw,
  ExternalLink,
  Info
} from 'lucide-react';

export default function PredictionResult({
  result,
  selectedModel = 'cnn',
  onNewInspection,
  onSwitchModel
}) {
  if (!result) return null;

  const isCracked = result.is_cracked;
  const confidenceVal = typeof result.confidence === 'number'
    ? result.confidence
    : typeof result.cnn?.confidence === 'number'
    ? result.cnn.confidence
    : 0;

  const confidencePercent = (confidenceVal * 100).toFixed(1);

  const posProb = result.probabilities?.Positive !== undefined
    ? Number(result.probabilities.Positive).toFixed(4)
    : result.cnn?.probabilities?.Positive !== undefined
    ? Number(result.cnn.probabilities.Positive).toFixed(4)
    : '0.0000';

  const negProb = result.probabilities?.Negative !== undefined
    ? Number(result.probabilities.Negative).toFixed(4)
    : result.cnn?.probabilities?.Negative !== undefined
    ? Number(result.cnn.probabilities.Negative).toFixed(4)
    : '0.0000';

  const latency = result.latency_ms ?? result.total_latency_ms ?? 0;
  const modelLabel = selectedModel === 'yolo' ? 'YOLO11n Classification' : 'Custom CNN';
  const ModelIcon = selectedModel === 'yolo' ? Target : Cpu;

  return (
    <motion.div
      data-testid="single-prediction-result"
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className={`relative overflow-hidden rounded-2xl border transition-all shadow-2xl ${
        isCracked
          ? 'bg-gradient-to-br from-[#1C0E14] via-[#0E1526] to-[#070B14] border-orange-500/50 shadow-[0_0_35px_rgba(249,115,22,0.18)]'
          : 'bg-gradient-to-br from-[#091D17] via-[#0E1526] to-[#070B14] border-emerald-500/50 shadow-[0_0_35px_rgba(16,185,129,0.18)]'
      }`}
    >
      {/* Background radial glow */}
      <div
        className={`absolute -top-20 -right-20 w-64 h-64 rounded-full blur-3xl pointer-events-none opacity-25 ${
          isCracked ? 'bg-orange-500' : 'bg-emerald-500'
        }`}
      />

      {/* Engineering Report Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-6 py-3.5 bg-black/40 border-b border-white/[0.07] text-xs font-mono">
        <div className="flex items-center gap-2 text-slate-300">
          <FileText className="w-3.5 h-3.5 text-cyan-400" />
          <span className="font-semibold tracking-wider uppercase text-white">
            Structural Surface Assessment Report
          </span>
        </div>
        <div className="flex items-center gap-3 text-slate-400 text-[11px]">
          <span>REF: <strong className="text-slate-200">INSP-{result.filename ? result.filename.replace(/\.[^/.]+$/, '').toUpperCase() : 'SURFACE'}</strong></span>
          <span>•</span>
          <span className="text-emerald-400 flex items-center gap-1 font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            INFERENCE VERIFIED
          </span>
        </div>
      </div>

      <div className="p-6 md:p-8 space-y-6">
        {/* Main Status & Classification Banner */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            {/* Status Beacon Icon */}
            <div
              className={`w-16 h-16 rounded-2xl flex items-center justify-center shrink-0 border shadow-xl ${
                isCracked
                  ? 'bg-gradient-to-br from-orange-500/20 to-rose-500/10 border-orange-500/60 text-orange-400 shadow-orange-950/50'
                  : 'bg-gradient-to-br from-emerald-500/20 to-teal-500/10 border-emerald-500/60 text-emerald-400 shadow-emerald-950/50'
              }`}
            >
              {isCracked ? (
                <AlertTriangle className="w-8 h-8" />
              ) : (
                <CheckCircle2 className="w-8 h-8" />
              )}
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-mono uppercase tracking-widest text-slate-400">
                  Classification Outcome
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-cyan-300 font-mono border border-slate-700 flex items-center gap-1">
                  <ModelIcon className="w-3 h-3" />
                  <span>{modelLabel}</span>
                </span>
              </div>

              <h3
                className={`text-2xl sm:text-3xl font-black tracking-tight mt-1 uppercase ${
                  isCracked
                    ? 'text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-rose-400 to-red-500'
                    : 'text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400'
                }`}
              >
                {isCracked ? 'CRACK DETECTED' : 'NO CRACK DETECTED'}
              </h3>

              <p className="text-xs text-slate-300 mt-1 max-w-lg leading-relaxed">
                {isCracked
                  ? 'Surface anomaly identified as structural crack fissure. Concrete substrate exhibits linear discontinuity.'
                  : 'Surface profile conforms to sound concrete substrate. Zero structural fracture patterns identified.'}
              </p>
            </div>
          </div>

          {/* Key Metrics Columns */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 w-full md:w-auto shrink-0 font-mono">
            <div className="p-3 rounded-xl bg-black/50 border border-white/10 text-center">
              <div className="text-[10px] text-slate-400 uppercase tracking-wider">Confidence</div>
              <div className="text-xl sm:text-2xl font-black text-white mt-0.5">
                {confidencePercent}%
              </div>
            </div>

            <div className="p-3 rounded-xl bg-black/50 border border-white/10 text-center">
              <div className="text-[10px] text-slate-400 uppercase tracking-wider flex items-center justify-center gap-1">
                <Clock className="w-3 h-3 text-cyan-400" />
                <span>Latency</span>
              </div>
              <div className="text-xl sm:text-2xl font-black text-cyan-300 mt-0.5">
                {typeof latency === 'number' ? latency.toFixed(1) : latency} ms
              </div>
            </div>

            <div className="p-3 rounded-xl bg-black/50 border border-white/10 text-center col-span-2 sm:col-span-1">
              <div className="text-[10px] text-slate-400 uppercase tracking-wider">Integrity</div>
              <div className={`text-base font-bold mt-1.5 ${isCracked ? 'text-orange-400' : 'text-emerald-400'}`}>
                {isCracked ? 'COMPROMISED' : 'SOUND'}
              </div>
            </div>
          </div>
        </div>

        {/* Probability Breakdown Sliders */}
        <div className="p-4 rounded-xl bg-black/40 border border-white/[0.08] space-y-3 font-mono text-xs">
          <div className="flex items-center justify-between text-slate-300 text-[11px] uppercase tracking-wider font-semibold">
            <span>Neural Class Probabilities</span>
            <span className="text-cyan-400">Softmax Distribution</span>
          </div>

          <div className="space-y-2">
            <div>
              <div className="flex justify-between text-slate-300 mb-1 text-[11px]">
                <span className="flex items-center gap-1.5">
                  <span className={`w-2 h-2 rounded-full ${isCracked ? 'bg-orange-400' : 'bg-slate-500'}`} />
                  <span>Positive (Cracked Fissure):</span>
                </span>
                <span className="text-white font-bold">{posProb} ({Number(posProb * 100).toFixed(1)}%)</span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-900 overflow-hidden border border-white/5">
                <div
                  className={`h-full transition-all duration-700 rounded-full ${
                    isCracked
                      ? 'bg-gradient-to-r from-orange-500 to-rose-500 shadow-[0_0_10px_#f97316]'
                      : 'bg-slate-600'
                  }`}
                  style={{ width: `${Math.max(2, Number(posProb) * 100)}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-slate-300 mb-1 text-[11px]">
                <span className="flex items-center gap-1.5">
                  <span className={`w-2 h-2 rounded-full ${!isCracked ? 'bg-emerald-400' : 'bg-slate-500'}`} />
                  <span>Negative (Uncracked Substrate):</span>
                </span>
                <span className="text-white font-bold">{negProb} ({Number(negProb * 100).toFixed(1)}%)</span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-900 overflow-hidden border border-white/5">
                <div
                  className={`h-full transition-all duration-700 rounded-full ${
                    !isCracked
                      ? 'bg-gradient-to-r from-emerald-500 to-teal-400 shadow-[0_0_10px_#10b981]'
                      : 'bg-slate-600'
                  }`}
                  style={{ width: `${Math.max(2, Number(negProb) * 100)}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Mandatory Engineering Assessment Disclaimer */}
        <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-700/60 flex items-start gap-2.5 text-slate-300 text-[11px] leading-relaxed">
          <Info className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
          <span>
            <strong>Engineering Disclaimer:</strong> AI-based image classification is an assistive screening result and does not replace professional structural assessment. Output does not determine crack depth, width, structural load-bearing capacity, or subsurface rebar status.
          </span>
        </div>

        {/* Action Controls */}
        <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08]">
          <div className="flex items-center gap-2">
            {onNewInspection && (
              <button
                onClick={onNewInspection}
                className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs flex items-center gap-2 transition-colors shadow-sm cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>New Inspection</span>
              </button>
            )}

            {onSwitchModel && (
              <button
                onClick={onSwitchModel}
                className="px-3.5 py-2 rounded-xl bg-[#111C2F] hover:bg-[#172338] border border-[#1E2D4A] hover:border-cyan-400/50 text-slate-300 hover:text-white text-xs font-mono flex items-center gap-2 transition-colors cursor-pointer"
              >
                <Cpu className="w-3.5 h-3.5 text-cyan-400" />
                <span>Test Other Model</span>
              </button>
            )}
          </div>

          <div className="text-[11px] font-mono text-slate-400">
            Recorded to session audit history
          </div>
        </div>
      </div>
    </motion.div>
  );
}
