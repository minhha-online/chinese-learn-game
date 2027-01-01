import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CATALOGUE, isActivity, missionOf, type Player } from '../../../../src/missions/catalogue';
import '../../../../src/content/land1';
import { newSave } from '../../../../src/game/progress';
import { recommend, type Input } from '../../../../src/learning/recommend';
import { ERRAND, missedOfPair, partFor, see, wasSeen } from '../../../../src/upgrades/integration/x02/rules';
import { noteRecent } from '../../../../src/upgrades/integration/x04/recent';
import { ITEMS } from '../../../../src/upgrades/recall/items';
import type { Attempt } from '../../../../src/learning/events';

const BUY = 'hsk1_0116', SELL = 'hsk1_0115';
const miss = (question: string, day: number): Attempt => ({ eventId: question, question, type: 'first', word: BUY, skill: 'read', kind: 'T4', ok: false, day, at: day, source: 'practice', content: 'c', selected: SELL, offered: [BUY, SELL], context: 'gate.T4' });
const player = (change: Partial<Player> = {}): Player => ({ met: new Set(['水', '茶', '包子', '买', '卖']), story: { tutorial: true, picnic: 'closed' }, can: { audio: true, writing: true }, ...change });
const offered = (p: Player): string[] => CATALOGUE.filter(m => m.eligible(p)).map(m => m.id);

describe('X02 activities', () => {
  it('finds the word of the pair that is taken for the other, only after two misses', () => {
    const save = newSave();
    noteRecent(save, miss('a', 100));
    expect(missedOfPair(save, 100)).toBeNull();
    noteRecent(save, miss('b', 100));
    expect(missedOfPair(save, 100)).toBe(BUY);
    expect(missedOfPair(newSave(), 100)).toBeNull();
  });

  it('offers the errand only to the player with that mix-up, and the listening only with sound', () => {
    expect(offered(player())).not.toContain('village.market.buysell');
    expect(offered(player({ mixedUp: true }))).toContain('village.market.buysell');
    expect(offered(player())).toContain('village.listen.recall');
    expect(offered(player({ can: { audio: false, writing: true } }))).not.toContain('village.listen.recall');
    expect(offered(player({ mixedUp: true, story: { tutorial: false, picnic: 'closed' } }))).toEqual([]);
    for (const id of ['village.market.buysell', 'village.listen.recall']) { expect(isActivity(id)).toBe(true); expect(missionOf(id)?.back).toBe('village'); }
  });

  it('two learners with different answers are offered different things', () => {
    const route = (p: Player): string[] => recommend({
      player: p, words: Object.fromEntries(['水', '茶', '包子', '买', '卖'].map((w, i) => [w, { id: `w${i}`, due: null, practised: false }])), summaries: {}, goal: 'travel', minutes: 30, day: 1, done: [], gateWords: 0, checked: 6,
      rules: { window: 8, few: 3, sure: 5, weak: 0.5, strong: 0.8 },
    } as unknown as Input).items.map(x => x.mission);
    expect(route(player({ mixedUp: true }))).toContain('village.market.buysell');
    expect(route(player())).not.toContain('village.market.buysell');
  });

  it('asks the one question elsewhere on a later day, once', () => {
    const at = (context: string, day: number) => ({ context, day });
    expect(partFor([], 10)).toBe('practice');
    expect(partFor([at('market.buyer', 10)], 10)).toBe('practice');
    expect(partFor([at('market.buyer', 9), at('market.seller', 9)], 10)).toBe('transfer');
    expect(partFor([at('market.buyer', 8), at('shop.milk', 9)], 10)).toBe('practice');
    expect(ERRAND.first.map(s => s.id)).toEqual(['market.buyer', 'market.seller']);
    expect(ERRAND.second.map(s => s.id)).toEqual(['shop.milk', 'shop.books']);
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
