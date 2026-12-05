'use client';

import React from 'react';
import { FolderGit2, HelpCircle, Lock, PackageCheck, Terminal } from 'lucide-react';

export function AboutView() {
  return (
    <div className="space-y-6 max-w-4xl">
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
        <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
          About PawMate
        </h2>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          PawMate is a privacy-first Windows 10 &amp; Windows 11 desktop companion combining a transparent, taskbar-aware animated pet across 15 original species, the &ldquo;Make My Pet Alive&rdquo; photo-to-pet studio, a 16-state autonomous behaviour engine, a disciplined 50-minute focus / 15-minute break timer, local SQLite persistence, and optional Gemini AI encouragement.
        </p>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
              <Lock className="h-4 w-4 text-blue-600" />
              Security &amp; Privacy Architecture
            </div>
            <ul className="mt-2 space-y-1.5 text-xs text-slate-600 dark:text-slate-300 list-disc pl-4">
              <li>Electron context isolation enabled and Node integration disabled in renderer.</li>
              <li>Validated preload IPC bridge (`window.pawmate`) with bounded input &amp; image payload checks.</li>
              <li>Uploaded pet photos stay strictly local (PNG/JPG/JPEG/WEBP up to 8 MB) unless you explicitly opt in to Gemini trait detection.</li>
              <li>Zero API keys in frontend bundles; never reads browser history or forcefully closes apps.</li>
            </ul>
          </div>

          <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
              <FolderGit2 className="h-4 w-4 text-blue-600" />
              Modular Codebase Structure
            </div>
            <ul className="mt-2 space-y-1.5 text-xs text-slate-600 dark:text-slate-300 list-disc pl-4">
              <li>`electron/` — Main process, preload, IPC validators, SQLite DB, tray, notifications, Gemini service.</li>
              <li>`pet-engine/` &amp; `animation/` — 16-state FSM, weighted personality scheduler, gaze tracker, sprite sheet player.</li>
              <li>`services/` — Pure 50/15 timer engine, stats aggregation, canvas cutout &amp; sprite sheet builder, Web Audio synth.</li>
              <li>`tests/` — Automated unit &amp; integration tests for timer, FSM, image validation, IPC, stats, and positioning.</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Terminal className="h-4 w-4 text-blue-600" />
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Windows Desktop Installation &amp; Packaging Commands
          </h3>
        </div>
        <div className="rounded-lg bg-slate-950 text-slate-100 p-4 font-mono text-xs overflow-x-auto space-y-2">
          <p className="text-slate-400"># 1. Install Windows Electron + Vite + SQLite desktop dependencies</p>
          <p>npm install --no-save electron electron-builder better-sqlite3 @types/better-sqlite3 vite @vitejs/plugin-react concurrently wait-on</p>
          <p className="text-slate-400 pt-2"># 2. Run unit &amp; integration tests</p>
          <p>node --experimental-strip-types --test tests/*.test.ts</p>
          <p className="text-slate-400 pt-2"># 3. Launch PawMate desktop app in development mode</p>
          <p>npx vite -c vite.electron.config.ts</p>
          <p>npx tsc -p tsconfig.electron.json &amp;&amp; npx electron electron-dist/main/electron/main.js</p>
          <p className="text-slate-400 pt-2"># 4. Package the Windows 10/11 NSIS installer (.exe)</p>
          <p>npx tsc -p tsconfig.electron.json &amp;&amp; npx vite build -c vite.electron.config.ts &amp;&amp; npx electron-builder --win --config electron-builder.yml</p>
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <PackageCheck className="h-4 w-4 text-emerald-600" />
          <span>Packaged output: `release/PawMate-Setup-1.0.0.exe` (Windows x64 NSIS installer with Start Menu &amp; System Tray support).</span>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3">
        <div className="flex items-center gap-2">
          <HelpCircle className="h-4 w-4 text-blue-600" />
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Troubleshooting &amp; Quick Tips
          </h3>
        </div>
        <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300 list-disc pl-4">
          <li><strong>Pet overlay does not respond to clicks:</strong> Check Customisation or the System Tray menu to ensure Click-Through Mode is toggled off.</li>
          <li><strong>Pet appears off-screen after changing monitors:</strong> Open Settings &rarr; Detected Displays and click &ldquo;Move Pet Here&rdquo;, or select &ldquo;Snap Pet to Taskbar&rdquo; from the tray icon.</li>
          <li><strong>Uploaded photo still shows light background edges:</strong> Increase the edge threshold slightly in My Pet Studio Step 3 or crop tighter around your pet before generating the cutout.</li>
          <li><strong>Offline usage:</strong> Leaving `GEMINI_API_KEY` unset or switching to Offline Mode keeps all pet animations, entertainment props, Make My Pet Alive cutouts, and the 50/15 timer working locally.</li>
        </ul>
      </section>
    </div>
  );
}
