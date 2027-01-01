// A repeatable measurement of the folder build (docs/upgrades/delivery.md, U10): it serves dist/ on a local port, opens set
// scenes with made-up saves and writes a JSON report and a short table. It sends nothing anywhere and touches no real save.
//   node tools/upgrades/mobile/baseline.mjs [--runs 3] [--seconds 4] [--device phone] [--scenarios title,well] [--cpu 4] [--query render=cheap] [--out <dir>]
import { createServer } from 'node:http';
import { createReadStream, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { execFileSync } from 'node:child_process';
import { extname, join, resolve, sep } from 'node:path';
import os from 'node:os';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright';

const { values: o } = parseArgs({
  options: {
    dist: { type: 'string', default: 'dist' }, out: { type: 'string', default: 'test-results/mobile' }, runs: { type: 'string', default: '3' }, seconds: { type: 'string', default: '4' },
    device: { type: 'string', default: 'phone' }, scenarios: { type: 'string' }, cpu: { type: 'string', default: '1' }, query: { type: 'string', default: '' }, loops: { type: 'string', default: '20' },
  },
});

export const DEVICES = {
  phone: { viewport: { width: 360, height: 740 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
  dense: { viewport: { width: 412, height: 915 }, deviceScaleFactor: 3.5, isMobile: true, hasTouch: true },
  landscape: { viewport: { width: 740, height: 360 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
  desktop: { viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 },
};
// Made-up saves: only where the story stands. Nothing of any player.
export const SCENARIOS = {
  title: { at: null, play: false },
  well: { at: { square: 'fetch' }, play: true },
  writing: { at: { square: 'ink' }, play: true },
  market: { at: { square: 'free', here: 'market', market: 'm_guess' }, play: true },
  later: { at: { square: 'free', picnic: 'l3s31c_intro' }, play: true, hash: 'picnic' },
};
const KEY = 'stolen-words';
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.txt': 'text/plain' };

function serve(root) {
  const server = createServer((req, res) => {
    const path = decodeURIComponent(new URL(req.url, 'http://x').pathname), file = join(root, path === '/' ? 'index.html' : path);
    if (!file.startsWith(root + sep) || !existsSync(file) || !statSync(file).isFile()) { res.writeHead(path === '/favicon.ico' ? 204 : 404).end(); return; }
    res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'content-length': statSync(file).size, 'cache-control': path === '/' ? 'no-cache' : 'public, max-age=3600' });
    createReadStream(file).pipe(res);
  });
  return new Promise((ok, no) => { server.on('error', no); server.listen(0, '127.0.0.1', () => ok(server)); });
}

const sizes = dir => readdirSync(dir, { withFileTypes: true }).flatMap(e => e.isDirectory() ? sizes(join(dir, e.name)) : [{ path: join(dir, e.name), bytes: statSync(join(dir, e.name)).size }]);
export const percentile = (list, p) => { if (!list.length) return null; const s = [...list].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.ceil(p * s.length) - 1)]; };
export const spread = list => { const got = list.filter(x => typeof x === 'number'); return got.length ? { median: percentile(got, .5), min: Math.min(...got), max: Math.max(...got), n: got.length } : 'unavailable'; };

/** Frame intervals while the player walks, in ms. */
async function walk(page, seconds) {
  await page.evaluate(() => { window.__frames = []; let last; const tick = t => { if (last !== undefined) window.__frames.push(t - last); last = t; window.__raf = requestAnimationFrame(tick); }; window.__raf = requestAnimationFrame(tick); });
  for (const key of ['ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight']) { await page.keyboard.down(key); await page.waitForTimeout(seconds * 250); await page.keyboard.up(key); }
  return page.evaluate(() => { cancelAnimationFrame(window.__raf); return window.__frames; });
}

async function measure(page, url, name, seconds) {
  const started = Date.now();
  await page.goto(url, { waitUntil: 'commit' });
  await page.waitForFunction(() => typeof window.game?.step === 'function' && !document.querySelector('#bStart')?.hidden, null, { timeout: 60_000 });
  const usableMs = Date.now() - started;
  let interactionMs = null;
  const scenario = SCENARIOS[name];
  if (scenario.play) {
    await page.waitForFunction(() => window.game.scene === 'play', null, { timeout: 60_000 });
    await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
    interactionMs = Date.now() - started;
  } else {
    const t = Date.now();
    await page.click('#bStart');
    await page.waitForFunction(() => window.game.scene !== 'title', null, { timeout: 60_000 });
    interactionMs = Date.now() - t;
  }
  const frames = await walk(page, seconds);
  const resources = await page.evaluate(() => [...performance.getEntriesByType('navigation'), ...performance.getEntriesByType('resource')].map(e => ({ path: decodeURIComponent(new URL(e.name).pathname), transfer: e.transferSize, decoded: e.decodedBodySize })));
  const heap = await page.evaluate(() => performance.memory?.usedJSHeapSize ?? null);
  const quest = await page.evaluate(() => window.game.state.quest);
  return {
    quest, paths: resources.map(r => r.path), usableMs, interactionMs,
    frameMedianMs: percentile(frames, .5), frameSlow5Ms: percentile(frames, .95), frameWorstMs: frames.length ? Math.max(...frames) : null,
    stalls: frames.filter(f => f > 100).length, frames: frames.length,
    requests: resources.length, transferBytes: resources.reduce((a, r) => a + r.transfer, 0), decodedBytes: resources.reduce((a, r) => a + r.decoded, 0), heapBytes: heap,
  };
}

/** Opens and closes the book many times: what is left behind, and whether a lost graphics context comes back. */
async function stress(page, loops) {
  const cdp = await page.context().newCDPSession(page);
  const counters = async () => { await cdp.send('HeapProfiler.collectGarbage'); const c = await cdp.send('Memory.getDOMCounters'); return { nodes: c.nodes, listeners: c.jsEventListeners }; };
  const turn = async () => { await page.click('#bBook'); await page.waitForTimeout(60); await page.keyboard.press('Escape'); await page.waitForTimeout(60); };
  await turn(); await turn();
  const before = await counters(), t = Date.now();
  for (let i = 0; i < loops; i++) await turn();
  const after = await counters(), perTurnMs = Math.round((Date.now() - t) / loops);
  const context = await page.evaluate(async () => {
    const canvas = document.querySelector('#game'), lose = (canvas.getContext('webgl2') ?? canvas.getContext('webgl'))?.getExtension('WEBGL_lose_context');
    if (!lose) return 'unavailable';
    const restored = new Promise(r => { canvas.addEventListener('webglcontextrestored', () => r('restored'), { once: true }); setTimeout(() => r('not restored'), 5000); });
    lose.loseContext(); setTimeout(() => lose.restoreContext(), 200);
    return restored;
  });
  // Is input still taken? The book opens and closes again.
  await page.click('#bBook');
  const inputAfter = await page.evaluate(() => document.querySelector('dialog[open]') !== null);
  await page.keyboard.press('Escape');
  return { loops, perTurnMs, before, after, contextLoss: context, inputAfter };
}

/** The browser the checks use (playwright.config.ts): the script's choice, else Playwright's own. */
function findBrowser() {
  try { return execFileSync('bash', ['.claude/scripts/page-shot.sh', '--which'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim() || undefined; } catch { return process.env.PAGE_SHOT_BROWSER || undefined; }
}

async function main() {
  const root = resolve(o.dist), runs = Number(o.runs), seconds = Number(o.seconds), cpu = Number(o.cpu), device = DEVICES[o.device];
  if (!existsSync(join(root, 'index.html'))) throw new Error(`No build in ${root}: run npm run build`);
  if (!device) throw new Error(`--device is one of ${Object.keys(DEVICES).join(', ')}`);
  if (!(runs >= 1 && seconds > 0 && cpu >= 1)) throw new Error('--runs, --seconds and --cpu are numbers, 1 or more');
  const names = o.scenarios ? o.scenarios.split(',') : Object.keys(SCENARIOS);
  for (const n of names) if (!SCENARIOS[n]) throw new Error(`No scenario ${n}: ${Object.keys(SCENARIOS).join(', ')}`);
  const server = await serve(root), base = `http://127.0.0.1:${server.address().port}/`;
  let browser;
  try {
    browser = await chromium.launch({ executablePath: findBrowser(), args: ['--use-gl=angle', '--use-angle=swiftshader-webgl', '--enable-unsafe-swiftshader'] });
    const files = sizes(root), total = ext => files.filter(f => f.path.endsWith(ext)).reduce((a, f) => a + f.bytes, 0);
    const report = {
      commit: (() => { try { return execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(); } catch { return 'unavailable'; } })(),
      browser: browser.version(), os: `${os.type()} ${os.release()} ${os.arch()}`, hardware: { cpu: os.cpus()[0]?.model ?? 'unavailable', cores: os.cpus().length, memoryGB: Math.round(os.totalmem() / 2 ** 30) },
      rendering: 'software (SwiftShader): figures show trends, not a phone', device: { name: o.device, ...device }, cpuThrottle: cpu, networkThrottle: 'none (local server)', query: o.query || 'none',
      build: { files: files.length, bytes: files.reduce((a, f) => a + f.bytes, 0), js: total('.js'), fonts: total('.woff2'), audio: total('.mp3') },
      audioStartMs: 'unavailable', inputLatencyMs: 'unavailable', runs, seconds, scenarios: {},
    };
    const day = Math.floor((Date.now() - new Date().getTimezoneOffset() * 60_000) / 86_400_000);
    const open = async name => {
      const context = await browser.newContext(device), page = await context.newPage(), s = SCENARIOS[name], errors = [];
      page.on('pageerror', e => errors.push(e.message));
      if (cpu > 1) await (await context.newCDPSession(page)).send('Emulation.setCPUThrottlingRate', { rate: cpu });
      if (s.at) await context.addInitScript(([k, v]) => { if (location.protocol === 'http:' && !localStorage.getItem(k)) localStorage.setItem(k, v); }, [s.hash ? `${KEY}-${s.hash}` : KEY, JSON.stringify({ v: 1, lang: 'vi', words: {}, at: s.at, day, gates: [] })]);
      const q = [s.play ? 'scene=play' : '', 'seed=7', o.query].filter(Boolean).join('&');
      return { context, page, errors, url: `${base}?${q}${s.hash ? `#${s.hash}` : ''}` };
    };
    for (const name of names) {
      const cold = [], warm = [], errors = new Set();
      for (let i = 0; i < runs; i++) {
        const t = await open(name);
        try {
          cold.push(await measure(t.page, t.url, name, seconds));
          // The same page again, with what the browser kept. Leaving first: an address with #… would otherwise not reload.
          await t.page.goto('about:blank');
          warm.push(await measure(t.page, t.url, name, seconds));
        } finally { t.errors.forEach(e => errors.add(e)); await t.context.close(); }
      }
      const sum = list => Object.fromEntries(Object.keys(list[0]).filter(k => k !== 'quest' && k !== 'paths').map(k => [k, spread(list.map(r => r[k]))]));
      // What a server that compresses (as GitHub Pages does) would send on a first visit, and the five largest files.
      const asked = [...new Set(cold[0].paths)].map(path => join(root, path === '/' ? 'index.html' : path)).filter(f => existsSync(f) && statSync(f).isFile())
        .map(f => ({ file: f.slice(root.length + 1), bytes: statSync(f).size, gzipBytes: /\.(js|css|html)$/.test(f) ? gzipSync(readFileSync(f)).length : statSync(f).size }));
      report.scenarios[name] = { quest: cold[0].quest, gzipBytes: asked.reduce((a, f) => a + f.gzipBytes, 0), largest: asked.sort((a, b) => b.bytes - a.bytes).slice(0, 5), cold: sum(cold), warm: sum(warm), errors: [...errors] };
    }
    const t = await open('market');
    try { await measure(t.page, t.url, 'market', 1); report.stress = await stress(t.page, Number(o.loops)); } finally { await t.context.close(); }
    mkdirSync(o.out, { recursive: true });
    writeFileSync(join(o.out, `report-${o.device}.json`), JSON.stringify(report, null, 2) + '\n');
    const cell = v => v === 'unavailable' || v === undefined ? '-' : `${Math.round(v.median)} (${Math.round(v.min)}–${Math.round(v.max)})`, mb = v => v === 'unavailable' ? '-' : (v.median / 1048576).toFixed(1);
    const rows = Object.entries(report.scenarios).flatMap(([n, s]) => ['cold', 'warm'].map(k => `| ${n} | ${k} | ${cell(s[k].usableMs)} | ${cell(s[k].interactionMs)} | ${cell(s[k].frameMedianMs)} | ${cell(s[k].frameSlow5Ms)} | ${cell(s[k].stalls)} | ${cell(s[k].requests)} | ${mb(s[k].transferBytes)} | ${mb(s[k].decodedBytes)} |`));
    const table = `# Baseline: ${o.device}, ${report.commit.slice(0, 8)}\n\n${report.rendering}. Chromium ${report.browser}, ${report.hardware.cores} cores, CPU slowed ${cpu}×, query: ${report.query}. Median (least–most) of ${runs} runs.\n\n| Scene | Cache | Usable ms | First interaction ms | Frame ms | Slowest 5% ms | Stalls > 100 ms | Requests | Transfer MB | Decoded MB |\n|---|---|---|---|---|---|---|---|---|---|\n${rows.join('\n')}\n\nBuild: ${report.build.files} files, ${(report.build.bytes / 1048576).toFixed(0)} MB (audio ${(report.build.audio / 1048576).toFixed(0)}, code ${(report.build.js / 1048576).toFixed(1)}, fonts ${(report.build.fonts / 1048576).toFixed(1)}). Audio start and input latency: unavailable. Compressed, a first visit of the title is about ${((report.scenarios.title ?? Object.values(report.scenarios)[0]).gzipBytes / 1048576).toFixed(1)} MB.\n\nLargest files asked for at the title: ${(report.scenarios.title ?? Object.values(report.scenarios)[0]).largest.map(f => `${f.file} ${(f.bytes / 1048576).toFixed(1)} MB (${(f.gzipBytes / 1048576).toFixed(1)} compressed)`).join(', ')}.\n\nStress: ${report.stress.loops} openings of the book, ${report.stress.perTurnMs} ms each; DOM nodes ${report.stress.before.nodes} → ${report.stress.after.nodes}, listeners ${report.stress.before.listeners} → ${report.stress.after.listeners}; graphics context: ${report.stress.contextLoss}; input afterwards: ${report.stress.inputAfter ? 'taken' : 'LOST'}.\n`;
    writeFileSync(join(o.out, `report-${o.device}.md`), table);
    console.log(table);
  } finally {
    await browser?.close();
    server.closeAllConnections();
    server.close();
  }
}

main().catch(e => { console.error(e.message); process.exitCode = 1; });
