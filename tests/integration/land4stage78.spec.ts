// Stage 78, The form with no second line (design/stage-78-plan.md), played in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(240_000);
const A = ['办公', '部门', '办理', '办事', '表格', '填写', '文件'], B = ['资料', '打印', '打印机', '复印', '材料', '申请', '条件'], C = ['符合', '证明', '正式', '交', '抱歉', '打扰'];
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 78', first: 'rv_s78a_intro', last: 'rv_s78a_end', words: A,
    steps: ['rv_s78a_teach1', 'rv_s78a_signs', 'rv_s78a_hear1', 'rv_s78a_ink1', 'rv_s78a_teach2', 'rv_s78a_read', 'rv_s78a_hear2', 'rv_s78a_say', 'rv_s78a_ink2', 'rv_s78a_doors', 'rv_s78a_pig', 'rv_s78a_field'],
    serve: [], lies: ['rv_s78a_hear1', 'rv_s78a_hear2', 'rv_s78a_doors', 'rv_s78a_pig', 'rv_s78a_field'], tap: ['rv_s78a_signs', 'rv_s78a_hear1', 'rv_s78a_read', 'rv_s78a_hear2', 'rv_s78a_say', 'rv_s78a_doors', 'rv_s78a_pig', 'rv_s78a_field'], wrong: 18,
  },
  {
    n: 'the second chapter of Stage 78', first: 'rv_s78b_intro', last: 'rv_s78b_end', words: B,
    steps: ['rv_s78b_teach1', 'rv_s78b_signs', 'rv_s78b_hear1', 'rv_s78b_ink1', 'rv_s78b_teach2', 'rv_s78b_read', 'rv_s78b_hear2', 'rv_s78b_say', 'rv_s78b_ink2', 'rv_s78b_copier', 'rv_s78b_album', 'rv_s78b_original', 'rv_s78b_pig'],
    serve: [], lies: ['rv_s78b_hear1', 'rv_s78b_hear2', 'rv_s78b_copier', 'rv_s78b_pig'], tap: ['rv_s78b_signs', 'rv_s78b_hear1', 'rv_s78b_read', 'rv_s78b_hear2', 'rv_s78b_say', 'rv_s78b_copier', 'rv_s78b_album', 'rv_s78b_original', 'rv_s78b_pig'], wrong: 18,
  },
  {
    n: 'the third chapter of Stage 78', first: 'rv_s78c_intro', last: 'rv_s78c_end', words: C,
    steps: ['rv_s78c_teach1', 'rv_s78c_signs', 'rv_s78c_hear1', 'rv_s78c_ink1', 'rv_s78c_teach2', 'rv_s78c_read', 'rv_s78c_hear2', 'rv_s78c_say', 'rv_s78c_ink2', 'rv_s78c_folders', 'rv_s78c_polite', 'rv_s78c_submit', 'rv_s78c_pig', 'rv_s78c_film'],
    serve: [], lies: ['rv_s78c_hear1', 'rv_s78c_hear2', 'rv_s78c_folders', 'rv_s78c_pig'], tap: ['rv_s78c_signs', 'rv_s78c_hear1', 'rv_s78c_read', 'rv_s78c_hear2', 'rv_s78c_say', 'rv_s78c_folders', 'rv_s78c_polite', 'rv_s78c_submit', 'rv_s78c_pig'], wrong: 18,
  },
];
CHAPTERS.forEach(checkChapter);

/** Stage 77 is not linked yet: the first chapter opens by itself until it is. */
const CHAPTER_IDS = [
  ['rv_s78a_intro', 'rv_s78a_intro', 'rv_s78a_end', ['hsk4_0011', 'hsk4_0057', 'hsk4_0012', 'hsk4_0013', 'hsk4_0029', 'hsk4_0724', 'hsk4_0774']],
  ['rv_s78a_end', 'rv_s78b_intro', 'rv_s78b_end', ['hsk4_0976', 'hsk4_0138', 'hsk4_0140', 'hsk4_0212', 'hsk4_0061', 'hsk4_0646', 'hsk4_0725']],
  ['rv_s78b_end', 'rv_s78c_intro', 'rv_s78c_end', ['hsk4_0208', 'hsk4_0931', 'hsk4_0933', 'hsk4_0343', 'hsk4_0018', 'hsk4_0135']],
] as const;

for (const [prev, start, end, ids] of CHAPTER_IDS) test(`${prev} leads on to ${start} -> ${end}, every word gets reading, listening and writing turns${end === 'rv_s78c_end' ? ', and it replays' : ''}`, async ({ page }) => {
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
  if (end === 'rv_s78c_end') {
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('rv_s78a_intro');
  }
  expect(p.errors).toEqual([]);
});

for (const [step, who] of [['rv_s78a_end', ['graduate', 'clerk']], ['rv_s78b_end', ['graduate', 'clerk']], ['rv_s78c_end', ['graduate', 'clerk']]] as const) test(`after a reload at ${step}, the checkpoint is still there`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (let i = 0; i < 2; i++) {
    await p.wait(50); const s = await p.state(), place = s.place as unknown as Record<string, unknown>;
    expect(s.quest).toBe(step); for (const k of who) expect(place[k], k).not.toBeNull();
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  }
  expect(p.errors).toEqual([]);
});

/** Each line names one of four: which door, which line of the form, which button and which folder. */
const ROUTES: [string, string, [string, string][], string][] = [
  ['rv_s78a_ink2', 'rv_s78a_doors', [['请先去拿一张表格', 'tray'], ['请去办理身份证的部门', 'card'], ['请把这份文件送去保存', 'safe'], ['请去经理办公的地方', 'desk']], 'desk'],
  ['rv_s78a_pig', 'rv_s78a_field', [['请填写您的姓名', 'name'], ['请填写村里的地址', 'addr'], ['请填写办公电话', 'phone'], ['请填写今天是几号', 'date']], 'date'],
  ['rv_s78b_ink2', 'rv_s78b_copier', [['请打印这份申请', 'print'], ['请复印两份材料', 'two'], ['请再复印一份资料', 'one']], 'small'],
  ['rv_s78c_ink2', 'rv_s78c_folders', [['请只交申请，别的不用交', 'apply'], ['申请有了，请再交证明', 'proof'], ['请把申请和证明一起交', 'both']], 'pig'],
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

/** The sheet written by hand, and the one paper that is still missing: both ask for no word, so they count for none. */
const PLAIN: [string, string, string, [string, boolean][], string, string, string][] = [
  ['rv_s78b_album', 'rv_s78b_original', 'rv_s78b_pig', [['a', false], ['b', true], ['c', false], ['d', false]], 'b', 'bản chép', '这张是村里人自己写的'],
  ['rv_s78c_polite', 'rv_s78c_submit', 'rv_s78c_pig', [['proof', true], ['none', false], ['pig', false]], 'proof', '', '材料都有了，符合要求'],
];
for (const [from, step, next, shown, right, why, line] of PLAIN) test(`${step}: only the right thing is taken, a wrong one says why, and it counts for no word`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: from }); await p.until(step); await p.wait(40);
  const s = await p.state(), before = await kept(page, 'picnic');
  expect(s.kind).toBeFalsy(); expect(s.targets.map(t => [t.id, t.right])).toEqual(shown);
  const said = new Set<string>();
  for (const [id, ok] of shown) if (!ok) { await pick(p, id); await p.wait(20); expect((await p.state()).solved).toBe(false); const t = await page.locator('#msg').innerText(); expect(t.length).toBeGreaterThan(30); expect(t).toContain(why); said.add(t); await p.wait(240); }
  expect(said.size).toBeGreaterThan(0);
  await pick(p, right); await p.wait(40);
  expect((await p.state()).solved).toBe(true); expect((await spoken(page)).at(-1)).toContain(line);
  const after = await kept(page, 'picnic'); expect(after.words).toEqual(before.words); expect(after.skills).toEqual(before.skills);
  await p.until(next); expect(p.errors).toEqual([]);
});

/** Steps that finish a sentence about a scene: what is right and what is not. A wrong one changes nothing, and says why. */
const CHOSEN: [string, [string, string[], string[]][]][] = [
  ['rv_s78b_album', [['打印机', [], ['条件', '复印']], ['申请', [], ['打印机', '复印']], ['复印', [], ['条件', '申请']], ['条件', [], ['打印机', '复印']]]],
  ['rv_s78c_polite', [['打扰', [], ['符合', '正式']], ['抱歉', [], ['证明', '正式']], ['交', [], ['打扰', '符合']], ['正式', [], ['抱歉', '打扰']]]],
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

/** Reading steps: a notice in Chinese only, and one of four places. */
const READ: [string, string[]][] = [['rv_s78a_read', ['form', 'fill', 'doc']], ['rv_s78b_read', ['found', 'job', 'living']], ['rv_s78c_read', ['homework', 'late', 'knock']]];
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
    ['rv_s78a_say', [['我', '猫'], ['要去三楼', '要去河里'], ['办理证件', '办理包子']], ['我', '要去三楼', '办理证件']],
    ['rv_s78a_say', [['这个部门', '这个包子'], ['九点开始', '九点睡觉'], ['办公', '唱歌']], ['这个部门', '九点开始', '办公']],
    ['rv_s78a_say', [['请先', '请别'], ['填写', '吃掉'], ['这张表格', '这张桌子']], ['请先', '填写', '这张表格']],
  ],
  [
    ['rv_s78b_say', [['请帮我', '请看我'], ['打印', '吃掉'], ['这份资料', '这份早饭']], ['请帮我', '打印', '这份资料']],
    ['rv_s78b_say', [['办公室的', '河里的'], ['打印机', '大熊猫'], ['坏了', '睡了']], ['办公室的', '打印机', '坏了']],
    ['rv_s78b_say', [['她', '鱼'], ['想申请', '想吃'], ['新的地址', '新的面包']], ['她', '想申请', '新的地址']],
  ],
  [
    ['rv_s78c_say', [['这份申请', '这份早饭'], ['符合', '吃掉'], ['要求', '鸡蛋']], ['这份申请', '符合', '要求']],
    ['rv_s78c_say', [['我来', '猫来'], ['交', '吃'], ['证明', '早饭']], ['我来', '交', '证明']],
    ['rv_s78c_say', [['很抱歉', '很高兴'], ['打扰', '忘记'], ['您了', '月亮了']], ['很抱歉', '打扰', '您了']],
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
  ['rv_s78a_signs', 'rv_s78a_hear1', [['这是我们部门的经理', 'dept'], ['我要去银行办理一张卡', 'card'], ['他在三楼办公', 'floor'], ['他办事非常认真', 'careful']]],
  ['rv_s78a_read', 'rv_s78a_hear2', [['请把重要文件保存好', 'doc'], ['这张表格只能写一个名字', 'form'], ['请先填写这张表格', 'fill']]],
  ['rv_s78b_signs', 'rv_s78b_hear1', [['办公室的打印机好像坏了', 'broken'], ['我把学习资料发到你邮箱了', 'mail'], ['请帮我复印两份文件', 'copy'], ['麻烦你帮我打印这两份文件', 'print']]],
  ['rv_s78b_read', 'rv_s78b_hear2', [['这里的生活条件很不错', 'living'], ['我已经找到学习材料了', 'found'], ['他正在网上申请新的工作', 'job']]],
  ['rv_s78c_signs', 'rv_s78c_hear1', [['会议将在九点正式开始', 'meeting'], ['他的条件完全符合要求', 'meets'], ['事实证明你的想法是对的', 'proof']]],
  ['rv_s78c_read', 'rv_s78c_hear2', [['不好意思，打扰您一下', 'knock'], ['请把作业交到老师的办公室', 'homework'], ['很抱歉，我来晚了', 'late']]],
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

for (const [from, step] of [['rv_s78a_signs', 'rv_s78a_hear1'], ['rv_s78a_read', 'rv_s78a_hear2'], ['rv_s78a_ink2', 'rv_s78a_doors'], ['rv_s78a_ink2', 'rv_s78a_pig'], ['rv_s78a_ink2', 'rv_s78a_field'], ['rv_s78b_signs', 'rv_s78b_hear1'], ['rv_s78b_read', 'rv_s78b_hear2'], ['rv_s78b_ink2', 'rv_s78b_copier'], ['rv_s78b_original', 'rv_s78b_pig'], ['rv_s78c_signs', 'rv_s78c_hear1'], ['rv_s78c_read', 'rv_s78c_hear2'], ['rv_s78c_ink2', 'rv_s78c_folders'], ['rv_s78c_submit', 'rv_s78c_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: from });
  await p.key('KeyM', 5); await p.until(step, 60); await p.wait(20);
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
  ['rv_s78a_intro', ['clerk', 'graduate']], ['rv_s78a_end', ['graduate', 'clerk']],
  ['rv_s78b_intro', ['graduate', 'clerk']], ['rv_s78b_end', ['graduate', 'clerk']],
  ['rv_s78c_intro', ['clerk', 'graduate']], ['rv_s78c_film', ['graduate', 'clerk']], ['rv_s78c_end', ['graduate', 'clerk']],
]);
