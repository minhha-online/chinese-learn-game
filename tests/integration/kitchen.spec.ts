// Stage 26, The first driver's kitchen (design/stage-26-plan.md), played in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY, Player } from './player';
import { record, saveOf } from './saves';

test.setTimeout(240_000);
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 26', first: 'ga_intro', last: 'ga_end', words: ['奶奶', '爷爷', '妻子', '丈夫', '从小', '小时候', '记得', '忘'],
    steps: ['ga_teach1', 'ga_signs1', 'ga_hear1', 'ga_ink1', 'ga_teach2', 'ga_signs2', 'ga_hear2', 'ga_say', 'ga_ink2', 'ga_pig'],
    serve: [], lies: ['ga_hear1', 'ga_hear2', 'ga_pig'], tap: ['ga_signs1', 'ga_hear1', 'ga_signs2', 'ga_hear2', 'ga_say', 'ga_pig'], wrong: 18,
  },
  {
    n: 'the second chapter of Stage 26', first: 'gb_intro', last: 'gb_end', words: ['生日', '过年', '快乐', '过', '过:hsk2_0047', '次'],
    steps: ['gb_teach1', 'gb_signs1', 'gb_hear1', 'gb_ink1', 'gb_teach2', 'gb_signs2', 'gb_hear2', 'gb_ink2', 'gb_say', 'gb_ink3', 'gb_pig'],
    serve: [], lies: ['gb_hear1', 'gb_hear2', 'gb_pig'], tap: ['gb_signs1', 'gb_hear1', 'gb_signs2', 'gb_hear2', 'gb_say', 'gb_pig'], wrong: 18,
  },
  {
    n: 'the third chapter of Stage 26', first: 'gc_intro', last: 'gc_end', words: ['经常', '有时候', '每', '周', '送', '事情'],
    steps: ['gc_teach1', 'gc_signs1', 'gc_hear1', 'gc_ink1', 'gc_teach2', 'gc_signs2', 'gc_hear2', 'gc_say', 'gc_ink2', 'gc_pig', 'gc_bus', 'gc_mail'],
    serve: [], lies: ['gc_hear1', 'gc_hear2', 'gc_pig'], tap: ['gc_signs1', 'gc_hear1', 'gc_signs2', 'gc_hear2', 'gc_say', 'gc_pig'], wrong: 18,
  },
];
CHAPTERS.forEach(checkChapter);

/** Stage 25 is not there yet: the first chapter opens by itself until it is linked. */
const CHAPTER_IDS = [
  ['ga_intro', 'ga_intro', 'ga_end', ['hsk2_0105', 'hsk2_0168', 'hsk2_0119', 'hsk2_0185', 'hsk2_0025', 'hsk2_0158', 'hsk2_0065', 'hsk2_0148']],
  ['ga_end', 'gb_intro', 'gb_end', ['hsk2_0127', 'hsk2_0049', 'hsk2_0082', 'hsk2_0046', 'hsk2_0047', 'hsk2_0023']],
  ['gb_end', 'gc_intro', 'gc_end', ['hsk2_0069', 'hsk2_0179', 'hsk2_0096', 'hsk2_0190', 'hsk2_0135', 'hsk2_0130']],
] as const;

for (const [prev, start, end, ids] of CHAPTER_IDS) test(`${prev} leads on to ${start} -> ${end}, every word gets reading, listening and writing turns${end === 'gc_end' ? ', and it replays' : ''}`, async ({ page }) => {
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
  if (end === 'gc_end') {
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('ga_intro');
  }
  expect(p.errors).toEqual([]);
});

for (const [step, who] of [['ga_end', ['an', 'grandpa']], ['gb_end', ['an', 'grandpa']], ['gc_end', ['an', 'granny']]] as const) test(`after a reload at ${step}, the checkpoint is still there`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (let i = 0; i < 2; i++) {
    await p.wait(50); const s = await p.state(), place = s.place as unknown as Record<string, unknown>;
    expect(s.quest).toBe(step); for (const k of who) expect(place[k], k).not.toBeNull();
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  }
  expect(p.errors).toEqual([]);
});

/** Order-building steps: every wrong combination gets its own distinct gag, only the right order advances. */
const BUILT: [string, string[][], string[]][][] = [
  [
    ['ga_say', [['她', '他'], ['是你的', '是我的'], ['奶奶', '妻子']], ['她', '是你的', '奶奶']],
    ['ga_say', [['她', '我'], ['是你的', '是他的'], ['妻子', '丈夫']], ['她', '是他的', '妻子']],
    ['ga_say', [['小时候', '明天'], ['我住在', '我不住在'], ['这儿', '学校']], ['小时候', '我住在', '这儿']],
  ],
  [
    ['gb_say', [['她坐过', '她没有坐过'], ['一次', '三次'], ['公交车', '飞机']], ['她坐过', '三次', '公交车']],
    ['gb_say', [['明年', '今天'], ['我们过', '我们不过'], ['年', '生日']], ['今天', '我们过', '生日']],
    ['gb_say', [['新年', '生日'], ['快乐', '很忙']], ['生日', '快乐']],
  ],
  [
    ['gc_say', [['奶奶', '爷爷'], ['明年', '每周'], ['送面条儿', '卖面条儿']], ['奶奶', '每周', '送面条儿']],
    ['gc_say', [['他们', '我们'], ['送你', '等你'], ['回家', '上班']], ['我们', '送你', '回家']],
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
  ['ga_signs1', 'ga_hear1', [['爷爷', 'pa'], ['妻子', 'wife'], ['奶奶', 'gran'], ['丈夫', 'husb']]],
  ['ga_signs2', 'ga_hear2', [['小时候', 'small'], ['忘', 'forget'], ['从小', 'grow'], ['记得', 'recall']]],
  ['gb_signs1', 'gb_hear1', [['过年', 'year'], ['生日', 'cake'], ['快乐', 'happy']]],
  ['gb_signs2', 'gb_hear2', [['坐过', 'rode'], ['第三次', 'third'], ['过生日', 'party']]],
  ['gc_signs1', 'gc_hear1', [['经常', 'often'], ['有时候', 'some'], ['每天', 'every']]],
  ['gc_signs2', 'gc_hear2', [['送你', 'deliver'], ['事情', 'news'], ['下周', 'week']]],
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

for (const [from, step] of [['ga_signs1', 'ga_hear1'], ['ga_signs2', 'ga_hear2'], ['ga_ink2', 'ga_pig'], ['gb_signs1', 'gb_hear1'], ['gb_signs2', 'gb_hear2'], ['gb_ink3', 'gb_pig'], ['gc_signs1', 'gc_hear1'], ['gc_signs2', 'gc_hear2'], ['gc_ink2', 'gc_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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

/** 过 is two words: guo (hsk2_0046) and guò (hsk2_0047). One must never earn, or lose, anything for the other. */
const PAIR = { guo: 'hsk2_0046', spend: 'hsk2_0047' };
for (const [name, step, next, mine, other] of [['guo', 'gb_ink2', 'gb_say', PAIR.guo, PAIR.spend], ['guò', 'gb_ink3', 'gb_pig', PAIR.spend, PAIR.guo]]) test(`writing ${name} counts for that 过 alone, also after a reload`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step }); await p.until(next, 3);
  await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  const { words } = await kept(page, 'picnic');
  expect(words[mine]).toMatchObject({ used: 1 }); expect(words[other]).toBeUndefined(); expect(p.errors).toEqual([]);
});
test('a wrong 过 in an order costs only the one that was meant', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'gb_say' }); await p.wait(230);
  for (const id of ['她没有坐过', '三次', '公交车']) { await pick(p, id); await p.wait(20); }
  let { words } = await kept(page, 'picnic'); expect(words[PAIR.guo]).toMatchObject({ misses: 1 }); expect(words[PAIR.spend]).toBeUndefined();
  await p.wait(230); for (const id of ['她坐过', '三次', '公交车']) { await pick(p, id); await p.wait(20); }
  await p.wait(230); for (const id of ['今天', '我们不过', '生日']) { await pick(p, id); await p.wait(20); }
  ({ words } = await kept(page, 'picnic')); expect(words[PAIR.spend]).toMatchObject({ misses: 1 }); expect(words[PAIR.guo]).toMatchObject({ misses: 1 });
});

checkSight([
  ['ga_intro', ['an', 'grandpa', 'eater']], ['ga_end', ['an', 'grandpa', 'eater']],
  ['gb_intro', ['an', 'grandpa', 'eater']], ['gb_end', ['an', 'grandpa', 'eater']],
  ['gc_intro', ['an', 'grandpa', 'eater']], ['gc_bus', ['granny', 'an', 'eater']], ['gc_mail', ['granny', 'grandpa', 'an']], ['gc_end', ['granny', 'an', 'eater']],
]);

/** Every kind of question the gate can put to either 过, answered right and answered wrong. The gate picks by chance, so several seeds are played until all were met. */
for (const right of [true, false]) test(`at the gate each 过 is ${right ? 'remembered' : 'lost'} by itself, whatever the kind of question`, async ({ page }) => {
  const met: Record<string, Set<string>> = { [PAIR.guo]: new Set(), [PAIR.spend]: new Set() };
  await page.addInitScript(([k, v]) => localStorage.setItem(k, v), [KEY, JSON.stringify(saveOf({ words: { [PAIR.guo]: record({ due: 20001 }), [PAIR.spend]: record({ due: 20001 }) } }))]);
  const p = new Player(page);
  for (let seed = 1; seed <= 12; seed++) {
    if (seed === 1) await p.open('scene=play'); // always seed 7
    await page.goto(page.url().replace(/seed=\d+/, `seed=${seed}`)); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
    await p.key('Enter', 90);
    for (let i = 0; i < 12; i++) {
      const s = await p.state(); if (s.quest === 'gateEnd') break;
      const before = (await p.save()).words;
      if (right || s.pad) await p.answer(); else { await p.walkTo(s.targets.findIndex(t => !t.right)); await p.wait(60); if ((await p.state()).quest === s.quest) await p.answer(); }
      const after = (await p.save()).words, changed = Object.keys(after).filter(id => JSON.stringify(after[id]) !== JSON.stringify(before[id]));
      expect(changed, `${s.quest} ${s.kind}, seed ${seed}`).toHaveLength(1);
      met[changed[0]]?.add(s.kind);
    }
    const last = (await p.save()).words, day = (await p.save()).day;
    for (const id of Object.values(PAIR)) expect(last[id], `seed ${seed}`).toMatchObject({ last: day });
    if (Object.values(met).every(m => m.size >= 4 && m.has('T4'))) break;
  }
  for (const id of Object.values(PAIR)) expect([...met[id]], id).toContain('T4');
  expect(p.errors).toEqual([]);
});
