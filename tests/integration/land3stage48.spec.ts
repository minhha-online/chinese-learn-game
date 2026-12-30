// Stage 48, The guest nobody announced (design/stage-48-plan.md), played in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(240_000);
const A = ['新年', '过节', '节日', '晚会', '礼物', '开心', '游戏'], B = ['机会', '名人', '有名', '游客', '外地', '国家', '世界'], C = ['留学', '留学生', '感兴趣', '兴趣', '特别', '一边'];
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 48', first: 'l3s48a_intro', last: 'l3s48a_end', words: A,
    steps: ['l3s48a_teach1', 'l3s48a_read', 'l3s48a_hear1', 'l3s48a_ink1', 'l3s48a_teach2', 'l3s48a_signs', 'l3s48a_hear2', 'l3s48a_say', 'l3s48a_ink2', 'l3s48a_gifts', 'l3s48a_pig'],
    serve: [], lies: ['l3s48a_hear1', 'l3s48a_hear2', 'l3s48a_gifts', 'l3s48a_pig'], tap: ['l3s48a_read', 'l3s48a_hear1', 'l3s48a_signs', 'l3s48a_hear2', 'l3s48a_say', 'l3s48a_gifts', 'l3s48a_pig'], wrong: 18,
  },
  {
    n: 'the second chapter of Stage 48', first: 'l3s48b_intro', last: 'l3s48b_end', words: B,
    steps: ['l3s48b_teach1', 'l3s48b_read', 'l3s48b_hear1', 'l3s48b_ink1', 'l3s48b_teach2', 'l3s48b_signs', 'l3s48b_hear2', 'l3s48b_say', 'l3s48b_ink2', 'l3s48b_board', 'l3s48b_pig'],
    serve: [], lies: ['l3s48b_hear1', 'l3s48b_hear2', 'l3s48b_board', 'l3s48b_pig'], tap: ['l3s48b_read', 'l3s48b_hear1', 'l3s48b_signs', 'l3s48b_hear2', 'l3s48b_say', 'l3s48b_board', 'l3s48b_pig'], wrong: 18,
  },
  {
    n: 'the third chapter of Stage 48', first: 'l3s48c_intro', last: 'l3s48c_end', words: C,
    steps: ['l3s48c_teach1', 'l3s48c_read', 'l3s48c_hear1', 'l3s48c_ink1', 'l3s48c_teach2', 'l3s48c_signs', 'l3s48c_hear2', 'l3s48c_say', 'l3s48c_ink2', 'l3s48c_puppet', 'l3s48c_pig', 'l3s48c_film'],
    serve: [], lies: ['l3s48c_hear1', 'l3s48c_hear2', 'l3s48c_puppet', 'l3s48c_pig'], tap: ['l3s48c_read', 'l3s48c_hear1', 'l3s48c_signs', 'l3s48c_hear2', 'l3s48c_say', 'l3s48c_puppet', 'l3s48c_pig'], wrong: 18,
  },
];
CHAPTERS.forEach(checkChapter);

/** Stage 47 is not there yet: the first chapter opens by itself until it is linked. */
const CHAPTER_IDS = [
  ['l3s48a_intro', 'l3s48a_intro', 'l3s48a_end', ['hsk3_0403', 'hsk3_0158', 'hsk3_0209', 'hsk3_0372', 'hsk3_0258', 'hsk3_0227', 'hsk3_0445']],
  ['l3s48a_end', 'l3s48b_intro', 'l3s48b_end', ['hsk3_0212', 'hsk3_0271', 'hsk3_0444', 'hsk3_0443', 'hsk3_0363', 'hsk3_0157', 'hsk3_0333']],
  ['l3s48b_end', 'l3s48c_intro', 'l3s48c_end', ['hsk3_0256', 'hsk3_0257', 'hsk3_0137', 'hsk3_0401', 'hsk3_0349', 'hsk3_0421']],
] as const;

for (const [prev, start, end, ids] of CHAPTER_IDS) test(`${prev} leads on to ${start} -> ${end}, every word gets reading, listening and writing turns${end === 'l3s48c_end' ? ', and it replays' : ''}`, async ({ page }) => {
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
  if (end === 'l3s48c_end') {
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('l3s48a_intro');
  }
  expect(p.errors).toEqual([]);
});

for (const [step, who] of [['l3s48a_end', ['visitor', 'an', 'pigsy']], ['l3s48b_end', ['visitor', 'an', 'pigsy']], ['l3s48c_end', ['visitor', 'an', 'pigsy']]] as const) test(`after a reload at ${step}, the checkpoint is still there`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (let i = 0; i < 2; i++) {
    await p.wait(50); const s = await p.state(), place = s.place as unknown as Record<string, unknown>;
    expect(s.quest).toBe(step); for (const k of who) expect(place[k], k).not.toBeNull();
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  }
  expect(p.errors).toEqual([]);
});

test('the gift tables: a wrong table says its own sign, and the gift opens into a paper chain', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'l3s48a_ink2' }); await p.until('l3s48a_gifts'); let miss = 0;
  // The tables stand in another order for every gift.
  for (const [zh, table, signs] of [['新年的礼物', 'four', ['生日', '晚会', '游戏']], ['晚会的礼物', 'one', ['新年', '生日', '游戏']], ['游戏的礼物', 'two', ['新年', '晚会', '生日']]] as const) {
    const rest = ['one', 'two', 'three', 'four'].filter(t => t !== table);
    for (const [i, id] of rest.entries()) { await p.wait(230); await pick(p, id); await p.wait(20); expect(await p.state()).toMatchObject({ solved: false, miss: ++miss }); expect(await page.locator('#msg').locator('svg.hz').evaluateAll(l => l.map(e => e.getAttribute('aria-label')).join(''))).toContain(signs[i]); }
    await p.wait(230); expect((await spoken(page)).at(-1), 'the speaker says it again').toContain(zh); expect((await p.state()).targets.find(t => t.right)!.id).toBe(table);
    await pick(p, table); await p.wait(220);
  }
  expect(await p.state()).toMatchObject({ solved: true, miss: 9 }); expect(p.errors).toEqual([]);
});

test('the arrivals: three introductions, and then the same ones backwards; 大文 is not 小文', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'l3s48b_ink2' }); await p.until('l3s48b_board'); const heard: string[] = [];
  for (const [zh, door, name] of [['我是游客', 'two', ''], ['我叫大文，我是名人', 'three', 'Tiểu Văn'], ['我叫小文，我来自外地', 'two', 'Đại Văn'], ['我叫大文，我是名人', 'two', 'Tiểu Văn'], ['我是游客', 'three', '']] as const) {
    await p.wait(230); const s = await p.state(); expect((await spoken(page)).at(-1)).toContain(zh); heard.push(zh); expect(s.targets.find(t => t.right)!.id).toBe(door);
    if (name) { const other = heard.length === 2 ? 'one' : heard.length === 3 ? 'three' : 'three'; await pick(p, other); await p.wait(20); expect(await page.locator('#msg').innerText()).toContain(`Nhầm sang ${name}`); await p.wait(230); }
    await pick(p, door); await p.wait(20);
  }
  expect(heard).toEqual([...heard].reverse()); expect(await p.state()).toMatchObject({ solved: true, miss: 3 }); expect(p.errors).toEqual([]);
});

test('the puppets: at the same time and one after the other are told apart, by the same two motions', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'l3s48c_ink2' }); await p.until('l3s48c_puppet');
  for (const [zh, id, other, why] of [['一边走一边说再见', 'three', 'one', 'RỒI mới vẫy tay'], ['他先走，再说再见', 'three', 'two', 'VỪA đi VỪA vẫy tay'], ['她一边走一边唱歌', 'two', 'four', 'RỒI mới hát']] as const) {
    await p.wait(230); expect((await spoken(page)).at(-1)).toContain(zh); expect((await p.state()).targets.find(t => t.right)!.id).toBe(id);
    await pick(p, other); await p.wait(20); expect(await page.locator('#msg').innerText()).toContain(why); expect((await p.state()).solved).toBe(false);
    await p.wait(230); await pick(p, id); await p.wait(20);
  }
  expect(await p.state()).toMatchObject({ solved: true, miss: 3 }); expect(p.errors).toEqual([]);
});

test('the two 一边 of one written line count once, and a reload in the middle loses nothing', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'l3s48c_ink2' }), used = async (w: string): Promise<number> => ((await kept(page, 'picnic')).words[IDS[w]] as { used?: number } | undefined)?.used ?? 0;
  const before = [await used('一边'), await used('兴趣')]; await p.until('l3s48c_puppet');
  expect(await used('一边') - before[0]).toBe(await used('兴趣') - before[1]); expect(await used('一边') - before[0]).toBe(1);
  await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function'); expect((await p.state()).quest).toBe('l3s48c_puppet'); expect(await used('一边') - before[0]).toBe(1); expect(p.errors).toEqual([]);
});

/** Reading steps: a notice in Chinese only, and one of four places. */
const READ: [string, string[]][] = [['l3s48a_read', ['day', 'ny', 'party', 'home']], ['l3s48b_read', ['celeb', 'chance', 'tourist', 'famous']], ['l3s48c_read', ['student', 'abroad', 'into']]];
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
    ['l3s48a_say', [['考试', '晚会'], ['开始', '结束'], ['吗', '了']], ['晚会', '开始', '了']],
    ['l3s48a_say', [['这不是', '这是'], ['给你的', '给猫的'], ['手机', '礼物']], ['这是', '给你的', '礼物']],
    ['l3s48a_say', [['我们', '小猫们'], ['吃', '玩'], ['手机吧', '游戏吧']], ['我们', '玩', '游戏吧']],
  ],
  [
    ['l3s48b_say', [['这个地方', '这只猫'], ['不', '很'], ['有名', '好吃']], ['这个地方', '很', '有名']],
    ['l3s48b_say', [['苹果', '他'], ['来自', '不去'], ['冰箱', '外地']], ['他', '来自', '外地']],
    ['l3s48b_say', [['世界', '房间'], ['很', '不'], ['贵', '大']], ['世界', '很', '大']],
  ],
  [
    ['l3s48c_say', [['小猫', '我'], ['想', '不想'], ['在家睡觉', '出国留学']], ['我', '想', '出国留学']],
    ['l3s48c_say', [['我', '狗'], ['对米饭', '对音乐'], ['生气', '感兴趣']], ['我', '对音乐', '感兴趣']],
    ['l3s48c_say', [['昨天', '今天'], ['特别', '不'], ['冷', '热']], ['今天', '特别', '热']],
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
  ['l3s48a_read', 'l3s48a_hear1', [['晚会开始了', 'party'], ['我们回家过节', 'home'], ['新年快乐', 'ny'], ['今天是什么节日', 'day']]],
  ['l3s48a_signs', 'l3s48a_hear2', [['我很开心', 'happy'], ['这是给你的礼物', 'gift'], ['我们玩游戏吧', 'game']]],
  ['l3s48b_read', 'l3s48b_hear1', [['这个地方很有名', 'famous'], ['游客来了', 'tourist'], ['他是名人', 'celeb'], ['这是个好机会', 'chance']]],
  ['l3s48b_signs', 'l3s48b_hear2', [['你去过哪些国家', 'country'], ['他来自外地', 'away'], ['世界很大', 'world']]],
  ['l3s48c_read', 'l3s48c_hear1', [['她是留学生', 'student'], ['我对音乐感兴趣', 'into'], ['我想出国留学', 'abroad']]],
  ['l3s48c_signs', 'l3s48c_hear2', [['今天特别热', 'hot'], ['她一边走一边唱歌', 'both'], ['你有什么兴趣', 'hobby']]],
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

for (const [from, step] of [['l3s48a_read', 'l3s48a_hear1'], ['l3s48a_signs', 'l3s48a_hear2'], ['l3s48a_ink2', 'l3s48a_gifts'], ['l3s48a_ink2', 'l3s48a_pig'], ['l3s48b_read', 'l3s48b_hear1'], ['l3s48b_signs', 'l3s48b_hear2'], ['l3s48b_ink2', 'l3s48b_board'], ['l3s48b_ink2', 'l3s48b_pig'], ['l3s48c_read', 'l3s48c_hear1'], ['l3s48c_signs', 'l3s48c_hear2'], ['l3s48c_ink2', 'l3s48c_puppet'], ['l3s48c_puppet', 'l3s48c_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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
  ['l3s48a_intro', ['visitor', 'an', 'pigsy']], ['l3s48a_end', ['visitor', 'an', 'pigsy']],
  ['l3s48b_intro', ['visitor', 'an', 'pigsy']], ['l3s48b_end', ['visitor', 'an', 'pigsy']],
  ['l3s48c_intro', ['visitor', 'an', 'pigsy']], ['l3s48c_film', ['visitor', 'an', 'pigsy']], ['l3s48c_end', ['visitor', 'an', 'pigsy']],
]);
