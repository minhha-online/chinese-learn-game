// Stage 5, Lightning Workshop, played from start to end in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { Player } from './player';
import { putSave, saveOf } from './saves';

test.setTimeout(240_000);
/** The stage's twenty words. */
const IDS = { 电话: '0034', 打电话: '0025', 电脑: '0035', 电视: '0036', 电影: '0037', 电影院: '0038', 手机: '0189', 飞机: '0054', 车: '0020', 火车: '0083', 开: '0097', 开车: '0098', 看: '0099', 听: '0209', 说话: '0197', 好看: '0074', 好听: '0075', 书: '0190', 书店: '0191', 饭店: '0051' };
const at = (step: string): object => ({ ...saveOf({ day: 99999 }), at: { square: 'free', here: 'workshop', workshop: step } });
/** Does the card leave the panel and its buttons free, and show all its words? Asked in our font and in a wide one, which phones without ours may use. */
const clear = async (page: Page): Promise<boolean> => {
  const fits = (): Promise<boolean> => page.evaluate(() => {
    const sheet = document.getElementById('sheet')!, bottom = (q: string): number => document.querySelector(q)!.getBoundingClientRect().bottom;
    return sheet.scrollHeight <= sheet.clientHeight + 1 && bottom('#sheet') <= bottom('#panel') - document.getElementById('panel')!.offsetHeight && bottom('#sheet .grid') <= bottom('#sheet');
  });
  const own = await fits(), wide = await page.addStyleTag({ content: '* { font-family: "DejaVu Sans" !important; }' }), both = own && await fits();
  await wide.evaluate(e => (e as Element).remove());
  return both;
};
/** The words on a picture card at the moment their characters show, and whether each one stays inside its own card. */
const inked = async (page: Page): Promise<boolean> => { await page.addStyleTag({ content: '.pic .hz { animation: none !important; opacity: 1; } .pic .draw { animation: none !important; opacity: .22 !important; }' }); return page.evaluate(() => {
  return [...document.querySelectorAll('#sheet .pic')].every(p => { const box = p.closest('.card')!.getBoundingClientRect(), l = [...p.querySelectorAll('.hz')].map(c => c.getBoundingClientRect()); return l.length > 0 && l.every((c, i) => c.width > 20 && c.left >= box.left - 1 && c.right <= box.right + 1 && (!i || c.left >= l[i - 1].right - 1)); });
}); };
const go = async (p: Player, id: string): Promise<void> => p.walkTo((await p.state()).targets.findIndex(t => t.id.replace(/^\?|\d+$/g, '') === id));

for (const [name, viewport] of [['desktop', { width: 1280, height: 720 }], ['phone', { width: 390, height: 780 }]] as const) for (const [part, first, last, tests] of [['1a', 'wa_intro', 'wa_lie1', 4], ['1b', 'wa_lie1', 'wa_dark', 4], ['1c', 'wa_dark', 'wb_intro', 2], ['2a', 'wb_intro', 'wb_teach2', 3], ['2b', 'wb_teach2', 'wb_name', 3], ['2c', 'wb_name', 'free', 3]] as const) {
  test(`part ${part} of the Lightning Workshop can be finished (${name})`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await putSave(page, at(first));
    const p = new Player(page);
    await p.open('scene=play');
    let seen = '';
    for (let i = 0; i < 110; i++) {
      const s = await p.state();
      if (s.quest === last) break;
      if (s.quest !== seen) { seen = s.quest; await p.wait(100); await p.shot(`workshop-${name}-${s.quest}`); if (s.quest === 'wa_rest' || s.quest === 'wb_end') expect(await clear(page), s.quest).toBe(true); }
      await p.answer({ done: async q => { await p.wait(80); await p.shot(`workshop-${name}-${q}-done`); if (q.includes('teach')) { await p.wait(60); expect(await clear(page), `${q}: the card hides the panel`).toBe(true); expect(await inked(page), `${q}: a word is cut off`).toBe(true); await p.shot(`workshop-${name}-${q}-card`); } } });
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
  await putSave(page, at('wa_intro'));
  const p = new Player(page);
  await p.open('scene=play&render=cheap');
  await p.until('wb_end', 260);
  const save = await p.save(), kinds = p.kinds.map(k => k.split(':')[1]);
  expect(kinds).toEqual(['T3', 'T5', 'T6', 'T8', 'T9', 'T11', 'T3', 'T12', 'T10', 'T8', 'T11', 'T6', 'T3', 'T11', 'T8', 'T9', 'T13', 'T7', 'T12']);
  for (const [w, id] of Object.entries(IDS)) {
    const r = save.words['hsk1_' + id] as { kinds: string[]; escaped: boolean; due: number | null };
    expect(new Set(r.kinds).size, `${w} in ${r.kinds}`).toBeGreaterThanOrEqual(3);
    expect(r.kinds.some(k => k === 'T8' || k === 'T12' || k === 'T13'), `${w} from memory`).toBe(true);
    expect(r.escaped).toBe(false);
    expect(r.due).not.toBeNull();
  }
  expect((await p.state()).clean).toBe((await p.state()).asked);
  expect(p.strays).toEqual([]);
  await p.key('Enter');
  expect((await p.state()).quest).toBe('free');
  expect((await p.save()).at).toMatchObject({ here: 'square', workshop: 'done' });
});

test('door 五 in the village leads to the Lightning Workshop, and a rest comes back to the same step', async ({ page }) => {
  await putSave(page, { ...saveOf({ day: 99999 }), at: { square: 'free', workshop: 'wa_rest' } });
  const p = new Player(page);
  await p.open('scene=play&render=cheap');
  const door = async (): Promise<void> => p.walkTo((await p.state()).targets.findIndex(t => t.id === 'door五'));
  expect((await p.state()).targets.map(t => t.id)).toEqual(expect.arrayContaining(['door四', 'door五']));
  await door();
  expect((await p.state()).quest).toBe('wa_rest');
  await p.key('KeyN');
  expect((await p.state()).quest).toBe('free');
  await door();
  expect((await p.state()).quest).toBe('wa_rest');
  await p.page.reload();
  await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  expect((await p.state()).quest).toBe('wa_rest');
});

test('the forge: free play wakes the machines in any order, and counts nothing', async ({ page }) => {
  await putSave(page, at('wa_wake'));
  const p = new Player(page);
  await p.open('scene=play');
  await p.wait(60);
  for (const [ch, name] of [['脑', 'computer'], ['话', 'phone'], ['视', 'tv']] as const) {
    expect(await p.state()).toMatchObject({ miss: 0, solved: false });
    await go(p, ch); await p.wait(50); await p.shot(`workshop-wake-${name}`); await p.wait(180);
  }
  expect(await p.state()).toMatchObject({ solved: true, miss: 0 });
  const words = (await p.save()).words;
  for (const w of ['电话', '电视', '电脑'] as const) expect(words['hsk1_' + IDS[w]]).toMatchObject({ met: true, kinds: [] });
});

test('the forge: a mix that is no word fizzles and is called no word; another real word really happens', async ({ page }) => {
  await putSave(page, at('wa_make1'));
  const p = new Player(page);
  await p.open('scene=play');
  await p.wait(60);
  await go(p, '茶');
  expect(await p.state()).toMatchObject({ miss: 1, solved: false, targets: [] }); // the parts are in the air: nothing to choose
  await expect(page.locator('#msg')).toContainText('không phải là một từ');
  await p.wait(45); await p.shot('workshop-forge-dud');
  await p.wait(180);
  expect((await p.state()).targets).toHaveLength(4);
  await go(p, '视');
  expect(await p.state()).toMatchObject({ miss: 2, solved: false });
  await expect(page.locator('#msg')).toContainText('Từ có thật');
  await expect(page.locator('#msg')).not.toContainText('không phải là một từ');
  await p.wait(50); await p.shot('workshop-forge-other');
  await p.wait(200);
  for (let i = 0; i < 12 && (await p.state()).quest === 'wa_make1'; i++) { await p.answer(); await p.wait(60); }
  const words = (await p.save()).words;
  expect(words['hsk1_' + IDS.电话].escaped).toBe(true);
  expect(words['hsk1_' + IDS.电视]).toMatchObject({ escaped: false, kinds: ['T3'] });
});

test('the forge: with nothing in the hand, two parts are picked, and 开火 is a real word too', async ({ page }) => {
  await putSave(page, at('wb_make'));
  const p = new Player(page);
  await p.open('scene=play');
  await p.wait(60);
  await go(p, '飞'); await p.wait(50); await p.shot('workshop-forge-plane'); await p.wait(200); await go(p, '手'); await p.wait(50); await p.shot('workshop-forge-mobile'); await p.wait(200);
  await go(p, '火');
  expect(await p.state()).toMatchObject({ miss: 0, solved: false });
  await p.wait(40); await p.shot('workshop-forge-held');
  await go(p, '开');
  await expect(page.locator('#msg')).toContainText('khai hỏa');
  await p.wait(60); await p.shot('workshop-forge-cannon'); await p.wait(200);
  await go(p, '车'); await go(p, '火'); await p.wait(50); await p.shot('workshop-forge-train'); await p.wait(200);
  await go(p, '开'); await go(p, '车'); await p.wait(50); await p.shot('workshop-forge-drive');
  expect(await p.state()).toMatchObject({ solved: true, miss: 1 });
});

test('the bookshop: a wrong try costs nothing, 书院 is a school of old, and 书店 opens the door', async ({ page }) => {
  await putSave(page, at('wb_open'));
  const p = new Player(page);
  await p.open('scene=play');
  await p.wait(60);
  await go(p, '书'); await go(p, '院');
  await expect(page.locator('#msg')).toContainText('trường học ngày xưa');
  await p.wait(60); await p.shot('workshop-open-school'); await p.wait(200);
  await go(p, '店'); await go(p, '院');
  await expect(page.locator('#msg')).toContainText('không phải là một từ');
  await p.wait(200);
  expect((await p.save()).words['hsk1_' + IDS.书店]?.escaped ?? false).toBe(false);
  await go(p, '店'); await go(p, '书');
  expect(await p.state()).toMatchObject({ solved: true });
  await p.wait(120); await p.shot('workshop-open-done');
});

test('in the dark a first touch only makes a noise, and the sentence decides', async ({ page }) => {
  await putSave(page, at('wa_dark'));
  const p = new Player(page);
  await p.open('scene=play');
  await p.wait(60);
  for (const id of ['phone', 'film', 'music', 'tea']) { // all four are heard, and nothing is answered yet
    await go(p, id);
    expect(await p.state()).toMatchObject({ miss: 0, solved: false });
    await expect(page.locator('#msg')).toContainText('dưới tấm vải');
  }
  expect((await p.state()).targets.map(t => t.id).sort()).toEqual(['film', 'music', 'phone', 'tea']);
  await p.wait(30); await p.shot('workshop-dark-heard');
  await go(p, 'tea');
  expect(await p.state()).toMatchObject({ miss: 1, solved: false });
  await expect(page.locator('#msg')).toContainText('xem phim');
  await p.wait(100); await go(p, 'film'); await p.wait(30); await p.shot('workshop-dark-film');
  await p.wait(140); await go(p, 'phone');
  expect((await p.state()).targets.length).toBe(0); // the round is won; the next begins in a moment
  await p.wait(140);
  expect((await p.state()).targets).toHaveLength(4); // what served one stays for the others
});

for (const [step, wrong, name] of [['wa_order1', ['打', '电视'], 'hit-tv'], ['wa_order1', ['看', '电话'], 'stare-phone'], ['wb_order', ['看', '车'], 'stare-car'], ['wb_order', ['开', '火车'], 'drive-train']] as const) test(`${step}: the wrong order ${wrong.join('')} gets its own answer, and the test can still be finished`, async ({ page }) => {
  await putSave(page, at(step));
  const p = new Player(page);
  await p.open('scene=play');
  await p.wait(60);
  for (const ch of wrong) await p.walkTo((await p.state()).targets.findIndex(t => t.id === ch));
  expect(await p.state()).toMatchObject({ miss: 1, solved: false });
  await expect(page.locator('#msg')).not.toBeEmpty();
  await p.wait(60); await p.shot(`workshop-${step}-${name}`);
  for (let i = 0; i < 30 && (await p.state()).quest === step; i++) { await p.wait(200); await p.answer(); }
  expect((await p.save()).at.workshop).not.toBe(step);
  expect(p.errors).toEqual([]);
});

test('a slip on 电视 lets only 电视 get away', async ({ page }) => {
  await putSave(page, at('wa_order1'));
  const p = new Player(page);
  await p.open('scene=play&render=cheap');
  const pick = async (...l: string[]): Promise<void> => { for (const ch of l) await p.walkTo((await p.state()).targets.findIndex(t => t.id === ch)); };
  await pick('打', '电话'); await p.wait(220); await pick('看', '电脑'); await p.wait(220);
  const words = (await p.save()).words;
  expect(words['hsk1_' + IDS.电视].escaped).toBe(true);
  expect(words['hsk1_' + IDS.电话]?.escaped ?? false).toBe(false);
  expect(words['hsk1_' + IDS.看]?.escaped ?? false).toBe(false);
});

test('a wrong first guess costs nothing, and earns nothing', async ({ page }) => {
  await putSave(page, at('wb_guess1'));
  const p = new Player(page);
  await p.open('scene=play');
  await p.wait(60);
  await p.walkTo((await p.state()).targets.findIndex(t => !t.right));
  expect(await p.state()).toMatchObject({ miss: 1, solved: false });
  await expect(page.locator('#msg')).not.toBeEmpty();
  for (let i = 0; i < 12 && !(await p.state()).solved; i++) { await p.wait(200); await p.answer(); if ((await p.state()).quest !== 'wb_guess1') break; }
  const words = (await p.save()).words;
  expect(words['hsk1_' + IDS.开车]?.kinds ?? []).toEqual([]);
});

for (const step of ['wa_make1', 'wa_signs', 'wa_lie1', 'wa_guess1', 'wa_make2', 'wa_dark', 'wb_guess1', 'wb_make', 'wb_open', 'wb_lie', 'wb_calls']) {
  test(`${step}: every wrong choice of the first round is answered, and the test can still be finished`, async ({ page }) => {
    await putSave(page, at(step));
    const p = new Player(page);
    await p.open('scene=play&render=cheap');
    let miss = 0;
    for (let k = 0; k < 9 && miss < 4; k++) {
      const s = await p.state(), i = s.targets.findIndex(t => !t.right);
      if (i < 0) break;
      await p.walkTo(i);
      const after = await p.state();
      expect(after).toMatchObject({ quest: step, solved: false });
      if (after.miss > miss) { miss = after.miss; await expect(page.locator('#msg')).not.toBeEmpty(); await p.wait(180); }
    }
    expect(miss).toBeGreaterThan(0);
    for (let i = 0; i < 60 && (await p.state()).quest === step; i++) { await p.answer(); await p.wait(120); }
    expect((await p.save()).at.workshop).not.toBe(step);
    expect(p.errors).toEqual([]);
  });
}

test('writing from memory shows no trace of the answer', async ({ page }) => {
  for (const step of ['wa_ink1', 'wa_mend1', 'wa_ink2', 'wb_ink', 'wb_name', 'wb_mend']) {
    await page.addInitScript(([k, v]) => localStorage.setItem(k, v), ['stolen-words', JSON.stringify(at(step))]);
    const p = new Player(page);
    await p.open('render=cheap&scene=play');
    await p.wait(400); // the ink is gone
    let blank = 0;
    for (let i = 0; i < 80 && !(await p.state()).solved; i++) {
      const pad = (await p.state()).pad!;
      if (pad.mode === 'trace') { await p.key('KeyH'); continue; }
      blank++;
      await expect(page.locator('body')).not.toContainText(pad.ch);
      await expect(page.locator(`svg[aria-label="${pad.ch}"]`)).toHaveCount(0);
      await p.key('KeyH');
      if ((await p.state()).pad?.ch !== pad.ch) await p.wait(400);
    }
    expect(blank, step).toBeGreaterThan(2);
  }
});

test('the cards fit an upright phone in English too', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 780 });
  for (const step of ['wa_teach2', 'wa_teach3', 'wa_rest', 'wb_teach1', 'wb_teach2', 'wb_end']) {
    await page.addInitScript(([k, v]) => localStorage.setItem(k, v), ['stolen-words', JSON.stringify({ ...at(step), lang: 'en' })]);
    const p = new Player(page);
    await p.open('scene=play&lang=en');
    if (step.includes('teach')) { await p.write(); await p.wait(200); expect(await inked(page), `${step}: a word is cut off`).toBe(true); } else await p.wait(60);
    await p.shot(`workshop-phone-en-${step}`);
    expect(await clear(page), `${step}: the card is cut off`).toBe(true);
  }
});

test('all doors in one visit: every stage keeps its own steps and its own place', async ({ page }) => {
  await putSave(page, { ...saveOf({ day: 99999 }), at: { square: 'free', cloud: 'w_intro', market: 'k_intro', workshop: 'wb_intro' } });
  const p = new Player(page), names = { 二: 'cloud', 四: 'market', 五: 'workshop' } as const, first = { 二: 'w_intro', 四: 'k_intro', 五: 'wb_intro' }, title: Record<string, string> = {};
  await p.open('scene=play&render=cheap');
  const visit = async (n: '二' | '四' | '五'): Promise<void> => {
    await p.walkTo((await p.state()).targets.findIndex(t => t.id === `door${n}`));
    expect((await p.state()).quest).toBe(first[n]);
    await expect(page.locator(`#place svg[aria-label="${n}"]`)).toHaveCount(1);
    const place = await page.locator('#place').innerText(), say = await page.locator('#say').innerText();
    expect(title[n] ??= place + say).toBe(place + say);
    expect((await p.save()).at).toMatchObject({ here: names[n], cloud: 'w_intro', market: 'k_intro', workshop: 'wb_intro' });
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('free');
    expect((await p.save()).at).toMatchObject({ here: 'square', cloud: 'w_intro', market: 'k_intro', workshop: 'wb_intro' });
  };
  for (const n of ['四', '五', '四', '二', '五', '二', '五'] as const) await visit(n);
  // A step further in one stage moves only that stage.
  await p.walkTo((await p.state()).targets.findIndex(t => t.id === 'door四'));
  await p.key('Enter');
  expect((await p.save()).at).toMatchObject({ here: 'market', cloud: 'w_intro', workshop: 'wb_intro' });
  expect((await p.save()).at.market).not.toBe('k_intro');
  // The other doors build their steps beside these without a clash.
  for (const n of ['一', '三']) {
    await page.evaluate(() => window.game!.press('KeyN')); await p.wait(40);
    if ((await p.state()).quest !== 'free') break;
    await p.walkTo((await p.state()).targets.findIndex(t => t.id === `door${n}`));
    await expect(page.locator(`#place svg[aria-label="${n}"]`)).toHaveCount(1);
  }
  expect(p.errors).toEqual([]);
});

test('wb_order: a slip on 车 costs 车 and 开车, and leaves 火车 alone', async ({ page }) => {
  await putSave(page, at('wb_order'));
  const p = new Player(page);
  await p.open('scene=play&render=cheap');
  for (const ch of ['开', '电视']) await p.walkTo((await p.state()).targets.findIndex(t => t.id === ch));
  await p.wait(10);
  const words = (await p.save()).words, gone = (w: keyof typeof IDS): boolean => !!words['hsk1_' + IDS[w]]?.escaped;
  expect([gone('车'), gone('开车'), gone('火车'), gone('开'), gone('电视')]).toEqual([true, true, false, false, false]);
});

test('the first name plates are practised over a guide, and only the round from memory counts', async ({ page }) => {
  await putSave(page, at('wa_ink1'));
  const p = new Player(page);
  await p.open('scene=play&render=cheap');
  await p.wait(40);
  expect((await p.state()).pad!.mode).toBe('trace');
  for (let i = 0; i < 4; i++) await p.draw([[100, 100], [900, 800]]); // scribbles over the guide cost nothing
  expect((await p.state()).miss).toBe(0);
  for (let i = 0; i < 8; i++) await p.key('KeyH');
  expect((await p.state()).pad!.mode).toBe('blank');
  expect((await p.state()).miss).toBe(0);
  await p.write();
  expect(await p.state()).toMatchObject({ solved: true, miss: 0 });
  expect((await p.save()).words['hsk1_' + IDS.电话].kinds).toEqual(['T8']);
});

test('English shows no Vietnamese in the Lightning Workshop', async ({ page }) => {
  await putSave(page, at('wa_intro'));
  const p = new Player(page), vi = /[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i, found: string[] = [];
  await p.open('render=cheap&scene=play&lang=en');
  for (let i = 0; i < 260; i++) {
    const text = await page.locator('body').innerText();
    if (vi.test(text)) found.push(text);
    if ((await p.state()).quest === 'wb_end') break;
    await p.answer({ done: async () => { await p.wait(110); const t = await page.locator('body').innerText(); if (vi.test(t)) found.push(t); } });
  }
  expect((await p.state()).quest).toBe('wb_end');
  expect(found).toEqual([]);
});

test.describe('with taps only, on a phone', () => {
  test.use({ viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true });
  for (const step of ['wa_wake', 'wa_make1', 'wa_signs', 'wa_order1', 'wa_make2', 'wa_dark', 'wb_order', 'wb_make', 'wb_open', 'wb_calls']) test(`${step} can be answered`, async ({ page }) => {
    await putSave(page, at(step));
    const p = new Player(page);
    await p.open('scene=play&render=cheap');
    await p.wait(90);
    for (let i = 0; i < 110 && !(await p.state()).solved; i++) {
      const t = (await p.state()).targets.find(o => o.right)?.at;
      if (t) { expect(t.x > 5 && t.x < 385 && t.y > 60 && t.y < 620, JSON.stringify(t)).toBe(true); await page.touchscreen.tap(t.x, t.y); }
      await p.wait(45);
    }
    expect(await p.state()).toMatchObject({ solved: true, miss: 0 });
  });
});
