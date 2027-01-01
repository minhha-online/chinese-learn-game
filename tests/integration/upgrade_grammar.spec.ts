// The three puzzles of U03 on their own page (tools/upgrades/grammar/), which is no part of the game: built here in memory, so it needs no dist/ and no port.
import { expect, test, type Page } from '@playwright/test';
import { extname, resolve } from 'node:path';
import { build } from 'vite';
import type { GrammarEvent } from '../../src/upgrades/grammar/evaluate';
import { PATTERNS, PUZZLES } from '../../src/upgrades/grammar/puzzles';

const HOME = 'http://u03.test/';
const TYPES: Record<string, string> = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' };
const files = new Map<string, string | Buffer>();
test.beforeAll(async () => {
  const made = await build({ configFile: false, root: resolve('tools/upgrades/grammar'), base: './', publicDir: false, logLevel: 'error', build: { write: false } });
  for (const { output } of [made].flat() as { output: ({ type: 'chunk'; fileName: string; code: string } | { type: 'asset'; fileName: string; source: string | Uint8Array })[] }[]) {
    for (const f of output) files.set(`/${f.fileName}`, f.type === 'chunk' ? f.code : typeof f.source === 'string' ? f.source : Buffer.from(f.source));
  }
});
const errors = new WeakMap<Page, string[]>();
test.beforeEach(async ({ page, context }) => {
  const seen: string[] = [];
  errors.set(page, seen);
  page.on('pageerror', e => seen.push(e.message));
  page.on('console', m => { if (m.type() === 'error') seen.push(m.text()); });
  await page.route(`${HOME}**`, r => {
    const { pathname } = new URL(r.request().url()), path = pathname === '/' ? '/index.html' : pathname, body = files.get(path);
    return body === undefined ? r.fulfill({ status: path === '/favicon.ico' ? 204 : 404 }) : r.fulfill({ contentType: TYPES[extname(path)], body });
  });
  await page.goto(HOME);
  await page.evaluate(() => document.fonts.ready);
  // Loaded, and then no network at all: the puzzles need none.
  await context.setOffline(true);
});
test.afterEach(({ page }) => { expect(errors.get(page)).toEqual([]); });

const answerOf = (id: string, at: number): string[] => {
  const p = PUZZLES.find(x => x.id === id)!.prompts[at], t = PATTERNS[id as 'shi'].templates.find(x => x.tested && x.negated === p.intent.negated)!;
  return t.slots.map(s => 'lit' in s ? s.lit : p.intent.roles[s.role]);
};
async function say(page: Page, words: string[]): Promise<void> {
  for (const w of words) await page.locator('.u03 .bank button:not([disabled])', { has: page.locator(`b:text-is("${w}")`) }).first().click();
  await page.locator('.u03 [data-do=check]').click();
}
async function start(page: Page, id: string, lang = 'en'): Promise<void> {
  await page.selectOption('[name=lang]', lang);
  await page.selectOption('[name=puzzle]', id);
  await page.getByRole('button', { name: 'Start' }).click();
}

for (const id of ['shi', 'you', 'zai']) {
  test(`${id}: all four prompts can be played to the end`, async ({ page }) => {
    await start(page, id);
    for (let i = 0; i < 4; i++) { await say(page, answerOf(id, i)); await page.locator('.u03 [data-do=next]').click(); }
    await page.locator('.u03 [data-do=end]').click();
    await expect(page.locator('#stage')).toHaveAttribute('data-end', 'done');
    const events = await page.evaluate(() => (window as unknown as { u03: { events: GrammarEvent[] } }).u03.events);
    expect(events.map(e => e.result.grammar)).toEqual([null, null, 'right', 'right']);
  });
}

test('a wrong order is explained and can be tried again; a tile can be taken back', async ({ page }) => {
  await start(page, 'zai', 'vi');
  await say(page, ['桌子上', '在', '书']);
  await expect(page.locator('.u03 .verdict')).toContainText('đổi chỗ');
  await page.locator('.u03 [data-do=next]').click();
  await page.locator('.u03 .bank button').first().click();
  await expect(page.locator('.u03 .line button')).toHaveCount(1);
  await page.locator('.u03 .line button').click();
  await expect(page.locator('.u03 .line button')).toHaveCount(0);
  await expect(page.locator('.u03 [data-do=check]')).toBeDisabled();
  await page.locator('.u03 [data-do=skip]').click();
  await expect(page.locator('#stage')).toHaveAttribute('data-end', 'skipped');
});

for (const [name, width, height] of [['phone', 360, 640], ['desktop', 1280, 720]] as const) {
  test(`fits on a ${name}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    const fits = async (step: string): Promise<void> => {
      const size = await page.locator('.u03').evaluate(el => ({ over: el.scrollWidth - el.clientWidth, page: document.documentElement.scrollWidth - innerWidth, small: [...el.querySelectorAll('button')].filter(b => b.offsetHeight < 44 || b.offsetWidth < 44).length }));
      expect(size, step).toEqual({ over: 0, page: 0, small: 0 });
      if (process.env.SHOTS) await page.locator('.u03').screenshot({ path: `${process.env.SHOTS}/u03-${name}-${step}.png` });
    };
    for (const id of ['shi', 'you', 'zai']) {
      await start(page, id, 'vi');
      await fits(`${id}-1`);
      await say(page, answerOf(id, 0)); await page.locator('.u03 [data-do=next]').click();
      await fits(`${id}-2`);
      await say(page, answerOf(id, 1).reverse());
      await fits(`${id}-3`);
    }
  });
}
