// Which browser tests Test game plays. A push plays those of what changed since the last run that passed;
// the nightly run, a run started by hand, a pull request and the first push after a failed run play them all.
// Prints `specs=...` for the workflow: nothing after it means all of them, `none` means no browser test.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { specsFor } from './specs.mjs';

/** Files that any test may depend on: how the game is built and tested, and what the tests share. */
const WIDE = /^(package(-lock)?\.json|index\.html|tsconfig\.json|[\w.]*config\.(ts|js|mjs)|tests\/integration\/(?!.*\.spec\.ts$).+)$/;

/** The commit a push is compared with, or null when it must play everything. runs: as GitHub lists them. */
export function baseOf(runs) {
  const last = runs.filter(r => r.event !== 'pull_request' && (r.conclusion === 'success' || r.conclusion === 'failure'))
    .sort((a, b) => b.updated_at.localeCompare(a.updated_at))[0];
  return last?.conclusion === 'success' ? last.head_sha : null;
}

/** null: play everything. Otherwise the test files, which may be none. exists: says whether a test file is there. */
export function plan(changed, page, exists) {
  if (changed.some(file => WIDE.test(file))) return null;
  const out = new Set(specsFor(changed, page));
  // A part of the game that no stage claims also plays the test that has its name, such as src/book/ and book.spec.ts.
  for (const file of changed) {
    const [, folder, name] = /^src\/(?:([\w-]+)\/)?(?:.*\/)?([\w-]+)\.\w+$/.exec(file) ?? [];
    for (const n of [folder, name]) if (n) out.add(`tests/integration/${n}.spec.ts`);
  }
  return [...out].filter(exists).sort();
}

function main() {
  const run = (cmd, args) => spawnSync(cmd, args, { encoding: 'utf8', maxBuffer: 1 << 28 });
  const all = why => { console.error(`All tests: ${why}`); console.log('specs='); };
  if (process.env.EVENT !== 'push') return all(`this is a ${process.env.EVENT} run.`);
  const api = run('gh', ['api', `repos/${process.env.GITHUB_REPOSITORY}/actions/workflows/test-game.yml/runs?branch=main&per_page=50`]);
  if (api.status !== 0) return all('GitHub did not list the earlier runs.');
  const base = baseOf(JSON.parse(api.stdout).workflow_runs);
  if (!base) return all('the last finished run did not pass.');
  const diff = run('git', ['diff', '--name-only', '--no-renames', base, 'HEAD']);
  if (diff.status !== 0) return all(`${base} could not be compared.`);
  const specs = plan(diff.stdout.split('\n').filter(Boolean), readFileSync('docs/stages.md', 'utf8'), existsSync);
  if (!specs) return all('a file that every test depends on changed.');
  console.error(`Since ${base}:\n  ${specs.join('\n  ') || 'no browser test'}`);
  console.log(`specs=${specs.join(' ') || 'none'}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
