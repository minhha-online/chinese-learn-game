// X04 in the built game. X04b: answers are kept for 30 days, and the journal's weekly report reads them, mix-ups included.
// X04a: the suggestion card tells a little story, and tells back the day.
import { expect, test, type Page } from '@playwright/test';
import OLD from './old_saves.json' with { type: 'json' };
import { KEY, Player } from './player';
import { putSave } from './saves';

test.setTimeout(120_000);
// At a story scene, where the book hides nothing.
const { save } = OLD['in the middle of Stage 31'], at = { ...save.at, picnic: 'l3s31b_intro' };
const kept = (page: Page): Promise<string | undefined> => page.evaluate(k => (JSON.parse(localStorage.getItem(k)!) as { at: Record<string, string> }).at.recent, KEY);
/** Today as the game numbers days; the browser keeps this machine's time zone. */
const today = (): number => { const d = new Date(); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86_400_000); };

async function open(page: Page, at: Record<string, string>, lang = 'vi'): Promise<Player> {
  await putSave(page, { ...save, lang, day: 99999, at });
  const p = new Player(page);
  await p.open('scene=play&render=cheap&suggest=on');
  await p.wait(5);
  return p;
}
const report = async (page: Page, lang = 'vi'): Promise<void> => {
  await page.keyboard.press('KeyJ');
  await page.getByRole('button', { name: lang === 'vi' ? 'Hành trình' : 'Journey' }).click();
  await page.getByRole('button', { name: lang === 'vi' ? 'Bảy ngày vừa qua' : 'Your last seven days' }).click();
};

test('an answer in the book is kept, and counted in the report', async ({ page }) => {
  const p = await open(page, at);
  expect(await kept(page)).toBeUndefined();
  await page.keyboard.press('KeyJ');
  await page.getByRole('button', { name: 'Ôn thẻ các từ này' }).click();
  await page.locator('#book [data-drill="sentence"]').click();
  await page.locator('#book [data-choice]:not([data-answer])').first().click();
  expect(await kept(page)).toMatch(/^F[0-9a-z]+;[0-9a-z]+,\d_\d{4},r,0,[0-9a-z]+,\d_\d{4},\d_\d{4}(\+\d_\d{4})+,book\.sentence$/);
  await page.keyboard.press('Escape');
  await report(page);
  await expect(page.locator('#book .u09')).toContainText('Đọc: chưa đủ để biết (0/1)');
  await expect(page.locator('#book .u09')).toContainText('Mới ghi được một phần của tuần.');
  expect(p.errors).toEqual([]);
});

for (const [name, viewport, lang] of [['desktop', { width: 1280, height: 720 }, 'vi'], ['phone', { width: 360, height: 640 }, 'en']] as const) {
  test(`two wrong picks of one word show as a mix-up with flashcards (${name}, ${lang})`, async ({ page }) => {
    await page.setViewportSize(viewport);
    const d = today().toString(36), line = (q: string): string => `${q},1_0116,r,0,${d},1_0115,1_0115+1_0116,gate.T4`;
    const p = await open(page, { ...at, recent: `F${d};${line('aa')};${line('bb')}` }, lang);
    await report(page, lang);
    const panel = page.locator('#book .u09');
    await expect(panel.locator('.pair')).toHaveAttribute('aria-label', '买 → 卖');
    await expect(panel).toContainText(lang === 'vi' ? 'Hay nhầm' : 'Often mixed up');
    await p.shot(`x04-report-${name}`);
    expect(await page.locator('#book').evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
    await panel.locator('button.practice').click();
    await expect(page.locator('#book')).toContainText(lang === 'vi' ? 'Ôn thẻ' : 'Flashcards');
    expect(p.errors).toEqual([]);
  });
}

for (const [name, viewport] of [['desktop', { width: 1280, height: 720 }], ['phone', { width: 360, height: 640 }]] as const) {
  test(`the suggestion card tells a story, keeps the focus and tells back the day (${name})`, async ({ page }) => {
    await page.setViewportSize(viewport);
    // Every skill of the village's three words, so that there is something to suggest.
    const learn = ['hsk1_0193', 'hsk1_0017', 'hsk1_0008'].flatMap(w => ['listen', 'read', 'write'].map(s => `${w} ${s}:8,8,0,,pt0,11111111,`)).join(';');
    await putSave(page, { ...save, lang: 'en', day: 99999, at: { square: 'free', learn, path_minutes: '30' } });
    const p = new Player(page);
    await p.open('scene=play&render=cheap&suggest=on');
    await p.wait(5);
    await p.key('KeyT', 5);
    const card = page.locator('#pathFirst');
    await expect(card.locator('.story')).toHaveText(/.+/);
    await p.shot(`x04-story-${name}`);
    const start = (await card.locator('[data-mission]').boundingBox())!;
    expect(start.y + start.height).toBeLessThanOrEqual(viewport.height);
    for (let i = 0; i < 4 && await card.locator('#pathSkip').count(); i++) {
      await card.locator('#pathSkip').click();
      expect(await page.evaluate(() => !!document.activeElement?.closest('#pathFirst'))).toBe(true);
    }
    await expect(card).toContainText('That is enough for today');
    await expect(card).toContainText('Left for later: Read the village signs');
    await p.shot(`x04-recap-${name}`);
    expect(p.errors).toEqual([]);
  });
}
