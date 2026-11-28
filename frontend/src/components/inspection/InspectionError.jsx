import React from 'react';
import { AlertCircle, RefreshCw, X } from 'lucide-react';

export default function InspectionError({ error, onRetry, onDismiss }) {
  if (!error) return null;

  return (
    <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-200 flex items-start justify-between gap-3 shadow-[0_0_15px_rgba(239,68,68,0.15)]">
      <div className="flex items-start gap-3 min-w-0">
        <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-rose-300">
            Analysis Failed
          </div>
          <div className="text-xs text-rose-200/90 mt-0.5 leading-relaxed break-words font-mono">
            {typeof error === 'string' ? error : error?.message || 'Server error occurred during image inference.'}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        {onRetry && (
          <button
            onClick={onRetry}
            className="p-1 rounded-md hover:bg-rose-500/20 text-rose-300 hover:text-white transition-colors"
            title="Retry Analysis"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        )}
        {onDismiss && (
          <button
            onClick={onDismiss}
            className="p-1 rounded-md hover:bg-rose-500/20 text-rose-300 hover:text-white transition-colors"
            title="Dismiss"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}
