// P11.1 (docs/word-review-plan.md): a room to put the painted tile in, on for everyone (?home=off hides it).
import { expect, test, type Page } from '@playwright/test';
import { KEY, Player } from './player';
import { putSave, record } from './saves';
import { alone } from './walks';

const DAY = 99999;
const village = (at: Record<string, string> = {}, lang = 'vi'): object => ({ v: 1, lang, day: DAY, at: { square: 'free', here: 'square', ...at }, gates: [], skills: { listen: '', read: '', write: '' }, words: { hsk1_0017: record({ due: DAY }) } });
const PHONE = { width: 360, height: 640 };

async function setUp(page: Page, query = '&home=on', save: object = village({ keep_tile: '20' })): Promise<Player> {
  await putSave(page, save);
  const p = new Player(page);
  await p.open(alone(`scene=play&render=cheap${query}`));
  await p.wait(40);
  return p;
}
type Saved = { words: object; at: Record<string, string>; gates: object; skills: object };
const saved = (p: Player): Promise<Saved> => p.page.evaluate(k => JSON.parse(localStorage.getItem(k)!), KEY);
/** All the save holds of learning and of the story, with the room's own key and who was greeted left out. */
const kept = async (p: Player): Promise<object> => { const { words, at, gates, skills } = await saved(p), { book_tip, home_tile, greet_met, greet_said, ...rest } = at; return { words, at: rest, gates, skills }; };
const quest = async (p: Player): Promise<string> => (await p.state()).quest;
const button = (page: Page, name: RegExp) => page.locator('#btns button', { hasText: name });
const aside = (page: Page, name: RegExp) => page.locator('#panel .aside button', { hasText: name });
const panel = (page: Page): Promise<string> => page.locator('#panel').innerText();
const heard = (page: Page): Promise<string[]> => page.evaluate(() => (window.game!.events as string[]).filter(e => /^(say|novoice)/.test(e)));

test('no room until it is asked for', async ({ page }) => {
  const p = await setUp(page, '');
  expect((await p.state()).targets.map(t => t.id)).not.toContain('home-door');
  await expect(aside(page, /Về nhà/)).toHaveCount(0);
});

for (const [name, size] of [['a computer', { width: 1280, height: 720 }], ['a phone', PHONE]] as const)
  test(`the tile is put out, moved, undone, put away and found again, on ${name}`, async ({ page }) => {
    await page.setViewportSize(size);
    const p = await setUp(page);
    const before = await kept(p);
    await aside(page, /Về nhà/).click();
    expect(await quest(p)).toBe('walk_home');
    await button(page, /^Trên bàn/).click();
    expect((await saved(p)).at.home_tile).toBe('table');
    expect((await heard(page)).at(-1)).toContain('花在桌子上面');
    await p.wait(60); await p.look();
    await page.screenshot({ path: `test-results/shots/home-table-${size.width}.png` });
    await button(page, /Cạnh cửa sổ/).click();
    await p.wait(30); await p.look();
    await page.screenshot({ path: `test-results/shots/home-window-${size.width}.png` });
    await button(page, /Dưới ghế/).click();
    await p.wait(30); await p.look();
    await page.screenshot({ path: `test-results/shots/home-chair-${size.width}.png` });
    await button(page, /Hoàn tác/).click();
    expect((await saved(p)).at.home_tile).toBe('window');
    await button(page, /Cất vào hộp/).click();
    expect((await saved(p)).at.home_tile).toBeUndefined();
    expect((await saved(p)).at.keep_tile).toBe('20');
    await button(page, /Dưới ghế/).click();
    await button(page, /Ra ngoài/).click();
    expect(await quest(p)).toBe('free');
    // Found as it was left, after a reload.
    await page.reload();
    await p.open(alone('scene=play&render=cheap&home=on'));
    await p.wait(40);
    expect((await saved(p)).at.home_tile).toBe('chair');
    await aside(page, /Về nhà/).click();
    expect(await panel(page)).toContain('dưới ghế');
    await button(page, /Ra ngoài/).click();
    expect(await kept(p)).toEqual(before);
    expect(p.errors).toEqual([]);
  });

test('by keys and by a tap on a place, and a place no longer known leaves the tile in its box', async ({ page }) => {
  const p = await setUp(page, '&home=on&lang=en', village({ keep_tile: '20', home_tile: 'attic' }, 'en'));
  await aside(page, /Home/).click();
  expect(await panel(page)).toContain('Where shall the painted tile go');
  await p.wait(60);
  const at = (await p.state()).targets.find(t => t.id === 'home-table')!.at!;
  await page.mouse.click(at.x, at.y);
  for (let i = 0; i < 40 && (await saved(p)).at.home_tile !== 'table'; i++) await p.wait(30);
  expect((await saved(p)).at.home_tile).toBe('table');
  await page.keyboard.press('Digit2'); await p.wait(5);
  expect((await saved(p)).at.home_tile).toBe('window');
  await page.keyboard.press('KeyN'); await p.wait(5);
  expect((await saved(p)).at.home_tile).toBeUndefined();
  await page.keyboard.press('KeyR'); await p.wait(5);
  expect((await saved(p)).at.home_tile).toBe('window');
  await page.keyboard.press('KeyB'); await p.wait(5);
  expect(await quest(p)).toBe('free');
  expect(p.errors).toEqual([]);
});

test('without a tile the room says where to find one', async ({ page }) => {
  const p = await setUp(page, '&home=on', village());
  await aside(page, /Về nhà/).click();
  expect(await panel(page)).toContain('tấm biển cũ');
  await expect(button(page, /Trên bàn/)).toHaveCount(0);
  await button(page, /Ra ngoài/).click();
  expect(await quest(p)).toBe('free');
  expect(p.errors).toEqual([]);
});
