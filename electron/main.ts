import { app, BrowserWindow, screen } from 'electron';
import path from 'node:path';
import { resolveAnimationFromFSM } from '../pet-engine/animationController';
import { pickNextBehaviour } from '../pet-engine/behaviourScheduler';
import {
  pickAutonomousTarget,
  stepMovementTowardTarget,
} from '../pet-engine/movementController';
import { createInitialFSM, isFSMStateExpired, stepFSM } from '../pet-engine/stateMachine';
import {
  computeTaskbarSnapPosition,
  stepCursorFollow,
} from '../services/petPositioning';
import type { PetCoordinates } from '../types/pawmate';
import { PawMateDatabase, resolveDatabasePath } from './database/sqlite';
import { mapElectronDisplays, registerIpcHandlers } from './ipc/handlers';
import { createPawMateTray, resolveTrayIconPath } from './services/tray';

const isDev = !app.isPackaged;
const DEV_RENDERER_URL = process.env.VITE_DEV_SERVER_URL || 'http://localhost:5173';

let dashboardWindow: BrowserWindow | null = null;
let petWindow: BrowserWindow | null = null;
let db: PawMateDatabase | null = null;
let isQuitting = false;
let motionInterval: ReturnType<typeof setInterval> | null = null;

// Enforce single instance on Windows
const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (dashboardWindow) {
      if (dashboardWindow.isMinimized()) dashboardWindow.restore();
      dashboardWindow.show();
      dashboardWindow.focus();
    }
  });
}

function getPreloadPath(): string {
  return path.join(__dirname, 'preload.js');
}

function loadWindowEntry(win: BrowserWindow, query: string = ''): void {
  if (isDev) {
    win.loadURL(`${DEV_RENDERER_URL}/electron.html${query}`);
  } else {
    win.loadFile(path.join(__dirname, '../renderer/electron.html'), {
      search: query.replace(/^\?/, ''),
    });
  }
}

function hardenNavigation(win: BrowserWindow): void {
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('will-navigate', (event, url) => {
    const allowedPrefix = isDev ? DEV_RENDERER_URL : 'file://';
    if (!url.startsWith(allowedPrefix)) {
      event.preventDefault();
    }
  });
}

function createDashboardWindow(): BrowserWindow {
  const win = new BrowserWindow({
    width: 1220,
    height: 820,
    minWidth: 960,
    minHeight: 680,
    title: 'PawMate',
    autoHideMenuBar: true,
    backgroundColor: '#F8FAFC',
    webPreferences: {
      preload: getPreloadPath(),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webSecurity: true,
    },
  });

  hardenNavigation(win);
  loadWindowEntry(win);

  win.on('close', (event) => {
    const settings = db?.getSettings();
    if (!isQuitting && settings?.minimizeToTray) {
      event.preventDefault();
      win.hide();
    }
  });

  return win;
}

function createPetWindow(): BrowserWindow {
  const settings = db!.getSettings();
  const displays = mapElectronDisplays();
  const display =
    displays.find((d) => d.id === settings.selectedMonitorId) ?? displays[0];
  const size = Math.round(140 * settings.petScale);
  const initialPos =
    settings.petPosition && !settings.taskbarSnap
      ? settings.petPosition
      : computeTaskbarSnapPosition(display, size, size + 28, 28);

  const win = new BrowserWindow({
    width: size,
    height: size + 28,
    x: initialPos.x,
    y: initialPos.y,
    transparent: true,
    frame: false,
    resizable: false,
    hasShadow: false,
    skipTaskbar: true,
    focusable: false,
    alwaysOnTop: settings.alwaysOnTop,
    show: settings.petVisible,
    webPreferences: {
      preload: getPreloadPath(),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webSecurity: true,
    },
  });

  win.setAlwaysOnTop(settings.alwaysOnTop, 'screen-saver');
  win.setIgnoreMouseEvents(settings.clickThrough, { forward: true });
  hardenNavigation(win);
  loadWindowEntry(win, '?window=pet');

  return win;
}

app.whenReady().then(() => {
  app.setAppUserModelId('com.pawmate.desktop');

  db = new PawMateDatabase(resolveDatabasePath(app.getPath('userData')));
  dashboardWindow = createDashboardWindow();
  petWindow = createPetWindow();

  const showDashboard = () => {
    if (!dashboardWindow || dashboardWindow.isDestroyed()) {
      dashboardWindow = createDashboardWindow();
    }
    if (dashboardWindow.isMinimized()) dashboardWindow.restore();
    dashboardWindow.show();
    dashboardWindow.focus();
  };

  const resourcesRoot = app.isPackaged ? process.resourcesPath : process.cwd();
  const trayController = createPawMateTray(resolveTrayIconPath(resourcesRoot), {
    onShowDashboard: showDashboard,
    onToggleTimer: () => {
      dashboardWindow?.webContents.send('pawmate:timer-command', 'toggle');
    },
    onSkipPhase: () => {
      dashboardWindow?.webContents.send('pawmate:timer-command', 'skip');
    },
    onSnapPet: () => {
      if (!db || !petWindow || petWindow.isDestroyed()) return;
      const settings = db.getSettings();
      const displays = mapElectronDisplays();
      const display =
        displays.find((d) => d.id === settings.selectedMonitorId) ?? displays[0];
      const size = Math.round(140 * settings.petScale);
      const coords = computeTaskbarSnapPosition(display, size, size + 28, 28);
      petWindow.setPosition(coords.x, coords.y, false);
      db.saveSettings({
        petPosition: coords,
        taskbarSnap: true,
        positionMode: 'taskbar',
      });
    },
    onTogglePetVisible: () => {
      if (!db || !petWindow || petWindow.isDestroyed()) return;
      const current = db.getSettings();
      const nextVisible = !current.petVisible;
      db.saveSettings({ petVisible: nextVisible });
      if (nextVisible) petWindow.showInactive();
      else petWindow.hide();
      refreshTray();
    },
    onToggleAlwaysOnTop: () => {
      if (!db || !petWindow || petWindow.isDestroyed()) return;
      const current = db.getSettings();
      const nextTop = !current.alwaysOnTop;
      db.saveSettings({ alwaysOnTop: nextTop });
      petWindow.setAlwaysOnTop(nextTop, 'screen-saver');
      refreshTray();
    },
    onQuit: () => {
      isQuitting = true;
      app.quit();
    },
  });

  const refreshTray = () => {
    if (!db) return;
    const settings = db.getSettings();
    const timer = db.getTimerState();
    trayController.refreshMenu({
      petVisible: settings.petVisible,
      alwaysOnTop: settings.alwaysOnTop,
      phase: timer.phase,
      status: timer.status,
    });
  };

  registerIpcHandlers({
    db,
    getDashboardWindow: () => dashboardWindow,
    getPetWindow: () => petWindow,
    showDashboard,
    refreshTray,
  });

  // Main-process autonomous + cursor-following behaviour loop for transparent Windows pet window
  let fsm = createInitialFSM(Date.now());
  let autonomousTarget: PetCoordinates | null = null;
  let lastCursorPos = screen.getCursorScreenPoint();
  let lastCursorMovedAt = Date.now();

  motionInterval = setInterval(() => {
    if (!db || !petWindow || petWindow.isDestroyed()) return;
    const settings = db.getSettings();
    if (!settings.petVisible) return;

    const now = Date.now();
    const cursor = screen.getCursorScreenPoint();
    if (Math.hypot(cursor.x - lastCursorPos.x, cursor.y - lastCursorPos.y) > 4) {
      lastCursorPos = cursor;
      lastCursorMovedAt = now;
    }

    const [curX, curY] = petWindow.getPosition();
    const displays = mapElectronDisplays();
    const display =
      displays.find((d) => d.id === settings.selectedMonitorId) ?? displays[0];
    const size = Math.round(140 * settings.petScale);
    const petHeight = size + 28;

    if (settings.followCursor) {
      const step = stepCursorFollow(
        { x: curX, y: curY },
        cursor,
        size,
        petHeight,
        display,
        Math.max(4, Math.round(8 * settings.petSpeed))
      );
      if (step.moved) {
        petWindow.setPosition(step.next.x, step.next.y, false);
        petWindow.webContents.send('pawmate:pet-state-sync', {
          animation: 'walking',
          facing: step.facing,
        });
      } else {
        petWindow.webContents.send('pawmate:pet-state-sync', {
          animation: settings.cursorTracking ? 'watching_cursor' : 'idle',
          facing: step.facing,
        });
      }
      return;
    }

    if (!settings.autonomousMode || settings.positionMode === 'fixed') {
      return;
    }

    const inactiveMs = now - lastCursorMovedAt;
    const adjustedFsm = { ...fsm, lastUserInteractionAt: now - inactiveMs };

    if (isFSMStateExpired(adjustedFsm, now)) {
      if (inactiveMs >= 120_000 && adjustedFsm.state !== 'SLEEPING') {
        fsm = stepFSM(adjustedFsm, { type: 'TICK', now });
        autonomousTarget = null;
      } else {
        const nextBehaviour = pickNextBehaviour(settings.petPersonality, adjustedFsm);
        fsm = stepFSM(adjustedFsm, {
          type: 'SCHEDULE_STATE',
          next: nextBehaviour.state,
          durationMs: nextBehaviour.durationMs,
          now,
        });
        if (
          nextBehaviour.state === 'WALKING' ||
          nextBehaviour.state === 'RUNNING' ||
          nextBehaviour.state === 'PLAYING'
        ) {
          autonomousTarget = pickAutonomousTarget(
            { x: curX, y: curY },
            display,
            settings.positionMode,
            size,
            petHeight
          );
        } else {
          autonomousTarget = null;
        }
      }
    }

    let facing: 'left' | 'right' = 'right';
    if (autonomousTarget) {
      const moved = stepMovementTowardTarget(
        { x: curX, y: curY },
        autonomousTarget,
        fsm.state,
        settings.petSpeed,
        display,
        size,
        petHeight
      );
      facing = moved.facing;
      if (!moved.arrived) {
        petWindow.setPosition(moved.next.x, moved.next.y, false);
      } else {
        autonomousTarget = null;
      }
    }

    const timer = db.getTimerState();
    const anim = resolveAnimationFromFSM({
      fsmState: fsm.state,
      facing,
      timerPhase: timer.phase,
      timerStatus: timer.status,
    });
    petWindow.webContents.send('pawmate:pet-state-sync', {
      animation: anim,
      facing,
    });
  }, 45);

  // Re-anchor pet cleanly when monitors or Windows taskbar metrics change
  screen.on('display-metrics-changed', () => {
    if (!db || !petWindow || petWindow.isDestroyed()) return;
    const settings = db.getSettings();
    if (!settings.taskbarSnap) return;
    const displays = mapElectronDisplays();
    const display =
      displays.find((d) => d.id === settings.selectedMonitorId) ?? displays[0];
    const size = Math.round(140 * settings.petScale);
    const coords = computeTaskbarSnapPosition(display, size, size + 28, 28);
    petWindow.setPosition(coords.x, coords.y, false);
  });
});

app.on('before-quit', () => {
  isQuitting = true;
  if (motionInterval) clearInterval(motionInterval);
  db?.close();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin' && isQuitting) {
    app.quit();
  }
});
