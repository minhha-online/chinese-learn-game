import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CATALOGUE, isActivity, missionOf, type Player } from '../../../../src/missions/catalogue';
import '../../../../src/content/land1';
import { newSave } from '../../../../src/game/progress';
import { recommend, type Input } from '../../../../src/learning/recommend';
import { ERRANDS, missedPairs, partFor, see, wasSeen } from '../../../../src/upgrades/integration/x02/rules';
import { wordsOf } from '../../../../src/upgrades/mistakes/briefs';
import { startErrand } from '../../../../src/upgrades/mistakes/errand';
import { noteRecent } from '../../../../src/upgrades/integration/x04/recent';
import { ITEMS } from '../../../../src/upgrades/recall/items';
import type { Attempt } from '../../../../src/learning/events';

const BUY = 'hsk1_0116', SELL = 'hsk1_0115', DRINK = 'hsk1_0078', THIRSTY = 'hsk3_0231';
const ERRAND = ERRANDS['village.market.buysell'];
const miss = (question: string, day: number): Attempt => ({ eventId: question, question, type: 'first', word: BUY, skill: 'read', kind: 'T4', ok: false, day, at: day, source: 'practice', content: 'c', selected: SELL, offered: [BUY, SELL], context: 'gate.T4' });
const player = (change: Partial<Player> = {}): Player => ({ met: new Set(['水', '茶', '包子', '买', '卖']), story: { tutorial: true, picnic: 'closed' }, can: { audio: true, writing: true }, ...change });
const offered = (p: Player): string[] => CATALOGUE.filter(m => m.eligible(p)).map(m => m.id);

describe('X02 activities', () => {
  it('finds the word of the pair that is taken for the other, only after two misses', () => {
    const save = newSave();
    noteRecent(save, miss('a', 100));
    expect(missedPairs(save, 100).size).toBe(0);
    noteRecent(save, miss('b', 100));
    expect([...missedPairs(save, 100)]).toEqual([['village.market.buysell', BUY]]);
    expect(missedPairs(newSave(), 100).size).toBe(0);
    for (const q of ['c', 'd']) noteRecent(save, { ...miss(q, 100), word: DRINK, selected: THIRSTY, offered: [DRINK, THIRSTY] });
    expect(missedPairs(save, 100).get('village.pair.drink')).toBe(DRINK);
    expect([...missedPairs(save, 100).keys()]).toEqual(['village.market.buysell', 'village.pair.drink']);
  });

  it('offers each pair practice only for its own mix-up, and the reading with the word it asks about', () => {
    const more = offered(player({ mixed: new Set(['village.pair.again']) }));
    expect(more).toContain('village.pair.again');
    for (const id of ['village.market.buysell', 'village.pair.drink', 'village.pair.person', 'village.pair.please']) expect(more).not.toContain(id);
    expect(offered(player())).toContain('village.read.recall');
    expect(offered(player({ met: new Set(['水']) }))).not.toContain('village.read.recall');
    for (const id of ['village.pair.drink', 'village.pair.again', 'village.pair.person', 'village.pair.please', 'village.read.recall']) { expect(isActivity(id)).toBe(true); expect(missionOf(id)?.back).toBe('village'); }
  });

  it('offers the errand only to the player with that mix-up, and the listening only with sound', () => {
    expect(offered(player())).not.toContain('village.market.buysell');
    expect(offered(player({ mixed: new Set(['village.market.buysell']) }))).toContain('village.market.buysell');
    expect(offered(player())).toContain('village.listen.recall');
    expect(offered(player({ can: { audio: false, writing: true } }))).not.toContain('village.listen.recall');
    expect(offered(player({ mixed: new Set(['village.market.buysell']), story: { tutorial: false, picnic: 'closed' } }))).toEqual([]);
    for (const id of ['village.market.buysell', 'village.listen.recall']) { expect(isActivity(id)).toBe(true); expect(missionOf(id)?.back).toBe('village'); }
  });

  it('two learners with different answers are offered different things', () => {
    const route = (p: Player): string[] => recommend({
      player: p, words: Object.fromEntries(['水', '茶', '包子', '买', '卖'].map((w, i) => [w, { id: `w${i}`, due: null, practised: false }])), summaries: {}, goal: 'travel', minutes: 30, day: 1, done: [], gateWords: 0, checked: 6,
      rules: { window: 8, few: 3, sure: 5, weak: 0.5, strong: 0.8 },
    } as unknown as Input).items.map(x => x.mission);
    expect(route(player({ mixed: new Set(['village.market.buysell']) }))).toContain('village.market.buysell');
    expect(route(player())).not.toContain('village.market.buysell');
  });

  it('asks the one question elsewhere on a later day, once', () => {
    const at = (context: string, day: number) => ({ context, day });
    expect(partFor(ERRAND, [], 10, BUY)).toBe('practice');
    expect(partFor(ERRAND, [at('market.buyer', 10)], 10, BUY)).toBe('practice');
    expect(partFor(ERRAND, [at('market.buyer', 9), at('market.seller', 9)], 10, BUY)).toBe('transfer');
    expect(partFor(ERRAND, [at('market.buyer', 8), at('shop.milk', 9)], 10, BUY)).toBe('practice');
    expect(ERRAND.first.map(s => s.id)).toEqual(['market.buyer', 'market.seller']);
    expect(ERRAND.second.map(s => s.id)).toEqual(['shop.milk', 'shop.books']);
  });

  it('can always start a practice, for every pair and either word, on the first day and later', () => {
    for (const brief of Object.values(ERRANDS)) {
      const words = wordsOf(brief), all = new Set(words);
      for (const missed of brief.pair) for (const events of [[], brief.first.map(s => ({ context: s.id, day: 9 }))]) {
        const part = partFor(brief, events, 10, missed);
        const game = startErrand({ brief, part, expected: missed, met: all, known: all, seed: 1, day: 10, now: () => 0, newId: () => 'x', emit: () => {} });
        expect('unavailable' in game, `${brief.pair} ${missed} ${part}`).toBe(false);
      }
    }
    // Where the other sentence asks for the other word, the later day uses it.
    const drink = ERRANDS['village.pair.drink'], done = drink.first.map(s => ({ context: s.id, day: 9 }));
    expect(partFor(drink, done, 10, DRINK)).toBe('transfer');
    expect(partFor(drink, done, 10, THIRSTY)).toBe('practice');
  });

  it('remembers what was explained today only', () => {
    const save = newSave();
    see(save, 5, 'market.buyer'); see(save, 5, 'listen.water');
    expect(wasSeen(save, 5, 'market.buyer')).toBe(true);
    expect(wasSeen(save, 5, 'listen.water')).toBe(true);
    expect(wasSeen(save, 6, 'market.buyer')).toBe(false);
  });

  it('has a recording for every listening sentence', () => {
    for (const i of ITEMS.filter(i => i.form === 'listening')) expect(existsSync(`assets/audio/voice/${i.clip}.mp3`), i.id).toBe(true);
  });
});
