// Stage 62, The waterfall on a stamp (design/stage-62-plan.md), played in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(240_000);
const A = ['导游', '参观', '旅行', '度假', '游玩', '假日', '节假日'], B = ['景点', '景区', '风景', '景色', '美景', '美', '美丽'], C = ['拍', '图', '图片', '著名', '印象', '难忘'];
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 62', first: 'rv_s62a_intro', last: 'rv_s62a_end', words: A,
    steps: ['rv_s62a_teach1', 'rv_s62a_signs', 'rv_s62a_hear1', 'rv_s62a_ink1', 'rv_s62a_teach2', 'rv_s62a_read', 'rv_s62a_hear2', 'rv_s62a_say', 'rv_s62a_ink2', 'rv_s62a_route', 'rv_s62a_pig'],
    serve: [], lies: ['rv_s62a_hear1', 'rv_s62a_hear2', 'rv_s62a_route', 'rv_s62a_pig'], tap: ['rv_s62a_signs', 'rv_s62a_hear1', 'rv_s62a_read', 'rv_s62a_hear2', 'rv_s62a_say', 'rv_s62a_route', 'rv_s62a_pig'], wrong: 18,
  },
  {
    n: 'the second chapter of Stage 62', first: 'rv_s62b_intro', last: 'rv_s62b_end', words: B,
    steps: ['rv_s62b_teach1', 'rv_s62b_signs', 'rv_s62b_hear1', 'rv_s62b_ink1', 'rv_s62b_teach2', 'rv_s62b_read', 'rv_s62b_hear2', 'rv_s62b_say', 'rv_s62b_ink2', 'rv_s62b_card', 'rv_s62b_pig'],
    serve: [], lies: ['rv_s62b_hear1', 'rv_s62b_hear2', 'rv_s62b_pig'], tap: ['rv_s62b_signs', 'rv_s62b_hear1', 'rv_s62b_read', 'rv_s62b_hear2', 'rv_s62b_say', 'rv_s62b_card', 'rv_s62b_pig'], wrong: 18,
  },
  {
    n: 'the third chapter of Stage 62', first: 'rv_s62c_intro', last: 'rv_s62c_end', words: C,
    steps: ['rv_s62c_teach1', 'rv_s62c_signs', 'rv_s62c_hear1', 'rv_s62c_ink1', 'rv_s62c_teach2', 'rv_s62c_read', 'rv_s62c_hear2', 'rv_s62c_say', 'rv_s62c_ink2', 'rv_s62c_frame', 'rv_s62c_pig', 'rv_s62c_film'],
    serve: [], lies: ['rv_s62c_hear1', 'rv_s62c_hear2', 'rv_s62c_frame', 'rv_s62c_pig'], tap: ['rv_s62c_signs', 'rv_s62c_hear1', 'rv_s62c_read', 'rv_s62c_hear2', 'rv_s62c_say', 'rv_s62c_frame', 'rv_s62c_pig'], wrong: 18,
  },
];
CHAPTERS.forEach(checkChapter);

/** Stage 61 is not linked yet: the first chapter opens by itself until it is. */
const CHAPTER_IDS = [
  ['rv_s62a_intro', 'rv_s62a_intro', 'rv_s62a_end', ['hsk4_0134', 'hsk4_0062', 'hsk4_0491', 'hsk4_0175', 'hsk4_0886', 'hsk4_0357', 'hsk4_0371']],
  ['rv_s62a_end', 'rv_s62b_intro', 'rv_s62b_end', ['hsk4_0383', 'hsk4_0387', 'hsk4_0202', 'hsk4_0389', 'hsk4_0500', 'hsk4_0498', 'hsk4_0501']],
  ['rv_s62b_end', 'rv_s62c_intro', 'rv_s62c_end', ['hsk4_0542', 'hsk4_0749', 'hsk4_0755', 'hsk4_0970', 'hsk4_0870', 'hsk4_0524']],
] as const;

for (const [prev, start, end, ids] of CHAPTER_IDS) test(`${prev} leads on to ${start} -> ${end}, every word gets reading, listening and writing turns${end === 'rv_s62c_end' ? ', and it replays' : ''}`, async ({ page }) => {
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
  if (end === 'rv_s62c_end') {
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('rv_s62a_intro');
  }
  expect(p.errors).toEqual([]);
});

for (const [step, who] of [['rv_s62a_end', ['guide', 'eater']], ['rv_s62b_end', ['guide', 'eater']], ['rv_s62c_end', ['guide', 'eater']]] as const) test(`after a reload at ${step}, the checkpoint is still there`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (let i = 0; i < 2; i++) {
    await p.wait(50); const s = await p.state(), place = s.place as unknown as Record<string, unknown>;
    expect(s.quest).toBe(step); for (const k of who) expect(place[k], k).not.toBeNull();
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  }
  expect(p.errors).toEqual([]);
});

/** The steps for the ear with a story of their own: which holiday trip is announced, and which picture of the waterfall is described. */
const ROUTES: [string, string, [string, string][], string][] = [
  // The sea or the hills, the whole summer or a weekend. Then the four pictures: the sun left or right, a boat or a bird, so the camera starts from another side each time.
  ['rv_s62a_ink2', 'rv_s62a_route', [['暑假我们去海边度假，要带帽子', 'seasummer'], ['周末导游带我们去山里游玩', 'hillweek'], ['这个周末去海边参观一条大船', 'seaweek'], ['暑假去山里旅行，住一个月', 'hillsummer']], 'hillsummer'],
  ['rv_s62c_ink2', 'rv_s62c_frame', [['太阳在左边，水上有船，快拍吧', 'leftboat'], ['请看这张图，有只鸟，太阳在右边', 'rightbird'], ['那只鸟真难忘，太阳在它的左边', 'leftbird'], ['我对那条船印象很深，太阳在右边', 'rightboat']], 'rightbird'],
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
  // The tour card with its gaps.
  ['rv_s62b_card', [['景点', [], ['导游', '假日']], ['景区', [], ['参观', '箱子']], ['风景', [], ['节假日', '袋子']], ['美丽', [], ['破', '游玩']]]],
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
const READ: [string, string[]][] = [['rv_s62a_read', ['lake', 'parkday', 'queue']], ['rv_s62b_read', ['summit', 'lights', 'bluesea']], ['rv_s62c_read', ['palace', 'firstmeet', 'album']]];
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
    ['rv_s62a_say', [['我们', '小狗'], ['想去', '不想去'], ['海边度假', '月亮上睡觉']], ['我们', '想去', '海边度假']],
    ['rv_s62a_say', [['导游', '月亮'], ['请', '别'], ['等我一下', '画我一下']], ['导游', '请', '等我一下']],
    ['rv_s62a_say', [['假日', '晚上'], ['游客', '大熊猫'], ['多吗', '甜吗']], ['假日', '游客', '多吗']],
  ],
  [
    ['rv_s62b_say', [['这个景点', '这个包子'], ['离这儿', '离月亮'], ['远吗', '贵吗']], ['这个景点', '离这儿', '远吗']],
    ['rv_s62b_say', [['这里的', '水里的'], ['风景', '裤子'], ['真美', '真贵']], ['这里的', '风景', '真美']],
    ['rv_s62b_say', [['美景', '早饭'], ['在', '不在'], ['大门后面', '箱子里']], ['美景', '在', '大门后面']],
  ],
  [
    ['rv_s62c_say', [['请', '别'], ['帮我们', '帮老虎'], ['拍张照片', '洗个澡']], ['请', '帮我们', '拍张照片']],
    ['rv_s62c_say', [['你', '小猫'], ['对什么', '对哪条鱼'], ['印象最深', '最生气']], ['你', '对什么', '印象最深']],
    ['rv_s62c_say', [['这次', '昨天的'], ['旅行', '作业'], ['真难忘', '真好吃']], ['这次', '旅行', '真难忘']],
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
  ['rv_s62a_signs', 'rv_s62a_hear1', [['今年夏天我们打算去海边度假', 'seaside'], ['这位导游给我们介绍了很多历史故事', 'stories'], ['我们计划暑假去云南旅行', 'yunnan'], ['周末我们去参观博物馆了', 'museum']]],
  ['rv_s62a_read', 'rv_s62a_hear2', [['假日里公园的游客非常多', 'parkday'], ['节假日期间的火车票很难买', 'queue'], ['周末我们全家人想去湖边游玩', 'lake']]],
  ['rv_s62b_signs', 'rv_s62b_hear1', [['周末这个景区里人特别多', 'crowded'], ['秋天的山里景色美极了', 'autumn'], ['北京有很多著名的旅游景点', 'sights'], ['河边都是花，这里的风景特别漂亮', 'river']]],
  ['rv_s62b_read', 'rv_s62b_hear2', [['夜晚的城市灯光非常美', 'lights'], ['我们站在山顶欣赏着眼前的美景', 'summit'], ['大海真蓝，这里的风景非常美丽', 'bluesea']]],
  ['rv_s62c_signs', 'rv_s62c_hear1', [['请看这张图再回答问题', 'quiz'], ['你能把这些图片发给我吗', 'sendpics'], ['我们可以一起拍张照片吗', 'snap']]],
  ['rv_s62c_read', 'rv_s62c_hear2', [['第一次见面时，他给我留下了很好的印象', 'firstmeet'], ['这是一次难忘的旅行', 'album'], ['故宫是中国著名的景点', 'palace']]],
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

for (const [from, step] of [['rv_s62a_signs', 'rv_s62a_hear1'], ['rv_s62a_read', 'rv_s62a_hear2'], ['rv_s62a_ink2', 'rv_s62a_route'], ['rv_s62a_ink2', 'rv_s62a_pig'], ['rv_s62b_signs', 'rv_s62b_hear1'], ['rv_s62b_read', 'rv_s62b_hear2'], ['rv_s62b_ink2', 'rv_s62b_pig'], ['rv_s62c_signs', 'rv_s62c_hear1'], ['rv_s62c_read', 'rv_s62c_hear2'], ['rv_s62c_ink2', 'rv_s62c_frame'], ['rv_s62c_ink2', 'rv_s62c_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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
  ['rv_s62a_intro', ['guide', 'eater']], ['rv_s62a_end', ['guide', 'eater']],
  ['rv_s62b_intro', ['guide', 'eater']], ['rv_s62b_end', ['guide', 'eater']],
  ['rv_s62c_intro', ['guide', 'eater']], ['rv_s62c_film', ['guide', 'eater']], ['rv_s62c_end', ['guide', 'eater']],
]);
