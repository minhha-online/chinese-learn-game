// Stage 65, The missing flavour (design/stage-65-plan.md), played in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(240_000);
const A = ['味', '味道', '闻', '香', '咸', '酸', '辣'], B = ['盐', '油', '苦', '鲜', '葡萄', '酸奶', '果汁'], C = ['汽水', '茶叶', '饼干', '零食', '巧克力', '月饼'];
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 65', first: 'rv_s65a_intro', last: 'rv_s65a_end', words: A,
    steps: ['rv_s65a_teach1', 'rv_s65a_signs', 'rv_s65a_hear1', 'rv_s65a_ink1', 'rv_s65a_teach2', 'rv_s65a_read', 'rv_s65a_hear2', 'rv_s65a_say', 'rv_s65a_ink2', 'rv_s65a_jars', 'rv_s65a_pig'],
    serve: [], lies: ['rv_s65a_hear1', 'rv_s65a_hear2', 'rv_s65a_jars', 'rv_s65a_pig'], tap: ['rv_s65a_signs', 'rv_s65a_hear1', 'rv_s65a_read', 'rv_s65a_hear2', 'rv_s65a_say', 'rv_s65a_jars', 'rv_s65a_pig'], wrong: 18,
  },
  {
    n: 'the second chapter of Stage 65', first: 'rv_s65b_intro', last: 'rv_s65b_end', words: B,
    steps: ['rv_s65b_teach1', 'rv_s65b_signs', 'rv_s65b_hear1', 'rv_s65b_ink1', 'rv_s65b_teach2', 'rv_s65b_read', 'rv_s65b_hear2', 'rv_s65b_say', 'rv_s65b_ink2', 'rv_s65b_recipe', 'rv_s65b_cups', 'rv_s65b_pig'],
    serve: [], lies: ['rv_s65b_hear1', 'rv_s65b_hear2', 'rv_s65b_cups', 'rv_s65b_pig'], tap: ['rv_s65b_signs', 'rv_s65b_hear1', 'rv_s65b_read', 'rv_s65b_hear2', 'rv_s65b_say', 'rv_s65b_recipe', 'rv_s65b_cups', 'rv_s65b_pig'], wrong: 18,
  },
  {
    n: 'the third chapter of Stage 65', first: 'rv_s65c_intro', last: 'rv_s65c_end', words: C,
    steps: ['rv_s65c_teach1', 'rv_s65c_signs', 'rv_s65c_hear1', 'rv_s65c_ink1', 'rv_s65c_teach2', 'rv_s65c_read', 'rv_s65c_hear2', 'rv_s65c_say', 'rv_s65c_ink2', 'rv_s65c_parcels', 'rv_s65c_pig', 'rv_s65c_film'],
    serve: [], lies: ['rv_s65c_hear1', 'rv_s65c_hear2', 'rv_s65c_parcels', 'rv_s65c_pig'], tap: ['rv_s65c_signs', 'rv_s65c_hear1', 'rv_s65c_read', 'rv_s65c_hear2', 'rv_s65c_say', 'rv_s65c_parcels', 'rv_s65c_pig'], wrong: 18,
  },
];
CHAPTERS.forEach(checkChapter);

/** Stage 64 is not linked yet: the first chapter opens by itself until it is. */
const CHAPTER_IDS = [
  ['rv_s65a_intro', 'rv_s65a_intro', 'rv_s65a_end', ['hsk4_0768', 'hsk4_0769', 'hsk4_0772', 'hsk4_0791', 'hsk4_0787', 'hsk4_0702', 'hsk4_0446']],
  ['rv_s65a_end', 'rv_s65b_intro', 'rv_s65b_end', ['hsk4_0839', 'hsk4_0879', 'hsk4_0440', 'hsk4_0788', 'hsk4_0558', 'hsk4_0703', 'hsk4_0280']],
  ['rv_s65b_end', 'rv_s65c_intro', 'rv_s65c_end', ['hsk4_0585', 'hsk4_0072', 'hsk4_0035', 'hsk4_0474', 'hsk4_0573', 'hsk4_0900']],
] as const;

for (const [prev, start, end, ids] of CHAPTER_IDS) test(`${prev} leads on to ${start} -> ${end}, every word gets reading, listening and writing turns${end === 'rv_s65c_end' ? ', and it replays' : ''}`, async ({ page }) => {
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
  if (end === 'rv_s65c_end') {
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('rv_s65a_intro');
  }
  expect(p.errors).toEqual([]);
});

for (const [step, who] of [['rv_s65a_end', ['teaseller', 'cook']], ['rv_s65b_end', ['teaseller', 'cook']], ['rv_s65c_end', ['teaseller', 'cook']]] as const) test(`after a reload at ${step}, the checkpoint is still there`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (let i = 0; i < 2; i++) {
    await p.wait(50); const s = await p.state(), place = s.place as unknown as Record<string, unknown>;
    expect(s.quest).toBe(step); for (const k of who) expect(place[k], k).not.toBeNull();
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  }
  expect(p.errors).toEqual([]);
});

/** Each line is heard once: it names one of four jars, cups or parcels, and a wrong one changes nothing. */
const ROUTES: [string, string, [string, string][], string][] = [
  ['rv_s65a_ink2', 'rv_s65a_jars', [['闻起来很香，味道很酸', 'flsour'], ['闻起来不香，味道很咸', 'nosalt'], ['闻起来很香，味道有点儿辣', 'flhot'], ['闻起来很香，味道很咸', 'flsalt']], 'flsalt'],
  ['rv_s65b_recipe', 'rv_s65b_cups', [['这杯果汁很酸，一点儿也不苦', 'jsour'], ['酸奶里有盐，太咸了', 'ysalt'], ['这杯果汁太苦了，一点儿也不酸', 'jbitter'], ['酸奶里有葡萄，很甜', 'ygrape']], 'jbitter'],
  ['rv_s65c_ink2', 'rv_s65c_parcels', [['我饿了，请给我饼干', 'bis'], ['我不想喝茶，我想喝汽水', 'soda'], ['妹妹不吃饼干，她要巧克力', 'choc'], ['最后，月饼里要放茶叶', 'tea']], 'tea'],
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

/** The parcels change their paper after every answer, right or wrong. The line that is heard goes on naming the same parcel, whatever it is wrapped in. */
test('rv_s65c_parcels: the paper changes its colour, and only the words decide the match', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'rv_s65c_ink2' }); await p.until('rv_s65c_parcels'); await p.wait(60);
  /** What each parcel is wrapped in now. */
  const papers = async (): Promise<Record<string, string>> => Object.fromEntries(((await p.state()).place as unknown as { parcels: string[] }).parcels.map(k => /^tfp([a-z]+)[ql]([0-3])$/.exec(k)!).map(m => [m[1], m[2]]));
  const right = async (): Promise<string> => (await p.state()).targets.find(t => t.right)!.id!, seen = new Set<string>();
  // The wrong one three times: biscuits are wanted all along, in four different papers.
  for (let i = 0; i < 4; i++) {
    const now = await papers();
    expect(Object.keys(now).sort()).toEqual(['bis', 'choc', 'soda', 'tea']); expect(new Set(Object.values(now)).size).toBe(4);
    seen.add(now.bis); expect(await right()).toBe('bis'); expect((await spoken(page)).at(-1)).toContain('饼干');
    if (i < 3) { await pick(p, ['tea', 'choc', 'soda'][i]); await p.wait(220); expect((await p.state()).miss).toBe(i + 1); }
  }
  expect(seen.size).toBe(4);
  for (const id of ['bis', 'soda', 'choc', 'tea']) { expect(await right()).toBe(id); await pick(p, id); await p.wait(220); }
  expect((await p.state()).solved).toBe(true); expect(p.errors).toEqual([]);
});

/** Steps that finish a sentence about a scene: what is right, what else is right, and what is not. A wrong one changes nothing, and says why. */
const CHOSEN: [string, [string, string[], string[]][]][] = [
  // The recipe: every gap has one answer only, which the picture and the sentence give together.
  ['rv_s65b_recipe', [['盐', [], ['葡萄', '酸奶']], ['油', [], ['果汁', '盐']], ['苦', [], ['香', '鲜']], ['鲜', [], ['苦', '油']]]],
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
const READ: [string, string[]][] = [['rv_s65a_read', ['spicy', 'salty', 'sour']], ['rv_s65b_read', ['juice', 'yogurt', 'grape']], ['rv_s65c_read', ['moon', 'snacks', 'choc']]];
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
    ['rv_s65a_say', [['你', '小狗'], ['闻一下', '洗一下'], ['这朵花', '这双鞋']], ['你', '闻一下', '这朵花']],
    ['rv_s65a_say', [['这个苹果', '这个手机'], ['有点儿', '一点儿也不'], ['酸', '冷']], ['这个苹果', '有点儿', '酸']],
    ['rv_s65a_say', [['这个菜', '这条路'], ['很辣', '很长'], ['但是很好吃', '但是会飞']], ['这个菜', '很辣', '但是很好吃']],
  ],
  [
    ['rv_s65b_say', [['请再放', '请别放'], ['一点儿', '一百斤'], ['盐', '书']], ['请再放', '一点儿', '盐']],
    ['rv_s65b_say', [['这杯咖啡', '这双鞋'], ['太苦了', '太高兴了'], ['加点儿糖吧', '加点儿油吧']], ['这杯咖啡', '太苦了', '加点儿糖吧']],
    ['rv_s65b_say', [['我想喝', '我想穿'], ['新鲜的', '去年的'], ['果汁', '衣服']], ['我想喝', '新鲜的', '果汁']],
  ],
  [
    ['rv_s65c_say', [['我想', '我不敢'], ['喝一瓶', '穿一瓶'], ['汽水', '油']], ['我想', '喝一瓶', '汽水']],
    ['rv_s65c_say', [['我给爷爷', '我给老虎'], ['买了', '画了'], ['一盒茶叶', '一条裤子']], ['我给爷爷', '买了', '一盒茶叶']],
    ['rv_s65c_say', [['我们一家人', '我们的椅子'], ['一起吃', '一起洗'], ['月饼', '雨伞']], ['我们一家人', '一起吃', '月饼']],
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
  ['rv_s65a_signs', 'rv_s65a_hear1', [['你闻一下，这朵花真香', 'smell'], ['这个菜有一点儿甜味', 'sweet'], ['这杯咖啡闻起来真香', 'coffee'], ['这家店的菜味道很不错', 'good']]],
  ['rv_s65a_read', 'rv_s65a_hear2', [['这个苹果有点儿酸', 'sour'], ['这碗汤做得有点儿咸', 'salty'], ['四川菜有点儿辣，但是很好吃', 'spicy']]],
  ['rv_s65b_signs', 'rv_s65b_hear1', [['这杯咖啡太苦了，加点儿糖吧', 'bitter'], ['做这道菜的时候不要放太多油', 'oil'], ['早晨买的鱼非常鲜', 'fresh'], ['这道菜有点儿淡，再放一点儿盐吧', 'salt']]],
  ['rv_s65b_read', 'rv_s65b_hear2', [['这些葡萄非常甜', 'grape'], ['我更喜欢喝新鲜的果汁', 'juice'], ['我每天早上都会喝一杯酸奶', 'yogurt']]],
  ['rv_s65c_signs', 'rv_s65c_hear1', [['我给爷爷买了一盒好茶叶', 'tea'], ['我饿了，想吃一点儿饼干', 'biscuit'], ['天气太热了，我想喝一瓶汽水', 'soda']]],
  ['rv_s65c_read', 'rv_s65c_hear2', [['妹妹最喜欢吃巧克力蛋糕', 'choc'], ['中秋节的时候，我们一家人喜欢吃月饼', 'moon'], ['看电影的时候大家喜欢吃零食', 'snacks']]],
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

for (const [from, step] of [['rv_s65a_signs', 'rv_s65a_hear1'], ['rv_s65a_read', 'rv_s65a_hear2'], ['rv_s65a_ink2', 'rv_s65a_jars'], ['rv_s65a_ink2', 'rv_s65a_pig'], ['rv_s65b_signs', 'rv_s65b_hear1'], ['rv_s65b_read', 'rv_s65b_hear2'], ['rv_s65b_ink2', 'rv_s65b_cups'], ['rv_s65b_ink2', 'rv_s65b_pig'], ['rv_s65c_signs', 'rv_s65c_hear1'], ['rv_s65c_read', 'rv_s65c_hear2'], ['rv_s65c_ink2', 'rv_s65c_parcels'], ['rv_s65c_ink2', 'rv_s65c_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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
  ['rv_s65a_intro', ['teaseller', 'cook']], ['rv_s65a_end', ['teaseller', 'cook']],
  ['rv_s65b_intro', ['baker', 'cook']], ['rv_s65b_end', ['teaseller', 'cook']],
  ['rv_s65c_intro', ['teaseller', 'baker']], ['rv_s65c_film', ['baker', 'teaseller']], ['rv_s65c_end', ['teaseller', 'cook']],
]);
