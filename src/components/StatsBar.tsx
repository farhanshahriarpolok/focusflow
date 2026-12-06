export type StatsBarProps = {
  todayFocusCount: number;
  streak: number;
};

export function StatsBar({ todayFocusCount, streak }: StatsBarProps) {
  return (
    <section
      aria-label="Focus statistics"
      className="grid grid-cols-2 gap-4"
      data-testid="stats-bar"
    >
      <div
        className="rounded-xl border border-slate-800 bg-slate-900 p-4 text-center"
        data-testid="stat-today"
      >
        <p className="text-sm text-slate-400">Today</p>
        <p className="mt-1 text-3xl font-bold tabular-nums text-slate-100">
          {todayFocusCount}
        </p>
        <p className="mt-0.5 text-xs text-slate-400">sessions</p>
      </div>

      <div
        className="rounded-xl border border-slate-800 bg-slate-900 p-4 text-center"
        data-testid="stat-streak"
      >
        <p className="text-sm text-slate-400">🔥 Streak</p>
        <p className="mt-1 text-3xl font-bold tabular-nums text-slate-100">
          {streak}
        </p>
        <p className="mt-0.5 text-xs text-slate-400">days</p>
      </div>
    </section>
  );
}
