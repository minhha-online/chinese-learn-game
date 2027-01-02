// P8.1 (docs/word-review-plan.md): a dry channel by the village gate with a boat stuck in it. The player tries a character
// they know and sees what it does: 水 floats the boat. On for everyone since 2027-01-02 (?channel=off hides it). Nothing is graded or saved,
// every effect can be undone, and what happened is gone when the page is closed.
import { say, sfx } from '../audio';
import { book } from '../content/content';
import type { Both } from '../game/types';
import { standAt } from '../play/move';
import { addButtons, onLook } from '../play/panel';
import { V, addSteps, g, me, paint, q, save, to, type Step, type Target } from '../play/play';
import { addOffer } from './offers';
import { G, M, bake, box, cone, hanziGeo, mat, tube, C } from '../world/models';
import { burst, solids, village } from '../world/scene';
import { switchedOn } from './flag';
import { upright } from './places';

export type Tried = '水' | '火' | '茶';
const AT = { x: -4.8, z: 16.5 };
/** Where the player stands to look, and the place a tap walks to. */
const BANK = { x: AT.x, z: 14.9, reach: 1.2, y: 2 };
/** The characters on offer. 水 and 茶 are known to everyone at rest; 火 only once it was met. */
const WORDS: Record<Tried, string> = { 水: 'hsk1_0193', 火: 'hsk4_0309', 茶: 'hsk1_0017' };
const KEYS: Record<Tried, string> = { 水: 'G', 火: 'H', 茶: 'V' };

const EFFECT: Record<Tried, Both> = {
  水: V('水! Nước đầy mương, chiếc thuyền nổi lên và trôi đi.', '水! The channel fills, and the boat lifts off and floats.'),
  火: V('火! Lửa chỉ làm mương khô thêm. Thuyền bốc chút khói rồi thôi.', '火! Fire only dries the channel more. The boat smokes a little, and that is all.'),
  茶: V('茶! Một chén trà thơm, nhưng chỉ đủ ướt đáy mương.', '茶! A lovely cup of tea, but only enough to wet the bottom.'),
};

/** The visit's own memory. */
const now = { tried: null as Tried | null, level: 0, from: { x: 0, z: 13.4, r: Math.PI } };
const LEVEL: Record<Tried, number> = { 水: 1, 火: 0, 茶: .25 };
const calm = (): boolean => matchMedia('(prefers-reduced-motion: reduce)').matches;
const atRest = (): boolean => save.at.square === 'free';
const known = (): Tried[] => (Object.keys(WORDS) as Tried[]).filter(w => w !== '火' || !!save.words[book.find('火')?.id ?? '']);

function enter(): void {
  if (!atRest()) return;
  now.from = { x: me.x, z: me.z, r: me.r };
  standAt(BANK.x, BANK.z - .3, 0);
  to('walk_boat');
}
function leave(): void { standAt(now.from.x, now.from.z, now.from.r); to('free'); }
function use(word: Tried): void {
  now.tried = word;
  if (calm()) now.level = LEVEL[word];
  else burst(AT.x, 1, AT.z, 26, word === '水' ? [0x7fe0ff, 0xffffff, 0x46b5e8] : word === '火' ? [0x666666, 0xff8a3a, 0xbbbbbb] : [0xfff1cf, 0xf2b32c]);
  if (word === '水') sfx.good(); else sfx.bite();
  say(word); q.msg = EFFECT[word]; paint();
}
function reset(): void { now.tried = null; now.level = 0; q.msg = V('Mương lại khô như cũ.', 'The channel is dry again.'); paint(); }

const STEPS: Record<string, Step> = {
  walk_boat: {
    who: 'wukong',
    say: () => now.tried === '水' ? V('Thuyền đã nổi. Thử lại từ đầu, hoặc quay về.', 'The boat is afloat. Start again, or go back.') : V('Chiếc thuyền mắc cạn trong con mương khô. Chọn một chữ để thử.', 'The boat is stuck in a dry channel. Pick a character to try.'),
    focus: () => ({ x: AT.x, y: .4, z: AT.z, d: upright() ? 10 : 7.5, yaw: 0, pitch: .72, up: upright() ? .14 : .06 }),
    buttons: () => [
      ...known().map(w => ({ text: V(w, w), key: KEYS[w], press: () => use(w) })),
      { text: V('Làm lại', 'Reset'), key: 'R', press: reset },
      { text: V('Quay về', 'Go back'), key: 'B', press: leave },
    ],
  },
};

if (switchedOn('channel')) {
  addSteps(STEPS, 'walk_boat');
  // The channel, the boat and the water, beside the road inside the gate.
  const bed = G(village, AT.x, 0, AT.z);
  M(bed, box(4.6, .06, 1.5), 0x6b4a2c, 0, .02, 0);
  for (const s of [-1, 1]) { M(bed, box(5, .28, .26), C.stone, 0, .14, s * .86); M(bed, box(.26, .28, 1.5), C.stone, s * 2.38, .14, 0); }
  bake(bed);
  const water = M(G(village, AT.x, 0, AT.z), box(4.5, .04, 1.44), mat(0x46b5e8, { glow: .35 }), 0, .06, 0);
  const tea = M(G(village, AT.x, 0, AT.z), box(4.5, .04, 1.44), mat(0xb9772f, { glow: .25 }), 0, .06, 0);
  const boat = G(village, AT.x - .6, .2, AT.z);
  M(boat, box(1.3, .3, .7), C.wood, 0, 0, 0); for (const s of [-1, 1]) M(boat, cone(.35, .5, 4), C.wood, s * .88, 0, 0, 0, 0, -s * Math.PI / 2, [.45, 1, 1]);
  M(boat, tube(.04, .04, 1.1, 8), C.dark, 0, .65, 0); M(boat, box(.7, .6, .04), C.cream, 0, .85, 0); M(boat, hanziGeo('船'), C.verm, 0, .85, .05, 0, 0, 0, .45);
  bake(boat);
  for (const x of [-1.5, 0, 1.5]) solids.push([AT.x + x, AT.z, .8]);
  addOffer({
    looks: (): Target[] => atRest() ? [{ id: 'channel', x: BANK.x, z: BANK.z, reach: BANK.reach, y: BANK.y, plain: true, quiet: true, button: V('Xem con mương', 'Look at the channel'), act: enter }] : [],
    line: () => now.tried === '水' ? null : V('Gần cổng làng có con mương khô và một chiếc thuyền mắc cạn.', 'By the village gate there is a dry channel, and a boat stuck in it.'),
  });
  addButtons(() => q.id === 'free' && atRest() ? [{ text: V('Con mương', 'The channel'), press: enter, walk: true }] : []);
  onLook(() => {
    const goal = now.tried ? LEVEL[now.tried] : 0;
    now.level = calm() ? goal : now.level + Math.max(-.02, Math.min(.02, goal - now.level));
    const afloat = now.tried === '水', still = calm();
    water.visible = now.tried !== '茶' && now.level > .02; tea.visible = now.tried === '茶' && now.level > .02;
    water.position.y = .06 + now.level * .16; tea.position.y = .06 + now.level * .16;
    boat.position.y = .2 + now.level * .22 + (afloat && !still ? Math.sin(g.t * 2.2) * .03 : 0);
    boat.position.x = AT.x - .6 + (afloat && now.level > .9 ? (still ? 1 : .5 + Math.sin(g.t * .5) * .5) : 0);
    // Stuck, it leans on the bed; afloat, it stands upright.
    boat.rotation.z = .2 * Math.max(0, 1 - now.level * 1.4);
  });
}
