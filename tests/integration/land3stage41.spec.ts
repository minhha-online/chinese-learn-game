// Stage 41, The borrowed ending (design/stage-41-plan.md), played in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(240_000);
/** 还 huán, giving back; 还 hái of HSK 1 is another word. */
const BACK = '还:hsk3_0174', STILL = 'hsk1_0067';
const A = ['图书馆', '借', BACK, '字典', '词典', '查', '电子书'], B = ['页', '句子', '句', '遍', '常用', '记', '对话'], C = ['讲', '故事', '历史', '文化', '语言', '外语'];
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 41', first: 'l3s41a_intro', last: 'l3s41a_end', words: A,
    steps: ['l3s41a_teach1', 'l3s41a_read', 'l3s41a_hear1', 'l3s41a_ink1', 'l3s41a_teach2', 'l3s41a_signs', 'l3s41a_hear2', 'l3s41a_say', 'l3s41a_ink2', 'l3s41a_desk', 'l3s41a_pig'],
    serve: [], lies: ['l3s41a_hear1', 'l3s41a_hear2', 'l3s41a_desk', 'l3s41a_pig'], tap: ['l3s41a_read', 'l3s41a_hear1', 'l3s41a_signs', 'l3s41a_hear2', 'l3s41a_say', 'l3s41a_desk', 'l3s41a_pig'], wrong: 18,
  },
  {
    n: 'the second chapter of Stage 41', first: 'l3s41b_intro', last: 'l3s41b_end', words: B,
    steps: ['l3s41b_teach1', 'l3s41b_read', 'l3s41b_hear1', 'l3s41b_ink1', 'l3s41b_aloud', 'l3s41b_teach2', 'l3s41b_signs', 'l3s41b_hear2', 'l3s41b_say', 'l3s41b_ink2', 'l3s41b_pig'],
    serve: [], lies: ['l3s41b_hear1', 'l3s41b_aloud', 'l3s41b_hear2', 'l3s41b_pig'], tap: ['l3s41b_read', 'l3s41b_hear1', 'l3s41b_aloud', 'l3s41b_signs', 'l3s41b_hear2', 'l3s41b_say', 'l3s41b_pig'], wrong: 18,
  },
  {
    n: 'the third chapter of Stage 41', first: 'l3s41c_intro', last: 'l3s41c_end', words: C,
    steps: ['l3s41c_teach1', 'l3s41c_read', 'l3s41c_hear1', 'l3s41c_ink1', 'l3s41c_common', 'l3s41c_teach2', 'l3s41c_signs', 'l3s41c_hear2', 'l3s41c_say', 'l3s41c_ink2', 'l3s41c_pig', 'l3s41c_film'],
    serve: [], lies: ['l3s41c_hear1', 'l3s41c_common', 'l3s41c_hear2', 'l3s41c_pig'], tap: ['l3s41c_read', 'l3s41c_hear1', 'l3s41c_common', 'l3s41c_signs', 'l3s41c_hear2', 'l3s41c_say', 'l3s41c_pig'], wrong: 18,
  },
];
CHAPTERS.forEach(checkChapter);

/** Stage 40 is not there yet: the first chapter opens by itself until it is linked. */
const CHAPTER_IDS = [
  ['l3s41a_intro', 'l3s41a_intro', 'l3s41a_end', ['hsk3_0362', 'hsk3_0202', 'hsk3_0174', 'hsk3_0488', 'hsk3_0069', 'hsk3_0050', 'hsk3_0092']],
  ['l3s41a_end', 'l3s41b_intro', 'l3s41b_end', ['hsk3_0419', 'hsk3_0222', 'hsk3_0220', 'hsk3_0021', 'hsk3_0056', 'hsk3_0187', 'hsk3_0109']],
  ['l3s41b_end', 'l3s41c_intro', 'l3s41c_end', ['hsk3_0194', 'hsk3_0159', 'hsk3_0255', 'hsk3_0376', 'hsk3_0458', 'hsk3_0365']],
] as const;

for (const [prev, start, end, ids] of CHAPTER_IDS) test(`${prev} leads on to ${start} -> ${end}, every word gets reading, listening and writing turns${end === 'l3s41c_end' ? ', and it replays' : ''}`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: prev });
  const hai = JSON.stringify((await kept(page, 'picnic')).words[STILL]);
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
  // Giving back, huán, is its own word: whatever happens to it, hái keeps its own record.
  expect(JSON.stringify(s.words[STILL])).toBe(hai);
  if (end === 'l3s41c_end') {
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('l3s41a_intro');
  }
  expect(p.errors).toEqual([]);
});

for (const step of ['l3s41a_end', 'l3s41b_end', 'l3s41c_end']) test(`after a reload at ${step}, the checkpoint is still there`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (let i = 0; i < 2; i++) {
    await p.wait(50); const s = await p.state(), place = s.place as unknown as Record<string, unknown>;
    expect(s.quest).toBe(step); for (const k of ['librarian', 'eater']) expect(place[k], k).not.toBeNull();
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  }
  expect(p.errors).toEqual([]);
});

for (const book of ['zi', 'ci']) test(`the desk: to look up a character, the ${book === 'zi' ? '字典' : '词典'} will do, but a title is a title`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'l3s41a_ink2' }); await p.until('l3s41a_desk');
  await p.wait(60); expect((await spoken(page)).at(-1)).toContain('查一个字');
  expect((await p.state()).targets.filter(t => t.right).map(t => t.id).sort()).toEqual(['ci', 'zi']);
  await pick(p, book); await p.wait(20); expect(await p.state()).toMatchObject({ miss: 0 });
  await p.wait(260); expect((await spoken(page)).at(-1)).toContain('给我词典');
  expect((await p.state()).targets.filter(t => t.right).map(t => t.id)).toEqual(['ci']);
  await pick(p, 'zi'); await p.wait(20);
  expect(await p.state()).toMatchObject({ solved: false, miss: 1 }); expect(await page.locator('#msg').innerText()).toContain('TỪ ĐIỂN');
  await p.wait(200);
  for (const [zh, id] of [['给我词典', 'ci'], ['来还书', 'slot'], ['电子书', 'tablet']] as const) {
    await p.wait(60); expect((await spoken(page)).at(-1)).toContain(zh); expect((await p.state()).targets.find(t => t.right)!.id).toBe(id);
    await pick(p, id); await p.wait(240);
  }
  expect((await p.state()).solved).toBe(true); expect(p.errors).toEqual([]);
});

test('the desk: a return that comes too soon sends the shelf rolling off, and the request is said again', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'l3s41a_ink2' }); await p.until('l3s41a_desk');
  await p.wait(60); const n = (await spoken(page)).length;
  await pick(p, 'slot'); await p.wait(20);
  expect(await p.state()).toMatchObject({ solved: false, miss: 1 }); expect(await page.locator('#msg').innerText()).toContain('cái kệ dỗi lăn đi mất');
  await p.wait(220); const after = (await spoken(page)).slice(n);
  expect(after.some(l => l.includes('查一个字'))).toBe(true);
  await pick(p, 'zi'); await p.wait(20); expect(await p.state()).toMatchObject({ miss: 1 }); expect(p.errors).toEqual([]);
});

test('reading aloud: “once more” means the sentence just read, not another page', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'l3s41b_ink1' }); await p.until('l3s41b_aloud');
  for (const [zh, id] of [['看第二页', 'page'], ['读第二句', 'two'], ['再读一遍', 'two'], ['读第一句', 'one']] as const) {
    await p.wait(60); expect((await spoken(page)).at(-1)).toContain(zh); expect((await p.state()).targets.find(t => t.right)!.id).toBe(id);
    if (zh === '再读一遍') for (const [wrong, i] of [['page', 1], ['one', 2]] as const) { await pick(p, wrong); await p.wait(20); expect(await p.state()).toMatchObject({ solved: false, miss: i }); expect(await page.locator('#msg').innerText()).toContain('VỪA ĐỌC'); await p.wait(220); }
    await pick(p, id); await p.wait(240);
  }
  expect((await p.state()).solved).toBe(true); expect(p.errors).toEqual([]);
});

/** Reading steps: a slip in Chinese only, and one of four places. */
const READ: [string, string[]][] = [['l3s41a_read', ['borrow', 'zi', 'back', 'hall']], ['l3s41b_read', ['page', 'long', 'again', 'first']], ['l3s41c_read', ['history', 'tell', 'story']]];
for (const [step, want] of READ) test(`${step}: each slip fits one of the four places, and a wrong one says why`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  await p.wait(40); await pick(p, want[1]); await p.wait(20);
  expect(await p.state()).toMatchObject({ solved: false, miss: 1 }); expect((await page.locator('#msg').innerText()).length).toBeGreaterThan(20);
  for (const id of want) { await p.wait(230); const s = await p.state(); expect(s.targets.length).toBe(id === want[0] ? s.targets.length : 4); expect(s.targets.find(t => t.right)!.id).toBe(id); await pick(p, id); }
  await p.wait(20); expect((await p.state()).solved).toBe(true); expect(p.errors).toEqual([]);
});

/** Order-building steps: every wrong combination gets its own distinct gag, only the right order advances. */
const BUILT: [string, string[][], string[]][][] = [
  [
    ['l3s41a_say', [['我', '猫'], ['想还', '想借'], ['字典', '裤子']], ['我', '想借', '字典']],
    ['l3s41a_say', [['请', '别'], ['查', '吃'], ['一下', '一天']], ['请', '查', '一下']],
    ['l3s41a_say', [['我', '猫'], ['来还', '来买'], ['书', '茶']], ['我', '来还', '书']],
  ],
  [
    ['l3s41b_say', [['请', '别'], ['吃', '读'], ['第一页', '第一句']], ['请', '读', '第一句']],
    ['l3s41b_say', [['请再', '别再'], ['睡', '读'], ['一遍', '一年']], ['请再', '读', '一遍']],
    ['l3s41b_say', [['别', '请'], ['记', '跑'], ['下来', '起来']], ['请', '记', '下来']],
  ],
  [
    ['l3s41c_say', [['猫', '你'], ['来讲', '来买'], ['吗', '吧']], ['你', '来讲', '吧']],
    ['l3s41c_say', [['你会', '你吃'], ['几种', '几个'], ['语言', '饺子']], ['你会', '几种', '语言']],
    ['l3s41c_say', [['我', '猫'], ['卖', '喜欢'], ['中国菜', '中国文化']], ['我', '喜欢', '中国文化']],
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
  ['l3s41a_read', 'l3s41a_hear1', [['来还书', 'back'], ['图书馆开门了', 'hall'], ['想借书', 'borrow'], ['我的字典', 'zi']]],
  ['l3s41a_signs', 'l3s41a_hear2', [['看词典', 'ci'], ['看电子书', 'tablet'], ['查一下', 'look']]],
  ['l3s41b_read', 'l3s41b_hear1', [['第一句', 'first'], ['再读一遍', 'again'], ['句子很长', 'long'], ['第一页', 'page']]],
  ['l3s41b_signs', 'l3s41b_hear2', [['常用的词', 'common'], ['听对话', 'talk'], ['记下来', 'note']]],
  ['l3s41c_read', 'l3s41c_hear1', [['听故事', 'story'], ['学历史', 'history'], ['你来讲', 'tell']]],
  ['l3s41c_ink1', 'l3s41c_common', [['孩子在笑', 'laugh'], ['下雨', 'rain'], ['有人跑步', 'run']]],
  ['l3s41c_signs', 'l3s41c_hear2', [['几种语言', 'tongues'], ['学外语', 'foreign'], ['中国文化', 'culture']]],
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

for (const [from, step] of [['l3s41a_read', 'l3s41a_hear1'], ['l3s41a_signs', 'l3s41a_hear2'], ['l3s41a_ink2', 'l3s41a_desk'], ['l3s41a_ink2', 'l3s41a_pig'], ['l3s41b_read', 'l3s41b_hear1'], ['l3s41b_ink1', 'l3s41b_aloud'], ['l3s41b_signs', 'l3s41b_hear2'], ['l3s41b_ink2', 'l3s41b_pig'], ['l3s41c_read', 'l3s41c_hear1'], ['l3s41c_ink1', 'l3s41c_common'], ['l3s41c_signs', 'l3s41c_hear2'], ['l3s41c_ink2', 'l3s41c_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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
}), Object.keys(IDS).filter(w => w.length > 1 && !w.includes(':')));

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
  ['l3s41a_intro', ['librarian', 'eater']], ['l3s41a_end', ['librarian', 'eater']],
  ['l3s41b_intro', ['librarian', 'eater']], ['l3s41b_end', ['librarian', 'eater']],
  ['l3s41c_intro', ['librarian', 'eater']], ['l3s41c_film', ['librarian', 'eater']], ['l3s41c_end', ['librarian', 'eater']],
]);
