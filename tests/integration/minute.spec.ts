// Stage 25, The minute that went missing (design/stage-25-plan.md), played in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY, type Player } from './player';

test.setTimeout(240_000);
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 25', first: 'ma_intro', last: 'ma_end', words: ['手', '头', '眼睛', '身体', '疼', '舒服', '累'],
    steps: ['ma_teach1', 'ma_signs1', 'ma_hear1', 'ma_ink1', 'ma_teach2', 'ma_signs2', 'ma_hear2', 'ma_say', 'ma_ink2', 'ma_pig'],
    serve: [], lies: ['ma_hear1', 'ma_hear2', 'ma_pig'], tap: ['ma_signs1', 'ma_hear1', 'ma_signs2', 'ma_hear2', 'ma_say', 'ma_pig'], wrong: 18,
  },
  {
    n: 'the second chapter of Stage 25', first: 'mb_intro', last: 'mb_end', words: ['药', '药店', '洗', '洗手间', '手表', '一会儿', '时'],
    steps: ['mb_teach1', 'mb_signs1', 'mb_hear1', 'mb_ink1', 'mb_teach2', 'mb_signs2', 'mb_hear2', 'mb_say', 'mb_ink2', 'mb_pig'],
    serve: [], lies: ['mb_hear1', 'mb_hear2', 'mb_pig'], tap: ['mb_signs1', 'mb_hear1', 'mb_signs2', 'mb_hear2', 'mb_say', 'mb_pig'], wrong: 18,
  },
  {
    n: 'the third chapter of Stage 25', first: 'mc_intro', last: 'mc_end', words: ['正', '已经', '快要', '坏', '可能', '啊'],
    steps: ['mc_teach1', 'mc_place', 'mc_hear1', 'mc_ink1', 'mc_teach2', 'mc_signs2', 'mc_hear2', 'mc_guess', 'mc_watch', 'mc_ink2', 'mc_pig', 'mc_lid'],
    serve: [], lies: ['mc_hear1', 'mc_hear2', 'mc_pig'], tap: ['mc_place', 'mc_hear1', 'mc_signs2', 'mc_hear2', 'mc_watch', 'mc_pig'], wrong: 18,
  },
];
CHAPTERS.forEach(checkChapter);

/** The last step of the chapter before (of Stage 24, for the first), the first step, the last one, and its words. */
const CHAPTER_IDS = [
  ['qc_end', 'ma_intro', 'ma_end', ['hsk2_0131', 'hsk2_0143', 'hsk2_0164', 'hsk2_0128', 'hsk2_0138', 'hsk2_0134', 'hsk2_0086']],
  ['ma_end', 'mb_intro', 'mb_end', ['hsk2_0166', 'hsk2_0167', 'hsk2_0153', 'hsk2_0162', 'hsk2_0132', 'hsk2_0169', 'hsk2_0129']],
  ['mb_end', 'mc_intro', 'mc_end', ['hsk2_0188', 'hsk2_0170', 'hsk2_0083', 'hsk2_0058', 'hsk2_0080', 'hsk2_0001']],
] as const;

for (const [prev, start, end, ids] of CHAPTER_IDS) test(`${prev} leads on to ${start} -> ${end}, every word gets reading, listening and writing turns${end === 'mc_end' ? ', and it replays' : ''}`, async ({ page }) => {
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
  if (end === 'mc_end') {
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('ma_intro');
  }
  expect(p.errors).toEqual([]);
});

for (const [step, who] of [['ma_end', ['an', 'villager', 'chemist']], ['mb_end', ['an', 'chemist']], ['mc_end', ['an']]] as const) test(`after a reload at ${step}, the checkpoint is still there`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (let i = 0; i < 2; i++) {
    await p.wait(50); const s = await p.state(), place = s.place as unknown as Record<string, unknown>;
    expect(s.quest).toBe(step); for (const k of who) expect(place[k], k).not.toBeNull();
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  }
  expect(p.errors).toEqual([]);
});

const events = (page: Page): Promise<string[]> => page.evaluate(() => window.game!.events as string[]);
const running = async (p: Player): Promise<{ aboard: boolean; folding: boolean; held: boolean }> => ((await p.state()).place as unknown as { hands: { aboard: boolean; folding: boolean; held: boolean } }).hands;

test('the watch runs forwards on the pavement, and backwards on board only while the paper folds', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'mc_watch' });
  await p.wait(300); expect(await running(p)).toMatchObject({ aboard: false, folding: false }); expect(await events(page)).not.toContain('watch back');
  await pick(p, '手表'); await p.wait(20); await pick(p, '正在走'); await p.wait(230);
  const seen = new Set<string>();
  for (let i = 0; i < 40; i++) { const w = await running(p); expect(w.aboard).toBe(true); seen.add(`${w.folding}`); await p.wait(15); }
  expect([...seen].sort()).toEqual(['false', 'true']); expect(await events(page)).toEqual(expect.arrayContaining(['watch back', 'watch on']));
  await p.key('KeyB', 5); expect((await running(p)).held).toBe(true); await p.key('KeyB', 5); expect((await running(p)).held).toBe(false);
  expect(p.errors).toEqual([]);
});

test('the first guess may be changed, and costs nothing', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'mc_guess' }); await p.wait(40);
  const texts = new Set([await panel(page)]);
  for (const key of ['Digit1', 'Digit2', 'Digit1']) { await p.key(key, 5); texts.add(await panel(page)); }
  expect(texts.size).toBe(3); expect((await p.state()).miss).toBe(0);
  await p.until('mc_watch', 3); expect(p.errors).toEqual([]);
});

for (const lang of ['vi', 'en']) test(`every button of the first guess fits on a phone (${lang})`, async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 780 });
  const p = await visit(page, 'picnic-beginner', { step: 'mc_guess', query: `render=cheap&lang=${lang}` }); await p.wait(40);
  const buttons = page.locator('#btns button'); expect(await buttons.count()).toBe(5);
  for (const b of await buttons.all()) await expect(b).toBeInViewport({ ratio: 1 });
  expect(p.errors).toEqual([]);
});

for (const who of ['picnic', 'picnic-beginner', 'picnic-strong']) test(`${who}: each moment of the bus gets its own slip, whatever the order`, async ({ page }) => {
  const p = await visit(page, who, { step: 'mc_place' }), asked: string[] = [];
  for (let i = 0; i < 3; i++) { await p.wait(i ? 230 : 40); const right = (await p.state()).targets.find(t => t.right)!; asked.push(right.id!); await pick(p, right.id!); }
  expect([...asked].sort()).toEqual(['已经走了', '快要走了', '正在走'].sort()); expect(await p.state()).toMatchObject({ solved: true, miss: 0 });
});

/** Order-building steps: every wrong combination gets its own distinct gag, only the right order advances. */
const BUILT: [string, string[][], string[]][][] = [
  [
    ['ma_say', [['你的', '他的'], ['手', '头'], ['疼吗', '累吗']], ['你的', '手', '疼吗']],
    ['ma_say', [['我', '他'], ['有点儿', '不'], ['疼', '累']], ['他', '有点儿', '累']],
    ['ma_say', [['您', '我'], ['手', '身体'], ['好吗', '很好']], ['您', '身体', '好吗']],
  ],
  [
    ['mb_say', [['上车时', '吃饭时'], ['她', '我'], ['看见了她', '洗了手']], ['上车时', '我', '看见了她']],
    ['mb_say', [['手机', '手表'], ['在洗手间', '在药店']], ['手表', '在洗手间']],
  ],
  [
    ['mc_watch', [['车', '手表'], ['没走', '正在走']], ['手表', '正在走']],
    ['mc_watch', [['手表', '票'], ['坏了', '没坏']], ['手表', '没坏']],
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
  ['ma_signs1', 'ma_hear1', [['头', 'head'], ['手', 'hand'], ['眼睛', 'eyes']]],
  ['ma_signs2', 'ma_hear2', [['累', 'tired'], ['舒服', 'cosy'], ['身体', 'well'], ['手疼', 'hurt']]],
  ['mb_signs1', 'mb_hear1', [['药店在', 'shop'], ['你的药', 'bag'], ['请洗手', 'basin'], ['洗手间', 'room']]],
  ['mb_signs2', 'mb_hear2', [['手表', 'watch'], ['上车时', 'board'], ['一会儿', 'wait']]],
  ['mc_teach1', 'mc_hear1', [['快要', 'leaving'], ['正', 'eating'], ['已经', 'gone']]],
  ['mc_signs2', 'mc_hear2', [['可能', 'home'], ['坏', 'broken'], ['啊', 'yes']]],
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

for (const [from, step] of [['ma_signs1', 'ma_hear1'], ['ma_signs2', 'ma_hear2'], ['ma_ink2', 'ma_pig'], ['mb_signs1', 'mb_hear1'], ['mb_signs2', 'mb_hear2'], ['mb_ink2', 'mb_pig'], ['mc_place', 'mc_hear1'], ['mc_signs2', 'mc_hear2'], ['mc_ink2', 'mc_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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
  ['ma_intro', ['an', 'chemist', 'eater']], ['ma_end', ['an', 'chemist', 'villager', 'eater']],
  ['mb_intro', ['an', 'chemist', 'pigsy', 'eater']], ['mb_end', ['an', 'chemist', 'eater']],
  ['mc_intro', ['an', 'eater']], ['mc_guess', ['an', 'eater']], ['mc_lid', ['an', 'eater']], ['mc_end', ['an', 'eater']],
]);
