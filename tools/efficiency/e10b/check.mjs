// Adds up the E10B traces on a pretend clock: node tools/efficiency/e10b/check.mjs
// The figures are simulated: nothing here was timed on a device.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { runnerImport } from 'vite';

const here = path => fileURLToPath(new URL(path, import.meta.url));
const { module: trace } = await runnerImport(here('../../../src/efficiency/e10b/trace.ts'), { configFile: false, logLevel: 'error' });
const pairs = JSON.parse(readFileSync(here('traces.json'), 'utf8'));
for (const p of pairs) console.log(`${p.caseId}: study ${trace.time(p.normal).study} ms, simulated waiting saved ${trace.saved(p)} ms`);
const problems = trace.check(pairs);
console.log(problems.length ? problems.join('\n') : `OK: ${pairs.length} pairs`);
process.exit(problems.length ? 1 : 0);
