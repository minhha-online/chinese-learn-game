// E02A on its own page (tools/efficiency/e02a/), which is no part of the game: built here in memory, so it needs no dist/ and no port.
import { expect, test, type Page } from '@playwright/test';
import { extname, resolve } from 'node:path';
import { build } from 'vite';

const HOME = 'http://e02a.test/';
const TYPES: Record<string, string> = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const files = new Map<string, string | Buffer>();
test.beforeAll(async () => {
  const made = await build({ configFile: false, root: resolve('tools/efficiency/e02a'), base: './', publicDir: false, logLevel: 'error', build: { write: false, assetsInlineLimit: 0 } });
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

const part = (page: Page, id: string) => page.locator(`.e02 [data-piece="${id}"]`);
const slot = (page: Page, id: string) => page.locator(`.e02 [data-slot="${id}"]`);
/** The outer frame is tapped on its rim: the inner place lies over its middle. */
const tap = (page: Page, id: string) => slot(page, id).click(id === 'outer' ? { position: { x: 12, y: 12 } } : {});
const results = (page: Page) => page.evaluate(() => (window as unknown as { e02a: { results: unknown[] } }).e02a.results);

for (const [name, viewport] of [['desktop', { width: 1280, height: 720 }], ['phone', { width: 360, height: 640 }]] as const) {
  test(`each frame is built with taps alone, and a wrong part comes back (${name})`, async ({ page }) => {
    await page.setViewportSize(viewport);
    const layouts = [['林', { left: 'b', right: 'a' }], ['男', { top: 'b', bottom: 'a' }], ['国', { outer: 'b', inner: 'a' }]] as const;
    for (const [glyph, layout] of layouts) {
      await page.selectOption('[name=puzzle]', glyph);
      const places = Object.keys(layout);
      await part(page, 'c').click(); await tap(page, places[0]);
      await tap(page, places[0]); // and back to the tray
      await expect(part(page, 'c')).toBeVisible();
      for (const [at, id] of Object.entries(layout)) { await part(page, id).click(); await tap(page, at); }
      await expect(page.locator('.e02 [role=status]')).toContainText(glyph);
      await expect(page.locator('.e02 .e02-whole')).toBeVisible();
      await expect(page.locator('.e02 .e02-tools')).toBeInViewport({ ratio: 1 });
      await page.screenshot({ path: `test-results/shots/e02a-${name}-${glyph}.jpg` });
    }
    expect(await results(page)).toMatchObject(layouts.map(([, layout]) => ({ layout, solved: true, assisted: false })));
  });
}

test('the keyboard does the same, and a hint is marked', async ({ page }) => {
  await page.selectOption('[name=puzzle]', '男');
  await part(page, 'b').focus();
  await page.keyboard.press('Enter');
  await slot(page, 'top').focus();
  await page.keyboard.press('Enter');
  await expect(slot(page, 'top')).toBeFocused();
  await page.keyboard.press('Backspace');
  await page.keyboard.press('2');
  await expect(part(page, 'b')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('.e02 .e02-hint').click();
  await page.locator('.e02 .e02-hint').click();
  expect(await results(page)).toMatchObject([{ solved: true, assisted: true }]);
});
