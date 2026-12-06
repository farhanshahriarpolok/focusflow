import type { WeeklyDataPoint } from '../hooks/useStats';

export type WeeklyChartProps = {
  weeklyData: WeeklyDataPoint[];
};

const MAX_BAR_HEIGHT = 120;
const TOP_PADDING = 22;
const BOTTOM_PADDING = 24;
const SLOT_WIDTH = 48;
const BAR_WIDTH = 28;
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
        className="mx-auto w-full max-w-md pt-6"
        data-testid="weekly-chart"
      >
        <p
          className="rounded-xl border border-slate-800 bg-slate-900/60 px-4 py-8 text-center text-sm text-slate-400"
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
      className="mx-auto w-full max-w-md pt-6"
      data-testid="weekly-chart"
    >
      <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
        <p className="mb-3 text-center text-xs uppercase tracking-wider text-slate-400">
          Last 7 Days (minutes)
        </p>
        <svg
          viewBox={`0 0 ${svgWidth} ${SVG_HEIGHT}`}
          className="h-auto w-full"
          role="img"
          aria-label="Bar chart showing focus minutes over the last 7 days"
        >
          <line
            x1={4}
            y1={baselineY}
            x2={svgWidth - 4}
            y2={baselineY}
            className="stroke-slate-800"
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
                  rx={6}
                  data-testid="weekly-bar"
                  data-today={isToday ? 'true' : 'false'}
                  data-minutes={point.minutes}
                  className={`transition-all duration-300 ${
                    isToday ? 'fill-indigo-500' : 'fill-slate-700'
                  }`}
                />
                {point.minutes > 0 && (
                  <text
                    x={centerX}
                    y={y - 6}
                    textAnchor="middle"
                    className={`text-[11px] tabular-nums ${
                      isToday
                        ? 'fill-indigo-300 font-medium'
                        : 'fill-slate-400'
                    }`}
                  >
                    {point.minutes}m
                  </text>
                )}
                <text
                  x={centerX}
                  y={baselineY + 18}
                  textAnchor="middle"
                  className={`text-xs ${
                    isToday
                      ? 'fill-slate-100 font-semibold'
                      : 'fill-slate-400'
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
