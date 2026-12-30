// Stage 34, A house in a suitcase (design/stage-34-plan.md), played in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(240_000);
const GROUND = '地:hsk3_0089';
const A = ['搬', '搬家', '房子', '屋子', '小区', '邻居', '沙发'], B = ['冰箱', '洗衣机', '放', '把', '被', '分开', '打扫'], C = ['扫', '脏', '干净', GROUND, '大小', '帮助'];
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 34', first: 'l3s34a_intro', last: 'l3s34a_end', words: A,
    steps: ['l3s34a_teach1', 'l3s34a_read', 'l3s34a_hear1', 'l3s34a_ink1', 'l3s34a_teach2', 'l3s34a_signs', 'l3s34a_hear2', 'l3s34a_say', 'l3s34a_ink2', 'l3s34a_drop', 'l3s34a_pig'],
    serve: [], lies: ['l3s34a_hear1', 'l3s34a_hear2', 'l3s34a_drop', 'l3s34a_pig'], tap: ['l3s34a_read', 'l3s34a_hear1', 'l3s34a_signs', 'l3s34a_hear2', 'l3s34a_say', 'l3s34a_drop', 'l3s34a_pig'], wrong: 18,
  },
  {
    n: 'the second chapter of Stage 34', first: 'l3s34b_intro', last: 'l3s34b_end', words: B,
    steps: ['l3s34b_teach1', 'l3s34b_read', 'l3s34b_hear1', 'l3s34b_ink1', 'l3s34b_teach2', 'l3s34b_signs', 'l3s34b_hear2', 'l3s34b_say', 'l3s34b_ink2', 'l3s34b_voices', 'l3s34b_pig'],
    serve: [], lies: ['l3s34b_hear1', 'l3s34b_hear2', 'l3s34b_pig'], tap: ['l3s34b_read', 'l3s34b_hear1', 'l3s34b_signs', 'l3s34b_hear2', 'l3s34b_say', 'l3s34b_voices', 'l3s34b_pig'], wrong: 18,
  },
  {
    n: 'the third chapter of Stage 34', first: 'l3s34c_intro', last: 'l3s34c_end', words: C,
    steps: ['l3s34c_teach1', 'l3s34c_signs', 'l3s34c_hear1', 'l3s34c_ink1', 'l3s34c_teach2', 'l3s34c_read', 'l3s34c_hear2', 'l3s34c_say', 'l3s34c_ink2', 'l3s34c_sweep', 'l3s34c_pig', 'l3s34c_film'],
    serve: [], lies: ['l3s34c_hear1', 'l3s34c_hear2', 'l3s34c_sweep', 'l3s34c_pig'], tap: ['l3s34c_signs', 'l3s34c_hear1', 'l3s34c_read', 'l3s34c_hear2', 'l3s34c_say', 'l3s34c_sweep', 'l3s34c_pig'], wrong: 18,
  },
];
CHAPTERS.forEach(checkChapter);

/** Stage 33 is not there yet: the first chapter opens by itself until it is linked. */
const CHAPTER_IDS = [
  ['l3s34a_intro', 'l3s34a_intro', 'l3s34a_end', ['hsk3_0008', 'hsk3_0013', 'hsk3_0123', 'hsk3_0377', 'hsk3_0387', 'hsk3_0254', 'hsk3_0320']],
  ['l3s34a_end', 'l3s34b_intro', 'l3s34b_end', ['hsk3_0034', 'hsk3_0408', 'hsk3_0115', 'hsk3_0006', 'hsk3_0017', 'hsk3_0130', 'hsk3_0078']],
  ['l3s34b_end', 'l3s34c_intro', 'l3s34c_end', ['hsk3_0319', 'hsk3_0460', 'hsk3_0142', 'hsk3_0089', 'hsk3_0080', 'hsk3_0011']],
] as const;

for (const [prev, start, end, ids] of CHAPTER_IDS) test(`${prev} leads on to ${start} -> ${end}, every word gets reading, listening and writing turns${end === 'l3s34c_end' ? ', and it replays' : ''}`, async ({ page }) => {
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
  // 地 as the ground, dì, is won; the 地 of HSK 2, de, is another word and stays as it was.
  expect(s.words.hsk2_0033 ?? null).toBeNull();
  if (end === 'l3s34c_end') {
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('l3s34a_intro');
  }
  expect(p.errors).toEqual([]);
});

for (const [step, who] of [['l3s34a_end', ['neighbour', 'eater']], ['l3s34b_end', ['neighbour', 'eater']], ['l3s34c_end', ['neighbour', 'eater']]] as const) test(`after a reload at ${step}, the checkpoint is still there`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (let i = 0; i < 2; i++) {
    await p.wait(50); const s = await p.state(), place = s.place as unknown as Record<string, unknown>;
    expect(s.quest).toBe(step); for (const k of who) expect(place[k], k).not.toBeNull();
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  }
  expect(p.errors).toEqual([]);
});

test('one move in both voices: 把 after the one who does it, 被 after the thing, and a slip changes neither of them', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'l3s34b_voices' }), said = new Set<string>();
  for (const [n, [line, want, wrong]] of ([['他□箱子搬走了', '把', '被'], ['箱子□他搬走了', '被', '把'], ['门□他打开了', '被', '把'], ['他□门打开了', '把', '被']] as const).entries()) {
    const frame = (): Promise<string> => page.locator('#say .line').first().evaluate(e => [...e.querySelectorAll('svg.hz')].map(x => x.getAttribute('aria-label')).join(''));
    await p.wait(20); const before = await frame(); expect(before).toBe(line.replace('□', ''));
    for (const id of n ? [wrong] : [wrong, '放']) {
      await pick(p, id); await p.wait(20); const text = await page.locator('#msg').innerHTML(); expect(text.length).toBeGreaterThan(40); said.add(text);
      await p.wait(200); expect(await frame()).toBe(before); expect((await p.state()).targets.map(t => t.id).sort()).toEqual(['把', '放', '被'].sort());
    }
    expect((await p.state()).targets.find(t => t.right)!.id).toBe(want); await pick(p, want); await p.wait(20); if (n < 3) await p.wait(220);
  }
  expect(said.size).toBe(5); expect((await p.state()).solved).toBe(true); expect(p.errors).toEqual([]);
});

/** Steps for the ear with a story of their own: every address, and every place that is dirty. */
const ROUTES: [string, string, [string, string][], string][] = [
  ['l3s34a_ink2', 'l3s34a_drop', [['小区门口', 'gate'], ['邻居的屋子里', 'doors'], ['大房子里', 'house']], 'truck'],
  ['l3s34c_ink2', 'l3s34c_sweep', [['冰箱很脏', 'fridge'], ['洗衣机很脏', 'washer'], ['地上很脏', 'floor']], 'sofa'],
];
for (const [from, step, calls, off] of ROUTES) test(`${step}: what is heard names one place of four, and a wrong one changes nothing`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: from }); await p.until(step);
  for (const [n, [zh, id]] of calls.entries()) {
    await p.wait(60); expect((await spoken(page)).at(-1)).toContain(zh); expect((await p.state()).targets.find(t => t.right)!.id).toBe(id);
    if (!n) { await pick(p, off); await p.wait(20); expect((await page.locator('#msg').innerText()).length).toBeGreaterThan(30); expect((await p.state()).miss).toBe(1); await p.wait(200); expect((await p.state()).targets.find(t => t.right)!.id).toBe(id); }
    await pick(p, id); await p.wait(220);
  }
  expect((await p.state()).solved).toBe(true); expect(p.errors).toEqual([]);
});

/** Reading steps: a notice in Chinese only, and one of four places. */
const READ: [string, string[]][] = [['l3s34a_read', ['truck', 'lift', 'room', 'house']], ['l3s34b_read', ['fridge', 'open', 'washer', 'put']], ['l3s34c_read', ['ground', 'help', 'shiny', 'sizes']]];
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
    ['l3s34a_say', [['请', '别'], ['帮我', '帮猫'], ['搬一下', '等一下']], ['请', '帮我', '搬一下']],
    ['l3s34a_say', [['这', '那'], ['不是', '是'], ['我们的小区', '我们的学校']], ['这', '是', '我们的小区']],
    ['l3s34a_say', [['别', '请'], ['坐', '搬'], ['沙发', '冰箱']], ['请', '坐', '沙发']],
  ],
  [
    ['l3s34b_say', [['请把', '别把'], ['箱子', '猫'], ['放在桌子上', '放在门口']], ['请把', '箱子', '放在门口']],
    ['l3s34b_say', [['箱子', '猫'], ['被箱子', '被他'], ['搬走了', '打开了']], ['箱子', '被他', '搬走了']],
    ['l3s34b_say', [['两个包', '两个人'], ['不要', '要'], ['分开', '打扫']], ['两个包', '要', '分开']],
  ],
  [
    ['l3s34c_say', [['猫', '我'], ['来', '不来'], ['扫地', '睡觉']], ['我', '来', '扫地']],
    ['l3s34c_say', [['猫', '纸'], ['不在', '在'], ['地上', '桌子上']], ['纸', '在', '地上']],
    ['l3s34c_say', [['谢谢', '不要'], ['你的', '猫的'], ['沙发', '帮助']], ['谢谢', '你的', '帮助']],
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
  ['l3s34a_read', 'l3s34a_hear1', [['屋子里有人', 'room'], ['明天搬家', 'truck'], ['房子很大', 'house'], ['请帮我搬一下', 'lift']]],
  ['l3s34a_signs', 'l3s34a_hear2', [['我的邻居', 'doors'], ['请坐沙发', 'sofa'], ['我们的小区', 'blocks']]],
  ['l3s34b_read', 'l3s34b_hear1', [['请放在这儿', 'put'], ['在冰箱里', 'fridge'], ['请把门打开', 'open'], ['洗衣机在哪儿', 'washer']]],
  ['l3s34b_signs', 'l3s34b_hear2', [['箱子被他搬走了', 'taken'], ['我来打扫', 'clean'], ['两个包要分开', 'apart']]],
  ['l3s34c_signs', 'l3s34c_hear1', [['这里很干净', 'shiny'], ['衣服很脏', 'dirty'], ['我来扫', 'sweep']]],
  ['l3s34c_read', 'l3s34c_hear2', [['大小怎么样', 'sizes'], ['纸在地上', 'ground'], ['谢谢你的帮助', 'help']]],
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

for (const [from, step] of [['l3s34a_read', 'l3s34a_hear1'], ['l3s34a_signs', 'l3s34a_hear2'], ['l3s34a_ink2', 'l3s34a_drop'], ['l3s34a_ink2', 'l3s34a_pig'], ['l3s34b_read', 'l3s34b_hear1'], ['l3s34b_signs', 'l3s34b_hear2'], ['l3s34b_voices', 'l3s34b_pig'], ['l3s34c_signs', 'l3s34c_hear1'], ['l3s34c_read', 'l3s34c_hear2'], ['l3s34c_ink2', 'l3s34c_sweep'], ['l3s34c_ink2', 'l3s34c_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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
  ['l3s34a_intro', ['neighbour', 'eater']], ['l3s34a_end', ['neighbour', 'eater']],
  ['l3s34b_intro', ['neighbour', 'eater']], ['l3s34b_end', ['neighbour', 'eater']],
  ['l3s34c_intro', ['neighbour', 'eater']], ['l3s34c_film', ['neighbour', 'eater']], ['l3s34c_end', ['neighbour', 'eater']],
]);
