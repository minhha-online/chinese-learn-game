// Stage 83, The station that hears itself (design/stage-83-plan.md), played in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(240_000);
const A = ['广播', '收听', '听众', '记者', '广告', '会员', '互联网'], B = ['网址', '网页', '网友', '网购', '线上', '线下', '视频'], C = ['转发', '密码', '扫码', '假', '信息', '判断'];
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 83', first: 'rv_s83a_intro', last: 'rv_s83a_end', words: A,
    steps: ['rv_s83a_teach1', 'rv_s83a_signs', 'rv_s83a_hear1', 'rv_s83a_ink1', 'rv_s83a_teach2', 'rv_s83a_read', 'rv_s83a_hear2', 'rv_s83a_say', 'rv_s83a_ink2', 'rv_s83a_route', 'rv_s83a_pig'],
    serve: [], lies: ['rv_s83a_hear1', 'rv_s83a_hear2', 'rv_s83a_route', 'rv_s83a_pig'], tap: ['rv_s83a_signs', 'rv_s83a_hear1', 'rv_s83a_read', 'rv_s83a_hear2', 'rv_s83a_say', 'rv_s83a_route', 'rv_s83a_pig'], wrong: 18,
  },
  {
    n: 'the second chapter of Stage 83', first: 'rv_s83b_intro', last: 'rv_s83b_end', words: B,
    steps: ['rv_s83b_teach1', 'rv_s83b_signs', 'rv_s83b_hear1', 'rv_s83b_ink1', 'rv_s83b_teach2', 'rv_s83b_read', 'rv_s83b_hear2', 'rv_s83b_say', 'rv_s83b_ink2', 'rv_s83b_gaps', 'rv_s83b_clip', 'rv_s83b_pig'],
    serve: [], lies: ['rv_s83b_hear1', 'rv_s83b_hear2', 'rv_s83b_gaps', 'rv_s83b_pig'], tap: ['rv_s83b_signs', 'rv_s83b_hear1', 'rv_s83b_read', 'rv_s83b_hear2', 'rv_s83b_say', 'rv_s83b_gaps', 'rv_s83b_clip', 'rv_s83b_pig'], wrong: 18,
  },
  {
    n: 'the third chapter of Stage 83', first: 'rv_s83c_intro', last: 'rv_s83c_end', words: C,
    steps: ['rv_s83c_teach1', 'rv_s83c_signs', 'rv_s83c_hear1', 'rv_s83c_ink1', 'rv_s83c_teach2', 'rv_s83c_read', 'rv_s83c_hear2', 'rv_s83c_say', 'rv_s83c_ink2', 'rv_s83c_cards', 'rv_s83c_checks', 'rv_s83c_claim', 'rv_s83c_pig', 'rv_s83c_film'],
    serve: [], lies: ['rv_s83c_hear1', 'rv_s83c_hear2', 'rv_s83c_cards', 'rv_s83c_pig'], tap: ['rv_s83c_signs', 'rv_s83c_hear1', 'rv_s83c_read', 'rv_s83c_hear2', 'rv_s83c_say', 'rv_s83c_cards', 'rv_s83c_checks', 'rv_s83c_claim', 'rv_s83c_pig'], wrong: 18,
  },
];
CHAPTERS.forEach(checkChapter);

/** Stage 82 is not linked yet: the first chapter opens by itself until it is. */
const CHAPTER_IDS = [
  ['rv_s83a_intro', 'rv_s83a_intro', 'rv_s83a_end', ['hsk4_0266', 'hsk4_0682', 'hsk4_0741', 'hsk4_0407', 'hsk4_0267', 'hsk4_0305', 'hsk4_0306']],
  ['rv_s83a_end', 'rv_s83b_intro', 'rv_s83b_end', ['hsk4_0764', 'hsk4_0762', 'hsk4_0763', 'hsk4_0760', 'hsk4_0801', 'hsk4_0802', 'hsk4_0662']],
  ['rv_s83b_end', 'rv_s83c_intro', 'rv_s83c_end', ['hsk4_0964', 'hsk4_0509', 'hsk4_0625', 'hsk4_0320', 'hsk4_0825', 'hsk4_0546']],
] as const;

for (const [prev, start, end, ids] of CHAPTER_IDS) test(`${prev} leads on to ${start} -> ${end}, every word gets reading, listening and writing turns${end === 'rv_s83c_end' ? ', and it replays' : ''}`, async ({ page }) => {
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
  if (end === 'rv_s83c_end') {
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('rv_s83a_intro');
  }
  expect(p.errors).toEqual([]);
});

for (const [step, who] of [['rv_s83a_end', ['reporter', 'likeness']], ['rv_s83b_end', ['reporter', 'likeness']], ['rv_s83c_end', ['reporter', 'likeness', 'eater']]] as const) test(`after a reload at ${step}, the checkpoint is still there`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (let i = 0; i < 2; i++) {
    await p.wait(50); const s = await p.state(), place = s.place as unknown as Record<string, unknown>;
    expect(s.quest).toBe(step); for (const k of who) expect(place[k], k).not.toBeNull();
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  }
  expect(p.errors).toEqual([]);
});

/** Each line names one of four: a line of the broadcast desk, and a toy card. The fourth is never asked for. */
const ROUTES: [string, string, [string, string][], string][] = [
  ['rv_s83a_ink2', 'rv_s83a_route', [['请找记者，她现在正在说话', 'live'], ['请找广告，它只想卖东西', 'ad'], ['请找听众的回答，那是一封信', 'mail']], 'card'],
  ['rv_s83c_ink2', 'rv_s83c_cards', [['门打不开，请写下密码', 'code'], ['请扫码，看看今天有什么菜', 'scan'], ['请把这封信转发给大家', 'send']], 'form'],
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

/** Two steps that ask for no word: only one choice is true, a wrong one says why, and nothing is counted. The old clip is real, and only its new caption is wrong. */
const TRUE: [string, string, string, string[], string, string][] = [
  ['rv_s83b_gaps', 'rv_s83b_clip', 'live', ['old', 'other', 'live'], '这是今天的视频', 'rv_s83b_pig'],
  ['rv_s83c_checks', 'rv_s83c_claim', 'more', ['same', 'more', 'less'], '谁说河边没有人', 'rv_s83c_pig'],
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

/** Steps that finish a sentence about a scene: what is right and what is not. */
const CHOSEN: [string, [string, string[], string[]][]][] = [
  ['rv_s83b_gaps', [['线下', [], ['线上', '网购']], ['线上', [], ['网友', '线下']], ['网址', [], ['网友', '网购']], ['网友', [], ['网页', '网址']]]],
  ['rv_s83c_checks', [['假', [], ['真', '新鲜']], ['信息', [], ['广告', '视频']], ['判断', [], ['扫码', '网购']]]],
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
const READ: [string, string[]][] = [['rv_s83a_read', ['ad', 'net', 'member']], ['rv_s83b_read', ['online', 'offline', 'video']], ['rv_s83c_read', ['info', 'judge', 'fake']]];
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
    ['rv_s83a_say', [['我们想', '小狗想'], ['收听', '吃完'], ['广播', '面包']], ['我们想', '收听', '广播']],
    ['rv_s83a_say', [['这位听众', '这只小猫'], ['想回答', '想吃掉'], ['记者的问题', '记者的手机']], ['这位听众', '想回答', '记者的问题']],
    ['rv_s83a_say', [['广告里的', '冰箱里的'], ['会员卡', '鸡蛋'], ['很便宜', '很好听']], ['广告里的', '会员卡', '很便宜']],
  ],
  [
    ['rv_s83b_say', [['这个网页', '这个鸡蛋'], ['的网址', '的帽子'], ['是什么', '在跳舞']], ['这个网页', '的网址', '是什么']],
    ['rv_s83b_say', [['今天的会议', '今天的蛋糕'], ['在线上', '在树上'], ['开', '睡觉']], ['今天的会议', '在线上', '开']],
    ['rv_s83b_say', [['请把视频', '请把椅子'], ['发给', '借给'], ['网友', '老虎']], ['请把视频', '发给', '网友']],
  ],
  [
    ['rv_s83c_say', [['请先别', '请快点'], ['转发', '吃掉'], ['这条消息', '这条裤子']], ['请先别', '转发', '这条消息']],
    ['rv_s83c_say', [['别告诉', '别借给'], ['别人', '小狗'], ['你的密码', '你的帽子']], ['别告诉', '别人', '你的密码']],
    ['rv_s83c_say', [['我判断', '我听说'], ['这条消息', '这条河'], ['是假的', '是甜的']], ['我判断', '这条消息', '是假的']],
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
  ['rv_s83a_signs', 'rv_s83a_hear1', [['这个节目有很多年轻听众', 'crowd'], ['广播里说', 'says'], ['那位记者正在采访一位医生', 'reporter'], ['爷爷喜欢每天早上收听广播新闻', 'tune']]],
  ['rv_s83a_read', 'rv_s83a_hear2', [['办理会员卡可以打九折', 'member'], ['现在互联网让生活方便多了', 'net'], ['电视上正在播一个有趣的广告', 'ad']]],
  ['rv_s83b_signs', 'rv_s83b_hear1', [['现在很多年轻人喜欢网购', 'shop'], ['你记得那个网站的网址吗', 'site'], ['他经常和网友讨论电影', 'pal'], ['这个网页打不开了', 'page']]],
  ['rv_s83b_read', 'rv_s83b_hear2', [['周末我们准备参加一个线下活动', 'offline'], ['我每天晚上都会看中文学习视频', 'video'], ['今天下午我们有一次线上会议', 'online']]],
  ['rv_s83c_signs', 'rv_s83c_hear1', [['我忘记手机的密码了', 'code'], ['你可以直接扫码点菜', 'scan'], ['请你把这条消息转发给同事', 'forward']]],
  ['rv_s83c_read', 'rv_s83c_hear2', [['别相信网上的假消息', 'fake'], ['你先仔细判断一下吧', 'judge'], ['请确认一下您填写的个人信息', 'info']]],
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

for (const [from, step] of [['rv_s83a_signs', 'rv_s83a_hear1'], ['rv_s83a_read', 'rv_s83a_hear2'], ['rv_s83a_ink2', 'rv_s83a_route'], ['rv_s83a_ink2', 'rv_s83a_pig'], ['rv_s83b_signs', 'rv_s83b_hear1'], ['rv_s83b_read', 'rv_s83b_hear2'], ['rv_s83b_clip', 'rv_s83b_pig'], ['rv_s83c_signs', 'rv_s83c_hear1'], ['rv_s83c_read', 'rv_s83c_hear2'], ['rv_s83c_ink2', 'rv_s83c_cards'], ['rv_s83c_claim', 'rv_s83c_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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
  ['rv_s83a_intro', ['reporter', 'likeness']], ['rv_s83a_end', ['reporter', 'likeness']],
  ['rv_s83b_intro', ['reporter', 'likeness']], ['rv_s83b_end', ['reporter', 'likeness']],
  ['rv_s83c_intro', ['reporter', 'likeness', 'eater']], ['rv_s83c_film', ['reporter', 'likeness', 'eater']], ['rv_s83c_end', ['reporter', 'likeness', 'eater']],
]);
