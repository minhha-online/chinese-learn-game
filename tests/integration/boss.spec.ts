// The Boss, The Word-Eater, played from start to end in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { readdirSync, readFileSync } from 'node:fs';
import { Player, type Feeling } from './player';
import { putSave, record } from './saves';

test.setTimeout(300_000);
const TAUGHT = JSON.parse(readFileSync('data/stages/boss_words.json', 'utf8')).stages as Record<string, string[]>;
const ID = new Map<string, string>(); for (const f of readdirSync('assets/data/chinese').filter(f => f.startsWith('words_hsk1_')).sort()) for (const w of JSON.parse(readFileSync(`assets/data/chinese/${f}`, 'utf8')) as { id: string; hanzi: string }[]) if (!ID.has(w.hanzi)) ID.set(w.hanzi, w.id);
const id = (w: string): string => ID.get(w)!;
const DONE = Object.fromEntries(Object.keys(TAUGHT).map(s => [s, 'done']));
/** A player who has finished some stages, all right at the first try. change: what differs for a word. */
const player = (stages = Object.keys(TAUGHT), change: Record<string, object> = {}): Record<string, object> => Object.fromEntries(stages.flatMap((s, i) => TAUGHT[s].map(w => [id(w), record({ kinds: ['T5', 'T9', 'T8'], streak: 2, last: 99990 - stages.length + i, due: 99999, ...change[w] })])));
const saveAt = (step: string | null, o: { words?: Record<string, object>; at?: Record<string, string>; lang?: string } = {}): object => ({ v: 1, lang: o.lang ?? 'vi', day: 99999, gates: [], words: o.words ?? player(), at: { ...DONE, square: 'free', here: step ? 'boss' : 'square', ...step ? { boss: step } : {}, ...o.at } });
const DEAL = '大:T5,茶:T12,卖:T9;小:T4,好:T3,他:T1;贵:T5,买:T14,包子:T6;水:T12,五:T9,吃:T6;月:T8,一:T13,妈妈:T12;喝:T7,书店:T3,天:T1';
/** A player who has just won the fight. */
const winner = (step: string, o: { at?: Record<string, string>; lang?: string; words?: Record<string, object> } = {}): object => saveAt(step, { ...o, at: { boss_open: '1', boss_deal: DEAL, boss_fell: '0', ...o.at } });
/** A deal with the kinds wanted, one round of three words for each row. */
const dealt = (...rounds: string[]): string => [...rounds, ...Array(6).fill('大:T5,茶:T12,买:T9')].slice(0, 6).join(';');

// Pictures of every step. PHONE=1, STEP and N choose which.
test('all kinds of the fight, seen', async ({ page }) => {
  const phone = process.env.PHONE === '1', name = phone ? 'phone' : 'desktop';
  await page.setViewportSize(phone ? { width: 390, height: 780 } : { width: 1280, height: 720 });
  const only = process.env.STEP ?? 'bo_1_1', deal = process.env.DEAL ?? dealt('水:T10,买:T2,茶:T9', '大:T1,好:T3,他:T4', '贵:T5,买:T14,包子:T6', '茶:T12,五:T9,卖:T6', '水:T8,茶:T13,妈妈:T12', '买:T7,书店:T3,小:T4');
  await putSave(page, saveAt(only, { at: { boss_deal: deal, boss_lamps: '3' }, lang: process.env.LANG_ }));
  const p = new Player(page); await p.open('scene=play');
  let seen = '';
  for (let i = 0; i < Number(process.env.N ?? 40); i++) {
    const s = await p.state();
    if (s.quest === 'bo_full') break;
    if (s.quest !== seen) { seen = s.quest; await p.wait(100); await p.shot(`boss-${name}-${s.quest}-${s.kind}`); await p.wait(100); }
    await p.answer({ done: async x => { await p.wait(70); await p.shot(`boss-${name}-${x}-done`); } });
  }
  expect(p.errors).toEqual([]);
});

/** Does the card leave the panel and its buttons free, and show all its words? Asked in our font and in a wide one. */
const clear = async (page: Page): Promise<boolean> => {
  const fits = (): Promise<boolean> => page.evaluate(() => {
    const sheet = document.getElementById('sheet')!, bottom = (q: string): number => document.querySelector(q)!.getBoundingClientRect().bottom;
    return !sheet.hidden && sheet.scrollHeight <= sheet.clientHeight + 1 && bottom('#sheet') <= bottom('#panel') - document.getElementById('panel')!.offsetHeight && bottom('#sheet .grid') <= bottom('#sheet');
  });
  const own = await fits(), wide = await page.addStyleTag({ content: '* { font-family: "DejaVu Sans" !important; }' }), both = own && await fits();
  await wide.evaluate(e => (e as Element).remove()); return both;
};
const VI = /[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i;
const lamps = async (p: Player): Promise<number> => Number((await p.save()).at.boss_lamps);
/** Walks to a wrong choice, or draws a wrong stroke until the sheet calls it a miss. */
async function wrong(p: Player): Promise<void> {
  const s = await p.state();
  if (s.pad) { const n = s.miss; for (let k = 0; k < 12 && (await p.state()).miss === n && (await p.state()).pad; k++) await p.draw([[900, 100], [860, 60]]); return; }
  if (!s.targets.some(t => !t.right)) { await p.answer(); return wrong(p); } // every wrong one has gone: the slip comes in the next test
  for (let k = 0; k < 8; k++) { const n = await p.state(); if (n.miss > s.miss || n.quest !== s.quest || n.solved) return; if (!n.targets.length) { await p.wait(30); continue; } await p.walkTo(n.targets.findIndex(t => !t.right)); } // a lantern is touched first, a part picked up first
}

test('a whole fight, dealt to a player who knows everything, wins all six rounds', async ({ page }) => {
  await putSave(page, saveAt('bo_intro')); const p = new Player(page); await p.open('scene=play');
  await p.until('bo_full', 60);
  const s = await p.save(), asked = s.at.boss_deal.split(/[;,]/).map(b => b.split(':'));
  expect(asked).toHaveLength(18); expect(new Set(asked.map(a => a[0])).size).toBe(18);
  expect(Number(s.at.boss_fell)).toBe(0); expect(await lamps(p)).toBe(3);
  for (const [w] of asked) expect((s.words[id(w)] as { misses: number }).misses, w).toBe(0);
  expect(p.strays).toEqual([]); expect(p.errors).toEqual([]);
});

test('three slips lose the round and nothing else; the same words come back asked in other ways, with more lamps', async ({ page }) => {
  await putSave(page, saveAt('bo_1_1', { at: { boss_deal: dealt('大:T5,买:T1,茶:T10'), boss_lamps: '3' } })); const p = new Player(page); await p.open('scene=play');
  const words = async (): Promise<string[]> => (await p.save()).at.boss_deal.split(';')[0].split(',').map(b => b.split(':')[0]).sort();
  const first = await words(); let round = 0;
  for (const have of [3, 3, 5, 5]) {
    round++; expect(await lamps(p), `lamps, try ${round}`).toBe(have);
    for (let k = 0; k < have; k++) { await wrong(p); expect(await lamps(p), `try ${round}, slip ${k + 1} in ${(await p.state()).quest}`).toBe(k === have - 1 ? (round > 1 ? 5 : 3) : have - k - 1); if (k < have - 1) await p.wait(90); }
    await p.wait(130); expect((await p.state()).quest).toBe('bo_fall'); expect(await words()).toEqual(first);
    if (round < 3) { await p.wait(60); await p.shot(`fall-${round}`); }
    await p.wait(200); await p.key('Enter'); expect((await p.state()).quest).toBe('bo_1_1');
  }
  const s = await p.save(); for (const w of first) expect((s.words[id(w)] as { misses: number }).misses, w).toBeLessThanOrEqual(1);
  expect(Number(s.at.boss_fell)).toBe(4); await p.until('bo_b2'); expect(p.errors).toEqual([]);
});

test('the ending, seen', async ({ page }) => {
  const phone = process.env.PHONE === '1', name = phone ? 'phone' : 'desktop';
  await page.setViewportSize(phone ? { width: 390, height: 780 } : { width: 1280, height: 720 });
  await putSave(page, winner(process.env.STEP ?? 'bo_full', { at: { boss_fell: process.env.FELL ?? '0', boss_red: '买 茶' }, lang: process.env.LANG_ })); const p = new Player(page); await p.open('scene=play');
  for (let i = 0; i < 30; i++) {
    const s = await p.state(), tag = `end-${name}-${s.quest}`;
    if (s.quest === 'pc_intro') { await p.wait(60); await p.shot(tag); break; } // the story goes on
    if (/^bo_f\d/.test(s.quest)) {
      if (/^bo_f[456]$/.test(s.quest)) { for (let k = 0; k < 20 && !(await p.state()).targets.length; k++) await p.wait(60); await p.shot(`${tag}-pick`); await p.walkTo((await p.state()).targets.findIndex(t => t.right)); }
      for (let k = 0; k < 4; k++) { await p.wait(150); await p.shot(`${tag}-${k}`); } await p.key('KeyV'); if (i % 3 === 0) await p.shot(`${tag}-open`); await p.key('Enter'); continue;
    }
    await p.wait(s.quest === 'bo_roll' ? 420 : 130); await p.shot(tag); await p.answer({ done: async x => { await p.wait(110); await p.shot(`end-${name}-${x}-done`); } });
  }
  expect((await p.state()).quest).toBe('pc_intro'); expect(p.errors).toEqual([]);
});

// Each kind once right and once wrong. A slip costs one lamp, never two, and one miss for a word at most.
const KINDS = ['水:T10,买:T2,茶:T9', '大:T1,好:T3,他:T4', '贵:T5,买:T14,包子:T6', '茶:T12,水:T8,一:T13', '书店:T3,妈妈:T12,买:T7'];
for (const deal of KINDS) test(`slips in ${deal}`, async ({ page }) => {
  await putSave(page, saveAt('bo_1_1', { at: { boss_deal: dealt(deal), boss_lamps: '3' } })); const p = new Player(page); await p.open('scene=play&render=cheap');
  let left = 3; const words = deal.split(',').map(b => b.split(':'));
  for (let i = 0; i < 3; i++) {
    const s = await p.state(), [w, k] = words.find(x => x[1] === s.kind)!; await p.wait(90);
    if (i < 2) { await wrong(p); expect(await lamps(p), `${w}:${k}`).toBe(--left); expect(((await p.save()).words[id(w)] as { misses: number }).misses, w).toBe(1); await p.wait(170); }
    for (let n = 0; n < 12 && !(await p.state()).solved; n++) { const s2 = await p.state(); if (s2.pad) await p.write(); else await p.walkTo(s2.targets.findIndex(t => t.right)); await p.wait(100); }
    const e = await p.state(); expect(e.solved, `${w}:${k} can still be won`).toBe(true); expect(await lamps(p)).toBe(left); await p.key('Enter');
  }
  expect((await p.state()).quest).toBe('bo_b2'); for (const [w] of words) expect(((await p.save()).words[id(w)] as { misses: number }).misses, w).toBeLessThanOrEqual(1);
  expect(p.strays).toEqual([]); expect(p.errors).toEqual([]);
});

test('a hint costs no lamp, takes one wrong choice away, and is given once', async ({ page }) => {
  await putSave(page, saveAt('bo_1_1', { at: { boss_deal: dealt('大:T5,买:T1,茶:T10'), boss_lamps: '3' } })); const p = new Player(page); await p.open('scene=play&render=cheap'); await p.wait(60);
  const n = (await p.state()).targets.length; await p.key('KeyG'); expect((await p.state()).targets.length).toBe(n - 1); expect(await lamps(p)).toBe(3);
  await p.key('KeyG'); expect((await p.state()).targets.length).toBe(n - 1); // only once
});

test('a reload in the middle of a round keeps the step, the lamps and the questions', async ({ page }) => {
  await putSave(page, saveAt('bo_2_1', { at: { boss_deal: DEAL, boss_lamps: '3', boss_fell: '1' } })); const p = new Player(page); await p.open('scene=play&render=cheap');
  await p.answer(); expect((await p.state()).quest).toBe('bo_2_2'); await wrong(p); const before = await p.save();
  await p.open('scene=play&render=cheap'); expect((await p.state()).quest).toBe('bo_2_2'); const now = await p.save();
  expect([now.at.boss_deal, now.at.boss_lamps, now.at.boss_hit]).toEqual([before.at.boss_deal, '2', before.at.boss_hit]); expect((await p.state()).kind).toBe('T3');
});

test('the sound is bitten in round 3 only, and comes back after every right answer, a rest, a fall and a reload', async ({ page }) => {
  const sound = (p: Player): Promise<string> => p.page.evaluate(() => window.game!.events.filter(e => e.startsWith('sound ')).at(-1) ?? 'sound never bitten');
  await putSave(page, saveAt('bo_b3', { at: { boss_deal: DEAL, boss_lamps: '3' } })); const p = new Player(page); await p.open('scene=play&render=cheap');
  expect(await sound(p)).toBe('sound never bitten'); await p.key('Enter'); expect((await p.state()).quest).toBe('bo_3_1'); expect(await sound(p)).toBe('sound bitten');
  await p.answer({ done: async () => { expect(await sound(p)).toBe('sound back'); } }); expect(await sound(p)).toBe('sound bitten');
  for (let k = 0; k < 3; k++) { await p.wait(90); await wrong(p); } await p.wait(140); expect((await p.state()).quest).toBe('bo_fall'); expect(await sound(p)).toBe('sound back');
  await p.key('KeyN'); expect((await p.state()).quest).toBe('free'); expect(await sound(p)).toBe('sound back');
});

test('after a fall in the round without sound, nothing has to be heard', async ({ page }) => {
  await putSave(page, saveAt('bo_3_1', { at: { boss_deal: DEAL, boss_lamps: '3' } })); const p = new Player(page); await p.open('scene=play&render=cheap');
  for (let k = 0; k < 3; k++) { await p.wait(90); await wrong(p); } await p.wait(140); expect((await p.state()).quest).toBe('bo_fall');
  const kinds = (await p.save()).at.boss_deal.split(';')[2].split(',').map(b => b.split(':')[1]); for (const k of kinds) expect(['T2', 'T7', 'T9', 'T10'], kinds.join(' ')).not.toContain(k);
  await p.wait(200); await p.until('bo_b4'); expect(p.errors).toEqual([]);
});

test('without sound the fight can be played without anything to hear', async ({ page }) => {
  await putSave(page, saveAt('bo_1_1', { at: { boss_deal: dealt('水:T10,买:T2,茶:T9'), boss_lamps: '3' } })); const p = new Player(page); await p.open('scene=play&render=cheap');
  await p.key('KeyM'); expect((await p.state()).targets).toEqual([]); await p.key('KeyG'); await p.until('bo_full', 60);
  const heard = p.kinds.filter(k => /T2$|T7$|T9$|T10$/.test(k)); expect(heard).toEqual([]); expect(p.errors).toEqual([]);
});

test('the mouth counts the doors still to do, opens when all are done, and stays open', async ({ page, context }) => {
  for (const [n, open] of [[0, false], [3, false], [6, false], [7, true]] as const) {
    const stages = Object.keys(TAUGHT), tab = await context.newPage(); await tab.addInitScript(() => localStorage.clear());
    await putSave(tab, { ...saveAt(null, { words: player(stages.slice(0, n)) }), at: { square: 'free', here: 'square', ...Object.fromEntries(stages.slice(0, n).map(s => [s, 'done'])) } });
    const p = new Player(tab); await p.open('scene=play&render=cheap'); const s = await p.state(), i = s.targets.findIndex(t => t.id === 'mouth');
    if (open) { expect((await p.save()).at.boss_open).toBe('1'); await p.walkTo(i); expect((await p.state()).quest).toBe('bo_intro'); await p.shot('mouth-inside'); }
    else {
      expect((await p.save()).at.boss_open, `${n} doors done`).toBeUndefined();
      expect(i, `the mouth is marked with ${n} doors done`).toBeGreaterThanOrEqual(0); if (n === 3) { await p.walkTo(i); await p.key('Enter'); await p.wait(60); expect(await tab.locator('#say').innerText()).toContain('4'); await p.shot('mouth-shut'); }
    }
    await tab.close();
  }
});

test('English shows no Vietnamese in the whole fight and the ending', async ({ page }) => {
  await putSave(page, saveAt('bo_intro', { lang: 'en' })); const p = new Player(page), found: string[] = []; await p.open('scene=play&render=cheap&lang=en');
  const look = async (): Promise<void> => { const t = await page.locator('body').innerText(); if (VI.test(t)) found.push(t); };
  for (let i = 0; i < 110 && (await p.state()).quest !== 'pc_intro'; i++) { await look(); if (/^bo_f\d/.test((await p.state()).quest)) await film(p, look); else await p.answer({ done: async () => { await p.wait(110); await look(); } }); }
  expect((await p.state()).quest).toBe('pc_intro'); expect(found).toEqual([]); expect(p.errors).toEqual([]);
  const r = (await p.save()).words[id('再见')] as { kinds: string[]; misses: number }; expect(r.kinds.sort()).toEqual(['T11', 'T13', 'T9']); expect(r.misses).toBe(0);
});
/** One scene of the film: waits for every sentence, brings the right puppet, and goes on. */
async function film(p: Player, look: () => Promise<void> = async () => {}): Promise<void> {
  const s = await p.state();
  for (let k = 0; k < 40; k++) { const n = await p.state(); if (n.targets.length) { await look(); await p.walkTo(n.targets.findIndex(t => t.right)); } await p.wait(20); }
  await p.key('KeyV'); await look(); await p.key('Enter'); expect((await p.state()).quest).not.toBe(s.quest);
}

test('a wrong puppet spoils nothing, and the film can be finished', async ({ page }) => {
  await putSave(page, winner('bo_f4')); const p = new Player(page); await p.open('scene=play&render=cheap');
  for (let i = 0; i < 30 && !(await p.state()).targets.length; i++) await p.wait(40);
  const before = JSON.stringify((await p.save()).words); await p.walkTo((await p.state()).targets.findIndex(t => !t.right)); await p.wait(60); await p.shot('wrong-puppet');
  expect((await p.state()).solved).toBe(false); expect((await p.state()).miss).toBe(0); await film(p); expect((await p.state()).quest).toBe('bo_f5'); expect(JSON.stringify((await p.save()).words)).toBe(before);
});

test('the greeting has no fixed order that gets through', async ({ page }) => {
  const seen = new Set<string>(); await putSave(page, winner('bo_try')); const p = new Player(page); await p.open('scene=play');
  for (const seed of [1, 2, 3, 4, 5, 6]) {
    await page.goto(page.url().split('?')[0] + `?manual=1&seed=${seed}&scene=play&render=cheap`); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
    await page.evaluate(() => { const k = Object.keys(localStorage).find(x => localStorage.getItem(x)!.includes('boss_deal'))!, s = JSON.parse(localStorage.getItem(k)!); s.at.boss = 'bo_try'; s.at.here = 'boss'; localStorage.setItem(k, JSON.stringify(s)); }); await page.reload(); await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
    let order = ''; for (let i = 0; i < 3; i++) { const s = await p.state(); order += s.targets.find(t => t.right)!.id[0]; await p.walkTo(s.targets.findIndex(t => t.right)); await p.wait(40); } expect((await p.state()).solved).toBe(true); seen.add(order);
  }
  expect(seen.size).toBeGreaterThan(2);
});

test('a second fight takes nothing away', async ({ page }) => {
  const words = { ...player(), [id('再见')]: record({ kinds: ['T9', 'T13'], streak: 3, last: 99999, due: 99999 }) };
  await putSave(page, winner('bo_end', { words, at: { boss_done: '1' } })); const p = new Player(page); await p.open('scene=play'); expect((await p.state()).quest).toBe('bo_lobby'); await p.wait(60); await p.shot('lobby');
  await p.key('KeyG'); expect((await p.state()).quest).toBe('bo_intro'); await p.until('bo_1_1'); const before = (await p.save()).words;
  for (let k = 0; k < 3; k++) { await p.wait(90); await wrong(p); } await p.wait(140); expect((await p.state()).quest).toBe('bo_fall');
  const now = (await p.save()).words as Record<string, { misses: number; escaped: boolean; streak: number }>; for (const [w, r] of Object.entries(before) as [string, { misses: number; escaped: boolean; streak: number }][]) { expect(now[w].misses).toBe(r.misses); expect(now[w].escaped).toBe(r.escaped); expect(now[w].streak).toBeGreaterThanOrEqual(r.streak); }
  expect((await p.save()).at.boss_done).toBe('1'); await p.key('KeyN'); expect((await p.state()).quest).toBe('free');
});

test('the goodbye leads straight on to the picnic, on the same save, or home for a rest', async ({ page }) => {
  await putSave(page, winner('bo_bye')); const p = new Player(page); await p.open('scene=play&render=cheap');
  await p.answer(); expect((await p.state()).quest).toBe('bo_end'); const known = Object.keys((await p.save()).words).length;
  await p.key('Enter'); expect((await p.state()).quest).toBe('pc_intro');
  const s = await p.save(); expect(s.at).toMatchObject({ here: 'picnic', picnic: 'pc_intro', boss_done: '1' }); expect(Object.keys(s.words).length).toBe(known);
  await p.key('KeyN'); expect((await p.state()).quest).toBe('free'); expect((await p.state()).targets.map(t => t.id)).toEqual(expect.arrayContaining(['mouth', 'story'])); expect(p.errors).toEqual([]);
});

for (const lang of ['vi', 'en']) test(`the cards fit a phone (${lang})`, async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 780 }); await putSave(page, winner('bo_teach', { lang, at: { boss_red: '买' } })); const p = new Player(page); await p.open(`scene=play&lang=${lang}`);
  await p.write(); await p.wait(150); await p.shot(`card-teach-${lang}`); expect(await clear(page)).toBe(true);
  await page.evaluate(() => { const k = Object.keys(localStorage).find(x => localStorage.getItem(x)!.includes('boss_deal'))!, s = JSON.parse(localStorage.getItem(k)!); s.at.boss = 'bo_bye'; localStorage.setItem(k, JSON.stringify(s)); });
  await p.open(`scene=play&lang=${lang}`); await p.answer(); expect((await p.state()).quest).toBe('bo_end'); await p.wait(60); await p.shot(`card-end-${lang}`); expect(await clear(page)).toBe(true);
});

test.describe('with taps only, on a phone', () => {
  test.use({ viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true });
  for (const [deal, steps] of [['水:T10,买:T2,茶:T9', 3], ['大:T1,好:T3,他:T4', 3], ['贵:T5,买:T14,包子:T6', 3], ['书店:T3,他:T4,买:T7', 3]] as const) test(`${deal} can be answered`, async ({ page }) => {
    await putSave(page, saveAt('bo_1_1', { at: { boss_deal: dealt(deal), boss_lamps: '3' } })); const p = new Player(page); await p.open('scene=play&render=cheap');
    for (let n = 0; n < steps; n++) {
      await p.wait(90); for (let i = 0; i < 110 && !(await p.state()).solved; i++) { const t = (await p.state()).targets.find(o => o.right)?.at; if (t) { expect(t.x > 5 && t.x < 385 && t.y > 60 && t.y < 620, JSON.stringify(t)).toBe(true); await page.touchscreen.tap(t.x, t.y); } await p.wait(45); }
      expect(await p.state()).toMatchObject({ solved: true, miss: 0 }); await page.locator('#btns .hot').tap(); await p.wait(5);
    }
  });
  test('the film: the meaning opens by a tap', async ({ page }) => {
    await putSave(page, winner('bo_f1')); const p = new Player(page); await p.open('scene=play&render=cheap'); await p.wait(400);
    expect(await page.locator('#say .py').count()).toBe(0); await page.getByRole('button', { name: 'Xem nghĩa' }).tap(); await p.wait(2); expect(await page.locator('#say .py').count()).toBe(2); expect((await p.save()).at.boss_film).toBe('1');
    await p.wait(900); expect((await p.state()).quest).toBe('bo_f1'); await page.locator('#btns .hot').tap(); await p.wait(2); expect((await p.state()).quest).toBe('bo_f2');
  });
});

test('help is bitten in round 5, and grows back after one slip', async ({ page }) => {
  await putSave(page, saveAt('bo_5_1', { at: { boss_deal: DEAL, boss_lamps: '3' } })); const p = new Player(page); await p.open('scene=play&render=cheap'); await p.wait(500);
  const draw = page.getByRole('button', { name: 'Vẽ giúp một nét' }); expect((await p.state()).pad).toBeTruthy(); expect(await draw.count()).toBe(0); await wrong(p); expect(await draw.count()).toBe(1); expect(await lamps(p)).toBe(2);
});

test('after the end the mouth is a tiny cinema, and the film can be seen again', async ({ page }) => {
  await putSave(page, { ...saveAt(null), at: { ...DONE, square: 'free', here: 'square', boss: 'bo_end', boss_open: '1', boss_done: '1', boss_deal: DEAL, boss_fell: '2' } }); const p = new Player(page); await p.open('scene=play');
  const i = (await p.state()).targets.findIndex(t => t.id === 'mouth'); expect(i).toBeGreaterThanOrEqual(0); await page.evaluate(n => { window.game!.press('Digit' + (n + 1)); window.game!.step(280); }, i); await p.shot('village-after');
  for (let k = 0; k < 20 && (await p.state()).quest === 'free'; k++) await p.wait(40); expect((await p.state()).quest).toBe('bo_lobby');
  await p.key('Enter'); await p.key('Enter'); for (let k = 0; k < 10; k++) await film(p); expect((await p.state()).quest).toBe('bo_roll'); await p.key('Enter'); expect((await p.state()).quest).toBe('bo_lobby'); expect(p.errors).toEqual([]);
});

// ---- How hard the big moments land ------------------------------------------------------------------------------------------------------
const feel = async (p: Player): Promise<Feeling> => (await p.state()).place as unknown as Feeling;
/** Steps one frame at a time until something is so; returns the number of frames. */
const frames = (page: Page, f: string, max = 900): Promise<number> => page.evaluate(([f, max]) => { const is = new Function('s', `return ${f}`) as (s: unknown) => boolean; for (let k = 0; k < Number(max); k++) { if (is(window.game!.state)) return k; window.game!.step(1, false); } return -1; }, [f, max] as const);
/** Sets off for the first right or wrong choice, and stops at the very frame it counts. */
async function pick(p: Player, right: boolean): Promise<void> {
  await p.wait(100); const i = (await p.state()).targets.findIndex(t => t.right === right), was = (await p.state()).miss; expect(i).toBeGreaterThanOrEqual(0);
  await p.page.evaluate(n => { window.game!.press('Digit' + (n + 1)); }, i); expect(await frames(p.page, right ? 's.solved' : `s.miss > ${was}`)).toBeGreaterThanOrEqual(0);
}
const EASY = dealt('大:T5,小:T5,买:T5');

test('only the last word of a round throws the head back', async ({ page }) => {
  await putSave(page, saveAt('bo_1_2', { at: { boss_deal: EASY, boss_lamps: '3' } })); const p = new Player(page); await p.open('scene=play&render=cheap');
  await pick(p, true); expect((await feel(p)).reel).toBe(0); await p.wait(40); await p.key('Enter');
  expect((await p.state()).quest).toBe('bo_1_3'); await pick(p, true); expect((await feel(p)).reel).toBeGreaterThan(0);
  await p.wait(90); expect((await feel(p)).reel).toBe(0); expect(p.errors).toEqual([]);
});
test('a slip sends the lamp up in smoke and shakes the picture, and both end', async ({ page }) => {
  await putSave(page, saveAt('bo_1_1', { at: { boss_deal: EASY, boss_lamps: '3' } })); const p = new Player(page); await p.open('scene=play&render=cheap');
  await pick(p, false); expect(await feel(p)).toMatchObject({ out: 2 }); expect(await lamps(p)).toBe(2);
  expect(await frames(page, 's.place.shake > 0', 60)).toBeGreaterThan(0); await p.wait(90); expect(await feel(p)).toMatchObject({ out: null, shake: 0, still: 0 });
});
test('at the end everything stands still for a moment, a key pressed then still counts, and leaving early leaves nothing behind', async ({ page }) => {
  await putSave(page, winner('bo_full')); const p = new Player(page); await p.open('scene=play&render=cheap');
  await p.wait(1); expect(await feel(p)).toMatchObject({ shrink: expect.any(Number) }); expect((await feel(p)).still).toBeGreaterThan(0);
  const at = (await feel(p)).shrink; await p.wait(3); expect((await feel(p)).shrink).toBe(at);
  await page.evaluate(() => window.game!.press('Enter')); await p.wait(2); expect((await p.state()).quest).toBe('bo_full');
  await p.wait(20); expect((await p.state()).quest).toBe('bo_guess'); expect(await feel(p)).toMatchObject({ shrink: null, still: 0 }); expect(p.errors).toEqual([]);
});
test('the big one goes down to a cat’s size and lands', async ({ page }) => {
  await putSave(page, winner('bo_full')); const p = new Player(page); await p.open('scene=play&render=cheap');
  await p.wait(60); expect((await feel(p)).shrink).toBeGreaterThan(.4); await p.wait(120); expect(await feel(p)).toMatchObject({ shrink: null, still: 0, shake: 0 }); expect((await p.state()).quest).toBe('bo_full');
});
test('nothing shakes for a player whose device asks for less movement, and the lamp still goes out', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' }); await putSave(page, saveAt('bo_b1', { at: { boss_deal: EASY, boss_lamps: '3' } })); const p = new Player(page); await p.open('scene=play&render=cheap');
  expect(await frames(page, 's.place.shake > 0', 120)).toBe(-1); await p.key('Enter'); expect((await p.state()).quest).toBe('bo_1_1');
  await pick(p, false); expect(await frames(page, 's.place.shake > 0', 60)).toBe(-1); expect(await lamps(p)).toBe(2);
});
