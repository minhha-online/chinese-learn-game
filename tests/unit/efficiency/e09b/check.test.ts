// E09B (docs/learning-efficiency.md, E09): the rosters hold up, and the checker notices when one does not.
import { describe, expect, it } from 'vitest';
import { check, legal, type Kind, type Roster } from '../../../../src/efficiency/e09b/check';
import KINDS_ from '../../../../tools/efficiency/e09b/kinds.json';
import ROSTERS from '../../../../tools/efficiency/e09b/rosters.json';

const rosters = ROSTERS as unknown as Roster[], kinds = KINDS_ as unknown as Record<string, Kind>;
const broken = (id: string, change: (r: Roster) => void): string => {
  const copy = structuredClone(rosters);
  change(copy.find(r => r.caseId === id)!);
  return check(copy, kinds).join('; ');
};

describe('the rosters', () => {
  it('pass the check', () => { expect(check(rosters, kinds)).toEqual([]); });
  it('hold no listening without sound', () => {
    const r = rosters.find(x => x.caseId === 'no-sound')!;
    expect(legal(r, kinds).every(q => kinds[q.kind].skill !== 'listen')).toBe(true);
  });
});

describe('the checker notices', () => {
  it('a distractor not yet learned', () => { expect(broken('no-sound', r => { r.input.candidates[0].distractors[0] = '雨'; })).toContain('cannot stand beside'); });
  it('too few wrong choices', () => { expect(broken('no-sound', r => { r.input.candidates[0].distractors.length = 1; })).toContain('needs 2'); });
  it('more rounds than can be asked', () => { expect(broken('one-word', r => { r.expected.rounds = 3; })).toContain('from 2 questions'); });
  it('a skill that cannot be asked', () => { expect(broken('strong-read-weak-write', r => { r.input.capabilities.writing = false; })).toContain('cannot be asked'); });
  it('a missing situation', () => { expect(check(rosters.slice(1), kinds).join('; ')).toContain('no roster for first-visit'); });
});
