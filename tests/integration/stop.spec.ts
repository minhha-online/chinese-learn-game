// Stage 19, The stop that ran away (design/stage-19-plan.md), played in the single-file build, opening Land 2 (HSK 2).
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(240_000);
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 19', first: 'ra_intro', last: 'ra_end',
    words: ['车站', '公交车', '地铁', '站', '票', '等', '从'],
    steps: ['ra_teach1', 'ra_signs1', 'ra_hear1', 'ra_ink1', 'ra_teach2', 'ra_signs2', 'ra_hear2', 'ra_say', 'ra_ink2', 'ra_pig'],
    serve: [], lies: ['ra_hear1', 'ra_hear2', 'ra_pig'],
    tap: ['ra_signs1', 'ra_hear1', 'ra_signs2', 'ra_hear2', 'ra_say', 'ra_pig'], wrong: 20,
  },
  {
    n: 'the second chapter of Stage 19', first: 'rb_intro', last: 'rb_end',
    words: ['路', '路上', '走', '走路', '打车', '跟', '近'],
    steps: ['rb_teach1', 'rb_signs1', 'rb_hear1', 'rb_ink1', 'rb_teach2', 'rb_signs2', 'rb_hear2', 'rb_say', 'rb_ink2', 'rb_pig'],
    serve: [], lies: ['rb_hear1', 'rb_hear2', 'rb_pig'],
    tap: ['rb_signs1', 'rb_hear1', 'rb_signs2', 'rb_hear2', 'rb_say', 'rb_pig'], wrong: 20,
  },
  {
    n: 'the third chapter of Stage 19', first: 'rc_intro', last: 'rc_end',
    words: ['离', '远', '往', '别', '动', '告诉'],
    steps: ['rc_teach1', 'rc_signs1', 'rc_hear1', 'rc_ink1', 'rc_teach2', 'rc_signs2', 'rc_hear2', 'rc_say', 'rc_ink2', 'rc_pig', 'rc_board'],
    serve: [], lies: ['rc_hear1', 'rc_hear2', 'rc_pig'],
    tap: ['rc_signs1', 'rc_hear1', 'rc_signs2', 'rc_hear2', 'rc_say', 'rc_pig'], wrong: 20,
  },
];
CHAPTERS.forEach(checkChapter);

const CHAPTER_IDS = [
  ['hc_end', 'ra_intro', 'ra_end', ['hsk2_0015', 'hsk2_0045', 'hsk2_0035', 'hsk2_0184', 'hsk2_0114', 'hsk2_0034', 'hsk2_0024']],
  ['ra_end', 'rb_intro', 'rb_end', ['hsk2_0090', 'hsk2_0093', 'hsk2_0193', 'hsk2_0194', 'hsk2_0028', 'hsk2_0043', 'hsk2_0068']],
  ['rb_end', 'rc_intro', 'rc_end', ['hsk2_0087', 'hsk2_0182', 'hsk2_0149', 'hsk2_0011', 'hsk2_0036', 'hsk2_0041']],
] as const;

for (const [prev, start, end, ids] of CHAPTER_IDS) test(`${prev} leads on to ${start} -> ${end}, every word gets reading, listening and writing turns${end === 'rc_end' ? ', and it replays' : ''}`, async ({ page }) => {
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
  if (end === 'rc_end') {
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('ra_intro');
  }
  expect(p.errors).toEqual([]);
});

test('after reloading at rc_end the villager stays seated and the painted door still answers', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'rc_end' });
  await p.wait(50);
  expect((await p.state()).place).toMatchObject({ seated: true, door: true });
  expect((await spoken(page)).some(e => e.includes('我在这儿'))).toBe(true);
  await page.reload();
  await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  await p.wait(50);
  expect((await p.state()).quest).toBe('rc_end');
  expect((await p.state()).place).toMatchObject({ seated: true, door: true });
  expect((await spoken(page)).some(e => e.includes('我在这儿'))).toBe(true);
  expect(p.errors).toEqual([]);
});

/** Order-building steps: every wrong combination gets its own distinct gag, only the right order advances. */
const BUILT: [string, string[][], string[]][][] = [
  [
    ['ra_say', [['我', '他'], ['在车站', '在学校'], ['等你', '吃饭']], ['我', '在车站', '等你']],
    ['ra_say', [['请', '不要'], ['等', '坐'], ['一下', '面包']], ['请', '等', '一下']],
  ],
  [
    ['rb_say', [['你', '他'], ['跟我', '跟猫'], ['走', '睡']], ['你', '跟我', '走']],
    ['rb_say', [['我们', '他们'], ['打车', '走路'], ['去', '吃']], ['我们', '打车', '去']],
    ['rb_say', [['车站', '学校'], ['很近', '很贵']], ['车站', '很近']],
  ],
  [
    ['rc_say', [['车站', '八戒'], ['别', '去'], ['动', '走']], ['车站', '别', '动']],
    ['rc_say', [['请', '别'], ['告诉', '问'], ['我', '猫']], ['请', '告诉', '我']],
    ['rc_say', [['请', '别'], ['等', '动'], ['一下', '一点儿']], ['请', '等', '一下']],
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
  ['ra_signs1', 'ra_hear1', [['车站', 'sign'], ['公交车', 'bus'], ['地铁', 'metro'], ['站', 'stand']]],
  ['ra_signs2', 'ra_hear2', [['票', 'ticket'], ['等', 'wait'], ['从', 'well']]],
  ['rb_signs1', 'rb_hear1', [['路', 'road'], ['路上', 'way'], ['走', 'go'], ['走路', 'short']]],
  ['rb_signs2', 'rb_hear2', [['打车', 'taxi'], ['跟', 'follow'], ['近', 'near']]],
  ['rc_signs1', 'rc_hear1', [['离', 'school'], ['远', 'far'], ['往', 'right']]],
  ['rc_signs2', 'rc_hear2', [['别', 'dontgo'], ['动', 'still'], ['告诉', 'tell']]],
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

for (const [from, step] of [['ra_signs1', 'ra_hear1'], ['ra_signs2', 'ra_hear2'], ['ra_ink2', 'ra_pig'], ['rb_signs1', 'rb_hear1'], ['rb_signs2', 'rb_hear2'], ['rb_ink2', 'rb_pig'], ['rc_signs1', 'rc_hear1'], ['rc_signs2', 'rc_hear2'], ['rc_ink2', 'rc_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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
  ['ra_intro', 'villager'], ['ra_intro', 'eater'],
  ['ra_end', 'villager'], ['ra_end', 'eater'],
  ['rb_intro', 'pigsy'], ['rb_intro', 'eater'],
  ['rb_end', 'pigsy'], ['rb_end', 'eater'],
  ['rc_intro', 'pigsy'], ['rc_intro', 'villager'],
  ['rc_board', 'eater'], ['rc_end', 'eater'],
] as const;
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

for (const [step, who] of SIGHT.filter(([s]) => /_(intro|board)$/.test(s))) test(`a beginner's longer text leaves the ${who} in plain sight at ${step} on a phone`, async ({ page }) => {
  await page.setViewportSize(SCREENS[1][1]);
  const p = await visit(page, 'picnic-beginner', { step });
  await p.wait(140);
  const at = ((await p.state()).place as unknown as Record<typeof who, { x: number; y: number } | null>)[who]!;
  expect(at.y).toBeLessThan(await page.evaluate(() => document.getElementById('panel')!.getBoundingClientRect().top) - 12);
});
