import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validateCoordinates,
  validateSession,
  validateSettingsPatch,
  validateTimerState,
} from '../electron/ipc/validators.ts';

test('validateSettingsPatch clamps duration boundaries and rejects invalid enums', () => {
  const valid = validateSettingsPatch({
    workMinutes: 999,
    breakMinutes: 0,
    petName: '  Pip  ',
    petSpecies: 'panda',
  });
  assert.equal(valid.workMinutes, 180);
  assert.equal(valid.breakMinutes, 1);
  assert.equal(valid.petName, 'Pip');
  assert.equal(valid.petSpecies, 'panda');

  assert.throws(() => validateSettingsPatch({ petSpecies: 'dragon' }));
  assert.throws(() => validateSettingsPatch({ autoStartSessions: 'yes' }));
});

test('validateCoordinates rejects non-finite numbers', () => {
  assert.deepEqual(validateCoordinates({ x: 100.4, y: 200.6 }), {
    x: 100,
    y: 201,
  });
  assert.throws(() => validateCoordinates({ x: Infinity, y: 10 }));
});

test('validateTimerState and validateSession enforce schema invariants', () => {
  const timer = validateTimerState({
    phase: 'work',
    status: 'running',
    remainingSeconds: 3000,
    totalSeconds: 3000,
    sessionStartedAt: null,
    lastUpdatedAt: Date.now(),
    completedCyclesToday: 0,
    snoozeCount: 0,
    activeBreakActivity: 'stretch',
  });
  assert.equal(timer.phase, 'work');

  assert.throws(() =>
    validateSession({
      id: '',
      phase: 'work',
      plannedMinutes: 50,
      actualSeconds: 100,
      status: 'completed',
      startedAt: 'a',
      endedAt: 'b',
    })
  );
});
