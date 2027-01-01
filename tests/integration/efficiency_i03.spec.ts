// I03 (docs/efficiency/i03/handoff.md): a lantern by the book, while the player rests in the village, with a talk at the
// market, a secret and a short rematch, each switched off until asked for. The story stays exactly where it was.
import { expect, test, type Page } from '@playwright/test';
import { KEY, Player } from './player';
import { putSave, record } from './saves';

// 八, 大 and 本 are words of the fight; 水 and 茶 are read by the well's clues.
const WORDS = ['hsk1_0003', 'hsk1_0024', 'hsk1_0010', 'hsk1_0193', 'hsk1_0017'];
const ON = '&talk=on&quest=on&rematch=on';
const village = { v: 1, lang: 'vi', day: 99999, at: { square: 'free', here: 'square', mountain: 'done', house: 'done', market: 'done', boss_done: '1' }, gates: [], skills: { listen: '', read: '', write: '' }, words: Object.fromEntries(WORDS.map(id => [id, record({ due: 2 })])) };

async function setUp(page: Page, query: string, save: object = village): Promise<Player> {
  await putSave(page, save);
  const p = new Player(page);
  await p.open(`scene=play&render=cheap${query}`);
  await p.wait(40);
  return p;
}
const kept = (p: Player) => p.page.evaluate(k => { const s = JSON.parse(localStorage.getItem(k)!); return { words: s.words, at: s.at, gates: s.gates, skills: s.skills }; }, KEY);
const where = async (p: Player) => { const s = await p.state(); return [s.quest, s.x, s.z]; };
const lantern = (page: Page) => page.locator('#bExtras');
const extra = (page: Page, id: string) => page.locator(`#book [data-extra="${id}"]`);

test('without the switches there is no lantern', async ({ page }) => {
  const p = await setUp(page, '');
  await expect(lantern(page)).toBeHidden();
  expect(p.errors).toEqual([]);
});

test('nothing is offered to a player who has finished nothing', async ({ page }) => {
  const p = await setUp(page, ON, { ...village, at: { square: 'free', here: 'square' }, words: {} });
  await expect(lantern(page)).toBeHidden();
  expect(p.errors).toEqual([]);
});

for (const [name, viewport] of [['desktop', { width: 1280, height: 720 }], ['phone', { width: 360, height: 640 }]] as const) {
  test(`a talk and a secret, and the village as it was (${name})`, async ({ page }) => {
    await page.setViewportSize(viewport);
    const p = await setUp(page, ON);
    const before = await kept(p), there = await where(p);
    await expect(lantern(page)).toBeVisible();
    await p.shot(`i03-lantern-${name}`);
    await lantern(page).click();
    await p.shot(`i03-menu-${name}`);
    await extra(page, 'night-meal').click();
    for (const id of ['ask_egg', 'haggle', 'buy_egg']) await page.locator(`#book .e04 [data-choice="${id}"]`).click();
    await expect(page.locator('#book .e04 .e04-other .e04-zh')).toHaveText('谢谢！再见！');
    await p.shot(`i03-talk-${name}`);
    // The story waits while the window is open.
    await p.wait(40);
    await page.locator('#book button.backTo').click();

    await extra(page, 'water-and-tea').click();
    await page.locator('#book .e07 [data-action="discover"]').click();
    await expect(page.locator('#book .e07 .e07-zh')).toHaveText('哪里有水？');
    await page.locator('#book .e07 [data-place="well"]').click();
    await page.locator('#book .e07 [data-action="next"]').click();
    await page.locator('#book .e07 [data-place="tea-stall"]').click();
    await expect(page.locator('#book .extras > p.note')).toContainText('cái giếng');
    await p.shot(`i03-quest-${name}`);
    // The old tree's words are not met: its secret is not offered.
    await page.locator('#book button.backTo').click();
    await expect(extra(page, 'old-tree')).toHaveCount(0);
    await page.locator('#book button.shut').click();
    await expect(page.locator('#book')).not.toBeVisible();

    await p.wait(5);
    expect(await where(p)).toEqual(there);
    expect(await kept(p)).toEqual(before);
    expect(p.errors).toEqual([]);
  });
}

test('a rematch of three questions keeps every word', async ({ page }) => {
  const p = await setUp(page, '&rematch=on');
  const before = await kept(p), there = await where(p);
  await lantern(page).click();
  await extra(page, 'rematch').click();
  const asked: string[] = [];
  for (let i = 0; i < 3; i++) {
    const card = page.locator('#book .card.drill');
    await expect(page.locator('#book h2')).toHaveText(`Đấu lại ${i + 1}/3`);
    asked.push((await card.getAttribute('data-asks'))!);
    if (i === 0) await p.shot('i03-rematch');
    const next = page.locator('#book button.on');
    if (asked[i] === 'write') for (let k = 0; k < 60 && !await next.count(); k++) await page.locator('#book button.hint').click();
    else await page.locator('#book [data-choice][data-answer]').click();
    await next.click();
  }
  expect(asked).toHaveLength(3);
  await expect(page.locator('#book .extras')).toContainText('vẫn còn nguyên');
  await page.keyboard.press('Escape');
  await p.wait(5);
  expect(await where(p)).toEqual(there);
  const after = await kept(p);
  expect(Object.keys(after.words)).toEqual(Object.keys(before.words));
  expect(after).toMatchObject({ words: before.words, skills: before.skills, gates: before.gates });
  // Only what every exercise of the book writes is new.
  const { learn, recent, ribbons, ribbon_day, ...at } = after.at;
  expect(at).toEqual(before.at);
  expect(p.errors).toEqual([]);
});
