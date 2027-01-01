// E08A on its own page (tools/efficiency/e08a/), which is no part of the game: built here in memory, so it needs no dist/ and no port.
import { expect, test, type Page } from '@playwright/test';
import { extname, resolve } from 'node:path';
import { build } from 'vite';

const HOME = 'http://e08a.test/';
const TYPES: Record<string, string> = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const files = new Map<string, string | Buffer>();
test.beforeAll(async () => {
  const made = await build({ configFile: false, root: resolve('tools/efficiency/e08a'), base: './', publicDir: false, logLevel: 'error', build: { write: false, assetsInlineLimit: 0 } });
  for (const { output } of [made].flat() as { output: ({ type: 'chunk'; fileName: string; code: string } | { type: 'asset'; fileName: string; source: string | Uint8Array })[] }[]) {
    for (const f of output) files.set(`/${f.fileName}`, f.type === 'chunk' ? f.code : typeof f.source === 'string' ? f.source : Buffer.from(f.source));
  }
});

const errors = new WeakMap<Page, string[]>();
test.beforeEach(async ({ page }) => {
  const seen: string[] = [];
  errors.set(page, seen);
  page.on('pageerror', e => seen.push(e.message));
  page.on('console', m => { if (m.type() === 'error') seen.push(m.text()); });
  await page.route(`${HOME}**`, r => {
    const { pathname } = new URL(r.request().url()), path = pathname === '/' ? '/index.html' : pathname, body = files.get(path);
    return body === undefined ? r.fulfill({ status: path === '/favicon.ico' ? 204 : 404 }) : r.fulfill({ contentType: TYPES[extname(path)], body });
  });
  await page.goto(HOME);
});
test.afterEach(({ page }) => { expect(errors.get(page)).toEqual([]); });

const log = (page: Page) => page.evaluate(() => (window as unknown as { e08a: { log: string[] } }).e08a.log);

test('a small phone: look up, listen, turn, close and come back to the page', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await expect(page.locator('.e08 .e08-zh')).toHaveText('人很小。');
  await page.locator('.e08 .e08-word', { hasText: '小' }).click();
  await expect(page.locator('.e08 [role=status]')).toHaveText('小 · xiǎo · nhỏ');
  await expect(page.locator('.e08 .e08-previous')).toBeDisabled();
  await page.locator('.e08 .e08-replay').click();
  await page.locator('.e08 .e08-next').press('Enter');
  await expect(page.locator('.e08 .e08-zh')).toHaveText('天很大。');
  await expect(page.locator('.e08 .e08-replay')).toHaveCount(0);
  await page.screenshot({ path: 'test-results/shots/e08a-page.jpg' });
  await page.locator('.e08 .e08-close').click();
  await expect(page.locator('.e08')).toHaveCount(0);
  expect(await log(page)).toEqual(['play one', 'stop one', 'closed']);
  await page.locator('[name=openbook]').click();
  await expect(page.locator('.e08 .e08-zh')).toHaveText('天很大。');
});

test('nothing finished, no pages', async ({ page }) => {
  await page.selectOption('[name=done]', 'none');
  await expect(page.locator('.e08-none')).toBeVisible();
  await expect(page.locator('.e08 button')).toHaveCount(0);
});
