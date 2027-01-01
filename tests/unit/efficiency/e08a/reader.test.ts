// E08A (docs/learning-efficiency.md, E08): turning pages, looking up words, sound and closing, on three made-up pages.
import { describe, expect, it } from 'vitest';
import { act, open, output, shelf, type Input, type Page } from '../../../../src/efficiency/e08a/reader';
import PAGES from '../../../../tools/efficiency/e08a/pages.json';

const input: Input = { completedStages: [1], pages: PAGES as Page[], capabilities: { sound: true } };

describe('the shelf', () => {
  it('holds only pages of finished stages', () => {
    expect(shelf(input).map(p => p.pageId)).toEqual(['a1', 'a2']);
    expect(open({ ...input, completedStages: [] })).toMatchObject({ open: false, pageId: null });
  });
  it('opens where the session left off, if that page is there', () => {
    expect(open({ ...input, startPage: 'a2' }).pageId).toBe('a2');
    expect(open({ ...input, startPage: 'b1' }).pageId).toBe('a1');
  });
});

describe('reading', () => {
  const start = open(input);
  it('turns within one book and no further', () => {
    const two = act(input, start, { type: 'next' });
    expect(two.pageId).toBe('a2');
    expect(act(input, two, { type: 'next' })).toBe(two);
    expect(act(input, start, { type: 'previous' })).toBe(start);
    const all = { ...input, completedStages: [1, 4] };
    expect(act(all, { ...two }, { type: 'next' }).pageId).toBe('a2');
  });
  it('looks a word up without leaving the page', () => {
    const s = act(input, start, { type: 'word', id: 'w-small' });
    expect(output(input, s)).toMatchObject({ pageId: 'a1', visibleWordIds: ['w-person', 'w-small'], revealState: { wordId: 'w-small', meaning: false } });
  });
  it('stops the sound on a turn and on closing', () => {
    const playing = act(input, start, { type: 'replay' });
    expect(playing.playbackState).toBe('playing');
    for (const type of ['next', 'close'] as const) expect(act(input, playing, { type }).playbackState).toBe('stopped');
  });
  it('reads without sound', () => {
    const mute = { ...input, capabilities: { sound: false } };
    expect(act(mute, start, { type: 'replay' })).toBe(start);
  });
  it('closes, and shows nothing after', () => {
    const closed = act(input, start, { type: 'close' });
    expect(output(input, closed)).toMatchObject({ pageId: null, visibleWordIds: [] });
    expect(act(input, closed, { type: 'next' })).toBe(closed);
  });
});
