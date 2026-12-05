import type {
  ChatMessage,
  CompanionRequestPayload,
  DailySummaryRequestPayload,
  MonitorDisplay,
  PawMateBridgeAPI,
  PawMateSettings,
  PersistedTimerState,
  PetCoordinates,
  ProductivitySession,
} from '../types/pawmate';
import { generateOfflineDailySummary, generateOfflineReply } from './offlineCompanion';
import { computeTaskbarSnapPosition } from './petPositioning';
import {
  createInitialTimerState,
  DEFAULT_SETTINGS,
  restoreTimerState,
} from './timerEngine';

const KEYS = {
  settings: 'pawmate.settings.v1',
  timer: 'pawmate.timer.v1',
  sessions: 'pawmate.sessions.v1',
  chat: 'pawmate.chat.v1',
};

function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota errors cleanly
  }
}

function getBrowserDisplays(): MonitorDisplay[] {
  const width = typeof window !== 'undefined' ? window.innerWidth : 1440;
  const height = typeof window !== 'undefined' ? window.innerHeight : 900;
  const taskbarThickness = 48;
  return [
    {
      id: 'primary',
      label: 'Primary Display (Windows Taskbar Preview)',
      bounds: { x: 0, y: 0, width, height },
      workArea: {
        x: 0,
        y: 0,
        width,
        height: Math.max(200, height - taskbarThickness),
      },
      taskbarEdge: 'bottom',
      taskbarThickness,
      isPrimary: true,
      scaleFactor:
        typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1,
    },
  ];
}

const browserBridge: PawMateBridgeAPI = {
  isElectron: false,
  platform: 'web-preview',

  async getSettings(): Promise<PawMateSettings> {
    const stored = readStorage<Partial<PawMateSettings>>(KEYS.settings, {});
    return { ...DEFAULT_SETTINGS, ...stored };
  },

  async saveSettings(patch: Partial<PawMateSettings>): Promise<PawMateSettings> {
    const current = await this.getSettings();
    const updated: PawMateSettings = { ...current, ...patch };
    writeStorage(KEYS.settings, updated);
    return updated;
  },

  async getTimerState(): Promise<PersistedTimerState> {
    const settings = await this.getSettings();
    const stored = readStorage<PersistedTimerState | null>(KEYS.timer, null);
    return restoreTimerState(stored, settings, Date.now());
  },

  async saveTimerState(state: PersistedTimerState): Promise<void> {
    writeStorage(KEYS.timer, state);
  },

  async getSessions(): Promise<ProductivitySession[]> {
    return readStorage<ProductivitySession[]>(KEYS.sessions, []);
  },

  async recordSession(
    session: ProductivitySession
  ): Promise<ProductivitySession[]> {
    const existing = await this.getSessions();
    const updated = [session, ...existing].slice(0, 500);
    writeStorage(KEYS.sessions, updated);
    return updated;
  },

  async clearSessions(): Promise<void> {
    writeStorage(KEYS.sessions, []);
    const settings = await this.getSettings();
    writeStorage(KEYS.timer, createInitialTimerState(settings, Date.now()));
  },

  async getChatHistory(): Promise<ChatMessage[]> {
    return readStorage<ChatMessage[]>(KEYS.chat, []);
  },

  async appendChatMessage(message: ChatMessage): Promise<ChatMessage[]> {
    const existing = await this.getChatHistory();
    const updated = [...existing, message].slice(-60);
    writeStorage(KEYS.chat, updated);
    return updated;
  },

  async clearChatHistory(): Promise<void> {
    writeStorage(KEYS.chat, []);
  },

  async getDisplays(): Promise<MonitorDisplay[]> {
    return getBrowserDisplays();
  },

  async snapPetToTaskbar(monitorId?: string): Promise<PetCoordinates> {
    const displays = getBrowserDisplays();
    const display =
      displays.find((d) => d.id === monitorId) ?? displays[0];
    const coords = computeTaskbarSnapPosition(display, 136, 136, 28);
    await this.saveSettings({ petPosition: coords, taskbarSnap: true });
    return coords;
  },

  async movePetWindow(coords: PetCoordinates): Promise<void> {
    await this.saveSettings({ petPosition: coords, taskbarSnap: false });
  },

  async setPetClickThrough(enabled: boolean): Promise<void> {
    await this.saveSettings({ clickThrough: enabled });
  },

  async setPetVisibility(visible: boolean): Promise<void> {
    await this.saveSettings({ petVisible: visible });
  },

  async notifyUser(title: string, body: string): Promise<void> {
    if (
      typeof window !== 'undefined' &&
      'Notification' in window &&
      Notification.permission === 'granted'
    ) {
      new Notification(title, { body, silent: true });
    }
  },

  async askCompanion(
    payload: CompanionRequestPayload
  ): Promise<{ reply: string; source: 'gemini' | 'offline'; error?: string }> {
    const isOffline =
      typeof navigator !== 'undefined' && navigator.onLine === false;
    if (isOffline) {
      return {
        reply: generateOfflineReply(payload),
        source: 'offline',
      };
    }

    const response = await fetch('/api/ai/companion', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const data = (await response.json()) as {
      reply?: string;
      source?: 'gemini' | 'offline';
      error?: string;
    };

    if (!response.ok || !data.reply) {
      return {
        reply: '',
        source: 'offline',
        error: data.error || `Companion request failed (${response.status}).`,
      };
    }

    return { reply: data.reply, source: data.source ?? 'gemini' };
  },

  async generateDailySummary(
    payload: DailySummaryRequestPayload
  ): Promise<{ summary: string; source: 'gemini' | 'offline'; error?: string }> {
    const isOffline =
      typeof navigator !== 'undefined' && navigator.onLine === false;
    if (isOffline) {
      return {
        summary: generateOfflineDailySummary(payload),
        source: 'offline',
      };
    }

    const response = await fetch('/api/ai/summary', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const data = (await response.json()) as {
      summary?: string;
      source?: 'gemini' | 'offline';
      error?: string;
    };

    if (!response.ok || !data.summary) {
      return {
        summary: '',
        source: 'offline',
        error: data.error || `Summary request failed (${response.status}).`,
      };
    }

    return { summary: data.summary, source: data.source ?? 'gemini' };
  },

  async minimizeToTray(): Promise<void> {
    // Web preview handles minimize visually via parent workspace state
  },
};

export function getDesktopBridge(): PawMateBridgeAPI {
  if (typeof window !== 'undefined' && window.pawmate) {
    return window.pawmate;
  }
  return browserBridge;
}
