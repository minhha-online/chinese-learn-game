// M09 of docs/mobile-app-and-offline.md, rehearsed on a local test site: version A is played offline, version B is
// published while a download breaks off, and the offline worker is then rolled back. Needs npm run build. Chromium only.
import { expect, test, type BrowserContext, type Page } from '@playwright/test';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { make } from '../../tools/upgrades/offline/make.mjs';
import { serve } from '../../tools/upgrades/offline/serve.mjs';
import type { Manifest } from '../../src/upgrades/offline/packs';

test.describe.configure({ mode: 'serial', timeout: 180_000 });
test.skip(!existsSync('dist/index.html'), 'needs the folder build: npm run build');
const DEMO = 'test-results/offline-update', SAVE = '{"v":1,"lang":"en","words":{},"at":{"square":"free"},"day":99999}';
const hash = (b: Buffer | string): string => createHash('sha256').update(b).digest('hex');
let a: Manifest, worker: Buffer;

test.beforeAll(async () => {
  a = (await make({ out: DEMO })).manifest;
  worker = readFileSync(join(DEMO, 'sw.js'));
});
test.afterAll(() => rmSync(join(DEMO, 'index.html'), { force: true }));

/** Puts version B on the test site: a page that says it is B, and the pack list that goes with it. */
function publishB(): void {
  const page = readFileSync('dist/index.html', 'utf8').replace('<body', '<body data-version="B"');
  writeFileSync(join(DEMO, 'index.html'), page);
  const packs = a.packs.map(p => p.id !== 'shell' ? p : { ...p, version: hash(page).slice(0, 12), files: p.files.map(f => f.path === 'index.html' ? { ...f, bytes: Buffer.byteLength(page), sha256: hash(page) } : f) });
  writeFileSync(join(DEMO, 'packs.json'), JSON.stringify({ version: 'B', packs }));
}

const pack = (page: Page, id: string) => page.locator(`section[data-pack=${id}]`);
async function manager(context: BrowserContext, url: string): Promise<Page> {
  const page = await context.newPage();
  await page.goto(`${url}offline.html`);
  await expect(page.locator('body')).toHaveAttribute('data-ready', '1');
  await page.selectOption('#lang', 'en');
  return page;
}
async function get(page: Page, id: string): Promise<void> {
  await pack(page, id).locator('[data-do=download]').click();
  await expect(pack(page, id)).toHaveAttribute('data-state', 'available', { timeout: 60_000 });
}
async function game(context: BrowserContext, url: string): Promise<{ page: Page; version: string | null; save: string | null }> {
  const page = await context.newPage();
  await page.goto(`${url}?manual=1&seed=7&render=cheap`);
  await expect.poll(() => page.evaluate(() => typeof window.game?.step), { timeout: 30_000 }).toBe('function');
  return { page, version: await page.locator('body').getAttribute('data-version'), save: await page.evaluate(() => localStorage.getItem('stolen-words')) };
}
const ours = (page: Page) => page.evaluate(async () => ({ caches: (await caches.keys()).filter(n => n.startsWith('clg-u11-')).length, other: await caches.has('someone-else'), workers: (await navigator.serviceWorker.getRegistrations()).length }));

test('version A goes on offline while B arrives in pieces, then B takes over, and rolling back loses nothing', async ({ browser }) => {
  let broken = false;
  const hook = (path: string): 'fail' | undefined => broken && path === 'index.html' ? 'fail' : undefined;
  let site = await serve({ dist: 'dist', demo: DEMO, hook });
  const port = Number(new URL(site.url).port), context = await browser.newContext({ viewport: { width: 390, height: 780 } });
  await context.addInitScript(save => { if (!localStorage.getItem('stolen-words')) localStorage.setItem('stolen-words', save); }, SAVE);

  const first = await manager(context, site.url);
  await get(first, 'shell');
  await get(first, 'village');
  await first.evaluate(() => caches.open('someone-else'));
  await first.close();

  // B is published, and its download breaks off twice.
  publishB();
  broken = true;
  const second = await manager(context, site.url);
  await expect(pack(second, 'shell')).toHaveAttribute('data-update', '1');
  for (let i = 0; i < 2; i++) {
    await pack(second, 'shell').locator('[data-do=download]').click();
    await expect(second.locator('#note')).toContainText('connection failed');
    await expect(pack(second, 'shell')).toHaveAttribute('data-state', 'incomplete');
  }
  await second.close();

  // The server is gone: the game still starts, as version A, with the save as it was.
  await site.close();
  const offline = await game(context, site.url);
  expect([offline.version, offline.save]).toEqual([null, SAVE]);
  await offline.page.close();

  // Back again: the download is finished, and B is what starts, with the same save.
  broken = false;
  site = await serve({ dist: 'dist', demo: DEMO, hook, port });
  const third = await manager(context, site.url);
  await get(third, 'shell');
  await third.close();
  await site.close();
  const updated = await game(context, site.url);
  expect([updated.version, updated.save]).toEqual(['B', SAVE]);
  await updated.page.close();

  // Rolled back: the worker and this game's caches go, other caches and the save stay, and the game runs from the server.
  writeFileSync(join(DEMO, 'sw.js'), readFileSync('tools/upgrades/offline/site/rollback-sw.js'));
  site = await serve({ dist: 'dist', demo: DEMO, port });
  const last = await game(context, site.url);
  await last.page.evaluate(() => navigator.serviceWorker.getRegistration().then(r => r?.update()).catch(() => {}));
  await expect.poll(() => ours(last.page), { timeout: 30_000 }).toEqual({ caches: 0, other: true, workers: 0 });
  await last.page.reload();
  await expect.poll(() => last.page.evaluate(() => typeof window.game?.step), { timeout: 30_000 }).toBe('function');
  expect(await last.page.evaluate(() => localStorage.getItem('stolen-words'))).toBe(SAVE);
  writeFileSync(join(DEMO, 'sw.js'), worker);
  await context.close(); await site.close();
});
