import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import config from '../../data/config.json';
import lines from '../../data/stages/cloud_lines.json';
import { patience } from '../../src/game/rush';
import { flightAt, pitchAt, shapeOf, tonesOf, type Tone } from '../../src/game/tones';
import { filesOfLand, type Word } from '../../src/game/words';

const DIR = 'assets/data/chinese/';
const words: Word[] = filesOfLand(readdirSync(DIR), 1).flatMap(f => JSON.parse(readFileSync(DIR + f, 'utf8')) as Word[]);
const tones = (hanzi: string): Tone[] => tonesOf(words.find(w => w.hanzi === hanzi)!.pinyin);

describe('tonesOf', () => {
  it('reads each mark, also over ü and in capitals, and skips light syllables', () => {
    expect(tonesOf('mā má mǎ mà ma')).toEqual([1, 2, 3, 4]);
    expect(tonesOf('nǚ lǜ Ān')).toEqual([3, 4, 1]);
    expect(tonesOf('bāozi')).toEqual([1]);
  });
  it('gives every word of the Cloud Road the tone a player must fly', () => {
    const want: Record<string, Tone[]> = { 水: [3], 睡: [4], 喝: [1], 我: [3], 你: [3], 要: [4], 不要: [2, 4], 雨: [3], 雪: [3], 学: [2], 四: [4], 十: [2], 冷: [3], 热: [4], 是: [4] };
    for (const [w, t] of Object.entries(want)) expect(tones(w), w).toEqual(t);
  });
});

describe('the shapes', () => {
  it('stay high, rise, dip and fall', () => {
    expect(pitchAt(1, 0)).toBe(pitchAt(1, 1));
    expect(pitchAt(2, 1) - pitchAt(2, 0)).toBeGreaterThan(.4);
    expect(pitchAt(3, .5)).toBeLessThan(pitchAt(3, 0) - .2);
    expect(pitchAt(3, 1)).toBeLessThan(pitchAt(2, 0)) // never taken for a rise;
    expect(pitchAt(3, 1)).toBeGreaterThan(pitchAt(3, .5) + .2);
    expect(pitchAt(4, 0) - pitchAt(4, 1)).toBeGreaterThan(.8);
  });
  it('stay on the sheet and run from left to right', () => {
    for (const t of [[1], [2], [3], [4], [2, 4], [4, 4]] as Tone[][]) {
      const all = shapeOf(t).flat();
      expect(all[0][0]).toBe(0); expect(all.at(-1)![0]).toBeCloseTo(1);
      all.forEach(([x, y], i) => { expect(y).toBeGreaterThanOrEqual(0); expect(y).toBeLessThanOrEqual(1); if (i) expect(x).toBeGreaterThan(all[i - 1][0]); });
    }
  });
  it('are what the cloud follows, without a jump', () => {
    for (const t of [[3], [2, 4], [4, 4]] as Tone[][]) {
      for (const [x, y] of shapeOf(t).flat()) expect(flightAt(t, x)).toBeCloseTo(y, 5);
      for (let k = .005; k <= 1; k += .005) expect(Math.abs(flightAt(t, k) - flightAt(t, k - .005))).toBeLessThan(.09);
    }
  });
});

describe('Order Rush', () => {
  it('gets faster with every customer, but never too fast to walk there', () => {
    const o = { first: config.rush_seconds.value, shorter: config.rush_shorter.value, least: config.rush_least.value };
    for (let n = 1; n < 5; n++) expect(patience(n, o)).toBeLessThan(patience(n - 1, o));
    expect(patience(50, o)).toBe(o.least);
    expect(o.least * config.walk_speed.value).toBeGreaterThan(15); // metres, more than the way to any counter and back
  });
});

describe('the lines of the Cloud Road', () => {
  it('use only words of the list, and only characters it has', () => {
    for (const [key, l] of Object.entries(lines)) {
      for (const w of l.words) { expect(words.some(x => x.hanzi === w), `${key}: ${w}`).toBe(true); expect(l.zh, key).toContain(w); }
      expect([...l.zh.replace(/[，。！？]/g, '')].every(c => l.words.some(w => w.includes(c))), key).toBe(true);
    }
  });
});
