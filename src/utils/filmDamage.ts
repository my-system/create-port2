export interface FilmScratch {
  xRatio: number;
  topRatio: number;
  heightRatio: number;
  widthPx: number;
  opacity: number;
  tone: 'light' | 'dark';
  swayPx: number;
}

export interface FilmDustSpeck {
  xRatio: number;
  yRatio: number;
  radiusPx: number;
  opacity: number;
  tone: 'light' | 'dark';
}

export interface FilmGateHair {
  xRatio: number;
  yRatio: number;
  lengthPx: number;
  angleRad: number;
  curvePx: number;
  opacity: number;
}

export interface FilmDamageFrame {
  seed: number;
  scratches: FilmScratch[];
  dustSpecks: FilmDustSpeck[];
  hairs: FilmGateHair[];
  jitterX: number;
  jitterY: number;
  flickerOpacity: number;
}

export interface GrainLayerConfig {
  grainOpacity: number;
  frameIntervalMs: number;
  damageLayerActive: boolean;
  animateMotion: boolean;
}

/**
 * Deterministic Mulberry32 PRNG so procedural film damage frames are reproducible in tests
 * and inexpensive to step in real time.
 */
function createSeededRandom(seed: number): () => number {
  let state = (seed >>> 0) || 1;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function resolveGrainLayerConfig(
  filmDamage: boolean,
  prefersReducedMotion: boolean,
): GrainLayerConfig {
  return {
    grainOpacity: filmDamage ? 0.085 : 0.035,
    frameIntervalMs: filmDamage ? 64 : 84,
    damageLayerActive: filmDamage,
    animateMotion: !prefersReducedMotion,
  };
}

export function generateFilmDamageFrame(seed: number): FilmDamageFrame {
  const rand = createSeededRandom(seed);

  // 2 to 5 razor-thin vertical celluloid emulsion scratches per frame
  const scratchCount = 2 + Math.floor(rand() * 4);
  const scratches: FilmScratch[] = Array.from({ length: scratchCount }, () => {
    const fullHeight = rand() > 0.35;
    const topRatio = fullHeight ? 0 : rand() * 0.45;
    const heightRatio = fullHeight ? 1 : 0.35 + rand() * (0.65 - topRatio);
    return {
      xRatio: 0.04 + rand() * 0.92,
      topRatio,
      heightRatio: Math.min(1 - topRatio, heightRatio),
      widthPx: Number((0.45 + rand() * 0.7).toFixed(2)),
      opacity: Number((0.12 + rand() * 0.28).toFixed(3)),
      tone: rand() > 0.32 ? 'light' : 'dark',
      swayPx: Number(((rand() - 0.5) * 3.5).toFixed(2)),
    };
  });

  // 12 to 20 organic dust particles / micro-specks
  const dustCount = 12 + Math.floor(rand() * 9);
  const dustSpecks: FilmDustSpeck[] = Array.from({ length: dustCount }, () => ({
    xRatio: rand(),
    yRatio: rand(),
    radiusPx: Number((0.55 + rand() * 2.1).toFixed(2)),
    opacity: Number((0.16 + rand() * 0.44).toFixed(3)),
    tone: rand() > 0.42 ? 'light' : 'dark',
  }));

  // 1 to 3 curved projector gate hairs
  const hairCount = 1 + Math.floor(rand() * 3);
  const hairs: FilmGateHair[] = Array.from({ length: hairCount }, () => ({
    xRatio: 0.08 + rand() * 0.84,
    yRatio: 0.08 + rand() * 0.84,
    lengthPx: Number((9 + rand() * 22).toFixed(2)),
    angleRad: Number((rand() * Math.PI * 2).toFixed(3)),
    curvePx: Number(((rand() - 0.5) * 14).toFixed(2)),
    opacity: Number((0.2 + rand() * 0.36).toFixed(3)),
  }));

  // Bounded mechanical projector gate weave and irregular tungsten flicker
  const jitterX = Number(((rand() - 0.5) * 2.4).toFixed(2));
  const jitterY = Number(((rand() - 0.5) * 3.2).toFixed(2));
  const spike = rand() > 0.78 ? 0.045 : 0;
  const flickerOpacity = Number((0.02 + rand() * 0.055 + spike).toFixed(3));

  return {
    seed: seed >>> 0,
    scratches,
    dustSpecks,
    hairs,
    jitterX,
    jitterY,
    flickerOpacity,
  };
}
