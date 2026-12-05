import { contextBridge, ipcRenderer } from 'electron';
import type {
  ChatMessage,
  CompanionRequestPayload,
  CustomPetProfile,
  DailySummaryRequestPayload,
  MonitorDisplay,
  PawMateBridgeAPI,
  PawMateSettings,
  PersistedTimerState,
  PetAnimationState,
  PetCoordinates,
  PetPhotoAnalyzePayload,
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

  getCustomPets: (): Promise<CustomPetProfile[]> =>
    ipcRenderer.invoke('pawmate:get-custom-pets'),

  saveCustomPet: (pet: CustomPetProfile): Promise<CustomPetProfile[]> =>
    ipcRenderer.invoke('pawmate:save-custom-pet', pet),

  deleteCustomPet: (id: string): Promise<CustomPetProfile[]> =>
    ipcRenderer.invoke('pawmate:delete-custom-pet', id),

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

  analyzePetPhoto: (payload: PetPhotoAnalyzePayload) =>
    ipcRenderer.invoke('pawmate:analyze-pet-photo', payload),

  minimizeToTray: (): Promise<void> =>
    ipcRenderer.invoke('pawmate:minimize-to-tray'),

  openDashboard: (): Promise<void> =>
    ipcRenderer.invoke('pawmate:open-dashboard'),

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

  onSettingsUpdated: (callback: (settings: PawMateSettings) => void) => {
    const listener = (
      _event: Electron.IpcRendererEvent,
      nextSettings: PawMateSettings
    ) => {
      callback(nextSettings);
    };
    ipcRenderer.on('pawmate:settings-updated', listener);
    return () => ipcRenderer.removeListener('pawmate:settings-updated', listener);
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
