import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeMagneticOffset,
  FILM_STOCK_IDS,
  getNextFilmStock,
  resolveFilmStockSpec,
  scrollProgressToSmpte,
} from '../src/utils/cinemaExperience';

test('resolveFilmStockSpec and getNextFilmStock cycle through all 35mm film stocks cleanly', () => {
  assert.deepEqual(FILM_STOCK_IDS, ['vision3', 'noir', 'cinestill']);
  assert.equal(getNextFilmStock('vision3'), 'noir');
  assert.equal(getNextFilmStock('noir'), 'cinestill');
  assert.equal(getNextFilmStock('cinestill'), 'vision3');

  const vision = resolveFilmStockSpec('vision3');
  assert.equal(vision.shortCode, '500T');
  assert.equal(vision.stageFilter, 'none');

  const noir = resolveFilmStockSpec('noir');
  assert.equal(noir.shortCode, 'HP5');
  assert.match(noir.stageFilter, /grayscale\(1\)/);

  const cinestill = resolveFilmStockSpec('cinestill');
  assert.equal(cinestill.shortCode, '800T');
  assert.ok(cinestill.overlayOpacity > 0);
});

test('scrollProgressToSmpte converts scroll ratio to 24fps SMPTE timecodes and clamps boundaries', () => {
  assert.equal(scrollProgressToSmpte(0), '00:00:00:00');
  assert.equal(scrollProgressToSmpte(0.5), '00:02:06:00');
  assert.equal(scrollProgressToSmpte(1), '00:04:12:00');

  // Boundary clamping & non-finite safety
  assert.equal(scrollProgressToSmpte(-0.25), '00:00:00:00');
  assert.equal(scrollProgressToSmpte(1.8), '00:04:12:00');
  assert.equal(scrollProgressToSmpte(Number.NaN), '00:00:00:00');
});

test('computeMagneticOffset produces bounded pull and zeroes when disabled or centered', () => {
  const rect = { left: 100, top: 200, width: 200, height: 50 };

  assert.deepEqual(
    computeMagneticOffset({ pointerX: 200, pointerY: 225, rect, maxPullPx: 7 }),
    { x: 0, y: 0 },
  );

  // Far corner clamps cleanly to maxPullPx
  assert.deepEqual(
    computeMagneticOffset({ pointerX: 500, pointerY: 0, rect, maxPullPx: 7 }),
    { x: 7, y: -7 },
  );

  // Halfway right & down
  assert.deepEqual(
    computeMagneticOffset({ pointerX: 250, pointerY: 237.5, rect, maxPullPx: 8 }),
    { x: 4, y: 4 },
  );

  // Disabled / reduced-motion returns zero offset
  assert.deepEqual(
    computeMagneticOffset({ pointerX: 280, pointerY: 245, rect, enabled: false }),
    { x: 0, y: 0 },
  );
});
