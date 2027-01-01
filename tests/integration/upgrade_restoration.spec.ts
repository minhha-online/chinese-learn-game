// The restoration props on their own preview page (U05), on a desktop and a phone: each state, and nothing left behind.
import { expect, test, type Page } from '@playwright/test';
import { resolve } from 'node:path';
import { build } from 'vite';

const HOST = 'http://restoration.test/';
let files: Map<string, string>;
test.beforeAll(async () => {
  const out = await build({ configFile: false, root: resolve('tools/upgrades/restoration'), base: './', publicDir: false, logLevel: 'error', build: { write: false } });
  const list = (Array.isArray(out) ? out[0] : out) as { output: { fileName: string; code?: string; source?: string | Uint8Array }[] };
  files = new Map(list.output.map(f => [f.fileName, f.code ?? String(f.source)]));
});

async function open(page: Page): Promise<string[]> {
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.route(`${HOST}**`, route => {
    const name = new URL(route.request().url()).pathname.slice(1) || 'index.html';
    return files.has(name) ? route.fulfill({ body: files.get(name)!, contentType: name.endsWith('.js') ? 'text/javascript' : 'text/html; charset=utf-8' }) : route.fulfill({ status: 204 });
  });
  await page.goto(HOST);
  await expect(page.locator('body')).toHaveAttribute('data-state', 'locked');
  return errors;
}
const body = (page: Page) => page.locator('body');
const state = (page: Page, name: string) => page.getByRole('button', { name, exact: true }).click();

for (const [device, viewport] of [['desktop', { width: 1100, height: 800 }], ['phone', { width: 390, height: 780 }]] as const) {
  test(`${device}: each state shows what was earned, and no more`, async ({ page }) => {
    await page.setViewportSize(viewport);
    const errors = await open(page);
    for (const [name, props] of [['locked', 0], ['new', 2], ['earned', 2], ['replay', 1], ['night', 2], ['low', 2]] as const) {
      await state(page, name);
      await expect(body(page)).toHaveAttribute('data-props', String(props));
      // The arrival of a new thing is shown once and then remembered.
      if (name === 'new') await expect(body(page)).toHaveAttribute('data-seen', 'earned.well_flowers', { timeout: 10000 });
      if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/${device}-${name}.png` });
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect(errors).toEqual([]);
  });
}

test('going back and forth many times leaves nothing behind', async ({ page }) => {
  await open(page);
  await state(page, 'earned');
  await expect(body(page)).toHaveAttribute('data-props', '2');
  const before = [await body(page).getAttribute('data-meshes'), await body(page).getAttribute('data-geometries')];
  for (let i = 0; i < 8; i++) { await state(page, 'locked'); await state(page, 'earned'); }
  await page.waitForTimeout(200);
  expect([await body(page).getAttribute('data-meshes'), await body(page).getAttribute('data-geometries')]).toEqual(before);
  // Only the three stand-ins are left on the graphics card.
  await state(page, 'locked');
  await expect(body(page)).toHaveAttribute('data-geometries', '3');
});
