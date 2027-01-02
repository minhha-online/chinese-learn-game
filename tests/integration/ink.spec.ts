// P11.2 (docs/word-review-plan.md): the ink companion in the player's room, on for everyone (?ink=off hides it).
import { expect, test, type Page } from '@playwright/test';
import { KEY, Player } from './player';
import { putSave, record } from './saves';
import { alone } from './walks';

const DAY = 99999, EARNED = 'companion.creature,companion.seed';
const village = (at: Record<string, string> = {}, lang = 'vi'): object => ({ v: 1, lang, day: DAY, at: { square: 'free', here: 'square', companion: EARNED, ...at }, gates: [], skills: { listen: '', read: '', write: '' }, words: { hsk1_0017: record({ due: DAY }) } });
const PHONE = { width: 360, height: 640 };

async function setUp(page: Page, query = '&ink=on&home=on', save: object = village()): Promise<Player> {
  await putSave(page, save);
  const p = new Player(page);
  await p.open(alone(`scene=play&render=cheap${query}`));
  await p.wait(40);
  return p;
}
type Saved = { words: object; at: Record<string, string>; gates: object; skills: object };
const saved = (p: Player): Promise<Saved> => p.page.evaluate(k => JSON.parse(localStorage.getItem(k)!), KEY);
/** All the save holds of learning and of the story, with the look's own key and who was greeted left out. */
const kept = async (p: Player): Promise<object> => { const { words, at, gates, skills } = await saved(p), { book_tip, ink_look, greet_met, greet_said, ...rest } = at; return { words, at: rest, gates, skills }; };
const quest = async (p: Player): Promise<string> => (await p.state()).quest;
const button = (page: Page, name: RegExp) => page.locator('#btns button', { hasText: name });
const aside = (page: Page, name: RegExp) => page.locator('#panel .aside button', { hasText: name });
const panel = (page: Page): Promise<string> => page.locator('#panel').innerText();
const heard = (page: Page): Promise<string[]> => page.evaluate(() => (window.game!.events as string[]).filter(e => /^(say|novoice)/.test(e)));
const ink = (page: Page) => page.locator('.x03friend .u07');
const look = (page: Page) => ink(page).getAttribute('data-form');
async function goHome(p: Player, name = /Về nhà/): Promise<void> { await aside(p.page, name).click(); await p.wait(10); }

test('without its switch the room has no companion', async ({ page }) => {
  const p = await setUp(page, '&home=on');
  await goHome(p);
  await expect(aside(page, /bạn mực|Bạn mực/)).toHaveCount(0);
  await expect(ink(page)).toHaveCount(0);
});

for (const [name, size] of [['a computer', { width: 1280, height: 720 }], ['a phone', PHONE]] as const)
  test(`greet it, find what it asks for and change its look, on ${name}`, async ({ page }) => {
    await page.setViewportSize(size);
    const p = await setUp(page);
    const before = await kept(p);
    await goHome(p);
    await expect(ink(page)).toBeVisible();
    expect(await look(page)).toBe('creature');
    await aside(page, /Chào bạn mực/).click();
    expect((await heard(page)).at(-1)).toContain('你好');
    await aside(page, /Đổi dáng/).click();
    await p.wait(5);
    expect(await look(page)).toBe('seed');
    expect((await saved(p)).at.ink_look).toBe('seed');
    await aside(page, /nhờ tìm đồ/).click();
    expect(await quest(p)).toBe('walk_home_find');
    expect((await heard(page)).at(-1)).toContain('椅子在哪儿');
    await button(page, /Cửa sổ/).click();
    expect(await panel(page)).toContain('Không phải cái đó');
    await button(page, /Cái ghế/).click();
    expect(await panel(page)).toContain('Đúng rồi');
    await p.wait(30); await p.look();
    await page.screenshot({ path: `test-results/shots/ink-${size.width}.png` });
    await button(page, /Hỏi nữa đi/).click();
    expect((await heard(page)).at(-1)).toContain('窗户在哪儿');
    await button(page, /Xong/).click();
    expect(await quest(p)).toBe('walk_home');
    await button(page, /Ra ngoài/).click();
    expect(await quest(p)).toBe('free');
    expect(await kept(p)).toEqual(before);
    expect(p.errors).toEqual([]);
  });

test('a hidden companion, or a short screen, leaves the room as usable', async ({ page }) => {
  await page.setViewportSize({ width: 800, height: 420 });
  const p = await setUp(page, '&ink=on&home=on', village({ keep_tile: '20' }));
  await goHome(p);
  await expect(ink(page)).toBeHidden();
  await button(page, /^Trên bàn/).click();
  expect((await saved(p)).at.home_tile).toBe('table');
  expect(p.errors).toEqual([]);
});

test('the hide setting holds, and the chosen look stays', async ({ page }) => {
  const p = await setUp(page, '&ink=on&home=on&lang=en', village({ companion_hidden: '1', ink_look: 'seed' }, 'en'));
  await goHome(p, /Home/);
  await expect(ink(page)).toHaveCount(0);
  await expect(aside(page, /ink spirit|look/)).toHaveCount(0);
  expect((await saved(p)).at.ink_look).toBe('seed');
  await button(page, /Go outside/).click();
  expect(await quest(p)).toBe('free');
  expect(p.errors).toEqual([]);
});
