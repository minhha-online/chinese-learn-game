// A browser that cannot read or write the save (docs/accounts-and-personal-paths.md, A0): the player is told, and nothing stored is lost.
import { expect, test, type Page } from '@playwright/test';
import OLD from './old_saves.json' with { type: 'json' };
import { KEY, Player } from './player';
import { saveOf } from './saves';

const bytes = (page: Page, key = KEY): Promise<string | null> => page.evaluate(k => localStorage.getItem(k), key);
/** Puts exactly this text in the store before the game first opens. */
const stored = (page: Page, text: string): Promise<void> => page.addInitScript(([k, v]) => { if (!sessionStorage.getItem('put')) { localStorage.setItem(k, v); sessionStorage.setItem('put', '1'); } }, [KEY, text]);
/** From here on the browser refuses to write; or to read, when asked for at the start. */
const full = (page: Page, on: boolean): Promise<void> => page.evaluate(f => {
  const s = Storage.prototype as unknown as { setItem: (k: string, v: string) => void; real?: (k: string, v: string) => void };
  s.real ??= s.setItem;
  s.setItem = f ? () => { throw new DOMException('full', 'QuotaExceededError'); } : s.real;
}, on);
const open = async (page: Page, query = 'render=cheap'): Promise<Player> => { const p = new Player(page); await p.open(query); await p.wait(5); return p; };
const warning = (page: Page) => page.locator('#savewarn');
const flag = (page: Page) => page.locator('#saveflag');
const reload = async (p: Player): Promise<void> => { await p.page.reload(); await expect.poll(() => p.page.evaluate(() => typeof window.game?.step)).toBe('function'); await p.wait(5); };

test('a new player and an old save meet no warning', async ({ page }) => {
  const p = await open(page);
  await expect(warning(page)).toBeHidden(); await expect(flag(page)).toBeHidden();
  const { save, quest } = OLD['in the middle of Stage 31'];
  await page.evaluate(([k, v]) => localStorage.setItem(k, v), [KEY, JSON.stringify({ ...save, day: 99999 })]);
  await reload(p); await p.key('Enter');
  expect((await p.state()).quest).toBe(quest);
  await expect(warning(page)).toBeHidden(); await expect(flag(page)).toBeHidden();
  expect(await bytes(page, `${KEY}-kept`)).toBeNull();
  expect(p.errors).toEqual([]);
});

for (const [name, text] of [
  ['a save that was cut short', JSON.stringify(saveOf()).slice(0, 80)],
  ['a save of the wrong shape', '{"v":1,"words":[],"at":{}}'],
  ['a save from a newer game', JSON.stringify({ ...saveOf(), v: 2 })],
]) test(`${name} is kept byte for byte, and the player is told in both languages`, async ({ page }) => {
  await stored(page, text);
  const p = await open(page);
  await expect(warning(page)).toBeVisible();
  await expect(warning(page).locator('p[lang="vi"]')).not.toBeEmpty(); await expect(warning(page).locator('p[lang="en"]')).not.toBeEmpty();
  // The game stands still under the warning.
  await p.key('Enter'); expect(await p.page.evaluate(() => window.game!.scene)).toBe('title');
  const [file] = await Promise.all([page.waitForEvent('download'), warning(page).getByRole('button', { name: /Download the old save/ }).click()]);
  expect((await file.createReadStream().then(async s => { let t = ''; for await (const c of s) t += c; return t; }))).toBe(text);
  await warning(page).getByRole('button', { name: /Play without saving/ }).click();
  await expect(flag(page)).toBeVisible();
  await p.key('Enter'); expect(await p.page.evaluate(() => window.game!.scene)).toBe('play');
  expect(await bytes(page)).toBe(text);
  await reload(p); await expect(warning(page)).toBeVisible(); expect(await bytes(page)).toBe(text);
  expect(p.errors).toEqual([]);
});

test('a damaged save is replaced only when the player asks, and a copy stays', async ({ page }) => {
  await stored(page, 'not a save');
  const p = await open(page);
  await warning(page).getByRole('button', { name: /start a new save/ }).click();
  await expect(warning(page)).toBeHidden(); await expect(flag(page)).toBeHidden();
  expect(JSON.parse((await bytes(page))!).v).toBe(1);
  expect(await bytes(page, `${KEY}-kept`)).toBe('not a save');
  await reload(p); await expect(warning(page)).toBeHidden();
  expect(p.errors).toEqual([]);
});

test('a save with one broken entry plays on, and the whole of it is copied first', async ({ page }) => {
  const text = JSON.stringify({ ...saveOf({ day: 99999 }), pets: ['dog'] });
  await stored(page, text);
  const p = await open(page);
  await expect(warning(page)).toBeVisible();
  expect(await bytes(page, `${KEY}-kept`)).toBe(text);
  await warning(page).getByRole('button', { name: /Continue/ }).click();
  await expect(flag(page)).toBeHidden();
  await p.key('Enter'); expect(Object.keys(JSON.parse((await bytes(page))!).words)).toHaveLength(8);
  expect(p.errors).toEqual([]);
});

test('a browser that refuses to be read is warned about before anything is played', async ({ page }) => {
  await stored(page, JSON.stringify(saveOf({ day: 99999 })));
  await page.addInitScript(() => { if (!sessionStorage.getItem('let-in')) Storage.prototype.getItem = function () { throw new DOMException('no', 'SecurityError'); }; });
  const p = await open(page);
  await expect(warning(page)).toBeVisible();
  await warning(page).getByRole('button', { name: /Play without saving/ }).click();
  await expect(flag(page)).toBeVisible();
  // Once the browser lets the game in again, Try again brings the player's own game back.
  await page.evaluate(() => sessionStorage.setItem('let-in', '1'));
  await flag(page).click();
  await Promise.all([page.waitForEvent('load'), warning(page).getByRole('button', { name: /Try again/ }).click()]);
  await expect.poll(() => p.page.evaluate(() => typeof window.game?.step)).toBe('function');
  await p.wait(5);
  await expect(warning(page)).toBeHidden(); await expect(flag(page)).toBeHidden();
  expect(await bytes(page)).toBe(JSON.stringify(saveOf({ day: 99999 })));
});

test('a write that fails after play began stays on the screen until one succeeds', async ({ page }) => {
  const text = JSON.stringify(saveOf({ day: 99999 }));
  await stored(page, text);
  const p = await open(page, 'scene=play&render=cheap');
  const before = await bytes(page);
  await full(page, true);
  await p.key('KeyL');
  await expect(warning(page)).toBeVisible();
  await warning(page).getByRole('button', { name: /Retry/ }).click();
  await expect(warning(page).locator('.again')).toContainText('Still not saved');
  await warning(page).getByRole('button', { name: /Keep playing/ }).click();
  await expect(flag(page)).toBeVisible();
  expect(await bytes(page)).toBe(before);
  // It does not come back by itself at the next write.
  await p.key('KeyL'); await expect(warning(page)).toBeHidden(); await expect(flag(page)).toBeVisible();
  await full(page, false);
  await p.key('KeyL');
  await expect(flag(page)).toBeHidden();
  expect(await bytes(page)).not.toBe(before);
  expect(p.errors).toEqual([]);
});

for (const [name, viewport] of [['desktop', { width: 1280, height: 720 }], ['phone', { width: 360, height: 640 }]] as const) test(`the warning and the flag fit on a ${name}`, async ({ page }) => {
  await page.setViewportSize(viewport);
  await stored(page, 'not a save');
  const p = await open(page, '');
  for (const b of await warning(page).getByRole('button').all()) await expect(b).toBeInViewport({ ratio: 1 });
  await p.look(); await page.screenshot({ path: `test-results/shots/save-warning-${name}.png` });
  await warning(page).getByRole('button', { name: /Play without saving/ }).click();
  await p.key('Enter');
  await expect(flag(page)).toBeInViewport({ ratio: 1 });
  const a = (await flag(page).boundingBox())!;
  for (const id of ['#bLang', '#bMute', '#place', '#panel']) { const b = (await page.locator(id).boundingBox())!; expect(a.x + a.width <= b.x || b.x + b.width <= a.x || a.y + a.height <= b.y || b.y + b.height <= a.y, `the flag covers ${id}`).toBe(true); }
  await p.look(); await page.screenshot({ path: `test-results/shots/save-flag-${name}.png` });
});
