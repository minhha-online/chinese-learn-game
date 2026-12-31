// Stage 51, The line under the picture (design/stage-51-plan.md), played in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(240_000);
const A = ['聊', '聊天儿', '了解', '关系', '认得', '忘记', '明白'], B = ['懂得', '好多', '别人', '别的', '其他', '受', '受到'], C = ['影响', '一样', '不同', '不但', '而且', '又'];
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 51', first: 'l3s51a_intro', last: 'l3s51a_end', words: A,
    steps: ['l3s51a_teach1', 'l3s51a_read', 'l3s51a_hear1', 'l3s51a_ink1', 'l3s51a_bubbles', 'l3s51a_teach2', 'l3s51a_signs', 'l3s51a_hear2', 'l3s51a_say', 'l3s51a_ink2', 'l3s51a_pig'],
    serve: [], lies: ['l3s51a_hear1', 'l3s51a_hear2', 'l3s51a_pig'], tap: ['l3s51a_read', 'l3s51a_hear1', 'l3s51a_bubbles', 'l3s51a_signs', 'l3s51a_hear2', 'l3s51a_say', 'l3s51a_pig'], wrong: 18,
  },
  {
    n: 'the second chapter of Stage 51', first: 'l3s51b_intro', last: 'l3s51b_end', words: B,
    steps: ['l3s51b_teach1', 'l3s51b_read', 'l3s51b_hear1', 'l3s51b_ink1', 'l3s51b_mic', 'l3s51b_teach2', 'l3s51b_signs', 'l3s51b_hear2', 'l3s51b_say', 'l3s51b_ink2', 'l3s51b_pig'],
    serve: [], lies: ['l3s51b_hear1', 'l3s51b_hear2', 'l3s51b_pig'], tap: ['l3s51b_read', 'l3s51b_hear1', 'l3s51b_mic', 'l3s51b_signs', 'l3s51b_hear2', 'l3s51b_say', 'l3s51b_pig'], wrong: 18,
  },
  {
    n: 'the third chapter of Stage 51', first: 'l3s51c_intro', last: 'l3s51c_end', words: C,
    steps: ['l3s51c_teach1', 'l3s51c_signs1', 'l3s51c_hear1', 'l3s51c_ink1', 'l3s51c_teach2', 'l3s51c_read', 'l3s51c_hear2', 'l3s51c_say', 'l3s51c_ink2', 'l3s51c_press', 'l3s51c_pig', 'l3s51c_film'],
    serve: [], lies: ['l3s51c_hear1', 'l3s51c_hear2', 'l3s51c_pig'], tap: ['l3s51c_signs1', 'l3s51c_hear1', 'l3s51c_read', 'l3s51c_hear2', 'l3s51c_say', 'l3s51c_press', 'l3s51c_pig'], wrong: 18,
  },
];
CHAPTERS.forEach(checkChapter);

/** Stage 50 is not there yet: the first chapter opens by itself until it is linked. */
const CHAPTER_IDS = [
  ['l3s51a_intro', 'l3s51a_intro', 'l3s51a_end', ['hsk3_0250', 'hsk3_0252', 'hsk3_0251', 'hsk3_0153', 'hsk3_0312', 'hsk3_0369', 'hsk3_0269']],
  ['l3s51a_end', 'l3s51b_intro', 'l3s51b_end', ['hsk3_0099', 'hsk3_0162', 'hsk3_0026', 'hsk3_0025', 'hsk3_0307', 'hsk3_0334', 'hsk3_0337']],
  ['l3s51b_end', 'l3s51c_intro', 'l3s51c_end', ['hsk3_0427', 'hsk3_0437', 'hsk3_0038', 'hsk3_0039', 'hsk3_0113', 'hsk3_0440']],
] as const;

for (const [prev, start, end, ids] of CHAPTER_IDS) test(`${prev} leads on to ${start} -> ${end}, every word gets reading, listening and writing turns${end === 'l3s51c_end' ? ', and it replays' : ''}`, async ({ page }) => {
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
  if (end === 'l3s51c_end') {
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('l3s51a_intro');
  }
  expect(p.errors).toEqual([]);
});

for (const [step, who] of [['l3s51a_end', ['lin', 'eater']], ['l3s51b_end', ['lin', 'eater']], ['l3s51c_end', ['lin', 'eater']]] as const) test(`after a reload at ${step}, the checkpoint is still there`, async ({ page }) => {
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
  // Each bubble has one speaker; a wrong one grows a moustache, and to hear it again gives nothing away for free.
  ['l3s51a_bubbles', [['pot', false], ['again', false], ['tree', false], ['album', false], ['album', false], ['pot', false], ['tree', false], ['again', false], ['album', false], ['pot', true]]],
  // First the line that hurts, then the one that leaves room, and only then the microphone.
  ['l3s51b_mic', [['green', false], ['edge', false], ['press', false], ['red', false], ['red', false], ['edge', false], ['press', false], ['green', false], ['green', false], ['red', false], ['press', false], ['edge', true]]],
  // 不但 takes the lesser thing and 而且 the greater; what cannot be true with them never fits.
  ['l3s51c_press', [['lever', false], ['name', false], ['blot', false], ['face', false], ['face', false], ['lever', false], ['blot', false], ['name', false], ['name', false], ['blot', false], ['lever', true]]],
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

test('both captions and the new line are still there on another day', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'l3s51b_mic' });
  expect((await kept(page, 'picnic')).at.two_captions).toBeUndefined();
  await p.until('l3s51c_pig', 130); expect((await kept(page, 'picnic')).at).toMatchObject({ two_captions: 'both', new_caption: 'both' });
  await nextDay(page); expect((await kept(page, 'picnic')).at).toMatchObject({ two_captions: 'both', new_caption: 'both', picnic: 'l3s51c_pig' });
  expect(p.errors).toEqual([]);
});

const READ: [string, string[]][] = [['l3s51a_read', ['study', 'seat', 'bond', 'chatter']], ['l3s51b_read', ['hush', 'crowd', 'umbrella', 'more']], ['l3s51c_read', ['again', 'both', 'prize']]];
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
    ['l3s51a_say', [['他们', '我们'], ['不', '在'], ['睡觉', '聊天儿']], ['我们', '在', '聊天儿']],
    ['l3s51a_say', [['他', '我'], ['不想', '想'], ['忘记你', '了解你']], ['我', '想', '了解你']],
    ['l3s51a_say', [['他们', '你们'], ['没有', '是什么'], ['问题', '关系']], ['你们', '是什么', '关系']],
  ],
  [
    ['l3s51b_say', [['他', '她'], ['不想', '懂得'], ['照顾自己', '照顾别人']], ['她', '懂得', '照顾别人']],
    ['l3s51b_say', [['那里', '这里'], ['没有', '有'], ['别人', '好多人']], ['这里', '有', '好多人']],
    ['l3s51b_say', [['他', '我'], ['忘记了', '受到了'], ['老师的欢迎', '大家的欢迎']], ['我', '受到了', '大家的欢迎']],
  ],
  [
    ['l3s51c_say', [['音乐', '天气'], ['没影响', '影响了'], ['考试', '比赛']], ['天气', '影响了', '比赛']],
    ['l3s51c_say', [['他们的', '我们的'], ['衣服', '票'], ['不同', '一样']], ['我们的', '票', '一样']],
    ['l3s51c_say', [['昨天', '今天'], ['也', '又'], ['下雪了', '下雨了']], ['今天', '又', '下雨了']],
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
  ['l3s51a_read', 'l3s51a_hear1', [['什么关系', 'bond'], ['在聊天儿', 'chatter'], ['想了解你', 'study'], ['聊一会儿', 'seat']]],
  ['l3s51a_signs', 'l3s51a_hear2', [['你认得我吗', 'mask'], ['别忘记我', 'leaving'], ['我明白了', 'idea']]],
  ['l3s51b_read', 'l3s51b_hear1', [['有好多人', 'crowd'], ['还有别的', 'more'], ['听别人说', 'hush'], ['懂得照顾', 'umbrella']]],
  ['l3s51b_signs', 'l3s51b_hear2', [['其他人呢', 'rest'], ['很受欢迎', 'star'], ['受到了大家', 'welcome']]],
  ['l3s51c_signs1', 'l3s51c_hear1', [['影响了比赛', 'storm'], ['票一样', 'twins'], ['字不同', 'differ']]],
  ['l3s51c_read', 'l3s51c_hear2', [['而且唱得', 'prize'], ['又下雨', 'again'], ['还会跳舞', 'both']]],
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

for (const [from, step] of [['l3s51a_read', 'l3s51a_hear1'], ['l3s51a_signs', 'l3s51a_hear2'], ['l3s51a_ink2', 'l3s51a_pig'], ['l3s51b_read', 'l3s51b_hear1'], ['l3s51b_signs', 'l3s51b_hear2'], ['l3s51b_ink2', 'l3s51b_pig'], ['l3s51c_signs1', 'l3s51c_hear1'], ['l3s51c_read', 'l3s51c_hear2'], ['l3s51c_ink2', 'l3s51c_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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
  ['l3s51a_intro', ['lin', 'eater']],
  ['l3s51a_bubbles', ['lin', 'eater']],
  ['l3s51a_end', ['lin', 'eater']],
  ['l3s51b_intro', ['lin', 'eater']],
  ['l3s51b_mic', ['lin', 'eater']],
  ['l3s51b_end', ['lin', 'eater']],
  ['l3s51c_intro', ['lin', 'eater']],
  ['l3s51c_press', ['lin', 'eater']],
  ['l3s51c_film', ['lin', 'eater']],
  ['l3s51c_end', ['lin', 'eater']],
]);
