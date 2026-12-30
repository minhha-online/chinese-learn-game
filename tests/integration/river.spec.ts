// Stage 18, The lanterns return (design/stage-18-plan.md), played in the single-file build, on the place of the stages before it.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(150_000);
const CHAPTERS: Chapter[] = [
  { n: 'the first chapter of Stage 18', first: 'va_intro', last: 'va_end', words: ['它', '只', '玩', '好玩儿', '歌'], steps: ['va_dragon', 'va_teach1', 'va_signs', 'va_hear', 'va_teach2', 'va_guess', 'va_say', 'va_hunt', 'va_ask', 'va_teach3', 'va_ink', 'va_pig', 'va_none', 'va_alone'], serve: [], lies: ['va_hear', 'va_pig'], tap: ['va_signs', 'va_hear', 'va_guess', 'va_say', 'va_pig'], wrong: 20 },
  { n: 'the second chapter of Stage 18', first: 'vb_intro', last: 'vb_end', words: ['天气', '下雨', '非常', '有的', '有些'], steps: ['vb_guess', 'vb_teach1', 'vb_signs', 'vb_hear', 'vb_teach2', 'vb_say', 'vb_pig', 'vb_know', 'vb_ink', 'vb_tell', 'vb_why', 'vb_here'], serve: [], lies: ['vb_hear', 'vb_pig'], tap: ['vb_guess', 'vb_signs', 'vb_hear', 'vb_say', 'vb_pig', 'vb_tell'], wrong: 20 },
  { n: 'the third chapter of Stage 18', first: 'vc_intro', last: 'vc_end', words: ['事', '唱', '给', '吧'], steps: ['vc_guess', 'vc_teach1', 'vc_like', 'vc_gone', 'vc_teach2', 'vc_hear', 'vc_say', 'vc_song', 'vc_song2', 'vc_still', 'vc_signs', 'vc_ink', 'vc_pig', 'vc_you', 'vc_go', 'vc_all', 'vc_all2'], serve: [], lies: ['vc_hear', 'vc_pig'], tap: ['vc_guess', 'vc_hear', 'vc_say', 'vc_signs', 'vc_pig'], wrong: 20 },
];
CHAPTERS.forEach(checkChapter);

test('one chapter of Stage 18 leads on to the next, to the end, and then it can be played again', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'va_intro' });
  await p.until('vb_intro', 60); await p.until('vc_intro', 60); await p.until('vc_end', 60);
  const s = await kept(page, 'picnic');
  expect(s.at).toMatchObject({ picnic: 'vc_end' });
  for (const c of CHAPTERS) for (const w of c.words) expect(s.words[IDS[w]], w).toMatchObject({ due: s.day + 1, escaped: false });
  // The last text counts the words of HSK 1 the player has met, from the save itself.
  expect(await panel(page)).toContain(`${Object.entries(s.words).filter(([id, w]) => id.startsWith('hsk1_') && w.met).length} từ của HSK 1`);
  await p.key('KeyN');
  expect((await p.state()).quest).toBe('va_intro');
  expect(p.errors).toEqual([]);
});

/** The steps in which a sentence is put together, round by round: the rows to choose from, and the one order that is right. */
const BUILT: [string, string[][], string[]][][] = [
  [['va_say', [['它', '我'], ['想', '不想'], ['玩', '睡觉']], ['它', '想', '玩']], ['va_say', [['很', '不'], ['好玩儿', '好吃', '好看']], ['很', '好玩儿']]],
  [['vb_say', [['今天', '昨天'], ['不要', '要'], ['下雨', '上课']], ['今天', '不要', '下雨']], ['vb_say', [['天气', '包子'], ['非常', '不'], ['好', '冷']], ['天气', '非常', '好']]],
  [['vb_tell', [['有些人', '没有人'], ['知道', '吃'], ['一点儿', '很多']], ['有些人', '知道', '一点儿']]],
  [['vc_say', [['没事', '不好'], ['唱', '吃'], ['吧', '吗']], ['没事', '唱', '吧']], ['vc_say', [['给我们', '我们'], ['唱歌', '做饭'], ['吧', '了']], ['给我们', '唱歌', '吧']]],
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

for (const [id, zh] of [['sing', '我们唱歌吧。'], ['play', '我们玩吧。'], ['home', '我们回家吧。']]) test(`vc_you: ${id} is a right answer, and is said aloud`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'vc_you' });
  await p.wait(60); const s = await p.state();
  expect(s.targets.map(t => t.right)).toEqual([true, true, true]);
  await pick(p, id); await p.wait(20);
  expect(await p.state()).toMatchObject({ solved: true, miss: 0 }); expect((await spoken(page)).at(-1)).toContain(zh);
  expect(p.errors).toEqual([]);
});

/** What is said, and the thing that it means: what is counted, which weather, and who gets the light. */
const MEANT: [string, string, [string, string][]][] = [
  ['va_signs', 'va_hear', [['要一只', 'cat'], ['要一件', 'coat'], ['要一本', 'book']]],
  ['vb_signs', 'vb_hear', [['晚上下雨', 'nightrain'], ['白天下雨', 'dayrain'], ['晚上天气很好', 'nightfine']]],
  ['vc_teach2', 'vc_hear', [['给老师', 'teacher'], ['给它', 'dog'], ['给孩子', 'kid']]],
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

for (const [from, step] of [['va_signs', 'va_hear'], ['va_ink', 'va_pig'], ['vb_signs', 'vb_hear'], ['vb_teach2', 'vb_pig'], ['vc_teach2', 'vc_hear'], ['vc_ink', 'vc_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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

/** Who has to be in plain sight at which step. */
const SIGHT: [string, string[]][] = [['va_intro', ['grandson', 'keeper', 'eater']], ['va_dragon', ['dragon', 'child', 'eater']], ['va_hear', ['villager']], ['va_ask', ['child', 'grandson', 'keeper']], ['va_none', ['villager', 'keeper', 'daughter', 'grandson']], ['va_alone', ['eater']],
  ['vb_intro', ['villager', 'grandson', 'keeper', 'eater']], ['vb_hear', ['dragon']], ['vb_say', ['grandson']], ['vb_know', ['keeper', 'daughter', 'grandson', 'villager']], ['vb_tell', ['villager']], ['vb_why', ['dragon', 'eater', 'child']], ['vb_here', ['eater', 'child', 'keeper']], ['vb_end', ['eater', 'child', 'keeper']],
  ['vc_intro', ['eater', 'child', 'keeper', 'daughter']], ['vc_like', ['eater', 'child', 'keeper']], ['vc_gone', ['eater', 'child', 'keeper']], ['vc_hear', ['eater']], ['vc_say', ['child']], ['vc_song', ['eater', 'child', 'grandson', 'keeper']], ['vc_song2', ['eater', 'child', 'grandson']], ['vc_still', ['eater', 'keeper', 'daughter']], ['vc_you', ['eater', 'child', 'keeper', 'grandson']], ['vc_go', ['villager', 'eater', 'dragon']], ['vc_all', ['eater', 'child', 'grandson', 'keeper', 'daughter']], ['vc_all2', ['eater', 'child', 'grandson', 'keeper', 'daughter']], ['vc_end', ['eater', 'child', 'grandson', 'keeper', 'daughter']]];
type Seen = Record<string, { x: number; y: number; clear: boolean } | null>;
for (const [name, viewport] of SCREENS) for (const [step, all] of SIGHT) test(`${all.join(', ')}: in plain sight at ${step} (${name})`, async ({ page }) => {
  await page.setViewportSize(viewport);
  const p = await visit(page, 'picnic', { step, query: '' });
  await p.wait(140); await p.shot(`sight-${name}-${step}`);
  const seen = (await p.state()).place as unknown as Seen, top = await page.evaluate(() => document.getElementById('panel')!.getBoundingClientRect().top);
  for (const who of all) {
    const at = seen[who];
    expect(at, who).not.toBeNull();
    expect(at!.x > 20 && at!.x < viewport.width - 20, `${who} ${JSON.stringify(at)}`).toBe(true);
    expect(at!.y > 40 && at!.y < top, `${who} above the panel: ${JSON.stringify(at)}`).toBe(true);
    expect(at!.clear, `nobody stands in front of ${who}`).toBe(true);
  }
});

/** A beginner reads the pinyin and the meaning too, so the panel is at its tallest. Another device may draw the text a row or two taller, as GitHub's does: SPARE is kept free for it. On GitHub the text is that tall already, so only the usual gap is asked for. */
const SPARE = process.env.CI ? 12 : 50;
for (const [step, all] of SIGHT.filter(([s]) => /_(intro|dragon|ask|none|know|why|here|like|gone|song|song2|still|go|all|all2)$/.test(s))) test(`a beginner's longer text leaves ${all.join(', ')} in plain sight at ${step} on a phone`, async ({ page }) => {
  await page.setViewportSize(SCREENS[1][1]);
  const p = await visit(page, 'picnic-beginner', { step });
  await p.wait(140);
  const seen = (await p.state()).place as unknown as Seen, top = await page.evaluate(() => document.getElementById('panel')!.getBoundingClientRect().top);
  for (const who of all) expect(seen[who]!.y, who).toBeLessThan(top - SPARE);
});
