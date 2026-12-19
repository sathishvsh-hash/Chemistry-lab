import { DEFAULT_ACIDITY_PROTOCOL } from '../chemistry/acidityCalculations';
import {
  AcidityProtocolConfig,
  ExperimentHistoryEntry,
  ExperimentId,
  StudentProfile,
  VivaProgress,
} from '../types/experimentTypes';
import { AcidityTrial, AlkalinityTrial, HardnessTrial } from '../types/observationTypes';

const KEYS = {
  STUDENT_PROFILE: 'act_chem_lab_student_profile_v1',
  ACIDITY_TRIALS: 'act_chem_lab_acidity_trials_v1',
  ALKALINITY_TRIALS: 'act_chem_lab_alkalinity_trials_v1',
  HARDNESS_TRIALS: 'act_chem_lab_hardness_trials_v1',
  ACIDITY_PROTOCOL: 'act_chem_lab_acidity_protocol_v1',
  CONCLUSIONS: 'act_chem_lab_conclusions_v1',
  HISTORY: 'act_chem_lab_history_v1',
  VIVA: 'act_chem_lab_viva_v1',
};

export const DEFAULT_STUDENT_PROFILE: StudentProfile = {
  name: 'First-Year Engineering Student',
  registerNumber: '310125104001',
  department: 'Computer Science and Engineering',
  year: 'I Year',
  semester: 'Semester II',
  courseName: 'Engineering Chemistry (CY3151)',
  academicYear: '2026–2027',
};

export const DEFAULT_CONCLUSIONS: Record<ExperimentId, string> = {
  acidity:
    'The acidity of the given water sample was determined by volumetric acid-neutralization titration and expressed in mg/L as CaCO3 equivalents. Water with measurable mineral or carbonic acidity requires pH stabilization prior to distribution or industrial boiler feed.',
  alkalinity:
    'The phenolphthalein (P) and total (T) alkalinities of the given water sample were determined using standard acid titration. Applying the P and T relationship enabled quantitative differentiation of hydroxide, carbonate, and bicarbonate ions as CaCO3 equivalents.',
  hardness:
    'The total hardness of the given water sample was estimated by EDTA complexometric titration at pH 10 using Eriochrome Black T indicator. The sharp wine-red to clear blue endpoint reflects complete 1:1 chelation of Ca2+ and Mg2+ ions by EDTA.',
};

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export const storageService = {
  getStudentProfile(): StudentProfile {
    return safeRead<StudentProfile>(KEYS.STUDENT_PROFILE, DEFAULT_STUDENT_PROFILE);
  },
  saveStudentProfile(profile: StudentProfile): void {
    safeWrite(KEYS.STUDENT_PROFILE, profile);
  },

  getAcidityTrials(): AcidityTrial[] {
    return safeRead<AcidityTrial[]>(KEYS.ACIDITY_TRIALS, []);
  },
  saveAcidityTrials(trials: AcidityTrial[]): void {
    safeWrite(KEYS.ACIDITY_TRIALS, trials);
  },

  getAlkalinityTrials(): AlkalinityTrial[] {
    return safeRead<AlkalinityTrial[]>(KEYS.ALKALINITY_TRIALS, []);
  },
  saveAlkalinityTrials(trials: AlkalinityTrial[]): void {
    safeWrite(KEYS.ALKALINITY_TRIALS, trials);
  },

  getHardnessTrials(): HardnessTrial[] {
    return safeRead<HardnessTrial[]>(KEYS.HARDNESS_TRIALS, []);
  },
  saveHardnessTrials(trials: HardnessTrial[]): void {
    safeWrite(KEYS.HARDNESS_TRIALS, trials);
  },

  getAcidityProtocol(): AcidityProtocolConfig {
    return safeRead<AcidityProtocolConfig>(KEYS.ACIDITY_PROTOCOL, DEFAULT_ACIDITY_PROTOCOL);
  },
  saveAcidityProtocol(config: AcidityProtocolConfig): void {
    safeWrite(KEYS.ACIDITY_PROTOCOL, config);
  },

  getConclusions(): Record<ExperimentId, string> {
    return safeRead<Record<ExperimentId, string>>(KEYS.CONCLUSIONS, DEFAULT_CONCLUSIONS);
  },
  saveConclusion(id: ExperimentId, text: string): void {
    const all = storageService.getConclusions();
    all[id] = text;
    safeWrite(KEYS.CONCLUSIONS, all);
  },

  getHistory(): Record<ExperimentId, ExperimentHistoryEntry> {
    const defaults: Record<ExperimentId, ExperimentHistoryEntry> = {
      acidity: {
        experimentId: 'acidity',
        status: 'not_started',
        lastAccessedAt: '',
        trialCount: 0,
        finalResultSummary: 'Pending observation trials',
      },
      alkalinity: {
        experimentId: 'alkalinity',
        status: 'not_started',
        lastAccessedAt: '',
        trialCount: 0,
        finalResultSummary: 'Pending observation trials',
      },
      hardness: {
        experimentId: 'hardness',
        status: 'not_started',
        lastAccessedAt: '',
        trialCount: 0,
        finalResultSummary: 'Pending observation trials',
      },
    };
    return safeRead<Record<ExperimentId, ExperimentHistoryEntry>>(KEYS.HISTORY, defaults);
  },
  updateHistory(
    id: ExperimentId,
    patch: Partial<ExperimentHistoryEntry>
  ): Record<ExperimentId, ExperimentHistoryEntry> {
    const current = storageService.getHistory();
    const existing = current[id];
    const now = new Date().toISOString();
    current[id] = {
      ...existing,
      ...patch,
      openedAt: existing.openedAt ?? now,
      lastAccessedAt: now,
    };
    safeWrite(KEYS.HISTORY, current);
    return current;
  },

  getVivaProgress(): Record<ExperimentId, VivaProgress> {
    return safeRead<Record<ExperimentId, VivaProgress>>(KEYS.VIVA, {
      acidity: { answeredIds: [], correctIds: [] },
      alkalinity: { answeredIds: [], correctIds: [] },
      hardness: { answeredIds: [], correctIds: [] },
    });
  },
  saveVivaProgress(id: ExperimentId, progress: VivaProgress): void {
    const all = storageService.getVivaProgress();
    all[id] = progress;
    safeWrite(KEYS.VIVA, all);
  },
};
