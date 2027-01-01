// Characters who remember (U06): only what is true, only what the learner can read, and never in the way.
import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { AWAY_DAYS, CARDS, NEUTRAL, type Card, type Line } from '../../../../src/upgrades/dialogue/cards';
import { factsFrom } from '../../../../src/upgrades/dialogue/facts';
import { NAME_LIMIT, daysAway, safeName, select, type Known, type Moment } from '../../../../src/upgrades/dialogue/select';

const HANZI = new Map<string, string>(readdirSync('assets/data/chinese').filter(f => /^words_hsk.*\.json$/.test(f))
  .flatMap(f => (JSON.parse(readFileSync(`assets/data/chinese/${f}`, 'utf8')) as { id: string; hanzi: string }[]).map(x => [x.id, x.hanzi] as [string, string])));
const ALL = new Set(CARDS.flatMap(c => [...c.words, ...(c.short?.words ?? [])]));

const known = (more: Partial<Known> = {}): Known => ({ facts: [], met: true, daysAway: 1, words: ALL, recent: [], ...more });
const at = (speaker: Moment['speaker'], more: Partial<Moment> = {}): Moment => ({ speaker, scene: speaker === 'merchant' ? 'market' : 'square', visible: [speaker], busy: false, ...more });
const key = (k: Partial<Known>, m: Moment): string | undefined => select(known(k), m)?.key;

/** Whether the Chinese of a line is exactly the words listed for it. */
function spelled(l: Line): boolean {
  const words = l.words.map(id => HANZI.get(id)!).sort((a, b) => b.length - a.length);
  let rest = l.zh.replace('{name}', '').replace(/[，。！？]/g, '');
  while (rest) { const next = words.find(x => rest.startsWith(x)); if (!next) return false; rest = rest.slice(next.length); }
  return true;
}

describe('the cards', () => {
  it('are four for each of three speakers, one of each kind, with both languages', () => {
    expect(CARDS).toHaveLength(12);
    expect(new Set(CARDS.map(c => c.key)).size).toBe(12);
    for (const s of ['villager', 'merchant', 'guide']) expect(CARDS.filter(c => c.speaker === s).map(c => c.kind).sort()).toEqual(['away', 'event', 'first', 'talk']);
    for (const c of CARDS) expect([c.zh, c.vi, c.en].every(Boolean) && c.audio === null && c.scenes.length, c.key).toBeTruthy();
  });
  it('list every word they say, and no ID that is not in the word lists', () => {
    for (const l of [NEUTRAL, ...CARDS, ...CARDS.flatMap(c => c.short ? [c.short] : [])]) {
      expect(l.words.every(id => HANZI.has(id)), l.zh).toBe(true);
      expect(spelled(l), l.zh).toBe(true);
    }
  });
});

describe('which one is said', () => {
  it('a newcomer is greeted, and an unknown history gets a plain hello', () => {
    expect(key({ met: false, daysAway: null }, at('villager'))).toBe('villager.first');
    expect(key({ met: null, daysAway: null, facts: [] }, at('merchant'))).toBe('merchant.talk');
    expect(key({ met: null, daysAway: null, words: new Set() }, at('guide'))).toBe('guide.neutral');
  });
  it('a true memory comes before small talk, and only when it happened', () => {
    expect(key({ facts: ['well_restored'] }, at('villager'))).toBe('villager.well');
    expect(key({ facts: ['market_sale'] }, at('merchant'))).toBe('merchant.sale');
    expect(key({ facts: ['well_restored', 'some_future_flag'] }, at('merchant'))).toBe('merchant.talk');
    expect(key({ facts: ['word_eater_small'] }, at('guide'))).toBe('guide.words');
  });
  it('a long absence is told only when the days are known', () => {
    expect(key({ daysAway: AWAY_DAYS }, at('villager'))).toBe('villager.away');
    expect(key({ daysAway: AWAY_DAYS - 1 }, at('villager'))).toBe('villager.talk');
    expect(key({ daysAway: null }, at('villager'))).toBe('villager.talk');
    expect(daysAway(100, 130)).toBe(30);
    for (const last of [null, undefined, -1, 140]) expect(daysAway(last, 130)).toBeNull();
  });
  it('does not repeat itself while there is another, and rotates the same way every time', () => {
    const facts = ['well_restored'], shown: string[] = [];
    for (let i = 0; i < 5; i++) shown.unshift(key({ facts, recent: [...shown] }, at('villager'))!);
    expect(shown.reverse()).toEqual(['villager.well', 'villager.talk', 'villager.well', 'villager.talk', 'villager.well']);
    expect(key({ recent: ['villager.talk'] }, at('villager'))).toBe('villager.neutral');
    expect(select(known({ facts }), at('villager'))).toEqual(select(known({ facts: [...facts] }), at('villager')));
  });
  it('keeps to words that were met, by a shorter line or a plain hello', () => {
    const without = (...ids: string[]) => new Set([...ALL].filter(id => !ids.includes(id)));
    const short = select(known({ daysAway: 30, words: without('hsk3_0163') }), at('villager'))!;
    expect([short.key, short.zh, short.teach]).toEqual(['villager.away', '你来了！', false]);
    const none = select(known({ words: new Set() }), at('villager'))!;
    expect([none.key, none.zh, none.teach]).toEqual(['villager.neutral', '你好！', true]);
    expect(select(known({ met: false, words: new Set() }), at('villager'))).toMatchObject({ key: 'villager.first', teach: true });
  });
  it('stays quiet during a puzzle, off screen or for someone else', () => {
    expect(select(known(), at('villager', { busy: true }))).toBeNull();
    expect(select(known(), at('villager', { visible: ['merchant'] }))).toBeNull();
    expect(key({ daysAway: 30 }, at('villager', { scene: 'market' }))).toBe('villager.neutral');
  });
  it('a deleted account, a changed goal or extra data change nothing they should not', () => {
    const fresh = select(known({ met: null, daysAway: null, words: new Set(), facts: [] }), at('villager'));
    expect(fresh?.key).toBe('villager.neutral');
    expect(select({ ...known(), goal: 'travel' } as Known, at('guide'))).toEqual(select(known(), at('guide')));
  });
  it('never shares a memory: nothing is kept between calls', () => {
    select(known({ facts: ['well_restored'], name: 'Lin' }), at('villager'));
    expect(select(known({ daysAway: 30 }), at('villager'))!.zh).toBe('好久不见！');
  });
  it('a card forbidden by a later fact is left out', () => {
    const cards: Card[] = CARDS.map(c => c.key === 'villager.well' ? { ...c, forbids: ['picnic_held'] } : c);
    expect(select(known({ facts: ['well_restored', 'picnic_held'] }), at('villager'), cards)?.key).toBe('villager.talk');
  });
});

describe('the name', () => {
  it('is shown only when it is plain and short', () => {
    expect(select(known({ daysAway: 30, name: ' Lan Anh ' }), at('villager'))).toMatchObject({ zh: 'Lan Anh，好久不见！', text: { vi: 'Lan Anh, lâu rồi không gặp!', en: 'Lan Anh, long time no see!' } });
    expect(select(known({ daysAway: 30 }), at('villager'))!.text.en).toBe('Long time no see!');
    expect(safeName('Nguyễn Ý')).toBe('Nguyễn Ý');
    for (const bad of ['', '   ', '<b>x</b>', 'a@b.com', 'x\ny', '123', 'x'.repeat(NAME_LIMIT + 1), '$&{name}']) expect(safeName(bad), bad).toBeUndefined();
  });
  it('is in neither the key nor anything to be played', () => {
    const g = select(known({ daysAway: 30, name: 'Lan' }), at('villager'))!;
    expect([g.key, g.audio]).toEqual(['villager.away', null]);
  });
});

describe('the facts from the save', () => {
  it('come only from what the save says', () => {
    expect(factsFrom({})).toEqual([]);
    expect(factsFrom({ square: 'offer', market: 'stall' })).toEqual([]);
    expect(factsFrom({ square: 'free' })).toEqual(['well_restored']);
    expect(factsFrom({ market: 'done', boss_done: '1', picnic_done: '1' })).toEqual(['well_restored', 'market_sale', 'word_eater_small', 'picnic_held']);
  });
});
