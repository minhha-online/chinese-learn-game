// Lanterns on the night shift (design/stage-102-plan.md): Stage 102, the forty-ninth of Land 4 (HSK 4).
// Chapter 102A reads the agreed hour, the entrance that is open for now and the right boat, chapter 102B keeps the letter through a pause and leaves a lamp behind on the bank,
// and chapter 102C tells one exact hour from one whole street, and hears a voice from the other bank that nobody has asked.
import { muted, say, sfx } from '../audio';
import { lineOf } from '../content/content';
import { PARTS, wonCard } from '../play/cards';
import { mend } from '../play/mend';
import { order as errands, type Errand } from '../play/order';
import { V, g, nextRound, paint, q, solved, to, type Step, type Target } from '../play/play';
import { DOCK, dock } from '../world/nightdock';
import { clearCloth, scenery, spread, type Guest, type Thing } from '../world/picnic';
import { burst, clearProps } from '../world/scene';
import { craft, fresh, impostor, lies, poof, show, teach } from './feast';
import { counted, one, readTo, told } from './journey';
import { finishing, type Scene } from './land3stage39';
import { filling, type Spot, type Told } from './land3stage47';
import { at, beside, readable } from './lost';
import { hour, later, onMeadow, place, put, tell, tomorrow } from './picnic';
import { halves } from './school';
import { ROOM, shine, thing } from './shop';
import { FOUR, hearFour, type Call, type Row } from './stop';

/** The new words of the three chapters (20 HSK 4 entries). */
export const NIGHT_A = ['夜', '夜晚', '星星', '约', '进入', '入', '暂时'];
export const NIGHT_B = ['暂停', '继续', '不断', '仍', '仍然', '留', '留下'];
export const NIGHT_C = ['流行', '热闹', '整', '整个', '愉快', '再次'];

type Both = ReturnType<typeof V>;
const MAN = V('Bác lái đò', 'The ferryman'), XIAO = V('Tiểu Mãn', 'Xiaoman'), VOICE = V('Tiếng bên kia sông', 'From across the river');
/** One of this dock's own props (src/world/nightdock.ts). world/picnic.ts finds it by the stage number in its name. */
const own = (name: string): Thing => `s102_${name}` as Thing;

/** On the dock, by night. how: whether the lamp hangs on the bank already, and whether the other bank has light. Each step says so itself, so a player who comes back finds the river as it was. */
const night = (s: Step, how: Partial<typeof dock> = {}): Step => { const { enter } = s; return at(DOCK as typeof scenery.now)(Object.assign(s, { enter: () => { hour(-.75); Object.assign(dock, { left: false, far: false }, how); enter?.(); } })); };
const LEFT = { left: true }, LIT = { left: true, far: true };
/** Somebody else than the one who stands there is heard. */
const heard = (who: Both, s: Step): Step => Object.assign(s, { name: () => who });
type Put = (x: number, z: number, more?: Partial<Guest>) => void;
const man: Put = (x, z, more = {}) => put('villager', x, z, more), xiao: Put = (x, z, more = {}) => put('likeness', x, z, more), pig: Put = (x, z, more = {}) => put('pigsy', x, z, more);
/** Shows one thing alone while a character is taught. */
const alone = (what: string, size = 1.05) => (): void => { clearCloth(); show(own(what), 0, -2, size); shine(); };
/** What a chapter's orders do: somebody is glad when it is right, and Pigsy sits down beside a paper moon in the ticket booth when it is not. */
const acts = (glad: Put, turn: () => number, good: readonly string[]) => (right: boolean): void => {
  clearCloth(); if (right) glad(-1.6, .3, { r: .4, mood: 'cheer' }); else pig(-1.5, .3, { r: .3, mood: 'sad' });
  show(own(right ? good[turn()] : 'moonbooth'), 1.2, 0, .9); poof(right);
};
/** A jar with a question mark stands among the things to listen for: nobody speaks of it. */
const spare = (i: number): Row[string] => one(i, 'bmspare', 'Cái lọ có dấu hỏi. Không ai nhắc tới nó.', 'A jar with a question mark. Nobody spoke of it.', .9);
const FIND = V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), THIS = V('Hình này', 'This one'), MORE = V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.');
const GO = V('Đọc rồi tới đúng hình', 'Read and go there'), HERE = V('Đặt ở đây', 'Put it here');
const GOLD = [0xffc23a, 0xfff1cf, 0xff8a2a], GREY = [0x8f8aa8, 0xffffff];

/** One question about three things that stand there. want: which one is true. no: why each of the others is not. sign: what hangs over them. */
interface Look { line: string; say: Both; things: readonly (readonly [string, string])[]; want: string; no: Record<string, Both>; said?: Both; sign?: string; /** What is heard when it is found. */ found: string; /** What is shown then, when not the thing itself. */ then?: string }
const LOOK_X = [-3.2, 0, 3.2], THREE_UP: typeof FOUR = { ...FOUR, y: 2, d: 10, tall: { y: 1.4, d: 15.4 } };
/** The player looks at three things and goes to the true one. It asks for no word, so it counts for none. A wrong choice becomes a paper moon in the ticket booth. */
const looking = (list: readonly Look[], o: Pick<Step, 'name' | 'label' | 'next' | 'after'> & { button: Both }): Step => {
  let r = 0, still = false;
  const stand = (what: string, i: number): void => { spread.set(own(what), { x: LOOK_X[i], z: -.7, y: .3, size: 1.12 }); };
  const lay = (): void => { clearCloth(); clearProps(); list[r].things.forEach(([, what], i) => stand(what, i)); };
  const back = (): void => { still = false; lay(); place(0, 4.1); q.look = 0; paint(); };
  const target = ([id, what]: readonly [string, string], i: number): Target => {
    const v = list[r], here = { x: LOOK_X[i], z: 1.1, reach: 1.3, y: 3.9, id, button: o.button };
    if (id !== v.want) return { ...here, no: v.no[id], act: () => { still = true; spread.delete(own(what)); stand('moonbooth', i); burst(LOOK_X[i], 1.6, -.4, 26, GREY); later(2.6, back); } };
    return { ...here, act: () => {
      clearCloth(); clearProps(); show(own(v.then ?? what), 0, -1.9, 1.1); man(-3.4, -1.3, { r: .4, mood: 'cheer' }); xiao(3.4, -1.3, { r: -.4, mood: 'cheer' }); burst(0, 2, -1.2, 34, GOLD);
      if (r === list.length - 1) { solved(lineOf(v.found)); return; }
      still = true; nextRound(v.said!); say(lineOf(v.found)); q.t = -3.2; later(3.2, () => { r++; back(); });
    } };
  };
  return { who: 'villager', name: o.name, label: o.label, next: o.next, after: o.after, apart: true, hear: true, watch: () => THREE_UP, get line() { return lineOf(list[r].line); },
    say: () => { const t = list[r].say, zh = lineOf(list[r].line); return muted ? V(`${t.vi} Đọc nhé: ${zh}`, `${t.en} Read it: ${zh}`) : t; }, enter: () => { r = 0; back(); }, go: () => still ? [] : list[r].things.map(target) };
};

// ---- Chapter 102A: Meet at the stars --------------------------------------------------------------------------------------------------------
const FOUR_A: Row = {
  stars: one(0, own('stars'), 'Bầu trời đêm đầy sao, một người ngước lên: 天上的星星很亮.', 'A night sky full of stars, and somebody looks up: 天上的星星很亮.', .9),
  agreed: one(1, own('agreed'), 'Hai người bạn, tờ lịch 明天 và màn chiếu phim: 约好明天去看电影.', 'Two friends, the page for 明天 and a cinema screen: 约好明天去看电影.', .9),
  night: one(2, own('night'), 'Từ trăng lặn tới mặt trời mọc, vẫn ngồi bên đống giấy: 一夜没睡.', 'From the moon to the sunrise, still beside the papers: 一夜没睡.', .9),
  evening: one(3, own('evening'), 'Nhà cao sáng đèn, phố đông người: 城市的夜晚特别热闹.', 'Tall houses full of light, and people in the street: 城市的夜晚特别热闹.', .9),
};
const LINE_A = {
  night: V('他几乎一夜没睡: cả ĐÊM không ngủ.', '他几乎一夜没睡: no sleep all NIGHT.'),
  evening: V('夏天的夜晚特别热闹: BAN ĐÊM mùa hè.', '夏天的夜晚特别热闹: a summer NIGHT.'),
  stars: V('天上的星星很亮: những NGÔI SAO rất sáng.', '天上的星星很亮: the STARS are bright.'),
  agreed: V('我和朋友约好明天下午: đã HẸN nhau.', '我和朋友约好明天下午: they AGREED on it.'),
  enter: V('请排队进入会议室: xếp hàng ĐI VÀO.', '请排队进入会议室: line up to ENTER.'),
  ticket: V('没有门票不能进入: không vé thì không VÀO.', '没有门票不能进入: no ticket, no way IN.'),
  fornow: V('我们暂时不讨论: TẠM THỜI chưa bàn.', '我们暂时不讨论: not FOR NOW.'),
};
const CALLS_A: Call[] = [
  { need: 'evening', words: ['夜晚'], short: 'rv_s102_evening', full: 'rv_s102_evening_not', meant: LINE_A.evening },
  { need: 'stars', words: ['星星'], short: 'rv_s102_stars', full: 'rv_s102_stars_not', meant: LINE_A.stars },
  { need: 'night', words: ['夜'], short: 'rv_s102_night', full: 'rv_s102_night_not', meant: LINE_A.night },
  { need: 'agreed', words: ['约'], short: 'rv_s102_agreed', full: 'rv_s102_agreed_not', meant: LINE_A.agreed },
];
const SPOTS_A: Row = {
  fornow: one(0, own('fornow'), 'Dấu hỏi có dấu tạm dừng, cả bàn họp chuyện khác: 暂时不讨论.', 'A question set aside, while the table goes on: 暂时不讨论.', .9),
  ticket: one(1, own('ticket'), 'Tấm vé bị gạch, người đứng ngoài hàng rào công viên: 没有门票不能进入.', 'A ticket crossed out, and somebody outside the park fence: 没有门票不能进入.', .9),
  spare: spare(2),
  enter: one(3, own('enter'), 'Ba người nối đuôi tới cửa 会议室: 排队进入.', 'Three people in a line at the door of the 会议室: 排队进入.', .9),
};
const SPOT_CALLS_A: Call[] = [
  { need: 'ticket', words: ['入'], short: 'rv_s102_ticket', full: 'rv_s102_ticket_not', meant: LINE_A.ticket },
  { need: 'enter', words: ['进入'], short: 'rv_s102_enter', full: 'rv_s102_enter_not', meant: LINE_A.enter },
  { need: 'fornow', words: ['暂时'], short: 'rv_s102_fornow', full: 'rv_s102_fornow_not', meant: LINE_A.fornow },
];

let turnA = 0;
const GOOD_A = ['nighteight', 'smalldoor', 'bigshut'] as const;
const askA = (): void => { man(-3.6, .2, { r: .4, mood: turnA === 0 ? 'wave' : '' }); show(own(GOOD_A[turnA] ?? 'bigshut'), 3.6, -.3, .7); };
const doA = acts(man, () => turnA, GOOD_A);
const actA = (_: string[], right: boolean): void => { doA(right); if (right) turnA++; };
const ASKS_A: Errand[] = [
  { slots: [['我们忘了', '我们约好'], ['八点', '八年'], ['洗澡', '见面']], want: ['我们约好', '八点', '见面'], about: ['约', '点', '见面'], line: lineOf('rv_s102_ask_meet'), does: actA,
    say: V('Nhắc bác lái đò giờ hẹn: CHÚNG TA HẸN GẶP NHAU LÚC TÁM GIỜ.', 'Remind the ferryman: WE HAVE AGREED TO MEET AT EIGHT.'), said: V('Đúng! Bác vặn lại đồng hồ. Giờ báo cho khách lối vào.', 'Right! The ferryman winds the clock. Now show the passengers the way in.'),
    gag: got => told(got.join(''), `Chúng ta ${{ 我们约好: 'hẹn', 我们忘了: 'quên' }[got[0]]} ${{ 见面: 'gặp nhau', 洗澡: 'tắm' }[got[2]]} ${{ 八点: 'lúc tám giờ', 八年: 'tám năm' }[got[1]]}.`, `We ${{ 我们约好: 'agreed', 我们忘了: 'forgot' }[got[0]]} to ${{ 见面: 'meet', 洗澡: 'take a bath' }[got[2]]} ${{ 八点: 'at eight', 八年: 'for eight years' }[got[1]]}.`, [
      V('Quên thật rồi, cả bến đứng ngơ ngác. HẸN là 约.', 'All forgotten, and the whole dock looks lost. To AGREE is 约.'), V('Tám năm sau thuyền mới tới, buồm đầy rêu. GIỜ là 点.', 'Eight years later the ferry comes, covered in moss. O’CLOCK is 点.'), V('Bát Giới đã xách sẵn xô và cục xà phòng. GẶP là 见面.', 'Pigsy turns up with a bucket and a bar of soap. To MEET is 见面.')], got, ['我们约好', '八点', '见面']) },
  { slots: [['请大家', '请大象'], ['从窗户', '从北门'], ['进入', '跳舞']], want: ['请大家', '从北门', '进入'], about: ['大家', '从', '进入'], line: lineOf('rv_s102_ask_enter'), does: actA,
    say: V('Khách đang đi vòng vòng. Nói: MỜI MỌI NGƯỜI ĐI VÀO TỪ CỬA BẮC.', 'The passengers go round in circles. Say: EVERYONE, PLEASE ENTER BY THE NORTH GATE.'), said: V('Đúng! Mọi người vào hàng. Còn cửa nam thì sao?', 'Right! They all get in line. And what about the south gate?'),
    gag: got => told(got.join(''), `Mời ${{ 请大家: 'mọi người', 请大象: 'con voi' }[got[0]]} ${{ 进入: 'đi vào', 跳舞: 'nhảy múa' }[got[2]]} từ ${{ 从北门: 'cửa bắc', 从窗户: 'cửa sổ' }[got[1]]}.`, `Will ${{ 请大家: 'everyone', 请大象: 'the elephant' }[got[0]]} please ${{ 进入: 'enter', 跳舞: 'dance' }[got[2]]} from the ${{ 从北门: 'north gate', 从窗户: 'window' }[got[1]]}.`, [
      V('Con voi lịch sự cúi chào, rồi kẹt cứng ở cửa. MỌI NGƯỜI là 大家.', 'The elephant bows politely, and is stuck in the gate. EVERYONE is 大家.'), V('Một hàng chân thò ra ngoài cửa sổ, vẫy vẫy. CỬA BẮC là 北门.', 'A row of legs sticks out of the window, kicking. The NORTH GATE is 北门.'), V('Cả bến lắc lư, tấm ván kêu cót két. ĐI VÀO là 进入.', 'The whole dock sways, and the planks creak. To ENTER is 进入.')], got, ['请大家', '从北门', '进入']) },
  { slots: [['南门', '嘴巴'], ['暂时', '永远'], ['不胖', '不开']], want: ['南门', '暂时', '不开'], about: ['门', '暂时', '开'], line: lineOf('rv_s102_ask_fornow'), does: actA,
    say: V('Cửa nam đang sửa, mai lại mở. Viết bảng: CỬA NAM TẠM THỜI KHÔNG MỞ.', 'The south gate is being repaired until tomorrow. Write: THE SOUTH GATE IS CLOSED FOR NOW.'),
    gag: got => told(got.join(''), `${{ 南门: 'Cửa nam', 嘴巴: 'Cái miệng' }[got[0]]} ${{ 暂时: 'tạm thời', 永远: 'mãi mãi' }[got[1]]} không ${{ 不开: 'mở', 不胖: 'béo' }[got[2]]}.`, `The ${{ 南门: 'south gate', 嘴巴: 'mouth' }[got[0]]} is ${{ 不开: 'not open', 不胖: 'not fat' }[got[2]]} ${{ 暂时: 'for now', 永远: 'for ever' }[got[1]]}.`, [
      V('Bát Giới mím chặt môi. Được đúng ba giây. CỬA NAM là 南门.', 'Pigsy presses both lips together. It lasts three seconds. The SOUTH GATE is 南门.'), V('Mãi mãi ư? Bác thợ sửa cửa bỏ búa, đi về. TẠM THỜI là 暂时.', 'For ever? The carpenter drops the hammer and goes home. FOR NOW is 暂时.'), V('Bát Giới gật gù: “Giống tôi đấy!” Không ai cười. MỞ là 开.', 'Pigsy nods: “Just like me!” Nobody laughs. To be OPEN is 开.')], got, ['南门', '暂时', '不开']) },
];

/** Lines of the ferryman's log, with one word gone. */
const GAPS_A: Scene[] = [
  { strip: own('night'), start: '昨晚太忙，他几乎一□没睡。', want: '夜', signs: ['入', '夜', '约'], line: 'rv_s102_night', words: ['夜'], about: V('Trăng lặn, mặt trời lên, mắt vẫn mở.', 'The moon goes down, the sun comes up, and two eyes are still open.'), said: V('Đúng: một ĐÊM trắng! Dòng tiếp theo.', 'Right: a whole NIGHT awake! Next line.'),
    oops: { 入: [own('ticket'), V('入 là vào, một việc người ta làm. Sau 一 phải là một quãng thời gian!', '入 is to go in, a thing one does. Behind 一 goes a stretch of time!')], 约: [own('agreed'), V('约 là hẹn. Người này có hẹn ai đâu, chỉ có đống giấy!', '约 is to agree on a meeting. Here is only a pile of papers!')] } },
  { strip: own('agreed'), start: '我和朋友□好明天下午一起去看电影。', want: '约', signs: ['约', '星星', '入'], line: 'rv_s102_agreed', words: ['约'], about: V('Hai người, một tờ lịch, một bộ phim.', 'Two people, one page of the calendar, one film.'), said: V('Đúng: đã HẸN nhau! Dòng tiếp theo.', 'Right: they have AGREED! Next line.'),
    oops: { 星星: [own('stars'), V('星星 là ngôi sao trên trời. Trước 好 phải là một việc hai người làm!', '星星 is a star in the sky. In front of 好 goes a thing the two of them did!')], 入: [own('ticket'), V('入 là vào. Họ còn chưa tới rạp, mới bàn giờ thôi!', '入 is to go in. They are not at the cinema yet, they only fix the time!')] } },
  { strip: own('fornow'), start: '这个问题我们□不讨论。', want: '暂时', signs: ['进入', '夜', '暂时'], line: 'rv_s102_fornow', words: ['暂时'], about: V('Dấu hỏi được cất đi, chứ chưa vứt.', 'The question is put away, but not thrown out.'), said: V('Đúng: TẠM THỜI chưa bàn! Dòng cuối.', 'Right: not FOR NOW! Last line.'),
    oops: { 进入: [own('enter'), V('进入 là đi vào một nơi. Trong câu này đâu có cánh cửa nào!', '进入 is to enter a place. There is no door in this line!')], 夜: [own('night'), V('夜 là đêm. Câu này nói bây giờ chưa bàn, đâu nói ngày hay đêm!', '夜 is night. The line says not at present, by day or by night!')] } },
  { strip: own('ticket'), start: '没有门票不能进□这个公园。', want: '入', signs: ['约', '入', '夜'], line: 'rv_s102_ticket', words: ['入'], about: V('Hàng rào, tấm vé bị gạch, người đứng ngoài.', 'A fence, a ticket crossed out, and somebody outside.'), said: V('', ''),
    oops: { 约: [own('agreed'), V('约 là hẹn. Muốn vào công viên thì cần vé, đâu cần hẹn!', '约 is to agree on a meeting. The park wants a ticket, not a date!')], 夜: [own('night'), V('夜 là đêm, không đi liền sau 进 được. 进 và chữ này cùng nghĩa: vào!', '夜 is night, and does not go behind 进. The word that does means the same: in!')] } },
];

/** The hour, the entrance and the boat, one after another. A wrong one leaves a paper moon in the ticket booth. */
const gateway = (): Step => looking([
  { line: 'rv_s102_gate_hour', want: 'night', found: 'rv_s102_gated_hour', things: [['day', 'dayeight'], ['ten', 'nightten'], ['night', 'nighteight']],
    say: V('Giờ hẹn ghi trên giấy. Nghe rồi chọn đúng đồng hồ!', 'The hour is on the note. Listen, and choose the right clock!'),
    no: { day: V('Tám giờ, đúng, mà trời đang nắng! Hẹn là 夜晚, ban đêm cơ.', 'Eight, yes, but the sun is out! The note says 夜晚, at night.'), ten: V('Đêm thì đúng, nhưng kim chỉ mười giờ. Thuyền chạy mất rồi!', 'It is night, but the hand points to ten. The ferry is long gone!') },
    said: V('Đúng giờ rồi! Tiếp theo: vào bằng cửa nào?', 'The right hour! Next: which way in?') },
  { line: 'rv_s102_gate_door', want: 'small', found: 'rv_s102_gated_door', things: [['big', 'bigshut'], ['small', 'smalldoor'], ['window', 'window']],
    say: V('Bến có mấy lối vào. Tối nay đi lối nào?', 'There is more than one way in. Which one is it tonight?'),
    no: { big: V('大门暂时不开: cổng lớn tạm đóng. Đẩy mãi cũng chỉ đau tay!', '大门暂时不开: the big gate is closed for now, and all you get is sore hands!'), window: V('Trèo cửa sổ với cả túi thư ư? Lời dặn là 从小门进入!', 'Through the window, with a bag of letters? You were told 从小门进入!') },
    said: V('Vào được rồi! Dưới bến có ba chiếc thuyền.', 'You are in! Three boats lie at the dock.') },
  { line: 'rv_s102_gate_boat', want: 'star', found: 'rv_s102_gated_boat', things: [['star', 'starboat'], ['moon', 'moonboat'], ['fish', 'fishboat']],
    say: V('Thuyền nào chở thư của Tiểu Mãn?', 'Which boat takes Xiaoman’s letter?'),
    no: { moon: V('月亮船已经走了: thuyền mặt trăng đi xa rồi. Lá thư rơi tõm!', '月亮船已经走了: the moon boat has gone, and the letter goes splash!'), fish: V('Thuyền con cá đẹp thật, nhưng có ai nhắc tới nó đâu!', 'The fish boat is a pretty one, but nobody spoke of it!') } },
], { name: () => MAN, label: V('Giờ nào, cửa nào, thuyền nào?', 'Which hour, door and boat?'), button: V('Cái này', 'This one'), next: 'rv_s102a_pig',
  after: V('Đúng giờ, đúng cửa, đúng thuyền: lá thư nằm gọn trong khoang.', 'The hour, the door and the boat are right, and the letter is safe on board.') });

const ONE: Record<string, Step> = {
  rv_s102a_intro: night(halves(tell({
    who: 'villager', name: () => XIAO, line: () => 'rv_s102_lamp', next: 'rv_s102a_teach1', watch: ROOM,
    enter: () => { fresh(); show(own('chart'), -2.3, -3, 1); xiao(.1, -2.6, { r: -.2, mood: 'wave' }); man(1.8, -2.6, { r: -.4 }); place(4.9, .7); },
    text: () => V('Cái máy đã chịu chờ, và đèn trên bản đồ tắt hết. Bác lái đò treo một lồng đèn rỗng: tuyến đò đêm bắt đầu từ đây.', 'The machine has learned to wait, and the lamps on the map go dark. The ferryman hangs up an empty lantern: the night route starts here.'),
  }))),
  rv_s102a_teach1: night(teach({
    who: 'sandy', next: 'rv_s102a_signs',
    list: [
      { ch: '夜', word: '夜', say: V('亠 mái nhà, 亻 người, bên phải là 夕 buổi tối: 夜, ĐÊM!', '亠, a roof, 亻, a person, and 夕, evening, on the right: 夜, NIGHT!'), does: alone('night') },
      { ch: '晚', word: '夜晚', only: PARTS.晚, say: V('日 mặt trời có sẵn. Viết 免 bên phải: 晚, tối. 夜 + 晚: BAN ĐÊM!', '日, the sun, is there. Write 免 on the right: 晚, late. 夜 + 晚: at NIGHT!'), does: alone('evening') },
      { ch: '星', word: '星星', only: PARTS.星, say: V('日 ở trên có sẵn. Viết 生 sinh ra ở dưới: 星. Nói hai lần: NGÔI SAO!', '日 is there on top. Write 生, to be born, below: 星. Say it twice: a STAR!'), does: alone('stars') },
      { ch: '约', word: '约', only: PARTS.约, say: V('纟 sợi tơ có sẵn. Viết 勺 cái muôi bên phải: 约, buộc lời lại: HẸN!', '纟, a thread, is there. Write 勺, a spoon, on the right: 约, to tie by word: to AGREE!'), does: alone('agreed') },
    ],
    after: V('夜 đếm được: 一夜. 夜晚 là cả buổi: 夏天的夜晚.', '夜 can be counted: 一夜. 夜晚 is the time of day: 夏天的夜晚.'),
  })),
  rv_s102a_signs: night(impostor({
    who: 'sandy', words: ['夜', '夜晚', '星星', '约', '零食', '饼干', '红包'], next: 'rv_s102a_hear1',
    say: V('Gió thổi bay nhãn trên đèn, mỗi lượt có một nhãn sai. Cái nào?', 'The wind has mixed up the labels on the lamps, and each time one is wrong. Which one?'),
    after: V('Nhãn nào về đèn nấy. Giờ nghe bác lái đò nhé!', 'Every label is back on its lamp. Now listen to the ferryman!'),
    rounds: [
      { said: V('Đúng! Trên trời là 星星. Thêm lượt nữa.', 'Right! Up in the sky are 星星. Once more.'), stands: [
        { hz: '饼干', under: thing(own('stars'), .9), lies: true, truth: '星星', words: ['饼干', '星星'] },
        { hz: '约', under: thing(own('agreed'), .9), no: V('Hai người chốt ngày xem phim: 约 đúng rồi.', 'Two friends fix the day of the film: 约 is right.'), words: ['约'] },
        { hz: '夜晚', under: thing(own('evening'), .9), no: V('Thành phố lên đèn: 夜晚 đúng rồi.', 'The city lights are on: 夜晚 is right.'), words: ['夜晚'] },
      ] },
      { said: V('Đúng! Chốt ngày giờ là 约. Lượt cuối.', 'Right! To fix a time is 约. Last one.'), stands: [
        { hz: '夜', under: thing(own('night'), .9), no: V('Từ trăng tới mặt trời: 夜 đúng rồi.', 'From the moon to the sun: 夜 is right.'), words: ['夜'] },
        { hz: '星星', under: thing(own('stars'), .9), no: V('Lấp lánh trên trời: 星星 đúng rồi.', 'They twinkle in the sky: 星星 is right.'), words: ['星星'] },
        { hz: '零食', under: thing(own('agreed'), .9), lies: true, truth: '约', words: ['零食', '约'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '约', under: thing(own('agreed'), .9), no: V('Hẹn xem phim: 约 đúng rồi.', 'A date for the cinema: 约 is right.'), words: ['约'] },
        { hz: '红包', under: thing(own('night'), .9), lies: true, truth: '夜', words: ['红包', '夜'] },
        { hz: '星星', under: thing(own('stars'), .9), no: V('Ngước lên là thấy: 星星 đúng rồi.', 'Look up, and there they are: 星星 is right.'), words: ['星星'] },
      ] },
    ],
  })),
  rv_s102a_hear1: night(heard(MAN, hearFour({
    row: FOUR_A, calls: CALLS_A, next: 'rv_s102a_ink1', name: () => MAN, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Bác lái đò kể chuyện trong lúc buộc dây. Nghe rồi tới đúng hình!', 'The ferryman tells stories while tying the ropes. Listen, and go to the right picture!'),
    after: V('Bốn câu chuyện, bốn hình, bạn nghe ra hết!', 'Four stories, four pictures, and you heard them all!'),
  }))),
  rv_s102a_ink1: night(mend({
    who: 'tripitaka', words: ['夜', '夜晚', '星星', '约'], trace: true, hide: true, next: 'rv_s102a_teach2',
    get only() { return { 晚: PARTS.晚, 星: PARTS.星, 约: PARTS.约 }; },
    holes: [
      { hz: '夜', at: 0, caption: V('đêm', 'night'), line: '夜' },
      { hz: '夜晚', at: 1, caption: V('ban đêm', 'at night'), line: '夜晚' },
      { hz: '星星', at: 0, caption: V('ngôi sao', 'star'), line: '星星' },
      { hz: '约', at: 0, caption: V('hẹn', 'to agree'), line: '约' },
    ],
    say: i => [V('Sương làm nhoè sổ đò! “ĐÊM”, một chữ: 夜.', 'The dew has smudged the log! “NIGHT”, one character: 夜.'), V('“BAN ĐÊM”: chữ cuối, 晚.', '“AT NIGHT”: the last character, 晚.'), V('“NGÔI SAO”: chữ đầu, 星.', '“STAR”: the first character, 星.'), V('“HẸN”, một chữ: 约.', '“TO AGREE”, one character: 约.')][i],
    after: V('Sổ đò rõ lại rồi. Còn ba từ nữa để tìm lối vào bến.', 'The log is clear again. Three more words, to find the way in.'),
  })),
  rv_s102a_teach2: night(teach({
    who: 'tripitaka', next: 'rv_s102a_read',
    list: [
      { ch: '进', word: '进入', only: PARTS.进, say: V('辶 bước đi có sẵn. Viết 井 cái giếng bên trong: 进, tiến. 进 + 入: ĐI VÀO!', '辶, walking, is there. Write 井, a well, inside: 进, to go ahead. 进 + 入: to ENTER!'), does: alone('enter') },
      { ch: '入', word: '入', say: V('Phẩy ngắn, mác dài trùm lên: 入, như chui qua cửa: VÀO!', 'A short stroke, and a long one that leans over it: 入, as through a door: IN!'), does: alone('ticket') },
      { ch: '暂', word: '暂时', only: PARTS.暂, say: V('斩 cắt có sẵn. Viết 日 ngày ở dưới: 暂, một khúc ngày. 暂 + 时: TẠM THỜI!', '斩, to cut, is there. Write 日, the day, below: 暂, a slice of it. 暂 + 时: FOR NOW!'), does: alone('fornow') },
    ],
    after: V('入 giống 人, nhưng nét phải mới là nét dài trùm lên.', '入 looks like 人, but here the right stroke leans over the left.'),
  })),
  rv_s102a_read: night(readTo({
    who: 'sandy', name: V('Giấy dán ở bến', 'Notes on the dock'), label: GO, button: HERE, words: ['进入', '入', '暂时'], row: SPOTS_A, next: 'rv_s102a_hear2',
    say: V('Cột đèn dán ba tờ giấy cũ. Đọc từng tờ: nó nói về hình nào?', 'Three old notes hang on the lamp post. Read each one: which picture is it about?'),
    after: V('Ba tờ giấy, ba hình, đúng cả.', 'Three notes, three pictures, all correct.'),
    notices: [
      { line: 'rv_s102_enter', words: ['进入'], need: 'enter', meant: LINE_A.enter, said: V('Đúng: xếp hàng mà vào! Tờ tiếp theo.', 'Right: line up and go in! Next note.') },
      { line: 'rv_s102_fornow', words: ['暂时'], need: 'fornow', meant: LINE_A.fornow, said: V('Đúng: để đó đã! Còn một tờ.', 'Right: leave it for now! One left.') },
      { line: 'rv_s102_ticket', words: ['入'], need: 'ticket', meant: LINE_A.ticket, said: V('', '') },
    ],
  })),
  rv_s102a_hear2: night(heard(XIAO, hearFour({
    row: SPOTS_A, calls: SPOT_CALLS_A, next: 'rv_s102a_say', name: () => XIAO, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Tiểu Mãn đọc to mấy tờ giấy cho cả bến. Nghe rồi tới đúng hình!', 'Xiaoman reads the notes out to the whole dock. Listen, and go to the right picture!'),
    after: V('Gió sông thổi ù ù mà bạn vẫn nghe đúng!', 'The wind howls over the river, and you still heard it right!'),
  }))),
  rv_s102a_say: night(counted(() => { turnA = 0; }, errands(beside(askA), {
    who: 'wukong', words: ['约', '点', '见面', '大家', '从', '进入', '门', '暂时', '开'], whole: true, next: 'rv_s102a_ink2',
    after: V('Giờ hẹn, lối vào, bảng thông báo: bến đêm đã đâu vào đấy.', 'The hour, the way in, the notice: the night dock is in order.'), rounds: ASKS_A,
  }))),
  rv_s102a_ink2: night(mend({
    who: 'tripitaka', words: ['进入', '入', '暂时', '夜晚'], hide: true, next: 'rv_s102a_gaps',
    get only() { return { 进: PARTS.进, 暂: PARTS.暂 }; },
    holes: [
      { hz: '进入', at: 0, caption: V('đi vào', 'to enter'), line: '进入' },
      { hz: '入', at: 0, caption: V('vào', 'in'), line: '入' },
      { hz: '暂时', at: 0, caption: V('tạm thời', 'for now'), line: '暂时' },
      { hz: '夜晚', at: 0, caption: V('ban đêm', 'at night'), line: '夜晚' },
    ],
    say: i => [V('Viết bảng bến đò từ trí nhớ! “ĐI VÀO”: chữ đầu, 进.', 'Write the dock’s signs from memory! “TO ENTER”: the first character, 进.'), V('“VÀO”, một chữ: 入. Coi chừng thành 人!', '“IN”, one character: 入. Mind that it is not 人!'), V('“TẠM THỜI”: chữ đầu, 暂.', '“FOR NOW”: the first character, 暂.'), V('“BAN ĐÊM”: chữ đầu, 夜.', '“AT NIGHT”: the first character, 夜.')][i],
    after: V('Bảng treo lên rồi. Bát Giới viết 入 thành 人, đứng chắn luôn lối đi.', 'The signs are up. Pigsy wrote 人 for 入, and now stands in the way.'),
  })),
  rv_s102a_gaps: night(finishing(GAPS_A, {
    who: 'sandy', name: () => V('Sổ đò đêm', 'The night log'), label: V('Chữ nào còn thiếu?', 'Which word is missing?'), words: ['夜', '约', '暂时', '入'], next: 'rv_s102a_gate', ask: V('Chọn chữ còn thiếu!', 'Choose the missing word!'), size: .95, from: .45,
    after: V('Sổ đò kín chỗ. Giờ dẫn người đưa thư xuống thuyền!', 'The log is complete. Now take the carrier down to the boat!'),
  })),
  rv_s102a_gate: night(gateway()),
  rv_s102a_pig: night(readable(lies({
    words: ['夜晚', '约', '进入', '星星'], next: 'rv_s102a_end',
    say: V('Bát Giới đòi soát vé. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy wants to check the tickets. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới ngước lên: 星星像饼干! Rồi hẹn bụng mình 夜晚八点 ăn khuya.', 'Pigsy looks up: 星星像饼干! And makes a date with a late supper, 夜晚八点.'),
    rounds: [
      { line: lineOf('rv_s102_stars'), honest: true, words: ['星星'], no: V('Trời đêm đầy sao sáng: 天上的星星很亮 nói đúng!', 'A sky full of bright stars: 天上的星星很亮 is true!'), scene: () => show(own('stars'), 1.4, .1, .95) },
      { line: lineOf('rv_s102_evening'), honest: false, words: ['夜晚'], no: V('Đây là cửa phòng họp có người xếp hàng, đâu phải phố đêm!', 'That is a line at the door of a meeting room, and not a city by night!'), scene: () => show(own('enter'), 1.4, .1, .95) },
      { line: lineOf('rv_s102_agreed'), honest: false, words: ['约'], no: V('Người này ngồi một mình với đống giấy, có hẹn ai đi xem phim đâu!', 'This one sits alone with the papers, and has no date for a film!'), scene: () => show(own('night'), 1.4, .1, .95) },
      { line: lineOf('rv_s102_enter'), honest: true, words: ['进入'], no: V('Ba người nối đuôi vào cửa: 排队进入会议室 nói đúng!', 'Three people line up at the door: 排队进入会议室 is true!'), scene: () => show(own('enter'), 1.4, .1, .95) },
    ],
  }))),
  rv_s102a_end: night({
    who: 'wukong', read: true, apart: true, next: 'rv_s102b_intro', watch: () => ROOM, card: () => wonCard(NIGHT_A, g),
    enter: () => { show(own('lantern'), -2.3, -3.2, 1); xiao(-.1, -2.7, { r: .2, mood: 'cheer' }); man(1.8, -2.6, { r: -.4, mood: 'cheer' }); place(4.9, .6); tomorrow(...NIGHT_A); sfx.win(); },
    say: V('夜晚的船可以开了: tuyến đò đêm đã mở! Lồng đèn đầu tiên sáng trên bến. Nghỉ ở đây hay đi tiếp?', '夜晚的船可以开了: the night route is open! The first lantern shines on the dock. Rest here, or go on?'),
  }),
};

// ---- Chapter 102B: Hold the light -----------------------------------------------------------------------------------------------------------
const FOUR_B: Row = {
  tryon: one(0, own('tryon'), 'Từng bậc, từng bậc, lên tới lá cờ: 不断努力，就会进步.', 'Step after step, up to the flag: 不断努力，就会进步.', .9),
  office: one(1, own('office'), 'Chín giờ, trăng ngoài cửa sổ, người còn ngồi bàn máy: 仍在办公室加班.', 'Nine o’clock, the moon in the window, and still at the desk: 仍在办公室加班.', .9),
  paused: one(2, own('paused'), 'Mưa trên sân bóng, dấu tạm dừng: 比赛暂停了.', 'Rain on the football field, and a pause sign: 比赛暂停了.', .9),
  goon: one(3, own('goon'), 'Uống xong chén trà, mũi tên chỉ về bàn làm việc: 我们继续工作吧.', 'After a cup of tea, an arrow back to the desk: 我们继续工作吧.', .9),
};
const LINE_B = {
  paused: V('因为下雨，比赛暂停了: trận đấu TẠM DỪNG.', '因为下雨，比赛暂停了: the match is PAUSED.'),
  goon: V('休息一会儿，我们继续工作吧: LÀM TIẾP.', '休息一会儿，我们继续工作吧: let us GO ON.'),
  tryon: V('只要不断努力，就会进步: cố gắng KHÔNG NGỪNG.', '只要不断努力，就会进步: try WITHOUT a stop.'),
  office: V('他仍在办公室加班: VẪN ở văn phòng.', '他仍在办公室加班: he is STILL at the office.'),
  failed: V('他仍然没有放弃: VẪN không bỏ cuộc.', '他仍然没有放弃: he STILL does not give up.'),
  stay: V('你留下来吃晚饭吧: Ở LẠI ăn tối.', '你留下来吃晚饭吧: STAY for dinner.'),
  trip: V('给我们留下了美好的回忆: ĐỂ LẠI kỷ niệm.', '给我们留下了美好的回忆: it LEFT memories.'),
};
const CALLS_B: Call[] = [
  { need: 'goon', words: ['继续'], short: 'rv_s102_goon', full: 'rv_s102_goon_not', meant: LINE_B.goon },
  { need: 'office', words: ['仍'], short: 'rv_s102_office', full: 'rv_s102_office_not', meant: LINE_B.office },
  { need: 'tryon', words: ['不断'], short: 'rv_s102_tryon', full: 'rv_s102_tryon_not', meant: LINE_B.tryon },
  { need: 'paused', words: ['暂停'], short: 'rv_s102_paused', full: 'rv_s102_paused_not', meant: LINE_B.paused },
];
const SPOTS_B: Row = {
  stay: one(0, own('stay'), 'Mưa ngoài cửa sổ, mâm cơm có cá, hai người ngồi: 留下来吃晚饭.', 'Rain at the window, fish on the table, and two people: 留下来吃晚饭.', .9),
  trip: one(1, own('trip'), 'Vali đã về, trong đầu còn ảnh núi và biển: 留下了美好的回忆.', 'The suitcase is home, and the mind is full of photos: 留下了美好的回忆.', .9),
  failed: one(2, own('failed'), 'Hai tờ bị gạch, lại cầm bút viết tờ thứ ba: 仍然没有放弃.', 'Two pages crossed out, and the pen is on a third: 仍然没有放弃.', .9),
  spare: spare(3),
};
const SPOT_CALLS_B: Call[] = [
  { need: 'failed', words: ['仍然'], short: 'rv_s102_failed', full: 'rv_s102_failed_not', meant: LINE_B.failed },
  { need: 'stay', words: ['留'], short: 'rv_s102_stay', full: 'rv_s102_stay_not', meant: LINE_B.stay },
  { need: 'trip', words: ['留下'], short: 'rv_s102_trip', full: 'rv_s102_trip_not', meant: LINE_B.trip },
];

let turnB = 0;
const GOOD_B = ['aboard', 'forward', 'ashore'] as const;
const askB = (): void => { xiao(-3.6, .2, { r: .4, mood: turnB === 0 ? 'wave' : '' }); show(own(GOOD_B[turnB] ?? 'ashore'), 3.6, -.3, .7); };
const doB = acts(xiao, () => turnB, GOOD_B);
const actB = (_: string[], right: boolean): void => { doB(right); if (right) turnB++; };
const ASKS_B: Errand[] = [
  { slots: [['船', '牛'], ['睡着了，', '暂停了，'], ['信还在', '信没了']], want: ['船', '暂停了，', '信还在'], about: ['船', '暂停', '信'], line: lineOf('rv_s102_ask_pause'), does: actB,
    say: V('Mưa to, khách lo cho lá thư. Báo: THUYỀN TẠM DỪNG RỒI, THƯ VẪN CÒN.', 'It pours, and people worry about the letter. Say: THE BOAT HAS PAUSED, AND THE LETTER IS STILL THERE.'), said: V('Đúng! Dừng thuyền chứ không bỏ thư. Mưa tạnh rồi!', 'Right! The boat waits, and the letter is kept. The rain is over!'),
    gag: got => told(got.join(''), `${{ 船: 'Thuyền', 牛: 'Con bò' }[got[0]]} ${{ '暂停了，': 'tạm dừng', '睡着了，': 'ngủ mất' }[got[1]]} rồi, thư ${{ 信还在: 'vẫn còn', 信没了: 'mất rồi' }[got[2]]}.`, `The ${{ 船: 'boat', 牛: 'cow' }[got[0]]} has ${{ '暂停了，': 'paused', '睡着了，': 'fallen asleep' }[got[1]]}, and the letter is ${{ 信还在: 'still there', 信没了: 'gone' }[got[2]]}.`, [
      V('Con bò đứng giữa sông, nhai nhai, nhìn quanh. THUYỀN là 船.', 'A cow stands in the river, chews, and looks about. The BOAT is 船.'), V('Suỵt! Cả bến rón rén, thuyền ngáy khò khò. TẠM DỪNG là 暂停.', 'Hush! The dock goes on tiptoe while the boat snores. To PAUSE is 暂停.'), V('Tiểu Mãn suýt nhảy xuống sông tìm thư. VẪN CÒN là 还在.', 'Xiaoman nearly jumps in after the letter. STILL THERE is 还在.')], got, ['船', '暂停了，', '信还在']) },
  { slots: [['我们', '石头'], ['继续', '忘了'], ['睡觉', '送信']], want: ['我们', '继续', '送信'], about: ['继续', '送', '信'], line: lineOf('rv_s102_ask_goon'), does: actB,
    say: V('Trời quang rồi. Hô lên: CHÚNG TA TIẾP TỤC ĐƯA THƯ!', 'The sky is clear. Call out: WE GO ON DELIVERING THE LETTERS!'), said: V('Đúng! Mái chèo khua nước. Còn chiếc đèn của Tiểu Mãn?', 'Right! The oars dip in. And what about Xiaoman’s lamp?'),
    gag: got => told(got.join(''), `${{ 我们: 'Chúng ta', 石头: 'Hòn đá' }[got[0]]} ${{ 继续: 'tiếp tục', 忘了: 'quên' }[got[1]]} ${{ 送信: 'đưa thư', 睡觉: 'ngủ' }[got[2]]}.`, `${{ 我们: 'We', 石头: 'The stones' }[got[0]]} ${{ 继续: 'go on', 忘了: 'forgot' }[got[1]]} ${{ 送信: 'delivering the letters', 睡觉: 'sleeping' }[got[2]]}.`, [
      V('Hòn đá nghe gọi tên, vẫn nằm im. Đáng tin thật. CHÚNG TA là 我们.', 'The stones hear their name, and lie still. Very reliable. WE is 我们.'), V('Quên ư? Bác lái đò giơ cả túi thư lên. TIẾP TỤC là 继续.', 'Forgot? The ferryman holds up a whole bag of letters. To GO ON is 继续.'), V('Bát Giới trải chiếu ngay trên mui thuyền. ĐƯA THƯ là 送信.', 'Pigsy rolls out a mat on the roof of the boat. To DELIVER LETTERS is 送信.')], got, ['我们', '继续', '送信']) },
  { slots: [['小满把', '小鸡把'], ['鞋', '灯'], ['吃了', '留下了']], want: ['小满把', '灯', '留下了'], about: ['把', '灯', '留下'], line: lineOf('rv_s102_ask_leave'), does: actB,
    say: V('Ghi vào sổ đò việc vừa xong: TIỂU MÃN ĐÃ ĐỂ ĐÈN LẠI.', 'Put it in the log: XIAOMAN HAS LEFT THE LAMP BEHIND.'),
    gag: got => told(got.join(''), `${{ 小满把: 'Tiểu Mãn', 小鸡把: 'Con gà con' }[got[0]]} đã ${{ 留下了: 'để lại', 吃了: 'ăn' }[got[2]]} ${{ 灯: 'cái đèn', 鞋: 'chiếc giày' }[got[1]]}.`, `${{ 小满把: 'Xiaoman', 小鸡把: 'The chick' }[got[0]]} has ${{ 留下了: 'left behind', 吃了: 'eaten' }[got[2]]} the ${{ 灯: 'lamp', 鞋: 'shoe' }[got[1]]}.`, [
      V('Gà con đi vòng quanh, kêu chiếp chiếp, rất tự hào. Đây là 小满 cơ!', 'A chick struts about and cheeps, very proud. But it was 小满!'), V('Một chiếc giày treo lủng lẳng trên cột, chẳng sáng tí nào. ĐÈN là 灯.', 'A shoe dangles from the post, and gives no light at all. The LAMP is 灯.'), V('Bụng ai đó phát sáng qua áo. ĐỂ LẠI là 留下.', 'Somebody’s stomach glows through the shirt. To LEAVE BEHIND is 留下.')], got, ['小满把', '灯', '留下了']) },
];

/** More of the log, with one word gone. */
const GAPS_B: Scene[] = [
  { strip: own('paused'), start: '因为下雨，比赛□了。', want: '暂停', signs: ['暂停', '仍然', '继续'], line: 'rv_s102_paused', words: ['暂停'], about: V('Mưa rơi, quả bóng nằm im giữa sân.', 'Rain falls, and the ball lies still in the middle.'), said: V('Đúng: TẠM DỪNG! Dòng tiếp theo.', 'Right: it PAUSED! Next line.'),
    oops: { 仍然: [own('failed'), V('仍然 là vẫn, phải có một việc theo sau: vẫn làm gì?', '仍然 is still, and something must follow it: still doing what?')], 继续: [own('goon'), V('继续 là tiếp tục. Vì mưa mà đá tiếp ư? Ngược mất rồi!', '继续 is to go on. Because of the rain? That is the wrong way round!')] } },
  { strip: own('tryon'), start: '只要□努力，就会进步。', want: '不断', signs: ['留下', '暂停', '不断'], line: 'rv_s102_tryon', words: ['不断'], about: V('Bậc này nối bậc kia, không đứt quãng.', 'One step joins the next, without a break.'), said: V('Đúng: KHÔNG NGỪNG! Dòng tiếp theo.', 'Right: WITHOUT a stop! Next line.'),
    oops: { 留下: [own('trip'), V('留下 là để lại. Leo cầu thang mà để lại cái gì?', '留下 is to leave behind. What would you leave on the stairs?')], 暂停: [own('paused'), V('暂停 là tạm dừng. Tạm dừng cố gắng thì tiến bộ sao được!', '暂停 is to pause. Pause your efforts, and where is the progress?')] } },
  { strip: own('office'), start: '已经九点了，他□在办公室加班。', want: '仍', signs: ['暂停', '仍', '进入'], line: 'rv_s102_office', words: ['仍'], about: V('Trăng lên rồi, đèn bàn chưa tắt.', 'The moon is up, and the desk lamp is still on.'), said: V('Đúng: VẪN ở đó! Dòng cuối.', 'Right: STILL there! Last line.'),
    oops: { 暂停: [own('paused'), V('暂停 là tạm dừng. Người này có dừng đâu, tay vẫn gõ máy!', '暂停 is to pause. But the typing has not stopped!')], 进入: [own('enter'), V('进入 đi thẳng tới nơi chốn: 进入办公室. Sau nó không có 在!', '进入 goes straight to the place: 进入办公室. No 在 behind it!')] } },
  { strip: own('trip'), start: '这段旅行给我们□了美好的回忆。', want: '留下', signs: ['留下', '继续', '不断'], line: 'rv_s102_trip', words: ['留下'], about: V('Vali đã cất, mấy tấm ảnh còn trong đầu.', 'The suitcase is put away, and the pictures stay in the mind.'), said: V('', ''),
    oops: { 继续: [own('goon'), V('继续 là tiếp tục. Chuyến đi xong rồi, vali về nhà rồi!', '继续 is to go on. But the trip is over, and the suitcase is home!')], 不断: [own('tryon'), V('不断 là không ngừng, đứng trước một việc. Ở đây đang thiếu chính cái việc ấy!', '不断 is without a stop, and stands before a verb. Here the verb itself is missing!')] } },
];

/** A pause, a new start, and a lamp that stays. The letter is never given up, and the lamp is where it was asked to be, also when the ferry has gone. */
const holding = (): Step => looking([
  { line: 'rv_s102_hold_pause', want: 'aboard', found: 'rv_s102_held_pause', things: [['thrown', 'thrown'], ['aboard', 'aboard'], ['stamped', 'stamped']],
    say: V('Mưa đổ xuống giữa sông. Lúc này lá thư ở đâu?', 'Rain comes down on the river. Where is the letter now?'),
    no: { thrown: V('Ném xuống sông ư? 暂停 chỉ là nghỉ một lát, có ai bỏ thư đâu!', 'Into the river? 暂停 is only a rest. Nobody gives up the letter!'), stamped: V('送到了? Thuyền còn đang đứng giữa sông. Đừng đóng dấu vội!', '送到了? The boat is still in the middle of the river. Not so fast with that stamp!') },
    said: V('Đúng! Thuyền nghỉ, thư vẫn nằm trong khoang. Nghe tiếp nào.', 'Right! The boat rests, and the letter stays on board. Listen on.') },
  { line: 'rv_s102_hold_goon', want: 'forward', found: 'rv_s102_held_goon', things: [['forward', 'forward'], ['back', 'backward'], ['anchor', 'anchored']],
    say: V('Mưa tạnh. Con thuyền làm gì bây giờ?', 'The rain is over. What does the boat do now?'),
    no: { back: V('Quay về à? 往前 là về phía trước. Bờ bên kia đang chờ!', 'Back home? 往前 is ahead, and the other bank is waiting!'), anchor: V('Mưa tạnh rồi mà neo còn thả! 继续 là đi tiếp cơ.', 'The rain has gone, and the anchor is still down! 继续 is to go on.') },
    said: V('Đúng! Thuyền đi tiếp. Có ai trên bờ gọi với theo.', 'Right! On goes the boat. Now somebody calls from the bank.') },
  { line: 'rv_s102_hold_lamp', want: 'ashore', found: 'rv_s102_held_lamp', then: 'leftlamp', things: [['onboat', 'onboat'], ['sunk', 'sunk'], ['ashore', 'ashore']],
    say: V('Người trên bờ nhờ một việc. Chiếc đèn phải ở đâu?', 'Somebody on the bank asks for something. Where must the lamp be?'),
    no: { onboat: V('Treo trên thuyền thì đèn đi mất! 留下 là để lại đây.', 'On the boat it would sail away! 留下 is to leave it here.'), sunk: V('Đèn rơi xuống nước, tắt ngóm. Cá không cần đọc thư đâu!', 'Into the water, and out it goes. The fish have no letters to read!') },
    said: V('Đúng! Đèn ở lại, thuyền ra đi. Câu cuối: nhìn cho kỹ!', 'Right! The lamp stays, and the ferry leaves. Last one: look closely!') },
  { line: 'rv_s102_hold_far', want: 'stays', found: 'rv_s102_held_far', then: 'leftlamp', things: [['follows', 'follows'], ['stays', 'stays'], ['out', 'wentout']],
    say: V('Thuyền chỉ còn là một chấm nhỏ. Tranh nào đúng?', 'The ferry is only a dot by now. Which picture is right?'),
    no: { follows: V('Đèn chạy theo thuyền ư? Mình đã để nó lại trên bờ cơ mà!', 'Has the lamp run after the ferry? You left it on the bank!'), out: V('Đèn chỗ cũ, nhưng tắt mất rồi. Câu nói là 仍然亮着, vẫn sáng!', 'The right place, but it has gone out. The line says 仍然亮着, still lit!') } },
], { name: () => MAN, label: V('Thư đâu, đèn đâu?', 'Where are letter and lamp?'), button: V('Tranh này', 'This picture'), next: 'rv_s102b_pig',
  after: V('Thuyền dừng, thư không mất. Thuyền đi, đèn vẫn ở lại bờ.', 'The boat stopped, and the letter was safe. The boat left, and the lamp is still here.') });

const TWO: Record<string, Step> = {
  rv_s102b_intro: night(halves(tell({
    who: 'villager', name: () => MAN, line: () => 'rv_s102_setoff', next: 'rv_s102b_teach1', watch: ROOM,
    enter: () => { fresh(); show(own('lantern'), -2.3, -3, 1); man(.1, -2.6, { r: -.2, mood: 'wave' }); xiao(1.8, -2.6, { r: -.4 }); place(4.9, .7); },
    text: () => V('Ngọn đèn trên bản đồ chỉ báo đã tới, không báo ai đang ở nhà. Tiểu Mãn muốn để một đèn thật bên bờ, cho người đến sau.', 'A lamp on the map tells of an arrival, and not of a home. Xiaoman wants a real lamp on the bank, for whoever comes later.'),
  }))),
  rv_s102b_teach1: night(teach({
    who: 'sandy', next: 'rv_s102b_signs',
    list: [
      { ch: '停', word: '暂停', only: PARTS.停, say: V('亻 người có sẵn. Viết 亭 cái chòi bên phải: 停, dừng. 暂 + 停: TẠM DỪNG!', '亻, a person, is there. Write 亭, a pavilion, on the right: 停, to stop. 暂 + 停: to PAUSE!'), does: alone('paused') },
      { ch: '继', word: '继续', only: PARTS.继, say: V('纟 sợi tơ có sẵn. Viết 米 gạo và nét gập: 继, nối. 继 + 续: TIẾP TỤC!', '纟, a thread, is there. Write 米, rice, in its corner: 继, to join. 继 + 续: to GO ON!'), does: alone('goon') },
      { ch: '断', word: '不断', only: PARTS.断, say: V('Bên trái có sẵn. Viết 斤 cái rìu: 断, đứt. 不 không + 断: KHÔNG NGỪNG!', 'The left side is there. Write 斤, an axe: 断, to break off. 不, not, + 断: WITHOUT a stop!'), does: alone('tryon') },
      { ch: '仍', word: '仍', say: V('亻 người, bên phải là 乃. Người vẫn đứng nguyên đó: 仍, VẪN!', '亻, a person, with 乃 on the right. Somebody has not moved: 仍, STILL!'), does: alone('office') },
    ],
    after: V('暂停 rồi 继续: dừng một lát, sau đó đi tiếp.', '暂停 and then 继续: a short stop, and on we go.'),
  })),
  rv_s102b_signs: night(impostor({
    who: 'sandy', words: ['暂停', '继续', '不断', '仍', '密码', '垃圾', '白酒'], next: 'rv_s102b_hear1',
    say: V('Mưa làm bong nhãn trên thuyền, mỗi lượt sai một cái. Cái nào?', 'The rain has loosened the labels on the boat, and each time one is wrong. Which one?'),
    after: V('Nhãn dán chắc rồi. Giờ nghe nhé!', 'The labels hold. Now listen!'),
    rounds: [
      { said: V('Đúng! Trà xong lại làm: 继续. Thêm lượt nữa.', 'Right! Tea, and back to work: 继续. Once more.'), stands: [
        { hz: '仍', under: thing(own('office'), .9), no: V('Chín giờ vẫn ngồi đó: 仍 đúng rồi.', 'Nine o’clock and still there: 仍 is right.'), words: ['仍'] },
        { hz: '垃圾', under: thing(own('goon'), .9), lies: true, truth: '继续', words: ['垃圾', '继续'] },
        { hz: '暂停', under: thing(own('paused'), .9), no: V('Dấu tạm dừng to đùng: 暂停 đúng rồi.', 'There is a big pause sign: 暂停 is right.'), words: ['暂停'] },
      ] },
      { said: V('Đúng! Mưa thì tạm nghỉ: 暂停. Lượt cuối.', 'Right! In the rain they take a break: 暂停. Last one.'), stands: [
        { hz: '白酒', under: thing(own('paused'), .9), lies: true, truth: '暂停', words: ['白酒', '暂停'] },
        { hz: '不断', under: thing(own('tryon'), .9), no: V('Bậc nối bậc: 不断 đúng rồi.', 'Step after step: 不断 is right.'), words: ['不断'] },
        { hz: '继续', under: thing(own('goon'), .9), no: V('Mũi tên chỉ về bàn làm việc: 继续 đúng rồi.', 'The arrow leads back to the desk: 继续 is right.'), words: ['继续'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '暂停', under: thing(own('paused'), .9), no: V('Quả bóng nằm im: 暂停 đúng rồi.', 'The ball lies still: 暂停 is right.'), words: ['暂停'] },
        { hz: '仍', under: thing(own('office'), .9), no: V('Trăng lên mà chưa về: 仍 đúng rồi.', 'The moon is up, and nobody has gone home: 仍 is right.'), words: ['仍'] },
        { hz: '密码', under: thing(own('tryon'), .9), lies: true, truth: '不断', words: ['密码', '不断'] },
      ] },
    ],
  })),
  rv_s102b_hear1: night(heard(XIAO, hearFour({
    row: FOUR_B, calls: CALLS_B, next: 'rv_s102b_ink1', name: () => XIAO, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Tiểu Mãn đọc thư của khách đi đò. Nghe rồi tới đúng hình!', 'Xiaoman reads out what the passengers have written. Listen, and go to the right picture!'),
    after: V('Dừng, tiếp, không ngừng, vẫn: bạn nghe ra cả bốn!', 'Stop, go on, never stop, still: you heard all four!'),
  }))),
  rv_s102b_ink1: night(mend({
    who: 'tripitaka', words: ['暂停', '继续', '不断', '仍'], trace: true, hide: true, next: 'rv_s102b_teach2',
    get only() { return { 停: PARTS.停, 继: PARTS.继, 断: PARTS.断 }; },
    holes: [
      { hz: '暂停', at: 1, caption: V('tạm dừng', 'to pause'), line: '暂停' },
      { hz: '继续', at: 0, caption: V('tiếp tục', 'to go on'), line: '继续' },
      { hz: '不断', at: 1, caption: V('không ngừng', 'without a stop'), line: '不断' },
      { hz: '仍', at: 0, caption: V('vẫn', 'still'), line: '仍' },
    ],
    say: i => [V('Nước mưa nhỏ lên thư! “TẠM DỪNG”: chữ cuối, 停.', 'Rain drips on the letters! “TO PAUSE”: the last character, 停.'), V('“TIẾP TỤC”: chữ đầu, 继.', '“TO GO ON”: the first character, 继.'), V('“KHÔNG NGỪNG”: chữ cuối, 断.', '“WITHOUT A STOP”: the last character, 断.'), V('“VẪN”, một chữ: 仍.', '“STILL”, one character: 仍.')][i],
    after: V('Thư khô rồi. Còn ba từ nữa, cho những thứ ở lại.', 'The letters are dry. Three more words, for things that stay.'),
  })),
  rv_s102b_teach2: night(teach({
    who: 'tripitaka', next: 'rv_s102b_read',
    list: [
      { ch: '然', word: '仍然', only: PARTS.然, say: V('Góc trái có sẵn. Viết 犬 con chó và 灬 lửa: 然, như thế. 仍 + 然: VẪN thế!', 'The corner is there. Write 犬, a dog, and 灬, fire: 然, so. 仍 + 然: STILL so!'), does: alone('failed') },
      { ch: '留', word: '留', only: PARTS.留, say: V('Phần trên có sẵn. Viết 田 thửa ruộng ở dưới: 留, có ruộng thì Ở LẠI!', 'The top is there. Write 田, a field, below: 留. Whoever has a field will STAY!'), does: alone('stay') },
      { ch: '下', word: '留下', say: V('Một nét ngang, thả nét dọc xuống, thêm một chấm: 下. 留 + 下: ĐỂ LẠI!', 'A line across, one stroke down, and a dot: 下, down. 留 + 下: to LEAVE BEHIND!'), does: alone('trip') },
    ],
    after: V('Người 留下来 là ở lại. Đồ vật 留下 là để lại.', 'People who 留下来 stay. Things that are 留下 are left behind.'),
  })),
  rv_s102b_read: night(readTo({
    who: 'sandy', name: V('Thư trong khoang', 'Letters on board'), label: GO, button: HERE, words: ['仍然', '留', '留下'], row: SPOTS_B, next: 'rv_s102b_hear2',
    say: V('Ba tấm bưu thiếp không phong bì. Đọc từng tấm: nó nói về hình nào?', 'Three postcards without an envelope. Read each one: which picture is it about?'),
    after: V('Bưu thiếp nào cũng có người nhận rồi!', 'Every postcard has found its place!'),
    notices: [
      { line: 'rv_s102_trip', words: ['留下'], need: 'trip', meant: LINE_B.trip, said: V('Đúng: kỷ niệm ở lại! Tấm tiếp theo.', 'Right: the memories stay! Next card.') },
      { line: 'rv_s102_failed', words: ['仍然'], need: 'failed', meant: LINE_B.failed, said: V('Đúng: vẫn viết tiếp! Còn một tấm.', 'Right: still at it! One left.') },
      { line: 'rv_s102_stay', words: ['留'], need: 'stay', meant: LINE_B.stay, said: V('', '') },
    ],
  })),
  rv_s102b_hear2: night(heard(MAN, hearFour({
    row: SPOTS_B, calls: SPOT_CALLS_B, next: 'rv_s102b_say', name: () => MAN, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Bác lái đò đọc bưu thiếp cho cả bến cùng nghe. Nghe rồi tới đúng hình!', 'The ferryman reads the postcards out loud. Listen, and go to the right picture!'),
    after: V('Tiếng mái chèo không che được câu nào.', 'The splash of the oars did not hide a single line.'),
  }))),
  rv_s102b_say: night(counted(() => { turnB = 0; }, errands(beside(askB), {
    who: 'wukong', words: ['船', '暂停', '信', '继续', '送', '把', '灯', '留下'], whole: true, next: 'rv_s102b_ink2',
    after: V('Dừng, đi tiếp, để lại: sổ đò ghi đủ ba việc.', 'Stopped, went on, left behind: the log has all three.'), rounds: ASKS_B,
  }))),
  rv_s102b_ink2: night(mend({
    who: 'tripitaka', words: ['仍然', '留', '留下', '暂停'], hide: true, next: 'rv_s102b_gaps',
    get only() { return { 然: PARTS.然, 留: PARTS.留, 停: PARTS.停 }; },
    holes: [
      { hz: '仍然', at: 1, caption: V('vẫn', 'still'), line: '仍然' },
      { hz: '留', at: 0, caption: V('ở lại', 'to stay'), line: '留' },
      { hz: '留下', at: 1, caption: V('để lại', 'to leave behind'), line: '留下' },
      { hz: '暂停', at: 1, caption: V('tạm dừng', 'to pause'), line: '暂停' },
    ],
    say: i => [V('Viết lời nhắn trên chao đèn! “VẪN”: chữ cuối, 然.', 'Write a note on the lampshade! “STILL”: the last character, 然.'), V('“Ở LẠI”, một chữ: 留.', '“TO STAY”, one character: 留.'), V('“ĐỂ LẠI”: chữ cuối, 下.', '“TO LEAVE BEHIND”: the last character, 下.'), V('“TẠM DỪNG”: chữ cuối, 停.', '“TO PAUSE”: the last character, 停.')][i],
    after: V('Chữ trên chao đèn soi xuống nước, đọc được cả từ xa.', 'The light throws the words on the water, to be read from far away.'),
  })),
  rv_s102b_gaps: night(finishing(GAPS_B, {
    who: 'sandy', name: () => V('Sổ đò dính mưa', 'The log in the rain'), label: V('Chữ nào còn thiếu?', 'Which word is missing?'), words: ['暂停', '不断', '仍', '留下'], next: 'rv_s102b_hold', ask: V('Chọn chữ còn thiếu!', 'Choose the missing word!'), size: .95, from: .45,
    after: V('Sổ đò liền lại. Giờ ra giữa sông, và canh lá thư!', 'The log is whole again. Now out on the river, and mind the letter!'),
  })),
  rv_s102b_hold: night(holding()),
  rv_s102b_pig: night(readable(lies({
    words: ['留', '不断', '仍然', '继续'], next: 'rv_s102b_end',
    say: V('Bát Giới đọc thư giúp, mồm đầy bánh. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy helps to read, with a full mouth. If it fits, walk to 对. If not, to 不对!'),
    after: V('Nghe tới 留下来吃晚饭, Bát Giới ngồi luôn xuống, không về nữa.', 'At 留下来吃晚饭 Pigsy sits down at once, and will not go home.'),
    rounds: [
      { line: lineOf('rv_s102_goon'), honest: false, words: ['继续'], no: V('Đây là vali và ảnh du lịch, đâu có ai quay lại bàn làm việc!', 'That is a suitcase with holiday photos, and nobody goes back to a desk!'), scene: () => show(own('trip'), 1.4, .1, .95) },
      { line: lineOf('rv_s102_stay'), honest: true, words: ['留'], no: V('Mưa ngoài cửa, mâm cơm đã dọn: 留下来吃晚饭 nói đúng!', 'Rain outside, and dinner on the table: 留下来吃晚饭 is true!'), scene: () => show(own('stay'), 1.4, .1, .95) },
      { line: lineOf('rv_s102_tryon'), honest: true, words: ['不断'], no: V('Từng bậc một, lên tới cờ: 不断努力 nói đúng!', 'One step after another, up to the flag: 不断努力 is true!'), scene: () => show(own('tryon'), 1.4, .1, .95) },
      { line: lineOf('rv_s102_failed'), honest: false, words: ['仍然'], no: V('Đây là sân bóng dưới mưa, có tờ giấy nào bị gạch đâu!', 'That is a football field in the rain, and no page is crossed out!'), scene: () => show(own('paused'), 1.4, .1, .95) },
    ],
  })), LEFT),
  rv_s102b_end: night({
    who: 'wukong', read: true, apart: true, next: 'rv_s102c_intro', watch: () => ROOM, card: () => wonCard(NIGHT_B, g),
    enter: () => { show(own('leftlamp'), -2.4, -3, 1); xiao(-.1, -2.7, { r: .2, mood: 'cheer' }); man(1.8, -2.6, { r: -.4, mood: 'cheer' }); place(4.9, .6); tomorrow(...NIGHT_B); sfx.win(); },
    say: V('灯留下了: chiếc đèn đã ở lại bên bờ, và con đò vẫn đi. Ai sẽ nhìn thấy nó đây? Nghỉ ở đây hay đi tiếp?', '灯留下了: the lamp stays on the bank, and the ferry goes on. Who is going to see it? Rest here, or go on?'),
  }, LEFT),
};

// ---- Chapter 102C: Eight on the dot ---------------------------------------------------------------------------------------------------------
const FOUR_C: Row = {
  market: one(0, own('market'), 'Ba gian hàng dưới dây đèn lồng, người chen nhau: 夜市非常热闹.', 'Three stalls under a string of lanterns, and a crowd: 夜市非常热闹.', .9),
  song: one(1, own('song'), 'Nốt nhạc trên điện thoại, tim bay khắp nơi: 这首歌非常流行.', 'A song on a phone, with hearts all round: 这首歌非常流行.', .9),
  spare: spare(2),
  train: one(3, own('train'), 'Kim đồng hồ đúng số tám, tàu lăn bánh: 八点整出发.', 'The clock at eight sharp, and the train pulls out: 八点整出发.', .9),
};
const LINE_C = {
  song: V('这首歌在网上非常流行: rất THỊNH HÀNH.', '这首歌在网上非常流行: very POPULAR.'),
  market: V('晚上的夜市非常热闹: NHỘN NHỊP.', '晚上的夜市非常热闹: LIVELY.'),
  train: V('火车在八点整出发: ĐÚNG tám giờ.', '火车在八点整出发: at eight SHARP.'),
  room: V('整个房间都被打扫干净了: CẢ căn phòng.', '整个房间都被打扫干净了: the WHOLE room.'),
  weekend: V('祝你周末过得愉快: chúc VUI VẺ.', '祝你周末过得愉快: a PLEASANT weekend.'),
  again: V('感谢你再次帮助我: giúp LẦN NỮA.', '感谢你再次帮助我: you helped ONCE MORE.'),
};
const CALLS_C: Call[] = [
  { need: 'train', words: ['整'], short: 'rv_s102_train', full: 'rv_s102_train_not', meant: LINE_C.train },
  { need: 'market', words: ['热闹'], short: 'rv_s102_market', full: 'rv_s102_market_not', meant: LINE_C.market },
  { need: 'song', words: ['流行'], short: 'rv_s102_song', full: 'rv_s102_song_not', meant: LINE_C.song },
];
const SPOTS_C: Row = {
  again: one(0, own('again'), 'Khiêng hộp lần 1, lại khiêng hộp lần 2: 再次帮助我.', 'They carry a box together, picture 1 and picture 2: 再次帮助我.', .9),
  weekend: one(1, own('weekend'), 'Tờ lịch 周末, nắng, bóng bay trên cỏ: 周末过得愉快.', 'The page for 周末, sunshine and balloons on the grass: 周末过得愉快.', .9),
  room: one(2, own('room'), 'Căn phòng sáng bóng, chổi và xô dựng bên giường: 整个房间都干净了.', 'A room that sparkles, with a broom and a bucket: 整个房间都干净了.', .9),
  spare: spare(3),
};
const SPOT_CALLS_C: Call[] = [
  { need: 'weekend', words: ['愉快'], short: 'rv_s102_weekend', full: 'rv_s102_weekend_not', meant: LINE_C.weekend },
  { need: 'again', words: ['再次'], short: 'rv_s102_again', full: 'rv_s102_again_not', meant: LINE_C.again },
  { need: 'room', words: ['整个'], short: 'rv_s102_room', full: 'rv_s102_room_not', meant: LINE_C.room },
];

let turnC = 0;
const GOOD_C = ['lwhour', 'lwstreet', 'reply'] as const;
const askC = (): void => { man(-3.6, .2, { r: .4, mood: turnC === 0 ? 'wave' : '' }); show(own(GOOD_C[turnC] ?? 'reply'), 3.6, -.3, .7); };
const doC = acts(man, () => turnC, GOOD_C);
const actC = (_: string[], right: boolean): void => { doC(right); if (right) turnC++; };
const ASKS_C: Errand[] = [
  { slots: [['八点整，', '八年后，'], ['请', '别'], ['开灯', '吃灯']], want: ['八点整，', '请', '开灯'], about: ['整', '请', '灯'], line: lineOf('rv_s102_ask_eight'), does: actC,
    say: V('Truyền lời sang bờ kia: TÁM GIỜ ĐÚNG, XIN BẬT ĐÈN.', 'Send word to the other bank: EIGHT O’CLOCK SHARP, PLEASE TURN ON THE LAMPS.'), said: V('Đúng! Từng ngọn đèn sáng lên. Tả cho bác lái đò nghe nào.', 'Right! One lamp after another comes on. Now tell the ferryman what you see.'),
    gag: got => told(got.join(''), `${{ '八点整，': 'Tám giờ đúng', '八年后，': 'Tám năm sau' }[got[0]]}, ${{ 请: 'xin', 别: 'đừng' }[got[1]]} ${{ 开灯: 'bật đèn', 吃灯: 'ăn đèn' }[got[2]]}.`, `${{ '八点整，': 'Eight o’clock sharp', '八年后，': 'Eight years from now' }[got[0]]}, ${{ 请: 'please', 别: 'do not' }[got[1]]} ${{ 开灯: 'turn on the lamps', 吃灯: 'eat the lamps' }[got[2]]}.`, [
      V('Bờ kia gật đầu, ghi vào lịch, rồi đi ngủ. ĐÚNG tám giờ là 八点整.', 'The other bank nods, puts it in the diary, and goes to bed. Eight SHARP is 八点整.'), V('“Đừng” à? Ngọn đèn vừa sáng vội tắt phụt. XIN là 请.', '“Do not”? The first lamp goes out again in a hurry. PLEASE is 请.'), V('Bát Giới chấm đèn với nước tương, bụng sáng trưng. BẬT là 开.', 'Pigsy dips a lamp in soy sauce, and glows from inside. To TURN ON is 开.')], got, ['八点整，', '请', '开灯']) },
  { slots: [['整条鱼', '整条街'], ['都很', '都不'], ['热闹', '头疼']], want: ['整条街', '都很', '热闹'], about: ['整', '街', '热闹'], line: lineOf('rv_s102_ask_lively'), does: actC,
    say: V('Bờ kia đèn đuốc sáng choang. Kể lại: CẢ CON PHỐ ĐỀU RẤT NHỘN NHỊP.', 'The other bank is ablaze with light. Say: THE WHOLE STREET IS VERY LIVELY.'), said: V('Đúng! Ở chợ bên ấy có người vẫy tay. Gọi thử xem!', 'Right! Somebody waves over there. Give it a try, and call!'),
    gag: got => told(got.join(''), `Cả ${{ 整条街: 'con phố', 整条鱼: 'con cá' }[got[0]]} đều ${{ 都很: 'rất', 都不: 'không' }[got[1]]} ${{ 热闹: 'nhộn nhịp', 头疼: 'đau đầu' }[got[2]]}.`, `The whole ${{ 整条街: 'street', 整条鱼: 'fish' }[got[0]]} is ${{ 都很: 'very', 都不: 'not' }[got[1]]} ${{ 热闹: 'lively', 头疼: 'sick with a headache' }[got[2]]}.`, [
      V('Con cá nhìn bạn, từ đầu tới đuôi đều nghi ngờ. PHỐ là 街.', 'The fish looks at you, doubtful from head to tail. The STREET is 街.'), V('Không à? Dàn trống bên kia đánh to hơn ngay. RẤT là 很.', 'Not? The drums over there get louder at once. VERY is 很.'), V('Bát Giới phát khăn lạnh cho cả phố. NHỘN NHỊP là 热闹.', 'Pigsy hands out cold towels to the whole street. LIVELY is 热闹.')], got, ['整条街', '都很', '热闹']) },
  { slots: [['请再次', '请慢慢'], ['画', '叫'], ['我的名字', '我的猫']], want: ['请再次', '叫', '我的名字'], about: ['再次', '叫', '名字'], line: lineOf('rv_s102_ask_again'), does: actC,
    say: V('Gió át mất tiếng gọi. Nhờ bờ kia: XIN GỌI TÊN TÔI LẦN NỮA.', 'The wind swallows the call. Ask the other bank: PLEASE CALL MY NAME ONCE MORE.'),
    gag: got => told(got.join(''), `Xin ${{ 叫: 'gọi', 画: 'vẽ' }[got[1]]} ${{ 我的名字: 'tên tôi', 我的猫: 'con mèo của tôi' }[got[2]]} ${{ 请再次: 'lần nữa', 请慢慢: 'thật chậm' }[got[0]]}.`, `Please ${{ 叫: 'call', 画: 'draw' }[got[1]]} ${{ 我的名字: 'my name', 我的猫: 'my cat' }[got[2]]} ${{ 请再次: 'once more', 请慢慢: 'slowly' }[got[0]]}.`, [
      V('Tiếng gọi kéo dài tới tận nửa đêm. LẦN NỮA là 再次.', 'The call is stretched out until midnight. ONCE MORE is 再次.'), V('Bên kia giơ lên một bức tranh, xa quá chẳng thấy gì. GỌI là 叫.', 'Over there they hold up a drawing, much too far away. To CALL is 叫.'), V('Mười con mèo từ bên kia kéo sang. TÊN là 名字.', 'Ten cats come over from the other bank. A NAME is 名字.')], got, ['请再次', '叫', '我的名字']) },
];

/** Notes thrown over from the other bank, with one word gone. */
const GAPS_C: Scene[] = [
  { strip: own('song'), start: '这首歌今年在网上非常□。', want: '流行', signs: ['再次', '整', '流行'], line: 'rv_s102_song', words: ['流行'], about: V('Tim bay khắp nơi, ai cũng nghe bài này.', 'Hearts everywhere, and all the world hums it.'), said: V('Đúng: THỊNH HÀNH! Mẩu tiếp theo.', 'Right: POPULAR! Next note.'),
    oops: { 再次: [own('again'), V('再次 là lần nữa, đứng trước một việc. Sau 非常 phải là một tính chất!', '再次 is once more, and stands before a verb. Behind 非常 goes what a thing is like!')], 整: [own('train'), V('整 đi với giờ hoặc đi trước 条, 天. Bài hát thì không 非常整!', '整 goes with an hour, or before 条 and 天. A song is never 非常整!')] } },
  { strip: own('train'), start: '火车在八点□出发。', want: '整', signs: ['整', '整个', '愉快'], line: 'rv_s102_train', words: ['整'], about: V('Kim dài chỉ thẳng số mười hai.', 'The long hand points straight up to twelve.'), said: V('Đúng: tám giờ ĐÚNG! Mẩu tiếp theo.', 'Right: eight SHARP! Next note.'),
    oops: { 整个: [own('room'), V('整个 là cả một thứ, và đứng trước nó: 整个房间. Sau giờ thì chỉ một chữ thôi!', '整个 is the whole of a thing, and stands before it: 整个房间. Behind an hour goes one character!')], 愉快: [own('weekend'), V('愉快 là vui vẻ. Tàu chạy đúng giờ, vui hay không thì tuỳ!', '愉快 is happy. The train leaves on time, happy or not!')] } },
  { strip: own('room'), start: '□房间都被打扫干净了。', want: '整个', signs: ['流行', '整个', '整'], line: 'rv_s102_room', words: ['整个'], about: V('Từ sàn tới cửa sổ, chỗ nào cũng bóng.', 'From the floor to the window, all of it shines.'), said: V('Đúng: CẢ căn phòng! Mẩu cuối.', 'Right: the WHOLE room! Last note.'),
    oops: { 流行: [own('song'), V('流行 là thịnh hành. Phòng sạch thì tốt, nhưng đâu phải mốt!', '流行 is in fashion. A clean room is good, but it is no fashion!')], 整: [own('train'), V('Gần đúng! 整 một mình thì cần lượng từ: 整条街. Với 房间 thì nói hai chữ!', 'Close! 整 alone wants a measure word: 整条街. With 房间 it takes two characters!')] } },
  { strip: own('again'), start: '感谢你□帮助我。', want: '再次', signs: ['再次', '愉快', '整个'], line: 'rv_s102_again', words: ['再次'], about: V('Cái hộp thứ hai, vẫn người bạn ấy.', 'The second box, and the same friend.'), said: V('', ''),
    oops: { 愉快: [own('weekend'), V('愉快 là vui vẻ. Tranh vẽ số 1 rồi số 2: chuyện xảy ra mấy lần?', '愉快 is happy. The pictures are numbered 1 and 2: how many times was it?')], 整个: [own('room'), V('整个 cần một thứ theo sau: 整个房间. 帮助 là một việc!', '整个 wants a thing behind it: 整个房间. But 帮助 is something one does!')] } },
];

/** One exact hour, one whole street, one whole evening. Half a street is there too, and nobody speaks of it. */
type Whole = 'half' | 'hour' | 'street' | 'night';
const WHOLES: Spot<Whole>[] = [
  { k: 'half', x: -4.2, open: own('qwhalf'), full: own('lwhalf'), is: V('Đây là 半条街: mới nửa con phố có đèn.', 'This is 半条街: only half of the street is lit.') },
  { k: 'hour', x: -1.4, open: own('qwhour'), full: own('lwhour'), is: V('Đây là 八点整: đúng tám giờ, không lệch phút nào.', 'This is 八点整: eight, to the minute.') },
  { k: 'night', x: 1.4, open: own('qwnight'), full: own('lwnight'), is: V('Đây là 整个晚上: từ tối tới sáng.', 'This is 整个晚上: from dusk to dawn.') },
  { k: 'street', x: 4.2, open: own('qwstreet'), full: own('lwstreet'), is: V('Đây là 整条街: nhà nào cũng sáng đèn.', 'This is 整条街: every house has its light on.') },
];
const SHOUTS: Told<Whole>[] = [
  { need: 'street', key: 'rv_s102_sort_street', words: ['整'], meant: V('整条街都亮了: CẢ con phố đều sáng.', '整条街都亮了: the WHOLE street is lit.'), said: V('Đúng: cả phố! Còn hai câu nữa.', 'Right: the whole street! Two more.') },
  { need: 'hour', key: 'rv_s102_sort_hour', words: ['整'], meant: V('现在是八点整: ĐÚNG tám giờ.', '现在是八点整: eight SHARP.'), said: V('Đúng: một giờ chính xác! Còn một câu.', 'Right: one exact hour! One more.') },
  { need: 'night', key: 'rv_s102_sort_night', words: ['整个'], meant: V('我们整个晚上都在等你: CẢ buổi tối.', '我们整个晚上都在等你: the WHOLE evening.'), said: V('', '') },
];

/** An echo says one's own words again, an answer brings new ones, and the last voice has not been asked at all. */
const voices = (): Step => looking([
  { line: 'rv_s102_voice_echo', want: 'echo', found: 'rv_s102_voiced_echo', things: [['reply', 'reply'], ['silent', 'silent'], ['echo', 'echo']],
    say: V('Tiểu Mãn gọi qua sông. Nghe xem cái gì vọng về?', 'Xiaoman calls over the river. What comes back?'),
    no: { reply: V('Vẫn đúng câu ấy, đúng giọng ấy. Nếu là người khác, họ đã nói câu khác!', 'The very same words in the very same voice. Somebody else would say something else!'), silent: V('Có tiếng đấy chứ, tới hai lần! Nhưng là tiếng của ai?', 'There was a sound, and twice! But whose voice was it?') },
    said: V('Đúng! Chỉ là tiếng vọng. Đừng đóng dấu vội, gọi lần nữa!', 'Right! Only an echo. Do not stamp it yet, and call again!') },
  { line: 'rv_s102_voice_reply', want: 'reply', found: 'rv_s102_voiced_reply', things: [['reply', 'reply'], ['echo', 'echo'], ['first', 'first']],
    say: V('Tiểu Mãn gọi lần nữa. Lần này cái gì vọng về?', 'Xiaoman calls once more. What comes back this time?'),
    no: { echo: V('Tiếng vọng chỉ biết lặp lại. Câu sau là câu mới: 听见了!', 'An echo can only repeat. But then came something new: 听见了!'), first: V('Tiểu Mãn hỏi trước, bên kia mới đáp. Nghe lại thứ tự nhé!', 'Xiaoman asked first, and then they answered. Mind the order!') },
    said: V('Đúng! Có người thật bên kia. Suỵt, chưa ai gọi mà…', 'Right! There is somebody over there. Hush, nobody has called yet…') },
  { line: 'rv_s102_voice_first', want: 'first', found: 'rv_s102_voiced_first', things: [['echo', 'echo'], ['first', 'first'], ['reply', 'reply']],
    say: V('Bến đang im lặng. Bỗng có tiếng. Đây là gì?', 'The dock is quiet, and then there is a voice. What is it?'),
    no: { echo: V('Có ai gọi gì đâu mà vọng! Tiếng này tự nó bay qua sông.', 'Nobody called, so what should echo? This voice came over by itself.'), reply: V('Trả lời thì phải có câu hỏi. Lần này chẳng ai hỏi cả!', 'An answer needs a question. This time nobody had asked!') } },
], { name: () => VOICE, label: V('Tiếng ấy từ đâu?', 'Whose voice is it?'), button: V('Cái này', 'This one'), next: 'rv_s102c_pig',
  after: V('Tiếng vọng lặp lại, người thật nói điều mới. Biên nhận này đóng dấu được rồi!', 'An echo repeats, and a person says something new. This receipt can be stamped!') });

const THREE: Record<string, Step> = {
  rv_s102c_intro: night(halves(tell({
    who: 'villager', name: () => XIAO, line: () => 'rv_s102_nearly', next: 'rv_s102c_teach1', watch: ROOM,
    enter: () => { fresh(); show(own('leftlamp'), -2.4, -3, 1); xiao(.1, -2.6, { r: -.2, mood: 'wave' }); man(1.8, -2.6, { r: -.4 }); place(4.9, .7); },
    text: () => V('Bờ bên kia vẫn tối om. Đã hẹn đúng tám giờ thì cùng thắp đèn. Bác lái đò nhìn đồng hồ, không giục ai cả.', 'The other bank is dark. Both sides have agreed to light their lamps at eight sharp. The ferryman looks at the clock, and hurries nobody.'),
  })), LEFT),
  rv_s102c_teach1: night(teach({
    who: 'sandy', next: 'rv_s102c_signs',
    list: [
      { ch: '流', word: '流行', only: PARTS.流, say: V('氵 nước có sẵn. Viết phần bên phải: 流, chảy. 流 + 行 đi: chảy khắp nơi, THỊNH HÀNH!', '氵, water, is there. Write the right side: 流, to flow. 流 + 行, to go: it gets round, POPULAR!'), does: alone('song') },
      { ch: '闹', word: '热闹', only: PARTS.闹, say: V('门 cánh cửa có sẵn. Viết 市 cái chợ bên trong: 闹, ồn. 热 nóng + 闹: NHỘN NHỊP!', '门, a gate, is there. Write 市, a market, inside: 闹, noisy. 热, hot, + 闹: LIVELY!'), does: alone('market') },
      { ch: '整', word: '整', only: PARTS.整, say: V('Phần trên có sẵn. Viết 正 ngay ngắn ở dưới: 整, không thừa không thiếu, ĐÚNG!', 'The top is there. Write 正, straight, below: 整, not more and not less, SHARP!'), does: alone('train') },
    ],
    after: V('八点整 là đúng tám giờ. 整条街 là cả con phố.', '八点整 is eight sharp. 整条街 is the whole street.'),
  }), LEFT),
  rv_s102c_signs: night(impostor({
    who: 'sandy', words: ['流行', '热闹', '整', '饼干', '密码', '零食'], next: 'rv_s102c_hear1',
    say: V('Bát Giới dán nhãn cho chợ đêm, mỗi lượt sai một cái. Cái nào?', 'Pigsy has labelled the night market, and each time one is wrong. Which one?'),
    after: V('Nhãn đúng hết rồi. Giờ nghe nhé!', 'All the labels are right. Now listen!'),
    rounds: [
      { said: V('Đúng! Tám giờ không lệch một phút: 整. Thêm lượt nữa.', 'Right! Eight, to the minute: 整. Once more.'), stands: [
        { hz: '流行', under: thing(own('song'), .9), no: V('Bài hát ai cũng thích: 流行 đúng rồi.', 'Everybody loves the song: 流行 is right.'), words: ['流行'] },
        { hz: '热闹', under: thing(own('market'), .9), no: V('Chợ đêm chen chân: 热闹 đúng rồi.', 'A crowd at the night market: 热闹 is right.'), words: ['热闹'] },
        { hz: '密码', under: thing(own('train'), .9), lies: true, truth: '整', words: ['密码', '整'] },
      ] },
      { said: V('Đúng! Đông vui thế kia là 热闹. Lượt cuối.', 'Right! Such a merry crowd is 热闹. Last one.'), stands: [
        { hz: '零食', under: thing(own('market'), .9), lies: true, truth: '热闹', words: ['零食', '热闹'] },
        { hz: '整', under: thing(own('train'), .9), no: V('Kim dài chỉ số mười hai: 整 đúng rồi.', 'The long hand is on twelve: 整 is right.'), words: ['整'] },
        { hz: '流行', under: thing(own('song'), .9), no: V('Tim bay đầy trời: 流行 đúng rồi.', 'Hearts all over the place: 流行 is right.'), words: ['流行'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '整', under: thing(own('train'), .9), no: V('Đúng tám giờ tàu chạy: 整 đúng rồi.', 'The train leaves at eight sharp: 整 is right.'), words: ['整'] },
        { hz: '饼干', under: thing(own('song'), .9), lies: true, truth: '流行', words: ['饼干', '流行'] },
        { hz: '热闹', under: thing(own('market'), .9), no: V('Đèn lồng, gian hàng, tiếng cười: 热闹 đúng rồi.', 'Lanterns, stalls and laughter: 热闹 is right.'), words: ['热闹'] },
      ] },
    ],
  }), LEFT),
  rv_s102c_hear1: night(heard(MAN, hearFour({
    row: FOUR_C, calls: CALLS_C, next: 'rv_s102c_ink1', name: () => MAN, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Bác lái đò kể về chợ đêm ngày xưa. Nghe rồi tới đúng hình!', 'The ferryman remembers the night market of old. Listen, and go to the right picture!'),
    after: V('Ba câu, bạn nghe đúng cả ba!', 'Three lines, and you heard all three!'),
  })), LEFT),
  rv_s102c_ink1: night(mend({
    who: 'tripitaka', words: ['流行', '热闹', '整'], trace: true, hide: true, next: 'rv_s102c_teach2',
    get only() { return { 流: PARTS.流, 闹: PARTS.闹, 整: PARTS.整 }; },
    holes: [
      { hz: '流行', at: 0, caption: V('thịnh hành', 'popular'), line: '流行' },
      { hz: '热闹', at: 1, caption: V('nhộn nhịp', 'lively'), line: '热闹' },
      { hz: '整', at: 0, caption: V('đúng (giờ)', 'sharp'), line: '整' },
    ],
    say: i => [V('Bảng chợ đêm mờ hết chữ! “THỊNH HÀNH”: chữ đầu, 流.', 'The signs of the night market have faded! “POPULAR”: the first character, 流.'), V('“NHỘN NHỊP”: chữ cuối, 闹.', '“LIVELY”: the last character, 闹.'), V('“ĐÚNG GIỜ”, một chữ: 整.', '“SHARP”, one character: 整.')][i],
    after: V('Bảng sáng lại rồi. Còn ba từ nữa, để gửi sang bờ kia.', 'The signs are bright again. Three more words, to send across the river.'),
  }), LEFT),
  rv_s102c_teach2: night(teach({
    who: 'tripitaka', next: 'rv_s102c_read',
    list: [
      { ch: '个', word: '整个', say: V('人 người ở trên, một nét dọc ở dưới: 个, cái. 整 + 个: TOÀN BỘ!', '人, a person, with one stroke down below: 个, one of a thing. 整 + 个: the WHOLE of it!'), does: alone('room') },
      { ch: '快', word: '愉快', only: PARTS.快, say: V('忄 trái tim có sẵn. Viết phần bên phải: 快, nhanh và vui. 愉 + 快: VUI VẺ!', '忄, the heart, is there. Write the right side: 快, quick and glad. 愉 + 快: HAPPY!'), does: alone('weekend') },
      { ch: '次', word: '再次', only: PARTS.次, say: V('冫 có sẵn. Viết 欠 bên phải: 次, lần. 再 lại + 次: LẦN NỮA!', '冫 is there. Write 欠 on the right: 次, a time. 再, again, + 次: ONCE MORE!'), does: alone('again') },
    ],
    after: V('整个 đứng trước một thứ: 整个房间, 整个晚上.', '整个 stands before a thing: 整个房间, 整个晚上.'),
  }), LEFT),
  rv_s102c_read: night(readTo({
    who: 'sandy', name: V('Thiệp thả trên sông', 'Cards on the water'), label: GO, button: HERE, words: ['整个', '愉快', '再次'], row: SPOTS_C, next: 'rv_s102c_hear2',
    say: V('Ba tấm thiệp trôi vào bến. Đọc từng tấm: nó nói về hình nào?', 'Three cards have drifted to the dock. Read each one: which picture is it about?'),
    after: V('Ba tấm thiệp, và nét chữ không phải của máy!', 'Three cards, and no machine has such a handwriting!'),
    notices: [
      { line: 'rv_s102_room', words: ['整个'], need: 'room', meant: LINE_C.room, said: V('Đúng: sạch cả phòng! Tấm tiếp theo.', 'Right: the whole room is clean! Next card.') },
      { line: 'rv_s102_again', words: ['再次'], need: 'again', meant: LINE_C.again, said: V('Đúng: lại giúp lần nữa! Còn một tấm.', 'Right: a second time! One left.') },
      { line: 'rv_s102_weekend', words: ['愉快'], need: 'weekend', meant: LINE_C.weekend, said: V('', '') },
    ],
  }), LEFT),
  rv_s102c_hear2: night(heard(XIAO, hearFour({
    row: SPOTS_C, calls: SPOT_CALLS_C, next: 'rv_s102c_say', name: () => XIAO, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Tiểu Mãn đọc thiệp cho bờ kia cùng nghe. Nghe rồi tới đúng hình!', 'Xiaoman reads the cards out over the water. Listen, and go to the right picture!'),
    after: V('Đồng hồ sắp điểm tám giờ. Chuẩn bị nhé!', 'The clock is about to strike eight. Get ready!'),
  })), LEFT),
  rv_s102c_say: night(counted(() => { turnC = 0; }, errands(beside(askC), {
    who: 'wukong', words: ['整', '请', '灯', '街', '热闹', '再次', '叫', '名字'], whole: true, next: 'rv_s102c_ink2',
    after: V('Tám giờ đúng, cả phố sáng đèn, và có người gọi tên bạn.', 'Eight sharp, a whole street of lamps, and somebody calls your name.'), rounds: ASKS_C,
  })), LEFT),
  rv_s102c_ink2: night(mend({
    who: 'tripitaka', words: ['整个', '愉快', '再次', '流行'], hide: true, next: 'rv_s102c_gaps',
    get only() { return { 快: PARTS.快, 次: PARTS.次, 流: PARTS.流 }; },
    holes: [
      { hz: '整个', at: 1, caption: V('toàn bộ', 'the whole'), line: '整个' },
      { hz: '愉快', at: 1, caption: V('vui vẻ', 'happy'), line: '愉快' },
      { hz: '再次', at: 1, caption: V('lần nữa', 'once more'), line: '再次' },
      { hz: '流行', at: 0, caption: V('thịnh hành', 'popular'), line: '流行' },
    ],
    say: i => [V('Viết thiệp trả lời bờ kia! “TOÀN BỘ”: chữ cuối, 个.', 'Write back to the other bank! “THE WHOLE”: the last character, 个.'), V('“VUI VẺ”: chữ cuối, 快.', '“HAPPY”: the last character, 快.'), V('“LẦN NỮA”: chữ cuối, 次.', '“ONCE MORE”: the last character, 次.'), V('“THỊNH HÀNH”: chữ đầu, 流.', '“POPULAR”: the first character, 流.')][i],
    after: V('Tấm thiệp gấp thành thuyền, trôi sang bờ bên kia.', 'The card is folded into a boat, and drifts across.'),
  }), LIT),
  rv_s102c_gaps: night(finishing(GAPS_C, {
    who: 'sandy', name: () => V('Thư từ bờ kia', 'Notes from over there'), label: V('Chữ nào còn thiếu?', 'Which word is missing?'), words: ['流行', '整', '整个', '再次'], next: 'rv_s102c_sort', ask: V('Chọn chữ còn thiếu!', 'Choose the missing word!'), size: .95, from: .45,
    after: V('Đọc được hết rồi. Nghe này, bên kia đang gọi!', 'You can read them all. And listen, they are calling!'),
  }), LIT),
  rv_s102c_sort: night(heard(VOICE, filling(WHOLES, SHOUTS, {
    label: V('Một giờ, hay cả con phố?', 'One hour, or a whole street?'), words: ['整', '整个'], next: 'rv_s102c_voice', button: V('Chỗ này', 'This one'), slip: own('moonbooth'),
    say: V('Tiếng gọi bay qua sông, câu nào cũng có 整. Nghe rồi chọn đúng tranh!', 'Calls fly over the river, and there is a 整 in each. Listen, and find the picture!'),
    oops: V('Chưa đúng, quầy vé lại hiện trăng giấy. Nghe lại nhé.', 'Not that one, and there is a paper moon in the booth again. Listen once more.'), after: V('Đúng giờ, cả phố, cả đêm. Còn nửa con phố thì chẳng ai nhắc!', 'An exact hour, a whole street, a whole night. And nobody spoke of half a street!'),
  })), LIT),
  rv_s102c_voice: night(voices(), LIT),
  rv_s102c_pig: night(readable(lies({
    words: ['热闹', '再次', '愉快', '整'], next: 'rv_s102c_film',
    say: V('Bát Giới hét sang bờ kia. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy shouts across the river. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới: “祝你们愉快! Có gì ăn không?” Bờ kia cười: 有!', 'Pigsy: “祝你们愉快! Is there anything to eat?” And they laugh over there: 有!'),
    rounds: [
      { line: lineOf('rv_s102_market'), honest: true, words: ['热闹'], no: V('Gian hàng, đèn lồng, người chen nhau: 夜市非常热闹 nói đúng!', 'Stalls, lanterns and a crowd: 夜市非常热闹 is true!'), scene: () => show(own('market'), 1.4, .1, .95) },
      { line: lineOf('rv_s102_again'), honest: false, words: ['再次'], no: V('Đây là tàu và đồng hồ tám giờ, có ai khiêng hộp đâu!', 'That is a train under a clock, and nobody carries a box!'), scene: () => show(own('train'), 1.4, .1, .95) },
      { line: lineOf('rv_s102_train'), honest: true, words: ['整'], no: V('Kim đúng số tám, tàu lăn bánh: 八点整出发 nói đúng!', 'The clock says eight, and the train leaves: 八点整出发 is true!'), scene: () => show(own('train'), 1.4, .1, .95) },
      { line: lineOf('rv_s102_weekend'), honest: false, words: ['愉快'], no: V('Đây là căn phòng vừa dọn xong, đâu có bóng bay trên cỏ!', 'That is a room that was just cleaned, with no balloons on the grass!'), scene: () => show(own('room'), 1.4, .1, .95) },
    ],
  })), LIT),
  rv_s102c_film: night(halves(tell({
    who: 'villager', name: () => XIAO, line: () => 'rv_s102_last', next: 'rv_s102c_end', watch: ROOM,
    enter: () => { fresh(); show(own('fishline'), -2.3, -2.9, 1.1); xiao(.1, -2.6, { r: -.2, mood: 'wave' }); man(1.8, -2.6, { r: -.5, mood: 'cheer' }); place(4.9, .7); },
    text: () => V('Mỗi lồng đèn có người đáp thả một con cá sáng xuống nước. Đàn cá nối đuôi nhau bơi ngược dòng, về phía cái giếng.', 'Every lantern that was answered casts a fish of light on the water. One behind another, they swim upstream, back to the well.'),
  })), LIT),
  rv_s102c_end: night({
    who: 'wukong', read: true, apart: true, next: 'rv_s103a_intro', watch: () => ROOM, card: () => wonCard(NIGHT_C, g),
    buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('rv_s102a_intro') }],
    enter: () => { show(own('slip'), -2.4, -3.2, 1); xiao(-.1, -2.7, { r: .2, mood: 'cheer' }); man(1.8, -2.6, { r: -.4, mood: 'cheer' }); place(4.9, .6); tomorrow(...NIGHT_C); sfx.win(); },
    say: V('还有一封信没有回答: còn một phiếu chưa ai xác nhận, và nó đề tên bạn. Chơi lại chặng này, hay nghỉ ở đây?', '还有一封信没有回答: one slip is still unconfirmed, and it is addressed to you. Play this stage again, or rest here?'),
  }, LIT),
};

for (const [steps, from] of [[ONE, 'rv_s102a_intro'], [TWO, 'rv_s102b_intro'], [THREE, 'rv_s102c_intro']] as const) onMeadow(steps, from, V('Đèn lồng ca đêm', 'Lanterns on the night shift'));
