import React, { useEffect, useRef } from 'react';

interface ParticleSpec {
  id: number;
  leftPercent: number;
  topPercent: number;
  sizePx: number;
  durationSec: number;
  delaySec: number;
  driftPx: number;
  warm: boolean;
}

const AMBIENT_PARTICLES: ParticleSpec[] = Array.from({ length: 24 }, (_, idx) => ({
  id: idx,
  leftPercent: ((idx * 37 + 13) % 94) + 3,
  topPercent: ((idx * 53 + 19) % 88) + 8,
  sizePx: (idx % 3) + 2,
  durationSec: 9 + (idx % 6) * 1.8,
  delaySec: -((idx * 1.4) % 10),
  driftPx: ((idx % 2 === 0 ? 1 : -1) * (10 + (idx % 5) * 6)),
  warm: idx % 3 === 0,
}));

interface AmbientBackdropProps {
  intenseGlow?: boolean;
  isFinalStage?: boolean;
}

export const AmbientBackdrop: React.FC<AmbientBackdropProps> = ({
  intenseGlow = false,
  isFinalStage = false,
}) => {
  const glowRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) return;

    const target = {
      x: typeof window !== 'undefined' ? window.innerWidth * 0.5 : 500,
      y: typeof window !== 'undefined' ? window.innerHeight * 0.42 : 350,
    };
    const current = { ...target };
    let rafId = 0;

    const handlePointerMove = (e: PointerEvent) => {
      target.x = e.clientX;
      target.y = e.clientY;
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        target.x = e.touches[0].clientX;
        target.y = e.touches[0].clientY;
      }
    };

    const animateLight = () => {
      // Smooth lerp rather than instant snap
      current.x += (target.x - current.x) * 0.065;
      current.y += (target.y - current.y) * 0.065;

      if (glowRef.current) {
        glowRef.current.style.transform = `translate3d(${current.x - 240}px, ${current.y - 240}px, 0)`;
      }

      rafId = window.requestAnimationFrame(animateLight);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    rafId = window.requestAnimationFrame(animateLight);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('touchmove', handleTouchMove);
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      className="fixed inset-0 pointer-events-none overflow-hidden z-0"
      aria-hidden="true"
    >
      {/* Multi-layer deep burgundy / dark crimson / almost-black purple canvas */}
      <div className="absolute inset-0 romantic-atmosphere" />

      {/* Breathing radial light cores */}
      <div
        className={`ambient-breathe absolute left-1/2 top-[34%] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl transition-all duration-1000 ${
          isFinalStage
            ? 'w-[540px] h-[540px] md:w-[760px] md:h-[760px] bg-rose-700/28'
            : intenseGlow
            ? 'w-[460px] h-[460px] md:w-[660px] md:h-[660px] bg-rose-600/32'
            : 'w-[380px] h-[380px] md:w-[580px] md:h-[580px] bg-rose-900/28'
        }`}
      />
      <div className="ambient-breathe absolute right-[-10%] bottom-[-8%] w-[360px] h-[360px] md:w-[520px] md:h-[520px] rounded-full bg-[#4e0b2a]/35 blur-3xl" />

      {/* Interactive pointer / touch ambient glow */}
      <div
        ref={glowRef}
        className="absolute top-0 left-0 w-[480px] h-[480px] rounded-full blur-3xl transition-opacity duration-700"
        style={{
          background:
            'radial-gradient(circle, rgba(255, 77, 121, 0.16) 0%, rgba(159, 18, 57, 0.08) 42%, transparent 72%)',
          willChange: 'transform',
        }}
      />

      {/* Soft floating glowing particles */}
      <div className="absolute inset-0">
        {AMBIENT_PARTICLES.map((p) => (
          <span
            key={p.id}
            className="ambient-particle absolute rounded-full"
            style={
              {
                left: `${p.leftPercent}%`,
                top: `${p.topPercent}%`,
                width: `${p.sizePx}px`,
                height: `${p.sizePx}px`,
                backgroundColor: p.warm ? 'rgba(255, 194, 209, 0.72)' : 'rgba(255, 92, 138, 0.6)',
                boxShadow: p.warm
                  ? '0 0 10px rgba(255, 209, 220, 0.8)'
                  : '0 0 10px rgba(255, 77, 121, 0.75)',
                '--pdur': `${p.durationSec}s`,
                '--pdelay': `${p.delaySec}s`,
                '--px': `${p.driftPx}px`,
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      {/* Subtle vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at center, transparent 48%, rgba(6, 1, 4, 0.65) 100%)',
        }}
      />
    </div>
  );
};
