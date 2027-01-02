// P9 (docs/word-review-plan.md): an old sign says where to look, a painted tile is found behind the old tree, and it can be
// kept. Finding it is on for everyone since 2027-01-02 (?keepsake=off hides it). Keeping it writes one key, at.keep_tile (the day), so it is
// kept once, by one player, whatever is visited again. A tile already kept stays in the journal with the switch off.
import { say, sfx } from '../audio';
import { addSection } from '../book/journey';
import { el, esc, own } from '../book/ui';
import { book } from '../content/content';
import type { Both } from '../game/types';
import { standAt } from '../play/move';
import { addButtons, drawn, onLook } from '../play/panel';
import { T, V, addSteps, me, paint, q, save, store, to, today, type Step, type Target } from '../play/play';
import { addOffer } from './offers';
import { G, M, bake, box, hanziGeo, C } from '../world/models';
import { burst, village } from '../world/scene';
import { switchedOn } from './flag';
import { PLACES, upright, type PlaceId } from './places';

export const KEEPSAKE = {
  id: 'keep_tile', source: 'village', name: V('Viên gạch hoa', 'The painted tile'),
  /** What the old sign says, and what the hint adds. */
  clue: '大树后面有花。', hint: V('Nhìn phía sau cây cổ thụ: ở đó có một bông hoa.', 'Look behind the old tree: there is a flower there.'),
  words: ['花', '树'],
} as const;
const HIDE = { x: -1.7, z: -25.2, reach: 1.5, y: 2.2 };
const kept = (): boolean => !!save.at[KEEPSAKE.id];
const atRest = (): boolean => save.at.square === 'free';

/** The walk in hand: kept for this page only. */
let from = { x: 0, z: 13.4, r: Math.PI }, found = false, hinted = false;

function start(): void { if (!atRest() || kept()) return; from = { x: me.x, z: me.z, r: me.r }; found = false; hinted = false; to('walk_keep'); }
function leave(back: boolean): void { if (back) standAt(from.x, from.z, from.r); found = false; to('free'); }
function find(): void { found = true; sfx.good(); burst(HIDE.x, 1.2, HIDE.z, 30, [0xf2b32c, 0xffffff, 0xc8643c]); to('walk_keep_found'); say('花'); }
function wrong(): void { q.msg = V('Không phải chỗ này.', 'Not here.'); sfx.bite(); paint(); }
function keep(): void {
  if (!kept()) { save.at[KEEPSAKE.id] = String(today()); store(); }
  leave(true);
  q.msg = V('Đã cất vào hộp kỷ niệm. Xem lại trong Hành trình, ở quyển sách.', 'Kept. You can see it again in your Journey, in the book.'); paint();
}

const PICK: PlaceId[] = ['well', 'buns', 'tea'];
const places = (): Target[] => [
  ...PICK.map(id => ({ id, x: PLACES[id].x, z: PLACES[id].z, reach: PLACES[id].reach, y: PLACES[id].y, poor: true, act: wrong })),
  { id: 'behind-tree', x: HIDE.x, z: HIDE.z, reach: HIDE.reach, y: HIDE.y, act: find },
];

const STEPS: Record<string, Step> = {
  walk_keep: {
    who: 'wukong',
    film: () => ({ zh: [KEEPSAKE.clue], open: false }),
    say: () => hinted ? KEEPSAKE.hint : V('Tấm biển cũ viết thế này. Đi tới nơi nó nói đến.', 'This is what the old sign says. Walk to the place it speaks of.'),
    go: places, max: 4,
    buttons: () => [
      ...hinted ? [] : [{ text: V('Gợi ý', 'Hint'), key: 'H', press: () => { hinted = true; paint(); } }],
      { text: V('Chọn bằng nút', 'Use place buttons'), key: 'V', press: () => to('walk_keep_pick') },
      { text: V('Thôi, để sau', 'Not now'), key: 'N', press: () => leave(true) },
    ],
  },
  walk_keep_pick: {
    who: 'wukong',
    film: () => ({ zh: [KEEPSAKE.clue], open: false }),
    say: () => hinted ? KEEPSAKE.hint : V('Biển nói đến nơi nào?', 'Which place does the sign mean?'),
    buttons: () => [
      ...PICK.map((id, i) => ({ text: V(PLACES[id].name.vi, PLACES[id].name.en), key: String(i + 1), press: wrong })),
      { text: V('Sau cây cổ thụ', 'Behind the old tree'), key: '4', press: () => { standAt(HIDE.x, HIDE.z + .8, Math.PI); find(); } },
      ...hinted ? [] : [{ text: V('Gợi ý', 'Hint'), key: 'H', press: () => { hinted = true; paint(); } }],
      { text: V('Thôi, để sau', 'Not now'), key: 'N', press: () => leave(true) },
    ],
  },
  walk_keep_found: {
    who: 'wukong',
    say: V('Tìm thấy một viên gạch vẽ hoa dưới bóng cây!', 'A tile painted with a flower, in the shade of the tree!'),
    focus: () => ({ x: HIDE.x, y: 1.4, z: HIDE.z, d: upright() ? 8 : 6, yaw: Math.PI, pitch: .42, up: upright() ? .12 : .05 }),
    buttons: () => [
      { text: V('Cất vào hộp', 'Keep it'), key: 'G', press: keep },
      { text: V('Nghe 花', 'Hear 花'), key: 'R', press: () => say('花') },
      { text: V('Để sau', 'Leave it'), key: 'N', press: () => leave(true) },
    ],
  },
};

/** The tile as a small picture, drawn here so that none can go missing. */
const picture = (): string => `<svg viewBox="0 0 64 64" width="64" height="64" role="img" aria-label="${esc(T(KEEPSAKE.name))}"><rect x="2" y="2" width="60" height="60" rx="8" fill="#c8643c"/><rect x="8" y="8" width="48" height="48" rx="5" fill="#fff1cf"/>${[0, 72, 144, 216, 288].map(a => `<circle cx="32" cy="21" r="9" fill="#d9432f" transform="rotate(${a} 32 32)"/>`).join('')}<circle cx="32" cy="32" r="7" fill="#f2b32c"/></svg>`;

/** The box of keepsakes in the journal. It shows what is owned, switch or no switch. */
addSection(() => {
  if (!kept()) return null;
  const section = el('section', '', { className: 'keepsakes' });
  section.append(el('h3', esc(T(V('Hộp kỷ niệm', 'Keepsake box')))), el('div', picture()), el('div', esc(T(KEEPSAKE.name)), { className: 'm' }));
  for (const zh of KEEPSAKE.words) {
    const w = book.find(zh);
    section.append(el('p', `${drawn(zh)} ${esc(w ? `${w.pinyin}: ${T(w.meaning)}` : '')}`, { className: 'note' }), own(esc(T(V('Nghe', 'Hear'))), () => say(zh), 'view'));
  }
  return section;
});

if (switchedOn('keepsake')) {
  addSteps(STEPS, 'walk_keep');
  // The old sign beside the road, and the tile behind the tree, seen only once found.
  const sign = G(village, 2.3, 0, 12.8);
  M(sign, box(.12, 1.1, .12), C.dark, 0, .55, 0); M(sign, box(.9, .5, .08), C.wood, 0, 1.15, 0); M(sign, hanziGeo('花'), C.cream, 0, 1.15, .06, 0, 0, 0, .36);
  bake(sign);
  const tile = G(village, HIDE.x, 1.4, HIDE.z - .5);
  tile.rotation.y = Math.PI;
  M(tile, box(1, 1, .14), 0xc8643c, 0, 0, 0); M(tile, box(.8, .8, .04), C.cream, 0, 0, .08); M(tile, hanziGeo('花'), C.verm, 0, 0, .13, 0, 0, 0, .6);
  addOffer({
    looks: (): Target[] => atRest() && !kept() ? [{ id: 'oldsign', x: 2.3, z: 12, reach: 1, y: 2.2, plain: true, quiet: true, button: V('Đọc tấm biển cũ', 'Read the old sign'), act: start }] : [],
  });
  addButtons(() => q.id === 'free' && atRest() && !kept() ? [{ text: V('Tấm biển cũ', 'The old sign'), press: start, walk: true }] : []);
  onLook(() => { tile.visible = found && q.id === 'walk_keep_found'; });
}
