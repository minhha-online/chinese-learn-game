// P5.2 (docs/word-review-plan.md): the tea shop beside the tea stall, on for everyone (?shop=off hides it).
import { expect, test, type Page } from '@playwright/test';
import { KEY, Player } from './player';
import { putSave, record } from './saves';
import { alone } from './walks';

const WATER = 'hsk1_0193', TEA = 'hsk1_0017', DAY = 99999;
const village = (lang = 'vi'): object => ({ v: 1, lang, day: DAY, at: { square: 'free', here: 'square' }, gates: [], skills: { listen: '', read: '', write: '' }, words: { [WATER]: record({ due: DAY }), [TEA]: record({ due: DAY }) } });
const PHONE = { width: 360, height: 640 };

async function setUp(page: Page, query = '&shop=on', save: object = village()): Promise<Player> {
  await putSave(page, save);
  const p = new Player(page);
  await p.open(alone(`scene=play&render=cheap${query}`));
  await p.wait(40);
  return p;
}
/** All the save holds of learning and of the story: the shop may change none of it. */
const kept = (p: Player): Promise<object> => p.page.evaluate(k => { const s = JSON.parse(localStorage.getItem(k)!), { book_tip, ...at } = s.at; return { words: s.words, at, gates: s.gates, skills: s.skills, practice: s.practice, favorites: s.favorites }; }, KEY);
const quest = async (p: Player): Promise<string> => (await p.state()).quest;
const button = (page: Page, name: RegExp) => page.locator('#btns button', { hasText: name });
const aside = (page: Page, name: RegExp) => page.locator('#panel .aside button', { hasText: name });
const heard = (page: Page): Promise<string[]> => page.evaluate(() => (window.game!.events as string[]).filter(e => /^(say|novoice)/.test(e)));
const walkTo = async (p: Player, id: string): Promise<void> => p.walkTo((await p.state()).targets.findIndex(t => t.id === id));
/** The characters of the card, which are drawn: read from their names. */
const shown = (page: Page): Promise<string> => page.evaluate(() => [...document.querySelectorAll('#say .line svg')].map(e => e.getAttribute('aria-label')).join(''));

/** Everything of the room is on the screen and above the panel. */
async function allInSight(p: Player): Promise<void> {
  const s = await p.state(), { width } = p.page.viewportSize()!;
  const low = await p.page.evaluate(() => document.getElementById('panel')!.getBoundingClientRect().top);
  for (const t of s.targets) expect(t.at && t.at.x > 10 && t.at.x < width - 10 && t.at.y > 60 && t.at.y < low, `${t.id} at ${JSON.stringify(t.at)}`).toBe(true);
}
/** Taps a marked thing and waits until what it does has happened. */
async function tap(p: Player, id: string, done: () => Promise<boolean>): Promise<void> {
  const at = (await p.state()).targets.find(t => t.id === id)!.at!;
  await p.page.mouse.click(at.x, at.y);
  for (let i = 0; i < 40 && !await done(); i++) await p.wait(30);
  expect(await done(), `tap on ${id}`).toBe(true);
}

test('switched off, there is no shop', async ({ page }) => {
  const p = await setUp(page, '');
  await expect(aside(page, /Vào quán trà|Tea shop/)).toHaveCount(0);
  expect((await p.state()).targets.map(t => t.id)).not.toContain('shop-door');
  expect(p.errors).toEqual([]);
});

for (const [name, viewport, lang] of [['desktop', { width: 1280, height: 720 }, 'en'], ['phone', PHONE, 'vi']] as const) {
  test(`going in, looking at a cup, pouring and carrying it out writes nothing (${name})`, async ({ page }) => {
    test.setTimeout(60_000);
    await page.setViewportSize(viewport);
    const p = await setUp(page, '&shop=on', village(lang));
    const before = await kept(p);
    await aside(page, /Vào quán trà|Tea shop/).click();
    await p.wait(90);
    expect(await quest(p)).toBe('walk_shop');
    expect((await heard(page)).at(-1)).toBe('say 茶');
    await allInSight(p);
    await p.shot(`p52-inside-${name}`);
    // The cups have their name, and nothing to pour from.
    await tap(p, 'look-shop-cup', async () => await shown(page) === '杯子');
    await expect(button(page, /Rót một chén|Pour a cup/)).toHaveCount(0);
    await p.shot(`p52-cup-${name}`);
    // The wrong drink is taken out and sent back, kindly.
    await tap(p, 'look-shop-water', async () => await shown(page) === '水');
    await button(page, /Rót một chén|Pour a cup/).click();
    await p.wait(10);
    await walkTo(p, 'out');
    expect(await quest(p)).toBe('walk_shop_out');
    await p.wait(60);
    await p.shot(`p52-outside-${name}`);
    await walkTo(p, 'shop-serve');
    expect(await quest(p)).toBe('walk_shop_out');
    await expect(page.locator('#msg svg[aria-label="水"]')).toHaveCount(1);
    // Back in, the right one.
    await walkTo(p, 'shop-door');
    expect(await quest(p)).toBe('walk_shop');
    await walkTo(p, 'look-shop-tea');
    await button(page, /Rót một chén|Pour a cup/).click();
    await p.wait(10);
    await p.shot(`p52-poured-${name}`);
    await walkTo(p, 'out');
    await walkTo(p, 'shop-serve');
    expect(await quest(p)).toBe('walk_shop_done');
    await p.wait(100);
    await p.shot(`p52-done-${name}`);
    await p.key('Enter');
    expect(await quest(p)).toBe('free');
    expect(await kept(p)).toEqual(before);
    expect((await heard(page)).filter(e => e.startsWith('novoice'))).toEqual([]);
    expect(p.errors).toEqual([]);
  });

  test(`with buttons alone every thing is looked at, and leaving puts the player back at the door (${name})`, async ({ page }) => {
    await page.setViewportSize(viewport);
    const p = await setUp(page, '&shop=on', village(lang));
    const before = await kept(p);
    await aside(page, /Vào quán trà|Tea shop/).click();
    for (const zh of ['茶', '杯子', '水', '桌子', '椅子']) {
      await button(page, /Xem món tiếp|Look at the next thing/).click();
      await p.wait(5);
      expect(await shown(page)).toBe(zh);
      expect((await heard(page)).at(-1)).toBe(`say ${zh}`);
    }
    await button(page, /Để sau|Not now/).click();
    await expect(button(page, /Rót một chén|Pour a cup|Để sau|Not now/)).toHaveCount(0);
    await button(page, /Ra ngoài|Go outside/).click();
    await p.wait(5);
    const s = await p.state();
    expect(s.quest).toBe('free');
    expect(Math.hypot(s.x - 8.5, s.z - 8.4)).toBeLessThan(1);
    // The shop is still there to go into again.
    await expect(aside(page, /Vào quán trà|Tea shop/).or(button(page, /Vào quán trà|Go into the tea shop/)).first()).toBeVisible();
    expect(await kept(p)).toEqual(before);
    expect(p.errors).toEqual([]);
  });
}

test('closing the page inside the shop opens the village again, at rest', async ({ page }) => {
  const p = await setUp(page);
  await aside(page, /Vào quán trà|Tea shop/).click();
  await page.reload();
  await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  await p.wait(40);
  expect(await quest(p)).toBe('free');
  expect(p.errors).toEqual([]);
});

test('with the sound off, the favour is there to read', async ({ page }) => {
  const p = await setUp(page);
  await page.locator('#bMute').click();
  await aside(page, /Vào quán trà|Tea shop/).click();
  await p.wait(5);
  await expect(page.locator('#say')).toContainText('chá');
  await expect(page.locator('#say svg[aria-label="茶"]')).toHaveCount(1);
  expect(p.errors).toEqual([]);
});
