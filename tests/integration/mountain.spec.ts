// Stage 1, 72 Transformations, played from start to end in the single-file build.
import { expect, test } from '@playwright/test';
import { Player } from './player';
import { putSave, saveOf } from './saves';

test.setTimeout(150_000);
/** The stage's twelve words. */
const IDS = { 人: '0170', 大: '0024', 小: '0232', 天: '0207', 上: '0174', 下: '0225', 口: '0104', 日: '0172', 月: '0269', 一: '0254', 二: '0048', 三: '0173' };
const at = (step: string): object => ({ ...saveOf({ day: 99999 }), at: { square: 'free', here: 'mountain', mountain: step } });
const PART = [['desktop', { width: 1280, height: 720 }], ['phone', { width: 390, height: 780 }]] as const;

for (const [name, viewport] of PART) for (const [half, first, last] of [['first', 'g_intro', 'l_intro'], ['second', 'l_intro', 'free']] as const) {
  test(`the ${half} half of the mountain can be finished without the keyboard's letters (${name})`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await putSave(page, at(first));
    const p = new Player(page);
    await p.open('scene=play');
    let seen = '';
    for (let i = 0; i < 60; i++) {
      const s = await p.state();
      if (s.quest === last) break;
      if (s.quest !== seen) { seen = s.quest; await p.wait(80); await p.shot(`mountain-${name}-${s.quest}`); }
      await p.answer({ done: q => p.wait(50).then(() => p.shot(`mountain-${name}-${q}-done`)).then(() => q.includes('teach') ? p.wait(60).then(() => p.shot(`mountain-${name}-${q}-card`)) : undefined) });
    }
    expect((await p.state()).quest).toBe(last);
    const kinds = p.kinds.map(k => k.split(':')[1]);
    expect(kinds.every((k, i) => k !== kinds[i - 1])).toBe(true);
    expect(kinds).toHaveLength(half === 'first' ? 8 : 11);
    expect(await page.evaluate(() => (window.game!.events as string[]).filter(e => e.startsWith('novoice')))).toEqual([]);
    expect(p.errors).toEqual([]);
  });
}

test('a clean run teaches every word in three kinds of test, one from memory, then goes home', async ({ page }) => {
  await putSave(page, at('g_intro'));
  const p = new Player(page);
  await p.open('scene=play&render=cheap');
  await p.until('s_end', 90);
  const save = await p.save();
  for (const [ch, id] of Object.entries(IDS)) {
    const w = save.words['hsk1_' + id] as { kinds: string[]; escaped: boolean; due: number | null };
    expect(w.kinds.length, `${ch} in ${w.kinds}`).toBeGreaterThanOrEqual(3);
    expect(w.kinds.some(k => ['T8', 'T12', 'T13'].includes(k)), `${ch} from memory`).toBe(true);
    expect(w.escaped).toBe(false);
    expect(w.due).not.toBeNull();
  }
  expect((await p.state()).clean).toBe((await p.state()).asked);
  await p.key('Enter');
  expect((await p.state()).quest).toBe('free');
  expect((await p.save()).at).toMatchObject({ here: 'square', mountain: 'done' });
});

test('door 一 in the village leads to the mountain', async ({ page }) => {
  await putSave(page, saveOf({ day: 99999 }));
  const p = new Player(page);
  await p.open('scene=play&render=cheap');
  await p.walkTo((await p.state()).targets.findIndex(t => t.id === 'door一'));
  expect((await p.state()).quest).toBe('g_intro');
});

test('going home for a rest and coming back goes on from the same step', async ({ page }) => {
  await putSave(page, at('r_rest'));
  const p = new Player(page);
  await p.open('scene=play&render=cheap');
  await p.key('KeyN');
  expect((await p.state()).quest).toBe('free');
  await p.walkTo((await p.state()).targets.findIndex(t => t.id === 'door一'));
  expect((await p.state()).quest).toBe('r_rest');
});

test('every wrong shape is shown, is not marked right, and spoils only the words mixed up', async ({ page }) => {
  await putSave(page, at('r_bridge'));
  const p = new Player(page);
  await p.open('scene=play');
  await p.walkTo((await p.state()).targets.findIndex(t => t.id === '一')); // 二 is needed
  expect(await p.state()).toMatchObject({ quest: 'r_bridge', solved: false, miss: 1 });
  await p.wait(20); await p.shot('mountain-wrong-bridge');
  await p.wait(150);
  await p.until('r_signs');
  const words = (await p.save()).words;
  expect(words['hsk1_' + IDS.一].escaped).toBe(true);
  expect(words['hsk1_' + IDS.二].escaped).toBe(true);
  expect(words['hsk1_' + IDS.三]).toMatchObject({ escaped: false, kinds: ['T1'] });
});

for (const [step, wrong, next] of [['g_gate', ['人', '口'], 'g_signs'], ['r_hole', ['大', '人'], 'r_ink'], ['l_lift', ['下', '小'], 'l_signs'], ['s_shift', ['月', '口'], 's_hunt'], ['s_fall', ['大', '人'], 's_hunt2']] as const) {
  test(`${step}: both wrong shapes show what they are`, async ({ page }) => {
    await putSave(page, at(step));
    const p = new Player(page);
    await p.open('scene=play');
    for (const [i, ch] of wrong.entries()) {
      await p.walkTo((await p.state()).targets.findIndex(t => t.id === ch));
      expect(await p.state()).toMatchObject({ quest: step, solved: false, miss: i + 1 });
      await expect(page.locator('#msg')).not.toBeEmpty();
      await p.wait(45); await p.shot(`mountain-wrong-${step}-${i + 1}`);
      await p.wait(120);
    }
    await p.until(next);
  });
}

test.describe('with taps only, on a phone', () => {
  test.use({ viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true });
  /** Taps the marked place, again if it moved away in the meantime; walks on by the arrow at the edge when it is out of sight. */
  const tapTo = async (p: Player, right: boolean): Promise<void> => {
    const before = await p.state();
    for (let i = 0; i < 40; i++) {
      const s = await p.state();
      if (s.quest !== before.quest || s.solved || s.miss !== before.miss) return;
      const at = s.targets.find(t => t.right === right)?.at;
      if (at && at.x > 5 && at.x < 385 && at.y > 60 && at.y < 560) await p.page.touchscreen.tap(at.x, at.y);
      else if (s.targets.length) { const arrow = p.page.locator('.arrow:visible').first(); if (await arrow.count()) await arrow.tap(); }
      await p.wait(20);
    }
  };
  for (const step of ['g_gate', 'r_bridge', 'g_signs', 's_hunt', 's_hunt2']) test(`${step} can be answered, wrong first and then right`, async ({ page }) => {
    await putSave(page, at(step));
    const p = new Player(page);
    await p.open('scene=play&render=cheap');
    await p.wait(90);
    await tapTo(p, false);
    expect(await p.state()).toMatchObject({ solved: false, miss: 1 });
    for (let i = 0; i < 6 && !(await p.state()).solved; i++) { await p.wait(130); await tapTo(p, true); }
    expect((await p.state()).solved).toBe(true);
    await page.locator('#btns .hot').tap(); await p.wait(5);
    expect((await p.state()).quest).not.toBe(step);
  });
});

test('naming from memory shows no trace of the answer', async ({ page }) => {
  for (const [step, ch] of [['g_face', '口'], ['l_home', '上'], ['s_sky', '日']] as const) {
    await page.addInitScript(([k, v]) => localStorage.setItem(k, v), ['stolen-words', JSON.stringify(at(step))]);
    const p = new Player(page);
    await p.open('render=cheap&scene=play');
    await p.wait(40);
    expect((await p.state()).pad).toMatchObject({ ch, mode: 'blank' });
    await expect(page.locator('body')).not.toContainText(ch);
    await expect(page.locator(`svg[aria-label="${ch}"]`)).toHaveCount(0);
  }
});

test('English shows no Vietnamese on the mountain', async ({ page }) => {
  await putSave(page, at('g_intro'));
  const p = new Player(page), vi = /[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i, found: string[] = [];
  await p.open('render=cheap&scene=play&lang=en');
  for (let i = 0; i < 90; i++) {
    const text = await page.locator('body').innerText();
    if (vi.test(text)) found.push(text);
    if ((await p.state()).quest === 's_end') break;
    await p.answer({ done: async () => { await p.wait(100); const t = await page.locator('body').innerText(); if (vi.test(t)) found.push(t); } });
  }
  expect((await p.state()).quest).toBe('s_end');
  expect(found).toEqual([]);
});
