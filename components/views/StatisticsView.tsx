'use client';

import React, { useMemo, useState } from 'react';
import { BarChart3, Play, Trash2 } from 'lucide-react';
import { formatMinutesReadable } from '@/services/statsEngine';
import type {
  DailyStatsSummary,
  ProductivitySession,
  WeeklyStatsSummary,
} from '@/types/pawmate';

interface StatisticsViewProps {
  sessions: ProductivitySession[];
  dailyStats: DailyStatsSummary;
  weeklyStats: WeeklyStatsSummary;
  onStartFirstSession: () => void;
  onClearHistory: () => void;
}

export function StatisticsView({
  sessions,
  dailyStats,
  weeklyStats,
  onStartFirstSession,
  onClearHistory,
}: StatisticsViewProps) {
  const [filterPhase, setFilterPhase] = useState<'all' | 'work' | 'break'>('all');
  const [confirmClear, setConfirmClear] = useState(false);

  const maxDayMinutes = useMemo(() => {
    const peak = Math.max(
      60,
      ...weeklyStats.days.map((d) => d.focusMinutes + d.breakMinutes)
    );
    return peak;
  }, [weeklyStats.days]);

  const filteredSessions = useMemo(() => {
    if (filterPhase === 'all') return sessions;
    return sessions.filter((s) => s.phase === filterPhase);
  }, [sessions, filterPhase]);

  return (
    <div className="space-y-6">
      {/* Summary Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Today Focus</p>
          <p className="mt-1 text-2xl font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
            {formatMinutesReadable(dailyStats.focusMinutes)}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {dailyStats.completionRate}% completion rate
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">7-Day Focus</p>
          <p className="mt-1 text-2xl font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
            {formatMinutesReadable(weeklyStats.totalFocusMinutes)}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {weeklyStats.totalCompletedWork} sessions completed
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Daily Average</p>
          <p className="mt-1 text-2xl font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
            {formatMinutesReadable(weeklyStats.averageDailyFocusMinutes)}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Active days this week
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Active Streak</p>
          <p className="mt-1 text-2xl font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
            {weeklyStats.streakDays} {weeklyStats.streakDays === 1 ? 'day' : 'days'}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {weeklyStats.bestDayLabel
              ? `Best: ${weeklyStats.bestDayLabel} (${formatMinutesReadable(weeklyStats.bestDayMinutes)})`
              : 'No sessions recorded yet'}
          </p>
        </div>
      </div>

      {/* 7-Day Activity Chart */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Weekly Focus & Recovery Breakdown
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Computed strictly from your local SQLite / browser session log
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs text-slate-600 dark:text-slate-300">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-blue-600" />
              Focus
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500" />
              Break
            </span>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-3 items-end h-52 pt-4">
          {weeklyStats.days.map((day) => {
            const focusPct = Math.round((day.focusMinutes / maxDayMinutes) * 100);
            const breakPct = Math.round((day.breakMinutes / maxDayMinutes) * 100);
            return (
              <div
                key={day.date}
                className="flex flex-col items-center justify-end h-full gap-2"
              >
                <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  {day.focusMinutes > 0 ? `${day.focusMinutes}m` : '0m'}
                </span>
                <div className="w-full max-w-[44px] h-36 rounded-md bg-slate-100 dark:bg-slate-800/80 flex flex-col justify-end overflow-hidden p-0.5 gap-0.5">
                  {day.breakMinutes > 0 && (
                    <div
                      style={{ height: `${Math.max(6, breakPct)}%` }}
                      className="w-full rounded-sm bg-emerald-500 transition-all"
                      title={`${day.label} Break: ${day.breakMinutes}m`}
                    />
                  )}
                  {day.focusMinutes > 0 && (
                    <div
                      style={{ height: `${Math.max(8, focusPct)}%` }}
                      className="w-full rounded-sm bg-blue-600 transition-all"
                      title={`${day.label} Focus: ${day.focusMinutes}m`}
                    />
                  )}
                </div>
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  {day.label}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Session Log Table */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Recorded Session History
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {sessions.length} total {sessions.length === 1 ? 'entry' : 'entries'} stored locally
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
              {(['all', 'work', 'break'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilterPhase(tab)}
                  className={`px-3 py-1 text-xs font-medium rounded-md capitalize transition-colors ${
                    filterPhase === tab
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {sessions.length > 0 && !confirmClear && (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear History
              </button>
            )}
            {confirmClear && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    onClearHistory();
                    setConfirmClear(false);
                  }}
                  className="px-3 py-1.5 text-xs font-medium rounded-lg bg-red-600 text-white hover:bg-red-700"
                >
                  Confirm Clear
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>

        {filteredSessions.length === 0 ? (
          <div className="py-12 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-lg">
            <BarChart3 className="h-8 w-8 mx-auto text-slate-400 mb-2" />
            <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
              No productivity sessions logged yet
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto">
              Complete or skip a focus or break block to record real session data here.
            </p>
            <button
              type="button"
              onClick={onStartFirstSession}
              className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700"
            >
              <Play className="h-3.5 w-3.5" />
              Go to Productivity Timer
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                  <th className="py-2.5 pr-4 font-medium">Phase</th>
                  <th className="py-2.5 px-4 font-medium">Outcome</th>
                  <th className="py-2.5 px-4 font-medium text-right">Planned</th>
                  <th className="py-2.5 px-4 font-medium text-right">Actual</th>
                  <th className="py-2.5 pl-4 font-medium text-right">Completed</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredSessions.slice(0, 25).map((s) => (
                  <tr
                    key={s.id}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                  >
                    <td className="py-2.5 pr-4 font-medium text-slate-900 dark:text-slate-100 capitalize">
                      {s.phase}
                    </td>
                    <td className="py-2.5 px-4 text-xs text-slate-600 dark:text-slate-300 capitalize">
                      {s.status}
                    </td>
                    <td className="py-2.5 px-4 font-mono tabular-nums text-right text-slate-600 dark:text-slate-300">
                      {s.plannedMinutes}m
                    </td>
                    <td className="py-2.5 px-4 font-mono tabular-nums text-right text-slate-900 dark:text-slate-100">
                      {Math.floor(s.actualSeconds / 60)}m {s.actualSeconds % 60}s
                    </td>
                    <td className="py-2.5 pl-4 font-mono tabular-nums text-right text-xs text-slate-500 dark:text-slate-400">
                      {new Date(s.endedAt).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
