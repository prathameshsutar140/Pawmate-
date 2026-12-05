'use client';

import React, { useState } from 'react';
import {
  BarChart3,
  Clock,
  Info,
  LayoutDashboard,
  Menu,
  Minimize2,
  Moon,
  PawPrint,
  Play,
  Pause,
  Settings,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import { DesktopPetOverlay } from '@/components/pet/DesktopPetOverlay';
import { PetCharacter } from '@/components/pet/PetCharacter';
import { AboutView } from '@/components/views/AboutView';
import { CharacterStudioView } from '@/components/views/CharacterStudioView';
import { DashboardView } from '@/components/views/DashboardView';
import { SettingsView } from '@/components/views/SettingsView';
import { StatisticsView } from '@/components/views/StatisticsView';
import { TimerView } from '@/components/views/TimerView';
import { usePawMate } from '@/hooks/usePawMate';
import { formatCountdown } from '@/services/timerEngine';

type NavTab =
  | 'dashboard'
  | 'timer'
  | 'character'
  | 'statistics'
  | 'settings'
  | 'about';

const NAV_ITEMS: Array<{
  id: NavTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'timer', label: 'Focus Timer', icon: Clock },
  { id: 'character', label: 'Companion', icon: Sparkles },
  { id: 'statistics', label: 'Statistics', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: Settings },
  { id: 'about', label: 'About PawMate', icon: Info },
];

export function PawMateWorkspace() {
  const paw = usePawMate();
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [minimizedToTray, setMinimizedToTray] = useState(false);

  const primaryDisplay =
    paw.displays.find((d) => d.id === paw.settings.selectedMonitorId) ??
    paw.displays[0] ?? {
      id: 'primary',
      label: 'Primary Display',
      bounds: { x: 0, y: 0, width: 1440, height: 900 },
      workArea: { x: 0, y: 0, width: 1440, height: 852 },
      taskbarEdge: 'bottom' as const,
      taskbarThickness: 48,
      isPrimary: true,
      scaleFactor: 1,
    };

  const activeNavMeta =
    NAV_ITEMS.find((n) => n.id === activeTab) ?? NAV_ITEMS[0];

  const handleTogglePrimaryTimer = () => {
    if (paw.timer.status === 'running' || paw.timer.status === 'snoozed') {
      paw.handlePause();
    } else if (paw.timer.status === 'paused') {
      paw.handleResume();
    } else {
      paw.handleStart();
    }
  };

  const handleMinimize = async () => {
    if (paw.isElectron) {
      await paw.minimizeToTray();
    } else {
      setMinimizedToTray(true);
    }
  };

  if (!paw.hydrated) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-6">
        <div className="w-full max-w-md rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <div className="h-5 w-36 rounded bg-slate-200 dark:bg-slate-800 animate-pulse" />
          <div className="h-12 w-full rounded bg-slate-100 dark:bg-slate-800/70 animate-pulse" />
          <div className="h-24 w-full rounded bg-slate-100 dark:bg-slate-800/70 animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex">
      {/* Minimized-to-Tray Simulation in Web Preview */}
      {minimizedToTray ? (
        <div className="min-h-screen w-full flex flex-col items-center justify-center p-6 text-center">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 max-w-md w-full space-y-4">
            <div className="flex justify-center">
              <PetCharacter
                species={paw.settings.petSpecies}
                palette={paw.settings.petPalette}
                accessory={paw.settings.petAccessory}
                animation={paw.petAnimation}
                size={96}
                onClick={paw.handlePetClick}
              />
            </div>
            <h1 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              PawMate is running in the System Tray
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Your {paw.timer.phase} timer ({formatCountdown(paw.timer.remainingSeconds)}) and desktop pet remain active while the main window is tucked away.
            </p>
            <div className="flex items-center justify-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setMinimizedToTray(false)}
                className="px-4 py-2 text-xs font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700"
              >
                Restore Dashboard
              </button>
              <button
                type="button"
                onClick={handleTogglePrimaryTimer}
                className="px-4 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                {paw.timer.status === 'running' ? 'Pause Timer' : 'Resume Timer'}
              </button>
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* Desktop Sidebar Navigation (256px) */}
          <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
            <div className="h-16 px-5 flex items-center gap-2.5 border-b border-slate-200 dark:border-slate-800">
              <div className="h-8 w-8 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0">
                <PawPrint className="h-4 w-4" />
              </div>
              <span className="font-display text-base font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap">
                PawMate
              </span>
            </div>

            <nav className="flex-1 px-3 py-4 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>

            {/* Compact Sidebar Timer Readout */}
            <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>{paw.timer.phase === 'work' ? 'Focus' : 'Break'}</span>
                <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                  {formatCountdown(paw.timer.remainingSeconds)}
                </span>
              </div>
              <button
                type="button"
                onClick={handleMinimize}
                className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
              >
                <Minimize2 className="h-3.5 w-3.5" />
                Minimize to Tray
              </button>
            </div>
          </aside>

          {/* Mobile Drawer */}
          {mobileMenuOpen && (
            <div className="fixed inset-0 z-40 md:hidden flex">
              <div
                className="fixed inset-0 bg-slate-900/50"
                onClick={() => setMobileMenuOpen(false)}
              />
              <div className="relative w-64 max-w-xs bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 p-4 flex flex-col z-50">
                <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
                  <span className="font-display font-bold text-base">PawMate</span>
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen(false)}
                    aria-label="Close navigation menu"
                    className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <nav className="mt-4 space-y-1">
                  {NAV_ITEMS.map((item) => {
                    const Icon = item.icon;
                    const active = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setActiveTab(item.id);
                          setMobileMenuOpen(false);
                        }}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium ${
                          active
                            ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
                            : 'text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </nav>
              </div>
            </div>
          )}

          {/* Main Workspace Viewport */}
          <div className="flex-1 md:pl-64 flex flex-col min-w-0">
            <header className="h-16 px-4 sm:px-8 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between gap-4 sticky top-0 z-30">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(true)}
                  aria-label="Open navigation menu"
                  className="md:hidden p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200"
                >
                  <Menu className="h-4 w-4" />
                </button>
                <div className="flex items-center gap-2 text-sm truncate">
                  <span className="text-slate-400 dark:text-slate-500">PawMate</span>
                  <span className="text-slate-300 dark:text-slate-700">/</span>
                  <h1 className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                    {activeNavMeta.label}
                  </h1>
                </div>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    paw.updateSettings({
                      theme: paw.settings.theme === 'light' ? 'dark' : 'light',
                    })
                  }
                  aria-label="Toggle Light or Dark Theme"
                  className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  {paw.settings.theme === 'light' ? (
                    <Moon className="h-4 w-4" />
                  ) : (
                    <Sun className="h-4 w-4" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleTogglePrimaryTimer}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
                >
                  {paw.timer.status === 'running' ||
                  paw.timer.status === 'snoozed' ? (
                    <>
                      <Pause className="h-3.5 w-3.5" />
                      <span>Pause ({formatCountdown(paw.timer.remainingSeconds)})</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5" />
                      <span>
                        {paw.timer.status === 'paused' ? 'Resume' : 'Start Focus'}
                      </span>
                    </>
                  )}
                </button>
              </div>
            </header>

            <main className="flex-1 p-4 sm:p-8 max-w-[1280px] w-full mx-auto pb-28">
              {activeTab === 'dashboard' && (
                <DashboardView
                  settings={paw.settings}
                  timer={paw.timer}
                  dailyStats={paw.dailyStats}
                  weeklyStats={paw.weeklyStats}
                  petAnimation={paw.petAnimation}
                  facing={paw.facing}
                  chatHistory={paw.chatHistory}
                  aiLoading={paw.aiLoading}
                  aiError={paw.aiError}
                  dailySummary={paw.dailySummary}
                  summaryLoading={paw.summaryLoading}
                  breakReminderOpen={paw.breakReminderOpen}
                  onStart={paw.handleStart}
                  onPause={paw.handlePause}
                  onResume={paw.handleResume}
                  onReset={paw.handleReset}
                  onSkip={paw.handleSkip}
                  onSnooze={paw.handleSnooze}
                  onPetClick={paw.handlePetClick}
                  onSnapTaskbar={() => paw.handleSnapTaskbar()}
                  onUpdateSettings={paw.updateSettings}
                  onSendMessage={paw.sendCompanionMessage}
                  onRequestSummary={paw.requestDailySummary}
                  onDismissReminder={() => paw.setBreakReminderOpen(false)}
                  onClearError={() => paw.setAiError(null)}
                />
              )}

              {activeTab === 'timer' && (
                <TimerView
                  settings={paw.settings}
                  timer={paw.timer}
                  onStart={paw.handleStart}
                  onPause={paw.handlePause}
                  onResume={paw.handleResume}
                  onReset={paw.handleReset}
                  onSkip={paw.handleSkip}
                  onSnooze={paw.handleSnooze}
                  onUpdateSettings={paw.updateSettings}
                  onSelectBreakActivity={(id) => {
                    paw.selectBreakActivity(id);
                    paw.setSpeechBubble(
                      `Next break activity set to: ${id}.`
                    );
                  }}
                />
              )}

              {activeTab === 'character' && (
                <CharacterStudioView
                  settings={paw.settings}
                  petAnimation={paw.petAnimation}
                  onUpdateSettings={paw.updateSettings}
                  onPreviewAnimation={(anim) => paw.setManualAnimation(anim)}
                  onSnapTaskbar={() => paw.handleSnapTaskbar()}
                />
              )}

              {activeTab === 'statistics' && (
                <StatisticsView
                  sessions={paw.sessions}
                  dailyStats={paw.dailyStats}
                  weeklyStats={paw.weeklyStats}
                  onStartFirstSession={() => setActiveTab('timer')}
                  onClearHistory={paw.clearAllSessions}
                />
              )}

              {activeTab === 'settings' && (
                <SettingsView
                  settings={paw.settings}
                  displays={paw.displays}
                  isElectron={paw.isElectron}
                  onUpdateSettings={paw.updateSettings}
                  onSnapTaskbar={(id) => paw.handleSnapTaskbar(id)}
                  onTestNotification={() => {
                    paw.setSpeechBubble(
                      `Gentle check-in from ${paw.settings.petName}: posture check and a sip of water!`
                    );
                    paw.notifyUser(
                      `${paw.settings.petName} Reminder`,
                      'Gentle check-in: relax your shoulders and sip some water.'
                    );
                  }}
                />
              )}

              {activeTab === 'about' && <AboutView />}
            </main>
          </div>
        </>
      )}

      {/* Floating Transparent Desktop Pet Overlay (Web Preview + Electron Pet Window Sync) */}
      {!paw.isElectron && (
        <DesktopPetOverlay
          settings={paw.settings}
          timer={paw.timer}
          animation={paw.petAnimation}
          facing={paw.facing}
          setFacing={paw.setFacing}
          display={primaryDisplay}
          petPosition={paw.petPosition}
          speechBubble={paw.speechBubble}
          onMove={paw.handleMovePet}
          onSnapTaskbar={() => paw.handleSnapTaskbar()}
          onPetClick={paw.handlePetClick}
          onToggleTimer={handleTogglePrimaryTimer}
          onDismissBubble={() => paw.setSpeechBubble(null)}
          onHidePet={() => paw.updateSettings({ petVisible: false })}
        />
      )}
    </div>
  );
}
