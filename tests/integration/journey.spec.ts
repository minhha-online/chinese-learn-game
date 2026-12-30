// Stage 27, Ten thousand journeys (design/stage-27-plan.md), played in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(240_000);
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 27', first: 'ja_intro', last: 'ja_end', words: ['鸟', '飞', '晴', '阴', '运动', '游', '游泳', '爱好'],
    steps: ['ja_teach1', 'ja_fly', 'ja_hear1', 'ja_ink1', 'ja_teach2', 'ja_signs', 'ja_hear2', 'ja_say', 'ja_ink2', 'ja_pig'],
    serve: [], lies: ['ja_hear1', 'ja_hear2', 'ja_pig'], tap: ['ja_fly', 'ja_hear1', 'ja_signs', 'ja_hear2', 'ja_say', 'ja_pig'], wrong: 18,
  },
  {
    n: 'the second chapter of Stage 27', first: 'jb_intro', last: 'jb_end', words: ['旅游', '外国', '出国', '机场', '机票', '门票'],
    steps: ['jb_teach1', 'jb_signs1', 'jb_hear1', 'jb_ink1', 'jb_teach2', 'jb_tickets', 'jb_hear2', 'jb_say', 'jb_ink2', 'jb_pig'],
    serve: [], lies: ['jb_hear1', 'jb_hear2', 'jb_pig'], tap: ['jb_signs1', 'jb_hear1', 'jb_tickets', 'jb_hear2', 'jb_say', 'jb_pig'], wrong: 18,
  },
  {
    n: 'the third chapter of Stage 27', first: 'jc_intro', last: 'jc_end', words: ['上网', '网上', '万', '没意思', '有意思', '跳舞'],
    steps: ['jc_teach1', 'jc_count', 'jc_signs1', 'jc_hear1', 'jc_ink1', 'jc_teach2', 'jc_like', 'jc_signs2', 'jc_hear2', 'jc_say', 'jc_ink2', 'jc_play', 'jc_pig', 'jc_film'],
    serve: [], lies: ['jc_hear1', 'jc_hear2', 'jc_pig'], tap: ['jc_signs1', 'jc_hear1', 'jc_signs2', 'jc_hear2', 'jc_say', 'jc_pig'], wrong: 18,
  },
];
CHAPTERS.forEach(checkChapter);

/** Stage 26 is not there yet: the first chapter opens by itself until it is linked. */
const CHAPTER_IDS = [
  ['ja_intro', 'ja_intro', 'ja_end', ['hsk2_0109', 'hsk2_0039', 'hsk2_0117', 'hsk2_0171', 'hsk2_0183', 'hsk2_0175', 'hsk2_0180', 'hsk2_0002']],
  ['ja_end', 'jb_intro', 'jb_end', ['hsk2_0094', 'hsk2_0144', 'hsk2_0018', 'hsk2_0064', 'hsk2_0072', 'hsk2_0100']],
  ['jb_end', 'jc_intro', 'jc_end', ['hsk2_0126', 'hsk2_0150', 'hsk2_0147', 'hsk2_0097', 'hsk2_0177', 'hsk2_0142']],
] as const;

for (const [prev, start, end, ids] of CHAPTER_IDS) test(`${prev} leads on to ${start} -> ${end}, every word gets reading, listening and writing turns${end === 'jc_end' ? ', and it replays' : ''}`, async ({ page }) => {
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
  if (end === 'jc_end') {
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('ja_intro');
  }
  expect(p.errors).toEqual([]);
});

for (const [step, who] of [['ja_end', ['an', 'swimmer']], ['jb_end', ['an', 'sister']], ['jc_end', ['an', 'sister']]] as const) test(`after a reload at ${step}, the checkpoint is still there`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (let i = 0; i < 2; i++) {
    await p.wait(50); const s = await p.state(), place = s.place as unknown as Record<string, unknown>;
    expect(s.quest).toBe(step); for (const k of who) expect(place[k], k).not.toBeNull();
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  }
  expect(p.errors).toEqual([]);
});

test('either opinion of the dance is fine, and costs nothing', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'jc_like' }); await p.wait(40);
  const texts = new Set([await panel(page)]);
  for (const key of ['Digit1', 'Digit2', 'Digit1']) { await p.key(key, 5); texts.add(await panel(page)); }
  expect(texts.size).toBe(3); expect((await p.state()).miss).toBe(0);
  await p.until('jc_signs2', 3); expect(p.errors).toEqual([]);
});

for (const lang of ['vi', 'en']) test(`every button of the opinion fits on a phone (${lang})`, async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 780 });
  const p = await visit(page, 'picnic-beginner', { step: 'jc_like', query: `render=cheap&lang=${lang}` }); await p.wait(40);
  const buttons = page.locator('#btns button'); expect(await buttons.count()).toBeGreaterThanOrEqual(4);
  for (const b of await buttons.all()) await expect(b).toBeInViewport({ ratio: 1 });
  expect(p.errors).toEqual([]);
});

test('only the whole clip leads on, and a short one costs nothing', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'jc_play' }); await p.wait(40);
  for (const id of ['cut', 'cutb']) { await pick(p, id); await p.wait(30); expect(await p.state()).toMatchObject({ solved: false, miss: 0 }); expect((await page.locator('#msg').innerText()).length).toBeGreaterThan(20); }
  await pick(p, 'whole'); await p.wait(20); expect(await p.state()).toMatchObject({ solved: true, miss: 0 });
  expect(p.errors).toEqual([]);
});

test('the counter turns to 10,000 once', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'jc_count' }); await p.wait(40);
  await pick(p, 'count'); await p.wait(20); const s = await p.state();
  expect(s).toMatchObject({ solved: true, miss: 0 }); expect(s.targets.length).toBe(0); expect(p.errors).toEqual([]);
});

/** Reading steps: a notice in Chinese only, and one of four places. */
const READ: [string, string[]][] = [['ja_fly', ['sunny', 'bird', 'cloudy', 'off']], ['jb_tickets', ['cinema', 'gate', 'dash', 'port']]];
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
    ['ja_say', [['你的', '他的'], ['爱好', '书'], ['是什么', '在哪儿']], ['你的', '爱好', '是什么']],
    ['ja_say', [['鱼', '她'], ['会', '不会'], ['飞', '游泳']], ['她', '会', '游泳']],
    ['ja_say', [['请', '不要'], ['给我', '给鱼'], ['票', '水']], ['请', '给我', '票']],
  ],
  [
    ['jb_say', [['她', '你'], ['去外国', '去水里'], ['旅游了吗', '工作了吗']], ['你', '去外国', '旅游了吗']],
    ['jb_say', [['我们', '他们'], ['坐飞机', '坐公交车'], ['回家', '出国']], ['我们', '坐公交车', '回家']],
    ['jb_say', [['我要买', '我要卖'], ['机票', '门票']], ['我要买', '门票']],
  ],
  [
    ['jc_say', [['我们上网', '我们上车'], ['卖', '找'], ['电影吧', '小猫吧']], ['我们上网', '找', '电影吧']],
    ['jc_say', [['他们', '我们'], ['跳舞', '睡觉'], ['吗', '吧']], ['我们', '跳舞', '吧']],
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
  ['ja_fly', 'ja_hear1', [['阴天', 'cloudy'], ['飞走了', 'off'], ['晴天', 'sunny']]],
  ['ja_signs', 'ja_hear2', [['唱歌', 'sing'], ['鱼在水里游', 'fish'], ['跑步', 'run'], ['会游泳', 'swim']]],
  ['jb_signs1', 'jb_hear1', [['出国', 'leave'], ['旅游', 'tour'], ['在外国', 'abroad']]],
  ['jb_tickets', 'jb_hear2', [['买了机票', 'fly'], ['去机场', 'port'], ['买门票', 'door']]],
  ['jc_signs1', 'jc_hear1', [['网上', 'shop'], ['一万元', 'wan'], ['上网', 'cats']]],
  ['jc_signs2', 'jc_hear2', [['跳舞', 'dance'], ['没意思', 'dull'], ['有意思', 'fun']]],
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

for (const [from, step] of [['ja_fly', 'ja_hear1'], ['ja_signs', 'ja_hear2'], ['ja_ink2', 'ja_pig'], ['jb_signs1', 'jb_hear1'], ['jb_tickets', 'jb_hear2'], ['jb_ink2', 'jb_pig'], ['jc_signs1', 'jc_hear1'], ['jc_signs2', 'jc_hear2'], ['jc_play', 'jc_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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
  ['ja_intro', ['an', 'eater']], ['ja_end', ['an', 'swimmer', 'eater']],
  ['jb_intro', ['an', 'eater']], ['jb_end', ['an', 'sister', 'eater']],
  ['jc_intro', ['an', 'sister', 'eater']], ['jc_like', ['sister', 'eater']], ['jc_film', ['an', 'sister']], ['jc_end', ['an', 'sister', 'eater']],
]);
