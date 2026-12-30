// Stage 22, The pupil too big for the photograph (design/stage-22-plan.md), played in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(240_000);
const steps = (p: string, more: string[] = []): string[] => [...['teach1', 'signs1', 'hear1', 'ink1', 'teach2', 'signs2', 'hear2', 'say', 'ink2'].map(s => `${p}_${s}`), ...more];
const CHAPTERS: Chapter[] = [
  { n: 'the first chapter of Stage 22', first: 'ya_intro', last: 'ya_end', words: ['班', '高中', '教室', '开学', '教', '本子', '笔', '书包'], steps: steps('ya', ['ya_pig']), serve: [], lies: ['ya_hear1', 'ya_hear2', 'ya_pig'], tap: ['ya_signs1', 'ya_hear1', 'ya_signs2', 'ya_hear2', 'ya_say', 'ya_pig'], wrong: 20 },
  { n: 'the second chapter of Stage 22', first: 'yb_intro', last: 'yb_end', words: ['词', '懂', '意思', '考', '考试', '题'], steps: steps('yb', ['yb_pig']), serve: [], lies: ['yb_hear1', 'yb_hear2', 'yb_pig'], tap: ['yb_signs1', 'yb_hear1', 'yb_signs2', 'yb_hear2', 'yb_say', 'yb_pig'], wrong: 20 },
  { n: 'the third chapter of Stage 22', first: 'yc_intro', last: 'yc_end', words: ['错', '画', '名', '姓', '姓名', '介绍'], steps: steps('yc', ['yc_roll', 'yc_pig', 'yc_friend', 'yc_photo']), serve: [], lies: ['yc_hear1', 'yc_hear2', 'yc_roll', 'yc_pig'], tap: ['yc_signs1', 'yc_hear1', 'yc_signs2', 'yc_hear2', 'yc_say', 'yc_roll', 'yc_pig', 'yc_friend'], wrong: 20 },
];
CHAPTERS.forEach(checkChapter);

const CHAPTER_IDS = [['ya_intro', 'ya_intro', 'ya_end'], ['ya_end', 'yb_intro', 'yb_end'], ['yb_end', 'yc_intro', 'yc_end']].map(([a, b, c], i) => [a, b, c, CHAPTERS[i].words.map(w => IDS[w])] as const);

for (const [prev, start, end, ids] of CHAPTER_IDS) test(`${prev} leads on to ${start} -> ${end}, every word gets reading, listening and writing turns${end === 'yc_end' ? ', and it replays' : ''}`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: prev });
  if (prev !== start) await p.until(start, 3); await p.until(end, 90);
  const s = await kept(page, 'picnic');
  expect(s.at).toMatchObject({ picnic: end });
  for (const id of ids) {
    const r = s.words[id] as { met: boolean; due: number; escaped: boolean; read: number; heard: number; used: number };
    expect(r, id).toMatchObject({ met: true, due: s.day + 1, escaped: false });
    expect(r.read, `${id} read`).toBeGreaterThanOrEqual(1);
    expect(r.heard, `${id} heard`).toBeGreaterThanOrEqual(1);
    expect(r.used, `${id} used`).toBeGreaterThanOrEqual(1);
  }
  if (end === 'yc_end') {
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('ya_intro');
  }
  expect(p.errors).toEqual([]);
});

test('after a reload, and after a rest in between, the photograph with its blank line is still there', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'yc_end' });
  for (let i = 0; i < 2; i++) {
    await p.wait(50);
    const s = await p.state();
    expect(s.quest).toBe('yc_end'); expect(s.place).toMatchObject({ photo: true });
    expect((await spoken(page)).some(e => e.includes('这是我们的朋友'))).toBe(true);
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  }
  expect(p.errors).toEqual([]);
});

test('every way to introduce the missing pupil is right, and each has its own answer', async ({ page }) => {
  const told = new Set<string>(), said = ['这是我们的朋友', '它是我的好朋友', '它是我们班的学生'];
  const p = await visit(page, 'picnic', { step: 'yc_friend' });
  for (const [i, id] of ['ours', 'good', 'pupil'].entries()) {
    await p.wait(60); expect((await p.state()).targets.map(t => t.right)).toEqual([true, true, true]);
    await pick(p, id); expect(await p.state()).toMatchObject({ solved: true, miss: 0 });
    expect((await spoken(page)).at(-1)).toContain(said[i]); told.add(await panel(page));
    expect(await page.locator('#who').innerText(), 'the player speaks').toMatch(/^Bạn$/i);
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  }
  expect(told.size).toBe(3); expect(p.errors).toEqual([]);
});

/** Order-building steps: every wrong combination gets its own distinct gag, only the right order advances. */
const BUILT: [string, string[][], string[]][][] = [
  [['ya_say', [['她', '我'], ['教', '吃'], ['汉语', '面包']], ['她', '教', '汉语']], ['ya_say', [['请', '不'], ['给她', '给猫'], ['笔', '书包']], ['请', '给她', '笔']]],
  [['yb_say', [['这个词', '这只猫'], ['是什么', '吃什么'], ['意思', '衣服']], ['这个词', '是什么', '意思']], ['yb_say', [['第一题', '第一课'], ['怎么', '什么时候'], ['做', '吃']], ['第一题', '怎么', '做']]],
  [['yc_say', [['我们班', '我们家'], ['有', '吃'], ['十名学生', '十个包子']], ['我们班', '有', '十名学生']], ['yc_say', [['请介绍', '请画'], ['你的朋友', '你的书包']], ['请介绍', '你的朋友']]],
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
  ['ya_signs1', 'ya_hear1', [['高中', 'gate'], ['开学', 'day'], ['一班', 'class'], ['教室', 'room']]], ['ya_signs2', 'ya_hear2', [['书包', 'bag'], ['没有笔', 'pen'], ['本子', 'note'], ['教汉语', 'teach']]],
  ['yb_signs1', 'yb_hear1', [['怎么读', 'word'], ['听懂', 'got'], ['意思', 'mean']]], ['yb_signs2', 'yb_hear2', [['考什么', 'sheet'], ['第一题', 'quiz'], ['明天有考试', 'eve']]],
  ['yc_signs1', 'yc_hear1', [['十名', 'ten'], ['写错', 'wrong'], ['画了', 'cat']]], ['yc_signs2', 'yc_hear2', [['姓名', 'full'], ['介绍', 'meet'], ['姓什么', 'sur']]], ['yc_ink2', 'yc_roll', [['姓马', 'ma'], ['白明', 'ming'], ['白月', 'yue']]],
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

for (const [from, step] of [...MEANT.map(([a, b]) => [a, b]), ['ya_ink2', 'ya_pig'], ['yb_ink2', 'yb_pig'], ['yc_ink2', 'yc_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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
  ['ya_intro', ['an', 'eater']], ['ya_end', ['an', 'eater']], ['yb_intro', 'eater'], ['yb_end', 'eater'], ['yc_intro', 'an'], ['yc_friend', 'an'], ['yc_photo', ['an', 'child', 'eater']], ['yc_end', ['an', 'eater']],
] as const;
checkSight(SIGHT);
