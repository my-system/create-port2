'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import type { ProjectItem } from '../types/portfolio';
import { cn } from '../utils/cn';
import { resolveVideoPlaybackPolicy, type VideoMountMode } from '../utils/mediaStrategy';

interface ProjectVisualArtProps {
  project: ProjectItem;
  className?: string;
  compact?: boolean;
  deferred?: boolean;
  videoMode?: VideoMountMode;
  videoActive?: boolean;
}

function EditorialFallbackArtwork({
  visualKey,
  accent,
}: {
  visualKey: ProjectItem['visualKey'];
  accent: string;
}) {
  switch (visualKey) {
    case 'gargantua-3d':
      return (
        <svg viewBox="0 0 640 360" className="h-full w-full" fill="none" aria-hidden="true">
          <defs>
            <radialGradient id="g3d-glow" cx="50%" cy="48%" r="45%">
              <stop offset="0%" stopColor={accent} stopOpacity="0.45" />
              <stop offset="55%" stopColor={accent} stopOpacity="0.12" />
              <stop offset="100%" stopColor="#0A0A0B" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="640" height="360" fill="#0B0B0D" />
          <rect width="640" height="360" fill="url(#g3d-glow)" />
          <ellipse cx="320" cy="182" rx="185" ry="44" stroke={accent} strokeOpacity="0.55" strokeWidth="1.4" />
          <ellipse cx="320" cy="182" rx="135" ry="30" stroke="#F4F1EA" strokeOpacity="0.28" strokeWidth="1" />
          <circle cx="320" cy="176" r="52" fill="#070708" stroke={accent} strokeOpacity="0.72" strokeWidth="1.6" />
          <text x="36" y="44" fontFamily="JetBrains Mono, monospace" fontSize="10" fill={accent}>
            GARGANTUA 3D · QUANTUM PORTFOLIO
          </text>
        </svg>
      );

    case 'antariksa-gate':
      return (
        <svg viewBox="0 0 640 360" className="h-full w-full" fill="none" aria-hidden="true">
          <defs>
            <radialGradient id="asg-glow" cx="50%" cy="50%" r="48%">
              <stop offset="0%" stopColor={accent} stopOpacity="0.38" />
              <stop offset="100%" stopColor="#080B10" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="640" height="360" fill="#080B10" />
          <rect width="640" height="360" fill="url(#asg-glow)" />
          <circle cx="320" cy="180" r="108" stroke={accent} strokeOpacity="0.55" strokeWidth="1.6" strokeDasharray="8 6" />
          <circle cx="320" cy="180" r="78" stroke="#F4F1EA" strokeOpacity="0.35" strokeWidth="1.2" />
          <circle cx="320" cy="180" r="44" stroke={accent} strokeOpacity="0.75" strokeWidth="1.5" />
          <text x="36" y="44" fontFamily="JetBrains Mono, monospace" fontSize="10" fill={accent}>
            ANTARIKSA GATE · HYPERSPACE WARP
          </text>
        </svg>
      );

    case 'zero-hour':
      return (
        <svg viewBox="0 0 640 360" className="h-full w-full" fill="none" aria-hidden="true">
          <rect width="640" height="360" fill="#0C0B09" />
          <circle cx="320" cy="180" r="106" stroke={accent} strokeOpacity="0.45" strokeWidth="1.4" />
          <circle cx="320" cy="180" r="76" stroke="#F4F1EA" strokeOpacity="0.24" strokeWidth="1" />
          <line x1="320" y1="180" x2="320" y2="112" stroke={accent} strokeWidth="1.8" />
          <line x1="320" y1="180" x2="378" y2="206" stroke="#F4F1EA" strokeOpacity="0.7" strokeWidth="1.4" />
          <text x="36" y="44" fontFamily="JetBrains Mono, monospace" fontSize="10" fill={accent}>
            ZERO HOUR · CHRONO KINEMATIKS 60FPS
          </text>
        </svg>
      );

    case 'lunara-parfum':
      return (
        <svg viewBox="0 0 640 360" className="h-full w-full" fill="none" aria-hidden="true">
          <defs>
            <radialGradient id="lunara-glow" cx="50%" cy="38%" r="55%">
              <stop offset="0%" stopColor={accent} stopOpacity="0.34" />
              <stop offset="100%" stopColor="#070B10" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="640" height="360" fill="#070B10" />
          <rect width="640" height="360" fill="url(#lunara-glow)" />
          <rect x="274" y="114" width="92" height="148" rx="4" stroke={accent} strokeOpacity="0.65" strokeWidth="1.4" fill="#0C131C" />
          <rect x="298" y="84" width="44" height="30" stroke="#F4F1EA" strokeOpacity="0.5" strokeWidth="1.2" />
          <text x="36" y="44" fontFamily="JetBrains Mono, monospace" fontSize="10" fill={accent}>
            LUNARA · YUSUF DE PARFUM
          </text>
        </svg>
      );

    case 'waroeng-kopi':
      return (
        <svg viewBox="0 0 640 360" className="h-full w-full" fill="none" aria-hidden="true">
          <rect width="640" height="360" fill="#0D0C0B" />
          <path
            d="M120 320 C200 220, 220 140, 320 90 C410 45, 470 150, 560 40"
            stroke={accent}
            strokeOpacity="0.48"
            strokeWidth="2"
          />
          <path
            d="M80 340 C210 250, 250 175, 355 125 C445 82, 505 160, 600 85"
            stroke="#F4F1EA"
            strokeOpacity="0.22"
            strokeWidth="1.2"
          />
          <text x="36" y="44" fontFamily="JetBrains Mono, monospace" fontSize="10" fill={accent}>
            NAVIER-STOKES 2D · STEAM SOLVER
          </text>
        </svg>
      );

    case 'anime-vn':
      return (
        <svg viewBox="0 0 640 360" className="h-full w-full" fill="none" aria-hidden="true">
          <rect width="640" height="360" fill="#0B0E0E" />
          <rect x="220" y="74" width="200" height="230" stroke={accent} strokeOpacity="0.55" strokeWidth="1.5" />
          <line x1="170" y1="98" x2="470" y2="98" stroke="#F4F1EA" strokeOpacity="0.45" strokeWidth="2.5" />
          <line x1="196" y1="126" x2="444" y2="126" stroke={accent} strokeOpacity="0.45" strokeWidth="1.5" />
          <text x="36" y="44" fontFamily="JetBrains Mono, monospace" fontSize="10" fill={accent}>
            GATE PORTAL · 3-ATMOSPHERE ENGINE
          </text>
        </svg>
      );

    case 'advan-air':
      return (
        <svg viewBox="0 0 640 360" className="h-full w-full" fill="none" aria-hidden="true">
          <rect width="640" height="360" fill="#0C0E10" />
          <path d="M180 130 L460 130 L490 215 L150 215 Z" stroke="#F4F1EA" strokeOpacity="0.4" strokeWidth="1.2" />
          <path d="M180 175 L460 175 L490 260 L150 260 Z" stroke={accent} strokeOpacity="0.7" strokeWidth="1.4" />
          <text x="36" y="44" fontFamily="JetBrains Mono, monospace" fontSize="10" fill={accent}>
            ADVAN WORKPLUS AIR · 20-PART EXPLODED
          </text>
        </svg>
      );

    case 'ccve-engine':
      return (
        <svg viewBox="0 0 640 360" className="h-full w-full" fill="none" aria-hidden="true">
          <rect width="640" height="360" fill="#0B0E0C" />
          {[0, 1, 2].map((row) => (
            <rect
              key={row}
              x="96"
              y={96 + row * 68}
              width="448"
              height="44"
              stroke={row === 1 ? accent : '#F4F1EA'}
              strokeOpacity={row === 1 ? 0.75 : 0.22}
              fill="#121413"
            />
          ))}
          <text x="36" y="44" fontFamily="JetBrains Mono, monospace" fontSize="10" fill={accent}>
            CCVE · 3-LAYER ANOMALY VERIFICATION
          </text>
        </svg>
      );
  }
}

export function ProjectVisualArt({
  project,
  className,
  compact = false,
  deferred = false,
  videoMode = 'viewport',
  videoActive = false,
}: ProjectVisualArtProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const posterKey = project.thumbnailUrl || '';
  const videoKey = project.videoUrl || '';
  const [posterFailedKey, setPosterFailedKey] = useState<string | null>(null);
  const [videoReadyKey, setVideoReadyKey] = useState<string | null>(null);
  const [videoFailedKey, setVideoFailedKey] = useState<string | null>(null);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [isVisible, setIsVisible] = useState(videoMode === 'eager');
  const [isPageVisible, setIsPageVisible] = useState(true);

  const hasVideo = Boolean(project.videoUrl);
  const hasPosterImage = Boolean(project.thumbnailUrl);
  const posterFailed = posterFailedKey === posterKey;
  const videoReady = videoReadyKey === videoKey;
  const mediaFailed = videoFailedKey === videoKey;

  const playback = resolveVideoPlaybackPolicy({
    hasVideo,
    mediaFailed,
    deferred,
    mode: videoMode,
    isActive: videoActive,
    isVisible,
    prefersReducedMotion,
    isPageVisible,
  });

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncPreference = () => setPrefersReducedMotion(mediaQuery.matches);
    syncPreference();
    mediaQuery.addEventListener('change', syncPreference);
    return () => mediaQuery.removeEventListener('change', syncPreference);
  }, []);

  useEffect(() => {
    const onVisibilityChange = () => {
      setIsPageVisible(!document.hidden);
    };
    onVisibilityChange();
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => document.removeEventListener('visibilitychange', onVisibilityChange);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || !hasVideo || videoMode !== 'viewport' || typeof IntersectionObserver === 'undefined') {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setIsVisible(entry.isIntersecting);
      },
      { rootMargin: '180px 0px', threshold: 0.01 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [hasVideo, videoMode]);

  useEffect(() => {
    const videoEl = videoRef.current;
    if (!videoEl || !playback.shouldMountVideo) return;

    if (!playback.shouldPlayVideo) {
      videoEl.pause();
      return;
    }

    const playPromise = videoEl.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        // Autoplay resumes once media buffers
      });
    }
  }, [playback.shouldMountVideo, playback.shouldPlayVideo, project.videoUrl]);

  return (
    <div
      ref={containerRef}
      className={cn(
        'relative overflow-hidden bg-[#0E0E10] select-none',
        className,
      )}
    >
      {/* Bespoke dark-editorial SVG art always present underneath as instant fallback */}
      <div className="absolute inset-0">
        <EditorialFallbackArtwork
          visualKey={project.visualKey}
          accent={project.ambientColor}
        />
      </div>

      {/* Optimized static poster always rendered cleanly underneath so zero blank frames occur */}
      {hasPosterImage && !posterFailed && (
        <Image
          key={project.thumbnailUrl}
          src={project.thumbnailUrl}
          alt={`${project.title} preview`}
          fill
          loading={compact ? 'eager' : 'lazy'}
          sizes={compact ? '(max-width: 640px) 220px, 280px' : '(max-width: 768px) 100vw, 50vw'}
          referrerPolicy="no-referrer"
          onError={() => setPosterFailedKey(posterKey)}
          className="relative z-10 object-cover object-center opacity-92"
        />
      )}

      {/* Motion video reel mounted strictly according to viewport / on-demand / deferred policy */}
      {playback.shouldMountVideo && (
        <video
          ref={videoRef}
          key={project.videoUrl}
          src={project.videoUrl}
          poster={project.thumbnailUrl || undefined}
          autoPlay={playback.shouldPlayVideo}
          loop
          muted
          playsInline
          preload={playback.preload}
          aria-label={`${project.title} motion showcase`}
          onCanPlay={() => {
            setVideoReadyKey(videoKey);
            if (playback.shouldPlayVideo) {
              videoRef.current?.play().catch(() => {});
            }
          }}
          onError={() => setVideoFailedKey(videoKey)}
          className={cn(
            'absolute inset-0 z-[15] h-full w-full object-cover object-center transition-opacity duration-500 ease-optical',
            videoReady ? 'opacity-95' : 'opacity-0',
          )}
        />
      )}

      {/* Cinema matte vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20"
        style={{
          background: compact
            ? 'linear-gradient(180deg, rgba(10,10,11,0.18) 0%, rgba(10,10,11,0.08) 45%, rgba(10,10,11,0.72) 100%)'
            : 'linear-gradient(180deg, rgba(10,10,11,0.22) 0%, rgba(10,10,11,0.06) 45%, rgba(10,10,11,0.68) 100%)',
        }}
      />
    </div>
  );
}
