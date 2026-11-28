'use client';

import { useEffect, useRef } from 'react';
import {
  generateFilmDamageFrame,
  resolveGrainLayerConfig,
} from '../utils/filmDamage';
import { cn } from '../utils/cn';

interface FilmGrainOverlayProps {
  filmDamage?: boolean;
}

/**
 * Fine-grain 35mm cinema overlay using a single pre-baked 1:1 tiled CSS noise pattern
 * animated purely via compositor-only translate3d keyframes (zero blocky upscaling, zero per-frame repaints).
 * When Film Damage is toggled on via Director's Cut, injects procedural dust, razor-thin vertical
 * emulsion scratches, curved gate hairs, and jittery frame flickering directly into the grain layer.
 */
export function FilmGrainOverlay({ filmDamage = false }: FilmGrainOverlayProps) {
  const grainCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const damageCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Paint ONE crisp 720x405 fine silver-halide grain canvas once on mount (zero rAF pixel loop, zero blocky upscaling)
  useEffect(() => {
    const canvas = grainCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const width = 720;
    const height = 405;
    canvas.width = width;
    canvas.height = height;

    const tileSize = 128;
    const tile = document.createElement('canvas');
    tile.width = tileSize;
    tile.height = tileSize;
    const tileCtx = tile.getContext('2d', { alpha: true });
    if (!tileCtx) return;

    const imageData = tileCtx.createImageData(tileSize, tileSize);
    const buffer = new Uint32Array(imageData.data.buffer);
    for (let i = 0; i < buffer.length; i++) {
      const n = Math.random();
      const isHighlight = n > 0.52;
      const lum = isHighlight ? 238 : 10;
      const alpha = Math.round(Math.abs(n - 0.5) * 2 * 28);
      buffer[i] = (alpha << 24) | (lum << 16) | (lum << 8) | lum;
    }
    tileCtx.putImageData(imageData, 0, 0);

    const pattern = ctx.createPattern(tile, 'repeat');
    if (pattern) {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = pattern;
      ctx.fillRect(0, 0, width, height);
    }
  }, []);

  // Procedural aged 35mm dust, emulsion scratches, and projector gate hairs
  useEffect(() => {
    if (!filmDamage) return;
    const canvas = damageCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const width = 720;
    const height = 405;
    canvas.width = width;
    canvas.height = height;

    const drawFrame = (seed: number) => {
      const frame = generateFilmDamageFrame(seed);
      ctx.clearRect(0, 0, width, height);

      // Razor-thin vertical celluloid emulsion scratches
      for (const scratch of frame.scratches) {
        const x = scratch.xRatio * width;
        const yStart = scratch.topRatio * height;
        const yEnd = yStart + scratch.heightRatio * height;
        ctx.beginPath();
        ctx.moveTo(x, yStart);
        ctx.quadraticCurveTo(
          x + scratch.swayPx,
          (yStart + yEnd) * 0.5,
          x + scratch.swayPx * 0.4,
          yEnd,
        );
        ctx.lineWidth = scratch.widthPx;
        ctx.strokeStyle =
          scratch.tone === 'light'
            ? `rgba(244, 238, 224, ${scratch.opacity * 0.72})`
            : `rgba(8, 8, 9, ${Math.min(0.65, scratch.opacity + 0.14)})`;
        ctx.stroke();
      }

      // Organic dust specks & pinholes (both light emulsion pits and dark carbon specks)
      for (const speck of frame.dustSpecks) {
        const x = speck.xRatio * width;
        const y = speck.yRatio * height;
        ctx.beginPath();
        ctx.arc(x, y, speck.radiusPx, 0, Math.PI * 2);
        ctx.fillStyle =
          speck.tone === 'light'
            ? `rgba(244, 236, 220, ${speck.opacity * 0.8})`
            : `rgba(8, 8, 9, ${Math.min(0.7, speck.opacity + 0.14)})`;
        ctx.fill();
      }

      // Projector gate hairs
      for (const hair of frame.hairs) {
        const x0 = hair.xRatio * width;
        const y0 = hair.yRatio * height;
        const x1 = x0 + Math.cos(hair.angleRad) * hair.lengthPx;
        const y1 = y0 + Math.sin(hair.angleRad) * hair.lengthPx;
        const cx = (x0 + x1) * 0.5 - Math.sin(hair.angleRad) * hair.curvePx;
        const cy = (y0 + y1) * 0.5 + Math.cos(hair.angleRad) * hair.curvePx;

        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.quadraticCurveTo(cx, cy, x1, y1);
        ctx.lineWidth = 0.65;
        ctx.strokeStyle = `rgba(235, 224, 204, ${hair.opacity * 0.75})`;
        ctx.stroke();
      }

      // Subtle projector gate weave offset
      canvas.style.transform = `translate3d(${frame.jitterX}px, ${frame.jitterY}px, 0) scale(1.012)`;
    };

    let seed = 1337;
    drawFrame(seed);

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const config = resolveGrainLayerConfig(filmDamage, prefersReducedMotion);
    if (!config.animateMotion) {
      canvas.style.transform = 'none';
      return;
    }

    let timerId: number | null = null;
    const tickIntervalMs = Math.max(120, config.frameIntervalMs);

    const start = () => {
      if (timerId !== null || document.hidden) return;
      timerId = window.setInterval(() => {
        if (document.hidden) return;
        seed += 1;
        drawFrame(seed);
      }, tickIntervalMs);
    };

    const stop = () => {
      if (timerId !== null) {
        window.clearInterval(timerId);
        timerId = null;
      }
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        stop();
      } else {
        start();
      }
    };

    start();
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      stop();
    };
  }, [filmDamage]);

  return (
    <div
      data-testid="film-grain-layer"
      data-film-damage={filmDamage ? 'on' : 'off'}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[90] overflow-hidden"
    >
      {/* Fine 720x405 35mm Silver-Halide Grain Canvas (alpha-composited, oversized for compositor shimmer) */}
      <canvas
        ref={grainCanvasRef}
        data-testid="film-grain-canvas"
        className={cn(
          'absolute -inset-16 h-[calc(100%+8rem)] w-[calc(100%+8rem)] transition-opacity duration-300',
          filmDamage ? 'film-damage-jitter opacity-95' : 'film-grain-animate opacity-45',
        )}
      />

      {/* Procedural Dust, Emulsion Scratches, Gate Hairs & Aged Exposure Flicker */}
      {filmDamage && (
        <>
          <canvas
            ref={damageCanvasRef}
            data-testid="film-damage-layer"
            className="pointer-events-none fixed inset-0 h-full w-full opacity-80"
          />
          <div
            data-testid="film-damage-flicker"
            className="film-damage-flicker-wash pointer-events-none fixed inset-0"
          />
        </>
      )}
    </div>
  );
}
