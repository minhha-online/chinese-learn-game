// Stage 32, The crossing that never ends (design/stage-32-plan.md), played in the website build.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(240_000);
const A = ['街', '马路', '路口', '路边', '红绿灯', '辆', '汽车'], B = ['司机', '自行车', '骑', '安全', '小心', '注意', '经过'], C = ['米', '段', '先', '然后', '遇到', '离开'];
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 32', first: 'l3s32a_intro', last: 'l3s32a_end', words: A,
    steps: ['l3s32a_teach1', 'l3s32a_read', 'l3s32a_hear1', 'l3s32a_ink1', 'l3s32a_teach2', 'l3s32a_signs', 'l3s32a_count', 'l3s32a_say', 'l3s32a_ink2', 'l3s32a_pig'],
    serve: [], lies: ['l3s32a_hear1', 'l3s32a_count', 'l3s32a_pig'], tap: ['l3s32a_read', 'l3s32a_hear1', 'l3s32a_signs', 'l3s32a_count', 'l3s32a_say', 'l3s32a_pig'], wrong: 18,
  },
  {
    n: 'the second chapter of Stage 32', first: 'l3s32b_intro', last: 'l3s32b_end', words: B,
    steps: ['l3s32b_teach1', 'l3s32b_read', 'l3s32b_hear1', 'l3s32b_ink1', 'l3s32b_teach2', 'l3s32b_signs', 'l3s32b_bell', 'l3s32b_say', 'l3s32b_ink2', 'l3s32b_pig'],
    serve: [], lies: ['l3s32b_hear1', 'l3s32b_bell', 'l3s32b_pig'], tap: ['l3s32b_read', 'l3s32b_hear1', 'l3s32b_signs', 'l3s32b_bell', 'l3s32b_say', 'l3s32b_pig'], wrong: 18,
  },
  {
    n: 'the third chapter of Stage 32', first: 'l3s32c_intro', last: 'l3s32c_end', words: C,
    steps: ['l3s32c_teach1', 'l3s32c_read', 'l3s32c_hear1', 'l3s32c_ink1', 'l3s32c_teach2', 'l3s32c_signs', 'l3s32c_order', 'l3s32c_say', 'l3s32c_ink2', 'l3s32c_strip', 'l3s32c_pig', 'l3s32c_film'],
    serve: [], lies: ['l3s32c_hear1', 'l3s32c_order', 'l3s32c_pig'], tap: ['l3s32c_read', 'l3s32c_hear1', 'l3s32c_signs', 'l3s32c_order', 'l3s32c_say', 'l3s32c_strip', 'l3s32c_pig'], wrong: 18,
  },
];
CHAPTERS.forEach(checkChapter);

/** Stage 31 is not there yet: the first chapter opens by itself until it is linked. */
const WAYS = [
  ['l3s32a_intro', 'l3s32a_intro', 'l3s32a_end', ['hsk3_0204', 'hsk3_0263', 'hsk3_0261', 'hsk3_0260', 'hsk3_0169', 'hsk3_0247', 'hsk3_0300']],
  ['l3s32a_end', 'l3s32b_intro', 'l3s32b_end', ['hsk3_0346', 'hsk3_0489', 'hsk3_0295', 'hsk3_0004', 'hsk3_0388', 'hsk3_0485', 'hsk3_0215']],
  ['l3s32b_end', 'l3s32c_intro', 'l3s32c_end', ['hsk3_0267', 'hsk3_0105', 'hsk3_0380', 'hsk3_0311', 'hsk3_0451', 'hsk3_0253']],
] as const;
for (const [prev, start, end, ids] of WAYS) test(`${prev} leads on to ${start} -> ${end}, and every word is read, heard and written`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: prev });
  await p.until(start, 3); await p.until(end, 90);
  const s = await kept(page, 'picnic');
  expect(s.at).toMatchObject({ picnic: end });
  for (const id of ids) {
    const r = s.words[id] as { read: number; heard: number; used: number };
    expect(r, id).toMatchObject({ met: true, due: s.day + 1, escaped: false });
    for (const k of ['read', 'heard', 'used'] as const) expect(r[k], `${id} ${k}`).toBeGreaterThanOrEqual(1);
  }
  if (end === 'l3s32c_end') { await p.key('KeyN'); expect((await p.state()).quest).toBe('l3s32a_intro'); }
  expect(p.errors).toEqual([]);
});

for (const step of ['l3s32a_end', 'l3s32b_end', 'l3s32c_end']) test(`after a reload at ${step}, the checkpoint is still there`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (let i = 0; i < 2; i++) {
    await p.wait(50); const s = await p.state(), place = s.place as unknown as Record<string, unknown>;
    expect(s.quest).toBe(step); for (const k of ['cyclist', 'carman']) expect(place[k], k).not.toBeNull();
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  }
  expect(p.errors).toEqual([]);
});

const msg = (page: Page): Promise<string> => page.locator('#msg').innerText();
/** What is on the message line, with the drawn characters as text. */
const read = (page: Page): Promise<string> => page.locator('#msg').evaluate(e => { const c = e.cloneNode(true) as HTMLElement; c.querySelectorAll('svg').forEach(s => s.replaceWith(s.getAttribute('aria-label') ?? '')); return c.textContent ?? ''; });

test('the strip: nobody crosses on red or on too short a strip, and after every slip the lights have to be looked at again', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'l3s32c_strip' }); await p.wait(40);
  const shut = async (): Promise<void> => { await p.wait(10); expect(await p.state()).toMatchObject({ solved: false, miss: 0 }); };
  // Nothing laid, on red.
  await pick(p, 'walk'); await shut(); expect(await msg(page)).toContain('đỏ'); await p.wait(120);
  // Green, but the strip is too short: back to the start, and the lights are red again.
  await pick(p, 'ten'); await pick(p, 'look'); await shut(); await pick(p, 'walk'); await shut(); expect(await msg(page)).toContain('10'); await p.wait(120);
  // Long enough now, but on red once more: the look of before does not count.
  await pick(p, 'ten'); await shut(); await pick(p, 'walk'); await shut(); expect(await msg(page)).toContain('đỏ'); await p.wait(120);
  // Too long: it rolls up, and all of it is laid again.
  await pick(p, 'five'); await shut(); expect(await msg(page)).toContain('Dài quá');
  for (const id of ['five', 'ten', 'five', 'look']) { await pick(p, id); await shut(); }
  await pick(p, 'walk'); await p.wait(20);
  expect(await p.state()).toMatchObject({ solved: true, miss: 0 }); expect(p.errors).toEqual([]);
});

test('先 and 然后: only the order that is spoken goes on, and crossing before looking is never right, on a retry either', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'l3s32c_signs' }); await p.until('l3s32c_order');
  for (const [n, [zh, first, second]] of ([['先看红绿灯，然后过马路', 'lights', 'cross'], ['先遇到司机，然后离开马路', 'driver', 'exit'], ['先离开马路，然后找司机', 'exit', 'driver'], ['先找司机，然后看红绿灯', 'driver', 'lights']] as const).entries()) {
    await p.wait(60); expect((await spoken(page)).at(-1)).toContain(zh); expect((await p.state()).targets.length).toBe(4);
    for (let i = 0; i < (n === 0 ? 2 : 1); i++) { const { miss } = await p.state(); await pick(p, second); await p.wait(20); expect(await p.state()).toMatchObject({ solved: false, miss: miss + 1 }); expect((await p.state()).targets.length).toBe(4); if (!n) expect(await msg(page)).toContain('còn đỏ'); await p.wait(90); }
    // Right at first and wrong then: it begins again with the first of the two.
    await pick(p, first); await p.wait(10); expect((await p.state()).targets.map(t => t.id)).not.toContain(first);
    const other = (await p.state()).targets.find(t => !t.right)!.id; await pick(p, other); await p.wait(90); expect((await p.state()).targets.find(t => t.right)!.id).toBe(first);
    await pick(p, first); await p.wait(10); await pick(p, second); await p.wait(220);
  }
  expect((await p.state()).solved).toBe(true); expect(p.errors).toEqual([]);
});

test('the crossroads: the number that is heard is the right one, the cars move, and a wrong count says how many there were', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'l3s32a_signs' }); await p.until('l3s32a_count');
  for (const [n, [zh, id]] of ([['三辆', 'z'], ['两辆', 'x'], ['四辆', 'y']] as const).entries()) {
    await p.wait(60); expect((await spoken(page)).at(-1)).toContain(`有${zh}汽车`); expect((await p.state()).targets.find(t => t.right)!.id).toBe(id);
    if (!n) { await pick(p, 'w'); await p.wait(20); expect(await read(page)).toContain('2 chiếc'); expect((await p.state()).miss).toBe(1); await p.wait(200); }
    await pick(p, id); await p.wait(220);
  }
  expect((await p.state()).solved).toBe(true); expect(p.errors).toEqual([]);
});

test('the bell: it rings only for the vehicle that was called, and the others are let by', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'l3s32b_signs' }); await p.until('l3s32b_bell');
  const texts = new Set<string>();
  for (const [zh, id] of [['自行车', 'wave'], ['自行车', 'ring'], ['，汽车', 'ring'], ['公交车', 'wave'], ['公交车', 'wave'], ['公交车', 'ring']] as const) {
    await p.wait(60); expect((await spoken(page)).at(-1)).toContain(zh); expect((await p.state()).targets.find(t => t.right)!.id).toBe(id);
    await pick(p, id === 'ring' ? 'wave' : 'ring'); await p.wait(20); texts.add(await read(page)); await p.wait(200);
    await pick(p, id); await p.wait(220);
  }
  expect(texts.size).toBe(6); expect((await p.state()).solved).toBe(true); expect(p.errors).toEqual([]);
});

/** Reading steps: a note in Chinese only, and one of four places. */
const READ: [string, string[]][] = [['l3s32a_read', ['junction', 'street', 'side', 'road']], ['l3s32b_read', ['bike', 'driver', 'ride', 'safe']], ['l3s32c_read', ['part', 'five', 'first', 'twenty']]];
for (const [step, want] of READ) test(`${step}: each note fits one of the four places, and a wrong one says why`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  await p.wait(40); await pick(p, want[1]); await p.wait(20);
  expect(await p.state()).toMatchObject({ solved: false, miss: 1 }); expect((await msg(page)).length).toBeGreaterThan(20);
  for (const id of want) { await p.wait(230); expect((await p.state()).targets.find(t => t.right)!.id).toBe(id); await pick(p, id); }
  await p.wait(20); expect((await p.state()).solved).toBe(true); expect(p.errors).toEqual([]);
});

/** Orders that are built from boards: every wrong one has an answer of its own. */
const BUILT: [string, [string[][], string[]][]][] = [
  ['l3s32a_say', [[[['请', '别'], ['在路边', '在马路上'], ['等', '睡觉']], ['请', '在路边', '等']], [[['猫', '我们'], ['要吃', '要过'], ['马路', '门口']], ['我们', '要过', '马路']], [[['那辆', '那本'], ['猫', '车'], ['是我的', '是谁的']], ['那辆', '车', '是我的']]]],
  ['l3s32b_say', [[[['别', '请'], ['注意', '买'], ['红绿灯', '面包']], ['请', '注意', '红绿灯']], [[['骑车', '睡觉'], ['不要', '要'], ['小心', '唱歌']], ['骑车', '要', '小心']], [[['路边', '猫'], ['很', '不'], ['好吃', '安全']], ['路边', '很', '安全']]]],
  ['l3s32c_say', [[[['我', '你'], ['先', '不'], ['走', '吃']], ['你', '先', '走']], [[['先', '不'], ['看电视', '看红绿灯'], ['然后过马路', '然后睡觉']], ['先', '看红绿灯', '然后过马路']], [[['我', '猫'], ['离开', '遇到'], ['司机了', '苹果了']], ['我', '遇到', '司机了']]]],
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

/** Listening steps: what is heard is one of the four things. */
const MEANT: [string, string, [string, string][]][] = [
  ['l3s32a_read', 'l3s32a_hear1', [['请在路边等', 'side'], ['要过马路', 'road'], ['这条街很长', 'street'], ['下个路口见', 'junction']]],
  ['l3s32b_read', 'l3s32b_hear1', [['他是司机', 'driver'], ['这里很安全', 'safe'], ['我的自行车', 'bike'], ['骑车上学', 'ride']]],
  ['l3s32c_read', 'l3s32c_hear1', [['还有二十米', 'twenty'], ['你先走', 'first'], ['还有五米', 'five'], ['这段路很长', 'part']]],
];
for (const [from, step, calls] of MEANT) test(`${step}: each line that is heard fits one of the four things`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: from });
  await p.until(step);
  for (const [zh, id] of calls) {
    await p.wait(60); const s = await p.state();
    expect((await spoken(page)).at(-1)).toContain(zh); expect(s.targets.length).toBe(4); expect(s.targets.find(t => t.right)!.id).toBe(id);
    await pick(p, id); await p.wait(220);
  }
  expect(await p.state()).toMatchObject({ solved: true, miss: 0 });
});

for (const [from, step] of [['l3s32a_read', 'l3s32a_hear1'], ['l3s32a_signs', 'l3s32a_count'], ['l3s32a_ink2', 'l3s32a_pig'], ['l3s32b_read', 'l3s32b_hear1'], ['l3s32b_signs', 'l3s32b_bell'], ['l3s32b_ink2', 'l3s32b_pig'], ['l3s32c_read', 'l3s32c_hear1'], ['l3s32c_signs', 'l3s32c_order'], ['l3s32c_strip', 'l3s32c_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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

checkSight([...['l3s32a_intro', 'l3s32a_end', 'l3s32b_intro', 'l3s32b_end', 'l3s32c_intro', 'l3s32c_strip', 'l3s32c_film', 'l3s32c_end'].map(s => [s, ['cyclist', 'carman']] as const), ['l3s32c_order', ['carman']]]);
