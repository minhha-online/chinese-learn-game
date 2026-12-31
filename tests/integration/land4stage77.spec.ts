// Stage 77, An interview with a machine (design/stage-77-plan.md), played in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(240_000);
const A = ['毕业', '毕业生', '本科', '硕士', '博士', '研究生', '教授'], B = ['研究', '专业', '职业', '招聘', '应聘', '面试', '能力'], C = ['经验', '经历', '当', '理想', '梦想', '将来'];
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 77', first: 'rv_s77a_intro', last: 'rv_s77a_end', words: A,
    steps: ['rv_s77a_teach1', 'rv_s77a_signs', 'rv_s77a_hear1', 'rv_s77a_ink1', 'rv_s77a_teach2', 'rv_s77a_read', 'rv_s77a_hear2', 'rv_s77a_say', 'rv_s77a_ink2', 'rv_s77a_seats', 'rv_s77a_pig'],
    serve: [], lies: ['rv_s77a_hear1', 'rv_s77a_hear2', 'rv_s77a_seats', 'rv_s77a_pig'], tap: ['rv_s77a_signs', 'rv_s77a_hear1', 'rv_s77a_read', 'rv_s77a_hear2', 'rv_s77a_say', 'rv_s77a_seats', 'rv_s77a_pig'], wrong: 18,
  },
  {
    n: 'the second chapter of Stage 77', first: 'rv_s77b_intro', last: 'rv_s77b_end', words: B,
    steps: ['rv_s77b_teach1', 'rv_s77b_signs', 'rv_s77b_hear1', 'rv_s77b_ink1', 'rv_s77b_teach2', 'rv_s77b_read', 'rv_s77b_hear2', 'rv_s77b_say', 'rv_s77b_ink2', 'rv_s77b_walk', 'rv_s77b_fault', 'rv_s77b_pig'],
    serve: [], lies: ['rv_s77b_hear1', 'rv_s77b_hear2', 'rv_s77b_pig'], tap: ['rv_s77b_signs', 'rv_s77b_hear1', 'rv_s77b_read', 'rv_s77b_hear2', 'rv_s77b_say', 'rv_s77b_walk', 'rv_s77b_pig'], wrong: 18,
  },
  {
    n: 'the third chapter of Stage 77', first: 'rv_s77c_intro', last: 'rv_s77c_end', words: C,
    steps: ['rv_s77c_teach1', 'rv_s77c_signs', 'rv_s77c_hear1', 'rv_s77c_ink1', 'rv_s77c_teach2', 'rv_s77c_read', 'rv_s77c_hear2', 'rv_s77c_say', 'rv_s77c_ink2', 'rv_s77c_sides', 'rv_s77c_wish', 'rv_s77c_pig'],
    serve: [], lies: ['rv_s77c_hear1', 'rv_s77c_hear2', 'rv_s77c_sides', 'rv_s77c_pig'], tap: ['rv_s77c_signs', 'rv_s77c_hear1', 'rv_s77c_read', 'rv_s77c_hear2', 'rv_s77c_say', 'rv_s77c_sides', 'rv_s77c_pig'], wrong: 16,
  },
];
CHAPTERS.forEach(checkChapter);

/** Stage 76 is not linked yet: the first chapter opens by itself until it is. */
const CHAPTER_IDS = [
  ['rv_s77a_intro', 'rv_s77a_intro', 'rv_s77a_end', ['hsk4_0038', 'hsk4_0039', 'hsk4_0025', 'hsk4_0697', 'hsk4_0042', 'hsk4_0850', 'hsk4_0350']],
  ['rv_s77a_end', 'rv_s77b_intro', 'rv_s77b_end', ['hsk4_0849', 'hsk4_0968', 'hsk4_0952', 'hsk4_0922', 'hsk4_0868', 'hsk4_0507', 'hsk4_0531']],
  ['rv_s77b_end', 'rv_s77c_intro', 'rv_s77c_end', ['hsk4_0391', 'hsk4_0386', 'hsk4_0124', 'hsk4_0483', 'hsk4_0504', 'hsk4_0333']],
] as const;

for (const [prev, start, end, ids] of CHAPTER_IDS) test(`${prev} leads on to ${start} -> ${end}, every word gets reading, listening and writing turns${end === 'rv_s77c_end' ? ', and it replays' : ''}`, async ({ page }) => {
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
  if (end === 'rv_s77c_end') {
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('rv_s77a_intro');
  }
  expect(p.errors).toEqual([]);
});

for (const step of ['rv_s77a_end', 'rv_s77b_end', 'rv_s77c_end']) test(`after a reload at ${step}, the checkpoint is still there`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (let i = 0; i < 2; i++) {
    await p.wait(50); const s = await p.state(), place = s.place as unknown as Record<string, unknown>;
    expect(s.quest).toBe(step); expect(place.graduate).not.toBeNull(); expect(place.professor).not.toBeNull();
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  }
  expect(p.errors).toEqual([]);
});

/** The machine can be watched sorting again, and the letter that it throws can be heard again. */
test('rv_s77b_fault: the letter goes to sea again on B', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'rv_s77b_walk' }); await p.until('rv_s77b_fault'); await p.wait(300);
  const sea = async (): Promise<number> => (await spoken(page)).filter(e => e.includes('寄到大海')).length;
  const before = await sea(); expect(before).toBeGreaterThanOrEqual(1);
  await p.key('KeyB'); await p.wait(30);
  expect(await sea()).toBeGreaterThan(before); expect((await p.state()).quest).toBe('rv_s77b_fault'); expect(p.errors).toEqual([]);
});

/** Whatever job is chosen, it goes on, nothing is marked wrong and no word of the chapter is counted. */
for (const hz of ['医生', '老师', '厨师', '司机']) test(`rv_s77c_wish: ${hz} may be chosen, and nothing is scored`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'rv_s77c_sides' }); await p.until('rv_s77c_wish'); await p.wait(60);
  const s = await p.state(), before = (await kept(page, 'picnic')).words;
  expect(s.targets.map(t => t.id).sort()).toEqual(['医生', '厨师', '司机', '老师'].sort());
  await pick(p, hz); await p.wait(120);
  const after = await p.state();
  expect(after).toMatchObject({ solved: true, miss: 0 }); expect((await spoken(page)).at(-1)).toContain(`我想当${hz}`);
  expect((await kept(page, 'picnic')).words).toEqual(before); expect(p.errors).toEqual([]);
});

/** Each line names one chair or one shelf of four. */
const ROUTES: [string, string, [string, string][], string][] = [
  ['rv_s77a_ink2', 'rv_s77a_seats', [['请硕士坐在这儿', 'master'], ['请教授坐在这儿', 'prof'], ['请本科毕业生坐在这儿', 'bach'], ['请博士坐在这儿', 'phd']], 'bach'],
  ['rv_s77c_ink2', 'rv_s77c_sides', [['我的梦想是让每个人都能看懂信', 'dream'], ['我修过三年电脑', 'work'], ['将来我要当一名老师', 'role'], ['那次送信的经历', 'trip']], 'work'],
];
for (const [from, step, calls, off] of ROUTES) test(`${step}: what is heard names one of four, and a wrong one changes nothing`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: from }); await p.until(step);
  for (const [n, [zh, id]] of calls.entries()) {
    await p.wait(60); expect((await spoken(page)).at(-1)).toContain(zh); expect((await p.state()).targets.find(t => t.right)!.id).toBe(id);
    if (!n) { await pick(p, off); await p.wait(20); expect((await page.locator('#msg').innerText()).length).toBeGreaterThan(30); expect((await p.state()).miss).toBe(1); await p.wait(200); expect((await p.state()).targets.find(t => t.right)!.id).toBe(id); }
    await pick(p, id); await p.wait(220);
  }
  expect((await p.state()).solved).toBe(true); expect(p.errors).toEqual([]);
});

/** Steps that finish a job notice: a wrong choice changes nothing, and says why. */
const CHOSEN: [string, [string, string[], string[]][]][] = [
  ['rv_s77b_walk', [['招聘', [], ['毕业', '面试']], ['专业', [], ['职业', '经理']], ['职业', [], ['能力', '专业']], ['能力', [], ['招聘', '研究']]]],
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

/** Reading steps: a note in Chinese only, and one of four pictures. */
const READ: [string, string[]][] = [['rv_s77a_read', ['post', 'prof', 'phd']], ['rv_s77b_read', ['apply', 'talk', 'power']], ['rv_s77c_read', ['dream', 'future', 'ideal']]];
for (const [step, want] of READ) test(`${step}: each note fits one of the four pictures, and a wrong one says why`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  await p.wait(40); await pick(p, want[1]); await p.wait(20);
  expect(await p.state()).toMatchObject({ solved: false, miss: 1 }); expect((await page.locator('#msg').innerText()).length).toBeGreaterThan(20);
  for (const id of want) { await p.wait(230); const s = await p.state(); expect(s.targets.find(t => t.right)!.id).toBe(id); await pick(p, id); }
  await p.wait(20); expect((await p.state()).solved).toBe(true); expect(p.errors).toEqual([]);
});

/** Order-building steps: every wrong combination gets its own distinct gag, only the right order advances. */
const BUILT: [string, string[][], string[]][][] = [
  [
    ['rv_s77a_say', [['这位教授', '这个包子'], ['下个星期', '去年'], ['来上课', '来睡觉']], ['这位教授', '下个星期', '来上课']],
    ['rv_s77a_say', [['我哥哥', '我鞋子'], ['正在读', '正在吃'], ['博士', '饺子']], ['我哥哥', '正在读', '博士']],
    ['rv_s77a_say', [['大学毕业后', '大雨停了后'], ['他考上了', '他吃掉了'], ['研究生', '大老虎']], ['大学毕业后', '他考上了', '研究生']],
  ],
  [
    ['rv_s77b_say', [['这家公司', '这只小猫'], ['正在招聘', '正在洗澡'], ['新人', '新袜子']], ['这家公司', '正在招聘', '新人']],
    ['rv_s77b_say', [['她明天', '她昨天'], ['要去', '要吃'], ['应聘', '游泳']], ['她明天', '要去', '应聘']],
    ['rv_s77b_say', [['他的工作能力', '他的大鞋子'], ['很强', '很甜']], ['他的工作能力', '很强']],
  ],
  [
    ['rv_s77c_say', [['她有', '她吃'], ['很多', '很酸'], ['工作经验', '工作包子']], ['她有', '很多', '工作经验']],
    ['rv_s77c_say', [['我以后', '我睡醒以后'], ['想当', '想吃'], ['一名医生', '一个苹果']], ['我以后', '想当', '一名医生']],
    ['rv_s77c_say', [['你将来', '你昨天'], ['想做', '想卖'], ['什么工作', '什么饺子']], ['你将来', '想做', '什么工作']],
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
  ['rv_s77a_signs', 'rv_s77a_hear1', [['她读的是电脑硕士', 'master'], ['我姐姐明年大学毕业', 'grad'], ['他去年本科毕业了', 'bach'], ['今年有很多大学毕业生找工作', 'grads']]],
  ['rv_s77a_read', 'rv_s77a_hear2', [['这位教授下个星期要来', 'prof'], ['我哥哥正在读博士', 'phd'], ['考上了研究生', 'post']]],
  ['rv_s77b_signs', 'rv_s77b_hear1', [['医生是我喜欢的职业', 'job'], ['研究这个问题的原因', 'study'], ['招聘新人', 'hire'], ['学什么专业', 'major']]],
  ['rv_s77b_read', 'rv_s77b_hear2', [['他的工作能力很强', 'power'], ['那家公司应聘', 'apply'], ['参加面试', 'talk']]],
  ['rv_s77c_signs', 'rv_s77c_hear1', [['难忘的经历', 'trip'], ['我以后想当一名医生', 'role'], ['翻译工作经验', 'exp']]],
  ['rv_s77c_read', 'rv_s77c_hear2', [['你将来想做什么工作', 'future'], ['我的理想是当一名医生', 'ideal'], ['我的梦想是成为一名医生', 'dream']]],
];
for (const [from, step, calls] of MEANT) test(`${step}: each line that is heard matches one of four pictures`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: from });
  await p.until(step);
  for (const [zh, id] of calls) {
    await p.wait(60); const s = await p.state();
    expect((await spoken(page)).at(-1)).toContain(zh); expect(s.targets.length).toBe(4); expect(s.targets.find(t => t.right)!.id).toBe(id);
    await pick(p, id); await p.wait(220);
  }
  expect(await p.state()).toMatchObject({ solved: true, miss: 0 });
});

for (const [from, step] of [['rv_s77a_signs', 'rv_s77a_hear1'], ['rv_s77a_read', 'rv_s77a_hear2'], ['rv_s77a_ink2', 'rv_s77a_seats'], ['rv_s77a_ink2', 'rv_s77a_pig'], ['rv_s77b_signs', 'rv_s77b_hear1'], ['rv_s77b_read', 'rv_s77b_hear2'], ['rv_s77b_walk', 'rv_s77b_pig'], ['rv_s77c_signs', 'rv_s77c_hear1'], ['rv_s77c_read', 'rv_s77c_hear2'], ['rv_s77c_ink2', 'rv_s77c_sides'], ['rv_s77c_ink2', 'rv_s77c_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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
  ['rv_s77a_intro', ['graduate', 'professor']], ['rv_s77a_end', ['graduate', 'professor']],
  ['rv_s77b_intro', ['graduate', 'professor']], ['rv_s77b_fault', ['graduate', 'professor']], ['rv_s77b_end', ['graduate', 'professor']],
  ['rv_s77c_intro', ['graduate', 'professor']], ['rv_s77c_wish', []], ['rv_s77c_end', ['graduate', 'professor']],
]);
