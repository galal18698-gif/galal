export interface LetterWordToken {
  text: string;
  globalIndex: number;
  paragraphIndex: number;
  wordIndexInParagraph: number;
}

export interface LetterParagraph {
  index: number;
  isClosingLine: boolean;
  isSignature: boolean;
  words: LetterWordToken[];
  startWordIndex: number;
  endWordIndex: number;
}

export interface ParsedLetter {
  paragraphs: LetterParagraph[];
  totalWords: number;
}

export function parseLetterParagraphs(rawText: string): ParsedLetter {
  const lines = rawText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  let globalIndex = 0;
  const paragraphs: LetterParagraph[] = lines.map((line, paragraphIndex) => {
    const tokens = line.split(/\s+/).filter((token) => token.length > 0);
    const startWordIndex = globalIndex;

    const words: LetterWordToken[] = tokens.map((token, wordIndexInParagraph) => {
      const entry: LetterWordToken = {
        text: token,
        globalIndex,
        paragraphIndex,
        wordIndexInParagraph,
      };
      globalIndex += 1;
      return entry;
    });

    const endWordIndex = globalIndex - 1;
    const isSignature = paragraphIndex === lines.length - 1;
    const isClosingLine = paragraphIndex >= lines.length - 4 && !isSignature;

    return {
      index: paragraphIndex,
      isClosingLine,
      isSignature,
      words,
      startWordIndex,
      endWordIndex,
    };
  });

  return {
    paragraphs,
    totalWords: globalIndex,
  };
}

export function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function calculateRevealProgress(revealedCount: number, totalWords: number): number {
  if (totalWords <= 0) return 0;
  return clamp((revealedCount / totalWords) * 100, 0, 100);
}

export function findActiveParagraphIndex(
  paragraphs: LetterParagraph[],
  revealedCount: number
): number {
  if (paragraphs.length === 0 || revealedCount <= 0) return 0;
  const activeWordIndex = revealedCount - 1;
  const match = paragraphs.find(
    (p) => activeWordIndex >= p.startWordIndex && activeWordIndex <= p.endWordIndex
  );
  return match ? match.index : paragraphs[paragraphs.length - 1].index;
}

export function formatAudioTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) {
    return '0:00';
  }
  const wholeSeconds = Math.floor(seconds);
  const mins = Math.floor(wholeSeconds / 60);
  const secs = wholeSeconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export interface BurstHeartSpec {
  id: string;
  x: number;
  y: number;
  dx: number;
  dy: number;
  size: number;
  rotation: number;
  durationMs: number;
  delayMs: number;
  tone: 'crimson' | 'rose' | 'blush';
}

export function createBurstHeartSpecs(
  x: number,
  y: number,
  count = 8,
  seedOffset = 0,
  rng: () => number = Math.random
): BurstHeartSpec[] {
  const safeCount = clamp(Math.round(count), 4, 14);
  const tones: Array<BurstHeartSpec['tone']> = ['crimson', 'rose', 'blush'];
  const specs: BurstHeartSpec[] = [];

  for (let i = 0; i < safeCount; i += 1) {
    const angle = (-Math.PI / 2) + ((i / (safeCount - 1 || 1)) - 0.5) * 1.9 + (rng() - 0.5) * 0.35;
    const distance = 46 + rng() * 68;
    const dx = Math.cos(angle) * distance;
    const dy = Math.sin(angle) * distance - 28;
    const size = Math.round(13 + rng() * 14);
    const rotation = Math.round((rng() - 0.5) * 44);
    const durationMs = Math.round(1150 + rng() * 550);
    const delayMs = Math.round(rng() * 90);
    const tone = tones[(i + seedOffset) % tones.length];

    specs.push({
      id: `burst-${seedOffset}-${i}-${Math.round(rng() * 1e6)}`,
      x,
      y,
      dx: Math.round(dx * 10) / 10,
      dy: Math.round(dy * 10) / 10,
      size,
      rotation,
      durationMs,
      delayMs,
      tone,
    });
  }

  return specs;
}
