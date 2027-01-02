// P9 (docs/word-review-plan.md): the old sign, the painted tile behind the old tree and the box that keeps it (?keepsake=on).
import { expect, test, type Page } from '@playwright/test';
import { KEY, Player } from './player';
import { putSave, record } from './saves';
import { alone } from './walks';

const DAY = 99999;
const village = (lang = 'vi', at: Record<string, string> = {}): object => ({ v: 1, lang, day: DAY, at: { square: 'free', here: 'square', ...at }, gates: [], skills: { listen: '', read: '', write: '' }, words: { hsk1_0017: record({ due: DAY }) } });
const PHONE = { width: 360, height: 640 };

async function setUp(page: Page, query = '&keepsake=on', save: object = village()): Promise<Player> {
  await putSave(page, save);
  const p = new Player(page);
  await p.open(alone(`scene=play&render=cheap${query}`));
  await p.wait(40);
  return p;
}
type Saved = { words: object; at: Record<string, string>; gates: object; skills: object };
const saved = (p: Player): Promise<Saved> => p.page.evaluate(k => JSON.parse(localStorage.getItem(k)!), KEY);
/** All the save holds of learning and of the story, with the keepsake's own key left out. */
const kept = async (p: Player): Promise<object> => { const { words, at, gates, skills } = await saved(p), { book_tip, keep_tile, ...rest } = at; return { words, at: rest, gates, skills }; };
const quest = async (p: Player): Promise<string> => (await p.state()).quest;
const button = (page: Page, name: RegExp) => page.locator('#btns button', { hasText: name });
const aside = (page: Page, name: RegExp) => page.locator('#panel .aside button', { hasText: name });
const panel = (page: Page): Promise<string> => page.locator('#panel').innerText();
const heard = (page: Page): Promise<string[]> => page.evaluate(() => (window.game!.events as string[]).filter(e => /^(say|novoice)/.test(e)));

/** Opens the journal from the book and gives back its box of keepsakes. */
async function box(page: Page) {
  await page.keyboard.press('KeyJ');
  await page.locator('#book button', { hasText: /Hành trình|Journey/ }).first().click();
  return page.locator('#book .keepsakes');
}
/** Taps a place in the world, turning the view until it is in sight. */
async function tap(p: Player, id: string): Promise<void> {
  const { page } = p, { width } = page.viewportSize()!;
  for (let i = 0; ; i++) {
    const at = (await p.state()).targets.find(t => t.id === id)!.at;
    const low = await page.evaluate(() => document.getElementById('panel')!.getBoundingClientRect().top - 40);
    if (at && at.x > 20 && at.x < width - 20 && at.y > 90 && at.y < low) { await page.mouse.click(at.x, at.y); break; }
    expect(i, `${id} never came into sight: ${JSON.stringify(at)}`).toBeLessThan(30);
    await page.mouse.move(width / 2, 150); await page.mouse.down(); await page.mouse.move(width / 2 - 50, 150, { steps: 4 }); await page.mouse.up();
    await p.wait(5);
  }
}
const arrive = async (p: Player, done: () => Promise<boolean>): Promise<void> => { for (let i = 0; i < 80 && !await done(); i++) await p.wait(30); };

test('no sign until it is asked for, and an old save has an empty box', async ({ page }) => {
  const p = await setUp(page, '');
  await expect(aside(page, /Tấm biển cũ/)).toHaveCount(0);
  await expect(await box(page)).toHaveCount(0);
  expect(p.errors).toEqual([]);
});

for (const [name, size] of [['a computer', { width: 1280, height: 720 }], ['a phone', PHONE]] as const)
  test(`read the sign, walk to the tile and keep it once, on ${name}`, async ({ page }) => {
    await page.setViewportSize(size);
    const p = await setUp(page);
    const before = await kept(p);
    await aside(page, /Tấm biển cũ/).click();
    expect(await quest(p)).toBe('walk_keep');
    await button(page, /Gợi ý/).click();
    expect(await panel(page)).toContain('phía sau cây cổ thụ');
    await p.wait(30); await p.look();
    await page.screenshot({ path: `test-results/shots/keep-clue-${size.width}.png` });
    // The wrong place first.
    await tap(p, 'well');
    await arrive(p, async () => (await panel(page)).includes('Không phải chỗ này'));
    expect(await quest(p)).toBe('walk_keep');
    await tap(p, 'behind-tree');
    await arrive(p, async () => await quest(p) === 'walk_keep_found');
    expect(await quest(p)).toBe('walk_keep_found');
    await p.wait(60); await p.look();
    await page.screenshot({ path: `test-results/shots/keep-found-${size.width}.png` });
    await button(page, /Cất vào hộp/).click();
    expect(await quest(p)).toBe('free');
    expect((await saved(p)).at.keep_tile).toBeTruthy();
    expect(await kept(p)).toEqual(before);
    // Once kept, the sign asks no more.
    await expect(aside(page, /Tấm biển cũ/)).toHaveCount(0);
    const keeps = await box(page);
    await expect(keeps).toContainText('Viên gạch hoa');
    await keeps.scrollIntoViewIfNeeded();
    await page.screenshot({ path: `test-results/shots/keep-box-${size.width}.png` });
    await keeps.locator('button', { hasText: 'Nghe' }).nth(1).click();
    expect((await heard(page)).at(-1)).toContain('树');
    expect(p.errors).toEqual([]);
  });

test('by keys, and left before keeping: nothing is saved and it can be done again', async ({ page }) => {
  const p = await setUp(page, '&keepsake=on&lang=en', village('en'));
  await aside(page, /The old sign/).click();
  await page.keyboard.press('KeyV'); await p.wait(5);
  await page.keyboard.press('Digit1'); await p.wait(5);
  expect(await panel(page)).toContain('Not here');
  await page.keyboard.press('Digit4'); await p.wait(5);
  expect(await quest(p)).toBe('walk_keep_found');
  await page.keyboard.press('KeyN'); await p.wait(5);
  expect(await quest(p)).toBe('free');
  expect((await saved(p)).at.keep_tile).toBeUndefined();
  await expect(aside(page, /The old sign/)).toHaveCount(1);
  expect(p.errors).toEqual([]);
});

test('a tile kept before stays in the box with the switch off', async ({ page }) => {
  const p = await setUp(page, '', village('vi', { keep_tile: '20' }));
  await expect(await box(page)).toContainText('Viên gạch hoa');
  await expect(aside(page, /Tấm biển cũ/)).toHaveCount(0);
  expect(p.errors).toEqual([]);
});
