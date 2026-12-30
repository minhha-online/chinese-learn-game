// Stage 35, Dinner for an empty chair (design/stage-35-plan.md), played in the website build.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(240_000);
const A = ['菜单', '饿', '饱', '渴', '方便面', '筷子', '勺子'], B = ['盘子', '碗', '瓶子', '矿泉水', '饮料', '酒', '啤酒'], C = ['鸡', '外卖', '请客', '热情', '做客', '尝'];
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 35', first: 'l3s35a_intro', last: 'l3s35a_end', words: A,
    steps: ['l3s35a_teach1', 'l3s35a_read', 'l3s35a_hear1', 'l3s35a_ink1', 'l3s35a_teach2', 'l3s35a_signs', 'l3s35a_hear2', 'l3s35a_say', 'l3s35a_ink2', 'l3s35a_pig'],
    serve: [], lies: ['l3s35a_hear1', 'l3s35a_hear2', 'l3s35a_pig'], tap: ['l3s35a_read', 'l3s35a_hear1', 'l3s35a_signs', 'l3s35a_hear2', 'l3s35a_say', 'l3s35a_pig'], wrong: 18,
  },
  {
    n: 'the second chapter of Stage 35', first: 'l3s35b_intro', last: 'l3s35b_end', words: B,
    steps: ['l3s35b_teach1', 'l3s35b_read', 'l3s35b_hear1', 'l3s35b_ink1', 'l3s35b_teach2', 'l3s35b_signs', 'l3s35b_hear2', 'l3s35b_say', 'l3s35b_ink2', 'l3s35b_shelf', 'l3s35b_pig'],
    serve: [], lies: ['l3s35b_hear1', 'l3s35b_hear2', 'l3s35b_pig'], tap: ['l3s35b_read', 'l3s35b_hear1', 'l3s35b_signs', 'l3s35b_hear2', 'l3s35b_say', 'l3s35b_shelf', 'l3s35b_pig'], wrong: 18,
  },
  {
    n: 'the third chapter of Stage 35', first: 'l3s35c_intro', last: 'l3s35c_end', words: C,
    steps: ['l3s35c_teach1', 'l3s35c_signs1', 'l3s35c_hear1', 'l3s35c_ink1', 'l3s35c_teach2', 'l3s35c_read', 'l3s35c_hear2', 'l3s35c_say', 'l3s35c_ink2', 'l3s35c_bill', 'l3s35c_pig', 'l3s35c_taste'],
    serve: [], lies: ['l3s35c_hear1', 'l3s35c_hear2', 'l3s35c_pig'], tap: ['l3s35c_signs1', 'l3s35c_hear1', 'l3s35c_read', 'l3s35c_hear2', 'l3s35c_say', 'l3s35c_bill', 'l3s35c_pig', 'l3s35c_taste'], wrong: 18,
  },
];
CHAPTERS.forEach(checkChapter);

/** Stage 34 is not there yet: the first chapter opens by itself until it is linked. */
const CHAPTER_IDS = [
  ['l3s35a_intro', 'l3s35a_intro', 'l3s35a_end', ['hsk3_0045', 'hsk3_0110', 'hsk3_0015', 'hsk3_0231', 'hsk3_0117', 'hsk3_0239', 'hsk3_0323']],
  ['l3s35a_end', 'l3s35b_intro', 'l3s35b_end', ['hsk3_0291', 'hsk3_0366', 'hsk3_0294', 'hsk3_0240', 'hsk3_0430', 'hsk3_0219', 'hsk3_0292']],
  ['l3s35b_end', 'l3s35c_intro', 'l3s35c_end', ['hsk3_0189', 'hsk3_0364', 'hsk3_0305', 'hsk3_0315', 'hsk3_0496', 'hsk3_0053']],
] as const;

for (const [prev, start, end, ids] of CHAPTER_IDS) test(`${prev} leads on to ${start} -> ${end}, every word gets reading, listening and writing turns${end === 'l3s35c_end' ? ', and it replays' : ''}`, async ({ page }) => {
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
  if (end === 'l3s35c_end') {
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('l3s35a_intro');
  }
  expect(p.errors).toEqual([]);
});

for (const [step, who] of [['l3s35a_end', ['ma', 'pigsy']], ['l3s35b_end', ['ma', 'pigsy']], ['l3s35c_end', ['ma', 'cook', 'pigsy']]] as const) test(`after a reload at ${step}, the checkpoint is still there`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (let i = 0; i < 2; i++) {
    await p.wait(50); const s = await p.state(), place = s.place as unknown as Record<string, unknown>;
    expect(s.quest).toBe(step); for (const k of who) expect(place[k], k).not.toBeNull();
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  }
  expect(p.errors).toEqual([]);
});

test('sealed bottles: alcohol belongs on the high shelf, and after a mix-up the glass rings until the bottle stands right', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'l3s35b_shelf' }); await p.wait(40);
  const texts = new Set<string>();
  for (const [zh, right] of [['啤酒', 'shelf'], ['矿泉水', 'table'], ['饮料', 'table'], ['酒', 'shelf']] as const) {
    for (let i = 0; i < 2; i++) { // the same slip twice changes nothing
      await pick(p, right === 'shelf' ? 'table' : 'shelf'); await p.wait(20);
      expect(await p.state()).toMatchObject({ solved: false, miss: 0 }); texts.add(await page.locator('#msg').innerHTML());
      expect(await page.locator('#msg').evaluate(e => [...e.querySelectorAll('svg.hz')].map(s => s.getAttribute('aria-label')).join(''))).toContain(zh);
    }
    await pick(p, right); await p.wait(20); expect((await spoken(page)).at(-1)).toContain(zh); await p.wait(200);
  }
  expect(texts.size).toBe(4);
  expect(await panel(page), 'the closing line').toContain('Kệ của người lớn đã khóa');
  expect(await p.state()).toMatchObject({ solved: true, miss: 0 }); expect(p.errors).toEqual([]);
});

test('the bill goes to whoever pays by what was said, wherever they stand and whoever speaks', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'l3s35c_bill' }); await p.wait(60);
  const sides: string[] = [], texts = new Set<string>();
  for (const [line, pays] of [['我请客', 'cook'], ['我请客', 'ma'], ['你请客', 'ma']] as const) {
    expect((await spoken(page)).at(-1)).toContain(line);
    const s = await p.state(); expect(s.targets.map(t => t.id).sort()).toEqual(['cook', 'ma']); expect(s.targets.filter(t => t.right).map(t => t.id)).toEqual([pays]);
    sides.push(s.targets.find(t => t.id === pays)!.x < 0 ? 'left' : 'right');
    await pick(p, pays === 'ma' ? 'cook' : 'ma'); await p.wait(20); expect(await p.state()).toMatchObject({ solved: false, miss: 0 }); texts.add(await page.locator('#msg').innerText());
    await pick(p, pays); await p.wait(260);
  }
  expect(new Set(sides).size, 'the side alone does not tell').toBe(2); expect(texts.size).toBe(3);
  expect(await p.state()).toMatchObject({ solved: true, miss: 0 }); expect(p.errors).toEqual([]);
});

for (const id of ['taste', 'decline']) test(`the cook's soup: to ${id} is a right answer`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'l3s35c_taste' }); await p.wait(40);
  const before = (await kept(page, 'picnic')).words;
  expect((await p.state()).targets.map(t => [t.id, t.right])).toEqual([['taste', true], ['decline', true]]);
  await pick(p, id); await p.wait(20);
  expect(await p.state()).toMatchObject({ solved: true, miss: 0 }); expect((await kept(page, 'picnic')).words).toEqual(before);
  await p.until('l3s35c_end', 3); expect(p.errors).toEqual([]);
});

/** Reading steps: a notice in Chinese only, and one of four places. */
const READ: [string, string[]][] = [['l3s35a_read', ['hungry', 'menu', 'full', 'thirsty']], ['l3s35b_read', ['bowl', 'vase', 'plate', 'water']], ['l3s35c_read', ['visit', 'warm', 'taste', 'treat']]];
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
    ['l3s35a_say', [['别', '请'], ['给我', '给猫'], ['手机', '菜单']], ['请', '给我', '菜单']],
    ['l3s35a_say', [['你', '猫'], ['想看', '想吃'], ['方便面吗', '本子吗']], ['你', '想吃', '方便面吗']],
    ['l3s35a_say', [['我', '桌子'], ['睡', '吃'], ['饱了', '饿了']], ['我', '吃', '饱了']],
  ],
  [
    ['l3s35b_say', [['猫', '我'], ['要', '不要'], ['一个盘子', '一碗饭']], ['我', '要', '一碗饭']],
    ['l3s35b_say', [['你', '桌子'], ['洗', '喝'], ['什么饮料', '什么衣服']], ['你', '喝', '什么饮料']],
    ['l3s35b_say', [['椅子', '孩子'], ['不喝', '喝'], ['水', '酒']], ['孩子', '不喝', '酒']],
  ],
  [
    ['l3s35c_say', [['猫的', '我们的'], ['外卖', '飞机'], ['到了', '丢了']], ['我们的', '外卖', '到了']],
    ['l3s35c_say', [['请来', '别来'], ['医院', '我家'], ['睡觉', '做客']], ['请来', '我家', '做客']],
    ['l3s35c_say', [['猫', '你'], ['尝', '等'], ['一年', '一下']], ['你', '尝', '一下']],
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

/** Listening steps: what is heard fits exactly one of the four things. */
const MEANT: [string, string, [string, string][]][] = [
  ['l3s35a_read', 'l3s35a_hear1', [['我吃饱了', 'full'], ['有点儿渴', 'thirsty'], ['请给我菜单', 'menu'], ['我饿了', 'hungry']]],
  ['l3s35a_signs', 'l3s35a_hear2', [['请给我勺子', 'spoon'], ['我吃方便面', 'noodles'], ['请给我筷子', 'chop']]],
  ['l3s35b_read', 'l3s35b_hear1', [['我要矿泉水', 'water'], ['盘子在桌子上', 'plate'], ['瓶子里有花', 'vase'], ['我要一碗饭', 'bowl']]],
  ['l3s35b_signs', 'l3s35b_hear2', [['我不喝酒', 'nowine'], ['什么饮料', 'drinks'], ['这是啤酒', 'beer']]],
  ['l3s35c_signs1', 'l3s35c_hear1', [['外卖到了', 'takeout'], ['今天我请客', 'treat'], ['我要吃鸡肉', 'chicken']]],
  ['l3s35c_read', 'l3s35c_hear2', [['你尝一下', 'taste'], ['她很热情', 'warm'], ['来我家做客', 'visit']]],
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

for (const [from, step] of [['l3s35a_read', 'l3s35a_hear1'], ['l3s35a_signs', 'l3s35a_hear2'], ['l3s35a_ink2', 'l3s35a_pig'], ['l3s35b_read', 'l3s35b_hear1'], ['l3s35b_signs', 'l3s35b_hear2'], ['l3s35b_shelf', 'l3s35b_pig'], ['l3s35c_signs1', 'l3s35c_hear1'], ['l3s35c_read', 'l3s35c_hear2'], ['l3s35c_bill', 'l3s35c_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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
  ['l3s35a_intro', ['ma', 'pigsy']], ['l3s35a_end', ['ma', 'pigsy']],
  ['l3s35b_intro', ['ma', 'pigsy']], ['l3s35b_shelf', 'ma'], ['l3s35b_end', ['ma', 'pigsy']],
  ['l3s35c_intro', ['ma', 'pigsy']], ['l3s35c_bill', ['ma', 'cook']], ['l3s35c_taste', 'cook'], ['l3s35c_end', ['ma', 'cook', 'pigsy']],
]);
