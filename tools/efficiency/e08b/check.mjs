// Checks the E08B books against the word lists, the game's lines and recordings: node tools/efficiency/e08b/check.mjs
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { runnerImport } from 'vite';

const here = path => fileURLToPath(new URL(path, import.meta.url));
const json = path => JSON.parse(readFileSync(path, 'utf8'));
const { module: checker } = await runnerImport(here('../../../src/efficiency/e08b/check.ts'), { configFile: false, logLevel: 'error' });
const lists = here('../../../assets/data/chinese/');
const words = readdirSync(lists).filter(f => /^words_hsk[1-4]_\d+\.json$/.test(f)).flatMap(f => json(lists + f));
const books = json(here('books.json'));
const lines = { ...json(here('../../../data/stages/mountain_lines.json')), ...json(here('../../../data/stages/market_lines.json')) };
const voices = new Set(readdirSync(here('../../../assets/audio/voice/')).map(f => f.replace(/\.mp3$/, '')));
const art = Object.fromEntries(books.pages.filter(p => existsSync(here(p.art))).map(p => [p.art, readFileSync(here(p.art), 'utf8')]));
const problems = checker.check(books, { words, lines, voices, art });
console.log(problems.length ? problems.join('\n') : `OK: ${books.books.length} books, ${books.pages.length} pages`);
process.exit(problems.length ? 1 : 0);
