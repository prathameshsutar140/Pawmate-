import type { PetAnimationState } from '../types/pawmate';
import { getAnimationMetadata } from './animationRegistry.ts';

export interface SpriteFrameMetrics {
  frameIndex: number;
  frameCount: number;
  progress: number; // 0..1
  bobY: number;
  tiltDeg: number;
  scaleX: number;
  scaleY: number;
  pawPhase: number;
}

export function computeRigFrameMetrics(
  animation: PetAnimationState,
  elapsedMs: number,
  speedMultiplier: number = 1
): SpriteFrameMetrics {
  const meta = getAnimationMetadata(animation);
  const fps = Math.max(2, meta.fps * speedMultiplier);
  const frameDurationMs = 1000 / fps;
  const rawFrame = Math.floor(elapsedMs / frameDurationMs);
  const frameIndex = meta.loop
    ? rawFrame % meta.frameCount
    : Math.min(meta.frameCount - 1, rawFrame);
  const progress = frameIndex / Math.max(1, meta.frameCount - 1);
  const phase = (elapsedMs / 1000) * speedMultiplier * Math.PI * 2;

  switch (animation) {
    case 'jumping': {
      const arc = Math.abs(Math.sin(phase * 1.4));
      return {
        frameIndex,
        frameCount: meta.frameCount,
        progress,
        bobY: -arc * 16,
        tiltDeg: Math.sin(phase * 1.4) * 4,
        scaleX: arc > 0.2 ? 0.96 : 1.06,
        scaleY: arc > 0.2 ? 1.06 : 0.93,
        pawPhase: phase * 2,
      };
    }
    case 'dancing':
      return {
        frameIndex,
        frameCount: meta.frameCount,
        progress,
        bobY: -Math.abs(Math.sin(phase * 1.8)) * 8,
        tiltDeg: Math.sin(phase * 0.9) * 11,
        scaleX: 1 + Math.sin(phase * 1.8) * 0.04,
        scaleY: 1 - Math.sin(phase * 1.8) * 0.04,
        pawPhase: phase * 2.2,
      };
    case 'running':
      return {
        frameIndex,
        frameCount: meta.frameCount,
        progress,
        bobY: -Math.abs(Math.sin(phase * 2.5)) * 6,
        tiltDeg: 5 + Math.sin(phase * 2.5) * 3,
        scaleX: 1.03,
        scaleY: 0.97,
        pawPhase: phase * 3.2,
      };
    case 'walking':
    case 'walking_left':
    case 'walking_right':
      return {
        frameIndex,
        frameCount: meta.frameCount,
        progress,
        bobY: -Math.abs(Math.sin(phase * 1.6)) * 4,
        tiltDeg: Math.sin(phase * 1.6) * 2.5,
        scaleX: 1,
        scaleY: 1,
        pawPhase: phase * 2.0,
      };
    case 'playing':
      return {
        frameIndex,
        frameCount: meta.frameCount,
        progress,
        bobY: -Math.abs(Math.sin(phase * 1.9)) * 10,
        tiltDeg: Math.sin(phase * 1.2) * 8,
        scaleX: 1.02,
        scaleY: 0.98,
        pawPhase: phase * 2.6,
      };
    case 'begging':
      return {
        frameIndex,
        frameCount: meta.frameCount,
        progress,
        bobY: -Math.abs(Math.sin(phase * 1.3)) * 5,
        tiltDeg: Math.sin(phase * 0.8) * 6,
        scaleX: 0.98,
        scaleY: 1.03,
        pawPhase: phase * 2.4,
      };
    case 'sleeping':
      return {
        frameIndex,
        frameCount: meta.frameCount,
        progress,
        bobY: 3 + Math.sin(phase * 0.4) * 1.2,
        tiltDeg: 0,
        scaleX: 1.04 + Math.sin(phase * 0.4) * 0.02,
        scaleY: 0.92 - Math.sin(phase * 0.4) * 0.02,
        pawPhase: 0,
      };
    case 'looking_around':
      return {
        frameIndex,
        frameCount: meta.frameCount,
        progress,
        bobY: -1,
        tiltDeg: Math.sin(phase * 0.65) * 9,
        scaleX: 1,
        scaleY: 1,
        pawPhase: 0,
      };
    default:
      return {
        frameIndex,
        frameCount: meta.frameCount,
        progress,
        bobY: Math.sin(phase * 0.7) * 1.8,
        tiltDeg: 0,
        scaleX: 1,
        scaleY: 1 + Math.sin(phase * 0.7) * 0.02,
        pawPhase: phase,
      };
  }
}
