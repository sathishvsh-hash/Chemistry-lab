import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, CheckCircle2, Settings2 } from 'lucide-react';
import { EXPERIMENTS_CONTENT } from '../data/experimentsContent';
import {
  ACIDITY_SAMPLE_PRESETS,
  calculateAcidityMgL,
  computeAcidityPh,
  DEFAULT_ACIDITY_PROTOCOL,
  generateAcidityCurve,
} from '../chemistry/acidityCalculations';
import { getSolutionVisualColor, IndicatorType } from '../chemistry/indicators';
import { advanceBuretteReading, getDeliveryConfig } from '../chemistry/titrationModels';
import { CACO3_EQUIVALENT_FACTOR_MG, formatFixed, roundTo } from '../chemistry/units';
import { findConcordantIndices, validateBuretteInterval } from '../chemistry/validation';
import { exportAcidityCsv } from '../services/csvExport';
import {
  AcidityProtocolConfig,
  ExperimentSectionId,
  ExperimentStatus,
  VivaProgress,
} from '../types/experimentTypes';
import { AcidityTrial, DeliverySpeed } from '../types/observationTypes';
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

interface AcidityExperimentProps {
  trials: AcidityTrial[];
  onChangeTrials: (trials: AcidityTrial[]) => void;
  protocol: AcidityProtocolConfig;
  onChangeProtocol: (config: AcidityProtocolConfig) => void;
  conclusion: string;
  onChangeConclusion: (text: string) => void;
  status: ExperimentStatus;
  onMarkCompleted: () => void;
  onOpenReport: () => void;
  vivaProgress: VivaProgress;
  onUpdateViva: (next: VivaProgress) => void;
  onSimulationStarted: () => void;
}

export const AcidityExperiment: React.FC<AcidityExperimentProps> = ({
  trials,
  onChangeTrials,
  protocol,
  onChangeProtocol,
  conclusion,
  onChangeConclusion,
  status,
  onMarkCompleted,
  onOpenReport,
  vivaProgress,
  onUpdateViva,
  onSimulationStarted,
}) => {
  const metadata = EXPERIMENTS_CONTENT.acidity;
  const [activeSection, setActiveSection] = useState<ExperimentSectionId>('introduction');
  const [visitedSections, setVisitedSections] = useState<ExperimentSectionId[]>(['introduction']);

  // Simulation parameters
  const [presetId, setPresetId] = useState(ACIDITY_SAMPLE_PRESETS[0].id);
  const activePreset = ACIDITY_SAMPLE_PRESETS.find((p) => p.id === presetId) ?? ACIDITY_SAMPLE_PRESETS[0];
  const [sampleVolume, setSampleVolume] = useState<number>(25);
  const [titrantNormality, setTitrantNormality] = useState<number>(protocol.normality || 0.02);
  const [initialReading, setInitialReading] = useState<number>(0);
  const [currentReading, setCurrentReading] = useState<number>(0);
  const [initialPhOverride, setInitialPhOverride] = useState<number>(activePreset.initialPh);
  const [selectedIndicator, setSelectedIndicator] = useState<IndicatorType>('phenolphthalein');
  const [indicatorDrops, setIndicatorDrops] = useState<number>(2);
  const [deliverySpeed, setDeliverySpeed] = useState<DeliverySpeed>('slow');
  const [isSwirling, setIsSwirling] = useState<boolean>(true);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [hasStarted, setHasStarted] = useState<boolean>(false);
  const [splashPulse, setSplashPulse] = useState<boolean>(false);
  const [recordedNotice, setRecordedNotice] = useState<string | null>(null);

  // Instructor protocol form state
  const [showInstructorPanel, setShowInstructorPanel] = useState(false);
  const [instForm, setInstForm] = useState<AcidityProtocolConfig>(protocol);

  const handleSelectSection = (sec: ExperimentSectionId) => {
    setActiveSection(sec);
    setVisitedSections((prev) => (prev.includes(sec) ? prev : [...prev, sec]));
  };

  // Sync preset initial pH when sample preset changes
  const handleSelectPreset = (id: string) => {
    const found = ACIDITY_SAMPLE_PRESETS.find((p) => p.id === id);
    if (found) {
      setPresetId(id);
      setInitialPhOverride(found.initialPh);
      handleResetBurette(initialReading);
    }
  };

  const titrantConsumed = Math.max(0, roundTo(currentReading - initialReading, 2));

  // Effective acidity target adjusted if user varies initial pH slightly
  const effectiveTotalAcidity = activePreset.totalAcidityMgL;
  const effectiveMineralAcidity =
    initialPhOverride < 4.4 ? Math.max(activePreset.mineralAcidityMgL, (4.5 - initialPhOverride) * 22) : 0;

  const expectedEqVolume =
    selectedIndicator === 'methyl_orange' && effectiveMineralAcidity > 0
      ? (effectiveMineralAcidity * sampleVolume) / (titrantNormality * protocol.equivalentFactor)
      : (effectiveTotalAcidity * sampleVolume) / (titrantNormality * protocol.equivalentFactor);

  const nearEndpoint = Math.abs(titrantConsumed - expectedEqVolume) <= 1.2;

  const currentPh = computeAcidityPh({
    volumeAddedMl: titrantConsumed,
    sampleVolumeMl: sampleVolume,
    titrantNormality,
    initialPh: initialPhOverride,
    totalAcidityMgL: effectiveTotalAcidity,
    mineralAcidityMgL: effectiveMineralAcidity,
  });

  const solutionVisual = getSolutionVisualColor({
    indicator: selectedIndicator,
    indicatorDrops,
    pH: currentPh,
  });

  const protocolBlocked = protocol.mode === 'instructor_na2co3' && !protocol.instructorConfigured;

  // Timer loop for active burette flow
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isRunning || isPaused || protocolBlocked) {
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
  }, [isRunning, isPaused, deliverySpeed, nearEndpoint, protocolBlocked]);

  const handleStart = () => {
    if (protocolBlocked) return;
    setHasStarted(true);
    setIsRunning(true);
    setIsPaused(false);
    setRecordedNotice(null);
    onSimulationStarted();
  };

  const handlePause = () => {
    setIsPaused(true);
  };

  const handleContinue = () => {
    if (protocolBlocked) return;
    setIsRunning(true);
    setIsPaused(false);
  };

  const handleSingleDrop = () => {
    if (protocolBlocked) return;
    if (!hasStarted) {
      setHasStarted(true);
      onSimulationStarted();
    }
    setCurrentReading((prev) => advanceBuretteReading(prev, 0.05).nextReadingMl);
    setSplashPulse((p) => !p);
  };

  const handleResetBurette = (startVal = initialReading) => {
    setIsRunning(false);
    setIsPaused(false);
    setHasStarted(false);
    setCurrentReading(startVal);
    setRecordedNotice(null);
  };

  const handleRecordObservation = () => {
    const val = validateBuretteInterval(initialReading, currentReading, sampleVolume, titrantNormality);
    if (!val.valid) {
      setRecordedNotice(val.errors[0]);
      return;
    }
    const consumed = roundTo(currentReading - initialReading, 2);
    const acidity = calculateAcidityMgL(consumed, titrantNormality, sampleVolume, protocol.equivalentFactor);
    const newTrial: AcidityTrial = {
      id: `ac-${Date.now()}`,
      trialNumber: trials.length + 1,
      initialBurette: roundTo(initialReading, 2),
      finalBurette: roundTo(currentReading, 2),
      volumeConsumed: consumed,
      sampleVolume,
      normality: titrantNormality,
      acidityMgL: acidity,
      source: 'simulation',
      protocolLabel: protocol.mode === 'conventional_naoh' ? 'Conventional NaOH' : 'Instructor Na2CO3',
      endpointPh: currentPh,
      timestamp: new Date().toISOString(),
    };
    onChangeTrials([...trials, newTrial]);
    setRecordedNotice(
      `Recorded Trial #${newTrial.trialNumber}: V = ${formatFixed(consumed)} mL → ${formatFixed(acidity)} mg/L as CaCO3.`
    );
  };

  // Observation Table handlers
  const handleAddManual = (vals: Record<string, number>): string | null => {
    const init = vals.initialBurette ?? 0;
    const fin = vals.finalBurette ?? 0;
    const vs = vals.sampleVolume ?? 25;
    const norm = vals.normality ?? 0.02;
    const check = validateBuretteInterval(init, fin, vs, norm);
    if (!check.valid) return check.errors[0];

    const vol = roundTo(fin - init, 2);
    const acidity = calculateAcidityMgL(vol, norm, vs, protocol.equivalentFactor);
    const next: AcidityTrial = {
      id: `ac-${Date.now()}`,
      trialNumber: trials.length + 1,
      initialBurette: roundTo(init, 2),
      finalBurette: roundTo(fin, 2),
      volumeConsumed: vol,
      sampleVolume: vs,
      normality: norm,
      acidityMgL: acidity,
      source: 'manual',
      protocolLabel: protocol.mode === 'conventional_naoh' ? 'Conventional NaOH' : 'Instructor Na2CO3',
      endpointPh: protocol.targetEndpointPh,
      timestamp: new Date().toISOString(),
    };
    onChangeTrials([...trials, next]);
    return null;
  };

  const handleUpdateTrial = (id: string, vals: Record<string, number>): string | null => {
    const init = vals.initialBurette ?? 0;
    const fin = vals.finalBurette ?? 0;
    const vs = vals.sampleVolume ?? 25;
    const norm = vals.normality ?? 0.02;
    const check = validateBuretteInterval(init, fin, vs, norm);
    if (!check.valid) return check.errors[0];

    const vol = roundTo(fin - init, 2);
    const acidity = calculateAcidityMgL(vol, norm, vs, protocol.equivalentFactor);
    onChangeTrials(
      trials.map((t) =>
        t.id === id
          ? {
              ...t,
              initialBurette: roundTo(init, 2),
              finalBurette: roundTo(fin, 2),
              volumeConsumed: vol,
              sampleVolume: vs,
              normality: norm,
              acidityMgL: acidity,
            }
          : t
      )
    );
    return null;
  };

  const handleDeleteTrial = (id: string) => {
    const filtered = trials.filter((t) => t.id !== id).map((t, i) => ({ ...t, trialNumber: i + 1 }));
    onChangeTrials(filtered);
  };

  const concordantIndices = useMemo(
    () => findConcordantIndices(trials.map((t) => t.volumeConsumed), 0.2),
    [trials]
  );

  const acceptedTrials =
    concordantIndices.length >= 2 ? concordantIndices.map((idx) => trials[idx]) : trials;

  const meanVolume =
    acceptedTrials.length > 0
      ? roundTo(acceptedTrials.reduce((s, t) => s + t.volumeConsumed, 0) / acceptedTrials.length, 2)
      : 0;

  const meanAcidity =
    acceptedTrials.length > 0
      ? roundTo(acceptedTrials.reduce((s, t) => s + t.acidityMgL, 0) / acceptedTrials.length, 2)
      : 0;

  // Protocol configuration banner (visible in relevant sections)
  const protocolBanner = (
    <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <div className="text-xs font-semibold text-slate-900">
            Scientific Protocol Mode:{' '}
            <span className="text-teal-700">
              {protocol.mode === 'conventional_naoh'
                ? 'Conventional Validated Method (Standard NaOH)'
                : 'Instructor-Configured Na2CO3 Method'}
            </span>
          </div>
          <p className="text-xs text-slate-600 mt-0.5">
            Conventional determination of water acidity uses standard NaOH (endpoint ~pH 8.3). Sodium carbonate is normally a primary standard for standardizing acids.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center p-1 bg-white border border-slate-200 rounded-md">
            <button
              type="button"
              onClick={() => {
                onChangeProtocol({ ...DEFAULT_ACIDITY_PROTOCOL, mode: 'conventional_naoh' });
                setTitrantNormality(DEFAULT_ACIDITY_PROTOCOL.normality);
              }}
              className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                protocol.mode === 'conventional_naoh'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Standard NaOH (Default)
            </button>
            <button
              type="button"
              onClick={() => {
                onChangeProtocol({ ...protocol, mode: 'instructor_na2co3' });
                setShowInstructorPanel(true);
              }}
              className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                protocol.mode === 'instructor_na2co3'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Instructor Na2CO3 Mode
            </button>
          </div>
        </div>
      </div>

      {protocol.mode === 'instructor_na2co3' && !protocol.instructorConfigured && (
        <div className="p-3 rounded-md bg-amber-50 border border-amber-300 flex items-start gap-2.5 text-xs text-amber-950">
          <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div className="font-semibold">Scientific Protocol Warning — Configuration Required</div>
            <p>
              Sodium carbonate (Na2CO3) is not an interchangeable standard titrant with NaOH for conventional water acidity without a validated stoichiometric procedure. Configure the instructor-validated procedure, concentration, reaction equation, and endpoint pH below before running this mode.
            </p>
          </div>
        </div>
      )}

      {protocol.mode === 'instructor_na2co3' && (
        <div className="pt-1">
          <button
            type="button"
            onClick={() => {
              setInstForm(protocol);
              setShowInstructorPanel((s) => !s);
            }}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-800 hover:text-teal-900"
          >
            <Settings2 className="w-3.5 h-3.5" />
            <span>{showInstructorPanel ? 'Hide Instructor Protocol Settings' : 'Configure Instructor Na2CO3 Protocol'}</span>
          </button>

          {showInstructorPanel && (
            <div className="mt-3 p-4 bg-white border border-slate-200 rounded-md space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Validated Titrant Name</label>
                  <input
                    type="text"
                    value={instForm.titrantName}
                    onChange={(e) => setInstForm({ ...instForm, titrantName: e.target.value })}
                    placeholder="e.g., Standard Na2CO3 (0.02 N)"
                    className="w-full rounded border border-slate-300 px-2.5 py-1.5"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Normality (eq/L)</label>
                  <input
                    type="number"
                    step="0.005"
                    min="0.005"
                    max="1"
                    value={instForm.normality}
                    onChange={(e) =>
                      setInstForm({ ...instForm, normality: parseFloat(e.target.value) || 0.02 })
                    }
                    className="w-full rounded border border-slate-300 px-2.5 py-1.5 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Target Endpoint pH</label>
                  <input
                    type="number"
                    step="0.1"
                    min="3.5"
                    max="10.5"
                    value={instForm.targetEndpointPh}
                    onChange={(e) =>
                      setInstForm({ ...instForm, targetEndpointPh: parseFloat(e.target.value) || 8.3 })
                    }
                    className="w-full rounded border border-slate-300 px-2.5 py-1.5 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">CaCO3 Equivalent Factor</label>
                  <input
                    type="number"
                    step="100"
                    min="1000"
                    value={instForm.equivalentFactor}
                    onChange={(e) =>
                      setInstForm({
                        ...instForm,
                        equivalentFactor: parseFloat(e.target.value) || CACO3_EQUIVALENT_FACTOR_MG,
                      })
                    }
                    className="w-full rounded border border-slate-300 px-2.5 py-1.5 font-mono"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-medium text-slate-700 mb-1">Validated Reaction Equation</label>
                  <input
                    type="text"
                    value={instForm.reactionEquation}
                    onChange={(e) => setInstForm({ ...instForm, reactionEquation: e.target.value })}
                    className="w-full rounded border border-slate-300 px-2.5 py-1.5 font-mono"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-medium text-slate-700 mb-1">Validated Procedure Note</label>
                  <textarea
                    rows={2}
                    value={instForm.procedureNote}
                    onChange={(e) => setInstForm({ ...instForm, procedureNote: e.target.value })}
                    className="w-full rounded border border-slate-300 px-2.5 py-1.5"
                  />
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const updated: AcidityProtocolConfig = {
                      ...instForm,
                      mode: 'instructor_na2co3',
                      titrantFormula: 'Na2CO3',
                      instructorConfigured: true,
                    };
                    onChangeProtocol(updated);
                    setTitrantNormality(updated.normality);
                    setShowInstructorPanel(false);
                  }}
                  className="px-3.5 py-1.5 bg-teal-600 hover:bg-teal-700 text-white text-xs font-medium rounded whitespace-nowrap"
                >
                  Save & Validate Instructor Protocol
                </button>
                {protocol.instructorConfigured && (
                  <span className="inline-flex items-center gap-1 text-xs text-emerald-700 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Protocol validated
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );

  // Build calculation step blocks
  const calcBlocks: CalculationStepBlock[] = useMemo(() => {
    if (acceptedTrials.length === 0) return [];
    const sampleVol = acceptedTrials[0].sampleVolume;
    const norm = acceptedTrials[0].normality;
    const factor = protocol.equivalentFactor;
    const numerator = roundTo(meanVolume * norm * factor, 2);
    const result = calculateAcidityMgL(meanVolume, norm, sampleVol, factor);

    return [
      {
        title: `Total Acidity Calculation (${
          concordantIndices.length >= 2 ? 'Mean of Concordant Trials' : 'Mean of Recorded Trials'
        })`,
        formula: `Acidity (mg/L as CaCO3) = (V × N × ${factor.toLocaleString()}) / Vs`,
        variables: [
          `V  = ${formatFixed(meanVolume, 2)} mL (mean volume of ${protocol.titrantFormula} consumed)`,
          `N  = ${formatFixed(norm, 4)} eq/L (normality of titrant)`,
          `Vs = ${formatFixed(sampleVol, 1)} mL (water sample volume)`,
          `Equivalent weight of CaCO3 = 50 g/eq (${factor.toLocaleString()} mg/eq)`,
        ],
        unitConversion:
          'Normality (eq/L) × Volume (mL) gives milli-equivalents (meq). Multiplying by 50 mg/meq and dividing by Vs (mL) × (1 L / 1000 mL) yields mg/L as CaCO3.',
        substitution: `Acidity = (${formatFixed(meanVolume)} × ${formatFixed(norm, 4)} × ${factor.toLocaleString()}) / ${formatFixed(sampleVol, 1)}`,
        intermediate: `Acidity = ${formatFixed(numerator, 2)} / ${formatFixed(sampleVol, 1)}`,
        finalResult: `${formatFixed(result, 2)} mg/L as CaCO3`,
      },
    ];
  }, [acceptedTrials, concordantIndices.length, meanVolume, protocol]);

  const simulatedCurve = useMemo(
    () =>
      generateAcidityCurve({
        sampleVolumeMl: sampleVolume,
        titrantNormality,
        initialPh: initialPhOverride,
        totalAcidityMgL: effectiveTotalAcidity,
        mineralAcidityMgL: effectiveMineralAcidity,
      }),
    [sampleVolume, titrantNormality, initialPhOverride, effectiveTotalAcidity, effectiveMineralAcidity]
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
        <ExperimentTextSections
          section={activeSection}
          metadata={metadata}
          extraBanner={
            activeSection === 'introduction' || activeSection === 'theory' || activeSection === 'procedure'
              ? protocolBanner
              : undefined
          }
        />
      )}

      {activeSection === 'apparatus' && (
        <div className="space-y-4">
          <div>
            <h3 className="text-lg font-semibold text-slate-900">Laboratory Apparatus & Reagents</h3>
            <p className="text-xs text-slate-600 mt-0.5">
              Select any instrument to inspect its laboratory specification and volumetric role.
            </p>
          </div>
          <ApparatusViewer items={metadata.apparatus} />
        </div>
      )}

      {activeSection === 'simulation' && (
        <div className="space-y-5">
          {protocolBanner}

          {/* Digital Measurement Header */}
          <MeasurementDisplay
            initialReading={initialReading}
            currentReading={currentReading}
            titrantConsumed={titrantConsumed}
            pH={currentPh}
            endpointStatusText={
              solutionVisual.isEndpointReached
                ? `${selectedIndicator === 'phenolphthalein' ? 'Pink' : 'Yellow'} endpoint achieved near pH ${formatFixed(currentPh)}`
                : `Target endpoint ~pH ${selectedIndicator === 'phenolphthalein' ? '8.30' : '4.30'}`
            }
            endpointReached={solutionVisual.isEndpointReached}
            extraMetricLabel="Est. Eq. Vol"
            extraMetricValue={`${formatFixed(expectedEqVolume, 2)} mL`}
          />

          {/* Main 2-Zone Workstation */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Left/Center Visual Apparatus Stage (7 cols) */}
            <div className="lg:col-span-7 bg-slate-50 border border-slate-200 rounded-lg p-5 flex flex-col items-center justify-between min-h-[540px]">
              <div className="w-full flex items-center justify-between text-xs text-slate-500 mb-2">
                <span>
                  Titrant: <strong className="text-slate-800">{protocol.mode === 'conventional_naoh' ? 'Standard NaOH' : protocol.titrantName}</strong>
                </span>
                <span className="font-mono tabular-nums">
                  N = {formatFixed(titrantNormality, 3)} N · Vs = {sampleVolume} mL
                </span>
              </div>

              <div className="flex flex-col items-center -space-y-4 my-auto">
                <VirtualBurette
                  currentReadingMl={currentReading}
                  titrantLabel={protocol.mode === 'conventional_naoh' ? 'NaOH Titrant' : protocol.titrantFormula}
                  stopcockOpen={isRunning && !isPaused}
                  onToggleStopcock={() => {
                    if (!hasStarted) handleStart();
                    else if (isPaused) handleContinue();
                    else handlePause();
                  }}
                  isDropping={isRunning && !isPaused}
                />

                <VirtualFlask
                  sampleVolumeMl={sampleVolume}
                  titrantAddedMl={titrantConsumed}
                  solutionColor={solutionVisual.color}
                  colorLabel={solutionVisual.colorLabel}
                  isSwirling={isSwirling}
                  onToggleSwirl={() => setIsSwirling((s) => !s)}
                  recentSplash={splashPulse}
                />
              </div>

              <div className="w-full mt-3 pt-3 border-t border-slate-200 text-[11px] text-slate-600">
                Simplified acid-neutralization model: assumes dilute mineral + dissolved carbonic acid buffering (pKa1 = 6.35). Real natural water may include hydrolyzing salts and organic acids.
              </div>
            </div>

            {/* Right Parameter & Control Deck (5 cols) */}
            <div className="lg:col-span-5 space-y-4">
              {/* Sample & Titrant Parameters */}
              <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-3.5">
                <h4 className="text-sm font-semibold text-slate-900">Sample & Reagent Parameters</h4>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Water Sample Preset</label>
                  <select
                    value={presetId}
                    onChange={(e) => handleSelectPreset(e.target.value)}
                    className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900"
                  >
                    {ACIDITY_SAMPLE_PRESETS.map((p) => (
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
                    <span className="font-mono tabular-nums font-semibold text-slate-900">{sampleVolume} mL</span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={50}
                    step={5}
                    value={sampleVolume}
                    onChange={(e) => {
                      setSampleVolume(Number(e.target.value));
                      handleResetBurette(initialReading);
                    }}
                    className="w-full accent-teal-600"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Titrant Normality (N)
                    </label>
                    <input
                      type="number"
                      step="0.005"
                      min="0.005"
                      max="0.5"
                      value={titrantNormality}
                      onChange={(e) => {
                        setTitrantNormality(Math.max(0.005, parseFloat(e.target.value) || 0.02));
                        handleResetBurette(initialReading);
                      }}
                      className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs font-mono tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Initial Burette (mL)
                    </label>
                    <input
                      type="number"
                      step="0.5"
                      min="0"
                      max="25"
                      value={initialReading}
                      onChange={(e) => {
                        const val = Math.min(25, Math.max(0, parseFloat(e.target.value) || 0));
                        setInitialReading(val);
                        handleResetBurette(val);
                      }}
                      className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs font-mono tabular-nums"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-medium text-slate-700">Initial Sample pH</span>
                    <span className="font-mono tabular-nums font-semibold text-slate-900">
                      pH {formatFixed(initialPhOverride, 1)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={2.5}
                    max={6.8}
                    step={0.1}
                    value={initialPhOverride}
                    onChange={(e) => setInitialPhOverride(Number(e.target.value))}
                    className="w-full accent-teal-600"
                  />
                </div>
              </div>

              <IndicatorPanel
                availableIndicators={['phenolphthalein', 'methyl_orange']}
                selectedIndicator={selectedIndicator}
                onSelectIndicator={setSelectedIndicator}
                dropsAdded={indicatorDrops}
                onAddDrop={() => setIndicatorDrops((d) => Math.min(6, d + 1))}
                onResetDrops={() => setIndicatorDrops(0)}
              />

              <TitrationControls
                isRunning={isRunning}
                isPaused={isPaused}
                hasStarted={hasStarted}
                onStart={handleStart}
                onPause={handlePause}
                onContinue={handleContinue}
                onReset={() => handleResetBurette(initialReading)}
                onSingleDrop={handleSingleDrop}
                deliverySpeed={deliverySpeed}
                onChangeSpeed={setDeliverySpeed}
                isSwirling={isSwirling}
                onToggleSwirl={() => setIsSwirling((s) => !s)}
                onRecordReading={handleRecordObservation}
                recordButtonLabel="Record Burette Reading to Table"
                disableTitration={protocolBlocked}
                disableReason="Configure Instructor Na2CO3 protocol above or switch back to Standard NaOH mode."
                buretteAtLimit={currentReading >= 50}
                currentReading={currentReading}
              />

              {recordedNotice && (
                <div className="p-3 rounded-md bg-teal-50 border border-teal-200 text-xs text-teal-900 font-medium">
                  {recordedNotice}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {activeSection === 'observations' && (
        <ObservationTable
          title="Acidity Titration Observation Table"
          subtitle="Record simulated trials or enter manual readings. Readings within ±0.20 mL are highlighted as concordant."
          columns={[
            { key: 'trialNumber', label: 'Trial' },
            { key: 'initialBurette', label: 'Initial Reading (mL)', align: 'right' },
            { key: 'finalBurette', label: 'Final Reading (mL)', align: 'right' },
            { key: 'volumeConsumed', label: 'Titrant Consumed (mL)', align: 'right' },
            { key: 'sampleVolume', label: 'Sample Vol (mL)', align: 'right' },
            { key: 'normality', label: 'Normality (N)', align: 'right' },
            { key: 'acidityMgL', label: 'Acidity (mg/L as CaCO3)', align: 'right' },
          ]}
          rows={trials.map((t, idx) => ({
            id: t.id,
            trialNumber: t.trialNumber,
            isConcordant: concordantIndices.includes(idx),
            isValid: true,
            cells: {
              trialNumber: t.trialNumber,
              initialBurette: t.initialBurette,
              finalBurette: t.finalBurette,
              volumeConsumed: t.volumeConsumed,
              sampleVolume: t.sampleVolume,
              normality: formatFixed(t.normality, 4),
              acidityMgL: t.acidityMgL,
            },
            rawValues: {
              initialBurette: t.initialBurette,
              finalBurette: t.finalBurette,
              sampleVolume: t.sampleVolume,
              normality: t.normality,
            },
          }))}
          editableFields={[
            { key: 'initialBurette', label: 'Initial (mL)', step: '0.01', min: '0', max: '50' },
            { key: 'finalBurette', label: 'Final (mL)', step: '0.01', min: '0', max: '50' },
            { key: 'sampleVolume', label: 'Sample Vs (mL)', step: '1', min: '1', max: '100' },
            { key: 'normality', label: 'Normality (N)', step: '0.001', min: '0.001', max: '2' },
          ]}
          defaultNewValues={{
            initialBurette: 0,
            finalBurette: roundTo(expectedEqVolume, 2),
            sampleVolume,
            normality: titrantNormality,
          }}
          onAddManualTrial={handleAddManual}
          onUpdateTrial={handleUpdateTrial}
          onDeleteTrial={handleDeleteTrial}
          onResetAll={() => onChangeTrials([])}
          onExportCsv={() => exportAcidityCsv(trials)}
          summaryBanner={
            trials.length > 0 && (
              <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-4 text-xs">
                <div>
                  <span className="text-slate-500">Concordant Selection: </span>
                  <span className="font-semibold text-slate-900">
                    {concordantIndices.length >= 2
                      ? `${concordantIndices.length} concordant trials accepted`
                      : 'All recorded trials averaged (record ≥2 trials within ±0.20 mL for concordant pairing)'}
                  </span>
                </div>
                <div className="flex items-center gap-5 font-mono tabular-nums">
                  <span>
                    Mean Volume: <strong className="text-slate-900">{formatFixed(meanVolume)} mL</strong>
                  </span>
                  <span>
                    Mean Acidity: <strong className="text-teal-800">{formatFixed(meanAcidity)} mg/L as CaCO3</strong>
                  </span>
                </div>
              </div>
            )
          }
        />
      )}

      {activeSection === 'calculations' && (
        <CalculationPanel
          heading="Step-by-Step Acidity Calculation"
          description="Equivalent-based calculation using CaCO3 equivalent weight = 50 g/eq (50,000 mg/eq)."
          hasData={acceptedTrials.length > 0}
          blocks={calcBlocks}
        />
      )}

      {activeSection === 'graphs' && (
        <div className="space-y-5">
          <div>
            <h3 className="text-lg font-semibold text-slate-900">Graphical Analysis</h3>
            <p className="text-xs text-slate-600 mt-0.5">
              Titration curve generated from the simplified neutralization model alongside recorded trial comparisons.
            </p>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
            <ScientificLineGraph
              config={{
                title: 'Titration Curve: Titrant Volume vs. pH',
                subtitle: `${activePreset.label} (${sampleVolume} mL, ${formatFixed(titrantNormality, 3)} N)`,
                dataSourceLabel: 'Model-Generated Simulation Curve',
                data: simulatedCurve.map((pt) => ({
                  volumeAdded: pt.volumeAdded,
                  pH: pt.pH,
                })),
                xKey: 'volumeAdded',
                xLabel: 'Titrant Volume Added (mL)',
                yLabel: 'Solution pH',
                yDomain: [2, 13],
                lines: [{ dataKey: 'pH', name: 'Simulated Solution pH', color: '#0F766E' }],
                referenceX: {
                  value: roundTo(expectedEqVolume, 2),
                  label: `Endpoint (${formatFixed(expectedEqVolume, 1)} mL)`,
                  color: '#DC2626',
                },
              }}
            />

            <ScientificBarGraph
              config={{
                title: 'Trial-Wise Acidity Comparison',
                subtitle: 'Calculated acidity (mg/L as CaCO3) from student observation trials',
                dataSourceLabel: 'Actual Recorded Observation Data',
                data: trials.map((t) => ({
                  trial: `Trial ${t.trialNumber}`,
                  acidityMgL: t.acidityMgL,
                })),
                xKey: 'trial',
                xLabel: 'Observation Trial',
                yLabel: 'Acidity (mg/L as CaCO3)',
                bars: [{ dataKey: 'acidityMgL', name: 'Acidity (mg/L as CaCO3)', color: '#0F2942' }],
              }}
            />
          </div>
        </div>
      )}

      {activeSection === 'result' && (
        <ResultPanel
          mode="result"
          hasValidData={acceptedTrials.length > 0}
          resultStatement={`The acidity of the given water sample is ${formatFixed(meanAcidity, 2)} mg/L as CaCO3.`}
          secondaryDetails={`Based on ${acceptedTrials.length} accepted trial(s) using ${protocol.titrantName} (${formatFixed(titrantNormality, 4)} N) with a mean titrant consumption of ${formatFixed(meanVolume, 2)} mL.`}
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
          resultStatement={`The acidity of the given water sample is ${formatFixed(meanAcidity, 2)} mg/L as CaCO3.`}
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
