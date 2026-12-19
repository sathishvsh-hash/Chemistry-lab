import React from 'react';
import { CheckCircle2, FileText } from 'lucide-react';

interface ResultPanelProps {
  mode: 'result' | 'conclusion';
  resultStatement: string;
  secondaryDetails?: string;
  hasValidData: boolean;
  conclusionText: string;
  onChangeConclusion: (text: string) => void;
  isCompleted: boolean;
  onMarkCompleted: () => void;
  onOpenReport: () => void;
}

export const ResultPanel: React.FC<ResultPanelProps> = ({
  mode,
  resultStatement,
  secondaryDetails,
  hasValidData,
  conclusionText,
  onChangeConclusion,
  isCompleted,
  onMarkCompleted,
  onOpenReport,
}) => {
  if (mode === 'result') {
    return (
      <div className="space-y-5">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">Experimental Result</h3>
          <p className="text-xs text-slate-600 mt-0.5">
            Automatically compiled from valid and concordant readings in the observation table.
          </p>
        </div>

        {!hasValidData ? (
          <div className="p-5 rounded-lg border border-amber-200 bg-amber-50 text-sm text-amber-900">
            No valid observation trials have been recorded yet. Complete the virtual titration or add valid readings in the Observation Table to generate the final result.
          </div>
        ) : (
          <div className="p-6 rounded-lg border border-teal-200 bg-teal-50/50 space-y-2">
            <div className="text-xs font-mono text-teal-800 uppercase tracking-wider">Final Result Statement</div>
            <p className="text-lg font-semibold text-slate-900 leading-relaxed">{resultStatement}</p>
            {secondaryDetails && <p className="text-sm text-slate-700">{secondaryDetails}</p>}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">Conclusion & Academic Submission</h3>
          <p className="text-xs text-slate-600 mt-0.5">
            Review or customize your laboratory conclusion before generating the printable academic report.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onMarkCompleted}
            disabled={!hasValidData}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
              isCompleted
                ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                : 'bg-slate-900 text-white hover:bg-slate-800 disabled:bg-slate-200 disabled:text-slate-400'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{isCompleted ? 'Experiment Completed' : 'Mark Experiment Completed'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenReport}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-md text-xs font-medium transition-colors whitespace-nowrap"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Open Lab Report</span>
          </button>
        </div>
      </div>

      <div>
        <label htmlFor="conclusion-editor" className="block text-xs font-medium text-slate-700 mb-1.5">
          Editable Laboratory Conclusion (saved automatically)
        </label>
        <textarea
          id="conclusion-editor"
          rows={5}
          value={conclusionText}
          onChange={(e) => onChangeConclusion(e.target.value)}
          className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-600"
        />
      </div>
    </div>
  );
};
