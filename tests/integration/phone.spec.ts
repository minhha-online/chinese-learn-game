// Stage 17, The phone call home (design/stage-17-plan.md), played in the single-file build, on the place of the stages before it.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(150_000);
const CHAPTERS: Chapter[] = [
  { n: 'the first chapter of Stage 17', first: 'ha_intro', last: 'ha_end', words: ['喂', '您', '先生', '女士', '听见'], steps: ['ha_guess', 'ha_teach1', 'ha_answer', 'ha_voice', 'ha_teach2', 'ha_signs', 'ha_lines', 'ha_ink', 'ha_pig', 'ha_ask', 'ha_father', 'ha_sunday'], serve: [], lies: ['ha_lines', 'ha_pig'], tap: ['ha_guess', 'ha_answer', 'ha_signs', 'ha_lines', 'ha_pig', 'ha_ask'], wrong: 20 },
  { n: 'the second chapter of Stage 17', first: 'hb_intro', last: 'hb_end', words: ['儿子', '女儿', '家人', '男朋友', '女朋友'], steps: ['hb_guess', 'hb_teach1', 'hb_say', 'hb_box', 'hb_teach2', 'hb_signs', 'hb_hear', 'hb_ink', 'hb_pig', 'hb_boy', 'hb_who', 'hb_we', 'hb_truth'], serve: [], lies: ['hb_hear', 'hb_pig'], tap: ['hb_guess', 'hb_say', 'hb_signs', 'hb_hear', 'hb_pig', 'hb_we'], wrong: 20 },
  { n: 'the third chapter of Stage 17', first: 'hc_intro', last: 'hc_end', words: ['住', '房间', '回', '出租车', '见'], steps: ['hc_teach1', 'hc_ask', 'hc_yes', 'hc_guess', 'hc_teach2', 'hc_signs', 'hc_hear', 'hc_hunt', 'hc_ink', 'hc_pig', 'hc_wait', 'hc_joke', 'hc_home', 'hc_you', 'hc_river'], serve: [], lies: ['hc_hear', 'hc_pig'], tap: ['hc_ask', 'hc_guess', 'hc_signs', 'hc_hear', 'hc_pig'], wrong: 20 },
];
CHAPTERS.forEach(checkChapter);

test('one chapter of Stage 17 leads on to the next, to the end, and then it can be played again', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'ha_intro' });
  await p.until('hb_intro', 60); await p.until('hc_intro', 60); await p.until('hc_end', 60);
  const s = await kept(page, 'picnic');
  expect(s.at).toMatchObject({ picnic: 'hc_end' });
  for (const c of CHAPTERS) for (const w of c.words) expect(s.words[IDS[w]], w).toMatchObject({ due: s.day + 1, escaped: false });
  await p.key('KeyN');
  expect((await p.state()).quest).toBe('ha_intro');
  expect(p.errors).toEqual([]);
});

/** The steps in which a sentence is put together, round by round: the rows to choose from, and the one order that is right. */
const BUILT: [string, string[][], string[]][][] = [
  [['ha_answer', [['喂', '再见'], ['您好', '不好', '包子']], ['喂', '您好']]],
  [['ha_ask', [['您', '我'], ['听见', '看见'], ['了吗', '电话']], ['您', '听见', '了吗']]],
  [['hb_say', [['您', '你'], ['是我', '不是我'], ['女儿', '儿子']], ['你', '是我', '女儿']]],
  [['hb_we', [['我们', '他们'], ['都是', '不是'], ['一家人', '朋友']], ['我们', '都是', '一家人']]],
  [['hc_ask', [['你们', '我'], ['回家', '上班'], ['好吗', '好吃']], ['你们', '回家', '好吗']], ['hc_ask', [['我', '他'], ['很想', '不想'], ['见你们', '问你们']], ['我', '很想', '见你们']]],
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

for (const [id, zh] of [['family', '我想见家人。'], ['friends', '我想见朋友。'], ['all', '我想见你们。']]) test(`hc_you: ${id} is a right answer, and is said aloud`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'hc_you' });
  await p.wait(60); const s = await p.state();
  expect(s.targets.map(t => t.right)).toEqual([true, true, true]);
  await pick(p, id); await p.wait(20);
  expect(await p.state()).toMatchObject({ solved: true, miss: 0 }); expect((await spoken(page)).at(-1)).toContain(zh);
  expect(p.errors).toEqual([]);
});

/** What is said, and the thing that it means: whom somebody asks for, who is on the photo, and what one travels in. */
const MEANT: [string, string, [string, string][]][] = [
  ['ha_signs', 'ha_lines', [['女士', 'lady'], ['小朋友', 'kid'], ['先生', 'sir']]],
  ['hb_signs', 'hb_hear', [['男朋友', 'love'], ['儿子', 'son'], ['家人', 'all']]],
  ['hc_signs', 'hc_hear', [['有书', 'books'], ['坐出租车', 'taxi'], ['有猫', 'cat']]],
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

for (const [from, step] of [['ha_signs', 'ha_lines'], ['ha_ink', 'ha_pig'], ['hb_signs', 'hb_hear'], ['hb_ink', 'hb_pig'], ['hc_signs', 'hc_hear'], ['hc_ink', 'hc_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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
const SIGHT: [string, string[]][] = [['ha_intro', ['keeper', 'eater', 'child']], ['ha_answer', ['keeper']], ['ha_voice', ['keeper', 'eater']], ['ha_ask', ['keeper']], ['ha_father', ['keeper', 'eater', 'child']], ['ha_sunday', ['daughter']], ['ha_end', ['keeper', 'eater']], ['hb_intro', ['keeper', 'eater', 'child']], ['hb_say', ['keeper']], ['hb_box', ['keeper', 'eater', 'child']], ['hb_hear', ['keeper']], ['hb_boy', ['daughter', 'grandson']], ['hb_who', ['keeper', 'eater', 'child']], ['hb_we', ['keeper']], ['hb_truth', ['keeper', 'eater']], ['hb_end', ['keeper', 'eater']], ['hc_intro', ['daughter', 'grandson']], ['hc_ask', ['keeper']], ['hc_yes', ['daughter', 'grandson']], ['hc_hear', ['keeper']], ['hc_wait', ['keeper', 'eater', 'child']], ['hc_joke', ['keeper', 'daughter']], ['hc_home', ['keeper', 'daughter', 'grandson', 'child', 'eater']], ['hc_you', ['daughter', 'grandson', 'keeper', 'eater']], ['hc_river', ['keeper', 'daughter', 'grandson', 'eater']], ['hc_end', ['keeper', 'daughter', 'grandson', 'eater']]];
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
for (const [step, all] of SIGHT.filter(([s]) => /_(intro|voice|father|sunday|box|boy|who|truth|yes|wait|joke|home|river)$/.test(s))) test(`a beginner's longer text leaves ${all.join(', ')} in plain sight at ${step} on a phone`, async ({ page }) => {
  await page.setViewportSize(SCREENS[1][1]);
  const p = await visit(page, 'picnic-beginner', { step });
  await p.wait(140);
  const seen = (await p.state()).place as unknown as Seen, top = await page.evaluate(() => document.getElementById('panel')!.getBoundingClientRect().top);
  for (const who of all) expect(seen[who]!.y, who).toBeLessThan(top - SPARE);
});
