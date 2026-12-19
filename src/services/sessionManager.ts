import { LabUserSession } from '../types/userTypes';

const SESSION_KEY = 'act_chem_lab_user_session_v1';

function isValidSession(candidate: unknown): candidate is LabUserSession {
  if (!candidate || typeof candidate !== 'object') return false;
  const record = candidate as Record<string, unknown>;
  return (
    typeof record.userId === 'string' &&
    record.userId.length > 0 &&
    typeof record.fullName === 'string' &&
    record.fullName.length > 0 &&
    typeof record.email === 'string' &&
    record.email.length > 0 &&
    typeof record.occupation === 'string' &&
    record.occupation.length > 0 &&
    typeof record.createdAt === 'string'
  );
}

/**
 * Manages the minimal active user session in browser localStorage so page refreshes
 * preserve access to the Virtual Laboratory without deleting Firestore records on logout.
 */
export const sessionManager = {
  getSession(): LabUserSession | null {
    try {
      const raw = window.localStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      const parsed: unknown = JSON.parse(raw);
      return isValidSession(parsed) ? parsed : null;
    } catch {
      return null;
    }
  },

  saveSession(session: LabUserSession): void {
    try {
      const minimalSession: LabUserSession = {
        userId: session.userId,
        fullName: session.fullName,
        email: session.email,
        occupation: session.occupation,
        createdAt: session.createdAt,
      };
      window.localStorage.setItem(SESSION_KEY, JSON.stringify(minimalSession));
    } catch {
      // Ignore storage quota errors gracefully
    }
  },

  clearSession(): void {
    try {
      window.localStorage.removeItem(SESSION_KEY);
    } catch {
      // Ignore storage errors gracefully
    }
  },
};
