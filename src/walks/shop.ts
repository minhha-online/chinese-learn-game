// P5.2 (docs/word-review-plan.md): a tea shop in the village house beside the tea stall, on for everyone since 2027-01-02 (?shop=off hides it). At village rest
// the player goes in, looks at things, takes a cup of 茶 or 水 and carries it out to the table. Nothing is graded and nothing
// is written to the save: what is carried or done is gone when the page is closed.
import * as THREE from 'three';
import { canHear, say, sfx } from '../audio';
import type { Both } from '../game/types';
import { standAt, view } from '../play/move';
import { addButtons, onLook } from '../play/panel';
import { V, addSteps, g, me, paint, q, save, to, type Step, type Target } from '../play/play';
import { addOffer } from './offers';
import { G, M, bake, ball, box, cup, hanziGeo, lanternOn, mat, ring, teaTable, tube, C } from '../world/models';
import { addPlace, burst, cast, showPlace, village, world } from '../world/scene';
import { switchedOn } from './flag';
import { looked, lookAt, things, type VillageObject } from './look';
import { PLACES, upright } from './places';
import inside from './shop.json';

type Drink = '茶' | '水';
const PINYIN: Record<Drink, string> = { 茶: 'chá', 水: 'shuǐ' };
const OBJECTS: readonly VillageObject[] = inside;
/** The things a cup can be filled from. */
const FROM: Record<string, Drink> = { 'shop-tea': '茶', 'shop-water': '水' };
/** In front of the door of the house beside the stall, where one stands after coming out, and the table a cup is set on. */
const DOOR = { x: 9.2, z: 8.65, reach: 1.1, y: 3.2 }, STEP_OUT = { x: 8.5, z: 8.4, r: -1.8 }, TABLE = { x: PLACES.tea.x, z: PLACES.tea.z, reach: PLACES.tea.reach, y: PLACES.tea.y };
const OUTSIDE = { x: 8.6, y: 1.2, z: 7.4, d: 11, yaw: -1.4, pitch: .58 };
const WAY_OUT = { x: 0, z: 3, reach: .8, y: 2.2 };
const ROOM = { bounds: { x: 0, z: .4, r: 3.4 }, solids: [[-1.6, -2.4, .7], [0, -2.4, .7], [1.6, -2.4, .7], [-2.2, .1, .6], [2.2, .1, .45]] };

/** The visit's own memory. */
const now = {
  /** What the seller asks for, and what is in the cup. */
  asked: '茶' as Drink, cup: null as Drink | null,
  /** An errand is asked once a visit; after it the shop is still open to look around. */
  done: false, errand: false,
  /** The camera outside, as it was at the door. */
  from: { yaw: 0, pitch: 0, zoom: 1 },
};

const atRest = (): boolean => save.at.square === 'free';
const askedText = (): Both => V(`Bà bán trà nhờ: rót một chén ${now.asked}, đem ra bàn ngoài sân.`, `The tea seller asks: pour a cup of ${now.asked} and take it to the table outside.`);
/** With the sound off the word is there to read. */
const ask = (): Both => { const a = askedText(); return canHear(now.asked) ? V('Bà bán trà nhờ một việc: nghe xem rót gì, rồi đem chén ra bàn ngoài sân.', 'The tea seller asks a favour: listen for what to pour, then take the cup to the table outside.') : V(`${a.vi} (${PINYIN[now.asked]})`, `${a.en} (${PINYIN[now.asked]})`); };
const hear = (): void => { say(now.asked); };

let room: THREE.Group | null = null;
/** The inside, like a doll's house: no roof and no front wall. Built at the first visit. */
function build(): THREE.Group {
  const root = new THREE.Group(), wall = 0xf3dcb0;
  M(root, box(40, .1, 40), 0x3a2a22, 0, -.12, 0);
  M(root, box(7.6, .12, 7), 0xc98f58, 0, -.05, .2);
  M(root, box(7.6, 2.6, .18), wall, 0, 1.3, -3.2);
  for (const s of [-1, 1]) { M(root, box(.18, 1.4, 6.6), 0xf0cfa0, s * 3.75, .7, 0); M(root, tube(.13, .13, 2.8, 10), C.verm, s * 3.75, 1.4, -3.1); lanternOn(root, s * 2.6, 2.5, -2.9); }
  // The counter, with the pot, two cups and the water jar on it.
  M(root, box(4.4, .9, .8), C.wood, 0, .45, -2.35); M(root, box(4.6, .1, .95), C.dark, 0, .95, -2.35);
  M(root, ball(.34, 16), C.jade, -1.6, 1.28, -2.3, 0, 0, 0, [1, .85, 1]); M(root, tube(.04, .08, .4, 8), C.jade, -1.22, 1.33, -2.3, 0, 0, -.9); M(root, ring(.19, .035, 16), C.jade, -1.97, 1.28, -2.3); M(root, ball(.07, 8), C.gold, -1.6, 1.6, -2.3);
  for (const x of [-.25, .25]) { M(root, tube(.19, .13, .3, 16), 0xf4f0ff, x, 1.16, -2.25); M(root, ring(.19, .025, 16), C.blue, x, 1.31, -2.25, Math.PI / 2); }
  M(root, tube(.36, .28, .7, 18), 0x4f8fb8, 1.6, 1.35, -2.35); M(root, ring(.37, .04, 20), C.dark, 1.6, 1.7, -2.35, Math.PI / 2); M(root, new THREE.CircleGeometry(.33, 20), mat(0x46b5e8, { glow: .35 }), 1.6, 1.66, -2.35, -Math.PI / 2);
  // Shelves, and the sign of the house.
  M(root, box(5, .08, .3), C.dark, 0, 1.75, -3); for (let i = 0; i < 9; i++) M(root, tube(.13, .16, .3, 10), [C.verm, C.jade, C.cream][i % 3], -2.2 + i * .55, 1.94, -3);
  M(root, box(.95, .95, .08), C.cream, 0, 2.6, -3.08); M(root, hanziGeo('茶'), C.verm, 0, 2.6, -2.98, 0, 0, 0, .75);
  const table = teaTable(); table.position.set(-2.2, 0, .1); table.scale.setScalar(.7); root.add(table);
  M(root, box(.75, .1, .75), C.wood, 2.2, .55, .1); M(root, box(.75, .8, .1), C.wood, 2.2, 1, -.25); for (const x of [-.3, .3]) for (const z of [-.2, .4]) M(root, tube(.05, .05, .55, 8), C.dark, 2.2 + x, .27, z);
  // The way out.
  M(root, box(1.7, .04, .7), C.verm, 0, .03, 3.05);
  bake(root);
  addPlace(root);
  return root;
}

/** The house already stands there: it only gets the shop's sign over its door. */
function sign(): void {
  const s = G(village, 10.72, 0, 9.03);
  s.rotation.y = -1.8;
  M(s, box(.85, .68, .08), C.cream, 0, 2.66, 0); M(s, hanziGeo('茶'), C.verm, 0, 2.66, .09, 0, 0, 0, .55);
  bake(s);
}

/** The cup in the player's hands, over Wukong's head. */
const carried = cup(); carried.scale.setScalar(.55); carried.visible = false;
const drink = M(carried, new THREE.CircleGeometry(.34, 20), mat(0xc9862a, { glow: .35 }), 0, 1.06, 0, -Math.PI / 2);

function enter(): void {
  if (!atRest()) return;
  now.from = { yaw: view.yaw, pitch: view.pitch, zoom: view.zoom };
  now.errand = !now.done;
  to('walk_shop');
}
/** Goes out through the door: to stand in front of it, looking as before. */
function leave(next: 'walk_shop_out' | 'free'): void {
  showPlace(null);
  standAt(STEP_OUT.x, STEP_OUT.z, STEP_OUT.r);
  Object.assign(view, now.from);
  to(next);
}
const goOut = (): void => leave(now.errand ? 'walk_shop_out' : 'free');
/** Ends the errand. */
function stop(): void { now.errand = false; now.cup = null; if (q.id === 'walk_shop') paint(); else to('free'); }

function pour(what: Drink): void {
  now.cup = what; q.note = null; sfx.good(); burst(me.x, 2, me.z, 18, what === '水' ? [0x7fe0ff, 0xffffff] : [0xfff1cf, 0xf2b32c]);
  q.msg = V('Chén đầy rồi. Giờ đem ra bàn ngoài sân.', 'The cup is full. Now take it to the table outside.'); paint();
}
function serve(): void {
  if (now.cup !== now.asked) {
    q.msg = now.cup === '水' ? V('Bà nhấp thử: “Đây là 水. Ta nhờ thứ khác cơ.” Nghe lại rồi vào rót nhé.', 'She takes a sip: “This is 水. I asked for something else.” Listen again, and go back in to pour.') : V('Bà nhấp thử: “Đây là 茶. Ta nhờ thứ khác cơ.” Nghe lại rồi vào rót nhé.', 'She takes a sip: “This is 茶. I asked for something else.” Listen again, and go back in to pour.');
    sfx.bite(); hear(); paint();
    return;
  }
  sfx.good(); burst(TABLE.x, 1.4, TABLE.z, 30, [0xffffff, 0xfff1cf, 0xf2b32c]);
  now.done = true; now.errand = false; now.cup = null; now.asked = now.asked === '茶' ? '水' : '茶';
  to('walk_shop_done');
}

const STEPS: Record<string, Step> = {
  walk_shop: {
    // The friends wait along the walls: the room is small.
    who: 'villager', name: () => V('Bà bán trà', 'Tea seller'), max: 8, apart: true,
    enter: () => {
      room ??= build();
      showPlace({ root: room, ...ROOM });
      cast.villager.visible = true; cast.villager.position.set(2.7, 0, -1.6);
      standAt(0, 1.5, Math.PI);
      if (now.errand && !now.cup) hear();
    },
    say: () => now.errand ? now.cup ? V('Chén đã đầy. Ra cửa, đem tới bàn trà ngoài sân.', 'The cup is full. Go out of the door to the tea table outside.') : ask() : V('Trong quán trà. Tới gần món nào để xem tên của nó.', 'Inside the tea shop. Walk up to a thing to see its name.'),
    go: () => [{ ...WAY_OUT, id: 'out', button: V('Ra ngoài', 'Go outside'), act: goOut }, ...things(OBJECTS)],
    // The whole room is in sight, from the side that is open.
    watch: () => ({ x: 0, y: .6, z: -.4, d: upright() ? 13.5 : 10, yaw: 0, pitch: .72, up: upright() ? .14 : .08 }),
    buttons: () => {
      const from = FROM[looked()?.id ?? ''];
      return [
        ...now.errand && from ? [{ text: V('Rót một chén', 'Pour a cup'), key: 'G', press: () => pour(from) }] : [],
        ...now.errand && !now.cup ? [{ text: V('Nghe lại lời nhờ', 'Hear the favour again'), key: 'R', press: hear }] : [],
        // A way to every thing without walking.
        { text: V('Xem món tiếp', 'Look at the next thing'), key: 'V', press: () => { const i = OBJECTS.indexOf(looked()!), o = OBJECTS[(i + 1) % OBJECTS.length]; standAt(o.x, o.z + .3, Math.PI); lookAt(o); } },
        { text: V('Ra ngoài', 'Go outside'), key: 'B', press: goOut },
        ...now.errand ? [{ text: V('Để sau', 'Not now'), key: 'N', press: stop }] : [],
      ];
    },
  },
  walk_shop_out: {
    who: 'villager', name: () => V('Bà bán trà', 'Tea seller'),
    say: () => now.cup ? V('Đặt chén xuống bàn trà, cạnh quán.', 'Set the cup down on the tea table by the shop.') : ask(),
    // The table and the shop's door together, clear of the trees behind.
    watch: () => Math.hypot(me.x - OUTSIDE.x, me.z - OUTSIDE.z) < 9 ? { ...OUTSIDE, up: upright() ? .16 : .1 } : null,
    go: () => [
      ...now.cup ? [{ ...TABLE, id: 'shop-serve', button: V('Đặt chén xuống', 'Set the cup down'), act: serve }] : [],
      { ...DOOR, id: 'shop-door', button: V('Vào quán', 'Go into the shop'), act: () => to('walk_shop') },
    ],
    buttons: () => [
      ...now.cup ? [{ text: V('Đặt chén xuống', 'Set the cup down'), key: 'G', press: () => { standAt(PLACES.tea.stand[0], PLACES.tea.stand[1], Math.atan2(TABLE.x - PLACES.tea.stand[0], TABLE.z - PLACES.tea.stand[1])); serve(); } }] : [],
      { text: V('Nghe lại lời nhờ', 'Hear the favour again'), key: 'R', press: hear },
      { text: V('Để sau', 'Not now'), key: 'N', press: stop },
    ],
  },
  walk_shop_done: {
    who: 'wukong', read: true, next: 'free', focus: () => ({ x: TABLE.x - .3, y: .8, z: TABLE.z, d: 6, yaw: -.5, pitch: .55 }),
    say: V('Bà bán trà mỉm cười: đúng thứ bà nhờ. Quán vẫn mở, lúc nào ghé xem cũng được.', 'The tea seller smiles: just what she asked for. The shop stays open, come and look whenever you like.'),
  },
};

if (switchedOn('shop')) {
  sign();
  world.add(carried);
  addSteps(STEPS, 'walk_shop');
  addOffer({
    looks: () => atRest() ? [{ ...DOOR, id: 'shop-door', plain: true, quiet: true, button: V('Vào quán trà', 'Go into the tea shop'), act: enter }] : [],
    line: () => V('Quán trà bên bàn trà đã mở cửa: vào xem nếu bạn muốn.', 'The tea shop by the tea table is open: go in if you like.'),
  });
  addButtons(() => q.id === 'free' && atRest() && Math.hypot(me.x - DOOR.x, me.z - DOOR.z) > DOOR.reach + .5 ? [{ text: V('Vào quán trà', 'Tea shop'), press: enter, walk: true }] : []);
  onLook(() => {
    carried.visible = g.scene === 'play' && !!now.cup && (q.id === 'walk_shop' || q.id === 'walk_shop_out');
    if (carried.visible) { carried.position.set(me.x, 2.3, me.z); drink.material = mat(now.cup === '水' ? 0x46b5e8 : 0xc9862a, { glow: .35 }); }
  });
}
