'use client';

import { ArrowUpRight, RotateCcw } from 'lucide-react';
import { SITE_META } from '../data/site';
import { useLanguage } from '../i18n/LanguageContext';
import { playSwitchClick } from '../utils/audio';

interface FooterProps {
  audioEnabled: boolean;
  onReplayIntro: () => void;
}

export function Footer({ audioEnabled, onReplayIntro }: FooterProps) {
  const { t } = useLanguage();

  const links = [
    { label: 'Fastwork', href: SITE_META.links.fastwork },
    { label: 'GitHub', href: SITE_META.links.github },
    { label: 'LinkedIn', href: SITE_META.links.linkedin },
    { label: 'Email', href: SITE_META.links.email },
  ];

  return (
    <footer className="border-t border-white/[0.08] bg-[#0A0A0B] py-12 sm:py-16">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
          {/* Direct Links */}
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            {links.map((item) => {
              const isExternal = item.href.startsWith('http');
              return (
                <a
                  key={item.label}
                  href={item.href}
                  target={isExternal ? '_blank' : undefined}
                  rel={isExternal ? 'noopener noreferrer' : undefined}
                  className="group inline-flex min-h-[44px] items-center gap-1.5 font-mono-tabular text-xs tracking-[0.18em] uppercase text-[#9A968E] transition-colors duration-300 hover:text-[#D98A3C]"
                >
                  <span>{item.label}</span>
                  <ArrowUpRight
                    className="h-3.5 w-3.5 text-[#9A968E]/60 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#D98A3C]"
                    strokeWidth={1.5}
                  />
                </a>
              );
            })}
          </div>

          {/* Replay 35mm Intro Trigger */}
          <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:gap-4">
            <span className="font-mono-tabular text-[10px] tracking-[0.2em] text-[#9A968E]/65">
              {t.footer.shortcutHint}
            </span>
            <button
              type="button"
              onClick={() => {
                playSwitchClick(audioEnabled, true);
                onReplayIntro();
              }}
              className="inline-flex min-h-[44px] items-center gap-2 border border-white/12 px-4 font-mono-tabular text-[11px] tracking-[0.2em] text-[#D98A3C] transition-colors duration-300 hover:border-[#D98A3C] hover:bg-[#D98A3C]/10 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>{t.footer.replayIntro}</span>
            </button>
          </div>
        </div>

        {/* End Credits Copyright Line */}
        <div className="mt-10 flex flex-col items-start justify-between gap-2 border-t border-white/[0.07] pt-6 font-mono-tabular text-[10px] tracking-[0.2em] text-[#9A968E]/80 sm:flex-row sm:items-center">
          <p>{t.footer.copyright}</p>
          <p>35MM ANAMORPHIC · 24FPS · PALU / GLOBAL</p>
        </div>
      </div>
    </footer>
  );
}
