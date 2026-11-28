import React, { useState } from 'react';
import { ArrowRight, ScanLine, CheckCircle2, AlertTriangle } from 'lucide-react';
import { useInspectionHistory } from '../../hooks/useInspectionHistory';

function InspectionThumbnail({ src, isCracked, alt }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return isCracked ? (
      <AlertTriangle className="w-4 h-4 text-rose-400" />
    ) : (
      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
    );
  }

  return (
    <img
      src={src}
      alt={alt || 'Inspection thumb'}
      onError={() => setFailed(true)}
      className="w-full h-full object-cover"
    />
  );
}

export default function RecentInspections({ onNavigateInspection, onNavigateHistory }) {
  const { history } = useInspectionHistory();
  const recentItems = history.slice(0, 3);

  return (
    <div className="infra-card p-5 flex flex-col justify-between h-full min-h-[220px]">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-white tracking-wide">
          Recent Inspections
        </h3>
        {recentItems.length > 0 && (
          <button
            onClick={onNavigateHistory || onNavigateInspection}
            className="inline-flex items-center gap-1 text-xs font-medium text-cyan-400 hover:text-cyan-300 transition-colors"
          >
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Content: Real Inspection History or Empty State */}
      {recentItems.length === 0 ? (
        <div className="my-auto py-4 flex flex-col items-center justify-center text-center space-y-2.5">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
            <ScanLine className="w-5 h-5 opacity-70" />
          </div>
          <div>
            <div className="text-xs font-semibold text-white">
              No Inspections Recorded Yet
            </div>
            <p className="text-[11px] text-slate-400 max-w-[240px] mt-0.5">
              Run an image analysis in the AI Inspection Workstation to generate audit logs.
            </p>
          </div>
          <button
            onClick={onNavigateInspection}
            className="mt-1 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/30 text-xs font-medium text-cyan-300 transition-colors shadow-sm"
          >
            <ScanLine className="w-3.5 h-3.5" />
            <span>Start First Inspection</span>
          </button>
        </div>
      ) : (
        <div className="space-y-2.5 my-auto">
          {recentItems.map((item) => {
            const isCracked = item.isCracked;
            const confText = typeof item.confidence === 'number'
              ? `${(item.confidence * 100).toFixed(1)}%`
              : item.confidence || '100.0%';

            const timeStr = item.timestamp
              ? new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
              : 'Recent';

            return (
              <div
                key={item.id}
                onClick={onNavigateInspection}
                className="flex items-center justify-between p-2.5 rounded-lg bg-[#0F172A]/80 border border-[#1E2D4A] hover:border-cyan-500/30 transition-all cursor-pointer group"
              >
                {/* Left: Thumbnail & Filename */}
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-md bg-[#253248] border border-slate-600/40 relative overflow-hidden flex items-center justify-center shrink-0">
                    <InspectionThumbnail
                      src={item.thumbnail}
                      isCracked={isCracked}
                      alt={item.filename}
                    />
                  </div>

                  <div className="min-w-0">
                    <div className="text-xs font-mono font-medium text-white group-hover:text-cyan-300 transition-colors truncate max-w-[140px]">
                      {item.filename}
                    </div>
                    <div className="text-[10px] text-slate-400 flex items-center gap-1.5">
                      <span>{timeStr}</span>
                      <span>•</span>
                      <span className="text-slate-400">{item.modelName}</span>
                    </div>
                  </div>
                </div>

                {/* Right: Real Status Pill & Confidence */}
                <div className="flex items-center gap-3 shrink-0">
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-medium border ${
                      isCracked
                        ? 'bg-rose-500/10 border-rose-500/30 text-rose-300'
                        : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                    }`}
                  >
                    {isCracked ? 'Cracked' : 'Uncracked'}
                  </span>

                  <span className="text-xs font-mono font-bold text-white min-w-[48px] text-right">
                    {confText}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Footer Status Bar */}
      <div className="mt-3 pt-2 border-t border-[#1E2D4A]/60 flex items-center justify-between text-[11px] text-slate-400">
        <span>Verified Session History</span>
        {recentItems.length > 0 && (
          <button
            onClick={onNavigateInspection}
            className="text-cyan-400 hover:text-cyan-300 font-medium transition-colors"
          >
            + New Analysis
          </button>
        )}
      </div>
    </div>
  );
}
