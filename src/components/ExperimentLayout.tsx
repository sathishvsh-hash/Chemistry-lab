import React from 'react';
import { CheckCircle2, ChevronLeft, ChevronRight } from 'lucide-react';
import { ExperimentMetadata, ExperimentSectionId, ExperimentStatus } from '../types/experimentTypes';

export const EXPERIMENT_SECTIONS: { id: ExperimentSectionId; label: string; shortLabel: string }[] = [
  { id: 'introduction', label: '1. Introduction', shortLabel: 'Intro' },
  { id: 'objectives', label: '2. Objectives', shortLabel: 'Objectives' },
  { id: 'theory', label: '3. Theory', shortLabel: 'Theory' },
  { id: 'reactions', label: '4. Chemical Reactions', shortLabel: 'Reactions' },
  { id: 'apparatus', label: '5. Apparatus', shortLabel: 'Apparatus' },
  { id: 'procedure', label: '6. Experimental Procedure', shortLabel: 'Procedure' },
  { id: 'simulation', label: '7. Virtual Simulation', shortLabel: 'Simulation' },
  { id: 'observations', label: '8. Observation Table', shortLabel: 'Observations' },
  { id: 'calculations', label: '9. Calculations', shortLabel: 'Calculations' },
  { id: 'graphs', label: '10. Graphical Analysis', shortLabel: 'Graphs' },
  { id: 'result', label: '11. Result', shortLabel: 'Result' },
  { id: 'conclusion', label: '12. Conclusion', shortLabel: 'Conclusion' },
  { id: 'viva', label: '13. Viva Voce', shortLabel: 'Viva Voce' },
];

interface ExperimentLayoutProps {
  metadata: ExperimentMetadata;
  activeSection: ExperimentSectionId;
  onSelectSection: (section: ExperimentSectionId) => void;
  visitedSections: ExperimentSectionId[];
  status: ExperimentStatus;
  trialCount: number;
  children: React.ReactNode;
}

export const ExperimentLayout: React.FC<ExperimentLayoutProps> = ({
  metadata,
  activeSection,
  onSelectSection,
  visitedSections,
  status,
  trialCount,
  children,
}) => {
  const currentIdx = EXPERIMENT_SECTIONS.findIndex((s) => s.id === activeSection);
  const progressPercent = Math.round((visitedSections.length / EXPERIMENT_SECTIONS.length) * 100);

  const handlePrev = () => {
    if (currentIdx > 0) onSelectSection(EXPERIMENT_SECTIONS[currentIdx - 1].id);
  };
  const handleNext = () => {
    if (currentIdx < EXPERIMENT_SECTIONS.length - 1) onSelectSection(EXPERIMENT_SECTIONS[currentIdx + 1].id);
  };

  return (
    <div className="space-y-5">
      {/* Experiment Header Strip */}
      <div className="bg-white border border-slate-200 rounded-lg p-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="font-mono font-semibold text-teal-700">{metadata.number}</span>
              <span aria-hidden="true">·</span>
              <span>Est. {metadata.estimatedTime}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{trialCount} trials recorded</span>
              <span aria-hidden="true">·</span>
              <span
                className={
                  status === 'completed'
                    ? 'text-emerald-700 font-medium'
                    : status === 'in_progress'
                    ? 'text-amber-700 font-medium'
                    : 'text-slate-600'
                }
              >
                {status === 'completed'
                  ? '● Completed'
                  : status === 'in_progress'
                  ? '▲ In Progress'
                  : 'Not Started'}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mt-1 text-balance">
              {metadata.fullTitle}
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              <span className="font-semibold text-slate-800">Aim:</span> {metadata.aim}
            </p>
          </div>

          <div className="shrink-0 lg:w-56">
            <div className="flex items-center justify-between text-xs text-slate-600 mb-1.5">
              <span>Workflow Progress</span>
              <span className="font-mono tabular-nums font-semibold text-slate-900">{progressPercent}%</span>
            </div>
            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-teal-600 transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* 13-Step Section Navigation Tabs */}
        <div className="mt-5 pt-4 border-t border-slate-100 flex items-center gap-1.5 overflow-x-auto pb-1">
          {EXPERIMENT_SECTIONS.map((sec) => {
            const isActive = sec.id === activeSection;
            const isVisited = visitedSections.includes(sec.id);
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => onSelectSection(sec.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 border ${
                  isActive
                    ? 'bg-slate-900 text-white border-slate-900'
                    : isVisited
                    ? 'bg-teal-50/60 text-teal-900 border-teal-200 hover:bg-teal-50'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                {isVisited && !isActive && <CheckCircle2 className="w-3 h-3 text-teal-600 shrink-0" />}
                <span>{sec.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Section Content */}
      <div className="bg-white border border-slate-200 rounded-lg p-5 sm:p-6">{children}</div>

      {/* Bottom Step Navigation Bar */}
      <div className="flex items-center justify-between gap-4 pt-1">
        <button
          type="button"
          onClick={handlePrev}
          disabled={currentIdx <= 0}
          className="flex items-center gap-1.5 px-4 py-2 bg-white border border-slate-300 rounded-md text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 transition-colors whitespace-nowrap"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Previous: {currentIdx > 0 ? EXPERIMENT_SECTIONS[currentIdx - 1].shortLabel : 'Start'}</span>
        </button>

        <span className="text-xs font-mono tabular-nums text-slate-500">
          Section {currentIdx + 1} of {EXPERIMENT_SECTIONS.length}
        </span>

        <button
          type="button"
          onClick={handleNext}
          disabled={currentIdx >= EXPERIMENT_SECTIONS.length - 1}
          className="flex items-center gap-1.5 px-4 py-2 bg-teal-600 hover:bg-teal-700 disabled:opacity-40 text-white rounded-md text-xs font-medium transition-colors whitespace-nowrap"
        >
          <span>
            Next: {currentIdx < EXPERIMENT_SECTIONS.length - 1 ? EXPERIMENT_SECTIONS[currentIdx + 1].shortLabel : 'End'}
          </span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
