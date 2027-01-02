// P10.1 (docs/word-review-plan.md): the player minds the bun stall. A buyer says how many they want, the player puts that many
// in the basket and hands it over; a wrong count can be put right. Optional, no clock, no coins, nothing graded or saved, and
// what was sold is gone when the page is closed. On for everyone since 2027-01-02 (?order=off hides it).
import { say, sfx } from '../audio';
import type { Both } from '../game/types';
import { standAt } from '../play/move';
import { addButtons, onLook } from '../play/panel';
import { V, addSteps, g, me, paint, q, save, to, type Step, type Target } from '../play/play';
import { addOffer } from './offers';
import { G, M, animate, bake, ball, box, kin, tube, C } from '../world/models';
import { burst, solids, village } from '../world/scene';
import { switchedOn } from './flag';
import { upright } from './places';

export interface Order { buyer: 'grandpa' | 'mei' | 'ba'; name: Both; zh: string; want: number; thanks: Both }
export const ORDERS: readonly Order[] = [
  { buyer: 'grandpa', name: V('Ông lão', 'An old man'), zh: '我要两个包子。', want: 2, thanks: V('Đúng hai cái. Ông cảm ơn!', 'Two, just right. Thank you!') },
  { buyer: 'mei', name: V('Bé gái', 'A little girl'), zh: '我要一个包子。', want: 1, thanks: V('Một cái cho em. Cảm ơn!', 'One for me. Thank you!') },
  { buyer: 'ba', name: V('Bác thợ', 'A workman'), zh: '我要三个包子。', want: 3, thanks: V('Ba cái, đủ bữa trưa. Cảm ơn!', 'Three, that is lunch. Thank you!') },
];
const MOST = 5;
const AT = { x: -3.6, z: 6.6 };

/** The visit's own memory: whose turn it is, what is in the basket and whether it was handed over. */
const now = { turn: 0, basket: 0, served: false, sold: 0, from: { x: 0, z: 13.4, r: Math.PI } };
const order = (): Order => ORDERS[now.turn % ORDERS.length];
const atRest = (): boolean => save.at.square === 'free';

function enter(): void {
  if (!atRest()) return;
  now.from = { x: me.x, z: me.z, r: me.r };
  now.basket = 0; now.served = false;
  standAt(AT.x, AT.z - 1.7, 0);
  to('walk_order');
  say(order().zh);
}
function leave(): void { standAt(now.from.x, now.from.z, now.from.r); to('free'); }
function put(n: number): void {
  if (now.served) return;
  const next = now.basket + n;
  if (next < 0 || next > MOST) { q.msg = next < 0 ? V('Giỏ đang trống.', 'The basket is empty.') : V('Giỏ đầy rồi.', 'The basket is full.'); sfx.bite(); paint(); return; }
  now.basket = next; q.msg = null; if (n > 0) sfx.good(); paint();
}
function hand(): void {
  if (now.served) return;
  const { want, thanks } = order();
  if (now.basket !== want) {
    q.msg = now.basket === 0 ? V('Giỏ còn trống. Nghe lại xem khách cần mấy cái.', 'The basket is empty. Listen again for how many.') : now.basket < want ? V('Khách cần nhiều hơn. Thêm vào nhé.', 'They asked for more. Add some.') : V('Nhiều quá. Bớt đi nhé.', 'That is too many. Take some out.');
    sfx.bite(); say(order().zh); paint(); return;
  }
  now.served = true; now.sold++; sfx.good(); say('谢谢'); burst(AT.x, 1.4, AT.z, 24, [0xf2b32c, 0xffffff, 0xff8a3a]); q.msg = thanks; paint();
}
function next(): void { now.turn++; now.basket = 0; now.served = false; q.msg = null; paint(); say(order().zh); }

const STEPS: Record<string, Step> = {
  walk_order: {
    who: 'wukong',
    name: () => order().name,
    // The order in Chinese, drawn large; the help line says what to do.
    film: () => ({ zh: [order().zh], open: false }),
    say: () => V(`Bạn bán (卖), khách mua (买). Bánh trong giỏ: ${now.basket}.`, `You sell (卖), they buy (买). Buns in the basket: ${now.basket}.`),
    // From the side, so that the buyer, the basket and the player are all seen.
    apart: true,
    focus: () => ({ x: AT.x, y: 1, z: AT.z, d: upright() ? 9 : 6, yaw: 1.5, pitch: .6, up: upright() ? .14 : .08 }),
    buttons: () => [
      ...now.served ? [{ text: V('Khách tiếp theo', 'Next buyer'), key: 'G', press: next }] : [
        { text: V('Thêm 包子', 'Add a 包子'), key: 'G', press: () => put(1) },
        { text: V('Bớt ra', 'Take one out'), key: 'R', press: () => put(-1) },
        { text: V('Đưa cho khách', 'Hand it over'), key: 'V', press: hand },
      ],
      { text: V('Nghe lại', 'Hear again'), key: 'H', press: () => say(order().zh) },
      { text: V('Nghỉ bán', 'Stop selling'), key: 'B', press: leave },
    ],
  },
};

if (switchedOn('order')) {
  addSteps(STEPS, 'walk_order');
  // A small counter with a basket beside the road, and the buyers who come to it one at a time.
  const counter = G(village, AT.x, 0, AT.z);
  M(counter, box(1.7, .12, .8), C.wood, 0, .72, 0); for (const x of [-.7, .7]) for (const z of [-.28, .28]) M(counter, box(.12, .7, .12), C.dark, x, .35, z);
  M(counter, tube(.52, .42, .2, 14), 0xc9a868, 0, .88, 0);
  bake(counter);
  solids.push([AT.x, AT.z, .8]);
  const buns = Array.from({ length: MOST }, (_, i) => M(G(village, AT.x, 0, AT.z), ball(.17, 14), C.cream, [-.22, .22, 0, -.22, .22][i], i < 2 ? 1.02 : i < 3 ? 1.24 : 1.02, [-.14, -.14, 0, .18, .18][i], 0, 0, 0, [1, .8, 1]));
  const buyers = new Map(ORDERS.map(o => {
    const who = kin(o.buyer);
    who.position.set(AT.x, 0, AT.z + 1.1); who.rotation.y = Math.PI; village.add(who);
    return [o.buyer, who] as const;
  }));
  addOffer({
    looks: (): Target[] => atRest() ? [{ id: 'order', x: AT.x, z: AT.z - 1.1, reach: 1, y: 2.4, plain: true, quiet: true, button: V('Bán bánh bao', 'Sell buns'), act: enter }] : [],
  });
  addButtons(() => q.id === 'free' && atRest() ? [{ text: V('Bán bánh bao', 'Sell buns'), press: enter, walk: true }] : []);
  onLook(() => {
    const at = q.id === 'walk_order';
    buns.forEach((b, i) => { b.visible = at && i < now.basket && !now.served; });
    for (const [name, who] of buyers) { who.visible = name === order().buyer; if (who.visible) animate(who, g.t, 0, now.served ? { cheer: 1 } : {}); }
  });
}
