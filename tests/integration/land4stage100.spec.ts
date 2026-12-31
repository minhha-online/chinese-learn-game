// Stage 100, A hundred voices (design/stage-100-plan.md), played in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(240_000);
const A = ['各位', '表示', '指', '指出', '并且', '并', '而'], B = ['连', '甚至', '尤其', '更加', '十分', '大大', '于是'], C = ['多么', '吃惊', '竟然', '进行', '通过', '为:hsk4_0767'];
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 100', first: 'rv_s100a_intro', last: 'rv_s100a_end', words: A,
    steps: ['rv_s100a_teach1', 'rv_s100a_signs', 'rv_s100a_hear1', 'rv_s100a_ink1', 'rv_s100a_teach2', 'rv_s100a_read', 'rv_s100a_hear2', 'rv_s100a_say', 'rv_s100a_ink2', 'rv_s100a_apart', 'rv_s100a_points', 'rv_s100a_seats', 'rv_s100a_switch', 'rv_s100a_pig'],
    serve: [], lies: ['rv_s100a_hear1', 'rv_s100a_hear2', 'rv_s100a_points', 'rv_s100a_pig'], tap: ['rv_s100a_signs', 'rv_s100a_hear1', 'rv_s100a_read', 'rv_s100a_hear2', 'rv_s100a_say', 'rv_s100a_apart', 'rv_s100a_points', 'rv_s100a_seats', 'rv_s100a_switch', 'rv_s100a_pig'], wrong: 18,
  },
  {
    n: 'the second chapter of Stage 100', first: 'rv_s100b_intro', last: 'rv_s100b_end', words: B,
    steps: ['rv_s100b_teach1', 'rv_s100b_signs', 'rv_s100b_hear1', 'rv_s100b_ink1', 'rv_s100b_teach2', 'rv_s100b_read', 'rv_s100b_hear2', 'rv_s100b_say', 'rv_s100b_ink2', 'rv_s100b_stress', 'rv_s100b_comers', 'rv_s100b_quiet', 'rv_s100b_dark', 'rv_s100b_pig'],
    serve: [], lies: ['rv_s100b_hear1', 'rv_s100b_hear2', 'rv_s100b_comers', 'rv_s100b_pig'], tap: ['rv_s100b_signs', 'rv_s100b_hear1', 'rv_s100b_read', 'rv_s100b_hear2', 'rv_s100b_say', 'rv_s100b_stress', 'rv_s100b_comers', 'rv_s100b_quiet', 'rv_s100b_dark', 'rv_s100b_pig'], wrong: 18,
  },
  {
    n: 'the third chapter of Stage 100', first: 'rv_s100c_intro', last: 'rv_s100c_end', words: C,
    steps: ['rv_s100c_teach1', 'rv_s100c_signs', 'rv_s100c_hear1', 'rv_s100c_ink1', 'rv_s100c_teach2', 'rv_s100c_read', 'rv_s100c_hear2', 'rv_s100c_say', 'rv_s100c_ink2', 'rv_s100c_count', 'rv_s100c_items', 'rv_s100c_decision', 'rv_s100c_stamp', 'rv_s100c_pig', 'rv_s100c_film'],
    serve: [], lies: ['rv_s100c_hear1', 'rv_s100c_hear2', 'rv_s100c_items', 'rv_s100c_pig'], tap: ['rv_s100c_signs', 'rv_s100c_hear1', 'rv_s100c_read', 'rv_s100c_hear2', 'rv_s100c_say', 'rv_s100c_count', 'rv_s100c_items', 'rv_s100c_decision', 'rv_s100c_stamp', 'rv_s100c_pig'], wrong: 18,
  },
];
CHAPTERS.forEach(checkChapter);

/** Stage 99 is not linked yet: the first chapter opens by itself until it is. */
const CHAPTER_IDS = [
  ['rv_s100a_intro', 'rv_s100a_intro', 'rv_s100a_end', ['hsk4_0247', 'hsk4_0030', 'hsk4_0936', 'hsk4_0939', 'hsk4_0036', 'hsk4_0034', 'hsk4_0182']],
  ['rv_s100a_end', 'rv_s100b_intro', 'rv_s100b_end', ['hsk4_0460', 'hsk4_0647', 'hsk4_0883', 'hsk4_0244', 'hsk4_0652', 'hsk4_0116', 'hsk4_0908']],
  ['rv_s100b_end', 'rv_s100c_intro', 'rv_s100c_end', ['hsk4_0177', 'hsk4_0085', 'hsk4_0388', 'hsk4_0397', 'hsk4_0735', 'hsk4_0767']],
] as const;

for (const [prev, start, end, ids] of CHAPTER_IDS) test(`${prev} leads on to ${start} -> ${end}, every word gets reading, listening and writing turns${end === 'rv_s100c_end' ? ', and it replays' : ''}`, async ({ page }) => {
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
  if (end === 'rv_s100c_end') {
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('rv_s100a_intro');
  }
  expect(p.errors).toEqual([]);
});

/** The last speaker is on the way during the first chapter, and on the square from the second one on, also after a reload. */
for (const [step, who, away] of [['rv_s100a_intro', ['principal'], ['postlady']], ['rv_s100a_end', ['principal'], ['postlady']], ['rv_s100b_intro', ['postlady'], []], ['rv_s100b_end', ['postlady'], []], ['rv_s100c_end', ['likeness', 'postlady'], []]] as const) test(`after a reload at ${step}, the checkpoint and its people are still there`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (let i = 0; i < 2; i++) {
    await p.wait(50); const s = await p.state(), place = s.place as unknown as Record<string, unknown>;
    expect(s.quest).toBe(step); for (const k of who) expect(place[k], k).toBeTruthy(); for (const k of away) expect(place[k], k).toBeFalsy();
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  }
  expect(p.errors).toEqual([]);
});

const VOICES = [...A, ...B, ...C];
/** 为 is two entries: wéi, to serve as, and wèi, for. Each is asked, said and saved on its own, whichever comes first. Other words fill the gate: with room left it asks for words that are not due yet too. */
for (const { id, other } of [{ id: 'hsk4_0767', other: 'hsk3_0373' }, { id: 'hsk3_0373', other: 'hsk4_0767' }]) test(`the gate asks for 为 as ${id}, and leaves ${other} as it was`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'rv_s100a_intro' });
  await page.evaluate(({ k, id, other, more }) => {
    const v = JSON.parse(localStorage.getItem(k)!), day = v.day, rec = (due: number, last: number): object => ({ met: true, heard: 1, read: 1, used: 1, remembered: 0, kinds: [], streak: 0, misses: 0, missed_in: null, escaped: false, last, due, step: 0 });
    v.words = { ...Object.fromEntries(more.map(w => [w, rec(day, day - 9)])), [id]: rec(day, day - 1), [other]: rec(day + 5, day - 1) }; v.day = day - 1; localStorage.setItem(k, JSON.stringify(v));
  }, { k: `${KEY}-picnic`, id, other, more: VOICES.map(w => IDS[w]).filter(w => w !== id && w !== other) });
  await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  expect((await p.state()).quest).toBe('gate');
  const before = (await kept(page, 'picnic')).words[other];
  await p.until('gateEnd');
  const s = await kept(page, 'picnic');
  expect(s.words[id].last).toBe(s.day); expect(s.words[other]).toEqual(before); expect(p.errors).toEqual([]);
});

/** Each line names one of four: a line of the plan, somebody who came, and a line of the minutes. */
const ROUTES: [string, string, [string, string][], string][] = [
  ['rv_s100a_apart', 'rv_s100a_points', [['白天走小路很快', 'day'], ['指着地图上的桥', 'bridge'], ['晚上请走大路', 'night'], ['信要送到门口', 'door']], 'night'],
  ['rv_s100b_stress', 'rv_s100b_comers', [['连小孩子都来开会了', 'child'], ['送信的人十分忙', 'post'], ['听见有鱼', 'cat'], ['奶奶走累了', 'gran']], 'cat'],
  ['rv_s100c_count', 'rv_s100c_items', [['请在门口等', 'room'], ['两条路的计划通过了', 'plan'], ['女孩儿为代表', 'girl'], ['灯多么亮啊', 'lamp']], 'lamp'],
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
const TRUE: [string, string, string, string[], string, string, string][] = [
  ['rv_s100a_points', 'rv_s100a_seats', 'one', ['half', 'one', 'full'], '她还在桥上', 'rv_s100a_switch', '一把是空的'],
  ['rv_s100a_seats', 'rv_s100a_switch', 'swap', ['swap', 'same', 'back'], '白天一条路', 'rv_s100a_pig', '换一条路'],
  ['rv_s100b_comers', 'rv_s100b_quiet', 'quiet', ['loud', 'both', 'quiet'], '现在大家都能听见我了', 'rv_s100b_dark', '声音最小的人'],
  ['rv_s100b_quiet', 'rv_s100b_dark', 'dark', ['dark', 'lit', 'sun'], '大家给大路送来了灯', 'rv_s100b_pig', '连一个灯都没有'],
  ['rv_s100c_ink2', 'rv_s100c_count', 'all', ['name', 'chair', 'all'], '一百个人都举手了', 'rv_s100c_items', '还不够'],
  ['rv_s100c_decision', 'rv_s100c_stamp', 'double', ['double', 'blank', 'single'], '今天晚上就开始', 'rv_s100c_pig', '两条路'],
];
for (const [from, step, right, ids, heard, next, asked] of TRUE) test(`${step}: only the true one is right, and it counts for no word`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: from }); await p.until(step); await p.wait(40);
  const s = await p.state(), before = await kept(page, 'picnic');
  expect(s.kind).toBeFalsy(); expect(s.targets.map(t => [t.id, t.right])).toEqual(ids.map(id => [id, id === right]));
  // The question is heard, and can be heard again: without it nobody could know which one is meant.
  expect((await spoken(page)).at(-1)).toContain(asked); expect(await page.locator('body').innerText()).toContain('Nghe lại');
  for (const id of ids.filter(i => i !== right)) { await pick(p, id); await p.wait(20); expect((await p.state()).solved).toBe(false); expect((await page.locator('#msg').innerText()).length).toBeGreaterThan(30); await p.wait(240); }
  await pick(p, right); await p.wait(40);
  expect((await p.state()).solved).toBe(true); expect((await spoken(page)).at(-1)).toContain(heard);
  const after = await kept(page, 'picnic'); expect(after.words).toEqual(before.words); expect(after.skills).toEqual(before.skills);
  await p.until(next); expect(p.errors).toEqual([]);
});

/** Steps that finish a sentence about a scene. */
const CHOSEN: [string, [string, string[], string[]][]][] = [
  ['rv_s100a_apart', [['并且', [], ['并', '指']], ['并', [], ['并且', '而']], ['而', [], ['各位', '指出']]]],
  ['rv_s100b_stress', [['连', [], ['更加', '大大']], ['尤其', [], ['于是', '大大']], ['更加', [], ['连', '各位']]]],
  ['rv_s100c_decision', [['竟然', [], ['多么', '进行']], ['通过', [], ['吃惊', '多么']], ['为', [], ['通过', '竟然']]]],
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
const READ: [string, string[]][] = [['rv_s100a_read', ['easy', 'cheap', 'simple']], ['rv_s100b_read', ['walk', 'faster', 'notime', 'thanks']], ['rv_s100c_read', ['talks', 'monitor', 'passed']]];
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
    ['rv_s100a_say', [['各位朋友', '各位西瓜'], ['请坐在', '请睡在'], ['椅子上', '桌子下']], ['各位朋友', '请坐在', '椅子上']],
    ['rv_s100a_say', [['大家', '小鸟'], ['都表示', '都忘了'], ['同意', '名字']], ['大家', '都表示', '同意']],
    ['rv_s100a_say', [['这条路', '这条鱼'], ['并不', '非常'], ['远', '饿']], ['这条路', '并不', '远']],
  ],
  [
    ['rv_s100b_say', [['连奶奶', '连月亮'], ['都', '都没'], ['来了', '睡觉']], ['连奶奶', '都', '来了']],
    ['rv_s100b_say', [['我们', '小鸟'], ['十分', '一点儿也不'], ['感谢你', '害怕你']], ['我们', '十分', '感谢你']],
    ['rv_s100b_say', [['雨停了', '饭吃了'], ['于是', '可是'], ['她来开会了', '她去洗澡了']], ['雨停了', '于是', '她来开会了']],
  ],
  [
    ['rv_s100c_say', [['我们的计划', '我们的西瓜'], ['顺利', '慢慢地'], ['通过了', '睡着了']], ['我们的计划', '顺利', '通过了']],
    ['rv_s100c_say', [['大家', '小猫'], ['选她', '画她'], ['为代表', '为椅子']], ['大家', '选她', '为代表']],
    ['rv_s100c_say', [['她', '西瓜'], ['多么', '一点儿也不'], ['勇敢啊', '便宜啊']], ['她', '多么', '勇敢啊']],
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
  ['rv_s100a_signs', 'rv_s100a_hear1', [['她指着地图', 'map'], ['大家都表示同意', 'agree'], ['作文里的错误', 'marks'], ['欢迎各位朋友', 'welcome']]],
  ['rv_s100a_read', 'rv_s100a_hear2', [['简单而有效', 'simple'], ['便宜并且好吃', 'cheap'], ['其实并不难', 'easy']]],
  ['rv_s100b_signs', 'rv_s100b_hear1', [['尤其是游泳和跑步', 'sport'], ['连午饭都没吃', 'lunch'], ['更加方便了', 'metro']]],
  ['rv_s100b_read', 'rv_s100b_hear2', [['十分感谢你', 'thanks'], ['于是我们出门散步', 'walk'], ['甚至没时间', 'notime'], ['大大提高了', 'faster']]],
  ['rv_s100c_signs', 'rv_s100c_hear1', [['竟然做错了', 'wrong'], ['天气多么好', 'nice'], ['非常吃惊', 'news']]],
  ['rv_s100c_read', 'rv_s100c_hear2', [['为我们的班长', 'monitor'], ['进行讨论', 'talks'], ['通过了这次考试', 'passed']]],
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

for (const [from, step] of [['rv_s100a_signs', 'rv_s100a_hear1'], ['rv_s100a_read', 'rv_s100a_hear2'], ['rv_s100a_apart', 'rv_s100a_points'], ['rv_s100a_switch', 'rv_s100a_pig'], ['rv_s100b_signs', 'rv_s100b_hear1'], ['rv_s100b_read', 'rv_s100b_hear2'], ['rv_s100b_stress', 'rv_s100b_comers'], ['rv_s100b_dark', 'rv_s100b_pig'], ['rv_s100c_signs', 'rv_s100c_hear1'], ['rv_s100c_read', 'rv_s100c_hear2'], ['rv_s100c_count', 'rv_s100c_items'], ['rv_s100c_stamp', 'rv_s100c_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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
  ['rv_s100a_intro', ['principal']], ['rv_s100a_end', ['principal']],
  ['rv_s100b_intro', ['postlady']], ['rv_s100b_end', ['postlady']],
  ['rv_s100c_intro', ['principal', 'postlady']], ['rv_s100c_film', ['likeness']], ['rv_s100c_end', ['likeness', 'postlady']],
]);
