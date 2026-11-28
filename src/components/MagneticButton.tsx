'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { computeMagneticOffset } from '../utils/cinemaExperience';

interface MagneticButtonProps {
  children: ReactNode;
  maxPullPx?: number;
  className?: string;
}

export function MagneticButton({
  children,
  maxPullPx = 7,
  className,
}: MagneticButtonProps) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const fineMq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setEnabled(fineMq.matches && !motionMq.matches);
    sync();
    fineMq.addEventListener('change', sync);
    motionMq.addEventListener('change', sync);
    return () => {
      fineMq.removeEventListener('change', sync);
      motionMq.removeEventListener('change', sync);
    };
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!enabled || e.pointerType !== 'mouse' || !wrapperRef.current) return;
    const rect = wrapperRef.current.getBoundingClientRect();
    setOffset(
      computeMagneticOffset({
        pointerX: e.clientX,
        pointerY: e.clientY,
        rect,
        maxPullPx,
        enabled: true,
      }),
    );
  };

  const handlePointerLeave = () => {
    setOffset({ x: 0, y: 0 });
  };

  return (
    <div
      ref={wrapperRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={className}
      style={{
        transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
        transition:
          offset.x === 0 && offset.y === 0
            ? 'transform 360ms cubic-bezier(0.16, 1, 0.3, 1)'
            : 'transform 120ms ease-out',
      }}
    >
      {children}
    </div>
  );
}
