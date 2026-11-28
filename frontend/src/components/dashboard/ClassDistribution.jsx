import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

const DATA = [
  { name: 'Positive (Cracked)', value: 20000, color: '#06B6D4' },
  { name: 'Negative (Uncracked)', value: 20000, color: '#6366F1' },
];

export default function ClassDistribution() {
  return (
    <div className="infra-card p-5 flex flex-col justify-between h-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-semibold text-white tracking-wide">
          Dataset Class Distribution (Original)
        </h3>
        <span className="text-[11px] text-slate-400 font-mono">1:1 Balanced</span>
      </div>

      {/* Donut Chart & Legend Row */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 py-2">
        {/* Donut Chart with Center Text */}
        <div className="relative w-44 h-44 shrink-0 flex items-center justify-center">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={DATA}
                cx="50%"
                cy="50%"
                innerRadius={52}
                outerRadius={72}
                paddingAngle={4}
                dataKey="value"
                stroke="#0A0F1D"
                strokeWidth={2}
              >
                {DATA.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0];
                    return (
                      <div className="bg-[#0A0F1D] border border-[#1E2D4A] px-3 py-1.5 rounded-lg shadow-xl text-xs">
                        <span className="font-semibold text-white">{data.name}: </span>
                        <span className="text-cyan-300 font-mono">{data.value.toLocaleString()} images (50%)</span>
                      </div>
                    );
                  }
                  return null;
                }}
              />
            </PieChart>
          </ResponsiveContainer>

          {/* Center Callout */}
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-lg font-bold text-white tracking-tight leading-none">
              40,000
            </span>
            <span className="text-[10px] text-slate-400 uppercase tracking-wider mt-0.5">
              Images
            </span>
          </div>
        </div>

        {/* Legend */}
        <div className="flex flex-col gap-3 sm:pr-4 w-full sm:w-auto">
          {DATA.map((item) => (
            <div key={item.name} className="flex items-center justify-between sm:justify-start gap-3">
              <div className="flex items-center gap-2">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: item.color }}
                />
                <span className="text-xs text-slate-300">
                  {item.name}
                </span>
              </div>
              <span className="text-xs font-mono font-medium text-white sm:ml-4">
                {item.value.toLocaleString()} <span className="text-slate-400">(50%)</span>
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
