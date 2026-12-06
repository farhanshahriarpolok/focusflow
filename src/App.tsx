import { useCallback, useEffect, useRef, useState } from 'react';
import { SettingsModal } from './components/SettingsModal';
import { StatsBar } from './components/StatsBar';
import { Timer } from './components/Timer';
import { WeeklyChart } from './components/WeeklyChart';
import { useSettings, type Settings } from './hooks/useSettings';
import { useStats } from './hooks/useStats';
import { useTheme } from './hooks/useTheme';
import { useTimer } from './hooks/useTimer';
import { playBeep } from './lib/beep';
import { saveSession } from './lib/storage';
import type { Session } from './types';

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const { settings, updateSettings } = useSettings();
  const { todayFocusCount, streak, weeklyData, refreshStats } = useStats();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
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
    totalSeconds,
    isRunning,
    focusSessionCount,
    start,
    pause,
    reset,
    skip,
    formattedTime,
  } = useTimer({ settings, onSessionComplete: handleSessionComplete });

  const handleSaveSettings = useCallback(
    (newSettings: Settings) => {
      updateSettings(newSettings);
      reset(newSettings);
      setIsSettingsOpen(false);
    },
    [updateSettings, reset],
  );

  useEffect(() => {
    document.title = isRunning ? `${formattedTime} - FocusFlow` : 'FocusFlow';
    return () => {
      document.title = 'FocusFlow';
    };
  }, [isRunning, formattedTime]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (isSettingsOpen) {
        return;
      }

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
  }, [isRunning, isSettingsOpen, pause, start]);

  return (
    <div className="app-glow min-h-screen bg-slate-50 text-slate-900 transition-colors duration-300 dark:bg-[#020617] dark:text-slate-100">
      <main className="relative mx-auto flex min-h-screen max-w-4xl flex-col items-center gap-10 px-6 pb-24 pt-12">
        {toastMessage && (
          <div
            role="status"
            aria-live="polite"
            data-testid="completion-toast"
            className="fixed left-1/2 top-5 z-50 w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 animate-slide-down rounded-full border border-slate-200/80 bg-white/90 px-5 py-2.5 text-center text-sm font-medium text-slate-900 shadow-xl shadow-slate-900/10 backdrop-blur-md dark:border-white/10 dark:bg-slate-800/80 dark:text-slate-100 dark:shadow-2xl dark:shadow-indigo-950/60"
          >
            {toastMessage}
          </div>
        )}

        <div className="absolute right-6 top-10 flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
            }
            data-testid="theme-toggle"
            className="rounded-full border border-slate-200/80 bg-white/70 p-2.5 text-slate-600 shadow-sm backdrop-blur-md transition-all duration-200 hover:border-slate-300 hover:bg-white hover:text-slate-900 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:shadow-none dark:hover:border-white/20 dark:hover:bg-white/10 dark:hover:text-white dark:focus-visible:ring-indigo-400 dark:focus-visible:ring-offset-slate-950"
          >
            {theme === 'dark' ? (
              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.8}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2" />
                <path d="M12 20v2" />
                <path d="m4.93 4.93 1.41 1.41" />
                <path d="m17.66 17.66 1.41 1.41" />
                <path d="M2 12h2" />
                <path d="M20 12h2" />
                <path d="m6.34 17.66-1.41 1.41" />
                <path d="m19.07 4.93-1.41 1.41" />
              </svg>
            ) : (
              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.8}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
              </svg>
            )}
          </button>

          <button
            type="button"
            onClick={() => setIsSettingsOpen(true)}
            aria-label="Open timer settings"
            data-testid="settings-button"
            className="rounded-full border border-slate-200/80 bg-white/70 p-2.5 text-slate-600 shadow-sm backdrop-blur-md transition-all duration-200 hover:border-slate-300 hover:bg-white hover:text-slate-900 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:shadow-none dark:hover:border-white/20 dark:hover:bg-white/10 dark:hover:text-white dark:focus-visible:ring-indigo-400 dark:focus-visible:ring-offset-slate-950"
          >
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.8}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          </button>
        </div>

        <header className="flex items-center gap-2">
          <span
            className="h-2 w-2 rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 shadow-[0_0_10px_rgba(99,102,241,0.85)]"
            aria-hidden="true"
          />
          <h1 className="bg-gradient-to-r from-slate-900 to-slate-600 bg-clip-text text-sm font-semibold uppercase tracking-[0.22em] text-transparent dark:from-slate-100 dark:to-slate-400">
            FocusFlow
          </h1>
        </header>

        <Timer
          mode={mode}
          secondsLeft={secondsLeft}
          formattedTime={formattedTime}
          isRunning={isRunning}
          focusSessionCount={focusSessionCount}
          onStart={start}
          onPause={pause}
          onReset={() => reset()}
          onSkip={skip}
          totalSeconds={totalSeconds}
        />

        <div className="mt-2 flex w-full max-w-md flex-col gap-4">
          <StatsBar todayFocusCount={todayFocusCount} streak={streak} />
          <WeeklyChart weeklyData={weeklyData} />
        </div>

        <footer className="mt-auto pt-6 text-center text-sm text-slate-500">
          Built with FocusFlow ·{' '}
          <a
            href="https://github.com/farhanshahriarpolok/focusflow"
            target="_blank"
            rel="noopener noreferrer"
            className="text-slate-600 underline-offset-4 transition-colors hover:text-indigo-600 hover:underline dark:text-slate-400 dark:hover:text-indigo-400"
          >
            GitHub
          </a>
        </footer>

        <SettingsModal
          isOpen={isSettingsOpen}
          onClose={() => setIsSettingsOpen(false)}
          settings={settings}
          onSave={handleSaveSettings}
        />
      </main>
    </div>
  );
}
