// Stage 80, A score across the river (design/stage-80-plan.md), played in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(240_000);
const A = ['操场', '排球', '乒乓球', '队', '队员', '队长', '教练'], B = ['球队', '球迷', '参赛', '大赛', '竞争', '打败', '输'], C = ['赢', '赢得', '奖', '获奖', '奖金', '鼓励'];
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 80', first: 'rv_s80a_intro', last: 'rv_s80a_end', words: A,
    steps: ['rv_s80a_teach1', 'rv_s80a_signs', 'rv_s80a_hear1', 'rv_s80a_ink1', 'rv_s80a_teach2', 'rv_s80a_read', 'rv_s80a_hear2', 'rv_s80a_say', 'rv_s80a_ink2', 'rv_s80a_courts', 'rv_s80a_badges', 'rv_s80a_pig'],
    serve: [], lies: ['rv_s80a_hear1', 'rv_s80a_hear2', 'rv_s80a_courts', 'rv_s80a_pig'], tap: ['rv_s80a_signs', 'rv_s80a_hear1', 'rv_s80a_read', 'rv_s80a_hear2', 'rv_s80a_say', 'rv_s80a_courts', 'rv_s80a_badges', 'rv_s80a_pig'], wrong: 18,
  },
  {
    n: 'the second chapter of Stage 80', first: 'rv_s80b_intro', last: 'rv_s80b_end', words: B,
    steps: ['rv_s80b_teach1', 'rv_s80b_signs', 'rv_s80b_hear1', 'rv_s80b_ink1', 'rv_s80b_teach2', 'rv_s80b_read', 'rv_s80b_hear2', 'rv_s80b_say', 'rv_s80b_ink2', 'rv_s80b_report', 'rv_s80b_score', 'rv_s80b_pig'],
    serve: [], lies: ['rv_s80b_hear1', 'rv_s80b_hear2', 'rv_s80b_report', 'rv_s80b_pig'], tap: ['rv_s80b_signs', 'rv_s80b_hear1', 'rv_s80b_read', 'rv_s80b_hear2', 'rv_s80b_say', 'rv_s80b_report', 'rv_s80b_score', 'rv_s80b_pig'], wrong: 18,
  },
  {
    n: 'the third chapter of Stage 80', first: 'rv_s80c_intro', last: 'rv_s80c_end', words: C,
    steps: ['rv_s80c_teach1', 'rv_s80c_signs', 'rv_s80c_hear1', 'rv_s80c_ink1', 'rv_s80c_teach2', 'rv_s80c_read', 'rv_s80c_hear2', 'rv_s80c_say', 'rv_s80c_ink2', 'rv_s80c_lamps', 'rv_s80c_gaps', 'rv_s80c_picture', 'rv_s80c_pig', 'rv_s80c_film'],
    serve: [], lies: ['rv_s80c_hear1', 'rv_s80c_hear2', 'rv_s80c_lamps', 'rv_s80c_gaps', 'rv_s80c_pig'], tap: ['rv_s80c_signs', 'rv_s80c_hear1', 'rv_s80c_read', 'rv_s80c_hear2', 'rv_s80c_say', 'rv_s80c_lamps', 'rv_s80c_gaps', 'rv_s80c_picture', 'rv_s80c_pig'], wrong: 18,
  },
];
CHAPTERS.forEach(checkChapter);

/** Stage 79 is not linked yet: the first chapter opens by itself until it is. */
const CHAPTER_IDS = [
  ['rv_s80a_intro', 'rv_s80a_intro', 'rv_s80a_end', A],
  ['rv_s80a_end', 'rv_s80b_intro', 'rv_s80b_end', B],
  ['rv_s80b_end', 'rv_s80c_intro', 'rv_s80c_end', C],
] as const;

for (const [prev, start, end, words] of CHAPTER_IDS) test(`${prev} leads on to ${start} -> ${end}, every word gets reading, listening and writing turns${end === 'rv_s80c_end' ? ', and it replays' : ''}`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: prev });
  await p.until(start, 3); await p.until(end, 130);
  const s = await kept(page, 'picnic');
  expect(s.at).toMatchObject({ picnic: end });
  for (const w of words) {
    const r = s.words[IDS[w]] as { met: boolean; due: number; escaped: boolean; read: number; heard: number; used: number };
    expect(r, w).toMatchObject({ met: true, due: s.day + 1, escaped: false });
    expect(r.read, `${w} read`).toBeGreaterThanOrEqual(1);
    expect(r.heard, `${w} heard`).toBeGreaterThanOrEqual(1);
    expect(r.used, `${w} used`).toBeGreaterThanOrEqual(1);
  }
  if (end === 'rv_s80c_end') {
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('rv_s80a_intro');
  }
  expect(p.errors).toEqual([]);
});

for (const [step, who] of [['rv_s80a_end', ['teacher', 'runner']], ['rv_s80b_end', ['runner', 'medalist']], ['rv_s80c_end', ['teacher', 'runner', 'medalist']]] as const) test(`after a reload at ${step}, the checkpoint is still there`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (let i = 0; i < 2; i++) {
    await p.wait(50); const s = await p.state(), place = s.place as unknown as Record<string, unknown>;
    expect(s.quest).toBe(step); for (const k of who) expect(place[k], k).not.toBeNull();
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  }
  expect(p.errors).toEqual([]);
});

/** Each announcement names one of four places. */
const ROUTES: [string, string, [string, string][], string][] = [
  ['rv_s80a_ink2', 'rv_s80a_courts', [['打排球的队员', 'volley'], ['打乒乓球的队员', 'pong'], ['请教练到这儿坐', 'coach'], ['请大家到操场去跑步', 'ground']], 'ground'],
  ['rv_s80c_ink2', 'rv_s80c_lamps', [['今天赢的是北队', 'north'], ['这个奖是给北队教练的', 'trainer'], ['请大家鼓励一下南队的队员', 'bench'], ['南队获奖了', 'south']], 'south'],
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
  ['rv_s80a_courts', 'rv_s80a_badges', 'right', ['right', 'swap', 'same'], '她是队长', 'rv_s80a_pig'],
  ['rv_s80c_gaps', 'rv_s80c_picture', 'both', ['cup', 'leave', 'both'], '南队输了比赛', 'rv_s80c_pig'],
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

/** Steps that finish a sentence about a scene: only one word makes good Chinese. */
const CHOSEN: [string, [string, string[], string[]][]][] = [
  ['rv_s80b_report', [['赛', [], ['长', '迷']], ['败', [], ['球', '长']], ['输', [], ['队', '奖']], ['迷', [], ['场', '队']]]],
  ['rv_s80c_gaps', [['得', [], ['金', '队']], ['金', [], ['队', '员']], ['励', [], ['员', '队']]]],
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

/** Reading steps: a line in Chinese only, and one of four places. */
const READ: [string, string[]][] = [['rv_s80a_read', ['captain', 'members', 'coach']], ['rv_s80b_read', ['beat', 'lost', 'compete']], ['rv_s80b_score', ['n', 's', 'n']], ['rv_s80c_read', ['award', 'cheer', 'bonus']]];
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
    ['rv_s80a_say', [['我想', '我怕'], ['打', '吃'], ['排球', '鸡蛋']], ['我想', '打', '排球']],
    ['rv_s80a_say', [['请大家', '请小鱼'], ['到操场', '到厕所'], ['排好队', '睡好觉']], ['请大家', '到操场', '排好队']],
    ['rv_s80a_say', [['她是', '它是'], ['我们的', '鱼们的'], ['队长', '蛋糕']], ['她是', '我们的', '队长']],
  ],
  [
    ['rv_s80b_say', [['我们队', '我们的猫'], ['打败了', '吃掉了'], ['他们队', '他们的饭']], ['我们队', '打败了', '他们队']],
    ['rv_s80b_say', [['虽然', '因为'], ['我们输了', '我们睡了'], ['但很开心', '但很好吃']], ['虽然', '我们输了', '但很开心']],
    ['rv_s80b_say', [['很多学生', '很多小鱼'], ['报名', '忘记'], ['参赛了', '回家了']], ['很多学生', '报名', '参赛了']],
  ],
  [
    ['rv_s80c_say', [['我们班', '我们的猫'], ['在比赛中', '在梦里'], ['赢了', '睡了']], ['我们班', '在比赛中', '赢了']],
    ['rv_s80c_say', [['他的照片', '他的鞋子'], ['在比赛中', '在河里'], ['获奖了', '不见了']], ['他的照片', '在比赛中', '获奖了']],
    ['rv_s80c_say', [['老师', '小猫'], ['鼓励我们', '忘记我们'], ['多说中文', '多吃蛋糕']], ['老师', '鼓励我们', '多说中文']],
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
  ['rv_s80a_signs', 'rv_s80a_hear1', [['打乒乓球', 'pong'], ['在操场跑步', 'ground'], ['请大家排好队', 'queue'], ['去打排球', 'volley']]],
  ['rv_s80a_read', 'rv_s80a_hear2', [['篮球教练非常严格', 'coach'], ['所有队员都在努力准备', 'members'], ['篮球队的队长', 'captain']]],
  ['rv_s80b_signs', 'rv_s80b_hear1', [['中文演讲大赛', 'contest'], ['学校的球队赢了比赛', 'club'], ['很多学生报名参赛了', 'enter'], ['非常热情的球迷', 'fan']]],
  ['rv_s80b_read', 'rv_s80b_hear2', [['虽然我们输了比赛', 'lost'], ['市场竞争越来越激烈', 'compete'], ['打败了对手', 'beat']]],
  ['rv_s80c_signs', 'rv_s80c_hear1', [['她今年在学校领了不少奖', 'prizes'], ['足球比赛中赢了', 'won'], ['赢得了大家的尊重', 'respect']]],
  ['rv_s80c_read', 'rv_s80c_hear2', [['老师经常鼓励我们', 'cheer'], ['他的照片在比赛中获奖了', 'award'], ['年终奖金买了新手机', 'bonus']]],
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

for (const [from, step] of [['rv_s80a_signs', 'rv_s80a_hear1'], ['rv_s80a_read', 'rv_s80a_hear2'], ['rv_s80a_ink2', 'rv_s80a_courts'], ['rv_s80a_badges', 'rv_s80a_pig'], ['rv_s80b_signs', 'rv_s80b_hear1'], ['rv_s80b_read', 'rv_s80b_hear2'], ['rv_s80b_say', 'rv_s80b_pig'], ['rv_s80c_signs', 'rv_s80c_hear1'], ['rv_s80c_read', 'rv_s80c_hear2'], ['rv_s80c_ink2', 'rv_s80c_lamps'], ['rv_s80c_picture', 'rv_s80c_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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
  ['rv_s80a_intro', ['teacher', 'runner']], ['rv_s80a_end', ['teacher', 'runner']],
  ['rv_s80b_intro', ['medalist', 'runner']], ['rv_s80b_end', ['runner', 'medalist']],
  ['rv_s80c_intro', ['teacher', 'medalist']], ['rv_s80c_film', ['runner', 'medalist']], ['rv_s80c_end', ['teacher', 'runner', 'medalist']],
]);
