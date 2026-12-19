import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, AlertTriangle } from 'lucide-react';
import { EXPERIMENTS_CONTENT } from '../data/experimentsContent';
import {
  ALKALINITY_SAMPLE_PRESETS,
  calculateAlkalinityMgL,
  computeAlkalinityPh,
  generateAlkalinityCurve,
  interpretPTAlkalinity,
} from '../chemistry/alkalinityCalculations';
import { getSolutionVisualColor } from '../chemistry/indicators';
import { advanceBuretteReading, getDeliveryConfig } from '../chemistry/titrationModels';
import { formatFixed, roundTo } from '../chemistry/units';
import { validateAlkalinityReadings } from '../chemistry/validation';
import { exportAlkalinityCsv } from '../services/csvExport';
import { ExperimentSectionId, ExperimentStatus, VivaProgress } from '../types/experimentTypes';
import { AlkalinityTrial, DeliverySpeed } from '../types/observationTypes';
import { ExperimentLayout } from '../components/ExperimentLayout';
import { ExperimentTextSections } from '../components/ExperimentTextSections';
import { ApparatusViewer } from '../components/ApparatusViewer';
import { VirtualBurette } from '../components/VirtualBurette';
import { VirtualFlask } from '../components/VirtualFlask';
import { MeasurementDisplay } from '../components/MeasurementDisplay';
import { TitrationControls } from '../components/TitrationControls';
import { ObservationTable } from '../components/ObservationTable';
import { CalculationPanel, CalculationStepBlock } from '../components/CalculationPanel';
import { ScientificBarGraph, ScientificLineGraph } from '../components/GraphPanel';
import { ResultPanel } from '../components/ResultPanel';
import { VivaSection } from '../components/VivaSection';

interface AlkalinityExperimentProps {
  trials: AlkalinityTrial[];
  onChangeTrials: (trials: AlkalinityTrial[]) => void;
  conclusion: string;
  onChangeConclusion: (text: string) => void;
  status: ExperimentStatus;
  onMarkCompleted: () => void;
  onOpenReport: () => void;
  vivaProgress: VivaProgress;
  onUpdateViva: (next: VivaProgress) => void;
  onSimulationStarted: () => void;
}

export const AlkalinityExperiment: React.FC<AlkalinityExperimentProps> = ({
  trials,
  onChangeTrials,
  conclusion,
  onChangeConclusion,
  status,
  onMarkCompleted,
  onOpenReport,
  vivaProgress,
  onUpdateViva,
  onSimulationStarted,
}) => {
  const metadata = EXPERIMENTS_CONTENT.alkalinity;
  const [activeSection, setActiveSection] = useState<ExperimentSectionId>('introduction');
  const [visitedSections, setVisitedSections] = useState<ExperimentSectionId[]>(['introduction']);

  // Simulation parameters
  const [presetId, setPresetId] = useState(ALKALINITY_SAMPLE_PRESETS[1].id);
  const activePreset = ALKALINITY_SAMPLE_PRESETS.find((p) => p.id === presetId) ?? ALKALINITY_SAMPLE_PRESETS[1];
  const [sampleVolume, setSampleVolume] = useState<number>(25);
  const [acidNormality, setAcidNormality] = useState<number>(0.02);
  const [initialReading, setInitialReading] = useState<number>(0);
  const [currentReading, setCurrentReading] = useState<number>(0);

  const [phenolphthaleinAdded, setPhenolphthaleinAdded] = useState<boolean>(false);
  const [methylOrangeAdded, setMethylOrangeAdded] = useState<boolean>(false);
  const [recordedPReading, setRecordedPReading] = useState<number | null>(null);
  const [recordedTReading, setRecordedTReading] = useState<number | null>(null);

  const [deliverySpeed, setDeliverySpeed] = useState<DeliverySpeed>('slow');
  const [isSwirling, setIsSwirling] = useState<boolean>(true);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [hasStarted, setHasStarted] = useState<boolean>(false);
  const [splashPulse, setSplashPulse] = useState<boolean>(false);
  const [simNotice, setSimNotice] = useState<string | null>(null);

  const handleSelectSection = (sec: ExperimentSectionId) => {
    setActiveSection(sec);
    setVisitedSections((prev) => (prev.includes(sec) ? prev : [...prev, sec]));
  };

  const volumeConsumed = Math.max(0, roundTo(currentReading - initialReading, 2));

  const { pH: currentPh, vpEq, vtEq } = computeAlkalinityPh({
    volumeAddedMl: volumeConsumed,
    sampleVolumeMl: sampleVolume,
    acidNormality,
    preset: activePreset,
  });

  const activeStageIndicator = methylOrangeAdded
    ? 'methyl_orange'
    : phenolphthaleinAdded
    ? 'phenolphthalein'
    : 'none';

  const solutionVisual = getSolutionVisualColor({
    indicator: activeStageIndicator,
    indicatorDrops: activeStageIndicator === 'none' ? 0 : 3,
    pH: currentPh,
  });

  const nearEndpoint =
    (!methylOrangeAdded && vpEq > 0.05 && Math.abs(volumeConsumed - vpEq) <= 1.0) ||
    (methylOrangeAdded && Math.abs(volumeConsumed - vtEq) <= 1.0);

  const timerRef = useRef<number | null>(null);
  useEffect(() => {
    if (!isRunning || isPaused) {
      if (timerRef.current) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
      return;
    }

    const cfg = getDeliveryConfig(deliverySpeed, nearEndpoint);
    timerRef.current = window.setInterval(() => {
      setCurrentReading((prev) => {
        const { nextReadingMl, reachedLimit } = advanceBuretteReading(prev, cfg.stepMl);
        if (reachedLimit) {
          setIsRunning(false);
          setIsPaused(false);
        }
        return nextReadingMl;
      });
      setSplashPulse((p) => !p);
    }, cfg.intervalMs);

    return () => {
      if (timerRef.current) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [isRunning, isPaused, deliverySpeed, nearEndpoint]);

  const handleReset = (startVal = initialReading) => {
    setIsRunning(false);
    setIsPaused(false);
    setHasStarted(false);
    setCurrentReading(startVal);
    setPhenolphthaleinAdded(false);
    setMethylOrangeAdded(false);
    setRecordedPReading(null);
    setRecordedTReading(null);
    setSimNotice(null);
  };

  const handleStart = () => {
    setHasStarted(true);
    setIsRunning(true);
    setIsPaused(false);
    setSimNotice(null);
    onSimulationStarted();
  };

  const handleSingleDrop = () => {
    if (!hasStarted) {
      setHasStarted(true);
      onSimulationStarted();
    }
    setCurrentReading((prev) => advanceBuretteReading(prev, 0.05).nextReadingMl);
    setSplashPulse((p) => !p);
  };

  const handleRecordP = () => {
    if (!phenolphthaleinAdded) {
      setSimNotice('Add Phenolphthalein indicator first before recording the P endpoint reading.');
      return;
    }
    setIsRunning(false);
    setIsPaused(true);
    setRecordedPReading(roundTo(currentReading, 2));
    setSimNotice(
      `Recorded P endpoint reading: ${formatFixed(currentReading)} mL (VP = ${formatFixed(
        currentReading - initialReading
      )} mL). Now add Methyl Orange indicator for Part B.`
    );
  };

  const handleRecordT = () => {
    if (!methylOrangeAdded) {
      setSimNotice('Add Methyl Orange indicator first for Part B before recording the Total (T) reading.');
      return;
    }
    const pRead = recordedPReading ?? initialReading;
    const tRead = roundTo(currentReading, 2);
    const check = validateAlkalinityReadings(initialReading, pRead, tRead, sampleVolume, acidNormality);
    if (!check.valid) {
      setSimNotice(check.errors[0]);
      return;
    }

    setIsRunning(false);
    setIsPaused(false);
    setRecordedTReading(tRead);

    const pVol = roundTo(pRead - initialReading, 2);
    const tVol = roundTo(tRead - initialReading, 2);
    const pAlk = calculateAlkalinityMgL(pVol, acidNormality, sampleVolume);
    const tAlk = calculateAlkalinityMgL(tVol, acidNormality, sampleVolume);
    const breakdown = interpretPTAlkalinity(pAlk, tAlk);

    const trial: AlkalinityTrial = {
      id: `alk-${Date.now()}`,
      trialNumber: trials.length + 1,
      sampleVolume,
      normality: acidNormality,
      initialBurette: roundTo(initialReading, 2),
      phenolphthaleinReading: pRead,
      pVolume: pVol,
      totalReading: tRead,
      tVolume: tVol,
      pAlkalinityMgL: pAlk,
      tAlkalinityMgL: tAlk,
      ohAlkalinityMgL: breakdown.ohAlkalinity,
      co3AlkalinityMgL: breakdown.co3Alkalinity,
      hco3AlkalinityMgL: breakdown.hco3Alkalinity,
      alkalinityCase: breakdown.caseTitle,
      isValid: breakdown.isValid,
      validationError: breakdown.error,
      source: 'simulation',
      timestamp: new Date().toISOString(),
    };

    onChangeTrials([...trials, trial]);
    setSimNotice(
      `Saved Trial #${trial.trialNumber}: VP = ${formatFixed(pVol)} mL (P = ${formatFixed(
        pAlk
      )} mg/L), Cumulative VT = ${formatFixed(tVol)} mL (T = ${formatFixed(tAlk)} mg/L).`
    );
  };

  const buildAlkalinityTrial = (
    vals: Record<string, number>,
    trialNumber: number,
    id: string,
    source: 'manual' | 'simulation'
  ): { trial?: AlkalinityTrial; error?: string } => {
    const vs = vals.sampleVolume ?? 25;
    const norm = vals.normality ?? 0.02;
    const init = vals.initialBurette ?? 0;
    const pRead = vals.phenolphthaleinReading ?? 0;
    const tRead = vals.totalReading ?? 0;

    const check = validateAlkalinityReadings(init, pRead, tRead, vs, norm);
    if (!check.valid) return { error: check.errors[0] };

    const pVol = roundTo(pRead - init, 2);
    const tVol = roundTo(tRead - init, 2);
    const pAlk = calculateAlkalinityMgL(pVol, norm, vs);
    const tAlk = calculateAlkalinityMgL(tVol, norm, vs);
    const breakdown = interpretPTAlkalinity(pAlk, tAlk);

    if (!breakdown.isValid) {
      return { error: breakdown.error ?? 'Invalid P and T alkalinity combination.' };
    }

    return {
      trial: {
        id,
        trialNumber,
        sampleVolume: vs,
        normality: norm,
        initialBurette: roundTo(init, 2),
        phenolphthaleinReading: roundTo(pRead, 2),
        pVolume: pVol,
        totalReading: roundTo(tRead, 2),
        tVolume: tVol,
        pAlkalinityMgL: pAlk,
        tAlkalinityMgL: tAlk,
        ohAlkalinityMgL: breakdown.ohAlkalinity,
        co3AlkalinityMgL: breakdown.co3Alkalinity,
        hco3AlkalinityMgL: breakdown.hco3Alkalinity,
        alkalinityCase: breakdown.caseTitle,
        isValid: true,
        source,
        timestamp: new Date().toISOString(),
      },
    };
  };

  const validTrials = useMemo(() => trials.filter((t) => t.isValid), [trials]);

  const meanP =
    validTrials.length > 0
      ? roundTo(validTrials.reduce((s, t) => s + t.pAlkalinityMgL, 0) / validTrials.length, 2)
      : 0;
  const meanT =
    validTrials.length > 0
      ? roundTo(validTrials.reduce((s, t) => s + t.tAlkalinityMgL, 0) / validTrials.length, 2)
      : 0;
  const meanVP =
    validTrials.length > 0
      ? roundTo(validTrials.reduce((s, t) => s + t.pVolume, 0) / validTrials.length, 2)
      : 0;
  const meanVT =
    validTrials.length > 0
      ? roundTo(validTrials.reduce((s, t) => s + t.tVolume, 0) / validTrials.length, 2)
      : 0;

  const meanBreakdown = useMemo(() => interpretPTAlkalinity(meanP, meanT), [meanP, meanT]);

  const calcBlocks: CalculationStepBlock[] = useMemo(() => {
    if (validTrials.length === 0) return [];
    const vs = validTrials[0].sampleVolume;
    const norm = validTrials[0].normality;
    const pNum = roundTo(meanVP * norm * 50000, 2);
    const tNum = roundTo(meanVT * norm * 50000, 2);

    return [
      {
        title: '1. Phenolphthalein Alkalinity (P)',
        formula: 'P Alkalinity (mg/L as CaCO3) = (VP × N × 50,000) / Vs',
        variables: [
          `VP = ${formatFixed(meanVP)} mL (mean acid volume to pH 8.3)`,
          `N  = ${formatFixed(norm, 4)} eq/L (normality of standard acid)`,
          `Vs = ${formatFixed(vs, 1)} mL (water sample volume)`,
        ],
        unitConversion: '50,000 mg/eq converts N (eq/L) and mL ratio into mg/L as CaCO3.',
        substitution: `P = (${formatFixed(meanVP)} × ${formatFixed(norm, 4)} × 50,000) / ${formatFixed(vs, 1)}`,
        intermediate: `P = ${formatFixed(pNum)} / ${formatFixed(vs, 1)}`,
        finalResult: `${formatFixed(meanP)} mg/L as CaCO3`,
      },
      {
        title: '2. Total Alkalinity (T — Cumulative Acid Volume)',
        formula: 'T Alkalinity (mg/L as CaCO3) = (VT × N × 50,000) / Vs',
        variables: [
          `VT = ${formatFixed(meanVT)} mL (cumulative acid volume from initial reading to pH 4.3)`,
          `N  = ${formatFixed(norm, 4)} eq/L`,
          `Vs = ${formatFixed(vs, 1)} mL`,
        ],
        unitConversion: 'Uses cumulative VT (not incremental VT − VP) to sum all alkaline species.',
        substitution: `T = (${formatFixed(meanVT)} × ${formatFixed(norm, 4)} × 50,000) / ${formatFixed(vs, 1)}`,
        intermediate: `T = ${formatFixed(tNum)} / ${formatFixed(vs, 1)}`,
        finalResult: `${formatFixed(meanT)} mg/L as CaCO3`,
      },
      {
        title: `3. Speciation via P & T Relationship (${meanBreakdown.caseTitle})`,
        formula:
          meanBreakdown.caseCode === 'CASE_1'
            ? 'P = 0 → OH- = 0, CO3 2- = 0, HCO3- = T'
            : meanBreakdown.caseCode === 'CASE_2'
            ? 'P < T/2 → OH- = 0, CO3 2- = 2P, HCO3- = T − 2P'
            : meanBreakdown.caseCode === 'CASE_3'
            ? 'P = T/2 → OH- = 0, CO3 2- = T, HCO3- = 0'
            : meanBreakdown.caseCode === 'CASE_4'
            ? 'T/2 < P < T → OH- = 2P − T, CO3 2- = 2(T − P), HCO3- = 0'
            : 'P = T → OH- = T, CO3 2- = 0, HCO3- = 0',
        variables: [
          `P = ${formatFixed(meanP)} mg/L as CaCO3`,
          `T = ${formatFixed(meanT)} mg/L as CaCO3`,
          `T/2 = ${formatFixed(meanT / 2)} mg/L as CaCO3`,
        ],
        unitConversion: 'Conventional P/T interpretation assumes carbonate system without interfering borates/silicates.',
        substitution: meanBreakdown.interpretation,
        intermediate: `OH- = ${formatFixed(meanBreakdown.ohAlkalinity)} | CO3 2- = ${formatFixed(
          meanBreakdown.co3Alkalinity
        )} | HCO3- = ${formatFixed(meanBreakdown.hco3Alkalinity)}`,
        finalResult: `OH-: ${formatFixed(meanBreakdown.ohAlkalinity)} · CO3 2-: ${formatFixed(
          meanBreakdown.co3Alkalinity
        )} · HCO3-: ${formatFixed(meanBreakdown.hco3Alkalinity)} mg/L`,
      },
    ];
  }, [validTrials, meanVP, meanVT, meanP, meanT, meanBreakdown]);

  const simulatedCurve = useMemo(
    () =>
      generateAlkalinityCurve({
        sampleVolumeMl: sampleVolume,
        acidNormality,
        preset: activePreset,
      }),
    [sampleVolume, acidNormality, activePreset]
  );

  return (
    <ExperimentLayout
      metadata={metadata}
      activeSection={activeSection}
      onSelectSection={handleSelectSection}
      visitedSections={visitedSections}
      status={status}
      trialCount={trials.length}
    >
      {(activeSection === 'introduction' ||
        activeSection === 'objectives' ||
        activeSection === 'theory' ||
        activeSection === 'reactions' ||
        activeSection === 'procedure') && (
        <ExperimentTextSections section={activeSection} metadata={metadata} />
      )}

      {activeSection === 'apparatus' && (
        <div className="space-y-4">
          <div>
            <h3 className="text-lg font-semibold text-slate-900">Laboratory Apparatus & Indicators</h3>
            <p className="text-xs text-slate-600 mt-0.5">
              Inspect glassware and dual-endpoint indicators used in alkalinity determination.
            </p>
          </div>
          <ApparatusViewer items={metadata.apparatus} />
        </div>
      )}

      {activeSection === 'simulation' && (
        <div className="space-y-5">
          <MeasurementDisplay
            initialReading={initialReading}
            currentReading={currentReading}
            titrantConsumed={volumeConsumed}
            pH={currentPh}
            endpointStatusText={
              methylOrangeAdded
                ? currentPh <= 4.35
                  ? 'Methyl orange endpoint (pH ~4.3) reached'
                  : 'Part B: Titrate yellow → salmon-orange (pH ~4.3)'
                : phenolphthaleinAdded
                ? currentPh < 8.25
                  ? 'P endpoint (pH ~8.3) colourless — Record P Reading'
                  : 'Part A: Titrate pink → colourless (pH ~8.3)'
                : 'Add Phenolphthalein indicator to begin Part A'
            }
            endpointReached={
              (phenolphthaleinAdded && !methylOrangeAdded && currentPh < 8.25) ||
              (methylOrangeAdded && currentPh <= 4.35)
            }
            extraMetricLabel="Stage"
            extraMetricValue={methylOrangeAdded ? 'Part B (T)' : 'Part A (P)'}
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Apparatus Stage */}
            <div className="lg:col-span-7 bg-slate-50 border border-slate-200 rounded-lg p-5 flex flex-col items-center justify-between min-h-[540px]">
              <div className="w-full flex items-center justify-between text-xs text-slate-500 mb-2">
                <span>
                  Titrant: <strong className="text-slate-800">Standard Acid (H2SO4 / HCl)</strong>
                </span>
                <span className="font-mono tabular-nums">
                  N = {formatFixed(acidNormality, 3)} N · Vs = {sampleVolume} mL
                </span>
              </div>

              <div className="flex flex-col items-center -space-y-4 my-auto">
                <VirtualBurette
                  currentReadingMl={currentReading}
                  titrantLabel="Standard Acid"
                  stopcockOpen={isRunning && !isPaused}
                  onToggleStopcock={() => {
                    if (!hasStarted) handleStart();
                    else if (isPaused) {
                      setIsRunning(true);
                      setIsPaused(false);
                    } else setIsPaused(true);
                  }}
                  isDropping={isRunning && !isPaused}
                />

                <VirtualFlask
                  sampleVolumeMl={sampleVolume}
                  titrantAddedMl={volumeConsumed}
                  solutionColor={solutionVisual.color}
                  colorLabel={solutionVisual.colorLabel}
                  isSwirling={isSwirling}
                  onToggleSwirl={() => setIsSwirling((s) => !s)}
                  recentSplash={splashPulse}
                />
              </div>

              {/* Cumulative vs Incremental reminder */}
              <div className="w-full mt-3 pt-3 border-t border-slate-200 grid grid-cols-2 gap-3 text-xs font-mono tabular-nums">
                <div className="bg-white border border-slate-200 rounded px-3 py-2">
                  <span className="text-slate-500 font-sans">P Reading Recorded: </span>
                  <strong className="text-slate-900">
                    {recordedPReading !== null ? `${formatFixed(recordedPReading)} mL` : 'Not yet'}
                  </strong>
                </div>
                <div className="bg-white border border-slate-200 rounded px-3 py-2">
                  <span className="text-slate-500 font-sans">Cumulative T Reading: </span>
                  <strong className="text-slate-900">
                    {recordedTReading !== null ? `${formatFixed(recordedTReading)} mL` : 'Pending Part B'}
                  </strong>
                </div>
              </div>
            </div>

            {/* Right Control Deck */}
            <div className="lg:col-span-5 space-y-4">
              <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-3">
                <h4 className="text-sm font-semibold text-slate-900">Water Sample & Acid Settings</h4>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Alkaline Sample Preset</label>
                  <select
                    value={presetId}
                    onChange={(e) => {
                      setPresetId(e.target.value);
                      handleReset(initialReading);
                    }}
                    className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900"
                  >
                    {ALKALINITY_SAMPLE_PRESETS.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                  <p className="text-[11px] text-slate-500 mt-1">{activePreset.description}</p>
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-medium text-slate-700">Sample Volume (Vs)</span>
                    <span className="font-mono tabular-nums font-semibold">{sampleVolume} mL</span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={50}
                    step={5}
                    value={sampleVolume}
                    onChange={(e) => {
                      setSampleVolume(Number(e.target.value));
                      handleReset(initialReading);
                    }}
                    className="w-full accent-teal-600"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Acid Normality (N)</label>
                    <input
                      type="number"
                      step="0.005"
                      min="0.005"
                      max="0.5"
                      value={acidNormality}
                      onChange={(e) => {
                        setAcidNormality(Math.max(0.005, parseFloat(e.target.value) || 0.02));
                        handleReset(initialReading);
                      }}
                      className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs font-mono tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Initial Burette (mL)</label>
                    <input
                      type="number"
                      step="0.5"
                      min="0"
                      max="25"
                      value={initialReading}
                      onChange={(e) => {
                        const val = Math.min(25, Math.max(0, parseFloat(e.target.value) || 0));
                        setInitialReading(val);
                        handleReset(val);
                      }}
                      className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs font-mono tabular-nums"
                    />
                  </div>
                </div>
              </div>

              {/* Dual-Endpoint Indicator Workflow Panel */}
              <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-3">
                <h4 className="text-sm font-semibold text-slate-900">Dual-Endpoint Indicator Sequence</h4>

                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 p-2.5 rounded border border-slate-200 bg-slate-50">
                    <div>
                      <div className="text-xs font-semibold text-slate-900">Part A: Phenolphthalein</div>
                      <div className="text-[11px] text-slate-600">Pink (&gt;8.3) → Colourless</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setPhenolphthaleinAdded(true);
                        setSimNotice(
                          currentPh < 8.2
                            ? 'Sample stayed colourless (pH < 8.3). Record P reading = initial (VP = 0.00 mL) and proceed to Part B.'
                            : 'Sample turned pink. Titrate until colourless, then click Record P Reading.'
                        );
                      }}
                      disabled={phenolphthaleinAdded}
                      className="px-2.5 py-1.5 rounded text-xs font-medium bg-pink-600 hover:bg-pink-700 disabled:bg-emerald-600 text-white whitespace-nowrap"
                    >
                      {phenolphthaleinAdded ? 'Added' : 'Add Phenolphthalein'}
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleRecordP}
                    disabled={!phenolphthaleinAdded}
                    className="w-full px-3 py-2 border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-40 text-xs font-semibold text-slate-900 rounded-md whitespace-nowrap"
                  >
                    Record P Reading ({formatFixed(currentReading)} mL)
                  </button>

                  <div className="flex items-center justify-between gap-2 p-2.5 rounded border border-slate-200 bg-slate-50">
                    <div>
                      <div className="text-xs font-semibold text-slate-900">Part B: Methyl Orange</div>
                      <div className="text-[11px] text-slate-600">Yellow → Salmon-orange (pH ~4.3)</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (recordedPReading === null && phenolphthaleinAdded) {
                          setRecordedPReading(roundTo(currentReading, 2));
                        }
                        setMethylOrangeAdded(true);
                        setSimNotice(
                          'Methyl orange added (yellow). Continue titrating from current burette level until orange-red, then click Record T Reading.'
                        );
                      }}
                      disabled={!phenolphthaleinAdded || methylOrangeAdded}
                      className="px-2.5 py-1.5 rounded text-xs font-medium bg-amber-600 hover:bg-amber-700 disabled:bg-slate-200 disabled:text-slate-500 text-white whitespace-nowrap"
                    >
                      {methylOrangeAdded ? 'Added' : 'Add Methyl Orange'}
                    </button>
                  </div>
                </div>
              </div>

              <TitrationControls
                isRunning={isRunning}
                isPaused={isPaused}
                hasStarted={hasStarted}
                onStart={handleStart}
                onPause={() => setIsPaused(true)}
                onContinue={() => {
                  setIsRunning(true);
                  setIsPaused(false);
                }}
                onReset={() => handleReset(initialReading)}
                onSingleDrop={handleSingleDrop}
                deliverySpeed={deliverySpeed}
                onChangeSpeed={setDeliverySpeed}
                isSwirling={isSwirling}
                onToggleSwirl={() => setIsSwirling((s) => !s)}
                onRecordReading={handleRecordT}
                recordButtonLabel="Record Cumulative T Reading & Save Trial"
                disableTitration={!phenolphthaleinAdded}
                disableReason="Add Phenolphthalein indicator in Part A before opening the burette."
                buretteAtLimit={currentReading >= 50}
                currentReading={currentReading}
              />

              {simNotice && (
                <div className="p-3 rounded-md bg-teal-50 border border-teal-200 text-xs text-teal-950 font-medium">
                  {simNotice}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {activeSection === 'observations' && (
        <ObservationTable
          title="Alkalinity Dual-Endpoint Observation Table"
          subtitle="Tracks both Phenolphthalein (P) and Cumulative Total (T) endpoints. Physically invalid readings (P > T) are rejected."
          columns={[
            { key: 'trialNumber', label: 'Trial' },
            { key: 'sampleVolume', label: 'Sample Vol (mL)', align: 'right' },
            { key: 'initialBurette', label: 'Initial (mL)', align: 'right' },
            { key: 'phenolphthaleinReading', label: 'P Endpoint (mL)', align: 'right' },
            { key: 'pVolume', label: 'P Vol VP (mL)', align: 'right' },
            { key: 'totalReading', label: 'Total Endpoint (mL)', align: 'right' },
            { key: 'tVolume', label: 'T Vol VT (mL)', align: 'right' },
            { key: 'pAlkalinityMgL', label: 'P Alk (mg/L)', align: 'right' },
            { key: 'tAlkalinityMgL', label: 'Total Alk (mg/L)', align: 'right' },
          ]}
          rows={trials.map((t) => ({
            id: t.id,
            trialNumber: t.trialNumber,
            isValid: t.isValid,
            validationError: t.validationError,
            cells: {
              trialNumber: t.trialNumber,
              sampleVolume: t.sampleVolume,
              initialBurette: t.initialBurette,
              phenolphthaleinReading: t.phenolphthaleinReading,
              pVolume: t.pVolume,
              totalReading: t.totalReading,
              tVolume: t.tVolume,
              pAlkalinityMgL: t.pAlkalinityMgL,
              tAlkalinityMgL: t.tAlkalinityMgL,
            },
            rawValues: {
              sampleVolume: t.sampleVolume,
              normality: t.normality,
              initialBurette: t.initialBurette,
              phenolphthaleinReading: t.phenolphthaleinReading,
              totalReading: t.totalReading,
            },
          }))}
          editableFields={[
            { key: 'sampleVolume', label: 'Sample Vs (mL)', step: '1', min: '1', max: '100' },
            { key: 'normality', label: 'Acid Normality (N)', step: '0.001', min: '0.001', max: '2' },
            { key: 'initialBurette', label: 'Initial (mL)', step: '0.01', min: '0', max: '50' },
            { key: 'phenolphthaleinReading', label: 'P Reading (mL)', step: '0.01', min: '0', max: '50' },
            { key: 'totalReading', label: 'Cumulative T Reading (mL)', step: '0.01', min: '0', max: '50' },
          ]}
          defaultNewValues={{
            sampleVolume,
            normality: acidNormality,
            initialBurette: 0,
            phenolphthaleinReading: roundTo(vpEq, 2),
            totalReading: roundTo(vtEq, 2),
          }}
          onAddManualTrial={(vals) => {
            const res = buildAlkalinityTrial(vals, trials.length + 1, `alk-${Date.now()}`, 'manual');
            if (res.error) return res.error;
            if (res.trial) onChangeTrials([...trials, res.trial]);
            return null;
          }}
          onUpdateTrial={(id, vals) => {
            const existing = trials.find((t) => t.id === id);
            const res = buildAlkalinityTrial(vals, existing?.trialNumber ?? 1, id, existing?.source ?? 'manual');
            if (res.error) return res.error;
            if (res.trial) onChangeTrials(trials.map((t) => (t.id === id ? res.trial! : t)));
            return null;
          }}
          onDeleteTrial={(id) => {
            onChangeTrials(trials.filter((t) => t.id !== id).map((t, i) => ({ ...t, trialNumber: i + 1 })));
          }}
          onResetAll={() => onChangeTrials([])}
          onExportCsv={() => exportAlkalinityCsv(trials)}
          summaryBanner={
            validTrials.length > 0 && (
              <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-2 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-slate-900">{meanBreakdown.caseTitle}</span>
                  <span className="font-mono tabular-nums text-teal-800 font-semibold">
                    Mean P = {formatFixed(meanP)} mg/L · Mean T = {formatFixed(meanT)} mg/L
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2 font-mono tabular-nums pt-1">
                  <div className="bg-white border border-slate-200 rounded p-2">
                    OH- Alkalinity: <strong>{formatFixed(meanBreakdown.ohAlkalinity)} mg/L</strong>
                  </div>
                  <div className="bg-white border border-slate-200 rounded p-2">
                    CO3 2- Alkalinity: <strong>{formatFixed(meanBreakdown.co3Alkalinity)} mg/L</strong>
                  </div>
                  <div className="bg-white border border-slate-200 rounded p-2">
                    HCO3- Alkalinity: <strong>{formatFixed(meanBreakdown.hco3Alkalinity)} mg/L</strong>
                  </div>
                </div>
              </div>
            )
          }
        />
      )}

      {activeSection === 'calculations' && (
        <div className="space-y-5">
          <CalculationPanel
            heading="Alkalinity Calculations & P/T Speciation"
            description="Computes Phenolphthalein (P), Total (T), and individual OH-, CO3 2-, and HCO3- alkalinities in mg/L as CaCO3."
            hasData={validTrials.length > 0}
            blocks={calcBlocks}
          />

          {/* 5-Case Reference Matrix */}
          <div className="border border-slate-200 rounded-lg overflow-hidden">
            <div className="bg-slate-50 px-4 py-2.5 border-b border-slate-200 text-xs font-semibold text-slate-900">
              Standard P and T Alkalinity Interpretation Matrix (All values in mg/L as CaCO3)
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-white border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="px-3 py-2">Condition</th>
                    <th className="px-3 py-2">Hydroxide (OH-)</th>
                    <th className="px-3 py-2">Carbonate (CO3 2-)</th>
                    <th className="px-3 py-2">Bicarbonate (HCO3-)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono">
                  <tr className={meanBreakdown.caseCode === 'CASE_1' ? 'bg-teal-50 font-semibold' : ''}>
                    <td className="px-3 py-2">Case 1: P = 0</td>
                    <td className="px-3 py-2">0</td>
                    <td className="px-3 py-2">0</td>
                    <td className="px-3 py-2">T</td>
                  </tr>
                  <tr className={meanBreakdown.caseCode === 'CASE_2' ? 'bg-teal-50 font-semibold' : ''}>
                    <td className="px-3 py-2">Case 2: P &lt; T/2</td>
                    <td className="px-3 py-2">0</td>
                    <td className="px-3 py-2">2P</td>
                    <td className="px-3 py-2">T − 2P</td>
                  </tr>
                  <tr className={meanBreakdown.caseCode === 'CASE_3' ? 'bg-teal-50 font-semibold' : ''}>
                    <td className="px-3 py-2">Case 3: P = T/2</td>
                    <td className="px-3 py-2">0</td>
                    <td className="px-3 py-2">T</td>
                    <td className="px-3 py-2">0</td>
                  </tr>
                  <tr className={meanBreakdown.caseCode === 'CASE_4' ? 'bg-teal-50 font-semibold' : ''}>
                    <td className="px-3 py-2">Case 4: T/2 &lt; P &lt; T</td>
                    <td className="px-3 py-2">2P − T</td>
                    <td className="px-3 py-2">2(T − P)</td>
                    <td className="px-3 py-2">0</td>
                  </tr>
                  <tr className={meanBreakdown.caseCode === 'CASE_5' ? 'bg-teal-50 font-semibold' : ''}>
                    <td className="px-3 py-2">Case 5: P = T</td>
                    <td className="px-3 py-2">T</td>
                    <td className="px-3 py-2">0</td>
                    <td className="px-3 py-2">0</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeSection === 'graphs' && (
        <div className="space-y-5">
          <div>
            <h3 className="text-lg font-semibold text-slate-900">Graphical Analysis</h3>
            <p className="text-xs text-slate-600 mt-0.5">
              P vs. T alkalinity comparison, stacked alkaline species composition, and simulated dual-endpoint pH curve.
            </p>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
            <ScientificBarGraph
              config={{
                title: 'P Alkalinity vs. Total Alkalinity by Trial',
                subtitle: 'Measured phenolphthalein (P) and cumulative total (T) alkalinity',
                dataSourceLabel: 'Actual Recorded Observation Data',
                data: validTrials.map((t) => ({
                  trial: `Trial ${t.trialNumber}`,
                  pAlk: t.pAlkalinityMgL,
                  tAlk: t.tAlkalinityMgL,
                })),
                xKey: 'trial',
                xLabel: 'Observation Trial',
                yLabel: 'Alkalinity (mg/L as CaCO3)',
                bars: [
                  { dataKey: 'pAlk', name: 'P Alkalinity (mg/L)', color: '#EC4899' },
                  { dataKey: 'tAlk', name: 'Total Alkalinity (mg/L)', color: '#0F2942' },
                ],
              }}
            />

            <ScientificBarGraph
              config={{
                title: 'Alkalinity Species Composition (Stacked)',
                subtitle: 'Hydroxide, carbonate, and bicarbonate distribution per trial',
                dataSourceLabel: 'Actual Recorded Observation Data',
                data: validTrials.map((t) => ({
                  trial: `Trial ${t.trialNumber}`,
                  oh: t.ohAlkalinityMgL,
                  co3: t.co3AlkalinityMgL,
                  hco3: t.hco3AlkalinityMgL,
                })),
                xKey: 'trial',
                xLabel: 'Observation Trial',
                yLabel: 'Species Concentration (mg/L as CaCO3)',
                bars: [
                  { dataKey: 'oh', name: 'OH- Alkalinity', color: '#0284C7', stackId: 'species' },
                  { dataKey: 'co3', name: 'CO3 2- Alkalinity', color: '#0F766E', stackId: 'species' },
                  { dataKey: 'hco3', name: 'HCO3- Alkalinity', color: '#F59E0B', stackId: 'species' },
                ],
              }}
            />
          </div>

          <ScientificLineGraph
            config={{
              title: 'Dual-Endpoint Acid Titration Curve',
              subtitle: `${activePreset.label} (${sampleVolume} mL, ${formatFixed(acidNormality, 3)} N)`,
              dataSourceLabel: 'Model-Generated Simulation Curve',
              data: simulatedCurve.map((pt) => ({ volumeAdded: pt.volumeAdded, pH: pt.pH })),
              xKey: 'volumeAdded',
              xLabel: 'Cumulative Acid Added (mL)',
              yLabel: 'Solution pH',
              yDomain: [1, 13],
              lines: [{ dataKey: 'pH', name: 'Simulated Solution pH', color: '#0F2942' }],
              referenceX: {
                value: roundTo(vtEq, 2),
                label: `T Endpoint (${formatFixed(vtEq, 1)} mL)`,
                color: '#D97706',
              },
            }}
          />
        </div>
      )}

      {activeSection === 'result' && (
        <ResultPanel
          mode="result"
          hasValidData={validTrials.length > 0 && meanBreakdown.isValid}
          resultStatement={`The given water sample contains hydroxide alkalinity of ${formatFixed(
            meanBreakdown.ohAlkalinity
          )} mg/L, carbonate alkalinity of ${formatFixed(
            meanBreakdown.co3Alkalinity
          )} mg/L, and bicarbonate alkalinity of ${formatFixed(
            meanBreakdown.hco3Alkalinity
          )} mg/L, expressed as CaCO3.`}
          secondaryDetails={`Total Alkalinity (T) = ${formatFixed(
            meanT
          )} mg/L as CaCO3 | Phenolphthalein Alkalinity (P) = ${formatFixed(meanP)} mg/L as CaCO3 (${
            meanBreakdown.caseTitle
          }).`}
          conclusionText={conclusion}
          onChangeConclusion={onChangeConclusion}
          isCompleted={status === 'completed'}
          onMarkCompleted={onMarkCompleted}
          onOpenReport={onOpenReport}
        />
      )}

      {activeSection === 'conclusion' && (
        <ResultPanel
          mode="conclusion"
          hasValidData={validTrials.length > 0}
          resultStatement=""
          conclusionText={conclusion}
          onChangeConclusion={onChangeConclusion}
          isCompleted={status === 'completed'}
          onMarkCompleted={onMarkCompleted}
          onOpenReport={onOpenReport}
        />
      )}

      {activeSection === 'viva' && (
        <VivaSection
          questions={metadata.vivaQuestions}
          progress={vivaProgress}
          onUpdateProgress={onUpdateViva}
        />
      )}
    </ExperimentLayout>
  );
};
