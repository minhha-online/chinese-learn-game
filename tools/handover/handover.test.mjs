// node --test tools/handover/handover.test.mjs
import assert from 'node:assert/strict';
import { execFile, execFileSync } from 'node:child_process';
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, dirname, join, resolve } from 'node:path';
import { test } from 'node:test';
import { batch, board, claim, clashText, clashes, commonFiles, connecting, lock, readRuns, readStages, sharedFiles, stepsIn, turn } from './rules.mjs';

const TOOL = resolve('tools/handover/handover.mjs');
const STATUS = `# Status

## Going on now

| Work | Status | Who, since | What is left |
|---|---|---|---|
| Stage 11, Two | doing | Claude, 2026-12-30 | Built on branch \`claude/two\` ([plan](design/stage-11-plan.md)). Waiting its turn: connects after Stage 10 |
| Stage 12, Three | doing | Codex, 2026-12-30 | On branch \`codex/three\`. Being built there |

## Stages

| Stage | Status | Approved | What is left |
|---|---|---|---|
| 10, One | on main | - | |
| 11, Two | doing | - | See "Going on now" |
| 12, Three | doing | - | See "Going on now" |
| 13, Four | todo | - | [Plan](design/stage-13-plan.md) ready |
| 14, Five | todo | - | [Plan](design/stage-14-plan.md) ready |

## Latest

${Array.from({ length: 10 }, (_, i) => `- 2026-12-29, Claude: line ${i}.`).join('\n')}
`;
const RUN = { event: 'push', status: 'completed', conclusion: 'success', created_at: '2026-12-30T10:00:00Z', head_sha: 'a', html_url: 'url' };
const at = (runs, onMain = [10], tested = [10]) => turn({ stages: readStages(STATUS), onMain: new Set(onMain), tested: new Set(tested), runs: runs && readRuns(runs) });
const part = (n, steps, lines = [], path = `${n}.ts`, blob = `${n}`) => ({ n, files: new Map([[path, { blob, steps, lines }]]) });

test('reads each stage, its branch and its state', () => {
  const s = readStages(STATUS); assert.deepEqual(s.map(x => [x.n, x.state, x.branch]), [[10, 'on main', null], [11, 'doing', 'claude/two'], [12, 'doing', 'codex/three'], [13, 'todo', null], [14, 'todo', null]]);
});

test('the lowest stage that is not on main connects once the one before it passed', () => {
  const t = at([RUN]); assert.equal(t.next.n, 11); assert.equal(t.open, true);
});

test('nobody connects while the stage before is untested, failed or not known', () => {
  assert.equal(at([RUN], [10], []).open, false);
  assert.equal(at([{ ...RUN, conclusion: 'failure' }]).open, false);
  assert.equal(at([]).open, false);
  assert.equal(at(null).open, null);
});

test('once the code of a stage is on main the next one waits for its test, whatever STATUS.md says', () => {
  const t = at([RUN], [10, 11], [10]); assert.equal(t.next.n, 12); assert.equal(t.open, false);
  assert.equal(at([RUN], [10, 11], [10, 11]).open, true);
});

test('a newer failure counts, and a cancelled run does not', () => {
  const later = { ...RUN, created_at: '2026-12-30T11:00:00Z' };
  assert.equal(at([RUN, { ...later, conclusion: 'failure' }]).open, false);
  assert.equal(at([RUN, { ...later, conclusion: 'cancelled' }]).open, true);
  assert.equal(at([RUN, { ...later, event: 'pull_request', conclusion: 'failure' }]).open, true);
});

test('finds names that two stages share, and the later one renames', () => {
  const [c, ...more] = clashes([part('main', ['pc_intro']), part(11, ['ya_intro', 'ya_end'], ['cp_a']), part(12, ['ya_intro', 'za_end'], ['cp_b'])]);
  assert.deepEqual(more, []); assert.deepEqual([c.first.n, c.second.n, c.kind, c.same], [11, 12, 'steps', ['ya_intro']]); assert.match(clashText(c), /Stage 12 connects later, so it renames/);
  assert.match(clashText(clashes([part('main', [], ['x']), part(11, [], ['x'])])[0]), /main has already/);
});

test('a branch built on top of another, or the same file in both, is no clash', () => {
  const a = part(11, ['ya_intro'], ['cp_a'], 'x.ts', 'one'), b = part(12, ['ya_intro', 'za_end'], ['cp_a'], 'x.ts', 'two');
  assert.deepEqual(clashes([a, b]).map(c => c.kind), ['steps', 'lines', 'files']); assert.match(clashText(clashes([a, b])[2]), /1 new file \(`x\.ts`\)/);
  const c = part(13, ['ya_intro'], [], 'x.ts', 'three'), built = (x, y) => new Set(x.n === 11 ? ['x.ts'] : []); // 12 and 13 each built on 11, from two moments of it
  assert.deepEqual(clashes([a, b, c], built), []); assert.deepEqual(clashes([a, b, c]).map(k => [k.first.n, k.second.n, k.kind]), [[11, 12, 'steps'], [11, 12, 'lines'], [11, 12, 'files'], [11, 13, 'steps'], [11, 13, 'files']]);
  assert.deepEqual(clashes([a, b], () => new Set(['x.ts'])), []); assert.deepEqual(clashes([a, { ...a, n: 12 }]), []);
});

test('reads the step names out of the code', () => {
  assert.deepEqual(stepsIn("const A = {\n  ya_intro: day({ next: 'ya_end' }),\n  ya_end: day({}),\n};\n  who: 'x',"), ['ya_intro', 'ya_end']);
});

test('reads numbered step names, and no ordinary field', () => {
  const code = [
    "const ONE: Record<string, Step> = {", "  l3s31a_intro: wagon(halves(tell({", "    who: 'villager', next: 'l3s31a_teach1', watch: ROOM,", "    next: 'l3s31a_teach1',", "  }))),",
    "  l3s31a_teach1: wagon({ who: 'wukong', next: 'l3s31c_end' }),", "  l3s31c_end: wagon({ next: 'l3s32a_intro' }),", "  rv_s54a_intro: wagon({}),", "  l4s101b_end: wagon({}),", "};",
    "const TWO = {", "  { l3s31b_intro: wagon({}) },", "  who: 'x',", "  enter: () => {},", "  l3s31_line: 'a line of speech',", "  map_line: 'x',", "};",
  ].join('\n');
  assert.deepEqual(stepsIn(code), ['l3s31a_intro', 'l3s31a_teach1', 'l3s31c_end', 'rv_s54a_intro', 'l4s101b_end', 'l3s31b_intro']);
});

test('finds a numbered step name that two branches share, also from a chapter file in a folder', () => {
  const step = "const C = {\n  l3s32c_end: street({\n    who: 'wukong',\n  }),\n};\n";
  const [c, ...more] = clashes([part(32, stepsIn(step), [], 'src/stages/land3stage32.ts'), part(33, stepsIn(step), [], 'src/stages/033-room-zero/chapter-c.ts')]);
  assert.deepEqual(more, []); assert.deepEqual([c.first.n, c.second.n, c.kind, c.same], [32, 33, 'steps', ['l3s32c_end']]);
});

test('finds the first and last step of every chapter that the story test plays, each in one place', () => {
  const list = /^const CHAPTERS = (\[\[.*\]\]);$/m.exec(readFileSync('tests/integration/story.spec.ts', 'utf8')); assert.ok(list, 'story.spec.ts has its list of chapters');
  const known = [...list[1].matchAll(/'(\w+)'/g)].map(m => m[1]), places = new Map(); assert.ok(known.length >= 150, 'the whole list was read');
  for (const f of readdirSync('src/stages', { recursive: true }).filter(f => f.endsWith('.ts'))) for (const x of stepsIn(readFileSync(join('src/stages', f), 'utf8'))) places.set(x, [...places.get(x) ?? [], f]);
  assert.deepEqual(known.filter(x => !places.has(x)), [], 'missing: does stepsIn know this way of naming?');
  assert.deepEqual([...places].filter(([, files]) => files.length > 1), [], 'made in two places');
});

test('a claim changes the row, adds what is going on and keeps ten lines of news', () => {
  const after = claim(STATUS, { n: 13, who: 'Codex', branch: 'codex/four', date: '2026-12-31' }), s = readStages(after).find(x => x.n === 13);
  assert.deepEqual([s.state, s.who, s.branch, s.claims], ['doing', 'Codex, 2026-12-31', 'codex/four', 1]);
  const news = after.split('## Latest')[1].split('\n').filter(l => l.startsWith('- ')); assert.equal(news.length, 10); assert.equal(news[0], '- 2026-12-31, Codex: claimed Stage 13.');
  assert.equal(after.split('\n').length, STATUS.split('\n').length + 1);
});

test('a stage that is taken, or a branch that has a stage, cannot claim', () => {
  assert.throws(() => claim(STATUS, { n: 11, who: 'Codex', branch: 'x', date: '' }), /not free/);
  assert.throws(() => claim(STATUS, { n: 10, who: 'Codex', branch: 'x', date: '' }), /not free/);
  assert.throws(() => claim(STATUS, { n: 13, who: 'Claude', branch: 'claude/two', date: '' }), /already builds Stage 11/);
});

test('a branch that took in main and an earlier stage shares the files of both places where they parted', () => {
  const trees = { m1: 'old.ts\n', s27: 'old.ts\njourney.ts\n' };
  const git = (what, ...rest) => what === 'ls-tree' ? trees[rest.at(-1)] : rest.includes('--all') ? 'm1\ns27\n' : 'm1\n';
  assert.deepEqual([...commonFiles(git)('a', 'b')].sort(), ['journey.ts', 'old.ts']);
});

test('the board says whose turn it is, what clashes and what is free', () => {
  const stages = readStages(STATUS), o = { stages, onMain: new Set([10]), tested: new Set([10]), runs: readRuns([RUN]), built: new Set([11]), dates: new Map(), clash: [], shared: sharedFiles([['main', 11, ['a.ts']], ['main', 12, []], [11, 12, ['b.ts']]]) };
  const text = board({ ...o, turn: turn(o) }); assert.match(text, /\*\*Stage 11, Two\*\* .*may connect now/); assert.match(text, /\| 11 \| `a\.ts` \|/); assert.doesNotMatch(text, /\| 12 \| `/); assert.match(text, /\| `b\.ts` \| 11, 12 \|/); assert.match(text, /Next free: \*\*Stage 13, Four\*\*/);
});

test('only one AI connects a stage, until its mark is three hours old', () => {
  const now = new Date('2026-12-30T16:00:00Z'), later = h => new Date(+now + h * 3600e3), one = lock(STATUS, { n: 11, who: 'Claude', now }), left = t => readStages(t).find(s => s.n === 11).left;
  assert.equal(connecting(left(one), later(1)), 'Claude'); assert.match(left(one), /^\*\*Connecting now: Claude, 2026-12-30 16:00 UTC\.\*\* Built on branch/); assert.equal(readStages(one)[1].branch, 'claude/two');
  assert.throws(() => lock(one, { n: 11, who: 'Codex', now: later(2) }), /by Claude/);
  const two = lock(one, { n: 11, who: 'Codex', now: later(4) }); assert.equal(connecting(left(two), later(4)), 'Codex'); assert.equal(two.match(/Connecting now/g).length, 1);
});

test('a stage that is still being built, or that nobody claimed, cannot connect', () => {
  assert.throws(() => lock(STATUS, { n: 12, who: 'Claude', now: new Date() }), /still being built/); assert.throws(() => lock(STATUS, { n: 13, who: 'Claude', now: new Date() }), /not claimed/);
});

test('two chats that claim at the same moment get two different stages', async () => {
  const root = mkdtempSync(join(tmpdir(), 'handover-')), git = (dir, ...a) => execFileSync('git', ['-C', dir, '-c', 'user.name=t', '-c', 'user.email=t@t', ...a], { encoding: 'utf8' });
  git(root, 'init', '-q', '--bare', '-b', 'main', 'hub'); git(root, 'clone', '-q', 'hub', 'one'); const one = join(root, 'one'); git(one, 'checkout', '-q', '-B', 'main');
  writeFileSync(join(one, 'STATUS.md'), STATUS); git(one, 'add', '.'); git(one, 'commit', '-qm', 'first'); git(one, 'push', '-q', 'origin', 'main'); git(root, 'clone', '-q', 'hub', 'two');
  const env = { ...process.env, GIT_AUTHOR_NAME: 't', GIT_AUTHOR_EMAIL: 't@t', GIT_COMMITTER_NAME: 't', GIT_COMMITTER_EMAIL: 't@t' };
  const go = (dir, branch) => new Promise((yes, no) => execFile('node', [TOOL, 'claim', 'next', 'Claude', '--branch', branch], { cwd: join(root, dir), env }, (e, out, err) => e ? no(new Error(err)) : yes(out)));
  await Promise.all([go('one', 'claude/a'), go('two', 'claude/b')]);
  const s = readStages(git(join(root, 'hub'), 'show', 'main:STATUS.md')); assert.deepEqual(s.filter(x => x.n > 12).map(x => [x.state, x.claims]), [['doing', 1], ['doing', 1]]);
  assert.deepEqual(s.filter(x => x.n > 12).map(x => x.branch).sort(), ['claude/a', 'claude/b']); assert.equal(git(one, 'status', '--porcelain'), '');
});

test('the board sees a stage in one file and a stage in a folder, also after a move, and a name that both use', async () => {
  const root = mkdtempSync(join(tmpdir(), 'handover-')), hub = join(root, 'hub'), one = join(root, 'one'), bin = join(root, 'bin');
  const git = (...a) => execFileSync('git', ['-C', one, '-c', 'user.name=t', '-c', 'user.email=t@t', ...a], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  const put = (path, text) => { mkdirSync(dirname(join(one, path)), { recursive: true }); writeFileSync(join(one, path), text); }, commit = text => { git('add', '-A'); git('commit', '-qm', text); };
  const stage = (n, ...steps) => `// A stage (design/stage-${n}-plan.md).\n${steps.map(s => `const S = {\n  ${s}: hall({\n    who: 'x',\n  }),\n};\n`).join('')}`, chapter = step => `// Part of a stage.\n\n\n// It follows design/stage-99-plan.md.\nexport const C = {\n  ${step}: hall({}),\n};\n`;
  execFileSync('git', ['init', '-q', '--bare', '-b', 'main', hub]); execFileSync('git', ['clone', '-q', hub, one], { stdio: 'ignore' }); git('checkout', '-q', '-B', 'main');
  put('STATUS.md', STATUS); put('src/stages/one.ts', stage(10, 'l3s10a_intro')); commit('first'); git('push', '-q', 'origin', 'main');
  // Stage 12 is one file, made before Stage 10 moved. Stage 11 is a folder whose chapter has a name of Stage 12.
  git('checkout', '-q', '-b', 'codex/three'); put('src/stages/three.ts', stage(12, 'l3s12a_intro', 'l3s12a_end')); commit('three'); git('push', '-q', 'origin', 'codex/three');
  git('checkout', '-q', 'main'); mkdirSync(join(one, 'src/stages/010-one')); git('mv', 'src/stages/one.ts', 'src/stages/010-one/index.ts'); commit('move'); git('push', '-q', 'origin', 'main');
  git('checkout', '-q', '-b', 'claude/two'); put('src/stages/011-two/index.ts', stage(11, 'l3s11a_intro')); put('src/stages/011-two/chapter-a.ts', chapter('l3s12a_end')); commit('two'); git('push', '-q', 'origin', 'claude/two');
  const run = { ...RUN, head_sha: git('rev-parse', 'main').trim() }; mkdirSync(bin); writeFileSync(join(root, 'runs.json'), JSON.stringify({ workflow_runs: [run] }));
  writeFileSync(join(bin, 'gh'), `#!/bin/sh\ncat '${join(root, 'runs.json')}'\n`); chmodSync(join(bin, 'gh'), 0o755);
  const text = execFileSync('node', [TOOL], { cwd: one, encoding: 'utf8', env: { ...process.env, PATH: bin + delimiter + process.env.PATH } });
  assert.match(text, /\*\*Stage 11, Two\*\* .*it may connect now.*Stage 10 is on main/); assert.match(text, /\| Stage 11, Two \| `claude\/two` \| built, waiting its turn \|/); assert.match(text, /\| Stage 12, Three \| `codex\/three` \| being built, code is on its branch \|/);
  assert.match(text, /Stages 11 and 12 both use 1 step name \(`l3s12a_end`\)/); assert.doesNotMatch(text, /that main has already/);
});

test('a batch is the next stage and those waiting right after it, at most five, and stops at the first that is not ready', () => {
  const now = new Date('2026-12-30T16:00:00Z'), row = (n, left = 'Waiting its turn') => ({ n, state: 'doing', claims: 1, branch: `claude/${n}`, left });
  const stages = [11, 12, 13, 14, 15, 16, 17].map(n => row(n)), built = new Set(stages.map(s => s.n)), dates = new Map(stages.map(s => [s.n, '2026-12-30 10:00 UTC']));
  const run = over => batch({ stages, built, dates, first: 11, most: 5, idle: 60, now, ...over });
  assert.deepEqual(run(), [11, 12, 13, 14, 15]); assert.deepEqual(run({ most: 1 }), [11]);
  assert.deepEqual(run({ built: new Set([11, 12, 14]) }), [11, 12]);
  assert.deepEqual(run({ dates: new Map(dates).set(13, '2026-12-30 15:30 UTC') }), [11, 12]);
  assert.deepEqual(run({ stages: stages.map(s => s.n === 12 ? row(12, 'Being built') : s) }), [11]);
  assert.deepEqual(run({ stages: stages.map(s => s.n === 12 ? row(12, '**Connecting now: Codex, 2026-12-30 15:00 UTC.** Waiting its turn') : s) }), [11]);
});
