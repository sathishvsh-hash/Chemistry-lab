import React from 'react';
import { formatFixed } from '../chemistry/units';

interface VirtualBuretteProps {
  currentReadingMl: number; // 0.00 to 50.00
  titrantLabel: string;
  titrantColor?: string;
  stopcockOpen: boolean;
  onToggleStopcock: () => void;
  isDropping: boolean;
}

export const VirtualBurette: React.FC<VirtualBuretteProps> = ({
  currentReadingMl,
  titrantLabel,
  titrantColor = 'rgba(14, 165, 233, 0.28)',
  stopcockOpen,
  onToggleStopcock,
  isDropping,
}) => {
  // Burette graduated zone: y = 36 (0.00 mL) to y = 276 (50.00 mL) -> 240px total span
  const topY = 36;
  const spanPx = 240;
  const clampedReading = Math.min(50, Math.max(0, currentReadingMl));
  const meniscusY = topY + (clampedReading / 50) * spanPx;
  const liquidHeight = Math.max(0, topY + spanPx + 14 - meniscusY);

  return (
    <div className="flex flex-col items-center select-none">
      <div className="flex items-center justify-between w-full max-w-[240px] mb-2">
        <span className="text-xs font-medium text-slate-600 truncate">{titrantLabel}</span>
        <span className="text-xs font-mono tabular-nums font-semibold text-slate-900">
          {formatFixed(clampedReading, 2)} mL
        </span>
      </div>

      <div className="relative flex items-start justify-center gap-3">
        {/* Main Burette + Retort Stand SVG */}
        <svg viewBox="0 0 180 355" className="w-44 h-[330px]" aria-label="Virtual 50 mL Burette">
          <defs>
            <linearGradient id="glassShine" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.7" />
              <stop offset="25%" stopColor="#e0f2fe" stopOpacity="0.2" />
              <stop offset="85%" stopColor="#bae6fd" stopOpacity="0.15" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0.55" />
            </linearGradient>
          </defs>

          {/* Retort Stand Rod & Clamp */}
          <rect x="26" y="14" width="8" height="334" rx="2" fill="#475569" />
          <rect x="10" y="340" width="60" height="10" rx="2" fill="#1E293B" />
          <rect x="34" y="114" width="54" height="7" rx="2" fill="#64748B" />
          <rect x="86" y="108" width="22" height="19" rx="3" fill="#334155" />

          {/* Burette Top Rim */}
          <path d="M88 22 L106 22 L104 32 L90 32 Z" fill="#F1F5F9" stroke="#0F2942" strokeWidth="1.5" />

          {/* Burette Glass Body */}
          <rect
            x="90"
            y="32"
            width="14"
            height="258"
            fill="url(#glassShine)"
            stroke="#0F2942"
            strokeWidth="1.6"
          />

          {/* Liquid Column */}
          {liquidHeight > 0 && (
            <rect x="91" y={meniscusY} width="12" height={liquidHeight} fill={titrantColor} />
          )}

          {/* Concave Meniscus Curve */}
          <path
            d={`M 91 ${meniscusY} Q 97 ${meniscusY + 3.2} 103 ${meniscusY}`}
            fill="none"
            stroke="#0284C7"
            strokeWidth="1.6"
          />

          {/* Graduated Scale Markings 0 to 50 mL */}
          {Array.from({ length: 51 }).map((_, ml) => {
            const y = topY + (ml / 50) * spanPx;
            const isMajor = ml % 10 === 0;
            const isMedium = ml % 5 === 0;
            const tickWidth = isMajor ? 8 : isMedium ? 5.5 : 3;
            return (
              <g key={ml}>
                <line
                  x1="90"
                  y1={y}
                  x2={90 + tickWidth}
                  y2={y}
                  stroke="#0F2942"
                  strokeWidth={isMajor ? '1.1' : '0.7'}
                />
                {isMajor && (
                  <text
                    x="108"
                    y={y + 3}
                    fontSize="8.5"
                    fontFamily="IBM Plex Mono, monospace"
                    fill="#334155"
                  >
                    {ml}
                  </text>
                )}
              </g>
            );
          })}

          {/* Tapered Tip above Stopcock */}
          <rect x="92" y="290" width="10" height="12" fill={titrantColor} stroke="#0F2942" strokeWidth="1.4" />

          {/* Interactive Stopcock Assembly */}
          <g
            onClick={onToggleStopcock}
            className="cursor-pointer"
            role="button"
            tabIndex={0}
            aria-label={stopcockOpen ? 'Close burette stopcock' : 'Open burette stopcock'}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onToggleStopcock();
              }
            }}
          >
            <rect x="87" y="302" width="20" height="11" rx="2" fill="#F8FAFC" stroke="#0F2942" strokeWidth="1.5" />
            {/* Stopcock Handle: Horizontal = Closed, Vertical = Open */}
            <g
              style={{
                transform: stopcockOpen ? 'rotate(90deg)' : 'rotate(0deg)',
                transformOrigin: '97px 307.5px',
                transition: 'transform 160ms cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            >
              <rect
                x="78"
                y="304.5"
                width="38"
                height="6"
                rx="2.5"
                fill={stopcockOpen ? '#0D9488' : '#0F2942'}
              />
              <circle cx="97" cy="307.5" r="4" fill="#FFFFFF" stroke="#0F2942" strokeWidth="1.4" />
            </g>
            <title>Click to {stopcockOpen ? 'close' : 'open'} stopcock</title>
          </g>

          {/* Burette Delivery Nozzle */}
          <path d="M93 313 L101 313 L98.5 338 L95.5 338 Z" fill="#E0F2FE" stroke="#0F2942" strokeWidth="1.3" />

          {/* Falling Droplet Animation */}
          {isDropping && clampedReading < 50 && (
            <g className="animate-droplet">
              <path
                d="M97 339 C99.5 343 100.5 346 97 349 C93.5 346 94.5 343 97 339 Z"
                fill="#0EA5E9"
                stroke="#0369A1"
                strokeWidth="0.6"
              />
            </g>
          )}
        </svg>

        {/* Meniscus Magnifier Loupe */}
        <div className="hidden sm:flex flex-col items-center bg-white border border-slate-200 rounded-md p-2 w-24 mt-6">
          <span className="text-[10px] font-medium text-slate-500 mb-1">Meniscus View</span>
          <div className="relative w-16 h-16 rounded-full border-2 border-slate-300 bg-sky-50/40 overflow-hidden flex items-center justify-center">
            <div className="w-full h-1/2 self-end bg-sky-200/55 border-t-2 border-sky-600 relative">
              <div className="absolute -top-1 left-2 right-2 h-1.5 rounded-b-full border-b-2 border-sky-700 bg-white/40" />
            </div>
            <div className="absolute inset-x-0 top-1/2 border-t border-dashed border-teal-700/70" />
          </div>
          <span className="mt-1.5 text-xs font-mono tabular-nums font-semibold text-slate-900">
            {formatFixed(clampedReading, 2)}
          </span>
        </div>
      </div>

      <button
        type="button"
        onClick={onToggleStopcock}
        className={`mt-1 px-3 py-1.5 rounded text-xs font-medium border transition-colors whitespace-nowrap ${
          stopcockOpen
            ? 'bg-teal-600 text-white border-teal-700 hover:bg-teal-700'
            : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-50'
        }`}
      >
        Stopcock: {stopcockOpen ? 'Open (Flowing)' : 'Closed'}
      </button>
    </div>
  );
};
