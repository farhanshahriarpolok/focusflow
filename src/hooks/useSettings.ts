import { useCallback, useState } from 'react';

export const SETTINGS_STORAGE_KEY = 'focusflow.settings';

export type Settings = {
  focus: number;
  shortBreak: number;
  longBreak: number;
};

export const DEFAULT_SETTINGS: Settings = {
  focus: 25,
  shortBreak: 5,
  longBreak: 15,
};

export const MIN_DURATION_MINUTES = 1;
export const MAX_DURATION_MINUTES = 120;

function sanitizeMinutes(value: unknown, fallback: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return fallback;
  }
  const rounded = Math.round(value);
  if (rounded < MIN_DURATION_MINUTES || rounded > MAX_DURATION_MINUTES) {
    return fallback;
  }
  return rounded;
}

export function loadSettings(): Settings {
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) {
      return DEFAULT_SETTINGS;
    }
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) {
      return DEFAULT_SETTINGS;
    }
    const candidate = parsed as Record<string, unknown>;
    return {
      focus: sanitizeMinutes(candidate.focus, DEFAULT_SETTINGS.focus),
      shortBreak: sanitizeMinutes(
        candidate.shortBreak,
        DEFAULT_SETTINGS.shortBreak,
      ),
      longBreak: sanitizeMinutes(
        candidate.longBreak,
        DEFAULT_SETTINGS.longBreak,
      ),
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function useSettings() {
  const [settings, setSettings] = useState<Settings>(() => loadSettings());

  const updateSettings = useCallback((newSettings: Settings) => {
    const sanitized: Settings = {
      focus: sanitizeMinutes(newSettings.focus, DEFAULT_SETTINGS.focus),
      shortBreak: sanitizeMinutes(
        newSettings.shortBreak,
        DEFAULT_SETTINGS.shortBreak,
      ),
      longBreak: sanitizeMinutes(
        newSettings.longBreak,
        DEFAULT_SETTINGS.longBreak,
      ),
    };

    try {
      window.localStorage.setItem(
        SETTINGS_STORAGE_KEY,
        JSON.stringify(sanitized),
      );
    } catch {
      // Ignore storage quota or access errors
    }

    setSettings(sanitized);
  }, []);

  return {
    settings,
    updateSettings,
  };
}
