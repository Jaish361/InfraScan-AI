import React, { useState, useEffect } from 'react';
import { ScanLine, Loader2, Sparkles, ChevronRight } from 'lucide-react';

export default function AnalyzeButton({ onClick, disabled = false, loading = false }) {
  const [loadingTextIndex, setLoadingTextIndex] = useState(0);
  const loadingMessages = [
    'Analyzing surface...',
    'Extracting visual patterns...',
    'Evaluating concrete integrity...',
    'Computing neural confidence...'
  ];

  useEffect(() => {
    if (!loading) {
      setLoadingTextIndex(0);
      return;
    }
    const interval = setInterval(() => {
      setLoadingTextIndex((prev) => (prev + 1) % loadingMessages.length);
    }, 1200);
    return () => clearInterval(interval);
  }, [loading]);

  return (
    <button
      id="btn-analyze-surface"
      type="button"
      onClick={onClick}
      disabled={disabled || loading}
      className={`w-full relative group overflow-hidden flex items-center justify-center gap-3 py-4 px-6 rounded-xl font-extrabold text-sm tracking-wider uppercase transition-all duration-200 ${
        loading
          ? 'bg-[#0B1E34] border border-cyan-400/50 text-cyan-300 cursor-wait shadow-[0_0_20px_rgba(0,240,255,0.25)]'
          : disabled
          ? 'bg-[#0E1726] border border-[#1E2D4A] text-slate-500 cursor-not-allowed opacity-60'
          : 'bg-gradient-to-r from-cyan-500 via-sky-500 to-blue-600 hover:from-cyan-400 hover:via-sky-400 hover:to-blue-500 text-slate-950 shadow-[0_0_25px_rgba(0,240,255,0.4)] hover:shadow-[0_0_35px_rgba(0,240,255,0.6)] active:scale-[0.99] cursor-pointer'
      }`}
    >
      {/* Subtle shine sweep effect on hover */}
      {!loading && !disabled && (
        <span className="absolute inset-0 w-1/2 h-full bg-white/20 skew-x-12 -translate-x-full group-hover:translate-x-[300%] transition-transform duration-1000 ease-in-out pointer-events-none" />
      )}

      {loading ? (
        <>
          <Loader2 className="w-5 h-5 animate-spin text-cyan-400 shrink-0" />
          <span className="font-mono text-cyan-300 tracking-wide text-xs sm:text-sm">
            {loadingMessages[loadingTextIndex]}
          </span>
        </>
      ) : (
        <>
          <ScanLine className="w-5 h-5 text-slate-950 transition-transform group-hover:scale-110" />
          <span>ANALYZE SURFACE</span>
          <ChevronRight className="w-4 h-4 text-slate-950 transition-transform group-hover:translate-x-1" />
        </>
      )}
    </button>
  );
}
