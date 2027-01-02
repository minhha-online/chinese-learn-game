// Which browser tests Test game plays (the person's choice, 2027-01-02): quick by day, everything by night.
// By day a push plays the tests of what changed since the last run that passed, and the tests that failed since then.
// From 11 PM to 5 AM in Vietnam, and in the nightly run, every test is played. A full run takes up to 100 minutes, so none starts after 5 AM: the day's pushes would wait for it after 7 AM.
// Prints `specs=...` for the workflow: nothing after it means all of them, `none` means no browser test. `parts=...` is the list of machines.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { SHARED, specsFor } from './specs.mjs';

/** Leaves room for a preview on an account with 20 concurrent runners. */
const MACHINES = 19;
const FULL_FROM = 23, FULL_UNTIL = 5, VIETNAM = 7;
/** Files that any test may depend on: how the game is built and tested, and what the tests share. */
const WIDE = /^(package(-lock)?\.json|index\.html|tsconfig\.json|[\w.]*config\.(ts|js|mjs)|tests\/integration\/(?!.*\.spec\.ts$).+)$/;
/** What a quick run plays for such a file: the way every player goes, and signing in, which has a build of its own. */
const WIDE_SPECS = [...SHARED, 'tests/integration/accounts.spec.ts'];
/** The steps of test-game.yml that come before the browser tests. Every run does them again, so their failure names no browser test. */
const BEFORE = ['Unit tests', 'Build'];

/** Whether this run plays everything. asked: what a run started by hand asked for. */
export function playsAll(event, asked, now) {
  if (event === 'schedule') return true;
  if (event === 'workflow_dispatch') return asked === 'all';
  const hour = (now.getUTCHours() + VIETNAM) % 24;
  return hour >= FULL_FROM || hour < FULL_UNTIL;
}

/** The last run that passed, or null, and the failed ones that finished after it was asked for. runs: as GitHub lists them. */
export function history(runs) {
  const own = runs.filter(r => r.event !== 'pull_request').sort((a, b) => b.updated_at.localeCompare(a.updated_at));
  const base = own.find(r => r.conclusion === 'success') ?? null;
  return { base, failed: base ? own.filter(r => r.conclusion !== 'success' && r.conclusion !== 'cancelled' && r.conclusion !== 'skipped' && r.conclusion && r.updated_at >= base.created_at) : [] };
}

/** The test files that failed in one job: from its steps and its log. null: it did not say which. */
export function failedSpecs(job, log) {
  const broken = (job.steps ?? []).filter(s => s.conclusion && s.conclusion !== 'success' && s.conclusion !== 'skipped').map(s => s.name);
  if (broken.length && broken.every(name => BEFORE.includes(name))) return [];
  // tests/integration/share.ts ends with these lines.
  const names = [...log.matchAll(/Failed test file: (tests\/integration\/[\w-]+\.spec\.ts)/g)].map(m => m[1]);
  return names.length ? [...new Set(names)].sort() : null;
}

/** The test files of a quick run, which may be none. exists: says whether a test file is there. */
export function plan(changed, page, exists, failed = []) {
  const out = new Set([...specsFor(changed, page), ...failed]);
  if (changed.some(file => WIDE.test(file))) for (const spec of WIDE_SPECS) out.add(spec);
  // A part of the game that no stage claims also plays the test that has its name, such as src/book/ and book.spec.ts.
  for (const file of changed) {
    const [, folder, name] = /^src\/(?:([\w-]+)\/)?(?:.*\/)?([\w-]+)\.\w+$/.exec(file) ?? [];
    for (const n of [folder, name]) if (n) out.add(`tests/integration/${n}.spec.ts`);
  }
  return [...out].filter(exists).sort();
}

function main() {
  const { EVENT, TESTS, GITHUB_REPOSITORY: repo } = process.env;
  const run = (cmd, args) => spawnSync(cmd, args, { encoding: 'utf8', maxBuffer: 1 << 28 });
  const api = path => { const r = run('gh', ['api', `repos/${repo}/actions/${path}`]); return r.status === 0 ? r.stdout : null; };
  const say = (specs, machines) => console.log(`specs=${specs}\nparts=${JSON.stringify(Array.from({ length: machines }, (_, i) => i + 1))}`);
  const all = why => { console.error(`All tests: ${why}`); say('', MACHINES); };
  if (playsAll(EVENT, TESTS, new Date())) return all(EVENT === 'push' || EVENT === 'pull_request' ? 'it is night in Vietnam.' : `this is a ${EVENT} run.`);
  const listed = api('workflows/test-game.yml/runs?branch=main&per_page=100');
  if (!listed) return all('GitHub did not list the earlier runs.');
  const { base, failed } = history(JSON.parse(listed).workflow_runs);
  if (!base) return all('no earlier run passed.');
  const again = new Set();
  for (const r of failed) {
    const jobs = api(`runs/${r.id}/jobs?per_page=100`);
    if (!jobs) return all(`GitHub did not say what failed in run ${r.id}.`);
    for (const job of JSON.parse(jobs).jobs.filter(j => !['success', 'skipped'].includes(j.conclusion))) {
      const specs = failedSpecs(job, api(`jobs/${job.id}/logs`) ?? '');
      if (!specs) return all(`${job.name} of run ${r.id} did not say which test failed.`);
      for (const spec of specs) again.add(spec);
    }
  }
  const diff = run('git', ['diff', '--name-only', '--no-renames', base.head_sha, 'HEAD']);
  if (diff.status !== 0) return all(`${base.head_sha} could not be compared.`);
  const specs = plan(diff.stdout.split('\n').filter(Boolean), readFileSync('docs/stages.md', 'utf8'), existsSync, [...again]);
  console.error(`Quick run. Since ${base.head_sha}:\n  ${specs.join('\n  ') || 'no browser test'}${again.size ? `\nFailed before, so played again:\n  ${[...again].join('\n  ')}` : ''}`);
  say(specs.join(' ') || 'none', specs.length ? MACHINES : 1);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
