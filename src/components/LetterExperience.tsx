import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  EXACT_LOVE_LETTER_TEXT,
  EXPERIENCE_COPY,
  LETTER_TIMING,
} from '../config/experience';
import {
  calculateRevealProgress,
  findActiveParagraphIndex,
  parseLetterParagraphs,
} from '../utils/letterParser';

interface LetterExperienceProps {
  restartKey: number;
  onComplete: () => void;
  fastMode?: boolean;
}

export const LetterExperience: React.FC<LetterExperienceProps> = ({
  restartKey,
  onComplete,
  fastMode = false,
}) => {
  const parsed = useMemo(() => parseLetterParagraphs(EXACT_LOVE_LETTER_TEXT), []);
  const [revealedCount, setRevealedCount] = useState<number>(1);
  const [isLeaving, setIsLeaving] = useState<boolean>(false);
  const cardScrollRef = useRef<HTMLDivElement | null>(null);
  const activeParagraphRef = useRef<HTMLParagraphElement | null>(null);

  const activeParagraphIndex = useMemo(
    () => findActiveParagraphIndex(parsed.paragraphs, revealedCount),
    [parsed.paragraphs, revealedCount]
  );

  const progressPercent = useMemo(
    () => calculateRevealProgress(revealedCount, parsed.totalWords),
    [revealedCount, parsed.totalWords]
  );

  // Reset reveal state cleanly on restart
  useEffect(() => {
    setRevealedCount(1);
    setIsLeaving(false);
    if (cardScrollRef.current) {
      cardScrollRef.current.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [restartKey]);

  // Word-by-word reveal timer
  useEffect(() => {
    if (revealedCount >= parsed.totalWords) {
      const endingDelay = fastMode ? 350 : LETTER_TIMING.endingTransitionDelayMs;
      const leaveTimer = window.setTimeout(() => {
        setIsLeaving(true);
      }, endingDelay);

      const completeTimer = window.setTimeout(() => {
        onComplete();
      }, endingDelay + (fastMode ? 250 : 850));

      return () => {
        window.clearTimeout(leaveTimer);
        window.clearTimeout(completeTimer);
      };
    }

    const currentParagraph = parsed.paragraphs[activeParagraphIndex];
    const isEndOfParagraph =
      currentParagraph && revealedCount - 1 === currentParagraph.endWordIndex;

    const baseInterval = fastMode ? 12 : LETTER_TIMING.wordIntervalMs;
    const delayMs = isEndOfParagraph
      ? baseInterval + (fastMode ? 10 : LETTER_TIMING.paragraphPauseMs)
      : baseInterval;

    const timer = window.setTimeout(() => {
      setRevealedCount((prev) => Math.min(parsed.totalWords, prev + 1));
    }, delayMs);

    return () => window.clearTimeout(timer);
  }, [revealedCount, parsed.totalWords, parsed.paragraphs, activeParagraphIndex, onComplete, fastMode]);

  // Gently keep active paragraph comfortably in view on smaller screens
  useEffect(() => {
    if (fastMode) return;
    const el = activeParagraphRef.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    const bottomSafeLimit = window.innerHeight - 155;
    if (rect.bottom > bottomSafeLimit) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [activeParagraphIndex, revealedCount, fastMode]);

  return (
    <section
      dir="rtl"
      data-testid="letter-stage"
      data-revealed-words={revealedCount}
      data-total-words={parsed.totalWords}
      className={`relative z-20 min-h-[100dvh] w-full flex flex-col items-center justify-start sm:justify-center px-3.5 sm:px-6 pt-6 sm:pt-10 pb-36 sm:pb-32 transition-all duration-[850ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
        isLeaving ? 'opacity-0 scale-[0.97] blur-[2px]' : 'opacity-100 scale-100'
      }`}
    >
      {/* Subtle thin glowing reading progress line */}
      <div
        className="fixed top-0 left-0 right-0 z-40 h-[2.5px] bg-white/[0.06] pointer-events-none"
        role="progressbar"
        aria-label="تقدم قراءة الرسالة"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progressPercent)}
      >
        <div
          className="h-full transition-all duration-300 ease-out"
          style={{
            width: `${progressPercent}%`,
            background:
              'linear-gradient(90deg, rgba(251, 113, 133, 0.85) 0%, rgba(255, 77, 121, 1) 50%, rgba(255, 228, 230, 0.95) 100%)',
            boxShadow: '0 0 12px rgba(255, 77, 121, 0.85)',
          }}
        />
      </div>

      {/* Transparent Glassmorphism Letter Card */}
      <article
        ref={cardScrollRef}
        className="relative w-full max-w-[660px] rounded-[24px] sm:rounded-[30px] letter-glass-card px-5 py-7 sm:px-10 sm:py-10 transition-transform duration-700"
      >
        {/* Subtle inner glass edge frame */}
        <div
          className="pointer-events-none absolute inset-3 sm:inset-4 rounded-[18px] sm:rounded-[22px] border border-rose-200/[0.12]"
          aria-hidden="true"
        />

        {/* Top Letter Header */}
        <header className="relative z-10 text-center pb-5 sm:pb-7 mb-5 sm:mb-7 border-b border-rose-200/15">
          <div className="flex items-center justify-center gap-3 mb-2" aria-hidden="true">
            <span className="h-[1px] w-10 bg-gradient-to-l from-rose-300/45 to-transparent" />
            <svg width="16" height="15" viewBox="0 0 32 30" fill="none">
              <path
                d="M16 27.6C15.5 27.2 3.2 18.7 3.2 9.9C3.2 5.7 6.5 2.5 10.6 2.5C13.1 2.5 15.1 3.7 16 5.6C16.9 3.7 18.9 2.5 21.4 2.5C25.5 2.5 28.8 5.7 28.8 9.9C28.8 18.7 16.5 27.2 16 27.6Z"
                fill="#fda4af"
                fillOpacity="0.88"
              />
            </svg>
            <span className="h-[1px] w-10 bg-gradient-to-r from-rose-300/45 to-transparent" />
          </div>
          <h2
            className="font-display-arabic text-2xl sm:text-3xl md:text-4xl font-bold text-[#fff5f7]"
            style={{
              textShadow: '0 2px 18px rgba(255, 77, 121, 0.3)',
            }}
          >
            {EXPERIENCE_COPY.title}
          </h2>
        </header>

        {/* Exact Arabic Love Letter Content — Strictly ZainRounded Font */}
        <div
          dir="rtl"
          data-testid="letter-body"
          className="font-letter-zain relative z-10 text-[#fff7f2] text-[1.18rem] sm:text-[1.34rem] md:text-[1.4rem] leading-[1.98] sm:leading-[2.1] space-y-4 sm:space-y-5"
        >
          {parsed.paragraphs.map((paragraph) => {
            const isActiveParagraph =
              paragraph.index === activeParagraphIndex &&
              revealedCount < parsed.totalWords;
            const hasStarted = revealedCount > paragraph.startWordIndex;

            return (
              <p
                key={paragraph.index}
                ref={isActiveParagraph ? activeParagraphRef : null}
                className={`relative rounded-xl px-2 py-1 -mx-2 transition-colors duration-500 ${
                  paragraph.isSignature
                    ? 'pt-3 text-left sm:text-left font-medium text-rose-200'
                    : paragraph.isClosingLine
                    ? 'text-[#fff9f6]'
                    : ''
                }`}
              >
                {/* Very subtle soft light pulse behind active paragraph */}
                {isActiveParagraph && hasStarted && (
                  <span
                    className="active-paragraph-aura pointer-events-none absolute -inset-x-2 -inset-y-1 rounded-2xl -z-10"
                    aria-hidden="true"
                  />
                )}

                {paragraph.words.map((word) => {
                  const isRevealed = word.globalIndex < revealedCount;
                  const isSettled =
                    isRevealed &&
                    (fastMode
                      ? word.globalIndex < revealedCount - 1
                      : word.globalIndex < revealedCount - 5);
                  const tokenClass = isSettled
                    ? 'word-token-settled'
                    : isRevealed
                    ? 'word-token-revealed'
                    : 'word-token-hidden';
                  return (
                    <React.Fragment key={word.globalIndex}>
                      <span className={`inline-block transition-none ${tokenClass}`}>
                        {word.text}
                      </span>{' '}
                    </React.Fragment>
                  );
                })}
              </p>
            );
          })}
        </div>
      </article>
    </section>
  );
};
