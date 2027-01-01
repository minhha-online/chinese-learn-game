// The companion on its own preview page (U07): six forms, a small phone, reduced motion, one hint a question, and out of the way.
import { expect, test, type Page } from '@playwright/test';
import { extname, resolve } from 'node:path';
import { build } from 'vite';

const HOME = 'http://u07.test/';
const TYPES: Record<string, string> = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css' };
const files = new Map<string, string | Buffer>();
test.beforeAll(async () => {
  const made = await build({ configFile: false, root: resolve('tools/upgrades/companion'), base: './', publicDir: false, logLevel: 'error', build: { write: false } });
  for (const { output } of [made].flat() as { output: ({ type: 'chunk'; fileName: string; code: string } | { type: 'asset'; fileName: string; source: string | Uint8Array })[] }[]) {
    for (const f of output) files.set(`/${f.fileName}`, f.type === 'chunk' ? f.code : typeof f.source === 'string' ? f.source : Buffer.from(f.source));
  }
});
async function open(page: Page, size = { width: 390, height: 780 }): Promise<string[]> {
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
const spirit = (page: Page) => page.locator('.u07');

test('six forms and the sleeper, on a phone and a small phone', async ({ page }) => {
  const errors = await open(page);
  await expect(page.locator('#sheet figure')).toHaveCount(7);
  for (const form of ['asleep', 'seed', 'creature', 'companion', 'guardian', 'flying', 'spirit']) {
    await page.selectOption('#form', form);
    await expect(spirit(page)).toHaveAttribute('data-form', form);
  }
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/phone.png`, fullPage: true });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.setViewportSize({ width: 320, height: 520 });
  await expect(spirit(page)).toBeVisible();
  await page.setViewportSize({ width: 740, height: 360 });
  await expect(spirit(page)).toBeHidden();
  expect(errors).toEqual([]);
});

test('one hint a question, closed with one hand or Escape, hidden for good', async ({ page }) => {
  await open(page);
  const toggle = page.getByRole('button', { name: 'Bạn đồng hành' }), hint = page.getByRole('button', { name: 'Xin gợi ý' });
  await expect(hint).toBeHidden();
  await toggle.click();
  await hint.click();
  await expect(hint).toBeDisabled();
  await expect(page.locator('#log')).toHaveText('hint');
  await page.getByRole('button', { name: 'New question' }).click();
  await expect(hint).toBeEnabled();
  await page.getByRole('button', { name: 'Đóng' }).click();
  await expect(hint).toBeHidden();
  await expect(toggle).toBeFocused();
  await toggle.press('Enter');
  await page.keyboard.press('Escape');
  await expect(hint).toBeHidden();
  await toggle.click();
  await page.getByRole('button', { name: 'Ẩn bạn đồng hành' }).click();
  await expect(spirit(page)).toBeHidden();
  await expect(page.locator('#log')).toHaveText('hint dismiss dismiss hide');
});

test('away while writing or answering, asleep with nothing to press', async ({ page }) => {
  await open(page);
  for (const activity of ['writing', 'answer', 'mission', 'book']) {
    await page.selectOption('#activity', activity);
    await expect(spirit(page)).toBeHidden();
  }
  await page.selectOption('#activity', 'explore');
  await expect(spirit(page)).toBeVisible();
  await page.selectOption('#form', 'asleep');
  await page.selectOption('#pose', 'invite');
  await expect(page.getByRole('button', { name: 'Xin gợi ý' })).toBeHidden();
});

test('moves when asked, and not with motion reduced', async ({ page }) => {
  await open(page);
  const moving = () => page.locator('.u07 svg .body').evaluate(e => getComputedStyle(e).animationName);
  await page.selectOption('#pose', 'celebrate');
  expect(await moving()).toBe('u07-jump');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect(await moving()).toBe('none');
});
