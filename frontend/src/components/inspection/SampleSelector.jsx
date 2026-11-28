import React, { useState } from 'react';
import { GENUINE_SAMPLES } from '../../data/samples';
import { Sparkles, CheckCircle2, AlertTriangle, Loader2 } from 'lucide-react';

export default function SampleSelector({ onSelectSample, disabled = false }) {
  const [loadingSample, setLoadingSample] = useState(null);

  const handleSampleClick = async (sample) => {
    if (disabled || loadingSample) return;

    try {
      setLoadingSample(sample.id);
      // Fetch genuine image from public directory
      const response = await fetch(sample.url);
      const blob = await response.blob();
      const file = new File([blob], sample.name, { type: blob.type || 'image/jpeg' });
      const previewUrl = URL.createObjectURL(blob);

      onSelectSample(file, previewUrl, sample);
    } catch (err) {
      console.error('Failed to load sample image:', err);
    } finally {
      setLoadingSample(null);
    }
  };

  return (
    <div className="w-full">
      <div className="flex items-center gap-2 mb-2.5">
        <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
        <span className="text-xs font-semibold text-slate-300 tracking-wide uppercase">
          Try a sample image
        </span>
        <span className="text-[10px] text-slate-400 font-mono">
          (Verified Dataset)
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {GENUINE_SAMPLES.map((sample) => {
          const isLoading = loadingSample === sample.id;
          const isCracked = sample.expected === 'Positive';

          return (
            <button
              id={`sample-btn-${sample.id.replace('sample-', '')}`}
              key={sample.id}
              onClick={() => handleSampleClick(sample)}
              disabled={disabled || loadingSample !== null}
              className="flex items-center gap-3 p-2.5 rounded-xl bg-[#0F172A] hover:bg-[#111C2F] border border-[#1E2D4A] hover:border-cyan-500/40 transition-all text-left group shadow-sm disabled:opacity-50"
            >
              {/* Thumbnail */}
              <div className="relative w-12 h-12 rounded-lg bg-[#070B14] border border-slate-700/60 overflow-hidden shrink-0">
                <img
                  src={sample.url}
                  alt={sample.label}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                />
                {isLoading && (
                  <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                    <Loader2 className="w-4 h-4 text-cyan-400 animate-spin" />
                  </div>
                )}
              </div>

              {/* Info */}
              <div className="min-w-0 flex-1">
                <div className="text-xs font-medium text-white truncate group-hover:text-cyan-300 transition-colors">
                  {sample.label}
                </div>
                <div className="text-[10px] font-mono text-slate-400 truncate">
                  {sample.name}
                </div>
                <div className="mt-1 flex items-center gap-1">
                  <span
                    className={`inline-block w-1.5 h-1.5 rounded-full ${
                      isCracked ? 'bg-rose-400' : 'bg-emerald-400'
                    }`}
                  />
                  <span
                    className={`text-[10px] font-medium ${
                      isCracked ? 'text-rose-300' : 'text-emerald-300'
                    }`}
                  >
                    {isCracked ? 'Cracked' : 'Uncracked'}
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
