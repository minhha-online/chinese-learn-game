import { describe, expect, it } from 'vitest';
import { failedSpecs, history, plan, playsAll } from '../../tools/preview/plan.mjs';
import { SHARED } from '../../tools/preview/specs.mjs';

const PAGE = '| 11 | [Lost](../design/stage-11-plan.md) | [lost](../src/stages/lost.ts) | [fair](../src/world/fair.ts) | [lost](../data/stages/lost_lines.json) | [lost](../tests/integration/lost.spec.ts) | la |';
const run = (conclusion: string | null, sha: string, asked: string, ended: string, event = 'push') => ({ conclusion, head_sha: sha, created_at: asked, updated_at: ended, event });
/** A moment of 2027-01-02 in Vietnam. */
const at = (time: string): Date => new Date(`2027-01-02T${time}:00+07:00`);
const step = (name: string, conclusion: string) => ({ name, conclusion });

describe('when Test game plays everything', () => {
  it.each(['05:00', '07:00', '12:00', '22:59'])('is quick for a push at %s in Vietnam', time => {
    expect(playsAll('push', '', at(time))).toBe(false);
  });
  it.each(['23:00', '00:30', '04:59'])('is full for a push at %s in Vietnam', time => {
    expect(playsAll('push', '', at(time))).toBe(true);
  });
  it('is full for the nightly run, and by hand only when asked', () => {
    expect(playsAll('schedule', '', at('12:00'))).toBe(true);
    expect(playsAll('workflow_dispatch', 'all', at('12:00'))).toBe(true);
    expect(playsAll('workflow_dispatch', 'quick', at('23:30'))).toBe(false);
  });
});

describe('what a quick run of Test game plays', () => {
  it('compares with the last run that passed, past cut off and waiting ones', () => {
    const { base, failed } = history([run(null, 'c', '3', '3'), run('cancelled', 'b', '2', '2'), run('success', 'a', '1', '1')]);
    expect([base?.head_sha, failed.length]).toEqual(['a', 0]);
    expect(history([]).base).toBeNull();
  });
  it('knows the runs that failed since then, the nightly one too', () => {
    const night = run('failure', 'n', '3', '5', 'schedule');
    expect(history([run('success', 'a', '1', '2'), night, run('failure', 'old', '0', '0')]).failed).toEqual([night]);
    // It passed after the night, but was asked for before the night's failure was known.
    expect(history([run('success', 'a', '4', '6'), night]).failed).toEqual([night]);
    expect(history([run('success', 'a', '6', '7'), night]).failed).toEqual([]);
  });
  it('reads the failed tests from a log of GitHub', () => {
    const log = '2026-12-31T08:40:00.1Z   1) tests/integration/meadow.ts:124:67 › picnic: every mistake \n2026-12-31T08:40:00.2Z Failed test file: tests/integration/house.spec.ts\n';
    expect(failedSpecs({ steps: [step('Build', 'success'), step('Browser tests', 'failure')] }, log)).toEqual(['tests/integration/house.spec.ts']);
  });
  it('names no browser test when the build failed, and says so when it cannot tell', () => {
    expect(failedSpecs({ steps: [step('Build', 'failure'), step('Browser tests', 'skipped')] }, '')).toEqual([]);
    expect(failedSpecs({ steps: [step('Browser tests', 'failure')] }, 'no list')).toBeNull();
    expect(failedSpecs({ steps: [] }, '')).toBeNull();
  });
  it('plays the failed tests again, until they pass', () => {
    expect(plan(['STATUS.md'], PAGE, () => true, ['tests/integration/house.spec.ts'])).toEqual(['tests/integration/house.spec.ts']);
  });
  it('plays a stage\'s own tests and the story for its files', () => {
    expect(plan(['src/stages/lost.ts'], PAGE, () => true)).toContain('tests/integration/lost.spec.ts');
    expect(plan(['src/stages/lost.ts'], PAGE, () => true)).toContain('tests/integration/story.spec.ts');
  });
  it('adds the test that has the name of a part no stage claims', () => {
    expect(plan(['src/book/write.ts'], PAGE, f => !f.endsWith('/write.spec.ts'))).toEqual(['tests/integration/book.spec.ts', ...SHARED].sort());
  });
  it('plays the way every player goes and signing in when what every test depends on changed', () => {
    for (const file of ['package-lock.json', 'playwright.config.ts', 'vite.config.ts', 'tests/integration/meadow.ts'])
      expect(plan([file], PAGE, () => true)).toEqual([...SHARED, 'tests/integration/accounts.spec.ts'].sort());
  });
  it('plays no browser test for documents', () => {
    expect(plan(['STATUS.md', '.github/workflows/test-game.yml'], PAGE, () => true)).toEqual([]);
  });
});
