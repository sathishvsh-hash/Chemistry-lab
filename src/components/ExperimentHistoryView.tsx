import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { EXPERIMENTS_CONTENT } from '../data/experimentsContent';
import { ExperimentHistoryEntry, ExperimentId, NavRoute } from '../types/experimentTypes';

interface ExperimentHistoryViewProps {
  history: Record<ExperimentId, ExperimentHistoryEntry>;
  trialCounts: Record<ExperimentId, number>;
  onNavigate: (route: NavRoute) => void;
}

export const ExperimentHistoryView: React.FC<ExperimentHistoryViewProps> = ({
  history,
  trialCounts,
  onNavigate,
}) => {
  const ids: ExperimentId[] = ['acidity', 'alkalinity', 'hardness'];

  return (
    <div className="space-y-5">
      <div className="bg-white border border-slate-200 rounded-lg p-5">
        <h2 className="text-xl font-bold text-slate-900">Experiment Activity History</h2>
        <p className="text-xs text-slate-600 mt-1">
          Tracks experiment status, opened/started/completed timestamps, trial counts, and final calculated results stored locally.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {ids.map((id) => {
          const meta = EXPERIMENTS_CONTENT[id];
          const entry = history[id];
          const trials = trialCounts[id];

          return (
            <div
              key={id}
              className="bg-white border border-slate-200 rounded-lg p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="font-mono font-semibold text-teal-700">{meta.number}</span>
                  <span aria-hidden="true">·</span>
                  <span
                    className={
                      entry.status === 'completed'
                        ? 'text-emerald-700 font-semibold'
                        : entry.status === 'in_progress'
                        ? 'text-amber-700 font-semibold'
                        : 'text-slate-600'
                    }
                  >
                    {entry.status === 'completed'
                      ? '● Completed'
                      : entry.status === 'in_progress'
                      ? '▲ In Progress'
                      : 'Not Started'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{trials} trial(s)</span>
                </div>

                <h3 className="text-base font-semibold text-slate-900">{meta.shortTitle}</h3>

                <div className="text-xs text-slate-700">
                  <span className="font-medium text-slate-900">Final Calculated Result: </span>
                  <span className="font-mono">{entry.finalResultSummary}</span>
                </div>

                <div className="flex flex-wrap gap-x-5 gap-y-1 text-[11px] font-mono text-slate-500 pt-1">
                  <span>Opened: {entry.openedAt ? new Date(entry.openedAt).toLocaleString() : '—'}</span>
                  <span>Started: {entry.startedAt ? new Date(entry.startedAt).toLocaleString() : '—'}</span>
                  <span>Completed: {entry.completedAt ? new Date(entry.completedAt).toLocaleString() : '—'}</span>
                  <span>Last Accessed: {entry.lastAccessedAt ? new Date(entry.lastAccessedAt).toLocaleString() : '—'}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onNavigate(id)}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0F2942] hover:bg-slate-800 text-white text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 self-start md:self-center"
              >
                <span>Revisit Experiment</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
