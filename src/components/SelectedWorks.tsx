'use client';

import { useEffect, useMemo, useState } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight } from 'lucide-react';
import type { ProjectCategory, ProjectItem } from '../types/portfolio';
import { useLanguage } from '../i18n/LanguageContext';
import { playHoverTick, playSwitchClick } from '../utils/audio';
import { ProjectVisualArt } from './ProjectVisualArt';
import { DirectorPin } from './DirectorsCutOverlay';
import { cn } from '../utils/cn';

interface SelectedWorksProps {
  projects: ProjectItem[];
  mediaEnabled?: boolean;
  audioEnabled: boolean;
  directorsCut: boolean;
  onSelectProject: (project: ProjectItem) => void;
}

const FILTER_KEYS: ProjectCategory[] = ['all', 'product-cro', 'data-bi', 'creative-webgl'];

export function SelectedWorks({
  projects,
  mediaEnabled = true,
  audioEnabled,
  directorsCut,
  onSelectProject,
}: SelectedWorksProps) {
  const { locale, t } = useLanguage();
  const [activeFilter, setActiveFilter] = useState<ProjectCategory>('all');

  const filteredProjects = useMemo(() => {
    if (activeFilter === 'all') return projects;
    return projects.filter((p) => p.category === activeFilter);
  }, [activeFilter, projects]);

  // Recalculate GSAP ScrollTrigger offsets whenever filtering changes section height
  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [activeFilter]);

  return (
    <section
      id="works"
      data-act="act-02"
      className="relative border-t border-white/[0.08] py-20 sm:py-28 lg:py-32"
    >
      <div className="relative mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        {/* Director's Cut Pin 03 (Selected Works) */}
        <DirectorPin
          anchorId="works"
          active={directorsCut}
          audioEnabled={audioEnabled}
          className="top-0 right-4 sm:right-6 lg:right-10"
        />

        {/* Editorial Section Header */}
        <div className="reveal-act flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="font-mono-tabular text-[11px] tracking-[0.22em] text-[#D98A3C]">
              {t.works.actLabel}
            </p>
            <h2 className="mt-3 font-serif text-[clamp(2.4rem,5.2vw,4.5rem)] leading-[0.98] tracking-[-0.02em] text-[#F4F1EA]">
              {t.works.heading}
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#9A968E] sm:text-[15px]">
              {t.works.subheading}
            </p>
          </div>

          {/* Cinema Reel Category Filter Bar */}
          <div
            role="group"
            aria-label="Filter projects by cinema reel category"
            className="flex flex-wrap items-center gap-1.5 sm:gap-2"
          >
            {FILTER_KEYS.map((key) => {
              const isSelected = activeFilter === key;
              return (
                <button
                  key={key}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => {
                    playSwitchClick(audioEnabled, true);
                    setActiveFilter(key);
                  }}
                  className={cn(
                    'min-h-[44px] border px-3.5 font-mono-tabular text-[10px] sm:text-[11px] tracking-[0.16em] transition-all duration-300 ease-optical cursor-pointer',
                    isSelected
                      ? 'border-[#D98A3C] bg-[#D98A3C]/14 text-[#D98A3C]'
                      : 'border-white/[0.09] bg-transparent text-[#9A968E] hover:border-[#C26D2D]/60 hover:text-[#F4F1EA]',
                  )}
                >
                  {t.works.filters[key]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Production Scene Cards Grid */}
        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:mt-16 lg:gap-8">
          {filteredProjects.map((project) => (
            <article
              key={project.id}
              className="reveal-act group relative flex flex-col border border-white/[0.09] bg-[#121214]/75 transition-all duration-500 ease-optical hover:border-[#C26D2D]/80 hover:bg-[#121214]"
            >
              <button
                type="button"
                data-cursor="scene"
                onClick={() => {
                  playSwitchClick(audioEnabled, true);
                  onSelectProject(project);
                }}
                onMouseEnter={() => playHoverTick(audioEnabled)}
                className="flex h-full flex-col text-left cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-[#D98A3C]"
              >
                {/* Top Scene Slate Bar */}
                <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-3 font-mono-tabular text-[10px] tracking-[0.2em]">
                  <div className="flex items-center gap-2.5">
                    <span className="text-[#D98A3C]">{project.sceneNumber}</span>
                    <span className="text-white/20">·</span>
                    <span className="text-[#9A968E]">{project.categoryLabel[locale]}</span>
                  </div>
                  <span className="text-[#9A968E]">{project.year}</span>
                </div>

                {/* Hover-Reveal Preview Frame */}
                <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-white/[0.08]">
                  <ProjectVisualArt
                    project={project}
                    deferred={!mediaEnabled}
                    videoMode="viewport"
                    className="h-full w-full transition-transform duration-700 ease-optical group-hover:scale-[1.035]"
                  />

                  {/* Metric Callout Pill inside Frame */}
                  <div className="absolute bottom-3 left-4 z-30 border border-white/15 bg-[#0A0A0B]/82 px-2.5 py-1 font-mono-tabular text-[10px] tracking-[0.14em] text-[#F4F1EA] backdrop-blur-xs">
                    {project.metric[locale]}
                  </div>

                  {/* Subtle Amber Corner Reticle on Hover */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-3 right-3 z-30 flex h-8 w-8 items-center justify-center border border-white/15 bg-[#0A0A0B]/72 text-[#F4F1EA] transition-all duration-300 ease-optical group-hover:border-[#D98A3C] group-hover:text-[#D98A3C]"
                  >
                    <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
                  </span>
                </div>

                {/* Card Editorial Body */}
                <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                  <div>
                    <div className="flex items-baseline justify-between gap-3">
                      <h3 className="font-serif text-[clamp(1.65rem,2.6vw,2.2rem)] leading-tight tracking-[-0.015em] text-[#F4F1EA] transition-colors duration-300 group-hover:text-[#D98A3C]">
                        {project.title}
                      </h3>
                    </div>

                    <p className="mt-1.5 font-mono-tabular text-[10px] tracking-[0.16em] uppercase text-[#9A968E]">
                      {project.role[locale]}
                    </p>

                    <p className="mt-3.5 text-sm leading-relaxed text-[#9A968E]">
                      {project.summary[locale]}
                    </p>
                  </div>

                  {/* Stack Pills & Dossier CTA */}
                  <div className="mt-6 flex flex-col gap-4 border-t border-white/[0.07] pt-4 sm:flex-row sm:items-end sm:justify-between">
                    <div className="flex flex-wrap gap-1.5">
                      {project.stack.map((tech) => (
                        <span
                          key={tech}
                          className="border border-white/[0.09] bg-[#0A0A0B]/70 px-2 py-1 font-mono-tabular text-[10px] tracking-[0.06em] text-[#9A968E]"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>

                    <span className="inline-flex shrink-0 items-center gap-1.5 font-mono-tabular text-[10px] tracking-[0.18em] uppercase text-[#D98A3C]">
                      <span>{t.works.inspectDossier}</span>
                      <ArrowUpRight
                        className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        strokeWidth={1.5}
                      />
                    </span>
                  </div>
                </div>
              </button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
