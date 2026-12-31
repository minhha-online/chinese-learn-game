// Stage 28, One more minute (design/stage-28-plan.md), played in the single-file build.
import { readFileSync, readdirSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY, strokes, type Player } from './player';

test.setTimeout(240_000);
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 28', first: 'za_intro', last: 'za_end', words: ['为什么', '因为', '所以', '虽然', '但', '但是'],
    steps: ['za_invite', 'za_teach1', 'za_signs1', 'za_hear1', 'za_ink1', 'za_teach2', 'za_signs2', 'za_hear2', 'za_say', 'za_ink2', 'za_pig'],
    serve: [], lies: ['za_hear1', 'za_hear2', 'za_pig'], tap: ['za_signs1', 'za_hear1', 'za_signs2', 'za_hear2', 'za_say', 'za_pig'], wrong: 18,
  },
  {
    n: 'the second chapter of Stage 28', first: 'zb_intro', last: 'zb_end', words: ['这么', '那么', '这样', '那样', '就', '开始', '完'],
    steps: ['zb_teach1', 'zb_signs1', 'zb_hear1', 'zb_ink1', 'zb_teach2', 'zb_signs2', 'zb_hear2', 'zb_say', 'zb_ink2', 'zb_pig', 'zb_fold'],
    serve: [], lies: ['zb_hear1', 'zb_hear2', 'zb_pig'], tap: ['zb_signs1', 'zb_hear1', 'zb_signs2', 'zb_hear2', 'zb_say', 'zb_pig'], wrong: 18,
  },
  {
    n: 'the third chapter of Stage 28', first: 'zc_intro', last: 'zc_end', words: ['准备', '自己', '一起', '希望', '让'],
    steps: ['zc_teach1', 'zc_signs1', 'zc_hear1', 'zc_ink1', 'zc_teach2', 'zc_signs2', 'zc_hear2', 'zc_say', 'zc_ink2', 'zc_pig', 'zc_ticket', 'zc_film', 'zc_guest', 'zc_photo', 'zc_candles'],
    serve: [], lies: ['zc_hear1', 'zc_hear2', 'zc_pig'], tap: ['zc_signs1', 'zc_hear1', 'zc_signs2', 'zc_hear2', 'zc_say', 'zc_pig'], wrong: 18,
  },
];
CHAPTERS.forEach(checkChapter);

const CHAPTER_IDS = [
  ['jc_end', 'za_intro', 'za_end', ['hsk2_0152', 'hsk2_0172', 'hsk2_0137', 'hsk2_0136', 'hsk2_0030', 'hsk2_0031']],
  ['za_end', 'zb_intro', 'zb_end', ['hsk2_0187', 'hsk2_0106', 'hsk2_0189', 'hsk2_0108', 'hsk2_0073', 'hsk2_0076', 'hsk2_0146']],
  ['zb_end', 'zc_intro', 'zc_end', ['hsk2_0191', 'hsk2_0192', 'hsk2_0173', 'hsk2_0163', 'hsk2_0120']],
] as const;

for (const [prev, start, end, ids] of CHAPTER_IDS) test(`${prev} leads on to ${start} -> ${end}, every word gets reading, listening and writing turns${end === 'zc_end' ? ', and it replays' : ''}`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: prev });
  await p.until(start, 3); await p.until(end, 90);
  const s = await kept(page, 'picnic');
  expect(s.at).toMatchObject({ picnic: end });
  for (const id of ids) {
    const r = s.words[id] as { met: boolean; due: number; escaped: boolean; read: number; heard: number; used: number };
    expect(r, id).toMatchObject({ met: true, due: s.day + 1, escaped: false });
    expect(r.read, `${id} read`).toBeGreaterThanOrEqual(1);
    expect(r.heard, `${id} heard`).toBeGreaterThanOrEqual(1);
    expect(r.used, `${id} used`).toBeGreaterThanOrEqual(1);
  }
  if (end === 'zc_end') {
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('za_intro');
  }
  expect(p.errors).toEqual([]);
});

for (const [step, who] of [['za_end', ['an', 'granny', 'eater']], ['zb_end', ['an', 'granny', 'eater']], ['zc_end', ['an', 'granny', 'eater']]] as const) test(`after a reload at ${step}, the checkpoint is still there`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (let i = 0; i < 2; i++) {
    await p.wait(50); const s = await p.state(), place = s.place as unknown as Record<string, unknown>;
    expect(s.quest).toBe(step); for (const k of who) expect(place[k], k).not.toBeNull();
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  }
  expect(p.errors).toEqual([]);
});

const ticket = async (p: Player): Promise<Record<string, unknown>> => (await p.state()).place as unknown as Record<string, unknown>;
test('the class photo and the blank ticket are kept, also after a reload', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'zc_photo' }); await p.until('zc_end', 8);
  for (let i = 0; i < 2; i++) {
    await p.wait(40); expect(await ticket(p)).toMatchObject({ blank: true, ticket: 'blank' }); expect((await kept(page, 'picnic')).at).toMatchObject({ ticket: 'blank', photo: 'here' });
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  }
  expect(p.errors).toEqual([]);
});

test('等 is written without choices; whoever needed the guide sees the ending, and then writes it once more alone', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'zc_ticket' }); await p.wait(30);
  expect((await p.state()).targets).toEqual([]); await p.key('KeyH', 5); await p.until('zc_film', 6);
  await p.until('zc_again', 8); expect((await p.state()).solved).toBe(false); await p.until('zc_end', 6);
  expect(p.errors).toEqual([]);
});

test('whoever wrote 等 alone goes from the candles straight to the last scene', async ({ page }) => {
  const p = await visit(page, 'picnic-strong', { step: 'zc_ticket' }); await p.until('zc_candles', 8); await p.wait(40); await p.key('Enter'); await p.wait(20);
  expect((await p.state()).quest).toBe('zc_end'); expect(p.errors).toEqual([]);
});

/** Every id of Land 2, from the word lists: two words there are written 过. */
const LAND2 = readdirSync('assets/data/chinese').filter(f => f.startsWith('words_hsk2_')).flatMap(f => (JSON.parse(readFileSync(`assets/data/chinese/${f}`, 'utf8')) as { id: string }[]).map(w => w.id));
/** Every word of Land 2 learned, but for these. */
const landBut = async (page: Page, missing: string[]): Promise<number> => page.evaluate(([k, ids, out]) => {
  const v = JSON.parse(localStorage.getItem(k as string)!);
  for (const id of ids as string[]) v.words[id] = { met: true, heard: 1, read: 1, used: 1, remembered: 0, kinds: (out as string[]).includes(id) ? ['T5'] : ['T5', 'T10', 'T12'], streak: 1, misses: 0, missed_in: null, escaped: false, last: v.day ?? 1, due: (v.day ?? 1) + 1, step: 0 };
  localStorage.setItem(k as string, JSON.stringify(v)); return (ids as string[]).length;
}, [`${KEY}-picnic`, LAND2, missing] as const);
const again = async (page: Page): Promise<void> => { await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function'); };

test('one missing word shows 197 of 198, is asked for at the well until it is learned, and then the book is full', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'zc_end' }); await p.wait(30);
  expect(await landBut(page, [IDS.希望])).toBe(198); await again(page); await p.wait(30);
  const book = page.locator('#land2'); await expect(book).toContainText('197/198'); await expect(book).toContainText('希望');
  for (let i = 0; i < 3 && !(await book.innerText().catch(() => '')).includes('198/198'); i++) {
    await p.key('KeyT'); await p.wait(20); expect((await p.state()).quest).toBe('zc_slip0');
    expect((await kept(page, 'picnic')).at).toMatchObject({ picnic: 'zc_end' });
    await p.until('zc_end', 8); await p.wait(30);
  }
  await expect(book).toContainText('198/198'); await expect(page.locator('#btns')).not.toContainText('Luyện'); expect(p.errors).toEqual([]);
});

test('the two words written 过 can both be learned at the well, and then the book is full', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'zc_end' }); await p.wait(30);
  const twins = readdirSync('assets/data/chinese').filter(f => f.startsWith('words_hsk2_')).flatMap(f => JSON.parse(readFileSync(`assets/data/chinese/${f}`, 'utf8')) as { id: string; hanzi: string }[]).filter(w => w.hanzi === '过').map(w => w.id);
  expect(twins.length).toBe(2); await landBut(page, twins); await again(page); await p.wait(30);
  const book = page.locator('#land2'); await expect(book).toContainText('196/198');
  for (let i = 0; i < 4 && !(await book.innerText().catch(() => '')).includes('198/198'); i++) { await p.key('KeyT'); await p.wait(20); await p.until('zc_end', 12); await p.wait(30); }
  await expect(book).toContainText('198/198'); expect(p.errors).toEqual([]);
});

test('a longer list is asked five at a time, never the same way twice in a row, and may be left', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'zc_end' }); await p.wait(30);
  const ids = LAND2.slice(0, 8);
  await landBut(page, ids); await again(page); await p.wait(30); await expect(page.locator('#land2')).toContainText('190/198');
  await p.key('KeyT'); const kinds: string[] = [], quests = new Set<string>();
  for (let i = 0; i < 40 && (await p.state()).quest !== 'zc_end'; i++) { const s = await p.state(); if (!quests.has(s.quest)) { quests.add(s.quest); kinds.push(String(s.kind)); } await p.answer(); }
  expect([...quests]).toEqual(['zc_slip0', 'zc_slip1', 'zc_slip2', 'zc_slip3', 'zc_slip4']); kinds.slice(1).forEach((k, i) => expect(k).not.toBe(kinds[i]));
  await p.wait(30); await p.key('KeyT'); await p.wait(20); await p.key('KeyG'); await p.wait(20); expect((await p.state()).quest).toBe('zc_end'); expect(p.errors).toEqual([]);
});

for (const lang of ['vi', 'en']) for (const step of ['za_ink1', 'za_ink2', 'zb_ink1', 'zb_ink2', 'zc_ink1', 'zc_ink2', 'zc_ticket', 'zc_again']) test(`${step}: the hint never shows the character that is to be written (${lang})`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step, query: `render=cheap&lang=${lang}` }), seen = new Set<string>(); await p.wait(20);
  for (let i = 0; i < 70; i++) {
    const s = await p.state(); if (!s.pad || s.solved) break;
    if (!seen.has(s.pad.ch)) { seen.add(s.pad.ch); const shown = await page.evaluate(() => [...document.querySelectorAll('#say svg.hz')].map(x => x.getAttribute('aria-label')).join('') + document.getElementById('say')!.textContent); expect(shown.length).toBeGreaterThan(20); expect(shown).not.toContain(s.pad.ch); }
    await p.draw(strokes(s.pad.ch)[s.pad.next]);
  }
  expect((await p.state()).solved).toBe(true);
});

/** Order-building steps: every wrong combination gets its own distinct gag, only the right order advances. */
const BUILT: [string, string[][], string[], string[][]?][][] = [
  [
    ['za_say', [['因为你走了', '因为你等了'], ['所以', '但是'], ['没人来', '他们来了']], ['因为你走了', '所以', '没人来']],
    ['za_say', [['因为你走了', '因为你等了'], ['所以', '但是'], ['没人来', '他们来了']], ['因为你等了', '所以', '他们来了']],
    ['za_say', [['虽然你是第一', '因为你是第一'], ['但是', '所以'], ['没人来', '他们来了']], ['虽然你是第一', '但是', '没人来']],
  ],
  [
    ['zb_say', [['请', '别'], ['这样', '那样'], ['做', '走']], ['请', '这样', '做']],
    ['zb_say', [['请', '别'], ['这样', '那样'], ['做', '走']], ['别', '那样', '做']],
    ['zb_say', [['她一上车', '她一下车'], ['就', '也'], ['笑了', '走了']], ['她一上车', '就', '笑了']],
  ],
  [
    ['zc_say', [['我希望', '我不想'], ['你跟我们', '他跟我们'], ['一起过生日', '一起走路']], ['我希望', '你跟我们', '一起过生日']],
    ['zc_say', [['让它', '让我'], ['休息一下吧', '开始工作吧']], ['让它', '休息一下吧']],
    ['zc_say', [['我们', '你'], ['一起', '自己'], ['等吧', '走吧']], ['我们', '一起', '等吧']],
  ],
];
test('但 is as right as 但是', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'za_say' });
  for (const picks of [['因为你走了', '所以', '没人来'], ['因为你等了', '所以', '他们来了'], ['虽然你是第一', '但', '没人来']]) { await p.wait(230); for (const id of picks) { await p.wait(20); await pick(p, id); } }
  expect(await p.state()).toMatchObject({ solved: true, miss: 0 }); expect((await spoken(page)).at(-1)).toContain('但没人来');
});
for (const rounds of BUILT) test(`${rounds[0][0]}: every wrong order is answered in its own way, and only the right one goes on`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: rounds[0][0] });
  for (const [r, [, rows, want]] of rounds.entries()) {
    const told = new Set<string>(), all = rows.reduce<string[][]>((l, row) => l.flatMap(x => row.map(y => [...x, y])), [[]]).filter(x => x.join() !== want.join());
    await p.wait(230);
    for (const picks of [...all, want]) {
      await p.wait(20); for (const id of picks) await pick(p, id);
      const s = await p.state();
      if (picks === want) { expect(s.solved).toBe(r === rounds.length - 1); break; }
      expect(s.solved, picks.join('')).toBe(false);
      told.add(await page.locator('#msg').innerHTML()); expect([...told].at(-1)!.length).toBeGreaterThan(20);
      await p.wait(200);
    }
    expect(told.size, `round ${r + 1}`).toBe(all.length);
  }
  expect(p.errors).toEqual([]);
});

/** Listening match tests: what is heard corresponds to the exact matching prop out of four. */
const MEANT: [string, string, [string, string][]][] = [
  ['za_signs1', 'za_hear1', [['因为', 'because'], ['为什么', 'why'], ['所以', 'so']]],
  ['za_signs2', 'za_hear2', [['没有时间', 'time'], ['很远', 'though'], ['车不在', 'car']]],
  ['zb_signs1', 'zb_hear1', [['那么远', 'that'], ['请这样', 'like'], ['这么长', 'this'], ['别那样', 'unlike']]],
  ['zb_signs2', 'zb_hear2', [['看完', 'done'], ['就笑', 'just'], ['开始', 'start']]],
  ['zc_signs1', 'zc_hear1', [['准备', 'ready'], ['自己来', 'self'], ['一起走', 'together']]],
  ['zc_signs2', 'zc_hear2', [['休息', 'rest'], ['希望', 'hope'], ['一起等', 'wait']]],
];
for (const [from, step, calls] of MEANT) test(`${step}: each line that is heard matches one of four props`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: from });
  await p.until(step);
  for (const [zh, id] of calls) {
    await p.wait(60); const s = await p.state();
    expect((await spoken(page)).at(-1)).toContain(zh); expect(s.targets.length).toBe(4); expect(s.targets.find(t => t.right)!.id).toBe(id);
    await pick(p, id); await p.wait(220);
  }
  expect(await p.state()).toMatchObject({ solved: true, miss: 0 });
});

for (const [from, step] of ['za', 'zb', 'zc'].flatMap(c => [[`${c}_signs1`, `${c}_hear1`], [`${c}_signs2`, `${c}_hear2`], [`${c}_ink2`, `${c}_pig`]])) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: from });
  await p.key('KeyM', 5); await p.until(step); await p.wait(20);
  const s = await p.state(), before = (await kept(page, 'picnic')).words;
  expect(s.kind).toBeFalsy(); expect(s.targets.length).toBeGreaterThan(1);
  expect(await panel(page)).toContain('Đọc nhé');
  let after: typeof before | null = null;
  for (let i = 0; i < 24 && !after; i++) await p.answer({ done: async () => { after = (await kept(page, 'picnic')).words; } });
  expect(after).toEqual(before);
});

for (const { first, last, words } of CHAPTERS) test(`the two days after ${last}, the gate asks for every new word of the chapter`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: first });
  await p.until(last, 90);
  for (let day = 0; day < 2; day++) {
    await page.evaluate(k => { const v = JSON.parse(localStorage.getItem(k)!); v.day -= 1; for (const w of Object.values(v.words) as { due: number | null; last: number }[]) if (w.due) { w.due -= 1; w.last -= 1; } localStorage.setItem(k, JSON.stringify(v)); }, `${KEY}-picnic`);
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
    expect((await p.state()).quest).toBe('gate');
    await p.until('gateEnd');
  }
  const s = await kept(page, 'picnic');
  expect(words.filter(w => s.words[IDS[w]].last >= s.day - 1)).toEqual(words);
  expect((await spoken(page)).filter(e => e.startsWith('novoice'))).toEqual([]);
  expect(p.errors).toEqual([]);
});

const split = (page: Page): Promise<string[]> => page.evaluate(words => [...document.querySelectorAll('#say .line, #msg .line')].flatMap(line => {
  const all = [...line.querySelectorAll('svg.hz')].map(a => { const r = a.getBoundingClientRect(); return { ch: a.getAttribute('aria-label')!, y: r.top + r.height / 2 }; });
  return all.flatMap((a, i) => words.filter(w => all.slice(i, i + w.length).map(x => x.ch).join('') === w && Math.abs(all[i + w.length - 1].y - a.y) > 12));
}), Object.keys(IDS).filter(w => w.length > 1));

const SCREENS = [['desktop', { width: 1280, height: 720 }], ['phone', { width: 390, height: 780 }]] as const;
for (const [name, viewport] of SCREENS) for (const { first, last } of CHAPTERS) test(`no row of text from ${first} on starts with a mark, and no short word is torn (${name})`, async ({ page }) => {
  await page.setViewportSize(viewport);
  const p = await visit(page, 'picnic', { step: first }), bad: string[] = [];
  const look = async (): Promise<void> => { const { quest } = await p.state(); bad.push(...[...await torn(page), ...await split(page)].map(t => `${quest} ${t}`)); };
  for (let i = 0; i < 80 && (await p.state()).quest !== last; i++) { await look(); await p.answer({ done: look }); }
  await look();
  expect(bad).toEqual([]);
});

checkSight([
  ['za_intro', ['an', 'granny', 'eater']], ['za_invite', ['an', 'pigsy', 'eater']], ['za_end', ['an', 'granny', 'eater']],
  ['zb_intro', ['an', 'granny', 'eater']], ['zb_fold', ['an', 'granny', 'eater']], ['zb_end', ['an', 'granny', 'eater']],
  ['zc_intro', ['an', 'granny', 'eater']], ['zc_film', ['an', 'eater']], ['zc_guest', ['granny', 'eater']], ['zc_photo', ['an', 'eater']], ['zc_candles', ['granny', 'eater']], ['zc_end', ['an', 'granny', 'eater']],
]);
