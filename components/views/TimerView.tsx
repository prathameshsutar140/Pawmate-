'use client';

import React from 'react';
import {
  BellOff,
  Check,
  Coffee,
  FastForward,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import {
  BREAK_ACTIVITIES,
  formatCountdown,
  getBreakActivityById,
} from '@/services/timerEngine';
import type {
  BreakActivityId,
  PawMateSettings,
  PersistedTimerState,
} from '@/types/pawmate';

interface TimerViewProps {
  settings: PawMateSettings;
  timer: PersistedTimerState;
  onStart: () => void;
  onPause: () => void;
  onResume: () => void;
  onReset: () => void;
  onSkip: () => void;
  onSnooze: (mins?: number) => void;
  onUpdateSettings: (patch: Partial<PawMateSettings>) => void;
  onSelectBreakActivity: (id: BreakActivityId) => void;
}

export function TimerView({
  settings,
  timer,
  onStart,
  onPause,
  onResume,
  onReset,
  onSkip,
  onSnooze,
  onUpdateSettings,
  onSelectBreakActivity,
}: TimerViewProps) {
  const progress =
    timer.totalSeconds > 0
      ? Math.min(
          1,
          Math.max(0, (timer.totalSeconds - timer.remainingSeconds) / timer.totalSeconds)
        )
      : 0;
  const radius = 104;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress);
  const activeActivity = getBreakActivityById(timer.activeBreakActivity);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Main Circular Timer Console */}
        <section className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col items-center justify-between">
          <div className="w-full flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                Productivity Cycle Timer
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Default cadence: 50 minutes deep work · 15 minutes restorative break
              </p>
            </div>
            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
              Cycles today: {timer.completedCyclesToday}
            </span>
          </div>

          <div className="relative my-8 flex items-center justify-center">
            <svg width="248" height="248" viewBox="0 0 248 248" className="-rotate-90">
              <circle
                cx="124"
                cy="124"
                r={radius}
                fill="none"
                strokeWidth="10"
                className="stroke-slate-100 dark:stroke-slate-800"
              />
              <circle
                cx="124"
                cy="124"
                r={radius}
                fill="none"
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                className={`transition-all duration-500 ${
                  timer.phase === 'work' ? 'stroke-blue-600' : 'stroke-emerald-600'
                }`}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {timer.phase === 'work' ? 'Work Session' : 'Break Session'}
              </span>
              <span className="mt-1 font-mono text-5xl font-semibold tabular-nums text-slate-900 dark:text-white">
                {formatCountdown(timer.remainingSeconds)}
              </span>
              <span className="mt-1 text-xs text-slate-500 dark:text-slate-400 capitalize">
                {timer.status}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5">
            {timer.status === 'idle' && (
              <button
                type="button"
                onClick={onStart}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors"
              >
                <Play className="h-4 w-4" />
                Start {timer.phase === 'work' ? 'Work' : 'Break'}
              </button>
            )}
            {(timer.status === 'running' || timer.status === 'snoozed') && (
              <button
                type="button"
                onClick={onPause}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-200 transition-colors"
              >
                <Pause className="h-4 w-4" />
                Pause
              </button>
            )}
            {timer.status === 'paused' && (
              <button
                type="button"
                onClick={onResume}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors"
              >
                <Play className="h-4 w-4" />
                Resume
              </button>
            )}

            <button
              type="button"
              onClick={onSkip}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <FastForward className="h-4 w-4" />
              {timer.phase === 'work' ? 'Skip Work' : 'Skip Break'}
            </button>

            <button
              type="button"
              onClick={() => onSnooze(5)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <BellOff className="h-4 w-4" />
              Snooze +5m
            </button>

            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <RotateCcw className="h-4 w-4" />
              Reset
            </button>
          </div>
        </section>

        {/* Custom Duration & Cycle Configuration */}
        <section className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-6">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Durations & Automatic Cycles
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Customize focus and break intervals or restore the 50/15 default.
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between text-sm mb-1.5">
                <label
                  htmlFor="work-duration"
                  className="font-medium text-slate-700 dark:text-slate-200"
                >
                  Work Duration (minutes)
                </label>
                <span className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                  {settings.workMinutes} min
                </span>
              </div>
              <input
                id="work-duration"
                type="range"
                min={5}
                max={120}
                step={5}
                value={settings.workMinutes}
                onChange={(e) =>
                  onUpdateSettings({ workMinutes: Number(e.target.value) })
                }
                className="w-full accent-blue-600"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-sm mb-1.5">
                <label
                  htmlFor="break-duration"
                  className="font-medium text-slate-700 dark:text-slate-200"
                >
                  Break Duration (minutes)
                </label>
                <span className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                  {settings.breakMinutes} min
                </span>
              </div>
              <input
                id="break-duration"
                type="range"
                min={1}
                max={45}
                step={1}
                value={settings.breakMinutes}
                onChange={(e) =>
                  onUpdateSettings({ breakMinutes: Number(e.target.value) })
                }
                className="w-full accent-emerald-600"
              />
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
              <div>
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  Automatic Sessions
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Automatically transition between work and break cycles
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  onUpdateSettings({
                    autoStartSessions: !settings.autoStartSessions,
                  })
                }
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                  settings.autoStartSessions
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                {settings.autoStartSessions ? 'Enabled' : 'Disabled'}
              </button>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() =>
                  onUpdateSettings({
                    workMinutes: 50,
                    breakMinutes: 15,
                    autoStartSessions: true,
                  })
                }
                className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                Restore 50 / 15 Defaults
              </button>
              <button
                type="button"
                onClick={() =>
                  onUpdateSettings({
                    workMinutes: 25,
                    breakMinutes: 5,
                  })
                }
                className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                25 / 5 Preset
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* Break Activities Selector */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Curated Break Activities
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Active guidance: {activeActivity.title} — {activeActivity.guidance}
            </p>
          </div>
          <Coffee className="h-4 w-4 text-emerald-600" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
          {BREAK_ACTIVITIES.map((activity) => {
            const active = activity.id === timer.activeBreakActivity;
            return (
              <button
                key={activity.id}
                type="button"
                onClick={() => onSelectBreakActivity(activity.id)}
                className={`text-left rounded-lg border p-3.5 transition-colors flex flex-col justify-between ${
                  active
                    ? 'border-emerald-600 bg-emerald-50/70 dark:bg-emerald-950/30'
                    : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium text-slate-900 dark:text-slate-100">
                      {activity.title}
                    </span>
                    {active && <Check className="h-4 w-4 text-emerald-600 shrink-0" />}
                  </div>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {activity.subtitle}
                  </p>
                </div>
                <span className="mt-3 text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  {activity.suggestedMinutes} min suggested
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
