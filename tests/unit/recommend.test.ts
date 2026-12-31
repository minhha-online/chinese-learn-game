// Today's route (accounts L3): the five example learners of docs/accounts-and-personal-paths.md, with the same village,
// words, time and review dates, and histories made through the game's own recorder and sums.
import { describe, expect, it } from 'vitest';
import config from '../../data/config.json';
import type { KindId } from '../../src/game/kinds';
import type { SkillRules } from '../../src/game/skill';
import { reduce, type Summaries } from '../../src/learning/mastery';
import { makeRecorder } from '../../src/learning/recorder';
import { marked, next, offerCheck, readRoute, recommend, type Input, type Route } from '../../src/learning/recommend';
import type { LearningEvent } from '../../src/storage/types';

const rules: SkillRules = { window: config.skill_window.value, few: config.skill_few.value, sure: config.skill_sure.value, weak: config.skill_weak.value, strong: config.skill_strong.value };
const WATER = 'hsk1_0193', TEA = 'hsk1_0017', BUNS = 'hsk1_0008', ID: Record<string, string> = { 水: WATER, 茶: TEA, 包子: BUNS };
const DAY = 20000;

/** Tries on one word with one kind of test: '1' right at once, '0' missed, a day apart, ending yesterday. */
type History = [word: string, kind: KindId, tries: string][];
function learnt(history: History): Summaries {
  const events: LearningEvent[] = [];
  let n = 0, at = 0;
  const rec = makeRecorder({ emit: e => events.push(e), newId: () => `e${n++}`, now: () => at, day: t => t, content: '1' });
  for (const [word, kind, tries] of history) [...tries].forEach((ok, i) => {
    at = DAY - tries.length + i;
    rec.open();
    if (ok === '0') rec.missed([ID[word]], { kind, source: 'story' });
    rec.solved([ID[word]], [], { kind, source: 'story' });
  });
  return reduce(events);
}

const input = (history: History, change: Partial<Input> = {}): Input => ({
  player: { met: new Set(['水', '茶', '包子']), story: { tutorial: true, picnic: 'closed' }, can: { audio: true, writing: true } },
  words: Object.fromEntries(Object.entries(ID).map(([w, id]) => [w, { id, due: null, practised: false }])),
  summaries: learnt(history), goal: null, minutes: 10, day: DAY, done: [], gateWords: 0, checked: 0, rules, ...change,
});
const strong = (word: string, kind: KindId): History[number] => [word, kind, '11111111'];
const weak = (word: string, kind: KindId): History[number] => [word, kind, '000010'];
const first = (r: Route): string | undefined => next(r)[0]?.mission;
const all = (r: Route): string[] => r.items.map(x => x.mission);
/** Every skill of every word shown, so that only what is weak stands out. */
const everyone = (change: History): History => {
  const base: History = (['水', '茶', '包子'] as const).flatMap(w => [strong(w, 'T10'), strong(w, 'T5'), strong(w, 'T13')]);
  return [...base.filter(([w, k]) => !change.some(c => c[0] === w && c[1] === k)), ...change];
};
const mute = { met: new Set(['水', '茶', '包子']), story: { tutorial: true, picnic: 'closed' as const }, can: { audio: false, writing: true } };

describe('the example learners', () => {
  const A = everyone([weak('水', 'T13')]), B = everyone([weak('水', 'T10')]), C = everyone([weak('水', 'T5'), weak('茶', 'T5')]);

  it('A, who understands 水 and cannot write it, gets writing, traced until it is there', () => {
    const r = recommend(input(A));
    expect(next(r)[0]).toMatchObject({ mission: 'village.water.write', word: '水', variant: 'trace', reason: { code: 'weak', skill: 'write', knows: 'listen' } });
    // Right on later days, the need fades: a blank try, and no longer ahead of the rest for being weak.
    const better = recommend(input(everyone([['水', 'T13', '00001111111111']])));
    expect(better.items.find(x => x.mission === 'village.water.write')?.reason.code).not.toBe('weak');
    expect(better.items.find(x => x.mission === 'village.water.write')?.variant ?? 'blank').toBe('blank');
  });

  it('B, who writes 水 and misses it when spoken, gets listening; with the sound off something else, at no cost', () => {
    expect(next(recommend(input(B)))[0]).toMatchObject({ mission: 'village.water.listen', word: '水', reason: { code: 'weak', skill: 'listen' } });
    const quiet = recommend(input(B, { player: mute }));
    expect(all(quiet)).not.toContain('village.water.listen');
    expect(first(quiet)).toBeDefined();
    expect(input(B, { player: mute }).summaries).toEqual(input(B).summaries);
  });

  it('C, who reads signs poorly, gets the signs', () => {
    expect(next(recommend(input(C)))[0]).toMatchObject({ mission: 'village.signs.read', reason: { code: 'weak', skill: 'read' } });
  });

  it('D, with no history, is offered the check or the story and no weakness', () => {
    const i = input([]);
    expect(offerCheck(i)).toBe(true);
    expect(recommend(i).items.some(x => x.reason.code === 'weak')).toBe(false);
    expect(offerCheck(input([], { checked: 6 }))).toBe(false);
  });

  it('E, back after months on a new phone, gets the same route from the same record and a short review first', () => {
    const due = input(A, { words: { ...input(A).words, 茶: { id: TEA, due: DAY - 90, practised: false } } });
    const r = recommend(due);
    expect(next(r)[0].reason.code).toBe('due');
    expect(r.items.length).toBeLessThanOrEqual(3);
    // Another device with the same record agrees, and a route that came along is not rolled again.
    expect(recommend(structuredClone(due))).toEqual(r);
    expect(recommend(due, readRoute(JSON.stringify(r)))).toEqual(r);
  });

  it('lets every learner go on: a route never names the story, and nothing locks it', () => {
    for (const h of [A, B, C, [] as History]) expect(all(recommend(input(h, { player: { ...input(h).player, story: { tutorial: true, picnic: 'open' } } })))).not.toContain('picnic.adaptive');
  });
});

describe('the route', () => {
  const even = everyone([]);

  it('is shaped by the goal when nothing else separates the activities', () => {
    expect(first(recommend(input(even, { goal: 'writing' })))).toBe('village.water.write');
    expect(first(recommend(input(even, { goal: 'travel' })))).toBe('village.signs.read');
    expect(first(recommend(input(even, { goal: 'everyday' })))).toBe('village.water.listen');
  });

  it('is shorter with less time, and leaves out what the Morning Gate already used', () => {
    expect(recommend(input(even, { minutes: 10 })).items).toHaveLength(3);
    const five = recommend(input(even, { minutes: 5 }));
    expect(five.items.reduce((n, x) => n + x.minutes, 0)).toBeLessThanOrEqual(5);
    expect(five.items.length).toBeLessThan(3);
    expect(recommend(input(even, { minutes: 5, gateWords: 12 })).items).toHaveLength(0);
  });

  it('does not ask again at once what was just asked or finished', () => {
    const due = input(even, { words: { ...input(even).words, 水: { id: WATER, due: DAY, practised: true } } });
    expect(recommend(due).items.some(x => x.reason.code === 'due')).toBe(false);
    const done = recommend(input(even, { goal: 'writing', done: ['village.water.write'] }));
    expect(all(done)).not.toContain('village.water.write');
  });

  it('keeps what was begun or finished, and chooses the rest again only when something changed', () => {
    const i = input(everyone([weak('水', 'T13')])), r = recommend(i);
    const begun = marked(r, 'village.water.write', 'started');
    expect(recommend(i, begun)).toBe(begun);
    // The goal changes: the begun one stays with its word and variant, the rest may move.
    const changed = recommend({ ...i, goal: 'travel' }, begun);
    expect(next(changed)[0]).toEqual(begun.items.find(x => x.mission === 'village.water.write'));
    const finished = recommend({ ...i, done: ['village.water.write'] }, marked(r, 'village.water.write', 'done'));
    expect(finished.items.find(x => x.mission === 'village.water.write')?.status).toBe('done');
    expect(first(finished)).not.toBe('village.water.write');
    const skipped = marked(r, 'village.water.write', 'skipped');
    expect(first(recommend({ ...i, goal: 'exam' }, skipped))).not.toBe('village.water.write');
    // A new day starts afresh.
    expect(recommend({ ...i, day: DAY + 1 }, begun).items.every(x => x.status === 'todo')).toBe(true);
  });

  it('drops a begun activity that can no longer be played, and follows a retired or unknown id safely', () => {
    const i = input(everyone([weak('水', 'T10')])), begun = marked(recommend(i), 'village.water.listen', 'started');
    expect(all(recommend({ ...i, player: mute }, begun))).not.toContain('village.water.listen');
    const old: Route = { ...begun, basis: 'x', items: [{ mission: 'village.gone' as never, variant: 'base', reason: { code: 'due' }, minutes: 2, status: 'started' }] };
    expect(all(recommend(i, old))).not.toContain('village.gone');
    expect(readRoute('{')).toBeNull();
    expect(readRoute({ v: 2 })).toBeNull();
  });

  it('belongs to one save: two players with different histories never share one', () => {
    const one = recommend(input(everyone([weak('水', 'T13')]))), two = recommend(input(everyone([weak('水', 'T10')])));
    expect(first(one)).not.toBe(first(two));
  });
});
