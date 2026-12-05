import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveAnimationFromFSM } from '../pet-engine/animationController.ts';
import { pickNextBehaviour } from '../pet-engine/behaviourScheduler.ts';
import { ClickBurstDetector, computeCursorGaze } from '../pet-engine/cursorTracker.ts';
import {
  pickAutonomousTarget,
  stepMovementTowardTarget,
} from '../pet-engine/movementController.ts';
import {
  createInitialFSM,
  isFSMStateExpired,
  stepFSM,
} from '../pet-engine/stateMachine.ts';
import type { MonitorDisplay } from '../types/pawmate.ts';

const DISPLAY: MonitorDisplay = {
  id: 'primary',
  label: 'Primary',
  bounds: { x: 0, y: 0, width: 1920, height: 1080 },
  workArea: { x: 0, y: 0, width: 1920, height: 1032 },
  taskbarEdge: 'bottom',
  taskbarThickness: 48,
  isPrimary: true,
  scaleFactor: 1,
};

test('FSM handles click wake-up, rapid click dance, break attention, and inactivity sleep', () => {
  let ctx = createInitialFSM(1000);
  assert.equal(ctx.state, 'IDLE');

  // Rapid clicks trigger DANCING
  ctx = stepFSM(ctx, { type: 'RAPID_CLICK', now: 2000 });
  assert.equal(ctx.state, 'DANCING');

  // Break start prompts ATTENTION_SEEKING
  ctx = stepFSM(ctx, { type: 'BREAK_START', now: 3000 });
  assert.equal(ctx.state, 'ATTENTION_SEEKING');

  // After >120s without interaction and expired state duration, TICK enters SLEEPING
  ctx = stepFSM(ctx, { type: 'TICK', now: 130_000 });
  assert.equal(ctx.state, 'SLEEPING');

  // Clicking sleeping pet wakes it up gracefully
  ctx = stepFSM(ctx, { type: 'CLICK', now: 135_000 });
  assert.equal(ctx.state, 'WAKING');
  assert.equal(isFSMStateExpired(ctx, 137_000), true);
});

test('behaviourScheduler avoids repeating the immediate previous state', () => {
  let ctx = createInitialFSM(1000);
  ctx = stepFSM(ctx, { type: 'SCHEDULE_STATE', next: 'WALKING', durationMs: 4000, now: 2000 });

  for (let i = 0; i < 15; i++) {
    const picked = pickNextBehaviour('playful', ctx, () => (i % 7) / 7);
    assert.notEqual(picked.state, ctx.state);
    assert.ok(picked.durationMs >= 1500);
  }
});

test('cursorTracker computes directional gaze, tilt, and rapid click bursts', () => {
  const rightGaze = computeCursorGaze({ x: 500, y: 500 }, { x: 700, y: 500 }, 'medium');
  assert.equal(rightGaze.facing, 'right');
  assert.ok(rightGaze.eyeOffsetX > 0);
  assert.ok(rightGaze.headTiltDeg > 0);

  const leftGaze = computeCursorGaze({ x: 500, y: 500 }, { x: 420, y: 460 }, 'high');
  assert.equal(leftGaze.facing, 'left');
  assert.equal(leftGaze.isNearPet, true);
  assert.ok(leftGaze.eyeOffsetX < 0);
  assert.ok(leftGaze.eyeOffsetY < 0);

  const detector = new ClickBurstDetector();
  assert.equal(detector.registerClick(1000), 'single');
  assert.equal(detector.registerClick(1150), 'double');
  assert.equal(detector.registerClick(1300), 'rapid');
});

test('movementController keeps taskbar mode anchored and fixed mode stationary', () => {
  const fixedStart = { x: 600, y: 500 };
  const fixedTarget = pickAutonomousTarget(fixedStart, DISPLAY, 'fixed', 136, 136);
  assert.deepEqual(fixedTarget, fixedStart);

  const taskbarStart = { x: 900, y: 1032 - 136 };
  const taskbarTarget = pickAutonomousTarget(taskbarStart, DISPLAY, 'taskbar', 136, 136, () => 0.25);
  assert.equal(taskbarTarget.y, 1032 - 136);

  const moved = stepMovementTowardTarget(
    { x: 900, y: taskbarTarget.y },
    { x: 800, y: taskbarTarget.y },
    'WALKING',
    1,
    DISPLAY,
    136,
    136
  );
  assert.equal(moved.facing, 'left');
  assert.equal(moved.arrived, false);
  assert.ok(moved.next.x < 900);
});

test('animationController maps FSM states and focus phase accurately', () => {
  assert.equal(
    resolveAnimationFromFSM({
      fsmState: 'WALKING',
      facing: 'left',
      timerPhase: 'work',
      timerStatus: 'idle',
    }),
    'walking_left'
  );
  assert.equal(
    resolveAnimationFromFSM({
      fsmState: 'IDLE',
      facing: 'right',
      timerPhase: 'work',
      timerStatus: 'running',
    }),
    'working'
  );
  assert.equal(
    resolveAnimationFromFSM({
      fsmState: 'ATTENTION_SEEKING',
      facing: 'right',
      timerPhase: 'break',
      timerStatus: 'running',
    }),
    'begging'
  );
});
