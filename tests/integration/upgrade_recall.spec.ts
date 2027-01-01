// The three recall exercises of U02 on their own page (tools/upgrades/recall/), which is no part of the game: built here in memory, so it needs no dist/ and no port.
import { expect, test, type Page } from '@playwright/test';
import { extname, resolve } from 'node:path';
import { build } from 'vite';
import type { Outcome } from '../../src/upgrades/recall/exercise';

const HOME = 'http://u02.test/';
const TYPES: Record<string, string> = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg' };
const files = new Map<string, string | Buffer>();
test.beforeAll(async () => {
  const made = await build({ configFile: false, root: resolve('tools/upgrades/recall'), base: './', publicDir: false, logLevel: 'error', build: { write: false, chunkSizeWarningLimit: 20_000, assetsInlineLimit: 0 } });
  for (const { output } of [made].flat() as { output: ({ type: 'chunk'; fileName: string; code: string } | { type: 'asset'; fileName: string; source: string | Uint8Array })[] }[]) {
    for (const f of output) files.set(`/${f.fileName}`, f.type === 'chunk' ? f.code : typeof f.source === 'string' ? f.source : Buffer.from(f.source));
  }
});

const errors = new WeakMap<Page, string[]>();
async function open(page: Page, o: { without?: string } = {}): Promise<void> {
  const seen: string[] = [];
  errors.set(page, seen);
  page.on('pageerror', e => seen.push(e.message));
  if (!o.without) page.on('console', m => { if (m.type() === 'error') seen.push(m.text()); });
  await page.route(`${HOME}**`, r => {
    const { pathname } = new URL(r.request().url()), path = pathname === '/' ? '/index.html' : pathname, body = files.get(path);
    if (o.without && path.endsWith(o.without)) return r.abort();
    return body === undefined ? r.fulfill({ status: path === '/favicon.ico' ? 204 : 404 }) : r.fulfill({ contentType: TYPES[extname(path)], body });
  });
  await page.goto(HOME);
}
test.afterEach(({ page }) => { expect(errors.get(page)).toEqual([]); });

const outcomes = (page: Page): Promise<Outcome[]> => page.evaluate(() => (window as unknown as { u02: { outcomes: Outcome[] } }).u02.outcomes);
async function start(page: Page, item: string, lang = 'en'): Promise<void> {
  await page.selectOption('[name=lang]', lang);
  await page.selectOption('[name=item]', item);
  await page.getByRole('button', { name: 'Start' }).click();
}
const box = (page: Page) => page.locator('.u02 input');

test('listening: no answer before the recording, then recall counts', async ({ page }) => {
  await open(page);
  await start(page, 'listen.water');
  await expect(box(page)).toBeDisabled();
  await expect(page.locator('.u02')).not.toContainText('请给我一杯水');
  await page.locator('.u02 [data-do=play]').click();
  await box(page).fill('Water.');
  await box(page).press('Enter');
  await expect(page.locator('.u02 .verdict')).toHaveText('Right!');
  expect(await outcomes(page)).toMatchObject([{ dimension: 'listen', correct: true, scored: true, independent: true, response: 'recall' }]);
  await expect(page.locator('#chips li').first()).toHaveText('Hearing: 10 of 11 on your own, last time today');
});

test('muting after it was played takes the listening credit away', async ({ page }) => {
  await open(page);
  await start(page, 'listen.water');
  await page.locator('.u02 [data-do=play]').click();
  await page.check('[name=muted]');
  await box(page).fill('water');
  await box(page).press('Enter');
  expect(await outcomes(page)).toMatchObject([{ scored: false, correct: null }]);
});

test('a recording that never arrives: the line is written out and does not count', async ({ page }) => {
  await open(page, { without: '.mp3' });
  await start(page, 'listen.water');
  await page.locator('.u02 [data-do=play]').click();
  await expect(page.locator('.u02')).toContainText('does not count as listening');
  await expect(page.locator('.u02 .zh')).toHaveText('请给我一杯水。');
  await box(page).fill('water');
  await box(page).press('Enter');
  await page.locator('.u02 [data-do=finish]').click();
  expect(await outcomes(page)).toMatchObject([{ scored: false }]);
});

test('reading: a word still being composed is no answer, and an unknown one is not wrong', async ({ page }) => {
  await open(page);
  await start(page, 'read.father', 'vi');
  await expect(page.locator('.u02 .zh')).toHaveText('我爸爸喜欢喝茶。');
  await expect(page.locator('.u02')).not.toContainText(/chá|trà/);
  await box(page).fill('tr');
  await box(page).dispatchEvent('compositionstart');
  await box(page).press('Enter');
  await expect(page.locator('.u02')).toHaveAttribute('data-phase', 'answering');
  await expect(page.locator('.u02 [role=status]')).toHaveCount(0);
  await box(page).dispatchEvent('compositionend');
  await box(page).fill('thức uống nóng');
  await box(page).press('Enter');
  await expect(page.locator('.u02 [role=status]')).toContainText('không bị tính là sai', { ignoreCase: true });
  await box(page).fill('trà');
  await box(page).press('Enter');
  await expect(page.locator('.u02')).toHaveAttribute('data-phase', 'explaining');
  expect(await outcomes(page)).toMatchObject([{ correct: true, independent: true }]);
});

test('usage: choices are a word bank, a hint is help, leaving records nothing', async ({ page }) => {
  await open(page);
  await start(page, 'use.drink');
  await page.locator('.u02 [data-do=skip]').click();
  await expect(page.locator('#stage')).toHaveAttribute('data-end', 'skipped');
  expect(await outcomes(page)).toEqual([]);
  await start(page, 'use.drink');
  await page.locator('.u02 [data-do=help]').click();
  await page.locator('.u02 [data-do=choices]').click();
  await page.locator('.u02 [data-choice=drink]').click();
  expect(await outcomes(page)).toMatchObject([{ dimension: 'use', correct: true, independent: false, response: 'recognition' }]);
});

for (const [name, width, height] of [['phone', 360, 640], ['desktop', 1280, 720]] as const) {
  test(`every exercise fits on a ${name}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await open(page);
    const fits = async (step: string): Promise<void> => {
      const size = await page.locator('.u02').evaluate(el => ({ over: el.scrollWidth - el.clientWidth, page: document.documentElement.scrollWidth - innerWidth, small: [...el.querySelectorAll('button, input')].filter(b => (b as HTMLElement).offsetHeight < 44).length }));
      expect(size, step).toEqual({ over: 0, page: 0, small: 0 });
      if (process.env.SHOTS) await page.locator('.u02').screenshot({ path: `${process.env.SHOTS}/u02-${name}-${step}.png` });
    };
    for (const id of ['listen.water', 'read.shop', 'use.goodbye']) {
      await start(page, id, 'vi');
      await fits(`${id}-ask`);
      await page.locator('.u02 [data-do=help]').click();
      await page.locator('.u02 [data-do=choices]').click();
      await fits(`${id}-choices`);
      await page.locator('.u02 [data-do=reveal]').click();
      await fits(`${id}-shown`);
    }
  });
}
