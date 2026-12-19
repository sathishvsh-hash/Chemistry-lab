import React from 'react';
import { formatFixed } from '../chemistry/units';

interface MeasurementDisplayProps {
  initialReading: number;
  currentReading: number;
  titrantConsumed: number;
  pH: number;
  pHLabel?: string;
  endpointStatusText: string;
  endpointReached: boolean;
  extraMetricLabel?: string;
  extraMetricValue?: string;
}

export const MeasurementDisplay: React.FC<MeasurementDisplayProps> = ({
  initialReading,
  currentReading,
  titrantConsumed,
  pH,
  pHLabel = 'Digital pH Meter',
  endpointStatusText,
  endpointReached,
  extraMetricLabel,
  extraMetricValue,
}) => {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-900 text-white rounded-lg p-3.5 border border-slate-800">
      <div>
        <div className="text-[11px] text-slate-400">Burette Reading</div>
        <div className="text-xl font-mono tabular-nums font-semibold text-white mt-0.5">
          {formatFixed(currentReading, 2)} <span className="text-xs font-normal text-slate-400">mL</span>
        </div>
        <div className="text-[11px] font-mono tabular-nums text-slate-400">
          Initial: {formatFixed(initialReading, 2)} mL
        </div>
      </div>

      <div>
        <div className="text-[11px] text-slate-400">Titrant Consumed</div>
        <div className="text-xl font-mono tabular-nums font-semibold text-teal-300 mt-0.5">
          {formatFixed(titrantConsumed, 2)} <span className="text-xs font-normal text-slate-400">mL</span>
        </div>
        <div className="text-[11px] text-slate-400">Net ΔV dispensed</div>
      </div>

      <div>
        <div className="text-[11px] text-slate-400">{pHLabel}</div>
        <div className="text-xl font-mono tabular-nums font-semibold text-sky-300 mt-0.5">
          {formatFixed(pH, 2)}
        </div>
        <div className="text-[11px] text-slate-400">
          {extraMetricLabel ? `${extraMetricLabel}: ${extraMetricValue}` : 'Temperature: 25.0 °C'}
        </div>
      </div>

      <div>
        <div className="text-[11px] text-slate-400">Endpoint Monitor</div>
        <div
          className={`text-sm font-semibold mt-1 ${
            endpointReached ? 'text-emerald-300' : 'text-amber-300'
          }`}
        >
          {endpointReached ? '● Endpoint Reached' : '▲ Titration Active'}
        </div>
        <div className="text-[11px] text-slate-300 mt-0.5 leading-snug">{endpointStatusText}</div>
      </div>
    </div>
  );
};
