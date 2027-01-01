// The companion's explanations (U12): no answer before its time, and always a way back to the activity.
import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { CONCEPTS, GENERIC } from '../../../../src/upgrades/guide/content';
import { rank } from '../../../../src/upgrades/guide/rank';
import { explain, type Ask } from '../../../../src/upgrades/guide/select';

const HANZI = new Map<string, string>(readdirSync('assets/data/chinese').filter(f => /^words_hsk.*\.json$/.test(f))
  .flatMap(f => (JSON.parse(readFileSync(`assets/data/chinese/${f}`, 'utf8')) as { id: string; hanzi: string }[]).map(x => [x.id, x.hanzi] as [string, string])));
const ALL = new Set(CONCEPTS.flatMap(c => c.examples.flatMap(e => e.words)));
const ask = (more: Partial<Ask> = {}): Ask => ({ concept: 'mai', lang: 'vi', level: 1, phase: 'before', want: 'nudge', activity: 'graded', assisted: false, words: ALL, muted: false, hasClip: () => true, ...more });

describe('the explanations', () => {
  it('are at least twelve, in four groups and two languages', () => {
    expect(CONCEPTS.length).toBeGreaterThanOrEqual(12);
    expect(new Set(CONCEPTS.map(c => c.key)).size).toBe(CONCEPTS.length);
    expect(new Set(CONCEPTS.map(c => c.group))).toEqual(new Set(['meaning', 'shape', 'tone', 'role']));
    for (const c of CONCEPTS) for (const t of [c.nudge, c.short, c.long]) expect(t.vi && t.en, c.key).toBeTruthy();
  });
  it('no nudge holds its answer, in text or meaning', () => {
    for (const c of CONCEPTS) for (const lang of ['vi', 'en'] as const) {
      const shown = explain(ask({ concept: c.key, lang }))!;
      const text = ` ${shown.text.toLowerCase()} `;
      expect(c.hides.filter(h => text.includes(h.toLowerCase())), `${c.key} ${lang}: ${shown.text}`).toEqual([]);
      expect(/\p{Script=Han}/u.test(shown.text), c.key).toBe(false);
      expect(shown.example, c.key).toBeUndefined();
    }
  });
  it('spell every example with the words they list', () => {
    for (const e of CONCEPTS.flatMap(c => c.examples)) {
      const words = e.words.map(id => { expect(HANZI.has(id), `${e.id} ${id}`).toBe(true); return HANZI.get(id)!; }).sort((a, b) => b.length - a.length);
      let rest = e.zh.replace(/[，。！？]/g, '');
      while (rest) { const next = words.find(w => rest.startsWith(w)); expect(next, e.zh).toBeDefined(); rest = rest.slice(next!.length); }
    }
  });
});

describe('what may be shown', () => {
  it('asks for help to be recorded before the contrast, during a graded question', () => {
    const early = explain(ask({ want: 'contrast' }))!;
    expect([early.kind, early.actions, early.example]).toEqual(['ask_help', ['dismiss'], undefined]);
    expect(early.text).not.toMatch(/\p{Script=Han}|mua|bán/u);
    expect(explain(ask({ want: 'contrast', assisted: true }))!.kind).toBe('contrast');
    expect(explain(ask({ want: 'contrast', phase: 'after' }))!.actions).toEqual(['expand', 'replay', 'dismiss']);
  });
  it('says nothing while a stroke is drawn or a clock runs', () => {
    for (const activity of ['drawing', 'timed'] as const) expect(explain(ask({ activity }))).toBeNull();
    expect(explain(ask({ phase: 'after' }))).toBeNull();
  });
  it('gives a plain word of encouragement for what it does not know', () => {
    expect(explain(ask({ concept: 'nothing', want: 'contrast' }))).toMatchObject({ kind: 'generic', text: GENERIC.vi });
  });
  it('shows an example only with words met and permitted, and replay only with sound and a recording', () => {
    const after = (more: Partial<Ask>) => explain(ask({ want: 'contrast', phase: 'after', ...more }))!;
    expect(after({}).example?.zh).toBe('我想买苹果。');
    expect(after({ words: new Set() }).example).toBeUndefined();
    expect(after({ permitted: [] }).example).toBeUndefined();
    expect(after({ concept: 'zai', permitted: ['zai.again'] }).example?.zh).toBe('请再说。');
    expect(after({ muted: true }).actions).not.toContain('replay');
    expect(after({ hasClip: () => false }).actions).not.toContain('replay');
    expect(after({ level: 2, lang: 'en' })).toMatchObject({ key: 'mai.contrast.2', actions: ['replay', 'dismiss'] });
  });
  it('keeps nothing between questions', () => {
    explain(ask({ want: 'contrast', assisted: true }));
    expect(explain(ask({ want: 'contrast' }))!.kind).toBe('ask_help');
  });
});

describe('the ranking stub', () => {
  it('takes the first without a provider, and never trusts one', async () => {
    expect(await rank(['tang', 'mai'])).toBe('tang');
    expect(await rank(['nope'])).toBeNull();
    expect(await rank(['tang', 'mai'], async () => 'mai')).toBe('mai');
    expect(await rank(['tang', 'mai'], async () => 'made-up')).toBe('tang');
    expect(await rank(['tang', 'mai'], async () => { throw new Error('offline'); })).toBe('tang');
    const seen = vi.fn(async () => 'mai');
    await rank(['tang', 'secret words'], seen);
    expect(seen).not.toHaveBeenCalled();
  });
  it('gives up on a slow provider', async () => {
    vi.useFakeTimers();
    const got = rank(['tang', 'mai'], () => new Promise(() => {}), 800);
    await vi.advanceTimersByTimeAsync(800);
    expect(await got).toBe('tang');
    vi.useRealTimers();
  });
});
