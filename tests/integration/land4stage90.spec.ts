// Stage 90, A rule in the margin (design/stage-90-plan.md), played in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(240_000);
const A = ['法律', '法', '律师', '公共', '规定', '管理', '管'], B = ['单位', '费', '费用', '收费', '免费', '拒绝', '接受'], C = ['反对', '支持', '尊重', '看法', '对于', '不满'];
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 90', first: 'rv_s90a_intro', last: 'rv_s90a_end', words: A,
    steps: ['rv_s90a_teach1', 'rv_s90a_signs', 'rv_s90a_hear1', 'rv_s90a_ink1', 'rv_s90a_teach2', 'rv_s90a_read', 'rv_s90a_hear2', 'rv_s90a_say', 'rv_s90a_ink2', 'rv_s90a_sort', 'rv_s90a_board', 'rv_s90a_pig'],
    serve: [], lies: ['rv_s90a_hear1', 'rv_s90a_hear2', 'rv_s90a_sort', 'rv_s90a_pig'], tap: ['rv_s90a_signs', 'rv_s90a_hear1', 'rv_s90a_read', 'rv_s90a_hear2', 'rv_s90a_say', 'rv_s90a_sort', 'rv_s90a_board', 'rv_s90a_pig'], wrong: 18,
  },
  {
    n: 'the second chapter of Stage 90', first: 'rv_s90b_intro', last: 'rv_s90b_end', words: B,
    steps: ['rv_s90b_teach1', 'rv_s90b_signs', 'rv_s90b_hear1', 'rv_s90b_ink1', 'rv_s90b_teach2', 'rv_s90b_read', 'rv_s90b_hear2', 'rv_s90b_say', 'rv_s90b_ink2', 'rv_s90b_free', 'rv_s90b_blank', 'rv_s90b_pass', 'rv_s90b_change', 'rv_s90b_pig'],
    serve: [], lies: ['rv_s90b_hear1', 'rv_s90b_hear2', 'rv_s90b_pig'], tap: ['rv_s90b_signs', 'rv_s90b_hear1', 'rv_s90b_read', 'rv_s90b_hear2', 'rv_s90b_say', 'rv_s90b_free', 'rv_s90b_blank', 'rv_s90b_pass', 'rv_s90b_change', 'rv_s90b_pig'], wrong: 18,
  },
  {
    n: 'the third chapter of Stage 90', first: 'rv_s90c_intro', last: 'rv_s90c_end', words: C,
    steps: ['rv_s90c_teach1', 'rv_s90c_signs', 'rv_s90c_hear1', 'rv_s90c_ink1', 'rv_s90c_teach2', 'rv_s90c_read', 'rv_s90c_hear2', 'rv_s90c_say', 'rv_s90c_ink2', 'rv_s90c_pin', 'rv_s90c_vote', 'rv_s90c_mine', 'rv_s90c_film', 'rv_s90c_pig'],
    serve: [], lies: ['rv_s90c_hear1', 'rv_s90c_hear2', 'rv_s90c_pin', 'rv_s90c_pig'], tap: ['rv_s90c_signs', 'rv_s90c_hear1', 'rv_s90c_read', 'rv_s90c_hear2', 'rv_s90c_say', 'rv_s90c_pin', 'rv_s90c_vote', 'rv_s90c_mine', 'rv_s90c_pig'], wrong: 18,
  },
];
CHAPTERS.forEach(checkChapter);

/** Stage 89 is not linked yet: the first chapter opens by itself until it is. */
const CHAPTER_IDS = [
  ['rv_s90a_intro', 'rv_s90a_intro', 'rv_s90a_end', ['hsk4_0186', 'hsk4_0184', 'hsk4_0490', 'hsk4_0252', 'hsk4_0272', 'hsk4_0270', 'hsk4_0263']],
  ['rv_s90a_end', 'rv_s90b_intro', 'rv_s90b_end', ['hsk4_0126', 'hsk4_0198', 'hsk4_0199', 'hsk4_0677', 'hsk4_0506', 'hsk4_0413', 'hsk4_0373']],
  ['rv_s90b_end', 'rv_s90c_intro', 'rv_s90c_end', ['hsk4_0188', 'hsk4_0938', 'hsk4_0986', 'hsk4_0419', 'hsk4_0172', 'hsk4_0056']],
] as const;

for (const [prev, start, end, ids] of CHAPTER_IDS) test(`${prev} leads on to ${start} -> ${end}, every word gets reading, listening and writing turns${end === 'rv_s90c_end' ? ', and it replays' : ''}`, async ({ page }) => {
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
  if (end === 'rv_s90c_end') {
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('rv_s90a_intro');
  }
  expect(p.errors).toEqual([]);
});

for (const step of ['rv_s90a_end', 'rv_s90b_end', 'rv_s90c_end']) test(`after a reload at ${step}, the checkpoint is still there`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (let i = 0; i < 2; i++) {
    await p.wait(50); const s = await p.state(), place = s.place as unknown as Record<string, unknown>;
    expect(s.quest).toBe(step); for (const k of ['lawyer', 'courier']) expect(place[k], k).not.toBeNull();
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  }
  expect(p.errors).toEqual([]);
});

/** Steps that ask for no word: a wrong board says why, a right one goes on, and nothing is counted. */
const TRUE: [string, string, string, string[], string, string][] = [
  ['rv_s90a_sort', 'rv_s90a_board', 'rule', ['lunch', 'rule', 'diary'], '公告栏上应该贴村里的规定', 'rv_s90a_pig'],
  ['rv_s90b_ink2', 'rv_s90b_free', 'zero', ['paid', 'blank', 'zero'], '这个服务是免费的', 'rv_s90b_blank'],
  ['rv_s90b_free', 'rv_s90b_blank', 'ask', ['take', 'ask', 'skip'], '这个要收费吗', 'rv_s90b_pass'],
  ['rv_s90b_blank', 'rv_s90b_pass', 'declined', ['paid', 'took', 'declined'], '请把免费的票送给他', 'rv_s90b_change'],
  ['rv_s90b_pass', 'rv_s90b_change', 'zero', ['zero', 'paid', 'blank'], '现在这一张是免费的', 'rv_s90b_pig'],
  ['rv_s90c_pin', 'rv_s90c_vote', 'count', ['clap', 'loud', 'count'], '鼓掌不能决定结果', 'rv_s90c_mine'],
];
for (const [from, step, right, ids, said, next] of TRUE) test(`${step}: only the true one is right, and it counts for no word`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: from }); await p.until(step); await p.wait(40);
  const s = await p.state(), before = await kept(page, 'picnic');
  expect(s.kind).toBeFalsy(); expect(s.targets.map(t => [t.id, t.right])).toEqual(ids.map(id => [id, id === right]));
  for (const id of ids.filter(i => i !== right)) { await pick(p, id); await p.wait(20); expect((await p.state()).solved).toBe(false); expect((await page.locator('#msg').innerText()).length).toBeGreaterThan(30); await p.wait(240); }
  await pick(p, right); await p.wait(40);
  expect((await p.state()).solved).toBe(true); expect((await spoken(page)).at(-1)).toContain(said);
  const after = await kept(page, 'picnic'); expect(after.words).toEqual(before.words); expect(after.skills).toEqual(before.skills);
  await p.until(next); expect(p.errors).toEqual([]);
});

for (const view of ['yes', 'no', 'think']) test(`rv_s90c_mine: the view "${view}" is taken, not marked, and goes on`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'rv_s90c_vote' }); await p.until('rv_s90c_mine'); await p.wait(40);
  const before = await kept(page, 'picnic');
  expect((await p.state()).targets.map(t => t.right)).toEqual([true, true, true]);
  await pick(p, view); await p.wait(40);
  expect(await p.state()).toMatchObject({ solved: true, miss: 0 });
  const after = await kept(page, 'picnic'); expect(after.words).toEqual(before.words); expect(after.skills).toEqual(before.skills);
  await p.until('rv_s90c_film'); expect(p.errors).toEqual([]);
});

/** Reading steps: a notice in Chinese only, and one of four places. */
const READ: [string, string[]][] = [['rv_s90a_read', ['rules', 'time', 'strict']], ['rv_s90b_read', ['museum', 'refuse', 'accept']], ['rv_s90c_read', ['view', 'regard', 'unhappy']]];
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
    ['rv_s90a_say', [['大家都要', '小狗都要'], ['遵守', '吃掉'], ['这条法律', '这条鱼']], ['大家都要', '遵守', '这条法律']],
    ['rv_s90a_say', [['请把', '请别把'], ['时间', '面条'], ['管理好', '睡过去']], ['请把', '时间', '管理好']],
    ['rv_s90a_say', [['在公共场所', '在厨房里'], ['请小声', '请大声'], ['说话', '唱歌']], ['在公共场所', '请小声', '说话']],
  ],
  [
    ['rv_s90b_say', [['请问', '再见'], ['这里', '面条'], ['免费吗', '好吃吗']], ['请问', '这里', '免费吗']],
    ['rv_s90b_say', [['我', '鱼'], ['不能接受', '很喜欢'], ['这笔费用', '这顿饭']], ['我', '不能接受', '这笔费用']],
    ['rv_s90b_say', [['我礼貌地', '我大声地'], ['拒绝了', '画了'], ['收费服务', '收费服装']], ['我礼貌地', '拒绝了', '收费服务']],
  ],
  [
    ['rv_s90c_say', [['我们应该', '小狗应该'], ['尊重', '吃掉'], ['别人的看法', '别人的饺子']], ['我们应该', '尊重', '别人的看法']],
    ['rv_s90c_say', [['我', '鱼'], ['支持', '吃掉'], ['免费回复', '免费面条']], ['我', '支持', '免费回复']],
    ['rv_s90c_say', [['很多人', '很多鱼'], ['对这个结果', '对这碗面条'], ['不满', '不饿']], ['很多人', '对这个结果', '不满']],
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
  ['rv_s90a_signs', 'rv_s90a_hear1', [['问问律师', 'lawyer'], ['应该遵守法律', 'law'], ['请大家小声说话', 'public'], ['没法搬动', 'box']]],
  ['rv_s90a_read', 'rv_s90a_hear2', [['学会管理时间', 'time'], ['学习管得很严', 'strict'], ['学校规定', 'rules']]],
  ['rv_s90b_signs', 'rv_s90b_hear1', [['停车场晚上不收费', 'park'], ['很大的单位', 'work'], ['太费时间了', 'slow'], ['交通费用', 'travel']]],
  ['rv_s90b_read', 'rv_s90b_hear2', [['拒绝了我的邀请', 'refuse'], ['接受了我们的建议', 'accept'], ['今天免费开放', 'museum']]],
  ['rv_s90c_signs', 'rv_s90c_hear1', [['支持我的决定', 'support'], ['不反对你的建议', 'oppose'], ['尊重别人的意见', 'respect']]],
  ['rv_s90c_read', 'rv_s90c_hear2', [['结果很不满', 'unhappy'], ['什么看法', 'view'], ['对于这件事', 'regard']]],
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

for (const [from, step] of [['rv_s90a_signs', 'rv_s90a_hear1'], ['rv_s90a_read', 'rv_s90a_hear2'], ['rv_s90a_ink2', 'rv_s90a_sort'], ['rv_s90a_board', 'rv_s90a_pig'], ['rv_s90b_signs', 'rv_s90b_hear1'], ['rv_s90b_read', 'rv_s90b_hear2'], ['rv_s90b_change', 'rv_s90b_pig'], ['rv_s90c_signs', 'rv_s90c_hear1'], ['rv_s90c_read', 'rv_s90c_hear2'], ['rv_s90c_ink2', 'rv_s90c_pin'], ['rv_s90c_film', 'rv_s90c_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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
  ['rv_s90a_intro', ['lawyer', 'courier']], ['rv_s90a_end', ['lawyer', 'courier']],
  ['rv_s90b_intro', ['lawyer', 'courier']], ['rv_s90b_end', ['lawyer', 'courier']],
  ['rv_s90c_intro', ['lawyer', 'courier']], ['rv_s90c_film', ['lawyer', 'courier']], ['rv_s90c_end', ['lawyer', 'courier']],
]);
