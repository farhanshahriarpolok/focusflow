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

const MODE_RING_STROKE: Record<TimerMode, string> = {
  focus: 'stroke-indigo-500',
  shortBreak: 'stroke-emerald-500',
  longBreak: 'stroke-amber-500',
};

const MODE_DOT_COLOR: Record<TimerMode, string> = {
  focus: 'bg-indigo-500',
  shortBreak: 'bg-emerald-500',
  longBreak: 'bg-amber-500',
};

const VIEWBOX_SIZE = 280;
const STROKE_WIDTH = 10;
const RADIUS = (VIEWBOX_SIZE - STROKE_WIDTH) / 2 - 4;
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
      className="flex flex-col items-center gap-6"
    >
      <div className="relative flex h-[220px] w-[220px] items-center justify-center md:h-[280px] md:w-[280px]">
        <svg
          viewBox={`0 0 ${VIEWBOX_SIZE} ${VIEWBOX_SIZE}`}
          className="h-full w-full -rotate-90"
          aria-hidden="true"
        >
          <circle
            cx={VIEWBOX_SIZE / 2}
            cy={VIEWBOX_SIZE / 2}
            r={RADIUS}
            fill="none"
            strokeWidth={STROKE_WIDTH}
            className="stroke-slate-800"
          />
          <circle
            cx={VIEWBOX_SIZE / 2}
            cy={VIEWBOX_SIZE / 2}
            r={RADIUS}
            fill="none"
            strokeWidth={STROKE_WIDTH}
            strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={strokeDashoffset}
            className={`${MODE_RING_STROKE[mode]} transition-[stroke-dashoffset,stroke] duration-500 ease-linear`}
          />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-center">
          <span className="text-xs font-medium uppercase tracking-wide text-slate-400">
            {MODE_LABELS[mode]}
          </span>
          <time
            aria-live="off"
            className="font-mono text-6xl font-semibold tabular-nums tracking-tight text-slate-100 md:text-7xl"
          >
            {formattedTime}
          </time>
          <div className="flex items-center gap-1.5 text-xs uppercase tracking-wider text-slate-400">
            <span
              className={`h-2 w-2 rounded-full ${
                isRunning
                  ? `${MODE_DOT_COLOR[mode]} animate-pulse`
                  : 'bg-slate-600'
              }`}
              aria-hidden="true"
            />
            <span>{isRunning ? 'running' : 'paused'}</span>
          </div>
        </div>
      </div>

      <div
        className="flex flex-col items-center gap-2"
        role="group"
        aria-label={`Cycle progress: ${filledDots} of ${FOCUS_SESSIONS_PER_CYCLE} focus sessions completed`}
      >
        <div className="flex items-center gap-2.5" data-testid="cycle-dots">
          {Array.from({ length: FOCUS_SESSIONS_PER_CYCLE }, (_, index) => {
            const isFilled = index < filledDots;
            return (
              <span
                key={index}
                data-filled={isFilled ? 'true' : 'false'}
                className={`h-2.5 w-2.5 rounded-full transition-colors duration-300 ${
                  isFilled ? 'bg-indigo-500' : 'bg-slate-800 ring-1 ring-slate-700'
                }`}
              />
            );
          })}
        </div>
        <p className="text-xs text-slate-400">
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
          className="rounded-full bg-indigo-500 px-8 py-3 font-medium text-white transition-colors hover:bg-indigo-400 active:bg-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
        >
          {isRunning ? 'Pause' : 'Start'}
        </button>
        <button
          type="button"
          onClick={onReset}
          className="rounded-full bg-slate-800 px-5 py-3 font-medium text-slate-100 transition-colors hover:bg-slate-700 active:bg-slate-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-500 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
        >
          Reset
        </button>
        <button
          type="button"
          onClick={onSkip}
          className="rounded-full bg-slate-800 px-5 py-3 font-medium text-slate-100 transition-colors hover:bg-slate-700 active:bg-slate-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-500 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
        >
          Skip
        </button>
      </div>
    </section>
  );
}
