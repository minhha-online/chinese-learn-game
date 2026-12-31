// Stage 75, Two ways to say home (design/stage-75-plan.md), played in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(240_000);
const A = ['普通话', '口语', '听力', '语法', '词语', '文字', '翻译'], B = ['交流', '流利', '答', '答案', '举例', '例如', '例子'], C = ['解释', '理解', '仅', '仅仅', '区别', '说法'];
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 75', first: 'rv_s75a_intro', last: 'rv_s75a_end', words: A,
    steps: ['rv_s75a_teach1', 'rv_s75a_signs', 'rv_s75a_hear1', 'rv_s75a_ink1', 'rv_s75a_teach2', 'rv_s75a_read', 'rv_s75a_hear2', 'rv_s75a_say', 'rv_s75a_ink2', 'rv_s75a_sides', 'rv_s75a_pig'],
    serve: [], lies: ['rv_s75a_hear1', 'rv_s75a_hear2', 'rv_s75a_sides', 'rv_s75a_pig'], tap: ['rv_s75a_signs', 'rv_s75a_hear1', 'rv_s75a_read', 'rv_s75a_hear2', 'rv_s75a_say', 'rv_s75a_sides', 'rv_s75a_pig'], wrong: 18,
  },
  {
    n: 'the second chapter of Stage 75', first: 'rv_s75b_intro', last: 'rv_s75b_end', words: B,
    steps: ['rv_s75b_teach1', 'rv_s75b_signs', 'rv_s75b_hear1', 'rv_s75b_ink1', 'rv_s75b_teach2', 'rv_s75b_read', 'rv_s75b_hear2', 'rv_s75b_say', 'rv_s75b_ink2', 'rv_s75b_outside', 'rv_s75b_notes', 'rv_s75b_leaves', 'rv_s75b_same', 'rv_s75b_pig'],
    serve: [], lies: ['rv_s75b_hear1', 'rv_s75b_hear2', 'rv_s75b_outside', 'rv_s75b_leaves', 'rv_s75b_pig'], tap: ['rv_s75b_signs', 'rv_s75b_hear1', 'rv_s75b_read', 'rv_s75b_hear2', 'rv_s75b_say', 'rv_s75b_outside', 'rv_s75b_notes', 'rv_s75b_leaves', 'rv_s75b_same', 'rv_s75b_pig'], wrong: 18,
  },
  {
    n: 'the third chapter of Stage 75', first: 'rv_s75c_intro', last: 'rv_s75c_end', words: C,
    steps: ['rv_s75c_teach1', 'rv_s75c_signs', 'rv_s75c_hear1', 'rv_s75c_ink1', 'rv_s75c_teach2', 'rv_s75c_read', 'rv_s75c_hear2', 'rv_s75c_say', 'rv_s75c_ink2', 'rv_s75c_limits', 'rv_s75c_only', 'rv_s75c_join', 'rv_s75c_pig', 'rv_s75c_film'],
    serve: [], lies: ['rv_s75c_hear1', 'rv_s75c_hear2', 'rv_s75c_only', 'rv_s75c_pig'], tap: ['rv_s75c_signs', 'rv_s75c_hear1', 'rv_s75c_read', 'rv_s75c_hear2', 'rv_s75c_say', 'rv_s75c_limits', 'rv_s75c_only', 'rv_s75c_join', 'rv_s75c_pig'], wrong: 18,
  },
];
CHAPTERS.forEach(checkChapter);

/** Stage 74 is not linked yet: the first chapter opens by itself until it is. */
const CHAPTER_IDS = [
  ['rv_s75a_intro', 'rv_s75a_intro', 'rv_s75a_end', ['hsk4_0561', 'hsk4_0439', 'hsk4_0740', 'hsk4_0904', 'hsk4_0101', 'hsk4_0776', 'hsk4_0196']],
  ['rv_s75a_end', 'rv_s75b_intro', 'rv_s75b_end', ['hsk4_0347', 'hsk4_0480', 'hsk4_0111', 'hsk4_0113', 'hsk4_0415', 'hsk4_0477', 'hsk4_0484']],
  ['rv_s75b_end', 'rv_s75c_intro', 'rv_s75c_end', ['hsk4_0372', 'hsk4_0468', 'hsk4_0380', 'hsk4_0395', 'hsk4_0598', 'hsk4_0694']],
] as const;

for (const [prev, start, end, ids] of CHAPTER_IDS) test(`${prev} leads on to ${start} -> ${end}, every word gets reading, listening and writing turns${end === 'rv_s75c_end' ? ', and it replays' : ''}`, async ({ page }) => {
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
  if (end === 'rv_s75c_end') {
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('rv_s75a_intro');
  }
  expect(p.errors).toEqual([]);
});

for (const [step, who] of [['rv_s75a_end', ['translator', 'keeper']], ['rv_s75b_end', ['teacher', 'translator']], ['rv_s75c_end', ['translator', 'keeper']]] as const) test(`after a reload at ${step}, the checkpoint is still there`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (let i = 0; i < 2; i++) {
    await p.wait(50); const s = await p.state(), place = s.place as unknown as Record<string, unknown>;
    expect(s.quest).toBe(step); for (const k of who) expect(place[k], k).not.toBeNull();
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  }
  expect(p.errors).toEqual([]);
});

/** Each line names one board of four: what goes on which side, which two things stand outside, which sheet, and what is the only one. */
const ROUTES: [string, string, [string, string][], string][] = [
  ['rv_s75a_ink2', 'rv_s75a_sides', [['请把鱼放在口语这边', 'mf'], ['请把学校放在文字这边', 'ps'], ['请把学校放在口语这边', 'ms'], ['请把鱼放在文字这边', 'pf']], 'pf'],
  ['rv_s75b_ink2', 'rv_s75b_outside', [['例如鱼和桥', 'fb'], ['例如鱼和船', 'fo'], ['例如鸟和桥', 'bb']], 'bo'],
  ['rv_s75b_notes', 'rv_s75b_leaves', [['请拿第二题的答案', 'as'], ['请拿第一题的例子', 'ef'], ['请拿第一题的答案', 'af']], 'es'],
  ['rv_s75c_limits', 'rv_s75c_only', [['仅小满一个人会写', 'xo'], ['小满仅仅会写一个字', 'xw'], ['仅老师一个人会写', 'to'], ['老师仅仅会写一个字', 'tw']], 'xw'],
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

/** One meaning in another sentence. It asks for no new word, so it counts for none. */
test('rv_s75b_same: only the sentence with the same meaning is right, and it counts for no word', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'rv_s75b_leaves' }); await p.until('rv_s75b_same'); await p.wait(40);
  const s = await p.state(), before = await kept(page, 'picnic'), said = new Set<string>();
  expect(s.kind).toBeFalsy(); expect(s.targets.map(t => [t.id, t.right])).toEqual([['far', false], ['big', false], ['near', true], ['small', false]]);
  for (const id of ['far', 'big', 'small']) { await pick(p, id); await p.wait(20); expect((await p.state()).solved).toBe(false); said.add(await page.locator('#msg').innerText()); await p.wait(240); }
  expect(said.size).toBe(3);
  await pick(p, 'near'); await p.wait(40);
  expect((await p.state()).solved).toBe(true); expect((await spoken(page)).at(-1)).toContain('走路五分钟就到学校');
  const after = await kept(page, 'picnic'); expect(after.words).toEqual(before.words); expect(after.skills).toEqual(before.skills);
  await p.until('rv_s75b_pig'); expect(p.errors).toEqual([]);
});

/** Both names stay, whichever comes first; a page that strikes one out is wrong. It asks for no word, so it counts for none. */
for (const first of ['fishfirst', 'echofirst']) test(`rv_s75c_join: ${first} keeps both names and is right`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'rv_s75c_only' }); await p.until('rv_s75c_join'); await p.wait(40);
  const s = await p.state(), before = await kept(page, 'picnic');
  expect(s.kind).toBeFalsy(); expect(s.targets.map(t => [t.id, t.right])).toEqual([['nofish', false], ['fishfirst', true], ['noecho', false], ['echofirst', true]]);
  for (const id of ['nofish', 'noecho']) { await pick(p, id); await p.wait(20); expect((await p.state()).solved).toBe(false); expect(await page.locator('#msg').innerText()).toContain('giữ cả hai tên'); await p.wait(240); }
  await pick(p, first); await p.wait(40);
  expect((await p.state()).solved).toBe(true); expect((await spoken(page)).at(-1)).toContain('两个名字，一个家');
  const after = await kept(page, 'picnic'); expect(after.words).toEqual(before.words); expect(after.skills).toEqual(before.skills);
  await p.until('rv_s75c_pig'); expect(p.errors).toEqual([]);
});

/** Steps that finish a sentence about a scene: what is right, what else is right, and what is not. A wrong one changes nothing, and says why. */
const CHOSEN: [string, [string, string[], string[]][]][] = [
  ['rv_s75b_notes', [['答案', [], ['流利', '寒假']], ['流利', [], ['例子', '功课']], ['交流', [], ['答案', '学费']], ['例子', [], ['交流', '流利']]]],
  ['rv_s75c_limits', [['解释', [], ['区别', '仅仅']], ['仅', ['仅仅'], ['说法']], ['区别', [], ['理解', '解释']], ['说法', [], ['仅仅', '理解']]]],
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
const READ: [string, string[]][] = [['rv_s75a_read', ['text', 'translate', 'term']], ['rv_s75b_read', ['such', 'sample', 'show']], ['rv_s75c_read', ['saying', 'differ', 'months']]];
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
    ['rv_s75a_say', [['她的普通话', '她的葡萄酒'], ['说得', '卖得'], ['很标准', '很新鲜']], ['她的普通话', '说得', '很标准']],
    ['rv_s75a_say', [['我们每天', '我们一百年'], ['练习', '不要'], ['口语和听力', '饼干和汽水']], ['我们每天', '练习', '口语和听力']],
    ['rv_s75a_say', [['请帮我', '请别'], ['翻译', '打扫'], ['这个词语', '这个月亮']], ['请帮我', '翻译', '这个词语']],
  ],
  [
    ['rv_s75b_say', [['她', '她的椅子'], ['答得', '睡得'], ['很流利', '很香']], ['她', '答得', '很流利']],
    ['rv_s75b_say', [['请你', '请冰箱'], ['举例', '唱歌'], ['说明一下', '休息一下']], ['请你', '举例', '说明一下']],
    ['rv_s75b_say', [['请把答案', '请把月饼'], ['写在', '丢在'], ['纸上', '雪上']], ['请把答案', '写在', '纸上']],
  ],
  [
    ['rv_s75c_say', [['请你', '请鱼'], ['再解释', '再跳'], ['一遍', '一年']], ['请你', '再解释', '一遍']],
    ['rv_s75c_say', [['这两种说法', '这两个盘子'], ['都', '都不'], ['对', '饿']], ['这两种说法', '都', '对']],
    ['rv_s75c_say', [['谢谢你', '谢谢桌子'], ['理解', '检查'], ['我', '我的鞋']], ['谢谢你', '理解', '我']],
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
  ['rv_s75a_signs', 'rv_s75a_hear1', [['她每天都跟中国朋友练习口语', 'spoken'], ['这个句子的语法很清楚', 'grammar'], ['她的普通话说得很标准', 'mandarin'], ['我每天练习半小时听力', 'listening']]],
  ['rv_s75a_read', 'rv_s75a_hear2', [['你能帮我把这段话翻译成中文吗', 'translate'], ['这本书的文字很简单', 'text'], ['请解释一下这个词语的意思', 'term']]],
  ['rv_s75b_signs', 'rv_s75b_hear1', [['大家经常在一起交流学习经验', 'exchange'], ['他答对了老师问的所有问题', 'reply'], ['她的英语说得非常流利', 'fluent'], ['请把你的答案写在纸上', 'solution']]],
  ['rv_s75b_read', 'rv_s75b_hear2', [['老师举了一个很容易懂的例子', 'sample'], ['你能举例说明一下吗', 'show'], ['我喜欢运动，例如跑步和游泳', 'such']]],
  ['rv_s75c_signs', 'rv_s75c_hear1', [['谢谢你一直这么理解我', 'understand'], ['你能再解释一遍这个问题吗', 'explain'], ['从这里走路仅需要五分钟', 'five']]],
  ['rv_s75c_read', 'rv_s75c_hear2', [['这两个词有什么区别', 'differ'], ['他来中国仅仅三个月，汉语就不错了', 'months'], ['我不太同意他的这种说法', 'saying']]],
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

for (const [from, step] of [['rv_s75a_signs', 'rv_s75a_hear1'], ['rv_s75a_read', 'rv_s75a_hear2'], ['rv_s75a_ink2', 'rv_s75a_sides'], ['rv_s75a_ink2', 'rv_s75a_pig'], ['rv_s75b_signs', 'rv_s75b_hear1'], ['rv_s75b_read', 'rv_s75b_hear2'], ['rv_s75b_ink2', 'rv_s75b_outside'], ['rv_s75b_notes', 'rv_s75b_leaves'], ['rv_s75b_notes', 'rv_s75b_pig'], ['rv_s75c_signs', 'rv_s75c_hear1'], ['rv_s75c_read', 'rv_s75c_hear2'], ['rv_s75c_limits', 'rv_s75c_only'], ['rv_s75c_limits', 'rv_s75c_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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
  ['rv_s75a_intro', ['translator', 'keeper']], ['rv_s75a_end', ['translator', 'keeper']],
  ['rv_s75b_intro', ['translator', 'teacher']], ['rv_s75b_end', ['teacher', 'translator']],
  ['rv_s75c_intro', ['keeper', 'translator']], ['rv_s75c_film', ['keeper', 'translator']], ['rv_s75c_end', ['translator', 'keeper']],
]);
