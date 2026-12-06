import type { WeeklyDataPoint } from '../hooks/useStats';

export type WeeklyChartProps = {
  weeklyData: WeeklyDataPoint[];
};

const MAX_BAR_HEIGHT = 120;
const TOP_PADDING = 24;
const BOTTOM_PADDING = 26;
const SLOT_WIDTH = 48;
const BAR_WIDTH = 26;
const SVG_HEIGHT = TOP_PADDING + MAX_BAR_HEIGHT + BOTTOM_PADDING;

function getShortDayName(dateStr: string): string {
  const parts = dateStr.split('-').map(Number);
  if (parts.length === 3 && parts.every((n) => Number.isFinite(n))) {
    const [year, month, day] = parts;
    return new Date(year, month - 1, day).toLocaleDateString('en-US', {
      weekday: 'short',
    });
  }
  return dateStr;
}

export function WeeklyChart({ weeklyData }: WeeklyChartProps) {
  const hasAnySessions = weeklyData.some((day) => day.minutes > 0);

  if (!hasAnySessions) {
    return (
      <section
        aria-label="Weekly focus chart"
        className="mx-auto w-full max-w-md pt-2"
        data-testid="weekly-chart"
      >
        <p
          className="rounded-2xl border border-slate-200 bg-white/70 px-6 py-10 text-center text-sm text-slate-500 shadow-lg shadow-slate-900/5 backdrop-blur-md transition-colors duration-300 dark:border-slate-800/80 dark:bg-slate-900/50 dark:text-slate-400 dark:shadow-xl"
          data-testid="weekly-chart-empty"
        >
          No sessions yet — start focusing!
        </p>
      </section>
    );
  }

  const maxMinutes = Math.max(...weeklyData.map((d) => d.minutes), 1);
  const svgWidth = Math.max(weeklyData.length, 1) * SLOT_WIDTH;
  const baselineY = TOP_PADDING + MAX_BAR_HEIGHT;

  return (
    <section
      aria-label="Weekly focus chart"
      className="mx-auto w-full max-w-md pt-2"
      data-testid="weekly-chart"
    >
      <div className="rounded-2xl border border-slate-200 bg-white/70 p-5 shadow-lg shadow-slate-900/5 backdrop-blur-md transition-colors duration-300 dark:border-slate-800/80 dark:bg-slate-900/50 dark:shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Last 7 Days
          </p>
          <span className="text-[11px] font-medium text-slate-500">
            Focus minutes
          </span>
        </div>
        <svg
          viewBox={`0 0 ${svgWidth} ${SVG_HEIGHT}`}
          className="h-auto w-full overflow-visible"
          role="img"
          aria-label="Bar chart showing focus minutes over the last 7 days"
        >
          <defs>
            <linearGradient
              id="weekly-bar-today"
              x1="0%"
              y1="0%"
              x2="0%"
              y2="100%"
            >
              <stop offset="0%" stopColor="#8b5cf6" />
              <stop offset="100%" stopColor="#6366f1" />
            </linearGradient>
          </defs>

          <line
            x1={4}
            y1={baselineY}
            x2={svgWidth - 4}
            y2={baselineY}
            className="stroke-slate-200 transition-colors duration-300 dark:stroke-white/10"
            strokeWidth={1}
          />
          {weeklyData.map((point, index) => {
            const isToday = index === weeklyData.length - 1;
            const dayLabel = getShortDayName(point.date);
            const barHeight =
              point.minutes > 0
                ? Math.max(
                    4,
                    Math.round((point.minutes / maxMinutes) * MAX_BAR_HEIGHT),
                  )
                : 0;
            const x = index * SLOT_WIDTH + (SLOT_WIDTH - BAR_WIDTH) / 2;
            const centerX = index * SLOT_WIDTH + SLOT_WIDTH / 2;
            const y = baselineY - barHeight;

            return (
              <g key={point.date}>
                <title>{`${dayLabel} (${point.date}): ${point.minutes} min`}</title>
                <rect
                  x={x}
                  y={y}
                  width={BAR_WIDTH}
                  height={barHeight}
                  rx={4}
                  data-testid="weekly-bar"
                  data-today={isToday ? 'true' : 'false'}
                  data-minutes={point.minutes}
                  fill={isToday ? 'url(#weekly-bar-today)' : undefined}
                  className={`transition-all duration-300 ${
                    isToday
                      ? 'drop-shadow-[0_0_10px_rgba(99,102,241,0.45)]'
                      : 'fill-slate-200 dark:fill-slate-800'
                  }`}
                />
                {point.minutes > 0 && (
                  <text
                    x={centerX}
                    y={y - 7}
                    textAnchor="middle"
                    className={`text-[11px] font-medium tabular-nums ${
                      isToday
                        ? 'fill-indigo-600 dark:fill-indigo-300'
                        : 'fill-slate-500 dark:fill-slate-400'
                    }`}
                  >
                    {point.minutes}m
                  </text>
                )}
                <text
                  x={centerX}
                  y={baselineY + 19}
                  textAnchor="middle"
                  className={`text-xs font-medium ${
                    isToday
                      ? 'fill-slate-900 font-semibold dark:fill-slate-200'
                      : 'fill-slate-500'
                  }`}
                >
                  {dayLabel}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </section>
  );
}
