// Stage 92, A bowl for every bank (design/stage-92-plan.md), played in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(240_000);
const A = ['普通', '社会', '民族', '各地', '各', '各个', '各种'], B = ['多样', '丰富', '食品', '食堂', '食物', '提供', '缺'], C = ['缺少', '适合', '适应', '起到', '省', '有着'];
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 92', first: 'rv_s92a_intro', last: 'rv_s92a_end', words: A,
    steps: ['rv_s92a_teach1', 'rv_s92a_signs', 'rv_s92a_hear1', 'rv_s92a_ink1', 'rv_s92a_teach2', 'rv_s92a_read', 'rv_s92a_hear2', 'rv_s92a_say', 'rv_s92a_ink2', 'rv_s92a_homes', 'rv_s92a_seats', 'rv_s92a_pig'],
    serve: [], lies: ['rv_s92a_hear1', 'rv_s92a_hear2', 'rv_s92a_homes', 'rv_s92a_pig'], tap: ['rv_s92a_signs', 'rv_s92a_hear1', 'rv_s92a_read', 'rv_s92a_hear2', 'rv_s92a_say', 'rv_s92a_homes', 'rv_s92a_seats', 'rv_s92a_pig'], wrong: 18,
  },
  {
    n: 'the second chapter of Stage 92', first: 'rv_s92b_intro', last: 'rv_s92b_end', words: B,
    steps: ['rv_s92b_teach1', 'rv_s92b_signs', 'rv_s92b_hear1', 'rv_s92b_ink1', 'rv_s92b_teach2', 'rv_s92b_read', 'rv_s92b_hear2', 'rv_s92b_say', 'rv_s92b_ink2', 'rv_s92b_list', 'rv_s92b_pockets', 'rv_s92b_tray', 'rv_s92b_pig'],
    serve: [], lies: ['rv_s92b_hear1', 'rv_s92b_hear2', 'rv_s92b_pockets', 'rv_s92b_pig'], tap: ['rv_s92b_signs', 'rv_s92b_hear1', 'rv_s92b_read', 'rv_s92b_hear2', 'rv_s92b_say', 'rv_s92b_list', 'rv_s92b_pockets', 'rv_s92b_tray', 'rv_s92b_pig'], wrong: 18,
  },
  {
    n: 'the third chapter of Stage 92', first: 'rv_s92c_intro', last: 'rv_s92c_end', words: C,
    steps: ['rv_s92c_teach1', 'rv_s92c_signs', 'rv_s92c_hear1', 'rv_s92c_ink1', 'rv_s92c_teach2', 'rv_s92c_read', 'rv_s92c_hear2', 'rv_s92c_say', 'rv_s92c_ink2', 'rv_s92c_first', 'rv_s92c_route', 'rv_s92c_holes', 'rv_s92c_again', 'rv_s92c_pig', 'rv_s92c_film'],
    serve: [], lies: ['rv_s92c_hear1', 'rv_s92c_hear2', 'rv_s92c_route', 'rv_s92c_pig'], tap: ['rv_s92c_signs', 'rv_s92c_hear1', 'rv_s92c_read', 'rv_s92c_hear2', 'rv_s92c_say', 'rv_s92c_first', 'rv_s92c_route', 'rv_s92c_holes', 'rv_s92c_again', 'rv_s92c_pig'], wrong: 18,
  },
];
CHAPTERS.forEach(checkChapter);

/** Stage 91 is not linked yet: the first chapter opens by itself until it is. */
const CHAPTER_IDS = [
  ['rv_s92a_intro', 'rv_s92a_intro', 'rv_s92a_end', ['hsk4_0560', 'hsk4_0637', 'hsk4_0510', 'hsk4_0242', 'hsk4_0240', 'hsk4_0243', 'hsk4_0248']],
  ['rv_s92a_end', 'rv_s92b_intro', 'rv_s92b_end', ['hsk4_0179', 'hsk4_0201', 'hsk4_0661', 'hsk4_0666', 'hsk4_0669', 'hsk4_0727', 'hsk4_0601']],
  ['rv_s92b_end', 'rv_s92c_intro', 'rv_s92c_end', ['hsk4_0603', 'hsk4_0656', 'hsk4_0670', 'hsk4_0575', 'hsk4_0642', 'hsk4_0891']],
] as const;

for (const [prev, start, end, ids] of CHAPTER_IDS) test(`${prev} leads on to ${start} -> ${end}, every word gets reading, listening and writing turns${end === 'rv_s92c_end' ? ', and it replays' : ''}`, async ({ page }) => {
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
  if (end === 'rv_s92c_end') {
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('rv_s92a_intro');
  }
  expect(p.errors).toEqual([]);
});

for (const [step, who] of [['rv_s92a_end', ['cook']], ['rv_s92b_end', ['cook']], ['rv_s92c_end', ['cook']]] as const) test(`after a reload at ${step}, the checkpoint is still there`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (let i = 0; i < 2; i++) {
    await p.wait(50); const s = await p.state(), place = s.place as unknown as Record<string, unknown>;
    expect(s.quest).toBe(step); for (const k of who) expect(place[k], k).not.toBeNull();
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  }
  expect(p.errors).toEqual([]);
});

/** Each line names one of four: whose home, which pocket of the tray, and which stop of the delivery cart. */
const ROUTES: [string, string, [string, string][], string][] = [
  ['rv_s92a_ink2', 'rv_s92a_homes', [['我的家乡在海边', 'sea'], ['河边一个普通的小村', 'river'], ['我住在山上', 'hill'], ['我在大城市工作', 'city']], 'city'],
  ['rv_s92b_list', 'rv_s92b_pockets', [['缺鸡蛋，不缺菜', 'egg'], ['米不够', 'rice'], ['提供一些牛奶', 'milk'], ['需要水果', 'fruit']], 'fruit'],
  ['rv_s92c_first', 'rv_s92c_route', [['送到门口最适合', 'gate'], ['请送到学校', 'school'], ['请在桥边等', 'bridge'], ['老城有着很多小饭馆', 'town']], 'town'],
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
  ['rv_s92a_homes', 'rv_s92a_seats', 'fishhill', ['fishsea', 'noodlehill', 'fishhill'], '别只看碗，要问问人', 'rv_s92a_pig'],
  ['rv_s92b_pockets', 'rv_s92b_tray', 'rice', ['rice', 'soup', 'fish'], '食物都到了', 'rv_s92b_pig'],
  ['rv_s92c_ink2', 'rv_s92c_first', 'one', ['twelve', 'one', 'three'], '一点送饭最适合', 'rv_s92c_route'],
  ['rv_s92c_holes', 'rv_s92c_again', 'eleven', ['one', 'eleven', 'twelve'], '每家的时间都不同', 'rv_s92c_pig'],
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

/** The hour that was right for the first household is wrong for the second one. */
test('the second household has another hour than the first', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'rv_s92c_ink2' }), right: string[] = [];
  for (const step of ['rv_s92c_first', 'rv_s92c_again']) { await p.until(step); await p.wait(40); right.push((await p.state()).targets.find(t => t.right)!.id); }
  expect(right).toEqual(['one', 'eleven']);
  expect((await p.state()).targets.find(t => t.id === 'one')!.right).toBe(false);
  await pick(p, 'one'); await p.wait(20); expect((await p.state()).solved).toBe(false); expect(p.errors).toEqual([]);
});

/** Steps that finish a sentence about a scene: the shopping list, and the delivery plan. */
const CHOSEN: [string, [string, string[], string[]][]][] = [
  ['rv_s92b_list', [['食物', [], ['食堂', '提供']], ['提供', [], ['缺', '食品']], ['缺', [], ['丰富', '食物']]]],
  ['rv_s92c_holes', [['缺少', [], ['适合', '适应']], ['适应', [], ['适合', '缺少']], ['起到', [], ['适应', '省']], ['有着', [], ['起到', '适合']]]],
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
const READ: [string, string[]][] = [['rv_s92a_read', ['study', 'fruit', 'meeting']], ['rv_s92b_read', ['fridge', 'worker', 'hotel']], ['rv_s92c_read', ['old', 'view', 'sport']]];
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
    ['rv_s92a_say', [['欢迎', '忘记'], ['各地的', '月亮的'], ['朋友', '面条儿']], ['欢迎', '各地的', '朋友']],
    ['rv_s92a_say', [['各个', '半个'], ['家庭', '饺子'], ['都来了', '都丢了']], ['各个', '家庭', '都来了']],
    ['rv_s92a_say', [['我们做了', '我们忘了'], ['各种', '半个'], ['菜', '椅子']], ['我们做了', '各种', '菜']],
  ],
  [
    ['rv_s92b_say', [['食堂', '动物园'], ['提供', '忘记了'], ['午饭', '帽子']], ['食堂', '提供', '午饭']],
    ['rv_s92b_say', [['厨房', '月亮'], ['还缺', '不要'], ['鸡蛋', '沙发']], ['厨房', '还缺', '鸡蛋']],
    ['rv_s92b_say', [['这里的', '梦里的'], ['食物', '裙子'], ['很丰富', '很害怕']], ['这里的', '食物', '很丰富']],
  ],
  [
    ['rv_s92c_say', [['这个时间', '这只小狗'], ['适合', '害怕'], ['老人', '西瓜']], ['这个时间', '适合', '老人']],
    ['rv_s92c_say', [['我们', '小猫'], ['缺少', '吃了'], ['一张地图', '一条裙子']], ['我们', '缺少', '一张地图']],
    ['rv_s92c_say', [['大家', '小鱼'], ['都适应了', '都丢了'], ['新时间', '新帽子']], ['大家', '都适应了', '新时间']],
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
  ['rv_s92a_signs', 'rv_s92a_hear1', [['一个普通的学生', 'student'], ['很多不同的民族', 'peoples'], ['各地的特色小吃', 'snacks'], ['适应了社会生活', 'society']]],
  ['rv_s92a_read', 'rv_s92a_hear2', [['各个部门都在忙着开会', 'meeting'], ['各种各样的水果', 'fruit'], ['各国的学生', 'study']]],
  ['rv_s92b_signs', 'rv_s92b_hear1', [['内容非常丰富', 'book'], ['学校食堂吃饭', 'lunch'], ['种类很多样', 'food'], ['注意看生产日期', 'date']]],
  ['rv_s92b_read', 'rv_s92b_hear2', [['提供免费早餐', 'hotel'], ['很缺有经验的人', 'worker'], ['冰箱里的食物', 'fridge']]],
  ['rv_s92c_signs', 'rv_s92c_hear1', [['适应了新城市的生活', 'newcity'], ['缺少一些重要的资料', 'plan'], ['非常适合跑步', 'shoes']]],
  ['rv_s92c_read', 'rv_s92c_hear2', [['这个省的风景', 'view'], ['对健康起到很大作用', 'sport'], ['有着很长的历史', 'old']]],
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

for (const [from, step] of [['rv_s92a_signs', 'rv_s92a_hear1'], ['rv_s92a_read', 'rv_s92a_hear2'], ['rv_s92a_ink2', 'rv_s92a_homes'], ['rv_s92a_seats', 'rv_s92a_pig'], ['rv_s92b_signs', 'rv_s92b_hear1'], ['rv_s92b_read', 'rv_s92b_hear2'], ['rv_s92b_list', 'rv_s92b_pockets'], ['rv_s92b_tray', 'rv_s92b_pig'], ['rv_s92c_signs', 'rv_s92c_hear1'], ['rv_s92c_read', 'rv_s92c_hear2'], ['rv_s92c_first', 'rv_s92c_route'], ['rv_s92c_again', 'rv_s92c_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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
  ['rv_s92a_intro', ['cook']], ['rv_s92a_end', ['cook']],
  ['rv_s92b_intro', ['cook']], ['rv_s92b_end', ['cook']],
  ['rv_s92c_intro', ['cook']], ['rv_s92c_film', ['cook']], ['rv_s92c_end', ['cook']],
]);
