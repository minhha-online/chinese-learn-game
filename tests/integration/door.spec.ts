// Stage 20, A door with two outsides (design/stage-20-plan.md), played in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, kept, panel, pick, spoken, tallFont, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(240_000);
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 20', first: 'oa_intro', last: 'oa_end',
    words: ['门', '门口', '出门', '出', '出来', '出去'],
    steps: ['oa_teach1', 'oa_signs1', 'oa_hear1', 'oa_ink1', 'oa_teach2', 'oa_signs2', 'oa_hear2', 'oa_say', 'oa_ink2', 'oa_pig'],
    serve: [], lies: ['oa_hear1', 'oa_hear2', 'oa_pig'],
    tap: ['oa_signs1', 'oa_hear1', 'oa_signs2', 'oa_hear2', 'oa_say', 'oa_pig'], wrong: 18,
  },
  {
    n: 'the second chapter of Stage 20', first: 'ob_intro', last: 'ob_end',
    words: ['进', '进来', '进去', '里面', '外面', '后面', '前面'],
    steps: ['ob_teach1', 'ob_signs1', 'ob_hear1', 'ob_ink1', 'ob_teach2', 'ob_signs2', 'ob_hear2', 'ob_say', 'ob_ink2', 'ob_pig'],
    serve: [], lies: ['ob_hear1', 'ob_hear2', 'ob_pig'],
    tap: ['ob_signs1', 'ob_hear1', 'ob_signs2', 'ob_hear2', 'ob_say', 'ob_pig'], wrong: 20,
  },
  {
    n: 'the third chapter of Stage 20', first: 'oc_intro', last: 'oc_end',
    words: ['右', '右边', '左', '左边', '旁边', '过来', '过去'],
    steps: ['oc_teach1', 'oc_signs1', 'oc_hear1', 'oc_ink1', 'oc_teach2', 'oc_signs2', 'oc_hear2', 'oc_say', 'oc_ink2', 'oc_pig', 'oc_board'],
    serve: [], lies: ['oc_hear1', 'oc_hear2', 'oc_pig'],
    tap: ['oc_signs1', 'oc_hear1', 'oc_signs2', 'oc_hear2', 'oc_say', 'oc_pig'], wrong: 20,
  },
];
CHAPTERS.forEach(checkChapter);

const CHAPTER_IDS = [
  ['rc_end', 'oa_intro', 'oa_end', ['hsk2_0098', 'hsk2_0099', 'hsk2_0020', 'hsk2_0016', 'hsk2_0019', 'hsk2_0021']],
  ['oa_end', 'ob_intro', 'ob_end', ['hsk2_0067', 'hsk2_0070', 'hsk2_0071', 'hsk2_0088', 'hsk2_0145', 'hsk2_0055', 'hsk2_0115']],
  ['ob_end', 'oc_intro', 'oc_end', ['hsk2_0176', 'hsk2_0178', 'hsk2_0196', 'hsk2_0197', 'hsk2_0111', 'hsk2_0048', 'hsk2_0050']],
] as const;

for (const [prev, start, end, ids] of CHAPTER_IDS) test(`${prev} leads on to ${start} -> ${end}, every word gets reading, listening and writing turns${end === 'oc_end' ? ', and it replays' : ''}`, async ({ page }) => {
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
  if (end === 'oc_end') {
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('oa_intro');
  }
  expect(p.errors).toEqual([]);
});

for (const [step, check] of [
  ['oa_end', { chalk: true }],
  ['ob_end', { handle: true }],
  ['oc_end', { anAboard: true, hotel: true }],
] as const) test(`after reloading at ${step}, the checkpoint persists${step === 'oc_end' ? ' and An stays aboard with the hotel lit' : ''}`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  await p.wait(50);
  expect((await p.state()).place).toMatchObject(check);
  if (step === 'oc_end') expect((await spoken(page)).some(e => e.includes('我叫安安'))).toBe(true);
  await page.reload();
  await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  await p.wait(50);
  expect((await p.state()).quest).toBe(step);
  expect((await p.state()).place).toMatchObject(check);
  if (step === 'oc_end') expect((await spoken(page)).some(e => e.includes('我叫安安'))).toBe(true);
  expect(p.errors).toEqual([]);
});

/** Order-building steps: every wrong combination gets its own distinct gag, only the right order advances. */
const BUILT: [string, string[][], string[]][][] = [
  [
    ['oa_say', [['你', '他'], ['出来', '门'], ['吧', '吗']], ['你', '出来', '吧']],
    ['oa_say', [['我们', '他们'], ['出去', '出来'], ['吧', '吗']], ['我们', '出去', '吧']],
  ],
  [
    ['ob_say', [['我', '他'], ['在门', '不在门'], ['里面', '外面']], ['我', '在门', '里面']],
    ['ob_say', [['你', '他'], ['进来', '进去'], ['吧', '吗']], ['你', '进来', '吧']],
    ['ob_say', [['车', '书'], ['在学校', '在车站'], ['后面', '前面']], ['车', '在学校', '后面']],
  ],
  [
    ['oc_say', [['请', '别'], ['过来', '过去']], ['请', '过来']],
    ['oc_say', [['我', '他'], ['过去', '过来'], ['找你', '看你']], ['我', '过去', '找你']],
    ['oc_say', [['她', '他'], ['在我', '在你'], ['旁边', '左边']], ['她', '在我', '旁边']],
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
  ['oa_signs1', 'oa_hear1', [['门', 'chalk'], ['门口', 'mat'], ['出门', 'eight']]],
  ['oa_signs2', 'oa_hear2', [['出', 'school'], ['出来', 'come'], ['出去', 'go']]],
  ['ob_signs1', 'ob_hear1', [['进', 'invite'], ['进来', 'comein'], ['进去', 'goin'], ['里面', 'bookin']]],
  ['ob_signs2', 'ob_hear2', [['外面', 'out'], ['后面', 'behind'], ['前面', 'front']]],
  ['oc_signs1', 'oc_hear1', [['右', 'right'], ['右边', 'bookr'], ['左', 'left'], ['左边', 'standl']]],
  ['oc_signs2', 'oc_hear2', [['旁边', 'beside'], ['过来', 'overhere'], ['过去', 'overthere']]],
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

for (const [from, step] of [['oa_signs1', 'oa_hear1'], ['oa_signs2', 'oa_hear2'], ['oa_ink2', 'oa_pig'], ['ob_signs1', 'ob_hear1'], ['ob_signs2', 'ob_hear2'], ['ob_ink2', 'ob_pig'], ['oc_signs1', 'oc_hear1'], ['oc_signs2', 'oc_hear2'], ['oc_ink2', 'oc_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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

const SIGHT = [
  ['oa_intro', 'child'], ['oa_intro', 'an'], ['oa_intro', 'eater'],
  ['oa_end', 'child'], ['oa_end', 'an'], ['oa_end', 'eater'],
  ['ob_intro', 'an'], ['ob_intro', 'child'], ['ob_intro', 'eater'],
  ['ob_end', 'an'], ['ob_end', 'child'], ['ob_end', 'eater'],
  ['oc_intro', 'an'], ['oc_intro', 'child'], ['oc_intro', 'eater'],
  ['oc_board', 'an'], ['oc_board', 'child'], ['oc_board', 'eater'],
  ['oc_end', 'an'], ['oc_end', 'child'], ['oc_end', 'eater'],
] as const;
for (const [name, viewport] of SCREENS) for (const [step, who] of SIGHT) test(`the ${who} is in plain sight at ${step} (${name})`, async ({ page }) => {
  await page.setViewportSize(viewport);
  const p = await visit(page, 'picnic', { step, query: '' });
  if (name === 'phone') await tallFont(page);
  await p.wait(140); await p.shot(`sight-${name}-${step}`);
  const at = ((await p.state()).place as unknown as Record<typeof who, { x: number; y: number; clear: boolean } | null>)[who];
  expect(at).not.toBeNull();
  expect(at!.x > 20 && at!.x < viewport.width - 20, JSON.stringify(at)).toBe(true);
  expect(at!.y > 40 && at!.y < await page.evaluate(() => document.getElementById('panel')!.getBoundingClientRect().top), `above the panel: ${JSON.stringify(at)}`).toBe(true);
  expect(at!.clear, 'nobody stands in front').toBe(true);
});

for (const [step, who] of SIGHT.filter(([s]) => /_(intro|board)$/.test(s))) test(`a beginner's longer text leaves the ${who} in plain sight at ${step} on a phone`, async ({ page }) => {
  await page.setViewportSize(SCREENS[1][1]);
  const p = await visit(page, 'picnic-beginner', { step });
  await tallFont(page);
  await p.wait(140);
  const at = ((await p.state()).place as unknown as Record<typeof who, { x: number; y: number } | null>)[who]!;
  expect(at.y).toBeLessThan(await page.evaluate(() => document.getElementById('panel')!.getBoundingClientRect().top) - 12);
});
