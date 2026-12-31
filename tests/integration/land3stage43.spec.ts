// Stage 43, The visitor's toothbrush (design/stage-43-plan.md), played in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(240_000);
const A = ['病人', '住院', '出院', '发烧', '感冒', '健康', '腿'], B = ['脚', '嘴', '牙', '刷', '牙刷', '洗澡', '照顾'], C = ['关心', '担心', '放心', '需要', '刚', '刚刚'];
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 43', first: 'l3s43a_intro', last: 'l3s43a_end', words: A,
    steps: ['l3s43a_teach1', 'l3s43a_read', 'l3s43a_hear1', 'l3s43a_ink1', 'l3s43a_dates', 'l3s43a_teach2', 'l3s43a_signs', 'l3s43a_hear2', 'l3s43a_say', 'l3s43a_ink2', 'l3s43a_pig'],
    serve: [], lies: ['l3s43a_hear1', 'l3s43a_hear2', 'l3s43a_pig'], tap: ['l3s43a_read', 'l3s43a_hear1', 'l3s43a_dates', 'l3s43a_signs', 'l3s43a_hear2', 'l3s43a_say', 'l3s43a_pig'], wrong: 18,
  },
  {
    n: 'the second chapter of Stage 43', first: 'l3s43b_intro', last: 'l3s43b_end', words: B,
    steps: ['l3s43b_teach1', 'l3s43b_read', 'l3s43b_hear1', 'l3s43b_ink1', 'l3s43b_bags', 'l3s43b_teach2', 'l3s43b_signs', 'l3s43b_hear2', 'l3s43b_say', 'l3s43b_ink2', 'l3s43b_pig'],
    serve: [], lies: ['l3s43b_hear1', 'l3s43b_hear2', 'l3s43b_pig'], tap: ['l3s43b_read', 'l3s43b_hear1', 'l3s43b_bags', 'l3s43b_signs', 'l3s43b_hear2', 'l3s43b_say', 'l3s43b_pig'], wrong: 18,
  },
  {
    n: 'the third chapter of Stage 43', first: 'l3s43c_intro', last: 'l3s43c_end', words: C,
    steps: ['l3s43c_teach1', 'l3s43c_signs1', 'l3s43c_hear1', 'l3s43c_ink1', 'l3s43c_teach2', 'l3s43c_read', 'l3s43c_hear2', 'l3s43c_say', 'l3s43c_ink2', 'l3s43c_call', 'l3s43c_pig', 'l3s43c_film'],
    serve: [], lies: ['l3s43c_hear1', 'l3s43c_hear2', 'l3s43c_pig'], tap: ['l3s43c_signs1', 'l3s43c_hear1', 'l3s43c_read', 'l3s43c_hear2', 'l3s43c_say', 'l3s43c_call', 'l3s43c_pig'], wrong: 18,
  },
];
CHAPTERS.forEach(checkChapter);

/** Stage 42 is not there yet: the first chapter opens by itself until it is linked. */
const CHAPTER_IDS = [
  ['l3s43a_intro', 'l3s43a_intro', 'l3s43a_end', ['hsk3_0032', 'hsk3_0486', 'hsk3_0067', 'hsk3_0124', 'hsk3_0143', 'hsk3_0195', 'hsk3_0360']],
  ['l3s43a_end', 'l3s43b_intro', 'l3s43b_end', ['hsk3_0199', 'hsk3_0492', 'hsk3_0414', 'hsk3_0340', 'hsk3_0418', 'hsk3_0409', 'hsk3_0467']],
  ['l3s43b_end', 'l3s43c_intro', 'l3s43c_end', ['hsk3_0154', 'hsk3_0075', 'hsk3_0121', 'hsk3_0413', 'hsk3_0139', 'hsk3_0141']],
] as const;

for (const [prev, start, end, ids] of CHAPTER_IDS) test(`${prev} leads on to ${start} -> ${end}, every word gets reading, listening and writing turns${end === 'l3s43c_end' ? ', and it replays' : ''}`, async ({ page }) => {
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
  if (end === 'l3s43c_end') {
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('l3s43a_intro');
  }
  expect(p.errors).toEqual([]);
});

for (const [step, who] of [['l3s43a_end', ['nurse', 'medalist']], ['l3s43b_end', ['nurse', 'medalist']], ['l3s43c_end', ['nurse', 'medalist']]] as const) test(`after a reload at ${step}, the checkpoint is still there`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (let i = 0; i < 2; i++) {
    await p.wait(50); const s = await p.state(), place = s.place as unknown as Record<string, unknown>;
    expect(s.quest).toBe(step); for (const k of who) expect(place[k], k).not.toBeNull();
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  }
  expect(p.errors).toEqual([]);
});

/** The three things to find out by trying: pressing what is wrong costs nothing, says why, and never opens the way. */
const TRIED: [string, [string, boolean][]][] = [
  // A wrong note rolls the bed back to the 3rd, so the order starts again.
  ['l3s43a_dates', [['leave', false], ['fever', false], ['leave', false], ['stay', false], ['fever', false], ['stay', false], ['fever', false], ['fever', false], ['stay', false], ['leave', true]]],
  ['l3s43b_bags', [['small', false], ['big', false], ['first', false], ['last', false], ['last', false], ['first', false], ['big', false], ['small', true]]],
  // The new message first, then the answer, and only then the address.
  ['l3s43c_call', [['old', false], ['copy', false], ['reply', false], ['new', false], ['copy', false], ['new', false], ['reply', false], ['reply', false], ['old', false], ['copy', true]]],
];
for (const [step, tries] of TRIED) test(`${step}: only what helps now goes on`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step }); await p.wait(40); let last = '';
  for (const [id, good] of tries) {
    expect((await p.state()).targets.filter(t => t.right).length).toBe(1);
    await pick(p, id); await p.wait(20); const s = await p.state(); expect(s, id).toMatchObject({ solved: good, miss: 0 });
    if (good) break; const now = await page.locator('#msg').innerText(); expect(now.length).toBeGreaterThan(20); expect(now).not.toBe(last); last = now;
  }
  expect(p.errors).toEqual([]);
});

/** Another day: everything that is due comes one day nearer. */
const nextDay = async (page: Page): Promise<void> => {
  await page.evaluate(k => { const v = JSON.parse(localStorage.getItem(k)!); v.day -= 1; for (const w of Object.values(v.words) as { due: number | null; last: number }[]) if (w.due) { w.due -= 1; w.last -= 1; } localStorage.setItem(k, JSON.stringify(v)); }, `${KEY}-picnic`);
  await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
};

test('both bags keep their own things on another day', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'l3s43b_bags' });
  expect((await kept(page, 'picnic')).at.clinic_bags).toBeUndefined();
  await p.until('l3s43b_teach2'); expect((await kept(page, 'picnic')).at.clinic_bags).toBe('sorted');
  await nextDay(page); expect((await kept(page, 'picnic')).at).toMatchObject({ clinic_bags: 'sorted', picnic: 'l3s43b_teach2' });
  expect(p.errors).toEqual([]);
});

/** Reading steps: a notice in Chinese only, and one of four places. */
const READ: [string, string[]][] = [['l3s43a_read', ['fever', 'patient', 'stay', 'leave']], ['l3s43b_read', ['foot', 'brush', 'mouth', 'tooth']], ['l3s43c_read', ['came', 'need', 'left']]];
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
    ['l3s43a_say', [['昨天', '明天'], ['不能', '可以'], ['住院', '出院']], ['明天', '可以', '出院']],
    ['l3s43a_say', [['他', '我'], ['出院', '感冒'], ['吗', '了']], ['我', '感冒', '了']],
    ['l3s43a_say', [['衣服', '身体'], ['不', '很'], ['疼', '健康']], ['身体', '很', '健康']],
  ],
  [
    ['l3s43b_say', [['晚上', '早上'], ['不', '要'], ['洗澡', '刷牙']], ['早上', '要', '刷牙']],
    ['l3s43b_say', [['你的', '我的'], ['手机', '牙刷'], ['吗', '呢']], ['我的', '牙刷', '呢']],
    ['l3s43b_say', [['我', '她'], ['不', '在'], ['看书', '照顾我']], ['她', '在', '照顾我']],
  ],
  [
    ['l3s43c_say', [['我', '您'], ['出院', '放心'], ['吗', '吧']], ['您', '放心', '吧']],
    ['l3s43c_say', [['他', '我'], ['不', '需要'], ['工作', '休息']], ['我', '需要', '休息']],
    ['l3s43c_say', [['他', '我'], ['没', '刚刚'], ['走', '到']], ['我', '刚刚', '到']],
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
  ['l3s43a_read', 'l3s43a_hear1', [['她住院', 'stay'], ['我发烧', 'fever'], ['可以出院', 'leave'], ['他是病人', 'patient']]],
  ['l3s43a_signs', 'l3s43a_hear2', [['我感冒', 'cold'], ['身体很健康', 'well'], ['我的腿', 'leg']]],
  ['l3s43b_read', 'l3s43b_hear1', [['张开嘴', 'mouth'], ['我的牙', 'tooth'], ['要刷牙', 'brush'], ['我的脚', 'foot']]],
  ['l3s43b_signs', 'l3s43b_hear2', [['我的牙刷', 'kit'], ['要洗澡', 'bath'], ['在照顾', 'care']]],
  ['l3s43c_signs1', 'l3s43c_hear1', [['您放心', 'ease'], ['你的关心', 'thanks'], ['别担心', 'worry']]],
  ['l3s43c_read', 'l3s43c_hear2', [['他刚走', 'left'], ['我刚刚到', 'came'], ['我需要', 'need']]],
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

for (const [from, step] of [['l3s43a_read', 'l3s43a_hear1'], ['l3s43a_signs', 'l3s43a_hear2'], ['l3s43a_ink2', 'l3s43a_pig'], ['l3s43b_read', 'l3s43b_hear1'], ['l3s43b_signs', 'l3s43b_hear2'], ['l3s43b_ink2', 'l3s43b_pig'], ['l3s43c_signs1', 'l3s43c_hear1'], ['l3s43c_read', 'l3s43c_hear2'], ['l3s43c_call', 'l3s43c_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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
    await nextDay(page);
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
  ['l3s43a_intro', ['nurse', 'medalist']],
  ['l3s43a_dates', ['nurse', 'medalist']],
  ['l3s43a_end', ['nurse', 'medalist']],
  ['l3s43b_intro', ['nurse', 'medalist']],
  ['l3s43b_bags', ['nurse', 'medalist']],
  ['l3s43b_end', ['nurse', 'medalist']],
  ['l3s43c_intro', ['nurse', 'medalist']],
  ['l3s43c_call', ['nurse', 'medalist']],
  ['l3s43c_film', ['nurse', 'medalist']],
  ['l3s43c_end', ['nurse', 'medalist']],
]);
