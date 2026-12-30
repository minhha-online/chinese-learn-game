// Stage 45, Two sisters, one sleeve (design/stage-45-plan.md), played in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(240_000);
const A = ['阿姨', '叔叔', '老人', '老', '年轻', '男人', '女人'], B = ['大人', '姐妹', '夫妻', '爱人', '结婚', '出生', '前年'], C = ['前天', '后年', '后天', '以前', '以后', '旧'];
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 45', first: 'l3s45a_intro', last: 'l3s45a_end', words: A,
    steps: ['l3s45a_teach1', 'l3s45a_read', 'l3s45a_hear1', 'l3s45a_ink1', 'l3s45a_teach2', 'l3s45a_signs', 'l3s45a_hear2', 'l3s45a_say', 'l3s45a_ink2', 'l3s45a_who', 'l3s45a_pig'],
    serve: [], lies: ['l3s45a_hear1', 'l3s45a_hear2', 'l3s45a_who', 'l3s45a_pig'], tap: ['l3s45a_read', 'l3s45a_hear1', 'l3s45a_signs', 'l3s45a_hear2', 'l3s45a_say', 'l3s45a_who', 'l3s45a_pig'], wrong: 18,
  },
  {
    n: 'the second chapter of Stage 45', first: 'l3s45b_intro', last: 'l3s45b_end', words: B,
    steps: ['l3s45b_teach1', 'l3s45b_read', 'l3s45b_hear1', 'l3s45b_ink1', 'l3s45b_teach2', 'l3s45b_signs', 'l3s45b_hear2', 'l3s45b_say', 'l3s45b_ink2', 'l3s45b_years', 'l3s45b_pig'],
    serve: [], lies: ['l3s45b_hear1', 'l3s45b_hear2', 'l3s45b_years', 'l3s45b_pig'], tap: ['l3s45b_read', 'l3s45b_hear1', 'l3s45b_signs', 'l3s45b_hear2', 'l3s45b_say', 'l3s45b_years', 'l3s45b_pig'], wrong: 18,
  },
  {
    n: 'the third chapter of Stage 45', first: 'l3s45c_intro', last: 'l3s45c_end', words: C,
    steps: ['l3s45c_teach1', 'l3s45c_read', 'l3s45c_hear1', 'l3s45c_ink1', 'l3s45c_teach2', 'l3s45c_signs', 'l3s45c_hear2', 'l3s45c_say', 'l3s45c_ink2', 'l3s45c_dates', 'l3s45c_lift', 'l3s45c_pig', 'l3s45c_film'],
    serve: [], lies: ['l3s45c_hear1', 'l3s45c_hear2', 'l3s45c_dates', 'l3s45c_pig'], tap: ['l3s45c_read', 'l3s45c_hear1', 'l3s45c_signs', 'l3s45c_hear2', 'l3s45c_say', 'l3s45c_dates', 'l3s45c_lift', 'l3s45c_pig'], wrong: 18,
  },
];
CHAPTERS.forEach(checkChapter);

/** Stage 44 is not there yet: the first chapter opens by itself until it is linked. */
const CHAPTER_IDS = [
  ['l3s45a_intro', 'l3s45a_intro', 'l3s45a_end', ['hsk3_0005', 'hsk3_0343', 'hsk3_0244', 'hsk3_0243', 'hsk3_0282', 'hsk3_0277', 'hsk3_0285']],
  ['l3s45a_end', 'l3s45b_intro', 'l3s45b_end', ['hsk3_0077', 'hsk3_0207', 'hsk3_0132', 'hsk3_0002', 'hsk3_0205', 'hsk3_0066', 'hsk3_0298']],
  ['l3s45b_end', 'l3s45c_intro', 'l3s45c_end', ['hsk3_0299', 'hsk3_0171', 'hsk3_0172', 'hsk3_0432', 'hsk3_0424', 'hsk3_0217']],
] as const;

for (const [prev, start, end, ids] of CHAPTER_IDS) test(`${prev} leads on to ${start} -> ${end}, every word gets reading, listening and writing turns${end === 'l3s45c_end' ? ', and it replays' : ''}`, async ({ page }) => {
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
  if (end === 'l3s45c_end') {
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('l3s45a_intro');
  }
  expect(p.errors).toEqual([]);
});

for (const [step, who] of [['l3s45a_end', ['linsis', 'an', 'pigsy']], ['l3s45b_end', ['linsis', 'an', 'pigsy']], ['l3s45c_end', ['linsis', 'an', 'pigsy']]] as const) test(`after a reload at ${step}, the checkpoint is still there`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (let i = 0; i < 2; i++) {
    await p.wait(50); const s = await p.state(), place = s.place as unknown as Record<string, unknown>;
    expect(s.quest).toBe(step); for (const k of who) expect(place[k], k).not.toBeNull();
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  }
  expect(p.errors).toEqual([]);
});

test('who is speaking: the frames change places after every voice, and a wrong one says what that person is to Lin', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'l3s45a_ink2' }); await p.until('l3s45a_who'); let miss = 0;
  // Who stands where, round by round: above, beside and below the gold star, or outside the family.
  const IS = { sis: 'BÊN CẠNH', kid: 'DƯỚI', gran: 'TRÊN', friend: 'ngoài gia đình' } as const, AT = ['one', 'two', 'three', 'four'];
  for (const [zh, who, order] of [['她是我的老朋友', 'friend', ['sis', 'kid', 'gran', 'friend']], ['她是我阿姨', 'kid', ['kid', 'friend', 'sis', 'gran']], ['那个女人是我女儿', 'gran', ['friend', 'gran', 'kid', 'sis']], ['我阿姨很年轻', 'kid', ['gran', 'sis', 'friend', 'kid']]] as const) {
    for (const [i, other] of order.entries()) if (other !== who) { await p.wait(230); await pick(p, AT[i]); await p.wait(20); expect(await page.locator('#msg').innerText(), `${zh} ${other}`).toContain(IS[other]); expect(await p.state()).toMatchObject({ solved: false, miss: ++miss }); }
    await p.wait(230); expect((await spoken(page)).at(-1), 'the voice says it again').toContain(zh); expect((await p.state()).targets.find(t => t.right)!.id).toBe(AT[(order as readonly string[]).indexOf(who)]);
    await pick(p, AT[(order as readonly string[]).indexOf(who)]); await p.wait(220);
  }
  expect((await p.state()).solved).toBe(true); expect(p.errors).toEqual([]);
});

/** The two calendars: what is heard, the leaf it means, and the pin it is counted from. */
const COUNTED: [string, string, string[], [string, string, string][]][] = [
  ['l3s45b_ink2', 'l3s45b_years', ['ya', 'yb', 'yc', 'yd'], [['他们前年结婚了', 'ya', '1990'], ['妹妹今年出生了', 'yc', '1990'], ['明年她们一起照相', 'yd', '1990'], ['姐姐前年出生了', 'yb', '1991']]],
  ['l3s45c_ink2', 'l3s45c_dates', ['a', 'b', 'c', 'd'], [['后天见', 'd', 'ngày 10'], ['前天我去过', 'a', 'ngày 10'], ['前年我在中国', 'a', '1990'], ['后年我上大学', 'd', '1990']]],
];
for (const [from, step, leaves, lines] of COUNTED) test(`${step}: every line is counted from the pin, and a wrong leaf says where the pin is`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: from }); await p.until(step); let miss = 0;
  for (const [zh, id, pin] of lines) {
    const told = new Set<string>();
    for (const other of leaves.filter(o => o !== id)) { await p.wait(230); await pick(p, other); await p.wait(20); const m = await page.locator('#msg').innerText(); expect(m, `${zh} ${other}`).toContain(pin); told.add(m); expect((await p.state()).miss).toBe(++miss); }
    expect(told.size).toBe(3);
    await p.wait(230); expect((await spoken(page)).at(-1)).toContain(zh); expect((await p.state()).targets.find(t => t.right)!.id).toBe(id);
    await pick(p, id); await p.wait(220);
  }
  expect((await p.state()).solved).toBe(true); expect(p.errors).toEqual([]);
});

test('the pin of the calendar stands on the same day after a reload in the middle', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'l3s45c_dates' });
  for (let i = 0; i < 2; i++) {
    for (const [id, name] of [['d', '12'], ['a', '8']] as const) { await p.wait(230); const t = (await p.state()).targets.find(x => x.right)!; expect(t.id).toBe(id); await pick(p, id); await p.wait(20); expect(await page.locator('#msg').innerText()).toContain(name); }
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function'); expect((await p.state()).quest).toBe('l3s45c_dates');
  }
  expect(p.errors).toEqual([]);
});

test('the old picture: a wrong thing only says what it is, three pulls uncover the credit, and a reload in the middle loses nothing', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'l3s45c_lift' }), line = async (zh: string): Promise<void> => { await p.wait(130); expect((await spoken(page)).at(-1)).toContain(zh); };
  const before = (await kept(page, 'picnic')).words;
  await line('请给我旧照片'); for (const [id, zh] of [['paper', 'tờ báo'], ['new', 'sáng bóng']] as const) { await pick(p, id); await p.wait(20); expect(await page.locator('#msg').innerText()).toContain(zh); expect(await p.state()).toMatchObject({ solved: false, miss: 0 }); }
  await pick(p, 'old'); await p.wait(130); await pick(p, 'corner'); await p.wait(20); expect((await p.state()).solved).toBe(false);
  await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function'); expect((await p.state()).quest).toBe('l3s45c_lift');
  await line('请给我旧照片'); await pick(p, 'old'); await p.wait(130);
  for (let i = 0; i < 3; i++) { expect((await p.state()).solved).toBe(false); await pick(p, 'corner'); await p.wait(20); }
  expect(await p.state()).toMatchObject({ solved: true, miss: 0 }); expect((await kept(page, 'picnic')).words).toEqual(before); expect(p.errors).toEqual([]);
});

test('老 and 老人, 后天 and 以后 are words of their own: each new one is credited by itself', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'l3s45a_teach1' }); await p.until('l3s45a_teach2', 45);
  const s = await kept(page, 'picnic');
  for (const w of ['老人', '老']) { const r = s.words[IDS[w]] as { heard: number; used: number }; expect(r.heard, w).toBeGreaterThanOrEqual(1); expect(r.used, w).toBeGreaterThanOrEqual(1); }
  expect(p.errors).toEqual([]);
});

/** Reading steps: a notice in Chinese only, and one of four places. */
const READ: [string, string[]][] = [['l3s45a_read', ['uncle', 'pal', 'aunt', 'elder']], ['l3s45b_read', ['pair', 'mate', 'couple', 'grown']], ['l3s45c_read', ['dback', 'yfwd', 'dfwd']]];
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
    ['l3s45a_say', [['小猫', '叔叔'], ['在', '不在'], ['学校', '家']], ['叔叔', '在', '家']],
    ['l3s45a_say', [['请让', '别让'], ['小狗', '老人'], ['先吃', '先走']], ['请让', '老人', '先走']],
    ['l3s45a_say', [['我阿姨', '我的车'], ['不', '很'], ['年轻', '贵']], ['我阿姨', '很', '年轻']],
  ],
  [
    ['l3s45b_say', [['苹果', '他们'], ['是', '不是'], ['夫妻', '同学']], ['他们', '是', '夫妻']],
    ['l3s45b_say', [['他们', '小猫'], ['昨天', '去年'], ['睡觉了', '结婚了']], ['他们', '去年', '结婚了']],
    ['l3s45b_say', [['电脑', '我'], ['在这里', '在飞机上'], ['出生', '上班']], ['我', '在这里', '出生']],
  ],
  [
    ['l3s45c_say', [['昨天', '前天'], ['小猫', '我'], ['去过', '吃过']], ['前天', '我', '去过']],
    ['l3s45c_say', [['后年', '今年'], ['小狗', '我'], ['上飞机', '上大学']], ['后年', '我', '上大学']],
    ['l3s45c_say', [['这不是', '这是'], ['旧', '新'], ['手机', '照片']], ['这是', '旧', '照片']],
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
  ['l3s45a_read', 'l3s45a_hear1', [['请让老人先走', 'elder'], ['阿姨来了', 'aunt'], ['他是我的老朋友', 'pal'], ['叔叔在家', 'uncle']]],
  ['l3s45a_signs', 'l3s45a_hear2', [['她很年轻', 'young'], ['那个女人是我妈妈', 'mum'], ['那个男人是我爸爸', 'dad']]],
  ['l3s45b_read', 'l3s45b_hear1', [['他们是夫妻', 'couple'], ['大人也可以玩', 'grown'], ['这是我的爱人', 'mate'], ['她们是姐妹', 'pair']]],
  ['l3s45b_signs', 'l3s45b_hear2', [['他们去年结婚了', 'wed'], ['前年我在中国', 'twoback'], ['我在这里出生', 'born']]],
  ['l3s45c_read', 'l3s45c_hear1', [['后天见', 'dfwd'], ['后年我上大学', 'yfwd'], ['前天我去过', 'dback']]],
  ['l3s45c_signs', 'l3s45c_hear2', [['我以前住这儿', 'before'], ['这是旧照片', 'old'], ['以后我来', 'after']]],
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

for (const [from, step] of [['l3s45a_read', 'l3s45a_hear1'], ['l3s45a_signs', 'l3s45a_hear2'], ['l3s45a_ink2', 'l3s45a_who'], ['l3s45a_ink2', 'l3s45a_pig'], ['l3s45b_read', 'l3s45b_hear1'], ['l3s45b_signs', 'l3s45b_hear2'], ['l3s45b_ink2', 'l3s45b_years'], ['l3s45b_ink2', 'l3s45b_pig'], ['l3s45c_read', 'l3s45c_hear1'], ['l3s45c_signs', 'l3s45c_hear2'], ['l3s45c_ink2', 'l3s45c_dates'], ['l3s45c_lift', 'l3s45c_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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
  ['l3s45a_intro', ['linsis', 'an', 'pigsy']], ['l3s45a_end', ['linsis', 'an', 'pigsy']],
  ['l3s45b_intro', ['linsis', 'an', 'pigsy']], ['l3s45b_end', ['linsis', 'an', 'pigsy']],
  ['l3s45c_intro', ['linsis', 'an', 'pigsy']], ['l3s45c_film', ['linsis', 'an', 'pigsy']], ['l3s45c_end', ['linsis', 'an', 'pigsy']],
]);
