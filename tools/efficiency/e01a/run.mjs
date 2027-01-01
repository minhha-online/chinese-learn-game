// Runs the E01A examples against the chooser and prints what it says: node tools/efficiency/e01a/run.mjs
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { runnerImport } from 'vite';

const here = path => fileURLToPath(new URL(path, import.meta.url));
const { module: chooser } = await runnerImport(here('../../../src/efficiency/e01a/choose.ts'), { configFile: false, logLevel: 'error' });
const { module: words } = await runnerImport(here('../../../src/efficiency/e01a/reasons.ts'), { configFile: false, logLevel: 'error' });

let wrong = 0;
for (const c of JSON.parse(readFileSync(here('cases.json'), 'utf8'))) {
  const got = chooser.chooseExercise({ ...c.input, seed: c.seed });
  const ok = Object.entries(c.expected).every(([key, value]) => got[key] === value);
  if (!ok) wrong++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${c.caseId.padEnd(20)} ${c.input.skill.padEnd(6)} host ${String(c.input.hostKind).padEnd(4)} -> ${String(got.kind).padEnd(4)} ${got.support.padEnd(7)} ${words.REASONS[got.reason][c.locale]}`);
}
process.exit(wrong ? 1 : 0);
