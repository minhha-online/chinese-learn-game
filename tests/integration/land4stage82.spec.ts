// Stage 82, The extra actor (design/stage-82-plan.md), played in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(240_000);
const A = ['剧院', '话剧', '演', '演员', '京剧', '艺术', '动作'], B = ['电视剧', '部', '场', '举办', '举行', '活动', '加入'], C = ['活泼', '有趣', '好笑', '幽默', '笑话', '开玩笑'];
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 82', first: 'rv_s82a_intro', last: 'rv_s82a_end', words: A,
    steps: ['rv_s82a_teach1', 'rv_s82a_signs', 'rv_s82a_hear1', 'rv_s82a_ink1', 'rv_s82a_teach2', 'rv_s82a_read', 'rv_s82a_hear2', 'rv_s82a_say', 'rv_s82a_ink2', 'rv_s82a_marks', 'rv_s82a_pig'],
    serve: [], lies: ['rv_s82a_hear1', 'rv_s82a_hear2', 'rv_s82a_marks', 'rv_s82a_pig'], tap: ['rv_s82a_signs', 'rv_s82a_hear1', 'rv_s82a_read', 'rv_s82a_hear2', 'rv_s82a_say', 'rv_s82a_marks', 'rv_s82a_pig'], wrong: 18,
  },
  {
    n: 'the second chapter of Stage 82', first: 'rv_s82b_intro', last: 'rv_s82b_end', words: B,
    steps: ['rv_s82b_teach1', 'rv_s82b_signs', 'rv_s82b_hear1', 'rv_s82b_ink1', 'rv_s82b_teach2', 'rv_s82b_read', 'rv_s82b_hear2', 'rv_s82b_say', 'rv_s82b_ink2', 'rv_s82b_count', 'rv_s82b_plan', 'rv_s82b_pig'],
    serve: [], lies: ['rv_s82b_hear1', 'rv_s82b_hear2', 'rv_s82b_count', 'rv_s82b_pig'], tap: ['rv_s82b_signs', 'rv_s82b_hear1', 'rv_s82b_read', 'rv_s82b_hear2', 'rv_s82b_say', 'rv_s82b_count', 'rv_s82b_plan', 'rv_s82b_pig'], wrong: 18,
  },
  {
    n: 'the third chapter of Stage 82', first: 'rv_s82c_intro', last: 'rv_s82c_end', words: C,
    steps: ['rv_s82c_teach1', 'rv_s82c_signs', 'rv_s82c_hear1', 'rv_s82c_ink1', 'rv_s82c_teach2', 'rv_s82c_read', 'rv_s82c_hear2', 'rv_s82c_say', 'rv_s82c_ink2', 'rv_s82c_cue', 'rv_s82c_tone', 'rv_s82c_river', 'rv_s82c_pig', 'rv_s82c_film'],
    serve: [], lies: ['rv_s82c_hear1', 'rv_s82c_hear2', 'rv_s82c_cue', 'rv_s82c_pig'], tap: ['rv_s82c_signs', 'rv_s82c_hear1', 'rv_s82c_read', 'rv_s82c_hear2', 'rv_s82c_say', 'rv_s82c_cue', 'rv_s82c_tone', 'rv_s82c_river', 'rv_s82c_pig'], wrong: 18,
  },
];
CHAPTERS.forEach(checkChapter);

/** Stage 81 is not linked yet: the first chapter opens by itself until it is. */
const CHAPTER_IDS = [
  ['rv_s82a_intro', 'rv_s82a_intro', 'rv_s82a_end', ['hsk4_0417', 'hsk4_0299', 'hsk4_0840', 'hsk4_0852', 'hsk4_0385', 'hsk4_0873', 'hsk4_0166']],
  ['rv_s82a_end', 'rv_s82b_intro', 'rv_s82b_end', ['hsk4_0152', 'hsk4_0044', 'hsk4_0069', 'hsk4_0410', 'hsk4_0416', 'hsk4_0311', 'hsk4_0358']],
  ['rv_s82b_end', 'rv_s82c_intro', 'rv_s82c_end', ['hsk4_0313', 'hsk4_0885', 'hsk4_0291', 'hsk4_0882', 'hsk4_0806', 'hsk4_0418']],
] as const;

for (const [prev, start, end, ids] of CHAPTER_IDS) test(`${prev} leads on to ${start} -> ${end}, every word gets reading, listening and writing turns${end === 'rv_s82c_end' ? ', and it replays' : ''}`, async ({ page }) => {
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
  if (end === 'rv_s82c_end') {
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('rv_s82a_intro');
  }
  expect(p.errors).toEqual([]);
});

for (const [step, who] of [['rv_s82a_end', ['stager', 'comic']], ['rv_s82b_end', ['stager', 'comic']], ['rv_s82c_end', ['stager', 'comic', 'eater']]] as const) test(`after a reload at ${step}, the checkpoint is still there`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (let i = 0; i < 2; i++) {
    await p.wait(50); const s = await p.state(), place = s.place as unknown as Record<string, unknown>;
    expect(s.quest).toBe(step); for (const k of who) expect(place[k], k).not.toBeNull();
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  }
  expect(p.errors).toEqual([]);
});

/** Each line names one of four: which mark on the stage, and whether the clown jokes or means it. */
const ROUTES: [string, string, [string, string][], string][] = [
  ['rv_s82a_ink2', 'rv_s82a_marks', [['请先找到剧院的大门', 'house'], ['请找话剧，那里有两个人在说话', 'play'], ['请找做动作的演员，他不说话', 'move'], ['请找京剧，那里的衣服最漂亮', 'opera']], 'opera'],
  ['rv_s82c_ink2', 'rv_s82c_cue', [['我把这条河喝完了，我在开玩笑', 'laugh'], ['请把灯打开，我是认真的', 'lamp'], ['别拿走这条河，那只是一个笑话', 'stay']], 'take'],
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

/** Two steps that ask for no word: only one choice is true, a wrong one says why, and nothing is counted. */
const TRUE: [string, string, string, string[], string, string][] = [
  ['rv_s82b_count', 'rv_s82b_plan', 'right', ['right', 'same', 'swap'], '欢迎大家加入我们的活动', 'rv_s82b_pig'],
  ['rv_s82c_tone', 'rv_s82c_river', 'back', ['roll', 'away', 'back'], '河后面有东西', 'rv_s82c_pig'],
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

/** Steps that finish a sentence about a scene: what is right and what is not. A new count of films and shows, and 有趣 is taken where 幽默 is asked, as it is just as good. */
const CHOSEN: [string, [string, string[], string[]][]][] = [
  ['rv_s82b_count', [['场', [], ['部', '条']], ['部', [], ['只', '场']], ['场', [], ['部', '本']], ['部', [], ['位', '场']]]],
  ['rv_s82c_tone', [['幽默', ['有趣'], ['笑话']], ['笑话', [], ['好笑', '活泼']], ['开玩笑', [], ['幽默', '活泼']]]],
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
const READ: [string, string[]][] = [['rv_s82a_read', ['opera', 'art', 'move']], ['rv_s82b_read', ['event', 'hold', 'join']], ['rv_s82c_read', ['humor', 'joke', 'kidding']]];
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
    ['rv_s82a_say', [['我们去', '我们搬'], ['剧院', '医院'], ['看话剧', '吃话剧']], ['我们去', '剧院', '看话剧']],
    ['rv_s82a_say', [['她想演', '她想吃'], ['一名', '一碗'], ['医生', '面条']], ['她想演', '一名', '医生']],
    ['rv_s82a_say', [['请跟着我', '请抱着我'], ['做这个', '喝这个'], ['动作', '果汁']], ['请跟着我', '做这个', '动作']],
  ],
  [
    ['rv_s82b_say', [['学校要', '小狗要'], ['举办', '吃完'], ['运动会', '椅子']], ['学校要', '举办', '运动会']],
    ['rv_s82b_say', [['这场比赛', '这场大雨'], ['在公园', '在杯子里'], ['举行', '睡觉']], ['这场比赛', '在公园', '举行']],
    ['rv_s82b_say', [['我想加入', '我想离开'], ['你们的', '小猫的'], ['足球队', '帽子']], ['我想加入', '你们的', '足球队']],
  ],
  [
    ['rv_s82c_say', [['他讲的', '他穿的'], ['笑话', '苹果'], ['很好笑', '很好吃']], ['他讲的', '笑话', '很好笑']],
    ['rv_s82c_say', [['别生气', '别起床'], ['我只是', '椅子只是'], ['在开玩笑', '在做饭']], ['别生气', '我只是', '在开玩笑']],
    ['rv_s82c_say', [['这个孩子', '这把椅子'], ['性格', '味道'], ['很活泼', '很便宜']], ['这个孩子', '性格', '很活泼']],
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
  ['rv_s82a_signs', 'rv_s82a_hear1', [['星期六晚上我们打算去看话剧', 'play'], ['她是我最喜欢的一位电影演员', 'actor'], ['周末我和家人去剧院看表演', 'theatre'], ['他在一部新电影里演一名医生', 'act']]],
  ['rv_s82a_read', 'rv_s82a_hear2', [['我对中国的传统艺术很感兴趣', 'art'], ['老师让我们跟着她做这个动作', 'move'], ['爷爷非常喜欢看京剧', 'opera']]],
  ['rv_s82b_signs', 'rv_s82b_hear1', [['学校下个月要举办运动会', 'host'], ['这部电影非常好看', 'bu'], ['昨晚下了一场大雨', 'chang'], ['妈妈每天晚上都会看电视剧', 'tv']]],
  ['rv_s82b_read', 'rv_s82b_hear2', [['他去年加入了公司的足球队', 'join'], ['比赛明天上午九点在公园举行', 'hold'], ['周末学校有一个文化活动', 'event']]],
  ['rv_s82c_signs', 'rv_s82c_hear1', [['他讲的那个故事真的很好笑', 'funny'], ['这个孩子性格非常活泼', 'lively'], ['这本关于历史的书非常有趣', 'fun']]],
  ['rv_s82c_read', 'rv_s82c_hear2', [['他讲了一个很有趣的笑话', 'joke'], ['别生气', 'kidding'], ['他说话很幽默', 'humor']]],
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

for (const [from, step] of [['rv_s82a_signs', 'rv_s82a_hear1'], ['rv_s82a_read', 'rv_s82a_hear2'], ['rv_s82a_ink2', 'rv_s82a_marks'], ['rv_s82a_ink2', 'rv_s82a_pig'], ['rv_s82b_signs', 'rv_s82b_hear1'], ['rv_s82b_read', 'rv_s82b_hear2'], ['rv_s82b_plan', 'rv_s82b_pig'], ['rv_s82c_signs', 'rv_s82c_hear1'], ['rv_s82c_read', 'rv_s82c_hear2'], ['rv_s82c_ink2', 'rv_s82c_cue'], ['rv_s82c_river', 'rv_s82c_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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
  ['rv_s82a_intro', ['stager', 'comic']], ['rv_s82a_end', ['stager', 'comic']],
  ['rv_s82b_intro', ['stager', 'comic']], ['rv_s82b_end', ['stager', 'comic']],
  ['rv_s82c_intro', ['stager', 'comic', 'eater']], ['rv_s82c_film', ['stager', 'comic', 'eater']], ['rv_s82c_end', ['stager', 'comic', 'eater']],
]);
