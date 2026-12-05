import type {
  DailyStatsSummary,
  ProductivitySession,
  WeeklyDayPoint,
  WeeklyStatsSummary,
} from '../types/pawmate';

export function toLocalDateKey(dateInput: Date | string): string {
  const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function computeDailyStats(
  sessions: ProductivitySession[],
  targetDate: Date = new Date()
): DailyStatsSummary {
  const targetKey = toLocalDateKey(targetDate);
  const daySessions = sessions.filter(
    (s) => toLocalDateKey(s.endedAt || s.startedAt) === targetKey
  );

  let focusSeconds = 0;
  let breakSeconds = 0;
  let completedWorkCount = 0;
  let skippedWorkCount = 0;
  let completedBreakCount = 0;
  let skippedBreakCount = 0;

  for (const session of daySessions) {
    if (session.phase === 'work') {
      focusSeconds += Math.max(0, session.actualSeconds);
      if (session.status === 'completed') {
        completedWorkCount += 1;
      } else {
        skippedWorkCount += 1;
      }
    } else {
      breakSeconds += Math.max(0, session.actualSeconds);
      if (session.status === 'completed') {
        completedBreakCount += 1;
      } else {
        skippedBreakCount += 1;
      }
    }
  }

  const totalWorkAttempts = completedWorkCount + skippedWorkCount;
  const completionRate =
    totalWorkAttempts > 0
      ? Math.round((completedWorkCount / totalWorkAttempts) * 100)
      : 0;

  return {
    date: targetKey,
    focusMinutes: Math.round(focusSeconds / 60),
    breakMinutes: Math.round(breakSeconds / 60),
    completedWorkCount,
    skippedWorkCount,
    completedBreakCount,
    skippedBreakCount,
    completionRate,
  };
}

export function computeStreakDays(
  sessions: ProductivitySession[],
  referenceDate: Date = new Date()
): number {
  const activeDates = new Set<string>();
  for (const s of sessions) {
    if (s.phase === 'work' && s.actualSeconds >= 60) {
      activeDates.add(toLocalDateKey(s.endedAt || s.startedAt));
    }
  }

  if (activeDates.size === 0) return 0;

  let streak = 0;
  const cursor = new Date(referenceDate);
  cursor.setHours(0, 0, 0, 0);

  // If today has no logged focus yet, allow streak starting from yesterday
  const todayKey = toLocalDateKey(cursor);
  if (!activeDates.has(todayKey)) {
    cursor.setDate(cursor.getDate() - 1);
  }

  while (activeDates.has(toLocalDateKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return streak;
}

export function computeWeeklyStats(
  sessions: ProductivitySession[],
  referenceDate: Date = new Date()
): WeeklyStatsSummary {
  const days: WeeklyDayPoint[] = [];
  const weekdayFormatter = new Intl.DateTimeFormat('en-US', { weekday: 'short' });

  for (let offset = 6; offset >= 0; offset--) {
    const d = new Date(referenceDate);
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - offset);
    const daily = computeDailyStats(sessions, d);
    days.push({
      date: daily.date,
      label: weekdayFormatter.format(d),
      focusMinutes: daily.focusMinutes,
      breakMinutes: daily.breakMinutes,
      completedWorkCount: daily.completedWorkCount,
    });
  }

  const totalFocusMinutes = days.reduce((sum, d) => sum + d.focusMinutes, 0);
  const totalBreakMinutes = days.reduce((sum, d) => sum + d.breakMinutes, 0);
  const totalCompletedWork = days.reduce((sum, d) => sum + d.completedWorkCount, 0);

  let bestDayLabel: string | null = null;
  let bestDayMinutes = 0;
  for (const d of days) {
    if (d.focusMinutes > bestDayMinutes) {
      bestDayMinutes = d.focusMinutes;
      bestDayLabel = d.label;
    }
  }

  const activeDaysCount = days.filter((d) => d.focusMinutes > 0).length;

  return {
    days,
    totalFocusMinutes,
    totalBreakMinutes,
    totalCompletedWork,
    averageDailyFocusMinutes:
      activeDaysCount > 0 ? Math.round(totalFocusMinutes / activeDaysCount) : 0,
    streakDays: computeStreakDays(sessions, referenceDate),
    bestDayLabel,
    bestDayMinutes,
  };
}

export function formatMinutesReadable(totalMinutes: number): string {
  const mins = Math.max(0, Math.round(totalMinutes));
  if (mins < 60) return `${mins}m`;
  const hours = Math.floor(mins / 60);
  const rem = mins % 60;
  return rem === 0 ? `${hours}h` : `${hours}h ${rem}m`;
}
