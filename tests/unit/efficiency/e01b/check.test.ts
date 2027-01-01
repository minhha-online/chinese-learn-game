// E01B (docs/learning-efficiency.md, E01): the history cases hold to the shipped rules, and the checker notices when one does not.
import { describe, expect, it } from 'vitest';
import { check, type Case } from '../../../../src/efficiency/e01b/check';
import CASES from '../../../../tools/efficiency/e01b/cases.json';

const LISTS = import.meta.glob<{ id: string }[]>('../../../../assets/data/chinese/words_hsk*.json', { eager: true, import: 'default' });
const KNOWN = new Set(Object.values(LISTS).flat().map(w => w.id));
const cases = CASES as unknown as Case[];
const byId = (id: string): Case => structuredClone(cases.find(c => c.caseId === id)!);

describe('the history cases', () => {
  it('pass the check', () => { expect(check(cases, KNOWN)).toEqual([]); });

  it('cover what the brief lists', () => {
    const ids = cases.map(c => c.caseId);
    for (const id of ['strong-reading', 'weak-writing', 'other-reading', 'repeated-events', 'assisted-success', 'expired', 'two-misses', 'muted-listening', 'fresh-save']) expect(ids).toContain(id);
  });

  it('use both languages', () => { expect(new Set(cases.map(c => c.locale))).toEqual(new Set(['vi', 'en'])); });
});

describe('the checker notices', () => {
  const broken = (id: string, change: (c: Case) => void): string => {
    const c = byId(id);
    change(c);
    return check([...cases.filter(x => x.caseId !== id), c], KNOWN).join('; ');
  };

  it('a wrong support level', () => { expect(broken('weak-edge', c => { c.expected.support = 'usual'; })).toContain('the shipped rules say more'); });
  it('a kind of another skill among the eligible', () => { expect(broken('four-tries', c => { c.expected.eligible.push('T8'); })).toContain('the rules allow'); });
  it('a listening kind with the sound off', () => { expect(broken('muted-listening', c => { c.expected = { support: 'less', eligible: ['T9'], useDefault: false }; })).toContain('useDefault'); });
  it('a harder kind after two misses', () => { expect(broken('two-misses', c => { c.expected.eligible.push('T13'); })).toContain('the rules allow'); });
  it('a word that no list has', () => { expect(broken('fresh-save', c => { c.input.wordId = 'hsk1_9999'; })).toContain('no word'); });
  it('a caseId used twice', () => { expect(check([...cases, cases[0]], KNOWN).join()).toContain('used twice'); });
  it('one event id for two events', () => { expect(broken('four-tries', c => { c.input.evidence[1].eventId = c.input.evidence[0].eventId; })).toContain('two different events'); });
});
