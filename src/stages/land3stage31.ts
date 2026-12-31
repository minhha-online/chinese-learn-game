// North on the Back (design/stage-31-plan.md): Stage 31, in Land 3 (HSK 3).
// Chapter 31A keeps north where the station clock is, however the map is turned. Chapter 31B pins the four corners, and looks at the photograph from its other side.
// Chapter 31C looks for the middle of the town: every street leads to one crossing, and nobody has left it on the far side.
import { say, sfx } from '../audio';
import { lineOf } from '../content/content';
import type { Both } from '../game/types';
import { PARTS, wonCard } from '../play/cards';
import { byEar, type Heard } from '../play/craft';
import { counted, fresh, poof, told } from '../play/feedback';
import { readable } from '../play/listen';
import { hour, onMeadow, place } from '../play/meadow/life';
import { tomorrow } from '../play/meadow/support';
import { later } from '../play/meadow/timers';
import { mend } from '../play/mend';
import { order as errands, type Errand } from '../play/order';
import { V, g, paint, q, solved, to, type Focus, type Step, type Target } from '../play/play';
import { put, shine, show, thing } from '../play/props';
import { type Call, type Row, one } from '../play/rows';
import { halves } from '../play/text';
import { FOUR, ROOM } from '../play/views';
import { clearCloth, spread, type Guest, type Thing } from '../world/picnic';
import { burst } from '../world/scene';
import { craft, gaps, impostor, lies, teach } from './feast';
import { readTo } from './journey';
import { at, beside } from './lost';
import { tell } from './picnic';
import { hears } from './shop';
import { hearFour } from './stop';

/** The new words of the three chapters (20 HSK 3 entries). */
export const MAP_A = ['地图', '方向', '向', '北', '东', '南', '西'];
export const MAP_B = ['东北', '东南', '西北', '西南', '北方', '南方', '东方'];
export const MAP_C = ['西方', '市', '城市', '附近', '到处', '中间'];

const SELLER = V('Người bán bản đồ', 'The map seller'), SOMEBODY = V('Giọng ai đó', 'Somebody’s voice');
const GOLD = [0xffc23a, 0xfff1cf, 0xff8a2a], GREY = [0x8f8aa8, 0xffffff];

/** In the carriage, by day. */
const wagon = (s: Step): Step => { const { enter } = s; return at('carriage')(Object.assign(s, { enter: () => { hour(.3); enter?.(); } })); };
const seller = (x: number, z: number, more: Partial<Guest> = {}): void => put('seller', x, z, more);
const an = (x: number, z: number, more: Partial<Guest> = {}): void => put('an', x, z, more);
/** Shows one thing alone while a character is taught. */
const alone = (what: Thing, size = 1.1) => (): void => { clearCloth(); show(what, 0, -2, size); shine(); };

// ---- Chapter 31A: The moving arrow -------------------------------------------------------------------------------------------------------
const SIGNS: Row = {
  ways: one(0, 'mpways', 'Cột chỉ đường chỉ khắp mọi phía: 方向.', 'A signpost that points every way: 方向.'),
  north: one(1, 'mpn', 'Mũi tên chỉ về phía đồng hồ, chữ N: 北.', 'The arrow points at the clock, to N: 北.'),
  map: one(2, 'mpmap', 'Đây là tấm bản đồ gấp: 地图.', 'This is a folding map: 地图.'),
  ahead: one(3, 'mpahead', 'Người này đi thẳng về phía trước: 向前走.', 'This one walks straight ahead: 向前走.'),
};
const SAYS = {
  map: V('Câu này là 请看地图: mời xem BẢN ĐỒ.', 'It says 请看地图: please look at the MAP.'), way: V('Câu này là 方向对吗: HƯỚNG có đúng không?', 'It says 方向对吗: is the DIRECTION right?'),
  ahead: V('Câu này là 向前走: đi VỀ PHÍA trước.', 'It says 向前走: walk AHEAD.'), north: V('Câu này là 往北走: đi về phía BẮC.', 'It says 往北走: go NORTH.'),
};
const SIGN_CALLS: Call[] = [
  { need: 'ahead', words: ['向'], short: 'l3s31_ahead', full: 'l3s31_ahead_not', meant: SAYS.ahead },
  { need: 'map', words: ['地图'], short: 'l3s31_map', full: 'l3s31_map_not', meant: SAYS.map },
  { need: 'north', words: ['北'], short: 'l3s31_north', full: 'l3s31_north_not', meant: SAYS.north },
  { need: 'ways', words: ['方向'], short: 'l3s31_way', full: 'l3s31_way_not', meant: SAYS.way },
];

/** The four sides of the round map on the ground, clockwise from the far one; the four winds, clockwise from north. */
const SIDES = ['far', 'right', 'near', 'left'] as const, WINDS = [{ zh: '北', vi: 'phía BẮC', en: 'NORTH' }, { zh: '东', vi: 'phía ĐÔNG', en: 'EAST' }, { zh: '南', vi: 'phía NAM', en: 'SOUTH' }, { zh: '西', vi: 'phía TÂY', en: 'WEST' }];
const SPOTS: Record<typeof SIDES[number], [number, number]> = { far: [0, -2.4], right: [2.8, .2], near: [0, 2.8], left: [-2.8, .2] };
/** Which wind is called while the map lies turned by so many quarters. The first call comes twice: north has moved, the word has not. */
const TURNS = [{ wind: 0, by: 0, line: 'north' }, { wind: 0, by: 1, line: 'north' }, { wind: 1, by: 2, line: 'east' }, { wind: 2, by: 3, line: 'south' }];
const ABOVE: Focus = { x: 0, y: .9, z: .3, d: 11.4, yaw: 0, pitch: .62, tall: { d: 18 } };
let turned = 0;
const floor = (): void => { clearCloth(); spread.set('mprose', { x: 0, z: .2, size: 1, r: -TURNS[turned].by * Math.PI / 2 }); seller(-3.9, -2.6, { r: .5 }); an(3.9, -2.6, { r: -.5 }); };
const turnStep = (): Step => readable(Object.assign(byEar(craft, {
  who: 'villager', kind: 'T10', words: ['北', '东', '南'], from: [1.2, 4.7], folk: [], next: 'l3s31a_say', watch: ABOVE, enter: () => { turned = 0; floor(); }, calm: () => { turned++; floor(); sfx.tap(); },
  spots: Object.fromEntries(SIDES.map(s => [s, { x: SPOTS[s][0], z: SPOTS[s][1], y: 2, button: V('Đi về phía này', 'Go this way') }])),
  say: V('Chiếc đồng hồ nhà ga luôn ở phía BẮC. Nghe rồi đi đúng hướng!', 'The station clock is always in the NORTH. Listen, and walk the right way!'),
  after: () => V('Bản đồ xoay ba lần, mà bắc vẫn là bắc! Phải và trái mới đổi theo người.', 'The map was turned three times, and north is still north! Only left and right turn with you.'),
  rounds: () => TURNS.map((t, r): Heard => ({
    line: hears(`l3s31_${t.line}`, `l3s31_${t.line}_not`), need: SIDES[(t.wind + t.by) % 4], words: [WINDS[t.wind].zh], win: () => sfx.good(),
    next: r === 0 ? V('Đúng! Người bán xoay bản đồ. Nghe lại nhé: đồng hồ giờ ở đâu?', 'Right! The seller turns the map. Listen again: where is the clock now?') : V('Đúng hướng! Bản đồ lại xoay.', 'The right way! The map turns again.'),
    wrong: id => { const w = WINDS[(SIDES.indexOf(id as typeof SIDES[number]) - t.by + 4) % 4], n = WINDS[t.wind]; return V(`Bên này là ${w.vi}: ${w.zh}. Bạn nghe thấy ${n.zh}, ${n.vi}. Tìm đồng hồ trước: đó là 北!`, `This side is ${w.en}: ${w.zh}. You heard ${n.zh}, ${n.en}. Find the clock first: that is 北!`); },
  })),
}), { label: V('Nghe rồi đi đúng hướng', 'Listen and walk that way'), name: () => SELLER }));

let turnA = 0;
const askSeller = (): void => { seller(-3.5, .2, { r: .4, mood: turnA === 0 ? 'wave' : '' }); show((['mpways', 'mphome', 'mpn'] as const)[turnA] ?? 'mpn', 3.6, -.3, .75); };
const sellerAct = (_: string[], right: boolean): void => {
  clearCloth(); if (right) seller(-1.5, .3, { r: .4, mood: 'cheer' }); else put('pigsy', -1.4, .3, { r: .3, mood: 'angry' });
  show(right ? (['mpmap', 'mphome', 'mpn'] as const)[turnA] : (['buns', 'mpw', 'mps'] as const)[turnA], 1.2, 0, .95); poof(right); if (right) turnA++;
};
const SELLER_ASKS: Errand[] = [
  { slots: [['请', '别'], ['吃', '看'], ['地图', '手机']], want: ['请', '看', '地图'], about: ['请', '看', '地图'], line: lineOf('l3s31_map'), does: sellerAct,
    say: V('Người bán và biển cãi nhau: đông hay tây? Bảo họ: MỜI XEM BẢN ĐỒ!', 'The seller and the sea are arguing: east or west? Tell them: PLEASE LOOK AT THE MAP!'), said: V('Cả hai cúi xuống xem. Người bán hỏi: thế nhà bạn ở phía nào?', 'They both bend over it. The seller asks: so where is your home?'),
    gag: got => told(got.join(''), `${{ 请: 'Mời', 别: 'Đừng' }[got[0]]} ${{ 吃: 'ăn', 看: 'xem' }[got[1]]} ${{ 地图: 'bản đồ', 手机: 'điện thoại' }[got[2]]}.`, `${{ 请: 'Please', 别: 'Don’t' }[got[0]]} ${{ 吃: 'eat', 看: 'look at' }[got[1]]} the ${{ 地图: 'map', 手机: 'phone' }[got[2]]}.`, [
      V('Người bán vội gấp hết bản đồ lại. Mời thì dùng 请!', 'The seller hurries to fold up every map. To invite, use 请!'), V('Bát Giới nhai mất nửa thành phố rồi! XEM là 看.', 'Pigsy has eaten half of the town! To LOOK is 看.'), V('Điện thoại chỉ có ảnh món ăn của Bát Giới. BẢN ĐỒ là 地图.', 'The phone only has pictures of Pigsy’s dinners. A MAP is 地图.')], got, ['请', '看', '地图']) },
  { slots: [['我家', '猫'], ['不在', '在'], ['东边', '西边']], want: ['我家', '在', '东边'], about: ['家', '在', '东'], line: lineOf('l3s31_home_east'), does: sellerAct,
    say: V('Trên bản đồ, ngôi nhà mái đỏ nằm bên phải khi đồng hồ ở trên. Nói: NHÀ MÌNH Ở PHÍA ĐÔNG!', 'On the map, with the clock on top, the red roof is on the right. Say: MY HOME IS IN THE EAST!'), said: V('Đúng rồi! Từ đây về đó, việc đầu tiên là đi đâu?', 'So it is! And to get there, which way do we go first?'),
    gag: got => told(got.join(''), `${{ 我家: 'Nhà mình', 猫: 'Con mèo' }[got[0]]} ${{ 不在: 'không ở', 在: 'ở' }[got[1]]} phía ${{ 东边: 'đông', 西边: 'tây' }[got[2]]}.`, `${{ 我家: 'My home', 猫: 'The cat' }[got[0]]} is ${{ 不在: 'not ', 在: '' }[got[1]]}in the ${{ 东边: 'east', 西边: 'west' }[got[2]]}.`, [
      V('Con mèo nằm chắn hết bản đồ. Ta tìm NHÀ MÌNH: 我家.', 'The cat lies down across the whole map. We are looking for MY HOME: 我家.'), V('Người bán xóa luôn ngôi nhà. Bỏ 不 đi!', 'The seller rubs the house out. Drop the 不!'), V('Bát Giới nhảy ùm xuống biển phía tây. Đồng hồ ở trên thì bên phải là ĐÔNG: 东!', 'Pigsy jumps into the sea in the west. With the clock on top, right is EAST: 东!')], got, ['我家', '在', '东边']) },
  { slots: [['先', '别'], ['向南', '向北'], ['走', '看']], want: ['先', '向北', '走'], about: ['先', '北', '走'], line: lineOf('l3s31_north_first'), does: sellerAct,
    say: V('Mũi tên giấy trỏ về phía đồng hồ. Nói: TRƯỚC TIÊN ĐI VỀ PHÍA BẮC!', 'The paper arrow points at the clock. Say: GO NORTH FIRST!'),
    gag: got => told(got.join(''), `${{ 先: 'Trước tiên', 别: 'Đừng' }[got[0]]} ${{ 走: 'đi', 看: 'nhìn' }[got[2]]} về phía ${{ 向南: 'nam', 向北: 'bắc' }[got[1]]}.`, `${{ 先: 'First', 别: 'Don’t' }[got[0]]} ${{ 走: 'go', 看: 'look' }[got[2]]} ${{ 向南: 'south', 向北: 'north' }[got[1]]}.`, [
      V('Mũi tên giấy đứng khựng lại. TRƯỚC TIÊN là 先!', 'The paper arrow stops dead. FIRST is 先!'), V('Mũi tên quay lưng về phía đồng hồ. BẮC là 北!', 'The arrow turns its back on the clock. NORTH is 北!'), V('Cả nhà nhìn về phía ấy mà không ai nhúc nhích. ĐI là 走.', 'Everybody looks that way, and nobody moves. To GO is 走.')], got, ['先', '向北', '走']) },
];

const ONE: Record<string, Step> = {
  l3s31a_intro: wagon(halves(tell({
    who: 'villager', name: () => SELLER, line: () => 'l3s31_sea_east', next: 'l3s31a_teach1', watch: ROOM,
    enter: () => { fresh(); show('mpphoto', -3, -3.8, .95); an(-.9, -2.6, { r: .3 }); seller(1.6, -2.6, { r: -.3, mood: 'wave' }); place(4.9, .7); },
    text: () => V('Xuyên qua tấm ảnh hiện lên một tấm bản đồ, mà ngược! Người bán bản đồ quả quyết biển ở phía đông. Biển thì cãi là phía tây. Mỗi bên đang chỉ vào một mặt của tấm ảnh trong suốt.', 'A street map shows through the photograph, in reverse! The map seller insists that the sea is east. The sea insists it is west. Each is pointing at a different side of the see-through picture.'),
  }))),
  l3s31a_teach1: wagon(teach({
    who: 'sandy', next: 'l3s31a_read',
    list: [
      { ch: '图', word: '地图', say: V('Một khung vuông 囗 vây quanh hình vẽ: 图. Với 地 đất thành BẢN ĐỒ!', 'A frame 囗 round a drawing: 图. With 地, ground, it is a MAP!'), does: alone('mpmap') },
      { ch: '方', word: '方向', say: V('方 là phía. Với 向 thành PHƯƠNG HƯỚNG!', '方 is a side. With 向 it is a DIRECTION!'), does: alone('mpways') },
      { ch: '向', word: '向', say: V('Ngôi nhà có ô cửa sổ 口 nhìn ra một phía: 向, HƯỚNG VỀ!', 'A house whose window 口 looks out one way: 向, TOWARD!'), does: alone('mpahead') },
      { ch: '北', word: '北', say: V('Hai người quay lưng vào nhau: 北, phía BẮC!', 'Two people back to back: 北, NORTH!'), does: alone('mpn') },
    ],
    after: V('地图 là bản đồ, 方向 là phương hướng, 向 là về phía, 北 là bắc.', '地图 is a map, 方向 a direction, 向 toward, 北 north.'),
  })),
  l3s31a_read: wagon(readTo({
    who: 'sandy', name: V('Lời ghi bên lề bản đồ', 'A note on the map'), label: V('Đọc rồi tới đúng chỗ', 'Read and go there'), button: V('Chỗ này', 'This one'), words: ['地图', '方向', '向', '北'], row: SIGNS, next: 'l3s31a_hear1',
    say: V('Mép bản đồ ghi mấy dòng chữ nhỏ. Mỗi dòng nói về thứ nào?', 'Small notes run along the edge of the map. Which thing does each one mean?'),
    after: V('Đọc hết lời ghi rồi! Loa trên tàu bắt đầu chỉ đường.', 'You read them all! And the speaker on the train starts to give directions.'),
    notices: [
      { line: 'l3s31_north', words: ['北'], need: 'north', meant: SAYS.north, said: V('Đúng hướng bắc! Dòng tiếp theo.', 'North it is! Next note.') },
      { line: 'l3s31_way', words: ['方向'], need: 'ways', meant: SAYS.way, said: V('Đúng cột chỉ đường! Dòng tiếp theo.', 'The signpost! Next note.') },
      { line: 'l3s31_ahead', words: ['向'], need: 'ahead', meant: SAYS.ahead, said: V('Đúng người đi về phía trước! Còn một dòng.', 'The one who walks ahead! One left.') },
      { line: 'l3s31_map', words: ['地图'], need: 'map', meant: SAYS.map, said: V('', '') },
    ],
  })),
  l3s31a_hear1: wagon(hearFour({
    row: SIGNS, calls: SIGN_CALLS, next: 'l3s31a_ink1', name: () => SOMEBODY, stand: () => {},
    label: V('Nghe rồi tìm đúng chỗ', 'Listen and find it'), button: V('Chỗ này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Hành khách hỏi đường nhau. Nghe rồi tới đúng thứ họ nói!', 'The passengers ask each other the way. Listen, and go to what they mean!'),
    after: V('Bản đồ, hướng đi, phía bắc: bạn nghe ra cả!', 'The map, the direction, the north: you heard them all!'),
  })),
  l3s31a_ink1: wagon(mend({
    who: 'tripitaka', words: ['地图', '方向', '向', '北'], trace: true, hide: true, next: 'l3s31a_teach2',
    get only() { return gaps({ 图: [2, 3, 4, 5, 6] }); },
    holes: [
      { hz: '看地图', at: 2, caption: V('xem bản đồ', 'look at the map'), line: '地图' },
      { hz: '方向对吗', at: 0, caption: V('hướng có đúng không', 'is the direction right'), line: '方向' },
      { hz: '向前走', at: 0, caption: V('đi về phía trước', 'walk ahead'), line: '向' },
      { hz: '往北走', at: 1, caption: V('đi về phía bắc', 'go north'), line: '北' },
    ],
    say: i => [V('Gió lùa qua cửa sổ, chữ bay hết khỏi bản đồ! “Xem bản đồ”: 图.', 'A draught blew the words off the map! “Look at the map”: 图.'), V('“Hướng có đúng không”: 方.', '“Is the direction right”: 方.'), V('“Đi về phía trước”: 向.', '“Walk ahead”: 向.'), V('“Đi về phía bắc”: 北.', '“Go north”: 北.')][i],
    after: V('Phía bắc đã có tên. Còn ba phía nữa!', 'The north has its name back. Three more sides to go!'),
  })),
  l3s31a_teach2: wagon(teach({
    who: 'tripitaka', next: 'l3s31a_signs',
    list: [
      { ch: '东', word: '东', say: V('Phía mặt trời mọc, bên phải khi bắc ở trên: ĐÔNG!', 'Where the sun comes up, on the right when north is on top: EAST!'), does: alone('mpe') },
      { ch: '南', word: '南', only: PARTS.南, say: V('Phía đối diện với bắc: NAM! Chữ này có trong tên nước 越南.', 'Just across from north: SOUTH! You find it in 越南, Vietnam.'), does: alone('mps') },
      { ch: '西', word: '西', say: V('Con chim về tổ lúc mặt trời lặn: phía TÂY!', 'A bird goes to its nest when the sun sets: WEST!'), does: alone('mpw') },
    ],
    after: V('Theo chiều kim đồng hồ: 北 bắc, 东 đông, 南 nam, 西 tây.', 'Clockwise: 北 north, 东 east, 南 south, 西 west.'),
  })),
  l3s31a_signs: wagon(impostor({
    who: 'sandy', words: ['北', '东', '南', '西'], next: 'l3s31a_turn',
    say: V('Đồng hồ luôn là phía bắc. Tấm biển nào không khớp với mũi tên?', 'The clock is always north. Which sign does not match its arrow?'),
    after: V('Biển nào mũi tên nấy! Giờ đặt bản đồ xuống sàn.', 'Every sign fits its arrow! Now lay the map on the floor.'),
    rounds: [
      { said: V('Đúng! Mũi tên chỉ sang phải là 东. Thêm lượt nữa.', 'Right! This arrow points east: 东. Once more.'), stands: [
        { hz: '西', under: thing('mpe', .95), lies: true, truth: '东', words: ['西', '东'] },
        { hz: '北', under: thing('mpn', .95), no: V('Mũi tên chỉ vào đồng hồ: 北 đúng rồi.', 'The arrow points at the clock: 北 is right.'), words: ['北'] },
        { hz: '南', under: thing('mps', .95), no: V('Mũi tên quay lưng về đồng hồ: 南 đúng rồi.', 'The arrow points away from the clock: 南 is right.'), words: ['南'] },
      ] },
      { said: V('Đúng! Quay lưng về đồng hồ là 南. Lượt cuối.', 'Right! Away from the clock is 南. Last one.'), stands: [
        { hz: '东', under: thing('mpe', .95), no: V('Đồng hồ ở trên, mũi tên sang phải: 东 đúng rồi.', 'The clock on top, the arrow to the right: 东 is right.'), words: ['东'] },
        { hz: '西', under: thing('mpw', .95), no: V('Đồng hồ ở trên, mũi tên sang trái: 西 đúng rồi.', 'The clock on top, the arrow to the left: 西 is right.'), words: ['西'] },
        { hz: '北', under: thing('mps', .95), lies: true, truth: '南', words: ['北', '南'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '北', under: thing('mpn', .95), no: V('Mũi tên chỉ vào đồng hồ: 北 đúng rồi.', 'The arrow points at the clock: 北 is right.'), words: ['北'] },
        { hz: '东', under: thing('mpw', .95), lies: true, truth: '西', words: ['东', '西'] },
        { hz: '南', under: thing('mps', .95), no: V('Mũi tên quay lưng về đồng hồ: 南 đúng rồi.', 'The arrow points away from the clock: 南 is right.'), words: ['南'] },
      ] },
    ],
  })),
  l3s31a_turn: wagon(turnStep()),
  l3s31a_say: wagon(counted(() => { turnA = 0; }, errands(beside(askSeller), {
    who: 'wukong', words: ['请', '看', '地图', '家', '在', '东', '先', '向', '北', '走'], whole: true, next: 'l3s31a_ink2',
    after: V('Người bán và biển bắt tay làm hòa. Họ chỉ đứng ở hai mặt của một tấm ảnh!', 'The seller and the sea shake hands. They only stood on two sides of one picture!'), rounds: SELLER_ASKS,
  }))),
  l3s31a_ink2: wagon(mend({
    who: 'tripitaka', words: ['东', '南', '西'], hide: true, next: 'l3s31a_pig',
    get only() { return { 南: PARTS.南 }; },
    holes: [
      { hz: '在东边', at: 1, caption: V('ở phía đông', 'in the east'), line: '东' },
      { hz: '在南边', at: 1, caption: V('ở phía nam', 'in the south'), line: '南' },
      { hz: '往西走', at: 1, caption: V('đi về phía tây', 'go west'), line: '西' },
    ],
    say: i => [V('Ghi tên các phía lên la bàn, từ trí nhớ! “Ở phía đông”: 东.', 'Label the compass, from memory! “In the east”: 东.'), V('“Ở phía nam”: 南.', '“In the south”: 南.'), V('“Đi về phía tây”: 西.', '“Go west”: 西.')][i],
    after: V('La bàn đã đủ bốn phía!', 'The compass has all its four sides!'),
  })),
  l3s31a_pig: wagon(readable(lies({
    words: ['南', '西', '北', '东'], next: 'l3s31a_end',
    say: V('Lượt hai: Bát Giới cầm ngược bản đồ mà làm hướng dẫn viên. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: Pigsy is the guide now, and holds the map upside down. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới lật bản đồ lại. À, thì ra bắc ở phía này!', 'Pigsy turns his map the right way up. Oh, so that is where north is!'),
    rounds: [
      { line: lineOf('l3s31_school_south'), honest: true, words: ['南'], no: V('Đồng hồ ở trên, trường ở dưới cùng: 学校在南边 là đúng!', 'The clock is on top and the school is at the bottom: 学校在南边 is true!'), scene: () => show('mpschool', 1.4, .1) },
      { line: lineOf('l3s31_west'), honest: false, words: ['西'], no: V('Mũi tên chỉ sang phải: đó là 东, không phải 西!', 'The arrow points to the right: that is 东, not 西!'), scene: () => show('mpe', 1.4, .1) },
      { line: lineOf('l3s31_north'), honest: false, words: ['北'], no: V('Mũi tên quay lưng về phía đồng hồ: đó là 南, không phải 北!', 'The arrow points away from the clock: that is 南, not 北!'), scene: () => show('mps', 1.4, .1) },
      { line: lineOf('l3s31_home_east'), honest: true, words: ['东'], no: V('Đồng hồ ở trên, nhà ở bên phải: 我家在东边 là đúng!', 'The clock is on top and the house is on the right: 我家在东边 is true!'), scene: () => show('mphome', 1.4, .1) },
    ],
  }))),
  l3s31a_end: wagon({
    who: 'wukong', read: true, apart: true, next: 'l3s31b_intro', watch: () => ROOM, card: () => wonCard(MAP_A, g),
    enter: () => { show('mpn', -3.1, -3.7, 1); an(-1, -2.7, { r: .2, mood: 'cheer' }); seller(1.5, -2.6, { r: -.3, mood: 'cheer' }); place(4.9, .6); tomorrow(...MAP_A); sfx.win(); },
    say: V('Phía bắc đã vào đúng chỗ. Nhưng bốn góc bản đồ cứ cuộn lên! Nghỉ ở đây hay ghim chúng lại?', 'North is where it belongs. But the four corners of the map keep curling up! Rest here, or pin them down?'),
  }),
};

// ---- Chapter 31B: Four corners -------------------------------------------------------------------------------------------------------------
const CORNERS: Row = {
  sw: one(0, 'mpsw', 'Mũi tên chỉ giữa nam và tây: 西南.', 'The arrow points between south and west: 西南.'),
  stop: one(1, 'mpstop', 'Nhà ga nằm giữa bắc và đông: 东北边.', 'The station lies between north and east: 东北边.'),
  se: one(2, 'mpse', 'Mũi tên chỉ giữa nam và đông: 东南.', 'The arrow points between south and east: 东南.'),
  home: one(3, 'mphomenw', 'Ngôi nhà nằm giữa bắc và tây: 西北边.', 'The house lies between north and west: 西北边.'),
};
const CORNER = {
  stop: V('Câu này là 车站在东北边: nhà ga ở phía ĐÔNG BẮC.', 'It says 车站在东北边: the station is in the NORTH-EAST.'), se: V('Câu này là 往东南走: đi về phía ĐÔNG NAM.', 'It says 往东南走: go SOUTH-EAST.'),
  home: V('Câu này là 我家在西北边: nhà mình ở phía TÂY BẮC.', 'It says 我家在西北边: my home is in the NORTH-WEST.'), sw: V('Câu này là 往西南走: đi về phía TÂY NAM.', 'It says 往西南走: go SOUTH-WEST.'),
};
const CORNER_CALLS: Call[] = [
  { need: 'home', words: ['西北'], short: 'l3s31_home_nw', full: 'l3s31_home_nw_not', meant: CORNER.home },
  { need: 'se', words: ['东南'], short: 'l3s31_go_se', full: 'l3s31_go_se_not', meant: CORNER.se },
  { need: 'stop', words: ['东北'], short: 'l3s31_stop_ne', full: 'l3s31_stop_ne_not', meant: CORNER.stop },
  { need: 'sw', words: ['西南'], short: 'l3s31_go_sw', full: 'l3s31_go_sw_not', meant: CORNER.sw },
];
const LANDS: Row = {
  east: one(0, 'mpeast', 'Mặt trời mọc trên biển, phần bản đồ bên phải tô đỏ: 东方.', 'The sun rises over the sea, and the right of the map is red: 东方.', .95),
  south: one(1, 'mpsouth', 'Cây dừa, nón lá, phần dưới bản đồ tô đỏ: 南方.', 'A palm tree, a straw hat, and the bottom of the map is red: 南方.', .95),
  west: one(2, 'mpwest', 'Cối xay gió, phần bản đồ bên trái tô đỏ: 西方. Không ai nhắc tới nơi này.', 'A windmill, and the left of the map is red: 西方. Nobody spoke of this one.', .95),
  north: one(3, 'mpnorth', 'Tuyết rơi, mũ lông, phần trên bản đồ tô đỏ: 北方.', 'Snow, a fur hat, and the top of the map is red: 北方.', .95),
};
const LAND_CALLS: Call[] = [
  { need: 'south', words: ['南方'], short: 'l3s31_from_south', full: 'l3s31_from_south_not', meant: V('她来自南方: cô ấy đến từ MIỀN NAM.', '她来自南方: she comes from the SOUTH.') },
  { need: 'north', words: ['北方'], short: 'l3s31_in_north', full: 'l3s31_in_north_not', meant: V('他住在北方: anh ấy sống ở MIỀN BẮC.', '他住在北方: he lives in the NORTH.') },
  { need: 'east', words: ['东方'], short: 'l3s31_from_east', full: 'l3s31_from_east_not', meant: V('她来自东方: cô ấy đến từ PHƯƠNG ĐÔNG.', '她来自东方: she comes from the EAST.') },
];

/** The photograph on glass: from behind, everything stands the wrong way round. A pin holds only on the front. */
interface Pin { id: string; x: number; ok?: boolean; back: Both; front: Both }
const glassStep = (o: { next: string; line: string; name: Both; label: Both; say: Both; after: Both; flipped: Both; unflipped: Both; behind: Thing; ahead: Thing; pins: Pin[] }): Step => {
  let front = false;
  const lay = (): void => { clearCloth(); show(front ? o.ahead : o.behind, 0, -.5, 1.15); seller(-4, -1.2, { r: .5, mood: 'wave' }); an(3.7, -.9, { r: -.5 }); };
  return {
    who: 'villager', name: () => o.name, label: o.label, next: o.next, max: 4, apart: true, watch: () => FOUR, at: () => ({ x: 0, z: 1 }), line: lineOf(o.line), say: o.say, after: o.after,
    enter: () => { front = false; place(-1.6, 5.2); q.look = 0; lay(); },
    go: () => [
      { x: -3.5, z: 2.3, reach: 1.1, y: 3.1, id: 'flip', poor: front, button: V('Lật tấm kính', 'Turn the glass round'), act: () => { front = !front; sfx.tap(); lay(); burst(0, 1.6, .2, 20, GOLD); q.msg = front ? o.flipped : o.unflipped; paint(); } },
      ...o.pins.map((p): Target => ({ x: p.x, z: 1.2, reach: .9, y: 3.6, id: p.id, button: V('Ghim ở đây', 'Pin it here'), poor: !(front && p.ok), act: () => {
        if (front && p.ok) { burst(p.x, 1.8, .4, 44, GOLD, 6); solved(lineOf(o.line)); return; }
        sfx.thud(); burst(p.x, 1.6, .4, 16, GREY); q.msg = front ? p.front : p.back; paint();
      } })),
    ],
  };
};

let turnB = 0;
const askTurn = (): void => { an(-3.5, .2, { r: .4, mood: turnB === 0 ? 'wave' : '' }); show((['mpse', 'mpstop', 'mpsouth'] as const)[turnB] ?? 'mpsouth', 3.6, -.3, .75); };
const turnAct = (_: string[], right: boolean): void => {
  clearCloth(); if (right) an(-1.5, .3, { r: .4, mood: 'cheer' }); else put('pigsy', -1.4, .3, { r: .3, mood: 'angry' });
  show(right ? (['mpse', 'mpstop', 'mpsouth'] as const)[turnB] : (['mpnw', 'cat', 'mpnorth'] as const)[turnB], 1.2, 0, .95); poof(right); if (right) turnB++;
};
const TURN_ASKS: Errand[] = [
  { slots: [['往', '从'], ['东北', '东南'], ['走', '来']], want: ['往', '东南', '走'], about: ['往', '东南', '走'], line: lineOf('l3s31_go_se'), does: turnAct,
    say: V('Mũi tên chỉ xuống dưới, sang phải: giữa nam và đông. Nói với An An: ĐI VỀ PHÍA ĐÔNG NAM!', 'The arrow points down and to the right: between south and east. Tell An: GO SOUTH-EAST!'), said: V('An An rẽ đúng đường. Ở góc phố có hai khách hỏi nhà ga.', 'An takes the right turn. At the corner, two travellers ask for the station.'),
    gag: got => told(got.join(''), `${{ 往: 'Về phía', 从: 'Từ phía' }[got[0]]} ${{ 东北: 'đông bắc', 东南: 'đông nam' }[got[1]]} mà ${{ 走: 'đi', 来: 'tới' }[got[2]]}.`, `${{ 走: 'Go', 来: 'Come' }[got[2]]} ${{ 往: 'to', 从: 'from' }[got[0]]} the ${{ 东北: 'north-east', 东南: 'south-east' }[got[1]]}.`, [
      V('An An đi giật lùi từ góc phố về. VỀ PHÍA là 往!', 'An walks backwards out of the corner. TOWARD is 往!'), V('An An va ngay vào đồng hồ: đó là phía bắc! Xuống dưới sang phải là 东南.', 'An bumps into the clock: that is the north! Down and to the right is 东南.'), V('An An đứng yên đợi có ai tới. ĐI là 走.', 'An stands still and waits for somebody to come. To GO is 走.')], got, ['往', '东南', '走']) },
  { slots: [['猫', '车站'], ['在', '不在'], ['东北边', '西北边']], want: ['车站', '在', '东北边'], about: ['车站', '在', '东北'], line: lineOf('l3s31_stop_ne'), does: turnAct,
    say: V('Trên bản đồ, nhà ga ở phía trên, bên phải. Trả lời khách: NHÀ GA Ở PHÍA ĐÔNG BẮC!', 'On the map, the station is at the top right. Answer the travellers: THE STATION IS IN THE NORTH-EAST!'), said: V('Khách cảm ơn rối rít. Một người đội nón lá: cô ấy từ đâu tới?', 'They thank you warmly. One of them wears a straw hat: where does she come from?'),
    gag: got => told(got.join(''), `${{ 猫: 'Con mèo', 车站: 'Nhà ga' }[got[0]]} ${{ 在: 'ở', 不在: 'không ở' }[got[1]]} phía ${{ 东北边: 'đông bắc', 西北边: 'tây bắc' }[got[2]]}.`, `The ${{ 猫: 'cat', 车站: 'station' }[got[0]]} is ${{ 在: '', 不在: 'not ' }[got[1]]}in the ${{ 东北边: 'north-east', 西北边: 'north-west' }[got[2]]}.`, [
      V('Khách theo con mèo đi vòng quanh toa. NHÀ GA là 车站.', 'The travellers follow the cat round the carriage. The STATION is 车站.'), V('“Thế thì ở đâu?” Họ vẫn đứng chờ. Bỏ 不 đi!', '“Then where is it?” They are still waiting. Drop the 不!'), V('Góc ấy là ngôi nhà mái đỏ, chỉ nhìn từ mặt sau mới thấy ga ở đó. Đúng ra là 东北!', 'That corner has a house in it. Only from behind does the station seem to be there. It is 东北!')], got, ['车站', '在', '东北边']) },
  { slots: [['地图', '她'], ['来自', '去过'], ['北方', '南方']], want: ['她', '来自', '南方'], about: ['她', '来自', '南方'], line: lineOf('l3s31_from_south'), does: turnAct,
    say: V('Nón lá, và quê có cây dừa. Giới thiệu với người bán bản đồ: CÔ ẤY ĐẾN TỪ MIỀN NAM!', 'A straw hat, and palm trees at home. Tell the map seller: SHE COMES FROM THE SOUTH!'),
    gag: got => told(got.join(''), `${{ 地图: 'Bản đồ', 她: 'Cô ấy' }[got[0]]} ${{ 来自: 'đến từ', 去过: 'từng đến' }[got[1]]} miền ${{ 北方: 'Bắc', 南方: 'Nam' }[got[2]]}.`, `${{ 地图: 'The map', 她: 'She' }[got[0]]} ${{ 来自: 'comes from', 去过: 'has been to' }[got[1]]} the ${{ 北方: 'north', 南方: 'south' }[got[2]]}.`, [
      V('Người bán lật mặt sau bản đồ tìm nhãn. Đang nói về CÔ ẤY: 她.', 'The seller looks for a label on the map. We speak of HER: 她.'), V('“Đi chơi à?” Không, quê cô ấy ở đó! ĐẾN TỪ là 来自.', '“On holiday?” No, that is her home! To COME FROM is 来自.'), V('Người bán đưa cô ấy cái mũ lông. Nóng quá! MIỀN NAM là 南方.', 'The seller hands her a fur hat. Much too hot! The SOUTH is 南方.')], got, ['她', '来自', '南方']) },
];

const TWO: Record<string, Step> = {
  l3s31b_intro: wagon(halves(tell({
    who: 'villager', name: () => SELLER, line: () => 'l3s31_stop_ne', next: 'l3s31b_teach1', watch: ROOM,
    enter: () => { fresh(); show('mpglassback', -3, -3.8, .85); an(-.7, -2.6, { r: -.3 }); seller(1.6, -2.6, { r: -.3, mood: 'wave' }); place(4.9, .7); },
    text: () => V('Người bán bảo nhà ga ở phía đông bắc. An An nhìn vào tấm kính, lại thấy nó ở phía tây bắc! Có ai đang đứng ở mặt sau tấm ảnh rồi.', 'The seller says the station is in the north-east. An looks at the glass, and sees it in the north-west! Somebody is standing behind the picture.'),
  }))),
  l3s31b_teach1: wagon(teach({
    who: 'sandy', next: 'l3s31b_read',
    list: [
      { ch: '北', word: '东北', say: V('Tiếng Trung nói 东 trước: 东北, ĐÔNG BẮC. Tiếng Việt cũng thế!', 'Chinese says east first: 东北, NORTH-EAST!'), does: alone('mpne') },
      { ch: '南', word: '东南', only: PARTS.南, say: V('东 đông + 南 nam: 东南, ĐÔNG NAM!', '东 east + 南 south: 东南, SOUTH-EAST!'), does: alone('mpse') },
      { ch: '西', word: '西北', say: V('西 tây + 北 bắc: 西北, TÂY BẮC!', '西 west + 北 north: 西北, NORTH-WEST!'), does: alone('mpnw') },
      { ch: '南', word: '西南', only: PARTS.南, say: V('西 tây + 南 nam: 西南, TÂY NAM!', '西 west + 南 south: 西南, SOUTH-WEST!'), does: alone('mpsw') },
    ],
    after: V('东北, 东南, 西北, 西南: đông hay tây luôn đứng trước.', '东北, 东南, 西北, 西南: east or west always comes first.'),
  })),
  l3s31b_read: wagon(readTo({
    who: 'sandy', name: V('Nhãn dán góc phố', 'A label for a corner'), label: V('Đọc rồi dán đúng góc', 'Read and find the corner'), button: V('Dán ở đây', 'Stick it here'), words: ['东北', '东南', '西北', '西南'], row: CORNERS, next: 'l3s31b_hear1',
    say: V('Bốn cái nhãn rơi khỏi bốn góc phố. Nhãn nào ở bản đồ nào?', 'Four labels fell off the four corners. Which map does each belong to?'),
    after: V('Nhãn đã về đúng góc! Có tiếng chỉ đường ngoài cửa sổ.', 'Every label is on its corner! And somebody calls directions outside the window.'),
    notices: [
      { line: 'l3s31_go_se', words: ['东南'], need: 'se', meant: CORNER.se, said: V('Đúng phía đông nam! Nhãn tiếp theo.', 'South-east! Next label.') },
      { line: 'l3s31_stop_ne', words: ['东北'], need: 'stop', meant: CORNER.stop, said: V('Đúng nhà ga phía đông bắc! Nhãn tiếp theo.', 'The station in the north-east! Next label.') },
      { line: 'l3s31_go_sw', words: ['西南'], need: 'sw', meant: CORNER.sw, said: V('Đúng phía tây nam! Còn một nhãn.', 'South-west! One left.') },
      { line: 'l3s31_home_nw', words: ['西北'], need: 'home', meant: CORNER.home, said: V('', '') },
    ],
  })),
  l3s31b_hear1: wagon(hearFour({
    row: CORNERS, calls: CORNER_CALLS, next: 'l3s31b_ink1', name: () => SOMEBODY, stand: () => {},
    label: V('Nghe rồi tìm đúng góc', 'Listen and find the corner'), button: V('Góc này', 'This corner'), next1: V('Đúng góc đó! Nghe tiếp.', 'That corner! Listen again.'),
    say: V('Nghe kỹ cả hai chữ: đông hay tây, rồi bắc hay nam?', 'Listen to both parts: east or west, then north or south?'),
    after: V('Bốn góc, không lẫn góc nào!', 'Four corners, and not one mixed up!'),
  })),
  l3s31b_ink1: wagon(mend({
    who: 'tripitaka', words: ['东北', '东南', '西北', '西南'], trace: true, hide: true, next: 'l3s31b_glass',
    get only() { return { 南: PARTS.南 }; },
    holes: [
      { hz: '在东北边', at: 2, caption: V('ở phía đông bắc', 'in the north-east'), line: '东北' },
      { hz: '往东南走', at: 2, caption: V('đi về phía đông nam', 'go south-east'), line: '东南' },
      { hz: '在西北边', at: 1, caption: V('ở phía tây bắc', 'in the north-west'), line: '西北' },
      { hz: '往西南走', at: 1, caption: V('đi về phía tây nam', 'go south-west'), line: '西南' },
    ],
    say: i => [V('Góc bản đồ quăn lại, che mất một chữ! “Ở phía đông bắc”: 北.', 'The corners curl up and hide one character each! “In the north-east”: 北.'), V('“Đi về phía đông nam”: 南.', '“Go south-east”: 南.'), V('“Ở phía tây bắc”: 西.', '“In the north-west”: 西.'), V('“Đi về phía tây nam”: 西.', '“Go south-west”: 西.')][i],
    after: V('Góc nào cũng phẳng phiu. Giờ xem lại tấm kính!', 'All four corners lie flat. Now for that sheet of glass!'),
  })),
  l3s31b_glass: wagon(glassStep({
    next: 'l3s31b_teach2', line: 'l3s31_stop_ne', name: SELLER, label: V('Ghim nhà ga vào đúng góc', 'Pin the station to its corner'), behind: 'mpglassback', ahead: 'mpglass',
    say: V('车站在东北边. Tấm ảnh trong suốt, nhìn được từ cả hai mặt. Lật cho đúng mặt, rồi ghim nhà ga vào góc của nó!', '车站在东北边. The photograph is see-through, and has two faces. Turn it to the right one, then pin the station to its corner!'),
    after: V('Ghim chặt rồi! Đông bắc và tây bắc chỉ đổi chỗ khi bạn đứng ở mặt sau.', 'It holds! North-east and north-west only change places when you stand behind the glass.'),
    flipped: V('Mặt trước đây rồi: chữ N đã viết xuôi. Nhà ga giờ ở bên phải!', 'This is the front: the N reads the right way round. The station is on the right now!'), unflipped: V('Lại là mặt sau: chữ N viết ngược. Nhà ga nhảy sang bên trái!', 'The back again: the N is the wrong way round. The station jumps to the left!'),
    pins: [
      { id: 'west', x: -1.7, back: V('Ghim tuột ra! Nhìn chữ N kìa: nó viết ngược. Bạn đang đứng ở mặt sau.', 'The pin slips out! Look at the N: it is the wrong way round. You are behind the glass.'), front: V('Ghim tuột ra! Góc này có ngôi nhà: đây là 西北. Nhà ga ở 东北.', 'The pin slips out! This corner has a house in it: it is 西北. The station is in 东北.') },
      { id: 'east', x: 1.7, ok: true, back: V('Ghim tuột ra! Bên này chưa thấy nhà ga. Chữ N viết ngược: lật tấm kính lại đã.', 'The pin slips out! No station on this side. The N is the wrong way round: turn the glass first.'), front: V('', '') },
    ],
  })),
  l3s31b_teach2: wagon(teach({
    who: 'tripitaka', next: 'l3s31b_signs',
    list: [
      { ch: '方', word: '北方', say: V('Thêm 方, vùng đất: 北方 là cả MIỀN BẮC!', 'Add 方, a region: 北方 is the whole NORTH!'), does: alone('mpnorth') },
      { ch: '南', word: '南方', only: PARTS.南, say: V('南 nam + 方 vùng: 南方, MIỀN NAM!', '南 south + 方 region: 南方, the SOUTH!'), does: alone('mpsouth') },
      { ch: '东', word: '东方', say: V('东 đông + 方 vùng: 东方, PHƯƠNG ĐÔNG!', '东 east + 方 region: 东方, the EAST!'), does: alone('mpeast') },
    ],
    after: V('Rẽ đường thì nói 往北, còn quê quán thì nói 北方.', 'For a turn say 往北. For where people live say 北方.'),
  })),
  l3s31b_signs: wagon(impostor({
    who: 'sandy', words: ['北方', '南方', '东方'], next: 'l3s31b_hear2',
    say: V('Khách giơ biển tên quê mình. Nhìn phần tô đỏ trên bản đồ: ai cầm nhầm biển?', 'The travellers hold up the names of their homes. Look at the red part of each map: whose sign is wrong?'),
    after: V('Ai cũng cầm đúng biển! Giờ nghe họ giới thiệu nhau.', 'Everybody has the right sign! Now listen as they introduce each other.'),
    rounds: [
      { said: V('Đúng! Tuyết và mũ lông: 北方. Thêm lượt nữa.', 'Right! Snow and a fur hat: 北方. Once more.'), stands: [
        { hz: '东方', under: thing('mpeast', .9), no: V('Mặt trời mọc, bên phải tô đỏ: 东方 đúng rồi.', 'The sun rises, the right side is red: 东方 is right.'), words: ['东方'] },
        { hz: '南方', under: thing('mpnorth', .9), lies: true, truth: '北方', words: ['南方', '北方'] },
        { hz: '南方', under: thing('mpsouth', .9), no: V('Cây dừa, bên dưới tô đỏ: 南方 đúng rồi.', 'A palm tree, the bottom is red: 南方 is right.'), words: ['南方'] },
      ] },
      { said: V('Đúng! Mặt trời mọc ở 东方. Lượt cuối.', 'Right! The sun rises in the 东方. Last one.'), stands: [
        { hz: '西方', under: thing('mpeast', .9), lies: true, truth: '东方', words: ['东方'] },
        { hz: '北方', under: thing('mpnorth', .9), no: V('Tuyết rơi, bên trên tô đỏ: 北方 đúng rồi.', 'Snow, and the top is red: 北方 is right.'), words: ['北方'] },
        { hz: '南方', under: thing('mpsouth', .9), no: V('Cây dừa, bên dưới tô đỏ: 南方 đúng rồi.', 'A palm tree, the bottom is red: 南方 is right.'), words: ['南方'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '北方', under: thing('mpnorth', .9), no: V('Tuyết rơi, bên trên tô đỏ: 北方 đúng rồi.', 'Snow, and the top is red: 北方 is right.'), words: ['北方'] },
        { hz: '东方', under: thing('mpeast', .9), no: V('Mặt trời mọc, bên phải tô đỏ: 东方 đúng rồi.', 'The sun rises, the right side is red: 东方 is right.'), words: ['东方'] },
        { hz: '北方', under: thing('mpsouth', .9), lies: true, truth: '南方', words: ['北方', '南方'] },
      ] },
    ],
  })),
  l3s31b_hear2: wagon(hearFour({
    row: LANDS, calls: LAND_CALLS, next: 'l3s31b_say', name: () => SOMEBODY, stand: () => {},
    label: V('Nghe rồi tìm đúng miền', 'Listen and find the region'), button: V('Miền này', 'This region'), next1: V('Đúng miền đó! Nghe tiếp.', 'That is the region! Listen again.'),
    say: V('Ai sống ở đâu, ai từ đâu tới? Nghe rồi tới đúng miền!', 'Who lives where, and who comes from where? Listen, and go to the region!'),
    after: V('Bắc, nam, đông: bạn biết quê của mọi người rồi!', 'North, south, east: now you know where everybody is from!'),
  })),
  l3s31b_say: wagon(counted(() => { turnB = 0; }, errands(beside(askTurn), {
    who: 'wukong', words: ['往', '东南', '走', '车站', '在', '东北', '她', '来自', '南方'], whole: true, next: 'l3s31b_ink2',
    after: V('Rẽ đường thì dùng la bàn, hỏi quê thì dùng 方. Bạn dùng đúng cả hai!', 'Compass words for the turns, 方 for the homes. You had both right!'), rounds: TURN_ASKS,
  }))),
  l3s31b_ink2: wagon(mend({
    who: 'tripitaka', words: ['北方', '南方', '东方'], hide: true, next: 'l3s31b_pig',
    get only() { return { 南: PARTS.南 }; },
    holes: [
      { hz: '住在北方', at: [2, 3], caption: V('sống ở miền Bắc', 'lives in the north'), line: '北方' },
      { hz: '来自南方', at: [2, 3], caption: V('đến từ miền Nam', 'comes from the south'), line: '南方' },
      { hz: '来自东方', at: [2, 3], caption: V('đến từ phương Đông', 'comes from the East'), line: '东方' },
    ],
    say: i => [V('Ghi quê quán vào vé, từ trí nhớ! “Sống ở miền Bắc”: 北, rồi 方.', 'Write their homes on the tickets, from memory! “Lives in the north”: 北, then 方.'), V('“Đến từ miền Nam”: 南, rồi 方.', '“Comes from the south”: 南, then 方.'), V('“Đến từ phương Đông”: 东, rồi 方.', '“Comes from the East”: 东, then 方.')][i],
    after: V('Vé nào cũng có tên quê nhà.', 'Every ticket has the name of a home on it.'),
  })),
  l3s31b_pig: wagon(readable(lies({
    words: ['北方', '东方', '西南', '西北'], next: 'l3s31b_end',
    say: V('Lượt hai: tấm kính bị lật mặt, và Bát Giới đọc bản đồ từ phía sau. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: the glass is turned, and Pigsy reads the map from behind. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới đi vòng ra mặt trước. “Ơ, sao lại có hai cái nhà ga?”', 'Pigsy walks round to the front. “Hey, why are there two stations?”'),
    rounds: [
      { line: lineOf('l3s31_in_north'), honest: false, words: ['北方'], no: V('Cây dừa với nón lá, bên dưới tô đỏ: đây là 南方!', 'A palm tree and a straw hat, and the bottom is red: this is the 南方!'), scene: () => show('mpsouth', 1.4, .1) },
      { line: lineOf('l3s31_from_east'), honest: true, words: ['东方'], no: V('Mặt trời mọc, bên phải tô đỏ: 她来自东方 là đúng!', 'The sun rises, and the right is red: 她来自东方 is true!'), scene: () => show('mpeast', 1.4, .1) },
      { line: lineOf('l3s31_go_sw'), honest: true, words: ['西南'], no: V('Mũi tên chỉ giữa nam và tây: 往西南走 là đúng!', 'The arrow points between south and west: 往西南走 is true!'), scene: () => show('mpsw', 1.4, .1) },
      { line: lineOf('l3s31_home_nw'), honest: false, words: ['西北'], no: V('Ở đây ngôi nhà nằm bên phải: 东边, không phải 西北边!', 'The house is on the right here: 东边, not 西北边!'), scene: () => show('mphome', 1.4, .1) },
    ],
  }))),
  l3s31b_end: wagon({
    who: 'wukong', read: true, apart: true, next: 'l3s31c_intro', watch: () => ROOM, card: () => wonCard(MAP_B, g),
    enter: () => { show('mpglass', -3, -3.8, .85); an(-.7, -2.7, { r: .2, mood: 'cheer' }); seller(1.6, -2.6, { r: -.3, mood: 'cheer' }); place(4.9, .6); tomorrow(...MAP_B); sfx.win(); },
    say: V('Bốn góc đã ghim chặt. Trên bản đồ hiện ra những chấm đỏ, chấm nào cũng là một người! Nghỉ ở đây hay đi theo họ?', 'The four corners are pinned. Red dots appear on the map, and each of them is a person! Rest here, or follow them?'),
  }),
};

// ---- Chapter 31C: Where the dots meet -----------------------------------------------------------------------------------------------------
const TOWNS: Row = {
  live: one(0, 'mplive', 'Người này đứng trong vạch đỏ, ranh giới của thành phố: 住在这个市.', 'This one stands inside the red line, the border of the city: 住在这个市.', .95),
  map: one(1, 'mpmap', 'Đây là tấm bản đồ. Không ai nhắc tới nó.', 'This is a map. Nobody spoke of it.'),
  city: one(2, 'mpcity', 'Nhà cao tầng san sát: 城市很大.', 'Tall buildings side by side: 城市很大.', .95),
  west: one(3, 'mpwest', 'Cối xay gió, bên trái bản đồ tô đỏ: 西方.', 'A windmill, and the left of the map is red: 西方.', .95),
};
const TOWN_CALLS: Call[] = [
  { need: 'city', words: ['城市'], short: 'l3s31_big', full: 'l3s31_big_not', meant: V('这个城市很大: THÀNH PHỐ này rất lớn.', '这个城市很大: this CITY is very big.') },
  { need: 'west', words: ['西方'], short: 'l3s31_been_west', full: 'l3s31_been_west_not', meant: V('他去过西方: anh ấy từng đến PHƯƠNG TÂY.', '他去过西方: he has been to the WEST.') },
  { need: 'live', words: ['市'], short: 'l3s31_live', full: 'l3s31_live_not', meant: V('我住在这个市: mình SỐNG trong thành phố này.', '我住在这个市: I LIVE in this city.') },
];
const STREETS: Row = {
  crowd: one(0, 'mpcrowd', 'Người đứng khắp nơi: 到处都是人.', 'There are people all over: 到处都是人.', .95),
  middle: one(1, 'mpmiddle', 'Người này đứng giữa hai cái tháp: 在中间.', 'This one stands between two towers: 在中间.', .95),
  edge: one(2, 'mpedge', 'Người này đứng ngoài, bên trái hai cái tháp: 在左边.', 'This one stands outside, to the left of the towers: 在左边.', .95),
  near: one(3, 'mpnear', 'Nhà ga ở ngay cạnh nhà: 在附近.', 'The station is right next to the house: 在附近.', .95),
};
const STREET = {
  near: V('Câu này là 车站就在附近: nhà ga ở ngay GẦN ĐÂY.', 'It says 车站就在附近: the station is right NEARBY.'), crowd: V('Câu này là 到处都是人: ĐÂU ĐÂU cũng có người.', 'It says 到处都是人: people EVERYWHERE.'), middle: V('Câu này là 我在中间: mình ở GIỮA.', 'It says 我在中间: I am in the MIDDLE.'),
};
const STREET_CALLS: Call[] = [
  { need: 'middle', words: ['中间'], short: 'l3s31_middle', full: 'l3s31_middle_not', meant: STREET.middle },
  { need: 'near', words: ['附近'], short: 'l3s31_near', full: 'l3s31_near_not', meant: STREET.near },
  { need: 'crowd', words: ['到处'], short: 'l3s31_crowd', full: 'l3s31_crowd_not', meant: STREET.crowd },
];

let turnC = 0;
const askTown = (): void => { an(-3.5, .2, { r: .4, mood: turnC === 0 ? 'wave' : '' }); show((['mpnear', 'mpcity', 'mpmiddle'] as const)[turnC] ?? 'mpmiddle', 3.6, -.4, .75); };
const townAct = (_: string[], right: boolean): void => {
  clearCloth(); if (right) an(-1.6, .3, { r: .4, mood: 'cheer' }); else put('pigsy', -1.5, .3, { r: .3, mood: 'angry' });
  show(right ? (['mpnear', 'mpcity', 'mpmiddle'] as const)[turnC] : (['cat', 'buns', 'mpedge'] as const)[turnC], 1.2, 0, .95); poof(right); if (right) turnC++;
};
const TOWN_ASKS: Errand[] = [
  { slots: [['猫', '车站'], ['就在', '不在'], ['附近', '中间']], want: ['车站', '就在', '附近'], about: ['车站', '就', '附近'], line: lineOf('l3s31_near'), does: townAct,
    say: V('An An mỏi chân. Trấn an cô bé: NHÀ GA Ở NGAY GẦN ĐÂY!', 'An’s feet hurt. Cheer her up: THE STATION IS RIGHT NEARBY!'), said: V('Mấy bước là tới! An An ngẩng lên, nhà cao san sát.', 'Just a few steps! An looks up, and there are tall buildings everywhere.'),
    gag: got => told(got.join(''), `${{ 猫: 'Con mèo', 车站: 'Nhà ga' }[got[0]]} ${{ 就在: 'ở ngay', 不在: 'không ở' }[got[1]]} ${{ 附近: 'gần đây', 中间: 'chính giữa' }[got[2]]}.`, `The ${{ 猫: 'cat', 车站: 'station' }[got[0]]} is ${{ 就在: 'right', 不在: 'not' }[got[1]]} ${{ 附近: 'nearby', 中间: 'in the middle' }[got[2]]}.`, [
      V('Con mèo đang ngủ ngay trên mũ của Bát Giới. An An tìm NHÀ GA: 车站.', 'The cat is asleep on Pigsy’s hat. An needs the STATION: 车站.'), V('An An ngồi phịch xuống đất. NGAY Ở là 就在!', 'An sits down on the ground. RIGHT there is 就在!'), V('Hai cái tháp ở giữa thì có, ga thì không. GẦN ĐÂY là 附近.', 'There are two towers in the middle, and no station. NEARBY is 附近.')], got, ['车站', '就在', '附近']) },
  { slots: [['这个', '那个'], ['包子', '城市'], ['很大', '很小']], want: ['这个', '城市', '很大'], about: ['这个', '城市', '大'], line: lineOf('l3s31_big'), does: townAct,
    say: V('Tòa tháp nào cũng cao ngất ngay trước mặt. Kêu lên: THÀNH PHỐ NÀY RẤT LỚN!', 'Every tower in front of you is enormous. Say it: THIS CITY IS VERY BIG!'), said: V('Lớn thật! Mà mọi con phố đều đổ về một chỗ. An An đứng ở đâu đó giữa đám đông.', 'It really is! And all the streets run to one place. An is somewhere in the crowd.'),
    gag: got => told(got.join(''), `${{ 包子: 'Bánh bao', 城市: 'Thành phố' }[got[1]]} ${{ 这个: 'này', 那个: 'kia' }[got[0]]} rất ${{ 很大: 'lớn', 很小: 'nhỏ' }[got[2]]}.`, `${{ 这个: 'This', 那个: 'That' }[got[0]]} ${{ 包子: 'bun', 城市: 'city' }[got[1]]} is very ${{ 很大: 'big', 很小: 'small' }[got[2]]}.`, [
      V('Ai cũng quay nhìn ra cửa sổ bên kia. Thứ ngay trước mặt là 这个!', 'Everybody turns to the other window. What is right here is 这个!'), V('Bát Giới chạy đi tìm cái bánh. THÀNH PHỐ là 城市.', 'Pigsy runs off to look for the bun. A CITY is 城市.'), V('Một tòa tháp ho khẽ, vẻ phật ý. LỚN là 大.', 'One of the towers coughs, a little hurt. BIG is 大.')], got, ['这个', '城市', '很大']) },
  { slots: [['他', '我'], ['在', '不在'], ['左边', '中间']], want: ['我', '在', '中间'], about: ['我', '在', '中间'], line: lineOf('l3s31_middle'), does: townAct,
    say: V('Đám đông che mất bạn rồi. Bạn đứng giữa hai cái tháp. Gọi An An: MÌNH Ở GIỮA!', 'The crowd hides you from An. You stand between the two towers. Call: I AM IN THE MIDDLE!'),
    gag: got => told(got.join(''), `${{ 他: 'Anh ấy', 我: 'Mình' }[got[0]]} ${{ 在: 'ở', 不在: 'không ở' }[got[1]]} ${{ 左边: 'bên trái', 中间: 'giữa' }[got[2]]}.`, `${{ 他: 'He is', 我: 'I am' }[got[0]]} ${{ 在: '', 不在: 'not ' }[got[1]]}${{ 左边: 'on the left', 中间: 'in the middle' }[got[2]]}.`, [
      V('An An chạy tới ôm nhầm một ông khách. MÌNH là 我!', 'An runs up and hugs a stranger. I is 我!'), V('An An quay lưng đi hướng khác mất. Bỏ 不 đi!', 'An turns round and walks away. Drop the 不!'), V('Bên trái chỉ có Bát Giới đang vẫy mũ. Ở GIỮA là 中间.', 'On the left there is only Pigsy, waving his hat. The MIDDLE is 中间.')], got, ['我', '在', '中间']) },
];

const THREE: Record<string, Step> = {
  l3s31c_intro: wagon(halves(tell({
    who: 'villager', name: () => SOMEBODY, line: () => 'l3s31_crowd', next: 'l3s31c_teach1', watch: ROOM,
    enter: () => { fresh(); show('mpcrowd', -3, -3.7, .95); an(-.8, -2.6, { r: -.3, mood: 'wave' }); seller(1.6, -2.6, { r: -.3 }); place(4.9, .7); },
    text: () => V('Chấm đỏ nào trên bản đồ cũng là một người, và phố nào cũng có người. Họ cùng đi về một chỗ. Người bán bản đồ chưa từng vẽ chỗ ấy!', 'Every red dot on the map is a person, and every street has people on it. They are all walking to one place. The map seller never drew that place!'),
  }))),
  l3s31c_teach1: wagon(teach({
    who: 'sandy', next: 'l3s31c_signs1',
    list: [
      { ch: '西', word: '西方', say: V('Miền cuối cùng: 西 tây + 方 vùng: PHƯƠNG TÂY!', 'The last region: 西 west + 方 region: the WEST!'), does: alone('mpwest') },
      { ch: '市', word: '市', say: V('Tấm khăn 巾 treo trước chợ: 市, chợ, rồi thành THÀNH PHỐ!', 'A cloth 巾 hung out at the market: 市, a market, and then a CITY!'), does: alone('mplive') },
      { ch: '城', word: '城市', only: PARTS.城, say: V('土 đất đắp thành tường ở bên trái. Viết 成: 城市, THÀNH PHỐ!', '土, earth for the walls, is on the left. Write 成: 城市, a CITY!'), does: alone('mpcity') },
    ],
    after: V('西方 là phương Tây. 市 là một thành phố trên bản đồ, 城市 là thành phố nói chung.', '西方 is the West. 市 is a city as a district on the map, 城市 any city.'),
  })),
  l3s31c_signs1: wagon(impostor({
    who: 'sandy', words: ['西方', '城市', '市'], next: 'l3s31c_hear1',
    say: V('Người bán dán nhãn lên những bức ảnh. Nhãn nào sai?', 'The seller has labelled his pictures. Which label is wrong?'),
    after: V('Nhãn đúng hết! Giờ nghe hành khách nói.', 'All the labels are right! Now listen to the passengers.'),
    rounds: [
      { said: V('Đúng! Nhà cao san sát là 城市. Thêm lượt nữa.', 'Right! Tall buildings side by side: 城市. Once more.'), stands: [
        { hz: '车站', under: thing('mpcity', .9), lies: true, truth: '城市', words: ['城市'] },
        { hz: '西方', under: thing('mpwest', .9), no: V('Cối xay gió, bên trái tô đỏ: 西方 đúng rồi.', 'A windmill, and the left is red: 西方 is right.'), words: ['西方'] },
        { hz: '东方', under: thing('mpeast', .9), no: V('Mặt trời mọc, bên phải tô đỏ: 东方 đúng rồi.', 'The sun rises, the right is red: 东方 is right.'), words: ['西方'] },
      ] },
      { said: V('Đúng! Bên trái bản đồ là 西方. Lượt cuối.', 'Right! The left of the map is the 西方. Last one.'), stands: [
        { hz: '这个市', under: thing('mplive', .9), no: V('Trong vạch đỏ là 这个市: đúng rồi.', 'Inside the red line is 这个市: that is right.'), words: ['市'] },
        { hz: '东方', under: thing('mpwest', .9), lies: true, truth: '西方', words: ['西方'] },
        { hz: '地图', under: thing('mpmap', .9), no: V('Tấm bản đồ gấp: 地图 đúng rồi.', 'A folding map: 地图 is right.'), words: ['城市'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '西方', under: thing('mpwest', .9), no: V('Cối xay gió, bên trái tô đỏ: 西方 đúng rồi.', 'A windmill, and the left is red: 西方 is right.'), words: ['西方'] },
        { hz: '城市', under: thing('mpcity', .9), no: V('Nhà cao san sát: 城市 đúng rồi.', 'Tall buildings side by side: 城市 is right.'), words: ['城市'] },
        { hz: '机场', under: thing('mplive', .9), lies: true, truth: '市', words: ['市'] },
      ] },
    ],
  })),
  l3s31c_hear1: wagon(hearFour({
    row: TOWNS, calls: TOWN_CALLS, next: 'l3s31c_ink1', name: () => SOMEBODY, stand: () => {},
    label: V('Nghe rồi tìm đúng cảnh', 'Listen and find the picture'), button: V('Cảnh này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Mỗi chấm đỏ kể chuyện của mình. Nghe rồi tới đúng cảnh!', 'Every red dot has a story. Listen, and go to the right picture!'),
    after: V('Người ở đây, người đi xa: bạn nghe ra cả!', 'Some live here, some have been far away: you heard them all!'),
  })),
  l3s31c_ink1: wagon(mend({
    who: 'tripitaka', words: ['西方', '市', '城市'], trace: true, hide: true, next: 'l3s31c_teach2',
    get only() { return { 城: PARTS.城 }; },
    holes: [
      { hz: '去过西方', at: [2, 3], caption: V('từng đến phương Tây', 'has been to the West'), line: '西方' },
      { hz: '这个市', at: 2, caption: V('thành phố này', 'this city'), line: '市' },
      { hz: '城市很大', at: [0, 1], caption: V('thành phố rất lớn', 'the city is very big'), line: '城市' },
    ],
    say: i => [V('Dấu chân giẫm mờ hết tên trên bản đồ! “Từng đến phương Tây”: 西, rồi 方.', 'All those feet have rubbed the names off the map! “Has been to the West”: 西, then 方.'), V('“Thành phố này”: 市.', '“This city”: 市.'), V('“Thành phố rất lớn”: 城, rồi 市.', '“The city is very big”: 城, then 市.')][i],
    after: V('Ranh giới thành phố đã rõ. Giờ đi vào trong phố!', 'The border of the city is clear. Now into its streets!'),
  })),
  l3s31c_teach2: wagon(teach({
    who: 'tripitaka', next: 'l3s31c_read',
    list: [
      { ch: '附', word: '附近', only: PARTS.附, say: V('阝 gò đất ở bên trái. Viết 付 dính vào nó: 附, kề bên. Với 近 gần thành GẦN ĐÂY!', '阝, a hill, is on the left. Write 付 close to it: 附, attached. With 近, near, it is NEARBY!'), does: alone('mpnear') },
      { ch: '处', word: '到处', only: PARTS.处, say: V('到 tới + 处 chỗ nào: 到处, KHẮP NƠI!', '到 to get to + 处 any spot: 到处, EVERYWHERE!'), does: alone('mpcrowd') },
      { ch: '间', word: '中间', say: V('Mặt trời 日 lọt giữa hai cánh cửa 门: 中间, Ở GIỮA!', 'The sun 日 between two doors 门: 中间, the MIDDLE!'), does: alone('mpmiddle') },
    ],
    after: V('附近 là gần đây, 到处 là khắp nơi, 中间 là ở giữa.', '附近 is nearby, 到处 everywhere, 中间 in the middle.'),
  })),
  l3s31c_read: wagon(readTo({
    who: 'sandy', name: V('Chú thích của bản đồ', 'The key of the map'), label: V('Đọc rồi tới đúng chỗ', 'Read and go there'), button: V('Chỗ này', 'This place'), words: ['附近', '到处', '中间'], row: STREETS, next: 'l3s31c_hear2',
    say: V('Bản đồ có thêm mấy dòng chú thích. Mỗi dòng nói về cảnh nào?', 'The map has some new notes. Which picture does each one mean?'),
    after: V('Phố xá đã rõ. Tiếng người vọng tới từ mọi phía!', 'Now the streets make sense. And there are voices on every side!'),
    notices: [
      { line: 'l3s31_crowd', words: ['到处'], need: 'crowd', meant: STREET.crowd, said: V('Đúng chỗ đông người! Dòng tiếp theo.', 'People everywhere! Next note.') },
      { line: 'l3s31_near', words: ['附近'], need: 'near', meant: STREET.near, said: V('Đúng nhà ga ngay gần! Còn một dòng.', 'The station next door! One left.') },
      { line: 'l3s31_middle', words: ['中间'], need: 'middle', meant: STREET.middle, said: V('', '') },
    ],
  })),
  l3s31c_hear2: wagon(hearFour({
    row: STREETS, calls: STREET_CALLS, next: 'l3s31c_say', name: () => SOMEBODY, stand: () => {},
    label: V('Nghe rồi tìm đúng chỗ', 'Listen and find the place'), button: V('Chỗ này', 'This place'), next1: V('Đúng chỗ đó! Nghe tiếp.', 'That is the place! Listen again.'),
    say: V('Người ta gọi nhau trên phố. Nghe rồi tới đúng chỗ!', 'People call to each other in the streets. Listen, and go to the right place!'),
    after: V('Gần, giữa, khắp nơi: bạn tìm ra hết!', 'Near, middle, everywhere: you found them all!'),
  })),
  l3s31c_say: wagon(counted(() => { turnC = 0; }, errands(beside(askTown), {
    who: 'wukong', words: ['车站', '就', '附近', '这个', '城市', '大', '我', '在', '中间'], whole: true, next: 'l3s31c_ink2',
    after: V('An An tìm thấy bạn rồi! Giờ tìm chỗ các con phố gặp nhau.', 'An has found you! Now find the place where the streets meet.'), rounds: TOWN_ASKS,
  }))),
  l3s31c_ink2: wagon(mend({
    who: 'tripitaka', words: ['附近', '到处', '中间'], hide: true, next: 'l3s31c_glass',
    get only() { return { 附: PARTS.附, 处: PARTS.处, ...gaps({ 近: [0, 1, 2, 3], 到: [6, 7], 间: [3, 4, 5, 6] }) }; },
    holes: [
      { hz: '就在附近', at: [2, 3], caption: V('ở ngay gần đây', 'right nearby'), line: '附近' },
      { hz: '到处都是人', at: [0, 1], caption: V('khắp nơi là người', 'people everywhere'), line: '到处' },
      { hz: '我在中间', at: [2, 3], caption: V('mình ở giữa', 'I am in the middle'), line: '中间' },
    ],
    say: i => [V('Viết chú thích cho bản đồ mới, từ trí nhớ! “Ở ngay gần đây”: 附, rồi 近.', 'Write the key of the new map, from memory! “Right nearby”: 附, then 近.'), V('“Khắp nơi là người”: 到, rồi 处.', '“People everywhere”: 到, then 处.'), V('“Mình ở giữa”: 中, rồi 间.', '“I am in the middle”: 中, then 间.')][i],
    after: V('Bản đồ đã xong. Chỉ thiếu một cái ghim: tâm của thành phố!', 'The map is done. All it needs is one pin: the middle of the town!'),
  })),
  l3s31c_glass: wagon(glassStep({
    next: 'l3s31c_pig', line: 'l3s31_cross_middle', name: SELLER, label: V('Ghim vào chỗ các phố gặp nhau', 'Pin the place where the streets meet'), behind: 'mpdotsback', ahead: 'mpdots',
    say: V('路口在中间: ngã tư nằm giữa mọi con phố. Theo những chấm đỏ mà ghim vào đó. Nhớ xem đúng mặt kính!', '路口在中间: the crossing lies in the middle of all the streets. Follow the red dots, and pin it. Mind which side of the glass you see!'),
    after: V('Đúng rồi! Mọi con phố đều dẫn tới ngã tư này. Còn cái mũ kia thì trả Bát Giới thôi.', 'That is it! Every street leads to this crossing. And Pigsy can have his hat back.'),
    flipped: V('Mặt trước! Các chấm đỏ gặp nhau ở bên phải, trong một vòng tròn đỏ.', 'The front! The red dots meet on the right, in a red circle.'), unflipped: V('Lại là mặt sau. Vòng tròn đỏ biến mất rồi!', 'The back again. And the red circle is gone!'),
    pins: [
      { id: 'west', x: -1.8, back: V('Ghim tuột ra! Các phố gặp nhau ở đây thật, nhưng bạn đang xem mặt sau. Lật tấm kính lại!', 'The pin slips out! The streets do meet here, but you are looking at the back. Turn the glass round!'), front: V('Ở đây phố nào cũng chạy đi chỗ khác. Theo những chấm đỏ!', 'Here the streets only run away from each other. Follow the red dots!') },
      { id: 'hat', x: 0, back: V('Bụp! Cái mũ của Bát Giới thành trung tâm thành phố. Không phố nào tới đó cả!', 'Pop! Pigsy’s hat is the centre of the town now. Not one street goes there!'), front: V('Bụp! Lại là cái mũ của Bát Giới. Nó chỉ nằm giữa tấm kính thôi, đâu phải giữa các con phố!', 'Pop! Pigsy’s hat again. It is in the middle of the glass, not of the streets!') },
      { id: 'east', x: 1.8, ok: true, back: V('Bên này còn trống. Xem lại đã: đây là mặt sau tấm kính!', 'There is nothing on this side yet. Look again: this is the back of the glass!'), front: V('', '') },
    ],
  })),
  l3s31c_pig: wagon(readable(lies({
    words: ['到处', '中间', '西方', '城市'], next: 'l3s31c_film',
    say: V('Lượt hai: phố xá đổi mặt, và Bát Giới vẽ bản đồ mới quanh cái mũ của mình. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: the streets show their other face, and Pigsy draws a new map around his hat. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới đội mũ lên. Thành phố lại có trung tâm thật.', 'Pigsy puts his hat back on. The town has its real middle again.'),
    rounds: [
      { line: lineOf('l3s31_crowd'), honest: false, words: ['到处'], no: V('Ngã tư này vắng tanh, không một bóng người!', 'This crossing is empty: there is nobody at all!'), scene: () => show('mpcross', 1.4, .1) },
      { line: lineOf('l3s31_middle'), honest: false, words: ['中间'], no: V('Người này đứng ngoài, bên trái: chưa 在中间 đâu!', 'This one stands outside, on the left: not 在中间!'), scene: () => show('mpedge', 1.4, .1) },
      { line: lineOf('l3s31_been_west'), honest: true, words: ['西方'], no: V('Người này đứng bên cối xay gió, bên trái bản đồ: 去过西方 là đúng!', 'He stands by a windmill, on the left of the map: 去过西方 is true!'), scene: () => show('mpwest', 1.4, .1) },
      { line: lineOf('l3s31_big'), honest: true, words: ['城市'], no: V('Nhà cao san sát thế kia: 这个城市很大 là đúng!', 'Look at all those towers: 这个城市很大 is true!'), scene: () => show('mpcity', 1.4, .1) },
    ],
  }))),
  l3s31c_film: wagon(halves(tell({
    who: 'villager', name: () => SELLER, line: () => 'l3s31_cross_middle', next: 'l3s31c_end', watch: ROOM,
    enter: () => { hour(.8); show('mpcross', 0, -3.9, 1.3); an(-2.6, -2.4, { r: .5 }); seller(2.6, -2.4, { r: -.5, mood: 'sad' }); place(4.9, .7); sfx.good(); },
    text: () => V('Trong ảnh, phố nào cũng có người, và ai cũng đi tới ngã tư này. Người bán bản đồ soi kính lúp: dấu chân đi tới thì đầy, mà phía bên kia đường không có một dấu nào.', 'In the picture every street has people on it, and all of them walk to this crossing. The map seller takes his magnifying glass: there are footprints up to it, and not one on the far side.'),
  }))),
  l3s31c_end: wagon({
    who: 'wukong', read: true, apart: true, next: 'l3s32a_intro', watch: () => ROOM, card: () => wonCard(MAP_C, g),
    buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('l3s31a_intro') }],
    enter: () => { show('mpcross', -3, -4, 1.1); an(-.7, -2.6, { r: -.2, mood: 'cheer' }); seller(1.6, -2.6, { r: -.4, mood: 'wave' }); place(4.9, .7); tomorrow(...MAP_C); sfx.win(); later(.6, () => say(lineOf('l3s31_north_first'))); },
    say: V('Ngã tư đã được khoanh tròn đỏ. Ai cũng bước tới đó, mà chưa ai sang được bờ bên kia. Mai mình tới xem nhé!', 'The crossing is circled in red. Everybody walks up to it, and nobody has ever got across. To be continued!'),
  }),
};

for (const [steps, from] of [[ONE, 'l3s31a_intro'], [TWO, 'l3s31b_intro'], [THREE, 'l3s31c_intro']] as const) onMeadow(steps, from, V('Phía bắc ở mặt sau', 'North on the back'));
