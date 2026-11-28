import React from 'react';
import { Cpu, Loader2, Scan } from 'lucide-react';

export default function InspectionLoading({ modelName = 'Dual Model Analysis' }) {
  return (
    <div className="infra-card p-6 md:p-8 flex flex-col items-center justify-center text-center space-y-4 relative overflow-hidden border-cyan-500/30">
      {/* Background radial glow */}
      <div className="absolute inset-0 bg-cyan-500/5 animate-pulse pointer-events-none" />

      {/* Rotating scanner rings */}
      <div className="relative w-16 h-16 flex items-center justify-center">
        <div className="absolute inset-0 rounded-full border-2 border-cyan-500/20 border-t-cyan-400 animate-spin" />
        <div className="absolute inset-2 rounded-full border border-teal-500/30 border-b-teal-400 animate-[spin_1.2s_linear_infinite_reverse]" />
        <Scan className="w-6 h-6 text-cyan-400 animate-pulse" />
      </div>

      <div>
        <h4 className="text-sm font-semibold text-white tracking-wide">
          Running Neural Network Inference
        </h4>
        <div className="text-xs text-cyan-400 font-mono mt-1">
          {modelName}
        </div>
        <p className="text-[11px] text-slate-400 mt-2 max-w-sm">
          Preprocessing 128×128 RGB tensors, evaluating feature activations, and computing classification probabilities.
        </p>
      </div>
    </div>
  );
}
