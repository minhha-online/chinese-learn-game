// Stage 49, The quiet bank (design/stage-49-plan.md), played in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(240_000);
const A = ['河', '海', '船', '山', '环境', '生活', '安静'], B = ['习惯', '平时', '周末', '常', '常常', '总', '总是'], C = ['一直', '直到', '久', '好久', '见面', '遇见'];
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 49', first: 'l3s49a_intro', last: 'l3s49a_end', words: A,
    steps: ['l3s49a_teach1', 'l3s49a_read', 'l3s49a_hear1', 'l3s49a_ink1', 'l3s49a_dock', 'l3s49a_teach2', 'l3s49a_signs', 'l3s49a_hear2', 'l3s49a_say', 'l3s49a_ink2', 'l3s49a_pig'],
    serve: [], lies: ['l3s49a_hear1', 'l3s49a_hear2', 'l3s49a_pig'], tap: ['l3s49a_read', 'l3s49a_hear1', 'l3s49a_dock', 'l3s49a_signs', 'l3s49a_hear2', 'l3s49a_say', 'l3s49a_pig'], wrong: 18,
  },
  {
    n: 'the second chapter of Stage 49', first: 'l3s49b_intro', last: 'l3s49b_end', words: B,
    steps: ['l3s49b_teach1', 'l3s49b_read', 'l3s49b_hear1', 'l3s49b_ink1', 'l3s49b_diary', 'l3s49b_teach2', 'l3s49b_signs', 'l3s49b_hear2', 'l3s49b_say', 'l3s49b_ink2', 'l3s49b_pig'],
    serve: [], lies: ['l3s49b_hear1', 'l3s49b_hear2', 'l3s49b_pig'], tap: ['l3s49b_read', 'l3s49b_hear1', 'l3s49b_diary', 'l3s49b_signs', 'l3s49b_hear2', 'l3s49b_say', 'l3s49b_pig'], wrong: 18,
  },
  {
    n: 'the third chapter of Stage 49', first: 'l3s49c_intro', last: 'l3s49c_end', words: C,
    steps: ['l3s49c_teach1', 'l3s49c_signs1', 'l3s49c_hear1', 'l3s49c_ink1', 'l3s49c_teach2', 'l3s49c_read', 'l3s49c_hear2', 'l3s49c_say', 'l3s49c_ink2', 'l3s49c_wait', 'l3s49c_pig', 'l3s49c_film'],
    serve: [], lies: ['l3s49c_hear1', 'l3s49c_hear2', 'l3s49c_pig'], tap: ['l3s49c_signs1', 'l3s49c_hear1', 'l3s49c_read', 'l3s49c_hear2', 'l3s49c_say', 'l3s49c_wait', 'l3s49c_pig'], wrong: 18,
  },
];
CHAPTERS.forEach(checkChapter);

/** Stage 48 is not there yet: the first chapter opens by itself until it is linked. */
const CHAPTER_IDS = [
  ['l3s49a_intro', 'l3s49a_intro', 'l3s49a_end', ['hsk3_0166', 'hsk3_0160', 'hsk3_0062', 'hsk3_0321', 'hsk3_0177', 'hsk3_0327', 'hsk3_0003']],
  ['l3s49a_end', 'l3s49b_intro', 'l3s49b_end', ['hsk3_0396', 'hsk3_0293', 'hsk3_0483', 'hsk3_0054', 'hsk3_0057', 'hsk3_0490', 'hsk3_0491']],
  ['l3s49b_end', 'l3s49c_intro', 'l3s49c_end', ['hsk3_0438', 'hsk3_0474', 'hsk3_0218', 'hsk3_0163', 'hsk3_0196', 'hsk3_0454']],
] as const;

for (const [prev, start, end, ids] of CHAPTER_IDS) test(`${prev} leads on to ${start} -> ${end}, every word gets reading, listening and writing turns${end === 'l3s49c_end' ? ', and it replays' : ''}`, async ({ page }) => {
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
  if (end === 'l3s49c_end') {
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('l3s49a_intro');
  }
  expect(p.errors).toEqual([]);
});

for (const [step, who] of [['l3s49a_end', ['lin', 'villager']], ['l3s49b_end', ['lin', 'villager']], ['l3s49c_end', ['lin', 'villager']]] as const) test(`after a reload at ${step}, the checkpoint is still there`, async ({ page }) => {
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
  // A wrong landing sends the ferry back to its post, and the rope has to come off again.
  ['l3s49a_dock', [['hill', false], ['rope', false], ['sea', false], ['rope', false], ['duck', false], ['rope', false], ['rope', false], ['hill', true]]],
  // A working day, a sunny weekend, a wet one, a sunny one: only the wet weekend is spent at home.
  ['l3s49b_diary', [['boat', false], ['camera', false], ['home', false], ['boat', false], ['camera', false], ['home', false], ['camera', false], ['boat', true]]],
  // Where the wait begins, where it ends, and only then the bell that skips it.
  ['l3s49c_wait', [['dusk', false], ['noon', false], ['bell', false], ['dawn', false], ['dawn', false], ['noon', false], ['bell', false], ['dusk', false], ['noon', false], ['dusk', false], ['dawn', false], ['bell', true]]],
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

test('a wait that is skipped keeps its start and its end on another day', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'l3s49c_wait' });
  expect((await kept(page, 'picnic')).at.ferry_wait).toBeUndefined();
  await p.until('l3s49c_pig'); expect((await kept(page, 'picnic')).at.ferry_wait).toBe('dawn-dusk');
  await nextDay(page); expect((await kept(page, 'picnic')).at).toMatchObject({ ferry_wait: 'dawn-dusk', picnic: 'l3s49c_pig' });
  expect(p.errors).toEqual([]);
});

const READ: [string, string[]][] = [['l3s49a_read', ['boat', 'river', 'hill', 'sea']], ['l3s49b_read', ['weekend', 'jog', 'ask', 'here']], ['l3s49c_read', ['tomorrow', 'met', 'longtime']]];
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
    ['l3s49a_say', [['你们', '我们'], ['坐车', '坐船'], ['吗', '吧']], ['我们', '坐船', '吧']],
    ['l3s49a_say', [['那里的', '这里的'], ['天气', '环境'], ['不好', '很好']], ['这里的', '环境', '很好']],
    ['l3s49a_say', [['他', '我'], ['不喜欢', '喜欢'], ['这里的天气', '这里的生活']], ['我', '喜欢', '这里的生活']],
  ],
  [
    ['l3s49b_say', [['她', '我'], ['不想', '习惯'], ['晚上睡觉', '早上跑步']], ['我', '习惯', '早上跑步']],
    ['l3s49b_say', [['你', '她'], ['不', '常常'], ['去', '来']], ['她', '常常', '来']],
    ['l3s49b_say', [['我', '她'], ['不是', '总是'], ['第二个来', '第一个来']], ['她', '总是', '第一个来']],
  ],
  [
    ['l3s49c_say', [['他', '我'], ['没', '一直'], ['在跑步', '在等你']], ['我', '一直', '在等你']],
    ['l3s49c_say', [['她', '你'], ['走了', '等了'], ['很久', '多久']], ['你', '等了', '多久']],
    ['l3s49c_say', [['他们', '我们'], ['昨天', '明天'], ['跑步', '见面']], ['我们', '明天', '见面']],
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
  ['l3s49a_read', 'l3s49a_hear1', [['去看海', 'sea'], ['山很高', 'hill'], ['坐船', 'boat'], ['河里有鱼', 'river']]],
  ['l3s49a_signs', 'l3s49a_hear2', [['这里的生活', 'life'], ['环境很好', 'place'], ['请安静', 'quiet']]],
  ['l3s49b_read', 'l3s49b_hear1', [['我习惯', 'jog'], ['我常来', 'here'], ['周末见', 'weekend'], ['你平时', 'ask']]],
  ['l3s49b_signs', 'l3s49b_hear2', [['她常常来', 'often'], ['他总说', 'yes'], ['她总是', 'first']]],
  ['l3s49c_signs1', 'l3s49c_hear1', [['直到晚上', 'night'], ['一直在等', 'wait'], ['多久', 'howlong']]],
  ['l3s49c_read', 'l3s49c_hear2', [['我遇见', 'met'], ['好久不见', 'longtime'], ['明天见面', 'tomorrow']]],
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

for (const [from, step] of [['l3s49a_read', 'l3s49a_hear1'], ['l3s49a_signs', 'l3s49a_hear2'], ['l3s49a_ink2', 'l3s49a_pig'], ['l3s49b_read', 'l3s49b_hear1'], ['l3s49b_signs', 'l3s49b_hear2'], ['l3s49b_ink2', 'l3s49b_pig'], ['l3s49c_signs1', 'l3s49c_hear1'], ['l3s49c_read', 'l3s49c_hear2'], ['l3s49c_wait', 'l3s49c_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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
  ['l3s49a_intro', ['lin', 'villager']],
  ['l3s49a_dock', ['lin', 'villager']],
  ['l3s49a_end', ['lin', 'villager']],
  ['l3s49b_intro', ['lin', 'villager']],
  ['l3s49b_diary', ['lin', 'villager']],
  ['l3s49b_end', ['lin', 'villager']],
  ['l3s49c_intro', ['lin', 'villager']],
  ['l3s49c_wait', ['lin', 'villager']],
  ['l3s49c_film', ['lin', 'villager']],
  ['l3s49c_end', ['lin', 'villager']],
]);
