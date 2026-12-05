'use client';

import React from 'react';
import { FolderGit2, Lock, PackageCheck, Terminal } from 'lucide-react';

export function AboutView() {
  return (
    <div className="space-y-6 max-w-4xl">
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
        <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
          About PawMate
        </h2>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          PawMate is a privacy-first Windows 10 & Windows 11 desktop companion combining a transparent, taskbar-aware animated pet with a disciplined 50-minute focus / 15-minute break cycle engine, local SQLite persistence, and optional Gemini AI encouragement.
        </p>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
              <Lock className="h-4 w-4 text-blue-600" />
              Security & Privacy Architecture
            </div>
            <ul className="mt-2 space-y-1.5 text-xs text-slate-600 dark:text-slate-300 list-disc pl-4">
              <li>Electron context isolation enabled and Node integration disabled in renderer.</li>
              <li>Validated preload IPC bridge (`window.pawmate`) with bounded input checks.</li>
              <li>Zero API keys in frontend bundles; Gemini calls stay strictly server/main-process.</li>
              <li>Never reads browser history, logs keystrokes, or forcefully closes apps.</li>
            </ul>
          </div>

          <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
              <FolderGit2 className="h-4 w-4 text-blue-600" />
              Modular Codebase Structure
            </div>
            <ul className="mt-2 space-y-1.5 text-xs text-slate-600 dark:text-slate-300 list-disc pl-4">
              <li>`electron/` — Main process, preload, IPC validators, SQLite DB, tray, notifications.</li>
              <li>`services/` — Pure timer engine, stats aggregation, taskbar math, desktop bridge.</li>
              <li>`components/` & `animations/` — Sprite renderer, overlay, and dashboard views.</li>
              <li>`tests/` — Automated unit & integration tests for timer, IPC, stats, and positioning.</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Terminal className="h-4 w-4 text-blue-600" />
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Windows Desktop Installation & Packaging Commands
          </h3>
        </div>
        <div className="rounded-lg bg-slate-950 text-slate-100 p-4 font-mono text-xs overflow-x-auto space-y-2">
          <p className="text-slate-400"># 1. Install Windows Electron + Vite + SQLite desktop dependencies</p>
          <p>npm install --prefix . --no-save electron electron-builder better-sqlite3 @types/better-sqlite3 vite @vitejs/plugin-react concurrently wait-on</p>
          <p className="text-slate-400 pt-2"># 2. Run unit & integration tests</p>
          <p>npm test</p>
          <p className="text-slate-400 pt-2"># 3. Launch PawMate desktop app in development mode</p>
          <p>npm run electron:dev</p>
          <p className="text-slate-400 pt-2"># 4. Build Windows 10/11 NSIS installer (.exe)</p>
          <p>npm run electron:package:win</p>
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <PackageCheck className="h-4 w-4 text-emerald-600" />
          <span>Packaged output: `release/PawMate-Setup-1.0.0.exe` (Windows x64 NSIS installer with Start Menu & Tray support).</span>
        </div>
      </section>
    </div>
  );
}
