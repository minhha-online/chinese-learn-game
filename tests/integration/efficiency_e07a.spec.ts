// E07A on its own page (tools/efficiency/e07a/), which is no part of the game: built here in memory, so it needs no dist/ and no port.
import { expect, test, type Page } from '@playwright/test';
import { extname, resolve } from 'node:path';
import { build } from 'vite';

const HOME = 'http://e07a.test/';
const TYPES: Record<string, string> = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const files = new Map<string, string | Buffer>();
test.beforeAll(async () => {
  const made = await build({ configFile: false, root: resolve('tools/efficiency/e07a'), base: './', publicDir: false, logLevel: 'error', build: { write: false, assetsInlineLimit: 0 } });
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

const doIt = (page: Page, a: string) => page.locator(`.e07 [data-action="${a}"]`);
const go = (page: Page, place: string) => page.locator(`.e07 [data-place="${place}"]`);

test('a small phone: one clue at a time to the secret', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await doIt(page, 'discover').click();
  await expect(page.locator('.e07 .e07-zh')).toHaveText('去大门。');
  await expect(page.locator('.e07')).not.toContainText('看红色的桥');
  await go(page, 'pond').click();
  await expect(page.locator('.e07 [role=status]')).toHaveText('Không phải chỗ này.');
  await doIt(page, 'hint').click();
  await expect(page.locator('.e07 .e07-hint')).toHaveText('Một cái cửa lớn.');
  await go(page, 'gate').press('Enter');
  await doIt(page, 'next').click();
  await expect(page.locator('.e07 .e07-zh')).toHaveText('看红色的桥。');
  await page.screenshot({ path: 'test-results/shots/e07a-clue.jpg' });
  await doIt(page, 'alt').click();
  await expect(page.locator('.e07 .e07-reveal')).toBeVisible();
  await doIt(page, 'hide').click();
  await expect(page.locator('.e07 .e07-reveal')).toHaveCount(0);
  await doIt(page, 'return').click();
  await expect(doIt(page, 'discover')).toBeVisible();
});

test('a beginner sees no clue', async ({ page }) => {
  await page.selectOption('[name=who]', 'beginner');
  await expect(page.locator('.e07 button')).toHaveCount(0);
  await expect(page.locator('.e07')).not.toContainText('大门');
});
