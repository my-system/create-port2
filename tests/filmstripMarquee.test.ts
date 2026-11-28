import test from 'node:test';
import assert from 'node:assert/strict';
import {
  advanceMarqueeFrame,
  calculateMotionBlurPx,
  FILMSTRIP_BASE_BLUR_PX,
  FILMSTRIP_BASE_SPEED_PX_PER_SEC,
  FILMSTRIP_MAX_MOTION_BLUR_PX,
  stepMarqueeVelocity,
  wrapMarqueeOffset,
} from '../src/utils/filmstripMarquee';

test('wrapMarqueeOffset keeps offset within [-halfWidth, 0) for seamless -50% -> 0% looping', () => {
  const halfWidth = 1200;
  assert.equal(wrapMarqueeOffset(-600, halfWidth), -600);
  assert.equal(wrapMarqueeOffset(0, halfWidth), -1200);
  assert.equal(wrapMarqueeOffset(15, halfWidth), -1185);
  assert.equal(wrapMarqueeOffset(-1200, halfWidth), -1200);
  assert.equal(wrapMarqueeOffset(-1210, halfWidth), -10);
  assert.equal(wrapMarqueeOffset(-2400, halfWidth), -1200);
  assert.equal(wrapMarqueeOffset(-50, 0), 0);
});

test('stepMarqueeVelocity smoothly decelerates to 0 and accelerates back to base speed', () => {
  let v = FILMSTRIP_BASE_SPEED_PX_PER_SEC;
  // Decelerate over ~0.9s (54 frames at 60fps) until snapped to 0
  for (let i = 0; i < 54; i++) {
    v = stepMarqueeVelocity(v, 0, 1 / 60, 7.5);
  }
  assert.equal(v, 0);

  // Accelerate back toward base speed
  for (let i = 0; i < 60; i++) {
    v = stepMarqueeVelocity(v, FILMSTRIP_BASE_SPEED_PX_PER_SEC, 1 / 60, 4.2);
  }
  assert.ok(v > 25 && v <= FILMSTRIP_BASE_SPEED_PX_PER_SEC);
});

test('advanceMarqueeFrame moves left-to-right (increasing offset toward 0) and wraps cleanly', () => {
  const halfWidth = 1000;
  const step1 = advanceMarqueeFrame({
    offsetPx: -2,
    velocity: 30,
    targetVelocity: 30,
    halfWidth,
    dtSeconds: 0.1, // +3px -> +1 -> wraps to -999
  });
  assert.equal(step1.offsetPx, -999);
  assert.equal(step1.velocity, 30);
});

test('calculateMotionBlurPx returns 0 when stationary, subtle blur at base speed, and intensifies on fast scroll', () => {
  assert.equal(calculateMotionBlurPx(0), 0);
  assert.equal(calculateMotionBlurPx(0.8), 0);
  assert.equal(calculateMotionBlurPx(FILMSTRIP_BASE_SPEED_PX_PER_SEC), FILMSTRIP_BASE_BLUR_PX);
  assert.equal(calculateMotionBlurPx(-FILMSTRIP_BASE_SPEED_PX_PER_SEC), FILMSTRIP_BASE_BLUR_PX);

  const midScrollBlur = calculateMotionBlurPx(110);
  assert.ok(midScrollBlur > FILMSTRIP_BASE_BLUR_PX && midScrollBlur < FILMSTRIP_MAX_MOTION_BLUR_PX);
  assert.equal(calculateMotionBlurPx(500), FILMSTRIP_MAX_MOTION_BLUR_PX);
});
