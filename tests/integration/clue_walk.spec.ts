// P3.3 (docs/word-review-plan.md): the lantern's clues walked to in the real village, on for everyone (?clues=off hides it).
import { expect, test, type Page } from '@playwright/test';
import { KEY, Player } from './player';
import { putSave, record } from './saves';
import { alone } from './walks';

// 水 and 茶 are read by the well's clues, 坐 and 树 by the old tree's.
const WORDS = ['hsk1_0193', 'hsk1_0017', 'hsk1_0297', 'hsk3_0339'];
const village = (lang = 'vi'): object => ({ v: 1, lang, day: 99999, at: { square: 'free', here: 'square', mountain: 'done', house: 'done', market: 'done' }, gates: [], skills: { listen: '', read: '', write: '' }, words: Object.fromEntries(WORDS.map(id => [id, record({ due: 99999 })])) });
const PHONE = { width: 360, height: 640 };

async function setUp(page: Page, query = '&clues=on', save: object = village()): Promise<Player> {
  await putSave(page, save);
  const p = new Player(page);
  await p.open(alone(`scene=play&render=cheap${query}`));
  await p.wait(40);
  return p;
}
/** What a walk may not change. The tree's daily question and its ribbons are among the flags of `at`; book_tip only says that
 *  the book's tip was seen. */
const kept = (p: Player): Promise<object> => p.page.evaluate(k => { const s = JSON.parse(localStorage.getItem(k)!), { book_tip, ...at } = s.at; return { words: s.words, at, gates: s.gates, skills: s.skills, practice: s.practice }; }, KEY);
const quest = async (p: Player): Promise<string> => (await p.state()).quest;
const where = async (p: Player) => { const s = await p.state(); return { x: s.x, z: s.z }; };
const ids = async (p: Player) => (await p.state()).targets.map(t => t.id).sort();
const walkTo = async (p: Player, id: string): Promise<void> => p.walkTo((await p.state()).targets.findIndex(t => t.id === id));
const button = (page: Page, name: string) => page.locator('#btns button', { hasText: name });
async function clue(page: Page, chain: 'water-and-tea' | 'old-tree'): Promise<void> {
  await page.locator('#bExtras').click();
  await page.locator(`#book [data-extra="${chain}"]`).click();
  await page.locator('#book .e07 [data-action="discover"]').click();
}
const walkThere = (page: Page) => page.locator('#book .e07 .e07-walk');

test('switched off, the window has only its place buttons', async ({ page }) => {
  const p = await setUp(page, '');
  await clue(page, 'water-and-tea');
  await expect(page.locator('#book .e07 [data-place="well"]')).toBeVisible();
  await expect(walkThere(page)).toHaveCount(0);
  expect(p.errors).toEqual([]);
});

for (const [name, viewport, lang] of [['desktop', { width: 1280, height: 720 }, 'en'], ['phone', PHONE, 'vi']] as const) {
  test(`the well's two clues are walked, one at a time, and nothing is written (${name})`, async ({ page }) => {
    await page.setViewportSize(viewport);
    const p = await setUp(page, '&clues=on', village(lang));
    const before = await kept(p), from = await where(p);
    await clue(page, 'water-and-tea');
    await walkThere(page).click();
    await p.wait(100);
    expect(await quest(p)).toBe('walk_clue');
    await expect(page.locator('#book')).not.toBeVisible();
    await expect(page.locator('#say.film svg[aria-label="水"]')).toHaveCount(1);
    await expect(page.locator('#say svg[aria-label="茶"]')).toHaveCount(0);
    await p.shot(`p33-clue-${name}`);
    // The tea stall first: the other way round from how the clues go.
    await walkTo(p, 'tea');
    expect(await quest(p)).toBe('walk_clue');
    await expect(page.locator('#msg')).toContainText(lang === 'en' ? 'Not here' : 'Không phải');
    await walkTo(p, 'well');
    expect(await quest(p)).toBe('walk_clue_found');
    await button(page, lang === 'en' ? 'Next clue' : 'Đầu mối tiếp').click();
    await p.wait(5);
    expect(await quest(p)).toBe('walk_clue');
    await expect(page.locator('#say svg[aria-label="茶"]')).toHaveCount(1);
    await walkTo(p, 'tea');
    expect(await quest(p)).toBe('walk_clue_done');
    await p.wait(60);
    await p.shot(`p33-done-${name}`);
    await button(page, lang === 'en' ? 'Back to where' : 'Về chỗ cũ').click();
    await p.wait(5);
    expect(await quest(p)).toBe('free');
    expect(await where(p)).toEqual(from);
    expect(await kept(p)).toEqual(before);
    expect(p.errors).toEqual([]);
  });
}

test('a finger walks a clue on a phone', async ({ browser }) => {
  const context = await browser.newContext({ viewport: PHONE, hasTouch: true }), page = await context.newPage();
  const p = await setUp(page);
  await clue(page, 'water-and-tea');
  await walkThere(page).tap();
  await p.wait(150);
  const at = (await p.state()).targets.find(t => t.id === 'well')!.at!;
  await page.touchscreen.tap(at.x, at.y);
  for (let i = 0; i < 20 && (await quest(p)) === 'walk_clue'; i++) await p.wait(30);
  expect(await quest(p)).toBe('walk_clue_found');
  expect(p.errors).toEqual([]);
  await context.close();
});

test('the bench is not in the village, so its clue keeps to the buttons; the old tree is walked to without its daily question', async ({ page }) => {
  const p = await setUp(page);
  const before = await kept(p);
  await clue(page, 'old-tree');
  await expect(walkThere(page)).toHaveCount(0);
  await page.locator('#book .e07 [data-place="bench"]').click();
  await page.locator('#book .e07 [data-action="next"]').click();
  await walkThere(page).click();
  await p.wait(5);
  expect(await quest(p)).toBe('walk_clue');
  expect(await ids(p)).toEqual(['old-tree', 'tea', 'well']);
  await walkTo(p, 'old-tree');
  expect(await quest(p)).toBe('walk_clue_done');
  await p.shot('p33-tree');
  await p.key('Enter');
  expect(await quest(p)).toBe('free');
  expect(await kept(p)).toEqual(before);
  // The tree still has today's question.
  await expect(page.getByRole('button', { name: /Nghe cây hỏi/ })).toBeVisible();
  expect(p.errors).toEqual([]);
});

test('the place buttons come back at the same clue when asked for', async ({ page }) => {
  const p = await setUp(page);
  await clue(page, 'water-and-tea');
  await walkThere(page).click();
  await walkTo(p, 'well');
  await button(page, 'Đầu mối tiếp').click();
  await p.wait(5);
  await button(page, 'Chọn bằng nút').click();
  await p.wait(5);
  await expect(page.locator('#book .e07 .e07-zh')).toHaveText('水可以做茶。');
  expect(await quest(p)).toBe('free');
  await page.locator('#book .e07 [data-place="tea-stall"]').click();
  await expect(page.locator('#book .extras > p.note')).toContainText('cái giếng');
  await page.locator('#book button.shut').click();
  await p.wait(5);
  expect(p.errors).toEqual([]);
});

test('a hint on the walk, “Not now” goes back, and a reload forgets the walk', async ({ page }) => {
  const p = await setUp(page);
  const from = await where(p);
  await clue(page, 'water-and-tea');
  await walkThere(page).click();
  await p.wait(5);
  await button(page, 'Gợi ý').click();
  await expect(page.locator('#say')).toContainText('Nơi dân làng lấy nước');
  await p.key('KeyN');
  expect(await quest(p)).toBe('free');
  expect(await where(p)).toEqual(from);
  await clue(page, 'water-and-tea');
  await walkThere(page).click();
  await page.reload();
  await expect.poll(() => page.evaluate(() => typeof window.game?.step), { timeout: 15_000 }).toBe('function');
  await p.wait(5);
  expect(await quest(p)).toBe('free');
  expect(p.errors).toEqual([]);
});
