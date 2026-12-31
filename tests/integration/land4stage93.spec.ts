// Stage 93, The day between two dates (design/stage-93-plan.md), played in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(240_000);
const A = ['日期', '月份', '年底', '末', '日子', '日记', '童年'], B = ['回忆', '世纪', '自', '当时', '前后', '之前', '之后'], C = ['之间', '之中', '内', '以内', '已', '期'];
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 93', first: 'rv_s93a_intro', last: 'rv_s93a_end', words: A,
    steps: ['rv_s93a_teach1', 'rv_s93a_signs', 'rv_s93a_hear1', 'rv_s93a_ink1', 'rv_s93a_teach2', 'rv_s93a_read', 'rv_s93a_hear2', 'rv_s93a_say', 'rv_s93a_ink2', 'rv_s93a_drill', 'rv_s93a_pig'],
    serve: [], lies: ['rv_s93a_hear1', 'rv_s93a_hear2', 'rv_s93a_drill', 'rv_s93a_pig'], tap: ['rv_s93a_signs', 'rv_s93a_hear1', 'rv_s93a_read', 'rv_s93a_hear2', 'rv_s93a_say', 'rv_s93a_drill', 'rv_s93a_pig'], wrong: 18,
  },
  {
    n: 'the second chapter of Stage 93', first: 'rv_s93b_intro', last: 'rv_s93b_end', words: B,
    steps: ['rv_s93b_teach1', 'rv_s93b_signs', 'rv_s93b_hear1', 'rv_s93b_ink1', 'rv_s93b_teach2', 'rv_s93b_read', 'rv_s93b_hear2', 'rv_s93b_say', 'rv_s93b_ink2', 'rv_s93b_log', 'rv_s93b_route', 'rv_s93b_path', 'rv_s93b_pig'],
    serve: [], lies: ['rv_s93b_hear1', 'rv_s93b_hear2', 'rv_s93b_route', 'rv_s93b_pig'], tap: ['rv_s93b_signs', 'rv_s93b_hear1', 'rv_s93b_read', 'rv_s93b_hear2', 'rv_s93b_say', 'rv_s93b_log', 'rv_s93b_route', 'rv_s93b_path', 'rv_s93b_pig'], wrong: 18,
  },
  {
    n: 'the third chapter of Stage 93', first: 'rv_s93c_intro', last: 'rv_s93c_end', words: C,
    steps: ['rv_s93c_teach1', 'rv_s93c_signs', 'rv_s93c_hear1', 'rv_s93c_ink1', 'rv_s93c_teach2', 'rv_s93c_read', 'rv_s93c_hear2', 'rv_s93c_say', 'rv_s93c_ink2', 'rv_s93c_board', 'rv_s93c_holes', 'rv_s93c_pair', 'rv_s93c_pig', 'rv_s93c_film'],
    serve: [], lies: ['rv_s93c_hear1', 'rv_s93c_hear2', 'rv_s93c_board', 'rv_s93c_pig'], tap: ['rv_s93c_signs', 'rv_s93c_hear1', 'rv_s93c_read', 'rv_s93c_hear2', 'rv_s93c_say', 'rv_s93c_board', 'rv_s93c_holes', 'rv_s93c_pair', 'rv_s93c_pig'], wrong: 18,
  },
];
CHAPTERS.forEach(checkChapter);

/** Stage 92 is not linked yet: the first chapter opens by itself until it is. */
const CHAPTER_IDS = [
  ['rv_s93a_intro', 'rv_s93a_intro', 'rv_s93a_end', ['hsk4_0618', 'hsk4_0902', 'hsk4_0533', 'hsk4_0511', 'hsk4_0619', 'hsk4_0617', 'hsk4_0736']],
  ['rv_s93a_end', 'rv_s93b_intro', 'rv_s93b_end', ['hsk4_0304', 'hsk4_0658', 'hsk4_0975', 'hsk4_0125', 'hsk4_0566', 'hsk4_0948', 'hsk4_0943']],
  ['rv_s93b_end', 'rv_s93c_intro', 'rv_s93c_end', ['hsk4_0944', 'hsk4_0953', 'hsk4_0526', 'hsk4_0865', 'hsk4_0862', 'hsk4_0563']],
] as const;

for (const [prev, start, end, ids] of CHAPTER_IDS) test(`${prev} leads on to ${start} -> ${end}, every word gets reading, listening and writing turns${end === 'rv_s93c_end' ? ', and it replays' : ''}`, async ({ page }) => {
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
  if (end === 'rv_s93c_end') {
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('rv_s93a_intro');
  }
  expect(p.errors).toEqual([]);
});

for (const [step, who] of [['rv_s93a_end', ['diarist']], ['rv_s93b_end', ['diarist']], ['rv_s93c_end', ['diarist']]] as const) test(`after a reload at ${step}, the checkpoint is still there`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (let i = 0; i < 2; i++) {
    await p.wait(50); const s = await p.state(), place = s.place as unknown as Record<string, unknown>;
    expect(s.quest).toBe(step); for (const k of who) expect(place[k], k).not.toBeNull();
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  }
  expect(p.errors).toEqual([]);
});

/** Each line names one of four: which page of the year, which part of the story of the station, and which piece of time. */
const ROUTES: [string, string, [string, string][], string][] = [
  ['rv_s93a_ink2', 'rv_s93a_drill', [['月份是七月', 'summer'], ['那一天是年底', 'winter'], ['日期是三月五号', 'spring'], ['十月末', 'autumn']], 'spring'],
  ['rv_s93b_log', 'rv_s93b_route', [['开门之前', 'walk'], ['开门之后', 'train'], ['这里还没有车站', 'noline'], ['前后都是树', 'trees']], 'train'],
  ['rv_s93c_ink2', 'rv_s93c_board', [['两个日期之间到的', 'between'], ['日记之中', 'among'], ['三天以内就到了', 'within'], ['日子已过了', 'late']], 'late'],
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

/** A step that asks for no word: only one board is true, a wrong one says why, and nothing is counted. The last day is counted over the end of a year. */
const TRUE: [string, string, string, string[], string, string][] = [
  ['rv_s93b_route', 'rv_s93b_path', 'old', ['late', 'blank', 'old'], '这一页是当时写的', 'rv_s93b_pig'],
  ['rv_s93c_holes', 'rv_s93c_pair', 'last', ['first', 'last', 'over'], '最后一天是一月二号', 'rv_s93c_pig'],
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

/** Steps that finish a sentence: the pages with holes, and the last sheet. */
const CHOSEN: [string, [string, string[], string[]][]][] = [
  ['rv_s93b_log', [['自', [], ['内', '期']], ['当时', [], ['世纪', '日期']], ['世纪', [], ['回忆', '日记']]]],
  ['rv_s93c_holes', [['内', [], ['期', '已']], ['已', [], ['以', '内']], ['期', [], ['间', '内']], ['之间', [], ['以内', '之后']]]],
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
const READ: [string, string[]][] = [['rv_s93a_read', ['child', 'holiday', 'nightly']], ['rv_s93b_read', ['around', 'wash', 'tea']], ['rv_s93c_read', ['book', 'ten', 'course']]];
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
    ['rv_s93a_say', [['写下', '吃掉'], ['今天的', '老虎的'], ['日期', '帽子']], ['写下', '今天的', '日期']],
    ['rv_s93a_say', [['请打开', '请吃掉'], ['年底的', '河里的'], ['日记', '饺子']], ['请打开', '年底的', '日记']],
    ['rv_s93a_say', [['请你', '请狗'], ['说说', '洗洗'], ['童年的日子', '明天的天气']], ['请你', '说说', '童年的日子']],
  ],
  [
    ['rv_s93b_say', [['请你', '请鱼'], ['回忆', '洗掉'], ['当时的事', '明天的菜']], ['请你', '回忆', '当时的事']],
    ['rv_s93b_say', [['先看', '先吃'], ['搬家', '睡觉'], ['之前的日记', '之前的西瓜']], ['先看', '搬家', '之前的日记']],
    ['rv_s93b_say', [['再看', '再扔'], ['车站开门', '老虎开门'], ['之后的信', '之后的帽子']], ['再看', '车站开门', '之后的信']],
  ],
  [
    ['rv_s93c_say', [['请把', '请让'], ['信放在', '鱼放在'], ['两个日期之间', '两只老虎之间']], ['请把', '信放在', '两个日期之间']],
    ['rv_s93c_say', [['请在', '请别在'], ['三天以内', '三年以后'], ['回信', '睡觉']], ['请在', '三天以内', '回信']],
    ['rv_s93c_say', [['这封信', '这个碗'], ['已', '不'], ['送到', '睡着']], ['这封信', '已', '送到']],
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
  ['rv_s93a_signs', 'rv_s93a_hear1', [['出发日期', 'ticket'], ['哪个月份', 'favourite'], ['年底去旅游', 'yearend'], ['这个月末', 'monthend']]],
  ['rv_s93a_read', 'rv_s93a_hear2', [['睡前写日记', 'nightly'], ['春节的日子', 'holiday'], ['快乐的童年', 'child']]],
  ['rv_s93b_signs', 'rv_s93b_hear1', [['美好的回忆', 'memory'], ['自那以后', 'since'], ['二十一世纪', 'century'], ['当时太忙了', 'then']]],
  ['rv_s93b_read', 'rv_s93b_hear2', [['下课之后', 'tea'], ['前后都有树', 'around'], ['吃饭之前', 'wash']]],
  ['rv_s93c_signs', 'rv_s93c_hear1', [['朋友之间', 'friends'], ['人群之中', 'crowd'], ['三天内回复', 'threedays']]],
  ['rv_s93c_read', 'rv_s93c_hear2', [['这一期中文课', 'course'], ['三天以内把这本书', 'book'], ['已过十点', 'ten']]],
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

for (const [from, step] of [['rv_s93a_signs', 'rv_s93a_hear1'], ['rv_s93a_read', 'rv_s93a_hear2'], ['rv_s93a_ink2', 'rv_s93a_drill'], ['rv_s93a_ink2', 'rv_s93a_pig'], ['rv_s93b_signs', 'rv_s93b_hear1'], ['rv_s93b_read', 'rv_s93b_hear2'], ['rv_s93b_log', 'rv_s93b_route'], ['rv_s93b_path', 'rv_s93b_pig'], ['rv_s93c_signs', 'rv_s93c_hear1'], ['rv_s93c_read', 'rv_s93c_hear2'], ['rv_s93c_ink2', 'rv_s93c_board'], ['rv_s93c_pair', 'rv_s93c_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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
  ['rv_s93a_intro', ['diarist']], ['rv_s93a_end', ['diarist']],
  ['rv_s93b_intro', ['diarist']], ['rv_s93b_end', ['diarist']],
  ['rv_s93c_intro', ['diarist']], ['rv_s93c_film', ['diarist']], ['rv_s93c_end', ['diarist']],
]);
