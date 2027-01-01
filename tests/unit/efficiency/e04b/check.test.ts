// E04B (docs/learning-efficiency.md, E04): the two Night Market talks hold up, and the checker notices when one does not.
import { describe, expect, it } from 'vitest';
import VOICED from '../../../../data/stages/market_lines.json';
import { check, paths, type Talk } from '../../../../src/efficiency/e04b/check';
import TALKS from '../../../../tools/efficiency/e04b/talks.json';

const LISTS = import.meta.glob<{ hanzi: string }[]>('../../../../assets/data/chinese/words_hsk[1-4]_*.json', { eager: true, import: 'default' });
const KNOWN = new Set(Object.values(LISTS).flat().map(w => w.hanzi));
const [meal, stall] = TALKS as unknown as Talk[];
const broken = (change: (t: Talk) => void): string => {
  const t = structuredClone(meal);
  change(t);
  return check(t, VOICED, KNOWN).join('; ');
};

describe('the talks', () => {
  it('pass the check', () => { expect([...check(meal, VOICED, KNOWN), ...check(stall, VOICED, KNOWN)]).toEqual([]); });
  it('buy a meal with eight coins two ways: a bun at seven, or an egg bargained to eight', () => {
    const done = paths(meal).filter(p => p.end === 'done');
    expect(done.map(p => p.coins)).toContain(1);
    expect(done.map(p => p.ids)).toContainEqual(['ask_egg', 'haggle', 'buy_egg']);
    expect(done.every(p => p.coins >= 0)).toBe(true);
  });
  it('use 多少钱？ and 太贵了！八块。 with their recordings', () => {
    expect(stall.lines.how_much).toMatchObject({ zh: '多少钱？', voice: 'how_much' });
    expect(meal.lines.haggle_8).toMatchObject({ zh: '太贵了！八块。', voice: 'haggle_8' });
  });
  it('turn the roles round in the second: the player is paid', () => {
    expect(stall.role).toBe('seller');
    expect(paths(stall).filter(p => p.end === 'done').map(p => p.coins).sort()).toContain(8);
  });
});

describe('the checker notices', () => {
  it('a loop with no way out', () => { expect(broken(t => { t.nodes.egg_eight.choices = [{ id: 'x', line: 'egg_how', to: 'egg_eight' }]; })).toContain('no way out'); });
  it('a node nobody comes to', () => { expect(broken(t => { t.nodes.lost = { line: 'thanks_bye', end: 'done', choices: [] }; })).toContain('cannot be reached'); });
  it('only one affordable price', () => { expect(broken(t => { for (const n of Object.values(t.nodes)) for (const c of n.choices) if (c.pays === 8) c.pays = 9; })).toContain('fewer than two'); });
  it('a recording that says something else', () => { expect(broken(t => { t.lines.buns_7.zh = '包子八块。'; })).toContain('does not say this'); });
  it('an unlabelled new line', () => { expect(broken(t => { delete t.lines.what_eat.new; })).toContain('not labelled new'); });
});
