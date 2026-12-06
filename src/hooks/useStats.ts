import { useCallback, useState } from 'react';
import { loadSessions } from '../lib/storage';
import type { Session } from '../types';

export type WeeklyDataPoint = {
  date: string;
  minutes: number;
};

export type Stats = {
  todayFocusCount: number;
  streak: number;
  weeklyData: WeeklyDataPoint[];
};

function toLocalDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function calculateStats(
  sessions: Session[],
  now: Date = new Date(),
): Stats {
  const countByDate = new Map<string, number>();
  const secondsByDate = new Map<string, number>();

  for (const session of sessions) {
    if (session.type !== 'focus') {
      continue;
    }
    const key = toLocalDateKey(new Date(session.completedAt));
    countByDate.set(key, (countByDate.get(key) ?? 0) + 1);
    secondsByDate.set(key, (secondsByDate.get(key) ?? 0) + session.duration);
  }

  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
  );
  const todayKey = toLocalDateKey(startOfToday);
  const todayFocusCount = countByDate.get(todayKey) ?? 0;

  let offsetDays = todayFocusCount > 0 ? 0 : 1;
  let streak = 0;

  while (true) {
    const cursor = new Date(
      startOfToday.getFullYear(),
      startOfToday.getMonth(),
      startOfToday.getDate() - offsetDays,
    );
    const key = toLocalDateKey(cursor);
    if ((countByDate.get(key) ?? 0) > 0) {
      streak += 1;
      offsetDays += 1;
    } else {
      break;
    }
  }

  const weeklyData: WeeklyDataPoint[] = [];
  for (let offset = 6; offset >= 0; offset -= 1) {
    const day = new Date(
      startOfToday.getFullYear(),
      startOfToday.getMonth(),
      startOfToday.getDate() - offset,
    );
    const key = toLocalDateKey(day);
    const totalSeconds = secondsByDate.get(key) ?? 0;
    weeklyData.push({
      date: key,
      minutes: Math.round(totalSeconds / 60),
    });
  }

  return {
    todayFocusCount,
    streak,
    weeklyData,
  };
}

export function useStats() {
  const [stats, setStats] = useState<Stats>(() =>
    calculateStats(loadSessions()),
  );

  const refreshStats = useCallback(() => {
    setStats(calculateStats(loadSessions()));
  }, []);

  return {
    todayFocusCount: stats.todayFocusCount,
    streak: stats.streak,
    weeklyData: stats.weeklyData,
    refreshStats,
  };
}
