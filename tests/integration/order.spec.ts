// P10.1 (docs/word-review-plan.md): minding the bun stall, on for everyone (?order=off hides it).
import { expect, test, type Page } from '@playwright/test';
import { KEY, Player } from './player';
import { putSave, record } from './saves';
import { alone } from './walks';

const BUN = 'hsk1_0008', DAY = 99999;
const village = (lang = 'vi'): object => ({ v: 1, lang, day: DAY, at: { square: 'free', here: 'square' }, gates: [], skills: { listen: '', read: '', write: '' }, words: { [BUN]: record({ due: DAY }) } });
const PHONE = { width: 360, height: 640 };

async function setUp(page: Page, query = '&order=on', save: object = village()): Promise<Player> {
  await putSave(page, save);
  const p = new Player(page);
  await p.open(alone(`scene=play&render=cheap${query}`));
  await p.wait(40);
  return p;
}
/** All the save holds: the stall may change none of learning or the story. */
const kept = (p: Player): Promise<object> => p.page.evaluate(k => { const s = JSON.parse(localStorage.getItem(k)!), { book_tip, ...at } = s.at; return { words: s.words, at, gates: s.gates, skills: s.skills, practice: s.practice, favorites: s.favorites }; }, KEY);
const quest = async (p: Player): Promise<string> => (await p.state()).quest;
const button = (page: Page, name: RegExp) => page.locator('#btns button', { hasText: name });
const aside = (page: Page, name: RegExp) => page.locator('#panel .aside button', { hasText: name });
const panel = (page: Page): Promise<string> => page.locator('#panel').innerText();
const heard = (page: Page): Promise<string[]> => page.evaluate(() => (window.game!.events as string[]).filter(e => /^(say|novoice)/.test(e)));

test('no stall until it is asked for', async ({ page }) => {
  const p = await setUp(page, '');
  expect((await p.state()).targets.map(t => t.id)).not.toContain('order');
  await expect(aside(page, /Bán bánh bao/)).toHaveCount(0);
});

for (const [name, size] of [['a computer', { width: 1280, height: 720 }], ['a phone', PHONE]] as const)
  test(`too few, too many, then right, and the next buyer, on ${name}`, async ({ page }) => {
    await page.setViewportSize(size);
    const p = await setUp(page);
    const before = await kept(p);
    await aside(page, /Bán bánh bao/).click();
    expect(await quest(p)).toBe('walk_order');
    expect((await heard(page)).at(-1)).toContain('我要两个包子');
    await button(page, /Đưa cho khách/).click();
    expect(await panel(page)).toContain('Giỏ còn trống');
    await button(page, /Thêm/).click();
    await button(page, /Đưa cho khách/).click();
    expect(await panel(page)).toContain('Khách cần nhiều hơn');
    await button(page, /Thêm/).click();
    await button(page, /Thêm/).click();
    await button(page, /Đưa cho khách/).click();
    expect(await panel(page)).toContain('Nhiều quá');
    await p.wait(60); await p.look();
    await page.screenshot({ path: `test-results/shots/order-three-${size.width}.png` });
    await button(page, /Bớt ra/).click();
    await button(page, /Đưa cho khách/).click();
    expect(await panel(page)).toContain('Ông cảm ơn');
    await p.wait(20); await p.look();
    await page.screenshot({ path: `test-results/shots/order-served-${size.width}.png` });
    // Handed over once: there is nothing more to hand.
    await expect(button(page, /Đưa cho khách/)).toHaveCount(0);
    await button(page, /Khách tiếp theo/).click();
    expect((await heard(page)).at(-1)).toContain('我要一个包子');
    await button(page, /Thêm/).click();
    await button(page, /Đưa cho khách/).click();
    expect(await panel(page)).toContain('Cảm ơn');
    await button(page, /Nghỉ bán/).click();
    expect(await quest(p)).toBe('free');
    expect(await kept(p)).toEqual(before);
    expect(p.errors).toEqual([]);
  });

test('by keys, stopped halfway and begun again with an empty basket', async ({ page }) => {
  const p = await setUp(page, '&order=on&lang=en', village('en'));
  await aside(page, /Sell buns/).click();
  await page.keyboard.press('KeyR'); await p.wait(5);
  expect(await panel(page)).toContain('basket is empty');
  for (let i = 0; i < 6; i++) { await page.keyboard.press('KeyG'); await p.wait(3); }
  expect(await panel(page)).toContain('basket is full');
  await page.keyboard.press('KeyB'); await p.wait(5);
  expect(await quest(p)).toBe('free');
  await aside(page, /Sell buns/).click();
  expect(await panel(page)).toContain('in the basket: 0');
  await page.keyboard.press('KeyG'); await p.wait(3);
  await page.keyboard.press('KeyG'); await p.wait(3);
  await page.keyboard.press('KeyV'); await p.wait(5);
  expect(await panel(page)).toContain('Thank you');
  expect(p.errors).toEqual([]);
});
