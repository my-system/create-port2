'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { PROJECTS } from './data/projects';
import type { ActId, ProjectItem } from './types/portfolio';
import { disposeAmbientAudioLayers, syncAmbientAudioLayers } from './utils/audio';
import {
  DEFAULT_AUDIO_LAYERS,
  resolveEffectiveAudioLayers,
  toggleAudioLayerState,
  toggleMasterAudioState,
  type AudioLayerId,
  type AudioMixerState,
} from './utils/audioLayers';
import { resolveFilmStockSpec, type FilmStockId } from './utils/cinemaExperience';
import { CinemaIntro } from './components/CinemaIntro';
import { FilmGrainOverlay } from './components/FilmGrainOverlay';
import { Navbar } from './components/Navbar';
import { HeroStage } from './components/HeroStage';
import { SelectedWorks } from './components/SelectedWorks';
import { SceneModal } from './components/SceneModal';
import { DirectorAbout } from './components/DirectorAbout';
import { DirectorsCutOverlay } from './components/DirectorsCutOverlay';
import { ClapperboardContact } from './components/ClapperboardContact';
import { Footer } from './components/Footer';
import { ReelScrubber } from './components/ReelScrubber';
import { OpticalViewfinderCursor } from './components/OpticalViewfinderCursor';
import { CallSheetModal } from './components/CallSheetModal';

gsap.registerPlugin(ScrollTrigger);

interface AppProps {
  initialAutostart?: boolean;
}

export function App({ initialAutostart = false }: AppProps) {
  const [introMounted, setIntroMounted] = useState(!initialAutostart);
  const [introKey, setIntroKey] = useState(0);
  const [heroRevealed, setHeroRevealed] = useState(initialAutostart);
  const [audioMixer, setAudioMixer] = useState<AudioMixerState>({
    masterEnabled: true,
    layers: { ...DEFAULT_AUDIO_LAYERS },
  });
  const [isPageVisible, setIsPageVisible] = useState(true);
  const [directorsCut, setDirectorsCut] = useState(false);
  const [filmDamage, setFilmDamage] = useState(false);
  const [filmStock, setFilmStock] = useState<FilmStockId>('vision3');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [callSheetOpen, setCallSheetOpen] = useState(false);
  const [activeAct, setActiveAct] = useState<ActId>('act-01');

  const filmStockSpec = useMemo(() => resolveFilmStockSpec(filmStock), [filmStock]);

  const lenisRef = useRef<Lenis | null>(null);
  const mainRef = useRef<HTMLElement | null>(null);

  const effectiveAudio = useMemo(
    () =>
      resolveEffectiveAudioLayers({
        masterEnabled: audioMixer.masterEnabled,
        layers: audioMixer.layers,
        introActive: introMounted,
        isPageVisible,
      }),
    [audioMixer.layers, audioMixer.masterEnabled, introMounted, isPageVisible],
  );

  // Track browser tab visibility so continuous ambient audio pauses automatically in background tabs
  useEffect(() => {
    const onVisibilityChange = () => {
      setIsPageVisible(!document.hidden);
    };
    onVisibilityChange();
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => document.removeEventListener('visibilitychange', onVisibilityChange);
  }, []);

  // Synchronize continuous 35mm ambient audio layers with active toggles, intro state, and tab visibility
  useEffect(() => {
    syncAmbientAudioLayers(effectiveAudio);
  }, [
    effectiveAudio,
  ]);

  useEffect(() => {
    return () => {
      disposeAmbientAudioLayers();
    };
  }, []);

  const handleToggleMasterAudio = useCallback(() => {
    const next = toggleMasterAudioState(audioMixer);
    setAudioMixer(next);
    const nextEffective = resolveEffectiveAudioLayers({
      masterEnabled: next.masterEnabled,
      layers: next.layers,
      introActive: introMounted,
      isPageVisible,
    });
    syncAmbientAudioLayers(nextEffective, true);
  }, [audioMixer, introMounted, isPageVisible]);

  const handleToggleAudioLayer = useCallback(
    (layerId: AudioLayerId) => {
      const next = toggleAudioLayerState(audioMixer, layerId);
      setAudioMixer(next);
      const nextEffective = resolveEffectiveAudioLayers({
        masterEnabled: next.masterEnabled,
        layers: next.layers,
        introActive: introMounted,
        isPageVisible,
      });
      syncAmbientAudioLayers(nextEffective, true);
    },
    [audioMixer, introMounted, isPageVisible],
  );

  // Ensure page refresh always starts cleanly at top with intro active
  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);
  }, []);

  // Lock page scroll strictly while intro or modal is active; unlock smoothly when settled
  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;

    if (introMounted) {
      html.classList.add('intro-locked');
      body.classList.add('intro-locked');
      lenisRef.current?.stop();
    } else {
      html.classList.remove('intro-locked');
      body.classList.remove('intro-locked');
      if (selectedProject || callSheetOpen) {
        lenisRef.current?.stop();
      } else {
        lenisRef.current?.start();
      }
      ScrollTrigger.refresh();
    }
  }, [callSheetOpen, introMounted, selectedProject]);

  // Lenis smooth scroll wired cleanly to GSAP ticker & ScrollTrigger
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    lenisRef.current = lenis;
    if (introMounted) {
      lenis.stop();
    }

    lenis.on('scroll', ScrollTrigger.update);

    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(onTick);
      lenis.destroy();
      lenisRef.current = null;
    };
    // Mount Lenis once for the app lifecycle; pause/resume handled by introMounted effect
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // GSAP ScrollTrigger subtle weighted reveals & active Act tracking
  useEffect(() => {
    if (!mainRef.current) return;

    const ctx = gsap.context(() => {
      const revealEls = gsap.utils.toArray<HTMLElement>('.reveal-act');
      revealEls.forEach((el) => {
        gsap.fromTo(
          el,
          { y: 28, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.9,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 88%',
              once: true,
            },
          },
        );
      });

      const actSections = gsap.utils.toArray<HTMLElement>('[data-act]');
      actSections.forEach((section) => {
        const actId = section.dataset.act as ActId | undefined;
        if (!actId) return;
        ScrollTrigger.create({
          trigger: section,
          start: 'top 52%',
          end: 'bottom 52%',
          onEnter: () => setActiveAct(actId),
          onEnterBack: () => setActiveAct(actId),
        });
      });
    }, mainRef);

    return () => ctx.revert();
  }, []);

  const handleHeroReveal = useCallback(() => {
    setHeroRevealed(true);
  }, []);

  const handleIntroComplete = useCallback(() => {
    setHeroRevealed(true);
    setIntroMounted(false);
  }, []);

  const handleReplayIntro = useCallback(() => {
    setSelectedProject(null);
    window.scrollTo({ top: 0, behavior: 'auto' });
    lenisRef.current?.scrollTo(0, { immediate: true });
    setHeroRevealed(false);
    setIntroKey((prev) => prev + 1);
    setIntroMounted(true);
  }, []);

  // Keyboard shortcut 'R' to replay full 35mm cinema intro anytime (when not typing in form controls)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key.toLowerCase() !== 'r') return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (!introMounted && !selectedProject) {
        e.preventDefault();
        handleReplayIntro();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleReplayIntro, introMounted, selectedProject]);

  const handleNavigate = useCallback((targetId: string) => {
    if (targetId === 'top') {
      if (lenisRef.current) {
        lenisRef.current.scrollTo(0, { duration: 1.1 });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }

    const el = document.getElementById(targetId);
    if (!el) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, { offset: -64, duration: 1.15 });
    } else {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  return (
    <div className="relative min-h-[100dvh] bg-[#0A0A0B] text-[#F4F1EA]">
      {/* Ultra-subtle animated 35mm analog film grain & optional aged Film Damage layer */}
      <FilmGrainOverlay filmDamage={filmDamage} />

      {/* Dual-Video Seamless Optical Lens Intro Engine */}
      {introMounted && (
        <CinemaIntro
          key={introKey}
          audioEnabled={audioMixer.masterEnabled}
          onToggleAudio={handleToggleMasterAudio}
          onHeroReveal={handleHeroReveal}
          onComplete={handleIntroComplete}
        />
      )}

      {/* Persistent Minimal Sticky Navbar */}
      <Navbar
        visible={heroRevealed}
        directorsCut={directorsCut}
        onToggleDirectorsCut={() => setDirectorsCut((prev) => !prev)}
        filmStock={filmStock}
        onChangeFilmStock={setFilmStock}
        audioEnabled={audioMixer.masterEnabled}
        audioLayers={audioMixer.layers}
        onToggleAudio={handleToggleMasterAudio}
        onToggleAudioLayer={handleToggleAudioLayer}
        onReplayIntro={handleReplayIntro}
        onNavigate={handleNavigate}
      />

      {/* Global Director's Cut Mode Overlay (2.39:1 Guides + 12-Col Grid + Live Telemetry + Film Damage Toggle) */}
      <DirectorsCutOverlay
        active={directorsCut && !introMounted}
        activeAct={activeAct}
        filmDamage={filmDamage}
        onToggleFilmDamage={() => setFilmDamage((prev) => !prev)}
        audioEnabled={effectiveAudio.uiClicksActive}
      />

      {/* Vertical 35mm Reel Timecode Scrubber (Desktop xl+) */}
      <ReelScrubber
        visible={heroRevealed && !introMounted && !selectedProject && !callSheetOpen}
        activeAct={activeAct}
        audioEnabled={effectiveAudio.uiClicksActive}
        onNavigate={handleNavigate}
      />

      {/* Desktop Optical Viewfinder Cursor */}
      <OpticalViewfinderCursor active={heroRevealed && !introMounted} />

      {/* Real-Time Film Stock LUT Viewport Layers (zero full-document filter cost) */}
      {!introMounted && filmStockSpec.desaturateOverlay && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[44] bg-black"
          style={{ mixBlendMode: 'saturation' }}
        />
      )}

      <div
        aria-hidden="true"
        data-testid="film-stock-overlay"
        data-film-stock={filmStock}
        className="pointer-events-none fixed inset-0 z-[45] transition-opacity duration-500 ease-optical"
        style={{
          background:
            filmStockSpec.overlayBackground === 'none'
              ? undefined
              : filmStockSpec.overlayBackground,
          mixBlendMode: filmStockSpec.overlayBlendMode,
          opacity: introMounted ? 0 : filmStockSpec.overlayOpacity,
        }}
      />

      {/* 5 Cohesive Cinema Acts — tagged with active film stock */}
      <div
        data-testid="cinema-grade-stage"
        data-film-stock={filmStock}
        className={introMounted && heroRevealed ? 'relative z-30' : 'relative z-10'}
      >
        <main ref={mainRef}>
          <HeroStage
            revealed={heroRevealed}
            videoBackdropActive={introMounted && heroRevealed}
            projects={PROJECTS}
            audioEnabled={effectiveAudio.uiClicksActive}
            directorsCut={directorsCut && !introMounted}
            onSelectProject={setSelectedProject}
            onNavigate={handleNavigate}
          />

          <SelectedWorks
            projects={PROJECTS}
            mediaEnabled={heroRevealed}
            audioEnabled={effectiveAudio.uiClicksActive}
            directorsCut={directorsCut && !introMounted}
            onSelectProject={setSelectedProject}
          />

          <DirectorAbout
            audioEnabled={effectiveAudio.uiClicksActive}
            directorsCut={directorsCut && !introMounted}
            onOpenCallSheet={() => setCallSheetOpen(true)}
          />

          <ClapperboardContact
            audioEnabled={effectiveAudio.uiClicksActive}
            directorsCut={directorsCut && !introMounted}
          />
        </main>

        <Footer audioEnabled={effectiveAudio.uiClicksActive} onReplayIntro={handleReplayIntro} />
      </div>

      {/* Full-Height Scene Breakdown Dossier & Screening Room Modal */}
      <SceneModal
        project={selectedProject}
        projects={PROJECTS}
        filmStock={filmStock}
        audioEnabled={effectiveAudio.uiClicksActive}
        onClose={() => setSelectedProject(null)}
        onSelectProject={setSelectedProject}
      />

      {/* Printable Production Call Sheet (CV) Modal at Root Stacking Context */}
      <CallSheetModal
        open={callSheetOpen}
        audioEnabled={effectiveAudio.uiClicksActive}
        onClose={() => setCallSheetOpen(false)}
      />
    </div>
  );
}

export default App;
