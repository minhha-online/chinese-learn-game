// Records of learning (accounts L1): what counts as doing it alone, and that the sums never depend on the order.
import { describe, expect, it } from 'vitest';
import config from '../../data/config.json';
import { localDay, type Attempt } from '../../src/learning/events';
import { LEARNING_FLAG, noteSum, readSums } from '../../src/learning/local';
import { newSave } from '../../src/game/progress';
import { keyOf, reduce, supportOf, WINDOW } from '../../src/learning/mastery';
import { makeRecorder, type Asked } from '../../src/learning/recorder';
import { makeCoordinator } from '../../src/storage/coordinator';
import { memoryDb } from '../../src/storage/db';
import { newSnapshot } from '../../src/storage/types';

const RULES = { window: config.skill_window.value, few: config.skill_few.value, sure: config.skill_sure.value, weak: config.skill_weak.value, strong: config.skill_strong.value };
const WATER = 'hsk1_0193';
function setup() {
  const got: Attempt[] = []; let ids = 0, clock = 1000;
  const rec = makeRecorder({ emit: e => got.push(e), newId: () => `id-${String(++ids).padStart(4, '0')}`, now: () => ++clock, day: () => 100, content: '1' });
  return { got, rec };
}
const listen: Asked = { kind: 'T2', source: 'story' }, write: Asked = { kind: 'T13', source: 'story' };

describe('what the game records', () => {
  it('counts the first outcome of a question once, and a recovery apart from it', () => {
    const { got, rec } = setup();
    rec.open(); rec.missed([WATER], listen); rec.missed([WATER], listen); rec.solved([WATER], [WATER], listen); rec.solved([WATER], [WATER], listen);
    expect(got.map(e => [e.type, e.ok])).toEqual([['first', false], ['resolved', true]]);
    expect(new Set(got.map(e => e.question)).size).toBe(1);
  });
  it('marks help, a silent listening test and only the tested words', () => {
    const { got, rec } = setup();
    rec.open(); rec.hint([WATER], write); rec.solved([WATER], [WATER], write);
    rec.open(); rec.solved([WATER], [], { ...listen, deaf: true });
    expect(got.map(e => [e.type, e.assisted ?? false])).toEqual([['hint', false], ['first', true], ['first', true]]);
    expect(got[1]).toMatchObject({ skill: 'write', memory: true });
  });
  it('invents no failure for a guess, and grades nothing in a teaching scene', () => {
    const { got, rec } = setup();
    rec.open(); rec.missed([WATER], { ...listen, guess: true }); rec.solved([WATER], [], { ...listen, guess: true });
    rec.open(); rec.missed([WATER], { ...listen, teach: true }); rec.solved([WATER], [], { kind: null, source: 'story' });
    expect(got.map(e => e.type)).toEqual(['exposure', 'exposure']);
  });
});

describe('the sums', () => {
  // The plan's learner: listens to 水 well, writes it badly.
  const learner = (): Attempt[] => {
    const { got, rec } = setup();
    for (let i = 0; i < 10; i++) { rec.open(); if (i === 4) rec.missed([WATER], listen); rec.solved([WATER], [], listen); }
    for (let i = 0; i < 6; i++) { rec.open(); if (i > 1) rec.missed([WATER], write); rec.solved([WATER], [], write); }
    return got;
  };

  it('finds strong listening and writing that needs help', () => {
    const all = reduce(learner());
    expect(supportOf(all, WATER, 'listen', RULES)).toBe('less');
    expect(supportOf(all, WATER, 'write', RULES)).toBe('more');
    expect(supportOf(all, WATER, 'read', RULES)).toBe('unknown');
    expect(all[keyOf(WATER, 'listen')]).toMatchObject({ attempts: 10, unaided: 9 });
  });

  it('is the same however the events arrive and however often, and help or a rating changes no score', () => {
    const events = learner(), once = reduce(events);
    expect(reduce([...events].reverse())).toEqual(once);
    expect(reduce([...events, ...events])).toEqual(once);
    const { got, rec } = setup();
    rec.open(); rec.hint([WATER], write); rec.solved([WATER], [], write); rec.rated(WATER, 3);
    const after = reduce([...events, ...got.map((e, i) => ({ ...e, eventId: `more-${i}` }))]);
    expect(after[keyOf(WATER, 'write')].recent).toEqual(once[keyOf(WATER, 'write')].recent);
    expect(after[keyOf(WATER, 'write')].unaided).toBe(2);
  });

  it('knows nothing from an old save’s totals', () => expect(supportOf(reduce([]), WATER, 'listen', RULES)).toBe('unknown'));

  it('keeps the newest outcomes only, and takes a day from a wrong clock as today', () => {
    const { got, rec } = setup();
    for (let i = 0; i < 20; i++) { rec.open(); rec.solved([WATER], [], listen); }
    expect(reduce(got)[keyOf(WATER, 'listen')].recent).toHaveLength(WINDOW);
    expect(reduce([{ ...got[0], day: 9999 }], {}, 500)[keyOf(WATER, 'listen')].recent[0].d).toBe(500);
  });
});

describe('the learner’s day', () => {
  const at = (iso: string): number => Date.parse(iso);
  it('turns at their own midnight, also over a change of the clocks', () => {
    expect(localDay(at('2026-03-28T22:59:00Z'), 'Europe/Berlin')).toBe(localDay(at('2026-03-28T00:00:00Z'), 'UTC'));
    expect(localDay(at('2026-03-28T23:01:00Z'), 'Europe/Berlin')).toBe(localDay(at('2026-03-29T00:00:00Z'), 'UTC'));
    expect(localDay(at('2026-03-29T21:59:00Z'), 'Europe/Berlin')).toBe(localDay(at('2026-03-29T00:00:00Z'), 'UTC'));
    expect(localDay(at('2026-03-29T22:01:00Z'), 'Europe/Berlin')).toBe(localDay(at('2026-03-30T00:00:00Z'), 'UTC'));
  });
  it('depends on the zone', () => expect(localDay(at('2026-01-01T20:00:00Z'), 'Asia/Ho_Chi_Minh') - localDay(at('2026-01-01T20:00:00Z'), 'America/Lima')).toBe(1));
});

describe('where records are kept', () => {
  it('keeps a guest’s sums among the save’s flags, short, and the same as an account’s', () => {
    const save = newSave(), { got, rec } = setup();
    for (let i = 0; i < 40; i++) { rec.open(); if (i % 3 === 0) rec.hint([WATER], listen); else if (i % 3 === 1) rec.missed([WATER], listen); rec.solved([WATER], [], listen); rec.open(); rec.solved([WATER], [], { kind: 'T13', source: 'story' }); }
    for (const e of got) noteSum(save, e);
    const kept = readSums(save), full = reduce(got);
    for (const key of Object.keys(full)) {
      const { recent, ...rest } = full[key], { recent: short, ...same } = kept[key];
      expect(same).toEqual(rest);
      expect(short.map(o => o.ok)).toEqual(recent.map(o => o.ok));
    }
    expect(Object.keys(kept)).toEqual(Object.keys(full));
    expect(save.at[LEARNING_FLAG].length).toBeLessThan(400);
  });

  it('writes nothing for a word only seen, and drops a line it cannot read', () => {
    const save = newSave(), { got, rec } = setup();
    rec.exposure([WATER], listen);
    expect(noteSum(save, got[0])).toBe(false);
    expect(save.at[LEARNING_FLAG]).toBeUndefined();
    save.at[LEARNING_FLAG] = `nonsense;${WATER} listen:2,1,0,,,10,`;
    expect(readSums(save)).toEqual({ [keyOf(WATER, 'listen')]: expect.objectContaining({ attempts: 2, unaided: 1 }) });
  });

  it('writes a miss with the save it belongs to, so that a closed page keeps both or neither', async () => {
    const db = memoryDb(), { got, rec } = setup(), coordinator = makeCoordinator({ db, scope: 'account:a', deviceId: 'd' });
    await coordinator.open();
    rec.open(); rec.missed([WATER], listen);
    coordinator.change(newSnapshot(), got);
    await coordinator.flush();
    // The page is closed here, before the question is answered.
    const kept = (await db.read('account:a'))!;
    expect(kept.pending[0].events).toMatchObject([{ type: 'first', ok: false, word: WATER }]);
  });
});
