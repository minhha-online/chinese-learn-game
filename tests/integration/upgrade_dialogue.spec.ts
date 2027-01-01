// The greetings on their own preview page (U06), on a phone and in both languages: all twelve, closed at once, and plain text only.
import { expect, test, type Page } from '@playwright/test';
import { extname, resolve } from 'node:path';
import { build } from 'vite';

const HOME = 'http://u06.test/';
const TYPES: Record<string, string> = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css' };
const files = new Map<string, string | Buffer>();
test.beforeAll(async () => {
  const made = await build({ configFile: false, root: resolve('tools/upgrades/dialogue'), base: './', publicDir: false, logLevel: 'error', build: { write: false } });
  for (const { output } of [made].flat() as { output: ({ type: 'chunk'; fileName: string; code: string } | { type: 'asset'; fileName: string; source: string | Uint8Array })[] }[]) {
    for (const f of output) files.set(`/${f.fileName}`, f.type === 'chunk' ? f.code : typeof f.source === 'string' ? f.source : Buffer.from(f.source));
  }
});
async function open(page: Page): Promise<string[]> {
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.setViewportSize({ width: 390, height: 780 });
  await page.route(`${HOME}**`, r => {
    const { pathname } = new URL(r.request().url()), path = pathname === '/' ? '/index.html' : pathname, body = files.get(path);
    return body === undefined ? r.fulfill({ status: 204 }) : r.fulfill({ contentType: TYPES[extname(path)], body });
  });
  await page.goto(HOME);
  return errors;
}
const greet = (page: Page) => page.getByRole('button', { name: 'Greet' }).click();
const bubble = (page: Page) => page.locator('.u06');

test('all twelve are written out, and the phone does not scroll sideways', async ({ page }) => {
  const errors = await open(page);
  await expect(page.locator('#all section')).toHaveCount(12);
  await page.selectOption('[name=met]', 'yes');
  await page.selectOption('[name=away]', '30');
  await greet(page);
  await expect(bubble(page).locator('.zh')).toHaveText('好久不见！');
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/phone.png` });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(errors).toEqual([]);
});

for (const [lang, close, meaning] of [['vi', 'Đóng', 'Chào bạn! Mừng bạn đến!'], ['en', 'Close', 'Hello! Welcome!']]) {
  test(`${lang}: a first meeting, closed by button and by Escape`, async ({ page }) => {
    const errors = await open(page);
    await page.selectOption('[name=lang]', lang);
    await greet(page);
    await expect(bubble(page).locator('.meaning')).toHaveText(meaning);
    await bubble(page).getByRole('button', { name: close }).click();
    await expect(bubble(page)).toHaveCount(0);
    await greet(page);
    await page.keyboard.press('Escape');
    await expect(bubble(page)).toHaveCount(0);
    expect(errors).toEqual([]);
  });
}

test('a nickname with markup is left out, and a plain one is only text', async ({ page }) => {
  await open(page);
  await page.selectOption('[name=met]', 'yes');
  await page.selectOption('[name=away]', '30');
  await page.fill('[name=nickname]', '<img src=x onerror=alert(1)>');
  await greet(page);
  await expect(bubble(page).locator('.zh')).toHaveText('好久不见！');
  await expect(page.locator('img')).toHaveCount(0);
  await page.selectOption('[name=speaker]', 'villager');
  await page.fill('[name=nickname]', 'Lan');
  await page.selectOption('[name=away]', '1');
  await greet(page);
  await page.selectOption('[name=away]', '30');
  await greet(page);
  await expect(bubble(page).locator('.zh')).toHaveText('Lan，好久不见！');
});
