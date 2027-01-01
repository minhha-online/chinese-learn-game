// Today's practice in the built game (accounts L2): the window in the village, the goal and minutes, each optional
// activity, the short check, and that none of it touches the story.
import { expect, test, type Page } from '@playwright/test';
import { Player } from './player';
import { putSave, saveOf } from './saves';

const WATER = 'hsk1_0193', TEA = 'hsk1_0017', BUNS = 'hsk1_0008';
const WON = { square: 'free', boss_open: '1', boss_done: '1', boss: 'bo_end' };

async function village(page: Page, at: Record<string, string> = { square: 'free' }): Promise<Player> {
  const s = saveOf({ day: 99999 }) as { at: object }; s.at = at;
  await putSave(page, s);
  const p = new Player(page); await p.open('scene=play&render=cheap'); await p.wait(5);
  return p;
}
const panel = (page: Page) => page.locator('#path');
const open = async (p: Player): Promise<void> => { await p.key('KeyT', 5); await expect(panel(p.page)).toBeVisible(); };
const offered = (page: Page) => panel(page).locator('[data-pick]').evaluateAll(all => all.map(b => (b as HTMLElement).dataset.pick));
const start = async (p: Player, id: string): Promise<void> => { await panel(p.page).locator(`[data-pick="${id}"]`).click(); await expect(panel(p.page)).toBeHidden(); await p.wait(5); };
/** Plays the running activity right, to the village again. */
const finish = async (p: Player): Promise<void> => { for (let i = 0; i < 12 && (await p.state()).quest !== 'free'; i++) await p.answer(); expect((await p.state()).quest).toBe('free'); };

test('the window keeps the goal and minutes, and leaves the story as it was', async ({ page }) => {
  const p = await village(page), before = await p.save();
  await open(p);
  expect(await offered(page)).toEqual(['village.water.listen', 'village.water.write', 'village.signs.read', 'village.listen.recall', 'village.read.recall']);
  await expect(panel(page).getByRole('button', { name: '10 phút' })).toHaveAttribute('aria-pressed', 'true');
  await panel(page).getByRole('button', { name: 'Du lịch' }).click();
  await panel(page).getByRole('spinbutton').fill('25'); await panel(page).getByRole('spinbutton').press('Enter');
  await expect(panel(page).getByRole('button', { name: '10 phút' })).toHaveAttribute('aria-pressed', 'false');
  // Typed and left without Enter: kept, and the next press still lands.
  await panel(page).getByRole('spinbutton').fill('40');
  await expect(panel(page).getByRole('spinbutton')).toHaveValue('40');
  // The game stands still under the window.
  const here = (await p.state()).quest; await p.key('KeyN'); expect((await p.state()).quest).toBe(here);
  await panel(page).getByRole('button', { name: 'VI | en' }).click();
  await expect(panel(page).getByRole('heading', { name: 'Today’s practice' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(panel(page)).toBeHidden();
  const after = await p.save();
  expect(after.at).toMatchObject({ square: 'free', path_goal: 'travel', path_minutes: '40' });
  expect(after.words).toEqual(before.words);
  expect(p.errors).toEqual([]);
});

test('each village activity is played and counted once, and nothing of the story moves', async ({ page }) => {
  const p = await village(page);
  for (const id of ['village.water.listen', 'village.water.write', 'village.signs.read']) {
    await open(p); await start(p, id); await finish(p);
  }
  const save = await p.save();
  expect(save.at.path_done.split(':')[1].split(',').sort()).toEqual(['village.signs.read', 'village.water.listen', 'village.water.write']);
  expect(save.at).toMatchObject({ square: 'free' });
  expect(Object.keys(save.at).filter(k => ['boss_done', 'boss_open', 'mountain', 'picnic'].includes(k))).toEqual([]);
  // The signs count three words read; writing counts the word of water from memory.
  expect(save.at.learn).toContain(`${BUNS} read:1,1,0`);
  expect(save.at.learn).toContain(`${WATER} write:1,1,0`);
  expect(Number(save.words[TEA].streak)).toBeGreaterThan(1);
  expect(p.errors).toEqual([]);
});

test('a slip in listening is answered with a shorter request, and only the first try counts', async ({ page }) => {
  const p = await village(page);
  await open(p); await start(p, 'village.water.listen');
  const s = await p.state();
  expect(s.targets).toHaveLength(3);
  await p.walkTo(s.targets.findIndex(t => !t.right));
  const again = await p.state();
  expect([again.quest, again.miss, again.targets.length]).toEqual([s.quest, 1, 2]);
  await finish(p);
  const learnt = (await p.save()).at.learn;
  expect(learnt).toMatch(new RegExp(`(${WATER}|${TEA}) listen:1,0,0,`));
  expect(p.errors).toEqual([]);
});

test('an activity can be left, and a reload comes back to the village', async ({ page }) => {
  const p = await village(page), before = (await p.save()).words;
  await open(p); await start(p, 'village.water.write');
  await p.key('KeyG'); expect((await p.state()).quest).toBe('free');
  await open(p); await start(p, 'village.signs.read');
  await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function'); await p.wait(5);
  expect((await p.state()).quest).toBe('free');
  expect((await p.save()).words).toEqual(before);
  expect((await p.save()).at.path_done).toBeUndefined();
  expect(p.errors).toEqual([]);
});

test('the short check can be skipped, stopped and taken up again, and declares no word retained', async ({ page }) => {
  const p = await village(page), before = (await p.save()).words;
  await open(p);
  await panel(page).locator('#pathCheck').click();
  await p.wait(5);
  await p.answer(); // the first prompt is read right, and leads to the second
  await p.key('KeyN'); // the second is passed over
  await p.wait(5); await p.key('KeyG'); // stop at the third
  expect((await p.state()).quest).toBe('free');
  expect((await p.save()).at.path_check).toBe('2');
  await open(p);
  await expect(panel(page).locator('#pathCheck')).toHaveText('Làm tiếp bài thử');
  await panel(page).locator('#pathCheck').click(); await p.wait(5);
  await finish(p);
  const save = await p.save();
  expect(save.at.path_check).toBe('6');
  expect(save.words).toEqual(before);
  expect(save.at.learn).toContain(`${WATER} write:1,1,0`);
  expect(save.at.learn).not.toContain(`${TEA} listen`); // passed over: it stays unknown
  await open(p); await expect(panel(page).locator('#pathCheck')).toHaveCount(0);
  expect(p.errors).toEqual([]);
});

test('with the sound off nothing for the ear is offered', async ({ page }) => {
  const p = await village(page);
  await p.key('KeyM', 5);
  await open(p);
  expect(await offered(page)).toEqual(['village.water.write', 'village.signs.read', 'village.read.recall']);
  await panel(page).locator('#pathCheck').click(); await p.wait(5);
  await finish(p);
  expect((await p.save()).at.learn).not.toContain('listen');
  expect(p.errors).toEqual([]);
});

test('the picnic is offered only when the story has reached it, and goes on as the story does', async ({ page }) => {
  const p = await village(page, WON);
  await open(p);
  expect(await offered(page)).toContain('picnic.adaptive');
  await start(p, 'picnic.adaptive');
  for (let i = 0; i < 20 && (await p.state()).quest === 'free'; i++) await p.wait(40);
  expect((await p.state()).quest).toBe('pc_intro');
  expect(p.errors).toEqual([]);
});

for (const [name, size] of [['desktop', { width: 1280, height: 720 }], ['phone', { width: 360, height: 640 }]] as const) test(`the window fits a ${name}`, async ({ page }) => {
  await page.setViewportSize(size);
  const p = await village(page, WON);
  await p.shot(`village-free-${name}`);
  await open(p);
  await p.page.screenshot({ path: `${process.env.EVIDENCE ?? 'test-results/shots'}/path-${name}.jpg` });
  const box = (await panel(page).boundingBox())!;
  expect(box.x).toBeGreaterThanOrEqual(0); expect(box.x + box.width).toBeLessThanOrEqual(size.width); expect(box.height).toBeLessThanOrEqual(size.height);
  for (const b of await panel(page).locator('button').all()) { const r = (await b.boundingBox())!; expect(r.width, await b.textContent() ?? '').toBeGreaterThanOrEqual(40); }
  await start(p, 'village.signs.read'); await p.shot(`signs-${name}`);
  await p.key('KeyG'); await open(p); await start(p, 'village.water.write'); await p.shot(`write-${name}`);
  expect(p.errors).toEqual([]);
});
