'use client';

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export type PawSoundEffect =
  | 'footstep'
  | 'happy'
  | 'sleep'
  | 'playful'
  | 'notification';

export function playPawSound(
  effect: PawSoundEffect,
  enabled: boolean,
  volume: number
): void {
  if (!enabled || volume <= 0.01) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const gainLevel = Math.min(0.3, Math.max(0.01, volume * 0.22));

  const playTone = (
    freqStart: number,
    freqEnd: number,
    duration: number,
    delay: number = 0,
    type: OscillatorType = 'sine',
    volScale: number = 1
  ) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now + delay);
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(40, freqEnd),
      now + delay + duration
    );

    gain.gain.setValueAtTime(0.0001, now + delay);
    gain.gain.linearRampToValueAtTime(gainLevel * volScale, now + delay + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + delay);
    osc.stop(now + delay + duration + 0.02);
  };

  switch (effect) {
    case 'footstep':
      playTone(170, 95, 0.055, 0, 'triangle', 0.35);
      break;
    case 'happy':
      playTone(523.25, 659.25, 0.11, 0, 'sine', 0.8);
      playTone(659.25, 783.99, 0.14, 0.09, 'sine', 0.8);
      break;
    case 'sleep':
      playTone(260, 210, 0.35, 0, 'sine', 0.35);
      break;
    case 'playful':
      playTone(392, 587.33, 0.09, 0, 'triangle', 0.75);
      playTone(587.33, 783.99, 0.12, 0.08, 'triangle', 0.7);
      break;
    case 'notification':
      playTone(587.33, 587.33, 0.18, 0, 'sine', 0.7);
      playTone(880, 880, 0.24, 0.14, 'sine', 0.65);
      break;
  }
}
