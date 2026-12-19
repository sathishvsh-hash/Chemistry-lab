import { clamp } from './units';

export type IndicatorType = 'phenolphthalein' | 'methyl_orange' | 'ebt';

export interface IndicatorInfo {
  id: IndicatorType;
  name: string;
  acidColorLabel: string;
  transitionRange: string;
  baseColorLabel: string;
  description: string;
}

export const INDICATORS: Record<IndicatorType, IndicatorInfo> = {
  phenolphthalein: {
    id: 'phenolphthalein',
    name: 'Phenolphthalein',
    acidColorLabel: 'Colourless (pH < 8.2)',
    transitionRange: 'pH 8.2 – 10.0',
    baseColorLabel: 'Faint to Deep Pink (pH > 8.3)',
    description: 'Weak organic acid indicator used for total acidity (NaOH endpoint ~8.3) and phenolphthalein alkalinity.',
  },
  methyl_orange: {
    id: 'methyl_orange',
    name: 'Methyl Orange',
    acidColorLabel: 'Red / Orange-Red (pH < 3.1)',
    transitionRange: 'pH 3.1 – 4.4',
    baseColorLabel: 'Yellow (pH > 4.4)',
    description: 'Azo indicator used for mineral acidity (pH ~4.3) and total alkalinity endpoint in acid titration.',
  },
  ebt: {
    id: 'ebt',
    name: 'Eriochrome Black T (EBT)',
    acidColorLabel: 'Wine-Red ([M-EBT] complex)',
    transitionRange: 'At pH 10.0 ± 0.1 buffer',
    baseColorLabel: 'Clear Blue (free EBT indicator)',
    description: 'Metallochromic complexometric indicator forming wine-red complexes with Ca2+/Mg2+ and turning blue at the EDTA endpoint.',
  },
};

function lerp(a: number, b: number, t: number): number {
  return Math.round(a + (b - a) * clamp(t, 0, 1));
}

function rgb(r: number, g: number, b: number, a = 1): string {
  return `rgba(${r}, ${g}, ${b}, ${a.toFixed(3)})`;
}

/**
 * Returns realistic CSS solution color and descriptive label based on indicator, pH, drops added, or free metal fraction.
 */
export function getSolutionVisualColor(params: {
  indicator: IndicatorType | 'none';
  indicatorDrops: number;
  pH: number;
  freeMetalFraction?: number; // For EDTA EBT complexometric titration: 1 = all free metal, 0 = all complexed
  bufferPresent?: boolean;
}): { color: string; colorLabel: string; isEndpointReached: boolean } {
  const { indicator, indicatorDrops, pH, freeMetalFraction = 1, bufferPresent = true } = params;

  if (indicator === 'none' || indicatorDrops <= 0) {
    return {
      color: 'rgba(219, 234, 254, 0.42)',
      colorLabel: 'Clear colourless aqueous sample (no indicator)',
      isEndpointReached: false,
    };
  }

  const intensity = clamp(indicatorDrops / 3, 0.45, 1);

  if (indicator === 'phenolphthalein') {
    if (pH < 8.15) {
      return {
        color: 'rgba(224, 242, 254, 0.45)',
        colorLabel: 'Colourless',
        isEndpointReached: false,
      };
    }
    if (pH < 8.45) {
      const t = (pH - 8.15) / 0.3;
      const alpha = (0.14 + t * 0.24) * intensity;
      return {
        color: rgb(236, 72, 153, alpha),
        colorLabel: 'Faint permanent pink (Endpoint zone)',
        isEndpointReached: true,
      };
    }
    const t = clamp((pH - 8.45) / 1.6, 0, 1);
    const alpha = (0.38 + t * 0.38) * intensity;
    return {
      color: rgb(219, 39, 119, alpha),
      colorLabel: pH > 9.4 ? 'Deep pink / magenta' : 'Pink',
      isEndpointReached: true,
    };
  }

  if (indicator === 'methyl_orange') {
    if (pH > 4.55) {
      return {
        color: rgb(250, 204, 21, 0.52 * intensity),
        colorLabel: 'Clear yellow',
        isEndpointReached: false,
      };
    }
    if (pH >= 3.85) {
      const t = (4.55 - pH) / 0.7;
      const r = lerp(250, 249, t);
      const g = lerp(204, 115, t);
      const b = lerp(21, 22, t);
      return {
        color: rgb(r, g, b, (0.55 + t * 0.12) * intensity),
        colorLabel: t > 0.45 ? 'Salmon / orange-pink (Endpoint)' : 'Yellow-orange transition',
        isEndpointReached: t > 0.4,
      };
    }
    return {
      color: rgb(225, 29, 72, 0.65 * intensity),
      colorLabel: 'Pink-red (Acidic)',
      isEndpointReached: true,
    };
  }

  // Eriochrome Black T (EBT)
  if (!bufferPresent) {
    return {
      color: rgb(147, 51, 234, 0.45 * intensity),
      colorLabel: 'Unbuffered dull purple-violet (Add pH 10 buffer)',
      isEndpointReached: false,
    };
  }

  if (freeMetalFraction > 0.08) {
    // Wine-red [M-EBT] complex
    const t = clamp((0.25 - freeMetalFraction) / 0.17, 0, 1);
    const r = lerp(159, 126, t);
    const g = lerp(18, 34, t);
    const b = lerp(57, 138, t);
    return {
      color: rgb(r, g, b, 0.72 * intensity),
      colorLabel: freeMetalFraction > 0.2 ? 'Wine-red' : 'Purplish-red (Approaching endpoint)',
      isEndpointReached: false,
    };
  }

  if (freeMetalFraction > 0.01) {
    // Transition violet -> slate blue
    const t = (0.08 - freeMetalFraction) / 0.07;
    const r = lerp(126, 37, t);
    const g = lerp(34, 99, t);
    const b = lerp(138, 235, t);
    return {
      color: rgb(r, g, b, 0.68 * intensity),
      colorLabel: 'Violet-blue transition',
      isEndpointReached: false,
    };
  }

  return {
    color: rgb(37, 99, 235, 0.68 * intensity),
    colorLabel: 'Clear sky blue (Endpoint reached)',
    isEndpointReached: true,
  };
}
