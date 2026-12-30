// Stage 24, Noodles as long as the road (design/stage-24-plan.md), played in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(240_000);
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 24', first: 'xa_intro', last: 'xa_end',
    words: ['白色', '黑色', '红色', '绿色', '颜色', '商场', '裤子', '条'],
    steps: ['xa_teach1', 'xa_signs1', 'xa_hear1', 'xa_cloth', 'xa_ink1', 'xa_teach2', 'xa_signs2', 'xa_hear2', 'xa_say', 'xa_ink2', 'xa_pig'],
    serve: [], lies: ['xa_hear1', 'xa_hear2', 'xa_pig'], tap: ['xa_signs1', 'xa_hear1', 'xa_cloth', 'xa_signs2', 'xa_hear2', 'xa_say', 'xa_pig'], wrong: 24,
  },
  {
    n: 'the second chapter of Stage 24', first: 'xb_intro', last: 'xb_end',
    words: ['饭馆', '肉', '鱼', '红茶', '绿茶', '咖啡', '奶茶'],
    steps: ['xb_teach1', 'xb_signs1', 'xb_hear1', 'xb_ink1', 'xb_teach2', 'xb_signs2', 'xb_hear2', 'xb_say', 'xb_ink2', 'xb_tray', 'xb_pig', 'xb_out'],
    serve: [], lies: ['xb_hear1', 'xb_hear2', 'xb_pig'], tap: ['xb_signs1', 'xb_hear1', 'xb_signs2', 'xb_hear2', 'xb_say', 'xb_tray', 'xb_pig'], wrong: 24,
  },
  {
    n: 'the third chapter of Stage 24', first: 'xc_intro', last: 'xc_end',
    words: ['还是', '面', '长', '花', '不错'],
    steps: ['xc_teach1', 'xc_pick', 'xc_reply', 'xc_ink1', 'xc_teach2', 'xc_signs', 'xc_hear', 'xc_say', 'xc_ink2', 'xc_bowl', 'xc_pig', 'xc_taste', 'xc_watch'],
    serve: [], lies: ['xc_reply', 'xc_hear', 'xc_pig'], tap: ['xc_pick', 'xc_reply', 'xc_signs', 'xc_hear', 'xc_say', 'xc_bowl', 'xc_pig'], wrong: 24,
  },
];
CHAPTERS.forEach(checkChapter);

const LEADS: [string, string, string, string[]][] = [
  ['xa_intro', 'xa_teach1', 'xa_end', ['hsk2_0003', 'hsk2_0052', 'hsk2_0054', 'hsk2_0092', 'hsk2_0165', 'hsk2_0122', 'hsk2_0084', 'hsk2_0141']],
  ['xa_end', 'xb_intro', 'xb_end', ['hsk2_0038', 'hsk2_0121', 'hsk2_0181', 'hsk2_0053', 'hsk2_0091', 'hsk2_0075', 'hsk2_0104']],
  ['xb_end', 'xc_intro', 'xc_end', ['hsk2_0051', 'hsk2_0101', 'hsk2_0014', 'hsk2_0057', 'hsk2_0013']],
];
for (const [prev, start, end, ids] of LEADS) test(`${prev} leads on to ${end}, every word gets a reading, a listening and a writing turn${end === 'xc_end' ? ', and the stage can be played again' : ''}`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: prev });
  await p.until(start, 3); await p.until(end, 90);
  const s = await kept(page, 'picnic');
  expect(s.at).toMatchObject({ picnic: end });
  for (const id of ids) {
    const r = s.words[id] as { read: number; heard: number; used: number };
    expect(r, id).toMatchObject({ met: true, due: s.day + 1, escaped: false });
    for (const turn of ['read', 'heard', 'used'] as const) expect(r[turn], `${id} ${turn}`).toBeGreaterThanOrEqual(1);
  }
  if (end === 'xc_end') { await p.key('KeyN'); expect((await p.state()).quest).toBe('xa_intro'); }
  expect(p.errors).toEqual([]);
});

/** What is saved at the end of a chapter is still there after a reload, and in the next scene. */
for (const [step, there] of [['xa_end', { noodle: true, bowl: false }], ['xb_intro', { noodle: true, bowl: false }], ['xc_watch', { bowl: true, watch: true }], ['xc_end', { bowl: true, watch: true }]] as const) test(`${step} keeps what was found, also after a reload`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  await p.wait(50); expect((await p.state()).place).toMatchObject(there);
  await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  await p.wait(50); const s = await p.state();
  expect(s.quest).toBe(step); expect(s.place).toMatchObject(there); expect(p.errors).toEqual([]);
});

for (const [id, zh, back] of [['noodles', '我想吃面。', 'nồi mì'], ['long', '我想吃面条儿。', '面条儿 hay 面 đều là mì'], ['rice', '我想吃米饭。', 'nồi cơm']] as const) test(`the cook's own question takes ${id} for an answer, and it is never wrong`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'xc_pick' }); await p.wait(90);
  const s = await p.state(), before = (await kept(page, 'picnic')).words;
  expect(s.kind).toBeFalsy(); expect(s.targets.map(t => t.id).sort()).toEqual(['long', 'noodles', 'rice']); expect(s.targets.every(t => t.right)).toBe(true);
  await pick(p, id); await p.wait(60);
  expect(await p.state()).toMatchObject({ solved: true, miss: 0 }); expect(await panel(page)).toContain(back);
  expect((await spoken(page)).at(-1)).toContain(zh); expect((await kept(page, 'picnic')).words, 'a taste proves nothing about a word').toEqual(before);
  await p.key('Enter'); expect((await p.state()).quest).toBe('xc_reply'); expect(p.errors).toEqual([]);
});

/** Every wrong order has an answer of its own, and only the right one goes on. */
const BUILT: [string, [string[][], string[]][]][] = [
  ['xa_say', [[[['我要', '我不要'], ['两条', '一条'], ['裤子', '衣服']], ['我要', '两条', '裤子']], [[['我要两条', '我要一条'], ['黑色的', '白色的'], ['裤子', '面条儿']], ['我要两条', '黑色的', '裤子']], [[['我要一条', '我要两条'], ['绿色的', '红色的'], ['裤子', '衣服']], ['我要一条', '绿色的', '裤子']]]],
  ['xb_say', [[[['我', '你'], ['不吃', '想吃'], ['肉', '鱼']], ['我', '不吃', '肉']], [[['我想', '我不想'], ['喝', '吃'], ['红茶', '绿茶']], ['我想', '喝', '红茶']], [[['我喜欢', '我不喜欢'], ['奶茶', '牛奶和茶']], ['我喜欢', '奶茶']]]],
  ['xc_say', [[[['您要面', '您要花'], ['还是', '和'], ['米饭', '花']], ['您要面', '还是', '米饭']], [[['桌子上', '桌子下'], ['有花', '有书']], ['桌子上', '有花']], [[['这家饭馆', '这家商场'], ['不错', '很长']], ['这家饭馆', '不错']]]],
];
for (const [step, rounds] of BUILT) test(`${step}: every wrong order is answered in its own way, and only the right one goes on`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (const [r, [rows, want]] of rounds.entries()) {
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

/** Each line fits exactly one of four pictures. */
const MEANT: [string, string, [string, string][]][] = [
  ['xa_signs1', 'xa_hear1', [['黑色', 'black'], ['红色', 'red'], ['绿色', 'green']]],
  ['xa_signs2', 'xa_hear2', [['我的裤子', 'mine'], ['商场', 'mall'], ['颜色', 'all'], ['两条裤子', 'two']]],
  ['xb_signs1', 'xb_hear1', [['不吃肉', 'nomeat'], ['饭馆', 'eatery'], ['想吃鱼', 'fish']]],
  ['xb_signs2', 'xb_hear2', [['红茶', 'red'], ['奶茶', 'milk'], ['咖啡', 'coffee'], ['绿茶', 'green']]],
  ['xc_pick', 'xc_reply', [['我要米饭', 'rice'], ['我要面', 'noodles'], ['我想吃面', 'noodles']]],
  ['xc_signs', 'xc_hear', [['茶还是水', 'or'], ['很长', 'road'], ['不错', 'good'], ['有花', 'flower']]],
];
for (const [from, step, calls] of MEANT) test(`${step}: each line that is heard fits one of four pictures`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: from });
  await p.until(step);
  for (const [zh, id] of calls) {
    await p.wait(60); const s = await p.state();
    expect((await spoken(page)).at(-1)).toContain(zh); expect(s.targets.length).toBe(4); expect(s.targets.find(t => t.right)!.id).toBe(id);
    await pick(p, id); await p.wait(220);
  }
  expect(await p.state()).toMatchObject({ solved: true, miss: 0 });
});

/** Read, not heard: the wish stands there in Chinese only, and a slip takes nothing back. */
const READ: [string, [string, string][]][] = [
  ['xa_cloth', [['我喜欢白色。', 'white'], ['我要红色的。', 'red'], ['绿色的在哪儿？', 'green']]],
  ['xb_tray', [['我不吃肉，我要鱼和绿茶。', 'fishgreen'], ['对不起，我不要绿茶，我要咖啡。', 'fishcoffee'], ['我要肉和奶茶。', 'meatmilk']]],
  ['xc_bowl', [['我要长的面，还要红色的花。', 'longred'], ['安安喜欢白色的花。', 'longwhite'], ['我想吃米饭。', 'ricered']]],
];
/** The panel draws the Chinese marks with those of the player's language. */
const bare = (t: string): string => t.replace(/[，。？！,.?!]\s?/g, '');
for (const [step, wishes] of READ) test(`${step}: a wish is read, not said, and what was given stays given after a slip`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (const [i, [zh, id]] of wishes.entries()) {
    await p.wait(30); expect(bare(await panel(page))).toContain(bare(zh));
    expect((await spoken(page)).some(e => e.includes(zh)), 'not said before it is answered').toBe(false);
    const s = await p.state(); expect(s.targets.length).toBe(4);
    if (i === 1) { await pick(p, s.targets.find(t => t.id !== id)!.id); await p.wait(30); expect(bare(await panel(page)), 'the same wish is still there').toContain(bare(zh)); expect((await p.state()).targets.length).toBe(3); }
    await pick(p, id); await p.wait(170);
  }
  expect((await p.state()).solved).toBe(true); expect(p.errors).toEqual([]);
});

for (const [from, step] of [['xa_signs1', 'xa_hear1'], ['xa_signs2', 'xa_hear2'], ['xa_ink2', 'xa_pig'], ['xb_signs1', 'xb_hear1'], ['xb_signs2', 'xb_hear2'], ['xb_tray', 'xb_pig'], ['xc_pick', 'xc_reply'], ['xc_signs', 'xc_hear'], ['xc_bowl', 'xc_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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
  expect(words.filter(w => s.words[IDS[w]].last as number >= s.day - 1)).toEqual(words);
  expect((await spoken(page)).filter(e => e.startsWith('novoice'))).toEqual([]);
  expect(p.errors).toEqual([]);
});

const split = (page: Page): Promise<string[]> => page.evaluate(words => [...document.querySelectorAll('#say .line, #msg .line')].flatMap(line => {
  const all = [...line.querySelectorAll('svg.hz')].map(a => { const r = a.getBoundingClientRect(); return { ch: a.getAttribute('aria-label')!, y: r.top + r.height / 2 }; });
  return all.flatMap((a, i) => words.filter(w => all.slice(i, i + w.length).map(x => x.ch).join('') === w && Math.abs(all[i + w.length - 1].y - a.y) > 12));
}), Object.keys(IDS).filter(w => w.length > 1));
for (const [name, viewport] of [['desktop', { width: 1280, height: 720 }], ['phone', { width: 390, height: 780 }]] as const) for (const { first, last } of CHAPTERS) test(`no row of text from ${first} on starts with a mark, and no short word is torn (${name})`, async ({ page }) => {
  await page.setViewportSize(viewport);
  const p = await visit(page, 'picnic', { step: first }), bad: string[] = [];
  const look = async (): Promise<void> => { const { quest } = await p.state(); bad.push(...[...await torn(page), ...await split(page)].map(t => `${quest} ${t}`)); };
  for (let i = 0; i < 80 && (await p.state()).quest !== last; i++) { await look(); await p.answer({ done: look }); }
  await look();
  expect(bad).toEqual([]);
});

checkSight([
  ['xa_intro', ['cook', 'an', 'eater']], ['xa_end', ['cook', 'tailor', 'an']],
  ['xb_intro', ['cook', 'an', 'eater']], ['xb_out', ['cook', 'an', 'eater']], ['xb_end', ['cook', 'an', 'eater']],
  ['xc_intro', ['cook', 'an', 'eater']], ['xc_taste', ['cook', 'an', 'eater']], ['xc_watch', ['cook', 'an', 'eater']], ['xc_end', ['cook', 'an', 'eater']],
]);
