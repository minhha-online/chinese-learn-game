// Stage 67, The weight of a shadow (design/stage-67-plan.md), played in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(240_000);
const A = ['克', '千克', '量', '体重', '数', '数字', '算'], B = ['数量', '倍', '超过', '达到', '减', '加上', '共'], C = ['剩', '不够', '够', '至少', '少量', '大量'];
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 67', first: 'rv_s67a_intro', last: 'rv_s67a_end', words: A,
    steps: ['rv_s67a_teach1', 'rv_s67a_signs', 'rv_s67a_hear1', 'rv_s67a_ink1', 'rv_s67a_teach2', 'rv_s67a_read', 'rv_s67a_hear2', 'rv_s67a_say', 'rv_s67a_ink2', 'rv_s67a_dials', 'rv_s67a_pig'],
    serve: [], lies: ['rv_s67a_hear1', 'rv_s67a_hear2', 'rv_s67a_dials', 'rv_s67a_pig'], tap: ['rv_s67a_signs', 'rv_s67a_hear1', 'rv_s67a_read', 'rv_s67a_hear2', 'rv_s67a_say', 'rv_s67a_dials', 'rv_s67a_pig'], wrong: 18,
  },
  {
    n: 'the second chapter of Stage 67', first: 'rv_s67b_intro', last: 'rv_s67b_end', words: B,
    steps: ['rv_s67b_teach1', 'rv_s67b_signs', 'rv_s67b_hear1', 'rv_s67b_ink1', 'rv_s67b_teach2', 'rv_s67b_read', 'rv_s67b_hear2', 'rv_s67b_say', 'rv_s67b_ink2', 'rv_s67b_record', 'rv_s67b_piles', 'rv_s67b_pig'],
    serve: [], lies: ['rv_s67b_hear1', 'rv_s67b_hear2', 'rv_s67b_piles', 'rv_s67b_pig'], tap: ['rv_s67b_signs', 'rv_s67b_hear1', 'rv_s67b_read', 'rv_s67b_hear2', 'rv_s67b_say', 'rv_s67b_record', 'rv_s67b_piles', 'rv_s67b_pig'], wrong: 18,
  },
  {
    n: 'the third chapter of Stage 67', first: 'rv_s67c_intro', last: 'rv_s67c_end', words: C,
    steps: ['rv_s67c_teach1', 'rv_s67c_signs', 'rv_s67c_hear1', 'rv_s67c_ink1', 'rv_s67c_teach2', 'rv_s67c_read', 'rv_s67c_hear2', 'rv_s67c_say', 'rv_s67c_ink2', 'rv_s67c_share', 'rv_s67c_trays', 'rv_s67c_peel', 'rv_s67c_pig', 'rv_s67c_film'],
    serve: [], lies: ['rv_s67c_hear1', 'rv_s67c_hear2', 'rv_s67c_trays', 'rv_s67c_pig'], tap: ['rv_s67c_signs', 'rv_s67c_hear1', 'rv_s67c_read', 'rv_s67c_hear2', 'rv_s67c_say', 'rv_s67c_share', 'rv_s67c_trays', 'rv_s67c_peel', 'rv_s67c_pig'], wrong: 18,
  },
];
CHAPTERS.forEach(checkChapter);

/** Stage 66 is not linked yet: the first chapter opens by itself until it is. */
const CHAPTER_IDS = [
  ['rv_s67a_intro', 'rv_s67a_intro', 'rv_s67a_end', ['hsk4_0424', 'hsk4_0567', 'hsk4_0462', 'hsk4_0731', 'hsk4_0684', 'hsk4_0699', 'hsk4_0701']],
  ['rv_s67a_end', 'rv_s67b_intro', 'rv_s67b_end', ['hsk4_0689', 'hsk4_0020', 'hsk4_0071', 'hsk4_0117', 'hsk4_0325', 'hsk4_0359', 'hsk4_0249']],
  ['rv_s67b_end', 'rv_s67c_intro', 'rv_s67c_end', ['hsk4_0641', 'hsk4_0050', 'hsk4_0259', 'hsk4_0949', 'hsk4_0633', 'hsk4_0123']],
] as const;

for (const [prev, start, end, ids] of CHAPTER_IDS) test(`${prev} leads on to ${start} -> ${end}, every word gets reading, listening and writing turns${end === 'rv_s67c_end' ? ', and it replays' : ''}`, async ({ page }) => {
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
  if (end === 'rv_s67c_end') {
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('rv_s67a_intro');
  }
  expect(p.errors).toEqual([]);
});

for (const [step, who] of [['rv_s67a_end', ['grandpa', 'eater']], ['rv_s67b_end', ['grandpa', 'eater']], ['rv_s67c_end', ['grandpa', 'eater']]] as const) test(`after a reload at ${step}, the checkpoint is still there`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (let i = 0; i < 2; i++) {
    await p.wait(50); const s = await p.state(), place = s.place as unknown as Record<string, unknown>;
    expect(s.quest).toBe(step); for (const k of who) expect(place[k], k).not.toBeNull();
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  }
  expect(p.errors).toEqual([]);
});

/** Each line is heard once: it names one of four dials, boards or trays, and a wrong one changes nothing. Exactly ten is twice five, eight has not reached it and twelve is past it; five packets are just enough for five. */
const ROUTES: [string, string, [string, string][], string][] = [
  ['rv_s67a_ink2', 'rv_s67a_dials', [['这个箱子五千克', 'ks'], ['这张纸五克', 'gs'], ['他的体重是五十千克', 'kl'], ['这个小玩具五十克', 'gl']], 'gs'],
  ['rv_s67b_record', 'rv_s67b_piles', [['今天的数量正好是昨天的两倍', 'eq'], ['今天比昨天多，但是没达到两倍', 'less'], ['今天的数量超过了昨天的两倍', 'more'], ['今天减了两包，共三包', 'minus']], 'more'],
  ['rv_s67c_share', 'rv_s67c_trays', [['茶叶不够，至少还需要两包', 'two'], ['茶叶够了，还剩两包', 'left'], ['茶叶不够，至少还需要四包', 'four'], ['茶叶正好够，一包也不剩', 'exact']], 'exact'],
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

/** The extra label comes off, and the second shadow goes with it. It asks for no word, so it counts for none, and it stays off after a reload. */
test('rv_s67c_peel: peeling the label takes the second shadow away, and counts for no word', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'rv_s67c_trays' }); await p.until('rv_s67c_peel'); await p.wait(40);
  const s = await p.state(), before = await kept(page, 'picnic');
  expect(s.kind).toBeFalsy(); expect(s.targets.map(t => [t.id, t.right])).toEqual([['peel', true]]);
  await pick(p, 'peel'); await p.wait(40);
  expect(await p.state()).toMatchObject({ solved: true, miss: 0 });
  expect((await spoken(page)).at(-1)).toContain('现在只剩一个影子了');
  const after = await kept(page, 'picnic');
  expect(after.words).toEqual(before.words); expect(after.skills).toEqual(before.skills);
  await p.until('rv_s67c_end'); await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  expect((await p.state()).quest).toBe('rv_s67c_end'); expect(p.errors).toEqual([]);
});

/** Steps that finish a sentence about a scene: what is right, what else is right, and what is not. A wrong one changes nothing, and says why. */
const CHOSEN: [string, [string, string[], string[]][]][] = [
  // The threshold: exactly ten reaches the target of ten, and only eleven is over it.
  ['rv_s67b_record', [['加上', [], ['减', '倍']], ['减', [], ['加上', '超过']], ['达到', [], ['超过', '减']], ['超过', [], ['共', '倍']]]],
  ['rv_s67c_share', [['少量', [], ['大量', '不够']], ['大量', [], ['至少', '少量']], ['至少', [], ['剩', '大量']], ['剩', [], ['够', '少量']]]],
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
const READ: [string, string[]][] = [['rv_s67a_read', ['pick', 'table', 'sum']], ['rv_s67b_read', ['rain', 'shoes', 'team']], ['rv_s67c_read', ['papers', 'salt', 'plane']]];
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
    ['rv_s67a_say', [['我买了', '我吃了'], ['五百克', '五百年'], ['茶叶', '月亮']], ['我买了', '五百克', '茶叶']],
    ['rv_s67a_say', [['护士', '老虎'], ['给孩子', '给月亮'], ['量体温', '洗头发']], ['护士', '给孩子', '量体温']],
    ['rv_s67a_say', [['你算一下', '你唱一下'], ['这些茶叶', '这些老虎'], ['多少钱', '几岁了']], ['你算一下', '这些茶叶', '多少钱']],
  ],
  [
    ['rv_s67b_say', [['今天的数量', '今天的老虎'], ['是昨天的', '是月亮的'], ['两倍', '妈妈']], ['今天的数量', '是昨天的', '两倍']],
    ['rv_s67b_say', [['来的人', '来的猫'], ['超过', '吃了'], ['一百个', '一百碗']], ['来的人', '超过', '一百个']],
    ['rv_s67b_say', [['四包', '四只猫'], ['加上两包', '加上两条鱼'], ['共六包', '共六岁']], ['四包', '加上两包', '共六包']],
  ],
  [
    ['rv_s67c_say', [['桌子上的茶', '天上的月亮'], ['已经', '去年'], ['够喝了', '结婚了']], ['桌子上的茶', '已经', '够喝了']],
    ['rv_s67c_say', [['从这里', '从床上'], ['到工厂', '到厨房'], ['至少半小时', '最多半小时']], ['从这里', '到工厂', '至少半小时']],
    ['rv_s67c_say', [['菜里', '鞋里'], ['只加', '别加'], ['少量的盐', '大量的盐']], ['菜里', '只加', '少量的盐']],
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
  ['rv_s67a_signs', 'rv_s67a_hear1', [['请给我称两千克苹果', 'kilo'], ['护士刚给孩子量了体温', 'temp'], ['我买了五百克苹果', 'apples'], ['最近他的体重增加了不少', 'body']]],
  ['rv_s67a_read', 'rv_s67a_hear2', [['你算一下一共多少钱', 'sum'], ['请你在纸上写一个自己喜欢的数', 'pick'], ['请再检查一遍表格里的数字', 'table']]],
  ['rv_s67b_signs', 'rv_s67b_hear1', [['今天来的人超过一百个', 'crowd'], ['我们需要核对一下商品的数量', 'count'], ['经过努力，他终于达到了自己的目标', 'goal'], ['这个房间是那个的两倍大', 'rooms']]],
  ['rv_s67b_read', 'rv_s67b_hear2', [['我们这个小组共有十名同学', 'team'], ['这双鞋原价两百，现在减五十', 'shoes'], ['今天下雨，加上堵车，我迟到了', 'rain']]],
  ['rv_s67c_signs', 'rv_s67c_hear1', [['我们准备的时间还不够', 'late'], ['离考试结束还剩十分钟', 'exam'], ['桌子上的水果已经够吃了', 'fruit']]],
  ['rv_s67c_read', 'rv_s67c_hear2', [['菜里只需要加少量的盐', 'salt'], ['从这里到机场至少需要半小时', 'plane'], ['他为了写报告收集了大量资料', 'papers']]],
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

for (const [from, step] of [['rv_s67a_signs', 'rv_s67a_hear1'], ['rv_s67a_read', 'rv_s67a_hear2'], ['rv_s67a_ink2', 'rv_s67a_dials'], ['rv_s67a_ink2', 'rv_s67a_pig'], ['rv_s67b_signs', 'rv_s67b_hear1'], ['rv_s67b_read', 'rv_s67b_hear2'], ['rv_s67b_record', 'rv_s67b_piles'], ['rv_s67b_record', 'rv_s67b_pig'], ['rv_s67c_signs', 'rv_s67c_hear1'], ['rv_s67c_read', 'rv_s67c_hear2'], ['rv_s67c_share', 'rv_s67c_trays'], ['rv_s67c_share', 'rv_s67c_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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
  ['rv_s67a_intro', ['grandpa', 'pigsy']], ['rv_s67a_end', ['grandpa', 'eater']],
  ['rv_s67b_intro', ['grandpa', 'eater']], ['rv_s67b_end', ['grandpa', 'eater']],
  ['rv_s67c_intro', ['grandpa', 'eater']], ['rv_s67c_film', ['grandpa', 'eater']], ['rv_s67c_end', ['grandpa', 'eater']],
]);
