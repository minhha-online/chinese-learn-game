// Stage 29, The letter that came back (design/stage-29-plan.md), played in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(240_000);
const A = ['张', '纸', '信', '封', '收到', '收', '发'], B = ['邮件', '邮箱', '号码', '丢', '不见', '带', '箱子'], C = ['行李', '接', '来自', '地点', '地方', '奇怪'];
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 29', first: 'l3s29a_intro', last: 'l3s29a_end', words: A,
    steps: ['l3s29a_teach1', 'l3s29a_read', 'l3s29a_hear1', 'l3s29a_ink1', 'l3s29a_teach2', 'l3s29a_signs', 'l3s29a_hear2', 'l3s29a_say', 'l3s29a_ink2', 'l3s29a_pig'],
    serve: [], lies: ['l3s29a_hear1', 'l3s29a_hear2', 'l3s29a_pig'], tap: ['l3s29a_read', 'l3s29a_hear1', 'l3s29a_signs', 'l3s29a_hear2', 'l3s29a_say', 'l3s29a_pig'], wrong: 18,
  },
  {
    n: 'the second chapter of Stage 29', first: 'l3s29b_intro', last: 'l3s29b_end', words: B,
    steps: ['l3s29b_teach1', 'l3s29b_read', 'l3s29b_hear1', 'l3s29b_ink1', 'l3s29b_boxes', 'l3s29b_teach2', 'l3s29b_signs', 'l3s29b_hear2', 'l3s29b_say', 'l3s29b_ink2', 'l3s29b_pig'],
    serve: [], lies: ['l3s29b_hear1', 'l3s29b_boxes', 'l3s29b_hear2', 'l3s29b_pig'], tap: ['l3s29b_read', 'l3s29b_hear1', 'l3s29b_boxes', 'l3s29b_signs', 'l3s29b_hear2', 'l3s29b_say', 'l3s29b_pig'], wrong: 18,
  },
  {
    n: 'the third chapter of Stage 29', first: 'l3s29c_intro', last: 'l3s29c_end', words: C,
    steps: ['l3s29c_teach1', 'l3s29c_signs1', 'l3s29c_hear1', 'l3s29c_ink1', 'l3s29c_teach2', 'l3s29c_read', 'l3s29c_hear2', 'l3s29c_say', 'l3s29c_ink2', 'l3s29c_tag', 'l3s29c_pig', 'l3s29c_film'],
    serve: [], lies: ['l3s29c_hear1', 'l3s29c_hear2', 'l3s29c_pig'], tap: ['l3s29c_signs1', 'l3s29c_hear1', 'l3s29c_read', 'l3s29c_hear2', 'l3s29c_say', 'l3s29c_pig'], wrong: 18,
  },
];
CHAPTERS.forEach(checkChapter);

/** Stage 28 is not there yet: the first chapter opens by itself until it is linked. */
const CHAPTER_IDS = [
  ['l3s29a_intro', 'l3s29a_intro', 'l3s29a_end', ['hsk3_0465', 'hsk3_0472', 'hsk3_0397', 'hsk3_0129', 'hsk3_0338', 'hsk3_0336', 'hsk3_0114']],
  ['l3s29a_end', 'l3s29b_intro', 'l3s29b_end', ['hsk3_0442', 'hsk3_0446', 'hsk3_0164', 'hsk3_0096', 'hsk3_0040', 'hsk3_0072', 'hsk3_0386']],
  ['l3s29b_end', 'l3s29c_intro', 'l3s29c_end', ['hsk3_0400', 'hsk3_0203', 'hsk3_0241', 'hsk3_0093', 'hsk3_0094', 'hsk3_0302']],
] as const;

for (const [prev, start, end, ids] of CHAPTER_IDS) test(`${prev} leads on to ${start} -> ${end}, every word gets reading, listening and writing turns${end === 'l3s29c_end' ? ', and it replays' : ''}`, async ({ page }) => {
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
  if (end === 'l3s29c_end') {
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('l3s29a_intro');
  }
  expect(p.errors).toEqual([]);
});

for (const [step, who] of [['l3s29a_end', ['an', 'eater']], ['l3s29b_end', ['an', 'eater']], ['l3s29c_end', ['an', 'eater']]] as const) test(`after a reload at ${step}, the checkpoint is still there`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (let i = 0; i < 2; i++) {
    await p.wait(50); const s = await p.state(), place = s.place as unknown as Record<string, unknown>;
    expect(s.quest).toBe(step); for (const k of who) expect(place[k], k).not.toBeNull();
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  }
  expect(p.errors).toEqual([]);
});

test('only the passenger on the label opens the latch, once sender and receiver are the right way round', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'l3s29c_tag' }); await p.wait(40);
  const texts = new Set<string>(), shut = async (): Promise<void> => { expect(await p.state()).toMatchObject({ solved: false, miss: 0 }); texts.add(await page.locator('#msg').innerText()); };
  await pick(p, 'an'); await p.wait(20); await shut();
  await pick(p, 'eater'); await p.wait(20); await shut(); await p.wait(140);
  await pick(p, 'swap'); await p.wait(20); await shut();
  await pick(p, 'eater'); await p.wait(20); await shut();
  // Swapped twice, it is as wrong as before.
  await pick(p, 'swap'); await p.wait(20); await shut(); await pick(p, 'an'); await p.wait(20); await shut();
  expect(texts.size).toBe(5); for (const t of texts) expect(t.length).toBeGreaterThan(20);
  await pick(p, 'swap'); await p.wait(20); await pick(p, 'an'); await p.wait(20);
  expect(await p.state()).toMatchObject({ solved: true, miss: 0 }); expect(p.errors).toEqual([]);
});

test('the mailboxes: the number that is heard opens one door, the plates move, and a wrong door says which box it was', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'l3s29b_ink1' }); await p.until('l3s29b_boxes');
  for (const [n, [zh, door]] of ([['三二五', 'two'], ['三五二', 'two'], ['五三二', 'three']] as const).entries()) {
    await p.wait(60); expect((await spoken(page)).at(-1)).toContain(zh); expect((await p.state()).targets.find(t => t.right)!.id).toBe(door);
    if (!n) { await pick(p, 'four'); await p.wait(20); expect(await page.locator('#msg').innerText()).toContain('352'); expect((await p.state()).miss).toBe(1); await p.wait(200); }
    await pick(p, door); await p.wait(220);
  }
  expect((await p.state()).solved).toBe(true); expect(p.errors).toEqual([]);
});

/** Reading steps: a notice in Chinese only, and one of four places. */
const READ: [string, string[]][] = [['l3s29a_read', ['paper', 'write', 'ticket', 'give']], ['l3s29b_read', ['mail', 'box', 'lost', 'number']], ['l3s29c_read', ['garden', 'station', 'odd', 'walker']]];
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
    ['l3s29a_say', [['谁', '猫'], ['写的', '买的'], ['信', '票']], ['谁', '写的', '信']],
    ['l3s29a_say', [['这张', '这封'], ['信', '票'], ['给我', '给你']], ['这封', '信', '给你']],
    ['l3s29a_say', [['你', '猫'], ['发', '收到'], ['我的信了吗', '我的票了吗']], ['你', '收到', '我的信了吗']],
  ],
  [
    ['l3s29b_say', [['我的', '你的'], ['猫', '票'], ['丢了', '来了']], ['我的', '票', '丢了']],
    ['l3s29b_say', [['你的', '我的'], ['箱子', '号码'], ['是谁', '是多少']], ['你的', '号码', '是多少']],
    ['l3s29b_say', [['请', '别'], ['吃', '带上'], ['它', '我']], ['请', '带上', '它']],
  ],
  [
    ['l3s29c_say', [['睡觉', '见面'], ['地点', '行李'], ['在哪儿', '是谁']], ['见面', '地点', '在哪儿']],
    ['l3s29c_say', [['这是', '你是'], ['谁的', '什么'], ['行李', '地方']], ['这是', '什么', '地方']],
    ['l3s29c_say', [['猫', '我'], ['来接', '来卖'], ['你', '票']], ['我', '来接', '你']],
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
  ['l3s29a_read', 'l3s29a_hear1', [['这封信给你', 'give'], ['什么纸', 'paper'], ['一张票', 'ticket'], ['谁写的信', 'write']]],
  ['l3s29a_signs', 'l3s29a_hear2', [['请收好', 'keep'], ['我发给你', 'send'], ['我收到了', 'got']]],
  ['l3s29b_read', 'l3s29b_hear1', [['邮箱在哪儿', 'box'], ['票丢了', 'lost'], ['号码是多少', 'number'], ['看邮件', 'mail']]],
  ['l3s29b_signs', 'l3s29b_hear2', [['带上它', 'carry'], ['箱子在这儿', 'case'], ['票不见了', 'gone']]],
  ['l3s29c_signs1', 'l3s29c_hear1', [['来接你', 'greet'], ['我的行李', 'luggage'], ['来自中国', 'china']]],
  ['l3s29c_read', 'l3s29c_hear2', [['有很多花', 'garden'], ['走路，真奇怪', 'walker'], ['是车站', 'station']]],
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

for (const [from, step] of [['l3s29a_read', 'l3s29a_hear1'], ['l3s29a_signs', 'l3s29a_hear2'], ['l3s29a_ink2', 'l3s29a_pig'], ['l3s29b_read', 'l3s29b_hear1'], ['l3s29b_ink1', 'l3s29b_boxes'], ['l3s29b_signs', 'l3s29b_hear2'], ['l3s29b_ink2', 'l3s29b_pig'], ['l3s29c_signs1', 'l3s29c_hear1'], ['l3s29c_read', 'l3s29c_hear2'], ['l3s29c_tag', 'l3s29c_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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
  ['l3s29a_intro', ['an', 'eater']], ['l3s29a_end', ['an', 'eater']],
  ['l3s29b_intro', ['an', 'eater']], ['l3s29b_end', ['an', 'eater']],
  ['l3s29c_intro', ['an', 'eater']], ['l3s29c_tag', ['an', 'eater']], ['l3s29c_film', ['an', 'eater']], ['l3s29c_end', ['an', 'eater']],
]);
