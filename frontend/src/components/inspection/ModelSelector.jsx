import React from 'react';
import { Cpu, Target, CheckCircle2 } from 'lucide-react';

export const MODELS = [
  {
    id: 'cnn',
    name: 'Custom CNN',
    engine: 'Keras 3 ConvNet',
    description: 'Baseline convolutional model for concrete crack classification.',
    specs: '128×128 RGB • 98.67% Test Acc',
    icon: Cpu,
  },
  {
    id: 'yolo',
    name: 'YOLO11n Classification',
    engine: 'Ultralytics Classifier',
    description: 'Optimized image classification model for concrete surface analysis.',
    specs: '224×224 RGB • 99.50% Test Acc',
    icon: Target,
  }
];

export default function ModelSelector({ selectedModel = 'cnn', onSelectModel, disabled = false }) {
  return (
    <div className="w-full space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-xs font-semibold uppercase tracking-wider text-slate-300 font-mono flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
          <span>Inference Architecture</span>
        </label>
        <span className="text-[11px] text-cyan-400 font-mono">
          Select AI Model
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {MODELS.map((model) => {
          const Icon = model.icon;
          const isSelected = selectedModel === model.id;

          return (
            <button
              type="button"
              key={model.id}
              data-model-id={model.id}
              onClick={() => !disabled && onSelectModel(model.id)}
              disabled={disabled}
              className={`relative text-left p-4 rounded-xl border transition-all duration-200 cursor-pointer overflow-hidden ${
                isSelected
                  ? 'bg-gradient-to-br from-[#0F243E] via-[#0E1A2E] to-[#0A1322] border-cyan-400 shadow-[0_0_20px_rgba(0,240,255,0.2)] ring-1 ring-cyan-400/50'
                  : 'bg-[#0B1220]/80 hover:bg-[#101A2C] border-[#1E2D4A] hover:border-slate-600'
              } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              {/* Subtle electric blue accent line for selected card */}
              {isSelected && (
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-cyan-400 to-blue-500 shadow-[0_0_8px_#00f0ff]" />
              )}

              <div className="flex items-start justify-between gap-3 mb-2">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
                      isSelected
                        ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/40'
                        : 'bg-slate-800/80 text-slate-400 border border-slate-700'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white tracking-wide">
                      {model.name}
                    </h4>
                    <span className="text-[10px] font-mono text-cyan-400">
                      {model.engine}
                    </span>
                  </div>
                </div>

                {/* Radio selection circle */}
                <div
                  className={`w-4 h-4 rounded-full border flex items-center justify-center transition-colors shrink-0 mt-1 ${
                    isSelected
                      ? 'border-cyan-400 bg-cyan-950'
                      : 'border-slate-600 bg-slate-900'
                  }`}
                >
                  {isSelected && (
                    <div className="w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_6px_#00f0ff]" />
                  )}
                </div>
              </div>

              <p className="text-xs text-slate-400 leading-relaxed mt-2">
                {model.description}
              </p>

              <div className="mt-3 pt-2.5 border-t border-[#1E2D4A]/60 flex items-center justify-between text-[11px] font-mono text-slate-400">
                <span>{model.specs}</span>
                {isSelected && (
                  <span className="text-cyan-400 font-semibold flex items-center gap-1 text-[10px]">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>ACTIVE</span>
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
