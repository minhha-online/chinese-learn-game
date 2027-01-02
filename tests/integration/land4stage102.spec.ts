// Stage 102, Lanterns on the night shift (design/stage-102-plan.md), played in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { IDS, checkChapter, checkSight, kept, panel, pick, spoken, torn, visit, type Chapter } from './meadow';
import { KEY } from './player';

test.setTimeout(240_000);
const A = ['夜', '夜晚', '星星', '约', '进入', '入', '暂时'], B = ['暂停', '继续', '不断', '仍', '仍然', '留', '留下'], C = ['流行', '热闹', '整', '整个', '愉快', '再次'];
const CHAPTERS: Chapter[] = [
  {
    n: 'the first chapter of Stage 102', first: 'rv_s102a_intro', last: 'rv_s102a_end', words: A,
    steps: ['rv_s102a_teach1', 'rv_s102a_signs', 'rv_s102a_hear1', 'rv_s102a_ink1', 'rv_s102a_teach2', 'rv_s102a_read', 'rv_s102a_hear2', 'rv_s102a_say', 'rv_s102a_ink2', 'rv_s102a_gaps', 'rv_s102a_gate', 'rv_s102a_pig'],
    serve: [], lies: ['rv_s102a_hear1', 'rv_s102a_hear2', 'rv_s102a_pig'], tap: ['rv_s102a_signs', 'rv_s102a_hear1', 'rv_s102a_read', 'rv_s102a_hear2', 'rv_s102a_say', 'rv_s102a_gaps', 'rv_s102a_gate', 'rv_s102a_pig'], wrong: 18,
  },
  {
    n: 'the second chapter of Stage 102', first: 'rv_s102b_intro', last: 'rv_s102b_end', words: B,
    steps: ['rv_s102b_teach1', 'rv_s102b_signs', 'rv_s102b_hear1', 'rv_s102b_ink1', 'rv_s102b_teach2', 'rv_s102b_read', 'rv_s102b_hear2', 'rv_s102b_say', 'rv_s102b_ink2', 'rv_s102b_gaps', 'rv_s102b_hold', 'rv_s102b_pig'],
    serve: [], lies: ['rv_s102b_hear1', 'rv_s102b_hear2', 'rv_s102b_pig'], tap: ['rv_s102b_signs', 'rv_s102b_hear1', 'rv_s102b_read', 'rv_s102b_hear2', 'rv_s102b_say', 'rv_s102b_gaps', 'rv_s102b_hold', 'rv_s102b_pig'], wrong: 18,
  },
  {
    n: 'the third chapter of Stage 102', first: 'rv_s102c_intro', last: 'rv_s102c_end', words: C,
    steps: ['rv_s102c_teach1', 'rv_s102c_signs', 'rv_s102c_hear1', 'rv_s102c_ink1', 'rv_s102c_teach2', 'rv_s102c_read', 'rv_s102c_hear2', 'rv_s102c_say', 'rv_s102c_ink2', 'rv_s102c_gaps', 'rv_s102c_sort', 'rv_s102c_voice', 'rv_s102c_pig', 'rv_s102c_film'],
    serve: [], lies: ['rv_s102c_hear1', 'rv_s102c_hear2', 'rv_s102c_sort', 'rv_s102c_pig'], tap: ['rv_s102c_signs', 'rv_s102c_hear1', 'rv_s102c_read', 'rv_s102c_hear2', 'rv_s102c_say', 'rv_s102c_gaps', 'rv_s102c_sort', 'rv_s102c_voice', 'rv_s102c_pig'], wrong: 18,
  },
];
CHAPTERS.forEach(checkChapter);

/** Stage 101 is not linked yet: the first chapter opens by itself until it is. */
const CHAPTER_IDS = [
  ['rv_s102a_intro', 'rv_s102a_intro', 'rv_s102a_end', ['hsk4_0858', 'hsk4_0859', 'hsk4_0821', 'hsk4_0899', 'hsk4_0396', 'hsk4_0620', 'hsk4_0912']],
  ['rv_s102a_end', 'rv_s102b_intro', 'rv_s102b_end', ['hsk4_0913', 'hsk4_0406', 'hsk4_0048', 'hsk4_0608', 'hsk4_0610', 'hsk4_0478', 'hsk4_0481']],
  ['rv_s102b_end', 'rv_s102c_intro', 'rv_s102c_end', ['hsk4_0482', 'hsk4_0607', 'hsk4_0925', 'hsk4_0927', 'hsk4_0905', 'hsk4_0910']],
] as const;

for (const [prev, start, end, ids] of CHAPTER_IDS) test(`${prev} leads on to ${start} -> ${end}, every word gets reading, listening and writing turns${end === 'rv_s102c_end' ? ', and it replays' : ''}`, async ({ page }) => {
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
  if (end === 'rv_s102c_end') {
    await p.key('KeyN');
    expect((await p.state()).quest).toBe('rv_s102a_intro');
  }
  expect(p.errors).toEqual([]);
});

for (const [step, who] of [['rv_s102a_end', ['villager', 'likeness']], ['rv_s102b_end', ['villager', 'likeness']], ['rv_s102c_end', ['villager', 'likeness']]] as const) test(`after a reload at ${step}, the checkpoint is still there`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step });
  for (let i = 0; i < 2; i++) {
    await p.wait(50); const s = await p.state(), place = s.place as unknown as Record<string, unknown>;
    expect(s.quest).toBe(step); for (const k of who) expect(place[k], k).not.toBeNull();
    await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  }
  expect(p.errors).toEqual([]);
});

/** One exact hour, one whole street, one whole night: 整 is in every call. Half a street stands there too, and nobody speaks of it. */
const ROUTES: [string, string, [string, string][], string][] = [
  ['rv_s102c_gaps', 'rv_s102c_sort', [['你看，整条街都亮了', 'street'], ['不早也不晚，现在是八点整', 'hour'], ['我们整个晚上都在这里等你', 'night']], 'half'],
];
for (const [from, step, calls, off] of ROUTES) test(`${step}: what is heard names one picture of four, and a wrong one changes nothing`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: from }); await p.until(step);
  for (const [n, [zh, id]] of calls.entries()) {
    await p.wait(60); expect((await spoken(page)).at(-1)).toContain(zh); expect((await p.state()).targets.find(t => t.right)!.id).toBe(id);
    if (!n) { await pick(p, off); await p.wait(20); expect((await page.locator('#msg').innerText()).length).toBeGreaterThan(30); expect((await p.state()).miss).toBe(1); await p.wait(200); expect((await p.state()).targets.find(t => t.right)!.id).toBe(id); }
    await pick(p, id); await p.wait(220);
  }
  expect((await p.state()).solved).toBe(true); expect(p.errors).toEqual([]);
});

/** Three steps that ask for no word: in each round one of three things is true, a wrong one says why and changes nothing, and nothing is counted. The true one is another thing in every round. */
const TRUE: [string, string, [string, string, string[], string][], string][] = [
  ['rv_s102a_gaps', 'rv_s102a_gate', [['我们约好夜晚八点见面', 'night', ['day', 'ten', 'night'], '对，夜晚八点，不是早上八点'], ['大门暂时不开，请从小门进入', 'small', ['big', 'small', 'window'], '对，小门是暂时的入口'], ['月亮船已经走了，请上星星船', 'star', ['star', 'moon', 'fish'], '对，信上船了']], 'rv_s102a_pig'],
  ['rv_s102b_gaps', 'rv_s102b_hold', [['下雨了，船暂停一会儿', 'aboard', ['thrown', 'aboard', 'stamped'], '对，船停了，信还在船上'], ['雨停了，我们继续往前开', 'forward', ['forward', 'back', 'anchor'], '对，继续送信'], ['请把这盏灯留下', 'ashore', ['onboat', 'sunk', 'ashore'], '谢谢，灯留下了'], ['船走远了，灯仍然亮着', 'stays', ['follows', 'stays', 'out'], '对，灯没有走，仍在河边']], 'rv_s102b_pig'],
  ['rv_s102c_sort', 'rv_s102c_voice', [['你听见我了吗？你听见我了吗', 'echo', ['reply', 'silent', 'echo'], '对，这是我自己的声音'], ['你听见我了吗？听见了！请再次叫我', 'reply', ['reply', 'echo', 'first'], '对，这是别人的声音'], ['喂！河那边的朋友，祝你们愉快', 'first', ['echo', 'first', 'reply'], '没有人问，他先说话了']], 'rv_s102c_pig'],
];
for (const [from, step, rounds, next] of TRUE) test(`${step}: only the true one is right, and it counts for no word`, async ({ page }) => {
  const p = await visit(page, 'picnic', { step: from }); await p.until(step);
  const before = await kept(page, 'picnic');
  expect(new Set(rounds.map(r => r[1])).size).toBe(rounds.length);
  for (const [n, [zh, right, ids, found]] of rounds.entries()) {
    await p.wait(60); const s = await p.state(), told = new Set<string>();
    expect(s.kind).toBeFalsy(); expect((await spoken(page)).at(-1)).toContain(zh); expect(s.targets.map(t => [t.id, t.right])).toEqual(ids.map(id => [id, id === right]));
    const left = [...ids]; for (const id of ids.filter(i => i !== right)) { await pick(p, id); await p.wait(20); expect((await p.state()).solved).toBe(false); told.add(await page.locator('#msg').innerText()); await p.wait(240); left.splice(left.indexOf(id), 1); expect((await p.state()).targets.map(t => t.id)).toEqual(left); }
    expect(told.size).toBe(2); for (const t of told) expect(t.length).toBeGreaterThan(30);
    await pick(p, right); await p.wait(40); expect((await p.state()).solved).toBe(n === rounds.length - 1); expect((await spoken(page)).at(-1)).toContain(found); if (n < rounds.length - 1) await p.wait(240);
  }
  const after = await kept(page, 'picnic'); expect(after.words).toEqual(before.words); expect(after.skills).toEqual(before.skills);
  await p.until(next); expect(p.errors).toEqual([]);
});

/** Steps that finish a sentence about a scene: what is right and what is not. */
const CHOSEN: [string, [string, string[], string[]][]][] = [
  ['rv_s102a_gaps', [['夜', [], ['入', '约']], ['约', [], ['星星', '入']], ['暂时', [], ['进入', '夜']], ['入', [], ['约', '夜']]]],
  ['rv_s102b_gaps', [['暂停', [], ['仍然', '继续']], ['不断', [], ['留下', '暂停']], ['仍', [], ['暂停', '进入']], ['留下', [], ['继续', '不断']]]],
  ['rv_s102c_gaps', [['流行', [], ['再次', '整']], ['整', [], ['整个', '愉快']], ['整个', [], ['流行', '整']], ['再次', [], ['愉快', '整个']]]],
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
const READ: [string, string[]][] = [['rv_s102a_read', ['enter', 'fornow', 'ticket']], ['rv_s102b_read', ['trip', 'failed', 'stay']], ['rv_s102c_read', ['room', 'again', 'weekend']]];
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
    ['rv_s102a_say', [['我们忘了', '我们约好'], ['八点', '八年'], ['洗澡', '见面']], ['我们约好', '八点', '见面']],
    ['rv_s102a_say', [['请大家', '请大象'], ['从窗户', '从北门'], ['进入', '跳舞']], ['请大家', '从北门', '进入']],
    ['rv_s102a_say', [['南门', '嘴巴'], ['暂时', '永远'], ['不胖', '不开']], ['南门', '暂时', '不开']],
  ],
  [
    ['rv_s102b_say', [['船', '牛'], ['睡着了，', '暂停了，'], ['信还在', '信没了']], ['船', '暂停了，', '信还在']],
    ['rv_s102b_say', [['我们', '石头'], ['继续', '忘了'], ['睡觉', '送信']], ['我们', '继续', '送信']],
    ['rv_s102b_say', [['小满把', '小鸡把'], ['鞋', '灯'], ['吃了', '留下了']], ['小满把', '灯', '留下了']],
  ],
  [
    ['rv_s102c_say', [['八点整，', '八年后，'], ['请', '别'], ['开灯', '吃灯']], ['八点整，', '请', '开灯']],
    ['rv_s102c_say', [['整条鱼', '整条街'], ['都很', '都不'], ['热闹', '头疼']], ['整条街', '都很', '热闹']],
    ['rv_s102c_say', [['请再次', '请慢慢'], ['画', '叫'], ['我的名字', '我的猫']], ['请再次', '叫', '我的名字']],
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
  ['rv_s102a_signs', 'rv_s102a_hear1', [['这座城市夏天的夜晚特别热闹', 'evening'], ['晚上天气好，天上的星星很亮', 'stars'], ['昨晚太忙，他几乎一夜没睡', 'night'], ['我和朋友约好明天下午一起去看电影', 'agreed']]],
  ['rv_s102a_read', 'rv_s102a_hear2', [['没有门票不能进入这个公园', 'ticket'], ['请排队进入会议室', 'enter'], ['这个问题我们暂时不讨论', 'fornow']]],
  ['rv_s102b_signs', 'rv_s102b_hear1', [['休息一会儿，我们继续工作吧', 'goon'], ['已经九点了，他仍在办公室加班', 'office'], ['只要不断努力，就会进步', 'tryon'], ['因为下雨，比赛暂停了', 'paused']]],
  ['rv_s102b_read', 'rv_s102b_hear2', [['虽然失败了，他仍然没有放弃', 'failed'], ['外面雨太大了，你留下来吃晚饭吧', 'stay'], ['这段旅行给我们留下了美好的回忆', 'trip']]],
  ['rv_s102c_signs', 'rv_s102c_hear1', [['火车在八点整出发', 'train'], ['晚上的夜市非常热闹', 'market'], ['这首歌今年在网上非常流行', 'song']]],
  ['rv_s102c_read', 'rv_s102c_hear2', [['祝你周末过得愉快', 'weekend'], ['感谢你再次帮助我', 'again'], ['整个房间都被打扫干净了', 'room']]],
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

for (const [from, step] of [['rv_s102a_signs', 'rv_s102a_hear1'], ['rv_s102a_read', 'rv_s102a_hear2'], ['rv_s102a_gaps', 'rv_s102a_gate'], ['rv_s102a_gaps', 'rv_s102a_pig'], ['rv_s102b_signs', 'rv_s102b_hear1'], ['rv_s102b_read', 'rv_s102b_hear2'], ['rv_s102b_gaps', 'rv_s102b_hold'], ['rv_s102b_gaps', 'rv_s102b_pig'], ['rv_s102c_signs', 'rv_s102c_hear1'], ['rv_s102c_read', 'rv_s102c_hear2'], ['rv_s102c_gaps', 'rv_s102c_sort'], ['rv_s102c_gaps', 'rv_s102c_voice'], ['rv_s102c_gaps', 'rv_s102c_pig']]) test(`${step}: with the sound off the line is read, and counts for no word`, async ({ page }) => {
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

/** The hour is eight at night: neither eight by day nor ten at night will do, and Xiaoman's own words give both halves of it (design/stage-102-plan.md). */
test('the ferry leaves at eight at night, and at no other hour', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'rv_s102a_gaps' }); await p.until('rv_s102a_gate'); await p.wait(60);
  const line = (await spoken(page)).at(-1)!; expect(line).toContain('八点'); expect(line).toContain('夜晚');
  for (const id of ['day', 'ten']) { expect((await p.state()).targets.find(t => t.id === id)!.right).toBe(false); await pick(p, id); await p.wait(240); expect((await p.state()).targets.find(t => t.id === 'night')!.right).toBe(true); }
  expect(p.errors).toEqual([]);
});

/** A pause is no end: the letter is neither thrown away nor stamped, and it is still on board after a wrong answer and after a reload. */
test('a pause cannot discard the letter that is under way', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'rv_s102b_gaps' }); await p.until('rv_s102b_hold');
  for (const wrong of ['thrown', 'stamped']) { await p.wait(60); await pick(p, wrong); await p.wait(240); const s = await p.state(); expect(s.solved).toBe(false); expect(s.targets.map(t => t.id)).not.toContain(wrong); expect(s.targets.find(t => t.right)!.id).toBe('aboard'); }
  await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  await p.wait(60); const s = await p.state(); expect(s.quest).toBe('rv_s102b_hold'); expect(s.targets.find(t => t.right)!.id).toBe('aboard'); expect(p.errors).toEqual([]);
});

/** Xiaoman calls twice in the same words. Only words that nobody has said before are a reply. */
test('the same call is an echo once and a reply once: what comes back decides', async ({ page }) => {
  const p = await visit(page, 'picnic', { step: 'rv_s102c_sort' }); await p.until('rv_s102c_voice'); const heard: string[] = [];
  for (const id of ['echo', 'reply', 'first']) { await p.wait(60); heard.push((await spoken(page)).at(-1)!); expect((await p.state()).targets.find(t => t.right)!.id).toBe(id); await pick(p, id); await p.wait(240); }
  const call = '你听见我了吗'; expect(heard[0].split(call).length - 1).toBe(2); expect(heard[1].split(call).length - 1).toBe(1); expect(heard[2]).not.toContain(call);
  expect(p.errors).toEqual([]);
});

checkSight([
  ['rv_s102a_intro', ['villager', 'likeness']],
  ['rv_s102a_end', ['villager', 'likeness']],
  ['rv_s102b_intro', ['villager', 'likeness']],
  ['rv_s102b_end', ['villager', 'likeness']],
  ['rv_s102c_intro', ['villager', 'likeness']],
  ['rv_s102c_film', ['villager', 'likeness']],
  ['rv_s102c_end', ['villager', 'likeness']],
]);
