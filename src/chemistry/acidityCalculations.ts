import { AcidityProtocolConfig } from '../types/experimentTypes';
import { TitrationCurvePoint } from '../types/observationTypes';
import { CACO3_EQUIVALENT_FACTOR_MG, clamp, roundTo } from './units';

export interface AciditySamplePreset {
  id: string;
  label: string;
  description: string;
  initialPh: number;
  mineralAcidityMgL: number;
  co2AcidityMgL: number;
  totalAcidityMgL: number;
}

export const ACIDITY_SAMPLE_PRESETS: AciditySamplePreset[] = [
  {
    id: 'surface_water',
    label: 'Sample A — Moderately Acidic Surface Water',
    description: 'Contains dissolved CO2 and weak organic acidity (initial pH 5.1, negligible mineral acid).',
    initialPh: 5.1,
    mineralAcidityMgL: 0,
    co2AcidityMgL: 64.0,
    totalAcidityMgL: 64.0,
  },
  {
    id: 'industrial_effluent',
    label: 'Sample B — Dilute Acidic Industrial Wash Water',
    description: 'Contains trace mineral acid plus dissolved carbonic acid (initial pH 3.3).',
    initialPh: 3.3,
    mineralAcidityMgL: 28.0,
    co2AcidityMgL: 72.0,
    totalAcidityMgL: 100.0,
  },
  {
    id: 'groundwater_co2',
    label: 'Sample C — High-CO2 Borewell Water',
    description: 'Rich in dissolved carbonic acid from subsurface respiration (initial pH 4.8).',
    initialPh: 4.8,
    mineralAcidityMgL: 0,
    co2AcidityMgL: 118.0,
    totalAcidityMgL: 118.0,
  },
];

export const DEFAULT_ACIDITY_PROTOCOL: AcidityProtocolConfig = {
  mode: 'conventional_naoh',
  instructorConfigured: false,
  titrantFormula: 'NaOH',
  titrantName: 'Standard Sodium Hydroxide (NaOH)',
  procedureNote: 'Conventional strong-base neutralization to phenolphthalein endpoint (pH 8.3).',
  reactionEquation: 'H+ + OH- -> H2O  |  H2CO3 + 2NaOH -> Na2CO3 + 2H2O',
  equivalentFactor: CACO3_EQUIVALENT_FACTOR_MG,
  targetEndpointPh: 8.3,
  normality: 0.02,
};

export function calculateAcidityMgL(
  titrantVolumeMl: number,
  normality: number,
  sampleVolumeMl: number,
  equivalentFactor = CACO3_EQUIVALENT_FACTOR_MG
): number {
  if (sampleVolumeMl <= 0 || normality <= 0 || titrantVolumeMl < 0) return 0;
  return roundTo((titrantVolumeMl * normality * equivalentFactor) / sampleVolumeMl, 2);
}

/**
 * Simplified monoprotic + carbonic acid neutralization model.
 * Assumptions:
 * 1. Mineral acidity (if initial pH < 4.5) neutralizes smoothly toward the pH 4.3 inflection.
 * 2. Weak carbonic acid (H2CO3) buffers around pKa1 = 6.35 and reaches total acidity equivalence near pH 8.3.
 * 3. Real natural water samples may contain multiple weak acids, hydrolyzable Fe3+/Al3+ salts, and organic ligands.
 */
export function computeAcidityPh(params: {
  volumeAddedMl: number;
  sampleVolumeMl: number;
  titrantNormality: number;
  initialPh: number;
  totalAcidityMgL: number;
  mineralAcidityMgL?: number;
}): number {
  const {
    volumeAddedMl,
    sampleVolumeMl,
    titrantNormality,
    initialPh,
    totalAcidityMgL,
    mineralAcidityMgL = 0,
  } = params;

  if (sampleVolumeMl <= 0 || titrantNormality <= 0) return initialPh;

  const vTotalEq = (totalAcidityMgL * sampleVolumeMl) / (titrantNormality * CACO3_EQUIVALENT_FACTOR_MG);
  const vMineralEq = (mineralAcidityMgL * sampleVolumeMl) / (titrantNormality * CACO3_EQUIVALENT_FACTOR_MG);

  if (vTotalEq <= 0) return clamp(initialPh + volumeAddedMl * 1.8, 2, 12.2);

  const v = Math.max(0, volumeAddedMl);

  // Region 1: Mineral acid neutralization (if mineral acidity present)
  if (vMineralEq > 0.05 && v <= vMineralEq) {
    const frac = v / vMineralEq;
    if (frac < 0.85) {
      return roundTo(initialPh + (4.0 - initialPh) * (frac / 0.85) * 0.55, 2);
    }
    const steep = (frac - 0.85) / 0.15;
    return roundTo(initialPh + (4.0 - initialPh) * 0.55 + steep * (4.4 - (initialPh + (4.0 - initialPh) * 0.55)), 2);
  }

  // Region 2: Weak acid / carbonic acid buffer zone up to total equivalence
  const vWeakStart = vMineralEq;
  const vWeakSpan = Math.max(0.1, vTotalEq - vWeakStart);

  if (v <= vTotalEq) {
    const f = clamp((v - vWeakStart) / vWeakSpan, 0.001, 0.999);
    const baseStartPh = vMineralEq > 0.05 ? 4.4 : initialPh;
    if (f < 0.88) {
      // Smooth Henderson-Hasselbalch style progression anchored to initialPh -> ~7.1
      const hh = 6.35 + Math.log10(f / (1 - f)) * 0.85;
      const blended = baseStartPh * (1 - Math.min(1, f * 2.4)) + clamp(hh, baseStartPh, 7.3) * Math.min(1, f * 2.4);
      return roundTo(clamp(blended, baseStartPh, 7.35), 2);
    }
    // Rapid pH rise into endpoint zone (pH 7.35 -> 8.35)
    const endFrac = (f - 0.88) / 0.12;
    return roundTo(7.35 + Math.pow(endFrac, 1.35) * 1.0, 2);
  }

  // Region 3: Excess strong base past equivalence
  const excessMl = v - vTotalEq;
  const totalVolL = (sampleVolumeMl + v) / 1000;
  const excessOhConc = (excessMl / 1000) * titrantNormality / totalVolL;
  const pOh = -Math.log10(Math.max(excessOhConc, 1e-6));
  const excessPh = clamp(14 - pOh, 8.35, 12.6);
  // Smooth blend right past endpoint
  if (excessMl < 0.4) {
    const t = excessMl / 0.4;
    return roundTo(8.35 + t * (excessPh - 8.35), 2);
  }
  return roundTo(excessPh, 2);
}

export function generateAcidityCurve(params: {
  sampleVolumeMl: number;
  titrantNormality: number;
  initialPh: number;
  totalAcidityMgL: number;
  mineralAcidityMgL?: number;
  maxVolumeMl?: number;
}): TitrationCurvePoint[] {
  const vEq = (params.totalAcidityMgL * params.sampleVolumeMl) / (params.titrantNormality * CACO3_EQUIVALENT_FACTOR_MG);
  const maxV = params.maxVolumeMl ?? Math.min(50, Math.max(15, Math.ceil(vEq * 1.5)));
  const points: TitrationCurvePoint[] = [];
  const steps = 60;
  for (let i = 0; i <= steps; i++) {
    const vol = roundTo((i / steps) * maxV, 2);
    const pH = computeAcidityPh({ ...params, volumeAddedMl: vol });
    points.push({
      volumeAdded: vol,
      pH,
      label: Math.abs(vol - vEq) < maxV / steps ? 'Equivalence Zone (pH ~8.3)' : undefined,
    });
  }
  return points;
}
