// E07B (docs/learning-efficiency.md, E07): the two chains can be walked, and the checker notices when one cannot.
import { describe, expect, it } from 'vitest';
import { check, offered, reach, type Chain, type Map_ } from '../../../../src/efficiency/e07b/check';
import QUESTS from '../../../../tools/efficiency/e07b/quests.json';

const LISTS = import.meta.glob<{ hanzi: string }[]>('../../../../assets/data/chinese/words_hsk[1-4]_*.json', { eager: true, import: 'default' });
const WORDS = new Set(Object.values(LISTS).flat().map(w => w.hanzi));
const map = QUESTS.map as unknown as Map_, chains = QUESTS.chains as unknown as Chain[];
const broken = (change: (c: Chain[], m: Map_) => void): string => {
  const c = structuredClone(chains), m = structuredClone(map);
  change(c, m);
  return check(m, c, WORDS).join('; ');
};

describe('the chains', () => {
  it('pass the check', () => { expect(check(map, chains, WORDS)).toEqual([]); });
  it('keep a locked path shut', () => {
    expect([...reach(map, [1])].sort()).toEqual(['bench', 'square', 'well']);
    expect(offered(map, chains[0], [1], ['水', '茶'])).toBe(false);
  });
  it('are offered again on a repeated visit, and not with a thing missing', () => {
    for (let i = 0; i < 2; i++) expect(offered(map, chains[1], [1, 3], ['坐', '树'])).toBe(true);
    expect(offered(map, chains[1], [1, 3], ['坐', '树'], ['bench'])).toBe(false);
  });
  it('can be left from each step: the way back is open wherever a clue leads', () => {
    for (const chain of chains) for (const c of chain.clues) expect(reach({ ...map, returnPoint: c.landmark }, [1, 3, 4]).has(map.returnPoint)).toBe(true);
  });
});

describe('the checker notices', () => {
  it('a clue that leads round', () => { expect(broken(c => { c[0].clues[1].next = 'well-1'; })).toContain('goes round'); });
  it('a clue nobody comes to', () => { expect(broken(c => { delete c[0].clues[0].next; })).toContain('never come to'); });
  it('a place with no way to it', () => { expect(broken((_, m) => { m.paths = m.paths.filter(p => p[1] !== 'old-tree'); })).toContain('cannot be done'); });
  it('a word nobody taught', () => { expect(broken(c => { c[0].clues[0].needsWords = ['茶']; })).toContain('not in the clue'); });
});
