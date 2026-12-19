import React from 'react';
import { Download, ArrowUpRight } from 'lucide-react';
import { formatFixed } from '../chemistry/units';
import { exportAcidityCsv, exportAlkalinityCsv, exportHardnessCsv } from '../services/csvExport';
import { NavRoute } from '../types/experimentTypes';
import { AcidityTrial, AlkalinityTrial, HardnessTrial } from '../types/observationTypes';

interface ObservationRecordsViewProps {
  acidityTrials: AcidityTrial[];
  alkalinityTrials: AlkalinityTrial[];
  hardnessTrials: HardnessTrial[];
  onNavigate: (route: NavRoute) => void;
}

export const ObservationRecordsView: React.FC<ObservationRecordsViewProps> = ({
  acidityTrials,
  alkalinityTrials,
  hardnessTrials,
  onNavigate,
}) => {
  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-lg p-5">
        <h2 className="text-xl font-bold text-slate-900">Consolidated Observation Records</h2>
        <p className="text-xs text-slate-600 mt-1">
          Independent observation tables persisted locally in your browser for all three Engineering Chemistry experiments.
        </p>
      </div>

      {/* Experiment 01 Table */}
      <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Experiment 01 – Acidity of Water</h3>
            <p className="text-xs text-slate-500">{acidityTrials.length} recorded trial(s)</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => exportAcidityCsv(acidityTrials)}
              disabled={acidityTrials.length === 0}
              className="flex items-center gap-1.5 px-3 py-1.5 border border-slate-300 rounded text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('acidity')}
              className="flex items-center gap-1 px-3 py-1.5 bg-slate-900 text-white rounded text-xs font-medium hover:bg-slate-800 whitespace-nowrap"
            >
              <span>Open Experiment</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {acidityTrials.length === 0 ? (
          <p className="text-xs text-slate-500 py-3">No trials recorded for Experiment 01.</p>
        ) : (
          <div className="overflow-x-auto border border-slate-200 rounded">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-3 py-2">Trial</th>
                  <th className="px-3 py-2 text-right">Initial (mL)</th>
                  <th className="px-3 py-2 text-right">Final (mL)</th>
                  <th className="px-3 py-2 text-right">Consumed (mL)</th>
                  <th className="px-3 py-2 text-right">Sample (mL)</th>
                  <th className="px-3 py-2 text-right">Normality</th>
                  <th className="px-3 py-2 text-right">Acidity (mg/L)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                {acidityTrials.map((t) => (
                  <tr key={t.id}>
                    <td className="px-3 py-2 font-semibold">{t.trialNumber}</td>
                    <td className="px-3 py-2 text-right">{formatFixed(t.initialBurette)}</td>
                    <td className="px-3 py-2 text-right">{formatFixed(t.finalBurette)}</td>
                    <td className="px-3 py-2 text-right">{formatFixed(t.volumeConsumed)}</td>
                    <td className="px-3 py-2 text-right">{formatFixed(t.sampleVolume, 1)}</td>
                    <td className="px-3 py-2 text-right">{formatFixed(t.normality, 4)}</td>
                    <td className="px-3 py-2 text-right font-semibold text-teal-800">{formatFixed(t.acidityMgL)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Experiment 02 Table */}
      <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Experiment 02 – Alkalinity of Water</h3>
            <p className="text-xs text-slate-500">{alkalinityTrials.length} recorded trial(s)</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => exportAlkalinityCsv(alkalinityTrials)}
              disabled={alkalinityTrials.length === 0}
              className="flex items-center gap-1.5 px-3 py-1.5 border border-slate-300 rounded text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('alkalinity')}
              className="flex items-center gap-1 px-3 py-1.5 bg-slate-900 text-white rounded text-xs font-medium hover:bg-slate-800 whitespace-nowrap"
            >
              <span>Open Experiment</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {alkalinityTrials.length === 0 ? (
          <p className="text-xs text-slate-500 py-3">No trials recorded for Experiment 02.</p>
        ) : (
          <div className="overflow-x-auto border border-slate-200 rounded">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-3 py-2">Trial</th>
                  <th className="px-3 py-2 text-right">Sample (mL)</th>
                  <th className="px-3 py-2 text-right">VP (mL)</th>
                  <th className="px-3 py-2 text-right">VT (mL)</th>
                  <th className="px-3 py-2 text-right">P Alk (mg/L)</th>
                  <th className="px-3 py-2 text-right">Total Alk (mg/L)</th>
                  <th className="px-3 py-2 text-right">OH- / CO3 2- / HCO3-</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                {alkalinityTrials.map((t) => (
                  <tr key={t.id}>
                    <td className="px-3 py-2 font-semibold">{t.trialNumber}</td>
                    <td className="px-3 py-2 text-right">{formatFixed(t.sampleVolume, 1)}</td>
                    <td className="px-3 py-2 text-right">{formatFixed(t.pVolume)}</td>
                    <td className="px-3 py-2 text-right">{formatFixed(t.tVolume)}</td>
                    <td className="px-3 py-2 text-right">{formatFixed(t.pAlkalinityMgL)}</td>
                    <td className="px-3 py-2 text-right font-semibold text-teal-800">{formatFixed(t.tAlkalinityMgL)}</td>
                    <td className="px-3 py-2 text-right">
                      {formatFixed(t.ohAlkalinityMgL, 0)} / {formatFixed(t.co3AlkalinityMgL, 0)} / {formatFixed(t.hco3AlkalinityMgL, 0)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Experiment 03 Table */}
      <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Experiment 03 – Hardness of Water (EDTA)</h3>
            <p className="text-xs text-slate-500">{hardnessTrials.length} recorded trial(s)</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => exportHardnessCsv(hardnessTrials)}
              disabled={hardnessTrials.length === 0}
              className="flex items-center gap-1.5 px-3 py-1.5 border border-slate-300 rounded text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('hardness')}
              className="flex items-center gap-1 px-3 py-1.5 bg-slate-900 text-white rounded text-xs font-medium hover:bg-slate-800 whitespace-nowrap"
            >
              <span>Open Experiment</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {hardnessTrials.length === 0 ? (
          <p className="text-xs text-slate-500 py-3">No trials recorded for Experiment 03.</p>
        ) : (
          <div className="overflow-x-auto border border-slate-200 rounded">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-3 py-2">Trial</th>
                  <th className="px-3 py-2 text-right">Sample (mL)</th>
                  <th className="px-3 py-2 text-right">Initial (mL)</th>
                  <th className="px-3 py-2 text-right">Final (mL)</th>
                  <th className="px-3 py-2 text-right">EDTA (mL)</th>
                  <th className="px-3 py-2 text-right">Molarity (M)</th>
                  <th className="px-3 py-2 text-right">Hardness (mg/L)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                {hardnessTrials.map((t) => (
                  <tr key={t.id}>
                    <td className="px-3 py-2 font-semibold">{t.trialNumber}</td>
                    <td className="px-3 py-2 text-right">{formatFixed(t.sampleVolume, 1)}</td>
                    <td className="px-3 py-2 text-right">{formatFixed(t.initialBurette)}</td>
                    <td className="px-3 py-2 text-right">{formatFixed(t.finalBurette)}</td>
                    <td className="px-3 py-2 text-right">{formatFixed(t.edtaConsumed)}</td>
                    <td className="px-3 py-2 text-right">{formatFixed(t.edtaMolarity, 4)}</td>
                    <td className="px-3 py-2 text-right font-semibold text-teal-800">{formatFixed(t.totalHardnessMgL)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
