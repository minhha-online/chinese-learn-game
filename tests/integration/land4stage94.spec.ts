// The two ends of a letter (design/stage-94-plan.md), played in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(240_000);
const A = ['男士', '男性', '女性', '性别', '性格', '害羞', '脾气'], B = ['耐心', '态度', '友好', '友情', '友谊', '熟', '熟悉'], C = ['互相', '相互', '对方', '心情', '内心', '感情'];
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 94', first: 'rv_s94a_intro', last: 'rv_s94a_end', words: A,
    steps: ['rv_s94a_teach1', 'rv_s94a_signs', 'rv_s94a_hear1', 'rv_s94a_ink1', 'rv_s94a_teach2', 'rv_s94a_read', 'rv_s94a_hear2', 'rv_s94a_say', 'rv_s94a_ink2', 'rv_s94a_directory', 'rv_s94a_pig'],
    serve: [], lies: ['rv_s94a_hear1', 'rv_s94a_hear2', 'rv_s94a_pig'], tap: ['rv_s94a_signs', 'rv_s94a_hear1', 'rv_s94a_read', 'rv_s94a_hear2', 'rv_s94a_say', 'rv_s94a_directory', 'rv_s94a_pig'], wrong: 18,
  },
  {
    n: 'the second chapter of Stage 94', first: 'rv_s94b_intro', last: 'rv_s94b_end', words: B,
    steps: ['rv_s94b_teach1', 'rv_s94b_signs', 'rv_s94b_hear1', 'rv_s94b_ink1', 'rv_s94b_teach2', 'rv_s94b_read', 'rv_s94b_hear2', 'rv_s94b_say', 'rv_s94b_reply', 'rv_s94b_ink2', 'rv_s94b_pig', 'rv_s94b_envelope'],
    serve: [], lies: ['rv_s94b_hear1', 'rv_s94b_hear2', 'rv_s94b_pig'], tap: ['rv_s94b_signs', 'rv_s94b_hear1', 'rv_s94b_read', 'rv_s94b_hear2', 'rv_s94b_say', 'rv_s94b_reply', 'rv_s94b_pig', 'rv_s94b_envelope'], wrong: 18,
  },
  {
    n: 'the third chapter of Stage 94', first: 'rv_s94c_intro', last: 'rv_s94c_end', words: C,
    steps: ['rv_s94c_teach1', 'rv_s94c_signs', 'rv_s94c_hear1', 'rv_s94c_ink1', 'rv_s94c_teach2', 'rv_s94c_read', 'rv_s94c_hear2', 'rv_s94c_say', 'rv_s94c_mutual', 'rv_s94c_ink2', 'rv_s94c_blank', 'rv_s94c_pig', 'rv_s94c_thought'],
    serve: [], lies: ['rv_s94c_hear1', 'rv_s94c_hear2', 'rv_s94c_pig'], tap: ['rv_s94c_signs', 'rv_s94c_hear1', 'rv_s94c_read', 'rv_s94c_hear2', 'rv_s94c_say', 'rv_s94c_mutual', 'rv_s94c_blank', 'rv_s94c_pig'], wrong: 18,
  },
];
CHAPTERS.forEach(checkChapter);

/** Stage 93 is not linked yet: the first chapter opens by itself until it is. */
const CHAPTER_IDS = [
  ['rv_s94a_intro', 'rv_s94a_intro', 'rv_s94a_end', ['hsk4_0522', 'hsk4_0525', 'hsk4_0538', 'hsk4_0817', 'hsk4_0820', 'hsk4_0282', 'hsk4_0554']],
  ['rv_s94a_end', 'rv_s94b_intro', 'rv_s94b_end', ['hsk4_0519', 'hsk4_0713', 'hsk4_0881', 'hsk4_0884', 'hsk4_0889', 'hsk4_0686', 'hsk4_0698']],
  ['rv_s94b_end', 'rv_s94c_intro', 'rv_s94c_end', ['hsk4_0317', 'hsk4_0795', 'hsk4_0170', 'hsk4_0824', 'hsk4_0528', 'hsk4_0230']],
] as const;

for (const [prev, start, end, ids] of CHAPTER_IDS) test(`${prev} leads on to ${start} -> ${end}, every word gets reading, listening and writing turns${end === 'rv_s94c_end' ? ', and it replays' : ''}`, async ({ page }) => {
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
  if (end === 'rv_s94c_end') {
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('rv_s94a_intro');
  }
  expect(p.errors).toEqual([]);
});

for (const step of ['rv_s94a_end', 'rv_s94b_end', 'rv_s94c_end']) test(`after a reload at ${step}, the checkpoint is still there`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (let i = 0; i < 2; i++) {
    await p.wait(50); const s = await p.state(), place = s.place as unknown as Record<string, unknown>;
    expect(s.quest).toBe(step); for (const k of ['postlady', 'announcer']) expect(place[k], k).not.toBeNull();
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  }
  expect(p.errors).toEqual([]);
});

/** A step that asks for no word: only one pair of charts is true, a wrong one says why, and nothing is counted. */
const TRUE: [string, string, string, string[], string, string][] = [
  ['rv_s94a_ink2', 'rv_s94a_directory', 'right', ['look', 'right', 'swap'], '自己怎么说', 'rv_s94a_pig'],
  // A patient reply says it slowly and does not snap.
  ['rv_s94b_say', 'rv_s94b_reply', 'slow', ['cross', 'slow', 'off'], '慢慢说', 'rv_s94b_ink2'],
  ['rv_s94b_pig', 'rv_s94b_envelope', 'well', ['city', 'well', 'sea'], '合在一起', 'rv_s94b_end'],
  // Letters that go only one way are no exchange.
  ['rv_s94c_say', 'rv_s94c_mutual', 'both', ['oneway', 'both', 'none'], '才是互相', 'rv_s94c_ink2'],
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

/** Lines with a word gone: either adverb of “each other” fits the first. */
const CHOSEN: [string, [string, string[], string[]][]][] = [
  ['rv_s94c_blank', [['互相', ['相互'], ['对方']], ['对方', [], ['内心', '互相']], ['心情', [], ['感情', '性别']]]],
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
const READ: [string, string[]][] = [['rv_s94a_read', ['nature', 'temper', 'shy']], ['rv_s94b_read', ['treasure', 'close', 'strange']], ['rv_s94c_read', ['mood', 'inner', 'feel']]];
for (const [step, want] of READ) test(`${step}: each notice fits one of the four places, and a wrong one says why`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  await p.wait(40); await pick(p, want[1]); await p.wait(20);
  expect(await p.state()).toMatchObject({ solved: false, miss: 1 }); expect((await page.locator('#msg').innerText()).length).toBeGreaterThan(20);
  for (const id of want) { await p.wait(230); const s = await p.state(); expect(s.targets.length).toBe(id === want[0] ? s.targets.length : 4); expect(s.targets.find(t => t.right)!.id).toBe(id); await pick(p, id); }
  await p.wait(20); expect((await p.state()).solved).toBe(true); expect(p.errors).toEqual([]);
});

/** Order-building steps: every wrong combination gets its own distinct gag, only the right order advances. A third list is what is as right as the wanted one. */
const BUILT: [string, string[][], string[], string[]?][][] = [
  [
    ['rv_s94a_say', [['请告诉我', '请喂小猫'], ['你的', '鱼的'], ['性别', '帽子']], ['请告诉我', '你的', '性别']],
    ['rv_s94a_say', [['我的性格', '我的帽子'], ['有点儿', '不是'], ['害羞', '好吃']], ['我的性格', '有点儿', '害羞']],
    ['rv_s94a_say', [['那位男士', '那只小猫'], ['脾气', '帽子'], ['很好', '很甜']], ['那位男士', '脾气', '很好']],
  ],
  [
    ['rv_s94b_say', [['他对我们', '小猫对鱼'], ['很', '不'], ['友好', '好吃']], ['他对我们', '很', '友好']],
    ['rv_s94b_say', [['我和她', '我和鱼'], ['很', '要'], ['熟', '睡']], ['我和她', '很', '熟']],
    ['rv_s94b_say', [['请', '别'], ['耐心', '生气'], ['一点儿', '一天']], ['请', '耐心', '一点儿']],
  ],
  [
    // 相互 is as right as 互相.
    ['rv_s94c_say', [['我们', '一个人'], ['互相', '相互', '从来不'], ['写信', '睡觉']], ['我们', '互相', '写信'], ['我们', '相互', '写信']],
    ['rv_s94c_say', [['请把信', '请把鱼'], ['交给', '扔给'], ['对方', '小猫']], ['请把信', '交给', '对方']],
    ['rv_s94c_say', [['那时', '明天'], ['她的心情', '猫的帽子'], ['很不好', '很好吃']], ['那时', '她的心情', '很不好']],
  ],
];
for (const rounds of BUILT) test(`${rounds[0][0]}: every wrong order is answered in its own way, and only the right one goes on`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: rounds[0][0] });
  for (const [r, [, rows, want, also]] of rounds.entries()) {
    const told = new Set<string>(), all = rows.reduce<string[][]>((l, row) => l.flatMap(x => row.map(y => [...x, y])), [[]]).filter(x => x.join() !== want.join() && x.join() !== also?.join());
    await p.wait(230);
    // Where two orders are right, the other one is the one built.
    const good = also ?? want;
    for (const picks of [...all, good]) {
      await p.wait(20); for (const id of picks) await pick(p, id);
      const s = await p.state();
      if (picks === good) { expect(s.solved).toBe(r === rounds.length - 1); break; }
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
  ['rv_s94a_signs', 'rv_s94a_hear1', [['这个活动欢迎男性朋友参加', 'male'], ['请在这张表上填写您的姓名和性别', 'gender'], ['那位男士是我们的新经理', 'man'], ['这家公司有很多女性员工', 'female']]],
  ['rv_s94a_read', 'rv_s94a_hear2', [['小女孩见到陌生人有点儿害羞', 'shy'], ['我的新朋友性格非常开朗', 'nature'], ['我爸爸的脾气非常好', 'temper']]],
  ['rv_s94b_signs', 'rv_s94b_hear1', [['这座城市的人民对游客非常友好', 'friendly'], ['老师非常有耐心', 'patient'], ['真正的友情不会因为距离而改变', 'friend'], ['她的工作态度非常认真', 'attitude']]],
  ['rv_s94b_read', 'rv_s94b_hear2', [['我和他认识很多年了，已经很熟了', 'close'], ['我对这个城市还不太熟悉', 'strange'], ['我们要珍惜彼此之间宝贵的友谊', 'treasure']]],
  ['rv_s94c_signs', 'rv_s94c_hear1', [['我们已经把合同发给对方了', 'other'], ['同学之间应该相互帮助', 'classmate'], ['好朋友应该互相帮助', 'mutual']]],
  ['rv_s94c_read', 'rv_s94c_hear2', [['他虽然没说，但内心很高兴', 'inner'], ['他们俩认识很多年了，感情很好', 'feel'], ['今天考试考得不错，我心情特别好', 'mood']]],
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

for (const [from, step] of [['rv_s94a_signs', 'rv_s94a_hear1'], ['rv_s94a_read', 'rv_s94a_hear2'], ['rv_s94a_directory', 'rv_s94a_pig'], ['rv_s94b_signs', 'rv_s94b_hear1'], ['rv_s94b_read', 'rv_s94b_hear2'], ['rv_s94b_ink2', 'rv_s94b_pig'], ['rv_s94c_signs', 'rv_s94c_hear1'], ['rv_s94c_read', 'rv_s94c_hear2'], ['rv_s94c_blank', 'rv_s94c_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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
  ['rv_s94a_intro', ['postlady', 'announcer']], ['rv_s94a_end', ['postlady', 'announcer']],
  ['rv_s94b_intro', ['postlady', 'announcer']], ['rv_s94b_end', ['postlady', 'announcer']],
  ['rv_s94c_intro', ['postlady', 'announcer']], ['rv_s94c_thought', ['postlady', 'announcer']], ['rv_s94c_end', ['postlady', 'announcer']],
]);
