// The race with two finish lines (design/stage-99-plan.md), played in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(240_000);
const A = ['同样', '相同', '相反', '相比', '优点', '缺点', '特点'], B = ['做法', '方式', '巧', '原来', '不如', '稍', '稍微'], C = ['完全', '仔细', '正好', '正确', '从中', '实在'];
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 99', first: 'rv_s99a_intro', last: 'rv_s99a_end', words: A,
    steps: ['rv_s99a_teach1', 'rv_s99a_signs', 'rv_s99a_hear1', 'rv_s99a_ink1', 'rv_s99a_teach2', 'rv_s99a_read', 'rv_s99a_hear2', 'rv_s99a_say', 'rv_s99a_ink2', 'rv_s99a_arrow', 'rv_s99a_pig'],
    serve: [], lies: ['rv_s99a_hear1', 'rv_s99a_hear2', 'rv_s99a_pig'], tap: ['rv_s99a_signs', 'rv_s99a_hear1', 'rv_s99a_read', 'rv_s99a_hear2', 'rv_s99a_say', 'rv_s99a_arrow', 'rv_s99a_pig'], wrong: 18,
  },
  {
    n: 'the second chapter of Stage 99', first: 'rv_s99b_intro', last: 'rv_s99b_end', words: B,
    steps: ['rv_s99b_teach1', 'rv_s99b_signs', 'rv_s99b_hear1', 'rv_s99b_ink1', 'rv_s99b_teach2', 'rv_s99b_read', 'rv_s99b_hear2', 'rv_s99b_say', 'rv_s99b_ink2', 'rv_s99b_blank', 'rv_s99b_mark', 'rv_s99b_pig'],
    serve: [], lies: ['rv_s99b_hear1', 'rv_s99b_hear2', 'rv_s99b_pig'], tap: ['rv_s99b_signs', 'rv_s99b_hear1', 'rv_s99b_read', 'rv_s99b_hear2', 'rv_s99b_say', 'rv_s99b_blank', 'rv_s99b_mark', 'rv_s99b_pig'], wrong: 18,
  },
  {
    n: 'the third chapter of Stage 99', first: 'rv_s99c_intro', last: 'rv_s99c_end', words: C,
    steps: ['rv_s99c_teach1', 'rv_s99c_signs', 'rv_s99c_hear1', 'rv_s99c_ink1', 'rv_s99c_teach2', 'rv_s99c_read', 'rv_s99c_hear2', 'rv_s99c_say', 'rv_s99c_ink2', 'rv_s99c_blank', 'rv_s99c_slot', 'rv_s99c_light', 'rv_s99c_pig'],
    serve: [], lies: ['rv_s99c_hear1', 'rv_s99c_hear2', 'rv_s99c_pig'], tap: ['rv_s99c_signs', 'rv_s99c_hear1', 'rv_s99c_read', 'rv_s99c_hear2', 'rv_s99c_say', 'rv_s99c_blank', 'rv_s99c_slot', 'rv_s99c_light', 'rv_s99c_pig'], wrong: 18,
  },
];
CHAPTERS.forEach(checkChapter);

/** Stage 98 is not linked yet: the first chapter opens by itself until it is. */
const CHAPTER_IDS = [
  ['rv_s99a_intro', 'rv_s99a_intro', 'rv_s99a_end', ['hsk4_0746', 'hsk4_0796', 'hsk4_0794', 'hsk4_0792', 'hsk4_0880', 'hsk4_0602', 'hsk4_0722']],
  ['rv_s99a_end', 'rv_s99b_intro', 'rv_s99b_end', ['hsk4_0988', 'hsk4_0192', 'hsk4_0571', 'hsk4_0893', 'hsk4_0058', 'hsk4_0631', 'hsk4_0636']],
  ['rv_s99b_end', 'rv_s99c_intro', 'rv_s99c_end', ['hsk4_0765', 'hsk4_0979', 'hsk4_0928', 'hsk4_0932', 'hsk4_0104', 'hsk4_0672']],
] as const;

for (const [prev, start, end, ids] of CHAPTER_IDS) test(`${prev} leads on to ${start} -> ${end}, every word gets reading, listening and writing turns${end === 'rv_s99c_end' ? ', and it replays' : ''}`, async ({ page }) => {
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
  if (end === 'rv_s99c_end') {
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('rv_s99a_intro');
  }
  expect(p.errors).toEqual([]);
});

for (const step of ['rv_s99a_end', 'rv_s99b_end', 'rv_s99c_end']) test(`after a reload at ${step}, the checkpoint is still there`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (let i = 0; i < 2; i++) {
    await p.wait(50); const s = await p.state(), place = s.place as unknown as Record<string, unknown>;
    expect(s.quest).toBe(step); for (const k of ['graduate', 'courier', 'nightcourier']) expect(place[k], k).not.toBeNull();
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  }
  expect(p.errors).toEqual([]);
});

/** A step that asks for no word: only one pair of charts is true, a wrong one says why, and nothing is counted. */
const TRUE: [string, string, string, string[], string, string][] = [
  // Both couriers leave from one gate.
  ['rv_s99a_ink2', 'rv_s99a_arrow', 'gate', ['gate', 'facing', 'apart'], '同样的地方', 'rv_s99a_pig'],
  // Moved a little and no more.
  ['rv_s99b_blank', 'rv_s99b_mark', 'little', ['far', 'stay', 'little'], '稍微往前', 'rv_s99b_pig'],
  // Reaching the door is not enough.
  ['rv_s99c_blank', 'rv_s99c_slot', 'box', ['door', 'box', 'window'], '放进邮箱', 'rv_s99c_light'],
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

/** Lines with a word gone: either form of “a little” fits the first. */
const CHOSEN: [string, [string, string[], string[]][]][] = [
  ['rv_s99b_blank', [['稍', ['稍微'], ['不如']], ['稍微', [], ['做法', '方式']], ['不如', [], ['方式', '做法']]]],
  ['rv_s99c_blank', [['完全', [], ['正确', '缺点']], ['仔细', [], ['从中', '特点']], ['正好', ['巧'], ['实在']], ['实在', [], ['从中', '优点']]]],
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
const READ: [string, string[]][] = [['rv_s99a_read', ['both', 'culture', 'fault']], ['rv_s99b_read', ['hold', 'park', 'shoes']], ['rv_s99c_read', ['answer', 'tired', 'learn']]];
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
    ['rv_s99a_say', [['两条路', '两个包子'], ['从同样的地方', '从相反的地方'], ['开始', '睡觉']], ['两条路', '从同样的地方', '开始']],
    ['rv_s99a_say', [['这条路', '这个包子'], ['的优点', '的缺点'], ['是快', '是好吃']], ['这条路', '的优点', '是快']],
    ['rv_s99a_say', [['那条路', '那个包子'], ['的缺点', '的优点'], ['是慢', '是甜']], ['那条路', '的缺点', '是慢']],
  ],
  [
    ['rv_s99b_say', [['我觉得', '我吃了'], ['他的做法', '他的帽子'], ['很好', '很甜']], ['我觉得', '他的做法', '很好']],
    // 稍 is as right as 稍微.
    ['rv_s99b_say', [['请', '别'], ['稍', '稍微', '一直'], ['等一下', '睡一下']], ['请', '稍微', '等一下'], ['请', '稍', '等一下']],
    ['rv_s99b_say', [['走小路', '喝小路'], ['不如', '是'], ['走大路快', '走大路慢']], ['走小路', '不如', '走大路快']],
  ],
  [
    ['rv_s99c_say', [['请', '别'], ['仔细', '马上'], ['检查这条路', '吃这条路']], ['请', '仔细', '检查这条路']],
    ['rv_s99c_say', [['我们从中', '我们在天上'], ['找到了', '吃到了'], ['正确的路', '正确的鱼']], ['我们从中', '找到了', '正确的路']],
    ['rv_s99c_say', [['这条路', '这条鱼'], ['正好', '很难'], ['到门口', '到月亮']], ['这条路', '正好', '到门口']],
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
  ['rv_s99a_signs', 'rv_s99a_hear1', [['他们的意见完全相反', 'opposite'], ['我们不要犯同样的错误', 'same'], ['相比去年', 'weather'], ['我们俩有相同的爱好', 'hobby']]],
  ['rv_s99a_read', 'rv_s99a_hear2', [['每个人都有缺点', 'fault'], ['这个城市有自己的文化特点', 'culture'], ['每个人都有自己的优点和缺点', 'both']]],
  ['rv_s99b_signs', 'rv_s99b_hear1', [['请问这里支持哪种付款方式', 'pay'], ['我觉得你的做法很对', 'method'], ['原来是你啊', 'reveal'], ['真巧', 'meet']]],
  ['rv_s99b_read', 'rv_s99b_hear2', [['这双鞋稍微有点儿小', 'shoes'], ['天气这么好', 'park'], ['请稍等一下', 'hold']]],
  ['rv_s99c_signs', 'rv_s99c_hear1', [['请仔细检查你的答案', 'check'], ['你来得正好', 'intime'], ['我完全同意你的看法', 'agree']]],
  ['rv_s99c_read', 'rv_s99c_hear2', [['这本书很好', 'learn'], ['今天加班到现在', 'tired'], ['请写出这个问题的正确答案', 'answer']]],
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

for (const [from, step] of [['rv_s99a_signs', 'rv_s99a_hear1'], ['rv_s99a_read', 'rv_s99a_hear2'], ['rv_s99a_arrow', 'rv_s99a_pig'], ['rv_s99b_signs', 'rv_s99b_hear1'], ['rv_s99b_read', 'rv_s99b_hear2'], ['rv_s99b_mark', 'rv_s99b_pig'], ['rv_s99c_signs', 'rv_s99c_hear1'], ['rv_s99c_read', 'rv_s99c_hear2'], ['rv_s99c_light', 'rv_s99c_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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

/** The same two couriers at the same door: only the hour changes, and with it the way that is right. Nobody's medal counts. */
test('rv_s99c_light: the hour changes, the couriers stay, and the written need chooses the way', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'rv_s99c_slot' });
  await p.until('rv_s99c_light'); await p.wait(40);
  const before = await kept(page, 'picnic');
  for (const [n, right] of ['day', 'lamp', 'switch'].entries()) {
    await p.wait(60); const s = await p.state(), said = new Set<string>(), place = s.place as unknown as Record<string, unknown>;
    expect(s.targets.map(t => t.id).sort()).toEqual(['day', 'gold', 'lamp', 'switch']); expect(s.targets.filter(t => t.right).map(t => t.id)).toEqual([right]);
    for (const k of ['courier', 'nightcourier']) expect(place[k], `${k}, hour ${n + 1}`).not.toBeNull();
    for (const id of ['day', 'lamp', 'switch', 'gold'].filter(i => i !== right)) { await pick(p, id); await p.wait(20); said.add(await page.locator('#msg').innerText()); await p.wait(240); expect((await p.state()).solved).toBe(false); }
    expect(said.size, `hour ${n + 1}`).toBe(3); for (const t of said) expect(t.length).toBeGreaterThan(30);
    await p.shot(`light-${n + 1}`); await pick(p, right); await p.wait(260);
  }
  expect((await p.state()).solved).toBe(true);
  const after = await kept(page, 'picnic'); expect(after.words).toEqual(before.words); expect(after.skills).toEqual(before.skills);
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
  ['rv_s99a_intro', ['graduate', 'courier', 'nightcourier']], ['rv_s99a_end', ['graduate', 'courier', 'nightcourier']],
  ['rv_s99b_intro', ['graduate', 'courier', 'nightcourier']], ['rv_s99b_end', ['graduate', 'courier', 'nightcourier']],
  ['rv_s99c_intro', ['graduate', 'courier', 'nightcourier']], ['rv_s99c_light', ['courier', 'nightcourier']], ['rv_s99c_end', ['graduate', 'courier', 'nightcourier']],
]);
