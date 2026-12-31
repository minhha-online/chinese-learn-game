// Stage 58, The circular detour (design/stage-58-plan.md), played in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(240_000);
const A = ['道路', '公路', '高速', '交通', '堵车', '十字路口', '交警'], B = ['电动车', '车速', '速度', '前方', '停', '停车', '停车场'], C = ['车位', '加油', '加油站', '桥', '路过', '转'];
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 58', first: 'rv_s58a_intro', last: 'rv_s58a_end', words: A,
    steps: ['rv_s58a_teach1', 'rv_s58a_signs', 'rv_s58a_hear1', 'rv_s58a_ink1', 'rv_s58a_teach2', 'rv_s58a_read', 'rv_s58a_hear2', 'rv_s58a_say', 'rv_s58a_ink2', 'rv_s58a_route', 'rv_s58a_pig'],
    serve: [], lies: ['rv_s58a_hear1', 'rv_s58a_hear2', 'rv_s58a_route', 'rv_s58a_pig'], tap: ['rv_s58a_signs', 'rv_s58a_hear1', 'rv_s58a_read', 'rv_s58a_hear2', 'rv_s58a_say', 'rv_s58a_route', 'rv_s58a_pig'], wrong: 18,
  },
  {
    n: 'the second chapter of Stage 58', first: 'rv_s58b_intro', last: 'rv_s58b_end', words: B,
    steps: ['rv_s58b_teach1', 'rv_s58b_signs', 'rv_s58b_hear1', 'rv_s58b_ink1', 'rv_s58b_teach2', 'rv_s58b_read', 'rv_s58b_hear2', 'rv_s58b_say', 'rv_s58b_ink2', 'rv_s58b_park', 'rv_s58b_pig'],
    serve: [], lies: ['rv_s58b_hear1', 'rv_s58b_hear2', 'rv_s58b_pig'], tap: ['rv_s58b_signs', 'rv_s58b_hear1', 'rv_s58b_read', 'rv_s58b_hear2', 'rv_s58b_say', 'rv_s58b_park', 'rv_s58b_pig'], wrong: 18,
  },
  {
    n: 'the third chapter of Stage 58', first: 'rv_s58c_intro', last: 'rv_s58c_end', words: C,
    steps: ['rv_s58c_teach1', 'rv_s58c_signs', 'rv_s58c_hear1', 'rv_s58c_ink1', 'rv_s58c_teach2', 'rv_s58c_read', 'rv_s58c_hear2', 'rv_s58c_say', 'rv_s58c_ink2', 'rv_s58c_lap', 'rv_s58c_pig', 'rv_s58c_film'],
    serve: [], lies: ['rv_s58c_hear1', 'rv_s58c_hear2', 'rv_s58c_lap', 'rv_s58c_pig'], tap: ['rv_s58c_signs', 'rv_s58c_hear1', 'rv_s58c_read', 'rv_s58c_hear2', 'rv_s58c_say', 'rv_s58c_lap', 'rv_s58c_pig'], wrong: 18,
  },
];
CHAPTERS.forEach(checkChapter);

/** Stage 57 is not linked yet: the first chapter opens by itself until it is. */
const CHAPTER_IDS = [
  ['rv_s58a_intro', 'rv_s58a_intro', 'rv_s58a_end', ['hsk4_0132', 'hsk4_0255', 'hsk4_0237', 'hsk4_0351', 'hsk4_0168', 'hsk4_0673', 'hsk4_0345']],
  ['rv_s58a_end', 'rv_s58b_intro', 'rv_s58b_end', ['hsk4_0150', 'hsk4_0082', 'hsk4_0704', 'hsk4_0564', 'hsk4_0742', 'hsk4_0743', 'hsk4_0744']],
  ['rv_s58b_end', 'rv_s58c_intro', 'rv_s58c_end', ['hsk4_0083', 'hsk4_0362', 'hsk4_0363', 'hsk4_0570', 'hsk4_0487', 'hsk4_0963']],
] as const;

for (const [prev, start, end, ids] of CHAPTER_IDS) test(`${prev} leads on to ${start} -> ${end}, every word gets reading, listening and writing turns${end === 'rv_s58c_end' ? ', and it replays' : ''}`, async ({ page }) => {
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
  if (end === 'rv_s58c_end') {
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('rv_s58a_intro');
  }
  expect(p.errors).toEqual([]);
});

for (const [step, who] of [['rv_s58a_end', ['granny', 'officer']], ['rv_s58b_end', ['granny', 'officer']], ['rv_s58c_end', ['granny', 'officer']]] as const) test(`after a reload at ${step}, the checkpoint is still there`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (let i = 0; i < 2; i++) {
    await p.wait(50); const s = await p.state(), place = s.place as unknown as Record<string, unknown>;
    expect(s.quest).toBe(step); for (const k of who) expect(place[k], k).not.toBeNull();
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  }
  expect(p.errors).toEqual([]);
});

/** The steps for the ear with a story of their own: which dial shows the time that is said, and which notice says what is announced. */
const ROUTES: [string, string, [string, string][], string][] = [
  // One wrong turn costs one more cup of tea. In the last lap 加油 comes twice: first for a bus, then for a runner.
  ['rv_s58a_ink2', 'rv_s58a_route', [['那边堵车了，别走那边', 'jam'], ['公路旁边有很多树', 'trees'], ['到了十字路口，先看红绿灯', 'cross'], ['从这里上高速，去机场', 'ramp']], 'cross'],
  ['rv_s58c_ink2', 'rv_s58c_lap', [['车没油了，得加油了', 'fuel'], ['快跑！大家都给你加油', 'cheer'], ['加油站旁边有一个车位', 'bay'], ['路过加油站，再向右转', 'right']], 'cheer'],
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
  // The paper scooter, from the road into its bay.
  ['rv_s58b_park', [['车速', [], ['停车场', '交警']], ['前方', [], ['昨天', '床上']], ['停车', [], ['看灯', '迟到']], ['停', [], ['吃', '写']]]],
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
const READ: [string, string[]][] = [['rv_s58a_read', ['cross', 'jam', 'police']], ['rv_s58b_read', ['lot', 'clear', 'kerb']], ['rv_s58c_read', ['bread', 'bridge', 'turn']]];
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
    ['rv_s58a_say', [['前面', '后面'], ['的公路', '的饭店'], ['堵车了', '开门了']], ['前面', '的公路', '堵车了']],
    ['rv_s58a_say', [['我们', '他们'], ['走', '错过'], ['高速公路', '飞机场']], ['我们', '走', '高速公路']],
    ['rv_s58a_say', [['交警', '医生'], ['在', '不在'], ['十字路口', '床上']], ['交警', '在', '十字路口']],
  ],
  [
    ['rv_s58b_say', [['车速', '衣服'], ['别太', '应该很'], ['快', '贵']], ['车速', '别太', '快']],
    ['rv_s58b_say', [['前方', '昨天'], ['有', '没有'], ['停车场', '飞机']], ['前方', '有', '停车场']],
    ['rv_s58b_say', [['电动车', '茶'], ['停在', '卖给'], ['这里', '医生']], ['电动车', '停在', '这里']],
  ],
  [
    ['rv_s58c_say', [['大巴', '医生'], ['要', '不用'], ['加油了', '洗澡了']], ['大巴', '要', '加油了']],
    ['rv_s58c_say', [['你', '车'], ['一定要', '不能'], ['加油', '哭']], ['你', '一定要', '加油']],
    ['rv_s58c_say', [['过了桥', '上了床'], ['向右', '向上'], ['转', '跳']], ['过了桥', '向右', '转']],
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
  ['rv_s58a_signs', 'rv_s58a_hear1', [['我们开车走高速公路去上海', 'fast'], ['晚上开车要注意道路安全', 'night'], ['早上上班时间交通很堵', 'rush'], ['这条新修的公路又宽又平', 'wide']]],
  ['rv_s58a_read', 'rv_s58a_hear2', [['早上上班路上堵车，我差点儿迟到了', 'jam'], ['路口有交警在指挥交通', 'police'], ['在前面的十字路口向右转', 'cross']]],
  ['rv_s58b_signs', 'rv_s58b_hear1', [['这辆车的速度很快', 'quick'], ['前方一公里就是地铁站', 'metro'], ['他每天骑电动车去上班', 'ebike'], ['这条路车速不能太快', 'limit']]],
  ['rv_s58b_read', 'rv_s58b_hear2', [['这条路边不能停车', 'kerb'], ['外面的雨终于停了', 'clear'], ['超市前面有一个停车场', 'lot']]],
  ['rv_s58c_signs', 'rv_s58c_hear1', [['快要考试了，你一定要加油', 'exam'], ['商场下面有很多车位', 'space'], ['车快没油了，我们去找加油站吧', 'pump']]],
  ['rv_s58c_read', 'rv_s58c_hear2', [['我们走过那座桥就到了', 'bridge'], ['走到路口向左转就到了', 'turn'], ['我回家的时候正好路过那家面包店', 'bread']]],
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

for (const [from, step] of [['rv_s58a_signs', 'rv_s58a_hear1'], ['rv_s58a_read', 'rv_s58a_hear2'], ['rv_s58a_ink2', 'rv_s58a_route'], ['rv_s58a_ink2', 'rv_s58a_pig'], ['rv_s58b_signs', 'rv_s58b_hear1'], ['rv_s58b_read', 'rv_s58b_hear2'], ['rv_s58b_ink2', 'rv_s58b_pig'], ['rv_s58c_signs', 'rv_s58c_hear1'], ['rv_s58c_read', 'rv_s58c_hear2'], ['rv_s58c_ink2', 'rv_s58c_lap'], ['rv_s58c_ink2', 'rv_s58c_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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
  ['rv_s58a_intro', ['granny', 'officer']], ['rv_s58a_end', ['granny', 'officer']],
  ['rv_s58b_intro', ['granny', 'officer']], ['rv_s58b_end', ['granny', 'officer']],
  ['rv_s58c_intro', ['granny', 'officer']], ['rv_s58c_film', ['granny', 'officer']], ['rv_s58c_end', ['granny', 'officer']],
]);
