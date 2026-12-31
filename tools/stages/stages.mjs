#!/usr/bin/env node
// Finds the files of each stage and checks that they stay easy to find and to change alone (docs/stage-migration-plan.md).
//   npm run index:stages                        writes the table in docs/stages.md, and a first record for a new stage
//   npm run check:stages                        fails on a missing file, a number used twice, an old table, a lost step, or an import between stages that may not be
//   node tools/stages/stages.mjs imports        which stage imports which
//   node tools/stages/stages.mjs compat         which open branches still use a helper from its old place (compat.json). An old place nobody uses can go
//   node tools/stages/stages.mjs baseline       writes tools/stages/baseline.json. Done once, before the first move: it is what "nothing was lost" means
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { readStages, stepsIn } from '../handover/rules.mjs';
import { badImports, guess, importsIn, lost, oldNames, stagesIn, table, withTable } from './rules.mjs';

const PAGE = 'docs/stages.md', LEGACY = 'tools/stages/legacy.json', BASE = 'tools/stages/baseline.json', COMPAT = 'tools/stages/compat.json';
const read = p => readFileSync(p, 'utf8').replaceAll('\r\n', '\n'), json = p => JSON.parse(read(p));
const under = (dir, end) => readdirSync(dir, { recursive: true }).map(f => `${dir}/${f.replaceAll('\\', '/')}`).filter(f => f.endsWith(end)).sort();
/** One record on each line, so that two branches that each add a stage are easy to merge. */
const rows = o => `{\n${Object.entries(o).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n')}\n}\n`;

function facts() {
  const code = new Map(under('src/stages', '.ts').map(p => [p, read(p)])), records = new Map(under('src/stages', '/stage.json').map(p => [p.slice(0, -11), json(p)]));
  const lines = new Map(under('data/stages', '_lines.json').map(p => [p, Object.keys(json(p))])), tests = under('tests/integration', '.spec.ts');
  const list = /^const CHAPTERS = (\[\[.*\]\]);$/m.exec(read('tests/integration/story.spec.ts')); if (!list) throw new Error('tests/integration/story.spec.ts has no list CHAPTERS on one line.');
  return { code, records, lines, tests, legacy: json(LEGACY), chapters: [...list[1].matchAll(/'(\w+)'/g)].map(m => m[1]), titles: new Map(readStages(read('STATUS.md')).map(s => [s.n, s.title])) };
}
function imports() {
  const tsc = join(dirname(createRequire(import.meta.url).resolve('typescript/package.json')), 'bin/tsc'), r = spawnSync(process.execPath, [tsc, '--noEmit', '--explainFiles'], { encoding: 'utf8', maxBuffer: 1 << 28 }), out = importsIn(r.stdout ?? '');
  if (!out.length) throw new Error(`TypeScript named no imports.\n${r.stderr}`); return out;
}
const drawn = (f, stages) => withTable(read(PAGE), table(stages, { ...f, steps: stepsIn }));
const between = edges => edges.filter(([a, b]) => a.startsWith('src/stages/') && b.startsWith('src/stages/'));

function index() {
  let f = facts(), s = stagesIn(f);
  if (s.unknown.length) {
    for (const [n, paths] of s.unknown) { f.legacy[n] = guess(paths, f); console.log(`Wrote a first record for Stage ${n} in ${LEGACY}. Check it: ${JSON.stringify(f.legacy[n])}`); }
    writeFileSync(LEGACY, rows(f.legacy)); f = facts(); s = stagesIn(f);
  }
  writeFileSync(PAGE, drawn(f, s.stages)); console.log(`${PAGE} lists ${s.stages.length} stages.`);
}

function check() {
  const f = facts(), { stages, errors } = stagesIn(f), edges = imports();
  for (const s of stages) for (const p of [...s.logic, ...s.world, ...s.lines, ...s.tests, s.plan]) if (!existsSync(p)) errors.push(`Stage ${s.n}: ${p} does not exist.`);
  for (const s of stages) for (const kind of ['world', 'lines', 'tests']) if (!s[kind].length) errors.push(`Stage ${s.n} has no ${kind} in its record.`);
  if (drawn(f, stages) !== read(PAGE)) errors.push(`${PAGE} is old. Run: npm run index:stages`);
  errors.push(...badImports(edges), ...lost(json(BASE), { ...f, steps: [...f.code.values()].flatMap(stepsIn) }));
  for (const e of errors) console.error(`ERROR: ${e}`);
  const inFolders = stages.filter(s => s.folder).length; console.log(`${stages.length} stages, ${inFolders} in their own folder, ${between(edges).length} imports between stage files.`);
  if (errors.length) process.exitCode = 1; else console.log('OK');
}

function baseline(ref) {
  const f = facts(), { stages } = stagesIn(f), git = (...a) => spawnSync('git', a, { encoding: 'utf8' }).stdout.trim();
  if (existsSync(BASE)) throw new Error(`${BASE} is there already. It says what was there before the first move, so it is not written again.`);
  const by = edges => { const o = {}; for (const [a, b] of edges) (o[a] ??= []).push(b); return o; };
  const o = { commit: git('rev-parse', 'HEAD'), tested: ref ?? '', chapters: f.chapters, steps: Object.fromEntries([...f.code].map(([p, t]) => [p, [...new Set(stepsIn(t))]]).filter(([, x]) => x.length)), lines: Object.fromEntries(f.lines), tests: f.tests, imports: by(between(imports())) };
  writeFileSync(BASE, `{\n${Object.entries(o).map(([k, v]) => `"${k}": ${Array.isArray(v) || typeof v === 'string' ? JSON.stringify(v) : rows(v).trimEnd()}`).join(',\n')}\n}\n`); console.log(`${BASE}: ${stages.length} stages.`);
}

/** Every old place that is kept for branches made before a helper moved, and who still needs it: main, and each branch whose stage is not on main. */
function compat() {
  const git = (...a) => { const r = spawnSync('git', a, { encoding: 'utf8', maxBuffer: 1 << 28 }); if (r.status > 1 || r.status === null) throw new Error(`git ${a[0]}: ${r.stderr}`); return r.stdout; };
  git('fetch', '-q', 'origin', '+refs/heads/*:refs/remotes/origin/*');
  const places = json(COMPAT), refs = ['origin/main', ...readStages(git('show', 'origin/main:STATUS.md')).filter(s => s.state === 'doing' && s.branch).map(s => `origin/${s.branch}`).filter(ref => spawnSync('git', ['rev-parse', '-q', '--verify', ref]).status === 0) /* a stage just claimed has no branch there yet */];
  for (const { from, names, now } of places) {
    const old = from.split('/').at(-1).replace(/\.ts$/, ''), users = new Map();
    for (const ref of refs) for (const line of git('grep', '-l', '-E', `/${old}(\\.ts)?['"]`, ref, '--', 'src').split('\n').filter(Boolean)) {
      const path = line.slice(ref.length + 1); if (ref !== 'origin/main' && spawnSync('git', ['cat-file', '-e', `origin/main:${path}`]).status === 0) continue; // main's own copy of it counts
      if (oldNames(git('show', `${ref}:${path}`), old, names).length) users.set(ref, [...users.get(ref) ?? [], path]);
    }
    console.log(`${from} -> ${now} (${names.join(', ')}): ${users.size ? `still used by ${[...users].map(([ref, files]) => `${ref.slice(7)} (${files.map(f => f.split('/').at(-1)).join(', ')})`).join(', ')}` : 'nobody uses the old place, so it can go'}`);
  }
}

const [what = 'check', arg] = process.argv.slice(2);
try {
  if (what === 'check') check(); else if (what === 'index') index(); else if (what === 'baseline') baseline(arg); else if (what === 'compat') compat();
  else if (what === 'imports') { const by = new Map(); for (const [a, b] of between(imports())) by.set(b, [...by.get(b) ?? [], a.slice(11)]); for (const [to, from] of [...by].sort((x, y) => y[1].length - x[1].length)) console.log(`${to.slice(11)} (${from.length}): ${from.join(', ')}`); }
  else throw new Error('Use: check, index, imports, compat, baseline');
} catch (e) { console.error(`ERROR: ${e.message}`); process.exitCode = 3; }
