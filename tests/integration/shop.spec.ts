// Stage 12, The Costume Shop (design/stage-12-plan.md), played in the single-file build. It goes on from the end of Stage 11, on the same place.
import { expect, test } from '@playwright/test';
import { IDS, checkChapter, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(150_000);
const CHAPTERS: Chapter[] = [
  { n: 'the first chapter of Stage 12', first: 'sa_intro', last: 'sa_end', words: ['店', '商店', '超市', '衣服', '穿', '件'], steps: ['sa_guess', 'sa_teach1', 'sa_signs', 'sa_lead', 'sa_door', 'sa_teach2', 'sa_dress', 'sa_pig', 'sa_ink', 'sa_tooth'], serve: [], lies: ['sa_lead', 'sa_pig'], tap: ['sa_guess', 'sa_signs', 'sa_lead', 'sa_dress', 'sa_pig'], wrong: 20 },
  { n: 'the second chapter of Stage 12', first: 'sb_intro', last: 'sb_end', words: ['这个', '那个', '哪', '这些', '那些', '哪些'], steps: ['sb_teach', 'sb_signs', 'sb_point', 'sb_ask', 'sb_hunt', 'sb_ink', 'sb_pig', 'sb_fit', 'sb_window'], serve: [], lies: ['sb_point', 'sb_pig'], tap: ['sb_signs', 'sb_point', 'sb_ask', 'sb_pig'], wrong: 20 },
  { n: 'the third chapter of Stage 12', first: 'sc_intro', last: 'sc_end', words: ['新', '漂亮', '真', '几', '元', '千'], steps: ['sc_teach1', 'sc_price', 'sc_teach2', 'sc_new', 'sc_sign', 'sc_sell', 'sc_pig', 'sc_lady', 'sc_give', 'sc_not', 'sc_say', 'sc_mine', 'sc_collar'], serve: [], lies: ['sc_price', 'sc_pig'], tap: ['sc_price', 'sc_new', 'sc_sell', 'sc_pig', 'sc_say'], wrong: 18 },
];
CHAPTERS.forEach(checkChapter);

test('Stage 11 leads on to Stage 12, and one chapter to the next, to the end', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'lc_end' });
  await p.until('sa_intro', 3); await p.until('sb_intro', 60); await p.until('sc_intro', 60); await p.until('sc_end', 60);
  const s = await kept(page, 'picnic');
  expect(s.at).toMatchObject({ picnic: 'sc_end' });
  for (const c of CHAPTERS) for (const w of c.words) expect(s.words[IDS[w]], w).toMatchObject({ due: s.day + 1, escaped: false });
  expect(p.errors).toEqual([]);
});

test('whoever has played the stages before elsewhere can go straight to Stage 12, and play it again', async ({ page }) => {
  const p = await visit(page, 'picnic');
  await p.key('KeyR');
  expect((await p.state()).quest).toBe('sa_intro');
  await p.until('sc_end', 120); await p.key('KeyN');
  expect((await p.state()).quest).toBe('sa_intro');
});

/** The steps in which a sentence is put together, round by round: the rows to choose from, and the one order that is right. */
const BUILT: [string, string[][], string[]][][] = [
  [['sa_dress', [['穿', '吃', '卖'], ['衣服', '面包']], ['穿', '衣服']], ['sa_dress', [['买', '卖'], ['一件', '一个'], ['衣服', '包子']], ['买', '一件', '衣服']]],
  [['sb_ask', [['你', '我'], ['喜欢', '不喜欢'], ['哪个', '那个']], ['你', '喜欢', '哪个']], ['sb_ask', [['你们', '我们'], ['喜欢', '卖'], ['哪些', '那些', '哪个']], ['你们', '喜欢', '哪些']]],
  [['sc_sell', [['你', '我'], ['要', '卖'], ['几件', '一件']], ['你', '要', '几件']], ['sc_sell', [['这件', '那件'], ['真', '不'], ['漂亮', '冷']], ['这件', '真', '漂亮']]],
  [['sc_say', [['你', '我'], ['真', '不'], ['漂亮', '贵']], ['你', '真', '漂亮']]],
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

test('what one points at depends on who points, and on how many there are', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'sb_signs' }), went: string[] = [];
  await p.until('sb_point');
  for (let i = 0; i < 4; i++) {
    await p.wait(60); const s = await p.state(), id = s.targets.find(t => t.right)!.id;
    went.push(`${(await spoken(page)).at(-1)} ${id}`); expect(s.targets.length).toBe(4);
    await pick(p, id); await p.wait(220);
  }
  expect(went.map(w => w.split(' ')[2])).toEqual(['oneleft', 'manyleft', 'oneright', 'manyright']);
  expect(await p.state()).toMatchObject({ solved: true, miss: 0 });
});

for (const [from, step] of [['sa_signs', 'sa_lead'], ['sa_dress', 'sa_pig'], ['sb_signs', 'sb_point'], ['sb_ink', 'sb_pig'], ['sc_teach1', 'sc_price'], ['sc_sell', 'sc_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: from });
  await p.key('KeyM', 5); await p.until(step); await p.wait(20);
  const s = await p.state(), before = (await kept(page, 'picnic')).words;
  expect(s.kind).toBeFalsy(); expect(s.targets.length).toBeGreaterThan(1);
  expect(await panel(page)).toContain('Đọc nhé');
  let after: typeof before | null = null;
  for (let i = 0; i < 8 && !after; i++) await p.answer({ done: async () => { after = (await kept(page, 'picnic')).words; } });
  expect(after).toEqual(before);
});

test('哪 and 那 differ only in the tone, so no listening test asks for 哪', async ({ page }) => {
  for (const who of ['picnic', 'picnic-strong']) {
    const p = await visit(page, who, { step: 'sa_intro' }), heard: string[] = [];
    for (let i = 0; i < 120 && (await p.state()).quest !== 'sc_end'; i++) {
      const before = (await spoken(page)).length, listening = ['T2', 'T7', 'T9', 'T10'].includes((await p.state()).kind);
      await p.answer(); if (listening) heard.push(...(await spoken(page)).slice(before));
    }
    expect((await p.state()).quest).toBe('sc_end');
    expect(heard.length).toBeGreaterThan(5);
    expect(heard.filter(e => e.includes('哪'))).toEqual([]);
  }
});

test('the two days after, the gate asks for every new word of a chapter, in ways it can', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'sb_intro' });
  await p.until('sb_end', 60);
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

const SIGHT = [['sa_intro', 'eater'], ['sa_intro', 'mother'], ['sa_intro', 'child'], ['sa_door', 'tailor'], ['sa_dress', 'eater'], ['sa_tooth', 'eater'], ['sa_tooth', 'tailor'], ['sa_tooth', 'child'], ['sb_intro', 'eater'], ['sb_intro', 'tailor'], ['sb_point', 'eater'], ['sb_point', 'child'], ['sb_ask', 'eater'], ['sb_fit', 'eater'], ['sb_window', 'eater'], ['sc_intro', 'eater'], ['sc_intro', 'tailor'], ['sc_price', 'tailor'], ['sc_lady', 'eater'], ['sc_give', 'eater'], ['sc_not', 'eater'], ['sc_not', 'tailor'], ['sc_say', 'eater'], ['sc_mine', 'eater'], ['sc_collar', 'eater'], ['sc_end', 'eater']] as const;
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
