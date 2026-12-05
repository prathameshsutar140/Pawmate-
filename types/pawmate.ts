export type PetSpecies = 'shiba' | 'cat' | 'panda' | 'bunny';

export type PetAnimationState =
  | 'idle'
  | 'walking'
  | 'sleeping'
  | 'happy'
  | 'surprised'
  | 'working';

export type PetAccessory =
  | 'none'
  | 'glasses'
  | 'scarf'
  | 'headphones'
  | 'sprout';

export type PetPalette = 'classic' | 'midnight' | 'sakura' | 'sage';

export type AIPersonality = 'gentle' | 'coach' | 'playful' | 'minimal';

export type ThemeMode = 'light' | 'dark';

export type TimerPhase = 'work' | 'break';

export type TimerStatus = 'idle' | 'running' | 'paused' | 'snoozed';

export type BreakActivityId = 'stretch' | 'water' | 'eyes' | 'walk' | 'relax';

export interface BreakActivity {
  id: BreakActivityId;
  title: string;
  subtitle: string;
  guidance: string;
  suggestedMinutes: number;
}

export interface PetCoordinates {
  x: number;
  y: number;
}

export interface PawMateSettings {
  workMinutes: number;
  breakMinutes: number;
  autoStartSessions: boolean;
  followCursor: boolean;
  alwaysOnTop: boolean;
  clickThrough: boolean;
  launchAtStartup: boolean;
  minimizeToTray: boolean;
  notificationsEnabled: boolean;
  aiEnabled: boolean;
  aiPersonality: AIPersonality;
  theme: ThemeMode;
  petSpecies: PetSpecies;
  petName: string;
  petAccessory: PetAccessory;
  petPalette: PetPalette;
  petScale: number;
  petVisible: boolean;
  taskbarSnap: boolean;
  selectedMonitorId: string;
  petPosition: PetCoordinates | null;
}

export interface ProductivitySession {
  id: string;
  phase: TimerPhase;
  plannedMinutes: number;
  actualSeconds: number;
  status: 'completed' | 'skipped';
  startedAt: string;
  endedAt: string;
  breakActivity?: BreakActivityId;
  note?: string;
}

export interface PersistedTimerState {
  phase: TimerPhase;
  status: TimerStatus;
  remainingSeconds: number;
  totalSeconds: number;
  sessionStartedAt: string | null;
  lastUpdatedAt: number;
  completedCyclesToday: number;
  snoozeCount: number;
  activeBreakActivity: BreakActivityId;
}

export type TaskbarEdge = 'bottom' | 'top' | 'left' | 'right';

export interface ScreenRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface MonitorDisplay {
  id: string;
  label: string;
  bounds: ScreenRect;
  workArea: ScreenRect;
  taskbarEdge: TaskbarEdge;
  taskbarThickness: number;
  isPrimary: boolean;
  scaleFactor: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  source: 'gemini' | 'offline';
}

export interface DailyStatsSummary {
  date: string;
  focusMinutes: number;
  breakMinutes: number;
  completedWorkCount: number;
  skippedWorkCount: number;
  completedBreakCount: number;
  skippedBreakCount: number;
  completionRate: number;
}

export interface WeeklyDayPoint {
  date: string;
  label: string;
  focusMinutes: number;
  breakMinutes: number;
  completedWorkCount: number;
}

export interface WeeklyStatsSummary {
  days: WeeklyDayPoint[];
  totalFocusMinutes: number;
  totalBreakMinutes: number;
  totalCompletedWork: number;
  averageDailyFocusMinutes: number;
  streakDays: number;
  bestDayLabel: string | null;
  bestDayMinutes: number;
}

export interface CompanionRequestPayload {
  message: string;
  personality: AIPersonality;
  petName: string;
  petSpecies: PetSpecies;
  timerPhase: TimerPhase;
  timerStatus: TimerStatus;
  remainingSeconds: number;
  todayFocusMinutes: number;
  completedCyclesToday: number;
  history: Array<{ role: 'user' | 'assistant'; content: string }>;
}

export interface DailySummaryRequestPayload {
  personality: AIPersonality;
  petName: string;
  dailyStats: DailyStatsSummary;
  weeklyTotalFocusMinutes: number;
  streakDays: number;
}

export interface PawMateBridgeAPI {
  isElectron: boolean;
  platform: string;
  getSettings: () => Promise<PawMateSettings>;
  saveSettings: (patch: Partial<PawMateSettings>) => Promise<PawMateSettings>;
  getTimerState: () => Promise<PersistedTimerState>;
  saveTimerState: (state: PersistedTimerState) => Promise<void>;
  getSessions: () => Promise<ProductivitySession[]>;
  recordSession: (session: ProductivitySession) => Promise<ProductivitySession[]>;
  clearSessions: () => Promise<void>;
  getChatHistory: () => Promise<ChatMessage[]>;
  appendChatMessage: (message: ChatMessage) => Promise<ChatMessage[]>;
  clearChatHistory: () => Promise<void>;
  getDisplays: () => Promise<MonitorDisplay[]>;
  snapPetToTaskbar: (monitorId?: string) => Promise<PetCoordinates>;
  movePetWindow: (coords: PetCoordinates) => Promise<void>;
  setPetClickThrough: (enabled: boolean) => Promise<void>;
  setPetVisibility: (visible: boolean) => Promise<void>;
  notifyUser: (title: string, body: string) => Promise<void>;
  askCompanion: (payload: CompanionRequestPayload) => Promise<{ reply: string; source: 'gemini' | 'offline'; error?: string }>;
  generateDailySummary: (payload: DailySummaryRequestPayload) => Promise<{ summary: string; source: 'gemini' | 'offline'; error?: string }>;
  minimizeToTray: () => Promise<void>;
  onTimerCommand?: (callback: (command: 'toggle' | 'skip' | 'reset') => void) => () => void;
  onPetStateSync?: (callback: (state: { animation: PetAnimationState; facing: 'left' | 'right' }) => void) => () => void;
}

declare global {
  interface Window {
    pawmate?: PawMateBridgeAPI;
  }
}
