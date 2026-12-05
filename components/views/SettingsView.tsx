'use client';

import React from 'react';
import { Monitor, Moon, Sun } from 'lucide-react';
import type {
  AIPersonality,
  MonitorDisplay,
  PawMateSettings,
} from '@/types/pawmate';

interface SettingsViewProps {
  settings: PawMateSettings;
  displays: MonitorDisplay[];
  isElectron: boolean;
  onUpdateSettings: (patch: Partial<PawMateSettings>) => void;
  onSnapTaskbar: (monitorId?: string) => void;
  onTestNotification: () => void;
}

const PERSONALITIES: Array<{
  id: AIPersonality;
  label: string;
  desc: string;
}> = [
  { id: 'gentle', label: 'Gentle', desc: 'Calm, mindful reminders' },
  { id: 'coach', label: 'Focus Coach', desc: 'Direct & structured guidance' },
  { id: 'playful', label: 'Playful', desc: 'Upbeat pet expressions' },
  { id: 'minimal', label: 'Minimal', desc: 'Brief, factual check-ins' },
];

export function SettingsView({
  settings,
  displays,
  isElectron,
  onUpdateSettings,
  onSnapTaskbar,
  onTestNotification,
}: SettingsViewProps) {
  return (
    <div className="space-y-6 max-w-4xl">
      {/* Appearance & Theme */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Interface Theme
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Switch between crisp daylight and low-glare dark appearance
            </p>
          </div>
          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => onUpdateSettings({ theme: 'light' })}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                settings.theme === 'light'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <Sun className="h-3.5 w-3.5" />
              Light
            </button>
            <button
              type="button"
              onClick={() => onUpdateSettings({ theme: 'dark' })}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                settings.theme === 'dark'
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <Moon className="h-3.5 w-3.5" />
              Dark
            </button>
          </div>
        </div>
      </section>

      {/* AI Companion & Privacy */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              AI Companion & Photo Privacy (Optional)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Uses protected server/main-process Gemini integration when enabled; basic pet, studio cutout, and timer work fully offline.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onUpdateSettings({ aiEnabled: !settings.aiEnabled })}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
              settings.aiEnabled
                ? 'bg-blue-600 text-white border-blue-600'
                : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
            }`}
          >
            {settings.aiEnabled ? 'Gemini AI Enabled' : 'Offline Mode Only'}
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-slate-200 dark:border-slate-800 p-3.5">
          <div>
            <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
              Allow AI Analysis of Uploaded Pet Photos
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              By default, uploaded pet photographs stay 100% local. Enable only if you want Gemini to auto-detect species, ear shape, and coat colors in My Pet Studio.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onUpdateSettings({ aiImageConsent: !settings.aiImageConsent })}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg border shrink-0 transition-colors ${
              settings.aiImageConsent
                ? 'bg-blue-600 text-white border-blue-600'
                : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
            }`}
          >
            {settings.aiImageConsent ? 'Consent Granted' : 'Local Only'}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {PERSONALITIES.map((p) => {
            const active = settings.aiPersonality === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => onUpdateSettings({ aiPersonality: p.id })}
                className={`text-left rounded-lg border p-3 transition-colors ${
                  active
                    ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/40'
                    : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                }`}
              >
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  {p.label}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {p.desc}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Windows Integration & Multi-Monitor */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Windows Desktop Integration
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Runtime: {isElectron ? 'Electron Windows Host' : 'Web Preview (Settings synced for Electron IPC)'}
            </p>
          </div>
          <button
            type="button"
            onClick={onTestNotification}
            className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            Test Gentle Notification
          </button>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {[
            {
              key: 'launchAtStartup' as const,
              title: 'Launch at Windows Startup',
              desc: 'Register PawMate with Windows Login Items (app.setLoginItemSettings)',
            },
            {
              key: 'minimizeToTray' as const,
              title: 'Minimize to System Tray',
              desc: 'Keep the desktop pet and timer active in the Windows notification area when closed',
            },
            {
              key: 'notificationsEnabled' as const,
              title: 'Gentle Windows Notifications',
              desc: 'Show non-intrusive break and cycle notifications without stealing window focus',
            },
            {
              key: 'taskbarSnap' as const,
              title: 'Taskbar-Aware Pet Positioning',
              desc: 'Automatically anchor the pet above the detected Windows taskbar work area',
            },
          ].map((item) => {
            const enabled = settings[item.key];
            return (
              <div
                key={item.key}
                className="py-3.5 flex items-center justify-between gap-4"
              >
                <div>
                  <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                    {item.title}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {item.desc}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onUpdateSettings({ [item.key]: !enabled })}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border shrink-0 transition-colors ${
                    enabled
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {enabled ? 'Enabled' : 'Disabled'}
                </button>
              </div>
            );
          })}
        </div>

        {/* Multi-Monitor & Screen Resolution */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
              Detected Displays & Screen Resolution
            </p>
            <Monitor className="h-4 w-4 text-slate-400" />
          </div>
          <div className="space-y-2">
            {displays.map((d) => {
              const selected = settings.selectedMonitorId === d.id;
              return (
                <div
                  key={d.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 dark:border-slate-800 p-3"
                >
                  <div>
                    <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                      {d.label}
                    </p>
                    <p className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      {d.bounds.width}×{d.bounds.height}px · Scale {d.scaleFactor}x · Taskbar {d.taskbarEdge} ({d.taskbarThickness}px)
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSnapTaskbar(d.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                      selected
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    {selected ? 'Active Display' : 'Move Pet Here'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
