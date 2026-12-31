// Stage 89, The survey of nobody (design/stage-89-plan.md), played in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(240_000);
const A = ['调查', '情况', '目前', '实际', '实际上', '估计', '结果'], B = ['人数', '人员', '少数', '分为', '部分', '其中', '全'], C = ['全部', '全都', '所有', '基本上', '普遍', '许多'];
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 89', first: 'rv_s89a_intro', last: 'rv_s89a_end', words: A,
    steps: ['rv_s89a_teach1', 'rv_s89a_signs', 'rv_s89a_hear1', 'rv_s89a_ink1', 'rv_s89a_teach2', 'rv_s89a_read', 'rv_s89a_hear2', 'rv_s89a_say', 'rv_s89a_ink2', 'rv_s89a_columns', 'rv_s89a_pig'],
    serve: [], lies: ['rv_s89a_hear1', 'rv_s89a_hear2', 'rv_s89a_pig'], tap: ['rv_s89a_signs', 'rv_s89a_hear1', 'rv_s89a_read', 'rv_s89a_hear2', 'rv_s89a_say', 'rv_s89a_columns', 'rv_s89a_pig'], wrong: 18,
  },
  {
    n: 'the second chapter of Stage 89', first: 'rv_s89b_intro', last: 'rv_s89b_end', words: B,
    steps: ['rv_s89b_teach1', 'rv_s89b_signs', 'rv_s89b_hear1', 'rv_s89b_ink1', 'rv_s89b_teach2', 'rv_s89b_read', 'rv_s89b_hear2', 'rv_s89b_say', 'rv_s89b_ink2', 'rv_s89b_count', 'rv_s89b_move', 'rv_s89b_pig'],
    serve: [], lies: ['rv_s89b_hear1', 'rv_s89b_hear2', 'rv_s89b_pig'], tap: ['rv_s89b_signs', 'rv_s89b_hear1', 'rv_s89b_read', 'rv_s89b_hear2', 'rv_s89b_say', 'rv_s89b_count', 'rv_s89b_move', 'rv_s89b_pig'], wrong: 18,
  },
  {
    n: 'the third chapter of Stage 89', first: 'rv_s89c_intro', last: 'rv_s89c_end', words: C,
    steps: ['rv_s89c_teach1', 'rv_s89c_signs', 'rv_s89c_hear1', 'rv_s89c_ink1', 'rv_s89c_teach2', 'rv_s89c_read', 'rv_s89c_hear2', 'rv_s89c_say', 'rv_s89c_ink2', 'rv_s89c_hands', 'rv_s89c_mute', 'rv_s89c_pig', 'rv_s89c_rule'],
    serve: [], lies: ['rv_s89c_hear1', 'rv_s89c_hear2', 'rv_s89c_pig'], tap: ['rv_s89c_signs', 'rv_s89c_hear1', 'rv_s89c_read', 'rv_s89c_hear2', 'rv_s89c_say', 'rv_s89c_hands', 'rv_s89c_mute', 'rv_s89c_pig'], wrong: 18,
  },
];
CHAPTERS.forEach(checkChapter);

/** Stage 88 is not linked yet: the first chapter opens by itself until it is. */
const CHAPTER_IDS = [
  ['rv_s89a_intro', 'rv_s89a_intro', 'rv_s89a_end', ['hsk4_0155', 'hsk4_0580', 'hsk4_0516', 'hsk4_0657', 'hsk4_0660', 'hsk4_0273', 'hsk4_0370']],
  ['rv_s89a_end', 'rv_s89b_intro', 'rv_s89b_end', ['hsk4_0613', 'hsk4_0615', 'hsk4_0635', 'hsk4_0204', 'hsk4_0049', 'hsk4_0589', 'hsk4_0593']],
  ['rv_s89b_end', 'rv_s89c_intro', 'rv_s89c_end', ['hsk4_0594', 'hsk4_0595', 'hsk4_0710', 'hsk4_0366', 'hsk4_0557', 'hsk4_0833']],
] as const;

for (const [prev, start, end, ids] of CHAPTER_IDS) test(`${prev} leads on to ${start} -> ${end}, every word gets reading, listening and writing turns${end === 'rv_s89c_end' ? ', and it replays' : ''}`, async ({ page }) => {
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
  if (end === 'rv_s89c_end') {
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('rv_s89a_intro');
  }
  expect(p.errors).toEqual([]);
});

for (const [step, who] of [['rv_s89a_end', ['warden', 'clerk']], ['rv_s89b_end', ['warden', 'clerk']], ['rv_s89c_end', ['warden', 'clerk']]] as const) test(`after a reload at ${step}, the checkpoint is still there`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (let i = 0; i < 2; i++) {
    await p.wait(50); const s = await p.state(), place = s.place as unknown as Record<string, unknown>;
    expect(s.quest).toBe(step); for (const k of who) expect(place[k], k).not.toBeNull();
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  }
  expect(p.errors).toEqual([]);
});

/** A step that asks for no word: only one pair of charts is true, a wrong one says why, and nothing is counted. */
const TRUE: [string, string, string, string[], string, string][] = [
  ['rv_s89a_ink2', 'rv_s89a_columns', 'right', ['dots', 'right', 'swap'], '两个数不一样', 'rv_s89a_pig'],
  ['rv_s89b_count', 'rv_s89b_move', 'right', ['more', 'right', 'less'], '一共还是十二个人', 'rv_s89b_pig'],
  // Nobody who says nothing is written down as absent, or as having agreed.
  ['rv_s89c_hands', 'rv_s89c_mute', 'counted', ['gone', 'counted', 'yes'], '一个人没有回答', 'rv_s89c_pig'],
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

/** Steps that finish a sentence about a scene: a number of a body or of the day, and what each patient said. */
const CHOSEN: [string, [string, string[], string[]][]][] = [
  ['rv_s89b_count', [['少数', [], ['部分', '其中']], ['部分', [], ['少数', '人员']], ['其中', [], ['部分', '全']]]],
  ['rv_s89c_hands', [['基本上', [], ['全部', '全都']], ['全部', [], ['普遍', '许多']], ['许多', [], ['普遍', '所有']]]],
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
const READ: [string, string[]][] = [['rv_s89a_read', ['fact', 'guess', 'result']], ['rv_s89b_read', ['most', 'among', 'whole']], ['rv_s89c_read', ['almost', 'common', 'change']]];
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
    ['rv_s89a_say', [['我们', '小猫'], ['正在', '昨天'], ['调查', '睡觉']], ['我们', '正在', '调查']],
    ['rv_s89a_say', [['请告诉我', '请喂小猫'], ['现在的', '明年的'], ['情况', '蛋糕']], ['请告诉我', '现在的', '情况']],
    ['rv_s89a_say', [['我估计', '我唱歌'], ['客人', '小猫'], ['会晚到', '会飞']], ['我估计', '客人', '会晚到']],
  ],
  [
    ['rv_s89b_say', [['请把大家', '请把鱼'], ['分为', '扔进'], ['两个小组', '两个杯子']], ['请把大家', '分为', '两个小组']],
    ['rv_s89b_say', [['只有', '全部'], ['少数', '许多'], ['人知道', '人睡觉']], ['只有', '少数', '人知道']],
    ['rv_s89b_say', [['大部分', '小猫的'], ['客人', '帽子'], ['已经来了', '已经走了']], ['大部分', '客人', '已经来了']],
  ],
  [
    ['rv_s89c_say', [['作业我', '小猫我'], ['全部', '还没'], ['做完了', '吃掉了']], ['作业我', '全部', '做完了']],
    ['rv_s89c_say', [['同学们', '椅子们'], ['全都', '都没'], ['到了', '睡了']], ['同学们', '全都', '到了']],
    ['rv_s89c_say', [['所有人', '一个人'], ['都', '不'], ['同意', '唱歌']], ['所有人', '都', '同意']],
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
  ['rv_s89a_signs', 'rv_s89a_hear1', [['我们正在调查大家对这个产品的意见', 'ask'], ['目前我还没有换工作的打算', 'now'], ['请你告诉我事情的具体情况', 'state'], ['我们应该根据实际情况决定', 'real']]],
  ['rv_s89a_read', 'rv_s89a_hear2', [['路上有点堵车，我估计会晚到', 'guess'], ['考试结果明天才会出来', 'result'], ['这件事看起来很难，实际上很简单', 'fact']]],
  ['rv_s89b_signs', 'rv_s89b_hear1', [['只有少数人知道了这个秘密', 'few'], ['今年报名参加活动的人数很多', 'count'], ['我们班分为三个小组', 'split'], ['可以向现场工作人员求助', 'staff']]],
  ['rv_s89b_read', 'rv_s89b_hear2', [['我买了三本书，其中一本是小说', 'among'], ['全家人都去机场接他了', 'whole'], ['大部分学生都已经来了', 'most']]],
  ['rv_s89c_signs', 'rv_s89c_hear1', [['今天的作业我全部做完了', 'done'], ['班里的同学全都到了', 'arrive'], ['所有人都同意这个计划', 'agree']]],
  ['rv_s89c_read', 'rv_s89c_hear2', [['这几年这座城市发生了许多变化', 'change'], ['这个计划我们已经基本上完成了', 'almost'], ['用手机付款现在很普遍', 'common']]],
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

for (const [from, step] of [['rv_s89a_signs', 'rv_s89a_hear1'], ['rv_s89a_read', 'rv_s89a_hear2'], ['rv_s89a_columns', 'rv_s89a_pig'], ['rv_s89b_signs', 'rv_s89b_hear1'], ['rv_s89b_read', 'rv_s89b_hear2'], ['rv_s89b_move', 'rv_s89b_pig'], ['rv_s89c_signs', 'rv_s89c_hear1'], ['rv_s89c_read', 'rv_s89c_hear2'], ['rv_s89c_mute', 'rv_s89c_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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
  ['rv_s89a_intro', ['warden', 'clerk']], ['rv_s89a_end', ['warden', 'clerk']],
  ['rv_s89b_intro', ['warden', 'clerk']], ['rv_s89b_end', ['warden', 'clerk']],
  ['rv_s89c_intro', ['warden', 'clerk']], ['rv_s89c_rule', ['warden', 'clerk']], ['rv_s89c_end', ['warden', 'clerk']],
]);
