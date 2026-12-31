// Stage 61, Return to nobody (design/stage-61-plan.md), played in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(240_000);
const A = ['寄', '快递', '发送', '短信', '回复', '回信', '上门'], B = ['取', '袋子', '盒子', '装', '抬', '拉', '推'], C = ['掉', '破', '弄', '修', '修理', '师傅'];
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 61', first: 'rv_s61a_intro', last: 'rv_s61a_end', words: A,
    steps: ['rv_s61a_teach1', 'rv_s61a_signs', 'rv_s61a_hear1', 'rv_s61a_ink1', 'rv_s61a_teach2', 'rv_s61a_read', 'rv_s61a_hear2', 'rv_s61a_say', 'rv_s61a_ink2', 'rv_s61a_reply', 'rv_s61a_pig'],
    serve: [], lies: ['rv_s61a_hear1', 'rv_s61a_hear2', 'rv_s61a_reply', 'rv_s61a_pig'], tap: ['rv_s61a_signs', 'rv_s61a_hear1', 'rv_s61a_read', 'rv_s61a_hear2', 'rv_s61a_say', 'rv_s61a_reply', 'rv_s61a_pig'], wrong: 18,
  },
  {
    n: 'the second chapter of Stage 61', first: 'rv_s61b_intro', last: 'rv_s61b_end', words: B,
    steps: ['rv_s61b_teach1', 'rv_s61b_signs', 'rv_s61b_hear1', 'rv_s61b_ink1', 'rv_s61b_teach2', 'rv_s61b_read', 'rv_s61b_hear2', 'rv_s61b_say', 'rv_s61b_ink2', 'rv_s61b_porch', 'rv_s61b_pig'],
    serve: [], lies: ['rv_s61b_hear1', 'rv_s61b_hear2', 'rv_s61b_porch', 'rv_s61b_pig'], tap: ['rv_s61b_signs', 'rv_s61b_hear1', 'rv_s61b_read', 'rv_s61b_hear2', 'rv_s61b_say', 'rv_s61b_porch', 'rv_s61b_pig'], wrong: 18,
  },
  {
    n: 'the third chapter of Stage 61', first: 'rv_s61c_intro', last: 'rv_s61c_end', words: C,
    steps: ['rv_s61c_teach1', 'rv_s61c_signs', 'rv_s61c_hear1', 'rv_s61c_ink1', 'rv_s61c_teach2', 'rv_s61c_read', 'rv_s61c_hear2', 'rv_s61c_say', 'rv_s61c_ink2', 'rv_s61c_jobs', 'rv_s61c_pig', 'rv_s61c_film'],
    serve: [], lies: ['rv_s61c_hear1', 'rv_s61c_hear2', 'rv_s61c_pig'], tap: ['rv_s61c_signs', 'rv_s61c_hear1', 'rv_s61c_read', 'rv_s61c_hear2', 'rv_s61c_say', 'rv_s61c_jobs', 'rv_s61c_pig'], wrong: 18,
  },
];
CHAPTERS.forEach(checkChapter);

/** Stage 60 is not linked yet: the first chapter opens by itself until it is. */
const CHAPTER_IDS = [
  ['rv_s61a_intro', 'rv_s61a_intro', 'rv_s61a_end', ['hsk4_0319', 'hsk4_0442', 'hsk4_0197', 'hsk4_0167', 'hsk4_0302', 'hsk4_0303', 'hsk4_0628']],
  ['rv_s61a_end', 'rv_s61b_intro', 'rv_s61b_end', ['hsk4_0591', 'hsk4_0122', 'hsk4_0293', 'hsk4_0965', 'hsk4_0712', 'hsk4_0447', 'hsk4_0751']],
  ['rv_s61b_end', 'rv_s61c_intro', 'rv_s61c_end', ['hsk4_0154', 'hsk4_0556', 'hsk4_0535', 'hsk4_0829', 'hsk4_0830', 'hsk4_0654']],
] as const;

for (const [prev, start, end, ids] of CHAPTER_IDS) test(`${prev} leads on to ${start} -> ${end}, every word gets reading, listening and writing turns${end === 'rv_s61c_end' ? ', and it replays' : ''}`, async ({ page }) => {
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
  if (end === 'rv_s61c_end') {
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('rv_s61a_intro');
  }
  expect(p.errors).toEqual([]);
});

for (const [step, who] of [['rv_s61a_end', ['courier', 'an']], ['rv_s61b_end', ['courier', 'an']], ['rv_s61c_end', ['courier', 'an']]] as const) test(`after a reload at ${step}, the checkpoint is still there`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (let i = 0; i < 2; i++) {
    await p.wait(50); const s = await p.state(), place = s.place as unknown as Record<string, unknown>;
    expect(s.quest).toBe(step); for (const k of who) expect(place[k], k).not.toBeNull();
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  }
  expect(p.errors).toEqual([]);
});

/** The steps for the ear with a story of their own: who gets a letter or a message, and which package at the door is fetched or brought. */
const ROUTES: [string, string, [string, string][], string][] = [
  // Grandma or the repairer, by letter or by message. Then the same two packages twice, once fetched and once brought: only the named one opens.
  ['rv_s61a_ink2', 'rv_s61a_reply', [['给奶奶写封回信吧，她不看手机', 'nanletter'], ['师傅明天上门，请发短信回复他', 'mantext'], ['奶奶会用手机了，发短信回复她吧', 'nantext'], ['师傅寄来了一封信，快给他写回信', 'manletter']], 'nantext'],
  ['rv_s61b_ink2', 'rv_s61b_porch', [['师傅来取那个袋子，快给他吧', 'bagout'], ['快递送来一个盒子，请打开看看', 'boxin'], ['这个盒子要寄走，师傅下午来取', 'boxout'], ['推开门看看，有人送来一个袋子', 'bagin']], 'bagin'],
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

/** Steps that finish a sentence about a scene: what is right, what else is right, and what is not. A wrong one changes nothing, and says why. */
const CHOSEN: [string, [string, string[], string[]][]][] = [
  // The job slip with its gaps.
  ['rv_s61c_jobs', [['掉', [], ['取', '推']], ['破', [], ['满', '拉']], ['修', [], ['寄', '抬']], ['师傅', [], ['盒子', '短信']]]],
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
const READ: [string, string[]][] = [['rv_s61a_read', ['cooler', 'hurry', 'waiting']], ['rv_s61b_read', ['lift', 'pullcase', 'pushdoor']], ['rv_s61c_read', ['bike', 'taxi', 'pc']]];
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
    ['rv_s61a_say', [['我', '小猫'], ['想寄', '想吃'], ['快递', '蛋糕']], ['我', '想寄', '快递']],
    ['rv_s61a_say', [['请', '别'], ['给我', '给月亮'], ['发短信', '唱歌']], ['请', '给我', '发短信']],
    ['rv_s61a_say', [['师傅', '大熊猫'], ['明天', '去年'], ['上门吗', '睡觉吗']], ['师傅', '明天', '上门吗']],
  ],
  [
    ['rv_s61b_say', [['我们', '小狗'], ['来取', '来吃'], ['这个盒子', '这张床']], ['我们', '来取', '这个盒子']],
    ['rv_s61b_say', [['请', '别'], ['往外', '往里'], ['拉', '推']], ['请', '往外', '拉']],
    ['rv_s61b_say', [['我们一起', '我一个人'], ['抬', '画'], ['这个大袋子', '那个鸡蛋']], ['我们一起', '抬', '这个大袋子']],
  ],
  [
    ['rv_s61c_say', [['东西', '月亮'], ['掉在', '站在'], ['地上了', '床上了']], ['东西', '掉在', '地上了']],
    ['rv_s61c_say', [['对不起', '太好了'], ['是我', '是小猫'], ['弄坏的', '画的']], ['对不起', '是我', '弄坏的']],
    ['rv_s61c_say', [['师傅', '小朋友'], ['请', '别'], ['修理一下', '睡一下']], ['师傅', '请', '修理一下']],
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
  ['rv_s61a_signs', 'rv_s61a_hear1', [['我想去邮局寄一个包裹', 'posted'], ['刚才我收到了银行发来的短信', 'banker'], ['你的快递已经送到门口了', 'doorway'], ['我刚把今天的会议文件发送给你了', 'sent']]],
  ['rv_s61a_read', 'rv_s61a_hear2', [['我一直没收到他的回信', 'waiting'], ['空调坏了，我约了师傅明天上门修理', 'cooler'], ['请尽快回复我的邮件', 'hurry']]],
  ['rv_s61b_signs', 'rv_s61b_hear1', [['请帮我把这个盒子放到桌子上', 'ontable'], ['我去银行取一点儿钱', 'cash'], ['我已经在电脑上装好了软件', 'install'], ['我需要一个袋子装这些水果', 'fruit']]],
  ['rv_s61b_read', 'rv_s61b_hear2', [['他拉着行李箱走进了机场', 'pullcase'], ['请轻轻推开那扇门', 'pushdoor'], ['我们一起把这张桌子抬起来', 'lift']]],
  ['rv_s61c_signs', 'rv_s61c_hear1', [['这条裤子已经破了', 'torn'], ['别跑得太快，小心东西掉在地上', 'drop'], ['对不起，我把你的杯子弄坏了', 'cup']]],
  ['rv_s61c_read', 'rv_s61c_hear2', [['师傅，麻烦您在前面路口停一下车', 'taxi'], ['这台电脑坏了，需要找人修理一下', 'pc'], ['我的自行车坏了，明天得拿去修', 'bike']]],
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

for (const [from, step] of [['rv_s61a_signs', 'rv_s61a_hear1'], ['rv_s61a_read', 'rv_s61a_hear2'], ['rv_s61a_ink2', 'rv_s61a_reply'], ['rv_s61a_ink2', 'rv_s61a_pig'], ['rv_s61b_signs', 'rv_s61b_hear1'], ['rv_s61b_read', 'rv_s61b_hear2'], ['rv_s61b_ink2', 'rv_s61b_porch'], ['rv_s61b_ink2', 'rv_s61b_pig'], ['rv_s61c_signs', 'rv_s61c_hear1'], ['rv_s61c_read', 'rv_s61c_hear2'], ['rv_s61c_ink2', 'rv_s61c_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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
  ['rv_s61a_intro', ['courier', 'an']], ['rv_s61a_end', ['courier', 'an']],
  ['rv_s61b_intro', ['courier', 'an']], ['rv_s61b_end', ['courier', 'an']],
  ['rv_s61c_intro', ['courier', 'an']], ['rv_s61c_film', ['courier', 'an']], ['rv_s61c_end', ['courier', 'an']],
]);
