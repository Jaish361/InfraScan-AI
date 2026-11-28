import React from 'react';
import {
  LayoutDashboard,
  ScanLine,
  Clock,
  Settings,
  X,
  Server,
  Zap,
  ShieldCheck
} from 'lucide-react';
import Logo from '../common/Logo';
import { useInspectionHistory } from '../../hooks/useInspectionHistory';

export default function Sidebar({
  activeTab,
  onSelectTab,
  onNewInspection,
  onOpenSettings,
  isOpen,
  onClose,
  backendOnline = true
}) {
  const { history } = useInspectionHistory();

  const handleNavClick = (tabId) => {
    if (tabId === 'new-inspection') {
      if (onNewInspection) onNewInspection();
      onSelectTab('dashboard');
    } else {
      onSelectTab(tabId);
    }
    if (onClose) onClose();
  };

  const navItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
      badge: null,
      description: 'AI Inspection Workspace'
    },
    {
      id: 'new-inspection',
      label: 'New Inspection',
      icon: ScanLine,
      badge: 'Action',
      description: 'Reset Surface Workflow'
    },
    {
      id: 'history',
      label: 'History',
      icon: Clock,
      badge: history.length > 0 ? history.length : null,
      description: 'Audit Session Logs'
    },
    {
      id: 'settings',
      label: 'Settings',
      icon: Settings,
      badge: null,
      description: 'System Diagnostics'
    }
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/80 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Modern, Compact Sidebar */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 flex flex-col w-64 bg-[#070B14] border-r border-[#1E2D4A] transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="flex items-center justify-between h-16 px-5 border-b border-[#1E2D4A]/70 bg-[#090E1A]">
          <Logo />
          {/* Close button for mobile */}
          <button
            onClick={onClose}
            className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 lg:hidden"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 px-3 py-4 space-y-1.5 overflow-y-auto">
          <div className="px-3 pb-2 text-[10px] font-mono font-semibold uppercase tracking-wider text-slate-400">
            Inspection System
          </div>

          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            const isAction = item.id === 'new-inspection' || item.id === 'settings';

            return (
              <button
                key={item.id}
                data-nav-id={item.id}
                onClick={() => {
                  if (item.id === 'settings') {
                    if (onOpenSettings) onOpenSettings();
                    if (onClose) onClose();
                  } else {
                    handleNavClick(item.id);
                  }
                }}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-all duration-150 cursor-pointer group ${
                  isActive
                    ? 'bg-gradient-to-r from-[#0C2F4D] to-[#0A2238] text-cyan-300 border border-cyan-400/50 shadow-[0_0_15px_rgba(0,240,255,0.2)]'
                    : 'text-slate-400 hover:text-white hover:bg-[#0E1726] border border-transparent'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon
                    className={`w-4 h-4 transition-colors ${
                      isActive
                        ? 'text-cyan-400'
                        : 'text-slate-400 group-hover:text-cyan-300'
                    }`}
                  />
                  <span>{item.label}</span>
                </div>

                {item.badge !== null && item.badge !== undefined && (
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-bold ${
                      item.badge === 'Action'
                        ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30'
                        : 'bg-slate-800 text-slate-300 border border-slate-700'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom System Telemetry Card */}
        <div className="p-3 border-t border-[#1E2D4A]/70 bg-[#090E1A]">
          <div className="p-3 rounded-xl bg-[#070B14] border border-[#1E2D4A] space-y-2">
            <div className="flex items-center justify-between text-[11px] font-mono">
              <span className="text-slate-400 flex items-center gap-1.5">
                <Server className="w-3 h-3 text-cyan-400" />
                <span>FastAPI Node</span>
              </span>
              <span className="text-emerald-400 flex items-center gap-1 font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span>ONLINE</span>
              </span>
            </div>

            <div className="text-[10px] text-slate-400 font-mono flex items-center justify-between">
              <span>Dual ML Inference</span>
              <span className="text-cyan-400">CNN + YOLO</span>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
