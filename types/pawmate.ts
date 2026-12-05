export type PetSpecies =
  | 'cat'
  | 'dog'
  | 'puppy'
  | 'rabbit'
  | 'panda'
  | 'penguin'
  | 'fox'
  | 'hamster'
  | 'bear'
  | 'duck'
  | 'owl'
  | 'dinosaur'
  | 'dragon'
  | 'turtle'
  | 'squirrel'
  | 'shiba'
  | 'bunny'
  | 'custom';

export type CharacterStyle =
  | 'cute_cartoon'
  | 'kawaii'
  | 'pixel_art'
  | 'anime'
  | 'soft_3d'
  | 'fantasy';

export type PetPersonality =
  | 'calm'
  | 'playful'
  | 'energetic'
  | 'shy'
  | 'friendly';

export type PetPositionMode = 'taskbar' | 'desktop' | 'floating' | 'fixed';

export type CursorSensitivity = 'low' | 'medium' | 'high';

export type PetFSMState =
  | 'IDLE'
  | 'SLEEPING'
  | 'WAKING'
  | 'WALKING'
  | 'RUNNING'
  | 'JUMPING'
  | 'PLAYING'
  | 'DANCING'
  | 'HAPPY'
  | 'SAD'
  | 'SURPRISED'
  | 'CURIOUS'
  | 'WATCHING_CURSOR'
  | 'LOOKING_AROUND'
  | 'RESTING'
  | 'ATTENTION_SEEKING';

export type PetAnimationState =
  | 'idle'
  | 'sleeping'
  | 'walking'
  | 'walking_left'
  | 'walking_right'
  | 'running'
  | 'jumping'
  | 'sitting'
  | 'looking_around'
  | 'happy'
  | 'surprised'
  | 'playing'
  | 'dancing'
  | 'watching_cursor'
  | 'begging'
  | 'working';

export type PetAccessory =
  | 'none'
  | 'glasses'
  | 'scarf'
  | 'headphones'
  | 'sprout'
  | 'collar'
  | 'crown';

export type PetPalette = 'classic' | 'midnight' | 'sakura' | 'sage' | 'golden';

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

export interface CustomPetRigColors {
  coatPrimary: string;
  coatSecondary: string;
  belly: string;
  earInner: string;
  nose: string;
  cheek: string;
}

export interface CustomPetProfile {
  id: string;
  name: string;
  species: PetSpecies;
  style: CharacterStyle;
  personality: PetPersonality;
  palette: PetPalette;
  accessory: PetAccessory;
  /** Clean transparent cutout PNG data URL or local static image path */
  cutoutDataUrl?: string;
  /** Optional raw uploaded photo thumbnail kept strictly local */
  sourcePreviewUrl?: string;
  /** Pre-generated transparent sprite sheet PNG data URL */
  spriteSheetDataUrl?: string;
  /** Articulated rig colors extracted from the photo or chosen by style */
  rigColors: CustomPetRigColors;
  /** Ear shape hint for articulated rig */
  earType: 'pointed' | 'floppy' | 'round' | 'tufted' | 'horns';
  createdAt: string;
  isBuiltin?: boolean;
  tagline?: string;
}

export interface EntertainmentProp {
  id: string;
  type: 'ball' | 'treat' | 'yarn' | 'confetti';
  x: number;
  y: number;
  vx: number;
  vy: number;
  active: boolean;
}

export interface PawMateSettings {
  workMinutes: number;
  breakMinutes: number;
  autoStartSessions: boolean;
  followCursor: boolean;
  cursorTracking: boolean;
  autonomousMode: boolean;
  cursorSensitivity: CursorSensitivity;
  positionMode: PetPositionMode;
  alwaysOnTop: boolean;
  clickThrough: boolean;
  launchAtStartup: boolean;
  minimizeToTray: boolean;
  notificationsEnabled: boolean;
  soundEnabled: boolean;
  soundVolume: number;
  aiEnabled: boolean;
  aiImageConsent: boolean;
  aiPersonality: AIPersonality;
  petPersonality: PetPersonality;
  theme: ThemeMode;
  activePetId: string;
  petSpecies: PetSpecies;
  petStyle: CharacterStyle;
  petName: string;
  petAccessory: PetAccessory;
  petPalette: PetPalette;
  petScale: number;
  petSpeed: number;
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
  petPersonality: PetPersonality;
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

export interface PetPhotoAnalyzePayload {
  imageDataUrl: string;
  petName: string;
  style: CharacterStyle;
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
  getCustomPets: () => Promise<CustomPetProfile[]>;
  saveCustomPet: (pet: CustomPetProfile) => Promise<CustomPetProfile[]>;
  deleteCustomPet: (id: string) => Promise<CustomPetProfile[]>;
  getChatHistory: () => Promise<ChatMessage[]>;
  appendChatMessage: (message: ChatMessage) => Promise<ChatMessage[]>;
  clearChatHistory: () => Promise<void>;
  getDisplays: () => Promise<MonitorDisplay[]>;
  snapPetToTaskbar: (monitorId?: string) => Promise<PetCoordinates>;
  movePetWindow: (coords: PetCoordinates) => Promise<void>;
  setPetClickThrough: (enabled: boolean) => Promise<void>;
  setPetVisibility: (visible: boolean) => Promise<void>;
  notifyUser: (title: string, body: string) => Promise<void>;
  askCompanion: (
    payload: CompanionRequestPayload
  ) => Promise<{ reply: string; source: 'gemini' | 'offline'; error?: string }>;
  generateDailySummary: (
    payload: DailySummaryRequestPayload
  ) => Promise<{ summary: string; source: 'gemini' | 'offline'; error?: string }>;
  analyzePetPhoto?: (
    payload: PetPhotoAnalyzePayload
  ) => Promise<{
    species: PetSpecies;
    personality: PetPersonality;
    earType: CustomPetProfile['earType'];
    rigColors: CustomPetRigColors;
    tagline: string;
    source: 'gemini' | 'offline';
    error?: string;
  }>;
  minimizeToTray: () => Promise<void>;
  openDashboard?: () => Promise<void>;
  onTimerCommand?: (callback: (command: 'toggle' | 'skip' | 'reset') => void) => () => void;
  onSettingsUpdated?: (callback: (settings: PawMateSettings) => void) => () => void;
  onPetStateSync?: (
    callback: (state: { animation: PetAnimationState; facing: 'left' | 'right' }) => void
  ) => () => void;
}

declare global {
  interface Window {
    pawmate?: PawMateBridgeAPI;
  }
}
