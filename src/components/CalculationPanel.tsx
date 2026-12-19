import React from 'react';

export interface CalculationStepBlock {
  title: string;
  formula: string;
  variables: string[];
  unitConversion: string;
  substitution: string;
  intermediate: string;
  finalResult: string;
  warning?: string;
}

interface CalculationPanelProps {
  heading: string;
  description: string;
  blocks: CalculationStepBlock[];
  hasData: boolean;
}

export const CalculationPanel: React.FC<CalculationPanelProps> = ({
  heading,
  description,
  blocks,
  hasData,
}) => {
  return (
    <div className="space-y-5">
      <div>
        <h3 className="text-lg font-semibold text-slate-900">{heading}</h3>
        <p className="text-xs text-slate-600 mt-0.5">{description}</p>
      </div>

      {!hasData ? (
        <div className="p-5 rounded-lg border border-amber-200 bg-amber-50 text-sm text-amber-900">
          Record at least one valid trial in the simulation or Observation Table to compute step-by-step analytical results.
        </div>
      ) : (
        <div className="space-y-4">
          {blocks.map((b, idx) => (
            <div key={idx} className="border border-slate-200 rounded-lg p-5 bg-white space-y-3">
              <h4 className="text-sm font-semibold text-slate-900">{b.title}</h4>

              {b.warning && (
                <div className="p-3 rounded bg-rose-50 border border-rose-200 text-xs text-rose-900">
                  {b.warning}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded bg-slate-50 border border-slate-200">
                  <div className="font-semibold text-slate-700 mb-1">1. Governing Formula</div>
                  <div className="font-mono text-sm font-semibold text-slate-900">{b.formula}</div>
                </div>

                <div className="p-3 rounded bg-slate-50 border border-slate-200">
                  <div className="font-semibold text-slate-700 mb-1">2. Variable Definitions & Units</div>
                  <ul className="space-y-0.5 text-slate-700">
                    {b.variables.map((v, i) => (
                      <li key={i} className="font-mono">{v}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="p-3 rounded bg-slate-50 border border-slate-200 text-xs space-y-1.5">
                <div>
                  <span className="font-semibold text-slate-700">3. Unit Conversion Basis: </span>
                  <span className="text-slate-700">{b.unitConversion}</span>
                </div>
                <div>
                  <span className="font-semibold text-slate-700">4. Numerical Substitution: </span>
                  <span className="font-mono text-slate-900">{b.substitution}</span>
                </div>
                <div>
                  <span className="font-semibold text-slate-700">5. Intermediate Step: </span>
                  <span className="font-mono text-slate-800">{b.intermediate}</span>
                </div>
              </div>

              <div className="p-3.5 rounded-md bg-teal-50/70 border border-teal-200 flex items-center justify-between">
                <span className="text-xs font-semibold text-teal-900">Final Calculated Value</span>
                <span className="text-base font-mono tabular-nums font-bold text-teal-900">
                  {b.finalResult}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
