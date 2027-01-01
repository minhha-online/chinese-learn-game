// The briefing on its own preview page (U08): narrow and landscape phones, keyboard only, double taps and old routes.
import { expect, test, type Page } from '@playwright/test';
import { extname, resolve } from 'node:path';
import { build } from 'vite';
import { STATES } from '../../src/upgrades/briefing/fixtures';

const HOME = 'http://u08.test/';
const TYPES: Record<string, string> = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css' };
const files = new Map<string, string | Buffer>();
test.beforeAll(async () => {
  const made = await build({ configFile: false, root: resolve('tools/upgrades/briefing'), base: './', publicDir: false, logLevel: 'error', build: { write: false } });
  for (const { output } of [made].flat() as { output: ({ type: 'chunk'; fileName: string; code: string } | { type: 'asset'; fileName: string; source: string | Uint8Array })[] }[]) {
    for (const f of output) files.set(`/${f.fileName}`, f.type === 'chunk' ? f.code : typeof f.source === 'string' ? f.source : Buffer.from(f.source));
  }
});
async function open(page: Page, size = { width: 320, height: 640 }): Promise<string[]> {
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.setViewportSize(size);
  await page.route(`${HOME}**`, r => {
    const { pathname } = new URL(r.request().url()), path = pathname === '/' ? '/index.html' : pathname, body = files.get(path);
    return body === undefined ? r.fulfill({ status: 204 }) : r.fulfill({ contentType: TYPES[extname(path)], body });
  });
  await page.goto(HOME);
  return errors;
}
const card = (page: Page) => page.locator('.u08');
const ask = (page: Page, more: object) => page.evaluate(m => (window as unknown as { u08: { update: (m: object) => boolean } }).u08.update(m), more);

for (const [name, size] of [['narrow', { width: 320, height: 640 }], ['landscape', { width: 700, height: 360 }]] as const) {
  test(`every state fits a ${name} phone, in both languages`, async ({ page }) => {
    const errors = await open(page, size);
    for (const lang of ['vi', 'en']) {
      await page.selectOption('#lang', lang);
      for (const state of Object.keys(STATES)) {
        await page.selectOption('#state', state);
        if (state === 'loading') { await expect(card(page)).toBeHidden(); continue; }
        await expect(card(page).locator('.primary')).toBeVisible();
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), state).toBe(true);
        for (const box of await card(page).locator('button').all()) expect(Math.round((await box.boundingBox())!.height), state).toBeGreaterThanOrEqual(44);
        if (process.env.SHOTS && name === 'narrow' && lang === 'vi') await card(page).screenshot({ path: `${process.env.SHOTS}/${state}.png` });
      }
    }
    expect(errors).toEqual([]);
  });
}

test('keyboard only: one main action first, and focus goes back', async ({ page }) => {
  await open(page);
  await page.focus('#show');
  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  await expect(card(page).locator('.primary')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#log')).toHaveText('start:m.delivery:1');
  await card(page).locator('[data-intent=stop]').focus();
  await page.waitForTimeout(650);
  await page.keyboard.press('Enter');
  await expect(card(page)).toBeHidden();
});

test('a double tap asks once, a refusal frees it, and an old route never comes back', async ({ page }) => {
  await open(page);
  const primary = card(page).locator('.primary');
  await primary.dblclick();
  await expect(page.locator('#log')).toHaveText('start:m.delivery:1');
  await page.evaluate(() => (window as unknown as { u08: { reject: () => void } }).u08.reject());
  await primary.click();
  await expect(page.locator('#log')).toHaveText('start:m.delivery:1 start:m.delivery:1');
  expect(await ask(page, { version: 3, items: [STATES.one.items[0]] })).toBe(true);
  expect(await ask(page, { version: 2 })).toBe(false);
  await primary.click();
  await expect(page.locator('#log')).toHaveText(/start:m\.market:3$/);
  expect(await ask(page, { version: 4, blocked: 'answer' })).toBe(true);
  await expect(card(page)).toBeHidden();
});

test('no movement with motion reduced', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page);
  expect(await card(page).evaluate(e => getComputedStyle(e).animationName)).toBe('none');
});
