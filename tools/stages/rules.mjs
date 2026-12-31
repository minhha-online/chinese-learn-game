// What the code says about its stages, as plain rules: facts in, answer out. No files, git or network here, so stages.test.mjs can check them.
// They report and fail on what is broken. They never say whether a stage is good or done: STATUS.md does.

/** The number in a stage's plan reference, when it stands in the first three lines, as the handover reads it too. */
export const planOf = code => { const m = /design\/stage-0*(\d+)-plan/.exec(code.split('\n', 3).join('\n')); return m ? +m[1] : null; };
/** A stage's own folder: src/stages/031-north-on-the-back/... gives { n: 31, folder, rest }. */
export const folderOf = path => { const m = /^(src\/stages\/(\d{3})-[a-z0-9]+(?:-[a-z0-9]+)*)\/(.+)$/.exec(path); return m ? { n: +m[2], folder: m[1], rest: m[3] } : null; };

const natural = (a, b) => a.localeCompare(b, 'en', { numeric: true });

/**
 * Every stage in the code, lowest number first, and what is wrong with how they are laid out.
 * code: path -> text of every .ts file in src/stages. legacy: number -> record, for stages that are still flat files. records: folder -> record, from its stage.json.
 * A record: { logic?, world?, lines?, tests?, plan? }, each a list of paths, and plan one path.
 */
export function stagesIn({ code, legacy, records }) {
  const errors = [], out = new Map(), entries = new Map(), folders = new Map();
  const find = (n, path) => entries.set(n, [...entries.get(n) ?? [], path]);
  for (const [path, text] of code) {
    const at = folderOf(path), n = planOf(text);
    if (!at) {
      if (path.split('/').length > 3) errors.push(`${path} is in a folder that is not named like 031-north-on-the-back.`);
      else if (n !== null) find(n, path);
      continue;
    }
    if (folders.has(at.n) && folders.get(at.n) !== at.folder) errors.push(`Stage ${at.n} has two folders: ${folders.get(at.n)} and ${at.folder}.`);
    folders.set(at.n, at.folder);
    if (at.rest === 'index.ts') { if (n !== at.n) errors.push(`${path} must name design/stage-${at.n}-plan.md in its first three lines; it names ${n === null ? 'none' : `Stage ${n}`}.`); }
    else if (n !== null) errors.push(`${path} names a plan in its first three lines. Only index.ts does that.`);
  }
  for (const [n, folder] of folders) {
    if (!code.has(`${folder}/index.ts`)) errors.push(`${folder} has no index.ts.`);
    if (legacy[n]) errors.push(`Stage ${n} has its own folder, so take it out of tools/stages/legacy.json.`);
    for (const path of entries.get(n) ?? []) errors.push(`Stage ${n} is in ${folder} and also in ${path}.`);
    const r = records.get(folder); if (!r) errors.push(`${folder} has no stage.json.`);
    const own = [...code.keys()].filter(p => p.startsWith(`${folder}/`)).sort((a, b) => Number(b.endsWith('/index.ts')) - Number(a.endsWith('/index.ts')) || natural(a, b)), world = own.filter(p => p === `${folder}/world.ts`);
    out.set(n, { n, folder, logic: [`${folder}/index.ts`], world: [...world, ...r?.world ?? []], lines: r?.lines ?? [], tests: r?.tests ?? [], plan: r?.plan ?? `design/stage-${n}-plan.md`, code: own });
  }
  for (const [key, r] of Object.entries(legacy)) {
    const n = +key; if (folders.has(n)) continue;
    const logic = r.logic ?? entries.get(n) ?? [];
    if (!logic.length) { errors.push(`tools/stages/legacy.json has Stage ${n}, and no file in src/stages names its plan.`); continue; }
    for (const path of entries.get(n) ?? []) if (!logic.includes(path)) errors.push(`${path} names the plan of Stage ${n}, and its record does not have that file.`);
    out.set(n, { n, folder: null, logic, world: r.world ?? [], lines: r.lines ?? [], tests: r.tests ?? [], plan: r.plan ?? `design/stage-${n}-plan.md`, code: logic });
  }
  const unknown = [...entries].filter(([n]) => !out.has(n)).sort(([a], [b]) => a - b);
  for (const [n, paths] of unknown) errors.push(`Stage ${n} (${paths.join(', ')}) has no record. Run: npm run index:stages`);
  return { stages: [...out.values()].sort((a, b) => a.n - b.n), errors, unknown };
}

/** A first record for a stage in flat files, from its own code: the scenery it imports, the speech it uses and the test with its name. */
export function guess(paths, { code, lines, tests }) {
  const text = paths.map(p => code.get(p)).join('\n'), said = new Set([...text.matchAll(/['"`]([a-z]\w*)['"`]/g)].map(m => m[1])), shared = ['scene', 'scenes', 'models', 'picnic'];
  const world = [...new Set([...text.matchAll(/from '\.\.\/world\/(\w+)'/g)].map(m => m[1]))], own = world.filter(w => !shared.includes(w) && paths.some(p => p.includes(w))), other = world.filter(w => !shared.includes(w));
  const best = [...lines].map(([path, keys]) => [path, keys.filter(k => said.has(k)).length]).sort((a, b) => b[1] - a[1])[0];
  return {
    world: (own.length ? own : other.length ? other.slice(-1) : ['picnic']).map(w => `src/world/${w}.ts`),
    lines: best?.[1] ? [best[0]] : [],
    tests: paths.map(p => `tests/integration/${p.split('/').at(-1).replace(/\.ts$/, '')}.spec.ts`).filter(t => tests.includes(t)),
  };
}

/** The table of docs/stages.md. titles: number -> title. steps: gives the step names in a stage's file. */
export function table(stages, { titles, code, steps }) {
  const link = p => `[${p.endsWith('/index.ts') ? p.split('/').at(-2) : p.split('/').at(-1).replace(/(_lines\.json|\.spec\.ts|\.ts)$/, '')}](../${p})`, cell = list => list.map(link).join(', ') || '—';
  const chapters = s => s.n < 9 ? '—' : [...new Set(s.code.flatMap(p => steps(code.get(p))).map(x => /^(.+)_intro$/.exec(x)?.[1]).filter(Boolean))].join(', ') || '—';
  return ['| # | Plan | Logic | World | Dialogue | Browser test | Chapter prefixes |', '|---|---|---|---|---|---|---|',
    ...stages.map(s => `| ${s.n} | [${titles.get(s.n) ?? `Stage ${s.n}`}](../${s.plan}) | ${cell(s.logic)} | ${cell(s.world)} | ${cell(s.lines)} | ${cell(s.tests)} | ${chapters(s)} |`)].join('\n');
}

const START = '<!-- stages: written by npm run index:stages, do not edit by hand -->', END = '<!-- /stages -->';
/** The page with a new table between its two marks. */
export function withTable(page, text) {
  const a = page.indexOf(START), b = page.indexOf(END); if (a < 0 || b < a) throw new Error('docs/stages.md has lost the marks around its table.');
  return `${page.slice(0, a + START.length)}\n${text}\n${page.slice(b)}`;
}

/** Every import between the game's own files, from what "tsc --explainFiles" writes: [from, to], sorted. TypeScript itself finds the files, so folders and re-exports count too. */
export function importsIn(text) {
  const out = new Set(); let to = null;
  for (const l of text.split('\n')) {
    if (/^\S/.test(l)) { to = l.trim().replaceAll('\\', '/'); continue; }
    const from = /^\s+Imported via .+ from file '([^']+)'/.exec(l)?.[1].replaceAll('\\', '/');
    if (from && to?.startsWith('src/') && from.startsWith('src/')) out.add(`${from}\n${to}`);
  }
  return [...out].map(x => x.split('\n')).sort((a, b) => natural(a[0], b[0]) || natural(a[1], b[1]));
}

/** The files that may import a stage: they put the story together. */
export const INSTALLERS = ['src/main.ts', 'src/story/registry.ts'];
/** Imports that make a stage hard to change alone. A stage in flat files may still use another; a stage in its own folder may not, and shared code never may. */
export function badImports(edges) {
  const isStage = p => p.startsWith('src/stages/'), out = [];
  for (const [from, to] of edges) {
    if (!isStage(to) || INSTALLERS.includes(from)) continue;
    const a = folderOf(from), b = folderOf(to);
    if (!isStage(from)) out.push(`${from} is shared and imports a stage: ${to}.`);
    else if (a && a.folder !== b?.folder) out.push(`${from} imports another stage: ${to}. Move what both need into src/play/ or src/world/.`);
  }
  return out;
}

/** What was there when the migration began and is gone. Saves stand on steps and recordings are found by line, so none may go by accident. */
export function lost(baseline, now) {
  const out = [], miss = (what, was, is) => { const has = new Set(is), gone = was.filter(x => !has.has(x)); if (gone.length) out.push(`${gone.length} ${what} gone since the migration began: ${gone.slice(0, 5).join(', ')}${gone.length > 5 ? ', …' : ''}.`); };
  miss('step names', Object.values(baseline.steps).flat(), now.steps);
  for (const [path, keys] of Object.entries(baseline.lines)) miss(`lines of ${path}`, keys, now.lines.get(path) ?? []);
  miss('browser tests', baseline.tests, now.tests);
  if (baseline.chapters.some((x, i) => now.chapters[i] !== x)) out.push('The story test no longer plays the chapters in the order they had when the migration began.');
  return out;
}

/** The names that a file still takes from an old place. text: the file. old: the last part of the old place, without .ts. Any import or re-export counts, on one line or on several. */
export function oldNames(text, old, names) {
  const out = new Set();
  for (const m of text.matchAll(/^(?:import|export)\s+(?:type\s+)?(\{[^}]*\}|\*[^'"]*)\s*from\s*['"]([^'"]+)['"]/gm)) {
    if (m[2].split('/').at(-1).replace(/\.ts$/, '') !== old || !m[2].startsWith('.')) continue;
    if (m[1].startsWith('*')) { for (const n of names) out.add(n); continue; }
    for (const x of m[1].slice(1, -1).split(',')) { const n = x.trim().replace(/^type\s+/, '').split(/\s+as\s+/)[0]; if (names.includes(n)) out.add(n); }
  }
  return [...out];
}
