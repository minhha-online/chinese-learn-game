// P8.2 (docs/word-review-plan.md): a garden gate, a bridge stone and a lantern stand, on for everyone (?abilities=off hides it).
import { expect, test, type Page } from '@playwright/test';
import { KEY, Player } from './player';
import { putSave, record } from './saves';
import { alone } from './walks';

const DAY = 99999, OPEN = 'hsk1_0097', SHUT = 'hsk3_0151', BIG = 'hsk1_0024', SMALL = 'hsk1_0232', UP = 'hsk1_0174', DOWN = 'hsk1_0225';
const village = (words: string[], lang = 'vi'): object => ({ v: 1, lang, day: DAY, at: { square: 'free', here: 'square' }, gates: [], skills: { listen: '', read: '', write: '' }, words: Object.fromEntries(words.map(w => [w, record({ due: DAY })])) });
const ALL = [OPEN, SHUT, BIG, SMALL, UP, DOWN];
const PHONE = { width: 360, height: 640 };
const PUZZLES = [['gate', 'Cổng vườn', '开', '关', 'mở ra'], ['bridge', 'Phiến đá cầu', '大', '小', 'hai bờ'], ['lift', 'Giá đèn', '上', '下', 'soi khắp']] as const;

async function setUp(page: Page, query = '&abilities=on', save: object = village(ALL)): Promise<Player> {
  await putSave(page, save);
  const p = new Player(page);
  await p.open(alone(`scene=play&render=cheap${query}`));
  await p.wait(40);
  return p;
}
/** All the save holds: a puzzle may change none of learning or the story. */
const kept = (p: Player): Promise<object> => p.page.evaluate(k => { const s = JSON.parse(localStorage.getItem(k)!), { book_tip, ...at } = s.at; return { words: s.words, at, gates: s.gates, skills: s.skills, practice: s.practice, favorites: s.favorites }; }, KEY);
const quest = async (p: Player): Promise<string> => (await p.state()).quest;
const button = (page: Page, name: RegExp) => page.locator('#btns button', { hasText: name });
const aside = (page: Page, name: RegExp) => page.locator('#panel .aside button', { hasText: name });
const panel = (page: Page): Promise<string> => page.locator('#panel').innerText();

test('nothing is there until it is asked for', async ({ page }) => {
  const p = await setUp(page, '');
  expect((await p.state()).targets.map(t => t.id)).not.toContain('gate');
  await expect(aside(page, /Cổng vườn|Phiến đá cầu|Giá đèn/)).toHaveCount(0);
});

test('a puzzle whose character was never met is not offered', async ({ page }) => {
  const p = await setUp(page, '&abilities=on', village([OPEN, SMALL]));
  await expect(aside(page, /Cổng vườn/)).toHaveCount(1);
  await expect(aside(page, /Phiến đá cầu|Giá đèn/)).toHaveCount(0);
  await aside(page, /Cổng vườn/).click();
  await expect(button(page, /开/)).toHaveCount(1);
  await expect(button(page, /关/)).toHaveCount(0);
  expect(p.errors).toEqual([]);
});

for (const [name, size] of [['a computer', { width: 1280, height: 720 }], ['a phone', PHONE]] as const)
  test(`each thing changes, resets and lets the player go, on ${name}`, async ({ page }) => {
    await page.setViewportSize(size);
    const p = await setUp(page);
    const before = await kept(p);
    for (const [id, title, good, other, result] of PUZZLES) {
      await aside(page, new RegExp(title)).click();
      expect(await quest(p)).toBe(`walk_${id}`);
      await p.wait(60); await p.look();
      await page.screenshot({ path: `test-results/shots/ability-${id}-before-${size.width}.png` });
      await button(page, new RegExp(good)).click();
      await p.wait(60); await p.look();
      expect(await panel(page)).toContain(result);
      await page.screenshot({ path: `test-results/shots/ability-${id}-after-${size.width}.png` });
      await button(page, new RegExp(other)).click();
      // Leaving while it moves.
      await button(page, /Quay về/).click();
      expect(await quest(p)).toBe('free');
      await aside(page, new RegExp(title)).click();
      await button(page, /Làm lại/).click();
      expect(await panel(page)).toContain('như cũ');
      await button(page, /Quay về/).click();
    }
    expect(await kept(p)).toEqual(before);
    expect(p.errors).toEqual([]);
  });

test('by keys, by a tap, with the sound off and less motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const p = await setUp(page, '&abilities=on&mute=1&lang=en', village(ALL, 'en'));
  const at = (await p.state()).targets.find(t => t.id === 'gate')!.at!;
  await page.mouse.click(at.x, at.y);
  for (let i = 0; i < 40 && await quest(p) === 'free'; i++) await p.wait(30);
  expect(await quest(p)).toBe('walk_gate');
  await page.keyboard.press('KeyG');
  await p.wait(5);
  expect(await panel(page)).toContain('doors swing open');
  await page.keyboard.press('KeyR');
  await p.wait(5);
  expect(await panel(page)).toContain('as it was');
  await page.keyboard.press('KeyB');
  await p.wait(5);
  expect(await quest(p)).toBe('free');
  expect(p.errors).toEqual([]);
});
