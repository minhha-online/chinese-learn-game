// Runs E05A's examples: node tools/efficiency/e05a/run.mjs
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { runnerImport } from 'vite';

const here = path => fileURLToPath(new URL(path, import.meta.url));
const { module: picker } = await runnerImport(here('../../../src/efficiency/e05a/pick.ts'), { configFile: false, logLevel: 'error' });
let failed = 0;
for (const c of JSON.parse(readFileSync(here('cases.json'), 'utf8'))) {
  const got = picker.pickContext({ ...c.input, seed: c.seed });
  const ok = Object.entries(c.expected).every(([k, v]) => got[k] === v);
  if (!ok) failed++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${c.caseId}: ${JSON.stringify(got)}`);
}
process.exit(failed ? 1 : 0);
