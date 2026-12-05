'use client';

import React, { useState } from 'react';
import {
  Anchor,
  BellOff,
  CheckCircle2,
  Coffee,
  Cookie,
  FastForward,
  Hand,
  MessageSquare,
  Moon,
  Music,
  Pause,
  Play,
  RotateCcw,
  Send,
  Sparkles,
  Sun,
  Timer as TimerIcon,
  Wand2,
  WifiOff,
} from 'lucide-react';
import { ANIMATION_LABELS } from '@/animations/petSprites';
import { PetCharacter } from '@/components/pet/PetCharacter';
import type { PetFSMContext } from '@/pet-engine/stateMachine';
import { formatMinutesReadable } from '@/services/statsEngine';
import {
  BREAK_ACTIVITIES,
  formatCountdown,
  getBreakActivityById,
} from '@/services/timerEngine';
import type {
  ChatMessage,
  CustomPetProfile,
  DailyStatsSummary,
  PawMateSettings,
  PersistedTimerState,
  PetAnimationState,
  WeeklyStatsSummary,
} from '@/types/pawmate';

interface DashboardViewProps {
  settings: PawMateSettings;
  activeCustomPet: CustomPetProfile | null;
  timer: PersistedTimerState;
  dailyStats: DailyStatsSummary;
  weeklyStats: WeeklyStatsSummary;
  fsm: PetFSMContext;
  petAnimation: PetAnimationState;
  facing: 'left' | 'right';
  chatHistory: ChatMessage[];
  aiLoading: boolean;
  aiError: string | null;
  dailySummary: { text: string; source: 'gemini' | 'offline' } | null;
  summaryLoading: boolean;
  breakReminderOpen: boolean;
  onStart: () => void;
  onPause: () => void;
  onResume: () => void;
  onReset: () => void;
  onSkip: () => void;
  onSnooze: (mins?: number) => void;
  onPetClick: () => void;
  onSnapTaskbar: () => void;
  onTriggerEntertainment: (
    action: 'treat' | 'fetch' | 'dance' | 'trick' | 'sleep' | 'wake'
  ) => void;
  onUpdateSettings: (patch: Partial<PawMateSettings>) => void;
  onSendMessage: (msg: string, forceOffline?: boolean) => void;
  onRequestSummary: (forceOffline?: boolean) => void;
  onDismissReminder: () => void;
  onClearError: () => void;
}

export function DashboardView({
  settings,
  activeCustomPet,
  timer,
  dailyStats,
  weeklyStats,
  fsm,
  petAnimation,
  facing,
  chatHistory,
  aiLoading,
  aiError,
  dailySummary,
  summaryLoading,
  breakReminderOpen,
  onStart,
  onPause,
  onResume,
  onReset,
  onSkip,
  onSnooze,
  onPetClick,
  onSnapTaskbar,
  onTriggerEntertainment,
  onUpdateSettings,
  onSendMessage,
  onRequestSummary,
  onDismissReminder,
  onClearError,
}: DashboardViewProps) {
  const [promptInput, setPromptInput] = useState('');
  const progressRatio =
    timer.totalSeconds > 0
      ? Math.min(
          1,
          Math.max(0, (timer.totalSeconds - timer.remainingSeconds) / timer.totalSeconds)
        )
      : 0;
  const currentBreakActivity = getBreakActivityById(timer.activeBreakActivity);

  const handleSubmitChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promptInput.trim()) return;
    onSendMessage(promptInput);
    setPromptInput('');
  };

  return (
    <div className="space-y-6">
      {/* Gentle, Non-Interrupting Break Reminder Banner */}
      {breakReminderOpen && timer.phase === 'break' && (
        <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/70 dark:bg-emerald-950/30 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 rounded-lg bg-emerald-600/10 p-2 text-emerald-700 dark:text-emerald-400">
              <Coffee className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Time for a gentle {settings.breakMinutes}-minute break
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                Suggested activity: {currentBreakActivity.title} — {currentBreakActivity.guidance}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onSnooze(5)}
              className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
            >
              Snooze 5m
            </button>
            <button
              type="button"
              onClick={onSkip}
              className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
            >
              Skip Break
            </button>
            <button
              type="button"
              onClick={onDismissReminder}
              className="px-3 py-1.5 text-xs font-medium rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 whitespace-nowrap"
            >
              Got it
            </button>
          </div>
        </div>
      )}

      {/* Primary Split: Focus Timer + Active Companion Stage & Entertainment */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Focus Timer Card */}
        <section className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {timer.phase === 'work' ? 'Focus Session' : 'Rest & Recovery'} ·{' '}
                {timer.status === 'running'
                  ? 'Active'
                  : timer.status === 'paused'
                    ? 'Paused'
                    : timer.status === 'snoozed'
                      ? 'Snoozed (+5m)'
                      : 'Ready'}
              </p>
              <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100 mt-1">
                {timer.phase === 'work'
                  ? `${settings.workMinutes}-Minute Deep Work Block`
                  : `${settings.breakMinutes}-Minute Break Block`}
              </h2>
            </div>
            <button
              type="button"
              onClick={() =>
                onUpdateSettings({
                  autoStartSessions: !settings.autoStartSessions,
                })
              }
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                settings.autoStartSessions
                  ? 'border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-800 dark:bg-blue-950/50 dark:text-blue-300'
                  : 'border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              Auto-Cycle: {settings.autoStartSessions ? 'On' : 'Off'}
            </button>
          </div>

          <div className="my-6">
            <div className="flex items-baseline justify-between">
              <div className="font-mono text-5xl sm:text-6xl font-semibold tracking-tight tabular-nums text-slate-900 dark:text-white">
                {formatCountdown(timer.remainingSeconds)}
              </div>
              <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                {Math.round(progressRatio * 100)}% complete
              </span>
            </div>

            <div className="mt-4 h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className={`h-full transition-all duration-300 rounded-full ${
                  timer.phase === 'work' ? 'bg-blue-600' : 'bg-emerald-600'
                }`}
                style={{ width: `${Math.round(progressRatio * 100)}%` }}
              />
            </div>
          </div>

          {/* Primary Timer Controls */}
          <div className="flex flex-wrap items-center gap-2.5">
            {timer.status === 'idle' && (
              <button
                type="button"
                onClick={onStart}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors whitespace-nowrap"
              >
                <Play className="h-4 w-4" />
                Start Session
              </button>
            )}
            {(timer.status === 'running' || timer.status === 'snoozed') && (
              <button
                type="button"
                onClick={onPause}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-200 transition-colors whitespace-nowrap"
              >
                <Pause className="h-4 w-4" />
                Pause
              </button>
            )}
            {timer.status === 'paused' && (
              <button
                type="button"
                onClick={onResume}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors whitespace-nowrap"
              >
                <Play className="h-4 w-4" />
                Resume
              </button>
            )}

            <button
              type="button"
              onClick={onSkip}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              <FastForward className="h-4 w-4" />
              {timer.phase === 'work' ? 'Skip Work' : 'Skip Break'}
            </button>

            {timer.phase === 'break' && (
              <button
                type="button"
                onClick={() => onSnooze(5)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
              >
                <BellOff className="h-4 w-4" />
                Snooze 5m
              </button>
            )}

            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              <RotateCcw className="h-4 w-4" />
              Reset
            </button>
          </div>
        </section>

        {/* Companion Stage + Entertainment Card */}
        <section className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 capitalize">
                {settings.petSpecies} · {ANIMATION_LABELS[petAnimation]} · {fsm.state}
              </p>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                {settings.petName}
              </h2>
            </div>
            <button
              type="button"
              onClick={() =>
                onUpdateSettings({ petVisible: !settings.petVisible })
              }
              className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
            >
              {settings.petVisible ? 'Desktop Pet On' : 'Desktop Pet Hidden'}
            </button>
          </div>

          <div className="my-4 flex flex-col items-center justify-center rounded-lg bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 py-4 px-4">
            <PetCharacter
              species={settings.petSpecies}
              style={settings.petStyle}
              palette={settings.petPalette}
              accessory={settings.petAccessory}
              animation={petAnimation}
              facing={facing}
              size={118}
              cutoutDataUrl={activeCustomPet?.cutoutDataUrl}
              rigColors={activeCustomPet?.rigColors}
              earType={activeCustomPet?.earType}
              onClick={onPetClick}
              ariaLabel={`Interact with ${settings.petName}`}
            />
            <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
              Single click to pet · 3× click to dance · Drag overlay anywhere
            </p>
          </div>

          {/* Local Entertainment Controls (Zero AI required) */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={onPetClick}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <Hand className="h-3.5 w-3.5" />
              Pet
            </button>
            <button
              type="button"
              onClick={() => onTriggerEntertainment('treat')}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <Cookie className="h-3.5 w-3.5" />
              Treat
            </button>
            <button
              type="button"
              onClick={() => onTriggerEntertainment('fetch')}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <Wand2 className="h-3.5 w-3.5" />
              Fetch Ball
            </button>
            <button
              type="button"
              onClick={() => onTriggerEntertainment('dance')}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <Music className="h-3.5 w-3.5" />
              Dance
            </button>
            <button
              type="button"
              onClick={() =>
                onTriggerEntertainment(
                  fsm.state === 'SLEEPING' ? 'wake' : 'sleep'
                )
              }
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              {fsm.state === 'SLEEPING' ? (
                <>
                  <Sun className="h-3.5 w-3.5" />
                  Wake
                </>
              ) : (
                <>
                  <Moon className="h-3.5 w-3.5" />
                  Nap
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onSnapTaskbar}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <Anchor className="h-3.5 w-3.5" />
              Taskbar
            </button>
          </div>
        </section>
      </div>

      {/* 4-Column Real KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Today Focus</p>
          <p className="mt-1 text-2xl font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
            {formatMinutesReadable(dailyStats.focusMinutes)}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Logged locally today
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Completed Sessions</p>
          <p className="mt-1 text-2xl font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
            {dailyStats.completedWorkCount}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {dailyStats.skippedWorkCount} skipped today
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Break Recovery</p>
          <p className="mt-1 text-2xl font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
            {formatMinutesReadable(dailyStats.breakMinutes)}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {dailyStats.completedBreakCount} breaks finished
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Weekly Total · Streak</p>
          <p className="mt-1 text-2xl font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
            {formatMinutesReadable(weeklyStats.totalFocusMinutes)}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {weeklyStats.streakDays} {weeklyStats.streakDays === 1 ? 'day' : 'days'} streak
          </p>
        </div>
      </section>

      {/* Bottom Split: Break Wellness Queue + Optional AI Companion */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <section className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Break Activity Queue
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Gentle wellness prompts rotated during 15-minute breaks
              </p>
            </div>
            <TimerIcon className="h-4 w-4 text-slate-400" />
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {BREAK_ACTIVITIES.map((act) => {
              const isSelected = act.id === timer.activeBreakActivity;
              return (
                <div
                  key={act.id}
                  className="py-2.5 flex items-start justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                      {act.title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {act.subtitle}
                    </p>
                  </div>
                  <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
                    {isSelected ? 'Next · ' : ''}
                    {act.suggestedMinutes}m
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        <section className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  Companion Chat & Daily Summary
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  AI Personality: {settings.aiPersonality} ·{' '}
                  {settings.aiEnabled ? 'Gemini AI Optional Mode' : 'Local Offline Mode'}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onRequestSummary(false)}
                  disabled={summaryLoading}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 whitespace-nowrap"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  {summaryLoading ? 'Summarizing...' : 'Daily Summary'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateSettings({ aiEnabled: !settings.aiEnabled })
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
                >
                  {settings.aiEnabled ? (
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  ) : (
                    <WifiOff className="h-3.5 w-3.5" />
                  )}
                  {settings.aiEnabled ? 'AI On' : 'Offline Only'}
                </button>
              </div>
            </div>

            {dailySummary && (
              <div className="mb-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-3.5">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                  Daily Reflection ({dailySummary.source === 'gemini' ? 'Gemini AI' : 'Local Offline'})
                </p>
                <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                  {dailySummary.text}
                </p>
              </div>
            )}

            {aiError && (
              <div className="mb-4 rounded-lg border border-amber-200 dark:border-amber-900/60 bg-amber-50 dark:bg-amber-950/30 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <p className="text-xs text-amber-800 dark:text-amber-300">
                  {aiError}
                </p>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      onClearError();
                      onUpdateSettings({ aiEnabled: false });
                      onRequestSummary(true);
                    }}
                    className="px-2.5 py-1 text-xs font-medium rounded-md bg-amber-600 text-white hover:bg-amber-700 whitespace-nowrap"
                  >
                    Switch to Offline Mode
                  </button>
                  <button
                    type="button"
                    onClick={onClearError}
                    className="px-2 py-1 text-xs text-amber-700 dark:text-amber-300 hover:underline"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            )}

            <div className="h-44 overflow-y-auto rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-3 space-y-2.5">
              {chatHistory.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center text-slate-500 dark:text-slate-400 px-4">
                  <MessageSquare className="h-5 w-5 mb-1.5 opacity-60" />
                  <p className="text-xs">
                    Chat with {settings.petName} for focus encouragement, jokes, or break reminders.
                  </p>
                </div>
              ) : (
                chatHistory.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${
                      msg.role === 'user' ? 'items-end' : 'items-start'
                    }`}
                  >
                    <div
                      className={`max-w-[85%] rounded-lg px-3 py-2 text-xs leading-relaxed ${
                        msg.role === 'user'
                          ? 'bg-blue-600 text-white'
                          : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200'
                      }`}
                    >
                      {msg.content}
                    </div>
                  </div>
                ))
              )}
              {aiLoading && (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {settings.petName} is thinking...
                </p>
              )}
            </div>
          </div>

          <form onSubmit={handleSubmitChat} className="mt-3 flex items-center gap-2">
            <input
              type="text"
              value={promptInput}
              onChange={(e) => setPromptInput(e.target.value)}
              placeholder={`Message ${settings.petName} (e.g. "Have I been coding long?")`}
              className="flex-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
            <button
              type="submit"
              disabled={aiLoading || !promptInput.trim()}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 transition-colors whitespace-nowrap"
            >
              <Send className="h-3.5 w-3.5" />
              Send
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
