'use client';

import { useEffect, useRef } from 'react';
import { ExternalLink, Printer, X } from 'lucide-react';
import { CAPABILITIES, CAREER_CREDITS, SITE_META } from '../data/site';
import { useLanguage } from '../i18n/LanguageContext';
import { playSwitchClick } from '../utils/audio';

interface CallSheetModalProps {
  open: boolean;
  audioEnabled: boolean;
  onClose: () => void;
}

export function CallSheetModal({ open, audioEnabled, onClose }: CallSheetModalProps) {
  const { locale, t } = useLanguage();
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!open) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;
    closeBtnRef.current?.focus();

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      previouslyFocused?.focus?.();
    };
  }, [onClose, open]);

  if (!open) return null;

  const cs = t.director.callSheet;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="callsheet-modal-title"
      data-testid="callsheet-modal"
      className="fixed inset-0 z-[60] flex items-center justify-center bg-[#040405]/95 p-4 sm:p-6 print:static print:bg-white print:p-0"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          playSwitchClick(audioEnabled, false);
          onClose();
        }
      }}
    >
      <div
        data-lenis-prevent
        className="relative flex max-h-[90dvh] w-full max-w-3xl flex-col overflow-hidden border border-white/15 bg-[#101012] shadow-[0_32px_100px_-16px_rgba(0,0,0,0.95)] print:max-h-none print:border-0 print:bg-white print:text-black print:shadow-none"
      >
        {/* Top Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.1] bg-[#0B0B0D] px-5 py-3.5 sm:px-7 print:hidden">
          <span className="font-mono-tabular text-[10px] tracking-[0.22em] text-[#D98A3C]">
            {cs.eyebrow}
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                playSwitchClick(audioEnabled, true);
                window.print();
              }}
              className="inline-flex min-h-[42px] items-center gap-2 border border-[#D98A3C] bg-[#D98A3C] px-3.5 font-mono-tabular text-[10px] font-semibold tracking-[0.16em] uppercase text-[#0A0A0B] transition-colors hover:bg-[#F4F1EA] hover:border-[#F4F1EA] cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" strokeWidth={1.6} />
              <span>{cs.printBtn}</span>
            </button>

            <button
              ref={closeBtnRef}
              type="button"
              onClick={() => {
                playSwitchClick(audioEnabled, false);
                onClose();
              }}
              className="inline-flex min-h-[42px] items-center gap-2 border border-white/14 px-3 font-mono-tabular text-[10px] tracking-[0.18em] text-[#9A968E] transition-colors hover:border-[#D98A3C] hover:text-[#F4F1EA] cursor-pointer"
            >
              <span>{cs.closeBtn}</span>
              <X className="h-3.5 w-3.5" strokeWidth={1.5} />
            </button>
          </div>
        </div>

        {/* Printable Production Call Sheet Content */}
        <div className="overflow-y-auto px-5 py-6 sm:px-8 sm:py-8">
          {/* Header Block */}
          <div className="border-b border-white/[0.1] pb-6 print:border-neutral-300">
            <p className="hidden font-mono-tabular text-[10px] tracking-[0.22em] text-[#D98A3C] print:block print:text-neutral-600">
              {cs.eyebrow}
            </p>
            <h3
              id="callsheet-modal-title"
              className="font-serif text-3xl leading-tight text-[#F4F1EA] sm:text-4xl print:mt-2 print:text-black"
            >
              {cs.title}
            </h3>
            <p className="mt-2 font-mono-tabular text-[11px] tracking-[0.14em] text-[#9A968E] print:text-neutral-600">
              {cs.subtitle}
            </p>
          </div>

          {/* Director Statement + 3 Credentials */}
          <div className="mt-6 grid grid-cols-1 gap-6 border-b border-white/[0.08] pb-6 sm:grid-cols-12 print:border-neutral-300">
            <div className="sm:col-span-8">
              <h4 className="font-mono-tabular text-[10px] tracking-[0.22em] text-[#D98A3C] print:text-neutral-700">
                {cs.sectionSummary}
              </h4>
              <p className="mt-2.5 text-sm leading-relaxed text-[#F4F1EA]/90 print:text-neutral-800">
                {t.director.bioLead}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-[#9A968E] print:text-neutral-600">
                {t.director.bioSecondary}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2 sm:col-span-4 sm:grid-cols-1">
              {t.director.stats.map((stat) => (
                <div
                  key={stat.label}
                  className="border border-white/[0.08] bg-[#0A0A0B]/70 px-3 py-2.5 print:border-neutral-300 print:bg-white"
                >
                  <p className="font-serif text-xl text-[#D98A3C] print:text-black">
                    {stat.value}
                  </p>
                  <p className="font-mono-tabular text-[9px] tracking-[0.14em] text-[#9A968E] print:text-neutral-600">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Core Capabilities */}
          <div className="mt-6 border-b border-white/[0.08] pb-6 print:border-neutral-300">
            <h4 className="font-mono-tabular text-[10px] tracking-[0.22em] text-[#D98A3C] print:text-neutral-700">
              {cs.sectionCapabilities}
            </h4>
            <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              {CAPABILITIES.map((cap) => (
                <div
                  key={cap.index}
                  className="border border-white/[0.08] bg-[#0A0A0B]/55 p-3.5 print:border-neutral-300 print:bg-white"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-serif text-lg text-[#F4F1EA] print:text-black">
                      {cap.title[locale]}
                    </span>
                    <span className="font-mono-tabular text-[9px] tracking-[0.16em] text-[#D98A3C] print:text-neutral-600">
                      {cap.index}
                    </span>
                  </div>
                  <p className="mt-1 font-mono-tabular text-[10px] tracking-[0.08em] text-[#9A968E] print:text-neutral-600">
                    {cap.disciplines[locale]}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Career Credits */}
          <div className="mt-6 border-b border-white/[0.08] pb-6 print:border-neutral-300">
            <h4 className="font-mono-tabular text-[10px] tracking-[0.22em] text-[#D98A3C] print:text-neutral-700">
              {cs.sectionCredits}
            </h4>
            <ol className="mt-3 divide-y divide-white/[0.07] print:divide-neutral-200">
              {CAREER_CREDITS.map((item) => (
                <li
                  key={item.period}
                  className="grid grid-cols-1 gap-1 py-2.5 sm:grid-cols-12 sm:items-baseline sm:gap-3"
                >
                  <span className="font-mono-tabular text-[11px] tracking-[0.16em] text-[#D98A3C] sm:col-span-3 print:text-neutral-700">
                    {item.period}
                  </span>
                  <div className="sm:col-span-6">
                    <p className="text-sm font-medium text-[#F4F1EA] print:text-black">
                      {item.role[locale]}
                    </p>
                    <p className="text-xs text-[#9A968E] print:text-neutral-600">
                      {item.organization[locale]}
                    </p>
                  </div>
                  <span className="font-mono-tabular text-[10px] tracking-[0.14em] text-[#9A968E] sm:col-span-3 sm:text-right print:text-neutral-600">
                    {item.location[locale]}
                  </span>
                </li>
              ))}
            </ol>
          </div>

          {/* Direct Production Channels */}
          <div className="mt-6">
            <h4 className="font-mono-tabular text-[10px] tracking-[0.22em] text-[#D98A3C] print:text-neutral-700">
              {cs.sectionContact}
            </h4>
            <div className="mt-3 flex flex-wrap items-center gap-3 font-mono-tabular text-[11px] tracking-[0.12em]">
              <a
                href={SITE_META.links.email}
                className="inline-flex items-center gap-1.5 border border-white/12 px-3 py-2 text-[#F4F1EA] transition-colors hover:border-[#D98A3C] hover:text-[#D98A3C] print:border-neutral-300 print:text-black"
              >
                <span>{SITE_META.email}</span>
                <ExternalLink className="h-3 w-3" strokeWidth={1.5} />
              </a>
              <a
                href={SITE_META.links.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 border border-white/12 px-3 py-2 text-[#9A968E] transition-colors hover:border-[#D98A3C] hover:text-[#F4F1EA] print:border-neutral-300 print:text-black"
              >
                <span>GITHUB</span>
                <ExternalLink className="h-3 w-3" strokeWidth={1.5} />
              </a>
              <a
                href={SITE_META.links.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 border border-white/12 px-3 py-2 text-[#9A968E] transition-colors hover:border-[#D98A3C] hover:text-[#F4F1EA] print:border-neutral-300 print:text-black"
              >
                <span>LINKEDIN</span>
                <ExternalLink className="h-3 w-3" strokeWidth={1.5} />
              </a>
              <a
                href={SITE_META.links.fastwork}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 border border-white/12 px-3 py-2 text-[#9A968E] transition-colors hover:border-[#D98A3C] hover:text-[#F4F1EA] print:border-neutral-300 print:text-black"
              >
                <span>FASTWORK</span>
                <ExternalLink className="h-3 w-3" strokeWidth={1.5} />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
