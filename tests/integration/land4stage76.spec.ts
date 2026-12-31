// Stage 76, The exam nobody failed (design/stage-76-plan.md), played in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(240_000);
const A = ['高考', '报考', '报名', '考生', '笔试', '试题', '分数'], B = ['期中', '期末', '奖学金', '紧张', '压力', '批评', '表扬'], C = ['表现', '成功', '失败', '获得', '取得', '优秀'];
const steps = (c: string, list: string[]): string[] => list.map(s => `rv_s76${c}_${s}`);
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 76', first: 'rv_s76a_intro', last: 'rv_s76a_end', words: A,
    steps: steps('a', ['teach1', 'signs', 'hear1', 'ink1', 'teach2', 'read', 'hear2', 'say', 'ink2', 'forms', 'pig']),
    serve: [], lies: steps('a', ['hear1', 'hear2', 'forms', 'pig']), tap: steps('a', ['signs', 'hear1', 'read', 'hear2', 'say', 'forms', 'pig']), wrong: 18,
  },
  {
    n: 'the second chapter of Stage 76', first: 'rv_s76b_intro', last: 'rv_s76b_end', words: B,
    steps: steps('b', ['teach1', 'signs', 'hear1', 'ink1', 'teach2', 'read', 'hear2', 'say', 'ink2', 'feedback', 'award', 'pig']),
    serve: [], lies: steps('b', ['hear1', 'hear2', 'feedback', 'pig']), tap: steps('b', ['signs', 'hear1', 'read', 'hear2', 'say', 'feedback', 'award', 'pig']), wrong: 18,
  },
  {
    n: 'the third chapter of Stage 76', first: 'rv_s76c_intro', last: 'rv_s76c_end', words: C,
    steps: steps('c', ['teach1', 'signs', 'hear1', 'ink1', 'teach2', 'read', 'hear2', 'say', 'ink2', 'outcomes', 'words', 'cert', 'write', 'pig', 'film']),
    serve: [], lies: steps('c', ['hear1', 'hear2', 'outcomes', 'pig']), tap: steps('c', ['signs', 'hear1', 'read', 'hear2', 'say', 'outcomes', 'words', 'cert', 'pig']), wrong: 18,
  },
];
CHAPTERS.forEach(checkChapter);

/** Stage 75 is not linked yet: the first chapter opens by itself until it is. */
const CHAPTER_IDS = [
  ['rv_s76a_intro', 'rv_s76a_intro', 'rv_s76a_end', ['hsk4_0236', 'hsk4_0016', 'hsk4_0017', 'hsk4_0422', 'hsk4_0037', 'hsk4_0667', 'hsk4_0203']],
  ['rv_s76a_end', 'rv_s76b_intro', 'rv_s76b_end', ['hsk4_0590', 'hsk4_0577', 'hsk4_0336', 'hsk4_0398', 'hsk4_0838', 'hsk4_0553', 'hsk4_0032']],
  ['rv_s76b_end', 'rv_s76c_intro', 'rv_s76c_end', ['hsk4_0031', 'hsk4_0077', 'hsk4_0650', 'hsk4_0310', 'hsk4_0599', 'hsk4_0888']],
] as const;

for (const [prev, start, end, ids] of CHAPTER_IDS) test(`${prev} leads on to ${start} -> ${end}, every word gets reading, listening and writing turns${end === 'rv_s76c_end' ? ', and it replays' : ''}`, async ({ page }) => {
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
  if (end === 'rv_s76c_end') {
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('rv_s76a_intro');
  }
  expect(p.errors).toEqual([]);
});

for (const [step, who] of [['rv_s76a_end', ['examiner', 'graduate']], ['rv_s76b_end', ['examiner', 'graduate']], ['rv_s76c_end', ['examiner', 'graduate']]] as const) test(`after a reload at ${step}, the checkpoint is still there`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (let i = 0; i < 2; i++) {
    await p.wait(50); const s = await p.state(), place = s.place as unknown as Record<string, unknown>;
    expect(s.quest).toBe(step); for (const k of who) expect(place[k], k).not.toBeNull();
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  }
  expect(p.errors).toEqual([]);
});

/** Each line names one page or one board of four: which page is marked, which term and whether it was praise, and which of the exam and the letter worked. */
const ROUTES: [string, string, [string, string][], string][] = [
  ['rv_s76a_ink2', 'rv_s76a_forms', [['请给我看看她的报考表', 'app'], ['请把笔试的那一张给我', 'wri'], ['请在报名表上写名字', 'reg'], ['请把分数写在这一张上', 'sco']], 'reg'],
  ['rv_s76b_ink2', 'rv_s76b_feedback', [['期中考试以后，老师表扬了她', '2'], ['期末考试以后，老师批评了她', '0'], ['期末考试以后，老师表扬了她', '1'], ['期中考试以后，老师批评了她', '3']], '0'],
  // The exam and the letter are said both ways round, and either may come first.
  ['rv_s76c_ink2', 'rv_s76c_outcomes', [['考试成功了，寄信失败了', '2'], ['考试失败了，寄信成功了', '3'], ['寄信失败了，可是考试成功了', '0'], ['寄信成功了，可是考试失败了', '2']], '3'],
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


/** Steps that finish a sentence about a scene: what is right, what else is right, and what is not. A wrong one changes nothing, and says why. */
const CHOSEN: [string, [string, string[], string[]][]][] = [
  ['rv_s76c_words', [['表现', [], ['压力', '期末']], ['成功', [], ['表扬', '奖学金']], ['失败', [], ['优秀', '表扬']], ['获得', ['取得'], ['表现']]]],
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
const READ: [string, string[]][] = [['rv_s76a_read', ['written', 'score', 'questions']], ['rv_s76b_read', ['scold', 'praise', 'pressure']], ['rv_s76c_read', ['win', 'achieve', 'excellent']]];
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
    ['rv_s76a_say', [['我想', '我不想'], ['报名参加', '睡觉参加'], ['考试', '聚餐']], ['我想', '报名参加', '考试']],
    ['rv_s76a_say', [['考生', '椅子'], ['看试题', '吃试题'], ['很认真', '很好吃']], ['考生', '看试题', '很认真']],
    ['rv_s76a_say', [['我想看看', '我想吃掉'], ['她的', '包子的'], ['笔试分数', '笔试雨伞']], ['我想看看', '她的', '笔试分数']],
  ],
  [
    ['rv_s76b_say', [['老师', '老虎'], ['今天', '昨天'], ['表扬了她', '批评了她']], ['老师', '今天', '表扬了她']],
    ['rv_s76b_say', [['考试以前', '考试以后'], ['她的压力', '包子的压力'], ['很大', '很香']], ['考试以前', '她的压力', '很大']],
    ['rv_s76b_say', [['考试以后', '睡觉以后'], ['她', '椅子'], ['不紧张了', '很紧张了']], ['考试以后', '她', '不紧张了']],
  ],
  [
    ['rv_s76c_say', [['她的', '包子的'], ['考试', '午饭'], ['成功了', '失败了']], ['她的', '考试', '成功了']],
    ['rv_s76c_say', [['她取得了', '她吃掉了'], ['很好的', '很辣的'], ['成绩', '椅子']], ['她取得了', '很好的', '成绩']],
    ['rv_s76c_say', [['寄信失败了', '寄信成功了'], ['考试', '午睡'], ['没有失败', '也失败了']], ['寄信失败了', '考试', '没有失败']],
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
  ['rv_s76a_signs', 'rv_s76a_hear1', [['我想报名参加汉语比赛', 'signup'], ['他每天都在认真准备高考', 'gaokao'], ['今年参加考试的考生很多', 'crowd'], ['妹妹想报考北京的大学', 'apply']]],
  ['rv_s76a_read', 'rv_s76a_hear2', [['她这次考试的分数很高', 'score'], ['通过笔试后还要参加面试', 'written'], ['今年的数学试题不太难', 'questions']]],
  ['rv_s76b_signs', 'rv_s76b_hear1', [['他正在准备期末考试', 'final'], ['他因为成绩好获得了奖学金', 'award'], ['下周我们有期中考试', 'midterm'], ['第一次上台演讲，我有点儿紧张', 'nervous']]],
  ['rv_s76b_read', 'rv_s76b_hear2', [['老师表扬了认真学习的学生', 'praise'], ['最近工作很忙，他的压力有点儿大', 'pressure'], ['他迟到了，被老师批评了', 'scold']]],
  ['rv_s76c_signs', 'rv_s76c_hear1', [['这次活动办得非常成功', 'success'], ['不要害怕失败，继续努力吧', 'fail'], ['他今天在比赛中表现得很好', 'perform']]],
  ['rv_s76c_read', 'rv_s76c_hear2', [['她是一名非常优秀的外语老师', 'excellent'], ['她通过努力获得了比赛第一名', 'win'], ['他在这次比赛中取得了好成绩', 'achieve']]],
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

for (const [from, step] of [['rv_s76a_signs', 'rv_s76a_hear1'], ['rv_s76a_read', 'rv_s76a_hear2'], ['rv_s76a_ink2', 'rv_s76a_forms'], ['rv_s76a_ink2', 'rv_s76a_pig'], ['rv_s76b_signs', 'rv_s76b_hear1'], ['rv_s76b_read', 'rv_s76b_hear2'], ['rv_s76b_ink2', 'rv_s76b_feedback'], ['rv_s76b_award', 'rv_s76b_pig'], ['rv_s76c_signs', 'rv_s76c_hear1'], ['rv_s76c_read', 'rv_s76c_hear2'], ['rv_s76c_ink2', 'rv_s76c_outcomes'], ['rv_s76c_write', 'rv_s76c_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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

/** One paper of four: it asks for no word, so it counts for none, and a wrong one says why. */
for (const [from, step, ids, right, line, wrong] of [['rv_s76b_feedback', 'rv_s76b_award', ['mid', 'fin', 'award', 'rule'], 'award', '奖学金是给她的', 'con dấu đỏ'], ['rv_s76c_words', 'rv_s76c_cert', ['man', 'rui', 'an', 'yu'], 'rui', '这一张是小瑞的', 'Tên trên tấm này']] as const) test(`${step}: only the right paper is taken, and it counts for no word`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: from }); await p.until(step, 30); await p.wait(40);
  const s = await p.state(), before = await kept(page, 'picnic');
  expect(s.kind).toBeFalsy(); expect(s.targets.map(t => [t.id, t.right])).toEqual(ids.map(id => [id, id === right]));
  for (const id of ids.filter(i => i !== right)) { await pick(p, id); await p.wait(20); expect((await p.state()).solved).toBe(false); expect(await page.locator('#msg').innerText()).toContain(wrong); await p.wait(200); }
  await pick(p, right); await p.wait(40);
  expect((await p.state()).solved).toBe(true); expect((await spoken(page)).at(-1)).toContain(line);
  const after = await kept(page, 'picnic'); expect(after.words).toEqual(before.words); expect(after.skills).toEqual(before.skills);
  expect(p.errors).toEqual([]);
});

/** The last chapter ends on the true result, and the post and the exam stay two things. */
test('rv_s76c_film: the old examiner says she passed, and the end can be played again', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'rv_s76c_pig' }); await p.until('rv_s76c_film', 30); await p.wait(60);
  expect((await spoken(page)).some(e => e.includes('她通过了考试'))).toBe(true);
  await p.until('rv_s76c_end', 10); await p.wait(120);
  expect((await spoken(page)).some(e => e.includes('我现在做的是分信的机器'))).toBe(true);
  expect(p.errors).toEqual([]);
});

checkSight([
  ['rv_s76a_intro', ['examiner', 'graduate']], ['rv_s76a_end', ['examiner', 'graduate']],
  ['rv_s76b_intro', ['examiner', 'graduate']], ['rv_s76b_end', ['examiner', 'graduate']],
  ['rv_s76c_intro', ['examiner', 'graduate']], ['rv_s76c_film', ['examiner', 'graduate']], ['rv_s76c_end', ['examiner', 'graduate']],
]);
