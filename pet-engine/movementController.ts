import {
  clampPetToDisplay,
  computeTaskbarSnapPosition,
} from '../services/petPositioning.ts';
import type {
  MonitorDisplay,
  PetCoordinates,
  PetFSMState,
  PetPositionMode,
} from '../types/pawmate';

export function getModeAnchorBounds(
  display: MonitorDisplay,
  mode: PetPositionMode,
  petWidth: number,
  petHeight: number
): { minX: number; maxX: number; minY: number; maxY: number } {
  const { workArea } = display;
  const maxX = Math.max(workArea.x, workArea.x + workArea.width - petWidth);
  const maxY = Math.max(workArea.y, workArea.y + workArea.height - petHeight);

  switch (mode) {
    case 'taskbar': {
      const snapped = computeTaskbarSnapPosition(display, petWidth, petHeight, 24);
      return {
        minX: workArea.x + 24,
        maxX,
        minY: snapped.y,
        maxY: snapped.y,
      };
    }
    case 'desktop':
      return {
        minX: workArea.x + 24,
        maxX: Math.max(workArea.x + 24, maxX - 24),
        minY: Math.max(workArea.y, maxY - 110),
        maxY,
      };
    case 'floating':
      return {
        minX: workArea.x + 16,
        maxX: Math.max(workArea.x + 16, maxX - 16),
        minY: workArea.y + 48,
        maxY: Math.max(workArea.y + 48, maxY - 16),
      };
    case 'fixed':
    default:
      return { minX: workArea.x, maxX, minY: workArea.y, maxY };
  }
}

export function pickAutonomousTarget(
  current: PetCoordinates,
  display: MonitorDisplay,
  mode: PetPositionMode,
  petWidth: number,
  petHeight: number,
  randomFn: () => number = Math.random
): PetCoordinates {
  if (mode === 'fixed') return current;

  const bounds = getModeAnchorBounds(display, mode, petWidth, petHeight);
  const spanX = Math.max(40, bounds.maxX - bounds.minX);
  const spanY = Math.max(0, bounds.maxY - bounds.minY);

  const deltaX = (randomFn() - 0.5) * Math.min(360, spanX);
  const nextX = Math.min(bounds.maxX, Math.max(bounds.minX, current.x + deltaX));
  const nextY =
    spanY > 4
      ? bounds.minY + randomFn() * spanY
      : bounds.minY;

  return clampPetToDisplay(
    { x: Math.round(nextX), y: Math.round(nextY) },
    petWidth,
    petHeight,
    display
  );
}

export function stepMovementTowardTarget(
  current: PetCoordinates,
  target: PetCoordinates,
  fsmState: PetFSMState,
  speedMultiplier: number,
  display: MonitorDisplay,
  petWidth: number,
  petHeight: number
): { next: PetCoordinates; arrived: boolean; facing: 'left' | 'right' } {
  const isMovingState =
    fsmState === 'WALKING' || fsmState === 'RUNNING' || fsmState === 'PLAYING';
  if (!isMovingState) {
    return {
      next: current,
      arrived: true,
      facing: target.x < current.x ? 'left' : 'right',
    };
  }

  const dx = target.x - current.x;
  const dy = target.y - current.y;
  const dist = Math.hypot(dx, dy);

  if (dist < 4) {
    return {
      next: target,
      arrived: true,
      facing: dx < 0 ? 'left' : 'right',
    };
  }

  const baseSpeed = fsmState === 'RUNNING' ? 5.6 : fsmState === 'PLAYING' ? 4.2 : 2.5;
  const stepPx = Math.max(1, baseSpeed * speedMultiplier);
  const ratio = Math.min(1, stepPx / dist);

  const next = clampPetToDisplay(
    {
      x: current.x + dx * ratio,
      y: current.y + dy * ratio,
    },
    petWidth,
    petHeight,
    display
  );

  return {
    next,
    arrived: false,
    facing: dx < -0.5 ? 'left' : 'right',
  };
}
