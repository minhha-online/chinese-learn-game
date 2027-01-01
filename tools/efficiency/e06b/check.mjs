// Checks the E06B matrix against its own rules: node tools/efficiency/e06b/check.mjs
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { runnerImport } from 'vite';

const here = path => fileURLToPath(new URL(path, import.meta.url));
const { module: checker } = await runnerImport(here('../../../src/efficiency/e06b/check.ts'), { configFile: false, logLevel: 'error' });
const rows = JSON.parse(readFileSync(here('matrix.json'), 'utf8'));
const problems = checker.check(rows);
console.log(problems.length ? problems.join('\n') : `OK: ${rows.length} cases`);
process.exit(problems.length ? 1 : 0);
