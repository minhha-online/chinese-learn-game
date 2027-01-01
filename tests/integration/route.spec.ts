// Today's route in the built game (accounts L3): the suggestion and its reason, leaving and coming back, skipping, a shorter
// day, and that no reason gives an answer away. The choosing itself is checked in tests/unit/recommend.test.ts.
import { expect, test, type Page } from '@playwright/test';
import { KEY, Player } from './player';
import { putSave, saveOf } from './saves';

const WATER = 'hsk1_0193', TEA = 'hsk1_0017', BUNS = 'hsk1_0008';
/** Sums a save carries: every skill of the three village words strong, but for what is named weak. */
const sums = (weak: string): string => [WATER, TEA, BUNS].flatMap(w => ['listen', 'read', 'write'].map(s => `${w} ${s}:8,${`${w} ${s}` === weak ? '1,0,,pt0,00000010' : '8,0,,pt0,11111111'},`)).join(';');

async function village(page: Page, at: Record<string, string>, o: { hidden?: boolean } = {}): Promise<Player> {
  const s = saveOf({ day: 99999 }) as { at: object }; s.at = { square: 'free', ...at };
  await putSave(page, s);
  const p = new Player(page); await p.open(`scene=play&render=cheap${o.hidden ? '' : '&suggest=on'}`); await p.wait(5);
  return p;
}
const first = (page: Page) => page.locator('#pathFirst');
const open = async (p: Player): Promise<void> => { await p.key('KeyT', 5); await expect(p.page.locator('#path')).toBeVisible(); };
const route = async (p: Player): Promise<{ items: { mission: string; status: string; variant: string }[] }> => JSON.parse((await p.save()).at.path_route);
const reload = async (p: Player): Promise<void> => { await p.page.reload(); await expect.poll(() => p.page.evaluate(() => typeof window.game?.step)).toBe('function'); await p.wait(5); };
const finish = async (p: Player): Promise<void> => { for (let i = 0; i < 12 && (await p.state()).quest !== 'free'; i++) await p.answer(); expect((await p.state()).quest).toBe('free'); };

test('the weakest thing is suggested with its reason, and the route stays through a reload', async ({ page }) => {
  const p = await village(page, { learn: sums(`${WATER} write`) });
  await open(p);
  await expect(first(page)).toContainText('Viết chữ “nước” vào giếng');
  await expect(first(page)).toContainText('Bạn nghe hiểu chữ “nước” rồi. Thử tự viết nó ra.');
  await expect(first(page)).toContainText('khoảng 3 phút');
  // No reason shows the characters an activity asks for.
  expect(await first(page).innerText()).not.toMatch(/[㐀-鿿]/);
  const before = await route(p);
  expect(before.items).toHaveLength(3);
  await reload(p); await open(p);
  expect(await route(p)).toEqual(before);

  // Begun, then left by a reload: it is offered again, the same variant.
  await first(page).locator('[data-mission="village.water.write"]').click(); await p.wait(5);
  expect((await p.state()).pad).toBeTruthy();
  await reload(p); await open(p);
  await expect(first(page)).toContainText('Bạn đang làm dở.');
  await expect(first(page).locator('[data-mission]')).toHaveText('Làm tiếp');
  await first(page).locator('[data-mission]').click(); await p.wait(5);
  await finish(p);
  expect((await route(p)).items.find(x => x.mission === 'village.water.write')!.status).toBe('done');
  await open(p);
  await expect(first(page).locator('[data-mission="village.water.write"]')).toHaveCount(0);
  expect(p.errors).toEqual([]);
});

test('until it is turned on, the route is chosen and kept but not shown', async ({ page }) => {
  const p = await village(page, { learn: sums(`${WATER} write`) }, { hidden: true });
  await open(p);
  await expect(first(page)).toHaveCount(0);
  await expect(page.locator('[data-pick]')).toHaveCount(4);
  expect((await route(p)).items[0].mission).toBe('village.water.write');
  expect(p.errors).toEqual([]);
});

test('a suggestion can be passed over, and the story is always open', async ({ page }) => {
  const p = await village(page, { learn: sums(`${TEA} read`), boss_open: '1', boss_done: '1', boss: 'bo_end' });
  await open(p);
  await expect(first(page)).toContainText('Đọc biển hiệu trong làng');
  await first(page).locator('#pathSkip').click();
  await expect(first(page)).not.toContainText('Đọc biển hiệu trong làng\n');
  expect((await route(p)).items.find(x => x.mission === 'village.signs.read')!.status).toBe('skipped');
  await expect(page.locator('#pathStory')).toBeVisible();
  await page.locator('#pathStory').click();
  for (let i = 0; i < 20 && (await p.state()).quest === 'free'; i++) await p.wait(40);
  expect((await p.state()).quest).toBe('pc_intro');
  expect(p.errors).toEqual([]);
});

test('a five minute day is shorter', async ({ page }) => {
  const p = await village(page, { learn: sums(''), path_goal: 'writing', path_minutes: '5' });
  await open(p);
  await expect(first(page)).toContainText('Viết chữ “nước” vào giếng');
  expect((await route(p)).items.length).toBeLessThan(3);
  await page.getByRole('button', { name: '30 phút' }).click();
  expect((await route(p)).items).toHaveLength(3);
  expect(p.errors).toEqual([]);
});

test('a player with no history is offered the check or the story, and no weakness', async ({ page }) => {
  const p = await village(page, {});
  await open(p);
  await expect(first(page)).toContainText('Bắt đầu thế nào?');
  await expect(page.locator('#pathCheck')).toBeVisible();
  await expect(page.locator('[data-pick]')).toHaveCount(4);
  expect(p.errors).toEqual([]);
});

for (const [name, size] of [['desktop', { width: 1280, height: 720 }], ['phone', { width: 360, height: 640 }]] as const) test(`the suggestion can be reached on a ${name}`, async ({ page }) => {
  await page.setViewportSize(size);
  const p = await village(page, { learn: sums(`${WATER} listen`) });
  await open(p);
  await p.page.screenshot({ path: `${process.env.EVIDENCE ?? 'test-results/shots'}/route-${name}.jpg` });
  const go = first(page).locator('[data-mission]'), r = (await go.boundingBox())!;
  // The one recommended action is on the first screen, without scrolling.
  expect(r.y + r.height).toBeLessThanOrEqual(size.height);
  expect(r.height).toBeGreaterThanOrEqual(40);
  await go.focus(); await page.keyboard.press('Enter');
  await expect(page.locator('#path')).toBeHidden();
  expect(p.errors).toEqual([]);
});
