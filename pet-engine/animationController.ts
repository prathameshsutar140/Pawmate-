import type {
  PetAnimationState,
  PetFSMState,
  TimerPhase,
  TimerStatus,
} from '../types/pawmate';

export function resolveAnimationFromFSM(params: {
  fsmState: PetFSMState;
  facing: 'left' | 'right';
  timerPhase: TimerPhase;
  timerStatus: TimerStatus;
  manualOverride?: PetAnimationState | null;
}): PetAnimationState {
  if (params.manualOverride) {
    return params.manualOverride;
  }

  switch (params.fsmState) {
    case 'SLEEPING':
      return 'sleeping';
    case 'WALKING':
      return params.facing === 'left' ? 'walking_left' : 'walking_right';
    case 'RUNNING':
      return 'running';
    case 'JUMPING':
      return 'jumping';
    case 'PLAYING':
      return 'playing';
    case 'DANCING':
      return 'dancing';
    case 'HAPPY':
      return 'happy';
    case 'SURPRISED':
      return 'surprised';
    case 'LOOKING_AROUND':
    case 'CURIOUS':
      return 'looking_around';
    case 'WATCHING_CURSOR':
      return 'watching_cursor';
    case 'ATTENTION_SEEKING':
      return 'begging';
    case 'RESTING':
      return params.timerPhase === 'work' && params.timerStatus === 'running'
        ? 'working'
        : 'sitting';
    case 'SAD':
      return 'sitting';
    case 'WAKING':
      return 'surprised';
    case 'IDLE':
    default:
      if (params.timerPhase === 'work' && params.timerStatus === 'running') {
        return 'working';
      }
      return 'idle';
  }
}
