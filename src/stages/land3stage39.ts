// Four Seasons Before Lunch (design/stage-39-plan.md): Stage 39, in Land 3 (HSK 3).
// Chapter 39A opens four garden doors in the order of the year, from the season that is called out. Chapter 39B hands the garden keeper what the weather asks for: in the wind an umbrella is no use.
// Chapter 39C reads three pictures in a row: one cold picture proves nothing, and turned round the same three say the opposite. The last shadow points to the school.
import { say, sfx } from '../audio';
import { lineOf } from '../content/content';
import type { Both } from '../game/types';
import { PARTS, wonCard } from '../play/cards';
import { byEar, type Heard } from '../play/craft';
import { hour, onMeadow, place } from '../play/meadow/life';
import { tomorrow } from '../play/meadow/support';
import { later } from '../play/meadow/timers';
import { mend } from '../play/mend';
import { order as errands, type Errand } from '../play/order';
import { V, g, nextRound, paint, q, solved, to, type Step, type Target } from '../play/play';
import { clearCloth, spread, type Guest, type Thing } from '../world/picnic';
import { burst, clearProps, putBoard } from '../world/scene';
import type { Season } from '../world/seasons';
import { craft, fresh, gaps, impostor, lies, poof, show, teach } from './feast';
import { counted, one, readTo, told } from './journey';
import { at, beside, readable } from './lost';
import { put, tell } from './picnic';
import { both, halves } from './school';
import { ROOM, hears, shine, thing } from './shop';
import { FOUR, hearFour, type Call, type Row } from './stop';

/** The new words of the three chapters (20 HSK 3 entries). */
export const YEAR_A = ['四季', '季节', '季', '春天', '夏天', '秋天', '冬天'];
export const YEAR_B = ['开花', '太阳', '月亮', '风', '刮', '伞', '雨衣'];
export const YEAR_C = ['凉快', '变', '变成', '变化', '越', '照'];

const KEEPER = V('Bác giữ vườn', 'The garden keeper'), SOMEBODY = V('Giọng ai đó', 'Somebody’s voice');
const GOLD = [0xffc23a, 0xfff1cf, 0xff8a2a], GREY = [0x8f8aa8, 0xffffff], SNOW = [0xffffff, 0x9fdcf5, 0xd6f2ff];

/** In the garden with four seasons, before lunch. */
const plot = (s: Step): Step => { const { enter } = s; return at('seasons')(Object.assign(s, { enter: () => { hour(.3); enter?.(); } })); };
const it = (x: number, z: number, more: Partial<Guest> = {}): void => put('eater', x, z, { wears: 'new', ...more });
const old = (x: number, z: number, more: Partial<Guest> = {}): void => put('gardener', x, z, more);
/** Shows one thing alone while a character is taught. */
const alone = (what: Thing, size = 1.1) => (): void => { clearCloth(); show(what, 0, -2, size); shine(); };
/** What a chapter's orders do: the keeper is glad when it is right, and Pigsy gets it wrong. */
const acts = (turn: () => number, good: readonly Thing[], bad: readonly Thing[]) => (right: boolean): void => {
  clearCloth(); if (right) old(-1.6, .3, { r: .4, mood: 'cheer' }); else put('pigsy', -1.5, .3, { r: .3, mood: 'angry' });
  show((right ? good : bad)[turn()], 1.2, 0, .95); poof(right);
};

// ---- Chapter 39A: Four garden doors ------------------------------------------------------------------------------------------------------
const CALENDAR: Row = {
  wheel: one(0, 'fswheel', 'Cả một năm, phần nào cũng có mặt trời: 四季.', 'A whole year, with a sun in every quarter: 四季.', .95),
  pick: one(1, 'fspick', 'Người này đang chọn giữa bốn mùa: 哪个季节?', 'This one is choosing between the seasons: 哪个季节?', .95),
  slice: one(2, 'fsslice', 'Chỉ một phần của năm, phần nóng nhất: 一季.', 'Just one quarter of the year, the hottest: 一季.', .95),
  spring: one(3, 'fsspring', 'Hoa nở, bướm bay: 春天.', 'Blossoms and a butterfly: 春天.', .95),
};
const PAGE = {
  wheel: V('Câu này là 这里四季都很热: ở đây BỐN MÙA đều nóng.', 'It says 这里四季都很热: it is hot here in all FOUR SEASONS.'), pick: V('Câu này là 你喜欢哪个季节: bạn thích MÙA nào?', 'It says 你喜欢哪个季节: which SEASON do you like?'),
  slice: V('Câu này là 这是最热的一季: đây là MÙA nóng nhất.', 'It says 这是最热的一季: this is the hottest SEASON.'), spring: V('Câu này là 春天来了: MÙA XUÂN đến rồi.', 'It says 春天来了: SPRING has come.'),
};
const PAGE_CALLS: Call[] = [
  { need: 'slice', words: ['季'], short: 'l3s39_hottest', full: 'l3s39_hottest_not', meant: PAGE.slice },
  { need: 'wheel', words: ['四季'], short: 'l3s39_hot4', full: 'l3s39_hot4_not', meant: PAGE.wheel },
  { need: 'spring', words: ['春天'], short: 'l3s39_spring', full: 'l3s39_spring_not', meant: PAGE.spring },
  { need: 'pick', words: ['季节'], short: 'l3s39_which', full: 'l3s39_which_not', meant: PAGE.pick },
];
const BEDS: Row = {
  autumn: one(0, 'fsautumn', 'Lá vàng rơi, bí ngô chín: 秋天.', 'Falling leaves and ripe pumpkins: 秋天.', .95),
  spring: one(1, 'fsspring', 'Đây là mùa xuân. Không ai nhắc tới nó.', 'This is spring. Nobody spoke of it.', .95),
  winter: one(2, 'fswinter', 'Người tuyết và tuyết rơi: 冬天.', 'A snowman and falling snow: 冬天.', .95),
  summer: one(3, 'fssummer', 'Bãi cát, dưa hấu, nắng gắt: 夏天.', 'Sand, a melon and a blazing sun: 夏天.', .95),
};
const BED_CALLS: Call[] = [
  { need: 'winter', words: ['冬天'], short: 'l3s39_winter', full: 'l3s39_winter_not', meant: V('冬天很冷: MÙA ĐÔNG rất lạnh.', '冬天很冷: WINTER is cold.') },
  { need: 'autumn', words: ['秋天'], short: 'l3s39_autumn', full: 'l3s39_autumn_not', meant: V('我喜欢秋天: mình thích MÙA THU.', '我喜欢秋天: I like AUTUMN.') },
  { need: 'summer', words: ['夏天'], short: 'l3s39_summer', full: 'l3s39_summer_not', meant: V('夏天很热: MÙA HÈ rất nóng.', '夏天很热: SUMMER is hot.') },
];

let turnA = 0;
const askYear = (): void => { old(-3.6, .2, { r: .4, mood: turnA === 0 ? 'wave' : '' }); show((['fsdspring', 'fspick', 'fswheel'] as const)[turnA] ?? 'fswheel', 3.6, -.3, .72); };
const actA = acts(() => turnA, ['fsspring', 'fsautumn', 'fswheel'], ['fsfrozen', 'fssummer', 'fsslice']);
const yearAct = (_: string[], right: boolean): void => { actA(right); if (right) turnA++; };
const YEAR_ASKS: Errand[] = [
  { slots: [['请', '别'], ['看', '开'], ['春天的门', '冬天的门']], want: ['请', '开', '春天的门'], about: ['请', '开', '春天'], line: lineOf('l3s39_open_spring'), does: yearAct,
    say: V('Có con bướm gõ cửa từ bên trong! Nói với bác: HÃY MỞ CỬA MÙA XUÂN!', 'A butterfly is knocking from the inside! Tell the keeper: PLEASE OPEN THE DOOR OF SPRING!'), said: V('Cửa hé ra, cánh hoa bay đầy đầu bác. Bác quay sang hỏi Quỷ Nuốt Chữ thích mùa nào.', 'The door opens, and petals land all over the keeper’s hat. Which season, the keeper asks, does the Word-Eater like?'),
    gag: got => told(got.join(''), `${{ 请: 'Hãy', 别: 'Đừng' }[got[0]]} ${{ 开: 'mở', 看: 'nhìn' }[got[1]]} cửa mùa ${{ 春天的门: 'xuân', 冬天的门: 'đông' }[got[2]]}.`, `${{ 请: 'Please', 别: 'Don’t' }[got[0]]} ${{ 开: 'open', 看: 'look at' }[got[1]]} the door of ${{ 春天的门: 'spring', 冬天的门: 'winter' }[got[2]]}.`, [
      V('Bác khóa thêm một ổ nữa. Con bướm gõ mạnh hơn. HÃY là 请!', 'The keeper adds another lock. The butterfly knocks harder. PLEASE is 请!'), V('Bác ngắm cánh cửa: “Ừ, đẹp thật.” Nhưng cửa vẫn đóng. MỞ là 开.', '“Yes, a fine door,” says the keeper, and looks at it. It stays shut. To OPEN is 开.'), V('Tuyết ào ra, vùi Bát Giới tới tận mũi! MÙA XUÂN là 春天.', 'Out comes the snow, and buries Pigsy up to his snout! SPRING is 春天.')], got, ['请', '开', '春天的门']) },
  { slots: [['猫', '我'], ['喜欢', '不喜欢'], ['夏天', '秋天']], want: ['我', '喜欢', '秋天'], about: ['我', '喜欢', '秋天'], line: lineOf('l3s39_autumn'), does: yearAct,
    say: V('Quỷ Nuốt Chữ ôm khư khư một quả bí ngô. Nói hộ nó: MÌNH THÍCH MÙA THU!', 'The Word-Eater will not let go of a pumpkin. Say it for the Word-Eater: I LIKE AUTUMN!'), said: V('Bác gật gù, đội cho nó một chiếc lá. Rồi bác chỉ vào tờ lịch: mùa nào cũng nắng chang chang.', 'The keeper nods, and gives it a leaf for a hat. Then the keeper points to the calendar: there is a hot sun in every season.'),
    gag: got => told(got.join(''), `${{ 我: 'Mình', 猫: 'Mèo' }[got[0]]} ${{ 喜欢: 'thích', 不喜欢: 'không thích' }[got[1]]} mùa ${{ 秋天: 'thu', 夏天: 'hè' }[got[2]]}.`, `${{ 我: 'I', 猫: 'The cat' }[got[0]]} ${{ 喜欢: '', 不喜欢: 'do not ' }[got[1]]}like ${{ 秋天: 'autumn', 夏天: 'summer' }[got[2]]}.`, [
      V('Con mèo nhận luôn quả bí, nằm lên ngủ. MÌNH là 我!', 'The cat takes the pumpkin at once, and falls asleep on it. I is 我!'), V('Bác cất quả bí đi. Quỷ Nuốt Chữ mếu máo. THÍCH thì chỉ cần 喜欢.', 'The keeper puts the pumpkin away, and the Word-Eater’s lip trembles. To LIKE is just 喜欢.'), V('Quả bí biến thành dưa hấu, lăn mất. MÙA THU là 秋天.', 'The pumpkin becomes a melon and rolls away. AUTUMN is 秋天.')], got, ['我', '喜欢', '秋天']) },
  { slots: [['这里', '那里'], ['两季', '四季'], ['都很冷', '都很热']], want: ['这里', '四季', '都很热'], about: ['这里', '四季', '热'], line: lineOf('l3s39_hot4'), does: yearAct,
    say: V('Bác quạt lia lịa, chỉ xuống tấm bảng dưới chân. Đọc to lên: Ở ĐÂY BỐN MÙA ĐỀU RẤT NÓNG!', 'The keeper fans hard, and points to a board right here. Read it out: IT IS HOT HERE IN ALL FOUR SEASONS!'),
    gag: got => told(got.join(''), `${{ 这里: 'Ở đây', 那里: 'Ở kia' }[got[0]]} ${{ 四季: 'bốn mùa', 两季: 'hai mùa' }[got[1]]} đều rất ${{ 都很热: 'nóng', 都很冷: 'lạnh' }[got[2]]}.`, `It is ${{ 都很热: 'hot', 都很冷: 'cold' }[got[2]]} ${{ 这里: 'here', 那里: 'over there' }[got[0]]} in ${{ 四季: 'all four seasons', 两季: 'two seasons' }[got[1]]}.`, [
      V('Cả vườn ngó sang nhà bên cạnh. Ở ĐÂY là 这里.', 'The whole garden looks over at the neighbours. HERE is 这里.'), V('Nửa vòng quay tắt nắng, nửa kia vẫn cháy. BỐN MÙA là 四季!', 'Half of the wheel goes dark, and the other half burns on. FOUR SEASONS is 四季!'), V('Bát Giới mặc bốn cái áo bông, rồi mới sờ thấy nắng. NÓNG là 热.', 'Pigsy puts on four winter coats, and only then feels the sun. HOT is 热.')], got, ['这里', '四季', '都很热']) },
];

/** The four doors, and in which order the voice opens them: from winter, and then again from summer. */
const DOORS: { k: Season; x: number; is: Both }[] = [
  { k: 'autumn', x: -4.2, is: V('Đây là 秋天, cửa có chiếc lá.', 'This is 秋天, the door with the leaf.') }, { k: 'spring', x: -1.4, is: V('Đây là 春天, cửa có bông hoa.', 'This is 春天, the door with the flower.') },
  { k: 'winter', x: 1.4, is: V('Đây là 冬天, cửa có bông tuyết.', 'This is 冬天, the door with the snowflake.') }, { k: 'summer', x: 4.2, is: V('Đây là 夏天, cửa có mặt trời.', 'This is 夏天, the door with the sun.') },
];
const TURNS: { need: Season; key: string; words: string[]; meant: Both; said: Both }[] = [
  { need: 'winter', key: 'l3s39_open_winter', words: ['冬天'], meant: V('Bác nói 请开冬天的门: mở cửa MÙA ĐÔNG.', 'The keeper said 请开冬天的门: open the door of WINTER.'), said: V('Tuyết bay ra, vòng quay nhích một nấc. Giờ bác hỏi mùa đứng SAU nó!', 'Out comes the snow, and the wheel moves on a notch. Now the question is which season comes AFTER it!') },
  { need: 'spring', key: 'l3s39_after_winter', words: ['冬天', '季节'], meant: V('Bác hỏi 冬天后面是哪个季节: SAU mùa đông là mùa nào? Đông qua thì xuân tới.', 'The keeper asked 冬天后面是哪个季节: which season comes AFTER winter? Winter goes, and spring comes.'), said: V('Đông qua, xuân tới! Vòng quay xoay nửa vòng, bắt đầu từ mùa khác.', 'Winter goes, spring comes! The wheel turns half round, and starts from another season.') },
  { need: 'summer', key: 'l3s39_open_summer', words: ['夏天'], meant: V('Bác nói 请开夏天的门: mở cửa MÙA HÈ.', 'The keeper said 请开夏天的门: open the door of SUMMER.'), said: V('Nắng ùa ra! Còn một cánh cửa. Nghe cho kỹ nhé.', 'Out comes the sun! One door left. Listen well.') },
  { need: 'autumn', key: 'l3s39_after_summer', words: ['夏天', '季节'], meant: V('Bác hỏi 夏天后面是哪个季节: SAU mùa hè là mùa nào? Hè qua thì thu tới.', 'The keeper asked 夏天后面是哪个季节: which season comes AFTER summer? Summer goes, and autumn comes.'), said: V('', '') },
];
let turned = 0;
const doors = (): void => { clearCloth(); for (const d of DOORS) show(TURNS.findIndex(t => t.need === d.k) < turned ? `fs${d.k}` : `fsd${d.k}`, d.x, -.7, .95); };
/** What stands at the wrong place for a moment, and then all is as it was, if nothing else has happened. */
export const slip = (s: Step, act: (t: Target) => void, lay: () => void, now = (): number => turned): Step => {
  const { go } = s; let n = 0;
  s.go = () => go!().map(t => t.no ? { ...t, act: () => { t.act?.(); act(t); const mine = ++n, was = now(); later(2.6, () => { if (mine === n && was === now()) lay(); }); } } : t); return s;
};
const wheel = (): Step => {
  const s = byEar(craft, {
    who: 'villager', kind: 'T10', words: ['冬天', '夏天', '季节'], from: [2.8, 4.8], folk: [], next: 'l3s39a_pig', watch: FOUR, enter: () => { turned = 0; doors(); }, calm: doors,
    spots: Object.fromEntries(DOORS.map(({ k, x }) => [k, { x, z: 1.1, y: 3.4, button: V('Mở cửa này', 'Open this door') }])),
    say: V('Bốn cánh cửa, bốn mùa. Nghe bác gọi mùa nào thì mở, rồi mở tiếp mùa đứng sau nó!', 'Four doors, four seasons. Open the one the keeper calls, and then the one that comes after it!'),
    after: () => V('Xuân, hạ, thu, đông: vòng quay chạy trơn tru rồi!', 'Spring, summer, autumn, winter: the wheel runs smoothly again!'),
    rounds: () => TURNS.map((d): Heard => ({
      line: hears(d.key, d.key + '_not'), need: d.need, words: d.words, win: () => { turned++; doors(); burst(DOORS.find(x => x.k === d.need)!.x, 1.6, -.4, 30, GOLD); sfx.good(); }, next: d.said,
      wrong: id => { const m = both(DOORS.find(x => x.k === id)!.is, d.meant); return V(`${m.vi} Cánh cửa mở nhầm đóng băng cứng ngắc!`, `${m.en} The wrong door freezes solid!`); },
    })),
  });
  return readable(Object.assign(slip(s, t => { const d = DOORS.find(x => x.k === t.id)!; spread.delete(`fs${d.k}`); spread.delete(`fsd${d.k}`); show('fsfrozen', d.x, -.7, .95); burst(d.x, 1.6, -.4, 30, SNOW); }, doors), { label: V('Nghe rồi mở đúng cửa', 'Listen and open the door'), name: () => KEEPER }));
};

const ONE: Record<string, Step> = {
  l3s39a_intro: plot(halves(tell({
    who: 'villager', name: () => KEEPER, line: () => 'l3s39_which', next: 'l3s39a_teach1', watch: ROOM,
    enter: () => { fresh(); show('fswheel', -3.2, -3.8, .95); old(-1.2, -2.6, { r: .3, mood: 'wave' }); it(1.7, -2.5, { r: -.3 }); place(4.9, .7); },
    text: () => V('Tờ lịch in cả bốn mùa vào một ngày dẫn tới khu vườn này. Vườn cũng muốn là mọi bức ảnh cùng một lúc: tuyết rơi trên ô che nắng, lá vừa mọc đã rụng. “Xếp lại giúp tôi trước bữa trưa nhé,” bác giữ vườn nói.', 'The calendar with every season on one day leads to this garden. And the garden wants to be every picture at once: snow falls on a sunshade, and leaves drop as soon as they open. “Help me put it in order before lunch,” says the keeper.'),
  }))),
  l3s39a_teach1: plot(teach({
    who: 'sandy', next: 'l3s39a_read',
    list: [
      { ch: '季', word: '四季', only: PARTS.季, say: V('禾 cây lúa ở trên. Viết 子 ở dưới: 季, một mùa. 四 bốn + 季: BỐN MÙA!', '禾, grain, is on top. Write 子 below: 季, a season. 四 four + 季: the FOUR SEASONS!'), does: alone('fswheel') },
      { ch: '节', word: '季节', only: PARTS.节, say: V('艹 cỏ ở trên. Viết 卩, một đốt tre: 季节, MÙA!', '艹, grass, is on top. Write 卩, a joint of bamboo: 季节, a SEASON!'), does: alone('fspick') },
      { ch: '季', word: '季', say: V('Lần này viết cả chữ. Đếm từng mùa một: 一季, MỘT MÙA!', 'Write all of it this time. To count one of them: 一季, ONE SEASON!'), does: alone('fsslice') },
      { ch: '春', word: '春天', only: PARTS.春, say: V('Mầm cây ở trên. Viết 日 mặt trời ở dưới: 春天, MÙA XUÂN!', 'Sprouts are on top. Write 日, the sun, below: 春天, SPRING!'), does: alone('fsspring') },
    ],
    after: V('季节 là mùa nói chung, 一季 là đếm một mùa, 四季 là cả bốn.', '季节 is a season in general, 一季 counts one of them, 四季 is all four.'),
  })),
  l3s39a_read: plot(readTo({
    who: 'sandy', name: V('Tờ lịch bay', 'A page of the calendar'), label: V('Đọc rồi tới đúng chỗ', 'Read and go there'), button: V('Dán ở đây', 'Stick it here'), words: ['四季', '季节', '季', '春天'], row: CALENDAR, next: 'l3s39a_hear1',
    say: V('Gió thổi rụng từng tờ lịch. Đọc mỗi tờ: nó thuộc về hình nào?', 'The wind has torn the calendar apart. Read each page: which picture does it belong to?'),
    after: V('Lịch dán lại xong! Bác giữ vườn bắt đầu gọi tên từng mùa.', 'The calendar is whole again! And the keeper starts to call the seasons.'),
    notices: [
      { line: 'l3s39_spring', words: ['春天'], need: 'spring', meant: PAGE.spring, said: V('Đúng mùa xuân! Tờ tiếp theo.', 'Spring it is! Next page.') },
      { line: 'l3s39_hot4', words: ['四季'], need: 'wheel', meant: PAGE.wheel, said: V('Đúng cả bốn mùa đều nắng! Tờ tiếp theo.', 'A sun in all four! Next page.') },
      { line: 'l3s39_which', words: ['季节'], need: 'pick', meant: PAGE.pick, said: V('Đúng người đang chọn mùa! Còn một tờ.', 'The one who is choosing! One left.') },
      { line: 'l3s39_hottest', words: ['季'], need: 'slice', meant: PAGE.slice, said: V('', '') },
    ],
  })),
  l3s39a_hear1: plot(hearFour({
    row: CALENDAR, calls: PAGE_CALLS, next: 'l3s39a_ink1', name: () => KEEPER, stand: () => {},
    label: V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), button: V('Hình này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Bác giữ vườn nói vọng ra từ sau hàng cây. Nghe rồi tới đúng hình!', 'The keeper calls from behind the trees. Listen, and go to the right picture!'),
    after: V('Một mùa, bốn mùa, mùa nào: bạn phân biệt được hết!', 'One season, four seasons, which season: you can tell them all apart!'),
  })),
  l3s39a_ink1: plot(mend({
    who: 'tripitaka', words: ['四季', '季节', '季', '春天'], trace: true, hide: true, next: 'l3s39a_teach2',
    get only() { return { 季: PARTS.季, 节: PARTS.节, 春: PARTS.春 }; },
    holes: [
      { hz: '四季都很热', at: [0, 1], caption: V('bốn mùa đều nóng', 'hot in all four'), line: '四季' },
      { hz: '哪个季节', at: [2, 3], caption: V('mùa nào', 'which season'), line: '季节' },
      { hz: '最热的一季', at: 4, caption: V('mùa nóng nhất', 'the hottest season'), line: '季' },
      { hz: '春天来了', at: [0, 1], caption: V('mùa xuân đến rồi', 'spring has come'), line: '春天' },
    ],
    say: i => [V('Sương muối phủ mờ cả chữ! “BỐN MÙA đều nóng”: 四, rồi 季.', 'Frost has covered the words! “Hot in all FOUR SEASONS”: 四, then 季.'), V('“MÙA nào”: 季, rồi 节.', '“Which SEASON”: 季, then 节.'), V('“MÙA nóng nhất”: 季 một mình.', '“The hottest SEASON”: 季 on its own.'), V('“MÙA XUÂN đến rồi”: 春, rồi 天.', '“SPRING has come”: 春, then 天.')][i],
    after: V('Chữ hiện ra rồi. Còn ba mùa nữa đang chờ!', 'The words are back. And three more seasons are waiting!'),
  })),
  l3s39a_teach2: plot(teach({
    who: 'tripitaka', next: 'l3s39a_signs',
    list: [
      { ch: '夏', word: '夏天', only: PARTS.夏, say: V('Cái đầu đội nắng ở trên. Viết 夂, đôi chân thong thả: 夏天, MÙA HÈ!', 'A head in the sun is on top. Write 夂, slow feet: 夏天, SUMMER!'), does: alone('fssummer') },
      { ch: '秋', word: '秋天', only: PARTS.秋, say: V('禾 lúa ở bên trái. Viết 火 lửa: lúa chín vàng rực, 秋天, MÙA THU!', '禾, grain, is on the left. Write 火, fire: the grain glows like fire, 秋天, AUTUMN!'), does: alone('fsautumn') },
      { ch: '冬', word: '冬天', say: V('夂 đôi chân ở trên, hai chấm băng ở dưới: trơn lắm! 冬天, MÙA ĐÔNG!', '夂, feet, on top, and two dots of ice below: how slippery! 冬天, WINTER!'), does: alone('fswinter') },
    ],
    after: V('春夏秋冬: xuân, hạ, thu, đông. Đúng thứ tự một năm!', '春夏秋冬: spring, summer, autumn, winter. Just as the year goes!'),
  })),
  l3s39a_signs: plot(impostor({
    who: 'sandy', words: ['春天', '夏天', '秋天', '冬天'], next: 'l3s39a_hear2',
    say: V('Mỗi luống vườn một tấm biển, nhưng khu vườn cắm lộn một tấm. Tấm nào?', 'Every bed has its sign, but the garden has mixed up one of them. Which?'),
    after: V('Luống nào biển nấy! Giờ nghe xem ai thích mùa nào.', 'Every bed has its sign! Now hear who likes which season.'),
    rounds: [
      { said: V('Đúng! Người tuyết thì phải là 冬天. Thêm lượt nữa.', 'Right! With a snowman it must be 冬天. Once more.'), stands: [
        { hz: '秋天', under: thing('fsautumn', .95), no: V('Lá vàng rơi: 秋天 đúng rồi.', 'Falling leaves: 秋天 is right.'), words: ['秋天'] },
        { hz: '夏天', under: thing('fswinter', .95), lies: true, truth: '冬天', words: ['夏天', '冬天'] },
        { hz: '春天', under: thing('fsspring', .95), no: V('Hoa nở, bướm bay: 春天 đúng rồi.', 'Blossoms and a butterfly: 春天 is right.'), words: ['春天'] },
      ] },
      { said: V('Đúng! Dưa hấu và nắng gắt là 夏天. Lượt cuối.', 'Right! A melon and a blazing sun: 夏天. Last one.'), stands: [
        { hz: '冬天', under: thing('fswinter', .95), no: V('Người tuyết đứng đó: 冬天 đúng rồi.', 'There stands the snowman: 冬天 is right.'), words: ['冬天'] },
        { hz: '秋天', under: thing('fsautumn', .95), no: V('Lá vàng rơi: 秋天 đúng rồi.', 'Falling leaves: 秋天 is right.'), words: ['秋天'] },
        { hz: '春天', under: thing('fssummer', .95), lies: true, truth: '夏天', words: ['春天', '夏天'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '冬天', under: thing('fsautumn', .95), lies: true, truth: '秋天', words: ['冬天', '秋天'] },
        { hz: '夏天', under: thing('fssummer', .95), no: V('Dưa hấu và nắng gắt: 夏天 đúng rồi.', 'A melon and a blazing sun: 夏天 is right.'), words: ['夏天'] },
        { hz: '冬天', under: thing('fswinter', .95), no: V('Người tuyết đứng đó: 冬天 đúng rồi.', 'There stands the snowman: 冬天 is right.'), words: ['冬天'] },
      ] },
    ],
  })),
  l3s39a_hear2: plot(hearFour({
    row: BEDS, calls: BED_CALLS, next: 'l3s39a_say', name: () => SOMEBODY, stand: () => {},
    label: V('Nghe rồi tìm đúng mùa', 'Listen and find the season'), button: V('Mùa này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Khách trong vườn cãi nhau xem mùa nào hay nhất. Nghe rồi tới đúng mùa!', 'The visitors argue about the best season. Listen, and go to it!'),
    after: V('Nóng, lạnh, lá rơi: mùa nào ra mùa nấy!', 'Heat, cold, falling leaves: every season in its place!'),
  })),
  l3s39a_say: plot(counted(() => { turnA = 0; }, errands(beside(askYear), {
    who: 'wukong', words: ['请', '开', '春天', '我', '喜欢', '秋天', '这里', '四季', '热'], whole: true, next: 'l3s39a_ink2',
    after: V('Bác lau mồ hôi: “Tại vòng quay kẹt đấy. Phải mở cửa cho đúng thứ tự.”', 'The keeper wipes a wet forehead. “The wheel is stuck, that’s why. The doors must open in the right order.”'), rounds: YEAR_ASKS,
  }))),
  l3s39a_ink2: plot(mend({
    who: 'tripitaka', words: ['夏天', '秋天', '冬天'], hide: true, next: 'l3s39a_wheel',
    get only() { return { 夏: PARTS.夏, 秋: PARTS.秋, 冬: PARTS.冬 }; },
    holes: [
      { hz: '夏天很热', at: [0, 1], caption: V('mùa hè rất nóng', 'summer is hot'), line: '夏天' },
      { hz: '喜欢秋天', at: [2, 3], caption: V('thích mùa thu', 'like autumn'), line: '秋天' },
      { hz: '冬天很冷', at: [0, 1], caption: V('mùa đông rất lạnh', 'winter is cold'), line: '冬天' },
    ],
    say: i => [V('Viết lại biển tên cửa, từ trí nhớ! “MÙA HÈ rất nóng”: 夏, rồi 天.', 'Write the names for the doors, from memory! “SUMMER is hot”: 夏, then 天.'), V('“Thích MÙA THU”: 秋, rồi 天.', '“Like AUTUMN”: 秋, then 天.'), V('“MÙA ĐÔNG rất lạnh”: 冬, rồi 天.', '“WINTER is cold”: 冬, then 天.')][i],
    after: V('Cửa nào cũng có tên rồi. Giờ thì mở!', 'Every door has its name. Now let us open them!'),
  })),
  l3s39a_wheel: plot(wheel()),
  l3s39a_pig: plot(readable(lies({
    words: ['冬天', '夏天', '春天', '秋天'], next: 'l3s39a_end',
    say: V('Lượt hai: vòng quay đổi chỗ, và Bát Giới dẫn khách tham quan. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: the wheel has turned, and Pigsy guides the visitors. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới chỉ nhận ra mùa nào có đồ ăn: “Mùa dưa hấu!”', 'Pigsy knows the seasons by their food: “Melon season!”'),
    rounds: [
      { line: lineOf('l3s39_is_summer'), honest: false, words: ['夏天'], no: V('Có người tuyết to đùng kia: đây là 冬天, không phải 夏天!', 'Look at that big snowman: this is 冬天, not 夏天!'), scene: () => show('fswinter', 1.4, .1) },
      { line: lineOf('l3s39_is_autumn'), honest: true, words: ['秋天'], no: V('Lá vàng rơi, bí ngô chín: 这是秋天 là đúng!', 'Falling leaves and pumpkins: 这是秋天 is true!'), scene: () => show('fsautumn', 1.4, .1) },
      { line: lineOf('l3s39_spring'), honest: true, words: ['春天'], no: V('Hoa nở, bướm bay: 春天来了 là đúng!', 'Blossoms and a butterfly: 春天来了 is true!'), scene: () => show('fsspring', 1.4, .1) },
      { line: lineOf('l3s39_is_winter'), honest: false, words: ['冬天'], no: V('Nắng cháy cả dưa hấu: đây là 夏天, không phải 冬天!', 'The sun is roasting that melon: this is 夏天, not 冬天!'), scene: () => show('fssummer', 1.4, .1) },
    ],
  }))),
  l3s39a_end: plot({
    who: 'wukong', read: true, apart: true, next: 'l3s39b_intro', watch: () => ROOM, card: () => wonCard(YEAR_A, g),
    enter: () => { show('fswheel', -3.1, -3.7, .95); old(-.9, -2.7, { r: .3, mood: 'cheer' }); it(1.6, -2.6, { r: -.3, mood: 'cheer' }); place(4.9, .6); tomorrow(...YEAR_A); sfx.win(); },
    say: V('Bốn mùa đã đứng đúng chỗ! Nhưng máy thời tiết vẫn trống trơn, và gió bắt đầu nổi lên. Nghỉ ở đây hay đi tiếp?', 'The four seasons stand in order! But the weather machine is still empty, and a wind is rising. Rest here, or go on?'),
  }),
};

// ---- Chapter 39B: The weather machine ----------------------------------------------------------------------------------------------------
const SKIES: Row = {
  sun: one(0, 'fssun', 'Mặt trời nhô lên sau đồi: 太阳出来了.', 'The sun rises behind the hill: 太阳出来了.', .95),
  bloom: one(1, 'fsbloom', 'Từng bông hoa mở ra trên cây: 开花.', 'Flower after flower opens on the tree: 开花.', .95),
  moon: one(2, 'fsmoon', 'Mặt trăng nấp sau đám mây: 月亮.', 'The moon hides behind a cloud: 月亮.', .95),
  gale: one(3, 'fsgale', 'Cây nghiêng ngả, mũ bay mất: 风很大.', 'The tree bends and the hat flies off: 风很大.', .95),
};
const SKY = {
  sun: V('Câu này là 太阳出来了: MẶT TRỜI mọc rồi.', 'It says 太阳出来了: the SUN has come out.'), bloom: V('Câu này là 树开花了: cây NỞ HOA rồi.', 'It says 树开花了: the tree is in BLOOM.'),
  moon: V('Câu này là 月亮在哪儿: MẶT TRĂNG ở đâu?', 'It says 月亮在哪儿: where is the MOON?'), gale: V('Câu này là 风很大: GIÓ rất to.', 'It says 风很大: the WIND is strong.'),
};
const SKY_CALLS: Call[] = [
  { need: 'gale', words: ['风'], short: 'l3s39_wind', full: 'l3s39_wind_not', meant: SKY.gale },
  { need: 'bloom', words: ['开花'], short: 'l3s39_bloom', full: 'l3s39_bloom_not', meant: SKY.bloom },
  { need: 'moon', words: ['月亮'], short: 'l3s39_moon', full: 'l3s39_moon_not', meant: SKY.moon },
  { need: 'sun', words: ['太阳'], short: 'l3s39_sun', full: 'l3s39_sun_not', meant: SKY.sun },
];
const RAIN: Row = {
  brella: one(0, 'fsbrella', 'Người này che ô: 伞.', 'This one holds an umbrella: 伞.', .95),
  blow: one(1, 'fsblow', 'Ngoài cửa sổ lá bay vèo vèo: 外面在刮风.', 'Leaves fly past the window: 外面在刮风.', .95),
  sun: one(2, 'fssun', 'Đây là mặt trời. Không ai nhắc tới nó.', 'This is the sun. Nobody spoke of it.', .95),
  coat: one(3, 'fscoat', 'Người này mặc áo mưa vàng: 雨衣.', 'This one wears a yellow raincoat: 雨衣.', .95),
};
const RAIN_CALLS: Call[] = [
  { need: 'coat', words: ['雨衣'], short: 'l3s39_coat', full: 'l3s39_coat_not', meant: V('请穿雨衣: hãy mặc ÁO MƯA.', '请穿雨衣: please put on a RAINCOAT.') },
  { need: 'blow', words: ['刮'], short: 'l3s39_blow', full: 'l3s39_blow_not', meant: V('外面在刮风: bên ngoài đang THỔI gió.', '外面在刮风: the wind is BLOWING outside.') },
  { need: 'brella', words: ['伞'], short: 'l3s39_brella', full: 'l3s39_brella_not', meant: V('我带了伞: mình mang Ô rồi.', '我带了伞: I have brought an UMBRELLA.') },
];

let turnB = 0;
const askSky = (): void => { old(-3.6, .2, { r: .4, mood: turnB === 2 ? '' : 'wave' }); show((['fsblow', 'fskcoat', 'fsmoon'] as const)[turnB] ?? 'fsmoon', 3.6, -.3, .72); };
const actB = acts(() => turnB, ['fsblow', 'fscoat', 'fsmoon'], ['fsbloom', 'fsflip', 'fssun']);
const skyAct = (_: string[], right: boolean): void => { actB(right); if (right) turnB++; };
const SKY_ASKS: Errand[] = [
  { slots: [['外面', '里面'], ['不在', '在'], ['开花', '刮风']], want: ['外面', '在', '刮风'], about: ['外面', '在', '刮', '风'], line: lineOf('l3s39_blow'), does: skyAct,
    say: V('Bác đang tưới cây trong nhà kính, chẳng hay biết gì. Báo cho bác: BÊN NGOÀI ĐANG THỔI GIÓ!', 'The keeper waters plants in the glasshouse, and has not noticed. Say it: THE WIND IS BLOWING OUTSIDE!'), said: V('Bác ngó ra, cái mũ suýt bay! Bác cần một thứ để mặc.', 'The keeper looks out, and nearly loses the hat! Something to put on, quick!'),
    gag: got => told(got.join(''), `${{ 外面: 'Bên ngoài', 里面: 'Bên trong' }[got[0]]} ${{ 在: 'đang', 不在: 'không' }[got[1]]} ${{ 刮风: 'thổi gió', 开花: 'nở hoa' }[got[2]]}.`, `${{ 外面: 'Outside', 里面: 'Inside' }[got[0]]} ${{ 在: 'it is', 不在: 'it is not' }[got[1]]} ${{ 刮风: 'blowing', 开花: 'blooming' }[got[2]]}.`, [
      V('Bác lục khắp nhà kính tìm ngọn gió. BÊN NGOÀI là 外面!', 'The keeper searches the whole glasshouse for a wind. OUTSIDE is 外面!'), V('Bác yên tâm bước ra, và bay luôn cả bình tưới. ĐANG là 在.', 'The keeper steps out quite calmly, and off flies the watering can. It IS happening: 在.'), V('Bát Giới há miệng, hoa nở đầy trong mồm. THỔI GIÓ là 刮风.', 'Pigsy opens his mouth, and it is full of flowers. For the wind to BLOW is 刮风.')], got, ['外面', '在', '刮风']) },
  { slots: [['别', '请'], ['给我', '给猫'], ['雨衣', '伞']], want: ['请', '给我', '雨衣'], about: ['请', '给', '我', '雨衣'], line: lineOf('l3s39_please_coat'), does: skyAct,
    say: V('Gió này mà che ô thì hỏng. Nói giúp bác: ĐƯA MÌNH ÁO MƯA NHÉ!', 'No umbrella would survive this wind. Say it for the keeper: PLEASE GIVE ME THE RAINCOAT!'), said: V('Áo mưa vừa khít! Mây kéo kín trời, Quỷ Nuốt Chữ ngẩng lên tìm.', 'The raincoat fits! Clouds cover the sky, and the Word-Eater looks up for something.'),
    gag: got => told(got.join(''), `${{ 请: 'Hãy', 别: 'Đừng' }[got[0]]} đưa ${{ 给我: 'mình', 给猫: 'mèo' }[got[1]]} ${{ 雨衣: 'áo mưa', 伞: 'chiếc ô' }[got[2]]}.`, `${{ 请: 'Please', 别: 'Don’t' }[got[0]]} give ${{ 给我: 'me', 给猫: 'the cat' }[got[1]]} the ${{ 雨衣: 'raincoat', 伞: 'umbrella' }[got[2]]}.`, [
      V('Mọi người giấu hết đồ ra sau lưng. Xin thì dùng 请!', 'Everybody hides their things behind their backs. To ask for something, say 请!'), V('Con mèo mặc vào, tay áo dài lê thê. Đưa MÌNH là 给我.', 'The cat puts it on, and trips over the sleeves. Give ME is 给我.'), V('Phụt! Chiếc ô lật ngược, kéo Bát Giới bay lên. ÁO MƯA là 雨衣.', 'Whoosh! The umbrella turns inside out and lifts Pigsy off the ground. A RAINCOAT is 雨衣.')], got, ['请', '给我', '雨衣']) },
  { slots: [['太阳', '月亮'], ['在', '去'], ['哪儿', '这儿']], want: ['月亮', '在', '哪儿'], about: ['月亮', '在', '哪儿'], line: lineOf('l3s39_moon'), does: skyAct,
    say: V('Quỷ Nuốt Chữ hứa chúc trăng ngủ ngon, mà nhìn mãi không ra. Hỏi giúp nó: MẶT TRĂNG Ở ĐÂU?', 'The Word-Eater has promised to say good night to the moon, and cannot find it. Ask for it: WHERE IS THE MOON?'),
    gag: got => told(got.join(''), `${{ 月亮: 'Mặt trăng', 太阳: 'Mặt trời' }[got[0]]} ${{ 在: 'ở', 去: 'đi' }[got[1]]} ${{ 哪儿: 'đâu?', 这儿: 'đây.' }[got[2]]}`, `${{ 月亮: 'The moon', 太阳: 'The sun' }[got[0]]} ${{ 在: 'is', 去: 'goes' }[got[1]]} ${{ 哪儿: '… where?', 这儿: 'here.' }[got[2]]}`, [
      V('Mặt trời ló ra: “Gọi tôi à?” Chói mắt quá! MẶT TRĂNG là 月亮.', 'Out pops the sun: “You called?” Much too bright! The MOON is 月亮.'), V('Nó tưởng trăng xách vali đi chơi. Ở là 在.', 'Now the Word-Eater thinks the moon has packed a suitcase. To BE somewhere is 在.'), V('Cả bọn nhìn xuống chân, tìm trăng trong cỏ. Ở ĐÂU là 哪儿.', 'So they all look down, and search for the moon in the grass. WHERE is 哪儿.')], got, ['月亮', '在', '哪儿']) },
];

/** What the keeper may be handed. The weather decides: an umbrella in the wind turns inside out. */
const GEAR = ['brella', 'coat', 'warm', 'water'] as const, KIT: Record<typeof GEAR[number], { what: Thing; x: number; is: Both }> = {
  brella: { what: 'fskbrella', x: -4.2, is: V('Đây là 伞, chiếc ô.', 'This is 伞, the umbrella.') }, coat: { what: 'fskcoat', x: -1.4, is: V('Đây là 雨衣, áo mưa.', 'This is 雨衣, the raincoat.') },
  warm: { what: 'fskwarm', x: 1.4, is: V('Đây là áo bông mùa đông.', 'This is a winter coat.') }, water: { what: 'fskwater', x: 4.2, is: V('Đây là 水, cốc nước.', 'This is 水, a glass of water.') },
};
const HANDS: { need: typeof GEAR[number]; key: string; words: string[]; meant: Both; said: Both }[] = [
  { need: 'coat', key: 'l3s39_give_coat', words: ['刮', '风', '雨衣'], meant: V('Bác nói 外面在刮风，请给我雨衣: có gió, cần ÁO MƯA.', 'The keeper said 外面在刮风，请给我雨衣: it is windy, so it must be the RAINCOAT.'), said: V('Dải gió đã lên máy! Gió lặng, nhưng mưa vẫn rơi. Nghe tiếp.', 'The strip of wind is mounted! The wind drops, but it still rains. Listen again.') },
  { need: 'brella', key: 'l3s39_give_brella', words: ['风', '伞'], meant: V('Bác nói 没有风了，请给我伞: hết gió thì cần Ô.', 'The keeper said 没有风了，请给我伞: no more wind, so now the UMBRELLA.'), said: V('Dải mưa đã lên máy! Mây tan dần. Nghe lần cuối.', 'The strip of rain is mounted! The clouds go away. Listen once more.') },
  { need: 'water', key: 'l3s39_give_water', words: ['太阳'], meant: V('Bác nói 太阳出来了，请给我水: MẶT TRỜI ra rồi, bác khát nước.', 'The keeper said 太阳出来了，请给我水: the SUN is out, and that makes one thirsty for water.'), said: V('', '') },
];
const STRIPS = ['fsskya', 'fsskyb', 'fsskyc', 'fsskyd'] as const;
const kit = (): void => { clearCloth(); for (const k of GEAR) show(KIT[k].what, KIT[k].x, -.6, .95); show(STRIPS[turned], 0, -3.7, 1.1); };
const machine = (): Step => {
  const s = byEar(craft, {
    who: 'villager', kind: 'T10', words: ['刮', '风', '雨衣', '伞', '太阳'], from: [2.8, 4.8], folk: [], next: 'l3s39b_pig', watch: FOUR, enter: () => { turned = 0; kit(); }, calm: kit,
    spots: Object.fromEntries(GEAR.map(k => [k, { x: KIT[k].x, z: 1.1, y: 3.1, button: V('Đưa cho bác', 'Hand it over') }])),
    say: V('Bác leo lên lắp máy thời tiết, trời đổi liên tục. Nghe thời tiết rồi đưa đúng món bác cần!', 'The keeper climbs up to fix the weather machine, and the sky keeps changing. Listen to the weather, and hand over what is needed!'),
    after: () => V('Đủ ba dải: gió, mưa, nắng. Máy thời tiết chạy rồi!', 'Wind, rain and sun, all three strips: the weather machine is running!'),
    rounds: () => HANDS.map((d): Heard => ({
      line: hears(d.key, d.key + '_not'), need: d.need, words: d.words, win: () => { turned++; kit(); burst(0, 3, -3.2, 30, GOLD); sfx.good(); }, next: d.said,
      wrong: id => { const m = both(KIT[id as typeof GEAR[number]].is, d.meant); return id === 'brella' && d.need === 'coat' ? V(`${m.vi} Phụt! Gió lật ngược chiếc ô. Bác vuốt lại, treo về chỗ cũ.`, `${m.en} Whoosh! The wind turns the umbrella inside out. The keeper straightens it and hangs it back.`) : V(`${m.vi} Bác lắc đầu, treo nó về chỗ cũ.`, `${m.en} The keeper shakes a head and hangs it back.`); },
    })),
  });
  return readable(Object.assign(slip(s, t => { const k = t.id as typeof GEAR[number]; if (k === 'brella' && turned === 0) { spread.delete(KIT.brella.what); show('fsflip', KIT.brella.x, -.6, .95); burst(KIT.brella.x, 1.8, -.3, 24, GREY); } }, kit), { label: V('Nghe thời tiết rồi đưa đồ', 'Listen and hand it over'), name: () => KEEPER }));
};

const TWO: Record<string, Step> = {
  l3s39b_intro: plot(halves(tell({
    who: 'villager', name: () => KEEPER, line: () => 'l3s39_blow', next: 'l3s39b_teach1', watch: ROOM,
    enter: () => { fresh(); show('fsskya', -3.2, -4.6, .8); old(-1.1, -2.6, { r: .3, mood: 'wave' }); it(1.7, -2.5, { r: -.3 }); place(4.9, .7); },
    text: () => V('Máy thời tiết có ba ô cửa, ô nào cũng trống. Thế nên trời muốn làm gì thì làm: vừa nắng vừa mưa, gió thổi bay cả mũ. Phải lắp lại từng dải thời tiết một!', 'The weather machine has three windows, and all of them are empty. So the sky does as it likes: sun and rain at once, and a wind that steals hats. Its strips must go back in, one by one!'),
  }))),
  l3s39b_teach1: plot(teach({
    who: 'sandy', next: 'l3s39b_read',
    list: [
      { ch: '花', word: '开花', only: PARTS.花, say: V('艹 cỏ ở trên. Viết 化, biến hóa: cỏ hóa thành 花 hoa! 开花, NỞ HOA!', '艹, grass, is on top. Write 化, to change: the grass turns into 花, a flower! 开花, to BLOOM!'), does: alone('fsbloom') },
      { ch: '阳', word: '太阳', only: PARTS.阳, say: V('阝 sườn đồi ở bên trái. Viết 日, mặt trời: 太阳, MẶT TRỜI!', '阝, a hillside, is on the left. Write 日, the sun: 太阳, the SUN!'), does: alone('fssun') },
      { ch: '亮', word: '月亮', only: PARTS.亮, say: V('Tòa nhà cao ở trên. Viết 几: 亮, sáng. 月 trăng + 亮: MẶT TRĂNG!', 'A tall house is on top. Write 几: 亮, bright. 月 moon + 亮: the MOON!'), does: alone('fsmoon') },
      { ch: '风', word: '风', say: V('Một khung buồm căng, bên trong chéo hai nét: 风, GIÓ!', 'A full sail with two crossed strokes inside: 风, the WIND!'), does: alone('fsgale') },
    ],
    after: V('Trăng thì mùa nào cũng có. Nó không thuộc riêng mùa nào cả!', 'The moon shines in every season. It belongs to none of them alone!'),
  })),
  l3s39b_read: plot(readTo({
    who: 'sandy', name: V('Chú thích dưới ảnh', 'A caption'), label: V('Đọc rồi tới đúng chỗ', 'Read and go there'), button: V('Dán ở đây', 'Stick it here'), words: ['开花', '太阳', '月亮', '风'], row: SKIES, next: 'l3s39b_hear1',
    say: V('Chú thích bay khỏi ảnh thời tiết. Đọc từng dòng rồi dán vào đúng ảnh!', 'The captions have blown off the weather pictures. Read each one, and stick it where it belongs!'),
    after: V('Ảnh nào chú thích nấy! Giờ nghe tiếng ngoài trời.', 'Every picture has its caption! Now listen to what they say outside.'),
    notices: [
      { line: 'l3s39_bloom', words: ['开花'], need: 'bloom', meant: SKY.bloom, said: V('Đúng cây nở hoa! Dòng tiếp theo.', 'The tree in bloom! Next one.') },
      { line: 'l3s39_moon', words: ['月亮'], need: 'moon', meant: SKY.moon, said: V('Đúng mặt trăng đang nấp! Dòng tiếp theo.', 'The hiding moon! Next one.') },
      { line: 'l3s39_wind', words: ['风'], need: 'gale', meant: SKY.gale, said: V('Đúng trận gió to! Còn một dòng.', 'The strong wind! One left.') },
      { line: 'l3s39_sun', words: ['太阳'], need: 'sun', meant: SKY.sun, said: V('', '') },
    ],
  })),
  l3s39b_hear1: plot(hearFour({
    row: SKIES, calls: SKY_CALLS, next: 'l3s39b_ink1', name: () => KEEPER, stand: () => {},
    label: V('Nghe rồi tìm đúng cảnh', 'Listen and find the scene'), button: V('Cảnh này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Bác đứng trên nóc máy, đọc dự báo thời tiết. Nghe rồi tới đúng cảnh!', 'From the top of the machine the keeper reads the forecast. Listen, and go to the right scene!'),
    after: V('Gió, hoa, trăng, mặt trời: nghe là biết ngay!', 'Wind, flowers, moon and sun: you know them by ear!'),
  })),
  l3s39b_ink1: plot(mend({
    who: 'tripitaka', words: ['开花', '太阳', '月亮', '风'], trace: true, hide: true, next: 'l3s39b_teach2',
    get only() { return { 花: PARTS.花, 阳: PARTS.阳, 亮: PARTS.亮, ...gaps({ 开: [2, 3] }) }; },
    holes: [
      { hz: '树开花了', at: [1, 2], caption: V('cây nở hoa rồi', 'the tree blooms'), line: '开花' },
      { hz: '太阳出来了', at: [0, 1], caption: V('mặt trời mọc rồi', 'the sun is out'), line: '太阳' },
      { hz: '月亮在哪儿', at: [0, 1], caption: V('mặt trăng ở đâu', 'where is the moon'), line: '月亮' },
      { hz: '风很大', at: 0, caption: V('gió rất to', 'a strong wind'), line: '风' },
    ],
    say: i => [V('Mưa làm nhòe hết chú thích! “Cây NỞ HOA rồi”: 开, rồi 花.', 'Rain has washed out the captions! “The tree is in BLOOM”: 开, then 花.'), V('“MẶT TRỜI mọc rồi”: 太, rồi 阳.', '“The SUN has come out”: 太, then 阳.'), V('“MẶT TRĂNG ở đâu”: 月, rồi 亮.', '“Where is the MOON”: 月, then 亮.'), V('“GIÓ rất to”: 风.', '“The WIND is strong”: 风.')][i],
    after: V('Chú thích rõ rồi. Nhưng trời lại sầm xuống!', 'The captions are clear. But the sky is getting dark again!'),
  })),
  l3s39b_teach2: plot(teach({
    who: 'tripitaka', next: 'l3s39b_signs',
    list: [
      { ch: '刮', word: '刮', only: PARTS.刮, say: V('舌 cái lưỡi ở bên trái. Viết 刂, con dao: gió sắc như dao, 刮风, THỔI GIÓ!', '舌, a tongue, is on the left. Write 刂, a knife: the wind cuts like one, 刮风, the wind BLOWS!'), does: alone('fsblow') },
      { ch: '伞', word: '伞', say: V('人 cái tán ở trên, nan và cán ở dưới. Nhìn là ra ngay: 伞, CÁI Ô!', '人, a cloth, on top, and ribs and a handle below. You can see it: 伞, an UMBRELLA!'), does: alone('fsbrella') },
      { ch: '衣', word: '雨衣', say: V('雨 mưa + 衣 áo. Viết 衣, có cổ và hai tay áo: 雨衣, ÁO MƯA!', '雨 rain + 衣 clothes. Write 衣, with a collar and two sleeves: 雨衣, a RAINCOAT!'), does: alone('fscoat') },
    ],
    after: V('刮风 thì mặc 雨衣, đừng mang 伞. Rồi bạn sẽ thấy vì sao!', 'When it is 刮风, wear a 雨衣 and leave the 伞. You will soon see why!'),
  })),
  l3s39b_signs: plot(impostor({
    who: 'sandy', words: ['刮', '伞', '雨衣', '风'], next: 'l3s39b_hear2',
    say: V('Kho đồ đi mưa treo biển, nhưng gió đổi chỗ một tấm. Tấm nào?', 'There are signs in the rain store, but the wind has swapped one. Which?'),
    after: V('Kho gọn gàng rồi! Giờ nghe khách nói gì.', 'The store is in order! Now hear what the visitors say.'),
    rounds: [
      { said: V('Đúng! Màu vàng, có mũ trùm là 雨衣. Thêm lượt nữa.', 'Right! Yellow, with a hood: a 雨衣. Once more.'), stands: [
        { hz: '伞', under: thing('fsbrella', .95), no: V('Tán xòe trên đầu: 伞 đúng rồi.', 'It is spread overhead: 伞 is right.'), words: ['伞'] },
        { hz: '刮风', under: thing('fsblow', .95), no: V('Lá bay ngoài cửa sổ: 刮风 đúng rồi.', 'Leaves fly past the window: 刮风 is right.'), words: ['刮', '风'] },
        { hz: '伞', under: thing('fscoat', .95), lies: true, truth: '雨衣', words: ['雨衣'] },
      ] },
      { said: V('Đúng! Ngoài kia đang 刮风. Lượt cuối.', 'Right! Out there it is 刮风. Last one.'), stands: [
        { hz: '开花', under: thing('fsblow', .95), lies: true, truth: '刮风', words: ['刮', '风'] },
        { hz: '雨衣', under: thing('fscoat', .95), no: V('Màu vàng, có mũ trùm: 雨衣 đúng rồi.', 'Yellow, with a hood: 雨衣 is right.'), words: ['雨衣'] },
        { hz: '伞', under: thing('fsbrella', .95), no: V('Tán xòe trên đầu: 伞 đúng rồi.', 'It is spread overhead: 伞 is right.'), words: ['伞'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '雨衣', under: thing('fscoat', .95), no: V('Màu vàng, có mũ trùm: 雨衣 đúng rồi.', 'Yellow, with a hood: 雨衣 is right.'), words: ['雨衣'] },
        { hz: '椅子', under: thing('fsbrella', .95), lies: true, truth: '伞', words: ['伞'] },
        { hz: '刮风', under: thing('fsblow', .95), no: V('Lá bay ngoài cửa sổ: 刮风 đúng rồi.', 'Leaves fly past the window: 刮风 is right.'), words: ['刮', '风'] },
      ] },
    ],
  })),
  l3s39b_hear2: plot(hearFour({
    row: RAIN, calls: RAIN_CALLS, next: 'l3s39b_say', name: () => SOMEBODY, stand: () => {},
    label: V('Nghe rồi tìm đúng cảnh', 'Listen and find the scene'), button: V('Cảnh này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Khách chạy mưa, vừa chạy vừa gọi nhau. Nghe rồi tới đúng cảnh!', 'The visitors run from the rain and call to each other. Listen, and go to the right scene!'),
    after: V('Gió, ô, áo mưa: chẳng lẫn món nào!', 'The wind, the umbrella, the raincoat: no mix-up at all!'),
  })),
  l3s39b_say: plot(counted(() => { turnB = 0; }, errands(beside(askSky), {
    who: 'wukong', words: ['外面', '在', '刮', '风', '请', '给', '我', '雨衣', '月亮', '哪儿'], whole: true, next: 'l3s39b_ink2',
    after: V('Trăng ló ra sau đám mây, tròn vành vạnh. “Ngủ ngon nhé!” Giờ thì lắp máy!', 'The moon comes out from behind its cloud, quite round. “Good night!” And now for the machine!'), rounds: SKY_ASKS,
  }))),
  l3s39b_ink2: plot(mend({
    who: 'tripitaka', words: ['刮', '伞', '雨衣'], hide: true, next: 'l3s39b_gear',
    get only() { return { 刮: PARTS.刮, 伞: PARTS.伞, 雨: PARTS.雨 }; },
    holes: [
      { hz: '在刮风', at: 1, caption: V('đang thổi gió', 'the wind blows'), line: '刮' },
      { hz: '我带了伞', at: 3, caption: V('mình mang ô rồi', 'I have an umbrella'), line: '伞' },
      { hz: '请穿雨衣', at: [2, 3], caption: V('hãy mặc áo mưa', 'wear a raincoat'), line: '雨衣' },
    ],
    say: i => [V('Viết tờ dặn dò cho khách, từ trí nhớ! “Đang THỔI gió”: 刮.', 'Write the notice for the visitors, from memory! “The wind is BLOWING”: 刮.'), V('“Mình mang Ô rồi”: 伞.', '“I have brought an UMBRELLA”: 伞.'), V('“Hãy mặc ÁO MƯA”: 雨, rồi 衣.', '“Please put on a RAINCOAT”: 雨, then 衣.')][i],
    after: V('Tờ dặn dò dán xong. Bác leo lên máy rồi kìa!', 'The notice is up. And there goes the keeper, up the machine!'),
  })),
  l3s39b_gear: plot(machine()),
  l3s39b_pig: plot(readable(lies({
    words: ['月亮', '刮', '风', '伞', '开花'], next: 'l3s39b_end',
    say: V('Lượt hai: máy đổi cảnh, và Bát Giới làm dự báo viên. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: the machine changes the scenes, and Pigsy reads the forecast. If it fits, walk to 对. If not, to 不对!'),
    after: V('Dự báo của Bát Giới: “Chiều nay có mưa bánh bao.”', 'Pigsy’s forecast: “This afternoon it will rain buns.”'),
    rounds: [
      { line: lineOf('l3s39_is_moon'), honest: false, words: ['月亮'], no: V('Tròn, vàng, chói chang giữa ban ngày: đó là 太阳, không phải 月亮!', 'Round, yellow and blazing in broad daylight: that is the 太阳, not the 月亮!'), scene: () => show('fssun', 1.4, .1) },
      { line: lineOf('l3s39_blow'), honest: true, words: ['刮', '风'], no: V('Lá bay vèo vèo ngoài cửa sổ: 外面在刮风 là đúng!', 'Leaves fly past the window: 外面在刮风 is true!'), scene: () => show('fsblow', 1.4, .1) },
      { line: lineOf('l3s39_is_brella'), honest: false, words: ['伞'], no: V('Có tay áo, có mũ trùm: đó là 雨衣, không phải 伞!', 'It has sleeves and a hood: that is a 雨衣, not a 伞!'), scene: () => show('fskcoat', 1.4, .1) },
      { line: lineOf('l3s39_bloom'), honest: true, words: ['开花'], no: V('Hoa đang mở ra kìa: 树开花了 là đúng!', 'Look, the flowers are opening: 树开花了 is true!'), scene: () => show('fsbloom', 1.4, .1) },
    ],
  }))),
  l3s39b_end: plot({
    who: 'wukong', read: true, apart: true, next: 'l3s39c_intro', watch: () => ROOM, card: () => wonCard(YEAR_B, g),
    enter: () => { show('fsskyd', -3.2, -4.6, .8); old(-.9, -2.7, { r: .3, mood: 'cheer' }); it(1.6, -2.6, { r: -.3, mood: 'cheer' }); place(4.9, .6); tomorrow(...YEAR_B); sfx.win(); },
    say: V('Máy thời tiết chạy êm ru! Nhưng cái bóng trên đồng hồ mặt trời cứ dài ra, không chịu dừng. Nghỉ ở đây hay ra xem thử?', 'The weather machine hums along! But the shadow on the sundial keeps growing, and will not stop. Rest here, or go and have a look?'),
  }),
};

// ---- Chapter 39C: A shadow grows ---------------------------------------------------------------------------------------------------------
const TURNING: Row = {
  ice: one(0, 'fsice', 'Cốc nước này thành cốc băng: 水变成冰.', 'The water in the cup becomes ice: 水变成冰.', .95),
  cool: one(1, 'fscool', 'Ngồi dưới bóng cây, quạt nhè nhẹ: 凉快.', 'In the shade of a tree, with a fan: 凉快.', .95),
  hot: one(2, 'fshot', 'Người này nóng đỏ cả mặt. Không ai nhắc tới.', 'This one is red with heat. Nobody spoke of it.', .95),
  cold: one(3, 'fscold', 'Nhiệt kế tụt xuống, người run cầm cập: 变冷.', 'The thermometer drops and somebody shivers: 变冷.', .95),
};
const TURNING_CALLS: Call[] = [
  { need: 'cold', words: ['变'], short: 'l3s39_cold', full: 'l3s39_cold_not', meant: V('天变冷了: trời TRỞ lạnh rồi.', '天变冷了: it has TURNED cold.') },
  { need: 'cool', words: ['凉快'], short: 'l3s39_cool', full: 'l3s39_cool_not', meant: V('这里很凉快: ở đây rất MÁT MẺ.', '这里很凉快: it is nice and COOL here.') },
  { need: 'ice', words: ['变成'], short: 'l3s39_ice', full: 'l3s39_ice_not', meant: V('水变成冰了: nước BIẾN THÀNH băng rồi.', '水变成冰了: the water has TURNED INTO ice.') },
];
const ALBUM: Row = {
  shine: one(0, 'fsshine', 'Tia nắng rọi lên cái cây: 照在树上.', 'Sunbeams fall on the tree: 照在树上.', .95),
  many: one(1, 'fsmany', 'Kim quay hết nắng tới mưa, tới gió, tới tuyết: 变化很大.', 'The hand goes from sun to rain, wind and snow: 变化很大.', .95),
  ice: one(2, 'fsice', 'Nước thành băng: 变成冰.', 'Water becomes ice: 变成冰.', .95),
  strip: one(3, 'fstrenda', 'Ba ảnh liền nhau, ảnh sau lạnh hơn ảnh trước: 越来越冷.', 'Three pictures in a row, each colder than the last: 越来越冷.', .8),
};
const SHOT = {
  shine: V('Câu này là 太阳照在树上: mặt trời CHIẾU lên cây.', 'It says 太阳照在树上: the sun SHINES on the tree.'), many: V('Câu này là 天气变化很大: thời tiết THAY ĐỔI nhiều.', 'It says 天气变化很大: the weather CHANGES a lot.'),
  ice: V('Câu này là 水变成冰了: nước BIẾN THÀNH băng.', 'It says 水变成冰了: the water has TURNED INTO ice.'), strip: V('Câu này là 天越来越冷: trời CÀNG NGÀY CÀNG lạnh.', 'It says 天越来越冷: it gets colder AND COLDER.'),
};
const ALBUM_CALLS: Call[] = [
  { need: 'strip', words: ['越'], short: 'l3s39_colder', full: 'l3s39_colder_not', meant: SHOT.strip },
  { need: 'shine', words: ['照'], short: 'l3s39_shine', full: 'l3s39_shine_not', meant: SHOT.shine },
  { need: 'many', words: ['变化'], short: 'l3s39_change', full: 'l3s39_change_not', meant: SHOT.many },
];

let turnC = 0;
const askShade = (): void => { old(-3.6, .2, { r: .4, mood: turnC === 0 ? 'wave' : '' }); show((['fsice', 'fstrenda', 'fsshine'] as const)[turnC] ?? 'fsshine', 3.6, -.3, .68); };
const actC = acts(() => turnC, ['fsice', 'fscold', 'fsshine'], ['fsmelt', 'fshot', 'fsmoon']);
const shadeAct = (_: string[], right: boolean): void => { actC(right); if (right) turnC++; };
const SHADE_ASKS: Errand[] = [
  { slots: [['猫', '水'], ['变成', '不是'], ['鱼了', '冰了']], want: ['水', '变成', '冰了'], about: ['水', '变成', '冰'], line: lineOf('l3s39_ice'), does: shadeAct,
    say: V('Bác cầm cốc lên uống, mà nước cứng đờ! Nói cho bác biết: NƯỚC BIẾN THÀNH BĂNG RỒI!', 'The keeper lifts a glass, and not a drop comes out! Explain: THE WATER HAS TURNED INTO ICE!'), said: V('Bác gõ vào cốc: cộp cộp. Rồi bác xem lại ba tấm ảnh hôm nay.', 'The keeper taps the glass: clonk. Then out come the three pictures taken today.'),
    gag: got => told(got.join(''), `${{ 水: 'Nước', 猫: 'Mèo' }[got[0]]} ${{ 变成: 'biến thành', 不是: 'không còn là' }[got[1]]} ${{ 冰了: 'băng', 鱼了: 'cá' }[got[2]]} rồi.`, `The ${{ 水: 'water', 猫: 'cat' }[got[0]]} ${{ 变成: 'has turned into', 不是: 'is no longer' }[got[1]]} ${{ 冰了: 'ice', 鱼了: 'a fish' }[got[2]]}.`, [
      V('Con mèo đứng hình, tai đóng băng. Nó giận lắm! NƯỚC là 水.', 'The cat stands frozen, ears and all, and is very cross! WATER is 水.'), V('Bác tin lời, dốc cốc lên: cục băng rơi trúng mũi. BIẾN THÀNH là 变成.', 'The keeper believes it, tips the glass, and the ice lands on a nose. To TURN INTO is 变成.'), V('Một con cá nhảy ra, ngơ ngác nhìn quanh. BĂNG là 冰.', 'Out jumps a fish, and looks round in surprise. ICE is 冰.')], got, ['水', '变成', '冰了']) },
  { slots: [['天', '水'], ['越来越', '不'], ['热', '冷']], want: ['天', '越来越', '冷'], about: ['天', '越', '冷'], line: lineOf('l3s39_colder'), does: shadeAct,
    say: V('Ảnh sau lạnh hơn ảnh trước, cả ba ảnh đều thế. Nói với bác: TRỜI CÀNG NGÀY CÀNG LẠNH!', 'Each picture is colder than the one before. Tell the keeper: IT IS GETTING COLDER AND COLDER!'), said: V('Bác quàng thêm khăn. Rồi mây tách ra, một tia nắng rơi xuống.', 'The keeper puts on a scarf. Then the clouds part, and a sunbeam falls through.'),
    gag: got => told(got.join(''), `${{ 天: 'Trời', 水: 'Nước' }[got[0]]} ${{ 越来越: 'càng ngày càng', 不: 'không' }[got[1]]} ${{ 冷: 'lạnh', 热: 'nóng' }[got[2]]}.`, `The ${{ 天: 'weather', 水: 'water' }[got[0]]} is ${{ 越来越: 'getting more and more', 不: 'not' }[got[1]]} ${{ 冷: 'cold', 热: 'hot' }[got[2]]}.`, [
      V('Bác nhúng ngón tay vào cốc để đo. TRỜI là 天!', 'The keeper dips a finger into the glass to check. The WEATHER, the sky, is 天!'), V('Bác nhìn ba tấm ảnh, rồi nhìn bạn, ngờ vực. CÀNG NGÀY CÀNG là 越来越.', 'The keeper looks at the pictures, and then at you, in doubt. MORE AND MORE is 越来越.'), V('Bát Giới cởi áo, nhảy xuống hồ, rồi kêu thất thanh. LẠNH là 冷.', 'Pigsy takes off his coat, jumps into the pond, and howls. COLD is 冷.')], got, ['天', '越来越', '冷']) },
  { slots: [['月亮', '太阳'], ['照在', '坐在'], ['树上', '车上']], want: ['太阳', '照在', '树上'], about: ['太阳', '照', '在', '树'], line: lineOf('l3s39_shine'), does: shadeAct,
    say: V('Tia nắng dừng đúng một chỗ, và sau nó là một cái bóng dài. Nói xem: MẶT TRỜI CHIẾU LÊN CÂY!', 'The beam stops at one place, and behind it falls a long shadow. Say it: THE SUN SHINES ON THE TREE!'),
    gag: got => told(got.join(''), `${{ 太阳: 'Mặt trời', 月亮: 'Mặt trăng' }[got[0]]} ${{ 照在: 'chiếu lên', 坐在: 'ngồi trên' }[got[1]]} ${{ 树上: 'cây', 车上: 'xe' }[got[2]]}.`, `The ${{ 太阳: 'sun', 月亮: 'moon' }[got[0]]} ${{ 照在: 'shines on', 坐在: 'sits on' }[got[1]]} the ${{ 树上: 'tree', 车上: 'car' }[got[2]]}.`, [
      V('Trời tối sầm, gà đi ngủ, bác vấp phải xe rùa. MẶT TRỜI là 太阳!', 'It goes dark, the hens go to bed, and the keeper falls over a wheelbarrow. The SUN is 太阳!'), V('Nó ngồi phịch xuống, khói bốc lên nghi ngút. CHIẾU là 照.', 'Down it sits, and everything starts to smoke. To SHINE is 照.'), V('Trong vườn làm gì có xe! Bát Giới đi tìm bến xe buýt. CÂY là 树.', 'There is no car in the garden! Pigsy goes off to find the bus stop. A TREE is 树.')], got, ['太阳', '照在', '树上']) },
];

/** A scene and three ways to finish the sentence about it. start: that sentence, with □ for what is missing. oops: what a wrong one would look like, and why it is wrong. */
export interface Scene { strip: Thing; about: Both; start: string; want: string; /** Others that are just as right. */ also?: string[]; signs: string[]; line: string; said: Both; oops: Record<string, [Thing, Both]>; /** The words a wrong one is about, when not all of the step's. */ words?: string[] }
/** Three pictures in a row, and what they say together. One picture alone proves nothing, and the same three from the end to the start say the opposite. */
const TRENDS: Scene[] = [
  { strip: 'fstrenda', start: '天气□了。', want: '越来越冷', signs: ['很冷', '越来越冷', '越来越热'], line: 'l3s39_weather_colder', about: V('Nhìn ba ảnh theo số 1, 2, 3.', 'Look at the pictures in the order 1, 2, 3.'), said: V('Đúng: nóng, mát, rồi lạnh buốt. Giờ đảo ngược ba tấm ảnh!', 'Right: hot, cool, and then freezing. Now the three pictures are turned round!'),
    oops: { 很冷: ['fsone', V('很冷 chỉ kể một ảnh, ảnh số 3. Ảnh số 1 thì nóng mà! Phải nói cả ba ảnh.', '很冷 tells of one picture only, number 3. But number 1 is hot! Say what all three tell.')], 越来越热: ['fsmelt', V('越来越热 là càng lúc càng nóng. Người tuyết nghe xong chảy mất nửa người! Hãy đọc từ ảnh 1 tới ảnh 3.', '越来越热 is hotter and hotter. The snowman hears it, and half of it melts away! Read from picture 1 to picture 3.')] } },
  { strip: 'fstrendb', start: '天气□了。', want: '越来越热', signs: ['越来越热', '很热', '越来越冷'], line: 'l3s39_weather_hotter', about: V('Vẫn ba ảnh ấy, nhưng thứ tự đã đổi.', 'The same three pictures, but in another order.'), said: V('Đúng! Vẫn ba tấm ảnh ấy, đổi thứ tự là đổi cả câu chuyện. Giờ nhìn cái bóng.', 'Right! The same three pictures, but another order tells another story. Now look at the shadow.'),
    oops: { 很热: ['fshot', V('很热 chỉ kể ảnh số 3. Ảnh số 1 đang có tuyết kia mà! Phải nói cả ba ảnh.', '很热 tells of picture 3 only. But there is snow in number 1! Say what all three tell.')], 越来越冷: ['fsfrozen', V('越来越冷 là càng lúc càng lạnh. Cánh cửa vườn đóng băng ngay! Thứ tự đã đảo lại rồi.', '越来越冷 is colder and colder. The garden door freezes at once! The order has been turned round.')] } },
  { strip: 'fstrendc', start: '它□了。', want: '越来越长', signs: ['越来越小', '很长', '越来越长'], line: 'l3s39_longer', about: V('它 là cái BÓNG của cây cọc.', 'Here 它 is the SHADOW of the post.'), said: V('Đúng: mặt trời xuống thấp, bóng dài ra. Còn một dải ảnh cuối.', 'Right: as the sun goes down, the shadow grows. One last strip.'),
    oops: { 越来越小: ['fsmelt', V('越来越小 là càng lúc càng nhỏ. Người tuyết teo lại ngay! Nhưng cái bóng thì ảnh 1 ngắn, ảnh 3 dài.', '越来越小 is smaller and smaller, and the snowman shrinks at once! But the shadow is short in picture 1, and long in picture 3.')], 很长: ['fsdial', V('很长 chỉ kể ảnh số 3. Ở ảnh số 1 cái bóng ngắn tũn! Phải nói cả ba ảnh.', '很长 tells of picture 3 only. In number 1 the shadow is tiny! Say what all three tell.')] } },
  { strip: 'fstrendd', start: '它□了。', want: '越来越小', signs: ['越来越大', '越来越小', '很小'], line: 'l3s39_smaller', about: V('它 là VIÊN BĂNG trên bàn.', 'Here 它 is the ICE CUBE on the table.'), said: V('', ''),
    oops: { 越来越大: ['fsfrozen', V('越来越大 là càng lúc càng to. Băng phồng lên, bít luôn cửa vườn! Viên băng đang tan mà.', '越来越大 is bigger and bigger. The ice swells and blocks the garden door! But the cube is melting.')], 很小: ['fsice', V('很小 chỉ kể ảnh số 3. Ở ảnh số 1 viên băng còn to đùng! Phải nói cả ba ảnh.', '很小 tells of picture 3 only. In number 1 the cube is still huge! Say what all three tell.')] } },
];
const SIGN_X = [-.9, 1.8, 4.5];
/** A step of scenes, each with the sentence that is true of it. */
export const finishing = (list: readonly Scene[], o: Pick<Step, 'who' | 'name' | 'label' | 'words' | 'next' | 'after'> & { ask: Both; size?: number; /** Where the player starts, when the scene is too low to look over a head. */ from?: number }): Step => {
  let r = 0, still = false;
  const lay = (): void => { clearCloth(); clearProps(); q.gone = []; show(list[r].strip, -3.6, 0, o.size ?? .92); list[r].signs.forEach((hz, i) => putBoard(i, { hz }, SIGN_X[i], -.1, SIGN_X[i], 9)); };
  const act = (what: Thing): void => { clearCloth(); clearProps(); show(what, 0, -1.6, 1.4); };
  const back = (): void => { still = false; lay(); place(o.from ?? -1.9, 4.8); q.look = 0; paint(); };
  const target = (hz: string, i: number): Target => {
    const v = list[r], here = { x: SIGN_X[i], z: .9, reach: 1.3, y: 3.2, id: hz, words: v.words ?? o.words, button: V('Chọn câu này', 'Choose this one') };
    if (hz !== v.want && !v.also?.includes(hz)) return { ...here, no: v.oops[hz][1], act: () => { still = true; act(v.oops[hz][0]); burst(0, 1.4, -1.4, 24, GREY); later(3, back); } };
    return { ...here, act: () => {
      clearProps(); clearCloth(); show(v.strip, 0, -1.6, 1.15); burst(0, 1.8, -1.2, 34, GOLD); if (r === list.length - 1) { solved(lineOf(v.line)); return; }
      still = true; nextRound(v.said); say(lineOf(v.line)); q.t = -3.2; later(3.2, () => { r++; back(); });
    } };
  };
  return {
    who: o.who, name: o.name, label: o.label, kind: 'T6', words: o.words, next: o.next, after: o.after, apart: true, watch: () => FOUR, at: () => ({ x: 0, z: 1 }),
    get line() { return lineOf(list[r].line); },
    get film() { return q.done ? undefined : () => ({ zh: [list[r].start], open: false }); },
    say: () => both(list[r].about, o.ask),
    enter: () => { r = 0; back(); }, go: () => still ? [] : list[r].signs.map(target),
  };
};
const trends = (): Step => finishing(TRENDS, {
  who: 'sandy', name: () => V('Ba tấm ảnh liền nhau', 'Three pictures in a row'), label: V('Cả ba ảnh kể chuyện gì?', 'What do all three tell?'), words: ['越'], next: 'l3s39c_pig', ask: V('Câu nào kể đúng cả ba?', 'Which words are true of all three?'),
  after: V('Một tấm ảnh chỉ nói bây giờ ra sao. Phải ba tấm mới nói được 越来越!', 'One picture only tells how it is now. It takes three to say 越来越!'),
});

const THREE: Record<string, Step> = {
  l3s39c_intro: plot(halves(tell({
    who: 'villager', name: () => KEEPER, line: () => 'l3s39_weather_colder', next: 'l3s39c_teach1', watch: ROOM,
    enter: () => { fresh(); show('fsdial', -3.2, -3.7, .95); old(-1, -2.6, { r: .3 }); it(1.7, -2.5, { r: -.3 }); place(4.9, .7); },
    text: () => V('Trên đồng hồ mặt trời, cái bóng cứ dài ra. Quỷ Nuốt Chữ thở ra khói trắng. “Một tấm ảnh chỉ cho biết hôm ấy lạnh,” bác nói. “Muốn biết trời đang đổi thế nào, phải xem nhiều tấm liền nhau.”', 'On the sundial the shadow keeps growing. The Word-Eater’s breath makes a white cloud. “One picture only tells you that it was cold that day,” says the keeper. “To see how the weather is changing, you need several in a row.”'),
  }))),
  l3s39c_teach1: plot(teach({
    who: 'sandy', next: 'l3s39c_signs',
    list: [
      { ch: '凉', word: '凉快', only: PARTS.凉, say: V('冫 hơi băng ở bên trái. Viết 京: 凉, mát.', '冫, a touch of ice, is on the left. Write 京: 凉, cool.'), does: alone('fscool') },
      { ch: '快', word: '凉快', only: PARTS.快, say: V('忄 trái tim ở bên trái. Viết 夬: 快, vui. Mát mà vui: 凉快, MÁT MẺ!', '忄, the heart, is on the left. Write 夬: 快, glad. Cool and glad: 凉快, pleasantly COOL!'), does: alone('fscool') },
      { ch: '变', word: '变', only: PARTS.变, say: V('亦 ở trên. Viết 又, lại nữa: lại khác rồi, 变, THAY ĐỔI!', '亦 is on top. Write 又, “again”: different once more, 变, to CHANGE!'), does: alone('fscold') },
      { ch: '成', word: '变成', say: V('变 đổi + 成 thành. Viết 成: 变成, BIẾN THÀNH thứ khác!', '变 to change + 成 to become. Write 成: 变成, to TURN INTO something else!'), does: alone('fsice') },
    ],
    after: V('变冷: chỉ đổi tính chất. 变成冰: thành hẳn một thứ khác.', '变冷: it only gets colder. 变成冰: it becomes another thing altogether.'),
  })),
  l3s39c_signs: plot(impostor({
    who: 'sandy', words: ['凉快', '变', '变成'], next: 'l3s39c_hear1',
    say: V('Băng tan làm trôi biển, một tấm trôi nhầm chỗ. Tấm nào?', 'Melting ice has washed the signs about, and one is in the wrong place. Which?'),
    after: V('Biển đúng hết! Giờ nghe bác nói.', 'All the signs are right! Now listen to the keeper.'),
    rounds: [
      { said: V('Đúng! Bóng cây, quạt mát là 凉快. Thêm lượt nữa.', 'Right! Shade and a fan: 凉快. Once more.'), stands: [
        { hz: '变冷了', under: thing('fscold', .95), no: V('Nhiệt kế đang tụt: 变冷了 đúng rồi.', 'The thermometer is dropping: 变冷了 is right.'), words: ['变'] },
        { hz: '变成冰', under: thing('fsice', .95), no: V('Nước hóa thành băng: 变成冰 đúng rồi.', 'Water becomes ice: 变成冰 is right.'), words: ['变成'] },
        { hz: '很热', under: thing('fscool', .95), lies: true, truth: '凉快', words: ['凉快'] },
      ] },
      { said: V('Đúng! Nước đã 变成冰. Lượt cuối.', 'Right! The water has 变成冰. Last one.'), stands: [
        { hz: '变成花', under: thing('fsice', .95), lies: true, truth: '变成冰', said: lineOf('l3s39_ice'), words: ['变成'] },
        { hz: '凉快', under: thing('fscool', .95), no: V('Bóng cây, quạt mát: 凉快 đúng rồi.', 'Shade and a fan: 凉快 is right.'), words: ['凉快'] },
        { hz: '变冷了', under: thing('fscold', .95), no: V('Nhiệt kế đang tụt: 变冷了 đúng rồi.', 'The thermometer is dropping: 变冷了 is right.'), words: ['变'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '凉快', under: thing('fscool', .95), no: V('Bóng cây, quạt mát: 凉快 đúng rồi.', 'Shade and a fan: 凉快 is right.'), words: ['凉快'] },
        { hz: '变热了', under: thing('fscold', .95), lies: true, truth: '变冷了', said: lineOf('l3s39_cold'), words: ['变'] },
        { hz: '变成冰', under: thing('fsice', .95), no: V('Nước hóa thành băng: 变成冰 đúng rồi.', 'Water becomes ice: 变成冰 is right.'), words: ['变成'] },
      ] },
    ],
  })),
  l3s39c_hear1: plot(hearFour({
    row: TURNING, calls: TURNING_CALLS, next: 'l3s39c_ink1', name: () => KEEPER, stand: () => {},
    label: V('Nghe rồi tìm đúng cảnh', 'Listen and find the scene'), button: V('Cảnh này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Bác nói mà răng va lập cập. Nghe rồi tới đúng cảnh!', 'The keeper’s teeth are chattering. Listen, and go to the right scene!'),
    after: V('Mát, trở lạnh, thành băng: ba mức khác nhau!', 'Cool, turning cold, turned to ice: three different things!'),
  })),
  l3s39c_ink1: plot(mend({
    who: 'tripitaka', words: ['凉快', '变', '变成'], trace: true, hide: true, next: 'l3s39c_teach2',
    get only() { return { 凉: PARTS.凉, 快: PARTS.快, 变: PARTS.变 }; },
    holes: [
      { hz: '这里很凉快', at: [3, 4], caption: V('ở đây rất mát', 'it is cool here'), line: '凉快' },
      { hz: '天变冷了', at: 1, caption: V('trời trở lạnh rồi', 'it has turned cold'), line: '变' },
      { hz: '水变成冰', at: [1, 2], caption: V('nước biến thành băng', 'water turns to ice'), line: '变成' },
    ],
    say: i => [V('Hơi nước làm mờ mặt kính! “Ở đây rất MÁT MẺ”: 凉, rồi 快.', 'The glass has misted over! “It is COOL here”: 凉, then 快.'), V('“Trời TRỞ lạnh rồi”: phần 又 của 变.', '“It has TURNED cold”: the 又 of 变.'), V('“Nước BIẾN THÀNH băng”: 变, rồi 成.', '“Water TURNS INTO ice”: 变, then 成.')][i],
    after: V('Kính trong lại rồi. Nhìn xem, cái bóng lại dài thêm!', 'The glass is clear. And look, the shadow has grown again!'),
  })),
  l3s39c_teach2: plot(teach({
    who: 'tripitaka', next: 'l3s39c_read',
    list: [
      { ch: '化', word: '变化', say: V('亻 một người đứng, 匕 một người lộn ngược: 化, biến hóa. 变化, sự THAY ĐỔI!', '亻, somebody upright, and 匕, somebody upside down: 化, to transform. 变化, a CHANGE!'), does: alone('fsmany') },
      { ch: '越', word: '越', only: PARTS.越, say: V('走 bước đi ở bên trái. Viết 戉. Dùng hai lần: 越来越冷, CÀNG NGÀY CÀNG lạnh!', '走, to walk, is on the left. Write 戉. Use it twice: 越来越冷, colder AND COLDER!'), does: alone('fstrenda') },
      { ch: '照', word: '照', only: PARTS.照, say: V('日 mặt trời ở trên. Viết 灬, bốn đốm lửa ở dưới: 照, CHIẾU sáng!', '日, the sun, is on top. Write 灬, four sparks of fire, below: 照, to SHINE on!'), does: alone('fsshine') },
    ],
    after: V('越来越 cần nhiều ảnh nối nhau. Một ảnh thì chưa đủ!', '越来越 needs several pictures in a row. One is not enough!'),
  })),
  l3s39c_read: plot(readTo({
    who: 'sandy', name: V('Ghi chú trong album', 'A note in the album'), label: V('Đọc rồi tới đúng chỗ', 'Read and go there'), button: V('Đặt ở đây', 'Put it here'), words: ['变化', '越', '照', '变成'], row: ALBUM, next: 'l3s39c_hear2',
    say: V('Album thời tiết rơi hết ghi chú. Đọc từng dòng rồi đặt vào đúng ảnh!', 'The notes have dropped out of the weather album. Read each one, and put it with its picture!'),
    after: V('Album đủ ghi chú rồi! Ai đó đang đọc to lên.', 'The album has its notes again! And somebody is reading them aloud.'),
    notices: [
      { line: 'l3s39_shine', words: ['照'], need: 'shine', meant: SHOT.shine, said: V('Đúng tia nắng trên cây! Dòng tiếp theo.', 'The sunbeams on the tree! Next note.') },
      { line: 'l3s39_colder', words: ['越'], need: 'strip', meant: SHOT.strip, said: V('Đúng ba ảnh lạnh dần! Dòng tiếp theo.', 'The three pictures that get colder! Next note.') },
      { line: 'l3s39_ice', words: ['变成'], need: 'ice', meant: SHOT.ice, said: V('Đúng cốc nước đóng băng! Còn một dòng.', 'The water that froze! One left.') },
      { line: 'l3s39_change', words: ['变化'], need: 'many', meant: SHOT.many, said: V('', '') },
    ],
  })),
  l3s39c_hear2: plot(hearFour({
    row: ALBUM, calls: ALBUM_CALLS, next: 'l3s39c_say', name: () => SOMEBODY, stand: () => {},
    label: V('Nghe rồi tìm đúng ảnh', 'Listen and find the picture'), button: V('Ảnh này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Có tiếng đọc ghi chú sau hàng rào. Nghe rồi tới đúng ảnh!', 'Somebody reads the notes behind the hedge. Listen, and go to the right picture!'),
    after: V('Thay đổi, càng lúc càng, chiếu sáng: nghe ra cả!', 'Changes, more and more, shining: you heard them all!'),
  })),
  l3s39c_say: plot(counted(() => { turnC = 0; }, errands(beside(askShade), {
    who: 'wukong', words: ['水', '变成', '冰', '天', '越', '冷', '太阳', '照', '在', '树'], whole: true, next: 'l3s39c_ink2',
    after: V('Cái bóng của cây vươn qua cả vườn. Nó đang chỉ về phía nào đó!', 'The shadow of the tree reaches right across the garden. It is pointing somewhere!'), rounds: SHADE_ASKS,
  }))),
  l3s39c_ink2: plot(mend({
    who: 'tripitaka', words: ['变化', '越', '照'], hide: true, next: 'l3s39c_trend',
    get only() { return { 变: PARTS.变, 越: PARTS.越, 照: PARTS.照 }; },
    holes: [
      { hz: '变化很大', at: [0, 1], caption: V('thay đổi rất nhiều', 'it changes a lot'), line: '变化' },
      { hz: '天越来越冷', at: [1, 3], caption: V('trời càng ngày càng lạnh', 'colder and colder'), line: lineOf('l3s39_colder') },
      { hz: '照在树上', at: 0, caption: V('chiếu lên cây', 'shines on the tree'), line: '照' },
    ],
    say: i => [V('Viết nhật ký thời tiết, từ trí nhớ! “THAY ĐỔI rất nhiều”: 变, rồi 化.', 'Write the weather diary, from memory! “It CHANGES a lot”: 变, then 化.'), V('“Trời CÀNG NGÀY CÀNG lạnh”: thiếu cả hai chữ 越.', '“It gets colder AND COLDER”: both 越 are missing.'), V('“CHIẾU lên cây”: 照.', '“SHINES on the tree”: 照.')][i],
    after: V('Nhật ký xong rồi. Giờ xếp ảnh theo thứ tự!', 'The diary is done. Now for the order of the pictures!'),
  })),
  l3s39c_trend: plot(trends()),
  l3s39c_pig: plot(readable(lies({
    words: ['变成', '越', '照', '凉快'], next: 'l3s39c_film',
    say: V('Lượt hai: ảnh đã đổi chỗ, và Bát Giới kể lại cả ngày. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: the pictures have changed places, and Pigsy tells the story of the day. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới thì chỉ có một xu hướng: 越来越 đói.', 'With Pigsy there is only one trend: 越来越 hungry.'),
    rounds: [
      { line: lineOf('l3s39_ice'), honest: true, words: ['变成'], no: V('Nước đã đóng thành băng: 水变成冰了 là đúng!', 'The water has frozen: 水变成冰了 is true!'), scene: () => show('fsice', 1.4, .1) },
      { line: lineOf('l3s39_colder'), honest: false, words: ['越'], no: V('Đọc theo số 1, 2, 3: tuyết, mát, rồi nắng. Trời 越来越热 chứ!', 'Read 1, 2, 3: snow, cool, then sun. It is 越来越热!'), scene: () => show('fstrendb', 1.4, .1, .85) },
      { line: lineOf('l3s39_cool'), honest: false, words: ['凉快'], no: V('Mồ hôi nhễ nhại, mặt đỏ bừng: sao mà 凉快 được!', 'Dripping with sweat and red in the face: that is not 凉快!'), scene: () => show('fshot', 1.4, .1) },
      { line: lineOf('l3s39_shine'), honest: true, words: ['照'], no: V('Tia nắng rọi đúng cái cây: 太阳照在树上 là đúng!', 'The beams fall right on the tree: 太阳照在树上 is true!'), scene: () => show('fsshine', 1.4, .1) },
    ],
  }))),
  l3s39c_film: plot(halves(tell({
    who: 'villager', name: () => KEEPER, line: () => 'l3s39_ahead', next: 'l3s39c_end', watch: ROOM,
    enter: () => { hour(.6); show('fsdial', 0, -4.2, 1); old(-2.6, -2.9, { r: .5, mood: 'wave' }); it(2.6, -2.9, { r: -.5, mood: 'wave' }); place(4.9, .7); sfx.good(); },
    text: () => V('Đúng giờ ăn trưa, cái bóng dừng lại. Nó vắt qua cả khu vườn và chỉ thẳng vào một cánh cổng. “Trường học đấy,” bác giữ vườn nói. “Có người chụp ảnh ở đó, năm nào cũng chụp.”', 'Just in time for lunch the shadow stops. It lies right across the garden, and points straight at a gate. “That’s the school,” says the keeper. “Somebody used to take pictures there, every single year.”'),
  }))),
  l3s39c_end: plot({
    who: 'wukong', read: true, apart: true, next: 'l3s40a_intro', watch: () => ROOM, card: () => wonCard(YEAR_C, g),
    buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('l3s39a_intro') }],
    enter: () => { show('fsgate', -2.9, -3.9, .95); old(-.4, -2.7, { r: -.2, mood: 'wave' }); it(1.8, -2.6, { r: -.4 }); place(4.9, .6); tomorrow(...YEAR_C); sfx.win(); later(.6, () => say(lineOf('l3s39_ahead'))); },
    say: V('Trên bảng tin sau cổng trường: ảnh lớp của bốn năm, ghim chung một chỗ. Năm nào cũng có một bạn mờ mờ. Mai mình đi tiếp nhé!', 'On the board behind the school gate hang four years of class photographs, all pinned together. And every year one pupil is a blur. To be continued!'),
  }),
};

for (const [steps, from] of [[ONE, 'l3s39a_intro'], [TWO, 'l3s39b_intro'], [THREE, 'l3s39c_intro']] as const) onMeadow(steps, from, V('Bốn mùa trước bữa trưa', 'Four seasons before lunch'));
