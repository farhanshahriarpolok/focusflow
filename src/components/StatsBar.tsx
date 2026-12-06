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
        className="rounded-2xl border border-slate-200 bg-white/70 p-5 text-center shadow-lg shadow-slate-900/5 backdrop-blur-md transition-colors duration-300 hover:border-slate-300 dark:border-slate-800/80 dark:bg-slate-900/50 dark:shadow-xl dark:hover:border-white/15"
        data-testid="stat-today"
      >
        <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Today
        </p>
        <p className="mt-1.5 bg-gradient-to-br from-indigo-600 via-indigo-500 to-violet-600 bg-clip-text text-4xl font-bold tabular-nums tracking-tight text-transparent dark:from-white dark:via-indigo-100 dark:to-indigo-400">
          {todayFocusCount}
        </p>
        <p className="mt-1 text-xs font-medium text-slate-500">sessions</p>
      </div>

      <div
        className="rounded-2xl border border-slate-200 bg-white/70 p-5 text-center shadow-lg shadow-slate-900/5 backdrop-blur-md transition-colors duration-300 hover:border-slate-300 dark:border-slate-800/80 dark:bg-slate-900/50 dark:shadow-xl dark:hover:border-white/15"
        data-testid="stat-streak"
      >
        <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
          🔥 Streak
        </p>
        <p className="mt-1.5 bg-gradient-to-br from-violet-600 via-purple-500 to-indigo-600 bg-clip-text text-4xl font-bold tabular-nums tracking-tight text-transparent dark:from-white dark:via-violet-100 dark:to-violet-400">
          {streak}
        </p>
        <p className="mt-1 text-xs font-medium text-slate-500">days</p>
      </div>
    </section>
  );
}
