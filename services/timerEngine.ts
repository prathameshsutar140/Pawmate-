import type {
  BreakActivity,
  BreakActivityId,
  PawMateSettings,
  PersistedTimerState,
  ProductivitySession,
  TimerPhase,
} from '../types/pawmate';

export const DEFAULT_SETTINGS: PawMateSettings = {
  workMinutes: 50,
  breakMinutes: 15,
  autoStartSessions: true,
  followCursor: false,
  cursorTracking: true,
  autonomousMode: true,
  cursorSensitivity: 'medium',
  positionMode: 'taskbar',
  alwaysOnTop: true,
  clickThrough: false,
  launchAtStartup: false,
  minimizeToTray: true,
  notificationsEnabled: true,
  soundEnabled: false,
  soundVolume: 0.4,
  aiEnabled: true,
  aiImageConsent: false,
  aiPersonality: 'gentle',
  petPersonality: 'friendly',
  theme: 'light',
  activePetId: 'builtin_puppy',
  petSpecies: 'puppy',
  petStyle: 'soft_3d',
  petName: 'Sunny',
  petAccessory: 'none',
  petPalette: 'classic',
  petScale: 1,
  petSpeed: 1,
  petVisible: true,
  taskbarSnap: true,
  selectedMonitorId: 'primary',
  petPosition: null,
};

export const BREAK_ACTIVITIES: BreakActivity[] = [
  {
    id: 'stretch',
    title: 'Shoulder & Spine Stretch',
    subtitle: 'Release desk posture tension',
    guidance:
      'Stand up, roll your shoulders backward five times, interlace your fingers overhead, and hold a gentle side bend for 20 seconds on each side.',
    suggestedMinutes: 3,
  },
  {
    id: 'water',
    title: 'Hydration Reset',
    subtitle: 'Drink a full glass of water',
    guidance:
      'Step away to pour a fresh glass of water. Refilling away from your desk gives your posture and attention a clean reset.',
    suggestedMinutes: 2,
  },
  {
    id: 'eyes',
    title: '20-20-20 Eye Rest',
    subtitle: 'Relax focal muscles',
    guidance:
      'Look out a window or across the room at an object at least 20 feet away for 20–30 seconds, then blink slowly ten times.',
    suggestedMinutes: 2,
  },
  {
    id: 'walk',
    title: 'Short Hallway Walk',
    subtitle: 'Boost circulation',
    guidance:
      'Walk briskly around your room, hallway, or stairs for 3 to 5 minutes without checking your phone.',
    suggestedMinutes: 5,
  },
  {
    id: 'relax',
    title: 'Screen-Free Pause',
    subtitle: 'Breathe away from monitors',
    guidance:
      'Sit comfortably away from all screens. Take six slow breaths (4 seconds in, 6 seconds out) and let your shoulders drop.',
    suggestedMinutes: 4,
  },
];

export function pickNextBreakActivity(
  current?: BreakActivityId
): BreakActivityId {
  const ids = BREAK_ACTIVITIES.map((a) => a.id);
  if (!current) return ids[0];
  const idx = ids.indexOf(current);
  return ids[(idx + 1) % ids.length];
}

export function getBreakActivityById(id: BreakActivityId): BreakActivity {
  return BREAK_ACTIVITIES.find((a) => a.id === id) ?? BREAK_ACTIVITIES[0];
}

export function getPhaseDurationSeconds(
  phase: TimerPhase,
  settings: Pick<PawMateSettings, 'workMinutes' | 'breakMinutes'>
): number {
  const minutes = phase === 'work' ? settings.workMinutes : settings.breakMinutes;
  return Math.max(1, Math.round(minutes)) * 60;
}

export function createInitialTimerState(
  settings: Pick<PawMateSettings, 'workMinutes' | 'breakMinutes'>,
  nowMs: number = Date.now()
): PersistedTimerState {
  const totalSeconds = getPhaseDurationSeconds('work', settings);
  return {
    phase: 'work',
    status: 'idle',
    remainingSeconds: totalSeconds,
    totalSeconds,
    sessionStartedAt: null,
    lastUpdatedAt: nowMs,
    completedCyclesToday: 0,
    snoozeCount: 0,
    activeBreakActivity: 'stretch',
  };
}

export interface TimerTransitionResult {
  nextState: PersistedTimerState;
  completedSession: ProductivitySession | null;
  transitionedTo: TimerPhase | null;
}

export function startTimer(
  state: PersistedTimerState,
  nowMs: number = Date.now()
): PersistedTimerState {
  if (state.status === 'running') return state;
  return {
    ...state,
    status: 'running',
    sessionStartedAt: state.sessionStartedAt ?? new Date(nowMs).toISOString(),
    lastUpdatedAt: nowMs,
  };
}

export function pauseTimer(
  state: PersistedTimerState,
  nowMs: number = Date.now()
): PersistedTimerState {
  if (state.status !== 'running' && state.status !== 'snoozed') return state;
  return {
    ...state,
    status: 'paused',
    lastUpdatedAt: nowMs,
  };
}

export function resumeTimer(
  state: PersistedTimerState,
  nowMs: number = Date.now()
): PersistedTimerState {
  if (state.status === 'running') return state;
  return {
    ...state,
    status: 'running',
    sessionStartedAt: state.sessionStartedAt ?? new Date(nowMs).toISOString(),
    lastUpdatedAt: nowMs,
  };
}

export function resetTimer(
  state: PersistedTimerState,
  settings: Pick<PawMateSettings, 'workMinutes' | 'breakMinutes'>,
  nowMs: number = Date.now()
): PersistedTimerState {
  const totalSeconds = getPhaseDurationSeconds(state.phase, settings);
  return {
    ...state,
    status: 'idle',
    remainingSeconds: totalSeconds,
    totalSeconds,
    sessionStartedAt: null,
    lastUpdatedAt: nowMs,
  };
}

export function snoozeBreak(
  state: PersistedTimerState,
  snoozeMinutes: number = 5,
  nowMs: number = Date.now()
): PersistedTimerState {
  const extraSeconds = Math.max(1, snoozeMinutes) * 60;
  return {
    ...state,
    phase: 'work',
    status: 'snoozed',
    remainingSeconds: extraSeconds,
    totalSeconds: extraSeconds,
    sessionStartedAt: new Date(nowMs).toISOString(),
    lastUpdatedAt: nowMs,
    snoozeCount: state.snoozeCount + 1,
  };
}

export function skipCurrentPhase(
  state: PersistedTimerState,
  settings: Pick<PawMateSettings, 'workMinutes' | 'breakMinutes' | 'autoStartSessions'>,
  nowMs: number = Date.now()
): TimerTransitionResult {
  const elapsedSeconds = Math.max(0, state.totalSeconds - state.remainingSeconds);
  const completedSession: ProductivitySession | null =
    state.sessionStartedAt || elapsedSeconds >= 5
      ? {
          id: `ses_${nowMs}_${Math.random().toString(36).slice(2, 7)}`,
          phase: state.phase,
          plannedMinutes: Math.round(state.totalSeconds / 60),
          actualSeconds: elapsedSeconds,
          status: 'skipped',
          startedAt: state.sessionStartedAt ?? new Date(nowMs - elapsedSeconds * 1000).toISOString(),
          endedAt: new Date(nowMs).toISOString(),
          breakActivity: state.phase === 'break' ? state.activeBreakActivity : undefined,
        }
      : null;

  const nextPhase: TimerPhase = state.phase === 'work' ? 'break' : 'work';
  const nextTotal = getPhaseDurationSeconds(nextPhase, settings);
  const shouldAutoStart = settings.autoStartSessions;

  return {
    completedSession,
    transitionedTo: nextPhase,
    nextState: {
      phase: nextPhase,
      status: shouldAutoStart ? 'running' : 'idle',
      remainingSeconds: nextTotal,
      totalSeconds: nextTotal,
      sessionStartedAt: shouldAutoStart ? new Date(nowMs).toISOString() : null,
      lastUpdatedAt: nowMs,
      completedCyclesToday: state.completedCyclesToday,
      snoozeCount: nextPhase === 'work' ? 0 : state.snoozeCount,
      activeBreakActivity:
        nextPhase === 'break'
          ? pickNextBreakActivity(state.activeBreakActivity)
          : state.activeBreakActivity,
    },
  };
}

export function tickTimer(
  state: PersistedTimerState,
  settings: Pick<PawMateSettings, 'workMinutes' | 'breakMinutes' | 'autoStartSessions'>,
  nowMs: number = Date.now()
): TimerTransitionResult {
  if (state.status !== 'running' && state.status !== 'snoozed') {
    return {
      nextState: { ...state, lastUpdatedAt: nowMs },
      completedSession: null,
      transitionedTo: null,
    };
  }

  const elapsedMs = Math.max(0, nowMs - state.lastUpdatedAt);
  const elapsedSeconds = Math.floor(elapsedMs / 1000);

  if (elapsedSeconds < 1) {
    return {
      nextState: state,
      completedSession: null,
      transitionedTo: null,
    };
  }

  const nextRemaining = state.remainingSeconds - elapsedSeconds;

  if (nextRemaining > 0) {
    return {
      nextState: {
        ...state,
        remainingSeconds: nextRemaining,
        lastUpdatedAt: nowMs,
      },
      completedSession: null,
      transitionedTo: null,
    };
  }

  // Phase completed
  const completedSession: ProductivitySession = {
    id: `ses_${nowMs}_${Math.random().toString(36).slice(2, 7)}`,
    phase: state.phase,
    plannedMinutes: Math.round(state.totalSeconds / 60),
    actualSeconds: state.totalSeconds,
    status: 'completed',
    startedAt:
      state.sessionStartedAt ??
      new Date(nowMs - state.totalSeconds * 1000).toISOString(),
    endedAt: new Date(nowMs).toISOString(),
    breakActivity: state.phase === 'break' ? state.activeBreakActivity : undefined,
  };

  const nextPhase: TimerPhase = state.phase === 'work' ? 'break' : 'work';
  const nextTotal = getPhaseDurationSeconds(nextPhase, settings);
  const shouldAutoStart = settings.autoStartSessions;
  const nextCycles =
    state.phase === 'work'
      ? state.completedCyclesToday + 1
      : state.completedCyclesToday;

  return {
    completedSession,
    transitionedTo: nextPhase,
    nextState: {
      phase: nextPhase,
      status: shouldAutoStart ? 'running' : 'idle',
      remainingSeconds: nextTotal,
      totalSeconds: nextTotal,
      sessionStartedAt: shouldAutoStart ? new Date(nowMs).toISOString() : null,
      lastUpdatedAt: nowMs,
      completedCyclesToday: nextCycles,
      snoozeCount: nextPhase === 'work' ? 0 : state.snoozeCount,
      activeBreakActivity:
        nextPhase === 'break'
          ? pickNextBreakActivity(state.activeBreakActivity)
          : state.activeBreakActivity,
    },
  };
}

export function restoreTimerState(
  persisted: PersistedTimerState | null,
  settings: Pick<PawMateSettings, 'workMinutes' | 'breakMinutes' | 'autoStartSessions'>,
  nowMs: number = Date.now()
): PersistedTimerState {
  if (!persisted) {
    return createInitialTimerState(settings, nowMs);
  }

  const savedDay = new Date(persisted.lastUpdatedAt).toDateString();
  const todayDay = new Date(nowMs).toDateString();
  const resetCycles = savedDay !== todayDay ? 0 : persisted.completedCyclesToday;

  if (persisted.status !== 'running' && persisted.status !== 'snoozed') {
    return {
      ...persisted,
      completedCyclesToday: resetCycles,
      lastUpdatedAt: nowMs,
    };
  }

  // If app was closed while running, recover remaining time cleanly without runaway loops
  const elapsedSeconds = Math.max(0, Math.floor((nowMs - persisted.lastUpdatedAt) / 1000));
  if (elapsedSeconds < persisted.remainingSeconds) {
    return {
      ...persisted,
      completedCyclesToday: resetCycles,
      remainingSeconds: persisted.remainingSeconds - elapsedSeconds,
      lastUpdatedAt: nowMs,
    };
  }

  // If timer expired while closed, pause cleanly at ready state for next phase
  const nextPhase: TimerPhase = persisted.phase === 'work' ? 'break' : 'work';
  const nextTotal = getPhaseDurationSeconds(nextPhase, settings);
  return {
    phase: nextPhase,
    status: 'idle',
    remainingSeconds: nextTotal,
    totalSeconds: nextTotal,
    sessionStartedAt: null,
    lastUpdatedAt: nowMs,
    completedCyclesToday:
      persisted.phase === 'work' ? resetCycles + 1 : resetCycles,
    snoozeCount: 0,
    activeBreakActivity:
      nextPhase === 'break'
        ? pickNextBreakActivity(persisted.activeBreakActivity)
        : persisted.activeBreakActivity,
  };
}

export function formatCountdown(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
