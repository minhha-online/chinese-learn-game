// The Stop That Ran Away (design/stage-19-plan.md): Stage 19, opening Land 2 (HSK 2) at the village well.
// Chapter 19A catches the bus and metro with a punched ticket, 19B races the runaway sign across two chalk roads,
// 19C aims the sign at the right landmark, freezes the right listener, and boards the first passenger.
import { say, sfx } from '../audio';
import { lineOf } from '../content/content';
import type { Both } from '../game/types';
import { PARTS, wonCard } from '../play/cards';
import { WIDE, byEar, type Heard, type Spot } from '../play/craft';
import { readable } from '../play/listen';
import { mend } from '../play/mend';
import { order as errands } from '../play/order';
import { V, g, q, to, type Focus, type Step } from '../play/play';
import { put, shine, show, thing } from '../play/props';
import { both, halves } from '../play/text';
import { ROOM, close } from '../play/views';
import { clearCloth, scenery, type Guest } from '../world/picnic';
import { burst } from '../world/scene';
import { craft, fresh, gaps, impostor, lies, poof, teach } from './feast';
import { at, beside } from './lost';
import { itsName } from './name';
import { hour, later, onMeadow, place, tell, tomorrow } from './picnic';
import { hears, its } from './shop';

/** The new words of the three chapters (20 HSK 2 entries). */
export const STOP_A = ['车站', '公交车', '地铁', '站', '票', '等', '从'];
export const STOP_B = ['路', '路上', '走', '走路', '打车', '跟', '近'];
export const STOP_C = ['离', '远', '往', '别', '动', '告诉'];

const GOLD = [0xffc23a, 0xfff1cf, 0xff8a2a];
const ELDER = V('Ông lão bên giếng', 'The old villager');
const CHILD = V('Giọng đứa trẻ', 'A child’s voice');
export const FOUR: Focus = { ...WIDE, y: 1.5, d: 12.2, tall: { y: 1, d: 20.5 } };
export const LONG: Focus = { ...ROOM, tall: { ...ROOM.tall, y: .25 } };

/** At the village well plaza in daylight. unfold: how far the paper ticket strip has unrolled (0..3). */
const stop = (s: Step, unfold = 0): Step => {
  const { enter } = s;
  return at('stop')(Object.assign(s, { enter: () => { hour(.28); scenery.unfold = unfold; enter?.(); } }));
};
const it = (x: number, z: number, more: Partial<Guest> = {}): void => put('eater', x, z, { wears: 'new', ...more });
const elder = (x: number, z: number, more: Partial<Guest> = {}): void => put('villager', x, z, more);

export interface Row { [id: string]: { x: number; is: Both; put: (x: number) => void } }
export interface Call { need: string; words: string[]; short: string; full: string; meant: Both }
interface Four { row: Row; calls: Call[]; next: string; say: Both; after: Both; label: Both; button: Both; next1: Both; stand: () => void; /** Who speaks. */ name?: () => Both }
/** Four things in a row, and a line for one of them at a time. */
export const hearFour = (o: Four): Step => {
  const lay = (): void => { clearCloth(); for (const s of Object.values(o.row)) s.put(s.x); o.stand(); };
  const s = byEar(craft, {
    who: 'villager', kind: 'T10', words: [...new Set(o.calls.flatMap(c => c.words))], from: [2.8, 4.8], folk: [], next: o.next, watch: FOUR,
    enter: lay, calm: lay,
    spots: Object.fromEntries(Object.entries(o.row).map(([k, { x }]): [string, Spot] => [k, { x, z: 1, y: 3.3, button: o.button }])),
    say: o.say, after: () => o.after,
    rounds: () => o.calls.map((c): Heard => ({ line: hears(c.short, c.full), need: c.need, words: c.words, win: () => sfx.good(), next: o.next1, wrong: id => both(o.row[id].is, c.meant) })),
  });
  return readable(Object.assign(s, { label: o.label, name: o.name ?? (() => ELDER) }));
};
const fourByEar = (o: Four & { unfold?: number }): Step => stop(hearFour(o), o.unfold ?? 0);

// ---- Chapter 19A: One ticket, three noises ---------------------------------------------------------------------------------------
const VEHICLES: Row = {
  sign: { x: -4.2, put: x => show('stopsign', x, .1, .9), is: V('Biển dừng xe đang chạy lăng xăng: 车站.', 'The scuttling stop sign: 车站.') },
  bus: { x: -1.4, put: x => show('bus', x, .1, .82), is: V('Chiếc xe buýt đỏ trên mặt đường: 公交车.', 'The red bus on the road: 公交车.') },
  metro: { x: 1.4, put: x => show('metro', x, .1, .85), is: V('Đoàn tàu dưới lòng đất: 地铁.', 'The train underground: 地铁.') },
  stand: { x: 4.2, put: x => elder(x, .2), is: V('Ông lão đứng yên ở đây: 站.', 'The old villager standing here: 站.') },
};
const RIDE_CALLS: Call[] = [
  { need: 'sign', words: ['车站'], short: 'st_where_stop', full: 'st_where_stop_not', meant: V('Ông hỏi 车站: bến xe ở đâu?', 'He asked for 车站: where is the bus stop?') },
  { need: 'bus', words: ['公交车'], short: 'st_bus_school', full: 'st_bus_school_not', meant: V('Ông nói 公交车: xe buýt.', 'He said 公交车: the public bus.') },
  { need: 'metro', words: ['地铁'], short: 'st_metro_go', full: 'st_metro_go_not', meant: V('Ông nói 地铁: tàu điện ngầm.', 'He said 地铁: the metro.') },
  { need: 'stand', words: ['站'], short: 'st_stand_here', full: 'st_stand_here_not', meant: V('Ông nói 站在这儿: mời ĐỨNG ở đây.', 'He said 站在这儿: please STAND here.') },
];

const TICKET_ROW: Row = {
  well: { x: -4.2, put: x => show('wellprop', x, .1, .95), is: V('Cái giếng làng, nơi khởi hành: 从.', 'The village well, the departure point: 从.') },
  ticket: { x: -1.4, put: x => show('ticketwell', x, .1, .92), is: V('Tấm vé có đóng dấu giếng: 票.', 'The ticket stamped with the well: 票.') },
  wait: { x: 1.4, put: x => show('busopen', x, .1, .8), is: V('Xe buýt mở cửa giữ sẵn: 等.', 'The bus holding its doors open: 等.') },
  metro: { x: 4.2, put: x => show('metro', x, .1, .8), is: V('Tàu điện ngầm dưới hầm: 地铁.', 'The metro down below: 地铁.') },
};
const TICKET_CALLS: Call[] = [
  { need: 'ticket', words: ['票'], short: 'st_my_ticket', full: 'st_my_ticket_not', meant: V('Ông nói 票: tấm VÉ.', 'He said 票: the TICKET.') },
  { need: 'wait', words: ['等'], short: 'st_wait_moment', full: 'st_wait_moment_not', meant: V('Ông kêu 请等一下: xin ĐỢI một lát.', 'He called 请等一下: please WAIT a moment.') },
  { need: 'well', words: ['从'], short: 'st_from_where', full: 'st_from_where_not', meant: V('Ông hỏi 你从哪儿来: TỪ đâu tới? Cái giếng!', 'He asked 你从哪儿来: FROM where? The well!') },
];

const holdDoor = ([who, where, act]: string[], right: boolean): void => {
  clearCloth(); show(where === '在车站' && act === '等你' ? 'busopen' : 'stopsign', 1.4, .1, .82);
  if (who === '我') elder(-1.6, .2, { r: .4, mood: right ? 'cheer' : 'sad' });
  else put('pigsy', -1.6, .2, { r: .4, mood: 'wave' });
  if (act === '吃饭') show('rice', 2.8, .3, .85);
  poof(right);
};
const holdGag = ([who, where, act]: string[]): Both => {
  if (who === '他') return where === '在学校' ? act === '吃饭' ? V('他在学校吃饭: “Anh ấy ăn cơm ở trường.” Cả làng đang đứng chờ ở bến xe cơ mà!', '他在学校吃饭: “He eats at school.” Everybody is waiting at the bus stop!') : V('他在学校等你: “Anh ấy đợi ở trường.” Nhầm người, nhầm cả bến rồi!', '他在学校等你: “He waits at school.” Wrong person and wrong stop!')
    : act === '吃饭' ? V('他在车站吃饭: “Anh ấy ăn cơm ở bến xe.” Bát Giới nghe tới ăn là quên luôn xe buýt.', '他在车站吃饭: “He eats at the bus stop.” Pigsy forgets the bus as soon as food is named.') : V('他在车站等你: “Anh ấy đợi ở bến xe.” Bạn đang hứa TÔI cơ mà: 我.', '他在车站等你: “He waits at the bus stop.” You meant to say I will wait: 我.');
  return where === '在学校' ? act === '吃饭' ? V('我在学校吃饭: “Mình ăn ở trường.” Cửa xe buýt đóng sập lại mất!', '我在学校吃饭: “I eat at school.” The bus doors almost shut!') : V('我在学校等你: “Mình đợi bạn ở trường.” Biển bến xe chạy mất về phía giếng rồi!', '我在学校等你: “I wait at school.” The stop sign scuttles back to the well!')
    : V('我在车站吃饭: “Mình ăn cơm ở bến xe.” Ông lão cười buồn: “Tôi cần có người ĐỢI kia: 等.”', '我在车站吃饭: “I eat at the bus stop.” The old man sighs: “I needed someone to WAIT: 等.”');
};
const politeWait = ([p, v, t]: string[], right: boolean): void => {
  clearCloth(); show(right ? 'busopen' : 'bus', 1.4, .1, .82); elder(-1.6, .2, { r: .4, mood: right ? 'cheer' : 'sad' });
  if (t === '面包') show('bread', 2.8, .3, .85);
  poof(right);
};
const waitGag = ([p, v, t]: string[]): Both => {
  if (p === '不要') return v === '坐' ? t === '面包' ? V('不要坐面包: “Đừng ngồi lên bánh mì!” Đúng thật, nhưng ông lão đang chạy theo xe buýt!', '不要坐面包: “Don’t sit on the bread!” Fair advice, but the old man is chasing a bus!') : V('不要坐一下: “Đừng ngồi một lát.” Xe vẫn chạy mất, phải bảo 请等一下!', '不要坐一下: “Don’t sit for a moment.” The bus rolls on. Say 请等一下!')
    : t === '面包' ? V('不要等面包: “Đừng đợi bánh mì.” Bánh mì có chạy đâu, xe buýt mới chạy!', '不要等面包: “Don’t wait for bread.” Bread doesn’t run away, the bus does!') : V('不要等一下: “Đừng đợi chút nào!” Thế là cửa đóng sập trước mũi ông!', '不要等一下: “Don’t wait a second!” The doors shut right in his face!');
  return v === '坐' ? t === '面包' ? V('请坐面包: “Mời ngồi lên bánh mì!” Ổ bánh bẹp dí dưới đất.', '请坐面包: “Please sit on the bread!” The loaf is flat as a pancake.') : V('请坐一下: “Mời ngồi một lát.” Ghế còn trống, nhưng ông chưa lên được xe. ĐỢI là 等!', '请坐一下: “Please sit for a moment.” The seats are empty, he just needs to board. WAIT is 等!')
    : V('请等面包: “Xin đợi bánh mì.” Hôm nay mình đợi ông lão, chỉ 一下 thôi!', '请等面包: “Please wait for bread.” Today we wait for the old man: 一下!');
};

const ONE: Record<string, Step> = {
  ra_intro: stop(halves(tell({
    who: 'villager', name: () => ELDER, line: () => 'st_im_here', next: 'ra_teach1', watch: LONG,
    enter: () => { fresh(); show('bus', .4, -3.8, .92); show('stopsign', 3.1, -2.9, .88); elder(-1.6, -2.8, { r: .4, mood: 'wave' }); it(-2.9, -2.5, { r: .5 }); place(4.8, .5); },
    text: () => V(`Chiếc đèn cuối cùng có dính tấm vé xe buýt: 我在这儿! Xe đỏ 9999 lăn tới bên giếng, biển bến xe bỏ chạy ba bước. ${itsName()} vội ấn phẳng tờ giấy vé!`, `The last lantern has a bus ticket stuck to it: 我在这儿! A red bus marked 9999 rolls round the well, and the stop sign scuttles away. ${itsName()} holds the paper flat!`),
  })), 0),
  ra_teach1: stop(teach({
    who: 'sandy', next: 'ra_signs1',
    list: [
      { ch: '站', word: '车站', only: PARTS.站, say: V('立 đứng ở bên trái. Viết 占 bên phải: bến xe, nơi xe dừng!', '立 stands on the left. Write 占 on the right: a bus stop!'), does: () => { clearCloth(); show('stopsign', 0, -2); shine(); } },
      { ch: '公', word: '公交车', say: V('八 ở trên, 厶 ở dưới: của CHUNG mọi người. 公交车 là xe buýt!', '八 above, 厶 below: for everyone. 公交车 is a public bus!'), does: () => { clearCloth(); show('bus', 0, -2.2, .9); shine(); } },
      { ch: '交', word: '公交车', say: V('Các con đường giao nhau: 交. Ghép với 公 và 车 thành xe buýt.', 'Roads that cross each other: 交. With 公 and 车 it makes a public bus.'), does: () => { clearCloth(); show('busopen', 0, -2.2, .9); shine(); } },
      { ch: '铁', word: '地铁', only: PARTS.铁, say: V('钅 là kim loại ở bên trái. Viết 失 bên phải: 地铁, tàu điện ngầm!', '钅, metal, is on the left. Write 失 on the right: 地铁, the metro!'), does: () => { clearCloth(); show('metro', 0, -2.2, .9); shine(); } },
    ],
    after: V('车站 là bến xe, 公交车 là xe buýt, 地铁 là tàu điện ngầm, 站 còn nghĩa là ĐỨNG!', '车站 is a station or stop, 公交车 a bus, 地铁 the metro, and 站 also means to STAND!'),
  }), 0),
  ra_signs1: stop(impostor({
    who: 'sandy', words: ['车站', '公交车', '地铁', '站'], next: 'ra_hear1',
    say: V('Đi thang máy xuống tàu điện ngầm rồi lên xe buýt: có một tấm biển dán nhầm! Tấm nào?', 'Ride the lift down to the metro and back up to the bus: one sign is wrong! Which one?'),
    after: V('Đúng hết rồi! Giờ xe và tàu khuất sau màn sương, chỉ còn tiếng loa.', 'All right! Now the vehicles hide out of sight, leaving only the announcements.'),
    rounds: [
      { said: V('Đúng! Đó là tàu điện ngầm: 地铁. Thêm lượt nữa.', 'Right! That is the metro: 地铁. Once more.'), stands: [
        { hz: '车站', under: thing('stopsign', .86), no: V('Biển đứng bên cột: 车站 đúng rồi.', 'A bus stop pole: 车站 is right.'), words: ['车站'] },
        { hz: '公交车', under: thing('metro', .8), lies: true, truth: '地铁', words: ['公交车', '地铁'] },
        { hz: '公交车', under: thing('bus', .78), no: V('Xe buýt đỏ trên mặt đất: 公交车 đúng rồi.', 'The red bus above ground: 公交车 is right.'), words: ['公交车'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '地铁', under: thing('metro', .8), no: V('Đoàn tàu dưới hầm: 地铁 đúng rồi.', 'The train underground: 地铁 is right.'), words: ['地铁'] },
        { hz: '站', under: (x, z) => elder(x, z), no: V('Ông lão đang đứng yên: 站 đúng rồi.', 'The old man standing still: 站 is right.'), words: ['站'] },
        { hz: '站', under: thing('bus', .78), lies: true, truth: '公交车', words: ['站', '公交车'] },
      ] },
    ],
  }), 0),
  ra_hear1: fourByEar({
    row: VEHICLES, calls: RIDE_CALLS, next: 'ra_ink1', unfold: 0,
    stand: () => show('lift', 0, -2.5, .82),
    label: V('Nghe rồi chọn đúng chỗ', 'Listen and match the sign'),
    button: V('Chỗ này', 'This one'),
    next1: V('Đúng rồi! Nghe tiếp nhé.', 'Right! Listen again.'),
    say: V('Cả xe buýt lẫn tàu điện ngầm đã khuất mắt. Nghe tiếng loa rồi chọn đúng biển!', 'Both bus and metro are out of sight. Listen to the announcement and pick the matching sign!'),
    after: V('Bạn nghe rõ cả bến xe, xe buýt, tàu điện ngầm và lời mời đứng!', 'You matched the stop, the bus, the metro and the call to stand!'),
  }),
  ra_ink1: stop(mend({
    who: 'tripitaka', words: ['车站', '公交车', '地铁', '站'], trace: true, hide: true, next: 'ra_teach2',
    get only() { return { 铁: PARTS.铁, 站: PARTS.站, ...gaps({ 车: [2, 3], 公: [2, 3] }) }; },
    holes: [
      { hz: '车站', at: 0, caption: V('bến xe', 'bus stop'), line: '车站' },
      { hz: '公交车', at: 0, caption: V('xe buýt', 'public bus'), line: '公交车' },
      { hz: '地铁', at: 1, caption: V('tàu điện ngầm', 'metro'), line: '地铁' },
      { hz: '站', at: 0, caption: V('đứng; trạm', 'stand; stop'), line: '站' },
    ],
    say: i => [
      V('Viết lại biển ở bến! Chữ đầu của “bến xe”: 车.', 'Rewrite the signs! The first character of “bus stop”: 车.'),
      V('Chữ đầu của “xe buýt”: 公.', 'The first character of “public bus”: 公.'),
      V('Chữ thứ hai của “tàu điện ngầm”: phần bên phải 铁.', 'The second character of “metro”: the right side of 铁.'),
      V('“Đứng, trạm”: phần 占 bên phải của 站.', '“Stand, stop”: the 占 side of 站.'),
    ][i],
    after: V('Cả bốn tấm biển đã sáng lên! Tới lượt tấm vé và cái giếng.', 'All four signs shine clear! Now for the ticket and the well.'),
  }), 0),
  ra_teach2: stop(teach({
    who: 'tripitaka', next: 'ra_signs2',
    list: [
      { ch: '票', word: '票', only: PARTS.票, say: V('Phía dưới 西 là 示: mảnh giấy có dấu là tấm VÉ!', 'Under 西 sits 示: a stamped slip of paper is a TICKET!'), does: () => { clearCloth(); show('ticketwell', 0, -2); shine(); } },
      { ch: '等', word: '等', only: PARTS.等, say: V('竹 tre ở trên. Viết 寺 ở dưới: đứng xếp hàng CHỜ ĐỢI!', '竹 bamboo is on top. Write 寺 below: WAIT in line!'), does: () => { clearCloth(); elder(-.7, -2, { mood: 'wave' }); show('busopen', 1.1, -2.2, .72); shine(); } },
      { ch: '从', word: '从', say: V('Hai người 人 đi nối nhau: TỪ một nơi đi tới!', 'Two people 人 one after another: coming FROM a place!'), does: () => { clearCloth(); show('wellprop', 0, -2, .9); shine(); } },
    ],
    after: V('票 là vé, 等 là đợi, 从 là từ. Ông lão giơ tấm vé đóng dấu cái giếng!', '票 is a ticket, 等 is to wait, 从 is from. The old villager holds up the well-stamped ticket!'),
  }), 0),
  ra_signs2: stop(impostor({
    who: 'sandy', words: ['票', '等', '从'], next: 'ra_hear2',
    say: V('Đọc nhãn của tấm vé, cái giếng và cửa xe đang mở. Tấm nào sai? Đi tới đó!', 'Read the labels on the ticket, the well and the held door. Which one is wrong?'),
    after: V('Nhãn đúng hết! Nghe ông lão nói về tấm vé và chuyến xe.', 'All labels are right! Listen to the old villager.'),
    rounds: [
      { said: V('Đúng! Đây là tấm vé: 票. Thêm lượt nữa.', 'Right! This is a ticket: 票. Once more.'), stands: [
        { hz: '从', under: thing('wellprop', .9), no: V('Từ cái giếng đi tới: 从 đúng rồi.', 'Coming from the well: 从 is right.'), words: ['从'] },
        { hz: '等', under: thing('ticketwell', .9), lies: true, truth: '票', words: ['等', '票'] },
        { hz: '等', under: thing('busopen', .76), no: V('Cửa mở sẵn chờ người: 等 đúng rồi.', 'The doors wait open: 等 is right.'), words: ['等'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '票', under: thing('ticketwell', .9), no: V('Tấm vé có dấu giếng: 票 đúng rồi.', 'The stamped ticket: 票 is right.'), words: ['票'] },
        { hz: '票', under: thing('wellprop', .9), lies: true, truth: '从', words: ['票', '从'] },
        { hz: '等', under: (x, z) => elder(x, z, { mood: 'wave' }), no: V('Ông lão đang chờ xe: 等 đúng rồi.', 'He is waiting for the bus: 等 is right.'), words: ['等'] },
      ] },
    ],
  }), 0),
  ra_hear2: fourByEar({
    row: TICKET_ROW, calls: TICKET_CALLS, next: 'ra_say', unfold: 1,
    stand: () => elder(0, -2.5, { mood: 'wave' }),
    label: V('Nghe rồi giúp ông lão', 'Listen and help the villager'),
    button: V('Chọn cái này', 'This one'),
    next1: V('Đúng rồi! Nghe tiếp nhé.', 'Right! Listen again.'),
    say: V('Bạn từ đâu tới? Đâu là tấm vé? Xe nào đang đợi? Nghe rồi chọn đúng đồ!', 'Where are you from? Which is the ticket? Who is waiting? Listen and choose!'),
    after: V('Dấu khởi hành là cái giếng làng! Ông lão chạy lại sát cửa xe.', 'The departure stamp is the village well! The old villager hurries toward the doors.'),
  }),
  ra_say: stop(errands(beside(() => it(-2.6, .4, { r: .4 })), {
    who: 'wukong', words: ['我', '车站', '等', '请', '一下'], whole: true, next: 'ra_ink2',
    after: V('Bạn giữ chặt cửa xe buýt! Tờ giấy vé mở ra rộng thêm một ngón tay.', 'You hold the bus doors open! The paper ticket unrolls a finger’s width.'),
    rounds: [
      { slots: [['我', '他'], ['在车站', '在学校'], ['等你', '吃饭']], want: ['我', '在车站', '等你'], about: ['我', '车站', '等'], line: lineOf('st_wait_at_stop'), does: holdDoor, gag: holdGag, say: V('Nhắn ông lão: MÌNH ĐỢI BẠN Ở BẾN XE!', 'Tell the old man: I WILL WAIT FOR YOU AT THE BUS STOP!'), said: V('Ông lão mừng rỡ! Nhắn tiếp bác tài xế.', 'He beams! Now call to the bus.') },
      { slots: [['请', '不要'], ['等', '坐'], ['一下', '面包']], want: ['请', '等', '一下'], about: ['请', '等', '一下'], line: lineOf('st_wait_moment'), does: politeWait, gag: waitGag, say: V('Cửa sắp đóng rồi! Gọi mau: XIN ĐỢI MỘT LÁT!', 'The doors are closing! Call out: PLEASE WAIT A MOMENT!') },
    ],
  }), 1),
  ra_ink2: stop(mend({
    who: 'tripitaka', words: ['票', '等', '从'], hide: true, next: 'ra_pig',
    get only() { return { 票: PARTS.票, 等: PARTS.等, ...gaps({ 从: [2, 3] }) }; },
    holes: [
      { hz: '我的票', at: 2, caption: V('vé của tôi', 'my ticket'), line: '票' },
      { hz: '请等一下', at: 1, caption: V('xin đợi một lát', 'please wait'), line: '等' },
      { hz: '从哪儿来', at: 0, caption: V('từ đâu tới', 'from where'), line: '从' },
    ],
    say: i => [
      V('Bấm lỗ vé từ trí nhớ! “Vé”: phần 示 bên dưới của 票.', 'Punch the ticket from memory! “Ticket”: the 示 below 票.'),
      V('“Đợi”: phần 寺 dưới tre của 等.', '“Wait”: the 寺 below bamboo in 等.'),
      V('“Từ”: hai người đi nối nhau 从.', '“From”: two people following 从.'),
    ][i],
    after: V('Tấm vé bấm lỗ xong! Giữ nguyên dấu khởi hành khi quay lại bến.', 'The ticket is punched! Keep the departure stamp ready.'),
  }), 1),
  ra_pig: stop(readable(lies({
    words: ['车站', '票', '从', '等'], next: 'ra_end',
    say: V('Lượt hai: Bát Giới chạy xuống hầm kiểm tra chỗ hẹn và tấm vé. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: Pigsy checks the meeting place and the ticket. If it matches, walk to 对; if not, to 不对!'),
    after: V('Xe buýt và tàu điện ngầm đã rõ ràng. Nghỉ một chút, mai đuổi theo biển bến xe!', 'Bus and metro are sorted out. Rest a little; tomorrow we chase the stop sign!'),
    rounds: [
      { line: lineOf('st_wait_at_stop'), honest: true, words: ['车站', '等'], no: V('Biển bến xe ngay đây: 我在车站等你 đúng thật!', 'The stop sign is right here: 我在车站等你 is true!'), scene: () => { show('stopsign', 1.2, .1, .86); elder(2.5, .2); } },
      { line: lineOf('st_my_ticket'), honest: false, words: ['票'], no: V('Đây là đoàn tàu, không phải tấm vé! 票 mới là vé.', 'That is the metro, not a ticket! 票 is a ticket.'), scene: () => show('metro', 1.3, .1, .82) },
      { line: lineOf('st_from_where'), honest: true, words: ['从'], no: V('Cái giếng làng là nơi xuất phát: 从哪儿来 đúng thật!', 'The well is the departure stamp: 从哪儿来 is true!'), scene: () => show('wellprop', 1.3, .1, .9) },
      { line: lineOf('st_wait_moment'), honest: false, words: ['等'], no: V('Cửa đóng kín mít rồi! 等 là đợi mở cửa.', 'The doors are shut tight! 等 is waiting.'), scene: () => show('bus', 1.3, .1, .8) },
    ],
  })), 1),
  ra_end: stop({
    who: 'wukong', read: true, apart: true, next: 'rb_intro', watch: () => ROOM, card: () => wonCard(STOP_A, g),
    enter: () => { show('ticketpunched', 0, -2.9, .95); show('busopen', -2.4, -3.4, .75); elder(2.1, -2.7, { r: -.5, mood: 'cheer' }); it(1.0, -2.6, { r: -.4, mood: 'cheer' }); place(4.8, .3); tomorrow(...STOP_A); sfx.win(); },
    say: V('Vé đã bấm, cửa đã giữ! Nghỉ ở đây hay đi tiếp đuổi biển xe buýt nào!', 'A punched ticket and a held door! Rest here or chase the stop sign next!'),
  }, 1),
};

// ---- Chapter 19B: A race against a sign ------------------------------------------------------------------------------------------
const ROADS: Row = {
  short: { x: -4.2, put: x => show('shortroad', x, .1, .85), is: V('Đường phấn ngắn đi thẳng: 走路.', 'The short straight chalk trail: 走路.') },
  road: { x: -1.4, put: x => show('chalkroads', x, .1, .85), is: V('Hai con đường giao nhau trên đất: 路.', 'Two chalk roads on the ground: 路.') },
  way: { x: 1.4, put: x => show('longroad', x, .1, .85), is: V('Đường vòng quanh giếng, đang đi trên đó: 路上.', 'The winding path on the way: 路上.') },
  go: { x: 4.2, put: x => put('pigsy', x, .2, { mood: 'wave' }), is: V('Bát Giới sải bước đi: 走.', 'Pigsy stepping out: 走.') },
};
const ROAD_CALLS: Call[] = [
  { need: 'road', words: ['路'], short: 'st_what_road', full: 'st_what_road', meant: V('Ông hỏi 这是什么路: đây là ĐƯỜNG gì?', 'He asked 这是什么路: what ROAD is this?') },
  { need: 'way', words: ['路上'], short: 'st_on_way', full: 'st_on_way', meant: V('Ông nói 我在路上: đang ở TRÊN ĐƯỜNG.', 'He said 我在路上: I am ON THE WAY.') },
  { need: 'go', words: ['走'], short: 'st_lets_go', full: 'st_lets_go', meant: V('Ông nói 我们走吧: chúng ta ĐI thôi!', 'He said 我们走吧: let’s GO!') },
  { need: 'short', words: ['走路'], short: 'st_walk_school', full: 'st_walk_school_not', meant: V('Ông nói 走路: ĐI BỘ tới trường.', 'He said 走路: WALK to school.') },
];

const CHASE_ROW: Row = {
  taxi: { x: -4.2, put: x => show('taxi', x, .1, .88), is: V('Chiếc taxi vàng: 打车.', 'The yellow taxi: 打车.') },
  follow: { x: -1.4, put: x => put('pigsy', x, .2, { mood: 'wave' }), is: V('Bát Giới vẫy tay bảo đi theo: 跟.', 'Pigsy waving to follow: 跟.') },
  near: { x: 1.4, put: x => show('stopnear', x, .1, .9), is: V('Bến xe ở ngay cạnh, chỉ vài bước: 近.', 'The stop just a couple steps away: 近.') },
  walk: { x: 4.2, put: x => show('shortroad', x, .1, .85), is: V('Đi bộ trên đường ngắn: 走路.', 'Walking the short trail: 走路.') },
};
const CHASE_CALLS: Call[] = [
  { need: 'taxi', words: ['打车'], short: 'st_take_taxi', full: 'st_take_taxi_not', meant: V('Ông nói 打车: đi TAXI nhé!', 'He said 打车: let’s take a TAXI!') },
  { need: 'follow', words: ['跟'], short: 'st_follow_me', full: 'st_follow_me_not', meant: V('Ông nói 你跟我走: đi THEO mình.', 'He said 你跟我走: FOLLOW me.') },
  { need: 'near', words: ['近'], short: 'st_stop_near', full: 'st_stop_near_not', meant: V('Ông nói 车站很近: bến xe rất GẦN.', 'He said 车站很近: the stop is very NEAR.') },
];

const raceAct = ([who, mode, act]: string[], right: boolean): void => {
  clearCloth();
  if (mode === '打车') show('taxi', 1.4, .1, .85);
  else if (mode === '走路') show('shortroad', 1.4, .1, .82);
  else if (mode === '跟猫') show('cat', 1.6, .2, .9);
  else put('pigsy', 1.4, .2, { mood: right ? 'cheer' : 'wave' });
  if (who === '你' || who === '我们') it(-1.6, .3, { r: .4, mood: right ? 'cheer' : 'sad' });
  else elder(-1.6, .3, { r: .4, mood: 'wave' });
  if (act === '睡') put('ge', 2.9, .3, { mood: 'nap' });
  if (act === '吃') show('buns', 2.9, .3, .82);
  poof(right);
};
const followGag = ([who, what, act]: string[]): Both => {
  if (who === '他') return what === '跟猫' ? act === '睡' ? V('他跟猫睡: “Ông ấy ngủ với mèo!” Mèo cũng lắc đầu.', '他跟猫睡: “He sleeps with the cat!” Even the cat shakes its head.') : V('他跟猫走: “Ông ấy đi theo con mèo.” Mèo chạy lên mái nhà rồi!', '他跟猫走: “He follows the cat.” The cat climbs onto a roof!')
    : act === '睡' ? V('他跟我睡: “Ông ấy ngủ theo mình.” Biển bến xe vẫn đang chạy!', '他跟我睡: “He sleeps with me.” The stop sign keeps running!') : V('他跟我走: “Ông ấy đi theo mình.” Lần này gọi BẠN cơ mà: 你!', '他跟我走: “He follows me.” You meant to call YOU: 你!');
  return what === '跟猫' ? act === '睡' ? V('你跟猫睡: “Bạn ngủ với mèo.” Dậy mau, xe chạy rồi!', '你跟猫睡: “You sleep with the cat.” Wake up, the bus is leaving!') : V('你跟猫走: “Bạn đi theo mèo.” Con mèo đâu biết đường tới bến!', '你跟猫走: “You follow the cat.” The cat doesn’t know where the bus stop is!')
    : V('你跟我睡: “Bạn đi ngủ theo mình.” Đang đuổi biển xe buýt, phải là 走!', '你跟我睡: “You go to sleep with me.” We are chasing a bus stop: 走!');
};
const taxiGag = ([who, how, act]: string[]): Both => {
  if (who === '他们') return how === '走路' ? act === '吃' ? V('他们走路吃: “Họ vừa đi bộ vừa ăn.” Quên mất gọi xe rồi!', '他们走路吃: “They eat while walking.” Nobody hailed a taxi!') : V('他们走路去: “Họ đi bộ tới.” Đã bảo CHÚNG TA đi taxi cơ mà!', '他们走路去: “They walk there.” We wanted to take a taxi!')
    : act === '吃' ? V('他们打车吃: “Họ gọi taxi để ăn cơm!” Bác tài ngơ ngác.', '他们打车吃: “They take a taxi just to eat!” The driver is baffled.') : V('他们打车去: “Họ đi taxi.” Còn CHÚNG TA thì sao: 我们!', '他们打车去: “They take a taxi.” What about US: 我们!');
  return how === '走路' ? act === '吃' ? V('我们走路吃: “Mình vừa đi bộ vừa ăn.” Mệt lử mà chưa thấy bến!', '我们走路吃: “We eat while walking.” Exhausted, and still no stop!') : V('我们走路去: “Mình đi bộ tới.” Biển xe chạy nhanh lắm, phải 打车!', '我们走路去: “We walk there.” The sign runs fast; let’s take a taxi: 打车!')
    : V('我们打车吃: “Mình gọi taxi đi ăn.” Bụng Bát Giới kêu rồi, nhưng bến xe trước đã!', '我们打车吃: “We take a taxi to eat.” Pigsy is hungry, but catch the stop first!');
};
const nearAct = ([what, how]: string[], right: boolean): void => {
  clearCloth(); show(what === '车站' ? 'stopnear' : 'schoolnear', 1.2, .1, .88);
  elder(-1.6, .2, { r: .4, mood: right ? 'cheer' : 'sad' });
  poof(right);
};
const nearGag = ([what, how]: string[]): Both => what === '学校'
  ? how === '很贵' ? V('学校很贵: “Trường học đắt lắm.” Không phải hỏi giá đâu!', '学校很贵: “The school is expensive.” Nobody asked the price!') : V('学校很近: “Trường rất gần.” Mình đang nói về BẾN XE: 车站!', '学校很近: “The school is close.” We mean the bus stop: 车站!')
  : V('车站很贵: “Bến xe đắt lắm.” Chỉ là một tấm biển biết chạy thôi, đâu có bán! GẦN là 很近.', '车站很贵: “The bus stop is expensive.” It’s just a running sign! NEAR is 很近.');

const TWO: Record<string, Step> = {
  rb_intro: stop(halves(tell({
    who: 'villager', name: () => ELDER, line: () => 'st_follow_short', next: 'rb_teach1', watch: LONG,
    enter: () => { fresh(); show('chalkroads', 0, -3.4, .95); show('taxi', 2.9, -2.8, .75); put('pigsy', -2.6, -2.8, { r: .4, mood: 'wave' }); it(-1.2, -2.6, { r: .2 }); place(4.8, .5); },
    text: () => V('Trên quảng trường có hai vạch phấn: một ngắn, một vòng. Bát Giới đi bộ, Ngộ Không đuổi taxi — mà tấm biển vẫn bám sát theo sau!', 'Two chalk trails cross the square: one short, one winding. Pigsy goes on foot, Wukong follows the taxi — and the sign keeps pace with both!'),
  })), 1),
  rb_teach1: stop(teach({
    who: 'sandy', next: 'rb_signs1',
    list: [
      { ch: '路', word: '路', only: PARTS.路, say: V('足 bàn chân ở bên trái. Viết 各 ở bên phải: con ĐƯỜNG!', '足, a foot, on the left. Write 各 on the right: a ROAD!'), does: () => { clearCloth(); show('chalkroads', 0, -2, .9); shine(); } },
      { ch: '上', word: '路上', say: V('路 + 上: đang ở TRÊN ĐƯỜNG đi!', '路 + 上: ON THE WAY!'), does: () => { clearCloth(); show('longroad', 0, -2, .9); shine(); } },
      { ch: '走', word: '走', say: V('Người vung tay sải bước: 走, đi!', 'Arms swinging, striding out: 走, walk or leave!'), does: () => { clearCloth(); put('pigsy', 0, -2, { mood: 'wave' }); shine(); } },
      { ch: '走', word: '走路', say: V('走 + 路: ĐI BỘ bằng chân trên đường!', '走 + 路: to go ON FOOT!'), does: () => { clearCloth(); show('shortroad', 0, -2, .9); shine(); } },
    ],
    after: V('路 là đường, 路上 là trên đường, 走 là đi, 走路 là đi bộ!', '路 is road, 路上 is on the way, 走 is walk/go, 走路 is walk on foot!'),
  }), 1),
  rb_signs1: stop(impostor({
    who: 'sandy', words: ['路', '路上', '走', '走路'], next: 'rb_hear1',
    say: V('Đọc hai tuyến phấn vạch trên sân. Có một tấm biển đặt nhầm chỗ!', 'Read the two chalk routes on the square. One label is in the wrong place!'),
    after: V('Đọc đúng rồi! Giờ nghe xem Bát Giới chọn con đường nào.', 'Right! Now listen to which route Pigsy takes.'),
    rounds: [
      { said: V('Đúng! Đường phấn vẽ giao nhau: 路. Thêm lượt nữa.', 'Right! Those are chalk roads: 路. Once more.'), stands: [
        { hz: '路', under: thing('chalkroads', .8), no: V('Hai con đường trên mặt đất: 路 đúng rồi.', 'Two chalk roads on the ground: 路 is right.'), words: ['路'] },
        { hz: '走路', under: thing('taxi', .8), lies: true, truth: '打车', words: ['走路'] },
        { hz: '路上', under: thing('longroad', .8), no: V('Vòng dài đang đi trên đường: 路上 đúng rồi.', 'On the winding road: 路上 is right.'), words: ['路上'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '走', under: (x, z) => put('pigsy', x, z, { mood: 'wave' }), no: V('Bát Giới sải bước đi: 走 đúng rồi.', 'Pigsy stepping out: 走 is right.'), words: ['走'] },
        { hz: '走路', under: thing('shortroad', .8), no: V('Đường ngắn đi bộ: 走路 đúng rồi.', 'Short path on foot: 走路 is right.'), words: ['走路'] },
        { hz: '路上', under: (x, z) => put('ge', x, z, { mood: 'nap' }), lies: true, truth: '睡觉', words: ['路上'] },
      ] },
    ],
  }), 1),
  rb_hear1: fourByEar({
    row: ROADS, calls: ROAD_CALLS, next: 'rb_ink1', unfold: 1,
    stand: () => elder(0, -2.5, { mood: 'wave' }),
    label: V('Nghe rồi chọn tuyến đường', 'Listen and pick the route'),
    button: V('Tuyến này', 'This one'),
    next1: V('Đúng tuyến rồi! Nghe tiếp.', 'Right route! Listen again.'),
    say: V('Hai tuyến đường đổi chỗ cho nhau. Nghe kỹ rồi chọn đúng hình!', 'The two routes swap places. Listen carefully and pick the matching one!'),
    after: V('Bạn đã đọc và nghe rõ cả hai vạch phấn. Viết lại 路 lên sân nào!', 'You got both chalk trails right. Now rebuild 路 on the ground!'),
  }),
  rb_ink1: stop(mend({
    who: 'tripitaka', words: ['路', '路上', '走', '走路'], trace: true, hide: true, next: 'rb_teach2',
    get only() { return { 路: PARTS.路, ...gaps({ 上: [1, 2], 走: [3, 4, 5, 6] }) }; },
    holes: [
      { hz: '什么路', at: 2, caption: V('đường gì', 'what road'), line: '路' },
      { hz: '路上', at: 1, caption: V('trên đường', 'on the way'), line: '路上' },
      { hz: '走吧', at: 0, caption: V('đi thôi', 'let’s go'), line: '走' },
      { hz: '走路', at: 1, caption: V('đi bộ', 'on foot'), line: '走路' },
    ],
    say: i => [
      V('Vẽ lại chữ 路 lên sân! Viết phần 各 bên phải.', 'Rebuild 路 on the ground! Write the 各 side.'),
      V('“Trên đường”: chữ 上 ở sau 路.', '“On the way”: 上 after 路.'),
      V('“Đi thôi”: viết chữ 走.', '“Let’s go”: write 走.'),
      V('“Đi bộ”: viết phần 各 bên phải của 路.', '“On foot”: write the 各 side of 路.'),
    ][i],
    after: V('Vừa viết xong, cả hai vạch phấn hiện rõ dưới ánh nắng!', 'The moment you finish, both chalk trails glow bright across the square!'),
  }), 1),
  rb_teach2: stop(teach({
    who: 'tripitaka', next: 'rb_signs2',
    list: [
      { ch: '打', word: '打车', say: V('扌 bàn tay vẫy xe + 丁: 打车, gọi taxi!', '扌 hand hailing a cab + 丁: 打车, take a taxi!'), does: () => { clearCloth(); show('taxi', 0, -2, .9); shine(); } },
      { ch: '跟', word: '跟', only: PARTS.跟, say: V('足 bàn chân bên trái. Viết 艮 bên phải: bám sát gót, ĐI THEO!', '足 foot on the left. Write 艮 on the right: FOLLOW close behind!'), does: () => { clearCloth(); put('pigsy', -.8, -2, { mood: 'wave' }); it(.8, -2, { mood: 'wave' }); shine(); } },
      { ch: '近', word: '近', say: V('斤 bên trong, 辶 bước đi bên ngoài: vài bước là tới, GẦN!', '斤 inside, 辶 walking outside: just steps away, NEAR!'), does: () => { clearCloth(); show('stopnear', 0, -2, .95); shine(); } },
    ],
    after: V('打车 là đi taxi, 跟 là theo, 近 là gần. Dù vạch đường trông dài, bến xe ghi 很近!', '打车 is take a taxi, 跟 is follow, 近 is near. Even when the path looks long, the sign says 很近!'),
  }), 1),
  rb_signs2: stop(impostor({
    who: 'sandy', words: ['打车', '跟', '近'], next: 'rb_hear2',
    say: V('Một tấm biển bên đường ghi sai rồi. Kiểm tra lại xem: taxi, đi theo, và bến gần!', 'One roadside sign is wrong! Check the taxi, the follower and the near stop.'),
    after: V('Chuẩn rồi! Giờ nghe xem cả nhóm chọn cách đi nào.', 'Spot on! Now listen for how the group travels.'),
    rounds: [
      { said: V('Đúng! Chiếc taxi vàng: 打车. Thêm lượt nữa.', 'Right! The yellow taxi: 打车. Once more.'), stands: [
        { hz: '打车', under: thing('taxi', .8), no: V('Chiếc taxi vàng: 打车 đúng rồi.', 'The yellow taxi: 打车 is right.'), words: ['打车'] },
        { hz: '近', under: thing('stopfar', .8), lies: true, truth: '远', words: ['近'] },
        { hz: '跟', under: (x, z) => put('pigsy', x, z, { mood: 'wave' }), no: V('Bát Giới đi theo sau: 跟 đúng rồi.', 'Pigsy walking behind: 跟 is right.'), words: ['跟'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '近', under: thing('stopnear', .82), no: V('Chỉ hai bước chân: 近 đúng rồi.', 'Only two steps away: 近 is right.'), words: ['近'] },
        { hz: '打车', under: thing('shortroad', .8), lies: true, truth: '走路', words: ['打车'] },
        { hz: '跟', under: (x, z) => elder(x, z, { mood: 'wave' }), no: V('Ông lão vẫy tay gọi theo: 跟 đúng rồi.', 'He waves us to follow: 跟 is right.'), words: ['跟'] },
      ] },
    ],
  }), 1),
  rb_hear2: fourByEar({
    row: CHASE_ROW, calls: CHASE_CALLS, next: 'rb_say', unfold: 2,
    stand: () => elder(0, -2.5, { mood: 'wave' }),
    label: V('Nghe rồi đuổi theo biển', 'Listen and chase the sign'),
    button: V('Chọn cái này', 'This one'),
    next1: V('Đúng rồi! Nghe tiếp nhé.', 'Right! Listen again.'),
    say: V('Đi taxi, đi theo hay tìm bến gần? Nghe câu lệnh rồi chọn đúng chỗ!', 'Taxi, follow, or near stop? Listen and pick the right spot!'),
    after: V('Cả đội bắt kịp tấm biển! Giờ tới lượt bạn ra lệnh.', 'We caught up with the sign! Now you give the orders.'),
  }),
  rb_say: stop(errands(beside(() => it(-2.6, .4, { r: .4 })), {
    who: 'wukong', words: ['你', '跟', '走', '我们', '打车', '去', '车站', '近'], whole: true, next: 'rb_ink2',
    after: V('Hai vạch phấn gặp nhau ngay trước chiếc xe buýt đỏ!', 'The two chalk trails meet right beside the red bus!'),
    rounds: [
      { slots: [['你', '他'], ['跟我', '跟猫'], ['走', '睡']], want: ['你', '跟我', '走'], about: ['你', '跟', '走'], line: lineOf('st_follow_me'), does: raceAct, gag: followGag, say: V('Nhắn Bát Giới: BẠN ĐI THEO MÌNH!', 'Tell Pigsy: FOLLOW ME!'), said: V('Hắn bám sát ngay! Giờ gọi xe.', 'He follows right behind! Now hail a ride.') },
      { slots: [['我们', '他们'], ['打车', '走路'], ['去', '吃']], want: ['我们', '打车', '去'], about: ['我们', '打车', '去'], line: lineOf('st_take_taxi'), does: raceAct, gag: taxiGag, say: V('Biển xe chạy nhanh quá! Nói: CHÚNG TA ĐI TAXI TỚI!', 'The sign is fast! Say: LET’S TAKE A TAXI!'), said: V('Taxi vọt lên trước! Nhìn bến xe kìa.', 'The taxi zooms ahead! Look at the stop.') },
      { slots: [['车站', '学校'], ['很近', '很贵']], want: ['车站', '很近'], about: ['车站', '近'], line: lineOf('st_stop_near'), does: nearAct, gag: nearGag, say: V('Chỉ còn vài bước! Báo ông lão: BẾN XE RẤT GẦN!', 'Only a few steps left! Say: THE BUS STOP IS VERY NEAR!') },
    ],
  }), 2),
  rb_ink2: stop(mend({
    who: 'tripitaka', words: ['打车', '跟', '近'], hide: true, next: 'rb_pig',
    get only() { return { 跟: PARTS.跟, ...gaps({ 打: [2, 3, 4], 近: [4, 5, 6] }) }; },
    holes: [
      { hz: '打车', at: 0, caption: V('đi taxi', 'take a taxi'), line: '打车' },
      { hz: '跟我', at: 0, caption: V('theo mình', 'follow me'), line: '跟' },
      { hz: '很近', at: 1, caption: V('rất gần', 'very near'), line: '近' },
    ],
    say: i => [
      V('Ghi lại biển đường từ trí nhớ! “Đi taxi”: chữ đầu 打.', 'Record the trail from memory! “Take a taxi”: 打.'),
      V('“Theo”: phần 艮 bên phải của 跟.', '“Follow”: the 艮 side of 跟.'),
      V('“Gần”: chữ 近.', '“Near”: write 近.'),
    ][i],
    after: V('Cả ba chữ sáng rực trên mặt đường!', 'All three words shine bright on the square!'),
  }), 2),
  rb_pig: stop(readable(lies({
    words: ['近', '路上', '走', '打车'], next: 'rb_end',
    say: V('Lượt hai: Bát Giới đi so biển 很近 với quãng đường thật. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: Pigsy compares 很近 with the real walk. Match = 对, mismatch = 不对!'),
    after: V('Hắn thở phào: “Biển ghi 很近, đi bộ thật đúng là rất gần!”', 'He puffs happily: “The sign says 很近, and walking really is close!”'),
    rounds: [
      { line: lineOf('st_stop_near'), honest: true, words: ['近'], no: V('Bến xe ở ngay trước mắt: 车站很近 đúng thật!', 'The stop is right ahead: 车站很近 is true!'), scene: () => show('stopnear', 1.3, .1, .9) },
      { line: lineOf('st_stop_near'), honest: false, words: ['近'], no: V('Đường dài tít tắp thế kia là 很远, không phải 很近!', 'That long road is 很远, far, not 很近!'), scene: () => show('stopfar', 1.3, .1, .9) },
      { line: lineOf('st_on_way'), honest: true, words: ['路上'], no: V('Đang ở giữa đường phấn: 我在路上 đúng thật!', 'Right on the chalk trail: 我在路上 is true!'), scene: () => show('longroad', 1.3, .1, .85) },
      { line: lineOf('st_take_taxi'), honest: false, words: ['打车'], no: V('Đây là đôi chân đi bộ trên đường ngắn, đâu phải taxi 打车!', 'That is walking on foot, not a taxi 打车!'), scene: () => show('shortroad', 1.3, .1, .85) },
    ],
  })), 2),
  rb_end: stop({
    who: 'wukong', read: true, apart: true, next: 'rc_intro', watch: () => ROOM, card: () => wonCard(STOP_B, g),
    enter: () => { show('chalkroads', 0, -2.9, .95); show('taxi', -2.4, -3.1, .75); put('pigsy', 2.0, -2.8, { r: -.5, mood: 'cheer' }); it(1.0, -2.6, { r: -.3, mood: 'cheer' }); place(4.8, .3); tomorrow(...STOP_B); sfx.win(); },
    say: V('Hai vạch phấn đã gặp nhau! Nghỉ ở đây hay đi tiếp bắt đứng tấm biển nào!', 'Two chalk trails meet! Rest here or stop the runaway sign next!'),
  }, 2),
};

// ---- Chapter 19C: Give the order to the right listener ---------------------------------------------------------------------------
const LANDMARKS: Row = {
  school: { x: -4.2, put: x => show('schoolnear', x, .1, .88), is: V('Trường học ngay sát đây: 学校离这儿很近.', 'The school is close to here: 学校离这儿很近.') },
  far: { x: -1.4, put: x => show('stopfar', x, .1, .88), is: V('Bến xe tít đằng xa: 车站很远.', 'The bus stop is very far: 车站很远.') },
  right: { x: 1.4, put: x => show('arrowright', x, .1, .88), is: V('Mũi tên chỉ sang bên kia: 往那边走.', 'The arrow pointing that way: 往那边走.') },
  left: { x: 4.2, put: x => show('arrowleft', x, .1, .88), is: V('Mũi tên chỉ ngược lại.', 'The arrow pointing the other way.') },
};
const LAND_CALLS: Call[] = [
  { need: 'school', words: ['离'], short: 'st_school_near', full: 'st_school_near_not', meant: V('Ông nói 学校离这儿很近: trường CÁCH đây rất gần.', 'He said 学校离这儿很近: school is close to here.') },
  { need: 'far', words: ['远'], short: 'st_stop_far', full: 'st_stop_far_not', meant: V('Ông nói 车站很远: bến xe rất XA.', 'He said 车站很远: the stop is very FAR.') },
  { need: 'right', words: ['往'], short: 'st_go_that_way', full: 'st_go_that_way_not', meant: V('Ông nói 往那边走: đi VỀ phía bên kia.', 'He said 往那边走: go TOWARD that side.') },
];

const ORDERS_ROW: Row = {
  dontgo: { x: -4.2, put: x => show('busopen', x, .1, .76), is: V('Cửa xe buýt mở, giữ xe đừng chạy: 别走！', 'The bus held before leaving: 别走！') },
  still: { x: -1.4, put: x => show('stopstill', x, .1, .88), is: V('Tấm biển đứng sững không nhúc nhích: 你别动.', 'The sign frozen still: 你别动.') },
  tell: { x: 1.4, put: x => elder(x, .2, { mood: 'wave' }), is: V('Ông lão hỏi đường lên xe: 请告诉我.', 'The villager asking where to board: 请告诉我.') },
  moving: { x: 4.2, put: x => show('stopsign', x, .1, .86), is: V('Tấm biển vẫn đang chạy qua chạy lại.', 'The sign still scuttling back and forth.') },
};
const ORDER_CALLS: Call[] = [
  { need: 'dontgo', words: ['别'], short: 'st_dont_go', full: 'st_dont_go', meant: V('Ông kêu 别走: ĐỪNG đi!', 'He called 别走: DON’T go!') },
  { need: 'still', words: ['动'], short: 'st_dont_move', full: 'st_dont_move', meant: V('Ông hô 你别动: đừng CỬ ĐỘNG!', 'He shouted 你别动: don’t MOVE!') },
  { need: 'tell', words: ['告诉'], short: 'st_please_tell', full: 'st_please_tell', meant: V('Ông nhờ 请告诉我: hãy BẢO tôi biết.', 'He asked 请告诉我: please TELL me.') },
];

const freezeAct = ([who, neg, act]: string[], right: boolean): void => {
  clearCloth();
  if (who === '八戒') {
    put('pigsy', -1.2, .2, { r: .4, mood: 'angry' }); // Pigsy freezes one foot in the air while the sign keeps going!
    show('stopsign', 1.5, .1, .86);
  } else {
    show(right ? 'stopstill' : 'stopsign', 1.4, .1, .88);
    elder(-1.6, .2, { r: .4, mood: right ? 'cheer' : 'wave' });
  }
  if (neg === '去' || act === '走') burst(1.4, 1.2, .1, 18, GOLD);
  poof(right);
};
const freezeGag = ([who, neg, act]: string[]): Both => {
  if (who === '八戒') return V(`八戒${neg}${act}: Bát Giới đứng sững một chân giơ lên trời! Còn tấm biển 车站 vẫn tiếp tục chạy.`, `八戒${neg}${act}: Pigsy freezes with one foot in the air! Meanwhile the stop sign keeps scuttling away.`);
  if (neg === '去') return V(`车站去${act}: Biển xe tưởng bạn bảo nó đi tiếp! Phải hô 别, ĐỪNG!`, `车站去${act}: The sign thinks you told it to go! Shout 别, DON’T!`);
  return V('车站别走: “Đừng đi!” Còn chân nó vẫn nhúc nhích! Hô 别动: đừng cử động!', '车站别走: “Don’t leave!” Its feet still wiggle! Shout 别动: don’t move!');
};
const tellAct = ([p, v, who]: string[], right: boolean): void => {
  clearCloth(); elder(-1.6, .2, { r: .4, mood: right ? 'cheer' : 'sad' });
  if (who === '猫') show('cat', 1.5, .2, .9);
  else show('busopen', 1.4, .1, .8);
  poof(right);
};
const tellGag = ([p, v, who]: string[]): Both => {
  if (p === '别') return V(`别${v}${who}: “Đừng ${v === '告诉' ? 'nói' : 'hỏi'}!” Ông lão lại chẳng biết lên cửa nào!`, `别${v}${who}: “Don’t ${v === '告诉' ? 'tell' : 'ask'}!” Now he doesn’t know where to board!`);
  if (v === '问') return V(`请问${who}: Bạn lại hỏi ngược lại rồi! Muốn nhờ ai NÓI CHO BIẾT thì dùng 告诉.`, `请问${who}: You asked instead! To ask someone to TELL you, use 告诉.`);
  return V('请告诉猫: Con mèo nghe xong chỉ ngáp một cái! Bảo MÌNH cơ mà: 我.', '请告诉猫: The cat just yawns! Say tell ME: 我.');
};
const recallWaitAct = ([p, v, t]: string[], right: boolean): void => {
  clearCloth(); show(right ? 'busopen' : 'bus', 1.4, .1, .82);
  elder(-1.6, .2, { r: .4, mood: right ? 'cheer' : 'wave' });
  poof(right);
};
const recallWaitGag = ([p, v, t]: string[]): Both => {
  if (p === '别') return V(`别${v}${t}: “Đừng đợi!” Khách thứ hai chạy theo hụt hơi rồi!`, `别${v}${t}: “Don’t wait!” The second passenger runs out of breath!`);
  if (v === '动') return V(`请动${t}: “Xin nhúc nhích một chút!” Xe buýt tưởng bảo nó chạy đi luôn! Nhớ chữ ĐỢI: 等.`, `请动${t}: “Please move!” The bus thinks you meant drive off! Remember WAIT: 等.`);
  return V('请等一点儿: Gần đúng rồi, nhưng sau động từ phải là 一下 (một lát)!', '请等一点儿: Close, but after the verb use 一下 (a moment)!');
};

const THREE: Record<string, Step> = {
  rc_intro: stop(halves(tell({
    who: 'villager', name: () => ELDER, line: () => 'st_stop_move', next: 'rc_teach1', watch: LONG,
    enter: () => { fresh(); show('stopsign', 1.4, -3.0, .9); show('arrowright', -1.8, -3.2, .85); put('pigsy', -3.0, -2.6, { r: .5, mood: 'wave' }); elder(2.9, -2.7, { r: -.5 }); place(4.8, .5); },
    text: () => V('Tấm biển vẫn lảng đi khi ông lão bước tới. Nghe xem cột mốc nào xa, xoay mũi tên về đó — rồi hô 别动 đúng người!', 'The sign still dodges whenever he steps near. Hear which landmark is far, turn the arrow toward it — and shout 别动 to the right listener!'),
  })), 2),
  rc_teach1: stop(teach({
    who: 'sandy', next: 'rc_signs1',
    list: [
      { ch: '离', word: '离', only: PARTS.离, say: V('Đo xem hai nơi cách nhau bao xa: 离!', 'Measuring the gap between two places: 离!'), does: () => { clearCloth(); show('schoolnear', 0, -2, .92); shine(); } },
      { ch: '远', word: '远', say: V('元 bên trong, 辶 bước đi bên ngoài: đi mãi chưa tới, XA!', '元 inside, 辶 walking outside: still far ahead, FAR!'), does: () => { clearCloth(); show('stopfar', 0, -2, .92); shine(); } },
      { ch: '往', word: '往', say: V('彳 bước chân ở bên trái, 主 bên phải: đi HƯỚNG VỀ phía trước!', '彳 stepping on the left, 主 on the right: head TOWARD!'), does: () => { clearCloth(); show('arrowright', 0, -2, .92); shine(); } },
    ],
    after: V('离 là cách, 远 là xa, 往 là hướng về. Trái với 远 là 近!', '离 is away from, 远 is far, 往 is toward. Opposite of 远 is 近!'),
  }), 2),
  rc_signs1: stop(impostor({
    who: 'sandy', words: ['离', '远', '往'], next: 'rc_hear1',
    say: V('Đọc bảng khoảng cách và mũi tên chỉ hướng. Tấm nào sai? Đi tới đó!', 'Read the distance boards and direction arrow. Which sign is wrong?'),
    after: V('Đúng hết! Giờ nghe xem biển phải quay về hướng nào.', 'All right! Now listen for which landmark to turn the sign toward.'),
    rounds: [
      { said: V('Đúng! Trường học cách đây rất gần: 学校离这儿很近. Thêm lượt nữa.', 'Right! The school is close: 学校离这儿很近. Once more.'), stands: [
        { hz: '学校离这儿很近', under: thing('schoolnear', .82), no: V('Trường ở ngay cạnh: 离 đúng rồi.', 'The school is close by: 离 is right.'), words: ['离'] },
        { hz: '车站很远', under: thing('stopnear', .82), lies: true, truth: '车站很近', words: ['远'] },
        { hz: '往那边走', under: thing('arrowright', .82), no: V('Mũi tên chỉ sang bên kia: 往 đúng rồi.', 'Arrow pointing that way: 往 is right.'), words: ['往'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '车站很远', under: thing('stopfar', .82), no: V('Đường dài tít tắp: 远 đúng rồi.', 'A long dotted road: 远 is right.'), words: ['远'] },
        { hz: '往那边走', under: thing('schoolnear', .82), lies: true, truth: '学校离这儿很近', words: ['往'] },
        { hz: '离这儿很近', under: thing('stopnear', .82), no: V('Chỉ hai bước chân: 离这儿很近 đúng rồi.', 'Only two steps: 离这儿很近 is right.'), words: ['离'] },
      ] },
    ],
  }), 2),
  rc_hear1: fourByEar({
    row: LANDMARKS, calls: LAND_CALLS, next: 'rc_ink1', unfold: 2,
    stand: () => elder(0, -2.5, { mood: 'wave' }),
    label: V('Nghe rồi xoay biển chỉ hướng', 'Listen and turn the sign'),
    button: V('Hướng này', 'This way'),
    next1: V('Đúng hướng rồi! Nghe tiếp.', 'Right way! Listen again.'),
    say: V('Địa điểm nào gần, cái nào xa, đi về bên nào? Nghe kỹ rồi chọn!', 'Which landmark is near, which is far, which way to go? Listen and choose!'),
    after: V('Tấm biển đã quay đúng hướng! Giờ viết lại ba chữ dẫn đường.', 'The sign faces the right way! Now write the three direction words.'),
  }),
  rc_ink1: stop(mend({
    who: 'tripitaka', words: ['离', '远', '往'], trace: true, hide: true, next: 'rc_teach2',
    get only() { return { 离: PARTS.离, ...gaps({ 远: [4, 5, 6], 往: [5, 6, 7] }) }; },
    holes: [
      { hz: '离', at: 0, caption: V('cách', 'away from'), line: '离' },
      { hz: '很远', at: 1, caption: V('rất xa', 'very far'), line: '远' },
      { hz: '往那边', at: 0, caption: V('về phía kia', 'toward'), line: '往' },
    ],
    say: i => [
      V('“Cách”: viết phần dưới của 离.', '“Away from”: write the lower part of 离.'),
      V('“Xa”: chữ 远.', '“Far”: write 远.'),
      V('“Hướng về”: chữ 往.', '“Toward”: write 往.'),
    ][i],
    after: V('Đường đi rõ mồn một! Giờ chỉ cần một tiếng hô để tấm biển đứng im.', 'The route is clear! Now one sharp order to freeze the sign.'),
  }), 2),
  rc_teach2: stop(teach({
    who: 'tripitaka', next: 'rc_signs2',
    list: [
      { ch: '别', word: '别', say: V('Bên phải có 刂: đặt trước việc cần cấm nghĩa là ĐỪNG!', 'With 刂 on the right: before a verb it means DON’T!'), does: () => { clearCloth(); show('stopstill', 0, -2, .9); shine(); } },
      { ch: '动', word: '动', say: V('云 mây + 力 sức lực: DI CHUYỂN, cử động!', '云 cloud + 力 strength: to MOVE!'), does: () => { clearCloth(); show('stopsign', 0, -2, .9); shine(); } },
      { ch: '告', word: '告诉', say: V('告 là báo tin, có miệng 口 ở dưới.', '告 is to report, with a mouth 口 underneath.'), does: () => { clearCloth(); elder(-.7, -2, { mood: 'wave' }); show('busopen', 1.1, -2.2, .72); shine(); } },
      { ch: '诉', word: '告诉', say: V('Thêm 诉 có 讠: 告诉, NÓI CHO BIẾT!', 'Add 诉 with 讠: 告诉, to TELL someone!'), does: () => { clearCloth(); elder(-.7, -2, { mood: 'cheer' }); show('busopen', 1.1, -2.2, .72); shine(); } },
    ],
    after: V('别动 là đứng yên! 告诉 là nói cho biết.', '别动 is don’t move! 告诉 is to tell.'),
  }), 2),
  rc_signs2: stop(impostor({
    who: 'sandy', words: ['别', '动', '告诉'], next: 'rc_hear2',
    say: V('Đọc ba lệnh trước cửa xe buýt. Tấm nào dán sai? Đi tới đó!', 'Read the three orders by the bus door. Which sign is wrong?'),
    after: V('Tốt lắm! Giờ nghe giọng hô xem ai phải đứng yên.', 'Good! Now listen carefully to who must stop.'),
    rounds: [
      { said: V('Đúng! Biển vẫn chạy lung tung: 动. Thêm lượt nữa.', 'Right! The sign is still moving: 动. Once more.'), stands: [
        { hz: '别走', under: thing('busopen', .74), no: V('Giữ xe lại đừng chạy: 别 đúng rồi.', 'Hold the bus: 别 is right.'), words: ['别'] },
        { hz: '别动', under: thing('stopsign', .84), lies: true, truth: '动', words: ['动'] },
        { hz: '告诉我', under: (x, z) => elder(x, z, { mood: 'wave' }), no: V('Ông lão hỏi chỗ lên xe: 告诉 đúng rồi.', 'He asks where to board: 告诉 is right.'), words: ['告诉'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '别动', under: thing('stopstill', .86), no: V('Tấm biển đứng im phăng phắc: 别动 đúng rồi.', 'The sign is frozen still: 别动 is right.'), words: ['别', '动'] },
        { hz: '别', under: (x, z) => elder(x, z, { mood: 'cheer' }), lies: true, truth: '告诉', words: ['别', '告诉'] },
        { hz: '动', under: thing('stopsign', .84), no: V('Hai chân nó vẫn chạy: 动 đúng rồi.', 'Its feet still run: 动 is right.'), words: ['动'] },
      ] },
    ],
  }), 2),
  rc_hear2: fourByEar({
    row: ORDERS_ROW, calls: ORDER_CALLS, next: 'rc_say', unfold: 2,
    stand: () => elder(0, -2.5, { mood: 'wave' }),
    label: V('Nghe rồi ra đúng lệnh', 'Listen and match the order'),
    button: V('Cái này', 'This one'),
    next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Lượt hai: đừng cho cả ông lão lẫn biển cùng đông cứng! Nghe kỹ từng lệnh.', 'Second pass: freeze the sign without freezing the old man! Listen closely.'),
    after: V('Bạn đã giữ đúng người! Giờ nói thành câu.', 'You gave each order to the right listener! Now build the commands.'),
  }),
  rc_say: stop(errands(beside(() => it(-2.6, .4, { r: .4 })), {
    who: 'wukong', words: ['车站', '别', '动', '请', '告诉', '我', '等', '一下'], whole: true, next: 'rc_ink2',
    after: V('Tấm biển đứng im! Khách thứ hai cũng kịp lên xe.', 'The stop sign freezes! And the second passenger makes it too.'),
    rounds: [
      { slots: [['车站', '八戒'], ['别', '去'], ['动', '走']], want: ['车站', '别', '动'], about: ['车站', '别', '动'], line: lineOf('st_wait_sign'), does: freezeAct, gag: freezeGag, say: V('Hô cho ĐÚNG đối tượng! Bảo BẾN XE ĐỨNG YÊN!', 'Address the right listener! Tell the STOP SIGN: DON’T MOVE!'), said: V('Khựng! Tấm biển đứng phắt lại. Ông lão hỏi đường lên xe.', 'Clunk! The sign freezes in place. Now tell the villager.') },
      { slots: [['请', '别'], ['告诉', '问'], ['我', '猫']], want: ['请', '告诉', '我'], about: ['请', '告诉', '我'], line: lineOf('st_please_tell'), does: tellAct, gag: tellGag, say: V('Ông lão nhờ chỉ cửa lên xe: XIN NÓI CHO TÔI BIẾT!', 'Help him ask where to board: PLEASE TELL ME!'), said: V('Còn một người khách nữa vừa chạy tới!', 'Another passenger runs up calling!') },
      { slots: [['请', '别'], ['等', '动'], ['一下', '一点儿']], want: ['请', '等', '一下'], about: ['请', '等', '一下'], line: lineOf('st_wait_moment'), does: recallWaitAct, gag: recallWaitGag, say: V('Ôn lại chữ 等: gọi xe XIN ĐỢI MỘT LÁT cho khách thứ hai!', 'Recall 等: ask the bus to PLEASE WAIT A MOMENT for the second passenger!') },
    ],
  }), 3),
  rc_ink2: stop(mend({
    who: 'tripitaka', words: ['别', '动', '告诉'], hide: true, next: 'rc_pig',
    get only() { return gaps({ 别: [4, 5, 6], 动: [3, 4, 5], 告: [4, 5, 6] }); },
    holes: [
      { hz: '别走', at: 0, caption: V('đừng đi', 'don’t go'), line: '别' },
      { hz: '别动', at: 1, caption: V('đừng cử động', 'don’t move'), line: '动' },
      { hz: '告诉', at: 0, caption: V('nói cho biết', 'tell'), line: '告诉' },
    ],
    say: i => [
      V('Khóa bánh biển xe từ trí nhớ! “Đừng”: 别.', 'Lock the sign from memory! “Don’t”: 别.'),
      V('“Cử động”: 动.', '“Move”: 动.'),
      V('“Nói cho biết”: chữ đầu 告 của 告诉.', '“Tell”: the 告 of 告诉.'),
    ][i],
    after: V('Tấm biển đứng sừng sững, mảnh giấy vé mở rộng một đoạn dài!', 'The sign stands rock still, and the first fold of the route flattens out!'),
  }), 3),
  rc_pig: stop(readable(lies({
    words: ['别', '动', '告诉', '离'], next: 'rc_board',
    say: V('Lượt cuối: Bát Giới kiểm tra xem ai đứng yên, ai đang đi. Khớp = 对, sai = 不对!', 'Final check: Pigsy checks who is frozen and who is moving. Match = 对, mismatch = 不对!'),
    after: V('Đường mở rồi! Ông lão bước lên chiếc xe buýt đỏ.', 'The stop is unfolded! The old villager steps aboard the red bus.'),
    rounds: [
      { line: lineOf('st_dont_move'), honest: true, words: ['别', '动'], no: V('Biển đứng im phăng phắc: 你别动 đúng thật!', 'The sign is frozen still: 你别动 is true!'), scene: () => show('stopstill', 1.3, .1, .88) },
      { line: lineOf('st_dont_move'), honest: false, words: ['动'], no: V('Nó vẫn đang chạy lăng xăng kia mà! Không đứng im đâu.', 'It is still scuttling around! Not frozen yet.'), scene: () => show('stopsign', 1.3, .1, .88) },
      { line: lineOf('st_please_tell'), honest: true, words: ['告诉'], no: V('Ông lão đang hỏi đường lên xe: 请告诉我 đúng thật!', 'He is asking where to board: 请告诉我 is true!'), scene: () => elder(1.3, .2, { mood: 'wave' }) },
      { line: lineOf('st_school_near'), honest: false, words: ['离'], no: V('Đường dài tít tắp kia là 很远, không phải 很近!', 'That long dotted path is 很远, not 很近!'), scene: () => show('schoolfar', 1.3, .1, .88) },
    ],
  })), 3),
  rc_board: stop(tell({
    who: 'villager', name: () => CHILD, line: () => 'st_im_here', next: 'rc_end', watch: close(0, 6.4),
    enter: () => { show('busseated', -.8, -3.0, .92); show('painteddoor', 2.2, -3.0, .92); it(.7, -2.5, { r: -.3, mood: 'cheer' }); place(4.8, .4); sfx.win(); },
    text: () => V('Ông lão ngồi xuống ghế, áp tay lên dấu bàn tay nhỏ trên kính. Phía bên kia cánh cửa vẽ, giọng một đứa trẻ đáp khẽ: “我在这儿!”', 'The villager gets on and presses his hand over the little print on the glass. From the other side of a painted door a child answers: “我在这儿!”'),
  }), 3),
  rc_end: stop({
    who: 'wukong', read: true, apart: true, next: 'oa_intro', watch: () => ROOM, card: () => wonCard(STOP_C, g),
    buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('ra_intro') }],
    enter: () => { show('busseated', -.8, -3.0, .92); show('painteddoor', 2.2, -3.0, .92); show('stopstill', -3.0, -3.0, .78); it(.7, -2.5, { r: -.3, mood: 'cheer' }); place(4.8, .4); tomorrow(...STOP_C); sfx.win(); later(.6, () => say(lineOf('st_im_here'))); },
    say: V('Hành khách đầu tiên đã yên vị, đoạn đường đầu đã mở! Nghỉ ở làng hay bước qua cánh cửa vẽ nhé.', 'First passenger seated, first stop unfolded! Rest in the village or step through the painted door next.'),
  }, 3),
};

for (const [steps, from] of [[ONE, 'ra_intro'], [TWO, 'rb_intro'], [THREE, 'rc_intro']] as const) onMeadow(steps, from, V('Bến xe bỏ chạy', 'The stop that ran away'));
