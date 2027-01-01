// Checks the E04B talks against the market's recorded lines and the word lists, and lists every path:
// node tools/efficiency/e04b/check.mjs
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { runnerImport } from 'vite';

const here = path => fileURLToPath(new URL(path, import.meta.url));
const json = path => JSON.parse(readFileSync(path, 'utf8'));
const { module: checker } = await runnerImport(here('../../../src/efficiency/e04b/check.ts'), { configFile: false, logLevel: 'error' });

const lists = here('../../../assets/data/chinese/');
const known = new Set(readdirSync(lists).filter(f => /^words_hsk[1-4]_\d+\.json$/.test(f)).flatMap(f => json(lists + f)).map(w => w.hanzi));
const voiced = json(here('../../../data/stages/market_lines.json'));
const talks = json(here('talks.json'));
for (const t of talks) {
  console.log(`${t.id} (${t.role}, ${t.coins} coins)`);
  for (const p of checker.paths(t)) console.log(`  ${p.end} with ${p.coins}: ${p.ids.join(' > ')}`);
}
const problems = talks.flatMap(t => checker.check(t, voiced, known));
console.log(problems.length ? problems.join('\n') : `OK: ${talks.length} talks`);
process.exit(problems.length ? 1 : 0);
