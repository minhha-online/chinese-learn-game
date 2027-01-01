// E03A on its own page (tools/efficiency/e03a/), which is no part of the game: built here in memory, so it needs no dist/ and no port.
import { expect, test, type Page } from '@playwright/test';
import { extname, resolve } from 'node:path';
import { build } from 'vite';

const HOME = 'http://e03a.test/';
const TYPES: Record<string, string> = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const files = new Map<string, string | Buffer>();
test.beforeAll(async () => {
  const made = await build({ configFile: false, root: resolve('tools/efficiency/e03a'), base: './', publicDir: false, logLevel: 'error', build: { write: false, assetsInlineLimit: 0 } });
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

const choice = (page: Page, id: string) => page.locator(`.e03 [data-choice="${id}"]`);
const field = (page: Page, name: string) => page.locator(`.e03 [data-field="${name}"]`);
const results = (page: Page) => page.evaluate(() => (window as unknown as { e03a: { results: unknown[] } }).e03a.results);

test('Vietnamese on a small phone: guess, see the three readings, check the meaning', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.selectOption('[name=word]', 'hsk3_0388');
  await expect(page.locator('.e03 .e03-hanzi')).toHaveText('小心');
  await expect(page.locator('.e03')).not.toContainText('xiǎoxīn');
  await choice(page, 'a').click();
  await expect(field(page, 'pinyin')).toHaveText('xiǎoxīn');
  await expect(field(page, 'hanViet')).toHaveText('tiểu tâm');
  await expect(field(page, 'today')).toHaveText('cẩn thận');
  await expect(page.locator('.e03 .e03-relation')).toContainText('khác');
  await page.screenshot({ path: 'test-results/shots/e03a-reveal.jpg' });
  await page.locator('.e03 .e03-next').click();
  await expect(field(page, 'today')).toHaveCount(0);
  await choice(page, 'c').click();
  await expect(page.locator('.e03 [role=status]')).toContainText('Chưa đúng');
  await choice(page, 'd').click();
  await page.screenshot({ path: 'test-results/shots/e03a-check.jpg' });
  await page.locator('.e03 .e03-next').press('Enter');
  expect(await results(page)).toMatchObject([{ step: 'done', assisted: true }]);
});

test('English has no Vietnamese test', async ({ page }) => {
  await page.selectOption('[name=lang]', 'en');
  await expect(field(page, 'today')).toHaveText('student');
  await expect(page.locator('.e03 [data-choice]')).toHaveCount(0);
  await page.locator('.e03 .e03-next').click();
  expect(await results(page)).toMatchObject([{ step: 'done' }]);
});
