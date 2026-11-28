import React from 'react';
import { Menu, Cpu, Activity, RefreshCw } from 'lucide-react';

export default function TopNav({ activeTab, onOpenMobileMenu, health, onRefreshHealth }) {
  const isOnline = health?.status === 'healthy';
  const modelsReady = health?.models_ready === true;

  // Title formatting based on active navigation tab
  const pageTitles = {
    dashboard: 'AI Concrete Crack Inspection',
    inspection: 'AI Concrete Crack Inspection',
    overview: 'AI Concrete Crack Inspection',
    comparison: 'Dual-Model Architecture Comparison',
    analytics: 'Evaluation & Performance Analytics',
    history: 'Inspection History & Logs',
    about: 'About InfraScan Architecture'
  };

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between h-16 px-4 md:px-6 bg-[#070B14]/85 backdrop-blur-md border-b border-[#1E2D4A]/80">
      {/* Left: Mobile hamburger & Page Title */}
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenMobileMenu}
          className="p-2 -ml-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 lg:hidden"
          aria-label="Open Navigation Menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <span className="text-base md:text-lg font-semibold text-white tracking-tight">
          {pageTitles[activeTab] || 'InfraScan Intelligence'}
        </span>
      </div>

      {/* Right: Live System Status Badges */}
      <div className="flex items-center gap-2.5 sm:gap-3.5">
        {/* Refresh button */}
        <button
          onClick={onRefreshHealth}
          title="Refresh Backend Status"
          className="p-1.5 rounded-md text-slate-400 hover:text-cyan-400 hover:bg-[#111C2F] transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5" />
        </button>

        {/* Backend Online Status Pill */}
        <div
          className={`flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
            isOnline
              ? 'bg-[#0E2A22]/90 border-emerald-500/30 text-emerald-300 shadow-[0_0_10px_rgba(16,185,129,0.15)]'
              : 'bg-[#2A1215]/90 border-rose-500/30 text-rose-300'
          }`}
        >
          <span className="relative flex w-2 h-2">
            {isOnline && (
              <span className="absolute inline-flex w-full h-full rounded-full bg-emerald-400 opacity-75 animate-ping" />
            )}
            <span
              className={`relative inline-flex w-2 h-2 rounded-full ${
                isOnline ? 'bg-emerald-400' : 'bg-rose-400'
              }`}
            />
          </span>
          <span className="hidden sm:inline">
            {isOnline ? 'Backend Online' : 'Backend Offline'}
          </span>
          <span className="sm:hidden">{isOnline ? 'Online' : 'Offline'}</span>
        </div>

        {/* Models Ready Indicator Pill */}
        <div
          className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
            modelsReady
              ? 'bg-[#0C2D3D]/90 border-cyan-500/30 text-cyan-300 shadow-[0_0_10px_rgba(6,182,212,0.15)]'
              : 'bg-[#1C2433] border-slate-700 text-slate-400'
          }`}
        >
          <Cpu className="w-3.5 h-3.5 text-cyan-400" />
          <span className="hidden sm:inline">
            {modelsReady ? 'Models Ready' : 'Models Standby'}
          </span>
          <span className="sm:hidden">{modelsReady ? 'Ready' : 'Standby'}</span>
        </div>
      </div>
    </header>
  );
}
