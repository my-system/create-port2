import type { ProjectItem } from '../types/portfolio';

export const CINEMA_FPS = 24;

/**
 * Parses an SMPTE 24fps timecode string ("HH:MM:SS:FF") into total frames.
 */
export function parseTimecodeToFrames(timecode: string, fps = CINEMA_FPS): number {
  const parts = timecode.trim().split(':').map((part) => Number.parseInt(part, 10));
  if (parts.length !== 4 || parts.some((n) => !Number.isFinite(n) || n < 0)) {
    return 0;
  }

  const [hours, minutes, seconds, frames] = parts;
  return ((hours * 3600 + minutes * 60 + seconds) * fps) + frames;
}

/**
 * Formats a frame count into a compact monospaced runtime string ("MM:SS:FF" or "HH:MM:SS:FF").
 */
export function formatFramesToDuration(totalFrames: number, fps = CINEMA_FPS): string {
  const safeFrames = Math.max(0, Math.round(totalFrames));
  const safeFps = Math.max(1, Math.round(fps));

  const frames = safeFrames % safeFps;
  const totalSeconds = Math.floor(safeFrames / safeFps);
  const seconds = totalSeconds % 60;
  const totalMinutes = Math.floor(totalSeconds / 60);
  const minutes = totalMinutes % 60;
  const hours = Math.floor(totalMinutes / 60);

  const pad = (n: number) => String(n).padStart(2, '0');

  if (hours > 0) {
    return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}:${pad(frames)}`;
  }
  return `${pad(minutes)}:${pad(seconds)}:${pad(frames)}`;
}

/**
 * Calculates an individual project's runtime in frames from cumulative SMPTE timecodes in PROJECTS.
 */
export function calculateProjectRuntimeFrames(
  projects: readonly Pick<ProjectItem, 'timecode'>[],
  index: number,
  fps = CINEMA_FPS,
): number {
  const current = projects[index];
  if (!current) return 0;

  const currentFrames = parseTimecodeToFrames(current.timecode, fps);
  if (index <= 0) return currentFrames;

  const prevFrames = parseTimecodeToFrames(projects[index - 1].timecode, fps);
  const delta = currentFrames - prevFrames;
  return delta > 0 ? delta : currentFrames;
}

/**
 * Returns the formatted monospaced runtime duration for a single project in PROJECTS.
 */
export function getProjectRuntimeLabel(
  projects: readonly Pick<ProjectItem, 'timecode'>[],
  index: number,
  fps = CINEMA_FPS,
): string {
  return formatFramesToDuration(calculateProjectRuntimeFrames(projects, index, fps), fps);
}
