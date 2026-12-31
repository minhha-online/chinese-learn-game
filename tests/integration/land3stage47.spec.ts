// Stage 47, The name on the list (design/stage-47-plan.md), played in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(240_000);
const A = ['办公室', '经理', '同事', '工作日', '休假', '会议', '开会'], B = ['同意', '决定', '名单', '办', '办法', '解决', '难题'], C = ['方法', '干', '打算', '要求', '完成', '结束'];
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 47', first: 'l3s47a_intro', last: 'l3s47a_end', words: A,
    steps: ['l3s47a_teach1', 'l3s47a_read', 'l3s47a_hear1', 'l3s47a_ink1', 'l3s47a_teach2', 'l3s47a_signs', 'l3s47a_hear2', 'l3s47a_say', 'l3s47a_ink2', 'l3s47a_days', 'l3s47a_pig'],
    serve: [], lies: ['l3s47a_hear1', 'l3s47a_hear2', 'l3s47a_days', 'l3s47a_pig'], tap: ['l3s47a_read', 'l3s47a_hear1', 'l3s47a_signs', 'l3s47a_hear2', 'l3s47a_say', 'l3s47a_days', 'l3s47a_pig'], wrong: 18,
  },
  {
    n: 'the second chapter of Stage 47', first: 'l3s47b_intro', last: 'l3s47b_end', words: B,
    steps: ['l3s47b_teach1', 'l3s47b_read', 'l3s47b_hear1', 'l3s47b_ink1', 'l3s47b_teach2', 'l3s47b_signs', 'l3s47b_hear2', 'l3s47b_say', 'l3s47b_ink2', 'l3s47b_jobs', 'l3s47b_clash', 'l3s47b_pig'],
    serve: [], lies: ['l3s47b_hear1', 'l3s47b_hear2', 'l3s47b_jobs', 'l3s47b_pig'], tap: ['l3s47b_read', 'l3s47b_hear1', 'l3s47b_signs', 'l3s47b_hear2', 'l3s47b_say', 'l3s47b_jobs', 'l3s47b_clash', 'l3s47b_pig'], wrong: 18,
  },
  {
    n: 'the third chapter of Stage 47', first: 'l3s47c_intro', last: 'l3s47c_end', words: C,
    steps: ['l3s47c_teach1', 'l3s47c_signs', 'l3s47c_hear1', 'l3s47c_ink1', 'l3s47c_teach2', 'l3s47c_read', 'l3s47c_hear2', 'l3s47c_say', 'l3s47c_ink2', 'l3s47c_finish', 'l3s47c_pig', 'l3s47c_film'],
    serve: [], lies: ['l3s47c_hear1', 'l3s47c_hear2', 'l3s47c_finish', 'l3s47c_pig'], tap: ['l3s47c_signs', 'l3s47c_hear1', 'l3s47c_read', 'l3s47c_hear2', 'l3s47c_say', 'l3s47c_finish', 'l3s47c_pig'], wrong: 18,
  },
];
CHAPTERS.forEach(checkChapter);

/** Stage 46 is not there yet: the first chapter opens by itself until it is linked. */
const CHAPTER_IDS = [
  ['l3s47a_intro', 'l3s47a_intro', 'l3s47a_end', ['hsk3_0010', 'hsk3_0216', 'hsk3_0357', 'hsk3_0149', 'hsk3_0407', 'hsk3_0181', 'hsk3_0225']],
  ['l3s47a_end', 'l3s47b_intro', 'l3s47b_end', ['hsk3_0358', 'hsk3_0221', 'hsk3_0270', 'hsk3_0007', 'hsk3_0009', 'hsk3_0206', 'hsk3_0279']],
  ['l3s47b_end', 'l3s47c_intro', 'l3s47c_end', ['hsk3_0118', 'hsk3_0136', 'hsk3_0079', 'hsk3_0417', 'hsk3_0367', 'hsk3_0210']],
] as const;

for (const [prev, start, end, ids] of CHAPTER_IDS) test(`${prev} leads on to ${start} -> ${end}, every word gets reading, listening and writing turns${end === 'l3s47c_end' ? ', and it replays' : ''}`, async ({ page }) => {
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
  if (end === 'l3s47c_end') {
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('l3s47a_intro');
  }
  expect(p.errors).toEqual([]);
});

for (const [step, who] of [['l3s47a_end', ['manager', 'townclerk']], ['l3s47b_end', ['manager', 'townclerk']], ['l3s47c_end', ['manager', 'townclerk']]] as const) test(`after a reload at ${step}, the checkpoint is still there`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (let i = 0; i < 2; i++) {
    await p.wait(50); const s = await p.state(), place = s.place as unknown as Record<string, unknown>;
    expect(s.quest).toBe(step); for (const k of who) expect(place[k], k).not.toBeNull();
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  }
  expect(p.errors).toEqual([]);
});

test('the two slips: one name twice is a clash only at the same hour, and a wrong word leaves the scene as it was', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'l3s47b_clash' }), said = new Set<string>();
  for (const [n, [start, want, signs]] of ([['这里□', '有难题', ['没有名单', '没有难题']], ['这里□', '没有难题', ['有难题', '没有名单']], ['这里□', '没有难题', ['有难题', '没有办法']], ['我们得想个□', '办法', ['会议', '名单']]] as const).entries()) {
    const frame = (): Promise<string> => page.locator('#say .line').first().evaluate(e => [...e.querySelectorAll('svg.hz')].map(x => x.getAttribute('aria-label')).join(''));
    await p.wait(20); const before = await frame(); expect(before).toBe(start.replace('□', ''));
    for (const id of signs) {
      await pick(p, id); await p.wait(20); const text = await page.locator('#msg').innerHTML(); expect(text.length).toBeGreaterThan(40); said.add(text);
      await p.wait(200); expect(await frame()).toBe(before); expect((await p.state()).targets.map(t => t.id).sort()).toEqual([...signs, want].sort());
    }
    expect((await p.state()).targets.find(t => t.right)!.id).toBe(want); await pick(p, want); await p.wait(20); if (n < 3) await p.wait(220);
  }
  expect(said.size).toBe(8); expect((await p.state()).solved).toBe(true); expect(p.errors).toEqual([]);
});

/** Steps for the ear with a story of their own: the week of the office, four jobs, and the end of the meeting, which comes last. */
const ROUTES: [string, string, [string, string][], string][] = [
  ['l3s47a_ink2', 'l3s47a_days', [['星期一是工作日', 'mon'], ['经理星期三休假', 'wed'], ['我的同事星期二在办公室', 'tue'], ['会议星期五开始', 'fri']], 'tue'],
  ['l3s47b_ink2', 'l3s47b_jobs', [['老师决定看名单', 'list'], ['买水果的事，我来办', 'fruit'], ['她是客人', 'guest'], ['她来照相', 'cam']], 'guest'],
  ['l3s47c_ink2', 'l3s47c_finish', [['一个人干一件事', 'self'], ['同事打算看名单', 'check'], ['工作完成了，会议结束了', 'bell']], 'bell'],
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

/** Reading steps: a notice in Chinese only, and one of four places. */
const READ: [string, string[]][] = [['l3s47a_read', ['office', 'mate', 'work', 'boss']], ['l3s47b_read', ['agree', 'back', 'do', 'list']], ['l3s47c_read', ['need', 'done', 'plan', 'over']]];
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
    ['l3s47a_say', [['经理', '小猫'], ['不在', '在'], ['办公室吗', '饭店吗']], ['经理', '在', '办公室吗']],
    ['l3s47a_say', [['你是', '她是'], ['我的', '小猫的'], ['老师', '同事']], ['她是', '我的', '同事']],
    ['l3s47a_say', [['我们', '他们'], ['不', '在'], ['开会', '吃饭']], ['我们', '在', '开会']],
  ],
  [
    ['l3s47b_say', [['请', '别'], ['吃', '看'], ['名单', '手机']], ['请', '看', '名单']],
    ['l3s47b_say', [['这件事', '那件事'], ['你来', '我来'], ['问', '办']], ['这件事', '我来', '办']],
    ['l3s47b_say', [['他有', '我有'], ['一个', '十个'], ['苹果', '办法']], ['我有', '一个', '办法']],
  ],
  [
    ['l3s47c_say', [['小猫', '你'], ['在', '想'], ['吃什么', '干什么']], ['你', '在', '干什么']],
    ['l3s47c_say', [['你有', '谁有'], ['很多', '什么'], ['要求', '手机']], ['你有', '什么', '要求']],
    ['l3s47c_say', [['电影', '会议'], ['开始', '结束'], ['了', '吗']], ['会议', '结束', '了']],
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
  ['l3s47a_read', 'l3s47a_hear1', [['经理来了', 'boss'], ['他在办公室', 'office'], ['今天是工作日', 'work'], ['她是我的同事', 'mate']]],
  ['l3s47a_signs', 'l3s47a_hear2', [['我们在开会', 'meet'], ['我在休假', 'leave'], ['会议开始了', 'begin']]],
  ['l3s47b_read', 'l3s47b_hear1', [['请看名单', 'list'], ['我同意', 'agree'], ['这件事我来办', 'do'], ['我决定回去', 'back']]],
  ['l3s47b_signs', 'l3s47b_hear2', [['我有一个办法', 'idea'], ['这是个难题', 'hard'], ['问题解决了', 'solved']]],
  ['l3s47c_signs', 'l3s47c_hear1', [['我打算回家', 'plan'], ['这个方法很好', 'way'], ['你在干什么', 'what']]],
  ['l3s47c_read', 'l3s47c_hear2', [['我完成了作业', 'done'], ['会议结束了', 'over'], ['你有什么要求', 'need']]],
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

for (const [from, step] of [['l3s47a_read', 'l3s47a_hear1'], ['l3s47a_signs', 'l3s47a_hear2'], ['l3s47a_ink2', 'l3s47a_days'], ['l3s47a_ink2', 'l3s47a_pig'], ['l3s47b_read', 'l3s47b_hear1'], ['l3s47b_signs', 'l3s47b_hear2'], ['l3s47b_ink2', 'l3s47b_jobs'], ['l3s47b_ink2', 'l3s47b_pig'], ['l3s47c_signs', 'l3s47c_hear1'], ['l3s47c_read', 'l3s47c_hear2'], ['l3s47c_ink2', 'l3s47c_finish'], ['l3s47c_ink2', 'l3s47c_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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
  ['l3s47a_intro', ['manager', 'townclerk']], ['l3s47a_end', ['manager', 'townclerk']],
  ['l3s47b_intro', ['manager', 'townclerk']], ['l3s47b_end', ['manager', 'townclerk']],
  ['l3s47c_intro', ['manager', 'townclerk']], ['l3s47c_film', ['manager', 'townclerk']], ['l3s47c_end', ['manager', 'townclerk']],
]);
