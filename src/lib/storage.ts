import type { Session } from '../types';

export const STORAGE_KEY = 'focusflow.sessions';

function isValidSession(value: unknown): value is Session {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.id === 'string' &&
    (candidate.type === 'focus' ||
      candidate.type === 'shortBreak' ||
      candidate.type === 'longBreak') &&
    typeof candidate.duration === 'number' &&
    Number.isFinite(candidate.duration) &&
    typeof candidate.completedAt === 'number' &&
    Number.isFinite(candidate.completedAt)
  );
}

export function loadSessions(): Session[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.filter(isValidSession);
  } catch {
    return [];
  }
}

export function saveSession(session: Session): void {
  try {
    const existing = loadSessions();
    const updated = [...existing, session];
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota or access errors
  }
}
