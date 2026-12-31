#!/usr/bin/env node
// Whose turn it is, and which stage is free: the same answer for every AI in every account, read from GitHub (AGENTS.md, "Many stages at the same time").
//   node tools/handover/handover.mjs                    the board
//   node tools/handover/handover.mjs turn 23            may Stage 23 connect now? Ends with 0 for yes, 1 for not yet, 2 for not known
//   node tools/handover/handover.mjs wait 23            asks again every 5 minutes, for at most 100, and ends when it may
//   node tools/handover/handover.mjs connect 23 Claude  marks on main that you connect Stage 23 now, so that nobody else does (or "next" for the stage whose turn it is)
//                                                       --idle 60: not when its branch had a commit in the last 60 minutes, as its own chat is still there
//                                                       --batch 5: marks that stage and those waiting right after it, 5 in all at most, to connect in one push
//   node tools/handover/handover.mjs claim next Claude  claims the first free stage (or a number) for the branch you are on, and pushes that to main
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { batch, board, claim, clashText, clashes, commonFiles, lock, readRuns, readStages, sharedFiles, stepsIn, turn } from './rules.mjs';

const REPO = 'minhha-online/chinese-learn-game', MAIN = 'refs/remotes/origin/main';
process.env.TZ = 'UTC'; // for the times that git writes
const git = (...args) => execFileSync('git', args, { encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'pipe'] });
const has = ref => spawnSync('git', ['rev-parse', '-q', '--verify', `${ref}^{commit}`], { stdio: 'ignore' }).status === 0;
const list = text => text.split('\n').filter(Boolean);

/** The runs of Test game on main, or null when GitHub gives no answer. */
async function testRuns() {
  const path = `repos/${REPO}/actions/workflows/test-game.yml/runs?branch=main&per_page=30`;
  const gh = spawnSync('gh', ['api', path], { encoding: 'utf8', maxBuffer: 1 << 28 });
  try { if (gh.status === 0) return readRuns(JSON.parse(gh.stdout).workflow_runs); } catch { /* ask without gh */ }
  try { const r = await fetch(`https://api.github.com/${path}`, { headers: { accept: 'application/vnd.github+json' } }); return r.ok ? readRuns((await r.json()).workflow_runs) : null; } catch { return null; }
}

/** The stages from 9 on whose code is in a commit: each says its plan in the first lines of its file. */
function stagesAt(ref) {
  const r = spawnSync('git', ['grep', '-n', '-E', 'design/stage-[0-9]+-plan', ref, '--', 'src/stages'], { encoding: 'utf8', maxBuffer: 1 << 28 }), out = new Map();
  for (const l of list(r.stdout ?? '')) { const m = /^.+?:(src\/stages\/[^:]+):(\d+):.*?design\/stage-0*(\d+)-plan/.exec(l); if (m && +m[2] <= 3) out.set(+m[3], [...out.get(+m[3]) ?? [], m[1]]); }
  return out;
}

/** Files of a commit with the step names and line names in each. */
function part(n, ref, paths) {
  const blobs = new Map(list(git('ls-tree', '-r', ref)).map(l => { const [head, path] = l.split('\t'); return [path, head.split(' ')[2]]; })), show = f => git('show', `${ref}:${f}`);
  return { n, ref, files: new Map((paths ?? [...blobs.keys()]).map(f => [f, { blob: blobs.get(f), steps: /^src\/stages\/.*\.ts$/.test(f) ? stepsIn(show(f)) : [], lines: /^data\/stages\/.*_lines\.json$/.test(f) ? Object.keys(JSON.parse(show(f))) : [] }])) };
}
/** What a branch adds to main. */
const added = (n, ref) => part(n, ref, list(git('diff', '--no-renames', '--name-only', '--diff-filter=A', `${MAIN}...${ref}`)));
const common = (a, b) => shared(a.ref, b.ref), shared = commonFiles(git);

/** The files that git cannot merge by itself between two commits (git 2.38 or newer). */
function unmerged(a, b) {
  const r = spawnSync('git', ['merge-tree', '--write-tree', '--name-only', '--no-messages', a, b], { encoding: 'utf8', maxBuffer: 1 << 28 });
  if (r.status > 1 || r.status === null) throw new Error(`git merge-tree failed: ${r.stderr}`);
  return r.status ? list(r.stdout).slice(1) : [];
}

async function look() {
  git('fetch', '-q', '--prune', 'origin', '+refs/heads/*:refs/remotes/origin/*');
  const stages = readStages(git('show', `${MAIN}:STATUS.md`)), onMain = new Set(stagesAt(MAIN).keys()), runs = await testRuns();
  const sha = runs?.finished?.head_sha, tested = new Set(sha && has(sha) ? stagesAt(sha).keys() : []);
  const built = new Set(), dates = new Map(), parts = [part('main', MAIN)];
  for (const s of stages.filter(x => x.state === 'doing' && x.branch)) {
    const ref = `refs/remotes/origin/${s.branch}`; if (!has(ref)) continue;
    dates.set(s.n, git('log', '-1', '--format=%cd', '--date=format-local:%Y-%m-%d %H:%M UTC', ref).trim());
    if (stagesAt(ref).has(s.n)) built.add(s.n);
    if (!onMain.has(s.n)) parts.push(added(s.n, ref));
  }
  const refs = parts.filter(p => p.n === 'main' || built.has(p.n)).map(p => [p.n, p.ref]), pairs = refs.flatMap(([a, x], i) => refs.slice(i + 1).map(([b, y]) => [a, b, unmerged(x, y)]));
  return { shared: sharedFiles(pairs), stages, onMain, runs, tested, built, dates, clash: clashes(parts, common), turn: turn({ stages, onMain, tested, runs }) };
}

/** May this stage connect? Prints the answer. */
function answer(o, n) {
  const t = o.turn, s = o.stages.find(x => x.n === n); if (!s) throw new Error(`STATUS.md has no Stage ${n}.`);
  const mine = o.clash.filter(c => c.second.n === n), other = o.clash.filter(c => c.first.n === n);
  for (const c of other) console.log(`Note: ${clashText(c)}`);
  if (o.onMain.has(n) || s.state === 'on main') { console.log(`Stage ${n} is on main already.`); return 1; }
  if (t.next.n !== n) { console.log(`Not yet: Stage ${t.next.n} connects first. ${t.why}`); for (const c of mine) console.log(`Fix while you wait: ${clashText(c)}`); return 1; }
  if (mine.length) { for (const c of mine) console.log(`Not yet: ${clashText(c)}`); return 1; }
  console.log(`${t.open ? 'Yes, connect now.' : t.open === null ? 'Not known.' : 'Not yet:'} ${t.why}`); return t.open ? 0 : t.open === null ? 2 : 1;
}

/** Changes STATUS.md on main. A push that is refused means somebody was faster, so it reads main again. edit: gives the new text and the message, or throws. */
function write(edit) {
  // The commit is made beside your own files, so nothing you are working on is touched.
  const env = { ...process.env, GIT_INDEX_FILE: join(mkdtempSync(join(tmpdir(), 'claim-')), 'index') };
  const make = (args, input) => execFileSync('git', args, { encoding: 'utf8', env, input }).trim();
  for (let i = 0; i < 5; i++) {
    git('fetch', '-q', 'origin', `+refs/heads/main:${MAIN}`);
    const { text, message, done } = edit(git('show', `${MAIN}:STATUS.md`)), blob = make(['hash-object', '-w', '--stdin'], text);
    make(['read-tree', MAIN]); make(['update-index', '--cacheinfo', `100644,${blob},STATUS.md`]);
    const commit = make(['commit-tree', make(['write-tree']), '-p', MAIN, '-m', message]);
    const push = spawnSync('git', ['push', '-q', 'origin', `${commit}:refs/heads/main`], { encoding: 'utf8' });
    if (push.status === 0) { console.log(done); return 0; }
    if (!/fetch first|non-fast-forward|cannot lock ref|failed to update ref/.test(push.stderr)) throw new Error(`The push failed:\n${push.stderr}`);
  }
  throw new Error('Others pushed to main five times in a row. Try again.');
}

/** Claims a stage. */
function take(which, who, branch) {
  if (!who) throw new Error('Say who claims it: claim next Claude');
  if (!branch || ['main', 'HEAD'].includes(branch)) throw new Error('Make the branch for the stage first, or name it: claim next Claude --branch claude/stage-29');
  return write(old => {
    const n = which === 'next' ? readStages(old).find(s => s.state === 'todo')?.n : Number(which);
    if (!n) throw new Error(which === 'next' ? 'No stage is free.' : 'Name a stage by its number, or say next.');
    return { text: claim(old, { n, who, branch, date: new Date().toISOString().slice(0, 10) }), message: `docs: claim Stage ${n} (design/stage-${n}-plan.md)`, done: `Stage ${n} is yours, on branch ${branch}. Read design/stage-${n}-plan.md, and pull main into your branch.` };
  });
}

/** Marks that a stage is being connected, once it may. */
function begin(o, which, who, idle, most = 1) {
  if (!who) throw new Error('Say who connects it: connect 23 Claude');
  if (!(Number.isInteger(most) && most >= 1 && most <= 5)) throw new Error('--batch takes a number from 1 to 5.');
  const t = o.turn, n = which === 'next' ? t.next?.n : Number(which);
  if (!t.next || t.next.n !== n || !t.open) { console.log(`Not yet: ${t.next && t.next.n !== n ? `Stage ${t.next.n} connects first. ` : ''}${t.why}`); return t.open === null ? 2 : 1; }
  const quiet = (Date.now() - Date.parse((o.dates.get(n) ?? '').replace(' UTC', 'Z').replace(' ', 'T'))) / 60e3;
  if (idle && !(quiet >= idle)) { console.log(`Not yet: the branch of Stage ${n} ${o.dates.has(n) ? `had a commit ${Math.round(quiet)} minutes ago, so its own chat may still be there` : 'was not found'}.`); return 1; }
  const now = new Date(), all = batch({ stages: o.stages, built: o.built, dates: o.dates, first: n, most, idle, now }), from = m => `Stage ${m}, from branch ${o.stages.find(s => s.n === m).branch}`;
  const name = all.length > 1 ? `Stages ${n} to ${all.at(-1)}` : `Stage ${n}`;
  const code = write(old => ({ text: all.reduce((text, m) => lock(text, { n: m, who, now }), old), message: `docs: connecting ${name} now (design/stage-${n}-plan.md)`, done: `Connect ${name} now: ${all.map(from).join('; then ')}. ${t.why}` }));
  for (const c of o.clash.filter(c => all.includes(c.second.n))) console.log(`Do this first: ${clashText(c)}`);
  for (const m of all) { const files = o.shared.main.get(m); if (files) console.log(`Stage ${m}: merge main into it, and keep both sides in: ${files.join(', ')}`); }
  return code;
}

const [what = 'board', ...rest] = process.argv.slice(2);
try {
  if (what === 'board') process.stdout.write(board(await look()));
  else if (what === 'turn') process.exitCode = answer(await look(), Number(rest[0]));
  else if (what === 'wait') {
    for (let i = 0; ; i++) { let code = 2; try { code = answer(await look(), Number(rest[0])); } catch (e) { console.log(`Not known: ${e.message}`); } if (!code || i === 20) { process.exitCode = code; break; } await new Promise(r => setTimeout(r, 300_000)); }
  } else if (what === 'claim') {
    const at = rest.indexOf('--branch'), branch = at < 0 ? git('rev-parse', '--abbrev-ref', 'HEAD').trim() : rest[at + 1]; if (at >= 0) rest.splice(at, 2);
    process.exitCode = take(rest[0], rest.slice(1).join(' '), branch);
  } else if (what === 'connect') {
    const at = rest.indexOf('--idle'), idle = at < 0 ? 0 : Number(rest[at + 1]); if (at >= 0) rest.splice(at, 2);
    const b = rest.indexOf('--batch'), most = b < 0 ? 1 : Number(rest[b + 1]); if (b >= 0) rest.splice(b, 2);
    process.exitCode = begin(await look(), rest[0], rest.slice(1).join(' '), idle, most);
  } else throw new Error('Use: board, turn <stage>, wait <stage>, connect <stage or next> <your name> [--batch 5], claim <stage or next> <your name>');
} catch (e) { console.error(`ERROR: ${e.message}`); process.exitCode = 3; }
