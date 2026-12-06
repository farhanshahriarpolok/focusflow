import { useCallback, useEffect, useRef, useState } from 'react';
import { StatsBar } from './components/StatsBar';
import { Timer } from './components/Timer';
import { WeeklyChart } from './components/WeeklyChart';
import { useStats } from './hooks/useStats';
import { MODE_DURATIONS, useTimer } from './hooks/useTimer';
import { playBeep } from './lib/beep';
import { saveSession } from './lib/storage';
import type { Session } from './types';

export default function App() {
  const { todayFocusCount, streak, weeklyData, refreshStats } = useStats();
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimeoutRef = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    if (toastTimeoutRef.current !== null) {
      window.clearTimeout(toastTimeoutRef.current);
    }
    setToastMessage(message);
    toastTimeoutRef.current = window.setTimeout(() => {
      setToastMessage(null);
      toastTimeoutRef.current = null;
    }, 3000);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimeoutRef.current !== null) {
        window.clearTimeout(toastTimeoutRef.current);
      }
    };
  }, []);

  const handleSessionComplete = useCallback(
    (session: Session) => {
      saveSession(session);
      refreshStats();
      playBeep();
      showToast(
        session.type === 'focus'
          ? 'Focus Session Complete! Time for a break.'
          : 'Break over! Ready to focus?',
      );
    },
    [refreshStats, showToast],
  );

  const {
    mode,
    secondsLeft,
    isRunning,
    focusSessionCount,
    start,
    pause,
    reset,
    skip,
    formattedTime,
  } = useTimer({ onSessionComplete: handleSessionComplete });

  useEffect(() => {
    document.title = isRunning ? `${formattedTime} - FocusFlow` : 'FocusFlow';
    return () => {
      document.title = 'FocusFlow';
    };
  }, [isRunning, formattedTime]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.code !== 'Space' && event.key !== ' ') {
        return;
      }

      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      event.preventDefault();
      if (event.repeat) {
        return;
      }

      if (isRunning) {
        pause();
      } else {
        start();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isRunning, pause, start]);

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center gap-8 p-6">
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          data-testid="completion-toast"
          className="fixed left-1/2 top-4 z-50 w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 rounded-full border border-indigo-500/40 bg-slate-900/95 px-5 py-2.5 text-center text-sm font-medium text-slate-100 shadow-lg shadow-indigo-950/50 backdrop-blur"
        >
          {toastMessage}
        </div>
      )}

      <h1 className="text-sm uppercase tracking-widest text-slate-400">
        FocusFlow
      </h1>
      <Timer
        mode={mode}
        secondsLeft={secondsLeft}
        formattedTime={formattedTime}
        isRunning={isRunning}
        focusSessionCount={focusSessionCount}
        onStart={start}
        onPause={pause}
        onReset={reset}
        onSkip={skip}
        totalSeconds={MODE_DURATIONS[mode]}
      />
      <div className="mt-8 flex w-full max-w-sm flex-col gap-6">
        <StatsBar todayFocusCount={todayFocusCount} streak={streak} />
        <WeeklyChart weeklyData={weeklyData} />
      </div>
      <footer className="mt-8 pb-2 text-center text-xs text-slate-500">
        Built with FocusFlow ·{' '}
        <a
          href="https://github.com/farhanshahriarpolok/focusflow"
          target="_blank"
          rel="noopener noreferrer"
          className="text-slate-400 underline-offset-4 transition-colors hover:text-indigo-400 hover:underline"
        >
          GitHub
        </a>
      </footer>
    </main>
  );
}
