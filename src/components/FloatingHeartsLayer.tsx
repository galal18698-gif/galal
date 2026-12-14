import React, { useEffect, useRef, useState } from 'react';
import { BurstHeartSpec, createBurstHeartSpecs } from '../utils/letterParser';

interface AmbientHeartSpec {
  id: number;
  leftPercent: number;
  size: number;
  durationSec: number;
  delaySec: number;
  swayPx: number;
  rotStart: number;
  rotMid: number;
  rotEnd: number;
  opacity: number;
  blurPx: number;
  tone: 'crimson' | 'rose' | 'blush';
}

const AMBIENT_HEARTS: AmbientHeartSpec[] = [
  { id: 1, leftPercent: 7, size: 16, durationSec: 17, delaySec: -2, swayPx: 26, rotStart: -8, rotMid: 8, rotEnd: -10, opacity: 0.34, blurPx: 1.5, tone: 'crimson' },
  { id: 2, leftPercent: 16, size: 24, durationSec: 14, delaySec: -8, swayPx: -24, rotStart: 6, rotMid: -10, rotEnd: 12, opacity: 0.52, blurPx: 0, tone: 'rose' },
  { id: 3, leftPercent: 25, size: 12, durationSec: 20, delaySec: -5, swayPx: 18, rotStart: -12, rotMid: 6, rotEnd: -8, opacity: 0.26, blurPx: 2, tone: 'blush' },
  { id: 4, leftPercent: 35, size: 20, durationSec: 15, delaySec: -11, swayPx: -20, rotStart: 4, rotMid: -8, rotEnd: 9, opacity: 0.45, blurPx: 0.5, tone: 'crimson' },
  { id: 5, leftPercent: 48, size: 14, durationSec: 18, delaySec: -4, swayPx: 22, rotStart: -5, rotMid: 11, rotEnd: -6, opacity: 0.3, blurPx: 1.5, tone: 'blush' },
  { id: 6, leftPercent: 58, size: 26, durationSec: 13.5, delaySec: -7, swayPx: -28, rotStart: 8, rotMid: -9, rotEnd: 11, opacity: 0.54, blurPx: 0, tone: 'rose' },
  { id: 7, leftPercent: 69, size: 15, durationSec: 19, delaySec: -14, swayPx: 20, rotStart: -7, rotMid: 7, rotEnd: -12, opacity: 0.32, blurPx: 1.8, tone: 'crimson' },
  { id: 8, leftPercent: 78, size: 22, durationSec: 14.5, delaySec: -1, swayPx: -18, rotStart: 5, rotMid: -7, rotEnd: 8, opacity: 0.46, blurPx: 0.4, tone: 'blush' },
  { id: 9, leftPercent: 88, size: 18, durationSec: 16, delaySec: -9, swayPx: 24, rotStart: -10, rotMid: 9, rotEnd: -5, opacity: 0.4, blurPx: 0.8, tone: 'rose' },
  { id: 10, leftPercent: 93, size: 12, durationSec: 21, delaySec: -16, swayPx: -15, rotStart: 6, rotMid: -6, rotEnd: 10, opacity: 0.25, blurPx: 2, tone: 'crimson' },
  { id: 11, leftPercent: 42, size: 22, durationSec: 15.5, delaySec: -12, swayPx: 19, rotStart: -6, rotMid: 10, rotEnd: -7, opacity: 0.42, blurPx: 0.3, tone: 'rose' },
  { id: 12, leftPercent: 64, size: 14, durationSec: 18.5, delaySec: -3, swayPx: -22, rotStart: 9, rotMid: -8, rotEnd: 6, opacity: 0.28, blurPx: 1.6, tone: 'blush' },
];

const TONE_COLORS = {
  crimson: {
    fill: 'rgba(190, 18, 60, 0.56)',
    stroke: 'rgba(255, 110, 145, 0.72)',
    glow: 'drop-shadow(0 0 8px rgba(225, 29, 72, 0.5))',
  },
  rose: {
    fill: 'rgba(244, 63, 94, 0.48)',
    stroke: 'rgba(253, 164, 175, 0.8)',
    glow: 'drop-shadow(0 0 10px rgba(255, 77, 121, 0.55))',
  },
  blush: {
    fill: 'rgba(251, 113, 133, 0.4)',
    stroke: 'rgba(255, 228, 230, 0.78)',
    glow: 'drop-shadow(0 0 9px rgba(251, 113, 133, 0.48))',
  },
} as const;

export const VectorHeartSvg: React.FC<{
  size: number;
  tone?: 'crimson' | 'rose' | 'blush';
  className?: string;
}> = ({ size, tone = 'rose', className = '' }) => {
  const palette = TONE_COLORS[tone];
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 30"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{ filter: palette.glow }}
      aria-hidden="true"
    >
      <path
        d="M16 27.6C15.5 27.2 3.2 18.7 3.2 9.9C3.2 5.7 6.5 2.5 10.6 2.5C13.1 2.5 15.1 3.7 16 5.6C16.9 3.7 18.9 2.5 21.4 2.5C25.5 2.5 28.8 5.7 28.8 9.9C28.8 18.7 16.5 27.2 16 27.6Z"
        fill={palette.fill}
        stroke={palette.stroke}
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
    </svg>
  );
};

interface FloatingHeartsLayerProps {
  boosted?: boolean;
}

const MAX_BURST_HEARTS = 36;

export const FloatingHeartsLayer: React.FC<FloatingHeartsLayerProps> = ({
  boosted = false,
}) => {
  const [burstHearts, setBurstHearts] = useState<BurstHeartSpec[]>([]);
  const burstCounterRef = useRef(0);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    const handlePointerDown = (e: PointerEvent) => {
      // Ignore right clicks
      if (e.button === 2) return;

      burstCounterRef.current += 1;
      const newHearts = createBurstHeartSpecs(
        e.clientX,
        e.clientY,
        7,
        burstCounterRef.current
      );

      setBurstHearts((prev) => {
        const combined = [...prev, ...newHearts];
        return combined.slice(-MAX_BURST_HEARTS);
      });

      const maxLifetime = Math.max(...newHearts.map((h) => h.durationMs + h.delayMs)) + 120;
      const newIds = new Set(newHearts.map((h) => h.id));

      const timer = window.setTimeout(() => {
        setBurstHearts((prev) => prev.filter((item) => !newIds.has(item.id)));
      }, maxLifetime);
      timersRef.current.push(timer);
    };

    window.addEventListener('pointerdown', handlePointerDown, {
      passive: true,
      capture: true,
    });
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown, {
        capture: true,
      });
      timersRef.current.forEach((t) => window.clearTimeout(t));
      timersRef.current = [];
    };
  }, []);

  const visibleHearts = boosted ? AMBIENT_HEARTS : AMBIENT_HEARTS.slice(0, 9);

  return (
    <div
      className="fixed inset-0 pointer-events-none overflow-hidden z-10"
      aria-hidden="true"
      data-testid="floating-hearts-layer"
    >
      {/* Continuous 3D-layered floating hearts */}
      {visibleHearts.map((heart) => (
        <div
          key={heart.id}
          className="floating-heart-item absolute bottom-[-40px]"
          style={
            {
              left: `${heart.leftPercent}%`,
              '--hdur': `${boosted ? heart.durationSec * 0.82 : heart.durationSec}s`,
              '--hdelay': `${heart.delaySec}s`,
              '--hsway': `${heart.swayPx}px`,
              '--hrot-start': `${heart.rotStart}deg`,
              '--hrot-mid': `${heart.rotMid}deg`,
              '--hrot-end': `${heart.rotEnd}deg`,
              '--hscale': boosted ? 1.1 : 1,
              '--hop': boosted ? Math.min(0.72, heart.opacity + 0.14) : heart.opacity,
              filter: heart.blurPx > 0 ? `blur(${heart.blurPx}px)` : undefined,
            } as React.CSSProperties
          }
        >
          <VectorHeartSvg size={heart.size} tone={heart.tone} />
        </div>
      ))}

      {/* Click/Touch generated heart bursts */}
      <div data-testid="burst-hearts-container">
        {burstHearts.map((b) => (
          <div
            key={b.id}
            className="burst-heart-item fixed"
            style={
              {
                left: `${b.x}px`,
                top: `${b.y}px`,
                '--bx': `${b.dx}px`,
                '--by': `${b.dy}px`,
                '--brot': `${b.rotation}deg`,
                '--bdur': `${b.durationMs}ms`,
                '--bdelay': `${b.delayMs}ms`,
              } as React.CSSProperties
            }
          >
            <VectorHeartSvg size={b.size} tone={b.tone} />
          </div>
        ))}
      </div>
    </div>
  );
};
