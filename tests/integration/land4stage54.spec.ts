// Stage 54, The print that walks (design/stage-54-plan.md), played in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(240_000);
const A = ['啊:hsk4_0001', '步', '片', '土', '底下', '底', '出现'], B = ['查看', '查找', '猜', '到底', '老虎', '熊', '忽然'], C = ['发出', '响', '信号', '消息', '联系', '地址'];
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 54', first: 'rv_s54a_intro', last: 'rv_s54a_end', words: A,
    steps: ['rv_s54a_teach1', 'rv_s54a_read', 'rv_s54a_hear1', 'rv_s54a_ink1', 'rv_s54a_teach2', 'rv_s54a_signs', 'rv_s54a_hear2', 'rv_s54a_say', 'rv_s54a_ink2', 'rv_s54a_lift', 'rv_s54a_pig'],
    serve: [], lies: ['rv_s54a_hear1', 'rv_s54a_hear2', 'rv_s54a_lift', 'rv_s54a_pig'], tap: ['rv_s54a_read', 'rv_s54a_hear1', 'rv_s54a_signs', 'rv_s54a_hear2', 'rv_s54a_say', 'rv_s54a_lift', 'rv_s54a_pig'], wrong: 18,
  },
  {
    n: 'the second chapter of Stage 54', first: 'rv_s54b_intro', last: 'rv_s54b_end', words: B,
    steps: ['rv_s54b_teach1', 'rv_s54b_read', 'rv_s54b_hear1', 'rv_s54b_ink1', 'rv_s54b_teach2', 'rv_s54b_signs', 'rv_s54b_hear2', 'rv_s54b_say', 'rv_s54b_ink2', 'rv_s54b_tracks', 'rv_s54b_pig'],
    serve: [], lies: ['rv_s54b_hear1', 'rv_s54b_hear2', 'rv_s54b_pig'], tap: ['rv_s54b_read', 'rv_s54b_hear1', 'rv_s54b_signs', 'rv_s54b_hear2', 'rv_s54b_say', 'rv_s54b_tracks', 'rv_s54b_pig'], wrong: 18,
  },
  {
    n: 'the third chapter of Stage 54', first: 'rv_s54c_intro', last: 'rv_s54c_end', words: C,
    steps: ['rv_s54c_teach1', 'rv_s54c_signs', 'rv_s54c_hear1', 'rv_s54c_ink1', 'rv_s54c_teach2', 'rv_s54c_read', 'rv_s54c_hear2', 'rv_s54c_say', 'rv_s54c_ink2', 'rv_s54c_radio', 'rv_s54c_pig', 'rv_s54c_film', 'rv_s54c_name'],
    serve: [], lies: ['rv_s54c_hear1', 'rv_s54c_hear2', 'rv_s54c_radio', 'rv_s54c_pig'], tap: ['rv_s54c_signs', 'rv_s54c_hear1', 'rv_s54c_read', 'rv_s54c_hear2', 'rv_s54c_say', 'rv_s54c_radio', 'rv_s54c_pig'], wrong: 18,
  },
];
CHAPTERS.forEach(checkChapter);

/** Stage 53 is not linked yet: the first chapter opens by itself until it is. */
const CHAPTER_IDS = [
  ['rv_s54a_intro', 'rv_s54a_intro', 'rv_s54a_end', ['hsk4_0001', 'hsk4_0043', 'hsk4_0548', 'hsk4_0750', 'hsk4_0161', 'hsk4_0148', 'hsk4_0095']],
  ['rv_s54a_end', 'rv_s54b_intro', 'rv_s54b_end', ['hsk4_0067', 'hsk4_0074', 'hsk4_0060', 'hsk4_0130', 'hsk4_0454', 'hsk4_0827', 'hsk4_0315']],
  ['rv_s54b_end', 'rv_s54c_intro', 'rv_s54c_end', ['hsk4_0185', 'hsk4_0790', 'hsk4_0822', 'hsk4_0809', 'hsk4_0464', 'hsk4_0163']],
] as const;

for (const [prev, start, end, ids] of CHAPTER_IDS) test(`${prev} leads on to ${start} -> ${end}, every word gets reading, listening and writing turns${end === 'rv_s54c_end' ? ', and it replays' : ''}`, async ({ page }) => {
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
  if (end === 'rv_s54c_end') {
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('rv_s54a_intro');
  }
  expect(p.errors).toEqual([]);
});

for (const [step, who] of [['rv_s54a_end', ['an', 'eater']], ['rv_s54b_end', ['an', 'eater']], ['rv_s54c_end', ['an', 'eater']]] as const) test(`after a reload at ${step}, the checkpoint is still there`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (let i = 0; i < 2; i++) {
    await p.wait(50); const s = await p.state(), place = s.place as unknown as Record<string, unknown>;
    expect(s.quest).toBe(step); for (const k of who) expect(place[k], k).not.toBeNull();
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  }
  expect(p.errors).toEqual([]);
});

/** The steps for the ear with a story of their own: where each step fell, and what lights up in the well. */
const ROUTES: [string, string, [string, string][], string][] = [
  // The sheet is lifted last, at the word 底下: too soon is a slip.
  ['rv_s54a_ink2', 'rv_s54a_lift', [['第一步在土里', 'soil'], ['第二步在那片叶子上', 'leaf'], ['第三步在水底', 'pond'], ['它在纸底下', 'paper']], 'paper'],
  ['rv_s54c_ink2', 'rv_s54c_radio', [['信号出现了', 'lamp'], ['电话响了', 'phone'], ['有一个新消息', 'news'], ['请写下你的地址', 'card']], 'card'],
];
for (const [from, step, calls, off] of ROUTES) test(`${step}: what is heard names one place of four, and a wrong one changes nothing`, async ({ page }) => {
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
  // Both animal tracks: neither will pass for the other.
  ['rv_s54b_tracks', [['老虎', [], ['熊', '小猫']], ['熊', [], ['老虎', '人']], ['人', [], ['熊', '老虎']], ['一条鱼', [], ['一只猫', '一片土']]]],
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
const READ: [string, string[]][] = [['rv_s54a_read', ['step', 'slice', 'ah', 'soil']], ['rv_s54b_read', ['guess', 'check', 'which', 'search']], ['rv_s54c_read', ['address', 'ring', 'contact', 'news']]];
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
    ['rv_s54a_say', [['啊', '不'], ['什么', '谁'], ['来了', '走了']], ['啊', '谁', '来了']],
    ['rv_s54a_say', [['往前', '往后'], ['坐', '走'], ['两片', '两步']], ['往前', '走', '两步']],
    ['rv_s54a_say', [['吃吃', '看看'], ['纸', '土'], ['上', '底下']], ['看看', '纸', '底下']],
  ],
  [
    ['rv_s54b_say', [['请', '别'], ['查看', '买'], ['这只熊', '这只鞋']], ['请', '查看', '这只鞋']],
    ['rv_s54b_say', [['你', '我'], ['到', '猜'], ['是谁', '是我']], ['你', '猜', '是谁']],
    ['rv_s54b_say', [['我', '你'], ['到底', '底下'], ['在哪儿', '在家']], ['你', '到底', '在哪儿']],
  ],
  [
    ['rv_s54c_say', [['我们', '他们'], ['收到了', '忘了'], ['信号', '地址']], ['我们', '收到了', '信号']],
    ['rv_s54c_say', [['请', '别'], ['发出', '联系'], ['你们', '我们']], ['请', '联系', '我们']],
    ['rv_s54c_say', [['把我的', '把你的'], ['地址', '土'], ['发给你们', '发给我们']], ['把你的', '地址', '发给我们']],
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
  ['rv_s54a_read', 'rv_s54a_hear1', [['花盆里的土太干了', 'soil'], ['啊，你终于来了', 'ah'], ['早上我吃了两片面包', 'slice'], ['他往前走了两步', 'step']]],
  ['rv_s54a_signs', 'rv_s54a_hear2', [['躲在桌子底下睡觉', 'under'], ['天上突然出现了很多云', 'appear'], ['可以看到水底的石头', 'bottom']]],
  ['rv_s54b_read', 'rv_s54b_hear1', [['你到底想不想和我一起去看电影', 'which'], ['请先查看你的邮件', 'check'], ['在网上查找这些资料', 'search'], ['你猜我今天买什么了', 'guess']]],
  ['rv_s54b_signs', 'rv_s54b_hear2', [['有两只大老虎', 'tiger'], ['天忽然黑了', 'sudden'], ['看见了两只大黑熊', 'bear']]],
  ['rv_s54c_signs', 'rv_s54c_hear1', [['手机信号不太好', 'signal'], ['学校已经发出了放假通知', 'send'], ['桌上的手机突然响了', 'ring']]],
  ['rv_s54c_read', 'rv_s54c_hear2', [['记得联系我', 'contact'], ['请把你的家庭地址发给我', 'address'], ['我收到了一个好消息', 'news']]],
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

for (const [from, step] of [['rv_s54a_read', 'rv_s54a_hear1'], ['rv_s54a_signs', 'rv_s54a_hear2'], ['rv_s54a_ink2', 'rv_s54a_lift'], ['rv_s54a_lift', 'rv_s54a_pig'], ['rv_s54b_read', 'rv_s54b_hear1'], ['rv_s54b_signs', 'rv_s54b_hear2'], ['rv_s54b_tracks', 'rv_s54b_pig'], ['rv_s54c_signs', 'rv_s54c_hear1'], ['rv_s54c_read', 'rv_s54c_hear2'], ['rv_s54c_ink2', 'rv_s54c_radio'], ['rv_s54c_radio', 'rv_s54c_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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
  ['rv_s54a_intro', ['an', 'eater']], ['rv_s54a_end', ['an', 'eater']],
  ['rv_s54b_intro', ['an', 'eater']], ['rv_s54b_end', ['an', 'eater']],
  ['rv_s54c_intro', ['an', 'eater']], ['rv_s54c_film', ['an', 'eater']], ['rv_s54c_name', ['an', 'eater']], ['rv_s54c_end', ['an', 'eater']],
]);

/** 啊 is two entries: hsk2_0001 a, at the end of a sentence, and hsk4_0001 ā, a cry of surprise. What is learned of one is never counted for the other. */
test('the two entries of 啊 keep their own progress, through a reload', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'rv_s54a_intro' });
  const of = async (id: string): Promise<unknown> => (await kept(page, 'picnic')).words[id];
  const before = await of('hsk2_0001'); await p.until('rv_s54a_end', 90);
  expect(await of('hsk2_0001')).toEqual(before); const learned = await of('hsk4_0001'); expect(learned).toMatchObject({ met: true });
  await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  expect(await of('hsk2_0001')).toEqual(before); expect(await of('hsk4_0001')).toEqual(learned);
  expect((await spoken(page)).filter(e => e.startsWith('novoice'))).toEqual([]); expect(p.errors).toEqual([]);
});
