// Stage 70, The witness in the mirror (design/stage-70-plan.md), played in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(240_000);
const A = ['戴', '眼镜', '帽子', '毛衣', '外套', '袜子', '皮鞋'], B = ['脱', '厚', '粗', '细', '轻', '镜子', '样子'], C = ['帅', '姑娘', '小伙子', '理发', '挂', '擦'];
const step = (n: string, ...s: string[]): string[] => s.map(x => `rv_s70${n}_${x}`);
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 70', first: 'rv_s70a_intro', last: 'rv_s70a_end', words: A,
    steps: step('a', 'teach1', 'signs', 'hear1', 'ink1', 'teach2', 'read', 'hear2', 'say', 'ink2', 'stands', 'mirror', 'pig'),
    serve: [], lies: step('a', 'hear1', 'hear2', 'stands', 'pig'), tap: step('a', 'signs', 'hear1', 'read', 'hear2', 'say', 'stands', 'mirror', 'pig'), wrong: 18,
  },
  {
    n: 'the second chapter of Stage 70', first: 'rv_s70b_intro', last: 'rv_s70b_end', words: B,
    steps: step('b', 'teach1', 'signs', 'hear1', 'ink1', 'teach2', 'read', 'hear2', 'say', 'ink2', 'orders', 'hook', 'pig'),
    serve: [], lies: step('b', 'hear1', 'hear2', 'pig'), tap: step('b', 'signs', 'hear1', 'read', 'hear2', 'say', 'orders', 'hook', 'pig'), wrong: 18,
  },
  {
    n: 'the third chapter of Stage 70', first: 'rv_s70c_intro', last: 'rv_s70c_end', words: C,
    steps: step('c', 'teach1', 'signs', 'hear1', 'ink1', 'teach2', 'read', 'hear2', 'say', 'ink2', 'corners', 'inside', 'pig', 'film'),
    serve: [], lies: step('c', 'hear1', 'hear2', 'corners', 'pig'), tap: step('c', 'signs', 'hear1', 'read', 'hear2', 'say', 'corners', 'inside', 'pig'), wrong: 18,
  },
];
CHAPTERS.forEach(checkChapter);

/** Stage 69 is not linked yet: the first chapter opens by itself until it is. */
const CHAPTER_IDS = [
  ['rv_s70a_intro', 'rv_s70a_intro', 'rv_s70a_end', ['hsk4_0119', 'hsk4_0848', 'hsk4_0497', 'hsk4_0496', 'hsk4_0757', 'hsk4_0766', 'hsk4_0555']],
  ['rv_s70a_end', 'rv_s70b_intro', 'rv_s70b_end', ['hsk4_0754', 'hsk4_0295', 'hsk4_0105', 'hsk4_0784', 'hsk4_0579', 'hsk4_0393', 'hsk4_0847']],
  ['rv_s70b_end', 'rv_s70c_intro', 'rv_s70c_end', ['hsk4_0687', 'hsk4_0276', 'hsk4_0807', 'hsk4_0466', 'hsk4_0262', 'hsk4_0059']],
] as const;

for (const [prev, start, end, ids] of CHAPTER_IDS) test(`${prev} leads on to ${start} -> ${end}, every word gets reading, listening and writing turns${end === 'rv_s70c_end' ? ', and it replays' : ''}`, async ({ page }) => {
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
  if (end === 'rv_s70c_end') {
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('rv_s70a_intro');
  }
  expect(p.errors).toEqual([]);
});

for (const step of ['rv_s70a_end', 'rv_s70b_end', 'rv_s70c_end']) test(`after a reload at ${step}, the checkpoint is still there`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (let i = 0; i < 2; i++) {
    await p.wait(50); const s = await p.state(), place = s.place as unknown as Record<string, unknown>;
    expect(s.quest).toBe(step); for (const k of ['tailor', 'likeness']) expect(place[k], k).not.toBeNull();
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  }
  expect(p.errors).toEqual([]);
});


/** Each line is heard once: it names one of four stands or corners, and a wrong one changes nothing. */
const ROUTES: [string, string, [string, string][], string][] = [
  ['rv_s70a_ink2', 'rv_s70a_stands', [['脸上要戴眼镜', 'face'], ['脚上要穿袜子和皮鞋', 'feet'], ['头上要戴帽子', 'head'], ['身上要穿毛衣和外套', 'body']], 'head'],
  ['rv_s70c_ink2', 'rv_s70c_corners', [['请让那个小伙子坐下理发', 'chair'], ['请把镜子擦一擦', 'glass'], ['请把外套挂起来', 'hook'], ['那个姑娘在找她的眼镜', 'table']], 'hook'],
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

/** Left and right belong to the one who wears the coat: facing us, and again seen in a mirror from behind. It asks for no word, so it counts for none. */
test('rv_s70a_mirror: the fish stays on the wearer\'s left, in front of us and in the mirror', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'rv_s70a_stands' }); await p.until('rv_s70a_mirror'); await p.wait(40);
  const before = await kept(page, 'picnic');
  for (const [n, zh] of ['鱼在他的左边', '镜子里的鱼也在他的左边'].entries()) {
    expect((await spoken(page)).at(-1)).toContain(zh);
    const s = await p.state(); expect(s.kind).toBeFalsy(); expect(s.targets.map(t => `${t.id} ${t.right}`).sort()).toEqual(['left true', 'right false']);
    await pick(p, 'right'); await p.wait(30);
    expect(await p.state()).toMatchObject({ solved: false, miss: n + 1 }); expect((await page.locator('#msg').innerText()).length).toBeGreaterThan(30);
    await p.wait(60); await pick(p, 'left'); await p.wait(260);
  }
  expect((await p.state()).solved).toBe(true);
  const after = await kept(page, 'picnic');
  expect(after.words).toEqual(before.words); expect(after.skills).toEqual(before.skills);
  expect(p.errors).toEqual([]);
});

/** The old coat comes off the mirror, and later it opens. Neither asks for a word, so neither counts for one. */
for (const [from, at, id, line, end] of [['rv_s70b_orders', 'rv_s70b_hook', 'unhook', '鱼牌子', 'rv_s70b_end'], ['rv_s70c_corners', 'rv_s70c_inside', 'open', '奶奶的名字', 'rv_s70c_end']] as const) test(`${at}: the coat gives up its secret, and counts for no word`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: from }); await p.until(at); await p.wait(40);
  const s = await p.state(), before = await kept(page, 'picnic');
  expect(s.kind).toBeFalsy(); expect(s.targets.map(t => [t.id, t.right])).toEqual([[id, true]]);
  await pick(p, id); await p.wait(40);
  expect(await p.state()).toMatchObject({ solved: true, miss: 0 });
  expect((await spoken(page)).at(-1)).toContain(line);
  const after = await kept(page, 'picnic');
  expect(after.words).toEqual(before.words); expect(after.skills).toEqual(before.skills);
  await p.until(end); await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  expect((await p.state()).quest).toBe(end); expect(p.errors).toEqual([]);
});

/** Steps that finish a sentence about cloth: how thick, and, as another question, how heavy. A wrong one changes nothing, and says why. */
const CHOSEN: [string, [string, string[], string[]][]][] = [
  ['rv_s70b_orders', [['厚', [], ['细', '脱']], ['粗', [], ['细', '轻']], ['细', [], ['厚', '粗']], ['轻', [], ['粗', '脱']]]],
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
const READ: [string, string[]][] = [['rv_s70a_read', ['leather', 'coat', 'socks']], ['rv_s70b_read', ['box', 'glance', 'happy']], ['rv_s70c_read', ['wipe', 'hair', 'hanger']]];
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
    ['rv_s70a_say', [['出门记得', '回家记得'], ['戴上', '吃掉'], ['帽子', '月亮']], ['出门记得', '戴上', '帽子']],
    ['rv_s70a_say', [['请帮我', '请帮猫'], ['找一下', '画一下'], ['眼镜', '眼睛']], ['请帮我', '找一下', '眼镜']],
    ['rv_s70a_say', [['天气冷了', '天气热了'], ['多穿一件', '少吃一个'], ['毛衣', '月饼']], ['天气冷了', '多穿一件', '毛衣']],
  ],
  [
    ['rv_s70b_say', [['请给我', '请给猫'], ['厚一点儿的', '快一点儿的'], ['外套', '蛋糕']], ['请给我', '厚一点儿的', '外套']],
    ['rv_s70b_say', [['请换一条', '请吃一条'], ['细一点儿的', '长一点儿的'], ['线', '鱼']], ['请换一条', '细一点儿的', '线']],
    ['rv_s70b_say', [['进门前', '睡觉前'], ['请先', '请别'], ['脱鞋', '洗鞋']], ['进门前', '请先', '脱鞋']],
  ],
  [
    ['rv_s70c_say', [['请把', '别把'], ['帽子', '蛋糕'], ['挂起来', '吃下去']], ['请把', '帽子', '挂起来']],
    ['rv_s70c_say', [['请把', '别把'], ['镜子', '月亮'], ['擦干净', '擦脏']], ['请把', '镜子', '擦干净']],
    ['rv_s70c_say', [['那个小伙子', '那只老虎'], ['要去', '不想'], ['理发', '发烧']], ['那个小伙子', '要去', '理发']],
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

/** Each line that is heard matches one of four props. */
const MEANT: [string, string, [string, string][]][] = [
  ['rv_s70a_signs', 'rv_s70a_hear1', [['你看见我的眼镜', 'glasses'], ['外面风大', 'wind'], ['天气冷了', 'sweater'], ['外面太阳很大', 'sunhat']]],
  ['rv_s70a_read', 'rv_s70a_hear2', [['我买了一双白色的袜子', 'socks'], ['外面很冷', 'coat'], ['他穿了一双黑色的皮鞋', 'leather']]],
  ['rv_s70b_signs', 'rv_s70b_hear1', [['冬天冷了', 'thick'], ['进屋前请先脱鞋', 'off'], ['这条线太粗了', 'coarse'], ['妈妈把土豆切得很细', 'fine']]],
  ['rv_s70b_read', 'rv_s70b_hear2', [['出门前他照了一下镜子', 'glance'], ['看你开心的样子', 'happy'], ['这个箱子很轻', 'box']]],
  ['rv_s70c_signs', 'rv_s70c_hear1', [['那个爱笑的姑娘', 'girl'], ['他今天穿了西装', 'suit'], ['那个小伙子非常热情', 'helper']]],
  ['rv_s70c_read', 'rv_s70c_hear2', [['我的头发太长了', 'hair'], ['请把外套挂在门后', 'hanger'], ['他把桌子擦得很干净', 'wipe']]],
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

for (const [from, step] of [['rv_s70a_signs', 'rv_s70a_hear1'], ['rv_s70a_read', 'rv_s70a_hear2'], ['rv_s70a_ink2', 'rv_s70a_stands'], ['rv_s70a_mirror', 'rv_s70a_pig'], ['rv_s70b_signs', 'rv_s70b_hear1'], ['rv_s70b_read', 'rv_s70b_hear2'], ['rv_s70b_hook', 'rv_s70b_pig'], ['rv_s70c_signs', 'rv_s70c_hear1'], ['rv_s70c_read', 'rv_s70c_hear2'], ['rv_s70c_ink2', 'rv_s70c_corners'], ['rv_s70c_inside', 'rv_s70c_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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
  ['rv_s70a_intro', ['tailor', 'likeness']], ['rv_s70a_end', ['tailor', 'likeness']],
  ['rv_s70b_intro', ['tailor', 'eater']], ['rv_s70b_hook', ['tailor', 'likeness']], ['rv_s70b_end', ['tailor', 'likeness']],
  ['rv_s70c_intro', ['tailor', 'courier', 'yu']], ['rv_s70c_inside', ['tailor', 'likeness']], ['rv_s70c_film', ['tailor', 'likeness']], ['rv_s70c_end', ['tailor', 'likeness']],
]);
