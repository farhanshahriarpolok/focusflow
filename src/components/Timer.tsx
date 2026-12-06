import { FOCUS_SESSIONS_PER_CYCLE } from '../hooks/useTimer';
import type { TimerMode } from '../types';

export type TimerProps = {
  mode: TimerMode;
  secondsLeft: number;
  formattedTime: string;
  isRunning: boolean;
  focusSessionCount: number;
  onStart: () => void;
  onPause: () => void;
  onReset: () => void;
  onSkip: () => void;
  totalSeconds: number;
};

const MODE_LABELS: Record<TimerMode, string> = {
  focus: 'Focus',
  shortBreak: 'Short Break',
  longBreak: 'Long Break',
};

const MODE_GRADIENT_ID: Record<TimerMode, string> = {
  focus: 'timer-ring-focus',
  shortBreak: 'timer-ring-short',
  longBreak: 'timer-ring-long',
};

const MODE_RING_GLOW: Record<TimerMode, string> = {
  focus: 'drop-shadow-[0_0_15px_rgba(99,102,241,0.4)]',
  shortBreak: 'drop-shadow-[0_0_15px_rgba(16,185,129,0.4)]',
  longBreak: 'drop-shadow-[0_0_15px_rgba(245,158,11,0.4)]',
};

const MODE_DOT_COLOR: Record<TimerMode, string> = {
  focus: 'bg-indigo-500 dark:bg-indigo-400 shadow-[0_0_8px_rgba(99,102,241,0.85)]',
  shortBreak: 'bg-emerald-500 dark:bg-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.85)]',
  longBreak: 'bg-amber-500 dark:bg-amber-400 shadow-[0_0_8px_rgba(245,158,11,0.85)]',
};

const VIEWBOX_SIZE = 280;
const STROKE_WIDTH = 10;
const RADIUS = (VIEWBOX_SIZE - STROKE_WIDTH) / 2 - 6;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function Timer({
  mode,
  secondsLeft,
  formattedTime,
  isRunning,
  focusSessionCount,
  onStart,
  onPause,
  onReset,
  onSkip,
  totalSeconds,
}: TimerProps) {
  const progress =
    totalSeconds > 0
      ? Math.min(1, Math.max(0, (totalSeconds - secondsLeft) / totalSeconds))
      : 0;
  const strokeDashoffset = CIRCUMFERENCE * (1 - progress);

  const filledDots =
    mode === 'longBreak'
      ? FOCUS_SESSIONS_PER_CYCLE
      : Math.min(FOCUS_SESSIONS_PER_CYCLE, Math.max(0, focusSessionCount));
  const sessionsRemaining = FOCUS_SESSIONS_PER_CYCLE - filledDots;

  return (
    <section
      aria-label="Pomodoro timer"
      className="flex flex-col items-center gap-7"
    >
      <div className="relative flex h-[228px] w-[228px] items-center justify-center rounded-full bg-white/75 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.9),0_20px_50px_-15px_rgba(15,23,42,0.12)] ring-1 ring-slate-200/80 backdrop-blur-sm transition-colors duration-300 dark:bg-slate-950/60 dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06),0_20px_50px_-15px_rgba(2,6,23,0.9)] dark:ring-0 md:h-[288px] md:w-[288px]">
        <svg
          viewBox={`0 0 ${VIEWBOX_SIZE} ${VIEWBOX_SIZE}`}
          className="h-full w-full -rotate-90 overflow-visible"
          aria-hidden="true"
        >
          <defs>
            <linearGradient
              id="timer-ring-focus"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop offset="0%" stopColor="#6366f1" />
              <stop offset="100%" stopColor="#8b5cf6" />
            </linearGradient>
            <linearGradient
              id="timer-ring-short"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop offset="0%" stopColor="#34d399" />
              <stop offset="100%" stopColor="#14b8a6" />
            </linearGradient>
            <linearGradient
              id="timer-ring-long"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop offset="0%" stopColor="#fbbf24" />
              <stop offset="100%" stopColor="#f97316" />
            </linearGradient>
          </defs>

          <circle
            cx={VIEWBOX_SIZE / 2}
            cy={VIEWBOX_SIZE / 2}
            r={RADIUS}
            fill="none"
            strokeWidth={STROKE_WIDTH}
            className="stroke-slate-200 transition-colors duration-300 dark:stroke-white/5"
          />
          <circle
            cx={VIEWBOX_SIZE / 2}
            cy={VIEWBOX_SIZE / 2}
            r={RADIUS}
            fill="none"
            stroke={`url(#${MODE_GRADIENT_ID[mode]})`}
            strokeWidth={STROKE_WIDTH}
            strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={strokeDashoffset}
            className={`${MODE_RING_GLOW[mode]} transition-[stroke-dashoffset] duration-500 ease-linear`}
          />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2.5 text-center">
          <span className="rounded-full border border-slate-200 bg-slate-100/80 px-3 py-0.5 text-[11px] font-medium uppercase tracking-[0.18em] text-slate-600 transition-colors duration-300 dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
            {MODE_LABELS[mode]}
          </span>
          <time
            aria-live="off"
            className="font-mono text-6xl font-semibold tabular-nums tracking-tighter text-slate-900 transition-colors duration-300 dark:text-white dark:drop-shadow-[0_0_24px_rgba(99,102,241,0.35)] md:text-7xl"
          >
            {formattedTime}
          </time>
          <div className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
            <span
              className={`h-2 w-2 rounded-full transition-all duration-300 ${
                isRunning
                  ? `${MODE_DOT_COLOR[mode]} animate-pulse`
                  : 'bg-slate-300 dark:bg-slate-600'
              }`}
              aria-hidden="true"
            />
            <span>{isRunning ? 'running' : 'paused'}</span>
          </div>
        </div>
      </div>

      <div
        className="flex flex-col items-center gap-2.5"
        role="group"
        aria-label={`Cycle progress: ${filledDots} of ${FOCUS_SESSIONS_PER_CYCLE} focus sessions completed`}
      >
        <div className="flex items-center gap-2" data-testid="cycle-dots">
          {Array.from({ length: FOCUS_SESSIONS_PER_CYCLE }, (_, index) => {
            const isFilled = index < filledDots;
            return (
              <span
                key={index}
                data-filled={isFilled ? 'true' : 'false'}
                className={`h-2 rounded-full transition-all duration-300 ${
                  isFilled
                    ? 'w-7 bg-gradient-to-r from-indigo-500 to-violet-500 shadow-[0_0_12px_rgba(99,102,241,0.55)]'
                    : 'w-4 bg-slate-300 dark:bg-slate-800 dark:ring-1 dark:ring-white/10'
                }`}
              />
            );
          })}
        </div>
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
          {sessionsRemaining === 0
            ? 'Cycle complete — enjoy your long break'
            : `Long break after ${sessionsRemaining} more focus ${
                sessionsRemaining === 1 ? 'session' : 'sessions'
              }`}
        </p>
      </div>

      <div className="flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={isRunning ? onPause : onStart}
          className="rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 px-8 py-3 font-medium text-white shadow-lg shadow-indigo-500/25 transition-all duration-200 hover:from-indigo-400 hover:to-violet-400 hover:shadow-indigo-500/40 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-50 dark:focus-visible:ring-indigo-400 dark:focus-visible:ring-offset-slate-950"
        >
          {isRunning ? 'Pause' : 'Start'}
        </button>
        <button
          type="button"
          onClick={onReset}
          className="rounded-full border border-slate-300 bg-slate-200/50 px-5 py-3 font-medium text-slate-700 backdrop-blur-md transition-all duration-200 hover:bg-slate-300/50 hover:text-slate-900 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:border-white/20 dark:hover:bg-white/10 dark:hover:text-white dark:focus-visible:ring-white/30 dark:focus-visible:ring-offset-slate-950"
        >
          Reset
        </button>
        <button
          type="button"
          onClick={onSkip}
          className="rounded-full border border-slate-300 bg-slate-200/50 px-5 py-3 font-medium text-slate-700 backdrop-blur-md transition-all duration-200 hover:bg-slate-300/50 hover:text-slate-900 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:border-white/20 dark:hover:bg-white/10 dark:hover:text-white dark:focus-visible:ring-white/30 dark:focus-visible:ring-offset-slate-950"
        >
          Skip
        </button>
      </div>
    </section>
  );
}
