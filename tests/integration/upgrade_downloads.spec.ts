// M05 of docs/mobile-app-and-offline.md: the download page of the offline demonstration. Sizes, stages, a damaged file,
// an update and everything at once. Needs npm run build; nothing is changed in the build.
import { expect, test, type BrowserContext, type Page } from '@playwright/test';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { make } from '../../tools/upgrades/offline/make.mjs';
import { serve } from '../../tools/upgrades/offline/serve.mjs';
import type { Manifest } from '../../src/upgrades/offline/packs';

test.describe.configure({ mode: 'serial', timeout: 120_000 });
test.skip(!existsSync('dist/index.html'), 'needs the folder build: npm run build');
const DEMO = 'test-results/offline-downloads';
let manifest: Manifest;
const write = (m: Manifest): void => writeFileSync(join(DEMO, 'packs.json'), JSON.stringify(m));

test.beforeAll(async () => { manifest = (await make({ out: DEMO })).manifest; });
test.beforeEach(() => write(manifest));

const pack = (page: Page, id: string) => page.locator(`section[data-pack=${id}]`);
async function manager(context: BrowserContext, url: string): Promise<Page> {
  const page = await context.newPage();
  await page.goto(`${url}offline.html`);
  await expect(page.locator('body')).toHaveAttribute('data-ready', '1');
  await page.selectOption('#lang', 'en');
  return page;
}

test('everything is downloaded at once only when asked, with the size first', async ({ browser }) => {
  const site = await serve({ dist: 'dist', demo: DEMO }), context = await browser.newContext({ viewport: { width: 360, height: 740 } });
  const page = await manager(context, site.url);
  const total = manifest.packs.reduce((a, p) => a + p.files.reduce((b, f) => b + f.bytes, 0), 0);
  await expect(page.locator('#all')).toHaveText(`Download all (${(total / 1048576).toFixed(1)} MB)`);
  await expect(pack(page, 'village').locator('.size')).toContainText('Size:');
  // Nothing but the page itself before the player asks.
  expect(site.asked.filter(p => p.endsWith('.mp3'))).toEqual([]);
  await page.locator('#all').click();
  for (const p of manifest.packs) await expect(pack(page, p.id)).toHaveAttribute('data-state', 'available', { timeout: 90_000 });
  await expect(pack(page, 'village').locator('.size')).toContainText('Installed:');
  await expect(page.locator('#all')).toBeHidden();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/downloads-360.jpg`, type: 'jpeg', quality: 85, fullPage: true });
  await context.close(); await site.close();
});

test('a damaged file is found, and only it is downloaded again', async ({ browser }) => {
  const site = await serve({ dist: 'dist', demo: DEMO }), context = await browser.newContext();
  const page = await manager(context, site.url);
  await pack(page, 'village').locator('[data-do=download]').click();
  await expect(pack(page, 'village')).toHaveAttribute('data-state', 'available');
  await pack(page, 'village').locator('[data-do=check]').click();
  await expect(page.locator('#note')).toHaveText('Every file is right.');
  const path = manifest.packs.find(p => p.id === 'village')!.files[0].path;
  await page.evaluate(async file => {
    const name = (await caches.keys()).find(n => n.startsWith('clg-u11-village-'))!;
    await (await caches.open(name)).put(new URL(file, location.href).href, new Response('broken'));
  }, path);
  await pack(page, 'village').locator('[data-do=check]').click();
  await expect(page.locator('#note')).toContainText('1 files are damaged');
  await expect(pack(page, 'village')).toHaveAttribute('data-state', 'incomplete');
  const before = site.asked.length;
  await pack(page, 'village').locator('[data-do=download]').click();
  await expect(pack(page, 'village')).toHaveAttribute('data-state', 'available');
  expect(site.asked.slice(before).filter(p => p.endsWith('.mp3'))).toEqual([path]);
  await context.close(); await site.close();
});

test('a new version is offered as an update, and takes what has not changed from the old one', async ({ browser }) => {
  const site = await serve({ dist: 'dist', demo: DEMO }), context = await browser.newContext();
  const first = await manager(context, site.url);
  await pack(first, 'village').locator('[data-do=download]').click();
  await expect(pack(first, 'village')).toHaveAttribute('data-state', 'available');
  await first.close();
  const old = manifest.packs.find(p => p.id === 'village')!;
  write({ ...manifest, packs: manifest.packs.map(p => p.id === 'village' ? { ...p, version: 'next' } : p) });
  const page = await manager(context, site.url);
  await expect(pack(page, 'village')).toHaveAttribute('data-update', '1');
  await expect(pack(page, 'village').locator('.state')).toContainText('old version still works');
  const before = site.asked.length;
  await pack(page, 'village').locator('[data-do=download]').click();
  await expect(pack(page, 'village')).toHaveAttribute('data-state', 'available');
  expect(site.asked.slice(before).filter(p => old.files.some(f => f.path === p))).toEqual([]);
  await context.close(); await site.close();
});
