// X02 in the built game: the word-pair practices and the recall exercises in "Today's practice" (docs/upgrades/release.md).
import { expect, test, type Page } from '@playwright/test';
import { Player } from './player';
import { putSave, saveOf } from './saves';

test.setTimeout(120_000);
/** Today as the game numbers days; the browser keeps this machine's time zone. */
const today = (): string => { const d = new Date(); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86_400_000).toString(36); };
const miss = (q: string): string => `${q},1_0116,r,0,${today()},1_0115,1_0115+1_0116,gate.T4`;
const mixed = (): string => `F${today()};${miss('aa')};${miss('bb')}`;

async function village(page: Page, at: Record<string, string> = {}, lang = 'vi'): Promise<Player> {
  const s = saveOf({ day: 99999 }) as { at: object; lang: string }; s.at = { square: 'free', ...at }; s.lang = lang;
  await putSave(page, s);
  const p = new Player(page); await p.open('scene=play&render=cheap&suggest=on'); await p.wait(5);
  await p.key('KeyT', 5);
  await expect(page.locator('#path')).toBeVisible();
  return p;
}
const at = async (p: Player): Promise<Record<string, string>> => (await p.save()).at;
const recent = async (p: Player): Promise<string[]> => ((await at(p)).recent ?? '').split(';').slice(1);

test('a player who mixes up nothing is not offered the errand', async ({ page }) => {
  const p = await village(page);
  await expect(page.locator('[data-pick="village.listen.recall"]')).toBeVisible();
  await expect(page.locator('[data-pick="village.market.buysell"]')).toHaveCount(0);
  expect(p.errors).toEqual([]);
});

for (const [name, viewport, lang] of [['desktop', { width: 1280, height: 720 }, 'vi'], ['phone', { width: 360, height: 640 }, 'en']] as const) {
  test(`the errand is bought and sold, noted once, and comes back to the village window (${name}, ${lang})`, async ({ page }) => {
    await page.setViewportSize(viewport);
    const p = await village(page, { recent: mixed() }, lang);
    const words = (await p.save()).words;
    await page.locator('[data-pick="village.market.buysell"]').click();
    const errand = page.locator('#path .u01');
    await expect(errand).toBeVisible();
    if (await errand.getAttribute('data-step') === 'teach') await errand.locator('[data-do="next"]').click();
    // The buyer first, since 买 is the word that was missed. Wrong, then right.
    await errand.locator('[data-choice="hsk1_0115"]').click();
    await expect(errand).toHaveAttribute('data-step', 'wrong');
    await p.shot(`x02-errand-${name}`);
    expect(await errand.evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
    await errand.locator('[data-do="next"]').click();
    await errand.locator('[data-choice="hsk1_0116"]').click();
    await errand.locator('[data-do="next"]').click();
    await errand.locator('[data-choice="hsk1_0115"]').click();
    await errand.locator('[data-do="next"]').click();
    await errand.locator('[data-do="end"]').click();

    await expect(page.locator('#pathFirst')).toBeVisible();
    const lines = (await recent(p)).slice(2);
    expect(lines).toHaveLength(2);
    expect(lines[0]).toMatch(/,1_0116,r,0,[0-9a-z]+,1_0115,1_0115\+1_0116,market\.buyer$/);
    // Both words were explained by then, so the seller's answer counts as helped.
    expect(lines[1]).toMatch(/,1_0115,r,3,[0-9a-z]+,1_0115,1_0115\+1_0116,market\.seller$/);
    const saved = await at(p);
    expect(saved.path_done).toContain('village.market.buysell');
    expect(saved.square).toBe('free');
    expect((await p.save()).words).toEqual(words);
    expect(p.errors).toEqual([]);
  });

  test(`a sentence is heard and its meaning typed, noted once (${name}, ${lang})`, async ({ page }) => {
    await page.setViewportSize(viewport);
    const p = await village(page, {}, lang);
    await page.locator('[data-pick="village.listen.recall"]').click();
    const ex = page.locator('#path .u02');
    await ex.locator('[data-do="play"]').click();
    const input = ex.locator('input');
    await expect(input).toBeEnabled();
    // Typed key by key: a space or a J in the answer does not move the player or open My Words.
    await input.pressSequentially(lang === 'vi' ? 'một cốc nước' : 'a glass of water');
    await expect(input).toHaveValue(lang === 'vi' ? 'một cốc nước' : 'a glass of water');
    await input.press('Enter');
    await expect(ex.locator('.verdict')).toBeVisible();
    await expect(page.locator('#book')).toBeHidden();
    await p.shot(`x02-listen-${name}`);
    expect(await ex.evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
    await ex.locator('[data-do="finish"]').click();
    await expect(page.locator('#pathFirst')).toBeVisible();
    const lines = await recent(p);
    expect(lines).toHaveLength(1);
    expect(lines[0]).toMatch(/,1_0193,l,1,/);
    expect((await at(p)).path_done).toContain('village.listen.recall');

    // Again the same day: the answer was already shown, so it is not counted as done alone.
    await page.locator('[data-pick="village.listen.recall"]').click();
    await ex.locator('[data-do="play"]').click();
    await ex.locator('input').fill('nước');
    await ex.locator('input').press('Enter');
    expect((await recent(p))[1]).toMatch(/,1_0193,l,3,/);
    expect(p.errors).toEqual([]);
  });
}

// 喝 taken for 渴, twice.
const thirsty = (): string => { const m = (q: string): string => `${q},1_0078,r,0,${today()},3_0231,1_0078+3_0231,gate.T4`; return `F${today()};${m('cc')};${m('dd')}`; };

test('another pair: drink or thirsty, on a small phone', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  const p = await village(page, { recent: thirsty() });
  await expect(page.locator('[data-pick="village.market.buysell"]')).toHaveCount(0);
  await page.locator('[data-pick="village.pair.drink"]').click();
  const errand = page.locator('#path .u01');
  await expect(errand).toBeVisible();
  if (await errand.getAttribute('data-step') === 'teach') await errand.locator('[data-do="next"]').click();
  // One sentence on the first day, which asks for 渴. Wrong, then right.
  await errand.locator('[data-choice="hsk1_0078"]').click();
  await p.shot('x02-drink-phone');
  expect(await errand.evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
  await errand.locator('[data-do="next"]').click();
  await errand.locator('[data-choice="hsk3_0231"]').click();
  await errand.locator('[data-do="next"]').click();
  await errand.locator('[data-do="end"]').click();
  await expect(page.locator('#pathFirst')).toBeVisible();
  const lines = (await recent(p)).slice(2);
  expect(lines).toHaveLength(1);
  expect(lines[0]).toMatch(/,3_0231,r,0,[0-9a-z]+,1_0078,1_0078\+3_0231,road\.thirsty$/);
  expect((await at(p)).path_done).toContain('village.pair.drink');
  expect(p.errors).toEqual([]);
});

for (const [name, viewport, lang] of [['desktop', { width: 1280, height: 720 }, 'vi'], ['phone', { width: 360, height: 640 }, 'en']] as const) {
  test(`a sentence is read and its meaning typed, noted once (${name}, ${lang})`, async ({ page }) => {
    await page.setViewportSize(viewport);
    const p = await village(page, {}, lang);
    await page.locator('[data-pick="village.read.recall"]').click();
    const ex = page.locator('#path .u02');
    const input = ex.locator('input');
    await expect(input).toBeEnabled();
    await input.fill(lang === 'vi' ? 'trà' : 'tea');
    await input.press('Enter');
    await expect(ex.locator('.verdict')).toBeVisible();
    await p.shot(`x02-read-${name}`);
    expect(await ex.evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
    await ex.locator('[data-do="finish"]').click();
    await expect(page.locator('#pathFirst')).toBeVisible();
    const lines = await recent(p);
    expect(lines).toHaveLength(1);
    expect(lines[0]).toMatch(/,1_0017,r,1,/);
    expect((await at(p)).path_done).toContain('village.read.recall');
    expect(p.errors).toEqual([]);
  });
}

test('left in the middle, nothing is noted and the village goes on', async ({ page }) => {
  const p = await village(page, { recent: mixed() });
  await page.locator('[data-pick="village.market.buysell"]').click();
  await expect(page.locator('#path .u01')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#path')).toBeHidden();
  expect(await recent(p)).toHaveLength(2);
  expect((await p.state()).quest).toBe('free');
  await p.key('KeyT', 5);
  await expect(page.locator('#path > header')).toBeVisible();
  await expect(page.locator('#path .u01')).toHaveCount(0);
  // Put off from inside the errand.
  await page.locator('[data-pick="village.market.buysell"]').click();
  await page.locator('#path .u01 [data-do="skip"]').click();
  await expect(page.locator('#path > header')).toBeVisible();
  expect(await recent(p)).toHaveLength(2);
  expect(p.errors).toEqual([]);
});
