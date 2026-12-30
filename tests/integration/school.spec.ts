// Stage 13, The Night School (design/stage-13-plan.md), played in the single-file build. It goes on from the end of Stage 12, on the same place.
import { expect, test } from '@playwright/test';
import { IDS, checkChapter, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(150_000);
const CHAPTERS: Chapter[] = [
  { n: 'the first chapter of Stage 13', first: 'ta_intro', last: 'ta_end', words: ['学校', '学生', '老师', '同学', '上学', '学习'], steps: ['ta_guess', 'ta_teach1', 'ta_signs', 'ta_lead', 'ta_teach2', 'ta_say', 'ta_hunt', 'ta_ink', 'ta_pig', 'ta_wish', 'ta_open'], serve: [], lies: ['ta_lead', 'ta_pig'], tap: ['ta_guess', 'ta_signs', 'ta_lead', 'ta_say', 'ta_pig'], wrong: 20 },
  { n: 'the second chapter of Stage 13', first: 'tb_intro', last: 'tb_end', words: ['课', '上课', '下课', '写', '汉字', '问题'], steps: ['tb_teach1', 'tb_guess', 'tb_signs', 'tb_bell', 'tb_ask', 'tb_teach2', 'tb_ink', 'tb_pig', 'tb_eaten', 'tb_big', 'tb_not', 'tb_mend', 'tb_raise', 'tb_ask2', 'tb_good'], serve: [], lies: ['tb_bell', 'tb_pig'], tap: ['tb_guess', 'tb_signs', 'tb_bell', 'tb_ask', 'tb_pig', 'tb_raise'], wrong: 20 },
  { n: 'the third chapter of Stage 13', first: 'tc_intro', last: 'tc_end', words: ['第', '本', '读', '读书', '汉语', '中文'], steps: ['tc_teach1', 'tc_guess', 'tc_shelf', 'tc_teach2', 'tc_signs', 'tc_say', 'tc_ink', 'tc_pig', 'tc_gone', 'tc_tailor', 'tc_page', 'tc_read', 'tc_you'], serve: [], lies: ['tc_shelf', 'tc_pig'], tap: ['tc_guess', 'tc_shelf', 'tc_signs', 'tc_say', 'tc_pig', 'tc_page'], wrong: 20 },
];
CHAPTERS.forEach(checkChapter);

test('Stage 12 leads on to Stage 13, and one chapter to the next, to the end', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'sc_end' });
  await p.until('ta_intro', 3); await p.until('tb_intro', 60); await p.until('tc_intro', 60); await p.until('tc_end', 60);
  const s = await kept(page, 'picnic');
  expect(s.at).toMatchObject({ picnic: 'tc_end' });
  for (const c of CHAPTERS) for (const w of c.words) expect(s.words[IDS[w]], w).toMatchObject({ due: s.day + 1, escaped: false });
  expect(p.errors).toEqual([]);
});

test('whoever has played the stages before elsewhere can go straight to Stage 13, and play it again', async ({ page }) => {
  const p = await visit(page, 'picnic');
  await p.key('KeyV');
  expect((await p.state()).quest).toBe('ta_intro');
  await p.until('tc_end', 120); await p.key('KeyN');
  expect((await p.state()).quest).toBe('ta_intro');
});

/** The steps in which a sentence is put together, round by round: the rows to choose from, and the one order that is right. */
const BUILT: [string, string[][], string[]][][] = [
  [['ta_say', [['你', '我'], ['想', '不想'], ['上学吗', '上班吗']], ['你', '想', '上学吗']], ['ta_say', [['它', '他'], ['想', '不想'], ['学习', '睡觉']], ['它', '想', '学习']]],
  [['tb_ask', [['写', '吃', '买'], ['一个', '一件'], ['汉字', '面包']], ['写', '一个', '汉字']]],
  [['tb_raise', [['我', '你'], ['有', '没有'], ['问题', '名字']], ['我', '有', '问题']]],
  [['tc_say', [['读', '卖', '吃'], ['这本书', '这个苹果']], ['读', '这本书']], ['tc_say', [['我们', '他们'], ['学习', '吃'], ['汉语', '水果']], ['我们', '学习', '汉语']]],
  [['tc_page', [['我们', '他们'], ['都是', '不是'], ['同学', '老师']], ['我们', '都是', '同学']]],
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

test('the third book and three books are two different things to fetch', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'tc_guess' }), went: string[] = [];
  await p.until('tc_shelf');
  for (let i = 0; i < 3; i++) {
    await p.wait(60); const s = await p.state(), id = s.targets.find(t => t.right)!.id;
    went.push(`${(await spoken(page)).at(-1)} ${id}`); expect(s.targets.length).toBe(4);
    await pick(p, id); await p.wait(220);
  }
  expect(went.map(w => [w.includes('第'), w.split(' ').at(-1)])).toEqual([[true, 'third'], [false, 'three'], [true, 'second']]);
  expect(await p.state()).toMatchObject({ solved: true, miss: 0 });
});

for (const [from, step] of [['ta_signs', 'ta_lead'], ['ta_ink', 'ta_pig'], ['tb_signs', 'tb_bell'], ['tb_ink', 'tb_pig'], ['tc_guess', 'tc_shelf'], ['tc_ink', 'tc_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: from });
  await p.key('KeyM', 5); await p.until(step); await p.wait(20);
  const s = await p.state(), before = (await kept(page, 'picnic')).words;
  expect(s.kind).toBeFalsy(); expect(s.targets.length).toBeGreaterThan(1);
  expect(await panel(page)).toContain('Đọc nhé');
  let after: typeof before | null = null;
  for (let i = 0; i < 24 && !after; i++) await p.answer({ done: async () => { after = (await kept(page, 'picnic')).words; } });
  expect(after).toEqual(before);
});

for (const who of ['picnic', 'picnic-strong']) test(`第 and 弟 sound the same, so no listening test lets ${who} hear 弟`, async ({ page }) => {
  const p = await visit(page, who, { step: 'ta_intro' }), heard: string[] = [];
  for (let i = 0; i < 120 && (await p.state()).quest !== 'tc_end'; i++) {
    const before = (await spoken(page)).length, listening = ['T2', 'T7', 'T9', 'T10'].includes((await p.state()).kind);
    await p.answer(); if (listening) heard.push(...(await spoken(page)).slice(before));
  }
  expect((await p.state()).quest).toBe('tc_end');
  expect(heard.length).toBeGreaterThan(5);
  expect(heard.filter(e => e.includes('弟'))).toEqual([]);
});

test('the two days after, the gate asks for every new word of a chapter, in ways it can', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'tb_intro' });
  await p.until('tb_end', 60);
  for (let day = 0; day < 2; day++) {
    await page.evaluate(k => { const v = JSON.parse(localStorage.getItem(k)!); v.day -= 1; for (const w of Object.values(v.words) as { due: number | null; last: number }[]) if (w.due) { w.due -= 1; w.last -= 1; } localStorage.setItem(k, JSON.stringify(v)); }, `${KEY}-picnic`);
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
    expect((await p.state()).quest).toBe('gate');
    await p.until('gateEnd');
  }
  const s = await kept(page, 'picnic');
  expect(CHAPTERS[1].words.filter(w => s.words[IDS[w]].last >= s.day - 1).length).toBe(6);
  expect((await spoken(page)).filter(e => e.startsWith('novoice'))).toEqual([]);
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

const SIGHT = [['ta_intro', 'eater'], ['ta_intro', 'child'], ['ta_intro', 'mother'], ['ta_say', 'eater'], ['ta_wish', 'eater'], ['ta_wish', 'teacher'], ['ta_wish', 'child'], ['ta_open', 'teacher'], ['ta_open', 'eater'], ['ta_end', 'teacher'], ['ta_end', 'eater'], ['tb_intro', 'teacher'], ['tb_intro', 'eater'], ['tb_bell', 'teacher'], ['tb_bell', 'eater'], ['tb_ask', 'eater'], ['tb_eaten', 'eater'], ['tb_big', 'eater'], ['tb_not', 'eater'], ['tb_not', 'teacher'], ['tb_raise', 'eater'], ['tb_raise', 'teacher'], ['tb_ask2', 'eater'], ['tb_ask2', 'teacher'], ['tb_good', 'eater'], ['tb_good', 'teacher'], ['tb_end', 'eater'], ['tb_end', 'teacher'], ['tc_intro', 'teacher'], ['tc_intro', 'eater'], ['tc_intro', 'child'], ['tc_shelf', 'teacher'], ['tc_gone', 'teacher'], ['tc_gone', 'eater'], ['tc_gone', 'child'], ['tc_tailor', 'tailor'], ['tc_tailor', 'eater'], ['tc_page', 'eater'], ['tc_page', 'teacher'], ['tc_read', 'eater'], ['tc_read', 'teacher'], ['tc_read', 'tailor'], ['tc_read', 'child'], ['tc_you', 'eater'], ['tc_you', 'child'], ['tc_end', 'eater'], ['tc_end', 'teacher'], ['tc_end', 'child']] as const;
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
