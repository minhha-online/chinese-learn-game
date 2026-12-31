// The Letter That Came Back (design/stage-29-plan.md): Stage 29, the first of Land 3 (HSK 3).
// Chapter 29A follows a ticket that came out of the well as a letter. Chapter 29B looks for the right mailbox, and finds a brass case.
// Chapter 29C reads who meets whom: only the person on the label can open the case, and in it is a ticket for a train that left yesterday.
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
import { V, g, paint, q, solved, to, type Step, type Target } from '../play/play';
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
export const LETTER_A = ['张', '纸', '信', '封', '收到', '收', '发'];
export const LETTER_B = ['邮件', '邮箱', '号码', '丢', '不见', '带', '箱子'];
export const LETTER_C = ['行李', '接', '来自', '地点', '地方', '奇怪'];

const AN = V('An An', 'An'), SOMEBODY = V('Giọng ai đó', 'Somebody’s voice'), CLERK = V('Loa nhà ga', 'The station speaker');
const GOLD = [0xffc23a, 0xfff1cf, 0xff8a2a], GREY = [0x8f8aa8, 0xffffff];

/** In the sorting hall, by day. */
const hall = (s: Step): Step => { const { enter } = s; return at('sorting')(Object.assign(s, { enter: () => { hour(.3); enter?.(); } })); };
const it = (x: number, z: number, more: Partial<Guest> = {}): void => put('eater', x, z, { wears: 'new', ...more });
const an = (x: number, z: number, more: Partial<Guest> = {}): void => put('an', x, z, more);
/** Shows one thing alone while a character is taught. */
const alone = (what: Thing, size = 1.1) => (): void => { clearCloth(); show(what, 0, -2, size); shine(); };

// ---- Chapter 29A: Two sides of a ticket --------------------------------------------------------------------------------------------------
const SHEETS: Row = {
  ticket: one(0, 'ltticket', 'Đây là một tấm vé: 一张票.', 'This is a ticket: 一张票.'),
  write: one(1, 'ltwrite', 'Cây bút đang viết một bức thư: 写信.', 'The pen is writing a letter: 写信.'),
  give: one(2, 'ltgive', 'Người này đưa bức thư cho bạn: 这封信给你.', 'This one hands you the letter: 这封信给你.'),
  paper: one(3, 'ltpaper', 'Đây là giấy trắng, chưa có chữ nào: 纸.', 'This is blank paper, not a word on it: 纸.'),
};
const LEAF = {
  ticket: V('Câu này là 请给我一张票: xin một tấm VÉ.', 'It says 请给我一张票: a TICKET, please.'), paper: V('Câu này là 这是什么纸: đây là GIẤY gì?', 'It says 这是什么纸: what PAPER is this?'),
  who: V('Câu này là 谁写的信: ai VIẾT bức thư?', 'It says 谁写的信: who WROTE the letter?'), you: V('Câu này là 这封信给你: bức thư này ĐƯA CHO BẠN.', 'It says 这封信给你: this letter is FOR YOU.'),
};
const SHEET_CALLS: Call[] = [
  { need: 'give', words: ['封', '信'], short: 'l3s29_for_you', full: 'l3s29_for_you_not', meant: LEAF.you },
  { need: 'paper', words: ['纸'], short: 'l3s29_paper', full: 'l3s29_paper_not', meant: LEAF.paper },
  { need: 'ticket', words: ['张'], short: 'l3s29_ticket', full: 'l3s29_ticket_not', meant: LEAF.ticket },
  { need: 'write', words: ['信'], short: 'l3s29_who', full: 'l3s29_who_not', meant: LEAF.who },
];
const POST: Row = {
  send: one(0, 'ltsend', 'Bức thư mọc cánh bay đi: 发.', 'The letter grows wings and flies off: 发.'),
  ticket: one(1, 'ltticket', 'Đây là một tấm vé. Không ai nhắc tới nó.', 'This is a ticket. Nobody spoke of it.'),
  got: one(2, 'ltgot', 'Người này cầm bức thư vừa tới tay: 收到了.', 'This one holds the letter that has arrived: 收到了.'),
  keep: one(3, 'ltkeep', 'Bức thư nằm gọn trong ngăn kéo: 收好.', 'The letter is put away in a drawer: 收好.'),
};
const POST_CALLS: Call[] = [
  { need: 'keep', words: ['收'], short: 'l3s29_keep', full: 'l3s29_keep_not', meant: V('请收好: xin CẤT kỹ.', '请收好: please PUT IT AWAY safely.') },
  { need: 'send', words: ['发'], short: 'l3s29_send', full: 'l3s29_send_not', meant: V('我发给你: mình GỬI cho bạn.', '我发给你: I SEND it to you.') },
  { need: 'got', words: ['收到'], short: 'l3s29_got', full: 'l3s29_got_not', meant: V('我收到了: mình NHẬN ĐƯỢC rồi.', '我收到了: I have RECEIVED it.') },
];

let turnA = 0;
const askLetter = (): void => { it(-3.5, .2, { r: .4, mood: turnA === 0 ? 'sad' : '' }); show((['ltwrite', 'ltenvelope', 'ltgot'] as const)[turnA] ?? 'ltgot', 3.6, -.3, .75); };
/** Right: the letter goes on its way. Wrong: the ticket hops back into the pocket. */
const letterAct = (_: string[], right: boolean): void => {
  clearCloth(); if (right) an(-1.4, .3, { r: .4, mood: 'cheer' }); else put('pigsy', -1.4, .3, { r: .3, mood: 'angry' });
  show(right ? (['ltwrite', 'ltgive', 'ltgot'] as const)[turnA] : (['cat', 'ltpaper', 'ltticket'] as const)[turnA], 1.2, 0, .95); poof(right); if (right) turnA++;
};
const LETTER_ASKS: Errand[] = [
  { slots: [['谁', '猫'], ['写的', '买的'], ['信', '票']], want: ['谁', '写的', '信'], about: ['谁', '写', '信'], line: lineOf('l3s29_who'), does: letterAct,
    say: V('Đúng là nét chữ của Quỷ Nuốt Chữ, mà nó thề không hề viết. Hỏi nó: AI VIẾT BỨC THƯ?', 'It is the Word-Eater’s handwriting, and it swears it never wrote this. Ask: WHO WROTE THE LETTER?'), said: V('Nó lắc đầu nguầy nguậy. Trên phong bì có ghi người nhận: chính là bạn!', 'It shakes its head hard. The envelope says who the letter is for: you!'),
    gag: got => told(got.join(''), `${{ 谁: 'Ai', 猫: 'Mèo' }[got[0]]} ${{ 写的: 'viết', 买的: 'mua' }[got[1]]} ${{ 信: 'thư', 票: 'vé' }[got[2]]}?`, `${{ 谁: 'Who', 猫: 'The cat' }[got[0]]} ${{ 写的: 'wrote', 买的: 'bought' }[got[1]]} the ${{ 信: 'letter', 票: 'ticket' }[got[2]]}?`, [
      V('Con mèo giơ cái chân lấm mực lên. Nhưng nó chỉ biết viết “meo”! AI là 谁.', 'The cat holds up an inky paw. But all it can write is “meow”! WHO is 谁.'), V('Thư đâu có bán ở tiệm! VIẾT là 写.', 'You cannot buy that one in a shop! WROTE is 写.'), V('Tấm vé còn trắng tinh, chưa ai viết gì. BỨC THƯ là 信.', 'The ticket is blank, nobody wrote on it. A LETTER is 信.')], got, ['谁', '写的', '信']) },
  { slots: [['这张', '这封'], ['信', '票'], ['给我', '给你']], want: ['这封', '信', '给你'], about: ['封', '信', '你'], line: lineOf('l3s29_for_you'), does: letterAct,
    say: V('Gấp tờ giấy bỏ vào phong bì, rồi đưa cho An An. Nói: BỨC THƯ NÀY CHO BẠN!', 'Fold the sheet into its envelope and hand it to An. Say: THIS LETTER IS FOR YOU!'), said: V('An An mở ra đọc. Trong thư chỉ có một câu hỏi. Đọc to lên nào!', 'An opens it. There is just one question inside. Read it out!'),
    gag: got => told(got.join(''), `${{ 这张: 'Tờ', 这封: 'Bức' }[got[0]]} ${{ 信: 'thư', 票: 'vé' }[got[1]]} này cho ${{ 给我: 'mình', 给你: 'bạn' }[got[2]]}.`, `This ${{ 这张: 'flat sheet of a', 这封: 'sealed' }[got[0]]} ${{ 信: 'letter', 票: 'ticket' }[got[1]]} is for ${{ 给我: 'me', 给你: 'you' }[got[2]]}.`, [
      V('张 đếm thứ phẳng: giấy, vé. Bức thư trong phong bì thì đếm bằng 封!', '张 counts flat things: paper, tickets. A letter in its envelope is counted with 封!'), V('An An lật phong bì tìm vé, không có! Đưa cho cô bé là 信.', 'An shakes the envelope for a ticket: none! What you hand over is a 信.'), V('Bạn tự đưa thư cho chính mình. An An vẫn chìa tay chờ! CHO BẠN là 给你.', 'You hand yourself the letter. An still holds out her hand! FOR YOU is 给你.')], got, ['这封', '信', '给你']) },
  { slots: [['你', '猫'], ['发', '收到'], ['我的信了吗', '我的票了吗']], want: ['你', '收到', '我的信了吗'], about: ['收到', '信', '吗'], line: lineOf('l3s29_got_letter'), does: letterAct,
    say: V('Trong thư viết: BẠN ĐÃ NHẬN ĐƯỢC THƯ CỦA TÔI CHƯA?', 'The letter says: HAVE YOU RECEIVED MY LETTER?'),
    gag: got => told(got.join(''), `${{ 你: 'Bạn', 猫: 'Mèo' }[got[0]]} đã ${{ 发: 'gửi', 收到: 'nhận được' }[got[1]]} ${{ 我的信了吗: 'thư', 我的票了吗: 'vé' }[got[2]]} của tôi chưa?`, `${{ 你: 'Have you', 猫: 'Has the cat' }[got[0]]} ${{ 发: 'sent', 收到: 'received' }[got[1]]} my ${{ 我的信了吗: 'letter', 我的票了吗: 'ticket' }[got[2]]}?`, [
      V('Con mèo nằm lên phong bì ngủ mất. Thư hỏi BẠN cơ: 你.', 'The cat lies down on the envelope and falls asleep. The letter asks YOU: 你.'), V('Hấp! Tấm vé nhảy tót lại vào túi bạn. 发 là gửi đi, 收到 mới là NHẬN ĐƯỢC!', 'Hop! The ticket jumps back into your pocket. 发 is to send off, 收到 is to RECEIVE!'), V('Tấm vé thì vẫn trong tay bạn. Thư hỏi về BỨC THƯ: 信.', 'The ticket is still in your hand. It asks about the LETTER: 信.')], got, ['你', '收到', '我的信了吗']) },
];

const ONE: Record<string, Step> = {
  l3s29a_intro: hall(halves(tell({
    who: 'villager', name: () => AN, line: () => 'l3s29_who', next: 'l3s29a_teach1', watch: ROOM,
    enter: () => { fresh(); show('wellprop', -3.2, -3.9, .95); show('ltenvelope', -.1, -3.7, .8); an(-1.3, -2.5, { r: .3, mood: 'wave' }); it(1.7, -2.5, { r: -.3, mood: 'sad' }); place(4.9, .7); },
    text: () => V('“Nếu tất cả chúng ta đều trong ảnh, thì ai chụp?” An An đặt tấm vé trắng lên tấm ảnh. Vù! Gió hất nó xuống giếng. Nó trở lên khô ráo, gấp thành một bức thư, bằng nét chữ của Quỷ Nuốt Chữ!', '“If we’re all in the picture, who took it?” An lays the blank ticket on the photo. Whoosh! A gust tips it into the well. It comes back dry, folded into a letter, in the Word-Eater’s handwriting!'),
  }))),
  l3s29a_teach1: hall(teach({
    who: 'sandy', next: 'l3s29a_read',
    list: [
      { ch: '张', word: '张', only: PARTS.张, say: V('弓 cây cung ở bên trái. Viết 长: 张 đếm những thứ phẳng, TỜ, TẤM!', '弓, a bow, is on the left. Write 长: 张 counts flat things, a SHEET!'), does: alone('ltticket') },
      { ch: '纸', word: '纸', only: PARTS.纸, say: V('纟 sợi tơ ở bên trái: giấy xưa làm từ sợi. Viết 氏: GIẤY!', '纟, silk thread, is on the left: paper was made of fibres. Write 氏: PAPER!'), does: alone('ltpaper') },
      { ch: '信', word: '信', only: PARTS.信, say: V('Một người 亻 bên trái. Viết lời nói 言: BỨC THƯ!', 'A person 亻 on the left. Write their words 言: a LETTER!'), does: alone('ltwrite') },
      { ch: '封', word: '封', only: PARTS.封, say: V('Viết bàn tay 寸 dán phong bì: 封 đếm những BỨC thư!', 'Write 寸, the hand that seals it: 封 counts LETTERS!'), does: alone('ltenvelope') },
    ],
    after: V('一张纸 là một tờ giấy, 一封信 là một bức thư. Mặt nào của tấm vé cũng có chữ!', '一张纸 is a sheet of paper, 一封信 a letter. There is writing on both sides of this ticket!'),
  })),
  l3s29a_read: hall(readTo({
    who: 'sandy', name: V('Mảnh thư', 'A slip of the letter'), label: V('Đọc rồi tới đúng chỗ', 'Read and go there'), button: V('Đặt ở đây', 'Put it here'), words: ['张', '纸', '信', '封'], row: SHEETS, next: 'l3s29a_hear1',
    say: V('Bức thư rã ra từng mảnh giấy nhỏ. Đọc mỗi mảnh: nó nói về cảnh nào?', 'The letter comes apart in little slips. Read each one: which scene does it speak of?'),
    after: V('Bốn mảnh khớp lại thành bức thư. Có tiếng thì thầm trong khe thư!', 'The four slips fit together again. And somebody whispers in the mail slots!'),
    notices: [
      { line: 'l3s29_paper', words: ['纸'], need: 'paper', meant: LEAF.paper, said: V('Đúng tờ giấy trắng! Mảnh tiếp theo.', 'The blank paper it is! Next slip.') },
      { line: 'l3s29_who', words: ['信'], need: 'write', meant: LEAF.who, said: V('Đúng cây bút đang viết thư! Mảnh tiếp theo.', 'Right, the pen at work! Next slip.') },
      { line: 'l3s29_ticket', words: ['张'], need: 'ticket', meant: LEAF.ticket, said: V('Đúng tấm vé! Còn một mảnh.', 'The ticket! One slip left.') },
      { line: 'l3s29_for_you', words: ['封', '信'], need: 'give', meant: LEAF.you, said: V('', '') },
    ],
  })),
  l3s29a_hear1: hall(hearFour({
    row: SHEETS, calls: SHEET_CALLS, next: 'l3s29a_ink1', name: () => SOMEBODY, stand: () => {},
    label: V('Nghe rồi tìm đúng cảnh', 'Listen and find the scene'), button: V('Cảnh này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Tiếng nói vọng ra từ những khe thư. Nghe rồi tới đúng cảnh!', 'Voices come out of the mail slots. Listen, and go to the right scene!'),
    after: V('Tờ, giấy, thư, bức: bạn nghe ra cả!', 'Sheet, paper, letter: you heard them all!'),
  })),
  l3s29a_ink1: hall(mend({
    who: 'tripitaka', words: ['张', '纸', '信', '封'], trace: true, hide: true, next: 'l3s29a_teach2',
    get only() { return { 张: PARTS.张, 纸: PARTS.纸, 信: PARTS.信, 封: PARTS.封 }; },
    holes: [
      { hz: '一张票', at: 1, caption: V('một tấm vé', 'a ticket'), line: '张' },
      { hz: '什么纸', at: 2, caption: V('giấy gì', 'what paper'), line: '纸' },
      { hz: '写信', at: 1, caption: V('viết thư', 'write a letter'), line: '信' },
      { hz: '这封信', at: 1, caption: V('bức thư này', 'this letter'), line: '封' },
    ],
    say: i => [V('Nước giếng làm mực phai mất! “Một tấm vé”: phần 长 của 张.', 'The well water washed off some ink! “A ticket”: the 长 of 张.'), V('“Giấy gì”: phần 氏 của 纸.', '“What paper”: the 氏 of 纸.'), V('“Viết thư”: phần 言 của 信.', '“Write a letter”: the 言 of 信.'), V('“Bức thư này”: phần 寸 của 封.', '“This letter”: the 寸 of 封.')][i],
    after: V('Mực lại rõ. Giờ bỏ thư vào đúng tay người nhận!', 'The ink is clear again. Now get the letter into the right hands!'),
  })),
  l3s29a_teach2: hall(teach({
    who: 'tripitaka', next: 'l3s29a_signs',
    list: [
      { ch: '收', word: '收', only: PARTS.收, say: V('Viết 攵, bàn tay làm việc, ở bên phải: 收, THU lại, CẤT đi!', 'Write 攵, a hand at work, on the right: 收, to TAKE IN, to PUT AWAY!'), does: alone('ltkeep') },
      { ch: '到', word: '收到', say: V('收 nhận + 到 tới nơi: 收到, NHẬN ĐƯỢC rồi!', '收 take in + 到 arrive: 收到, it has been RECEIVED!'), does: alone('ltgot') },
      { ch: '发', word: '发', say: V('Ngược lại với 收: 发, GỬI đi!', 'The opposite of 收: 发, to SEND!'), does: alone('ltsend') },
    ],
    after: V('发 thì thư bay đi, 收到 thì thư tới tay, 收好 thì cất cho kỹ.', '发 and the letter flies off, 收到 and it is in your hands, 收好 and it is safely put away.'),
  })),
  l3s29a_signs: hall(impostor({
    who: 'sandy', words: ['收到', '收', '发', '封'], next: 'l3s29a_hear2',
    say: V('Ba quầy bưu điện, một biển treo nhầm. Tấm nào?', 'Three post counters, and one sign hangs in the wrong place. Which?'),
    after: V('Quầy nào biển nấy! Giờ nghe xem ai gửi, ai nhận.', 'Every counter has its sign! Now hear who sends and who receives.'),
    rounds: [
      { said: V('Đúng! Thư cất trong ngăn kéo là 收. Thêm lượt nữa.', 'Right! Put away in a drawer: 收. Once more.'), stands: [
        { hz: '收到了', under: thing('ltgot', .95), no: V('Thư đã ở trong tay: 收到了 đúng rồi.', 'The letter is in their hands: 收到了 is right.'), words: ['收到'] },
        { hz: '发', under: thing('ltkeep', .95), lies: true, truth: '收', words: ['收', '发'] },
        { hz: '发', under: thing('ltsend', .95), no: V('Thư mọc cánh bay đi: 发 đúng rồi.', 'The letter flies off: 发 is right.'), words: ['发'] },
      ] },
      { said: V('Đúng! Thư đang bay đi là 发. Lượt cuối.', 'Right! The letter is flying off: 发. Last one.'), stands: [
        { hz: '收到了', under: thing('ltsend', .95), lies: true, truth: '发', words: ['收到', '发'] },
        { hz: '收好', under: thing('ltkeep', .95), no: V('Thư nằm trong ngăn kéo: 收好 đúng rồi.', 'The letter lies in its drawer: 收好 is right.'), words: ['收'] },
        { hz: '一封信', under: thing('ltenvelope', .95), no: V('Một phong bì dán kín: 一封信 đúng rồi.', 'A sealed envelope: 一封信 is right.'), words: ['封'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '发', under: thing('ltsend', .95), no: V('Thư mọc cánh bay đi: 发 đúng rồi.', 'The letter flies off: 发 is right.'), words: ['发'] },
        { hz: '收好', under: thing('ltkeep', .95), no: V('Thư nằm trong ngăn kéo: 收好 đúng rồi.', 'The letter lies in its drawer: 收好 is right.'), words: ['收'] },
        { hz: '发', under: thing('ltgot', .95), lies: true, truth: '收到', words: ['发', '收到'] },
      ] },
    ],
  })),
  l3s29a_hear2: hall(hearFour({
    row: POST, calls: POST_CALLS, next: 'l3s29a_say', name: () => SOMEBODY, stand: () => {},
    label: V('Nghe rồi tìm đúng cảnh', 'Listen and find the scene'), button: V('Cảnh này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Gửi, nhận hay cất? Nghe rồi tới đó!', 'Sending, receiving or putting away? Listen, and go there!'),
    after: V('Gửi đi hay nhận về, bạn không nhầm chút nào!', 'Going out or coming in, you never mixed them up!'),
  })),
  l3s29a_say: hall(counted(() => { turnA = 0; }, errands(beside(askLetter), {
    who: 'wukong', words: ['谁', '写', '信', '封', '你', '收到', '吗'], whole: true, next: 'l3s29a_ink2',
    after: V('An An đáp: “Nhận được rồi!” Vậy mà vẫn chẳng ai biết người gửi.', 'An answers: “We have!” And still nobody knows who sent it.'), rounds: LETTER_ASKS,
  }))),
  l3s29a_ink2: hall(mend({
    who: 'tripitaka', words: ['收到', '收', '发'], hide: true, next: 'l3s29a_pig',
    get only() { return { 收: PARTS.收, ...gaps({ 到: [6, 7] }) }; },
    holes: [
      { hz: '我收到了', at: [1, 2], caption: V('mình nhận được rồi', 'I have received it'), line: '收到' },
      { hz: '请收好', at: 1, caption: V('xin cất kỹ', 'please keep it safe'), line: '收' },
      { hz: '发给你', at: 0, caption: V('gửi cho bạn', 'send it to you'), line: '发' },
    ],
    say: i => [V('Viết thư trả lời, từ trí nhớ! “Mình nhận được rồi”: 收, rồi 到.', 'Write the answer, from memory! “I have received it”: 收, then 到.'), V('“Xin cất kỹ”: 收.', '“Please keep it safe”: 收.'), V('“Gửi cho bạn”: 发.', '“Send it to you”: 发.')][i],
    after: V('Thư trả lời đã xong. Mà gửi về đâu bây giờ?', 'The answer is written. But where should it go?'),
  })),
  l3s29a_pig: hall(readable(lies({
    words: ['封', '收到', '发', '张', '纸'], next: 'l3s29a_end',
    say: V('Lượt hai: thư đảo chiều người gửi, người nhận, và Bát Giới đứng quầy bưu điện. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: sender and receiver change places, and Pigsy minds the post counter. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới bị đuổi khỏi quầy, miệng còn dính tem.', 'Pigsy is sent away from the counter, with a stamp still stuck to his lip.'),
    rounds: [
      { line: lineOf('l3s29_for_you'), honest: true, words: ['封'], no: V('Người ta đang đưa bức thư cho bạn kìa: 这封信给你 là đúng!', 'Look, the letter is being handed to you: 这封信给你 is true!'), scene: () => show('ltgive', 1.4, .1) },
      { line: lineOf('l3s29_send'), honest: false, words: ['发'], no: V('Thư vẫn nằm trong ngăn kéo: chưa 发 đi đâu cả!', 'The letter still lies in its drawer: nobody has 发 it!'), scene: () => show('ltkeep', 1.4, .1) },
      { line: lineOf('l3s29_is_paper'), honest: false, words: ['张', '纸'], no: V('Đây là cái hộp thư, không phải 一张纸!', 'This is a mailbox, it is no 一张纸!'), scene: () => show('ltbox', 1.4, .1) },
      { line: lineOf('l3s29_got'), honest: true, words: ['收到'], no: V('Bức thư đã ở trong tay: 我收到了 là đúng!', 'The letter is in their hands: 我收到了 is true!'), scene: () => show('ltgot', 1.4, .1) },
    ],
  }))),
  l3s29a_end: hall({
    who: 'wukong', read: true, apart: true, next: 'l3s29b_intro', watch: () => ROOM, card: () => wonCard(LETTER_A, g),
    enter: () => { show('ltenvelope', -3.1, -3.6, .95); an(-1, -2.7, { r: .3, mood: 'cheer' }); it(1.5, -2.6, { r: -.3 }); place(4.9, .6); tomorrow(...LETTER_A); sfx.win(); },
    say: V('Bức thư đã gấp lại gọn gàng. Sau lưng nó in một số hộp thư! Nghỉ ở đây hay đi tìm hộp thư ấy?', 'The letter is folded and safe. And on its back is the number of a mailbox! Rest here, or go and find that box?'),
  }),
};

// ---- Chapter 29B: The wrong inbox ----------------------------------------------------------------------------------------------------------
const INBOX: Row = {
  lost: one(0, 'ltlost', 'Tấm vé rơi khỏi cái túi thủng: 票丢了.', 'The ticket drops out of a torn bag: 票丢了.'),
  mail: one(1, 'ltscreen', 'Màn hình có một thư điện tử mới: 邮件.', 'There is a new email on the screen: 邮件.', .95),
  number: one(2, 'ltplate', 'Tấm biển ghi một con số: 号码.', 'A plate with a number on it: 号码.'),
  box: one(3, 'ltbox', 'Đây là cái hộp thư: 邮箱.', 'This is a mailbox: 邮箱.', .95),
};
const INBOX_CALLS: Call[] = [
  { need: 'box', words: ['邮箱'], short: 'l3s29_box', full: 'l3s29_box_not', meant: V('我的邮箱在哪儿: HỘP THƯ của mình ở đâu?', '我的邮箱在哪儿: where is my MAILBOX?') },
  { need: 'lost', words: ['丢'], short: 'l3s29_lost', full: 'l3s29_lost_not', meant: V('我的票丢了: mình LÀM MẤT vé rồi.', '我的票丢了: I LOST my ticket.') },
  { need: 'number', words: ['号码'], short: 'l3s29_number', full: 'l3s29_number_not', meant: V('你的号码是多少: SỐ của bạn là bao nhiêu?', '你的号码是多少: what is your NUMBER?') },
  { need: 'mail', words: ['邮件'], short: 'l3s29_mail', full: 'l3s29_mail_not', meant: V('我在看邮件: mình đang đọc EMAIL.', '我在看邮件: I am reading an EMAIL.') },
];
const CASES: Row = {
  gone: one(0, 'ltgone', 'Chỗ của tấm vé trống trơn: 不见了.', 'The place of the ticket is empty: 不见了.'),
  carry: one(1, 'ltcarry', 'Người này xách túi đi theo: 带.', 'This one takes a bag along: 带.'),
  plate: one(2, 'ltplate', 'Tấm biển ghi một con số. Không ai nhắc tới nó.', 'A plate with a number. Nobody spoke of it.'),
  case: one(3, 'ltcase', 'Đây là chiếc vali bằng đồng: 箱子.', 'This is the brass case: 箱子.'),
};
const CASE_CALLS: Call[] = [
  { need: 'carry', words: ['带'], short: 'l3s29_carry', full: 'l3s29_carry_not', meant: V('请带上它: xin MANG THEO nó.', '请带上它: please TAKE it ALONG.') },
  { need: 'case', words: ['箱子'], short: 'l3s29_case', full: 'l3s29_case_not', meant: V('箱子在这儿: VALI ở đây.', '箱子在这儿: the CASE is here.') },
  { need: 'gone', words: ['不见'], short: 'l3s29_gone', full: 'l3s29_gone_not', meant: V('票不见了: tấm vé BIẾN MẤT rồi.', '票不见了: the ticket is GONE.') },
];

/** The four doors, and which number hangs on each. Between two deliveries somebody swaps two of the plates. */
const DOORS = ['one', 'two', 'three', 'four'] as const, DOOR_X = [-4.2, -1.4, 1.4, 4.2];
const NO: Record<string, { what: Thing; no: string }> = { a: { what: 'ltboxa', no: '325' }, b: { what: 'ltboxb', no: '352' }, c: { what: 'ltboxc', no: '235' }, d: { what: 'ltboxd', no: '532' } };
/** Whose plate hangs at each door, in every round. */
const PLATES = [['c', 'a', 'd', 'b'], ['c', 'b', 'd', 'a'], ['c', 'b', 'd', 'a']];
const DROPS = [{ box: 'a', short: 'l3s29_no_a', full: 'l3s29_no_a_not', zh: '三二五' }, { box: 'b', short: 'l3s29_no_b', full: 'l3s29_no_b_not', zh: '三五二' }, { box: 'd', short: 'l3s29_no_d', full: 'l3s29_no_d_not', zh: '五三二' }];
let drop = 0;
const boxes = (): void => { clearCloth(); PLATES[drop].forEach((k, i) => show(NO[k].what, DOOR_X[i], .1, .95)); };
const delivery = (): Step => {
  const s = byEar(craft, {
    who: 'villager', kind: 'T10', words: ['号码'], from: [2.8, 4.8], folk: [], next: 'l3s29b_teach2', watch: FOUR, enter: () => { drop = 0; boxes(); }, calm: () => { drop++; boxes(); },
    spots: Object.fromEntries(DOORS.map((d, i) => [d, { x: DOOR_X[i], z: 1, y: 3.4, button: V('Mở hộp này', 'Open this box') }])),
    say: V('Loa đọc số hộp thư. Nghe từng chữ số rồi mở đúng hộp!', 'The speaker reads out a mailbox number. Listen to every digit, and open the right box!'),
    after: () => V('Trong hộp cuối có một email in ra giấy: “Vali của bạn ở kho.” Vali nào nhỉ?', 'In the last box lies a printed email: “Your case is in the store.” What case?'),
    rounds: () => DROPS.map((d, r): Heard => ({
      line: hears(d.short, d.full), need: DOORS[PLATES[r].indexOf(d.box)], words: ['号码'], win: () => sfx.good(),
      next: r === 0 ? V('Đúng hộp! Ơ kìa, ai vừa tráo hai tấm biển số. Nghe tiếp, đừng nhớ chỗ cũ!', 'The right box! But look, somebody has swapped two of the number plates. Listen again, and forget where they were!') : V('Đúng hộp! Nghe tiếp.', 'The right box! Listen again.'),
      wrong: id => { const no = NO[PLATES[r][DOORS.indexOf(id as typeof DOORS[number])]].no; return V(`Hộp ${no} bung ra tờ quảng cáo bữa trưa của Bát Giới! Loa đọc là ${d.zh}.`, `Box ${no} springs open: Pigsy’s lunch advert! The speaker said ${d.zh}.`); },
    })),
  });
  const { go } = s;
  // A wrong box: the advert unfolds across the wall, and folds itself up again.
  s.go = () => go!().map(t => t.no ? { ...t, act: () => { t.act?.(); show('ltadvert', 0, -3.4, 1.1); later(2.6, () => { if (spread.has('ltboxc')) spread.delete('ltadvert'); }); } } : t);
  return readable(Object.assign(s, { label: V('Nghe số rồi mở hộp', 'Listen and open the box'), name: () => CLERK }));
};

let turnB = 0;
const askDesk = (): void => { put('porter', -3.5, .2, { r: .4, mood: turnB === 0 ? 'wave' : '' }); show((['ltlost', 'ltplate', 'ltcase'] as const)[turnB] ?? 'ltcase', 3.6, -.3, .75); };
const deskAct = (_: string[], right: boolean): void => {
  clearCloth(); if (right) put('porter', -1.5, .3, { r: .4, mood: 'cheer' }); else put('pigsy', -1.4, .3, { r: .3, mood: 'angry' });
  show(right ? (['ltgone', 'ltplate', 'ltcarry'] as const)[turnB] : (['cat', 'ltscreen', 'ltcase'] as const)[turnB], 1.2, 0, .95); poof(right); if (right) turnB++;
};
const DESK_ASKS: Errand[] = [
  { slots: [['我的', '你的'], ['猫', '票'], ['丢了', '来了']], want: ['我的', '票', '丢了'], about: ['我', '票', '丢'], line: lineOf('l3s29_lost'), does: deskAct,
    say: V('Ở quầy đồ thất lạc. Báo cho người trực: VÉ CỦA MÌNH MẤT RỒI!', 'At the lost property desk. Tell the clerk: I LOST MY TICKET!'), said: V('Người trực mở sổ. “Có một vali đang chờ.” Hỏi xem số nào nào!', 'The clerk opens the book. “There is a case waiting.” Now ask for the number!'),
    gag: got => told(got.join(''), `${{ 猫: 'Mèo', 票: 'Vé' }[got[1]]} của ${{ 我的: 'mình', 你的: 'bạn' }[got[0]]} ${{ 丢了: 'mất rồi', 来了: 'tới rồi' }[got[2]]}.`, `${{ 我的: 'My', 你的: 'Your' }[got[0]]} ${{ 猫: 'cat', 票: 'ticket' }[got[1]]} ${{ 丢了: 'is lost', 来了: 'is here' }[got[2]]}.`, [
      V('Người trực hoảng hốt lục túi mình. Đồ CỦA MÌNH là 我的!', 'The clerk checks their own pockets in alarm. MY is 我的!'), V('Cả ga đi tìm mèo, mà nó đang ngủ trên quầy. VÉ là 票.', 'The whole station looks for a cat, and it is asleep on the desk. The TICKET is 票.'), V('“Tới rồi thì tốt!” Người trực gấp sổ lại. MẤT là 丢.', '“How nice for you!” The clerk shuts the book. LOST is 丢.')], got, ['我的', '票', '丢了']) },
  { slots: [['你的', '我的'], ['箱子', '号码'], ['是谁', '是多少']], want: ['你的', '号码', '是多少'], about: ['你', '号码', '多少'], line: lineOf('l3s29_number'), does: deskAct,
    say: V('Có người khác cũng tới nhận vali. Hỏi họ: SỐ CỦA BẠN LÀ BAO NHIÊU?', 'Somebody else has come for a case too. Ask them: WHAT IS YOUR NUMBER?'), said: V('Số của họ khác hẳn. Vậy vali này là của mình! Nhờ người trực mang theo.', 'Their number is a different one. So this case is ours! Ask the clerk to bring it.'),
    gag: got => told(got.join(''), `${{ 箱子: 'Vali', 号码: 'Số' }[got[1]]} của ${{ 你的: 'bạn', 我的: 'mình' }[got[0]]} là ${{ 是谁: 'ai', 是多少: 'bao nhiêu' }[got[2]]}?`, `${{ 是谁: 'Who', 是多少: 'What number' }[got[2]]} is ${{ 你的: 'your', 我的: 'my' }[got[0]]} ${{ 箱子: 'case', 号码: 'number' }[got[1]]}?`, [
      V('Họ nhìn bạn: “Số của bạn thì bạn phải biết chứ!” CỦA BẠN là 你的.', 'They look at you: “You should know your own!” YOUR is 你的.'), V('Chiếc vali không biết tự xưng tên. Hỏi về SỐ: 号码.', 'The case cannot introduce itself. Ask for the NUMBER: 号码.'), V('“Tôi là số 7, rất vui được gặp!” Hỏi con số thì dùng 多少.', '“I am Seven, pleased to meet you!” To ask for a number, use 多少.')], got, ['你的', '号码', '是多少']) },
  { slots: [['请', '别'], ['吃', '带上'], ['它', '我']], want: ['请', '带上', '它'], about: ['请', '带', '它'], line: lineOf('l3s29_carry'), does: deskAct,
    say: V('Chiếc vali đồng ở ngay kia. Nói: XIN MANG NÓ THEO!', 'There is the brass case. Say: PLEASE TAKE IT ALONG!'),
    gag: got => told(got.join(''), `${{ 请: 'Xin hãy', 别: 'Đừng' }[got[0]]} ${{ 吃: 'ăn', 带上: 'mang theo' }[got[1]]} ${{ 它: 'nó', 我: 'mình' }[got[2]]}.`, `${{ 请: 'Please', 别: 'Don’t' }[got[0]]} ${{ 吃: 'eat', 带上: 'take along' }[got[1]]} ${{ 它: 'it', 我: 'me' }[got[2]]}.`, [
      V('Người trực rụt tay lại ngay. Nhờ vả thì bắt đầu bằng 请!', 'The clerk pulls back at once. To ask nicely, start with 请!'), V('Bát Giới cắn thử một miếng. Đồng cứng lắm! MANG THEO là 带上.', 'Pigsy takes a bite. Brass is hard! To TAKE ALONG is 带上.'), V('Người trực định xách bạn lên vai! Chiếc vali là NÓ: 它.', 'The clerk is about to lift you up! The case is IT: 它.')], got, ['请', '带上', '它']) },
];

const TWO: Record<string, Step> = {
  l3s29b_intro: hall(halves(tell({
    who: 'villager', name: () => CLERK, line: () => 'l3s29_number', next: 'l3s29b_teach1', watch: ROOM,
    enter: () => { fresh(); show('ltbox', -3.1, -3.8, .95); an(-1.1, -2.6, { r: .2, mood: 'wave' }); it(1.6, -2.5, { r: -.3 }); place(4.9, .7); },
    text: () => V('Bức tường đầy hộp thư, mà hộp nào cũng giống nhau. Loa nhà ga hỏi số. An An giơ mặt sau bức thư lên: con số nhòe mất một nửa!', 'A whole wall of mailboxes, and they all look the same. The station speaker asks for a number. An holds up the back of the letter: half of the number is smudged!'),
  }))),
  l3s29b_teach1: hall(teach({
    who: 'sandy', next: 'l3s29b_read',
    list: [
      { ch: '邮', word: '邮件', only: PARTS.邮, say: V('阝 ở bên phải là nơi chốn. Viết 由: 邮, bưu điện. 邮件 là THƯ, EMAIL!', '阝 on the right is a town. Write 由: 邮, the post. 邮件 is MAIL, an EMAIL!'), does: alone('ltscreen') },
      { ch: '箱', word: '邮箱', only: PARTS.箱, say: V('Viết 竹, tre, ở trên: 箱, cái hòm. Với 邮 thành HỘP THƯ!', 'Write bamboo 竹 on top: 箱, a box. With 邮 it is a MAILBOX!'), does: alone('ltbox') },
      { ch: '码', word: '号码', only: PARTS.码, say: V('Viết hòn đá 石 để đếm: 号码, CON SỐ!', 'Write 石, a stone to count with: 号码, a NUMBER!'), does: alone('ltplate') },
      { ch: '丢', word: '丢', say: V('Một nét gạt nó đi 去 mất: 丢, LÀM MẤT!', 'One stroke, and off it goes 去: 丢, to LOSE!'), does: alone('ltlost') },
    ],
    after: V('邮件 là thư, 邮箱 là hộp thư, 号码 là số, 丢 là làm mất.', '邮件 is mail, 邮箱 a mailbox, 号码 a number, 丢 to lose.'),
  })),
  l3s29b_read: hall(readTo({
    who: 'sandy', name: V('Giấy nhắn trên quầy', 'Notes on the counter'), label: V('Đọc rồi tới đúng chỗ', 'Read and go there'), button: V('Ghim ở đây', 'Pin it here'), words: ['邮件', '邮箱', '号码', '丢'], row: INBOX, next: 'l3s29b_hear1',
    say: V('Quầy bưu điện đầy giấy nhắn. Đọc từng tờ rồi ghim vào đúng chỗ!', 'The counter is full of notes. Read each one, and pin it where it belongs!'),
    after: V('Giấy nhắn đã về đúng chỗ. Hành khách bắt đầu gọi!', 'Every note is in its place. And the passengers start calling!'),
    notices: [
      { line: 'l3s29_mail', words: ['邮件'], need: 'mail', meant: V('Tờ này viết 我在看邮件: đang đọc EMAIL.', 'It says 我在看邮件: reading an EMAIL.'), said: V('Đúng màn hình có email! Tờ tiếp theo.', 'The screen with the email! Next note.') },
      { line: 'l3s29_box', words: ['邮箱'], need: 'box', meant: V('Tờ này viết 我的邮箱在哪儿: hỏi HỘP THƯ ở đâu.', 'It says 我的邮箱在哪儿: where the MAILBOX is.'), said: V('Đúng hộp thư! Tờ tiếp theo.', 'The mailbox! Next note.') },
      { line: 'l3s29_lost', words: ['丢'], need: 'lost', meant: V('Tờ này viết 我的票丢了: vé bị MẤT.', 'It says 我的票丢了: a ticket is LOST.'), said: V('Đúng tấm vé rơi! Còn một tờ.', 'The ticket that fell! One left.') },
      { line: 'l3s29_number', words: ['号码'], need: 'number', meant: V('Tờ này viết 你的号码是多少: hỏi CON SỐ.', 'It says 你的号码是多少: it asks for a NUMBER.'), said: V('', '') },
    ],
  })),
  l3s29b_hear1: hall(hearFour({
    row: INBOX, calls: INBOX_CALLS, next: 'l3s29b_ink1', name: () => SOMEBODY, stand: () => {},
    label: V('Nghe rồi tìm đúng chỗ', 'Listen and find it'), button: V('Chỗ này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Hành khách nào cũng đang tìm một thứ. Nghe rồi tới đó!', 'Every passenger is looking for something. Listen, and go there!'),
    after: V('Ai tìm gì, bạn nghe ra hết!', 'You heard what each of them is after!'),
  })),
  l3s29b_ink1: hall(mend({
    who: 'tripitaka', words: ['邮件', '邮箱', '号码', '丢'], trace: true, hide: true, next: 'l3s29b_boxes',
    get only() { return { 邮: PARTS.邮, 箱: PARTS.箱, 码: PARTS.码, ...gaps({ 件: [2, 3, 4, 5], 丢: [1, 2, 3, 4, 5] }) }; },
    holes: [
      { hz: '看邮件', at: 2, caption: V('đọc email', 'reading an email'), line: '邮件' },
      { hz: '我的邮箱', at: [2, 3], caption: V('hộp thư của mình', 'my mailbox'), line: '邮箱' },
      { hz: '你的号码', at: 3, caption: V('số của bạn', 'your number'), line: '号码' },
      { hz: '票丢了', at: 1, caption: V('mất vé rồi', 'the ticket is lost'), line: '丢' },
    ],
    say: i => [V('Con dấu bưu điện đè nhòe hết chữ! “Đọc email”: 件.', 'The postmarks have blotted the words! “Reading an email”: 件.'), V('“Hộp thư của mình”: 邮, rồi 箱.', '“My mailbox”: 邮, then 箱.'), V('“Số của bạn”: 码.', '“Your number”: 码.'), V('“Mất vé rồi”: 丢.', '“The ticket is lost”: 丢.')][i],
    after: V('Số trên bức thư đã rõ lại! Nghe loa đọc nào.', 'The number on the letter is clear again! Now listen to the speaker.'),
  })),
  l3s29b_boxes: hall(delivery()),
  l3s29b_teach2: hall(teach({
    who: 'tripitaka', next: 'l3s29b_signs',
    list: [
      { ch: '见', word: '不见', say: V('不 không + 见 thấy: 不见, BIẾN MẤT!', '不 not + 见 see: 不见, GONE!'), does: alone('ltgone') },
      { ch: '带', word: '带', only: PARTS.带, say: V('Viết tấm khăn 巾 thắt ngang lưng để đeo đồ: 带, MANG THEO!', 'Write 巾, the cloth of a belt that things hang from: 带, to TAKE ALONG!'), does: alone('ltcarry') },
      { ch: '子', word: '箱子', say: V('箱 cái hòm, thêm cái đuôi 子: 箱子, VALI, cái THÙNG!', '箱, a box, with the little tail 子: 箱子, a CASE!'), does: alone('ltcase') },
    ],
    after: V('不见 là biến mất, 带 là mang theo, 箱子 là vali.', '不见 is gone, 带 to take along, 箱子 a case.'),
  })),
  l3s29b_signs: hall(impostor({
    who: 'sandy', words: ['不见', '带', '箱子'], next: 'l3s29b_hear2',
    say: V('Kho đồ thất lạc cũng treo biển. Tấm nào sai?', 'The lost property store has signs too. Which one is wrong?'),
    after: V('Biển đúng hết! Giờ nghe người trực kho.', 'All the signs are right! Now listen to the store clerk.'),
    rounds: [
      { said: V('Đúng! Chỗ trống trơn là 不见. Thêm lượt nữa.', 'Right! An empty place: 不见. Once more.'), stands: [
        { hz: '在这儿', under: thing('ltgone', .95), lies: true, truth: '不见', words: ['不见'] },
        { hz: '带', under: thing('ltcarry', .95), no: V('Xách túi đi theo: 带 đúng rồi.', 'Taking a bag along: 带 is right.'), words: ['带'] },
        { hz: '箱子', under: thing('ltcase', .95), no: V('Chiếc vali đồng: 箱子 đúng rồi.', 'The brass case: 箱子 is right.'), words: ['箱子'] },
      ] },
      { said: V('Đúng! Đây là 箱子. Lượt cuối.', 'Right! This is a 箱子. Last one.'), stands: [
        { hz: '带', under: thing('ltcarry', .95), no: V('Xách túi đi theo: 带 đúng rồi.', 'Taking a bag along: 带 is right.'), words: ['带'] },
        { hz: '不见了', under: thing('ltgone', .95), no: V('Chỗ của tấm vé trống trơn: 不见了 đúng rồi.', 'The place of the ticket is empty: 不见了 is right.'), words: ['不见'] },
        { hz: '椅子', under: thing('ltcase', .95), lies: true, truth: '箱子', words: ['箱子'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '箱子', under: thing('ltcase', .95), no: V('Chiếc vali đồng: 箱子 đúng rồi.', 'The brass case: 箱子 is right.'), words: ['箱子'] },
        { hz: '睡觉', under: thing('ltcarry', .95), lies: true, truth: '带', words: ['带'] },
        { hz: '不见了', under: thing('ltgone', .95), no: V('Chỗ của tấm vé trống trơn: 不见了 đúng rồi.', 'The place of the ticket is empty: 不见了 is right.'), words: ['不见'] },
      ] },
    ],
  })),
  l3s29b_hear2: hall(hearFour({
    row: CASES, calls: CASE_CALLS, next: 'l3s29b_say', name: () => CLERK, stand: () => {},
    label: V('Nghe rồi tìm đúng cảnh', 'Listen and find the scene'), button: V('Cảnh này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Người trực kho nói qua loa. Nghe rồi tới đúng cảnh!', 'The store clerk is on the speaker. Listen, and go to the right scene!'),
    after: V('Vali ở đây! Tới quầy nhận thôi.', 'The case is here! Off to the desk to collect it.'),
  })),
  l3s29b_say: hall(counted(() => { turnB = 0; }, errands(beside(askDesk), {
    who: 'wukong', words: ['我', '票', '丢', '你', '号码', '多少', '请', '带', '它'], whole: true, next: 'l3s29b_ink2',
    after: V('Chiếc vali đồng về tay! Nặng ghê, mà khóa thì không nhúc nhích.', 'The brass case is ours! It is heavy, and the lock will not budge.'), rounds: DESK_ASKS,
  }))),
  l3s29b_ink2: hall(mend({
    who: 'tripitaka', words: ['不见', '带', '箱子'], hide: true, next: 'l3s29b_pig',
    get only() { return { 箱: PARTS.箱, 带: PARTS.带, ...gaps({ 不: [1, 2, 3] }) }; },
    holes: [
      { hz: '不见了', at: [0, 1], caption: V('biến mất rồi', 'it is gone'), line: '不见' },
      { hz: '带上它', at: 0, caption: V('mang nó theo', 'take it along'), line: '带' },
      { hz: '箱子在这儿', at: [0, 1], caption: V('vali ở đây', 'the case is here'), line: '箱子' },
    ],
    say: i => [V('Ký sổ nhận đồ, viết từ trí nhớ! “Biến mất rồi”: 不, rồi 见.', 'Sign the lost property book, from memory! “It is gone”: 不, then 见.'), V('“Mang nó theo”: 带.', '“Take it along”: 带.'), V('“Vali ở đây”: 箱, rồi 子.', '“The case is here”: 箱, then 子.')][i],
    after: V('Ký xong rồi! Còn mỗi Bát Giới vẫn tìm tờ quảng cáo của mình.', 'All signed! Only Pigsy is still looking for his advert.'),
  })),
  l3s29b_pig: hall(readable(lies({
    words: ['丢', '箱子', '邮箱', '不见'], next: 'l3s29b_end',
    say: V('Lượt hai: các biển số đã đổi chỗ, và Bát Giới trực quầy đồ thất lạc. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: the number plates have moved, and Pigsy runs the lost property desk. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới tìm lại được bữa trưa. Nó ở trong hộp thư!', 'Pigsy finds his lunch again. It was in the mailbox!'),
    rounds: [
      { line: lineOf('l3s29_is_box'), honest: false, words: ['邮箱'], no: V('Đây là chiếc vali: không phải 邮箱!', 'This is a suitcase: it is no 邮箱!'), scene: () => show('ltcase', 1.4, .1) },
      { line: lineOf('l3s29_lost'), honest: true, words: ['丢'], no: V('Tấm vé rơi khỏi túi rồi kìa: 我的票丢了 là đúng!', 'Look, the ticket is falling out of the bag: 我的票丢了 is true!'), scene: () => show('ltlost', 1.4, .1) },
      { line: lineOf('l3s29_gone'), honest: true, words: ['不见'], no: V('Chỗ của tấm vé trống trơn: 票不见了 là đúng!', 'The place of the ticket is empty: 票不见了 is true!'), scene: () => show('ltgone', 1.4, .1) },
      { line: lineOf('l3s29_case'), honest: false, words: ['箱子'], no: V('Chỉ có một tấm biển số, làm gì có 箱子!', 'There is only a number plate, and no 箱子!'), scene: () => show('ltplate', 1.4, .1) },
    ],
  }))),
  l3s29b_end: hall({
    who: 'wukong', read: true, apart: true, next: 'l3s29c_intro', watch: () => ROOM, card: () => wonCard(LETTER_B, g),
    enter: () => { show('ltcase', -3.1, -3.6, .95); an(-1, -2.7, { r: -.2, mood: 'cheer' }); it(1.5, -2.6, { r: -.3, mood: 'cheer' }); place(4.9, .6); tomorrow(...LETTER_B); sfx.win(); },
    say: V('Đã tìm thấy vali đồng! Trên vali có nhãn ghi người gửi và người nhận. Nghỉ ở đây hay mang nó ra sân ga?', 'The brass case is found! It has a label: who it is from, and who it is for. Rest here, or take it to the platform?'),
  }),
};

// ---- Chapter 29C: Who meets whom ---------------------------------------------------------------------------------------------------------
const MEET: Row = {
  china: one(0, 'ltchina', 'Khách này đến từ xứ có Trường Thành: 来自中国.', 'This traveller comes from the land of the Great Wall: 来自中国.', .95),
  greet: one(1, 'ltgreet', 'Người này giơ biển đứng đón khách: 接.', 'This one holds up a sign to meet somebody: 接.', .95),
  mail: one(2, 'ltbox', 'Đây là hộp thư. Không ai nhắc tới nó.', 'This is a mailbox. Nobody spoke of it.', .95),
  luggage: one(3, 'ltluggage', 'Xe đẩy chất đầy vali: 行李.', 'A trolley full of suitcases: 行李.', .95),
};
const MEET_CALLS: Call[] = [
  { need: 'greet', words: ['接'], short: 'l3s29_meet', full: 'l3s29_meet_not', meant: V('我来接你: mình đến ĐÓN bạn.', '我来接你: I have come to MEET you.') },
  { need: 'luggage', words: ['行李'], short: 'l3s29_luggage', full: 'l3s29_luggage_not', meant: V('这是我的行李: đây là HÀNH LÝ của mình.', '这是我的行李: this is my LUGGAGE.') },
  { need: 'china', words: ['来自'], short: 'l3s29_from_china', full: 'l3s29_from_china_not', meant: V('我来自中国: mình ĐẾN TỪ Trung Quốc.', '我来自中国: I COME FROM China.') },
];
const PLACES: Row = {
  odd: one(0, 'ltodd', 'Ngôi nhà lộn ngược, có cá bay quanh: 这个家真奇怪.', 'A house upside down, with a fish flying round it: 这个家真奇怪.', .95),
  station: one(1, 'ltstation', 'Đây là nhà ga: 车站.', 'This is the station: 车站.', .95),
  garden: one(2, 'ltgarden', 'Chỗ này toàn là hoa: 有很多花.', 'This place is full of flowers: 有很多花.', .95),
  walker: one(3, 'ltwalker', 'Chiếc vali mọc chân đi lại: 箱子会走路.', 'A case that walks about on legs: 箱子会走路.'),
};
const SPOT = {
  station: V('Câu này là 见面地点是车站: ĐIỂM hẹn là nhà ga.', 'It says 见面地点是车站: the meeting PLACE is the station.'), garden: V('Câu này là 这个地方有很多花: CHỖ này có nhiều hoa.', 'It says 这个地方有很多花: this PLACE has many flowers.'),
  odd: V('Câu này là 这个家真奇怪: NGÔI NHÀ này lạ thật.', 'It says 这个家真奇怪: this HOUSE is really strange.'), walks: V('Câu này là 箱子会走路，真奇怪: VALI biết đi, lạ thật!', 'It says 箱子会走路，真奇怪: a CASE that walks, how strange!'),
};
const PLACE_CALLS: Call[] = [
  { need: 'garden', words: ['地方'], short: 'l3s29_flowers', full: 'l3s29_flowers_not', meant: SPOT.garden },
  { need: 'walker', words: ['奇怪'], short: 'l3s29_walks', full: 'l3s29_walks_not', meant: SPOT.walks },
  { need: 'station', words: ['地点'], short: 'l3s29_spot', full: 'l3s29_spot_not', meant: SPOT.station },
];

let turnC = 0;
const askPlatform = (): void => { an(-3.5, .2, { r: .4, mood: turnC === 2 ? 'wave' : '' }); show((['ltstation', 'ltodd', 'ltluggage'] as const)[turnC] ?? 'ltluggage', 3.6, -.4, .75); };
const platformAct = (_: string[], right: boolean): void => {
  clearCloth(); if (right) an(-1.5, .3, { r: .4, mood: 'cheer' }); else put('pigsy', -1.4, .3, { r: .3, mood: 'angry' });
  show(right ? (['ltstation', 'ltgarden', 'ltgreet'] as const)[turnC] : (['ltticket', 'ltluggage', 'cat'] as const)[turnC], 1.2, 0, .95); poof(right); if (right) turnC++;
};
const PLATFORM_ASKS: Errand[] = [
  { slots: [['睡觉', '见面'], ['地点', '行李'], ['在哪儿', '是谁']], want: ['见面', '地点', '在哪儿'], about: ['见面', '地点', '哪儿'], line: lineOf('l3s29_where_meet'), does: platformAct,
    say: V('Có người hẹn gặp mà không ghi chỗ. Hỏi: ĐIỂM HẸN GẶP Ở ĐÂU?', 'Somebody wants to meet us, and does not say where. Ask: WHERE IS THE MEETING PLACE?'), said: V('Loa đáp: “Ở nhà ga.” Nhưng ga này có tới hai cửa! Hỏi thêm đi.', 'The speaker answers: “At the station.” But there are two gates! Ask again.'),
    gag: got => told(got.join(''), `${{ 地点: 'Điểm', 行李: 'Hành lý' }[got[1]]} ${{ 睡觉: 'ngủ', 见面: 'hẹn gặp' }[got[0]]} ${{ 在哪儿: 'ở đâu', 是谁: 'là ai' }[got[2]]}?`, `${{ 在哪儿: 'Where', 是谁: 'Who' }[got[2]]} is the ${{ 睡觉: 'sleeping', 见面: 'meeting' }[got[0]]} ${{ 地点: 'place', 行李: 'luggage' }[got[1]]}?`, [
      V('Bát Giới chỉ ngay vào băng ghế dài: êm lắm! GẶP MẶT là 见面.', 'Pigsy points at the longest bench: very soft! To MEET is 见面.'), V('Vali không hẹn hò với ai cả. ĐỊA ĐIỂM là 地点.', 'Suitcases do not make dates. A PLACE is 地点.'), V('Nhà ga ngượng ngùng im lặng. Hỏi Ở ĐÂU: 在哪儿.', 'The station keeps an embarrassed silence. Ask WHERE: 在哪儿.')], got, ['见面', '地点', '在哪儿']) },
  { slots: [['这是', '你是'], ['谁的', '什么'], ['行李', '地方']], want: ['这是', '什么', '地方'], about: ['这', '什么', '地方'], line: lineOf('l3s29_what_place'), does: platformAct,
    say: V('Qua cửa bên trái, hoa mọc cả trên đường ray! Hỏi: ĐÂY LÀ CHỖ NÀO?', 'Through the left gate, flowers grow on the rails! Ask: WHAT PLACE IS THIS?'), said: V('Chỉ là vườn hoa của ông trưởng ga. An An đang đợi ở cửa bên kia!', 'Only the stationmaster’s garden. An is waiting at the other gate!'),
    gag: got => told(got.join(''), `${{ 这是: 'Đây', 你是: 'Bạn' }[got[0]]} là ${{ 行李: 'hành lý', 地方: 'chỗ' }[got[2]]} ${{ 谁的: 'của ai', 什么: 'nào' }[got[1]]}?`, `${{ 谁的: 'Whose', 什么: 'What' }[got[1]]} ${{ 行李: 'luggage', 地方: 'place' }[got[2]]} ${{ 这是: 'is this', 你是: 'are you' }[got[0]]}?`, [
      V('An An phì cười: “Mình là người mà!” ĐÂY LÀ là 这是.', 'An bursts out laughing: “I am a person!” THIS IS is 这是.'), V('Ai cũng giơ tay nhận. Hỏi NÀO, GÌ thì dùng 什么.', 'Everybody claims it. To ask WHAT, use 什么.'), V('Bát Giới đọc hết nhãn của từng chiếc vali. CHỖ là 地方.', 'Pigsy reads out the label of every suitcase. A PLACE is 地方.')], got, ['这是', '什么', '地方']) },
  { slots: [['猫', '我'], ['来接', '来卖'], ['你', '票']], want: ['我', '来接', '你'], about: ['我', '接', '你'], line: lineOf('l3s29_meet'), does: platformAct,
    say: V('An An đứng giữa đám đông. Gọi to: MÌNH ĐẾN ĐÓN BẠN!', 'An stands in the crowd. Call out: I HAVE COME TO MEET YOU!'),
    gag: got => told(got.join(''), `${{ 猫: 'Mèo', 我: 'Mình' }[got[0]]} đến ${{ 来接: 'đón', 来卖: 'bán' }[got[1]]} ${{ 你: 'bạn', 票: 'vé' }[got[2]]}.`, `${{ 猫: 'The cat has', 我: 'I have' }[got[0]]} come to ${{ 来接: 'meet', 来卖: 'sell' }[got[1]]} ${{ 你: 'you', 票: 'the ticket' }[got[2]]}.`, [
      V('Con mèo ngoe nguẩy đi trước, rồi quên mất đường. MÌNH là 我.', 'The cat struts ahead, and forgets the way. I is 我.'), V('Cả sân ga ngoái lại. Không bán ai hết! ĐÓN là 接.', 'The whole platform turns round. Nothing for sale here! To MEET is 接.'), V('Tấm vé tự biết đường mà. Đón BẠN là 接你!', 'The ticket knows its own way. To meet YOU is 接你!')], got, ['我', '来接', '你']) },
];

/** The label of the case: who sends it, who gets it. Wrong way round, the case goes in a loop. Only the person the note names can open it. */
const tagStep = (): Step => {
  let back = false, busy = false;
  const lay = (): void => { clearCloth(); an(-3.4, .1, { r: .3, mood: 'wave' }); it(3.4, .1, { r: -.3 }); show(back ? 'lttagback' : 'lttag', 0, 0, 1.05); };
  const tellIt = (m: Both): void => { sfx.thud(); q.msg = m; paint(); };
  return {
    who: 'villager', name: () => CLERK, label: V('Đóng dấu lại rồi trao vali', 'Fix the label, hand over the case'), next: 'l3s29c_pig', apart: true, watch: () => FOUR, at: () => ({ x: 0, z: 1 }), line: lineOf('l3s29_to_an'),
    say: V('Tờ giấy trên vali: 这封信给安安. Xem nhãn: từ ai, tới ai? Tráo hai con dấu nếu ngược, rồi trao vali cho người NHẬN.', 'The note on the case: 这封信给安安. Look at the label: from whom, to whom? Swap the two stamps if they are wrong, then give the case to the RECEIVER.'),
    after: V('Tách! Khóa bật ra trong tay An An. Người gửi trên nhãn lại là… Quỷ Nuốt Chữ?', 'Click! The latch opens in An’s hands. And the sender on the label is… the Word-Eater?'),
    enter: () => { back = false; busy = false; place(0, 5.2); q.look = 0; lay(); },
    go: () => busy ? [] : [
      { x: 0, z: 1.1, reach: 1.2, y: 3.1, id: 'swap', poor: back, button: V('Tráo hai con dấu', 'Swap the stamps'), act: () => { back = !back; sfx.tap(); lay(); burst(0, 1.6, .4, 16, GOLD); q.msg = back ? V('Giờ nhãn ghi: từ Quỷ Nuốt Chữ, tới An An.', 'Now the label says: from the Word-Eater, to An.') : V('Giờ nhãn ghi: từ An An, tới Quỷ Nuốt Chữ.', 'Now the label says: from An, to the Word-Eater.'); paint(); } },
      { x: -3.4, z: 1.2, reach: 1.3, y: 3, id: 'an', button: V('Trao cho An An', 'Give it to An'), poor: !back, act: () => {
        if (back) { burst(-3.4, 1.6, .4, 44, GOLD, 6); solved(lineOf('l3s29_to_an')); return; }
        tellIt(V('Khóa không nhúc nhích. Trên nhãn, An An là người GỬI. Tráo hai con dấu đã!', 'The latch does not move. On the label, An is the SENDER. Swap the stamps first!'));
      } },
      { x: 3.4, z: 1.2, reach: 1.3, y: 3, id: 'eater', button: V('Trao cho Quỷ Nuốt Chữ', 'Give it to the Word-Eater'), poor: true, act: () => {
        if (back) { tellIt(V('Khóa không nhúc nhích. Trên nhãn, nó là người GỬI. Người nhận là An An: 给安安!', 'The latch does not move. On the label it is the SENDER. The receiver is An: 给安安!')); return; }
        busy = true; tellIt(V('Vèo! Vali chạy một vòng quanh ga rồi quay lại đúng chỗ cũ. Tờ giấy ghi 给安安: con dấu đang ngược!', 'Whoosh! The case runs all round the station and comes back to where it was. The note says 给安安: the stamps are the wrong way round!'));
        spread.delete('lttag'); show('ltwalker', 0, 0); later(1.6, () => { busy = false; lay(); paint(); });
      } },
    ] as Target[],
  };
};

const THREE: Record<string, Step> = {
  l3s29c_intro: hall(halves(tell({
    who: 'villager', name: () => CLERK, line: () => 'l3s29_from_china', next: 'l3s29c_teach1', watch: ROOM,
    enter: () => { fresh(); show('ltcase', -3.1, -3.7, .9); an(-1, -2.6, { r: .2 }); it(1.6, -2.5, { r: -.3, mood: 'sad' }); place(4.9, .7); },
    text: () => V('Loa đọc lời nhắn của chủ vali. Nhưng nhãn lại ghi một nơi khác hẳn! Ai gửi, ai nhận, ai đón ai? Khóa chỉ mở cho đúng người nhận.', 'The speaker reads a message from the owner of the case. But the label names quite another place! Who sent it, who gets it, who meets whom? The latch opens only for the right receiver.'),
  }))),
  l3s29c_teach1: hall(teach({
    who: 'sandy', next: 'l3s29c_signs1',
    list: [
      { ch: '行', word: '行李', say: V('行 là đi đường: ngã tư có đường rẽ hai bên.', '行 is to travel: a crossroads, with a way on either side.'), does: alone('ltstation') },
      { ch: '李', word: '行李', only: PARTS.李, say: V('木 cái cây ở trên. Viết 子 ở dưới: 行李, HÀNH LÝ!', '木, a tree, is on top. Write 子 below: 行李, LUGGAGE!'), does: alone('ltluggage') },
      { ch: '接', word: '接', only: PARTS.接, say: V('Viết bàn tay 扌 chìa ra: 接, ĐÓN lấy!', 'Write the hand 扌 held out: 接, to MEET, to catch!'), does: alone('ltgreet') },
      { ch: '自', word: '来自', say: V('来 đến + 自 từ: 来自, ĐẾN TỪ!', '来 come + 自 from: 来自, to COME FROM!'), does: alone('ltchina') },
    ],
    after: V('行李 là hành lý, 接 là đón, 来自 là đến từ.', '行李 is luggage, 接 to meet somebody, 来自 to come from.'),
  })),
  l3s29c_signs1: hall(impostor({
    who: 'sandy', words: ['行李', '接', '来自'], next: 'l3s29c_hear1',
    say: V('Trên sân ga có ba tấm biển, một tấm sai. Tấm nào?', 'Three signs on the platform, and one is wrong. Which?'),
    after: V('Biển sân ga đúng hết! Giờ nghe hành khách.', 'The platform signs are right! Now listen to the passengers.'),
    rounds: [
      { said: V('Đúng! Giơ biển chờ khách là 接. Thêm lượt nữa.', 'Right! Waiting with a sign for somebody: 接. Once more.'), stands: [
        { hz: '来自中国', under: thing('ltchina', .95), no: V('Trường Thành sau lưng: 来自中国 đúng rồi.', 'The Great Wall behind them: 来自中国 is right.'), words: ['来自'] },
        { hz: '行李', under: thing('ltluggage', .95), no: V('Một xe đầy vali: 行李 đúng rồi.', 'A trolley full of cases: 行李 is right.'), words: ['行李'] },
        { hz: '行李', under: thing('ltgreet', .95), lies: true, truth: '接', words: ['行李', '接'] },
      ] },
      { said: V('Đúng! Khách này đến từ Trung Quốc: 来自. Lượt cuối.', 'Right! This one comes from China: 来自. Last one.'), stands: [
        { hz: '接', under: thing('ltgreet', .95), no: V('Giơ biển chờ khách: 接 đúng rồi.', 'Waiting with a sign for somebody: 接 is right.'), words: ['接'] },
        { hz: '来自外国', under: thing('ltchina', .95), lies: true, truth: '来自中国', said: lineOf('l3s29_from_china'), words: ['来自'] },
        { hz: '行李', under: thing('ltluggage', .95), no: V('Một xe đầy vali: 行李 đúng rồi.', 'A trolley full of cases: 行李 is right.'), words: ['行李'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '邮件', under: thing('ltluggage', .95), lies: true, truth: '行李', words: ['行李'] },
        { hz: '接', under: thing('ltgreet', .95), no: V('Giơ biển chờ khách: 接 đúng rồi.', 'Waiting with a sign for somebody: 接 is right.'), words: ['接'] },
        { hz: '来自中国', under: thing('ltchina', .95), no: V('Trường Thành sau lưng: 来自中国 đúng rồi.', 'The Great Wall behind them: 来自中国 is right.'), words: ['来自'] },
      ] },
    ],
  })),
  l3s29c_hear1: hall(hearFour({
    row: MEET, calls: MEET_CALLS, next: 'l3s29c_ink1', name: () => SOMEBODY, stand: () => {},
    label: V('Nghe rồi tìm đúng người', 'Listen and find who it is'), button: V('Chỗ này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Tàu vào ga, ai cũng gọi nhau. Nghe rồi tới đó!', 'A train pulls in, and everybody calls out. Listen, and go there!'),
    after: V('Ai đón, ai đến, hành lý của ai: rõ cả rồi!', 'Who meets, who arrives, whose luggage: all clear!'),
  })),
  l3s29c_ink1: hall(mend({
    who: 'tripitaka', words: ['行李', '接', '来自'], trace: true, hide: true, next: 'l3s29c_teach2',
    get only() { return { 李: PARTS.李, 接: PARTS.接, ...gaps({ 行: [3, 4, 5], 来: [3, 4, 5, 6], 自: [3, 4, 5] }) }; },
    holes: [
      { hz: '我的行李', at: [2, 3], caption: V('hành lý của mình', 'my luggage'), line: '行李' },
      { hz: '来接你', at: 1, caption: V('đến đón bạn', 'come to meet you'), line: '接' },
      { hz: '来自中国', at: [0, 1], caption: V('đến từ Trung Quốc', 'from China'), line: '来自' },
    ],
    say: i => [V('Hơi nước của tàu xóa mờ nhãn! “Hành lý của mình”: 行, rồi 李.', 'Steam from the train has blurred the labels! “My luggage”: 行, then 李.'), V('“Đến đón bạn”: 接.', '“Come to meet you”: 接.'), V('“Đến từ Trung Quốc”: 来, rồi 自.', '“From China”: 来, then 自.')][i],
    after: V('Nhãn đã rõ. Nhưng hẹn gặp ở đâu?', 'The labels are clear. But where are we to meet?'),
  })),
  l3s29c_teach2: hall(teach({
    who: 'tripitaka', next: 'l3s29c_read',
    list: [
      { ch: '点', word: '地点', say: V('地 đất + 点 điểm: 地点, ĐỊA ĐIỂM, chỗ đã định!', '地 ground + 点 point: 地点, a PLACE that was fixed!'), does: alone('ltstation') },
      { ch: '方', word: '地方', say: V('地 đất + 方 phương: 地方, CHỖ, NƠI bất kỳ!', '地 ground + 方 direction: 地方, any PLACE at all!'), does: alone('ltgarden') },
      { ch: '奇', word: '奇怪', only: PARTS.奇, say: V('大 to ở trên. Viết 可 ở dưới: 奇, lạ!', '大, big, is on top. Write 可 below: 奇, odd!'), does: alone('ltodd') },
      { ch: '怪', word: '奇怪', only: PARTS.怪, say: V('忄 trái tim giật mình ở bên trái. Viết 圣: 奇怪, KỲ LẠ!', '忄, a startled heart, is on the left. Write 圣: 奇怪, STRANGE!'), does: alone('ltwalker') },
    ],
    after: V('地点 là điểm hẹn, 地方 là nơi chốn, 奇怪 là kỳ lạ.', '地点 is a set place, 地方 any place, 奇怪 strange.'),
  })),
  l3s29c_read: hall(readTo({
    who: 'sandy', name: V('Lời nhắn trên vé tàu', 'A message on the platform'), label: V('Đọc rồi đem hành lý tới', 'Read and take the luggage there'), button: V('Đem tới đây', 'Bring it here'), words: ['地点', '地方', '奇怪'], row: PLACES, next: 'l3s29c_hear2',
    say: V('Đọc lời nhắn, rồi đem hành lý tới đúng nơi nó nói!', 'Read the message, and take the luggage to the place it speaks of!'),
    after: V('Điểm hẹn là nhà ga. Còn chiếc vali biết đi kia thì… kệ nó!', 'The meeting place is the station. As for that walking case… let it walk!'),
    notices: [
      { line: 'l3s29_flowers', words: ['地方'], need: 'garden', meant: SPOT.garden, said: V('Đúng vườn hoa! Lời nhắn tiếp theo.', 'The garden! Next message.') },
      { line: 'l3s29_spot', words: ['地点'], need: 'station', meant: SPOT.station, said: V('Đúng nhà ga! Lời nhắn tiếp theo.', 'The station! Next message.') },
      { line: 'l3s29_odd_home', words: ['奇怪'], need: 'odd', meant: SPOT.odd, said: V('Nhà lộn ngược thì lạ thật! Còn một lời nhắn.', 'An upside-down house is strange indeed! One left.') },
      { line: 'l3s29_walks', words: ['奇怪'], need: 'walker', meant: SPOT.walks, said: V('', '') },
    ],
  })),
  l3s29c_hear2: hall(hearFour({
    row: PLACES, calls: PLACE_CALLS, next: 'l3s29c_say', name: () => CLERK, stand: () => {},
    label: V('Nghe rồi tìm đúng nơi', 'Listen and find the place'), button: V('Nơi này', 'This place'), next1: V('Đúng nơi đó! Nghe tiếp.', 'That is the place! Listen again.'),
    say: V('Loa nhà ga nói về những nơi khác nhau. Nghe rồi tới đó!', 'The station speaker talks of different places. Listen, and go there!'),
    after: V('Chỗ nào hẹn, chỗ nào có hoa, chuyện gì lạ: bạn nghe ra cả!', 'Where to meet, where the flowers are, what is strange: you heard it all!'),
  })),
  l3s29c_say: hall(counted(() => { turnC = 0; }, errands(beside(askPlatform), {
    who: 'wukong', words: ['见面', '地点', '哪儿', '这', '什么', '地方', '我', '接', '你'], whole: true, next: 'l3s29c_ink2',
    after: V('An An chạy tới! Giờ xem lại cái nhãn trên vali.', 'An comes running! Now for another look at that label.'), rounds: PLATFORM_ASKS,
  }))),
  l3s29c_ink2: hall(mend({
    who: 'tripitaka', words: ['地点', '地方', '奇怪'], hide: true, next: 'l3s29c_tag',
    get only() { return { 奇: PARTS.奇, 怪: PARTS.怪, ...gaps({ 地: [3, 4, 5], 点: [5, 6, 7, 8] }) }; },
    holes: [
      { hz: '见面地点', at: [2, 3], caption: V('điểm hẹn gặp', 'the meeting place'), line: '地点' },
      { hz: '什么地方', at: [2, 3], caption: V('chỗ nào', 'what place'), line: '地方' },
      { hz: '真奇怪', at: [1, 2], caption: V('lạ thật', 'really strange'), line: '奇怪' },
    ],
    say: i => [V('Viết lại bảng sân ga, từ trí nhớ! “Điểm hẹn gặp”: 地, rồi 点.', 'Write the platform board, from memory! “The meeting place”: 地, then 点.'), V('“Chỗ nào”: 地, rồi 方.', '“What place”: 地, then 方.'), V('“Lạ thật”: 奇, rồi 怪.', '“Really strange”: 奇, then 怪.')][i],
    after: V('Bảng đã xong. Giờ tới cái nhãn: từ ai, tới ai?', 'The board is done. Now the label: from whom, to whom?'),
  })),
  l3s29c_tag: hall(tagStep()),
  l3s29c_pig: hall(readable(lies({
    words: ['行李', '地方', '接', '奇怪'], next: 'l3s29c_film',
    say: V('Lượt hai: nơi đi và nơi đến đổi chỗ, và Bát Giới làm trưởng ga. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: where from and where to change places, and Pigsy plays stationmaster. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới trả lại mũ trưởng ga. Vali bắt đầu kêu lách cách!', 'Pigsy hands back the stationmaster’s cap. And the case starts to click!'),
    rounds: [
      { line: lineOf('l3s29_luggage'), honest: false, words: ['行李'], no: V('Chỉ có hoa thôi, làm gì có 行李!', 'There are only flowers here, and no 行李!'), scene: () => show('ltgarden', 1.4, .1) },
      { line: lineOf('l3s29_flowers'), honest: false, words: ['地方'], no: V('Nhà ga này không có bông hoa nào: câu này sai!', 'There is not one flower at this station: it does not fit!'), scene: () => show('ltstation', 1.4, .1) },
      { line: lineOf('l3s29_meet'), honest: true, words: ['接'], no: V('Người này giơ biển đứng đón: 我来接你 là đúng!', 'This one stands there with a sign: 我来接你 is true!'), scene: () => show('ltgreet', 1.4, .1) },
      { line: lineOf('l3s29_walks'), honest: true, words: ['奇怪'], no: V('Vali mọc chân đi kìa: 真奇怪 là đúng!', 'The case is walking on its own legs: 真奇怪 is true!'), scene: () => show('ltwalker', 1.4, .1) },
    ],
  }))),
  l3s29c_film: hall(halves(tell({
    who: 'villager', name: () => AN, line: () => 'l3s29_odd', next: 'l3s29c_end', watch: ROOM,
    enter: () => { hour(.8); show('ltopen', 0, -3.6, 1.15); an(-2.4, -2.4, { r: .5, mood: 'wave' }); it(2.4, -2.4, { r: -.5, mood: 'sad' }); place(4.9, .7); sfx.good(); },
    text: () => V('Vali mở ra. Từ lớp lót thò ra một tấm vé, cho chuyến tàu đã chạy hôm qua! An An giơ nó lên ánh đèn: nhà ga in trên vé cứ lớn dần, lớn dần…', 'The case opens. Out of the lining sticks a ticket, for a train that left yesterday! An holds it up to the light: the station printed on it grows, and grows…'),
  }))),
  l3s29c_end: hall({
    who: 'wukong', read: true, apart: true, next: 'l3s30a_intro', watch: () => ROOM, card: () => wonCard(LETTER_C, g),
    buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('l3s29a_intro') }],
    enter: () => { show('ltstation', -3.1, -4.2, 1.35); show('ltopen', .2, -3.7, .85); an(-1.1, -2.4, { r: -.2, mood: 'cheer' }); it(2, -2.4, { r: -.4 }); place(4.9, .7); tomorrow(...LETTER_C); sfx.win(); later(.6, () => say(lineOf('l3s29_got_letter'))); },
    say: V('Con dấu sân ga đã đóng. Nhà ga trên tấm vé giờ to vừa đủ để bước vào, và một chuyến tàu của hôm qua đang chờ. Mai mình đi tiếp nhé!', 'The platform stamp is won. The station on the ticket is now big enough to walk into, and yesterday’s train is waiting. To be continued!'),
  }),
};

for (const [steps, from] of [[ONE, 'l3s29a_intro'], [TWO, 'l3s29b_intro'], [THREE, 'l3s29c_intro']] as const) onMeadow(steps, from, V('Bức thư quay về', 'The letter that came back'));
