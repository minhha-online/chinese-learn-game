// Stage 57, Sixty seconds to the hour (design/stage-57-plan.md), played in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(240_000);
const A = ['表', '秒', '准', '准确', '准时', '按时', '提前'], B = ['迟', '错过', '赶', '赶紧', '赶快', '赶上', '差点儿'], C = ['来不及', '来得及', '等到', '到来', '推迟', '取消'];
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 57', first: 'rv_s57a_intro', last: 'rv_s57a_end', words: A,
    steps: ['rv_s57a_teach1', 'rv_s57a_signs', 'rv_s57a_hear1', 'rv_s57a_ink1', 'rv_s57a_teach2', 'rv_s57a_read', 'rv_s57a_hear2', 'rv_s57a_say', 'rv_s57a_ink2', 'rv_s57a_dials', 'rv_s57a_pig'],
    serve: [], lies: ['rv_s57a_hear1', 'rv_s57a_hear2', 'rv_s57a_dials', 'rv_s57a_pig'], tap: ['rv_s57a_signs', 'rv_s57a_hear1', 'rv_s57a_read', 'rv_s57a_hear2', 'rv_s57a_say', 'rv_s57a_dials', 'rv_s57a_pig'], wrong: 18,
  },
  {
    n: 'the second chapter of Stage 57', first: 'rv_s57b_intro', last: 'rv_s57b_end', words: B,
    steps: ['rv_s57b_teach1', 'rv_s57b_signs', 'rv_s57b_hear1', 'rv_s57b_ink1', 'rv_s57b_teach2', 'rv_s57b_read', 'rv_s57b_hear2', 'rv_s57b_say', 'rv_s57b_ink2', 'rv_s57b_go', 'rv_s57b_pig'],
    serve: [], lies: ['rv_s57b_hear1', 'rv_s57b_hear2', 'rv_s57b_pig'], tap: ['rv_s57b_signs', 'rv_s57b_hear1', 'rv_s57b_read', 'rv_s57b_hear2', 'rv_s57b_say', 'rv_s57b_go', 'rv_s57b_pig'], wrong: 18,
  },
  {
    n: 'the third chapter of Stage 57', first: 'rv_s57c_intro', last: 'rv_s57c_end', words: C,
    steps: ['rv_s57c_teach1', 'rv_s57c_signs', 'rv_s57c_hear1', 'rv_s57c_ink1', 'rv_s57c_teach2', 'rv_s57c_read', 'rv_s57c_hear2', 'rv_s57c_say', 'rv_s57c_ink2', 'rv_s57c_board', 'rv_s57c_pig', 'rv_s57c_film'],
    serve: [], lies: ['rv_s57c_hear1', 'rv_s57c_hear2', 'rv_s57c_board', 'rv_s57c_pig'], tap: ['rv_s57c_signs', 'rv_s57c_hear1', 'rv_s57c_read', 'rv_s57c_hear2', 'rv_s57c_say', 'rv_s57c_board', 'rv_s57c_pig'], wrong: 18,
  },
];
CHAPTERS.forEach(checkChapter);

/** Stage 56 is not linked yet: the first chapter opens by itself until it is. */
const CHAPTER_IDS = [
  ['rv_s57a_intro', 'rv_s57a_intro', 'rv_s57a_end', ['hsk4_0028', 'hsk4_0508', 'hsk4_0971', 'hsk4_0972', 'hsk4_0973', 'hsk4_0007', 'hsk4_0728']],
  ['rv_s57a_end', 'rv_s57b_intro', 'rv_s57b_end', ['hsk4_0084', 'hsk4_0108', 'hsk4_0219', 'hsk4_0227', 'hsk4_0229', 'hsk4_0232', 'hsk4_0073']],
  ['rv_s57b_end', 'rv_s57c_intro', 'rv_s57c_end', ['hsk4_0448', 'hsk4_0449', 'hsk4_0145', 'hsk4_0131', 'hsk4_0752', 'hsk4_0605']],
] as const;

for (const [prev, start, end, ids] of CHAPTER_IDS) test(`${prev} leads on to ${start} -> ${end}, every word gets reading, listening and writing turns${end === 'rv_s57c_end' ? ', and it replays' : ''}`, async ({ page }) => {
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
  if (end === 'rv_s57c_end') {
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('rv_s57a_intro');
  }
  expect(p.errors).toEqual([]);
});

for (const [step, who] of [['rv_s57a_end', ['an', 'clockmaker']], ['rv_s57b_end', ['an', 'clockmaker']], ['rv_s57c_end', ['an', 'clockmaker']]] as const) test(`after a reload at ${step}, the checkpoint is still there`, async ({ page }) => {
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
  // The dials never move; the messages do. Ten to ten is where a meeting at ten puts somebody who comes ten minutes early.
  ['rv_s57a_ink2', 'rv_s57a_dials', [['我的表现在是九点', 'now'], ['请提前十分钟到', 'before'], ['十点准时出发', 'sharp'], ['还有十秒就到十二点了', 'noon']], 'sharp'],
  ['rv_s57c_ink2', 'rv_s57c_board', [['大巴推迟到十点出发', 'delay'], ['今天的大巴取消了', 'cancel'], ['现在上车还来得及', 'intime'], ['门关了，来不及了', 'over']], 'cancel'],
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
  // One departure, one second apart each time: on the step, behind the bus, a scarf in the door, and an empty road.
  ['rv_s57b_go', [['赶上', [], ['错过', '准时']], ['错过', [], ['赶上', '准确']], ['差点儿', [], ['已经', '每天']], ['迟', [], ['准', '早']]]],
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
const READ: [string, string[]][] = [['rv_s57a_read', ['pills', 'early', 'nine']], ['rv_s57b_read', ['wake', 'nearly', 'caught']], ['rv_s57c_read', ['later', 'rained', 'year']]];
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
    ['rv_s57a_say', [['请', '别'], ['看你的', '忘了你的'], ['表', '书']], ['请', '看你的', '表']],
    ['rv_s57a_say', [['九点', '每天'], ['准时', '最后'], ['开始', '睡觉']], ['九点', '准时', '开始']],
    ['rv_s57a_say', [['我们', '他们'], ['提前', '没有'], ['出发', '睡觉']], ['我们', '提前', '出发']],
  ],
  [
    ['rv_s57b_say', [['你', '车'], ['赶快', '别'], ['上车', '下车']], ['你', '赶快', '上车']],
    ['rv_s57b_say', [['我们', '他们'], ['没错过', '错过了'], ['大巴', '飞机']], ['我们', '没错过', '大巴']],
    ['rv_s57b_say', [['我', '你'], ['差点儿', '已经'], ['迟到了', '睡着了']], ['我', '差点儿', '迟到了']],
  ],
  [
    ['rv_s57c_say', [['现在', '昨天'], ['出发', '睡觉'], ['还来得及', '来不及了']], ['现在', '出发', '还来得及']],
    ['rv_s57c_say', [['请', '别'], ['等到', '睡到'], ['十点', '明天']], ['请', '等到', '十点']],
    ['rv_s57c_say', [['火车', '比赛'], ['没有', '已经'], ['取消', '开始']], ['火车', '没有', '取消']],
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
  ['rv_s57a_signs', 'rv_s57a_hear1', [['请再等我十秒钟', 'ten'], ['他的手表走得很准', 'exact'], ['他买了一块新表', 'buy'], ['请把准确的时间告诉我', 'ask']]],
  ['rv_s57a_read', 'rv_s57a_hear2', [['我们必须提前买火车票', 'early'], ['会议九点准时开始', 'nine'], ['你每天要按时吃药', 'pills']]],
  ['rv_s57b_signs', 'rv_s57b_hear1', [['我们得早点儿出门去赶飞机', 'flight'], ['你来得太迟了，电影已经开始了', 'movie'], ['天快黑了，我们赶紧回家吧', 'dusk'], ['我起床晚了，错过了早上的公交车', 'missed']]],
  ['rv_s57b_read', 'rv_s57b_hear2', [['我今天早上差点儿迟到了', 'nearly'], ['要迟到了，你赶快起床吧', 'wake'], ['我们刚好赶上了最后一班车', 'caught']]],
  ['rv_s57c_signs', 'rv_s57c_hear1', [['我会一直等到你回来', 'wait'], ['快点儿走，不然要来不及了', 'late'], ['现在出门还来得及赶上火车', 'home']]],
  ['rv_s57c_read', 'rv_s57c_hear2', [['因为下雨，今天的比赛取消了', 'rained'], ['会议推迟到明天下午', 'later'], ['大家都在期待新年的到来', 'year']]],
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

for (const [from, step] of [['rv_s57a_signs', 'rv_s57a_hear1'], ['rv_s57a_read', 'rv_s57a_hear2'], ['rv_s57a_ink2', 'rv_s57a_dials'], ['rv_s57a_ink2', 'rv_s57a_pig'], ['rv_s57b_signs', 'rv_s57b_hear1'], ['rv_s57b_read', 'rv_s57b_hear2'], ['rv_s57b_ink2', 'rv_s57b_pig'], ['rv_s57c_signs', 'rv_s57c_hear1'], ['rv_s57c_read', 'rv_s57c_hear2'], ['rv_s57c_ink2', 'rv_s57c_board'], ['rv_s57c_ink2', 'rv_s57c_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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
  ['rv_s57a_intro', ['an', 'clockmaker']], ['rv_s57a_end', ['an', 'clockmaker']],
  ['rv_s57b_intro', ['an', 'clockmaker']], ['rv_s57b_end', ['an', 'clockmaker']],
  ['rv_s57c_intro', ['an', 'clockmaker']], ['rv_s57c_film', ['an', 'clockmaker']], ['rv_s57c_end', ['an', 'clockmaker']],
]);
