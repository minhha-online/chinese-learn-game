// P8.2 (docs/word-review-plan.md): three more things a character can do by the village gate. 开 opens a garden gate (关 shuts
// it), 大 makes a bridge stone long enough to span a ditch (小 shrinks it), and 上 raises a lantern on its stand (下 lowers
// it). Each is optional, can always be undone, and is gone when the page is closed. The player looks from the side and never
// stands on what moves. On for everyone since 2027-01-02 (?abilities=off hides it). Nothing is graded or saved.
import { say, sfx } from '../audio';
import { book } from '../content/content';
import type { Both } from '../game/types';
import { standAt } from '../play/move';
import { addButtons, onLook } from '../play/panel';
import { V, addSteps, me, paint, q, save, to, type Step, type Target } from '../play/play';
import { addOffer } from './offers';
import { G, M, bake, box, hanziGeo, mat, tube, C } from '../world/models';
import { burst, solids, village } from '../world/scene';
import { switchedOn } from './flag';
import { upright } from './places';

export type PuzzleId = 'gate' | 'bridge' | 'lift';
/** A character to try. level: where it moves the thing, 0 (closed, small, down) to 1. The one at 1 solves the puzzle. */
export interface Use { zh: string; id: string; key: string; level: number; does: Both }
export interface Puzzle { id: PuzzleId; x: number; z: number; name: Both; ask: Both; done: Both; uses: Use[]; draw: () => (level: number) => void }

const calm = (): boolean => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** A low fence round a few flowers, with two doors that swing. */
function gate(x: number, z: number): (level: number) => void {
  const still = G(village, x, 0, z);
  for (const s of [-1, 1]) { M(still, box(.24, 1.2, .24), C.dark, s * .85, .6, 0); M(still, box(1.1, .12, .1), C.wood, s * 1.5, .7, 0); M(still, box(.1, .7, .1), C.wood, s * 2, .35, 0); M(still, box(.1, .12, 1.5), C.wood, s * 2, .7, .75); }
  M(still, box(4.1, .12, .1), C.wood, 0, .7, 1.5);
  for (const [i, dx] of [-1.2, -.5, .2, .9].entries()) { M(still, tube(.03, .03, .35, 6), 0x3f7d3a, dx, .18, .8); M(still, box(.18, .18, .18), i % 2 ? C.verm : 0xf2b32c, dx, .42, .8); }
  bake(still);
  const doors = [-1, 1].map(s => {
    const hinge = G(village, x + s * .74, 0, z);
    M(hinge, box(.72, .8, .08), C.verm, -s * .36, .5, 0); M(hinge, hanziGeo('门'), C.cream, -s * .36, .55, .06, 0, 0, 0, .34);
    return hinge;
  });
  solids.push([x - 1.4, z, .7], [x + 1.4, z, .7], [x, z + .8, 1]);
  return level => { doors[0].rotation.y = level * 1.15; doors[1].rotation.y = -level * 1.15; };
}

/** Two banks with a ditch between them, and one stone that is too short. */
function bridge(x: number, z: number): (level: number) => void {
  const still = G(village, x, 0, z);
  M(still, box(3.6, .05, 1.2), 0x46b5e8, 0, .03, 0);
  for (const s of [-1, 1]) M(still, box(3.8, .3, .6), C.stone, 0, .15, s * .9);
  bake(still);
  const stone = G(village, x, .36, z);
  M(stone, box(.9, .16, 1), 0xb9b2a6, 0, 0, 0); M(stone, hanziGeo('桥'), C.dark, 0, .1, 0, -Math.PI / 2, 0, 0, .42);
  solids.push([x - 1.2, z, .8], [x, z, .8], [x + 1.2, z, .8]);
  // 1: it reaches from bank to bank.
  return level => { stone.scale.set(.5 + level * .5, 1, .6 + level * 1.2); };
}

/** A post with a little platform that carries a lantern. */
function lift(x: number, z: number): (level: number) => void {
  const still = G(village, x, 0, z);
  M(still, box(1.4, .18, 1.4), C.stone, 0, .09, 0); M(still, tube(.08, .08, 2.4, 8), C.dark, -.6, 1.2, 0); M(still, box(.7, .1, .1), C.dark, -.3, 2.4, 0);
  bake(still);
  const plate = G(village, x, .25, z);
  M(plate, box(1, .14, 1), C.wood, 0, 0, 0); M(plate, tube(.28, .28, .5, 10), mat(C.verm, { glow: .5 }), 0, .35, 0);
  for (const y of [.08, .62]) M(plate, tube(.18, .18, .07, 10), C.gold, 0, y, 0);
  M(plate, hanziGeo('灯'), C.gold, 0, .36, .3, 0, 0, 0, .3);
  solids.push([x, z, .9]);
  return level => { plate.position.y = .25 + level * 1.5; };
}

const use = (zh: string, id: string, key: string, level: number, vi: string, en: string): Use => ({ zh, id, key, level, does: V(vi, en) });
export const PUZZLES: Puzzle[] = [
  { id: 'gate', x: 4.8, z: 16.5, name: V('cổng vườn', 'the garden gate'), draw: () => gate(4.8, 16.5),
    ask: V('Cổng vườn hoa đang đóng. Chọn một chữ để thử.', 'The flower garden gate is shut. Pick a character to try.'),
    done: V('Cổng đang mở. Thử chữ khác, làm lại, hoặc quay về.', 'The gate is open. Try the other character, start again, or go back.'),
    uses: [use('开', 'hsk1_0097', 'G', 1, '开! Hai cánh cổng mở ra, hoa hiện ra.', '开! Both doors swing open, and there are the flowers.'), use('关', 'hsk3_0151', 'H', 0, '关! Cổng đóng lại.', '关! The gate shuts.')] },
  { id: 'bridge', x: 5.4, z: 20, name: V('phiến đá cầu', 'the bridge stone'), draw: () => bridge(5.4, 20),
    ask: V('Phiến đá quá ngắn, không bắc qua được con rãnh. Chọn một chữ để thử.', 'The stone is too short to cross the ditch. Pick a character to try.'),
    done: V('Đá đã bắc qua rãnh. Thử chữ khác, làm lại, hoặc quay về.', 'The stone spans the ditch. Try the other character, start again, or go back.'),
    uses: [use('大', 'hsk1_0024', 'G', 1, '大! Phiến đá lớn lên, bắc qua hai bờ.', '大! The stone grows and reaches both banks.'), use('小', 'hsk1_0232', 'H', 0, '小! Phiến đá bé tí, chim sẻ đi còn chật.', '小! A tiny stone, hardly room for a sparrow.')] },
  { id: 'lift', x: -5.4, z: 20, name: V('giá đèn', 'the lantern stand'), draw: () => lift(-5.4, 20),
    ask: V('Đèn lồng nằm thấp quá, không soi được đường. Chọn một chữ để thử.', 'The lantern sits too low to light the road. Pick a character to try.'),
    done: V('Đèn đã lên cao. Thử chữ khác, làm lại, hoặc quay về.', 'The lantern is up. Try the other character, start again, or go back.'),
    uses: [use('上', 'hsk1_0174', 'G', 1, '上! Đèn lồng đi lên, soi khắp đường.', '上! Up goes the lantern, and it lights the road.'), use('下', 'hsk1_0225', 'H', 0, '下! Đèn lồng hạ xuống.', '下! The lantern comes down.')] },
];

/** The visit's own memory: which character each thing last heard, and how far it has moved. */
const now: Record<PuzzleId, { tried: Use | null; level: number }> = { gate: { tried: null, level: 0 }, bridge: { tried: null, level: 0 }, lift: { tried: null, level: 0 } };
let from = { x: 0, z: 13.4, r: Math.PI };
const atRest = (): boolean => save.at.square === 'free';
const met = (zh: string): boolean => !!save.words[book.find(zh)?.id ?? ''];
/** What is on offer: only characters already met, and nothing unless the one that solves it is among them. */
const known = (p: Puzzle): Use[] => p.uses.filter(u => met(u.zh));
const offered = (p: Puzzle): boolean => known(p).some(u => u.level === 1);
/** Where the player stands: on the near side of the thing, never on what moves. */
const bank = (p: Puzzle): { x: number; z: number } => ({ x: p.x, z: p.z - 1.6 });

function enter(p: Puzzle): void {
  if (!atRest()) return;
  from = { x: me.x, z: me.z, r: me.r };
  standAt(bank(p).x, bank(p).z - .3, 0);
  to(`walk_${p.id}`);
}
function leave(): void { standAt(from.x, from.z, from.r); to('free'); }
function tryOn(p: Puzzle, u: Use): void {
  const s = now[p.id];
  s.tried = u;
  if (calm()) s.level = u.level; else burst(p.x, 1.2, p.z, 24, u.level ? [0xf2b32c, 0xffffff, 0x7fe0ff] : [0xbbbbbb, 0xfff1cf]);
  if (u.level) sfx.good(); else sfx.bite();
  say(u.zh); q.msg = u.does; paint();
}
function reset(p: Puzzle): void { now[p.id] = { tried: null, level: 0 }; q.msg = V('Mọi thứ trở lại như cũ.', 'It is as it was.'); paint(); }

const step = (p: Puzzle): Step => ({
  who: 'wukong',
  say: () => now[p.id].tried?.level === 1 ? p.done : p.ask,
  focus: () => ({ x: p.x, y: .8, z: p.z, d: upright() ? 10.5 : 8, yaw: 0, pitch: .6, up: upright() ? .14 : .06 }),
  buttons: () => [
    ...known(p).map(u => ({ text: V(u.zh, u.zh), key: u.key, press: () => tryOn(p, u) })),
    { text: V('Làm lại', 'Reset'), key: 'R', press: () => reset(p) },
    { text: V('Quay về', 'Go back'), key: 'B', press: leave },
  ],
});

if (switchedOn('abilities')) {
  const moves = PUZZLES.map(p => ({ p, move: p.draw() }));
  for (const p of PUZZLES) addSteps({ [`walk_${p.id}`]: step(p) }, `walk_${p.id}`);
  addOffer({
    looks: (): Target[] => atRest() ? PUZZLES.filter(offered).map(p => ({ id: p.id, ...bank(p), reach: 1.2, y: 2, plain: true, quiet: true, button: V(`Xem ${p.name.vi}`, `Look at ${p.name.en}`), act: () => enter(p) })) : [],
  });
  addButtons(() => q.id === 'free' && atRest() ? PUZZLES.filter(offered).map(p => ({ text: V(p.name.vi[0].toUpperCase() + p.name.vi.slice(1), p.name.en[0].toUpperCase() + p.name.en.slice(1)), press: () => enter(p), walk: true })) : []);
  onLook(() => {
    for (const { p, move } of moves) {
      const s = now[p.id], goal = s.tried?.level ?? 0;
      s.level = calm() ? goal : s.level + Math.max(-.025, Math.min(.025, goal - s.level));
      move(s.level);
    }
  });
}
