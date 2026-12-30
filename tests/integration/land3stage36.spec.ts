// Stage 36, A cake by the half kilo (design/stage-36-plan.md), played in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(240_000);
const A = ['银行', '银行卡', '信用卡', '角', '毛', '斤', '公斤'], B = ['一共', '香蕉', '西瓜', '新鲜', '糖', '加', '甜'], C = ['蛋糕', '冰', '冰激凌', '种', '差不多', '极'];
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 36', first: 'l3s36a_intro', last: 'l3s36a_end', words: A,
    steps: ['l3s36a_teach1', 'l3s36a_read', 'l3s36a_hear1', 'l3s36a_ink1', 'l3s36a_teach2', 'l3s36a_weigh', 'l3s36a_signs', 'l3s36a_hear2', 'l3s36a_say', 'l3s36a_jin', 'l3s36a_ink2', 'l3s36a_pig'],
    serve: [], lies: ['l3s36a_hear1', 'l3s36a_hear2', 'l3s36a_jin', 'l3s36a_pig'], tap: ['l3s36a_read', 'l3s36a_hear1', 'l3s36a_signs', 'l3s36a_hear2', 'l3s36a_say', 'l3s36a_jin', 'l3s36a_pig'], wrong: 18,
  },
  {
    n: 'the second chapter of Stage 36', first: 'l3s36b_intro', last: 'l3s36b_end', words: B,
    steps: ['l3s36b_teach1', 'l3s36b_read', 'l3s36b_hear1', 'l3s36b_ink1', 'l3s36b_basket', 'l3s36b_teach2', 'l3s36b_signs', 'l3s36b_hear2', 'l3s36b_say', 'l3s36b_ink2', 'l3s36b_pig'],
    serve: [], lies: ['l3s36b_hear1', 'l3s36b_hear2', 'l3s36b_pig'], tap: ['l3s36b_read', 'l3s36b_hear1', 'l3s36b_signs', 'l3s36b_hear2', 'l3s36b_say', 'l3s36b_pig'], wrong: 18,
  },
  {
    n: 'the third chapter of Stage 36', first: 'l3s36c_intro', last: 'l3s36c_end', words: C,
    steps: ['l3s36c_teach1', 'l3s36c_signs1', 'l3s36c_hear1', 'l3s36c_ink1', 'l3s36c_teach2', 'l3s36c_read', 'l3s36c_hear2', 'l3s36c_say', 'l3s36c_ink2', 'l3s36c_receipt', 'l3s36c_pig', 'l3s36c_film'],
    serve: [], lies: ['l3s36c_hear1', 'l3s36c_hear2', 'l3s36c_pig'], tap: ['l3s36c_signs1', 'l3s36c_hear1', 'l3s36c_read', 'l3s36c_hear2', 'l3s36c_say', 'l3s36c_pig'], wrong: 18,
  },
];
CHAPTERS.forEach(checkChapter);

/** Stage 35 is not there yet: the first chapter opens by itself until it is linked. */
const CHAPTER_IDS = [
  ['l3s36a_intro', 'l3s36a_intro', 'l3s36a_end', ['hsk3_0428', 'hsk3_0429', 'hsk3_0406', 'hsk3_0198', 'hsk3_0265', 'hsk3_0214', 'hsk3_0147']],
  ['l3s36a_end', 'l3s36b_intro', 'l3s36b_end', ['hsk3_0423', 'hsk3_0384', 'hsk3_0395', 'hsk3_0405', 'hsk3_0348', 'hsk3_0190', 'hsk3_0350']],
  ['l3s36b_end', 'l3s36c_intro', 'l3s36c_end', ['hsk3_0073', 'hsk3_0030', 'hsk3_0031', 'hsk3_0478', 'hsk3_0052', 'hsk3_0185']],
] as const;

for (const [prev, start, end, ids] of CHAPTER_IDS) test(`${prev} leads on to ${start} -> ${end}, every word gets reading, listening and writing turns${end === 'l3s36c_end' ? ', and it replays' : ''}`, async ({ page }) => {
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
  if (end === 'l3s36c_end') {
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('l3s36a_intro');
  }
  expect(p.errors).toEqual([]);
});

for (const [step, who] of [['l3s36a_end', ['an', 'baker']], ['l3s36b_end', ['an', 'baker']], ['l3s36c_end', ['an', 'baker']]] as const) test(`after a reload at ${step}, the checkpoint is still there`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (let i = 0; i < 2; i++) {
    await p.wait(50); const s = await p.state(), place = s.place as unknown as Record<string, unknown>;
    expect(s.quest).toBe(step); for (const k of who) expect(place[k], k).not.toBeNull();
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  }
  expect(p.errors).toEqual([]);
});

/** The three things to find out by trying: pressing what is wrong costs nothing, says why, and never opens the way. */
const TRIED: [string, [string, boolean][]][] = [
  // Too few, too many, then level: the bell rings only when two jin stand against one kilogram.
  ['l3s36a_weigh', [['bell', false], ['take', false], ['add', false], ['bell', false], ['add', false], ['add', false], ['bell', false], ['add', false], ['take', false], ['bell', true]]],
  ['l3s36b_basket', [['same', false], ['two', false], ['turn', false], ['two', false], ['turn', false], ['same', true]]],
  ['l3s36c_receipt', [['three', false], ['one', false], ['kilo', true]]],
];
for (const [step, tries] of TRIED) test(`${step}: only what the scale has shown goes on`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step }); await p.wait(40); let last = '';
  for (const [id, good] of tries) {
    await pick(p, id); await p.wait(20); const s = await p.state(); expect(s, id).toMatchObject({ solved: good, miss: 0 });
    if (good) break; const now = await page.locator('#msg').innerText(); expect(now.length).toBeGreaterThan(20); expect(now).not.toBe(last); last = now;
  }
  expect(p.errors).toEqual([]);
});

test('units that weigh or cost the same never stand against each other', async ({ page }) => {
  const same = [['two', 'kilo'], ['jiao', 'mao']];
  for (const [i, step] of ['l3s36a_read', 'l3s36a_signs', 'l3s36a_hear2', 'l3s36a_say'].entries()) {
    const p = i ? await visit(await page.context().newPage(), 'picnic', { step }) : await visit(page, 'picnic', { step });
    const ids = (await p.state()).targets.map(t => t.id); for (const [a, b] of same) expect(ids.includes(a) && ids.includes(b), `${step}: ${a} and ${b}`).toBe(false);
  }
});

/** Reading steps: a notice in Chinese only, and one of four places. */
const READ: [string, string[]][] = [['l3s36a_read', ['credit', 'bank', 'card', 'jiao']], ['l3s36b_read', ['banana', 'sum', 'melon', 'fresh']], ['l3s36c_read', ['same', 'yum', 'kinds']]];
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
    ['l3s36a_say', [['一公斤', '一个人'], ['多少', '不要'], ['钱', '水']], ['一公斤', '多少', '钱']],
    ['l3s36a_say', [['我', '猫'], ['不要', '要'], ['五斤', '两斤']], ['我', '要', '两斤']],
    ['l3s36a_say', [['那是', '这是'], ['我的', '你的'], ['银行卡', '手机']], ['这是', '我的', '银行卡']],
  ],
  [
    ['l3s36b_say', [['猫', '我'], ['要', '不要'], ['西瓜', '香蕉']], ['我', '要', '香蕉']],
    ['l3s36b_say', [['别', '请'], ['喝', '加'], ['一点儿糖', '一点儿水']], ['请', '加', '一点儿水']],
    ['l3s36b_say', [['一个', '一共'], ['十', '五'], ['斤', '元']], ['一共', '十', '元']],
  ],
  [
    ['l3s36c_say', [['你', '猫'], ['卖', '喜欢'], ['哪种', '哪儿']], ['你', '喜欢', '哪种']],
    ['l3s36c_say', [['这两个', '那个人'], ['颜色', '大小'], ['差不多', '不好看']], ['这两个', '大小', '差不多']],
    ['l3s36c_say', [['手机', '蛋糕'], ['好吃', '好看'], ['吗', '极了']], ['蛋糕', '好吃', '极了']],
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
  ['l3s36a_read', 'l3s36a_hear1', [['还差五角', 'jiao'], ['我的银行卡', 'card'], ['银行在前面', 'bank'], ['有信用卡', 'credit']]],
  ['l3s36a_signs', 'l3s36a_hear2', [['一公斤多少钱', 'kilo'], ['五毛钱', 'mao'], ['银行在前面', 'bank']]],
  ['l3s36a_say', 'l3s36a_jin', [['我要三斤', 'three'], ['我要五斤', 'five'], ['我要两斤', 'two']]],
  ['l3s36b_read', 'l3s36b_hear1', [['西瓜真大', 'melon'], ['很新鲜', 'fresh'], ['一共十元', 'sum'], ['我要香蕉', 'banana']]],
  ['l3s36b_signs', 'l3s36b_hear2', [['不要糖', 'plain'], ['真甜', 'sweet'], ['请加一点儿水', 'water']]],
  ['l3s36c_signs1', 'l3s36c_hear1', [['水里有冰', 'ice'], ['冰激凌', 'cone'], ['今天有蛋糕', 'cake']]],
  ['l3s36c_read', 'l3s36c_hear2', [['好吃极了', 'yum'], ['你喜欢哪种', 'kinds'], ['大小差不多', 'same']]],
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

for (const [from, step] of [['l3s36a_read', 'l3s36a_hear1'], ['l3s36a_signs', 'l3s36a_hear2'], ['l3s36a_say', 'l3s36a_jin'], ['l3s36a_ink2', 'l3s36a_pig'], ['l3s36b_read', 'l3s36b_hear1'], ['l3s36b_signs', 'l3s36b_hear2'], ['l3s36b_ink2', 'l3s36b_pig'], ['l3s36c_signs1', 'l3s36c_hear1'], ['l3s36c_read', 'l3s36c_hear2'], ['l3s36c_receipt', 'l3s36c_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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
  ['l3s36a_intro', ['an', 'baker']],
  ['l3s36a_weigh', ['an', 'baker']],
  ['l3s36a_end', ['an', 'baker']],
  ['l3s36b_intro', ['an', 'baker']],
  ['l3s36b_basket', ['an', 'baker']],
  ['l3s36b_end', ['an', 'baker']],
  ['l3s36c_intro', ['an', 'baker']],
  ['l3s36c_receipt', ['an', 'baker']],
  ['l3s36c_film', ['an', 'baker']],
  ['l3s36c_end', ['an', 'baker']],
]);
