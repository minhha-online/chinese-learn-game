// Stage 40, The class that never graduates (design/stage-40-plan.md), played in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(240_000);
const A = ['校园', '校长', '班级', '年级', '初中', '男生', '女生'], B = ['学期', '节', '放学', '放假', '假期', '作业', '请假'], C = ['黑板', '课本', '课文', '铅笔', '笔记', '笔记本'];
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 40', first: 'l3s40a_intro', last: 'l3s40a_end', words: A,
    steps: ['l3s40a_teach1', 'l3s40a_read', 'l3s40a_hear1', 'l3s40a_ink1', 'l3s40a_teach2', 'l3s40a_signs', 'l3s40a_hear2', 'l3s40a_say', 'l3s40a_ink2', 'l3s40a_seat', 'l3s40a_pig'],
    serve: [], lies: ['l3s40a_hear1', 'l3s40a_hear2', 'l3s40a_seat', 'l3s40a_pig'], tap: ['l3s40a_read', 'l3s40a_hear1', 'l3s40a_signs', 'l3s40a_hear2', 'l3s40a_say', 'l3s40a_seat', 'l3s40a_pig'], wrong: 18,
  },
  {
    n: 'the second chapter of Stage 40', first: 'l3s40b_intro', last: 'l3s40b_end', words: B,
    steps: ['l3s40b_teach1', 'l3s40b_read', 'l3s40b_hear1', 'l3s40b_ink1', 'l3s40b_teach2', 'l3s40b_signs', 'l3s40b_hear2', 'l3s40b_say', 'l3s40b_ink2', 'l3s40b_date', 'l3s40b_pig'],
    serve: [], lies: ['l3s40b_hear1', 'l3s40b_hear2', 'l3s40b_date', 'l3s40b_pig'], tap: ['l3s40b_read', 'l3s40b_hear1', 'l3s40b_signs', 'l3s40b_hear2', 'l3s40b_say', 'l3s40b_date', 'l3s40b_pig'], wrong: 18,
  },
  {
    n: 'the third chapter of Stage 40', first: 'l3s40c_intro', last: 'l3s40c_end', words: C,
    steps: ['l3s40c_teach1', 'l3s40c_read', 'l3s40c_hear1', 'l3s40c_ink1', 'l3s40c_teach2', 'l3s40c_signs', 'l3s40c_hear2', 'l3s40c_say', 'l3s40c_ink2', 'l3s40c_rub', 'l3s40c_pig', 'l3s40c_film'],
    serve: [], lies: ['l3s40c_hear1', 'l3s40c_hear2', 'l3s40c_pig'], tap: ['l3s40c_read', 'l3s40c_hear1', 'l3s40c_signs', 'l3s40c_hear2', 'l3s40c_say', 'l3s40c_rub', 'l3s40c_pig'], wrong: 18,
  },
];
CHAPTERS.forEach(checkChapter);

/** Stage 39 is not there yet: the first chapter opens by itself until it is linked. */
const CHAPTER_IDS = [
  ['l3s40a_intro', 'l3s40a_intro', 'l3s40a_end', ['hsk3_0389', 'hsk3_0390', 'hsk3_0012', 'hsk3_0281', 'hsk3_0068', 'hsk3_0278', 'hsk3_0286']],
  ['l3s40a_end', 'l3s40b_intro', 'l3s40b_end', ['hsk3_0412', 'hsk3_0201', 'hsk3_0122', 'hsk3_0119', 'hsk3_0200', 'hsk3_0497', 'hsk3_0304']],
  ['l3s40b_end', 'l3s40c_intro', 'l3s40c_end', ['hsk3_0167', 'hsk3_0233', 'hsk3_0236', 'hsk3_0297', 'hsk3_0027', 'hsk3_0029']],
] as const;

for (const [prev, start, end, ids] of CHAPTER_IDS) test(`${prev} leads on to ${start} -> ${end}, every word gets reading, listening and writing turns${end === 'l3s40c_end' ? ', and it replays' : ''}`, async ({ page }) => {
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
  if (end === 'l3s40c_end') {
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('l3s40a_intro');
  }
  expect(p.errors).toEqual([]);
});

for (const [step, who] of [['l3s40a_end', ['principal', 'messenger', 'pigsy']], ['l3s40b_end', ['principal', 'messenger', 'pigsy']], ['l3s40c_end', ['principal', 'messenger', 'pigsy']]] as const) test(`after a reload at ${step}, the checkpoint is still there`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (let i = 0; i < 2; i++) {
    await p.wait(50); const s = await p.state(), place = s.place as unknown as Record<string, unknown>;
    expect(s.quest).toBe(step); for (const k of who) expect(place[k], k).not.toBeNull();
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  }
  expect(p.errors).toEqual([]);
});

test('the class doors: grade and class are read apart, and a wrong door says which of the two was wrong', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'l3s40a_ink2' }); await p.until('l3s40a_seat');
  // The doors hang in another order for every pupil. Round one: 二年级三班, 三年级三班, 三年级二班, 二年级二班.
  for (const [zh, door, wrong] of [['三年级二班', 'three', [['one', 'Sai cả khối lẫn lớp'], ['two', 'sai LỚP'], ['four', 'sai KHỐI']]], ['二年级三班', 'four', [['one', 'sai KHỐI'], ['two', 'Sai cả khối lẫn lớp'], ['three', 'sai LỚP']]], ['三年级三班', 'two', [['one', 'Sai cả khối lẫn lớp'], ['three', 'sai KHỐI'], ['four', 'sai LỚP']]]] as const) {
    for (const [id, why] of wrong) { await p.wait(230); await pick(p, id); await p.wait(20); expect(await page.locator('#msg').innerText(), `${zh} ${id}`).toContain(why); expect((await p.state()).solved).toBe(false); }
    await p.wait(230); expect((await spoken(page)).at(-1), 'the principal says it again').toContain(zh); expect((await p.state()).targets.find(t => t.right)!.id).toBe(door);
    await pick(p, door); await p.wait(220);
  }
  expect(await p.state()).toMatchObject({ solved: true, miss: 9 }); expect(p.errors).toEqual([]);
});

test('the calendar: the end of a school day is no holiday, and the leave slip goes to the day with three lessons', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'l3s40b_ink2' }); await p.until('l3s40b_date'); let miss = 0;
  for (const [zh, id] of [['三节课', 'mon'], ['中午放学', 'fri'], ['那天放假', 'sat'], ['星期一请假', 'mon']] as const) {
    const told = new Set<string>();
    for (const other of ['mon', 'wed', 'fri', 'sat'].filter(o => o !== id)) { await p.wait(230); await pick(p, other); await p.wait(20); told.add(await page.locator('#msg').innerText()); expect((await p.state()).miss).toBe(++miss); }
    expect(told.size).toBe(3);
    await p.wait(230); expect((await spoken(page)).at(-1)).toContain(zh); expect((await p.state()).targets.find(t => t.right)!.id).toBe(id);
    await pick(p, id); await p.wait(220);
  }
  expect((await p.state()).solved).toBe(true); expect(p.errors).toEqual([]);
});

test('the margin: a wrong thing only says what it is, three rubs bring out the stamp, and a reload in the middle loses nothing', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'l3s40c_rub' }), line = async (zh: string): Promise<void> => { await p.wait(130); expect((await spoken(page)).at(-1)).toContain(zh); };
  const before = (await kept(page, 'picnic')).words;
  await line('请给我铅笔'); for (const [id, zh] of [['pen', 'bút CHÌ'], ['book', 'sách giáo khoa']] as const) { await pick(p, id); await p.wait(20); expect(await page.locator('#msg').innerText()).toContain(zh); expect(await p.state()).toMatchObject({ solved: false, miss: 0 }); }
  await pick(p, 'pencil'); await line('请打开笔记本'); for (const id of ['notes', 'book']) { await pick(p, id); await p.wait(20); expect((await p.state()).targets.length).toBe(3); }
  await pick(p, 'nb'); await p.wait(130); await pick(p, 'margin'); await p.wait(20); expect((await p.state()).solved).toBe(false);
  await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function'); expect((await p.state()).quest).toBe('l3s40c_rub');
  await line('请给我铅笔'); await pick(p, 'pencil'); await p.wait(130); await pick(p, 'nb'); await p.wait(130);
  for (let i = 0; i < 3; i++) { expect((await p.state()).solved).toBe(false); await pick(p, 'margin'); await p.wait(20); }
  expect(await p.state()).toMatchObject({ solved: true, miss: 0 }); expect((await kept(page, 'picnic')).words).toEqual(before); expect(p.errors).toEqual([]);
});

test('笔, 笔记 and 笔记本 are three words: each new one is credited by itself', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'l3s40c_teach2' }); await p.until('l3s40c_rub', 45);
  const s = await kept(page, 'picnic');
  for (const w of ['铅笔', '笔记', '笔记本']) { const r = s.words[IDS[w]] as { heard: number; used: number }; expect(r.heard, w).toBeGreaterThanOrEqual(1); expect(r.used, w).toBeGreaterThanOrEqual(1); }
  expect(p.errors).toEqual([]);
});

/** Reading steps: a notice in Chinese only, and one of four places. */
const READ: [string, string[]][] = [['l3s40a_read', ['grade', 'boss', 'klass', 'campus']], ['l3s40b_read', ['off', 'out', 'three', 'term']], ['l3s40c_read', ['book', 'text', 'board']]];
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
    ['l3s40a_say', [['校长', '小狗'], ['睡觉', '来'], ['了', '吗']], ['校长', '来', '了']],
    ['l3s40a_say', [['狗在', '我在'], ['吃', '读'], ['初中', '米饭']], ['我在', '读', '初中']],
    ['l3s40a_say', [['小猫们', '女生们'], ['在看', '在吃'], ['书', '苹果']], ['女生们', '在看', '书']],
  ],
  [
    ['l3s40b_say', [['今天', '苹果'], ['有几个', '有几节'], ['课', '猫']], ['今天', '有几节', '课']],
    ['l3s40b_say', [['我', '小狗'], ['在写', '在喝'], ['电影', '作业']], ['我', '在写', '作业']],
    ['l3s40b_say', [['猫想', '我想'], ['星期一', '星期六'], ['请假', '上课']], ['我想', '星期一', '请假']],
  ],
  [
    ['l3s40c_say', [['请', '别'], ['吃', '看'], ['黑板', '电视']], ['请', '看', '黑板']],
    ['l3s40c_say', [['猫在', '我在'], ['读', '喝'], ['茶', '课文']], ['我在', '读', '课文']],
    ['l3s40c_say', [['小狗', '笔记本'], ['不在', '在'], ['书包里', '医院里']], ['笔记本', '在', '书包里']],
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
  ['l3s40a_read', 'l3s40a_hear1', [['校园很大', 'campus'], ['校长来了', 'boss'], ['我们的班级', 'klass'], ['我上三年级', 'grade']]],
  ['l3s40a_signs', 'l3s40a_hear2', [['女生们在看书', 'girls'], ['我在读初中', 'junior'], ['那个男生在写字', 'boy']]],
  ['l3s40b_read', 'l3s40b_hear1', [['我们放假了', 'off'], ['今天有三节课', 'three'], ['放学了', 'out'], ['新学期开始了', 'term']]],
  ['l3s40b_signs', 'l3s40b_hear2', [['我在写作业', 'hw'], ['假期有几天', 'vac'], ['我想请假', 'leave']]],
  ['l3s40c_read', 'l3s40c_hear1', [['我在读课文', 'text'], ['请看黑板', 'board'], ['请打开课本', 'book']]],
  ['l3s40c_signs', 'l3s40c_hear2', [['请看笔记', 'notes'], ['笔记本在书包里', 'nb'], ['这是我的铅笔', 'pencil']]],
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

for (const [from, step] of [['l3s40a_read', 'l3s40a_hear1'], ['l3s40a_signs', 'l3s40a_hear2'], ['l3s40a_ink2', 'l3s40a_seat'], ['l3s40a_ink2', 'l3s40a_pig'], ['l3s40b_read', 'l3s40b_hear1'], ['l3s40b_signs', 'l3s40b_hear2'], ['l3s40b_ink2', 'l3s40b_date'], ['l3s40b_ink2', 'l3s40b_pig'], ['l3s40c_read', 'l3s40c_hear1'], ['l3s40c_signs', 'l3s40c_hear2'], ['l3s40c_rub', 'l3s40c_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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
  ['l3s40a_intro', ['principal', 'messenger', 'pigsy']], ['l3s40a_end', ['principal', 'messenger', 'pigsy']],
  ['l3s40b_intro', ['principal', 'messenger', 'pigsy']], ['l3s40b_end', ['principal', 'messenger', 'pigsy']],
  ['l3s40c_intro', ['principal', 'messenger', 'pigsy']], ['l3s40c_film', ['principal', 'messenger', 'pigsy']], ['l3s40c_end', ['principal', 'messenger', 'pigsy']],
]);
