// Stage 38, The panda's second shadow (design/stage-38-plan.md), played in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(240_000);
/** 长 said zhǎng, to grow, has a name of its own: 长 alone is cháng, long (Book.key). */
const GROW = '长:hsk3_0464';
const A = ['动物', '动物园', '大熊猫', '马', '牛', '羊', '养'], B = ['可爱', '草', '草地', '树', '公园', '园', '花园'], C = ['爬', '跳', GROW, '常见', '喜爱', '害怕'];
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 38', first: 'l3s38a_intro', last: 'l3s38a_end', words: A,
    steps: ['l3s38a_teach1', 'l3s38a_read', 'l3s38a_hear1', 'l3s38a_ink1', 'l3s38a_roll', 'l3s38a_teach2', 'l3s38a_signs', 'l3s38a_hear2', 'l3s38a_say', 'l3s38a_ink2', 'l3s38a_pig'],
    serve: [], lies: ['l3s38a_hear1', 'l3s38a_hear2', 'l3s38a_pig'], tap: ['l3s38a_read', 'l3s38a_hear1', 'l3s38a_roll', 'l3s38a_signs', 'l3s38a_hear2', 'l3s38a_say', 'l3s38a_pig'], wrong: 18,
  },
  {
    n: 'the second chapter of Stage 38', first: 'l3s38b_intro', last: 'l3s38b_end', words: B,
    steps: ['l3s38b_teach1', 'l3s38b_read', 'l3s38b_hear1', 'l3s38b_ink1', 'l3s38b_path', 'l3s38b_teach2', 'l3s38b_signs', 'l3s38b_hear2', 'l3s38b_say', 'l3s38b_ink2', 'l3s38b_pig'],
    serve: [], lies: ['l3s38b_hear1', 'l3s38b_hear2', 'l3s38b_pig'], tap: ['l3s38b_read', 'l3s38b_hear1', 'l3s38b_path', 'l3s38b_signs', 'l3s38b_hear2', 'l3s38b_say', 'l3s38b_pig'], wrong: 18,
  },
  {
    n: 'the third chapter of Stage 38', first: 'l3s38c_intro', last: 'l3s38c_end', words: C,
    steps: ['l3s38c_teach1', 'l3s38c_signs1', 'l3s38c_hear1', 'l3s38c_ink1', 'l3s38c_teach2', 'l3s38c_read', 'l3s38c_hear2', 'l3s38c_say', 'l3s38c_ink2', 'l3s38c_dates', 'l3s38c_pig', 'l3s38c_film'],
    serve: [], lies: ['l3s38c_hear1', 'l3s38c_hear2', 'l3s38c_pig'], tap: ['l3s38c_signs1', 'l3s38c_hear1', 'l3s38c_read', 'l3s38c_hear2', 'l3s38c_say', 'l3s38c_dates', 'l3s38c_pig'], wrong: 18,
  },
];
CHAPTERS.forEach(checkChapter);

/** Stage 37 is not there yet: the first chapter opens by itself until it is linked. */
const CHAPTER_IDS = [
  ['l3s38a_intro', 'l3s38a_intro', 'l3s38a_end', ['hsk3_0103', 'hsk3_0104', 'hsk3_0081', 'hsk3_0262', 'hsk3_0283', 'hsk3_0415', 'hsk3_0416']],
  ['l3s38a_end', 'l3s38b_intro', 'l3s38b_end', ['hsk3_0232', 'hsk3_0047', 'hsk3_0048', 'hsk3_0339', 'hsk3_0148', 'hsk3_0448', 'hsk3_0179']],
  ['l3s38b_end', 'l3s38c_intro', 'l3s38c_end', ['hsk3_0287', 'hsk3_0351', 'hsk3_0464', 'hsk3_0055', 'hsk3_0379', 'hsk3_0161']],
] as const;

for (const [prev, start, end, ids] of CHAPTER_IDS) test(`${prev} leads on to ${start} -> ${end}, every word gets reading, listening and writing turns${end === 'l3s38c_end' ? ', and it replays' : ''}`, async ({ page }) => {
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
  expect(s.words[IDS['长']], 'cháng, long, earns nothing here').toBeUndefined();
  if (end === 'l3s38c_end') {
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('l3s38a_intro');
  }
  expect(p.errors).toEqual([]);
});

for (const [step, who] of [['l3s38a_end', ['ranger', 'panda']], ['l3s38b_end', ['ranger', 'panda']], ['l3s38c_end', ['ranger', 'panda']]] as const) test(`after a reload at ${step}, the checkpoint is still there`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (let i = 0; i < 2; i++) {
    await p.wait(50); const s = await p.state(), place = s.place as unknown as Record<string, unknown>;
    expect(s.quest).toBe(step); for (const k of who) expect(place[k], k).not.toBeNull();
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  }
  expect(p.errors).toEqual([]);
});

/** The three things to find out by trying: pressing what is wrong costs nothing, says why, and never opens the way. */
const TRIED: [string, [string, boolean][]][] = [
  ['l3s38a_roll', [['cow', false], ['horse', false], ['sheep', false], ['cow', false], ['sheep', false], ['horse', false], ['horse', false], ['cow', true]]],
  ['l3s38b_path', [['tree', false], ['lawn', false], ['lawn', false], ['garden', false], ['garden', false], ['tree', true]]],
  // The pictures have to move first, then the keeper needs a moment, and only the later picture is 长大.
  ['l3s38c_dates', [['old', false], ['wait', false], ['young', false], ['move', false], ['old', false], ['young', false], ['wait', false], ['move', false], ['old', true]]],
];
for (const [step, tries] of TRIED) test(`${step}: only what helps now goes on`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step }); await p.wait(40); let last = '';
  for (const [id, good] of tries) {
    expect((await p.state()).targets.filter(t => t.right).length).toBe(1);
    await pick(p, id); await p.wait(20); const s = await p.state(); expect(s, id).toMatchObject({ solved: good, miss: 0 });
    if (good) break; const now = await page.locator('#msg').innerText(); expect(now.length).toBeGreaterThan(20); expect(now).not.toBe(last); last = now;
  }
  expect(p.errors).toEqual([]);
});

/** Another day: everything that is due comes one day nearer. */
const nextDay = async (page: Page): Promise<void> => {
  await page.evaluate(k => { const v = JSON.parse(localStorage.getItem(k)!); v.day -= 1; for (const w of Object.values(v.words) as { due: number | null; last: number }[]) if (w.due) { w.due -= 1; w.last -= 1; } localStorage.setItem(k, JSON.stringify(v)); }, `${KEY}-picnic`);
  await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
};

test('the right pair of pictures is still a pair on another day', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'l3s38c_dates' });
  expect((await kept(page, 'picnic')).at.panda_pair).toBeUndefined();
  await p.until('l3s38c_pig'); expect((await kept(page, 'picnic')).at.panda_pair).toBe('grown');
  await nextDay(page); expect((await kept(page, 'picnic')).at).toMatchObject({ panda_pair: 'grown', picnic: 'l3s38c_pig' });
  expect(p.errors).toEqual([]);
});

test('长 in 长大 is zhǎng: its card, its sound and its record are not those of 长, long', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'l3s38c_end', query: 'render=cheap&lang=vi' }); await p.wait(60);
  const card = page.locator('.card', { hasText: 'zhǎng' }); await expect(card).toHaveCount(1); await expect(card).toContainText('trưởng'); await expect(card).not.toContainText('cháng'); await expect(card).not.toContainText('hsk');
  const s = await kept(page, 'picnic'); expect(s.words[IDS[GROW]]).toBeTruthy(); expect(s.words[IDS['长']]).toBeUndefined(); expect(p.errors).toEqual([]);
});

/** Reading steps: a notice in Chinese only, and one of four places. */
const READ: [string, string[]][] = [['l3s38a_read', ['horse', 'beasts', 'panda', 'zoo']], ['l3s38b_read', ['grass', 'tree', 'lawn', 'cute']], ['l3s38c_read', ['common', 'loved', 'afraid']]];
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
    ['l3s38a_say', [['你们', '我们'], ['不去', '去'], ['动物园', '医院']], ['我们', '去', '动物园']],
    ['l3s38a_say', [['羊', '马'], ['不', '在'], ['睡觉', '吃东西']], ['羊', '在', '吃东西']],
    ['l3s38a_say', [['我吃了', '我养了'], ['一只', '两只'], ['羊', '猫']], ['我养了', '一只', '猫']],
  ],
  [
    ['l3s38b_say', [['别', '请'], ['走到', '坐在'], ['草地上', '树下']], ['请', '走到', '草地上']],
    ['l3s38b_say', [['公园', '花园'], ['很', '不'], ['小', '大']], ['花园', '很', '大']],
    ['l3s38b_say', [['它', '我'], ['不', '真'], ['饿', '可爱']], ['它', '真', '可爱']],
  ],
  [
    ['l3s38c_say', [['猫', '鱼'], ['不会', '会'], ['开车', '爬树']], ['猫', '会', '爬树']],
    ['l3s38c_say', [['小鸟', '小猫'], ['长大', '回家'], ['吧', '了']], ['小猫', '长大', '了']],
    ['l3s38c_say', [['他们', '大家'], ['不', '都'], ['喜爱它', '害怕它']], ['大家', '都', '喜爱它']],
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
  ['l3s38a_read', 'l3s38a_hear1', [['去动物园', 'zoo'], ['我的马', 'horse'], ['喜欢动物', 'beasts'], ['大熊猫', 'panda']]],
  ['l3s38a_signs', 'l3s38a_hear2', [['养了一只猫', 'raise'], ['那是牛', 'cow'], ['羊在吃东西', 'sheep']]],
  ['l3s38b_read', 'l3s38b_hear1', [['走到草地上', 'lawn'], ['真可爱', 'cute'], ['在树下', 'tree'], ['马在吃草', 'grass']]],
  ['l3s38b_signs', 'l3s38b_hear2', [['花园很大', 'garden'], ['请进园', 'gate'], ['公园在前面', 'park']]],
  ['l3s38c_signs1', 'l3s38c_hear1', [['跳得很高', 'jump'], ['小猫长大了', 'grown'], ['猫会爬树', 'climb']]],
  ['l3s38c_read', 'l3s38c_hear2', [['大家都喜爱它', 'loved'], ['别害怕', 'afraid'], ['很常见', 'common']]],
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

for (const [from, step] of [['l3s38a_read', 'l3s38a_hear1'], ['l3s38a_signs', 'l3s38a_hear2'], ['l3s38a_ink2', 'l3s38a_pig'], ['l3s38b_read', 'l3s38b_hear1'], ['l3s38b_signs', 'l3s38b_hear2'], ['l3s38b_ink2', 'l3s38b_pig'], ['l3s38c_signs1', 'l3s38c_hear1'], ['l3s38c_read', 'l3s38c_hear2'], ['l3s38c_dates', 'l3s38c_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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
    await nextDay(page);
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
  ['l3s38a_intro', ['ranger', 'panda']],
  ['l3s38a_roll', ['ranger', 'panda']],
  ['l3s38a_end', ['ranger', 'panda']],
  ['l3s38b_intro', ['ranger', 'panda']],
  ['l3s38b_path', ['ranger', 'panda']],
  ['l3s38b_end', ['ranger', 'panda']],
  ['l3s38c_intro', ['ranger', 'panda']],
  ['l3s38c_dates', ['ranger', 'panda']],
  ['l3s38c_film', ['ranger', 'panda']],
  ['l3s38c_end', ['ranger', 'panda']],
]);
