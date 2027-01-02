import { describe, expect, it } from 'vitest';
import { baseOf, plan } from '../../tools/preview/plan.mjs';
import { SHARED } from '../../tools/preview/specs.mjs';

const PAGE = '| 11 | [Lost](../design/stage-11-plan.md) | [lost](../src/stages/lost.ts) | [fair](../src/world/fair.ts) | [lost](../data/stages/lost_lines.json) | [lost](../tests/integration/lost.spec.ts) | la |';
const run = (conclusion: string | null, sha: string, at: string, event = 'push') => ({ conclusion, head_sha: sha, updated_at: at, event });

describe('what Test game plays', () => {
  it('compares a push with the last run that passed, past cut off and waiting ones', () => {
    expect(baseOf([run(null, 'c', '3'), run('cancelled', 'b', '2'), run('success', 'a', '1')])).toBe('a');
    expect(baseOf([run('success', 'old', '1'), run('success', 'night', '2', 'schedule')])).toBe('night');
  });
  it('plays everything after a failed run, the nightly one too', () => {
    expect(baseOf([run('success', 'a', '1'), run('failure', 'a', '2', 'schedule')])).toBeNull();
    expect(baseOf([])).toBeNull();
  });
  it('plays a stage\'s own tests and the story for its files', () => {
    expect(plan(['src/stages/lost.ts'], PAGE, () => true)).toContain('tests/integration/lost.spec.ts');
    expect(plan(['src/stages/lost.ts'], PAGE, () => true)).toContain('tests/integration/story.spec.ts');
  });
  it('adds the test that has the name of a part no stage claims', () => {
    expect(plan(['src/book/write.ts'], PAGE, f => !f.endsWith('/write.spec.ts'))).toEqual(['tests/integration/book.spec.ts', ...SHARED].sort());
  });
  it('plays everything when what every test depends on changed', () => {
    for (const file of ['package-lock.json', 'playwright.config.ts', 'vite.config.ts', 'tests/integration/meadow.ts']) expect(plan([file], PAGE, () => true)).toBeNull();
  });
  it('plays no browser test for documents', () => {
    expect(plan(['STATUS.md', '.github/workflows/test-game.yml'], PAGE, () => true)).toEqual([]);
  });
});
