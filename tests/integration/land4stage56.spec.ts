// Stage 56, The bus with no last stop (design/stage-56-plan.md), played in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(240_000);
const A = ['出行', '大巴', '乘', '乘坐', '乘客', '售票员', '座位'], B = ['座', '排', '排队', '入口', '出口', '换乘', '动车'], C = ['趟', '列', '旅客', '目的地', '时间表', '通知'];
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 56', first: 'rv_s56a_intro', last: 'rv_s56a_end', words: A,
    steps: ['rv_s56a_teach1', 'rv_s56a_signs', 'rv_s56a_hear1', 'rv_s56a_ink1', 'rv_s56a_teach2', 'rv_s56a_read', 'rv_s56a_hear2', 'rv_s56a_say', 'rv_s56a_ink2', 'rv_s56a_seats', 'rv_s56a_pig'],
    serve: [], lies: ['rv_s56a_hear1', 'rv_s56a_hear2', 'rv_s56a_seats', 'rv_s56a_pig'], tap: ['rv_s56a_signs', 'rv_s56a_hear1', 'rv_s56a_read', 'rv_s56a_hear2', 'rv_s56a_say', 'rv_s56a_seats', 'rv_s56a_pig'], wrong: 18,
  },
  {
    n: 'the second chapter of Stage 56', first: 'rv_s56b_intro', last: 'rv_s56b_end', words: B,
    steps: ['rv_s56b_teach1', 'rv_s56b_signs', 'rv_s56b_hear1', 'rv_s56b_ink1', 'rv_s56b_teach2', 'rv_s56b_read', 'rv_s56b_hear2', 'rv_s56b_say', 'rv_s56b_gates', 'rv_s56b_ink2', 'rv_s56b_pig'],
    serve: [], lies: ['rv_s56b_hear1', 'rv_s56b_hear2', 'rv_s56b_pig'], tap: ['rv_s56b_signs', 'rv_s56b_hear1', 'rv_s56b_read', 'rv_s56b_hear2', 'rv_s56b_say', 'rv_s56b_gates', 'rv_s56b_pig'], wrong: 18,
  },
  {
    n: 'the third chapter of Stage 56', first: 'rv_s56c_intro', last: 'rv_s56c_end', words: C,
    steps: ['rv_s56c_teach1', 'rv_s56c_signs', 'rv_s56c_hear1', 'rv_s56c_ink1', 'rv_s56c_teach2', 'rv_s56c_read', 'rv_s56c_hear2', 'rv_s56c_say', 'rv_s56c_ink2', 'rv_s56c_stops', 'rv_s56c_pig', 'rv_s56c_film'],
    serve: [], lies: ['rv_s56c_hear1', 'rv_s56c_hear2', 'rv_s56c_stops', 'rv_s56c_pig'], tap: ['rv_s56c_signs', 'rv_s56c_hear1', 'rv_s56c_read', 'rv_s56c_hear2', 'rv_s56c_say', 'rv_s56c_stops', 'rv_s56c_pig'], wrong: 18,
  },
];
CHAPTERS.forEach(checkChapter);

/** Stage 55 is not linked yet: the first chapter opens by itself until it is. */
const CHAPTER_IDS = [
  ['rv_s56a_intro', 'rv_s56a_intro', 'rv_s56a_end', ['hsk4_0096', 'hsk4_0114', 'hsk4_0076', 'hsk4_0081', 'hsk4_0078', 'hsk4_0678', 'hsk4_0993']],
  ['rv_s56a_end', 'rv_s56b_intro', 'rv_s56b_end', ['hsk4_0987', 'hsk4_0540', 'hsk4_0543', 'hsk4_0621', 'hsk4_0093', 'hsk4_0301', 'hsk4_0165']],
  ['rv_s56b_end', 'rv_s56c_intro', 'rv_s56c_end', ['hsk4_0717', 'hsk4_0465', 'hsk4_0488', 'hsk4_0514', 'hsk4_0659', 'hsk4_0747']],
] as const;

for (const [prev, start, end, ids] of CHAPTER_IDS) test(`${prev} leads on to ${start} -> ${end}, every word gets reading, listening and writing turns${end === 'rv_s56c_end' ? ', and it replays' : ''}`, async ({ page }) => {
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
  if (end === 'rv_s56c_end') {
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('rv_s56a_intro');
  }
  expect(p.errors).toEqual([]);
});

for (const [step, who] of [['rv_s56a_end', ['an', 'conductor']], ['rv_s56b_end', ['an', 'conductor']], ['rv_s56c_end', ['an', 'conductor']]] as const) test(`after a reload at ${step}, the checkpoint is still there`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (let i = 0; i < 2; i++) {
    await p.wait(50); const s = await p.state(), place = s.place as unknown as Record<string, unknown>;
    expect(s.quest).toBe(step); for (const k of who) expect(place[k], k).not.toBeNull();
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  }
  expect(p.errors).toEqual([]);
});

/** The steps for the ear with a story of their own: which seat each passenger needs, and which stop comes next. */
const ROUTES: [string, string, [string, string][], string][] = [
  // Two of them ask for a 座位 without saying what for: the window and the number tell which. The conductor keeps the one with the cap.
  ['rv_s56a_ink2', 'rv_s56a_seats', [['我要窗户旁边的座位', 'window'], ['我们是两个乘客', 'pair'], ['那是售票员的座位', 'cap'], ['我要第一个座位', 'first']], 'cap'],
  ['rv_s56c_ink2', 'rv_s56c_stops', [['这趟车八点到学校', 'school'], ['旅客可以在医院下车', 'hospital'], ['请看时间表，十点到公园', 'park'], ['目的地没有名字', 'last']], 'last'],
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

/** Steps that finish a sentence about a scene: what is right, what else is right, and what is not. A wrong one changes nothing, and says why. */
const CHOSEN: [string, [string, string[], string[]][]][] = [
  // The line turns round, then the two doors trade places: the right word follows the arrow over the door.
  ['rv_s56b_gates', [['入口', [], ['出口', '座位']], ['出口', [], ['入口', '排队']], ['入口', [], ['出口', '座位']], ['换乘', [], ['出口', '排队']]]],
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
const READ: [string, string[]][] = [['rv_s56a_read', ['many', 'seat', 'seller']], ['rv_s56b_read', ['exit', 'change', 'bullet']], ['rv_s56c_read', ['sheet', 'arrive', 'notice']]];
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
    ['rv_s56a_say', [['乘客', '售票员'], ['请', '别'], ['上车', '睡觉']], ['乘客', '请', '上车']],
    ['rv_s56a_say', [['这个', '那个'], ['座位', '车站'], ['没有人', '有人']], ['这个', '座位', '没有人']],
    ['rv_s56a_say', [['大巴', '飞机'], ['现在', '昨天'], ['出发', '睡觉']], ['大巴', '现在', '出发']],
  ],
  [
    ['rv_s56b_say', [['我们', '他们'], ['在入口', '在出口'], ['排队', '睡觉']], ['我们', '在入口', '排队']],
    ['rv_s56b_say', [['请坐', '别坐'], ['第一', '最后一'], ['排', '天']], ['请坐', '第一', '排']],
    ['rv_s56b_say', [['在这里', '在那里'], ['换乘', '打扫'], ['动车', '出租车']], ['在这里', '换乘', '动车']],
  ],
  [
    ['rv_s56c_say', [['列出', '忘了'], ['车站', '医生'], ['的名字', '的照片']], ['列出', '车站', '的名字']],
    ['rv_s56c_say', [['这趟', '那趟'], ['车', '飞机'], ['去哪儿', '几点来']], ['这趟', '车', '去哪儿']],
    ['rv_s56c_say', [['请', '别'], ['通知', '离开'], ['旅客', '医生']], ['请', '通知', '旅客']],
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
  ['rv_s56a_signs', 'rv_s56a_hear1', [['我们每天乘地铁去上班', 'work'], ['我们坐大巴去机场吧', 'coach'], ['游客可以乘坐公交车去公园', 'park'], ['坐地铁出行非常方便', 'sub']]],
  ['rv_s56a_read', 'rv_s56a_hear2', [['门口的售票员', 'seller'], ['地铁里有很多乘客', 'many'], ['这个座位有人坐吗', 'seat']]],
  ['rv_s56b_signs', 'rv_s56b_hear1', [['我们坐在教室的第一排', 'row'], ['地铁站的入口处等你', 'meet'], ['买票的人很多', 'queue'], ['这座山风景特别美', 'mount']]],
  ['rv_s56b_read', 'rv_s56b_hear2', [['坐动车去杭州旅游', 'bullet'], ['出口就在前面右边', 'exit'], ['在这里换乘地铁', 'change']]],
  ['rv_s56c_signs', 'rv_s56c_hear1', [['机场里的旅客特别多', 'crowd'], ['去一趟银行', 'bank'], ['都列在纸上了', 'list']]],
  ['rv_s56c_read', 'rv_s56c_hear2', [['三点到达目的地', 'arrive'], ['老师通知大家明天不考试', 'notice'], ['下周的工作时间表', 'sheet']]],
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

for (const [from, step] of [['rv_s56a_signs', 'rv_s56a_hear1'], ['rv_s56a_read', 'rv_s56a_hear2'], ['rv_s56a_ink2', 'rv_s56a_seats'], ['rv_s56a_ink2', 'rv_s56a_pig'], ['rv_s56b_signs', 'rv_s56b_hear1'], ['rv_s56b_read', 'rv_s56b_hear2'], ['rv_s56b_ink2', 'rv_s56b_pig'], ['rv_s56c_signs', 'rv_s56c_hear1'], ['rv_s56c_read', 'rv_s56c_hear2'], ['rv_s56c_ink2', 'rv_s56c_stops'], ['rv_s56c_ink2', 'rv_s56c_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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
  ['rv_s56a_intro', ['an', 'conductor']], ['rv_s56a_end', ['an', 'conductor']],
  ['rv_s56b_intro', ['an', 'conductor']], ['rv_s56b_end', ['an', 'conductor']],
  ['rv_s56c_intro', ['an', 'conductor']], ['rv_s56c_film', ['an', 'conductor']], ['rv_s56c_end', ['an', 'conductor']],
]);
