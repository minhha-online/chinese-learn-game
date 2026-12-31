// Stage 64, Breakfast at midnight (design/stage-64-plan.md), played in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(240_000);
const A = ['早餐', '午餐', '晚餐', '顿', '餐厅', '厨房', '厨师'], B = ['快餐', '馒头', '汤', '西红柿', '中餐', '小吃', '美食'], C = ['烤', '刀', '结账', '客气', '倒', '垃圾'];
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 64', first: 'rv_s64a_intro', last: 'rv_s64a_end', words: A,
    steps: ['rv_s64a_teach1', 'rv_s64a_signs', 'rv_s64a_hear1', 'rv_s64a_ink1', 'rv_s64a_teach2', 'rv_s64a_read', 'rv_s64a_hear2', 'rv_s64a_say', 'rv_s64a_ink2', 'rv_s64a_bells', 'rv_s64a_pig'],
    serve: [], lies: ['rv_s64a_hear1', 'rv_s64a_hear2', 'rv_s64a_bells', 'rv_s64a_pig'], tap: ['rv_s64a_signs', 'rv_s64a_hear1', 'rv_s64a_read', 'rv_s64a_hear2', 'rv_s64a_say', 'rv_s64a_bells', 'rv_s64a_pig'], wrong: 18,
  },
  {
    n: 'the second chapter of Stage 64', first: 'rv_s64b_intro', last: 'rv_s64b_end', words: B,
    steps: ['rv_s64b_teach1', 'rv_s64b_signs', 'rv_s64b_hear1', 'rv_s64b_ink1', 'rv_s64b_teach2', 'rv_s64b_read', 'rv_s64b_hear2', 'rv_s64b_say', 'rv_s64b_ink2', 'rv_s64b_trays', 'rv_s64b_pig'],
    serve: [], lies: ['rv_s64b_hear1', 'rv_s64b_hear2', 'rv_s64b_trays', 'rv_s64b_pig'], tap: ['rv_s64b_signs', 'rv_s64b_hear1', 'rv_s64b_read', 'rv_s64b_hear2', 'rv_s64b_say', 'rv_s64b_trays', 'rv_s64b_pig'], wrong: 18,
  },
  {
    n: 'the third chapter of Stage 64', first: 'rv_s64c_intro', last: 'rv_s64c_end', words: C,
    steps: ['rv_s64c_teach1', 'rv_s64c_signs', 'rv_s64c_hear1', 'rv_s64c_ink1', 'rv_s64c_teach2', 'rv_s64c_read', 'rv_s64c_hear2', 'rv_s64c_say', 'rv_s64c_ink2', 'rv_s64c_jobs', 'rv_s64c_pig', 'rv_s64c_film'],
    serve: [], lies: ['rv_s64c_hear1', 'rv_s64c_hear2', 'rv_s64c_pig'], tap: ['rv_s64c_signs', 'rv_s64c_hear1', 'rv_s64c_read', 'rv_s64c_hear2', 'rv_s64c_say', 'rv_s64c_jobs', 'rv_s64c_pig'], wrong: 18,
  },
];
CHAPTERS.forEach(checkChapter);

/** Stage 63 is not linked yet: the first chapter opens by itself until it is. */
const CHAPTER_IDS = [
  ['rv_s64a_intro', 'rv_s64a_intro', 'rv_s64a_end', ['hsk4_0914', 'hsk4_0778', 'hsk4_0759', 'hsk4_0176', 'hsk4_0064', 'hsk4_0091', 'hsk4_0094']],
  ['rv_s64a_end', 'rv_s64b_intro', 'rv_s64b_end', ['hsk4_0441', 'hsk4_0494', 'hsk4_0719', 'hsk4_0813', 'hsk4_0956', 'hsk4_0804', 'hsk4_0502']],
  ['rv_s64b_end', 'rv_s64c_intro', 'rv_s64c_end', ['hsk4_0420', 'hsk4_0129', 'hsk4_0375', 'hsk4_0429', 'hsk4_0127', 'hsk4_0450']],
] as const;

for (const [prev, start, end, ids] of CHAPTER_IDS) test(`${prev} leads on to ${start} -> ${end}, every word gets reading, listening and writing turns${end === 'rv_s64c_end' ? ', and it replays' : ''}`, async ({ page }) => {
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
  if (end === 'rv_s64c_end') {
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('rv_s64a_intro');
  }
  expect(p.errors).toEqual([]);
});

for (const [step, who] of [['rv_s64a_end', ['cook', 'pigsy']], ['rv_s64b_end', ['cook', 'pigsy']], ['rv_s64c_end', ['cook', 'pigsy']]] as const) test(`after a reload at ${step}, the checkpoint is still there`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (let i = 0; i < 2; i++) {
    await p.wait(50); const s = await p.state(), place = s.place as unknown as Record<string, unknown>;
    expect(s.quest).toBe(step); for (const k of who) expect(place[k], k).not.toBeNull();
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  }
  expect(p.errors).toEqual([]);
});

/** Each order is heard once: it names one of four tickets, or trays, and a wrong one changes nothing. */
const ROUTES: [string, string, [string, string][], string][] = [
  ['rv_s64a_ink2', 'rv_s64a_bells', [['厨师今天做了三顿早餐', 'break3'], ['请准备两顿午餐', 'lunch2'], ['厨房要做两顿晚餐', 'dinner2'], ['客人要吃三顿午餐', 'lunch3']], 'lunch3'],
  ['rv_s64b_ink2', 'rv_s64b_trays', [['我要馒头和汤', 'bunsoup'], ['不要汤了，换西红柿，馒头还要', 'buntom'], ['不要馒头了，换鸡蛋，西红柿还要', 'eggtom'], ['不要西红柿了，换汤，鸡蛋还要', 'eggsoup']], 'eggsoup'],
];
for (const [from, step, calls, off] of ROUTES) test(`${step}: what is heard names one board of four, and a wrong one changes nothing`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: from }); await p.until(step);
  for (const [n, [zh, id]] of calls.entries()) {
    await p.wait(60); expect((await spoken(page)).at(-1)).toContain(zh); expect((await p.state()).targets.find(t => t.right)!.id).toBe(id);
    if (!n) { await pick(p, off); await p.wait(20); expect((await page.locator('#msg').innerText()).length).toBeGreaterThan(30); expect((await p.state()).miss).toBe(1); await p.wait(200); expect((await p.state()).targets.find(t => t.right)!.id).toBe(id); }
    await pick(p, id); await p.wait(220);
  }
  expect((await p.state()).solved).toBe(true); expect(p.errors).toEqual([]);
});

/** Steps that finish a sentence about a scene: what is right, what else is right, and what is not. A wrong one changes nothing, and says why. */
const CHOSEN: [string, [string, string[], string[]][]][] = [
  // The last jobs of the shift. The gap for 垃圾 has one answer only: 刀 would be good Chinese there, and is not offered.
  ['rv_s64c_jobs', [['烤', [], ['结账', '客气']], ['倒', [], ['垃圾', '烤']], ['结账', [], ['垃圾', '客气']], ['垃圾', [], ['倒', '客气']]]],
];
for (const [step, rounds] of CHOSEN) test(`${step}: every wrong choice is answered in its own way, and only a right one goes on`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (const [n, [want, also, wrong]] of rounds.entries()) {
    await p.wait(60); const s = await p.state(), said = new Set<string>();
    expect(s.targets.filter(t => t.right).map(t => t.id).sort()).toEqual([want, ...also].sort()); expect(s.targets.length).toBe(1 + also.length + wrong.length);
    for (const id of wrong) { await pick(p, id); await p.wait(20); said.add(await page.locator('#msg').innerText()); await p.wait(240); expect((await p.state()).solved).toBe(false); expect((await p.state()).targets.find(t => t.id === want)!.right).toBe(true); }
    expect(said.size, `round ${n + 1}`).toBe(wrong.length); for (const t of said) expect(t.length).toBeGreaterThan(30);
    await pick(p, also[0] ?? want); await p.wait(250);
  }
  expect((await p.state()).solved).toBe(true); expect(p.errors).toEqual([]);
});

/** Reading steps: a notice in Chinese only, and one of four places. */
const READ: [string, string[]][] = [['rv_s64a_read', ['eatery', 'chef', 'kitchen']], ['rv_s64b_read', ['chinese', 'gourmet', 'snack']], ['rv_s64c_read', ['polite', 'pour', 'trash']]];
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
    ['rv_s64a_say', [['我', '小猫'], ['想吃', '想卖'], ['早餐', '椅子']], ['我', '想吃', '早餐']],
    ['rv_s64a_say', [['请客人', '请小狗'], ['吃', '看'], ['一顿午餐', '一条裤子']], ['请客人', '吃', '一顿午餐']],
    ['rv_s64a_say', [['厨师', '老虎'], ['在厨房', '在车站'], ['做晚餐', '睡觉']], ['厨师', '在厨房', '做晚餐']],
  ],
  [
    ['rv_s64b_say', [['我们', '椅子'], ['经常', '从来不'], ['吃快餐', '洗快餐']], ['我们', '经常', '吃快餐']],
    ['rv_s64b_say', [['厨师', '小猫'], ['做了', '丢了'], ['一碗鸡汤', '一张地图']], ['厨师', '做了', '一碗鸡汤']],
    ['rv_s64b_say', [['这里的', '月亮上的'], ['小吃', '老虎'], ['很便宜', '很害羞']], ['这里的', '小吃', '很便宜']],
  ],
  [
    ['rv_s64c_say', [['厨师', '小狗'], ['正在', '不想'], ['烤面包', '烤手机']], ['厨师', '正在', '烤面包']],
    ['rv_s64c_say', [['这顿饭', '这条鱼'], ['我来', '小猫来'], ['结账', '睡觉']], ['这顿饭', '我来', '结账']],
    ['rv_s64c_say', [['请给客人', '请给椅子'], ['倒一杯', '画一杯'], ['热茶', '雪']], ['请给客人', '倒一杯', '热茶']],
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
  ['rv_s64a_signs', 'rv_s64a_hear1', [['我们中午去食堂吃午餐', 'lunch'], ['我请大家吃一顿晚饭吧', 'treat'], ['我今天早上没吃早餐', 'breakfast'], ['我们七点一起吃晚餐吧', 'dinner']]],
  ['rv_s64a_read', 'rv_s64a_hear2', [['妈妈正在厨房里做晚饭', 'kitchen'], ['这家餐厅的厨师做菜很好吃', 'chef'], ['学校旁边新开了一家餐厅', 'eatery']]],
  ['rv_s64b_signs', 'rv_s64b_hear1', [['妈妈做了一碗热鸡汤', 'soup'], ['妈妈在市场买了一些新鲜的西红柿', 'tomato'], ['我早餐买了两个热馒头', 'mantou'], ['我们平时工作忙，经常吃快餐', 'fast']]],
  ['rv_s64b_read', 'rv_s64b_hear2', [['我想尝尝当地的美食', 'gourmet'], ['这里的特色小吃非常便宜', 'snack'], ['中午我们去吃中餐吧', 'chinese']]],
  ['rv_s64c_signs', 'rv_s64c_hear1', [['服务员，我们要结账', 'bill'], ['妈妈今天在家烤了面包', 'roast'], ['你用刀切水果的时候要小心', 'knife']]],
  ['rv_s64c_read', 'rv_s64c_hear2', [['请把垃圾扔进桶里', 'trash'], ['大家都是朋友，别这么客气', 'polite'], ['请给客人倒一杯热茶', 'pour']]],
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

for (const [from, step] of [['rv_s64a_signs', 'rv_s64a_hear1'], ['rv_s64a_read', 'rv_s64a_hear2'], ['rv_s64a_ink2', 'rv_s64a_bells'], ['rv_s64a_ink2', 'rv_s64a_pig'], ['rv_s64b_signs', 'rv_s64b_hear1'], ['rv_s64b_read', 'rv_s64b_hear2'], ['rv_s64b_ink2', 'rv_s64b_trays'], ['rv_s64b_ink2', 'rv_s64b_pig'], ['rv_s64c_signs', 'rv_s64c_hear1'], ['rv_s64c_read', 'rv_s64c_hear2'], ['rv_s64c_ink2', 'rv_s64c_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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
  ['rv_s64a_intro', ['cook', 'pigsy']], ['rv_s64a_end', ['cook', 'pigsy']],
  ['rv_s64b_intro', ['cook', 'pigsy']], ['rv_s64b_end', ['cook', 'pigsy']],
  ['rv_s64c_intro', ['cook', 'pigsy']], ['rv_s64c_film', ['cook', 'pigsy']], ['rv_s64c_end', ['cook', 'pigsy']],
]);

test('earning 倒 dào, to pour, leaves 倒 dǎo, to fall, as it was', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'rv_s64c_intro' });
  await p.until('rv_s64c_end', 90);
  const words = (await kept(page, 'picnic')).words;
  expect(words.hsk4_0127).toMatchObject({ met: true });
  expect(words.hsk5_0239).toBeUndefined();
});
