// The handover between stages, as plain rules: text in, answer out. No git and no network here, so handover.test.mjs can check them.

const cells = line => line.split(/(?<!\\)\|/).slice(1, -1).map(c => c.trim());
const section = (text, title) => { const at = text.indexOf(`\n## ${title}`); if (at < 0) throw new Error(`STATUS.md has no part "${title}"`); const end = text.indexOf('\n## ', at + 4); return text.slice(at, end < 0 ? undefined : end); };

/** Every stage in STATUS.md, lowest number first. */
export function readStages(status) {
  const going = section(status, 'Going on now').split('\n').filter(l => /^\| Stage \d/.test(l)).map(cells);
  return section(status, 'Stages').split('\n').filter(l => /^\| \d+,/.test(l)).map(l => {
    const [name, state] = cells(l), n = parseInt(name, 10), rows = going.filter(([w]) => parseInt(w.slice(6), 10) === n);
    const left = rows[0]?.[3] ?? '', branches = rows.map(r => /branch `([^`]+)`/i.exec(r[3])?.[1]).filter(Boolean);
    return { n, title: name.replace(/^\d+,\s*/, ''), state, who: rows[0]?.[2] ?? '', left, branch: branches[0] ?? null, claims: rows.length };
  }).sort((a, b) => a.n - b.n);
}

/** The newest finished run of Test game, and whether one is playing. A cancelled run says nothing. */
export function readRuns(runs) {
  const own = runs.filter(r => r.event === 'push').sort((a, b) => b.created_at.localeCompare(a.created_at));
  return { finished: own.find(r => r.status === 'completed' && !['cancelled', 'skipped'].includes(r.conclusion)) ?? null, playing: own.find(r => r.status !== 'completed') ?? null };
}

/**
 * Whose turn it is to connect, and whether they may.
 * onMain: the stages whose code is on main. tested: the stages in the commit that the newest finished Test game played. runs: null when GitHub gave no answer.
 */
export function turn({ stages, onMain, tested, runs }) {
  const next = stages.find(s => s.state !== 'on main' && !onMain.has(s.n)) ?? null;
  const before = next ? next.n - 1 : null, end = (open, why) => ({ next, before, open, why });
  if (!next) return end(false, 'Every stage is on main.');
  if (!runs) return end(null, 'GitHub did not say how Test game went. Try again.');
  if (!onMain.has(before) && stages.find(s => s.n === before)?.state !== 'on main') return end(false, `Stage ${before} is not on main yet.`);
  const { finished, playing } = runs;
  if (!finished) return end(false, 'Test game has not finished on main yet.');
  if (finished.conclusion !== 'success') return end(false, `The newest finished Test game on main did not pass (${finished.conclusion}). Fixing it comes first: ${finished.html_url}`);
  if (onMain.has(before) && !tested.has(before)) return end(false, `Stage ${before} is on main, and Test game has not finished with it yet${playing ? `: ${playing.html_url}` : '.'}`);
  return end(true, `Stage ${before} is on main and Test game passed there: ${finished.html_url}`);
}

/**
 * Names that two stages both use. The game keeps one of the two, so the other stage breaks. The later stage renames.
 * A part has files: path -> { blob, steps, lines }. common(a, b): the files that both branches got from the same place, as when one is built on top of the other.
 * Those files, and files that are the same to the letter, are one thing and not a clash. A name that an earlier stage has too is compared with that stage alone: both may have built on it.
 */
export function clashes(parts, common = () => new Set()) {
  const out = [], first = { steps: new Map(), lines: new Map(), files: new Map() }, keep = (kind, x, n) => { if (!first[kind].has(x)) first[kind].set(x, n); };
  for (const p of parts) for (const [path, f] of p.files) { keep('files', path, p.n); for (const x of f.steps) keep('steps', x, p.n); for (const x of f.lines) keep('lines', x, p.n); }
  parts.forEach((a, i) => { for (const b of parts.slice(i + 1)) {
    const one = common(a, b), own = (x, y) => [...x.files].filter(([path, f]) => !one.has(path) && y.files.get(path)?.blob !== f.blob);
    const A = own(a, b), B = own(b, a), names = (list, kind) => new Set(kind === 'files' ? list.map(([path]) => path) : list.flatMap(([, f]) => f[kind]));
    for (const kind of ['steps', 'lines', 'files']) { const has = names(B, kind), same = [...names(A, kind)].filter(x => has.has(x) && first[kind].get(x) === a.n).sort(); if (same.length) out.push({ first: a, second: b, kind, same }); }
  } });
  return out;
}

/**
 * The files that two commits had already where they parted: one is built on top of the other. git: runs git with these words and gives its text.
 * A branch that took in both main and an earlier stage parted from that stage in more than one place, and git names only one of them unless asked for all.
 */
export function commonFiles(git) {
  const trees = new Map(), list = text => text.split('\n').filter(Boolean);
  const tree = base => { if (!trees.has(base)) trees.set(base, list(git('ls-tree', '-r', '--name-only', base))); return trees.get(base); };
  return (a, b) => new Set(list(git('merge-base', '--all', a, b)).flatMap(tree));
}

/**
 * The names of the steps that a stage's code makes: ya_intro, or with its land, stage and chapter in front, l3s31a_intro.
 * A name counts where it opens a line. Steps that the game makes while it runs are not here: addSteps in src/play/play.ts checks those.
 */
export const stepsIn = code => [...code.matchAll(/^\s*(?:\{ )?((?:[a-z]{2}|l\d+s\d+[a-z])_\w+)\s*:/gm)].map(m => m[1]);

/** STATUS.md with one more claim, or an error that says why the stage is not free. */
export function claim(status, { n, who, branch, date }) {
  const stages = readStages(status), s = stages.find(x => x.n === n);
  if (!s) throw new Error(`STATUS.md has no Stage ${n}.`);
  if (s.state !== 'todo' || s.claims) throw new Error(`Stage ${n} is not free: ${s.state}${s.who ? `, ${s.who}` : ''}.`);
  const has = stages.find(x => x.branch === branch && x.state === 'doing'); if (has) throw new Error(`Branch ${branch} already builds Stage ${has.n}. Each stage needs its own branch.`);
  const lines = status.split('\n'), row = lines.findIndex(l => l.startsWith(`| ${n}, `)), old = cells(lines[row]);
  lines[row] = `| ${old[0]} | doing | ${old[2]} | See "Going on now" |`;
  const at = lines.indexOf('## Going on now'), end = lines.findIndex((l, i) => i > at && l.startsWith('## ')), last = lines.findLastIndex((l, i) => i > at && i < end && l.startsWith('|'));
  lines.splice(last + 1, 0, `| Stage ${n}, ${s.title} | doing | ${who}, ${date} | On branch \`${branch}\` ([plan](design/stage-${n}-plan.md)). Being built there; connects after Stage ${n - 1} |`);
  const news = lines.findIndex((l, i) => i > lines.indexOf('## Latest') && l.startsWith('- '));
  lines.splice(news, 0, `- ${date}, ${who}: claimed Stage ${n}.`);
  let stop = news; while (lines[stop]?.startsWith('- ')) stop++;
  if (stop - news > 10) lines.splice(news + 10, stop - news - 10);
  return lines.join('\n');
}

const LOCK = /\*\*Connecting now: (.+?), (\d{4}-\d\d-\d\d) (\d\d:\d\d) UTC\.\*\* ?/, HOURS = 3;
/** Who is connecting a stage at this time, or null. A mark older than three hours counts no more: that chat has stopped. */
export function connecting(left, now) { const m = LOCK.exec(left); return m && now - new Date(`${m[2]}T${m[3]}Z`) < HOURS * 3600e3 ? m[1] : null; }

/** STATUS.md with the mark that this AI connects the stage now, or an error that says why it may not. */
export function lock(status, { n, who, now }) {
  const s = readStages(status).find(x => x.n === n), other = s && connecting(s.left, now);
  if (!s || s.state !== 'doing' || !s.claims) throw new Error(`Stage ${n} is not claimed in "Going on now".`);
  if (other) throw new Error(`Stage ${n} is being connected already, by ${other}. Leave it to them.`);
  if (!/waiting its turn|connecting/i.test(s.left)) throw new Error(`Stage ${n} is still being built: its row does not say "Waiting its turn".`);
  const lines = status.split('\n'), row = lines.findIndex(l => l.startsWith(`| Stage ${n},`)), mark = `**Connecting now: ${who}, ${now.toISOString().slice(0, 16).replace('T', ' ')} UTC.** `;
  lines[row] = lines[row].replace(LOCK, '').replace(s.left.replace(LOCK, ''), t => mark + t);
  return lines.join('\n');
}

/**
 * The stages that connect together: first, whose turn it is, and those right after it, at most `most` in all.
 * A stage joins when its code is on its branch, its row says it waits its turn, nobody connects it already, and its branch was quiet for `idle` minutes. The first one that does not ends the batch.
 */
export function batch({ stages, built, dates, first, most, idle = 0, now }) {
  const out = [first];
  for (let n = first + 1; out.length < most; n++) {
    const s = stages.find(x => x.n === n), quiet = (now - Date.parse((dates.get(n) ?? '').replace(' UTC', 'Z').replace(' ', 'T'))) / 60e3;
    if (!s || s.state !== 'doing' || s.claims !== 1 || !s.branch || !built.has(n) || !/waiting its turn/i.test(s.left) || connecting(s.left, now) || (idle && !(quiet >= idle))) break;
    out.push(n);
  }
  return out;
}

const few = names => names.slice(0, 3).map(x => `\`${x}\``).join(', ') + (names.length > 3 ? ', …' : '');
const KIND = { steps: 'step name', lines: 'line name', files: 'new file' };
const count = c => `${c.same.length} ${KIND[c.kind]}${c.same.length > 1 ? 's' : ''}`;
const what = c => c.kind === 'files' ? 'merges the two when they are the same thing, and else renames its own' : 'renames';
export const clashText = c => c.first.n === 'main' ? `Stage ${c.second.n} uses ${count(c)} that main has already (${few(c.same)}). It ${what(c)}.` : `Stages ${c.first.n} and ${c.second.n} both use ${count(c)} (${few(c.same)}). Stage ${c.second.n} connects later, so it ${what(c)}.`;

/** The files that a merge cannot join by itself. pairs: [a, b, files], where a and b are stage numbers, or a is 'main'. One list for main, by stage, and one for the stages between themselves, by file. */
export function sharedFiles(pairs) {
  const main = new Map(), between = new Map();
  for (const [a, b, files] of pairs) { if (a === 'main') { if (files.length) main.set(b, files); } else for (const f of files) between.set(f, new Set([...between.get(f) ?? [], a, b])); }
  return { main, between: new Map([...between].sort(([a], [b]) => a.localeCompare(b)).map(([f, s]) => [f, [...s].sort((x, y) => x - y)])) };
}

/** What a claimed stage is doing now. */
export function doing(s, { onMain, tested, runs, built }) {
  if (onMain.has(s.n)) return !runs?.finished ? 'on main, not tested yet' : !tested.has(s.n) ? 'on main, being tested' : runs.finished.conclusion === 'success' ? 'on main and tested: its row in STATUS.md can say so' : 'on main, tests fail';
  const by = connecting(s.left, new Date()); if (by) return `connecting now, by ${by}`;
  if (/waiting its turn/i.test(s.left)) return 'built, waiting its turn';
  return built.has(s.n) ? 'being built, code is on its branch' : 'claimed, no code on its branch yet';
}

/** The board, as Markdown. */
export function board(o) {
  const { stages, turn: t, clash } = o, claimed = stages.filter(s => s.state === 'doing'), free = stages.filter(s => s.state === 'todo');
  const name = s => `Stage ${s.n}, ${s.title}`, out = [];
  out.push('## Whose turn', '');
  if (!t.next) out.push(t.why);
  else {
    const who = t.next.branch ? ` (branch \`${t.next.branch}\`)` : t.next.state === 'todo' ? ' (nobody has claimed it)' : '';
    out.push(`**${name(t.next)}**${who}: ${t.open ? '**it may connect now.**' : t.open === null ? '**not known.**' : '**not yet.**'} ${t.why}`);
  }
  out.push('', '## Claimed', '');
  if (claimed.length) { out.push('| Stage | Branch | Now | Last commit there |', '|---|---|---|---|'); for (const s of claimed) out.push(`| ${name(s)} | ${s.branch ? `\`${s.branch}\`` : 'not named'} | ${doing(s, o)} | ${o.dates.get(s.n) ?? 'branch not found'} |`); }
  else out.push('None.');
  out.push('', '## Clashing names to fix', '');
  const twice = claimed.filter(s => s.claims > 1).map(s => `Stage ${s.n} is claimed ${s.claims} times in "Going on now".`);
  const all = [...twice, ...clash.map(clashText)]; out.push(...(all.length ? all.map(x => `- ${x}`) : ['None.']));
  const { main, between } = o.shared, code = f => `\`${f}\``;
  out.push('', '## Shared files to merge', '', 'Each stage adds its own lines to these files in the same place. Whoever connects a stage merges `main` first and keeps both sides. A line stays here until that is done.', '');
  if (main.size) { out.push('| Stage | Does not merge with main by itself |', '|---|---|', ...[...main].map(([n, files]) => `| ${n} | ${files.map(code).join(', ')} |`)); } else out.push('Every branch merges with main by itself.');
  if (between.size) out.push('', 'Still to come, as the stages before connect:', '', '| File | Stages that change the same place |', '|---|---|', ...[...between].map(([f, list]) => `| ${code(f)} | ${list.join(', ')} |`));
  out.push('', '## Free', '', free.length ? `Next free: **${name(free[0])}**. ${free.length} stages are free in all.` : 'None.');
  return out.join('\n') + '\n';
}
