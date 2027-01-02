// P10.2 and P10.3 (docs/word-review-plan.md): the village stove and the garden plot, on for everyone
// (?cook=off and ?farm=off hide them).
import { expect, test, type Page } from '@playwright/test';
import { KEY, Player } from './player';
import { putSave, record } from './saves';
import { alone } from './walks';

const DAY = 99999;
const village = (lang = 'vi'): object => ({ v: 1, lang, day: DAY, at: { square: 'free', here: 'square' }, gates: [], skills: { listen: '', read: '', write: '' }, words: { hsk1_0017: record({ due: DAY }) } });
const PHONE = { width: 360, height: 640 };
const SIZES = [['a computer', { width: 1280, height: 720 }], ['a phone', PHONE]] as const;

async function setUp(page: Page, query = '&cook=on&farm=on', save: object = village()): Promise<Player> {
  await putSave(page, save);
  const p = new Player(page);
  await p.open(alone(`scene=play&render=cheap${query}`));
  await p.wait(40);
  return p;
}
/** All the save holds: neither may change anything of learning or the story. */
const kept = (p: Player): Promise<object> => p.page.evaluate(k => { const s = JSON.parse(localStorage.getItem(k)!), { book_tip, ...at } = s.at; return { words: s.words, at, gates: s.gates, skills: s.skills, practice: s.practice, favorites: s.favorites }; }, KEY);
const quest = async (p: Player): Promise<string> => (await p.state()).quest;
const button = (page: Page, name: RegExp) => page.locator('#btns button', { hasText: name });
const aside = (page: Page, name: RegExp) => page.locator('#panel .aside button', { hasText: name });
const panel = (page: Page): Promise<string> => page.locator('#panel').innerText();
const heard = (page: Page): Promise<string[]> => page.evaluate(() => (window.game!.events as string[]).filter(e => /^(say|novoice)/.test(e)));
const press = async (page: Page, ...names: RegExp[]): Promise<void> => { for (const n of names) await button(page, n).click(); };

test('neither is there until it is asked for', async ({ page }) => {
  const p = await setUp(page, '');
  await expect(aside(page, /Bếp|Mảnh vườn/)).toHaveCount(0);
  expect((await p.state()).targets.map(t => t.id)).not.toContain('cook');
});

for (const [name, size] of SIZES)
  test(`cooking: the wrong order is said and can be put right, on ${name}`, async ({ page }) => {
    await page.setViewportSize(size);
    const p = await setUp(page);
    const before = await kept(p);
    await aside(page, /Bếp/).click();
    expect(await quest(p)).toBe('walk_cook');
    expect((await heard(page)).at(-1)).toContain('先放米饭');
    await press(page, /Bưng ra/);
    expect(await panel(page)).toContain('Chưa làm gì cả');
    await press(page, /^鸡蛋/, /^米饭/, /Bưng ra/);
    expect(await panel(page)).toContain('sai thứ tự');
    await press(page, /Bớt món/, /Bớt món/, /^米饭/, /Bưng ra/);
    expect(await panel(page)).toContain('Còn thiếu');
    await press(page, /^鸡蛋/);
    await p.wait(60); await p.look();
    await page.screenshot({ path: `test-results/shots/cook-${size.width}.png` });
    await press(page, /Bưng ra/);
    expect(await panel(page)).toContain('Thơm quá');
    await expect(button(page, /Bưng ra/)).toHaveCount(0);
    await press(page, /Yêu cầu tiếp theo/);
    expect((await heard(page)).at(-1)).toContain('先放面条儿');
    await press(page, /^菜/, /Bưng ra/);
    expect(await panel(page)).toContain('Chưa đúng món');
    await press(page, /Thôi/);
    expect(await quest(p)).toBe('free');
    expect(await kept(p)).toEqual(before);
    expect(p.errors).toEqual([]);
  });

for (const [name, size] of SIZES)
  test(`the plot: sow, water, pick the number asked for, on ${name}`, async ({ page }) => {
    await page.setViewportSize(size);
    const p = await setUp(page);
    const before = await kept(p);
    await aside(page, /Mảnh vườn/).click();
    expect(await quest(p)).toBe('walk_farm');
    // Nothing to water or pick before something is sown.
    await expect(button(page, /^水|Hái/)).toHaveCount(0);
    await press(page, /种 西瓜/, /^水/, /Hái/);
    await p.wait(60); await p.look();
    await page.screenshot({ path: `test-results/shots/farm-${size.width}.png` });
    await press(page, /Đưa cho khách/);
    expect(await panel(page)).toContain('Còn thiếu');
    await press(page, /Hái/, /Hái/, /Đưa cho khách/);
    expect(await panel(page)).toContain('Thừa rồi');
    await press(page, /Lùi một bước/, /Đưa cho khách/);
    expect(await panel(page)).toContain('Dưa ngọt quá');
    await press(page, /Yêu cầu tiếp theo/, /种 红色的花/, /^水/, /Đưa cho khách/);
    expect(await panel(page)).toContain('Chưa đúng món');
    await press(page, /Lùi một bước/, /Lùi một bước/, /种 黄色的花/, /^水/);
    await p.wait(30); await p.look();
    await page.screenshot({ path: `test-results/shots/farm-flower-${size.width}.png` });
    await press(page, /Đưa cho khách/);
    expect(await panel(page)).toContain('Hoa nở đẹp quá');
    await press(page, /Thôi/);
    expect(await quest(p)).toBe('free');
    expect(await kept(p)).toEqual(before);
    expect(p.errors).toEqual([]);
  });

test('by keys, stopped halfway and begun again from nothing', async ({ page }) => {
  const p = await setUp(page, '&farm=on&lang=en', village('en'));
  await aside(page, /The garden plot/).click();
  await page.keyboard.press('Digit1'); await p.wait(4);
  await page.keyboard.press('Digit4'); await p.wait(4);
  await page.keyboard.press('KeyF'); await p.wait(4);
  await page.keyboard.press('KeyB'); await p.wait(4);
  expect(await quest(p)).toBe('free');
  await aside(page, /The garden plot/).click();
  await expect(button(page, /种 西瓜/)).toHaveCount(1);
  for (const k of ['Digit1', 'Digit4', 'KeyF', 'KeyF', 'KeyV']) { await page.keyboard.press(k); await p.wait(4); }
  expect(await panel(page)).toContain('sweet melons');
  expect(p.errors).toEqual([]);
});
