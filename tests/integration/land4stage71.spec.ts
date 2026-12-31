// Stage 71, A family of postmarks (design/stage-71-plan.md), played in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(240_000);
const A = ['家庭', '父母', '父亲', '母亲', '父女', '父子', '母女'], B = ['母子', '孙女', '孙子', '亲戚', '兄弟', '俩', '年龄'], C = ['儿童', '少年', '青年', '中年', '老年', '生'];
const steps = (c: string, ...last: string[]): string[] => ['teach1', 'signs', 'hear1', 'ink1', 'teach2', 'read', 'hear2', 'say', 'ink2', ...last].map(s => `rv_s71${c}_${s}`);
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 71', first: 'rv_s71a_intro', last: 'rv_s71a_end', words: A, steps: steps('a', 'photos', 'pig'),
    serve: [], lies: ['rv_s71a_hear1', 'rv_s71a_hear2', 'rv_s71a_photos', 'rv_s71a_pig'], tap: ['rv_s71a_signs', 'rv_s71a_hear1', 'rv_s71a_read', 'rv_s71a_hear2', 'rv_s71a_say', 'rv_s71a_photos', 'rv_s71a_pig'], wrong: 18,
  },
  {
    n: 'the second chapter of Stage 71', first: 'rv_s71b_intro', last: 'rv_s71b_end', words: B, steps: steps('b', 'tree', 'swap', 'pig'),
    serve: [], lies: ['rv_s71b_hear1', 'rv_s71b_hear2', 'rv_s71b_tree', 'rv_s71b_pig'], tap: ['rv_s71b_signs', 'rv_s71b_hear1', 'rv_s71b_read', 'rv_s71b_hear2', 'rv_s71b_say', 'rv_s71b_tree', 'rv_s71b_swap', 'rv_s71b_pig'], wrong: 18,
  },
  {
    n: 'the third chapter of Stage 71', first: 'rv_s71c_intro', last: 'rv_s71c_end', words: C, steps: steps('c', 'dates', 'born', 'tail', 'pig', 'film'),
    serve: [], lies: ['rv_s71c_hear1', 'rv_s71c_hear2', 'rv_s71c_born', 'rv_s71c_pig'], tap: ['rv_s71c_signs', 'rv_s71c_hear1', 'rv_s71c_read', 'rv_s71c_hear2', 'rv_s71c_say', 'rv_s71c_dates', 'rv_s71c_born', 'rv_s71c_tail', 'rv_s71c_pig'], wrong: 18,
  },
];
CHAPTERS.forEach(checkChapter);

/** Stage 70 is not linked yet: the first chapter opens by itself until it is. */
const CHAPTER_IDS = [
  ['rv_s71a_intro', 'rv_s71a_intro', 'rv_s71a_end', ['hsk4_0360', 'hsk4_0209', 'hsk4_0211', 'hsk4_0517', 'hsk4_0210', 'hsk4_0216', 'hsk4_0515']],
  ['rv_s71a_end', 'rv_s71b_intro', 'rv_s71b_end', ['hsk4_0518', 'hsk4_0708', 'hsk4_0709', 'hsk4_0584', 'hsk4_0828', 'hsk4_0459', 'hsk4_0534']],
  ['rv_s71b_end', 'rv_s71c_intro', 'rv_s71c_end', ['hsk4_0183', 'hsk4_0634', 'hsk4_0581', 'hsk4_0958', 'hsk4_0456', 'hsk4_0643']],
] as const;

for (const [prev, start, end, ids] of CHAPTER_IDS) test(`${prev} leads on to ${start} -> ${end}, every word gets reading, listening and writing turns${end === 'rv_s71c_end' ? ', and it replays' : ''}`, async ({ page }) => {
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
  if (end === 'rv_s71c_end') {
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('rv_s71a_intro');
  }
  expect(p.errors).toEqual([]);
});

for (const step of ['rv_s71a_end', 'rv_s71b_end', 'rv_s71c_end']) test(`after a reload at ${step}, the checkpoint is still there`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (let i = 0; i < 2; i++) {
    await p.wait(50); const s = await p.state(), place = s.place as unknown as Record<string, unknown>;
    expect(s.quest).toBe(step); for (const k of ['likeness', 'nainai']) expect(place[k], k).not.toBeNull();
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  }
  expect(p.errors).toEqual([]);
});

/** Each line names one picture of four: the same family told by a parent or by a child, a place on the tree, or a date of birth. */
const ROUTES: [string, string, [string, string][], string][] = [
  ['rv_s71a_ink2', 'rv_s71a_photos', [['我是父亲，她是我女儿', 'fd'], ['她是我母亲，我是她女儿', 'md'], ['他是我父亲，我是他儿子', 'fs'], ['他们两位是我的父母', 'pp']], 'fs'],
  ['rv_s71b_ink2', 'rv_s71b_tree', [['她是奶奶的孙女', 'sd'], ['他们俩是兄弟', 'br'], ['他是奶奶的孙子', 'gs'], ['这位阿姨是我们家的亲戚', 'qq']], 'br'],
  ['rv_s71c_dates', 'rv_s71c_born', [['奶奶是一九五六年五月生的', 'na'], ['爸爸是一九八六年五月生的', 'ba'], ['阿姨是一九八八年八月生的', 'ay'], ['小满是二零一六年八月生的', 'xm']], 'ba'],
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

/** The card that was put in the wrong place, and the badge of the youngest. Neither asks for a word, so neither counts for one. */
const PICKED: [string, string, string[], string, string, string, string, string][] = [
  ['rv_s71b_tree', 'rv_s71b_swap', ['a', 'c', 'b', 'd'], 'b', 'a', 'anh em trai là con trai', '她是孙女，不是兄弟', 'rv_s71b_pig'],
  ['rv_s71c_born', 'rv_s71c_tail', ['ba', 'na', 'xm', 'ay'], 'xm', 'ba', 'ba mươi năm', '尾巴上少了一个月牙', 'rv_s71c_pig'],
];
for (const [from, step, ids, right, off, why, line, next] of PICKED) test(`${step}: only the right card goes on, and it counts for no word`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: from }); await p.until(step); await p.wait(40);
  const s = await p.state(), before = await kept(page, 'picnic');
  expect(s.kind).toBeFalsy(); expect(s.targets.map(t => [t.id, t.right])).toEqual(ids.map(id => [id, id === right]));
  await pick(p, off); await p.wait(20); expect((await p.state()).solved).toBe(false); expect(await page.locator('#msg').innerText()).toContain(why); await p.wait(200);
  await pick(p, right); await p.wait(40);
  expect((await p.state()).solved).toBe(true);
  expect((await spoken(page)).at(-1)).toContain(line);
  const after = await kept(page, 'picnic');
  expect(after.words).toEqual(before.words); expect(after.skills).toEqual(before.skills);
  await p.until(next); await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  expect((await p.state()).quest).toBe(next); expect(p.errors).toEqual([]);
});

/** Steps that finish a sentence about a scene: what is right, what else is right, and what is not. A wrong one changes nothing, and says why. */
const CHOSEN: [string, [string, string[], string[]][]][] = [
  ['rv_s71c_dates', [['少年', [], ['老年', '中年']], ['青年', [], ['老年', '儿童']], ['中年', [], ['少年', '儿童']], ['老年', [], ['青年', '儿童']]]],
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
const READ: [string, string[]][] = [['rv_s71a_read', ['fson', 'fdaughter', 'mdaughter']], ['rv_s71b_read', ['anyage', 'brothers', 'pals']], ['rv_s71c_read', ['elders', 'baby', 'middle']]];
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
    ['rv_s71a_say', [['我的父亲', '我的猫'], ['是', '像'], ['一名医生', '一个面包']], ['我的父亲', '是', '一名医生']],
    ['rv_s71a_say', [['周末', '半夜'], ['我回家看望', '我回家吃掉'], ['父母', '月亮']], ['周末', '我回家看望', '父母']],
    ['rv_s71a_say', [['这对母女', '这对筷子'], ['长得', '睡得'], ['真像', '真香']], ['这对母女', '长得', '真像']],
  ],
  [
    ['rv_s71b_say', [['爷爷', '老虎'], ['经常接', '经常吃'], ['孙女放学', '月亮下班']], ['爷爷', '经常接', '孙女放学']],
    ['rv_s71b_say', [['周末奶奶', '半夜月亮'], ['去学校', '去海里'], ['看孙子', '看筷子']], ['周末奶奶', '去学校', '看孙子']],
    ['rv_s71b_say', [['他们两兄弟', '这两个包子'], ['长得', '睡得'], ['非常像', '非常香']], ['他们两兄弟', '长得', '非常像']],
  ],
  [
    ['rv_s71c_say', [['公园里', '月亮上'], ['有很多儿童', '有很多筷子'], ['在玩儿', '在睡觉']], ['公园里', '有很多儿童', '在玩儿']],
    ['rv_s71c_say', [['很多老年人', '很多老虎'], ['喜欢早上', '喜欢半夜'], ['在公园散步', '在公园做饭']], ['很多老年人', '喜欢早上', '在公园散步']],
    ['rv_s71c_say', [['王阿姨', '大西瓜'], ['上个月', '下个月'], ['生了一个女儿', '买了一个盘子']], ['王阿姨', '上个月', '生了一个女儿']],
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
  ['rv_s71a_signs', 'rv_s71a_hear1', [['我的父亲是一名医生', 'doctor'], ['她来自一个非常幸福的家庭', 'home'], ['周末我回家看望母亲', 'mum'], ['周末我常回家看望父母', 'visit']]],
  ['rv_s71a_read', 'rv_s71a_hear2', [['这对母女长得真像', 'mdaughter'], ['这对父女的关系非常好', 'fdaughter'], ['他们父子俩都很喜欢运动', 'fson']]],
  ['rv_s71b_signs', 'rv_s71b_hear1', [['周末奶奶去学校看孙子', 'school'], ['这对母子正在公园里散步', 'walk'], ['看望亲戚', 'relatives'], ['爷爷经常接孙女放学', 'pickup']]],
  ['rv_s71b_read', 'rv_s71b_hear2', [['我们俩认识快十年了', 'pals'], ['没有年龄限制', 'anyage'], ['他们两兄弟长得非常像', 'brothers']]],
  ['rv_s71c_signs', 'rv_s71c_hear1', [['很多青年喜欢来这个城市工作', 'youth'], ['公园里有很多儿童在玩儿', 'kids'], ['少年时期是学习新知识的好时候', 'teen']]],
  ['rv_s71c_read', 'rv_s71c_hear2', [['王阿姨上个月生了一个可爱的女儿', 'baby'], ['他是一位热心的中年人', 'middle'], ['很多老年人喜欢早上在公园散步', 'elders']]],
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

for (const [from, step] of [['rv_s71a_signs', 'rv_s71a_hear1'], ['rv_s71a_read', 'rv_s71a_hear2'], ['rv_s71a_ink2', 'rv_s71a_photos'], ['rv_s71a_ink2', 'rv_s71a_pig'], ['rv_s71b_signs', 'rv_s71b_hear1'], ['rv_s71b_read', 'rv_s71b_hear2'], ['rv_s71b_ink2', 'rv_s71b_tree'], ['rv_s71b_ink2', 'rv_s71b_pig'], ['rv_s71c_signs', 'rv_s71c_hear1'], ['rv_s71c_read', 'rv_s71c_hear2'], ['rv_s71c_dates', 'rv_s71c_born'], ['rv_s71c_dates', 'rv_s71c_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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
  ['rv_s71a_intro', ['likeness', 'nainai']],
  ['rv_s71a_end', ['likeness', 'nainai']],
  ['rv_s71b_intro', ['likeness', 'nainai']],
  ['rv_s71b_end', ['likeness', 'nainai']],
  ['rv_s71c_intro', ['likeness', 'nainai']],
  ['rv_s71c_film', ['likeness', 'nainai']],
  ['rv_s71c_end', ['likeness', 'nainai']],
]);
