// X03 in the built game: the village shows flowers by the well and an awning over the stall once they are earned.
import { expect, test, type Page } from '@playwright/test';
import OLD from './old_saves.json' with { type: 'json' };
import { Player } from './player';
import { putSave } from './saves';

test.setTimeout(240_000);
const remembered = async (p: Player): Promise<number> => ((await p.state()).place as { remembered: number }).remembered;
const { save } = OLD['resting in the village before the next chapter'];

async function play(page: Page, kept: object, query = 'scene=play&render=cheap'): Promise<Player> {
  await putSave(page, { ...kept, day: 99999 });
  const p = new Player(page);
  await p.open(query);
  await p.wait(30);
  return p;
}

test('a new player sees them only after the well’s story', async ({ page }) => {
  const p = new Player(page);
  await p.open('scene=play&render=cheap');
  for (let i = 0; i < 50 && (await p.state()).quest !== 'free'; i++) { expect(await remembered(p)).toBe(0); await p.answer(); }
  await p.wait(5);
  expect((await p.state()).quest).toBe('free');
  expect(await remembered(p)).toBe(1);
  expect(p.errors).toEqual([]);
});

for (const [name, viewport] of [['desktop', { width: 1280, height: 720 }], ['phone', { width: 390, height: 780 }]] as const) {
  test(`a player who has finished the market comes back to both (${name})`, async ({ page }) => {
    await page.setViewportSize(viewport);
    const p = await play(page, { ...save, at: { ...save.at, market: 'done' } }, 'scene=play');
    expect((await p.state()).quest).toBe('free');
    expect(await remembered(p)).toBe(2);
    await p.shot(`x03-village-${name}`);
    // Playing the village's story again shows it as it was, and touches nothing of the market.
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('intro');
    expect(await remembered(p)).toBe(0);
    expect((await p.save()).at.market).toBe('done');
    expect(p.errors).toEqual([]);
  });
}

const VILLAGE = { square: 'free' };
for (const [name, viewport] of [['desktop', { width: 1280, height: 720 }], ['phone', { width: 360, height: 640 }]] as const) {
  test(`the companion and the villager are there in the village, and remember (${name})`, async ({ page }) => {
    await page.setViewportSize(viewport);
    const p = await play(page, { ...save, lang: 'vi', at: VILLAGE }, 'scene=play');
    const spirit = page.locator('.x03friend .u07'), hello = page.locator('.x03greet .u06');
    await expect(spirit).toHaveAttribute('data-form', 'seed');
    await expect(hello.locator('.zh')).toHaveAttribute('aria-label', '你好！欢迎你来！');
    await p.shot(`x03-friends-${name}`);
    // The companion stands above the panel, and neither covers its buttons.
    const panel = (await page.locator('#panel').boundingBox())!;
    for (const box of [await spirit.boundingBox(), await hello.boundingBox()]) expect(box!.y + box!.height).toBeLessThanOrEqual(panel.y + 1);
    await hello.getByRole('button', { name: 'Đóng' }).click();
    await expect(hello).toHaveCount(0);
    // A tap on them leaves the keys with the game.
    await spirit.locator('.toggle').click();
    await expect(spirit.getByRole('button', { name: 'Đóng' })).toBeVisible();
    await expect(spirit.locator('.hint')).toBeHidden();
    await p.key('KeyT', 5);
    await expect(page.locator('#path')).toBeVisible();
    await expect(page.locator('.x03friend')).toHaveCount(0);
    await page.keyboard.press('Escape'); await p.wait(5);
    await expect(spirit).toBeVisible();
    // Greeted once a visit.
    await expect(hello).toHaveCount(0);

    // Put away, it stays away after a reload, until it is asked back.
    await spirit.locator('.toggle').click();
    await spirit.getByRole('button', { name: 'Ẩn bạn đồng hành' }).click();
    await expect(page.locator('.x03friend')).toHaveCount(0);
    await page.reload();
    await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
    await p.wait(30);
    await expect(page.locator('.x03friend')).toHaveCount(0);
    // Met before: the next visit does not welcome them as a stranger.
    await expect(hello.locator('.zh')).not.toHaveAttribute('aria-label', '你好！欢迎你来！');
    await p.key('KeyT', 5);
    await page.locator('#pathFriend').click();
    await page.keyboard.press('Escape'); await p.wait(5);
    await expect(spirit).toBeVisible();
    expect((await p.save()).at.companion).toBe('companion.seed');
    expect(p.errors).toEqual([]);
  });
}

test('a form once earned stays, and neither shows outside the walk', async ({ page }) => {
  const p = await play(page, { ...save, at: { ...VILLAGE, companion: 'companion.guardian,companion.seed' } });
  await expect(page.locator('.x03friend .u07')).toHaveAttribute('data-form', 'guardian');
  await p.key('KeyN', 10);
  expect((await p.state()).quest).toBe('intro');
  await expect(page.locator('.x03friend, .x03greet')).toHaveCount(0);
  expect(p.errors).toEqual([]);
});
