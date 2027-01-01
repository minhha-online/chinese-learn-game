// Today's adventure (U08): what is shown for each state, and that the route is only read.
import { describe, expect, it } from 'vitest';
import { DELIVERY, MARKET, STATES } from '../../../../src/upgrades/briefing/fixtures';
import { count, view, type Input, type Lang } from '../../../../src/upgrades/briefing/state';

const freeze = <T>(o: T): T => { if (o && typeof o === 'object') { Object.values(o).forEach(freeze); Object.freeze(o); } return o; };
const intents = (input: Input) => { const v = view(input, 'en'); return [v.primary && `${v.primary.intent}:${v.primary.id}`, ...v.secondary.map(a => a.intent)]; };

describe('each state', () => {
  for (const lang of ['vi', 'en'] as const satisfies readonly Lang[]) {
    it(`reads like this (${lang})`, () => {
      expect(Object.fromEntries(Object.entries(STATES).map(([k, i]) => [k, view(i, lang)]))).toMatchSnapshot();
    });
  }
  it('leaves the route and the budget as they were', () => {
    const states = freeze(structuredClone(STATES)), before = JSON.stringify(states);
    for (const i of Object.values(states)) for (const lang of ['vi', 'en'] as const) view(i, lang);
    expect(JSON.stringify(states)).toBe(before);
  });
  it('offers the route’s own first item, and resumes a started one', () => {
    expect(intents(STATES.three)).toEqual(['start:m.delivery', 'skip', 'alternative', 'continue', 'stop']);
    expect(intents(STATES.resumed)).toEqual(['continue:m.sign', 'skip', 'alternative', 'continue', 'stop']);
    expect(intents(STATES.offline)[0]).toBe('start:m.sign');
    expect(view(STATES.offline, 'en').lines).toContain('Deliver a packet of tea · 3 minutes · Not downloaded; needs a connection.');
  });
  it('offers only what is permitted, and always a way on', () => {
    expect(intents({ ...STATES.three, permitted: [] })).toEqual(['continue:null', 'stop']);
    expect(intents({ ...STATES.three, missing: ['m.delivery', 'm.sign', 'm.market'] })).toEqual(['continue:null', 'stop']);
    for (const k of ['empty', 'unavailable', 'skipped', 'completed', 'recap']) expect(view(STATES[k], 'en').primary?.intent, k).toBe('continue');
  });
  it('is silent while the account loads or disagrees, the gate has the keys, or an answer is being graded', () => {
    for (const blocked of ['account', 'conflict', 'gate', 'answer'] as const) expect(view({ ...STATES.three, blocked }, 'vi')).toMatchObject({ kind: 'hidden', primary: null, lines: [] });
    expect(view(STATES.loading, 'vi').primary).toBeNull();
  });
  it('tells effort from success, and gives no reward or time it was not given', () => {
    expect(view(STATES.recap, 'en').lines).toEqual(['Did on your own: Deliver a packet of tea', 'Practised: Repair the sign', 'Left for later: Visit the market', 'Earned: a ribbon']);
    expect(view({ ...STATES.one, budget: null, items: [{ ...MARKET, minutes: null }] }, 'en').lines).toEqual(['1 mission', 'Visit the market', 'The merchant needs a buyer.']);
    expect(view({ ...STATES.one, items: [{ ...DELIVERY, reason: 'toString' }] }, 'en').lines).toEqual(['1 mission · 5 minutes', 'Deliver a packet of tea · 3 minutes']);
  });
  it('counts in both languages', () => {
    expect([count('en', 1, 'minute'), count('en', 2, 'minute'), count('en', 1, 'mission'), count('vi', 3, 'mission'), count('vi', 12, 'minute')]).toEqual(['1 minute', '2 minutes', '1 mission', '3 việc', '12 phút']);
  });
});
