import type { CursorSensitivity, PetCoordinates } from '../types/pawmate';

export interface CursorGazeResult {
  eyeOffsetX: number; // -3..3 px
  eyeOffsetY: number; // -2..2 px
  headTiltDeg: number; // -8..8 deg
  facing: 'left' | 'right';
  isNearPet: boolean;
  distancePx: number;
}

const SENSITIVITY_RADIUS: Record<CursorSensitivity, number> = {
  low: 110,
  medium: 185,
  high: 280,
};

export function computeCursorGaze(
  petCenter: PetCoordinates,
  cursor: PetCoordinates,
  sensitivity: CursorSensitivity = 'medium'
): CursorGazeResult {
  const dx = cursor.x - petCenter.x;
  const dy = cursor.y - petCenter.y;
  const distancePx = Math.hypot(dx, dy);
  const nearRadius = SENSITIVITY_RADIUS[sensitivity];
  const isNearPet = distancePx <= nearRadius;

  if (distancePx < 1) {
    return {
      eyeOffsetX: 0,
      eyeOffsetY: 0,
      headTiltDeg: 0,
      facing: 'right',
      isNearPet: true,
      distancePx: 0,
    };
  }

  const nx = dx / distancePx;
  const ny = dy / distancePx;
  const intensity = Math.min(1, distancePx / 260);

  return {
    eyeOffsetX: Number((nx * 2.8 * intensity).toFixed(2)),
    eyeOffsetY: Number((ny * 2.0 * intensity).toFixed(2)),
    headTiltDeg: Number((nx * 6.5 * intensity).toFixed(2)),
    facing: dx < -8 ? 'left' : 'right',
    isNearPet,
    distancePx: Math.round(distancePx),
  };
}

export class ClickBurstDetector {
  private timestamps: number[] = [];

  registerClick(now: number = Date.now()): 'single' | 'double' | 'rapid' {
    this.timestamps = this.timestamps.filter((t) => now - t <= 950);
    this.timestamps.push(now);

    if (this.timestamps.length >= 3) {
      return 'rapid';
    }
    if (this.timestamps.length === 2 && now - this.timestamps[0] <= 340) {
      return 'double';
    }
    return 'single';
  }
}
