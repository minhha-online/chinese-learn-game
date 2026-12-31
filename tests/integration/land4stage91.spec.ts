// Stage 91, Three tables and one task (design/stage-91-plan.md), played in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(240_000);
const A = ['小组', '组', '任务', '安排', '计划', '目标', '目的'], B = ['提出', '建议', '商量', '讨论', '谈', '提到', '提'], C = ['意见', '想法', '考虑', '主意', '积极', '共同'];
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 91', first: 'rv_s91a_intro', last: 'rv_s91a_end', words: A,
    steps: ['rv_s91a_teach1', 'rv_s91a_signs', 'rv_s91a_hear1', 'rv_s91a_ink1', 'rv_s91a_teach2', 'rv_s91a_read', 'rv_s91a_hear2', 'rv_s91a_say', 'rv_s91a_ink2', 'rv_s91a_jobs', 'rv_s91a_goal', 'rv_s91a_pig'],
    serve: [], lies: ['rv_s91a_hear1', 'rv_s91a_hear2', 'rv_s91a_jobs', 'rv_s91a_pig'], tap: ['rv_s91a_signs', 'rv_s91a_hear1', 'rv_s91a_read', 'rv_s91a_hear2', 'rv_s91a_say', 'rv_s91a_jobs', 'rv_s91a_goal', 'rv_s91a_pig'], wrong: 18,
  },
  {
    n: 'the second chapter of Stage 91', first: 'rv_s91b_intro', last: 'rv_s91b_end', words: B,
    steps: ['rv_s91b_teach1', 'rv_s91b_signs', 'rv_s91b_hear1', 'rv_s91b_ink1', 'rv_s91b_teach2', 'rv_s91b_read', 'rv_s91b_hear2', 'rv_s91b_say', 'rv_s91b_ink2', 'rv_s91b_gaps', 'rv_s91b_sift', 'rv_s91b_pig'],
    serve: [], lies: ['rv_s91b_hear1', 'rv_s91b_hear2', 'rv_s91b_pig'], tap: ['rv_s91b_signs', 'rv_s91b_hear1', 'rv_s91b_read', 'rv_s91b_hear2', 'rv_s91b_say', 'rv_s91b_gaps', 'rv_s91b_sift', 'rv_s91b_pig'], wrong: 18,
  },
  {
    n: 'the third chapter of Stage 91', first: 'rv_s91c_intro', last: 'rv_s91c_end', words: C,
    steps: ['rv_s91c_teach1', 'rv_s91c_signs', 'rv_s91c_hear1', 'rv_s91c_ink1', 'rv_s91c_teach2', 'rv_s91c_read', 'rv_s91c_hear2', 'rv_s91c_say', 'rv_s91c_ink2', 'rv_s91c_gaps', 'rv_s91c_agree', 'rv_s91c_pig', 'rv_s91c_box', 'rv_s91c_film'],
    serve: [], lies: ['rv_s91c_hear1', 'rv_s91c_hear2', 'rv_s91c_pig'], tap: ['rv_s91c_signs', 'rv_s91c_hear1', 'rv_s91c_read', 'rv_s91c_hear2', 'rv_s91c_say', 'rv_s91c_gaps', 'rv_s91c_agree', 'rv_s91c_pig', 'rv_s91c_box'], wrong: 18,
  },
];
CHAPTERS.forEach(checkChapter);

/** Stage 90 is not linked yet: the first chapter opens by itself until it is. */
const CHAPTER_IDS = [
  ['rv_s91a_intro', 'rv_s91a_intro', 'rv_s91a_end', ['hsk4_0810', 'hsk4_0983', 'hsk4_0614', 'hsk4_0006', 'hsk4_0377', 'hsk4_0512', 'hsk4_0513']],
  ['rv_s91a_end', 'rv_s91b_intro', 'rv_s91b_end', ['hsk4_0726', 'hsk4_0342', 'hsk4_0627', 'hsk4_0720', 'hsk4_0716', 'hsk4_0738', 'hsk4_0723']],
  ['rv_s91b_end', 'rv_s91c_intro', 'rv_s91c_end', ['hsk4_0863', 'hsk4_0793', 'hsk4_0421', 'hsk4_0974', 'hsk4_0378', 'hsk4_0257']],
] as const;

for (const [prev, start, end, ids] of CHAPTER_IDS) test(`${prev} leads on to ${start} -> ${end}, every word gets reading, listening and writing turns${end === 'rv_s91c_end' ? ', and it replays' : ''}`, async ({ page }) => {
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
  if (end === 'rv_s91c_end') {
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('rv_s91a_intro');
  }
  expect(p.errors).toEqual([]);
});

for (const [step, who] of [['rv_s91a_end', ['manager', 'graduate']], ['rv_s91b_end', ['manager', 'graduate']], ['rv_s91c_end', ['cook', 'manager', 'graduate']]] as const) test(`after a reload at ${step}, the checkpoint is still there`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (let i = 0; i < 2; i++) {
    await p.wait(50); const s = await p.state(), place = s.place as unknown as Record<string, unknown>;
    expect(s.quest).toBe(step); for (const k of who) expect(place[k], k).not.toBeNull();
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  }
  expect(p.errors).toEqual([]);
});

/** Each line names one of four groups. The third is never asked for: it pours the tea. */
const ROUTES: [string, string, [string, string][], string][] = [
  ['rv_s91a_ink2', 'rv_s91a_jobs', [['第二组，你们的任务是画地图', 'two'], ['我安排第一组写问题', 'one'], ['第四个小组，请做一个箱子', 'four']], 'three'],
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

/** Four steps that ask for no word: in each round one of three things is true, a wrong one says why and changes nothing, and nothing is counted. The true one is another thing in the second round. */
const TRUE: [string, string, [string, string, string[], string][], string][] = [
  ['rv_s91a_jobs', 'rv_s91a_goal', [['先有计划，再做任务，最后到目标', 'fit', ['back', 'mixed', 'fit'], '对，目标在最后']], 'rv_s91a_pig'],
  ['rv_s91b_gaps', 'rv_s91b_sift', [['去年有人提到过打电话', 'letter', ['letter', 'phone', 'stamped'], '这是建议，还不是决定'], ['我建议去家里问', 'visit', ['stamped', 'visit', 'letter'], '对，大家还要再讨论']], 'rv_s91b_pig'],
  ['rv_s91c_gaps', 'rv_s91c_agree', [['哪件事，三个组都同意', 'letter', ['phone', 'visit', 'letter'], '三个组都同意写信'], ['大家又考虑了一下', 'box', ['box', 'letter', 'phone'], '现在大家都同意放箱子']], 'rv_s91c_pig'],
  ['rv_s91c_pig', 'rv_s91c_box', [['请把箱子放在大家每天都去的地方', 'hall', ['hill', 'hall', 'gate'], '大家每天都去食堂吃饭']], 'rv_s91c_film'],
];
for (const [from, step, rounds, next] of TRUE) test(`${step}: only the true one is right, and it counts for no word`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: from }); await p.until(step);
  const before = await kept(page, 'picnic');
  expect(new Set(rounds.map(r => r[1])).size).toBe(rounds.length);
  for (const [n, [zh, right, ids, found]] of rounds.entries()) {
    await p.wait(60); const s = await p.state(), told = new Set<string>();
    expect(s.kind).toBeFalsy(); expect((await spoken(page)).at(-1)).toContain(zh); expect(s.targets.map(t => [t.id, t.right])).toEqual(ids.map(id => [id, id === right]));
    const left = [...ids]; for (const id of ids.filter(i => i !== right)) { await pick(p, id); await p.wait(20); expect((await p.state()).solved).toBe(false); told.add(await page.locator('#msg').innerText()); await p.wait(240); left.splice(left.indexOf(id), 1); expect((await p.state()).targets.map(t => t.id)).toEqual(left); }
    expect(told.size).toBe(2); for (const t of told) expect(t.length).toBeGreaterThan(30);
    await pick(p, right); await p.wait(40); expect((await p.state()).solved).toBe(n === rounds.length - 1); expect((await spoken(page)).at(-1)).toContain(found); if (n < rounds.length - 1) await p.wait(240);
  }
  const after = await kept(page, 'picnic'); expect(after.words).toEqual(before.words); expect(after.skills).toEqual(before.skills);
  await p.until(next); expect(p.errors).toEqual([]);
});

/** Steps that finish a sentence about a scene: what is right and what is not. */
const CHOSEN: [string, [string, string[], string[]][]][] = [
  ['rv_s91b_gaps', [['商量', [], ['任务', '目标']], ['提', [], ['讨论', '安排']], ['提到', [], ['目的', '小组']], ['谈', [], ['目标', '小组']]]],
  ['rv_s91c_gaps', [['考虑', [], ['目的', '小组']], ['共同', [], ['任务', '目标']], ['主意', [], ['小组', '任务']], ['积极', [], ['目的', '小组']]]],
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
const READ: [string, string[]][] = [['rv_s91a_read', ['trip', 'goal', 'four', 'aim']], ['rv_s91b_read', ['carry', 'mention', 'talk']], ['rv_s91c_read', ['climb', 'together', 'sport']]];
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
    ['rv_s91a_say', [['第一组的', '小猫的'], ['任务是', '早饭是'], ['写问题', '吃桌子']], ['第一组的', '任务是', '写问题']],
    ['rv_s91a_say', [['我们的目标', '我们的蛋糕'], ['是让大家', '是让椅子'], ['都能回答', '都能跳舞']], ['我们的目标', '是让大家', '都能回答']],
    ['rv_s91a_say', [['请把明天的', '请把昨天的'], ['活动', '面包'], ['安排好', '吃完']], ['请把明天的', '活动', '安排好']],
  ],
  [
    ['rv_s91b_say', [['我想', '我的鱼想'], ['提出', '洗干净'], ['一个建议', '一个西瓜']], ['我想', '提出', '一个建议']],
    ['rv_s91b_say', [['这件事，', '这碗汤，'], ['我们先', '小鸟先'], ['商量一下', '睡一下']], ['这件事，', '我们先', '商量一下']],
    ['rv_s91b_say', [['刚才他', '刚才门'], ['提到了', '吃掉了'], ['去年的办法', '去年的饺子']], ['刚才他', '提到了', '去年的办法']],
  ],
  [
    ['rv_s91c_say', [['大家的', '小狗的'], ['意见', '帽子'], ['都很重要', '都很好吃']], ['大家的', '意见', '都很重要']],
    ['rv_s91c_say', [['请给我', '请给猫'], ['时间', '牛奶'], ['考虑', '洗澡']], ['请给我', '时间', '考虑']],
    ['rv_s91c_say', [['我们', '桌子们'], ['共同', '从来不'], ['想办法', '找袜子']], ['我们', '共同', '想办法']],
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
  ['rv_s91a_signs', 'rv_s91a_hear1', [['老师把我们分成了四个学习小组', 'team'], ['我们已经按时完成了今天的任务', 'task'], ['明天的活动已经安排好了', 'plan']]],
  ['rv_s91a_read', 'rv_s91a_hear2', [['你学中文的目的是什么', 'aim'], ['我们班分成四个组讨论', 'four'], ['他终于实现了自己的目标', 'goal'], ['你暑假有什么旅行计划', 'trip']]],
  ['rv_s91b_signs', 'rv_s91b_hear1', [['大家正在讨论下周的计划', 'debate'], ['谢谢你给我提出的建议', 'advice'], ['这件事我需要和家人商量一下', 'family'], ['他在会上提出了好意见', 'propose']]],
  ['rv_s91b_read', 'rv_s91b_hear2', [['老师刚才提到了那本书', 'mention'], ['经理想和你谈一下工作', 'talk'], ['她手里提着一个大包', 'carry']]],
  ['rv_s91c_signs', 'rv_s91c_hear1', [['我觉得你的想法很好', 'idea'], ['我需要时间再考虑一下', 'weigh'], ['如果你有什么意见，可以直接提出来', 'opinion']]],
  ['rv_s91c_read', 'rv_s91c_hear2', [['经过大家的共同努力，我们成功了', 'together'], ['他每天都积极参加体育锻炼', 'sport'], ['去爬山真是个好主意', 'climb']]],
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

for (const [from, step] of [['rv_s91a_signs', 'rv_s91a_hear1'], ['rv_s91a_read', 'rv_s91a_hear2'], ['rv_s91a_ink2', 'rv_s91a_jobs'], ['rv_s91a_ink2', 'rv_s91a_goal'], ['rv_s91a_goal', 'rv_s91a_pig'], ['rv_s91b_signs', 'rv_s91b_hear1'], ['rv_s91b_read', 'rv_s91b_hear2'], ['rv_s91b_gaps', 'rv_s91b_sift'], ['rv_s91b_sift', 'rv_s91b_pig'], ['rv_s91c_signs', 'rv_s91c_hear1'], ['rv_s91c_read', 'rv_s91c_hear2'], ['rv_s91c_gaps', 'rv_s91c_agree'], ['rv_s91c_agree', 'rv_s91c_pig'], ['rv_s91c_agree', 'rv_s91c_box']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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
  ['rv_s91a_intro', ['manager', 'graduate']], ['rv_s91a_end', ['manager', 'graduate']],
  ['rv_s91b_intro', ['manager', 'graduate']], ['rv_s91b_end', ['manager', 'graduate']],
  ['rv_s91c_intro', ['manager', 'graduate']], ['rv_s91c_film', ['cook', 'manager', 'graduate']], ['rv_s91c_end', ['cook', 'manager', 'graduate']],
]);
