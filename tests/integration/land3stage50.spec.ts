// Stage 50, A class of twenty-one (design/stage-50-plan.md), played in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(240_000);
const A = ['数学', '复习', '回答', '认真', '聪明', '难', '容易'], B = ['简单', '更', '比较', '挺', '一般', '大概', '几乎'], C = ['以上', '以下', '以外', '除了', '比如', '用'];
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 50', first: 'l3s50a_intro', last: 'l3s50a_end', words: A,
    steps: ['l3s50a_teach1', 'l3s50a_read', 'l3s50a_hear1', 'l3s50a_ink1', 'l3s50a_teach2', 'l3s50a_signs', 'l3s50a_hear2', 'l3s50a_say', 'l3s50a_ink2', 'l3s50a_count', 'l3s50a_pig'],
    serve: [], lies: ['l3s50a_hear1', 'l3s50a_hear2', 'l3s50a_pig'], tap: ['l3s50a_read', 'l3s50a_hear1', 'l3s50a_signs', 'l3s50a_hear2', 'l3s50a_say', 'l3s50a_count', 'l3s50a_pig'], wrong: 18,
  },
  {
    n: 'the second chapter of Stage 50', first: 'l3s50b_intro', last: 'l3s50b_end', words: B,
    steps: ['l3s50b_teach1', 'l3s50b_read', 'l3s50b_hear1', 'l3s50b_ink1', 'l3s50b_teach2', 'l3s50b_signs', 'l3s50b_hear2', 'l3s50b_say', 'l3s50b_ink2', 'l3s50b_rows', 'l3s50b_pig'],
    serve: [], lies: ['l3s50b_hear1', 'l3s50b_hear2', 'l3s50b_pig'], tap: ['l3s50b_read', 'l3s50b_hear1', 'l3s50b_signs', 'l3s50b_hear2', 'l3s50b_say', 'l3s50b_rows', 'l3s50b_pig'], wrong: 18,
  },
  {
    n: 'the third chapter of Stage 50', first: 'l3s50c_intro', last: 'l3s50c_end', words: C,
    steps: ['l3s50c_teach1', 'l3s50c_signs', 'l3s50c_hear1', 'l3s50c_ink1', 'l3s50c_teach2', 'l3s50c_read', 'l3s50c_hear2', 'l3s50c_say', 'l3s50c_ink2', 'l3s50c_gate', 'l3s50c_seats', 'l3s50c_pig', 'l3s50c_film'],
    serve: [], lies: ['l3s50c_hear1', 'l3s50c_hear2', 'l3s50c_seats', 'l3s50c_pig'], tap: ['l3s50c_signs', 'l3s50c_hear1', 'l3s50c_read', 'l3s50c_hear2', 'l3s50c_say', 'l3s50c_gate', 'l3s50c_seats', 'l3s50c_pig'], wrong: 18,
  },
];
CHAPTERS.forEach(checkChapter);

/** Stage 49 is not there yet: the first chapter opens by itself until it is linked. */
const CHAPTER_IDS = [
  ['l3s50a_intro', 'l3s50a_intro', 'l3s50a_end', ['hsk3_0344', 'hsk3_0134', 'hsk3_0180', 'hsk3_0314', 'hsk3_0070', 'hsk3_0273', 'hsk3_0316']],
  ['l3s50a_end', 'l3s50b_intro', 'l3s50b_end', ['hsk3_0193', 'hsk3_0145', 'hsk3_0028', 'hsk3_0353', 'hsk3_0420', 'hsk3_0071', 'hsk3_0211']],
  ['l3s50b_end', 'l3s50c_intro', 'l3s50c_end', ['hsk3_0433', 'hsk3_0436', 'hsk3_0434', 'hsk3_0064', 'hsk3_0035', 'hsk3_0439']],
] as const;

for (const [prev, start, end, ids] of CHAPTER_IDS) test(`${prev} leads on to ${start} -> ${end}, every word gets reading, listening and writing turns${end === 'l3s50c_end' ? ', and it replays' : ''}`, async ({ page }) => {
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
  if (end === 'l3s50c_end') {
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('l3s50a_intro');
  }
  expect(p.errors).toEqual([]);
});

for (const [step, who] of [['l3s50a_end', ['lin', 'principal']], ['l3s50b_end', ['lin', 'principal']], ['l3s50c_end', ['lin', 'principal']]] as const) test(`after a reload at ${step}, the checkpoint is still there`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (let i = 0; i < 2; i++) {
    await p.wait(50); const s = await p.state(), place = s.place as unknown as Record<string, unknown>;
    expect(s.quest).toBe(step); for (const k of who) expect(place[k], k).not.toBeNull();
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  }
  expect(p.errors).toEqual([]);
});

test('the two slips: one name twice is a clash only at the same hour, and a wrong word leaves the scene as it was', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'l3s50b_clash' }), said = new Set<string>();
  for (const [n, [start, want, signs]] of ([['这里□', '有难题', ['没有名单', '没有难题']], ['这里□', '没有难题', ['有难题', '没有名单']], ['这里□', '没有难题', ['有难题', '没有办法']], ['我们得想个□', '办法', ['会议', '名单']]] as const).entries()) {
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

/** A step for the ear with a story of its own: who is not among the pupils, and last of all the name. */
const ROUTES: [string, string, [string, string][], string][] = [
  ['l3s50c_gate', 'l3s50c_seats', [['除了学生，还有老师', 'teach'], ['除了老师，还有校长', 'head'], ['比如照相的人', 'cam'], ['请用铅笔写名字', 'card']], 'cam'],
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
  ['l3s50a_count', [['二十个人', [], ['十个人', '二十张桌子']], ['二十张桌子', [], ['二十个人', '十张桌子']], ['二十一个名字', [], ['二十个名字', '十一个名字']], ['难', [], ['容易', '聪明']]]],
  ['l3s50b_rows', [['都', [], ['几乎都', '都没']], ['几乎都', [], ['都', '都没']], ['大概十个人', ['大概十二个人'], ['十一个人']], ['更', [], ['不', '几乎']]]],
  // Both gates count the ten-year-old: 以上 and 以下 include the number itself.
  ['l3s50c_gate', [['可以', [], ['不可以', '大概可以']], ['不可以', [], ['可以', '几乎可以']], ['可以', [], ['不可以', '大概可以']], ['不可以', [], ['可以', '几乎可以']]]],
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
const READ: [string, string[]][] = [['l3s50a_read', ['review', 'earnest', 'math', 'answer']], ['l3s50b_read', ['near', 'book', 'colder', 'simple']], ['l3s50c_read', ['such', 'out', 'except', 'pencil']]];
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
    ['l3s50a_say', [['请', '别'], ['看', '回答'], ['手机', '问题']], ['请', '回答', '问题']],
    ['l3s50a_say', [['我们', '他们'], ['不喜欢', '复习'], ['汉语', '数学']], ['我们', '复习', '数学']],
    ['l3s50a_say', [['第二题', '第一题'], ['不', '很'], ['容易', '难']], ['第一题', '很', '难']],
  ],
  [
    ['l3s50b_say', [['小猫', '问题'], ['很', '不'], ['大', '简单']], ['问题', '很', '简单']],
    ['l3s50b_say', [['没有', '大概有'], ['一个', '十个'], ['人', '苹果']], ['大概有', '十个', '人']],
    ['l3s50b_say', [['今天', '昨天'], ['不', '更'], ['冷', '热']], ['今天', '更', '冷']],
  ],
  [
    ['l3s50c_say', [['十岁', '一岁'], ['以下', '以上'], ['不能参加', '可以参加']], ['十岁', '以上', '可以参加']],
    ['l3s50c_say', [['别', '请'], ['吃', '用'], ['铅笔', '手机']], ['请', '用', '铅笔']],
    ['l3s50c_say', [['比如', '除了'], ['小猫', '我'], ['还有谁', '还有水']], ['除了', '我', '还有谁']],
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
  ['l3s50a_read', 'l3s50a_hear1', [['请回答', 'answer'], ['我在复习', 'review'], ['她学习很认真', 'earnest'], ['我喜欢数学', 'math']]],
  ['l3s50a_signs', 'l3s50a_hear2', [['第一题很难', 'hard'], ['他很聪明', 'smart'], ['这个很容易', 'easy']]],
  ['l3s50b_read', 'l3s50b_hear1', [['今天更冷', 'colder'], ['问题很简单', 'simple'], ['这条路比较近', 'near'], ['这本书挺好', 'book']]],
  ['l3s50b_signs', 'l3s50b_hear2', [['大概有十个人', 'about'], ['我几乎每天都来', 'almost'], ['我一般七点起床', 'usual']]],
  ['l3s50c_signs', 'l3s50c_hear1', [['十岁以上可以参加', 'up'], ['学校以外还有什么地方', 'out'], ['十岁以下可以参加', 'down']]],
  ['l3s50c_read', 'l3s50c_hear2', [['请用铅笔', 'pencil'], ['除了我还有谁', 'except'], ['比如这张照片', 'such']]],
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

for (const [from, step] of [['l3s50a_read', 'l3s50a_hear1'], ['l3s50a_signs', 'l3s50a_hear2'], ['l3s50a_ink2', 'l3s50a_pig'], ['l3s50b_read', 'l3s50b_hear1'], ['l3s50b_signs', 'l3s50b_hear2'], ['l3s50b_ink2', 'l3s50b_pig'], ['l3s50c_signs', 'l3s50c_hear1'], ['l3s50c_read', 'l3s50c_hear2'], ['l3s50c_gate', 'l3s50c_seats'], ['l3s50c_ink2', 'l3s50c_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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
  ['l3s50a_intro', ['lin', 'principal']], ['l3s50a_end', ['lin', 'principal']],
  ['l3s50b_intro', ['lin', 'principal']], ['l3s50b_end', ['lin', 'principal']],
  ['l3s50c_intro', ['lin', 'principal']], ['l3s50c_film', ['lin', 'principal']], ['l3s50c_end', ['lin', 'principal']],
]);
