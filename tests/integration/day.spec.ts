// Stage 6, The Stuck Day, played from start to end in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { Player, type State } from './player';
import { putSave, saveOf } from './saves';

test.setTimeout(240_000);
/** The stage's twenty-three words. */
const IDS = { 早: '0273', 晚: '0215', 早上: '0275', 上午: '0178', 中午: '0291', 下午: '0237', 晚上: '0217', 今天: '0094', 明天: '0129', 昨天: '0300', 现在: '0231', 点: '0033', 半: '0007', 起床: '0164', 睡觉: '0195', 上班: '0175', 下班: '0227', 早饭: '0274', 午饭: '0224', 晚饭: '0216', 忙: '0118', 来: '0106', 去: '0167' };
const at = (step: string): object => ({ ...saveOf({ day: 99999 }), at: { square: 'free', here: 'day', day: step } });
/** Does the card leave the panel and its buttons free, and show all its words? Asked in our font and in a wide one, which phones without ours may use. */
const clear = async (page: Page): Promise<boolean> => {
  const fits = (): Promise<boolean> => page.evaluate(() => {
    const bottom = (q: string): number => document.querySelector(q)!.getBoundingClientRect().bottom;
    return bottom('#sheet') <= document.getElementById('panel')!.getBoundingClientRect().top && bottom('#sheet .grid') <= bottom('#sheet');
  });
  const own = await fits(), wide = await page.addStyleTag({ content: '* { font-family: "DejaVu Sans" !important; }' }), both = own && await fits();
  await wide.evaluate(e => (e as Element).remove());
  return both;
};
/** What an element says, with the Chinese the panel draws as pictures. */
const read = (page: Page, where: string): Promise<string> => page.evaluate(w => { const c = document.querySelector(w)!.cloneNode(true) as HTMLElement; c.querySelectorAll('script, style').forEach(e => e.remove()); c.querySelectorAll('svg[aria-label]').forEach(e => e.replaceWith(e.getAttribute('aria-label')!)); return c.textContent!; }, where);
const place = (s: State): NonNullable<State['place']> => s.place!;
const to = async (p: Player, id: string): Promise<void> => { const i = (await p.state()).targets.findIndex(t => t.id === id); expect(i, `${id} is there`).toBeGreaterThanOrEqual(0); await p.walkTo(i); };
/** Writes at a stone and stops the sun at an hour, right or wrong. */
const sunAt = async (p: Player, way: 'early' | 'late', hour: number): Promise<void> => {
  await to(p, way); await p.write();
  for (let k = 0; k < 900 && place(await p.state()).h !== hour; k++) await p.wait(6);
  await p.key('Enter', 20);
  expect(place(await p.state())).toMatchObject({ h: hour, rolling: 0 });
};

for (const [name, viewport] of [['desktop', { width: 1280, height: 720 }], ['phone', { width: 390, height: 780 }]] as const) for (const [part, first, last, tests] of [['1a', 'dy_intro', 'dy_teach3', 3], ['1b', 'dy_teach3', 'dy_eaten', 6], ['2a', 'dy_eaten', 'dy_order2', 3], ['2b', 'dy_order2', 'dy_chain', 3], ['2c', 'dy_chain', 'free', 5]] as const) {
  test(`part ${part} of the Stuck Day can be finished (${name})`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await putSave(page, at(first));
    const p = new Player(page);
    await p.open('scene=play');
    let seen = '', shots = 0;
    for (let i = 0; i < 120; i++) {
      const s = await p.state();
      if (s.quest === last) break;
      if (s.quest !== seen) { seen = s.quest; shots = 0; await p.wait(100); await p.shot(`day-${name}-${s.quest}`); if (s.quest === 'dy_rest' || s.quest === 'dy_end') expect(await clear(page), s.quest).toBe(true); }
      else if (s.kind && s.kind !== 'T13' && s.kind !== 'T12' && !s.pad) { await p.wait(70); await p.shot(`day-${name}-${s.quest}-${++shots}`); }
      if (s.quest === 'dy_rise' && !s.place!.rise) await p.wait(100);
      if (s.quest === 'dy_rise') { for (const k of [1, 2, 3, 4]) { await p.wait(150); await p.shot(`day-${name}-dy_rise-${k}`); } await p.wait(150); }
      await p.answer({ done: async q => { await p.wait(80); await p.shot(`day-${name}-${q}-done`); if (q.includes('teach')) { await p.wait(60); await p.shot(`day-${name}-${q}-card`); expect(await clear(page), `${q}: the card hides the panel`).toBe(true); } } });
    }
    expect((await p.state()).quest).toBe(last);
    const kinds = p.kinds.map(k => k.split(':')[1]);
    expect(kinds.every((k, i) => k !== kinds[i - 1])).toBe(true);
    expect(kinds).toHaveLength(tests);
    expect(await page.evaluate(() => (window.game!.events as string[]).filter(e => e.startsWith('novoice')))).toEqual([]);
    expect(p.errors).toEqual([]);
  });
}

test('a clean run brings every word through three kinds of test, one of them from memory, and never the same kind twice in a row', async ({ page }) => {
  test.setTimeout(420_000);
  await putSave(page, at('dy_intro'));
  const p = new Player(page);
  await p.open('scene=play&render=cheap');
  await p.until('dy_rise', 180);
  await p.wait(1000);
  expect((await p.state()).quest, 'the sunrise waits for the player').toBe('dy_rise');
  await p.key('Enter');
  const save = await p.save(), kinds = p.kinds.map(k => k.split(':')[1]);
  expect((await p.state()).quest).toBe('dy_end');
  expect(kinds).toHaveLength(20);
  expect(kinds.every((k, i) => k !== kinds[i - 1])).toBe(true);
  for (const [w, id] of Object.entries(IDS)) {
    const r = save.words['hsk1_' + id] as { kinds: string[]; escaped: boolean; due: number | null };
    expect(new Set(r.kinds).size, `${w} in ${r.kinds}`).toBeGreaterThanOrEqual(3);
    expect(r.kinds.some(k => k === 'T8' || k === 'T12' || k === 'T13'), `${w} from memory`).toBe(true);
    expect(r.escaped).toBe(false);
    expect(r.due).not.toBeNull();
  }
  expect((await p.state()).clean).toBe((await p.state()).asked);
  expect(p.strays, 'every slip names a word of its step').toEqual([]);
  await p.key('Enter');
  expect((await p.state()).quest).toBe('free');
  expect((await p.save()).at).toMatchObject({ here: 'square', day: 'done' });
});

test('door 六 in the village leads to the Stuck Day, and a rest comes back to the same step', async ({ page }) => {
  await putSave(page, { ...saveOf({ day: 99999 }), at: { square: 'free', day: 'dy_rest' } });
  const p = new Player(page);
  await p.open('scene=play&render=cheap');
  const door = async (): Promise<void> => p.walkTo((await p.state()).targets.findIndex(t => t.id === 'door六'));
  await door();
  expect((await p.state()).quest).toBe('dy_rest');
  await p.key('KeyN');
  expect((await p.state()).quest).toBe('free');
  expect((await p.save()).day, 'the day of the calendar is not the step').toBeGreaterThan(20000);
  await door();
  await p.page.reload();
  await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  expect((await p.state()).quest).toBe('dy_rest');
});

test('the wrong stone moves the sun the wrong way, and the day jumps back to noon', async ({ page }) => {
  await putSave(page, at('dy_sun'));
  const p = new Player(page);
  await p.open('scene=play');
  await p.wait(60);
  expect(place(await p.state()).h).toBe(12);
  await to(p, 'early'); await p.write(); await p.wait(60);
  expect(await p.state()).toMatchObject({ miss: 1, solved: false, place: { h: 6.5 } });
  expect(await read(page, '#msg')).toContain('睡觉');
  await p.shot('day-sun-wrong');
  await p.wait(200);
  expect(await p.state()).toMatchObject({ solved: false, place: { h: 12 } });
  for (let i = 0; i < 40 && (await p.state()).quest === 'dy_sun'; i++) { await p.answer(); await p.wait(60); }
  const words = (await p.save()).words;
  expect((await p.save()).at.day).toBe('dy_signs1');
  expect(words['hsk1_' + IDS.晚].escaped).toBe(true);
});

test('link 1: a wrong hour sends the sun there, and two misses bring the notice, three its meaning', async ({ page }) => {
  await putSave(page, at('dy_link1'));
  const p = new Player(page);
  await p.open('scene=play');
  await p.wait(60);
  expect(await read(page, '#panel')).toContain('下午四点半下班');
  const say = async (...list: string[]): Promise<void> => { for (const id of list) await to(p, id); await p.wait(70); };
  await say('下午', '四点');
  expect(await p.state()).toMatchObject({ miss: 1, place: { h: 16, links: 0, hand: null } });
  expect(await read(page, '#msg')).not.toContain('Gợi ý');
  await p.shot('day-link1-wrong'); await p.wait(200);
  await say('上午', '八点');
  expect(await read(page, '#msg')).toContain('Gợi ý: 下午四点半下班');
  await p.shot('day-link1-help'); await p.wait(200);
  await say('晚上', '八点');
  expect(await read(page, '#msg')).toContain('diều');
  expect(await read(page, '#msg')).toContain('tan làm');
  const blamed = (await p.save()).words;
  expect([IDS.半, IDS.下班, IDS.下午].map(id => blamed['hsk1_' + id].escaped)).toEqual([true, true, true]);
  await p.wait(200);
  await say('下午', '四点半');
  expect(place(await p.state())).toMatchObject({ h: 16.5, hand: 'paper' });
  await p.wait(200);
  await say('上午', '九点'); // the count of the help starts again with a new wish
  expect(await read(page, '#msg')).not.toContain('Gợi ý');
  await p.wait(200);
  await say('上午', '九点半');
  expect(await p.state()).toMatchObject({ solved: true, place: { hand: 'tea', links: 1 } });
});

test('link 2: every hour is answered, two misses bring help, and a day that ends takes everything back', async ({ page }) => {
  await putSave(page, at('dy_link2'));
  const p = new Player(page);
  await p.open('scene=play');
  await p.wait(60);
  await to(p, 'ge');
  expect(await p.state()).toMatchObject({ miss: 1, place: { hand: 'tea', h: 9.5 } });
  expect(await read(page, '#msg')).not.toContain('Gợi ý'); await p.wait(50); await p.shot('day-link2-asleep');
  await to(p, 'ge');
  expect(await read(page, '#msg')).toContain('Gợi ý: 下午五点半起床'); await p.wait(50); await p.shot('day-link2-help');
  await to(p, 'ge');
  expect(await read(page, '#msg')).toContain('thức dậy');
  // At night the gong calls him: he is out, and too busy.
  await sunAt(p, 'late', 20.5); await p.wait(120); await p.shot('day-link2-gong');
  await to(p, 'ge');
  expect((await p.state()).miss).toBe(4);
  // The sun rolls on: past ten in the evening the day is over.
  await to(p, 'late'); await p.write(); await p.wait(400);
  expect(place(await p.state())).toMatchObject({ h: 6, hand: null, rolling: 0 });
  expect(await read(page, '#msg')).toContain('Hết ngày'); await p.wait(60); await p.shot('day-link2-snap');
  await to(p, 'tea');
  expect(place(await p.state()).hand).toBe('tea');
  // Back stops at the hills, and can not go further.
  await sunAt(p, 'late', 8); await to(p, 'early'); await p.write(); await p.wait(400);
  expect(place(await p.state())).toMatchObject({ h: 6, rolling: 0, hand: 'tea' });
  await to(p, 'early'); expect(await read(page, '#msg')).toContain('không lùi được nữa');
  // The first and the last hour of his notice are both right.
  await sunAt(p, 'late', 19.5); await to(p, 'ge');
  expect(place(await p.state()).hand).toBe('fire'); await p.wait(200);
  await to(p, 'mei');
  expect(await read(page, '#msg')).not.toContain('Gợi ý');
  await to(p, 'mei');
  expect(await read(page, '#msg')).toContain('Gợi ý: 上午十点来');
  await sunAt(p, 'early', 10); await p.wait(120); await to(p, 'mei');
  expect(await p.state()).toMatchObject({ solved: true, place: { links: 2 } });
  expect((await p.save()).words['hsk1_' + IDS.早]?.escaped ?? false, 'a wrong hour blames no word').toBe(false);
  expect(p.errors).toEqual([]);
});

test('link 2: the clock stops at the hour it shows, rolling on and rolling back', async ({ page }) => {
  await putSave(page, at('dy_link2'));
  const p = new Player(page);
  await p.open('scene=play');
  await p.wait(60);
  for (const [way, hour] of [['late', 15], ['early', 10], ['late', 12.5], ['early', 9]] as const) {
    await to(p, way); await p.write();
    // Frame by frame, but not drawn: drawing each one took minutes on GitHub's machine.
    await page.evaluate(h => { const game = window.game!; for (let k = 0; k < 2000 && (game.state as { place: { h: number } }).place.h !== h; k++) game.step(1, false); }, hour);
    await p.wait(12); // the hand needs about half a click to arrive, then it stands: press in every part of that click
    const seen = place(await p.state()).h;
    await p.wait(12); expect(place(await p.state()).h, `${way} ${hour}`).toBe(seen);
    await p.key('Enter', 20);
    expect(place(await p.state()), `${way} ${hour}`).toMatchObject({ h: hour, rolling: 0 });
  }
});

test('link 3: the sun of an old round does not come back in the next one', async ({ page }) => {
  await putSave(page, at('dy_link3'));
  const p = new Player(page);
  await p.open('scene=play');
  await p.wait(60);
  await p.answer(); await p.wait(200); // round 2: come at half past six
  await to(p, 'c18'); await to(p, 'c18.5');
  for (let i = 0; i < 12; i++) { await p.wait(20); expect(place(await p.state()).h, `after ${i * 20} frames`).toBe(18.5); }
});

test('no story of Pigsy goes true, false, true, false all the way', async ({ page }) => {
  const seen: string[] = [];
  for (const step of ['dy_lie1', 'dy_lie2', 'dy_lie3']) {
    await page.addInitScript(([k, v]) => localStorage.setItem(k, v), ['stolen-words', JSON.stringify(at(step))]);
    const p = new Player(page); let row = '';
    await p.open('scene=play&render=cheap');
    await p.wait(60);
    for (let i = 0; i < 12 && !(await p.state()).solved; i++) { const s = await p.state(), k = s.targets.findIndex(t => t.right); row += s.targets[k].x < 0 ? 'T' : 'F'; await p.walkTo(k); await p.wait(60); }
    expect(row.length, step).toBeGreaterThan(4);
    expect(row, step).toMatch(/TT|FF/);
    expect(row, step).toMatch(/T.*F|F.*T/);
    seen.push(row);
  }
  expect(new Set(seen).size).toBe(3);
});

test('link 2: the notice can be read, in Chinese only', async ({ page }) => {
  await putSave(page, at('dy_link2'));
  const p = new Player(page);
  await p.open('scene=play');
  await p.wait(60);
  await to(p, 'note');
  expect(await read(page, '#panel')).toContain('下午五点半起床');
  await p.shot('day-link2-note');
});

test('link 3: a wrong clock really sends the sun there, two misses bring help, and the shop opens again', async ({ page }) => {
  await putSave(page, at('dy_link3'));
  const p = new Player(page);
  await p.open('scene=play');
  await p.wait(60);
  for (const [id, h, help] of [['c18', 18, false], ['c18.5', 18.5, true], ['c21.5', 21.5, true]] as const) {
    await to(p, id); await p.wait(30);
    expect(place(await p.state()).h, id).toBe(h);
    const said = await read(page, '#msg'); if (help) expect(said).toContain('Gợi ý: 现在来'); else expect(said).not.toContain('Gợi ý');
    await p.shot(`day-link3-${id}`);
    await p.wait(200);
    expect(place(await p.state()).h).toBe(17);
  }
  for (let i = 0; i < 20 && !(await p.state()).solved; i++) { await p.answer(); await p.wait(100); if ((await p.state()).quest !== 'dy_link3') break; }
  expect((await p.save()).at.day).toBe('dy_link4');
});

for (const [step, ch] of [['dy_link4', '现'], ['dy_lanterns', '昨']] as const) test(`${step}: two bad strokes show where to draw`, async ({ page }) => {
  await putSave(page, at(step));
  const p = new Player(page);
  await p.open('scene=play');
  await p.wait(60);
  const ink = (): Promise<number> => page.evaluate(() => { const c = document.querySelector<HTMLCanvasElement>('#sheet canvas')!, d = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 200 && d[i + 1] < 160 && d[i + 2] < 110) n++; return n; });
  expect((await p.state()).pad).toMatchObject({ ch, mode: 'blank', next: 0 });
  const before = await ink();
  for (let i = 0; i < 2; i++) await p.draw([[900, 0], [100, 60]]);
  await p.wait(60);
  expect((await p.state()).pad!.next).toBe(0);
  expect(await ink()).toBeGreaterThan(before + 100);
  await p.shot(`day-${step}-hint`);
});

test('the first new sunrise can not be skipped by accident, then goes on, and a reload lands on it again', async ({ page }) => {
  await putSave(page, at('dy_rise'));
  const p = new Player(page);
  await p.open('scene=play&render=cheap');
  for (let i = 0; i < 5; i++) { await p.key('Enter', 60); await p.key('Space', 10); expect(await p.state()).toMatchObject({ quest: 'dy_rise', solved: false }); }
  await expect(page.getByText('Tiếp tục')).toHaveCount(0);
  expect((await p.save()).at.day).toBe('dy_rise');
  await page.reload();
  await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  expect((await p.state()).quest).toBe('dy_rise');
  expect(place(await p.state()).rise).toBe(0);
  expect(await read(page, '#panel')).toContain('Mười hai giờ đêm');
  await p.wait(270);
  expect(await read(page, '#panel')).toContain('Trời sáng dần');
  await p.wait(630);
  await expect(page.getByText('Tiếp tục')).toHaveCount(1);
  await p.key('Enter');
  expect((await p.state()).quest).toBe('dy_end');
});

for (const [step, wrong] of [['dy_order1', ['晚上', '睡觉']], ['dy_order2', ['昨天', '去']]] as const) test(`${step}: a wrong order gets its own answer, and the test can still be finished`, async ({ page }) => {
  await putSave(page, at(step));
  const p = new Player(page);
  await p.open('scene=play');
  await p.wait(60);
  for (const ch of wrong) { expect((await p.state()).miss).toBe(0); await to(p, ch); }
  expect(await p.state()).toMatchObject({ miss: 1, solved: false });
  await expect(page.locator('#msg')).not.toBeEmpty();
  await p.wait(60); await p.shot(`day-${step}-wrong`);
  for (let i = 0; i < 30 && (await p.state()).quest === step; i++) { await p.wait(200); await p.answer(); }
  expect((await p.save()).at.day).not.toBe(step);
  expect(p.errors).toEqual([]);
});

test('a wrong first guess costs nothing, and earns nothing', async ({ page }) => {
  await putSave(page, at('dy_guess'));
  const p = new Player(page);
  await p.open('scene=play');
  await p.wait(60);
  await p.walkTo((await p.state()).targets.findIndex(t => !t.right));
  expect(await p.state()).toMatchObject({ miss: 1, solved: false });
  await expect(page.locator('#msg')).not.toBeEmpty();
  await p.shot('day-guess-wrong');
  for (let i = 0; i < 10 && !(await p.state()).solved; i++) { await p.wait(160); await p.answer(); if ((await p.state()).quest !== 'dy_guess') break; }
  expect((await p.save()).words['hsk1_' + IDS.午饭]?.kinds ?? []).toEqual([]);
});

for (const step of ['dy_signs1', 'dy_lie1', 'dy_guess', 'dy_dark1', 'dy_signs2', 'dy_lie2', 'dy_dark2', 'dy_signs3', 'dy_lie3', 'dy_link3']) {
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
    expect((await p.save()).at.day).not.toBe(step);
    expect(p.errors).toEqual([]);
  });
}

test('writing from memory shows no trace of the answer', async ({ page }) => {
  for (const [step, ch] of [['dy_name', '早'], ['dy_mend1', '早'], ['dy_mend2', '上'], ['dy_link4', '现'], ['dy_lanterns', '昨']] as const) {
    await page.addInitScript(([k, v]) => localStorage.setItem(k, v), ['stolen-words', JSON.stringify(at(step))]);
    const p = new Player(page);
    await p.open('render=cheap&scene=play');
    await p.wait(40);
    expect((await p.state()).pad).toMatchObject({ ch, mode: 'blank' });
    expect(await read(page, 'body')).not.toContain(ch);
    await expect(page.locator(`svg[aria-label="${ch}"]`)).toHaveCount(0);
  }
});

test('what has to be written can not be read on any notice in the picture', async ({ page }) => {
  for (const step of ['dy_name', 'dy_mend1', 'dy_mend2', 'dy_link2', 'dy_link4', 'dy_lanterns']) {
    await page.addInitScript(([k, v]) => localStorage.setItem(k, v), ['stolen-words', JSON.stringify(at(step))]);
    const p = new Player(page), done: string[] = [];
    await p.open('render=cheap&scene=play');
    await p.wait(60);
    if (step === 'dy_link2') { expect(place(await p.state()).notices).toContain('晚'); await to(p, 'late'); }
    for (let i = 0; i < 90; i++) {
      const s = await p.state();
      if (!s.pad || s.solved) break;
      const { ch } = s.pad;
      if (!done.includes(ch)) { expect(place(s).notices, `${step} ${ch}`).not.toContain(ch); expect(await read(page, '#panel'), `${step} ${ch}`).not.toContain(ch); }
      const was = s.pad.next;
      await p.key('KeyH', 45); // the help draws one stroke
      const n = (await p.state()).pad; if (n?.ch !== ch || n.next < was) done.push(ch);
    }
    expect(done.length, step).toBeGreaterThan(0);
    expect(p.errors).toEqual([]);
  }
});

test('English shows no Vietnamese in the Stuck Day', async ({ page }) => {
  test.setTimeout(420_000);
  await putSave(page, at('dy_intro'));
  const p = new Player(page), vi = /[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i, found: string[] = [];
  await p.open('render=cheap&scene=play&lang=en');
  for (let i = 0; i < 260; i++) {
    const text = await page.locator('body').innerText();
    if (vi.test(text)) found.push(text);
    if ((await p.state()).quest === 'dy_end') break;
    if ((await p.state()).quest === 'dy_rise') await p.wait(900);
    await p.answer({ done: async () => { await p.wait(110); const t = await page.locator('body').innerText(); if (vi.test(t)) found.push(t); } });
  }
  expect((await p.state()).quest).toBe('dy_end');
  expect(found).toEqual([]);
});

test.describe('with taps only, on a phone', () => {
  test.use({ viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true });
  for (const step of ['dy_signs1', 'dy_order1', 'dy_dark1', 'dy_lie1', 'dy_order2', 'dy_link1', 'dy_link3']) test(`${step} can be answered`, async ({ page }) => {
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
  test('the sun can be moved and stopped', async ({ page }) => {
    await putSave(page, at('dy_link2'));
    const p = new Player(page);
    await p.open('scene=play&render=cheap');
    await p.wait(90);
    for (const t of (await p.state()).targets) expect(t.at!.x > 5 && t.at!.x < 385 && t.at!.y > 60 && t.at!.y < 620, JSON.stringify(t)).toBe(true);
    const tap = async (id: string): Promise<void> => { const t = (await p.state()).targets.find(o => o.id === id)!.at!; await page.touchscreen.tap(t.x, t.y); for (let k = 0; k < 40 && (await p.state()).targets.length; k++) await p.wait(20); };
    await tap('late'); await p.write();
    for (let k = 0; k < 900 && place(await p.state()).h !== 18; k++) await p.wait(6);
    await page.getByText('Dừng!').tap(); await p.wait(200);
    expect(place(await p.state())).toMatchObject({ h: 18, rolling: 0 });
    await tap('ge');
    expect(place(await p.state()).hand).toBe('fire');
  });
});

for (const lang of ['vi', 'en']) test(`every card fits a phone, as pictures and as characters (${lang})`, async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 780 });
  for (const step of ['dy_teach1', 'dy_teach2', 'dy_teach3', 'dy_teach4', 'dy_teach5', 'dy_teach6', 'dy_teach7']) {
    await page.addInitScript(([k, v]) => localStorage.setItem(k, v), ['stolen-words', JSON.stringify({ ...at(step), lang })]);
    const p = new Player(page);
    await p.open(`scene=play&lang=${lang}`);
    await p.wait(40);
    await p.write();
    for (const [phase, wait] of [['pictures', 95], ['characters', 260]] as const) {
      await p.wait(wait); await page.waitForTimeout(1500); await p.shot(`day-card-${lang}-${step}-${phase}`);
      expect.soft(await clear(page), `${step} ${phase}`).toBe(true);
      expect(await page.evaluate(() => { const box = document.querySelector('#sheet')!.getBoundingClientRect(); return [...document.querySelectorAll('#sheet *')].filter(e => { const b = e.getBoundingClientRect(); return b.width && (b.left < box.left - 1 || b.right > box.right + 1); }).length; }), `${step} ${phase}`).toBe(0);
    }
  }
  for (const step of ['dy_rest', 'dy_end']) {
    await page.addInitScript(([k, v]) => localStorage.setItem(k, v), ['stolen-words', JSON.stringify({ ...at(step), lang })]);
    const p = new Player(page);
    await p.open(`scene=play&lang=${lang}`);
    await p.wait(100); await p.shot(`day-card-${lang}-${step}`);
    expect.soft(await clear(page), step).toBe(true);
  }
});
