// Stage 72, A toast with an empty glass (design/stage-72-plan.md), played in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(240_000);
const A = ['聚', '聚餐', '聚会', '邀请', '陪', '打招呼', '点头'], B = ['礼貌', '红包', '白酒', '葡萄酒', '干杯', '庆祝', '祝'], C = ['祝贺', '感谢', '美好', '爱情', '浪漫', '约会'];
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 72', first: 'rv_s72a_intro', last: 'rv_s72a_end', words: A,
    steps: ['rv_s72a_teach1', 'rv_s72a_signs', 'rv_s72a_hear1', 'rv_s72a_ink1', 'rv_s72a_teach2', 'rv_s72a_read', 'rv_s72a_hear2', 'rv_s72a_say', 'rv_s72a_ink2', 'rv_s72a_doors', 'rv_s72a_pig'],
    serve: [], lies: ['rv_s72a_hear1', 'rv_s72a_hear2', 'rv_s72a_doors', 'rv_s72a_pig'], tap: ['rv_s72a_signs', 'rv_s72a_hear1', 'rv_s72a_read', 'rv_s72a_hear2', 'rv_s72a_say', 'rv_s72a_doors', 'rv_s72a_pig'], wrong: 18,
  },
  {
    n: 'the second chapter of Stage 72', first: 'rv_s72b_intro', last: 'rv_s72b_end', words: B,
    steps: ['rv_s72b_teach1', 'rv_s72b_signs', 'rv_s72b_hear1', 'rv_s72b_ink1', 'rv_s72b_teach2', 'rv_s72b_read', 'rv_s72b_hear2', 'rv_s72b_say', 'rv_s72b_ink2', 'rv_s72b_album', 'rv_s72b_seats', 'rv_s72b_bottles', 'rv_s72b_cheers', 'rv_s72b_pig'],
    serve: [], lies: ['rv_s72b_hear1', 'rv_s72b_hear2', 'rv_s72b_seats', 'rv_s72b_bottles', 'rv_s72b_pig'], tap: ['rv_s72b_signs', 'rv_s72b_hear1', 'rv_s72b_read', 'rv_s72b_hear2', 'rv_s72b_say', 'rv_s72b_album', 'rv_s72b_seats', 'rv_s72b_bottles', 'rv_s72b_cheers', 'rv_s72b_pig'], wrong: 18,
  },
  {
    n: 'the third chapter of Stage 72', first: 'rv_s72c_intro', last: 'rv_s72c_end', words: C,
    steps: ['rv_s72c_teach1', 'rv_s72c_signs', 'rv_s72c_hear1', 'rv_s72c_ink1', 'rv_s72c_teach2', 'rv_s72c_read', 'rv_s72c_hear2', 'rv_s72c_say', 'rv_s72c_ink2', 'rv_s72c_gifts', 'rv_s72c_dates', 'rv_s72c_cards', 'rv_s72c_pig', 'rv_s72c_film'],
    serve: [], lies: ['rv_s72c_hear1', 'rv_s72c_hear2', 'rv_s72c_dates', 'rv_s72c_pig'], tap: ['rv_s72c_signs', 'rv_s72c_hear1', 'rv_s72c_read', 'rv_s72c_hear2', 'rv_s72c_say', 'rv_s72c_gifts', 'rv_s72c_dates', 'rv_s72c_cards', 'rv_s72c_pig'], wrong: 18,
  },
];
CHAPTERS.forEach(checkChapter);

/** Stage 71 is not linked yet: the first chapter opens by itself until it is. */
const CHAPTER_IDS = [
  ['rv_s72a_intro', 'rv_s72a_intro', 'rv_s72a_end', ['hsk4_0408', 'hsk4_0411', 'hsk4_0412', 'hsk4_0854', 'hsk4_0547', 'hsk4_0112', 'hsk4_0153']],
  ['rv_s72a_end', 'rv_s72b_intro', 'rv_s72b_end', ['hsk4_0469', 'hsk4_0294', 'hsk4_0009', 'hsk4_0559', 'hsk4_0223', 'hsk4_0583', 'hsk4_0961']],
  ['rv_s72b_end', 'rv_s72c_intro', 'rv_s72c_end', ['hsk4_0969', 'hsk4_0234', 'hsk4_0499', 'hsk4_0002', 'hsk4_0453', 'hsk4_0903']],
] as const;

for (const [prev, start, end, ids] of CHAPTER_IDS) test(`${prev} leads on to ${start} -> ${end}, every word gets reading, listening and writing turns${end === 'rv_s72c_end' ? ', and it replays' : ''}`, async ({ page }) => {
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
  if (end === 'rv_s72c_end') {
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('rv_s72a_intro');
  }
  expect(p.errors).toEqual([]);
});

for (const [step, who] of [['rv_s72a_end', ['postman', 'postlady']], ['rv_s72b_end', ['nana', 'postlady']], ['rv_s72c_end', ['postman', 'postlady']]] as const) test(`after a reload at ${step}, the checkpoint is still there`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (let i = 0; i < 2; i++) {
    await p.wait(50); const s = await p.state(), place = s.place as unknown as Record<string, unknown>;
    expect(s.quest).toBe(step); for (const k of who) expect(place[k], k).not.toBeNull();
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  }
  expect(p.errors).toEqual([]);
});

/** Each line names one board of four: who and what is asked for, which toast, which bottle, and what happened on which day. */
const ROUTES: [string, string, [string, string][], string][] = [
  ['rv_s72a_ink2', 'rv_s72a_doors', [['请跟李先生打招呼', 'gl'], ['请陪王先生进去', 'ew'], ['请陪李先生进去', 'el'], ['请跟王先生打招呼', 'gw']], 'el'],
  ['rv_s72b_album', 'rv_s72b_seats', [['祝你身体健康', 'health'], ['我们庆祝你找到新工作', 'job'], ['祝你旅游快乐', 'trip'], ['祝你学习越来越好', 'study']], 'study'],
  ['rv_s72b_seats', 'rv_s72b_bottles', [['请拿大瓶的葡萄酒', 'bw'], ['请拿小瓶的白酒', 'sb'], ['请拿小瓶的葡萄酒', 'sw'], ['请拿大瓶的白酒', 'bb']], 'sw'],
  // Another speaker says the same date, and the calendars have changed places: the answer is the same day somewhere else.
  ['rv_s72c_gifts', 'rv_s72c_dates', [['我们约会那天是七月七号', '2'], ['今天的聚会是七月八号', '1'], ['我们约会那天是七月七号', '3'], ['信上写的约会是七月八号', '2']], '1'],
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

/** The same date from two speakers: the name over the line changes, and the day does not. */
test('rv_s72c_dates: the speaker changes and the date stays', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'rv_s72c_gifts' }); await p.until('rv_s72c_dates');
  for (const [who, id] of [['Ông đưa thư', '2'], ['Bà của Tiểu Mãn', '1'], ['Bà đưa thư', '3'], ['Ông đưa thư', '2']]) { await p.wait(60); expect(await panel(page)).toContain(who); await pick(p, id); await p.wait(220); }
  expect((await p.state()).solved).toBe(true); expect(p.errors).toEqual([]);
});

/** Nobody has to drink: tea, water, juice and an empty glass all make the toast, and it counts for no word. */
for (const [glass, line] of [['tea', '茶也可以，水也可以，干杯'], ['water', '茶也可以，水也可以，干杯'], ['juice', '茶也可以，水也可以，干杯'], ['empty', '空杯子也可以，干杯']]) test(`rv_s72b_cheers: the toast works with ${glass}`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'rv_s72b_cheers' }); await p.wait(40);
  const s = await p.state(), before = await kept(page, 'picnic');
  expect(s.kind).toBeFalsy(); expect(s.targets.map(t => [t.id, t.right])).toEqual([['tea', true], ['water', true], ['empty', true], ['juice', true]]);
  await pick(p, glass); await p.wait(40);
  expect((await p.state()).solved).toBe(true); expect((await spoken(page)).at(-1)).toContain(line);
  const after = await kept(page, 'picnic'); expect(after.words).toEqual(before.words); expect(after.skills).toEqual(before.skills);
  await p.until('rv_s72b_pig'); expect(p.errors).toEqual([]);
});

/** The letter and the card differ in one line. It asks for no word, so it counts for none, and the end stays after a reload. */
test('rv_s72c_cards: only the misprinted line is right, and it counts for no word', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'rv_s72c_dates' }); await p.until('rv_s72c_cards'); await p.wait(40);
  const s = await p.state(), before = await kept(page, 'picnic');
  expect(s.kind).toBeFalsy(); expect(s.targets.map(t => [t.id, t.right])).toEqual([['a', false], ['b', false], ['c', true], ['d', false]]);
  await pick(p, 'a'); await p.wait(20); expect((await p.state()).solved).toBe(false); expect(await page.locator('#msg').innerText()).toContain('giống hệt nhau'); await p.wait(200);
  await pick(p, 'c'); await p.wait(40);
  expect((await p.state()).solved).toBe(true);
  expect((await spoken(page)).at(-1)).toContain('这里印错了，是七号');
  const after = await kept(page, 'picnic');
  expect(after.words).toEqual(before.words); expect(after.skills).toEqual(before.skills);
  await p.until('rv_s72c_end'); await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  expect((await p.state()).quest).toBe('rv_s72c_end'); expect(p.errors).toEqual([]);
});

/** Steps that finish a sentence about a scene: what is right, what else is right, and what is not. A wrong one changes nothing, and says why. */
const CHOSEN: [string, [string, string[], string[]][]][] = [
  ['rv_s72b_album', [['礼貌', [], ['白酒', '红包']], ['红包', [], ['葡萄酒', '礼貌']], ['干杯', [], ['邀请', '红包']], ['祝', [], ['陪', '聚']]]],
  ['rv_s72c_gifts', [['祝贺', [], ['感谢', '约会']], ['感谢', [], ['浪漫', '祝贺']], ['约会', [], ['爱情', '祝贺']], ['浪漫', [], ['礼貌', '聚餐']]]],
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

/** Reading steps: a notice in Chinese only, and one of four places. */
const READ: [string, string[]][] = [['rv_s72a_read', ['mum', 'hello', 'nod']], ['rv_s72b_read', ['cheers', 'wish', 'birthday']], ['rv_s72c_read', ['sea', 'date', 'story']]];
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
    ['rv_s72a_say', [['今天晚上', '昨天晚上'], ['我们家', '月亮上'], ['有聚会', '有考试']], ['今天晚上', '我们家', '有聚会']],
    ['rv_s72a_say', [['我', '老虎'], ['陪客人', '吃客人'], ['进去', '睡觉']], ['我', '陪客人', '进去']],
    ['rv_s72a_say', [['看见客人', '看见椅子'], ['请你', '请月饼'], ['点头', '唱歌']], ['看见客人', '请你', '点头']],
  ],
  [
    ['rv_s72b_say', [['大家一起', '月饼一起'], ['庆祝他们', '检查他们'], ['结婚五十年', '迟到五十年']], ['大家一起', '庆祝他们', '结婚五十年']],
    ['rv_s72b_say', [['谢谢', '再见'], ['我不喝白酒', '我不喝水'], ['我喝茶', '我喝油']], ['谢谢', '我不喝白酒', '我喝茶']],
    ['rv_s72b_say', [['祝你们', '祝椅子'], ['身体健康', '身体很重'], ['干杯', '加班']], ['祝你们', '身体健康', '干杯']],
  ],
  [
    ['rv_s72c_say', [['感谢大家', '感谢椅子'], ['来参加', '来打扫'], ['聚会', '火车']], ['感谢大家', '来参加', '聚会']],
    ['rv_s72c_say', [['他们的', '包子的'], ['爱情', '工资'], ['非常美好', '非常便宜']], ['他们的', '爱情', '非常美好']],
    ['rv_s72c_say', [['第一次约会', '第一次加班'], ['在这里', '在冰箱里'], ['非常浪漫', '非常干净']], ['第一次约会', '在这里', '非常浪漫']],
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
  ['rv_s72a_signs', 'rv_s72a_hear1', [['他邀请我周末去他家吃饭', 'invite'], ['大家聚在一起吃饭', 'newyear'], ['今晚我要去参加朋友的聚会', 'party'], ['星期五晚上公司要一起聚餐', 'office']]],
  ['rv_s72a_read', 'rv_s72a_hear2', [['经理笑着点头同意了', 'nod'], ['周末我陪妈妈去超市买菜', 'mum'], ['他进门时笑着跟大家打招呼', 'hello']]],
  ['rv_s72b_signs', 'rv_s72b_hear1', [['爸爸平时很少喝白酒', 'baijiu'], ['奶奶给了我一个大红包', 'envelope'], ['爸爸晚饭时喝了一杯葡萄酒', 'wine'], ['那个孩子说话非常有礼貌', 'polite']]],
  ['rv_s72b_read', 'rv_s72b_hear2', [['我们晚上去饭店庆祝他的生日', 'birthday'], ['大家一起干杯', 'cheers'], ['祝你生日快乐，身体健康', 'wish']]],
  ['rv_s72c_signs', 'rv_s72c_hear1', [['非常感谢你一直以来的帮助', 'thanks'], ['祝贺你通过了这次考试', 'exam'], ['祝大家新的一年生活美好', 'life']]],
  ['rv_s72c_read', 'rv_s72c_hear2', [['他写了一个爱情故事', 'story'], ['她今晚和男朋友去约会', 'date'], ['他们在海边吃了一顿浪漫的晚餐', 'sea']]],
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

for (const [from, step] of [['rv_s72a_signs', 'rv_s72a_hear1'], ['rv_s72a_read', 'rv_s72a_hear2'], ['rv_s72a_ink2', 'rv_s72a_doors'], ['rv_s72a_ink2', 'rv_s72a_pig'], ['rv_s72b_signs', 'rv_s72b_hear1'], ['rv_s72b_read', 'rv_s72b_hear2'], ['rv_s72b_album', 'rv_s72b_seats'], ['rv_s72b_album', 'rv_s72b_bottles'], ['rv_s72b_album', 'rv_s72b_pig'], ['rv_s72c_signs', 'rv_s72c_hear1'], ['rv_s72c_read', 'rv_s72c_hear2'], ['rv_s72c_gifts', 'rv_s72c_dates'], ['rv_s72c_gifts', 'rv_s72c_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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
  ['rv_s72a_intro', ['nana']], ['rv_s72a_end', ['postman', 'postlady']],
  ['rv_s72b_intro', ['nana', 'postman']], ['rv_s72b_end', ['nana', 'postlady']],
  ['rv_s72c_intro', ['postman', 'postlady']], ['rv_s72c_film', ['postman', 'postlady']], ['rv_s72c_end', ['postman', 'postlady']],
]);
