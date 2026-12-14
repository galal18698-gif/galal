/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useRef, useState } from 'react';
import { AmbientBackdrop } from './components/AmbientBackdrop';
import { EnvelopeIntro } from './components/EnvelopeIntro';
import { FinalScene } from './components/FinalScene';
import { FloatingHeartsLayer } from './components/FloatingHeartsLayer';
import { LetterExperience } from './components/LetterExperience';
import { MusicPlayer, MusicPlayerHandle } from './components/MusicPlayer';

type ExperienceStage = 'intro' | 'letter' | 'final';

export default function App() {
  const { autostart, fastMode } = useMemo(() => {
    if (typeof window === 'undefined') {
      return { autostart: false, fastMode: false };
    }
    const params = new URLSearchParams(window.location.search);
    return {
      autostart: params.get('autostart') === '1',
      fastMode: params.get('speed') === 'fast',
    };
  }, []);

  const [stage, setStage] = useState<ExperienceStage>(autostart ? 'letter' : 'intro');
  const [openingGlow, setOpeningGlow] = useState(false);
  const [letterRestartKey, setLetterRestartKey] = useState(0);
  const musicPlayerRef = useRef<MusicPlayerHandle | null>(null);

  const handleStartOpening = () => {
    setOpeningGlow(true);
    // Automatically start song "غالية" within the user's click gesture
    musicPlayerRef.current?.playFromGesture();
  };

  const handleOpenComplete = () => {
    setOpeningGlow(false);
    setStage('letter');
  };

  const handleLetterComplete = () => {
    setStage('final');
  };

  const handleRestartLetter = () => {
    setLetterRestartKey((k) => k + 1);
    musicPlayerRef.current?.playFromGesture();
    setStage('letter');
  };

  return (
    <main
      dir="rtl"
      data-stage={stage}
      className="relative min-h-[100dvh] w-full overflow-x-clip select-none"
    >
      {/* Multi-layered burgundy/crimson ambient lighting & pointer glow */}
      <AmbientBackdrop
        intenseGlow={openingGlow}
        isFinalStage={stage === 'final'}
      />

      {/* Continuous 3D-layered floating SVG hearts & click/touch bursts */}
      <FloatingHeartsLayer boosted={stage === 'final'} />

      {/* Stage 1 & 2: 3D Envelope Introduction */}
      {stage === 'intro' && (
        <EnvelopeIntro
          onStartOpening={handleStartOpening}
          onOpenComplete={handleOpenComplete}
          fastMode={fastMode}
        />
      )}

      {/* Stage 3: Transparent Glass Letter with Word-by-Word Dissolve */}
      {stage === 'letter' && (
        <LetterExperience
          restartKey={letterRestartKey}
          onComplete={handleLetterComplete}
          fastMode={fastMode}
        />
      )}

      {/* Stage 4: Emotional Ending */}
      {stage === 'final' && (
        <FinalScene onRestart={handleRestartLetter} />
      )}

      {/* Persistent Bespoke Jewel-Glass Music Player (uninterrupted across stages) */}
      <MusicPlayer ref={musicPlayerRef} compact={stage === 'letter'} />
    </main>
  );
}
