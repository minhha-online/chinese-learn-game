// Checks the E01B history cases against the shipped rules: node tools/efficiency/e01b/check.mjs
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { runnerImport } from 'vite';

const here = path => fileURLToPath(new URL(path, import.meta.url));
const json = path => JSON.parse(readFileSync(path, 'utf8'));
const { module: checker } = await runnerImport(here('../../../src/efficiency/e01b/check.ts'), { configFile: false, logLevel: 'error' });

const lists = here('../../../assets/data/chinese/');
const known = new Set(readdirSync(lists).filter(f => /^words_hsk\d_\d+\.json$/.test(f)).flatMap(f => json(lists + f)).map(w => w.id));
const cases = json(here('cases.json'));
const problems = checker.check(cases, known);
console.log(problems.length ? problems.join('\n') : `OK: ${cases.length} cases`);
process.exit(problems.length ? 1 : 0);
