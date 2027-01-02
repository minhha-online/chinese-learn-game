// Plays the game on a pretend phone as a person would, and says what worked (tools/phones/README.md).
// node tools/phones/check.mjs iphone|android   DIST= the build, DEMO= the offline demonstration over it, UDID= the simulator
import { appendFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { serve } from '../upgrades/offline/serve.mjs';
import { android } from './android.mjs';
import { iphone } from './iphone.mjs';
import { sleep, until } from './wait.mjs';

const which = process.argv[2], OUT = process.env.OUT ?? `test-results/phones/${which}`, PORT = 8123;
mkdirSync(OUT, { recursive: true });
const start = () => serve({ dist: process.env.DIST ?? 'test-results/phones/dist', demo: process.env.DEMO ?? 'test-results/phones/demo', port: PORT });
let site = await start();
const url = site.url, DRIVEN = `${url}?manual=1&seed=7&scene=play&render=cheap`;
const phone = await (which === 'iphone' ? iphone({ udid: process.env.UDID }) : android({ port: PORT }));
phone.out = OUT;
const about = (await phone.about()).trim(), rows = [], noted = [];
console.log(`${phone.name}: ${about}`);

const need = (ok, what) => { if (!ok) throw new Error(what); };
const strokes = ch => JSON.parse(readFileSync(`node_modules/hanzi-writer-data/${ch}.json`, 'utf8')).medians;
const ready = () => until(() => phone.evaluate(() => typeof window.game?.step === 'function' && !document.getElementById('bStart').hidden), Boolean, 240_000, 'the game to load');
const driven = () => until(() => phone.evaluate(() => typeof window.game?.step), t => t === 'function', 240_000, 'the game to load');
const state = () => phone.evaluate(() => { const s = window.game.state; return { quest: s.quest, kind: s.kind, solved: s.solved, strokes: s.strokes, pad: s.pad && { ch: s.pad.ch, next: s.pad.next, mode: s.pad.mode }, targets: s.targets.map(t => ({ id: t.id, right: t.right })) }; });
const step = n => phone.evaluate(k => { window.game.step(k, true, false); }, n);
const saved = () => phone.evaluate(() => localStorage.getItem('stolen-words'));
const text = () => phone.evaluate(() => document.body.innerText.slice(0, 300));

/** Where the page lies on the screen: two taps that the game does not get, each telling where the page felt it. */
async function place() {
  await phone.evaluate(() => {
    window.__felt = [];
    const all = ['touchstart', 'touchmove', 'touchend', 'pointerdown', 'pointerup', 'mousedown', 'mouseup', 'click'];
    window.__off?.();
    const hear = e => { e.stopImmediatePropagation(); if (e.cancelable) e.preventDefault(); if (e.type === 'touchstart') window.__felt.push([e.touches[0].clientX, e.touches[0].clientY]); };
    for (const t of all) window.addEventListener(t, hear, { capture: true, passive: false });
    window.__off = () => { for (const t of all) window.removeEventListener(t, hear, { capture: true }); };
  });
  const { width: w, height: h } = await phone.screen(), a = [w * .4, h * .42], b = [w * .6, h * .55];
  await phone.finger([a, a]); await sleep(400); await phone.finger([b, b]); await sleep(600);
  const felt = await until(() => phone.evaluate(() => window.__felt), f => f.length >= 2, 15_000, 'the page to feel two taps');
  await phone.evaluate(() => window.__off());
  const sx = (b[0] - a[0]) / (felt[1][0] - felt[0][0]), sy = (b[1] - a[1]) / (felt[1][1] - felt[0][1]);
  need(Math.abs(sx - sy) < .1 * sx, `the page is stretched: ${sx} by ${sy}`);
  return ([x, y]) => [a[0] + (x - felt[0][0]) * sx, a[1] + (y - felt[0][1]) * sy];
}
/** A finger on a button of the page. */
async function tap(at, selector) {
  const c = await phone.evaluate(s => { const r = document.querySelector(s).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, selector), p = at(c);
  await phone.finger([p, p]); await sleep(500);
}
async function stroke(at, line) {
  const r = await phone.evaluate(() => { const b = document.querySelector('#sheet canvas').getBoundingClientRect(); return [b.x, b.y, b.width, b.height]; });
  await phone.finger(line.map(([x, y]) => at([r[0] + x / 1024 * r[2], r[1] + (900 - y) / 1024 * r[3]])));
  await step(30);
}
/** Writes what the sheet asks for with the finger. */
async function write(at) {
  for (let k = 0; k < 60; k++) {
    const s = await state();
    if (!s.pad || s.solved) return;
    if (s.pad.mode === 'fade' && !s.strokes) await step(400);
    await stroke(at, strokes(s.pad.ch)[s.pad.next]);
  }
  throw new Error(`the character is never finished: ${JSON.stringify(await state())}`);
}
/** One right answer, as tests/integration/player.ts gives it. finger: null writes inside the page. */
async function answer(at) {
  let s = await state();
  if (s.pad) { await write(at); s = await state(); if (!s.solved) return; }
  else if (s.targets.length && !s.solved) {
    await phone.evaluate(i => {
      const g = window.game, sign = () => { const t = g.state; return [t.quest, t.solved, t.miss, t.targets.length].join(); }, was = sign();
      g.press('Digit' + (i + 1)); g.step(2, false);
      for (let k = 0; k < 40 && sign() === was; k++) g.step(30, false);
      g.step(1, true, false);
    }, s.targets.findIndex(t => t.right));
    const after = await state(); if (after.quest !== s.quest) return; s = after;
  }
  if (s.solved || !s.targets.length) await phone.evaluate(() => { window.game.press('Enter'); window.game.step(40, true, false); });
}
/** What is not wholly on the screen, or lies under something else. */
const hidden = selector => phone.evaluate(q => [...document.querySelectorAll(q)].filter(e => e.offsetParent !== null || getComputedStyle(e).position === 'fixed').filter(e => {
  const r = e.getBoundingClientRect(); if (!r.width) return false;
  const top = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
  return !(r.left >= -1 && r.top >= -1 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1 && (top === e || e.contains(top)));
}).map(e => { const r = e.getBoundingClientRect(); return `${e.id || e.closest('[id]')?.id} ${e.tagName} at ${[r.x, r.y, r.width, r.height].map(Math.round)} in ${innerWidth}×${innerHeight}`; }), selector);

async function check(name, play) {
  const began = Date.now(), id = String(rows.length + 1).padStart(2, '0');
  let error = null;
  try { await play(id); } catch (e) { error = e.message; try {
    const sight = await phone.sight(); writeFileSync(`${OUT}/${id}-screen.xml`, sight);
    // In the log as well, which can be read without downloading anything.
    console.log(`     on the screen: ${[...new Set([...sight.matchAll(/ (?:text|content-desc|label)="([^"]+)"/g)].map(m => m[1]))].join(' | ').slice(0, 1500)}`);
  } catch { /* the phone itself is gone */ } }
  try { await phone.picture(`${OUT}/${id}${error ? '-failed' : ''}.png`); } catch (e) { console.log(`no picture: ${e.message}`); }
  rows.push({ name, error, seconds: Math.round((Date.now() - began) / 1000) });
  console.log(`${error ? 'FAIL' : 'ok  '} ${name} (${rows.at(-1).seconds} s)${error ? `\n     ${error}` : ''}`);
}

await check('The game opens and its title and buttons are on the screen', async () => {
  await phone.open(`${url}?render=cheap`); await ready();
  need(!(await hidden('#bStart, #bInstall, #top button')).length, `not reachable: ${await hidden('#bStart, #bInstall, #top button')}`);
});
await check('Turned on its side, the title still fits', async id => {
  await phone.turn(true);
  try { await phone.picture(`${OUT}/${id}-side.png`); const bad = await hidden('#bStart, #top button'); need(!bad.length, `not reachable: ${bad}`); } finally { await phone.turn(false); }
});
await check('A finger starts the game, and it runs by itself', async () => {
  await tap(await place(), '#bStart');
  await until(() => phone.evaluate(() => document.getElementById('title').hidden), Boolean, 20_000, 'the title to go');
  const sizes = await phone.evaluate(() => new Promise(done => { const t = []; const f = now => { t.push(now); t.length < 40 ? requestAnimationFrame(f) : done(t.slice(1).map((x, i) => x - t[i]).sort((a, b) => a - b)); }; requestAnimationFrame(f); setTimeout(() => done(t.slice(1).map((x, i) => x - t[i]).sort((a, b) => a - b)), 20_000); })).catch(() => null);
  if (sizes?.length) noted.push(`Time between pictures (pretend phone, says nothing about a real one): ${Math.round(sizes[sizes.length >> 1])} ms`);
});
await check('A character is written with a finger, and the phone is turned in the middle', async id => {
  await phone.open(DRIVEN); await driven();
  for (let i = 0; i < 60 && !(await state()).pad; i++) await answer();
  need((await state()).pad, 'the writing sheet never came');
  let at = await place();
  await stroke(at, strokes((await state()).pad.ch)[(await state()).pad.next]);
  need((await state()).strokes === 1, `the first stroke was not taken: ${JSON.stringify(await state())}`);
  await phone.turn(true); await step(2);
  await phone.picture(`${OUT}/${id}-side.png`);
  const bad = await hidden('#sheet canvas, #btns button');
  try { need(!bad.length, `not reachable on its side: ${bad}`); at = await place(); await stroke(at, strokes((await state()).pad.ch)[(await state()).pad.next]); need((await state()).strokes === 2 || (await state()).solved, 'the stroke on its side was not taken'); } finally { await phone.turn(false); await step(2); }
  at = await place(); await write(at);
});
await check('Another app, then the lock screen, in the middle of the game: nothing is lost', async () => {
  const before = [await state(), await saved()];
  await phone.away(5); await phone.lock();
  need(JSON.stringify([await state(), await saved()]) === JSON.stringify(before), `changed from ${JSON.stringify(before[0])} to ${JSON.stringify(await state())}`);
});
await check('The browser is closed and opened again: the same place in the story', async () => {
  // A step that cannot start by itself, such as writing, is saved as the one before it (SAFE in src/stages/square.ts).
  const before = JSON.parse(await saved());
  need(Object.keys(before.words).length, 'nothing was learned before the closing');
  await phone.close(); await phone.open(DRIVEN); await driven(); await step(5);
  const { quest } = await state(), after = JSON.parse(await saved());
  need(Object.values(before.at).includes(quest), `saved ${JSON.stringify(before.at)}, came back at ${quest}`);
  need(JSON.stringify(after.words) === JSON.stringify(before.words), 'the learned words changed');
});
let installed = false;
await check('Add to Home Screen, and the game opens from its icon without the browser around it', async () => {
  await phone.open(`${url}?render=cheap`); await ready();
  await phone.install();
  if (!(await phone.openIcon(url))) {
    noted.push('From the icon, the game opened with no browser bar around it. The Simulator does not let its inside be read, so the offline check ran in the browser.');
    await phone.close();
    return;
  }
  await ready();
  const mode = await phone.evaluate(() => [matchMedia('(display-mode: standalone)').matches || navigator.standalone === true, location.pathname, !!document.getElementById('bInstall')]);
  need(mode[0] && mode[1] === '/chinese-learn-game/' && !mode[2], `standalone, address, install button: ${JSON.stringify(mode)}`);
  installed = true;
});
/** At the offline page: downloads the packs, closes the app, stops the server, opens it again with reopen() and plays the tutorial. */
async function offline(reopen) {
  await until(() => phone.evaluate(() => document.body?.dataset.ready), r => r === '1', 60_000, 'the offline page');
  for (const id of ['shell', 'village']) {
    await phone.evaluate(p => { document.querySelector(`[data-pack="${p}"] [data-do="download"]`)?.click(); }, id);
    await until(() => phone.evaluate(p => document.querySelector(`[data-pack="${p}"]`)?.dataset.state, id), v => v === 'available', 180_000, `the ${id} pack`);
  }
  // What the phone holds at this point, to tell a lost download from a page that does not use it.
  try { console.log(`     kept on the phone: ${JSON.stringify(await phone.evaluate(async () => ({ page: location.href, workers: (await navigator.serviceWorker.getRegistrations()).map(r => [r.scope, r.active?.state]), caches: await caches.keys() })))}`); } catch (e) { console.log(`     could not ask what is kept: ${e.message}`); }
  await phone.close(); await site.close(); site = null;
  await until(() => fetch(url).then(() => false, () => true), Boolean, 5000, 'the server to be gone');
  await reopen();
  await sleep(1500); await driven();
  // A home screen app may start with its own empty save.
  const at = await place();
  for (let i = 0; i < 90 && (await state()).quest !== 'free'; i++) await answer(at);
  need((await state()).quest === 'free', `stopped at ${JSON.stringify(await state())}`);
  const events = await phone.evaluate(() => window.game.events);
  const silent = events.filter(e => String(e).startsWith('novoice'));
  need(events.some(e => String(e).startsWith('say ')) && !silent.length, `without a voice: ${silent.join(', ')}`);
}
await check('Offline in the browser: packs downloaded, server gone, browser closed, and the tutorial plays with its voices', async () => {
  await phone.open(`${url}offline.html`);
  await offline(() => phone.open(DRIVEN));
});
if (installed) await check('Offline from the home screen icon: the same, inside the installed app', async id => {
  site ??= await start();
  await phone.openIcon(url); await ready(); await phone.go(`${url}offline.html`);
  await offline(async () => {
    await phone.openIcon(url); await ready();
    await phone.picture(`${OUT}/${id}-from-icon.png`);
    await phone.go(DRIVEN);
  });
});
else noted.push('Offline from the icon was not tried.');

await phone.end(); await site?.close();
const failed = rows.filter(r => r.error);
const report = [`## ${phone.name}`, '', `${about}. **A pretend phone, not a real one.**`, '', '| Check | Result | Seconds |', '|---|---|---|', ...rows.map(r => `| ${r.name} | ${r.error ? `**Failed:** ${r.error.replace(/[|\n]/g, ' ').slice(0, 300)}` : 'Passed'} | ${r.seconds} |`), '', ...noted, ''].join('\n');
writeFileSync(`${OUT}/report.md`, report);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, report);
console.log(failed.length ? `${failed.length} of ${rows.length} failed` : `All ${rows.length} passed`);
process.exit(failed.length ? 1 : 0);
