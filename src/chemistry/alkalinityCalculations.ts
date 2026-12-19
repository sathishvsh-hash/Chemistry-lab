import { TitrationCurvePoint } from '../types/observationTypes';
import { CACO3_EQUIVALENT_FACTOR_MG, clamp, roundTo } from './units';

export interface AlkalinitySpeciesBreakdown {
  pAlkalinity: number;
  tAlkalinity: number;
  ohAlkalinity: number;
  co3Alkalinity: number;
  hco3Alkalinity: number;
  caseCode: 'CASE_1' | 'CASE_2' | 'CASE_3' | 'CASE_4' | 'CASE_5' | 'INVALID';
  caseTitle: string;
  interpretation: string;
  isValid: boolean;
  error?: string;
}

export interface AlkalinitySamplePreset {
  id: string;
  label: string;
  description: string;
  ohMgL: number;
  co3MgL: number;
  hco3MgL: number;
  initialPh: number;
}

export const ALKALINITY_SAMPLE_PRESETS: AlkalinitySamplePreset[] = [
  {
    id: 'bicarbonate_only',
    label: 'Sample 1 — Natural River Water (HCO3- only, P = 0)',
    description: 'Typical natural water with pH < 8.3 containing only bicarbonate alkalinity.',
    ohMgL: 0,
    co3MgL: 0,
    hco3MgL: 120,
    initialPh: 7.75,
  },
  {
    id: 'carbonate_bicarbonate',
    label: 'Sample 2 — Softened Water (CO3 2- + HCO3-, P < T/2)',
    description: 'Moderately alkaline water with both carbonate and bicarbonate ions.',
    ohMgL: 0,
    co3MgL: 80,
    hco3MgL: 60,
    initialPh: 10.15,
  },
  {
    id: 'carbonate_only',
    label: 'Sample 3 — Sodium Carbonate Solution (CO3 2- only, P = T/2)',
    description: 'Pure carbonate alkalinity where P equals exactly half of T.',
    ohMgL: 0,
    co3MgL: 140,
    hco3MgL: 0,
    initialPh: 10.85,
  },
  {
    id: 'hydroxide_carbonate',
    label: 'Sample 4 — Boiler Blowdown Water (OH- + CO3 2-, P > T/2)',
    description: 'High-pH boiler water containing hydroxide and carbonate alkalinity.',
    ohMgL: 60,
    co3MgL: 90,
    hco3MgL: 0,
    initialPh: 11.75,
  },
  {
    id: 'hydroxide_only',
    label: 'Sample 5 — Caustic Treated Effluent (OH- only, P = T)',
    description: 'Strong caustic alkalinity where all alkalinity is neutralized by pH 8.3.',
    ohMgL: 110,
    co3MgL: 0,
    hco3MgL: 0,
    initialPh: 12.1,
  },
];

export function calculateAlkalinityMgL(
  acidVolumeMl: number,
  normality: number,
  sampleVolumeMl: number
): number {
  if (sampleVolumeMl <= 0 || normality <= 0 || acidVolumeMl < 0) return 0;
  return roundTo((acidVolumeMl * normality * CACO3_EQUIVALENT_FACTOR_MG) / sampleVolumeMl, 2);
}

/**
 * Standard P & T Alkalinity relationship (5 cases).
 * Assumes carbonate-bicarbonate-hydroxide aqueous system without significant borate/silicate/phosphate interference.
 */
export function interpretPTAlkalinity(pAlkalinity: number, tAlkalinity: number): AlkalinitySpeciesBreakdown {
  const P = roundTo(pAlkalinity, 2);
  const T = roundTo(tAlkalinity, 2);

  if (P < 0 || T < 0) {
    return {
      pAlkalinity: P,
      tAlkalinity: T,
      ohAlkalinity: 0,
      co3Alkalinity: 0,
      hco3Alkalinity: 0,
      caseCode: 'INVALID',
      caseTitle: 'Invalid Negative Reading',
      interpretation: 'Alkalinity values cannot be negative.',
      isValid: false,
      error: 'P and T alkalinity values must be non-negative.',
    };
  }

  // Tolerance for experimental equality checks (e.g. 1% of T or 0.5 mg/L)
  const eqTolerance = Math.max(0.5, T * 0.015);

  if (P > T + eqTolerance) {
    return {
      pAlkalinity: P,
      tAlkalinity: T,
      ohAlkalinity: 0,
      co3Alkalinity: 0,
      hco3Alkalinity: 0,
      caseCode: 'INVALID',
      caseTitle: 'Physically Inconsistent (P > T)',
      interpretation:
        'Phenolphthalein alkalinity (P) cannot exceed Total alkalinity (T). Re-check cumulative T burette reading.',
      isValid: false,
      error: `P (${P} mg/L) exceeds T (${T} mg/L) beyond measurement tolerance. In cumulative titration, VT must be >= VP.`,
    };
  }

  // Case 1: P = 0
  if (P <= eqTolerance) {
    return {
      pAlkalinity: P,
      tAlkalinity: T,
      ohAlkalinity: 0,
      co3Alkalinity: 0,
      hco3Alkalinity: roundTo(T, 2),
      caseCode: 'CASE_1',
      caseTitle: 'Case 1: P = 0 (Bicarbonate only)',
      interpretation: 'No colour developed with phenolphthalein. Only bicarbonate (HCO3-) alkalinity is present.',
      isValid: true,
    };
  }

  // Case 5: P = T
  if (Math.abs(P - T) <= eqTolerance || P > T) {
    return {
      pAlkalinity: P,
      tAlkalinity: T,
      ohAlkalinity: roundTo(T, 2),
      co3Alkalinity: 0,
      hco3Alkalinity: 0,
      caseCode: 'CASE_5',
      caseTitle: 'Case 5: P = T (Hydroxide only)',
      interpretation: 'All alkalinity is neutralized before the phenolphthalein endpoint. Only hydroxide (OH-) is present.',
      isValid: true,
    };
  }

  // Case 3: P = T / 2
  const halfT = T / 2;
  if (Math.abs(P - halfT) <= eqTolerance) {
    return {
      pAlkalinity: P,
      tAlkalinity: T,
      ohAlkalinity: 0,
      co3Alkalinity: roundTo(T, 2),
      hco3Alkalinity: 0,
      caseCode: 'CASE_3',
      caseTitle: 'Case 3: P = T/2 (Carbonate only)',
      interpretation: 'Half of total acid neutralized CO3 2- to HCO3- at P, and the other half neutralized HCO3- to H2CO3 at T.',
      isValid: true,
    };
  }

  // Case 2: P < T / 2
  if (P < halfT) {
    return {
      pAlkalinity: P,
      tAlkalinity: T,
      ohAlkalinity: 0,
      co3Alkalinity: roundTo(2 * P, 2),
      hco3Alkalinity: roundTo(T - 2 * P, 2),
      caseCode: 'CASE_2',
      caseTitle: 'Case 2: P < T/2 (Carbonate + Bicarbonate)',
      interpretation: 'Carbonate (CO3 2- = 2P) and bicarbonate (HCO3- = T - 2P) coexist in the sample.',
      isValid: true,
    };
  }

  // Case 4: T / 2 < P < T
  return {
    pAlkalinity: P,
    tAlkalinity: T,
    ohAlkalinity: roundTo(2 * P - T, 2),
    co3Alkalinity: roundTo(2 * (T - P), 2),
    hco3Alkalinity: 0,
    caseCode: 'CASE_4',
    caseTitle: 'Case 4: P > T/2 and P < T (Hydroxide + Carbonate)',
    interpretation: 'Hydroxide (OH- = 2P - T) and carbonate (CO3 2- = 2(T - P)) coexist; bicarbonate is absent.',
    isValid: true,
  };
}

/**
 * Calculates pH during strong-acid titration of an OH- / CO3 2- / HCO3- water sample.
 * True equivalence volumes:
 * VP_eq = (OH + 0.5 * CO3) * Vs / (N * 50000)
 * VT_eq = (OH + CO3 + HCO3) * Vs / (N * 50000)
 */
export function computeAlkalinityPh(params: {
  volumeAddedMl: number;
  sampleVolumeMl: number;
  acidNormality: number;
  preset: AlkalinitySamplePreset;
}): { pH: number; vpEq: number; vtEq: number } {
  const { volumeAddedMl, sampleVolumeMl, acidNormality, preset } = params;
  const pTrueMgL = preset.ohMgL + 0.5 * preset.co3MgL;
  const tTrueMgL = preset.ohMgL + preset.co3MgL + preset.hco3MgL;

  const vpEq = (pTrueMgL * sampleVolumeMl) / (acidNormality * CACO3_EQUIVALENT_FACTOR_MG);
  const vtEq = (tTrueMgL * sampleVolumeMl) / (acidNormality * CACO3_EQUIVALENT_FACTOR_MG);
  const v = Math.max(0, volumeAddedMl);

  // Case 1: Only bicarbonate (vpEq = 0)
  if (vpEq < 0.05) {
    if (v <= vtEq) {
      const f = clamp(v / Math.max(0.1, vtEq), 0, 1);
      if (f < 0.85) {
        return {
          pH: roundTo(preset.initialPh - f * (preset.initialPh - 5.65), 2),
          vpEq,
          vtEq,
        };
      }
      const endF = (f - 0.85) / 0.15;
      return {
        pH: roundTo(5.65 - Math.pow(endF, 1.35) * 1.45, 2),
        vpEq,
        vtEq,
      };
    }
    const excess = v - vtEq;
    const totalL = (sampleVolumeMl + v) / 1000;
    const hConc = ((excess / 1000) * acidNormality) / totalL;
    return {
      pH: roundTo(clamp(-Math.log10(Math.max(hConc, 1e-5)), 1.6, 4.2), 2),
      vpEq,
      vtEq,
    };
  }

  // Case with P > 0
  if (v <= vpEq) {
    const f = clamp(v / vpEq, 0, 1);
    const vOh = (preset.ohMgL * sampleVolumeMl) / (acidNormality * CACO3_EQUIVALENT_FACTOR_MG);

    if (preset.co3MgL === 0) {
      // Pure OH- (P = T): stays basic until steep drop right at P = T
      if (f < 0.88) {
        return {
          pH: roundTo(preset.initialPh - f * 1.4, 2),
          vpEq,
          vtEq,
        };
      }
      const drop = (f - 0.88) / 0.12;
      return {
        pH: roundTo((preset.initialPh - 1.4) - Math.pow(drop, 1.4) * (preset.initialPh - 1.4 - 4.3), 2),
        vpEq,
        vtEq,
      };
    }

    // OH- + CO3 or CO3 + HCO3: buffer around 10.3 then inflection at pH 8.30
    if (v < vOh) {
      const fOh = v / Math.max(0.1, vOh);
      return {
        pH: roundTo(preset.initialPh - fOh * (preset.initialPh - 10.65), 2),
        vpEq,
        vtEq,
      };
    }

    const fCarb = (v - vOh) / Math.max(0.1, vpEq - vOh);
    const startCarbPh = vOh > 0.05 ? 10.65 : preset.initialPh;
    if (fCarb < 0.85) {
      return {
        pH: roundTo(startCarbPh - fCarb * (startCarbPh - 9.45), 2),
        vpEq,
        vtEq,
      };
    }
    const endF = (fCarb - 0.85) / 0.15;
    return {
      pH: roundTo(9.45 - Math.pow(endF, 1.35) * 1.25, 2),
      vpEq,
      vtEq,
    };
  }

  // Between P and T endpoints (HCO3- -> H2CO3)
  if (v <= vtEq) {
    const span = Math.max(0.1, vtEq - vpEq);
    const f = clamp((v - vpEq) / span, 0, 1);
    if (f < 0.86) {
      return {
        pH: roundTo(8.2 - f * 2.55, 2),
        vpEq,
        vtEq,
      };
    }
    const endF = (f - 0.86) / 0.14;
    return {
      pH: roundTo(5.65 - Math.pow(endF, 1.4) * 1.45, 2),
      vpEq,
      vtEq,
    };
  }

  // Excess strong acid beyond T endpoint
  const excess = v - vtEq;
  const totalL = (sampleVolumeMl + v) / 1000;
  const hConc = ((excess / 1000) * acidNormality) / totalL;
  const calcPh = clamp(-Math.log10(Math.max(hConc, 1e-5)), 1.6, 4.2);
  if (excess < 0.35) {
    const blend = excess / 0.35;
    return {
      pH: roundTo(4.2 - blend * (4.2 - calcPh), 2),
      vpEq,
      vtEq,
    };
  }
  return {
    pH: roundTo(calcPh, 2),
    vpEq,
    vtEq,
  };
}

export function generateAlkalinityCurve(params: {
  sampleVolumeMl: number;
  acidNormality: number;
  preset: AlkalinitySamplePreset;
}): TitrationCurvePoint[] {
  const { vtEq } = computeAlkalinityPh({ ...params, volumeAddedMl: 0 });
  const maxV = Math.min(50, Math.max(12, Math.ceil(vtEq * 1.35)));
  const points: TitrationCurvePoint[] = [];
  const steps = 64;
  for (let i = 0; i <= steps; i++) {
    const vol = roundTo((i / steps) * maxV, 2);
    const { pH } = computeAlkalinityPh({ ...params, volumeAddedMl: vol });
    points.push({ volumeAdded: vol, pH });
  }
  return points;
}
