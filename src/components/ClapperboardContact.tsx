'use client';

import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { motion } from 'motion/react';
import { Check, Copy, Download, Mail, RotateCcw } from 'lucide-react';
import { SITE_META } from '../data/site';
import { useLanguage } from '../i18n/LanguageContext';
import { playClapperClap, playHoverTick, playSwitchClick } from '../utils/audio';
import {
  buildProductionDispatchText,
  computeBriefReadiness,
  formatLiveSmpte,
  formatSlateDate,
  formatStudioTimezone,
  resolveProductionPlan,
  type StudioClockSnapshot,
} from '../utils/productionSlate';
import { DirectorPin } from './DirectorsCutOverlay';
import { MagneticButton } from './MagneticButton';
import {
  ProductionDispatchDesk,
  type LoggedTakeEntry,
} from './ProductionDispatchDesk';
import { cn } from '../utils/cn';

const SSR_STUDIO_CLOCK: StudioClockSnapshot = {
  witaTime: '--:--',
  isStudioHours: true,
  offsetLabel: 'WITA · UTC+8',
};

interface ClapperboardContactProps {
  audioEnabled: boolean;
  directorsCut: boolean;
}

async function copyTextSafe(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const el = document.createElement('textarea');
    el.value = text;
    el.setAttribute('readonly', '');
    el.style.position = 'fixed';
    el.style.opacity = '0';
    document.body.appendChild(el);
    try {
      el.select();
      return document.execCommand('copy');
    } finally {
      document.body.removeChild(el);
    }
  }
}

export function ClapperboardContact({
  audioEnabled,
  directorsCut,
}: ClapperboardContactProps) {
  const { t } = useLanguage();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [projectTypeIdx, setProjectTypeIdx] = useState(0);
  const [budgetIdx, setBudgetIdx] = useState(1);
  const [paceIdx, setPaceIdx] = useState(1);
  const [brief, setBrief] = useState('');
  const [takeNumber, setTakeNumber] = useState(1);
  const [clapperPhase, setClapperPhase] = useState<'open' | 'windup' | 'closed'>('open');
  const [amberFlash, setAmberFlash] = useState(false);
  const [recorded, setRecorded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [emailCopied, setEmailCopied] = useState(false);
  const [copiedTakeNumber, setCopiedTakeNumber] = useState<number | null>(null);
  const [loggedTakes, setLoggedTakes] = useState<LoggedTakeEntry[]>([]);

  // Deterministic SSR initial values — synced to client clock/timezone post-hydration
  const [liveSmpte, setLiveSmpte] = useState('00:00:00:00');
  const [lockedSmpte, setLockedSmpte] = useState<string | null>(null);
  const [todayFormatted, setTodayFormatted] = useState('----.--.--');
  const [studioClock, setStudioClock] = useState<StudioClockSnapshot>(SSR_STUDIO_CLOCK);
  const [inViewport, setInViewport] = useState(false);

  const sectionRef = useRef<HTMLElement | null>(null);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

  // Only tick the 24fps SMPTE LED clock while Act 05 is near the viewport and not locked
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      const id = window.setTimeout(() => setInViewport(true), 0);
      return () => window.clearTimeout(id);
    }
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setInViewport(entry.isIntersecting);
      },
      { rootMargin: '200px 0px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const syncNow = () => {
      const now = new Date();
      setTodayFormatted(formatSlateDate(now));
      setStudioClock(formatStudioTimezone(now));
      if (!lockedSmpte) {
        setLiveSmpte(formatLiveSmpte(now, 24));
      }
    };

    const initTimer = window.setTimeout(syncNow, 0);
    const clockInterval = window.setInterval(() => {
      const now = new Date();
      setTodayFormatted(formatSlateDate(now));
      setStudioClock(formatStudioTimezone(now));
    }, 30_000);

    return () => {
      window.clearTimeout(initTimer);
      window.clearInterval(clockInterval);
    };
  }, [lockedSmpte]);

  useEffect(() => {
    if (!inViewport || recorded || lockedSmpte) return;
    // Update at ~12Hz for smooth LED readout with minimal React overhead
    const intervalId = window.setInterval(() => {
      setLiveSmpte(formatLiveSmpte(new Date(), 24));
    }, 84);
    return () => window.clearInterval(intervalId);
  }, [inViewport, recorded, lockedSmpte]);

  const scheduleTimer = (fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
  };

  const plan = useMemo(
    () => resolveProductionPlan(projectTypeIdx, budgetIdx, paceIdx),
    [projectTypeIdx, budgetIdx, paceIdx],
  );

  const readiness = useMemo(
    () => computeBriefReadiness({ name, email, brief }),
    [name, email, brief],
  );

  const selectedProjectType = t.contact.projectTypes[projectTypeIdx] ?? t.contact.projectTypes[0];
  const selectedBudget = t.contact.budgets[budgetIdx] ?? t.contact.budgets[1];
  const selectedPace = t.contact.paces[paceIdx] ?? t.contact.paces[1];
  const durationLabel = `${plan.durationWeeks[0]}–${plan.durationWeeks[1]} ${t.contact.desk.weeksUnit}`;
  const paddedTake = String(takeNumber).padStart(2, '0');
  const displaySmpte = lockedSmpte ?? liveSmpte;

  const formattedBriefText = useMemo(
    () =>
      buildProductionDispatchText({
        takeNumber,
        dateFormatted: todayFormatted,
        smpteLocked: displaySmpte,
        name,
        email,
        projectTypeLabel: selectedProjectType,
        budgetLabel: selectedBudget,
        paceLabel: selectedPace,
        durationLabel,
        slateCode: plan.slateCode,
        brief,
      }),
    [
      brief,
      displaySmpte,
      durationLabel,
      email,
      name,
      plan.slateCode,
      selectedBudget,
      selectedPace,
      selectedProjectType,
      takeNumber,
      todayFormatted,
    ],
  );

  const mailtoHref = useMemo(() => {
    const safeName = (name.trim() || 'New Project').replace(/[\r\n]+/g, ' ');
    const subject = `[TAKE ${paddedTake}] ${selectedProjectType} — ${safeName}`;
    return `mailto:${SITE_META.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(formattedBriefText)}`;
  }, [formattedBriefText, name, paddedTake, selectedProjectType]);

  const handlePreviewSnap = () => {
    if (clapperPhase !== 'open' || recorded) return;
    const snapStamp = formatLiveSmpte(new Date(), 24);
    setClapperPhase('windup');
    scheduleTimer(() => {
      setClapperPhase('closed');
    }, 90);
    scheduleTimer(() => {
      playClapperClap(audioEnabled);
      setLockedSmpte(snapStamp);
      setAmberFlash(true);
    }, 180);
    scheduleTimer(() => {
      setAmberFlash(false);
    }, 460);
    scheduleTimer(() => {
      setClapperPhase('open');
      setLockedSmpte(null);
    }, 760);
  };

  const handleApplyPreset = (presetTypeIdx: number, presetBrief: string) => {
    playSwitchClick(audioEnabled, true);
    setProjectTypeIdx(presetTypeIdx);
    setBrief(presetBrief);
    setError(null);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (clapperPhase !== 'open') return;

    if (!readiness.ready) {
      setError(t.contact.validationError);
      playSwitchClick(audioEnabled, false);
      return;
    }

    const impactStamp = formatLiveSmpte(new Date(), 24);
    const snapshotText = buildProductionDispatchText({
      takeNumber,
      dateFormatted: todayFormatted,
      smpteLocked: impactStamp,
      name,
      email,
      projectTypeLabel: selectedProjectType,
      budgetLabel: selectedBudget,
      paceLabel: selectedPace,
      durationLabel,
      slateCode: plan.slateCode,
      brief,
    });

    setError(null);
    setClapperPhase('windup');

    scheduleTimer(() => {
      setClapperPhase('closed');
    }, 90);

    // Physical wooden clapperboard impact synced to hinge snap completion
    scheduleTimer(() => {
      playClapperClap(audioEnabled);
      setLockedSmpte(impactStamp);
      setAmberFlash(true);
      setRecorded(true);
      setLoggedTakes((prev) => [
        {
          takeNumber,
          smpteLocked: impactStamp,
          projectTypeLabel: selectedProjectType,
          budgetLabel: selectedBudget,
          formattedText: snapshotText,
        },
        ...prev,
      ]);
    }, 195);

    scheduleTimer(() => {
      setAmberFlash(false);
    }, 680);
  };

  const handleCopyBrief = async () => {
    const ok = await copyTextSafe(formattedBriefText);
    if (ok) {
      setCopied(true);
      playSwitchClick(audioEnabled, true);
      scheduleTimer(() => setCopied(false), 2400);
    }
  };

  const handleDownloadBrief = () => {
    playSwitchClick(audioEnabled, true);
    const blob = new Blob([formattedBriefText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `yusuf-production-slate-take-${paddedTake}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleCopyEmail = async () => {
    const ok = await copyTextSafe(SITE_META.email);
    if (ok) {
      setEmailCopied(true);
      playSwitchClick(audioEnabled, true);
      scheduleTimer(() => setEmailCopied(false), 2200);
    }
  };

  const handleCopyLoggedTake = async (entry: LoggedTakeEntry) => {
    const ok = await copyTextSafe(entry.formattedText);
    if (ok) {
      setCopiedTakeNumber(entry.takeNumber);
      playSwitchClick(audioEnabled, true);
      scheduleTimer(() => setCopiedTakeNumber(null), 2200);
    }
  };

  const handleNewTake = () => {
    playSwitchClick(audioEnabled, true);
    setClapperPhase('open');
    setRecorded(false);
    setLockedSmpte(null);
    setTakeNumber((prev) => prev + 1);
  };

  return (
    <section
      ref={sectionRef}
      id="contact"
      data-act="act-05"
      className="relative border-t border-white/[0.08] py-20 sm:py-28 lg:py-32"
    >
      <div className="relative mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        {/* Director's Cut Pin 05 (Clapperboard) */}
        <DirectorPin
          anchorId="clapperboard"
          active={directorsCut}
          audioEnabled={audioEnabled}
          className="top-0 right-4 sm:right-6 lg:right-10"
        />

        {/* Editorial Asymmetric Header */}
        <div className="reveal-act grid grid-cols-1 items-end gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="font-mono-tabular text-[11px] tracking-[0.22em] text-[#D98A3C]">
              {t.contact.actLabel}
            </p>
            <h2 className="mt-3 max-w-2xl font-serif text-[clamp(2.4rem,5vw,4.3rem)] leading-[0.98] tracking-[-0.02em] text-balance text-[#F4F1EA]">
              {t.contact.heading}
            </h2>
          </div>

          <div className="lg:col-span-5">
            <p className="max-w-lg text-sm leading-relaxed text-[#9A968E] sm:text-[15px]">
              {t.contact.subheading}
            </p>
          </div>
        </div>

        {/* 12-COLUMN DIRECTOR'S PRODUCTION DISPATCH DESK */}
        <div className="reveal-act mt-10 grid grid-cols-1 items-start gap-8 lg:mt-14 lg:grid-cols-12 lg:gap-10">
          {/* LEFT COLUMN (7/12): SMART TIMECODE CLAPPERBOARD SLATE */}
          <div className="relative pt-14 sm:pt-20 lg:col-span-7 lg:pt-24">
            {/* Interactive Hinged Top Clapper Stick */}
            <motion.button
              type="button"
              onClick={handlePreviewSnap}
              disabled={recorded}
              data-cursor="action"
              data-testid="clapper-stick"
              data-clapper-phase={clapperPhase}
              aria-label={t.contact.snapClapperLabel}
              title={t.contact.snapPreviewHint}
              animate={{
                rotate:
                  clapperPhase === 'closed'
                    ? 0
                    : clapperPhase === 'windup'
                      ? -17
                      : -11,
              }}
              transition={
                clapperPhase === 'closed'
                  ? { type: 'spring', stiffness: 780, damping: 28, mass: 0.7 }
                  : { duration: 0.16, ease: [0.22, 1, 0.36, 1] }
              }
              className={cn(
                'group relative z-20 block h-8 w-full origin-bottom-left border border-white/15 bg-[#121214] text-left shadow-[0_10px_30px_rgba(0,0,0,0.65)] sm:h-10',
                !recorded ? 'cursor-pointer hover:border-[#D98A3C]/70' : 'cursor-default',
              )}
            >
              <div className="clapper-stripes h-full w-full opacity-90" />
              {/* Metallic Corner Hinge Rivet */}
              <span className="absolute bottom-1.5 left-3 h-3 w-3 rounded-full border border-white/40 bg-[#0A0A0B]" />
              {!recorded && (
                <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 border border-white/15 bg-[#0A0A0B]/90 px-2 py-0.5 font-mono-tabular text-[9px] tracking-[0.18em] text-[#D98A3C] opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                  {t.contact.snapPreviewHint}
                </span>
              )}
            </motion.button>

            {/* Lower Fixed Slate Bar */}
            <div
              aria-hidden="true"
              className="relative z-10 h-5 w-full border-x border-b border-white/15 bg-[#121214] sm:h-6"
            >
              <div className="clapper-stripes-lower h-full w-full opacity-80" />
            </div>

            {/* Matte Smart Slate Body */}
            <div
              className={cn(
                'relative overflow-hidden border-x border-b bg-[#121214] transition-all duration-500 ease-optical',
                amberFlash
                  ? 'border-[#D98A3C] shadow-[0_0_70px_-10px_rgba(217,138,60,0.55)]'
                  : 'border-white/[0.11] shadow-[0_32px_90px_-30px_rgba(0,0,0,0.9)]',
              )}
            >
              {/* Camera Shutter Flash Overlay synced with Clapper Impact */}
              <div
                aria-hidden="true"
                className={cn(
                  'pointer-events-none absolute inset-0 z-30 bg-[#F4F1EA]/12 transition-opacity duration-300',
                  amberFlash ? 'opacity-100' : 'opacity-0',
                )}
              />

              {/* DIGITAL SMPTE LED TIMECODE BAR (Denecke Smart Slate Signature) */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.09] bg-[#0A0A0B] px-4 py-3.5 sm:px-6">
                <div className="flex items-center gap-3">
                  <span
                    data-testid="slate-smpte-readout"
                    data-smpte-locked={Boolean(lockedSmpte)}
                    className={cn(
                      'font-mono-tabular text-xl font-semibold tracking-[0.18em] transition-colors sm:text-2xl',
                      lockedSmpte ? 'text-[#D98A3C]' : 'text-[#F4F1EA]',
                    )}
                  >
                    {displaySmpte}
                  </span>
                </div>

                <div className="flex items-center gap-3 font-mono-tabular text-[10px] tracking-[0.2em]">
                  <span className={cn(lockedSmpte ? 'text-[#D98A3C]' : 'text-[#9A968E]')}>
                    {lockedSmpte ? t.contact.timecodeLocked : t.contact.timecodeLive}
                  </span>
                  <span aria-hidden="true" className="text-white/20">
                    /
                  </span>
                  <span className="text-[#F4F1EA]">
                    {t.contact.slateTake} {paddedTake}
                  </span>
                </div>
              </div>

              {/* Slate Production Metadata Header Grid */}
              <div className="grid grid-cols-2 divide-x divide-y divide-white/[0.09] border-b border-white/[0.09] font-mono-tabular sm:grid-cols-4 sm:divide-y-0">
                <div className="px-4 py-3 sm:px-5">
                  <p className="text-[9px] tracking-[0.22em] text-[#9A968E]">
                    {t.contact.slateProduction}
                  </p>
                  <p className="mt-1 truncate text-xs font-medium tracking-[0.12em] text-[#F4F1EA]">
                    {plan.reelFormat}
                  </p>
                </div>
                <div className="px-4 py-3 sm:px-5">
                  <p className="text-[9px] tracking-[0.22em] text-[#9A968E]">
                    {t.contact.slateDirector}
                  </p>
                  <p className="mt-1 text-xs font-medium tracking-[0.14em] text-[#D98A3C]">
                    {t.contact.slateDirectorVal}
                  </p>
                </div>
                <div className="px-4 py-3 sm:px-5">
                  <p className="text-[9px] tracking-[0.22em] text-[#9A968E]">
                    {t.contact.slateTake}
                  </p>
                  <p className="mt-1 text-xs font-medium tracking-[0.18em] text-[#F4F1EA]">
                    {paddedTake}
                  </p>
                </div>
                <div className="px-4 py-3 sm:px-5">
                  <p className="text-[9px] tracking-[0.22em] text-[#9A968E]">
                    {t.contact.slateDate}
                  </p>
                  <p className="mt-1 text-xs font-medium tracking-[0.16em] text-[#F4F1EA]">
                    {todayFormatted}
                  </p>
                </div>
              </div>

              {/* Slate Exposure / Brief Readiness Meter */}
              {!recorded && (
                <div className="border-b border-white/[0.08] bg-[#0E0E10] px-4 py-2.5 sm:px-6">
                  <div className="flex items-center justify-between gap-2 font-mono-tabular text-[9px] tracking-[0.2em]">
                    <span className="text-[#9A968E]">
                      {t.contact.exposureLabel} ·{' '}
                      <span
                        className={cn(
                          readiness.ready ? 'text-[#D98A3C]' : 'text-[#9A968E]',
                        )}
                      >
                        {readiness.ready
                          ? t.contact.exposureReady
                          : t.contact.exposurePending}
                      </span>
                    </span>
                    <span
                      data-testid="slate-exposure-percent"
                      className={cn(
                        readiness.ready ? 'text-[#D98A3C]' : 'text-[#F4F1EA]',
                      )}
                    >
                      {readiness.percent}%
                    </span>
                  </div>
                  <div
                    aria-hidden="true"
                    className="mt-2 h-1 w-full overflow-hidden bg-white/[0.07]"
                  >
                    <div
                      style={{ transform: `scaleX(${readiness.percent / 100})` }}
                      className="h-full w-full origin-left bg-[#D98A3C] transition-transform duration-300 ease-optical"
                    />
                  </div>
                </div>
              )}

              {/* Slate Form OR Recorded Take Confirmation */}
              {!recorded ? (
                <form onSubmit={handleSubmit} noValidate className="p-5 sm:p-7 lg:p-8">
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="slate-name"
                        className="block font-mono-tabular text-[10px] tracking-[0.22em] text-[#9A968E]"
                      >
                        {t.contact.nameLabel}
                      </label>
                      <input
                        id="slate-name"
                        type="text"
                        required
                        maxLength={120}
                        value={name}
                        onChange={(e) => {
                          setName(e.target.value);
                          if (error) setError(null);
                        }}
                        placeholder={t.contact.namePlaceholder}
                        className="mt-2 w-full border-b border-white/[0.16] bg-transparent py-2.5 text-sm text-[#F4F1EA] placeholder:text-[#9A968E]/45 transition-colors duration-300 focus:border-[#D98A3C] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="slate-email"
                        className="block font-mono-tabular text-[10px] tracking-[0.22em] text-[#9A968E]"
                      >
                        {t.contact.emailLabel}
                      </label>
                      <input
                        id="slate-email"
                        type="email"
                        required
                        maxLength={254}
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (error) setError(null);
                        }}
                        placeholder={t.contact.emailPlaceholder}
                        className="mt-2 w-full border-b border-white/[0.16] bg-transparent py-2.5 text-sm text-[#F4F1EA] placeholder:text-[#9A968E]/45 transition-colors duration-300 focus:border-[#D98A3C] focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Project Type Selector */}
                  <div className="mt-7">
                    <p className="font-mono-tabular text-[10px] tracking-[0.22em] text-[#9A968E]">
                      {t.contact.typeLabel}
                    </p>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {t.contact.projectTypes.map((label, idx) => {
                        const active = projectTypeIdx === idx;
                        return (
                          <button
                            key={label}
                            type="button"
                            aria-pressed={active}
                            onClick={() => {
                              playHoverTick(audioEnabled);
                              setProjectTypeIdx(idx);
                            }}
                            className={cn(
                              'min-h-[42px] border px-3.5 text-xs tracking-[0.04em] transition-all duration-200 ease-optical cursor-pointer whitespace-nowrap',
                              active
                                ? 'border-[#D98A3C] bg-[#D98A3C]/14 text-[#D98A3C]'
                                : 'border-white/[0.11] bg-[#0A0A0B]/60 text-[#9A968E] hover:border-[#C26D2D]/60 hover:text-[#F4F1EA]',
                            )}
                          >
                            {label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Budget & Schedule Pace Row */}
                  <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
                    <div>
                      <p className="font-mono-tabular text-[10px] tracking-[0.22em] text-[#9A968E]">
                        {t.contact.budgetLabel}
                      </p>
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        {t.contact.budgets.map((label, idx) => {
                          const active = budgetIdx === idx;
                          return (
                            <button
                              key={label}
                              type="button"
                              aria-pressed={active}
                              onClick={() => {
                                playHoverTick(audioEnabled);
                                setBudgetIdx(idx);
                              }}
                              className={cn(
                                'min-h-[40px] border px-3.5 font-mono-tabular text-xs tracking-[0.1em] transition-all duration-200 ease-optical cursor-pointer whitespace-nowrap',
                                active
                                  ? 'border-[#D98A3C] bg-[#D98A3C]/14 text-[#D98A3C]'
                                  : 'border-white/[0.11] bg-[#0A0A0B]/60 text-[#9A968E] hover:border-[#C26D2D]/60 hover:text-[#F4F1EA]',
                              )}
                            >
                              {label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <p className="font-mono-tabular text-[10px] tracking-[0.22em] text-[#9A968E]">
                        {t.contact.paceLabel}
                      </p>
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        {t.contact.paces.map((label, idx) => {
                          const active = paceIdx === idx;
                          return (
                            <button
                              key={label}
                              type="button"
                              aria-pressed={active}
                              onClick={() => {
                                playHoverTick(audioEnabled);
                                setPaceIdx(idx);
                              }}
                              className={cn(
                                'min-h-[40px] border px-3.5 font-mono-tabular text-xs tracking-[0.08em] transition-all duration-200 ease-optical cursor-pointer whitespace-nowrap',
                                active
                                  ? 'border-[#D98A3C] bg-[#D98A3C]/14 text-[#D98A3C]'
                                  : 'border-white/[0.11] bg-[#0A0A0B]/60 text-[#9A968E] hover:border-[#C26D2D]/60 hover:text-[#F4F1EA]',
                              )}
                            >
                              {label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Quick Treatment Starters + Brief Input */}
                  <div className="mt-7">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label
                        htmlFor="slate-brief"
                        className="block font-mono-tabular text-[10px] tracking-[0.22em] text-[#9A968E]"
                      >
                        {t.contact.briefLabel}
                      </label>
                      <span className="font-mono-tabular text-[9px] tracking-[0.18em] text-[#9A968E]/80">
                        {t.contact.quickPresetsLabel}
                      </span>
                    </div>

                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {t.contact.quickPresets.map((preset) => (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => handleApplyPreset(preset.typeIdx, preset.brief)}
                          className="min-h-[34px] border border-white/[0.09] bg-[#0A0A0B]/70 px-2.5 font-mono-tabular text-[10px] tracking-[0.08em] text-[#9A968E] transition-colors hover:border-[#D98A3C]/60 hover:text-[#F4F1EA] cursor-pointer whitespace-nowrap"
                        >
                          + {preset.label}
                        </button>
                      ))}
                    </div>

                    <textarea
                      id="slate-brief"
                      rows={4}
                      required
                      maxLength={1500}
                      value={brief}
                      onChange={(e) => {
                        setBrief(e.target.value);
                        if (error) setError(null);
                      }}
                      placeholder={t.contact.briefPlaceholder}
                      className="mt-3 w-full resize-y border-b border-white/[0.16] bg-transparent py-2.5 text-sm leading-relaxed text-[#F4F1EA] placeholder:text-[#9A968E]/45 transition-colors duration-300 focus:border-[#D98A3C] focus:outline-none"
                    />
                  </div>

                  {error && (
                    <p
                      role="alert"
                      className="mt-4 font-mono-tabular text-xs tracking-[0.06em] text-[#E5484D]"
                    >
                      {error}
                    </p>
                  )}

                  {/* Submit Action */}
                  <div className="mt-8 flex flex-col items-stretch justify-between gap-4 border-t border-white/[0.08] pt-6 sm:flex-row sm:items-center">
                    <span className="font-mono-tabular text-[10px] tracking-[0.16em] text-[#9A968E]">
                      {t.contact.directToLabel}: {SITE_META.email}
                    </span>

                    <MagneticButton className="inline-flex">
                      <button
                        type="submit"
                        className="inline-flex w-full min-h-[48px] items-center justify-center gap-2.5 border border-[#D98A3C] bg-[#D98A3C] px-7 font-mono-tabular text-xs font-semibold tracking-[0.18em] text-[#0A0A0B] transition-all duration-300 ease-optical hover:border-[#F4F1EA] hover:bg-[#F4F1EA] cursor-pointer whitespace-nowrap sm:w-auto"
                      >
                        <span>{t.contact.submitBtn}</span>
                      </button>
                    </MagneticButton>
                  </div>
                </form>
              ) : (
                /* Recorded Take Warm Amber Confirmation with Stamped Seal */
                <div className="p-6 sm:p-8">
                  <div className="relative overflow-hidden border border-[#D98A3C]/50 bg-[#D98A3C]/[0.08] p-5 sm:p-6">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="font-mono-tabular text-xs font-medium tracking-[0.2em] text-[#D98A3C]">
                        {t.contact.recordedBanner.replace('{take}', paddedTake)}
                      </div>

                      <motion.div
                        data-testid="take-logged-stamp"
                        initial={{ opacity: 0, scale: 1.45, rotate: -10 }}
                        animate={{ opacity: 1, scale: 1, rotate: -2 }}
                        transition={{ type: 'spring', stiffness: 460, damping: 24, delay: 0.06 }}
                        className="border border-[#D98A3C] bg-[#0A0A0B]/85 px-3 py-1 font-mono-tabular text-[10px] font-semibold tracking-[0.22em] text-[#D98A3C]"
                      >
                        {t.contact.loggedStamp.replace('{take}', paddedTake)}
                      </motion.div>
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-[#F4F1EA]/85">
                      {t.contact.recordedDesc}
                    </p>
                  </div>

                  {/* Formatted Slate Preview */}
                  <pre className="mt-5 overflow-x-auto border border-white/[0.09] bg-[#0A0A0B] p-4 font-mono-tabular text-xs leading-relaxed whitespace-pre-wrap text-[#9A968E]">
                    {formattedBriefText}
                  </pre>

                  <div className="mt-5 flex flex-wrap items-center gap-2.5">
                    <a
                      href={mailtoHref}
                      className="inline-flex min-h-[44px] items-center gap-2 border border-[#D98A3C] bg-[#D98A3C] px-4 font-mono-tabular text-xs font-semibold tracking-[0.12em] uppercase text-[#0A0A0B] transition-colors duration-200 hover:border-[#F4F1EA] hover:bg-[#F4F1EA] whitespace-nowrap"
                    >
                      <Mail className="h-3.5 w-3.5" strokeWidth={1.5} />
                      <span>{t.contact.openMailBtn}</span>
                    </a>

                    <button
                      type="button"
                      onClick={handleCopyBrief}
                      className="inline-flex min-h-[44px] items-center gap-2 border border-white/15 px-4 font-mono-tabular text-xs tracking-[0.12em] uppercase text-[#F4F1EA] transition-colors duration-200 hover:border-[#D98A3C] hover:text-[#D98A3C] cursor-pointer whitespace-nowrap"
                    >
                      {copied ? (
                        <Check className="h-3.5 w-3.5 text-[#D98A3C]" strokeWidth={1.5} />
                      ) : (
                        <Copy className="h-3.5 w-3.5" strokeWidth={1.5} />
                      )}
                      <span>{copied ? t.contact.copiedBtn : t.contact.copyBriefBtn}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleDownloadBrief}
                      className="inline-flex min-h-[44px] items-center gap-2 border border-white/15 px-4 font-mono-tabular text-xs tracking-[0.12em] uppercase text-[#F4F1EA] transition-colors duration-200 hover:border-[#D98A3C] hover:text-[#D98A3C] cursor-pointer whitespace-nowrap"
                    >
                      <Download className="h-3.5 w-3.5" strokeWidth={1.5} />
                      <span>{t.contact.downloadBriefBtn}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleNewTake}
                      className="inline-flex min-h-[44px] items-center gap-2 border border-white/10 px-4 font-mono-tabular text-xs tracking-[0.12em] uppercase text-[#9A968E] transition-colors duration-200 hover:border-white/30 hover:text-[#F4F1EA] cursor-pointer whitespace-nowrap"
                    >
                      <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
                      <span>{t.contact.newTakeBtn}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT COLUMN (5/12): LIVE PRODUCTION BREAKDOWN & STUDIO DESK */}
          <div className="lg:col-span-5 lg:pt-24">
            <ProductionDispatchDesk
              plan={plan}
              paceLabel={selectedPace}
              studioClock={studioClock}
              emailCopied={emailCopied}
              onCopyEmail={handleCopyEmail}
              loggedTakes={loggedTakes}
              copiedTakeNumber={copiedTakeNumber}
              onCopyLoggedTake={handleCopyLoggedTake}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
