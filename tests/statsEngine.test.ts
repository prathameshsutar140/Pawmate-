import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeDailyStats,
  computeWeeklyStats,
} from '../services/statsEngine.ts';
import type { ProductivitySession } from '../types/pawmate.ts';

test('stats engine returns exact zeros with no recorded sessions', () => {
  const ref = new Date('2026-12-04T12:00:00');
  const daily = computeDailyStats([], ref);
  const weekly = computeWeeklyStats([], ref);

  assert.equal(daily.focusMinutes, 0);
  assert.equal(daily.completedWorkCount, 0);
  assert.equal(daily.completionRate, 0);
  assert.equal(weekly.totalFocusMinutes, 0);
  assert.equal(weekly.streakDays, 0);
  assert.equal(weekly.days.length, 7);
});

test('stats engine aggregates real completed and skipped sessions accurately', () => {
  const ref = new Date('2026-12-04T15:00:00');
  const sessions: ProductivitySession[] = [
    {
      id: '1',
      phase: 'work',
      plannedMinutes: 50,
      actualSeconds: 3000,
      status: 'completed',
      startedAt: '2026-12-04T09:00:00',
      endedAt: '2026-12-04T09:50:00',
    },
    {
      id: '2',
      phase: 'break',
      plannedMinutes: 15,
      actualSeconds: 900,
      status: 'completed',
      startedAt: '2026-12-04T09:50:00',
      endedAt: '2026-12-04T10:05:00',
    },
    {
      id: '3',
      phase: 'work',
      plannedMinutes: 50,
      actualSeconds: 1500,
      status: 'skipped',
      startedAt: '2026-12-04T10:05:00',
      endedAt: '2026-12-04T10:30:00',
    },
    {
      id: '4',
      phase: 'work',
      plannedMinutes: 50,
      actualSeconds: 3000,
      status: 'completed',
      startedAt: '2026-12-03T14:00:00',
      endedAt: '2026-12-03T14:50:00',
    },
  ];

  const daily = computeDailyStats(sessions, ref);
  assert.equal(daily.focusMinutes, 75);
  assert.equal(daily.breakMinutes, 15);
  assert.equal(daily.completedWorkCount, 1);
  assert.equal(daily.skippedWorkCount, 1);
  assert.equal(daily.completionRate, 50);

  const weekly = computeWeeklyStats(sessions, ref);
  assert.equal(weekly.totalFocusMinutes, 125);
  assert.equal(weekly.totalBreakMinutes, 15);
  assert.equal(weekly.streakDays, 2);
});
