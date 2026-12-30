// Stage 46, Everyone was there (design/stage-46-plan.md), played in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(240_000);
const A = ['报纸', '新闻', '网站', '关注', '关于', '有关', '根据'], B = ['清楚', '听说', '其实', '以为', '认为', '相信', '看来'], C = ['发生', '后来', '刚才', '不久', '最近', '发展'];
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 46', first: 'l3s46a_intro', last: 'l3s46a_end', words: A,
    steps: ['l3s46a_teach1', 'l3s46a_read', 'l3s46a_hear1', 'l3s46a_ink1', 'l3s46a_teach2', 'l3s46a_signs', 'l3s46a_hear2', 'l3s46a_say', 'l3s46a_ink2', 'l3s46a_match', 'l3s46a_pig'],
    serve: [], lies: ['l3s46a_hear1', 'l3s46a_hear2', 'l3s46a_match', 'l3s46a_pig'], tap: ['l3s46a_read', 'l3s46a_hear1', 'l3s46a_signs', 'l3s46a_hear2', 'l3s46a_say', 'l3s46a_match', 'l3s46a_pig'], wrong: 18,
  },
  {
    n: 'the second chapter of Stage 46', first: 'l3s46b_intro', last: 'l3s46b_end', words: B,
    steps: ['l3s46b_teach1', 'l3s46b_read', 'l3s46b_hear1', 'l3s46b_ink1', 'l3s46b_teach2', 'l3s46b_signs', 'l3s46b_hear2', 'l3s46b_say', 'l3s46b_ink2', 'l3s46b_sort', 'l3s46b_press', 'l3s46b_pig'],
    serve: [], lies: ['l3s46b_hear1', 'l3s46b_hear2', 'l3s46b_sort', 'l3s46b_pig'], tap: ['l3s46b_read', 'l3s46b_hear1', 'l3s46b_signs', 'l3s46b_hear2', 'l3s46b_say', 'l3s46b_sort', 'l3s46b_press', 'l3s46b_pig'], wrong: 18,
  },
  {
    n: 'the third chapter of Stage 46', first: 'l3s46c_intro', last: 'l3s46c_end', words: C,
    steps: ['l3s46c_teach1', 'l3s46c_read', 'l3s46c_hear1', 'l3s46c_ink1', 'l3s46c_teach2', 'l3s46c_signs', 'l3s46c_hear2', 'l3s46c_say', 'l3s46c_ink2', 'l3s46c_time', 'l3s46c_press', 'l3s46c_pig', 'l3s46c_film'],
    serve: [], lies: ['l3s46c_hear1', 'l3s46c_hear2', 'l3s46c_time', 'l3s46c_pig'], tap: ['l3s46c_read', 'l3s46c_hear1', 'l3s46c_signs', 'l3s46c_hear2', 'l3s46c_say', 'l3s46c_time', 'l3s46c_press', 'l3s46c_pig'], wrong: 18,
  },
];
CHAPTERS.forEach(checkChapter);

/** Stage 45 is not there yet: the first chapter opens by itself until it is linked. */
const CHAPTER_IDS = [
  ['l3s46a_intro', 'l3s46a_intro', 'l3s46a_end', ['hsk3_0016', 'hsk3_0404', 'hsk3_0371', 'hsk3_0156', 'hsk3_0155', 'hsk3_0441', 'hsk3_0146']],
  ['l3s46a_end', 'l3s46b_intro', 'l3s46b_end', ['hsk3_0303', 'hsk3_0354', 'hsk3_0306', 'hsk3_0435', 'hsk3_0313', 'hsk3_0385', 'hsk3_0228']],
  ['l3s46b_end', 'l3s46c_intro', 'l3s46c_end', ['hsk3_0125', 'hsk3_0170', 'hsk3_0140', 'hsk3_0041', 'hsk3_0495', 'hsk3_0127']],
] as const;

for (const [prev, start, end, ids] of CHAPTER_IDS) test(`${prev} leads on to ${start} -> ${end}, every word gets reading, listening and writing turns${end === 'l3s46c_end' ? ', and it replays' : ''}`, async ({ page }) => {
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
  if (end === 'l3s46c_end') {
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('l3s46a_intro');
  }
  expect(p.errors).toEqual([]);
});

for (const [step, who] of [['l3s46a_end', ['editor', 'linsis', 'pigsy']], ['l3s46b_end', ['editor', 'linsis', 'pigsy']], ['l3s46c_end', ['editor', 'linsis', 'pigsy']]] as const) test(`after a reload at ${step}, the checkpoint is still there`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (let i = 0; i < 2; i++) {
    await p.wait(50); const s = await p.state(), place = s.place as unknown as Record<string, unknown>;
    expect(s.quest).toBe(step); for (const k of who) expect(place[k], k).not.toBeNull();
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  }
  expect(p.errors).toEqual([]);
});

const said = async (page: Page): Promise<string> => page.locator('#msg').innerText();

test('the printed pages: each story of the website fits one page, and a wrong page says what it shows', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'l3s46a_ink2' }); await p.until('l3s46a_match'); let miss = 0;
  for (const [zh, right, wrong] of [['关于学校', 'four', [['one', 'tàu hỏa'], ['two', 'gấu trúc'], ['three', 'tấm ảnh']]], ['跟火车有关', 'two', [['one', 'tấm ảnh'], ['three', 'trường học'], ['four', 'gấu trúc']]], ['根据照片写的', 'three', [['one', 'trường học'], ['two', 'gấu trúc'], ['four', 'tàu hỏa']]]] as const) {
    for (const [id, why] of wrong) { await p.wait(230); await pick(p, id); await p.wait(20); expect(await said(page), `${zh} ${id}`).toContain(why); expect(await said(page)).toContain('tỉ số bóng đá'); expect((await p.state()).miss).toBe(++miss); }
    await p.wait(230); expect((await spoken(page)).at(-1)).toContain(zh); expect((await p.state()).targets.find(t => t.right)!.id).toBe(right);
    await pick(p, right); await p.wait(220);
  }
  expect((await p.state()).solved).toBe(true); expect(p.errors).toEqual([]);
});

/** What each witness says, and the tray it belongs to by how they know it. */
const TRAY = [['我朋友告诉我', '听说'], ['我错了', '以为'], ['我觉得', '认为'], ['我在那儿，她在给大家拍照', '看见']] as const;
test('the witnesses: sorted by their evidence, and in another order when the step is played again', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'l3s46b_ink2' }); await p.until('l3s46b_sort'); const orders = new Set<string>();
  for (let round = 0; round < 3; round++) {
    const heard: string[] = [];
    for (let i = 0; i < 4; i++) {
      await p.wait(230); const line = (await spoken(page)).at(-1)!, tray = TRAY.find(([zh]) => line.includes(zh))![1], s = await p.state(), right = s.targets.find(t => t.right)!;
      expect(s.targets.length).toBe(4); heard.push(`${tray} ${right.id}`);
      if (!round) { const other = s.targets.find(t => !t.right)!; await pick(p, other.id); await p.wait(20); expect(await said(page)).toContain('Khay'); await p.wait(230); }
      await pick(p, right.id); await p.wait(20);
    }
    expect(new Set(heard.map(h => h.split(' ')[0])).size).toBe(4); expect((await p.state()).solved).toBe(true); orders.add(heard.join());
    await page.evaluate(k => { const v = JSON.parse(localStorage.getItem(k)!); v.at.picnic = 'l3s46b_sort'; localStorage.setItem(k, JSON.stringify(v)); }, `${KEY}-picnic`);
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function'); expect((await p.state()).quest).toBe('l3s46b_sort');
  }
  expect(orders.size).toBeGreaterThan(1); expect(p.errors).toEqual([]);
});

test('what can be printed: only what the sister saw, and a wrong sentence costs nothing', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'l3s46b_press' }), before = (await kept(page, 'picnic')).words;
  await p.wait(130); expect((await spoken(page)).at(-1)).toContain('她在给大家拍照');
  for (const [id, why] of [['all', 'chưa in được'], ['away', 'tay cầm máy ảnh']] as const) { await pick(p, id); await p.wait(20); expect(await said(page)).toContain(why); expect(await p.state()).toMatchObject({ solved: false, miss: 0 }); }
  await pick(p, 'shot'); await p.wait(20);
  expect(await p.state()).toMatchObject({ solved: true, miss: 0 }); expect((await kept(page, 'picnic')).words).toEqual(before); expect(p.errors).toEqual([]);
});

test('the four days: each time word picks one moment, and a wrong one says when it was', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'l3s46c_ink2' }); await p.until('l3s46c_time'); let miss = 0;
  for (const [zh, right] of [['那天发生了一件事', 'three'], ['后来新闻变了', 'one'], ['不久就有了新闻', 'two'], ['刚才谁来了', 'two']] as const) {
    const heard = new Set<string>();
    for (const id of ['one', 'two', 'three', 'four'].filter(o => o !== right)) { await p.wait(230); await pick(p, id); await p.wait(20); heard.add(await said(page)); expect((await p.state()).miss).toBe(++miss); }
    expect(heard.size).toBe(3); await p.wait(230);
    expect((await spoken(page)).at(-1)).toContain(zh); expect((await p.state()).targets.find(t => t.right)!.id).toBe(right);
    await pick(p, right); await p.wait(220);
  }
  expect((await p.state()).solved).toBe(true); expect(p.errors).toEqual([]);
});

test('the second edition: a wrong headline is only read out, two pulls bring the sheet, and a reload in the middle loses nothing', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'l3s46c_press' }), before = (await kept(page, 'picnic')).words;
  await p.wait(130); for (const [id, zh] of [['cake', 'Ai đã ăn'], ['all', 'tít cũ']] as const) { await pick(p, id); await p.wait(20); expect(await said(page)).toContain(zh); expect(await p.state()).toMatchObject({ solved: false, miss: 0 }); }
  await pick(p, 'who'); await p.wait(130); await pick(p, 'lever'); await p.wait(20); expect((await p.state()).solved).toBe(false);
  await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function'); expect((await p.state()).quest).toBe('l3s46c_press');
  await p.wait(130); await pick(p, 'who'); await p.wait(130); for (const id of ['lever', 'lever', 'sheet']) { expect((await p.state()).solved).toBe(false); await pick(p, id); await p.wait(20); }
  expect(await p.state()).toMatchObject({ solved: true, miss: 0 }); expect((await kept(page, 'picnic')).words).toEqual(before); expect(p.errors).toEqual([]);
});

/** Reading steps: a notice in Chinese only, and one of four places. */
const READ: [string, string[]][] = [['l3s46a_read', ['news', 'follow', 'paper', 'site']], ['l3s46b_read', ['heard', 'home', 'clear', 'behind']], ['l3s46c_read', ['happen', 'just', 'back']]];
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
    ['l3s46a_say', [['小狗在', '我在'], ['看', '吃'], ['面包', '报纸']], ['我在', '看', '报纸']],
    ['l3s46a_say', [['今天', '桌子'], ['有几个', '有什么'], ['新闻', '西瓜']], ['今天', '有什么', '新闻']],
    ['l3s46a_say', [['这跟', '饭跟'], ['猫', '他'], ['有关', '回家了']], ['这跟', '他', '有关']],
  ],
  [
    ['l3s46b_say', [['别', '请'], ['说', '吃'], ['清楚', '苹果']], ['请', '说', '清楚']],
    ['l3s46b_say', [['我以为', '小猫以为'], ['月亮', '你'], ['饿了', '走了']], ['我以为', '你', '走了']],
    ['l3s46b_say', [['冰箱', '我'], ['相信', '不认识'], ['电话', '你']], ['我', '相信', '你']],
  ],
  [
    ['l3s46c_say', [['明年', '刚才'], ['谁', '大熊猫'], ['睡了', '来了']], ['刚才', '谁', '来了']],
    ['l3s46c_say', [['城市', '蛋糕'], ['起床', '发展'], ['很快', '很晚']], ['城市', '发展', '很快']],
    ['l3s46c_say', [['谁', '猫'], ['吃的', '拍的'], ['蛋糕', '照片']], ['谁', '拍的', '照片']],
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
  ['l3s46a_read', 'l3s46a_hear1', [['学校的网站', 'site'], ['我在看报纸', 'paper'], ['他很关注', 'follow'], ['今天有什么新闻', 'news']]],
  ['l3s46a_signs', 'l3s46a_hear2', [['根据照片画的', 'base'], ['关于学校的', 'about'], ['这跟他有关', 'rel']]],
  ['l3s46b_read', 'l3s46b_hear1', [['我以为你走了', 'behind'], ['请说清楚', 'clear'], ['我听说他来了', 'heard'], ['其实我在家', 'home']]],
  ['l3s46b_signs', 'l3s46b_hear2', [['我相信你', 'trust'], ['看来他不在', 'gone'], ['你认为呢', 'ask']]],
  ['l3s46c_read', 'l3s46c_hear1', [['刚才谁来了', 'just'], ['后来她回来了', 'back'], ['发生了什么', 'happen']]],
  ['l3s46c_signs', 'l3s46c_hear2', [['城市发展很快', 'city'], ['不久他就来了', 'soon'], ['你最近好吗', 'how']]],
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

for (const [from, step] of [['l3s46a_read', 'l3s46a_hear1'], ['l3s46a_signs', 'l3s46a_hear2'], ['l3s46a_ink2', 'l3s46a_match'], ['l3s46a_ink2', 'l3s46a_pig'], ['l3s46b_read', 'l3s46b_hear1'], ['l3s46b_signs', 'l3s46b_hear2'], ['l3s46b_ink2', 'l3s46b_sort'], ['l3s46b_press', 'l3s46b_pig'], ['l3s46c_read', 'l3s46c_hear1'], ['l3s46c_signs', 'l3s46c_hear2'], ['l3s46c_ink2', 'l3s46c_time'], ['l3s46c_press', 'l3s46c_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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
  ['l3s46a_intro', ['editor', 'linsis', 'an']], ['l3s46a_end', ['editor', 'linsis', 'pigsy']],
  ['l3s46b_intro', ['editor', 'linsis', 'pigsy']], ['l3s46b_end', ['editor', 'linsis', 'pigsy']],
  ['l3s46c_intro', ['editor', 'linsis', 'pigsy']], ['l3s46c_film', ['editor', 'linsis', 'pigsy']], ['l3s46c_end', ['editor', 'linsis', 'pigsy']],
]);
