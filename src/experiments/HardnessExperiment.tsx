import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Layers, Sparkles } from 'lucide-react';
import { EXPERIMENTS_CONTENT } from '../data/experimentsContent';
import {
  calculateHardnessFromMolarity,
  classifyWaterHardness,
  computeHardnessTitrationState,
  generateHardnessCurve,
  HARDNESS_SAMPLE_PRESETS,
} from '../chemistry/hardnessCalculations';
import { getSolutionVisualColor } from '../chemistry/indicators';
import { advanceBuretteReading, getDeliveryConfig } from '../chemistry/titrationModels';
import { formatFixed, roundTo } from '../chemistry/units';
import { findConcordantIndices, validateBuretteInterval } from '../chemistry/validation';
import { exportHardnessCsv } from '../services/csvExport';
import { ExperimentSectionId, ExperimentStatus, VivaProgress } from '../types/experimentTypes';
import { DeliverySpeed, HardnessTrial } from '../types/observationTypes';
import { ExperimentLayout } from '../components/ExperimentLayout';
import { ExperimentTextSections } from '../components/ExperimentTextSections';
import { ApparatusViewer } from '../components/ApparatusViewer';
import { VirtualBurette } from '../components/VirtualBurette';
import { VirtualFlask } from '../components/VirtualFlask';
import { MeasurementDisplay } from '../components/MeasurementDisplay';
import { IndicatorPanel } from '../components/IndicatorPanel';
import { TitrationControls } from '../components/TitrationControls';
import { ObservationTable } from '../components/ObservationTable';
import { CalculationPanel, CalculationStepBlock } from '../components/CalculationPanel';
import { ScientificBarGraph, ScientificLineGraph } from '../components/GraphPanel';
import { ResultPanel } from '../components/ResultPanel';
import { VivaSection } from '../components/VivaSection';

interface HardnessExperimentProps {
  trials: HardnessTrial[];
  onChangeTrials: (trials: HardnessTrial[]) => void;
  conclusion: string;
  onChangeConclusion: (text: string) => void;
  status: ExperimentStatus;
  onMarkCompleted: () => void;
  onOpenReport: () => void;
  vivaProgress: VivaProgress;
  onUpdateViva: (next: VivaProgress) => void;
  onSimulationStarted: () => void;
}

const CHELATION_DEMO_STAGES = [
  {
    title: 'Stage 1: Hard Water Sample + pH 10 Buffer',
    species: 'Free Ca2+ and Mg2+ hydrated ions in NH4OH / NH4Cl buffer (pH 10.0)',
    explanation:
      'Dissolved calcium and magnesium salts are buffered at pH 10 so EDTA4- and EBT indicator operate in their active coordination states without precipitating Mg(OH)2.',
    badge: 'Clear aqueous sample',
  },
  {
    title: 'Stage 2: Addition of Eriochrome Black T (EBT)',
    species: 'Mg2+ + EBT(blue) → [Mg–EBT](wine-red)',
    explanation:
      'A small fraction of Mg2+ binds with EBT dye to produce a characteristic wine-red complex, leaving the remaining Ca2+ and Mg2+ free in solution.',
    badge: 'Wine-red complex',
  },
  {
    title: 'Stage 3: Gradual EDTA Addition (1:1 Chelation)',
    species: 'Ca2+ + H2Y2- → [CaY]2- + 2H+   |   Mg2+ + H2Y2- → [MgY]2- + 2H+',
    explanation:
      'Hexadentate EDTA binds free Ca2+ first and then free Mg2+. Buffer neutralizes the released H+ ions to hold pH steady near 10.0.',
    badge: 'Wine-red → Purple transition',
  },
  {
    title: 'Stage 4: Equivalence Point Displacement',
    species: '[Mg–EBT](wine-red) + H2Y2- → [MgY]2- + EBT(clear blue) + 2H+',
    explanation:
      'Once all free metal ions are chelated, the next drop of EDTA strips Mg2+ away from [Mg–EBT] because the EDTA chelate is far more stable, releasing free sky-blue EBT.',
    badge: 'Clear sky-blue endpoint',
  },
];

export const HardnessExperiment: React.FC<HardnessExperimentProps> = ({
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
  const metadata = EXPERIMENTS_CONTENT.hardness;
  const [activeSection, setActiveSection] = useState<ExperimentSectionId>('introduction');
  const [visitedSections, setVisitedSections] = useState<ExperimentSectionId[]>(['introduction']);

  // Simulation parameters
  const [presetId, setPresetId] = useState(HARDNESS_SAMPLE_PRESETS[1].id);
  const activePreset = HARDNESS_SAMPLE_PRESETS.find((p) => p.id === presetId) ?? HARDNESS_SAMPLE_PRESETS[1];
  const [sampleVolume, setSampleVolume] = useState<number>(25);
  const [edtaMolarity, setEdtaMolarity] = useState<number>(0.01);
  const [bufferMl, setBufferMl] = useState<number>(3);
  const [bufferAdded, setBufferAdded] = useState<boolean>(true);
  const [indicatorDrops, setIndicatorDrops] = useState<number>(2);
  const [initialReading, setInitialReading] = useState<number>(0);
  const [currentReading, setCurrentReading] = useState<number>(0);
  const [deliverySpeed, setDeliverySpeed] = useState<DeliverySpeed>('slow');
  const [isSwirling, setIsSwirling] = useState<boolean>(true);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [hasStarted, setHasStarted] = useState<boolean>(false);
  const [splashPulse, setSplashPulse] = useState<boolean>(false);
  const [recordedNotice, setRecordedNotice] = useState<string | null>(null);

  // Optional demonstration mode
  const [showChelationDemo, setShowChelationDemo] = useState<boolean>(false);
  const [demoStageIdx, setDemoStageIdx] = useState<number>(0);

  const handleSelectSection = (sec: ExperimentSectionId) => {
    setActiveSection(sec);
    setVisitedSections((prev) => (prev.includes(sec) ? prev : [...prev, sec]));
  };

  const edtaConsumed = Math.max(0, roundTo(currentReading - initialReading, 2));

  const titrationState = computeHardnessTitrationState({
    edtaAddedMl: edtaConsumed,
    sampleVolumeMl: sampleVolume,
    edtaMolarity,
    targetHardnessMgL: activePreset.totalHardnessMgL,
    bufferAdded,
    bufferMl,
  });

  const solutionVisual = getSolutionVisualColor({
    indicator: 'ebt',
    indicatorDrops,
    pH: titrationState.pH,
    freeMetalFraction: titrationState.freeMetalFraction,
    bufferPresent: bufferAdded,
  });

  const nearEndpoint = Math.abs(edtaConsumed - titrationState.vEq) <= 1.0;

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

  const handleStart = () => {
    setHasStarted(true);
    setIsRunning(true);
    setIsPaused(false);
    setRecordedNotice(null);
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

  const handleReset = (startVal = initialReading) => {
    setIsRunning(false);
    setIsPaused(false);
    setHasStarted(false);
    setCurrentReading(startVal);
    setRecordedNotice(null);
  };

  const handleRecordObservation = () => {
    const check = validateBuretteInterval(initialReading, currentReading, sampleVolume, edtaMolarity);
    if (!check.valid) {
      setRecordedNotice(check.errors[0]);
      return;
    }
    if (!bufferAdded) {
      setRecordedNotice('Add pH 10 ammonia buffer before recording a valid EDTA hardness reading.');
      return;
    }
    const consumed = roundTo(currentReading - initialReading, 2);
    const hardness = calculateHardnessFromMolarity(consumed, edtaMolarity, sampleVolume);
    const newTrial: HardnessTrial = {
      id: `hd-${Date.now()}`,
      trialNumber: trials.length + 1,
      sampleVolume,
      initialBurette: roundTo(initialReading, 2),
      finalBurette: roundTo(currentReading, 2),
      edtaConsumed: consumed,
      edtaMolarity,
      totalHardnessMgL: hardness,
      bufferAdded: true,
      source: 'simulation',
      timestamp: new Date().toISOString(),
    };
    onChangeTrials([...trials, newTrial]);
    setRecordedNotice(
      `Recorded Trial #${newTrial.trialNumber}: V_EDTA = ${formatFixed(consumed)} mL → ${formatFixed(
        hardness
      )} mg/L as CaCO3.`
    );
  };

  const handleAddManual = (vals: Record<string, number>): string | null => {
    const init = vals.initialBurette ?? 0;
    const fin = vals.finalBurette ?? 0;
    const vs = vals.sampleVolume ?? 25;
    const mol = vals.edtaMolarity ?? 0.01;
    const check = validateBuretteInterval(init, fin, vs, mol);
    if (!check.valid) return check.errors[0];

    const consumed = roundTo(fin - init, 2);
    const hardness = calculateHardnessFromMolarity(consumed, mol, vs);
    const trial: HardnessTrial = {
      id: `hd-${Date.now()}`,
      trialNumber: trials.length + 1,
      sampleVolume: vs,
      initialBurette: roundTo(init, 2),
      finalBurette: roundTo(fin, 2),
      edtaConsumed: consumed,
      edtaMolarity: mol,
      totalHardnessMgL: hardness,
      bufferAdded: true,
      source: 'manual',
      timestamp: new Date().toISOString(),
    };
    onChangeTrials([...trials, trial]);
    return null;
  };

  const handleUpdateTrial = (id: string, vals: Record<string, number>): string | null => {
    const init = vals.initialBurette ?? 0;
    const fin = vals.finalBurette ?? 0;
    const vs = vals.sampleVolume ?? 25;
    const mol = vals.edtaMolarity ?? 0.01;
    const check = validateBuretteInterval(init, fin, vs, mol);
    if (!check.valid) return check.errors[0];

    const consumed = roundTo(fin - init, 2);
    const hardness = calculateHardnessFromMolarity(consumed, mol, vs);
    onChangeTrials(
      trials.map((t) =>
        t.id === id
          ? {
              ...t,
              sampleVolume: vs,
              initialBurette: roundTo(init, 2),
              finalBurette: roundTo(fin, 2),
              edtaConsumed: consumed,
              edtaMolarity: mol,
              totalHardnessMgL: hardness,
            }
          : t
      )
    );
    return null;
  };

  const concordantIndices = useMemo(
    () => findConcordantIndices(trials.map((t) => t.edtaConsumed), 0.2),
    [trials]
  );
  const acceptedTrials = concordantIndices.length >= 2 ? concordantIndices.map((i) => trials[i]) : trials;

  const meanEdtaVolume =
    acceptedTrials.length > 0
      ? roundTo(acceptedTrials.reduce((s, t) => s + t.edtaConsumed, 0) / acceptedTrials.length, 2)
      : 0;
  const meanHardness =
    acceptedTrials.length > 0
      ? roundTo(acceptedTrials.reduce((s, t) => s + t.totalHardnessMgL, 0) / acceptedTrials.length, 2)
      : 0;

  const calcBlocks: CalculationStepBlock[] = useMemo(() => {
    if (acceptedTrials.length === 0) return [];
    const vs = acceptedTrials[0].sampleVolume;
    const medta = acceptedTrials[0].edtaMolarity;
    const nedta = roundTo(medta * 2, 4);
    const numeratorM = roundTo(meanEdtaVolume * medta * 100086, 2);
    const resultM = calculateHardnessFromMolarity(meanEdtaVolume, medta, vs);

    return [
      {
        title: `Total Hardness via EDTA Molarity (${
          concordantIndices.length >= 2 ? 'Mean of Concordant Trials' : 'Mean of Recorded Trials'
        })`,
        formula: 'Total Hardness (mg/L as CaCO3) = (V_EDTA × M_EDTA × 100,086) / Vs',
        variables: [
          `V_EDTA = ${formatFixed(meanEdtaVolume)} mL (mean EDTA consumed)`,
          `M_EDTA = ${formatFixed(medta, 4)} mol/L (EDTA molarity)`,
          `Vs     = ${formatFixed(vs, 1)} mL (water sample volume)`,
          'Molar mass of CaCO3 = 100.086 g/mol = 100,086 mg/mol',
        ],
        unitConversion:
          '1:1 EDTA:M2+ stoichiometry means 1 mol EDTA = 1 mol CaCO3. For 0.01 M EDTA, 1.00 mL corresponds to ~1.00 mg CaCO3.',
        substitution: `Total Hardness = (${formatFixed(meanEdtaVolume)} × ${formatFixed(medta, 4)} × 100,086) / ${formatFixed(vs, 1)}`,
        intermediate: `Total Hardness = ${formatFixed(numeratorM)} / ${formatFixed(vs, 1)}`,
        finalResult: `${formatFixed(resultM)} mg/L as CaCO3 (${classifyWaterHardness(resultM)})`,
      },
      {
        title: 'Equivalence Check Using Normality Relationship (N_EDTA = 2 × M_EDTA)',
        formula: 'Total Hardness (mg/L as CaCO3) = (V_EDTA × N_EDTA × 50,000) / Vs',
        variables: [
          `N_EDTA = 2 × M_EDTA = ${formatFixed(nedta, 4)} eq/L`,
          'Equivalent weight of CaCO3 = 50.0 g/eq (50,000 mg/eq)',
        ],
        unitConversion:
          'Molarity and normality must not be interchanged directly: divalent Ca2+/Mg2+ gives 2 equivalents per mole.',
        substitution: `Total Hardness = (${formatFixed(meanEdtaVolume)} × ${formatFixed(nedta, 4)} × 50,000) / ${formatFixed(vs, 1)}`,
        intermediate: `Total Hardness = ${formatFixed(roundTo(meanEdtaVolume * nedta * 50000, 2))} / ${formatFixed(vs, 1)}`,
        finalResult: `${formatFixed(roundTo((meanEdtaVolume * nedta * 50000) / vs, 2))} mg/L as CaCO3`,
      },
    ];
  }, [acceptedTrials, concordantIndices.length, meanEdtaVolume]);

  const simulatedCurve = useMemo(
    () =>
      generateHardnessCurve({
        sampleVolumeMl: sampleVolume,
        edtaMolarity,
        targetHardnessMgL: activePreset.totalHardnessMgL,
      }),
    [sampleVolume, edtaMolarity, activePreset.totalHardnessMgL]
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
            <h3 className="text-lg font-semibold text-slate-900">Laboratory Apparatus & Reagents</h3>
            <p className="text-xs text-slate-600 mt-0.5">
              Inspect glassware, pH 10 buffer, EDTA titrant, and Eriochrome Black T indicator.
            </p>
          </div>
          <ApparatusViewer items={metadata.apparatus} />
        </div>
      )}

      {activeSection === 'simulation' && (
        <div className="space-y-5">
          {/* Optional Chelation Demonstration Mode Toggle */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-3.5 rounded-lg border border-slate-200 bg-slate-50">
            <div className="flex items-start gap-2.5">
              <Layers className="w-4 h-4 text-teal-700 mt-0.5 shrink-0" />
              <div>
                <div className="text-xs font-semibold text-slate-900">
                  Ca2+ / Mg2+ Complexometric Chelation Explorer (Optional Study Mode)
                </div>
                <div className="text-xs text-slate-600">
                  Step through how NH4OH/NH4Cl buffer, EBT dye, and hexadentate EDTA interact at the molecular level.
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowChelationDemo((v) => !v)}
              className="px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-100 rounded text-xs font-medium text-slate-800 whitespace-nowrap self-start sm:self-auto"
            >
              {showChelationDemo ? 'Hide Molecular Demo' : 'Open Chelation Demo'}
            </button>
          </div>

          {showChelationDemo && (
            <div className="p-4 rounded-lg border border-teal-200 bg-teal-50/40 space-y-3">
              <div className="flex flex-wrap gap-1.5">
                {CHELATION_DEMO_STAGES.map((stg, idx) => (
                  <button
                    key={stg.title}
                    type="button"
                    onClick={() => setDemoStageIdx(idx)}
                    className={`px-3 py-1.5 rounded text-xs font-medium border transition-colors ${
                      demoStageIdx === idx
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    Stage {idx + 1}
                  </button>
                ))}
              </div>
              <div className="bg-white border border-slate-200 rounded-md p-4 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-sm font-semibold text-slate-900">
                    {CHELATION_DEMO_STAGES[demoStageIdx].title}
                  </h4>
                  <span className="text-xs font-mono text-teal-800 font-medium">
                    {CHELATION_DEMO_STAGES[demoStageIdx].badge}
                  </span>
                </div>
                <div className="font-mono text-xs bg-slate-50 border border-slate-200 rounded px-3 py-2 text-slate-900">
                  {CHELATION_DEMO_STAGES[demoStageIdx].species}
                </div>
                <p className="text-xs sm:text-sm text-slate-700">
                  {CHELATION_DEMO_STAGES[demoStageIdx].explanation}
                </p>
              </div>
            </div>
          )}

          {/* Digital Instrument Readout */}
          <MeasurementDisplay
            initialReading={initialReading}
            currentReading={currentReading}
            titrantConsumed={edtaConsumed}
            pH={titrationState.pH}
            pHLabel="Buffer pH (Target ~10.0)"
            endpointStatusText={
              !bufferAdded
                ? 'Buffer missing — add pH 10 NH4OH/NH4Cl buffer'
                : solutionVisual.isEndpointReached
                ? 'Clear sky-blue EBT endpoint reached'
                : `${titrationState.complexedPercent}% M2+ chelated · Free [M2+] remaining`
            }
            endpointReached={bufferAdded && solutionVisual.isEndpointReached}
            extraMetricLabel="Free M2+"
            extraMetricValue={`${formatFixed(titrationState.freeMetalFraction * 100, 1)}%`}
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Apparatus Stage */}
            <div className="lg:col-span-7 bg-slate-50 border border-slate-200 rounded-lg p-5 flex flex-col items-center justify-between min-h-[540px]">
              <div className="w-full flex items-center justify-between text-xs text-slate-500 mb-2">
                <span>
                  Titrant: <strong className="text-slate-800">Standard EDTA</strong>
                </span>
                <span className="font-mono tabular-nums">
                  M = {formatFixed(edtaMolarity, 3)} M · Vs = {sampleVolume} mL · pH {formatFixed(titrationState.pH)}
                </span>
              </div>

              <div className="flex flex-col items-center -space-y-4 my-auto">
                <VirtualBurette
                  currentReadingMl={currentReading}
                  titrantLabel="EDTA Titrant"
                  titrantColor="rgba(56, 189, 248, 0.30)"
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
                  sampleVolumeMl={sampleVolume + (bufferAdded ? bufferMl : 0)}
                  titrantAddedMl={edtaConsumed}
                  solutionColor={solutionVisual.color}
                  colorLabel={solutionVisual.colorLabel}
                  isSwirling={isSwirling}
                  onToggleSwirl={() => setIsSwirling((s) => !s)}
                  recentSplash={splashPulse}
                />
              </div>

              <div className="w-full mt-3 pt-3 border-t border-slate-200 text-[11px] text-slate-600 flex items-center justify-between">
                <span>
                  Target Buffer Window: <strong>pH 9.9 – 10.1</strong>
                </span>
                <span className={bufferAdded ? 'text-emerald-700 font-medium' : 'text-rose-700 font-medium'}>
                  {bufferAdded ? `● Buffer Active (${bufferMl} mL)` : '▲ Buffer Not Added'}
                </span>
              </div>
            </div>

            {/* Control Deck */}
            <div className="lg:col-span-5 space-y-4">
              <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-3">
                <h4 className="text-sm font-semibold text-slate-900">Sample, EDTA & Buffer Parameters</h4>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Water Sample Preset</label>
                  <select
                    value={presetId}
                    onChange={(e) => {
                      setPresetId(e.target.value);
                      handleReset(initialReading);
                    }}
                    className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900"
                  >
                    {HARDNESS_SAMPLE_PRESETS.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                  <p className="text-[11px] text-slate-500 mt-1">{activePreset.description}</p>
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-medium text-slate-700">Water Sample Volume (Vs)</span>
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
                    <label className="block text-xs font-medium text-slate-700 mb-1">EDTA Molarity (M)</label>
                    <input
                      type="number"
                      step="0.002"
                      min="0.002"
                      max="0.1"
                      value={edtaMolarity}
                      onChange={(e) => {
                        setEdtaMolarity(Math.max(0.002, parseFloat(e.target.value) || 0.01));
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

                {/* NH4OH-NH4Cl Buffer control */}
                <div className="pt-2 border-t border-slate-100 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700">NH4OH–NH4Cl Buffer (pH 10)</span>
                    <span className="font-mono tabular-nums text-slate-800">{bufferMl} mL</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <input
                      type="range"
                      min={1}
                      max={5}
                      step={1}
                      value={bufferMl}
                      onChange={(e) => setBufferMl(Number(e.target.value))}
                      className="flex-1 accent-teal-600"
                    />
                    <button
                      type="button"
                      onClick={() => setBufferAdded((b) => !b)}
                      className={`px-2.5 py-1 rounded text-xs font-medium border whitespace-nowrap ${
                        bufferAdded
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                          : 'bg-amber-50 border-amber-300 text-amber-900'
                      }`}
                    >
                      {bufferAdded ? 'Buffer Added' : 'Add Buffer'}
                    </button>
                  </div>
                </div>
              </div>

              <IndicatorPanel
                availableIndicators={['ebt']}
                selectedIndicator="ebt"
                allowSelection={false}
                dropsAdded={indicatorDrops}
                onAddDrop={() => setIndicatorDrops((d) => Math.min(6, d + 1))}
                onResetDrops={() => setIndicatorDrops(0)}
              />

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
                onRecordReading={handleRecordObservation}
                recordButtonLabel="Record EDTA Reading to Table"
                disableTitration={!bufferAdded || indicatorDrops === 0}
                disableReason={
                  !bufferAdded
                    ? 'Add pH 10 NH4OH–NH4Cl buffer before titrating.'
                    : 'Add at least 1 drop of Eriochrome Black T (EBT) indicator.'
                }
                buretteAtLimit={currentReading >= 50}
                currentReading={currentReading}
              />

              {recordedNotice && (
                <div className="p-3 rounded-md bg-teal-50 border border-teal-200 text-xs text-teal-950 font-medium">
                  {recordedNotice}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {activeSection === 'observations' && (
        <ObservationTable
          title="EDTA Complexometric Hardness Observation Table"
          subtitle="Record simulated or manual EDTA titration trials. Concordant readings within ±0.20 mL are automatically highlighted."
          columns={[
            { key: 'trialNumber', label: 'Trial' },
            { key: 'sampleVolume', label: 'Sample Vol (mL)', align: 'right' },
            { key: 'initialBurette', label: 'Initial Reading (mL)', align: 'right' },
            { key: 'finalBurette', label: 'Final Reading (mL)', align: 'right' },
            { key: 'edtaConsumed', label: 'EDTA Consumed (mL)', align: 'right' },
            { key: 'edtaMolarity', label: 'EDTA Molarity (M)', align: 'right' },
            { key: 'totalHardnessMgL', label: 'Total Hardness (mg/L as CaCO3)', align: 'right' },
          ]}
          rows={trials.map((t, idx) => ({
            id: t.id,
            trialNumber: t.trialNumber,
            isConcordant: concordantIndices.includes(idx),
            isValid: true,
            cells: {
              trialNumber: t.trialNumber,
              sampleVolume: t.sampleVolume,
              initialBurette: t.initialBurette,
              finalBurette: t.finalBurette,
              edtaConsumed: t.edtaConsumed,
              edtaMolarity: formatFixed(t.edtaMolarity, 4),
              totalHardnessMgL: t.totalHardnessMgL,
            },
            rawValues: {
              sampleVolume: t.sampleVolume,
              initialBurette: t.initialBurette,
              finalBurette: t.finalBurette,
              edtaMolarity: t.edtaMolarity,
            },
          }))}
          editableFields={[
            { key: 'sampleVolume', label: 'Sample Vs (mL)', step: '1', min: '1', max: '100' },
            { key: 'initialBurette', label: 'Initial (mL)', step: '0.01', min: '0', max: '50' },
            { key: 'finalBurette', label: 'Final (mL)', step: '0.01', min: '0', max: '50' },
            { key: 'edtaMolarity', label: 'EDTA Molarity (M)', step: '0.001', min: '0.001', max: '0.5' },
          ]}
          defaultNewValues={{
            sampleVolume,
            initialBurette: 0,
            finalBurette: roundTo(titrationState.vEq, 2),
            edtaMolarity,
          }}
          onAddManualTrial={handleAddManual}
          onUpdateTrial={handleUpdateTrial}
          onDeleteTrial={(id) =>
            onChangeTrials(trials.filter((t) => t.id !== id).map((t, i) => ({ ...t, trialNumber: i + 1 })))
          }
          onResetAll={() => onChangeTrials([])}
          onExportCsv={() => exportHardnessCsv(trials)}
          summaryBanner={
            trials.length > 0 && (
              <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-4 text-xs">
                <div>
                  <span className="text-slate-500">Classification: </span>
                  <strong className="text-slate-900">{classifyWaterHardness(meanHardness)}</strong>
                </div>
                <div className="flex items-center gap-5 font-mono tabular-nums">
                  <span>
                    Mean V_EDTA: <strong className="text-slate-900">{formatFixed(meanEdtaVolume)} mL</strong>
                  </span>
                  <span>
                    Mean Total Hardness: <strong className="text-teal-800">{formatFixed(meanHardness)} mg/L as CaCO3</strong>
                  </span>
                </div>
              </div>
            )
          }
        />
      )}

      {activeSection === 'calculations' && (
        <CalculationPanel
          heading="Step-by-Step EDTA Hardness Calculation"
          description="Demonstrates both the EDTA molarity equation (100,086 factor) and the equivalent normality form (50,000 factor)."
          hasData={acceptedTrials.length > 0}
          blocks={calcBlocks}
        />
      )}

      {activeSection === 'graphs' && (
        <div className="space-y-5">
          <div>
            <h3 className="text-lg font-semibold text-slate-900">Graphical Analysis</h3>
            <p className="text-xs text-slate-600 mt-0.5">
              Complexometric metal-ion chelation curve and experimental trial-wise hardness comparison.
            </p>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
            <ScientificLineGraph
              config={{
                title: 'Complexometric Titration: EDTA Volume vs. Remaining Free [M2+] %',
                subtitle: `${activePreset.label} (${sampleVolume} mL, ${formatFixed(edtaMolarity, 3)} M EDTA)`,
                dataSourceLabel: 'Model-Generated Simulation Curve',
                data: simulatedCurve.map((pt) => ({
                  volumeAdded: pt.volumeAdded,
                  freeMetalPct: pt.freeMetalFraction ?? 0,
                })),
                xKey: 'volumeAdded',
                xLabel: 'EDTA Volume Added (mL)',
                yLabel: 'Uncomplexed Free M2+ (%)',
                yDomain: [0, 100],
                lines: [
                  { dataKey: 'freeMetalPct', name: 'Free Ca2+/Mg2+ Remaining (%)', color: '#7C3AED' },
                ],
                referenceX: {
                  value: roundTo(titrationState.vEq, 2),
                  label: `Blue Endpoint (${formatFixed(titrationState.vEq, 1)} mL)`,
                  color: '#2563EB',
                },
              }}
            />

            <ScientificBarGraph
              config={{
                title: 'Trial-Wise Total Hardness & EDTA Consumption',
                subtitle: 'Calculated Total Hardness (mg/L as CaCO3) from recorded trials',
                dataSourceLabel: 'Actual Recorded Observation Data',
                data: trials.map((t) => ({
                  trial: `Trial ${t.trialNumber}`,
                  hardness: t.totalHardnessMgL,
                })),
                xKey: 'trial',
                xLabel: 'Observation Trial',
                yLabel: 'Total Hardness (mg/L as CaCO3)',
                bars: [{ dataKey: 'hardness', name: 'Total Hardness (mg/L)', color: '#0F766E' }],
              }}
            />
          </div>
        </div>
      )}

      {activeSection === 'result' && (
        <ResultPanel
          mode="result"
          hasValidData={acceptedTrials.length > 0}
          resultStatement={`The total hardness of the given water sample is ${formatFixed(meanHardness, 2)} mg/L as CaCO3.`}
          secondaryDetails={`Water Quality Classification: ${classifyWaterHardness(
            meanHardness
          )} · Based on mean EDTA volume ${formatFixed(meanEdtaVolume)} mL (${formatFixed(edtaMolarity, 4)} M).`}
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
          hasValidData={acceptedTrials.length > 0}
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
