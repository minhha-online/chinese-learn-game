// Stage 98, The extra copy (design/stage-98-plan.md), played in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(240_000);
const A = ['此', '此次', '此外', '另外', '另', '份', '项'], B = ['现有', '关键', '复杂', '性', '能否', '能够', '有效'], C = ['详细', '便于', '方面', '出差', '专门', '顺便'];
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 98', first: 'rv_s98a_intro', last: 'rv_s98a_end', words: A,
    steps: ['rv_s98a_teach1', 'rv_s98a_signs', 'rv_s98a_hear1', 'rv_s98a_ink1', 'rv_s98a_teach2', 'rv_s98a_read', 'rv_s98a_hear2', 'rv_s98a_say', 'rv_s98a_ink2', 'rv_s98a_drill', 'rv_s98a_pig'],
    serve: [], lies: ['rv_s98a_hear1', 'rv_s98a_hear2', 'rv_s98a_drill', 'rv_s98a_pig'], tap: ['rv_s98a_signs', 'rv_s98a_hear1', 'rv_s98a_read', 'rv_s98a_hear2', 'rv_s98a_say', 'rv_s98a_drill', 'rv_s98a_pig'], wrong: 18,
  },
  {
    n: 'the second chapter of Stage 98', first: 'rv_s98b_intro', last: 'rv_s98b_end', words: B,
    steps: ['rv_s98b_teach1', 'rv_s98b_signs', 'rv_s98b_hear1', 'rv_s98b_ink1', 'rv_s98b_teach2', 'rv_s98b_read', 'rv_s98b_hear2', 'rv_s98b_say', 'rv_s98b_ink2', 'rv_s98b_log', 'rv_s98b_route', 'rv_s98b_path', 'rv_s98b_pig'],
    serve: [], lies: ['rv_s98b_hear1', 'rv_s98b_hear2', 'rv_s98b_route', 'rv_s98b_pig'], tap: ['rv_s98b_signs', 'rv_s98b_hear1', 'rv_s98b_read', 'rv_s98b_hear2', 'rv_s98b_say', 'rv_s98b_log', 'rv_s98b_route', 'rv_s98b_path', 'rv_s98b_pig'], wrong: 18,
  },
  {
    n: 'the third chapter of Stage 98', first: 'rv_s98c_intro', last: 'rv_s98c_end', words: C,
    steps: ['rv_s98c_teach1', 'rv_s98c_signs', 'rv_s98c_hear1', 'rv_s98c_ink1', 'rv_s98c_teach2', 'rv_s98c_read', 'rv_s98c_hear2', 'rv_s98c_say', 'rv_s98c_ink2', 'rv_s98c_board', 'rv_s98c_holes', 'rv_s98c_pair', 'rv_s98c_pig'],
    serve: [], lies: ['rv_s98c_hear1', 'rv_s98c_hear2', 'rv_s98c_board', 'rv_s98c_pig'], tap: ['rv_s98c_signs', 'rv_s98c_hear1', 'rv_s98c_read', 'rv_s98c_hear2', 'rv_s98c_say', 'rv_s98c_board', 'rv_s98c_holes', 'rv_s98c_pair', 'rv_s98c_pig'], wrong: 18,
  },
];
CHAPTERS.forEach(checkChapter);

/** Stage 97 is not linked yet: the first chapter opens by itself until it is. */
const CHAPTER_IDS = [
  ['rv_s98a_intro', 'rv_s98a_intro', 'rv_s98a_end', ['hsk4_0098', 'hsk4_0099', 'hsk4_0100', 'hsk4_0475', 'hsk4_0470', 'hsk4_0200', 'hsk4_0789']],
  ['rv_s98a_end', 'rv_s98b_intro', 'rv_s98b_end', ['hsk4_0803', 'hsk4_0268', 'hsk4_0213', 'hsk4_0815', 'hsk4_0529', 'hsk4_0530', 'hsk4_0887']],
  ['rv_s98b_end', 'rv_s98c_intro', 'rv_s98c_end', ['hsk4_0797', 'hsk4_0027', 'hsk4_0190', 'hsk4_0090', 'hsk4_0967', 'hsk4_0691']],
] as const;

const FIELD = ['dispatcher', 'hiker', 'cyclist'] as const;

for (const [prev, start, end, ids] of CHAPTER_IDS) test(`${prev} leads on to ${start} -> ${end}, every word gets reading, listening and writing turns${end === 'rv_s98c_end' ? ', and it replays' : ''}`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: prev });
  await p.until(start, 3); await p.until(end, 130);
  const s = await kept(page, 'picnic');
  expect(s.at).toMatchObject({ picnic: end });
  for (const id of ids) {
    const r = s.words[id] as { met: boolean; due: number; escaped: boolean; read: number; heard: number; used: number };
    expect(r, id).toMatchObject({ met: true, due: s.day + 1, escaped: false });
    expect(r.read, `${id} read`).toBeGreaterThanOrEqual(1);
    expect(r.heard, `${id} heard`).toBeGreaterThanOrEqual(1);
    expect(r.used, `${id} used`).toBeGreaterThanOrEqual(1);
  }
  if (end === 'rv_s98c_end') {
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('rv_s98a_intro');
  }
  expect(p.errors).toEqual([]);
});

for (const [step, who] of [['rv_s98a_end', FIELD], ['rv_s98b_end', FIELD], ['rv_s98c_end', FIELD]] as const) test(`after a reload at ${step}, the checkpoint is still there`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (let i = 0; i < 2; i++) {
    await p.wait(50); const s = await p.state(), place = s.place as unknown as Record<string, unknown>;
    expect(s.quest).toBe(step); for (const k of who) expect(place[k], k).not.toBeNull();
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  }
  expect(p.errors).toEqual([]);
});

/** Each line names one of four: which tray a copy goes into, which way over the river it is about, and which leg of the plan. */
const ROUTES: [string, string, [string, string][], string][] = [
  ['rv_s98a_ink2', 'rv_s98a_drill', [['东边要两份通知', 'east'], ['西边的通知有两项任务', 'west'], ['另一份给地图上没有的村', 'other'], ['此外，还要一张地图', 'extra']], 'other'],
  ['rv_s98b_log', 'rv_s98b_route', [['能够走过去', 'bridge'], ['能否坐船', 'boat'], ['山上的路太复杂了', 'hill'], ['这个办法我们用过', 'used']], 'boat'],
  ['rv_s98c_ink2', 'rv_s98c_board', [['他专门跑一趟去送药', 'special'], ['她上班的时候顺便送信', 'onway'], ['爸爸要去山里出差', 'work'], ['地图挂在门口', 'posted']], 'work'],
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

/** A step that asks for no word: only one board is true, a wrong one says why, and nothing is counted. Liking a way does not make it one. */
const TRUE: [string, string, string, string[], string, string][] = [
  ['rv_s98b_route', 'rv_s98b_path', 'walked', ['liked', 'walked', 'drawn'], '这条路我们走过', 'rv_s98b_pig'],
  ['rv_s98c_holes', 'rv_s98c_pair', 'passing', ['north', 'round', 'passing'], '这条路正好经过那个地址', 'rv_s98c_pig'],
];
for (const [from, step, right, ids, heard, next] of TRUE) test(`${step}: only the true one is right, and it counts for no word`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: from }); await p.until(step); await p.wait(40);
  const s = await p.state(), before = await kept(page, 'picnic');
  expect(s.kind).toBeFalsy(); expect(s.targets.map(t => [t.id, t.right])).toEqual(ids.map(id => [id, id === right]));
  for (const id of ids.filter(i => i !== right)) { await pick(p, id); await p.wait(20); expect((await p.state()).solved).toBe(false); expect((await page.locator('#msg').innerText()).length).toBeGreaterThan(30); await p.wait(240); }
  await pick(p, right); await p.wait(40);
  expect((await p.state()).solved).toBe(true); expect((await spoken(page)).at(-1)).toContain(heard);
  const after = await kept(page, 'picnic'); expect(after.words).toEqual(before.words); expect(after.skills).toEqual(before.skills);
  await p.until(next); expect(p.errors).toEqual([]);
});

/** Steps that finish a sentence: the lines with holes. */
const CHOSEN: [string, [string, string[], string[]][]][] = [
  ['rv_s98b_log', [['复杂', [], ['现有', '能否']], ['性', [], ['能否', '关键']], ['关键', [], ['能够', '现有']]]],
  ['rv_s98c_holes', [['详细', [], ['方面', '便于']], ['方面', [], ['专门', '详细']], ['出差', [], ['便于', '详细']]]],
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

/** Reading steps: a slip in Chinese only, and one of four places. */
const READ: [string, string[]][] = [['rv_s98a_read', ['noodle', 'time', 'task']], ['rv_s98b_read', ['cure', 'meeting', 'exam']], ['rv_s98c_read', ['city', 'milk', 'flowers']]];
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
    ['rv_s98a_say', [['请看', '请吃'], ['此次的', '河里的'], ['通知', '蛋糕']], ['请看', '此次的', '通知']],
    ['rv_s98a_say', [['另外', '下雨'], ['打印', '睡觉'], ['一份', '一毛']], ['另外', '打印', '一份']],
    ['rv_s98a_say', [['完成', '睡完'], ['这一项', '这一毛'], ['任务', '蛋糕']], ['完成', '这一项', '任务']],
  ],
  [
    ['rv_s98b_say', [['请检查', '请吃掉'], ['现有的', '梦里的'], ['地图', '饺子']], ['请检查', '现有的', '地图']],
    ['rv_s98b_say', [['问他', '咬他'], ['能否', '尝尝'], ['过河', '睡觉']], ['问他', '能否', '过河']],
    ['rv_s98b_say', [['这个', '这只'], ['办法', '饺子'], ['有效', '有毛']], ['这个', '办法', '有效']],
  ],
  [
    ['rv_s98c_say', [['请你', '请狗'], ['详细', '很甜'], ['说说', '洗洗']], ['请你', '详细', '说说']],
    ['rv_s98c_say', [['上班时', '睡觉时'], ['顺便', '很圆'], ['送信', '吃信']], ['上班时', '顺便', '送信']],
    ['rv_s98c_say', [['地图放在这里', '地图放在锅里'], ['便于', '害怕'], ['大家看', '大家睡']], ['地图放在这里', '便于', '大家看']],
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

/** Listening match tests: what is heard corresponds to the exact matching picture out of four. */
const MEANT: [string, string, [string, string][]][] = [
  ['rv_s98a_signs', 'rv_s98a_hear1', [['此外，交通也很方便', 'place'], ['此事很重要', 'urgent'], ['另外还买了一条裤子', 'clothes'], ['期待此次旅行', 'trip']]],
  ['rv_s98a_read', 'rv_s98a_hear2', [['完成了一项重要任务', 'task'], ['另找时间谈', 'time'], ['一份牛肉面', 'noodle']]],
  ['rv_s98b_signs', 'rv_s98b_hear1', [['学好中文的关键', 'key'], ['成功的可能性很大', 'chance'], ['利用现有资源', 'stock'], ['比我想的复杂', 'tangle']]],
  ['rv_s98b_read', 'rv_s98b_hear2', [['能否来开会', 'meeting'], ['最有效的解决办法', 'cure'], ['能够通过这次考试', 'exam']]],
  ['rv_s98c_signs', 'rv_s98c_hear1', [['便于大家使用', 'shelf'], ['中文方面进步很快', 'steps'], ['详细说明了比赛规则', 'rules']]],
  ['rv_s98c_read', 'rv_s98c_hear2', [['顺便买瓶牛奶', 'milk'], ['去上海出差', 'city'], ['专门买了一束花', 'flowers']]],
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

for (const [from, step] of [['rv_s98a_signs', 'rv_s98a_hear1'], ['rv_s98a_read', 'rv_s98a_hear2'], ['rv_s98a_ink2', 'rv_s98a_drill'], ['rv_s98a_ink2', 'rv_s98a_pig'], ['rv_s98b_signs', 'rv_s98b_hear1'], ['rv_s98b_read', 'rv_s98b_hear2'], ['rv_s98b_log', 'rv_s98b_route'], ['rv_s98b_path', 'rv_s98b_pig'], ['rv_s98c_signs', 'rv_s98c_hear1'], ['rv_s98c_read', 'rv_s98c_hear2'], ['rv_s98c_ink2', 'rv_s98c_board'], ['rv_s98c_pair', 'rv_s98c_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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
  await p.until(last, 130);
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
  ['rv_s98a_intro', [...FIELD]], ['rv_s98a_end', [...FIELD]],
  ['rv_s98b_intro', [...FIELD]], ['rv_s98b_end', [...FIELD]],
  ['rv_s98c_intro', [...FIELD]], ['rv_s98c_end', [...FIELD]],
]);
