import type {
  AIPersonality,
  BreakActivityId,
  CharacterStyle,
  ChatMessage,
  CompanionRequestPayload,
  CursorSensitivity,
  CustomPetProfile,
  CustomPetRigColors,
  DailySummaryRequestPayload,
  PawMateSettings,
  PersistedTimerState,
  PetAccessory,
  PetCoordinates,
  PetPalette,
  PetPersonality,
  PetPhotoAnalyzePayload,
  PetPositionMode,
  PetSpecies,
  ProductivitySession,
  ThemeMode,
} from '../../types/pawmate';

const SPECIES: Set<PetSpecies> = new Set([
  'cat',
  'dog',
  'puppy',
  'rabbit',
  'panda',
  'penguin',
  'fox',
  'hamster',
  'bear',
  'duck',
  'owl',
  'dinosaur',
  'dragon',
  'turtle',
  'squirrel',
  'shiba',
  'bunny',
  'custom',
]);

const STYLES: Set<CharacterStyle> = new Set([
  'cute_cartoon',
  'kawaii',
  'pixel_art',
  'anime',
  'soft_3d',
  'fantasy',
]);

const PET_PERSONALITIES: Set<PetPersonality> = new Set([
  'calm',
  'playful',
  'energetic',
  'shy',
  'friendly',
]);

const POSITION_MODES: Set<PetPositionMode> = new Set([
  'taskbar',
  'desktop',
  'floating',
  'fixed',
]);

const SENSITIVITIES: Set<CursorSensitivity> = new Set(['low', 'medium', 'high']);

const ACCESSORIES: Set<PetAccessory> = new Set([
  'none',
  'glasses',
  'scarf',
  'headphones',
  'sprout',
  'collar',
  'crown',
]);

const PALETTES: Set<PetPalette> = new Set([
  'classic',
  'midnight',
  'sakura',
  'sage',
  'golden',
]);

const PERSONALITIES: Set<AIPersonality> = new Set([
  'gentle',
  'coach',
  'playful',
  'minimal',
]);

const THEMES: Set<ThemeMode> = new Set(['light', 'dark']);
const BREAK_IDS: Set<BreakActivityId> = new Set([
  'stretch',
  'water',
  'eyes',
  'walk',
  'relax',
]);

const EAR_TYPES: Set<CustomPetProfile['earType']> = new Set([
  'pointed',
  'floppy',
  'round',
  'tufted',
  'horns',
]);

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function clampNumber(val: unknown, min: number, max: number): number | null {
  if (typeof val !== 'number' || !Number.isFinite(val)) return null;
  return Math.min(max, Math.max(min, val));
}

function validateSafeImageString(val: unknown, maxLen: number): string | undefined {
  if (val === undefined || val === null) return undefined;
  if (typeof val !== 'string') {
    throw new Error('Image payload must be a string.');
  }
  const trimmed = val.trim();
  if (!trimmed) return undefined;
  if (trimmed.length > maxLen) {
    throw new Error('Image payload exceeds maximum size.');
  }
  const isAllowedDataUrl = /^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/i.test(
    trimmed
  );
  if (!isAllowedDataUrl) {
    throw new Error('Unsupported image source format.');
  }
  return trimmed;
}

function validateHexColor(val: unknown, fallback: string): string {
  if (typeof val === 'string' && /^#[0-9A-Fa-f]{6}$/.test(val.trim())) {
    return val.trim();
  }
  return fallback;
}

export function validateCoordinates(raw: unknown): PetCoordinates {
  if (!isPlainObject(raw)) {
    throw new Error('Invalid coordinates payload.');
  }
  const x = clampNumber(raw.x, -10000, 20000);
  const y = clampNumber(raw.y, -10000, 20000);
  if (x === null || y === null) {
    throw new Error('Coordinates must be finite numbers.');
  }
  return { x: Math.round(x), y: Math.round(y) };
}

export function validateSettingsPatch(raw: unknown): Partial<PawMateSettings> {
  if (!isPlainObject(raw)) {
    throw new Error('Settings patch must be an object.');
  }

  const patch: Partial<PawMateSettings> = {};

  if ('workMinutes' in raw) {
    const val = clampNumber(raw.workMinutes, 1, 180);
    if (val === null) throw new Error('Invalid workMinutes.');
    patch.workMinutes = Math.round(val);
  }
  if ('breakMinutes' in raw) {
    const val = clampNumber(raw.breakMinutes, 1, 60);
    if (val === null) throw new Error('Invalid breakMinutes.');
    patch.breakMinutes = Math.round(val);
  }
  if ('petScale' in raw) {
    const val = clampNumber(raw.petScale, 0.5, 2.0);
    if (val === null) throw new Error('Invalid petScale.');
    patch.petScale = Number(val.toFixed(2));
  }
  if ('petSpeed' in raw) {
    const val = clampNumber(raw.petSpeed, 0.5, 2.0);
    if (val === null) throw new Error('Invalid petSpeed.');
    patch.petSpeed = Number(val.toFixed(2));
  }
  if ('soundVolume' in raw) {
    const val = clampNumber(raw.soundVolume, 0, 1);
    if (val === null) throw new Error('Invalid soundVolume.');
    patch.soundVolume = Number(val.toFixed(2));
  }

  const booleanFields = [
    'autoStartSessions',
    'followCursor',
    'cursorTracking',
    'autonomousMode',
    'alwaysOnTop',
    'clickThrough',
    'launchAtStartup',
    'minimizeToTray',
    'notificationsEnabled',
    'soundEnabled',
    'aiEnabled',
    'aiImageConsent',
    'petVisible',
    'taskbarSnap',
  ] as const;

  for (const field of booleanFields) {
    if (field in raw) {
      if (typeof raw[field] !== 'boolean') {
        throw new Error(`Invalid boolean field: ${field}`);
      }
      patch[field] = raw[field] as boolean;
    }
  }

  if ('petSpecies' in raw) {
    if (!SPECIES.has(raw.petSpecies as PetSpecies)) {
      throw new Error('Invalid petSpecies.');
    }
    patch.petSpecies = raw.petSpecies as PetSpecies;
  }
  if ('petStyle' in raw) {
    if (!STYLES.has(raw.petStyle as CharacterStyle)) {
      throw new Error('Invalid petStyle.');
    }
    patch.petStyle = raw.petStyle as CharacterStyle;
  }
  if ('petPersonality' in raw) {
    if (!PET_PERSONALITIES.has(raw.petPersonality as PetPersonality)) {
      throw new Error('Invalid petPersonality.');
    }
    patch.petPersonality = raw.petPersonality as PetPersonality;
  }
  if ('positionMode' in raw) {
    if (!POSITION_MODES.has(raw.positionMode as PetPositionMode)) {
      throw new Error('Invalid positionMode.');
    }
    patch.positionMode = raw.positionMode as PetPositionMode;
  }
  if ('cursorSensitivity' in raw) {
    if (!SENSITIVITIES.has(raw.cursorSensitivity as CursorSensitivity)) {
      throw new Error('Invalid cursorSensitivity.');
    }
    patch.cursorSensitivity = raw.cursorSensitivity as CursorSensitivity;
  }
  if ('petAccessory' in raw) {
    if (!ACCESSORIES.has(raw.petAccessory as PetAccessory)) {
      throw new Error('Invalid petAccessory.');
    }
    patch.petAccessory = raw.petAccessory as PetAccessory;
  }
  if ('petPalette' in raw) {
    if (!PALETTES.has(raw.petPalette as PetPalette)) {
      throw new Error('Invalid petPalette.');
    }
    patch.petPalette = raw.petPalette as PetPalette;
  }
  if ('aiPersonality' in raw) {
    if (!PERSONALITIES.has(raw.aiPersonality as AIPersonality)) {
      throw new Error('Invalid aiPersonality.');
    }
    patch.aiPersonality = raw.aiPersonality as AIPersonality;
  }
  if ('theme' in raw) {
    if (!THEMES.has(raw.theme as ThemeMode)) {
      throw new Error('Invalid theme.');
    }
    patch.theme = raw.theme as ThemeMode;
  }
  if ('petName' in raw) {
    if (typeof raw.petName !== 'string') throw new Error('Invalid petName.');
    patch.petName = raw.petName.trim().slice(0, 24) || 'Sunny';
  }
  if ('activePetId' in raw) {
    if (typeof raw.activePetId !== 'string') throw new Error('Invalid activePetId.');
    patch.activePetId = raw.activePetId.trim().slice(0, 64);
  }
  if ('selectedMonitorId' in raw) {
    if (typeof raw.selectedMonitorId !== 'string') {
      throw new Error('Invalid selectedMonitorId.');
    }
    patch.selectedMonitorId = raw.selectedMonitorId.slice(0, 64);
  }
  if ('petPosition' in raw) {
    patch.petPosition =
      raw.petPosition === null ? null : validateCoordinates(raw.petPosition);
  }

  return patch;
}

export function validateCustomPetProfile(raw: unknown): CustomPetProfile {
  if (!isPlainObject(raw)) {
    throw new Error('Custom pet profile must be an object.');
  }
  if (typeof raw.id !== 'string' || !raw.id.trim()) {
    throw new Error('Custom pet ID is required.');
  }
  if (typeof raw.name !== 'string' || !raw.name.trim()) {
    throw new Error('Custom pet name is required.');
  }
  if (!SPECIES.has(raw.species as PetSpecies)) {
    throw new Error('Invalid custom pet species.');
  }
  if (!STYLES.has(raw.style as CharacterStyle)) {
    throw new Error('Invalid custom pet style.');
  }
  if (!PET_PERSONALITIES.has(raw.personality as PetPersonality)) {
    throw new Error('Invalid custom pet personality.');
  }
  if (!PALETTES.has(raw.palette as PetPalette)) {
    throw new Error('Invalid custom pet palette.');
  }
  if (!ACCESSORIES.has(raw.accessory as PetAccessory)) {
    throw new Error('Invalid custom pet accessory.');
  }
  if (!EAR_TYPES.has(raw.earType as CustomPetProfile['earType'])) {
    throw new Error('Invalid custom pet earType.');
  }

  const rigRaw = isPlainObject(raw.rigColors) ? raw.rigColors : {};
  const rigColors: CustomPetRigColors = {
    coatPrimary: validateHexColor(rigRaw.coatPrimary, '#D6A87C'),
    coatSecondary: validateHexColor(rigRaw.coatSecondary, '#8B6240'),
    belly: validateHexColor(rigRaw.belly, '#FFF9F2'),
    earInner: validateHexColor(rigRaw.earInner, '#F5C4C4'),
    nose: validateHexColor(rigRaw.nose, '#1E293B'),
    cheek: validateHexColor(rigRaw.cheek, '#FCA5A5'),
  };

  // Max 10MB encoded string for transparent cutouts and sprite sheets
  const MAX_DATA_URL_LEN = 10 * 1024 * 1024;

  return {
    id: raw.id.trim().slice(0, 64),
    name: raw.name.trim().slice(0, 28),
    species: raw.species as PetSpecies,
    style: raw.style as CharacterStyle,
    personality: raw.personality as PetPersonality,
    palette: raw.palette as PetPalette,
    accessory: raw.accessory as PetAccessory,
    cutoutDataUrl: validateSafeImageString(raw.cutoutDataUrl, MAX_DATA_URL_LEN),
    sourcePreviewUrl: validateSafeImageString(raw.sourcePreviewUrl, MAX_DATA_URL_LEN),
    spriteSheetDataUrl: validateSafeImageString(
      raw.spriteSheetDataUrl,
      MAX_DATA_URL_LEN
    ),
    rigColors,
    earType: raw.earType as CustomPetProfile['earType'],
    createdAt:
      typeof raw.createdAt === 'string'
        ? raw.createdAt.slice(0, 64)
        : new Date().toISOString(),
    isBuiltin: Boolean(raw.isBuiltin),
    tagline:
      typeof raw.tagline === 'string' ? raw.tagline.trim().slice(0, 120) : undefined,
  };
}

export function validatePetPhotoAnalyzePayload(raw: unknown): PetPhotoAnalyzePayload {
  if (!isPlainObject(raw) || typeof raw.imageDataUrl !== 'string') {
    throw new Error('Invalid photo analysis payload.');
  }
  const validatedImage = validateSafeImageString(raw.imageDataUrl, 10 * 1024 * 1024);
  if (!validatedImage || !validatedImage.startsWith('data:image/')) {
    throw new Error('Photo analysis requires a PNG/JPEG/WEBP data URL.');
  }
  return {
    imageDataUrl: validatedImage,
    petName:
      typeof raw.petName === 'string'
        ? raw.petName.trim().slice(0, 28) || 'Companion'
        : 'Companion',
    style: STYLES.has(raw.style as CharacterStyle)
      ? (raw.style as CharacterStyle)
      : 'soft_3d',
  };
}

export function validateTimerState(raw: unknown): PersistedTimerState {
  if (!isPlainObject(raw)) {
    throw new Error('Timer state must be an object.');
  }
  if (raw.phase !== 'work' && raw.phase !== 'break') {
    throw new Error('Invalid timer phase.');
  }
  if (
    raw.status !== 'idle' &&
    raw.status !== 'running' &&
    raw.status !== 'paused' &&
    raw.status !== 'snoozed'
  ) {
    throw new Error('Invalid timer status.');
  }
  const remainingSeconds = clampNumber(raw.remainingSeconds, 0, 86400);
  const totalSeconds = clampNumber(raw.totalSeconds, 1, 86400);
  const lastUpdatedAt = clampNumber(raw.lastUpdatedAt, 0, Number.MAX_SAFE_INTEGER);
  const completedCyclesToday = clampNumber(raw.completedCyclesToday, 0, 500);
  const snoozeCount = clampNumber(raw.snoozeCount, 0, 100);

  if (
    remainingSeconds === null ||
    totalSeconds === null ||
    lastUpdatedAt === null ||
    completedCyclesToday === null ||
    snoozeCount === null
  ) {
    throw new Error('Invalid numeric timer fields.');
  }

  const activeBreakActivity = BREAK_IDS.has(
    raw.activeBreakActivity as BreakActivityId
  )
    ? (raw.activeBreakActivity as BreakActivityId)
    : 'stretch';

  return {
    phase: raw.phase,
    status: raw.status,
    remainingSeconds: Math.round(remainingSeconds),
    totalSeconds: Math.round(totalSeconds),
    sessionStartedAt:
      typeof raw.sessionStartedAt === 'string'
        ? raw.sessionStartedAt.slice(0, 64)
        : null,
    lastUpdatedAt,
    completedCyclesToday: Math.round(completedCyclesToday),
    snoozeCount: Math.round(snoozeCount),
    activeBreakActivity,
  };
}

export function validateSession(raw: unknown): ProductivitySession {
  if (!isPlainObject(raw)) throw new Error('Invalid session.');
  if (typeof raw.id !== 'string' || !raw.id.trim()) {
    throw new Error('Session ID required.');
  }
  if (raw.phase !== 'work' && raw.phase !== 'break') {
    throw new Error('Invalid session phase.');
  }
  if (raw.status !== 'completed' && raw.status !== 'skipped') {
    throw new Error('Invalid session status.');
  }
  const plannedMinutes = clampNumber(raw.plannedMinutes, 1, 300);
  const actualSeconds = clampNumber(raw.actualSeconds, 0, 86400);
  if (plannedMinutes === null || actualSeconds === null) {
    throw new Error('Invalid session duration.');
  }
  if (typeof raw.startedAt !== 'string' || typeof raw.endedAt !== 'string') {
    throw new Error('Invalid session timestamps.');
  }

  return {
    id: raw.id.slice(0, 64),
    phase: raw.phase,
    plannedMinutes: Math.round(plannedMinutes),
    actualSeconds: Math.round(actualSeconds),
    status: raw.status,
    startedAt: raw.startedAt.slice(0, 64),
    endedAt: raw.endedAt.slice(0, 64),
    breakActivity: BREAK_IDS.has(raw.breakActivity as BreakActivityId)
      ? (raw.breakActivity as BreakActivityId)
      : undefined,
    note: typeof raw.note === 'string' ? raw.note.slice(0, 200) : undefined,
  };
}

export function validateChatMessage(raw: unknown): ChatMessage {
  if (!isPlainObject(raw)) throw new Error('Invalid chat message.');
  if (typeof raw.id !== 'string' || !raw.id.trim()) {
    throw new Error('Message ID required.');
  }
  if (raw.role !== 'user' && raw.role !== 'assistant') {
    throw new Error('Invalid message role.');
  }
  if (typeof raw.content !== 'string' || !raw.content.trim()) {
    throw new Error('Message content required.');
  }
  if (raw.source !== 'gemini' && raw.source !== 'offline') {
    throw new Error('Invalid message source.');
  }

  return {
    id: raw.id.slice(0, 64),
    role: raw.role,
    content: raw.content.slice(0, 4000),
    timestamp:
      typeof raw.timestamp === 'string'
        ? raw.timestamp.slice(0, 64)
        : new Date().toISOString(),
    source: raw.source,
  };
}

export function validateNotificationArgs(
  title: unknown,
  body: unknown
): { title: string; body: string } {
  if (typeof title !== 'string' || typeof body !== 'string') {
    throw new Error('Notification title and body must be strings.');
  }
  return {
    title: title.trim().slice(0, 120) || 'PawMate',
    body: body.trim().slice(0, 300),
  };
}

export function validateCompanionPayload(
  raw: unknown
): CompanionRequestPayload {
  if (!isPlainObject(raw) || typeof raw.message !== 'string') {
    throw new Error('Invalid companion request payload.');
  }
  return raw as unknown as CompanionRequestPayload;
}

export function validateSummaryPayload(
  raw: unknown
): DailySummaryRequestPayload {
  if (!isPlainObject(raw) || !isPlainObject(raw.dailyStats)) {
    throw new Error('Invalid daily summary payload.');
  }
  return raw as unknown as DailySummaryRequestPayload;
}
