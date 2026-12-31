// Stage 88, The red announcement (design/stage-88-plan.md), played in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(240_000);
const A = ['火', '着火', '烟', '吸', '危险', '禁止', '允许'], B = ['警察', '停止', '及时', '冷静', '敢', '勇敢', '敲'], C = ['千万', '提醒', '否则', '不得不', '不便', '保证'];
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 88', first: 'rv_s88a_intro', last: 'rv_s88a_end', words: A,
    steps: ['rv_s88a_teach1', 'rv_s88a_signs', 'rv_s88a_hear1', 'rv_s88a_ink1', 'rv_s88a_teach2', 'rv_s88a_read', 'rv_s88a_hear2', 'rv_s88a_say', 'rv_s88a_ink2', 'rv_s88a_drill', 'rv_s88a_pig'],
    serve: [], lies: ['rv_s88a_hear1', 'rv_s88a_hear2', 'rv_s88a_drill', 'rv_s88a_pig'], tap: ['rv_s88a_signs', 'rv_s88a_hear1', 'rv_s88a_read', 'rv_s88a_hear2', 'rv_s88a_say', 'rv_s88a_drill', 'rv_s88a_pig'], wrong: 18,
  },
  {
    n: 'the second chapter of Stage 88', first: 'rv_s88b_intro', last: 'rv_s88b_end', words: B,
    steps: ['rv_s88b_teach1', 'rv_s88b_signs', 'rv_s88b_hear1', 'rv_s88b_ink1', 'rv_s88b_teach2', 'rv_s88b_read', 'rv_s88b_hear2', 'rv_s88b_say', 'rv_s88b_ink2', 'rv_s88b_log', 'rv_s88b_route', 'rv_s88b_path', 'rv_s88b_pig'],
    serve: [], lies: ['rv_s88b_hear1', 'rv_s88b_hear2', 'rv_s88b_route', 'rv_s88b_pig'], tap: ['rv_s88b_signs', 'rv_s88b_hear1', 'rv_s88b_read', 'rv_s88b_hear2', 'rv_s88b_say', 'rv_s88b_log', 'rv_s88b_route', 'rv_s88b_path', 'rv_s88b_pig'], wrong: 18,
  },
  {
    n: 'the third chapter of Stage 88', first: 'rv_s88c_intro', last: 'rv_s88c_end', words: C,
    steps: ['rv_s88c_teach1', 'rv_s88c_signs', 'rv_s88c_hear1', 'rv_s88c_ink1', 'rv_s88c_teach2', 'rv_s88c_read', 'rv_s88c_hear2', 'rv_s88c_say', 'rv_s88c_ink2', 'rv_s88c_board', 'rv_s88c_holes', 'rv_s88c_pair', 'rv_s88c_pig', 'rv_s88c_film'],
    serve: [], lies: ['rv_s88c_hear1', 'rv_s88c_hear2', 'rv_s88c_board', 'rv_s88c_pig'], tap: ['rv_s88c_signs', 'rv_s88c_hear1', 'rv_s88c_read', 'rv_s88c_hear2', 'rv_s88c_say', 'rv_s88c_board', 'rv_s88c_holes', 'rv_s88c_pair', 'rv_s88c_pig'], wrong: 18,
  },
];
CHAPTERS.forEach(checkChapter);

/** Stage 87 is not linked yet: the first chapter opens by itself until it is. */
const CHAPTER_IDS = [
  ['rv_s88a_intro', 'rv_s88a_intro', 'rv_s88a_end', ['hsk4_0309', 'hsk4_0921', 'hsk4_0841', 'hsk4_0785', 'hsk4_0771', 'hsk4_0399', 'hsk4_0907']],
  ['rv_s88a_end', 'rv_s88b_intro', 'rv_s88b_end', ['hsk4_0382', 'hsk4_0745', 'hsk4_0401', 'hsk4_0458', 'hsk4_0220', 'hsk4_0874', 'hsk4_0572']],
  ['rv_s88b_end', 'rv_s88c_intro', 'rv_s88c_end', ['hsk4_0568', 'hsk4_0730', 'hsk4_0205', 'hsk4_0047', 'hsk4_0046', 'hsk4_0019']],
] as const;

for (const [prev, start, end, ids] of CHAPTER_IDS) test(`${prev} leads on to ${start} -> ${end}, every word gets reading, listening and writing turns${end === 'rv_s88c_end' ? ', and it replays' : ''}`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: prev });
  await p.until(start, 3); await p.until(end, 130);
  const s = await kept(page, 'picnic');
  expect(s.at).toMatchObject({ picnic: end });
  for (const id of ids) {
    const r = s.words[id] as { met: boolean; due: number; escaped: boolean; read: number; heard: number; used: number };
    expect(r, id).toMatchObject({ met: true, due: s.day + 1, escaped: false });
    expect(r.read, `${id} read`).toBeGreaterThanOrEqual(1);
    expect(r.heard, `${id} heard`).toBeGreaterThanOrEqual(1);
    expect(r.used, `${id} used`).toBeGreaterThanOrEqual(1);
  }
  if (end === 'rv_s88c_end') {
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('rv_s88a_intro');
  }
  expect(p.errors).toEqual([]);
});

for (const [step, who] of [['rv_s88a_end', ['officer']], ['rv_s88b_end', ['officer']], ['rv_s88c_end', ['officer']]] as const) test(`after a reload at ${step}, the checkpoint is still there`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (let i = 0; i < 2; i++) {
    await p.wait(50); const s = await p.state(), place = s.place as unknown as Record<string, unknown>;
    expect(s.quest).toBe(step); for (const k of who) expect(place[k], k).not.toBeNull();
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  }
  expect(p.errors).toEqual([]);
});

/** Each line names one of four: which sign, which place on the table (never the one with smoke), and which part of the notice. */
const ROUTES: [string, string, [string, string][], string][] = [
  ['rv_s88a_ink2', 'rv_s88a_drill', [['商店里禁止吸烟', 'smoke'], ['河水很深，非常危险', 'deep'], ['那个房子着火了', 'fire'], ['这里允许拍照', 'photo']], 'photo'],
  ['rv_s88b_log', 'rv_s88b_route', [['走到学校门口', 'school'], ['先别过线', 'line'], ['地方换了', 'bridge']], 'smoke'],
  ['rv_s88c_ink2', 'rv_s88c_board', [['我们不得不先关灯', 'dark'], ['晚上走路不便', 'slow'], ['千万别进去', 'shut'], ['我保证通知大家', 'news']], 'shut'],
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

/** A step that asks for no word: only one board is true, a wrong one says why, and nothing is counted. */
const TRUE: [string, string, string, string[], string, string][] = [
  ['rv_s88b_log', 'rv_s88b_path', 'right', ['left', 'stay', 'right'], '大家都及时离开了', 'rv_s88b_pig'],
  ['rv_s88c_holes', 'rv_s88c_pair', 'right', ['same', 'right', 'mix'], '两张通知分开了', 'rv_s88c_pig'],
];
for (const [from, step, right, ids, heard, next] of TRUE) test(`${step}: only the true one is right, and it counts for no word`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: from }); await p.until(step); await p.wait(40);
  const s = await p.state(), before = await kept(page, 'picnic');
  expect(s.kind).toBeFalsy(); expect(s.targets.map(t => [t.id, t.right])).toEqual(ids.map(id => [id, id === right]));
  for (const id of ids.filter(i => i !== right)) { await pick(p, id); await p.wait(20); expect((await p.state()).solved).toBe(false); expect((await page.locator('#msg').innerText()).length).toBeGreaterThan(30); await p.wait(240); }
  await pick(p, right); await p.wait(40);
  expect((await p.state()).solved).toBe(true); expect((await spoken(page)).at(-1)).toContain(heard);
  const after = await kept(page, 'picnic'); expect(after.words).toEqual(before.words); expect(after.skills).toEqual(before.skills);
  await p.until(next); expect(p.errors).toEqual([]);
});

/** In the second rehearsal too, the smoke is never a right answer, and the lanterns stay off to the end. */
test('no step of the route ever rewards going to the smoke', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'rv_s88b_log' }); await p.until('rv_s88b_route');
  for (const id of ['school', 'line', 'bridge']) {
    await p.wait(60); expect((await p.state()).targets.find(t => t.id === 'smoke')!.right).toBe(false);
    await pick(p, 'smoke'); await p.wait(20); expect(await page.locator('#msg').innerText()).toContain('khói'); await p.wait(200);
    expect((await p.state()).solved).toBe(false); await pick(p, id); await p.wait(220);
  }
  expect((await p.state()).solved).toBe(true); expect(p.errors).toEqual([]);
});

/** Steps that finish a sentence about a scene: the officer's log, and the words that the notice lost. */
const CHOSEN: [string, [string, string[], string[]][]][] = [
  ['rv_s88b_log', [['停止', [], ['冷静', '警察']], ['及时', [], ['警察', '停止']], ['敲', [], ['敢', '及时']]]],
  ['rv_s88c_holes', [['千万', [], ['不便', '保证']], ['否则', [], ['提醒', '保证']], ['不得不', [], ['不便', '千万']], ['不便', [], ['否则', '提醒']]]],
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
const READ: [string, string[]][] = [['rv_s88a_read', ['swim', 'allow', 'metro']], ['rv_s88b_read', ['knock', 'brave', 'night']], ['rv_s88c_read', ['late', 'foot', 'promise']]];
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
    ['rv_s88a_say', [['请离开', '请买'], ['着火的', '便宜的'], ['房子', '帽子']], ['请离开', '着火的', '房子']],
    ['rv_s88a_say', [['这里', '月亮上'], ['禁止', '喜欢'], ['吸烟', '唱歌']], ['这里', '禁止', '吸烟']],
    ['rv_s88a_say', [['不允许', '很喜欢'], ['孩子', '小老虎'], ['玩火', '玩球']], ['不允许', '孩子', '玩火']],
  ],
  [
    ['rv_s88b_say', [['请大家', '请小狗'], ['停止', '开始'], ['表演', '洗澡']], ['请大家', '停止', '表演']],
    ['rv_s88b_say', [['听到了', '睡着了'], ['就敲一下', '就吃一下'], ['桌子', '西瓜']], ['听到了', '就敲一下', '桌子']],
    ['rv_s88b_say', [['我们', '老虎'], ['都要', '都不要'], ['冷静', '跳舞']], ['我们', '都要', '冷静']],
  ],
  [
    ['rv_s88c_say', [['千万', '有时候'], ['别', '快'], ['进去', '睡觉']], ['千万', '别', '进去']],
    ['rv_s88c_say', [['请你', '请猫'], ['提醒', '洗洗'], ['大家', '香蕉']], ['请你', '提醒', '大家']],
    ['rv_s88c_say', [['我保证', '我听说'], ['马上', '明年'], ['通知你', '吃掉你']], ['我保证', '马上', '通知你']],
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

/** Listening match tests: what is heard corresponds to the exact matching picture out of four. */
const MEANT: [string, string, [string, string][]][] = [
  ['rv_s88a_signs', 'rv_s88a_hear1', [['厨房突然着火了', 'burn'], ['新鲜空气', 'breathe'], ['火不要开得太大', 'stove'], ['公共场所禁止抽烟', 'smoke']]],
  ['rv_s88a_read', 'rv_s88a_hear2', [['地铁站里禁止吸烟', 'metro'], ['河边游泳很危险', 'swim'], ['这里不允许抽烟', 'allow']]],
  ['rv_s88b_signs', 'rv_s88b_hear1', [['比赛因为大雨停止了', 'match'], ['我们先要冷静下来', 'cool'], ['他及时发现了这个问题', 'intime'], ['我们去问问警察吧', 'wallet']]],
  ['rv_s88b_read', 'rv_s88b_hear2', [['她不敢一个人在晚上出门', 'night'], ['好像有人在敲门', 'knock'], ['我们要勇敢面对', 'brave']]],
  ['rv_s88c_signs', 'rv_s88c_hear1', [['千万别迟到', 'exam'], ['谢谢你提醒我', 'remind'], ['否则要迟到了', 'hurry']]],
  ['rv_s88c_read', 'rv_s88c_hear2', [['走路不便', 'foot'], ['我保证明天一定准时到', 'promise'], ['我不得不回家了', 'late']]],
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

for (const [from, step] of [['rv_s88a_signs', 'rv_s88a_hear1'], ['rv_s88a_read', 'rv_s88a_hear2'], ['rv_s88a_ink2', 'rv_s88a_drill'], ['rv_s88a_ink2', 'rv_s88a_pig'], ['rv_s88b_signs', 'rv_s88b_hear1'], ['rv_s88b_read', 'rv_s88b_hear2'], ['rv_s88b_log', 'rv_s88b_route'], ['rv_s88b_path', 'rv_s88b_pig'], ['rv_s88c_signs', 'rv_s88c_hear1'], ['rv_s88c_read', 'rv_s88c_hear2'], ['rv_s88c_ink2', 'rv_s88c_board'], ['rv_s88c_pair', 'rv_s88c_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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
  await p.until(last, 130);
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
  ['rv_s88a_intro', ['officer']], ['rv_s88a_end', ['officer']],
  ['rv_s88b_intro', ['officer']], ['rv_s88b_end', ['officer']],
  ['rv_s88c_intro', ['officer']], ['rv_s88c_film', ['officer']], ['rv_s88c_end', ['officer']],
]);
