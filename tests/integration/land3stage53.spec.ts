// Stage 53, One second after (design/stage-53-plan.md), played in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(240_000);
const A = ['起', '该', '应该', '最好', '当然', '一定', '愿意'], B = ['为', '为了', '主要', '重要', '中', '子', '咱们'], C = ['一块儿', '终于', '最后'];
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 53', first: 'l3s53a_intro', last: 'l3s53a_end', words: A,
    steps: ['l3s53a_teach1', 'l3s53a_read', 'l3s53a_hear1', 'l3s53a_ink1', 'l3s53a_places', 'l3s53a_teach2', 'l3s53a_signs', 'l3s53a_hear2', 'l3s53a_say', 'l3s53a_ink2', 'l3s53a_pig'],
    serve: [], lies: ['l3s53a_hear1', 'l3s53a_hear2', 'l3s53a_pig'], tap: ['l3s53a_read', 'l3s53a_hear1', 'l3s53a_places', 'l3s53a_signs', 'l3s53a_hear2', 'l3s53a_say', 'l3s53a_pig'], wrong: 18,
  },
  {
    n: 'the second chapter of Stage 53', first: 'l3s53b_intro', last: 'l3s53b_end', words: B,
    steps: ['l3s53b_teach1', 'l3s53b_read', 'l3s53b_hear1', 'l3s53b_ink1', 'l3s53b_timer', 'l3s53b_teach2', 'l3s53b_signs', 'l3s53b_hear2', 'l3s53b_say', 'l3s53b_ink2', 'l3s53b_pig'],
    serve: [], lies: ['l3s53b_hear1', 'l3s53b_hear2', 'l3s53b_pig'], tap: ['l3s53b_read', 'l3s53b_hear1', 'l3s53b_timer', 'l3s53b_signs', 'l3s53b_hear2', 'l3s53b_say', 'l3s53b_pig'], wrong: 18,
  },
  {
    n: 'the third chapter of Stage 53', first: 'l3s53c_intro', last: 'l3s53c_end', words: C,
    steps: ['l3s53c_teach1', 'l3s53c_read', 'l3s53c_hear', 'l3s53c_ink1', 'l3s53c_signs', 'l3s53c_say', 'l3s53c_ink2', 'l3s53c_second', 'l3s53c_pig', 'l3s53c_film', 'l3s53c_hand', 'l3s53c_foot'],
    serve: [], lies: ['l3s53c_hear', 'l3s53c_pig'], tap: ['l3s53c_read', 'l3s53c_hear', 'l3s53c_signs', 'l3s53c_say', 'l3s53c_second', 'l3s53c_pig'], wrong: 12,
  },
];
CHAPTERS.forEach(checkChapter);

/** Stage 52 is not there yet: the first chapter opens by itself until it is linked. */
const CHAPTER_IDS = [
  ['l3s53a_intro', 'l3s53a_intro', 'l3s53a_end', ['hsk3_0296', 'hsk3_0135', 'hsk3_0426', 'hsk3_0493', 'hsk3_0074', 'hsk3_0422', 'hsk3_0450']],
  ['l3s53a_end', 'l3s53b_intro', 'l3s53b_end', ['hsk3_0373', 'hsk3_0374', 'hsk3_0484', 'hsk3_0481', 'hsk3_0479', 'hsk3_0487', 'hsk3_0461']],
  ['l3s53b_end', 'l3s53c_intro', 'l3s53c_end', ['hsk3_0425', 'hsk3_0482', 'hsk3_0494']],
] as const;

for (const [prev, start, end, ids] of CHAPTER_IDS) test(`${prev} leads on to ${start} -> ${end}, every word gets reading, listening and writing turns${end === 'l3s53c_end' ? ', and it replays' : ''}`, async ({ page }) => {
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
  if (end === 'l3s53c_end') {
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('l3s53a_intro');
  }
  expect(p.errors).toEqual([]);
});

for (const [step, who] of [['l3s53a_end', ['lin', 'eater']], ['l3s53b_end', ['lin', 'eater']], ['l3s53c_end', ['lin', 'eater']]] as const) test(`after a reload at ${step}, the checkpoint is still there`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (let i = 0; i < 2; i++) {
    await p.wait(50); const s = await p.state(), place = s.place as unknown as Record<string, unknown>;
    expect(s.quest).toBe(step); for (const k of who) expect(place[k], k).not.toBeNull();
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  }
  expect(p.errors).toEqual([]);
});

/** The three things to find out by trying: pressing what is wrong costs nothing, says why, and never opens the way. */
const TRIED: [string, [string, boolean][]][] = [
  // Lin into the picture, the ferryman to his lamp, the Word-Eater to the button; and then the player may choose any of the three.
  ['l3s53a_places', [['button', false], ['again', false], ['lamp', false], ['in', false], ['in', false], ['lamp', false], ['again', false], ['in', false], ['lamp', false], ['button', false], ['again', false], ['in', true]]],
  // A drawn table holds nothing, and a timer needs a camera; whoever holds the camera is never the answer.
  ['l3s53b_timer', [['camera', false], ['hold', false], ['timer', false], ['suffix', false], ['suffix', false], ['timer', false], ['hold', false], ['camera', false], ['camera', false], ['hold', false], ['timer', true]]],
  // First the stiff print, then one more second, then the call; to switch it off never helps.
  ['l3s53c_second', [['call', false], ['run', false], ['off', false], ['print', false], ['print', false], ['call', false], ['off', false], ['run', false], ['run', false], ['print', false], ['off', false], ['call', true]]],
];
for (const [step, tries] of TRIED) test(`${step}: only what helps now goes on`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step }); await p.wait(40); let last = '';
  for (const [k, [id, good]] of tries.entries()) {
    // Once the other three have their places, the player may choose any of them.
    const n = (await p.state()).targets.filter(t => t.right).length; expect(n).toBe(step === 'l3s53a_places' && k >= tries.length - 2 ? 3 : 1);
    await pick(p, id); await p.wait(20); const s = await p.state(); expect(s, id).toMatchObject({ solved: good, miss: 0 });
    if (good) break; const now = await page.locator('#msg').innerText(); expect(now.length).toBeGreaterThan(20); expect(now).not.toBe(last); last = now;
  }
  expect(p.errors).toEqual([]);
});

/** Another day: everything that is due comes one day nearer. */
const nextDay = async (page: Page): Promise<void> => {
  await page.evaluate(k => { const v = JSON.parse(localStorage.getItem(k)!); v.day -= 1; for (const w of Object.values(v.words) as { due: number | null; last: number }[]) if (w.due) { w.due -= 1; w.last -= 1; } localStorage.setItem(k, JSON.stringify(v)); }, `${KEY}-picnic`);
  await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
};

for (const place of ['in', 'lamp', 'button']) test(`a player who chose ${place} keeps that place, and both ways lead on`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'l3s53a_places' });
  for (const id of ['in', 'lamp', 'button', place]) { await pick(p, id); await p.wait(40); }
  await p.until('l3s53a_teach2'); expect((await kept(page, 'picnic')).at.my_place).toBe(place);
  expect(p.errors).toEqual([]);
});

test('the timer and the second picture are still there on another day, and there is one letter only', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'l3s53b_timer' });
  expect((await kept(page, 'picnic')).at.photo_timer).toBeUndefined();
  await p.until('l3s53c_hand', 130); expect((await kept(page, 'picnic')).at).toMatchObject({ photo_timer: 'set', second_picture: 'kept' });
  await nextDay(page); const at = (await kept(page, 'picnic')).at; expect(at).toMatchObject({ photo_timer: 'set', second_picture: 'kept', picnic: 'l3s53c_hand' });
  await p.until('l3s53c_end'); expect(p.errors).toEqual([]);
});

const READ: [string, string[]][] = [['l3s53a_read', ['home', 'now', 'rise', 'wait']], ['l3s53b_read', ['journey', 'dear', 'foryou', 'main']], ['l3s53c_read', ['finally', 'last', 'together']]];
for (const [step, want] of READ) test(`${step}: each notice fits one of the four places, and a wrong one says why`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  await p.wait(40); await pick(p, want[1]); await p.wait(20);
  expect(await p.state()).toMatchObject({ solved: false, miss: 1 }); expect((await page.locator('#msg').innerText()).length).toBeGreaterThan(20);
  for (const id of want) { await p.wait(230); const s = await p.state(); expect(s.targets.length).toBe(id === want[0] ? s.targets.length : 4); expect(s.targets.find(t => t.right)!.id).toBe(id); await pick(p, id); }
  await p.wait(20); expect((await p.state()).solved).toBe(true); expect(p.errors).toEqual([]);
});

/** Order-building steps: every wrong combination gets its own distinct gag, only the right order advances. */
const BUILT: [string, string[][], string[]][][] = [
  [
    ['l3s53a_say', [['他们', '我们'], ['不想', '应该'], ['看她', '等她']], ['我们', '应该', '等她']],
    ['l3s53a_say', [['他', '我'], ['不', '一定'], ['走', '来']], ['我', '一定', '来']],
    ['l3s53a_say', [['她', '你'], ['不想', '愿意'], ['走吗', '来吗']], ['你', '愿意', '来吗']],
  ],
  [
    ['l3s53b_say', [['他', '我'], ['为自己', '为你'], ['跳舞', '拍照']], ['我', '为你', '拍照']],
    ['l3s53b_say', [['手机', '票'], ['不在', '在'], ['椅子上', '桌子上']], ['票', '在', '桌子上']],
    ['l3s53b_say', [['他们', '咱们'], ['坐', '走'], ['吗', '吧']], ['咱们', '走', '吧']],
  ],
  [
    ['l3s53c_say', [['他们', '我们'], ['先', '一块儿'], ['回家吧', '去吧']], ['我们', '一块儿', '去吧']],
    ['l3s53c_say', [['他', '你'], ['又', '终于'], ['走了', '来了']], ['你', '终于', '来了']],
    ['l3s53c_say', [['第一个', '最后一个'], ['不是', '是'], ['你', '我']], ['最后一个', '是', '我']],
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
  ['l3s53a_read', 'l3s53a_hear1', [['应该等她', 'wait'], ['要早起', 'rise'], ['最好现在', 'now'], ['该回家', 'home']]],
  ['l3s53a_signs', 'l3s53a_hear2', [['我一定来', 'promise'], ['你愿意来吗', 'willing'], ['当然可以', 'sure']]],
  ['l3s53b_read', 'l3s53b_hear1', [['主要问题', 'main'], ['为你拍照', 'foryou'], ['你很重要', 'dear'], ['为了见你', 'journey']]],
  ['l3s53b_signs', 'l3s53b_hear2', [['票在桌子上', 'table'], ['咱们走吧', 'us'], ['在学习中', 'study']]],
  ['l3s53c_read', 'l3s53c_hear', [['最后一个', 'last'], ['一块儿去', 'together'], ['你终于来了', 'finally']]],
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

for (const [from, step] of [['l3s53a_read', 'l3s53a_hear1'], ['l3s53a_signs', 'l3s53a_hear2'], ['l3s53a_ink2', 'l3s53a_pig'], ['l3s53b_read', 'l3s53b_hear1'], ['l3s53b_signs', 'l3s53b_hear2'], ['l3s53b_ink2', 'l3s53b_pig'], ['l3s53c_read', 'l3s53c_hear'], ['l3s53c_ink2', 'l3s53c_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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
    await nextDay(page);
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

checkSight([
  ['l3s53a_intro', ['lin', 'an', 'villager', 'eater']],
  ['l3s53a_places', ['lin', 'an']],
  ['l3s53a_end', ['lin', 'an', 'villager', 'eater']],
  ['l3s53b_intro', ['lin', 'an', 'eater']],
  ['l3s53b_timer', ['lin', 'eater']],
  ['l3s53b_end', ['lin', 'an', 'eater']],
  ['l3s53c_intro', ['lin', 'an', 'eater']],
  ['l3s53c_second', ['lin', 'eater']],
  ['l3s53c_film', ['lin', 'an', 'eater']],
  ['l3s53c_hand', ['an']],
  ['l3s53c_foot', ['lin', 'an']],
  ['l3s53c_end', ['lin', 'an', 'villager', 'eater']],
]);
