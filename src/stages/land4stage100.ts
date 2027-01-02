// A hundred voices (design/stage-100-plan.md): Stage 100, the forty-seventh of Land 4 (HSK 4).
// Chapter 100A reads the plan with two roads to a public meeting, chapter 100B hears the last speaker, who came over the bridge, and chapter 100C chooses a representative by a vote and stamps the plan.
// 为 is said wéi here (hsk4_0767), to serve as. 为 as wèi, for (hsk3_0373), keeps its own record. The last speaker is not on the square before chapter 100B, also after a reload.
import { sfx, say } from '../audio';
import { lineOf } from '../content/content';
import { PARTS, wonCard } from '../play/cards';
import { mend } from '../play/mend';
import { order as errands, type Errand } from '../play/order';
import { V, g, solved, to, type Step, type Target } from '../play/play';
import { SQUARE, meeting, voice, type VoiceName as Name } from '../world/hundredvoices';
import { clearCloth, showScene, type Guest } from '../world/picnic';
import { burst, clearProps } from '../world/scene';
import { fresh, impostor, lies, poof, show, teach } from './feast';
import { counted, one, readTo, told } from './journey';
import { finishing, type Scene } from './land3stage39';
import { filling, type Spot, type Told } from './land3stage47';
import { beside, readable } from './lost';
import { hour, later, onMeadow, place, put, tell, tomorrow } from './picnic';
import { halves } from './school';
import { ROOM, shine, thing } from './shop';
import { FOUR, hearFour, type Call, type Row } from './stop';

/** 为 said wéi, to serve as: the second entry of its character (Book.key). The first one is wèi, for. */
export const SERVE = '为:hsk4_0767';
/** The new words of the three chapters (20 HSK 4 entries). */
export const VOICES_A = ['各位', '表示', '指', '指出', '并且', '并', '而'];
export const VOICES_B = ['连', '甚至', '尤其', '更加', '十分', '大大', '于是'];
export const VOICES_C = ['多么', '吃惊', '竟然', '进行', '通过', SERVE];

type Both = ReturnType<typeof V>;
const CHAIR = V('Chủ tọa', 'The chair'), LAST = V('Người nói cuối cùng', 'The last speaker'), GIRL = V('Tiểu Mãn', 'Xiaoman'), RADIO = V('Đài Làng Tiếng Vọng', 'Echo Village Radio');

/** On the square of the meeting. late: the last speaker is still on the bridge. night: it is dark, and the lamps are lit. In between it grows dark. */
const square = (s: Step, late = false, night = false): Step => { const { enter } = s; return Object.assign(s, { enter: () => { showScene(SQUARE); Object.assign(meeting, { late, night }); hour(late ? .34 : night ? -.22 : .02); enter?.(); } }); };
/** The third chapter is held in the evening. */
const evening = (s: Step): Step => square(s, false, true);
/** Somebody else than the one who stands there is heard. */
const heard = (who: Both, s: Step): Step => Object.assign(s, { name: () => who });
type Put = (x: number, z: number, more?: Partial<Guest>) => void;
const chair: Put = (x, z, more = {}) => put('principal', x, z, more), last: Put = (x, z, more = {}) => put('postlady', x, z, more), xiao: Put = (x, z, more = {}) => put('likeness', x, z, more), pig: Put = (x, z, more = {}) => put('pigsy', x, z, more);
const see = (what: Name, x: number, z: number, size = 1): void => show(voice(what), x, z, size);
/** Shows one thing alone while a character is taught. */
const alone = (what: Name, size = 1.05) => (): void => { clearCloth(); see(what, 0, -2, size); shine(); };
/** What a chapter's orders do: the chair is glad when it is right, and two puppets grab one microphone when it is not. */
const acts = (turn: () => number, good: readonly Name[], host: Put = chair) => (right: boolean): void => {
  clearCloth(); if (right) host(-1.6, .3, { r: .4, mood: 'cheer' }); else pig(-1.5, .3, { r: .3, mood: 'sad' });
  see(right ? good[turn()] : 'mixup', 1.2, 0, .9); poof(right);
};
const pic = (i: number, what: Name, vi: string, en: string): Row[string] => one(i, voice(what), vi, en, .9);
/** A paper seat with a question mark stands among the things to listen for: nobody speaks of it. */
const spare = (i: number): Row[string] => pic(i, 'spare', 'Cái ghế giấy có dấu hỏi. Không ai nhắc tới nó.', 'A paper seat with a question mark. Nobody spoke of it.');
const under = (what: Name): ReturnType<typeof thing> => thing(voice(what), .9);
const FIND = V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), THIS = V('Hình này', 'This one'), MORE = V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.');
const GO = V('Đọc rồi tới đúng hình', 'Read and go there'), HERE = V('Đặt ở đây', 'Put it here'), HOLE = V('Chữ nào còn thiếu?', 'Which word is missing?'), CHOOSE = V('Chọn chữ còn thiếu!', 'Choose the missing word!');
const GOLD = [0xffc23a, 0xfff1cf, 0xff8a2a];

/** A step that asks for no word, so it counts for none. A board without a no is a good answer, and then says what is heard after it. */
const chosen = (o: Pick<Step, 'label' | 'next' | 'say' | 'after'> & { line: string; who?: Both; host?: Put; button: Both; boards: readonly { k: string; what: Name; no?: Both; then?: string; button?: Both }[] }): Step => {
  const X = (i: number): number => (i - (o.boards.length - 1) / 2) * 2.8;
  return {
    who: 'villager', name: () => o.who ?? CHAIR, label: o.label, next: o.next, apart: true, hear: true, watch: () => FOUR, say: o.say, after: o.after,
    get line() { return lineOf(o.line); },
    enter: () => { clearCloth(); clearProps(); o.boards.forEach((b, i) => see(b.what, X(i), -.7, .92)); place(2.8, 4.8); },
    go: (): Target[] => o.boards.map(({ k, what, no, then, button }, i): Target => ({ x: X(i), z: 1.1, reach: 1.3, y: 3.4, id: k, button: button ?? o.button, ...no ? { no }
      : { act: () => { clearCloth(); see(what, 0, -1.9, 1.1); (o.host ?? chair)(-3.4, -1.3, { r: .4, mood: 'cheer' }); burst(0, 2, -1.2, 34, GOLD); solved(lineOf(then!)); } } })),
  };
};
/** Three groups of words, two of each, and what a wrong one means. */
type Pair = readonly [zh: string, vi: string, en: string];
type Order = { slots: readonly (readonly [Pair, Pair])[]; about: string[]; line: string; say: Both; said?: Both; no: Both[]; vi: (a: string, b: string, c: string) => string; en: (a: string, b: string, c: string) => string };
/** The first of each pair is right. The second stands first in the list in every other slot, so that the place gives nothing away. */
const asks = (list: readonly Order[], does: (right: boolean) => void): Errand[] => list.map((o, n): Errand => {
  const want = o.slots.map(s => s[0][0]), word = (got: string[], i: number): Pair => o.slots[i].find(p => p[0] === got[i])!;
  return { slots: o.slots.map((s, i) => ((i + n) % 2 ? [s[1][0], s[0][0]] : [s[0][0], s[1][0]])), want, about: o.about, line: lineOf(o.line), does: (_, right) => does(right), say: o.say, ...o.said ? { said: o.said } : {},
    gag: got => { const [a, b, c] = [0, 1, 2].map(i => word(got, i)); return told(got.join(''), o.vi(a[1], b[1], c[1]), o.en(a[2], b[2], c[2]), o.no, got, want); } };
});
type Stand = Parameters<typeof impostor>[0]['rounds'][number]['stands'][number];
/** The signs are short phrases, as most of these words mean nothing alone. word: the new word in it. */
const good = (hz: string, word: string, what: Name, vi: string, en: string): Stand => ({ hz, under: under(what), no: V(vi, en), words: [word] });
const bad = (hz: string, word: string, what: Name, truth: string, line: string): Stand => ({ hz, under: under(what), lies: true, truth, said: lineOf(`rv_s100_${line}`), words: [word] });
const call = (need: string, word: string, meant: Both, key = need): Call => ({ need, words: [word], short: `rv_s100_${key}`, full: `rv_s100_${key}_not`, meant });
/** One of Pigsy's sentences beside a picture. */
const claim = (key: string, honest: boolean, word: string, what: Name, vi: string, en: string): Parameters<typeof lies>[0]['rounds'][number] => ({ line: lineOf(`rv_s100_${key}`), honest, words: [word], no: V(vi, en), scene: () => see(what, 1.4, .1, .95) });

// ---- Chapter 100A: Point to the clause ----------------------------------------------------------------------------------------------------------
const FOUR_A: Row = {
  marks: pic(0, 'marks', 'Bài văn có hai chỗ khoanh đỏ: 指出了错误.', 'An essay with two red rings: 指出了错误.'),
  welcome: pic(1, 'welcome', 'Người dang tay chào khách trước thành phố: 欢迎各位.', 'Open arms and guests before a city: 欢迎各位.'),
  map: pic(2, 'map', 'Ngón tay đặt lên bản đồ, ngay chữ 车站: 指着地图.', 'A finger on the map, right at 车站: 指着地图.'),
  agree: pic(3, 'agree', 'Một ý hay, bốn cánh tay giơ lên: 表示同意.', 'One bright idea, and four raised hands: 表示同意.'),
};
const LINE_A = {
  welcome: V('欢迎各位朋友来到我们的城市: chào CÁC VỊ.', '欢迎各位朋友来到我们的城市: welcome, EVERYONE.'),
  agree: V('大家都表示同意这个办法: ai cũng BÀY TỎ đồng ý.', '大家都表示同意这个办法: they all EXPRESS agreement.'),
  map: V('她指着地图告诉我车站的位置: CHỈ vào bản đồ.', '她指着地图告诉我车站的位置: she POINTS at the map.'),
  marks: V('老师指出了我作文里的错误: CHỈ RA lỗi sai.', '老师指出了我作文里的错误: the teacher POINTED OUT mistakes.'),
  cheap: V('这家店的东西便宜并且好吃: rẻ, HƠN NỮA còn ngon.', '这家店的东西便宜并且好吃: cheap, AND tasty too.'),
  easy: V('这个问题其实并不难: HOÀN TOÀN không khó.', '这个问题其实并不难: NOT difficult AT ALL.'),
  simple: V('这个办法简单而有效: đơn giản MÀ hiệu quả.', '这个办法简单而有效: simple AND effective.'),
};
const CALLS_A: Call[] = [call('map', '指', LINE_A.map), call('agree', '表示', LINE_A.agree), call('marks', '指出', LINE_A.marks), call('welcome', '各位', LINE_A.welcome)];
const JOINS: Row = {
  easy: pic(0, 'easy', '1 + 1 = 2, em bé cười: 并不难.', '1 + 1 = 2, and a smile: 并不难.'),
  spare: spare(1),
  simple: pic(2, 'simple', 'Một cái nút bịt ống nước, xô khô ráo: 简单而有效.', 'One plug in the pipe, and a dry bucket: 简单而有效.'),
  cheap: pic(3, 'cheap', 'Bát mì nóng chỉ ¥2, khách giơ ngón cái: 便宜并且好吃.', 'A hot bowl for only ¥2, and a thumb up: 便宜并且好吃.'),
};
const JOIN_CALLS: Call[] = [call('simple', '而', LINE_A.simple), call('cheap', '并且', LINE_A.cheap), call('easy', '并', LINE_A.easy)];

let turnA = 0;
const askA = (): void => { chair(-3.6, .2, { r: .4, mood: turnA === 0 ? 'wave' : '' }); see('report', 3.6, -.3, .7); };
const doA = acts(() => turnA, ['welcome', 'agree', 'lday']);
const ASKS_A = asks([
  { slots: [[['各位朋友', 'Thưa các bạn', 'Friends'], ['各位西瓜', 'Thưa các quả dưa hấu', 'Dear watermelons']], [['请坐在', 'mời ngồi', 'please sit'], ['请睡在', 'mời ngủ', 'please sleep']], [['椅子上', 'trên ghế', 'on the chairs'], ['桌子下', 'dưới gầm bàn', 'under the table']]], about: ['各位', '朋友', '坐', '椅子'], line: 'rv_s100_ask_seat',
    say: V('Mọi người đang đứng chen nhau. Nói: THƯA CÁC BẠN, MỜI NGỒI TRÊN GHẾ.', 'Everybody stands in a crowd. Say: FRIENDS, PLEASE SIT ON THE CHAIRS.'), said: V('Đúng! Chín mươi chín cái ghế đã có người. Giờ nói về kế hoạch.', 'Right! Ninety-nine seats are taken. Now about the plan.'),
    vi: (a, b, c) => `${a}, ${b} ${c}.`, en: (a, b, c) => `${a}, ${b} ${c}.`,
    no: [V('Một hàng dưa hấu lăn vào hàng ghế đầu. CÁC BẠN là 各位朋友.', 'A row of melons rolls into the front seats. FRIENDS are 各位朋友.'), V('Cả quảng trường ngáy vang. NGỒI là 坐.', 'The whole square begins to snore. To SIT is 坐.'), V('Chỉ còn thấy những đôi giày thò ra. TRÊN GHẾ là 椅子上.', 'Only shoes stick out from below. ON THE CHAIRS is 椅子上.')] },
  { slots: [[['大家', 'Mọi người', 'Everybody'], ['小鸟', 'Con chim nhỏ', 'The little bird']], [['都表示', 'đều bày tỏ', 'expresses'], ['都忘了', 'đều quên', 'forgets']], [['同意', 'sự đồng ý', 'agreement'], ['名字', 'cái tên', 'the name']]], about: ['大家', '都', '表示', '同意'], line: 'rv_s100_ask_agree',
    say: V('Tay giơ kín quảng trường. Nói: MỌI NGƯỜI ĐỀU BÀY TỎ ĐỒNG Ý.', 'Hands go up all over the square. Say: EVERYBODY EXPRESSES AGREEMENT.'), said: V('Đúng! Nhưng có người sợ đường xa.', 'Right! But somebody fears a long road.'),
    vi: (a, b, c) => `${a} ${b} ${c}.`, en: (a, b, c) => `${a} ${b} ${c}.`,
    no: [V('Con chim giơ cánh rồi bay mất. MỌI NGƯỜI là 大家.', 'The bird lifts a wing, and is gone. EVERYBODY is 大家.'), V('Ai nấy gãi đầu nhìn nhau. BÀY TỎ là 表示.', 'They all scratch their heads. To EXPRESS is 表示.'), V('Một trăm người đọc tên mình cùng lúc. ĐỒNG Ý là 同意.', 'A hundred people say their names at once. To AGREE is 同意.')] },
  { slots: [[['这条路', 'Con đường này', 'This road'], ['这条鱼', 'Con cá này', 'This fish']], [['并不', 'hoàn toàn không', 'is not at all'], ['非常', 'vô cùng', 'is extremely']], [['远', 'xa', 'far'], ['饿', 'đói', 'hungry']]], about: ['这', '路', '并', '不', '远'], line: 'rv_s100_ask_far',
    say: V('Trấn an họ. Nói: CON ĐƯỜNG NÀY HOÀN TOÀN KHÔNG XA.', 'Calm them down. Say: THIS ROAD IS NOT FAR AT ALL.'),
    vi: (a, b, c) => `${a} ${b} ${c}.`, en: (a, b, c) => `${a} ${b} ${c}.`,
    no: [V('Con cá trong chậu ngẩng lên. CON ĐƯỜNG là 路.', 'The fish in the bowl looks up. A ROAD is 路.'), V('Hàng ghế đầu xách túi định về. HOÀN TOÀN KHÔNG là 并不.', 'The front row picks up its bags to go home. NOT AT ALL is 并不.'), V('Bát Giới rải bánh mì cho con đường ăn. XA là 远.', 'Pigsy feeds the road some bread. FAR is 远.')] },
], right => { doA(right); if (right) turnA++; });

/** 并且 joins two good things, 并 stands before 不, and 而 ties two short words. The wrong join makes two puppets share a microphone. */
const APART: Scene[] = [
  { strip: voice('cheap'), start: '便宜□好吃。', want: '并且', signs: ['并', '并且', '指'], line: 'rv_s100_cheap', words: ['并且'], about: V('Rẻ, mà lại còn ngon.', 'Cheap, and tasty on top of it.'), said: V('Đúng: nối hai điều thì dùng 并且. Câu tiếp theo.', 'Right: 并且 joins two things. Next one.'),
    oops: { 并: [voice('mixup'), V('Hai con rối giành một micrô! Ở đây 并 đứng trước 不. Nối hai điều: 并且!', 'Two puppets grab one microphone! Here 并 belongs before 不. To join two things: 并且!')], 指: [voice('map'), V('指 là chỉ tay. Cần từ nối HƠN NỮA: 并且!', '指 is to point. What is missing joins them, AND ALSO: 并且!')] } },
  { strip: voice('easy'), start: '其实□不难。', want: '并', signs: ['并且', '而', '并'], line: 'rv_s100_easy', words: ['并'], about: V('Tưởng khó, hóa ra không hề khó.', 'It looked hard, and it is not at all.'), said: V('Đúng: 并 làm chữ 不 mạnh hơn. Câu cuối.', 'Right: 并 makes 不 stronger. Last one.'),
    oops: { 并且: [voice('mixup'), V('Hai con rối lại giành micrô! Không có gì để nối. HOÀN TOÀN không: 并不!', 'The puppets grab one microphone again! There is nothing to join. NOT AT ALL: 并不!')], 而: [voice('simple'), V('而 nối hai tính chất. Trước 不 để nhấn mạnh: 并!', '而 ties two qualities together. To stress 不, put 并 before it!')] } },
  { strip: voice('simple'), start: '简单□有效。', want: '而', signs: ['而', '各位', '指出'], line: 'rv_s100_simple', words: ['而'], about: V('Một cái nút là hết rò nước.', 'One plug, and the leak is gone.'), said: V('', ''),
    oops: { 各位: [voice('welcome'), V('各位 là lời chào mọi người. Nối hai tính chất ngắn: 而!', '各位 greets a crowd. To tie two short qualities together: 而!')], 指出: [voice('marks'), V('指出 là chỉ ra. Đơn giản MÀ hiệu quả: 而!', '指出 is to point out. Simple AND effective: 而!')] } },
];

const CLAUSES: Spot<'bridge' | 'night' | 'door' | 'day'>[] = [
  { k: 'door', x: -4.2, open: voice('qdoor'), full: voice('ldoor'), is: V('Dòng này: cửa nhà.', 'This line: the door.') },
  { k: 'day', x: -1.4, open: voice('qday'), full: voice('lday'), is: V('Dòng này: đường nhỏ ban ngày.', 'This line: the small road by day.') },
  { k: 'bridge', x: 1.4, open: voice('qbridge'), full: voice('lbridge'), is: V('Dòng này: cây cầu.', 'This line: the bridge.') },
  { k: 'night', x: 4.2, open: voice('qnight'), full: voice('lnight'), is: V('Dòng này: đường lớn buổi tối.', 'This line: the big road at night.') },
];
const POINTS: Told<'bridge' | 'night' | 'door' | 'day'>[] = [
  { need: 'day', key: 'rv_s100_to_day', words: ['表示'], meant: V('大家表示，白天走小路很快: mọi người CHO BIẾT đường nhỏ nhanh.', '大家表示，白天走小路很快: they SAY that the small road is quick.'), said: V('Đúng: đường nhỏ ban ngày! Dòng tiếp theo.', 'Right: the small road by day! Next line.') },
  { need: 'bridge', key: 'rv_s100_to_bridge', words: ['指'], meant: V('她指着地图上的桥: CHỈ vào cây cầu.', '她指着地图上的桥: she POINTS at the bridge.'), said: V('Đúng: cây cầu! Còn hai dòng.', 'Right: the bridge! Two lines left.') },
  { need: 'night', key: 'rv_s100_to_night', words: ['各位'], meant: V('各位朋友，晚上请走大路: CÁC BẠN, tối đi đường lớn.', '各位朋友，晚上请走大路: FRIENDS, take the big road at night.'), said: V('Đúng: đường lớn buổi tối! Dòng cuối.', 'Right: the big road at night! The last line.') },
  { need: 'door', key: 'rv_s100_to_door', words: ['指出'], meant: V('老师指出，信要送到门口: CHỈ RA rằng thư phải tới cửa.', '老师指出，信要送到门口: he POINTS OUT that letters go to the door.'), said: V('', '') },
];

const ONE: Record<string, Step> = {
  rv_s100a_intro: square(halves(tell({
    who: 'villager', name: () => CHAIR, line: () => 'rv_s100_open', next: 'rv_s100a_teach1', watch: ROOM,
    enter: () => { fresh(); see('report', -2.6, -3, .95); chair(.2, -2.6, { r: -.2, mood: 'wave' }); see('crossing', 2.6, -3, .95); place(4.9, .7); },
    text: () => V('Một trăm ghế giấy. Một cái còn trống.', 'A hundred paper seats. One is still empty.'),
  })), true),
  rv_s100a_teach1: square(teach({
    who: 'sandy', next: 'rv_s100a_signs',
    list: [
      { ch: '位', word: '各位', only: PARTS.位, say: V('亻 có sẵn. Viết 立 đứng bên phải: 位, một vị khách. 各 mỗi + 位: CÁC VỊ, THƯA MỌI NGƯỜI!', '亻 is there. Write 立, to stand, on the right: 位, a guest. 各, each, + 位: EVERYONE, ladies and gentlemen!'), does: alone('welcome') },
      { ch: '示', word: '表示', say: V('示: cho người ta thấy. 表 bên ngoài + 示: BÀY TỎ!', '示: to show. 表, the outside, + 示: to EXPRESS!'), does: alone('agree') },
      { ch: '指', word: '指', only: PARTS.指, say: V('扌 bàn tay có sẵn. Viết 旨 bên phải: 指, ngón tay, CHỈ vào!', '扌, a hand, is there. Write 旨 on the right: 指, a finger, to POINT!'), does: alone('map') },
      { ch: '出', word: '指出', say: V('出: ra. 指 chỉ + 出 ra: CHỈ RA một điều!', '出: out. 指, to point, + 出: to POINT OUT!'), does: alone('marks') },
    ],
    after: V('指 là chỉ tay. 指出 là nói ra điều người khác chưa thấy.', '指 needs a finger. 指出 says what others have not seen.'),
  }), true),
  rv_s100a_signs: square(impostor({
    who: 'sandy', words: ['各位', '表示', '指', '指出'], next: 'rv_s100a_hear1',
    say: V('Gió thổi lẫn các tấm biển, mỗi lượt có một tấm sai. Tấm nào?', 'The wind has muddled the signs, one of them wrong each time. Which one?'),
    after: V('Biển nào hình nấy. Giờ nghe báo cáo!', 'Every sign has its picture. Now hear the report!'),
    rounds: [
      { said: V('Đúng! Tay giơ lên đồng ý là 表示同意. Thêm lượt nữa.', 'Right! Raised hands: 表示同意. Once more.'), stands: [
        good('各位请进', '各位', 'welcome', 'Dang tay mời khách vào: 各位请进 đúng rồi.', 'Open arms for the guests: 各位请进 is right.'), bad('大家睡了', '表示', 'agree', '表示同意', 'agree'), good('指着地图', '指', 'map', 'Ngón tay trên bản đồ: 指着地图 đúng rồi.', 'A finger on the map: 指着地图 is right.')] },
      { said: V('Đúng! Khoanh đỏ chỗ sai là 指出错误. Lượt cuối.', 'Right! Red rings round what is wrong: 指出错误. Last one.'), stands: [
        bad('没有错误', '指出', 'marks', '指出错误', 'marks'), good('表示同意', '表示', 'agree', 'Bốn cánh tay giơ lên: 表示同意 đúng rồi.', 'Four raised hands: 表示同意 is right.'), good('各位请进', '各位', 'welcome', 'Khách tới trước thành phố: 各位请进 đúng rồi.', 'Guests before the city: 各位请进 is right.')] },
      { said: V('', ''), stands: [
        good('指出错误', '指出', 'marks', 'Hai chỗ khoanh đỏ: 指出错误 đúng rồi.', 'Two red rings: 指出错误 is right.'), good('表示同意', '表示', 'agree', 'Ai cũng giơ tay: 表示同意 đúng rồi.', 'Every hand is up: 表示同意 is right.'), bad('看着电视', '指', 'map', '指着地图', 'map')] },
    ],
  }), true),
  rv_s100a_hear1: square(heard(CHAIR, hearFour({
    row: FOUR_A, calls: CALLS_A, next: 'rv_s100a_ink1', name: () => CHAIR, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Chủ tọa thử loa. Nghe từng câu rồi tới đúng hình!', 'The chair tests the loudspeaker. Listen, and go to the right picture!'),
    after: V('Loa nghe rõ, câu nào hình nấy!', 'The loudspeaker works, and every line has its picture!'),
  })), true),
  rv_s100a_ink1: square(mend({
    who: 'tripitaka', words: ['各位', '表示', '指', '指出'], trace: true, hide: true, next: 'rv_s100a_teach2',
    get only() { return { 位: PARTS.位, 指: PARTS.指 }; },
    holes: [
      { hz: '各位', at: 1, caption: V('các vị, mọi người', 'everyone'), line: '各位' },
      { hz: '表示', at: 1, caption: V('bày tỏ', 'to express'), line: '表示' },
      { hz: '指', at: 0, caption: V('chỉ vào', 'to point'), line: '指' },
      { hz: '指出', at: 1, caption: V('chỉ ra', 'to point out'), line: '指出' },
    ],
    say: i => [V('Gió làm bong chữ trên giấy mời! “CÁC VỊ”: chữ cuối, 位.', 'The wind took letters off the invitations! “EVERYONE”: the last character, 位.'), V('“BÀY TỎ”: chữ cuối, 示.', '“TO EXPRESS”: the last character, 示.'), V('“CHỈ VÀO”: 指.', '“TO POINT”: 指.'), V('“CHỈ RA”: chữ cuối, 出.', '“TO POINT OUT”: the last character, 出.')][i],
    after: V('Giấy mời xong. Còn ba chữ nối câu!', 'The invitations are done. Three joining words are left!'),
  }), true),
  rv_s100a_teach2: square(teach({
    who: 'tripitaka', next: 'rv_s100a_read',
    list: [
      { ch: '且', word: '并且', say: V('且: lại còn. 并 cùng + 且: HƠN NỮA, nối hai điều!', '且: moreover. 并, together, + 且: AND ALSO, it joins two things!'), does: alone('cheap') },
      { ch: '并', word: '并', say: V('并: hai người đứng cạnh nhau. Đứng trước 不 thì nhấn mạnh: 并不, HOÀN TOÀN KHÔNG!', '并: two side by side. Before 不 it makes the no stronger: 并不, NOT AT ALL!'), does: alone('easy') },
      { ch: '而', word: '而', say: V('而: xưa vẽ chòm râu. Nay nối hai từ ngắn: đơn giản MÀ hiệu quả!', '而: once a picture of a beard. Now it ties short words together: simple AND effective!'), does: alone('simple') },
    ],
    after: V('便宜并且好吃, 并不难, 简单而有效: ba cách dùng khác nhau.', '便宜并且好吃, 并不难, 简单而有效: three different uses.'),
  }), true),
  rv_s100a_read: square(readTo({
    who: 'sandy', name: V('Ba dòng của kế hoạch', 'Three lines of the plan'), label: GO, button: HERE, words: ['并且', '并', '而'], row: JOINS, next: 'rv_s100a_hear2',
    say: V('Người đưa thư ghi ba nhận xét. Đọc từng dòng: nó nói về hình nào?', 'The couriers wrote three remarks. Read each one: which picture is it about?'),
    after: V('Dòng nào hình nấy!', 'Every line has its picture!'),
    notices: [
      { line: 'rv_s100_easy', words: ['并'], need: 'easy', meant: LINE_A.easy, said: V('Đúng: bài toán dễ! Dòng tiếp theo.', 'Right: the easy sum! Next line.') },
      { line: 'rv_s100_cheap', words: ['并且'], need: 'cheap', meant: LINE_A.cheap, said: V('Đúng: quán ăn rẻ! Còn một dòng.', 'Right: the cheap stall! One left.') },
      { line: 'rv_s100_simple', words: ['而'], need: 'simple', meant: LINE_A.simple, said: V('', '') },
    ],
  }), true),
  rv_s100a_hear2: square(heard(RADIO, hearFour({
    row: JOINS, calls: JOIN_CALLS, next: 'rv_s100a_say', name: () => RADIO, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Đài làng đọc lại ba dòng ấy. Không nhìn chữ, nghe rồi tới đúng hình!', 'The village radio reads those lines. No text this time: listen, and go to the right picture!'),
    after: V('Ba từ nối, nghe là phân biệt được!', 'Three joining words, and you can tell them apart by ear!'),
  })), true),
  rv_s100a_say: square(counted(() => { turnA = 0; }, errands(beside(askA), {
    who: 'wukong', words: ['各位', '朋友', '坐', '椅子', '大家', '都', '表示', '同意', '这', '路', '并', '不', '远'], whole: true, next: 'rv_s100a_ink2',
    after: V('Mọi người ngồi yên, kế hoạch được mở ra!', 'Everybody sits, and the plan is unrolled!'), rounds: ASKS_A,
  })), true),
  rv_s100a_ink2: square(mend({
    who: 'tripitaka', words: ['并且', '并', '而', '各位'], hide: true, next: 'rv_s100a_apart',
    holes: [
      { hz: '并且', at: 1, caption: V('hơn nữa', 'and also'), line: '并且' },
      { hz: '并不难', at: 0, caption: V('hoàn toàn không khó', 'not difficult at all'), line: '并' },
      { hz: '简单而有效', at: 2, caption: V('đơn giản mà hiệu quả', 'simple and effective'), line: '而' },
      { hz: '各位', at: 0, caption: V('các vị, mọi người', 'everyone'), line: '各位' },
    ],
    say: i => [V('Chép kế hoạch từ trí nhớ! “HƠN NỮA”: chữ cuối, 且.', 'Copy the plan from memory! “AND ALSO”: the last character, 且.'), V('“HOÀN TOÀN không khó”: chữ đầu, 并.', '“Not difficult AT ALL”: the first character, 并.'), V('“Đơn giản MÀ hiệu quả”: chữ giữa, 而.', '“Simple AND effective”: the middle character, 而.'), V('“CÁC VỊ”: chữ đầu, 各.', '“EVERYONE”: the first character, 各.')][i],
    after: V('Chép xong. Nhưng 并 với 并且 dễ lẫn lắm!', 'The copy is done. But 并 and 并且 are easy to mix up!'),
  }), true),
  rv_s100a_apart: square(finishing(APART, {
    who: 'sandy', name: () => V('Kế hoạch bị thủng chữ', 'The plan with holes'), label: HOLE, words: ['并且', '并', '而'], next: 'rv_s100a_points', ask: CHOOSE, size: .95, from: .45,
    after: V('Nối đúng thì ai cũng có micrô của mình!', 'With the right joins everybody has their own microphone!'),
  }), true),
  rv_s100a_points: square(heard(CHAIR, filling(CLAUSES, POINTS, {
    label: V('Nghe rồi tìm đúng dòng', 'Listen and find the line'), words: ['各位', '表示', '指', '指出'], next: 'rv_s100a_seats', button: V('Dòng này', 'This line'), slip: voice('mixup'),
    say: V('Mỗi người nói về một dòng của kế hoạch. Dòng nào?', 'Each speaker is about one line of the plan. Which one?'),
    oops: V('Hai con rối giành micrô, nghe lại nhé.', 'Two puppets grab the microphone. Listen again.'), after: V('Bốn dòng đều sáng lên!', 'All four lines light up!'),
  })), true),
  rv_s100a_seats: square(chosen({
    label: V('Quảng trường nào?', 'Which square?'), next: 'rv_s100a_switch', line: 'rv_s100_seats', button: THIS,
    say: V('Chủ tọa đếm ghế. Hình nào đúng với lời đếm?', 'The chair counts the seats. Which picture fits?'),
    after: V('Người nói cuối cùng vẫn đang đi trên cầu!', 'The last speaker is still walking over the bridge!'),
    boards: [
      { k: 'half', what: 'seatshalf', no: V('Ở đây trống nửa số ghế. Chủ tọa nói 一把是空的: chỉ một cái trống!', 'Here half the seats are empty. The chair says 一把是空的: only one is!') },
      { k: 'one', what: 'seatsone', then: 'rv_s100_bridge' },
      { k: 'full', what: 'seatsfull', no: V('Ở đây kín chỗ rồi. Chủ tọa nói 一把是空的: còn một cái trống!', 'Here every seat is taken. The chair says 一把是空的: one is empty!') },
    ],
  }), true),
  rv_s100a_switch: square(chosen({
    label: V('Kế hoạch nào?', 'Which plan?'), next: 'rv_s100a_pig', line: 'rv_s100_switch', button: V('Kế hoạch này', 'This plan'),
    say: V('Báo cáo chung của hai đội đưa thư. Hình nào đúng với kế hoạch?', 'The couriers’ joint report. Which picture shows the plan?'),
    after: V('Đổi đường lúc mặt trời lặn: kết quả tốt nhất!', 'Changing roads at sunset gave the best result!'),
    boards: [
      { k: 'swap', what: 'roadswap', then: 'rv_s100_switched' },
      { k: 'same', what: 'roadsame', no: V('Ở đây ngày đêm đi một đường. Kế hoạch nói 换一条路: đổi sang đường khác!', 'Here it is one road day and night. The plan says 换一条路: change to another!') },
      { k: 'back', what: 'roadback', no: V('Ở đây ban đêm đi đường nhỏ không đèn. 太阳没有了 thì mới đổi sang đường lớn có đèn!', 'Here the night is on the small dark road. When 太阳没有了, it should be the big one with lamps!') },
    ],
  }), true),
  rv_s100a_pig: square(readable(lies({
    words: ['各位', '表示', '指出', '并'], next: 'rv_s100a_end',
    say: V('Bát Giới đọc biển dưới từng hình. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy reads out the sign under each picture. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới xin hai ghế, một cho mình, một cho cái bụng.', 'Pigsy asks for two seats: one for him, and one for his stomach.'),
    rounds: [
      claim('welcome', true, '各位', 'welcome', 'Dang tay trước thành phố: 欢迎各位 nói đúng!', 'Open arms before the city: 欢迎各位 is true!'),
      claim('marks', false, '指出', 'cheap', 'Đây là quán ăn, đâu có bài văn nào!', 'That is a food stall, and no essay!'),
      claim('easy', true, '并', 'easy', '1 + 1 = 2: 并不难 nói đúng!', '1 + 1 = 2: 并不难 is true!'),
      claim('agree', false, '表示', 'map', 'Đây là một người chỉ bản đồ, không ai giơ tay đồng ý!', 'One person points at a map there, and nobody votes!'),
    ],
  })), true),
  rv_s100a_end: square({
    who: 'wukong', read: true, apart: true, next: 'rv_s100b_intro', watch: () => ROOM, card: () => wonCard(VOICES_A, g),
    enter: () => { see('report', -2.6, -3, .95); chair(.2, -2.6, { r: .1, mood: 'cheer' }); see('crossing', 2.8, -3, .9); place(4.9, .6); tomorrow(...VOICES_A); sfx.win(); later(.6, () => say(lineOf('rv_s100_proposal'))); },
    say: V('计划读完了: kế hoạch đọc xong rồi. Có tiếng gậy lộc cộc trên cầu. Nghỉ ở đây hay đi tiếp?', '计划读完了: the plan has been read. A stick taps on the bridge. Rest here, or go on?'),
  }, true),
};

// ---- Chapter 100B: Whose voice carries ----------------------------------------------------------------------------------------------------------
const FOUR_B: Row = {
  metro: pic(0, 'metro', 'Tàu điện ngầm mới, đi đâu cũng tiện: 更加方便.', 'A new subway, and every trip is easy: 更加方便.'),
  sport: pic(1, 'sport', 'Một người bơi, một người chạy: 尤其是游泳和跑步.', 'One swims and one runs: 尤其是游泳和跑步.'),
  spare: spare(2),
  lunch: pic(3, 'lunch', 'Ba giờ chiều, chồng giấy cao, bát cơm còn trống: 连午饭都没吃.', 'Three o’clock, a pile of paper and no lunch: 连午饭都没吃.'),
};
const LINE_B = {
  lunch: V('我连午饭都没吃: ĐẾN bữa trưa cũng chưa ăn.', '我连午饭都没吃: did not EVEN eat lunch.'),
  sport: V('尤其是游泳和跑步: ĐẶC BIỆT là bơi và chạy.', '尤其是游泳和跑步: ESPECIALLY swimming and running.'),
  metro: V('出行变得更加方便了: CÀNG tiện hơn.', '出行变得更加方便了: EVEN easier.'),
  notime: V('甚至没时间吃午饭: THẬM CHÍ không có thời gian ăn.', '甚至没时间吃午饭: not EVEN time for lunch.'),
  thanks: V('十分感谢你: VÔ CÙNG cảm ơn bạn.', '十分感谢你: thank you VERY much.'),
  faster: V('效率大大提高了: tăng lên RẤT NHIỀU.', '效率大大提高了: it GREATLY improved.'),
  walk: V('雨停了，于是我们出门散步: tạnh mưa, THẾ LÀ đi dạo.', '雨停了，于是我们出门散步: the rain stopped, SO we went out.'),
};
const CALLS_B: Call[] = [call('sport', '尤其', LINE_B.sport), call('lunch', '连', LINE_B.lunch), call('metro', '更加', LINE_B.metro)];
const STRONG: Row = {
  walk: pic(0, 'walk', 'Cầu vồng, cái ô đã gấp lại, hai người đi dạo: 雨停了，于是出门.', 'A rainbow, a folded umbrella and two walkers: 雨停了，于是出门.'),
  notime: pic(1, 'notime', 'Chạy vụt qua quán cơm trưa: 甚至没时间吃午饭.', 'Running past the lunch place: 甚至没时间吃午饭.'),
  faster: pic(2, 'faster', 'Cột thứ ba cao vọt lên: 大大提高了.', 'The third bar shoots up: 大大提高了.'),
  thanks: pic(3, 'thanks', 'Một bó hoa và chữ 谢谢: 十分感谢.', 'A bunch of flowers and 谢谢: 十分感谢.'),
};
const STRONG_CALLS: Call[] = [call('thanks', '十分', LINE_B.thanks), call('walk', '于是', LINE_B.walk), call('notime', '甚至', LINE_B.notime), call('faster', '大大', LINE_B.faster)];

let turnB = 0;
const askB = (): void => { last(-3.6, .2, { r: .4, mood: turnB === 0 ? 'wave' : '' }); see('report', 3.6, -.3, .7); };
const doB = acts(() => turnB, ['visitor', 'thanks', 'walk'], last);
const ASKS_B = asks([
  { slots: [[['连奶奶', 'Đến cả bà', 'Even Grandma'], ['连月亮', 'Đến cả mặt trăng', 'Even the moon']], [['都', 'cũng', ''], ['都没', 'cũng chưa', 'has not']], [['来了', 'tới rồi', 'has come'], ['睡觉', 'ngủ', 'gone to sleep']]], about: ['连', '奶奶', '都', '来'], line: 'rv_s100_ask_even',
    say: V('Ghế vàng đã có người ngồi! Nói: ĐẾN CẢ BÀ CŨNG TỚI RỒI.', 'The golden seat is taken! Say: EVEN GRANDMA HAS COME.'), said: V('Đúng! 连 … 都 nhấn mạnh người ít ai ngờ. Giờ cảm ơn bà.', 'Right! 连 … 都 stresses the one nobody expected. Now thank her.'),
    vi: (a, b, c) => `${a} ${b} ${c}.`, en: (a, b, c) => `${a} ${b} ${c}.`,
    no: [V('Cả quảng trường ngước lên chờ mặt trăng. BÀ là 奶奶.', 'The whole square looks up for the moon. GRANDMA is 奶奶.'), V('Bà đứng ngay đó, chống gậy nhìn bạn. CŨNG … RỒI là 都 … 了, không có 没.', 'She stands right there and looks at you. HAS come is 都 … 了, with no 没.'), V('Bà ngáp một cái rồi nhắm mắt. TỚI RỒI là 来了.', 'She yawns and shuts her eyes. HAS COME is 来了.')] },
  { slots: [[['我们', 'Chúng tôi', 'We'], ['小鸟', 'Con chim nhỏ', 'The little bird']], [['十分', 'vô cùng', 'very much'], ['一点儿也不', 'chẳng hề', 'do not at all']], [['感谢你', 'cảm ơn bạn', 'thank you'], ['害怕你', 'sợ bạn', 'fear you']]], about: ['我们', '十分', '感谢', '你'], line: 'rv_s100_ask_thanks',
    say: V('Đi xa thế mà vẫn tới. Nói: CHÚNG TÔI VÔ CÙNG CẢM ƠN BẠN.', 'Such a long walk. Say: WE THANK YOU VERY MUCH.'), said: V('Đúng! Còn phải ghi lại vì sao bà tới muộn.', 'Right! The minutes must say why she came late.'),
    vi: (a, b, c) => `${a} ${b} ${c}.`, en: (a, b, c) => `${a} ${b} ${c}.`,
    no: [V('Con chim hót một tiếng rồi thôi. CHÚNG TÔI là 我们.', 'The bird chirps once. WE is 我们.'), V('Nụ cười của bà tắt ngấm. VÔ CÙNG là 十分.', 'Her smile goes out like a lamp. VERY MUCH is 十分.'), V('Một trăm cái ghế cùng lùi lại. CẢM ƠN là 感谢.', 'A hundred seats shuffle back. To THANK is 感谢.')] },
  { slots: [[['雨停了', 'Mưa tạnh', 'The rain stopped'], ['饭吃了', 'Cơm ăn rồi', 'The rice was eaten']], [['于是', 'thế là', 'so'], ['可是', 'nhưng mà', 'but']], [['她来开会了', 'bà tới họp', 'she came to the meeting'], ['她去洗澡了', 'bà đi tắm', 'she went to take a bath']]], about: ['雨', '停', '于是', '她', '来', '开会'], line: 'rv_s100_ask_so',
    say: V('Đọc cho người ghi biên bản: MƯA TẠNH, THẾ LÀ BÀ TỚI HỌP.', 'Tell the one who writes the minutes: THE RAIN STOPPED, SO SHE CAME TO THE MEETING.'),
    vi: (a, b, c) => `${a}, ${b} ${c}.`, en: (a, b, c) => `${a}, ${b} ${c}.`,
    no: [V('Bát Giới giơ cái bát sạch bóng. MƯA TẠNH là 雨停了.', 'Pigsy shows an empty bowl. THE RAIN STOPPED is 雨停了.'), V('Người ghi biên bản gãi đầu: tạnh mưa thì tới được chứ? THẾ LÀ là 于是.', 'The writer wonders: is dry weather a problem? SO is 于是.'), V('Biên bản có vẽ cả bong bóng xà phòng. TỚI HỌP là 来开会.', 'Now there are soap bubbles in the minutes. To come to the MEETING is 来开会.')] },
], right => { doB(right); if (right) turnB++; });

/** Moving the stress: 连 before the surprising thing, 尤其是 before the one that stands out, 更加 before a quality. */
const STRESS: Scene[] = [
  { strip: voice('lunch'), start: '我□午饭都没吃。', want: '连', signs: ['连', '更加', '大大'], line: 'rv_s100_lunch', words: ['连'], about: V('Cả bữa trưa, việc nhỏ nhất, cũng chưa làm.', 'Not one small thing was done, not lunch either.'), said: V('Đúng: 连 … 都 là ĐẾN … CŨNG. Câu tiếp theo.', 'Right: 连 … 都 is EVEN. Next one.'),
    oops: { 更加: [voice('metro'), V('更加 đứng trước một tính chất, như 方便. ĐẾN bữa trưa CŨNG: 连 … 都!', '更加 stands before a quality, like 方便. EVEN lunch: 连 … 都!')], 大大: [voice('faster'), V('大大 đứng trước sự thay đổi, như 提高. ĐẾN bữa trưa CŨNG: 连 … 都!', '大大 stands before a change, like 提高. EVEN lunch: 连 … 都!')] } },
  { strip: voice('sport'), start: '□是游泳和跑步。', want: '尤其', signs: ['于是', '大大', '尤其'], line: 'rv_s100_sport', words: ['尤其'], about: V('Môn nào cũng thích, hai môn này thích nhất.', 'Every sport is fun, and these two most of all.'), said: V('Đúng: 尤其是 nêu điều nổi bật nhất. Câu cuối.', 'Right: 尤其是 names what stands out. Last one.'),
    oops: { 于是: [voice('walk'), V('于是 là thế là, kể việc xảy ra sau. NHẤT LÀ hai môn này: 尤其是!', '于是 tells what happened next. ESPECIALLY these two: 尤其是!')], 大大: [voice('faster'), V('大大 cần một sự thay đổi. NHẤT LÀ hai môn này: 尤其是!', '大大 needs a change. ESPECIALLY these two: 尤其是!')] } },
  { strip: voice('metro'), start: '出行□方便了。', want: '更加', signs: ['连', '更加', '各位'], line: 'rv_s100_metro', words: ['更加'], about: V('Trước đã tiện, có tàu rồi còn tiện hơn.', 'It was easy before, and easier with the subway.'), said: V('', ''),
    oops: { 连: [voice('lunch'), V('连 đi với 都 hoặc 也. Tiện HƠN NỮA: 更加!', '连 goes with 都 or 也. EVEN easier than before: 更加!')], 各位: [voice('welcome'), V('Chưa tới lúc chào khách. Tiện HƠN NỮA: 更加!', 'This is no greeting. EVEN easier than before: 更加!')] } },
];

const COMERS: Spot<'child' | 'gran' | 'post' | 'cat'>[] = [
  { k: 'gran', x: -4.2, open: voice('qgran'), full: voice('lgran'), is: V('Đây là bà với cây gậy.', 'This is Grandma with her stick.') },
  { k: 'cat', x: -1.4, open: voice('qcat'), full: voice('lcat'), is: V('Đây là con mèo.', 'This is the cat.') },
  { k: 'post', x: 1.4, open: voice('qpost'), full: voice('lpost'), is: V('Đây là người đưa thư.', 'This is the courier.') },
  { k: 'child', x: 4.2, open: voice('qchild'), full: voice('lchild'), is: V('Đây là bọn trẻ.', 'These are the children.') },
];
const CAME: Told<'child' | 'gran' | 'post' | 'cat'>[] = [
  { need: 'child', key: 'rv_s100_to_child', words: ['连'], meant: V('连小孩子都来开会了: ĐẾN trẻ con CŨNG tới.', '连小孩子都来开会了: EVEN the children came.'), said: V('Đúng: bọn trẻ! Người tiếp theo.', 'Right: the children! Who is next?') },
  { need: 'post', key: 'rv_s100_to_post', words: ['十分'], meant: V('送信的人十分忙: người đưa thư RẤT bận.', '送信的人十分忙: the courier is VERY busy.'), said: V('Đúng: người đưa thư! Còn hai chỗ.', 'Right: the courier! Two seats left.') },
  { need: 'cat', key: 'rv_s100_to_cat', words: ['于是'], meant: V('小猫听见有鱼，于是也来了: nghe có cá, THẾ LÀ mèo tới.', '小猫听见有鱼，于是也来了: it heard of fish, SO it came.'), said: V('Đúng: con mèo! Chỗ cuối cùng.', 'Right: the cat! The last seat.') },
  { need: 'gran', key: 'rv_s100_to_gran', words: ['甚至'], meant: V('奶奶走累了，甚至不想说话: mệt tới mức THẬM CHÍ không muốn nói.', '奶奶走累了，甚至不想说话: too tired EVEN to talk.'), said: V('', '') },
];

const TWO: Record<string, Step> = {
  rv_s100b_intro: square(halves(tell({
    who: 'villager', name: () => LAST, line: () => 'rv_s100_late', next: 'rv_s100b_teach1', watch: ROOM,
    enter: () => { fresh(); see('waydark', -2.6, -3, .95); last(.2, -2.6, { r: -.2, mood: 'wave' }); see('report', 2.6, -3, .95); place(4.9, .7); },
    text: () => V('Người cuối cùng đã qua cầu!', 'The last speaker is over the bridge!'),
  }))),
  rv_s100b_teach1: square(teach({
    who: 'sandy', next: 'rv_s100b_signs',
    list: [
      { ch: '连', word: '连', only: PARTS.连, say: V('辶 bước đi có sẵn. Viết 车 cái xe bên trong: 连, nối liền. 连 … 都: ĐẾN … CŨNG!', '辶, walking, is there. Write 车, a cart, in it: 连, to link. 连 … 都: EVEN!'), does: alone('lunch') },
      { ch: '至', word: '甚至', say: V('至: tới tận nơi, như mũi tên cắm đất. 甚 rất + 至: THẬM CHÍ!', '至: to arrive, like an arrow in the ground. 甚, very, + 至: EVEN, so much so!'), does: alone('notime') },
      { ch: '尤', word: '尤其', say: V('尤: khác thường, nổi bật. 尤 + 其 trong số đó: ĐẶC BIỆT LÀ!', '尤: to stand out. 尤 + 其, of those: ESPECIALLY!'), does: alone('sport') },
      { ch: '加', word: '更加', say: V('力 sức + 口 miệng: 加, thêm vào. 更 hơn + 加: CÀNG THÊM!', '力, strength, + 口, a mouth: 加, to add. 更, more, + 加: EVEN MORE!'), does: alone('metro') },
    ],
    after: V('连 luôn có bạn đi cùng: 都 hoặc 也.', '连 never comes alone: 都 or 也 follows.'),
  })),
  rv_s100b_signs: square(impostor({
    who: 'sandy', words: ['连', '甚至', '尤其', '更加'], next: 'rv_s100b_hear1',
    say: V('Biên bản có ba hình, mỗi lượt một dòng ghi sai. Dòng nào?', 'The minutes have three pictures, one line wrong each time. Which one?'),
    after: V('Biên bản đúng rồi. Giờ nghe mọi người nói!', 'The minutes are right. Now hear the people!'),
    rounds: [
      { said: V('Đúng! Bát cơm còn nguyên: 连饭都没吃. Thêm lượt nữa.', 'Right! No lunch at all: 连饭都没吃. Once more.'), stands: [
        bad('吃饱了', '连', 'lunch', '连饭都没吃', 'lunch'), good('尤其是跑步', '尤其', 'sport', 'Có người đang chạy: 尤其是跑步 đúng rồi.', 'Somebody runs: 尤其是跑步 is right.'), good('更加方便', '更加', 'metro', 'Tàu điện ngầm mới: 更加方便 đúng rồi.', 'A new subway: 更加方便 is right.')] },
      { said: V('Đúng! Tàu mới chỉ làm đường đi tiện hơn: 更加方便. Lượt cuối.', 'Right! The subway makes it easier: 更加方便. Last one.'), stands: [
        good('甚至没时间', '甚至', 'notime', 'Chạy vụt qua quán ăn: 甚至没时间 đúng rồi.', 'Running past the food: 甚至没时间 is right.'), good('尤其是游泳', '尤其', 'sport', 'Có người đang bơi: 尤其是游泳 đúng rồi.', 'Somebody swims: 尤其是游泳 is right.'), bad('更加麻烦', '更加', 'metro', '更加方便', 'metro')] },
      { said: V('', ''), stands: [
        good('更加方便', '更加', 'metro', 'Nhà ga ngay bên cạnh: 更加方便 đúng rồi.', 'A station next door: 更加方便 is right.'), bad('慢慢地走', '甚至', 'notime', '甚至没时间', 'notime'), good('连饭都没吃', '连', 'lunch', 'Bát cơm bị gạch chéo: 连饭都没吃 đúng rồi.', 'The bowl is crossed out: 连饭都没吃 is right.')] },
    ],
  })),
  rv_s100b_hear1: square(heard(LAST, hearFour({
    row: FOUR_B, calls: CALLS_B, next: 'rv_s100b_ink1', name: () => LAST, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Bà nói nhỏ, nhưng rõ. Nghe rồi tới đúng hình!', 'Her voice is small, but clear. Listen, and go to the right picture!'),
    after: V('Nghe chỗ nhấn là biết ngay!', 'The stressed word gives it away!'),
  }))),
  rv_s100b_ink1: square(mend({
    who: 'tripitaka', words: ['连', '甚至', '尤其', '更加'], trace: true, hide: true, next: 'rv_s100b_teach2',
    get only() { return { 连: PARTS.连 }; },
    holes: [
      { hz: '连', at: 0, caption: V('đến … cũng', 'even'), line: '连' },
      { hz: '甚至', at: 1, caption: V('thậm chí', 'even, so much so'), line: '甚至' },
      { hz: '尤其', at: 0, caption: V('đặc biệt là', 'especially'), line: '尤其' },
      { hz: '更加', at: 1, caption: V('càng thêm', 'even more'), line: '更加' },
    ],
    say: i => [V('Nước sông bắn ướt biên bản! “ĐẾN … CŨNG”: 连.', 'The river splashed the minutes! “EVEN”: 连.'), V('“THẬM CHÍ”: chữ cuối, 至.', '“SO MUCH SO”: the last character, 至.'), V('“ĐẶC BIỆT LÀ”: chữ đầu, 尤.', '“ESPECIALLY”: the first character, 尤.'), V('“CÀNG THÊM”: chữ cuối, 加.', '“EVEN MORE”: the last character, 加.')][i],
    after: V('Biên bản khô rồi. Còn ba chữ nữa!', 'The minutes are dry. Three more words!'),
  })),
  rv_s100b_teach2: square(teach({
    who: 'tripitaka', next: 'rv_s100b_read',
    list: [
      { ch: '分', word: '十分', only: PARTS.分, say: V('八 có sẵn. Viết 刀 con dao bên dưới: 分, phần. Mười phần đủ mười, 十分: VÔ CÙNG!', '八 is there. Write 刀, a knife, under it: 分, a part. Ten parts out of ten, 十分: VERY!'), does: alone('thanks') },
      { ch: '大', word: '大大', say: V('大 to, nói hai lần: 大大, thay đổi RẤT NHIỀU!', '大, big, said twice: 大大, GREATLY!'), does: alone('faster') },
      { ch: '于', word: '于是', say: V('于 ở, tại + 是 điều này: 于是, THẾ LÀ, việc này kéo theo việc kia!', '于, at, + 是, this: 于是, SO, one thing led to the next!'), does: alone('walk') },
    ],
    after: V('十分 trước 感谢, 大大 trước 提高, 于是 trước việc xảy ra sau.', '十分 before 感谢, 大大 before 提高, 于是 before what came next.'),
  })),
  rv_s100b_read: square(readTo({
    who: 'sandy', name: V('Bốn mẩu giấy trên ghế', 'Four notes on the seats'), label: GO, button: HERE, words: ['甚至', '十分', '大大', '于是'], row: STRONG, next: 'rv_s100b_hear2',
    say: V('Người đến họp để lại giấy trên ghế. Đọc từng mẩu: nó thuộc về hình nào?', 'People left notes on their seats. Read each one: which picture does it belong to?'),
    after: V('Mẩu nào về chỗ nấy!', 'Every note is in its place!'),
    notices: [
      { line: 'rv_s100_walk', words: ['于是'], need: 'walk', meant: LINE_B.walk, said: V('Đúng: tạnh mưa thì đi dạo! Mẩu tiếp theo.', 'Right: a walk after the rain! Next note.') },
      { line: 'rv_s100_faster', words: ['大大'], need: 'faster', meant: LINE_B.faster, said: V('Đúng: cột cao vọt lên! Còn hai mẩu.', 'Right: the bar shoots up! Two left.') },
      { line: 'rv_s100_notime', words: ['甚至'], need: 'notime', meant: LINE_B.notime, said: V('Đúng: chạy qua quán cơm! Mẩu cuối.', 'Right: straight past the lunch place! The last note.') },
      { line: 'rv_s100_thanks', words: ['十分'], need: 'thanks', meant: LINE_B.thanks, said: V('', '') },
    ],
  })),
  rv_s100b_hear2: square(heard(RADIO, hearFour({
    row: STRONG, calls: STRONG_CALLS, next: 'rv_s100b_say', name: () => RADIO, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Đài làng đọc lại bốn mẩu giấy. Không nhìn chữ, nghe rồi tới đúng hình!', 'The village radio reads the four notes. No text this time: listen, and go to the right picture!'),
    after: V('Bốn mẩu, không lẫn mẩu nào!', 'Four notes, and none mixed up!'),
  }))),
  rv_s100b_say: square(counted(() => { turnB = 0; }, errands(beside(askB), {
    who: 'wukong', words: ['连', '奶奶', '都', '来', '我们', '十分', '感谢', '你', '雨', '停', '于是', '她', '开会'], whole: true, next: 'rv_s100b_ink2',
    after: V('Bà ngồi xuống ghế vàng. Đủ một trăm người!', 'She sits down on the golden seat. That makes a hundred!'), rounds: ASKS_B,
  }))),
  rv_s100b_ink2: square(mend({
    who: 'tripitaka', words: ['十分', '大大', '于是', '甚至'], hide: true, next: 'rv_s100b_stress',
    get only() { return { 分: PARTS.分 }; },
    holes: [
      { hz: '十分', at: 1, caption: V('vô cùng', 'very'), line: '十分' },
      { hz: '大大', at: 0, caption: V('rất nhiều', 'greatly'), line: '大大' },
      { hz: '于是', at: 0, caption: V('thế là', 'so, and then'), line: '于是' },
      { hz: '甚至', at: 1, caption: V('thậm chí', 'even, so much so'), line: '甚至' },
    ],
    say: i => [V('Viết lại lời bà từ trí nhớ! “VÔ CÙNG”: chữ cuối, 分.', 'Write down her words from memory! “VERY”: the last character, 分.'), V('“RẤT NHIỀU”: 大, hai lần.', '“GREATLY”: 大, twice.'), V('“THẾ LÀ”: chữ đầu, 于.', '“SO”: the first character, 于.'), V('“THẬM CHÍ”: chữ cuối, 至.', '“SO MUCH SO”: the last character, 至.')][i],
    after: V('Ghi xong. Còn ba câu thủng chữ.', 'Written down. Three sentences still have a hole.'),
  })),
  rv_s100b_stress: square(finishing(STRESS, {
    who: 'sandy', name: () => V('Biên bản cuộc họp', 'The minutes of the meeting'), label: HOLE, words: ['连', '尤其', '更加'], next: 'rv_s100b_comers', ask: CHOOSE, size: .95, from: .45,
    after: V('Chỗ nhấn đúng thì câu nói mới có sức!', 'With the stress in the right place, a sentence has power!'),
  })),
  rv_s100b_comers: square(heard(CHAIR, filling(COMERS, CAME, {
    label: V('Nghe rồi tìm đúng người', 'Listen and find who it is'), words: ['连', '十分', '于是', '甚至'], next: 'rv_s100b_quiet', button: V('Là đây', 'This one'), slip: voice('mixup'),
    say: V('Chủ tọa giới thiệu những người mới tới. Mỗi câu nói về ai?', 'The chair presents the newcomers. Who is each sentence about?'),
    oops: V('Hai con rối giành micrô, nghe lại nhé.', 'Two puppets grab the microphone. Listen again.'), after: V('Ai cũng có chỗ, kể cả con mèo!', 'Everybody has a seat, and so does the cat!'),
  }))),
  rv_s100b_quiet: square(chosen({
    label: V('Đưa micrô cho ai?', 'Who gets the microphone?'), next: 'rv_s100b_dark', line: 'rv_s100_quiet', button: V('Làm thế này', 'Do it like this'),
    say: V('Ai cũng muốn nói. Chủ tọa cho ai nói trước?', 'Everybody wants to speak. Who goes first?'),
    after: V('Cả quảng trường im lặng để nghe một giọng nói nhỏ!', 'The whole square is silent, to hear one small voice!'), host: last,
    boards: [
      { k: 'loud', what: 'micloud', no: V('Ở đây người to tiếng nhất cầm micrô. Chủ tọa nói 声音最小的人: người nói nhỏ nhất!', 'Here the loudest one has it. The chair says 声音最小的人: the smallest voice!') },
      { k: 'both', what: 'micboth', no: V('Ở đây hai người giành nhau. Chủ tọa nói 请先说: một người nói trước!', 'Here two grab it at once. The chair says 请先说: one speaks first!') },
      { k: 'quiet', what: 'micquiet', then: 'rv_s100_spoke' },
    ],
  })),
  rv_s100b_dark: square(chosen({
    label: V('Bà nói về con đường nào?', 'Which road does she mean?'), next: 'rv_s100b_pig', line: 'rv_s100_dark', who: LAST, host: last, button: V('Đường này', 'This road'),
    say: V('Bà vừa đi con đường ấy tới đây. Hình nào đúng?', 'She has just come that way. Which picture is right?'),
    after: V('Không ai trong báo cáo nghĩ tới đèn. Giờ thì có rồi!', 'Nobody had thought of lamps in the report. Now they have!'),
    boards: [
      { k: 'dark', what: 'waydark', then: 'rv_s100_lamps' },
      { k: 'lit', what: 'waylit', no: V('Đường này đèn sáng trưng. Bà nói 连一个灯都没有: một ngọn đèn cũng không có!', 'This road is full of lamps. She says 连一个灯都没有: not even one!') },
      { k: 'sun', what: 'waysun', no: V('Ở đây trời đang nắng, ai cần đèn? Bà tới lúc trời tối, 路都看不见!', 'The sun shines here, and nobody needs a lamp. It was dark when she came, 路都看不见!') },
    ],
  })),
  rv_s100b_pig: square(readable(lies({
    words: ['尤其', '更加', '十分', '大大'], next: 'rv_s100b_end',
    say: V('Bát Giới đọc biên bản. Khớp với hình thì tới 对, không khớp thì tới 不对!', 'Pigsy reads the minutes. If they fit the picture, walk to 对. If not, to 不对!'),
    after: V('Bát Giới thích mọi món ăn, 尤其 là món tiếp theo.', 'Pigsy likes every dish, 尤其 the next one.'),
    rounds: [
      claim('faster', false, '大大', 'thanks', 'Đây là bó hoa cảm ơn, không có cột nào tăng lên!', 'Those are flowers of thanks, and no bar goes up!'),
      claim('sport', true, '尤其', 'sport', 'Một người bơi, một người chạy: 尤其是游泳和跑步 nói đúng!', 'One swims and one runs: 尤其是游泳和跑步 is true!'),
      claim('metro', false, '更加', 'walk', 'Đây là hai người đi dạo sau mưa, đâu có tàu điện ngầm!', 'Two people walk after the rain there, and there is no subway!'),
      claim('thanks', true, '十分', 'thanks', 'Bó hoa và chữ 谢谢: 十分感谢 nói đúng!', 'Flowers and 谢谢: 十分感谢 is true!'),
    ],
  }))),
  rv_s100b_end: square({
    who: 'wukong', read: true, apart: true, next: 'rv_s100c_intro', watch: () => ROOM, card: () => wonCard(VOICES_B, g),
    enter: () => { see('waylit', -2.6, -3, .95); last(.2, -2.6, { r: .1, mood: 'cheer' }); see('report', 2.8, -3, .9); place(4.9, .6); tomorrow(...VOICES_B); sfx.win(); later(.6, () => say(lineOf('rv_s100_objection'))); },
    say: V('她的意见，我们都听见了: ý kiến nhỏ nhất đã làm kế hoạch tốt hơn. Trời tối rồi, còn phải bầu người đại diện. Nghỉ ở đây hay đi tiếp?', '她的意见，我们都听见了: the smallest voice made the plan better. Night has come, and a representative must be chosen. Rest here, or go on?'),
  }),
};

// ---- Chapter 100C: A role by vote -----------------------------------------------------------------------------------------------------------------
const FOUR_C: Row = {
  news: pic(0, 'news', 'Đọc tin xong ai cũng há miệng: 大家都非常吃惊.', 'Every mouth is open at the news: 大家都非常吃惊.'),
  spare: spare(1),
  wrong: pic(2, 'wrong', '1 + 1 = 3, bị gạch chéo: 竟然做错了.', '1 + 1 = 3, and a cross: 竟然做错了.'),
  nice: pic(3, 'nice', 'Nắng đẹp, hoa nở: 天气多么好啊.', 'Sun and flowers: 天气多么好啊.'),
};
const LINE_C = {
  nice: V('今天的天气多么好啊: đẹp BIẾT BAO!', '今天的天气多么好啊: HOW nice!'),
  news: V('大家都非常吃惊: ai cũng NGẠC NHIÊN.', '大家都非常吃惊: everyone was SURPRISED.'),
  wrong: V('她竟然做错了: KHÔNG NGỜ lại làm sai.', '她竟然做错了: wrong, SURPRISINGLY.'),
  talks: V('他们正在教室里进行讨论: đang TIẾN HÀNH thảo luận.', '他们正在教室里进行讨论: they are HOLDING a discussion.'),
  passed: V('她顺利通过了这次考试: đã VƯỢT QUA kỳ thi.', '她顺利通过了这次考试: she PASSED the exam.'),
  monitor: V('大家选他为我们的班长: bầu LÀM lớp trưởng, 为 đọc wéi.', '大家选他为我们的班长: elected AS class monitor, 为 is wéi.'),
};
const CALLS_C: Call[] = [call('wrong', '竟然', LINE_C.wrong), call('nice', '多么', LINE_C.nice), call('news', '吃惊', LINE_C.news)];
const DECIDED: Row = {
  passed: pic(0, 'passed', 'Bài thi 95 điểm: 通过了考试.', 'An exam with 95 points: 通过了考试.'),
  monitor: pic(1, 'monitor', 'Cả lớp giơ tay, một bạn đeo biển 班长: 选他为班长.', 'The class votes, and one wears the sign 班长: 选他为班长.'),
  talks: pic(2, 'talks', 'Bốn người quanh bàn, bong bóng lời nói: 进行讨论.', 'Four round a table, and speech bubbles: 进行讨论.'),
  spare: spare(3),
};
const DECIDED_CALLS: Call[] = [call('monitor', SERVE, LINE_C.monitor), call('talks', '进行', LINE_C.talks), call('passed', '通过', LINE_C.passed)];

let turnC = 0;
const askC = (): void => { chair(-3.6, .2, { r: .4, mood: turnC === 0 ? 'wave' : '' }); see('report', 3.6, -.3, .7); };
const doC = acts(() => turnC, ['stamped', 'vote', 'brave']);
const ASKS_C = asks([
  { slots: [[['我们的计划', 'Kế hoạch của chúng ta', 'Our plan'], ['我们的西瓜', 'Quả dưa hấu của chúng ta', 'Our watermelon']], [['顺利', 'suôn sẻ', 'smoothly'], ['慢慢地', 'chậm rãi', 'slowly']], [['通过了', 'đã được thông qua', 'passed'], ['睡着了', 'đã ngủ mất', 'fell asleep']]], about: ['我们', '计划', '顺利', '通过'], line: 'rv_s100_ask_plan',
    say: V('Cả quảng trường đồng ý. Nói: KẾ HOẠCH CỦA CHÚNG TA THÔNG QUA SUÔN SẺ.', 'The whole square agrees. Say: OUR PLAN PASSED SMOOTHLY.'), said: V('Đúng! Có kế hoạch, giờ cần người đại diện.', 'Right! There is a plan. Now it needs a representative.'),
    vi: (a, b, c) => `${a} ${c} ${b}.`, en: (a, b, c) => `${a} ${b} ${c}.`,
    no: [V('Bát Giới giơ cả hai tay, hai chân. KẾ HOẠCH là 计划.', 'Pigsy votes with both hands and both feet. A PLAN is 计划.'), V('Tới nửa đêm vẫn chưa đếm xong. SUÔN SẺ là 顺利.', 'At midnight they still count. SMOOTHLY is 顺利.'), V('Tờ kế hoạch ngáy khò khò. THÔNG QUA là 通过.', 'The plan begins to snore. To PASS is 通过.')] },
  { slots: [[['大家', 'Mọi người', 'Everybody'], ['小猫', 'Mèo con', 'The kitten']], [['选她', 'bầu cô ấy', 'elects her'], ['画她', 'vẽ cô ấy', 'draws her']], [['为代表', 'làm đại diện', 'as the representative'], ['为椅子', 'thành cái ghế', 'as a chair']]], about: ['大家', '选', '她', SERVE], line: 'rv_s100_vote',
    say: V('Mọi con mắt nhìn Tiểu Mãn. Nói: MỌI NGƯỜI BẦU CÔ ẤY LÀM ĐẠI DIỆN.', 'All eyes are on Xiaoman. Say: EVERYBODY ELECTS HER AS THE REPRESENTATIVE.'), said: V('Đúng! 选 … 为 …: bầu ai làm gì. Giờ khen một câu.', 'Right! 选 … 为 …: to elect somebody as something. Now a word of praise.'),
    vi: (a, b, c) => `${a} ${b} ${c}.`, en: (a, b, c) => `${a} ${b} ${c}.`,
    no: [V('Con mèo chỉ bầu cho con cá. MỌI NGƯỜI là 大家.', 'The cat votes for a fish. EVERYBODY is 大家.'), V('Một trăm bức chân dung, không một lá phiếu. BẦU là 选.', 'A hundred portraits, and not one vote. To ELECT is 选.'), V('Có người định ngồi lên Tiểu Mãn. LÀM ĐẠI DIỆN là 为代表.', 'Somebody tries to sit on Xiaoman. AS THE REPRESENTATIVE is 为代表.')] },
  { slots: [[['她', 'Cô ấy', 'She'], ['西瓜', 'Quả dưa hấu', 'The watermelon']], [['多么', 'biết bao', 'how very'], ['一点儿也不', 'chẳng chút nào', 'not at all']], [['勇敢啊', 'dũng cảm', 'brave'], ['便宜啊', 'rẻ', 'cheap']]], about: ['她', '多么', '勇敢', '啊'], line: 'rv_s100_ask_brave',
    say: V('Tối nào Tiểu Mãn cũng qua cầu một mình. Khen: CÔ ẤY DŨNG CẢM BIẾT BAO!', 'Xiaoman crosses that bridge every night. Say: HOW BRAVE SHE IS!'),
    vi: (a, b, c) => `${a} ${c} ${b}!`, en: (a, b, c) => `${a}: ${b} ${c}!`,
    no: [V('Quả dưa hấu ưỡn bụng tự hào. CÔ ẤY là 她.', 'The melon swells with pride. SHE is 她.'), V('Cả quảng trường ồ lên phản đối. BIẾT BAO là 多么.', 'The whole square protests. HOW is 多么.'), V('Bát Giới hỏi bao nhiêu tiền một cân. DŨNG CẢM là 勇敢.', 'Pigsy asks for the price per kilo. BRAVE is 勇敢.')] },
], right => { doC(right); if (right) turnC++; });

/** The decision, with a word gone from each line. */
const DECISION: Scene[] = [
  { strip: voice('wrong'), start: '她□做错了。', want: '竟然', signs: ['竟然', '多么', '进行'], line: 'rv_s100_wrong', words: ['竟然'], about: V('Bài dễ thế, không ai ngờ.', 'So easy, and nobody expected it.'), said: V('Đúng: 竟然 là không ngờ. Dòng tiếp theo.', 'Right: 竟然 is for what nobody expected. Next line.'),
    oops: { 多么: [voice('nice'), V('多么 khen một tính chất: 多么好啊. Không ngờ lại sai: 竟然!', '多么 goes with a quality: 多么好啊. Wrong, to everyone’s surprise: 竟然!')], 进行: [voice('talks'), V('进行 đi với việc như 讨论. KHÔNG NGỜ: 竟然!', '进行 goes with something like 讨论. UNEXPECTEDLY: 竟然!')] } },
  { strip: voice('passed'), start: '她顺利□了考试。', want: '通过', signs: ['吃惊', '多么', '通过'], line: 'rv_s100_passed', words: ['通过'], about: V('95 điểm, cờ hoa ăn mừng.', '95 points, and both arms in the air.'), said: V('Đúng: 通过 kỳ thi, và 通过 kế hoạch. Dòng cuối.', 'Right: one can 通过 an exam, and a plan too. Last line.'),
    oops: { 吃惊: [voice('news'), V('吃惊 là ngạc nhiên. VƯỢT QUA kỳ thi: 通过!', '吃惊 is to be surprised. To PASS an exam: 通过!')], 多么: [voice('nice'), V('多么 là biết bao. VƯỢT QUA kỳ thi: 通过!', '多么 is how. To PASS an exam: 通过!')] } },
  { strip: voice('vote'), start: '大家选她□代表。', want: '为', signs: ['通过', '为', '竟然'], line: 'rv_s100_vote', words: [SERVE], about: V('Cô bé đội mũ xanh giữa những cánh tay. Chữ này đọc wéi, là LÀM.', 'A green cap among the raised hands. This one is said wéi, AS.'), said: V('', ''),
    oops: { 通过: [voice('passed'), V('Kế hoạch thì 通过. Người thì được bầu LÀM đại diện: 为, wéi!', 'A plan is 通过. A person is elected AS something: 为, wéi!')], 竟然: [voice('wrong'), V('Không ai bất ngờ cả. Bầu cô ấy LÀM đại diện: 为, wéi!', 'Nobody is surprised. They elect her AS their representative: 为, wéi!')] } },
];

const ITEMS: Spot<'room' | 'plan' | 'girl' | 'lamp'>[] = [
  { k: 'plan', x: -4.2, open: voice('qplan'), full: voice('lplan'), is: V('Đây là kế hoạch hai con đường.', 'This is the plan with two roads.') },
  { k: 'lamp', x: -1.4, open: voice('qlamp'), full: voice('llamp'), is: V('Đây là ngọn đèn.', 'This is a lamp.') },
  { k: 'room', x: 1.4, open: voice('qroom'), full: voice('lroom'), is: V('Đây là cánh cửa phòng họp.', 'This is the door of the meeting room.') },
  { k: 'girl', x: 4.2, open: voice('qgirl'), full: voice('lgirl'), is: V('Đây là cô bé đưa thư.', 'This is the girl who brings the letters.') },
];
const MINUTES: Told<'room' | 'plan' | 'girl' | 'lamp'>[] = [
  { need: 'room', key: 'rv_s100_to_room', words: ['进行'], meant: V('会议正在进行，请在门口等: cuộc họp đang TIẾN HÀNH.', '会议正在进行，请在门口等: the meeting is IN PROGRESS.'), said: V('Đúng: cửa phòng họp! Dòng tiếp theo.', 'Right: the door of the meeting! Next line.') },
  { need: 'plan', key: 'rv_s100_to_plan', words: ['通过'], meant: V('两条路的计划通过了: kế hoạch đã THÔNG QUA.', '两条路的计划通过了: the plan has PASSED.'), said: V('Đúng: kế hoạch! Còn hai dòng.', 'Right: the plan! Two lines left.') },
  { need: 'girl', key: 'rv_s100_to_girl', words: [SERVE], meant: V('选送信的女孩儿为代表: bầu cô bé LÀM đại diện.', '选送信的女孩儿为代表: elected AS representative.'), said: V('Đúng: cô bé đưa thư! Dòng cuối.', 'Right: the girl with the letters! The last line.') },
  { need: 'lamp', key: 'rv_s100_to_lamp', words: ['多么'], meant: V('路上的灯多么亮啊: đèn sáng BIẾT BAO!', '路上的灯多么亮啊: HOW bright the lamps are!'), said: V('', '') },
];

const THREE: Record<string, Step> = {
  rv_s100c_intro: evening(halves(tell({
    who: 'villager', name: () => CHAIR, line: () => 'rv_s100_chair', next: 'rv_s100c_teach1', watch: ROOM,
    enter: () => { fresh(); see('report', -2.4, -3, .95); chair(.2, -2.6, { r: -.2, mood: 'wave' }); last(2.4, -2.7, { r: -.3 }); place(5, .7); },
    text: () => V('Đủ một trăm người. Bầu ai làm đại diện?', 'All hundred are here. Who will speak for them?'),
  }))),
  rv_s100c_teach1: evening(teach({
    who: 'sandy', next: 'rv_s100c_signs',
    list: [
      { ch: '么', word: '多么', say: V('么: chữ nhỏ trong 什么, 怎么. 多 nhiều + 么: BIẾT BAO, lời khen!', '么: the small one in 什么 and 怎么. 多, much, + 么: HOW, in praise!'), does: alone('nice') },
      { ch: '惊', word: '吃惊', only: PARTS.惊, say: V('忄 trái tim có sẵn. Viết 京 bên phải: 惊, giật mình. 吃 + 惊: NGẠC NHIÊN!', '忄, the heart, is there. Write 京 on the right: 惊, a fright. 吃 + 惊: SURPRISED!'), does: alone('news') },
      { ch: '竟', word: '竟然', only: PARTS.竟, say: V('音 âm thanh có sẵn. Viết 儿 bên dưới: 竟, rốt cuộc. 竟然: KHÔNG NGỜ!', '音, sound, is there. Write 儿 under it: 竟, in the end. 竟然: UNEXPECTEDLY!'), does: alone('wrong') },
    ],
    after: V('吃惊 là người. 竟然 là chuyện làm người ta 吃惊.', 'People are 吃惊. 竟然 tells what made them so.'),
  })),
  rv_s100c_signs: evening(impostor({
    who: 'sandy', words: ['多么', '吃惊', '竟然'], next: 'rv_s100c_hear1',
    say: V('Người viết biên bản buồn ngủ, mỗi lượt ghi sai một dòng. Dòng nào?', 'The one who writes the minutes is sleepy: one line is wrong each time. Which one?'),
    after: V('Biên bản sửa xong. Giờ nghe tiếp!', 'The minutes are mended. Now listen on!'),
    rounds: [
      { said: V('Đúng! Ai cũng há miệng: 非常吃惊. Thêm lượt nữa.', 'Right! Open mouths: 非常吃惊. Once more.'), stands: [
        good('多么好啊', '多么', 'nice', 'Nắng và hoa: 多么好啊 đúng rồi.', 'Sun and flowers: 多么好啊 is right.'), good('竟然错了', '竟然', 'wrong', '1 + 1 = 3: 竟然错了 đúng rồi.', '1 + 1 = 3: 竟然错了 is right.'), bad('都睡着了', '吃惊', 'news', '非常吃惊', 'news')] },
      { said: V('Đúng! Trời nắng thế này là 多么好啊. Lượt cuối.', 'Right! Sunshine like this: 多么好啊. Last one.'), stands: [
        bad('多么冷啊', '多么', 'nice', '多么好啊', 'nice'), good('非常吃惊', '吃惊', 'news', 'Ai cũng há miệng: 非常吃惊 đúng rồi.', 'Open mouths: 非常吃惊 is right.'), good('竟然错了', '竟然', 'wrong', 'Bài dễ mà bị gạch chéo: 竟然错了 đúng rồi.', 'An easy sum with a cross: 竟然错了 is right.')] },
      { said: V('', ''), stands: [
        good('非常吃惊', '吃惊', 'news', 'Tin mới làm mọi người giật mình: 非常吃惊 đúng rồi.', 'The news gives everyone a start: 非常吃惊 is right.'), bad('全都对了', '竟然', 'wrong', '竟然错了', 'wrong'), good('多么好啊', '多么', 'nice', 'Trời đẹp, hoa nở: 多么好啊 đúng rồi.', 'Fine weather: 多么好啊 is right.')] },
    ],
  })),
  rv_s100c_hear1: evening(heard(LAST, hearFour({
    row: FOUR_C, calls: CALLS_C, next: 'rv_s100c_ink1', name: () => LAST, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Bà kể chuyện trong lúc chờ đếm phiếu. Nghe rồi tới đúng hình!', 'She tells stories before the vote. Listen, and go to the right picture!'),
    after: V('Ba câu chuyện, ba nét mặt!', 'Three stories, three faces!'),
  }))),
  rv_s100c_ink1: evening(mend({
    who: 'tripitaka', words: ['多么', '吃惊', '竟然'], trace: true, hide: true, next: 'rv_s100c_teach2',
    get only() { return { 惊: PARTS.惊, 竟: PARTS.竟 }; },
    holes: [
      { hz: '多么', at: 1, caption: V('biết bao', 'how, so'), line: '多么' },
      { hz: '吃惊', at: 1, caption: V('ngạc nhiên', 'surprised'), line: '吃惊' },
      { hz: '竟然', at: 0, caption: V('không ngờ', 'unexpectedly'), line: '竟然' },
    ],
    say: i => [V('Mực trên bảng tin bị nhòe! “BIẾT BAO”: chữ cuối, 么.', 'The ink on the notice board ran! “HOW”: the last character, 么.'), V('“NGẠC NHIÊN”: chữ cuối, 惊.', '“SURPRISED”: the last character, 惊.'), V('“KHÔNG NGỜ”: chữ đầu, 竟.', '“UNEXPECTEDLY”: the first character, 竟.')][i],
    after: V('Bảng tin rõ rồi. Giờ tới phần quyết định!', 'The board is clear. Now for the decision!'),
  })),
  rv_s100c_teach2: evening(teach({
    who: 'tripitaka', next: 'rv_s100c_read',
    list: [
      { ch: '进', word: '进行', only: PARTS.进, say: V('辶 bước đi có sẵn. Viết 井 cái giếng bên trong: 进, tiến. 进 + 行 đi: TIẾN HÀNH!', '辶, walking, is there. Write 井, a well, in it: 进, forward. 进 + 行, to go: to CARRY OUT!'), does: alone('talks') },
      { ch: '通', word: '通过', only: PARTS.通, say: V('辶 có sẵn. Viết 甬 bên trong: 通, thông suốt. 通 + 过 qua: THÔNG QUA, VƯỢT QUA!', '辶 is there. Write 甬 in it: 通, an open way. 通 + 过, past: to PASS!'), does: alone('passed') },
      { ch: '为', word: SERVE, say: V('Chữ này bạn biết rồi: wèi là VÌ, CHO. Ở đây đọc wéi, thanh 2: LÀM, như 选他为班长!', 'You know it as wèi, FOR. Here it is said wéi, with the second tone: to serve AS, as in 选他为班长!'), does: alone('monitor') },
    ],
    after: V('为我们做饭 đọc wèi: nấu cho. 选他为班长 đọc wéi: làm. Nghe dấu!', '为我们做饭 is wèi, for us. 选他为班长 is wéi, as. Listen for the tone!'),
  })),
  rv_s100c_read: evening(readTo({
    who: 'sandy', name: V('Ba dòng trên bảng tin', 'Three lines on the notice board'), label: GO, button: HERE, words: ['进行', '通过', SERVE], row: DECIDED, next: 'rv_s100c_hear2',
    say: V('Ở làng, việc gì cũng bàn và bầu như thế. Đọc từng dòng: nó nói về hình nào?', 'This is how things are settled here. Read each line: which picture is it about?'),
    after: V('Dòng nào hình nấy!', 'Every line has its picture!'),
    notices: [
      { line: 'rv_s100_talks', words: ['进行'], need: 'talks', meant: LINE_C.talks, said: V('Đúng: đang thảo luận! Dòng tiếp theo.', 'Right: a discussion! Next line.') },
      { line: 'rv_s100_monitor', words: [SERVE], need: 'monitor', meant: LINE_C.monitor, said: V('Đúng: lớp trưởng mới! Còn một dòng.', 'Right: the new class monitor! One left.') },
      { line: 'rv_s100_passed', words: ['通过'], need: 'passed', meant: LINE_C.passed, said: V('', '') },
    ],
  })),
  rv_s100c_hear2: evening(heard(RADIO, hearFour({
    row: DECIDED, calls: DECIDED_CALLS, next: 'rv_s100c_say', name: () => RADIO, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Đài làng đọc lại ba dòng ấy. Không nhìn chữ, nghe rồi tới đúng hình!', 'The village radio reads those lines. No text this time: listen, and go to the right picture!'),
    after: V('Nghe được cả wéi rồi!', 'You can even hear the wéi!'),
  }))),
  rv_s100c_say: evening(counted(() => { turnC = 0; }, errands(beside(askC), {
    who: 'wukong', words: ['我们', '计划', '顺利', '通过', '大家', '选', '她', SERVE, '多么', '勇敢', '啊'], whole: true, next: 'rv_s100c_ink2',
    after: V('Tiểu Mãn đỏ mặt. Nhưng nêu tên thì chưa phải là bầu!', 'Xiaoman blushes. But to be named is not yet to be elected!'), rounds: ASKS_C,
  }))),
  rv_s100c_ink2: evening(mend({
    who: 'tripitaka', words: ['进行', '通过', SERVE, '竟然'], hide: true, next: 'rv_s100c_count',
    get only() { return { 进: PARTS.进, 通: PARTS.通, 然: PARTS.然 }; },
    holes: [
      { hz: '进行', at: 0, caption: V('tiến hành', 'to carry out'), line: '进行' },
      { hz: '通过', at: 0, caption: V('thông qua', 'to pass'), line: '通过' },
      { hz: '选她为代表', at: 2, caption: V('bầu làm đại diện (wéi)', 'elect her as … (wéi)'), line: SERVE },
      { hz: '竟然', at: 1, caption: V('không ngờ', 'unexpectedly'), line: '竟然' },
    ],
    say: i => [V('Viết lá phiếu từ trí nhớ! “TIẾN HÀNH”: chữ đầu, 进.', 'Write the ballot from memory! “TO CARRY OUT”: the first character, 进.'), V('“THÔNG QUA”: chữ đầu, 通.', '“TO PASS”: the first character, 通.'), V('“Bầu cô ấy LÀM đại diện”: chữ giữa, 为, đọc wéi.', '“Elect her AS representative”: the middle character, 为, said wéi.'), V('“KHÔNG NGỜ”: chữ cuối, 然.', '“UNEXPECTEDLY”: the last character, 然.')][i],
    after: V('Lá phiếu xong rồi. Giờ mới là lúc bầu!', 'The ballot is ready. Now comes the vote!'),
  })),
  rv_s100c_count: evening(chosen({
    label: V('Thế nào mới là bầu?', 'What makes it a vote?'), next: 'rv_s100c_items', line: 'rv_s100_count', button: V('Làm thế này', 'Do it like this'),
    say: V('Tên Tiểu Mãn đã được nêu. Còn phải làm gì nữa?', 'Xiaoman has been named. What else does it take?'),
    after: V('Một trăm cánh tay, có cả tay của bà!', 'A hundred hands, and hers among them!'),
    boards: [
      { k: 'name', what: 'votename', no: V('Ở đây mới chỉ có cái tên trên giấy. Chủ tọa nói 还不够: chưa đủ!', 'Here there is only a name on paper. The chair says 还不够: not enough yet!') },
      { k: 'chair', what: 'votechair', no: V('Ở đây chỉ mình chủ tọa giơ tay. 大家要举手: mọi người đều phải giơ!', 'Here only the chair raises a hand. 大家要举手: everybody has to!') },
      { k: 'all', what: 'voteall', then: 'rv_s100_counted' },
    ],
  })),
  rv_s100c_items: evening(heard(CHAIR, filling(ITEMS, MINUTES, {
    label: V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), words: ['进行', '通过', SERVE, '多么'], next: 'rv_s100c_decision', button: V('Ghi ở đây', 'Write it here'), slip: voice('mixup'),
    say: V('Chủ tọa đọc biên bản. Mỗi dòng ghi dưới hình nào?', 'The chair reads out the minutes. Under which picture does each line go?'),
    oops: V('Hai con rối giành micrô, nghe lại nhé.', 'Two puppets grab the microphone. Listen again.'), after: V('Biên bản đủ bốn dòng!', 'The minutes have all four lines!'),
  }))),
  rv_s100c_decision: evening(finishing(DECISION, {
    who: 'sandy', name: () => V('Bản quyết định', 'The decision'), label: HOLE, words: ['竟然', '通过', SERVE], next: 'rv_s100c_stamp', ask: CHOOSE, size: .95, from: .45,
    after: V('Bản quyết định đủ chữ. Chỉ còn thiếu con dấu!', 'The decision has all its words. Only the stamp is missing!'),
  })),
  rv_s100c_stamp: evening(chosen({
    label: V('Đóng dấu lên đâu?', 'Which one gets the stamp?'), next: 'rv_s100c_pig', line: 'rv_s100_stamp', who: GIRL, host: xiao, button: V('Đóng dấu', 'Stamp it'),
    say: V('Việc đầu tiên của người đại diện: đóng dấu đúng bản kế hoạch. Bản nào?', 'The representative’s first task: to stamp the right plan. Which one?'),
    after: V('Con cá mực nằm ngay ngắn dưới hai con đường!', 'The inky fish sits neatly under both roads!'),
    boards: [
      { k: 'double', what: 'plandouble', then: 'rv_s100_stamped' },
      { k: 'blank', what: 'planblank', no: V('Tờ này còn trắng! Tiểu Mãn nói 有两条路，还有灯: hai con đường và đèn!', 'This one is blank! Xiaoman says 有两条路，还有灯: two roads, and lamps!') },
      { k: 'single', what: 'plansingle', no: V('Bản này chỉ có một con đường, không có đèn. Phải là 两条路!', 'This one has a single road and no lamps. It must be 两条路!') },
    ],
  })),
  rv_s100c_pig: evening(readable(lies({
    words: ['多么', '吃惊', '进行', '通过'], next: 'rv_s100c_film',
    say: V('Bát Giới đọc bảng tin cho cả làng. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy reads the notice board to the village. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới được bầu: phụ trách bánh bao.', 'Pigsy is elected too: he is in charge of the buns.'),
    rounds: [
      claim('news', true, '吃惊', 'news', 'Ai cũng há miệng trước bản tin: 非常吃惊 nói đúng!', 'Every mouth is open at the news: 非常吃惊 is true!'),
      claim('talks', false, '进行', 'nice', 'Đây là hai người ngắm hoa dưới nắng, không ai thảo luận!', 'Two people enjoy the flowers there, and nobody holds a discussion!'),
      claim('passed', true, '通过', 'passed', '95 điểm: 顺利通过 nói đúng!', '95 points: 顺利通过 is true!'),
      claim('nice', false, '多么', 'talks', 'Đây là phòng học có bốn người đang bàn, đâu thấy thời tiết!', 'Four people talk in a classroom there, and no weather to be seen!'),
    ],
  }))),
  rv_s100c_film: evening(halves(tell({
    who: 'villager', name: () => GIRL, line: () => 'rv_s100_echo', next: 'rv_s100c_end', watch: ROOM,
    enter: () => { fresh(); see('machine', -2.4, -2.9, 1); xiao(.5, -2.6, { r: -.3 }); see('stamped', 2.8, -3, .9); place(5.1, .8); },
    text: () => V('Câu hỏi đầu tiên của người đại diện.', 'The representative’s first question.'),
  }))),
  rv_s100c_end: evening({
    who: 'wukong', read: true, apart: true, next: 'rv_s101a_intro', watch: () => ROOM, card: () => wonCard(VOICES_C, g),
    buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('rv_s100a_intro') }],
    enter: () => { see('circuit', -2.5, -2.9, 1); xiao(.1, -2.6, { r: .1, mood: 'cheer' }); last(2.5, -2.7, { r: -.3, mood: 'cheer' }); place(5, .7); tomorrow(...VOICES_C); sfx.win(); later(.6, () => say(lineOf('rv_s100_circuit'))); },
    say: V('大家选她为代表: bản vẽ gốc của cái máy được mở ra, có một đường mực lạ. Chơi lại chặng này, hay nghỉ ở đây?', '大家选她为代表: the machine’s first drawing is unrolled, and one ink line looks odd. Play this stage again, or rest here?'),
  }),
};

for (const [steps, from] of [[ONE, 'rv_s100a_intro'], [TWO, 'rv_s100b_intro'], [THREE, 'rv_s100c_intro']] as const) onMeadow(steps, from, V('Một trăm tiếng nói', 'A hundred voices'));
