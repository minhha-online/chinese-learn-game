// Checks the E02B puzzles against the stroke data and the word lists: node tools/efficiency/e02b/check.mjs
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { runnerImport } from 'vite';

const here = path => fileURLToPath(new URL(path, import.meta.url));
const json = path => JSON.parse(readFileSync(path, 'utf8'));
const { module: checker } = await runnerImport(here('../../../src/efficiency/e02b/check.ts'), { configFile: false, logLevel: 'error' });

const lists = here('../../../assets/data/chinese/');
const words = new Map(readdirSync(lists).filter(f => /^words_hsk\d_\d+\.json$/.test(f)).flatMap(f => json(lists + f)).map(w => [w.id, w.hanzi]));
const strokes = ch => { const file = here(`../../../node_modules/hanzi-writer-data/${ch}.json`); return existsSync(file) ? json(file).strokes.length : null; };
const puzzles = json(here('puzzles.json'));
const problems = checker.check(puzzles, strokes, words);
console.log(problems.length ? problems.join('\n') : `OK: ${puzzles.length} puzzles`);
process.exit(problems.length ? 1 : 0);
