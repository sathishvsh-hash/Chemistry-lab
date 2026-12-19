import { TitrationCurvePoint } from '../types/observationTypes';
import { CACO3_EQUIVALENT_FACTOR_MG, CACO3_MOLAR_MASS_MG, clamp, roundTo } from './units';

export interface HardnessSamplePreset {
  id: string;
  label: string;
  description: string;
  calciumHardnessMgL: number;
  magnesiumHardnessMgL: number;
  totalHardnessMgL: number;
  classification: string;
}

export const HARDNESS_SAMPLE_PRESETS: HardnessSamplePreset[] = [
  {
    id: 'soft_municipal',
    label: 'Sample I — Treated Municipal Supply',
    description: 'Low dissolved calcium and magnesium salts (Moderately Hard).',
    calciumHardnessMgL: 58,
    magnesiumHardnessMgL: 28,
    totalHardnessMgL: 86,
    classification: 'Moderately Hard (61–120 mg/L)',
  },
  {
    id: 'hard_borewell',
    label: 'Sample II — Campus Borewell Groundwater',
    description: 'Elevated Ca2+ and Mg2+ hardness typical of sedimentary aquifers.',
    calciumHardnessMgL: 145,
    magnesiumHardnessMgL: 75,
    totalHardnessMgL: 220,
    classification: 'Very Hard (> 180 mg/L)',
  },
  {
    id: 'industrial_feed',
    label: 'Sample III — Raw Boiler Feed Water',
    description: 'High total hardness requiring ion-exchange softening prior to boiler entry.',
    calciumHardnessMgL: 210,
    magnesiumHardnessMgL: 110,
    totalHardnessMgL: 320,
    classification: 'Very Hard (> 180 mg/L)',
  },
];

export function calculateHardnessFromMolarity(
  edtaVolumeMl: number,
  edtaMolarity: number,
  sampleVolumeMl: number
): number {
  if (sampleVolumeMl <= 0 || edtaMolarity <= 0 || edtaVolumeMl < 0) return 0;
  return roundTo((edtaVolumeMl * edtaMolarity * CACO3_MOLAR_MASS_MG) / sampleVolumeMl, 2);
}

export function calculateHardnessFromNormality(
  edtaVolumeMl: number,
  edtaNormality: number,
  sampleVolumeMl: number
): number {
  if (sampleVolumeMl <= 0 || edtaNormality <= 0 || edtaVolumeMl < 0) return 0;
  return roundTo((edtaVolumeMl * edtaNormality * CACO3_EQUIVALENT_FACTOR_MG) / sampleVolumeMl, 2);
}

export function classifyWaterHardness(hardnessMgL: number): string {
  if (hardnessMgL <= 60) return 'Soft Water (0–60 mg/L as CaCO3)';
  if (hardnessMgL <= 120) return 'Moderately Hard (61–120 mg/L as CaCO3)';
  if (hardnessMgL <= 180) return 'Hard Water (121–180 mg/L as CaCO3)';
  return 'Very Hard Water (> 180 mg/L as CaCO3)';
}

/**
 * Computes remaining free metal-ion fraction [M2+]/[M2+]_initial and effective pH
 * during EDTA complexometric titration at pH ~10.
 */
export function computeHardnessTitrationState(params: {
  edtaAddedMl: number;
  sampleVolumeMl: number;
  edtaMolarity: number;
  targetHardnessMgL: number;
  bufferAdded: boolean;
  bufferMl: number;
}): {
  freeMetalFraction: number;
  complexedPercent: number;
  pH: number;
  vEq: number;
} {
  const { edtaAddedMl, sampleVolumeMl, edtaMolarity, targetHardnessMgL, bufferAdded, bufferMl } = params;

  const vEq =
    sampleVolumeMl > 0 && edtaMolarity > 0
      ? (targetHardnessMgL * sampleVolumeMl) / (edtaMolarity * CACO3_MOLAR_MASS_MG)
      : 10;

  // Buffer keeps pH at ~10.0; without buffer, sample stays around neutral ~7.2-7.5
  const effectivePh = bufferAdded
    ? roundTo(clamp(9.85 + Math.min(bufferMl, 5) * 0.04 - edtaAddedMl * 0.002, 9.8, 10.15), 2)
    : roundTo(clamp(7.3 - edtaAddedMl * 0.015, 6.5, 7.6), 2);

  if (vEq <= 0) {
    return { freeMetalFraction: 0, complexedPercent: 100, pH: effectivePh, vEq: 0 };
  }

  const ratio = edtaAddedMl / vEq;
  let freeMetalFraction: number;
  if (ratio < 0.92) {
    freeMetalFraction = 1 - ratio;
  } else if (ratio < 1.0) {
    // Smooth conditional formation curve near equivalence
    freeMetalFraction = clamp(1 - ratio, 0.006, 0.08);
  } else {
    // At and past equivalence, trace dissociation drops steeply toward zero
    const over = ratio - 1.0;
    freeMetalFraction = roundTo(clamp(0.006 * Math.exp(-over * 45), 0, 0.006), 4);
  }

  const complexedPercent = roundTo(clamp((1 - freeMetalFraction) * 100, 0, 100), 1);

  return {
    freeMetalFraction: roundTo(freeMetalFraction, 4),
    complexedPercent,
    pH: effectivePh,
    vEq: roundTo(vEq, 2),
  };
}

export function generateHardnessCurve(params: {
  sampleVolumeMl: number;
  edtaMolarity: number;
  targetHardnessMgL: number;
}): TitrationCurvePoint[] {
  const vEq = (params.targetHardnessMgL * params.sampleVolumeMl) / (params.edtaMolarity * CACO3_MOLAR_MASS_MG);
  const maxV = Math.min(50, Math.max(12, Math.ceil(vEq * 1.4)));
  const points: TitrationCurvePoint[] = [];
  const steps = 60;
  for (let i = 0; i <= steps; i++) {
    const vol = roundTo((i / steps) * maxV, 2);
    const state = computeHardnessTitrationState({
      ...params,
      edtaAddedMl: vol,
      bufferAdded: true,
      bufferMl: 2,
    });
    // pM = -log10(freeMetalFraction * initialM) approximation for curve visualization
    const pM = roundTo(clamp(-Math.log10(Math.max(state.freeMetalFraction * 0.002, 1e-9)), 2.5, 9.0), 2);
    points.push({
      volumeAdded: vol,
      pH: pM,
      freeMetalFraction: roundTo(state.freeMetalFraction * 100, 1),
    });
  }
  return points;
}
