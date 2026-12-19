import React, { useState } from 'react';
import { Printer, Download } from 'lucide-react';
import { EXPERIMENTS_CONTENT } from '../data/experimentsContent';
import { interpretPTAlkalinity } from '../chemistry/alkalinityCalculations';
import { classifyWaterHardness } from '../chemistry/hardnessCalculations';
import { formatFixed, roundTo } from '../chemistry/units';
import { exportAcidityCsv, exportAlkalinityCsv, exportHardnessCsv } from '../services/csvExport';
import { triggerReportPrint } from '../services/reportService';
import { ExperimentId, StudentProfile } from '../types/experimentTypes';
import { AcidityTrial, AlkalinityTrial, HardnessTrial } from '../types/observationTypes';
import { ScientificBarGraph } from './GraphPanel';

interface ReportGeneratorProps {
  profile: StudentProfile;
  onUpdateProfile: (next: StudentProfile) => void;
  acidityTrials: AcidityTrial[];
  alkalinityTrials: AlkalinityTrial[];
  hardnessTrials: HardnessTrial[];
  conclusions: Record<ExperimentId, string>;
  onChangeConclusion: (id: ExperimentId, text: string) => void;
}

export const ReportGenerator: React.FC<ReportGeneratorProps> = ({
  profile,
  onUpdateProfile,
  acidityTrials,
  alkalinityTrials,
  hardnessTrials,
  conclusions,
  onChangeConclusion,
}) => {
  const [selectedExp, setSelectedExp] = useState<ExperimentId>('acidity');
  const [reportDate, setReportDate] = useState<string>(new Date().toISOString().slice(0, 10));

  const meta = EXPERIMENTS_CONTENT[selectedExp];

  const handleExportCurrentCsv = () => {
    if (selectedExp === 'acidity') exportAcidityCsv(acidityTrials);
    else if (selectedExp === 'alkalinity') exportAlkalinityCsv(alkalinityTrials);
    else exportHardnessCsv(hardnessTrials);
  };

  // Compute summary metrics from actual recorded trials
  const acidityMean =
    acidityTrials.length > 0
      ? roundTo(acidityTrials.reduce((s, t) => s + t.acidityMgL, 0) / acidityTrials.length, 2)
      : null;

  const validAlk = alkalinityTrials.filter((t) => t.isValid);
  const alkMeanP =
    validAlk.length > 0 ? roundTo(validAlk.reduce((s, t) => s + t.pAlkalinityMgL, 0) / validAlk.length, 2) : null;
  const alkMeanT =
    validAlk.length > 0 ? roundTo(validAlk.reduce((s, t) => s + t.tAlkalinityMgL, 0) / validAlk.length, 2) : null;
  const alkBreakdown = alkMeanP !== null && alkMeanT !== null ? interpretPTAlkalinity(alkMeanP, alkMeanT) : null;

  const hardnessMean =
    hardnessTrials.length > 0
      ? roundTo(hardnessTrials.reduce((s, t) => s + t.totalHardnessMgL, 0) / hardnessTrials.length, 2)
      : null;

  const currentTrialsCount =
    selectedExp === 'acidity'
      ? acidityTrials.length
      : selectedExp === 'alkalinity'
      ? alkalinityTrials.length
      : hardnessTrials.length;

  return (
    <div className="space-y-5">
      {/* Control Toolbar (hidden on print) */}
      <div className="no-print bg-white border border-slate-200 rounded-lg p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Academic Laboratory Report Generator</h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Compiles your recorded experimental readings into a formal Agni College of Technology lab record. Use Print / Save as PDF (browser print dialog) to export.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleExportCurrentCsv}
              disabled={currentTrialsCount === 0}
              className="flex items-center gap-1.5 px-3.5 py-2 border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-40 text-xs font-medium text-slate-800 rounded-md whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Observations CSV</span>
            </button>

            <button
              type="button"
              onClick={triggerReportPrint}
              className="flex items-center gap-1.5 px-4 py-2 bg-[#0F2942] hover:bg-slate-800 text-white text-xs font-medium rounded-md whitespace-nowrap"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / Save as PDF (Browser Print)</span>
            </button>
          </div>
        </div>

        {/* Experiment Selector + Student Details Editor */}
        <div className="pt-4 border-t border-slate-100 grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
          <div className="md:col-span-2">
            <label className="block font-medium text-slate-700 mb-1">Select Experiment for Report</label>
            <select
              value={selectedExp}
              onChange={(e) => setSelectedExp(e.target.value as ExperimentId)}
              className="w-full rounded border border-slate-300 px-2.5 py-1.5 bg-white text-slate-900"
            >
              <option value="acidity">Experiment 01 – Acidity of Water</option>
              <option value="alkalinity">Experiment 02 – Alkalinity of Water</option>
              <option value="hardness">Experiment 03 – Hardness of Water (EDTA)</option>
            </select>
          </div>

          <div>
            <label className="block font-medium text-slate-700 mb-1">Student Name</label>
            <input
              type="text"
              value={profile.name}
              onChange={(e) => onUpdateProfile({ ...profile, name: e.target.value })}
              className="w-full rounded border border-slate-300 px-2.5 py-1.5"
            />
          </div>

          <div>
            <label className="block font-medium text-slate-700 mb-1">Register Number</label>
            <input
              type="text"
              value={profile.registerNumber}
              onChange={(e) => onUpdateProfile({ ...profile, registerNumber: e.target.value })}
              className="w-full rounded border border-slate-300 px-2.5 py-1.5 font-mono"
            />
          </div>

          <div>
            <label className="block font-medium text-slate-700 mb-1">Department</label>
            <input
              type="text"
              value={profile.department}
              onChange={(e) => onUpdateProfile({ ...profile, department: e.target.value })}
              className="w-full rounded border border-slate-300 px-2.5 py-1.5"
            />
          </div>

          <div>
            <label className="block font-medium text-slate-700 mb-1">Year / Semester</label>
            <div className="flex gap-1.5">
              <input
                type="text"
                value={profile.year}
                onChange={(e) => onUpdateProfile({ ...profile, year: e.target.value })}
                className="w-1/2 rounded border border-slate-300 px-2 py-1.5"
              />
              <input
                type="text"
                value={profile.semester}
                onChange={(e) => onUpdateProfile({ ...profile, semester: e.target.value })}
                className="w-1/2 rounded border border-slate-300 px-2 py-1.5"
              />
            </div>
          </div>

          <div>
            <label className="block font-medium text-slate-700 mb-1">Course Name</label>
            <input
              type="text"
              value={profile.courseName}
              onChange={(e) => onUpdateProfile({ ...profile, courseName: e.target.value })}
              className="w-full rounded border border-slate-300 px-2.5 py-1.5"
            />
          </div>

          <div>
            <label className="block font-medium text-slate-700 mb-1">Experiment Date</label>
            <input
              type="date"
              value={reportDate}
              onChange={(e) => setReportDate(e.target.value)}
              className="w-full rounded border border-slate-300 px-2.5 py-1.5 font-mono"
            />
          </div>
        </div>
      </div>

      {/* Printable Institutional Lab Record Sheet */}
      <div className="print-only-full bg-white border border-slate-300 rounded-lg p-8 space-y-6 text-slate-900">
        {/* Institutional Letterhead */}
        <div className="text-center border-b-2 border-[#0F2942] pb-4">
          <div className="text-lg font-bold text-[#0F2942] uppercase tracking-wide">
            Agni College of Technology, Chennai
          </div>
          <div className="text-xs font-semibold text-slate-700 mt-0.5">
            Department of Science and Humanities · Engineering Chemistry Laboratory
          </div>
          <div className="text-xs text-slate-500 mt-0.5">Academic Year {profile.academicYear}</div>
        </div>

        {/* Student Metadata Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs bg-slate-50 border border-slate-200 rounded p-3.5">
          <div>
            <span className="text-slate-500">Student Name:</span>{' '}
            <strong className="text-slate-900">{profile.name}</strong>
          </div>
          <div>
            <span className="text-slate-500">Register No.:</span>{' '}
            <strong className="font-mono text-slate-900">{profile.registerNumber}</strong>
          </div>
          <div>
            <span className="text-slate-500">Date:</span>{' '}
            <strong className="font-mono text-slate-900">{reportDate}</strong>
          </div>
          <div>
            <span className="text-slate-500">Department:</span>{' '}
            <strong className="text-slate-900">{profile.department}</strong>
          </div>
          <div>
            <span className="text-slate-500">Year / Sem:</span>{' '}
            <strong className="text-slate-900">
              {profile.year} / {profile.semester}
            </strong>
          </div>
          <div>
            <span className="text-slate-500">Course:</span>{' '}
            <strong className="text-slate-900">{profile.courseName}</strong>
          </div>
        </div>

        {/* 1. Title & 2. Aim */}
        <div className="space-y-2">
          <div className="text-xs font-mono font-semibold text-teal-800">{meta.number}</div>
          <h3 className="text-xl font-bold text-[#0F2942]">{meta.fullTitle}</h3>
          <p className="text-sm">
            <strong>Aim:</strong> {meta.aim}
          </p>
        </div>

        {/* 3. Objectives */}
        <div className="page-break-inside-avoid space-y-1.5">
          <h4 className="text-sm font-bold text-[#0F2942] border-b border-slate-200 pb-1">Objectives</h4>
          <ul className="list-disc pl-5 text-xs space-y-1 text-slate-800">
            {meta.objectives.map((o, i) => (
              <li key={i}>{o}</li>
            ))}
          </ul>
        </div>

        {/* 4. Theory */}
        <div className="page-break-inside-avoid space-y-2">
          <h4 className="text-sm font-bold text-[#0F2942] border-b border-slate-200 pb-1">Theory</h4>
          {meta.theorySections.map((t, i) => (
            <div key={i} className="text-xs leading-relaxed">
              <strong>{t.heading}:</strong> {t.body}
            </div>
          ))}
        </div>

        {/* 5. Chemical Equations */}
        <div className="page-break-inside-avoid space-y-2">
          <h4 className="text-sm font-bold text-[#0F2942] border-b border-slate-200 pb-1">
            Chemical Equations
          </h4>
          {meta.reactions.map((r, i) => (
            <div key={i} className="text-xs bg-slate-50 border border-slate-200 rounded p-2.5">
              <div className="font-semibold text-slate-800">{r.title}</div>
              <div className="font-mono font-semibold text-slate-900 mt-1">{r.equation}</div>
            </div>
          ))}
        </div>

        {/* 6. Apparatus */}
        <div className="page-break-inside-avoid space-y-1.5">
          <h4 className="text-sm font-bold text-[#0F2942] border-b border-slate-200 pb-1">
            Apparatus &amp; Reagents Required
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-xs">
            {meta.apparatus.map((a) => (
              <div key={a.id}>
                • <strong>{a.name}</strong> ({a.capacityOrSpec})
              </div>
            ))}
          </div>
        </div>

        {/* 7. Procedure */}
        <div className="page-break-inside-avoid space-y-1.5">
          <h4 className="text-sm font-bold text-[#0F2942] border-b border-slate-200 pb-1">Procedure</h4>
          <ol className="list-decimal pl-5 text-xs space-y-1 text-slate-800">
            {meta.procedure.map((p, i) => (
              <li key={i}>{p}</li>
            ))}
          </ol>
        </div>

        {/* 8. Observation Table */}
        <div className="page-break-inside-avoid space-y-2">
          <h4 className="text-sm font-bold text-[#0F2942] border-b border-slate-200 pb-1">
            Observation Table
          </h4>

          {currentTrialsCount === 0 ? (
            <div className="p-3 bg-amber-50 border border-amber-200 rounded text-xs text-amber-900">
              No trials recorded yet for {meta.shortTitle}. Complete at least one trial in the virtual laboratory to populate actual values here.
            </div>
          ) : selectedExp === 'acidity' ? (
            <table className="w-full text-left text-xs border border-slate-300">
              <thead className="bg-slate-100">
                <tr>
                  <th className="p-2 border border-slate-300">Trial</th>
                  <th className="p-2 border border-slate-300 text-right">Initial (mL)</th>
                  <th className="p-2 border border-slate-300 text-right">Final (mL)</th>
                  <th className="p-2 border border-slate-300 text-right">Consumed (mL)</th>
                  <th className="p-2 border border-slate-300 text-right">Vs (mL)</th>
                  <th className="p-2 border border-slate-300 text-right">N (eq/L)</th>
                  <th className="p-2 border border-slate-300 text-right">Acidity (mg/L)</th>
                </tr>
              </thead>
              <tbody className="font-mono tabular-nums">
                {acidityTrials.map((t) => (
                  <tr key={t.id}>
                    <td className="p-2 border border-slate-300">{t.trialNumber}</td>
                    <td className="p-2 border border-slate-300 text-right">{formatFixed(t.initialBurette)}</td>
                    <td className="p-2 border border-slate-300 text-right">{formatFixed(t.finalBurette)}</td>
                    <td className="p-2 border border-slate-300 text-right">{formatFixed(t.volumeConsumed)}</td>
                    <td className="p-2 border border-slate-300 text-right">{formatFixed(t.sampleVolume, 1)}</td>
                    <td className="p-2 border border-slate-300 text-right">{formatFixed(t.normality, 4)}</td>
                    <td className="p-2 border border-slate-300 text-right font-semibold">{formatFixed(t.acidityMgL)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : selectedExp === 'alkalinity' ? (
            <table className="w-full text-left text-xs border border-slate-300">
              <thead className="bg-slate-100">
                <tr>
                  <th className="p-2 border border-slate-300">Trial</th>
                  <th className="p-2 border border-slate-300 text-right">Vs (mL)</th>
                  <th className="p-2 border border-slate-300 text-right">Initial</th>
                  <th className="p-2 border border-slate-300 text-right">P Read</th>
                  <th className="p-2 border border-slate-300 text-right">VP (mL)</th>
                  <th className="p-2 border border-slate-300 text-right">T Read</th>
                  <th className="p-2 border border-slate-300 text-right">VT (mL)</th>
                  <th className="p-2 border border-slate-300 text-right">P (mg/L)</th>
                  <th className="p-2 border border-slate-300 text-right">T (mg/L)</th>
                </tr>
              </thead>
              <tbody className="font-mono tabular-nums">
                {alkalinityTrials.map((t) => (
                  <tr key={t.id}>
                    <td className="p-2 border border-slate-300">{t.trialNumber}</td>
                    <td className="p-2 border border-slate-300 text-right">{formatFixed(t.sampleVolume, 1)}</td>
                    <td className="p-2 border border-slate-300 text-right">{formatFixed(t.initialBurette)}</td>
                    <td className="p-2 border border-slate-300 text-right">{formatFixed(t.phenolphthaleinReading)}</td>
                    <td className="p-2 border border-slate-300 text-right">{formatFixed(t.pVolume)}</td>
                    <td className="p-2 border border-slate-300 text-right">{formatFixed(t.totalReading)}</td>
                    <td className="p-2 border border-slate-300 text-right">{formatFixed(t.tVolume)}</td>
                    <td className="p-2 border border-slate-300 text-right">{formatFixed(t.pAlkalinityMgL)}</td>
                    <td className="p-2 border border-slate-300 text-right font-semibold">{formatFixed(t.tAlkalinityMgL)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <table className="w-full text-left text-xs border border-slate-300">
              <thead className="bg-slate-100">
                <tr>
                  <th className="p-2 border border-slate-300">Trial</th>
                  <th className="p-2 border border-slate-300 text-right">Vs (mL)</th>
                  <th className="p-2 border border-slate-300 text-right">Initial (mL)</th>
                  <th className="p-2 border border-slate-300 text-right">Final (mL)</th>
                  <th className="p-2 border border-slate-300 text-right">EDTA (mL)</th>
                  <th className="p-2 border border-slate-300 text-right">M (mol/L)</th>
                  <th className="p-2 border border-slate-300 text-right">Hardness (mg/L)</th>
                </tr>
              </thead>
              <tbody className="font-mono tabular-nums">
                {hardnessTrials.map((t) => (
                  <tr key={t.id}>
                    <td className="p-2 border border-slate-300">{t.trialNumber}</td>
                    <td className="p-2 border border-slate-300 text-right">{formatFixed(t.sampleVolume, 1)}</td>
                    <td className="p-2 border border-slate-300 text-right">{formatFixed(t.initialBurette)}</td>
                    <td className="p-2 border border-slate-300 text-right">{formatFixed(t.finalBurette)}</td>
                    <td className="p-2 border border-slate-300 text-right">{formatFixed(t.edtaConsumed)}</td>
                    <td className="p-2 border border-slate-300 text-right">{formatFixed(t.edtaMolarity, 4)}</td>
                    <td className="p-2 border border-slate-300 text-right font-semibold">{formatFixed(t.totalHardnessMgL)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* 9. Calculations & 10. Graphs */}
        <div className="page-break-inside-avoid space-y-3">
          <h4 className="text-sm font-bold text-[#0F2942] border-b border-slate-200 pb-1">
            Calculations &amp; Graphical Summary
          </h4>

          {selectedExp === 'acidity' && acidityMean !== null && (
            <>
              <div className="text-xs font-mono bg-slate-50 border border-slate-200 rounded p-3">
                Acidity = (V × N × 50,000) / Vs → Mean Acidity = {formatFixed(acidityMean)} mg/L as CaCO3
              </div>
              <ScientificBarGraph
                config={{
                  title: 'Recorded Acidity Trial Comparison',
                  subtitle: 'Values computed from actual observation table',
                  dataSourceLabel: 'Actual Recorded Data',
                  data: acidityTrials.map((t) => ({ trial: `T${t.trialNumber}`, acidity: t.acidityMgL })),
                  xKey: 'trial',
                  xLabel: 'Trial',
                  yLabel: 'mg/L as CaCO3',
                  bars: [{ dataKey: 'acidity', name: 'Acidity (mg/L)', color: '#0F2942' }],
                }}
              />
            </>
          )}

          {selectedExp === 'alkalinity' && alkBreakdown && (
            <>
              <div className="text-xs font-mono bg-slate-50 border border-slate-200 rounded p-3">
                P = {formatFixed(alkMeanP ?? 0)} mg/L · T = {formatFixed(alkMeanT ?? 0)} mg/L · {alkBreakdown.caseTitle}
              </div>
              <ScientificBarGraph
                config={{
                  title: 'Recorded Alkalinity Species Composition',
                  subtitle: 'OH-, CO3 2-, and HCO3- in mg/L as CaCO3',
                  dataSourceLabel: 'Actual Recorded Data',
                  data: validAlk.map((t) => ({
                    trial: `T${t.trialNumber}`,
                    oh: t.ohAlkalinityMgL,
                    co3: t.co3AlkalinityMgL,
                    hco3: t.hco3AlkalinityMgL,
                  })),
                  xKey: 'trial',
                  xLabel: 'Trial',
                  yLabel: 'mg/L as CaCO3',
                  bars: [
                    { dataKey: 'oh', name: 'OH-', color: '#0284C7', stackId: 's' },
                    { dataKey: 'co3', name: 'CO3 2-', color: '#0F766E', stackId: 's' },
                    { dataKey: 'hco3', name: 'HCO3-', color: '#F59E0B', stackId: 's' },
                  ],
                }}
              />
            </>
          )}

          {selectedExp === 'hardness' && hardnessMean !== null && (
            <>
              <div className="text-xs font-mono bg-slate-50 border border-slate-200 rounded p-3">
                Total Hardness = (V_EDTA × M_EDTA × 100,086) / Vs → Mean = {formatFixed(hardnessMean)} mg/L as CaCO3
              </div>
              <ScientificBarGraph
                config={{
                  title: 'Recorded Total Hardness Comparison',
                  subtitle: 'Values computed from actual EDTA observation table',
                  dataSourceLabel: 'Actual Recorded Data',
                  data: hardnessTrials.map((t) => ({ trial: `T${t.trialNumber}`, hardness: t.totalHardnessMgL })),
                  xKey: 'trial',
                  xLabel: 'Trial',
                  yLabel: 'mg/L as CaCO3',
                  bars: [{ dataKey: 'hardness', name: 'Total Hardness (mg/L)', color: '#0F766E' }],
                }}
              />
            </>
          )}
        </div>

        {/* 11. Result */}
        <div className="page-break-inside-avoid space-y-1.5">
          <h4 className="text-sm font-bold text-[#0F2942] border-b border-slate-200 pb-1">Result</h4>
          <div className="p-3.5 rounded bg-teal-50/70 border border-teal-200 text-sm font-semibold text-slate-900">
            {selectedExp === 'acidity' &&
              (acidityMean !== null
                ? `The acidity of the given water sample is ${formatFixed(acidityMean)} mg/L as CaCO3.`
                : 'Result pending observation trials.')}
            {selectedExp === 'alkalinity' &&
              (alkBreakdown && alkBreakdown.isValid
                ? `The given water sample contains hydroxide alkalinity of ${formatFixed(
                    alkBreakdown.ohAlkalinity
                  )} mg/L, carbonate alkalinity of ${formatFixed(
                    alkBreakdown.co3Alkalinity
                  )} mg/L, and bicarbonate alkalinity of ${formatFixed(
                    alkBreakdown.hco3Alkalinity
                  )} mg/L, expressed as CaCO3 (Total Alkalinity = ${formatFixed(alkMeanT ?? 0)} mg/L).`
                : 'Result pending valid observation trials.')}
            {selectedExp === 'hardness' &&
              (hardnessMean !== null
                ? `The total hardness of the given water sample is ${formatFixed(
                    hardnessMean
                  )} mg/L as CaCO3 (${classifyWaterHardness(hardnessMean)}).`
                : 'Result pending observation trials.')}
          </div>
        </div>

        {/* 12. Editable Conclusion */}
        <div className="page-break-inside-avoid space-y-1.5">
          <h4 className="text-sm font-bold text-[#0F2942] border-b border-slate-200 pb-1">Conclusion</h4>
          <textarea
            rows={3}
            value={conclusions[selectedExp]}
            onChange={(e) => onChangeConclusion(selectedExp, e.target.value)}
            className="no-print w-full rounded border border-slate-300 p-2.5 text-xs text-slate-800"
          />
          <p className="hidden print:block text-xs leading-relaxed text-slate-800">{conclusions[selectedExp]}</p>
        </div>

        {/* 13. Selected Viva Voce Questions */}
        <div className="page-break-inside-avoid space-y-2">
          <h4 className="text-sm font-bold text-[#0F2942] border-b border-slate-200 pb-1">
            Viva Voce Questions &amp; Answers (Sample Set)
          </h4>
          <div className="space-y-2 text-xs">
            {meta.vivaQuestions.slice(0, 5).map((vq, idx) => (
              <div key={vq.id}>
                <div className="font-semibold text-slate-900">
                  {idx + 1}. {vq.question}
                </div>
                <div className="text-slate-700 pl-3">Ans: {vq.answer}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
