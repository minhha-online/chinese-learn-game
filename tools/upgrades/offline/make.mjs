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
// Vite names a built file <name>-<8 characters>.<ext>.
const built = (name, ext) => new RegExp(`^assets/${escape(name)}-[A-Za-z0-9_-]{8}\\.${ext}$`);

export function packsOf(dist, regions) {
  const paths = walk(dist).map(f => relative(dist, f).split(sep).join('/'));
  const one = (re, what) => { const got = paths.filter(p => re.test(p)); if (got.length !== 1) throw new Error(`${what}: ${got.length} files match, not one`); return got[0]; };
  const entry = path => { const bytes = readFileSync(join(dist, path)); return { path, bytes: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex'), type: TYPES[extname(path)] ?? 'application/octet-stream' }; };
  const shell = [...regions.shell.files.filter(f => paths.includes(f))];
  for (const name of regions.shell.chunks) {
    shell.push(one(built(name, 'js'), `chunk ${name}`));
    shell.push(...paths.filter(p => built(name, 'css').test(p)));
  }
  if (regions.shell.fonts) shell.push(...paths.filter(p => p.endsWith('.woff2')));
  // A very short recording is written into the code by the build, and so is already in the shell: then there is no file.
  const village = [], inlined = [];
  for (const clip of regions.village.clips) for (const name of [clip, `${clip}_slow`]) {
    const got = paths.filter(p => built(name, 'mp3').test(p));
    if (got.length) village.push(...got); else inlined.push(name);
  }
  const packs = [{ id: 'shell', files: shell.sort().map(entry) }, { id: 'village', files: village.sort().map(entry) }]
    .map(p => ({ ...p, version: createHash('sha256').update(p.files.map(f => f.sha256).join()).digest('hex').slice(0, 12) }));
  return { manifest: { version: createHash('sha256').update(packs.map(p => p.version).join()).digest('hex').slice(0, 12), packs }, inlined, paths };
}

export function report(dist, made) {
  const kinds = {}, size = p => readFileSync(join(dist, p)).length;
  for (const p of made.paths) { const k = p.endsWith('.mp3') ? 'recordings' : p.endsWith('.woff2') ? 'fonts' : /^assets\/\d+-/.test(p) ? 'land data' : /\.(js|css|html)$/.test(p) ? 'code and page' : 'other'; kinds[k] ??= { files: 0, bytes: 0 }; kinds[k].files++; kinds[k].bytes += size(p); }
  const mb = n => (n / 1048576).toFixed(2);
  return [...Object.entries(kinds).map(([k, v]) => `${k}: ${v.files} files, ${mb(v.bytes)} MB`),
    ...made.manifest.packs.map(p => `pack ${p.id} ${p.version}: ${p.files.length} files, ${mb(p.files.reduce((a, f) => a + f.bytes, 0))} MB`),
    `written into the code, no file of their own: ${made.inlined.join(', ') || 'none'}`].join('\n');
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
