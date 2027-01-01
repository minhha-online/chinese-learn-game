// The weekly report (U09): the numbers of the brief's fixture, and no claim without evidence.
import { describe, expect, it } from 'vitest';
import { WEEK_FIXTURE as F } from '../../../../src/upgrades/report/fixtures';
import { minutesOf, summarise, type Digest, type Done } from '../../../../src/upgrades/report/summary';

const sum = (more: Partial<Digest> = {}) => summarise({ ...F, ...more });
const done = (situation: string, day: number, independent = true): Done => ({ action: 'order_drink', situation, where: { vi: situation, en: situation }, day, independent });
const freeze = <T>(o: T): T => { if (o && typeof o === 'object') { Object.values(o).forEach(freeze); Object.freeze(o); } return o; };

describe('the fixture week', () => {
  it('shows 9 of 14 listening, whatever is delivered again, retried or guided, and nothing of days 100 and 108', () => {
    const s = sum();
    expect(s.days).toEqual([101, 107]);
    expect(s.coverage).toBe('complete');
    expect(s.skills.listen).toEqual({ right: 9, of: 14, percent: 64 });
    expect(sum({ entries: [...F.entries, ...F.entries] }).skills.listen).toEqual(s.skills.listen);
    expect(sum({ entries: [...F.entries].reverse().filter(e => e.eventId !== 'retry') }).skills.listen).toEqual(s.skills.listen);
  });
  it('counts 12 minutes for 10:00–10:08 and 10:05–10:12, once', () => {
    expect(sum().minutes).toBe(12);
    expect(minutesOf([{ start: 0, end: 600_000 }, { start: 60_000, end: 120_000 }, { start: 900_000, end: 960_000 }, { start: 5, end: 5 }])).toBe(11);
  });
  it('says when time is missing or partial', () => {
    expect(sum().minutesPartial).toBe(true);
    expect(sum({ intervals: [] }).minutes).toBeNull();
    expect(sum({ intervals: undefined }).minutes).toBeNull();
  });
  it('averages nothing and shows no share below the minimum', () => {
    const s = sum();
    expect(s.skills.write).toEqual({ right: 2, of: 2, percent: null });
    expect(s.skills.use).toEqual({ right: 0, of: 0, percent: null });
    expect(s.skills.read).toEqual({ right: 4, of: 5, percent: 80 });
  });
  it('compares only complete weeks with enough tries, in points', () => {
    // The seven days before hold 9/12 listening (day 95 and day 100) and 5/6 reading.
    expect(sum().change).toEqual({ listen: 64 - 75, read: 80 - 83, write: null, use: null });
    expect(Object.values(sum({ from: 100 }).change)).toEqual([null, null, null, null]);
  });
  it('dates discoveries, and does not invent a day for an imported word', () => {
    expect(sum().discovered).toBe(2);
    expect(sum({ firstSeen: undefined }).discovered).toBeNull();
    expect(sum().retained).toEqual({ kind: 'now', count: 34 });
    expect(sum({ becameRetained: [{ word: 'a', day: 104 }, { word: 'a', day: 104 }, { word: 'b', day: 100 }] }).retained).toEqual({ kind: 'became', count: 1 });
    expect(sum({ retainedNow: null }).retained).toBeNull();
  });
  it('tells grammar evidence from use in a new situation', () => {
    expect(sum().grammar).toMatchObject([{ pattern: 'shi', correct: 2, of: 2, transferred: true }]);
    expect(sum({ patterns: [{ ...F.patterns![0], transfer: true, correct: false }] }).grammar[0].transferred).toBe(false);
  });
  it('only reads the digest', () => {
    const frozen = freeze(structuredClone(F)), before = JSON.stringify(frozen);
    summarise(frozen);
    expect(JSON.stringify(frozen)).toBe(before);
  });
});

describe('what may be said', () => {
  it('a general ability needs two situations on two days, each on one’s own', () => {
    const general = (actions: Done[]) => sum({ actions }).abilities.map(a => a.general);
    expect(general([done('market', 103), done('inn', 105)])).toEqual([true]);
    expect(general([done('market', 103), done('inn', 103)])).toEqual([false]);
    expect(general([done('market', 103), done('market', 105)])).toEqual([false]);
    expect(general([done('market', 103), done('inn', 105, false)])).toEqual([false]);
    expect(sum({ actions: [done('market', 103, false)] }).abilities[0].guided).toBe(true);
    expect(sum({ actions: [done('market', 99)] }).abilities).toEqual([]);
  });
  it('tells no data from an empty week and from part of one', () => {
    expect(sum({ from: null, entries: [] }).coverage).toBe('none');
    const skipped = sum({ entries: [], intervals: [] });
    expect([skipped.coverage, skipped.activeDays, skipped.skills.listen.of]).toEqual(['complete', 0, 0]);
    expect(sum({ from: 104 }).coverage).toBe('partial');
  });
  it('keeps to the learner’s day numbers, whatever the clock or time zone said', () => {
    const at = (day: number) => sum({ entries: [{ eventId: 'x', question: 'x', type: 'first', word: 'hsk1_0001', skill: 'read', ok: true, day }] }).skills.read.of;
    expect([at(100), at(101), at(107), at(108)]).toEqual([0, 1, 1, 0]);
  });
  it('two learners on one browser share nothing', () => {
    sum();
    expect(summarise({ today: 107, from: 107, entries: [] })).toMatchObject({ activeDays: 0, confusions: [], abilities: [], retained: null, next: null });
  });
  it('shows at most three confusions', () => {
    expect(sum({ confusions: Array.from({ length: 5 }, (_, i) => ({ ...F.confusions![0], id: String(i) })) }).confusions).toHaveLength(3);
  });
});
