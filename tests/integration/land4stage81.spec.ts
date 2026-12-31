// Stage 81, Applause in an empty hall (design/stage-81-plan.md), played in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(240_000);
const A = ['钢琴', '琴', '弹', '首', '歌声', '歌手', '演唱'], B = ['演出', '观众', '观看', '精彩', '播放', '喊', '台'], C = ['激动', '兴奋', '厉害', '棒', '得意', '骄傲'];
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 81', first: 'rv_s81a_intro', last: 'rv_s81a_end', words: A,
    steps: ['rv_s81a_teach1', 'rv_s81a_signs', 'rv_s81a_hear1', 'rv_s81a_ink1', 'rv_s81a_teach2', 'rv_s81a_read', 'rv_s81a_hear2', 'rv_s81a_say', 'rv_s81a_ink2', 'rv_s81a_gaps', 'rv_s81a_bench', 'rv_s81a_pig'],
    serve: [], lies: ['rv_s81a_hear1', 'rv_s81a_hear2', 'rv_s81a_pig'], tap: ['rv_s81a_signs', 'rv_s81a_hear1', 'rv_s81a_read', 'rv_s81a_hear2', 'rv_s81a_say', 'rv_s81a_gaps', 'rv_s81a_bench', 'rv_s81a_pig'], wrong: 18,
  },
  {
    n: 'the second chapter of Stage 81', first: 'rv_s81b_intro', last: 'rv_s81b_end', words: B,
    steps: ['rv_s81b_teach1', 'rv_s81b_signs', 'rv_s81b_hear1', 'rv_s81b_ink1', 'rv_s81b_teach2', 'rv_s81b_read', 'rv_s81b_hear2', 'rv_s81b_say', 'rv_s81b_ink2', 'rv_s81b_machines', 'rv_s81b_pig'],
    serve: [], lies: ['rv_s81b_hear1', 'rv_s81b_hear2', 'rv_s81b_machines', 'rv_s81b_pig'], tap: ['rv_s81b_signs', 'rv_s81b_hear1', 'rv_s81b_read', 'rv_s81b_hear2', 'rv_s81b_say', 'rv_s81b_machines', 'rv_s81b_pig'], wrong: 18,
  },
  {
    n: 'the third chapter of Stage 81', first: 'rv_s81c_intro', last: 'rv_s81c_end', words: C,
    steps: ['rv_s81c_teach1', 'rv_s81c_signs', 'rv_s81c_hear1', 'rv_s81c_ink1', 'rv_s81c_teach2', 'rv_s81c_read', 'rv_s81c_hear2', 'rv_s81c_say', 'rv_s81c_ink2', 'rv_s81c_comments', 'rv_s81c_pig', 'rv_s81c_film'],
    serve: [], lies: ['rv_s81c_hear1', 'rv_s81c_hear2', 'rv_s81c_comments', 'rv_s81c_pig'], tap: ['rv_s81c_signs', 'rv_s81c_hear1', 'rv_s81c_read', 'rv_s81c_hear2', 'rv_s81c_say', 'rv_s81c_comments', 'rv_s81c_pig'], wrong: 18,
  },
];
CHAPTERS.forEach(checkChapter);

/** Stage 80 is not linked yet: the first chapter opens by itself until it is. */
const CHAPTER_IDS = [
  ['rv_s81a_intro', 'rv_s81a_intro', 'rv_s81a_end', ['hsk4_0225', 'hsk4_0578', 'hsk4_0715', 'hsk4_0674', 'hsk4_0245', 'hsk4_0246', 'hsk4_0842']],
  ['rv_s81a_end', 'rv_s81b_intro', 'rv_s81b_end', ['hsk4_0843', 'hsk4_0271', 'hsk4_0269', 'hsk4_0381', 'hsk4_0041', 'hsk4_0285', 'hsk4_0711']],
  ['rv_s81b_end', 'rv_s81c_intro', 'rv_s81c_end', ['hsk4_0368', 'hsk4_0818', 'hsk4_0467', 'hsk4_0010', 'hsk4_0147', 'hsk4_0344']],
] as const;

for (const [prev, start, end, ids] of CHAPTER_IDS) test(`${prev} leads on to ${start} -> ${end}, every word gets reading, listening and writing turns${end === 'rv_s81c_end' ? ', and it replays' : ''}`, async ({ page }) => {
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
  if (end === 'rv_s81c_end') {
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('rv_s81a_intro');
  }
  expect(p.errors).toEqual([]);
});

for (const [step, who] of [['rv_s81a_end', ['singer', 'pianist']], ['rv_s81b_end', ['singer', 'pianist']], ['rv_s81c_end', ['singer', 'stagehand', 'pianist']]] as const) test(`after a reload at ${step}, the checkpoint is still there`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (let i = 0; i < 2; i++) {
    await p.wait(50); const s = await p.state(), place = s.place as unknown as Record<string, unknown>;
    expect(s.quest).toBe(step); for (const k of who) expect(place[k], k).not.toBeNull();
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  }
  expect(p.errors).toEqual([]);
});

/** What is heard names one of the machines, or one of the four who spoke. */
const ROUTES: [string, string, [string, string][], string][] = [
  ['rv_s81b_ink2', 'rv_s81b_machines', [['右边那台', 'right'], ['左边那台', 'left'], ['请喊观众们', 'call']], 'left'],
  ['rv_s81c_ink2', 'rv_s81c_comments', [['我为她感到骄傲', 'pride'], ['她太激动了', 'moved'], ['多得意啊', 'smug'], ['唱得太棒了', 'bang']], 'moved'],
];
for (const [from, step, calls, off] of ROUTES) test(`${step}: what is heard names the right one, and a wrong one changes nothing`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: from }); await p.until(step);
  for (const [n, [zh, id]] of calls.entries()) {
    await p.wait(60); expect((await spoken(page)).at(-1)).toContain(zh); expect((await p.state()).targets.find(t => t.right)!.id).toBe(id);
    if (!n) { await pick(p, off); await p.wait(20); expect((await page.locator('#msg').innerText()).length).toBeGreaterThan(30); expect((await p.state()).miss).toBe(1); await p.wait(200); expect((await p.state()).targets.find(t => t.right)!.id).toBe(id); }
    await pick(p, id); await p.wait(220);
  }
  expect((await p.state()).solved).toBe(true); expect(p.errors).toEqual([]);
});

/** Placing the chair asks for no word: only one place is true, a wrong one says why, and nothing is counted. */
const TRUE: [string, string, string, string[], string, string][] = [
  ['rv_s81a_gaps', 'rv_s81a_bench', 'front', ['top', 'front', 'behind'], '请把椅子放在钢琴前面', 'rv_s81a_pig'],
];
for (const [from, step, right, ids, heard, next] of TRUE) test(`${step}: only the true place is right, and it counts for no word`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: from }); await p.until(step); await p.wait(40);
  const s = await p.state(), before = await kept(page, 'picnic');
  expect(s.kind).toBeFalsy(); expect(s.targets.map(t => [t.id, t.right])).toEqual(ids.map(id => [id, id === right]));
  for (const id of ids.filter(i => i !== right)) { await pick(p, id); await p.wait(20); expect((await p.state()).solved).toBe(false); expect((await page.locator('#msg').innerText()).length).toBeGreaterThan(30); await p.wait(240); }
  await pick(p, right); await p.wait(40);
  expect((await p.state()).solved).toBe(true); expect((await spoken(page)).at(-1)).toContain(heard);
  const after = await kept(page, 'picnic'); expect(after.words).toEqual(before.words); expect(after.skills).toEqual(before.skills);
  await p.until(next); expect(p.errors).toEqual([]);
});

/** The programme with a word gone from each line. */
const CHOSEN: [string, [string, string[], string[]][]][] = [
  ['rv_s81a_gaps', [['首', [], ['台', '本']], ['弹', [], ['喊', '唱']], ['歌手', [], ['钢琴', '歌声']], ['歌声', [], ['歌手', '首']]]],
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

/** Reading steps: a note in Chinese only, and one of four places. */
const READ: [string, string[]][] = [['rv_s81a_read', ['singer', 'voice', 'sing']], ['rv_s81b_read', ['tai', 'play', 'shout']], ['rv_s81c_read', ['smug', 'pride', 'bang']]];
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
    ['rv_s81a_say', [['妹妹', '椅子'], ['每天晚上', '每天吃饭'], ['练习弹钢琴', '练习弹面条']], ['妹妹', '每天晚上', '练习弹钢琴']],
    ['rv_s81a_say', [['我想听', '我想吃'], ['一首', '一条'], ['老歌', '老面']], ['我想听', '一首', '老歌']],
    ['rv_s81a_say', [['这位歌手', '这把椅子'], ['演唱了', '吃掉了'], ['一首歌', '一碗面']], ['这位歌手', '演唱了', '一首歌']],
  ],
  [
    ['rv_s81b_say', [['这台电脑', '这台包子'], ['正在播放', '正在喝掉'], ['比赛', '汤']], ['这台电脑', '正在播放', '比赛']],
    ['rv_s81b_say', [['观众们', '椅子们'], ['正在观看', '正在吃掉'], ['精彩的演出', '精彩的面条']], ['观众们', '正在观看', '精彩的演出']],
    ['rv_s81b_say', [['妈妈', '帽子'], ['在楼下喊', '在楼下飞'], ['我们', '鱼']], ['妈妈', '在楼下喊', '我们']],
  ],
  [
    ['rv_s81c_say', [['听到好消息', '听到坏面条'], ['她', '椅子'], ['非常激动', '非常好吃']], ['听到好消息', '她', '非常激动']],
    ['rv_s81c_say', [['看到比赛', '吃到比赛'], ['大家都', '桌子都'], ['很兴奋', '很咸']], ['看到比赛', '大家都', '很兴奋']],
    ['rv_s81c_say', [['爸爸妈妈', '面条'], ['为你', '为鱼'], ['感到骄傲', '感到好吃']], ['爸爸妈妈', '为你', '感到骄傲']],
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
  ['rv_s81a_signs', 'rv_s81a_hear1', [['楼上传来很好听的琴声', 'qin'], ['客厅里的钢琴很漂亮', 'piano'], ['这首歌很好听', 'shou'], ['妹妹每天晚上练习弹钢琴', 'tan']]],
  ['rv_s81a_read', 'rv_s81a_hear2', [['这位歌手昨晚演唱了一首经典老歌', 'sing'], ['教室里传出学生们快乐的歌声', 'voice'], ['这位年轻的歌手非常受欢迎', 'singer']]],
  ['rv_s81b_signs', 'rv_s81b_hear1', [['昨晚我们一起在家里观看比赛', 'watch'], ['今天晚上八点开始演出', 'show'], ['昨晚的足球比赛非常精彩', 'great'], ['观众们都在鼓掌', 'audience']]],
  ['rv_s81b_read', 'rv_s81b_hear2', [['妈妈在楼下喊我们回家吃饭', 'shout'], ['公司新买了三台电脑', 'tai'], ['电视正在播放足球比赛', 'play']]],
  ['rv_s81c_signs', 'rv_s81c_hear1', [['大家都很兴奋', 'excite'], ['他中文说得真厉害', 'fierce'], ['她非常激动', 'moved']]],
  ['rv_s81c_read', 'rv_s81c_hear2', [['爸爸妈妈都为你感到骄傲', 'pride'], ['你做的蛋糕真棒', 'bang'], ['他有点儿得意', 'smug']]],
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

for (const [from, step] of [['rv_s81a_signs', 'rv_s81a_hear1'], ['rv_s81a_read', 'rv_s81a_hear2'], ['rv_s81a_bench', 'rv_s81a_pig'], ['rv_s81b_signs', 'rv_s81b_hear1'], ['rv_s81b_read', 'rv_s81b_hear2'], ['rv_s81b_ink2', 'rv_s81b_machines'], ['rv_s81b_ink2', 'rv_s81b_pig'], ['rv_s81c_signs', 'rv_s81c_hear1'], ['rv_s81c_read', 'rv_s81c_hear2'], ['rv_s81c_ink2', 'rv_s81c_comments'], ['rv_s81c_ink2', 'rv_s81c_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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
  ['rv_s81a_intro', ['singer', 'pianist']], ['rv_s81a_end', ['singer', 'pianist']],
  ['rv_s81b_intro', ['pianist', 'singer']], ['rv_s81b_end', ['singer', 'pianist']],
  ['rv_s81c_intro', ['singer', 'pianist']], ['rv_s81c_film', ['pianist', 'singer']], ['rv_s81c_end', ['singer', 'pianist', 'stagehand']],
]);
