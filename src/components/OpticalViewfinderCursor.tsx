'use client';

import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import type { CursorMode } from '../utils/cinemaExperience';
import { cn } from '../utils/cn';

interface OpticalViewfinderCursorProps {
  active: boolean;
}

function detectCursorMode(target: EventTarget | null): CursorMode {
  if (!(target instanceof Element)) return 'default';

  const customZone = target.closest<HTMLElement>('[data-cursor]');
  const attr = customZone?.dataset.cursor;
  if (attr === 'scene' || attr === 'reel' || attr === 'action') {
    return attr;
  }

  if (target.closest('input, textarea, select, [contenteditable="true"]')) {
    return 'default';
  }

  if (target.closest('button, a, [role="button"], [role="switch"]')) {
    return 'interactive';
  }

  return 'default';
}

export function OpticalViewfinderCursor({ active }: OpticalViewfinderCursorProps) {
  const { t } = useLanguage();
  const reticleRef = useRef<HTMLDivElement | null>(null);
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [mode, setMode] = useState<CursorMode>('default');
  const [pressed, setPressed] = useState(false);

  const visibleRef = useRef(false);
  const modeRef = useRef<CursorMode>('default');
  const pointerPosRef = useRef({ x: -120, y: -120 });
  const renderPosRef = useRef({ x: -120, y: -120 });

  useEffect(() => {
    const fineMq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const desktopMq = window.matchMedia('(min-width: 1024px)');
    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');

    const sync = () => {
      setEnabled(fineMq.matches && desktopMq.matches && !motionMq.matches);
    };
    sync();

    fineMq.addEventListener('change', sync);
    desktopMq.addEventListener('change', sync);
    motionMq.addEventListener('change', sync);
    return () => {
      fineMq.removeEventListener('change', sync);
      desktopMq.removeEventListener('change', sync);
      motionMq.removeEventListener('change', sync);
    };
  }, []);

  useEffect(() => {
    if (!enabled || !active) {
      visibleRef.current = false;
      return;
    }

    let rafId = 0;

    const tick = () => {
      rafId = 0;
      const target = pointerPosRef.current;
      const current = renderPosRef.current;
      const dx = target.x - current.x;
      const dy = target.y - current.y;

      if (Math.abs(dx) < 0.25 && Math.abs(dy) < 0.25) {
        current.x = target.x;
        current.y = target.y;
      } else {
        current.x += dx * 0.28;
        current.y += dy * 0.28;
        rafId = window.requestAnimationFrame(tick);
      }

      const el = reticleRef.current;
      if (el) {
        el.style.transform = `translate3d(${current.x.toFixed(1)}px, ${current.y.toFixed(1)}px, 0)`;
      }
    };

    const scheduleTick = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      pointerPosRef.current.x = e.clientX;
      pointerPosRef.current.y = e.clientY;

      if (!visibleRef.current) {
        renderPosRef.current.x = e.clientX;
        renderPosRef.current.y = e.clientY;
        visibleRef.current = true;
        setVisible(true);
      }

      scheduleTick();

      const nextMode = detectCursorMode(e.target);
      if (nextMode !== modeRef.current) {
        modeRef.current = nextMode;
        setMode(nextMode);
      }
    };

    const handlePointerLeave = () => {
      visibleRef.current = false;
      setVisible(false);
    };

    const handlePointerDown = () => setPressed(true);
    const handlePointerUp = () => {
      setPressed(false);
      // Re-detect element underneath after click-driven DOM swaps (e.g. form -> confirmation)
      window.setTimeout(() => {
        const { x, y } = pointerPosRef.current;
        const elAtPoint = document.elementFromPoint(x, y);
        const nextMode = detectCursorMode(elAtPoint);
        if (nextMode !== modeRef.current) {
          modeRef.current = nextMode;
          setMode(nextMode);
        }
      }, 240);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeave);
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('pointerup', handlePointerUp, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('mouseleave', handlePointerLeave);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, [active, enabled]);

  if (!enabled || !active) return null;

  const badgeLabel =
    mode === 'scene'
      ? t.cursor.openScene
      : mode === 'reel'
        ? t.cursor.dragReel
        : mode === 'action'
          ? t.cursor.action
          : null;

  const isExpanded = badgeLabel !== null;

  return (
    <div
      ref={reticleRef}
      data-testid="viewfinder-cursor"
      data-cursor-mode={mode}
      aria-hidden="true"
      className={cn(
        'pointer-events-none fixed top-0 left-0 z-[70] -translate-x-1/2 -translate-y-1/2 transition-opacity duration-200 will-change-transform',
        visible ? 'opacity-100' : 'opacity-0',
      )}
    >
      <div
        className={cn(
          'relative flex items-center justify-center transition-all duration-200 ease-optical',
          isExpanded
            ? 'h-16 w-16 rounded-full border border-[#D98A3C]/85 bg-[#0A0A0B]/78 shadow-[0_0_24px_-6px_rgba(217,138,60,0.45)]'
            : mode === 'interactive'
              ? 'h-9 w-9 border border-[#D98A3C]/75 bg-[#D98A3C]/[0.06]'
              : 'h-7 w-7 border border-[#F4F1EA]/28 bg-transparent',
          pressed && 'scale-90',
        )}
      >
        {/* Fine Optical Corner Ticks */}
        {!isExpanded && (
          <>
            <span className="absolute -top-px -left-px h-1.5 w-1.5 border-t border-l border-[#D98A3C]" />
            <span className="absolute -top-px -right-px h-1.5 w-1.5 border-t border-r border-[#D98A3C]" />
            <span className="absolute -bottom-px -left-px h-1.5 w-1.5 border-b border-l border-[#D98A3C]" />
            <span className="absolute -bottom-px -right-px h-1.5 w-1.5 border-b border-r border-[#D98A3C]" />
            <span className="h-[3px] w-[3px] bg-[#D98A3C]/85" />
          </>
        )}

        {/* Contextual Aperture Label */}
        {isExpanded && (
          <span className="px-1 text-center font-mono-tabular text-[8px] font-medium leading-[1.15] tracking-[0.16em] text-[#F4F1EA]">
            {badgeLabel}
          </span>
        )}
      </div>
    </div>
  );
}
