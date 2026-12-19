import {
  collection,
  doc,
  getDoc,
  serverTimestamp,
  Timestamp,
  writeBatch,
} from 'firebase/firestore';
import {
  LabUserSession,
  RegistrationInput,
  USER_VALIDATION_RULES,
} from '../types/userTypes';
import { db, handleFirestoreError, OperationType } from './firebaseConfig';

const USERS_COLLECTION = 'users';
const USER_EMAILS_COLLECTION = 'userEmails';

export interface UserServiceResult {
  ok: boolean;
  session?: LabUserSession;
  error?: string;
  duplicateEmail?: boolean;
  notFound?: boolean;
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function validateFullName(name: string): string | null {
  const trimmed = name.trim();
  if (!trimmed) return 'Please enter your full name.';
  if (trimmed.length < USER_VALIDATION_RULES.fullName.minLength) {
    return `Full name must be at least ${USER_VALIDATION_RULES.fullName.minLength} characters.`;
  }
  if (trimmed.length > USER_VALIDATION_RULES.fullName.maxLength) {
    return `Full name must be ${USER_VALIDATION_RULES.fullName.maxLength} characters or fewer.`;
  }
  return null;
}

export function validateEmail(email: string): string | null {
  const normalized = normalizeEmail(email);
  if (!normalized) return 'Please enter your email address.';
  if (
    normalized.length < USER_VALIDATION_RULES.email.minLength ||
    normalized.length > USER_VALIDATION_RULES.email.maxLength ||
    !USER_VALIDATION_RULES.email.pattern.test(normalized)
  ) {
    return 'Please enter a valid email address (e.g., student@act.edu.in).';
  }
  return null;
}

export function validateOccupation(occupation: string): string | null {
  const trimmed = occupation.trim();
  if (!trimmed) return 'Please select or enter your occupation.';
  if (trimmed.length < USER_VALIDATION_RULES.occupation.minLength) {
    return `Occupation must be at least ${USER_VALIDATION_RULES.occupation.minLength} characters.`;
  }
  if (trimmed.length > USER_VALIDATION_RULES.occupation.maxLength) {
    return `Occupation must be ${USER_VALIDATION_RULES.occupation.maxLength} characters or fewer.`;
  }
  return null;
}

/**
 * Computes a lowercase SHA-256 hex digest of the normalized email address.
 * Allows deterministic exact-email duplicate checks and returning-user lookup
 * without storing plaintext emails in the index collection or enabling listing.
 */
export async function hashEmail(email: string): Promise<string> {
  const normalized = normalizeEmail(email);
  const encoder = new TextEncoder();
  const data = encoder.encode(normalized);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function extractReadableError(error: unknown, fallback: string): string {
  const raw = error instanceof Error ? error.message : String(error);
  const lower = raw.toLowerCase();
  if (lower.includes('quota exceeded')) {
    return 'Database daily quota has been reached. Please try again tomorrow after quota resets.';
  }
  if (lower.includes('offline') || lower.includes('network')) {
    return 'Unable to reach Firebase. Please check your internet connection and try again.';
  }
  if (lower.includes('permission') || lower.includes('insufficient')) {
    return 'Registration could not be completed due to a database rule check. Please verify your details or try again.';
  }
  return fallback;
}

function formatCreatedAt(value: unknown): string {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (typeof value === 'string' && value.trim()) {
    return value;
  }
  return new Date().toISOString();
}

export const firebaseUserService = {
  /**
   * Registers a new user atomically into /users/{userId} and /userEmails/{emailHash}.
   * Prevents duplicate emails and never overwrites an existing user profile.
   */
  async registerUser(input: RegistrationInput): Promise<UserServiceResult> {
    const fullName = input.fullName.trim().slice(0, USER_VALIDATION_RULES.fullName.maxLength);
    const email = normalizeEmail(input.email);
    const occupation = input.occupation.trim().slice(0, USER_VALIDATION_RULES.occupation.maxLength);

    const nameErr = validateFullName(fullName);
    if (nameErr) return { ok: false, error: nameErr };

    const emailErr = validateEmail(email);
    if (emailErr) return { ok: false, error: emailErr };

    const occErr = validateOccupation(occupation);
    if (occErr) return { ok: false, error: occErr };

    let emailHash: string;
    try {
      emailHash = await hashEmail(email);
    } catch {
      return {
        ok: false,
        error: 'Secure hashing is unavailable in this browser environment.',
      };
    }

    const emailIndexPath = `${USER_EMAILS_COLLECTION}/${emailHash}`;
    const emailIndexRef = doc(db, USER_EMAILS_COLLECTION, emailHash);

    // 1. Check whether this email is already registered without reading /users PII.
    try {
      const existingSnap = await getDoc(emailIndexRef);
      if (existingSnap.exists()) {
        return {
          ok: false,
          duplicateEmail: true,
          error:
            'This email address is already registered. Switch to "Returning User" to continue without creating a duplicate profile.',
        };
      }
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.GET, emailIndexPath);
      } catch (wrapped) {
        return {
          ok: false,
          error: extractReadableError(
            wrapped,
            'Could not verify email availability. Please try again.'
          ),
        };
      }
    }

    // 2. Auto-generate document ID for /users/{userId} and write both docs atomically.
    const userDocRef = doc(collection(db, USERS_COLLECTION));
    const userId = userDocRef.id;
    const batch = writeBatch(db);

    batch.set(userDocRef, {
      userId,
      fullName,
      email,
      occupation,
      createdAt: serverTimestamp(),
    });

    batch.set(emailIndexRef, {
      userId,
      fullName,
      occupation,
      createdAt: serverTimestamp(),
    });

    try {
      await batch.commit();
      return {
        ok: true,
        session: {
          userId,
          fullName,
          email,
          occupation,
          createdAt: new Date().toISOString(),
        },
      };
    } catch (error) {
      const raw = error instanceof Error ? error.message.toLowerCase() : '';
      if (raw.includes('permission') || raw.includes('already exists')) {
        // Handle concurrent duplicate registration race cleanly
        try {
          const recheck = await getDoc(emailIndexRef);
          if (recheck.exists()) {
            return {
              ok: false,
              duplicateEmail: true,
              error:
                'This email address is already registered. Switch to "Returning User" to continue.',
            };
          }
        } catch {
          // Fall through to structured error handling
        }
      }

      try {
        handleFirestoreError(error, OperationType.CREATE, `${USERS_COLLECTION}/${userId}`);
      } catch (wrapped) {
        return {
          ok: false,
          error: extractReadableError(
            wrapped,
            'Failed to save your registration in Firebase. Please check your connection and retry.'
          ),
        };
      }
    }
  },

  /**
   * Looks up a previously registered user by exact email hash.
   * Note: This retrieves the stored profile for lab tracking without password
   * or OAuth verification.
   */
  async findReturningUserByEmail(rawEmail: string): Promise<UserServiceResult> {
    const email = normalizeEmail(rawEmail);
    const emailErr = validateEmail(email);
    if (emailErr) return { ok: false, error: emailErr };

    let emailHash: string;
    try {
      emailHash = await hashEmail(email);
    } catch {
      return {
        ok: false,
        error: 'Secure hashing is unavailable in this browser environment.',
      };
    }

    const emailIndexPath = `${USER_EMAILS_COLLECTION}/${emailHash}`;
    try {
      const snap = await getDoc(doc(db, USER_EMAILS_COLLECTION, emailHash));
      if (!snap.exists()) {
        return {
          ok: false,
          notFound: true,
          error:
            'No registered user was found for this email address. Please switch to "New User" to register.',
        };
      }

      const data = snap.data();
      if (
        typeof data.userId !== 'string' ||
        typeof data.fullName !== 'string' ||
        typeof data.occupation !== 'string'
      ) {
        return {
          ok: false,
          error: 'Stored profile data appears incomplete. Please contact the lab administrator.',
        };
      }

      return {
        ok: true,
        session: {
          userId: data.userId,
          fullName: data.fullName,
          email,
          occupation: data.occupation,
          createdAt: formatCreatedAt(data.createdAt),
        },
      };
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.GET, emailIndexPath);
      } catch (wrapped) {
        return {
          ok: false,
          error: extractReadableError(
            wrapped,
            'Unable to look up your profile right now. Please try again.'
          ),
        };
      }
    }
  },
};
