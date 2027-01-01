// I04 (docs/efficiency/i04/handoff.md): how much help a line shows, and quicker walks back, each switched off until asked
// for and each at the game's own behaviour until the player chooses.
import { expect, test, type Page } from '@playwright/test';
import { Player } from './player';
import { putSave } from './saves';

const save = (at: Record<string, string>) => ({ v: 1, lang: 'vi', day: 99999, at, gates: [], skills: { listen: '', read: '', write: '' }, words: {} });
const TALK = save({ square: 'free', here: 'picnic', picnic: 'l3s31b_intro' }), VILLAGE = save({ square: 'free', here: 'square' });

async function setUp(page: Page, query: string, from: object): Promise<Player> {
  await putSave(page, from);
  const p = new Player(page);
  await p.open(`scene=play&render=cheap${query}`);
  await p.wait(60);
  return p;
}
const button = (page: Page, name: string) => page.locator('#panel button', { hasText: name });
const py = (page: Page) => page.locator('#say > .py'), line = (page: Page) => page.locator('#say .line');
const gloss = (page: Page) => page.locator('#say .line ~ div:not(.after)');

for (const speed of ['&speed=off', '']) for (const help of ['&help=off', '']) {
  test(`speed ${speed ? 'off' : 'on'}, help ${help ? 'off' : 'on'}: the game is as it was until the player chooses`, async ({ page }) => {
    const p = await setUp(page, speed + help, TALK);
    await expect(line(page)).toBeVisible();
    await expect(py(page)).toBeVisible();
    await expect(gloss(page)).toHaveCount(1);
    await expect(button(page, 'Chỉ chữ Hán')).toHaveCount(help ? 0 : 1);
    // Quick travel is offered at rest in the village only.
    await expect(button(page, 'Đi nhanh')).toHaveCount(0);
    expect(p.errors).toEqual([]);
  });
}

for (const [name, viewport] of [['desktop', { width: 1280, height: 720 }], ['phone', { width: 360, height: 640 }]] as const) {
  test(`Chinese only, help asked for, and back in one press (${name})`, async ({ page }) => {
    await page.setViewportSize(viewport);
    const p = await setUp(page, '', TALK);
    await p.shot(`i04-usual-${name}`);
    const chinese = await line(page).innerHTML();
    await button(page, 'Chỉ chữ Hán').click();
    await expect(py(page)).toHaveCount(0);
    await expect(gloss(page)).toHaveCount(0);
    expect(await line(page).innerHTML()).toBe(chinese);
    await p.shot(`i04-chinese-${name}`);
    await button(page, 'Chữ Hán và pinyin').click();
    await expect(py(page)).toBeVisible();
    await expect(gloss(page)).toHaveCount(0);
    await button(page, 'Xem nghĩa').click();
    await expect(gloss(page)).toHaveCount(1);
    // The language of the help changes; the line and the choice stay.
    await p.key('KeyL', 2);
    expect(await line(page).innerHTML()).toBe(chinese);
    await p.key('KeyL', 2);
    await button(page, 'Trợ giúp như cũ').click();
    await expect(py(page)).toBeVisible();
    await expect(gloss(page)).toHaveCount(1);
    await expect(button(page, 'Trợ giúp như cũ')).toHaveCount(0);
    expect(p.errors).toEqual([]);
  });
}

test('the buttons sit on the panel’s edge and take no room inside it, on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  const height = async (query: string) => { await setUp(page, query, TALK); return (await page.locator('#panel').boundingBox())!.height; };
  const without = await height('&help=off');
  expect(await height('')).toBe(without);
  const panel = (await page.locator('#panel').boundingBox())!, row = (await page.locator('#panel > .aside').boundingBox())!;
  expect(row.y + row.height).toBeLessThanOrEqual(panel.y);
  expect(row.x).toBeGreaterThanOrEqual(panel.x);
});

test('quick travel skips only a walk already walked, and only when chosen', async ({ page }) => {
  const p = await setUp(page, '', VILLAGE);
  // Read once: near the old tree its two places push the farthest marks off the list.
  const marks = new Map((await p.state()).targets.map(t => [t.id, t]));
  const far = async (id: string) => { const s = await p.state(), t = marks.get(id)!; return Math.hypot(s.x - t.x, s.z - t.z); };
  /** Sets off for a marked place, and says how far it still is a few moments later. */
  const press = async (id: string) => p.key(`Digit${(await p.state()).targets.findIndex(t => t.id === id) + 1}`, 6);
  const setOff = async (id: string) => { await press(id); return far(id); };
  const arrive = async (id: string) => { for (let i = 0; i < 60 && await far(id) > 1.7; i++) await p.wait(20); await p.wait(90); };

  /** From the mouth, by the old tree's short way, back to the well. */
  const home = async () => { await press('back'); for (let i = 0; i < 60 && (await p.state()).z < 0; i++) await p.wait(20); await p.wait(90); expect((await p.state()).z).toBeGreaterThan(0); };

  /** Walks there or is there at once, hears what it always says, and comes home. */
  const visit = async (atOnce: boolean) => {
    const left = await setOff('mouth');
    if (atOnce) expect(left).toBeLessThan(2); else expect(left).toBeGreaterThan(3);
    await arrive('mouth');
    await expect(page.locator('#say')).toContainText('nhai');
    await home();
  };
  const choose = async (from: string, to: string) => { await button(page, `Đi nhanh: ${from}`).click(); await expect(button(page, `Đi nhanh: ${to}`)).toBeVisible(); };

  // Chosen, but never walked there: on foot. The second time it is reached at once.
  await choose('đang tắt', 'đang bật');
  await visit(false);
  await visit(true);
  // Not chosen: on foot again.
  await choose('đang bật', 'đang tắt');
  await visit(false);
  await choose('đang tắt', 'đang bật');
  await setOff('mouth');
  await expect(page.locator('#say')).toContainText('nhai');
  await p.shot('i04-travel');
  expect(p.errors).toEqual([]);
});
