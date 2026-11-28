'use client';

import { useEffect, useState } from 'react';
import { Film, X } from 'lucide-react';
import type { ActId, DirectorNotePin } from '../types/portfolio';
import { DIRECTORS_NOTES } from '../data/site';
import { useLanguage } from '../i18n/LanguageContext';
import { playSwitchClick } from '../utils/audio';
import { cn } from '../utils/cn';

interface DirectorsCutOverlayProps {
  active: boolean;
  activeAct: ActId;
  filmDamage: boolean;
  onToggleFilmDamage: () => void;
  audioEnabled: boolean;
}

export function DirectorsCutOverlay({
  active,
  activeAct,
  filmDamage,
  onToggleFilmDamage,
  audioEnabled,
}: DirectorsCutOverlayProps) {
  const { t } = useLanguage();
  const [fps, setFps] = useState(60);
  const [viewport, setViewport] = useState({ width: 1440, height: 900 });
  const [scrollPct, setScrollPct] = useState(0);

  useEffect(() => {
    if (!active) return;

    const updateViewport = () => {
      setViewport({ width: window.innerWidth, height: window.innerHeight });
    };

    const updateScroll = () => {
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      const pct = Math.round((window.scrollY / maxScroll) * 100);
      setScrollPct(Math.max(0, Math.min(100, pct)));
    };

    updateViewport();
    updateScroll();

    window.addEventListener('resize', updateViewport, { passive: true });
    window.addEventListener('scroll', updateScroll, { passive: true });

    // Real-time FPS counter via rAF rolling 500ms sampling
    let rafId = 0;
    let frames = 0;
    let lastTime = performance.now();

    const measure = (now: number) => {
      frames += 1;
      if (now - lastTime >= 500) {
        const measured = Math.round((frames * 1000) / (now - lastTime));
        setFps(Math.min(144, measured));
        frames = 0;
        lastTime = now;
      }
      rafId = window.requestAnimationFrame(measure);
    };

    rafId = window.requestAnimationFrame(measure);

    return () => {
      window.removeEventListener('resize', updateViewport);
      window.removeEventListener('scroll', updateScroll);
      window.cancelAnimationFrame(rafId);
    };
  }, [active]);

  if (!active) return null;

  // Compute exact 2.39:1 anamorphic letterbox safe-frame height relative to current viewport
  const targetAnamorphicHeight = viewport.width / 2.39;
  const letterboxPx = Math.max(
    44,
    Math.min(Math.floor((viewport.height - targetAnamorphicHeight) / 2), Math.floor(viewport.height * 0.24)),
  );

  return (
    <>
      {/* Razor-thin 2.39:1 Anamorphic Safe-Frame Guides + 12-Col Editorial Grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-30 overflow-hidden"
      >
        {/* 12-Column Editorial Grid Lines */}
        <div className="mx-auto grid h-full max-w-[1440px] grid-cols-4 gap-4 px-4 sm:grid-cols-8 sm:px-6 lg:grid-cols-12 lg:px-10">
          {Array.from({ length: 12 }).map((_, idx) => (
            <div
              key={idx}
              className={cn(
                'h-full border-x border-[#D98A3C]/[0.055]',
                idx >= 4 && 'hidden sm:block',
                idx >= 8 && 'hidden lg:block',
              )}
            />
          ))}
        </div>

        {/* 2.39:1 Top Anamorphic Guide Line */}
        <div
          className="fixed right-0 left-0 border-t border-[#D98A3C]/35"
          style={{ top: `${letterboxPx}px` }}
        >
          <span className="absolute top-1.5 left-4 font-mono-tabular text-[9px] tracking-[0.22em] text-[#D98A3C]/75 sm:left-8">
            {t.directorsCut.guideLabel}
          </span>
        </div>

        {/* 2.39:1 Bottom Anamorphic Guide Line */}
        <div
          className="fixed right-0 left-0 border-b border-[#D98A3C]/35"
          style={{ bottom: `${letterboxPx}px` }}
        />

        {/* Center Optical Crosshair */}
        <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
          <div className="h-5 w-px bg-[#D98A3C]/25" />
          <div className="absolute top-1/2 left-1/2 h-px w-5 -translate-x-1/2 -translate-y-1/2 bg-[#D98A3C]/25" />
        </div>
      </div>

      {/* Floating Director's Cut Overlay Menu & Live Telemetry Bar (Bottom-Left) */}
      <aside
        aria-label="Director's Cut Overlay Menu"
        className="fixed bottom-4 left-4 z-40 flex max-w-[calc(100vw-2rem)] flex-wrap items-center gap-x-3 gap-y-2 border border-[#D98A3C]/45 bg-[#0A0A0B]/94 px-3.5 py-2 font-mono-tabular text-[10px] tracking-[0.16em] text-[#F4F1EA] shadow-[0_12px_36px_-10px_rgba(0,0,0,0.85)] sm:bottom-6 sm:left-6"
      >
        <span className="whitespace-nowrap text-[#D98A3C]">
          {fps} {t.directorsCut.telemetryFps}
        </span>
        <span aria-hidden="true" className="text-white/20">
          |
        </span>
        <span className="whitespace-nowrap">
          <span className="text-[#9A968E]">{t.directorsCut.telemetryViewport}: </span>
          {viewport.width}×{viewport.height}
        </span>
        <span aria-hidden="true" className="text-white/20">
          |
        </span>
        <span className="whitespace-nowrap">
          <span className="text-[#9A968E]">{t.directorsCut.telemetryScroll}: </span>
          {scrollPct}%
        </span>
        <span aria-hidden="true" className="hidden text-white/20 sm:inline">
          |
        </span>
        <span className="hidden whitespace-nowrap text-[#D98A3C] sm:inline">
          {t.directorsCut.acts[activeAct]}
        </span>
        <span aria-hidden="true" className="text-white/20">
          |
        </span>
        <button
          type="button"
          data-testid="film-damage-toggle"
          aria-pressed={filmDamage}
          aria-label={t.directorsCut.filmDamageAria}
          onClick={() => {
            playSwitchClick(audioEnabled, !filmDamage);
            onToggleFilmDamage();
          }}
          className={cn(
            'inline-flex min-h-[30px] items-center gap-1.5 border px-2.5 font-mono-tabular text-[10px] tracking-[0.16em] transition-colors duration-200 cursor-pointer whitespace-nowrap',
            filmDamage
              ? 'border-[#D98A3C] bg-[#D98A3C]/20 text-[#D98A3C]'
              : 'border-white/15 bg-white/[0.03] text-[#9A968E] hover:border-[#D98A3C]/60 hover:text-[#F4F1EA]',
          )}
        >
          <Film className="h-3 w-3 shrink-0" strokeWidth={1.6} />
          <span>
            {t.directorsCut.filmDamageLabel}:{' '}
            {filmDamage ? t.directorsCut.filmDamageOn : t.directorsCut.filmDamageOff}
          </span>
        </button>
      </aside>
    </>
  );
}

interface DirectorPinProps {
  anchorId: DirectorNotePin['anchorId'];
  active: boolean;
  audioEnabled: boolean;
  className?: string;
}

export function DirectorPin({
  anchorId,
  active,
  audioEnabled,
  className,
}: DirectorPinProps) {
  const note = DIRECTORS_NOTES.find((n) => n.anchorId === anchorId);
  if (!active || !note) return null;

  return (
    <DirectorPinInner
      note={note}
      audioEnabled={audioEnabled}
      className={className}
    />
  );
}

function DirectorPinInner({
  note,
  audioEnabled,
  className,
}: {
  note: DirectorNotePin;
  audioEnabled: boolean;
  className?: string;
}) {
  const { locale, t } = useLanguage();
  const [open, setOpen] = useState(false);

  return (
    <div
      className={cn('absolute z-35', className)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        onClick={() => {
          playSwitchClick(audioEnabled, !open);
          setOpen((prev) => !prev);
        }}
        aria-expanded={open}
        aria-label={`${t.directorsCut.notePrefix} ${note.number}: ${note.title[locale]}`}
        className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center border border-[#D98A3C] bg-[#0A0A0B]/92 px-2.5 font-mono-tabular text-[11px] font-semibold tracking-[0.14em] text-[#D98A3C] shadow-[0_0_24px_-4px_rgba(217,138,60,0.65)] transition-transform duration-300 ease-optical hover:scale-105 cursor-pointer"
      >
        [{note.number}]
      </button>

      {open && (
        <div
          role="dialog"
          aria-label={note.title[locale]}
          className="absolute top-full right-0 z-50 pt-2"
        >
          <div className="w-[min(320px,84vw)] border border-[#D98A3C]/55 bg-[#121214]/98 p-4 text-left shadow-[0_24px_60px_-14px_rgba(0,0,0,0.95)] backdrop-blur-md">
            <div className="mb-2 flex items-start justify-between gap-2">
              <div>
                <p className="font-mono-tabular text-[9px] tracking-[0.2em] text-[#D98A3C]">
                  {t.directorsCut.notePrefix} [{note.number}] · {note.category[locale]}
                </p>
                <h4 className="mt-1 font-serif text-lg leading-snug text-[#F4F1EA]">
                  {note.title[locale]}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={t.directorsCut.closeNote}
                className="flex h-11 w-11 shrink-0 items-center justify-center border border-white/10 text-[#9A968E] hover:border-[#D98A3C] hover:text-[#F4F1EA] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" strokeWidth={1.5} />
              </button>
            </div>
            <p className="text-xs leading-relaxed text-[#9A968E]">
              {note.body[locale]}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
