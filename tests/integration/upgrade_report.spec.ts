// The weekly report on its own preview page (U09): a 320 px phone in both languages, the practice link, and sign-out.
import { expect, test, type Page } from '@playwright/test';
import { extname, resolve } from 'node:path';
import { build } from 'vite';

const HOME = 'http://u09.test/';
const TYPES: Record<string, string> = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css' };
const files = new Map<string, string | Buffer>();
test.beforeAll(async () => {
  const made = await build({ configFile: false, root: resolve('tools/upgrades/report'), base: './', publicDir: false, logLevel: 'error', build: { write: false } });
  for (const { output } of [made].flat() as { output: ({ type: 'chunk'; fileName: string; code: string } | { type: 'asset'; fileName: string; source: string | Uint8Array })[] }[]) {
    for (const f of output) files.set(`/${f.fileName}`, f.type === 'chunk' ? f.code : typeof f.source === 'string' ? f.source : Buffer.from(f.source));
  }
});
async function open(page: Page): Promise<string[]> {
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.setViewportSize({ width: 320, height: 640 });
  await page.route(`${HOME}**`, r => {
    const { pathname } = new URL(r.request().url()), path = pathname === '/' ? '/index.html' : pathname, body = files.get(path);
    return body === undefined ? r.fulfill({ status: 204 }) : r.fulfill({ contentType: TYPES[extname(path)], body });
  });
  await page.goto(HOME);
  return errors;
}
const report = (page: Page) => page.locator('.u09');

for (const [lang, listening] of [['vi', 'Nghe: 9/14 · 64%'], ['en', 'Listening: 9/14 · 64%']]) {
  test(`${lang}: the fixture week on a narrow phone`, async ({ page }) => {
    const errors = await open(page);
    await page.selectOption('#lang', lang);
    await expect(report(page)).toContainText(listening);
    if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/${lang}.png`, fullPage: true });
    for (const week of ['partial', 'quiet', 'none']) {
      await page.selectOption('#week', week);
      await expect(report(page)).toHaveCount(1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), week).toBe(true);
    }
    await expect(report(page)).toHaveAttribute('data-coverage', 'none');
    expect(errors).toEqual([]);
  });
}

test('the practice button asks the caller, and sign-out leaves nothing', async ({ page }) => {
  await open(page);
  await report(page).getByRole('button', { name: 'Luyện' }).click();
  await expect(page.locator('#log')).toHaveText('practice mai');
  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(report(page)).toHaveCount(0);
  expect(await page.evaluate(() => [localStorage.length, sessionStorage.length])).toEqual([0, 0]);
});
