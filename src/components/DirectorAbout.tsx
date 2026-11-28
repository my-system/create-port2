'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { motion } from 'motion/react';
import { ChevronRight, FileText } from 'lucide-react';
import { CAPABILITIES, CAREER_CREDITS, SITE_META } from '../data/site';
import { useLanguage } from '../i18n/LanguageContext';
import { playHoverTick, playSwitchClick } from '../utils/audio';
import {
  computePortraitTilt,
  computeTimelinePlayheadPercent,
  getCapabilityVisualId,
  PORTRAIT_LENS_MODES,
  resolvePortraitLensSpec,
  type PortraitLensMode,
} from '../utils/directorBench';
import { DirectorPin } from './DirectorsCutOverlay';
import { DirectorCraftVisual } from './DirectorCraftVisual';
import { MagneticButton } from './MagneticButton';
import { cn } from '../utils/cn';

interface DirectorAboutProps {
  audioEnabled: boolean;
  directorsCut: boolean;
  onOpenCallSheet: () => void;
}

const CONTACT_SPROCKETS = 8;

export function DirectorAbout({
  audioEnabled,
  directorsCut,
  onOpenCallSheet,
}: DirectorAboutProps) {
  const { locale, t } = useLanguage();
  const [portraitIdx, setPortraitIdx] = useState(0);
  const [lensMode, setLensMode] = useState<PortraitLensMode>('optical');
  const [activeCapIndex, setActiveCapIndex] = useState<string>('01');
  const [activeEraIdx, setActiveEraIdx] = useState<number>(CAREER_CREDITS.length - 1);

  const portraitFrameRef = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0, glareX: 50, glareY: 35 });
  const [tiltEnabled, setTiltEnabled] = useState(false);

  useEffect(() => {
    const fineMq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setTiltEnabled(fineMq.matches && !motionMq.matches);
    sync();
    fineMq.addEventListener('change', sync);
    motionMq.addEventListener('change', sync);
    return () => {
      fineMq.removeEventListener('change', sync);
      motionMq.removeEventListener('change', sync);
    };
  }, []);

  const portraitSrc =
    portraitIdx < SITE_META.portraitPaths.length
      ? SITE_META.portraitPaths[portraitIdx]
      : null;

  const lensSpec = resolvePortraitLensSpec(lensMode);
  const activeCap =
    CAPABILITIES.find((cap) => cap.index === activeCapIndex) ?? CAPABILITIES[0];
  const activeVisualId = getCapabilityVisualId(activeCap.index);
  const playheadPercent = computeTimelinePlayheadPercent(
    activeEraIdx,
    CAREER_CREDITS.length,
  );

  const handlePortraitMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!tiltEnabled || e.pointerType !== 'mouse' || !portraitFrameRef.current) return;
    const rect = portraitFrameRef.current.getBoundingClientRect();
    setTilt(
      computePortraitTilt({
        pointerX: e.clientX,
        pointerY: e.clientY,
        rect,
        maxDeg: 3.5,
        enabled: true,
      }),
    );
  };

  const handlePortraitLeave = () => {
    setTilt({ rotateX: 0, rotateY: 0, glareX: 50, glareY: 35 });
  };

  return (
    <section
      id="about"
      data-act="act-03"
      className="relative border-t border-white/[0.08] py-20 sm:py-28 lg:py-32"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 xl:pr-14 2xl:pr-10">
        {/* Act Header */}
        <div className="reveal-act max-w-3xl">
          <p className="font-mono-tabular text-[11px] tracking-[0.22em] text-[#D98A3C]">
            {t.director.actLabel}
          </p>
          <h2 className="mt-3 font-serif text-[clamp(2.4rem,5.2vw,4.5rem)] leading-[0.98] tracking-[-0.02em] text-[#F4F1EA]">
            {t.director.heading}
          </h2>
        </div>

        {/* Asymmetric Editorial 2-Column Layout — Sticky Director's Optical Bench + Interactive Capabilities & Reel Timeline */}
        <div className="mt-12 grid grid-cols-1 gap-12 lg:mt-16 lg:grid-cols-12 lg:gap-14">
          {/* LEFT COLUMN: Sticky 35mm Optical Contact Sheet Portrait + Positioning Bio + Call Sheet CV */}
          <div className="reveal-act lg:sticky lg:top-24 lg:col-span-5 lg:self-start">
            <div
              ref={portraitFrameRef}
              onPointerMove={handlePortraitMove}
              onPointerLeave={handlePortraitLeave}
              data-testid="director-portrait-bench"
              data-lens-mode={lensMode}
              className="group relative border border-white/[0.11] bg-[#121214] shadow-[0_28px_80px_-28px_rgba(0,0,0,0.92)]"
              style={{
                transform: `perspective(1000px) rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
                transition:
                  tilt.rotateX === 0 && tilt.rotateY === 0
                    ? 'transform 480ms cubic-bezier(0.16, 1, 0.3, 1)'
                    : 'transform 120ms ease-out',
              }}
            >
              {/* Top Portrait Spec Bar + Interactive Lens Mode Switcher */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] bg-[#0D0D0F] px-3.5 py-2.5">
                <span className="font-mono-tabular text-[10px] tracking-[0.18em] text-[#9A968E]">
                  {lensSpec.apertureLabel}
                </span>

                <div
                  role="radiogroup"
                  aria-label="Director portrait optical lens mode"
                  className="flex items-center gap-1"
                >
                  {PORTRAIT_LENS_MODES.map((mode) => {
                    const selected = lensMode === mode;
                    return (
                      <button
                        key={mode}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => {
                          playSwitchClick(audioEnabled, true);
                          setLensMode(mode);
                        }}
                        className={cn(
                          'min-h-[30px] border px-2 font-mono-tabular text-[9px] tracking-[0.16em] transition-colors duration-200 cursor-pointer',
                          selected
                            ? 'border-[#D98A3C] bg-[#D98A3C]/16 text-[#D98A3C]'
                            : 'border-white/10 bg-transparent text-[#9A968E] hover:border-white/25 hover:text-[#F4F1EA]',
                        )}
                      >
                        {t.director.lensModes[mode]}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 35mm Contact Sheet Frame with Authentic Side Sprocket Rails */}
              <div className="flex bg-[#0B0B0D]">
                {/* Left Perforation Rail */}
                <div
                  aria-hidden="true"
                  className="hidden w-5 shrink-0 flex-col items-center justify-around border-r border-white/[0.07] py-3 sm:flex"
                >
                  {Array.from({ length: CONTACT_SPROCKETS }).map((_, idx) => (
                    <span
                      key={`l-${idx}`}
                      className="h-3 w-2 rounded-[1px] border border-white/[0.1] bg-[#050506]"
                    />
                  ))}
                </div>

                {/* Portrait Optical Canvas */}
                <div className="relative aspect-[4/5] flex-1 overflow-hidden bg-[#0E0E10]">
                  {portraitSrc ? (
                    <Image
                      src={portraitSrc}
                      alt="Yusuf — Creative Developer & Statistician (B.Stat)"
                      fill
                      sizes="(max-width: 1024px) 100vw, 40vw"
                      referrerPolicy="no-referrer"
                      onError={() => setPortraitIdx((prev) => prev + 1)}
                      className={lensSpec.imageClassName}
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center bg-[radial-gradient(circle_at_70%_20%,rgba(217,138,60,0.2),#0A0A0B_72%)] p-8 text-center">
                      <span className="font-serif text-7xl italic text-[#F4F1EA]/85">Y</span>
                      <span className="mt-4 font-mono-tabular text-[10px] tracking-[0.24em] text-[#9A968E]">
                        DIRECTOR PORTRAIT · 35MM
                      </span>
                    </div>
                  )}

                  {/* Subtle Pointer-Following Studio Light Sheen */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 transition-opacity duration-300"
                    style={{
                      background: `radial-gradient(circle 220px at ${tilt.glareX}% ${tilt.glareY}%, rgba(217, 138, 60, 0.14), transparent 72%)`,
                    }}
                  />

                  {/* Editorial Vignette & Rim Blend */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background:
                        'radial-gradient(ellipse 74% 72% at 50% 42%, rgba(10,10,11,0) 50%, rgba(10,10,11,0.74) 100%), linear-gradient(180deg, rgba(10,10,11,0.16) 0%, rgba(10,10,11,0) 40%, rgba(10,10,11,0.88) 100%)',
                    }}
                  />

                  {/* Rule-of-Thirds Optical Composition Reticle (Darkroom & Blueprint Modes) */}
                  {lensSpec.showGridReticle && (
                    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
                      <div className="absolute inset-y-0 left-1/3 w-px bg-white/[0.14]" />
                      <div className="absolute inset-y-0 left-2/3 w-px bg-white/[0.14]" />
                      <div className="absolute inset-x-0 top-1/3 h-px bg-white/[0.14]" />
                      <div className="absolute inset-x-0 top-2/3 h-px bg-white/[0.14]" />
                      <span className="absolute top-3 left-3 h-3 w-3 border-t border-l border-[#D98A3C]" />
                      <span className="absolute top-3 right-3 h-3 w-3 border-t border-r border-[#D98A3C]" />
                      <span className="absolute bottom-10 left-3 h-3 w-3 border-b border-l border-[#D98A3C]" />
                      <span className="absolute right-3 bottom-10 h-3 w-3 border-b border-r border-[#D98A3C]" />
                    </div>
                  )}

                  {/* Calibrated B.Stat Craft Blueprint Overlay */}
                  {lensSpec.showStatBlueprint && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.25 }}
                      className="pointer-events-none absolute inset-x-4 top-5 bottom-12 flex flex-col justify-between"
                    >
                      <div className="grid grid-cols-2 gap-2.5">
                        {t.director.blueprintAxes.slice(0, 2).map((axis) => (
                          <div
                            key={axis.label}
                            className="border border-[#D98A3C]/45 bg-[#0A0A0B]/82 px-2.5 py-2"
                          >
                            <p className="font-mono-tabular text-[9px] tracking-[0.2em] text-[#D98A3C]">
                              {axis.label}
                            </p>
                            <p className="mt-0.5 text-[11px] leading-snug text-[#F4F1EA]">
                              {axis.metric}
                            </p>
                          </div>
                        ))}
                      </div>

                      <div className="grid grid-cols-2 gap-2.5">
                        {t.director.blueprintAxes.slice(2, 4).map((axis) => (
                          <div
                            key={axis.label}
                            className="border border-white/18 bg-[#0A0A0B]/84 px-2.5 py-2"
                          >
                            <p className="font-mono-tabular text-[9px] tracking-[0.2em] text-[#D98A3C]">
                              {axis.label}
                            </p>
                            <p className="mt-0.5 text-[11px] leading-snug text-[#F4F1EA]">
                              {axis.metric}
                            </p>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}

                  {/* Bottom Frame Caption */}
                  <div className="pointer-events-none absolute inset-x-3.5 bottom-3 flex items-center justify-between font-mono-tabular text-[9px] sm:text-[10px] tracking-[0.16em]">
                    <span className="text-[#F4F1EA]/90">{t.director.portraitCaption}</span>
                    <span className="text-[#D98A3C]">35A</span>
                  </div>
                </div>

                {/* Right Perforation Rail */}
                <div
                  aria-hidden="true"
                  className="hidden w-5 shrink-0 flex-col items-center justify-around border-l border-white/[0.07] py-3 sm:flex"
                >
                  {Array.from({ length: CONTACT_SPROCKETS }).map((_, idx) => (
                    <span
                      key={`r-${idx}`}
                      className="h-3 w-2 rounded-[1px] border border-white/[0.1] bg-[#050506]"
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Positioning Bio Statement */}
            <div className="mt-7 space-y-4">
              <p className="text-base leading-relaxed text-[#F4F1EA]/92 sm:text-[17px]">
                {t.director.bioLead}
              </p>
              <p className="text-sm leading-relaxed text-[#9A968E]">
                {t.director.bioSecondary}
              </p>
            </div>

            {/* 3 Concise Editorial Credentials */}
            <div className="mt-6 grid grid-cols-3 divide-x divide-white/[0.09] border border-white/[0.09] bg-[#121214]/60">
              {t.director.stats.map((stat) => (
                <div key={stat.label} className="px-3 py-4 sm:px-4">
                  <p className="font-serif text-2xl text-[#D98A3C] sm:text-3xl">
                    {stat.value}
                  </p>
                  <p className="mt-1 font-mono-tabular text-[9px] tracking-[0.14em] text-[#9A968E]">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>

            {/* Printable Production Call Sheet (CV) Action */}
            <div className="mt-6">
              <MagneticButton className="inline-flex w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => {
                    playSwitchClick(audioEnabled, true);
                    onOpenCallSheet();
                  }}
                  className="inline-flex min-h-[46px] w-full items-center justify-center gap-2.5 border border-[#D98A3C]/60 bg-[#D98A3C]/[0.08] px-5 font-mono-tabular text-[11px] tracking-[0.16em] uppercase text-[#F4F1EA] transition-all duration-300 ease-optical hover:border-[#D98A3C] hover:bg-[#D98A3C] hover:text-[#0A0A0B] cursor-pointer sm:w-auto"
                >
                  <FileText className="h-3.5 w-3.5 shrink-0" strokeWidth={1.6} />
                  <span>{t.director.callSheetBtn}</span>
                </button>
              </MagneticButton>
            </div>
          </div>

          {/* RIGHT COLUMN: Live Craft Calibration Deck + Scrubbable 35mm Reel Timeline */}
          <div id="capabilities" className="reveal-act relative lg:col-span-7">
            {/* Director's Cut Pin 04 (Capabilities — positioned above header bar with zero text overlap) */}
            <DirectorPin
              anchorId="capabilities"
              active={directorsCut}
              audioEnabled={audioEnabled}
              className="-top-14 right-0"
            />

            <div className="flex items-center justify-between border-b border-white/[0.09] pb-4">
              <p className="font-mono-tabular text-[11px] tracking-[0.22em] text-[#9A968E]">
                {t.director.capabilitiesLabel}
              </p>
              <span className="font-mono-tabular text-[10px] tracking-[0.2em] text-[#D98A3C]">
                {t.director.capabilitiesCount}
              </span>
            </div>

            {/* Live Discipline Calibration Visual Stage */}
            <div className="mt-5">
              <DirectorCraftVisual
                visualId={activeVisualId}
                activeIndex={activeCap.index}
                deliverable={activeCap.deliverable[locale]}
                label={t.director.craftVisualLabel}
              />
            </div>

            {/* 4 Interactive Capability Rows */}
            <div className="divide-y divide-white/[0.09] border-y border-white/[0.09]">
              {CAPABILITIES.map((cap) => {
                const isOpen = activeCapIndex === cap.index;
                return (
                  <div
                    key={cap.index}
                    onMouseEnter={() => {
                      if (activeCapIndex !== cap.index) {
                        setActiveCapIndex(cap.index);
                        playHoverTick(audioEnabled);
                      }
                    }}
                    className={cn(
                      'relative transition-colors duration-300 ease-optical',
                      isOpen ? 'bg-[#121214]/90' : 'bg-transparent hover:bg-[#121214]/45',
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        playHoverTick(audioEnabled);
                        setActiveCapIndex(cap.index);
                      }}
                      aria-expanded={isOpen}
                      className="flex w-full items-start justify-between gap-4 px-3 py-5 text-left sm:px-5 cursor-pointer"
                    >
                      <div className="flex items-start gap-4 sm:gap-6">
                        <span
                          className={cn(
                            'pt-1 font-mono-tabular text-xs tracking-[0.2em] transition-colors duration-300',
                            isOpen ? 'text-[#D98A3C]' : 'text-[#9A968E]',
                          )}
                        >
                          {cap.index}
                        </span>
                        <div>
                          <h3
                            className={cn(
                              'font-serif text-[clamp(1.45rem,2.6vw,2.05rem)] leading-tight transition-colors duration-300',
                              isOpen ? 'text-[#F4F1EA]' : 'text-[#F4F1EA]/85',
                            )}
                          >
                            {cap.title[locale]}
                          </h3>
                          <p className="mt-1.5 font-mono-tabular text-[10px] sm:text-[11px] tracking-[0.12em] text-[#9A968E]">
                            {cap.disciplines[locale]}
                          </p>
                        </div>
                      </div>

                      <ChevronRight
                        className={cn(
                          'mt-2 h-4 w-4 shrink-0 transition-transform duration-300 ease-optical',
                          isOpen ? 'rotate-90 text-[#D98A3C]' : 'text-[#9A968E]',
                        )}
                        strokeWidth={1.5}
                      />
                    </button>

                    {/* Smooth Editorial Reveal */}
                    <div
                      className={cn(
                        'grid transition-all duration-400 ease-optical',
                        isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0',
                      )}
                    >
                      <div className="overflow-hidden">
                        <div className="flex flex-col gap-3 px-3 pb-5 pl-11 sm:flex-row sm:items-end sm:justify-between sm:px-5 sm:pl-16">
                          <p className="max-w-xl text-sm leading-relaxed text-[#9A968E]">
                            {cap.detail[locale]}
                          </p>
                          <span className="shrink-0 self-start font-mono-tabular text-[10px] tracking-[0.16em] text-[#D98A3C] sm:self-end">
                            {cap.deliverable[locale]}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* INTERACTIVE 35MM FILM-REEL CAREER CREDITS TIMELINE (2020–2026) */}
            <div className="mt-14">
              <div className="flex items-center justify-between border-b border-white/[0.09] pb-4">
                <p className="font-mono-tabular text-[11px] tracking-[0.22em] text-[#D98A3C]">
                  {t.director.creditsLabel}
                </p>
                <span className="font-mono-tabular text-[10px] tracking-[0.2em] text-[#9A968E]">
                  {t.director.creditsTag}
                </span>
              </div>

              {/* Horizontal Scrubbable 35mm Era Playhead Rail */}
              <div className="mt-5 border border-white/[0.09] bg-[#0D0D0F] px-4 py-4 sm:px-5">
                <div className="relative flex items-center justify-between gap-2">
                  {/* Base Track Hairline */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 right-4 left-4 h-px -translate-y-1/2 bg-white/15"
                  />
                  {/* Active Amber Progress Fill */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-4 h-[2px] -translate-y-1/2 bg-[#D98A3C] transition-all duration-400 ease-optical"
                    style={{
                      width: `calc((100% - 2rem) * ${(playheadPercent / 100).toFixed(4)})`,
                    }}
                  />

                  {CAREER_CREDITS.map((item, idx) => {
                    const isSelected = activeEraIdx === idx;
                    return (
                      <button
                        key={item.period}
                        type="button"
                        aria-current={isSelected ? 'step' : undefined}
                        onClick={() => {
                          playSwitchClick(audioEnabled, true);
                          setActiveEraIdx(idx);
                        }}
                        onMouseEnter={() => {
                          if (activeEraIdx !== idx) {
                            playHoverTick(audioEnabled);
                            setActiveEraIdx(idx);
                          }
                        }}
                        className={cn(
                          'relative z-10 flex min-h-[38px] items-center justify-center border px-2.5 font-mono-tabular text-[10px] tracking-[0.14em] transition-all duration-300 cursor-pointer sm:px-3.5',
                          isSelected
                            ? 'border-[#D98A3C] bg-[#0A0A0B] text-[#D98A3C] shadow-[0_0_20px_-6px_rgba(217,138,60,0.6)]'
                            : 'border-white/12 bg-[#0A0A0B] text-[#9A968E] hover:border-white/30 hover:text-[#F4F1EA]',
                        )}
                      >
                        {item.period}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Credits Ledger Synced with Active Era Playhead */}
              <ol className="mt-2 divide-y divide-white/[0.07] border-b border-white/[0.07]">
                {CAREER_CREDITS.map((item, idx) => {
                  const isActive = activeEraIdx === idx;
                  return (
                    <li
                      key={item.period}
                      onMouseEnter={() => setActiveEraIdx(idx)}
                      onClick={() => setActiveEraIdx(idx)}
                      className={cn(
                        'grid grid-cols-1 gap-2 px-3 py-5 transition-colors duration-300 sm:grid-cols-12 sm:items-baseline sm:gap-4 sm:px-4 cursor-pointer',
                        isActive ? 'bg-[#121214]/90' : 'hover:bg-white/[0.02]',
                      )}
                    >
                      <div className="font-mono-tabular text-xs tracking-[0.18em] text-[#D98A3C] sm:col-span-3">
                        {item.period}
                      </div>
                      <div className="sm:col-span-6">
                        <p
                          className={cn(
                            'font-serif text-xl leading-snug transition-colors duration-300',
                            isActive ? 'text-[#F4F1EA]' : 'text-[#F4F1EA]/78',
                          )}
                        >
                          {item.role[locale]}
                        </p>
                        <p className="mt-0.5 text-xs text-[#9A968E]">
                          {item.organization[locale]}
                        </p>
                      </div>
                      <div className="flex items-center justify-between sm:col-span-3 sm:flex-col sm:items-end sm:text-right">
                        <span className="font-mono-tabular text-[10px] tracking-[0.18em] text-[#9A968E]">
                          {item.location[locale]}
                        </span>
                        <span
                          className={cn(
                            'mt-0.5 font-mono-tabular text-[9px] tracking-[0.22em] transition-colors',
                            isActive ? 'text-[#D98A3C]' : 'text-[#9A968E]/70',
                          )}
                        >
                          {item.creditTag[locale]}
                        </span>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
