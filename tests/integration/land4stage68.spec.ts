// Stage 68, The press that works overtime (design/stage-68-plan.md), played in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(240_000);
const A = ['厂', '工厂', '工人', '干活儿', '打工', '工资', '加班'], B = ['辛苦', '收入', '赚', '经济', '质量', '标准', '合格'], C = ['严格', '负责', '负责人', '责任', '细心', '粗心'];
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 68', first: 'rv_s68a_intro', last: 'rv_s68a_end', words: A,
    steps: ['rv_s68a_teach1', 'rv_s68a_signs', 'rv_s68a_hear1', 'rv_s68a_ink1', 'rv_s68a_teach2', 'rv_s68a_read', 'rv_s68a_hear2', 'rv_s68a_say', 'rv_s68a_ink2', 'rv_s68a_pay', 'rv_s68a_pig'],
    serve: [], lies: ['rv_s68a_hear1', 'rv_s68a_hear2', 'rv_s68a_pay', 'rv_s68a_pig'], tap: ['rv_s68a_signs', 'rv_s68a_hear1', 'rv_s68a_read', 'rv_s68a_hear2', 'rv_s68a_say', 'rv_s68a_pay', 'rv_s68a_pig'], wrong: 18,
  },
  {
    n: 'the second chapter of Stage 68', first: 'rv_s68b_intro', last: 'rv_s68b_end', words: B,
    steps: ['rv_s68b_teach1', 'rv_s68b_signs', 'rv_s68b_hear1', 'rv_s68b_ink1', 'rv_s68b_teach2', 'rv_s68b_read', 'rv_s68b_hear2', 'rv_s68b_say', 'rv_s68b_ink2', 'rv_s68b_record', 'rv_s68b_samples', 'rv_s68b_pig'],
    serve: [], lies: ['rv_s68b_hear1', 'rv_s68b_hear2', 'rv_s68b_samples', 'rv_s68b_pig'], tap: ['rv_s68b_signs', 'rv_s68b_hear1', 'rv_s68b_read', 'rv_s68b_hear2', 'rv_s68b_say', 'rv_s68b_record', 'rv_s68b_samples', 'rv_s68b_pig'], wrong: 18,
  },
  {
    n: 'the third chapter of Stage 68', first: 'rv_s68c_intro', last: 'rv_s68c_end', words: C,
    steps: ['rv_s68c_teach1', 'rv_s68c_signs', 'rv_s68c_hear1', 'rv_s68c_ink1', 'rv_s68c_teach2', 'rv_s68c_read', 'rv_s68c_hear2', 'rv_s68c_say', 'rv_s68c_ink2', 'rv_s68c_steps', 'rv_s68c_badges', 'rv_s68c_stop', 'rv_s68c_pig', 'rv_s68c_film'],
    serve: [], lies: ['rv_s68c_hear1', 'rv_s68c_hear2', 'rv_s68c_badges', 'rv_s68c_pig'], tap: ['rv_s68c_signs', 'rv_s68c_hear1', 'rv_s68c_read', 'rv_s68c_hear2', 'rv_s68c_say', 'rv_s68c_steps', 'rv_s68c_badges', 'rv_s68c_stop', 'rv_s68c_pig'], wrong: 18,
  },
];
CHAPTERS.forEach(checkChapter);

/** Stage 67 is not linked yet: the first chapter opens by itself until it is. */
const CHAPTER_IDS = [
  ['rv_s68a_intro', 'rv_s68a_intro', 'rv_s68a_end', ['hsk4_0068', 'hsk4_0250', 'hsk4_0256', 'hsk4_0226', 'hsk4_0118', 'hsk4_0258', 'hsk4_0321']],
  ['rv_s68a_end', 'rv_s68b_intro', 'rv_s68b_end', ['hsk4_0823', 'hsk4_0679', 'hsk4_0962', 'hsk4_0384', 'hsk4_0947', 'hsk4_0033', 'hsk4_0292']],
  ['rv_s68b_end', 'rv_s68c_intro', 'rv_s68c_end', ['hsk4_0845', 'hsk4_0214', 'hsk4_0215', 'hsk4_0919', 'hsk4_0831', 'hsk4_0110']],
] as const;

for (const [prev, start, end, ids] of CHAPTER_IDS) test(`${prev} leads on to ${start} -> ${end}, every word gets reading, listening and writing turns${end === 'rv_s68c_end' ? ', and it replays' : ''}`, async ({ page }) => {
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
  if (end === 'rv_s68c_end') {
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('rv_s68a_intro');
  }
  expect(p.errors).toEqual([]);
});

for (const [step, who] of [['rv_s68a_end', ['printer', 'manager']], ['rv_s68b_end', ['printer', 'manager']], ['rv_s68c_end', ['printer', 'manager']]] as const) test(`after a reload at ${step}, the checkpoint is still there`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (let i = 0; i < 2; i++) {
    await p.wait(50); const s = await p.state(), place = s.place as unknown as Record<string, unknown>;
    expect(s.quest).toBe(step); for (const k of who) expect(place[k], k).not.toBeNull();
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  }
  expect(p.errors).toEqual([]);
});

/** Each line names one board of four, and both halves of it count: overtime or not and how much, clean or not and which size. */
const ROUTES: [string, string, [string, string][], string][] = [
  ['rv_s68a_ink2', 'rv_s68a_pay', [['昨天加班了，工资五百块', 'of'], ['昨天没加班，工资三百块', 'nt'], ['昨天加班了，工资三百块', 'ot'], ['昨天没加班，工资五百块', 'nf']], 'ot'],
  ['rv_s68b_record', 'rv_s68b_samples', [['大小很标准，但是质量不好', 'ds'], ['质量很好，大小也标准，这张合格', 'cs'], ['质量不好，大小也不标准', 'db'], ['质量很好，但是大小不标准', 'cb']], 'cb'],
  // The badges change hands: the same words lead to somebody else.
  ['rv_s68c_steps', 'rv_s68c_badges', [['请找负责检查字的人', 'b'], ['请找负责检查字的人', 'd'], ['请找这里的负责人', 'a'], ['请找这里的负责人', 'c']], 'd'],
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

/** The lever stops the press at the line that was printed twice. It asks for no word, so it counts for none, and the press stays stopped after a reload. */
test('rv_s68c_stop: only the doubled line stops the press, and it counts for no word', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'rv_s68c_badges' }); await p.until('rv_s68c_stop'); await p.wait(40);
  const s = await p.state(), before = await kept(page, 'picnic');
  expect(s.kind).toBeFalsy(); expect(s.targets.map(t => [t.id, t.right])).toEqual([['a', false], ['b', false], ['c', true], ['d', false]]);
  await pick(p, 'a'); await p.wait(20); expect((await p.state()).solved).toBe(false); expect(await page.locator('#msg').innerText()).toContain('một lần'); await p.wait(200);
  await pick(p, 'c'); await p.wait(40);
  expect((await p.state()).solved).toBe(true);
  expect((await spoken(page)).at(-1)).toContain('这一行印了两遍');
  const after = await kept(page, 'picnic');
  expect(after.words).toEqual(before.words); expect(after.skills).toEqual(before.skills);
  await p.until('rv_s68c_end'); await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  expect((await p.state()).quest).toBe('rv_s68c_end'); expect(p.errors).toEqual([]);
});

/** Steps that finish a sentence about a scene: what is right, what else is right, and what is not. A wrong one changes nothing, and says why. */
const CHOSEN: [string, [string, string[], string[]][]][] = [
  ['rv_s68b_record', [['收入', [], ['质量', '标准']], ['赚', [], ['辛苦', '加班']], ['质量', [], ['收入', '辛苦']], ['标准', [], ['辛苦', '收入']]]],
  ['rv_s68c_steps', [['负责', [], ['加班', '粗心']], ['细心', [], ['粗心', '责任']], ['粗心', [], ['细心', '严格']], ['责任', [], ['负责人', '工资']]]],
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
const READ: [string, string[]][] = [['rv_s68a_read', ['cafe', 'payday', 'late']], ['rv_s68b_read', ['goods', 'shoes', 'voice']], ['rv_s68c_read', ['family', 'slip', 'neat']]];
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
    ['rv_s68a_say', [['这个工人', '这只老虎'], ['在工厂', '在月亮上'], ['干活儿', '睡觉']], ['这个工人', '在工厂', '干活儿']],
    ['rv_s68a_say', [['他今天', '月亮今天'], ['晚上', '中午'], ['要加班', '要结婚']], ['他今天', '晚上', '要加班']],
    ['rv_s68a_say', [['工厂', '大猫'], ['每个月十号', '每天十点'], ['发工资', '发苹果']], ['工厂', '每个月十号', '发工资']],
  ],
  [
    ['rv_s68b_say', [['他', '月饼'], ['工作到很晚', '睡到很晚'], ['非常辛苦', '非常好吃']], ['他', '工作到很晚', '非常辛苦']],
    ['rv_s68b_say', [['他这个月', '他的狗'], ['赚了', '吃了'], ['五百块', '五百碗饭']], ['他这个月', '赚了', '五百块']],
    ['rv_s68b_say', [['这些票', '这些老虎'], ['全部', '都不'], ['合格', '结婚了']], ['这些票', '全部', '合格']],
  ],
  [
    ['rv_s68c_say', [['他', '猫'], ['对质量的要求', '对月亮的要求'], ['非常严格', '非常好吃']], ['他', '对质量的要求', '非常严格']],
    ['rv_s68c_say', [['这件事', '这只猫'], ['由我', '由老虎'], ['负责', '加班']], ['这件事', '由我', '负责']],
    ['rv_s68c_say', [['检查票', '吃月饼'], ['是大家的', '是奶奶的'], ['责任', '生日']], ['检查票', '是大家的', '责任']],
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
  ['rv_s68a_signs', 'rv_s68a_hear1', [['爷爷虽然退休了', 'garden'], ['叔叔在一家汽车厂工作', 'cars'], ['工人们正在忙着修这条马路', 'road'], ['他爸爸在这家工厂工作十年了', 'decade']]],
  ['rv_s68a_read', 'rv_s68a_hear2', [['哥哥今天晚上要在公司加班', 'late'], ['他暑假在一家咖啡店打工', 'cafe'], ['公司每个月十号发工资', 'payday']]],
  ['rv_s68b_signs', 'rv_s68b_hear1', [['他的收入提高了不少', 'raise'], ['爸爸每天工作到很晚，非常辛苦', 'dad'], ['这几年这里的经济发展很快', 'city'], ['他靠周末打工赚了一些生活费', 'earn']]],
  ['rv_s68b_read', 'rv_s68b_hear2', [['她的普通话说得很标准', 'voice'], ['这些产品经过检查，全部合格', 'goods'], ['这双鞋的质量非常好', 'shoes']]],
  ['rv_s68c_signs', 'rv_s68c_hear1', [['王老师负责管理图书馆', 'library'], ['你可以直接联系负责人', 'phone'], ['王老师对学生的要求非常严格', 'teacher']]],
  ['rv_s68c_read', 'rv_s68c_hear2', [['她做事非常细心，很少出错', 'neat'], ['照顾孩子是父母的责任', 'family'], ['你做题太粗心了', 'slip']]],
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

for (const [from, step] of [['rv_s68a_signs', 'rv_s68a_hear1'], ['rv_s68a_read', 'rv_s68a_hear2'], ['rv_s68a_ink2', 'rv_s68a_pay'], ['rv_s68a_ink2', 'rv_s68a_pig'], ['rv_s68b_signs', 'rv_s68b_hear1'], ['rv_s68b_read', 'rv_s68b_hear2'], ['rv_s68b_record', 'rv_s68b_samples'], ['rv_s68b_record', 'rv_s68b_pig'], ['rv_s68c_signs', 'rv_s68c_hear1'], ['rv_s68c_read', 'rv_s68c_hear2'], ['rv_s68c_steps', 'rv_s68c_badges'], ['rv_s68c_steps', 'rv_s68c_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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

checkSight([
  ['rv_s68a_intro', ['printer', 'manager']], ['rv_s68a_end', ['printer', 'manager']],
  ['rv_s68b_intro', ['printer', 'manager']], ['rv_s68b_end', ['printer', 'manager']],
  ['rv_s68c_intro', ['printer', 'manager']], ['rv_s68c_film', ['printer', 'manager']], ['rv_s68c_end', ['printer', 'manager']],
]);
