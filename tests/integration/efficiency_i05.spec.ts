// I05 (docs/efficiency/i05/notes.md): every connected upgrade switched on at once, on a phone: they must not get in each
// other's way, and the story must stay where it was.
import { expect, test } from '@playwright/test';
import { KEY, Player } from './player';
import { putSave, record } from './saves';

const ALL = '&fit=on&fresh=on&build=on&hanviet=on&read=on&talk=on&quest=on&rematch=on&help=on&speed=on';
const WORDS = ['hsk1_0003', 'hsk1_0024', 'hsk1_0010', 'hsk1_0193', 'hsk1_0017'];
const village = { v: 1, lang: 'vi', day: 99999, at: { square: 'free', here: 'square', mountain: 'done', house: 'done', market: 'done' }, gates: [], skills: { listen: '', read: '', write: '' }, words: Object.fromEntries(WORDS.map(id => [id, record({ due: 2 })])) };

test('all the switches together', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await putSave(page, village);
  const p = new Player(page);
  await p.open(`scene=play&render=cheap${ALL}`);
  await p.wait(60);
  const kept = () => page.evaluate(k => { const s = JSON.parse(localStorage.getItem(k)!); return { words: s.words, at: s.at, skills: s.skills, gates: s.gates }; }, KEY);
  const before = await kept();
  await expect(page.locator('#bExtras')).toBeVisible();
  await expect(page.locator('#btns button', { hasText: 'Đi nhanh' })).toHaveCount(1);
  await p.shot('i05-village');
  await page.locator('#bExtras').click();
  await expect(page.locator('#book [data-extra]')).toHaveCount(3);
  await page.locator('#book button.shut').click();
  await page.locator('#bBook').click();
  await page.getByRole('button', { name: 'Ôn thẻ các từ này' }).click();
  await expect(page.locator('#book [data-drill="fit"]')).toBeVisible();
  await page.locator('#book button.shut').click();
  await p.wait(20);
  // The book's own note that it has been shown is the one new thing.
  const after = await kept(), { book_tip, ...at } = after.at;
  expect({ ...after, at }).toEqual(before);
  expect(p.errors).toEqual([]);
});
