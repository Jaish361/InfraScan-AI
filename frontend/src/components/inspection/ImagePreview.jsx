import React, { useState, useEffect } from 'react';
import { X, RefreshCw, Maximize2, FileImage } from 'lucide-react';

export default function ImagePreview({
  previewUrl,
  file,
  onClear,
  onReplace,
  isAnalyzing = false
}) {
  const [dimensions, setDimensions] = useState(null);

  useEffect(() => {
    if (!previewUrl) return;
    const img = new Image();
    img.src = previewUrl;
    img.onload = () => {
      setDimensions({ width: img.naturalWidth, height: img.naturalHeight });
    };
  }, [previewUrl]);

  const formatFileSize = (bytes) => {
    if (!bytes) return '';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <div className="relative w-full rounded-2xl bg-[#0F172A] border border-[#1E2D4A] overflow-hidden shadow-[0_10px_30px_rgba(0,0,0,0.5)] group">
      {/* Top Action Controls */}
      <div className="absolute top-3 right-3 z-20 flex items-center gap-2">
        <button
          onClick={onClear}
          disabled={isAnalyzing}
          title="Remove Image"
          className="w-8 h-8 rounded-full bg-[#0A0F1D]/80 hover:bg-rose-500/80 border border-slate-700 hover:border-rose-400 text-slate-300 hover:text-white flex items-center justify-center transition-all backdrop-blur-sm shadow-md disabled:opacity-40"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Concrete Image Display Container */}
      <div className="relative w-full aspect-square max-h-[340px] bg-[#070B14] flex items-center justify-center overflow-hidden">
        <img
          src={previewUrl}
          alt="Concrete Surface"
          className="w-full h-full object-contain object-center"
        />

        {/* Subtle grid line overlay */}
        <div className="absolute inset-0 bg-[radial-gradient(#06b6d4_1px,transparent_1px)] [background-size:16px_16px] opacity-15 pointer-events-none" />

        {/* Dynamic Scanning Laser Animation when Analysis is running */}
        {isAnalyzing && (
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            <div className="w-full h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent shadow-[0_0_15px_#22d3ee] animate-[scan_1.6s_ease-in-out_infinite]" />
            <div className="absolute inset-0 bg-cyan-500/10 backdrop-blur-[1px] animate-pulse" />
          </div>
        )}
      </div>

      {/* Bottom Metadata Bar */}
      <div className="p-3.5 bg-[#111C2F] border-t border-[#1E2D4A] flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="text-xs font-mono font-semibold text-white truncate">
            {file?.name || 'concrete_sample.jpg'}
          </div>
          <div className="text-[11px] font-mono text-slate-400 flex items-center gap-2 mt-0.5">
            {dimensions && (
              <span>{dimensions.width} × {dimensions.height} px</span>
            )}
            {dimensions && file?.size && <span>•</span>}
            {file?.size && <span>{formatFileSize(file.size)}</span>}
          </div>
        </div>

        <button
          onClick={onReplace}
          disabled={isAnalyzing}
          className="px-2.5 py-1 rounded-lg bg-[#172338] hover:bg-[#1E2D4A] border border-[#1E2D4A] text-xs font-medium text-slate-300 hover:text-cyan-300 flex items-center gap-1.5 transition-colors shrink-0 disabled:opacity-40"
        >
          <RefreshCw className="w-3 h-3" />
          <span>Replace</span>
        </button>
      </div>

      {/* Scanning CSS keyframe style injection */}
      <style>{`
        @keyframes scan {
          0% { transform: translateY(0); opacity: 0; }
          15% { opacity: 1; }
          85% { opacity: 1; }
          100% { transform: translateY(340px); opacity: 0; }
        }
      `}</style>
    </div>
  );
}
