// Stage 55, A village under a dot (design/stage-55-plan.md), played in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(240_000);
const A = ['城', '村', '家乡', '农村', '老家', '北部', '南部'], B = ['东部', '西部', '区', '市区', '郊区', '街道', '对面'], C = ['周围', '眼前', '左右', '距离', '公里', '大约'];
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 55', first: 'rv_s55a_intro', last: 'rv_s55a_end', words: A,
    steps: ['rv_s55a_teach1', 'rv_s55a_signs', 'rv_s55a_hear1', 'rv_s55a_ink1', 'rv_s55a_teach2', 'rv_s55a_read', 'rv_s55a_hear2', 'rv_s55a_say', 'rv_s55a_ink2', 'rv_s55a_pins', 'rv_s55a_pig'],
    serve: [], lies: ['rv_s55a_hear1', 'rv_s55a_hear2', 'rv_s55a_pins', 'rv_s55a_pig'], tap: ['rv_s55a_signs', 'rv_s55a_hear1', 'rv_s55a_read', 'rv_s55a_hear2', 'rv_s55a_say', 'rv_s55a_pins', 'rv_s55a_pig'], wrong: 18,
  },
  {
    n: 'the second chapter of Stage 55', first: 'rv_s55b_intro', last: 'rv_s55b_end', words: B,
    steps: ['rv_s55b_teach1', 'rv_s55b_quarters', 'rv_s55b_hear1', 'rv_s55b_ink1', 'rv_s55b_teach2', 'rv_s55b_read', 'rv_s55b_hear2', 'rv_s55b_say', 'rv_s55b_signs', 'rv_s55b_ink2', 'rv_s55b_pig'],
    serve: [], lies: ['rv_s55b_hear1', 'rv_s55b_hear2', 'rv_s55b_pig'], tap: ['rv_s55b_quarters', 'rv_s55b_hear1', 'rv_s55b_read', 'rv_s55b_hear2', 'rv_s55b_say', 'rv_s55b_signs', 'rv_s55b_pig'], wrong: 18,
  },
  {
    n: 'the third chapter of Stage 55', first: 'rv_s55c_intro', last: 'rv_s55c_end', words: C,
    steps: ['rv_s55c_teach1', 'rv_s55c_signs', 'rv_s55c_hear1', 'rv_s55c_ink1', 'rv_s55c_teach2', 'rv_s55c_read', 'rv_s55c_hear2', 'rv_s55c_say', 'rv_s55c_ink2', 'rv_s55c_dial', 'rv_s55c_pig', 'rv_s55c_film'],
    serve: [], lies: ['rv_s55c_hear1', 'rv_s55c_hear2', 'rv_s55c_dial', 'rv_s55c_pig'], tap: ['rv_s55c_signs', 'rv_s55c_hear1', 'rv_s55c_read', 'rv_s55c_hear2', 'rv_s55c_say', 'rv_s55c_dial', 'rv_s55c_pig'], wrong: 18,
  },
];
CHAPTERS.forEach(checkChapter);

/** Stage 54 is not linked yet: the first chapter opens by itself until it is. */
const CHAPTER_IDS = [
  ['rv_s55a_intro', 'rv_s55a_intro', 'rv_s55a_end', ['hsk4_0075', 'hsk4_0107', 'hsk4_0361', 'hsk4_0536', 'hsk4_0455', 'hsk4_0023', 'hsk4_0520']],
  ['rv_s55a_end', 'rv_s55b_intro', 'rv_s55b_end', ['hsk4_0164', 'hsk4_0811', 'hsk4_0592', 'hsk4_0663', 'hsk4_0348', 'hsk4_0369', 'hsk4_0171']],
  ['rv_s55b_end', 'rv_s55c_intro', 'rv_s55c_end', ['hsk4_0960', 'hsk4_0851', 'hsk4_0996', 'hsk4_0414', 'hsk4_0254', 'hsk4_0141']],
] as const;

for (const [prev, start, end, ids] of CHAPTER_IDS) test(`${prev} leads on to ${start} -> ${end}, every word gets reading, listening and writing turns${end === 'rv_s55c_end' ? ', and it replays' : ''}`, async ({ page }) => {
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
  if (end === 'rv_s55c_end') {
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('rv_s55a_intro');
  }
  expect(p.errors).toEqual([]);
});

for (const [step, who] of [['rv_s55a_end', ['an', 'likeness']], ['rv_s55b_end', ['an', 'likeness']], ['rv_s55c_end', ['an', 'likeness']]] as const) test(`after a reload at ${step}, the checkpoint is still there`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (let i = 0; i < 2; i++) {
    await p.wait(50); const s = await p.state(), place = s.place as unknown as Record<string, unknown>;
    expect(s.quest).toBe(step); for (const k of who) expect(place[k], k).not.toBeNull();
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  }
  expect(p.errors).toEqual([]);
});

/** The steps for the ear with a story of their own: where each pin goes, and which signpost is close enough to what is said. */
const ROUTES: [string, string, [string, string][], string][] = [
  ['rv_s55a_ink2', 'rv_s55a_pins', [['北部有很多山', 'hills'], ['城里有很多人', 'gate'], ['我老家在城南', 'below'], ['我现在住在村里', 'lane']], 'lane'],
  // The posts say 9.8, 5.2, 2.0 and 0.0: a round number is right for the one that is near it.
  ['rv_s55c_ink2', 'rv_s55c_dial', [['距离车站大约十公里', 'far'], ['还有五公里左右', 'mid'], ['只有两公里了', 'near'], ['车站就在眼前', 'here']], 'mid'],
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
  // The page is turned in every round. In the third its glow is gone, and in the fourth its scale is another: the right part is still where N says.
  ['rv_s55b_quarters', [['东部', [], ['南部', '西部']], ['西部', [], ['北部', '东部']], ['北部', [], ['东部', '南部']], ['南部', [], ['东部', '北部']]]],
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
const READ: [string, string[]][] = [['rv_s55a_read', ['north', 'farm', 'south', 'train']], ['rv_s55b_read', ['town', 'across', 'suburb', 'street']], ['rv_s55c_read', ['km', 'around', 'ten', 'apart']]];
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
    ['rv_s55a_say', [['你爸爸', '你老家'], ['在', '不在'], ['哪天', '哪儿']], ['你老家', '在', '哪儿']],
    ['rv_s55a_say', [['北部', '南部'], ['有个', '没有'], ['大城', '小村']], ['南部', '有个', '小村']],
    ['rv_s55a_say', [['他们', '我们'], ['离开', '去'], ['农村', '学校']], ['我们', '去', '农村']],
  ],
  [
    ['rv_s55b_say', [['从', '离'], ['郊区', '市区'], ['出发', '不远']], ['从', '市区', '出发']],
    ['rv_s55b_say', [['走过', '看见'], ['那条', '这条'], ['街道', '船']], ['走过', '这条', '街道']],
    ['rv_s55b_say', [['学校', '郊区'], ['就在', '不在'], ['里面', '对面']], ['郊区', '就在', '对面']],
  ],
  [
    ['rv_s55c_say', [['知道', '距离'], ['车站', '公司'], ['多大', '多远']], ['距离', '车站', '多远']],
    ['rv_s55c_say', [['不到', '大约'], ['五', '九'], ['公里', '分钟']], ['大约', '五', '公里']],
    ['rv_s55c_say', [['看看', '听听'], ['我', '你'], ['周围', '后面']], ['看看', '你', '周围']],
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
  ['rv_s55a_signs', 'rv_s55a_hear1', [['住在一个小村子里', 'village'], ['我一定回家乡看看', 'fest'], ['这座古城有很多游客', 'city']]],
  ['rv_s55a_read', 'rv_s55a_hear2', [['坐高铁回老家', 'train'], ['国家南部的天气很暖和', 'south'], ['我爷爷奶奶住在农村', 'farm'], ['这个国家的北部冬天很冷', 'north']]],
  ['rv_s55b_quarters', 'rv_s55b_hear1', [['很多大城市都在中国东部', 'east'], ['很有名的住宅区', 'block'], ['我想去中国西部旅游', 'west']]],
  ['rv_s55b_read', 'rv_s55b_hear2', [['雨后街道变得非常干净', 'street'], ['我家住在市区', 'town'], ['学校对面有一家很好吃的饭店', 'across'], ['喜欢住在安静的郊区', 'suburb']]],
  ['rv_s55c_signs', 'rv_s55c_hear1', [['我家周围有很多小饭馆', 'around'], ['从我家到公司要二十分钟左右', 'about'], ['解决眼前的问题', 'front']]],
  ['rv_s55c_read', 'rv_s55c_hear2', [['走到地铁站大约需要十分钟', 'ten'], ['我家距离地铁站只有五百米', 'apart'], ['我家离公司大概有五公里', 'km']]],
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

for (const [from, step] of [['rv_s55a_signs', 'rv_s55a_hear1'], ['rv_s55a_read', 'rv_s55a_hear2'], ['rv_s55a_ink2', 'rv_s55a_pins'], ['rv_s55a_ink2', 'rv_s55a_pig'], ['rv_s55b_quarters', 'rv_s55b_hear1'], ['rv_s55b_read', 'rv_s55b_hear2'], ['rv_s55b_ink2', 'rv_s55b_pig'], ['rv_s55c_signs', 'rv_s55c_hear1'], ['rv_s55c_read', 'rv_s55c_hear2'], ['rv_s55c_ink2', 'rv_s55c_dial'], ['rv_s55c_ink2', 'rv_s55c_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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
  ['rv_s55a_intro', ['an', 'likeness']], ['rv_s55a_end', ['an', 'likeness']],
  ['rv_s55b_intro', ['an', 'likeness']], ['rv_s55b_end', ['an', 'likeness']],
  ['rv_s55c_intro', ['an', 'likeness']], ['rv_s55c_film', ['an', 'likeness']], ['rv_s55c_end', ['an', 'likeness']],
]);
