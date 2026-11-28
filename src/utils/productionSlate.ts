export type ProjectTypeIndex = 0 | 1 | 2 | 3;
export type BudgetIndex = 0 | 1 | 2;
export type PaceIndex = 0 | 1 | 2;

export interface ProductionPhaseShare {
  id: 'discovery' | 'design' | 'engineering' | 'qa';
  percent: number;
}

export interface ProductionPlanSpec {
  projectTypeIdx: ProjectTypeIndex;
  budgetIdx: BudgetIndex;
  paceIdx: PaceIndex;
  slateCode: string;
  lensSpec: string;
  reelFormat: string;
  durationWeeks: [number, number];
  sprints: number;
  deliverableCount: number;
  phases: ProductionPhaseShare[];
}

export interface BriefReadiness {
  validName: boolean;
  validEmail: boolean;
  validBrief: boolean;
  percent: number;
  ready: boolean;
}

export interface StudioClockSnapshot {
  witaTime: string;
  isStudioHours: boolean;
  offsetLabel: string;
}

export interface DispatchBriefInput {
  takeNumber: number;
  dateFormatted: string;
  smpteLocked: string;
  name: string;
  email: string;
  projectTypeLabel: string;
  budgetLabel: string;
  paceLabel: string;
  durationLabel: string;
  slateCode: string;
  brief: string;
}

interface BaseProfile {
  slateCode: string;
  lensSpec: string;
  reelFormat: string;
  baseWeeks: [number, number];
  phases: ProductionPhaseShare[];
}

const BASE_PROFILES: Record<ProjectTypeIndex, BaseProfile> = {
  0: {
    slateCode: '35A · EDITORIAL WEB',
    lensSpec: '35MM · F/1.4 · NEXT.JS',
    reelFormat: 'FLAGSHIP SITE',
    baseWeeks: [2, 3],
    phases: [
      { id: 'discovery', percent: 15 },
      { id: 'design', percent: 35 },
      { id: 'engineering', percent: 35 },
      { id: 'qa', percent: 15 },
    ],
  },
  1: {
    slateCode: '65B · INTERACTIVE 3D',
    lensSpec: '65MM · WEBGL / D2C',
    reelFormat: 'D2C CONFIGURATOR',
    baseWeeks: [3, 5],
    phases: [
      { id: 'discovery', percent: 15 },
      { id: 'design', percent: 25 },
      { id: 'engineering', percent: 45 },
      { id: 'qa', percent: 15 },
    ],
  },
  2: {
    slateCode: 'ST8 · B.STAT BI',
    lensSpec: 'B.STAT · TELEMETRY',
    reelFormat: 'DATA & BI SUITE',
    baseWeeks: [3, 5],
    phases: [
      { id: 'discovery', percent: 25 },
      { id: 'design', percent: 20 },
      { id: 'engineering', percent: 40 },
      { id: 'qa', percent: 15 },
    ],
  },
  3: {
    slateCode: '50C · DESIGN SYSTEM',
    lensSpec: '50MM · FIGMA / CRO',
    reelFormat: 'UI/UX BLUEPRINT',
    baseWeeks: [1, 3],
    phases: [
      { id: 'discovery', percent: 25 },
      { id: 'design', percent: 50 },
      { id: 'engineering', percent: 10 },
      { id: 'qa', percent: 15 },
    ],
  },
};

function clampIndex<T extends number>(idx: number, max: number, fallback: T): T {
  if (!Number.isFinite(idx)) return fallback;
  const clamped = Math.max(0, Math.min(max, Math.trunc(idx)));
  return clamped as T;
}

export function resolveProductionPlan(
  projectTypeIdx: number,
  budgetIdx: number,
  paceIdx: number,
): ProductionPlanSpec {
  const safeType = clampIndex<ProjectTypeIndex>(projectTypeIdx, 3, 0);
  const safeBudget = clampIndex<BudgetIndex>(budgetIdx, 2, 1);
  const safePace = clampIndex<PaceIndex>(paceIdx, 2, 1);

  const profile = BASE_PROFILES[safeType];
  const budgetShift = safeBudget === 0 ? -0.5 : safeBudget === 2 ? 1.5 : 0;
  const paceMultiplier = safePace === 0 ? 0.7 : safePace === 2 ? 1.25 : 1;

  const minWeeks = Math.max(1, Math.round((profile.baseWeeks[0] + budgetShift) * paceMultiplier));
  const rawMax = Math.round((profile.baseWeeks[1] + budgetShift) * paceMultiplier);
  const maxWeeks = Math.max(minWeeks + 1, rawMax);

  const deliverableCount = safeBudget === 0 ? 3 : safeBudget === 1 ? 4 : 5;
  const sprints = Math.max(1, Math.ceil((minWeeks + maxWeeks) / 2));

  return {
    projectTypeIdx: safeType,
    budgetIdx: safeBudget,
    paceIdx: safePace,
    slateCode: profile.slateCode,
    lensSpec: profile.lensSpec,
    reelFormat: profile.reelFormat,
    durationWeeks: [minWeeks, maxWeeks],
    sprints,
    deliverableCount,
    phases: profile.phases,
  };
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function computeBriefReadiness(input: {
  name: string;
  email: string;
  brief: string;
}): BriefReadiness {
  const trimmedName = input.name.trim();
  const trimmedEmail = input.email.trim();
  const trimmedBrief = input.brief.trim();

  const validName = trimmedName.length >= 2;
  const validEmail = EMAIL_PATTERN.test(trimmedEmail);
  const validBrief = trimmedBrief.length >= 6;

  let score = 0;
  if (validName) score += 30;
  else if (trimmedName.length > 0) score += 12;

  if (validEmail) score += 30;
  else if (trimmedEmail.includes('@')) score += 12;

  if (trimmedBrief.length >= 24) score += 40;
  else if (validBrief) score += 30;
  else if (trimmedBrief.length > 0) score += 10;

  const ready = validName && validEmail && validBrief;
  const percent = ready ? Math.max(90, Math.min(100, score)) : Math.min(85, score);

  return {
    validName,
    validEmail,
    validBrief,
    percent,
    ready,
  };
}

export function formatLiveSmpte(date: Date, fps = 24): string {
  const safeFps = Math.max(1, Math.min(60, Math.round(fps)));
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  const ss = String(date.getSeconds()).padStart(2, '0');
  const ff = String(Math.floor((date.getMilliseconds() / 1000) * safeFps)).padStart(2, '0');
  return `${hh}:${mm}:${ss}:${ff}`;
}

export function formatStudioTimezone(date: Date): StudioClockSnapshot {
  // Palu, Indonesia observes WITA (UTC+8) year-round without DST.
  const witaDate = new Date(date.getTime() + 8 * 3_600_000);
  const hours = witaDate.getUTCHours();
  const minutes = witaDate.getUTCMinutes();
  const witaTime = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
  const isStudioHours = hours >= 9 && hours < 21;

  return {
    witaTime,
    isStudioHours,
    offsetLabel: 'WITA · UTC+8',
  };
}

export function formatSlateDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}.${m}.${d}`;
}

export function buildProductionDispatchText(input: DispatchBriefInput): string {
  const paddedTake = String(Math.max(1, Math.trunc(input.takeNumber))).padStart(2, '0');
  return [
    `PRODUCTION SLATE — TAKE ${paddedTake} (${input.dateFormatted})`,
    `Timecode Lock: ${input.smpteLocked}`,
    `Reel Spec: ${input.slateCode}`,
    `Client: ${input.name.trim()}`,
    `Email: ${input.email.trim()}`,
    `Project Type: ${input.projectTypeLabel}`,
    `Budget Range: ${input.budgetLabel}`,
    `Schedule Pace: ${input.paceLabel} (${input.durationLabel})`,
    '',
    'Brief:',
    input.brief.trim(),
  ].join('\n');
}
