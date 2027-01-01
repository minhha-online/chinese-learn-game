// The station that hears itself (design/stage-83-plan.md): Stage 83, the thirtieth of Land 4 (HSK 4).
// Chapter 83A tells a live voice from an advertisement and a listener's letter, chapter 83B finds today's clip among old ones, and chapter 83C finds who added a claim to a forwarded message, and lets a caller through.
import { say, sfx } from '../audio';
import { lineOf } from '../content/content';
import { PARTS, wonCard } from '../play/cards';
import { mend } from '../play/mend';
import { order as errands, type Errand } from '../play/order';
import { V, g, solved, to, type Step, type Target } from '../play/play';
import { clearCloth, spread, type Guest, type Thing } from '../world/picnic';
import { burst, clearProps } from '../world/scene';
import { craft, fresh, impostor, lies, poof, show, teach } from './feast';
import { counted, one, readTo, told } from './journey';
import { finishing, type Scene } from './land3stage39';
import { filling, type Spot, type Told } from './land3stage47';
import { at, beside, readable } from './lost';
import { hour, later, onMeadow, place, put, tell, tomorrow } from './picnic';
import { itsName } from './name';
import { halves } from './school';
import { ROOM, shine, thing } from './shop';
import { FOUR, hearFour, type Call, type Row } from './stop';

/** The new words of the three chapters (20 HSK 4 entries). */
export const ONAIR_A = ['广播', '收听', '听众', '记者', '广告', '会员', '互联网'];
export const ONAIR_B = ['网址', '网页', '网友', '网购', '线上', '线下', '视频'];
export const ONAIR_C = ['转发', '密码', '扫码', '假', '信息', '判断'];

type Both = ReturnType<typeof V>;
const REPORTER = V('Phóng viên', 'The reporter'), XIAO = V('Tiểu Mãn', 'Xiaoman'), CALLER = V('Y tá phòng khám', 'The nurse of the clinic');

/** In the studio of Echo Village Radio. */
const studio = (s: Step): Step => { const { enter } = s; return at('onair')(Object.assign(s, { enter: () => { hour(.3); enter?.(); } })); };
/** Somebody else than the one who stands there is heard. */
const heard = (who: Both, s: Step): Step => Object.assign(s, { name: () => who });
type Put = (x: number, z: number, more?: Partial<Guest>) => void;
const reporter: Put = (x, z, more = {}) => put('reporter', x, z, more), xiao: Put = (x, z, more = {}) => put('likeness', x, z, more), it: Put = (x, z, more = {}) => put('eater', x, z, { wears: 'new', ...more }), pig: Put = (x, z, more = {}) => put('pigsy', x, z, more);
/** Shows one thing alone while a character is taught. */
const alone = (what: Thing, size = 1.05) => (): void => { clearCloth(); show(what, 0, -2, size); shine(); };
/** What a chapter's orders do: somebody is glad when it is right, and Pigsy sits down with a wrong prop when it is not. */
const acts = (glad: Put, turn: () => number, good: readonly Thing[]) => (right: boolean): void => {
  clearCloth(); if (right) glad(-1.6, .3, { r: .4, mood: 'cheer' }); else pig(-1.5, .3, { r: .3, mood: 'sad' });
  show(right ? good[turn()] : 'gbbow', 1.2, 0, .9); poof(right);
};
/** A jar with a question mark stands among the things to listen for: nobody speaks of it. */
const spare = (i: number): Row[string] => one(i, 'bmspare', 'Cái lọ có dấu hỏi. Không ai nhắc tới nó.', 'A jar with a question mark. Nobody spoke of it.', .9);
const FIND = V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), THIS = V('Hình này', 'This one'), MORE = V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.');
const GO = V('Đọc rồi tới đúng hình', 'Read and go there'), HERE = V('Đặt ở đây', 'Put it here');
const GOLD = [0xffc23a, 0xfff1cf, 0xff8a2a];

// ---- Chapter 83A: Find a listener -----------------------------------------------------------------------------------------------------------
const FOUR_A: Row = {
  reporter: one(0, 'zbreporter', 'Một người cầm micro hỏi chuyện bác sĩ: 采访一位医生.', 'Somebody with a microphone talks to a doctor: 采访一位医生.', .9),
  says: one(1, 'zbsays', 'Cái đài báo tin mây mưa, không có ai bên cạnh: 明天有雨.', 'A radio tells of rain clouds, with nobody near: 明天有雨.', .9),
  crowd: one(2, 'zbcrowd', 'Bảy người trẻ đeo tai nghe: 很多年轻听众.', 'Seven young people with headphones: 很多年轻听众.', .9),
  tune: one(3, 'zbtune', 'Ông nội ghé tai vào cái đài lúc mặt trời mọc: 每天早上收听.', 'Grandpa leans in to the radio at sunrise: 每天早上收听.', .9),
};
const LINE_A = {
  says: V('广播里说，明天有雨: trên ĐÀI nói vậy.', '广播里说，明天有雨: the RADIO says so.'),
  tune: V('爷爷喜欢每天早上收听广播新闻: ông NGHE ĐÀI.', '爷爷喜欢每天早上收听广播新闻: he LISTENS to the radio.'),
  crowd: V('这个节目有很多年轻听众: THÍNH GIẢ trẻ.', '这个节目有很多年轻听众: young LISTENERS.'),
  reporter: V('那位记者正在采访一位医生: một PHÓNG VIÊN.', '那位记者正在采访一位医生: a REPORTER.'),
  ad: V('电视上正在播一个有趣的广告: QUẢNG CÁO.', '电视上正在播一个有趣的广告: an ADVERTISEMENT.'),
  member: V('办理会员卡可以打九折: thẻ HỘI VIÊN.', '办理会员卡可以打九折: a MEMBER’s card.'),
  net: V('现在互联网让生活方便多了: INTERNET.', '现在互联网让生活方便多了: the INTERNET.'),
};
const CALLS_A: Call[] = [
  { need: 'crowd', words: ['听众'], short: 'rv_s83_crowd', full: 'rv_s83_crowd_not', meant: LINE_A.crowd },
  { need: 'says', words: ['广播'], short: 'rv_s83_says', full: 'rv_s83_says_not', meant: LINE_A.says },
  { need: 'reporter', words: ['记者'], short: 'rv_s83_reporter', full: 'rv_s83_reporter_not', meant: LINE_A.reporter },
  { need: 'tune', words: ['收听'], short: 'rv_s83_tune', full: 'rv_s83_tune_not', meant: LINE_A.tune },
];
const SPOTS_A: Row = {
  net: one(0, 'zbnet', 'Quả cầu nối nhà, bạn, thư và bánh bao: 让生活方便多了.', 'A globe joined to a home, a friend, a letter and a bun: 让生活方便多了.', .9),
  ad: one(1, 'zbad', 'Cái bánh bao nhảy múa trên ti vi cạnh giá tiền: 有趣的广告.', 'A bun dances on television next to a price: 有趣的广告.', .9),
  spare: spare(2),
  member: one(3, 'zbmember', 'Tấm thẻ có ngôi sao, bên cạnh ghi 9折: 可以打九折.', 'A card with stars, and 9折 beside it: 可以打九折.', .9),
};
const SPOT_CALLS_A: Call[] = [
  { need: 'member', words: ['会员'], short: 'rv_s83_member', full: 'rv_s83_member_not', meant: LINE_A.member },
  { need: 'net', words: ['互联网'], short: 'rv_s83_net', full: 'rv_s83_net_not', meant: LINE_A.net },
  { need: 'ad', words: ['广告'], short: 'rv_s83_ad', full: 'rv_s83_ad_not', meant: LINE_A.ad },
];

let turnA = 0;
const askA = (): void => { reporter(-3.6, .2, { r: .4, mood: turnA === 0 ? 'wave' : '' }); show((['zbtune', 'zbcrowd', 'zbmember'] as const)[turnA] ?? 'zbmember', 3.6, -.3, .7); };
const doA = acts(reporter, () => turnA, ['zbtune', 'zbcrowd', 'zbmember']);
const actA = (_: string[], right: boolean): void => { doA(right); if (right) turnA++; };
const ASKS_A: Errand[] = [
  { slots: [['我们想', '小狗想'], ['收听', '吃完'], ['广播', '面包']], want: ['我们想', '收听', '广播'], about: ['想', '收听', '广播'], line: lineOf('rv_s83_ask_tune'), does: actA,
    say: V('Phóng viên hỏi các bạn tới làm gì. Nói: CHÚNG TÔI MUỐN NGHE ĐÀI PHÁT THANH.', 'The reporter asks why you came. Say: WE WANT TO LISTEN TO THE RADIO.'), said: V('Đúng! Cô ấy vặn to lên. Có người gọi tới.', 'Right! She turns it up. Somebody is on the line.'),
    gag: got => told(got.join(''), `${{ 我们想: 'Chúng tôi', 小狗想: 'Chó con' }[got[0]]} muốn ${{ 收听: 'nghe', 吃完: 'ăn hết' }[got[1]]} ${{ 广播: 'đài phát thanh', 面包: 'bánh mì' }[got[2]]}.`, `${{ 我们想: 'We want', 小狗想: 'The puppy wants' }[got[0]]} to ${{ 收听: 'listen to', 吃完: 'eat up' }[got[1]]} the ${{ 广播: 'radio', 面包: 'bread' }[got[2]]}.`, [
      V('Chó con đeo tai nghe, sủa theo bản tin. CHÚNG TÔI là 我们.', 'The puppy puts on headphones and barks along. WE is 我们.'), V('Bát Giới gặm cái ăng-ten, đài kêu ọt ọt. NGHE ĐÀI là 收听.', 'Pigsy gnaws the aerial, and the radio gurgles. To LISTEN IN is 收听.'), V('Cả nhóm ghé tai vào ổ bánh mì. Nó im lặng. ĐÀI PHÁT THANH là 广播.', 'Everybody listens to a loaf. It says nothing. The RADIO is 广播.')], got, ['我们想', '收听', '广播']) },
  { slots: [['这位听众', '这只小猫'], ['想回答', '想吃掉'], ['记者的问题', '记者的手机']], want: ['这位听众', '想回答', '记者的问题'], about: ['听众', '回答', '记者'], line: lineOf('rv_s83_ask_reply'), does: actA,
    say: V('Đèn đường dây nhấp nháy. Nói: THÍNH GIẢ NÀY MUỐN TRẢ LỜI CÂU HỎI CỦA PHÓNG VIÊN.', 'A line is blinking. Say: THIS LISTENER WANTS TO ANSWER THE REPORTER’S QUESTION.'), said: V('Đúng! Nhưng quảng cáo lại chen vào.', 'Right! But the advertisement cuts in again.'),
    gag: got => told(got.join(''), `${{ 这位听众: 'Thính giả này', 这只小猫: 'Con mèo này' }[got[0]]} muốn ${{ 想回答: 'trả lời', 想吃掉: 'ăn mất' }[got[1]]} ${{ 记者的问题: 'câu hỏi', 记者的手机: 'điện thoại' }[got[2]]} của phóng viên.`, `This ${{ 这位听众: 'listener', 这只小猫: 'kitten' }[got[0]]} wants to ${{ 想回答: 'answer', 想吃掉: 'eat' }[got[1]]} the reporter’s ${{ 记者的问题: 'question', 记者的手机: 'phone' }[got[2]]}.`, [
      V('Mèo con kêu “meo” đúng ba phút trên sóng. THÍNH GIẢ là 听众.', 'The kitten miaows on the air for three minutes. A LISTENER is 听众.'), V('Bát Giới há miệng, phóng viên giấu hết đồ đạc. TRẢ LỜI là 回答.', 'Pigsy opens his mouth, and the reporter hides everything. To ANSWER is 回答.'), V('Điện thoại reo trong túi áo cô ấy, không phải câu hỏi. CÂU HỎI là 问题.', 'A phone rings in her pocket, and that is no question. A QUESTION is 问题.')], got, ['这位听众', '想回答', '记者的问题']) },
  { slots: [['广告里的', '冰箱里的'], ['会员卡', '鸡蛋'], ['很便宜', '很好听']], want: ['广告里的', '会员卡', '很便宜'], about: ['广告', '会员', '便宜'], line: lineOf('rv_s83_ask_card'), does: actA,
    say: V('Kể lại điều quảng cáo rao: THẺ HỘI VIÊN TRONG QUẢNG CÁO RẤT RẺ.', 'Say what the advertisement sells: THE MEMBERSHIP CARD IN THE ADVERTISEMENT IS VERY CHEAP.'),
    gag: got => told(got.join(''), `${{ 会员卡: 'Thẻ hội viên', 鸡蛋: 'Quả trứng' }[got[1]]} trong ${{ 广告里的: 'quảng cáo', 冰箱里的: 'tủ lạnh' }[got[0]]} rất ${{ 很便宜: 'rẻ', 很好听: 'êm tai' }[got[2]]}.`, `The ${{ 会员卡: 'membership card', 鸡蛋: 'egg' }[got[1]]} in the ${{ 广告里的: 'advertisement', 冰箱里的: 'fridge' }[got[0]]} ${{ 很便宜: 'is very cheap', 很好听: 'sounds lovely' }[got[2]]}.`, [
      V('Mở tủ ra, thứ bên trong đông cứng. QUẢNG CÁO là 广告.', 'You open the fridge, and what is inside is frozen. An ADVERTISEMENT is 广告.'), V('Quả trứng lăn tới quầy đòi giảm giá. THẺ HỘI VIÊN là 会员卡.', 'An egg rolls up and asks for a discount. A MEMBER’S CARD is 会员卡.'), V('Bát Giới áp tai nghe thử, chẳng có nhạc. RẺ là 便宜.', 'Pigsy puts his ear to it, and there is no music. CHEAP is 便宜.')], got, ['广告里的', '会员卡', '很便宜']) },
];

type Socket = 'live' | 'ad' | 'mail' | 'card';
const SOCKETS: Spot<Socket>[] = [
  { k: 'mail', x: -4.2, open: 'zbqsmail', full: 'zblsmail', is: V('Đây là một bức thư có dấu niêm phong.', 'This is a letter with a seal.') },
  { k: 'card', x: -1.4, open: 'zbqscard', full: 'zblscard', is: V('Đây là tấm thẻ có ngôi sao.', 'This is a card with a star.') },
  { k: 'live', x: 1.4, open: 'zbqslive', full: 'zblslive', is: V('Đây là người đang nói vào micro.', 'This is somebody who speaks into a microphone.') },
  { k: 'ad', x: 4.2, open: 'zbqsad', full: 'zblsad', is: V('Đây là cái nhãn ghi giá tiền.', 'This is a tag with a price on it.') },
];
const ROUTED: Told<Socket>[] = [
  { need: 'live', key: 'rv_s83_to_live', words: ['记者'], meant: V('请找记者: PHÓNG VIÊN đang nói lúc này.', '请找记者: the REPORTER, who speaks right now.'), said: V('Đúng: giọng thật, đang nói! Còn hai đường dây.', 'Right: a live voice! Two lines left.') },
  { need: 'ad', key: 'rv_s83_to_ad', words: ['广告'], meant: V('请找广告: QUẢNG CÁO chỉ muốn bán hàng.', '请找广告: the ADVERTISEMENT only wants to sell.'), said: V('Đúng: quảng cáo ra khỏi bàn phát sóng! Còn một.', 'Right: the advertisement is off the desk! One left.') },
  { need: 'mail', key: 'rv_s83_to_mail', words: ['听众'], meant: V('请找听众的回答: thư của THÍNH GIẢ.', '请找听众的回答: the LISTENER’s letter.'), said: V('', '') },
];

const ONE: Record<string, Step> = {
  rv_s83a_intro: studio(halves(tell({
    who: 'villager', name: () => REPORTER, line: () => 'rv_s83_ask', next: 'rv_s83a_teach1', watch: ROOM,
    enter: () => { fresh(); show('zbdesk', -2.6, -3.2, 1); reporter(.2, -2.6, { r: -.2, mood: 'wave' }); xiao(1.9, -2.6, { r: -.4 }); place(4.9, .7); },
    text: () => V('Phóng viên của Đài Làng Tiếng Vọng hỏi thính giả. Một quảng cáo lập tức nhại lại y nguyên câu ấy, bằng chính giọng của cô.', 'The reporter of Echo Village Radio puts a question to her listeners. An advertisement at once repeats the same words, in her own voice.'),
  }))),
  rv_s83a_teach1: studio(teach({
    who: 'sandy', next: 'rv_s83a_signs',
    list: [
      { ch: '播', word: '广播', only: PARTS.播, say: V('扌 bàn tay có sẵn. Viết 番 bên phải: 播, gieo hạt. 广 rộng + 播: PHÁT THANH!', '扌, a hand, is there. Write 番 on the right: 播, to sow. 广, wide, + 播: the RADIO!'), does: alone('zbsays') },
      { ch: '收', word: '收听', only: PARTS.收, say: V('丩 bên trái có sẵn. Viết 攵 bên phải: 收, thu nhận. 收 + 听 nghe: NGHE ĐÀI!', '丩 is on the left. Write 攵 on the right: 收, to receive. 收 + 听, to hear: to LISTEN IN!'), does: alone('zbtune') },
      { ch: '众', word: '听众', say: V('Ba người 人 đứng thành đám: 众, đông người. 听 nghe + 众: THÍNH GIẢ!', 'Three people, 人, make a crowd: 众. 听, to listen, + 众: LISTENERS!'), does: alone('zbcrowd') },
      { ch: '记', word: '记者', only: PARTS.记, say: V('讠 lời nói có sẵn. Viết 己 bên phải: 记, ghi lại. 记 + 者 người: PHÓNG VIÊN!', '讠, speech, is there. Write 己 on the right: 记, to note. 记 + 者, a person: a REPORTER!'), does: alone('zbreporter') },
    ],
    after: V('记者 nói trên 广播, 听众 thì 收听. Đủ cả rồi!', 'A 记者 speaks on the 广播, and 听众 收听. All complete!'),
  })),
  rv_s83a_signs: studio(impostor({
    who: 'sandy', words: ['广播', '收听', '听众', '记者', '工资', '粗心', '重点'], next: 'rv_s83a_hear1',
    say: V('Tiếng vọng làm nhãn trên tường nhảy lung tung, mỗi lượt sai một nhãn. Cái nào?', 'The echo has shaken the labels on the wall, and each time one is wrong. Which one?'),
    after: V('Nhãn đúng hết rồi. Giờ đeo tai nghe vào!', 'The labels are right. Now put the headphones on!'),
    rounds: [
      { said: V('Đúng! Người cầm micro đi hỏi chuyện là 记者. Thêm lượt nữa.', 'Right! Who asks with a microphone is a 记者. Once more.'), stands: [
        { hz: '听众', under: thing('zbcrowd', .9), no: V('Ai cũng đeo tai nghe: 听众 đúng rồi.', 'Everybody wears headphones: 听众 is right.'), words: ['听众'] },
        { hz: '粗心', under: thing('zbreporter', .9), lies: true, truth: '记者', words: ['粗心', '记者'] },
        { hz: '广播', under: thing('zbsays', .9), no: V('Cái đài đang phát tin: 广播 đúng rồi.', 'The radio is on: 广播 is right.'), words: ['广播'] },
      ] },
      { said: V('Đúng! Đám người đeo tai nghe là 听众. Lượt cuối.', 'Right! The crowd with headphones are 听众. Last one.'), stands: [
        { hz: '工资', under: thing('zbcrowd', .9), lies: true, truth: '听众', words: ['工资', '听众'] },
        { hz: '收听', under: thing('zbtune', .9), no: V('Ông ghé tai nghe đài: 收听 đúng rồi.', 'He leans in to the radio: 收听 is right.'), words: ['收听'] },
        { hz: '记者', under: thing('zbreporter', .9), no: V('Cầm micro hỏi bác sĩ: 记者 đúng rồi.', 'A microphone and questions: 记者 is right.'), words: ['记者'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '记者', under: thing('zbreporter', .9), no: V('Đang phỏng vấn bác sĩ: 记者 đúng rồi.', 'Interviewing a doctor: 记者 is right.'), words: ['记者'] },
        { hz: '听众', under: thing('zbcrowd', .9), no: V('Bảy người cùng nghe: 听众 đúng rồi.', 'Seven people listen: 听众 is right.'), words: ['听众'] },
        { hz: '重点', under: thing('zbtune', .9), lies: true, truth: '收听', words: ['重点', '收听'] },
      ] },
    ],
  })),
  rv_s83a_hear1: studio(heard(REPORTER, hearFour({
    row: FOUR_A, calls: CALLS_A, next: 'rv_s83a_ink1', name: () => REPORTER, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Phóng viên thử micro từng câu một. Nghe rồi tới đúng hình!', 'The reporter tests the microphone, line by line. Listen, and go to the right picture!'),
    after: V('Bốn câu rõ ràng, không lẫn tiếng vọng nào!', 'Four clear lines, and no echo among them!'),
  }))),
  rv_s83a_ink1: studio(mend({
    who: 'tripitaka', words: ['广播', '收听', '听众', '记者'], trace: true, hide: true, next: 'rv_s83a_teach2',
    get only() { return { 播: PARTS.播, 收: PARTS.收, 记: PARTS.记 }; },
    holes: [
      { hz: '广播', at: 1, caption: V('phát thanh', 'the radio'), line: '广播' },
      { hz: '收听', at: 0, caption: V('nghe đài', 'to listen in'), line: '收听' },
      { hz: '听众', at: 1, caption: V('thính giả', 'listeners'), line: '听众' },
      { hz: '记者', at: 0, caption: V('phóng viên', 'a reporter'), line: '记者' },
    ],
    say: i => [V('Nhật ký phát sóng nhoè mực! “PHÁT THANH”: chữ cuối, 播.', 'The log of the station is smudged! “THE RADIO”: the last character, 播.'), V('“NGHE ĐÀI”: chữ đầu, 收.', '“TO LISTEN IN”: the first character, 收.'), V('“THÍNH GIẢ”: chữ cuối, 众.', '“LISTENERS”: the last character, 众.'), V('“PHÓNG VIÊN”: chữ đầu, 记.', '“A REPORTER”: the first character, 记.')][i],
    after: V('Nhật ký đọc được rồi. Vậy tiếng nhại kia từ đâu ra?', 'The log can be read. So where does that echo come from?'),
  })),
  rv_s83a_teach2: studio(teach({
    who: 'tripitaka', next: 'rv_s83a_read',
    list: [
      { ch: '告', word: '广告', say: V('Con bò 牛 trên cái miệng 口: 告, báo cho biết. 广 rộng + 告: QUẢNG CÁO!', 'An ox on top and a mouth, 口, below: 告, to tell. 广, wide, + 告: an ADVERTISEMENT!'), does: alone('zbad') },
      { ch: '会', word: '会员', only: PARTS.会, say: V('Mái 人 có sẵn. Viết 云 ở dưới: 会, họp lại. 会 + 员 người: HỘI VIÊN!', 'The roof, 人, is there. Write 云 below: 会, to meet. 会 + 员, a person: a MEMBER!'), does: alone('zbmember') },
      { ch: '互', word: '互联网', say: V('Hai cái móc cài vào nhau: 互, lẫn nhau. 互 + 联 nối + 网 lưới: INTERNET!', 'Two hooks that hold each other: 互. 互 + 联, to join, + 网, a net: the INTERNET!'), does: alone('zbnet') },
    ],
    after: V('广告 rao thẻ 会员 khắp 互联网. Ồn thật!', 'The 广告 sells 会员 cards all over the 互联网. What a noise!'),
  })),
  rv_s83a_read: studio(readTo({
    who: 'sandy', name: V('Giấy nhớ trên bàn máy', 'Notes on the console'), label: GO, button: HERE, words: ['广告', '会员', '互联网'], row: SPOTS_A, next: 'rv_s83a_hear2',
    say: V('Ba mẩu giấy dán trên bàn máy. Đọc từng mẩu: nó nói về hình nào?', 'Three notes are stuck to the console. Read each one: which picture is it about?'),
    after: V('Ba mẩu giấy về đúng chỗ rồi!', 'All three notes are in their places!'),
    notices: [
      { line: 'rv_s83_ad', words: ['广告'], need: 'ad', meant: LINE_A.ad, said: V('Đúng: bánh bao nhảy múa để bán hàng! Mẩu tiếp theo.', 'Right: a bun that dances to sell! Next note.') },
      { line: 'rv_s83_net', words: ['互联网'], need: 'net', meant: LINE_A.net, said: V('Đúng: tấm lưới nối mọi thứ! Còn một mẩu.', 'Right: the net that joins it all! One left.') },
      { line: 'rv_s83_member', words: ['会员'], need: 'member', meant: LINE_A.member, said: V('', '') },
    ],
  })),
  rv_s83a_hear2: studio(heard(XIAO, hearFour({
    row: SPOTS_A, calls: SPOT_CALLS_A, next: 'rv_s83a_say', name: () => XIAO, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Tiểu Mãn đọc các tin nhắn gửi tới đài. Nghe rồi tới đúng hình!', 'Xiaoman reads out what was sent to the station. Listen, and go to the right picture!'),
    after: V('Tin nào ra tin nấy, Tiểu Mãn gật đầu!', 'Every message in its place, and Xiaoman nods!'),
  }))),
  rv_s83a_say: studio(counted(() => { turnA = 0; }, errands(beside(askA), {
    who: 'wukong', words: ['想', '收听', '广播', '听众', '回答', '记者', '广告', '会员', '便宜'], whole: true, next: 'rv_s83a_ink2',
    after: V('Đài đã mở, có người gọi, quảng cáo đã lộ mặt.', 'The radio is on, a caller waits, and the advertisement is found out.'), rounds: ASKS_A,
  }))),
  rv_s83a_ink2: studio(mend({
    who: 'tripitaka', words: ['广告', '会员', '互联网', '广播'], hide: true, next: 'rv_s83a_route',
    get only() { return { 会: PARTS.会, 播: PARTS.播 }; },
    holes: [
      { hz: '广告', at: 1, caption: V('quảng cáo', 'an advertisement'), line: '广告' },
      { hz: '会员', at: 0, caption: V('hội viên', 'a member'), line: '会员' },
      { hz: '互联网', at: 0, caption: V('internet', 'the Internet'), line: '互联网' },
      { hz: '广播', at: 1, caption: V('phát thanh', 'the radio'), line: '广播' },
    ],
    say: i => [V('Viết nhãn đường dây từ trí nhớ! “QUẢNG CÁO”: chữ cuối, 告.', 'Write the labels of the lines from memory! “AN ADVERTISEMENT”: the last character, 告.'), V('“HỘI VIÊN”: chữ đầu, 会.', '“A MEMBER”: the first character, 会.'), V('“INTERNET”: chữ đầu, 互.', '“THE INTERNET”: the first character, 互.'), V('“PHÁT THANH”: chữ cuối, 播.', '“THE RADIO”: the last character, 播.')][i],
    after: V('Đường dây nào cũng có nhãn. Giờ nối cho đúng!', 'Every line has its label. Now connect them right!'),
  })),
  rv_s83a_route: studio(heard(REPORTER, filling(SOCKETS, ROUTED, {
    label: V('Nghe rồi tìm đúng đường dây', 'Listen and find the line'), words: ['记者', '广告', '听众'], next: 'rv_s83a_pig', button: V('Nối dây này', 'Connect this one'), slip: 'gbbow',
    say: V('Bốn đường dây chưa bật đèn. Nghe xem cần đường nào, rồi nối đúng đường ấy!', 'Four lines are still dark. Listen for the one that is wanted, and connect it!'),
    oops: V('Loa rao “mua một tặng một” ầm cả làng. Nghe lại nhé.', 'The loudspeakers shout “buy one, get one free” over the village. Listen again.'), after: V('Đúng dây cả ba! Lá thư của thính giả lên sóng.', 'All three lines are right! The listener’s letter is on the air.'),
  }))),
  rv_s83a_pig: studio(readable(lies({
    words: ['广播', '会员', '互联网', '听众'], next: 'rv_s83a_end',
    say: V('Bát Giới làm phát thanh viên thử việc. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy tries out as an announcer. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới xin làm thẻ hội viên quán bánh bao. Phóng viên bấm nút tắt tiếng.', 'Pigsy asks for a member’s card at the bun shop. The reporter presses mute.'),
    rounds: [
      { line: lineOf('rv_s83_morning'), honest: true, words: ['广播'], no: V('Mặt trời mới mọc, ông ngồi bên đài: 每天早上都听广播 nói đúng!', 'The sun is rising, and he sits by the radio: 每天早上都听广播 is true!'), scene: () => show('zbtune', 1.4, .1, .95) },
      { line: lineOf('rv_s83_crowd'), honest: false, words: ['听众'], no: V('Đây là tấm thẻ giảm giá, đâu có thính giả nào!', 'That is a discount card, and there is no listener in it!'), scene: () => show('zbmember', 1.4, .1, .95) },
      { line: lineOf('rv_s83_net'), honest: true, words: ['互联网'], no: V('Tấm lưới nối nhà, bạn và thư: 互联网 nói đúng!', 'A net that joins homes, friends and letters: 互联网 is true!'), scene: () => show('zbnet', 1.4, .1, .95) },
      { line: lineOf('rv_s83_member'), honest: false, words: ['会员'], no: V('Đây là phóng viên hỏi chuyện bác sĩ, đâu có thẻ hội viên!', 'That is a reporter with a doctor, and there is no member’s card!'), scene: () => show('zbreporter', 1.4, .1, .95) },
    ],
  }))),
  rv_s83a_end: studio({
    who: 'wukong', read: true, apart: true, next: 'rv_s83b_intro', watch: () => ROOM, card: () => wonCard(ONAIR_A, g),
    enter: () => { show('zblsmail', -2.6, -3.2, .95); reporter(-.1, -2.7, { r: .2, mood: 'cheer' }); xiao(1.8, -2.6, { r: -.4, mood: 'cheer' }); place(4.9, .6); tomorrow(...ONAIR_A); sfx.win(); later(.6, () => say(lineOf('rv_s83_placed'))); },
    say: V('听众的回答到了: thư của thính giả tới rồi! Kênh thính giả đã mở, nhưng chỉ có một lá. Nghỉ ở đây hay đi tiếp?', '听众的回答到了: a listener has answered! The listeners’ line is open, but there is only one letter. Rest here, or go on?'),
  }),
};

// ---- Chapter 83B: The missing audience ------------------------------------------------------------------------------------------------------
const FOUR_B: Row = {
  page: one(0, 'zbpage', 'Cửa sổ trình duyệt với mặt buồn và dấu X: 打不开了.', 'A browser window with a sad face and a cross: 打不开了.', .9),
  shop: one(1, 'zbshop', 'Bấm điện thoại, và một thùng hàng tới: 年轻人喜欢网购.', 'A tap on the phone, and a parcel comes: 年轻人喜欢网购.', .9),
  site: one(2, 'zbsite', 'Thanh địa chỉ thiếu ba chữ cuối, có người gãi đầu: 你记得网址吗.', 'An address with its end missing, and somebody wonders: 你记得网址吗.', .9),
  pal: one(3, 'zbpal', 'Hai người ở hai màn hình cùng nói về phim: 和网友讨论电影.', 'Two people on two screens talk about a film: 和网友讨论电影.', .9),
};
const LINE_B = {
  site: V('你记得那个网站的网址吗: hỏi ĐỊA CHỈ WEB.', '你记得那个网站的网址吗: the WEB ADDRESS.'),
  page: V('这个网页打不开了: TRANG WEB không mở được.', '这个网页打不开了: a WEB PAGE that will not open.'),
  pal: V('他经常和网友讨论电影: với BẠN MẠNG.', '他经常和网友讨论电影: with ONLINE FRIENDS.'),
  shop: V('现在很多年轻人喜欢网购: MUA QUA MẠNG.', '现在很多年轻人喜欢网购: SHOPPING ONLINE.'),
  online: V('今天下午我们有一次线上会议: họp TRỰC TUYẾN.', '今天下午我们有一次线上会议: an ONLINE meeting.'),
  offline: V('周末我们准备参加一个线下活动: GẶP TRỰC TIẾP.', '周末我们准备参加一个线下活动: an event FACE TO FACE.'),
  video: V('我每天晚上都会看中文学习视频: xem VIDEO.', '我每天晚上都会看中文学习视频: a VIDEO.'),
};
const CALLS_B: Call[] = [
  { need: 'shop', words: ['网购'], short: 'rv_s83_shop', full: 'rv_s83_shop_not', meant: LINE_B.shop },
  { need: 'site', words: ['网址'], short: 'rv_s83_site', full: 'rv_s83_site_not', meant: LINE_B.site },
  { need: 'pal', words: ['网友'], short: 'rv_s83_pal', full: 'rv_s83_pal_not', meant: LINE_B.pal },
  { need: 'page', words: ['网页'], short: 'rv_s83_page', full: 'rv_s83_page_not', meant: LINE_B.page },
];
const SPOTS_B: Row = {
  spare: spare(0),
  video: one(1, 'zbvideo', 'Buổi tối, một màn hình có nút phát và chữ 中文: 每天晚上都会看.', 'At night, a screen with a play button and the word 中文: 每天晚上都会看.', .9),
  offline: one(2, 'zboffline', 'Ba người ngồi quanh tấm khăn trong công viên cuối tuần: 参加活动.', 'Three people round a cloth in the park at the weekend: 参加活动.', .9),
  online: one(3, 'zbonline', 'Bốn gương mặt chia một màn hình, đồng hồ chỉ ba giờ: 今天下午的会议.', 'Four faces on one screen, and a clock at three: 今天下午的会议.', .9),
};
const SPOT_CALLS_B: Call[] = [
  { need: 'offline', words: ['线下'], short: 'rv_s83_offline', full: 'rv_s83_offline_not', meant: LINE_B.offline },
  { need: 'video', words: ['视频'], short: 'rv_s83_video', full: 'rv_s83_video_not', meant: LINE_B.video },
  { need: 'online', words: ['线上'], short: 'rv_s83_online', full: 'rv_s83_online_not', meant: LINE_B.online },
];

let turnB = 0;
const askB = (): void => { xiao(-3.6, .2, { r: .4, mood: turnB === 0 ? 'wave' : '' }); show((['zbsite', 'zbonline', 'zbvideo'] as const)[turnB] ?? 'zbvideo', 3.6, -.3, .7); };
const doB = acts(xiao, () => turnB, ['zbsite', 'zbonline', 'zbvideo']);
const actB = (_: string[], right: boolean): void => { doB(right); if (right) turnB++; };
const ASKS_B: Errand[] = [
  { slots: [['这个网页', '这个鸡蛋'], ['的网址', '的帽子'], ['是什么', '在跳舞']], want: ['这个网页', '的网址', '是什么'], about: ['网页', '网址', '什么'], line: lineOf('rv_s83_ask_site'), does: actB,
    say: V('Tiểu Mãn cầm tờ giấy bị rách. Hỏi: ĐỊA CHỈ CỦA TRANG WEB NÀY LÀ GÌ?', 'Xiaoman holds a torn note. Ask: WHAT IS THE ADDRESS OF THIS WEB PAGE?'), said: V('Đúng! Cô ấy chép lại đủ. Giờ hỏi về cuộc họp.', 'Right! She copies it out. Now for the meeting.'),
    gag: got => told(got.join(''), `${{ 的网址: 'Địa chỉ web', 的帽子: 'Cái mũ' }[got[1]]} của ${{ 这个网页: 'trang web này', 这个鸡蛋: 'quả trứng này' }[got[0]]} ${{ 是什么: 'là gì?', 在跳舞: 'đang nhảy múa.' }[got[2]]}`, `The ${{ 的网址: 'web address', 的帽子: 'hat' }[got[1]]} of this ${{ 这个网页: 'web page', 这个鸡蛋: 'egg' }[got[0]]} ${{ 是什么: 'is what?', 在跳舞: 'is dancing.' }[got[2]]}`, [
      V('Quả trứng đỏ mặt, nó chưa bao giờ lên mạng. TRANG WEB là 网页.', 'The egg blushes, as it has never been online. A WEB PAGE is 网页.'), V('Màn hình đội mũ rơm, trông rất bảnh. ĐỊA CHỈ WEB là 网址.', 'The screen puts on a straw hat and looks smart. A WEB ADDRESS is 网址.'), V('Mấy chữ cái xoay vòng, không ai chép kịp. Hỏi LÀ GÌ bằng 是什么.', 'The letters twirl, and nobody can copy them. WHAT IS IT is 是什么.')], got, ['这个网页', '的网址', '是什么']) },
  { slots: [['今天的会议', '今天的蛋糕'], ['在线上', '在树上'], ['开', '睡觉']], want: ['今天的会议', '在线上', '开'], about: ['会议', '线上', '开'], line: lineOf('rv_s83_ask_meet'), does: actB,
    say: V('Phòng họp vắng tanh. Giải thích: CUỘC HỌP HÔM NAY HỌP TRỰC TUYẾN.', 'The meeting room is empty. Explain: TODAY’S MEETING IS HELD ONLINE.'), said: V('Đúng! Hoá ra họ ở trên màn hình. Còn đoạn phim.', 'Right! They were on the screen all along. Now the clip.'),
    gag: got => told(got.join(''), `${{ 今天的会议: 'Cuộc họp', 今天的蛋糕: 'Cái bánh' }[got[0]]} hôm nay ${{ 开: 'mở', 睡觉: 'ngủ' }[got[2]]} ${{ 在线上: 'trực tuyến', 在树上: 'trên cây' }[got[1]]}.`, `Today’s ${{ 今天的会议: 'meeting', 今天的蛋糕: 'cake' }[got[0]]} ${{ 开: 'opens', 睡觉: 'sleeps' }[got[2]]} ${{ 在线上: 'online', 在树上: 'in a tree' }[got[1]]}.`, [
      V('Cái bánh ngồi ghế chủ toạ, ai cũng cầm nĩa. CUỘC HỌP là 会议.', 'The cake takes the chair, and everybody holds a fork. A MEETING is 会议.'), V('Bốn người ôm cành cây, ghi biên bản lên lá. TRỰC TUYẾN là 线上.', 'Four people cling to branches and write on leaves. ONLINE is 线上.'), V('Cả màn hình ngáy đều, chỉ Bát Giới còn thức. MỞ họp là 开.', 'The whole screen snores, and only Pigsy is awake. To HOLD a meeting is 开.')], got, ['今天的会议', '在线上', '开']) },
  { slots: [['请把视频', '请把椅子'], ['发给', '借给'], ['网友', '老虎']], want: ['请把视频', '发给', '网友'], about: ['视频', '发', '网友'], line: lineOf('rv_s83_ask_send'), does: actB,
    say: V('Có người ở xa muốn xem lại. Nói: HÃY GỬI VIDEO CHO BẠN MẠNG.', 'Somebody far away wants to watch it. Say: PLEASE SEND THE VIDEO TO THE ONLINE FRIEND.'),
    gag: got => told(got.join(''), `Hãy ${{ 发给: 'gửi', 借给: 'cho mượn' }[got[1]]} ${{ 请把视频: 'video', 请把椅子: 'cái ghế' }[got[0]]}, người nhận là ${{ 网友: 'bạn mạng', 老虎: 'con hổ' }[got[2]]}.`, `Please ${{ 发给: 'send', 借给: 'lend' }[got[1]]} the ${{ 请把视频: 'video', 请把椅子: 'chair' }[got[0]]} to the ${{ 网友: 'online friend', 老虎: 'tiger' }[got[2]]}.`, [
      V('Cái ghế kẹt trong đường dây, kêu cọt kẹt. VIDEO là 视频.', 'The chair is stuck in the wire and creaks. A VIDEO is 视频.'), V('Cho mượn thì ngày mai phải trả lại đấy! GỬI CHO là 发给.', 'What is lent must come back tomorrow! To SEND to is 发给.'), V('Con hổ xem xong, vẫy đuôi đòi xem tập hai. BẠN MẠNG là 网友.', 'The tiger watches it and asks for part two. An ONLINE FRIEND is 网友.')], got, ['请把视频', '发给', '网友']) },
];

/** Where people met, and how to find them, with one word gone. */
const GAPS: Scene[] = [
  { strip: 'zbseqpark', start: '大家在公园见面，这是□活动。', want: '线下', signs: ['线上', '线下', '网购'], line: 'rv_s83_seq_park', words: ['线下'], about: V('Ba người bạn ngồi quanh tấm khăn dưới cây.', 'Three friends sit round a cloth under the trees.'), said: V('Đúng: gặp nhau tận nơi là 线下. Dòng tiếp theo.', 'Right: they meet in person, so 线下. Next line.'),
    oops: { 线上: ['zbonline', V('线上 là mỗi người một màn hình. Ở đây họ ngồi cạnh nhau!', '线上 means everybody at a screen. Here they sit side by side!')], 网购: ['zbshop', V('网购 là mua hàng qua mạng. Họ có mua gì đâu, chỉ ngồi chơi!', '网购 is buying online. They buy nothing here, they just sit together!')] } },
  { strip: 'zbseqdesk', start: '我们在电脑前开□会议。', want: '线上', signs: ['网友', '线下', '线上'], line: 'rv_s83_seq_desk', words: ['线上'], about: V('Bốn gương mặt, một màn hình.', 'Four faces, one screen.'), said: V('Đúng: họp qua màn hình là 线上. Còn hai dòng.', 'Right: a meeting on a screen is 线上. Two lines left.'),
    oops: { 网友: ['zbpal', V('网友 là người. Câu này tả CÁCH họp, qua mạng hay tận nơi!', '网友 is a person. This line says HOW they meet, on a screen or in a room!')], 线下: ['zboffline', V('线下 là gặp tận nơi. Còn đây ai cũng ngồi trước máy tính!', '线下 is face to face. But here everybody sits at a computer!')] } },
  { strip: 'zbseqaddress', start: '有了□，就能找到这个网站。', want: '网址', signs: ['网址', '网友', '网购'], line: 'rv_s83_seq_address', words: ['网址'], about: V('Thanh địa chỉ còn thiếu, cái kính lúp chờ sẵn.', 'The address bar has a gap, and a magnifying glass waits.'), said: V('Đúng: có địa chỉ là tìm ra. Dòng cuối.', 'Right: the address leads there. Last line.'),
    oops: { 网友: ['zbpal', V('网友 là người bạn. Người thì chỉ đường được, nhưng ô kia cần một địa chỉ!', '网友 is a friend. The bar in the picture wants an address!')], 网购: ['zbshop', V('网购 là mua hàng. Mua một thùng bánh cũng không ra trang web!', '网购 is buying. A box of buns does not lead to a website!')] } },
  { strip: 'zbseqpal', start: '他没见过这位□。', want: '网友', signs: ['网页', '网友', '网址'], line: 'rv_s83_seq_pal', words: ['网友'], about: V('Cô ấy chỉ có trên màn hình. Ngoài đời trông thế nào?', 'She is only on the screen. What is she like in real life?'), said: V('', ''),
    oops: { 网页: ['zbpage', V('位 đếm người. 网页 là một trang, không phải một người!', '位 counts people. 网页 is a page, and not a person!')], 网址: ['zbsite', V('位 đếm người. 网址 là địa chỉ, đâu có mặt mũi!', '位 counts people. 网址 is an address, and has no face!')] } },
];

/** Three clips, all with the same new caption, 今天！. The old one is real, but it is two months old. It asks for no word, so it counts for none. */
const CLIPS = [['old', -2.8], ['other', 0], ['live', 2.8]] as const;
const clip: Step = {
  who: 'villager', name: () => REPORTER, label: V('Video nào là của hôm nay?', 'Which video is today’s?'), next: 'rv_s83b_pig', apart: true, watch: () => FOUR,
  get line() { return lineOf('rv_s83_today'); },
  say: V('Video nào cũng dán chữ 今天！ Đừng tin dòng chữ dán: so ngày với tấm lịch, rồi nhìn việc trong hình.', 'Every video has 今天！ stuck on it. Do not trust the sticker: check the date against the programme, and then look at what is going on.'),
  after: V('Đoạn mới lên sóng. Đoạn cũ là phim thật, chỉ có lời dán là sai!', 'The new clip goes on the air. The old one is real, and only its caption was wrong!'),
  enter: () => { clearCloth(); clearProps(); spread.set('zbplan', { x: 0, z: -3.2, y: 1.7, size: 1 }); for (const [k, x] of CLIPS) show(`zbclip${k}`, x, -.7, .92); place(2.8, 4.8); },
  go: (): Target[] => CLIPS.map(([k, x]): Target => ({ x, z: 1.1, reach: 1.3, y: 3.4, id: k, button: V('Phát video này', 'Play this one'), ...k === 'live'
    ? { act: () => { clearCloth(); show('zbcliplive', 0, -1.9, 1.1); reporter(-3.4, -1.3, { r: .4, mood: 'cheer' }); xiao(3.4, -1.3, { r: -.4, mood: 'cheer' }); burst(0, 2, -1.2, 34, GOLD); solved(lineOf('rv_s83_found')); } }
    : { no: k === 'old' ? V('Đúng là buổi gặp ở công viên, và phim không bị sửa. Nhưng góc hình ghi 3月8日: ai đó dán chữ “hôm nay” lên phim cũ!', 'It is the event in the park, and nobody changed the film. But the corner says 3月8日: somebody stuck “today” on an old clip!') : V('Ngày thì đúng, 5月8日. Nhưng đây là bốn người họp trên màn hình, còn ta cần 线下活动!', 'The date is right, 5月8日. But these are four people in an online meeting, and we want the 线下活动!') } })),
};

const TWO: Record<string, Step> = {
  rv_s83b_intro: studio(halves(tell({
    who: 'villager', name: () => REPORTER, line: () => 'rv_s83_where', next: 'rv_s83b_teach1', watch: ROOM,
    enter: () => { fresh(); show('zbplan', -2.6, -3.6, .95); reporter(-.1, -2.6, { r: -.2, mood: 'wave' }); xiao(1.8, -2.6, { r: -.4 }); place(4.9, .7); },
    text: () => V('Lịch in ghi buổi gặp thính giả hôm nay, mùng 8 tháng 5. Thế mà phòng thu vắng tanh, còn trên mạng ai cũng chia sẻ một đoạn phim.', 'The printed programme says that the listeners meet today, the eighth of May. But the studio is empty, and online everybody shares one clip.'),
  }))),
  rv_s83b_teach1: studio(teach({
    who: 'sandy', next: 'rv_s83b_signs',
    list: [
      { ch: '址', word: '网址', only: PARTS.址, say: V('土 đất có sẵn. Viết 止 dừng lại: 址, nền, chỗ. 网 mạng + 址: ĐỊA CHỈ WEB!', '土, earth, is there. Write 止, to stop: 址, a site. 网, the net, + 址: a WEB ADDRESS!'), does: alone('zbsite') },
      { ch: '页', word: '网页', say: V('Cái đầu người, nay chỉ một trang giấy: 页. 网 mạng + 页: TRANG WEB!', 'Once a picture of a head, now a sheet of paper: 页, a page. 网 + 页: a WEB PAGE!'), does: alone('zbpage') },
      { ch: '友', word: '网友', say: V('Hai bàn tay nắm nhau: 友, bạn. 网 mạng + 友: BẠN MẠNG!', 'Two hands that hold each other: 友, a friend. 网 + 友: an ONLINE FRIEND!'), does: alone('zbpal') },
      { ch: '购', word: '网购', only: PARTS.购, say: V('贝 vỏ sò, tiền xưa, có sẵn. Viết 勾: 购, mua. 网 mạng + 购: MUA QUA MẠNG!', '贝, a shell, once money, is there. Write 勾: 购, to buy. 网 + 购: to SHOP ONLINE!'), does: alone('zbshop') },
    ],
    after: V('Bốn từ đều bắt đầu bằng 网, tấm lưới!', 'All four words begin with 网, the net!'),
  })),
  rv_s83b_signs: studio(impostor({
    who: 'sandy', words: ['网址', '网页', '网友', '网购', '粗心', '重点', '加班'], next: 'rv_s83b_hear1',
    say: V('Các cửa sổ trên màn hình bị dán nhãn lộn xộn, mỗi lượt sai một cái. Cái nào?', 'The windows on the screen are badly labelled, and each time one is wrong. Which one?'),
    after: V('Màn hình gọn rồi. Giờ nghe nhé!', 'The screen is tidy. Now listen!'),
    rounds: [
      { said: V('Đúng! Bấm điện thoại rồi nhận hàng là 网购. Thêm lượt nữa.', 'Right! A tap on the phone and a parcel: 网购. Once more.'), stands: [
        { hz: '粗心', under: thing('zbshop', .9), lies: true, truth: '网购', words: ['粗心', '网购'] },
        { hz: '网友', under: thing('zbpal', .9), no: V('Hai người bạn trên hai màn hình: 网友 đúng rồi.', 'Two friends on two screens: 网友 is right.'), words: ['网友'] },
        { hz: '网页', under: thing('zbpage', .9), no: V('Một trang không mở được: 网页 đúng rồi.', 'A page that will not open: 网页 is right.'), words: ['网页'] },
      ] },
      { said: V('Đúng! Dòng chữ dẫn tới trang web là 网址. Lượt cuối.', 'Right! The line that leads to a website is a 网址. Last one.'), stands: [
        { hz: '网购', under: thing('zbshop', .9), no: V('Điện thoại và thùng hàng: 网购 đúng rồi.', 'A phone and a parcel: 网购 is right.'), words: ['网购'] },
        { hz: '重点', under: thing('zbsite', .9), lies: true, truth: '网址', words: ['重点', '网址'] },
        { hz: '网友', under: thing('zbpal', .9), no: V('Trò chuyện qua màn hình: 网友 đúng rồi.', 'A chat between screens: 网友 is right.'), words: ['网友'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '网址', under: thing('zbsite', .9), no: V('Thanh địa chỉ: 网址 đúng rồi.', 'The address bar: 网址 is right.'), words: ['网址'] },
        { hz: '网页', under: thing('zbpage', .9), no: V('Cửa sổ với mặt buồn: 网页 đúng rồi.', 'The window with a sad face: 网页 is right.'), words: ['网页'] },
        { hz: '加班', under: thing('zbpal', .9), lies: true, truth: '网友', words: ['加班', '网友'] },
      ] },
    ],
  })),
  rv_s83b_hear1: studio(heard(XIAO, hearFour({
    row: FOUR_B, calls: CALLS_B, next: 'rv_s83b_ink1', name: () => XIAO, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Tiểu Mãn hỏi thăm từng nhà vì sao không ai tới. Nghe rồi tới đúng hình!', 'Xiaoman asks from door to door why nobody came. Listen, and go to the right picture!'),
    after: V('Người thì mua hàng, người thì xem phim. Thì ra họ ở trên mạng!', 'Some shop, some talk about films. So they are all online!'),
  }))),
  rv_s83b_ink1: studio(mend({
    who: 'tripitaka', words: ['网址', '网页', '网友', '网购'], trace: true, hide: true, next: 'rv_s83b_teach2',
    get only() { return { 址: PARTS.址, 购: PARTS.购 }; },
    holes: [
      { hz: '网址', at: 1, caption: V('địa chỉ web', 'a web address'), line: '网址' },
      { hz: '网页', at: 1, caption: V('trang web', 'a web page'), line: '网页' },
      { hz: '网友', at: 1, caption: V('bạn mạng', 'an online friend'), line: '网友' },
      { hz: '网购', at: 1, caption: V('mua qua mạng', 'to shop online'), line: '网购' },
    ],
    say: i => [V('Mạng chập chờn, chữ rơi mất nửa! “ĐỊA CHỈ WEB”: chữ cuối, 址.', 'The net flickers, and half the words drop out! “A WEB ADDRESS”: the last character, 址.'), V('“TRANG WEB”: chữ cuối, 页.', '“A WEB PAGE”: the last character, 页.'), V('“BẠN MẠNG”: chữ cuối, 友.', '“AN ONLINE FRIEND”: the last character, 友.'), V('“MUA QUA MẠNG”: chữ cuối, 购.', '“TO SHOP ONLINE”: the last character, 购.')][i],
    after: V('Mạng chạy lại rồi. Vậy buổi gặp ở trên mạng hay ngoài đời?', 'The net is back. So did they meet online, or in real life?'),
  })),
  rv_s83b_teach2: studio(teach({
    who: 'tripitaka', next: 'rv_s83b_read',
    list: [
      { ch: '线', word: '线上', only: PARTS.线, say: V('纟 sợi tơ có sẵn. Viết 戋 bên phải: 线, đường dây. 线 + 上 trên: TRỰC TUYẾN!', '纟, silk, is there. Write 戋 on the right: 线, a line. 线 + 上, on: ONLINE!'), does: alone('zbonline') },
      { ch: '下', word: '线下', say: V('Một nét dưới đường ngang: 下, dưới. 线 đường dây + 下: rời mạng, GẶP TRỰC TIẾP!', 'A stroke below the line: 下, down. 线, a line, + 下: OFFLINE, face to face!'), does: alone('zboffline') },
      { ch: '频', word: '视频', only: PARTS.频, say: V('步 bước đi có sẵn. Viết 页 bên phải: 频, liên tiếp. 视 nhìn + 频: VIDEO!', '步, a step, is there. Write 页 on the right: 频, again and again. 视, to look, + 频: a VIDEO!'), does: alone('zbvideo') },
    ],
    after: V('线上 gặp qua màn hình, 线下 gặp tận nơi, 视频 để xem lại.', '线上 is on a screen, 线下 is in person, and a 视频 is to watch later.'),
  })),
  rv_s83b_read: studio(readTo({
    who: 'sandy', name: V('Sổ hẹn của đài', 'The diary of the station'), label: GO, button: HERE, words: ['线上', '线下', '视频'], row: SPOTS_B, next: 'rv_s83b_hear2',
    say: V('Sổ hẹn của đài có ba dòng. Đọc từng dòng: nó nói về hình nào?', 'There are three lines in the diary. Read each one: which picture is it about?'),
    after: V('Ba dòng, ba cách gặp nhau!', 'Three lines, and three ways to meet!'),
    notices: [
      { line: 'rv_s83_online', words: ['线上'], need: 'online', meant: LINE_B.online, said: V('Đúng: bốn người, một màn hình! Dòng tiếp theo.', 'Right: four people, one screen! Next line.') },
      { line: 'rv_s83_offline', words: ['线下'], need: 'offline', meant: LINE_B.offline, said: V('Đúng: gặp nhau ở công viên! Còn một dòng.', 'Right: they meet in the park! One left.') },
      { line: 'rv_s83_video', words: ['视频'], need: 'video', meant: LINE_B.video, said: V('', '') },
    ],
  })),
  rv_s83b_hear2: studio(heard(REPORTER, hearFour({
    row: SPOTS_B, calls: SPOT_CALLS_B, next: 'rv_s83b_say', name: () => REPORTER, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Phóng viên đọc lịch cho cả tuần. Nghe rồi tới đúng hình!', 'The reporter reads out the week. Listen, and go to the right picture!'),
    after: V('Trên mạng hay ngoài đời, bạn nghe ra hết!', 'Online or in person, you hear the difference!'),
  }))),
  rv_s83b_say: studio(counted(() => { turnB = 0; }, errands(beside(askB), {
    who: 'wukong', words: ['网页', '网址', '什么', '会议', '线上', '开', '视频', '发', '网友'], whole: true, next: 'rv_s83b_ink2',
    after: V('Có địa chỉ, có giờ họp, video đã gửi đi.', 'The address is known, the meeting is found, and the video is sent.'), rounds: ASKS_B,
  }))),
  rv_s83b_ink2: studio(mend({
    who: 'tripitaka', words: ['线上', '线下', '视频', '网址'], hide: true, next: 'rv_s83b_gaps',
    get only() { return { 线: PARTS.线, 频: PARTS.频, 址: PARTS.址 }; },
    holes: [
      { hz: '线上', at: 0, caption: V('trực tuyến', 'online'), line: '线上' },
      { hz: '线下', at: 1, caption: V('gặp trực tiếp', 'offline'), line: '线下' },
      { hz: '视频', at: 1, caption: V('video', 'a video'), line: '视频' },
      { hz: '网址', at: 1, caption: V('địa chỉ web', 'a web address'), line: '网址' },
    ],
    say: i => [V('Viết lại lịch từ trí nhớ! “TRỰC TUYẾN”: chữ đầu, 线.', 'Write the programme from memory! “ONLINE”: the first character, 线.'), V('“GẶP TRỰC TIẾP”: chữ cuối, 下.', '“OFFLINE”: the last character, 下.'), V('“VIDEO”: chữ cuối, 频.', '“A VIDEO”: the last character, 频.'), V('“ĐỊA CHỈ WEB”: chữ cuối, 址.', '“A WEB ADDRESS”: the last character, 址.')][i],
    after: V('Lịch rõ ràng rồi. Còn mấy dòng tin bị thủng.', 'The programme is clear. A few messages still have holes.'),
  })),
  rv_s83b_gaps: studio(finishing(GAPS, {
    who: 'sandy', name: () => V('Tin nhắn bị thủng', 'Messages with holes'), label: V('Chữ nào còn thiếu?', 'Which word is missing?'), words: ['线下', '线上', '网址', '网友'], next: 'rv_s83b_clip', ask: V('Chọn chữ còn thiếu!', 'Choose the missing word!'), size: .95, from: .45,
    after: V('Tin nhắn lành lặn. Giờ tìm đoạn phim của hôm nay!', 'The messages are whole. Now find the clip of today!'),
  })),
  rv_s83b_clip: studio(clip),
  rv_s83b_pig: studio(readable(lies({
    words: ['线上', '网购', '视频', '网页'], next: 'rv_s83b_end',
    say: V('Bát Giới viết lời cho từng hình. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy writes the captions now. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới dán chữ “hôm nay” lên cái bánh bao tuần trước. Không ai ăn.', 'Pigsy sticks “today” on last week’s bun. Nobody eats it.'),
    rounds: [
      { line: lineOf('rv_s83_online'), honest: false, words: ['线上'], no: V('Đây là buổi gặp ở công viên, đâu phải họp trên mạng!', 'That is a meeting in the park, and not an online one!'), scene: () => show('zboffline', 1.4, .1, .95) },
      { line: lineOf('rv_s83_shop'), honest: true, words: ['网购'], no: V('Bấm điện thoại rồi nhận thùng hàng: 喜欢网购 nói đúng!', 'A tap on the phone and a parcel: 喜欢网购 is true!'), scene: () => show('zbshop', 1.4, .1, .95) },
      { line: lineOf('rv_s83_page'), honest: false, words: ['网页'], no: V('Video đang chạy ngon lành, có trang nào hỏng đâu!', 'The video runs well, and no page is broken!'), scene: () => show('zbvideo', 1.4, .1, .95) },
      { line: lineOf('rv_s83_video'), honest: true, words: ['视频'], no: V('Buổi tối, màn hình có nút phát và chữ 中文: 看视频 nói đúng!', 'At night, a screen with a play button and 中文: 看视频 is true!'), scene: () => show('zbvideo', 1.4, .1, .95) },
    ],
  }))),
  rv_s83b_end: studio({
    who: 'wukong', read: true, apart: true, next: 'rv_s83c_intro', watch: () => ROOM, card: () => wonCard(ONAIR_B, g),
    enter: () => { show('zbcliplive', -2.6, -3.6, .95); reporter(-.1, -2.7, { r: .4, mood: 'cheer' }); xiao(1.8, -2.6, { r: -.5, mood: 'cheer' }); place(4.9, .6); tomorrow(...ONAIR_B); sfx.win(); },
    say: V('Đã chọn được bản ghi của hôm nay. Vừa phát lên, máy lại reo: có tin nhắn nói bằng giọng của phóng viên! Nghỉ ở đây hay đi tiếp?', 'Today’s recording is chosen. But as soon as it plays, a message comes in, and it has the reporter’s own voice! Rest here, or go on?'),
  }),
};

// ---- Chapter 83C: A borrowed voice ----------------------------------------------------------------------------------------------------------
const FOUR_C: Row = {
  scan: one(0, 'zbscan', 'Điện thoại soi vào ô vuông, bên cạnh có bát ăn: 直接扫码点菜.', 'A phone looks at a square of dots, with a bowl beside it: 直接扫码点菜.', .9),
  forward: one(1, 'zbforward', 'Một lá thư, ba mũi tên tới ba người: 把消息转发给同事.', 'One letter, and three arrows to three people: 把消息转发给同事.', .9),
  spare: spare(2),
  code: one(3, 'zbcode', 'Điện thoại bị khoá với bốn dấu chấm, có người gãi đầu: 我忘记了.', 'A locked phone with four dots, and somebody wonders: 我忘记了.', .9),
};
const LINE_C = {
  forward: V('请你把这条消息转发给同事: CHUYỂN TIẾP tin.', '请你把这条消息转发给同事: FORWARD the message.'),
  code: V('我忘记手机的密码了: quên MẬT KHẨU.', '我忘记手机的密码了: the PASSWORD is forgotten.'),
  scan: V('在这家餐厅，你可以直接扫码点菜: QUÉT MÃ.', '在这家餐厅，你可以直接扫码点菜: SCAN A CODE.'),
  fake: V('别相信网上的假消息: tin GIẢ.', '别相信网上的假消息: FALSE news.'),
  info: V('请确认一下您填写的个人信息: THÔNG TIN.', '请确认一下您填写的个人信息: INFORMATION.'),
  judge: V('你先仔细判断一下吧: hãy PHÁN ĐOÁN đã.', '你先仔细判断一下吧: JUDGE it first.'),
};
const CALLS_C: Call[] = [
  { need: 'code', words: ['密码'], short: 'rv_s83_code', full: 'rv_s83_code_not', meant: LINE_C.code },
  { need: 'scan', words: ['扫码'], short: 'rv_s83_scan', full: 'rv_s83_scan_not', meant: LINE_C.scan },
  { need: 'forward', words: ['转发'], short: 'rv_s83_forward', full: 'rv_s83_forward_not', meant: LINE_C.forward },
];
const SPOTS_C: Row = {
  judge: one(0, 'zbjudge', 'Một người cầm kính lúp, trước mặt là dấu đúng và dấu sai: 先仔细判断.', 'Somebody with a magnifying glass, before a tick and a cross: 先仔细判断.', .9),
  info: one(1, 'zbinfo', 'Tờ khai có ảnh, ba dòng đều đánh dấu: 确认个人信息.', 'A form with a picture, and three lines ticked: 确认个人信息.', .9),
  fake: one(2, 'zbfake', 'Cái mặt nạ trên điện thoại bị gạch chéo: 别相信假消息.', 'A mask on a phone, crossed out: 别相信假消息.', .9),
  spare: spare(3),
};
const SPOT_CALLS_C: Call[] = [
  { need: 'fake', words: ['假'], short: 'rv_s83_fake', full: 'rv_s83_fake_not', meant: LINE_C.fake },
  { need: 'judge', words: ['判断'], short: 'rv_s83_judge', full: 'rv_s83_judge_not', meant: LINE_C.judge },
  { need: 'info', words: ['信息'], short: 'rv_s83_info', full: 'rv_s83_info_not', meant: LINE_C.info },
];

let turnC = 0;
const askC = (): void => { reporter(-3.6, .2, { r: .4, mood: turnC === 0 ? 'wave' : '' }); show((['zbforward', 'zbcode', 'zbfake'] as const)[turnC] ?? 'zbfake', 3.6, -.3, .7); };
const doC = acts(reporter, () => turnC, ['zbforward', 'zbcode', 'zbfake']);
const actC = (_: string[], right: boolean): void => { doC(right); if (right) turnC++; };
const ASKS_C: Errand[] = [
  { slots: [['请先别', '请快点'], ['转发', '吃掉'], ['这条消息', '这条裤子']], want: ['请先别', '转发', '这条消息'], about: ['别', '转发', '消息'], line: lineOf('rv_s83_ask_stop'), does: actC,
    say: V('Cả làng sắp bấm gửi. Nói: XIN ĐỪNG VỘI CHUYỂN TIẾP TIN NÀY.', 'The whole village is about to press send. Say: PLEASE DON’T FORWARD THIS MESSAGE YET.'), said: V('Đúng! Mọi ngón tay dừng lại. Có người hỏi mật khẩu.', 'Right! Every finger stops. Now somebody asks for a password.'),
    gag: got => told(got.join(''), `${{ 请先别: 'Xin đừng vội', 请快点: 'Xin mau mau' }[got[0]]} ${{ 转发: 'chuyển tiếp', 吃掉: 'ăn mất' }[got[1]]} ${{ 这条消息: 'tin này', 这条裤子: 'cái quần này' }[got[2]]}.`, `Please ${{ 请先别: 'do not yet', 请快点: 'quickly' }[got[0]]} ${{ 转发: 'forward', 吃掉: 'eat' }[got[1]]} ${{ 这条消息: 'this message', 这条裤子: 'these trousers' }[got[2]]}.`, [
      V('Càng giục thì tin đồn càng chạy nhanh! KHOAN ĐÃ, ĐỪNG là 先别.', 'Hurry them, and a rumour runs faster! NOT YET is 先别.'), V('Bát Giới nhai rồi nhè ra: nhạt quá. CHUYỂN TIẾP là 转发.', 'Pigsy chews and spits it out: no taste. To FORWARD is 转发.'), V('Cái quần bay qua dây điện, vẫy vẫy hai ống. TIN là 消息.', 'A pair of trousers flies along the wire and waves. A MESSAGE is 消息.')], got, ['请先别', '转发', '这条消息']) },
  { slots: [['别告诉', '别借给'], ['别人', '小狗'], ['你的密码', '你的帽子']], want: ['别告诉', '别人', '你的密码'], about: ['告诉', '别人', '密码'], line: lineOf('rv_s83_ask_secret'), does: actC,
    say: V('Giọng lạ xin mật khẩu của Tiểu Mãn. Dặn: ĐỪNG CHO NGƯỜI KHÁC BIẾT MẬT KHẨU CỦA BẠN.', 'A strange voice wants Xiaoman’s password. Tell her: DON’T TELL OTHER PEOPLE YOUR PASSWORD.'), said: V('Đúng! Giọng lạ tắt ngúm. Giờ nói kết luận.', 'Right! The strange voice falls silent. Now your verdict.'),
    gag: got => told(got.join(''), `Đừng ${{ 别告诉: 'kể với', 别借给: 'cho' }[got[0]]} ${{ 别人: 'người khác', 小狗: 'chó con' }[got[1]]} ${{ 别告诉: 'về', 别借给: 'mượn' }[got[0]]} ${{ 你的密码: 'mật khẩu', 你的帽子: 'cái mũ' }[got[2]]} của bạn.`, `Don’t ${{ 别告诉: 'tell', 别借给: 'lend' }[got[0]]} ${{ 别人: 'other people', 小狗: 'the puppy' }[got[1]]} your ${{ 你的密码: 'password', 你的帽子: 'hat' }[got[2]]}.`, [
      V('Mật khẩu không phải cái ô mà cho mượn rồi đòi lại. KỂ, CHO BIẾT là 告诉.', 'A password is no umbrella that comes back. To TELL is 告诉.'), V('Chó con thề giữ kín, rồi chôn nó cạnh khúc xương. NGƯỜI KHÁC là 别人.', 'The puppy swears to keep it, and buries it by a bone. OTHER PEOPLE is 别人.'), V('Cái mũ ở ngay trên đầu, ai cũng thấy rồi. MẬT KHẨU là 密码.', 'The hat is on your head, and everybody can see it. A PASSWORD is 密码.')], got, ['别告诉', '别人', '你的密码']) },
  { slots: [['我判断', '我听说'], ['这条消息', '这条河'], ['是假的', '是甜的']], want: ['我判断', '这条消息', '是假的'], about: ['判断', '消息', '假'], line: lineOf('rv_s83_ask_false'), does: actC,
    say: V('Bạn đã xem ngày và hỏi người gửi. Nói: TÔI NHẬN ĐỊNH TIN NÀY LÀ GIẢ.', 'You checked the date and asked the sender. Say: I JUDGE THAT THIS MESSAGE IS FALSE.'),
    gag: got => told(got.join(''), `${{ 我判断: 'Tôi nhận định', 我听说: 'Tôi nghe nói' }[got[0]]} ${{ 这条消息: 'tin này', 这条河: 'con sông này' }[got[1]]} ${{ 是假的: 'là giả', 是甜的: 'ngọt' }[got[2]]}.`, `${{ 我判断: 'I judge that', 我听说: 'I heard that' }[got[0]]} this ${{ 这条消息: 'message', 这条河: 'river' }[got[1]]} is ${{ 是假的: 'false', 是甜的: 'sweet' }[got[2]]}.`, [
      V('“Nghe nói” chính là cách tin đồn lan đi! Tự mình NHẬN ĐỊNH là 判断.', '“I heard” is just how rumours spread! To JUDGE for yourself is 判断.'), V('Con sông nghe vậy, té nước vào mặt bạn. TIN là 消息.', 'The river takes offence and splashes you. A MESSAGE is 消息.'), V('Bát Giới liếm thử màn hình. GIẢ là 假.', 'Pigsy licks the screen. FALSE is 假.')], got, ['我判断', '这条消息', '是假的']) },
];

type Card = 'scan' | 'code' | 'send' | 'form';
const CARDS: Spot<Card>[] = [
  { k: 'form', x: -4.2, open: 'zbqcform', full: 'zblcform', is: V('Đây là tờ khai có ảnh.', 'This is a form with a picture.') },
  { k: 'send', x: -1.4, open: 'zbqcsend', full: 'zblcsend', is: V('Đây là lá thư với ba mũi tên.', 'This is a letter with three arrows.') },
  { k: 'code', x: 1.4, open: 'zbqccode', full: 'zblccode', is: V('Đây là ổ khoá với bốn dấu chấm.', 'This is a lock with four dots.') },
  { k: 'scan', x: 4.2, open: 'zbqcscan', full: 'zblcscan', is: V('Đây là ô vuông đầy chấm.', 'This is a square full of dots.') },
];
const ASKED: Told<Card>[] = [
  { need: 'code', key: 'rv_s83_to_code', words: ['密码'], meant: V('请写下密码: cửa cần MẬT KHẨU.', '请写下密码: the door wants a PASSWORD.'), said: V('Đúng: ổ khoá đồ chơi bật mở! Thẻ tiếp theo.', 'Right: the toy lock springs open! Next card.') },
  { need: 'scan', key: 'rv_s83_to_scan', words: ['扫码'], meant: V('请扫码: QUÉT MÃ để xem món ăn.', '请扫码: SCAN the code to see the dishes.'), said: V('Đúng: thực đơn hiện ra! Còn một thẻ.', 'Right: there is the menu! One left.') },
  { need: 'send', key: 'rv_s83_to_send', words: ['转发'], meant: V('把这封信转发给大家: CHUYỂN TIẾP bức thư.', '把这封信转发给大家: FORWARD the letter.'), said: V('', '') },
];

/** How to tell a true message from a false one, with one word gone. */
const CHECKS: Scene[] = [
  { strip: 'zbseqphoto', start: '这张照片是□的，他没见过熊猫。', want: '假', signs: ['真', '假', '新鲜'], line: 'rv_s83_seq_photo', words: ['假'], about: V('Người trong ảnh có viền trắng và hai miếng băng dính.', 'The person in the picture has a white edge and two bits of tape.'), said: V('Đúng: hình cắt dán, là ảnh 假. Câu tiếp theo.', 'Right: cut and pasted, so it is 假. Next one.'),
    oops: { 真: ['zbseqphoto', V('Chưa gặp gấu trúc bao giờ thì ảnh thật ở đâu ra? Nhìn băng dính kìa!', 'He never met a panda, so how can it be real? Look at the tape!')], 新鲜: ['zbscan', V('新鲜 là tươi, để tả rau và cá. Tấm ảnh đâu có ăn được!', '新鲜 is fresh, for greens and fish. Nobody eats a photo!')] } },
  { strip: 'zbseqform', start: '请在这里写下您的个人□。', want: '信息', signs: ['信息', '广告', '视频'], line: 'rv_s83_seq_form', words: ['信息'], about: V('Tờ khai còn trống, có chỗ dán ảnh.', 'The form is empty, with a place for a picture.'), said: V('Đúng: tên, tuổi, địa chỉ là 个人信息. Câu cuối.', 'Right: a name, an age and an address are 个人信息. Last one.'),
    oops: { 广告: ['zbad', V('广告 là để rao bán. Bạn có định bán mình không đấy?', '广告 is for selling. You are not for sale, are you?')], 视频: ['zbvideo', V('Trên giấy thì VIẾT được chữ, không viết được 视频!', 'On paper you WRITE words, and nobody can write a 视频!')] } },
  { strip: 'zbseqcheck', start: '先看日期，再□这条消息。', want: '判断', signs: ['扫码', '网购', '判断'], line: 'rv_s83_seq_check', words: ['判断'], about: V('Tờ lịch, dấu hỏi, rồi cái kính lúp.', 'A calendar, a question mark, and then a magnifying glass.'), said: V('', ''),
    oops: { 扫码: ['zbscan', V('扫码 là quét mã. Quét không cho biết tin thật hay giả!', '扫码 is to scan a code. No scan can tell whether news is true!')], 网购: ['zbshop', V('网购 là mua hàng. Tin tức thì phải xét, không phải mua!', '网购 is to shop. News must be weighed, and not bought!')] } },
];

/** Three people sent the nurse's words on. One of them added a claim that she never made. It asks for no word, so it counts for none. */
const HOPS = [['same', -2.8], ['more', 0], ['less', 2.8]] as const;
const claim: Step = {
  who: 'villager', name: () => REPORTER, label: V('Ai thêm điều y tá không nói?', 'Who added what the nurse never said?'), next: 'rv_s83c_pig', apart: true, watch: () => FOUR,
  get line() { return lineOf('rv_s83_nurse_said'); },
  say: V('Ba người chuyển tiếp lời y tá. Nghe lại lời gốc, rồi tìm bản có thêm điều cô ấy KHÔNG nói.', 'Three people forwarded the nurse’s words. Hear the original, and find the copy with something she did NOT say.'),
  after: V('Một câu không có chứng cứ, và bản tin đã bỏ qua cả bờ sông.', 'One claim without proof, and the bulletin passed the riverside by.'),
  enter: () => { clearCloth(); clearProps(); spread.set('zbchain', { x: 0, z: -3.2, y: 1.7, size: 1 }); for (const [k, x] of HOPS) show(`zbfwd${k}`, x, -.7, .92); place(2.8, 4.8); },
  go: (): Target[] => HOPS.map(([k, x]): Target => ({ x, z: 1.1, reach: 1.3, y: 3.4, id: k, button: V('Bản này', 'This copy'), ...k === 'more'
    ? { act: () => { clearCloth(); show('zbfwdmore', 0, -1.9, 1.1); reporter(-3.4, -1.3, { r: .4 }); xiao(3.4, -1.3, { r: -.4 }); burst(0, 2, -1.2, 34, GOLD); solved(lineOf('rv_s83_nobody')); } }
    : { no: k === 'same' ? V('Mưa và cái ô: 明天有雨，请大家带伞. Bản này giữ đúng từng lời!', 'Rain and an umbrella: 明天有雨，请大家带伞. This copy keeps every word!') : V('Bản này quên cái ô, nhưng không bịa thêm gì. Ta tìm chỗ được THÊM vào!', 'This copy forgot the umbrella, but made nothing up. Look for what was ADDED!') } })),
};

const THREE: Record<string, Step> = {
  rv_s83c_intro: studio(halves(tell({
    who: 'villager', name: () => REPORTER, line: () => 'rv_s83_borrowed', next: 'rv_s83c_teach1', watch: ROOM,
    enter: () => { fresh(); show('zbdesk', -3.1, -3.4, 1); it(-.9, -2.3, { r: .1 }); reporter(.3, -2.7, { r: -.2, mood: 'wave' }); xiao(1.7, -2.6, { r: -.4 }); place(5, .8); },
    text: () => V(`Một tin nhắn nói bằng giọng phóng viên, mà cô chưa từng thu câu ấy. ${itsName()} cúi đầu: nó biết lấy lời người khác làm lời mình tệ thế nào.`, `A message speaks with the reporter’s voice, but she never said it. ${itsName()} looks down: it knows what it means to take another’s words.`),
  }))),
  rv_s83c_teach1: studio(teach({
    who: 'sandy', next: 'rv_s83c_signs',
    list: [
      { ch: '转', word: '转发', only: PARTS.转, say: V('车 cái xe có sẵn. Viết 专 bên phải: 转, chuyển. 转 + 发 gửi: CHUYỂN TIẾP!', '车, a cart, is there. Write 专 on the right: 转, to pass on. 转 + 发, to send: to FORWARD!'), does: alone('zbforward') },
      { ch: '码', word: '密码', only: PARTS.码, say: V('马 bên phải có sẵn. Viết 石 hòn đá: 码, mã số. 密 kín + 码: MẬT KHẨU!', '马 is on the right. Write 石, a stone: 码, a code. 密, secret, + 码: a PASSWORD!'), does: alone('zbcode') },
      { ch: '扫', word: '扫码', only: PARTS.扫, say: V('扌 bàn tay có sẵn. Viết 彐 cái chổi: 扫, quét. 扫 + 码: QUÉT MÃ!', '扌, a hand, is there. Write 彐, a broom: 扫, to sweep. 扫 + 码: to SCAN A CODE!'), does: alone('zbscan') },
    ],
    after: V('扫码 rồi viết 密码, và nghĩ kỹ trước khi 转发!', '扫码, write the 密码, and think before you 转发!'),
  })),
  rv_s83c_signs: studio(impostor({
    who: 'sandy', words: ['转发', '密码', '扫码', '工资', '加班', '重点'], next: 'rv_s83c_hear1',
    say: V('Giọng mượn đọc nhãn sai để đánh lừa, mỗi lượt sai một cái. Cái nào?', 'The borrowed voice misreads the labels to fool you, and each time one is wrong. Which one?'),
    after: V('Không lừa được bạn đâu! Giờ nghe nhé.', 'Nobody fools you! Now listen.'),
    rounds: [
      { said: V('Đúng! Ổ khoá với bốn dấu chấm là 密码. Thêm lượt nữa.', 'Right! The lock with four dots is a 密码. Once more.'), stands: [
        { hz: '扫码', under: thing('zbscan', .9), no: V('Điện thoại soi vào ô vuông: 扫码 đúng rồi.', 'A phone looks at a square of dots: 扫码 is right.'), words: ['扫码'] },
        { hz: '加班', under: thing('zbcode', .9), lies: true, truth: '密码', words: ['加班', '密码'] },
        { hz: '转发', under: thing('zbforward', .9), no: V('Một thư tới ba người: 转发 đúng rồi.', 'One letter to three people: 转发 is right.'), words: ['转发'] },
      ] },
      { said: V('Đúng! Gửi tiếp cho người khác là 转发. Lượt cuối.', 'Right! To send it on to others is 转发. Last one.'), stands: [
        { hz: '重点', under: thing('zbforward', .9), lies: true, truth: '转发', words: ['重点', '转发'] },
        { hz: '密码', under: thing('zbcode', .9), no: V('Điện thoại bị khoá: 密码 đúng rồi.', 'The phone is locked: 密码 is right.'), words: ['密码'] },
        { hz: '扫码', under: thing('zbscan', .9), no: V('Quét ô vuông để gọi món: 扫码 đúng rồi.', 'The square of dots brings the menu: 扫码 is right.'), words: ['扫码'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '转发', under: thing('zbforward', .9), no: V('Ba mũi tên tới ba người: 转发 đúng rồi.', 'Three arrows to three people: 转发 is right.'), words: ['转发'] },
        { hz: '密码', under: thing('zbcode', .9), no: V('Bốn dấu chấm bí mật: 密码 đúng rồi.', 'Four secret dots: 密码 is right.'), words: ['密码'] },
        { hz: '工资', under: thing('zbscan', .9), lies: true, truth: '扫码', words: ['工资', '扫码'] },
      ] },
    ],
  })),
  rv_s83c_hear1: studio(heard(REPORTER, hearFour({
    row: FOUR_C, calls: CALLS_C, next: 'rv_s83c_ink1', name: () => REPORTER, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Lần này là giọng thật của phóng viên. Nghe rồi tới đúng hình!', 'This time it is the reporter herself. Listen, and go to the right picture!'),
    after: V('Bạn nghe lời nói, không chỉ nghe giọng nói!', 'You listen to the words, and not only to the voice!'),
  }))),
  rv_s83c_ink1: studio(mend({
    who: 'tripitaka', words: ['转发', '密码', '扫码'], trace: true, hide: true, next: 'rv_s83c_teach2',
    get only() { return { 转: PARTS.转, 码: PARTS.码, 扫: PARTS.扫 }; },
    holes: [
      { hz: '转发', at: 0, caption: V('chuyển tiếp', 'to forward'), line: '转发' },
      { hz: '密码', at: 1, caption: V('mật khẩu', 'a password'), line: '密码' },
      { hz: '扫码', at: 0, caption: V('quét mã', 'to scan a code'), line: '扫码' },
    ],
    say: i => [V('Nút bấm trên máy mòn hết chữ! “CHUYỂN TIẾP”: chữ đầu, 转.', 'The buttons are worn blank! “TO FORWARD”: the first character, 转.'), V('“MẬT KHẨU”: chữ cuối, 码.', '“A PASSWORD”: the last character, 码.'), V('“QUÉT MÃ”: chữ đầu, 扫.', '“TO SCAN A CODE”: the first character, 扫.')][i],
    after: V('Nút nào cũng rõ. Giờ học cách soi tin!', 'Every button is clear. Now learn to check a message!'),
  })),
  rv_s83c_teach2: studio(teach({
    who: 'tripitaka', next: 'rv_s83c_read',
    list: [
      { ch: '假', word: '假', only: PARTS.假, say: V('亻 người có sẵn. Viết 叚 mượn, bên phải: 假, đồ mượn, không thật. GIẢ!', '亻, a person, is there. Write 叚, to borrow, on the right: 假, borrowed and not real. FALSE!'), does: alone('zbfake') },
      { ch: '息', word: '信息', only: PARTS.息, say: V('心 trái tim ở dưới có sẵn. Viết 自 ở trên: 息, hơi thở, tin. 信 tin + 息: THÔNG TIN!', '心, a heart, is below. Write 自 on top: 息, a breath, news. 信, a message, + 息: INFORMATION!'), does: alone('zbinfo') },
      { ch: '断', word: '判断', only: PARTS.断, say: V('Bên trái có sẵn. Viết 斤 cái rìu: 断, cắt đứt. 判 xét + 断: PHÁN ĐOÁN!', 'The left side is there. Write 斤, an axe: 断, to cut. 判, to weigh, + 断: to JUDGE!'), does: alone('zbjudge') },
    ],
    after: V('Đọc 信息, rồi 判断 xem nó thật hay 假.', 'Read the 信息, and 判断 whether it is true or 假.'),
  })),
  rv_s83c_read: studio(readTo({
    who: 'sandy', name: V('Quy tắc của đài', 'The rules of the station'), label: GO, button: HERE, words: ['假', '信息', '判断'], row: SPOTS_C, next: 'rv_s83c_hear2',
    say: V('Trên cửa phòng thu có ba quy tắc. Đọc từng câu: nó nói về hình nào?', 'Three rules hang on the studio door. Read each one: which picture is it about?'),
    after: V('Ba quy tắc, bạn thuộc cả rồi!', 'Three rules, and you know them all!'),
    notices: [
      { line: 'rv_s83_info', words: ['信息'], need: 'info', meant: LINE_C.info, said: V('Đúng: tờ khai đã kiểm từng dòng! Câu tiếp theo.', 'Right: a form with every line checked! Next rule.') },
      { line: 'rv_s83_judge', words: ['判断'], need: 'judge', meant: LINE_C.judge, said: V('Đúng: soi kỹ rồi mới kết luận! Còn một câu.', 'Right: look closely, and then decide! One left.') },
      { line: 'rv_s83_fake', words: ['假'], need: 'fake', meant: LINE_C.fake, said: V('', '') },
    ],
  })),
  rv_s83c_hear2: studio(heard(XIAO, hearFour({
    row: SPOTS_C, calls: SPOT_CALLS_C, next: 'rv_s83c_say', name: () => XIAO, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Tiểu Mãn dặn từng nhà trên đường đưa thư. Nghe rồi tới đúng hình!', 'Xiaoman warns every home on her round. Listen, and go to the right picture!'),
    after: V('Cả phố đã biết phải cẩn thận!', 'The whole street knows to be careful!'),
  }))),
  rv_s83c_say: studio(counted(() => { turnC = 0; }, errands(beside(askC), {
    who: 'wukong', words: ['别', '转发', '消息', '告诉', '别人', '密码', '判断', '假'], whole: true, next: 'rv_s83c_ink2',
    after: V('Tin đồn dừng lại, mật khẩu còn nguyên, kết luận đã rõ.', 'The rumour stops, the password is safe, and the verdict is clear.'), rounds: ASKS_C,
  }))),
  rv_s83c_ink2: studio(mend({
    who: 'tripitaka', words: ['假', '信息', '判断', '转发'], hide: true, next: 'rv_s83c_cards',
    get only() { return { 假: PARTS.假, 息: PARTS.息, 断: PARTS.断, 转: PARTS.转 }; },
    holes: [
      { hz: '假', at: 0, caption: V('giả', 'false'), line: '假' },
      { hz: '信息', at: 1, caption: V('thông tin', 'information'), line: '信息' },
      { hz: '判断', at: 1, caption: V('phán đoán', 'to judge'), line: '判断' },
      { hz: '转发', at: 0, caption: V('chuyển tiếp', 'to forward'), line: '转发' },
    ],
    say: i => [V('Viết con dấu của đài từ trí nhớ! “GIẢ”: 假.', 'Write the stamps of the station from memory! “FALSE”: 假.'), V('“THÔNG TIN”: chữ cuối, 息.', '“INFORMATION”: the last character, 息.'), V('“PHÁN ĐOÁN”: chữ cuối, 断.', '“TO JUDGE”: the last character, 断.'), V('“CHUYỂN TIẾP”: chữ đầu, 转.', '“TO FORWARD”: the first character, 转.')][i],
    after: V('Con dấu xong rồi. Thử trên mấy tấm thẻ đồ chơi!', 'The stamps are ready. Try them on some toy cards!'),
  })),
  rv_s83c_cards: studio(heard(REPORTER, filling(CARDS, ASKED, {
    label: V('Nghe rồi tìm đúng thẻ', 'Listen and find the card'), words: ['密码', '扫码', '转发'], next: 'rv_s83c_checks', button: V('Dùng thẻ này', 'Use this card'), slip: 'gbbow',
    say: V('Bốn tấm thẻ đồ chơi để tập, không có mã thật nào. Nghe xem cần làm gì, rồi chọn thẻ!', 'Four toy cards to practise with, and no real code on any of them. Listen for what is wanted, and choose the card!'),
    oops: V('Bát Giới quẹt nhầm thẻ, máy nhả ra một cái nơ. Nghe lại nhé.', 'Pigsy swipes the wrong card, and out comes a bow. Listen again.'), after: V('Ba thẻ đúng cả ba. Thẻ thật thì nhớ giữ kín!', 'Three cards, three right. And keep the real ones to yourself!'),
  }))),
  rv_s83c_checks: studio(finishing(CHECKS, {
    who: 'sandy', name: () => V('Sổ tay soi tin', 'How to check a message'), label: V('Chữ nào còn thiếu?', 'Which word is missing?'), words: ['假', '信息', '判断'], next: 'rv_s83c_claim', ask: V('Chọn chữ còn thiếu!', 'Choose the missing word!'), size: .95, from: .45,
    after: V('Sổ tay đủ chữ rồi. Giờ soi chuỗi tin chuyển tiếp!', 'The handbook is complete. Now check the chain of messages!'),
  })),
  rv_s83c_claim: studio(claim),
  rv_s83c_pig: studio(readable(lies({
    words: ['扫码', '假', '信息', '判断'], next: 'rv_s83c_film',
    say: V('Bát Giới thề từ nay chỉ nói thật. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy swears to tell only the truth. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới nhận: mật khẩu của mình là “bánh bao”. Giờ ai cũng biết.', 'Pigsy admits that his password is “bun”. Now everybody knows.'),
    rounds: [
      { line: lineOf('rv_s83_scan'), honest: true, words: ['扫码'], no: V('Điện thoại, ô vuông và bát ăn: 扫码点菜 nói đúng!', 'A phone, a square of dots and a bowl: 扫码点菜 is true!'), scene: () => show('zbscan', 1.4, .1, .95) },
      { line: lineOf('rv_s83_fake'), honest: false, words: ['假'], no: V('Đây là tờ khai đã kiểm xong, đâu có tin giả nào!', 'That is a form, checked and ticked, and no false news!'), scene: () => show('zbinfo', 1.4, .1, .95) },
      { line: lineOf('rv_s83_judge'), honest: true, words: ['判断'], no: V('Kính lúp, dấu đúng và dấu sai: 仔细判断 nói đúng!', 'A magnifying glass, a tick and a cross: 仔细判断 is true!'), scene: () => show('zbjudge', 1.4, .1, .95) },
      { line: lineOf('rv_s83_info'), honest: false, words: ['信息'], no: V('Đây là điện thoại soi mã gọi món, đâu có tờ khai!', 'That is a phone at a menu code, and there is no form!'), scene: () => show('zbscan', 1.4, .1, .95) },
    ],
  }))),
  rv_s83c_film: studio(halves(tell({
    who: 'villager', name: () => CALLER, line: () => 'rv_s83_nurse', next: 'rv_s83c_end', watch: ROOM,
    enter: () => { fresh(); show('zbphone', -3, -3.2, 1.1); it(-.9, -2.3, { r: -.2 }); reporter(.3, -2.7, { r: -.3 }); xiao(1.7, -2.6, { r: -.4 }); place(5.1, .8); },
    text: () => V('Chuông reo giữa tiếng nhiễu. Phóng viên gác máy, tự gọi lại số của phòng khám trong danh bạ: đúng là cô y tá.', 'The telephone rings through the noise. The reporter hangs up and calls the clinic’s own number from the book: it is the nurse indeed.'),
  }))),
  rv_s83c_end: studio({
    who: 'wukong', read: true, apart: true, next: 'rv_s84a_intro', watch: () => ROOM, card: () => wonCard(ONAIR_C, g),
    buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('rv_s83a_intro') }],
    enter: () => { show('zbriver', -3, -3.4, .95); it(-.9, -2.3, { r: .1 }); reporter(.3, -2.7, { r: .1, mood: 'cheer' }); xiao(1.7, -2.6, { r: -.2 }); place(5, .7); tomorrow(...ONAIR_C); sfx.win(); },
    say: V('Bản tin thời tiết của cô y tá tới được mọi nhà, trừ những nhà bên sông. Vì sao? Chơi lại chặng này, hay nghỉ ở đây?', 'The nurse’s weather bulletin reached every home, except those beside the river. Why? Play this stage again, or rest here?'),
  }),
};

for (const [steps, from] of [[ONE, 'rv_s83a_intro'], [TWO, 'rv_s83b_intro'], [THREE, 'rv_s83c_intro']] as const) onMeadow(steps, from, V('Đài tự nghe mình', 'The station that hears itself'));
