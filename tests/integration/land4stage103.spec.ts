// Stage 103, A letter addressed to you (design/stage-103-plan.md), played in the single-file build.
import { readdirSync, readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY, Player } from './player';
import { putSave, saveOf } from './saves';

test.setTimeout(240_000);
const A = ['最终', '永远', '本来', '成为', '从此', '从来', '答应'], B = ['今后', '顺利', '随便', '一切', '真正', '之', '值得'], C = ['重视', '总结', '作为'];
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 103', first: 'rv_s103a_intro', last: 'rv_s103a_end', words: A,
    steps: ['rv_s103a_teach1', 'rv_s103a_signs', 'rv_s103a_hear1', 'rv_s103a_ink1', 'rv_s103a_teach2', 'rv_s103a_read', 'rv_s103a_hear2', 'rv_s103a_say', 'rv_s103a_ink2', 'rv_s103a_print', 'rv_s103a_pig'],
    serve: [], lies: ['rv_s103a_hear1', 'rv_s103a_hear2', 'rv_s103a_pig'], tap: ['rv_s103a_signs', 'rv_s103a_hear1', 'rv_s103a_read', 'rv_s103a_hear2', 'rv_s103a_say', 'rv_s103a_print', 'rv_s103a_pig'], wrong: 18,
  },
  {
    n: 'the second chapter of Stage 103', first: 'rv_s103b_intro', last: 'rv_s103b_end', words: B,
    steps: ['rv_s103b_voice', 'rv_s103b_teach1', 'rv_s103b_signs', 'rv_s103b_hear1', 'rv_s103b_ink1', 'rv_s103b_teach2', 'rv_s103b_read', 'rv_s103b_hear2', 'rv_s103b_say', 'rv_s103b_ink2', 'rv_s103b_log', 'rv_s103b_pig', 'rv_s103b_reply'],
    serve: [], lies: ['rv_s103b_hear1', 'rv_s103b_hear2', 'rv_s103b_pig'], tap: ['rv_s103b_voice', 'rv_s103b_signs', 'rv_s103b_hear1', 'rv_s103b_read', 'rv_s103b_hear2', 'rv_s103b_say', 'rv_s103b_log', 'rv_s103b_pig', 'rv_s103b_reply'], wrong: 18,
  },
  {
    n: 'the third chapter of Stage 103', first: 'rv_s103c_intro', last: 'rv_s103c_end', words: C,
    steps: ['rv_s103c_teach', 'rv_s103c_signs', 'rv_s103c_hear', 'rv_s103c_ink1', 'rv_s103c_read', 'rv_s103c_sort', 'rv_s103c_say', 'rv_s103c_ink2', 'rv_s103c_rain'],
    serve: [], lies: ['rv_s103c_hear', 'rv_s103c_sort'], tap: ['rv_s103c_signs', 'rv_s103c_hear', 'rv_s103c_read', 'rv_s103c_sort', 'rv_s103c_say'], wrong: 12,
  },
];
CHAPTERS.forEach(checkChapter);

/** Stage 102 is not linked yet: the first chapter opens by itself until it is. */
const CHAPTER_IDS = [
  ['rv_s103a_intro', 'rv_s103a_intro', 'rv_s103a_end', ['hsk4_0985', 'hsk4_0877', 'hsk4_0026', 'hsk4_0080', 'hsk4_0102', 'hsk4_0103', 'hsk4_0139']],
  ['rv_s103a_end', 'rv_s103b_intro', 'rv_s103b_end', ['hsk4_0394', 'hsk4_0692', 'hsk4_0705', 'hsk4_0871', 'hsk4_0934', 'hsk4_0937', 'hsk4_0940']],
  ['rv_s103b_end', 'rv_s103c_intro', 'rv_s103c_end', ['hsk4_0959', 'hsk4_0982', 'hsk4_0992']],
] as const;

const CAST = ['likeness', 'an', 'eater'] as const, POST = ['likeness', 'courier', 'eater'] as const;

for (const [prev, start, end, ids] of CHAPTER_IDS) test(`${prev} leads on to ${start} -> ${end}, every word gets reading, listening and writing turns${end === 'rv_s103c_end' ? ', and it replays' : ''}`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: prev });
  await p.until(start, 3); await p.until(end, 130);
  const s = await kept(page, 'picnic');
  expect(s.at).toMatchObject({ picnic: end });
  for (const id of ids) {
    const r = s.words[id] as { met: boolean; due: number; escaped: boolean; read: number; heard: number; used: number };
    expect(r, id).toMatchObject({ met: true, due: s.day + 1, escaped: false });
    expect(r.read, `${id} read`).toBeGreaterThanOrEqual(1);
    expect(r.heard, `${id} heard`).toBeGreaterThanOrEqual(1);
    expect(r.used, `${id} used`).toBeGreaterThanOrEqual(1);
  }
  if (end === 'rv_s103c_end') {
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('rv_s103a_intro');
  }
  expect(p.errors).toEqual([]);
});

for (const [step, who] of [['rv_s103a_end', CAST], ['rv_s103b_end', POST], ['rv_s103c_end', CAST]] as const) test(`after a reload at ${step}, the checkpoint is still there`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (let i = 0; i < 2; i++) {
    await p.wait(50); const s = await p.state(), place = s.place as unknown as Record<string, unknown>;
    expect(s.quest).toBe(step); for (const k of who) expect(place[k], k).not.toBeNull();
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  }
  expect(p.errors).toEqual([]);
});

/** The last slip is the player's: each of the three answers reaches the end, is read back, and stays what it was. */
const REPLIES = [['yes', '我听见你了', 'ĐÃ NHẬN'], ['visit', '请再来看看我', 'ĐÃ NGHE'], ['wait', '我还在想', 'ĐÃ GỬI']] as const;
for (const [id, heard, status] of REPLIES) test(`the last slip answered "${id}" reaches the ending with its true status, also after a reload`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'rv_s103b_pig' }); await p.until('rv_s103b_reply'); await p.wait(40);
  const before = await kept(page, 'picnic');
  expect((await p.state()).targets.map(t => [t.id, t.right])).toEqual([['yes', true], ['visit', true], ['wait', true]]);
  await pick(p, id); await p.wait(40);
  expect((await p.state()).solved).toBe(true); expect((await spoken(page)).at(-1)).toContain(heard);
  const after = await kept(page, 'picnic'); expect(after.words).toEqual(before.words); expect(after.at).toMatchObject({ s103_reply: id });
  await p.until('rv_s103b_end'); await p.wait(40); expect(await panel(page)).toContain(status);
  await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function'); await p.wait(40);
  expect((await p.state()).quest).toBe('rv_s103b_end'); expect(await panel(page)).toContain(status);
  await p.until('rv_s103c_end', 60); expect((await kept(page, 'picnic')).at).toMatchObject({ s103_reply: id });
  expect(p.errors).toEqual([]);
});

test('the rain falls once: after it, a reload opens the morning, not the rain again', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'rv_s103c_ink2' }); await p.until('rv_s103c_end', 8); await p.wait(40);
  for (let i = 0; i < 2; i++) {
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function'); await p.wait(40);
    expect((await p.state()).quest).toBe('rv_s103c_end'); expect((await spoken(page)).filter(e => e.includes('下雨了'))).toEqual([]);
  }
  expect(p.errors).toEqual([]);
});

/** Each line names one of three columns of the report, and a wrong one changes nothing. */
const ROUTES: [string, string, [string, string][], string][] = [
  ['rv_s103c_read', 'rv_s103c_sort', [['村里人最重视的是雨', 'village'], ['他们记得每个人', 'near'], ['办公室总结了送到的信', 'office']], 'office'],
];
for (const [from, step, calls, off] of ROUTES) test(`${step}: what is heard names one board of four, and a wrong one changes nothing`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: from }); await p.until(step);
  for (const [n, [zh, id]] of calls.entries()) {
    await p.wait(60); expect((await spoken(page)).at(-1)).toContain(zh); expect((await p.state()).targets.find(t => t.right)!.id).toBe(id);
    if (!n) { await pick(p, off); await p.wait(20); expect((await page.locator('#msg').innerText()).length).toBeGreaterThan(30); expect((await p.state()).miss).toBe(1); await p.wait(200); expect((await p.state()).targets.find(t => t.right)!.id).toBe(id); }
    await pick(p, id); await p.wait(220);
  }
  expect((await p.state()).solved).toBe(true); expect(p.errors).toEqual([]);
});

/** A step that asks for no word: only one board is true, a wrong one says why, and nothing is counted. */
const TRUE: [string, string, string, string[], string, string][] = [
  ['rv_s103a_ink2', 'rv_s103a_print', 'fish', ['leaf', 'fish', 'paw'], '这是我的脚印', 'rv_s103a_pig'],
  ['rv_s103b_intro', 'rv_s103b_voice', 'answer', ['echo', 'mirror', 'answer'], '今天这里下雨了', 'rv_s103b_teach1'],
];
for (const [from, step, right, ids, heard, next] of TRUE) test(`${step}: only the true one is right, and it counts for no word`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: from }); await p.until(step); await p.wait(40);
  const s = await p.state(), before = await kept(page, 'picnic');
  expect(s.kind).toBeFalsy(); expect(s.targets.map(t => [t.id, t.right])).toEqual(ids.map(id => [id, id === right]));
  for (const id of ids.filter(i => i !== right)) { await pick(p, id); await p.wait(20); expect((await p.state()).solved).toBe(false); expect((await page.locator('#msg').innerText()).length).toBeGreaterThan(30); await p.wait(240); }
  await pick(p, right); await p.wait(40);
  expect((await p.state()).solved).toBe(true); expect((await spoken(page)).at(-1)).toContain(heard);
  const after = await kept(page, 'picnic'); expect(after.words).toEqual(before.words); expect(after.skills).toEqual(before.skills);
  await p.until(next); expect(p.errors).toEqual([]);
});

/** Steps that finish a sentence: the lines with holes. */
const CHOSEN: [string, [string, string[], string[]][]][] = [
  ['rv_s103b_log', [['今后', [], ['本来', '从来']], ['值得', [], ['重视', '随便']], ['之', [], ['一切', '真正']], ['一切', [], ['随便', '今后']]]],
];
for (const [step, rounds] of CHOSEN) test(`${step}: every wrong choice is answered in its own way, and only a right one goes on`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (const [n, [want, also, wrong]] of rounds.entries()) {
    await p.wait(60); const s = await p.state(), said = new Set<string>();
    expect(s.targets.filter(t => t.right).map(t => t.id).sort()).toEqual([want, ...also].sort()); expect(s.targets.length).toBe(1 + also.length + wrong.length);
    for (const id of wrong) { await pick(p, id); await p.wait(20); said.add(await page.locator('#msg').innerText()); await p.wait(240); expect((await p.state()).solved).toBe(false); expect((await p.state()).targets.find(t => t.id === want)!.right).toBe(true); }
    expect(said.size, `round ${n + 1}`).toBe(wrong.length); for (const t of said) expect(t.length).toBeGreaterThan(30);
    await pick(p, also[0] ?? want); await p.wait(250);
  }
  expect((await p.state()).solved).toBe(true); expect(p.errors).toEqual([]);
});

/** Reading steps: a slip in Chinese only, and one of four places. */
const READ: [string, string[]][] = [['rv_s103a_read', ['faraway', 'boxes', 'mornings']], ['rv_s103b_read', ['films', 'friend', 'ticket']], ['rv_s103c_read', ['safety', 'helping', 'summary']]];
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
    ['rv_s103a_say', [['这条路', '这只鸭'], ['本来', '明天'], ['送回声', '送饺子']], ['这条路', '本来', '送回声']],
    ['rv_s103a_say', [['最终', '最怕'], ['它', '鞋子'], ['成为回家的路', '变成一碗汤']], ['最终', '它', '成为回家的路']],
    ['rv_s103a_say', [['我答应', '我忘记'], ['从此', '从前'], ['认真听', '乱说话']], ['我答应', '从此', '认真听']],
  ],
  [
    ['rv_s103b_say', [['祝你', '怕你'], ['今后', '以前'], ['一切顺利', '一直下雨']], ['祝你', '今后', '一切顺利']],
    ['rv_s103b_say', [['你是我', '你吃我'], ['真正的', '纸做的'], ['朋友', '饺子']], ['你是我', '真正的', '朋友']],
    ['rv_s103b_say', [['这封信', '这只鞋'], ['值得', '害怕'], ['看一看', '洗一洗']], ['这封信', '值得', '看一看']],
  ],
  [
    ['rv_s103c_say', [['作为邻居', '作为饺子'], ['我很重视', '我很害怕'], ['你们', '鞋子']], ['作为邻居', '我很重视', '你们']],
    ['rv_s103c_say', [['请你', '请鱼'], ['带去', '睡觉'], ['别吃掉', '快吃掉']], ['请你', '带去', '别吃掉']],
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

/** Listening match tests: what is heard corresponds to the exact matching picture out of four. */
const MEANT: [string, string, [string, string][]][] = [
  ['rv_s103a_signs', 'rv_s103a_hear1', [['本来想去', 'shower'], ['最终同意', 'agree'], ['成为一名医生', 'grown'], ['永远记得', 'keep']]],
  ['rv_s103a_read', 'rv_s103a_hear2', [['答应明天', 'boxes'], ['从此以后', 'mornings'], ['从来没有', 'faraway']]],
  ['rv_s103b_signs', 'rv_s103b_hear1', [['随便坐', 'sit'], ['今后一定', 'study'], ['一切都很顺利', 'allwell'], ['工作顺利', 'voyage']]],
  ['rv_s103b_read', 'rv_s103b_hear2', [['值得一看', 'ticket'], ['真正的朋友', 'friend'], ['电影之一', 'films']]],
  ['rv_s103c_signs', 'rv_s103c_hear', [['总结重点', 'summary'], ['作为朋友', 'helping'], ['重视学生', 'safety']]],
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

for (const [from, step] of [['rv_s103a_signs', 'rv_s103a_hear1'], ['rv_s103a_read', 'rv_s103a_hear2'], ['rv_s103b_signs', 'rv_s103b_hear1'], ['rv_s103b_read', 'rv_s103b_hear2'], ['rv_s103b_log', 'rv_s103b_pig'], ['rv_s103c_signs', 'rv_s103c_hear'], ['rv_s103c_read', 'rv_s103c_sort']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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
  await p.until(last, 130);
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


/** Every id of Land 4, from the word lists. */
const LAND4 = readdirSync('assets/data/chinese').filter(f => f.startsWith('words_hsk4_')).flatMap(f => (JSON.parse(readFileSync(`assets/data/chinese/${f}`, 'utf8')) as { id: string }[]).map(w => w.id));
/** Every word of Land 4 learned, but for these: they were passed in the kinds named, never from memory. */
const landBut = async (page: Page, missing: string[], kinds: string[]): Promise<void> => page.evaluate(([k, ids, out, had]) => {
  const v = JSON.parse(localStorage.getItem(k as string)!);
  for (const id of ids as string[]) v.words[id] = { met: true, heard: 1, read: 1, used: 1, remembered: 0, kinds: (out as string[]).includes(id) ? had : ['T5', 'T10', 'T12'], streak: 1, misses: 0, missed_in: null, escaped: false, last: v.day ?? 1, due: (v.day ?? 1) + 1, step: 0 };
  localStorage.setItem(k as string, JSON.stringify(v));
}, [`${KEY}-picnic`, LAND4, missing, kinds] as const);
const again = async (page: Page): Promise<void> => { await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function'); };

test('one word short of Land 4 shows 996 of 997, is practised at the well until it is learned, and then the book is full', async ({ page }) => {
  expect(LAND4.length).toBe(997);
  const p = await visit(page, 'picnic', { step: 'rv_s103c_end' }); await p.wait(30);
  await landBut(page, [IDS.重视], ['T5', 'T10', 'T9']); await again(page); await p.wait(30);
  const book = page.locator('#land4'); await expect(book).toContainText('996/997'); await expect(book).toContainText('重视');
  for (let i = 0; i < 5 && !(await book.innerText().catch(() => '')).includes('997/997'); i++) {
    await p.key('KeyT'); await p.wait(20); expect((await p.state()).quest).toBe('rv_s103_slip0');
    expect((await kept(page, 'picnic')).at).toMatchObject({ picnic: 'rv_s103c_end' });
    await p.until('rv_s103c_end', 8); await p.wait(30);
  }
  await expect(book).toContainText('997/997'); await expect(page.locator('#btns')).not.toContainText('Luyện'); expect(p.errors).toEqual([]);
});

test('a longer list is asked five at a time and may be left, and playing the ending again fills no record', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'rv_s103c_end' }); await p.wait(30);
  await landBut(page, LAND4.slice(0, 8), ['T5']); await again(page); await p.wait(30); await expect(page.locator('#land4')).toContainText('989/997');
  const before = (await kept(page, 'picnic')).words[LAND4[0]]; await again(page); await p.wait(30);
  expect((await kept(page, 'picnic')).words[LAND4[0]]).toEqual(before);
  await p.key('KeyT'); await p.wait(20); await p.key('KeyG'); await p.wait(20); expect((await p.state()).quest).toBe('rv_s103c_end'); expect(p.errors).toEqual([]);
});

test('after resting in the village on the normal save, the old villager leads back to the morning, with no rain again', async ({ page }) => {
  const save = saveOf({ day: 99999 }) as { at: object }; save.at = { square: 'free', boss_open: '1', boss_done: '1', boss: 'bo_end', here: 'picnic', picnic: 'rv_s103c_end' };
  await putSave(page, save); const p = new Player(page); await p.open('scene=play&render=cheap'); await p.wait(40);
  await p.page.getByRole('button', { name: 'Nghỉ, về làng' }).click(); await p.wait(60);
  expect((await p.state()).quest).toBe('free'); expect((await p.save()).at).toMatchObject({ here: 'square', picnic: 'rv_s103c_end' });
  const i = (await p.state()).targets.findIndex(t => t.id === 'story'); expect(i, 'the old villager waits').toBeGreaterThanOrEqual(0);
  await p.walkTo(i); for (let k = 0; k < 20 && (await p.state()).quest === 'free'; k++) await p.wait(40);
  expect((await p.state()).quest).toBe('rv_s103c_end'); await expect(page.locator('#land4')).toBeVisible();
  expect((await spoken(page)).filter(e => e.includes('下雨了'))).toEqual([]); expect(p.errors).toEqual([]);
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
  ['rv_s103a_intro', [...CAST]], ['rv_s103a_end', [...CAST]],
  ['rv_s103b_intro', [...POST]], ['rv_s103b_end', [...POST]],
  ['rv_s103c_intro', [...POST]], ['rv_s103c_rain', [...CAST, 'courier']], ['rv_s103c_end', [...CAST]],
]);
