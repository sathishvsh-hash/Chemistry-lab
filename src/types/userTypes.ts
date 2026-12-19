export type OccupationOption =
  | 'Student'
  | 'Faculty'
  | 'Research Scholar'
  | 'Lab Technician'
  | 'Other';

export const OCCUPATION_OPTIONS: OccupationOption[] = [
  'Student',
  'Faculty',
  'Research Scholar',
  'Lab Technician',
  'Other',
];

/**
 * Validation rules synchronized verbatim with firebase-blueprint.json and firestore.rules.
 */
export const USER_VALIDATION_RULES = {
  userId: {
    minLength: 1,
    maxLength: 128,
    pattern: /^[a-zA-Z0-9_-]+$/,
  },
  fullName: {
    minLength: 2,
    maxLength: 100,
  },
  email: {
    minLength: 5,
    maxLength: 120,
    pattern: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
  },
  occupation: {
    minLength: 2,
    maxLength: 80,
  },
} as const;

export interface LabUserSession {
  userId: string;
  fullName: string;
  email: string;
  occupation: string;
  createdAt: string;
}

export interface RegistrationInput {
  fullName: string;
  email: string;
  occupation: string;
}
