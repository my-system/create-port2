'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import {
  playFallbackIrisChord,
  playFocusShutter,
  playSwitchClick,
  preloadFocusShutter,
} from '../utils/audio';
import { cn } from '../utils/cn';

interface CinemaIntroProps {
  audioEnabled: boolean;
  onToggleAudio: () => void;
  onHeroReveal: () => void;
  onComplete: () => void;
}

type IntroPhase = 'standby' | 'entering' | 'settling';
type ShutterStage = 'idle' | 'closing' | 'closed' | 'opening' | 'done';

function formatTimecode24(seconds: number): string {
  const safe = Math.max(0, seconds);
  const totalFrames = Math.floor(safe * 24);
  const frames = totalFrames % 24;
  const totalSeconds = Math.floor(totalFrames / 24);
  const secs = totalSeconds % 60;
  const mins = Math.floor(totalSeconds / 60) % 60;
  const hours = Math.floor(totalSeconds / 3600) % 24;

  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(hours)}:${pad(mins)}:${pad(secs)}:${pad(frames)}`;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function easeOutExpo(t: number): number {
  return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);
}

export function CinemaIntro({
  audioEnabled,
  onToggleAudio,
  onHeroReveal,
  onComplete,
}: CinemaIntroProps) {
  const { locale, toggleLocale, t } = useLanguage();

  const [phase, setPhase] = useState<IntroPhase>('standby');
  const [shutterStage, setShutterStage] = useState<ShutterStage>('idle');
  const [idleHidden, setIdleHidden] = useState(false);
  const [useFallback, setUseFallback] = useState(false);
  const [timecode, setTimecode] = useState('00:00:00:00');
  const [currentTime, setCurrentTime] = useState(0);
  const [showGlint, setShowGlint] = useState(false);

  const idleVideoRef = useRef<HTMLVideoElement | null>(null);
  const enterVideoRef = useRef<HTMLVideoElement | null>(null);
  const reticleRef = useRef<HTMLDivElement | null>(null);

  const phaseRef = useRef<IntroPhase>('standby');
  const heroRevealedRef = useRef(false);
  const completedRef = useRef(false);
  const fallbackStartRef = useRef<number | null>(null);
  const idleStartRef = useRef<number | null>(null);
  const timersRef = useRef<number[]>([]);
  const playingCleanupRef = useRef<(() => void) | null>(null);

  const registerTimer = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  const clearPendingAsync = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    playingCleanupRef.current?.();
    playingCleanupRef.current = null;
  }, []);

  useEffect(() => {
    preloadFocusShutter();
    return () => clearPendingAsync();
  }, [clearPendingAsync]);

  // Magnetic spring state for optical focus brackets
  const pointerTargetRef = useRef({ x: 0, y: 0 });
  const pointerCurrentRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  // Keep enterVideo mute state synchronized dynamically with AUDIO toggle
  useEffect(() => {
    const enterVid = enterVideoRef.current;
    if (enterVid && phaseRef.current !== 'standby') {
      enterVid.muted = !audioEnabled;
    }
  }, [audioEnabled]);

  const finishIntro = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    clearPendingAsync();
    if (!heroRevealedRef.current) {
      heroRevealedRef.current = true;
      onHeroReveal();
    }
    idleVideoRef.current?.pause();
    enterVideoRef.current?.pause();
    onComplete();
  }, [clearPendingAsync, onComplete, onHeroReveal]);

  const handleSkip = useCallback(() => {
    playSwitchClick(audioEnabled, false);
    finishIntro();
  }, [audioEnabled, finishIntro]);

  const triggerFocus = useCallback(() => {
    if (phaseRef.current !== 'standby') return;

    playFocusShutter(audioEnabled);
    phaseRef.current = 'entering';
    setPhase('entering');
    setShowGlint(true);
    setShutterStage('closing');

    const enterVid = enterVideoRef.current;
    const idleVid = idleVideoRef.current;

    const openCurtainsAfterSwap = () => {
      // Brief authentic 35mm SLR mirror-blackout hold (~55ms) before curtains snap open
      registerTimer(() => {
        setShutterStage('opening');
        registerTimer(() => {
          setShutterStage('done');
        }, 340);
      }, 55);
    };

    if (useFallback || !enterVid) {
      registerTimer(() => {
        setShutterStage('closed');
        fallbackStartRef.current = performance.now();
        setIdleHidden(true);
        playFallbackIrisChord(audioEnabled);
        openCurtainsAfterSwap();
      }, 95);
      return;
    }

    // Swap idleVideo -> enterVideo completely hidden behind the closed mechanical shutter curtains
    registerTimer(() => {
      setShutterStage('closed');
      try {
        enterVid.currentTime = 0;
        enterVid.muted = !audioEnabled;

        let swapped = false;
        const completeSwap = () => {
          if (swapped) return;
          swapped = true;
          setIdleHidden(true);
          idleVid?.pause();
          openCurtainsAfterSwap();
        };

        if (typeof enterVid.requestVideoFrameCallback === 'function') {
          enterVid.requestVideoFrameCallback(() => {
            completeSwap();
          });
        } else {
          const onPlaying = () => {
            enterVid.removeEventListener('playing', onPlaying);
            playingCleanupRef.current = null;
            window.requestAnimationFrame(completeSwap);
          };
          enterVid.addEventListener('playing', onPlaying);
          playingCleanupRef.current = () => enterVid.removeEventListener('playing', onPlaying);
        }

        // Safety fallback so curtains always open promptly even on slow decoders
        registerTimer(completeSwap, 180);

        const playPromise = enterVid.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(() => {
            enterVid.muted = true;
            enterVid.play().catch(() => {
              setUseFallback(true);
              fallbackStartRef.current = performance.now();
              playFallbackIrisChord(audioEnabled);
              completeSwap();
            });
          });
        }
      } catch {
        setUseFallback(true);
        fallbackStartRef.current = performance.now();
        playFallbackIrisChord(audioEnabled);
        setIdleHidden(true);
        openCurtainsAfterSwap();
      }
    }, 95);
  }, [audioEnabled, registerTimer, useFallback]);

  // Keyboard shortcuts during intro (Space / Enter to trigger focus when no HUD control is focused, Escape to skip)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (e.code === 'Space' || e.code === 'Enter') {
        if (target?.closest('button, a, input, textarea, [role="button"]')) {
          return;
        }
        if (phaseRef.current === 'standby') {
          e.preventDefault();
          triggerFocus();
        }
      } else if (e.code === 'Escape') {
        e.preventDefault();
        handleSkip();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [triggerFocus, handleSkip]);

  // Subtle magnetic cursor tracking for corner optical focus brackets
  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      pointerTargetRef.current = { x: nx * 18, y: ny * 12 };
    };
    const onPointerLeave = () => {
      pointerTargetRef.current = { x: 0, y: 0 };
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
    };
  }, []);

  // Exact rAF loop: drives live 24fps HUD timecode, magnetic spring damping, and enterVideo.currentTime choreography
  useEffect(() => {
    let rafId = 0;

    const tick = (now: number) => {
      if (document.hidden && phaseRef.current === 'standby') {
        rafId = window.requestAnimationFrame(tick);
        return;
      }

      // Smooth spring damping for reticle
      const cur = pointerCurrentRef.current;
      const tgt =
        phaseRef.current === 'standby' ? pointerTargetRef.current : { x: 0, y: 0 };
      cur.x += (tgt.x - cur.x) * 0.08;
      cur.y += (tgt.y - cur.y) * 0.08;

      if (reticleRef.current) {
        reticleRef.current.style.transform = `translate3d(${cur.x.toFixed(2)}px, ${cur.y.toFixed(2)}px, 0)`;
      }

      if (phaseRef.current === 'standby') {
        if (idleStartRef.current === null) idleStartRef.current = now;
        const idleElapsed = (now - idleStartRef.current) / 1000;
        setTimecode(formatTimecode24(idleElapsed));
      } else {
        let tSec = 0;
        const enterVid = enterVideoRef.current;

        if (useFallback || fallbackStartRef.current !== null) {
          if (fallbackStartRef.current === null) fallbackStartRef.current = now;
          tSec = (now - fallbackStartRef.current) / 1000;
        } else if (enterVid) {
          tSec = enterVid.currentTime;
        }

        setCurrentTime(tSec);
        setTimecode(formatTimecode24(tSec));

        // 3.20s – 4.30s: Trigger Hero Stage entrance behind/above the silky amber bloom
        if (tSec >= 3.2 && !heroRevealedRef.current) {
          heroRevealedRef.current = true;
          onHeroReveal();
        }

        // 5.00s+: Begin final crossfade to permanent CSS studio backdrop
        if (tSec >= 5.0 && phaseRef.current !== 'settling') {
          phaseRef.current = 'settling';
          setPhase('settling');
        }

        // Complete & unmount cleanly once crossfade settles (5.85s)
        if (tSec >= 5.85) {
          finishIntro();
          return;
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [finishIntro, onHeroReveal, useFallback]);

  // Derived frame-synced optical values directly from enterVideo.currentTime
  const isStandby = phase === 'standby';

  // 0.00s -> 1.20s: rack focus blur(7px) -> blur(0px)
  const focusProgress = isStandby ? 0 : easeOutExpo(clamp01(currentTime / 1.2));
  const titleBlurPx = (1 - focusProgress) * 7;

  // 1.50s -> 2.20s: plunge scale 1 -> 1.14 and opacity 1 -> 0
  const plungeProgress = isStandby
    ? 0
    : easeOutExpo(clamp01((currentTime - 1.5) / 0.7));
  const plungeScale = 1 + plungeProgress * 0.14;
  const viewfinderOpacity = 1 - plungeProgress;

  // 5.00s -> 5.85s: crossfade entire intro video container into permanent #0A0A0B + amber studio backdrop
  const settleFade = isStandby ? 0 : clamp01((currentTime - 5.0) / 0.85);
  const videoLayerOpacity = 1 - settleFade;

  // Procedural 9-blade SVG iris fallback progress (used only if local MP4s fail)
  const fallbackIrisOpen = isStandby ? 0 : easeOutExpo(clamp01(currentTime / 2.2));
  const fallbackBloom = isStandby
    ? 0
    : Math.sin(clamp01((currentTime - 2.1) / 2.6) * Math.PI);

  const isHeroStageActive = !isStandby && currentTime >= 3.2;

  return (
    <>
      {/* DUAL-VIDEO STACKED FULL-BLEED LAYER (z-20 so Hero z-30 & Navbar z-40 reveal visibly over the 3.20s+ amber bloom) */}
      <div
        aria-hidden={isHeroStageActive}
        className={cn(
          'fixed inset-0 z-20 overflow-hidden bg-[#0A0A0B] select-none will-change-[opacity]',
          isHeroStageActive ? 'pointer-events-none' : 'pointer-events-auto',
        )}
        style={{ opacity: videoLayerOpacity }}
      >
        {!useFallback ? (
          <>
            {/* Bottom Layer (z-10): intro-enter.mp4 settles with subtle optical rack-focus momentum as shutter opens */}
            <video
              ref={enterVideoRef}
              src="/videos/intro-enter.mp4"
              preload="auto"
              playsInline
              muted={!audioEnabled}
              onEnded={finishIntro}
              onError={() => setUseFallback(true)}
              className="fixed inset-0 z-10 h-full w-full object-cover object-center transition-[transform,filter] duration-[360ms] ease-optical will-change-transform"
              style={{
                transform:
                  shutterStage === 'opening' || shutterStage === 'done'
                    ? 'scale(1)'
                    : 'scale(1.045)',
                filter:
                  shutterStage === 'opening' || shutterStage === 'done'
                    ? 'blur(0px)'
                    : 'blur(3.5px)',
              }}
            />

            {/* Top Layer (z-20): intro-idle.mp4 subtly pulls in as shutter closes, then hides behind closed curtains */}
            <video
              ref={idleVideoRef}
              src="/videos/intro-idle.mp4"
              autoPlay
              loop
              muted
              playsInline
              onError={() => setUseFallback(true)}
              className="fixed inset-0 z-20 h-full w-full object-cover object-center transition-[transform,filter] duration-[100ms] ease-optical will-change-transform"
              style={{
                opacity: idleHidden ? 0 : 1,
                transform: shutterStage === 'closing' ? 'scale(1.035)' : 'scale(1)',
                filter: shutterStage === 'closing' ? 'blur(2.5px)' : 'blur(0px)',
              }}
            />
          </>
        ) : (
          /* Graceful Procedural 9-Blade Cinema Iris Fallback */
          <div className="fixed inset-0 z-10 flex items-center justify-center bg-[#0A0A0B]">
            <div
              className="absolute inset-0 transition-opacity duration-500"
              style={{
                background:
                  'radial-gradient(circle at 74% 18%, rgba(217,138,60,0.34), rgba(194,109,45,0.12) 34%, rgba(10,10,11,0.98) 72%)',
                opacity: 0.25 + fallbackBloom * 0.75,
              }}
            />
            <svg
              viewBox="0 0 600 600"
              className="h-[min(86vw,86vh)] w-[min(86vw,86vh)] will-change-transform"
              style={{
                transform: `scale(${1 + fallbackIrisOpen * 1.45}) rotate(${fallbackIrisOpen * 42}deg)`,
                opacity: Math.max(0, 1 - clamp01((currentTime - 2.3) / 1.1)),
              }}
              aria-hidden="true"
            >
              <circle cx="300" cy="300" r="285" stroke="#F4F1EA" strokeOpacity="0.14" strokeWidth="1.5" fill="none" />
              <circle cx="300" cy="300" r="252" stroke="#D98A3C" strokeOpacity="0.22" strokeWidth="1" strokeDasharray="4 8" fill="none" />
              {Array.from({ length: 9 }).map((_, idx) => {
                const angle = idx * 40;
                const bladeSpread = 34 + fallbackIrisOpen * 145;
                return (
                  <g key={idx} transform={`rotate(${angle} 300 300)`}>
                    <path
                      d={`M300 ${300 - bladeSpread} L445 ${120 - fallbackIrisOpen * 40} L510 245 Z`}
                      fill="#121214"
                      stroke="rgba(244,241,234,0.18)"
                      strokeWidth="1.2"
                    />
                  </g>
                );
              })}
              <circle
                cx="300"
                cy="300"
                r={36 + fallbackIrisOpen * 185}
                fill="none"
                stroke="#D98A3C"
                strokeOpacity="0.45"
                strokeWidth="1.25"
              />
            </svg>
            <div className="pointer-events-none absolute bottom-16 left-1/2 -translate-x-1/2 font-mono-tabular text-[10px] tracking-[0.26em] text-[#9A968E]/70">
              {t.intro.fallbackNote}
            </div>
          </div>
        )}

        {/* Subtle editorial vignette to guarantee crisp HUD contrast over video */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-25"
          style={{
            background:
              'radial-gradient(circle at center, rgba(10,10,11,0.12) 0%, rgba(10,10,11,0.62) 100%)',
          }}
        />

        {/* 35mm Focal-Plane Mechanical Shutter Curtains (mounted in idle so closing animates smoothly from edges) */}
        {shutterStage !== 'done' && (
          <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-30 overflow-hidden">
            {/* Upper Mechanical Curtain */}
            <div
              className="absolute inset-x-0 top-0 h-1/2 border-b border-[#D98A3C]/25 bg-[#060607] will-change-transform"
              style={{
                transform:
                  shutterStage === 'closing' || shutterStage === 'closed'
                    ? 'translate3d(0, 0%, 0)'
                    : 'translate3d(0, -102%, 0)',
                transition:
                  shutterStage === 'closing'
                    ? 'transform 95ms cubic-bezier(0.22, 1, 0.36, 1)'
                    : shutterStage === 'opening'
                      ? 'transform 240ms cubic-bezier(0.16, 1, 0.3, 1)'
                      : 'none',
              }}
            />
            {/* Lower Mechanical Curtain */}
            <div
              className="absolute inset-x-0 bottom-0 h-1/2 border-t border-[#D98A3C]/25 bg-[#060607] will-change-transform"
              style={{
                transform:
                  shutterStage === 'closing' || shutterStage === 'closed'
                    ? 'translate3d(0, 0%, 0)'
                    : 'translate3d(0, 102%, 0)',
                transition:
                  shutterStage === 'closing'
                    ? 'transform 95ms cubic-bezier(0.22, 1, 0.36, 1)'
                    : shutterStage === 'opening'
                      ? 'transform 240ms cubic-bezier(0.16, 1, 0.3, 1)'
                      : 'none',
              }}
            />
            {/* Whisper-subtle warm optical aperture seam flash as curtains part */}
            <div
              className="absolute inset-0 transition-opacity duration-200 ease-out"
              style={{
                background:
                  'radial-gradient(circle at center, rgba(217,138,60,0.22) 0%, rgba(217,138,60,0.06) 36%, transparent 72%)',
                opacity: shutterStage === 'closed' ? 0.85 : shutterStage === 'closing' ? 0.25 : 0,
              }}
            />
          </div>
        )}
      </div>

      {/* VIEWFINDER HUD + CENTER OPTICAL RETICLE (z-50; scales 1 -> 1.14 & fades during 1.50s - 2.20s) */}
      <div
        role="dialog"
        aria-modal={!isHeroStageActive}
        aria-label="35mm Cinema Lens Intro"
        className="fixed inset-0 z-50 flex flex-col justify-between p-5 select-none sm:p-8 md:p-10 will-change-transform"
        style={{
          opacity: viewfinderOpacity,
          transform: `scale(${plungeScale.toFixed(4)})`,
          pointerEvents: viewfinderOpacity < 0.08 ? 'none' : 'auto',
        }}
      >
        {/* TOP CORNER CINEMA HUD */}
        <div className="flex items-start justify-between gap-3">
          {/* Top-Left: Pulsing REC dot + live 24fps timecode */}
          <div className="flex items-center gap-2.5 pt-1">
            <span className="h-2 w-2 rounded-full bg-[#E5484D] animate-rec-dot" />
            <span className="font-mono-tabular text-[11px] font-medium tracking-[0.2em] text-[#F4F1EA]">
              REC
            </span>
            <span className="text-[#9A968E]/50">·</span>
            <span className="font-mono-tabular text-[11px] tracking-[0.16em] text-[#F4F1EA]/85">
              {timecode}
            </span>
          </div>

          {/* Top-Right: AUDIO toggle + [ SKIP ] + EN/ID pill */}
          <div className="flex flex-wrap items-center justify-end gap-1.5 sm:gap-2.5">
            <button
              type="button"
              onClick={() => {
                playSwitchClick(true, !audioEnabled);
                onToggleAudio();
              }}
              className="inline-flex min-h-[44px] items-center gap-1.5 border border-white/12 bg-[#0A0A0B]/55 px-3 font-mono-tabular text-[10px] tracking-[0.16em] text-[#F4F1EA] backdrop-blur-xs transition-colors duration-300 ease-optical hover:border-[#D98A3C]/70 hover:text-[#D98A3C] cursor-pointer"
            >
              {audioEnabled ? (
                <Volume2 className="h-3.5 w-3.5 text-[#D98A3C]" strokeWidth={1.5} />
              ) : (
                <VolumeX className="h-3.5 w-3.5 text-[#9A968E]" strokeWidth={1.5} />
              )}
              <span>{audioEnabled ? t.intro.audioOn : t.intro.audioOff}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                playSwitchClick(audioEnabled, true);
                toggleLocale();
              }}
              aria-label="Switch language EN / ID"
              className="inline-flex min-h-[44px] items-center border border-white/12 bg-[#0A0A0B]/55 px-3 font-mono-tabular text-[10px] tracking-[0.18em] text-[#F4F1EA] backdrop-blur-xs transition-colors duration-300 ease-optical hover:border-[#D98A3C]/70 cursor-pointer"
            >
              <span className={locale === 'en' ? 'text-[#D98A3C]' : 'text-[#9A968E]'}>EN</span>
              <span className="mx-1 text-white/25">/</span>
              <span className={locale === 'id' ? 'text-[#D98A3C]' : 'text-[#9A968E]'}>ID</span>
            </button>

            <button
              type="button"
              onClick={handleSkip}
              className="inline-flex min-h-[44px] items-center border border-white/12 bg-[#0A0A0B]/55 px-3 font-mono-tabular text-[10px] tracking-[0.2em] text-[#9A968E] backdrop-blur-xs transition-colors duration-300 ease-optical hover:border-[#F4F1EA]/50 hover:text-[#F4F1EA] cursor-pointer"
            >
              [ {t.intro.skip} ]
            </button>
          </div>
        </div>

        {/* CENTER OPTICAL FOCUS STAGE (clicking anywhere on the center screen also triggers focus lock) */}
        <div
          onClick={() => {
            if (isStandby) triggerFocus();
          }}
          className={cn(
            'relative flex flex-1 items-center justify-center',
            isStandby && 'cursor-pointer',
          )}
        >
          <div
            ref={reticleRef}
            className="relative flex flex-col items-center justify-center will-change-transform"
          >
            {/* Optical Corner Focus Brackets framing YUSUF */}
            <div
              className="relative flex items-center justify-center transition-all duration-700 ease-optical"
              style={{
                padding: isStandby ? '2.2rem 3.4rem' : '1.45rem 2.45rem',
              }}
            >
              {/* Top-Left Bracket */}
              <span
                aria-hidden="true"
                className={cn(
                  'pointer-events-none absolute top-0 left-0 h-6 w-6 border-t-[1.5px] border-l-[1.5px] transition-colors duration-500',
                  isStandby
                    ? 'border-[#F4F1EA]/60'
                    : 'border-[#D98A3C] shadow-[0_0_14px_rgba(217,138,60,0.45)]',
                )}
              />
              {/* Top-Right Bracket */}
              <span
                aria-hidden="true"
                className={cn(
                  'pointer-events-none absolute top-0 right-0 h-6 w-6 border-t-[1.5px] border-r-[1.5px] transition-colors duration-500',
                  isStandby
                    ? 'border-[#F4F1EA]/60'
                    : 'border-[#D98A3C] shadow-[0_0_14px_rgba(217,138,60,0.45)]',
                )}
              />
              {/* Bottom-Left Bracket */}
              <span
                aria-hidden="true"
                className={cn(
                  'pointer-events-none absolute bottom-0 left-0 h-6 w-6 border-b-[1.5px] border-l-[1.5px] transition-colors duration-500',
                  isStandby
                    ? 'border-[#F4F1EA]/60'
                    : 'border-[#D98A3C] shadow-[0_0_14px_rgba(217,138,60,0.45)]',
                )}
              />
              {/* Bottom-Right Bracket */}
              <span
                aria-hidden="true"
                className={cn(
                  'pointer-events-none absolute right-0 bottom-0 h-6 w-6 border-r-[1.5px] border-b-[1.5px] transition-colors duration-500',
                  isStandby
                    ? 'border-[#F4F1EA]/60'
                    : 'border-[#D98A3C] shadow-[0_0_14px_rgba(217,138,60,0.45)]',
                )}
              />

              {/* Center hair-cross micro ticks */}
              <span
                aria-hidden="true"
                className={cn(
                  'pointer-events-none absolute top-1/2 -left-3 h-px w-2 -translate-y-1/2 transition-colors duration-500',
                  isStandby ? 'bg-white/30' : 'bg-[#D98A3C]',
                )}
              />
              <span
                aria-hidden="true"
                className={cn(
                  'pointer-events-none absolute top-1/2 -right-3 h-px w-2 -translate-y-1/2 transition-colors duration-500',
                  isStandby ? 'bg-white/30' : 'bg-[#D98A3C]',
                )}
              />

              {/* Rack-focusing YUSUF wordmark */}
              <div className="relative overflow-hidden px-2">
                <h1
                  className="font-serif text-[clamp(3.6rem,11vw,8.2rem)] leading-none tracking-[-0.02em] text-[#F4F1EA] will-change-[filter]"
                  style={{ filter: `blur(${titleBlurPx.toFixed(2)}px)` }}
                >
                  YUSUF
                </h1>

                {/* Subtle horizontal anamorphic amber glint on Focus Lock */}
                {showGlint && (
                  <span
                    aria-hidden="true"
                    className="anamorphic-glint pointer-events-none absolute top-1/2 left-0 h-[2px] w-full -translate-y-1/2"
                  />
                )}
              </div>
            </div>

            {/* Interactive Trigger OR Focus Locked Status */}
            <div className="mt-7 flex min-h-[68px] flex-col items-center justify-start gap-2.5">
              {isStandby ? (
                <>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      triggerFocus();
                    }}
                    className="animate-focus-trigger group inline-flex min-h-[46px] items-center gap-3 border border-[#F4F1EA]/25 bg-[#0A0A0B]/65 px-7 py-2.5 font-mono-tabular text-[11px] font-medium tracking-[0.28em] text-[#F4F1EA] backdrop-blur-xs transition-all duration-400 ease-optical hover:border-[#D98A3C] hover:bg-[#D98A3C]/12 hover:text-[#F4F1EA] cursor-pointer"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-[#D98A3C] transition-transform duration-300 group-hover:scale-125" />
                    <span>{t.intro.clickToFocus}</span>
                  </button>
                  <span className="font-mono-tabular text-[10px] tracking-[0.22em] text-[#9A968E]/80">
                    {t.intro.spaceHint}
                  </span>
                </>
              ) : (
                <div className="flex items-center gap-2.5 pt-2 font-mono-tabular text-[11px] font-medium tracking-[0.32em] text-[#D98A3C]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#D98A3C]" />
                  <span>{t.intro.focusLocked}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* BOTTOM CORNER CINEMA HUD */}
        <div className="flex items-end justify-between gap-4 font-mono-tabular text-[10px] sm:text-[11px] tracking-[0.18em]">
          <div className="text-[#F4F1EA]/80 transition-colors duration-300">
            {isStandby ? (
              <span>{t.intro.specIdle}</span>
            ) : (
              <span className="text-[#D98A3C]">{t.intro.specRolling}</span>
            )}
          </div>
          <div className="text-right">
            {isStandby ? (
              <span className="text-[#9A968E]">{t.intro.statusReady}</span>
            ) : (
              <span className="text-[#D98A3C]">{t.intro.statusRolling}</span>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
