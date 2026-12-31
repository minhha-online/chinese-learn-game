// Stage 86, A forest on the wire (design/stage-86-plan.md), played in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(240_000);
const A = ['大自然', '自然', '森林', '树林', '棵', '植物', '叶子'], B = ['种:hsk4_0954', '鲜花', '保护', '身', '活', '生命', '死'], C = ['落', '光', '亮', '吸引', '少见', '多数'];
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 86', first: 'rv_s86a_intro', last: 'rv_s86a_end', words: A,
    steps: ['rv_s86a_teach1', 'rv_s86a_signs', 'rv_s86a_hear1', 'rv_s86a_ink1', 'rv_s86a_teach2', 'rv_s86a_read', 'rv_s86a_hear2', 'rv_s86a_say', 'rv_s86a_ink2', 'rv_s86a_leaf', 'rv_s86a_count', 'rv_s86a_pig'],
    serve: [], lies: ['rv_s86a_hear1', 'rv_s86a_hear2', 'rv_s86a_leaf', 'rv_s86a_pig'], tap: ['rv_s86a_signs', 'rv_s86a_hear1', 'rv_s86a_read', 'rv_s86a_hear2', 'rv_s86a_say', 'rv_s86a_leaf', 'rv_s86a_count', 'rv_s86a_pig'], wrong: 18,
  },
  {
    n: 'the second chapter of Stage 86', first: 'rv_s86b_intro', last: 'rv_s86b_end', words: B,
    steps: ['rv_s86b_teach1', 'rv_s86b_signs', 'rv_s86b_hear1', 'rv_s86b_ink1', 'rv_s86b_teach2', 'rv_s86b_read', 'rv_s86b_hear2', 'rv_s86b_say', 'rv_s86b_ink2', 'rv_s86b_twins', 'rv_s86b_rules', 'rv_s86b_branch', 'rv_s86b_pig'],
    serve: [], lies: ['rv_s86b_hear1', 'rv_s86b_hear2', 'rv_s86b_pig'], tap: ['rv_s86b_signs', 'rv_s86b_hear1', 'rv_s86b_read', 'rv_s86b_hear2', 'rv_s86b_say', 'rv_s86b_twins', 'rv_s86b_rules', 'rv_s86b_branch', 'rv_s86b_pig'], wrong: 18,
  },
  {
    n: 'the third chapter of Stage 86', first: 'rv_s86c_intro', last: 'rv_s86c_end', words: C,
    steps: ['rv_s86c_teach1', 'rv_s86c_signs', 'rv_s86c_hear1', 'rv_s86c_ink1', 'rv_s86c_teach2', 'rv_s86c_read', 'rv_s86c_hear2', 'rv_s86c_say', 'rv_s86c_ink2', 'rv_s86c_shapes', 'rv_s86c_days', 'rv_s86c_sun', 'rv_s86c_pig', 'rv_s86c_film'],
    serve: [], lies: ['rv_s86c_hear1', 'rv_s86c_hear2', 'rv_s86c_shapes', 'rv_s86c_pig'], tap: ['rv_s86c_signs', 'rv_s86c_hear1', 'rv_s86c_read', 'rv_s86c_hear2', 'rv_s86c_say', 'rv_s86c_shapes', 'rv_s86c_days', 'rv_s86c_sun', 'rv_s86c_pig'], wrong: 18,
  },
];
CHAPTERS.forEach(checkChapter);

/** Stage 85 is not linked yet: the first chapter opens by itself until it is. */
const CHAPTER_IDS = [
  ['rv_s86a_intro', 'rv_s86a_intro', 'rv_s86a_end', ['hsk4_0144', 'hsk4_0977', 'hsk4_0626', 'hsk4_0690', 'hsk4_0425', 'hsk4_0951', 'hsk4_0861']],
  ['rv_s86a_end', 'rv_s86b_intro', 'rv_s86b_end', ['hsk4_0954', 'hsk4_0798', 'hsk4_0015', 'hsk4_0638', 'hsk4_0307', 'hsk4_0644', 'hsk4_0700']],
  ['rv_s86b_end', 'rv_s86c_intro', 'rv_s86c_end', ['hsk4_0489', 'hsk4_0265', 'hsk4_0463', 'hsk4_0832', 'hsk4_0632', 'hsk4_0178']],
] as const;

for (const [prev, start, end, ids] of CHAPTER_IDS) test(`${prev} leads on to ${start} -> ${end}, every word gets reading, listening and writing turns${end === 'rv_s86c_end' ? ', and it replays' : ''}`, async ({ page }) => {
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
  if (end === 'rv_s86c_end') {
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('rv_s86a_intro');
  }
  expect(p.errors).toEqual([]);
});

for (const [step, who] of [['rv_s86a_end', ['ranger', 'likeness']], ['rv_s86b_end', ['gardener', 'likeness']], ['rv_s86c_end', ['ranger', 'likeness']]] as const) test(`after a reload at ${step}, the checkpoint is still there`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (let i = 0; i < 2; i++) {
    await p.wait(50); const s = await p.state(), place = s.place as unknown as Record<string, unknown>;
    expect(s.quest).toBe(step); for (const k of who) expect(place[k], k).not.toBeNull();
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  }
  expect(p.errors).toEqual([]);
});

/** Each line names one of four. The fourth is never asked for: it is the green leaf, and the bare tree. */
const ROUTES: [string, string, [string, string][], string][] = [
  ['rv_s86a_ink2', 'rv_s86a_leaf', [['请找叶子，它是黄色的', 'leaf'], ['请找植物，它在桌子上', 'plant'], ['请找一棵树，它很高', 'tree']], 'green'],
  ['rv_s86c_ink2', 'rv_s86c_shapes', [['多数叶子是黄色的', 'most'], ['这片叶子像一条鱼，很少见', 'fish'], ['红色的花吸引了小鸟', 'draw']], 'bare'],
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

/** Four steps that ask for no word: in each round one picture is true, a wrong one says why and changes nothing, and nothing is counted. */
const TRUE: [string, string, [string, string, string[]][], string, string][] = [
  ['rv_s86a_leaf', 'rv_s86a_count', [['河边有三棵树', 'three', ['two', 'dry', 'three']]], '找到了，就是这三棵树', 'rv_s86a_pig'],
  ['rv_s86b_ink2', 'rv_s86b_twins', [['她在院子里种花', 'plant', ['plant', 'kinds', 'buy']]], '对，她正在种花', 'rv_s86b_rules'],
  ['rv_s86b_rules', 'rv_s86b_branch', [['活的会喝水，死的不会', 'alive', ['paper', 'dead', 'alive']]], '它还活着，别动它', 'rv_s86b_pig'],
  ['rv_s86c_days', 'rv_s86c_sun', [['上午，太阳在左边', 'fish', ['fish', 'stone', 'other']], ['下午，太阳在右边', 'fish', ['other', 'fish', 'stone']]], '太阳走了，可是鱼没走', 'rv_s86c_pig'],
];
for (const [from, step, rounds, found, next] of TRUE) test(`${step}: only the true one is right, and it counts for no word`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: from }); await p.until(step);
  const before = await kept(page, 'picnic');
  for (const [n, [zh, right, ids]] of rounds.entries()) {
    await p.wait(60); const s = await p.state(), told = new Set<string>();
    expect(s.kind).toBeFalsy(); expect((await spoken(page)).at(-1)).toContain(zh); expect(s.targets.map(t => [t.id, t.right])).toEqual(ids.map(id => [id, id === right]));
    for (const id of ids.filter(i => i !== right)) { await pick(p, id); await p.wait(20); expect((await p.state()).solved).toBe(false); told.add(await page.locator('#msg').innerText()); await p.wait(240); const left = (await p.state()).targets; expect(left.map(t => t.id)).not.toContain(id); expect(left.filter(t => t.right).map(t => t.id)).toEqual([right]); }
    expect(told.size).toBe(2); for (const t of told) expect(t.length).toBeGreaterThan(30);
    await pick(p, right); await p.wait(40); expect((await p.state()).solved).toBe(n === rounds.length - 1); if (n < rounds.length - 1) await p.wait(240);
  }
  expect((await spoken(page)).at(-1)).toContain(found);
  const after = await kept(page, 'picnic'); expect(after.words).toEqual(before.words); expect(after.skills).toEqual(before.skills);
  await p.until(next); expect(p.errors).toEqual([]);
});

/** 种 is two words: zhòng (to plant, hsk4_0954) and zhǒng (a kind, hsk3_0478). What one earns, the other does not. */
const PLANT = 'hsk4_0954', KIND = 'hsk3_0478';
test('rv_s86b_ink2: writing 种 as zhòng leaves the record of 种 (zhǒng) as it was, after a reload too', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'rv_s86b_ink2' }); await p.wait(40);
  const kind = { met: true, due: 3, escaped: false, read: 2, heard: 1, used: 0, last: 1 };
  await page.evaluate(([k, id, other, r]) => { const v = JSON.parse(localStorage.getItem(k as string)!); v.words[id as string] = { ...v.words[id as string], ...r as object }; delete v.words[other as string]; localStorage.setItem(k as string, JSON.stringify(v)); }, [`${KEY}-picnic`, KIND, PLANT, kind] as const);
  await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  const before = (await kept(page, 'picnic')).words[KIND];
  await p.until('rv_s86b_twins');
  await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  const after = (await kept(page, 'picnic')).words;
  expect(after[PLANT], 'zhòng has a record of its own').toBeTruthy();
  expect(after[KIND], 'zhǒng is untouched').toEqual(before);
  expect(p.errors).toEqual([]);
});

/** Steps that finish a sentence about a scene: what is right and what is not. */
const CHOSEN: [string, [string, string[], string[]][]][] = [
  ['rv_s86b_rules', [['种', [], ['穿', '死']], ['保护', [], ['忘记', '打扫']], ['活', [], ['死', '旧']], ['生命', [], ['城市', '鸡蛋']]]],
  ['rv_s86c_days', [['落', [], ['爬', '借']], ['亮', [], ['死', '饿']], ['光', [], ['伞', '汗']]]],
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
const READ: [string, string[]][] = [['rv_s86a_read', ['onetree', 'yellow', 'balcony']], ['rv_s86b_read', ['wilt', 'life', 'livefish']], ['rv_s86c_read', ['readers', 'most', 'rare']]];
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
    ['rv_s86a_say', [['我们想去', '老虎想去'], ['森林', '洗手间'], ['走走', '睡觉']], ['我们想去', '森林', '走走']],
    ['rv_s86a_say', [['请保护', '请打扫'], ['这棵', '这条'], ['小树', '裤子']], ['请保护', '这棵', '小树']],
    ['rv_s86a_say', [['树上的', '杯子里的'], ['叶子', '鸡蛋'], ['变黄了', '生气了']], ['树上的', '叶子', '变黄了']],
  ],
  [
    ['rv_s86b_say', [['我们', '老虎'], ['在花园里', '在电梯里'], ['种树', '游泳']], ['我们', '在花园里', '种树']],
    ['rv_s86b_say', [['冬天的', '冰箱里的'], ['小树', '面包'], ['没有死', '没有笑']], ['冬天的', '小树', '没有死']],
    ['rv_s86b_say', [['请别拿走', '请别相信'], ['花园里的', '杯子里的'], ['鲜花', '月亮']], ['请别拿走', '花园里的', '鲜花']],
  ],
  [
    ['rv_s86c_say', [['水里的', '书包里的'], ['光', '老虎'], ['很亮', '很饿']], ['水里的', '光', '很亮']],
    ['rv_s86c_say', [['树林里', '洗手间里'], ['多数叶子', '多数老虎'], ['都黄了', '都睡了']], ['树林里', '多数叶子', '都黄了']],
    ['rv_s86c_say', [['这条鱼', '这把椅子'], ['吸引了', '吃完了'], ['我们', '早饭']], ['这条鱼', '吸引了', '我们']],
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
  ['rv_s86a_signs', 'rv_s86a_hear1', [['周末我们打算去森林公园爬山', 'forest'], ['小鸟在树林里高兴地唱歌', 'birds'], ['我们应该保护大自然', 'wild']]],
  ['rv_s86a_read', 'rv_s86a_hear2', [['爸爸在阳台上种了很多植物', 'balcony'], ['我们要保护自然环境', 'natural'], ['秋天到了，树上的叶子都变黄了', 'yellow'], ['我家门口有一棵大树', 'onetree']]],
  ['rv_s86b_signs', 'rv_s86b_hear1', [['他送给妈妈一束鲜花', 'bouquet'], ['奶奶在院子里种了菜和花', 'planted'], ['打完篮球，他累得一身汗', 'sweat'], ['我们应该保护环境', 'protect']]],
  ['rv_s86b_read', 'rv_s86b_hear2', [['这家店只卖活鱼，非常新鲜', 'livefish'], ['我忘了浇水，阳台上的花快死了', 'wilt'], ['每个人都应该珍惜自己的生命', 'life']]],
  ['rv_s86c_signs', 'rv_s86c_hear1', [['她把盘子里的菜都吃光了', 'eaten'], ['天已经亮了，快起床吧', 'dawn'], ['秋天到了，树叶慢慢落了下来', 'falling']]],
  ['rv_s86c_read', 'rv_s86c_hear2', [['多数同学都同意这个决定', 'most'], ['这种天气在这个季节非常少见', 'rare'], ['这个精彩的故事吸引了很多读者', 'readers']]],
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

for (const [from, step] of [['rv_s86a_signs', 'rv_s86a_hear1'], ['rv_s86a_read', 'rv_s86a_hear2'], ['rv_s86a_ink2', 'rv_s86a_leaf'], ['rv_s86a_count', 'rv_s86a_pig'], ['rv_s86b_signs', 'rv_s86b_hear1'], ['rv_s86b_read', 'rv_s86b_hear2'], ['rv_s86b_branch', 'rv_s86b_pig'], ['rv_s86c_signs', 'rv_s86c_hear1'], ['rv_s86c_read', 'rv_s86c_hear2'], ['rv_s86c_ink2', 'rv_s86c_shapes'], ['rv_s86c_sun', 'rv_s86c_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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
  ['rv_s86a_intro', ['ranger', 'likeness']], ['rv_s86a_end', ['ranger', 'likeness']],
  ['rv_s86b_intro', ['gardener', 'likeness']], ['rv_s86b_end', ['gardener', 'likeness']],
  ['rv_s86c_intro', ['ranger', 'likeness']], ['rv_s86c_film', ['ranger', 'likeness']], ['rv_s86c_end', ['ranger', 'likeness']],
]);
