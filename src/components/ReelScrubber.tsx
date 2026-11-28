'use client';

import { useEffect, useState } from 'react';
import type { ActId } from '../types/portfolio';
import { useLanguage } from '../i18n/LanguageContext';
import { playHoverTick, playSwitchClick } from '../utils/audio';
import { REEL_ACT_MARKERS, scrollProgressToSmpte } from '../utils/cinemaExperience';
import { cn } from '../utils/cn';

interface ReelScrubberProps {
  visible: boolean;
  activeAct: ActId;
  audioEnabled: boolean;
  onNavigate: (targetId: string) => void;
}

export function ReelScrubber({
  visible,
  activeAct,
  audioEnabled,
  onNavigate,
}: ReelScrubberProps) {
  const { t } = useLanguage();
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!visible) return;

    let rafId = 0;

    const updateProgress = () => {
      rafId = 0;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      setProgress(ratio);
    };

    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(updateProgress);
    };

    updateProgress();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [visible]);

  const timecode = scrollProgressToSmpte(progress);

  return (
    <aside
      aria-label={t.reelScrubber.ariaLabel}
      data-testid="reel-scrubber"
      className={cn(
        'fixed top-1/2 right-2.5 z-30 hidden -translate-y-1/2 flex-col items-center gap-3 transition-all duration-700 ease-optical xl:flex',
        visible ? 'translate-x-0 opacity-100' : 'pointer-events-none translate-x-4 opacity-0',
      )}
    >
      {/* Vertical SMPTE Timecode Readout */}
      <div
        data-testid="reel-scrubber-tc"
        className="border border-white/[0.09] bg-[#0A0A0B]/88 px-1.5 py-2 font-mono-tabular text-[9px] tracking-[0.18em] text-[#D98A3C]"
        style={{ writingMode: 'vertical-rl' }}
      >
        {timecode}
      </div>

      {/* 35mm Vertical Progress Rail + Act Jump Markers */}
      <div className="relative flex flex-col items-center gap-1 border border-white/[0.08] bg-[#0A0A0B]/85 px-1 py-2.5">
        {/* Progress Track Hairline */}
        <div
          aria-hidden="true"
          className="relative mb-1.5 h-16 w-[2px] overflow-hidden bg-white/12"
        >
          <div
            className="h-full w-full origin-top bg-[#D98A3C] will-change-transform"
            style={{ transform: `scaleY(${Math.max(0.06, progress).toFixed(4)})` }}
          />
        </div>

        {/* Clickable Act Markers */}
        {REEL_ACT_MARKERS.map((marker) => {
          const isCurrent = activeAct === marker.actId;
          const actTitle = t.reelScrubber.acts[marker.actId];

          return (
            <button
              key={marker.actId}
              type="button"
              aria-label={actTitle}
              aria-current={isCurrent ? 'location' : undefined}
              title={actTitle}
              onClick={() => {
                playSwitchClick(audioEnabled, true);
                onNavigate(marker.targetId);
              }}
              onMouseEnter={() => playHoverTick(audioEnabled)}
              className={cn(
                'group relative flex h-7 w-7 items-center justify-center font-mono-tabular text-[9px] tracking-[0.14em] transition-colors duration-200 cursor-pointer',
                isCurrent
                  ? 'bg-[#D98A3C]/18 text-[#D98A3C]'
                  : 'text-[#9A968E] hover:bg-white/[0.05] hover:text-[#F4F1EA]',
              )}
            >
              <span>{marker.code}</span>
              {/* Hover Flyout Label on Left */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-[calc(100%+10px)] whitespace-nowrap border border-white/12 bg-[#0E0E10] px-2.5 py-1 font-mono-tabular text-[9px] tracking-[0.16em] text-[#F4F1EA] opacity-0 transition-opacity duration-200 group-hover:opacity-100"
              >
                {actTitle}
              </span>
            </button>
          );
        })}
      </div>
    </aside>
  );
}
