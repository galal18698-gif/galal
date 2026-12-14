import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AUDIO_TRACK_CONFIG,
  EXACT_LOVE_LETTER_TEXT,
  LETTER_TIMING,
} from '../config/experience';
import {
  calculateRevealProgress,
  clamp,
  createBurstHeartSpecs,
  findActiveParagraphIndex,
  formatAudioTime,
  parseLetterParagraphs,
} from './letterParser';

test('audio title and balanced word-by-word timing match configuration', () => {
  assert.equal(AUDIO_TRACK_CONFIG.title, 'غالية');
  assert.equal(LETTER_TIMING.wordIntervalMs, 330);
  assert.equal(LETTER_TIMING.wordDurationMs, 720);
});

test('EXACT_LOVE_LETTER_TEXT parses into 14 paragraphs with every word intact', () => {
  const parsed = parseLetterParagraphs(EXACT_LOVE_LETTER_TEXT);
  assert.equal(parsed.paragraphs.length, 14);
  assert.ok(parsed.totalWords > 150);

  const firstParagraphWords = parsed.paragraphs[0].words.map((w) => w.text);
  assert.equal(firstParagraphWords[0], 'مش');
  assert.equal(firstParagraphWords[firstParagraphWords.length - 1], 'أقولهولك.');

  const lastParagraphWords = parsed.paragraphs[parsed.paragraphs.length - 1].words.map((w) => w.text);
  assert.deepEqual(lastParagraphWords, ['من', 'قلبي', 'ليكي.']);
  assert.equal(parsed.paragraphs[parsed.paragraphs.length - 1].isSignature, true);

  // Verify sequential global indexing
  const allWords = parsed.paragraphs.flatMap((p) => p.words);
  assert.equal(allWords.length, parsed.totalWords);
  allWords.forEach((word, index) => {
    assert.equal(word.globalIndex, index);
    assert.ok(word.text.length > 0);
  });
});

test('calculateRevealProgress handles bounds and edge cases', () => {
  assert.equal(calculateRevealProgress(0, 100), 0);
  assert.equal(calculateRevealProgress(50, 100), 50);
  assert.equal(calculateRevealProgress(150, 100), 100);
  assert.equal(calculateRevealProgress(10, 0), 0);
});

test('findActiveParagraphIndex tracks currently revealing paragraph', () => {
  const parsed = parseLetterParagraphs(EXACT_LOVE_LETTER_TEXT);
  assert.equal(findActiveParagraphIndex(parsed.paragraphs, 0), 0);
  assert.equal(findActiveParagraphIndex(parsed.paragraphs, 1), 0);

  const secondParagraphFirstWordCount = parsed.paragraphs[1].startWordIndex + 1;
  assert.equal(findActiveParagraphIndex(parsed.paragraphs, secondParagraphFirstWordCount), 1);

  assert.equal(
    findActiveParagraphIndex(parsed.paragraphs, parsed.totalWords),
    parsed.paragraphs.length - 1
  );
});

test('formatAudioTime formats seconds safely', () => {
  assert.equal(formatAudioTime(0), '0:00');
  assert.equal(formatAudioTime(9), '0:09');
  assert.equal(formatAudioTime(65), '1:05');
  assert.equal(formatAudioTime(189.9), '3:09');
  assert.equal(formatAudioTime(-5), '0:00');
  assert.equal(formatAudioTime(Number.NaN), '0:00');
});

test('createBurstHeartSpecs produces bounded, upward-biased vector heart specs', () => {
  const specs = createBurstHeartSpecs(200, 300, 8, 1, () => 0.5);
  assert.equal(specs.length, 8);
  specs.forEach((spec) => {
    assert.equal(spec.x, 200);
    assert.equal(spec.y, 300);
    assert.ok(spec.dy < 0, 'Burst hearts should float upward (negative dy)');
    assert.ok(spec.size >= 13 && spec.size <= 27);
    assert.ok(spec.durationMs >= 1150 && spec.durationMs <= 1700);
  });
  assert.equal(clamp(Number.NaN, 0, 1), 0);
});
