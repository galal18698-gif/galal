import React, { useEffect, useRef, useState } from 'react';
import { EXPERIENCE_COPY } from '../config/experience';

type OpenPhase = 'idle' | 'forward' | 'flap' | 'emerge' | 'handoff';

interface EnvelopeIntroProps {
  onStartOpening: () => void;
  onOpenComplete: () => void;
  fastMode?: boolean;
}

export const EnvelopeIntro: React.FC<EnvelopeIntroProps> = ({
  onStartOpening,
  onOpenComplete,
  fastMode = false,
}) => {
  const [phase, setPhase] = useState<OpenPhase>('idle');
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((t) => window.clearTimeout(t));
      timersRef.current = [];
    };
  }, []);

  const triggerOpen = () => {
    if (phase !== 'idle') return;

    onStartOpening();
    setPhase('forward');

    const scale = fastMode ? 0.25 : 1;

    const t1 = window.setTimeout(() => setPhase('flap'), Math.round(380 * scale));
    const t2 = window.setTimeout(() => setPhase('emerge'), Math.round(920 * scale));
    const t3 = window.setTimeout(() => setPhase('handoff'), Math.round(1720 * scale));
    const t4 = window.setTimeout(() => onOpenComplete(), Math.round(2420 * scale));

    timersRef.current.push(t1, t2, t3, t4);
  };

  const isOpening = phase !== 'idle';
  const isFlapOpen = phase === 'flap' || phase === 'emerge' || phase === 'handoff';
  const isEmerging = phase === 'emerge' || phase === 'handoff';
  const isHandoff = phase === 'handoff';

  return (
    <section
      className={`relative z-20 flex flex-col items-center justify-center min-h-[100dvh] px-5 pt-10 pb-28 text-center transition-all duration-700 ${
        isHandoff ? 'opacity-0 scale-105 blur-[2px]' : 'opacity-100 scale-100'
      }`}
      data-testid="intro-stage"
      data-phase={phase}
    >
      {/* Top Arabic Title */}
      <header
        className={`mb-8 md:mb-10 transition-all duration-700 ${
          isEmerging ? 'opacity-0 -translate-y-4' : 'opacity-100 translate-y-0'
        }`}
      >
        <h1
          className="font-display-arabic text-4xl sm:text-5xl md:text-6xl font-bold tracking-normal text-[#fff5f6]"
          style={{
            textShadow:
              '0 4px 24px rgba(0, 0, 0, 0.55), 0 0 36px rgba(255, 77, 121, 0.26)',
            textWrap: 'balance',
          }}
        >
          {EXPERIENCE_COPY.title}
        </h1>
      </header>

      {/* 3D Envelope Centerpiece */}
      <div className="envelope-stage-perspective relative flex items-center justify-center my-2 sm:my-4">
        {/* Expanding soft crimson light aura when opening */}
        <div
          className={`pointer-events-none absolute rounded-full transition-all duration-1000 blur-3xl ${
            isOpening
              ? 'w-[380px] h-[300px] sm:w-[520px] sm:h-[400px] bg-rose-600/45 opacity-100 scale-115'
              : 'w-[280px] h-[220px] sm:w-[360px] sm:h-[260px] bg-rose-800/30 opacity-80 scale-100'
          }`}
          aria-hidden="true"
        />

        <button
          type="button"
          onClick={triggerOpen}
          disabled={isOpening}
          aria-label={EXPERIENCE_COPY.openButton}
          data-testid="envelope-trigger"
          className={`group relative cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300/80 focus-visible:ring-offset-4 focus-visible:ring-offset-[#14040a] rounded-2xl envelope-3d-rig ${
            phase === 'idle'
              ? 'envelope-3d-idle hover:scale-[1.03]'
              : phase === 'forward' || phase === 'flap' || phase === 'emerge'
              ? 'envelope-3d-forward'
              : 'envelope-3d-releasing'
          }`}
          style={{
            width: 'min(84vw, 356px)',
            height: 'min(54vw, 228px)',
          }}
        >
          {/* Drop shadow beneath floating 3D envelope */}
          <div
            className="pointer-events-none absolute -bottom-7 left-1/2 -translate-x-1/2 w-[84%] h-7 rounded-full bg-black/70 blur-xl transition-transform duration-700"
            style={{
              transform: isOpening ? 'translateZ(-60px) scale(1.08)' : 'translateZ(-60px)',
            }}
            aria-hidden="true"
          />

          {/* Envelope Back Interior Panel */}
          <div
            className="absolute inset-0 rounded-[18px] overflow-hidden"
            style={{
              background:
                'linear-gradient(155deg, #3c081a 0%, #260410 55%, #19020a 100%)',
              boxShadow:
                '0 24px 55px -12px rgba(0, 0, 0, 0.85), inset 0 1px 1px rgba(255, 210, 220, 0.18)',
              transform: 'translateZ(-4px)',
            }}
          >
            {/* Subtle crimson inner velvet glow */}
            <div
              className="absolute inset-0 opacity-60"
              style={{
                background:
                  'radial-gradient(circle at 50% 25%, rgba(225, 29, 72, 0.25), transparent 70%)',
              }}
            />
          </div>

          {/* Emerging Glass Letter Sheet tucked inside pocket */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-[7%] right-[7%] rounded-[14px] letter-glass-card transition-all duration-[950ms] ease-[cubic-bezier(0.22,1,0.36,1)] flex flex-col items-center justify-start px-5 pt-5 pb-4"
            style={{
              top: '10%',
              height: '86%',
              zIndex: 15,
              transform: isHandoff
                ? 'translate3d(0, -145px, 65px) scale(1.22)'
                : isEmerging
                ? 'translate3d(0, -104px, 28px) scale(1.03)'
                : isFlapOpen
                ? 'translate3d(0, -18px, 6px) scale(0.99)'
                : 'translate3d(0, 6px, 0px) scale(0.97)',
              opacity: isFlapOpen ? 1 : 0,
            }}
          >
            <div className="w-10 h-[1.5px] rounded-full bg-rose-200/35 mb-2.5" />
            <p className="font-display-arabic text-base sm:text-lg font-bold text-[#fff5f7]">
              {EXPERIENCE_COPY.title}
            </p>
            <p className="font-letter-zain text-xs sm:text-sm text-rose-100/85 mt-1.5 leading-relaxed line-clamp-2">
              مش عارف أبدأ كلامي منين، بس عارف إن جوايا كلام كتير...
            </p>
          </div>

          {/* Envelope Front Pocket — Left, Right, and Bottom Folded Paper Triangles */}
          <div
            className="absolute inset-0 rounded-[18px] overflow-hidden pointer-events-none"
            style={{
              zIndex: 20,
              transform: 'translateZ(6px)',
            }}
            aria-hidden="true"
          >
            {/* Left Fold */}
            <div
              className="absolute inset-0"
              style={{
                clipPath: 'polygon(0 0, 52% 52%, 0 100%)',
                background:
                  'linear-gradient(120deg, #5b0f27 0%, #44091c 65%, #340614 100%)',
                boxShadow: 'inset 1px 0 1px rgba(255, 220, 228, 0.14)',
              }}
            />
            {/* Right Fold */}
            <div
              className="absolute inset-0"
              style={{
                clipPath: 'polygon(100% 0, 48% 52%, 100% 100%)',
                background:
                  'linear-gradient(240deg, #63112b 0%, #490a1f 65%, #340614 100%)',
                boxShadow: 'inset -1px 0 1px rgba(255, 220, 228, 0.14)',
              }}
            />
            {/* Bottom Fold */}
            <div
              className="absolute inset-0"
              style={{
                clipPath: 'polygon(0 100%, 50% 45%, 100% 100%)',
                background:
                  'linear-gradient(180deg, #741432 0%, #560d24 55%, #3d0719 100%)',
                filter: 'drop-shadow(0 -6px 12px rgba(0, 0, 0, 0.45))',
              }}
            />
            {/* Specular paper edge highlight along bottom fold */}
            <svg
              viewBox="0 0 360 230"
              className="absolute inset-0 w-full h-full"
              preserveAspectRatio="none"
            >
              <path
                d="M 2 228 L 180 103 L 358 228"
                fill="none"
                stroke="rgba(255, 200, 214, 0.22)"
                strokeWidth="1.2"
              />
            </svg>
            {/* Outer crisp rounded frame highlight */}
            <div
              className="absolute inset-0 rounded-[18px]"
              style={{
                boxShadow:
                  'inset 0 0 0 1px rgba(255, 195, 212, 0.16), inset 0 -2px 8px rgba(0, 0, 0, 0.4)',
              }}
            />
          </div>

          {/* Top Hinged Flap (Double-sided 3D RotateX) */}
          <div
            className="envelope-top-flap absolute top-0 left-0 right-0 h-[58%] pointer-events-none"
            style={{
              zIndex: isFlapOpen ? 10 : 30,
              transform: isFlapOpen
                ? 'translateZ(4px) rotateX(174deg)'
                : 'translateZ(8px) rotateX(0deg)',
            }}
            aria-hidden="true"
          >
            {/* Outer Front Face of Flap */}
            <div
              className="absolute inset-0"
              style={{
                backfaceVisibility: 'hidden',
              }}
            >
              <div
                className="w-full h-full relative"
                style={{
                  clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                  background:
                    'linear-gradient(180deg, #811738 0%, #620f29 58%, #4b091e 100%)',
                  borderTopLeftRadius: '18px',
                  borderTopRightRadius: '18px',
                  filter: 'drop-shadow(0 8px 14px rgba(0, 0, 0, 0.5))',
                }}
              >
                <div
                  className="absolute inset-0 opacity-45"
                  style={{
                    background:
                      'linear-gradient(135deg, rgba(255, 224, 232, 0.22) 0%, transparent 45%)',
                  }}
                />
              </div>
              <svg
                viewBox="0 0 360 134"
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="none"
              >
                <path
                  d="M 2 2 L 180 132 L 358 2"
                  fill="none"
                  stroke="rgba(255, 205, 218, 0.28)"
                  strokeWidth="1.2"
                />
              </svg>
            </div>

            {/* Inner Lining Face (Visible once flap flips upward) */}
            <div
              className="absolute inset-0"
              style={{
                backfaceVisibility: 'hidden',
                transform: 'rotateX(180deg)',
              }}
            >
              <div
                className="w-full h-full"
                style={{
                  clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                  background:
                    'linear-gradient(180deg, #3c081a 0%, #560d24 70%, #6d1230 100%)',
                  borderTopLeftRadius: '18px',
                  borderTopRightRadius: '18px',
                }}
              />
            </div>
          </div>

          {/* Glowing Heart Wax Seal positioned at flap apex */}
          <div
            className={`pointer-events-none absolute left-1/2 top-[52%] -translate-x-1/2 -translate-y-1/2 transition-all duration-500 ${
              isFlapOpen
                ? 'opacity-0 scale-125'
                : isOpening
                ? 'opacity-100 scale-115'
                : 'opacity-100 scale-100 group-hover:scale-110'
            }`}
            style={{
              zIndex: 40,
              transform: 'translateZ(14px)',
            }}
            aria-hidden="true"
          >
            <div
              className="heart-seal-glow w-14 h-14 sm:w-16 sm:h-16 rounded-full flex items-center justify-center border border-rose-200/45"
              style={{
                background:
                  'radial-gradient(circle at 35% 30%, #ff6b8b 0%, #e11d48 52%, #881337 100%)',
              }}
            >
              <svg
                width="26"
                height="24"
                viewBox="0 0 32 30"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M16 27.6C15.5 27.2 3.2 18.7 3.2 9.9C3.2 5.7 6.5 2.5 10.6 2.5C13.1 2.5 15.1 3.7 16 5.6C16.9 3.7 18.9 2.5 21.4 2.5C25.5 2.5 28.8 5.7 28.8 9.9C28.8 18.7 16.5 27.2 16 27.6Z"
                  fill="#fff1f2"
                />
              </svg>
            </div>
          </div>
        </button>
      </div>

      {/* Intro Message + Glass Action Button */}
      <div
        className={`mt-9 sm:mt-11 max-w-md mx-auto flex flex-col items-center gap-6 transition-all duration-700 ${
          isOpening ? 'opacity-0 translate-y-4 pointer-events-none' : 'opacity-100 translate-y-0'
        }`}
      >
        <p className="font-ui-arabic text-base sm:text-lg text-rose-100/85 leading-relaxed px-2">
          {EXPERIENCE_COPY.introText}
        </p>

        <button
          type="button"
          onClick={triggerOpen}
          disabled={isOpening}
          data-testid="open-letter-btn"
          className="font-ui-arabic relative inline-flex items-center justify-center min-h-[48px] px-8 py-3 rounded-full text-base sm:text-lg font-medium text-rose-50 bg-white/[0.08] hover:bg-white/[0.15] active:scale-[0.98] backdrop-blur-xl border border-rose-200/25 hover:border-rose-200/45 shadow-[0_10px_34px_-6px_rgba(225,29,72,0.42)] transition-all duration-200 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300"
        >
          <span>{EXPERIENCE_COPY.openButton}</span>
        </button>
      </div>
    </section>
  );
};
