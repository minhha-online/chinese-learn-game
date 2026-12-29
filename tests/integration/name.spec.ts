// Stage 10, The Child With No Name (design/stage-10-plan.md), played in the single-file build. It goes on from the end of Stage 9, on the same meadow.
import { expect, test } from '@playwright/test';
import { IDS, checkChapter, kept, panel, pick, spoken, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(150_000);
const CHAPTERS: Chapter[] = [
  { n: 'the first chapter of Stage 10', first: 'na_intro', last: 'na_end', words: ['叫', '名字', '孩子', '小朋友', '朋友', '的'], steps: ['na_teach1', 'na_guess', 'na_call', 'na_teach2', 'na_ask', 'na_lamps', 'na_ink', 'na_tags', 'na_blank'], serve: ['na_lamps'], lies: ['na_tags'], tap: ['na_guess', 'na_ask', 'na_lamps', 'na_tags'], order: '不要小雪的', wrong: 14 },
  { n: 'the second chapter of Stage 10', first: 'nb_intro', last: 'nb_end', words: ['们', '我们', '你们', '他们', '她们', '它们', '大家'], steps: ['nb_teach1', 'nb_we', 'nb_teach2', 'nb_signs', 'nb_guess', 'nb_hunt', 'nb_pig', 'nb_ink', 'nb_photo', 'nb_look'], serve: [], lies: ['nb_pig'], tap: ['nb_we', 'nb_signs', 'nb_guess', 'nb_pig'], wrong: 14 },
  { n: 'the third chapter of Stage 10', first: 'nc_intro', last: 'nc_end', words: ['认识', '高兴', '很', '也', '和'], steps: ['nc_teach1', 'nc_faces', 'nc_greet', 'nc_too', 'nc_teach2', 'nc_feast', 'nc_note', 'nc_forge', 'nc_lamp', 'nc_ming', 'nc_ask', 'nc_name', 'nc_friend', 'nc_home'], serve: ['nc_feast'], lies: [], tap: ['nc_faces', 'nc_greet', 'nc_feast', 'nc_forge', 'nc_name', 'nc_friend'], wrong: 14 },
];
CHAPTERS.forEach(checkChapter);

test('Stage 9 leads on to Stage 10, and one chapter to the next, to the end', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'fm_end' });
  await p.until('na_intro', 3); await p.until('nb_intro', 60); await p.until('nc_intro', 60); await p.until('nc_end', 60);
  const s = await kept(page, 'picnic');
  expect(s.at).toMatchObject({ picnic: 'nc_end', picnic_named: '1' });
  for (const c of CHAPTERS) for (const w of c.words) expect(s.words[IDS[w]], w).toMatchObject({ due: s.day + 1, escaped: false });
  expect(p.errors).toEqual([]);
});

test('whoever has played Stage 9 elsewhere can go straight to Stage 10', async ({ page }) => {
  const p = await visit(page, 'picnic');
  await p.key('KeyN');
  expect((await p.state()).quest).toBe('na_intro');
});

/** Every order that can be put together from three rows of two boards. */
const ORDERS = [0, 1, 2, 3, 4, 5, 6, 7];
for (const [step, rows, want] of [['na_ask', [['你', '他'], ['叫', '吃'], ['什么名字', '什么菜']], '你叫什么名字'], ['nc_friend', [['它', '他'], ['是', '不是'], ['我的朋友', '我的菜']], '它是我的朋友']] as const) test(`${step}: every wrong order is answered in its own way, and only the right one goes on`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step }), told = new Set<string>();
  for (const n of ORDERS.slice().reverse()) {
    const picks = rows.map((r, i) => r[n >> i & 1]);
    await p.wait(20); for (const id of picks) await pick(p, id);
    const s = await p.state(), right = picks.join('') === want;
    if (right) { expect(s.solved || (await spoken(page)).at(-1)!.includes(want)).toBe(true); break; }
    expect(s.solved, picks.join('')).toBe(false);
    told.add(await page.locator('#msg').innerHTML()); expect([...told].at(-1)!.length).toBeGreaterThan(20);
    await p.wait(200);
  }
  expect(told.size).toBeGreaterThanOrEqual(4);
  expect(p.errors).toEqual([]);
});

for (const id of ['大口', '小猫', '好吃']) test(`any name is the right one: ${id} is the name used at the end`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'nc_name', query: '' });
  await p.wait(100);
  expect((await p.state()).targets.map(t => t.right)).toEqual([true, true, true]);
  await pick(p, id); await p.wait(30); await p.shot(`name-${id}`);
  expect((await spoken(page)).at(-1)).toBe(`say 我叫${id}！`);
  await p.until('nc_home'); await p.wait(60);
  expect(await panel(page)).toContain(id);
});

for (const who of ['picnic', 'picnic-strong']) test(`${who}: 他们, 她们 and 它们 sound the same, so no listening test sets them against each other`, async ({ page }) => {
  const p = await visit(page, who, { step: 'nb_intro' }), heard: string[] = [];
  for (let i = 0; i < 60 && (await p.state()).quest !== 'nb_end'; i++) {
    const before = (await spoken(page)).length, listening = ['T2', 'T7', 'T9', 'T10'].includes((await p.state()).kind);
    await p.answer(); if (listening) heard.push(...(await spoken(page)).slice(before));
  }
  expect(heard.length).toBeGreaterThan(2);
  expect(heard.filter(e => /[她它]们/.test(e))).toEqual([]);
});

test('也 is only understood by whoever remembers what was said before', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'nc_feast' });
  await p.wait(60); await pick(p, 'apples'); await pick(p, 'milk'); await p.wait(260); await pick(p, 'tea'); await p.wait(330);
  expect((await spoken(page)).at(-1)).toBe('say 我也喜欢！');
  await pick(p, 'milk');
  await expect(page.locator('#msg')).toContainText('CŨNG');
  await p.wait(220); await pick(p, 'tea');
  expect(await p.state()).toMatchObject({ solved: true, miss: 1 });
  expect((await kept(page, 'picnic')).words[IDS['和']]).toMatchObject({ kinds: ['T7'] });
  expect((await kept(page, 'picnic')).words[IDS['也']]?.kinds ?? []).toEqual([]);
});

test('the two days after, the gate asks for every new word of a chapter, in ways it can', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'nb_intro' });
  await p.until('nb_end', 60);
  for (let day = 0; day < 2; day++) {
    await page.evaluate(k => { const v = JSON.parse(localStorage.getItem(k)!); v.day -= 1; for (const w of Object.values(v.words) as { due: number | null; last: number }[]) if (w.due) { w.due -= 1; w.last -= 1; } localStorage.setItem(k, JSON.stringify(v)); }, `${KEY}-picnic`);
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
    expect((await p.state()).quest).toBe('gate');
    await p.until('gateEnd');
  }
  const s = await kept(page, 'picnic');
  expect(CHAPTERS[1].words.filter(w => s.words[IDS[w]].last >= s.day - 1).length).toBeGreaterThanOrEqual(7);
  expect((await spoken(page)).filter(e => e.startsWith('novoice'))).toEqual([]);
  expect(p.errors).toEqual([]);
});

for (const [name, viewport] of [['desktop', { width: 1280, height: 720 }], ['phone', { width: 390, height: 780 }]] as const) for (const [step, who] of [['na_intro', 'child'], ['na_blank', 'child'], ['nb_look', 'eater'], ['nc_intro', 'child'], ['nc_intro', 'eater'], ['nc_greet', 'eater'], ['nc_too', 'eater'], ['nc_ming', 'child'], ['nc_ask', 'child'], ['nc_ask', 'eater'], ['nc_none', 'eater'], ['nc_name', 'eater'], ['nc_friend', 'eater'], ['nc_home', 'child'], ['nc_home', 'eater']] as const) test(`the ${who} is in plain sight at ${step} (${name})`, async ({ page }) => {
  await page.setViewportSize(viewport);
  const p = await visit(page, 'picnic', { step, query: '' });
  await p.wait(140); await p.shot(`sight-${name}-${step}`);
  const at = ((await p.state()).place as unknown as Record<'child' | 'eater', { x: number; y: number; clear: boolean } | null>)[who];
  expect(at).not.toBeNull();
  expect(at!.x > 20 && at!.x < viewport.width - 20, JSON.stringify(at)).toBe(true);
  expect(at!.y > 40 && at!.y < await page.evaluate(() => document.getElementById('panel')!.getBoundingClientRect().top), `above the panel: ${JSON.stringify(at)}`).toBe(true);
  expect(at!.clear, 'nobody stands in front').toBe(true);
});
