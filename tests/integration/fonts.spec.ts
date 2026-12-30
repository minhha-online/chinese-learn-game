// The game brings its own fonts, so a row of text is as wide on every device; and the single file, which the other checks don't open, still starts.
import { expect, test } from '@playwright/test';
import { existsSync, globSync, readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { Player } from './player';

/** Every letter of the game's Vietnamese, English and pinyin. Chinese is drawn from strokes; a few signs (● → ♪ ₂) may come from the device. */
const LETTERS = [...new Set([...globSync('data/**/*.json'), ...globSync('assets/data/chinese/*.json'), ...globSync('src/**/*.ts')].flatMap(f => [...readFileSync(f, 'utf8')]))].filter(c => /\p{Script=Latin}|[0-9.,!?:;“”‘’…–·%]/u.test(c) && !/[\uff00-\uffef]/.test(c));

test('the page draws every Vietnamese and pinyin letter in its own fonts', async ({ page }) => {
  const p = new Player(page);
  await p.open('');
  const strange = await page.evaluate(letters => {
    const c = document.createElement('canvas').getContext('2d')!, wide = (f: string, s: string): number => { c.font = f; return c.measureText(s).width; };
    // A letter the font lacks falls through to the next one named, and those two are never equally wide.
    return ['400 100px "Game Sans"', '700 100px "Game Sans"', '700 100px "Game Serif"'].flatMap(f => letters.filter(l => wide(`${f}, monospace`, l) !== wide(`${f}, serif`, l)).map(l => `${f} ${l}`));
  }, LETTERS);
  expect(LETTERS.length).toBeGreaterThan(150);
  for (const l of 'ǎǐǒǔǚǜếữ') expect(LETTERS).toContain(l);
  expect(strange).toEqual([]);
  for (const id of ['say', 'btns']) expect(await page.evaluate(i => getComputedStyle(document.getElementById(i)!).fontFamily, id)).toMatch(/^"Game Sans"/);
  expect(await page.evaluate(() => getComputedStyle(document.getElementById('who')!).fontFamily)).toMatch(/^"Game Serif"/);
  expect(await page.evaluate(() => [...document.fonts].map(f => f.status))).toEqual(Array(9).fill('loaded'));
  expect(p.errors).toEqual([]);
});

test('the game still starts when its fonts cannot be loaded', async ({ page }) => {
  const p = new Player(page);
  await p.open('scene=play', { without: '**/*.woff2' });
  expect((await p.state()).quest).toBe('intro');
});

test('the single file opens from disk and starts', async ({ page }) => {
  test.skip(!existsSync('dist-single/index.html') && !process.env.CI, 'npm run build:single first');
  const p = new Player(page);
  await page.goto(`${pathToFileURL('dist-single/index.html').href}?manual=1&seed=7`);
  await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  await p.key('Enter');
  expect((await p.state()).quest).toBe('intro');
  expect(p.errors).toEqual([]);
});
