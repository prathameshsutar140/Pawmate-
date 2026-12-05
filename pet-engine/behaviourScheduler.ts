import type { PetFSMState, PetPersonality } from '../types/pawmate';
import type { PetFSMContext } from './stateMachine';

export interface ScheduledBehaviour {
  state: PetFSMState;
  durationMs: number;
  caption: string;
}

const PERSONALITY_WEIGHTS: Record<
  PetPersonality,
  Array<{ state: PetFSMState; weight: number; minMs: number; maxMs: number; caption: string }>
> = {
  calm: [
    { state: 'IDLE', weight: 30, minMs: 5000, maxMs: 9000, caption: 'Sitting peacefully' },
    { state: 'RESTING', weight: 28, minMs: 6000, maxMs: 11000, caption: 'Resting paws quietly' },
    { state: 'SLEEPING', weight: 22, minMs: 12000, maxMs: 22000, caption: 'Taking a cozy nap' },
    { state: 'LOOKING_AROUND', weight: 12, minMs: 3200, maxMs: 5000, caption: 'Glancing around the desk' },
    { state: 'WALKING', weight: 6, minMs: 2800, maxMs: 4500, caption: 'Taking a slow stroll' },
    { state: 'HAPPY', weight: 2, minMs: 2000, maxMs: 3000, caption: 'Contented sigh' },
  ],
  playful: [
    { state: 'WALKING', weight: 24, minMs: 3200, maxMs: 6000, caption: 'Trotting across the screen' },
    { state: 'PLAYING', weight: 22, minMs: 3500, maxMs: 6000, caption: 'Chasing an imaginary butterfly' },
    { state: 'JUMPING', weight: 18, minMs: 1800, maxMs: 3200, caption: 'Doing happy hops' },
    { state: 'DANCING', weight: 14, minMs: 3200, maxMs: 5200, caption: 'Busting a little dance move' },
    { state: 'LOOKING_AROUND', weight: 10, minMs: 2500, maxMs: 4200, caption: 'Spotting something shiny' },
    { state: 'IDLE', weight: 12, minMs: 3000, maxMs: 5000, caption: 'Catching breath' },
  ],
  energetic: [
    { state: 'RUNNING', weight: 26, minMs: 2800, maxMs: 5000, caption: 'Zooming along the taskbar' },
    { state: 'JUMPING', weight: 22, minMs: 1800, maxMs: 3000, caption: 'Bouncing with energy' },
    { state: 'DANCING', weight: 20, minMs: 3200, maxMs: 5500, caption: 'Grooving happily' },
    { state: 'PLAYING', weight: 18, minMs: 3200, maxMs: 5200, caption: 'Doing playful tricks' },
    { state: 'WALKING', weight: 10, minMs: 2600, maxMs: 4200, caption: 'Patrolling the desktop' },
    { state: 'HAPPY', weight: 4, minMs: 2000, maxMs: 3200, caption: 'Cheering you on' },
  ],
  shy: [
    { state: 'IDLE', weight: 28, minMs: 4500, maxMs: 8000, caption: 'Peeking quietly' },
    { state: 'LOOKING_AROUND', weight: 24, minMs: 3000, maxMs: 5500, caption: 'Checking surroundings carefully' },
    { state: 'RESTING', weight: 22, minMs: 5000, maxMs: 9000, caption: 'Tucking paws in' },
    { state: 'CURIOUS', weight: 12, minMs: 2600, maxMs: 4000, caption: 'Tilting head shyly' },
    { state: 'SLEEPING', weight: 10, minMs: 9000, maxMs: 16000, caption: 'Curled up for a nap' },
    { state: 'WALKING', weight: 4, minMs: 2400, maxMs: 3800, caption: 'Tiptoeing gently' },
  ],
  friendly: [
    { state: 'ATTENTION_SEEKING', weight: 22, minMs: 3000, maxMs: 5000, caption: 'Waving hello for attention' },
    { state: 'WATCHING_CURSOR', weight: 20, minMs: 3200, maxMs: 5500, caption: 'Following your work closely' },
    { state: 'HAPPY', weight: 18, minMs: 2400, maxMs: 3800, caption: 'Smiling warmly beside the taskbar' },
    { state: 'WALKING', weight: 18, minMs: 3000, maxMs: 5200, caption: 'Wandering over to say hi' },
    { state: 'PLAYING', weight: 12, minMs: 3000, maxMs: 4800, caption: 'Playing cheerfully' },
    { state: 'IDLE', weight: 10, minMs: 3500, maxMs: 6000, caption: 'Keeping you company' },
  ],
};

export function pickNextBehaviour(
  personality: PetPersonality,
  ctx: PetFSMContext,
  randomFn: () => number = Math.random
): ScheduledBehaviour {
  const pool = PERSONALITY_WEIGHTS[personality];
  const lastTwo = ctx.recentStates.slice(-2);

  // Filter out the exact last state (and avoid repeating recent non-idle activities)
  const filtered = pool.filter(
    (entry) => entry.state !== ctx.state && !lastTwo.includes(entry.state)
  );
  const candidates = filtered.length > 0 ? filtered : pool.filter((e) => e.state !== ctx.state);
  const finalPool = candidates.length > 0 ? candidates : pool;

  const totalWeight = finalPool.reduce((sum, item) => sum + item.weight, 0);
  let roll = randomFn() * totalWeight;

  for (const item of finalPool) {
    roll -= item.weight;
    if (roll <= 0) {
      const durationMs = Math.round(
        item.minMs + randomFn() * (item.maxMs - item.minMs)
      );
      return {
        state: item.state,
        durationMs,
        caption: item.caption,
      };
    }
  }

  const fallback = finalPool[0];
  return {
    state: fallback.state,
    durationMs: fallback.minMs,
    caption: fallback.caption,
  };
}
