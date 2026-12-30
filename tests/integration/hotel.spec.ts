// Stage 21, The hotel in the luggage rack (design/stage-21-plan.md), played in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(240_000);
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 21', first: 'ia_intro', last: 'ia_end',
    words: ['楼', '上面', '下面', '上来', '上去', '下来', '下去'],
    steps: ['ia_teach1', 'ia_signs1', 'ia_hear1', 'ia_ink1', 'ia_teach2', 'ia_ride', 'ia_signs2', 'ia_hear2', 'ia_say', 'ia_ink2', 'ia_pig'],
    serve: [], lies: ['ia_hear1', 'ia_hear2', 'ia_pig'], tap: ['ia_signs1', 'ia_hear1', 'ia_signs2', 'ia_hear2', 'ia_say', 'ia_pig'], wrong: 20,
  },
  {
    n: 'the second chapter of Stage 21', first: 'ib_intro', last: 'ib_end',
    words: ['酒店', '间', '床', '包', '拿', '打开'],
    steps: ['ib_teach1', 'ib_signs1', 'ib_hear1', 'ib_beds', 'ib_ink1', 'ib_teach2', 'ib_signs2', 'ib_hear2', 'ib_say', 'ib_ink2', 'ib_pig', 'ib_found'],
    serve: [], lies: ['ib_hear1', 'ib_hear2', 'ib_pig'], tap: ['ib_signs1', 'ib_hear1', 'ib_beds', 'ib_signs2', 'ib_hear2', 'ib_say', 'ib_pig'], wrong: 24,
  },
  {
    n: 'the third chapter of Stage 21', first: 'ic_intro', last: 'ic_end',
    words: ['回来', '回去', '起来', '不好意思', '帮忙', '帮', '位'],
    steps: ['ic_teach1', 'ic_signs1', 'ic_hear1', 'ic_ink1', 'ic_teach2', 'ic_signs2', 'ic_hear2', 'ic_say', 'ic_ink2', 'ic_carry', 'ic_pig', 'ic_sleep'],
    serve: [], lies: ['ic_hear1', 'ic_hear2', 'ic_pig'], tap: ['ic_signs1', 'ic_hear1', 'ic_signs2', 'ic_hear2', 'ic_say', 'ic_carry', 'ic_pig'], wrong: 24,
  },
];
CHAPTERS.forEach(checkChapter);

const LEADS: [string, string, string, string[]][] = [
  ['ia_intro', 'ia_teach1', 'ia_end', ['hsk2_0089', 'hsk2_0124', 'hsk2_0155', 'hsk2_0123', 'hsk2_0125', 'hsk2_0154', 'hsk2_0159']],
  ['ia_end', 'ib_intro', 'ib_end', ['hsk2_0074', 'hsk2_0061', 'hsk2_0017', 'hsk2_0007', 'hsk2_0103', 'hsk2_0029']],
  ['ib_end', 'ic_intro', 'ic_end', ['hsk2_0059', 'hsk2_0060', 'hsk2_0116', 'hsk2_0012', 'hsk2_0006', 'hsk2_0005', 'hsk2_0151']],
];
for (const [prev, start, end, ids] of LEADS) test(`${prev} leads on to ${end}, every word gets a reading, a listening and a writing turn${end === 'ic_end' ? ', and the stage can be played again' : ''}`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: prev });
  await p.until(start, 3); await p.until(end, 90);
  const s = await kept(page, 'picnic');
  expect(s.at).toMatchObject({ picnic: end });
  for (const id of ids) {
    const r = s.words[id] as { read: number; heard: number; used: number };
    expect(r, id).toMatchObject({ met: true, due: s.day + 1, escaped: false });
    for (const turn of ['read', 'heard', 'used'] as const) expect(r[turn], `${id} ${turn}`).toBeGreaterThanOrEqual(1);
  }
  if (end === 'ic_end') { await p.key('KeyN'); expect((await p.state()).quest).toBe('ia_intro'); }
  expect(p.errors).toEqual([]);
});

/** What is found at the end of a chapter is still there after a reload. */
for (const [step, there] of [['ib_end', { invites: true, asleep: false }], ['ic_intro', { invites: true, asleep: false }], ['ic_end', { invites: true, asleep: true, porter: null }]] as const) test(`the invitations come along to ${step}, there is only ever one porter, and a reload keeps both`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  await p.wait(50); expect((await p.state()).place).toMatchObject(there);
  await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  await p.wait(50); const s = await p.state();
  expect(s.quest).toBe(step); expect(s.place).toMatchObject(there); expect(p.errors).toEqual([]);
});

test('the porter who sleeps on the cart does not stand beside it as well', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'ic_sleep' });
  await p.wait(50); expect((await p.state()).place).toMatchObject({ asleep: true, porter: null });
});

test('on a phone every button of the ride is on the screen', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 780 });
  const p = await visit(page, 'picnic-beginner', { step: 'ia_ride' }); await p.wait(60);
  const buttons = await page.locator('#btns button').all(); expect(buttons.length).toBe(4);
  for (const b of buttons) await expect(b).toBeInViewport({ ratio: 1 });
});

test('the same walk up the stairs is 上来 from the second floor and 上去 from the first', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'ia_ride' });
  await p.wait(60); expect(await panel(page)).toContain('上来'); expect((await spoken(page)).at(-1)).toContain('你上来吧');
  await p.key('Digit1', 20); expect(await panel(page)).toContain('上去!'); expect((await spoken(page)).at(-1)).toContain('她上去了');
  await p.key('Digit1', 20); expect((await spoken(page)).at(-1)).toContain('你上来吧');
  await p.key('Enter', 5); expect((await p.state()).quest).toBe('ia_signs2'); expect(p.errors).toEqual([]);
});

/** Every wrong order has an answer of its own, and only the right one goes on. */
const BUILT: [string, [string[][], string[]][]][] = [
  ['ia_say', [[[['你', '他'], ['上来', '上去'], ['吧', '吗']], ['你', '上来', '吧']], [[['请', '别'], ['下来', '下去']], ['请', '下来']], [[['我', '你'], ['下去', '下来'], ['找他', '看他']], ['我', '下去', '找他']]]],
  ['ib_say', [[[['我们要', '他们要'], ['两间', '一间'], ['一大一小', '两间小的']], ['我们要', '两间', '一大一小']], [[['请打开', '请拿'], ['床上的', '床下面的'], ['包', '门']], ['请打开', '床上的', '包']]]],
  ['ic_say', [[[['请站', '别站'], ['起来', '回去']], ['请站', '起来']], [[['你', '我'], ['回去', '回来'], ['找她', '找他']], ['你', '回去', '找她']], [[['不好意思', '没关系'], ['请来', '别来'], ['帮忙', '睡觉']], ['不好意思', '请来', '帮忙']]]],
];
for (const [step, rounds] of BUILT) test(`${step}: every wrong order is answered in its own way, and only the right one goes on`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (const [r, [rows, want]] of rounds.entries()) {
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

/** Each line fits exactly one of four pictures. */
const MEANT: [string, string, [string, string][]][] = [
  ['ia_signs1', 'ia_hear1', [['我在二楼', 'two'], ['书在桌子上面', 'book'], ['猫在桌子下面', 'cat']]],
  ['ia_signs2', 'ia_hear2', [['上来', 'upcome'], ['上去', 'upgo'], ['下来', 'downcome'], ['下去', 'downgo']]],
  ['ib_signs1', 'ib_hear1', [['酒店', 'hotel'], ['两间', 'two'], ['床上', 'bed']]],
  ['ib_signs2', 'ib_hear2', [['包', 'bag'], ['拿', 'hold'], ['打开', 'door']]],
  ['ic_signs1', 'ic_hear1', [['回来', 'come'], ['回去', 'go'], ['起来', 'up']]],
  ['ic_signs2', 'ic_hear2', [['不好意思', 'clock'], ['帮忙', 'pile'], ['帮你', 'carry'], ['这位', 'teacher']]],
];
for (const [from, step, calls] of MEANT) test(`${step}: each line that is heard fits one of four pictures`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: from });
  await p.until(step);
  for (const [zh, id] of calls) {
    await p.wait(60); const s = await p.state();
    expect((await spoken(page)).at(-1)).toContain(zh); expect(s.targets.length).toBe(4); expect(s.targets.find(t => t.right)!.id).toBe(id);
    await pick(p, id); await p.wait(220);
  }
  expect(await p.state()).toMatchObject({ solved: true, miss: 0 });
});

/** The large text sets the marks of the font. */
const marks = (zh: string): string => zh.replaceAll('，', ', ').replace('。', '.');
/** Read, not heard: the wish stands there in Chinese only, and a slip takes nothing back. */
const READ: [string, [string, string][]][] = [
  ['ib_beds', [['我要大床。', 'big'], ['我要小床。', 'small'], ['我不要床，我在桌子下面睡觉。', 'under']]],
  ['ic_carry', [['安安，请帮我拿包。', 'an'], ['八戒，你也来帮忙。', 'pigsy'], ['这位先生，请坐。', 'chair']]],
];
for (const [step, wishes] of READ) test(`${step}: a wish is read, not said, and what was given stays given after a slip`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (const [i, [zh, id]] of wishes.entries()) {
    await p.wait(30); expect(await panel(page)).toContain(marks(zh));
    expect((await spoken(page)).some(e => e.includes(zh)), 'not said before it is answered').toBe(false);
    const s = await p.state(); expect(s.targets.length).toBe(4);
    if (i === 1) { await pick(p, s.targets.find(t => t.id !== id)!.id); await p.wait(30); expect(await panel(page), 'the same wish is still there').toContain(marks(zh)); expect((await p.state()).targets.length).toBe(3); }
    await pick(p, id); await p.wait(170);
  }
  expect((await p.state()).solved).toBe(true); expect(p.errors).toEqual([]);
});

for (const [from, step] of [['ia_signs1', 'ia_hear1'], ['ia_signs2', 'ia_hear2'], ['ia_ink2', 'ia_pig'], ['ib_signs1', 'ib_hear1'], ['ib_signs2', 'ib_hear2'], ['ib_ink2', 'ib_pig'], ['ic_signs1', 'ic_hear1'], ['ic_signs2', 'ic_hear2'], ['ic_carry', 'ic_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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
  expect(words.filter(w => s.words[IDS[w]].last as number >= s.day - 1)).toEqual(words);
  expect((await spoken(page)).filter(e => e.startsWith('novoice'))).toEqual([]);
  expect(p.errors).toEqual([]);
});

const split = (page: Page): Promise<string[]> => page.evaluate(words => [...document.querySelectorAll('#say .line, #msg .line')].flatMap(line => {
  const all = [...line.querySelectorAll('svg.hz')].map(a => { const r = a.getBoundingClientRect(); return { ch: a.getAttribute('aria-label')!, y: r.top + r.height / 2 }; });
  return all.flatMap((a, i) => words.filter(w => all.slice(i, i + w.length).map(x => x.ch).join('') === w && Math.abs(all[i + w.length - 1].y - a.y) > 12));
}), Object.keys(IDS).filter(w => w.length > 1));
for (const [name, viewport] of [['desktop', { width: 1280, height: 720 }], ['phone', { width: 390, height: 780 }]] as const) for (const { first, last } of CHAPTERS) test(`no row of text from ${first} on starts with a mark, and no short word is torn (${name})`, async ({ page }) => {
  await page.setViewportSize(viewport);
  const p = await visit(page, 'picnic', { step: first }), bad: string[] = [];
  const look = async (): Promise<void> => { const { quest } = await p.state(); bad.push(...[...await torn(page), ...await split(page)].map(t => `${quest} ${t}`)); };
  for (let i = 0; i < 80 && (await p.state()).quest !== last; i++) { await look(); await p.answer({ done: look }); }
  await look();
  expect(bad).toEqual([]);
});

checkSight([
  ['ia_intro', ['porter', 'an', 'eater']], ['ia_ride', ['porter', 'an']], ['ia_end', ['porter', 'an', 'eater']],
  ['ib_intro', ['porter', 'an', 'eater']], ['ib_found', ['porter', 'an', 'eater']], ['ib_end', ['porter', 'an', 'eater']],
  ['ic_intro', ['porter', 'an', 'eater']], ['ic_sleep', ['pigsy', 'an', 'eater']], ['ic_end', ['an', 'eater']],
]);
