// P6 (docs/word-review-plan.md): the tea seller's day and what she remembers; on for everyone (?seller=off hides it).
import { expect, test, type Page } from '@playwright/test';
import { KEY, Player } from './player';
import { putSave, record } from './saves';
import { alone } from './walks';

const DAY = 99999;
const village = (lang = 'vi', at: object = {}): object => ({ v: 1, lang, day: DAY, at: { square: 'free', here: 'square', ...at }, gates: [], skills: { listen: '', read: '', write: '' }, words: { hsk1_0193: record({ due: DAY }), hsk1_0017: record({ due: DAY }) } });
const PHONE = { width: 360, height: 640 };

async function setUp(page: Page, query = '&seller=on', save: object = village()): Promise<Player> {
  await putSave(page, save);
  const p = new Player(page);
  await p.open(alone(`scene=play&render=cheap${query}`));
  await p.wait(40);
  return p;
}
const saved = (p: Player): Promise<{ words: object; at: Record<string, string>; gates: object; skills: object }> => p.page.evaluate(k => JSON.parse(localStorage.getItem(k)!), KEY);
const aside = (page: Page, name: RegExp) => page.locator('#panel .aside button', { hasText: name });
const button = (page: Page, name: RegExp) => page.locator('#btns button', { hasText: name });
const at = async (p: Player, id: string): Promise<{ x: number; z: number } | undefined> => (await p.state()).targets.find(t => t.id === id);
/** Taps her, turning the view until she is in sight, and waits for the greeting. From far off another place can be drawn
 *  right where she is: then the player, now nearer, taps her again. */
async function greet(p: Player): Promise<void> {
  const { page } = p, { width } = page.viewportSize()!, before = await card(page);
  // Her lines all ask the player to sit or to drink.
  const greeted = async (): Promise<boolean> => { const now = await card(page); return now !== before && now.includes('请'); };
  for (let tries = 0; tries < 4 && !await greeted(); tries++) {
    for (let i = 0; ; i++) {
      const t = (await p.state()).targets.find(t => t.id === 'seller')!.at, low = await page.evaluate(() => document.getElementById('panel')!.getBoundingClientRect().top - 40);
      if (t && t.x > 20 && t.x < width - 20 && t.y > 90 && t.y < low) { await page.mouse.click(t.x, t.y); break; }
      expect(i, `never in sight: ${JSON.stringify(t)}`).toBeLessThan(30);
      await page.mouse.move(width / 2, 150); await page.mouse.down(); await page.mouse.move(width / 2 - 50, 150, { steps: 4 }); await page.mouse.up();
      await p.wait(5);
    }
    for (let i = 0; i < 20 && !await greeted(); i++) await p.wait(30);
  }
}
/** What the card says, its drawn characters read from their names. */
const card = (page: Page): Promise<string> => page.evaluate(() => { const c = document.querySelector('#say')!.cloneNode(true) as HTMLElement; c.querySelectorAll('svg').forEach(s => s.replaceWith(s.getAttribute('aria-label') ?? '')); return c.textContent!; });

test('switched off, there is no seller and no change of time', async ({ page }) => {
  const p = await setUp(page, '');
  expect(await at(p, 'seller')).toBeUndefined();
  await expect(aside(page, /晚|早|Make it/)).toHaveCount(0);
  expect(p.errors).toEqual([]);
});

for (const [name, viewport, lang] of [['desktop', { width: 1280, height: 720 }, 'en'], ['phone', PHONE, 'vi']] as const) {
  test(`she is found in the morning and in the evening, and greets (${name})`, async ({ page }) => {
    test.setTimeout(60_000);
    await page.setViewportSize(viewport);
    const p = await setUp(page, '&seller=on', village(lang));
    const before = await saved(p);
    // The checks run at noon, which is still morning.
    expect(await at(p, 'seller')).toMatchObject({ x: 6.8, z: 7.6 });
    await greet(p);
    expect(await card(page)).toContain('请坐');
    expect(await card(page)).toContain('Qǐng zuò');
    await p.shot(`p6-morning-${name}`);
    await aside(page, /Uống cùng bà|Share a cup/).click();
    expect(await card(page)).toContain('谢');
    await expect(aside(page, /Uống cùng bà|Share a cup/)).toHaveCount(0);
    // The evening comes at a tap: she has moved, and she remembers the cup.
    await aside(page, /晚/).first().click();
    await p.wait(10);
    expect(await at(p, 'seller')).toMatchObject({ x: 3.6, z: -20.2 });
    // The tree is a long walk to the north: by way of the mouth.
    await p.walkTo((await p.state()).targets.findIndex(t => t.id === 'mouth'));
    await p.wait(240);
    await greet(p);
    expect(await card(page)).toContain('请喝茶');
    await p.shot(`p6-evening-${name}`);
    const after = await saved(p);
    // Only the greeting memory and the cup are kept; no word, skill or story flag changes.
    expect(after.words).toEqual(before.words);
    expect(after.skills).toEqual(before.skills);
    expect(after.gates).toEqual(before.gates);
    const strip = ({ cup_shared, greet_met, greet_said, book_tip, ...rest }: Record<string, string>): object => rest;
    const { cup_shared, greet_met, greet_said } = after.at;
    expect(strip(after.at)).toEqual(strip(before.at));
    expect(cup_shared).toBeTruthy();
    expect(greet_met).toContain('seller');
    expect(greet_said).toContain('seller.cup');
    expect(p.errors).toEqual([]);
  });
}

test('another player, or a new save, is greeted as a stranger', async ({ page }) => {
  const p = await setUp(page, '&seller=on', village('en'));
  await greet(p);
  expect(await card(page)).toContain('Please sit down');
  expect(p.errors).toEqual([]);
});

test('during an errand she stays by the tea table, and nothing of hers interrupts it', async ({ page }) => {
  const p = await setUp(page, '&seller=on&tea=on');
  await aside(page, /晚/).click();
  await aside(page, /Giúp pha trà/).click();
  await p.wait(10);
  expect((await p.state()).quest).toBe('walk_tea1');
  expect(await at(p, 'seller')).toBeUndefined();
  await expect(aside(page, /晚|早|Uống cùng bà/)).toHaveCount(0);
  await button(page, /Để sau/).click();
  await p.wait(10);
  expect((await at(p, 'seller'))!.z).toBe(-20.2);
  expect(p.errors).toEqual([]);
});
