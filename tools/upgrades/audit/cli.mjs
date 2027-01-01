// node tools/upgrades/audit/cli.mjs [--pilot | --all | --stage <name> | --fixture <dir>] [--build dist] [--out <dir>]
// Ends 0 with no failures, 1 with some, 2 when an input is missing. Writes only into --out.
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { MissingInput, audit, fromFixture, fromRepo, reviewSheet, summaryText } from './audit.mjs';

const root = resolve(fileURLToPath(new URL('../../..', import.meta.url)));
const args = process.argv.slice(2), value = flag => { const i = args.indexOf(flag); return i < 0 ? undefined : args[i + 1]; };
try {
  const fixture = value('--fixture'), scope = value('--stage') ?? (args.includes('--all') ? 'all' : 'pilot');
  if (fixture !== undefined || args.includes('--stage') || args.includes('--fixture')) if (!(fixture ?? value('--stage'))) throw new MissingInput('a name after --stage or --fixture');
  const input = fixture ? fromFixture(resolve(fixture)) : fromRepo(root, scope), build = value('--build');
  const report = audit(input, { build: build && resolve(build) }), name = fixture ? 'fixture' : scope;
  const summary = summaryText(name, report, build);
  const out = value('--out');
  if (out) {
    let version = 'unknown';
    try { version = execFileSync('git', ['rev-parse', '--short', 'HEAD'], { cwd: root }).toString().trim(); } catch { /* not a git copy */ }
    mkdirSync(out, { recursive: true });
    writeFileSync(join(out, 'summary.md'), summary);
    writeFileSync(join(out, 'manifest.json'), `${JSON.stringify({ scope: name, version, counts: report.counts, excluded: report.excluded, findings: report.findings, lessons: input.lessons.map(({ source, ...l }) => l), lines: report.manifest }, null, 1)}\n`);
    writeFileSync(join(out, 'review.csv'), reviewSheet(report, input.hanViet, version));
  }
  console.log(out ? summary.split('\n').slice(0, 5).join('\n') : summary);
  process.exitCode = report.counts.failed ? 1 : 0;
} catch (e) {
  if (!(e instanceof MissingInput)) throw e;
  console.error(e.message);
  process.exitCode = 2;
}
