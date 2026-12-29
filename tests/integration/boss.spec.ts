// The Boss, The Word-Eater, played from start to end in the single-file build.
import { expect, test, type Page } from '@playwright/test';
import { readdirSync, readFileSync } from 'node:fs';
import { Player } from './player';
import { putSave, record } from './saves';

test.setTimeout(300_000);
const TAUGHT = JSON.parse(readFileSync('data/stages/boss_words.json', 'utf8')).stages as Record<string, string[]>;
const ID = new Map<string, string>(); for (const f of readdirSync('assets/data/chinese').filter(f => f.startsWith('words_hsk1_')).sort()) for (const w of JSON.parse(readFileSync(`assets/data/chinese/${f}`, 'utf8')) as { id: string; hanzi: string }[]) if (!ID.has(w.hanzi)) ID.set(w.hanzi, w.id);
const id = (w: string): string => ID.get(w)!;
const DONE = Object.fromEntries(Object.keys(TAUGHT).map(s => [s, 'done']));
/** A player who has finished some stages, all right at the first try. change: what differs for a word. */
const player = (stages = Object.keys(TAUGHT), change: Record<string, object> = {}): Record<string, object> => Object.fromEntries(stages.flatMap((s, i) => TAUGHT[s].map(w => [id(w), record({ kinds: ['T5', 'T9', 'T8'], streak: 2, last: 99990 - stages.length + i, due: 99999, ...change[w] })])));
const saveAt = (step: string | null, o: { words?: Record<string, object>; at?: Record<string, string>; lang?: string } = {}): object => ({ v: 1, lang: o.lang ?? 'vi', day: 99999, gates: [], words: o.words ?? player(), at: { ...DONE, square: 'free', here: step ? 'boss' : 'square', ...step ? { boss: step } : {}, ...o.at } });
/** A deal with the kinds wanted, one round of three words for each row. */
const dealt = (...rounds: string[]): string => [...rounds, ...Array(6).fill('大:T5,茶:T12,买:T9')].slice(0, 6).join(';');

test('all kinds of the fight, seen', async ({ page }) => {
  const phone = process.env.PHONE === '1', name = phone ? 'phone' : 'desktop';
  await page.setViewportSize(phone ? { width: 390, height: 780 } : { width: 1280, height: 720 });
  const only = process.env.STEP ?? 'bo_1_1', deal = dealt('水:T10,买:T2,茶:T9', '大:T1,好:T3,他:T4', '贵:T5,买:T14,包子:T6', '茶:T12,五:T9,卖:T6', '水:T8,茶:T13,妈妈:T12', '买:T7,书店:T3,小:T4');
  await putSave(page, saveAt(only, { at: { boss_deal: deal, boss_lamps: '3' } }));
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

const lamps = async (p: Player): Promise<number> => Number((await p.save()).at.boss_lamps);
/** Walks to a wrong choice, or draws a wrong stroke until the sheet calls it a miss. */
async function wrong(p: Player): Promise<void> {
  const s = await p.state();
  if (s.pad) { const n = s.miss; for (let k = 0; k < 12 && (await p.state()).miss === n && (await p.state()).pad; k++) await p.draw([[900, 100], [860, 60]]); return; }
  if (!s.targets.some(t => !t.right)) { await p.answer(); return wrong(p); } // every wrong one has gone: the slip comes in the next test
  await p.walkTo(s.targets.findIndex(t => !t.right));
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
