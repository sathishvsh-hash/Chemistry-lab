import React from 'react';
import { formatFixed } from '../chemistry/units';

interface VirtualFlaskProps {
  sampleVolumeMl: number;
  titrantAddedMl: number;
  solutionColor: string;
  colorLabel: string;
  isSwirling: boolean;
  onToggleSwirl: () => void;
  recentSplash?: boolean;
}

export const VirtualFlask: React.FC<VirtualFlaskProps> = ({
  sampleVolumeMl,
  titrantAddedMl,
  solutionColor,
  colorLabel,
  isSwirling,
  onToggleSwirl,
  recentSplash = false,
}) => {
  const totalVol = sampleVolumeMl + titrantAddedMl;
  // Flask internal liquid height from bottom y=148 up to shoulder y=86
  // Map 10mL..100mL cleanly into fill height 22px..54px
  const fillFraction = Math.min(1, Math.max(0.18, totalVol / 95));
  const liquidTopY = 148 - fillFraction * 54;
  // Compute trapezoidal width at liquidTopY along conical wall:
  // Neck bottom (y=60): x=65..95 (half-width=15). Base (y=148): x=24..136 (half-width=56).
  const t = (liquidTopY - 60) / (148 - 60);
  const halfWidth = 15 + t * (56 - 15);
  const leftX = 80 - halfWidth;
  const rightX = 80 + halfWidth;

  return (
    <div className="flex flex-col items-center select-none">
      <div
        onClick={onToggleSwirl}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onToggleSwirl();
          }
        }}
        className={`relative cursor-pointer ${isSwirling ? 'animate-swirl' : ''}`}
        title="Click conical flask to toggle swirling"
      >
        <svg viewBox="0 0 160 175" className="w-44 h-44" aria-label="Virtual Conical Flask">
          <defs>
            <clipPath id="flaskInteriorClip">
              <path d="M66 24 L94 24 L94 60 L135 144 C138 150 133 156 125 156 L35 156 C27 156 22 150 25 144 L66 60 Z" />
            </clipPath>
          </defs>

          {/* White Porcelain Titration Tile Base */}
          <rect x="14" y="156" width="132" height="12" rx="2" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />

          {/* Liquid Body inside Clipped Conical Flask */}
          <g clipPath="url(#flaskInteriorClip)">
            <g className={isSwirling ? 'animate-liquid-wave' : ''}>
              <path
                d={`M ${leftX - 8} ${liquidTopY} L ${rightX + 8} ${liquidTopY} L 145 160 L 15 160 Z`}
                fill={solutionColor}
                style={{ transition: 'fill 300ms ease, d 250ms ease' }}
              />
              <ellipse
                cx="80"
                cy={liquidTopY}
                rx={halfWidth + 2}
                ry="4"
                fill={solutionColor}
                stroke="#0F2942"
                strokeOpacity="0.22"
                strokeWidth="1"
              />
            </g>
            {recentSplash && (
              <circle cx="80" cy={liquidTopY + 4} r="5" fill="#FFFFFF" fillOpacity="0.45" />
            )}
          </g>

          {/* Borosilicate Glass Flask Outline */}
          <path
            d="M65 22 L95 22 L95 60 L136 144 C139 151 134 157 125 157 L35 157 C26 157 21 151 24 144 L65 60 Z"
            fill="none"
            stroke="#0F2942"
            strokeWidth="2.2"
          />
          {/* Flask Lip */}
          <rect x="61" y="17" width="38" height="6" rx="2.5" fill="#F1F5F9" stroke="#0F2942" strokeWidth="1.8" />
          {/* Subtle Glass Reflection Highlight */}
          <path d="M52 104 L40 134" stroke="#FFFFFF" strokeOpacity="0.65" strokeWidth="3" strokeLinecap="round" />
          {/* Capacity Etching */}
          <text x="80" y="138" textAnchor="middle" fontSize="9" fontFamily="IBM Plex Mono, monospace" fill="#334155" fillOpacity="0.7">
            250 mL
          </text>
        </svg>
      </div>

      <div className="mt-1 text-center max-w-[230px]">
        <div className="text-xs font-medium text-slate-900">{colorLabel}</div>
        <div className="text-[11px] font-mono tabular-nums text-slate-500 mt-0.5">
          Flask Volume: {formatFixed(totalVol, 2)} mL ({formatFixed(sampleVolumeMl, 0)} + {formatFixed(titrantAddedMl, 2)} mL)
        </div>
      </div>
    </div>
  );
};
