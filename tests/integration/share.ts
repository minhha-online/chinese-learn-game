// Shares the tests out over the machines of Test game (--shard=part/total).
// Playwright gives each machine one long run of neighbours, so the machine that gets the long tests keeps all the others waiting.
// Here neighbours, which take about the same time, go to different machines. A new test finds its place by itself.
import type { FullConfig, Reporter, Suite, TestCase, TestRun } from '@playwright/test/reporter';

/** The part, from 1 to `total`, that plays the test at `index` in the whole list.
 *  Every round of `total` tests starts one part later: tests often come in pairs (desktop, phone), and no part may get only one kind. */
export function partOf(index: number, total: number): number {
  return (index + Math.floor(index / total)) % total + 1;
}

/** The test file a test belongs to, such as house.spec.ts. Its path of titles: '', the project, the file, then its own. */
const fileOf = (test: TestCase): string => test.titlePath()[2];

/** Leaves each machine its own part, and ends with the files of the tests that failed. Without --shard it changes nothing. */
export default class Share implements Reporter {
  /** Called by Playwright with every test, before any is played. */
  async preprocess({ config, suite, testRun }: { config: FullConfig; suite: Suite; testRun: TestRun }): Promise<void> {
    const shard = config.shard;
    if (!shard) return;
    testRun.skipSharding();
    suite.allTests().forEach((test, i) => { if (partOf(i, shard.total) !== shard.current) testRun.exclude(test); });
  }

  private suite?: Suite;

  /** Called by Playwright before the first test. */
  onBegin(config: FullConfig, suite: Suite): void { if (config.shard) this.suite = suite; }

  /** For tools/preview/plan.mjs, which plays them again. Playwright's own list names meadow.ts for a test that meadow.ts makes, not the file it belongs to. */
  onEnd(): void {
    const failed = this.suite?.allTests().filter(test => test.outcome() === 'unexpected').map(fileOf) ?? [];
    for (const file of new Set(failed)) console.log(`\nFailed test file: tests/integration/${file}`);
  }

  /** The other reporter does the printing. */
  printsToStdio(): boolean { return false; }
}
