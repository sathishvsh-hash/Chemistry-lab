import React from 'react';
import { EXPERIMENTS_CONTENT } from '../data/experimentsContent';
import {
  ExperimentHistoryEntry,
  ExperimentId,
  NavRoute,
  StudentProfile,
} from '../types/experimentTypes';
import { ExperimentCard } from './ExperimentCard';

interface DashboardProps {
  profile: StudentProfile;
  history: Record<ExperimentId, ExperimentHistoryEntry>;
  trialCounts: Record<ExperimentId, number>;
  onNavigate: (route: NavRoute) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  profile,
  history,
  trialCounts,
  onNavigate,
}) => {
  const expList: ExperimentId[] = ['acidity', 'alkalinity', 'hardness'];
  const completedCount = expList.filter((id) => history[id]?.status === 'completed').length;
  const inProgressCount = expList.filter((id) => history[id]?.status === 'in_progress').length;
  const totalObservations = trialCounts.acidity + trialCounts.alkalinity + trialCounts.hardness;

  const recentActivities = expList
    .map((id) => history[id])
    .filter((h) => Boolean(h?.lastAccessedAt))
    .sort((a, b) => new Date(b.lastAccessedAt).getTime() - new Date(a.lastAccessedAt).getTime());

  return (
    <div className="space-y-6">
      {/* Institutional Hero Overview + Welcome Video */}
      <div className="bg-white border border-slate-200 rounded-lg p-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7">
            <div className="text-xs text-slate-500">
              Agni College of Technology · Department of Science and Humanities · {profile.courseName}
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0F2942] mt-1 text-balance">
              Water Quality &amp; Volumetric Analysis Workstation
            </h2>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              Perform interactive burette titrations, monitor real-time pH and indicator transitions, analyze experimental observations, and compile institutional lab reports directly in your browser.
            </p>

            <div className="flex flex-wrap items-center gap-2 mt-4">
              <button
                type="button"
                onClick={() => onNavigate('reports')}
                className="px-4 py-2 border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-medium rounded-md transition-colors whitespace-nowrap"
              >
                Lab Report Generator
              </button>
              <button
                type="button"
                onClick={() => onNavigate('resources')}
                className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white text-xs font-medium rounded-md transition-colors whitespace-nowrap"
              >
                Formula Sheet &amp; Theory
              </button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-lg border border-slate-200 bg-[#0F2942] shadow-xs">
              <video
                src="/assets/aistudio/Untitled_Scene_12-18_16_51_24_20261218222710_fc3bc78b.mp4"
                controls
                playsInline
                preload="metadata"
                className="w-full aspect-video object-cover block"
                aria-label="Welcome message from Dr. Sathish Vilvanathan, Department of Chemistry"
              />
            </div>
            <div className="mt-2 flex items-center justify-between gap-2 text-[11px] text-slate-500">
              <span className="font-medium text-[#0F2942]">Welcome Message · Dr. Sathish Vilvanathan</span>
              <span className="shrink-0">Dept. of Chemistry</span>
            </div>
          </div>
        </div>

        {/* Summary KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-6 pt-5 border-t border-slate-100">
          <div>
            <div className="text-xs text-slate-500">Total Experiments</div>
            <div className="text-2xl font-mono tabular-nums font-bold text-slate-900 mt-0.5">3</div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Completed Experiments</div>
            <div className="text-2xl font-mono tabular-nums font-bold text-emerald-700 mt-0.5">
              {completedCount}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Experiments in Progress</div>
            <div className="text-2xl font-mono tabular-nums font-bold text-amber-700 mt-0.5">
              {inProgressCount}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Total Observations Recorded</div>
            <div className="text-2xl font-mono tabular-nums font-bold text-teal-700 mt-0.5">
              {totalObservations}
            </div>
          </div>
        </div>
      </div>

      {/* Three Experiment Modules */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">
        {expList.map((id) => (
          <ExperimentCard
            key={id}
            experiment={EXPERIMENTS_CONTENT[id]}
            status={history[id]?.status ?? 'not_started'}
            trialCount={trialCounts[id]}
            onStart={() => onNavigate(id)}
          />
        ))}
      </div>

      {/* Recent Laboratory Activities */}
      <div className="bg-white border border-slate-200 rounded-lg p-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-slate-900">Recent Laboratory Activities</h3>
          <button
            type="button"
            onClick={() => onNavigate('history')}
            className="text-xs font-medium text-teal-700 hover:text-teal-800"
          >
            View Full History
          </button>
        </div>

        {recentActivities.length === 0 ? (
          <p className="text-xs text-slate-500">
            No laboratory sessions recorded yet. Select any experiment above to begin your practical work.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {recentActivities.map((act) => {
              const meta = EXPERIMENTS_CONTENT[act.experimentId];
              return (
                <div
                  key={act.experimentId}
                  className="py-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs"
                >
                  <div>
                    <span className="font-semibold text-slate-900">{meta.number}: {meta.shortTitle}</span>
                    <span className="text-slate-500 ml-2">· {act.finalResultSummary}</span>
                  </div>
                  <div className="flex items-center gap-3 text-slate-500 font-mono tabular-nums shrink-0">
                    <span>{trialCounts[act.experimentId]} trials</span>
                    <span>{new Date(act.lastAccessedAt).toLocaleString()}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
