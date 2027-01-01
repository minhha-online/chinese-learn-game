// E06A on its own page (tools/efficiency/e06a/), which is no part of the game: built here in memory, so it needs no dist/ and no port.
import { expect, test, type Page } from '@playwright/test';
import { extname, resolve } from 'node:path';
import { build } from 'vite';

const HOME = 'http://e06a.test/';
const TYPES: Record<string, string> = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const files = new Map<string, string | Buffer>();
test.beforeAll(async () => {
  const made = await build({ configFile: false, root: resolve('tools/efficiency/e06a'), base: './', publicDir: false, logLevel: 'error', build: { write: false, assetsInlineLimit: 0 } });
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

const mode = (page: Page, m: string) => page.locator(`.e06 [data-mode="${m}"]`);
const assisted = (page: Page) => page.evaluate(() => (window as unknown as { e06a: { assisted: boolean } }).e06a.assisted);

test('Chinese only on a small phone: nothing hidden is in the page, help is one tap, and so is the way back', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await mode(page, 'chinese').click();
  expect(await page.locator('.e06').innerHTML()).not.toMatch(/bāozi|bánh bao|Tôi muốn/);
  await page.screenshot({ path: 'test-results/shots/e06a-chinese.jpg' });
  await page.selectOption('[name=lang]', 'en');
  await expect(page.locator('.e06 .e06-zh')).toHaveText('我要两个包子。');
  await expect(mode(page, 'chinese')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('.e06 .e06-reveal').press('Enter');
  await expect(page.locator('.e06 .e06-mean')).toHaveText('I want two buns.');
  expect(await assisted(page)).toBe(true);
  await page.locator('.e06 .e06-back').click();
  await expect(mode(page, 'auto')).toHaveAttribute('aria-pressed', 'true');
  expect(await assisted(page)).toBe(false);
});

test('a question keeps its answer back, and another player starts in automatic', async ({ page }) => {
  await page.selectOption('[name=scene]', 'question');
  await mode(page, 'chinese').click();
  await page.locator('.e06 .e06-reveal').click();
  await expect(page.locator('.e06 .e06-py')).toHaveText('Tiān hěn dà.');
  expect(await page.locator('.e06').innerHTML()).not.toContain('Trời');
  await page.selectOption('[name=player]', 'b');
  await expect(mode(page, 'auto')).toHaveAttribute('aria-pressed', 'true');
});
