// Walks the E07B clue chains: node tools/efficiency/e07b/check.mjs
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { runnerImport } from 'vite';

const here = path => fileURLToPath(new URL(path, import.meta.url));
const json = path => JSON.parse(readFileSync(path, 'utf8'));
const { module: checker } = await runnerImport(here('../../../src/efficiency/e07b/check.ts'), { configFile: false, logLevel: 'error' });
const lists = here('../../../assets/data/chinese/');
const words = new Set(readdirSync(lists).filter(f => /^words_hsk[1-4]_\d+\.json$/.test(f)).flatMap(f => json(lists + f)).map(w => w.hanzi));
const { map, chains } = json(here('quests.json'));
const problems = checker.check(map, chains, words);
console.log(problems.length ? problems.join('\n') : `OK: ${chains.length} chains`);
process.exit(problems.length ? 1 : 0);
