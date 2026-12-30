// Stage 39, Four seasons before lunch (design/stage-39-plan.md), played in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(240_000);
const A = ['四季', '季节', '季', '春天', '夏天', '秋天', '冬天'], B = ['开花', '太阳', '月亮', '风', '刮', '伞', '雨衣'], C = ['凉快', '变', '变成', '变化', '越', '照'];
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 39', first: 'l3s39a_intro', last: 'l3s39a_end', words: A,
    steps: ['l3s39a_teach1', 'l3s39a_read', 'l3s39a_hear1', 'l3s39a_ink1', 'l3s39a_teach2', 'l3s39a_signs', 'l3s39a_hear2', 'l3s39a_say', 'l3s39a_ink2', 'l3s39a_wheel', 'l3s39a_pig'],
    serve: [], lies: ['l3s39a_hear1', 'l3s39a_hear2', 'l3s39a_wheel', 'l3s39a_pig'], tap: ['l3s39a_read', 'l3s39a_hear1', 'l3s39a_signs', 'l3s39a_hear2', 'l3s39a_say', 'l3s39a_wheel', 'l3s39a_pig'], wrong: 18,
  },
  {
    n: 'the second chapter of Stage 39', first: 'l3s39b_intro', last: 'l3s39b_end', words: B,
    steps: ['l3s39b_teach1', 'l3s39b_read', 'l3s39b_hear1', 'l3s39b_ink1', 'l3s39b_teach2', 'l3s39b_signs', 'l3s39b_hear2', 'l3s39b_say', 'l3s39b_ink2', 'l3s39b_gear', 'l3s39b_pig'],
    serve: [], lies: ['l3s39b_hear1', 'l3s39b_hear2', 'l3s39b_gear', 'l3s39b_pig'], tap: ['l3s39b_read', 'l3s39b_hear1', 'l3s39b_signs', 'l3s39b_hear2', 'l3s39b_say', 'l3s39b_gear', 'l3s39b_pig'], wrong: 18,
  },
  {
    n: 'the third chapter of Stage 39', first: 'l3s39c_intro', last: 'l3s39c_end', words: C,
    steps: ['l3s39c_teach1', 'l3s39c_signs', 'l3s39c_hear1', 'l3s39c_ink1', 'l3s39c_teach2', 'l3s39c_read', 'l3s39c_hear2', 'l3s39c_say', 'l3s39c_ink2', 'l3s39c_trend', 'l3s39c_pig', 'l3s39c_film'],
    serve: [], lies: ['l3s39c_hear1', 'l3s39c_hear2', 'l3s39c_pig'], tap: ['l3s39c_signs', 'l3s39c_hear1', 'l3s39c_read', 'l3s39c_hear2', 'l3s39c_say', 'l3s39c_trend', 'l3s39c_pig'], wrong: 18,
  },
];
CHAPTERS.forEach(checkChapter);

/** Stage 38 is not there yet: the first chapter opens by itself until it is linked. */
const CHAPTER_IDS = [
  ['l3s39a_intro', 'l3s39a_intro', 'l3s39a_end', ['hsk3_0345', 'hsk3_0213', 'hsk3_0188', 'hsk3_0065', 'hsk3_0391', 'hsk3_0309', 'hsk3_0102']],
  ['l3s39a_end', 'l3s39b_intro', 'l3s39b_end', ['hsk3_0224', 'hsk3_0347', 'hsk3_0453', 'hsk3_0128', 'hsk3_0150', 'hsk3_0318', 'hsk3_0459']],
  ['l3s39b_end', 'l3s39c_intro', 'l3s39c_end', ['hsk3_0248', 'hsk3_0020', 'hsk3_0022', 'hsk3_0023', 'hsk3_0452', 'hsk3_0466']],
] as const;

for (const [prev, start, end, ids] of CHAPTER_IDS) test(`${prev} leads on to ${start} -> ${end}, every word gets reading, listening and writing turns${end === 'l3s39c_end' ? ', and it replays' : ''}`, async ({ page }) => {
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
  if (end === 'l3s39c_end') {
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('l3s39a_intro');
  }
  expect(p.errors).toEqual([]);
});

for (const [step, who] of [['l3s39a_end', ['gardener', 'eater']], ['l3s39b_end', ['gardener', 'eater']], ['l3s39c_end', ['gardener', 'eater']]] as const) test(`after a reload at ${step}, the checkpoint is still there`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (let i = 0; i < 2; i++) {
    await p.wait(50); const s = await p.state(), place = s.place as unknown as Record<string, unknown>;
    expect(s.quest).toBe(step); for (const k of who) expect(place[k], k).not.toBeNull();
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  }
  expect(p.errors).toEqual([]);
});

test('three pictures in a row: the trend is asked, never one picture, and the same three turned round want the opposite', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'l3s39c_trend' }), said = new Set<string>();
  for (const [n, [start, want, signs]] of ([['天气', '越来越冷', ['很冷', '越来越热']], ['天气', '越来越热', ['很热', '越来越冷']], ['它', '越来越长', ['很长', '越来越小']], ['它', '越来越小', ['很小', '越来越大']]] as const).entries()) {
    const frame = (): Promise<string> => page.locator('#say .line').first().evaluate(e => [...e.querySelectorAll('svg.hz')].map(x => x.getAttribute('aria-label')).join(''));
    await p.wait(20); const before = await frame(); expect(before).toBe(`${start}了`);
    for (const id of signs) {
      await pick(p, id); await p.wait(20); const text = await page.locator('#msg').innerHTML(); expect(text.length).toBeGreaterThan(40); said.add(text);
      await p.wait(200); expect(await frame()).toBe(before); expect((await p.state()).targets.map(t => t.id).sort()).toEqual([...signs, want].sort());
    }
    expect((await p.state()).targets.find(t => t.right)!.id).toBe(want); await pick(p, want); await p.wait(20); if (n < 3) await p.wait(220);
  }
  expect(said.size).toBe(8); expect((await p.state()).solved).toBe(true); expect(p.errors).toEqual([]);
});

/** Steps for the ear with a story of their own: a door that is called and then the one after it, and the gear that the weather asks for. */
const ROUTES: [string, string, [string, string][], string][] = [
  ['l3s39a_ink2', 'l3s39a_wheel', [['请开冬天的门', 'winter'], ['冬天后面是哪个季节', 'spring'], ['请开夏天的门', 'summer'], ['夏天后面是哪个季节', 'autumn']], 'spring'],
  ['l3s39b_ink2', 'l3s39b_gear', [['请给我雨衣', 'coat'], ['请给我伞', 'brella'], ['请给我水', 'water']], 'brella'],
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

/** Reading steps: a notice in Chinese only, and one of four places. */
const READ: [string, string[]][] = [['l3s39a_read', ['spring', 'wheel', 'pick', 'slice']], ['l3s39b_read', ['bloom', 'moon', 'gale', 'sun']], ['l3s39c_read', ['shine', 'strip', 'ice', 'many']]];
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
    ['l3s39a_say', [['请', '别'], ['看', '开'], ['春天的门', '冬天的门']], ['请', '开', '春天的门']],
    ['l3s39a_say', [['猫', '我'], ['喜欢', '不喜欢'], ['夏天', '秋天']], ['我', '喜欢', '秋天']],
    ['l3s39a_say', [['这里', '那里'], ['两季', '四季'], ['都很冷', '都很热']], ['这里', '四季', '都很热']],
  ],
  [
    ['l3s39b_say', [['外面', '里面'], ['不在', '在'], ['开花', '刮风']], ['外面', '在', '刮风']],
    ['l3s39b_say', [['别', '请'], ['给我', '给猫'], ['雨衣', '伞']], ['请', '给我', '雨衣']],
    ['l3s39b_say', [['太阳', '月亮'], ['在', '去'], ['哪儿', '这儿']], ['月亮', '在', '哪儿']],
  ],
  [
    ['l3s39c_say', [['猫', '水'], ['变成', '不是'], ['鱼了', '冰了']], ['水', '变成', '冰了']],
    ['l3s39c_say', [['天', '水'], ['越来越', '不'], ['热', '冷']], ['天', '越来越', '冷']],
    ['l3s39c_say', [['月亮', '太阳'], ['照在', '坐在'], ['树上', '车上']], ['太阳', '照在', '树上']],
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
  ['l3s39a_read', 'l3s39a_hear1', [['这是最热的一季', 'slice'], ['四季都很热', 'wheel'], ['春天来了', 'spring'], ['哪个季节', 'pick']]],
  ['l3s39a_signs', 'l3s39a_hear2', [['冬天很冷', 'winter'], ['我喜欢秋天', 'autumn'], ['夏天很热', 'summer']]],
  ['l3s39b_read', 'l3s39b_hear1', [['风很大', 'gale'], ['树开花了', 'bloom'], ['月亮在哪儿', 'moon'], ['太阳出来了', 'sun']]],
  ['l3s39b_signs', 'l3s39b_hear2', [['请穿雨衣', 'coat'], ['外面在刮风', 'blow'], ['我带了伞', 'brella']]],
  ['l3s39c_signs', 'l3s39c_hear1', [['天变冷了', 'cold'], ['这里很凉快', 'cool'], ['水变成冰了', 'ice']]],
  ['l3s39c_read', 'l3s39c_hear2', [['天越来越冷', 'strip'], ['太阳照在树上', 'shine'], ['天气变化很大', 'many']]],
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

for (const [from, step] of [['l3s39a_read', 'l3s39a_hear1'], ['l3s39a_signs', 'l3s39a_hear2'], ['l3s39a_ink2', 'l3s39a_wheel'], ['l3s39a_ink2', 'l3s39a_pig'], ['l3s39b_read', 'l3s39b_hear1'], ['l3s39b_signs', 'l3s39b_hear2'], ['l3s39b_ink2', 'l3s39b_gear'], ['l3s39b_ink2', 'l3s39b_pig'], ['l3s39c_signs', 'l3s39c_hear1'], ['l3s39c_read', 'l3s39c_hear2'], ['l3s39c_ink2', 'l3s39c_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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
  ['l3s39a_intro', ['gardener', 'eater']], ['l3s39a_end', ['gardener', 'eater']],
  ['l3s39b_intro', ['gardener', 'eater']], ['l3s39b_end', ['gardener', 'eater']],
  ['l3s39c_intro', ['gardener', 'eater']], ['l3s39c_film', ['gardener', 'eater']], ['l3s39c_end', ['gardener', 'eater']],
]);
