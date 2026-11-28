export type PortraitLensMode = 'optical' | 'darkroom' | 'blueprint';

export const PORTRAIT_LENS_MODES: readonly PortraitLensMode[] = [
  'optical',
  'darkroom',
  'blueprint',
] as const;

export interface PortraitLensSpec {
  id: PortraitLensMode;
  apertureLabel: string;
  imageClassName: string;
  showGridReticle: boolean;
  showStatBlueprint: boolean;
}

export const PORTRAIT_LENS_SPECS: Record<PortraitLensMode, PortraitLensSpec> = {
  optical: {
    id: 'optical',
    apertureLabel: '50MM · F/1.4 · COLOR',
    imageClassName:
      'object-cover object-top grayscale-[35%] brightness-95 contrast-110 transition-all duration-700 ease-optical group-hover:grayscale-0',
    showGridReticle: false,
    showStatBlueprint: false,
  },
  darkroom: {
    id: 'darkroom',
    apertureLabel: 'ILFORD HP5 · ISO 400',
    imageClassName:
      'object-cover object-top grayscale brightness-95 contrast-135 transition-all duration-700 ease-optical',
    showGridReticle: true,
    showStatBlueprint: false,
  },
  blueprint: {
    id: 'blueprint',
    apertureLabel: 'B.STAT · CALIBRATION',
    imageClassName:
      'object-cover object-top grayscale brightness-[0.68] contrast-125 transition-all duration-700 ease-optical',
    showGridReticle: true,
    showStatBlueprint: true,
  },
};

export function resolvePortraitLensSpec(mode: PortraitLensMode): PortraitLensSpec {
  return PORTRAIT_LENS_SPECS[mode] ?? PORTRAIT_LENS_SPECS.optical;
}

export interface TiltRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface PortraitTilt {
  rotateX: number;
  rotateY: number;
  glareX: number;
  glareY: number;
}

export function computePortraitTilt(params: {
  pointerX: number;
  pointerY: number;
  rect: TiltRect;
  maxDeg?: number;
  enabled?: boolean;
}): PortraitTilt {
  const { pointerX, pointerY, rect, maxDeg = 4, enabled = true } = params;
  if (!enabled || rect.width <= 0 || rect.height <= 0) {
    return { rotateX: 0, rotateY: 0, glareX: 50, glareY: 35 };
  }

  const ratioX = Math.max(0, Math.min(1, (pointerX - rect.left) / rect.width));
  const ratioY = Math.max(0, Math.min(1, (pointerY - rect.top) / rect.height));

  const normX = (ratioX - 0.5) * 2; // -1..1
  const normY = (ratioY - 0.5) * 2; // -1..1

  return {
    rotateX: Number((-normY * maxDeg).toFixed(2)),
    rotateY: Number((normX * maxDeg).toFixed(2)),
    glareX: Number((ratioX * 100).toFixed(1)),
    glareY: Number((ratioY * 100).toFixed(1)),
  };
}

export type CapabilityVisualId = 'cro-grid' | 'motion-curve' | 'stat-bell' | 'ai-pipeline';

export function getCapabilityVisualId(index: string): CapabilityVisualId {
  switch (index) {
    case '01':
      return 'cro-grid';
    case '02':
      return 'motion-curve';
    case '03':
      return 'stat-bell';
    case '04':
      return 'ai-pipeline';
    default:
      return 'cro-grid';
  }
}

export function computeTimelinePlayheadPercent(
  activeIndex: number,
  totalItems: number,
): number {
  if (totalItems <= 1) return 0;
  const clampedIndex = Math.max(0, Math.min(totalItems - 1, Math.round(activeIndex)));
  return Number(((clampedIndex / (totalItems - 1)) * 100).toFixed(2));
}
