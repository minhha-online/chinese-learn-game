// Stage 95, The apology in the sorting tray (design/stage-95-plan.md), played in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(240_000);
const A = ['烦', '烦恼', '讨厌', '气', '无聊', '伤心', '失望'], B = ['后悔', '故意', '误会', '道歉', '原谅', '诚实', '怀疑'], C = ['就是', '难道', '究竟', '肯定', '确实', '嗯'];
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 95', first: 'rv_s95a_intro', last: 'rv_s95a_end', words: A,
    steps: ['rv_s95a_teach1', 'rv_s95a_signs', 'rv_s95a_hear1', 'rv_s95a_ink1', 'rv_s95a_teach2', 'rv_s95a_read', 'rv_s95a_hear2', 'rv_s95a_say', 'rv_s95a_ink2', 'rv_s95a_bubble', 'rv_s95a_jingle', 'rv_s95a_pig'],
    serve: [], lies: ['rv_s95a_hear1', 'rv_s95a_hear2', 'rv_s95a_bubble', 'rv_s95a_pig'], tap: ['rv_s95a_signs', 'rv_s95a_hear1', 'rv_s95a_read', 'rv_s95a_hear2', 'rv_s95a_say', 'rv_s95a_bubble', 'rv_s95a_jingle', 'rv_s95a_pig'], wrong: 18,
  },
  {
    n: 'the second chapter of Stage 95', first: 'rv_s95b_intro', last: 'rv_s95b_end', words: B,
    steps: ['rv_s95b_teach1', 'rv_s95b_signs', 'rv_s95b_hear1', 'rv_s95b_ink1', 'rv_s95b_teach2', 'rv_s95b_read', 'rv_s95b_hear2', 'rv_s95b_say', 'rv_s95b_ink2', 'rv_s95b_fact', 'rv_s95b_order', 'rv_s95b_give', 'rv_s95b_pig'],
    serve: [], lies: ['rv_s95b_hear1', 'rv_s95b_hear2', 'rv_s95b_pig'], tap: ['rv_s95b_signs', 'rv_s95b_hear1', 'rv_s95b_read', 'rv_s95b_hear2', 'rv_s95b_say', 'rv_s95b_fact', 'rv_s95b_order', 'rv_s95b_give', 'rv_s95b_pig'], wrong: 18,
  },
  {
    n: 'the third chapter of Stage 95', first: 'rv_s95c_intro', last: 'rv_s95c_end', words: C,
    steps: ['rv_s95c_teach1', 'rv_s95c_signs', 'rv_s95c_hear1', 'rv_s95c_ink1', 'rv_s95c_teach2', 'rv_s95c_read', 'rv_s95c_hear2', 'rv_s95c_say', 'rv_s95c_ink2', 'rv_s95c_sort', 'rv_s95c_reply', 'rv_s95c_pig'],
    serve: [], lies: ['rv_s95c_hear1', 'rv_s95c_hear2', 'rv_s95c_sort', 'rv_s95c_pig'], tap: ['rv_s95c_signs', 'rv_s95c_hear1', 'rv_s95c_read', 'rv_s95c_hear2', 'rv_s95c_say', 'rv_s95c_sort', 'rv_s95c_reply', 'rv_s95c_pig'], wrong: 18,
  },
];
CHAPTERS.forEach(checkChapter);

/** Stage 94 is not linked yet: the first chapter opens by itself until it is. */
const CHAPTER_IDS = [
  ['rv_s95a_intro', 'rv_s95a_intro', 'rv_s95a_end', ['hsk4_0187', 'hsk4_0195', 'hsk4_0721', 'hsk4_0562', 'hsk4_0781', 'hsk4_0630', 'hsk4_0668']],
  ['rv_s95a_end', 'rv_s95b_intro', 'rv_s95b_end', ['hsk4_0296', 'hsk4_0281', 'hsk4_0780', 'hsk4_0133', 'hsk4_0895', 'hsk4_0079', 'hsk4_0298']],
  ['rv_s95b_end', 'rv_s95c_intro', 'rv_s95c_end', ['hsk4_0405', 'hsk4_0521', 'hsk4_0404', 'hsk4_0428', 'hsk4_0604', 'hsk4_0532']],
] as const;

for (const [prev, start, end, ids] of CHAPTER_IDS) test(`${prev} leads on to ${start} -> ${end}, every word gets reading, listening and writing turns${end === 'rv_s95c_end' ? ', and it replays' : ''}`, async ({ page }) => {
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
  if (end === 'rv_s95c_end') {
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('rv_s95a_intro');
  }
  expect(p.errors).toEqual([]);
});

for (const step of ['rv_s95a_end', 'rv_s95b_end', 'rv_s95c_end']) test(`after a reload at ${step}, the checkpoint is still there`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (let i = 0; i < 2; i++) {
    await p.wait(50); const s = await p.state(), place = s.place as unknown as Record<string, unknown>;
    expect(s.quest).toBe(step); for (const k of ['announcer', 'postlady']) expect(place[k], k).not.toBeNull();
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  }
  expect(p.errors).toEqual([]);
});

/** Steps that ask for no word: a wrong board says why, a right one goes on, and nothing is counted. */
const TRUE: [string, string, string, string[], string, string][] = [
  ['rv_s95a_bubble', 'rv_s95a_jingle', 'rain', ['cough', 'words', 'rain'], '下雨了，下雨了，今天下雨了', 'rv_s95a_pig'],
  ['rv_s95b_ink2', 'rv_s95b_fact', 'sealed', ['rumour', 'sealed', 'hunch'], '这封信还在这里，没有人收到', 'rv_s95b_order'],
  ['rv_s95b_fact', 'rv_s95b_order', 'sorry', ['hide', 'blame', 'sorry'], '对不起，是我误会你了', 'rv_s95b_give'],
  ['rv_s95c_sort', 'rv_s95c_reply', 'heard', ['agree', 'heard', 'deaf'], '嗯，我知道了。可是我还要想一想', 'rv_s95c_pig'],
];
for (const [from, step, right, ids, said, next] of TRUE) test(`${step}: only the true one is right, and it counts for no word`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: from }); await p.until(step); await p.wait(40);
  const s = await p.state(), before = await kept(page, 'picnic');
  expect(s.kind).toBeFalsy(); expect(s.targets.map(t => [t.id, t.right])).toEqual(ids.map(id => [id, id === right]));
  for (const id of ids.filter(i => i !== right)) { await pick(p, id); await p.wait(20); expect((await p.state()).solved).toBe(false); expect((await page.locator('#msg').innerText()).length).toBeGreaterThan(30); await p.wait(240); }
  await pick(p, right); await p.wait(40);
  expect((await p.state()).solved).toBe(true); expect((await spoken(page)).at(-1)).toContain(said);
  const after = await kept(page, 'picnic'); expect(after.words).toEqual(before.words); expect(after.skills).toEqual(before.skills);
  await p.until(next); expect(p.errors).toEqual([]);
});

/** Whoever gets the apology may wait, answer or hear it again: each reaches the same next scene, and none is marked. */
for (const way of ['wait', 'answer', 'again']) test(`rv_s95b_give: "${way}" is taken, not marked, and goes on`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'rv_s95b_order' }); await p.until('rv_s95b_give'); await p.wait(40);
  const before = await kept(page, 'picnic');
  expect((await p.state()).targets.map(t => [t.id, t.right])).toEqual([['wait', true], ['answer', true], ['again', true]]);
  await pick(p, way); await p.wait(40);
  expect(await p.state()).toMatchObject({ solved: true, miss: 0 });
  const after = await kept(page, 'picnic'); expect(after.words).toEqual(before.words); expect(after.skills).toEqual(before.skills);
  await p.until('rv_s95b_pig'); expect(p.errors).toEqual([]);
});

/** Reading steps: a notice in Chinese only, and one of four places. */
const READ: [string, string[]][] = [['rv_s95a_read', ['bored', 'sad', 'let']], ['rv_s95b_read', ['forgive', 'honest', 'doubt']], ['rv_s95c_read', ['sure', 'hard', 'mm']]];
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
    ['rv_s95a_say', [['别', '快'], ['生气了', '睡着了'], ['喝口热茶吧', '吃张纸吧']], ['别', '生气了', '喝口热茶吧']],
    ['rv_s95a_say', [['我', '鱼'], ['很讨厌', '很喜欢'], ['在下雨天送信', '在下雨天睡觉']], ['我', '很讨厌', '在下雨天送信']],
    ['rv_s95a_say', [['听到这个消息', '看到这个面包'], ['我', '它'], ['很伤心', '很开心']], ['听到这个消息', '我', '很伤心']],
  ],
  [
    ['rv_s95b_say', [['对不起', '再见'], ['我刚才', '鱼刚才'], ['误会你了', '吃掉你了']], ['对不起', '我刚才', '误会你了']],
    ['rv_s95b_say', [['他', '它'], ['不是故意', '是故意'], ['迟到的', '睡觉的']], ['他', '不是故意', '迟到的']],
    ['rv_s95b_say', [['请你', '别让'], ['原谅', '怀疑'], ['我吧', '鱼吧']], ['请你', '原谅', '我吧']],
  ],
  [
    ['rv_s95c_say', [['难道', '因为'], ['你', '鱼'], ['忘了吗', '飞了吗']], ['难道', '你', '忘了吗']],
    ['rv_s95c_say', [['他', '它'], ['肯定', '没'], ['会来', '会飞']], ['他', '肯定', '会来']],
    ['rv_s95c_say', [['今天的考试', '今天的午饭'], ['确实', '难道'], ['很难', '很好吃']], ['今天的考试', '确实', '很难']],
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
  ['rv_s95a_signs', 'rv_s95a_hear1', [['下雨天出门', 'rain'], ['有点儿烦', 'fan'], ['喝口水吧', 'sip'], ['烦恼的事', 'worry']]],
  ['rv_s95a_read', 'rv_s95a_hear2', [['非常伤心', 'sad'], ['很失望', 'let'], ['很无聊', 'bored']]],
  ['rv_s95b_signs', 'rv_s95b_hear1', [['误会你了', 'mix'], ['参加这次比赛', 'race'], ['向老师道歉', 'bow'], ['故意迟到', 'late']]],
  ['rv_s95b_read', 'rv_s95b_hear2', [['非常诚实', 'honest'], ['怀疑他说的话', 'doubt'], ['原谅我吧', 'forgive']]],
  ['rv_s95c_signs', 'rv_s95c_hear1', [['难道你忘了', 'forgot'], ['究竟是怎么回事', 'what'], ['就是你', 'found']]],
  ['rv_s95c_read', 'rv_s95c_hear2', [['我知道了', 'mm'], ['肯定会来', 'sure'], ['比上次难多了', 'hard']]],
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

for (const [from, step] of [['rv_s95a_signs', 'rv_s95a_hear1'], ['rv_s95a_read', 'rv_s95a_hear2'], ['rv_s95a_ink2', 'rv_s95a_bubble'], ['rv_s95a_jingle', 'rv_s95a_pig'], ['rv_s95b_signs', 'rv_s95b_hear1'], ['rv_s95b_read', 'rv_s95b_hear2'], ['rv_s95b_give', 'rv_s95b_pig'], ['rv_s95c_signs', 'rv_s95c_hear1'], ['rv_s95c_read', 'rv_s95c_hear2'], ['rv_s95c_ink2', 'rv_s95c_sort'], ['rv_s95c_reply', 'rv_s95c_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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
  ['rv_s95a_intro', ['announcer', 'postlady']], ['rv_s95a_end', ['announcer', 'postlady']],
  ['rv_s95b_intro', ['announcer', 'postlady']], ['rv_s95b_end', ['announcer', 'postlady']],
  ['rv_s95c_intro', ['announcer', 'postlady']], ['rv_s95c_end', ['announcer', 'postlady']],
]);
