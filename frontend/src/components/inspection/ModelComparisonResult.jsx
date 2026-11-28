import React from 'react';
import { CheckCircle2, AlertTriangle, Cpu, Target, Clock, ShieldCheck } from 'lucide-react';

export default function ModelComparisonResult({ compareResult }) {
  if (!compareResult || !compareResult.cnn || !compareResult.yolo) return null;

  const { agreement, consensus, is_cracked, cnn, yolo, total_latency_ms } = compareResult;

  const avgConfidence = (
    ((cnn.confidence + yolo.confidence) / 2) * 100
  ).toFixed(1);

  return (
    <div data-testid="dual-prediction-result" className="space-y-4">
      {/* 1. Main Consensus Banner (Matching Panel 2 Mockup) */}
      <div
        className={`infra-card p-5 md:p-6 relative overflow-hidden transition-all ${
          is_cracked
            ? 'border-rose-500/40 bg-gradient-to-br from-[#1C111E] via-[#111C2F] to-[#111C2F] shadow-[0_0_25px_rgba(239,68,68,0.15)]'
            : is_cracked === false
            ? 'border-emerald-500/40 bg-gradient-to-br from-[#0F2222] via-[#111C2F] to-[#111C2F] shadow-[0_0_25px_rgba(16,185,129,0.15)]'
            : 'border-amber-500/40 bg-gradient-to-br from-[#241C12] via-[#111C2F] to-[#111C2F]'
        }`}
      >
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
          {/* Status info */}
          <div className="flex items-center gap-4">
            <div
              className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 border shadow-lg ${
                is_cracked
                  ? 'bg-rose-500/15 border-rose-500/40 text-rose-400'
                  : is_cracked === false
                  ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400'
                  : 'bg-amber-500/15 border-amber-500/40 text-amber-400'
              }`}
            >
              {is_cracked ? (
                <AlertTriangle className="w-7 h-7" />
              ) : (
                <CheckCircle2 className="w-7 h-7" />
              )}
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-medium text-slate-400 uppercase tracking-wider">
                  Prediction Result
                </span>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full font-mono border ${
                    agreement
                      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                      : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                  }`}
                >
                  {agreement ? 'Consensus Reached' : 'Disagreement'}
                </span>
              </div>

              <h3
                className={`text-2xl font-extrabold tracking-tight mt-0.5 ${
                  is_cracked
                    ? 'text-rose-400'
                    : is_cracked === false
                    ? 'text-emerald-400'
                    : 'text-amber-400'
                }`}
              >
                {consensus === 'Positive'
                  ? 'Cracked (Positive)'
                  : consensus === 'Negative'
                  ? 'Uncracked (Negative)'
                  : 'Inconclusive Review'}
              </h3>

              <p className="text-xs text-slate-400 mt-1">
                {agreement
                  ? 'Both models agree on the result.'
                  : 'Baseline CNN and YOLO11n predictions differ. Manual engineer inspection recommended.'}
              </p>
            </div>
          </div>

          {/* Telemetry Numbers */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full md:w-auto border-t md:border-t-0 md:border-l border-[#1E2D4A] pt-4 md:pt-0 md:pl-6">
            <div className="p-2.5 rounded-lg bg-[#0A0F1D]/80 border border-[#1E2D4A]">
              <div className="text-[10px] text-slate-400 uppercase font-mono">Confidence</div>
              <div className="text-base font-bold text-white font-mono mt-0.5">
                {avgConfidence}%
              </div>
            </div>

            <div className="p-2.5 rounded-lg bg-[#0A0F1D]/80 border border-[#1E2D4A]">
              <div className="text-[10px] text-slate-400 uppercase font-mono">Positive Prob.</div>
              <div className="text-base font-bold text-cyan-300 font-mono mt-0.5">
                {Number(yolo.probabilities?.Positive || cnn.probabilities?.Positive || 0).toFixed(4)}
              </div>
            </div>

            <div className="p-2.5 rounded-lg bg-[#0A0F1D]/80 border border-[#1E2D4A]">
              <div className="text-[10px] text-slate-400 uppercase font-mono">Negative Prob.</div>
              <div className="text-base font-bold text-slate-300 font-mono mt-0.5">
                {Number(yolo.probabilities?.Negative || cnn.probabilities?.Negative || 0).toFixed(4)}
              </div>
            </div>

            <div className="p-2.5 rounded-lg bg-[#0A0F1D]/80 border border-[#1E2D4A]">
              <div className="text-[10px] text-slate-400 uppercase font-mono flex items-center gap-1">
                <Clock className="w-2.5 h-2.5 text-cyan-400" />
                <span>Total Time</span>
              </div>
              <div className="text-base font-bold text-white font-mono mt-0.5">
                {total_latency_ms} ms
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Side-by-Side Model Cards (Matching Panel 3 Mockup) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Baseline CNN Card */}
        <div className="infra-card p-4 sm:p-5 border-blue-500/25 relative">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-blue-500/15 border border-blue-500/30 flex items-center justify-center text-blue-400">
                <Cpu className="w-4 h-4" />
              </div>
              <span className="text-sm font-semibold text-white">Baseline CNN</span>
            </div>

            <span
              className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                cnn.is_cracked
                  ? 'bg-rose-500/15 border-rose-500/30 text-rose-300'
                  : 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
              }`}
            >
              {cnn.is_cracked ? 'Cracked' : 'Uncracked'}
            </span>
          </div>

          <div className="space-y-2 mt-4 text-xs font-mono">
            <div className="flex justify-between text-slate-400">
              <span>Confidence:</span>
              <span className="text-white font-bold">{(cnn.confidence * 100).toFixed(1)}%</span>
            </div>

            {/* Progress bar */}
            <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
              <div
                className={`h-full transition-all duration-500 ${
                  cnn.is_cracked ? 'bg-rose-500' : 'bg-emerald-500'
                }`}
                style={{ width: `${(cnn.confidence * 100).toFixed(1)}%` }}
              />
            </div>

            <div className="pt-2 border-t border-[#1E2D4A] space-y-1 text-[11px]">
              <div className="flex justify-between">
                <span className="text-slate-400">Positive (Cracked):</span>
                <span className="text-cyan-300 font-bold">{cnn.probabilities?.Positive?.toFixed(4)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Negative (Uncracked):</span>
                <span className="text-slate-300">{cnn.probabilities?.Negative?.toFixed(4)}</span>
              </div>
              <div className="flex justify-between pt-1">
                <span className="text-slate-400">Inference Latency:</span>
                <span className="text-white">{cnn.latency_ms} ms</span>
              </div>
            </div>
          </div>
        </div>

        {/* YOLO11n-cls Card */}
        <div className="infra-card p-4 sm:p-5 border-purple-500/25 relative">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-400">
                <Target className="w-4 h-4" />
              </div>
              <span className="text-sm font-semibold text-white">YOLO11n-cls</span>
            </div>

            <span
              className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                yolo.is_cracked
                  ? 'bg-rose-500/15 border-rose-500/30 text-rose-300'
                  : 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
              }`}
            >
              {yolo.is_cracked ? 'Cracked' : 'Uncracked'}
            </span>
          </div>

          <div className="space-y-2 mt-4 text-xs font-mono">
            <div className="flex justify-between text-slate-400">
              <span>Confidence:</span>
              <span className="text-white font-bold">{(yolo.confidence * 100).toFixed(1)}%</span>
            </div>

            {/* Progress bar */}
            <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
              <div
                className={`h-full transition-all duration-500 ${
                  yolo.is_cracked ? 'bg-rose-500' : 'bg-emerald-500'
                }`}
                style={{ width: `${(yolo.confidence * 100).toFixed(1)}%` }}
              />
            </div>

            <div className="pt-2 border-t border-[#1E2D4A] space-y-1 text-[11px]">
              <div className="flex justify-between">
                <span className="text-slate-400">Positive (Cracked):</span>
                <span className="text-cyan-300 font-bold">{yolo.probabilities?.Positive?.toFixed(4)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Negative (Uncracked):</span>
                <span className="text-slate-300">{yolo.probabilities?.Negative?.toFixed(4)}</span>
              </div>
              <div className="flex justify-between pt-1">
                <span className="text-slate-400">Inference Latency:</span>
                <span className="text-white">{yolo.latency_ms} ms</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
