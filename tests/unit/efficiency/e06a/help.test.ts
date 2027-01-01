// E06A (docs/learning-efficiency.md, E06): what each mode shows.
import { describe, expect, it } from 'vitest';
import { help, type Input, type LineType, type Mode } from '../../../../src/efficiency/e06a/help';

const input = (over: Partial<Input> = {}): Input => ({ mode: 'auto', baseHelp: { pinyin: true, meaning: true }, lineType: 'talk', testRestrictions: {}, revealed: false, locale: 'vi', ...over });
const BASES = [true, false].flatMap(pinyin => [true, false].map(meaning => ({ pinyin, meaning })));
const TYPES: LineType[] = ['teach', 'talk', 'question', 'muted', 'system'];
const MODES: Mode[] = ['auto', 'pinyin', 'chinese'];

describe('automatic', () => {
  it('is what the game does today', () => {
    for (const baseHelp of BASES) for (const lineType of TYPES) {
      expect(help(input({ baseHelp, lineType }))).toEqual({ showPinyin: baseHelp.pinyin, showMeaning: baseHelp.meaning, canReveal: false, assisted: false });
    }
  });
});

describe('the other two', () => {
  it('show pinyin only, or nothing but the Chinese', () => {
    expect(help(input({ mode: 'pinyin', baseHelp: { pinyin: false, meaning: true } }))).toMatchObject({ showPinyin: true, showMeaning: false, canReveal: true });
    expect(help(input({ mode: 'chinese' }))).toMatchObject({ showPinyin: false, showMeaning: false, canReveal: true });
  });
  it('count a reveal as help', () => {
    expect(help(input({ mode: 'chinese', revealed: true }))).toEqual({ showPinyin: true, showMeaning: true, canReveal: false, assisted: true });
  });
  it('leave first teaching, lost sound and the way around as they are', () => {
    for (const mode of MODES) for (const lineType of ['teach', 'muted', 'system'] as const) expect(help(input({ mode, lineType }))).toMatchObject({ showPinyin: true, showMeaning: true });
  });
});

describe('an answer being asked for', () => {
  it('is never shown, whatever the mode, the line or a reveal', () => {
    for (const mode of MODES) for (const lineType of TYPES) for (const baseHelp of BASES) for (const revealed of [false, true]) {
      const out = help(input({ mode, lineType, baseHelp, revealed, testRestrictions: { noPinyin: true, noMeaning: true } }));
      expect([out.showPinyin, out.showMeaning, out.canReveal, out.assisted]).toEqual([false, false, false, false]);
    }
  });
});
