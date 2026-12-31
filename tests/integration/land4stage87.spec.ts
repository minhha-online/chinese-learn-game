// Stage 87, A river of labels (design/stage-87-plan.md), played in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(240_000);
const A = ['江', '流', '深', '海洋', '地球', '全球', '空气'], B = ['污染', '环保', '塑料', '扔', '桶', '节约', '浪费'], C = ['减少', '降低', '科学', '远离', '增加', '增长'];
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 87', first: 'rv_s87a_intro', last: 'rv_s87a_end', words: A,
    steps: ['rv_s87a_teach1', 'rv_s87a_signs', 'rv_s87a_hear1', 'rv_s87a_ink1', 'rv_s87a_teach2', 'rv_s87a_read', 'rv_s87a_hear2', 'rv_s87a_say', 'rv_s87a_ink2', 'rv_s87a_boat', 'rv_s87a_pig'],
    serve: [], lies: ['rv_s87a_hear1', 'rv_s87a_hear2', 'rv_s87a_pig'], tap: ['rv_s87a_signs', 'rv_s87a_hear1', 'rv_s87a_read', 'rv_s87a_hear2', 'rv_s87a_say', 'rv_s87a_boat', 'rv_s87a_pig'], wrong: 18,
  },
  {
    n: 'the second chapter of Stage 87', first: 'rv_s87b_intro', last: 'rv_s87b_end', words: B,
    steps: ['rv_s87b_teach1', 'rv_s87b_signs', 'rv_s87b_hear1', 'rv_s87b_ink1', 'rv_s87b_teach2', 'rv_s87b_read', 'rv_s87b_hear2', 'rv_s87b_say', 'rv_s87b_ink2', 'rv_s87b_bins', 'rv_s87b_count', 'rv_s87b_pig'],
    serve: [], lies: ['rv_s87b_hear1', 'rv_s87b_hear2', 'rv_s87b_bins', 'rv_s87b_pig'], tap: ['rv_s87b_signs', 'rv_s87b_hear1', 'rv_s87b_read', 'rv_s87b_hear2', 'rv_s87b_say', 'rv_s87b_bins', 'rv_s87b_count', 'rv_s87b_pig'], wrong: 18,
  },
  {
    n: 'the third chapter of Stage 87', first: 'rv_s87c_intro', last: 'rv_s87c_end', words: C,
    steps: ['rv_s87c_teach1', 'rv_s87c_signs', 'rv_s87c_hear1', 'rv_s87c_ink1', 'rv_s87c_teach2', 'rv_s87c_read', 'rv_s87c_hear2', 'rv_s87c_say', 'rv_s87c_ink2', 'rv_s87c_gaps', 'rv_s87c_chart', 'rv_s87c_turn', 'rv_s87c_pig', 'rv_s87c_warn', 'rv_s87c_film'],
    serve: [], lies: ['rv_s87c_hear1', 'rv_s87c_hear2', 'rv_s87c_gaps', 'rv_s87c_pig'], tap: ['rv_s87c_signs', 'rv_s87c_hear1', 'rv_s87c_read', 'rv_s87c_hear2', 'rv_s87c_say', 'rv_s87c_gaps', 'rv_s87c_chart', 'rv_s87c_turn', 'rv_s87c_pig'], wrong: 18,
  },
];
CHAPTERS.forEach(checkChapter);

/** Stage 86 is not linked yet: the first chapter opens by itself until it is. */
const CHAPTER_IDS = [
  ['rv_s87a_intro', 'rv_s87a_intro', 'rv_s87a_end', ['hsk4_0328', 'hsk4_0479', 'hsk4_0639', 'hsk4_0283', 'hsk4_0159', 'hsk4_0596', 'hsk4_0438']],
  ['rv_s87a_end', 'rv_s87b_intro', 'rv_s87b_end', ['hsk4_0783', 'hsk4_0300', 'hsk4_0707', 'hsk4_0609', 'hsk4_0733', 'hsk4_0374', 'hsk4_0452']],
  ['rv_s87b_end', 'rv_s87c_intro', 'rv_s87c_end', ['hsk4_0339', 'hsk4_0330', 'hsk4_0434', 'hsk4_0894', 'hsk4_0917', 'hsk4_0918']],
] as const;

for (const [prev, start, end, ids] of CHAPTER_IDS) test(`${prev} leads on to ${start} -> ${end}, every word gets reading, listening and writing turns${end === 'rv_s87c_end' ? ', and it replays' : ''}`, async ({ page }) => {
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
  if (end === 'rv_s87c_end') {
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('rv_s87a_intro');
  }
  expect(p.errors).toEqual([]);
});

for (const [step, who] of [['rv_s87a_end', ['ranger', 'graduate']], ['rv_s87b_end', ['ranger', 'graduate']], ['rv_s87c_end', ['ranger', 'graduate']]] as const) test(`after a reload at ${step}, the checkpoint is still there`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (let i = 0; i < 2; i++) {
    await p.wait(50); const s = await p.state(), place = s.place as unknown as Record<string, unknown>;
    expect(s.quest).toBe(step); for (const k of who) expect(place[k], k).not.toBeNull();
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  }
  expect(p.errors).toEqual([]);
});

/** Each line names one of four bins of the model. The fourth is never asked for. */
const ROUTES: [string, string, [string, string][], string][] = [
  ['rv_s87b_ink2', 'rv_s87b_bins', [['请找放塑料瓶子的桶', 'plastic'], ['这张旧报纸应该扔到哪儿', 'paper'], ['布袋下次还能用，这样很环保', 'again']], 'food'],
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

/** Four steps that ask for no word: only one board is true, a wrong one says why, and nothing is counted. */
const TRUE: [string, string, string, string[], string, string][] = [
  ['rv_s87a_ink2', 'rv_s87a_boat', 'deep', ['shallow', 'deep', 'swirl'], '请把小船放在水很深的地方', 'rv_s87a_pig'],
  ['rv_s87b_bins', 'rv_s87b_count', 'once', ['twice', 'once', 'none'], '这个布袋可以用很多次', 'rv_s87b_pig'],
  ['rv_s87c_gaps', 'rv_s87c_chart', 'fit', ['both', 'turned', 'fit'], '标签越来越多', 'rv_s87c_turn'],
  ['rv_s87c_chart', 'rv_s87c_turn', 'fit', ['fit', 'turned', 'both'], '要是标签越来越少', 'rv_s87c_pig'],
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
  ['rv_s87c_gaps', [['减少', [], ['科学', '增长']], ['降低', [], ['远离', '科学']], ['远离', [], ['增长', '降低']], ['增加', [], ['降低', '科学']], ['增长', [], ['远离', '科学']]]],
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
const READ: [string, string[]][] = [['rv_s87a_read', ['earth', 'global', 'air']], ['rv_s87b_read', ['pail', 'save', 'waste']], ['rv_s87c_read', ['away', 'rise', 'grow']]];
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
    ['rv_s87a_say', [['这条江', '这个碗'], ['很深', '很甜'], ['不能游泳', '不能睡觉']], ['这条江', '很深', '不能游泳']],
    ['rv_s87a_say', [['江水', '作业'], ['向海洋', '向厨房'], ['流去', '跳舞']], ['江水', '向海洋', '流去']],
    ['rv_s87a_say', [['我们要保护', '我们要吃掉'], ['地球的', '面条里的'], ['空气', '鸡蛋']], ['我们要保护', '地球的', '空气']],
  ],
  [
    ['rv_s87b_say', [['请把塑料瓶子', '请把小猫'], ['扔进', '借给'], ['这个桶里', '我的帽子里']], ['请把塑料瓶子', '扔进', '这个桶里']],
    ['rv_s87b_say', [['我们要', '小狗要'], ['节约', '喝光'], ['用水', '用火']], ['我们要', '节约', '用水']],
    ['rv_s87b_say', [['请别', '请多'], ['浪费', '喜欢'], ['这些纸', '这些鱼']], ['请别', '浪费', '这些纸']],
  ],
  [
    ['rv_s87c_say', [['标签的数量', '蛋糕的数量'], ['增加了', '睡着了'], ['很多', '很甜']], ['标签的数量', '增加了', '很多']],
    ['rv_s87c_say', [['我们应该', '小狗应该'], ['减少', '增加'], ['没用的标签', '没用的帽子']], ['我们应该', '减少', '没用的标签']],
    ['rv_s87c_say', [['请让标签', '请让鱼'], ['远离', '喝掉'], ['河水', '面条']], ['请让标签', '远离', '河水']],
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
  ['rv_s87a_signs', 'rv_s87a_hear1', [['这条河的水很深', 'shen'], ['傍晚很多人喜欢去江边散步', 'jiang'], ['我们要一起保护海洋环境', 'ocean'], ['脸上流了不少汗', 'liu']]],
  ['rv_s87a_read', 'rv_s87a_hear2', [['雨后公园里的空气特别新鲜', 'air'], ['我们应该一起保护地球环境', 'earth'], ['这家公司的产品卖到全球', 'global']]],
  ['rv_s87b_signs', 'rv_s87b_hear1', [['请把垃圾扔进垃圾桶里', 'throw'], ['我们要减少空气污染', 'smog'], ['我们应该少用塑料袋', 'plastic'], ['出门买东西带布袋既方便又环保', 'eco']]],
  ['rv_s87b_read', 'rv_s87b_hear2', [['我们平时要注意节约用水', 'save'], ['请把纸扔进垃圾桶里', 'pail'], ['时间很宝贵', 'waste']]],
  ['rv_s87c_signs', 'rv_s87c_hear1', [['他从小就对科学很感兴趣', 'science'], ['认真检查可以减少错误', 'reduce'], ['公司决定降低产品价格', 'lower']]],
  ['rv_s87c_read', 'rv_s87c_hear2', [['今年来这里旅游的人增加了', 'rise'], ['我们应该尽量远离不健康的生活习惯', 'away'], ['这家公司的收入增长很快', 'grow']]],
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

for (const [from, step] of [['rv_s87a_signs', 'rv_s87a_hear1'], ['rv_s87a_read', 'rv_s87a_hear2'], ['rv_s87a_boat', 'rv_s87a_pig'], ['rv_s87b_signs', 'rv_s87b_hear1'], ['rv_s87b_read', 'rv_s87b_hear2'], ['rv_s87b_ink2', 'rv_s87b_bins'], ['rv_s87b_count', 'rv_s87b_pig'], ['rv_s87c_signs', 'rv_s87c_hear1'], ['rv_s87c_read', 'rv_s87c_hear2'], ['rv_s87c_turn', 'rv_s87c_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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
  ['rv_s87a_intro', ['ranger', 'graduate']], ['rv_s87a_end', ['ranger', 'graduate']],
  ['rv_s87b_intro', ['ranger', 'graduate']], ['rv_s87b_end', ['ranger', 'graduate']],
  ['rv_s87c_intro', ['ranger', 'graduate']], ['rv_s87c_warn', ['ranger', 'graduate']], ['rv_s87c_film', ['ranger', 'graduate']], ['rv_s87c_end', ['ranger', 'graduate']],
]);
