import type { PetFSMState } from '../types/pawmate';

export interface PetFSMContext {
  state: PetFSMState;
  previousState: PetFSMState;
  enteredAt: number;
  durationMs: number;
  lastUserInteractionAt: number;
  recentStates: PetFSMState[];
  energy: number; // 0..100
  happiness: number; // 0..100
}

export type PetFSMEvent =
  | { type: 'TICK'; now: number }
  | { type: 'SCHEDULE_STATE'; next: PetFSMState; durationMs: number; now: number }
  | { type: 'CLICK'; now: number }
  | { type: 'RAPID_CLICK'; now: number }
  | { type: 'HOVER_NEAR'; now: number }
  | { type: 'CURSOR_MOVING'; now: number }
  | { type: 'DRAG_START'; now: number }
  | { type: 'DRAG_END'; now: number }
  | { type: 'WORK_START'; now: number }
  | { type: 'BREAK_START'; now: number }
  | { type: 'GIVE_TREAT'; now: number }
  | { type: 'PLAY_BALL'; now: number }
  | { type: 'DANCE_TRIGGER'; now: number }
  | { type: 'WAKE_UP'; now: number };

const INACTIVITY_SLEEP_MS = 120_000;

export function createInitialFSM(now: number = Date.now()): PetFSMContext {
  return {
    state: 'IDLE',
    previousState: 'IDLE',
    enteredAt: now,
    durationMs: 6000,
    lastUserInteractionAt: now,
    recentStates: ['IDLE'],
    energy: 88,
    happiness: 84,
  };
}

function transitionTo(
  ctx: PetFSMContext,
  next: PetFSMState,
  durationMs: number,
  now: number,
  interaction: boolean = false
): PetFSMContext {
  const recent = [...ctx.recentStates, next].slice(-6);
  const energyDelta =
    next === 'SLEEPING' || next === 'RESTING'
      ? 6
      : next === 'RUNNING' || next === 'DANCING' || next === 'JUMPING'
        ? -4
        : 0;
  const happinessDelta =
    next === 'HAPPY' || next === 'PLAYING' || next === 'DANCING' ? 5 : 0;

  return {
    state: next,
    previousState: ctx.state,
    enteredAt: now,
    durationMs,
    lastUserInteractionAt: interaction ? now : ctx.lastUserInteractionAt,
    recentStates: recent,
    energy: Math.max(10, Math.min(100, ctx.energy + energyDelta)),
    happiness: Math.max(15, Math.min(100, ctx.happiness + happinessDelta)),
  };
}

export function stepFSM(ctx: PetFSMContext, event: PetFSMEvent): PetFSMContext {
  switch (event.type) {
    case 'CLICK':
      if (ctx.state === 'SLEEPING') {
        return transitionTo(ctx, 'WAKING', 1400, event.now, true);
      }
      return transitionTo(ctx, 'HAPPY', 2200, event.now, true);

    case 'RAPID_CLICK':
      return transitionTo(ctx, 'DANCING', 3600, event.now, true);

    case 'HOVER_NEAR':
      if (ctx.state === 'SLEEPING' || ctx.state === 'PLAYING' || ctx.state === 'DANCING') {
        return ctx;
      }
      return transitionTo(ctx, 'CURIOUS', 2400, event.now, true);

    case 'CURSOR_MOVING':
      if (ctx.state === 'IDLE' || ctx.state === 'RESTING' || ctx.state === 'LOOKING_AROUND') {
        return transitionTo(ctx, 'WATCHING_CURSOR', 3000, event.now, false);
      }
      return ctx;

    case 'DRAG_START':
      return transitionTo(ctx, 'SURPRISED', 1200, event.now, true);

    case 'DRAG_END':
      return transitionTo(ctx, 'IDLE', 3500, event.now, true);

    case 'WORK_START':
      return transitionTo(ctx, 'RESTING', 5000, event.now, true);

    case 'BREAK_START':
      return transitionTo(ctx, 'ATTENTION_SEEKING', 4500, event.now, true);

    case 'GIVE_TREAT':
      return transitionTo(ctx, 'HAPPY', 3000, event.now, true);

    case 'PLAY_BALL':
      return transitionTo(ctx, 'PLAYING', 5000, event.now, true);

    case 'DANCE_TRIGGER':
      return transitionTo(ctx, 'DANCING', 4500, event.now, true);

    case 'WAKE_UP':
      return transitionTo(ctx, 'WAKING', 1600, event.now, true);

    case 'SCHEDULE_STATE':
      return transitionTo(ctx, event.next, event.durationMs, event.now, false);

    case 'TICK': {
      const elapsed = event.now - ctx.enteredAt;
      if (ctx.state === 'WAKING' && elapsed >= ctx.durationMs) {
        return transitionTo(ctx, 'IDLE', 4000, event.now, false);
      }
      if (
        ctx.state !== 'SLEEPING' &&
        event.now - ctx.lastUserInteractionAt >= INACTIVITY_SLEEP_MS &&
        elapsed >= ctx.durationMs
      ) {
        return transitionTo(ctx, 'SLEEPING', 25000, event.now, false);
      }
      if (elapsed >= ctx.durationMs) {
        return transitionTo(ctx, 'IDLE', 3500, event.now, false);
      }
      return ctx;
    }
  }
}

export function isFSMStateExpired(ctx: PetFSMContext, now: number): boolean {
  return now - ctx.enteredAt >= ctx.durationMs;
}
