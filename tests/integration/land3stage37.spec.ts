// Stage 37, The coat with nobody in it (design/stage-37-plan.md), played in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY, type Player } from './player';

test.setTimeout(240_000);
const A = ['衬衫', '大衣', '上衣', '短裤', '裙子', '鞋', '双'], B = ['试', '合适', '短', '身高', '矮', '黄色', '蓝'], C = ['头发', '脸', '胖', '瘦', '像', '难看'];
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 37', first: 'l3s37a_intro', last: 'l3s37a_end', words: A,
    steps: ['teach1', 'read', 'hear1', 'ink1', 'teach2', 'signs', 'pairs', 'say', 'ink2', 'pig'].map(s => `l3s37a_${s}`),
    serve: [], lies: ['l3s37a_hear1', 'l3s37a_pairs', 'l3s37a_pig'], tap: ['l3s37a_read', 'l3s37a_hear1', 'l3s37a_signs', 'l3s37a_pairs', 'l3s37a_say', 'l3s37a_pig'], wrong: 18,
  },
  {
    n: 'the second chapter of Stage 37', first: 'l3s37b_intro', last: 'l3s37b_end', words: B,
    steps: ['teach1', 'read', 'hear1', 'ink1', 'fit', 'teach2', 'signs', 'hear2', 'say', 'ink2', 'pig'].map(s => `l3s37b_${s}`),
    serve: [], lies: ['l3s37b_hear1', 'l3s37b_hear2', 'l3s37b_pig'], tap: ['l3s37b_read', 'l3s37b_hear1', 'l3s37b_fit', 'l3s37b_signs', 'l3s37b_hear2', 'l3s37b_say', 'l3s37b_pig'], wrong: 18,
  },
  {
    n: 'the third chapter of Stage 37', first: 'l3s37c_intro', last: 'l3s37c_end', words: C,
    steps: ['teach1', 'signs1', 'hear1', 'ink1', 'teach2', 'read', 'hear2', 'say', 'ink2', 'like', 'pig', 'film', 'lining'].map(s => `l3s37c_${s}`),
    serve: [], lies: ['l3s37c_hear1', 'l3s37c_hear2', 'l3s37c_pig'], tap: ['l3s37c_signs1', 'l3s37c_hear1', 'l3s37c_read', 'l3s37c_hear2', 'l3s37c_say', 'l3s37c_like', 'l3s37c_pig'], wrong: 18,
  },
];
CHAPTERS.forEach(checkChapter);

/** Stage 36 is not there yet: the first chapter opens by itself until it is linked. */
const CHAPTER_IDS = [
  ['l3s37a_intro', 'l3s37a_intro', 'l3s37a_end', ['hsk3_0060', 'hsk3_0082', 'hsk3_0322', 'hsk3_0107', 'hsk3_0310', 'hsk3_0393', 'hsk3_0341']],
  ['l3s37a_end', 'l3s37b_intro', 'l3s37b_end', ['hsk3_0331', 'hsk3_0168', 'hsk3_0106', 'hsk3_0326', 'hsk3_0001', 'hsk3_0176', 'hsk3_0242']],
  ['l3s37b_end', 'l3s37c_intro', 'l3s37c_end', ['hsk3_0359', 'hsk3_0246', 'hsk3_0290', 'hsk3_0335', 'hsk3_0382', 'hsk3_0276']],
] as const;

for (const [prev, start, end, ids] of CHAPTER_IDS) test(`${prev} leads on to ${start} -> ${end}, every word gets reading, listening and writing turns${end === 'l3s37c_end' ? ', and it replays' : ''}`, async ({ page }) => {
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
  if (end === 'l3s37c_end') {
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('l3s37a_intro');
  }
  expect(p.errors).toEqual([]);
});

for (const [step, who] of [['l3s37a_end', ['tailor', 'fatcat', 'thincat']], ['l3s37b_end', ['tailor', 'fatcat', 'thincat']], ['l3s37c_lining', ['an', 'tailor', 'fatcat', 'thincat']], ['l3s37c_end', ['tailor', 'fatcat', 'thincat']]] as const) test(`after a reload at ${step}, the checkpoint is still there`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (let i = 0; i < 2; i++) {
    await p.wait(50); const s = await p.state(), place = s.place as unknown as Record<string, unknown>;
    expect(s.quest).toBe(step); for (const k of who) expect(place[k], k).not.toBeNull();
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  }
  expect(p.errors).toEqual([]);
});

/** The coats of one round of the fitting, as they hang: the cut and the cloth of each. */
const hung = async (p: Player): Promise<string[]> => ((await p.state()).place as unknown as { coats: string[] }).coats.map(c => c.slice(6));

test('only the length of a coat decides whether it fits, in both rounds and on every visit', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'l3s37b_fit' }), cloths = [new Set<string>(), new Set<string>()], places = [new Set<number>(), new Set<number>()];
  for (let time = 0; time < 2; time++) {
    const texts = new Set<string>();
    for (const [r, [right, wrong]] of ([['m', ['s', 'l']], ['l', ['m', 'x']]] as const).entries()) {
      await p.wait(40); const s = await p.state(), coats = await hung(p);
      expect(coats.map(c => c[0]).sort()).toEqual([right, ...wrong].sort()); expect(new Set(coats.map(c => c[1])).size).toBe(3);
      expect(s.targets.filter(t => t.right).map(t => t.id)).toEqual([right]);
      cloths[r].add(coats.find(c => c[0] === right)![1]); places[r].add(s.targets.findIndex(t => t.id === right));
      for (const id of wrong) { await pick(p, id); await p.wait(20); expect(await p.state()).toMatchObject({ solved: false, miss: 0 }); texts.add(await page.locator('#msg').innerText()); }
      await pick(p, right); await p.wait(200);
    }
    expect(texts.size).toBe(4); expect((await p.state()).solved).toBe(true); expect((await spoken(page)).at(-1)).toContain('大小很合适');
    // Played again from the end of the stage, on the same page: the same length is right, in another cloth and on another peg.
    if (!time) { await p.until('l3s37c_end', 180); await p.key('KeyN'); await p.until('l3s37b_fit', 180); }
  }
  for (const r of [0, 1]) { expect(cloths[r].size, 'cloths').toBe(2); expect(places[r].size, 'pegs').toBe(2); }
  expect(p.errors).toEqual([]);
});

test('the puppet is like the outline only with long hair and a round face, and each other look says why not', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'l3s37c_like' }), texts = new Set<string>();
  const compare = async (): Promise<void> => { await pick(p, 'compare'); await p.wait(20); expect(await p.state()).toMatchObject({ solved: false, miss: 0 }); texts.add(await page.locator('#msg').innerText()); };
  await p.wait(40); await compare(); await pick(p, 'hair'); await compare(); await pick(p, 'face'); await pick(p, 'hair'); await compare();
  expect(texts.size).toBe(3); for (const t of texts) expect(t.length).toBeGreaterThan(20);
  await pick(p, 'hair'); await pick(p, 'compare'); await p.wait(20);
  expect(await p.state()).toMatchObject({ solved: true, miss: 0 }); expect((await spoken(page)).at(-1)).toContain('它像我的猫'); expect(p.errors).toEqual([]);
});

test('one shoe is never a pair: the shelf with a single shoe is wrong for every call', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'l3s37a_pairs' }), texts = new Set<string>();
  for (const [zh, id] of [['两双', 'two'], ['一双鞋', 'pair'], ['三双鞋', 'three']] as const) {
    await p.wait(60); expect((await spoken(page)).at(-1)).toContain(zh); expect((await p.state()).targets.find(t => t.right)!.id).toBe(id);
    const { miss } = await p.state(); await pick(p, 'single'); await p.wait(20); expect((await p.state()).miss).toBe(miss + 1); texts.add(await page.locator('#msg').innerText());
    await p.wait(230); await pick(p, id); await p.wait(220);
  }
  expect(texts.size).toBe(3); expect((await p.state()).solved).toBe(true); expect(p.errors).toEqual([]);
});

/** Reading steps: a notice in Chinese only, and one of four places. */
const READ: [string, string[]][] = [['l3s37a_read', ['shirt', 'shorts', 'top', 'coat']], ['l3s37b_read', ['fit', 'try', 'height', 'short']], ['l3s37c_read', ['thin', 'ugly', 'like']]];
for (const [step, want] of READ) test(`${step}: each notice fits one of the four places, and a wrong one says why`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  await p.wait(40); await pick(p, want[1]); await p.wait(20);
  expect(await p.state()).toMatchObject({ solved: false, miss: 1 }); expect((await page.locator('#msg').innerText()).length).toBeGreaterThan(20);
  for (const id of want) { await p.wait(230); const s = await p.state(); expect(s.targets.length).toBe(id === want[0] ? s.targets.length : 4); expect(s.targets.find(t => t.right)!.id).toBe(id); await pick(p, id); }
  await p.wait(20); expect((await p.state()).solved).toBe(true); expect(p.errors).toEqual([]);
});

/** Order-building steps: every wrong combination gets its own distinct gag, only the right order advances. */
const BUILT: [string, string[][], string[]][][] = [
  [
    ['l3s37a_say', [['请', '别'], ['洗', '穿'], ['大衣', '裙子']], ['请', '穿', '大衣']],
    ['l3s37a_say', [['猫', '我'], ['想买', '想吃'], ['短裤', '衬衫']], ['我', '想买', '短裤']],
    ['l3s37a_say', [['我', '他们'], ['买了', '吃了'], ['一双', '两双']], ['我', '买了', '两双']],
  ],
  [
    ['l3s37b_say', [['我', '猫'], ['不想', '想'], ['吃一下', '试一下']], ['我', '想', '试一下']],
    ['l3s37b_say', [['这条裤子', '这张桌子'], ['很', '不'], ['短', '矮']], ['这张桌子', '很', '矮']],
    ['l3s37b_say', [['那件', '那只猫'], ['不是', '是'], ['蓝的', '黄色的']], ['那件', '是', '蓝的']],
  ],
  [
    ['l3s37c_say', [['别', '请'], ['洗', '画'], ['脸', '鞋']], ['请', '洗', '脸']],
    ['l3s37c_say', [['那只猫', '那张画'], ['不', '很'], ['胖', '瘦']], ['那只猫', '很', '瘦']],
    ['l3s37c_say', [['她', '它'], ['像', '不像'], ['我的猫', '我的鞋']], ['它', '像', '我的猫']],
  ],
];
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
  ['l3s37a_read', 'l3s37a_hear1', [['请穿大衣', 'coat'], ['上衣是新的', 'top'], ['衬衫', 'shirt'], ['我想买短裤', 'shorts']]],
  ['l3s37b_read', 'l3s37b_hear1', [['太短了', 'short'], ['她的身高', 'height'], ['我想试一下', 'try'], ['大小很合适', 'fit']]],
  ['l3s37b_signs', 'l3s37b_hear2', [['这张桌子很矮', 'low'], ['我要黄色的', 'yellow'], ['那件是蓝的', 'blue']]],
  ['l3s37c_signs1', 'l3s37c_hear1', [['她的头发很长', 'hair'], ['这只猫很胖', 'fat'], ['请洗脸', 'face']]],
  ['l3s37c_read', 'l3s37c_hear2', [['它像我的猫', 'like'], ['有点儿难看', 'ugly'], ['那只猫很瘦', 'thin']]],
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

for (const [from, step] of [['l3s37a_read', 'l3s37a_hear1'], ['l3s37a_signs', 'l3s37a_pairs'], ['l3s37a_ink2', 'l3s37a_pig'], ['l3s37b_read', 'l3s37b_hear1'], ['l3s37b_signs', 'l3s37b_hear2'], ['l3s37b_ink2', 'l3s37b_pig'], ['l3s37c_signs1', 'l3s37c_hear1'], ['l3s37c_read', 'l3s37c_hear2'], ['l3s37c_like', 'l3s37c_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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
  ['l3s37a_intro', ['an', 'tailor', 'fatcat', 'thincat']], ['l3s37a_end', ['tailor', 'fatcat', 'thincat']],
  ['l3s37b_intro', ['an', 'tailor', 'fatcat', 'thincat']], ['l3s37b_end', ['tailor', 'fatcat', 'thincat']],
  ['l3s37c_intro', ['an', 'tailor', 'fatcat', 'thincat']], ['l3s37c_like', ['tailor']], ['l3s37c_film', ['tailor', 'fatcat', 'thincat']], ['l3s37c_lining', ['an', 'tailor', 'fatcat', 'thincat']], ['l3s37c_end', ['tailor', 'fatcat', 'thincat']],
]);
