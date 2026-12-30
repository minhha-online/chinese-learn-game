// Stage 14, Who Will You Become? (design/stage-14-plan.md), played in the single-file build. It goes on from the end of Stage 13.
import { expect, test } from '@playwright/test';
import { IDS, checkChapter, kept, pick, tallFont, torn, visit, type Chapter } from './meadow';

test.setTimeout(150_000);
const CHAPTERS: Chapter[] = [
  { n: 'the first chapter of Stage 14', first: 'ua_intro', last: 'ua_end', words: ['小学', '小学生', '中学', '中学生', '大学', '大学生'], steps: ['ua_guess', 'ua_teach1', 'ua_signs', 'ua_lead', 'ua_say', 'ua_ink', 'ua_pig', 'ua_wish'], serve: [], lies: ['ua_lead', 'ua_pig'], tap: ['ua_guess', 'ua_signs', 'ua_lead', 'ua_say', 'ua_pig'], wrong: 12 },
  { n: 'the second chapter of Stage 14', first: 'ub_intro', last: 'ub_end', words: ['年', '今年', '去年', '明年', '岁'], steps: ['ub_teach1', 'ub_guess', 'ub_signs', 'ub_lead', 'ub_teach2', 'ub_say', 'ub_ink', 'ub_pig', 'ub_wish'], serve: [], lies: ['ub_lead', 'ub_pig'], tap: ['ub_guess', 'ub_signs', 'ub_lead', 'ub_say', 'ub_pig'], wrong: 12 },
  { n: 'the third chapter of Stage 14', first: 'uc_intro', last: 'uc_end', words: ['国', '中国', '工作', '公司', '会'], steps: ['uc_teach1', 'uc_guess', 'uc_teach2', 'uc_signs', 'uc_lead', 'uc_say', 'uc_ink', 'uc_pig', 'uc_work', 'uc_you'], serve: [], lies: ['uc_lead', 'uc_pig'], tap: ['uc_guess', 'uc_signs', 'uc_lead', 'uc_say', 'uc_pig'], wrong: 12 },
];
CHAPTERS.forEach(checkChapter);

test('Stage 13 leads on to Stage 14, and one chapter to the next, to the end', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'tc_end' });
  await p.until('ua_intro', 3); await p.until('ub_intro', 60); await p.until('uc_intro', 60); await p.until('uc_end', 60);
  await p.key('Enter'); expect((await p.state()).quest).toBe('da_intro');
  const s = await kept(page, 'picnic');
  for (const c of CHAPTERS) for (const w of c.words) expect(s.words[IDS[w]], w).toMatchObject({ due: s.day + 1, escaped: false });
  expect(p.errors).toEqual([]);
});

test('whoever has played the stages before elsewhere can go straight to Stage 14, and play it again', async ({ page }) => {
  const p = await visit(page, 'picnic');
  await p.key('KeyT');
  expect((await p.state()).quest).toBe('ua_intro');
  await p.until('uc_end', 120); await p.key('KeyN');
  expect((await p.state()).quest).toBe('ua_intro');
});

/** The steps in which a sentence is put together: the rows to choose from, and the one order that is right. */
const BUILT: [string, string[][], string[]][] = [
  ['ua_say', [['它', '他'], ['是', '不是'], ['小学生', '中学生', '大学生']], ['它', '是', '小学生']],
  ['ub_say', [['它', '我'], ['今年', '去年'], ['一岁', '十岁']], ['它', '今年', '一岁']],
  ['uc_say', [['我', '他'], ['会', '不会'], ['写字', '做饭']], ['我', '会', '写字']],
];
for (const [step, rows, want] of BUILT) test(`${step}: every wrong order is answered in its own way, and only the right one goes on`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  const told = new Set<string>(), all = rows.reduce<string[][]>((l, row) => l.flatMap(x => row.map(y => [...x, y])), [[]]).filter(x => x.join() !== want.join());
  await p.wait(230);
  for (const picks of [...all, want]) {
    await p.wait(20); for (const id of picks) await pick(p, id);
    const s = await p.state();
    if (picks === want) { expect(s.solved).toBe(true); break; }
    expect(s.solved, picks.join('')).toBe(false);
    told.add(await page.locator('#msg').innerHTML()); expect([...told].at(-1)!.length).toBeGreaterThan(20);
    await p.wait(200);
  }
  expect(told.size).toBeGreaterThanOrEqual(3);
  expect(p.errors).toEqual([]);
});

for (const [name, viewport] of [['desktop', { width: 1280, height: 720 }], ['phone', { width: 390, height: 780 }]] as const) for (const { first, last } of CHAPTERS) test(`no row of text from ${first} on starts with a mark, and no short word is torn (${name})`, async ({ page }) => {
  await page.setViewportSize(viewport);
  const p = await visit(page, 'picnic', { step: first }), bad: string[] = [];
  const look = async (): Promise<void> => { const { quest } = await p.state(); bad.push(...(await torn(page)).map(t => `${quest} ${t}`)); };
  for (let i = 0; i < 60 && (await p.state()).quest !== last; i++) { await look(); await p.answer({ done: look }); }
  await look();
  expect(bad).toEqual([]);
});

const SIGHT = [['ua_intro', 'teacher'], ['ua_intro', 'eater'], ['ua_intro', 'child'], ['ua_say', 'eater'], ['ua_say', 'teacher'], ['ua_wish', 'eater'], ['ua_wish', 'teacher'], ['ua_end', 'eater'], ['ua_end', 'teacher'], ['ub_intro', 'eater'], ['ub_say', 'eater'], ['ub_wish', 'eater'], ['ub_wish', 'teacher'], ['ub_end', 'eater'], ['ub_end', 'teacher'], ['uc_intro', 'tailor'], ['uc_intro', 'eater'], ['uc_intro', 'child'], ['uc_say', 'eater'], ['uc_say', 'tailor'], ['uc_work', 'eater'], ['uc_work', 'tailor'], ['uc_you', 'eater'], ['uc_you', 'tailor'], ['uc_end', 'eater'], ['uc_end', 'child']] as const;
for (const [name, viewport] of [['desktop', { width: 1280, height: 720 }], ['phone', { width: 390, height: 780 }]] as const) for (const [step, who] of SIGHT) test(`the ${who} is in plain sight at ${step} (${name})`, async ({ page }) => {
  await page.setViewportSize(viewport);
  const p = await visit(page, 'picnic', { step, query: '' });
  await p.wait(140); await p.shot(`sight-${name}-${step}`);
  const at = ((await p.state()).place as unknown as Record<typeof who, { x: number; y: number; clear: boolean } | null>)[who];
  expect(at).not.toBeNull();
  expect(at!.x > 20 && at!.x < viewport.width - 20, JSON.stringify(at)).toBe(true);
  expect(at!.y > 40 && at!.y < await page.evaluate(() => document.getElementById('panel')!.getBoundingClientRect().top), `above the panel: ${JSON.stringify(at)}`).toBe(true);
  expect(at!.clear, 'nobody stands in front').toBe(true);
});

/** A beginner reads the pinyin and the meaning too, so the panel is at its tallest; tallFont makes it as tall as on GitHub's machines. */
for (const [step, who] of SIGHT) test(`a beginner's longer text leaves the ${who} in plain sight at ${step} on a phone`, async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 780 });
  const p = await visit(page, 'picnic-beginner', { step });
  await tallFont(page); await p.wait(140);
  const at = ((await p.state()).place as unknown as Record<typeof who, { x: number; y: number } | null>)[who]!;
  expect(at.y).toBeLessThan(await page.evaluate(() => document.getElementById('panel')!.getBoundingClientRect().top) - 12);
});
