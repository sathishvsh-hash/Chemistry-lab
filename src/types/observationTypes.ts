export interface AcidityTrial {
  id: string;
  trialNumber: number;
  initialBurette: number;
  finalBurette: number;
  volumeConsumed: number;
  sampleVolume: number;
  normality: number;
  acidityMgL: number;
  source: 'simulation' | 'manual';
  protocolLabel: string;
  endpointPh: number;
  timestamp: string;
}

export interface AlkalinityTrial {
  id: string;
  trialNumber: number;
  sampleVolume: number;
  normality: number;
  initialBurette: number;
  phenolphthaleinReading: number; // burette reading at P endpoint
  pVolume: number; // Vp = P reading - initial
  totalReading: number; // cumulative burette reading at T (methyl orange) endpoint
  tVolume: number; // Vt = Total reading - initial
  pAlkalinityMgL: number;
  tAlkalinityMgL: number;
  ohAlkalinityMgL: number;
  co3AlkalinityMgL: number;
  hco3AlkalinityMgL: number;
  alkalinityCase: string;
  isValid: boolean;
  validationError?: string;
  source: 'simulation' | 'manual';
  timestamp: string;
}

export interface HardnessTrial {
  id: string;
  trialNumber: number;
  sampleVolume: number;
  initialBurette: number;
  finalBurette: number;
  edtaConsumed: number;
  edtaMolarity: number;
  totalHardnessMgL: number;
  bufferAdded: boolean;
  source: 'simulation' | 'manual';
  timestamp: string;
}

export interface TitrationCurvePoint {
  volumeAdded: number;
  pH: number;
  freeMetalFraction?: number;
  label?: string;
}

export type DeliverySpeed = 'dropwise' | 'slow' | 'fast';
