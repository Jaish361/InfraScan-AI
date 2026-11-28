import React from 'react';
import { ArrowUpRight, ShieldCheck } from 'lucide-react';

export default function WelcomeBanner({ onStartInspection }) {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#111C2F] via-[#12223D] to-[#0D1D36] border border-[#1E2D4A] p-6 md:p-8 shadow-[0_10px_30px_rgba(0,0,0,0.4)]">
      {/* Decorative background glows */}
      <div className="absolute top-0 right-1/4 w-72 h-72 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-10 w-80 h-80 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        {/* Left Column: Heading & Subtitle */}
        <div className="max-w-xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 mb-3 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-300 text-xs font-medium">
            <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
            <span>Industrial Structural Health Monitoring</span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight leading-tight">
            Welcome to InfraScan Intelligence
          </h2>

          <p className="mt-2 text-sm sm:text-base text-slate-300 leading-relaxed">
            AI-powered concrete crack classification for infrastructure inspection.
            Accelerating safety audits across bridges, tunnels, and civil structures with deep learning.
          </p>
        </div>

        {/* Right Column: Architectural Bridge Visual */}
        <div className="relative w-full md:w-80 h-36 md:h-40 rounded-xl overflow-hidden bg-gradient-to-br from-[#0F243E] to-[#0A1628] border border-cyan-500/20 flex items-center justify-center p-2 shadow-inner group">
          {/* Subtle bridge suspension SVG artwork */}
          <svg
            viewBox="0 0 340 160"
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <linearGradient id="bridgeSky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0B1A30" />
                <stop offset="100%" stopColor="#08101E" />
              </linearGradient>
              <linearGradient id="cableTeal" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#06B6D4" stopOpacity="0.8" />
                <stop offset="100%" stopColor="#14B8A6" stopOpacity="0.4" />
              </linearGradient>
            </defs>

            {/* Background Sky */}
            <rect width="340" height="160" fill="url(#bridgeSky)" />

            {/* Distant water reflections */}
            <path d="M0 130 Q85 125 170 130 T340 130 L340 160 L0 160 Z" fill="#0A1828" opacity="0.6" />
            <path d="M0 142 H340" stroke="#06B6D4" strokeWidth="0.5" strokeOpacity="0.2" />

            {/* Roadway Deck */}
            <line x1="0" y1="120" x2="340" y2="120" stroke="#334155" strokeWidth="6" />
            <line x1="0" y1="118" x2="340" y2="118" stroke="#38BDF8" strokeWidth="1.5" strokeOpacity="0.7" />

            {/* Main Pylon Towers */}
            <polygon points="100,20 108,20 115,120 93,120" fill="#1E293B" stroke="#06B6D4" strokeWidth="1" />
            <polygon points="230,20 238,20 245,120 223,120" fill="#1E293B" stroke="#06B6D4" strokeWidth="1" />
            <rect x="98" y="55" width="12" height="4" fill="#06B6D4" />
            <rect x="228" y="55" width="12" height="4" fill="#06B6D4" />

            {/* Main Suspension Cables */}
            <path d="M0 70 Q50 115 104 22 Q170 105 234 22 Q290 115 340 70" fill="none" stroke="url(#cableTeal)" strokeWidth="2.5" />

            {/* Vertical Hanger Cables */}
            {[25, 45, 65, 85, 125, 145, 165, 185, 205, 255, 275, 295, 315].map((x) => (
              <line
                key={x}
                x1={x}
                y1={120}
                x2={x}
                y2={
                  x < 104
                    ? 70 + Math.pow((x - 20) / 45, 2) * 20
                    : x <= 234
                    ? 22 + Math.sin(((x - 104) / 130) * Math.PI) * 75
                    : 22 + Math.pow((x - 234) / 55, 2) * 25
                }
                stroke="#06B6D4"
                strokeWidth="0.8"
                strokeOpacity="0.45"
              />
            ))}

            {/* Scanning radar line overlay */}
            <line x1="170" y1="0" x2="170" y2="160" stroke="#22D3EE" strokeWidth="1" strokeOpacity="0.6" strokeDasharray="3 3" />
            <circle cx="170" cy="85" r="2.5" fill="#22D3EE" />
          </svg>

          {/* Badge overlay on bridge */}
          <div className="absolute bottom-2.5 left-3 flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#0A0F1D]/80 backdrop-blur-sm border border-cyan-500/30 text-[10px] text-cyan-300 font-mono">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
            Active AI Inspection Grid
          </div>
        </div>
      </div>
    </div>
  );
}
