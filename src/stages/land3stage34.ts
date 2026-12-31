// A House in a Suitcase (design/stage-34-plan.md): Stage 34, in Land 3 (HSK 3).
// Chapter 34A takes a sofa through a neighbourhood no bigger than a rug. Chapter 34B says one move in two voices, 把 and 被: turned round, the box carries Pigsy.
// Chapter 34C sweeps only what is dirty, and under the dust is the outline of a table, with the place of one plate empty.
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
import { V, g, nextRound, paint, q, solved, to, type Step, type Target } from '../play/play';
import { put, shine, show, thing } from '../play/props';
import { type Call, type Row, one } from '../play/rows';
import { FOUR, ROOM } from '../play/views';
import { clearCloth, spread, type Guest, type Thing } from '../world/picnic';
import { burst, clearProps, putBoard } from '../world/scene';
import { craft, gaps, impostor, lies, teach } from './feast';
import { readTo } from './journey';
import { at, beside } from './lost';
import { tell } from './picnic';
import { both, halves } from './school';
import { hears } from './shop';
import { hearFour } from './stop';

/** 地 as the ground, dì. The 地 of HSK 2, de, is another word (Book.key). */
export const GROUND = '地:hsk3_0089';
/** The new words of the three chapters (20 HSK 3 entries). */
export const MOVE_A = ['搬', '搬家', '房子', '屋子', '小区', '邻居', '沙发'];
export const MOVE_B = ['冰箱', '洗衣机', '放', '把', '被', '分开', '打扫'];
export const MOVE_C = ['扫', '脏', '干净', GROUND, '大小', '帮助'];

const SHE = V('Cô hàng xóm', 'The neighbour'), SOMEBODY = V('Giọng ai đó', 'Somebody’s voice');
const GOLD = [0xffc23a, 0xfff1cf, 0xff8a2a], GREY = [0x8f8aa8, 0xffffff];

/** In the house that came out of the suitcase, by day. */
const flat = (s: Step): Step => { const { enter } = s; return at('flat')(Object.assign(s, { enter: () => { hour(.3); enter?.(); } })); };
const it = (x: number, z: number, more: Partial<Guest> = {}): void => put('eater', x, z, { wears: 'new', ...more });
const she = (x: number, z: number, more: Partial<Guest> = {}): void => put('mover', x, z, more);
/** Shows one thing alone while a character is taught. */
const alone = (what: Thing, size = 1.1) => (): void => { clearCloth(); show(what, 0, -2, size); shine(); };
/** What a chapter's orders do: she is glad when it is right, and Pigsy gets it wrong. */
const acts = (turn: () => number, good: readonly Thing[], bad: readonly Thing[]) => (right: boolean, odd?: Thing): void => {
  clearCloth(); if (right) she(-1.6, .3, { r: .4, mood: 'cheer' }); else if (!odd) put('pigsy', -1.5, .3, { r: .3, mood: 'angry' });
  show(right ? good[turn()] : odd ?? bad[turn()], odd ? 0 : 1.2, 0, odd ? 1.15 : .95); poof(right);
};

// ---- Chapter 34A: The big move -----------------------------------------------------------------------------------------------------------
const LABELS: Row = {
  truck: one(0, 'mvtruck', 'Xe tải chở đồ đạc trong nhà: 搬家.', 'A van full of furniture: 搬家.', .95),
  house: one(1, 'mvhouse', 'Đây là cả ngôi nhà, nhìn từ ngoài: 房子.', 'This is a whole house, seen from outside: 房子.', .95),
  lift: one(2, 'mvlift', 'Người này đang khiêng thùng: 搬.', 'This one is carrying a box: 搬.', .95),
  room: one(3, 'mvroom', 'Đây là bên trong một căn phòng: 屋子.', 'This is the inside of a room: 屋子.', .95),
};
const LABEL = {
  truck: V('Câu này là 明天搬家: mai CHUYỂN NHÀ.', 'It says 明天搬家: we MOVE HOUSE tomorrow.'), house: V('Câu này là 房子很大: NGÔI NHÀ rất to.', 'It says 房子很大: the HOUSE is very big.'),
  lift: V('Câu này là 请帮我搬一下: giúp mình KHIÊNG một chút.', 'It says 请帮我搬一下: help me CARRY this.'), room: V('Câu này là 屋子里有人: trong PHÒNG có người.', 'It says 屋子里有人: there is somebody in the ROOM.'),
};
const LABEL_CALLS: Call[] = [
  { need: 'room', words: ['屋子'], short: 'l3s34_inside', full: 'l3s34_inside_not', meant: LABEL.room },
  { need: 'truck', words: ['搬家'], short: 'l3s34_tomorrow', full: 'l3s34_tomorrow_not', meant: LABEL.truck },
  { need: 'house', words: ['房子'], short: 'l3s34_big', full: 'l3s34_big_not', meant: LABEL.house },
  { need: 'lift', words: ['搬'], short: 'l3s34_help', full: 'l3s34_help_not', meant: LABEL.lift },
];
const STREET: Row = {
  sofa: one(0, 'mvsofa', 'Đây là ghế sofa: 沙发.', 'This is a sofa: 沙发.', .95),
  truck: one(1, 'mvtruck', 'Đây là xe tải. Không ai nhắc tới nó.', 'This is the van. Nobody spoke of it.', .9),
  blocks: one(2, 'mvblocks', 'Nhiều nhà quanh một con đường: 小区.', 'Many houses round one path: 小区.', .9),
  doors: one(3, 'mvdoors', 'Cô ấy ở ngay cửa bên cạnh: 邻居.', 'She lives behind the very next door: 邻居.', .92),
};
const STREET_CALLS: Call[] = [
  { need: 'doors', words: ['邻居'], short: 'l3s34_next', full: 'l3s34_next_not', meant: V('她是我的邻居: cô ấy là HÀNG XÓM của mình.', '她是我的邻居: she is my NEIGHBOUR.') },
  { need: 'sofa', words: ['沙发'], short: 'l3s34_sofa', full: 'l3s34_sofa_not', meant: V('请坐沙发: mời ngồi GHẾ SOFA.', '请坐沙发: please sit on the SOFA.') },
  { need: 'blocks', words: ['小区'], short: 'l3s34_area', full: 'l3s34_area_not', meant: V('这是我们的小区: đây là KHU NHÀ của chúng mình.', '这是我们的小区: this is our NEIGHBOURHOOD.') },
];

let turnA = 0;
const askMove = (): void => { she(-3.6, .2, { r: .4, mood: turnA === 0 ? 'wave' : '' }); show((['mvlift', 'mvblocks', 'mvsofa'] as const)[turnA] ?? 'mvsofa', 3.6, -.3, .72); };
const actA = acts(() => turnA, ['mvlift', 'mvblocks', 'mvsofa'], ['cat', 'mvtruck', 'mvfridge']);
const moveAct = (_: string[], right: boolean): void => { actA(right); if (right) turnA++; };
const MOVE_ASKS: Errand[] = [
  { slots: [['请', '别'], ['帮我', '帮猫'], ['搬一下', '等一下']], want: ['请', '帮我', '搬一下'], about: ['请', '帮', '搬'], line: lineOf('l3s34_help'), does: moveAct,
    say: V('Cô hàng xóm ôm cái thùng cao hơn cả đầu. Nói giúp cô: XIN GIÚP MÌNH KHIÊNG MỘT CHÚT!', 'The neighbour hugs a box taller than she is. Say it for her: PLEASE HELP ME CARRY THIS!'), said: V('Quỷ Nuốt Chữ ghé vai vào ngay! Khiêng đi đâu đây?', 'The Word-Eater puts its shoulder under it at once! But where to?'),
    gag: got => told(got.join(''), `${{ 请: 'Xin', 别: 'Đừng' }[got[0]]} giúp ${{ 帮我: 'mình', 帮猫: 'mèo' }[got[1]]} ${{ 搬一下: 'khiêng', 等一下: 'đợi' }[got[2]]} một chút.`, `${{ 请: 'Please', 别: 'Don’t' }[got[0]]} help ${{ 帮我: 'me', 帮猫: 'the cat' }[got[1]]} ${{ 搬一下: 'carry this', 等一下: 'wait a moment' }[got[2]]}.`, [
      V('Ai cũng rụt tay lại, và cái thùng rơi trúng chân Bát Giới. Nhờ vả thì dùng 请!', 'Everybody steps back, and the box lands on Pigsy’s foot. To ask nicely, use 请!'), V('Con mèo chỉ muốn được khiêng, không muốn khiêng. Giúp MÌNH là 帮我.', 'The cat wants to be carried, not to carry. Help ME is 帮我.'), V('Thế là cả nhà đứng đợi, cái thùng cũng đợi. KHIÊNG là 搬.', 'So everybody stands and waits, and so does the box. To CARRY is 搬.')], got, ['请', '帮我', '搬一下']) },
  { slots: [['这', '那'], ['不是', '是'], ['我们的小区', '我们的学校']], want: ['这', '是', '我们的小区'], about: ['这', '是', '小区'], line: lineOf('l3s34_area'), does: moveAct,
    say: V('Trên tấm thảm là cả một khu nhà tí hon, ngay dưới chân bạn. Giới thiệu đi: ĐÂY LÀ KHU NHÀ CỦA CHÚNG MÌNH!', 'On the rug, right at your feet, lies a whole tiny neighbourhood. Say it: THIS IS OUR NEIGHBOURHOOD!'), said: V('Cửa sổ tí hon sáng đèn hết. Khiêng xong rồi, mời cô nghỉ chân.', 'All the tiny windows light up. The carrying is done, so offer her a seat.'),
    gag: got => told(got.join(''), `${{ 这: 'Đây', 那: 'Kia' }[got[0]]} ${{ 是: 'là', 不是: 'không phải là' }[got[1]]} ${{ 我们的小区: 'khu nhà', 我们的学校: 'trường học' }[got[2]]} của chúng mình.`, `${{ 这: 'This', 那: 'That over there' }[got[0]]} ${{ 是: 'is', 不是: 'is not' }[got[1]]} our ${{ 我们的小区: 'neighbourhood', 我们的学校: 'school' }[got[2]]}.`, [
      V('Mọi người nhìn ra tít đằng xa. Nó ở ngay dưới chân: 这.', 'Everybody looks far away. It is right at your feet: 这.'), V('Các nhà tí hon giận dỗi đóng cửa sổ. LÀ thì chỉ cần 是.', 'The tiny houses slam their windows, offended. IS is just 是.'), V('Chuông vào học reo, ai cũng chạy đi tìm cặp. KHU NHÀ là 小区.', 'A school bell rings, and everybody runs for their bags. A NEIGHBOURHOOD is 小区.')], got, ['这', '是', '我们的小区']) },
  { slots: [['别', '请'], ['坐', '搬'], ['沙发', '冰箱']], want: ['请', '坐', '沙发'], about: ['请', '坐', '沙发'], line: lineOf('l3s34_sofa'), does: moveAct,
    say: V('Cô thở không ra hơi. Mời cô: MỜI NGỒI GHẾ SOFA!', 'She is quite out of breath. Tell her: PLEASE SIT ON THE SOFA!'),
    gag: got => told(got.join(''), `${{ 请: 'Mời', 别: 'Đừng' }[got[0]]} ${{ 坐: 'ngồi', 搬: 'khiêng' }[got[1]]} ${{ 沙发: 'ghế sofa', 冰箱: 'tủ lạnh' }[got[2]]}.`, `${{ 请: 'Please', 别: 'Don’t' }[got[0]]} ${{ 坐: 'sit on', 搬: 'carry' }[got[1]]} the ${{ 沙发: 'sofa', 冰箱: 'fridge' }[got[2]]}.`, [
      V('Cô vừa hạ người xuống đã phải bật dậy. MỜI là 请!', 'She was halfway down, and jumps up again. To invite, say 请!'), V('Cô thở dài, xắn tay áo lên khiêng tiếp. NGỒI là 坐.', 'She sighs and rolls her sleeves up again. To SIT is 坐.'), V('Cô leo lên nóc tủ lạnh ngồi, lạnh buốt! GHẾ SOFA là 沙发.', 'She climbs onto the fridge and sits there, freezing! A SOFA is 沙发.')], got, ['请', '坐', '沙发']) },
];

/** Where the sofa goes, one address after the other, and how far the little house has been pushed along the outline of the neighbourhood. */
const HOMES: Row = {
  doors: one(0, 'mvdoors', 'Đây là phòng của cô hàng xóm: 邻居的屋子.', 'This is the neighbour’s room: 邻居的屋子.', .92),
  gate: one(1, 'mvgate', 'Đây là cổng khu nhà: 小区门口.', 'This is the gate of the neighbourhood: 小区门口.', .92),
  truck: one(2, 'mvtruck', 'Đây là xe tải: 车上.', 'This is the van: 车上.', .9),
  house: one(3, 'mvhouse', 'Đây là ngôi nhà to: 大房子.', 'This is the big house: 大房子.', .95),
};
const DROPS = [
  { need: 'gate', words: ['小区', '沙发'], key: 'l3s34_to_gate', meant: V('Câu này là 搬到小区门口: tới cổng KHU NHÀ.', 'It says 搬到小区门口: to the gate of the NEIGHBOURHOOD.') },
  { need: 'doors', words: ['邻居', '屋子'], key: 'l3s34_to_next', meant: V('Câu này là 搬到邻居的屋子里: vào PHÒNG của HÀNG XÓM.', 'It says 搬到邻居的屋子里: into the NEIGHBOUR’s ROOM.') },
  { need: 'house', words: ['房子', '搬'], key: 'l3s34_to_house', meant: V('Câu này là 搬到大房子里: vào NGÔI NHÀ to.', 'It says 搬到大房子里: into the big HOUSE.') },
];
const PLANS = ['mvplana', 'mvplanb', 'mvplanc', 'mvpland'] as const;
let drop = 0;
const street = (): void => { clearCloth(); for (const s of Object.values(HOMES)) s.put(s.x); show(PLANS[drop], 0, -3.6, 1.1); };
const delivery = (): Step => {
  const s = byEar(craft, {
    who: 'villager', kind: 'T10', words: ['小区', '沙发', '邻居', '屋子', '房子', '搬'], from: [2.8, 4.8], folk: [], next: 'l3s34a_pig', watch: FOUR, enter: () => { drop = 0; street(); }, calm: () => { drop++; street(); },
    spots: Object.fromEntries(Object.entries(HOMES).map(([k, { x }]) => [k, { x, z: 1, y: 3.4, button: V('Chuyển tới đây', 'Bring it here') }])),
    say: V('Chiếc sofa phải đi theo đường vẽ trên bản đồ. Nghe địa chỉ rồi chuyển nó tới đúng nơi!', 'The sofa has to follow the line on the plan. Listen to the address, and take it to the right place!'),
    after: () => V('Sofa đã vào nhà! Ngôi nhà tí hon cũng tới cuối đường vẽ.', 'The sofa is home! And the little house has reached the end of its line.'),
    rounds: () => DROPS.map((d, r): Heard => ({
      line: hears(d.key, d.key + '_not'), need: d.need, words: d.words, win: () => { sfx.good(); if (r === DROPS.length - 1) { spread.delete(PLANS[2]); show(PLANS[3], 0, -3.6, 1.1); } },
      next: r === 0 ? V('Tới cổng rồi! Ngôi nhà tí hon nhích thêm một đoạn. Nghe địa chỉ tiếp theo.', 'At the gate! The little house moves on a bit. Listen for the next address.') : V('Cô hàng xóm ngồi thử một cái rồi gật đầu. Còn một chặng!', 'The neighbour tries it, and nods. One more stretch!'),
      wrong: id => { const m = both(HOMES[id].is, d.meant); return V(`${m.vi} Trong thang máy giờ kẹt tới hai chiếc sofa!`, `${m.en} And now two sofas are stuck in the lift!`); },
    })),
  });
  const { go } = s;
  // A wrong address: two sofas in one lift for a moment. The plan itself is not touched.
  s.go = () => go!().map(t => t.no ? { ...t, act: () => { t.act?.(); const p = PLANS[drop]; spread.delete(p); show('mvtwo', 0, -3.8, 1.15); later(2.6, () => { if (spread.delete('mvtwo')) show(p, 0, -3.6, 1.1); }); } } : t);
  return readable(Object.assign(s, { label: V('Nghe địa chỉ rồi giao hàng', 'Listen and deliver'), name: () => SHE }));
};

const ONE: Record<string, Step> = {
  l3s34a_intro: flat(halves(tell({
    who: 'villager', name: () => SHE, line: () => 'l3s34_help', next: 'l3s34a_teach1', watch: ROOM,
    enter: () => { fresh(); show('mvlift', -3.2, -3.8, .95); she(-1.2, -2.6, { r: .3, mood: 'wave' }); it(1.7, -2.5, { r: -.3 }); place(4.9, .7); },
    text: () => V('Sau tấm bình phong là cả một căn nhà, chui ra từ một chiếc vali! Cô hàng xóm đang khiêng nó đi, từng món một. “Phải y hệt hôm chụp ảnh,” cô bảo. Đến bụi cũng được đánh số!', 'Behind the screen stands a full-sized house, and it came out of a suitcase! A neighbour is carrying it out, one thing at a time. “It must look just as it did on the day of the picture,” she says. Even the dust is numbered!'),
  }))),
  l3s34a_teach1: flat(teach({
    who: 'sandy', next: 'l3s34a_read',
    list: [
      { ch: '搬', word: '搬', only: PARTS.搬, say: V('扌 bàn tay ở bên trái. Viết 舟, con thuyền chở hàng: 搬, KHIÊNG!', '扌, a hand, is on the left. Write 舟, the boat with the load: 搬, to CARRY!'), does: alone('mvlift') },
      { ch: '家', word: '搬家', only: PARTS.家, say: V('搬 khiêng + 家 nhà: 搬家, CHUYỂN NHÀ!', '搬 carry + 家 home: 搬家, to MOVE HOUSE!'), does: alone('mvtruck') },
      { ch: '房', word: '房子', only: PARTS.房, say: V('户 cánh cửa che ở trên. Viết 方: 房子, cả NGÔI NHÀ!', '户, a door, is on top. Write 方: 房子, a whole HOUSE!'), does: alone('mvhouse') },
      { ch: '屋', word: '屋子', only: PARTS.屋, say: V('尸 mái che ở trên. Viết 至, tới nơi: vào tận trong 屋子, CĂN PHÒNG!', '尸, a roof, is on top. Write 至, to arrive: now you are inside the 屋子, the ROOM!'), does: alone('mvroom') },
    ],
    after: V('房子 là ngôi nhà nhìn từ ngoài, 屋子 là căn phòng bên trong.', '房子 is the house from outside, 屋子 the room inside it.'),
  })),
  l3s34a_read: flat(readTo({
    who: 'sandy', name: V('Nhãn dán trên thùng', 'The label on a box'), label: V('Đọc nhãn rồi tới đúng chỗ', 'Read the label and go there'), button: V('Dán ở đây', 'Stick it here'), words: ['搬', '搬家', '房子', '屋子'], row: LABELS, next: 'l3s34a_hear1',
    say: V('Nhãn chuyển nhà rơi đầy sàn. Đọc từng tờ: nó thuộc về cảnh nào?', 'The moving labels are all over the floor. Read each one: which scene does it belong to?'),
    after: V('Nhãn nào chỗ nấy! Trong nhà vọng ra tiếng gọi.', 'Every label is in its place! And somebody calls from inside.'),
    notices: [
      { line: 'l3s34_tomorrow', words: ['搬家'], need: 'truck', meant: LABEL.truck, said: V('Đúng xe tải chuyển nhà! Nhãn tiếp theo.', 'The moving van it is! Next label.') },
      { line: 'l3s34_help', words: ['搬'], need: 'lift', meant: LABEL.lift, said: V('Đúng người khiêng thùng! Nhãn tiếp theo.', 'The one with the box! Next label.') },
      { line: 'l3s34_inside', words: ['屋子'], need: 'room', meant: LABEL.room, said: V('Đúng căn phòng có người! Còn một nhãn.', 'The room with somebody in it! One left.') },
      { line: 'l3s34_big', words: ['房子'], need: 'house', meant: LABEL.house, said: V('', '') },
    ],
  })),
  l3s34a_hear1: flat(hearFour({
    row: LABELS, calls: LABEL_CALLS, next: 'l3s34a_ink1', name: () => SHE, stand: () => {},
    label: V('Nghe rồi tìm đúng cảnh', 'Listen and find the scene'), button: V('Cảnh này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Cô hàng xóm gọi với ra từ sau đống thùng. Nghe rồi tới đúng cảnh!', 'The neighbour calls from behind the boxes. Listen, and go to the right scene!'),
    after: V('Khiêng, chuyển, nhà, phòng: bạn nghe ra cả!', 'Carrying, moving, house, room: you heard them all!'),
  })),
  l3s34a_ink1: flat(mend({
    who: 'tripitaka', words: ['搬', '搬家', '房子', '屋子'], trace: true, hide: true, next: 'l3s34a_teach2',
    get only() { return { 搬: PARTS.搬, 家: PARTS.家, 房: PARTS.房, 屋: PARTS.屋 }; },
    holes: [
      { hz: '帮我搬', at: 2, caption: V('giúp mình khiêng', 'help me carry'), line: '搬' },
      { hz: '明天搬家', at: 3, caption: V('mai chuyển nhà', 'moving tomorrow'), line: '搬家' },
      { hz: '房子很大', at: [0, 1], caption: V('ngôi nhà rất to', 'the house is big'), line: '房子' },
      { hz: '屋子里', at: [0, 1], caption: V('trong phòng', 'in the room'), line: '屋子' },
    ],
    say: i => [V('Giấy trắng dán đè lên cả chữ! “Giúp mình KHIÊNG”: phần 舟 của 搬.', 'The white paper has covered the words! “Help me CARRY”: the 舟 of 搬.'), V('“Mai CHUYỂN NHÀ”: 搬 khiêng cả 家 đi.', '“MOVING HOUSE tomorrow”: 搬, and what is carried is the 家.'), V('“NGÔI NHÀ rất to”: 房, rồi 子.', '“The HOUSE is big”: 房, then 子.'), V('“Trong PHÒNG”: 屋, rồi 子.', '“In the ROOM”: 屋, then 子.')][i],
    after: V('Nhãn đọc được rồi. Giờ xem khu nhà tí hon trên thảm!', 'The labels can be read again. Now for the tiny neighbourhood on the rug!'),
  })),
  l3s34a_teach2: flat(teach({
    who: 'tripitaka', next: 'l3s34a_signs',
    list: [
      { ch: '区', word: '小区', say: V('Một khung vuông vây quanh nhà cửa. 小 nhỏ + 区 khu: 小区, KHU NHÀ!', 'A frame drawn round some houses. 小 small + 区 area: 小区, a NEIGHBOURHOOD!'), does: alone('mvblocks') },
      { ch: '邻', word: '邻居', only: PARTS.邻, say: V('阝 xóm làng ở bên phải. Viết 令: 邻, ở sát bên!', '阝, a village, is on the right. Write 令: 邻, right next door!'), does: alone('mvdoors') },
      { ch: '居', word: '邻居', only: PARTS.居, say: V('尸 mái che ở trên. Viết 古: 居, ở. 邻居, HÀNG XÓM!', '尸, a roof, is on top. Write 古: 居, to live. 邻居, a NEIGHBOUR!'), does: alone('mvdoors') },
      { ch: '沙', word: '沙发', only: PARTS.沙, say: V('氵 nước ở bên trái. Viết 少: 沙, cát. Nhưng 沙发 chỉ là tiếng “SOFA”!', '氵, water, is on the left. Write 少: 沙, sand. But 沙发 just sounds like “SOFA”!'), does: alone('mvsofa') },
    ],
    after: V('小区 là khu nhà, 邻居 là hàng xóm, 沙发 là ghế sofa.', '小区 is a neighbourhood, 邻居 a neighbour, 沙发 a sofa.'),
  })),
  l3s34a_signs: flat(impostor({
    who: 'sandy', words: ['小区', '邻居', '沙发', '房子'], next: 'l3s34a_hear2',
    say: V('Ba tấm biển dán vội, một tấm dán nhầm. Tấm nào?', 'Three signs put up in a hurry, and one is in the wrong place. Which?'),
    after: V('Biển đúng hết! Giờ nghe xem hàng xóm nói gì.', 'All the signs are right! Now hear what the neighbours say.'),
    rounds: [
      { said: V('Đúng! Ở ngay cửa bên cạnh là 邻居. Thêm lượt nữa.', 'Right! Behind the very next door: 邻居. Once more.'), stands: [
        { hz: '沙发', under: thing('mvsofa', .95), no: V('Ghế sofa êm ái: 沙发 đúng rồi.', 'A soft sofa: 沙发 is right.'), words: ['沙发'] },
        { hz: '老师', under: thing('mvdoors', .92), lies: true, truth: '邻居', words: ['邻居'] },
        { hz: '小区', under: thing('mvblocks', .9), no: V('Nhiều nhà quanh một con đường: 小区 đúng rồi.', 'Many houses round one path: 小区 is right.'), words: ['小区'] },
      ] },
      { said: V('Đúng! Cả một khu có nhiều nhà là 小区. Lượt cuối.', 'Right! A whole area of houses: 小区. Last one.'), stands: [
        { hz: '邻居', under: thing('mvblocks', .9), lies: true, truth: '小区', words: ['邻居', '小区'] },
        { hz: '房子', under: thing('mvhouse', .95), no: V('Một ngôi nhà nhìn từ ngoài: 房子 đúng rồi.', 'A house from outside: 房子 is right.'), words: ['房子'] },
        { hz: '沙发', under: thing('mvsofa', .95), no: V('Ghế sofa êm ái: 沙发 đúng rồi.', 'A soft sofa: 沙发 is right.'), words: ['沙发'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '小区', under: thing('mvblocks', .9), no: V('Nhiều nhà quanh một con đường: 小区 đúng rồi.', 'Many houses round one path: 小区 is right.'), words: ['小区'] },
        { hz: '邻居', under: thing('mvdoors', .92), no: V('Cô ấy ở ngay cửa bên cạnh: 邻居 đúng rồi.', 'She lives behind the very next door: 邻居 is right.'), words: ['邻居'] },
        { hz: '桌子', under: thing('mvsofa', .95), lies: true, truth: '沙发', words: ['沙发'] },
      ] },
    ],
  })),
  l3s34a_hear2: flat(hearFour({
    row: STREET, calls: STREET_CALLS, next: 'l3s34a_say', name: () => SOMEBODY, stand: () => {},
    label: V('Nghe rồi tìm đúng cảnh', 'Listen and find the scene'), button: V('Cảnh này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Hàng xóm ló đầu ra cửa sổ, nói chuyện râm ran. Nghe rồi tới đó!', 'The neighbours lean out of their windows and chat. Listen, and go there!'),
    after: V('Khu nhà nào, hàng xóm nào, ghế nào: rõ cả!', 'Which houses, which neighbour, which seat: all clear!'),
  })),
  l3s34a_say: flat(counted(() => { turnA = 0; }, errands(beside(askMove), {
    who: 'wukong', words: ['请', '帮', '搬', '这', '是', '小区', '坐', '沙发'], whole: true, next: 'l3s34a_ink2',
    after: V('Cô ngồi phịch xuống sofa. “Ơ, mà cái ghế này để đâu nhỉ?”', 'She drops onto the sofa. “Now, where does this thing go?”'), rounds: MOVE_ASKS,
  }))),
  l3s34a_ink2: flat(mend({
    who: 'tripitaka', words: ['小区', '邻居', '沙发'], hide: true, next: 'l3s34a_drop',
    get only() { return { 邻: PARTS.邻, 居: PARTS.居, 沙: PARTS.沙, ...gaps({ 区: [1, 2] }) }; },
    holes: [
      { hz: '我们的小区', at: [3, 4], caption: V('khu nhà của chúng mình', 'our neighbourhood'), line: '小区' },
      { hz: '我的邻居', at: [2, 3], caption: V('hàng xóm của mình', 'my neighbour'), line: '邻居' },
      { hz: '坐沙发', at: [1, 2], caption: V('ngồi ghế sofa', 'sit on the sofa'), line: '沙发' },
    ],
    say: i => [V('Viết địa chỉ giao hàng, từ trí nhớ! “KHU NHÀ của chúng mình”: 小, rồi 区.', 'Write the address, from memory! “Our NEIGHBOURHOOD”: 小, then 区.'), V('“HÀNG XÓM của mình”: 邻, rồi 居.', '“My NEIGHBOUR”: 邻, then 居.'), V('“Ngồi GHẾ SOFA”: 沙, rồi 发.', '“Sit on the SOFA”: 沙, then 发.')][i],
    after: V('Địa chỉ xong rồi. Giao sofa thôi!', 'The address is written. Time to deliver a sofa!'),
  })),
  l3s34a_drop: flat(delivery()),
  l3s34a_pig: flat(readable(lies({
    words: ['房子', '沙发', '小区', '搬家'], next: 'l3s34a_end',
    say: V('Lượt hai: đồ đạc đã đổi chỗ, và Bát Giới đọc danh sách. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: things have changed places, and Pigsy reads the list. If it fits, walk to 对. If not, to 不对!'),
    after: V('Danh sách của Bát Giới chỉ còn một dòng: “ăn trưa”.', 'There is one line left on Pigsy’s list: “lunch”.'),
    rounds: [
      { line: lineOf('l3s34_big'), honest: true, words: ['房子'], no: V('Ngôi nhà to sừng sững kia: 房子很大 là đúng!', 'Look at the size of that house: 房子很大 is true!'), scene: () => show('mvhouse', 1.4, .1) },
      { line: lineOf('l3s34_is_sofa'), honest: false, words: ['沙发'], no: V('Đây là tủ lạnh, ngồi lên thì buốt lắm: không phải 沙发!', 'This is a fridge, and a very cold seat: it is no 沙发!'), scene: () => show('mvfridge', 1.4, .1) },
      { line: lineOf('l3s34_tomorrow'), honest: true, words: ['搬家'], no: V('Xe đã chất đầy đồ đạc rồi: 明天搬家 là đúng!', 'The van is packed already: 明天搬家 is true!'), scene: () => show('mvtruck', 1.4, .1) },
      { line: lineOf('l3s34_area'), honest: false, words: ['小区'], no: V('Chỉ có mỗi chiếc sofa, làm gì có 小区!', 'There is only a sofa here, and no 小区!'), scene: () => show('mvsofa', 1.4, .1) },
    ],
  }))),
  l3s34a_end: flat({
    who: 'wukong', read: true, apart: true, next: 'l3s34b_intro', watch: () => ROOM, card: () => wonCard(MOVE_A, g),
    enter: () => { show('mvsofa', -3.1, -3.7, .95); she(-.9, -2.7, { r: .3, mood: 'cheer' }); it(1.6, -2.6, { r: -.3, mood: 'cheer' }); place(4.9, .6); tomorrow(...MOVE_A); sfx.win(); },
    say: V('Sofa đã về đúng chỗ! Nhưng một chiếc thùng vừa… tự biến mất. Nghỉ ở đây hay đi tìm xem ai khiêng nó?', 'The sofa is home! But a box has just… gone. Rest here, or find out who moved it?'),
  }),
};

// ---- Chapter 34B: Who moved the box ------------------------------------------------------------------------------------------------------
const KITCHEN: Row = {
  open: one(0, 'mvopen', 'Người này đang mở cửa: 把门打开.', 'This one is opening a door: 把门打开.', .95),
  washer: one(1, 'mvwasher', 'Đây là máy giặt: 洗衣机.', 'This is a washing machine: 洗衣机.'),
  put: one(2, 'mvput', 'Cái thùng đang được đặt vào vòng đỏ: 放.', 'The box is being put down in the red ring: 放.', .95),
  fridge: one(3, 'mvfridge', 'Đây là tủ lạnh: 冰箱.', 'This is a fridge: 冰箱.'),
};
const COOK = {
  fridge: V('Câu này là 牛奶在冰箱里: sữa ở trong TỦ LẠNH.', 'It says 牛奶在冰箱里: the milk is in the FRIDGE.'), washer: V('Câu này là 洗衣机在哪儿: MÁY GIẶT ở đâu?', 'It says 洗衣机在哪儿: where is the WASHING MACHINE?'),
  put: V('Câu này là 请放在这儿: xin ĐẶT ở đây.', 'It says 请放在这儿: please PUT it here.'), open: V('Câu này là 请把门打开: xin mở cửa ra.', 'It says 请把门打开: please open the door.'),
};
const COOK_CALLS: Call[] = [
  { need: 'put', words: ['放'], short: 'l3s34_put', full: 'l3s34_put_not', meant: COOK.put },
  { need: 'fridge', words: ['冰箱'], short: 'l3s34_milk', full: 'l3s34_milk_not', meant: COOK.fridge },
  { need: 'open', words: ['把'], short: 'l3s34_open', full: 'l3s34_open_not', meant: COOK.open },
  { need: 'washer', words: ['洗衣机'], short: 'l3s34_washer', full: 'l3s34_washer_not', meant: COOK.washer },
];
const PILES: Row = {
  apart: one(0, 'mvapart', 'Hai cái túi ở hai bên tấm vách: 分开.', 'Two bags, one on either side of a board: 分开.', .9),
  fridge: one(1, 'mvfridge', 'Đây là tủ lạnh. Không ai nhắc tới nó.', 'This is the fridge. Nobody spoke of it.', .95),
  taken: one(2, 'mvtaken', 'Anh ấy khiêng thùng đi, chỉ còn vết đỏ dưới sàn: 被他搬走了.', 'He walks off with the box, and only its red mark is left: 被他搬走了.', .95),
  clean: one(3, 'mvclean', 'Người này đang lau dọn: 打扫.', 'This one is cleaning up: 打扫.', .95),
};
const PILE_CALLS: Call[] = [
  { need: 'taken', words: ['被'], short: 'l3s34_taken', full: 'l3s34_taken_not', meant: V('箱子被他搬走了: chiếc hòm BỊ anh ấy khiêng đi rồi.', '箱子被他搬走了: the case was carried away BY him.') },
  { need: 'clean', words: ['打扫'], short: 'l3s34_clean', full: 'l3s34_clean_not', meant: V('我来打扫: để mình DỌN DẸP.', '我来打扫: I will CLEAN UP.') },
  { need: 'apart', words: ['分开'], short: 'l3s34_apart', full: 'l3s34_apart_not', meant: V('两个包要分开: hai cái túi phải TÁCH RA.', '两个包要分开: the two bags must be kept APART.') },
];

let turnB = 0;
const askBox = (): void => { she(-3.6, .2, { r: .4, mood: turnB === 1 ? 'sad' : '' }); show((['mvput', 'mvtaken', 'mvtogether'] as const)[turnB] ?? 'mvapart', 3.6, -.3, .75); };
const actB = acts(() => turnB, ['mvput', 'mvtaken', 'mvapart'], ['cat', 'mvtruck', 'mvtogether']);
/** Turned round, the box sprouts legs and carries Pigsy off. */
const boxAct = (got: string[], right: boolean): void => { actB(right, got[1] === '被箱子' ? 'mvwalks' : undefined); if (right) turnB++; };
const BOX_ASKS: Errand[] = [
  { slots: [['请把', '别把'], ['箱子', '猫'], ['放在桌子上', '放在门口']], want: ['请把', '箱子', '放在门口'], about: ['把', '箱子', '放'], line: lineOf('l3s34_door'), does: boxAct,
    say: V('Cô hàng xóm chỉ ra cửa. Nói với Bát Giới: HÃY ĐẶT CHIẾC HÒM Ở CỬA!', 'The neighbour points at the door. Tell Pigsy: PLEASE PUT THE CASE BY THE DOOR!'), said: V('Hòm đã ở cửa… Ơ, mới quay đi một cái, nó đâu rồi?', 'The case is by the door… But look away for a moment, and where is it?'),
    gag: got => told(got.join(''), `${{ 请把: 'Hãy', 别把: 'Đừng' }[got[0]]} đặt ${{ 箱子: 'chiếc hòm', 猫: 'con mèo' }[got[1]]} ${{ 放在门口: 'ở cửa', 放在桌子上: 'lên bàn' }[got[2]]}.`, `${{ 请把: 'Please', 别把: 'Don’t' }[got[0]]} put the ${{ 箱子: 'case', 猫: 'cat' }[got[1]]} ${{ 放在门口: 'by the door', 放在桌子上: 'on the table' }[got[2]]}.`, [
      V('Bát Giới vui vẻ thả tay ra, và nằm nghỉ luôn. Nhờ thì nói 请把!', 'Pigsy gladly lets go, and lies down for a rest. To ask for it, say 请把!'), V('Con mèo được đặt xuống rất trang trọng, rồi bỏ đi. CHIẾC HÒM là 箱子.', 'The cat is put down with great ceremony, and walks off. The CASE is 箱子.'), V('Rắc! Cái bàn oằn xuống tận sàn. Ở CỬA là 门口.', 'Crack! The table bends right down to the floor. BY THE DOOR is 门口.')], got, ['请把', '箱子', '放在门口']) },
  { slots: [['箱子', '猫'], ['被箱子', '被他'], ['搬走了', '打开了']], want: ['箱子', '被他', '搬走了'], about: ['箱子', '被', '搬'], line: lineOf('l3s34_taken'), does: boxAct,
    say: V('Chỉ còn vết đỏ dưới sàn! Có người khiêng nó đi. Báo với cô: CHIẾC HÒM BỊ ANH ẤY KHIÊNG ĐI RỒI!', 'Only its red mark is left! Somebody has walked off with it. Tell her: THE CASE WAS CARRIED AWAY BY HIM!'), said: V('Anh thợ quay lại, đỏ mặt. Anh tưởng phải đem đi! Còn hai cái túi này nữa.', 'The mover comes back, blushing. He thought it had to go! And then there are these two bags.'),
    gag: got => told(got.join(''), `${{ 箱子: 'Chiếc hòm', 猫: 'Con mèo' }[got[0]]} bị ${{ 被他: 'anh ấy', 被箱子: 'chiếc hòm' }[got[1]]} ${{ 搬走了: 'khiêng đi rồi', 打开了: 'mở ra rồi' }[got[2]]}.`, `The ${{ 箱子: 'case', 猫: 'cat' }[got[0]]} was ${{ 搬走了: 'carried away', 打开了: 'opened' }[got[2]]} by ${{ 被他: 'him', 被箱子: 'the case' }[got[1]]}.`, [
      V('Con mèo vẫn ngồi đây, đang liếm chân. Thứ biến mất là 箱子!', 'The cat is still here, washing a paw. What is gone is the 箱子!'), V('Chiếc thùng mọc chân, cõng luôn Bát Giới chạy một vòng! Người khiêng là ANH ẤY: 被他.', 'The box sprouts legs and trots off with Pigsy on top! The one who carried it was HIM: 被他.'), V('Mở thì nó vẫn ở đây chứ! KHIÊNG ĐI là 搬走.', 'If it were only open, it would still be here! CARRIED AWAY is 搬走.')], got, ['箱子', '被他', '搬走了']) },
  { slots: [['两个包', '两个人'], ['不要', '要'], ['分开', '打扫']], want: ['两个包', '要', '分开'], about: ['包', '要', '分开'], line: lineOf('l3s34_apart'), does: boxAct,
    say: V('Một túi đã gói, một túi chưa, mà bị buộc chung! Nói: HAI CÁI TÚI PHẢI TÁCH RA!', 'One bag is packed, the other is not, and they are tied together! Say: THE TWO BAGS MUST BE KEPT APART!'),
    gag: got => told(got.join(''), `Hai ${{ 两个包: 'cái túi', 两个人: 'người' }[got[0]]} ${{ 要: 'phải', 不要: 'đừng' }[got[1]]} ${{ 分开: 'tách ra', 打扫: 'dọn dẹp' }[got[2]]}.`, `The two ${{ 两个包: 'bags', 两个人: 'people' }[got[0]]} ${{ 要: 'must', 不要: 'must not' }[got[1]]} ${{ 分开: 'be kept apart', 打扫: 'clean up' }[got[2]]}.`, [
      V('Ngộ Không và Bát Giới đi về hai góc nhà. Đang nói về hai cái TÚI: 包!', 'Wukong and Pigsy walk off to two corners. It is about the two BAGS: 包!'), V('Sợi dây càng thít chặt hơn. PHẢI là 要.', 'The rope pulls even tighter. MUST is 要.'), V('Hai cái túi nhìn cái chổi, chẳng hiểu gì. TÁCH RA là 分开.', 'The two bags look at the broom and do not understand. KEEP APART is 分开.')], got, ['两个包', '要', '分开']) },
];

/** One move in both voices: who does it stays the same, and so does what it is done to. Only the word between them decides. */
const VOICES: { start: string; end: string; want: string; line: string; right: Thing; wrong: Thing; said: Both; oops: Both }[] = [
  { start: '他', end: '箱子搬走了', want: '把', line: 'l3s34_he_took', right: 'mvtaken', wrong: 'mvwalks', said: V('他把箱子搬走了: anh ấy đứng trước, anh ấy khiêng. Giờ nói lại chuyện đó, nhưng chiếc hòm đứng trước!', '他把箱子搬走了: he comes first, and he carries. Now tell the same story with the case first!'), oops: V('他被箱子搬走了: “Anh ấy bị chiếc hòm khiêng đi.” Chiếc thùng mọc chân, cõng luôn Bát Giới!', '他被箱子搬走了: “He was carried away by the case.” The box sprouts legs and carries Pigsy off!') },
  { start: '箱子', end: '他搬走了', want: '被', line: 'l3s34_taken', right: 'mvtaken', wrong: 'mvwalks', said: V('箱子被他搬走了: vẫn anh ấy khiêng, nhưng nói từ phía chiếc hòm. Tới cánh cửa nào!', '箱子被他搬走了: he still does the carrying, but it is told from the side of the case. Now the door!'), oops: V('箱子把他搬走了: “Chiếc hòm khiêng anh ấy đi.” Nó mọc chân thật kìa, cõng luôn Bát Giới!', '箱子把他搬走了: “The case carried him away.” And so it does, on its own legs, with Pigsy on top!') },
  { start: '门', end: '他打开了', want: '被', line: 'l3s34_opened', right: 'mvopened', wrong: 'mvbites', said: V('门被他打开了: cánh cửa BỊ anh ấy mở. Câu cuối, anh ấy đứng trước.', '门被他打开了: the door was opened BY him. Last one, with him first.'), oops: V('门把他打开了: “Cánh cửa mở anh ấy ra.” Nó mọc tay, mở toang bụng Bát Giới: toàn bánh bao!', '门把他打开了: “The door opened him.” It grows arms and opens Pigsy like a cupboard: nothing but buns!') },
  { start: '他', end: '门打开了', want: '把', line: 'l3s34_he_opened', right: 'mvopened', wrong: 'mvbites', said: V('', ''), oops: V('他被门打开了: “Anh ấy bị cánh cửa mở ra.” Nó mọc tay, mở toang bụng Bát Giới: toàn bánh bao!', '他被门打开了: “He was opened by the door.” It grows arms and opens Pigsy like a cupboard: nothing but buns!') },
];
const SIGNS = [['把', '放', '被'], ['被', '把', '放'], ['放', '把', '被'], ['把', '被', '放']], SIGN_X = [-.9, 1.8, 4.5];
const voices = (): Step => {
  let r = 0, still = false;
  const lay = (): void => { clearCloth(); clearProps(); q.gone = []; const v = VOICES[r]; show(v.right, -3.7, .1, 1.25); SIGNS[r].forEach((hz, i) => putBoard(i, { hz }, SIGN_X[i], -.1, SIGN_X[i], 9)); };
  const act = (what: Thing): void => { clearCloth(); clearProps(); show(what, 0, -1.6, 1.4); };
  const back = (): void => { still = false; lay(); place(-1.9, 4.8); q.look = 0; paint(); };
  const target = (hz: string, i: number): Target => {
    const v = VOICES[r], here = { x: SIGN_X[i], z: .9, reach: 1.3, y: 3.2, id: hz, words: [v.want], button: V('Đặt chữ này vào giữa', 'Put this one in the middle') };
    if (hz !== v.want) return { ...here, no: hz === '放' ? V(`${v.start}放${v.end}: 放 là ĐẶT xuống. Ở đây chẳng ai đặt gì cả!`, `${v.start}放${v.end}: 放 is to PUT down. Nobody puts anything down here!`) : v.oops, act: () => { still = true; act(hz === '放' ? 'mvput' : v.wrong); burst(0, 1.4, -1.4, 24, GREY); later(3, back); } };
    return { ...here, act: () => {
      act(v.right); burst(0, 1.6, -1.4, 34, GOLD); if (r === VOICES.length - 1) { solved(lineOf(v.line)); return; }
      still = true; nextRound(v.said); say(lineOf(v.line)); q.t = -3.2; later(3.2, () => { r++; back(); });
    } };
  };
  return {
    who: 'sandy', name: () => V('Ai làm gì ai?', 'Who does what to whom?'), label: V('Chọn 把 hay 被', 'Choose 把 or 被'), kind: 'T6', words: ['把', '被'], next: 'l3s34b_pig', apart: true, watch: () => FOUR, at: () => ({ x: 0, z: 1 }),
    get line() { return lineOf(VOICES[r].line); },
    get film() { return q.done ? undefined : () => ({ zh: [`${VOICES[r].start}□${VOICES[r].end}。`], open: false }); },
    say: () => VOICES[r].start === '他' ? V('Nhìn xem ANH ẤY vừa làm gì. Câu này bắt đầu từ NGƯỜI LÀM. Chữ nào đứng giữa?', 'Look at what HE has just done. This sentence starts with the one who DOES it. Which word goes in the middle?') : V('Vẫn là việc ấy, nhưng câu này bắt đầu từ MÓN ĐỒ. Chữ nào đứng giữa?', 'What he did is the same, but this sentence starts with the THING. Which word goes in the middle?'),
    after: V('把: người làm đứng trước. 被: món đồ đứng trước, bị làm gì. Chuyện thì vẫn một!', '把: the one who does it comes first. 被: the thing comes first, and something is done to it. The story is the same!'),
    enter: () => { r = 0; back(); }, go: () => still ? [] : SIGNS[r].map(target),
  };
};

const TWO: Record<string, Step> = {
  l3s34b_intro: flat(halves(tell({
    who: 'villager', name: () => SHE, line: () => 'l3s34_door', next: 'l3s34b_teach1', watch: ROOM,
    enter: () => { fresh(); show('mvput', -3.2, -3.8, .95); she(-1.1, -2.6, { r: .3, mood: 'wave' }); it(1.7, -2.5, { r: -.3 }); place(4.9, .7); },
    text: () => V('Cô hàng xóm chia đồ làm hai đống: đã gói và chưa gói. Nhưng cứ quay lưng là lại thiếu một thùng. Ai khiêng nó đi? Hay là… nó khiêng ai đi?', 'The neighbour sorts her things into two piles: packed and unpacked. But whenever she turns her back, a box is missing. Who has carried it off? Or… whom has it carried off?'),
  }))),
  l3s34b_teach1: flat(teach({
    who: 'sandy', next: 'l3s34b_read',
    list: [
      { ch: '冰', word: '冰箱', say: V('冫 hai mảnh băng, rồi 水 nước: 冰, băng. Thêm 箱 cái hòm: TỦ LẠNH!', '冫, two bits of ice, then 水, water: 冰, ice. With 箱, a box: a FRIDGE!'), does: alone('mvfridge') },
      { ch: '洗', word: '洗衣机', only: PARTS.洗, say: V('氵 nước ở bên trái. Viết 先: 洗, rửa. 衣 áo, 机 máy: MÁY GIẶT!', '氵, water, is on the left. Write 先: 洗, to wash. 衣 clothes, 机 machine: a WASHING MACHINE!'), does: alone('mvwasher') },
      { ch: '放', word: '放', only: PARTS.放, say: V('方 ở bên trái. Viết 攵, bàn tay làm việc: 放, ĐẶT xuống!', '方 is on the left. Write 攵, a hand at work: 放, to PUT down!'), does: alone('mvput') },
      { ch: '把', word: '把', only: PARTS.把, say: V('扌 bàn tay ở bên trái. Viết 巴: 把 nắm lấy món đồ trước, rồi mới nói LÀM GÌ với nó!', '扌, a hand, is on the left. Write 巴: 把 takes hold of the thing first, and then says WHAT HAPPENS to it!'), does: alone('mvopen') },
    ],
    after: V('把门打开: nắm lấy cánh cửa, rồi mở. 把箱子放在门口: nắm lấy hòm, rồi đặt.', '把门打开: take the door, then open it. 把箱子放在门口: take the case, then put it down.'),
  })),
  l3s34b_read: flat(readTo({
    who: 'sandy', name: V('Giấy dán trên tường', 'A note on the wall'), label: V('Đọc rồi tới đúng chỗ', 'Read and go there'), button: V('Dán ở đây', 'Stick it here'), words: ['冰箱', '洗衣机', '放', '把'], row: KITCHEN, next: 'l3s34b_hear1',
    say: V('Cô dán giấy nhắn khắp bếp. Đọc từng tờ rồi dán vào đúng chỗ!', 'Her notes hang all over the kitchen. Read each one, and stick it where it belongs!'),
    after: V('Bếp gọn hẳn ra! Mấy anh thợ bắt đầu hỏi.', 'The kitchen is in order! And the movers start asking.'),
    notices: [
      { line: 'l3s34_milk', words: ['冰箱'], need: 'fridge', meant: COOK.fridge, said: V('Đúng tủ lạnh! Tờ tiếp theo.', 'The fridge! Next note.') },
      { line: 'l3s34_open', words: ['把'], need: 'open', meant: COOK.open, said: V('Đúng người đang mở cửa! Tờ tiếp theo.', 'The one at the door! Next note.') },
      { line: 'l3s34_washer', words: ['洗衣机'], need: 'washer', meant: COOK.washer, said: V('Đúng máy giặt! Còn một tờ.', 'The washing machine! One left.') },
      { line: 'l3s34_put', words: ['放'], need: 'put', meant: COOK.put, said: V('', '') },
    ],
  })),
  l3s34b_hear1: flat(hearFour({
    row: KITCHEN, calls: COOK_CALLS, next: 'l3s34b_ink1', name: () => SHE, stand: () => {},
    label: V('Nghe rồi tìm đúng chỗ', 'Listen and find it'), button: V('Chỗ này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Cô hàng xóm chỉ huy từ trên nóc tủ. Nghe rồi tới đúng chỗ!', 'The neighbour gives orders from the top of a cupboard. Listen, and go to the right place!'),
    after: V('Mở gì, đặt đâu, máy nào: bạn nghe ra hết!', 'What to open, where to put it, which machine: you heard it all!'),
  })),
  l3s34b_ink1: flat(mend({
    who: 'tripitaka', words: ['冰箱', '洗衣机', '放', '把'], trace: true, hide: true, next: 'l3s34b_teach2',
    get only() { return { 洗: PARTS.洗, 放: PARTS.放, 把: PARTS.把, ...gaps({ 冰: [2, 3, 4, 5], 机: [4, 5] }) }; },
    holes: [
      { hz: '在冰箱里', at: 1, caption: V('trong tủ lạnh', 'in the fridge'), line: '冰箱' },
      { hz: '洗衣机', at: [0, 2], caption: V('máy giặt', 'washing machine'), line: '洗衣机' },
      { hz: '放在这儿', at: 0, caption: V('đặt ở đây', 'put it here'), line: '放' },
      { hz: '把门打开', at: 0, caption: V('mở cửa ra', 'open the door'), line: '把' },
    ],
    say: i => [V('Nước đá chảy làm nhòe chữ! “Trong TỦ LẠNH”: chữ 冰, băng.', 'Melting ice has blurred the words! “In the FRIDGE”: 冰, the ice.'), V('“MÁY GIẶT”: 洗 rửa, rồi 机 máy.', '“WASHING MACHINE”: 洗, to wash, then 机, the machine.'), V('“ĐẶT ở đây”: 放.', '“PUT it here”: 放.'), V('“Mở cửa ra”: chữ 把 nắm lấy cánh cửa.', '“Open the door”: the 把 that takes hold of the door.')][i],
    after: V('Giấy nhắn rõ rồi. Còn chiếc thùng mất tích thì sao?', 'The notes are clear. But what about the missing box?'),
  })),
  l3s34b_teach2: flat(teach({
    who: 'tripitaka', next: 'l3s34b_signs',
    list: [
      { ch: '被', word: '被', only: PARTS.被, say: V('衤 tấm áo ở bên trái. Viết 皮: 被, món đồ đứng trước và BỊ ai đó làm gì!', '衤, clothes, is on the left. Write 皮: 被, the thing comes first, and something is done to it BY somebody!'), does: alone('mvtaken') },
      { ch: '分', word: '分开', say: V('八 chia đôi, 刀 con dao: 分, chia. 分开, TÁCH RA!', '八, split in two, and 刀, a knife: 分, to divide. 分开, to KEEP APART!'), does: alone('mvapart') },
      { ch: '打', word: '打扫', say: V('扌 bàn tay + 丁: 打, ra tay làm.', '扌, a hand, + 丁: 打, to set to work.'), does: alone('mvclean') },
      { ch: '扫', word: '打扫', only: PARTS.扫, say: V('Lại 扌 bàn tay. Viết 彐, cái chổi: 打扫, DỌN DẸP!', '扌, a hand, once more. Write 彐, the broom: 打扫, to CLEAN UP!'), does: alone('mvclean') },
    ],
    after: V('他把箱子搬走了, 箱子被他搬走了: một chuyện, hai cách nói.', '他把箱子搬走了, 箱子被他搬走了: one story, told two ways.'),
  })),
  l3s34b_signs: flat(impostor({
    who: 'sandy', words: ['被', '分开', '打扫'], next: 'l3s34b_hear2',
    say: V('Cô dán biển cho từng đống đồ, mà dán nhầm một tấm. Tấm nào?', 'She has put a sign on every pile, and one of them is wrong. Which?'),
    after: V('Đống nào biển nấy! Giờ nghe xem chuyện gì đã xảy ra.', 'Every pile has its sign! Now hear what has happened.'),
    rounds: [
      { said: V('Đúng! Chiếc thùng bị anh ấy khiêng đi: 被他搬走了. Thêm lượt nữa.', 'Right! The box was carried away by him: 被他搬走了. Once more.'), stands: [
        { hz: '分开', under: thing('mvapart', .9), no: V('Mỗi túi một bên: 分开 đúng rồi.', 'One bag on either side: 分开 is right.'), words: ['分开'] },
        { hz: '打扫', under: thing('mvclean', .95), no: V('Lau dọn sáng bóng: 打扫 đúng rồi.', 'Cleaning until it shines: 打扫 is right.'), words: ['打扫'] },
        { hz: '在门口', under: thing('mvtaken', .95), lies: true, truth: '被他搬走了', said: lineOf('l3s34_taken'), words: ['被'] },
      ] },
      { said: V('Đúng! Hai túi đang ở hai bên: 分开. Lượt cuối.', 'Right! The two bags are on two sides: 分开. Last one.'), stands: [
        { hz: '一起', under: thing('mvapart', .9), lies: true, truth: '分开', words: ['分开'] },
        { hz: '被他打开', under: thing('mvopened', .95), no: V('Cửa mở toang, anh ấy đứng cạnh: 被他打开 đúng rồi.', 'The door is wide open, and he stands beside it: 被他打开 is right.'), words: ['被'] },
        { hz: '打扫', under: thing('mvclean', .95), no: V('Lau dọn sáng bóng: 打扫 đúng rồi.', 'Cleaning until it shines: 打扫 is right.'), words: ['打扫'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '被他打开', under: thing('mvopened', .95), no: V('Cửa mở toang, anh ấy đứng cạnh: 被他打开 đúng rồi.', 'The door is wide open, and he stands beside it: 被他打开 is right.'), words: ['被'] },
        { hz: '睡觉', under: thing('mvclean', .95), lies: true, truth: '打扫', words: ['打扫'] },
        { hz: '分开', under: thing('mvapart', .9), no: V('Mỗi túi một bên: 分开 đúng rồi.', 'One bag on either side: 分开 is right.'), words: ['分开'] },
      ] },
    ],
  })),
  l3s34b_hear2: flat(hearFour({
    row: PILES, calls: PILE_CALLS, next: 'l3s34b_say', name: () => SOMEBODY, stand: () => {},
    label: V('Nghe rồi tìm đúng cảnh', 'Listen and find the scene'), button: V('Cảnh này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Có tiếng kể lại từ sau hai đống đồ. Nghe rồi tới đúng cảnh!', 'Somebody tells the story from behind the two piles. Listen, and go to the right scene!'),
    after: V('Vậy là chiếc thùng không tự đi. Có người khiêng nó!', 'So the box did not walk. Somebody carried it!'),
  })),
  l3s34b_say: flat(counted(() => { turnB = 0; }, errands(beside(askBox), {
    who: 'wukong', words: ['把', '箱子', '放', '被', '搬', '包', '要', '分开'], whole: true, next: 'l3s34b_ink2',
    after: V('Đã gói một bên, chưa gói một bên. Cô hàng xóm thở phào!', 'Packed on one side, unpacked on the other. The neighbour breathes again!'), rounds: BOX_ASKS,
  }))),
  l3s34b_ink2: flat(mend({
    who: 'tripitaka', words: ['被', '分开', '打扫'], hide: true, next: 'l3s34b_voices',
    get only() { return { 被: PARTS.被, 扫: PARTS.扫, ...gaps({ 分: [2, 3], 开: [2, 3], 打: [3, 4] }) }; },
    holes: [
      { hz: '门被他打开', at: 1, caption: V('cửa bị anh ấy mở', 'opened by him'), line: '被' },
      { hz: '两个包分开', at: [3, 4], caption: V('hai túi tách ra', 'two bags apart'), line: '分开' },
      { hz: '我来打扫', at: [2, 3], caption: V('để mình dọn dẹp', 'I’ll clean up'), line: '打扫' },
    ],
    say: i => [V('Viết sổ bàn giao, từ trí nhớ! “Cửa BỊ anh ấy mở”: 被.', 'Write the moving book, from memory! “The door was opened BY him”: 被.'), V('“Hai túi TÁCH RA”: 分, rồi 开.', '“The two bags APART”: 分, then 开.'), V('“Để mình DỌN DẸP”: 打, rồi 扫.', '“I’ll CLEAN UP”: 打, then 扫.')][i],
    after: V('Sổ xong rồi. Nhưng anh thợ kể một đằng, chiếc thùng kể một nẻo!', 'The book is done. But the mover tells it one way, and the box another!'),
  })),
  l3s34b_voices: flat(voices()),
  l3s34b_pig: flat(readable(lies({
    words: ['洗衣机', '被', '分开', '打扫'], next: 'l3s34b_end',
    say: V('Lượt hai: đồ đã đổi đống, và Bát Giới tả lại. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: things have changed piles, and Pigsy describes them. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới nghỉ tay. Chiếc thùng cũng nghỉ chân.', 'Pigsy rests his hands. And the box rests its legs.'),
    rounds: [
      { line: lineOf('l3s34_opened'), honest: true, words: ['被'], no: V('Cửa mở toang và anh ấy đứng ngay đó: 门被他打开了 là đúng!', 'The door is wide open, and there he stands: 门被他打开了 is true!'), scene: () => show('mvopened', 1.4, .1) },
      { line: lineOf('l3s34_is_washer'), honest: false, words: ['洗衣机'], no: V('Trong này có sữa, giặt áo sao được: không phải 洗衣机!', 'There is milk in it, and no socks: it is no 洗衣机!'), scene: () => show('mvfridge', 1.4, .1) },
      { line: lineOf('l3s34_parted'), honest: false, words: ['分开'], no: V('Hai cái túi vẫn buộc chung một sợi dây: chưa 分开!', 'The two bags are still tied up in one rope: they are not 分开!'), scene: () => show('mvtogether', 1.4, .1) },
      { line: lineOf('l3s34_clean'), honest: true, words: ['打扫'], no: V('Xô, giẻ, chổi đủ cả: 我来打扫 là đúng!', 'Bucket, cloth and broom: 我来打扫 is true!'), scene: () => show('mvclean', 1.4, .1) },
    ],
  }))),
  l3s34b_end: flat({
    who: 'wukong', read: true, apart: true, next: 'l3s34c_intro', watch: () => ROOM, card: () => wonCard(MOVE_B, g),
    enter: () => { show('mvapart', -3.1, -3.6, .95); she(-.9, -2.7, { r: .3, mood: 'cheer' }); it(1.6, -2.6, { r: -.3, mood: 'cheer' }); place(4.9, .6); tomorrow(...MOVE_B); sfx.win(); },
    say: V('Hai đống đồ đã tách riêng! Trên sàn chỉ còn bụi, đống nào cũng có số. Nghỉ ở đây hay quét tiếp?', 'The two piles are sorted! Only the dust is left on the floor, and every heap has a number. Rest here, or go on sweeping?'),
  }),
};

// ---- Chapter 34C: The dust drawing -------------------------------------------------------------------------------------------------------
const CHORES: Row = {
  washer: one(0, 'mvwasher', 'Đây là máy giặt. Không ai nhắc tới nó.', 'This is the washing machine. Nobody spoke of it.'),
  dirty: one(1, 'mvdirty', 'Chiếc áo lấm lem, ruồi bay quanh: 脏.', 'The coat is full of stains, with flies round it: 脏.'),
  sweep: one(2, 'mvsweep', 'Người này đang quét: 扫.', 'This one is sweeping: 扫.', .95),
  shiny: one(3, 'mvshiny', 'Sàn nhà sáng bóng: 干净.', 'The floor shines: 干净.'),
};
const CHORE_CALLS: Call[] = [
  { need: 'shiny', words: ['干净'], short: 'l3s34_neat', full: 'l3s34_neat_not', meant: V('这里很干净: ở đây rất SẠCH.', '这里很干净: it is very CLEAN here.') },
  { need: 'dirty', words: ['脏'], short: 'l3s34_dirty', full: 'l3s34_dirty_not', meant: V('衣服很脏: quần áo rất BẨN.', '衣服很脏: the clothes are very DIRTY.') },
  { need: 'sweep', words: ['扫'], short: 'l3s34_sweep', full: 'l3s34_sweep_not', meant: V('我来扫: để mình QUÉT.', '我来扫: I will SWEEP.') },
];
const FLOOR: Row = {
  help: one(0, 'mvhelp', 'Hai người khiêng chung một thùng: 帮助.', 'Two of them carry one box: 帮助.', .95),
  ground: one(1, 'mvground', 'Tờ giấy nằm dưới đất: 在地上.', 'The sheet of paper lies on the floor: 在地上.', .95),
  sizes: one(2, 'mvsizes', 'Một cái to, một cái nhỏ, có thước đo: 大小.', 'A big one and a small one, with rulers: 大小.', .95),
  shiny: one(3, 'mvshiny', 'Sàn nhà sáng bóng: 地上很干净.', 'The floor shines: 地上很干净.'),
};
const DOWN = {
  help: V('Câu này là 谢谢你的帮助: cảm ơn bạn đã GIÚP ĐỠ.', 'It says 谢谢你的帮助: thank you for your HELP.'), ground: V('Câu này là 纸在地上: tờ giấy ở dưới ĐẤT.', 'It says 纸在地上: the paper is on the FLOOR.'),
  sizes: V('Câu này là 大小怎么样: KÍCH CỠ thế nào?', 'It says 大小怎么样: how is the SIZE?'), shiny: V('Câu này là 地上很干净: dưới ĐẤT rất sạch.', 'It says 地上很干净: the FLOOR is very clean.'),
};
const FLOOR_CALLS: Call[] = [
  { need: 'sizes', words: ['大小'], short: 'l3s34_size', full: 'l3s34_size_not', meant: DOWN.sizes },
  { need: 'ground', words: [GROUND], short: 'l3s34_ground', full: 'l3s34_ground_not', meant: DOWN.ground },
  { need: 'help', words: ['帮助'], short: 'l3s34_thanks', full: 'l3s34_thanks_not', meant: DOWN.help },
];

let turnC = 0;
const askDust = (): void => { she(-3.6, .2, { r: .4, mood: turnC === 0 ? 'sad' : '' }); show((['mvdust1', 'mvground', 'mvhelp'] as const)[turnC] ?? 'mvhelp', 3.6, -.3, .75); };
const actC = acts(() => turnC, ['mvsweep', 'mvground', 'mvhelp'], ['cat', 'mvdesk', 'mvtwo']);
const dustAct = (_: string[], right: boolean): void => { actC(right); if (right) turnC++; };
const DUST_ASKS: Errand[] = [
  { slots: [['猫', '我'], ['来', '不来'], ['扫地', '睡觉']], want: ['我', '来', '扫地'], about: ['我', '来', '扫'], line: lineOf('l3s34_sweep_floor'), does: dustAct,
    say: V('Cô mỏi tay lắm rồi. Đỡ lấy cây chổi và nói: ĐỂ MÌNH QUÉT NHÀ!', 'Her arms are tired. Take the broom from her and say: I’LL SWEEP THE FLOOR!'), said: V('Đống bụi số 1 bay đi. Bên dưới có một tờ giấy!', 'Heap number 1 is gone. And there is a sheet of paper under it!'),
    gag: got => told(got.join(''), `${{ 我: 'Để mình', 猫: 'Mèo' }[got[0]]} ${{ 来: '', 不来: 'không ' }[got[1]]}${{ 扫地: 'quét nhà', 睡觉: 'ngủ' }[got[2]]}.`, `${{ 我: 'I', 猫: 'The cat' }[got[0]]} will ${{ 来: '', 不来: 'not ' }[got[1]]}${{ 扫地: 'sweep the floor', 睡觉: 'sleep' }[got[2]]}.`, [
      V('Con mèo quét bằng đuôi, bụi bay mù mịt. MÌNH là 我!', 'The cat sweeps with its tail, and now the dust is everywhere. I is 我!'), V('Cô nhìn bạn, nhìn cây chổi, rồi thở dài. ĐỂ MÌNH làm là 我来.', 'She looks at you, at the broom, and sighs. LET ME do it is 我来.'), V('Bát Giới nằm ngay lên đống bụi: êm phết! QUÉT NHÀ là 扫地.', 'Pigsy lies down in the dust: quite soft! To SWEEP THE FLOOR is 扫地.')], got, ['我', '来', '扫地']) },
  { slots: [['猫', '纸'], ['不在', '在'], ['地上', '桌子上']], want: ['纸', '在', '地上'], about: ['纸', '在', GROUND], line: lineOf('l3s34_ground'), does: dustAct,
    say: V('Cô tìm bản vẽ khắp nơi mà không ra. Chỉ cho cô: TỜ GIẤY Ở DƯỚI ĐẤT!', 'She looks everywhere for the floor plan. Show her: THE PAPER IS ON THE FLOOR!'), said: V('Đúng là bản vẽ căn nhà! Cô nắm tay bạn thật chặt. Hay là… ta nói trước?', 'It is the plan of the house! She squeezes your hand. Say her line for her!'),
    gag: got => told(got.join(''), `${{ 纸: 'Tờ giấy', 猫: 'Con mèo' }[got[0]]} ${{ 在: 'ở', 不在: 'không ở' }[got[1]]} ${{ 地上: 'dưới đất', 桌子上: 'trên bàn' }[got[2]]}.`, `The ${{ 纸: 'paper', 猫: 'cat' }[got[0]]} is ${{ 在: '', 不在: 'not ' }[got[1]]}on the ${{ 地上: 'floor', 桌子上: 'table' }[got[2]]}.`, [
      V('Con mèo thì ở khắp nơi, tìm nó làm gì. TỜ GIẤY là 纸!', 'The cat is everywhere, nobody is looking for it. The PAPER is 纸!'), V('Cô thôi không tìm nữa, và giẫm ngay lên nó. Ở là 在.', 'So she stops looking, and steps right on it. IS there is 在.'), V('Cô nhìn lên bàn: trống trơn. Dưới ĐẤT là 地上.', 'She looks at the table: nothing. On the FLOOR is 地上.')], got, ['纸', '在', '地上']) },
  { slots: [['谢谢', '不要'], ['你的', '猫的'], ['沙发', '帮助']], want: ['谢谢', '你的', '帮助'], about: ['谢谢', '你', '帮助'], line: lineOf('l3s34_thanks'), does: dustAct,
    say: V('Cô xúc động quá, nói không nên lời. Nói giúp cô: CẢM ƠN BẠN ĐÃ GIÚP ĐỠ!', 'She is so moved that she cannot speak. Say it for her: THANK YOU FOR YOUR HELP!'),
    gag: got => told(got.join(''), `${{ 谢谢: 'Cảm ơn', 不要: 'Không cần' }[got[0]]} ${{ 帮助: 'sự giúp đỡ', 沙发: 'ghế sofa' }[got[2]]} của ${{ 你的: 'bạn', 猫的: 'mèo' }[got[1]]}.`, `${{ 谢谢: 'Thank you for', 不要: 'I don’t want' }[got[0]]} ${{ 你的: 'your', 猫的: 'the cat’s' }[got[1]]} ${{ 帮助: 'help', 沙发: 'sofa' }[got[2]]}.`, [
      V('Bát Giới dỗi, bỏ thùng xuống giữa cầu thang. CẢM ƠN là 谢谢!', 'Pigsy sulks, and leaves his box on the stairs. THANK YOU is 谢谢!'), V('Con mèo ngẩng cao đầu nhận lời cảm ơn. Người giúp là BẠN: 你的.', 'The cat accepts with its nose in the air. The one who helped is YOU: 你的.'), V('Chiếc sofa thứ hai lại chui vào thang máy! SỰ GIÚP ĐỠ là 帮助.', 'And a second sofa squeezes into the lift! HELP is 帮助.')], got, ['谢谢', '你的', '帮助']) },
];

/** Four heaps of dust, each with its number. Only the voice knows which place is really dirty, and under each of those is an outline. */
const HEAPS = ['fridge', 'sofa', 'washer', 'floor'] as const, HEAP: Record<typeof HEAPS[number], { what: Thing; x: number; is: Both }> = {
  fridge: { what: 'mvfridge', x: -4.2, is: V('Đây là 冰箱, tủ lạnh.', 'This is the 冰箱, the fridge.') }, sofa: { what: 'mvsofa', x: -1.4, is: V('Đây là 沙发, ghế sofa.', 'This is the 沙发, the sofa.') },
  washer: { what: 'mvwasher', x: 1.4, is: V('Đây là 洗衣机, máy giặt.', 'This is the 洗衣机, the washing machine.') }, floor: { what: 'mvground', x: 4.2, is: V('Đây là 地上, dưới sàn nhà.', 'This is 地上, the bare floor.') },
};
const SWEEPS = [
  { need: 'fridge', key: 'l3s34_dust_a', words: ['脏'], meant: V('Cô nói 冰箱很脏: TỦ LẠNH bẩn.', 'She said 冰箱很脏: the FRIDGE is dirty.') },
  { need: 'washer', key: 'l3s34_dust_b', words: ['脏'], meant: V('Cô nói 洗衣机很脏: MÁY GIẶT bẩn.', 'She said 洗衣机很脏: the WASHING MACHINE is dirty.') },
  { need: 'floor', key: 'l3s34_dust_c', words: [GROUND, '脏'], meant: V('Cô nói 地上很脏: dưới ĐẤT bẩn.', 'She said 地上很脏: the FLOOR is dirty.') },
] as const;
let swept = 0;
/** What each place shows on the floor in front of it: its dust, or what was under it. */
const heaps = (): void => {
  clearCloth(); HEAPS.forEach((k, i) => { show(HEAP[k].what, HEAP[k].x, -1.1, .9); if (SWEEPS.findIndex(s => s.need === k) < 0 || SWEEPS.findIndex(s => s.need === k) >= swept) show(`mvdust${i + 1 as 1 | 2 | 3 | 4}`, HEAP[k].x, .5, .9); });
  if (swept > 0) show('mvring', HEAP.fridge.x, .5, .9); if (swept > 1) show('mvtable', HEAP.washer.x, .6, .72);
};
const sweeping = (): Step => {
  const s = byEar(craft, {
    who: 'villager', kind: 'T10', words: ['脏', GROUND], from: [2.8, 4.8], folk: [], next: 'l3s34c_pig', watch: FOUR, enter: () => { swept = 0; heaps(); }, calm: () => { swept++; heaps(); },
    spots: Object.fromEntries(HEAPS.map(k => [k, { x: HEAP[k].x, z: 1.4, y: 3.3, button: V('Quét chỗ này', 'Sweep here') }])),
    say: V('Bốn đống bụi, có đánh số. Cô bảo chỉ quét chỗ BẨN, chỗ sạch thì để yên. Nghe kỹ nhé!', 'Four heaps of dust, all numbered. She says to sweep only what is DIRTY, and leave the clean ones alone. Listen well!'),
    after: () => V('Dưới bụi hiện ra hai hình vẽ: một vòng nhỏ, một vòng to. Vòng to là một cái bàn!', 'Under the dust there are two outlines: a small ring and a big one. The big one is a table!'),
    rounds: () => SWEEPS.map((d, r): Heard => ({
      line: hears(d.key, d.key + '_not'), need: d.need, words: [...d.words], win: () => { sfx.good(); if (r === SWEEPS.length - 1) spread.delete('mvdust4'); },
      next: r === 0 ? V('Bụi bay đi, trên sàn hiện ra một vòng phấn! Nghe tiếp.', 'The dust flies off, and there is a ring of chalk on the floor! Listen again.') : V('Lại một hình nữa, to hơn nhiều! Nghe lần cuối.', 'Another outline, and much bigger! Listen once more.'),
      wrong: id => { const m = both(HEAP[id as typeof HEAPS[number]].is, d.meant); return V(`${m.vi} Hắt xì! Bụi bay lên rồi rơi về đúng chỗ cũ.`, `${m.en} Achoo! The dust goes up, and settles just where it was.`); },
    })),
  });
  return readable(Object.assign(s, { label: V('Nghe rồi quét chỗ bẩn', 'Listen and sweep what is dirty'), name: () => SHE }));
};

const THREE: Record<string, Step> = {
  l3s34c_intro: flat(halves(tell({
    who: 'villager', name: () => SHE, line: () => 'l3s34_dust_c', next: 'l3s34c_teach1', watch: ROOM,
    enter: () => { fresh(); show('mvdust1', -3.9, -3.6, .9); show('mvdust2', -2.6, -4.2, .9); she(-.9, -2.6, { r: .3, mood: 'sad' }); it(1.7, -2.5, { r: -.3 }); place(4.9, .7); },
    text: () => V('Giờ chỉ còn bụi. Cô hàng xóm không cho quét bừa: “Bụi nằm đâu là vì có thứ từng đứng đó.” Quỷ Nuốt Chữ cúi xuống nhìn. Trong bụi có những đường vẽ!', 'Only the dust is left now. The neighbour will not let just anybody sweep: “Dust lies where it does because something stood there.” The Word-Eater bends down to look. There are lines in the dust!'),
  }))),
  l3s34c_teach1: flat(teach({
    who: 'sandy', next: 'l3s34c_signs',
    list: [
      { ch: '扫', word: '扫', say: V('扌 bàn tay cầm 彐 cái chổi. Lần này viết cả chữ: 扫, QUÉT!', '扌, a hand, holds 彐, a broom. Write all of it this time: 扫, to SWEEP!'), does: alone('mvsweep') },
      { ch: '脏', word: '脏', only: PARTS.脏, say: V('月 thân mình ở bên trái. Viết 庄: 脏, BẨN!', '月, the body, is on the left. Write 庄: 脏, DIRTY!'), does: alone('mvdirty') },
      { ch: '干', word: '干净', say: V('Ba nét, đơn giản như dây phơi: 干, khô.', 'Three strokes, as simple as a clothes line: 干, dry.'), does: alone('mvshiny') },
      { ch: '净', word: '干净', only: PARTS.净, say: V('冫 nước lạnh ở bên trái. Viết 争: 干净, SẠCH SẼ!', '冫, cold water, is on the left. Write 争: 干净, CLEAN!'), does: alone('mvshiny') },
    ],
    after: V('脏 thì phải 扫, 扫 xong thì 干净!', 'What is 脏 you 扫, and then it is 干净!'),
  })),
  l3s34c_signs: flat(impostor({
    who: 'sandy', words: ['扫', '脏', '干净'], next: 'l3s34c_hear1',
    say: V('Biển của cô bị gió thổi lộn một tấm. Tấm nào sai?', 'The wind has mixed up one of her signs. Which one is wrong?'),
    after: V('Biển đúng hết! Giờ nghe cô dặn.', 'All the signs are right! Now listen to her.'),
    rounds: [
      { said: V('Đúng! Lấm lem thế kia là 脏. Thêm lượt nữa.', 'Right! With stains like that it is 脏. Once more.'), stands: [
        { hz: '很干净', under: thing('mvdirty', .95), lies: true, truth: '脏', words: ['干净', '脏'] },
        { hz: '扫', under: thing('mvsweep', .95), no: V('Cây chổi đang đưa: 扫 đúng rồi.', 'The broom is moving: 扫 is right.'), words: ['扫'] },
        { hz: '干净', under: thing('mvshiny', .95), no: V('Sàn sáng bóng: 干净 đúng rồi.', 'The floor shines: 干净 is right.'), words: ['干净'] },
      ] },
      { said: V('Đúng! Người này đang 扫. Lượt cuối.', 'Right! This one is 扫. Last one.'), stands: [
        { hz: '干净', under: thing('mvshiny', .95), no: V('Sàn sáng bóng: 干净 đúng rồi.', 'The floor shines: 干净 is right.'), words: ['干净'] },
        { hz: '很脏', under: thing('mvdirty', .95), no: V('Áo đầy vết bẩn: 很脏 đúng rồi.', 'The coat is full of stains: 很脏 is right.'), words: ['脏'] },
        { hz: '坐', under: thing('mvsweep', .95), lies: true, truth: '扫', words: ['扫'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '扫', under: thing('mvsweep', .95), no: V('Cây chổi đang đưa: 扫 đúng rồi.', 'The broom is moving: 扫 is right.'), words: ['扫'] },
        { hz: '很脏', under: thing('mvshiny', .95), lies: true, truth: '干净', words: ['脏', '干净'] },
        { hz: '很脏', under: thing('mvdirty', .95), no: V('Áo đầy vết bẩn: 很脏 đúng rồi.', 'The coat is full of stains: 很脏 is right.'), words: ['脏'] },
      ] },
    ],
  })),
  l3s34c_hear1: flat(hearFour({
    row: CHORES, calls: CHORE_CALLS, next: 'l3s34c_ink1', name: () => SHE, stand: () => {},
    label: V('Nghe rồi tìm đúng cảnh', 'Listen and find the scene'), button: V('Cảnh này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Cô hàng xóm dặn dò sau lớp khẩu trang. Nghe rồi tới đúng cảnh!', 'The neighbour talks through a dust mask. Listen, and go to the right scene!'),
    after: V('Bẩn, sạch, quét: không lẫn chút nào!', 'Dirty, clean, sweep: no mix-up at all!'),
  })),
  l3s34c_ink1: flat(mend({
    who: 'tripitaka', words: ['扫', '脏', '干净'], trace: true, hide: true, next: 'l3s34c_teach2',
    get only() { return { 扫: PARTS.扫, 脏: PARTS.脏, 净: PARTS.净 }; },
    holes: [
      { hz: '我来扫', at: 2, caption: V('để mình quét', 'I’ll sweep'), line: '扫' },
      { hz: '衣服很脏', at: 3, caption: V('quần áo rất bẩn', 'dirty clothes'), line: '脏' },
      { hz: '很干净', at: [1, 2], caption: V('rất sạch', 'very clean'), line: '干净' },
    ],
    say: i => [V('Bụi phủ mờ cả biển! “Để mình QUÉT”: phần 彐 của 扫.', 'Dust has settled on the signs! “I’ll SWEEP”: the 彐 of 扫.'), V('“Quần áo rất BẨN”: phần 庄 của 脏.', '“DIRTY clothes”: the 庄 of 脏.'), V('“Rất SẠCH”: 干, rồi 净.', '“Very CLEAN”: 干, then 净.')][i],
    after: V('Biển sạch rồi. Giờ nhìn xuống dưới chân!', 'The signs are clean. Now look down at your feet!'),
  })),
  l3s34c_teach2: flat(teach({
    who: 'tripitaka', next: 'l3s34c_read',
    list: [
      { ch: '地', word: GROUND, say: V('土 đất ở bên trái, 也 ở bên phải. Đứng một mình nó đọc là dì: MẶT ĐẤT!', '土, earth, is on the left, 也 on the right. On its own it is said dì: the GROUND!'), does: alone('mvground') },
      { ch: '大', word: '大小', say: V('大 to + 小 nhỏ: ghép hai chữ ngược nhau lại thành 大小, KÍCH CỠ!', '大 big + 小 small: two opposites together make 大小, the SIZE!'), does: alone('mvsizes') },
      { ch: '助', word: '帮助', only: PARTS.助, say: V('且 ở bên trái. Viết 力, sức lực: 帮助, GIÚP ĐỠ!', '且 is on the left. Write 力, strength: 帮助, HELP!'), does: alone('mvhelp') },
    ],
    after: V('Nhớ nhé: 地上 là dưới đất, đọc dì. Có khi 地 chỉ là một tiếng nối nhẹ, đọc de: từ khác hẳn!', 'Remember: 地上 is on the floor, and it is said dì. Sometimes 地 is only a light link word, said de: quite another word!'),
  })),
  l3s34c_read: flat(readTo({
    who: 'sandy', name: V('Ghi chú trên bản vẽ', 'A note on the floor plan'), label: V('Đọc rồi tới đúng chỗ', 'Read and go there'), button: V('Đặt ở đây', 'Put it here'), words: [GROUND, '大小', '帮助'], row: FLOOR, next: 'l3s34c_hear2',
    say: V('Bản vẽ căn nhà đầy ghi chú. Đọc từng dòng rồi đặt vào đúng chỗ!', 'The floor plan is full of notes. Read each one, and put it where it belongs!'),
    after: V('Bản vẽ khớp rồi! Chỉ còn một chỗ ở giữa chưa ai hiểu.', 'The plan fits! Only one place in the middle makes no sense yet.'),
    notices: [
      { line: 'l3s34_ground', words: [GROUND], need: 'ground', meant: DOWN.ground, said: V('Đúng tờ giấy dưới đất! Dòng tiếp theo.', 'The paper on the floor! Next note.') },
      { line: 'l3s34_thanks', words: ['帮助'], need: 'help', meant: DOWN.help, said: V('Đúng hai người giúp nhau! Dòng tiếp theo.', 'The two who help each other! Next note.') },
      { line: 'l3s34_floor', words: [GROUND], need: 'shiny', meant: DOWN.shiny, said: V('Đúng sàn nhà sáng bóng! Còn một dòng.', 'The shining floor! One left.') },
      { line: 'l3s34_size', words: ['大小'], need: 'sizes', meant: DOWN.sizes, said: V('', '') },
    ],
  })),
  l3s34c_hear2: flat(hearFour({
    row: FLOOR, calls: FLOOR_CALLS, next: 'l3s34c_say', name: () => SOMEBODY, stand: () => {},
    label: V('Nghe rồi tìm đúng cảnh', 'Listen and find the scene'), button: V('Cảnh này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Mấy anh thợ vừa đo vừa gọi nhau. Nghe rồi tới đúng cảnh!', 'The movers measure and call to each other. Listen, and go to the right scene!'),
    after: V('Dưới đất, kích cỡ, giúp đỡ: bạn nghe ra hết!', 'The floor, the size, the help: you heard it all!'),
  })),
  l3s34c_say: flat(counted(() => { turnC = 0; }, errands(beside(askDust), {
    who: 'wukong', words: ['我', '来', '扫', '纸', '在', GROUND, '谢谢', '你', '帮助'], whole: true, next: 'l3s34c_ink2',
    after: V('Cô trải bản vẽ ra sàn. Giữa nhà có một khoảng trống, không ghi gì cả.', 'She spreads the plan out. In the middle of the house is an empty space, with no note at all.'), rounds: DUST_ASKS,
  }))),
  l3s34c_ink2: flat(mend({
    who: 'tripitaka', words: [GROUND, '大小', '帮助'], hide: true, next: 'l3s34c_sweep',
    get only() { return { 帮: PARTS.帮, 助: PARTS.助, ...gaps({ 地: [3, 4, 5] }) }; },
    holes: [
      { hz: '纸在地上', at: 2, caption: V('giấy ở dưới đất', 'paper on the floor'), line: lineOf('l3s34_ground') },
      { hz: '大小怎么样', at: [0, 1], caption: V('kích cỡ thế nào', 'how is the size'), line: '大小' },
      { hz: '你的帮助', at: [2, 3], caption: V('sự giúp đỡ của bạn', 'your help'), line: '帮助' },
    ],
    say: i => [V('Ghi nốt bản vẽ, từ trí nhớ! “Giấy ở dưới ĐẤT”, đọc là dì: 地.', 'Finish the floor plan, from memory! “Paper on the FLOOR”, said dì: 地.'), V('“KÍCH CỠ thế nào”: 大, rồi 小.', '“How is the SIZE”: 大, then 小.'), V('“Sự GIÚP ĐỠ của bạn”: 帮, rồi 助.', '“Your HELP”: 帮, then 助.')][i],
    after: V('Bản vẽ xong. Giờ thì quét được rồi!', 'The plan is finished. Now we may sweep!'),
  })),
  l3s34c_sweep: flat(sweeping()),
  l3s34c_pig: flat(readable(lies({
    words: ['脏', GROUND, '干净', '扫'], next: 'l3s34c_film',
    say: V('Lượt hai: Bát Giới kiểm tra vệ sinh! Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: Pigsy inspects the cleaning! If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới được giao đúng một việc: đứng yên, đừng để bụi rơi ra.', 'Pigsy is given just one job: to stand still, so that no dust falls off him.'),
    rounds: [
      { line: lineOf('l3s34_ground'), honest: false, words: [GROUND], no: V('Tờ giấy nằm trên bàn, có ở 地上 đâu!', 'The paper is on the table, not 地上!'), scene: () => show('mvdesk', 1.4, .1) },
      { line: lineOf('l3s34_dirty'), honest: true, words: ['脏'], no: V('Áo lấm lem thế kia: 衣服很脏 là đúng!', 'Look at those stains: 衣服很脏 is true!'), scene: () => show('mvdirty', 1.4, .1) },
      { line: lineOf('l3s34_sweep'), honest: true, words: ['扫'], no: V('Chổi đang đưa đây: 我来扫 là đúng!', 'The broom is moving: 我来扫 is true!'), scene: () => show('mvsweep', 1.4, .1) },
      { line: lineOf('l3s34_neat'), honest: false, words: ['干净'], no: V('Cả một đống bụi to tướng: sao mà 干净 được!', 'There is a great heap of dust: that is not 干净!'), scene: () => show('mvdust3', 1.4, .1, 1.2) },
    ],
  }))),
  l3s34c_film: flat(halves(tell({
    who: 'villager', name: () => SHE, line: () => 'l3s34_who_sits', next: 'l3s34c_end', watch: ROOM,
    enter: () => { hour(.8); show('mvtable', 0, -3.5, 1.1); she(-2.6, -2.9, { r: .5, mood: 'sad' }); it(2.6, -2.9, { r: -.5, mood: 'sad' }); place(4.9, .7); sfx.good(); },
    text: () => V('Trên sàn là hình một cái bàn, và chỗ của sáu cái đĩa. Cô hàng xóm nhớ ra rồi: hôm ấy có một bữa tối! Bàn cô đã gói, đĩa cũng gói đủ. Năm chỗ cô nhớ là của ai. Còn chỗ thứ sáu…', 'On the floor is the outline of a table, with the places of six plates. Now the neighbour remembers: there was a dinner! She packed the table, and she packed every plate. Five of the seats she can name. But the sixth…'),
  }))),
  l3s34c_end: flat({
    who: 'wukong', read: true, apart: true, next: 'l3s35a_intro', watch: () => ROOM, card: () => wonCard(MOVE_C, g),
    buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('l3s34a_intro') }],
    enter: () => { show('mvtable', -2.7, -3.9, .9); she(-.6, -2.7, { r: -.2, mood: 'wave' }); it(1.8, -2.6, { r: -.4 }); place(4.9, .6); tomorrow(...MOVE_C); sfx.win(); later(.6, () => say(lineOf('l3s34_who_sits'))); },
    say: V('Hình cái bàn đã hiện ra, và một chỗ vẫn trống. “Phải nấu lại bữa tối ấy,” cô hàng xóm nói, “thì mới biết ai còn thiếu.” Mai mình đi tiếp nhé!', 'The outline of the table is there, and one place is still empty. “We shall have to cook that dinner again,” says the neighbour, “to find out who is missing.” To be continued!'),
  }),
};

for (const [steps, from] of [[ONE, 'l3s34a_intro'], [TWO, 'l3s34b_intro'], [THREE, 'l3s34c_intro']] as const) onMeadow(steps, from, V('Ngôi nhà trong vali', 'A house in a suitcase'));
