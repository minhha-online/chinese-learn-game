// Builds the offline demonstration from a folder build, without touching the build: the worker, the pack list with sizes and
// hashes, and a size report. node tools/upgrades/offline/make.mjs [--dist dist] [--out test-results/offline]
import { copyFileSync, cpSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { extname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { build } from 'vite';

const HERE = resolve(fileURLToPath(import.meta.url), '..'), ROOT = resolve(HERE, '../../..');
export const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.txt': 'text/plain; charset=utf-8', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png' };

const walk = dir => readdirSync(dir, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]);
const escape = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const json = path => JSON.parse(readFileSync(path, 'utf8'));
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const LAND = /^assets\/(\d+)-[^/]+\.js$/;

/** The recordings each land asks for, by name without .mp3, each in the first land that asks: its stages' lines, its words, and the
 *  sentences of any stage that its words make up. As in src/content/content.ts, a text is said by the last line that has it, else by its word. */
export function voicesOf(regions, root = ROOT) {
  const at = (...p) => join(root, ...p), list = dir => readdirSync(at(dir)).sort();
  const files = new Map(list('data/stages').filter(f => f.endsWith('_lines.json')).map(f => [`data/stages/${f}`, json(at('data/stages', f))]));
  const all = Object.assign({}, ...files.values()), byText = new Map(Object.entries(all).map(([key, l]) => [l.zh, key]));
  const records = json(at('tools/stages/legacy.json'));
  for (const d of list('src/stages')) if (existsSync(at('src/stages', d, 'stage.json'))) records[parseInt(d, 10)] = json(at('src/stages', d, 'stage.json'));
  const owned = new Set(Object.values(records).flatMap(r => r.lines));
  const loaded = json(at('data/stages/stages.json')).lands, data = list('assets/data/chinese'), said = new Set(), read = new Set();
  // The fight and the summons ask whole sentences from any stage's file, once the player knows every word (src/play/summon.ts).
  const known = new Set(json(at('data/stages/boss_words.json')).glue);
  const pool = Object.entries(all).filter(([k, l]) => (!k.startsWith('bo_') || k === 'bo_who') && l.words?.length > 1 && l.words.join('') === l.zh.replace(/[^\p{Script=Han}]/gu, ''));
  const lands = loaded.map(land => {
    const [from, to] = regions.lands[land] ?? (() => { throw new Error(`regions.json gives no stages for Land ${land}`); })();
    const clips = [], stages = [];
    const add = name => { if (!said.has(name)) { said.add(name); clips.push(name); } };
    const say = (zh, name) => add(byText.get(zh) ?? name);
    const lines = f => { if (files.has(f) && !read.has(f)) { read.add(f); for (const l of Object.values(files.get(f))) say(l.zh); } };
    for (const [n, r] of Object.entries(records)) if (Number(n) >= from && Number(n) <= to) { stages.push(Number(n)); r.lines.forEach(lines); }
    // Lines no stage's record names are the village's own.
    if (land === loaded[0]) for (const f of files.keys()) if (!owned.has(f)) lines(f);
    for (const f of data.filter(f => f.startsWith(`words_hsk${land}_`))) for (const w of json(at('assets/data/chinese', f))) { known.add(w.hanzi); say(w.hanzi, w.id); say(w.example.hanzi, `${w.id}_ex`); }
    for (const [, l] of pool) if (l.words.every(w => known.has(w.split('|')[0]))) say(l.zh);
    for (const key of regions.onward?.[land] ?? []) if (all[key]) say(all[key].zh);
    return { land, stages: stages.sort((a, b) => a - b), clips };
  });
  return { lands, village: regions.village.clips.map(k => byText.get(all[k]?.zh) ?? k) };
}

/** The packs of a folder build. `manifest` holds the packs a player is offered; `inventory` holds every region, with what is missing. */
export function packsOf(dist, regions, root = ROOT) {
  const paths = walk(dist).map(f => relative(dist, f).split(sep).join('/'));
  const entry = path => { const bytes = readFileSync(join(dist, path)); return { path, bytes: bytes.length, sha256: hash(bytes), type: TYPES[extname(path)] ?? 'application/octet-stream' }; };
  const pack = (id, files, more = {}) => {
    const entries = files.sort().map(entry);
    return { id, version: hash(entries.map(f => `${f.path} ${f.sha256}`).join('\n')).slice(0, 12), needs: [], verified: regions.verified.includes(id), ...more, files: entries };
  };
  // All the code and fonts the build has, whatever it names them; of the land data only the lands the game loads.
  const loaded = json(join(root, 'data/stages/stages.json')).lands;
  const shell = paths.filter(p => /\.(js|css|woff2)$/.test(p) && (!LAND.test(p) || loaded.includes(Number(LAND.exec(p)[1]))));
  shell.push('index.html', ...paths.filter(p => p === 'LICENCES.txt'));

  // A recording is found by what is in it: the build renames files, and gives two that are alike one file.
  const built = new Map(paths.filter(p => p.endsWith('.mp3')).map(p => [hash(readFileSync(join(dist, p))), p]));
  const voices = voicesOf(regions, root), inlined = [], taken = new Set();
  const recordings = (clips, missing = []) => clips.flatMap(clip => [clip, `${clip}_slow`]).flatMap(name => {
    const source = join(root, 'assets/audio/voice', `${name}.mp3`);
    if (!existsSync(source)) { missing.push(name); return []; }
    const bytes = readFileSync(source), path = built.get(hash(bytes));
    // A very short recording is written into the code by the build, and so is already in the shell.
    if (!path) { if (bytes.length >= 4096) throw new Error(`${name}.mp3 is not in ${dist}: build again`); inlined.push(name); return []; }
    if (taken.has(path)) return [];
    taken.add(path);
    return [path];
  });
  const packs = [pack('shell', shell), pack('village', recordings(voices.village), { needs: ['shell'] })];
  let before = 'village';
  for (const { land, stages, clips } of voices.lands) {
    const missing = [], files = recordings(clips.filter(c => !voices.village.includes(c)), missing);
    packs.push(pack(`land${land}`, files, { needs: [before], stages, missing }));
    before = `land${land}`;
  }
  const offered = packs.filter(p => p.verified), version = list => hash(list.map(p => p.version).join()).slice(0, 12);
  return { manifest: { version: version(offered), packs: offered }, inventory: { version: version(packs), packs }, inlined, paths };
}

export function report(dist, made) {
  const kinds = {}, size = p => readFileSync(join(dist, p)).length;
  for (const p of made.paths) { const k = p.endsWith('.mp3') ? 'recordings' : p.endsWith('.woff2') ? 'fonts' : LAND.test(p) ? 'land data' : /\.(js|css|html)$/.test(p) ? 'code and page' : 'other'; kinds[k] ??= { files: 0, bytes: 0 }; kinds[k].files++; kinds[k].bytes += size(p); }
  const mb = n => (n / 1048576).toFixed(2);
  return [...Object.entries(kinds).map(([k, v]) => `${k}: ${v.files} files, ${mb(v.bytes)} MB`),
    ...made.inventory.packs.map(p => `pack ${p.id} ${p.version}: ${p.files.length} files, ${mb(p.files.reduce((a, f) => a + f.bytes, 0))} MB`
      + (p.stages ? `, stages ${p.stages[0]}-${p.stages.at(-1)}, ${p.missing.length} recordings missing` : '') + (p.verified ? '' : ', not offered')),
    `written into the code, no file of their own: ${made.inlined.length} recordings`].join('\n');
}

// The worker is one plain script (module workers are not in every browser); the page is a module.
async function bundle(entry, name, out, format) {
  await build({ configFile: false, logLevel: 'error', publicDir: false, root: ROOT, build: { outDir: out, emptyOutDir: false, copyPublicDir: false, lib: { entry, formats: [format], name: 'clg', fileName: () => name } } });
}

export async function make({ dist = join(ROOT, 'dist'), out = join(ROOT, 'test-results/offline') } = {}) {
  if (!existsSync(join(dist, 'index.html'))) throw new Error(`No build in ${dist}: run npm run build`);
  mkdirSync(out, { recursive: true });
  const made = packsOf(dist, JSON.parse(readFileSync(join(HERE, 'regions.json'), 'utf8')));
  writeFileSync(join(out, 'packs.json'), JSON.stringify(made.manifest, null, 1) + '\n');
  writeFileSync(join(out, 'inventory.json'), JSON.stringify(made.inventory) + '\n');
  await bundle(join(ROOT, 'src/upgrades/offline/worker.ts'), 'sw.js', out, 'iife');
  await bundle(join(HERE, 'site/page.ts'), 'offline.js', out, 'es');
  copyFileSync(join(HERE, 'site/offline.html'), join(out, 'offline.html'));
  copyFileSync(join(HERE, 'site/app.webmanifest'), join(out, 'app.webmanifest'));
  cpSync(join(HERE, 'icons'), join(out, 'icons'), { recursive: true });
  return made;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { values: o } = parseArgs({ options: { dist: { type: 'string', default: join(ROOT, 'dist') }, out: { type: 'string', default: join(ROOT, 'test-results/offline') } } });
  make({ dist: resolve(o.dist), out: resolve(o.out) }).then(made => console.log(report(resolve(o.dist), made)), e => { console.error(e.message); process.exitCode = 1; });
}
