// I01 (docs/efficiency/i01/handoff.md): the book's mixed round gives each word the exercise that suits it. It is switched
// off, and ?fit=on shows it. It changes nothing that the story or the Morning Gate goes by.
import { expect, test, type Page } from '@playwright/test';
import { KEY, Player } from './player';
import { putSave } from './saves';

// 八, 大 and 本: each has tones, lookalikes, a sentence and strokes.
const EIGHT = 'hsk1_0003', BIG = 'hsk1_0024', BOOK = 'hsk1_0010', DAY = 99999;
const record = { met: true, heard: 1, read: 0, used: 0, remembered: 0, kinds: ['T5'], streak: 1, misses: 0, missed_in: null, escaped: false, last: 1, due: 2, step: 0 };
const village = (ids: string[], lang: string, learn?: string) => ({ v: 1, lang, words: Object.fromEntries(ids.map(id => [id, record])), at: { square: 'intro', here: 'square', ...learn ? { learn } : {} }, day: DAY, gates: [], skills: { listen: '', read: '', write: '' } });
/** Sums of reading 八, done alone up to a day the game takes as today. */
const reading = (marks: string): string => `${EIGHT} read:${marks.length},${marks.replaceAll('0', '').length},0,,${DAY.toString(36)},${marks},`;

async function setUp(page: Page, save: object, query: string, lang: string): Promise<Player> {
  await putSave(page, save);
  const p = new Player(page);
  await p.open(`scene=play&render=cheap${query}`);
  await p.wait(5);
  await page.locator('#bBook').click();
  await page.getByRole('button', { name: lang === 'vi' ? 'Ôn thẻ các từ này' : /practice these words/i }).click();
  await expect(page.locator('#book [data-drill="sentence"]')).toBeVisible();
  return p;
}
const stored = (p: Player): Promise<{ words: object; at: Record<string, string>; skills: object; gates: object }> => p.page.evaluate(k => JSON.parse(localStorage.getItem(k)!), KEY);
const card = (page: Page) => page.locator('#book .card.drill');

/** Answers the question on the card right, a writing one with the stroke hint, and goes on. */
async function answer(page: Page): Promise<void> {
  const next = page.locator('#book button.on');
  if (await card(page).getAttribute('data-asks') === 'write') {
    for (let i = 0; i < 60 && !await next.count(); i++) await page.locator('#book button.hint').click();
  } else await page.locator('#book [data-choice][data-answer]').click();
  await next.click();
}

test('without the switch the book has its exercises and no more', async ({ page }) => {
  const p = await setUp(page, village([EIGHT], 'vi'), '', 'vi');
  await expect(page.locator('#book [data-drill="fit"]')).toHaveCount(0);
  await expect(page.locator('#book [data-drill]')).toHaveCount(4);
  expect(p.errors).toEqual([]);
});

for (const [name, viewport, lang, label] of [['desktop', { width: 1280, height: 720 }, 'vi', 'Trộn bài hợp với từng từ (3)'], ['phone', { width: 390, height: 780 }, 'en', 'Mixed, to suit each word (3)']] as const) {
  test(`a mixed round asks in turn and leaves the story as it was (${name})`, async ({ page }) => {
    await page.setViewportSize(viewport);
    const p = await setUp(page, village([EIGHT, BIG, BOOK], lang), '&fit=on', lang), before = await stored(p);
    const button = page.locator('#book [data-drill="fit"]');
    await expect(button).toHaveText(label);
    await button.scrollIntoViewIfNeeded();
    await p.shot(`fit-setup-${name}`);
    await button.click();
    const asked: string[] = [];
    for (let i = 0; i < 12 && await card(page).count(); i++) {
      asked.push((await card(page).getAttribute('data-asks'))!);
      if (i === 0) await p.shot(`fit-card-${name}`);
      await answer(page);
    }
    // Read, then write, then listen; a word written with help may come back for another go.
    expect(asked.slice(0, 3)).toEqual(['sentence', 'write', 'tone']);
    await expect(card(page)).toHaveCount(0);
    const after = await stored(p);
    expect(after).toMatchObject({ words: before.words, skills: before.skills, gates: before.gates });
    // What every exercise of the book writes: the sums of learning, the recent answers and the practice ribbon.
    const { learn, recent, ribbons, ribbon_day, ...at } = after.at;
    expect(learn).toContain(' write:');
    expect(at).toEqual(before.at);
    expect(p.errors).toEqual([]);
  });
}

test('a weak reader is asked the lookalikes, and a miss comes back as reading', async ({ page }) => {
  const p = await setUp(page, village([EIGHT], 'vi', reading('00101')), '&fit=on', 'vi');
  await page.locator('#book [data-drill="fit"]').click();
  await expect(card(page)).toHaveAttribute('data-asks', 'lookalike');
  await page.locator('#book [data-choice]:not([data-answer])').first().click();
  await page.locator('#book button.on').click();
  await expect(card(page)).toHaveAttribute('data-asks', /lookalike|sentence/);
  await answer(page);
  expect(p.errors).toEqual([]);
});

test('a strong reader is asked to finish the sentence', async ({ page }) => {
  const p = await setUp(page, village([EIGHT], 'vi', reading('111111111')), '&fit=on', 'vi');
  await page.locator('#book [data-drill="fit"]').click();
  await expect(card(page)).toHaveAttribute('data-asks', 'sentence');
  expect(p.errors).toEqual([]);
});

test('with the sound off no tones are asked', async ({ page }) => {
  const p = await setUp(page, village([EIGHT, BIG, BOOK], 'vi'), '&fit=on', 'vi');
  await page.getByRole('button', { name: 'Dừng lại' }).or(page.getByRole('button', { name: 'Quay lại' })).first().click();
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Tắt tiếng' }).click();
  await page.locator('#bBook').click();
  await page.getByRole('button', { name: 'Ôn thẻ các từ này' }).click();
  await page.locator('#book [data-drill="fit"]').click();
  const asked: string[] = [];
  for (let i = 0; i < 12 && await card(page).count(); i++) { asked.push((await card(page).getAttribute('data-asks'))!); await answer(page); }
  expect(asked.length).toBeGreaterThanOrEqual(3);
  expect(asked).not.toContain('tone');
  expect(p.errors).toEqual([]);
});

// E05, the second pair: 买 and the words of one of its new sentences, 妈妈去商店＿东西.
const SHOPPING = ['hsk1_0116', 'hsk1_0117', 'hsk1_0167', 'hsk1_0176', 'hsk1_0040'];
for (const [name, viewport, query] of [['off', { width: 1280, height: 720 }, ''], ['on', { width: 1280, height: 720 }, '&fresh=on'], ['on, phone', { width: 360, height: 640 }, '&fresh=on']] as const) {
  test(`a new sentence for a word that has one (${name})`, async ({ page }) => {
    await page.setViewportSize(viewport);
    const p = await setUp(page, village(SHOPPING, 'vi'), query, 'vi'), before = await stored(p);
    await page.locator('#book [data-drill="sentence"]').click();
    const met: string[] = [];
    for (let i = 0; i < 12 && await card(page).count(); i++) {
      const context = await card(page).getAttribute('data-context');
      if (context) {
        met.push(context);
        await expect(card(page).locator('[data-choice]')).toHaveCount(4);
        await p.shot(`fresh-${viewport.width}`);
      }
      await answer(page);
    }
    expect(met).toEqual(query ? ['buy-shop'] : []);
    const after = await stored(p);
    expect(after).toMatchObject({ words: before.words, skills: before.skills, gates: before.gates });
    expect(p.errors).toEqual([]);
  });
}

// A word of two characters in the gap sentence is held on one row by a span, which the card's own style shrank.
test('the gap sentence is all one size, on one row where it fits', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  const p = await setUp(page, village(SHOPPING, 'vi'), '&fresh=on', 'vi');
  await page.locator('#book [data-drill="sentence"]').click();
  for (let i = 0; i < 12 && !await card(page).getAttribute('data-context'); i++) await answer(page);
  const spans = card(page).locator('.sentence span');
  expect(await spans.count()).toBeGreaterThan(0);
  for (const span of await spans.all()) expect(await span.evaluate(x => [getComputedStyle(x).display, getComputedStyle(x).fontSize])).toEqual(['inline', '28px']);
  await p.shot('sentence-phone');
  expect(p.errors).toEqual([]);
});
