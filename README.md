# PawMate — Windows Desktop Pet & AI Productivity Companion

PawMate is a Windows 10 and Windows 11 desktop companion combining a transparent, taskbar-aware animated pet, a 50/15 productivity cycle timer, local SQLite storage, and optional Gemini AI encouragement.

## Architecture

- `electron/main.ts` — Single-instance Electron main process managing the transparent frameless pet window, dashboard window, multi-monitor taskbar positioning, cursor-following loop, and Windows startup integration.
- `electron/preload.ts` — Context-isolated preload bridge (`contextIsolation: true`, `nodeIntegration: false`) exposing `window.pawmate`.
- `electron/ipc/validators.ts` & `electron/ipc/handlers.ts` — Runtime schema validation for all IPC channels.
- `electron/database/sqlite.ts` — Local `better-sqlite3` database (`pawmate.db`) in WAL mode for settings, persistent timer state, session logs, and chat history.
- `electron/services/` — System tray menu (`tray.ts`), gentle Windows notifications (`notifications.ts`), and protected main-process Gemini client (`gemini.ts`).
- `services/` — Shared TypeScript timer engine (`timerEngine.ts`), statistics aggregation (`statsEngine.ts`), taskbar positioning math (`petPositioning.ts`), offline companion (`offlineCompanion.ts`), and Electron/web runtime bridge (`desktopBridge.ts`).
- `components/` & `animations/` — Animated SVG/CSS pet sprite (`PetCharacter.tsx`), floating overlay (`DesktopPetOverlay.tsx`), and full dashboard views.
- `tests/` — Unit and integration tests covering timer cycles, statistics aggregation, taskbar/multi-monitor positioning, and IPC validation.

## Running Tests

```bash
node --experimental-strip-types --test tests/*.test.ts
```

## Windows Electron Development & Packaging

1. Install desktop runtime and packaging dependencies:

```bash
npm install --no-save electron electron-builder better-sqlite3 @types/better-sqlite3 vite @vitejs/plugin-react concurrently wait-on
```

2. Set optional `GEMINI_API_KEY` in your environment (never in frontend code) if you want Gemini AI companion responses enabled; otherwise PawMate runs completely offline.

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
