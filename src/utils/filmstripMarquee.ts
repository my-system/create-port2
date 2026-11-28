export const FILMSTRIP_BASE_SPEED_PX_PER_SEC = 28;
export const FILMSTRIP_DECEL_DAMPING = 7.5;
export const FILMSTRIP_ACCEL_DAMPING = 4.2;

/**
 * Wraps a horizontal marquee offset cleanly into [-halfWidth, 0)
 * so translate3d(-50% -> 0%) loops seamlessly without any jump.
 */
export function wrapMarqueeOffset(offsetPx: number, halfWidth: number): number {
  if (!Number.isFinite(halfWidth) || halfWidth <= 0) return 0;
  if (!Number.isFinite(offsetPx)) return -halfWidth;

  let wrapped = offsetPx % halfWidth;
  if (wrapped >= 0) {
    wrapped -= halfWidth;
  }
  // Avoid -0
  return wrapped === 0 ? 0 : wrapped;
}

/**
 * Frame-rate-independent exponential smoothing for marquee velocity.
 */
export function stepMarqueeVelocity(
  currentVelocity: number,
  targetVelocity: number,
  dtSeconds: number,
  damping: number,
): number {
  if (dtSeconds <= 0) return currentVelocity;
  const clampedDt = Math.min(dtSeconds, 0.1);
  const alpha = 1 - Math.exp(-damping * clampedDt);
  const nextVelocity = currentVelocity + (targetVelocity - currentVelocity) * alpha;
  if (Math.abs(nextVelocity - targetVelocity) < 0.05) {
    return targetVelocity;
  }
  return nextVelocity;
}

export interface MarqueeStepInput {
  offsetPx: number;
  velocity: number;
  targetVelocity: number;
  halfWidth: number;
  dtSeconds: number;
}

export interface MarqueeStepResult {
  offsetPx: number;
  velocity: number;
}

export const FILMSTRIP_MAX_MOTION_BLUR_PX = 2.0;
export const FILMSTRIP_BASE_BLUR_PX = 0.25;

/**
 * Maps instantaneous horizontal velocity (px/s) to a subtle optical motion blur (px).
 * Returns 0 when stationary/paused, gentle blur during steady marquee drift,
 * and intensifies progressively up to maxBlurPx during active fast scroll/drag.
 */
export function calculateMotionBlurPx(
  velocityPxPerSec: number,
  maxBlurPx = FILMSTRIP_MAX_MOTION_BLUR_PX,
): number {
  if (!Number.isFinite(velocityPxPerSec)) return 0;
  const speed = Math.abs(velocityPxPerSec);
  if (speed <= 1) return 0;

  if (speed <= FILMSTRIP_BASE_SPEED_PX_PER_SEC) {
    const ratio = speed / FILMSTRIP_BASE_SPEED_PX_PER_SEC;
    return Number((ratio * FILMSTRIP_BASE_BLUR_PX).toFixed(3));
  }

  const extraSpeed = speed - FILMSTRIP_BASE_SPEED_PX_PER_SEC;
  const normalizedExtra = Math.min(1, extraSpeed / 190);
  const intensified =
    FILMSTRIP_BASE_BLUR_PX +
    Math.pow(normalizedExtra, 0.85) * (maxBlurPx - FILMSTRIP_BASE_BLUR_PX);

  return Number(Math.min(maxBlurPx, intensified).toFixed(3));
}

/**
 * Advances one animation frame of the 35mm filmstrip marquee.
 */
export function advanceMarqueeFrame({
  offsetPx,
  velocity,
  targetVelocity,
  halfWidth,
  dtSeconds,
}: MarqueeStepInput): MarqueeStepResult {
  const damping =
    Math.abs(targetVelocity) < Math.abs(velocity)
      ? FILMSTRIP_DECEL_DAMPING
      : FILMSTRIP_ACCEL_DAMPING;

  const nextVelocity = stepMarqueeVelocity(velocity, targetVelocity, dtSeconds, damping);
  const clampedDt = Math.min(Math.max(dtSeconds, 0), 0.1);
  const nextOffset = wrapMarqueeOffset(offsetPx + nextVelocity * clampedDt, halfWidth);

  return {
    offsetPx: nextOffset,
    velocity: nextVelocity,
  };
}
