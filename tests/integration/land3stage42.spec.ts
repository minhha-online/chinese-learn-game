// Stage 42, The other winner (design/stage-42-plan.md), played in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(240_000);
const WIN = '得:hsk3_0083';
const A = ['体育', '体育馆', '球场', '运动会', '运动员', '羽毛球', '网球'], B = ['比赛', '参加', '得分', WIN, '成绩', '锻炼', '练'], C = ['练习', '坚持', '努力', '提高', '水平', '得到'];
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 42', first: 'l3s42a_intro', last: 'l3s42a_end', words: A,
    steps: ['l3s42a_teach1', 'l3s42a_read', 'l3s42a_hear1', 'l3s42a_ink1', 'l3s42a_teach2', 'l3s42a_signs', 'l3s42a_hear2', 'l3s42a_say', 'l3s42a_ink2', 'l3s42a_court', 'l3s42a_pig'],
    serve: [], lies: ['l3s42a_hear1', 'l3s42a_hear2', 'l3s42a_court', 'l3s42a_pig'], tap: ['l3s42a_read', 'l3s42a_hear1', 'l3s42a_signs', 'l3s42a_hear2', 'l3s42a_say', 'l3s42a_court', 'l3s42a_pig'], wrong: 18,
  },
  {
    n: 'the second chapter of Stage 42', first: 'l3s42b_intro', last: 'l3s42b_end', words: B,
    steps: ['l3s42b_teach1', 'l3s42b_read', 'l3s42b_hear1', 'l3s42b_ink1', 'l3s42b_teach2', 'l3s42b_signs', 'l3s42b_hear2', 'l3s42b_say', 'l3s42b_ink2', 'l3s42b_rally', 'l3s42b_pig'],
    serve: [], lies: ['l3s42b_hear1', 'l3s42b_hear2', 'l3s42b_pig'], tap: ['l3s42b_read', 'l3s42b_hear1', 'l3s42b_signs', 'l3s42b_hear2', 'l3s42b_say', 'l3s42b_rally', 'l3s42b_pig'], wrong: 18,
  },
  {
    n: 'the third chapter of Stage 42', first: 'l3s42c_intro', last: 'l3s42c_end', words: C,
    steps: ['l3s42c_teach1', 'l3s42c_signs', 'l3s42c_hear1', 'l3s42c_ink1', 'l3s42c_teach2', 'l3s42c_read', 'l3s42c_hear2', 'l3s42c_say', 'l3s42c_ink2', 'l3s42c_lens', 'l3s42c_pig', 'l3s42c_film'],
    serve: [], lies: ['l3s42c_hear1', 'l3s42c_hear2', 'l3s42c_lens', 'l3s42c_pig'], tap: ['l3s42c_signs', 'l3s42c_hear1', 'l3s42c_read', 'l3s42c_hear2', 'l3s42c_say', 'l3s42c_lens', 'l3s42c_pig'], wrong: 18,
  },
];
CHAPTERS.forEach(checkChapter);

/** Stage 41 is not there yet: the first chapter opens by itself until it is linked. */
const CHAPTER_IDS = [
  ['l3s42a_intro', 'l3s42a_intro', 'l3s42a_end', ['hsk3_0355', 'hsk3_0356', 'hsk3_0308', 'hsk3_0456', 'hsk3_0457', 'hsk3_0455', 'hsk3_0370']],
  ['l3s42a_end', 'l3s42b_intro', 'l3s42b_end', ['hsk3_0036', 'hsk3_0046', 'hsk3_0085', 'hsk3_0083', 'hsk3_0058', 'hsk3_0108', 'hsk3_0245']],
  ['l3s42b_end', 'l3s42c_intro', 'l3s42c_end', ['hsk3_0249', 'hsk3_0192', 'hsk3_0284', 'hsk3_0352', 'hsk3_0342', 'hsk3_0084']],
] as const;

for (const [prev, start, end, ids] of CHAPTER_IDS) test(`${prev} leads on to ${start} -> ${end}, every word gets reading, listening and writing turns${end === 'l3s42c_end' ? ', and it replays' : ''}`, async ({ page }) => {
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
  // 得 as dé is won; the 得 of HSK 2, de, and the one that is said děi are other words and stay as they were.
  for (const id of ['hsk2_0032', 'hsk3_0087']) expect(s.words[id] ?? null, id).toBeNull();
  if (end === 'l3s42c_end') {
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('l3s42a_intro');
  }
  expect(p.errors).toEqual([]);
});

for (const [step, who] of [['l3s42a_end', ['runner', 'an']], ['l3s42b_end', ['runner', 'an']], ['l3s42c_end', ['runner', 'an']]] as const) test(`after a reload at ${step}, the checkpoint is still there`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (let i = 0; i < 2; i++) {
    await p.wait(50); const s = await p.state(), place = s.place as unknown as Record<string, unknown>;
    expect(s.quest).toBe(step); for (const k of who) expect(place[k], k).not.toBeNull();
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  }
  expect(p.errors).toEqual([]);
});

test('the rally: a point is not the first prize, practice counts for neither, and a wrong word leaves the scene as it was', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'l3s42b_rally' }), said = new Set<string>();
  for (const [n, [start, want, signs]] of ([['□得分了', '左边', ['右边', '他们']], ['右边□了', '得分', ['得第一', '参加']], ['右边□了', '得第一', ['得分', '参加']], ['他在□', '练球', ['得分', '比赛']]] as const).entries()) {
    const frame = (): Promise<string> => page.locator('#say .line').first().evaluate(e => [...e.querySelectorAll('svg.hz')].map(x => x.getAttribute('aria-label')).join(''));
    await p.wait(20); const before = await frame(); expect(before).toBe(start.replace('□', ''));
    for (const id of signs) {
      await pick(p, id); await p.wait(20); const text = await page.locator('#msg').innerHTML(); expect(text.length).toBeGreaterThan(40); said.add(text);
      await p.wait(200); expect(await frame()).toBe(before); expect((await p.state()).targets.map(t => t.id).sort()).toEqual([...signs, want].sort());
    }
    expect((await p.state()).targets.find(t => t.right)!.id).toBe(want); await pick(p, want); await p.wait(20); if (n < 3) await p.wait(220);
  }
  expect(said.size).toBe(8); expect((await p.state()).solved).toBe(true); expect(p.errors).toEqual([]);
});

/** Steps for the ear with a story of their own: every athlete to the right place, and the finish camera from the winner to the last runner. */
const ROUTES: [string, string, [string, string][], string][] = [
  ['l3s42a_ink2', 'l3s42a_court', [['我想打羽毛球', 'bad'], ['我想打网球', 'ten'], ['运动员在体育馆', 'hall'], ['我去跑步', 'run']], 'ten'],
  ['l3s42c_ink2', 'l3s42c_lens', [['请看第一名', 'first'], ['请看他们', 'pair'], ['请看本子', 'page'], ['请看后面', 'last']], 'last'],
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
const READ: [string, string[]][] = [['l3s42a_read', ['lesson', 'hall', 'court', 'meet']], ['l3s42b_read', ['join', 'match', 'point', 'first']], ['l3s42c_read', ['keep', 'up', 'high', 'help']]];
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
    ['l3s42a_say', [['请问，', '谢谢，'], ['饭店', '球场'], ['在哪儿', '在这儿']], ['请问，', '球场', '在哪儿']],
    ['l3s42a_say', [['我们', '你们'], ['吃', '打'], ['羽毛球吧', '网球吧']], ['我们', '打', '羽毛球吧']],
    ['l3s42a_say', [['明天', '今天'], ['有', '没有'], ['体育课', '汉语课']], ['今天', '有', '体育课']],
  ],
  [
    ['l3s42b_say', [['我', '猫'], ['不想', '想'], ['参加', '睡觉']], ['我', '想', '参加']],
    ['l3s42b_say', [['谁', '她'], ['得了', '买了'], ['第一名', '第二名']], ['她', '得了', '第一名']],
    ['l3s42b_say', [['我想', '你别'], ['再吃', '再练'], ['十次', '一次']], ['我想', '再练', '一次']],
  ],
  [
    ['l3s42c_say', [['他们', '我们'], ['一起', '不想'], ['练习', '睡觉']], ['我们', '一起', '练习']],
    ['l3s42c_say', [['猫的', '我的'], ['成绩', '手机'], ['提高了', '不见了']], ['我的', '成绩', '提高了']],
    ['l3s42c_say', [['我', '谁'], ['忘了', '得到了'], ['水果', '帮助']], ['我', '得到了', '帮助']],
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
  ['l3s42a_read', 'l3s42a_hear1', [['运动会开始了', 'meet'], ['今天有体育课', 'lesson'], ['体育馆开门了', 'hall'], ['球场在哪儿', 'court']]],
  ['l3s42a_signs', 'l3s42a_hear2', [['我们打羽毛球吧', 'badm'], ['她是运动员', 'athlete'], ['他会打网球', 'tennis']]],
  ['l3s42b_read', 'l3s42b_hear1', [['他得分了', 'point'], ['比赛开始了', 'match'], ['她得了第一名', 'first'], ['我想参加', 'join']]],
  ['l3s42b_signs', 'l3s42b_hear2', [['你的成绩很好', 'result'], ['我每天锻炼', 'train'], ['我想再练一次', 'again']]],
  ['l3s42c_signs', 'l3s42c_hear1', [['他每天坚持跑步', 'keep'], ['我们一起练习', 'pair'], ['她很努力', 'effort']]],
  ['l3s42c_read', 'l3s42c_hear2', [['我得到了帮助', 'help'], ['我的成绩提高了', 'up'], ['她的水平很高', 'high']]],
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

for (const [from, step] of [['l3s42a_read', 'l3s42a_hear1'], ['l3s42a_signs', 'l3s42a_hear2'], ['l3s42a_ink2', 'l3s42a_court'], ['l3s42a_ink2', 'l3s42a_pig'], ['l3s42b_read', 'l3s42b_hear1'], ['l3s42b_signs', 'l3s42b_hear2'], ['l3s42b_ink2', 'l3s42b_pig'], ['l3s42c_signs', 'l3s42c_hear1'], ['l3s42c_read', 'l3s42c_hear2'], ['l3s42c_ink2', 'l3s42c_lens'], ['l3s42c_ink2', 'l3s42c_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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
  ['l3s42a_intro', ['runner', 'an']], ['l3s42a_end', ['runner', 'an']],
  ['l3s42b_intro', ['runner', 'an']], ['l3s42b_end', ['runner', 'an']],
  ['l3s42c_intro', ['runner', 'an']], ['l3s42c_film', ['runner', 'an']], ['l3s42c_end', ['runner', 'an']],
]);
