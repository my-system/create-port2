import test from 'node:test';
import assert from 'node:assert/strict';
import {
  generateFilmDamageFrame,
  resolveGrainLayerConfig,
} from '../src/utils/filmDamage';

test('resolveGrainLayerConfig intensifies grain cadence and enables damage layer when Film Damage is toggled on', () => {
  const normal = resolveGrainLayerConfig(false, false);
  assert.equal(normal.damageLayerActive, false);
  assert.equal(normal.grainOpacity, 0.035);
  assert.equal(normal.animateMotion, true);

  const damaged = resolveGrainLayerConfig(true, false);
  assert.equal(damaged.damageLayerActive, true);
  assert.ok(damaged.grainOpacity > normal.grainOpacity);
  assert.ok(damaged.frameIntervalMs < normal.frameIntervalMs);
  assert.equal(damaged.animateMotion, true);

  const reduced = resolveGrainLayerConfig(true, true);
  assert.equal(reduced.damageLayerActive, true);
  assert.equal(reduced.animateMotion, false);
});

test('generateFilmDamageFrame produces deterministic, bounded dust, scratches, hairs, and flicker values', () => {
  const frameA = generateFilmDamageFrame(1042);
  const frameB = generateFilmDamageFrame(1042);
  const frameNext = generateFilmDamageFrame(1043);

  assert.deepEqual(frameA, frameB);
  assert.notDeepEqual(frameA.scratches, frameNext.scratches);

  assert.ok(frameA.scratches.length >= 2 && frameA.scratches.length <= 5);
  assert.ok(frameA.dustSpecks.length >= 12 && frameA.dustSpecks.length <= 20);
  assert.ok(frameA.hairs.length >= 1 && frameA.hairs.length <= 3);

  for (const scratch of frameA.scratches) {
    assert.ok(scratch.xRatio >= 0 && scratch.xRatio <= 1);
    assert.ok(scratch.topRatio >= 0 && scratch.topRatio <= 1);
    assert.ok(scratch.topRatio + scratch.heightRatio <= 1.001);
    assert.ok(scratch.opacity > 0 && scratch.opacity <= 0.6);
  }

  for (const speck of frameA.dustSpecks) {
    assert.ok(speck.xRatio >= 0 && speck.xRatio <= 1);
    assert.ok(speck.yRatio >= 0 && speck.yRatio <= 1);
    assert.ok(speck.radiusPx >= 0.5 && speck.radiusPx <= 3);
  }

  assert.ok(Math.abs(frameA.jitterX) <= 1.5);
  assert.ok(Math.abs(frameA.jitterY) <= 2);
  assert.ok(frameA.flickerOpacity >= 0.02 && frameA.flickerOpacity <= 0.14);
});
