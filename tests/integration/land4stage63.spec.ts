// Stage 63, Rain on a dry day (design/stage-63-plan.md), played in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(240_000);
const A = ['气候', '温度', '气温', '摄氏度', '零下', '低温', '高温'], B = ['寒冷', '暖和', '降温', '低', '低于', '高于', '降'], C = ['下降', '云', '阳光', '吹', '凉', '干:hsk4_0222'];
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 63', first: 'rv_s63a_intro', last: 'rv_s63a_end', words: A,
    steps: ['rv_s63a_teach1', 'rv_s63a_signs', 'rv_s63a_hear1', 'rv_s63a_ink1', 'rv_s63a_teach2', 'rv_s63a_read', 'rv_s63a_hear2', 'rv_s63a_say', 'rv_s63a_ink2', 'rv_s63a_board', 'rv_s63a_pig'],
    serve: [], lies: ['rv_s63a_hear1', 'rv_s63a_hear2', 'rv_s63a_board', 'rv_s63a_pig'], tap: ['rv_s63a_signs', 'rv_s63a_hear1', 'rv_s63a_read', 'rv_s63a_hear2', 'rv_s63a_say', 'rv_s63a_board', 'rv_s63a_pig'], wrong: 18,
  },
  {
    n: 'the second chapter of Stage 63', first: 'rv_s63b_intro', last: 'rv_s63b_end', words: B,
    steps: ['rv_s63b_teach1', 'rv_s63b_signs', 'rv_s63b_hear1', 'rv_s63b_ink1', 'rv_s63b_teach2', 'rv_s63b_read', 'rv_s63b_hear2', 'rv_s63b_say', 'rv_s63b_ink2', 'rv_s63b_graph', 'rv_s63b_pig'],
    serve: [], lies: ['rv_s63b_hear1', 'rv_s63b_hear2', 'rv_s63b_graph', 'rv_s63b_pig'], tap: ['rv_s63b_signs', 'rv_s63b_hear1', 'rv_s63b_read', 'rv_s63b_hear2', 'rv_s63b_say', 'rv_s63b_graph', 'rv_s63b_pig'], wrong: 18,
  },
  {
    n: 'the third chapter of Stage 63', first: 'rv_s63c_intro', last: 'rv_s63c_end', words: C,
    steps: ['rv_s63c_teach1', 'rv_s63c_signs', 'rv_s63c_hear1', 'rv_s63c_ink1', 'rv_s63c_teach2', 'rv_s63c_read', 'rv_s63c_hear2', 'rv_s63c_say', 'rv_s63c_ink2', 'rv_s63c_jobs', 'rv_s63c_pig', 'rv_s63c_film'],
    serve: [], lies: ['rv_s63c_hear1', 'rv_s63c_hear2', 'rv_s63c_pig'], tap: ['rv_s63c_signs', 'rv_s63c_hear1', 'rv_s63c_read', 'rv_s63c_hear2', 'rv_s63c_say', 'rv_s63c_jobs', 'rv_s63c_pig'], wrong: 18,
  },
];
CHAPTERS.forEach(checkChapter);

/** Stage 62 is not linked yet: the first chapter opens by itself until it is. */
const CHAPTER_IDS = [
  ['rv_s63a_intro', 'rv_s63a_intro', 'rv_s63a_end', ['hsk4_0576', 'hsk4_0773', 'hsk4_0588', 'hsk4_0648', 'hsk4_0471', 'hsk4_0160', 'hsk4_0238']],
  ['rv_s63a_end', 'rv_s63b_intro', 'rv_s63b_end', ['hsk4_0288', 'hsk4_0537', 'hsk4_0335', 'hsk4_0149', 'hsk4_0162', 'hsk4_0239', 'hsk4_0326']],
  ['rv_s63b_end', 'rv_s63c_intro', 'rv_s63c_end', ['hsk4_0786', 'hsk4_0906', 'hsk4_0846', 'hsk4_0092', 'hsk4_0461', 'hsk4_0222']],
] as const;

for (const [prev, start, end, ids] of CHAPTER_IDS) test(`${prev} leads on to ${start} -> ${end}, every word gets reading, listening and writing turns${end === 'rv_s63c_end' ? ', and it replays' : ''}`, async ({ page }) => {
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
  if (end === 'rv_s63c_end') {
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('rv_s63a_intro');
  }
  expect(p.errors).toEqual([]);
});

for (const [step, who] of [['rv_s63a_end', ['forecaster', 'likeness']], ['rv_s63b_end', ['forecaster', 'likeness']], ['rv_s63c_end', ['forecaster', 'likeness']]] as const) test(`after a reload at ${step}, the checkpoint is still there`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (let i = 0; i < 2; i++) {
    await p.wait(50); const s = await p.state(), place = s.place as unknown as Record<string, unknown>;
    expect(s.quest).toBe(step); for (const k of who) expect(place[k], k).not.toBeNull();
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  }
  expect(p.errors).toEqual([]);
});

/** Each report, or graph, is heard once: it names one of four boards, and a wrong one changes nothing. */
const ROUTES: [string, string, [string, string][], string][] = [
  ['rv_s63a_ink2', 'rv_s63a_board', [['今天的气温是零下五摄氏度', 'todaydown'], ['气温是零上五度', 'morup'], ['明天低温', 'mordown'], ['今天的温度是零上五摄氏度', 'todayup']], 'morup'],
  ['rv_s63b_ink2', 'rv_s63b_graph', [['北边的气温低于零度', 'northlow'], ['南边的气温高于零度', 'southhigh'], ['北边的气温高于零度', 'northhigh'], ['南边的气温降到零度以下', 'southlow']], 'southhigh'],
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

/** Steps that finish a sentence about a scene: what is right, what else is right, and what is not. A wrong one changes nothing, and says why. */
const CHOSEN: [string, [string, string[], string[]][]][] = [
  // The weather book with its gaps.
  ['rv_s63c_jobs', [['下降', [], ['阳光', '吹']], ['云', [], ['阳光', '凉']], ['吹', [], ['下降', '云']], ['干:hsk4_0222', [], ['凉', '云']]]],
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
const READ: [string, string[]][] = [['rv_s63a_read', ['subzero', 'heat', 'chill']], ['rv_s63b_read', ['below', 'above', 'fall']], ['rv_s63c_read', ['blow', 'cool', 'dry']]];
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
    ['rv_s63a_say', [['我', '小猫'], ['喜欢', '害怕'], ['这里的气候', '这里的蛋糕']], ['我', '喜欢', '这里的气候']],
    ['rv_s63a_say', [['今天的', '去年的'], ['气温', '价钱'], ['比昨天低', '比蛋糕甜']], ['今天的', '气温', '比昨天低']],
    ['rv_s63a_say', [['最高气温', '最高的人'], ['是', '喜欢'], ['三十摄氏度', '三十个包子']], ['最高气温', '是', '三十摄氏度']],
  ],
  [
    ['rv_s63b_say', [['北方的冬天', '夏天的包子'], ['非常', '一点儿也不'], ['寒冷', '好吃']], ['北方的冬天', '非常', '寒冷']],
    ['rv_s63b_say', [['今天', '去年'], ['突然', '慢慢'], ['降温了', '下雨了']], ['今天', '突然', '降温了']],
    ['rv_s63b_say', [['气温', '价钱'], ['低于', '高于'], ['零度', '房顶']], ['气温', '低于', '零度']],
  ],
  [
    ['rv_s63c_say', [['明天白天的', '昨天晚上的'], ['气温', '房租'], ['会下降', '会跳舞']], ['明天白天的', '气温', '会下降']],
    ['rv_s63c_say', [['外面的风', '屋里的猫'], ['吹得', '睡得'], ['很大', '很甜']], ['外面的风', '吹得', '很大']],
    ['rv_s63c_say', [['外面的衣服', '屋里的鱼'], ['已经', '还没'], ['干了', '睡了']], ['外面的衣服', '已经', '干了']],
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
  ['rv_s63a_signs', 'rv_s63a_hear1', [['今天房间里的温度很舒服', 'indoor'], ['今天的最高气温是三十摄氏度', 'degree'], ['我喜欢这里的气候', 'climate'], ['今天的气温比昨天低五度', 'airtemp']]],
  ['rv_s63a_read', 'rv_s63a_hear2', [['明天会有低温天气', 'chill'], ['夏天高温天气要多喝水', 'heat'], ['北方冬天的晚上常常在零下十度', 'subzero']]],
  ['rv_s63b_signs', 'rv_s63b_hear1', [['春天来了', 'warm'], ['今天的气温比昨天低了很多', 'lower'], ['今天突然降温', 'cooling'], ['北方的冬天非常寒冷', 'frigid']]],
  ['rv_s63b_read', 'rv_s63b_hear2', [['今天的气温低于零度', 'below'], ['今年夏天的气温高于往年', 'above'], ['明天气温会再降几度', 'fall']]],
  ['rv_s63c_signs', 'rv_s63c_hear1', [['天上的白云真好看', 'cloud'], ['今天阳光很好', 'sun'], ['明天白天的气温会下降', 'decline']]],
  ['rv_s63c_read', 'rv_s63c_hear2', [['今天外面的风吹得很大', 'blow'], ['外面的衣服已经干了', 'dry'], ['水凉了', 'cool']]],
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

for (const [from, step] of [['rv_s63a_signs', 'rv_s63a_hear1'], ['rv_s63a_read', 'rv_s63a_hear2'], ['rv_s63a_ink2', 'rv_s63a_board'], ['rv_s63a_ink2', 'rv_s63a_pig'], ['rv_s63b_signs', 'rv_s63b_hear1'], ['rv_s63b_read', 'rv_s63b_hear2'], ['rv_s63b_ink2', 'rv_s63b_graph'], ['rv_s63b_ink2', 'rv_s63b_pig'], ['rv_s63c_signs', 'rv_s63c_hear1'], ['rv_s63c_read', 'rv_s63c_hear2'], ['rv_s63c_ink2', 'rv_s63c_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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
  ['rv_s63a_intro', ['forecaster', 'likeness']], ['rv_s63a_end', ['forecaster', 'likeness']],
  ['rv_s63b_intro', ['forecaster', 'likeness']], ['rv_s63b_end', ['forecaster', 'likeness']],
  ['rv_s63c_intro', ['forecaster', 'likeness']], ['rv_s63c_film', ['forecaster', 'likeness']], ['rv_s63c_end', ['forecaster', 'likeness']],
]);

test('earning the dry 干 leaves the other 干, to work, as it was', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'rv_s63c_intro' });
  await p.until('rv_s63c_end', 90);
  const words = (await kept(page, 'picnic')).words;
  expect(words.hsk4_0222).toMatchObject({ met: true });
  expect(Object.keys(words).filter(k => k !== 'hsk4_0222' && IDS['干'] === k)).toEqual([]);
});
