import React from 'react';
import { INDICATORS, IndicatorType } from '../chemistry/indicators';

interface IndicatorPanelProps {
  availableIndicators: IndicatorType[];
  selectedIndicator: IndicatorType;
  onSelectIndicator?: (ind: IndicatorType) => void;
  dropsAdded: number;
  onAddDrop: () => void;
  onResetDrops: () => void;
  allowSelection?: boolean;
}

export const IndicatorPanel: React.FC<IndicatorPanelProps> = ({
  availableIndicators,
  selectedIndicator,
  onSelectIndicator,
  dropsAdded,
  onAddDrop,
  onResetDrops,
  allowSelection = true,
}) => {
  const info = INDICATORS[selectedIndicator];

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h4 className="text-sm font-semibold text-slate-900">Indicator Configuration</h4>
        <span className="text-xs font-mono tabular-nums text-slate-600">
          {dropsAdded} {dropsAdded === 1 ? 'drop' : 'drops'} added
        </span>
      </div>

      {allowSelection && availableIndicators.length > 1 && onSelectIndicator && (
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-md">
          {availableIndicators.map((indId) => {
            const item = INDICATORS[indId];
            const active = selectedIndicator === indId;
            return (
              <button
                key={indId}
                type="button"
                onClick={() => onSelectIndicator(indId)}
                className={`flex-1 px-2.5 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                  active ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.name}
              </button>
            );
          })}
        </div>
      )}

      <div className="text-xs text-slate-600 space-y-1 bg-slate-50 rounded-md p-2.5 border border-slate-100">
        <div className="font-medium text-slate-900">{info.name} ({info.transitionRange})</div>
        <div>Initial state: {info.acidColorLabel}</div>
        <div>Endpoint state: {info.baseColorLabel}</div>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onAddDrop}
          disabled={dropsAdded >= 6}
          className="flex-1 px-3 py-2 bg-teal-600 hover:bg-teal-700 disabled:bg-slate-200 disabled:text-slate-400 text-white text-xs font-medium rounded-md transition-colors whitespace-nowrap"
        >
          Add Indicator Drop (+1)
        </button>
        {dropsAdded > 0 && (
          <button
            type="button"
            onClick={onResetDrops}
            className="px-3 py-2 border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-medium rounded-md transition-colors whitespace-nowrap"
          >
            Clear
          </button>
        )}
      </div>
    </div>
  );
};
