// Return to Nobody (design/stage-61-plan.md): Stage 61, the eighth of Land 4 (HSK 4).
// Chapter 61A answers the people whose parcels came back: some want a letter, some a text message. Chapter 61B fetches, brings, pulls and lifts, and only the package that is named opens.
// Chapter 61C says what fell and what broke, and puts 修 back on the job slip. A wrong answer sends the parcel back, neatly wrapped.
import { say, sfx } from '../audio';
import { lineOf } from '../content/content';
import { PARTS, wonCard } from '../play/cards';
import { mend } from '../play/mend';
import { order as errands, type Errand } from '../play/order';
import { V, g, to, type Step } from '../play/play';
import { clearCloth, type Guest, type Thing } from '../world/picnic';
import { fresh, impostor, lies, poof, show, teach } from './feast';
import { counted, one, readTo, told } from './journey';
import { finishing, type Scene } from './land3stage39';
import { filling, type Spot, type Told } from './land3stage47';
import { at, beside, readable } from './lost';
import { hour, later, onMeadow, place, put, tell, tomorrow } from './picnic';
import { halves } from './school';
import { ROOM, shine, thing } from './shop';
import { hearFour, type Call, type Row } from './stop';

/** The new words of the three chapters (20 HSK 4 entries). */
export const PARCEL_A = ['寄', '快递', '发送', '短信', '回复', '回信', '上门'];
export const PARCEL_B = ['取', '袋子', '盒子', '装', '抬', '拉', '推'];
export const PARCEL_C = ['掉', '破', '弄', '修', '修理', '师傅'];

const COURIER = V('Bác giao hàng', 'The courier'), AN = V('An An', 'An'), PHONE = V('Loa trên xe hàng', 'The speaker on the van');

/** On the square by the well, in the morning light or at another hour. */
const yard = (s: Step, when = .34): Step => { const { enter } = s; return at('portrait')(Object.assign(s, { enter: () => { hour(when); enter?.(); } })); };
/** Somebody else than the one who stands there is heard. */
const heard = (who: typeof COURIER, s: Step): Step => Object.assign(s, { name: () => who });
/** The courier, who can also repair things. */
const courier = (x: number, z: number, more: Partial<Guest> = {}): void => put('courier', x, z, more);
/** An, who helps with the parcels. */
const an = (x: number, z: number, more: Partial<Guest> = {}): void => put('an', x, z, more);
/** Shows one thing alone while a character is taught. */
const alone = (what: Thing, size = 1.05) => (): void => { clearCloth(); show(what, 0, -2, size); shine(); };
/** What a chapter's orders do: the courier is glad when it is right, and Pigsy gets it wrong. */
const acts = (turn: () => number, good: readonly Thing[], bad: Thing) => (right: boolean): void => {
  clearCloth(); if (right) courier(-1.6, .3, { r: .4, mood: 'cheer' }); else put('pigsy', -1.5, .3, { r: .3, mood: 'angry' });
  show(right ? good[turn()] : bad, 1.2, 0, .9); poof(right);
};
/** A parcel with a question mark stands among the things to listen for: nobody speaks of it. */
const spare = (i: number): Row[string] => one(i, 'vulost', 'Cái thùng lắc lư, trên dán dấu hỏi. Không ai nhắc tới nó.', 'A box that wobbles, with a question mark. Nobody spoke of it.', .9);
const FIND = V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), THIS = V('Hình này', 'This one'), MORE = V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.');

// ---- Chapter 61A: Two replies -----------------------------------------------------------------------------------------------------------
const FOUR_A: Row = {
  sent: one(0, 'vusent', 'Trang giấy bay từ màn hình này sang màn hình kia: 文件发送给你了.', 'A page flies from one screen to the other: 文件发送给你了.', .9),
  posted: one(1, 'vuposted', 'Quầy bưu điện màu xanh, có phong bì và thùng hàng: 去邮局寄一个包裹.', 'A green post office counter, with an envelope and a box: 去邮局寄一个包裹.', .9),
  banker: one(2, 'vubanker', 'Điện thoại hiện tin có chữ ¥, cạnh ngân hàng: 银行发来的短信.', 'A phone with a message that says ¥, next to a bank: 银行发来的短信.', .9),
  doorway: one(3, 'vudoorway', 'Thùng hàng nằm trước cửa đỏ, bác giao hàng vẫy tay: 快递送到门口了.', 'A box at a red door, and the courier waves: 快递送到门口了.', .9),
};
const LINE_A = {
  posted: V('我想去邮局寄一个包裹: tôi muốn ra bưu điện GỬI bưu kiện.', '我想去邮局寄一个包裹: I want to MAIL a package.'),
  doorway: V('你的快递已经送到门口了: HÀNG CHUYỂN PHÁT NHANH tới cửa rồi.', '你的快递已经送到门口了: your EXPRESS parcel is at the door.'),
  sent: V('我刚把今天的会议文件发送给你了: tôi vừa GỬI tài liệu cho bạn.', '我刚把今天的会议文件发送给你了: I just SENT you the document.'),
  banker: V('刚才我收到了银行发来的短信: ngân hàng gửi TIN NHẮN tới.', '刚才我收到了银行发来的短信: a TEXT MESSAGE from the bank.'),
  hurry: V('请尽快回复我的邮件: xin mau TRẢ LỜI email của tôi.', '请尽快回复我的邮件: please REPLY to my email soon.'),
  waiting: V('我一直没收到他的回信: tôi vẫn chưa nhận được THƯ TRẢ LỜI.', '我一直没收到他的回信: his LETTER BACK never came.'),
  cooler: V('空调坏了，我约了师傅明天上门修理: mai bác thợ ĐẾN TẬN NHÀ sửa.', '空调坏了，我约了师傅明天上门修理: he COMES TO THE HOUSE tomorrow.'),
};
const CALLS_A: Call[] = [
  { need: 'posted', words: ['寄'], short: 'rv_s61_posted', full: 'rv_s61_posted_not', meant: LINE_A.posted },
  { need: 'banker', words: ['短信'], short: 'rv_s61_banker', full: 'rv_s61_banker_not', meant: LINE_A.banker },
  { need: 'doorway', words: ['快递'], short: 'rv_s61_doorway', full: 'rv_s61_doorway_not', meant: LINE_A.doorway },
  { need: 'sent', words: ['发送'], short: 'rv_s61_sent', full: 'rv_s61_sent_not', meant: LINE_A.sent },
];
const REPLY: Row = {
  cooler: one(0, 'vucooler', 'Máy lạnh nhỏ nước, tờ lịch ngày mai có cờ lê: 师傅明天上门修理.', 'The air conditioner drips, and tomorrow has a spanner on it: 师傅明天上门修理.', .9),
  spare: spare(1),
  waiting: one(2, 'vuwaiting', 'Hòm thư mở toang, bên trong trống trơn, lịch gạch hai tuần: 没收到他的回信.', 'An open letter box with nothing in it, and two weeks crossed out: 没收到他的回信.', .9),
  hurry: one(3, 'vuhurry', 'Màn hình có dấu @, người ngồi chờ vã mồ hôi: 尽快回复我的邮件.', 'A screen with an @, and somebody who sweats as they wait: 尽快回复我的邮件.', .9),
};
const REPLY_CALLS: Call[] = [
  { need: 'waiting', words: ['回信'], short: 'rv_s61_waiting', full: 'rv_s61_waiting_not', meant: LINE_A.waiting },
  { need: 'cooler', words: ['上门'], short: 'rv_s61_cooler', full: 'rv_s61_cooler_not', meant: LINE_A.cooler },
  { need: 'hurry', words: ['回复'], short: 'rv_s61_hurry', full: 'rv_s61_hurry_not', meant: LINE_A.hurry },
];

let turnA = 0;
const askA = (): void => { (turnA === 1 ? an : courier)(-3.6, .2, { r: .4, mood: turnA === 0 ? 'wave' : '' }); show((['vuposted', 'vubanker', 'vucooler'] as const)[turnA] ?? 'vucooler', 3.6, -.3, .7); };
const doA = acts(() => turnA, ['vudoorway', 'vubanker', 'vupickup'], 'vuback');
const actA = (_: string[], right: boolean): void => { doA(right); if (right) turnA++; };
const ASKS_A: Errand[] = [
  { slots: [['我', '小猫'], ['想寄', '想吃'], ['快递', '蛋糕']], want: ['我', '想寄', '快递'], about: ['我', '想', '寄', '快递'], line: lineOf('rv_s61_ask_mail'), does: actA,
    say: V('Khách giấy ôm thùng hàng tới. Nói giúp khách: TÔI MUỐN GỬI CHUYỂN PHÁT NHANH!', 'A paper guest comes with a box. Say it for them: I WANT TO SEND SOMETHING BY EXPRESS!'), said: V('Bác giao hàng dán tem cái bốp! Nhưng hàng đi rồi, báo tin cho An An kiểu gì?', 'Down goes the stamp! But now it is on its way, how will An hear about it?'),
    gag: got => told(got.join(''), `${{ 我: 'Tôi', 小猫: 'Con mèo con' }[got[0]]} muốn ${{ 想寄: 'gửi', 想吃: 'ăn' }[got[1]]} ${{ 快递: 'hàng chuyển phát nhanh', 蛋糕: 'bánh kem' }[got[2]]}.`, `${{ 我: 'I want', 小猫: 'The kitten wants' }[got[0]]} to ${{ 想寄: 'send', 想吃: 'eat' }[got[1]]} ${{ 快递: 'an express parcel', 蛋糕: 'a cake' }[got[2]]}.`, [
      V('Con mèo tự chui vào thùng, dán tem lên trán. TÔI là 我.', 'The kitten climbs into the box, with a stamp on its nose. I is 我.'), V('Bát Giới nhai thử một góc: “Vị bìa cứng.” GỬI là 寄.', 'Pigsy chews a corner. “Tastes of cardboard.” To SEND is 寄.'), V('Kem chảy khắp xe, ruồi bay theo cả đoàn. CHUYỂN PHÁT NHANH là 快递.', 'Cream all over the van, and a cloud of flies behind it. EXPRESS is 快递.')], got, ['我', '想寄', '快递']) },
  { slots: [['请', '别'], ['给我', '给月亮'], ['发短信', '唱歌']], want: ['请', '给我', '发短信'], about: ['请', '给', '我', '发', '短信'], line: lineOf('rv_s61_ask_text'), does: actA,
    say: V('An An ra ngoài cả ngày. Nói giúp bạn ấy: XIN HÃY NHẮN TIN CHO TÔI!', 'An is out all day. Say it for her: PLEASE SEND ME A TEXT MESSAGE!'), said: V('Ting! Tin tới ngay. Giờ tới cái máy trong thùng: ai sửa nó đây?', 'Ping! There it is. Now for the machine in the box: who will repair it?'),
    gag: got => told(got.join(''), `${{ 请: 'Xin hãy', 别: 'Đừng' }[got[0]]} ${{ 发短信: 'nhắn tin', 唱歌: 'hát' }[got[2]]} cho ${{ 给我: 'tôi', 给月亮: 'mặt trăng' }[got[1]]}.`, `${{ 请: 'Please', 别: 'Don’t' }[got[0]]} ${{ 发短信: 'send a text message', 唱歌: 'sing' }[got[2]]} to ${{ 给我: 'me', 给月亮: 'the moon' }[got[1]]}.`, [
      V('An An tắt máy, hờn tới tận chiều. XIN HÃY là 请.', 'An switches off her phone, and sulks until the evening. PLEASE is 请.'), V('Mặt trăng đọc rồi mà không trả lời. CHO TÔI là 给我.', 'The moon has read it, and doesn’t answer. ME is 给我.'), V('Bác giao hàng hát qua loa, cả phố đóng cửa sổ. NHẮN TIN là 发短信.', 'The courier sings over the speaker, and the whole street shuts its windows. To TEXT is 发短信.')], got, ['请', '给我', '发短信']) },
  { slots: [['师傅', '大熊猫'], ['明天', '去年'], ['上门吗', '睡觉吗']], want: ['师傅', '明天', '上门吗'], about: ['师傅', '明天', '上门'], line: lineOf('rv_s61_ask_come'), does: actA,
    say: V('Gọi điện hỏi cho chắc: NGÀY MAI BÁC THỢ CÓ ĐẾN TẬN NHÀ KHÔNG?', 'Phone to make sure: IS THE REPAIRER COMING TO THE HOUSE TOMORROW?'),
    gag: got => told(got.join(''), `${{ 明天: 'Ngày mai', 去年: 'Năm ngoái' }[got[1]]} ${{ 师傅: 'bác thợ', 大熊猫: 'gấu trúc' }[got[0]]} có ${{ 上门吗: 'đến tận nhà', 睡觉吗: 'đi ngủ' }[got[2]]} không?`, `${{ 明天: 'Will', 去年: 'Did' }[got[1]]} the ${{ 师傅: 'repairer', 大熊猫: 'panda' }[got[0]]} ${{ 上门吗: 'come to the house', 睡觉吗: 'go to bed' }[got[2]]} ${{ 明天: 'tomorrow', 去年: 'last year' }[got[1]]}?`, [
      V('Gấu trúc tới thật, ăn hết chậu tre rồi về. BÁC THỢ là 师傅.', 'The panda does come, eats the bamboo, and goes home. The REPAIRER is 师傅.'), V('Bác thợ lật sổ năm ngoái, gãi đầu mãi. NGÀY MAI là 明天.', 'The repairer looks through last year’s diary, and scratches his head. TOMORROW is 明天.'), V('Bác thợ ngáp: “Cảm ơn đã hỏi thăm!” ĐẾN TẬN NHÀ là 上门.', 'The repairer yawns. “How kind of you to ask!” To COME TO THE HOUSE is 上门.')], got, ['师傅', '明天', '上门吗']) },
];

type Answer = 'manletter' | 'mantext' | 'nanletter' | 'nantext';
const ANSWERS: Spot<Answer>[] = [
  { k: 'mantext', x: -4.2, open: 'vuqmantext', full: 'vulmantext', is: V('Biển này vẽ bác thợ đội mũ và cái điện thoại.', 'This sign shows the repairer in his cap, and a phone.') },
  { k: 'nanletter', x: -1.4, open: 'vuqnanletter', full: 'vulnanletter', is: V('Biển này vẽ bà đeo kính và cái phong bì.', 'This sign shows Grandma in her glasses, and an envelope.') },
  { k: 'manletter', x: 1.4, open: 'vuqmanletter', full: 'vulmanletter', is: V('Biển này vẽ bác thợ đội mũ và cái phong bì.', 'This sign shows the repairer in his cap, and an envelope.') },
  { k: 'nantext', x: 4.2, open: 'vuqnantext', full: 'vulnantext', is: V('Biển này vẽ bà đeo kính và cái điện thoại.', 'This sign shows Grandma in her glasses, and a phone.') },
];
const SENDERS: Told<Answer>[] = [
  { need: 'nanletter', key: 'rv_s61_to_nanletter', words: ['回信'], meant: V('给奶奶写封回信吧，她不看手机: bà cần một THƯ TRẢ LỜI.', '给奶奶写封回信吧，她不看手机: Grandma needs a LETTER BACK.'), said: V('Bà đeo kính đọc thư, cười móm mém! Người tiếp theo.', 'Grandma puts on her glasses, and smiles! Who is next?') },
  { need: 'mantext', key: 'rv_s61_to_mantext', words: ['短信', '回复', '上门'], meant: V('师傅明天上门，请发短信回复他: TRẢ LỜI bác thợ bằng TIN NHẮN.', '师傅明天上门，请发短信回复他: REPLY to the repairer by TEXT MESSAGE.'), said: V('Ting! Bác thợ đọc ngay trên đường. Loa lại kêu.', 'Ping! The repairer reads it on the road. And the speaker goes on.') },
  { need: 'nantext', key: 'rv_s61_to_nantext', words: ['短信', '回复'], meant: V('奶奶会用手机了，发短信回复她吧: giờ bà nhận TIN NHẮN được rồi.', '奶奶会用手机了，发短信回复她吧: now Grandma can get a TEXT MESSAGE.'), said: V('Bà nhắn lại mười trái tim! Còn người cuối.', 'Grandma answers with ten hearts! One more.') },
  { need: 'manletter', key: 'rv_s61_to_manletter', words: ['寄', '回信'], meant: V('师傅寄来了一封信，快给他写回信: bác thợ GỬI thư, mình viết THƯ TRẢ LỜI.', '师傅寄来了一封信，快给他写回信: he SENT a letter, so write a LETTER BACK.'), said: V('', '') },
];

const ONE: Record<string, Step> = {
  rv_s61a_intro: yard(halves(tell({
    who: 'villager', name: () => COURIER, line: () => 'rv_s61_knock', next: 'rv_s61a_teach1', watch: ROOM,
    enter: () => { fresh(); show('vtparcels', -2.7, -4.2, .92); courier(-.2, -2.6, { r: -.3, mood: 'wave' }); an(1.5, -2.4, { r: -.4 }); show('vucrate', 4.3, -4.4, .6); place(4.9, .7); },
    text: () => V('Cả đống hàng không ai nhận, và có một cái thùng đang gõ từ bên trong!', 'A heap of parcels that nobody took, and one of them knocks from the inside!'),
  }))),
  rv_s61a_teach1: yard(teach({
    who: 'sandy', next: 'rv_s61a_signs',
    list: [
      { ch: '寄', word: '寄', only: PARTS.寄, say: V('宀 mái nhà ở trên. Viết 奇: 寄, thư rời khỏi nhà mà đi, GỬI!', '宀, a roof, is on top. Write 奇: 寄, a letter that leaves the house, to MAIL!'), does: alone('vuposted') },
      { ch: '递', word: '快递', say: V('弟 + 辶 bước chân: 递, đưa tận tay. 快 nhanh + 递: CHUYỂN PHÁT NHANH!', '弟 + 辶, a foot on the road: 递, to hand over. 快, fast + 递: EXPRESS!'), does: alone('vudoorway') },
      { ch: '发', word: '发送', say: V('发 phát ra, 送 đưa đi. 发送: bấm một cái là GỬI ĐI, tệp hay email!', '发, to give out, and 送, to bring. 发送: one click, and it is SENT!'), does: alone('vusent') },
      { ch: '短', word: '短信', only: PARTS.短, say: V('矢 mũi tên ở bên trái. Viết 豆: 短, ngắn. 短 + 信 thư: TIN NHẮN!', '矢, an arrow, is on the left. Write 豆: 短, short. 短 + 信, a letter: a TEXT MESSAGE!'), does: alone('vubanker') },
    ],
    after: V('寄 thì đi bằng xe, 发送 thì bay qua mạng!', 'What you 寄 goes by van, and what you 发送 flies through the net!'),
  })),
  rv_s61a_signs: yard(impostor({
    who: 'sandy', words: ['寄', '快递', '发送', '短信', '出租', '钥匙', '大厅', '客厅'], next: 'rv_s61a_hear1',
    say: V('Thùng hàng gõ mạnh quá, rung rơi mấy tấm biển. Tấm nào sai chỗ?', 'The box knocked so hard that the signs came down. Which one is wrong?'),
    after: V('Biển thẳng hàng rồi. Bác giao hàng bắt đầu đọc sổ!', 'The signs are straight. And the courier opens his book!'),
    rounds: [
      { said: V('Đúng! Thùng hàng tới tận cửa: 快递. Thêm lượt nữa.', 'Right! A box brought to the door: 快递. Once more.'), stands: [
        { hz: '寄', under: thing('vuposted', .9), no: V('Đưa thùng hàng ở quầy bưu điện: 寄 đúng rồi.', 'A box over the post office counter: 寄 is right.'), words: ['寄'] },
        { hz: '出租', under: thing('vudoorway', .9), lies: true, truth: '快递', words: ['出租', '快递'] },
        { hz: '大厅', under: thing('vtlobby', .9), no: V('Đèn chùm, thảm đỏ: 大厅 đúng rồi.', 'A chandelier and a red carpet: 大厅 is right.'), words: ['大厅'] },
      ] },
      { said: V('Đúng! Tin của ngân hàng trên điện thoại: 短信. Lượt cuối.', 'Right! The bank’s message on a phone: 短信. Last one.'), stands: [
        { hz: '钥匙', under: thing('vubanker', .9), lies: true, truth: '短信', words: ['钥匙', '短信'] },
        { hz: '快递', under: thing('vudoorway', .9), no: V('Bác giao hàng để trước cửa: 快递 đúng rồi.', 'The courier left it at the door: 快递 is right.'), words: ['快递'] },
        { hz: '发送', under: thing('vusent', .9), no: V('Trang giấy bay giữa hai màn hình: 发送 đúng rồi.', 'A page between two screens: 发送 is right.'), words: ['发送'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '短信', under: thing('vubanker', .9), no: V('Dòng tin trên điện thoại: 短信 đúng rồi.', 'A message on a phone: 短信 is right.'), words: ['短信'] },
        { hz: '寄', under: thing('vuposted', .9), no: V('Quầy có hình phong bì: 寄 đúng rồi.', 'The counter with the envelope: 寄 is right.'), words: ['寄'] },
        { hz: '客厅', under: thing('vusent', .9), lies: true, truth: '发送', words: ['客厅', '发送'] },
      ] },
    ],
  })),
  rv_s61a_hear1: yard(heard(COURIER, hearFour({
    row: FOUR_A, calls: CALLS_A, next: 'rv_s61a_ink1', name: () => COURIER, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Bác giao hàng đọc xem mỗi món đi đường nào. Nghe rồi tới đúng hình!', 'The courier reads out how each thing travels. Listen, and go to the right picture!'),
    after: V('Đường nào ra đường nấy!', 'Every way is clear!'),
  }))),
  rv_s61a_ink1: yard(mend({
    who: 'tripitaka', words: ['寄', '快递', '发送', '短信'], trace: true, hide: true, next: 'rv_s61a_teach2',
    get only() { return { 寄: PARTS.寄, 短: PARTS.短 }; },
    holes: [
      { hz: '寄信', at: 0, caption: V('gửi thư', 'to mail a letter'), line: '寄' },
      { hz: '快递', at: 1, caption: V('chuyển phát nhanh', 'express'), line: '快递' },
      { hz: '发送', at: 0, caption: V('gửi đi', 'to send'), line: '发送' },
      { hz: '短信', at: 0, caption: V('tin nhắn', 'a text message'), line: '短信' },
    ],
    say: i => [V('Nhãn hàng bay hết mực! “GỬI thư”: chữ đầu, 寄.', 'The ink is gone from the labels! “To MAIL a letter”: the first character, 寄.'), V('“CHUYỂN PHÁT NHANH”: chữ cuối, 递.', '“EXPRESS”: the last character, 递.'), V('“GỬI ĐI”: chữ đầu, 发.', '“To SEND”: the first character, 发.'), V('“TIN NHẮN”: chữ đầu, 短.', '“A TEXT MESSAGE”: the first character, 短.')][i],
    after: V('Nhãn rõ rồi. Người ta gửi tới, mình phải trả lời chứ!', 'The labels are clear. They wrote to us, so let’s answer!'),
  })),
  rv_s61a_teach2: yard(teach({
    who: 'tripitaka', next: 'rv_s61a_read',
    list: [
      { ch: '复', word: '回复', say: V('复 là lần nữa. 回 quay lại + 复: người ta hỏi, mình TRẢ LỜI!', '复 is again. 回, back + 复: they ask, and you REPLY!'), does: alone('vuhurry') },
      { ch: '信', word: '回信', say: V('亻 người + 言 lời nói: 信, thư. 回 + 信: THƯ TRẢ LỜI!', '亻, a person + 言, words: 信, a letter. 回 + 信: a LETTER BACK!'), does: alone('vuwaiting') },
      { ch: '门', word: '上门', say: V('门 là cánh cửa. 上 tới + 门: bước tới tận cửa, ĐẾN TẬN NHÀ!', '门 is a door. 上, up to + 门: right to your door, to COME TO THE HOUSE!'), does: alone('vucooler') },
    ],
    after: V('回复 bằng gì cũng được, 回信 thì phải là thư!', 'You can 回复 in any way, but a 回信 is a letter!'),
  })),
  rv_s61a_read: yard(readTo({
    who: 'sandy', name: V('Giấy kẹp trên thùng hàng', 'Slips on the parcels'), label: V('Đọc rồi tới đúng hình', 'Read and go there'), button: V('Dán ở đây', 'Stick it here'), words: ['上门', '回复', '回信'], row: REPLY, next: 'rv_s61a_hear2',
    say: V('Ba mẩu giấy bong khỏi thùng. Đọc từng mẩu: nó thuộc về hình nào?', 'Three slips came off the parcels. Read each one: which picture does it belong to?'),
    after: V('Giấy về đúng thùng. Cái thùng lắc lư thì vẫn chưa ai hỏi tới!', 'Every slip is back. And still nobody asks about the box that wobbles!'),
    notices: [
      { line: 'rv_s61_cooler', words: ['上门'], need: 'cooler', meant: LINE_A.cooler, said: V('Đúng: máy lạnh nhỏ nước! Mẩu tiếp theo.', 'Right: the air conditioner that drips! Next slip.') },
      { line: 'rv_s61_hurry', words: ['回复'], need: 'hurry', meant: LINE_A.hurry, said: V('Đúng: màn hình có dấu @! Còn một mẩu.', 'Right: the screen with the @! One left.') },
      { line: 'rv_s61_waiting', words: ['回信'], need: 'waiting', meant: LINE_A.waiting, said: V('', '') },
    ],
  })),
  rv_s61a_hear2: yard(heard(AN, hearFour({
    row: REPLY, calls: REPLY_CALLS, next: 'rv_s61a_say', name: () => AN, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('An An đọc tiếp, ai cũng đang chờ. Nghe rồi tới đúng hình!', 'An reads on, and everybody waits for something. Listen, and go to the right picture!'),
    after: V('Biết ai chờ gì rồi!', 'Now we know who waits for what!'),
  }))),
  rv_s61a_say: yard(counted(() => { turnA = 0; }, errands(beside(askA), {
    who: 'wukong', words: ['我', '想', '寄', '快递', '请', '给', '发', '短信', '师傅', '明天', '上门'], whole: true, next: 'rv_s61a_ink2',
    after: V('Bác giao hàng cười: bác cũng là thợ sửa máy!', 'The courier laughs: he repairs machines, too!'), rounds: ASKS_A,
  }))),
  rv_s61a_ink2: yard(mend({
    who: 'tripitaka', words: ['回复', '回信', '上门'], hide: true, next: 'rv_s61a_reply',
    get only() { return {  }; },
    holes: [
      { hz: '回复', at: [0, 1], caption: V('trả lời', 'to reply'), line: '回复' },
      { hz: '回信', at: 1, caption: V('thư trả lời', 'a letter back'), line: '回信' },
      { hz: '上门', at: 1, caption: V('đến tận nhà', 'to come to the house'), line: '上门' },
    ],
    say: i => [V('Viết phiếu mới, từ trí nhớ! “TRẢ LỜI”: 回, rồi 复.', 'Write the new slips, from memory! “To REPLY”: 回, then 复.'), V('“THƯ TRẢ LỜI”: chữ cuối, 信.', '“A LETTER BACK”: the last character, 信.'), V('“ĐẾN TẬN NHÀ”: chữ cuối, 门.', '“To COME TO THE HOUSE”: the last character, 门.')][i],
    after: V('Phiếu xong. Giờ gửi: ai nhận thư, ai nhận tin nhắn?', 'The slips are done. Now, who gets a letter, and who a message?'),
  })),
  rv_s61a_reply: yard(heard(PHONE, filling(ANSWERS, SENDERS, {
    label: V('Nghe rồi chọn đúng biển', 'Listen and choose the sign'), words: ['短信', '回信', '回复', '上门', '寄'], next: 'rv_s61a_pig', button: V('Biển này', 'This sign'), slip: 'vuback',
    say: V('Bốn câu trả lời. Nghe kỹ cho ai, và là thư hay tin nhắn!', 'Four answers to send. Listen for who, and for a letter or a message!'),
    oops: V('Nhầm rồi! Hàng bị trả về, gói lại đẹp như mới. Nghe lại nhé.', 'Not that one! It comes straight back, wrapped as good as new. Listen again.'),
    after: V('Bốn câu trả lời đi hết! Bác thợ nhắn lại: “Tôi tới ngay!”', 'All four are on their way! And the repairer writes: “Coming!”'),
  }))),
  rv_s61a_pig: yard(readable(lies({
    words: ['寄', '快递', '回信', '短信'], next: 'rv_s61a_end',
    say: V('Lượt hai: Bát Giới đọc sổ giao hàng. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: Pigsy reads the delivery book. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới tự dán tem lên bụng, đòi gửi về quán ăn.', 'Pigsy sticks a stamp on his belly, to be sent to a restaurant.'),
    rounds: [
      { line: lineOf('rv_s61_posted'), honest: true, words: ['寄'], no: V('Quầy bưu điện, thùng hàng trên tay: 去邮局寄包裹 là đúng!', 'A post office counter, and a box: 去邮局寄包裹 is true!'), scene: () => show('vuposted', 1.4, .1, .95) },
      { line: lineOf('rv_s61_doorway'), honest: false, words: ['快递'], no: V('Đây là hòm thư trống không, có 快递 nào ở cửa đâu!', 'That is an empty letter box, and there is no 快递 at the door!'), scene: () => show('vuwaiting', 1.4, .1, .95) },
      { line: lineOf('rv_s61_banker'), honest: false, words: ['短信'], no: V('Đây là hai màn hình truyền tài liệu, không phải 短信 của ngân hàng!', 'Those are two screens and a document, and not a 短信 from a bank!'), scene: () => show('vusent', 1.4, .1, .95) },
      { line: lineOf('rv_s61_waiting'), honest: true, words: ['回信'], no: V('Hòm thư trống, lịch gạch hai tuần: 没收到回信 là đúng!', 'An empty letter box, and two weeks gone: 没收到回信 is true!'), scene: () => show('vuwaiting', 1.4, .1, .95) },
    ],
  }))),
  rv_s61a_end: yard({
    who: 'wukong', read: true, apart: true, next: 'rv_s61b_intro', watch: () => ROOM, card: () => wonCard(PARCEL_A, g),
    enter: () => { show('vupickup', -2.8, -4, .95); courier(-.2, -2.7, { r: .2, mood: 'cheer' }); an(1.6, -2.5, { r: -.2, mood: 'cheer' }); place(4.9, .6); tomorrow(...PARCEL_A); sfx.win(); },
    say: V('Bác thợ tới tận cửa rồi! Nhưng cái thùng còn chưa mở. Nghỉ ở đây hay đi tiếp?', 'The repairer is at the door! But the box is still shut. Rest here, or go on?'),
  }),
};

// ---- Chapter 61B: Push or pull ----------------------------------------------------------------------------------------------------------
const FOUR_B: Row = {
  fruit: one(0, 'vufruit', 'Cái túi vàng đựng đầy trái cây, còn mấy quả lăn bên ngoài: 袋子装水果.', 'A yellow bag full of fruit, and more on the ground: 袋子装水果.', .9),
  install: one(1, 'vuinstall', 'Màn hình đầy biểu tượng, chạy tới 100%, có dấu xanh: 装好了软件.', 'A screen full of icons, at 100%, with a green tick: 装好了软件.', .9),
  cash: one(2, 'vucash', 'Máy ở ngân hàng nhả ra mấy tờ tiền: 去银行取钱.', 'A machine at the bank, and money comes out: 去银行取钱.', .9),
  ontable: one(3, 'vuontable', 'Cái hộp đỏ thắt nơ đang hạ xuống mặt bàn: 把盒子放到桌子上.', 'A red box with a bow comes down on a table: 把盒子放到桌子上.', .9),
};
const LINE_B = {
  cash: V('我去银行取一点儿钱: tôi ra ngân hàng RÚT ít tiền.', '我去银行取一点儿钱: I GET some money from the bank.'),
  fruit: V('我需要一个袋子装这些水果: tôi cần một cái TÚI đựng trái cây.', '我需要一个袋子装这些水果: I need a BAG for the fruit.'),
  ontable: V('请帮我把这个盒子放到桌子上: đặt giúp cái HỘP lên bàn.', '请帮我把这个盒子放到桌子上: put this BOX on the table.'),
  install: V('我已经在电脑上装好了软件: tôi CÀI phần mềm xong rồi.', '我已经在电脑上装好了软件: I have INSTALLED the software.'),
  lift: V('我们一起把这张桌子抬起来: cùng KHIÊNG cái bàn lên.', '我们一起把这张桌子抬起来: let’s LIFT the table together.'),
  pullcase: V('他拉着行李箱走进了机场: anh ấy KÉO vali vào sân bay.', '他拉着行李箱走进了机场: he PULLS his case into the airport.'),
  pushdoor: V('请轻轻推开那扇门: xin ĐẨY cửa nhẹ thôi.', '请轻轻推开那扇门: PUSH that door open softly.'),
};
const CALLS_B: Call[] = [
  { need: 'ontable', words: ['盒子'], short: 'rv_s61_ontable', full: 'rv_s61_ontable_not', meant: LINE_B.ontable },
  { need: 'cash', words: ['取'], short: 'rv_s61_cash', full: 'rv_s61_cash_not', meant: LINE_B.cash },
  { need: 'install', words: ['装'], short: 'rv_s61_install', full: 'rv_s61_install_not', meant: LINE_B.install },
  { need: 'fruit', words: ['袋子'], short: 'rv_s61_fruit', full: 'rv_s61_fruit_not', meant: LINE_B.fruit },
];
const MOVES: Row = {
  pushdoor: one(0, 'vupushdoor', 'Hai tay đẩy cánh cửa xanh, trong phòng có em bé ngủ: 轻轻推开门.', 'Two hands on a green door, and a baby sleeps inside: 轻轻推开门.', .9),
  lift: one(1, 'vulift', 'Hai người hai đầu, cái bàn rời khỏi mặt đất: 把桌子抬起来.', 'One at each end, and the table leaves the ground: 把桌子抬起来.', .9),
  spare: spare(2),
  pullcase: one(3, 'vupullcase', 'Vali chạy theo sau lưng, biển có hình máy bay: 拉着行李箱.', 'A case that rolls behind somebody, and a sign with a plane: 拉着行李箱.', .9),
};
const MOVES_CALLS: Call[] = [
  { need: 'pullcase', words: ['拉'], short: 'rv_s61_pullcase', full: 'rv_s61_pullcase_not', meant: LINE_B.pullcase },
  { need: 'pushdoor', words: ['推'], short: 'rv_s61_pushdoor', full: 'rv_s61_pushdoor_not', meant: LINE_B.pushdoor },
  { need: 'lift', words: ['抬'], short: 'rv_s61_lift', full: 'rv_s61_lift_not', meant: LINE_B.lift },
];

let turnB = 0;
const askB = (): void => { (turnB === 0 ? courier : an)(-3.6, .2, { r: .4, mood: turnB === 0 ? 'wave' : '' }); show((['vuontable', 'vucrate', 'vulift'] as const)[turnB] ?? 'vulift', 3.6, -.3, .7); };
const doB = acts(() => turnB, ['vucrate', 'vufree', 'vulift'], 'vuback');
const actB = (_: string[], right: boolean): void => { doB(right); if (right) turnB++; };
const ASKS_B: Errand[] = [
  { slots: [['我们', '小狗'], ['来取', '来吃'], ['这个盒子', '这张床']], want: ['我们', '来取', '这个盒子'], about: ['我们', '来', '取', '这个', '盒子'], line: lineOf('rv_s61_ask_fetch'), does: actB,
    say: V('Người giữ kho hỏi đến làm gì. Đáp: CHÚNG TÔI ĐẾN LẤY CÁI HỘP NÀY!', 'The storekeeper asks what you want. Say: WE HAVE COME TO FETCH THIS BOX!'), said: V('Hộp đây! Trên nắp có tay cầm. Kéo hay đẩy?', 'Here is the box! There is a handle on the lid. Pull, or push?'),
    gag: got => told(got.join(''), `${{ 我们: 'Chúng tôi', 小狗: 'Con chó con' }[got[0]]} đến ${{ 来取: 'lấy', 来吃: 'ăn' }[got[1]]} ${{ 这个盒子: 'cái hộp này', 这张床: 'cái giường này' }[got[2]]}.`, `${{ 我们: 'We have', 小狗: 'The puppy has' }[got[0]]} come to ${{ 来取: 'fetch', 来吃: 'eat' }[got[1]]} this ${{ 这个盒子: 'box', 这张床: 'bed' }[got[2]]}.`, [
      V('Con chó ký tên bằng dấu chân, rồi tha hộp đi chôn. CHÚNG TÔI là 我们.', 'The puppy signs with its paw, and buries the box. WE is 我们.'), V('Người giữ kho đưa thêm lọ tương ớt. LẤY là 取.', 'The storekeeper hands you some chilli sauce. To FETCH is 取.'), V('Người ta vác giường ra, có người còn đang ngủ trên đó. CÁI HỘP NÀY là 这个盒子.', 'Out comes a bed, with somebody asleep in it. THIS BOX is 这个盒子.')], got, ['我们', '来取', '这个盒子']) },
  { slots: [['请', '别'], ['往外', '往里'], ['拉', '推']], want: ['请', '往外', '拉'], about: ['请', '往', '外', '拉'], line: lineOf('rv_s61_ask_pull'), does: actB,
    say: V('Trên nắp có mũi tên chỉ ra. Bảo mọi người: XIN HÃY KÉO RA NGOÀI!', 'An arrow on the lid points out. Tell everybody: PLEASE PULL IT OUTWARDS!'), said: V('Bật nắp! Một cái máy tí hon ló mắt ra. Bên cạnh còn cái bao to đùng.', 'Off comes the lid! Out look the eyes of a tiny machine. And there is a huge sack as well.'),
    gag: got => told(got.join(''), `${{ 请: 'Xin hãy', 别: 'Đừng' }[got[0]]} ${{ 拉: 'kéo', 推: 'đẩy' }[got[2]]} ${{ 往外: 'ra ngoài', 往里: 'vào trong' }[got[1]]}.`, `${{ 请: 'Please', 别: 'Don’t' }[got[0]]} ${{ 拉: 'pull', 推: 'push' }[got[2]]} it ${{ 往外: 'outwards', 往里: 'inwards' }[got[1]]}.`, [
      V('Ai nấy khoanh tay đứng nhìn. Trong thùng thở dài một tiếng. XIN HÃY là 请.', 'Everybody folds their arms, and the box sighs. PLEASE is 请.'), V('Bạn chui tọt vào thùng, nắp đóng lại sau lưng. RA NGOÀI là 往外.', 'In you go yourself, and the lid shuts behind you. OUTWARDS is 往外.'), V('Cái thùng trượt gọn vào giấy gói, nơ tự thắt lại. KÉO là 拉.', 'The box slides neatly back into its wrapping, and the bow ties itself. To PULL is 拉.')], got, ['请', '往外', '拉']) },
  { slots: [['我们一起', '我一个人'], ['抬', '画'], ['这个大袋子', '那个鸡蛋']], want: ['我们一起', '抬', '这个大袋子'], about: ['我们', '一起', '抬', '这个', '大', '袋子'], line: lineOf('rv_s61_ask_lift'), does: actB,
    say: V('Bao này một người vác không nổi. Rủ mọi người: CHÚNG TA CÙNG KHIÊNG CÁI BAO TO NÀY!', 'One person can’t manage this sack. Say: LET’S LIFT THIS BIG SACK TOGETHER!'),
    gag: got => told(got.join(''), `${{ 我们一起: 'Chúng ta cùng', 我一个人: 'Một mình tôi' }[got[0]]} ${{ 抬: 'khiêng', 画: 'vẽ' }[got[1]]} ${{ 这个大袋子: 'cái bao to này', 那个鸡蛋: 'quả trứng kia' }[got[2]]}.`, `${{ 我们一起: 'Let’s', 我一个人: 'I will' }[got[0]]} ${{ 抬: 'lift', 画: 'draw' }[got[1]]} ${{ 这个大袋子: 'this big sack', 那个鸡蛋: 'that egg' }[got[2]]} ${{ 我们一起: 'together', 我一个人: 'all alone' }[got[0]]}.`, [
      V('Một mình bạn nâng được đúng một góc, bằng ngón út. CHÚNG TA CÙNG là 我们一起.', 'All alone you lift one corner, by the width of a finger. TOGETHER is 我们一起.'), V('Bức tranh đẹp lắm, còn cái bao thì vẫn nằm đó. KHIÊNG là 抬.', 'A lovely picture, and the sack hasn’t moved. To LIFT is 抬.'), V('Bốn người khiêng một quả trứng, mồ hôi như tắm. CÁI BAO TO NÀY là 这个大袋子.', 'Four people carry one egg, and sweat like horses. THIS BIG SACK is 这个大袋子.')], got, ['我们一起', '抬', '这个大袋子']) },
];

type Package = 'bagin' | 'bagout' | 'boxin' | 'boxout';
const PACKAGES: Spot<Package>[] = [
  { k: 'boxin', x: -4.2, open: 'vuqboxin', full: 'vulboxin', is: V('Đây là cái hộp, mũi tên chỉ vào nhà.', 'This is a box, and the arrow points into the house.') },
  { k: 'bagout', x: -1.4, open: 'vuqbagout', full: 'vulbagout', is: V('Đây là cái túi, mũi tên chỉ ra khỏi nhà.', 'This is a bag, and the arrow points away from the house.') },
  { k: 'boxout', x: 1.4, open: 'vuqboxout', full: 'vulboxout', is: V('Đây là cái hộp, mũi tên chỉ ra khỏi nhà.', 'This is a box, and the arrow points away from the house.') },
  { k: 'bagin', x: 4.2, open: 'vuqbagin', full: 'vulbagin', is: V('Đây là cái túi, mũi tên chỉ vào nhà.', 'This is a bag, and the arrow points into the house.') },
];
const ORDERS: Told<Package>[] = [
  { need: 'bagout', key: 'rv_s61_go_bagout', words: ['取', '袋子'], meant: V('师傅来取那个袋子，快给他吧: bác thợ tới LẤY cái TÚI mang đi.', '师傅来取那个袋子，快给他吧: he comes to FETCH the BAG, so it goes out.'), said: V('Bác thợ xách túi đi! Ba gói kia vẫn đóng kín.', 'Off he goes with the bag! And the other three stay shut.') },
  { need: 'boxin', key: 'rv_s61_go_boxin', words: ['盒子'], meant: V('快递送来一个盒子，请打开看看: có người mang HỘP tới cho mình.', '快递送来一个盒子，请打开看看: a BOX is brought in for you.'), said: V('Mở ra: quả bóng với hộp màu! Nghe tiếp.', 'Open: a ball and some paint! Listen on.') },
  { need: 'boxout', key: 'rv_s61_go_boxout', words: ['取', '盒子'], meant: V('这个盒子要寄走，师傅下午来取: HỘP này gửi đi, chờ người tới LẤY.', '这个盒子要寄走，师傅下午来取: this BOX is sent off, and he will FETCH it.'), said: V('Hộp lên xe, không ai mở trộm! Còn gói cuối.', 'Onto the van it goes, and nobody peeped! One package left.') },
  { need: 'bagin', key: 'rv_s61_go_bagin', words: ['推', '袋子'], meant: V('推开门看看，有人送来一个袋子: ĐẨY cửa ra, có TÚI mang tới.', '推开门看看，有人送来一个袋子: PUSH the door, a BAG has been brought.'), said: V('', '') },
];

const TWO: Record<string, Step> = {
  rv_s61b_intro: yard(halves(tell({
    who: 'villager', name: () => COURIER, line: () => 'rv_s61_inside', next: 'rv_s61b_teach1', watch: ROOM,
    enter: () => { fresh(); show('vucrate', -2.8, -4.2, 1); courier(-.2, -2.6, { r: -.4, mood: 'wave' }); an(1.5, -2.4, { r: -.4 }); show('vuback', 4.3, -4.5, .62); place(4.9, .7); },
    text: () => V('Hai con mắt nhấp nháy trong thùng. Lấy nó ra, nhưng phải đúng cách!', 'Two eyes blink in the box. Let’s get it out, but the right way!'),
  })), .42),
  rv_s61b_teach1: yard(teach({
    who: 'sandy', next: 'rv_s61b_signs',
    list: [
      { ch: '取', word: '取', only: PARTS.取, say: V('耳 tai ở bên trái. Viết 又 bàn tay: 取, đưa tay LẤY về. 取钱 là rút tiền!', '耳, an ear, is on the left. Write 又, a hand: 取, to FETCH. 取钱 is to get money!'), does: alone('vucash') },
      { ch: '袋', word: '袋子', only: PARTS.袋, say: V('代 ở trên. Viết 衣 vải áo: 袋. 袋子 may bằng vải: cái TÚI!', '代 is on top. Write 衣, cloth: 袋. A 袋子 is sewn from cloth: a BAG!'), does: alone('vufruit') },
      { ch: '盒', word: '盒子', only: PARTS.盒, say: V('合 đậy khít ở trên. Viết 皿 đồ đựng: 盒. 盒子 có nắp: cái HỘP!', '合, to shut, is on top. Write 皿, a dish: 盒. A 盒子 has a lid: a BOX!'), does: alone('vuontable') },
      { ch: '装', word: '装', only: PARTS.装, say: V('壮 ở trên. Viết 衣 áo: 装, xếp áo vào vali, ĐÓNG GÓI. Cài phần mềm cũng là 装!', '壮 is on top. Write 衣, clothes: 装, to PACK a case. To INSTALL software is 装, too!'), does: alone('vuinstall') },
    ],
    after: V('袋 và 装 đều có 衣 ở dưới, vì ngày xưa đồ đựng may bằng vải!', '袋 and 装 both have 衣 below: long ago things were packed in cloth!'),
  }), .42),
  rv_s61b_signs: yard(impostor({
    who: 'sandy', words: ['取', '袋子', '盒子', '装', '快递', '短信', '窗户'], next: 'rv_s61b_hear1',
    say: V('Cái máy trong thùng hắt hơi, thổi bay mấy tấm biển. Tấm nào sai chỗ?', 'The thing in the box sneezed, and blew the signs away. Which one is wrong?'),
    after: V('Biển về chỗ cũ. Bác giao hàng gọi kìa!', 'The signs are back. And the courier calls!'),
    rounds: [
      { said: V('Đúng! Có nắp, thắt nơ: 盒子. Thêm lượt nữa.', 'Right! It has a lid and a bow: 盒子. Once more.'), stands: [
        { hz: '袋子', under: thing('vufruit', .9), no: V('Có quai, đựng trái cây: 袋子 đúng rồi.', 'It has handles, and holds fruit: 袋子 is right.'), words: ['袋子'] },
        { hz: '短信', under: thing('vuontable', .9), lies: true, truth: '盒子', words: ['短信', '盒子'] },
        { hz: '窗户', under: thing('vtwind', .9), no: V('Hai cánh mở toang: 窗户 đúng rồi.', 'Both sides wide open: 窗户 is right.'), words: ['窗户'] },
      ] },
      { said: V('Đúng! Máy nhả tiền ra: 取. Lượt cuối.', 'Right! The money comes out: 取. Last one.'), stands: [
        { hz: '快递', under: thing('vucash', .9), lies: true, truth: '取', words: ['快递', '取'] },
        { hz: '盒子', under: thing('vuontable', .9), no: V('Hộp đỏ thắt nơ: 盒子 đúng rồi.', 'A red box with a bow: 盒子 is right.'), words: ['盒子'] },
        { hz: '装', under: thing('vuinstall', .9), no: V('Chạy tới 100% rồi: 装 đúng rồi.', 'It is at 100%: 装 is right.'), words: ['装'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '取', under: thing('vucash', .9), no: V('Lấy tiền ở máy: 取 đúng rồi.', 'Money from the machine: 取 is right.'), words: ['取'] },
        { hz: '装', under: thing('vuinstall', .9), no: V('Cài xong, có dấu xanh: 装 đúng rồi.', 'All ready, with a green tick: 装 is right.'), words: ['装'] },
        { hz: '窗户', under: thing('vufruit', .9), lies: true, truth: '袋子', words: ['窗户', '袋子'] },
      ] },
    ],
  }), .42),
  rv_s61b_hear1: yard(heard(COURIER, hearFour({
    row: FOUR_B, calls: CALLS_B, next: 'rv_s61b_ink1', name: () => COURIER, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Bác giao hàng vừa làm vừa nói. Nghe rồi tới đúng hình!', 'The courier talks while he works. Listen, and go to the right picture!'),
    after: V('Nghe đúng hết! Bác giơ ngón cái.', 'All correct! Up goes his thumb.'),
  })), .42),
  rv_s61b_ink1: yard(mend({
    who: 'tripitaka', words: ['取', '袋子', '盒子', '装'], trace: true, hide: true, next: 'rv_s61b_teach2',
    get only() { return { 取: PARTS.取, 袋: PARTS.袋, 盒: PARTS.盒, 装: PARTS.装 }; },
    holes: [
      { hz: '取钱', at: 0, caption: V('rút tiền', 'to get money'), line: '取' },
      { hz: '袋子', at: 0, caption: V('cái túi', 'a bag'), line: '袋子' },
      { hz: '盒子', at: 0, caption: V('cái hộp', 'a box'), line: '盒子' },
      { hz: '装水果', at: 0, caption: V('đựng trái cây', 'to pack fruit'), line: '装' },
    ],
    say: i => [V('Danh sách đồ bị nhòe! “RÚT tiền”: chữ đầu, 取.', 'The packing list is smudged! “To GET money”: the first character, 取.'), V('“Cái TÚI”: chữ đầu, 袋.', '“A BAG”: the first character, 袋.'), V('“Cái HỘP”: chữ đầu, 盒.', '“A BOX”: the first character, 盒.'), V('“ĐỰNG trái cây”: chữ đầu, 装.', '“To PACK fruit”: the first character, 装.')][i],
    after: V('Danh sách rõ rồi. Giờ học ba cách dùng tay!', 'The list is clear. Now for three things to do with your hands!'),
  }), .42),
  rv_s61b_teach2: yard(teach({
    who: 'tripitaka', next: 'rv_s61b_read',
    list: [
      { ch: '抬', word: '抬', only: PARTS.抬, say: V('扌 bàn tay ở bên trái. Viết 台: 抬, hai người cùng KHIÊNG!', '扌, a hand, is on the left. Write 台: 抬, two people LIFT it together!'), does: alone('vulift') },
      { ch: '拉', word: '拉', only: PARTS.拉, say: V('扌 bàn tay ở bên trái. Viết 立 đứng: 拉, đứng yên mà KÉO về phía mình!', '扌, a hand, is on the left. Write 立, to stand: 拉, stand still and PULL!'), does: alone('vupullcase') },
      { ch: '推', word: '推', only: PARTS.推, say: V('扌 bàn tay ở bên trái. Viết 隹 con chim: 推, ĐẨY ra xa!', '扌, a hand, is on the left. Write 隹, a bird: 推, PUSH it away!'), does: alone('vupushdoor') },
    ],
    after: V('Trên cửa hay có hai chữ 推 và 拉. Đọc rồi hãy dùng sức!', 'Many doors say 推 or 拉. Read it before you use your muscles!'),
  }), .42),
  rv_s61b_read: yard(readTo({
    who: 'sandy', name: V('Giấy hướng dẫn', 'Handling notes'), label: V('Đọc rồi tới đúng hình', 'Read and go there'), button: V('Dán ở đây', 'Stick it here'), words: ['抬', '拉', '推'], row: MOVES, next: 'rv_s61b_hear2',
    say: V('Ba tờ hướng dẫn rơi khỏi thùng. Đọc từng tờ: nó thuộc về hình nào?', 'Three notes fell off the crate. Read each one: which picture does it belong to?'),
    after: V('Đúng cách rồi, không vỡ món nào!', 'All done the right way, and nothing broken!'),
    notices: [
      { line: 'rv_s61_lift', words: ['抬'], need: 'lift', meant: LINE_B.lift, said: V('Đúng: hai người, một cái bàn! Tờ tiếp theo.', 'Right: two people and one table! Next note.') },
      { line: 'rv_s61_pullcase', words: ['拉'], need: 'pullcase', meant: LINE_B.pullcase, said: V('Đúng: vali chạy theo sau! Còn một tờ.', 'Right: the case that rolls behind! One left.') },
      { line: 'rv_s61_pushdoor', words: ['推'], need: 'pushdoor', meant: LINE_B.pushdoor, said: V('', '') },
    ],
  }), .42),
  rv_s61b_hear2: yard(heard(PHONE, hearFour({
    row: MOVES, calls: MOVES_CALLS, next: 'rv_s61b_say', name: () => PHONE, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Loa trên xe hàng nhắc từng động tác. Nghe rồi tới đúng hình!', 'The speaker on the van calls out every move. Listen, and go to the right picture!'),
    after: V('Tay nào việc nấy!', 'Every hand knows its job!'),
  })), .42),
  rv_s61b_say: yard(counted(() => { turnB = 0; }, errands(beside(askB), {
    who: 'wukong', words: ['我们', '来', '取', '这个', '盒子', '请', '往', '外', '拉', '一起', '抬', '大', '袋子'], whole: true, next: 'rv_s61b_ink2',
    after: V('Một, hai, ba, lên! Cái máy tí hon vỗ tay cạch cạch.', 'One, two, three, up! The tiny machine claps, clack, clack.'), rounds: ASKS_B,
  })), .42),
  rv_s61b_ink2: yard(mend({
    who: 'tripitaka', words: ['抬', '拉', '推'], hide: true, next: 'rv_s61b_porch',
    get only() { return {  }; },
    holes: [
      { hz: '抬桌子', at: 0, caption: V('khiêng bàn', 'to lift a table'), line: '抬' },
      { hz: '拉箱子', at: 0, caption: V('kéo vali', 'to pull a case'), line: '拉' },
      { hz: '推门', at: 0, caption: V('đẩy cửa', 'to push a door'), line: '推' },
    ],
    say: i => [V('Viết nhãn mới cho thùng, từ trí nhớ! “KHIÊNG bàn”: chữ đầu, 抬.', 'Write new notes for the crate, from memory! “To LIFT a table”: the first character, 抬.'), V('“KÉO vali”: chữ đầu, 拉.', '“To PULL a case”: the first character, 拉.'), V('“ĐẨY cửa”: chữ đầu, 推.', '“To PUSH a door”: the first character, 推.')][i],
    after: V('Nhãn xong. Trước cửa còn bốn gói: gói nào đi, gói nào đến?', 'The notes are done. And there are four packages at the door: which go, and which have come?'),
  }), .42),
  rv_s61b_porch: yard(heard(PHONE, filling(PACKAGES, ORDERS, {
    label: V('Nghe rồi chọn đúng gói', 'Listen and choose the package'), words: ['取', '袋子', '盒子', '推'], next: 'rv_s61b_pig', button: V('Gói này', 'This package'), slip: 'vuback',
    say: V('Túi hay hộp? Người ta tới lấy, hay mang tới cho mình? Nghe rồi tới đúng gói!', 'A bag or a box? Is it fetched, or brought to you? Listen, and go to the right package!'),
    oops: V('Nhầm gói! Nó tự gói lại, thắt nơ, không chịu mở. Nghe lại nhé.', 'The wrong package! It wraps itself up again, bow and all. Listen again.'),
    after: V('Gói đi thì đi, gói đến thì mở. Không lẫn gói nào!', 'What had to go is gone, and what came is open. Not one mixed up!'),
  })), .42),
  rv_s61b_pig: yard(readable(lies({
    words: ['取', '抬', '推', '袋子'], next: 'rv_s61b_end',
    say: V('Lượt hai: Bát Giới chỉ huy bốc xếp. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: Pigsy runs the loading. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới chỉ huy bằng cách nằm lên bao cho êm.', 'Pigsy gives his orders from on top of the softest sack.'),
    rounds: [
      { line: lineOf('rv_s61_pushdoor'), honest: false, words: ['推'], no: V('Đây là vali kéo theo sau, có cánh cửa nào để 推 đâu!', 'That is a case that rolls behind, and there is no door to 推!'), scene: () => show('vupullcase', 1.4, .1, .95) },
      { line: lineOf('rv_s61_lift'), honest: true, words: ['抬'], no: V('Hai người, bàn nhấc lên khỏi đất: 把桌子抬起来 là đúng!', 'Two people, and the table is in the air: 把桌子抬起来 is true!'), scene: () => show('vulift', 1.4, .1, .95) },
      { line: lineOf('rv_s61_cash'), honest: true, words: ['取'], no: V('Máy nhả ra mấy tờ tiền: 去银行取钱 là đúng!', 'The money comes out: 去银行取钱 is true!'), scene: () => show('vucash', 1.4, .1, .95) },
      { line: lineOf('rv_s61_fruit'), honest: false, words: ['袋子'], no: V('Đây là màn hình cài phần mềm, chẳng có 袋子 trái cây nào!', 'That is a screen with new software, and no 袋子 for fruit!'), scene: () => show('vuinstall', 1.4, .1, .95) },
    ],
  })), .42),
  rv_s61b_end: yard({
    who: 'wukong', read: true, apart: true, next: 'rv_s61c_intro', watch: () => ROOM, card: () => wonCard(PARCEL_B, g),
    enter: () => { show('vufree', -2.8, -4, .95); courier(-.2, -2.7, { r: .2, mood: 'cheer' }); an(1.6, -2.5, { r: -.2, mood: 'cheer' }); place(4.9, .6); tomorrow(...PARCEL_B); sfx.win(); },
    say: V('Cái máy ra khỏi thùng rồi! Ơ, có gì vừa rơi cái cạch. Nghỉ ở đây hay đi tiếp?', 'The machine is out! Oh, and something just fell off it. Rest here, or go on?'),
  }, .42),
};

// ---- Chapter 61C: A loose stamp ---------------------------------------------------------------------------------------------------------
const FOUR_C: Row = {
  cup: one(0, 'vucup', 'Cái cốc đỏ vỡ tan, nước lênh láng, một người ôm đầu: 杯子弄坏了.', 'A red cup in pieces, tea everywhere, and hands on a head: 杯子弄坏了.', .9),
  spare: spare(1),
  drop: one(2, 'vudrop', 'Người chạy, táo với sách rơi vãi phía sau: 东西掉在地上.', 'Somebody runs, and apples and books fall behind: 东西掉在地上.', .9),
  torn: one(3, 'vutorn', 'Cái quần xanh treo trên sào, đầu gối có lỗ: 裤子破了.', 'Blue trousers on a rail, with a hole in the knee: 裤子破了.', .9),
};
const LINE_C = {
  drop: V('别跑得太快，小心东西掉在地上: chạy chậm thôi kẻo đồ RƠI.', '别跑得太快，小心东西掉在地上: slow down, or things will FALL.'),
  torn: V('这条裤子已经破了: cái quần này RÁCH rồi.', '这条裤子已经破了: these trousers are TORN.'),
  cup: V('对不起，我把你的杯子弄坏了: tôi LÀM hỏng cốc của bạn.', '对不起，我把你的杯子弄坏了: what I DID broke your cup.'),
  bike: V('我的自行车坏了，明天得拿去修: mai phải mang xe đạp đi SỬA.', '我的自行车坏了，明天得拿去修: the bike must be MENDED.'),
  pc: V('这台电脑坏了，需要找人修理一下: máy tính hỏng, tìm người SỬA CHỮA.', '这台电脑坏了，需要找人修理一下: somebody must REPAIR it.'),
  taxi: V('师傅，麻烦您在前面路口停一下车: BÁC TÀI ơi, dừng ở ngã rẽ nhé.', '师傅，麻烦您在前面路口停一下车: DRIVER, please stop there.'),
};
const CALLS_C: Call[] = [
  { need: 'torn', words: ['破'], short: 'rv_s61_torn', full: 'rv_s61_torn_not', meant: LINE_C.torn },
  { need: 'drop', words: ['掉'], short: 'rv_s61_drop', full: 'rv_s61_drop_not', meant: LINE_C.drop },
  { need: 'cup', words: ['弄'], short: 'rv_s61_cup', full: 'rv_s61_cup_not', meant: LINE_C.cup },
];
const MEND: Row = {
  pc: one(0, 'vupc', 'Màn hình nứt, bốc khói, biển có cờ lê: 电脑坏了，找人修理.', 'A cracked screen, smoke, and a sign with a spanner: 电脑坏了，找人修理.', .9),
  taxi: one(1, 'vutaxi', 'Xe vàng ở ngã tư, khách giơ tay gọi bác tài: 师傅，停一下车.', 'A yellow taxi at the crossing, and the passenger calls the driver: 师傅，停一下车.', .9),
  bike: one(2, 'vubike', 'Bánh xe méo xẹo, lịch ngày mai có cờ lê: 自行车明天拿去修.', 'A bent wheel, and tomorrow has a spanner on it: 自行车明天拿去修.', .9),
  spare: spare(3),
};
const MEND_CALLS: Call[] = [
  { need: 'taxi', words: ['师傅'], short: 'rv_s61_taxi', full: 'rv_s61_taxi_not', meant: LINE_C.taxi },
  { need: 'pc', words: ['修理'], short: 'rv_s61_pc', full: 'rv_s61_pc_not', meant: LINE_C.pc },
  { need: 'bike', words: ['修'], short: 'rv_s61_bike', full: 'rv_s61_bike_not', meant: LINE_C.bike },
];

let turnC = 0;
const askC = (): void => { (turnC === 1 ? an : courier)(-3.6, .2, { r: .4, mood: turnC === 0 ? 'wave' : '' }); show((['vubroken', 'vucup', 'vucall'] as const)[turnC] ?? 'vucall', 3.6, -.3, .7); };
const doC = acts(() => turnC, ['vufell', 'vucup', 'vumending'], 'vuback');
const actC = (_: string[], right: boolean): void => { doC(right); if (right) turnC++; };
const ASKS_C: Errand[] = [
  { slots: [['东西', '月亮'], ['掉在', '站在'], ['地上了', '床上了']], want: ['东西', '掉在', '地上了'], about: ['东西', '掉', '在', '上'], line: lineOf('rv_s61_ask_fall'), does: actC,
    say: V('Cái máy thiếu mất một món! Báo cho bác thợ: ĐỒ RƠI XUỐNG ĐẤT RỒI!', 'The machine has lost a part! Tell the repairer: SOMETHING HAS FALLEN ON THE GROUND!'), said: V('Bác thợ cúi xuống tìm. Nhưng ai làm nó rơi vậy?', 'The repairer bends down to look. But who did it?'),
    gag: got => told(got.join(''), `${{ 东西: 'Đồ', 月亮: 'Mặt trăng' }[got[0]]} ${{ 掉在: 'rơi xuống', 站在: 'đứng trên' }[got[1]]} ${{ 地上了: 'đất', 床上了: 'giường' }[got[2]]} rồi.`, `${{ 东西: 'Something', 月亮: 'The moon' }[got[0]]} ${{ 掉在: 'has fallen on', 站在: 'is standing on' }[got[1]]} the ${{ 地上了: 'ground', 床上了: 'bed' }[got[2]]}.`, [
      V('Bác thợ chạy đi lấy cái thang thật dài. ĐỒ, món đồ là 东西.', 'The repairer runs for a very long ladder. SOMETHING, a thing, is 东西.'), V('Món đồ đứng nghiêm, chào một cái rõ to. RƠI là 掉.', 'The thing stands to attention, and salutes. To FALL is 掉.'), V('Bác thợ lật chăn lên, chỉ thấy Bát Giới. ĐẤT, dưới đất là 地上.', 'The repairer lifts the blanket, and finds Pigsy. ON THE GROUND is 地上.')], got, ['东西', '掉在', '地上了']) },
  { slots: [['对不起', '太好了'], ['是我', '是小猫'], ['弄坏的', '画的']], want: ['对不起', '是我', '弄坏的'], about: ['对不起', '是', '我', '弄', '坏', '的'], line: lineOf('rv_s61_ask_sorry'), does: actC,
    say: V('Lỡ tay thì nhận lỗi thôi! Nói với cái máy: XIN LỖI, LÀ TÔI LÀM HỎNG!', 'It was an accident, so own up! Tell the machine: SORRY, IT WAS ME WHO BROKE IT!'), said: V('Cái máy nháy mắt tha thứ! Giờ thì nhờ bác thợ.', 'The machine winks, and forgives you! Now ask the repairer.'),
    gag: got => told(got.join(''), `${{ 对不起: 'Xin lỗi', 太好了: 'Tuyệt quá' }[got[0]]}, là ${{ 是我: 'tôi', 是小猫: 'con mèo con' }[got[1]]} ${{ 弄坏的: 'làm hỏng', 画的: 'vẽ' }[got[2]]}.`, `${{ 对不起: 'Sorry', 太好了: 'Wonderful' }[got[0]]}, it was ${{ 是我: 'me', 是小猫: 'the kitten' }[got[1]]} who ${{ 弄坏的: 'broke', 画的: 'drew' }[got[2]]} it.`, [
      V('Cái máy trợn tròn hai mắt, quay lưng lại. XIN LỖI là 对不起.', 'The machine opens its eyes wide, and turns its back on you. SORRY is 对不起.'), V('Con mèo đang ngủ, tai giật giật vì oan. LÀ TÔI là 是我.', 'The kitten is asleep, and its ears twitch at the lie. It was ME: 是我.'), V('Cái máy soi gương, tìm mãi không thấy bức vẽ. LÀM HỎNG là 弄坏.', 'The machine looks in a mirror for the picture. To BREAK is 弄坏.')], got, ['对不起', '是我', '弄坏的']) },
  { slots: [['师傅', '小朋友'], ['请', '别'], ['修理一下', '睡一下']], want: ['师傅', '请', '修理一下'], about: ['师傅', '请', '修理', '一下'], line: lineOf('rv_s61_ask_mend'), does: actC,
    say: V('Bác thợ đã mở hộp đồ nghề. Nhờ bác: BÁC THỢ ƠI, XIN SỬA GIÚP MỘT CHÚT!', 'His toolbox is open. Ask him: MASTER, PLEASE REPAIR IT!'),
    gag: got => told(got.join(''), `${{ 师傅: 'Bác thợ', 小朋友: 'Bạn nhỏ' }[got[0]]} ơi, ${{ 请: 'xin', 别: 'đừng' }[got[1]]} ${{ 修理一下: 'sửa giúp', 睡一下: 'ngủ' }[got[2]]} một chút.`, `${{ 师傅: 'Master', 小朋友: 'Little friend' }[got[0]]}, ${{ 请: 'please', 别: 'don’t' }[got[1]]} ${{ 修理一下: 'repair it', 睡一下: 'have a nap' }[got[2]]}.`, [
      V('Em bé cầm búa đồ chơi: “Bụp!” Thêm một vết lõm. BÁC THỢ là 师傅.', 'A child brings a toy hammer. Bonk! One more dent. MASTER is 师傅.'), V('Bác thợ đóng hộp đồ nghề, đội mũ ra về. XIN là 请.', 'He shuts his toolbox, and puts on his cap to go. PLEASE is 请.'), V('Bác thợ ngáy o o, cờ lê gác lên ngực. SỬA CHỮA là 修理.', 'He snores, with a spanner on his chest. To REPAIR is 修理.')], got, ['师傅', '请', '修理一下']) },
];
const JOBS: Scene[] = [
  { strip: 'vufell', start: '它□在地上了。', want: '掉', signs: ['取', '掉', '推'], line: 'rv_s61_job_fall', words: ['掉'], about: V('Con dấu đỏ vừa rời khỏi cánh tay máy. Nó làm sao?', 'The red stamp has just left the machine’s arm. What did it do?'), said: V('Đúng: RƠI! Dòng thứ hai là về người giúp việc.', 'Right: it FELL! The second line is about the helper.'),
    oops: { 取: ['vucash', V('取 là đi lấy về. Con dấu tự rơi, có ai lấy đâu!', '取 is to fetch. The stamp fell by itself, and nobody fetched it!')], 推: ['vupushdoor', V('推 là đẩy. Không ai đụng tay vào con dấu cả!', '推 is to push. But nobody has a hand on that stamp!')] } },
  { strip: 'vutorn', start: '他的裤子□了。', want: '破', signs: ['破', '满', '拉'], line: 'rv_s61_job_torn', words: ['破'], about: V('Bò dưới gầm máy tìm con dấu, giờ đầu gối có cái lỗ. Cái quần thế nào?', 'He crawled under the machine for the stamp, and now there is a hole at the knee. What about the trousers?'), said: V('Đúng: RÁCH! Dòng thứ ba: bác thợ đang làm gì?', 'Right: TORN! Line three: what is the repairer doing?'),
    oops: { 满: ['vtcrowd', V('满 là đầy. Cái quần có lỗ, chứ đâu có đầy!', '满 is full. These trousers have a hole, and aren’t full of anything!')], 拉: ['vupullcase', V('拉 là kéo. Trong hình không ai kéo quần cả!', '拉 is to pull. Nobody pulls at the trousers here!')] } },
  { strip: 'vumending', start: '它坏了，师傅正在□。', want: '修', signs: ['寄', '抬', '修'], line: 'rv_s61_job_mend', words: ['修', '师傅'], about: V('Cờ lê quay, tia lửa bắn. Chữ quan trọng nhất của phiếu mất rồi!', 'The spanner turns, and sparks fly. The most important word of the slip is gone!'), said: V('Đúng: SỬA! Dòng cuối: gọi bác thế nào cho lịch sự?', 'Right: to MEND! Last line: how do you call him politely?'),
    oops: { 寄: ['vuposted', V('寄 là gửi bưu điện. Nó vừa tự gửi mình về đây, đừng gửi nữa!', '寄 is to mail. It has just mailed itself here, so not again!')], 抬: ['vulift', V('抬 là khiêng. Bác đang cầm cờ lê, có khiêng gì đâu!', '抬 is to lift. But he has a spanner in his hand!')] } },
  { strip: 'vucall', start: '□，请帮我看一下。', want: '师傅', signs: ['盒子', '短信', '师傅'], line: 'rv_s61_job_call', words: ['师傅'], about: V('Một người vẫy tay gọi bác mặc áo cam, bên cạnh có hộp đồ nghề. Gọi bác là gì?', 'Somebody waves at the man in orange, with the toolbox. What do you call him?'), said: V('', ''),
    oops: { 盒子: ['vuontable', V('盒子 là cái hộp. Hộp đồ nghề không biết trả lời đâu!', '盒子 is a box. And a toolbox doesn’t answer!')], 短信: ['vubanker', V('短信 là tin nhắn. Người ta đứng ngay trước mặt mà!', '短信 is a text message. But he stands right there!')] } },
];

const THREE: Record<string, Step> = {
  rv_s61c_intro: yard(halves(tell({
    who: 'villager', name: () => AN, line: () => 'rv_s61_what', next: 'rv_s61c_teach1', watch: ROOM,
    enter: () => { fresh(); show('vubroken', -2.8, -4.2, 1); courier(-.1, -2.6, { r: -.4 }); an(1.6, -2.4, { r: -.4, mood: 'wave' }); show('vuback', 4.4, -4.5, .55); place(4.9, .7); },
    text: () => V('Cái máy tí hon tự gửi mình về cho người làm ra nó. Giờ thì biết vì sao rồi!', 'The tiny machine mailed itself back to its maker. Now we can see why!'),
  })), .52),
  rv_s61c_teach1: yard(teach({
    who: 'sandy', next: 'rv_s61c_signs',
    list: [
      { ch: '掉', word: '掉', only: PARTS.掉, say: V('扌 bàn tay ở bên trái. Viết 卓: 掉, tuột khỏi tay, RƠI!', '扌, a hand, is on the left. Write 卓: 掉, out of your hand, to FALL!'), does: alone('vudrop') },
      { ch: '破', word: '破', only: PARTS.破, say: V('石 hòn đá ở bên trái. Viết 皮 da: 破, đá cứa vào da, RÁCH, vỡ!', '石, a stone, is on the left. Write 皮, skin: 破, the stone cuts it, TORN!'), does: alone('vutorn') },
      { ch: '弄', word: '弄', say: V('王 viên ngọc + 廾 hai tay: 弄, mó tay vào, LÀM. 弄坏 là làm hỏng!', '王, jade + 廾, two hands: 弄, to DO something to it. 弄坏 is to break it!'), does: alone('vucup') },
    ],
    after: V('弄 cần thêm một chữ nói kết quả: 弄坏, 弄破, 弄掉!', '弄 wants a second word for the result: 弄坏, 弄破, 弄掉!'),
  }), .52),
  rv_s61c_signs: yard(impostor({
    who: 'sandy', words: ['掉', '破', '弄', '盒子', '袋子', '推', '快递', '装'], next: 'rv_s61c_hear1',
    say: V('Cái máy nhảy cà nhắc, va rơi mấy tấm biển. Tấm nào sai chỗ?', 'The machine hops about, and knocks the signs down. Which one is wrong?'),
    after: V('Biển xong rồi. Nghe xem ai làm hỏng cái gì!', 'The signs are up. Now hear who broke what!'),
    rounds: [
      { said: V('Đúng! Quần có lỗ ở đầu gối: 破. Thêm lượt nữa.', 'Right! A hole in the knee: 破. Once more.'), stands: [
        { hz: '盒子', under: thing('vuontable', .9), no: V('Hộp đỏ thắt nơ: 盒子 đúng rồi.', 'A red box with a bow: 盒子 is right.'), words: ['盒子'] },
        { hz: '推', under: thing('vutorn', .9), lies: true, truth: '破', words: ['推', '破'] },
        { hz: '掉', under: thing('vudrop', .9), no: V('Đồ rơi vãi phía sau: 掉 đúng rồi.', 'Things fall behind: 掉 is right.'), words: ['掉'] },
      ] },
      { said: V('Đúng! Chạy nhanh quá, đồ rơi hết: 掉. Lượt cuối.', 'Right! Too fast, and down it all goes: 掉. Last one.'), stands: [
        { hz: '快递', under: thing('vudrop', .9), lies: true, truth: '掉', words: ['快递', '掉'] },
        { hz: '破', under: thing('vutorn', .9), no: V('Có cái lỗ to: 破 đúng rồi.', 'There is a big hole: 破 is right.'), words: ['破'] },
        { hz: '装', under: thing('vuinstall', .9), no: V('Cài xong, chạy tới 100%: 装 đúng rồi.', 'All ready, at 100%: 装 is right.'), words: ['装'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '推', under: thing('vupushdoor', .9), no: V('Hai tay đẩy cánh cửa: 推 đúng rồi.', 'Two hands on the door: 推 is right.'), words: ['推'] },
        { hz: '破', under: thing('vutorn', .9), no: V('Đầu gối thủng lỗ: 破 đúng rồi.', 'The knee has a hole: 破 is right.'), words: ['破'] },
        { hz: '袋子', under: thing('vucup', .9), lies: true, truth: '弄', words: ['袋子', '弄'] },
      ] },
    ],
  }), .52),
  rv_s61c_hear1: yard(heard(AN, hearFour({
    row: FOUR_C, calls: CALLS_C, next: 'rv_s61c_ink1', name: () => AN, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('An An kể mấy chuyện xui trong ngày. Nghe rồi tới đúng hình!', 'An tells you what went wrong today. Listen, and go to the right picture!'),
    after: V('Xui thật, nhưng bạn nghe chuẩn thật!', 'What bad luck, and what good ears!'),
  })), .52),
  rv_s61c_ink1: yard(mend({
    who: 'tripitaka', words: ['掉', '破', '弄'], trace: true, hide: true, next: 'rv_s61c_teach2',
    get only() { return { 掉: PARTS.掉, 破: PARTS.破 }; },
    holes: [
      { hz: '掉在地上', at: 0, caption: V('rơi xuống đất', 'to fall on the ground'), line: '掉' },
      { hz: '裤子破了', at: 2, caption: V('quần rách rồi', 'torn trousers'), line: '破' },
      { hz: '弄坏', at: 0, caption: V('làm hỏng', 'to break it'), line: '弄' },
    ],
    say: i => [V('Phiếu sửa dính dầu máy! “RƠI xuống đất”: chữ đầu, 掉.', 'Oil on the job slip! “To FALL on the ground”: the first character, 掉.'), V('“Quần RÁCH rồi”: chữ thứ ba, 破.', '“TORN trousers”: the third character, 破.'), V('“LÀM hỏng”: chữ đầu, 弄.', '“To BREAK it”: the first character, 弄.')][i],
    after: V('Biết hỏng cái gì rồi. Giờ tới lượt người sửa!', 'Now we know what broke. So who can mend it?'),
  }), .52),
  rv_s61c_teach2: yard(teach({
    who: 'tripitaka', next: 'rv_s61c_read',
    list: [
      { ch: '修', word: '修', say: V('亻 người ở bên trái, 彡 nét cọ ở dưới: 修, tỉ mỉ SỬA cho đẹp lại!', '亻, a person, with 彡, the strokes of a brush: 修, to MEND with care!'), does: alone('vubike') },
      { ch: '理', word: '修理', only: PARTS.理, say: V('王 viên ngọc ở bên trái. Viết 里: 理, sắp cho ngay. 修 + 理: SỬA CHỮA!', '王, jade, is on the left. Write 里: 理, to put in order. 修 + 理: to REPAIR!'), does: alone('vupc') },
      { ch: '傅', word: '师傅', only: PARTS.傅, say: V('亻 người ở bên trái. Viết phần bên phải: 傅, người dạy nghề. 师 + 傅: BÁC THỢ, BÁC TÀI!', '亻, a person, is on the left. Write the right side: 傅, one who teaches a trade. 师 + 傅: MASTER!'), does: alone('vutaxi') },
    ],
    after: V('Gọi thợ, gọi bác tài, cứ 师傅 là lịch sự!', 'For a repairer or a driver, 师傅 is always polite!'),
  }), .52),
  rv_s61c_read: yard(readTo({
    who: 'sandy', name: V('Phiếu sửa chữa', 'Job slips'), label: V('Đọc rồi tới đúng hình', 'Read and go there'), button: V('Dán ở đây', 'Stick it here'), words: ['修', '师傅', '修理'], row: MEND, next: 'rv_s61c_hear2',
    say: V('Ba tờ phiếu rơi khỏi hộp đồ nghề. Đọc từng tờ: nó thuộc về hình nào?', 'Three slips fell out of the toolbox. Read each one: which picture does it belong to?'),
    after: V('Phiếu nào việc nấy!', 'Every slip has its job!'),
    notices: [
      { line: 'rv_s61_bike', words: ['修'], need: 'bike', meant: LINE_C.bike, said: V('Đúng: bánh xe méo xẹo! Tờ tiếp theo.', 'Right: the bent wheel! Next slip.') },
      { line: 'rv_s61_taxi', words: ['师傅'], need: 'taxi', meant: LINE_C.taxi, said: V('Đúng: xe vàng ở ngã tư! Còn một tờ.', 'Right: the yellow taxi at the crossing! One left.') },
      { line: 'rv_s61_pc', words: ['修理'], need: 'pc', meant: LINE_C.pc, said: V('', '') },
    ],
  }), .52),
  rv_s61c_hear2: yard(heard(COURIER, hearFour({
    row: MEND, calls: MEND_CALLS, next: 'rv_s61c_say', name: () => COURIER, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Bác thợ nghe điện thoại liên tục, rồi kể lại. Nghe rồi tới đúng hình!', 'The repairer’s phone never stops, and he tells you every call. Listen, and go to the right picture!'),
    after: V('Lịch của bác kín cả tuần!', 'His whole week is full!'),
  })), .52),
  rv_s61c_say: yard(counted(() => { turnC = 0; }, errands(beside(askC), {
    who: 'wukong', words: ['东西', '掉', '在', '上', '对不起', '是', '我', '弄', '坏', '的', '师傅', '请', '修理', '一下'], whole: true, next: 'rv_s61c_ink2',
    after: V('Bác thợ xắn tay áo. Nhưng phiếu sửa còn thiếu chữ!', 'The repairer rolls up his sleeves. But the job slip has gaps in it!'), rounds: ASKS_C,
  })), .52),
  rv_s61c_ink2: yard(mend({
    who: 'tripitaka', words: ['修', '修理', '师傅'], hide: true, next: 'rv_s61c_jobs',
    get only() { return { 理: PARTS.理, 傅: PARTS.傅 }; },
    holes: [
      { hz: '修车', at: 0, caption: V('sửa xe', 'to mend a bike'), line: '修' },
      { hz: '修理', at: 1, caption: V('sửa chữa', 'to repair'), line: '修理' },
      { hz: '师傅', at: [0, 1], caption: V('bác thợ', 'a master'), line: '师傅' },
    ],
    say: i => [V('Viết biển hiệu mới cho bác, từ trí nhớ! “SỬA xe”: chữ đầu, 修.', 'Write a new sign for him, from memory! “To MEND a bike”: the first character, 修.'), V('“SỬA CHỮA”: chữ cuối, 理.', '“To REPAIR”: the last character, 理.'), V('“BÁC THỢ”: 师, rồi 傅.', '“MASTER”: 师, then 傅.')][i],
    after: V('Biển hiệu đẹp quá! Giờ điền nốt phiếu sửa.', 'What a fine sign! Now let’s fill in the job slip.'),
  }), .52),
  rv_s61c_jobs: yard(finishing(JOBS, {
    who: 'sandy', name: () => V('Điền phiếu sửa', 'Fill in the job slip'), label: V('Chữ nào còn thiếu?', 'Which word is missing?'), words: ['掉', '破', '修', '师傅'], next: 'rv_s61c_pig', ask: V('Chọn chữ còn thiếu!', 'Choose the missing word!'), size: .95, from: .45,
    after: V('Phiếu đủ chữ! Con dấu gắn lại đúng chỗ, cái máy kêu tinh một tiếng.', 'The slip is complete! The stamp is back on its arm, and the machine goes ding.'),
  }), .52),
  rv_s61c_pig: yard(readable(lies({
    words: ['掉', '弄', '修', '师傅'], next: 'rv_s61c_film',
    say: V('Lượt hai: Bát Giới nhận sửa đồ. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: Pigsy takes the orders. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới sửa xong cái tủ lạnh: giờ nó trống trơn.', 'Pigsy has mended a fridge: it is quite empty now.'),
    rounds: [
      { line: lineOf('rv_s61_cup'), honest: true, words: ['弄'], no: V('Cốc vỡ, nước lênh láng: 杯子弄坏了 là đúng!', 'A cup in pieces: 杯子弄坏了 is true!'), scene: () => show('vucup', 1.4, .1, .95) },
      { line: lineOf('rv_s61_bike'), honest: false, words: ['修'], no: V('Đây là xe vàng của bác tài, có xe đạp nào phải 修 đâu!', 'That is a yellow taxi, and no bicycle to 修!'), scene: () => show('vutaxi', 1.4, .1, .95) },
      { line: lineOf('rv_s61_taxi'), honest: false, words: ['师傅'], no: V('Đây là máy tính nứt màn hình, không có 师傅 lái xe nào!', 'That is a cracked computer, and no 师傅 at the wheel!'), scene: () => show('vupc', 1.4, .1, .95) },
      { line: lineOf('rv_s61_drop'), honest: true, words: ['掉'], no: V('Táo với sách rơi vãi phía sau: 东西掉在地上 là đúng!', 'Apples and books all over the place: 东西掉在地上 is true!'), scene: () => show('vudrop', 1.4, .1, .95) },
    ],
  })), .52),
  rv_s61c_film: yard(halves(tell({
    who: 'villager', name: () => AN, line: () => 'rv_s61_where', next: 'rv_s61c_end', watch: ROOM,
    enter: () => { show('vustamped', -2.7, -4.1, 1); courier(-.1, -2.6, { r: -.4 }); an(1.6, -2.4, { r: -.4, mood: 'wave' }); show('vufree', 4.4, -4.4, .55); place(4.9, .7); sfx.good(); },
    text: () => V('Cái máy không in địa chỉ nữa. Nó in ra thác nước chảy dưới một vòm đá!', 'The machine won’t print an address any more. It prints a waterfall beneath a stone arch!'),
  })), .52),
  rv_s61c_end: yard({
    who: 'wukong', read: true, apart: true, next: 'rv_s62a_intro', watch: () => ROOM, card: () => wonCard(PARCEL_C, g),
    buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('rv_s61a_intro') }],
    enter: () => { show('vustamped', -2.8, -3.9, .95); courier(-.4, -2.7, { r: .2, mood: 'cheer' }); an(1.5, -2.5, { r: -.2, mood: 'cheer' }); place(4.9, .6); tomorrow(...PARCEL_C); sfx.win(); later(.6, () => say(lineOf('rv_s61_where'))); },
    say: V('Con dấu sửa xong rồi! Có một người dẫn đường nói biết thác nước này ở đâu. Hôm khác mình đi nhé!', 'The stamp is mended! And a guide claims to know that waterfall. Let’s go there another day!'),
  }, .52),
};

for (const [steps, from] of [[ONE, 'rv_s61a_intro'], [TWO, 'rv_s61b_intro'], [THREE, 'rv_s61c_intro']] as const) onMeadow(steps, from, V('Gói hàng trả lại', 'Return to nobody'));
