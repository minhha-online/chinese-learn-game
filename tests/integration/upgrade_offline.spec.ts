// The offline demonstration (U11) on its own loopback origin with the folder build: download, lose the server, play the
// tutorial; and a failed, cancelled and removed pack. It changes nothing in the build and registers nothing anywhere else.
import { expect, test, type BrowserContext, type Page } from '@playwright/test';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { make } from '../../tools/upgrades/offline/make.mjs';
import { serve } from '../../tools/upgrades/offline/serve.mjs';
import { Player } from './player';

test.describe.configure({ mode: 'serial' });
test.skip(!existsSync('dist/index.html'), 'needs the folder build: npm run build');
const DEMO = 'test-results/offline-demo';
let broken: string | null = null, held: { path: string; until: Promise<void> } | null = null;
const hook = (path: string): 'fail' | Promise<void> | undefined => path === broken ? 'fail' : held?.path === path ? held.until : undefined;
let packs: { id: string; files: { path: string }[] }[];

test.beforeAll(async () => {
  const made = await make({ out: DEMO });
  packs = made.manifest.packs;
});

const pack = (page: Page, id: string) => page.locator(`section[data-pack=${id}]`);
async function manager(context: BrowserContext, url: string): Promise<Page> {
  const page = await context.newPage();
  await page.goto(`${url}offline.html`);
  await expect(page.locator('body')).toHaveAttribute('data-ready', '1');
  await page.selectOption('#lang', 'en');
  return page;
}
const download = async (page: Page, id: string): Promise<void> => {
  await pack(page, id).locator('[data-do=download]').click();
  await expect(pack(page, id)).toHaveAttribute('data-state', 'available', { timeout: 60_000 });
};

test('with both packs the tutorial plays after the server is gone', async ({ browser }) => {
  test.setTimeout(180_000);
  const site = await serve({ dist: 'dist', demo: DEMO }), context = await browser.newContext({ viewport: { width: 390, height: 780 } });
  const first = await manager(context, site.url);
  await expect(pack(first, 'shell')).toHaveAttribute('data-state', 'absent');
  await download(first, 'shell');
  await download(first, 'village');
  // Offered only when there is something to offer.
  await expect(first.locator('#refresh')).toBeHidden();
  if (process.env.SHOTS) await first.screenshot({ path: `${process.env.SHOTS}/packs.png` });
  await first.close();
  await site.close();
  const page = await context.newPage(), player = new Player(page), failed: string[] = [];
  page.on('requestfailed', r => failed.push(r.url()));
  const refused: string[] = [];
  page.on('console', m => { if (m.type() === 'error') refused.push(m.location().url + ' ' + m.text()); });
  page.on('response', r => { if (!r.ok()) refused.push(r.status() + ' ' + r.url()); });
  await page.goto(`${site.url}?manual=1&seed=7&scene=play&render=cheap`);
  await expect.poll(() => page.evaluate(() => typeof window.game?.step), { timeout: 30_000 }).toBe('function');
  for (let i = 0; i < 80 && (await player.state()).quest !== 'free'; i++) await player.answer();
  expect((await player.state()).quest).toBe('free');
  const sounds = await page.evaluate(() => window.game!.events as string[]);
  expect(sounds).toContain('say 我想喝水。');
  expect(sounds.filter(e => e.startsWith('novoice'))).toEqual([]);
  expect(failed).toEqual([]);
  // The only thing the page still asks the dead server for is the browser's own favicon, which is in no pack.
  expect(refused.filter(r => !r.includes('/favicon.ico '))).toEqual([]);
  expect(player.errors.filter(e => !e.includes('ERR_CONNECTION_REFUSED'))).toEqual([]);
  // The manager still says what is there, with no server.
  const again = await manager(context, site.url).catch(() => null);
  expect(again, 'the manager page itself is not in a pack').toBeNull();
  await context.close();
});

test('a first visit without a connection is the browser’s own error page', async ({ browser }) => {
  const site = await serve({ dist: 'dist', demo: DEMO });
  await site.close();
  const context = await browser.newContext(), page = await context.newPage();
  await expect(page.goto(site.url)).rejects.toThrow(/ERR_CONNECTION_REFUSED/);
  await context.close();
});

test('a failed or cancelled download is not called available, and resumes with only what is missing', async ({ browser }) => {
  const site = await serve({ dist: 'dist', demo: DEMO, hook }), context = await browser.newContext();
  const page = await manager(context, site.url);
  const clips = packs.find(p => p.id === 'village')!.files.map(f => f.path);
  broken = clips[5];
  await pack(page, 'village').locator('[data-do=download]').click();
  await expect(pack(page, 'village')).toHaveAttribute('data-state', 'incomplete');
  await expect(page.locator('#note')).toContainText('connection failed');
  broken = null;
  const before = site.asked.length;
  await download(page, 'village');
  expect(site.asked.slice(before).filter(p => p.endsWith('.mp3'))).toEqual(clips.slice(5));

  await pack(page, 'village').locator('[data-do=remove]').click();
  await expect(pack(page, 'village')).toHaveAttribute('data-state', 'absent');
  let letGo = (): void => {};
  held = { path: clips[3], until: new Promise<void>(done => { letGo = done; }) };
  await pack(page, 'village').locator('[data-do=download]').click();
  await expect.poll(() => site.asked.at(-1)).toBe(clips[3]);
  await pack(page, 'village').locator('[data-do=cancel]').click();
  await expect(page.locator('#note')).toContainText('Stopped');
  await expect(pack(page, 'village')).toHaveAttribute('data-state', 'incomplete');
  held = null; letGo();
  await context.close();
  await site.close();
});

test('a sign-in return goes to the network, and removing everything keeps the save and other caches', async ({ browser }) => {
  const site = await serve({ dist: 'dist', demo: DEMO }), context = await browser.newContext();
  const page = await manager(context, site.url);
  await page.evaluate(async () => { localStorage.setItem('stolen-words', '{"v":1}'); await (await caches.open('another-app')).put('/x', new Response('x')); });
  await download(page, 'village');
  await page.reload();
  await expect(page.locator('body')).toHaveAttribute('data-ready', '1');
  await page.selectOption('#lang', 'en');
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
  const before = site.asked.length;
  await page.evaluate(() => fetch('./?code=secret-from-provider').then(r => r.text()));
  expect(site.asked.length).toBeGreaterThan(before);
  expect(await page.evaluate(async () => (await Promise.all((await caches.keys()).map(async n => (await (await caches.open(n)).keys()).map(r => r.url)))).flat().filter(u => u.includes('code=')))).toEqual([]);
  await page.click('#unregister');
  await expect(page.locator('#note')).toContainText('progress is untouched');
  expect(await page.evaluate(async () => [(await navigator.serviceWorker.getRegistrations()).length, await caches.keys(), localStorage.getItem('stolen-words')])).toEqual([0, ['another-app'], '{"v":1}']);
  await context.close();
  await site.close();
});

test('the manifest has its icons at their sizes, and the build itself registers nothing', async () => {
  const manifest = JSON.parse(readFileSync(`${DEMO}/app.webmanifest`, 'utf8')) as { scope: string; start_url: string; icons: { src: string; sizes: string; purpose: string }[] };
  expect([manifest.scope, manifest.start_url]).toEqual(['/chinese-learn-game/', '/chinese-learn-game/']);
  for (const i of manifest.icons) {
    const png = readFileSync(`${DEMO}/${i.src}`);
    expect(`${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`).toBe(i.sizes);
  }
  expect(manifest.icons.map(i => i.purpose).sort()).toEqual(['any', 'any', 'maskable', 'maskable']);
  expect(readFileSync('dist/index.html', 'utf8')).not.toContain('manifest');
  for (const f of readdirSync('dist/assets').filter(f => f.endsWith('.js'))) expect(readFileSync(`dist/assets/${f}`, 'utf8').includes('serviceWorker'), f).toBe(false);
});
