'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { ProjectItem } from '../types/portfolio';
import { useLanguage } from '../i18n/LanguageContext';
import { playHoverTick } from '../utils/audio';
import {
  advanceMarqueeFrame,
  calculateMotionBlurPx,
  FILMSTRIP_BASE_SPEED_PX_PER_SEC,
  stepMarqueeVelocity,
  wrapMarqueeOffset,
} from '../utils/filmstripMarquee';
import { getProjectRuntimeLabel } from '../utils/projectRuntime';
import { ProjectVisualArt } from './ProjectVisualArt';
import { cn } from '../utils/cn';

interface FilmstripReelProps {
  projects: ProjectItem[];
  revealed: boolean;
  audioEnabled: boolean;
  hoveredProject: ProjectItem | null;
  onHoverProject: (project: ProjectItem | null) => void;
  onSelectProject: (project: ProjectItem) => void;
}

const SPROCKET_COUNT = 34;

export function FilmstripReel({
  projects,
  revealed,
  audioEnabled,
  hoveredProject,
  onHoverProject,
  onSelectProject,
}: FilmstripReelProps) {
  const { locale, t } = useLanguage();
  const reelContainerRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const firstHalfRef = useRef<HTMLDivElement | null>(null);
  const reducedMotionTrackRef = useRef<HTMLDivElement | null>(null);

  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isStripHovered, setIsStripHovered] = useState(false);
  const [isFocusedWithin, setIsFocusedWithin] = useState(false);
  const [hoveredFrameKey, setHoveredFrameKey] = useState<string | null>(null);

  const marqueeStateRef = useRef({
    offsetPx: 0,
    velocity: FILMSTRIP_BASE_SPEED_PX_PER_SEC,
    scrubVelocity: 0,
    halfWidth: 0,
    initialized: false,
  });

  const dragState = useRef({
    active: false,
    pointerId: -1,
    startX: 0,
    lastX: 0,
    lastTime: 0,
    offsetStart: 0,
    scrollStart: 0,
    moved: false,
  });

  const interactionRef = useRef({
    paused: false,
    revealed,
    prefersReducedMotion: false,
  });
  const reducedMotionQueryRef = useRef<MediaQueryList | null>(null);

  useEffect(() => {
    interactionRef.current.paused =
      isStripHovered || hoveredProject !== null || isDragging || isFocusedWithin;
    interactionRef.current.revealed = revealed;
    interactionRef.current.prefersReducedMotion = prefersReducedMotion;
  }, [isStripHovered, hoveredProject, isDragging, isFocusedWithin, revealed, prefersReducedMotion]);

  // Respect prefers-reduced-motion dynamically
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedMotionQueryRef.current = mediaQuery;
    const syncPreference = () => setPrefersReducedMotion(mediaQuery.matches);
    syncPreference();
    mediaQuery.addEventListener('change', syncPreference);
    return () => {
      mediaQuery.removeEventListener('change', syncPreference);
      reducedMotionQueryRef.current = null;
    };
  }, []);

  const isCoarsePointerRef = useRef(false);
  const isInViewportRef = useRef(true);

  useEffect(() => {
    const coarseMq = window.matchMedia('(pointer: coarse)');
    const syncCoarse = () => {
      isCoarsePointerRef.current = coarseMq.matches;
    };
    syncCoarse();
    coarseMq.addEventListener('change', syncCoarse);
    return () => coarseMq.removeEventListener('change', syncCoarse);
  }, []);

  useEffect(() => {
    const el = reelContainerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) isInViewportRef.current = entry.isIntersecting;
      },
      { rootMargin: '120px 0px', threshold: 0.01 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const applyTransform = useCallback((offsetPx: number) => {
    const track = trackRef.current;
    if (!track) return;
    track.style.transform = `translate3d(${offsetPx.toFixed(2)}px, 0, 0)`;
  }, []);

  const applyMotionBlur = useCallback((velocityPxPerSec: number) => {
    const container = reelContainerRef.current;
    if (!container) return;
    const isReduced =
      interactionRef.current.prefersReducedMotion ||
      isCoarsePointerRef.current ||
      Boolean(reducedMotionQueryRef.current?.matches);
    const blurPx = isReduced ? 0 : calculateMotionBlurPx(velocityPxPerSec);
    if (blurPx <= 0.05) {
      if (container.style.filter !== 'none') {
        container.style.filter = 'none';
      }
    } else {
      container.style.filter = `blur(${blurPx.toFixed(2)}px)`;
    }
  }, []);

  // Measure the duplicated filmstrip half-width accurately with ResizeObserver
  useEffect(() => {
    if (prefersReducedMotion) return;
    const halfEl = firstHalfRef.current;
    if (!halfEl) return;

    const updateHalfWidth = () => {
      const measured = halfEl.getBoundingClientRect().width;
      if (measured <= 0) return;
      const state = marqueeStateRef.current;
      state.halfWidth = measured;
      if (!state.initialized) {
        // Start at -50% (-halfWidth) so Copy B aligns Frame 01 at x=0 and glides left->right toward 0%
        state.offsetPx = -measured;
        state.initialized = true;
      } else {
        state.offsetPx = wrapMarqueeOffset(state.offsetPx, measured);
      }
      applyTransform(state.offsetPx);
    };

    updateHalfWidth();

    const observer = new ResizeObserver(updateHalfWidth);
    observer.observe(halfEl);
    return () => observer.disconnect();
  }, [applyTransform, prefersReducedMotion, projects.length]);

  // 60fps seamless rAF loop (-50% -> 0%, left-to-right) with smooth deceleration on hover/drag
  useEffect(() => {
    if (prefersReducedMotion) {
      applyMotionBlur(0);
      return;
    }

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      if (reducedMotionQueryRef.current?.matches) {
        setPrefersReducedMotion(true);
        applyMotionBlur(0);
        return;
      }

      const dtSeconds = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (document.hidden || !isInViewportRef.current) {
        rafId = window.requestAnimationFrame(tick);
        return;
      }

      const state = marqueeStateRef.current;
      const { paused, revealed: isRevealed } = interactionRef.current;

      if (state.halfWidth > 0 && isRevealed) {
        const targetVelocity = paused ? 0 : FILMSTRIP_BASE_SPEED_PX_PER_SEC;

        if (!dragState.current.active) {
          const prevOffset = state.offsetPx;
          const next = advanceMarqueeFrame({
            offsetPx: state.offsetPx,
            velocity: state.velocity,
            targetVelocity,
            halfWidth: state.halfWidth,
            dtSeconds,
          });
          state.offsetPx = next.offsetPx;
          state.velocity = next.velocity;
          state.scrubVelocity = stepMarqueeVelocity(state.scrubVelocity, 0, dtSeconds, 10);

          const rawDelta = Math.abs(next.offsetPx - prevOffset);
          const wrappedDelta = Math.min(rawDelta, Math.abs(state.halfWidth - rawDelta));
          const isStripMoving = wrappedDelta > 0.01 || Math.abs(state.scrubVelocity) > 1;

          applyTransform(state.offsetPx);
          if (!isStripMoving) {
            applyMotionBlur(0);
          } else {
            const activeVelocity =
              Math.abs(state.scrubVelocity) > Math.abs(state.velocity)
                ? state.scrubVelocity
                : state.velocity;
            applyMotionBlur(activeVelocity);
          }
        } else {
          state.velocity = 0;
          state.scrubVelocity = stepMarqueeVelocity(state.scrubVelocity, 0, dtSeconds, 14);
          applyMotionBlur(Math.abs(state.scrubVelocity) > 1 ? state.scrubVelocity : 0);
        }
      } else {
        applyMotionBlur(0);
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [applyMotionBlur, applyTransform, prefersReducedMotion]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Allow primary mouse button or touch drag to scrub the 35mm filmstrip manually
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    if (prefersReducedMotion) {
      const container = reducedMotionTrackRef.current;
      if (!container || e.pointerType !== 'mouse') return;
      dragState.current = {
        active: true,
        pointerId: e.pointerId,
        startX: e.clientX,
        lastX: e.clientX,
        lastTime: performance.now(),
        offsetStart: 0,
        scrollStart: container.scrollLeft,
        moved: false,
      };
      setIsDragging(true);
      return;
    }

    dragState.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      lastX: e.clientX,
      lastTime: performance.now(),
      offsetStart: marqueeStateRef.current.offsetPx,
      scrollStart: 0,
      moved: false,
    };
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragState.current.active) return;

    const dx = e.clientX - dragState.current.startX;
    if (Math.abs(dx) > 5) dragState.current.moved = true;

    if (prefersReducedMotion) {
      const container = reducedMotionTrackRef.current;
      if (!container) return;
      container.scrollLeft = dragState.current.scrollStart - dx * 1.15;
      return;
    }

    const { halfWidth } = marqueeStateRef.current;
    if (halfWidth <= 0) return;

    const now = performance.now();
    const dt = Math.max((now - dragState.current.lastTime) / 1000, 0.008);
    const stepDx = e.clientX - dragState.current.lastX;
    dragState.current.lastX = e.clientX;
    dragState.current.lastTime = now;

    const nextOffset = wrapMarqueeOffset(dragState.current.offsetStart + dx * 1.05, halfWidth);
    marqueeStateRef.current.offsetPx = nextOffset;
    marqueeStateRef.current.velocity = 0;
    marqueeStateRef.current.scrubVelocity = (stepDx * 1.05) / dt;
    applyTransform(nextOffset);
    applyMotionBlur(marqueeStateRef.current.scrubVelocity);
  };

  const handlePointerEnd = () => {
    if (!dragState.current.active) return;
    dragState.current.active = false;
    setIsDragging(false);
    window.setTimeout(() => {
      dragState.current.moved = false;
    }, 50);
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (prefersReducedMotion) {
      const container = reducedMotionTrackRef.current;
      if (!container) return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      if (e.shiftKey) {
        e.preventDefault();
        container.scrollLeft += e.deltaY;
      }
      return;
    }

    // Horizontal trackpad swipe or Shift+Wheel scrubs the marquee smoothly
    const delta =
      Math.abs(e.deltaX) > Math.abs(e.deltaY)
        ? e.deltaX
        : e.shiftKey
          ? e.deltaY
          : 0;
    if (delta === 0) return;

    if (e.shiftKey) {
      e.preventDefault();
    }

    const { halfWidth } = marqueeStateRef.current;
    if (halfWidth <= 0) return;
    const nextOffset = wrapMarqueeOffset(marqueeStateRef.current.offsetPx - delta, halfWidth);
    marqueeStateRef.current.offsetPx = nextOffset;
    marqueeStateRef.current.velocity = 0;
    marqueeStateRef.current.scrubVelocity = Math.max(
      -600,
      Math.min(600, marqueeStateRef.current.scrubVelocity - delta * 14),
    );
    applyTransform(nextOffset);
    applyMotionBlur(marqueeStateRef.current.scrubVelocity);
  };

  const activeTimecode = hoveredProject ? hoveredProject.timecode : '00:00:24:00';
  const activeCaption = hoveredProject
    ? `${hoveredProject.shortIndex} / ${hoveredProject.title.toUpperCase()} — ${hoveredProject.shortLabel[locale]}`
    : t.hero.filmstripDefaultCaption;

  const renderSprocketRow = (keyPrefix: string) => (
    <div
      aria-hidden="true"
      className="flex w-full items-center justify-around py-1.5"
    >
      {Array.from({ length: SPROCKET_COUNT }).map((_, i) => (
        <span
          key={`${keyPrefix}-${i}`}
          className="h-2 w-3.5 shrink-0 rounded-[2px] border border-white/[0.1] bg-[#060607]"
        />
      ))}
    </div>
  );

  const renderProjectFrames = (isDuplicate: boolean) =>
    projects.map((project, index) => {
      const frameKey = `${isDuplicate ? 'dup' : 'pri'}-${project.id}`;
      const isHovered = hoveredProject?.id === project.id;
      const isActiveFrame = hoveredFrameKey === frameKey;
      const runtimeLabel = getProjectRuntimeLabel(projects, index);
      return (
        <button
          key={frameKey}
          type="button"
          data-cursor="scene"
          tabIndex={isDuplicate ? -1 : undefined}
          onMouseEnter={() => {
            setHoveredFrameKey(frameKey);
            onHoverProject(project);
            playHoverTick(audioEnabled);
          }}
          onMouseLeave={() => {
            setHoveredFrameKey(null);
            onHoverProject(null);
          }}
          onFocus={() => {
            setHoveredFrameKey(frameKey);
            onHoverProject(project);
          }}
          onBlur={() => {
            setHoveredFrameKey(null);
            onHoverProject(null);
          }}
          onClick={() => {
            if (dragState.current.moved) return;
            onSelectProject(project);
          }}
          className={cn(
            'group relative shrink-0 w-[238px] sm:w-[258px] lg:w-[272px] text-left transition-all duration-400 ease-optical cursor-pointer focus:outline-none',
            isHovered ? '-translate-y-1.5' : 'translate-y-0',
          )}
        >
          {/* Frame edge code header */}
          <div className="mb-1 flex items-center justify-between font-mono-tabular text-[9px] tracking-[0.2em] text-[#9A968E]/80">
            <span className={cn(isHovered && 'text-[#D98A3C]')}>
              {project.frameCode} · {project.shortIndex}
            </span>
            <span>{project.year}</span>
          </div>

          {/* 16:9 Cinema Frame Container */}
          <div
            className={cn(
              'relative aspect-[16/9] w-full overflow-hidden border transition-all duration-400 ease-optical',
              isHovered
                ? 'border-[#D98A3C] shadow-[0_12px_30px_-12px_rgba(217,138,60,0.48)]'
                : 'border-white/[0.11] group-hover:border-[#C26D2D]/80',
            )}
          >
            <ProjectVisualArt
              project={project}
              compact
              deferred={!revealed}
              videoMode="ondemand"
              videoActive={isActiveFrame}
              className="h-full w-full transition-transform duration-700 ease-optical group-hover:scale-[1.04]"
            />

            {/* Subtle Bottom Caption Overlay inside Frame */}
            <div className="absolute inset-x-0 bottom-0 z-30 flex items-end justify-between gap-2 p-2.5">
              <div className="min-w-0">
                <p className="truncate font-serif text-[16px] leading-tight text-[#F4F1EA]">
                  {project.title}
                </p>
                <p className="truncate font-mono-tabular text-[9px] tracking-[0.14em] text-[#D98A3C]/90">
                  {project.shortLabel[locale]}
                </p>
              </div>
              <span className="flex h-6 w-6 shrink-0 items-center justify-center border border-white/15 bg-[#0A0A0B]/70 text-[#F4F1EA] transition-colors duration-300 group-hover:border-[#D98A3C] group-hover:text-[#D98A3C]">
                <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
              </span>
            </div>
          </div>

          {/* Frame edge code footer: Calculated Total Runtime */}
          <div className="mt-1 flex items-center justify-between gap-2 font-mono-tabular text-[9px] tracking-[0.18em] text-[#9A968E]/80">
            <span className="uppercase">{t.hero.filmstripTotalRuntime}</span>
            <span
              className={cn(
                'transition-colors duration-300',
                isHovered ? 'text-[#D98A3C]' : 'text-[#F4F1EA]/75',
              )}
            >
              {runtimeLabel}
            </span>
          </div>
        </button>
      );
    });

  return (
    <div
      className={cn(
        'relative w-full transition-all duration-1000 ease-optical',
        revealed ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0',
      )}
      style={{ transitionDelay: revealed ? '260ms' : '0ms' }}
    >
      {/* Top optical edge markings */}
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2 px-1 font-mono-tabular text-[10px] tracking-[0.2em] text-[#9A968E]">
        <div className="flex items-center gap-3">
          <span className="text-[#D98A3C]">{t.hero.filmstripEdgeLeft}</span>
          <span className="hidden text-white/20 sm:inline">|</span>
          <span className="hidden sm:inline">{t.hero.filmstripHint}</span>
        </div>
        <div className="flex items-center gap-2 text-[#F4F1EA]/80">
          <span className="text-[#9A968E]">TC</span>
          <span>{activeTimecode}</span>
        </div>
      </div>

      {/* Authentic 35mm Analog Film Negative Strip */}
      <div
        ref={reelContainerRef}
        data-testid="filmstrip-reel"
        data-cursor="reel"
        onMouseEnter={() => setIsStripHovered(true)}
        onMouseLeave={() => {
          setIsStripHovered(false);
          onHoverProject(null);
          handlePointerEnd();
        }}
        onFocusCapture={(e) => {
          if (e.target instanceof HTMLElement && e.target.matches(':focus-visible')) {
            setIsFocusedWithin(true);
          }
        }}
        onBlurCapture={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
            setIsFocusedWithin(false);
          }
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onWheel={handleWheel}
        className={cn(
          'relative overflow-hidden border-y border-white/[0.1] bg-[#0D0D0F]/95 shadow-[0_24px_60px_-28px_rgba(0,0,0,0.9)] touch-pan-y',
          isDragging ? 'cursor-grabbing select-none' : 'cursor-grab',
        )}
      >
        {prefersReducedMotion ? (
          /* Reduced-motion fallback: static horizontally scrollable 35mm strip */
          <div
            ref={reducedMotionTrackRef}
            className="no-scrollbar overflow-x-auto"
            style={{ WebkitOverflowScrolling: 'touch' }}
          >
            <div className="flex w-max flex-col px-3 sm:px-4">
              <div className="border-b border-white/[0.06]">{renderSprocketRow('rm-top')}</div>
              <div className="flex gap-3 py-3 sm:gap-4 sm:py-3.5">
                {renderProjectFrames(false)}
              </div>
              <div className="border-t border-white/[0.06]">{renderSprocketRow('rm-bot')}</div>
            </div>
          </div>
        ) : (
          /* Seamless Infinite Marquee Track (-50% -> 0%, left-to-right) with synchronized sprockets */
          <div
            ref={trackRef}
            data-testid="filmstrip-marquee-track"
            className="flex w-max will-change-transform"
          >
            {/* Copy A (primary accessible strip) */}
            <div ref={firstHalfRef} className="flex shrink-0 flex-col">
              <div className="border-b border-white/[0.06]">
                {renderSprocketRow('a-top')}
              </div>
              <div className="flex gap-3 py-3 pr-3 sm:gap-4 sm:py-3.5 sm:pr-4">
                {renderProjectFrames(false)}
              </div>
              <div className="border-t border-white/[0.06]">
                {renderSprocketRow('a-bot')}
              </div>
            </div>

            {/* Copy B (seamless mirror half for -50% -> 0% loop) */}
            <div aria-hidden="true" className="flex shrink-0 flex-col">
              <div className="border-b border-white/[0.06]">
                {renderSprocketRow('b-top')}
              </div>
              <div className="flex gap-3 py-3 pr-3 sm:gap-4 sm:py-3.5 sm:pr-4">
                {renderProjectFrames(true)}
              </div>
              <div className="border-t border-white/[0.06]">
                {renderSprocketRow('b-bot')}
              </div>
            </div>
          </div>
        )}

        {/* Subtle side edge optical vignette so frames enter & exit smoothly */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-20 w-8 bg-gradient-to-r from-[#0A0A0B]/70 to-transparent sm:w-12"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-20 w-8 bg-gradient-to-l from-[#0A0A0B]/70 to-transparent sm:w-12"
        />
      </div>

      {/* Live Hover Caption Readout */}
      <div className="mt-2.5 flex items-center justify-between gap-3 px-1 font-mono-tabular text-[10px] sm:text-[11px] tracking-[0.18em]">
        <div className="flex min-w-0 items-center gap-2">
          <span
            className="h-1.5 w-1.5 shrink-0 rounded-full transition-colors duration-300"
            style={{
              backgroundColor: hoveredProject ? hoveredProject.ambientColor : '#9A968E',
            }}
          />
          <span className="truncate text-[#F4F1EA]/90">{activeCaption}</span>
        </div>
        <span className="shrink-0 text-[#9A968E]">
          {hoveredProject ? hoveredProject.sceneNumber : t.hero.filmstripFramesCount}
        </span>
      </div>
    </div>
  );
}
