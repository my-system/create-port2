'use client';

import { useState } from 'react';
import { ArrowDown, ArrowRight } from 'lucide-react';
import type { ProjectItem } from '../types/portfolio';
import { useLanguage } from '../i18n/LanguageContext';
import { playHoverTick } from '../utils/audio';
import { FilmstripReel } from './FilmstripReel';
import { DirectorPin } from './DirectorsCutOverlay';
import { MagneticButton } from './MagneticButton';
import { cn } from '../utils/cn';

interface HeroStageProps {
  revealed: boolean;
  videoBackdropActive: boolean;
  projects: ProjectItem[];
  audioEnabled: boolean;
  directorsCut: boolean;
  onSelectProject: (project: ProjectItem) => void;
  onNavigate: (targetId: string) => void;
}

export function HeroStage({
  revealed,
  videoBackdropActive,
  projects,
  audioEnabled,
  directorsCut,
  onSelectProject,
  onNavigate,
}: HeroStageProps) {
  const { t } = useLanguage();
  const [hoveredProject, setHoveredProject] = useState<ProjectItem | null>(null);

  const ambientHex = hoveredProject?.ambientColor ?? '#D98A3C';

  return (
    <section
      id="top"
      data-act="act-01"
      className="relative flex min-h-[100dvh] flex-col justify-between overflow-hidden pt-20 pb-6 sm:pt-24 sm:pb-8"
    >
      {/* Permanent lightweight CSS studio backdrop matching intro-enter.mp4 end-frame */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 transition-all duration-700 ease-optical"
        style={{
          opacity: videoBackdropActive ? 0 : 1,
          backgroundColor: '#0A0A0B',
          backgroundImage: `radial-gradient(ellipse 68% 58% at 82% 10%, ${ambientHex}29 0%, ${ambientHex}0F 34%, rgba(10, 10, 11, 0) 72%)`,
        }}
      />

      {/* Subtle architectural top hairline accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-16 right-0 left-0 h-px bg-gradient-to-r from-transparent via-white/[0.06] to-transparent"
      />

      {/* CENTER EDITORIAL STAGE */}
      <div className="relative mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-center px-4 py-8 sm:px-6 lg:px-10 lg:py-10 xl:pr-14 2xl:pr-10">
        {/* Director's Cut Pin 01 (Hero — positioned cleanly below 2.39:1 guide line) */}
        <DirectorPin
          anchorId="hero"
          active={directorsCut}
          audioEnabled={audioEnabled}
          className="top-16 right-4 sm:right-8 lg:top-20 lg:right-12"
        />

        {/* Top Act Metadata */}
        <div
          className={cn(
            'mb-5 flex flex-wrap items-center gap-3 font-mono-tabular text-[10px] sm:text-[11px] tracking-[0.22em] text-[#9A968E] transition-all duration-700 ease-optical',
            revealed ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0',
          )}
        >
          <span className="inline-flex items-center gap-2 text-[#D98A3C]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#D98A3C]" />
            {t.hero.actLabel}
          </span>
          <span className="text-white/20">/</span>
          <span>{t.hero.availability}</span>
        </div>

        {/* Giant Refined Serif Headline with Masked Line-by-Line Reveal */}
        <h1 className="max-w-[1200px] font-serif text-[clamp(3.2rem,8vw,7.5rem)] leading-[0.95] tracking-[-0.025em] text-[#F4F1EA]">
          <span className="reveal-mask">
            <span className={cn('reveal-line', revealed && 'is-visible')}>
              YUSUF
            </span>
          </span>{' '}
          <span className="reveal-mask">
            <span
              className={cn('reveal-line text-[#D98A3C]/85', revealed && 'is-visible')}
              style={{ transitionDelay: revealed ? '85ms' : '0ms' }}
            >
              —
            </span>
          </span>{' '}
          <span className="reveal-mask">
            <span
              className={cn(
                'reveal-line italic font-normal text-[#F4F1EA]/95',
                revealed && 'is-visible',
              )}
              style={{ transitionDelay: revealed ? '160ms' : '0ms' }}
            >
              {t.hero.titleRole}
            </span>
          </span>
        </h1>

        {/* Monospace Sub-line & Restrained CTAs */}
        <div
          className={cn(
            'mt-6 flex flex-col gap-7 transition-all duration-700 ease-optical lg:mt-8 lg:flex-row lg:items-end lg:justify-between',
            revealed ? 'translate-y-0 opacity-100' : 'translate-y-5 opacity-0',
          )}
          style={{ transitionDelay: revealed ? '210ms' : '0ms' }}
        >
          <p className="max-w-2xl font-mono-tabular text-[11px] sm:text-xs leading-relaxed tracking-[0.2em] text-[#9A968E]">
            {t.hero.subline}
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <MagneticButton className="inline-flex">
              <button
                type="button"
                onClick={() => {
                  playHoverTick(audioEnabled);
                  onNavigate('works');
                }}
                onMouseEnter={() => playHoverTick(audioEnabled)}
                className="group inline-flex min-h-[46px] items-center gap-2.5 border border-[#F4F1EA]/25 bg-[#F4F1EA] px-5 text-xs font-medium tracking-[0.12em] uppercase text-[#0A0A0B] transition-all duration-300 ease-optical hover:border-[#D98A3C] hover:bg-[#D98A3C] hover:text-[#0A0A0B] cursor-pointer"
              >
                <span>{t.hero.ctaReel}</span>
                <ArrowDown
                  className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-y-0.5"
                  strokeWidth={1.5}
                />
              </button>
            </MagneticButton>

            <MagneticButton className="inline-flex">
              <button
                type="button"
                onClick={() => {
                  playHoverTick(audioEnabled);
                  onNavigate('contact');
                }}
                onMouseEnter={() => playHoverTick(audioEnabled)}
                className="group inline-flex min-h-[46px] items-center gap-2.5 border border-white/15 bg-transparent px-5 text-xs font-medium tracking-[0.12em] uppercase text-[#F4F1EA] transition-all duration-300 ease-optical hover:border-[#D98A3C] hover:text-[#D98A3C] cursor-pointer"
              >
                <span>{t.hero.ctaBook}</span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5"
                  strokeWidth={1.5}
                />
              </button>
            </MagneticButton>
          </div>
        </div>
      </div>

      {/* BOTTOM 35MM ANALOG FILMSTRIP REEL */}
      <div className="relative mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10 xl:pr-14 2xl:pr-10">
        {/* Director's Cut Pin 02 (Filmstrip — offset left of TC readout so zero overlap) */}
        <DirectorPin
          anchorId="filmstrip"
          active={directorsCut}
          audioEnabled={audioEnabled}
          className="-top-11 right-4 sm:right-6 lg:right-10"
        />

        <FilmstripReel
          projects={projects}
          revealed={revealed}
          audioEnabled={audioEnabled}
          hoveredProject={hoveredProject}
          onHoverProject={setHoveredProject}
          onSelectProject={onSelectProject}
        />
      </div>
    </section>
  );
}
