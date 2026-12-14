import React, { useEffect, useState } from 'react';
import { EXPERIENCE_COPY } from '../config/experience';
import { VectorHeartSvg } from './FloatingHeartsLayer';

interface FinalSceneProps {
  onRestart: () => void;
}

export const FinalScene: React.FC<FinalSceneProps> = ({ onRestart }) => {
  const [entered, setEntered] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      setEntered(true);
    });
    return () => window.cancelAnimationFrame(raf);
  }, []);

  const handleRestartClick = () => {
    if (isLeaving) return;
    setIsLeaving(true);
    window.setTimeout(() => {
      onRestart();
    }, 520);
  };

  return (
    <section
      dir="rtl"
      data-testid="final-stage"
      className={`relative z-20 min-h-[100dvh] w-full flex flex-col items-center justify-center px-6 pt-12 pb-32 text-center transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        entered && !isLeaving
          ? 'opacity-100 scale-100 blur-0'
          : 'opacity-0 scale-95 blur-[3px]'
      }`}
    >
      {/* Large soft red radial glow behind main text */}
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[320px] h-[320px] sm:w-[540px] sm:h-[540px] rounded-full blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(225, 29, 72, 0.34) 0%, rgba(136, 19, 55, 0.16) 48%, transparent 75%)',
        }}
        aria-hidden="true"
      />

      {/* Surrounding delicate floating vector hearts */}
      <div
        className="pointer-events-none relative flex flex-col items-center justify-center max-w-xl mx-auto"
      >
        <div
          className="absolute -top-12 -right-8 sm:-right-16 opacity-80 animate-pulse"
          aria-hidden="true"
        >
          <VectorHeartSvg size={22} tone="rose" />
        </div>
        <div
          className="absolute -top-6 -left-6 sm:-left-14 opacity-70"
          aria-hidden="true"
        >
          <VectorHeartSvg size={16} tone="blush" />
        </div>
        <div
          className="absolute bottom-14 -right-10 sm:-right-20 opacity-65"
          aria-hidden="true"
        >
          <VectorHeartSvg size={18} tone="crimson" />
        </div>

        {/* Main Arabic Display Word */}
        <h2
          className="font-display-arabic final-love-breath text-6xl sm:text-8xl md:text-9xl font-bold text-[#fff5f7] leading-tight select-none"
          data-testid="final-main-text"
        >
          {EXPERIENCE_COPY.finalMainText}
        </h2>

        {/* Emotional Closing Subtitle */}
        <p
          className="font-letter-zain mt-5 sm:mt-7 text-xl sm:text-2xl md:text-3xl text-rose-100/90 tracking-normal"
          style={{
            textShadow: '0 2px 18px rgba(255, 77, 121, 0.32)',
          }}
        >
          {EXPERIENCE_COPY.finalSubText}
        </p>

        {/* Glass Restart Button */}
        <div className="pointer-events-auto mt-10 sm:mt-12">
          <button
            type="button"
            onClick={handleRestartClick}
            data-testid="restart-letter-btn"
            className="font-ui-arabic inline-flex items-center justify-center min-h-[48px] px-8 py-3 rounded-full text-base sm:text-lg font-medium text-rose-50 bg-white/[0.08] hover:bg-white/[0.15] active:scale-[0.98] backdrop-blur-xl border border-rose-200/25 hover:border-rose-200/45 shadow-[0_10px_34px_-6px_rgba(225,29,72,0.42)] transition-all duration-200 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300"
          >
            {EXPERIENCE_COPY.restartButton}
          </button>
        </div>
      </div>
    </section>
  );
};
