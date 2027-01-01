// Checks the E05B sentences against the word lists: node tools/efficiency/e05b/check.mjs
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { runnerImport } from 'vite';

const here = path => fileURLToPath(new URL(path, import.meta.url));
const json = path => JSON.parse(readFileSync(path, 'utf8'));
const { module: checker } = await runnerImport(here('../../../src/efficiency/e05b/check.ts'), { configFile: false, logLevel: 'error' });

const lists = here('../../../assets/data/chinese/');
const words = readdirSync(lists).filter(f => /^words_hsk[1-4]_\d+\.json$/.test(f)).flatMap(f => json(lists + f));
const contexts = json(here('contexts.json'));
const problems = checker.check(contexts, words);
console.log(problems.length ? problems.join('\n') : `OK: ${contexts.length} sentences for ${new Set(contexts.map(c => c.wordId)).size} words`);
process.exit(problems.length ? 1 : 0);
