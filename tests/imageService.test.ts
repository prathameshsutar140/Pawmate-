import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MAX_PET_IMAGE_BYTES,
  validatePetImageFile,
} from '../services/imageService.ts';

test('validatePetImageFile accepts valid PNG, JPG, JPEG, WEBP files under 8MB', () => {
  assert.equal(
    validatePetImageFile({ name: 'snowball.png', type: 'image/png', size: 1024 * 450 }).valid,
    true
  );
  assert.equal(
    validatePetImageFile({ name: 'sunny.JPG', type: 'image/jpeg', size: 1024 * 1200 }).valid,
    true
  );
  assert.equal(
    validatePetImageFile({ name: 'pet.webp', type: 'image/webp', size: 50000 }).valid,
    true
  );
});

test('validatePetImageFile rejects oversized, empty, or unsafe file formats', () => {
  const tooBig = validatePetImageFile({
    name: 'huge.png',
    type: 'image/png',
    size: MAX_PET_IMAGE_BYTES + 1,
  });
  assert.equal(tooBig.valid, false);

  const empty = validatePetImageFile({
    name: 'empty.jpg',
    type: 'image/jpeg',
    size: 0,
  });
  assert.equal(empty.valid, false);

  const unsafeSvg = validatePetImageFile({
    name: 'payload.svg',
    type: 'image/svg+xml',
    size: 1024,
  });
  assert.equal(unsafeSvg.valid, false);

  const exe = validatePetImageFile({
    name: 'malware.exe',
    type: 'application/octet-stream',
    size: 4096,
  });
  assert.equal(exe.valid, false);
});
