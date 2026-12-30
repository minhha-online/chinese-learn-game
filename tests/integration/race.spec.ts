// Stage 23, First place, empty seats (design/stage-23-plan.md), played in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(240_000);
const A = ['男孩儿', '女孩儿', '小孩儿', '高', '个子', '比', '最'], B = ['球', '篮球', '打', '足球', '踢', '跑', '跑步', '快', '慢'], C = ['得', '地', '笑', '着'];
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 23', first: 'xa_intro', last: 'xa_end', words: A,
    steps: ['xa_tian', 'xa_yu', 'xa_teach1', 'xa_signs1', 'xa_hear1', 'xa_ink1', 'xa_stool', 'xa_teach2', 'xa_signs2', 'xa_hear2', 'xa_say', 'xa_ink2', 'xa_pig'],
    serve: [], lies: ['xa_hear1', 'xa_hear2', 'xa_pig'],
    tap: ['xa_signs1', 'xa_hear1', 'xa_signs2', 'xa_hear2', 'xa_say', 'xa_pig'], wrong: 20,
  },
  {
    n: 'the second chapter of Stage 23', first: 'xb_intro', last: 'xb_end', words: B,
    steps: ['xb_teach1', 'xb_feet', 'xb_signs1', 'xb_hear1', 'xb_ink1', 'xb_teach2', 'xb_signs2', 'xb_hear2', 'xb_say', 'xb_ink2', 'xb_pig'],
    serve: [], lies: ['xb_hear1', 'xb_hear2', 'xb_pig'],
    tap: ['xb_signs1', 'xb_hear1', 'xb_signs2', 'xb_hear2', 'xb_say', 'xb_pig'], wrong: 20,
  },
  {
    n: 'the third chapter of Stage 23', first: 'xc_intro', last: 'xc_end', words: C,
    steps: ['xc_teach1', 'xc_signs', 'xc_hear', 'xc_ink1', 'xc_say', 'xc_ink2', 'xc_pig', 'xc_board'],
    serve: [], lies: ['xc_hear', 'xc_pig'],
    tap: ['xc_signs', 'xc_hear', 'xc_say', 'xc_pig'], wrong: 14,
  },
];
CHAPTERS.forEach(checkChapter);

for (const { first, last, words } of CHAPTERS) test(`${first} -> ${last}: every word gets reading, listening and writing turns${last === 'xc_end' ? ', and the stage replays' : ''}`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: first });
  await p.until(last, 90);
  const s = await kept(page, 'picnic');
  expect(s.at).toMatchObject({ picnic: last });
  for (const w of words) {
    const r = s.words[IDS[w]] as { met: boolean; due: number; escaped: boolean; read: number; heard: number; used: number };
    expect(r, w).toMatchObject({ met: true, due: s.day + 1, escaped: false });
    expect(r.read, `${w} read`).toBeGreaterThanOrEqual(1);
    expect(r.heard, `${w} heard`).toBeGreaterThanOrEqual(1);
    expect(r.used, `${w} used`).toBeGreaterThanOrEqual(1);
  }
  if (last === 'xc_end') { await p.key('KeyN'); expect((await p.state()).quest).toBe('xa_intro'); }
  expect(p.errors).toEqual([]);
});

/** What each chapter leaves behind is still there on another day. */
for (const [step, left, line] of [['xa_end', { marks: true }, ''], ['xb_end', { finish: true }, ''], ['xc_end', { mirror: true }, '您要面条儿吗']] as const) test(`after a reload ${step} is as it was left`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (let i = 0; i < 2; i++) {
    await p.wait(60); const s = await p.state();
    expect(s.quest).toBe(step); expect(s.place).toMatchObject(left);
    if (line) expect((await spoken(page)).some(e => e.includes(line))).toBe(true);
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  }
  expect(p.errors).toEqual([]);
});

test('the camera shows only heads at first, and then the stool under Pigsy', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'xa_stool' });
  await p.wait(30); expect((await p.state()).place).toMatchObject({ stool: true });
  expect(p.errors).toEqual([]);
});

/** Order-building steps: every wrong combination gets its own distinct gag, only the right order advances. */
const TEAMS = [['我们', '他们'], ['打', '踢'], ['篮球', '足球']];
const BUILT: [string, string[][], string[]][][] = [
  [
    ['xa_say', [['小天', '小雪'], ['比小明', '比八戒'], ['高', '贵']], ['小天', '比小明', '高']],
    ['xa_say', [['谁', '哪儿'], ['最', '不'], ['高', '贵']], ['谁', '最', '高']],
    ['xa_say', [['她', '他'], ['个子', '名字'], ['很高', '很贵']], ['她', '个子', '很高']],
  ],
  [
    ['xb_say', TEAMS, ['我们', '打', '篮球']],
    ['xb_say', TEAMS, ['他们', '踢', '足球']],
    ['xb_say', [['跑', '走'], ['快', '慢'], ['一点儿', '一下']], ['跑', '快', '一点儿']],
  ],
  [
    ['xc_say', [['她', '他'], ['跑得', '跑着'], ['很快', '很慢']], ['她', '跑得', '很快']],
    ['xc_say', [['她', '他'], ['慢慢地', '慢慢得'], ['走', '跑']], ['她', '慢慢地', '走']],
    ['xc_say', [['她', '他'], ['笑着', '笑得'], ['跑', '走']], ['她', '笑着', '跑']],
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
  ['xa_signs1', 'xa_hear1', [['男孩儿', 'boy'], ['小孩儿', 'kids'], ['女孩儿', 'girl']]],
  ['xa_signs2', 'xa_hear2', [['小天比小明高', 'tian'], ['小雨最高', 'yu'], ['小雪个子很高', 'xue']]],
  ['xb_signs1', 'xb_hear1', [['打篮球', 'court'], ['我的球', 'girl'], ['踢足球', 'pitch']]],
  ['xb_signs2', 'xb_hear2', [['跑步', 'run'], ['很慢', 'slow'], ['很快', 'fast']]],
  ['xc_signs', 'xc_hear', [['慢慢地走', 'slow'], ['笑着跑', 'smile'], ['跑得很快', 'fast']]],
];
for (const [from, step, calls] of MEANT) test(`${step}: each line that is heard matches one of four things`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: from });
  await p.until(step);
  for (const [zh, id] of calls) {
    await p.wait(60); const s = await p.state();
    expect((await spoken(page)).at(-1)).toContain(zh); expect(s.targets.length).toBe(4); expect(s.targets.find(t => t.right)!.id).toBe(id);
    await pick(p, id); await p.wait(220);
  }
  expect(await p.state()).toMatchObject({ solved: true, miss: 0 });
});

for (const [from, step] of [['xa_signs1', 'xa_hear1'], ['xa_signs2', 'xa_hear2'], ['xa_ink2', 'xa_pig'], ['xb_signs1', 'xb_hear1'], ['xb_signs2', 'xb_hear2'], ['xb_ink2', 'xb_pig'], ['xc_signs', 'xc_hear'], ['xc_ink2', 'xc_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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

const SIGHT = [
  ['xa_intro', 'girl'], ['xa_intro', 'eater'], ['xa_tian', 'tian'], ['xa_tian', 'yu'], ['xa_yu', 'yu'], ['xa_stool', 'pigsy'], ['xa_stool', 'tian'], ['xa_end', 'tian'], ['xa_end', 'eater'],
  ['xb_intro', 'girl'], ['xb_end', 'yu'], ['xb_end', 'eater'],
  ['xc_intro', 'girl'], ['xc_intro', 'eater'], ['xc_board', 'eater'], ['xc_end', 'eater'],
] as const;
checkSight(SIGHT);
