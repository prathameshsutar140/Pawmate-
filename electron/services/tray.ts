import { Menu, Tray, nativeImage } from 'electron';
import fs from 'node:fs';
import path from 'node:path';

export interface TrayCallbacks {
  onShowDashboard: () => void;
  onToggleTimer: () => void;
  onSkipPhase: () => void;
  onSnapPet: () => void;
  onTogglePetVisible: () => void;
  onToggleAlwaysOnTop: () => void;
  onQuit: () => void;
}

// 16x16 cobalt paw-print PNG fallback so Tray always renders cleanly even before packaging assets
const FALLBACK_TRAY_PNG_BASE64 =
  'iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAACXBIWXMAAAsTAAALEwEAmpwYAAAAYUlEQVR4nGNgGAWjgP6AkYGB4T8DA8N/BgYGP1QxsACyAlwGYHMDFgUYGBgY/jMwMPxHF8NmAA4XoBuAzwBcbsCnAJcb8CnA5QZ8CnC5AZ8CXG7ApwCXG/ApwOUGRgYGAGuQDg2xO6q9AAAAAElFTkSuQmCC';

export function createPawMateTray(
  iconPath: string,
  callbacks: TrayCallbacks
): {
  tray: Tray;
  refreshMenu: (state: {
    petVisible: boolean;
    alwaysOnTop: boolean;
    phase: 'work' | 'break';
    status: string;
  }) => void;
} {
  let image = fs.existsSync(iconPath)
    ? nativeImage.createFromPath(iconPath)
    : nativeImage.createFromDataURL(
        `data:image/png;base64,${FALLBACK_TRAY_PNG_BASE64}`
      );

  if (image.isEmpty()) {
    image = nativeImage.createFromDataURL(
      `data:image/png;base64,${FALLBACK_TRAY_PNG_BASE64}`
    );
  }

  const tray = new Tray(image.resize({ width: 16, height: 16 }));
  tray.setToolTip('PawMate — Desktop Pet & Focus Companion');
  tray.on('double-click', callbacks.onShowDashboard);

  const refreshMenu = (state: {
    petVisible: boolean;
    alwaysOnTop: boolean;
    phase: 'work' | 'break';
    status: string;
  }) => {
    const menu = Menu.buildFromTemplate([
      {
        label: 'Open PawMate Dashboard',
        click: callbacks.onShowDashboard,
      },
      { type: 'separator' },
      {
        label:
          state.status === 'running'
            ? `Pause ${state.phase === 'work' ? 'Work' : 'Break'} Timer`
            : `Start / Resume ${state.phase === 'work' ? 'Work' : 'Break'}`,
        click: callbacks.onToggleTimer,
      },
      {
        label:
          state.phase === 'work' ? 'Skip Work Session' : 'Skip Break Session',
        click: callbacks.onSkipPhase,
      },
      { type: 'separator' },
      {
        label: 'Summon Pet to Taskbar',
        click: callbacks.onSnapPet,
      },
      {
        label: state.petVisible ? 'Hide Desktop Pet' : 'Show Desktop Pet',
        click: callbacks.onTogglePetVisible,
      },
      {
        label: 'Always on Top',
        type: 'checkbox',
        checked: state.alwaysOnTop,
        click: callbacks.onToggleAlwaysOnTop,
      },
      { type: 'separator' },
      {
        label: 'Quit PawMate',
        click: callbacks.onQuit,
      },
    ]);
    tray.setContextMenu(menu);
  };

  refreshMenu({
    petVisible: true,
    alwaysOnTop: true,
    phase: 'work',
    status: 'idle',
  });

  return { tray, refreshMenu };
}

export function resolveTrayIconPath(resourcesRoot: string): string {
  return path.join(resourcesRoot, 'assets', 'tray-icon.png');
}
