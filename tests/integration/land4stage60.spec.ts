// Stage 60, Twenty keys and no guests (design/stage-60-plan.md), played in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(240_000);
const A = ['旅馆', '入住', '订', '定', '大厅', '牌', '牌子'], B = ['窗', '窗户', '客厅', '钥匙', '空', '空:hsk4_0436', '满'], C = ['出租', '租', '房东', '房租', '家具', '麻烦'];
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 60', first: 'rv_s60a_intro', last: 'rv_s60a_end', words: A,
    steps: ['rv_s60a_teach1', 'rv_s60a_signs', 'rv_s60a_hear1', 'rv_s60a_ink1', 'rv_s60a_teach2', 'rv_s60a_read', 'rv_s60a_hear2', 'rv_s60a_say', 'rv_s60a_ink2', 'rv_s60a_days', 'rv_s60a_pig'],
    serve: [], lies: ['rv_s60a_hear1', 'rv_s60a_hear2', 'rv_s60a_days', 'rv_s60a_pig'], tap: ['rv_s60a_signs', 'rv_s60a_hear1', 'rv_s60a_read', 'rv_s60a_hear2', 'rv_s60a_say', 'rv_s60a_days', 'rv_s60a_pig'], wrong: 18,
  },
  {
    n: 'the second chapter of Stage 60', first: 'rv_s60b_intro', last: 'rv_s60b_end', words: B,
    steps: ['rv_s60b_teach1', 'rv_s60b_signs', 'rv_s60b_hear1', 'rv_s60b_ink1', 'rv_s60b_teach2', 'rv_s60b_read', 'rv_s60b_hear2', 'rv_s60b_say', 'rv_s60b_ink2', 'rv_s60b_post', 'rv_s60b_pig'],
    serve: [], lies: ['rv_s60b_hear1', 'rv_s60b_hear2', 'rv_s60b_pig'], tap: ['rv_s60b_signs', 'rv_s60b_hear1', 'rv_s60b_read', 'rv_s60b_hear2', 'rv_s60b_say', 'rv_s60b_post', 'rv_s60b_pig'], wrong: 18,
  },
  {
    n: 'the third chapter of Stage 60', first: 'rv_s60c_intro', last: 'rv_s60c_end', words: C,
    steps: ['rv_s60c_teach1', 'rv_s60c_signs', 'rv_s60c_hear1', 'rv_s60c_ink1', 'rv_s60c_teach2', 'rv_s60c_read', 'rv_s60c_hear2', 'rv_s60c_say', 'rv_s60c_ink2', 'rv_s60c_flat', 'rv_s60c_pig', 'rv_s60c_film'],
    serve: [], lies: ['rv_s60c_hear1', 'rv_s60c_hear2', 'rv_s60c_flat', 'rv_s60c_pig'], tap: ['rv_s60c_signs', 'rv_s60c_hear1', 'rv_s60c_read', 'rv_s60c_hear2', 'rv_s60c_say', 'rv_s60c_flat', 'rv_s60c_pig'], wrong: 18,
  },
];
CHAPTERS.forEach(checkChapter);

/** Stage 59 is not linked yet: the first chapter opens by itself until it is. */
const CHAPTER_IDS = [
  ['rv_s60a_intro', 'rv_s60a_intro', 'rv_s60a_end', ['hsk4_0486', 'hsk4_0623', 'hsk4_0157', 'hsk4_0158', 'hsk4_0137', 'hsk4_0541', 'hsk4_0545']],
  ['rv_s60a_end', 'rv_s60b_intro', 'rv_s60b_end', ['hsk4_0088', 'hsk4_0089', 'hsk4_0432', 'hsk4_0856', 'hsk4_0435', 'hsk4_0436', 'hsk4_0493']],
  ['rv_s60b_end', 'rv_s60c_intro', 'rv_s60c_end', ['hsk4_0097', 'hsk4_0984', 'hsk4_0189', 'hsk4_0194', 'hsk4_0323', 'hsk4_0492']],
] as const;

for (const [prev, start, end, ids] of CHAPTER_IDS) test(`${prev} leads on to ${start} -> ${end}, every word gets reading, listening and writing turns${end === 'rv_s60c_end' ? ', and it replays' : ''}`, async ({ page }) => {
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
  if (end === 'rv_s60c_end') {
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('rv_s60a_intro');
  }
  expect(p.errors).toEqual([]);
});

for (const [step, who] of [['rv_s60a_end', ['innkeeper', 'an']], ['rv_s60b_end', ['innkeeper', 'an']], ['rv_s60c_end', ['innkeeper', 'an']]] as const) test(`after a reload at ${step}, the checkpoint is still there`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (let i = 0; i < 2; i++) {
    await p.wait(50); const s = await p.state(), place = s.place as unknown as Record<string, unknown>;
    expect(s.quest).toBe(step); for (const k of who) expect(place[k], k).not.toBeNull();
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  }
  expect(p.errors).toEqual([]);
});

/** The steps for the ear with a story of their own: which board has the day and the room or the meeting, and whose each piece of furniture is. */
const ROUTES: [string, string, [string, string][], string][] = [
  // 订 books a room, 定 settles a day. In the third chapter the lease says whose each thing is.
  ['rv_s60a_ink2', 'rv_s60a_days', [['她在网上订了八号的房间', 'room'], ['我们定好三号在大厅见面', 'date'], ['我订了三号的房间', 'bed'], ['那就定八号吧，在旅馆门口见面', 'talk']], 'date'],
  ['rv_s60c_ink2', 'rv_s60c_flat', [['床是房东的，不能带走', 'mybed'], ['沙发是租房子的人买的，别动', 'couch'], ['冰箱坏了，真麻烦，请房东来修吧', 'fridge'], ['家具都有人要，只有桌子没人要', 'desk']], 'couch'],
];
for (const [from, step, calls, off] of ROUTES) test(`${step}: what is heard names one place of four, and a wrong one changes nothing`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: from }); await p.until(step);
  for (const [n, [zh, id]] of calls.entries()) {
    await p.wait(60); expect((await spoken(page)).at(-1)).toContain(zh); expect((await p.state()).targets.find(t => t.right)!.id).toBe(id);
    if (!n) { await pick(p, off); await p.wait(20); expect((await page.locator('#msg').innerText()).length).toBeGreaterThan(30); expect((await p.state()).miss).toBe(1); await p.wait(200); expect((await p.state()).targets.find(t => t.right)!.id).toBe(id); }
    await pick(p, id); await p.wait(220);
  }
  expect((await p.state()).solved).toBe(true); expect(p.errors).toEqual([]);
});

/** Steps that finish a sentence about a scene: what is right, what else is right, and what is not. A wrong one changes nothing, and says why. */
const CHOSEN: [string, [string, string[], string[]][]][] = [
  // The empty room is handed over: 空 once as kòng and once as kōng.
  ['rv_s60b_post', [['空', [], ['满', '窗户']], ['空', [], ['满', '客厅']], ['钥匙', [], ['牌子', '窗']], ['满', [], ['空', '定']]]],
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
const READ: [string, string[]][] = [['rv_s60a_read', ['lobby', 'plate', 'brand']], ['rv_s60b_read', ['crowd', 'tea', 'bottle']], ['rv_s60c_read', ['sorry', 'due', 'newset']]];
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
    ['rv_s60a_say', [['我', '小猫'], ['在网上', '在床上'], ['订了房间', '画了房间']], ['我', '在网上', '订了房间']],
    ['rv_s60a_say', [['请问', '听说'], ['可以', '不用'], ['入住吗', '游泳吗']], ['请问', '可以', '入住吗']],
    ['rv_s60a_say', [['我们', '他们'], ['定好', '忘了'], ['九点见面', '九点睡觉']], ['我们', '定好', '九点见面']],
  ],
  [
    ['rv_s60b_say', [['你有空', '你没空'], ['看看', '打扫'], ['这间空房吗', '这个瓶子吗']], ['你有空', '看看', '这间空房吗']],
    ['rv_s60b_say', [['请把', '别把'], ['窗户', '冰箱'], ['打开', '搬走']], ['请把', '窗户', '打开']],
    ['rv_s60b_say', [['钥匙', '大象'], ['在', '不在'], ['客厅里', '杯子里']], ['钥匙', '在', '客厅里']],
  ],
  [
    ['rv_s60c_say', [['这套房子', '这只小猫'], ['出租', '睡觉'], ['吗', '了']], ['这套房子', '出租', '吗']],
    ['rv_s60c_say', [['我们', '月亮'], ['该交', '不用交'], ['房租了', '作业了']], ['我们', '该交', '房租了']],
    ['rv_s60c_say', [['麻烦你', '别帮他'], ['搬一下', '吃一点儿'], ['家具', '苹果']], ['麻烦你', '搬一下', '家具']],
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
  ['rv_s60a_signs', 'rv_s60a_hear1', [['我已经在网上订了火车票', 'ticket'], ['这家旅馆离火车站很近', 'station'], ['我们定好明天上午九点在门口见面', 'meet'], ['请问下午两点可以办理入住吗', 'checkin']]],
  ['rv_s60a_read', 'rv_s60a_hear2', [['这辆车的车牌很容易记', 'plate'], ['你喜欢哪个牌子的衣服', 'brand'], ['我们九点在酒店大厅见面吧', 'lobby']]],
  ['rv_s60b_signs', 'rv_s60b_hear1', [['外面的风很大，快把窗户关上', 'wind'], ['我把家里的钥匙忘在公司了', 'office'], ['她喜欢坐在窗边看书', 'sill'], ['爸爸正在客厅里看电视', 'telly']]],
  ['rv_s60b_read', 'rv_s60b_hear2', [['桌子上放着一个空瓶子', 'bottle'], ['你明天下午有空一起喝茶吗', 'tea'], ['周末的地铁上总是站满了人', 'crowd']]],
  ['rv_s60c_signs', 'rv_s60c_hear1', [['学校附近有房子出租', 'flat'], ['我的房东人很好，经常帮我修东西', 'fixer'], ['我在学校附近租了一套房子', 'moved']]],
  ['rv_s60c_read', 'rv_s60c_hear2', [['我们昨天买了几件新家具', 'newset'], ['不好意思，又来麻烦你了', 'sorry'], ['这个月该交房租了', 'due']]],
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

for (const [from, step] of [['rv_s60a_signs', 'rv_s60a_hear1'], ['rv_s60a_read', 'rv_s60a_hear2'], ['rv_s60a_ink2', 'rv_s60a_days'], ['rv_s60a_ink2', 'rv_s60a_pig'], ['rv_s60b_signs', 'rv_s60b_hear1'], ['rv_s60b_read', 'rv_s60b_hear2'], ['rv_s60b_ink2', 'rv_s60b_pig'], ['rv_s60c_signs', 'rv_s60c_hear1'], ['rv_s60c_read', 'rv_s60c_hear2'], ['rv_s60c_ink2', 'rv_s60c_flat'], ['rv_s60c_ink2', 'rv_s60c_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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

/** 空 is two entries: kòng, a free moment, and kōng, empty. Each is asked, said and saved on its own, whichever comes first. */
const TWINS = [{ id: 'hsk4_0435', other: 'hsk4_0436' }, { id: 'hsk4_0436', other: 'hsk4_0435' }];
for (const { id, other } of TWINS) test(`the gate asks for 空 as ${id}, and leaves ${other} as it was`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'rv_s60a_intro' });
  await page.evaluate(({ k, id, other, rest }) => {
    const v = JSON.parse(localStorage.getItem(k)!), day = v.day, rec = (due: number): object => ({ met: true, heard: 1, read: 1, used: 1, remembered: 0, kinds: [], streak: 0, misses: 0, missed_in: null, escaped: false, last: day - 1, due, step: 0 });
    v.words = { ...Object.fromEntries(rest.map(x => [x, rec(day)])), [id]: rec(day), [other]: rec(day + 5) }; v.day = day - 1; localStorage.setItem(k, JSON.stringify(v));
  }, { k: `${KEY}-picnic`, id, other, rest: [...A, ...C].slice(0, 9).map(w => IDS[w]) }); // the gate asks ten words, so the other 空, which is not due, must wait
  await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  expect((await p.state()).quest).toBe('gate');
  const before = (await kept(page, 'picnic')).words[other];
  await p.until('gateEnd');
  const s = await kept(page, 'picnic');
  expect(s.words[id].last).toBe(s.day); expect(s.words[other]).toEqual(before); expect(p.errors).toEqual([]);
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
  ['rv_s60a_intro', ['innkeeper', 'an']], ['rv_s60a_end', ['innkeeper', 'an']],
  ['rv_s60b_intro', ['innkeeper', 'an']], ['rv_s60b_end', ['innkeeper', 'an']],
  ['rv_s60c_intro', ['innkeeper', 'an']], ['rv_s60c_film', ['innkeeper', 'an']], ['rv_s60c_end', ['innkeeper', 'an']],
]);
