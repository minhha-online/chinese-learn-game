// P3.2 (docs/word-review-plan.md): “Tea for Two”, an optional errand of the village, on for everyone (?tea=off hides it).
import { expect, test, type Page } from '@playwright/test';
import { KEY, Player } from './player';
import { putSave, record } from './saves';
import { alone } from './walks';

const WATER = 'hsk1_0193', TEA = 'hsk1_0017', DAY = 99999;
/** At rest in the village after the well story, with nothing due. */
const village = (change: { lang?: string; due?: number; at?: object } = {}): object => ({ v: 1, lang: change.lang ?? 'vi', day: DAY, at: { square: 'free', here: 'square', ...change.at }, gates: [], skills: { listen: '', read: '', write: '' }, words: { [WATER]: record({ due: change.due ?? DAY }), [TEA]: record({ due: DAY }) } });
const PHONE = { width: 360, height: 640 };

async function setUp(page: Page, query = '&tea=on', save: object = village()): Promise<Player> {
  await putSave(page, save);
  const p = new Player(page);
  await p.open(alone(`scene=play&render=cheap${query}`));
  await p.wait(40);
  return p;
}
/** All the save holds of learning and of the story: an errand may change none of it. book_tip only says that the book's tip was
 *  seen, as any first step away from rest does. */
const kept = (p: Player): Promise<object> => p.page.evaluate(k => { const s = JSON.parse(localStorage.getItem(k)!), { book_tip, ...at } = s.at; return { words: s.words, at, gates: s.gates, skills: s.skills, practice: s.practice, favorites: s.favorites }; }, KEY);
const quest = async (p: Player): Promise<string> => (await p.state()).quest;
const invite = (page: Page) => page.locator('#panel .aside button', { hasText: /Giúp pha trà|Help with tea/ });
const button = (page: Page, name: string) => page.locator('#btns button', { hasText: name });
const heard = (page: Page): Promise<string[]> => page.evaluate(() => (window.game!.events as string[]).filter(e => /^(say|novoice)/.test(e)));
const walkTo = async (p: Player, id: string): Promise<void> => p.walkTo((await p.state()).targets.findIndex(t => t.id === id));

test('switched off, there is no invitation and no cup', async ({ page }) => {
  const p = await setUp(page, '');
  await expect(invite(page)).toHaveCount(0);
  expect((await p.state()).targets.map(t => t.id)).not.toContain('teacups');
  await expect(page.locator('#say')).not.toContainText('Hai chén');
  expect(p.errors).toEqual([]);
});

for (const [name, viewport, lang] of [['desktop', { width: 1280, height: 720 }, 'en'], ['phone', PHONE, 'vi']] as const) {
  test(`walking to the well and the tea stall finishes the errand and writes nothing (${name})`, async ({ page }) => {
    await page.setViewportSize(viewport);
    const p = await setUp(page, '&tea=on', village({ lang }));
    const before = await kept(p);
    await p.shot(`p32-offer-${name}`);
    await invite(page).click();
    await p.wait(100);
    expect(await quest(p)).toBe('walk_tea1');
    expect((await heard(page)).at(-1)).toBe('say 水');
    await p.shot(`p32-water-${name}`);
    // A wrong turn says why, asks again and keeps every place.
    await walkTo(p, 'buns');
    expect(await quest(p)).toBe('walk_tea1');
    await expect(page.locator('#msg')).toContainText(lang === 'en' ? 'Pigsy' : 'Bát Giới');
    expect((await p.state()).targets.map(t => t.id).sort()).toEqual(['buns', 'tea', 'well']);
    await walkTo(p, 'well');
    expect(await quest(p)).toBe('walk_tea2');
    await p.wait(100);
    expect((await heard(page)).at(-1)).toBe('say 茶');
    await p.shot(`p32-tea-${name}`);
    await walkTo(p, 'tea');
    expect(await quest(p)).toBe('walk_tea_done');
    await p.wait(100);
    await p.shot(`p32-done-${name}`);
    await p.key('Enter');
    expect(await quest(p)).toBe('free');
    // Once a visit is enough.
    await expect(invite(page)).toHaveCount(0);
    expect(await kept(p)).toEqual(before);
    expect((await heard(page)).filter(e => e.startsWith('novoice'))).toEqual([]);
    expect(p.errors).toEqual([]);
  });
}

test('a finger can walk the errand on a phone, and sees all three places', async ({ browser }) => {
  const context = await browser.newContext({ viewport: PHONE, hasTouch: true }), page = await context.newPage();
  const p = await setUp(page);
  await invite(page).tap();
  for (const id of ['well', 'tea']) {
    await p.wait(150);
    const s = await p.state(), at = s.targets.find(t => t.id === id)!.at!;
    const low = await page.evaluate(() => document.getElementById('panel')!.getBoundingClientRect().top);
    for (const t of s.targets) expect(t.at!.x > 10 && t.at!.x < PHONE.width - 10 && t.at!.y > 60 && t.at!.y < low, `${t.id} at ${JSON.stringify(t.at)}`).toBe(true);
    await page.touchscreen.tap(at.x, at.y);
    for (let i = 0; i < 20 && (await quest(p)) === s.quest; i++) await p.wait(30);
  }
  expect(await quest(p)).toBe('walk_tea_done');
  expect(p.errors).toEqual([]);
  await context.close();
});

test('with a button for each place the errand is done without walking, and “Back” returns to where it began', async ({ page }) => {
  await page.setViewportSize(PHONE);
  const p = await setUp(page);
  const before = await kept(p), from = await p.state();
  await invite(page).click();
  await button(page, 'Không đi bộ').click();
  await p.shot('p32-buttons-phone');
  await button(page, 'Bánh bao').click();
  await p.wait(5);
  expect(await quest(p)).toBe('walk_tea1');
  await button(page, 'Giếng').click();
  await p.wait(5);
  await button(page, 'Không đi bộ').waitFor({ state: 'detached' }).catch(() => {});
  await button(page, 'Quán trà').click();
  await p.wait(5);
  expect(await quest(p)).toBe('walk_tea_done');
  await button(page, 'Về chỗ cũ').click();
  await p.wait(5);
  expect(await p.state()).toMatchObject({ quest: 'free', x: from.x, z: from.z });
  expect(await kept(p)).toEqual(before);
  expect(p.errors).toEqual([]);
});

test('“Not now” leaves at either step, the player is back where they were and the invitation stays', async ({ page }) => {
  const p = await setUp(page);
  const from = await p.state();
  for (const steps of [0, 1]) {
    await invite(page).click();
    await p.wait(5);
    if (steps) await walkTo(p, 'well');
    await p.key('KeyN');
    expect(await p.state()).toMatchObject({ quest: 'free', x: from.x, z: from.z });
    await expect(invite(page)).toHaveCount(1);
  }
  expect(p.errors).toEqual([]);
});

test('a reload during the errand ends it and starts at rest in the village', async ({ page }) => {
  const p = await setUp(page);
  await invite(page).click();
  await walkTo(p, 'well');
  await page.reload();
  await expect.poll(() => page.evaluate(() => typeof window.game?.step), { timeout: 15_000 }).toBe('function');
  await p.wait(5);
  expect(await quest(p)).toBe('free');
  await expect(invite(page)).toHaveCount(1);
});

test('with the sound off the word is there to read', async ({ page }) => {
  const p = await setUp(page, '&tea=on', village({ lang: 'en' }));
  await p.key('KeyM');
  await invite(page).click();
  await p.wait(5);
  await expect(page.locator('#say')).toContainText('shuǐ');
  await expect(page.locator('#say svg[aria-label="水"]')).toHaveCount(1);
});

test('a due word turns the order round and offers its review, which alone is not marked', async ({ page }) => {
  const p = await setUp(page, '&tea=on', village({ due: 1 }));
  const before = await kept(p);
  await invite(page).click();
  await p.wait(100);
  expect((await heard(page)).at(-1)).toBe('say 茶');
  await walkTo(p, 'tea');
  await walkTo(p, 'well');
  await button(page, 'Ôn 水 và 茶').click();
  await expect(page.locator('#book ul.words li')).toHaveCount(2);
  await page.locator('#book button.shut').click();
  await p.wait(5);
  expect(await quest(p)).toBe('free');
  expect(await kept(p)).toEqual(before);
  expect(p.errors).toEqual([]);
});

test('an escaped word comes before the errand', async ({ page }) => {
  const save = village() as { words: Record<string, object> };
  save.words.hsk1_0008 = record({ escaped: true });
  const p = await setUp(page, '&tea=on', save);
  expect((await p.state()).targets.map(t => t.id)).toContain('run');
  expect((await p.state()).targets[0].id).toBe('run');
  await expect(page.locator('#say')).not.toContainText('Hai chén');
});

test('the errand is not offered once the well’s secret is open', async ({ page }) => {
  const p = await setUp(page, '&tea=on', village({ at: { mountain: 'done', market: 'done' } }));
  await expect(invite(page)).toHaveCount(0);
  expect(p.errors).toEqual([]);
});

// P3.4: the two ways to be compared, and what the observer reads at the end.
test('?way=buttons starts with the buttons, and ?pilot=1 shows what was counted', async ({ page }) => {
  await page.setViewportSize(PHONE);
  const p = await setUp(page, '&tea=on&way=buttons&pilot=1');
  await invite(page).click();
  await p.wait(5);
  expect((await p.state()).targets).toEqual([]);
  await button(page, 'Giếng').click();
  await p.wait(5);
  await button(page, 'Quán trà').click();
  await p.wait(5);
  await expect(page.locator('#say')).toContainText('0 lần nhầm chỗ, 0 lần đổi cách');
  await p.shot('p34-score-phone');
});
