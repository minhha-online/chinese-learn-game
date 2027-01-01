// Checks the E03B examples against the word lists and the game's Hán Việt readings: node tools/efficiency/e03b/check.mjs
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { runnerImport } from 'vite';

const here = path => fileURLToPath(new URL(path, import.meta.url));
const json = path => JSON.parse(readFileSync(path, 'utf8'));
const { module: checker } = await runnerImport(here('../../../src/efficiency/e03b/check.ts'), { configFile: false, logLevel: 'error' });

const lists = here('../../../assets/data/chinese/');
const words = readdirSync(lists).filter(f => /^words_hsk[1-4]_\d+\.json$/.test(f)).flatMap(f => json(lists + f));
const examples = json(here('examples.json'));
const problems = checker.check(examples, words, json(here('../../../data/han_viet.json')));
console.log(problems.length ? problems.join('\n') : `OK: ${examples.length} examples`);
process.exit(problems.length ? 1 : 0);
