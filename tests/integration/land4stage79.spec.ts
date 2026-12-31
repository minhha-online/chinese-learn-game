// Stage 79, A story with two authors (design/stage-79-plan.md), played in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(240_000);
const A = ['小说', '杂志', '文章', '作文', '篇', '读者', '作家'], B = ['作者', '作品', '者', '阅读', '内容', '重点', '积累'], C = ['幅', '获取', '存', '既', '不光', '不仅'];
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 79', first: 'rv_s79a_intro', last: 'rv_s79a_end', words: A,
    steps: ['rv_s79a_teach1', 'rv_s79a_signs', 'rv_s79a_hear1', 'rv_s79a_ink1', 'rv_s79a_teach2', 'rv_s79a_read', 'rv_s79a_hear2', 'rv_s79a_say', 'rv_s79a_ink2', 'rv_s79a_shelf', 'rv_s79a_pig'],
    serve: [], lies: ['rv_s79a_hear1', 'rv_s79a_hear2', 'rv_s79a_shelf', 'rv_s79a_pig'], tap: ['rv_s79a_signs', 'rv_s79a_hear1', 'rv_s79a_read', 'rv_s79a_hear2', 'rv_s79a_say', 'rv_s79a_shelf', 'rv_s79a_pig'], wrong: 18,
  },
  {
    n: 'the second chapter of Stage 79', first: 'rv_s79b_intro', last: 'rv_s79b_end', words: B,
    steps: ['rv_s79b_teach1', 'rv_s79b_signs', 'rv_s79b_hear1', 'rv_s79b_ink1', 'rv_s79b_teach2', 'rv_s79b_read', 'rv_s79b_hear2', 'rv_s79b_say', 'rv_s79b_ink2', 'rv_s79b_byline', 'rv_s79b_margin', 'rv_s79b_pig'],
    serve: [], lies: ['rv_s79b_hear1', 'rv_s79b_hear2', 'rv_s79b_byline', 'rv_s79b_pig'], tap: ['rv_s79b_signs', 'rv_s79b_hear1', 'rv_s79b_read', 'rv_s79b_hear2', 'rv_s79b_say', 'rv_s79b_byline', 'rv_s79b_margin', 'rv_s79b_pig'], wrong: 18,
  },
  {
    n: 'the third chapter of Stage 79', first: 'rv_s79c_intro', last: 'rv_s79c_end', words: C,
    steps: ['rv_s79c_teach1', 'rv_s79c_signs', 'rv_s79c_hear1', 'rv_s79c_ink1', 'rv_s79c_teach2', 'rv_s79c_read', 'rv_s79c_hear2', 'rv_s79c_say', 'rv_s79c_ink2', 'rv_s79c_drawer', 'rv_s79c_pairs', 'rv_s79c_diagram', 'rv_s79c_pig', 'rv_s79c_film'],
    serve: [], lies: ['rv_s79c_hear1', 'rv_s79c_hear2', 'rv_s79c_drawer', 'rv_s79c_pig'], tap: ['rv_s79c_signs', 'rv_s79c_hear1', 'rv_s79c_read', 'rv_s79c_hear2', 'rv_s79c_say', 'rv_s79c_drawer', 'rv_s79c_pairs', 'rv_s79c_diagram', 'rv_s79c_pig'], wrong: 18,
  },
];
CHAPTERS.forEach(checkChapter);

/** Stage 78 is not linked yet: the first chapter opens by itself until it is. */
const CHAPTER_IDS = [
  ['rv_s79a_intro', 'rv_s79a_intro', 'rv_s79a_end', ['hsk4_0808', 'hsk4_0916', 'hsk4_0775', 'hsk4_0994', 'hsk4_0549', 'hsk4_0180', 'hsk4_0989']],
  ['rv_s79a_end', 'rv_s79b_intro', 'rv_s79b_end', ['hsk4_0997', 'hsk4_0991', 'hsk4_0923', 'hsk4_0901', 'hsk4_0527', 'hsk4_0957', 'hsk4_0379']],
  ['rv_s79b_end', 'rv_s79c_intro', 'rv_s79c_end', ['hsk4_0206', 'hsk4_0314', 'hsk4_0106', 'hsk4_0318', 'hsk4_0052', 'hsk4_0054']],
] as const;

for (const [prev, start, end, ids] of CHAPTER_IDS) test(`${prev} leads on to ${start} -> ${end}, every word gets reading, listening and writing turns${end === 'rv_s79c_end' ? ', and it replays' : ''}`, async ({ page }) => {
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
  if (end === 'rv_s79c_end') {
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('rv_s79a_intro');
  }
  expect(p.errors).toEqual([]);
});

for (const [step, who] of [['rv_s79a_end', ['clerk', 'daughter']], ['rv_s79b_end', ['clerk', 'daughter']], ['rv_s79c_end', ['clerk', 'daughter']]] as const) test(`after a reload at ${step}, the checkpoint is still there`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (let i = 0; i < 2; i++) {
    await p.wait(50); const s = await p.state(), place = s.place as unknown as Record<string, unknown>;
    expect(s.quest).toBe(step); for (const k of who) expect(place[k], k).not.toBeNull();
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  }
  expect(p.errors).toEqual([]);
});

/** Each line names one of four: which volume, which drawer. */
const ROUTES: [string, string, [string, string][], string][] = [
  ['rv_s79a_ink2', 'rv_s79a_shelf', [['请帮我拿那本小说', 'novel'], ['请帮我拿那本杂志', 'mag'], ['请帮我找那篇学生作文', 'essay'], ['请帮我找那篇文章', 'article']], 'article'],
  ['rv_s79c_ink2', 'rv_s79c_drawer', [['请拿那幅画', 'fu'], ['请上网获取新消息', 'get'], ['请把这张图存起来', 'save']], 'share'],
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
  ['rv_s79b_byline', 'rv_s79b_margin', 'right', ['swap', 'same', 'right'], '他既是读者，也是作者', 'rv_s79b_pig'],
  ['rv_s79c_pairs', 'rv_s79c_diagram', 'both', ['reads', 'both', 'writes'], '他们不光比赛', 'rv_s79c_pig'],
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

/** Steps that finish a sentence about a scene: what is right and what is not. 不仅 and 不光 are both taken where either is good Chinese. */
const CHOSEN: [string, [string, string[], string[]][]][] = [
  ['rv_s79b_byline', [['者', [], ['家', '品']], ['者', [], ['品', '文']], ['品', [], ['文', '为']], ['读', [], ['者', '品']]]],
  ['rv_s79c_pairs', [['既', [], ['但是', '或者']], ['不仅', ['不光'], ['虽然']], ['不光', ['不仅'], ['虽然']]]],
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
const READ: [string, string[]][] = [['rv_s79a_read', ['reader', 'piece', 'writer']], ['rv_s79b_read', ['focus', 'content', 'gather']], ['rv_s79c_read', ['buguang', 'ji', 'bujin']]];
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
    ['rv_s79a_say', [['我想借', '我想吃'], ['一本', '一条'], ['中文小说', '中文米饭']], ['我想借', '一本', '中文小说']],
    ['rv_s79a_say', [['请帮我找', '请帮我吃'], ['一篇', '一只'], ['文章', '面条']], ['请帮我找', '一篇', '文章']],
    ['rv_s79a_say', [['这个学生', '这只猫'], ['写了一篇', '吃了一篇'], ['作文', '蛋糕']], ['这个学生', '写了一篇', '作文']],
  ],
  [
    ['rv_s79b_say', [['我想了解', '我想睡觉'], ['这篇文章', '这个包子'], ['的作者', '的尾巴']], ['我想了解', '这篇文章', '的作者']],
    ['rv_s79b_say', [['这本书的', '这把椅子的'], ['内容', '味道'], ['很有趣', '很好吃']], ['这本书的', '内容', '很有趣']],
    ['rv_s79b_say', [['复习时', '睡觉时'], ['要抓住', '要丢掉'], ['课程的重点', '课程的尾巴']], ['复习时', '要抓住', '课程的重点']],
  ],
  [
    ['rv_s79c_say', [['这家餐厅的菜', '这家餐厅的椅子'], ['既便宜', '既下雨'], ['又好吃', '又会飞']], ['这家餐厅的菜', '既便宜', '又好吃']],
    ['rv_s79c_say', [['他', '椅子'], ['不仅聪明', '不仅很圆'], ['而且很努力', '而且很好吃']], ['他', '不仅聪明', '而且很努力']],
    ['rv_s79c_say', [['我每个月', '鱼每个月'], ['都会存', '都会吃'], ['一点儿钱', '一点儿雨']], ['我每个月', '都会存', '一点儿钱']],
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
  ['rv_s79a_signs', 'rv_s79a_hear1', [['这篇文章写得非常有意思', 'article'], ['姐姐最近正在读一本中文小说', 'novel'], ['这篇作文写得很有意思', 'essay'], ['爸爸喜欢在周末看杂志', 'mag']]],
  ['rv_s79a_read', 'rv_s79a_hear2', [['她梦想长大后当一名作家', 'writer'], ['她写了一篇关于旅行的文章', 'piece'], ['这本书很受年轻读者的欢迎', 'reader']]],
  ['rv_s79b_signs', 'rv_s79b_hear1', [['她是这本书的作者', 'zhe'], ['我想了解这篇文章的作者', 'author'], ['他每天晚上都会阅读半小时', 'yuedu'], ['这个展览有很多优秀的艺术作品', 'work']]],
  ['rv_s79b_read', 'rv_s79b_hear2', [['年轻人要在工作中多积累经验', 'gather'], ['这本书的内容很有趣', 'content'], ['复习时要抓住课程的重点', 'focus']]],
  ['rv_s79c_signs', 'rv_s79c_hear1', [['我每个月都会存一点儿钱', 'save'], ['墙上挂着一幅中国画', 'fu'], ['我们可以在网上获取最新信息', 'get']]],
  ['rv_s79c_read', 'rv_s79c_hear2', [['他不仅聪明', 'bujin'], ['这家餐厅的菜既便宜又好吃', 'ji'], ['不光是我', 'buguang']]],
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

for (const [from, step] of [['rv_s79a_signs', 'rv_s79a_hear1'], ['rv_s79a_read', 'rv_s79a_hear2'], ['rv_s79a_ink2', 'rv_s79a_shelf'], ['rv_s79a_ink2', 'rv_s79a_pig'], ['rv_s79b_signs', 'rv_s79b_hear1'], ['rv_s79b_read', 'rv_s79b_hear2'], ['rv_s79b_margin', 'rv_s79b_pig'], ['rv_s79c_signs', 'rv_s79c_hear1'], ['rv_s79c_read', 'rv_s79c_hear2'], ['rv_s79c_ink2', 'rv_s79c_drawer'], ['rv_s79c_diagram', 'rv_s79c_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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
  ['rv_s79a_intro', ['clerk', 'daughter']], ['rv_s79a_end', ['clerk', 'daughter']],
  ['rv_s79b_intro', ['daughter', 'clerk']], ['rv_s79b_end', ['clerk', 'daughter']],
  ['rv_s79c_intro', ['clerk', 'daughter']], ['rv_s79c_film', ['postman', 'clerk']], ['rv_s79c_end', ['clerk', 'daughter']],
]);
