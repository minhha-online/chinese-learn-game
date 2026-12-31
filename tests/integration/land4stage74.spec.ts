// Stage 74, The child after the bell (design/stage-74-plan.md), played in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(240_000);
const A = ['教师', '课堂', '课程', '教学', '教育', '师生', '家长'], B = ['点名', '入学', '学院', '学费', '寒假', '暑假', '功课'], C = ['预习', '自习', '自学', '基础', '基本', '知识'];
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 74', first: 'rv_s74a_intro', last: 'rv_s74a_end', words: A,
    steps: ['rv_s74a_teach1', 'rv_s74a_signs', 'rv_s74a_hear1', 'rv_s74a_ink1', 'rv_s74a_teach2', 'rv_s74a_read', 'rv_s74a_hear2', 'rv_s74a_say', 'rv_s74a_ink2', 'rv_s74a_voices', 'rv_s74a_pig'],
    serve: [], lies: ['rv_s74a_hear1', 'rv_s74a_hear2', 'rv_s74a_voices', 'rv_s74a_pig'], tap: ['rv_s74a_signs', 'rv_s74a_hear1', 'rv_s74a_read', 'rv_s74a_hear2', 'rv_s74a_say', 'rv_s74a_voices', 'rv_s74a_pig'], wrong: 18,
  },
  {
    n: 'the second chapter of Stage 74', first: 'rv_s74b_intro', last: 'rv_s74b_end', words: B,
    steps: ['rv_s74b_teach1', 'rv_s74b_signs', 'rv_s74b_hear1', 'rv_s74b_ink1', 'rv_s74b_teach2', 'rv_s74b_read', 'rv_s74b_hear2', 'rv_s74b_say', 'rv_s74b_ink2', 'rv_s74b_register', 'rv_s74b_album', 'rv_s74b_slips', 'rv_s74b_silent', 'rv_s74b_pig'],
    serve: [], lies: ['rv_s74b_hear1', 'rv_s74b_hear2', 'rv_s74b_register', 'rv_s74b_slips', 'rv_s74b_pig'], tap: ['rv_s74b_signs', 'rv_s74b_hear1', 'rv_s74b_read', 'rv_s74b_hear2', 'rv_s74b_say', 'rv_s74b_register', 'rv_s74b_album', 'rv_s74b_slips', 'rv_s74b_silent', 'rv_s74b_pig'], wrong: 18,
  },
  {
    n: 'the third chapter of Stage 74', first: 'rv_s74c_intro', last: 'rv_s74c_end', words: C,
    steps: ['rv_s74c_teach1', 'rv_s74c_signs', 'rv_s74c_hear1', 'rv_s74c_ink1', 'rv_s74c_teach2', 'rv_s74c_read', 'rv_s74c_hear2', 'rv_s74c_say', 'rv_s74c_ink2', 'rv_s74c_pages', 'rv_s74c_notebooks', 'rv_s74c_compare', 'rv_s74c_pig', 'rv_s74c_film'],
    serve: [], lies: ['rv_s74c_hear1', 'rv_s74c_hear2', 'rv_s74c_notebooks', 'rv_s74c_pig'], tap: ['rv_s74c_signs', 'rv_s74c_hear1', 'rv_s74c_read', 'rv_s74c_hear2', 'rv_s74c_say', 'rv_s74c_pages', 'rv_s74c_notebooks', 'rv_s74c_compare', 'rv_s74c_pig'], wrong: 18,
  },
];
CHAPTERS.forEach(checkChapter);

/** Stage 73 is not linked yet: the first chapter opens by itself until it is. */
const CHAPTER_IDS = [
  ['rv_s74a_intro', 'rv_s74a_intro', 'rv_s74a_end', ['hsk4_0349', 'hsk4_0431', 'hsk4_0426', 'hsk4_0352', 'hsk4_0353', 'hsk4_0665', 'hsk4_0364']],
  ['rv_s74a_end', 'rv_s74b_intro', 'rv_s74b_end', ['hsk4_0151', 'hsk4_0622', 'hsk4_0835', 'hsk4_0834', 'hsk4_0287', 'hsk4_0688', 'hsk4_0253']],
  ['rv_s74b_end', 'rv_s74c_intro', 'rv_s74c_end', ['hsk4_0909', 'hsk4_0978', 'hsk4_0981', 'hsk4_0367', 'hsk4_0365', 'hsk4_0950']],
] as const;

for (const [prev, start, end, ids] of CHAPTER_IDS) test(`${prev} leads on to ${start} -> ${end}, every word gets reading, listening and writing turns${end === 'rv_s74c_end' ? ', and it replays' : ''}`, async ({ page }) => {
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
  if (end === 'rv_s74c_end') {
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('rv_s74a_intro');
  }
  expect(p.errors).toEqual([]);
});

for (const [step, who] of [['rv_s74a_end', ['principal', 'teacher']], ['rv_s74b_end', ['keeper', 'teacher']], ['rv_s74c_end', ['keeper', 'teacher']]] as const) test(`after a reload at ${step}, the checkpoint is still there`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (let i = 0; i < 2; i++) {
    await p.wait(50); const s = await p.state(), place = s.place as unknown as Record<string, unknown>;
    expect(s.quest).toBe(step); for (const k of who) expect(place[k], k).not.toBeNull();
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  }
  expect(p.errors).toEqual([]);
});

/** Each line names one of four: whose voice, which piece of the register, which slip and which notebook. */
const ROUTES: [string, string, [string, string][], string][] = [
  ['rv_s74a_ink2', 'rv_s74a_voices', [['请找那位教师的声音', 'teacher'], ['请找那位家长的声音', 'parent'], ['请找在课堂上回答的声音', 'pupil'], ['请找管教学的校长', 'head']], 'head'],
  // The pieces and the notebooks change places between two askings: the number of the place that is right changes with them.
  ['rv_s74b_ink2', 'rv_s74b_register', [['王同学是今年九月入学的', '2'], ['李同学的学费已经交了', '0'], ['张同学暑假也在学院学习', '3'], ['寒假里，有个学生交了功课', '1']], '0'],
  ['rv_s74b_album', 'rv_s74b_slips', [['请拿交学费的那张纸', 'fee'], ['请拿暑假的那张纸', 'summer'], ['请拿寒假的那张纸', 'winter']], 'enrol'],
  ['rv_s74c_pages', 'rv_s74c_notebooks', [['请把预习的本子放在下面', '1'], ['请把自习的本子放在下面', '3'], ['请把自学的本子放在下面', '0'], ['请把写知识的本子放在下面', '2']], '0'],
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

/** A silent tape is no proof that somebody was away: only "I don't know yet" is right, and it counts for no word. */
test('rv_s74b_silent: a missing recording is never proof of absence', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'rv_s74b_slips' }); await p.until('rv_s74b_silent'); await p.wait(40);
  const s = await p.state(), before = await kept(page, 'picnic');
  expect(s.kind).toBeFalsy(); expect(s.targets.map(t => [t.id, t.right])).toEqual([['gone', false], ['here', false], ['unsure', true]]);
  for (const id of ['gone', 'here']) { await pick(p, id); await p.wait(20); expect((await p.state()).solved).toBe(false); expect(await page.locator('#msg').innerText()).toContain('Chưa đủ'); await p.wait(240); }
  await pick(p, 'unsure'); await p.wait(40);
  expect((await p.state()).solved).toBe(true); expect((await spoken(page)).at(-1)).toContain('现在还不知道她在不在');
  const after = await kept(page, 'picnic'); expect(after.words).toEqual(before.words); expect(after.skills).toEqual(before.skills);
  await p.until('rv_s74b_pig'); expect(p.errors).toEqual([]);
});

/** The second tape and the register differ in one line. It asks for no word, so it counts for none. */
test('rv_s74c_compare: only the line that differs is right, and it counts for no word', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'rv_s74c_notebooks' }); await p.until('rv_s74c_compare'); await p.wait(40);
  const s = await p.state(), before = await kept(page, 'picnic');
  expect(s.kind).toBeFalsy(); expect(s.targets.map(t => [t.id, t.right])).toEqual([['a', false], ['b', false], ['c', true], ['d', false]]);
  await pick(p, 'a'); await p.wait(20); expect((await p.state()).solved).toBe(false); expect(await page.locator('#msg').innerText()).toContain('giống hệt nhau'); await p.wait(240);
  await pick(p, 'c'); await p.wait(40);
  expect((await p.state()).solved).toBe(true); expect((await spoken(page)).at(-1)).toContain('她说在，老师写了不在');
  const after = await kept(page, 'picnic'); expect(after.words).toEqual(before.words); expect(after.skills).toEqual(before.skills);
  await p.until('rv_s74c_pig'); expect(p.errors).toEqual([]);
});

/** Steps that finish a sentence about a scene: what is right and what is not. A wrong one changes nothing, and says why. */
const CHOSEN: [string, [string, string[], string[]][]][] = [
  ['rv_s74b_album', [['点名', [], ['学院', '入学']], ['入学', [], ['寒假', '点名']], ['学费', [], ['暑假', '学院']], ['暑假', [], ['功课', '学费']]]],
  ['rv_s74c_pages', [['预习', [], ['点名', '寒假']], ['基础', [], ['知识', '功课']], ['知识', [], ['基础', '学费']], ['自学', [], ['点名', '入学']]]],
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
const READ: [string, string[]][] = [['rv_s74a_read', ['educate', 'bond', 'meeting']], ['rv_s74b_read', ['winter', 'summer', 'homework']], ['rv_s74c_read', ['facts', 'books', 'pinyin']]];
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
    ['rv_s74a_say', [['这位教师', '这只猫'], ['教', '吃'], ['汉语课程', '包子课程']], ['这位教师', '教', '汉语课程']],
    ['rv_s74a_say', [['大家', '椅子'], ['在课堂上', '在河里'], ['很认真', '很生气']], ['大家', '在课堂上', '很认真']],
    ['rv_s74a_say', [['家长', '月亮'], ['应该重视', '应该吃掉'], ['孩子的教育', '包子的教育']], ['家长', '应该重视', '孩子的教育']],
  ],
  [
    ['rv_s74b_say', [['上课前', '睡觉前'], ['老师先', '大树先'], ['点名', '唱歌']], ['上课前', '老师先', '点名']],
    ['rv_s74b_say', [['我们要', '椅子要'], ['按时交', '按时吃'], ['学费', '学校']], ['我们要', '按时交', '学费']],
    ['rv_s74b_say', [['暑假', '寒假'], ['我打算', '鱼打算'], ['去海边旅游', '去海里上课']], ['暑假', '我打算', '去海边旅游']],
  ],
  [
    ['rv_s74c_say', [['上课前', '下课后'], ['我们要', '包子要'], ['预习课文', '预习午饭']], ['上课前', '我们要', '预习课文']],
    ['rv_s74c_say', [['多读书', '多睡觉'], ['可以学到', '可以丢掉'], ['很多知识', '很多石头']], ['多读书', '可以学到', '很多知识']],
    ['rv_s74c_say', [['他', '猫'], ['工作后', '起床前'], ['一直在自学中文', '一直在吃中文']], ['他', '工作后', '一直在自学中文']],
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
  ['rv_s74a_signs', 'rv_s74a_hear1', [['这学期的汉语课程很有趣', 'course'], ['她毕业后成为了一名中学教师', 'teacher'], ['这位老师的教学方法很有趣', 'method'], ['大家在课堂上都很认真', 'class']]],
  ['rv_s74a_read', 'rv_s74a_hear2', [['星期五下午学校要开家长会', 'meeting'], ['这所学校的师生关系非常好', 'bond'], ['父母应该重视孩子的教育', 'educate']]],
  ['rv_s74b_signs', 'rv_s74b_hear1', [['我表姐在北京的一所语言学院学习', 'college'], ['新学期开始了，大家要按时交学费', 'tuition'], ['上课前，老师先给大家点名', 'rollcall'], ['新生必须按规定办理入学手续', 'enroll']]],
  ['rv_s74b_read', 'rv_s74b_hear2', [['今年暑假我打算去海边旅游', 'summer'], ['孩子们晚饭后先做功课再睡觉', 'homework'], ['今年寒假我打算回老家看爷爷', 'winter']]],
  ['rv_s74c_signs', 'rv_s74c_hear1', [['他工作后一直在自学中文', 'selftaught'], ['上课前我们要预习课文', 'preview'], ['晚上我在教室里自习了两个小时', 'evening']]],
  ['rv_s74c_read', 'rv_s74c_hear2', [['多读书可以学到很多知识', 'books'], ['学好拼音能为汉语打好基础', 'pinyin'], ['我们已经了解了基本情况', 'facts']]],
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

for (const [from, step] of [['rv_s74a_signs', 'rv_s74a_hear1'], ['rv_s74a_read', 'rv_s74a_hear2'], ['rv_s74a_ink2', 'rv_s74a_voices'], ['rv_s74a_ink2', 'rv_s74a_pig'], ['rv_s74b_signs', 'rv_s74b_hear1'], ['rv_s74b_read', 'rv_s74b_hear2'], ['rv_s74b_ink2', 'rv_s74b_register'], ['rv_s74b_album', 'rv_s74b_slips'], ['rv_s74b_album', 'rv_s74b_pig'], ['rv_s74c_signs', 'rv_s74c_hear1'], ['rv_s74c_read', 'rv_s74c_hear2'], ['rv_s74c_pages', 'rv_s74c_notebooks'], ['rv_s74c_pages', 'rv_s74c_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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
  ['rv_s74a_intro', ['teacher', 'an']], ['rv_s74a_end', ['principal', 'teacher']],
  ['rv_s74b_intro', ['teacher', 'keeper']], ['rv_s74b_end', ['keeper', 'teacher']],
  ['rv_s74c_intro', ['teacher', 'an']], ['rv_s74c_film', ['teacher', 'keeper']], ['rv_s74c_end', ['keeper', 'teacher']],
]);
