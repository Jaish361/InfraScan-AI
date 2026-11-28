import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Settings,
  X,
  Server,
  Cpu,
  Trash2,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Sliders,
  Database
} from 'lucide-react';
import { getSystemHealth } from '../../services/api';
import { useInspectionHistory } from '../../hooks/useInspectionHistory';

export default function SettingsModal({ isOpen, onClose }) {
  const [testingPing, setTestingPing] = useState(false);
  const [pingResult, setPingResult] = useState(null);
  const { history, clearHistory } = useInspectionHistory();
  const [clearedSuccess, setClearedSuccess] = useState(false);

  if (!isOpen) return null;

  const handlePing = async () => {
    setTestingPing(true);
    setPingResult(null);
    try {
      const data = await getSystemHealth();
      setPingResult({
        ok: data?.status === 'healthy',
        message: data?.status === 'healthy' ? 'FastAPI 0.115 backend online • Models loaded' : 'Backend unavailable'
      });
    } catch (e) {
      setPingResult({ ok: false, message: e.message || 'Connection failed' });
    } finally {
      setTestingPing(false);
    }
  };

  const handleClearHistory = () => {
    clearHistory();
    setClearedSuccess(true);
    setTimeout(() => setClearedSuccess(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.96 }}
        className="infra-card p-6 max-w-lg w-full space-y-5 border-cyan-500/30 shadow-[0_0_35px_rgba(0,240,255,0.15)] bg-[#0B1220]"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#1E2D4A] pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <Settings className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white tracking-wide">
                System & Inspection Settings
              </h3>
              <p className="text-[11px] text-slate-400 font-mono">
                InfraScan Configuration Diagnostics
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Backend Diagnostics */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-mono text-slate-300">
            <span className="flex items-center gap-1.5 font-semibold">
              <Server className="w-3.5 h-3.5 text-cyan-400" />
              <span>Inference Backend (FastAPI)</span>
            </span>
            <span className="text-slate-400">http://127.0.0.1:8000</span>
          </div>

          <div className="p-3 rounded-xl bg-[#070B14] border border-[#1E2D4A] flex items-center justify-between gap-3 text-xs">
            <div className="text-slate-400 font-mono text-[11px]">
              {pingResult ? (
                <span className={pingResult.ok ? 'text-emerald-400' : 'text-rose-400'}>
                  {pingResult.message}
                </span>
              ) : (
                <span>Endpoint: <code className="text-cyan-300">/api/predict</code></span>
              )}
            </div>

            <button
              onClick={handlePing}
              disabled={testingPing}
              className="px-3 py-1 rounded-lg bg-[#111C2F] hover:bg-[#172338] border border-[#1E2D4A] text-xs font-mono text-cyan-300 hover:text-white flex items-center gap-1.5 transition-colors shrink-0"
            >
              <RefreshCw className={`w-3 h-3 ${testingPing ? 'animate-spin' : ''}`} />
              <span>{testingPing ? 'Pinging...' : 'Ping Test'}</span>
            </button>
          </div>
        </div>

        {/* Loaded Model Weights Info */}
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-mono font-semibold text-slate-300">
            <Cpu className="w-3.5 h-3.5 text-cyan-400" />
            <span>Active Model Weights</span>
          </div>

          <div className="space-y-2 text-[11px] font-mono">
            <div className="p-2.5 rounded-lg bg-[#070B14] border border-[#1E2D4A] flex items-center justify-between">
              <span className="text-slate-300 font-medium">Custom CNN:</span>
              <span className="text-slate-400">models/infrascan_baseline_cnn.keras</span>
            </div>
            <div className="p-2.5 rounded-lg bg-[#070B14] border border-[#1E2D4A] flex items-center justify-between">
              <span className="text-slate-300 font-medium">YOLO11n-cls:</span>
              <span className="text-slate-400">runs/classify/.../weights/best.pt</span>
            </div>
          </div>
        </div>

        {/* Local History Management */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-mono text-slate-300">
            <span className="flex items-center gap-1.5 font-semibold">
              <Database className="w-3.5 h-3.5 text-cyan-400" />
              <span>Inspection Session Storage</span>
            </span>
            <span className="text-slate-400">{history.length} records in cache</span>
          </div>

          <div className="p-3 rounded-xl bg-[#070B14] border border-[#1E2D4A] flex items-center justify-between">
            <span className="text-[11px] text-slate-400 font-mono">
              {clearedSuccess ? 'Cache cleared successfully!' : 'Local browser storage (localStorage)'}
            </span>
            {history.length > 0 && (
              <button
                onClick={handleClearHistory}
                className="px-2.5 py-1 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-xs font-mono text-rose-300 flex items-center gap-1 transition-colors"
              >
                <Trash2 className="w-3 h-3" />
                <span>Clear Cache</span>
              </button>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="pt-2 border-t border-[#1E2D4A] flex items-center justify-between text-[11px] text-slate-400 font-mono">
          <span>InfraScan v1.0.0</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold font-sans text-xs transition-colors shadow-sm"
          >
            Close Settings
          </button>
        </div>
      </motion.div>
    </div>
  );
}
