// Checks the E09B rosters: node tools/efficiency/e09b/check.mjs
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { runnerImport } from 'vite';

const here = path => fileURLToPath(new URL(path, import.meta.url));
const json = path => JSON.parse(readFileSync(here(path), 'utf8'));
const { module: checker } = await runnerImport(here('../../../src/efficiency/e09b/check.ts'), { configFile: false, logLevel: 'error' });
const rosters = json('rosters.json');
const problems = checker.check(rosters, json('kinds.json'));
console.log(problems.length ? problems.join('\n') : `OK: ${rosters.length} rosters`);
process.exit(problems.length ? 1 : 0);
