import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createInitialTimerState,
  DEFAULT_SETTINGS,
  formatCountdown,
  pauseTimer,
  resetTimer,
  restoreTimerState,
  resumeTimer,
  skipCurrentPhase,
  snoozeBreak,
  startTimer,
  tickTimer,
} from '../services/timerEngine.ts';

test('default settings match exact 50m work, 15m break, automatic sessions enabled', () => {
  assert.equal(DEFAULT_SETTINGS.workMinutes, 50);
  assert.equal(DEFAULT_SETTINGS.breakMinutes, 15);
  assert.equal(DEFAULT_SETTINGS.autoStartSessions, true);
});

test('timer start, pause, resume, and reset transitions work accurately', () => {
  const t0 = 1_700_000_000_000;
  const initial = createInitialTimerState(DEFAULT_SETTINGS, t0);
  assert.equal(initial.phase, 'work');
  assert.equal(initial.remainingSeconds, 3000);
  assert.equal(formatCountdown(initial.remainingSeconds), '50:00');

  const running = startTimer(initial, t0);
  assert.equal(running.status, 'running');

  const after10s = tickTimer(running, DEFAULT_SETTINGS, t0 + 10_000);
  assert.equal(after10s.nextState.remainingSeconds, 2990);
  assert.equal(after10s.completedSession, null);

  const paused = pauseTimer(after10s.nextState, t0 + 10_000);
  assert.equal(paused.status, 'paused');

  const resumed = resumeTimer(paused, t0 + 15_000);
  assert.equal(resumed.status, 'running');

  const reset = resetTimer(resumed, DEFAULT_SETTINGS, t0 + 20_000);
  assert.equal(reset.status, 'idle');
  assert.equal(reset.remainingSeconds, 3000);
});

test('completing a work cycle logs session and auto-starts 15m break', () => {
  const t0 = 1_700_000_000_000;
  const running = startTimer(createInitialTimerState(DEFAULT_SETTINGS, t0), t0);
  const done = tickTimer(running, DEFAULT_SETTINGS, t0 + 3000 * 1000);

  assert.equal(done.transitionedTo, 'break');
  assert.ok(done.completedSession);
  assert.equal(done.completedSession.phase, 'work');
  assert.equal(done.completedSession.status, 'completed');
  assert.equal(done.completedSession.actualSeconds, 3000);

  assert.equal(done.nextState.phase, 'break');
  assert.equal(done.nextState.status, 'running');
  assert.equal(done.nextState.remainingSeconds, 900);
  assert.equal(done.nextState.completedCyclesToday, 1);
});

test('skip and snooze manage transitions and extra focus minutes cleanly', () => {
  const t0 = 1_700_000_000_000;
  const running = startTimer(createInitialTimerState(DEFAULT_SETTINGS, t0), t0);
  const ticked = tickTimer(running, DEFAULT_SETTINGS, t0 + 120_000).nextState;

  const skipped = skipCurrentPhase(ticked, DEFAULT_SETTINGS, t0 + 120_000);
  assert.equal(skipped.transitionedTo, 'break');
  assert.equal(skipped.completedSession?.status, 'skipped');
  assert.equal(skipped.completedSession?.actualSeconds, 120);

  const snoozed = snoozeBreak(skipped.nextState, 5, t0 + 125_000);
  assert.equal(snoozed.phase, 'work');
  assert.equal(snoozed.status, 'snoozed');
  assert.equal(snoozed.remainingSeconds, 300);
  assert.equal(snoozed.snoozeCount, 1);
});

test('restoreTimerState recovers elapsed runtime across app restart', () => {
  const t0 = 1_700_000_000_000;
  const running = startTimer(createInitialTimerState(DEFAULT_SETTINGS, t0), t0);
  const restored = restoreTimerState(running, DEFAULT_SETTINGS, t0 + 600_000);

  assert.equal(restored.phase, 'work');
  assert.equal(restored.status, 'running');
  assert.equal(restored.remainingSeconds, 2400);
});
