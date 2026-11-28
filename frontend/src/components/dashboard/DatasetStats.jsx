import React from 'react';
import { Database, Package, Layers, GitFork } from 'lucide-react';

export default function DatasetStats() {
  const stats = [
    {
      id: 'original',
      value: '40,000',
      label: 'Total Images',
      sublabel: '(Original Dataset)',
      icon: Database,
      iconColor: 'text-cyan-400',
      iconBg: 'bg-cyan-500/10 border-cyan-500/30'
    },
    {
      id: 'subset',
      value: '4,000',
      label: 'Training Subset',
      sublabel: '(Initial)',
      icon: Package,
      iconColor: 'text-blue-400',
      iconBg: 'bg-blue-500/10 border-blue-500/30'
    },
    {
      id: 'clean',
      value: '3,978',
      label: 'After Deduplication',
      sublabel: '(Clean)',
      icon: Layers,
      iconColor: 'text-teal-400',
      iconBg: 'bg-teal-500/10 border-teal-500/30'
    },
    {
      id: 'classes',
      value: '2',
      label: 'Classes',
      sublabel: '(Cracked / Uncracked)',
      icon: GitFork,
      iconColor: 'text-purple-400',
      iconBg: 'bg-purple-500/10 border-purple-500/30'
    }
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
      {stats.map((item) => {
        const Icon = item.icon;
        return (
          <div
            key={item.id}
            className="infra-card p-4 sm:p-5 flex items-center gap-3.5 group hover:border-cyan-500/40 transition-all"
          >
            {/* Round icon badge */}
            <div
              className={`w-11 h-11 shrink-0 rounded-xl flex items-center justify-center border ${item.iconBg} transition-transform group-hover:scale-105`}
            >
              <Icon className={`w-5 h-5 ${item.iconColor}`} />
            </div>

            {/* Stat counts */}
            <div className="min-w-0">
              <div className="text-xl sm:text-2xl font-bold text-white tracking-tight leading-tight">
                {item.value}
              </div>
              <div className="text-xs font-medium text-slate-300 truncate">
                {item.label}
              </div>
              <div className="text-[11px] text-slate-400 truncate">
                {item.sublabel}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
