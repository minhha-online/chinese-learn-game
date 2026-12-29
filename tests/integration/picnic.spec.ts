// Stage 9, The Empty Seat (design/stage-9-plan.md), played from start to end in the single-file build. It opens by its address only.
import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { KEY, Player, type State } from './player';
import { putSave, record, saveOf } from './saves';

test.setTimeout(150_000);
const NEW = { 牛奶: 'hsk1_0151', 苹果: 'hsk1_0159', 水果: 'hsk1_0194', 喜欢: 'hsk1_0241' };
const WHO = ['picnic', ...Object.keys(JSON.parse(readFileSync('data/stages/picnic_players.json', 'utf8')) as object).map(k => `picnic-${k}`)];
interface Kept { words: Record<string, Record<string, unknown>>; at: Record<string, string>; skills: Record<'listen' | 'read' | 'write', string>; gates: { asked: number }[]; day: number }
const kept = (page: Page, who: string): Promise<Kept> => page.evaluate(k => JSON.parse(localStorage.getItem(k)!), `${KEY}-${who}`);
const fit = (s: State): Record<string, unknown> => (s.place as unknown as { fit: Record<string, unknown> }).fit;
/** Opens the picnic of one player, at a step when one is given. */
async function visit(page: Page, who: string, o: { step?: string; at?: Record<string, string>; query?: string } = {}): Promise<Player> {
  const p = new Player(page);
  if (o.step) await page.addInitScript(([k, at]) => { const s = JSON.parse(localStorage.getItem(k)!); if (s && !s.at.jumped) { Object.assign(s.at, JSON.parse(at), { jumped: '1' }); localStorage.setItem(k, JSON.stringify(s)); } }, [`${KEY}-${who}`, JSON.stringify({ picnic: o.step, ...o.at })]);
  await p.open(`scene=play&${o.query ?? 'render=cheap'}#${who}`);
  if (o.step) { await p.wait(5); await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function'); expect((await p.state()).quest).toBe(o.step); }
  return p;
}
const spoken = (page: Page): Promise<string[]> => page.evaluate(() => (window.game!.events as string[]).filter(e => /^(say|novoice)/.test(e)));
const pick = async (p: Player, id: string): Promise<void> => p.walkTo((await p.state()).targets.findIndex(t => t.id === id));
/** Does the card leave the panel and its buttons free, and show all its words? */
const clear = (page: Page): Promise<boolean> => page.evaluate(() => {
  const s = document.querySelector('#sheet'), grid = document.querySelector('#sheet .grid'); if (!s || !grid) return true;
  const b = (e: Element): number => e.getBoundingClientRect().bottom;
  return b(s) <= document.getElementById('panel')!.getBoundingClientRect().top && b(grid) <= b(s);
});

for (const [name, viewport] of [['desktop', { width: 1280, height: 720 }], ['phone', { width: 390, height: 780 }]] as const) for (const who of ['picnic-beginner', 'picnic-strong']) {
  test(`${who} can finish the picnic (${name})`, async ({ page }) => {
    await page.setViewportSize(viewport);
    const p = await visit(page, who, { query: '' });
    let seen = '';
    for (let i = 0; i < 60; i++) {
      const s = await p.state(), n = `${who}-${name}-${s.quest}`;
      if (s.quest !== seen) { seen = s.quest; await p.wait(100); await p.shot(n); expect(await clear(page), s.quest).toBe(true); }
      if (s.quest === 'pc_end') break;
      await p.answer({ done: async q => { await p.wait(70); await p.shot(`${who}-${name}-${q}-done`); if (/trace|ink/.test(q)) { await p.wait(60); await p.shot(`${who}-${name}-${q}-card`); expect(await clear(page), `${q}: the card hides the panel`).toBe(true); } } });
    }
    expect((await p.state()).quest).toBe('pc_end');
    await p.wait(260); await p.shot(`${who}-${name}-pc_end-risen`);
    expect((await spoken(page)).filter(e => e.startsWith('novoice'))).toEqual([]);
    expect(p.errors).toEqual([]);
  });
}

for (const who of WHO) test(`${who}: a clean visit ends the same way, with the words due tomorrow and the real save untouched`, async ({ page }) => {
  const p = await visit(page, who);
  await p.wait(5);
  const own = await page.evaluate(k => localStorage.getItem(k), KEY), f = fit(await p.state()), path: string[] = [];
  for (let i = 0; i < 60 && (await p.state()).quest !== 'pc_end'; i++) { const id = (await p.state()).quest; if (path.at(-1) !== id) path.push(id); await p.answer(); }
  const s = await kept(page, who);
  expect((await p.state()).quest).toBe('pc_end');
  expect(path.includes('pc_ink')).toBe(f.ink !== 'once');
  expect(path.includes('pc_lantern')).toBe(f.extra);
  const kinds = p.kinds.map(k => k.split(':')[1]);
  expect(kinds.every((k, i) => k !== kinds[i - 1]), kinds.join()).toBe(true);
  expect(p.strays).toEqual([]);
  for (const [w, id] of Object.entries(NEW)) expect(s.words[id], w).toMatchObject({ met: true, due: s.day + 1, escaped: false });
  expect(s.at).toMatchObject({ picnic_done: '1', picnic_drink: '水' });
  expect((await spoken(page)).slice(-2)).toEqual(['say 请喝水。', 'say 我想喝水。']);
  expect(await page.evaluate(k => localStorage.getItem(k), KEY)).toBe(own);
  expect(p.errors).toEqual([]);
});

for (const who of WHO) test(`${who}: every mistake is answered, and the picnic can still be finished`, async ({ page }) => {
  const p = await visit(page, who, { query: '' }), tried = new Set<string>();
  for (let i = 0; i < 150; i++) {
    const s = await p.state();
    if (s.quest === 'pc_end') break;
    const heard = (await spoken(page)).at(-1), wrong = s.solved ? -1 : s.targets.findIndex(t => !t.right && !tried.has(`${s.quest} ${heard} ${t.id}`));
    if (wrong < 0) { await p.answer(); continue; }
    tried.add(`${s.quest} ${heard} ${s.targets[wrong].id}`);
    await p.walkTo(wrong);
    expect(await p.state()).toMatchObject({ quest: s.quest, solved: false, miss: s.miss + 1 });
    await expect(page.locator('#msg')).not.toBeEmpty();
    if (who === 'picnic' || who === 'picnic-strong') { await p.wait(50); await p.shot(`${who}-wrong-${s.quest}-${s.targets[wrong].id}`); await p.wait(120); } else await p.wait(170);
  }
  expect((await p.state()).quest).toBe('pc_end');
  expect(tried.size).toBeGreaterThanOrEqual(7);
  const s = await kept(page, who);
  expect(s.skills.listen.at(-1)).toBe('0');
  for (const id of Object.values(NEW)) expect(s.words[id]).toMatchObject({ met: true, due: s.day + 1 });
  expect(p.errors).toEqual([]);
});

test('the right one is not always in the same place', async ({ page }) => {
  const places = new Set<number>();
  for (const seed of [1, 2, 3, 4, 5, 6, 8, 9]) {
    const p = await visit(page, 'picnic');
    await page.evaluate(() => localStorage.clear()); await page.goto(`http://game.test/?manual=1&scene=play&render=cheap&seed=${seed}#picnic`); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
    await p.until('pc_drink'); await p.wait(5);
    places.add((await p.state()).targets.findIndex(t => t.right));
  }
  expect(places.size).toBeGreaterThan(1);
});

test('a strong player hears two wishes at once: half an order is not the end, and no tea means no tea', async ({ page }) => {
  const p = await visit(page, 'picnic-strong', { step: 'pc_girl', at: { picnic_ear: 'ok' }, query: '' });
  await p.wait(80);
  expect((await spoken(page)).at(-1)).toBe('say 我想喝牛奶、吃苹果，不要茶。');
  await pick(p, 'milk'); await p.wait(60); await p.shot('order-half');
  expect(await p.state()).toMatchObject({ solved: false, miss: 0 });
  await pick(p, 'tea'); await p.wait(40); await p.shot('order-tea');
  await expect(page.locator('#msg')).toContainText('không lấy trà');
  await p.wait(170); await pick(p, 'apples');
  expect(await p.state()).toMatchObject({ solved: true, miss: 1 });
});

test('asking again gives a short answer, and never counts as heard alone', async ({ page }) => {
  const p = await visit(page, 'picnic-reader', { step: 'pc_drink', query: '' });
  await p.wait(80); const before = await kept(page, 'picnic-reader');
  await expect(page.locator('#panel')).toContainText('cứ hỏi lại');
  await p.key('KeyG', 30); await p.shot('ask-again');
  await p.wait(140);
  expect((await spoken(page)).slice(-2)).toEqual(['say 喜欢喝什么？', 'say 茶，我喜欢喝茶。']);
  await pick(p, 'tea');
  expect((await p.state()).solved).toBe(true);
  const after = await kept(page, 'picnic-reader');
  expect(after.skills.listen).toBe(before.skills.listen);
  expect(after.at.picnic_ear).toBe('asked');
  expect(after.words[NEW.喜欢]?.kinds ?? []).toEqual([]);
});

test('without sound it can be read instead, and listening stays untested', async ({ page }) => {
  const p = await visit(page, 'picnic', {});
  await p.key('KeyM', 5);
  await p.until('pc_drink'); await p.wait(20);
  expect((await p.state()).targets).toEqual([]);
  await p.key('KeyG', 10); await p.shot('no-sound');
  await expect(page.locator('#panel svg[aria-label*="茶"]').first()).toBeVisible();
  await p.until('pc_end');
  const s = await kept(page, 'picnic');
  expect(s.skills.listen).toBe('');
  expect(s.words[NEW.苹果].kinds).toEqual([]);
});

test('any drink is the right answer, and a later visit remembers it', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'pc_seat', query: '' });
  await p.wait(60);
  expect((await p.state()).targets.map(t => t.right)).toEqual([true, true, true]);
  await pick(p, 'milk'); await p.until('pc_end');
  expect((await spoken(page)).slice(-2)).toEqual(['say 请喝牛奶。', 'say 我想喝水。']);
  await p.wait(260); await p.shot('lantern-milk');
  await p.key('KeyN', 30); expect((await p.state()).quest).toBe('pc_intro');
  await p.until('pc_seat'); await p.wait(20);
  await expect(page.locator('#panel svg[aria-label="奶"]').first()).toBeVisible();
});

for (const step of ['pc_cart', 'pc_drink', 'pc_hamper', 'pc_cow', 'pc_trace', 'pc_ink', 'pc_girl', 'pc_seat', 'pc_lantern', 'pc_memory']) test(`a reload at ${step} goes on from there`, async ({ page }) => {
  const p = await visit(page, 'picnic-nopen', { step });
  await p.until('pc_end');
  expect(p.errors).toEqual([]);
});

test('an old save goes in whole and the picnic never writes to it; the next day the gate asks the four new words', async ({ page }) => {
  await putSave(page, saveOf({ day: 99999, words: { hsk1_0001: record({ escaped: true, misses: 2 }) } }));
  const p = await visit(page, 'picnic');
  await p.until('pc_end');
  const s = await kept(page, 'picnic');
  expect(s.words.hsk1_0001).toMatchObject({ escaped: true, misses: 2 });
  expect(Object.keys((await p.save()).words)).toHaveLength(9);
  const day = await page.evaluate(k => { const v = JSON.parse(localStorage.getItem(k)!); v.day -= 1; for (const w of Object.values(v.words) as { due: number | null; last: number }[]) if (w.due) { w.due -= 1; w.last -= 1; } localStorage.setItem(k, JSON.stringify(v)); return v.day; }, `${KEY}-picnic`);
  await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  expect((await p.state()).quest).toBe('gate');
  await p.until('gateEnd');
  const later = await kept(page, 'picnic');
  for (const [w, id] of Object.entries(NEW)) expect(later.words[id].last, w).toBe(day + 1);
});

test('writing from memory shows no trace of the answer', async ({ page }) => {
  const p = await visit(page, 'picnic-nopen', { step: 'pc_ink' });
  await p.wait(40);
  expect((await p.state()).pad!.mode).toBe('blank');
  await expect(page.locator('body')).not.toContainText('奶');
  await expect(page.locator('svg[aria-label*="奶"]')).toHaveCount(0);
});

test('English shows no Vietnamese at the picnic', async ({ page }) => {
  const vi = /[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i, found: string[] = [];
  const p = await visit(page, 'picnic-nopen', { query: 'render=cheap&lang=en' });
  for (let i = 0; i < 60; i++) {
    const text = await page.locator('body').innerText();
    if (vi.test(text)) found.push(text);
    if ((await p.state()).quest === 'pc_end') break;
    await p.answer({ done: async () => { await p.wait(110); const t = await page.locator('body').innerText(); if (vi.test(t)) found.push(t); } });
  }
  expect((await p.state()).quest).toBe('pc_end');
  expect(found).toEqual([]);
});

test('without the address the village opens as always', async ({ page }) => {
  await putSave(page, saveOf({ day: 99999 }));
  const p = new Player(page);
  await p.open('scene=play&render=cheap');
  expect((await p.state()).quest).toBe('free');
});

test.describe('with taps only, on a phone', () => {
  test.use({ viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true });
  for (const step of ['pc_cart', 'pc_drink', 'pc_hamper', 'pc_girl', 'pc_seat']) test(`${step} can be answered`, async ({ page }) => {
    const p = await visit(page, 'picnic-strong', { step, at: { picnic_ear: 'ok' } });
    await p.wait(90);
    for (let i = 0; i < 90 && !(await p.state()).solved; i++) {
      const t = (await p.state()).targets.find(o => o.right)?.at;
      if (t) { expect(t.x > 5 && t.x < 385 && t.y > 60 && t.y < 620, JSON.stringify(t)).toBe(true); await page.touchscreen.tap(t.x, t.y); }
      await p.wait(45);
    }
    expect(await p.state()).toMatchObject({ solved: true, miss: 0 });
  });
});
