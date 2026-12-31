// Stage 85, A relay with no runners (design/stage-85-plan.md), played in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(240_000);
const A = ['健身', '健身房', '汗', '力气', '强', '轻松', '放松'], B = ['功夫', '抬头', '举', '压', '感', '养成', '加强'], C = ['好处', '坏处', '懒', '老是', '偶尔', '往往'];
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 85', first: 'rv_s85a_intro', last: 'rv_s85a_end', words: A,
    steps: ['rv_s85a_teach1', 'rv_s85a_signs', 'rv_s85a_hear1', 'rv_s85a_ink1', 'rv_s85a_teach2', 'rv_s85a_read', 'rv_s85a_hear2', 'rv_s85a_say', 'rv_s85a_ink2', 'rv_s85a_rest', 'rv_s85a_pig'],
    serve: [], lies: ['rv_s85a_hear1', 'rv_s85a_hear2', 'rv_s85a_rest', 'rv_s85a_pig'], tap: ['rv_s85a_signs', 'rv_s85a_hear1', 'rv_s85a_read', 'rv_s85a_hear2', 'rv_s85a_say', 'rv_s85a_rest', 'rv_s85a_pig'], wrong: 18,
  },
  {
    n: 'the second chapter of Stage 85', first: 'rv_s85b_intro', last: 'rv_s85b_end', words: B,
    steps: ['rv_s85b_teach1', 'rv_s85b_signs', 'rv_s85b_hear1', 'rv_s85b_ink1', 'rv_s85b_teach2', 'rv_s85b_read', 'rv_s85b_hear2', 'rv_s85b_say', 'rv_s85b_ink2', 'rv_s85b_moves', 'rv_s85b_plan', 'rv_s85b_pig'],
    serve: [], lies: ['rv_s85b_hear1', 'rv_s85b_hear2', 'rv_s85b_moves', 'rv_s85b_pig'], tap: ['rv_s85b_signs', 'rv_s85b_hear1', 'rv_s85b_read', 'rv_s85b_hear2', 'rv_s85b_say', 'rv_s85b_moves', 'rv_s85b_plan', 'rv_s85b_pig'], wrong: 18,
  },
  {
    n: 'the third chapter of Stage 85', first: 'rv_s85c_intro', last: 'rv_s85c_end', words: C,
    steps: ['rv_s85c_teach1', 'rv_s85c_signs', 'rv_s85c_hear1', 'rv_s85c_ink1', 'rv_s85c_teach2', 'rv_s85c_read', 'rv_s85c_hear2', 'rv_s85c_say', 'rv_s85c_ink2', 'rv_s85c_weigh', 'rv_s85c_weeks', 'rv_s85c_day', 'rv_s85c_pig', 'rv_s85c_film'],
    serve: [], lies: ['rv_s85c_hear1', 'rv_s85c_hear2', 'rv_s85c_weigh', 'rv_s85c_weeks', 'rv_s85c_pig'], tap: ['rv_s85c_signs', 'rv_s85c_hear1', 'rv_s85c_read', 'rv_s85c_hear2', 'rv_s85c_say', 'rv_s85c_weigh', 'rv_s85c_weeks', 'rv_s85c_day', 'rv_s85c_pig'], wrong: 18,
  },
];
CHAPTERS.forEach(checkChapter);

/** Stage 84 is not linked yet: the first chapter opens by itself until it is. */
const CHAPTER_IDS = [
  ['rv_s85a_intro', 'rv_s85a_intro', 'rv_s85a_end', ['hsk4_0340', 'hsk4_0341', 'hsk4_0284', 'hsk4_0476', 'hsk4_0565', 'hsk4_0582', 'hsk4_0193']],
  ['rv_s85a_end', 'rv_s85b_intro', 'rv_s85b_end', ['hsk4_0251', 'hsk4_0714', 'hsk4_0409', 'hsk4_0836', 'hsk4_0221', 'hsk4_0844', 'hsk4_0356']],
  ['rv_s85b_end', 'rv_s85c_intro', 'rv_s85c_end', ['hsk4_0289', 'hsk4_0297', 'hsk4_0451', 'hsk4_0457', 'hsk4_0539', 'hsk4_0761']],
] as const;

for (const [prev, start, end, ids] of CHAPTER_IDS) test(`${prev} leads on to ${start} -> ${end}, every word gets reading, listening and writing turns${end === 'rv_s85c_end' ? ', and it replays' : ''}`, async ({ page }) => {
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
  if (end === 'rv_s85c_end') {
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('rv_s85a_intro');
  }
  expect(p.errors).toEqual([]);
});

for (const [step, who] of [['rv_s85a_end', ['teacher', 'operator']], ['rv_s85b_end', ['teacher', 'operator']], ['rv_s85c_end', ['teacher', 'operator']]] as const) test(`after a reload at ${step}, the checkpoint is still there`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (let i = 0; i < 2; i++) {
    await p.wait(50); const s = await p.state(), place = s.place as unknown as Record<string, unknown>;
    expect(s.quest).toBe(step); for (const k of who) expect(place[k], k).not.toBeNull();
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  }
  expect(p.errors).toEqual([]);
});

/** Each line names one of four: a puppet to be seated, or a side of the machine. The fourth is never asked for. */
const ROUTES: [string, string, [string, string][], string][] = [
  ['rv_s85a_ink2', 'rv_s85a_rest', [['满头是汗的那个人累了', 'sweat'], ['那个没力气的人', 'weak'], ['那个很轻松的人', 'calm']], 'strong'],
  ['rv_s85c_ink2', 'rv_s85c_weigh', [['请找让机器开着的好处', 'good'], ['请找让机器开着的坏处', 'bad'], ['请找那个很懒的人', 'lazy']], 'clock'],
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

/** Two steps that ask for no word: only one choice is true, a wrong one says why, and nothing is counted. A steady habit beats one great effort, and a short pause is not the day the signal never came back. */
const TRUE: [string, string, string, string[], string, string][] = [
  ['rv_s85b_moves', 'rv_s85b_plan', 'day', ['burst', 'day', 'month'], '每天练一点', 'rv_s85b_pig'],
  ['rv_s85c_weeks', 'rv_s85c_day', '12', ['3', '17', '12'], '信号一直没有回来', 'rv_s85c_pig'],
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

/** Steps that finish a sentence about a scene: what is right and what is not. */
const CHOSEN: [string, [string, string[], string[]][]][] = [
  ['rv_s85b_moves', [['抬头', [], ['举', '压']], ['举', [], ['压', '抬头']], ['压', [], ['抬头', '养成']], ['养成', [], ['抬头', '压']]]],
  ['rv_s85c_weeks', [['往往', [], ['偶尔', '从不']], ['偶尔', [], ['老是', '往往']]]],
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
const READ: [string, string[]][] = [['rv_s85a_read', ['strong', 'unwind', 'easy']], ['rv_s85b_read', ['habit', 'safe', 'partner']], ['rv_s85c_read', ['forget', 'busy', 'hike']]];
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
    ['rv_s85a_say', [['请让他', '请让鱼'], ['放松', '吃掉'], ['一下', '一百块']], ['请让他', '放松', '一下']],
    ['rv_s85a_say', [['他', '那只鱼'], ['没力气', '没牙刷'], ['了', '冰箱']], ['他', '没力气', '了']],
    ['rv_s85a_say', [['他出了', '它卖了'], ['很多', '一把'], ['汗', '椅子']], ['他出了', '很多', '汗']],
  ],
  [
    ['rv_s85b_say', [['请先', '请鱼'], ['抬头', '睡觉'], ['看看', '吃吃']], ['请先', '抬头', '看看']],
    ['rv_s85b_say', [['请把手', '请把鞋'], ['举', '洗'], ['起来', '下去']], ['请把手', '举', '起来']],
    ['rv_s85b_say', [['我们要', '小狗要'], ['养成', '吃掉'], ['好习惯', '好面包']], ['我们要', '养成', '好习惯']],
  ],
  [
    ['rv_s85c_say', [['早睡早起', '天天熬夜'], ['有很多', '有一个'], ['好处', '坏处']], ['早睡早起', '有很多', '好处']],
    ['rv_s85c_say', [['这台机器', '这个面包'], ['偶尔', '喜欢'], ['停一下', '唱一下']], ['这台机器', '偶尔', '停一下']],
    ['rv_s85c_say', [['周末', '鸡蛋'], ['往往有', '只有'], ['很多人', '很多鱼']], ['周末', '往往有', '很多人']],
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
  ['rv_s85a_signs', 'rv_s85a_hear1', [['跑完步后', 'sweat'], ['新开了一家健身房', 'gym'], ['我没力气搬', 'heavy'], ['下班后经常去公园健身', 'fit']]],
  ['rv_s85a_read', 'rv_s85a_hear2', [['考完试以后', 'easy'], ['他的学习能力很强', 'strong'], ['听听音乐放松一下', 'unwind']]],
  ['rv_s85b_signs', 'rv_s85b_hear1', [['请先举手', 'raise'], ['下了不少功夫', 'effort'], ['压在书上', 'book'], ['抬头看了看天空', 'look']]],
  ['rv_s85b_read', 'rv_s85b_hear2', [['养成早睡早起的好习惯', 'habit'], ['决定加强合作', 'partner'], ['很有安全感', 'safe']]],
  ['rv_s85c_signs', 'rv_s85c_hear1', [['熬夜对身体健康有很多坏处', 'late'], ['小猫很懒', 'cat'], ['早睡早起对身体有很多好处', 'early']]],
  ['rv_s85c_read', 'rv_s85c_hear2', [['偶尔去爬山', 'hike'], ['周末这里往往很多人', 'busy'], ['老是忘记回消息', 'forget']]],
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

for (const [from, step] of [['rv_s85a_signs', 'rv_s85a_hear1'], ['rv_s85a_read', 'rv_s85a_hear2'], ['rv_s85a_ink2', 'rv_s85a_rest'], ['rv_s85a_ink2', 'rv_s85a_pig'], ['rv_s85b_signs', 'rv_s85b_hear1'], ['rv_s85b_read', 'rv_s85b_hear2'], ['rv_s85b_plan', 'rv_s85b_pig'], ['rv_s85c_signs', 'rv_s85c_hear1'], ['rv_s85c_read', 'rv_s85c_hear2'], ['rv_s85c_ink2', 'rv_s85c_weigh'], ['rv_s85c_day', 'rv_s85c_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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
  ['rv_s85a_intro', ['teacher', 'operator']], ['rv_s85a_end', ['teacher', 'operator']],
  ['rv_s85b_intro', ['teacher', 'operator']], ['rv_s85b_end', ['teacher', 'operator']],
  ['rv_s85c_intro', ['teacher', 'operator']], ['rv_s85c_film', ['teacher', 'operator']], ['rv_s85c_end', ['teacher', 'operator']],
]);
