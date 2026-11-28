import React from 'react';

export default function Logo({ size = 'default', showSubtitle = true }) {
  const iconSize = size === 'small' ? 'w-7 h-7' : 'w-8 h-8';
  const titleSize = size === 'small' ? 'text-base' : 'text-lg';

  return (
    <div className="flex items-center gap-2.5 select-none">
      {/* Precision Structural Aperture Brand Icon */}
      <div className={`${iconSize} relative flex items-center justify-center rounded-lg bg-gradient-to-br from-[#0F2238] to-[#081220] border border-cyan-500/40 p-1.5 shadow-[0_0_15px_rgba(0,240,255,0.25)] group-hover:border-cyan-400 transition-colors`}>
        <svg viewBox="0 0 24 24" fill="none" className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          {/* Outer diamond / structural truss */}
          <path d="M12 2L22 12L12 22L2 12L12 2Z" stroke="#38BDF8" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
          {/* Inner scanner reticle */}
          <circle cx="12" cy="12" r="3.5" stroke="#00F0FF" strokeWidth="1.5" />
          <path d="M12 7V9" stroke="#00F0FF" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M12 15V17" stroke="#00F0FF" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M7 12H9" stroke="#00F0FF" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M15 12H17" stroke="#00F0FF" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </div>

      <div className="flex flex-col">
        <span className={`font-extrabold tracking-tight text-white ${titleSize} leading-tight`}>
          Infra<span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-sky-400 to-blue-500">Scan</span>
        </span>
        {showSubtitle && (
          <span className="text-[9px] font-mono font-medium tracking-[0.2em] uppercase text-cyan-400 -mt-0.5">
            Surface AI
          </span>
        )}
      </div>
    </div>
  );
}
