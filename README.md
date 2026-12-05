# PawMate — Windows Desktop Pet & AI Productivity Companion

PawMate is a Windows 10 and Windows 11 desktop companion combining a transparent, taskbar-aware animated pet across 15 original species, the **"Make My Pet Alive"** personal photo studio, a 16-state autonomous behaviour engine, a disciplined 50/15 productivity timer, local SQLite persistence, and optional Gemini AI encouragement.

## Architecture

- `electron/main.ts` — Single-instance Electron main process managing the transparent frameless pet window, dashboard window, multi-monitor taskbar positioning, autonomous/cursor-following behaviour loop, and Windows startup integration.
- `electron/preload.ts` — Context-isolated preload bridge (`contextIsolation: true`, `nodeIntegration: false`, `sandbox: true`) exposing `window.pawmate`.
- `electron/ipc/validators.ts` & `electron/ipc/handlers.ts` — Runtime schema validation for all IPC channels including custom pet profiles and consent-gated photo analysis.
- `electron/database/sqlite.ts` — Local `better-sqlite3` database (`pawmate.db`) in WAL mode for settings, persistent timer state, session logs, custom pets, and chat history.
- `electron/services/` — System tray menu (`tray.ts`), gentle Windows notifications (`notifications.ts`), and protected main-process Gemini client (`gemini.ts`).
- `pet-engine/` & `animation/` — 16-state pet FSM (`stateMachine.ts`), personality-weighted non-repetitive behaviour scheduler (`behaviourScheduler.ts`), gaze & click-burst tracker (`cursorTracker.ts`), taskbar/desktop/floating movement bounds (`movementController.ts`), and sprite-sheet player (`spritePlayer.ts`).
- `services/` — Shared TypeScript timer engine (`timerEngine.ts`), statistics aggregation (`statsEngine.ts`), taskbar positioning math (`petPositioning.ts`), canvas background-removal cutout & 14-cell sprite-sheet generator (`imageService.ts`), procedural Web Audio synth (`soundEngine.ts`), offline companion (`offlineCompanion.ts`), and Electron/web runtime bridge (`desktopBridge.ts`).
- `components/` & `animations/` — 15-species + custom photo cutout SVG/CSS rig (`PetCharacter.tsx`), interactive floating overlay (`DesktopPetOverlay.tsx`), 9-step Make My Pet Alive studio (`MyPetStudioView.tsx`), gallery, and full dashboard views.
- `tests/` — Automated unit & integration tests covering timer cycles, FSM transitions, image validation, statistics aggregation, taskbar positioning, and IPC validation.

## Running Tests

```bash
node --experimental-strip-types --test tests/*.test.ts
```

## Windows Electron Development & Packaging

1. Install desktop runtime and packaging dependencies:

```bash
npm install --no-save electron electron-builder better-sqlite3 @types/better-sqlite3 vite @vitejs/plugin-react concurrently wait-on
```

2. Configure optional `GEMINI_API_KEY` in `.env` (never in frontend code) if you want Gemini AI companion responses or opt-in pet photo analysis enabled; otherwise PawMate runs completely offline.

3. Launch the Electron desktop app in development:

```bash
npx vite -c vite.electron.config.ts
# In a second terminal:
npx tsc -p tsconfig.electron.json && npx electron electron-dist/main/electron/main.js
```

4. Package the Windows 10/11 NSIS installer (`release/PawMate-Setup-1.0.0.exe`):

```bash
npx tsc -p tsconfig.electron.json
npx vite build -c vite.electron.config.ts
npx electron-builder --win --config electron-builder.yml
```

## Troubleshooting

- **Pet overlay does not respond to clicks:** Check Customisation or the System Tray menu to ensure Click-Through Mode is toggled off.
- **Pet appears off-screen after disconnecting a monitor:** Open Settings &rarr; Detected Displays and click **Move Pet Here**, or choose **Snap Pet to Taskbar** from the tray icon.
- **Background remnants on uploaded pet photo:** Adjust the edge threshold slider in My Pet Studio Step 3 or crop tighter around your pet before generating the cutout.
