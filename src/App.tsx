import { useCallback, useEffect } from 'react';
import { StatsBar } from './components/StatsBar';
import { Timer } from './components/Timer';
import { WeeklyChart } from './components/WeeklyChart';
import { useStats } from './hooks/useStats';
import { MODE_DURATIONS, useTimer } from './hooks/useTimer';
import { saveSession } from './lib/storage';
import type { Session } from './types';

export default function App() {
  const { todayFocusCount, streak, weeklyData, refreshStats } = useStats();

  const handleSessionComplete = useCallback(
    (session: Session) => {
      saveSession(session);
      refreshStats();
    },
    [refreshStats],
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
    <main className="min-h-screen flex flex-col items-center justify-center gap-8 p-6">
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
    </main>
  );
}
