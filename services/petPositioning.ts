import type {
  MonitorDisplay,
  PetCoordinates,
  ScreenRect,
  TaskbarEdge,
} from '../types/pawmate';

export function detectTaskbarEdge(
  bounds: ScreenRect,
  workArea: ScreenRect
): { edge: TaskbarEdge; thickness: number } {
  const topDiff = Math.max(0, workArea.y - bounds.y);
  const leftDiff = Math.max(0, workArea.x - bounds.x);
  const rightDiff = Math.max(
    0,
    bounds.x + bounds.width - (workArea.x + workArea.width)
  );
  const bottomDiff = Math.max(
    0,
    bounds.y + bounds.height - (workArea.y + workArea.height)
  );

  const candidates: Array<{ edge: TaskbarEdge; thickness: number }> = [
    { edge: 'bottom', thickness: bottomDiff },
    { edge: 'top', thickness: topDiff },
    { edge: 'left', thickness: leftDiff },
    { edge: 'right', thickness: rightDiff },
  ];

  candidates.sort((a, b) => b.thickness - a.thickness);
  return candidates[0].thickness > 0
    ? candidates[0]
    : { edge: 'bottom', thickness: 48 };
}

export function computeTaskbarSnapPosition(
  display: MonitorDisplay,
  petWidth: number,
  petHeight: number,
  margin: number = 28
): PetCoordinates {
  const { workArea, taskbarEdge } = display;

  switch (taskbarEdge) {
    case 'top':
      return {
        x: Math.round(workArea.x + workArea.width - petWidth - margin),
        y: Math.round(workArea.y + 4),
      };
    case 'left':
      return {
        x: Math.round(workArea.x + 6),
        y: Math.round(workArea.y + workArea.height - petHeight - margin),
      };
    case 'right':
      return {
        x: Math.round(workArea.x + workArea.width - petWidth - 6),
        y: Math.round(workArea.y + workArea.height - petHeight - margin),
      };
    case 'bottom':
    default:
      return {
        x: Math.round(workArea.x + workArea.width - petWidth - margin),
        y: Math.round(workArea.y + workArea.height - petHeight),
      };
  }
}

export function clampPetToDisplay(
  coords: PetCoordinates,
  petWidth: number,
  petHeight: number,
  display: MonitorDisplay
): PetCoordinates {
  const { workArea } = display;
  const minX = workArea.x;
  const minY = workArea.y;
  const maxX = Math.max(minX, workArea.x + workArea.width - petWidth);
  const maxY = Math.max(minY, workArea.y + workArea.height - petHeight);

  return {
    x: Math.round(Math.min(maxX, Math.max(minX, coords.x))),
    y: Math.round(Math.min(maxY, Math.max(minY, coords.y))),
  };
}

export function stepCursorFollow(
  current: PetCoordinates,
  cursor: PetCoordinates,
  petWidth: number,
  petHeight: number,
  display: MonitorDisplay,
  maxStepPx: number = 6
): { next: PetCoordinates; moved: boolean; facing: 'left' | 'right' } {
  // Keep a polite 72px horizontal offset so the pet walks beside the pointer rather than blocking clicks
  const offsetX = cursor.x > current.x + petWidth / 2 ? -72 : 72;
  const target = clampPetToDisplay(
    {
      x: cursor.x + offsetX - petWidth / 2,
      y: cursor.y - petHeight + 16,
    },
    petWidth,
    petHeight,
    display
  );

  const dx = target.x - current.x;
  const dy = target.y - current.y;
  const distance = Math.hypot(dx, dy);

  if (distance < 6) {
    return {
      next: current,
      moved: false,
      facing: cursor.x < current.x + petWidth / 2 ? 'left' : 'right',
    };
  }

  const ratio = Math.min(1, maxStepPx / distance);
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
    moved: true,
    facing: dx < -0.5 ? 'left' : 'right',
  };
}
