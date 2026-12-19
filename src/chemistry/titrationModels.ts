import { DeliverySpeed } from '../types/observationTypes';
import { BURETTE_MAX_ML, roundTo } from './units';

export interface StepIntervalConfig {
  stepMl: number;
  intervalMs: number;
  label: string;
}

export function getDeliveryConfig(speed: DeliverySpeed, nearEndpoint: boolean): StepIntervalConfig {
  if (speed === 'dropwise') {
    return {
      stepMl: nearEndpoint ? 0.02 : 0.05,
      intervalMs: 260,
      label: nearEndpoint ? 'Dropwise (0.02 mL fine)' : 'Dropwise (0.05 mL)',
    };
  }
  if (speed === 'slow') {
    return {
      stepMl: nearEndpoint ? 0.05 : 0.15,
      intervalMs: 200,
      label: nearEndpoint ? 'Slow near endpoint (0.05 mL)' : 'Slow (0.15 mL)',
    };
  }
  return {
    stepMl: nearEndpoint ? 0.1 : 0.4,
    intervalMs: 160,
    label: nearEndpoint ? 'Fast reduced near endpoint (0.10 mL)' : 'Fast (0.40 mL)',
  };
}

export function advanceBuretteReading(
  currentReadingMl: number,
  stepMl: number
): { nextReadingMl: number; reachedLimit: boolean } {
  if (currentReadingMl >= BURETTE_MAX_ML) {
    return { nextReadingMl: BURETTE_MAX_ML, reachedLimit: true };
  }
  const candidate = roundTo(currentReadingMl + stepMl, 2);
  if (candidate >= BURETTE_MAX_ML) {
    return { nextReadingMl: BURETTE_MAX_ML, reachedLimit: true };
  }
  return { nextReadingMl: candidate, reachedLimit: false };
}
