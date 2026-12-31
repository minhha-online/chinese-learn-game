// Stage 66, Two prices for one packet (design/stage-66-plan.md), played in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(240_000);
const A = ['市场', '生意', '商品', '货', '顾客', '购买', '购物'], B = ['逛', '价格', '价钱', '打折', '降价', '高价', '低价'], C = ['现金', '零钱', '零花钱', '支付', '付', '值'];
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 66', first: 'rv_s66a_intro', last: 'rv_s66a_end', words: A,
    steps: ['rv_s66a_teach1', 'rv_s66a_signs', 'rv_s66a_hear1', 'rv_s66a_ink1', 'rv_s66a_teach2', 'rv_s66a_read', 'rv_s66a_hear2', 'rv_s66a_say', 'rv_s66a_ink2', 'rv_s66a_shops', 'rv_s66a_pig'],
    serve: [], lies: ['rv_s66a_hear1', 'rv_s66a_hear2', 'rv_s66a_shops', 'rv_s66a_pig'], tap: ['rv_s66a_signs', 'rv_s66a_hear1', 'rv_s66a_read', 'rv_s66a_hear2', 'rv_s66a_say', 'rv_s66a_shops', 'rv_s66a_pig'], wrong: 18,
  },
  {
    n: 'the second chapter of Stage 66', first: 'rv_s66b_intro', last: 'rv_s66b_end', words: B,
    steps: ['rv_s66b_teach1', 'rv_s66b_signs', 'rv_s66b_hear1', 'rv_s66b_ink1', 'rv_s66b_teach2', 'rv_s66b_read', 'rv_s66b_hear2', 'rv_s66b_say', 'rv_s66b_ink2', 'rv_s66b_dates', 'rv_s66b_tags', 'rv_s66b_pig'],
    serve: [], lies: ['rv_s66b_hear1', 'rv_s66b_hear2', 'rv_s66b_tags', 'rv_s66b_pig'], tap: ['rv_s66b_signs', 'rv_s66b_hear1', 'rv_s66b_read', 'rv_s66b_hear2', 'rv_s66b_say', 'rv_s66b_dates', 'rv_s66b_tags', 'rv_s66b_pig'], wrong: 18,
  },
  {
    n: 'the third chapter of Stage 66', first: 'rv_s66c_intro', last: 'rv_s66c_end', words: C,
    steps: ['rv_s66c_teach1', 'rv_s66c_signs', 'rv_s66c_hear1', 'rv_s66c_ink1', 'rv_s66c_teach2', 'rv_s66c_read', 'rv_s66c_hear2', 'rv_s66c_say', 'rv_s66c_ink2', 'rv_s66c_tills', 'rv_s66c_worth', 'rv_s66c_pig', 'rv_s66c_film'],
    serve: [], lies: ['rv_s66c_hear1', 'rv_s66c_hear2', 'rv_s66c_tills', 'rv_s66c_pig'], tap: ['rv_s66c_signs', 'rv_s66c_hear1', 'rv_s66c_read', 'rv_s66c_hear2', 'rv_s66c_say', 'rv_s66c_tills', 'rv_s66c_worth', 'rv_s66c_pig'], wrong: 18,
  },
];
CHAPTERS.forEach(checkChapter);

/** Stage 65 is not linked yet: the first chapter opens by itself until it is. */
const CHAPTER_IDS = [
  ['rv_s66a_intro', 'rv_s66a_intro', 'rv_s66a_end', ['hsk4_0651', 'hsk4_0645', 'hsk4_0629', 'hsk4_0308', 'hsk4_0274', 'hsk4_0260', 'hsk4_0261']],
  ['rv_s66a_end', 'rv_s66b_intro', 'rv_s66b_end', ['hsk4_0264', 'hsk4_0322', 'hsk4_0355', 'hsk4_0142', 'hsk4_0331', 'hsk4_0235', 'hsk4_0156']],
  ['rv_s66b_end', 'rv_s66c_intro', 'rv_s66c_end', ['hsk4_0799', 'hsk4_0473', 'hsk4_0472', 'hsk4_0941', 'hsk4_0207', 'hsk4_0935']],
] as const;

for (const [prev, start, end, ids] of CHAPTER_IDS) test(`${prev} leads on to ${start} -> ${end}, every word gets reading, listening and writing turns${end === 'rv_s66c_end' ? ', and it replays' : ''}`, async ({ page }) => {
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
  if (end === 'rv_s66c_end') {
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('rv_s66a_intro');
  }
  expect(p.errors).toEqual([]);
});

for (const [step, who] of [['rv_s66a_end', ['seller', 'neighbour']], ['rv_s66b_end', ['seller', 'neighbour']], ['rv_s66c_end', ['seller', 'neighbour']]] as const) test(`after a reload at ${step}, the checkpoint is still there`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (let i = 0; i < 2; i++) {
    await p.wait(50); const s = await p.state(), place = s.place as unknown as Record<string, unknown>;
    expect(s.quest).toBe(step); for (const k of who) expect(place[k], k).not.toBeNull();
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  }
  expect(p.errors).toEqual([]);
});

/** Each line is heard once: it names one of four shops, tags or tills, and a wrong one changes nothing. The tills are the exact change of the plan: one right answer each. */
const ROUTES: [string, string, [string, string][], string][] = [
  ['rv_s66a_ink2', 'rv_s66a_shops', [['那家店顾客很多，但是没有货了', 'cn'], ['那家店生意很好，顾客多，商品也多', 'cg'], ['那家店没有货，也没有顾客', 'nn'], ['那家店商品很多，但是没有顾客', 'ng']], 'cg'],
  ['rv_s66b_dates', 'rv_s66b_tags', [['昨天是高价，一百块', 'yh'], ['今天打折，五十块', 'tl'], ['今天不打折，价格是一百块', 'th'], ['昨天降价了，五十块', 'yl']], 'th'],
  ['rv_s66c_ink2', 'rv_s66c_tills', [['茶叶十五块，我付二十块现金', 'cfive'], ['我没有现金，用手机支付', 'phone'], ['茶叶十块，我付二十块现金', 'cten'], ['茶叶十五块，我有十五块零钱', 'exact']], 'cten'],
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

/** Change has one right answer, but what the packet is worth has none: both boards are allowed, neither is a test, and the story goes on and remembers. */
for (const id of ['buy', 'leave'] as const) test(`rv_s66c_worth: ${id} is a free choice, counts for no word, and is still known after a reload`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'rv_s66c_ink2' }); await p.until('rv_s66c_worth'); await p.wait(40);
  const s = await p.state(), before = await kept(page, 'picnic');
  expect(s.kind).toBeFalsy(); expect(s.targets.map(t => [t.id, t.right])).toEqual([['buy', true], ['leave', true]]);
  await pick(p, id); await p.wait(40);
  expect(await p.state()).toMatchObject({ solved: true, miss: 0 });
  expect((await spoken(page)).at(-1)).toContain(id === 'buy' ? '值！我买一包' : '不值，我不买');
  const after = await kept(page, 'picnic');
  expect(after.words).toEqual(before.words); expect(after.skills).toEqual(before.skills); expect(after.at.rv_s66_packet).toBe(id);
  await p.until('rv_s66c_end'); await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  expect((await p.state()).quest).toBe('rv_s66c_end'); expect((await kept(page, 'picnic')).at.rv_s66_packet).toBe(id);
  expect(p.errors).toEqual([]);
});

/** Steps that finish a sentence about a scene: what is right, what else is right, and what is not. A wrong one changes nothing, and says why. */
const CHOSEN: [string, [string, string[], string[]][]][] = [
  // The tags by their dates: the same two prices, and the date decides.
  ['rv_s66b_dates', [['打折', [], ['顾客', '高价']], ['降价', [], ['购物', '高价']], ['高价', [], ['低价', '打折']], ['价格', [], ['低价', '生意']]]],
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
const READ: [string, string[]][] = [['rv_s66a_read', ['guest', 'online', 'mall']], ['rv_s66b_read', ['low', 'drop', 'high']], ['rv_s66c_read', ['worth', 'paying', 'paid']]];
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
    ['rv_s66a_say', [['这家小店', '这只小猫'], ['生意', '头发'], ['非常好', '非常冷']], ['这家小店', '生意', '非常好']],
    ['rv_s66a_say', [['货', '猫'], ['明天早上', '一百年以后'], ['就到', '就飞']], ['货', '明天早上', '就到']],
    ['rv_s66a_say', [['顾客', '老虎'], ['在网上', '在树上'], ['购买茶叶', '学习游泳']], ['顾客', '在网上', '购买茶叶']],
  ],
  [
    ['rv_s66b_say', [['打折以后', '下雨以后'], ['这包茶叶', '这只老虎'], ['多少钱', '几点了']], ['打折以后', '这包茶叶', '多少钱']],
    ['rv_s66b_say', [['我先问一下', '我先吃一下'], ['这个包的', '这个月亮的'], ['价钱', '爸爸']], ['我先问一下', '这个包的', '价钱']],
    ['rv_s66b_say', [['今天', '去年'], ['水果', '月亮'], ['降价了', '起床了']], ['今天', '水果', '降价了']],
  ],
  [
    ['rv_s66c_say', [['我没带', '我没洗'], ['现金', '袜子'], ['能刷卡吗', '能跳舞吗']], ['我没带', '现金', '能刷卡吗']],
    ['rv_s66c_say', [['你可以', '小狗可以'], ['用手机', '用鼻子'], ['付钱', '画画']], ['你可以', '用手机', '付钱']],
    ['rv_s66c_say', [['这包茶叶', '这只小狗'], ['值', '吃了'], ['十五块钱', '十五个人']], ['这包茶叶', '值', '十五块钱']],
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
  ['rv_s66a_signs', 'rv_s66a_hear1', [['这家超市的商品种类很丰富', 'goods'], ['这家小店虽然不大，但生意非常好', 'biz'], ['老板说明天早上就能收到货', 'cargo'], ['他们最近正在做市场调查', 'market']]],
  ['rv_s66a_read', 'rv_s66a_hear2', [['周末妈妈喜欢去附近的购物中心', 'mall'], ['这家饭馆的服务让顾客很满意', 'guest'], ['很多人习惯在网上购买日常用品', 'online']]],
  ['rv_s66b_signs', 'rv_s66b_hear1', [['星期天我和朋友一起去逛街了', 'stroll'], ['这家商店周末所有衣服都打折', 'sale'], ['这件衣服的价格不太贵', 'price'], ['我们先问一下这个包的价钱', 'bag']]],
  ['rv_s66b_read', 'rv_s66b_hear2', [['不要在网上高价买旧手机', 'high'], ['这家店经常用低价吸引顾客', 'low'], ['这家超市的水果今天降价了', 'drop']]],
  ['rv_s66c_signs', 'rv_s66c_hear1', [['不好意思，我身上没有零钱', 'change'], ['妈妈每个星期都给他一点儿零花钱', 'pocket'], ['我今天没带现金，能刷卡吗', 'cash']]],
  ['rv_s66c_read', 'rv_s66c_hear2', [['我用手机支付了午饭钱', 'paid'], ['这件衣服值两百块钱', 'worth'], ['我可以用手机付钱吗', 'paying']]],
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

for (const [from, step] of [['rv_s66a_signs', 'rv_s66a_hear1'], ['rv_s66a_read', 'rv_s66a_hear2'], ['rv_s66a_ink2', 'rv_s66a_shops'], ['rv_s66a_ink2', 'rv_s66a_pig'], ['rv_s66b_signs', 'rv_s66b_hear1'], ['rv_s66b_read', 'rv_s66b_hear2'], ['rv_s66b_ink2', 'rv_s66b_tags'], ['rv_s66b_ink2', 'rv_s66b_pig'], ['rv_s66c_signs', 'rv_s66c_hear1'], ['rv_s66c_read', 'rv_s66c_hear2'], ['rv_s66c_ink2', 'rv_s66c_tills'], ['rv_s66c_ink2', 'rv_s66c_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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
  ['rv_s66a_intro', ['seller', 'neighbour']], ['rv_s66a_end', ['seller', 'neighbour']],
  ['rv_s66b_intro', ['seller', 'neighbour']], ['rv_s66b_end', ['seller', 'neighbour']],
  ['rv_s66c_intro', ['seller', 'neighbour']], ['rv_s66c_film', ['seller', 'neighbour']], ['rv_s66c_end', ['seller', 'neighbour']],
]);
