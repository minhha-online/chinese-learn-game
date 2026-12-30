// Stage 15, The Sick Dragon (design/stage-15-plan.md), played in the single-file build. It goes on from the end of the stage before, on the same place.
import { expect, test } from '@playwright/test';
import { IDS, checkChapter, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(150_000);
const CHAPTERS: Chapter[] = [
  { n: 'the first chapter of Stage 15', first: 'da_intro', last: 'da_end', words: ['怎么', '怎么样', '觉得', '有点儿', '没事'], steps: ['da_teach1', 'da_ask', 'da_fine', 'da_guess', 'da_teach2', 'da_signs', 'da_nurse', 'da_hunt', 'da_ink', 'da_feel', 'da_pig', 'da_truth'], serve: [], lies: ['da_nurse', 'da_pig'], tap: ['da_ask', 'da_guess', 'da_signs', 'da_nurse', 'da_feel', 'da_pig'], wrong: 20 },
  { n: 'the second chapter of Stage 15', first: 'db_intro', last: 'db_end', words: ['病', '生病', '医生', '医院', '看病'], steps: ['db_teach1', 'db_guess', 'db_say', 'db_doctor', 'db_teach2', 'db_signs', 'db_lead', 'db_ink', 'db_pig', 'db_slept', 'db_busy', 'db_card', 'db_paper'], serve: [], lies: ['db_lead', 'db_pig'], tap: ['db_guess', 'db_say', 'db_signs', 'db_lead', 'db_pig'], wrong: 20 },
  { n: 'the third chapter of Stage 15', first: 'dc_intro', last: 'dc_end', words: ['休息', '一下', '能', '可以', '呢'], steps: ['dc_guess', 'dc_teach1', 'dc_cannot', 'dc_teach2', 'dc_signs', 'dc_say', 'dc_obey', 'dc_hello', 'dc_teach3', 'dc_ask', 'dc_thanks', 'dc_ink', 'dc_pig', 'dc_night', 'dc_awake', 'dc_rain', 'dc_you'], serve: [], lies: ['dc_obey', 'dc_pig'], tap: ['dc_guess', 'dc_signs', 'dc_say', 'dc_obey', 'dc_ask', 'dc_pig'], wrong: 20 },
];
CHAPTERS.forEach(checkChapter);

test('the night school leads on to Stage 15, and one chapter to the next, to the end', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'tc_end' });
  await p.until('da_intro', 3); await p.until('db_intro', 60); await p.until('dc_intro', 60); await p.until('dc_end', 60);
  const s = await kept(page, 'picnic');
  expect(s.at).toMatchObject({ picnic: 'dc_end' });
  for (const c of CHAPTERS) for (const w of c.words) expect(s.words[IDS[w]], w).toMatchObject({ due: s.day + 1, escaped: false });
  expect(p.errors).toEqual([]);
});

test('whoever has played the stages before elsewhere can go straight to Stage 15, and play it again', async ({ page }) => {
  const p = await visit(page, 'picnic');
  await p.key('KeyB');
  expect((await p.state()).quest).toBe('da_intro');
  await p.until('dc_end', 120); await p.key('KeyN');
  expect((await p.state()).quest).toBe('da_intro');
});

/** The steps in which a sentence is put together, round by round: the rows to choose from, and the one order that is right. */
const BUILT: [string, string[][], string[]][][] = [
  [['da_ask', [['你', '我'], ['怎么了', '叫什么', '吃什么']], ['你', '怎么了']]],
  [['da_feel', [['你', '它'], ['觉得', '喜欢'], ['怎么样', '什么']], ['你', '觉得', '怎么样']]],
  [['db_say', [['它', '我'], ['生病了', '下班了', '睡觉了']], ['它', '生病了']], ['db_say', [['我们', '他们'], ['去', '不去'], ['医院', '超市']], ['我们', '去', '医院']]],
  [['dc_say', [['你', '我'], ['可以', '不可以'], ['休息', '上班']], ['你', '可以', '休息']], ['dc_say', [['我们', '它'], ['能', '不能'], ['做', '吃']], ['我们', '能', '做']]],
  [['dc_ask', [['我们很好', '我们不好'], ['你呢', '再见', '谢谢']], ['我们很好', '你呢']]],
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

for (const [from, step] of [['da_signs', 'da_nurse'], ['da_feel', 'da_pig'], ['db_signs', 'db_lead'], ['db_ink', 'db_pig'], ['dc_say', 'dc_obey'], ['dc_ink', 'dc_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: from });
  await p.key('KeyM', 5); await p.until(step); await p.wait(20);
  const s = await p.state(), before = (await kept(page, 'picnic')).words;
  expect(s.kind).toBeFalsy(); expect(s.targets.length).toBeGreaterThan(1);
  expect(await panel(page)).toContain('Đọc nhé');
  let after: typeof before | null = null;
  for (let i = 0; i < 24 && !after; i++) await p.answer({ done: async () => { after = (await kept(page, 'picnic')).words; } });
  expect(after).toEqual(before);
});

for (const id of ['fine', 'rest', 'learn']) test(`asked back by the dragon, the player may answer ${id}, and it is right`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'dc_you' }); await p.wait(30);
  await pick(p, id); expect(await p.state()).toMatchObject({ solved: true, miss: 0 });
});

test('the two days after, the gate asks for every new word of a chapter, in ways it can', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'db_intro' });
  await p.until('db_end', 60);
  for (let day = 0; day < 2; day++) {
    await page.evaluate(k => { const v = JSON.parse(localStorage.getItem(k)!); v.day -= 1; for (const w of Object.values(v.words) as { due: number | null; last: number }[]) if (w.due) { w.due -= 1; w.last -= 1; } localStorage.setItem(k, JSON.stringify(v)); }, `${KEY}-picnic`);
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
    expect((await p.state()).quest).toBe('gate');
    await p.until('gateEnd');
  }
  const s = await kept(page, 'picnic');
  expect(CHAPTERS[1].words.filter(w => s.words[IDS[w]].last >= s.day - 1).length).toBe(5);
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

/** dc_obey is not in the list: this check only compares left and right, and four low tables in a row are always near somebody. It was looked at in pictures. */
const SIGHT = [['da_intro', 'dragon'], ['da_intro', 'eater'], ['da_intro', 'child'], ['da_fine', 'dragon'], ['da_fine', 'eater'], ['da_truth', 'dragon'], ['da_truth', 'eater'], ['da_truth', 'child'], ['da_end', 'dragon'], ['da_end', 'eater'], ['da_end', 'child'], ['db_intro', 'dragon'], ['db_intro', 'eater'], ['db_intro', 'child'], ['db_doctor', 'dragon'], ['db_doctor', 'doctor'], ['db_doctor', 'eater'], ['db_slept', 'dragon'], ['db_slept', 'doctor'], ['db_slept', 'eater'], ['db_busy', 'dragon'], ['db_busy', 'doctor'], ['db_busy', 'eater'], ['db_paper', 'dragon'], ['db_paper', 'doctor'], ['db_end', 'dragon'], ['db_end', 'doctor'], ['dc_intro', 'dragon'], ['dc_intro', 'doctor'], ['dc_cannot', 'dragon'], ['dc_cannot', 'doctor'], ['dc_cannot', 'eater'], ['dc_hello', 'dragon'], ['dc_thanks', 'dragon'], ['dc_thanks', 'eater'], ['dc_night', 'dragon'], ['dc_night', 'eater'], ['dc_awake', 'dragon'], ['dc_awake', 'eater'], ['dc_awake', 'child'], ['dc_rain', 'dragon'], ['dc_rain', 'eater'], ['dc_rain', 'child'], ['dc_you', 'dragon'], ['dc_end', 'dragon'], ['dc_end', 'eater'], ['dc_end', 'child']] as const;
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
