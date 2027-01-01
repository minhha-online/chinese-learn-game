// The growing companion (U07): each threshold, no second reward, nothing taken away.
import { describe, expect, it } from 'vitest';
import { art, icon } from '../../../../src/upgrades/companion/art';
import { STEPS, evolve, suppressed, type Activity, type Form } from '../../../../src/upgrades/companion/evolution';

const grow = (retained: number | null, before: string[] = [], encountered = true) => evolve(before, { encountered, retained });
const EDGES: [number, Form, Form][] = [[20, 'seed', 'creature'], [100, 'creature', 'companion'], [300, 'companion', 'guardian'], [500, 'guardian', 'flying'], [1000, 'flying', 'spirit']];

describe('growing', () => {
  it.each(EDGES)('at %i words', (n, below, form) => {
    expect([grow(n - 1).form, grow(n).form, grow(n + 1).form]).toEqual([below, form, form]);
  });
  it('sleeps before the first word and is a seed at it, with zero retained', () => {
    expect(grow(0, [], false)).toEqual({ form: 'asleep', awards: [], fresh: null });
    expect(grow(0)).toEqual({ form: 'seed', awards: ['companion.seed'], fresh: 'seed' });
    expect(grow(null).form).toBe('seed');
    expect(grow(-5, [], false).form).toBe('asleep');
  });
  it('a jump passes every form and celebrates only the highest', () => {
    const e = grow(600);
    expect([e.form, e.fresh, e.awards.length]).toEqual(['flying', 'flying', 5]);
  });
  it('falling totals, repeats, absence and an older checkpoint give no second reward and take nothing away', () => {
    const top = grow(300);
    for (const again of [grow(300, top.awards), grow(12, top.awards), grow(null, top.awards, false), grow(100, top.awards)]) expect([again.form, again.fresh, again.awards]).toEqual(['guardian', null, top.awards]);
    const old = grow(20, top.awards);
    expect(old.awards).toEqual(top.awards);
  });
  it('keeps an award it does not know and is not moved by it', () => {
    const e = grow(20, ['companion.dragon', 'other.thing']);
    expect(e.form).toBe('creature');
    expect(e.awards).toContain('companion.dragon');
    expect(e.awards).toContain('other.thing');
  });
});

describe('staying out of the way', () => {
  const room = { width: 390, height: 780, hidden: false };
  it.each<Activity>(['writing', 'narration', 'answer', 'mission', 'book', 'cinematic'])('is not there during %s', activity => { expect(suppressed({ ...room, activity })).toBe(true); });
  it('is there when exploring, unless hidden or there is no room', () => {
    expect(suppressed({ ...room, activity: 'explore' })).toBe(false);
    expect(suppressed({ ...room, activity: 'talk' })).toBe(false);
    expect(suppressed({ ...room, activity: 'explore', hidden: true })).toBe(true);
    expect(suppressed({ ...room, activity: 'explore', height: 360 })).toBe(true);
    expect(suppressed({ ...room, activity: 'explore', width: 300 })).toBe(true);
  });
});

describe('the drawing', () => {
  it('differs for every form, and has its name in both languages', () => {
    expect(new Set(STEPS.map(s => art(s.form))).size).toBe(STEPS.length);
    for (const s of STEPS) for (const lang of ['vi', 'en'] as const) expect(icon(s.form, lang)).toContain(`<title>${s[lang]}</title>`);
    expect(art('spirit', 'listening')).not.toBe(art('spirit'));
  });
});
