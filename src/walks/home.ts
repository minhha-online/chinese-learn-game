// P11.1 (docs/word-review-plan.md): a room of one's own, in a village house, where the painted tile (P9) is put on the table,
// by the window or under the chair, and found there again. On for everyone since 2027-01-02 (?home=off hides it). It writes one key,
// at.home_tile (the place's id). Taking the tile back or an id no longer known leaves the tile in its box: at.keep_tile,
// which says it is owned, is never touched. Nothing is graded.
import * as THREE from 'three';
import { say, sfx } from '../audio';
import type { Both } from '../game/types';
import { standAt, view } from '../play/move';
import { addButtons, onLook } from '../play/panel';
import { V, addSteps, me, paint, q, save, store, to, type Focus, type Step, type Target } from '../play/play';
import { addOffer } from './offers';
import { G, M, bake, box, hanziGeo, lanternOn, tube, C } from '../world/models';
import { addPlace, burst, cast, showPlace, village } from '../world/scene';
import { switchedOn } from './flag';
import { upright } from './places';

export interface Spot {
  id: 'table' | 'window' | 'chair'; name: Both;
  /** What is said once the tile is there. */
  zh: string;
  /** Where the tile goes, how it lies, and where one stands to put it. */
  at: readonly [number, number, number]; flat: boolean; stand: readonly [number, number];
}
export const SPOTS: readonly Spot[] = [
  { id: 'table', name: V('Trên bàn', 'On the table'), zh: '花在桌子上面。', at: [-2.2, .86, -.4], flat: true, stand: [-2.2, .9] },
  { id: 'window', name: V('Cạnh cửa sổ', 'Beside the window'), zh: '花在窗户旁边。', at: [1.25, 1.55, -3.02], flat: false, stand: [1.1, -1.7] },
  { id: 'chair', name: V('Dưới ghế', 'Under the chair'), zh: '花在椅子下面。', at: [2.3, .06, .4], flat: true, stand: [2.1, 1.6] },
];
const DOOR = { x: 10.2, z: -1.75, reach: 1.1, y: 3.2 }, STEP_OUT = { x: 9.5, z: -1.1, r: -.75 };
const WAY_OUT = { x: 0, z: 3, reach: .8, y: 2.2 };
const ROOM = { bounds: { x: 0, z: .4, r: 3.4 }, solids: [[-2.2, -.4, .7], [2.3, .4, .45]] };

const atRest = (): boolean => save.at.square === 'free';
const owned = (): boolean => !!save.at.keep_tile;
/** Where the tile lies. An id that is no longer known counts as nowhere. */
const placed = (): Spot | undefined => owned() ? SPOTS.find(s => s.id === save.at.home_tile) : undefined;

/** For this visit only: how the camera was at the door, and where the tile lay before the last change. */
let from = { yaw: 0, pitch: 0, zoom: 1 };
let before: (string | undefined)[] = [];
let room: THREE.Group | null = null, tile: THREE.Group | null = null;

function build(): THREE.Group {
  const root = new THREE.Group(), wall = 0xe9d7b8;
  M(root, box(40, .1, 40), 0x2a2230, 0, -.12, 0);
  M(root, box(7.6, .12, 7), 0xb98252, 0, -.05, .2);
  M(root, box(7.6, 2.6, .18), wall, 0, 1.3, -3.2);
  for (const s of [-1, 1]) { M(root, box(.18, 1.4, 6.6), 0xe3c8a0, s * 3.75, .7, 0); lanternOn(root, s * 2.9, 2.5, -2.9); }
  // The window, with the sky in it, and the sign of home beside it.
  M(root, box(1.5, 1.2, .08), C.blue, 0, 1.55, -3.08); for (const x of [-.75, 0, .75]) M(root, box(.08, 1.3, .12), C.dark, x, 1.55, -3.04); for (const y of [.95, 1.55, 2.15]) M(root, box(1.58, .08, .12), C.dark, 0, y, -3.04);
  M(root, box(.7, .7, .06), C.cream, -2.2, 1.9, -3.08); M(root, hanziGeo('家'), C.verm, -2.2, 1.9, -3.02, 0, 0, 0, .52);
  // A table and a chair with room under it.
  M(root, box(1.5, .1, 1), C.wood, -2.2, .76, -.4); for (const x of [-.65, .65]) for (const z of [-.4, .4]) M(root, tube(.06, .06, .72, 8), C.dark, -2.2 + x, .38, -.4 + z);
  M(root, box(.9, .1, .9), C.wood, 2.3, .66, .4); M(root, box(.9, .9, .1), C.wood, 2.3, 1.15, -.02); for (const x of [-.38, .38]) for (const z of [-.38, .38]) M(root, tube(.05, .05, .64, 8), C.dark, 2.3 + x, .32, .4 + z);
  M(root, box(1.7, .04, .7), C.verm, 0, .03, 3.05);
  bake(root);
  const t = tile = G(root);
  M(t, box(.6, .6, .08), 0xc8643c, 0, 0, 0); M(t, box(.48, .48, .03), C.cream, 0, 0, .05); M(t, hanziGeo('花'), C.verm, 0, 0, .08, 0, 0, 0, .36);
  t.scale.setScalar(1.35);
  addPlace(root);
  return root;
}
/** Puts the tile where the room says it lies. */
function show(): void {
  if (!tile) return;
  const s = placed();
  tile.visible = !!s;
  if (!s) return;
  tile.position.set(...s.at); tile.rotation.x = s.flat ? -Math.PI / 2 : 0;
}

function write(id: string | undefined): void {
  if (id === undefined) delete save.at.home_tile; else save.at.home_tile = id;
  store(); show();
}
function place(s: Spot): void {
  if (!owned() || save.at.home_tile === s.id) return;
  before.push(save.at.home_tile);
  write(s.id);
  sfx.good(); burst(s.at[0], s.at[1] + .3, s.at[2], 16, [0xf2b32c, 0xffffff]); say(s.zh); q.msg = null; paint();
}
function takeBack(): void {
  if (!placed()) return;
  before.push(save.at.home_tile);
  write(undefined); q.msg = V('Viên gạch đã về hộp kỷ niệm.', 'The tile is back in its box.'); paint();
}
function undo(): void {
  if (!before.length) return;
  write(before.pop()); q.msg = V('Đã trở lại như lúc trước.', 'As it was before.'); paint();
}

function enter(): void {
  if (!atRest()) return;
  from = { yaw: view.yaw, pitch: view.pitch, zoom: view.zoom };
  before = [];
  to('walk_home');
}
function leave(): void {
  showPlace(null);
  standAt(STEP_OUT.x, STEP_OUT.z, STEP_OUT.r);
  Object.assign(view, from);
  to('free');
}

/** The whole room, from the side that is open. */
export const roomView = (): Focus => ({ x: 0, y: .8, z: -.8, d: upright() ? 14 : 9, yaw: 0, pitch: .72, up: upright() ? .16 : .14 });

const STEPS: Record<string, Step> = {
  walk_home: {
    who: 'wukong', apart: true, max: 5,
    enter: () => {
      room ??= build();
      showPlace({ root: room, ...ROOM });
      cast.villager.visible = false;
      standAt(0, 1.6, Math.PI);
      show();
    },
    film: () => { const s = placed(); return { zh: s ? [s.zh] : [], open: false }; },
    say: () => !owned() ? V('Nhà của bạn. Chưa có món gì để bày: hãy đọc tấm biển cũ trong làng để tìm viên gạch hoa.', 'Your room. Nothing to put out yet: read the old sign in the village to find the painted tile.')
      : placed() ? V(`Viên gạch hoa: ${placed()!.name.vi.toLowerCase()}. Đổi chỗ khác, hoặc ra ngoài.`, `The painted tile: ${placed()!.name.en.toLowerCase()}. Move it, or go out.`)
        : V('Đặt viên gạch hoa ở đâu? Chọn một chỗ.', 'Where shall the painted tile go? Pick a place.'),
    go: () => [
      { ...WAY_OUT, id: 'out', plain: true, quiet: true, button: V('Ra ngoài', 'Go outside'), act: leave },
      ...owned() ? SPOTS.map(s => ({ id: `home-${s.id}`, x: s.stand[0], z: s.stand[1], reach: .7, y: 2, plain: true, quiet: true, button: V(`Đặt: ${s.name.vi.toLowerCase()}`, `Put it: ${s.name.en.toLowerCase()}`), act: () => place(s) })) : [],
    ],
    watch: roomView,
    buttons: () => [
      ...owned() ? SPOTS.map((s, i) => ({ text: s.name, key: String(i + 1), press: () => place(s) })) : [],
      ...before.length ? [{ text: V('Hoàn tác', 'Undo'), key: 'R', press: undo }] : [],
      ...placed() ? [{ text: V('Cất vào hộp', 'Put it away'), key: 'N', press: takeBack }] : [],
      { text: V('Ra ngoài', 'Go outside'), key: 'B', press: leave },
    ],
  },
};

if (switchedOn('home')) {
  // A sign on the house that becomes home.
  const sign = G(village, 10.9, 0, -2.5);
  sign.rotation.y = -.75;
  M(sign, box(.85, .68, .08), C.cream, 0, 2.66, 0); M(sign, hanziGeo('家'), C.verm, 0, 2.66, .09, 0, 0, 0, .55);
  bake(sign);
  addSteps(STEPS, 'walk_home');
  addOffer({
    looks: (): Target[] => atRest() ? [{ ...DOOR, id: 'home-door', plain: true, quiet: true, button: V('Vào nhà của bạn', 'Go into your room'), act: enter }] : [],
  });
  addButtons(() => q.id === 'free' && atRest() && Math.hypot(me.x - DOOR.x, me.z - DOOR.z) > DOOR.reach + .5 ? [{ text: V('Về nhà', 'Home'), press: enter, walk: true }] : []);
  onLook(() => { if (q.id === 'walk_home') show(); });
}
