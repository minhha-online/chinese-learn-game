// E06B (docs/learning-efficiency.md, E06): the matrix keeps its rules, and the checker notices when it does not.
import { describe, expect, it } from 'vitest';
import { check, type Row } from '../../../../src/efficiency/e06b/check';
import MATRIX from '../../../../tools/efficiency/e06b/matrix.json';

const rows = MATRIX as unknown as Row[];
const broken = (id: string, change: (r: Row) => void): string => {
  const copy = structuredClone(rows);
  change(copy.find(r => r.caseId === id)!);
  return check(copy).join('; ');
};

describe('the matrix', () => {
  it('passes the check', () => { expect(check(rows)).toEqual([]); });
  it('has nine situations in three modes and two languages', () => { expect(rows).toHaveLength(54); });
});

describe('the checker notices', () => {
  it('a shown answer', () => { expect(broken('reading-question-chinese-vi', r => { r.expected.showMeaning = true; })).toContain('shows an answer'); });
  it('automatic that changed', () => { expect(broken('familiar-auto-vi', r => { r.expected.showPinyin = true; })).toContain('not what the game does'); });
  it('help counted that nobody asked for', () => { expect(broken('familiar-chinese-vi', r => { r.expected.assisted = true; })).toContain('without being asked'); });
  it('a language that changes the answer', () => { expect(broken('long-text-chinese-en', r => { r.expected.showPinyin = true; })).toContain('English differs'); });
  it('a missing case', () => { expect(check(rows.filter(r => r.covers !== 'sound lost')).join('; ')).toContain('nothing for sound lost'); });
});
