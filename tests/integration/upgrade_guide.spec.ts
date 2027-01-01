// The explanation panel on its own preview page (U12): nothing answers before its time, in what is seen or read aloud.
import { expect, test, type Page } from '@playwright/test';
import { extname, resolve } from 'node:path';
import { build } from 'vite';
import { CONCEPTS } from '../../src/upgrades/guide/content';

const HOME = 'http://u12.test/';
const TYPES: Record<string, string> = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css' };
const files = new Map<string, string | Buffer>();
test.beforeAll(async () => {
  const made = await build({ configFile: false, root: resolve('tools/upgrades/guide'), base: './', publicDir: false, logLevel: 'error', build: { write: false } });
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
const panel = (page: Page) => page.locator('.u12');
const press = (page: Page, name: string) => page.getByRole('button', { name, exact: true }).click();

for (const lang of ['vi', 'en'] as const) {
  test(`${lang}: every nudge is free of its answer on the screen and to a screen reader`, async ({ page }) => {
    const errors = await open(page);
    await page.selectOption('[name=lang]', lang);
    for (const c of CONCEPTS) {
      await page.selectOption('[name=concept]', c.key);
      await press(page, 'Nudge');
      await expect(panel(page)).toHaveAttribute('data-kind', 'nudge');
      // What is read aloud of the explanation. The buttons are the same under every nudge (“Try again”), so they can't tell answers apart.
      const read = ` ${(await panel(page).getByRole('status').ariaSnapshot()).toLowerCase().replace(/- status:?/g, ' ').replace(/["\n]/g, ' ')} `;
      await expect(panel(page).getByRole('button')).toHaveCount(2);
      expect(c.hides.filter(h => h.trim() === h && read.includes(h.toLowerCase())), `${c.key}: ${read}`).toEqual([]);
      expect(await panel(page).evaluate(e => [...e.querySelectorAll('*')].flatMap(x => [...x.attributes].map(a => a.value)).join(' ')), c.key).not.toMatch(/\p{Script=Han}/u);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), c.key).toBe(true);
    }
    expect(errors).toEqual([]);
  });
}

test('help is recorded before the answer, then expand, replay, try again and close', async ({ page }) => {
  await open(page);
  await press(page, 'Explain');
  await expect(panel(page)).toHaveAttribute('data-kind', 'ask_help');
  await expect(panel(page)).not.toContainText('买');
  await press(page, 'Xem giải thích');
  await expect(panel(page)).toHaveAttribute('data-kind', 'contrast');
  await expect(panel(page)).toContainText('买 mǎi là mua');
  await press(page, 'Nói kỹ hơn');
  await expect(panel(page)).toContainText('trả tiền');
  await press(page, 'Nghe lại');
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/explained.png` });
  await press(page, 'Thử lại');
  await expect(panel(page)).toHaveCount(0);
  await press(page, 'Explain');
  await panel(page).getByRole('button', { name: 'Đóng' }).press('Escape');
  await expect(panel(page)).toHaveCount(0);
  await expect(page.locator('#log')).toHaveText('help_recorded replay:我想买苹果。 try_again dismiss');
});

test('quiet while drawing, and no replay when muted', async ({ page }) => {
  await open(page);
  await page.selectOption('[name=activity]', 'drawing');
  await press(page, 'Nudge');
  await expect(panel(page)).toHaveCount(0);
  await page.selectOption('[name=activity]', 'explore');
  await page.selectOption('[name=phase]', 'after');
  await page.check('[name=muted]');
  await press(page, 'Explain');
  await expect(panel(page)).toHaveCount(1);
  await expect(panel(page).getByRole('button', { name: 'Nghe lại' })).toHaveCount(0);
});
