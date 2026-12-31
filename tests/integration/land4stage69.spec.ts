// Stage 69, Read that line again (design/stage-69-plan.md), played in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(240_000);
const A = ['技术', '科技', '说明书', '使用', '用来', '用于', '作用'], B = ['其次', '首先', '接着', '顺序', '按', '按照', '道'], C = ['错误', '重', '重新', '改', '说明', '效果'];
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 69', first: 'rv_s69a_intro', last: 'rv_s69a_end', words: A,
    steps: ['rv_s69a_teach1', 'rv_s69a_signs', 'rv_s69a_hear1', 'rv_s69a_ink1', 'rv_s69a_teach2', 'rv_s69a_read', 'rv_s69a_hear2', 'rv_s69a_say', 'rv_s69a_ink2', 'rv_s69a_devices', 'rv_s69a_pig'],
    serve: [], lies: ['rv_s69a_hear1', 'rv_s69a_hear2', 'rv_s69a_devices', 'rv_s69a_pig'], tap: ['rv_s69a_signs', 'rv_s69a_hear1', 'rv_s69a_read', 'rv_s69a_hear2', 'rv_s69a_say', 'rv_s69a_devices', 'rv_s69a_pig'], wrong: 18,
  },
  {
    n: 'the second chapter of Stage 69', first: 'rv_s69b_intro', last: 'rv_s69b_end', words: B,
    steps: ['rv_s69b_teach1', 'rv_s69b_signs', 'rv_s69b_hear1', 'rv_s69b_ink1', 'rv_s69b_teach2', 'rv_s69b_read', 'rv_s69b_hear2', 'rv_s69b_say', 'rv_s69b_ink2', 'rv_s69b_menu', 'rv_s69b_serve', 'rv_s69b_pig'],
    serve: [], lies: ['rv_s69b_hear1', 'rv_s69b_hear2', 'rv_s69b_serve', 'rv_s69b_pig'], tap: ['rv_s69b_signs', 'rv_s69b_hear1', 'rv_s69b_read', 'rv_s69b_hear2', 'rv_s69b_say', 'rv_s69b_menu', 'rv_s69b_serve', 'rv_s69b_pig'], wrong: 18,
  },
  {
    n: 'the third chapter of Stage 69', first: 'rv_s69c_intro', last: 'rv_s69c_end', words: C,
    steps: ['rv_s69c_teach1', 'rv_s69c_signs', 'rv_s69c_hear1', 'rv_s69c_ink1', 'rv_s69c_teach2', 'rv_s69c_read', 'rv_s69c_hear2', 'rv_s69c_say', 'rv_s69c_ink2', 'rv_s69c_lines', 'rv_s69c_fixes', 'rv_s69c_print', 'rv_s69c_pig', 'rv_s69c_film'],
    serve: [], lies: ['rv_s69c_hear1', 'rv_s69c_hear2', 'rv_s69c_lines', 'rv_s69c_pig'], tap: ['rv_s69c_signs', 'rv_s69c_hear1', 'rv_s69c_read', 'rv_s69c_hear2', 'rv_s69c_say', 'rv_s69c_lines', 'rv_s69c_fixes', 'rv_s69c_print', 'rv_s69c_pig'], wrong: 18,
  },
];
CHAPTERS.forEach(checkChapter);

/** Stage 68 is not linked yet: the first chapter opens by itself until it is. */
const CHAPTER_IDS = [
  ['rv_s69a_intro', 'rv_s69a_intro', 'rv_s69a_end', ['hsk4_0403', 'hsk4_0427', 'hsk4_0696', 'hsk4_0671', 'hsk4_0875', 'hsk4_0876', 'hsk4_0995']],
  ['rv_s69a_end', 'rv_s69b_intro', 'rv_s69b_end', ['hsk4_0574', 'hsk4_0683', 'hsk4_0376', 'hsk4_0693', 'hsk4_0004', 'hsk4_0008', 'hsk4_0128']],
  ['rv_s69b_end', 'rv_s69c_intro', 'rv_s69c_end', ['hsk4_0109', 'hsk4_0086', 'hsk4_0087', 'hsk4_0217', 'hsk4_0695', 'hsk4_0805']],
] as const;

for (const [prev, start, end, ids] of CHAPTER_IDS) test(`${prev} leads on to ${start} -> ${end}, every word gets reading, listening and writing turns${end === 'rv_s69c_end' ? ', and it replays' : ''}`, async ({ page }) => {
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
  if (end === 'rv_s69c_end') {
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('rv_s69a_intro');
  }
  expect(p.errors).toEqual([]);
});

for (const step of ['rv_s69a_end', 'rv_s69b_end', 'rv_s69c_end'] as const) test(`after a reload at ${step}, the checkpoint is still there`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (let i = 0; i < 2; i++) {
    await p.wait(50); const s = await p.state(), place = s.place as unknown as Record<string, unknown>;
    expect(s.quest).toBe(step); for (const k of ['printer', 'courier']) expect(place[k], k).not.toBeNull();
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  }
  expect(p.errors).toEqual([]);
});

/** Each line names one of four, and a wrong one changes nothing. */
const ROUTES: [string, string, [string, string][], string][] = [
  ['rv_s69a_ink2', 'rv_s69a_devices', [['用来打电话，也用来拍照', 'ph'], ['用来打电话，也用来看时间', 'wa'], ['用来听歌，也用来看时间', 'ra'], ['用来拍照，也用来听歌', 'ca']], 'ra'],
  ['rv_s69b_menu', 'rv_s69b_serve', [['首先应该上哪一道菜', 'so'], ['其次应该上哪一道菜', 'fi'], ['接着应该上哪一道菜', 'du'], ['最后上哪一道菜', 'fr']], 'fi'],
  ['rv_s69c_ink2', 'rv_s69c_lines', [['第二行有错误', 'b'], ['第三行有错误', 'c'], ['每一行都有错误', 'all'], ['第一行有错误', 'a']], 'a'],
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

/** The corrected sheet is previewed before it is printed, one copy only, and it counts for no word. Playing it again still leaves one sheet. */
test('rv_s69c_print: preview first, then exactly one sheet, also when it is played again', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'rv_s69c_fixes' }); await p.until('rv_s69c_print');
  const sheets = async (): Promise<unknown> => (await p.state()).place && ((await p.state()).place as unknown as Record<string, unknown>).sheets;
  for (let run = 0; run < 2; run++) {
    await p.wait(40); const s = await p.state(), before = await kept(page, 'picnic');
    expect(s.kind).toBeFalsy(); expect(s.targets.map(t => t.id)).toEqual(['preview']); expect(await sheets()).toBe(0);
    await pick(p, 'preview'); await p.wait(40);
    expect((await p.state()).targets.map(t => [t.id, t.right])).toEqual([['once', true], ['twice', false]]); expect(await sheets()).toBe(0);
    await pick(p, 'twice'); await p.wait(20); expect((await p.state()).solved).toBe(false); expect(await page.locator('#msg').innerText()).toContain('một lần'); await p.wait(200);
    await pick(p, 'once'); await p.wait(40);
    expect((await p.state()).solved).toBe(true); expect(await sheets()).toBe(1);
    expect((await spoken(page)).at(-1)).toContain('只印一张');
    const after = await kept(page, 'picnic');
    expect(after.words).toEqual(before.words); expect(after.skills).toEqual(before.skills);
    if (!run) { await page.evaluate(k => { const v = JSON.parse(localStorage.getItem(k)!); v.at.picnic = 'rv_s69c_print'; localStorage.setItem(k, JSON.stringify(v)); }, `${KEY}-picnic`); await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function'); }
  }
  expect(p.errors).toEqual([]);
});

/** 重 has two readings and two records: chóng, again (hsk4_0086), and zhòng, heavy (hsk4_0955). Earning one must not move the other. */
test('重: chóng and zhòng keep their own records', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'rv_s69c_intro' });
  await p.until('rv_s69c_end', 90);
  const first = await kept(page, 'picnic');
  expect(first.words.hsk4_0086).toMatchObject({ met: true }); expect(first.words.hsk4_0955).toBeUndefined();
  // Zhòng has been learned too. Playing the chapter once more leaves its record as it was.
  const heavy = { ...first.words.hsk4_0086, due: first.day + 30, read: 7, heard: 8, used: 9 };
  await page.evaluate(([k, w]) => { const v = JSON.parse(localStorage.getItem(k as string)!); v.words.hsk4_0955 = w; v.at.picnic = 'rv_s69c_intro'; localStorage.setItem(k as string, JSON.stringify(v)); }, [`${KEY}-picnic`, heavy] as const);
  await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  await p.until('rv_s69c_end', 90);
  await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  expect((await kept(page, 'picnic')).words.hsk4_0955).toEqual(heavy);
  expect(p.errors).toEqual([]);
});

/** Steps that finish a sentence about a scene: what is right, what else is right, and what is not. A wrong one changes nothing, and says why. */
const CHOSEN: [string, [string, string[], string[]][]][] = [
  ['rv_s69b_menu', [['首先', [], ['其次', '接着']], ['其次', [], ['首先', '顺序']], ['接着', [], ['首先', '按照']], ['顺序', [], ['接着', '作用']], ['道', [], ['按', '顺序']]]],
  ['rv_s69c_fixes', [['重', [], ['效果', '说明']], ['重新', [], ['错误', '改']], ['改', [], ['重', '说明书']], ['效果', [], ['错误', '说明']]]],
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
const READ: [string, string[]][] = [['rv_s69a_read', ['note', 'data', 'run']], ['rv_s69b_read', ['teach', 'plan', 'dish']], ['rv_s69c_read', ['time', 'explain', 'oral']]];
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
    ['rv_s69a_say', [['现代科技', '现代月饼'], ['让生活', '让老虎'], ['方便多了', '胖多了']], ['现代科技', '让生活', '方便多了']],
    ['rv_s69a_say', [['使用前', '睡觉后'], ['请先看', '请先吃'], ['说明书', '面包']], ['使用前', '请先看', '说明书']],
    ['rv_s69a_say', [['这个本子', '这只猫'], ['是用来', '是跳来'], ['记生词的', '记老虎的']], ['这个本子', '是用来', '记生词的']],
  ],
  [
    ['rv_s69b_say', [['首先', '最后'], ['要把手', '要把脚'], ['洗干净', '吃干净']], ['首先', '要把手', '洗干净']],
    ['rv_s69b_say', [['首先要多听', '首先要多吃'], ['其次', '其他'], ['要多说', '要多睡']], ['首先要多听', '其次', '要多说']],
    ['rv_s69b_say', [['请大家', '请老虎'], ['按顺序', '倒着'], ['排队上车', '排队睡觉']], ['请大家', '按顺序', '排队上车']],
  ],
  [
    ['rv_s69c_say', [['发现错误', '发现月饼'], ['以后', '以前'], ['马上改正', '马上睡觉']], ['发现错误', '以后', '马上改正']],
    ['rv_s69c_say', [['这个句子', '这只老虎'], ['写错了', '吃错了'], ['请重写一遍', '请睡一遍']], ['这个句子', '写错了', '请重写一遍']],
    ['rv_s69c_say', [['老师把', '老虎把'], ['会议时间', '月亮时间'], ['改到明天了', '吃到明天了']], ['老师把', '会议时间', '改到明天了']],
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
  ['rv_s69a_signs', 'rv_s69a_hear1', [['使用前请先仔细看看说明书', 'book'], ['现在手机的技术', 'phone'], ['你学会怎么使用', 'pc'], ['现代科技让生活', 'home']]],
  ['rv_s69a_read', 'rv_s69a_hear2', [['运动对身体健康', 'run'], ['这个小本子是用来', 'note'], ['这些数据将用于', 'data']]],
  ['rv_s69b_signs', 'rv_s69b_hear1', [['请大家按顺序', 'queue'], ['学语言首先', 'lang'], ['你休息一下', 'rest'], ['做饭之前', 'wash']]],
  ['rv_s69b_read', 'rv_s69b_hear2', [['请按老师的要求做', 'teach'], ['做了一道很好吃的菜', 'dish'], ['我们按照计划出发', 'plan']]],
  ['rv_s69c_signs', 'rv_s69c_hear1', [['电脑坏了', 'restart'], ['发现错误以后', 'fix'], ['这个句子写错了', 're']]],
  ['rv_s69c_read', 'rv_s69c_hear2', [['详细说明了活动安排', 'explain'], ['口语每天练', 'oral'], ['会议时间改到明天', 'time']]],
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

for (const [from, step] of [['rv_s69a_signs', 'rv_s69a_hear1'], ['rv_s69a_read', 'rv_s69a_hear2'], ['rv_s69a_ink2', 'rv_s69a_devices'], ['rv_s69a_ink2', 'rv_s69a_pig'], ['rv_s69b_signs', 'rv_s69b_hear1'], ['rv_s69b_read', 'rv_s69b_hear2'], ['rv_s69b_menu', 'rv_s69b_serve'], ['rv_s69b_menu', 'rv_s69b_pig'], ['rv_s69c_signs', 'rv_s69c_hear1'], ['rv_s69c_read', 'rv_s69c_hear2'], ['rv_s69c_ink2', 'rv_s69c_lines'], ['rv_s69c_fixes', 'rv_s69c_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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
  ['rv_s69a_intro', ['printer', 'courier']], ['rv_s69a_end', ['printer', 'courier']],
  ['rv_s69b_intro', ['printer', 'courier']], ['rv_s69b_end', ['printer', 'courier']],
  ['rv_s69c_intro', ['printer', 'courier']], ['rv_s69c_film', ['printer', 'courier']], ['rv_s69c_end', ['printer', 'courier']],
]);
