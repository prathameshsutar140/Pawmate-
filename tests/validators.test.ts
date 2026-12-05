import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validateCoordinates,
  validateCustomPetProfile,
  validatePetPhotoAnalyzePayload,
  validateSession,
  validateSettingsPatch,
  validateTimerState,
} from '../electron/ipc/validators.ts';

test('validateSettingsPatch clamps duration/speed boundaries and rejects invalid enums', () => {
  const valid = validateSettingsPatch({
    workMinutes: 999,
    breakMinutes: 0,
    petName: '  Pip  ',
    petSpecies: 'dragon',
    petStyle: 'fantasy',
    petPersonality: 'energetic',
    positionMode: 'taskbar',
    cursorSensitivity: 'high',
    petSpeed: 5.0,
    soundVolume: -1,
  });
  assert.equal(valid.workMinutes, 180);
  assert.equal(valid.breakMinutes, 1);
  assert.equal(valid.petName, 'Pip');
  assert.equal(valid.petSpecies, 'dragon');
  assert.equal(valid.petStyle, 'fantasy');
  assert.equal(valid.petPersonality, 'energetic');
  assert.equal(valid.petSpeed, 2);
  assert.equal(valid.soundVolume, 0);

  assert.throws(() => validateSettingsPatch({ petSpecies: 'unicorn' }));
  assert.throws(() => validateSettingsPatch({ autoStartSessions: 'yes' }));
  assert.throws(() => validateSettingsPatch({ positionMode: 'orbit' }));
});

test('validateCustomPetProfile & validatePetPhotoAnalyzePayload enforce safe formats', () => {
  const pet = validateCustomPetProfile({
    id: 'pet_123',
    name: 'Sunny',
    species: 'puppy',
    style: 'soft_3d',
    personality: 'friendly',
    palette: 'classic',
    accessory: 'collar',
    earType: 'pointed',
    cutoutDataUrl: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
    rigColors: {
      coatPrimary: '#E8A55C',
      coatSecondary: '#B76E28',
      belly: '#FFF9F2',
      earInner: '#F7C2B0',
      nose: '#292524',
      cheek: '#FCA5A5',
    },
  });
  assert.equal(pet.name, 'Sunny');
  assert.equal(pet.species, 'puppy');

  assert.throws(() =>
    validateCustomPetProfile({
      id: 'bad',
      name: 'Bad',
      species: 'cat',
      style: 'soft_3d',
      personality: 'calm',
      palette: 'classic',
      accessory: 'none',
      earType: 'pointed',
      cutoutDataUrl: 'javascript:alert(1)',
    })
  );

  assert.throws(() =>
    validatePetPhotoAnalyzePayload({
      imageDataUrl: 'https://example.com/external.png',
      petName: 'Test',
    })
  );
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
