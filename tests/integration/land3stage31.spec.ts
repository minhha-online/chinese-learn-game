// Stage 31, North on the back (design/stage-31-plan.md), played in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(240_000);
const A = ['地图', '方向', '向', '北', '东', '南', '西'], B = ['东北', '东南', '西北', '西南', '北方', '南方', '东方'], C = ['西方', '市', '城市', '附近', '到处', '中间'];
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 31', first: 'l3s31a_intro', last: 'l3s31a_end', words: A,
    steps: ['l3s31a_teach1', 'l3s31a_read', 'l3s31a_hear1', 'l3s31a_ink1', 'l3s31a_teach2', 'l3s31a_signs', 'l3s31a_turn', 'l3s31a_say', 'l3s31a_ink2', 'l3s31a_pig'],
    serve: [], lies: ['l3s31a_hear1', 'l3s31a_turn', 'l3s31a_pig'], tap: ['l3s31a_read', 'l3s31a_hear1', 'l3s31a_signs', 'l3s31a_turn', 'l3s31a_say', 'l3s31a_pig'], wrong: 18,
  },
  {
    n: 'the second chapter of Stage 31', first: 'l3s31b_intro', last: 'l3s31b_end', words: B,
    steps: ['l3s31b_teach1', 'l3s31b_read', 'l3s31b_hear1', 'l3s31b_ink1', 'l3s31b_glass', 'l3s31b_teach2', 'l3s31b_signs', 'l3s31b_hear2', 'l3s31b_say', 'l3s31b_ink2', 'l3s31b_pig'],
    serve: [], lies: ['l3s31b_hear1', 'l3s31b_hear2', 'l3s31b_pig'], tap: ['l3s31b_read', 'l3s31b_hear1', 'l3s31b_signs', 'l3s31b_hear2', 'l3s31b_say', 'l3s31b_pig'], wrong: 18,
  },
  {
    n: 'the third chapter of Stage 31', first: 'l3s31c_intro', last: 'l3s31c_end', words: C,
    steps: ['l3s31c_teach1', 'l3s31c_signs1', 'l3s31c_hear1', 'l3s31c_ink1', 'l3s31c_teach2', 'l3s31c_read', 'l3s31c_hear2', 'l3s31c_say', 'l3s31c_ink2', 'l3s31c_glass', 'l3s31c_pig', 'l3s31c_film'],
    serve: [], lies: ['l3s31c_hear1', 'l3s31c_hear2', 'l3s31c_pig'], tap: ['l3s31c_signs1', 'l3s31c_hear1', 'l3s31c_read', 'l3s31c_hear2', 'l3s31c_say', 'l3s31c_pig'], wrong: 18,
  },
];
CHAPTERS.forEach(checkChapter);

/** Stage 30 is not there yet: the first chapter opens by itself until it is linked. */
const CHAPTER_IDS = [
  ['l3s31a_intro', 'l3s31a_intro', 'l3s31a_end', ['hsk3_0095', 'hsk3_0120', 'hsk3_0381', 'hsk3_0018', 'hsk3_0097', 'hsk3_0272', 'hsk3_0378']],
  ['l3s31a_end', 'l3s31b_intro', 'l3s31b_end', ['hsk3_0098', 'hsk3_0101', 'hsk3_0392', 'hsk3_0398', 'hsk3_0019', 'hsk3_0274', 'hsk3_0100']],
  ['l3s31b_end', 'l3s31c_intro', 'l3s31c_end', ['hsk3_0394', 'hsk3_0330', 'hsk3_0059', 'hsk3_0131', 'hsk3_0076', 'hsk3_0480']],
] as const;

for (const [prev, start, end, ids] of CHAPTER_IDS) test(`${prev} leads on to ${start} -> ${end}, every word gets reading, listening and writing turns${end === 'l3s31c_end' ? ', and it replays' : ''}`, async ({ page }) => {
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
  if (end === 'l3s31c_end') {
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('l3s31a_intro');
  }
  expect(p.errors).toEqual([]);
});

for (const [step, who] of [['l3s31a_end', ['an', 'seller']], ['l3s31b_end', ['an', 'seller']], ['l3s31c_end', ['an', 'seller']]] as const) test(`after a reload at ${step}, the checkpoint is still there`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (let i = 0; i < 2; i++) {
    await p.wait(50); const s = await p.state(), place = s.place as unknown as Record<string, unknown>;
    expect(s.quest).toBe(step); for (const k of who) expect(place[k], k).not.toBeNull();
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  }
  expect(p.errors).toEqual([]);
});

test('north stays with the clock however often the map is turned, and only left and right move', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'l3s31a_turn' });
  // The same bearing is called twice, before and after the map is turned: another side of the floor is right.
  for (const [n, [zh, side]] of ([['往北走', 'far'], ['往北走', 'right'], ['往东走', 'left'], ['往南走', 'right']] as const).entries()) {
    await p.wait(60); expect((await spoken(page)).at(-1)).toContain(zh); expect((await p.state()).targets.find(t => t.right)!.id).toBe(side);
    if (n === 1) { await pick(p, 'far'); await p.wait(20); expect(await page.locator('#msg').innerText()).toContain('đồng hồ'); expect((await p.state()).miss).toBe(1); await p.wait(200); }
    await pick(p, side); await p.wait(220);
  }
  expect((await p.state()).solved).toBe(true); expect(p.errors).toEqual([]);
});

/** The photograph on glass: every pin slips out of the back, and each wrong one says why. */
for (const [step, wrong] of [['l3s31b_glass', ['west']], ['l3s31c_glass', ['west', 'hat']]] as const) test(`${step}: a pin holds only on the front of the glass, in the one right place`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step }); await p.wait(40);
  const texts = new Set<string>(), shut = async (): Promise<void> => { await p.wait(20); expect(await p.state()).toMatchObject({ solved: false, miss: 0 }); texts.add(await page.locator('#msg').innerText()); };
  for (const id of [...wrong, 'east']) { await pick(p, id); await shut(); }
  await pick(p, 'flip'); await shut(); for (const id of wrong) { await pick(p, id); await shut(); }
  // Turned back again, the right place is wrong once more.
  await pick(p, 'flip'); await shut(); await pick(p, 'east'); await shut();
  expect(texts.size).toBe(wrong.length * 2 + 3); for (const t of texts) expect(t.length).toBeGreaterThan(20);
  await pick(p, 'flip'); await p.wait(20); await pick(p, 'east'); await p.wait(20);
  expect(await p.state()).toMatchObject({ solved: true, miss: 0 }); expect(p.errors).toEqual([]);
});

/** Reading steps: a notice in Chinese only, and one of four places. */
const READ: [string, string[]][] = [['l3s31a_read', ['north', 'ways', 'ahead', 'map']], ['l3s31b_read', ['se', 'stop', 'sw', 'home']], ['l3s31c_read', ['crowd', 'near', 'middle']]];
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
    ['l3s31a_say', [['请', '别'], ['吃', '看'], ['地图', '手机']], ['请', '看', '地图']],
    ['l3s31a_say', [['我家', '猫'], ['不在', '在'], ['东边', '西边']], ['我家', '在', '东边']],
    ['l3s31a_say', [['先', '别'], ['向南', '向北'], ['走', '看']], ['先', '向北', '走']],
  ],
  [
    ['l3s31b_say', [['往', '从'], ['东北', '东南'], ['走', '来']], ['往', '东南', '走']],
    ['l3s31b_say', [['猫', '车站'], ['在', '不在'], ['东北边', '西北边']], ['车站', '在', '东北边']],
    ['l3s31b_say', [['地图', '她'], ['来自', '去过'], ['北方', '南方']], ['她', '来自', '南方']],
  ],
  [
    ['l3s31c_say', [['猫', '车站'], ['就在', '不在'], ['附近', '中间']], ['车站', '就在', '附近']],
    ['l3s31c_say', [['这个', '那个'], ['包子', '城市'], ['很大', '很小']], ['这个', '城市', '很大']],
    ['l3s31c_say', [['他', '我'], ['在', '不在'], ['左边', '中间']], ['我', '在', '中间']],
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
  ['l3s31a_read', 'l3s31a_hear1', [['向前走', 'ahead'], ['请看地图', 'map'], ['往北走', 'north'], ['方向对吗', 'ways']]],
  ['l3s31b_read', 'l3s31b_hear1', [['在西北边', 'home'], ['往东南走', 'se'], ['在东北边', 'stop'], ['往西南走', 'sw']]],
  ['l3s31b_signs', 'l3s31b_hear2', [['来自南方', 'south'], ['住在北方', 'north'], ['来自东方', 'east']]],
  ['l3s31c_signs1', 'l3s31c_hear1', [['这个城市很大', 'city'], ['去过西方', 'west'], ['这个市', 'live']]],
  ['l3s31c_read', 'l3s31c_hear2', [['在中间', 'middle'], ['就在附近', 'near'], ['到处都是人', 'crowd']]],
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

for (const [from, step] of [['l3s31a_read', 'l3s31a_hear1'], ['l3s31a_signs', 'l3s31a_turn'], ['l3s31a_ink2', 'l3s31a_pig'], ['l3s31b_read', 'l3s31b_hear1'], ['l3s31b_signs', 'l3s31b_hear2'], ['l3s31b_ink2', 'l3s31b_pig'], ['l3s31c_signs1', 'l3s31c_hear1'], ['l3s31c_read', 'l3s31c_hear2'], ['l3s31c_glass', 'l3s31c_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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
  ['l3s31a_intro', ['an', 'seller']], ['l3s31a_turn', ['an', 'seller']], ['l3s31a_end', ['an', 'seller']],
  ['l3s31b_intro', ['an', 'seller']], ['l3s31b_glass', ['an', 'seller']], ['l3s31b_end', ['an', 'seller']],
  ['l3s31c_intro', ['an', 'seller']], ['l3s31c_glass', ['an', 'seller']], ['l3s31c_film', ['an', 'seller']], ['l3s31c_end', ['an', 'seller']],
]);
