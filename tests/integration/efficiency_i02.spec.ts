// I02 (docs/efficiency/i02/handoff.md): three activities inside My Words, each switched off until asked for: build a
// character from its parts, guess a Hán Việt reading, and read a finished chapter again. None of them changes the save.
import { expect, test, type Page } from '@playwright/test';
import { KEY, Player } from './player';
import { putSave, record } from './saves';

// 男, 学生, 人, 天, 包子: a puzzle, a Hán Việt example, and words of Stages 1 and 4.
const MAN = 'hsk1_0138', STUDENT = 'hsk1_0249', PERSON = 'hsk1_0170', SKY = 'hsk1_0207', BUN = 'hsk1_0008';
const ON = '', OFF = '&build=off&hanviet=off&read=off';
/** A player far along the meadow, so the early stages are behind them. */
const far = (lang: string) => ({ v: 1, lang, day: 99999, at: { square: 'free', picnic: 'gc_end' }, gates: [], words: Object.fromEntries([MAN, STUDENT, PERSON, SKY, BUN].map(id => [id, record()])) });

async function setUp(page: Page, query: string, lang: 'vi' | 'en' = 'vi'): Promise<Player> {
  await putSave(page, far(lang));
  const p = new Player(page);
  await p.open(`scene=play&render=cheap${query}`);
  await p.wait(5);
  await page.locator('#bBook').click();
  return p;
}
/** What the story and the tests go by. */
const kept = (p: Player) => p.page.evaluate(k => { const s = JSON.parse(localStorage.getItem(k)!); return { words: s.words, at: s.at, gates: s.gates, skills: s.skills }; }, KEY);
const word = (page: Page, id: string) => page.locator(`#book button.word[data-id="${id}"]`);
const activity = (page: Page, id: string) => page.locator(`#book [data-activity="${id}"]`);

test('switched off, the book is as it was', async ({ page }) => {
  const p = await setUp(page, OFF);
  for (const id of [MAN, STUDENT]) {
    await word(page, id).click();
    await expect(page.locator('#book [data-activity]')).toHaveCount(0);
    await page.locator('#book button.backTo').click();
  }
  await page.locator('#book button.toJourney').click();
  await expect(page.locator('#book li[data-stage="1"]')).toBeVisible();
  await expect(page.locator('#book button.read')).toHaveCount(0);
  expect(p.errors).toEqual([]);
});

for (const [name, viewport] of [['desktop', { width: 1280, height: 720 }], ['phone', { width: 360, height: 640 }]] as const) {
  test(`build 男, guess 学生 and read the first chapter, with nothing changed (${name})`, async ({ page }) => {
    await page.setViewportSize(viewport);
    const p = await setUp(page, ON);
    await p.wait(5);
    const before = await kept(p);

    await word(page, MAN).click();
    await expect(activity(page, 'hanviet')).toHaveCount(0);
    await activity(page, 'build').click();
    await expect(page.locator('#book .e02 .e02-piece')).toHaveCount(3);
    for (let i = 0; i < 2; i++) await page.locator('#book .e02 .e02-hint').click();
    await expect(page.locator('#book .e02 [role=status]')).toContainText('男');
    await p.shot(`i02-build-${name}`);
    await page.locator('#book button.backTo').click();
    await expect(activity(page, 'build')).toBeFocused();

    await page.locator('#book button.backTo').click();
    await word(page, STUDENT).click();
    await activity(page, 'hanviet').click();
    await expect(page.locator('#book .e03 .e03-hanzi')).toHaveText('学生');
    await page.locator('#book .e03 .e03-choice', { hasText: 'học sinh' }).click();
    await expect(page.locator('#book .e03 [data-field="hanViet"]')).toHaveText('học sinh');
    await p.shot(`i02-hanviet-${name}`);
    await page.locator('#book .e03 .e03-skip').click();
    await expect(activity(page, 'hanviet')).toBeFocused();

    await page.locator('#book button.backTo').click();
    await page.locator('#book button.toJourney').click();
    await page.locator('#book li[data-stage="1"] button.read').click();
    await expect(page.locator('#book .e08 .e08-zh')).toHaveText('人很小，天很大。');
    await page.locator('#book .e08 .e08-word', { hasText: '天' }).click();
    await expect(page.locator('#book .e08 [role=status]')).toContainText('tiān');
    await expect(page.locator('#book .e08 .e08-art')).toHaveJSProperty('complete', true);
    await p.shot(`i02-read-${name}`);
    await page.locator('#book .e08 .e08-next').click();
    await page.locator('#book .e08 .e08-close').click();
    await expect(page.locator('#book li[data-stage="1"] button.read')).toBeFocused();
    // It opens again where it was left, and closing the book in the middle leaves no trouble behind.
    await page.locator('#book li[data-stage="1"] button.read').click();
    await expect(page.locator('#book .e08 .e08-zh')).toHaveText('山很高。');
    await page.keyboard.press('Escape');
    await expect(page.locator('#book')).not.toBeVisible();
    await page.locator('#bBook').click();
    await expect(word(page, MAN)).toBeVisible();

    expect(await kept(p)).toEqual(before);
    expect(p.errors).toEqual([]);
  });
}

test('the English book offers the puzzle and the chapter, not a Vietnamese reading', async ({ page }) => {
  const p = await setUp(page, ON, 'en');
  await word(page, STUDENT).click();
  await expect(activity(page, 'hanviet')).toHaveCount(0);
  await page.locator('#book button.backTo').click();
  await word(page, MAN).click();
  await expect(activity(page, 'build')).toHaveText('Build 男 from its parts');
  await page.locator('#book button.backTo').click();
  await page.locator('#book button.toJourney').click();
  await page.locator('#book li[data-stage="4"] button.read').click();
  await expect(page.locator('#book .e08 .e08-zh')).toHaveText('我买包子。');
  await page.locator('#book .e08 .e08-meaning').click();
  await expect(page.locator('#book .e08 .e08-mean')).toHaveText('I buy steamed buns.');
  expect(p.errors).toEqual([]);
});
