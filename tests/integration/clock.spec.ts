// Stage 16, The broken clock (design/stage-16-plan.md), played in the single-file build, on the place of the stages before it.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(150_000);
const CHAPTERS: Chapter[] = [
  { n: 'the first chapter of Stage 16', first: 'ka_intro', last: 'ka_end', words: ['零', '分', '分钟', '小时', '一半'], steps: ['ka_guess', 'ka_up', 'ka_teach1', 'ka_signs', 'ka_lead', 'ka_say', 'ka_ink', 'ka_pig'], serve: [], lies: ['ka_lead', 'ka_pig'], tap: ['ka_guess', 'ka_signs', 'ka_lead', 'ka_say', 'ka_pig'], wrong: 20 },
  { n: 'the second chapter of Stage 16', first: 'kb_intro', last: 'kb_end', words: ['白天', '正在', '还', '再', '时候'], steps: ['kb_teach1', 'kb_guess', 'kb_signs', 'kb_wake', 'kb_teach2', 'kb_hunt', 'kb_say', 'kb_ink', 'kb_pig', 'kb_ask', 'kb_note'], serve: [], lies: ['kb_wake', 'kb_pig'], tap: ['kb_guess', 'kb_signs', 'kb_wake', 'kb_say', 'kb_pig', 'kb_ask'], wrong: 20 },
  { n: 'the third chapter of Stage 16', first: 'kc_intro', last: 'kc_end', words: ['星期', '星期日', '星期天', '号', '时间'], steps: ['kc_teach1', 'kc_guess', 'kc_note', 'kc_signs', 'kc_hear', 'kc_teach2', 'kc_say', 'kc_pig', 'kc_still', 'kc_when', 'kc_have', 'kc_ink', 'kc_run', 'kc_ring'], serve: [], lies: ['kc_hear', 'kc_pig'], tap: ['kc_guess', 'kc_signs', 'kc_hear', 'kc_say', 'kc_pig', 'kc_have'], wrong: 20 },
];
CHAPTERS.forEach(checkChapter);

test('Stage 15 leads on to Stage 16, and one chapter to the next, to the end, and then it can be played again', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'dc_end' });
  await p.until('ka_intro', 3); await p.until('kb_intro', 60); await p.until('kc_intro', 60); await p.until('kc_end', 60);
  const s = await kept(page, 'picnic');
  expect(s.at).toMatchObject({ picnic: 'kc_end' });
  for (const c of CHAPTERS) for (const w of c.words) expect(s.words[IDS[w]], w).toMatchObject({ due: s.day + 1, escaped: false });
  await p.key('KeyN');
  expect((await p.state()).quest).toBe('ka_intro');
  expect(p.errors).toEqual([]);
});

/** The steps in which a sentence is put together, round by round: the rows to choose from, and the one order that is right. */
const BUILT: [string, string[][], string[]][][] = [
  [['ka_say', [['吃', '买'], ['一半', '一个']], ['吃', '一半']], ['ka_say', [['睡', '吃'], ['十', '三'], ['分钟', '小时']], ['睡', '十', '分钟']]],
  [['kb_say', [['不要再', '我还要'], ['睡', '吃']], ['不要再', '睡']], ['kb_say', [['大家', '它'], ['正在', '不'], ['睡觉', '上课']], ['大家', '正在', '睡觉']]],
  [['kb_ask', [['你', '它'], ['什么时候', '在哪儿'], ['睡觉', '吃饭']], ['你', '什么时候', '睡觉']]],
  [['kc_say', [['今天', '明天'], ['是', '不是'], ['星期天', '星期一']], ['今天', '是', '星期天']]],
  [['kc_have', [['我们', '他们'], ['有', '没有'], ['时间', '问题']], ['我们', '有', '时间']]],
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

/** What is said, and the thing that it means: a point in time is not a stretch of time, and a day of the week is not a date. */
const MEANT: [string, string, [string, string][]][] = [
  ['ka_signs', 'ka_lead', [['三个小时', 'hours'], ['零点十分', 'zero'], ['十分钟', 'span']]],
  ['kb_signs', 'kb_wake', [['白天', 'dayNap'], ['晚上', 'nightBook'], ['白天', 'dayBook']]],
  ['kc_signs', 'kc_hear', [['一个星期', 'whole'], ['七号', 'seven'], ['星期天', 'sunday']]],
];
for (const [from, step, calls] of MEANT) test(`${step}: each line that is heard means one of four things, and that one is right`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: from });
  await p.until(step);
  for (const [zh, id] of calls) {
    await p.wait(60); const s = await p.state();
    expect((await spoken(page)).at(-1)).toContain(zh); expect(s.targets.length).toBe(4); expect(s.targets.find(t => t.right)!.id).toBe(id);
    await pick(p, id); await p.wait(220);
  }
  expect(await p.state()).toMatchObject({ solved: true, miss: 0 });
});

for (const [from, step] of [['ka_signs', 'ka_lead'], ['ka_ink', 'ka_pig'], ['kb_signs', 'kb_wake'], ['kb_ink', 'kb_pig'], ['kc_signs', 'kc_hear'], ['kc_say', 'kc_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: from });
  await p.key('KeyM', 5); await p.until(step); await p.wait(20);
  const s = await p.state(), before = (await kept(page, 'picnic')).words;
  expect(s.kind).toBeFalsy(); expect(s.targets.length).toBeGreaterThan(1);
  expect(await panel(page)).toContain('Đọc nhé');
  let after: typeof before | null = null;
  for (let i = 0; i < 24 && !after; i++) await p.answer({ done: async () => { after = (await kept(page, 'picnic')).words; } });
  expect(after).toEqual(before);
});

for (const { first, last, words } of CHAPTERS) test(`the two days after ${last}, the gate asks for every new word of the chapter, in ways it can`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: first });
  await p.until(last, 60);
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

/** Words of the big line that begin in one row and end in the next. */
const split = (page: Page): Promise<string[]> => page.evaluate(words => [...document.querySelectorAll('#say .line, #msg .line')].flatMap(line => {
  const all = [...line.querySelectorAll('svg.hz')].map(a => { const r = a.getBoundingClientRect(); return { ch: a.getAttribute('aria-label')!, y: r.top + r.height / 2 }; });
  return all.flatMap((a, i) => words.filter(w => all.slice(i, i + w.length).map(x => x.ch).join('') === w && Math.abs(all[i + w.length - 1].y - a.y) > 12));
}), Object.keys(IDS).filter(w => w.length > 1));

const SCREENS = [['desktop', { width: 1280, height: 720 }], ['phone', { width: 390, height: 780 }]] as const;
for (const [name, viewport] of SCREENS) for (const { first, last } of CHAPTERS) test(`no row of text from ${first} on starts with a mark, and no short word is torn (${name})`, async ({ page }) => {
  await page.setViewportSize(viewport);
  const p = await visit(page, 'picnic', { step: first }), bad: string[] = [];
  const look = async (): Promise<void> => { const { quest } = await p.state(); bad.push(...[...await torn(page), ...await split(page)].map(t => `${quest} ${t}`)); };
  for (let i = 0; i < 60 && (await p.state()).quest !== last; i++) { await look(); await p.answer({ done: look }); }
  await look();
  expect(bad).toEqual([]);
});

const SIGHT = [['ka_intro', 'eater'], ['ka_intro', 'child'], ['ka_up', 'keeper'], ['ka_up', 'eater'], ['ka_up', 'child'], ['ka_lead', 'keeper'], ['ka_say', 'keeper'], ['ka_end', 'keeper'], ['ka_end', 'eater'], ['kb_intro', 'keeper'], ['kb_intro', 'child'], ['kb_intro', 'eater'], ['kb_wake', 'keeper'], ['kb_say', 'eater'], ['kb_ask', 'keeper'], ['kb_note', 'eater'], ['kb_note', 'child'], ['kb_end', 'keeper'], ['kb_end', 'eater'], ['kc_intro', 'keeper'], ['kc_intro', 'eater'], ['kc_note', 'eater'], ['kc_hear', 'keeper'], ['kc_say', 'eater'], ['kc_still', 'keeper'], ['kc_when', 'keeper'], ['kc_when', 'eater'], ['kc_have', 'keeper'], ['kc_run', 'keeper'], ['kc_run', 'eater'], ['kc_run', 'child'], ['kc_ring', 'keeper'], ['kc_ring', 'eater'], ['kc_ring', 'child'], ['kc_end', 'keeper'], ['kc_end', 'eater']] as const;
for (const [name, viewport] of SCREENS) for (const [step, who] of SIGHT) test(`the ${who} is in plain sight at ${step} (${name})`, async ({ page }) => {
  await page.setViewportSize(viewport);
  const p = await visit(page, 'picnic', { step, query: '' });
  await p.wait(140); await p.shot(`sight-${name}-${step}`);
  const at = ((await p.state()).place as unknown as Record<typeof who, { x: number; y: number; clear: boolean } | null>)[who];
  expect(at).not.toBeNull();
  expect(at!.x > 20 && at!.x < viewport.width - 20, JSON.stringify(at)).toBe(true);
  expect(at!.y > 40 && at!.y < await page.evaluate(() => document.getElementById('panel')!.getBoundingClientRect().top), `above the panel: ${JSON.stringify(at)}`).toBe(true);
  expect(at!.clear, 'nobody stands in front').toBe(true);
});

/** A beginner reads the pinyin and the meaning too, so the panel is at its tallest. Another device may draw the text a row or two taller, as GitHub's does: SPARE is kept free for it. */
const SPARE = 50;
for (const [step, who] of SIGHT.filter(([s]) => /_(intro|up|note|still|when|run|ring)$/.test(s))) test(`a beginner's longer text leaves the ${who} in plain sight at ${step} on a phone`, async ({ page }) => {
  await page.setViewportSize(SCREENS[1][1]);
  const p = await visit(page, 'picnic-beginner', { step });
  await p.wait(140);
  const at = ((await p.state()).place as unknown as Record<typeof who, { x: number; y: number } | null>)[who]!;
  expect(at.y).toBeLessThan(await page.evaluate(() => document.getElementById('panel')!.getBoundingClientRect().top) - SPARE);
});
