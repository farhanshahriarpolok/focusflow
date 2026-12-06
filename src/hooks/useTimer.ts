import { useCallback, useEffect, useRef, useState } from 'react';
import { DEFAULT_SETTINGS, type Settings } from './useSettings';
import type { Session, SessionType, TimerMode } from '../types';

export const FOCUS_SESSIONS_PER_CYCLE = 4;

function getDurationSeconds(mode: TimerMode, settings: Settings): number {
  return settings[mode] * 60;
}

function formatTime(totalSeconds: number): string {
  const safeSeconds = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safeSeconds / 60);
  const seconds = safeSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

function createSession(type: SessionType, durationSeconds: number): Session {
  const id =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

  return {
    id,
    type,
    duration: durationSeconds,
    completedAt: Date.now(),
  };
}

export type UseTimerOptions = {
  settings?: Settings;
  onSessionComplete?: (s: Session) => void;
};

export function useTimer({
  settings = DEFAULT_SETTINGS,
  onSessionComplete,
}: UseTimerOptions = {}) {
  const [mode, setMode] = useState<TimerMode>('focus');
  const [secondsLeft, setSecondsLeft] = useState<number>(() =>
    getDurationSeconds('focus', settings),
  );
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [focusSessionCount, setFocusSessionCount] = useState<number>(0);

  const intervalRef = useRef<number | null>(null);
  const modeRef = useRef<TimerMode>(mode);
  const secondsLeftRef = useRef<number>(secondsLeft);
  const isRunningRef = useRef<boolean>(isRunning);
  const focusSessionCountRef = useRef<number>(focusSessionCount);
  const settingsRef = useRef<Settings>(settings);
  const onSessionCompleteRef = useRef(onSessionComplete);
  const hasMountedRef = useRef(false);

  onSessionCompleteRef.current = onSessionComplete;
  modeRef.current = mode;
  secondsLeftRef.current = secondsLeft;
  isRunningRef.current = isRunning;
  focusSessionCountRef.current = focusSessionCount;
  settingsRef.current = settings;

  const clearTimer = useCallback(() => {
    if (intervalRef.current !== null) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const start = useCallback(() => {
    if (isRunningRef.current || secondsLeftRef.current <= 0) {
      return;
    }
    isRunningRef.current = true;
    setIsRunning(true);
  }, []);

  const pause = useCallback(() => {
    clearTimer();
    isRunningRef.current = false;
    setIsRunning(false);
  }, [clearTimer]);

  const reset = useCallback(
    (overrideSettings?: Settings) => {
      clearTimer();
      isRunningRef.current = false;
      setIsRunning(false);
      const activeSettings = overrideSettings ?? settingsRef.current;
      const fullDuration = getDurationSeconds(modeRef.current, activeSettings);
      secondsLeftRef.current = fullDuration;
      setSecondsLeft(fullDuration);
    },
    [clearTimer],
  );

  const skip = useCallback(() => {
    clearTimer();
    isRunningRef.current = false;
    setIsRunning(false);

    const currentMode = modeRef.current;
    const currentSettings = settingsRef.current;
    if (currentMode === 'focus') {
      onSessionCompleteRef.current?.(
        createSession('focus', getDurationSeconds('focus', currentSettings)),
      );
    }

    const nextMode: TimerMode =
      currentMode === 'focus' ? 'shortBreak' : 'focus';
    const nextDuration = getDurationSeconds(nextMode, currentSettings);
    modeRef.current = nextMode;
    secondsLeftRef.current = nextDuration;
    setMode(nextMode);
    setSecondsLeft(nextDuration);
  }, [clearTimer]);

  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }
    reset(settings);
  }, [settings.focus, settings.shortBreak, settings.longBreak, reset]);

  useEffect(() => {
    if (!isRunning || secondsLeftRef.current <= 0) {
      clearTimer();
      return;
    }

    intervalRef.current = window.setInterval(() => {
      const nextSeconds = secondsLeftRef.current - 1;
      if (nextSeconds <= 0) {
        clearTimer();
        isRunningRef.current = false;
        setIsRunning(false);

        const completedMode = modeRef.current;
        const currentSettings = settingsRef.current;
        let nextMode: TimerMode;

        if (completedMode === 'focus') {
          const incrementedCount = focusSessionCountRef.current + 1;
          if (incrementedCount >= FOCUS_SESSIONS_PER_CYCLE) {
            nextMode = 'longBreak';
            focusSessionCountRef.current = 0;
            setFocusSessionCount(0);
          } else {
            nextMode = 'shortBreak';
            focusSessionCountRef.current = incrementedCount;
            setFocusSessionCount(incrementedCount);
          }
        } else {
          nextMode = 'focus';
        }

        const nextDuration = getDurationSeconds(nextMode, currentSettings);
        modeRef.current = nextMode;
        secondsLeftRef.current = nextDuration;
        setMode(nextMode);
        setSecondsLeft(nextDuration);

        onSessionCompleteRef.current?.(
          createSession(
            completedMode,
            getDurationSeconds(completedMode, currentSettings),
          ),
        );
        return;
      }

      secondsLeftRef.current = nextSeconds;
      setSecondsLeft(nextSeconds);
    }, 1000);

    return clearTimer;
  }, [isRunning, clearTimer]);

  return {
    mode,
    secondsLeft,
    totalSeconds: getDurationSeconds(mode, settings),
    isRunning,
    focusSessionCount,
    start,
    pause,
    reset,
    skip,
    formattedTime: formatTime(secondsLeft),
  };
}
