// The Name on the List (design/stage-47-plan.md): Stage 47, in Land 3 (HSK 3).
// Chapter 47A fills in the office calendar, day by day. Chapter 47B finds one name with two jobs: a clash only when both are at the same time.
// Chapter 47C finds a method: one person, one job. The meeting ends when both jobs are covered, and the office prints an invitation.
import { say, sfx } from '../audio';
import { lineOf } from '../content/content';
import type { Both } from '../game/types';
import { PARTS, wonCard } from '../play/cards';
import { byEar, type Heard } from '../play/craft';
import { mend } from '../play/mend';
import { order as errands, type Errand } from '../play/order';
import { V, g, to, type Step } from '../play/play';
import { clearCloth, spread, type Guest, type Thing } from '../world/picnic';
import { burst } from '../world/scene';
import { craft, fresh, impostor, lies, poof, show, teach } from './feast';
import { counted, one, readTo, told } from './journey';
import { finishing, slip, type Scene } from './land3stage39';
import { at, beside, readable } from './lost';
import { hour, later, onMeadow, place, put, tell, tomorrow } from './picnic';
import { both, halves } from './school';
import { ROOM, hears, shine, thing } from './shop';
import { FOUR, hearFour, type Call, type Row } from './stop';

/** The new words of the three chapters (20 HSK 3 entries). */
export const OFFICE_A = ['办公室', '经理', '同事', '工作日', '休假', '会议', '开会'];
export const OFFICE_B = ['同意', '决定', '名单', '办', '办法', '解决', '难题'];
export const OFFICE_C = ['方法', '干', '打算', '要求', '完成', '结束'];

const MANAGER = V('Quản lý', 'The manager'), CLERK = V('Cô văn thư', 'The clerk'), SOMEBODY = V('Giọng ai đó', 'Somebody’s voice');
const GOLD = [0xffc23a, 0xfff1cf, 0xff8a2a], GREY = [0x8f8aa8, 0xffffff];

/** In the town office, in the afternoon. */
const inside = (s: Step): Step => { const { enter } = s; return at('office')(Object.assign(s, { enter: () => { hour(.3); enter?.(); } })); };
const boss = (x: number, z: number, more: Partial<Guest> = {}): void => put('manager', x, z, more);
const clerk = (x: number, z: number, more: Partial<Guest> = {}): void => put('townclerk', x, z, more);
/** Shows one thing alone while a character is taught. */
const alone = (what: Thing, size = 1.05) => (): void => { clearCloth(); show(what, 0, -2, size); shine(); };
/** What a chapter's orders do: the clerk is glad when it is right, and Pigsy gets it wrong. */
const acts = (turn: () => number, good: readonly Thing[], bad: readonly Thing[]) => (right: boolean): void => {
  clearCloth(); if (right) clerk(-1.6, .3, { r: .4, mood: 'cheer' }); else put('pigsy', -1.5, .3, { r: .3, mood: 'angry' });
  show((right ? good : bad)[turn()], 1.2, 0, .9); poof(right);
};

/** Places for the ear: each is there twice, open and then filled in, and a wrong one is taken by Pigsy's empty coat. */
export interface Spot<K extends string> { k: K; x: number; open: Thing; full: Thing; is: Both }
export interface Told<K extends string> { need: K; key: string; words: string[]; meant: Both; said: Both }
let filled = 0;
export const filling = <K extends string>(spots: readonly Spot<K>[], told: readonly Told<K>[], o: Pick<Step, 'label'> & { words: string[]; next: string; say: Both; after: Both; button: Both; oops: Both; /** What a wrong place turns into. */ slip?: Thing }): Step => {
  const lay = (): void => { clearCloth(); for (const p of spots) show(told.findIndex(t => t.need === p.k) < filled && told.some(t => t.need === p.k) ? p.full : p.open, p.x, -.7, .92); };
  const s = byEar(craft, {
    who: 'villager', kind: 'T10', words: o.words, from: [2.8, 4.8], folk: [], next: o.next, watch: FOUR, enter: () => { filled = 0; lay(); }, calm: lay,
    spots: Object.fromEntries(spots.map(({ k, x }) => [k, { x, z: 1.1, y: 3.4, button: o.button }])), say: o.say, after: () => o.after,
    rounds: () => told.map((d): Heard => ({
      line: hears(d.key, d.key + '_not'), need: d.need, words: d.words, win: () => { filled++; lay(); burst(spots.find(x => x.k === d.need)!.x, 1.6, -.4, 30, GOLD); sfx.good(); }, next: d.said,
      wrong: id => { const m = both(spots.find(x => x.k === id)!.is, d.meant); return V(`${m.vi} ${o.oops.vi}`, `${m.en} ${o.oops.en}`); },
    })),
  });
  return readable(Object.assign(slip(s, t => { const p = spots.find(x => x.k === t.id)!; spread.delete(p.open); spread.delete(p.full); show(o.slip ?? 'twcoat', p.x, -.7, .92); burst(p.x, 1.6, -.4, 26, GREY); }, lay, () => filled), { label: o.label, name: () => SOMEBODY }));
};

// ---- Chapter 47A: The impossible shift ---------------------------------------------------------------------------------------------------
const FLOOR: Row = {
  mate: one(0, 'twmate', 'Hai người đeo thẻ giống nhau, chung một bàn: 同事.', 'Two people with the same badge at one desk: 同事.', .9),
  office: one(1, 'twroom', 'Bàn, máy tính, tủ hồ sơ: 办公室.', 'A desk, a computer and a filing cabinet: 办公室.', .9),
  work: one(2, 'twwork', 'Tờ lịch khoanh một ngày có cặp đi làm: 工作日.', 'The calendar has a ring round a day with a briefcase: 工作日.', .9),
  boss: one(3, 'twboss', 'Cà vạt đỏ, bàn to nhất: 经理.', 'A red tie and the biggest desk: 经理.', .9),
};
const LINE_A = {
  office: V('Câu này là 他在办公室: anh ấy ở VĂN PHÒNG.', 'It says 他在办公室: he is in the OFFICE.'), boss: V('Câu này là 经理来了: QUẢN LÝ tới rồi.', 'It says 经理来了: the MANAGER is here.'),
  mate: V('Câu này là 她是我的同事: cô ấy là ĐỒNG NGHIỆP của mình.', 'It says 她是我的同事: she is my COLLEAGUE.'), work: V('Câu này là 今天是工作日: hôm nay là NGÀY LÀM VIỆC.', 'It says 今天是工作日: today is a WORKING DAY.'),
};
const FLOOR_CALLS: Call[] = [
  { need: 'boss', words: ['经理'], short: 'l3s47_boss', full: 'l3s47_boss_not', meant: LINE_A.boss },
  { need: 'office', words: ['办公室'], short: 'l3s47_office', full: 'l3s47_office_not', meant: LINE_A.office },
  { need: 'work', words: ['工作日'], short: 'l3s47_work', full: 'l3s47_work_not', meant: LINE_A.work },
  { need: 'mate', words: ['同事'], short: 'l3s47_mate', full: 'l3s47_mate_not', meant: LINE_A.mate },
];
const HALL: Row = {
  leave: one(0, 'twleave', 'Nằm dưới ô che nắng, cặp để một bên: 休假.', 'Lying under a sunshade, with the briefcase put aside: 休假.', .9),
  begin: one(1, 'twbegin', 'Chuông vừa reo, người còn đang đi vào: 会议开始了.', 'The bell has just rung, and people are still walking in: 会议开始了.', .9),
  coat: one(2, 'twcoat', 'Đây là chiếc áo rỗng của Bát Giới. Không ai nhắc tới nó.', 'This is Pigsy’s empty coat. Nobody spoke of it.', .9),
  meet: one(3, 'twmeet', 'Mọi người ngồi quanh bàn, đang nói chuyện: 开会.', 'They sit round a table, talking: 开会.', .9),
};
const HALL_CALLS: Call[] = [
  { need: 'meet', words: ['开会'], short: 'l3s47_meet', full: 'l3s47_meet_not', meant: V('我们在开会: chúng mình ĐANG HỌP.', '我们在开会: we are HAVING A MEETING.') },
  { need: 'leave', words: ['休假'], short: 'l3s47_leave', full: 'l3s47_leave_not', meant: V('我在休假: mình đang NGHỈ PHÉP.', '我在休假: I am ON LEAVE.') },
  { need: 'begin', words: ['会议'], short: 'l3s47_begin', full: 'l3s47_begin_not', meant: V('会议开始了: CUỘC HỌP bắt đầu rồi.', '会议开始了: the MEETING has begun.') },
];

let turnA = 0;
const askOffice = (): void => { clerk(-3.6, .2, { r: .4, mood: turnA === 0 ? 'wave' : '' }); show((['twroom', 'twmate', 'twmeet'] as const)[turnA] ?? 'twmeet', 3.6, -.3, .7); };
const actA = acts(() => turnA, ['twboss', 'twmate', 'twmeet'], ['twcoat', 'twcoat', 'twcoat']);
const officeAct = (_: string[], right: boolean): void => { actA(right); if (right) turnA++; };
const OFFICE_ASKS: Errand[] = [
  { slots: [['经理', '小猫'], ['不在', '在'], ['办公室吗', '饭店吗']], want: ['经理', '在', '办公室吗'], about: ['经理', '在', '办公室'], line: lineOf('l3s47_ask_boss'), does: officeAct,
    say: V('Chữ ký lạ nằm ở mục thợ ảnh. Muốn hỏi thì phải tìm người phụ trách: QUẢN LÝ CÓ Ở VĂN PHÒNG KHÔNG?', 'A strange signature stands beside the photographer. You need whoever is in charge: IS THE MANAGER IN THE OFFICE?'), said: V('“Có, mời vào!” Bên cạnh cô văn thư có một người đang gõ máy lia lịa.', '“Yes, come in!” Beside the clerk, somebody is typing at full speed.'),
    gag: got => told(got.join(''), `${{ 经理: 'Quản lý', 小猫: 'Mèo con' }[got[0]]} ${{ 在: 'có ở', 不在: 'không ở' }[got[1]]} ${{ 办公室吗: 'văn phòng', 饭店吗: 'quán ăn' }[got[2]]} à?`, `Is ${{ 经理: 'the manager', 小猫: 'the kitten' }[got[0]]} ${{ 在: '', 不在: 'not ' }[got[1]]}in the ${{ 办公室吗: 'office', 饭店吗: 'restaurant' }[got[2]]}?`, [
      V('Một con mèo thò đầu ra khỏi tủ hồ sơ. QUẢN LÝ là 经理!', 'A cat looks out of the filing cabinet. The MANAGER is 经理!'), V('Cô văn thư tưởng bạn muốn trốn quản lý. Hỏi CÓ Ở… thì dùng 在.', 'The clerk thinks you are hiding from the manager. To ask IS… IN, use 在.'), V('Bát Giới đã xếp hàng ở quán ăn. VĂN PHÒNG là 办公室.', 'Pigsy is queuing at the restaurant already. The OFFICE is 办公室.')], got, ['经理', '在', '办公室吗']) },
  { slots: [['你是', '她是'], ['我的', '小猫的'], ['老师', '同事']], want: ['她是', '我的', '同事'], about: ['她', '我', '同事'], line: lineOf('l3s47_mate'), does: officeAct,
    say: V('Quản lý hỏi người gõ máy kia là ai. Nói hộ cô văn thư: CÔ ẤY LÀ ĐỒNG NGHIỆP CỦA MÌNH!', 'The manager asks who is typing. Say it for the clerk: SHE IS MY COLLEAGUE!'), said: V('“Tốt, vậy là đủ người.” Ai nấy ngồi vào bàn dài.', '“Good, then we are all here.” Everybody sits down at the long table.'),
    gag: got => told(got.join(''), `${{ 她是: 'Cô ấy là', 你是: 'Bạn là' }[got[0]]} ${{ 同事: 'đồng nghiệp', 老师: 'giáo viên' }[got[2]]} của ${{ 我的: 'mình', 小猫的: 'mèo con' }[got[1]]}.`, `${{ 她是: 'She is', 你是: 'You are' }[got[0]]} ${{ 我的: 'my', 小猫的: 'the kitten’s' }[got[1]]} ${{ 同事: 'colleague', 老师: 'teacher' }[got[2]]}.`, [
      V('Quản lý chỉ vào chính mình: “Tôi á?” CÔ ẤY LÀ: 她是!', 'The manager points at the red tie. “Me?” SHE IS: 她是!'), V('Con mèo đeo luôn thẻ nhân viên. CỦA MÌNH là 我的.', 'The cat puts on a staff badge. MY is 我的.'), V('Người gõ máy giật mình, đi tìm phấn với bảng. ĐỒNG NGHIỆP là 同事.', 'The typist jumps up to look for chalk. A COLLEAGUE is 同事.')], got, ['她是', '我的', '同事']) },
  { slots: [['我们', '他们'], ['不', '在'], ['开会', '吃饭']], want: ['我们', '在', '开会'], about: ['我们', '在', '开会'], line: lineOf('l3s47_meet'), does: officeAct,
    say: V('Có người gõ cửa giao cơm trưa. Nói vọng ra: CHÚNG TÔI ĐANG HỌP!', 'Somebody knocks with the lunch. Call out: WE ARE HAVING A MEETING!'),
    gag: got => told(got.join(''), `${{ 我们: 'Chúng tôi', 他们: 'Họ' }[got[0]]} ${{ 在: 'đang', 不: 'không' }[got[1]]} ${{ 开会: 'họp', 吃饭: 'ăn cơm' }[got[2]]}.`, `${{ 我们: 'We', 他们: 'They' }[got[0]]} ${{ 在: 'are', 不: 'do not' }[got[1]]} ${got[1] === '在' ? { 开会: 'having a meeting', 吃饭: 'eating' }[got[2]] : { 开会: 'have meetings', 吃饭: 'eat' }[got[2]]}.`, [
      V('Người giao cơm chạy sang phòng bên cạnh. CHÚNG TÔI là 我们!', 'The lunch is taken to the room next door. WE is 我们!'), V('Ai nấy đứng dậy ra về. ĐANG làm gì đó là 在.', 'Everybody gets up to go home. To BE DOING something is 在.'), V('Bát Giới mở cửa cho cả xe cơm vào. HỌP là 开会.', 'Pigsy opens the door to the whole lunch cart. To HAVE A MEETING is 开会.')], got, ['我们', '在', '开会']) },
];

type Day = 'mon' | 'tue' | 'wed' | 'fri';
const DAYS: Spot<Day>[] = [
  { k: 'mon', x: -4.2, open: 'twqmon', full: 'twlmon', is: V('Đây là thứ hai, 星期一.', 'This is Monday, 星期一.') }, { k: 'tue', x: -1.4, open: 'twqtue', full: 'twltue', is: V('Đây là thứ ba, 星期二.', 'This is Tuesday, 星期二.') },
  { k: 'wed', x: 1.4, open: 'twqwed', full: 'twlwed', is: V('Đây là thứ tư, 星期三.', 'This is Wednesday, 星期三.') }, { k: 'fri', x: 4.2, open: 'twqfri', full: 'twlfri', is: V('Đây là thứ sáu, 星期五.', 'This is Friday, 星期五.') },
];
const SHIFTS: Told<Day>[] = [
  { need: 'mon', key: 'l3s47_day_mon', words: ['工作日'], meant: V('Người ấy nói 星期一是工作日: thứ hai là NGÀY LÀM VIỆC.', 'They said 星期一是工作日: Monday is a WORKING DAY.'), said: V('Thứ hai có người ngồi vào ghế rồi! Còn ai nghỉ hôm nào?', 'Monday’s chair is taken! And who is away when?') },
  { need: 'wed', key: 'l3s47_day_wed', words: ['经理', '休假'], meant: V('Người ấy nói 经理星期三休假: thứ tư quản lý NGHỈ PHÉP.', 'They said 经理星期三休假: the manager is ON LEAVE on Wednesday.'), said: V('Thứ tư ghế trống, có chiếc ô che nắng. Tiếp theo!', 'Wednesday’s chair is empty, under a sunshade. Next!') },
  { need: 'tue', key: 'l3s47_day_tue', words: ['同事', '办公室'], meant: V('Người ấy nói 我的同事星期二在办公室: thứ ba ĐỒNG NGHIỆP có mặt.', 'They said 我的同事星期二在办公室: the COLLEAGUE is there on Tuesday.'), said: V('Thứ ba đồng nghiệp trực. Còn cuộc họp thì hôm nào?', 'A colleague is there on Tuesday. And when is the meeting?') },
  { need: 'fri', key: 'l3s47_day_fri', words: ['会议'], meant: V('Người ấy nói 会议星期五开始: CUỘC HỌP bắt đầu thứ sáu.', 'They said 会议星期五开始: the MEETING begins on Friday.'), said: V('', '') },
];

const ONE: Record<string, Step> = {
  l3s47a_intro: inside(halves(tell({
    who: 'villager', name: () => CLERK, line: () => 'l3s47_office', next: 'l3s47a_teach1', watch: ROOM,
    enter: () => { fresh(); show('twlist', -3.2, -3.9, .95); clerk(-1.1, -2.6, { r: .3, mood: 'wave' }); boss(1.6, -2.5, { r: -.3 }); place(4.9, .7); },
    text: () => V('Phòng hành chính thị trấn có danh sách mọi người được mời vào bức ảnh tiếp theo. Mục thợ ảnh đã có người ký thay. Cô văn thư gãi đầu: tên cô giáo Lâm nằm ở hai chỗ. Muốn hỏi cho ra thì phải họp, mà lịch thì chưa ai điền.', 'The town office has a list of everybody invited to the next picture. Someone has signed for the photographer. The clerk is puzzled: Teacher Lin’s name is there twice. It will take a meeting to sort this out, and nobody has filled in the calendar.'),
  }))),
  l3s47a_teach1: inside(teach({
    who: 'sandy', next: 'l3s47a_read',
    list: [
      { ch: '室', word: '办公室', only: PARTS.室, say: V('宀 mái nhà ở trên. Viết 至 tới nơi ở dưới: 室, căn phòng để tới. 办公室: VĂN PHÒNG!', '宀, a roof, is on top. Write 至, to arrive, below: 室, a room. 办公室: the OFFICE!'), does: alone('twroom') },
      { ch: '理', word: '经理', only: PARTS.理, say: V('王 đã có ở bên trái. Viết 里: 理, sắp xếp cho gọn. 经理: QUẢN LÝ!', '王 is on the left. Write 里: 理, to put in order. 经理: the MANAGER!'), does: alone('twboss') },
      { ch: '事', word: '同事', say: V('Một bàn tay cầm cây bút thẳng đứng: 事, việc. 同 cùng + 事: ĐỒNG NGHIỆP!', 'A hand holds an upright brush: 事, work. 同, the same + 事: a COLLEAGUE!'), does: alone('twmate') },
      { ch: '作', word: '工作日', only: PARTS.作, say: V('亻 người ở bên trái. Viết 乍: 作, làm. 工作日: NGÀY LÀM VIỆC!', '亻, a person, is on the left. Write 乍: 作, to make. 工作日: a WORKING DAY!'), does: alone('twwork') },
    ],
    after: V('办公室 là chỗ, 经理 là người phụ trách, 同事 là người làm cùng, 工作日 là ngày.', '办公室 is the place, 经理 is in charge, 同事 works with you, and 工作日 is the day.'),
  })),
  l3s47a_read: inside(readTo({
    who: 'sandy', name: V('Giấy nhắn trên bàn', 'The notes on the desk'), label: V('Đọc rồi tới đúng chỗ', 'Read and go there'), button: V('Dán ở đây', 'Stick it here'), words: ['办公室', '经理', '同事', '工作日'], row: FLOOR, next: 'l3s47a_hear1',
    say: V('Quạt thổi bay hết giấy nhắn. Đọc từng tờ: nó thuộc về hình nào?', 'The fan has blown every note off the desk. Read each one: which picture does it belong to?'),
    after: V('Giấy nhắn về đúng chỗ! Ngoài hành lang có tiếng người nói.', 'Every note is back! And there are voices in the corridor.'),
    notices: [
      { line: 'l3s47_office', words: ['办公室'], need: 'office', meant: LINE_A.office, said: V('Đúng văn phòng! Tờ tiếp theo.', 'The office! Next note.') },
      { line: 'l3s47_mate', words: ['同事'], need: 'mate', meant: LINE_A.mate, said: V('Đúng hai người cùng làm! Tờ tiếp theo.', 'Two who work together! Next note.') },
      { line: 'l3s47_work', words: ['工作日'], need: 'work', meant: LINE_A.work, said: V('Đúng tờ lịch! Còn một tờ.', 'The calendar! One left.') },
      { line: 'l3s47_boss', words: ['经理'], need: 'boss', meant: LINE_A.boss, said: V('', '') },
    ],
  })),
  l3s47a_hear1: inside(hearFour({
    row: FLOOR, calls: FLOOR_CALLS, next: 'l3s47a_ink1', name: () => SOMEBODY, stand: () => {},
    label: V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), button: V('Hình này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Tiếng nói vọng qua cửa kính. Nghe rồi tới đúng hình!', 'Voices come through the glass door. Listen, and go to the right picture!'),
    after: V('Chỗ làm, người phụ trách, người làm cùng, ngày làm: bạn nghe ra hết!', 'The place, who is in charge, who works there and when: you can hear them all!'),
  })),
  l3s47a_ink1: inside(mend({
    who: 'tripitaka', words: ['办公室', '经理', '同事', '工作日'], trace: true, hide: true, next: 'l3s47a_teach2',
    get only() { return { 室: PARTS.室, 理: PARTS.理, 作: PARTS.作 }; },
    holes: [
      { hz: '在办公室', at: 3, caption: V('ở văn phòng', 'in the office'), line: '办公室' },
      { hz: '经理来了', at: 1, caption: V('quản lý tới rồi', 'the manager is here'), line: '经理' },
      { hz: '我的同事', at: 3, caption: V('đồng nghiệp của mình', 'my colleague'), line: '同事' },
      { hz: '是工作日', at: 2, caption: V('là ngày làm việc', 'a working day'), line: '工作日' },
    ],
    say: i => [V('Trà đổ lên bảng tên! “Ở VĂN PHÒNG”: chữ cuối, 室.', 'Tea on the name plates! “In the OFFICE”: the last character, 室.'), V('“QUẢN LÝ tới rồi”: chữ sau, 理.', '“The MANAGER is here”: the second character, 理.'), V('“ĐỒNG NGHIỆP của mình”: chữ cuối, 事.', '“My COLLEAGUE”: the last character, 事.'), V('“Là NGÀY LÀM VIỆC”: chữ giữa, 作.', '“A WORKING DAY”: the middle character, 作.')][i],
    after: V('Bảng tên sạch bóng. Giờ thì họp được chưa?', 'The name plates shine. Can the meeting begin now?'),
  })),
  l3s47a_teach2: inside(teach({
    who: 'tripitaka', next: 'l3s47a_signs',
    list: [
      { ch: '假', word: '休假', only: [2, 3, 4, 5, 6, 7, 8, 9, 10], say: V('亻 người ở bên trái. Viết nửa bên phải: 假, ngày nghỉ. 休 nghỉ + 假: NGHỈ PHÉP!', '亻, a person, is on the left. Write the right side: 假, time off. 休, to rest + 假: ON LEAVE!'), does: alone('twleave') },
      { ch: '议', word: '会议', only: PARTS.议, say: V('讠 lời nói ở bên trái. Viết 义: 议, bàn bạc. 会 họp lại + 议: CUỘC HỌP!', '讠, speech, is on the left. Write 义: 议, to discuss. 会, to gather + 议: a MEETING!'), does: alone('twbegin') },
      { ch: '开', word: '开会', say: V('Hai cánh cửa bỏ then ra: 开, mở. Mở cuộc họp, 开会: HỌP!', 'A gate with its bar taken away: 开, to open. To open a gathering, 开会: to HAVE A MEETING!'), does: alone('twmeet') },
    ],
    after: V('会议 là cuộc họp, một danh từ. 开会 là đang họp, một việc làm.', '会议 is the meeting itself. 开会 is what you do there.'),
  })),
  l3s47a_signs: inside(impostor({
    who: 'sandy', words: ['休假', '开会', '会议', '经理', '同事', '办公室'], next: 'l3s47a_hear2',
    say: V('Có kẻ tráo biển trong văn phòng, một tấm sai chỗ. Tấm nào?', 'Somebody has switched the signs in the office, and one is wrong. Which?'),
    after: V('Biển đúng cả rồi! Nghe xem mọi người đang làm gì.', 'Every sign is right! Now hear what everybody is doing.'),
    rounds: [
      { said: V('Đúng! Nằm dưới ô che nắng là 休假. Thêm lượt nữa.', 'Right! Lying under a sunshade is 休假. Once more.'), stands: [
        { hz: '经理', under: thing('twboss', .9), no: V('Cà vạt đỏ, bàn to nhất: 经理 đúng rồi.', 'A red tie and the biggest desk: 经理 is right.'), words: ['经理'] },
        { hz: '开会', under: thing('twleave', .9), lies: true, truth: '休假', words: ['开会', '休假'] },
        { hz: '办公室', under: thing('twroom', .9), no: V('Bàn, máy tính, tủ hồ sơ: 办公室 đúng rồi.', 'A desk, a computer, a cabinet: 办公室 is right.'), words: ['办公室'] },
      ] },
      { said: V('Đúng! Ngồi quanh bàn nói chuyện là 开会. Lượt cuối.', 'Right! Talking round a table is 开会. Last one.'), stands: [
        { hz: '休假', under: thing('twmeet', .9), lies: true, truth: '开会', words: ['休假', '开会'] },
        { hz: '同事', under: thing('twmate', .9), no: V('Hai người đeo thẻ giống nhau: 同事 đúng rồi.', 'Two people with the same badge: 同事 is right.'), words: ['同事'] },
        { hz: '会议开始', under: thing('twbegin', .9), no: V('Chuông reo, người đang vào: 会议开始 đúng rồi.', 'The bell rings, and in they come: 会议开始 is right.'), words: ['会议'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '开会', under: thing('twmeet', .9), no: V('Mọi người ngồi quanh bàn: 开会 đúng rồi.', 'Everybody sits round the table: 开会 is right.'), words: ['开会'] },
        { hz: '休假', under: thing('twleave', .9), no: V('Nằm dưới ô che nắng: 休假 đúng rồi.', 'Lying under a sunshade: 休假 is right.'), words: ['休假'] },
        { hz: '经理', under: thing('twmate', .9), lies: true, truth: '同事', words: ['经理', '同事'] },
      ] },
    ],
  })),
  l3s47a_hear2: inside(hearFour({
    row: HALL, calls: HALL_CALLS, next: 'l3s47a_say', name: () => CLERK, stand: () => {},
    label: V('Nghe rồi tìm đúng chỗ', 'Listen and find the place'), button: V('Chỗ này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Điện thoại trên bàn cô văn thư reo liên tục. Nghe rồi tới đúng chỗ!', 'The telephone on the clerk’s desk never stops. Listen, and go to the right place!'),
    after: V('Ai họp, ai nghỉ, bạn nghe là biết ngay!', 'You can hear at once who is in a meeting, and who is away!'),
  })),
  l3s47a_say: inside(counted(() => { turnA = 0; }, errands(beside(askOffice), {
    who: 'wukong', words: ['经理', '在', '办公室', '她', '我', '同事', '我们', '开会'], whole: true, next: 'l3s47a_ink2',
    after: V('Hộp cơm được để lại ngoài cửa. Bát Giới xin ra canh hộp cơm.', 'The lunch is left outside the door. Pigsy offers to guard it.'), rounds: OFFICE_ASKS,
  }))),
  l3s47a_ink2: inside(mend({
    who: 'tripitaka', words: ['休假', '会议', '开会'], hide: true, next: 'l3s47a_days',
    get only() { return { 休: PARTS.休, 假: [2, 3, 4, 5, 6, 7, 8, 9, 10], 议: PARTS.议, 会: PARTS.会 }; },
    holes: [
      { hz: '我在休假', at: [2, 3], caption: V('đang nghỉ phép', 'on leave'), line: '休假' },
      { hz: '会议开始', at: [0, 1], caption: V('cuộc họp bắt đầu', 'the meeting begins'), line: '会议' },
      { hz: '我们在开会', at: [3, 4], caption: V('đang họp', 'having a meeting'), line: '开会' },
    ],
    say: i => [V('Viết bảng treo cửa, từ trí nhớ! “Đang NGHỈ PHÉP”: 休, rồi 假.', 'Write the signs for the door, from memory! “ON LEAVE”: 休, then 假.'), V('“CUỘC HỌP bắt đầu”: 会, rồi 议.', '“The MEETING begins”: 会, then 议.'), V('“ĐANG HỌP”: 开, rồi 会.', '“HAVING A MEETING”: 开, then 会.')][i],
    after: V('Treo bảng lên cửa. Giờ điền lịch cho cả tuần!', 'The signs are up. Now for the calendar of the whole week!'),
  })),
  l3s47a_days: inside(filling(DAYS, SHIFTS, {
    words: ['工作日', '经理', '休假', '同事', '办公室', '会议'], next: 'l3s47a_pig', label: V('Nghe rồi tới đúng ngày', 'Listen and find the day'), button: V('Ngày này', 'This day'),
    say: V('Lịch văn phòng còn trống bốn ngày. Nghe rồi tới đúng ngày, đừng để ghế có người ngồi nhầm!', 'Four days of the office calendar are blank. Listen, and go to the right one, or the wrong guest will take the chair!'),
    after: V('Lịch kín rồi: thứ sáu quản lý và cô văn thư cùng ngồi vào bàn họp!', 'The calendar is full: on Friday the manager and the clerk will both be at the table!'),
    oops: V('Nhầm ngày: áo của Bát Giới ngồi họp thay, còn người thì đi ngủ!', 'The wrong day: Pigsy’s coat attends in his place, and he has gone to bed!'),
  })),
  l3s47a_pig: inside(readable(lies({
    words: ['经理', '办公室', '工作日', '开会'], next: 'l3s47a_end',
    say: V('Lượt hai: hình đã đổi chỗ, và Bát Giới đọc biên bản. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: the pictures have changed places, and Pigsy reads out the minutes. If it fits, walk to 对. If not, to 不对!'),
    after: V('Trong biên bản, Bát Giới ghi mình “có mặt”. Có mặt là chiếc áo.', 'The minutes say that Pigsy was “present”. His coat was.'),
    rounds: [
      { line: lineOf('l3s47_boss'), honest: false, words: ['经理'], no: V('Đây chỉ là một chiếc áo rỗng. 经理 còn chưa tới!', 'That is an empty coat. The 经理 has not come yet!'), scene: () => show('twcoat', 1.4, .1, .95) },
      { line: lineOf('l3s47_office'), honest: true, words: ['办公室'], no: V('Bàn, máy tính, tủ hồ sơ: đúng là 办公室!', 'A desk, a computer, a cabinet: it is the 办公室!'), scene: () => show('twroom', 1.4, .1, .95) },
      { line: lineOf('l3s47_meet'), honest: false, words: ['开会'], no: V('Nằm dưới ô che nắng là 休假, không phải 开会!', 'Lying under a sunshade is 休假, not 开会!'), scene: () => show('twleave', 1.4, .1, .95) },
      { line: lineOf('l3s47_work'), honest: true, words: ['工作日'], no: V('Tờ lịch khoanh ngày có cặp đi làm: 今天是工作日 là đúng!', 'The ring is round a day with a briefcase: 今天是工作日 is true!'), scene: () => show('twwork', 1.4, .1, .95) },
    ],
  }))),
  l3s47a_end: inside({
    who: 'wukong', read: true, apart: true, next: 'l3s47b_intro', watch: () => ROOM, card: () => wonCard(OFFICE_A, g),
    enter: () => { show('twlfri', -3.1, -3.9, .9); clerk(-.9, -2.7, { r: .3, mood: 'cheer' }); boss(1.6, -2.6, { r: -.3, mood: 'cheer' }); place(4.9, .6); tomorrow(...OFFICE_A); sfx.win(); },
    say: V('Ai cũng có ghế, cuộc họp bắt đầu được rồi! Nhưng trên danh sách, một cái tên đang ngồi hai ghế. Nghỉ ở đây hay đi tiếp?', 'Everybody has a chair, and the meeting can begin! But on the list, one name is sitting on two of them. Rest here, or go on?'),
  }),
};

// ---- Chapter 47B: One name, two jobs -----------------------------------------------------------------------------------------------------
const TABLE: Row = {
  back: one(0, 'twback', 'Quay lưng lại, đi về phía ngôi nhà: 决定回去.', 'Turning round, towards the house: 决定回去.', .9),
  list: one(1, 'twlist', 'Một tờ giấy toàn tên người: 名单.', 'A sheet with nothing but people on it: 名单.', .9),
  agree: one(2, 'twagree', 'Hai người cùng giơ tay: 同意.', 'Two people put up their hands: 同意.', .9),
  do: one(3, 'twdo', 'Bê cả chồng giấy, giơ tay nhận việc: 我来办.', 'Carrying the whole pile, with one hand up: 我来办.', .9),
};
const LINE_B = {
  back: V('Câu này là 我决定回去: mình QUYẾT ĐỊNH quay về.', 'It says 我决定回去: I have DECIDED to go back.'), list: V('Câu này là 请看名单: mời xem DANH SÁCH.', 'It says 请看名单: please look at the LIST.'),
  agree: V('Câu này là 我同意: mình ĐỒNG Ý.', 'It says 我同意: I AGREE.'), do: V('Câu này là 这件事我来办: việc này để mình LO.', 'It says 这件事我来办: LEAVE this to me.'),
};
const TABLE_CALLS: Call[] = [
  { need: 'list', words: ['名单'], short: 'l3s47_list', full: 'l3s47_list_not', meant: LINE_B.list },
  { need: 'agree', words: ['同意'], short: 'l3s47_agree', full: 'l3s47_agree_not', meant: LINE_B.agree },
  { need: 'do', words: ['办'], short: 'l3s47_do', full: 'l3s47_do_not', meant: LINE_B.do },
  { need: 'back', words: ['决定'], short: 'l3s47_back', full: 'l3s47_back_not', meant: LINE_B.back },
];
const KNOT: Row = {
  hard: one(0, 'twhard', 'Một cuộn rối tung, gãi đầu không ra: 难题.', 'A great tangle, and somebody at a loss: 难题.', .9),
  coat: one(1, 'twcoat', 'Đây là chiếc áo rỗng của Bát Giới. Không ai nhắc tới nó.', 'This is Pigsy’s empty coat. Nobody spoke of it.', .9),
  solved: one(2, 'twsolved', 'Mảnh cuối cùng khớp vào: 解决了.', 'The last piece fits: 解决了.', .9),
  idea: one(3, 'twidea', 'Bóng đèn sáng trên đầu: 办法.', 'A light goes on overhead: 办法.', .9),
};
const KNOT_CALLS: Call[] = [
  { need: 'idea', words: ['办法'], short: 'l3s47_idea', full: 'l3s47_idea_not', meant: V('我有一个办法: mình có một CÁCH.', '我有一个办法: I have a WAY to do it.') },
  { need: 'hard', words: ['难题'], short: 'l3s47_hard', full: 'l3s47_hard_not', meant: V('这是个难题: đây là một BÀI TOÁN KHÓ.', '这是个难题: this is a HARD PROBLEM.') },
  { need: 'solved', words: ['解决'], short: 'l3s47_solved', full: 'l3s47_solved_not', meant: V('问题解决了: vấn đề GIẢI QUYẾT xong rồi.', '问题解决了: the problem is SOLVED.') },
];

let turnB = 0;
const askList = (): void => { (turnB === 1 ? clerk : boss)(-3.6, .2, { r: .4, mood: turnB === 0 ? 'wave' : '' }); show((['twlist', 'twdo', 'twidea'] as const)[turnB] ?? 'twidea', 3.6, -.3, .7); };
const actB = acts(() => turnB, ['twlist', 'twdo', 'twidea'], ['twcoat', 'twcoat', 'twhard']);
const listAct = (_: string[], right: boolean): void => { actB(right); if (right) turnB++; };
const LIST_ASKS: Errand[] = [
  { slots: [['请', '别'], ['吃', '看'], ['名单', '手机']], want: ['请', '看', '名单'], about: ['请', '看', '名单'], line: lineOf('l3s47_list'), does: listAct,
    say: V('Cuộc họp bắt đầu mà ai cũng nhìn đi đâu. Nói với cả phòng: MỜI XEM DANH SÁCH!', 'The meeting has begun, and nobody is looking. Tell the room: PLEASE LOOK AT THE LIST!'), said: V('Cả phòng cúi xuống nhìn. Có một chồng giấy chưa ai chịu nhận.', 'Every head bends over it. And there is a pile of paper nobody wants.'),
    gag: got => told(got.join(''), `${{ 请: 'Mời', 别: 'Đừng' }[got[0]]} ${{ 看: 'xem', 吃: 'ăn' }[got[1]]} ${{ 名单: 'danh sách', 手机: 'điện thoại' }[got[2]]}.`, `${{ 请: 'Please', 别: 'Don’t' }[got[0]]} ${{ 看: 'look at', 吃: 'eat' }[got[1]]} the ${{ 名单: 'list', 手机: 'phone' }[got[2]]}.`, [
      V('Mọi người vội úp giấy xuống bàn. MỜI là 请!', 'Everybody turns the paper face down. PLEASE is 请!'), V('Bát Giới nhai mất góc tờ giấy. XEM là 看.', 'Pigsy chews off a corner of the paper. To LOOK is 看.'), V('Mười chiếc điện thoại sáng lên. DANH SÁCH là 名单.', 'Ten phones light up. The LIST is 名单.')], got, ['请', '看', '名单']) },
  { slots: [['这件事', '那件事'], ['你来', '我来'], ['问', '办']], want: ['这件事', '我来', '办'], about: ['这', '我', '办'], line: lineOf('l3s47_do'), does: listAct,
    say: V('Cô văn thư đẩy chồng giấy ra giữa bàn. Giơ tay nhận: VIỆC NÀY ĐỂ MÌNH LO!', 'The clerk pushes the pile into the middle. Put up your hand: LEAVE THIS TO ME!'), said: V('Cô văn thư thở phào. Nhưng còn hai mảnh giấy cùng một tên thì sao?', 'The clerk breathes again. But what about two slips with one name?'),
    gag: got => told(got.join(''), `Việc ${{ 这件事: 'này', 那件事: 'kia' }[got[0]]} để ${{ 我来: 'mình', 你来: 'bạn' }[got[1]]} ${{ 办: 'lo', 问: 'hỏi' }[got[2]]}.`, `${{ 我来: 'I', 你来: 'You' }[got[1]]} will ${{ 办: 'take care of', 问: 'ask about' }[got[2]]} ${{ 这件事: 'this', 那件事: 'that' }[got[0]]}.`, [
      V('Cô văn thư chỉ sang chồng giấy cao gấp ba. VIỆC NÀY là 这件事!', 'The clerk points to another pile, three times as high. THIS matter is 这件事!'), V('Chồng giấy trượt về phía cô văn thư. ĐỂ MÌNH là 我来.', 'The pile slides back to the clerk. LET ME is 我来.'), V('Quản lý trả lời một câu, chồng giấy vẫn y nguyên. LO VIỆC là 办.', 'The manager answers, and the pile is as high as before. To TAKE CARE OF it is 办.')], got, ['这件事', '我来', '办']) },
  { slots: [['他有', '我有'], ['一个', '十个'], ['苹果', '办法']], want: ['我有', '一个', '办法'], about: ['我', '个', '办法'], line: lineOf('l3s47_idea'), does: listAct,
    say: V('Cả phòng im lặng, quản lý vò đầu. Lên tiếng đi: MÌNH CÓ MỘT CÁCH!', 'The room is silent, and the manager is at a loss. Speak up: I HAVE A WAY TO DO IT!'),
    gag: got => told(got.join(''), `${{ 我有: 'Mình có', 他有: 'Anh ấy có' }[got[0]]} ${{ 一个: 'một', 十个: 'mười' }[got[1]]} ${{ 办法: 'cách', 苹果: 'quả táo' }[got[2]]}.`, `${{ 我有: 'I have', 他有: 'He has' }[got[0]]} ${{ 一个: { 办法: 'a way', 苹果: 'an apple' }[got[2]], 十个: { 办法: 'ten ways', 苹果: 'ten apples' }[got[2]] }[got[1]]}.`, [
      V('Cả phòng quay sang nhìn Bát Giới. Bát Giới nhìn trần nhà. MÌNH CÓ là 我有!', 'The whole room looks at Pigsy. Pigsy looks at the ceiling. I HAVE is 我有!'), V('Quản lý lấy bút ra ghi, mới tới cách thứ ba thì hết giấy. MỘT là 一个.', 'The manager starts to write them down, and runs out of paper at the third. ONE is 一个.'), V('Bát Giới chìa tay xin một quả. CÁCH làm là 办法.', 'Pigsy holds out a hand for one. A WAY to do it is 办法.')], got, ['我有', '一个', '办法']) },
];

type Job = 'list' | 'fruit' | 'guest' | 'cam';
const JOBS: Spot<Job>[] = [
  { k: 'fruit', x: -4.2, open: 'twsfruit', full: 'twtfruit', is: V('Đây là bàn hoa quả.', 'This is the fruit table.') }, { k: 'cam', x: -1.4, open: 'twscam', full: 'twtcam', is: V('Đây là chỗ đứng sau máy ảnh.', 'This is the place behind the camera.') },
  { k: 'list', x: 1.4, open: 'twslist', full: 'twtlist', is: V('Đây là tờ danh sách, 名单.', 'This is the list, 名单.') }, { k: 'guest', x: 4.2, open: 'twsguest', full: 'twtguest', is: V('Đây là ghế của khách mời.', 'This is the chair for a guest.') },
];
const DUTIES: Told<Job>[] = [
  { need: 'list', key: 'l3s47_job_list', words: ['决定', '名单'], meant: V('Người ấy nói 老师决定看名单: cô giáo QUYẾT ĐỊNH xem DANH SÁCH.', 'They said 老师决定看名单: the teacher has DECIDED to look at the LIST.'), said: V('Cô giáo Lâm cầm danh sách. Còn việc đi mua đồ?', 'Teacher Lin takes the list. And who goes shopping?') },
  { need: 'fruit', key: 'l3s47_job_fruit', words: ['办'], meant: V('Người ấy nói 买水果的事，我来办: việc mua hoa quả để người ấy LO.', 'They said 买水果的事，我来办: LEAVE the fruit to me.'), said: V('Hoa quả có người lo. Tới việc của cô giáo Lâm trong bức ảnh.', 'The fruit is taken care of. Now for Teacher Lin on the day.') },
  { need: 'guest', key: 'l3s47_job_guest', words: ['同意'], meant: V('Người ấy nói 她是客人: cô giáo ĐỒNG Ý làm khách mời.', 'They said 她是客人: the teacher has AGREED to be a guest.'), said: V('Cô giáo Lâm ngồi ghế khách. Khoan, còn một việc nữa!', 'Teacher Lin has the guest’s chair. But wait, there is one more!') },
  { need: 'cam', key: 'l3s47_job_camera', words: ['同意'], meant: V('Người ấy nói 她来照相: cô giáo ĐỒNG Ý chụp ảnh.', 'They said 她来照相: the teacher has AGREED to take the picture.'), said: V('', '') },
];

/** Two slips each time. One name twice is a clash only when both are at the same hour. */
const CLASH: Scene[] = [
  { strip: 'twsame', start: '这里□。', want: '有难题', signs: ['没有名单', '有难题', '没有难题'], line: 'l3s47_is_hard', words: ['难题'], about: V('林 là cô giáo Lâm. Nhìn tên, nhìn việc, rồi nhìn đồng hồ.', '林 is Teacher Lin. Look at the name, the job, and then the clock.'), said: V('Đúng: ba giờ, một người không thể ngồi ở cả hai chỗ. Giờ đổi giờ xem sao!', 'Right: at three o’clock nobody can be in both places. Now change the time!'),
    oops: { 没有难题: ['twboth', V('Cả hai mảnh đều ghi ba giờ! Cô giáo Lâm phải chạy qua chạy lại giữa ghế và máy ảnh. Có 难题 đấy.', 'Both slips say three o’clock! Teacher Lin has to run between the chair and the camera. There is a 难题.')], 没有名单: ['twlist', V('名单 vẫn nằm ngay kia, tên nào cũng có. Rắc rối nằm ở hai chiếc đồng hồ.', 'The 名单 is right there, with every name on it. The trouble is in the two clocks.')] } },
  { strip: 'twapart', start: '这里□。', want: '没有难题', signs: ['有难题', '没有名单', '没有难题'], line: 'l3s47_not_hard', words: ['难题'], about: V('Vẫn một cái tên trên hai mảnh. Nhưng đồng hồ thì sao?', 'It is still one name on two slips. But what about the clocks?'), said: V('Đúng: ba giờ làm khách, sáu giờ chụp ảnh. Tên có hai lần cũng chẳng sao!', 'Right: a guest at three, and behind the camera at six. The name may well be there twice!'),
    oops: { 有难题: ['twtcam', V('Tên có hai lần, nhưng một mảnh ghi ba giờ, một mảnh ghi sáu giờ. Làm xong việc này rồi mới tới việc kia, không có 难题!', 'The name is there twice, but one slip says three and the other says six. First one job, then the other: no 难题!')], 没有名单: ['twlist', V('名单 vẫn nằm ngay kia mà. Câu này hỏi hai mảnh giấy có vướng nhau không.', 'The 名单 is right there. The question is whether the two slips get in each other’s way.')] } },
  { strip: 'twtwo', start: '这里□。', want: '没有难题', signs: ['没有难题', '有难题', '没有办法'], line: 'l3s47_not_hard', words: ['难题', '办法'], about: V('Lần này cùng một giờ. Nhưng nhìn kỹ hai cái tên: 林 và 王.', 'The same hour this time. But look closely at the names: 林 and 王.'), said: V('Đúng: hai người, hai việc, cùng một giờ. Nhưng trên danh sách thật thì chỉ có một người!', 'Right: two people and two jobs at the same hour. But on the real list there is only one person!'),
    oops: { 有难题: ['twtguest', V('Cùng ba giờ, nhưng là hai người khác nhau: người này ngồi ghế, người kia chụp ảnh. Không có 难题!', 'Both at three, but they are two different people: one sits, and one takes the picture. No 难题!')], 没有办法: ['twidea', V('没有办法 là hết cách. Ở đây có gì phải nghĩ cách đâu: mỗi người một việc!', '没有办法 means there is no way out. But there is nothing to get out of: one job each!')] } },
  { strip: 'twsnap', start: '我们得想个□。', want: '办法', signs: ['会议', '名单', '办法'], line: 'l3s47_must', words: ['办法', '名单'], about: V('Hai chiếc ghế cùng mang tên 林 hút vào nhau như nam châm. MÌNH PHẢI NGHĨ RA…', 'The two chairs with the name 林 on them pull together like magnets. WE HAVE TO FIND…'), said: V('', ''),
    oops: { 会议: ['twmeet', V('Lại thêm một cuộc họp nữa à? Mọi người đang họp rồi mà! Cái cần nghĩ ra là một CÁCH: 办法.', 'Yet another meeting? They are in one already! What you need to think of is a WAY: 办法.')], 名单: ['twlist', V('Danh sách thì có rồi, và rắc rối nằm trong đó. Cái cần nghĩ ra là một CÁCH: 办法.', 'There is a list already, and the trouble is on it. What you need to think of is a WAY: 办法.')] } },
];

const TWO: Record<string, Step> = {
  l3s47b_intro: inside(halves(tell({
    who: 'villager', name: () => MANAGER, line: () => 'l3s47_list', next: 'l3s47b_teach1', watch: ROOM,
    enter: () => { fresh(); show('twlist', -3.2, -3.9, .95); boss(-1.1, -2.6, { r: .3, mood: 'wave' }); clerk(1.6, -2.5, { r: -.3 }); place(4.9, .7); },
    text: () => V('Quản lý trải danh sách ra giữa bàn. Ở cột bên này, cô giáo Lâm là khách mời. Ở cột bên kia, cô phải đứng sau máy ảnh. Cô văn thư đã đánh dấu cả hai việc, vào cùng một lúc.', 'The manager spreads the list on the table. In one column Teacher Lin is a guest. In the other she must be behind the camera. The clerk has ticked both jobs, for the same moment.'),
  }))),
  l3s47b_teach1: inside(teach({
    who: 'sandy', next: 'l3s47b_read',
    list: [
      { ch: '意', word: '同意', only: PARTS.意, say: V('音 tiếng ở trên. Viết 心 trái tim ở dưới: tiếng nói trong lòng, 意. 同 cùng + 意: ĐỒNG Ý!', '音, a sound, is on top. Write 心, a heart, below: the voice in your heart, 意. 同, the same + 意: to AGREE!'), does: alone('twagree') },
      { ch: '定', word: '决定', only: PARTS.定, say: V('宀 mái nhà ở trên. Viết phần dưới: đứng yên dưới mái, 定. 决定: QUYẾT ĐỊNH!', '宀, a roof, is on top. Write the lower part: to stand firm under it, 定. 决定: to DECIDE!'), does: alone('twback') },
      { ch: '单', word: '名单', say: V('Hai dấu chấm, một khung có vạch, một nét dọc: 单, tờ giấy ghi chép. 名 tên + 单: DANH SÁCH!', 'Two dots, a ruled box, and a stroke down the middle: 单, a sheet. 名, a name + 单: a LIST!'), does: alone('twlist') },
      { ch: '办', word: '办', say: V('力 sức ở giữa, hai giọt mồ hôi hai bên: 办, LO VIỆC!', '力, strength, in the middle, and a drop of sweat on either side: 办, to TAKE CARE of something!'), does: alone('twdo') },
    ],
    after: V('同意 là gật đầu, 决定 là chọn xong, 办 là bắt tay vào lo.', '同意 is to nod, 决定 is to have chosen, and 办 is to get it done.'),
  })),
  l3s47b_read: inside(readTo({
    who: 'sandy', name: V('Biên bản cuộc họp', 'The minutes'), label: V('Đọc rồi tới đúng chỗ', 'Read and go there'), button: V('Dán ở đây', 'Stick it here'), words: ['同意', '决定', '名单', '办'], row: TABLE, next: 'l3s47b_hear1',
    say: V('Biên bản cuộc họp bị cắt thành từng dòng. Đọc mỗi dòng: nó thuộc về hình nào?', 'The minutes have been cut into strips. Read each one: which picture does it belong to?'),
    after: V('Biên bản liền lại rồi! Cả phòng bắt đầu nói cùng một lúc.', 'The minutes are whole again! And everybody begins to talk at once.'),
    notices: [
      { line: 'l3s47_agree', words: ['同意'], need: 'agree', meant: LINE_B.agree, said: V('Đúng hai cánh tay giơ lên! Dòng tiếp theo.', 'The two raised hands! Next strip.') },
      { line: 'l3s47_back', words: ['决定'], need: 'back', meant: LINE_B.back, said: V('Đúng người quay về! Dòng tiếp theo.', 'The one going back! Next strip.') },
      { line: 'l3s47_do', words: ['办'], need: 'do', meant: LINE_B.do, said: V('Đúng người nhận việc! Còn một dòng.', 'The one who takes it on! One left.') },
      { line: 'l3s47_list', words: ['名单'], need: 'list', meant: LINE_B.list, said: V('', '') },
    ],
  })),
  l3s47b_hear1: inside(hearFour({
    row: TABLE, calls: TABLE_CALLS, next: 'l3s47b_ink1', name: () => SOMEBODY, stand: () => {},
    label: V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), button: V('Hình này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Nhiều giọng quanh bàn họp. Nghe rồi tới đúng hình!', 'There are many voices round the table. Listen, and go to the right picture!'),
    after: V('Ai đồng ý, ai quay về, ai nhận việc: bạn nghe rõ cả!', 'Who agrees, who goes back, who takes it on: you heard it all!'),
  })),
  l3s47b_ink1: inside(mend({
    who: 'tripitaka', words: ['同意', '决定', '名单', '办'], trace: true, hide: true, next: 'l3s47b_teach2',
    get only() { return { 意: PARTS.意, 决: PARTS.决, 定: PARTS.定, 名: PARTS.名 }; },
    holes: [
      { hz: '我同意', at: 2, caption: V('mình đồng ý', 'I agree'), line: '同意' },
      { hz: '决定回去', at: [0, 1], caption: V('quyết định quay về', 'decide to go back'), line: '决定' },
      { hz: '请看名单', at: [2, 3], caption: V('mời xem danh sách', 'look at the list'), line: '名单' },
      { hz: '我来办', at: 2, caption: V('để mình lo', 'leave it to me'), line: '办' },
    ],
    say: i => [V('Mực chưa khô đã nhòe! “Mình ĐỒNG Ý”: chữ cuối, 意.', 'The ink has run! “I AGREE”: the last character, 意.'), V('“QUYẾT ĐỊNH quay về”: 决, rồi 定.', '“DECIDE to go back”: 决, then 定.'), V('“Mời xem DANH SÁCH”: 名, rồi 单.', '“Look at the LIST”: 名, then 单.'), V('“Để mình LO”: chữ cuối, 办.', '“LEAVE it to me”: the last character, 办.')][i],
    after: V('Biên bản rõ chữ rồi. Nhưng hai mảnh giấy kia vẫn vướng nhau!', 'The minutes are clear. But those two slips are still in each other’s way!'),
  })),
  l3s47b_teach2: inside(teach({
    who: 'tripitaka', next: 'l3s47b_signs',
    list: [
      { ch: '法', word: '办法', only: PARTS.法, say: V('氵 nước ở bên trái. Viết 去 đi: nước chảy thì có lối, 法. 办 lo việc + 法: CÁCH làm!', '氵, water, is on the left. Write 去, to go: water finds its way, 法. 办 + 法: a WAY to do it!'), does: alone('twidea') },
      { ch: '解', word: '解决', only: PARTS.解, say: V('角 cái sừng ở bên trái. Viết 刀 dao và 牛 bò: gỡ ra từng phần, 解. 解决: GIẢI QUYẾT!', '角, a horn, is on the left. Write 刀, a knife, and 牛, an ox: to take it apart, 解. 解决: to SOLVE!'), does: alone('twsolved') },
      { ch: '难', word: '难题', only: PARTS.难, say: V('又 đã có ở bên trái. Viết 隹 con chim: bắt được chim đâu có dễ, 难. 难题: BÀI TOÁN KHÓ!', '又 is on the left. Write 隹, a bird: a bird is hard to catch, 难. 难题: a HARD PROBLEM!'), does: alone('twhard') },
    ],
    after: V('Gặp 难题 thì nghĩ 办法, có 办法 thì 解决 được!', 'When there is a 难题, think of a 办法, and then you can 解决 it!'),
  })),
  l3s47b_signs: inside(impostor({
    who: 'sandy', words: ['办法', '解决', '难题', '名单', '同意'], next: 'l3s47b_hear2',
    say: V('Biển trên bảng họp bị dán lộn, một tấm sai chỗ. Tấm nào?', 'The labels on the board are mixed up, and one is wrong. Which?'),
    after: V('Bảng họp gọn gàng rồi! Nghe xem ai nghĩ ra gì.', 'The board is tidy! Now hear who has thought of something.'),
    rounds: [
      { said: V('Đúng! Rối tung thế kia là 难题. Thêm lượt nữa.', 'Right! Such a tangle is a 难题. Once more.'), stands: [
        { hz: '名单', under: thing('twlist', .9), no: V('Một tờ giấy toàn tên người: 名单 đúng rồi.', 'A sheet full of people: 名单 is right.'), words: ['名单'] },
        { hz: '办法', under: thing('twhard', .9), lies: true, truth: '难题', words: ['办法', '难题'] },
        { hz: '解决了', under: thing('twsolved', .9), no: V('Mảnh cuối khớp vào rồi: 解决了 đúng rồi.', 'The last piece fits: 解决了 is right.'), words: ['解决'] },
      ] },
      { said: V('Đúng! Bóng đèn sáng lên là có 办法. Lượt cuối.', 'Right! When the light goes on, there is a 办法. Last one.'), stands: [
        { hz: '难题', under: thing('twidea', .9), lies: true, truth: '办法', words: ['难题', '办法'] },
        { hz: '同意', under: thing('twagree', .9), no: V('Hai người cùng giơ tay: 同意 đúng rồi.', 'Two raised hands: 同意 is right.'), words: ['同意'] },
        { hz: '名单', under: thing('twlist', .9), no: V('Một tờ giấy toàn tên người: 名单 đúng rồi.', 'A sheet full of people: 名单 is right.'), words: ['名单'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '难题', under: thing('twhard', .9), no: V('Cuộn rối tung: 难题 đúng rồi.', 'A great tangle: 难题 is right.'), words: ['难题'] },
        { hz: '同意', under: thing('twsolved', .9), lies: true, truth: '解决', words: ['同意', '解决'] },
        { hz: '办法', under: thing('twidea', .9), no: V('Bóng đèn sáng trên đầu: 办法 đúng rồi.', 'A light overhead: 办法 is right.'), words: ['办法'] },
      ] },
    ],
  })),
  l3s47b_hear2: inside(hearFour({
    row: KNOT, calls: KNOT_CALLS, next: 'l3s47b_say', name: () => MANAGER, stand: () => {},
    label: V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), button: V('Hình này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Quản lý đi đi lại lại, vừa đi vừa nói. Nghe rồi tới đúng hình!', 'The manager walks up and down, thinking aloud. Listen, and go to the right picture!'),
    after: V('Bạn theo kịp mọi suy nghĩ của quản lý!', 'You followed every thought of the manager!'),
  })),
  l3s47b_say: inside(counted(() => { turnB = 0; }, errands(beside(askList), {
    who: 'wukong', words: ['请', '看', '名单', '这', '我', '办', '个', '办法'], whole: true, next: 'l3s47b_ink2',
    after: V('“Cách gì?” cả phòng hỏi. Khoan đã, phải xem ai làm việc gì trước!', '“What way?” asks the whole room. But first, let us see who does what!'), rounds: LIST_ASKS,
  }))),
  l3s47b_ink2: inside(mend({
    who: 'tripitaka', words: ['办法', '解决', '难题'], hide: true, next: 'l3s47b_jobs',
    get only() { return { 法: PARTS.法, 解: PARTS.解, 决: PARTS.决, 难: PARTS.难, 题: PARTS.题 }; },
    holes: [
      { hz: '有一个办法', at: [3, 4], caption: V('có một cách', 'there is a way'), line: '办法' },
      { hz: '问题解决了', at: [2, 3], caption: V('vấn đề đã giải quyết', 'the problem is solved'), line: '解决' },
      { hz: '是个难题', at: [2, 3], caption: V('là bài toán khó', 'a hard problem'), line: '难题' },
    ],
    say: i => [V('Viết lên bảng họp, từ trí nhớ! “Có một CÁCH”: 办, rồi 法.', 'Write on the board, from memory! “There is a WAY”: 办, then 法.'), V('“Vấn đề GIẢI QUYẾT rồi”: 解, rồi 决.', '“The problem is SOLVED”: 解, then 决.'), V('“Là BÀI TOÁN KHÓ”: 难, rồi 题.', '“A HARD PROBLEM”: 难, then 题.')][i],
    after: V('Bảng họp đủ chữ. Giờ chia tên theo từng việc!', 'The board is complete. Now sort the names by job!'),
  })),
  l3s47b_jobs: inside(filling(JOBS, DUTIES, {
    words: ['决定', '名单', '办', '同意'], next: 'l3s47b_clash', label: V('Nghe rồi tới đúng việc', 'Listen and find the job'), button: V('Việc này', 'This job'),
    say: V('Bốn việc cho ngày chụp ảnh. Nghe từng quyết định rồi mời người vào đúng việc!', 'There are four jobs for the day of the picture. Listen to each decision, and send them to the right job!'),
    after: V('Việc nào cũng có người. Nhưng cô giáo Lâm vừa ngồi ghế khách, vừa đứng sau máy ảnh!', 'Every job is taken. But Teacher Lin is in the guest’s chair, and behind the camera too!'),
    oops: V('Nhầm việc: áo của Bát Giới nhận luôn chỗ này, rồi không làm gì cả!', 'The wrong job: Pigsy’s coat takes it at once, and does nothing at all!'),
  })),
  l3s47b_clash: inside(finishing(CLASH, {
    who: 'sandy', name: () => V('Hai mảnh giấy', 'The two slips'), label: V('Hai mảnh có vướng nhau không?', 'Do the two slips clash?'), words: ['难题', '办法', '名单'], next: 'l3s47b_pig', ask: V('Chọn chữ còn thiếu!', 'Choose the missing words!'), size: .95, from: .45,
    after: V('我们得想个办法: mình phải nghĩ ra cách thôi. Tên trùng không sao, trùng cả giờ mới khó!', '我们得想个办法: we have to find a way. One name twice is no trouble. One name twice at one time is!'),
  })),
  l3s47b_pig: inside(readable(lies({
    words: ['同意', '难题', '解决'], next: 'l3s47b_end',
    say: V('Lượt hai: hình đã đổi chỗ, và Bát Giới tổng kết. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: the pictures have changed places, and Pigsy sums up. If it fits, walk to 对. If not, to 不对!'),
    after: V('Cách của Bát Giới: mời thêm hai chiếc áo nữa.', 'Pigsy’s way to do it: invite two more coats.'),
    rounds: [
      { line: lineOf('l3s47_not_hard'), honest: true, words: ['难题'], no: V('Một mảnh ba giờ, một mảnh sáu giờ: 这里没有难题 là đúng!', 'One slip says three, the other six: 这里没有难题 is true!'), scene: () => show('twapart', 1.3, .1, .72) },
      { line: lineOf('l3s47_solved'), honest: false, words: ['解决'], no: V('Hai ghế vẫn hút chặt lấy nhau: đã 解决 đâu!', 'The two chairs still cling to each other: nothing has been 解决!'), scene: () => show('twsnap', 1.4, .1, .95) },
      { line: lineOf('l3s47_agree'), honest: true, words: ['同意'], no: V('Hai cánh tay giơ cao: 我同意 là đúng!', 'Two hands are up: 我同意 is true!'), scene: () => show('twagree', 1.4, .1, .95) },
      { line: lineOf('l3s47_not_hard'), honest: false, words: ['难题'], no: V('Một cái tên, hai việc, cùng ba giờ: ở đây có 难题!', 'One name and two jobs, both at three: there is a 难题 here!'), scene: () => show('twsame', 1.3, .1, .72) },
    ],
  }))),
  l3s47b_end: inside({
    who: 'wukong', read: true, apart: true, next: 'l3s47c_intro', watch: () => ROOM, card: () => wonCard(OFFICE_B, g),
    enter: () => { show('twsnap', -2.9, -3.9, .9); boss(-.7, -2.7, { r: .3, mood: 'cheer' }); clerk(1.7, -2.6, { r: -.3, mood: 'cheer' }); place(4.9, .6); tomorrow(...OFFICE_B); sfx.win(); },
    say: V('Chỗ vướng đã được khoanh lại: một người, hai việc, một giờ. Phải tìm ra cách tách hai chiếc ghế. Nghỉ ở đây hay đi tiếp?', 'The clash is marked: one person, two jobs, one hour. There must be a way to pull the chairs apart. Rest here, or go on?'),
  }),
};

// ---- Chapter 47C: A way to finish --------------------------------------------------------------------------------------------------------
const WAYS: Row = {
  what: one(0, 'twwhat', 'Chụp cái chao đèn lên đầu mà nhảy: 你在干什么？', 'Dancing with a lampshade on: 你在干什么？', .9),
  way: one(1, 'twway', 'Bước 1, bước 2, bước 3: một 方法.', 'Step 1, step 2, step 3: a 方法.', .9),
  coat: one(2, 'twcoat', 'Đây là chiếc áo rỗng của Bát Giới. Không ai nhắc tới nó.', 'This is Pigsy’s empty coat. Nobody spoke of it.', .9),
  plan: one(3, 'twplan', 'Xách vali, trong đầu là ngôi nhà: 打算回家.', 'A suitcase in hand, and a house in mind: 打算回家.', .9),
};
const WAYS_CALLS: Call[] = [
  { need: 'plan', words: ['打算'], short: 'l3s47_plan', full: 'l3s47_plan_not', meant: V('我打算回家: mình ĐỊNH về nhà.', '我打算回家: I PLAN to go home.') },
  { need: 'way', words: ['方法'], short: 'l3s47_way', full: 'l3s47_way_not', meant: V('这个方法很好: PHƯƠNG PHÁP này rất hay.', '这个方法很好: this METHOD is very good.') },
  { need: 'what', words: ['干'], short: 'l3s47_what', full: 'l3s47_what_not', meant: V('你在干什么: bạn đang LÀM gì thế?', '你在干什么: what are you DOING?') },
];
const CLOSE: Row = {
  over: one(0, 'twover', 'Năm giờ, ai nấy vẫy tay ra về: 会议结束了.', 'Five o’clock, and everybody waves goodbye: 会议结束了.', .9),
  need: one(2, 'twneed', 'Quản lý nêu ba điều phải có: 要求.', 'The manager names three things that must be so: 要求.', .9),
  plan: one(3, 'twplan', 'Xách vali, trong đầu là ngôi nhà: 打算回家.', 'A suitcase in hand, and a house in mind: 打算回家.', .9),
  done: one(1, 'twdone', 'Dòng nào cũng có dấu tích: 完成了作业.', 'A tick on every line: 完成了作业.', .9),
};
const LINE_C = {
  over: V('Câu này là 会议结束了: cuộc họp KẾT THÚC rồi.', 'It says 会议结束了: the meeting is OVER.'), need: V('Câu này là 你有什么要求: bạn có YÊU CẦU gì?', 'It says 你有什么要求: what do you REQUIRE?'),
  plan: V('Câu này là 我打算回家: mình ĐỊNH về nhà.', 'It says 我打算回家: I PLAN to go home.'), done: V('Câu này là 我完成了作业: mình LÀM XONG bài tập rồi.', 'It says 我完成了作业: I have FINISHED my homework.'),
};
const CLOSE_CALLS: Call[] = [
  { need: 'done', words: ['完成'], short: 'l3s47_done', full: 'l3s47_done_not', meant: LINE_C.done },
  { need: 'over', words: ['结束'], short: 'l3s47_over', full: 'l3s47_over_not', meant: LINE_C.over },
  { need: 'need', words: ['要求'], short: 'l3s47_need', full: 'l3s47_need_not', meant: LINE_C.need },
];

let turnC = 0;
const askWay = (): void => { (turnC === 0 ? clerk : boss)(-3.6, .2, { r: .4, mood: turnC === 0 ? 'wave' : '' }); show((['twwhat', 'twneed', 'twbell'] as const)[turnC] ?? 'twbell', 3.6, -.3, .7); };
const actC = acts(() => turnC, ['twwhat', 'twneed', 'twover'], ['twcoat', 'twcoat', 'twmeet']);
const wayAct = (_: string[], right: boolean): void => { actC(right); if (right) turnC++; };
const WAY_ASKS: Errand[] = [
  { slots: [['小猫', '你'], ['在', '想'], ['吃什么', '干什么']], want: ['你', '在', '干什么'], about: ['你', '在', '干'], line: lineOf('l3s47_what'), does: wayAct,
    say: V('Có người chụp chao đèn lên đầu, thử làm khách và làm thợ ảnh cùng lúc. Hỏi: BẠN ĐANG LÀM GÌ THẾ?', 'Somebody with a lampshade on is trying to be guest and photographer at once. Ask: WHAT ARE YOU DOING?'), said: V('“Thử nghiệm!” Không được rồi. Hỏi quản lý xem phải thế nào mới đạt.', '“An experiment!” It does not work. Ask the manager what it takes.'),
    gag: got => told(got.join(''), `${{ 你: 'Bạn', 小猫: 'Mèo con' }[got[0]]} ${{ 在: 'đang', 想: 'muốn' }[got[1]]} ${{ 干什么: 'làm', 吃什么: 'ăn' }[got[2]]} gì?`, `What ${{ 你: got[1] === '在' ? 'are you' : 'do you', 小猫: got[1] === '在' ? 'is the kitten' : 'does the kitten' }[got[0]]} ${{ 在: { 干什么: 'doing', 吃什么: 'eating' }[got[2]], 想: { 干什么: 'want to do', 吃什么: 'want to eat' }[got[2]] }[got[1]]}?`, [
      V('Con mèo dừng tay cào tập hồ sơ, làm mặt vô tội. BẠN là 你!', 'The cat stops scratching the files, and looks innocent. YOU is 你!'), V('Người ấy kể ra một danh sách dài những điều ước. ĐANG làm là 在.', 'You get a long list of wishes. To BE DOING it is 在.'), V('Bát Giới đáp ngay: “Bánh bao!” LÀM GÌ là 干什么.', 'Pigsy answers at once. “Buns!” DOING WHAT is 干什么.')], got, ['你', '在', '干什么']) },
  { slots: [['你有', '谁有'], ['很多', '什么'], ['要求', '手机']], want: ['你有', '什么', '要求'], about: ['你', '什么', '要求'], line: lineOf('l3s47_need'), does: wayAct,
    say: V('Có hai cách đang nằm trên bàn. Muốn chọn thì phải hỏi quản lý: BẠN CÓ YÊU CẦU GÌ?', 'Two methods lie on the table. To choose, ask the manager: WHAT DO YOU REQUIRE?'), said: V('Quản lý giơ một ngón tay: “Một người, một việc.” Rồi nhìn đồng hồ.', 'The manager holds up one finger. “One person, one job.” And looks at the clock.'),
    gag: got => told(got.join(''), `${{ 你有: 'Bạn có', 谁有: 'Ai có' }[got[0]]} ${{ 什么: '', 很多: 'nhiều ' }[got[1]]}${{ 要求: 'yêu cầu', 手机: 'điện thoại' }[got[2]]}${got[1] === '什么' ? ' gì?' : got[0] === '谁有' ? '?' : '.'}`, `${{ 你有: 'You have', 谁有: 'Who has' }[got[0]]} ${{ 什么: 'what', 很多: 'many' }[got[1]]} ${{ 要求: 'requirements', 手机: 'phones' }[got[2]]}${got[0] === '谁有' || got[1] === '什么' ? '?' : '.'}`, [
      V('Mọi người nhìn nhau: ai cơ? Hỏi thẳng quản lý thì dùng 你有!', 'They all look at one another. Who? To ask the manager, say 你有!'), V('Quản lý đỏ mặt: “Nhiều đâu mà nhiều!” Muốn hỏi GÌ thì dùng 什么.', 'The manager blushes. “I don’t have that many!” To ask WHAT, use 什么.'), V('Quản lý lục túi, đưa cho bạn chiếc điện thoại. YÊU CẦU là 要求.', 'The manager feels in a pocket, and hands you a phone. A REQUIREMENT is 要求.')], got, ['你有', '什么', '要求']) },
  { slots: [['电影', '会议'], ['开始', '结束'], ['了', '吗']], want: ['会议', '结束', '了'], about: ['会议', '结束', '了'], line: lineOf('l3s47_over'), does: wayAct,
    say: V('Tập nói trước câu cuối cùng của buổi họp, để lát nữa dùng: CUỘC HỌP KẾT THÚC RỒI!', 'Practise the last words of the day, for later on: THE MEETING IS OVER!'),
    gag: got => told(got.join(''), `${{ 会议: 'Cuộc họp', 电影: 'Bộ phim' }[got[0]]} ${{ 结束: 'kết thúc', 开始: 'bắt đầu' }[got[1]]} ${{ 了: 'rồi.', 吗: 'à?' }[got[2]]}`, got[2] === '吗' ? `Does the ${{ 会议: 'meeting', 电影: 'film' }[got[0]]} ${{ 结束: 'end', 开始: 'begin' }[got[1]]}?` : `The ${{ 会议: 'meeting', 电影: 'film' }[got[0]]} ${{ 结束: 'is over', 开始: 'has begun' }[got[1]]}.`, [
      V('Cô văn thư tắt đèn, mọi người ngồi chờ phim. CUỘC HỌP là 会议!', 'The clerk turns off the lights, and they all wait for the film. The MEETING is 会议!'), V('Ai nấy ngồi xuống, họp lại từ đầu. Tiếng rên vang khắp phòng. KẾT THÚC là 结束.', 'Everybody sits down, and it starts all over again. The whole room groans. To END is 结束.'), V('Cả phòng quay sang hỏi lại bạn. Nói xong RỒI thì dùng 了.', 'The whole room asks you back. To say it is DONE, use 了.')], got, ['会议', '结束', '了']) },
];

type Fin = 'both' | 'self' | 'check' | 'bell';
const FINS: Spot<Fin>[] = [
  { k: 'bell', x: -1.4, open: 'twbell', full: 'twover', is: V('Đây là chuông tan họp. Rung chuông thì ai cũng về.', 'This is the closing bell. When it rings, everybody goes home.') }, { k: 'both', x: -4.2, open: 'twboth', full: 'twboth', is: V('Cách 1: một mình cô giáo Lâm chạy qua chạy lại.', 'Method 1: Teacher Lin runs to and fro, all alone.') },
  { k: 'self', x: 1.4, open: 'twself', full: 'twself', is: V('Cách 2: cô giáo Lâm ngồi yên, quản lý bấm máy hẹn giờ.', 'Method 2: Teacher Lin sits still, and the manager sets the timer.') }, { k: 'check', x: 4.2, open: 'twlist', full: 'twcheck', is: V('Đây là tờ danh sách, 名单.', 'This is the list, 名单.') },
];
const FINALS: Told<Fin>[] = [
  { need: 'self', key: 'l3s47_fin_way', words: ['要求', '干'], meant: V('Quản lý nói 一个人干一件事: mỗi người LÀM một việc.', 'The manager said 一个人干一件事: one person DOES one job.'), said: V('Hẹn giờ có người bấm, cô giáo Lâm được ngồi yên. Còn danh sách thì sao?', 'Somebody sets the timer, and Teacher Lin can sit still. And the list?') },
  { need: 'check', key: 'l3s47_fin_check', words: ['打算'], meant: V('Người ấy nói 同事打算看名单: đồng nghiệp ĐỊNH xem danh sách.', 'They said 同事打算看名单: a colleague PLANS to look at the list.'), said: V('Đủ cả hai việc, hai người! Giờ thì được phép…', 'Two jobs, two people! And now we may…') },
  { need: 'bell', key: 'l3s47_fin_bell', words: ['完成', '结束'], meant: V('Quản lý nói 会议结束了: cuộc họp KẾT THÚC rồi.', 'The manager said 会议结束了: the meeting is OVER.'), said: V('', '') },
];

const THREE: Record<string, Step> = {
  l3s47c_intro: inside(halves(tell({
    who: 'villager', name: () => CLERK, line: () => 'l3s47_must', next: 'l3s47c_teach1', watch: ROOM,
    enter: () => { fresh(); show('twsnap', -3, -3.9, .9); clerk(-.8, -2.6, { r: .3, mood: 'wave' }); boss(1.7, -2.5, { r: -.3 }); place(4.9, .7); },
    text: () => V('Hai chiếc ghế vẫn dính chặt. Trên bàn có hai cách. Cách thứ nhất: cô giáo Lâm chạy thật nhanh. Cách thứ hai: máy ảnh tự hẹn giờ. “Trước khi chọn,” cô văn thư nói, “phải nghe xem yêu cầu là gì đã.”', 'The two chairs still cling together. There are two methods on the table. The first: Teacher Lin runs very fast. The second: the camera has a timer. “Before we choose,” says the clerk, “let us hear what is required.”'),
  }))),
  l3s47c_teach1: inside(teach({
    who: 'tripitaka', next: 'l3s47c_signs',
    list: [
      { ch: '方', word: '方法', say: V('Một dấu chấm, một nét ngang, rồi rẽ hướng: 方, phương hướng. 方 + 法: PHƯƠNG PHÁP!', 'A dot, a bar, and then it turns: 方, a direction. 方 + 法: a METHOD!'), does: alone('twway') },
      { ch: '干', word: '干', say: V('Hai nét ngang, một nét dọc xuyên qua. Đọc là gàn: bắt tay vào LÀM!', 'Two bars, and a stroke right through them. It is said gàn: to get down to it, to DO!'), does: alone('twwhat') },
      { ch: '算', word: '打算', only: PARTS.算, say: V('⺮ que tre ở trên. Viết phần dưới: lấy que tre ra đếm, 算. 打算: DỰ ĐỊNH!', '⺮, bamboo sticks, are on top. Write the lower part: to count with them, 算. 打算: to PLAN!'), does: alone('twplan') },
    ],
    after: V('方法 là từng bước cho ai cũng theo được. 办法 là cái cách mình nghĩ ra để thoát chỗ khó.', '方法 is steps that anybody can follow. 办法 is the way out that you think of yourself.'),
  })),
  l3s47c_signs: inside(impostor({
    who: 'sandy', words: ['方法', '干', '打算', '要求', '完成'], next: 'l3s47c_hear1',
    say: V('Mấy tấm hình cách làm bị ghi nhầm một chữ. Tấm nào?', 'One of the pictures of the plan has the wrong words. Which?'),
    after: V('Chữ đúng hình rồi! Nghe xem mọi người bàn gì.', 'The words are right! Now hear what they are talking about.'),
    rounds: [
      { said: V('Đúng! Từng bước 1, 2, 3 là 方法. Thêm lượt nữa.', 'Right! Steps 1, 2, 3 are a 方法. Once more.'), stands: [
        { hz: '打算回家', under: thing('twplan', .9), no: V('Trong đầu là ngôi nhà: 打算回家 đúng rồi.', 'With a house in mind: 打算回家 is right.'), words: ['打算'] },
        { hz: '开会', under: thing('twway', .9), lies: true, truth: '方法', words: ['方法'] },
        { hz: '干什么？', under: thing('twwhat', .9), no: V('Chụp chao đèn lên đầu: hỏi 干什么 là đúng rồi.', 'With a lampshade on: 干什么 is the right thing to ask.'), words: ['干'] },
      ] },
      { said: V('Đúng! Trong đầu nghĩ tới nhà là 打算. Lượt cuối.', 'Right! With home in mind: 打算. Last one.'), stands: [
        { hz: '方法', under: thing('twway', .9), no: V('Bước 1, 2, 3: 方法 đúng rồi.', 'Steps 1, 2, 3: 方法 is right.'), words: ['方法'] },
        { hz: '干什么？', under: thing('twwhat', .9), no: V('Chụp chao đèn lên đầu: hỏi 干什么 là đúng rồi.', 'With a lampshade on: 干什么 is the right thing to ask.'), words: ['干'] },
        { hz: '开会', under: thing('twplan', .9), lies: true, truth: '打算回家', words: ['打算'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '方法', under: thing('twwhat', .9), lies: true, truth: '干什么？', words: ['方法', '干'] },
        { hz: '打算', under: thing('twplan', .9), no: V('Trong đầu là ngôi nhà: 打算 đúng rồi.', 'With a house in mind: 打算 is right.'), words: ['打算'] },
        { hz: '名单', under: thing('twlist', .9), no: V('Một tờ giấy toàn tên người: 名单 đúng rồi.', 'A sheet full of people: 名单 is right.'), words: [] },
      ] },
    ],
  })),
  l3s47c_hear1: inside(hearFour({
    row: WAYS, calls: WAYS_CALLS, next: 'l3s47c_ink1', name: () => CLERK, stand: () => {},
    label: V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), button: V('Hình này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Cô văn thư đọc lại từng ý kiến. Nghe rồi tới đúng hình!', 'The clerk reads out what everybody said. Listen, and go to the right picture!'),
    after: V('Bạn nghe được cả câu hỏi lẫn dự định!', 'You can hear a question, and a plan!'),
  })),
  l3s47c_ink1: inside(mend({
    who: 'tripitaka', words: ['方法', '干', '打算'], trace: true, hide: true, next: 'l3s47c_teach2',
    get only() { return { 法: PARTS.法, 打: PARTS.打, 算: PARTS.算 }; },
    holes: [
      { hz: '这个方法', at: [2, 3], caption: V('phương pháp này', 'this method'), line: '方法' },
      { hz: '你在干什么', at: 2, caption: V('bạn đang làm gì', 'what are you doing'), line: '干' },
      { hz: '打算回家', at: [0, 1], caption: V('định về nhà', 'plan to go home'), line: '打算' },
    ],
    say: i => [V('Con mèo giẫm lên bản kế hoạch! “PHƯƠNG PHÁP này”: 方, rồi 法.', 'The cat has walked over the plan! “This METHOD”: 方, then 法.'), V('“Bạn đang LÀM gì”: chữ giữa, 干.', '“What are you DOING”: the middle character, 干.'), V('“ĐỊNH về nhà”: 打, rồi 算.', '“PLAN to go home”: 打, then 算.')][i],
    after: V('Bản kế hoạch đọc được rồi. Còn phải làm cho xong nữa chứ!', 'The plan can be read again. Now it only has to be finished!'),
  })),
  l3s47c_teach2: inside(teach({
    who: 'sandy', next: 'l3s47c_read',
    list: [
      { ch: '求', word: '要求', say: V('Một nét ngang, một nét móc, và những giọt nước bắn quanh: 求, xin. 要 muốn + 求: YÊU CẦU!', 'A bar, a hook, and drops flying round it: 求, to ask for. 要, to want + 求: to REQUIRE!'), does: alone('twneed') },
      { ch: '完', word: '完成', only: PARTS.完, say: V('宀 mái nhà ở trên. Viết 元: lợp mái là nhà xong, 完. 完成: HOÀN THÀNH!', '宀, a roof, is on top. Write 元: once the roof is on, the house is done, 完. 完成: to COMPLETE!'), does: alone('twdone') },
      { ch: '束', word: '结束', say: V('Một bó củi, có dây buộc ngang giữa: 束. 结 thắt nút + 束: thắt lại là xong, KẾT THÚC!', 'A bundle of sticks, tied round the middle: 束. 结, to tie + 束: the last knot, to END!'), does: alone('twover') },
    ],
    after: V('完成 là việc làm xong trọn vẹn. 结束 là hết giờ, dừng lại.', '完成: the work is all done. 结束: the time is up, and it stops.'),
  })),
  l3s47c_read: inside(readTo({
    who: 'sandy', name: V('Bản kế hoạch', 'The plan'), label: V('Đọc rồi tới đúng hình', 'Read and go there'), button: V('Dán ở đây', 'Stick it here'), words: ['要求', '完成', '结束', '打算'], row: CLOSE, next: 'l3s47c_hear2',
    say: V('Bốn dòng cuối của bản kế hoạch bong ra. Đọc từng dòng rồi dán vào đúng hình!', 'The last four lines of the plan have come loose. Read each one, and stick it to the right picture!'),
    after: V('Bản kế hoạch đủ dòng rồi! Quản lý đọc to cho cả phòng nghe.', 'The plan is complete! The manager reads it to the whole room.'),
    notices: [
      { line: 'l3s47_need', words: ['要求'], need: 'need', meant: LINE_C.need, said: V('Đúng người nêu ba điều! Dòng tiếp theo.', 'The three demands! Next line.') },
      { line: 'l3s47_done', words: ['完成'], need: 'done', meant: LINE_C.done, said: V('Đúng tờ bài đầy dấu tích! Dòng tiếp theo.', 'The page full of ticks! Next line.') },
      { line: 'l3s47_plan', words: ['打算'], need: 'plan', meant: LINE_C.plan, said: V('Đúng người định về nhà! Còn một dòng.', 'The one going home! One left.') },
      { line: 'l3s47_over', words: ['结束'], need: 'over', meant: LINE_C.over, said: V('', '') },
    ],
  })),
  l3s47c_hear2: inside(hearFour({
    row: CLOSE, calls: CLOSE_CALLS, next: 'l3s47c_say', name: () => MANAGER, stand: () => {},
    label: V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), button: V('Hình này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Giấy cất đi rồi, chỉ còn giọng quản lý. Nghe rồi tới đúng hình!', 'The paper has been put away, and there is only the manager’s voice. Listen, and go to the right picture!'),
    after: V('Làm xong và hết giờ, bạn phân biệt được rồi!', 'All done, or out of time: you can tell them apart!'),
  })),
  l3s47c_say: inside(counted(() => { turnC = 0; }, errands(beside(askWay), {
    who: 'wukong', words: ['你', '在', '干', '什么', '要求', '会议', '结束', '了'], whole: true, next: 'l3s47c_ink2',
    after: V('Bát Giới đã đứng ngay cạnh chuông. “Chưa được!” cô văn thư giữ lại. “Phải đủ hai việc đã!”', 'Pigsy is standing by the bell already. “Not yet!” says the clerk. “Both jobs first!”'), rounds: WAY_ASKS,
  }))),
  l3s47c_ink2: inside(mend({
    who: 'tripitaka', words: ['要求', '完成', '结束'], hide: true, next: 'l3s47c_finish',
    get only() { return { 要: PARTS.要, 完: PARTS.完, 结: PARTS.结 }; },
    holes: [
      { hz: '有什么要求', at: [3, 4], caption: V('có yêu cầu gì', 'what do you require'), line: '要求' },
      { hz: '完成作业', at: [0, 1], caption: V('làm xong bài tập', 'finish the homework'), line: '完成' },
      { hz: '会议结束', at: [2, 3], caption: V('cuộc họp kết thúc', 'the meeting ends'), line: '结束' },
    ],
    say: i => [V('Viết tờ phân công, từ trí nhớ! “Có YÊU CẦU gì”: 要, rồi 求.', 'Write the work plan, from memory! “What do you REQUIRE”: 要, then 求.'), V('“LÀM XONG bài tập”: 完, rồi 成.', '“FINISH the homework”: 完, then 成.'), V('“Cuộc họp KẾT THÚC”: 结, rồi 束.', '“The meeting ENDS”: 结, then 束.')][i],
    after: V('Tờ phân công xong rồi. Giờ chọn cách, chia việc, rồi mới rung chuông!', 'The work plan is ready. Now choose a method, share the jobs, and only then ring the bell!'),
  })),
  l3s47c_finish: inside(filling(FINS, FINALS, {
    words: ['要求', '干', '打算', '完成', '结束'], next: 'l3s47c_pig', label: V('Nghe rồi chọn đúng', 'Listen and choose'), button: V('Chọn chỗ này', 'Choose this one'),
    say: V('Hai cách, một danh sách, một cái chuông. Nghe yêu cầu của quản lý rồi chọn cho đúng thứ tự!', 'Two methods, a list and a bell. Listen to what the manager requires, and choose in the right order!'),
    after: V('Người bấm giờ, người giữ danh sách, và cô giáo Lâm thì được ngồi. Hai chiếc ghế tách nhau ra!', 'One sets the timer, one has the list, and Teacher Lin may sit down. The two chairs come apart!'),
    oops: V('Chưa đúng: áo của Bát Giới giơ tay áo xin ra về sớm!', 'Not that: Pigsy’s coat lifts a sleeve, and asks to go home early!'),
  })),
  l3s47c_pig: inside(readable(lies({
    words: ['完成', '结束', '方法', '要求'], next: 'l3s47c_film',
    say: V('Lượt hai: hình đã đổi chỗ, và Bát Giới báo cáo. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: the pictures have changed places, and Pigsy reports. If it fits, walk to 对. If not, to 不对!'),
    after: V('Báo cáo của Bát Giới có đúng một dòng: “Hộp cơm đã được canh xong.”', 'Pigsy’s report has just one line. “The lunch has been guarded.” There is none left.'),
    rounds: [
      { line: lineOf('l3s47_over'), honest: false, words: ['结束'], no: V('Mọi người còn ngồi quanh bàn nói chuyện: 会议 chưa 结束 đâu!', 'They are still talking round the table: the 会议 is not 结束!'), scene: () => show('twmeet', 1.4, .1, .95) },
      { line: lineOf('l3s47_done'), honest: true, words: ['完成'], no: V('Dòng nào cũng có dấu tích: 我完成了作业 là đúng!', 'A tick on every line: 我完成了作业 is true!'), scene: () => show('twdone', 1.4, .1, .95) },
      { line: lineOf('l3s47_way'), honest: false, words: ['方法'], no: V('Một người chạy hai việc tới toát mồ hôi: 方法 này không ổn!', 'One person sweating over two jobs: this 方法 is no good!'), scene: () => show('twboth', 1.4, .1, .95) },
      { line: lineOf('l3s47_need'), honest: true, words: ['要求'], no: V('Quản lý đang nêu ba điều phải có: hỏi 要求 là đúng!', 'The manager is naming three things: asking about 要求 is right!'), scene: () => show('twneed', 1.4, .1, .95) },
    ],
  }))),
  l3s47c_film: inside(halves(tell({
    who: 'villager', name: () => MANAGER, line: () => 'l3s47_solved', next: 'l3s47c_end', watch: ROOM,
    enter: () => { hour(.6); show('twinvite', 0, -4, 1); boss(-2.7, -2.9, { r: .5, mood: 'wave' }); clerk(2.7, -2.9, { r: -.5, mood: 'wave' }); place(4.9, .7); sfx.good(); },
    text: () => V('Máy in chạy, và in ra không phải tờ phân công, mà là một tấm thiệp mời. Tên cô giáo Lâm giờ chỉ còn một chỗ: ghế khách. Một bạn sinh viên đang ghé thăm thị trấn giơ tay: “Để mình mang tới bữa tiệc năm mới cho cô!”', 'The printer hums, and what comes out is an invitation, not an assignment. Teacher Lin’s name now stands in one place only: the guest’s chair. A visiting student puts up a hand. “I will take it to her, at the New Year party!”'),
  }))),
  l3s47c_end: inside({
    who: 'wukong', read: true, apart: true, next: 'l3s48a_intro', watch: () => ROOM, card: () => wonCard(OFFICE_C, g),
    buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('l3s47a_intro') }],
    enter: () => { show('twinvite', -2.9, -3.9, .92); clerk(-.4, -2.7, { r: -.2, mood: 'wave' }); boss(1.8, -2.6, { r: -.4 }); place(4.9, .6); tomorrow(...OFFICE_C); sfx.win(); later(.6, () => say(lineOf('l3s47_over'))); },
    say: V('Cuộc họp kết thúc, thiệp mời đã lên đường! Nhưng còn chữ ký thay cho thợ ảnh thì sao? Có lẽ ở bữa tiệc sẽ có người nhận ra nét chữ. Mai mình đi tiếp nhé!', 'The meeting is over, and the invitation is on its way! But who signed for the photographer? Perhaps somebody at the party will know the handwriting. To be continued!'),
  }),
};

for (const [steps, from] of [[ONE, 'l3s47a_intro'], [TWO, 'l3s47b_intro'], [THREE, 'l3s47c_intro']] as const) onMeadow(steps, from, V('Tên trên danh sách', 'The name on the list'));
