import { BURETTE_MAX_ML, BURETTE_MIN_ML } from './units';

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

export function validateBuretteInterval(
  initialReading: number,
  finalReading: number,
  sampleVolume: number,
  concentration: number
): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!Number.isFinite(initialReading) || initialReading < BURETTE_MIN_ML || initialReading > BURETTE_MAX_ML) {
    errors.push(`Initial burette reading must be between ${BURETTE_MIN_ML.toFixed(2)} and ${BURETTE_MAX_ML.toFixed(2)} mL.`);
  }
  if (!Number.isFinite(finalReading) || finalReading < BURETTE_MIN_ML || finalReading > BURETTE_MAX_ML) {
    errors.push(`Final burette reading must be between ${BURETTE_MIN_ML.toFixed(2)} and ${BURETTE_MAX_ML.toFixed(2)} mL.`);
  }
  if (finalReading < initialReading) {
    errors.push('Final burette reading cannot be less than the initial burette reading.');
  }
  if (!Number.isFinite(sampleVolume) || sampleVolume <= 0) {
    errors.push('Sample volume (Vs) must be greater than 0 mL.');
  }
  if (!Number.isFinite(concentration) || concentration <= 0) {
    errors.push('Titrant concentration must be greater than 0.');
  }
  if (finalReading === initialReading) {
    warnings.push('Zero titrant volume consumed (0.00 mL). Confirm if this represents a true zero endpoint.');
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}

export function validateAlkalinityReadings(
  initialReading: number,
  pReading: number,
  tReading: number,
  sampleVolume: number,
  normality: number
): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!Number.isFinite(initialReading) || initialReading < 0 || initialReading > BURETTE_MAX_ML) {
    errors.push('Initial burette reading must be between 0.00 and 50.00 mL.');
  }
  if (!Number.isFinite(pReading) || pReading < 0 || pReading > BURETTE_MAX_ML) {
    errors.push('Phenolphthalein endpoint reading must be between 0.00 and 50.00 mL.');
  }
  if (!Number.isFinite(tReading) || tReading < 0 || tReading > BURETTE_MAX_ML) {
    errors.push('Total endpoint reading must be between 0.00 and 50.00 mL.');
  }
  if (pReading < initialReading - 0.005) {
    errors.push('Phenolphthalein reading cannot be less than initial burette reading.');
  }
  if (tReading < initialReading - 0.005) {
    errors.push('Total endpoint reading cannot be less than initial burette reading.');
  }
  if (pReading > tReading + 0.02) {
    errors.push(
      'Physically inconsistent reading: Phenolphthalein volume (P) cannot exceed Total volume (T) in cumulative acid titration.'
    );
  }
  if (!Number.isFinite(sampleVolume) || sampleVolume <= 0) {
    errors.push('Water sample volume (Vs) must be greater than 0 mL.');
  }
  if (!Number.isFinite(normality) || normality <= 0) {
    errors.push('Standard acid normality (N) must be greater than 0.');
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}

export function findConcordantIndices(volumes: number[], tolerance = 0.2): number[] {
  if (volumes.length < 2) return [];
  const concordant = new Set<number>();
  for (let i = 0; i < volumes.length; i++) {
    for (let j = i + 1; j < volumes.length; j++) {
      if (Math.abs(volumes[i] - volumes[j]) <= tolerance + 1e-6) {
        concordant.add(i);
        concordant.add(j);
      }
    }
  }
  return Array.from(concordant).sort((a, b) => a - b);
}
