import type { ActId } from '../types/portfolio';

export type FilmStockId = 'vision3' | 'noir' | 'cinestill';

export const FILM_STOCK_IDS: readonly FilmStockId[] = [
  'vision3',
  'noir',
  'cinestill',
] as const;

export interface FilmStockSpec {
  id: FilmStockId;
  shortCode: string;
  isoSpec: string;
  swatchGradient: string;
  stageFilter: string;
  desaturateOverlay: boolean;
  overlayBackground: string;
  overlayBlendMode: 'normal' | 'screen' | 'soft-light' | 'color';
  overlayOpacity: number;
}

export const FILM_STOCK_SPECS: Record<FilmStockId, FilmStockSpec> = {
  vision3: {
    id: 'vision3',
    shortCode: '500T',
    isoSpec: 'ISO 500 · 3200K',
    swatchGradient: 'linear-gradient(135deg, #2A1B10 0%, #D98A3C 62%, #F4F1EA 100%)',
    stageFilter: 'none',
    desaturateOverlay: false,
    overlayBackground: 'none',
    overlayBlendMode: 'normal',
    overlayOpacity: 0,
  },
  noir: {
    id: 'noir',
    shortCode: 'HP5',
    isoSpec: 'ISO 400 · B&W',
    swatchGradient: 'linear-gradient(135deg, #0D0D0F 0%, #7C7C82 55%, #F4F4F6 100%)',
    stageFilter: 'grayscale(1) contrast(1.12)',
    desaturateOverlay: true,
    overlayBackground:
      'radial-gradient(ellipse 85% 75% at 50% 45%, rgba(255,255,255,0.04) 0%, rgba(0,0,0,0.36) 100%)',
    overlayBlendMode: 'normal',
    overlayOpacity: 0.92,
  },
  cinestill: {
    id: 'cinestill',
    shortCode: '800T',
    isoSpec: 'ISO 800 · TUNGSTEN',
    swatchGradient: 'linear-gradient(135deg, #0C2530 0%, #2B7A8C 52%, #E35D4A 100%)',
    stageFilter: 'contrast(1.05) saturate(1.1)',
    desaturateOverlay: false,
    overlayBackground:
      'linear-gradient(145deg, rgba(16, 128, 152, 0.24) 0%, rgba(12, 62, 82, 0.16) 54%, rgba(227, 93, 74, 0.2) 100%)',
    overlayBlendMode: 'screen',
    overlayOpacity: 0.85,
  },
};

export function resolveFilmStockSpec(stockId: FilmStockId): FilmStockSpec {
  return FILM_STOCK_SPECS[stockId] ?? FILM_STOCK_SPECS.vision3;
}

export function getNextFilmStock(current: FilmStockId): FilmStockId {
  const index = FILM_STOCK_IDS.indexOf(current);
  if (index === -1) return FILM_STOCK_IDS[0];
  return FILM_STOCK_IDS[(index + 1) % FILM_STOCK_IDS.length];
}

// 24fps SMPTE timecode math for the vertical 35mm Reel Scrubber
export const REEL_FPS = 24;
export const TOTAL_REEL_SECONDS = 252; // 00:04:12:00 full portfolio reel runtime
export const TOTAL_REEL_FRAMES = REEL_FPS * TOTAL_REEL_SECONDS;

export function scrollProgressToSmpte(
  progress: number,
  totalFrames: number = TOTAL_REEL_FRAMES,
  fps: number = REEL_FPS,
): string {
  const clamped = Number.isFinite(progress) ? Math.min(1, Math.max(0, progress)) : 0;
  const safeTotal = Math.max(0, Math.round(totalFrames));
  const safeFps = Math.max(1, Math.round(fps));

  const frameIndex = Math.round(clamped * safeTotal);
  const frames = frameIndex % safeFps;
  const totalSeconds = Math.floor(frameIndex / safeFps);
  const seconds = totalSeconds % 60;
  const totalMinutes = Math.floor(totalSeconds / 60);
  const minutes = totalMinutes % 60;
  const hours = Math.floor(totalMinutes / 60);

  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}:${pad(frames)}`;
}

export interface ReelActMarker {
  actId: ActId;
  targetId: string;
  code: string;
}

export const REEL_ACT_MARKERS: readonly ReelActMarker[] = [
  { actId: 'act-01', targetId: 'top', code: '01' },
  { actId: 'act-02', targetId: 'works', code: '02' },
  { actId: 'act-03', targetId: 'about', code: '03' },
  { actId: 'act-05', targetId: 'contact', code: '05' },
] as const;

export interface MagneticRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface MagneticOffset {
  x: number;
  y: number;
}

export function computeMagneticOffset(params: {
  pointerX: number;
  pointerY: number;
  rect: MagneticRect;
  maxPullPx?: number;
  enabled?: boolean;
}): MagneticOffset {
  const { pointerX, pointerY, rect, maxPullPx = 7, enabled = true } = params;
  if (!enabled || rect.width <= 0 || rect.height <= 0) {
    return { x: 0, y: 0 };
  }

  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;
  const normX = (pointerX - centerX) / (rect.width / 2);
  const normY = (pointerY - centerY) / (rect.height / 2);

  const clamp = (value: number) => Math.max(-1, Math.min(1, value));
  return {
    x: Number((clamp(normX) * maxPullPx).toFixed(2)),
    y: Number((clamp(normY) * maxPullPx).toFixed(2)),
  };
}

export type CursorMode = 'default' | 'scene' | 'reel' | 'action' | 'interactive';
