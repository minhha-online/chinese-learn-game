import { describe, expect, test } from 'vitest';
import '../../../../src/content/land1';
import { makeRecorder, type Asked } from '../../../../src/learning/recorder';
import { newSave, readSave, type Save } from '../../../../src/game/progress';
import { choiceOf } from '../../../../src/upgrades/integration/x01/choice';
import { digestOf, mixUps } from '../../../../src/upgrades/integration/x04/digest';
import { MOST, noteRecent, readRecent, RECENT_FLAG } from '../../../../src/upgrades/integration/x04/recent';
import { summarise } from '../../../../src/upgrades/report/summary';
import type { Attempt } from '../../../../src/learning/events';

const BUY = 'hsk1_0116', SELL = 'hsk1_0115', RULES = { reviewDays: [1, 3, 7], helpEvery: 2, learnKinds: 3 }, TODAY = 20_000;

/** The game's own recorder, writing into a save as play.ts does. */
function player(save: Save = newSave()) {
  let n = 0, day = TODAY;
  const events: Attempt[] = [];
  const r = makeRecorder({ emit: e => { events.push(e); noteRecent(save, e); }, newId: () => `00000000-0000-4000-8000-${String(++n).padStart(12, '0')}`, now: () => day * 86_400_000 + n, day: () => day, content: 'test' });
  return { r, save, events, on: (d: number) => { day = d; } };
}
const asked = (selected: string, context: string): Asked => ({ kind: 'T4', source: 'gate', choice: choiceOf(selected, [BUY, SELL], context) });
const confuse = (p: ReturnType<typeof player>, day: number): void => { p.on(day); p.r.open(); p.r.missed([BUY], asked(SELL, 'gate.T4')); p.r.solved([BUY], [BUY], asked(BUY, 'gate.T4')); };

describe('the recent answers', () => {
  test('keep the first answer only, with its choice, through a save and back', () => {
    const p = player();
    confuse(p, TODAY);
    const got = readRecent(readSave(JSON.stringify(p.save)), TODAY);
    expect(got.from).toBe(TODAY);
    expect(got.events).toHaveLength(1);
    expect(got.events[0]).toMatchObject({ word: BUY, skill: 'read', ok: false, assisted: false, day: TODAY, selected: SELL, offered: [SELL, BUY], context: 'gate.T4' });
    expect(p.save.at[RECENT_FLAG]!.length).toBeLessThan(120);
  });

  test('drop what is older than 30 days, and say from when they cover', () => {
    const p = player();
    confuse(p, TODAY - 40);
    confuse(p, TODAY - 29);
    confuse(p, TODAY);
    expect(readRecent(p.save, TODAY)).toMatchObject({ from: TODAY - 29, events: [{ day: TODAY - 29 }, { day: TODAY }] });
    // Read later with nothing new: the old line is no longer counted.
    expect(readRecent(p.save, TODAY + 1)).toMatchObject({ from: TODAY - 28, events: [{ day: TODAY }] });
  });

  test('stay small, ignore what cannot be read, and can be switched off', () => {
    const p = player();
    for (let i = 0; i < MOST + 20; i++) p.r.exercised(BUY, 'T4', true);
    expect(readRecent(p.save, TODAY).events).toHaveLength(MOST);
    expect(p.save.at[RECENT_FLAG]!.length).toBeLessThan(MOST * 40);
    // A cut day is not claimed as covered.
    expect(readRecent(p.save, TODAY).from).toBe(TODAY + 1);
    expect(readRecent({ at: { [RECENT_FLAG]: 'nonsense;;1,2' } }, TODAY)).toEqual({ from: null, events: [] });
    expect(noteRecent(p.save, p.events[0]!, false)).toBe(false);
    expect(readRecent(p.save, TODAY, false)).toEqual({ from: null, events: [] });
  });

  test('do not keep ratings, hints or anything typed', () => {
    const p = player();
    p.r.rated(BUY, 2); p.r.open(); p.r.hint([BUY], { kind: 'T8', source: 'story' });
    expect(p.save.at[RECENT_FLAG]).toBeUndefined();
  });
});

describe('the report and the mix-ups', () => {
  test('two times 卖 for 买 is shown with both words, and the week counts first answers', () => {
    const p = player();
    confuse(p, TODAY - 2); confuse(p, TODAY);
    expect(mixUps(readRecent(p.save, TODAY).events, TODAY)).toMatchObject([{ from: '买', to: '卖', words: [BUY, SELL], practice: true, explanation: { en: expect.stringContaining('You chose: 卖 mài') } }]);
    const s = summarise(digestOf(p.save, TODAY, RULES, 2));
    expect(s.activeDays).toBe(2);
    expect(s.skills.read).toMatchObject({ right: 0, of: 2 });
    expect(s.coverage).toBe('partial');
    expect(s.confusions).toHaveLength(1);
  });

  test('a save with nothing kept says there is no data', () => {
    expect(summarise(digestOf(newSave(), TODAY, RULES, 2)).coverage).toBe('none');
  });
});
