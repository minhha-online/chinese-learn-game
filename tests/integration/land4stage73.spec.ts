// Stage 73, A bell in a dream (design/stage-73-plan.md), played in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(240_000);
const Z = '着:hsk4_0920';
const A = ['院子', '收拾', '整理', '毛巾', '纸巾', '牙膏', '厕所'], B = ['卫生', '日常', '平常', '散步', '外出', '晚安', '早晨'], C = ['醒', Z, '做梦', '梦', '困', '躺'];
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 73', first: 'rv_s73a_intro', last: 'rv_s73a_end', words: A,
    steps: ['rv_s73a_teach1', 'rv_s73a_signs', 'rv_s73a_hear1', 'rv_s73a_ink1', 'rv_s73a_teach2', 'rv_s73a_read', 'rv_s73a_hear2', 'rv_s73a_say', 'rv_s73a_ink2', 'rv_s73a_shelves', 'rv_s73a_pig'],
    serve: [], lies: ['rv_s73a_hear1', 'rv_s73a_hear2', 'rv_s73a_shelves', 'rv_s73a_pig'], tap: ['rv_s73a_signs', 'rv_s73a_hear1', 'rv_s73a_read', 'rv_s73a_hear2', 'rv_s73a_say', 'rv_s73a_shelves', 'rv_s73a_pig'], wrong: 18,
  },
  {
    n: 'the second chapter of Stage 73', first: 'rv_s73b_intro', last: 'rv_s73b_end', words: B,
    steps: ['rv_s73b_teach1', 'rv_s73b_signs', 'rv_s73b_hear1', 'rv_s73b_ink1', 'rv_s73b_teach2', 'rv_s73b_read', 'rv_s73b_hear2', 'rv_s73b_say', 'rv_s73b_ink2', 'rv_s73b_walk', 'rv_s73b_pig'],
    serve: [], lies: ['rv_s73b_hear1', 'rv_s73b_hear2', 'rv_s73b_pig'], tap: ['rv_s73b_signs', 'rv_s73b_hear1', 'rv_s73b_read', 'rv_s73b_hear2', 'rv_s73b_say', 'rv_s73b_walk', 'rv_s73b_pig'], wrong: 18,
  },
  {
    n: 'the third chapter of Stage 73', first: 'rv_s73c_intro', last: 'rv_s73c_end', words: C,
    steps: ['rv_s73c_teach1', 'rv_s73c_signs', 'rv_s73c_hear1', 'rv_s73c_ink1', 'rv_s73c_teach2', 'rv_s73c_read', 'rv_s73c_hear2', 'rv_s73c_say', 'rv_s73c_ink2', 'rv_s73c_clock', 'rv_s73c_zhao', 'rv_s73c_pig', 'rv_s73c_ring', 'rv_s73c_film'],
    serve: [], lies: ['rv_s73c_hear1', 'rv_s73c_hear2', 'rv_s73c_clock', 'rv_s73c_pig'], tap: ['rv_s73c_signs', 'rv_s73c_hear1', 'rv_s73c_read', 'rv_s73c_hear2', 'rv_s73c_say', 'rv_s73c_clock', 'rv_s73c_pig'], wrong: 16,
  },
];
CHAPTERS.forEach(checkChapter);

/** Stage 72 is not linked yet: the first chapter opens by itself until it is. */
const CHAPTER_IDS = [
  ['rv_s73a_intro', 'rv_s73a_intro', 'rv_s73a_end', ['hsk4_0898', 'hsk4_0681', 'hsk4_0930', 'hsk4_0495', 'hsk4_0946', 'hsk4_0837', 'hsk4_0066']],
  ['rv_s73a_end', 'rv_s73b_intro', 'rv_s73b_end', ['hsk4_0770', 'hsk4_0616', 'hsk4_0551', 'hsk4_0624', 'hsk4_0756', 'hsk4_0758', 'hsk4_0915']],
  ['rv_s73b_end', 'rv_s73c_intro', 'rv_s73c_end', ['hsk4_0816', 'hsk4_0920', 'hsk4_0990', 'hsk4_0503', 'hsk4_0444', 'hsk4_0718']],
] as const;

for (const [prev, start, end, ids] of CHAPTER_IDS) test(`${prev} leads on to ${start} -> ${end}, every word gets reading, listening and writing turns${end === 'rv_s73c_end' ? ', and it replays' : ''}`, async ({ page }) => {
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
  if (end === 'rv_s73c_end') {
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('rv_s73a_intro');
  }
  expect(p.errors).toEqual([]);
});

for (const step of ['rv_s73a_end', 'rv_s73b_end', 'rv_s73c_end']) test(`after a reload at ${step}, the checkpoint is still there`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (let i = 0; i < 2; i++) {
    await p.wait(50); const s = await p.state(), place = s.place as unknown as Record<string, unknown>;
    expect(s.quest).toBe(step); expect(place.nainai).not.toBeNull();
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  }
  expect(p.errors).toEqual([]);
});

/** 着 is two words: zháo (to fall asleep, hsk4_0920) and zhe (hsk2_0186). What one earns, the other does not. */
test('rv_s73c_zhao: writing 着 as zháo leaves the record of 着 (zhe) as it was, after a reload too', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'rv_s73c_zhao' }); await p.wait(40);
  const zhe = { met: true, due: 3, escaped: false, read: 2, heard: 1, used: 0, last: 1 };
  await page.evaluate(([k, r]) => { const v = JSON.parse(localStorage.getItem(k as string)!); v.words.hsk2_0186 = { ...v.words.hsk2_0186, ...r as object }; delete v.words.hsk4_0920; localStorage.setItem(k as string, JSON.stringify(v)); }, [`${KEY}-picnic`, zhe] as const);
  await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  const before = (await kept(page, 'picnic')).words.hsk2_0186;
  await p.until('rv_s73c_pig');
  await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  const after = (await kept(page, 'picnic')).words;
  expect(after.hsk4_0920, 'zháo has a record of its own').toBeTruthy();
  expect(after.hsk2_0186, 'zhe is untouched').toEqual(before);
  expect(p.errors).toEqual([]);
});

/** The bell can be heard again at once, and with the sound off it can still be seen. */
test('rv_s73c_ring: the bell rings again on B', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'rv_s73c_zhao' }); await p.until('rv_s73c_ring', 12); await p.wait(60);
  const rings = async (): Promise<number> => (await spoken(page)).filter(e => e.includes('枕头响了')).length;
  const before = await rings(); expect(before).toBeGreaterThanOrEqual(1);
  await p.key('KeyB'); await p.wait(30);
  expect(await rings()).toBeGreaterThan(before); expect((await p.state()).quest).toBe('rv_s73c_ring'); expect(p.errors).toEqual([]);
});

/** Each line names one board of four: which thing goes where, and which moment of the night it is. */
const ROUTES: [string, string, [string, string][], string][] = [
  ['rv_s73a_ink2', 'rv_s73a_shelves', [['请把毛巾放到架子上', 'towel'], ['请把纸巾放到桌子上', 'tissue'], ['请把牙膏放到杯子里', 'paste'], ['请把脏水倒进厕所里', 'wc']], 'paste'],
  ['rv_s73c_ink2', 'rv_s73c_clock', [['他躺下了，可是还没睡着', 'lie'], ['他已经睡着了', 'asleep'], ['天亮了，他醒了', 'wake'], ['他睡着了，正在做梦呢', 'dream']], 'wake'],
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

/** Steps that finish a sentence about a scene: a wrong choice changes nothing, and says why. */
const CHOSEN: [string, [string, string[], string[]][]][] = [
  ['rv_s73b_walk', [['卫生', [], ['散步', '厕所']], ['日常', [], ['晚安', '毛巾']], ['平常', [], ['外出', '纸巾']], ['散步', [], ['早晨', '卫生']]]],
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

/** Reading steps: a notice in Chinese only, and one of four places. The last one reads a day backwards, from night to morning. */
const READ: [string, string[]][] = [['rv_s73a_read', ['paste', 'tissue', 'wc']], ['rv_s73b_read', ['night', 'stroll', 'out', 'morning']], ['rv_s73c_read', ['sleepy', 'lie', 'dream']]];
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
    ['rv_s73a_say', [['我们一起', '月亮一起'], ['收拾', '唱歌'], ['院子', '考试']], ['我们一起', '收拾', '院子']],
    ['rv_s73a_say', [['请把', '请让'], ['毛巾', '面包'], ['放好', '吃完']], ['请把', '毛巾', '放好']],
    ['rv_s73a_say', [['我去买', '我去吃'], ['一支', '一头'], ['牙膏', '老虎']], ['我去买', '一支', '牙膏']],
  ],
  [
    ['rv_s73b_say', [['平常', '明年'], ['我们七点', '鱼儿七点'], ['起床', '起飞']], ['平常', '我们七点', '起床']],
    ['rv_s73b_say', [['晚饭后', '洗澡时'], ['我们去', '月亮去'], ['散步', '上班']], ['晚饭后', '我们去', '散步']],
    ['rv_s73b_say', [['不早了', '太早了'], ['大家', '椅子'], ['晚安', '干杯']], ['不早了', '大家', '晚安']],
  ],
  [
    ['rv_s73c_say', [['他', '床'], ['躺在', '跳在'], ['床上', '汤里']], ['他', '躺在', '床上']],
    ['rv_s73c_say', [['他很困', '他很饿'], ['很快就', '明年才'], ['睡着了', '起飞了']], ['他很困', '很快就', '睡着了']],
    ['rv_s73c_say', [['别叫醒他', '快叫醒他'], ['让他', '让鱼'], ['做梦吧', '上班吧']], ['别叫醒他', '让他', '做梦吧']],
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
  ['rv_s73a_signs', 'rv_s73a_hear1', [['我在整理桌子上的资料', 'sort'], ['奶奶在院子里种了很多漂亮的花', 'yard'], ['洗完脸记得用干毛巾擦干', 'towel'], ['客人们快来了', 'tidy']]],
  ['rv_s73a_read', 'rv_s73a_hear2', [['能给我一张纸巾吗', 'tissue'], ['厕所在哪儿', 'wc'], ['家里没有牙膏了', 'paste']]],
  ['rv_s73b_signs', 'rv_s73b_hear1', [['我平常七点半起床', 'usual'], ['我们要注意饮食卫生', 'clean'], ['去公园散步', 'stroll'], ['日常生活中练习汉语', 'daily']]],
  ['rv_s73b_read', 'rv_s73b_hear2', [['今天爸爸外出办事了', 'out'], ['早晨的空气很新鲜', 'morning'], ['祝你晚安', 'night']]],
  ['rv_s73c_signs', 'rv_s73c_hear1', [['很快就睡着了', 'asleep'], ['做梦回到了老家', 'dreamt'], ['被闹钟叫醒了', 'woke']]],
  ['rv_s73c_read', 'rv_s73c_hear2', [['想在床上躺一会儿', 'lie'], ['做了一个奇怪的梦', 'dream'], ['今天好困', 'sleepy']]],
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

for (const [from, step] of [['rv_s73a_signs', 'rv_s73a_hear1'], ['rv_s73a_read', 'rv_s73a_hear2'], ['rv_s73a_ink2', 'rv_s73a_shelves'], ['rv_s73a_ink2', 'rv_s73a_pig'], ['rv_s73b_signs', 'rv_s73b_hear1'], ['rv_s73b_read', 'rv_s73b_hear2'], ['rv_s73b_walk', 'rv_s73b_pig'], ['rv_s73c_signs', 'rv_s73c_hear1'], ['rv_s73c_read', 'rv_s73c_hear2'], ['rv_s73c_ink2', 'rv_s73c_clock'], ['rv_s73c_zhao', 'rv_s73c_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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
  ['rv_s73a_intro', ['nainai']], ['rv_s73a_end', ['nainai']],
  ['rv_s73b_intro', ['nainai']], ['rv_s73b_end', ['nainai']],
  ['rv_s73c_intro', ['nainai']], ['rv_s73c_ring', ['nainai']], ['rv_s73c_film', ['nainai']], ['rv_s73c_end', ['nainai']],
]);
