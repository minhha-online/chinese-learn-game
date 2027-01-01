// E04A on its own page (tools/efficiency/e04a/), which is no part of the game: built here in memory, so it needs no dist/ and no port.
import { expect, test, type Page } from '@playwright/test';
import { extname, resolve } from 'node:path';
import { build } from 'vite';

const HOME = 'http://e04a.test/';
const TYPES: Record<string, string> = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const files = new Map<string, string | Buffer>();
test.beforeAll(async () => {
  const made = await build({ configFile: false, root: resolve('tools/efficiency/e04a'), base: './', publicDir: false, logLevel: 'error', build: { write: false, assetsInlineLimit: 0 } });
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

const choice = (page: Page, id: string) => page.locator(`.e04 [data-choice="${id}"]`);
const results = (page: Page) => page.evaluate(() => (window as unknown as { e04a: { results: unknown[] } }).e04a.results);

test('a small phone: too dear, then something else, then again from the start', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await expect(page.locator('.e04 .e04-other .e04-zh')).toHaveText('你要什么？');
  await choice(page, 'cake').click();
  await expect(page.locator('.e04 [role=status]')).toContainText('Cần 5 đồng');
  await page.screenshot({ path: 'test-results/shots/e04a-dear.jpg' });
  await choice(page, 'water').press('Enter');
  await expect(page.locator('.e04 .e04-said')).toContainText('2');
  await expect(page.locator('.e04 [data-choice]')).toHaveCount(0);
  await page.locator('.e04 .e04-again').click();
  await expect(page.locator('.e04 [data-choice]')).toHaveCount(3);
  await page.locator('.e04 .e04-leave').click();
  expect(await results(page)).toMatchObject([{ outcome: 'done', coins: 2 }, { outcome: 'left', coins: 3 }]);
});

test('two clicks at once buy one thing', async ({ page }) => {
  await choice(page, 'tea').evaluate(b => { (b as HTMLButtonElement).click(); (b as HTMLButtonElement).click(); });
  expect(await results(page)).toMatchObject([{ outcome: 'done', coins: 1 }]);
});
