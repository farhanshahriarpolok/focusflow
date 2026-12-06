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
        className="rounded-2xl border border-slate-800/80 bg-slate-900/50 p-5 text-center shadow-xl backdrop-blur-md transition-colors hover:border-white/15"
        data-testid="stat-today"
      >
        <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
          Today
        </p>
        <p className="mt-1.5 bg-gradient-to-br from-white via-indigo-100 to-indigo-400 bg-clip-text text-4xl font-bold tabular-nums tracking-tight text-transparent">
          {todayFocusCount}
        </p>
        <p className="mt-1 text-xs font-medium text-slate-500">sessions</p>
      </div>

      <div
        className="rounded-2xl border border-slate-800/80 bg-slate-900/50 p-5 text-center shadow-xl backdrop-blur-md transition-colors hover:border-white/15"
        data-testid="stat-streak"
      >
        <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
          🔥 Streak
        </p>
        <p className="mt-1.5 bg-gradient-to-br from-white via-violet-100 to-violet-400 bg-clip-text text-4xl font-bold tabular-nums tracking-tight text-transparent">
          {streak}
        </p>
        <p className="mt-1 text-xs font-medium text-slate-500">days</p>
      </div>
    </section>
  );
}
