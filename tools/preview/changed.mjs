#!/usr/bin/env node
// Runs only the browser tests of what changed since main: npm run test:changed (add --list to see them without running).
// Test game on GitHub picks the same way (plan.mjs) and runs them all every night; only a passing push lets the official game go out.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { specsFor } from './specs.mjs';

const git = (...args) => {
  const r = spawnSync('git', args, { encoding: 'utf8' });
  if (r.status !== 0) { console.error(r.stderr); process.exit(1); }
  return r.stdout.split('\n').filter(Boolean);
};
const base = git('merge-base', 'origin/main', 'HEAD')[0];
const changed = [...git('diff', '--name-only', base), ...git('ls-files', '--others', '--exclude-standard')];
const specs = specsFor(changed, readFileSync('docs/stages.md', 'utf8')).filter(existsSync);
if (!specs.length) { console.log('No game files changed since main, so no browser tests to run.'); process.exit(0); }
console.log(`Browser tests for this change:\n  ${specs.join('\n  ')}`);
if (!process.argv.includes('--list')) {
  const run = cmd => { const r = spawnSync(cmd, { shell: true, stdio: 'inherit' }); if (r.status !== 0) process.exit(r.status ?? 1); };
  // The account checks play their own build.
  run(specs.some(s => s.endsWith('/accounts.spec.ts')) ? 'npm run build && npm run build:accounts' : 'npm run build');
  run(`npx playwright test --trace off ${specs.join(' ')}`);
}
