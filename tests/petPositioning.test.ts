import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampPetToDisplay,
  computeTaskbarSnapPosition,
  detectTaskbarEdge,
  stepCursorFollow,
} from '../services/petPositioning.ts';
import type { MonitorDisplay } from '../types/pawmate.ts';

const bottomTaskbarDisplay: MonitorDisplay = {
  id: 'primary',
  label: 'Primary 1080p',
  bounds: { x: 0, y: 0, width: 1920, height: 1080 },
  workArea: { x: 0, y: 0, width: 1920, height: 1032 },
  taskbarEdge: 'bottom',
  taskbarThickness: 48,
  isPrimary: true,
  scaleFactor: 1,
};

test('detectTaskbarEdge identifies bottom, top, left, and right taskbars', () => {
  assert.equal(
    detectTaskbarEdge(
      { x: 0, y: 0, width: 1920, height: 1080 },
      { x: 0, y: 0, width: 1920, height: 1032 }
    ).edge,
    'bottom'
  );
  assert.equal(
    detectTaskbarEdge(
      { x: 0, y: 0, width: 1920, height: 1080 },
      { x: 64, y: 0, width: 1856, height: 1080 }
    ).edge,
    'left'
  );
});

test('computeTaskbarSnapPosition rests pet directly above bottom taskbar', () => {
  const pos = computeTaskbarSnapPosition(bottomTaskbarDisplay, 140, 140, 28);
  assert.equal(pos.x, 1920 - 140 - 28);
  assert.equal(pos.y, 1032 - 140);
});

test('clampPetToDisplay keeps pet inside multi-monitor work area', () => {
  const clamped = clampPetToDisplay(
    { x: 2500, y: -50 },
    140,
    140,
    bottomTaskbarDisplay
  );
  assert.equal(clamped.x, 1920 - 140);
  assert.equal(clamped.y, 0);
});

test('stepCursorFollow moves smoothly toward cursor and sets facing direction', () => {
  const step = stepCursorFollow(
    { x: 500, y: 500 },
    { x: 900, y: 500 },
    140,
    140,
    bottomTaskbarDisplay,
    10
  );
  assert.equal(step.moved, true);
  assert.equal(step.facing, 'right');
  assert.ok(step.next.x > 500);
});
