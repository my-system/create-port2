import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computePortraitTilt,
  computeTimelinePlayheadPercent,
  getCapabilityVisualId,
  PORTRAIT_LENS_MODES,
  resolvePortraitLensSpec,
} from '../src/utils/directorBench';

test('resolvePortraitLensSpec returns distinct optical, darkroom, and blueprint specs', () => {
  assert.deepEqual(PORTRAIT_LENS_MODES, ['optical', 'darkroom', 'blueprint']);

  const optical = resolvePortraitLensSpec('optical');
  assert.equal(optical.showGridReticle, false);
  assert.equal(optical.showStatBlueprint, false);

  const darkroom = resolvePortraitLensSpec('darkroom');
  assert.equal(darkroom.showGridReticle, true);
  assert.equal(darkroom.showStatBlueprint, false);

  const blueprint = resolvePortraitLensSpec('blueprint');
  assert.equal(blueprint.showGridReticle, true);
  assert.equal(blueprint.showStatBlueprint, true);
});

test('computePortraitTilt computes bounded 3D tilt and glare coordinates safely', () => {
  const rect = { left: 100, top: 100, width: 400, height: 500 };

  assert.deepEqual(
    computePortraitTilt({ pointerX: 300, pointerY: 350, rect, maxDeg: 4 }),
    { rotateX: 0, rotateY: 0, glareX: 50, glareY: 50 },
  );

  // Top-right corner: rotateX positive (tilts top back), rotateY positive
  assert.deepEqual(
    computePortraitTilt({ pointerX: 500, pointerY: 100, rect, maxDeg: 4 }),
    { rotateX: 4, rotateY: 4, glareX: 100, glareY: 0 },
  );

  // Disabled / reduced-motion resets to neutral
  assert.deepEqual(
    computePortraitTilt({ pointerX: 500, pointerY: 100, rect, maxDeg: 4, enabled: false }),
    { rotateX: 0, rotateY: 0, glareX: 50, glareY: 35 },
  );
});

test('getCapabilityVisualId maps capability indices to dedicated technical schematics', () => {
  assert.equal(getCapabilityVisualId('01'), 'cro-grid');
  assert.equal(getCapabilityVisualId('02'), 'motion-curve');
  assert.equal(getCapabilityVisualId('03'), 'stat-bell');
  assert.equal(getCapabilityVisualId('04'), 'ai-pipeline');
  assert.equal(getCapabilityVisualId('99'), 'cro-grid');
});

test('computeTimelinePlayheadPercent maps era index across 0..100% cleanly', () => {
  assert.equal(computeTimelinePlayheadPercent(0, 4), 0);
  assert.equal(computeTimelinePlayheadPercent(1, 4), 33.33);
  assert.equal(computeTimelinePlayheadPercent(2, 4), 66.67);
  assert.equal(computeTimelinePlayheadPercent(3, 4), 100);
  assert.equal(computeTimelinePlayheadPercent(10, 4), 100);
  assert.equal(computeTimelinePlayheadPercent(-2, 4), 0);
  assert.equal(computeTimelinePlayheadPercent(0, 1), 0);
});
