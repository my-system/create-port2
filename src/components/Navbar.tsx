'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Aperture,
  AudioLines,
  Check,
  ChevronDown,
  Clapperboard,
  Film,
  Menu,
  Radio,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { playHoverTick, playSwitchClick } from '../utils/audio';
import {
  AUDIO_LAYER_IDS,
  countEnabledLayers,
  type AudioLayerId,
  type AudioLayersState,
} from '../utils/audioLayers';
import {
  FILM_STOCK_IDS,
  FILM_STOCK_SPECS,
  resolveFilmStockSpec,
  type FilmStockId,
} from '../utils/cinemaExperience';
import { cn } from '../utils/cn';

interface NavbarProps {
  visible: boolean;
  directorsCut: boolean;
  onToggleDirectorsCut: () => void;
  filmStock: FilmStockId;
  onChangeFilmStock: (stockId: FilmStockId) => void;
  audioEnabled: boolean;
  audioLayers: AudioLayersState;
  onToggleAudio: () => void;
  onToggleAudioLayer: (layerId: AudioLayerId) => void;
  onReplayIntro: () => void;
  onNavigate: (targetId: string) => void;
}

const LAYER_ICONS = {
  tapeHiss: Radio,
  projectorClicks: Film,
  cinematicDrone: AudioLines,
} as const;

export function Navbar({
  visible,
  directorsCut,
  onToggleDirectorsCut,
  filmStock,
  onChangeFilmStock,
  audioEnabled,
  audioLayers,
  onToggleAudio,
  onToggleAudioLayer,
  onReplayIntro,
  onNavigate,
}: NavbarProps) {
  const { locale, toggleLocale, t } = useLanguage();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [audioMenuOpen, setAudioMenuOpen] = useState(false);
  const [stockMenuOpen, setStockMenuOpen] = useState(false);
  const audioMenuRef = useRef<HTMLDivElement | null>(null);
  const audioTriggerRef = useRef<HTMLButtonElement | null>(null);
  const stockMenuRef = useRef<HTMLDivElement | null>(null);
  const stockTriggerRef = useRef<HTMLButtonElement | null>(null);

  const uiClicksActive = audioEnabled && audioLayers.projectorClicks;
  const activeLayerCount = audioEnabled ? countEnabledLayers(audioLayers) : 0;
  const currentStockSpec = resolveFilmStockSpec(filmStock);

  useEffect(() => {
    if (!audioMenuOpen && !stockMenuOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (audioMenuOpen && audioMenuRef.current && !audioMenuRef.current.contains(target)) {
        setAudioMenuOpen(false);
      }
      if (stockMenuOpen && stockMenuRef.current && !stockMenuRef.current.contains(target)) {
        setStockMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        if (audioMenuOpen) {
          setAudioMenuOpen(false);
          audioTriggerRef.current?.focus();
        }
        if (stockMenuOpen) {
          setStockMenuOpen(false);
          stockTriggerRef.current?.focus();
        }
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [audioMenuOpen, stockMenuOpen]);

  const navItems = [
    { id: 'works', label: t.nav.works },
    { id: 'about', label: t.nav.about },
    { id: 'capabilities', label: t.nav.capabilities },
    { id: 'contact', label: t.nav.contact },
  ];

  const handleLinkClick = (id: string) => {
    setMobileMenuOpen(false);
    setAudioMenuOpen(false);
    setStockMenuOpen(false);
    playHoverTick(uiClicksActive);
    onNavigate(id);
  };

  return (
    <header
      className={cn(
        'fixed top-0 right-0 left-0 z-40 border-b border-white/[0.08] bg-[#0A0A0B]/78 backdrop-blur-md transition-all duration-700 ease-optical',
        visible
          ? 'translate-y-0 opacity-100'
          : 'pointer-events-none -translate-y-4 opacity-0',
      )}
    >
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:px-10">
        {/* Left: YUSUF Wordmark */}
        <button
          type="button"
          onClick={() => handleLinkClick('top')}
          className="inline-flex min-h-[44px] items-center gap-2.5 text-left cursor-pointer group"
        >
          <span className="font-serif text-2xl tracking-[-0.02em] text-[#F4F1EA] transition-colors duration-300 group-hover:text-[#D98A3C]">
            YUSUF
          </span>
          <span className="hidden font-mono-tabular text-[10px] tracking-[0.2em] text-[#9A968E] sm:inline">
            35MM
          </span>
        </button>

        {/* Center: Editorial Navigation Links (Desktop) */}
        <nav
          aria-label="Primary Navigation"
          className="hidden items-center gap-1 lg:flex"
        >
          {navItems.map((item, idx) => (
            <div key={item.id} className="flex items-center">
              <button
                type="button"
                onClick={() => handleLinkClick(item.id)}
                onMouseEnter={() => playHoverTick(uiClicksActive)}
                className="min-h-[44px] px-3.5 text-[13px] font-normal tracking-[0.02em] text-[#9A968E] transition-colors duration-300 ease-optical hover:text-[#F4F1EA] cursor-pointer"
              >
                {item.label}
              </button>
              {idx < navItems.length - 1 && (
                <span aria-hidden="true" className="text-[10px] text-white/18">
                  ·
                </span>
              )}
            </div>
          ))}
        </nav>

        {/* Right: Director's Cut + EN/ID + Audio Layer Mixer + Replay + Mobile Menu */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => {
              playSwitchClick(uiClicksActive, !directorsCut);
              onToggleDirectorsCut();
            }}
            aria-pressed={directorsCut}
            className={cn(
              'inline-flex min-h-[44px] items-center gap-1.5 border px-2.5 sm:px-3.5 font-mono-tabular text-[10px] tracking-[0.16em] transition-all duration-300 ease-optical cursor-pointer',
              directorsCut
                ? 'border-[#D98A3C] bg-[#D98A3C]/16 text-[#D98A3C] shadow-[0_0_20px_-6px_rgba(217,138,60,0.55)]'
                : 'border-white/12 bg-white/[0.02] text-[#F4F1EA]/85 hover:border-[#C26D2D]/70 hover:text-[#D98A3C]',
            )}
          >
            <Clapperboard className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
            <span className="hidden sm:inline">{t.nav.directorsCut}</span>
            <span className="inline sm:hidden">CUT</span>
          </button>

          {/* Film Stock / 35mm LUT Switcher (Desktop/Tablet) */}
          <div ref={stockMenuRef} className="relative hidden sm:block">
            <button
              ref={stockTriggerRef}
              type="button"
              onClick={() => {
                setAudioMenuOpen(false);
                setMobileMenuOpen(false);
                playSwitchClick(uiClicksActive, !stockMenuOpen);
                setStockMenuOpen((prev) => !prev);
              }}
              aria-label={t.nav.filmStockMenu.triggerLabel}
              aria-haspopup="true"
              aria-expanded={stockMenuOpen}
              aria-controls="film-stock-menu"
              title={t.nav.filmStockMenu.triggerLabel}
              className={cn(
                'inline-flex h-[44px] items-center gap-1.5 border px-2.5 font-mono-tabular text-[10px] tracking-[0.16em] transition-all duration-300 ease-optical cursor-pointer',
                stockMenuOpen || filmStock !== 'vision3'
                  ? 'border-[#D98A3C]/75 bg-[#D98A3C]/12 text-[#D98A3C]'
                  : 'border-white/10 bg-white/[0.02] text-[#9A968E] hover:border-[#C26D2D]/70 hover:text-[#F4F1EA]',
              )}
            >
              <Aperture className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
              <span>{currentStockSpec.shortCode}</span>
              <ChevronDown
                aria-hidden="true"
                className={cn(
                  'h-3 w-3 shrink-0 transition-transform duration-300 ease-optical',
                  stockMenuOpen && 'rotate-180',
                )}
                strokeWidth={1.6}
              />
            </button>

            {stockMenuOpen && (
              <motion.div
                key="film-stock-menu"
                id="film-stock-menu"
                role="region"
                aria-label={t.nav.filmStockMenu.triggerLabel}
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                className="absolute top-[calc(100%+10px)] right-0 z-50 w-[332px] border border-white/14 bg-[#0E0E10] shadow-[0_24px_64px_-16px_rgba(0,0,0,0.94)]"
              >
                <div className="flex items-center justify-between border-b border-white/[0.08] px-4 py-3">
                  <p className="font-mono-tabular text-[10px] tracking-[0.2em] text-[#D98A3C]">
                    {t.nav.filmStockMenu.heading}
                  </p>
                  <span className="font-mono-tabular text-[10px] tracking-[0.16em] text-[#9A968E]">
                    {currentStockSpec.shortCode}
                  </span>
                </div>

                <div role="radiogroup" aria-label={t.nav.filmStockMenu.triggerLabel} className="divide-y divide-white/[0.06]">
                  {FILM_STOCK_IDS.map((stockId) => {
                    const spec = FILM_STOCK_SPECS[stockId];
                    const copy = t.nav.filmStockMenu.stocks[stockId];
                    const selected = filmStock === stockId;

                    return (
                      <button
                        key={stockId}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => {
                          playSwitchClick(uiClicksActive, true);
                          onChangeFilmStock(stockId);
                          setStockMenuOpen(false);
                        }}
                        className={cn(
                          'group flex w-full min-h-[60px] items-center justify-between gap-3 px-4 py-3 text-left transition-colors duration-200 cursor-pointer',
                          selected ? 'bg-[#D98A3C]/[0.08]' : 'hover:bg-white/[0.03]',
                        )}
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span
                            aria-hidden="true"
                            className={cn(
                              'h-7 w-7 shrink-0 border transition-transform duration-200',
                              selected ? 'border-[#D98A3C] scale-105' : 'border-white/20',
                            )}
                            style={{ background: spec.swatchGradient }}
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span
                                className={cn(
                                  'text-[13px] font-medium leading-tight',
                                  selected ? 'text-[#F4F1EA]' : 'text-[#F4F1EA]/85',
                                )}
                              >
                                {copy.title}
                              </span>
                              <span className="font-mono-tabular text-[9px] tracking-[0.14em] text-[#D98A3C]">
                                {spec.shortCode}
                              </span>
                            </div>
                            <p className="mt-0.5 text-[11px] leading-snug text-[#9A968E]">
                              {copy.description}
                            </p>
                          </div>
                        </div>

                        <span
                          aria-hidden="true"
                          className={cn(
                            'flex h-5 w-5 shrink-0 items-center justify-center border',
                            selected
                              ? 'border-[#D98A3C] bg-[#D98A3C]/20 text-[#D98A3C]'
                              : 'border-white/15 text-transparent',
                          )}
                        >
                          <Check className="h-3 w-3" strokeWidth={2} />
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between border-t border-white/[0.08] bg-[#0A0A0B]/70 px-4 py-2 font-mono-tabular text-[9px] tracking-[0.18em] text-[#9A968E]">
                  <span>{t.nav.filmStockMenu.footerNote}</span>
                  <span className="text-[#D98A3C]">{currentStockSpec.isoSpec}</span>
                </div>
              </motion.div>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              playSwitchClick(uiClicksActive, true);
              toggleLocale();
            }}
            aria-label="Toggle language EN or ID"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center border border-white/10 px-2.5 font-mono-tabular text-[10px] tracking-[0.16em] transition-colors duration-300 hover:border-[#C26D2D]/70 cursor-pointer"
          >
            <span className={locale === 'en' ? 'text-[#D98A3C]' : 'text-[#9A968E]'}>EN</span>
            <span className="mx-1 text-white/20">/</span>
            <span className={locale === 'id' ? 'text-[#D98A3C]' : 'text-[#9A968E]'}>ID</span>
          </button>

          {/* Audio Layers Mixer Sub-Menu */}
          <div ref={audioMenuRef} className="relative">
            <button
              ref={audioTriggerRef}
              type="button"
              onClick={() => {
                setStockMenuOpen(false);
                setMobileMenuOpen(false);
                playSwitchClick(uiClicksActive, !audioMenuOpen);
                setAudioMenuOpen((prev) => !prev);
              }}
              aria-label={t.nav.audioMenu.triggerLabel}
              aria-haspopup="true"
              aria-expanded={audioMenuOpen}
              aria-controls="audio-layers-menu"
              title={t.nav.audioMenu.triggerLabel}
              className={cn(
                'inline-flex h-[44px] items-center justify-center gap-1.5 border px-2.5 transition-all duration-300 ease-optical cursor-pointer',
                audioMenuOpen
                  ? 'border-[#D98A3C] bg-[#D98A3C]/14 text-[#D98A3C]'
                  : activeLayerCount > 0
                    ? 'border-[#D98A3C]/45 text-[#D98A3C] hover:border-[#D98A3C]/80'
                    : 'border-white/10 text-[#9A968E] hover:border-white/25 hover:text-[#F4F1EA]',
              )}
            >
              {activeLayerCount > 0 ? (
                <Volume2 className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
              ) : (
                <VolumeX className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
              )}

              {/* 3-Layer Visual Level Indicators */}
              <span aria-hidden="true" className="hidden items-end gap-[2px] sm:inline-flex">
                {AUDIO_LAYER_IDS.map((layerId, idx) => {
                  const active = audioEnabled && audioLayers[layerId];
                  const barHeights = ['h-2', 'h-3', 'h-2.5'];
                  return (
                    <span
                      key={layerId}
                      className={cn(
                        'w-[2px] transition-colors duration-300',
                        barHeights[idx],
                        active ? 'bg-[#D98A3C]' : 'bg-white/20',
                      )}
                    />
                  );
                })}
              </span>

              <ChevronDown
                aria-hidden="true"
                className={cn(
                  'h-3 w-3 shrink-0 transition-transform duration-300 ease-optical',
                  audioMenuOpen && 'rotate-180',
                )}
                strokeWidth={1.6}
              />
            </button>

            <AnimatePresence>
              {audioMenuOpen && (
                <motion.div
                  key="audio-layers-menu"
                  id="audio-layers-menu"
                  role="region"
                  aria-label={t.nav.audioMenu.triggerLabel}
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute top-[calc(100%+10px)] -right-[50px] z-50 w-[min(356px,calc(100vw-2rem))] border border-white/14 bg-[#0E0E10] shadow-[0_24px_64px_-16px_rgba(0,0,0,0.94)] sm:right-0"
                >
                  {/* Sound Stage Header + Master Mute Toggle */}
                  <div className="flex items-center justify-between border-b border-white/[0.08] px-4 py-3">
                    <div>
                      <p className="font-mono-tabular text-[10px] tracking-[0.2em] text-[#D98A3C]">
                        {t.nav.audioMenu.heading}
                      </p>
                      <p className="mt-0.5 font-mono-tabular text-[10px] tracking-[0.14em] text-[#9A968E]">
                        {activeLayerCount > 0
                          ? `${activeLayerCount}/3 ${t.nav.audioMenu.activeSuffix}`
                          : t.nav.audioMenu.mutedLabel}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        playSwitchClick(true, !audioEnabled);
                        onToggleAudio();
                      }}
                      aria-pressed={audioEnabled}
                      className={cn(
                        'min-h-[34px] border px-2.5 font-mono-tabular text-[10px] tracking-[0.16em] transition-colors duration-300 cursor-pointer',
                        audioEnabled
                          ? 'border-white/14 bg-white/[0.03] text-[#F4F1EA]/85 hover:border-[#D98A3C]/70 hover:text-[#D98A3C]'
                          : 'border-[#D98A3C] bg-[#D98A3C]/16 text-[#D98A3C] hover:bg-[#D98A3C]/24',
                      )}
                    >
                      {audioEnabled ? t.nav.audioMenu.muteAll : t.nav.audioMenu.unmuteAll}
                    </button>
                  </div>

                  {/* Independent Layer Switches */}
                  <div className="divide-y divide-white/[0.06]">
                    {AUDIO_LAYER_IDS.map((layerId, idx) => {
                      const Icon = LAYER_ICONS[layerId];
                      const copy = t.nav.audioMenu.layers[layerId];
                      const isActive = audioEnabled && audioLayers[layerId];

                      return (
                        <button
                          key={layerId}
                          type="button"
                          role="switch"
                          aria-checked={isActive}
                          onClick={() => {
                            const willActivate = !isActive;
                            if (layerId === 'projectorClicks' || uiClicksActive) {
                              playSwitchClick(true, willActivate);
                            }
                            onToggleAudioLayer(layerId);
                          }}
                          className="group flex w-full min-h-[62px] items-center justify-between gap-3 px-4 py-3 text-left transition-colors duration-200 hover:bg-white/[0.03] cursor-pointer"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <span
                              className={cn(
                                'flex h-8 w-8 shrink-0 items-center justify-center border transition-colors duration-300',
                                isActive
                                  ? 'border-[#D98A3C]/50 bg-[#D98A3C]/12 text-[#D98A3C]'
                                  : 'border-white/10 bg-[#0A0A0B] text-[#9A968E] group-hover:border-white/20 group-hover:text-[#F4F1EA]',
                              )}
                            >
                              <Icon className="h-3.5 w-3.5" strokeWidth={1.5} />
                            </span>

                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className="font-mono-tabular text-[9px] tracking-[0.16em] text-[#9A968E]">
                                  0{idx + 1}
                                </span>
                                <span
                                  className={cn(
                                    'text-[13px] font-medium leading-tight transition-colors duration-200',
                                    isActive ? 'text-[#F4F1EA]' : 'text-[#9A968E] group-hover:text-[#F4F1EA]/85',
                                  )}
                                >
                                  {copy.title}
                                </span>
                              </div>
                              <p className="mt-1 text-[11px] leading-snug text-[#9A968E]">
                                {copy.description}
                              </p>
                            </div>
                          </div>

                          {/* Sharp Architectural Switch Track */}
                          <span
                            aria-hidden="true"
                            className={cn(
                              'relative inline-flex h-5 w-9 shrink-0 items-center border p-[2px] transition-colors duration-300',
                              isActive
                                ? 'border-[#D98A3C]/70 bg-[#D98A3C]/20'
                                : 'border-white/15 bg-[#0A0A0B]',
                            )}
                          >
                            <span
                              className={cn(
                                'h-3.5 w-3.5 transition-transform duration-300 ease-optical',
                                isActive
                                  ? 'translate-x-4 bg-[#D98A3C]'
                                  : 'translate-x-0 bg-white/30',
                              )}
                            />
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Subtle Sound Booth Footer */}
                  <div className="flex items-center justify-between border-t border-white/[0.08] bg-[#0A0A0B]/70 px-4 py-2 font-mono-tabular text-[9px] tracking-[0.18em] text-[#9A968E]">
                    <span>{t.nav.audioMenu.footerNote}</span>
                    <span className={activeLayerCount > 0 ? 'text-[#D98A3C]' : 'text-[#9A968E]'}>
                      {activeLayerCount}/3
                    </span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <button
            type="button"
            onClick={() => {
              setAudioMenuOpen(false);
              setStockMenuOpen(false);
              playSwitchClick(uiClicksActive, true);
              onReplayIntro();
            }}
            aria-label={t.nav.replayTitle}
            title={t.nav.replayTitle}
            className="hidden h-[44px] w-[44px] items-center justify-center border border-white/10 text-[#9A968E] transition-colors duration-300 hover:border-[#C26D2D]/70 hover:text-[#D98A3C] sm:inline-flex cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
          </button>

          {/* Mobile Drawer Trigger */}
          <button
            type="button"
            onClick={() => {
              setAudioMenuOpen(false);
              setStockMenuOpen(false);
              setMobileMenuOpen((prev) => !prev);
            }}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
            className="inline-flex h-[44px] w-[44px] items-center justify-center border border-white/10 text-[#F4F1EA] lg:hidden cursor-pointer"
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4" strokeWidth={1.5} />
            ) : (
              <Menu className="h-4 w-4" strokeWidth={1.5} />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-white/[0.08] bg-[#0A0A0B]/96 px-5 py-4 backdrop-blur-lg lg:hidden">
          <nav className="flex flex-col divide-y divide-white/[0.07]">
            {navItems.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleLinkClick(item.id)}
                className="flex min-h-[48px] items-center justify-between text-left text-base text-[#F4F1EA] transition-colors hover:text-[#D98A3C] cursor-pointer"
              >
                <span>{item.label}</span>
                <span className="font-mono-tabular text-[10px] tracking-[0.2em] text-[#9A968E]">
                  0{idx + 1}
                </span>
              </button>
            ))}

            {/* Mobile Film Stock Selector */}
            <div className="py-3.5">
              <p className="mb-2.5 font-mono-tabular text-[10px] tracking-[0.2em] text-[#9A968E]">
                {t.nav.filmStockMenu.heading}
              </p>
              <div
                role="radiogroup"
                aria-label={t.nav.filmStockMenu.triggerLabel}
                className="grid grid-cols-3 gap-2"
              >
                {FILM_STOCK_IDS.map((stockId) => {
                  const spec = FILM_STOCK_SPECS[stockId];
                  const selected = filmStock === stockId;
                  return (
                    <button
                      key={stockId}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => {
                        playSwitchClick(uiClicksActive, true);
                        onChangeFilmStock(stockId);
                      }}
                      className={cn(
                        'flex min-h-[44px] items-center justify-center gap-1.5 border px-2 font-mono-tabular text-[10px] tracking-[0.14em] transition-colors cursor-pointer',
                        selected
                          ? 'border-[#D98A3C] bg-[#D98A3C]/16 text-[#D98A3C]'
                          : 'border-white/12 bg-[#121214] text-[#9A968E] hover:text-[#F4F1EA]',
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className="h-2.5 w-2.5 shrink-0 border border-white/25"
                        style={{ background: spec.swatchGradient }}
                      />
                      <span>{spec.shortCode}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onReplayIntro();
              }}
              className="flex min-h-[48px] items-center justify-between text-left font-mono-tabular text-xs tracking-[0.18em] text-[#D98A3C] cursor-pointer"
            >
              <span>{t.nav.replayTitle}</span>
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
