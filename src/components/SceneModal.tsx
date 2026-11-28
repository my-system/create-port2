'use client';

import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  Github,
  MonitorPlay,
  PanelRight,
  X,
} from 'lucide-react';
import type { ProjectItem } from '../types/portfolio';
import { useLanguage } from '../i18n/LanguageContext';
import { playSwitchClick } from '../utils/audio';
import { resolveFilmStockSpec, type FilmStockId } from '../utils/cinemaExperience';
import { ProjectVisualArt } from './ProjectVisualArt';
import { cn } from '../utils/cn';

interface SceneModalProps {
  project: ProjectItem | null;
  projects: ProjectItem[];
  filmStock: FilmStockId;
  audioEnabled: boolean;
  onClose: () => void;
  onSelectProject: (project: ProjectItem) => void;
}

export function SceneModal({
  project,
  projects,
  filmStock,
  audioEnabled,
  onClose,
  onSelectProject,
}: SceneModalProps) {
  const { locale, t } = useLanguage();
  const drawerRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const [screeningMode, setScreeningMode] = useState(false);

  const stockSpec = resolveFilmStockSpec(filmStock);
  const currentIndex = project ? projects.findIndex((p) => p.id === project.id) : -1;
  const prevProject =
    currentIndex >= 0
      ? projects[(currentIndex - 1 + projects.length) % projects.length]
      : null;
  const nextProject =
    currentIndex >= 0 ? projects[(currentIndex + 1) % projects.length] : null;

  // Reset drawer scroll position when switching between scenes
  useEffect(() => {
    if (project && drawerRef.current) {
      drawerRef.current.scrollTop = 0;
    }
  }, [project]);

  const handleClose = () => {
    setScreeningMode(false);
    onClose();
  };

  useEffect(() => {
    if (!project) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;
    closeButtonRef.current?.focus();

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setScreeningMode(false);
        onClose();
      } else if (e.key === 'ArrowLeft' && prevProject) {
        e.preventDefault();
        playSwitchClick(audioEnabled, true);
        onSelectProject(prevProject);
      } else if (e.key === 'ArrowRight' && nextProject) {
        e.preventDefault();
        playSwitchClick(audioEnabled, true);
        onSelectProject(nextProject);
      } else if (
        e.key.toLowerCase() === 'l' &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey
      ) {
        e.preventDefault();
        setScreeningMode((prev) => {
          playSwitchClick(audioEnabled, !prev);
          return !prev;
        });
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      previouslyFocused?.focus?.();
    };
  }, [audioEnabled, nextProject, onClose, onSelectProject, prevProject, project]);

  if (!project) return null;

  const sections = [
    { label: t.works.modal.sectionBrief, content: project.dossier.brief[locale] },
    { label: t.works.modal.sectionLoadout, content: project.dossier.loadout[locale] },
    { label: t.works.modal.sectionObstacle, content: project.dossier.obstacle[locale] },
    { label: t.works.modal.sectionOutcome, content: project.dossier.outcome[locale] },
  ];

  const toggleScreeningMode = () => {
    setScreeningMode((prev) => {
      playSwitchClick(audioEnabled, !prev);
      return !prev;
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="scene-modal-title"
      data-testid="scene-modal"
      data-screening-mode={screeningMode ? 'true' : 'false'}
      className={cn(
        'fixed inset-0 z-50 flex transition-colors duration-300 ease-optical',
        screeningMode
          ? 'items-center justify-center bg-[#040405] px-4 py-6 sm:px-8'
          : 'justify-end bg-[#0A0A0B]/88',
      )}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          playSwitchClick(audioEnabled, false);
          handleClose();
        }
      }}
    >
      {screeningMode ? (
        /* SCREENING ROOM MODE — Centered Cinema Theater Projection */
        <motion.div
          key="screening-room-stage"
          initial={{ opacity: 0.9, scale: 0.985 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          className="relative flex w-full max-w-5xl flex-col"
        >
          {/* Ambient Cinema Backlight Halo matched to project palette */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-10 -z-10 transition-all duration-700"
            style={{
              background: `radial-gradient(ellipse 68% 58% at 50% 50%, ${project.ambientColor}38 0%, ${project.ambientColor}12 45%, transparent 75%)`,
              filter: stockSpec.stageFilter === 'none' ? undefined : stockSpec.stageFilter,
            }}
          />

          {/* Minimal Theater Top Control Strip */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 font-mono-tabular text-[10px] sm:text-[11px] tracking-[0.2em]">
              <span className="text-[#D98A3C]">{project.sceneNumber}</span>
              <span className="text-white/25">/</span>
              <h3 id="scene-modal-title" className="font-serif text-lg tracking-normal text-[#F4F1EA] sm:text-xl">
                {project.title}
              </h3>
              <span className="hidden text-white/25 sm:inline">·</span>
              <span className="hidden text-[#9A968E] sm:inline">{project.timecode}</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleScreeningMode}
                aria-pressed={true}
                className="inline-flex min-h-[42px] items-center gap-2 border border-[#D98A3C]/70 bg-[#D98A3C]/14 px-3.5 font-mono-tabular text-[10px] tracking-[0.18em] text-[#D98A3C] transition-colors duration-200 hover:bg-[#D98A3C]/22 cursor-pointer"
              >
                <PanelRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>{t.works.modal.exitScreening}</span>
              </button>

              <button
                ref={closeButtonRef}
                type="button"
                onClick={() => {
                  playSwitchClick(audioEnabled, false);
                  handleClose();
                }}
                className="inline-flex min-h-[42px] items-center gap-2 border border-white/15 bg-[#0A0A0B]/70 px-3.5 font-mono-tabular text-[10px] tracking-[0.2em] text-[#F4F1EA]/85 transition-colors duration-200 hover:border-[#D98A3C] hover:text-[#F4F1EA] cursor-pointer"
              >
                <span>{t.works.modal.close}</span>
                <X className="h-3.5 w-3.5" strokeWidth={1.5} />
              </button>
            </div>
          </div>

          {/* Widescreen 16:9 Cinema Projection Frame */}
          <div className="relative aspect-[16/9] w-full overflow-hidden border border-white/18 bg-[#070708] shadow-[0_36px_120px_-20px_rgba(0,0,0,0.98)]">
            <motion.div
              key={project.id}
              initial={{ opacity: 0.82 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
              className="h-full w-full"
              style={{
                filter: stockSpec.stageFilter === 'none' ? undefined : stockSpec.stageFilter,
              }}
            >
              <ProjectVisualArt
                project={project}
                videoMode="eager"
                className="h-full w-full"
              />
            </motion.div>

            <div className="pointer-events-none absolute top-3 left-3 z-30 border border-white/12 bg-[#0A0A0B]/80 px-2.5 py-1 font-mono-tabular text-[10px] tracking-[0.18em] text-[#D98A3C]">
              {project.frameCode} · TC {project.timecode}
            </div>

            <div className="pointer-events-none absolute right-3 bottom-3 z-30 hidden border border-white/12 bg-[#0A0A0B]/80 px-2.5 py-1 font-mono-tabular text-[10px] tracking-[0.14em] text-[#F4F1EA]/90 sm:block">
              {project.metric[locale]}
            </div>
          </div>

          {/* Theater Transport Footer */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="font-mono-tabular text-[10px] tracking-[0.18em] text-[#9A968E]">
              {t.works.modal.screeningHint}
            </p>

            {prevProject && nextProject && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    playSwitchClick(audioEnabled, true);
                    onSelectProject(prevProject);
                  }}
                  className="inline-flex min-h-[42px] items-center gap-2 border border-white/14 bg-[#0A0A0B]/80 px-3.5 font-mono-tabular text-[10px] tracking-[0.18em] text-[#F4F1EA]/85 transition-colors hover:border-[#D98A3C] hover:text-[#D98A3C] cursor-pointer"
                >
                  <ArrowLeft className="h-3.5 w-3.5 text-[#D98A3C]" strokeWidth={1.5} />
                  <span>{prevProject.sceneNumber}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playSwitchClick(audioEnabled, true);
                    onSelectProject(nextProject);
                  }}
                  className="inline-flex min-h-[42px] items-center gap-2 border border-white/14 bg-[#0A0A0B]/80 px-3.5 font-mono-tabular text-[10px] tracking-[0.18em] text-[#F4F1EA]/85 transition-colors hover:border-[#D98A3C] hover:text-[#D98A3C] cursor-pointer"
                >
                  <span>{nextProject.sceneNumber}</span>
                  <ArrowRight className="h-3.5 w-3.5 text-[#D98A3C]" strokeWidth={1.5} />
                </button>
              </div>
            )}
          </div>
        </motion.div>
      ) : (
        /* DOSSIER DRAWER MODE — Full-Height Production Breakdown */
        <div
          ref={drawerRef}
          data-lenis-prevent
          className="relative flex h-full w-full max-w-3xl flex-col overflow-y-auto border-l border-white/[0.1] bg-[#121214] shadow-[-24px_0_80px_rgba(0,0,0,0.85)]"
        >
          {/* Sticky Dossier Header */}
          <div className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.09] bg-[#121214]/95 px-5 py-3.5 backdrop-blur-md sm:px-8">
            <div className="flex items-center gap-2.5 font-mono-tabular text-[10px] sm:text-[11px] tracking-[0.2em]">
              <span className="text-[#D98A3C]">{project.sceneNumber}</span>
              <span className="text-white/20">/</span>
              <span className="text-[#9A968E]">{t.works.modal.dossierLabel}</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleScreeningMode}
                aria-pressed={false}
                className="inline-flex min-h-[44px] items-center gap-2 border border-white/12 bg-white/[0.02] px-3 font-mono-tabular text-[10px] tracking-[0.16em] text-[#F4F1EA]/85 transition-colors duration-300 hover:border-[#D98A3C] hover:text-[#D98A3C] cursor-pointer"
              >
                <MonitorPlay className="h-3.5 w-3.5 text-[#D98A3C]" strokeWidth={1.5} />
                <span>{t.works.modal.screeningRoom}</span>
              </button>

              <button
                ref={closeButtonRef}
                type="button"
                onClick={() => {
                  playSwitchClick(audioEnabled, false);
                  handleClose();
                }}
                className="inline-flex min-h-[44px] items-center gap-2 border border-white/12 px-3.5 font-mono-tabular text-[10px] tracking-[0.2em] text-[#9A968E] transition-colors duration-300 hover:border-[#D98A3C] hover:text-[#F4F1EA] cursor-pointer"
              >
                <span>{t.works.modal.close}</span>
                <X className="h-3.5 w-3.5" strokeWidth={1.5} />
              </button>
            </div>
          </div>

          {/* Scrollable Dossier Content */}
          <div className="flex-1 px-5 py-6 sm:px-8 sm:py-8">
            {/* Preview Frame */}
            <div
              className="relative aspect-[16/9] w-full overflow-hidden border border-white/[0.1]"
              style={{
                filter: stockSpec.stageFilter === 'none' ? undefined : stockSpec.stageFilter,
              }}
            >
              <ProjectVisualArt
                key={project.id}
                project={project}
                videoMode="eager"
                className="h-full w-full"
              />
              <div className="absolute top-3 left-3 z-30 border border-white/12 bg-[#0A0A0B]/80 px-2.5 py-1 font-mono-tabular text-[10px] tracking-[0.18em] text-[#D98A3C]">
                {project.frameCode} · TC {project.timecode}
              </div>
            </div>

            {/* Title & Metadata */}
            <div className="mt-7 border-b border-white/[0.09] pb-6">
              <div className="flex flex-wrap items-center gap-3 font-mono-tabular text-[10px] tracking-[0.18em] text-[#9A968E]">
                <span className="text-[#D98A3C]">{project.categoryLabel[locale]}</span>
                <span>·</span>
                <span>{project.year}</span>
                <span>·</span>
                <span>{project.role[locale]}</span>
              </div>

              <h3
                id="scene-modal-title"
                className="mt-3 font-serif text-[clamp(2rem,4.8vw,3.4rem)] leading-[1.02] tracking-[-0.02em] text-[#F4F1EA]"
              >
                {project.title}
              </h3>

              <p className="mt-4 inline-flex border border-[#D98A3C]/40 bg-[#D98A3C]/10 px-3 py-1.5 font-mono-tabular text-[11px] tracking-[0.14em] text-[#D98A3C]">
                {project.metric[locale]}
              </p>

              {/* Action Links */}
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 border border-[#D98A3C] bg-[#D98A3C] px-4 text-xs font-medium tracking-[0.12em] uppercase text-[#0A0A0B] transition-colors duration-300 hover:bg-[#F4F1EA] hover:border-[#F4F1EA]"
                >
                  <span>{t.works.modal.liveDemo}</span>
                  <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.5} />
                </a>

                <a
                  href={project.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 border border-white/15 px-4 text-xs font-medium tracking-[0.12em] uppercase text-[#F4F1EA] transition-colors duration-300 hover:border-[#D98A3C] hover:text-[#D98A3C]"
                >
                  <Github className="h-3.5 w-3.5" strokeWidth={1.5} />
                  <span>{t.works.modal.sourceCase}</span>
                </a>
              </div>
            </div>

            {/* 4-Part Production Dossier Breakdown */}
            <div className="mt-7 space-y-6">
              {sections.map((sec) => (
                <div
                  key={sec.label}
                  className="border border-white/[0.08] bg-[#0A0A0B]/70 p-5"
                >
                  <h4 className="font-mono-tabular text-[10px] tracking-[0.22em] text-[#D98A3C]">
                    {sec.label}
                  </h4>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#F4F1EA]/88">
                    {sec.content}
                  </p>
                </div>
              ))}
            </div>

            {/* Tech Stack Tags */}
            <div className="mt-6 flex flex-wrap gap-2">
              {project.stack.map((tech) => (
                <span
                  key={tech}
                  className="border border-white/[0.1] bg-[#0A0A0B] px-3 py-1.5 font-mono-tabular text-[10px] tracking-[0.12em] text-[#9A968E]"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>

          {/* Sticky Bottom Scene Navigation (← SCENE 0X | SCENE 0Y →) */}
          {prevProject && nextProject && (
            <div className="sticky bottom-0 z-30 grid grid-cols-2 border-t border-white/[0.09] bg-[#0A0A0B]/96 backdrop-blur-md">
              <button
                type="button"
                onClick={() => {
                  playSwitchClick(audioEnabled, true);
                  onSelectProject(prevProject);
                }}
                className="flex min-h-[56px] items-center gap-2.5 border-r border-white/[0.09] px-4 sm:px-6 text-left font-mono-tabular text-[10px] sm:text-[11px] tracking-[0.18em] text-[#9A968E] transition-colors duration-300 hover:bg-white/[0.03] hover:text-[#F4F1EA] cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5 shrink-0 text-[#D98A3C]" strokeWidth={1.5} />
                <span className="truncate">{prevProject.sceneNumber}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  playSwitchClick(audioEnabled, true);
                  onSelectProject(nextProject);
                }}
                className="flex min-h-[56px] items-center justify-end gap-2.5 px-4 sm:px-6 text-right font-mono-tabular text-[10px] sm:text-[11px] tracking-[0.18em] text-[#9A968E] transition-colors duration-300 hover:bg-white/[0.03] hover:text-[#F4F1EA] cursor-pointer"
              >
                <span className="truncate">{nextProject.sceneNumber}</span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#D98A3C]" strokeWidth={1.5} />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
