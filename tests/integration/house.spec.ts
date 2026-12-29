// Stage 3, Pigsy's House, played from start to end in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { Player } from './player';
import { putSave, record, saveOf } from './saves';

test.setTimeout(150_000);
/** The stage's seventeen words. */
const IDS = { 家: '0085', 女: '0152', 男: '0138', 好: '0072', 字: '0296', 他: '0200', 她: '0202', 你好: '0147', 妈妈: '0117', 爸爸: '0004', 哥哥: '0060', 弟弟: '0039', 姐姐: '0092', 妹妹: '0121', 爱: '0001', 谢谢: '0240', 是: '0186' };
const at = (step: string): object => ({ ...saveOf({ day: 99999 }), at: { square: 'free', here: 'house', house: step } });
/** Does the card leave the panel and its buttons free? */
const clear = (page: Page): Promise<boolean> => page.evaluate(() => document.getElementById('sheet')!.getBoundingClientRect().bottom <= document.getElementById('panel')!.getBoundingClientRect().top);

for (const [name, viewport] of [['desktop', { width: 1280, height: 720 }], ['phone', { width: 390, height: 780 }]] as const) for (const [part, first, last, tests] of [['1a', 'h_intro', 'h_guess', 4], ['1b', 'h_guess', 'f_intro', 4], ['2a', 'f_intro', 'f_hunt', 5], ['2b', 'f_hunt', 'free', 4]] as const) {
  test(`part ${part} of Pigsy's House can be finished (${name})`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await putSave(page, at(first));
    const p = new Player(page);
    await p.open('scene=play');
    let seen = '';
    for (let i = 0; i < 90; i++) {
      const s = await p.state();
      if (s.quest === last) break;
      if (s.quest !== seen) { seen = s.quest; await p.wait(100); await p.shot(`house-${name}-${s.quest}`); if (s.quest === 'h_rest' || s.quest === 'f_end') expect(await clear(page), s.quest).toBe(true); }
      await p.answer({ done: async q => { await p.wait(80); await p.shot(`house-${name}-${q}-done`); if (q.includes('teach')) { await p.wait(60); await p.shot(`house-${name}-${q}-card`); expect(await clear(page), `${q}: the card hides the panel`).toBe(true); } } });
    }
    expect((await p.state()).quest).toBe(last);
    const kinds = p.kinds.map(k => k.split(':')[1]);
    expect(kinds.every((k, i) => k !== kinds[i - 1])).toBe(true);
    expect(kinds).toHaveLength(tests);
    expect(await page.evaluate(() => (window.game!.events as string[]).filter(e => e.startsWith('novoice')))).toEqual([]);
    expect(p.errors).toEqual([]);
  });
}

test('a clean run teaches every word in three kinds of test, one from memory, then goes home', async ({ page }) => {
  await putSave(page, at('h_intro'));
  const p = new Player(page);
  await p.open('scene=play&render=cheap');
  await p.until('f_end', 160);
  const save = await p.save(), kinds = p.kinds.map(k => k.split(':')[1]);
  expect(kinds).toHaveLength(17);
  expect(kinds.every((k, i) => k !== kinds[i - 1])).toBe(true);
  for (const [w, id] of Object.entries(IDS)) {
    const r = save.words['hsk1_' + id] as { kinds: string[]; escaped: boolean; due: number | null };
    expect(new Set(r.kinds).size, `${w} in ${r.kinds}`).toBeGreaterThanOrEqual(3);
    expect(r.kinds.some(k => k === 'T8' || k === 'T12'), `${w} from memory`).toBe(true);
    expect(r.escaped).toBe(false);
    expect(r.due).not.toBeNull();
  }
  expect((await p.state()).clean).toBe((await p.state()).asked);
  await p.key('Enter');
  expect((await p.state()).quest).toBe('free');
  expect((await p.save()).at).toMatchObject({ here: 'square', house: 'done' });
});

test("door 三 in the village leads to Pigsy's House, and a rest comes back to the same step", async ({ page }) => {
  await putSave(page, { ...saveOf({ day: 99999 }), at: { square: 'free', house: 'h_rest' } });
  const p = new Player(page);
  await p.open('scene=play&render=cheap');
  const door = async (): Promise<void> => p.walkTo((await p.state()).targets.findIndex(t => t.id === 'door三'));
  expect((await p.state()).targets.map(t => t.id)).toEqual(expect.arrayContaining(['door一', 'door二', 'door三']));
  await door();
  expect((await p.state()).quest).toBe('h_rest');
  await p.key('KeyN');
  expect((await p.state()).quest).toBe('free');
  await door();
  expect((await p.state()).quest).toBe('h_rest');
  await p.page.reload();
  await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  expect((await p.state()).quest).toBe('h_rest');
});

test('the forge: a wrong pair bounces off, both parts come back, and only the asked word gets away', async ({ page }) => {
  await putSave(page, at('h_forge1'));
  const p = new Player(page);
  await p.open('scene=play');
  await p.wait(60);
  const pick = async (ch: string): Promise<void> => p.walkTo((await p.state()).targets.findIndex(t => t.id.startsWith(ch)));
  expect((await p.state()).targets).toHaveLength(4);
  await pick('宀');
  expect(await p.state()).toMatchObject({ miss: 0, solved: false });
  await p.wait(50); await p.shot('house-forge-held');
  await expect(page.locator('#say svg[aria-label="宀"]')).toHaveCount(1);
  await pick('女');
  expect(await p.state()).toMatchObject({ miss: 1, solved: false, targets: [] });
  await expect(page.locator('#msg svg[aria-label="安"]')).toHaveCount(1);
  await p.wait(60); await p.shot('house-forge-wrong');
  await p.wait(120);
  expect((await p.state()).targets).toHaveLength(4);
  await pick('豕'); await pick('宀'); // the other way round is just as right
  await p.wait(40); await p.shot('house-forge-right');
  await p.wait(150);
  for (let i = 0; i < 6; i++) { const s = await p.state(); if (s.solved || s.quest !== 'h_forge1') break; await p.walkTo(s.targets.findIndex(t => t.right)); await p.wait(20); }
  const words = (await p.save()).words;
  expect(words['hsk1_' + IDS.家].escaped).toBe(true);
  expect(words['hsk1_' + IDS.男]).toMatchObject({ escaped: false, kinds: ['T3'] });
});

test('a wrong first guess costs nothing, and earns nothing', async ({ page }) => {
  await putSave(page, at('f_guess'));
  const p = new Player(page);
  await p.open('scene=play');
  await p.wait(60);
  await p.walkTo((await p.state()).targets.findIndex(t => !t.right));
  expect(await p.state()).toMatchObject({ miss: 1, solved: false });
  await expect(page.locator('#msg')).not.toBeEmpty();
  await p.shot('house-guess-wrong');
  for (let i = 0; i < 10 && !(await p.state()).solved; i++) { await p.wait(160); await p.answer(); if ((await p.state()).quest !== 'f_guess') break; }
  const words = (await p.save()).words;
  expect(words['hsk1_' + IDS.妈妈]).toBeUndefined();
  expect(words['hsk1_' + IDS.妹妹]).toMatchObject({ escaped: false, kinds: ['T11'] });
});

for (const step of ['h_signs1', 'h_fix1', 'h_guess', 'h_signs2', 'f_guess', 'f_fix', 'f_hunt', 'f_signs', 'f_lie']) {
  test(`${step}: every wrong choice of the first round is answered, and the test can still be finished`, async ({ page }) => {
    await putSave(page, at(step));
    const p = new Player(page);
    await p.open('scene=play&render=cheap');
    for (let miss = 1; miss < 5; miss++) {
      const i = (await p.state()).targets.findIndex(t => !t.right);
      if (i < 0) break;
      await p.walkTo(i);
      expect(await p.state()).toMatchObject({ quest: step, solved: false, miss });
      await expect(page.locator('#msg')).not.toBeEmpty();
      await p.wait(90);
    }
    for (let i = 0; i < 40 && (await p.state()).quest === step; i++) { await p.answer(); await p.wait(60); }
    expect((await p.save()).at.house).not.toBe(step);
    expect(p.errors).toEqual([]);
  });
}

test('writing from memory shows no trace of the answer', async ({ page }) => {
  for (const [step, ch] of [['h_plates', '女'], ['f_mend', '谢']] as const) {
    await page.addInitScript(([k, v]) => localStorage.setItem(k, v), ['stolen-words', JSON.stringify(at(step))]);
    const p = new Player(page);
    await p.open('render=cheap&scene=play');
    await p.wait(40);
    expect((await p.state()).pad!.mode).toBe('blank');
    await expect(page.locator('body')).not.toContainText(ch);
    await expect(page.locator(`svg[aria-label="${ch}"]`)).toHaveCount(0);
  }
});

test('English shows no Vietnamese in Pigsy’s House', async ({ page }) => {
  await putSave(page, at('h_intro'));
  const p = new Player(page), vi = /[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i, found: string[] = [];
  await p.open('render=cheap&scene=play&lang=en');
  for (let i = 0; i < 160; i++) {
    const text = await page.locator('body').innerText();
    if (vi.test(text)) found.push(text);
    if ((await p.state()).quest === 'f_end') break;
    await p.answer({ done: async () => { await p.wait(110); const t = await page.locator('body').innerText(); if (vi.test(t)) found.push(t); } });
  }
  expect((await p.state()).quest).toBe('f_end');
  expect(found).toEqual([]);
});

test('the Morning Gate can ask with the forge, and shows the answer after a wrong pair', async ({ page }) => {
  await putSave(page, saveOf({ words: Object.fromEntries((['家', '好', '他', '妈妈', '哥哥'] as const).map(w => ['hsk1_' + IDS[w], record({ kinds: ['T3'] })])) }));
  const p = new Player(page);
  await p.open('scene=play');
  await p.key('Enter', 90);
  let asked = 0;
  for (let i = 0; i < 14; i++) {
    const s = await p.state();
    if (s.quest === 'gateEnd') break;
    if (s.kind === 'T3' && !asked++) {
      await p.wait(60);
      await p.shot('gate-forge');
      await p.walkTo(s.targets.findIndex(t => !t.right)); await p.walkTo(0);
      expect(await p.state()).toMatchObject({ solved: true, failed: true });
      await p.wait(30); await p.shot('gate-forge-wrong');
      await p.key('Enter');
    } else while (!(await p.state()).solved && (await p.state()).quest === s.quest) await p.answer();
    if ((await p.state()).solved && (await p.state()).quest === s.quest) await p.key('Enter');
    await p.wait(60);
  }
  expect((await p.state()).quest).toBe('gateEnd');
  expect(asked).toBeGreaterThan(0);
  expect(p.errors).toEqual([]);
});

test.describe('with taps only, on a phone', () => {
  test.use({ viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true });
  for (const step of ['h_forge2', 'h_signs1', 'h_fix1', 'f_guess', 'f_hunt', 'f_lie']) test(`${step} can be answered`, async ({ page }) => {
    await putSave(page, at(step));
    const p = new Player(page);
    await p.open('scene=play&render=cheap');
    await p.wait(90);
    for (let i = 0; i < 90 && !(await p.state()).solved; i++) {
      const t = (await p.state()).targets.find(o => o.right)?.at;
      if (t) { expect(t.x > 5 && t.x < 385 && t.y > 60 && t.y < 620, JSON.stringify(t)).toBe(true); await page.touchscreen.tap(t.x, t.y); }
      await p.wait(45);
    }
    expect(await p.state()).toMatchObject({ solved: true, miss: 0 });
  });
});
