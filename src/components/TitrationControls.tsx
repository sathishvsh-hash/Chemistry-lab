import React from 'react';
import { Play, Pause, RotateCcw, Droplets, RefreshCw, PlusCircle } from 'lucide-react';
import { DeliverySpeed } from '../types/observationTypes';
import { formatFixed } from '../chemistry/units';

interface TitrationControlsProps {
  isRunning: boolean;
  isPaused: boolean;
  hasStarted: boolean;
  onStart: () => void;
  onPause: () => void;
  onContinue: () => void;
  onReset: () => void;
  onSingleDrop: () => void;
  deliverySpeed: DeliverySpeed;
  onChangeSpeed: (speed: DeliverySpeed) => void;
  isSwirling: boolean;
  onToggleSwirl: () => void;
  onRecordReading?: () => void;
  recordButtonLabel?: string;
  disableTitration?: boolean;
  disableReason?: string;
  buretteAtLimit: boolean;
  currentReading: number;
}

export const TitrationControls: React.FC<TitrationControlsProps> = ({
  isRunning,
  isPaused,
  hasStarted,
  onStart,
  onPause,
  onContinue,
  onReset,
  onSingleDrop,
  deliverySpeed,
  onChangeSpeed,
  isSwirling,
  onToggleSwirl,
  onRecordReading,
  recordButtonLabel = 'Record Observation',
  disableTitration = false,
  disableReason,
  buretteAtLimit,
  currentReading,
}) => {
  return (
    <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-semibold text-slate-900">Burette & Flow Controls</h4>
        <span className="text-xs font-mono tabular-nums text-slate-500">
          Max 50.00 mL · Now {formatFixed(currentReading, 2)} mL
        </span>
      </div>

      {disableTitration && disableReason && (
        <div className="p-2.5 rounded-md bg-amber-50 border border-amber-200 text-xs text-amber-900">
          {disableReason}
        </div>
      )}

      {/* Delivery Rate Selector */}
      <div>
        <div className="text-xs font-medium text-slate-600 mb-1.5">Titrant Delivery Rate</div>
        <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-md">
          {(['dropwise', 'slow', 'fast'] as DeliverySpeed[]).map((spd) => (
            <button
              key={spd}
              type="button"
              onClick={() => onChangeSpeed(spd)}
              className={`px-2.5 py-1.5 text-xs font-medium rounded capitalize transition-colors whitespace-nowrap ${
                deliverySpeed === spd
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {spd === 'dropwise' ? 'Dropwise' : spd === 'slow' ? 'Slow' : 'Fast'}
            </button>
          ))}
        </div>
      </div>

      {/* Primary Action Buttons */}
      <div className="grid grid-cols-2 gap-2">
        {!hasStarted ? (
          <button
            type="button"
            onClick={onStart}
            disabled={disableTitration || buretteAtLimit}
            className="flex items-center justify-center gap-1.5 px-3 py-2 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-200 disabled:text-slate-400 text-white text-xs font-medium rounded-md transition-colors whitespace-nowrap"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Start Titration</span>
          </button>
        ) : isRunning && !isPaused ? (
          <button
            type="button"
            onClick={onPause}
            className="flex items-center justify-center gap-1.5 px-3 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-medium rounded-md transition-colors whitespace-nowrap"
          >
            <Pause className="w-3.5 h-3.5" />
            <span>Pause Flow</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onContinue}
            disabled={disableTitration || buretteAtLimit}
            className="flex items-center justify-center gap-1.5 px-3 py-2 bg-teal-600 hover:bg-teal-700 disabled:bg-slate-200 disabled:text-slate-400 text-white text-xs font-medium rounded-md transition-colors whitespace-nowrap"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Continue</span>
          </button>
        )}

        <button
          type="button"
          onClick={onSingleDrop}
          disabled={disableTitration || buretteAtLimit}
          className="flex items-center justify-center gap-1.5 px-3 py-2 border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-50 text-slate-800 text-xs font-medium rounded-md transition-colors whitespace-nowrap"
        >
          <Droplets className="w-3.5 h-3.5 text-sky-600" />
          <span>Add 1 Drop (+0.05 mL)</span>
        </button>

        <button
          type="button"
          onClick={onToggleSwirl}
          className={`flex items-center justify-center gap-1.5 px-3 py-2 border text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
            isSwirling
              ? 'bg-sky-50 border-sky-400 text-sky-900'
              : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
          }`}
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isSwirling ? 'animate-spin' : ''}`} />
          <span>{isSwirling ? 'Swirling Active' : 'Swirl Flask'}</span>
        </button>

        <button
          type="button"
          onClick={onReset}
          className="flex items-center justify-center gap-1.5 px-3 py-2 border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium rounded-md transition-colors whitespace-nowrap"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Burette</span>
        </button>
      </div>

      {onRecordReading && (
        <button
          type="button"
          onClick={onRecordReading}
          disabled={disableTitration}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-teal-600 hover:bg-teal-700 disabled:bg-slate-200 disabled:text-slate-400 text-white text-xs font-semibold rounded-md transition-colors whitespace-nowrap"
        >
          <PlusCircle className="w-4 h-4" />
          <span>{recordButtonLabel}</span>
        </button>
      )}
    </div>
  );
};
