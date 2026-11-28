import React from 'react';
import { Cpu, Target, Info } from 'lucide-react';

export default function BenchmarkCards({ metrics }) {
  // Extract live metrics if available from backend, with exact fallback to Milestone 2 reports
  const cnnAcc = metrics?.models?.baseline_cnn?.test_accuracy
    ? (metrics.models.baseline_cnn.test_accuracy * 100).toFixed(2)
    : '98.67';

  const yoloAcc = metrics?.models?.yolo_clean?.accuracy
    ? (metrics.models.yolo_clean.accuracy * 100).toFixed(2)
    : '99.50';

  return (
    <div className="space-y-2.5">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Baseline CNN Card */}
        <div className="infra-card p-5 relative overflow-hidden group hover:border-cyan-500/40">
          {/* Subtle background glow */}
          <div className="absolute top-0 right-0 w-36 h-36 bg-cyan-500/5 rounded-full blur-2xl pointer-events-none" />

          <div className="flex items-start justify-between relative z-10">
            <div>
              <div className="flex items-center gap-2.5 mb-3">
                <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center">
                  <Cpu className="w-4 h-4 text-cyan-400" />
                </div>
                <h3 className="text-sm font-semibold text-white tracking-wide">
                  Baseline CNN
                </h3>
              </div>

              <div className="text-3xl font-extrabold text-white tracking-tight leading-none">
                {cnnAcc}%
              </div>
              <div className="mt-1 text-xs text-slate-400">
                Test Accuracy <span className="text-slate-400">(Milestone 2)</span>
              </div>
            </div>

            {/* Glowing Cyan Sparkline SVG */}
            <div className="w-32 sm:w-40 h-16 pt-2">
              <svg viewBox="0 0 160 60" className="w-full h-full overflow-visible">
                <defs>
                  <linearGradient id="cnnGlow" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#06B6D4" stopOpacity="0.2" />
                    <stop offset="100%" stopColor="#22D3EE" stopOpacity="1" />
                  </linearGradient>
                  <linearGradient id="cnnFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#06B6D4" stopOpacity="0.25" />
                    <stop offset="100%" stopColor="#06B6D4" stopOpacity="0" />
                  </linearGradient>
                </defs>
                {/* Area fill */}
                <path
                  d="M0 50 Q30 45 60 30 T120 18 T160 8 L160 60 L0 60 Z"
                  fill="url(#cnnFill)"
                />
                {/* Line */}
                <path
                  d="M0 50 Q30 45 60 30 T120 18 T160 8"
                  fill="none"
                  stroke="url(#cnnGlow)"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                {/* End point dot with pulse */}
                <circle cx="160" cy="8" r="3.5" fill="#22D3EE" />
                <circle cx="160" cy="8" r="7" fill="#22D3EE" opacity="0.3" className="animate-ping" />
              </svg>
            </div>
          </div>
        </div>

        {/* YOLO11n Classification Card */}
        <div className="infra-card p-5 relative overflow-hidden group hover:border-purple-500/40">
          {/* Subtle background glow */}
          <div className="absolute top-0 right-0 w-36 h-36 bg-purple-500/5 rounded-full blur-2xl pointer-events-none" />

          <div className="flex items-start justify-between relative z-10">
            <div>
              <div className="flex items-center gap-2.5 mb-3">
                <div className="w-8 h-8 rounded-lg bg-purple-500/10 border border-purple-500/30 flex items-center justify-center">
                  <Target className="w-4 h-4 text-purple-400" />
                </div>
                <h3 className="text-sm font-semibold text-white tracking-wide">
                  YOLO11n-cls (Clean)
                </h3>
              </div>

              <div className="text-3xl font-extrabold text-white tracking-tight leading-none">
                {yoloAcc}%
              </div>
              <div className="mt-1 text-xs text-slate-400">
                Test Accuracy <span className="text-slate-400">(Milestone 2)</span>
              </div>
            </div>

            {/* Glowing Purple Sparkline SVG */}
            <div className="w-32 sm:w-40 h-16 pt-2">
              <svg viewBox="0 0 160 60" className="w-full h-full overflow-visible">
                <defs>
                  <linearGradient id="yoloGlow" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#818CF8" stopOpacity="0.2" />
                    <stop offset="100%" stopColor="#C084FC" stopOpacity="1" />
                  </linearGradient>
                  <linearGradient id="yoloFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#A855F7" stopOpacity="0.25" />
                    <stop offset="100%" stopColor="#A855F7" stopOpacity="0" />
                  </linearGradient>
                </defs>
                {/* Area fill */}
                <path
                  d="M0 48 Q35 40 70 24 T130 10 T160 5 L160 60 L0 60 Z"
                  fill="url(#yoloFill)"
                />
                {/* Line */}
                <path
                  d="M0 48 Q35 40 70 24 T130 10 T160 5"
                  fill="none"
                  stroke="url(#yoloGlow)"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                {/* End point dot with pulse */}
                <circle cx="160" cy="5" r="3.5" fill="#C084FC" />
                <circle cx="160" cy="5" r="7" fill="#C084FC" opacity="0.3" className="animate-ping" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Disclaimers & Methodology Badge */}
      <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#0F172A]/70 border border-[#1E2D4A] text-[11px] text-slate-400">
        <Info className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
        <span>
          Evaluated on independent Milestone 2 test splits (CNN: 600 images; YOLO: 597 deduplicated images). Demonstrates individual model convergence.
        </span>
      </div>
    </div>
  );
}
