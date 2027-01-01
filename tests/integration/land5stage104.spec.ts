// A boat in a boot, Stage 104 (design/stage-104-plan.md), played in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY, Player } from './player';
import { putSave, saveOf } from './saves';

test.setTimeout(240_000);
const A = ['哎', '哎呀', '唉', '白', '薄', '宝贝', '口袋'], B = ['藏', '利益', '信封', '包裹', '邮寄', '邮局', '邮票'], C = ['递', '传递', '丢失', '捡', '空中', '秘密'];
const s = (ch: string, names: string[]): string[] => names.map(n => `l5s104${ch}_${n}`);
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 104', first: 'l5s104a_intro', last: 'l5s104a_end', words: A,
    steps: s('a', ['give', 'claim', 'teach1', 'signs', 'hear1', 'ink1', 'teach2', 'read', 'hear2', 'say', 'ink2', 'pig']),
    serve: [], lies: s('a', ['hear1', 'hear2', 'pig']), tap: s('a', ['give', 'signs', 'hear1', 'read', 'hear2', 'say', 'pig']), wrong: 14,
  },
  {
    n: 'the second chapter of Stage 104', first: 'l5s104b_intro', last: 'l5s104b_end', words: B,
    steps: s('b', ['old', 'teach1', 'signs', 'hear1', 'ink1', 'teach2', 'read', 'hear2', 'say', 'ink2', 'address', 'pig']),
    serve: [], lies: s('b', ['old', 'hear1', 'hear2', 'pig']), tap: s('b', ['old', 'signs', 'hear1', 'read', 'hear2', 'say', 'address', 'pig']), wrong: 14,
  },
  {
    n: 'the third chapter of Stage 104', first: 'l5s104c_intro', last: 'l5s104c_end', words: C,
    steps: s('c', ['teach1', 'signs', 'hear1', 'ink1', 'pass', 'teach2', 'read', 'hear2', 'say', 'ink2', 'send', 'old', 'pig', 'boat']),
    serve: [], lies: s('c', ['hear1', 'pass', 'hear2', 'pig']), tap: s('c', ['signs', 'hear1', 'pass', 'read', 'hear2', 'say', 'send', 'pig']), wrong: 14,
  },
];
CHAPTERS.forEach(checkChapter);

/** Stage 103 is not linked to this one yet: the first chapter opens by itself until it is. */
const CHAPTER_IDS = [
  ['l5s104a_intro', 'l5s104a_intro', 'l5s104a_end', ['hsk5_0002', 'hsk5_0004', 'hsk5_0001', 'hsk5_0011', 'hsk5_0014', 'hsk5_0018', 'hsk5_0670']],
  ['l5s104a_end', 'l5s104b_intro', 'l5s104b_end', ['hsk5_0086', 'hsk5_0728', 'hsk5_1264', 'hsk5_0025', 'hsk5_1391', 'hsk5_1393', 'hsk5_1399']],
  ['l5s104b_end', 'l5s104c_intro', 'l5s104c_end', ['hsk5_0262', 'hsk5_0171', 'hsk5_0280', 'hsk5_0528', 'hsk5_0669', 'hsk5_0764']],
] as const;

const CAST = ['likeness', 'an', 'eater'] as const;

for (const [prev, start, end, ids] of CHAPTER_IDS) test(`${prev} leads on to ${start} -> ${end}, every word gets reading, listening and writing turns${end === 'l5s104c_end' ? ', and it replays' : ''}`, async ({ page }) => {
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
  if (end === 'l5s104c_end') {
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('l5s104a_intro');
  }
  expect(p.errors).toEqual([]);
});

for (const step of ['l5s104a_end', 'l5s104b_end', 'l5s104c_end']) test(`after a reload at ${step}, the checkpoint is still there`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (let i = 0; i < 2; i++) {
    await p.wait(50); const now = await p.state(), place = now.place as unknown as Record<string, unknown>;
    expect(now.quest).toBe(step); for (const k of CAST) expect(place[k], k).not.toBeNull();
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  }
  expect(p.errors).toEqual([]);
});

/** The answer of Stage 103 is only read: each one is shown for what it was, and an older save gets the plain sleeve. */
const REPLIES: [string, string | undefined, string, string][] = [
  ['yes', 'yes', '你没有回答', 'đóng dấu cá đỏ'],
  ['visit', 'visit', '他们已经来过了', 'thẻ xin vẫn còn đó'],
  ['wait', 'wait', '你已经答应了', 'vẫn gấp kín'],
  ['an older save', undefined, '书上没有写你的回答', 'phong bì trơn'],
  ['a broken answer', 'maybe', '书上没有写你的回答', 'phong bì trơn'],
];
for (const [name, at, zh, vi] of REPLIES) test(`the boat answered with ${name}: the claim is checked against it, and it stays as it was, also after a reload`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'l5s104a_give', at: at ? { s103_reply: at } : {} });
  await p.until('l5s104a_claim', 8); await p.wait(60);
  expect((await spoken(page)).at(-1)).toContain(zh); expect(await panel(page)).toContain(vi);
  await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function'); await p.wait(60);
  expect((await p.state()).quest).toBe('l5s104a_claim'); expect(await panel(page)).toContain(vi);
  await p.until('l5s104a_end', 80);
  expect((await kept(page, 'picnic')).at.s103_reply).toBe(at);
  expect(p.errors).toEqual([]);
});

/** A step that asks for no word: only the library's parcel goes, and nothing is counted. */
test('l5s104b_address: only the parcel with the library\'s address is sent, and it counts for no word', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'l5s104b_ink2' }); await p.until('l5s104b_address'); await p.wait(40);
  const now = await p.state(), before = await kept(page, 'picnic');
  expect(now.kind).toBeFalsy(); expect(now.targets.map(t => [t.id, t.right])).toEqual([['home', false], ['library', true], ['shop', false]]);
  for (const id of ['home', 'shop']) { await pick(p, id); await p.wait(20); expect((await p.state()).solved).toBe(false); expect((await page.locator('#msg').innerText()).length).toBeGreaterThan(30); await p.wait(240); }
  await pick(p, 'library'); await p.wait(40);
  expect((await p.state()).solved).toBe(true); expect((await spoken(page)).at(-1)).toContain('包裹是图书馆的');
  const after = await kept(page, 'picnic'); expect(after.words).toEqual(before.words); expect(after.skills).toEqual(before.skills);
  await p.until('l5s104b_pig'); expect(p.errors).toEqual([]);
});

/** Steps that finish a sentence: the lines with holes. */
const CHOSEN: [string, [string, string[], string[]][]][] = [
  ['l5s104a_give', [['给', [], ['看', '问']], ['送', [], ['问', '看']]]],
  ['l5s104c_send', [['寄', [], ['捡', '藏']], ['递', [], ['捡', '藏']]]],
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
const READ: [string, string[]][] = [['l5s104a_read', ['treasure', 'pocket', 'thin']], ['l5s104b_read', ['office', 'mail', 'stamp']], ['l5s104c_read', ['air', 'secret', 'pick']]];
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
    ['l5s104a_say', [['把哎呀', '把鞋子'], ['放进', '扔掉'], ['白口袋', '大锅里']], ['把哎呀', '放进', '白口袋']],
    ['l5s104a_say', [['把唉', '把鱼'], ['放进', '送给'], ['薄口袋', '厚口袋']], ['把唉', '放进', '薄口袋']],
    ['l5s104a_say', [['这封信', '这只鞋'], ['先别', '马上'], ['打开', '睡觉']], ['这封信', '先别', '打开']],
  ],
  [
    ['l5s104b_say', [['请把包裹', '请把小猫'], ['送到', '藏到'], ['邮局', '锅里']], ['请把包裹', '送到', '邮局']],
    ['l5s104b_say', [['信封上', '鞋子上'], ['还没有', '已经有'], ['邮票', '饺子']], ['信封上', '还没有', '邮票']],
    ['l5s104b_say', [['包裹是图书馆的', '包裹是八戒的'], ['信是', '鞋是'], ['你的', '鱼的']], ['包裹是图书馆的', '信是', '你的']],
  ],
  [
    ['l5s104c_say', [['空中的', '锅里的'], ['那张纸', '那只鞋'], ['我来捡', '我来吃']], ['空中的', '那张纸', '我来捡']],
    ['l5s104c_say', [['这是秘密', '这是面包'], ['别', '快'], ['打开', '吃掉']], ['这是秘密', '别', '打开']],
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
  ['l5s104a_signs', 'l5s104a_hear1', [['今天下雨', 'sigh'], ['你等我一下', 'call'], ['白色的衬衫', 'shirt'], ['钥匙忘在家里', 'oops']]],
  ['l5s104a_read', 'l5s104a_hear2', [['衣服口袋里', 'pocket'], ['衣服太薄了', 'thin'], ['当成宝贝', 'treasure']]],
  ['l5s104b_intro', 'l5s104b_old', [['这是一封信', 'letter'], ['请把小船给我', 'give'], ['把信寄出去', 'posting'], ['送给安安', 'send']]],
  ['l5s104b_signs', 'l5s104b_hear1', [['信封上', 'envelope'], ['藏在了沙发后面', 'hide'], ['收到一个包裹', 'parcel'], ['个人利益', 'benefit']]],
  ['l5s104b_read', 'l5s104b_hear2', [['各国的邮票', 'stamp'], ['邮寄到上海', 'mail'], ['有邮局吗', 'office']]],
  ['l5s104c_signs', 'l5s104c_hear1', [['丢失了护照', 'lose'], ['水递给我', 'pass'], ['传递着家人', 'convey']]],
  ['l5s104c_ink1', 'l5s104c_pass', [['递给八戒', 'pig'], ['递给安安', 'an'], ['递到船上', 'boat']]],
  ['l5s104c_read', 'l5s104c_hear2', [['小秘密', 'secret'], ['一个钱包', 'pick'], ['自由地飞翔', 'air']]],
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

for (const [from, step] of [['l5s104a_signs', 'l5s104a_hear1'], ['l5s104a_read', 'l5s104a_hear2'], ['l5s104b_intro', 'l5s104b_old'], ['l5s104b_signs', 'l5s104b_hear1'], ['l5s104b_read', 'l5s104b_hear2'], ['l5s104b_address', 'l5s104b_pig'], ['l5s104c_signs', 'l5s104c_hear1'], ['l5s104c_ink1', 'l5s104c_pass'], ['l5s104c_read', 'l5s104c_hear2'], ['l5s104c_old', 'l5s104c_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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


const again = async (page: Page): Promise<void> => { await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function'); };

test('after resting in the village on the normal save, the old villager leads back to the ferry', async ({ page }) => {
  const save = saveOf({ day: 99999 }) as { at: object }; save.at = { square: 'free', boss_open: '1', boss_done: '1', boss: 'bo_end', here: 'picnic', picnic: 'l5s104c_end' };
  await putSave(page, save); const p = new Player(page); await p.open('scene=play&render=cheap'); await p.wait(40);
  await p.page.getByRole('button', { name: 'Nghỉ, về làng' }).click(); await p.wait(60);
  expect((await p.state()).quest).toBe('free'); expect((await p.save()).at).toMatchObject({ here: 'square', picnic: 'l5s104c_end' });
  await again(page); await p.wait(40);
  const i = (await p.state()).targets.findIndex(t => t.id === 'story'); expect(i, 'the old villager waits').toBeGreaterThanOrEqual(0);
  await p.walkTo(i); for (let n = 0; n < 20 && (await p.state()).quest === 'free'; n++) await p.wait(40);
  expect((await p.state()).quest).toBe('l5s104c_end'); expect(p.errors).toEqual([]);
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
  ['l5s104a_intro', [...CAST]], ['l5s104a_claim', [...CAST]], ['l5s104a_end', [...CAST]],
  ['l5s104b_intro', [...CAST]], ['l5s104b_end', [...CAST]],
  ['l5s104c_intro', [...CAST, 'pigsy']], ['l5s104c_boat', [...CAST, 'pigsy']], ['l5s104c_end', [...CAST]],
]);
