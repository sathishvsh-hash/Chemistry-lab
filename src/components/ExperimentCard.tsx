import React from 'react';
import { ArrowRight } from 'lucide-react';
import { ExperimentMetadata, ExperimentStatus } from '../types/experimentTypes';
import { ApparatusSvg } from './ApparatusViewer';

interface ExperimentCardProps {
  experiment: ExperimentMetadata;
  status: ExperimentStatus;
  trialCount: number;
  onStart: () => void;
}

export const ExperimentCard: React.FC<ExperimentCardProps> = ({
  experiment,
  status,
  trialCount,
  onStart,
}) => {
  const equipmentIds =
    experiment.id === 'acidity'
      ? ['burette', 'pipette', 'conical_flask', 'indicator_bottle']
      : experiment.id === 'alkalinity'
      ? ['burette', 'conical_flask', 'phenolphthalein', 'methyl_orange']
      : ['burette', 'pipette', 'conical_flask', 'edta_bottle', 'ebt_bottle'];

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-5 flex flex-col justify-between">
      <div>
        {/* Quiet 1-line unboxed metadata */}
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
          <span className="font-mono font-semibold text-teal-700">
            {experiment.number} · {experiment.estimatedTime}
          </span>
          <span
            className={
              status === 'completed'
                ? 'text-emerald-700 font-medium'
                : status === 'in_progress'
                ? 'text-amber-700 font-medium'
                : 'text-slate-500'
            }
          >
            {status === 'completed'
              ? '● Completed'
              : status === 'in_progress'
              ? '▲ In Progress'
              : 'Not Started'}
          </span>
        </div>

        <h3 className="text-lg font-bold text-slate-900 mt-2 leading-snug">
          {experiment.id === 'acidity'
            ? 'Determination of Acidity of Water'
            : experiment.id === 'alkalinity'
            ? 'Determination of Alkalinity of Water'
            : 'Determination of Total Hardness of Water by EDTA Method'}
        </h3>

        <p className="text-sm text-slate-600 mt-2 leading-relaxed">{experiment.description}</p>

        {/* Equipment Illustration Strip */}
        <div className="mt-4 p-3 rounded-md bg-slate-50 border border-slate-100 flex items-center justify-around gap-2">
          {equipmentIds.map((eqId) => (
            <ApparatusSvg key={eqId} id={eqId} className="w-11 h-14" />
          ))}
        </div>

        {/* Learning Objectives Preview */}
        <div className="mt-4">
          <div className="text-xs font-semibold text-slate-800 mb-1.5">Key Learning Objectives</div>
          <ul className="space-y-1 text-xs text-slate-600">
            {experiment.objectives.slice(0, 3).map((obj, i) => (
              <li key={i} className="flex items-start gap-1.5">
                <span className="text-teal-700 font-mono">•</span>
                <span>{obj}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
        <span className="text-xs font-mono tabular-nums text-slate-500">
          {trialCount} {trialCount === 1 ? 'trial' : 'trials'} recorded
        </span>

        <button
          type="button"
          onClick={onStart}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0F2942] hover:bg-slate-800 text-white text-xs font-medium rounded-md transition-colors whitespace-nowrap"
        >
          <span>{status === 'not_started' ? 'Start Experiment' : 'Continue Lab'}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
