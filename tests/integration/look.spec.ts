// P5.1 (docs/word-review-plan.md): looking at a thing in the village shows its word; on for everyone (?look=off hides it).
import { expect, test, type Page } from '@playwright/test';
import { KEY, Player } from './player';
import { putSave, record } from './saves';
import { alone } from './walks';

const WATER = 'hsk1_0193', TEA = 'hsk1_0017', TREE = 'hsk3_0339', DAY = 99999;
/** At rest in the village after the well story: 水 and 茶 are met, 树 and 门 are not. */
const village = (lang = 'vi'): object => ({ v: 1, lang, day: DAY, at: { square: 'free', here: 'square' }, gates: [], skills: { listen: '', read: '', write: '' }, words: { [WATER]: record({ due: DAY }), [TEA]: record({ due: DAY }) } });
const PHONE = { width: 360, height: 640 };

async function setUp(page: Page, query = '&look=on', save: object = village()): Promise<Player> {
  await putSave(page, save);
  const p = new Player(page);
  await p.open(alone(`scene=play&render=cheap${query}`));
  await p.wait(40);
  return p;
}
/** All the save holds of learning and of the story: looking may change none of it. book_tip only says that the book's tip was
 *  seen, as any first step away from rest does. */
const kept = (p: Player): Promise<object> => p.page.evaluate(k => { const s = JSON.parse(localStorage.getItem(k)!), { book_tip, ...at } = s.at; return { words: s.words, at, gates: s.gates, skills: s.skills, practice: s.practice, favorites: s.favorites }; }, KEY);
const button = (page: Page, name: RegExp) => page.locator('#btns button', { hasText: name });
const aside = (page: Page, name: RegExp) => page.locator('#panel .aside button', { hasText: name });
const heard = (page: Page): Promise<string[]> => page.evaluate(() => (window.game!.events as string[]).filter(e => /^(say|novoice)/.test(e)));

/** Turns the view until the thing is in sight, taps it, and waits for its card. The tap alone chooses the thing and walks there. */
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
  for (let i = 0; i < 40 && !await page.locator('#say .line').count(); i++) await p.wait(30);
}
const word = (page: Page, zh: string) => page.locator(`#say .line svg[aria-label="${zh}"]`);

test('switched off, there is nothing to look at', async ({ page }) => {
  const p = await setUp(page, '');
  expect((await p.state()).targets.filter(t => t.id.startsWith('look-'))).toEqual([]);
  expect(p.errors).toEqual([]);
});

test('switched on, the marked places of the story stay as they are, and the things come after them', async ({ browser }) => {
  const ids = async (query: string): Promise<string[]> => {
    const context = await browser.newContext(), p = await setUp(await context.newPage(), query), list = (await p.state()).targets.map(t => t.id);
    await context.close();
    return list;
  };
  const off = await ids(''), on = await ids('&look=on');
  expect(on.slice(-5)).toEqual(['look-bucket', 'look-tea', 'look-buns', 'look-tree', 'look-gate']);
  // The tea table and the bun stall lose their marker: they answer from near now.
  expect(on.slice(0, -5).filter(id => id === 'tea' || id === 'buns')).toEqual([]);
  expect(on).toEqual(expect.arrayContaining(off.filter(id => id !== 'tea' && id !== 'buns')));
});

for (const [name, viewport, lang] of [['desktop', { width: 1280, height: 720 }, 'en'], ['phone', PHONE, 'vi']] as const) {
  test(`a tap on the tea table shows and says its word, and writes nothing (${name})`, async ({ page }) => {
    await page.setViewportSize(viewport);
    const p = await setUp(page, '&look=on', village(lang));
    const before = await kept(p);
    await expect(button(page, /Xem:|Look:/)).toHaveCount(0);
    await tap(p, 'look-tea');
    await expect(word(page, '茶')).toHaveCount(1);
    await expect(page.locator('#say')).toContainText('chá');
    await expect(page.locator('#say')).toContainText(lang === 'en' ? 'tea' : 'trà');
    await expect(page.locator('#say')).toContainText(lang === 'en' ? 'The tea table' : 'Bàn trà');
    expect((await heard(page)).at(-1)).toBe('say 茶');
    // Near it, the prompt is there to look again.
    await expect(button(page, /Xem:|Look:/)).toHaveCount(1);
    await p.shot(`p51-tea-${name}`);
    await aside(page, /sổ từ|My Words/).first().click();
    await expect(page.locator('dialog[open] svg[aria-label="茶"]').first()).toBeVisible();
    await page.keyboard.press('Escape');
    await aside(page, /^(Đóng|Close)$/).click();
    await expect(page.locator('#say .line')).toHaveCount(0);
    await expect(aside(page, /^(Đóng|Close)$/)).toHaveCount(0);
    expect(await kept(p)).toEqual(before);
    expect((await heard(page)).filter(e => e.startsWith('novoice'))).toEqual([]);
    expect(p.errors).toEqual([]);
  });

  test(`the old tree and the gate, words not met yet, stay out of My Words (${name})`, async ({ page }) => {
    test.setTimeout(90_000);
    await page.setViewportSize(viewport);
    const p = await setUp(page, '&look=on', village(lang));
    const before = await kept(p);
    for (const [id, zh, py] of [['look-gate', '门', 'mén'], ['look-tree', '树', 'shù']]) {
      // The gate is behind the player at the start, and the view turns to it. The tree is a long walk north: by way of the mouth.
      if (id === 'look-tree') await p.walkTo((await p.state()).targets.findIndex(t => t.id === 'mouth'));
      await tap(p, id);
      await expect(word(page, zh)).toHaveCount(1);
      await expect(page.locator('#say')).toContainText(py);
      expect((await heard(page)).at(-1)).toBe(`say ${zh}`);
      await expect(aside(page, /sổ từ|My Words/)).toHaveCount(0);
      await p.shot(`p51-${id}-${name}`);
      await aside(page, /^(Đóng|Close)$/).click();
    }
    expect(Object.keys((await kept(p) as { words: object }).words)).not.toContain(TREE);
    expect(await kept(p)).toEqual(before);
    expect((await heard(page)).filter(e => e.startsWith('novoice'))).toEqual([]);
    expect(p.errors).toEqual([]);
  });
}
