// Stage 52, The invitation that can say no (design/stage-52-plan.md), played in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(240_000);
const ONLY = '只:hsk3_0471';
const A = ['选', '选择', '或', '或者', '如果', '的话', '只要'], B = ['只有', ONLY, '只能', '只是', '可', '可是', '怕'], C = ['不行', '不用', '行', '怎么办', '怎样', '有用'];
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 52', first: 'l3s52a_intro', last: 'l3s52a_end', words: A,
    steps: ['l3s52a_teach1', 'l3s52a_read', 'l3s52a_hear1', 'l3s52a_ink1', 'l3s52a_teach2', 'l3s52a_signs', 'l3s52a_hear2', 'l3s52a_say', 'l3s52a_ink2', 'l3s52a_places', 'l3s52a_pig'],
    serve: [], lies: ['l3s52a_hear1', 'l3s52a_hear2', 'l3s52a_places', 'l3s52a_pig'], tap: ['l3s52a_read', 'l3s52a_hear1', 'l3s52a_signs', 'l3s52a_hear2', 'l3s52a_say', 'l3s52a_places', 'l3s52a_pig'], wrong: 18,
  },
  {
    n: 'the second chapter of Stage 52', first: 'l3s52b_intro', last: 'l3s52b_end', words: B,
    steps: ['l3s52b_teach1', 'l3s52b_read', 'l3s52b_hear1', 'l3s52b_ink1', 'l3s52b_teach2', 'l3s52b_signs', 'l3s52b_hear2', 'l3s52b_say', 'l3s52b_ink2', 'l3s52b_test', 'l3s52b_rules', 'l3s52b_pig'],
    serve: [], lies: ['l3s52b_hear1', 'l3s52b_hear2', 'l3s52b_rules', 'l3s52b_pig'], tap: ['l3s52b_read', 'l3s52b_hear1', 'l3s52b_signs', 'l3s52b_hear2', 'l3s52b_say', 'l3s52b_test', 'l3s52b_rules', 'l3s52b_pig'], wrong: 18,
  },
  {
    n: 'the third chapter of Stage 52', first: 'l3s52c_intro', last: 'l3s52c_end', words: C,
    steps: ['l3s52c_teach1', 'l3s52c_read', 'l3s52c_hear1', 'l3s52c_ink1', 'l3s52c_teach2', 'l3s52c_signs', 'l3s52c_hear2', 'l3s52c_say', 'l3s52c_ink2', 'l3s52c_ask', 'l3s52c_pig', 'l3s52c_film'],
    serve: [], lies: ['l3s52c_hear1', 'l3s52c_hear2', 'l3s52c_ask', 'l3s52c_pig'], tap: ['l3s52c_read', 'l3s52c_hear1', 'l3s52c_signs', 'l3s52c_hear2', 'l3s52c_say', 'l3s52c_ask', 'l3s52c_pig'], wrong: 18,
  },
];
CHAPTERS.forEach(checkChapter);

/** Stage 51 is not there yet: the first chapter opens by itself until it is linked. */
const CHAPTER_IDS = [
  ['l3s52a_intro', 'l3s52a_intro', 'l3s52a_end', ['hsk3_0410', 'hsk3_0411', 'hsk3_0182', 'hsk3_0183', 'hsk3_0317', 'hsk3_0086', 'hsk3_0476']],
  ['l3s52a_end', 'l3s52b_intro', 'l3s52b_end', ['hsk3_0477', 'hsk3_0471', 'hsk3_0473', 'hsk3_0475', 'hsk3_0230', 'hsk3_0235', 'hsk3_0288']],
  ['l3s52b_end', 'l3s52c_intro', 'l3s52c_end', ['hsk3_0042', 'hsk3_0043', 'hsk3_0399', 'hsk3_0462', 'hsk3_0463', 'hsk3_0447']],
] as const;

for (const [prev, start, end, ids] of CHAPTER_IDS) test(`${prev} leads on to ${start} -> ${end}, every word gets reading, listening and writing turns${end === 'l3s52c_end' ? ', and it replays' : ''}`, async ({ page }) => {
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
  if (end === 'l3s52c_end') {
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('l3s52a_intro');
  }
  expect(p.errors).toEqual([]);
});

for (const [step, who] of [['l3s52a_end', ['lin', 'villager', 'eater']], ['l3s52b_end', ['lin', 'villager', 'eater']], ['l3s52c_end', ['lin', 'villager', 'eater']]] as const) test(`after a reload at ${step}, the checkpoint is still there`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (let i = 0; i < 2; i++) {
    await p.wait(50); const s = await p.state(), place = s.place as unknown as Record<string, unknown>;
    expect(s.quest).toBe(step); for (const k of who) expect(place[k], k).not.toBeNull();
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  }
  expect(p.errors).toEqual([]);
});

test('two places: the guest chooses, and whoever is put in both by the mechanical hand is set free again', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'l3s52a_ink2' }); await p.until('l3s52a_places'); let miss = 0;
  for (const [zh, spot, others] of [['我选椅子', 'three', { one: 'cạnh máy ảnh', two: 'một lúc', four: 'đã chọn xong' }], ['我选灯', 'two', { one: 'đã chọn xong', three: 'Bàn tay máy', four: 'xuống ghế' }], ['椅子或者灯', 'four', { one: 'Bàn tay máy', two: 'xuống ghế', three: 'cạnh máy ảnh' }]] as const) {
    for (const [id, why] of Object.entries(others)) { await p.wait(230); await pick(p, id); await p.wait(20); expect(await p.state()).toMatchObject({ solved: false, miss: ++miss }); expect(await page.locator('#msg').innerText()).toContain(why); }
    await p.wait(230); expect((await spoken(page)).at(-1), 'the guest says it again').toContain(zh); expect((await p.state()).targets.find(t => t.right)!.id).toBe(spot);
    await pick(p, spot); await p.wait(220);
  }
  expect(await p.state()).toMatchObject({ solved: true, miss: 9 }); expect(p.errors).toEqual([]);
});

test('the two lamps: all four ways are tried, in any order, and each says what it proves', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'l3s52b_test' }), told: string[] = [];
  for (const id of ['bcard', 'acord', 'acord', 'bpress', 'acard']) { await p.wait(20); expect((await p.state()).solved).toBe(false); expect((await p.state()).targets).toHaveLength(4); await pick(p, id); await p.wait(20); told.push(await page.locator('#msg').innerText()); }
  expect(told[0]).toContain('CHƯA ĐỦ'); expect(told[1]).toContain('không có thẻ vẫn bật được'); expect(told[2]).toBe(told[1]); expect(told[3]).toContain('BẮT BUỘC');
  expect(await p.state()).toMatchObject({ solved: true, miss: 0 }); expect(await panel(page)).toContain('Đèn tím'); expect(p.errors).toEqual([]);
});

test('the rules: a card is enough for one lamp and needed by the other, and they are never mixed up', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'l3s52b_ink2' }); await p.until('l3s52b_rules');
  for (const [zh, id, other, why] of [['只要有卡就能开', 'two', 'four', 'còn phải bấm nút'], ['只有拿到卡才能开', 'one', 'three', 'không cần thẻ'], ['我只要一张卡', 'three', 'one', 'thừa một']] as const) {
    await p.wait(230); expect((await spoken(page)).at(-1)).toContain(zh); expect((await p.state()).targets.find(t => t.right)!.id).toBe(id);
    await pick(p, other); await p.wait(20); expect(await page.locator('#msg').innerText()).toContain(why); expect((await p.state()).solved).toBe(false);
    await p.wait(230); await pick(p, id); await p.wait(20);
  }
  expect(await p.state()).toMatchObject({ solved: true, miss: 3 }); expect(p.errors).toEqual([]);
});

test('ask first: silence and a changed mind keep the shutter shut, a no draws the curtain, and only a yes opens it', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'l3s52c_ink2' }); await p.until('l3s52c_ask'); let miss = 0;
  // Where the shutter would open, where the mechanical hand presses by itself, and what is right.
  for (const [zh, open, hand, right, why] of [['你想照相吗', 'one', 'two', 'four', 'Có ai nói “được” đâu'], ['我想照相', null, 'one', 'three', ''], ['我想拿灯', 'two', 'four', 'one', 'che mặt'], ['现在还不行', 'one', 'three', 'two', 'đổi ý']] as const) {
    await p.wait(230); expect((await spoken(page)).at(-1)).toContain(zh); const s = await p.state(); expect(s.targets).toHaveLength(4); expect(s.targets.filter(t => t.right).map(t => t.id)).toEqual([right]);
    for (const k of ['lin', 'villager', 'eater']) expect((s.place as unknown as Record<string, unknown>)[k], k).not.toBeNull();
    if (open) { await pick(p, open); await p.wait(20); expect(await p.state()).toMatchObject({ solved: false, miss: ++miss }); expect(await page.locator('#msg').innerText()).toContain(why); await p.wait(230); }
    await pick(p, hand); await p.wait(20); expect(await p.state()).toMatchObject({ solved: false, miss: ++miss }); expect(await page.locator('#msg').innerText()).toContain('hỏi sau'); await p.wait(230);
    await pick(p, right); await p.wait(20);
  }
  expect(await p.state()).toMatchObject({ solved: true, miss: 7 }); expect(p.errors).toEqual([]);
});

test('只 zhǐ is another word than 只 zhī: the first chapters give no credit to the one that counts cats', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'l3s52b_intro' }), of = async (id: string): Promise<unknown> => (await kept(page, 'picnic')).words[id]; const cat = await of('hsk1_0287');
  await p.until('l3s52b_end', 90); expect(await of('hsk1_0287')).toEqual(cat); expect(await of('hsk3_0471')).toMatchObject({ met: true, escaped: false }); expect(p.errors).toEqual([]);
});

/** Reading steps: a notice in Chinese only, and one of four places. */
const READ: [string, string[]][] = [['l3s52a_read', ['or', 'pick', 'orr', 'choice']], ['l3s52b_read', ['walk', 'onlyhe', 'tired', 'one']], ['l3s52c_read', ['notyet', 'nowait', 'okay']]];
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
    ['l3s52a_say', [['别', '请'], ['选', '吃'], ['十个', '一个']], ['请', '选', '一个']],
    ['l3s52a_say', [['如果下雨', '如果好看'], ['小猫', '我们'], ['就睡觉', '就回家']], ['如果下雨', '我们', '就回家']],
    ['l3s52a_say', [['只要你走', '只要你来'], ['我', '狗'], ['就高兴', '就生气']], ['只要你来', '我', '就高兴']],
  ],
  [
    ['l3s52b_say', [['大家', '我'], ['不要', '只要'], ['一张票', '十张票']], ['我', '只要', '一张票']],
    ['l3s52b_say', [['火车', '我'], ['只能', '不能'], ['睡觉', '走路']], ['我', '只能', '走路']],
    ['l3s52b_say', [['我不去', '我想去'], ['可是', '因为'], ['下雨了', '下班了']], ['我想去', '可是', '下雨了']],
  ],
  [
    ['l3s52c_say', [['只能', '不用'], ['找', '等'], ['我', '老师']], ['不用', '等', '我']],
    ['l3s52c_say', [['你', '猫'], ['想', '怕'], ['怎样睡', '怎样做']], ['你', '想', '怎样做']],
    ['l3s52c_say', [['这只猫', '这张地图'], ['很', '不'], ['好吃', '有用']], ['这张地图', '很', '有用']],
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
  ['l3s52a_read', 'l3s52a_hear1', [['走路都可以', 'orr'], ['请选一个', 'pick'], ['今天或明天', 'or'], ['我的选择', 'choice']]],
  ['l3s52a_signs', 'l3s52a_hear2', [['如果下雨', 'iffy'], ['只要你来', 'come'], ['有时间的话', 'time']]],
  ['l3s52b_read', 'l3s52b_hear1', [['我只是有点儿累', 'tired'], ['我只要一张票', 'one'], ['我只能走路', 'walk'], ['只有他来了', 'onlyhe']]],
  ['l3s52b_signs', 'l3s52b_hear2', [['我怕冷', 'cold'], ['可我没有时间', 'notime'], ['可是下雨了', 'rain']]],
  ['l3s52c_read', 'l3s52c_hear1', [['不用等我', 'nowait'], ['这样行吗', 'okay'], ['现在还不行', 'notyet']]],
  ['l3s52c_signs', 'l3s52c_hear2', [['怎么办', 'what'], ['这张地图很有用', 'map'], ['你想怎样做', 'how']]],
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

for (const [from, step] of [['l3s52a_read', 'l3s52a_hear1'], ['l3s52a_signs', 'l3s52a_hear2'], ['l3s52a_ink2', 'l3s52a_places'], ['l3s52a_ink2', 'l3s52a_pig'], ['l3s52b_read', 'l3s52b_hear1'], ['l3s52b_signs', 'l3s52b_hear2'], ['l3s52b_ink2', 'l3s52b_rules'], ['l3s52b_ink2', 'l3s52b_pig'], ['l3s52c_read', 'l3s52c_hear1'], ['l3s52c_signs', 'l3s52c_hear2'], ['l3s52c_ink2', 'l3s52c_ask'], ['l3s52c_ink2', 'l3s52c_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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
  ['l3s52a_intro', ['lin', 'villager', 'eater']], ['l3s52a_end', ['lin', 'villager', 'eater']],
  ['l3s52b_intro', ['lin', 'villager', 'eater']], ['l3s52b_end', ['lin', 'villager', 'eater']],
  ['l3s52c_intro', ['lin', 'villager', 'eater']], ['l3s52c_film', ['lin', 'villager', 'eater']], ['l3s52c_end', ['lin', 'villager', 'eater']],
]);
