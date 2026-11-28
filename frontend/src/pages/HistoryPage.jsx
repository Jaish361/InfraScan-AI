import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  History,
  ArrowLeft,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Database,
  Info,
  ShieldCheck,
  Search,
  Filter,
  ExternalLink
} from 'lucide-react';
import { useInspectionHistory } from '../hooks/useInspectionHistory';

function InspectionThumbnail({ src, isCracked, alt }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return isCracked ? (
      <AlertTriangle className="w-5 h-5 text-rose-400" />
    ) : (
      <CheckCircle2 className="w-5 h-5 text-emerald-400" />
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

export default function HistoryPage({ onBackToOverview, onNavigateInspection }) {
  const { history, clearHistory, removeRecord } = useInspectionHistory();
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [filterType, setFilterType] = useState('all'); // 'all', 'cracked', 'uncracked'
  const [searchQuery, setSearchQuery] = useState('');

  // Filtered list
  const filteredHistory = history.filter((item) => {
    if (filterType === 'cracked' && !item.isCracked) return false;
    if (filterType === 'uncracked' && item.isCracked) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = item.filename?.toLowerCase().includes(q);
      const matchModel = item.modelName?.toLowerCase().includes(q);
      if (!matchName && !matchModel) return false;
    }
    return true;
  });

  const totalCount = history.length;
  const crackedCount = history.filter((h) => h.isCracked).length;
  const intactCount = totalCount - crackedCount;
  const avgLatency = totalCount > 0
    ? (history.reduce((acc, h) => acc + (parseFloat(h.latencyMs) || 0), 0) / totalCount).toFixed(1)
    : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.2 }}
      className="space-y-6 max-w-6xl mx-auto"
    >
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#1E2D4A]">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <History className="w-4 h-4" />
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              Inspection Audit History
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Verified local session logs of all concrete surface classifications.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {history.length > 0 && (
            <button
              id="btn-open-clear-modal"
              onClick={() => setShowClearConfirm(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-xs font-medium text-rose-300 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear History</span>
            </button>
          )}

          <button
            onClick={onBackToOverview}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#111C2F] hover:bg-[#172338] border border-[#1E2D4A] text-xs font-medium text-slate-300 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Dashboard</span>
          </button>
        </div>
      </div>

      {/* Storage Architecture Callout Banner */}
      <div className="p-3.5 rounded-xl bg-[#0F172A] border border-[#1E2D4A] flex items-start gap-3 text-xs text-slate-300">
        <Database className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
        <div className="space-y-0.5">
          <span className="font-semibold text-white">Browser-Local Storage Disclaimer:</span>
          <p className="text-slate-400 text-[11px] leading-relaxed">
            Inspection logs are captured in local browser storage (<code className="text-cyan-300 font-mono">localStorage</code>) to maintain zero server data retention and support rapid evaluation. Records persist across page reloads on this machine but are not sent to an external central database.
          </p>
        </div>
      </div>

      {/* Telemetry Summary Stats (When records exist) */}
      {history.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          <div className="infra-card p-4 space-y-1">
            <div className="text-xs text-slate-400 font-mono">Total Audited</div>
            <div className="text-2xl font-bold text-white font-mono">{totalCount}</div>
            <div className="text-[10px] text-slate-500">Local Session Records</div>
          </div>
          <div className="infra-card p-4 space-y-1">
            <div className="text-xs text-slate-400 font-mono">Cracked Detections</div>
            <div className="text-2xl font-bold text-rose-400 font-mono">{crackedCount}</div>
            <div className="text-[10px] text-rose-400/80">Surface Defects</div>
          </div>
          <div className="infra-card p-4 space-y-1">
            <div className="text-xs text-slate-400 font-mono">Intact Surfaces</div>
            <div className="text-2xl font-bold text-emerald-400 font-mono">{intactCount}</div>
            <div className="text-[10px] text-emerald-400/80">Sound Substrates</div>
          </div>
          <div className="infra-card p-4 space-y-1">
            <div className="text-xs text-slate-400 font-mono">Avg. Latency</div>
            <div className="text-2xl font-bold text-cyan-400 font-mono">{avgLatency} ms</div>
            <div className="text-[10px] text-slate-500">Inference Response</div>
          </div>
        </div>
      )}

      {/* Filter and Search Bar */}
      {history.length > 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-xl bg-[#0F172A] border border-[#1E2D4A]">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setFilterType('all')}
              className={`px-3 py-1 rounded-lg text-xs font-mono font-medium transition-colors ${
                filterType === 'all'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              All ({totalCount})
            </button>
            <button
              onClick={() => setFilterType('cracked')}
              className={`px-3 py-1 rounded-lg text-xs font-mono font-medium transition-colors ${
                filterType === 'cracked'
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Cracked ({crackedCount})
            </button>
            <button
              onClick={() => setFilterType('uncracked')}
              className={`px-3 py-1 rounded-lg text-xs font-mono font-medium transition-colors ${
                filterType === 'uncracked'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Intact ({intactCount})
            </button>
          </div>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Search filename or model..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full sm:w-64 pl-8 pr-3 py-1.5 rounded-lg bg-[#0A0F1D] border border-[#1E2D4A] text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500/50"
            />
          </div>
        </div>
      )}

      {/* History Items or Empty State */}
      {history.length === 0 ? (
        <div className="infra-card p-12 text-center max-w-lg mx-auto my-8 space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 mx-auto">
            <History className="w-6 h-6" />
          </div>
          <h3 className="text-base font-semibold text-white">No Inspection Logs Yet</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Run an inference analysis in the AI Inspection Workstation or Model Comparison page to generate verifiable audit logs.
          </p>
          <div className="pt-3">
            <button
              onClick={onNavigateInspection || onBackToOverview}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/30 text-xs font-medium text-cyan-300 transition-colors shadow-sm"
            >
              <span>Go to AI Inspection</span>
            </button>
          </div>
        </div>
      ) : filteredHistory.length === 0 ? (
        <div className="infra-card p-8 text-center text-slate-400 text-xs font-mono">
          No records matching the filter criteria.
        </div>
      ) : (
        <div className="space-y-3">
          {filteredHistory.map((record) => {
            const isCracked = record.isCracked;
            const confFormatted = typeof record.confidence === 'number'
              ? `${(record.confidence * 100).toFixed(1)}%`
              : record.confidence || '100.0%';

            return (
              <div
                key={record.id}
                data-testid={`history-record-${record.id}`}
                className="infra-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-cyan-500/30 transition-all"
              >
                {/* Thumbnail & File Details */}
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-12 h-12 rounded-xl bg-[#070B14] border border-slate-700/60 overflow-hidden shrink-0 flex items-center justify-center">
                    <InspectionThumbnail
                      src={record.thumbnail}
                      isCracked={isCracked}
                      alt={record.filename}
                    />
                  </div>

                  <div className="min-w-0">
                    <div className="text-sm font-mono font-semibold text-white truncate">
                      {record.filename}
                    </div>
                    <div className="text-xs text-slate-400 flex items-center gap-2 mt-0.5 font-mono">
                      <span className="text-cyan-300 font-medium">{record.modelName}</span>
                      <span>•</span>
                      <span>{new Date(record.timestamp).toLocaleString()}</span>
                    </div>
                  </div>
                </div>

                {/* Status Badges & Metrics */}
                <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0 border-t sm:border-t-0 border-[#1E2D4A] pt-2 sm:pt-0">
                  <div className="text-right font-mono">
                    <div className="text-[10px] text-slate-400 uppercase">Confidence</div>
                    <div className="text-sm font-bold text-white">{confFormatted}</div>
                  </div>

                  <div className="text-right font-mono hidden sm:block">
                    <div className="text-[10px] text-slate-400 uppercase">Latency</div>
                    <div className="text-xs font-semibold text-cyan-300">
                      {record.latencyMs ? `${parseFloat(record.latencyMs).toFixed(1)} ms` : '—'}
                    </div>
                  </div>

                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold border ${
                      isCracked
                        ? 'bg-rose-500/15 border-rose-500/30 text-rose-300'
                        : 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                    }`}
                  >
                    {isCracked ? 'Cracked' : 'Uncracked'}
                  </span>

                  <button
                    onClick={() => removeRecord(record.id)}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                    title="Delete record"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Confirmation Modal for Clearing History */}
      <AnimatePresence>
        {showClearConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="infra-card p-6 max-w-md w-full space-y-4 border-rose-500/40 shadow-[0_0_30px_rgba(239,68,68,0.2)]"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Clear Inspection History?</h3>
                  <p className="text-xs text-slate-400">Irreversible Action</p>
                </div>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">
                Are you sure you want to delete all <strong className="text-white">{history.length}</strong> inspection records from your local browser storage? This cannot be undone.
              </p>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  onClick={() => setShowClearConfirm(false)}
                  className="px-4 py-2 rounded-lg bg-[#111C2F] hover:bg-[#172338] border border-[#1E2D4A] text-xs font-medium text-slate-300 hover:text-white transition-colors"
                >
                  Cancel
                </button>
                <button
                  id="btn-confirm-clear-history"
                  onClick={() => {
                    clearHistory();
                    setShowClearConfirm(false);
                  }}
                  className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-xs font-bold text-white transition-colors shadow-sm"
                >
                  Yes, Clear All
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
