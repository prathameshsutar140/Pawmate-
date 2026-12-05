import { contextBridge, ipcRenderer } from 'electron';
import type {
  ChatMessage,
  CompanionRequestPayload,
  DailySummaryRequestPayload,
  MonitorDisplay,
  PawMateBridgeAPI,
  PawMateSettings,
  PersistedTimerState,
  PetAnimationState,
  PetCoordinates,
  ProductivitySession,
} from '../types/pawmate';

const api: PawMateBridgeAPI = {
  isElectron: true,
  platform: process.platform,

  getSettings: (): Promise<PawMateSettings> =>
    ipcRenderer.invoke('pawmate:get-settings'),

  saveSettings: (patch: Partial<PawMateSettings>): Promise<PawMateSettings> =>
    ipcRenderer.invoke('pawmate:save-settings', patch),

  getTimerState: (): Promise<PersistedTimerState> =>
    ipcRenderer.invoke('pawmate:get-timer-state'),

  saveTimerState: (state: PersistedTimerState): Promise<void> =>
    ipcRenderer.invoke('pawmate:save-timer-state', state),

  getSessions: (): Promise<ProductivitySession[]> =>
    ipcRenderer.invoke('pawmate:get-sessions'),

  recordSession: (
    session: ProductivitySession
  ): Promise<ProductivitySession[]> =>
    ipcRenderer.invoke('pawmate:record-session', session),

  clearSessions: (): Promise<void> =>
    ipcRenderer.invoke('pawmate:clear-sessions'),

  getChatHistory: (): Promise<ChatMessage[]> =>
    ipcRenderer.invoke('pawmate:get-chat-history'),

  appendChatMessage: (message: ChatMessage): Promise<ChatMessage[]> =>
    ipcRenderer.invoke('pawmate:append-chat-message', message),

  clearChatHistory: (): Promise<void> =>
    ipcRenderer.invoke('pawmate:clear-chat-history'),

  getDisplays: (): Promise<MonitorDisplay[]> =>
    ipcRenderer.invoke('pawmate:get-displays'),

  snapPetToTaskbar: (monitorId?: string): Promise<PetCoordinates> =>
    ipcRenderer.invoke('pawmate:snap-pet-taskbar', monitorId),

  movePetWindow: (coords: PetCoordinates): Promise<void> =>
    ipcRenderer.invoke('pawmate:move-pet-window', coords),

  setPetClickThrough: (enabled: boolean): Promise<void> =>
    ipcRenderer.invoke('pawmate:set-click-through', enabled),

  setPetVisibility: (visible: boolean): Promise<void> =>
    ipcRenderer.invoke('pawmate:set-pet-visibility', visible),

  notifyUser: (title: string, body: string): Promise<void> =>
    ipcRenderer.invoke('pawmate:notify', { title, body }),

  askCompanion: (payload: CompanionRequestPayload) =>
    ipcRenderer.invoke('pawmate:ask-companion', payload),

  generateDailySummary: (payload: DailySummaryRequestPayload) =>
    ipcRenderer.invoke('pawmate:generate-daily-summary', payload),

  minimizeToTray: (): Promise<void> =>
    ipcRenderer.invoke('pawmate:minimize-to-tray'),

  onTimerCommand: (callback: (command: 'toggle' | 'skip' | 'reset') => void) => {
    const listener = (
      _event: Electron.IpcRendererEvent,
      cmd: 'toggle' | 'skip' | 'reset'
    ) => {
      callback(cmd);
    };
    ipcRenderer.on('pawmate:timer-command', listener);
    return () => ipcRenderer.removeListener('pawmate:timer-command', listener);
  },

  onPetStateSync: (
    callback: (state: {
      animation: PetAnimationState;
      facing: 'left' | 'right';
    }) => void
  ) => {
    const listener = (
      _event: Electron.IpcRendererEvent,
      state: { animation: PetAnimationState; facing: 'left' | 'right' }
    ) => {
      callback(state);
    };
    ipcRenderer.on('pawmate:pet-state-sync', listener);
    return () => ipcRenderer.removeListener('pawmate:pet-state-sync', listener);
  },
};

contextBridge.exposeInMainWorld('pawmate', api);
