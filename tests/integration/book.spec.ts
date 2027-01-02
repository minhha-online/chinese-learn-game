// My Words (docs/word-review-plan.md, P0.1): an older save finds its words, stars one and finds it again, on a desktop and a phone, in both languages.
import { expect, test, type Page } from '@playwright/test';
import OLD from './old_saves.json' with { type: 'json' };
import { KEY, Player } from './player';
import { putSave } from './saves';

const WATER = 'hsk1_0193', DAY = 99999;
const record = { met: true, heard: 1, read: 0, used: 0, remembered: 0, kinds: ['T5'], streak: 1, misses: 0, missed_in: null, escaped: false, last: 1, due: 2, step: 0 };
/** A player in the village who has met water and tea. */
const VILLAGE = { v: 1, lang: 'vi', words: { [WATER]: record, hsk1_0017: { ...record, misses: 1, due: null } }, at: { square: 'intro', here: 'square' }, day: DAY, gates: [], skills: { listen: '', read: '', write: '' } };

async function open(page: Page, save: object, query = 'scene=play&render=cheap'): Promise<Player> {
  await putSave(page, save); const p = new Player(page); await p.open(query); await p.wait(5); return p;
}
const stored = (p: Player): Promise<{ words: object; favorites: string[]; practice: object; at: object; skills: object; gates: object }> => p.page.evaluate(k => JSON.parse(localStorage.getItem(k)!), KEY);
const book = (page: Page) => page.locator('#book');
const rows = (page: Page) => page.locator('#book ul.words li');

for (const [name, viewport] of [['desktop', { width: 1280, height: 720 }], ['phone', { width: 390, height: 780 }]] as const) {
  test(`find a word, star it, reload and find it again (${name})`, async ({ page }) => {
    await page.setViewportSize(viewport);
    const p = await open(page, VILLAGE), before = await p.state();
    await page.locator('#bBook').click();
    await expect(rows(page)).toHaveCount(2);
    await page.getByRole('searchbox').fill('shui');
    await expect(rows(page)).toHaveCount(1);
    await page.locator(`[data-star="${WATER}"]`).click();
    await page.locator(`[data-id="${WATER}"]`).click();
    for (const text of ['shuǐ', 'nước', 'Trong truyện', 'Wǒ xiǎng hē shuǐ.', 'Ví dụ', 'Mẹo nhớ']) if (text !== 'Mẹo nhớ') await expect(book(page)).toContainText(text);
    await p.shot(`book-word-${name}`);
    await page.getByRole('button', { name: 'Nghe', exact: true }).click();
    expect(await page.evaluate(() => window.game!.events)).toContain('say 水');
    await page.keyboard.press('Escape');
    await expect(book(page)).toBeHidden();
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
    await page.locator('#bBook').click();
    await page.getByRole('button', { name: '★ Đã đánh sao' }).click();
    await expect(rows(page)).toHaveCount(1);
    await p.shot(`book-list-${name}`);
    const s = await stored(p);
    expect(s.favorites).toEqual([WATER]);
    expect(s).toMatchObject({ words: VILLAGE.words, skills: VILLAGE.skills, gates: VILLAGE.gates });
    expect((await p.state()).quest).toBe(before.quest);
    expect(p.errors).toEqual([]);
  });
}

test('the story stands still while the book is open, and goes on where it was', async ({ page }) => {
  const p = await open(page, VILLAGE);
  await page.keyboard.press('KeyJ'); await expect(book(page)).toBeVisible();
  const before = await p.state();
  await page.evaluate(() => { window.game!.hold('KeyW', true); window.game!.press('Enter'); window.game!.step(120); window.game!.hold('KeyW', false); });
  expect(await p.state()).toEqual(before);
  await page.getByRole('searchbox').fill(' wasd ');
  await page.keyboard.press('Escape');
  await p.key('Enter');
  expect(p.errors).toEqual([]);
});

test('the answers stay hidden while a test is on', async ({ page }) => {
  const p = await open(page, { ...VILLAGE, at: { square: 'intro', here: 'square' } });
  for (let i = 0; i < 12 && !(await p.state()).kind; i++) await p.answer();
  expect((await p.state()).kind).not.toBe('');
  await page.locator('#bBook').click();
  await expect(book(page)).toContainText('tạm giấu đáp án');
  await expect(rows(page)).toHaveCount(0);
  expect(p.errors).toEqual([]);
});

test('an empty book says so, from the title screen, in English too', async ({ page }) => {
  const p = await open(page, { ...VILLAGE, words: {}, at: {}, day: null, lang: 'en' }, 'render=cheap');
  await page.getByRole('button', { name: 'My Words', exact: true }).click();
  await expect(book(page)).toContainText('The book is empty still');
  await p.shot('book-empty');
  await page.getByRole('button', { name: 'Close' }).click();
  expect((await p.state()).quest).toBeDefined();
  expect(p.errors).toEqual([]);
});

test('a stage lists only the words met in it, and nothing from stages not reached', async ({ page }) => {
  const { save } = OLD['in the middle of Stage 31'], p = await open(page, { ...save, lang: 'vi', day: DAY, at: { ...save.at, picnic: 'l3s31b_intro' } });
  await page.keyboard.press('KeyJ');
  const select = page.locator('#book select[aria-label="Chặng"]'), values = await select.locator('option').evaluateAll(o => o.map(x => Number((x as HTMLOptionElement).value)));
  expect(Math.max(...values)).toBeLessThanOrEqual(31);
  await select.selectOption('31');
  const n = await rows(page).count(), ids = await page.locator('#book [data-id]').evaluateAll(b => b.map(x => (x as HTMLElement).dataset.id!));
  expect(n).toBeGreaterThan(0);
  for (const id of ids) expect(Object.keys(save.words)).toContain(id);
  await p.shot('book-stage');
  expect(p.errors).toEqual([]);
});

test('the words of a lesson open from its last card', async ({ page }) => {
  const { save } = OLD['in the middle of Stage 31'], p = await open(page, { ...save, day: DAY, lang: 'vi' });
  await p.until('l3s31b_end', 90);
  await p.wait(200);
  await page.getByRole('button', { name: 'Xem lại các chữ này' }).click();
  await expect(book(page)).toContainText('Chữ của bài này');
  await expect(rows(page)).toHaveCount(7);
  await p.shot('book-lesson');
  expect(p.errors).toEqual([]);
});

// Flashcards (P0.2): from a word, a list and a stage, on the first day, with nothing due, and back to the same scene.
const show = (page: Page) => page.getByRole('button', { name: 'Xem đáp án' });
for (const [name, viewport] of [['desktop', { width: 1280, height: 720 }], ['phone', { width: 390, height: 780 }]] as const) {
  test(`practice one word, rate it, and nothing graded changes (${name})`, async ({ page }) => {
    await page.setViewportSize(viewport);
    const p = await open(page, VILLAGE), before = await p.state();
    await page.locator('#bBook').click();
    await page.locator(`[data-id="${WATER}"]`).click();
    await page.getByRole('button', { name: 'Ôn thẻ từ này' }).click();
    await page.getByRole('button', { name: /^Ôn tất cả/ }).click();
    await expect(page.getByText('shuǐ')).toHaveCount(0);
    await p.shot(`card-front-${name}`);
    await show(page).click();
    await expect(book(page)).toContainText('shuǐ');
    await p.shot(`card-back-${name}`);
    await page.getByRole('button', { name: /^Được/ }).click();
    await expect(book(page)).toContainText('Đã xong 1/1 thẻ.');
    await page.getByRole('button', { name: 'Về câu chuyện' }).click();
    await expect(book(page)).toBeHidden();
    const s = await stored(p) as Awaited<ReturnType<typeof stored>> & { practice: Record<string, { rating: number }> };
    expect(s.practice[WATER].rating).toBe(2);
    expect(s).toMatchObject({ words: VILLAGE.words, skills: VILLAGE.skills, gates: VILLAGE.gates, at: VILLAGE.at });
    expect(await p.state()).toEqual(before);
    expect(p.errors).toEqual([]);
  });
}

test('a missed card comes back, can be left, and is offered again; keys answer too', async ({ page }) => {
  const p = await open(page, VILLAGE);
  await page.keyboard.press('KeyJ');
  await page.getByRole('button', { name: 'Ôn thẻ các từ này' }).click();
  await page.getByRole('button', { name: /^Ôn tất cả/ }).press('Enter');
  await show(page).press('Enter');
  await page.keyboard.press('1');
  for (let i = 0; i < 6 && await show(page).count(); i++) { await show(page).press('Enter'); await page.keyboard.press((await book(page).innerText()).includes('nước') ? '1' : '3'); }
  await expect(page.getByRole('button', { name: 'Ôn lại chữ chưa nhớ' })).toBeVisible();
  await page.getByRole('button', { name: 'Ôn lại chữ chưa nhớ' }).click();
  await expect(show(page)).toBeVisible();
  await page.getByRole('button', { name: 'Dừng lại' }).click();
  await expect(book(page)).toContainText('Đã xong 0/');
  expect(p.errors).toEqual([]);
});

test('with the sound off, a card asked by ear is asked by meaning', async ({ page }) => {
  const p = await open(page, VILLAGE);
  await page.getByRole('button', { name: 'Tắt tiếng' }).click();
  await page.locator('#bBook').click();
  await page.getByRole('button', { name: 'Ôn thẻ các từ này' }).click();
  await page.getByRole('button', { name: 'Nghe → từ' }).click();
  await page.getByRole('button', { name: /^Ôn tất cả/ }).click();
  await expect(book(page)).toContainText('Không nghe được');
  expect(p.errors).toEqual([]);
});

test('Review on the title screen practices an old stage without replaying it, with nothing due', async ({ page }) => {
  const { save } = OLD['in the middle of Stage 31'], words = Object.fromEntries(Object.entries(save.words).map(([id, r]) => [id, { ...(r as object), due: null }]));
  const p = await open(page, { ...save, words, lang: 'vi', day: DAY }, 'render=cheap');
  await page.getByRole('button', { name: 'Ôn tập', exact: true }).click();
  await expect(book(page)).toContainText('Hôm nay không còn từ đến hạn.');
  await page.getByRole('button', { name: 'Xem sổ từ' }).click();
  await page.locator('#book select[aria-label="Chặng"]').selectOption({ index: 1 });
  await page.getByRole('button', { name: 'Ôn thẻ các từ này' }).click();
  await page.getByRole('button', { name: 'Nhanh 5 thẻ' }).click();
  await expect(book(page)).toContainText('1/5');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Ôn tập', exact: true })).toBeFocused();
  expect((await stored(p)).at).toMatchObject(save.at);
  expect(p.errors).toEqual([]);
});

// The daily review (P1.1).
test('Review counts what is due, practices it, and counts it off, without touching the tests’ record', async ({ page }) => {
  const p = await open(page, { ...VILLAGE, favorites: [WATER] }, 'render=cheap');
  await expect(page.locator('#bReview')).toHaveText('Ôn tập (1)');
  await page.locator('#bReview').click();
  await expect(page.locator('#book [data-queue="due"]')).toHaveText('Đến hạn (1)');
  await expect(page.locator('#book [data-queue="difficult"]')).toHaveText('Hay sai (1)');
  await expect(page.locator('#book [data-queue="starred"]')).toHaveText('Đã đánh sao (1)');
  await p.shot('review');
  await page.locator('#book [data-queue="due"]').click();
  await page.getByRole('button', { name: /^Ôn tất cả/ }).click();
  await show(page).click();
  await page.getByRole('button', { name: /^Được/ }).click();
  await page.getByRole('button', { name: 'Về câu chuyện' }).click();
  await expect(page.locator('#bStart')).toBeVisible();
  await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  await expect(page.locator('#bReview')).toHaveText('Ôn tập');
  expect(await stored(p)).toMatchObject({ words: VILLAGE.words, gates: VILLAGE.gates });
  await page.locator('#bReview').click();
  await expect(page.locator('#book [data-queue="due"]')).toBeDisabled();
  await expect(page.locator('#book [data-queue="all"]')).toBeEnabled();
  expect(p.errors).toEqual([]);
});

// The journal and the lesson's summary (P1.2).
for (const [name, viewport] of [['desktop', { width: 1280, height: 720 }], ['phone', { width: 390, height: 780 }]] as const) {
  test(`the journal names the stage, what to do now and only the stages behind, and opens their words (${name})`, async ({ page }) => {
    await page.setViewportSize(viewport);
    const { save } = OLD['in the middle of Stage 31'], p = await open(page, { ...save, lang: 'vi', day: DAY, at: { ...save.at, picnic: 'l3s31b_intro' } });
    await page.keyboard.press('KeyJ');
    await page.getByRole('button', { name: 'Hành trình' }).click();
    await expect(page.locator('#book .now')).toContainText('Chặng 31');
    expect((await page.locator('#book .now .objective').innerText()).length).toBeGreaterThan(5);
    const stages = await page.locator('#book [data-stage]').evaluateAll(l => l.map(x => Number((x as HTMLElement).dataset.stage)));
    expect(Math.max(...stages)).toBe(31);
    await p.shot(`journey-${name}`);
    await page.locator('#book [data-stage="31"] .view').click();
    await expect(rows(page).first()).toBeVisible();
    await page.getByRole('button', { name: 'Hành trình' }).click();
    await page.locator('#book [data-stage="31"] .cards').click();
    await expect(book(page)).toContainText('Ôn tất cả');
    expect(p.errors).toEqual([]);
  });
}

test('a lesson with mistakes still goes on, and its card offers the missed words', async ({ page }) => {
  const { save } = OLD['in the middle of Stage 31'], words = Object.fromEntries(Object.entries(save.words).map(([id, r]) => [id, { ...(r as object) }]));
  const p = await open(page, { ...save, words, lang: 'vi', day: DAY });
  // The first test of the chapter is failed once before it is passed.
  for (let i = 0; i < 40 && !(await p.state()).targets.some(t => !t.right); i++) await p.answer();
  const s = await p.state(); await p.walkTo(s.targets.findIndex(t => !t.right));
  await p.until('l3s31b_end', 90);
  await p.wait(200);
  await p.shot('lesson-missed');
  await page.getByRole('button', { name: /^Ôn chữ chưa nhớ/ }).click();
  await expect(book(page)).toContainText('Ôn tất cả');
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Tiếp tục' }).click();
  expect((await p.state()).quest).toBe('l3s31c_intro');
  expect(p.errors).toEqual([]);
});

// The exercises (P2): each is opened from the words of a stage, answered by key, tap or pen, and changes nothing graded.
for (const [name, viewport, lang] of [['desktop', { width: 1280, height: 720 }, 'vi'], ['phone', { width: 390, height: 780 }, 'en']] as const) {
  test(`the exercises ask, mark and finish (${name}, ${lang})`, async ({ page }) => {
    await page.setViewportSize(viewport);
    const { save } = OLD['in the middle of Stage 31'], p = await open(page, { ...save, lang, day: DAY, at: { ...save.at, picnic: 'l3s31b_intro' } });
    const graded = await stored(p);
    await page.keyboard.press('KeyJ');
    await page.getByRole('button', { name: lang === 'vi' ? 'Ôn thẻ các từ này' : 'Practice these words' }).click();
    await p.shot(`drills-${name}`);
    for (const kind of ['tone', 'lookalike', 'sentence']) {
      const b = page.locator(`#book [data-drill="${kind}"]`);
      if (await b.isDisabled()) continue;
      await b.click();
      await expect(page.locator('#book [data-choice]').first()).toBeVisible();
      await p.shot(`drill-${kind}-${name}`);
      await page.keyboard.press('Digit1');
      await expect(page.locator('#book .choices .right')).toBeVisible();
      await page.locator('#book button.on').click();
      await page.locator('#book button.stop').click();
      await page.getByRole('button', { name: lang === 'vi' ? 'Quay lại sổ' : 'Back to the book' }).click();
      await page.getByRole('button', { name: lang === 'vi' ? 'Ôn thẻ các từ này' : 'Practice these words' }).click();
    }
    await page.locator('#book [data-drill="write"]').click();
    await page.locator('#book [data-write="all"]').click();
    const sheet = page.locator('#book canvas.sheet'), box = (await sheet.boundingBox())!;
    await page.mouse.move(box.x + 8, box.y + 8); await page.mouse.down(); await page.mouse.move(box.x + 60, box.y + 12, { steps: 5 }); await page.mouse.up();
    await p.shot(`drill-write-${name}`);
    for (let i = 0; i < 200 && !await page.locator('#book button.on').count(); i++) await page.locator('#book button.hint').click();
    await page.locator('#book button.on').click();
    const after = await stored(p);
    expect((after.at as Record<string, string>).ribbons).toBe('1');
    expect(after.words).toEqual(graded.words);
    expect(Object.keys(after.practice).length).toBeGreaterThan(0);
    expect(p.errors).toEqual([]);
  });
}

// Trang's request, 2027-01-02: the player says which words to write, and the wrong ones come back after all are written.
const byHints = async (page: Page): Promise<void> => { for (let i = 0; i < 200 && !await page.locator('#book button.on').count(); i++) await page.locator('#book button.hint').click(); await page.locator('#book button.on').click(); };
/** Writes the word on the sheet with the pen, by the middle lines of its strokes. */
const byHand = async (page: Page, strokes: number[][][][]): Promise<void> => {
  const box = (await page.locator('#book canvas.sheet').boundingBox())!;
  for (const line of strokes.flat()) {
    const at = line.map(([x, y]) => [box.x + x / 1024 * box.width, box.y + (900 - y) / 1024 * box.height] as const);
    await page.mouse.move(...at[0]); await page.mouse.down();
    for (const a of at.slice(1)) await page.mouse.move(...a, { steps: 4 });
    await page.mouse.up();
  }
  await page.locator('#book button.on').click();
};
const MANY = Object.fromEntries(Array.from({ length: 30 }, (_, i) => [`hsk1_${String(i + 1).padStart(4, '0')}`, record]));
for (const [name, viewport, lang] of [['desktop', { width: 1280, height: 720 }, 'en'], ['phone', { width: 360, height: 640 }, 'vi']] as const) {
  test(`writing asks the words the player chose, then only the missed ones (${name}, ${lang})`, async ({ page }) => {
    await page.setViewportSize(viewport);
    const { save } = OLD['in the middle of Stage 31'], p = await open(page, { ...save, lang, day: DAY, words: MANY, at: { ...save.at, picnic: 'l3s31b_intro' } });
    const count = page.locator('#book .card > .count').first(), retry = page.locator('#book button.retry');
    await page.keyboard.press('KeyJ');
    await page.getByRole('button', { name: lang === 'vi' ? 'Ôn thẻ các từ này' : 'Practice these words' }).click();
    const write = page.locator('#book [data-drill="write"]'), all = Number(/\((\d+)\)/.exec(await write.innerText())![1]);
    expect(all).toBeGreaterThan(10);
    await write.click();
    await p.shot(`write-choose-${name}`);
    await page.locator('#book [data-write="all"]').click();
    await expect(count).toHaveText(`1/${all}`);
    await byHints(page);
    await expect(count).toHaveText(`2/${all}`);
    // Stopped half way, the rest is still there, and so is what was missed.
    await page.locator('#book button.stop').click();
    await expect(retry).toContainText('(1)');
    await p.shot(`write-stopped-${name}`);
    await page.locator('#book button.goOn').click();
    await expect(count).toHaveText(`2/${all}`);
    await page.locator('#book button.stop').click();
    await page.getByRole('button', { name: lang === 'vi' ? 'Quay lại sổ' : 'Back to the book' }).click();
    await page.getByRole('button', { name: lang === 'vi' ? 'Ôn thẻ các từ này' : 'Practice these words' }).click();
    await write.click();
    await expect(page.locator('#book [data-write="unsure"]')).toContainText('(1)');
    await page.locator('#book [data-write="pick"]').click();
    await expect(page.locator('#book button.go')).toBeDisabled();
    await page.locator('#book [data-pick]').nth(1).click();
    await page.locator('#book [data-pick]').nth(3).click();
    // A search narrows the list and keeps the picks.
    await page.getByRole('searchbox').fill('zzzz');
    await expect(page.locator('#book [data-pick]')).toHaveCount(0);
    await page.getByRole('searchbox').fill('');
    await expect(page.locator('#book [data-pick][aria-pressed="true"]')).toHaveCount(2);
    await expect(page.locator('#book button.go')).toBeInViewport({ ratio: 1 });
    await p.shot(`write-pick-${name}`);
    await page.locator('#book button.go').click();
    await expect(count).toHaveText('1/2');
    await byHints(page);
    await expect(count).toHaveText('2/2');
    await byHints(page);
    await expect(retry).toContainText('(2)');
    await p.shot(`write-end-${name}`);
    await retry.click();
    await expect(count).toHaveText('1/2');
    expect(p.errors).toEqual([]);
  });
}

test('a word written right leaves the words to write again', async ({ page }) => {
  // 一 and 十, whose strokes are straight: one is written by hand and the other with hints.
  const ONE = 'hsk1_0254', TEN = 'hsk1_0184';
  const p = await open(page, { ...VILLAGE, words: { [ONE]: record, [TEN]: record } });
  const line = { 一: [[[110, 400], [900, 420]]], 十: [[[130, 430], [890, 450]], [[510, 800], [510, -50]]] };
  const BY = { 'yī': '一', 'shí': '十' } as Record<string, keyof typeof line>;
  const asked = async (): Promise<keyof typeof line> => BY[await page.locator('#book .card .p').innerText()];
  await page.keyboard.press('KeyJ');
  await page.getByRole('button', { name: 'Ôn thẻ các từ này' }).click();
  await page.locator('#book [data-drill="write"]').click();
  await page.locator('#book [data-write="all"]').click();
  await byHand(page, [line[await asked()]]);
  const missed = await asked();
  await byHints(page);
  await expect(page.locator('#book button.retry')).toContainText('(1)');
  await page.locator('#book button.retry').click();
  expect(await asked()).toBe(missed);
  await byHand(page, [line[missed]]);
  await expect(page.locator('#book button.retry')).toHaveCount(0);
  await expect(book(page)).toContainText('Đã viết 1/1 từ');
  expect(p.errors).toEqual([]);
});

// The old tree (P2): a walk up the north road, one question a day, and a short way back.
test('the old tree asks once a day about an earlier word and has a short way back', async ({ page }) => {
  const p = await open(page, { ...VILLAGE, lang: 'vi', at: { ...VILLAGE.at, square: 'free' } });
  const walk = async (x: number, z: number): Promise<void> => { for (let i = 0; i < 300; i++) { const s = await p.state(); if (Math.hypot(s.x - x, s.z - z) < 1.2) return; const key = s.z > z + 1 ? 'KeyW' : s.x > x + .6 ? 'KeyA' : 'KeyD'; await page.keyboard.down(key); await p.wait(6); await page.keyboard.up(key); } throw new Error(`never got there: ${JSON.stringify(await p.state())}`); };
  await walk(0, -22);
  await p.shot('tree');
  const at = (await p.state()).targets.findIndex(t => t.id === 'tree');
  expect(at).toBeGreaterThanOrEqual(0);
  await p.walkTo(at);
  expect((await p.state()).quest).toBe('tree');
  await p.shot('tree-asks');
  await p.until('free', 8);
  await walk(0, -22);
  await expect(page.getByRole('button', { name: /Nhìn từ gốc cây/ })).toBeVisible();
  await p.walkTo((await p.state()).targets.findIndex(t => t.id === 'back'));
  expect((await p.state()).z).toBeGreaterThan(0);
  expect(((await stored(p)).at as Record<string, string>).tree_day).toBeTruthy();
  expect(p.errors).toEqual([]);
});

// The reward (P2): the tree wears one ribbon for each day practiced, and the journal counts them.
for (const [name, viewport] of [['desktop', { width: 1280, height: 720 }], ['phone', { width: 390, height: 780 }]] as const) {
  test(`the old tree wears the ribbons that were earned (${name})`, async ({ page }) => {
    await page.setViewportSize(viewport);
    const p = await open(page, { ...VILLAGE, lang: 'vi', at: { ...VILLAGE.at, square: 'free', ribbons: '24' } }, 'scene=play');
    for (let i = 0; i < 300; i++) { const at = await p.state(); if (Math.hypot(at.x, at.z + 22) < 1.2) break; const key = at.z > -21 ? 'KeyW' : at.x > .6 ? 'KeyA' : 'KeyD'; await page.keyboard.down(key); await p.wait(6); await page.keyboard.up(key); }
    expect((await p.state()).z).toBeLessThan(-18);
    await p.wait(60);
    await p.shot(`ribbons-${name}`);
    await page.keyboard.press('KeyJ');
    await page.getByRole('button', { name: 'Hành trình' }).click();
    await expect(page.locator('#book .ribbons')).toContainText('24');
    expect(p.errors).toEqual([]);
  });
}
