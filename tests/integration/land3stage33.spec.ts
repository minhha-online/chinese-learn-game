// Stage 33, Room zero (design/stage-33-plan.md), played in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(240_000);
const A = ['宾馆', '服务', '员', '客人', '欢迎', '层', '电梯'], B = ['楼梯', '室', '卫生间', '空调', '电', '灯', '关'], C = ['开机', '关机', '卡', '换', '方便', '满意'];
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 33', first: 'l3s33a_intro', last: 'l3s33a_end', words: A,
    steps: ['l3s33a_teach1', 'l3s33a_read', 'l3s33a_hear1', 'l3s33a_ink1', 'l3s33a_teach2', 'l3s33a_signs', 'l3s33a_hear2', 'l3s33a_say', 'l3s33a_ink2', 'l3s33a_lift', 'l3s33a_pig'],
    serve: [], lies: ['l3s33a_hear1', 'l3s33a_hear2', 'l3s33a_lift', 'l3s33a_pig'], tap: ['l3s33a_read', 'l3s33a_hear1', 'l3s33a_signs', 'l3s33a_hear2', 'l3s33a_say', 'l3s33a_lift', 'l3s33a_pig'], wrong: 18,
  },
  {
    n: 'the second chapter of Stage 33', first: 'l3s33b_intro', last: 'l3s33b_end', words: B,
    steps: ['l3s33b_teach1', 'l3s33b_read', 'l3s33b_hear1', 'l3s33b_ink1', 'l3s33b_teach2', 'l3s33b_signs', 'l3s33b_hear2', 'l3s33b_say', 'l3s33b_ink2', 'l3s33b_dark', 'l3s33b_pig'],
    serve: [], lies: ['l3s33b_hear1', 'l3s33b_hear2', 'l3s33b_dark', 'l3s33b_pig'], tap: ['l3s33b_read', 'l3s33b_hear1', 'l3s33b_signs', 'l3s33b_hear2', 'l3s33b_say', 'l3s33b_dark', 'l3s33b_pig'], wrong: 18,
  },
  {
    n: 'the third chapter of Stage 33', first: 'l3s33c_intro', last: 'l3s33c_end', words: C,
    steps: ['l3s33c_teach1', 'l3s33c_signs1', 'l3s33c_hear1', 'l3s33c_ink1', 'l3s33c_teach2', 'l3s33c_read', 'l3s33c_hear2', 'l3s33c_say', 'l3s33c_ink2', 'l3s33c_ask', 'l3s33c_power', 'l3s33c_pig', 'l3s33c_film'],
    serve: [], lies: ['l3s33c_hear1', 'l3s33c_hear2', 'l3s33c_pig'], tap: ['l3s33c_signs1', 'l3s33c_hear1', 'l3s33c_read', 'l3s33c_hear2', 'l3s33c_say', 'l3s33c_ask', 'l3s33c_power', 'l3s33c_pig'], wrong: 18,
  },
];
CHAPTERS.forEach(checkChapter);

/** Stage 32 is not there yet: the first chapter opens by itself until it is linked. */
const CHAPTER_IDS = [
  ['l3s33a_intro', 'l3s33a_intro', 'l3s33a_end', ['hsk3_0033', 'hsk3_0133', 'hsk3_0449', 'hsk3_0234', 'hsk3_0178', 'hsk3_0049', 'hsk3_0091']],
  ['l3s33a_end', 'l3s33b_intro', 'l3s33b_end', ['hsk3_0259', 'hsk3_0332', 'hsk3_0375', 'hsk3_0237', 'hsk3_0090', 'hsk3_0088', 'hsk3_0151']],
  ['l3s33b_end', 'l3s33c_intro', 'l3s33c_end', ['hsk3_0226', 'hsk3_0152', 'hsk3_0223', 'hsk3_0175', 'hsk3_0116', 'hsk3_0264']],
] as const;

for (const [prev, start, end, ids] of CHAPTER_IDS) test(`${prev} leads on to ${start} -> ${end}, every word gets reading, listening and writing turns${end === 'l3s33c_end' ? ', and it replays' : ''}`, async ({ page }) => {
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
  if (end === 'l3s33c_end') {
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('l3s33a_intro');
  }
  expect(p.errors).toEqual([]);
});

for (const [step, who] of [['l3s33a_end', ['clerk', 'pigsy']], ['l3s33b_end', ['clerk', 'pigsy']], ['l3s33c_end', ['clerk', 'pigsy']]] as const) test(`after a reload at ${step}, the checkpoint is still there`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (let i = 0; i < 2; i++) {
    await p.wait(50); const s = await p.state(), place = s.place as unknown as Record<string, unknown>;
    expect(s.quest).toBe(step); for (const k of who) expect(place[k], k).not.toBeNull();
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  }
  expect(p.errors).toEqual([]);
});

test('the elevator: the doors change places for every guest, and a wrong floor shows what came from there', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'l3s33a_ink2' }); await p.until('l3s33a_lift');
  // Floors 2, 4, 1, 3 at first: 4 is too high, and 1 is too low.
  for (const [n, [zh, door]] of ([['三层', 'four'], ['二层', 'three'], ['一层', 'two']] as const).entries()) {
    await p.wait(60); expect((await spoken(page)).at(-1)).toContain(zh); expect((await p.state()).targets.find(t => t.right)!.id).toBe(door);
    if (!n) {
      await pick(p, 'two'); await p.wait(20); expect(await page.locator('#msg').innerText()).toContain('4'); expect((await p.state()).miss).toBe(1); await p.wait(230);
      await pick(p, 'three'); await p.wait(20); expect(await page.locator('#msg').innerText()).toContain('xô'); expect((await p.state()).miss).toBe(2); await p.wait(230);
      expect((await spoken(page)).at(-1), 'the guest says it again').toContain(zh);
    }
    await pick(p, door); await p.wait(220);
  }
  expect((await p.state()).solved).toBe(true); expect(p.errors).toEqual([]);
});

test('the power cut: each line needs one thing, and every other one wakes the rooster and says what it was', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'l3s33b_ink2' }); await p.until('l3s33b_dark'); let miss = 0;
  for (const [zh, id] of [['楼梯', 'stairs'], ['卫生间的灯', 'bath'], ['关空调', 'ac']] as const) {
    const told = new Set<string>();
    for (const other of ['stairs', 'bath', 'ac', 'desk'].filter(o => o !== id)) { await p.wait(230); await pick(p, other); await p.wait(20); told.add(await page.locator('#msg').innerText()); expect((await p.state()).miss).toBe(++miss); }
    expect(told.size).toBe(3); for (const t of told) expect(t).toContain('Ò ó o');
    await p.wait(230); expect((await spoken(page)).at(-1)).toContain(zh); expect((await p.state()).targets.find(t => t.right)!.id).toBe(id);
    await pick(p, id); await p.wait(220);
  }
  expect((await p.state()).solved).toBe(true); expect(p.errors).toEqual([]);
});

for (const [id, zh] of [['happy', '我很满意'], ['unhappy', '我不满意']] as const) test(`either opinion of the room is a good answer (${id}), and it counts for no word`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'l3s33c_ask' }); await p.wait(40);
  const before = (await kept(page, 'picnic')).words;
  expect((await p.state()).targets.every(t => t.right)).toBe(true);
  await pick(p, id); await p.wait(20);
  expect(await p.state()).toMatchObject({ solved: true, miss: 0 }); expect((await spoken(page)).at(-1)).toContain(zh);
  expect((await kept(page, 'picnic')).words).toEqual(before);
  await p.until('l3s33c_power'); expect(p.errors).toEqual([]);
});

test('the desk computer: turned off, reloaded and started again, it still finds the way out', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'l3s33c_power' }), line = async (zh: string): Promise<void> => { await p.wait(130); expect((await spoken(page)).at(-1)).toContain(zh); };
  await line('请开机'); await pick(p, 'screen'); await p.wait(20); expect(await p.state()).toMatchObject({ solved: false, miss: 0 });
  await pick(p, 'terminal'); await line('零号房间的卡');
  for (const id of ['eight', 'three']) { await pick(p, id); await p.wait(20); expect((await p.state()).solved).toBe(false); expect((await page.locator('#msg').innerText()).length).toBeGreaterThan(20); }
  await pick(p, 'zero'); await line('请关机');
  // The wrong machine goes off: it is started again, and the card is still in it.
  await pick(p, 'terminal'); await line('请开机'); expect((await p.state()).targets.find(t => t.right)!.id).toBe('terminal');
  await pick(p, 'terminal'); await line('请关机');
  // With the power off again, a reload goes back to the start of the scene, and it can be finished.
  await pick(p, 'terminal'); await p.wait(20); await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  expect((await p.state()).quest).toBe('l3s33c_power'); await line('请开机');
  await pick(p, 'terminal'); await p.wait(130); await pick(p, 'zero'); await p.wait(130); await pick(p, 'screen'); await p.wait(20);
  expect(await p.state()).toMatchObject({ solved: true, miss: 0 }); expect(p.errors).toEqual([]);
});

test('员 and 室 are credited alone, never as the longer word they stand in', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'l3s33a_read' }); await p.until('l3s33a_teach2', 30);
  const s = await kept(page, 'picnic'), yuan = s.words[IDS['员']] as { read: number; heard: number; used: number };
  for (const n of [yuan.read, yuan.heard, yuan.used]) expect(n).toBeGreaterThanOrEqual(1);
  expect(IDS['服务员'] && s.words[IDS['服务员']], '服务员').toBeFalsy();
  expect(p.errors).toEqual([]);
});

/** Reading steps: a notice in Chinese only, and one of four places. */
const READ: [string, string[]][] = [['l3s33a_read', ['serve', 'guest', 'front', 'clerk']], ['l3s33b_read', ['room', 'stairs', 'ac', 'bath']], ['l3s33c_read', ['handy', 'unhappy', 'swap', 'happy']]];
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
    ['l3s33a_say', [['她是', '猫是'], ['服务', '学习'], ['员', '票']], ['她是', '服务', '员']],
    ['l3s33a_say', [['客人', '小狗'], ['住在', '坐在'], ['三层', '三点']], ['客人', '住在', '三层']],
    ['l3s33a_say', [['请', '别'], ['吃', '坐'], ['电梯', '椅子']], ['请', '坐', '电梯']],
  ],
  [
    ['l3s33b_say', [['卫生间', '小猫'], ['吃', '在'], ['左边', '桌子']], ['卫生间', '在', '左边']],
    ['l3s33b_say', [['别', '请'], ['开', '喝'], ['空调', '电视']], ['请', '开', '空调']],
    ['l3s33b_say', [['请', '别'], ['开', '关'], ['灯', '门']], ['请', '关', '灯']],
  ],
  [
    ['l3s33c_say', [['我想', '小狗想'], ['吃', '换'], ['房间', '米饭']], ['我想', '换', '房间']],
    ['l3s33c_say', [['这儿', '老师'], ['不', '很'], ['方便', '便宜']], ['这儿', '很', '方便']],
    ['l3s33c_say', [['你', '电视'], ['满意', '下雨'], ['吗', '了']], ['你', '满意', '吗']],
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
  ['l3s33a_read', 'l3s33a_hear1', [['服务员', 'clerk'], ['宾馆在前面', 'front'], ['客人来了', 'guest'], ['服务很好', 'serve']]],
  ['l3s33a_signs', 'l3s33a_hear2', [['三层', 'three'], ['坐电梯', 'lift'], ['欢迎', 'welcome']]],
  ['l3s33b_read', 'l3s33b_hear1', [['开空调', 'ac'], ['在教室里', 'room'], ['卫生间在左边', 'bath'], ['走楼梯', 'stairs']]],
  ['l3s33b_signs', 'l3s33b_hear2', [['请开灯', 'lamp'], ['请关门', 'door'], ['还有电吗', 'power']]],
  ['l3s33c_signs1', 'l3s33c_hear1', [['你的卡', 'card'], ['请开机', 'boot'], ['手机关机了', 'phone']]],
  ['l3s33c_read', 'l3s33c_hear2', [['很满意', 'happy'], ['很方便', 'handy'], ['换房间', 'swap']]],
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

for (const [from, step] of [['l3s33a_read', 'l3s33a_hear1'], ['l3s33a_signs', 'l3s33a_hear2'], ['l3s33a_ink2', 'l3s33a_lift'], ['l3s33a_ink2', 'l3s33a_pig'], ['l3s33b_read', 'l3s33b_hear1'], ['l3s33b_signs', 'l3s33b_hear2'], ['l3s33b_ink2', 'l3s33b_dark'], ['l3s33b_ink2', 'l3s33b_pig'], ['l3s33c_signs1', 'l3s33c_hear1'], ['l3s33c_read', 'l3s33c_hear2'], ['l3s33c_power', 'l3s33c_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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
  ['l3s33a_intro', ['clerk', 'pigsy']], ['l3s33a_end', ['clerk', 'pigsy']],
  ['l3s33b_intro', ['clerk', 'pigsy']], ['l3s33b_end', ['clerk', 'pigsy']],
  ['l3s33c_intro', ['clerk', 'pigsy']], ['l3s33c_film', ['clerk', 'neighbour', 'pigsy']], ['l3s33c_end', ['clerk', 'pigsy']],
]);
