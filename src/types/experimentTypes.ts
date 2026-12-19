export type ExperimentId = 'acidity' | 'alkalinity' | 'hardness';

export type NavRoute =
  | 'dashboard'
  | 'acidity'
  | 'alkalinity'
  | 'hardness'
  | 'observations'
  | 'history'
  | 'reports'
  | 'resources'
  | 'about';

export type ExperimentSectionId =
  | 'introduction'
  | 'objectives'
  | 'theory'
  | 'reactions'
  | 'apparatus'
  | 'procedure'
  | 'simulation'
  | 'observations'
  | 'calculations'
  | 'graphs'
  | 'result'
  | 'conclusion'
  | 'viva';

export type ExperimentStatus = 'not_started' | 'in_progress' | 'completed';

export interface StudentProfile {
  name: string;
  registerNumber: string;
  department: string;
  year: string;
  semester: string;
  courseName: string;
  academicYear: string;
}

export interface VivaQuestion {
  id: string;
  category: 'Basic' | 'Intermediate' | 'Application' | 'Calculation' | 'Instrument' | 'Experimental Error';
  question: string;
  answer: string;
}

export interface ApparatusItem {
  id: string;
  name: string;
  capacityOrSpec: string;
  role: string;
}

export interface ChemicalReaction {
  title: string;
  equation: string;
  explanation: string;
}

export interface ExperimentMetadata {
  id: ExperimentId;
  number: string;
  shortTitle: string;
  fullTitle: string;
  aim: string;
  description: string;
  estimatedTime: string;
  objectives: string[];
  introduction: string[];
  theorySections: { heading: string; body: string }[];
  reactions: ChemicalReaction[];
  apparatus: ApparatusItem[];
  procedure: string[];
  vivaQuestions: VivaQuestion[];
}

export interface AcidityProtocolConfig {
  mode: 'conventional_naoh' | 'instructor_na2co3';
  instructorConfigured: boolean;
  titrantFormula: string;
  titrantName: string;
  procedureNote: string;
  reactionEquation: string;
  equivalentFactor: number;
  targetEndpointPh: number;
  normality: number;
}

export interface ExperimentHistoryEntry {
  experimentId: ExperimentId;
  status: ExperimentStatus;
  openedAt?: string;
  startedAt?: string;
  completedAt?: string;
  lastAccessedAt: string;
  trialCount: number;
  finalResultSummary: string;
}

export interface VivaProgress {
  answeredIds: string[];
  correctIds: string[];
}
