// The four tones as shapes, for Tone Flight (T2). The right shape always comes from the word list's own pinyin.
import { clamp, ease } from './math';

export type Tone = 1 | 2 | 3 | 4;
const MARKS: Record<string, Tone> = { '\u0304': 1, '\u0301': 2, '\u030c': 3, '\u0300': 4 };

/** The tones written in a pinyin text, one for each marked syllable. A light syllable has none. */
export const tonesOf = (pinyin: string): Tone[] => [...pinyin.normalize('NFD')].map(c => MARKS[c]).filter(t => t !== undefined);

/** How high the voice is, 0 low to 1 high, at k (0 to 1) of one syllable: high and level; up; a low dip; down. */
export function pitchAt(tone: Tone, k: number): number {
  k = clamp(k, 0, 1);
  if (tone === 1) return .94;
  if (tone === 2) return .42 + .54 * k * k * (1.6 - .6 * k);
  if (tone === 3) return k < .55 ? .36 - .33 * ease(k / .55) : .03 + .3 * ease((k - .55) / .45); // low with a small rise, as the recorded voice says it
  return .97 - .93 * k ** 1.25;
}

/** The quiet between two syllables, as a part of the whole. */
const GAP = .1;
/** Where each syllable starts and ends, 0 to 1. */
function spans(n: number): [number, number][] { const w = (1 - GAP * (n - 1)) / n; return Array.from({ length: n }, (_, i) => [i * (w + GAP), i * (w + GAP) + w]); }

/** The shape of a word: a line of points for each syllable, from left (0) to right (1). */
export function shapeOf(tones: readonly Tone[], points = 16): [number, number][][] {
  return spans(tones.length).map(([a, b], i) => Array.from({ length: points }, (_, p) => { const k = p / (points - 1); return [a + (b - a) * k, pitchAt(tones[i], k)]; }));
}

/** How high the cloud flies at k of the whole word. Between two syllables it glides from one to the next. */
export function flightAt(tones: readonly Tone[], k: number): number {
  k = clamp(k, 0, 1);
  const list = spans(tones.length);
  for (let i = 0; i < list.length; i++) {
    const [a, b] = list[i];
    if (k <= b || i === list.length - 1) {
      if (k >= a) return pitchAt(tones[i], (k - a) / (b - a));
      const from = pitchAt(tones[i - 1], 1), last = list[i - 1][1];
      return from + (pitchAt(tones[i], 0) - from) * ease((k - last) / (a - last));
    }
  }
  return 0;
}

/** A name for a shape: '3', or '24' for two syllables. */
export const shapeKey = (tones: readonly Tone[]): string => tones.join('');
