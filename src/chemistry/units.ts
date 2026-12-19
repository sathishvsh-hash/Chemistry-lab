export const CACO3_EQUIVALENT_WEIGHT_G = 50.0; // g/eq (100.086 / 2 approx 50.04, conventional lab standard 50,000 mg/eq)
export const CACO3_EQUIVALENT_FACTOR_MG = 50000; // 50 g/eq * 1000 mg/g
export const CACO3_MOLAR_MASS_MG = 100086; // 100.086 g/mol * 1000 mg/g

export const BURETTE_MAX_ML = 50.0;
export const BURETTE_MIN_ML = 0.0;

export function roundTo(value: number, decimals = 2): number {
  if (!Number.isFinite(value)) return 0;
  const factor = Math.pow(10, decimals);
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

export function formatFixed(value: number, decimals = 2): string {
  if (!Number.isFinite(value)) return '0.00';
  return roundTo(value, decimals).toFixed(decimals);
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
