// Stage 59, The suitcase in the sky (design/stage-59-plan.md), played in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(240_000);
const A = ['航班', '转机', '降落', '登机', '安检', '证件', '证'], B = ['身份证', '签证', '使馆', '国籍', '国际', '首都', '亚洲'], C = ['过程', '背', '背包', '重:hsk4_0955', '减轻', '待'];
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 59', first: 'rv_s59a_intro', last: 'rv_s59a_end', words: A,
    steps: ['rv_s59a_teach1', 'rv_s59a_signs', 'rv_s59a_hear1', 'rv_s59a_ink1', 'rv_s59a_teach2', 'rv_s59a_read', 'rv_s59a_hear2', 'rv_s59a_say', 'rv_s59a_ink2', 'rv_s59a_gate', 'rv_s59a_pig'],
    serve: [], lies: ['rv_s59a_hear1', 'rv_s59a_hear2', 'rv_s59a_gate', 'rv_s59a_pig'], tap: ['rv_s59a_signs', 'rv_s59a_hear1', 'rv_s59a_read', 'rv_s59a_hear2', 'rv_s59a_say', 'rv_s59a_gate', 'rv_s59a_pig'], wrong: 18,
  },
  {
    n: 'the second chapter of Stage 59', first: 'rv_s59b_intro', last: 'rv_s59b_end', words: B,
    steps: ['rv_s59b_teach1', 'rv_s59b_signs', 'rv_s59b_hear1', 'rv_s59b_ink1', 'rv_s59b_teach2', 'rv_s59b_read', 'rv_s59b_hear2', 'rv_s59b_say', 'rv_s59b_ink2', 'rv_s59b_desk', 'rv_s59b_pig'],
    serve: [], lies: ['rv_s59b_hear1', 'rv_s59b_hear2', 'rv_s59b_pig'], tap: ['rv_s59b_signs', 'rv_s59b_hear1', 'rv_s59b_read', 'rv_s59b_hear2', 'rv_s59b_say', 'rv_s59b_desk', 'rv_s59b_pig'], wrong: 18,
  },
  {
    n: 'the third chapter of Stage 59', first: 'rv_s59c_intro', last: 'rv_s59c_end', words: C,
    steps: ['rv_s59c_teach1', 'rv_s59c_signs', 'rv_s59c_hear1', 'rv_s59c_ink1', 'rv_s59c_teach2', 'rv_s59c_read', 'rv_s59c_hear2', 'rv_s59c_say', 'rv_s59c_ink2', 'rv_s59c_load', 'rv_s59c_pig', 'rv_s59c_film'],
    serve: [], lies: ['rv_s59c_hear1', 'rv_s59c_hear2', 'rv_s59c_load', 'rv_s59c_pig'], tap: ['rv_s59c_signs', 'rv_s59c_hear1', 'rv_s59c_read', 'rv_s59c_hear2', 'rv_s59c_say', 'rv_s59c_load', 'rv_s59c_pig'], wrong: 18,
  },
];
CHAPTERS.forEach(checkChapter);

/** Stage 58 is not linked yet: the first chapter opens by itself until it is. */
const CHAPTER_IDS = [
  ['rv_s59a_intro', 'rv_s59a_intro', 'rv_s59a_end', ['hsk4_0286', 'hsk4_0966', 'hsk4_0334', 'hsk4_0146', 'hsk4_0005', 'hsk4_0929', 'hsk4_0924']],
  ['rv_s59a_end', 'rv_s59b_intro', 'rv_s59b_end', ['hsk4_0640', 'hsk4_0569', 'hsk4_0655', 'hsk4_0278', 'hsk4_0279', 'hsk4_0676', 'hsk4_0857']],
  ['rv_s59b_end', 'rv_s59c_intro', 'rv_s59c_end', ['hsk4_0277', 'hsk4_0021', 'hsk4_0022', 'hsk4_0955', 'hsk4_0338', 'hsk4_0120']],
] as const;

for (const [prev, start, end, ids] of CHAPTER_IDS) test(`${prev} leads on to ${start} -> ${end}, every word gets reading, listening and writing turns${end === 'rv_s59c_end' ? ', and it replays' : ''}`, async ({ page }) => {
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
  if (end === 'rv_s59c_end') {
    expect(s.words.hsk4_0086, '重 chóng, again, is another entry than 重 zhòng, heavy').toBeUndefined();
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('rv_s59a_intro');
  }
  expect(p.errors).toEqual([]);
});

for (const [step, who] of [['rv_s59a_end', ['groundcrew', 'likeness']], ['rv_s59b_end', ['groundcrew', 'likeness']], ['rv_s59c_end', ['groundcrew', 'likeness']]] as const) test(`after a reload at ${step}, the checkpoint is still there`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (let i = 0; i < 2; i++) {
    await p.wait(50); const s = await p.state(), place = s.place as unknown as Record<string, unknown>;
    expect(s.quest).toBe(step); for (const k of who) expect(place[k], k).not.toBeNull();
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  }
  expect(p.errors).toEqual([]);
});

/** The steps for the ear with a story of their own: which dial shows the time that is said, and which notice says what is announced. */
const ROUTES: [string, string, [string, string][], string][] = [
  // The suitcase follows the loudspeaker. In the third chapter each thing goes on the plane or stays.
  ['rv_s59a_ink2', 'rv_s59a_gate', [['这里是安检，请拿出证件', 'scan'], ['要转机的人，请走这边', 'swap'], ['开始登机了，请大家排队', 'door'], ['飞机降落了，我们去接她吧', 'land']], 'swap'],
  ['rv_s59c_ink2', 'rv_s59c_load', [['那个大箱子太重了，别带走', 'box'], ['少带几张地图，可以减轻一点儿', 'maps'], ['不下雨了，雨伞待在这儿吧', 'stay'], ['背包你自己背着吧', 'pack']], 'pack'],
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
  // The paper passengers, each with the wrong papers.
  ['rv_s59b_desk', [['身份证', [], ['使馆', '首都']], ['国籍', [], ['国际', '签证']], ['使馆', [], ['银行', '厨房']], ['亚洲', [], ['国际', '北京']]]],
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
const READ: [string, string[]][] = [['rv_s59a_read', ['student', 'check', 'papers']], ['rv_s59b_read', ['asia', 'abroad', 'capital']], ['rv_s59c_read', ['home', 'heavy', 'music']]];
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
    ['rv_s59a_say', [['我们的', '他们的'], ['航班', '电影'], ['晚点了', '下课了']], ['我们的', '航班', '晚点了']],
    ['rv_s59a_say', [['请在', '别在'], ['北京', '床上'], ['转机', '游泳']], ['请在', '北京', '转机']],
    ['rv_s59a_say', [['过安检', '去公园'], ['要带', '别带'], ['证件', '鸡蛋']], ['过安检', '要带', '证件']],
  ],
  [
    ['rv_s59b_say', [['我要', '他要'], ['去使馆', '去超市'], ['办签证', '买牛奶']], ['我要', '去使馆', '办签证']],
    ['rv_s59b_say', [['请去', '别去'], ['国际', '最小的'], ['机场', '厨房']], ['请去', '国际', '机场']],
    ['rv_s59b_say', [['北京', '桌子'], ['是', '不是'], ['首都', '水果']], ['北京', '是', '首都']],
  ],
  [
    ['rv_s59c_say', [['这个背包', '这杯茶'], ['太', '不'], ['重了', '甜了']], ['这个背包', '太', '重了']],
    ['rv_s59c_say', [['请帮我', '别给我'], ['减轻', '介绍'], ['一点儿', '五十年']], ['请帮我', '减轻', '一点儿']],
    ['rv_s59c_say', [['雨伞', '月亮'], ['待在', '忘了'], ['这里', '名字']], ['雨伞', '待在', '这里']],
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
  ['rv_s59a_signs', 'rv_s59a_hear1', [['去上海的航班需要在北京转机', 'link'], ['因为下大雨，我们的航班晚点了', 'rain'], ['航班马上就要开始登机了', 'board'], ['飞机已经安全降落了', 'landed']]],
  ['rv_s59a_read', 'rv_s59a_hear2', [['去机场别忘了带证件', 'papers'], ['上飞机前要先过安检', 'check'], ['进图书馆要带学生证', 'student']]],
  ['rv_s59b_signs', 'rv_s59b_hear1', [['下个月出国前我要办好签证', 'visa'], ['请在表格上填写你的姓名和国籍', 'form'], ['办理银行卡需要带身份证', 'bank'], ['他明天要去使馆办理签证', 'embassy']]],
  ['rv_s59b_read', 'rv_s59b_hear2', [['北京是中国的首都', 'capital'], ['明天我们要去国际机场接朋友', 'abroad'], ['中国和越南都是亚洲国家', 'asia']]],
  ['rv_s59c_signs', 'rv_s59c_hear1', [['他背着书包去上学', 'school'], ['学习的过程虽然辛苦但很有趣', 'study'], ['我的书和电脑都在背包里', 'laptop']]],
  ['rv_s59c_read', 'rv_s59c_hear2', [['这个箱子太重了，我搬不动', 'heavy'], ['多听音乐可以减轻工作压力', 'music'], ['下雨了，我想待在家里看书', 'home']]],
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

for (const [from, step] of [['rv_s59a_signs', 'rv_s59a_hear1'], ['rv_s59a_read', 'rv_s59a_hear2'], ['rv_s59a_ink2', 'rv_s59a_gate'], ['rv_s59a_ink2', 'rv_s59a_pig'], ['rv_s59b_signs', 'rv_s59b_hear1'], ['rv_s59b_read', 'rv_s59b_hear2'], ['rv_s59b_ink2', 'rv_s59b_pig'], ['rv_s59c_signs', 'rv_s59c_hear1'], ['rv_s59c_read', 'rv_s59c_hear2'], ['rv_s59c_ink2', 'rv_s59c_load'], ['rv_s59c_ink2', 'rv_s59c_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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
  expect(s.words.hsk4_0086).toBeUndefined();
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
  ['rv_s59a_intro', ['groundcrew', 'likeness']], ['rv_s59a_end', ['groundcrew', 'likeness']],
  ['rv_s59b_intro', ['groundcrew', 'likeness']], ['rv_s59b_end', ['groundcrew', 'likeness']],
  ['rv_s59c_intro', ['groundcrew', 'likeness']], ['rv_s59c_film', ['groundcrew', 'likeness']], ['rv_s59c_end', ['groundcrew', 'likeness']],
]);
