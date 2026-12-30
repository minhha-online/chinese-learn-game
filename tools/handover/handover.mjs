#!/usr/bin/env node
// Whose turn it is, and which stage is free: the same answer for every AI in every account, read from GitHub (AGENTS.md, "Many stages at the same time").
//   node tools/handover/handover.mjs                    the board
//   node tools/handover/handover.mjs turn 23            may Stage 23 connect now? Ends with 0 for yes, 1 for not yet, 2 for not known
//   node tools/handover/handover.mjs wait 23            asks again every 5 minutes, for at most 100, and ends when it may
//   node tools/handover/handover.mjs claim next Claude  claims the first free stage (or a number) for the branch you are on, and pushes that to main
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { board, claim, clashText, clashes, readRuns, readStages, stepsIn, turn } from './rules.mjs';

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

/** What a branch adds to main: its step names, line names and files. */
function added(n, ref) {
  const files = list(git('diff', '--no-renames', '--name-only', '--diff-filter=A', `${MAIN}...${ref}`)), show = f => git('show', `${ref}:${f}`);
  return { n, steps: new Set(files.filter(f => /^src\/stages\/.*\.ts$/.test(f)).flatMap(f => stepsIn(show(f)))), lines: new Set(files.filter(f => /^data\/stages\/.*_lines\.json$/.test(f)).flatMap(f => Object.keys(JSON.parse(show(f))))), files: new Set(files) };
}
/** What main holds already, but for the files a branch would bring again. */
function held() {
  const files = list(git('ls-tree', '-r', '--name-only', MAIN)), show = f => git('show', `${MAIN}:${f}`);
  return { n: 'main', steps: new Set(files.filter(f => /^src\/stages\/.*\.ts$/.test(f)).flatMap(f => stepsIn(show(f)))), lines: new Set(files.filter(f => /^data\/stages\/.*_lines\.json$/.test(f)).flatMap(f => Object.keys(JSON.parse(show(f))))), files: new Set(files) };
}

async function look() {
  git('fetch', '-q', '--prune', 'origin', '+refs/heads/*:refs/remotes/origin/*');
  const stages = readStages(git('show', `${MAIN}:STATUS.md`)), onMain = new Set(stagesAt(MAIN).keys()), runs = await testRuns();
  const sha = runs?.finished?.head_sha, tested = new Set(sha && has(sha) ? stagesAt(sha).keys() : []);
  const built = new Set(), dates = new Map(), parts = [held()];
  for (const s of stages.filter(x => x.state === 'doing' && x.branch)) {
    const ref = `refs/remotes/origin/${s.branch}`; if (!has(ref)) continue;
    dates.set(s.n, git('log', '-1', '--format=%cd', '--date=format-local:%Y-%m-%d %H:%M UTC', ref).trim());
    if (stagesAt(ref).has(s.n)) built.add(s.n);
    if (!onMain.has(s.n)) parts.push(added(s.n, ref));
  }
  return { stages, onMain, runs, tested, built, dates, clash: clashes(parts), turn: turn({ stages, onMain, tested, runs }) };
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

/** Claims a stage on main. A push that is refused means somebody was faster, so it reads main again. */
function take(which, who, branch) {
  if (!who) throw new Error('Say who claims it: claim next Claude');
  if (!branch || ['main', 'HEAD'].includes(branch)) throw new Error('Make the branch for the stage first, or name it: claim next Claude --branch claude/stage-29');
  // The commit is made beside your own files, so nothing you are working on is touched.
  const env = { ...process.env, GIT_INDEX_FILE: join(mkdtempSync(join(tmpdir(), 'claim-')), 'index') };
  const make = (args, input) => execFileSync('git', args, { encoding: 'utf8', env, input }).trim();
  for (let i = 0; i < 5; i++) {
    git('fetch', '-q', 'origin', `+refs/heads/main:${MAIN}`);
    const old = git('show', `${MAIN}:STATUS.md`), n = which === 'next' ? readStages(old).find(s => s.state === 'todo')?.n : Number(which);
    if (!n) throw new Error(which === 'next' ? 'No stage is free.' : 'Name a stage by its number, or say next.');
    const blob = make(['hash-object', '-w', '--stdin'], claim(old, { n, who, branch, date: new Date().toISOString().slice(0, 10) }));
    make(['read-tree', MAIN]); make(['update-index', '--cacheinfo', `100644,${blob},STATUS.md`]);
    const commit = make(['commit-tree', make(['write-tree']), '-p', MAIN, '-m', `docs: claim Stage ${n} (design/stage-${n}-plan.md)`]);
    const push = spawnSync('git', ['push', '-q', 'origin', `${commit}:refs/heads/main`], { encoding: 'utf8' });
    if (push.status === 0) { console.log(`Stage ${n} is yours, on branch ${branch}. Read design/stage-${n}-plan.md, and pull main into your branch.`); return 0; }
    if (!/fetch first|non-fast-forward|cannot lock ref|failed to update ref/.test(push.stderr)) throw new Error(`The push failed:\n${push.stderr}`);
  }
  throw new Error('Others pushed to main five times in a row. Try again.');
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
  } else throw new Error('Use: board, turn <stage>, wait <stage>, claim <stage or next> <your name>');
} catch (e) { console.error(`ERROR: ${e.message}`); process.exitCode = 3; }
