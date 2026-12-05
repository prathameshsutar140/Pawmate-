import { app, BrowserWindow, ipcMain, screen } from 'electron';
import {
  clampPetToDisplay,
  computeTaskbarSnapPosition,
  detectTaskbarEdge,
} from '../../services/petPositioning';
import type { MonitorDisplay } from '../../types/pawmate';
import type { PawMateDatabase } from '../database/sqlite';
import {
  analyzeMainPetPhoto,
  askMainGeminiCompanion,
  generateMainDailySummary,
} from '../services/gemini';
import { showGentleNotification } from '../services/notifications';
import {
  validateChatMessage,
  validateCompanionPayload,
  validateCoordinates,
  validateCustomPetProfile,
  validateNotificationArgs,
  validatePetPhotoAnalyzePayload,
  validateSession,
  validateSettingsPatch,
  validateSummaryPayload,
  validateTimerState,
} from './validators';

export function mapElectronDisplays(): MonitorDisplay[] {
  const primaryId = String(screen.getPrimaryDisplay().id);
  return screen.getAllDisplays().map((d, idx) => {
    const { edge, thickness } = detectTaskbarEdge(d.bounds, d.workArea);
    const id = String(d.id);
    return {
      id: id === primaryId ? 'primary' : id,
      label:
        id === primaryId
          ? `Primary Display (${d.bounds.width}×${d.bounds.height})`
          : `Display ${idx + 1} (${d.bounds.width}×${d.bounds.height})`,
      bounds: d.bounds,
      workArea: d.workArea,
      taskbarEdge: edge,
      taskbarThickness: thickness,
      isPrimary: id === primaryId,
      scaleFactor: d.scaleFactor,
    };
  });
}

export interface MainIpcContext {
  db: PawMateDatabase;
  getDashboardWindow: () => BrowserWindow | null;
  getPetWindow: () => BrowserWindow | null;
  showDashboard: () => void;
  refreshTray: () => void;
}

export function registerIpcHandlers(ctx: MainIpcContext): void {
  const { db, getDashboardWindow, getPetWindow, showDashboard, refreshTray } = ctx;

  ipcMain.handle('pawmate:get-settings', () => {
    return db.getSettings();
  });

  ipcMain.handle('pawmate:save-settings', (_event, rawPatch: unknown) => {
    const patch = validateSettingsPatch(rawPatch);
    const updated = db.saveSettings(patch);

    if ('launchAtStartup' in patch) {
      app.setLoginItemSettings({
        openAtLogin: updated.launchAtStartup,
        path: app.getPath('exe'),
      });
    }

    const petWin = getPetWindow();
    if (petWin && !petWin.isDestroyed()) {
      petWin.setAlwaysOnTop(updated.alwaysOnTop, 'screen-saver');
      petWin.setIgnoreMouseEvents(updated.clickThrough, { forward: true });
      if (updated.petVisible) {
        petWin.showInactive();
      } else {
        petWin.hide();
      }
      const size = Math.round(140 * updated.petScale);
      petWin.setSize(size, size + 28);
      petWin.webContents.send('pawmate:settings-updated', updated);
    }

    const dashWin = getDashboardWindow();
    if (dashWin && !dashWin.isDestroyed()) {
      dashWin.webContents.send('pawmate:settings-updated', updated);
    }

    refreshTray();
    return updated;
  });

  ipcMain.handle('pawmate:get-timer-state', () => {
    return db.getTimerState();
  });

  ipcMain.handle('pawmate:save-timer-state', (_event, rawState: unknown) => {
    const valid = validateTimerState(rawState);
    db.saveTimerState(valid);
    const petWin = getPetWindow();
    if (petWin && !petWin.isDestroyed()) {
      petWin.webContents.send('pawmate:timer-updated', valid);
    }
    refreshTray();
  });

  ipcMain.handle('pawmate:get-sessions', () => {
    return db.getSessions();
  });

  ipcMain.handle('pawmate:record-session', (_event, rawSession: unknown) => {
    const valid = validateSession(rawSession);
    return db.recordSession(valid);
  });

  ipcMain.handle('pawmate:clear-sessions', () => {
    db.clearSessions();
  });

  ipcMain.handle('pawmate:get-custom-pets', () => {
    return db.getCustomPets();
  });

  ipcMain.handle('pawmate:save-custom-pet', (_event, rawPet: unknown) => {
    const valid = validateCustomPetProfile(rawPet);
    const updated = db.saveCustomPet(valid);
    const petWin = getPetWindow();
    if (petWin && !petWin.isDestroyed()) {
      petWin.webContents.send('pawmate:settings-updated', db.getSettings());
    }
    return updated;
  });

  ipcMain.handle('pawmate:delete-custom-pet', (_event, rawId: unknown) => {
    if (typeof rawId !== 'string' || !rawId.trim()) {
      throw new Error('Custom pet ID must be a non-empty string.');
    }
    return db.deleteCustomPet(rawId.trim().slice(0, 64));
  });

  ipcMain.handle('pawmate:get-chat-history', () => {
    return db.getChatHistory();
  });

  ipcMain.handle('pawmate:append-chat-message', (_event, rawMsg: unknown) => {
    const valid = validateChatMessage(rawMsg);
    return db.appendChatMessage(valid);
  });

  ipcMain.handle('pawmate:clear-chat-history', () => {
    db.clearChatHistory();
  });

  ipcMain.handle('pawmate:get-displays', () => {
    return mapElectronDisplays();
  });

  ipcMain.handle('pawmate:snap-pet-taskbar', (_event, monitorId?: unknown) => {
    const displays = mapElectronDisplays();
    const targetId = typeof monitorId === 'string' ? monitorId : 'primary';
    const display = displays.find((d) => d.id === targetId) ?? displays[0];
    const settings = db.getSettings();
    const size = Math.round(140 * settings.petScale);
    const coords = computeTaskbarSnapPosition(display, size, size + 28, 28);

    const petWin = getPetWindow();
    if (petWin && !petWin.isDestroyed()) {
      petWin.setPosition(coords.x, coords.y, false);
    }
    db.saveSettings({
      petPosition: coords,
      taskbarSnap: true,
      positionMode: 'taskbar',
      selectedMonitorId: display.id,
    });
    return coords;
  });

  ipcMain.handle('pawmate:move-pet-window', (_event, rawCoords: unknown) => {
    const coords = validateCoordinates(rawCoords);
    const displays = mapElectronDisplays();
    const settings = db.getSettings();
    const display =
      displays.find((d) => d.id === settings.selectedMonitorId) ?? displays[0];
    const size = Math.round(140 * settings.petScale);
    const clamped = clampPetToDisplay(coords, size, size + 28, display);

    const petWin = getPetWindow();
    if (petWin && !petWin.isDestroyed()) {
      petWin.setPosition(clamped.x, clamped.y, false);
    }
    db.saveSettings({ petPosition: clamped, taskbarSnap: false });
  });

  ipcMain.handle('pawmate:set-click-through', (_event, enabled: unknown) => {
    if (typeof enabled !== 'boolean') {
      throw new Error('Click-through flag must be boolean.');
    }
    const petWin = getPetWindow();
    if (petWin && !petWin.isDestroyed()) {
      petWin.setIgnoreMouseEvents(enabled, { forward: true });
    }
    db.saveSettings({ clickThrough: enabled });
  });

  ipcMain.handle('pawmate:set-pet-visibility', (_event, visible: unknown) => {
    if (typeof visible !== 'boolean') {
      throw new Error('Visibility flag must be boolean.');
    }
    const petWin = getPetWindow();
    if (petWin && !petWin.isDestroyed()) {
      if (visible) petWin.showInactive();
      else petWin.hide();
    }
    db.saveSettings({ petVisible: visible });
    refreshTray();
  });

  ipcMain.handle('pawmate:notify', (_event, rawPayload: unknown) => {
    const obj = (rawPayload ?? {}) as { title?: unknown; body?: unknown };
    const { title, body } = validateNotificationArgs(obj.title, obj.body);
    const settings = db.getSettings();
    if (settings.notificationsEnabled) {
      showGentleNotification(title, body);
    }
  });

  ipcMain.handle('pawmate:ask-companion', async (_event, rawPayload: unknown) => {
    const payload = validateCompanionPayload(rawPayload);
    return askMainGeminiCompanion(payload);
  });

  ipcMain.handle(
    'pawmate:generate-daily-summary',
    async (_event, rawPayload: unknown) => {
      const payload = validateSummaryPayload(rawPayload);
      return generateMainDailySummary(payload);
    }
  );

  ipcMain.handle(
    'pawmate:analyze-pet-photo',
    async (_event, rawPayload: unknown) => {
      const settings = db.getSettings();
      if (!settings.aiImageConsent) {
        return {
          species: 'custom' as const,
          personality: 'friendly' as const,
          earType: 'pointed' as const,
          rigColors: {
            coatPrimary: '#D6A87C',
            coatSecondary: '#8B6240',
            belly: '#FFF9F2',
            earInner: '#F5C4C4',
            nose: '#1E293B',
            cheek: '#FCA5A5',
          },
          tagline: 'Local personal pet',
          source: 'offline' as const,
          error: 'Photo AI analysis requires explicit consent in Settings.',
        };
      }
      const payload = validatePetPhotoAnalyzePayload(rawPayload);
      return analyzeMainPetPhoto(payload);
    }
  );

  ipcMain.handle('pawmate:minimize-to-tray', () => {
    const dash = getDashboardWindow();
    if (dash && !dash.isDestroyed()) {
      dash.hide();
    }
  });

  ipcMain.handle('pawmate:open-dashboard', () => {
    showDashboard();
  });
}
