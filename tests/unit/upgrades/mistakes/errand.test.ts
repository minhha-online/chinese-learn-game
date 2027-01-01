// The five briefs and the market errand (U01): only known words, one graded answer for each prompt, and a way out everywhere.
import { describe, expect, it } from 'vitest';
import { briefs, wordsOf, type Brief, type BriefId } from '../../../../src/upgrades/mistakes/briefs';
import { summarizeConfusions, type Evidence } from '../../../../src/upgrades/mistakes/confusions';
import { startErrand, type Errand, type ErrandOptions } from '../../../../src/upgrades/mistakes/errand';
import { BUY, CONTENT, SELL, TODAY, an } from './fixtures';

interface Word { id: string; hanzi: string; pinyin: string }
const WORDS = new Map(Object.values(import.meta.glob<{ default: Word[] }>('../../../../assets/data/chinese/words_hsk*.json', { eager: true })).flatMap(m => m.default).map(w => [w.id, w]));
const all = Object.entries(briefs) as [BriefId, Brief][];
const plain = (s: string): string => s.toLowerCase().normalize('NFD').replace(/[^a-z]/g, '');

describe.each(all)('brief %s', (_, b) => {
  const scenes = [...b.first, ...b.second];
  it('asks for both words, and again elsewhere', () => {
    expect(new Set(scenes.map(s => s.expected))).toEqual(new Set(b.pair));
    expect(b.second.length).toBeGreaterThan(0);
    expect(new Set(scenes.map(s => s.id)).size).toBe(scenes.length);
    for (const s of b.second) expect(b.first.map(f => f.sentence)).not.toContain(s.sentence);
  });
  it('is made of words of the lists, and lists them all', () => {
    for (const id of wordsOf(b)) expect(WORDS.has(id), id).toBe(true);
    for (const s of scenes) {
      const words = s.words.map(id => WORDS.get(id)!), rest = words.map(w => w.hanzi).sort((x, y) => y.length - x.length).reduce((text, w) => text.replace(w, ''), s.sentence);
      expect(rest.replace(/[＿。]/g, ''), s.id).toBe('');
      expect(s.sentence.split('＿').length, s.id).toBe(2);
      // 一 and 不 change their tone in a sentence, so only the letters are compared.
      expect(plain(s.pinyin), s.id).toBe(words.map(w => plain(w.pinyin)).join(''));
      if (s.whole) expect(WORDS.get(s.whole)!.hanzi).toBe(s.sentence.replace('＿', WORDS.get(s.expected)!.hanzi));
    }
  });
  it('is written in both languages, is a draft, and gives no answer away before it is given', () => {
    expect(b.status).toBe('draft');
    const both = [b.contrast, b.skip, ...scenes.flatMap(s => [s.situation, s.hint, s.right.said, s.right.then, s.wrong.said, s.wrong.then])];
    for (const t of both) { expect(t.vi.trim()).not.toBe(''); expect(t.en.trim()).not.toBe(''); }
    for (const s of scenes) for (const t of [s.situation, s.hint]) for (const id of b.pair) { const w = WORDS.get(id)!; expect(t.vi + t.en).not.toContain(w.hanzi); expect(t.vi + t.en).not.toContain(w.pinyin); }
  });
});
it('the market never says “buy” or “sell” before the answer', () => {
  for (const s of [...briefs['buy-sell'].first, ...briefs['buy-sell'].second]) for (const t of [s.situation, s.hint]) { expect(t.vi).not.toMatch(/mua|bán/i); expect(t.en).not.toMatch(/\b(buy|sell|sold|bought)/i); }
});

const market = briefs['buy-sell'], every = new Set(wordsOf(market));
function start(more: Partial<ErrandOptions> = {}) {
  const sent: Evidence[] = []; let id = 0;
  const day = more.day ?? TODAY;
  const errand = startErrand({ brief: market, part: 'practice', expected: BUY, met: every, known: every, seed: 1, day, now: () => ++id, newId: () => `${day}-${++id}`, emit: e => sent.push(e), ...more });
  return { errand: errand as Errand, sent };
}
const scene = (e: Errand): string => e.step.at === 'ask' ? e.step.scene.id : e.step.at;
const other = (id: string): string => id === BUY ? SELL : BUY;

describe('the errand', () => {
  it('goes from buyer to seller, or the other way round', () => {
    for (const [expected, ids] of [[BUY, ['market.buyer', 'market.seller']], [SELL, ['market.seller', 'market.buyer']]] as const) {
      const { errand } = start({ expected }), seen = [scene(errand)];
      errand.choose(expected); errand.next(); seen.push(scene(errand));
      errand.choose(other(expected)); expect(errand.step.at).toBe('right'); errand.next();
      expect([seen, errand.step.at]).toEqual([ids, 'done']);
    }
  });
  it('shows what a wrong word leads to, lets the player try again and grades only the first answer', () => {
    const { errand, sent } = start();
    errand.choose(SELL); errand.choose(BUY);
    expect(errand.step.at).toBe('wrong');
    errand.next(); errand.hint(); errand.choose(BUY); errand.choose(BUY);
    expect(errand.step.at).toBe('right');
    expect(sent.map(e => [e.type, e.word, e.selected, e.ok])).toEqual([['first', BUY, SELL, false], ['resolved', BUY, BUY, true]]);
    expect(sent[0]).toMatchObject({ skill: 'read', context: 'market.buyer', day: TODAY });
    expect(new Set(sent[0].offered)).toEqual(new Set([BUY, SELL]));
  });
  it('counts a hint as help, and so the second prompt, after the two words were explained', () => {
    const { errand, sent } = start();
    errand.hint(); errand.hint(); errand.choose(BUY); errand.next(); errand.choose(SELL);
    expect(sent.map(e => [e.type, e.assisted ?? false])).toEqual([['hint', false], ['first', true], ['first', true]]);
  });
  it('can be left at any moment, and then records nothing more', () => {
    const { errand, sent } = start();
    errand.skip(); errand.choose(BUY); errand.next(); errand.hint();
    expect([errand.step.at, sent]).toEqual(['skipped', []]);
  });
  it('asks later in another place, about another thing, for the word that was missed', () => {
    for (const [expected, id] of [[BUY, 'shop.milk'], [SELL, 'shop.books']] as const) {
      const { errand } = start({ part: 'transfer', expected });
      expect([scene(errand), errand.count.of]).toEqual([id, 1]);
    }
  });
  it('teaches the words that are new first', () => {
    const met = new Set(every); met.delete('hsk1_0159');
    const { errand, sent } = start({ met });
    expect(errand.step).toEqual({ at: 'teach', words: ['hsk1_0159'] });
    errand.next(); errand.choose(BUY);
    expect(sent[0].assisted).toBeUndefined();
    const all = start({ met: new Set() });
    all.errand.next(); all.errand.choose(BUY);
    expect(all.sent[0].assisted).toBe(true);
  });
  it('is not offered without its words, nor later to somebody who never met the pair', () => {
    const fewer = new Set(every); fewer.delete('hsk1_0159');
    expect(start({ known: fewer }).errand).toEqual({ unavailable: 'content' });
    expect(start({ expected: 'hsk1_0193', part: 'transfer' }).errand).toEqual({ unavailable: 'content' });
    expect(start({ part: 'transfer', met: new Set() }).errand).toEqual({ unavailable: 'pair_not_met' });
  });
  it('puts the two words in either place', () => {
    const places = new Set(Array.from({ length: 12 }, (_, seed) => { const s = start({ seed }).errand.step; return s.at === 'ask' ? s.options.indexOf(BUY) : -1; }));
    expect(places).toEqual(new Set([0, 1]));
  });
  it('what it records is what retires the pair: two later days, and no sooner', () => {
    const later = (day: number): Evidence[] => { const { errand, sent } = start({ part: 'transfer', day }); errand.choose(BUY); return sent; };
    const review = (list: Evidence[]): string => summarizeConfusions(list, CONTENT, TODAY + 9).confusions[0].review;
    expect(review([...an(), ...later(TODAY + 1)])).toBe('candidate');
    expect(review([...an(), ...later(TODAY + 1), ...later(TODAY + 4)])).toBe('retired');
  });
});
