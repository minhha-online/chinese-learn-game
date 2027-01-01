// The errand of U01 on its own page (tools/upgrades/mistakes/), which is no part of the game: built here in memory, so it needs no dist/ and no port.
import { expect, test, type Page } from '@playwright/test';
import { extname, resolve } from 'node:path';
import { build } from 'vite';
import type { Evidence } from '../../src/upgrades/mistakes/confusions';

const HOME = 'http://u01.test/', BUY = 'hsk1_0116', SELL = 'hsk1_0115';
const TYPES: Record<string, string> = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' };
const files = new Map<string, string | Buffer>();
test.beforeAll(async () => {
  const made = await build({ configFile: false, root: resolve('tools/upgrades/mistakes'), base: './', publicDir: false, logLevel: 'error', build: { write: false, chunkSizeWarningLimit: 20_000 } });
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

const events = (page: Page): Promise<Evidence[]> => page.evaluate(() => (window as unknown as { u01: { evidence: Evidence[] } }).u01.evidence.slice(4));
const review = async (page: Page): Promise<string> => JSON.parse((await page.locator('#result').textContent())!).confusions[0].review;
const go = (page: Page, part: 'practice' | 'transfer'): Promise<void> => page.locator(`button[value="${part}"]`).click();
const pick = (page: Page, id: string): Promise<void> => page.locator(`[data-choice="${id}"]`).click();

for (const lang of ['vi', 'en'] as const) {
  test(`buyer, then seller, with a wrong turn put right (${lang})`, async ({ page }) => {
    await page.selectOption('[name=lang]', lang);
    await go(page, 'practice');
    const root = page.locator('.u01');
    await pick(page, SELL);
    await expect(root).toHaveAttribute('data-step', 'wrong');
    await expect(root).toContainText(lang === 'vi' ? 'Tôi muốn bán táo.' : 'I want to sell apples.');
    await root.getByRole('button', { name: lang === 'vi' ? 'Thử lại' : 'Try again' }).click();
    await pick(page, BUY);
    await root.locator('[data-do=next]').click();
    await pick(page, SELL);
    await root.locator('[data-do=next]').click();
    await root.locator('[data-do=end]').click();
    await expect(root).toHaveCount(0);
    await expect(page.locator('#stage')).toHaveAttribute('data-end', 'done');
    expect((await events(page)).map(e => [e.type, e.word, e.ok, e.assisted ?? false])).toEqual([['first', BUY, false, false], ['resolved', BUY, true, false], ['first', SELL, true, true]]);
  });
}

test('two later days in a new situation retire the pair, and the prompt shows no earlier answer', async ({ page }) => {
  for (const after of ['candidate', 'retired']) {
    await go(page, 'transfer');
    await expect(page.locator('.u01 .body')).not.toContainText(/mǎi|mài|mua|bán/);
    await pick(page, BUY);
    await page.locator('.u01 [data-do=next]').click();
    await page.locator('.u01 [data-do=end]').click();
    expect(await review(page)).toBe(after);
  }
});

test('the keyboard is enough, a double tap answers once, and leaving records nothing', async ({ page }) => {
  await go(page, 'practice');
  await expect(page.locator('.u01 .body')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.locator('.u01 [data-choice]').first()).toBeFocused();
  await page.locator('.u01 [data-do=skip]').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#stage')).toHaveAttribute('data-end', 'skipped');
  expect(await events(page)).toEqual([]);

  await go(page, 'practice');
  await page.locator(`[data-choice="${BUY}"]`).dblclick();
  await expect(page.locator('.u01')).toHaveAttribute('data-step', 'right');
  expect(await events(page)).toHaveLength(1);
  // Another learner signs in: nothing of the first one stays on the page.
  await page.evaluate(() => (window as unknown as { u01: { leave: () => void } }).u01.leave());
  await expect(page.locator('.u01')).toHaveCount(0);
});

for (const [name, width, height] of [['phone', 360, 640], ['desktop', 1280, 720]] as const) {
  test(`everything fits on a ${name}, new words included`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    const shot = async (step: string): Promise<void> => {
      const box = await page.locator('.u01').evaluate(el => ({ over: el.scrollWidth - el.clientWidth, page: document.documentElement.scrollWidth - innerWidth, small: [...el.querySelectorAll('button')].filter(b => b.offsetHeight < 44 || b.offsetWidth < 44).length }));
      expect(box, step).toEqual({ over: 0, page: 0, small: 0 });
      if (process.env.SHOTS) await page.locator('.u01').screenshot({ path: `${process.env.SHOTS}/u01-${name}-${step}.png` });
    };
    await page.selectOption('[name=met]', 'few');
    await go(page, 'practice');
    await shot('1-teach');
    await page.locator('.u01 [data-do=next]').click();
    await page.locator('.u01 [data-do=hint]').click();
    await shot('2-buyer');
    await pick(page, SELL);
    await shot('3-wrong');
    await page.locator('.u01 [data-do=next]').click();
    await pick(page, BUY);
    await shot('4-right');
    await page.locator('.u01 [data-do=next]').click();
    await shot('5-seller');
    await page.selectOption('[name=met]', 'all');
    await page.selectOption('[name=lang]', 'en');
    for (const id of [BUY, SELL]) {
      await page.selectOption('[name=way]', id);
      await go(page, 'transfer');
      await shot(`6-later-${id}`);
    }
  });
}

test('the other four drafts can be played too', async ({ page }) => {
  for (const pair of ['drink-thirsty', 'at-again', 'person-enter', 'please-clear']) {
    await page.selectOption('[name=pair]', pair);
    await go(page, 'practice');
    const ids = await page.locator('.u01 [data-choice]').evaluateAll(all => all.map(b => (b as HTMLElement).dataset.choice!));
    await pick(page, ids[0]);
    await expect(page.locator('.u01')).toHaveAttribute('data-step', /^(right|wrong)$/);
    if (process.env.SHOTS) await page.locator('.u01').screenshot({ path: `${process.env.SHOTS}/u01-${pair}.png` });
  }
});
