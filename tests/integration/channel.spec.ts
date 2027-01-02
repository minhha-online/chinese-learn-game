// P8.1 (docs/word-review-plan.md): the dry channel by the village gate, on for everyone (?channel=off hides it).
import { expect, test, type Page } from '@playwright/test';
import { KEY, Player } from './player';
import { putSave, record } from './saves';
import { alone } from './walks';

const WATER = 'hsk1_0193', TEA = 'hsk1_0017', FIRE = 'hsk4_0309', DAY = 99999;
const village = (lang = 'vi', more: string[] = []): object => ({ v: 1, lang, day: DAY, at: { square: 'free', here: 'square' }, gates: [], skills: { listen: '', read: '', write: '' }, words: Object.fromEntries([WATER, TEA, ...more].map(w => [w, record({ due: DAY })])) });
const PHONE = { width: 360, height: 640 };

async function setUp(page: Page, query = '&channel=on', save: object = village()): Promise<Player> {
  await putSave(page, save);
  const p = new Player(page);
  await p.open(alone(`scene=play&render=cheap${query}`));
  await p.wait(40);
  return p;
}
/** All the save holds: the puzzle may change none of learning or the story. */
const kept = (p: Player): Promise<object> => p.page.evaluate(k => { const s = JSON.parse(localStorage.getItem(k)!), { book_tip, ...at } = s.at; return { words: s.words, at, gates: s.gates, skills: s.skills, practice: s.practice, favorites: s.favorites }; }, KEY);
const quest = async (p: Player): Promise<string> => (await p.state()).quest;
const button = (page: Page, name: RegExp) => page.locator('#btns button', { hasText: name });
const aside = (page: Page, name: RegExp) => page.locator('#panel .aside button', { hasText: name });
const panel = (page: Page): Promise<string> => page.locator('#panel').innerText();

test('the channel is not there until it is asked for', async ({ page }) => {
  const p = await setUp(page, '');
  expect((await p.state()).targets.map(t => t.id)).not.toContain('channel');
  await expect(aside(page, /Con mương/)).toHaveCount(0);
});

for (const [name, size] of [['a computer', { width: 1280, height: 720 }], ['a phone', PHONE]] as const)
  test(`water floats the boat, and it can be done again, on ${name}`, async ({ page }) => {
    await page.setViewportSize(size);
    const p = await setUp(page);
    const before = await kept(p);
    await aside(page, /Con mương/).click();
    expect(await quest(p)).toBe('walk_boat');
    await p.wait(40);
    await p.look();
    await page.screenshot({ path: `test-results/shots/channel-dry-${size.width}.png` });
    // 火 was never met, so it is not offered.
    await expect(button(page, /火/)).toHaveCount(0);
    await button(page, /茶/).click();
    await p.wait(60);
    expect(await panel(page)).toContain('đáy mương');
    // A wrong try leaves the puzzle open.
    await button(page, /水/).click();
    await p.wait(90);
    expect(await panel(page)).toContain('nổi lên');
    await p.look();
    await page.screenshot({ path: `test-results/shots/channel-full-${size.width}.png` });
    await button(page, /Làm lại/).click();
    await p.wait(60);
    expect(await panel(page)).toContain('khô như cũ');
    await button(page, /水/).click();
    await button(page, /Quay về/).click();
    expect(await quest(p)).toBe('free');
    expect(await kept(p)).toEqual(before);
    expect(p.errors).toEqual([]);
  });

test('the keys try, reset and leave, even while the water is still rising', async ({ page }) => {
  const p = await setUp(page, '&channel=on&lang=en', village('en', [FIRE]));
  const before = await kept(p);
  await aside(page, /The channel/).click();
  await page.keyboard.press('KeyH');
  await p.wait(10);
  expect(await panel(page)).toContain('Fire only dries');
  await page.keyboard.press('KeyG');
  await page.keyboard.press('KeyR');
  await page.keyboard.press('KeyG');
  await p.wait(5);
  await page.keyboard.press('KeyB');
  await p.wait(5);
  expect(await quest(p)).toBe('free');
  await aside(page, /The channel/).click();
  expect(await quest(p)).toBe('walk_boat');
  await page.keyboard.press('KeyB');
  await p.wait(5);
  expect(await quest(p)).toBe('free');
  expect(await kept(p)).toEqual(before);
  expect(p.errors).toEqual([]);
});

test('a tap on the channel walks there', async ({ page }) => {
  const p = await setUp(page);
  const at = (await p.state()).targets.find(t => t.id === 'channel')!.at!;
  await page.mouse.click(at.x, at.y);
  for (let i = 0; i < 40 && await quest(p) === 'free'; i++) await p.wait(30);
  expect(await quest(p)).toBe('walk_boat');
});

test('with the sound off and less motion the water still shows at once', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const p = await setUp(page, '&channel=on&mute=1');
  await aside(page, /Con mương/).click();
  await button(page, /水/).click();
  await p.wait(2);
  expect(await panel(page)).toContain('nổi lên');
  await p.look();
  await page.screenshot({ path: 'test-results/shots/channel-calm.png' });
  await button(page, /Quay về/).click();
  expect(await quest(p)).toBe('free');
  expect(p.errors).toEqual([]);
});
