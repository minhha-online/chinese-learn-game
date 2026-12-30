// Stage 18, The lanterns return (design/stage-18-plan.md), played in the single-file build, on the place of the stages before it.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(150_000);
const CHAPTERS: Chapter[] = [
  { n: 'the first chapter of Stage 18', first: 'ra_intro', last: 'ra_end', words: ['它', '只', '玩', '好玩儿', '歌'], steps: ['ra_dragon', 'ra_teach1', 'ra_signs', 'ra_hear', 'ra_teach2', 'ra_guess', 'ra_say', 'ra_hunt', 'ra_ask', 'ra_teach3', 'ra_ink', 'ra_pig', 'ra_none', 'ra_alone'], serve: [], lies: ['ra_hear', 'ra_pig'], tap: ['ra_signs', 'ra_hear', 'ra_guess', 'ra_say', 'ra_pig'], wrong: 20 },
  { n: 'the second chapter of Stage 18', first: 'rb_intro', last: 'rb_end', words: ['天气', '下雨', '非常', '有的', '有些'], steps: ['rb_guess', 'rb_teach1', 'rb_signs', 'rb_hear', 'rb_teach2', 'rb_say', 'rb_pig', 'rb_know', 'rb_ink', 'rb_tell', 'rb_why', 'rb_here'], serve: [], lies: ['rb_hear', 'rb_pig'], tap: ['rb_guess', 'rb_signs', 'rb_hear', 'rb_say', 'rb_pig', 'rb_tell'], wrong: 20 },
  { n: 'the third chapter of Stage 18', first: 'rc_intro', last: 'rc_end', words: ['事', '唱', '给', '吧'], steps: ['rc_guess', 'rc_teach1', 'rc_like', 'rc_gone', 'rc_teach2', 'rc_hear', 'rc_say', 'rc_song', 'rc_song2', 'rc_still', 'rc_signs', 'rc_ink', 'rc_pig', 'rc_you', 'rc_go', 'rc_all', 'rc_all2'], serve: [], lies: ['rc_hear', 'rc_pig'], tap: ['rc_guess', 'rc_hear', 'rc_say', 'rc_signs', 'rc_pig'], wrong: 20 },
];
CHAPTERS.forEach(checkChapter);

test('one chapter of Stage 18 leads on to the next, to the end, and then it can be played again', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'ra_intro' });
  await p.until('rb_intro', 60); await p.until('rc_intro', 60); await p.until('rc_end', 60);
  const s = await kept(page, 'picnic');
  expect(s.at).toMatchObject({ picnic: 'rc_end' });
  for (const c of CHAPTERS) for (const w of c.words) expect(s.words[IDS[w]], w).toMatchObject({ due: s.day + 1, escaped: false });
  // The last text counts the words of HSK 1 the player has met, from the save itself.
  expect(await panel(page)).toContain(`${Object.entries(s.words).filter(([id, w]) => id.startsWith('hsk1_') && w.met).length} từ của HSK 1`);
  await p.key('KeyN');
  expect((await p.state()).quest).toBe('ra_intro');
  expect(p.errors).toEqual([]);
});

/** The steps in which a sentence is put together, round by round: the rows to choose from, and the one order that is right. */
const BUILT: [string, string[][], string[]][][] = [
  [['ra_say', [['它', '我'], ['想', '不想'], ['玩', '睡觉']], ['它', '想', '玩']], ['ra_say', [['很', '不'], ['好玩儿', '好吃', '好看']], ['很', '好玩儿']]],
  [['rb_say', [['今天', '昨天'], ['不要', '要'], ['下雨', '上课']], ['今天', '不要', '下雨']], ['rb_say', [['天气', '包子'], ['非常', '不'], ['好', '冷']], ['天气', '非常', '好']]],
  [['rb_tell', [['有些人', '没有人'], ['知道', '吃'], ['一点儿', '很多']], ['有些人', '知道', '一点儿']]],
  [['rc_say', [['没事', '不好'], ['唱', '吃'], ['吧', '吗']], ['没事', '唱', '吧']], ['rc_say', [['给我们', '我们'], ['唱歌', '做饭'], ['吧', '了']], ['给我们', '唱歌', '吧']]],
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

for (const [id, zh] of [['sing', '我们唱歌吧。'], ['play', '我们玩吧。'], ['home', '我们回家吧。']]) test(`rc_you: ${id} is a right answer, and is said aloud`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'rc_you' });
  await p.wait(60); const s = await p.state();
  expect(s.targets.map(t => t.right)).toEqual([true, true, true]);
  await pick(p, id); await p.wait(20);
  expect(await p.state()).toMatchObject({ solved: true, miss: 0 }); expect((await spoken(page)).at(-1)).toContain(zh);
  expect(p.errors).toEqual([]);
});

/** What is said, and the thing that it means: what is counted, which weather, and who gets the light. */
const MEANT: [string, string, [string, string][]][] = [
  ['ra_signs', 'ra_hear', [['要一只', 'cat'], ['要一件', 'coat'], ['要一本', 'book']]],
  ['rb_signs', 'rb_hear', [['晚上下雨', 'nightrain'], ['白天下雨', 'dayrain'], ['晚上天气很好', 'nightfine']]],
  ['rc_teach2', 'rc_hear', [['给老师', 'teacher'], ['给它', 'dog'], ['给孩子', 'kid']]],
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

for (const [from, step] of [['ra_signs', 'ra_hear'], ['ra_ink', 'ra_pig'], ['rb_signs', 'rb_hear'], ['rb_teach2', 'rb_pig'], ['rc_teach2', 'rc_hear'], ['rc_ink', 'rc_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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
const SIGHT: [string, string[]][] = [['ra_intro', ['grandson', 'keeper', 'eater']], ['ra_dragon', ['dragon', 'child', 'eater']], ['ra_hear', ['ferryman']], ['ra_ask', ['child', 'grandson', 'keeper']], ['ra_none', ['ferryman', 'keeper', 'daughter', 'grandson']], ['ra_alone', ['eater']],
  ['rb_intro', ['ferryman', 'grandson', 'keeper', 'eater']], ['rb_hear', ['dragon']], ['rb_say', ['grandson']], ['rb_know', ['keeper', 'daughter', 'grandson', 'ferryman']], ['rb_tell', ['ferryman']], ['rb_why', ['dragon', 'eater', 'child']], ['rb_here', ['eater', 'child', 'keeper']], ['rb_end', ['eater', 'child', 'keeper']],
  ['rc_intro', ['eater', 'child', 'keeper', 'daughter']], ['rc_like', ['eater', 'child', 'keeper']], ['rc_gone', ['eater', 'child', 'keeper']], ['rc_hear', ['eater']], ['rc_say', ['child']], ['rc_song', ['eater', 'child', 'grandson', 'keeper']], ['rc_song2', ['eater', 'child', 'grandson']], ['rc_still', ['eater', 'keeper', 'daughter']], ['rc_you', ['eater', 'child', 'keeper', 'grandson']], ['rc_go', ['ferryman', 'eater', 'dragon']], ['rc_all', ['eater', 'child', 'grandson', 'keeper', 'daughter']], ['rc_all2', ['eater', 'child', 'grandson', 'keeper', 'daughter']], ['rc_end', ['eater', 'child', 'grandson', 'keeper', 'daughter']]];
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

/** A beginner reads the pinyin and the meaning too, so the panel is at its tallest. Another device may draw the text a row or two taller, as GitHub's does: SPARE is kept free for it. */
const SPARE = 50;
for (const [step, all] of SIGHT.filter(([s]) => /_(intro|dragon|ask|none|know|why|here|like|gone|song|song2|still|go|all|all2)$/.test(s))) test(`a beginner's longer text leaves ${all.join(', ')} in plain sight at ${step} on a phone`, async ({ page }) => {
  await page.setViewportSize(SCREENS[1][1]);
  const p = await visit(page, 'picnic-beginner', { step });
  await p.wait(140);
  const seen = (await p.state()).place as unknown as Seen, top = await page.evaluate(() => document.getElementById('panel')!.getBoundingClientRect().top);
  for (const who of all) expect(seen[who]!.y, who).toBeLessThan(top - SPARE);
});
