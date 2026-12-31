// The Minute That Went Missing (design/stage-25-plan.md): Stage 25, in Land 2 (HSK 2).
// Chapter 25A finds out who hurts and who is tired, and seats them both. Chapter 25B washes the flour off, delivers a sealed bag and finds An's watch.
// Chapter 25C reads three moments of a bus, and shows that the watch is well: it is the folding road that takes the minutes back.
import { events, say, sfx } from '../audio';
import { lineOf } from '../content/content';
import { shuffle } from '../game/math';
import type { Both } from '../game/types';
import { PARTS, wonCard } from '../play/cards';
import { fresh, poof } from '../play/feedback';
import { readable } from '../play/listen';
import { hour, onMeadow, place } from '../play/meadow/life';
import { tomorrow } from '../play/meadow/support';
import { later } from '../play/meadow/timers';
import { mend } from '../play/mend';
import { order as errands, type Errand } from '../play/order';
import { V, g, paint, q, rng, to, type Step } from '../play/play';
import { put, shine, show, thing } from '../play/props';
import { type Call, type Row } from '../play/rows';
import { halves } from '../play/text';
import { ROOM } from '../play/views';
import { watch } from '../world/minute';
import { clearCloth, scenery, type Guest } from '../world/picnic';
import { gaps, impostor, lies, teach } from './feast';
import { at, beside } from './lost';
import { tell } from './picnic';
import { hearFour } from './stop';

/** The new words of the three chapters (20 HSK 2 entries). */
export const MINUTE_A = ['手', '头', '眼睛', '身体', '疼', '舒服', '累'];
export const MINUTE_B = ['药', '药店', '洗', '洗手间', '手表', '一会儿', '时'];
export const MINUTE_C = ['正', '已经', '快要', '坏', '可能', '啊'];

const AN = V('An An', 'An'), CHEMIST = V('Cô dược sĩ', 'The pharmacist'), SOMEBODY = V('Giọng ai đó', 'Somebody’s voice');
/** Seconds the paper takes to fold one stop up, and to lie still again before the next one. */
const FOLD = 2.2, REST = 2.2;

const holding = (s: Step): Step => {
  const { buttons } = s;
  return Object.assign(s, { buttons: () => [...buttons?.() ?? [], { text: watch.held ? V('Cho đồng hồ chạy', 'Let the clocks run') : V('Dừng đồng hồ', 'Stop the clocks'), key: 'B', press: () => { watch.held = !watch.held; paint(); } }] });
};
/** In the pharmacy. paw: the Word-Eater keeps the clocks still, and the bus with them. */
const inside = (s: Step, paw = false): Step => {
  const { enter } = s;
  return at('chemist')(Object.assign(s, { enter: () => { hour(.3); scenery.paw = paw; Object.assign(watch, { aboard: false, folding: false }); enter?.(); } }));
};
/** On the pavement at the paper road. */
const outside = (s: Step): Step => {
  const { enter } = s;
  return at('stop')(Object.assign(s, { enter: () => { hour(.28); scenery.unfold = 3; Object.assign(watch, { aboard: false, folding: false }); enter?.(); } }));
};
const it = (x: number, z: number, more: Partial<Guest> = {}): void => put('eater', x, z, { wears: 'new', ...more });
const an = (x: number, z: number, more: Partial<Guest> = {}): void => put('an', x, z, more);
const chemist = (x: number, z: number, more: Partial<Guest> = {}): void => put('chemist', x, z, more);
const elder = (x: number, z: number, more: Partial<Guest> = {}): void => put('villager', x, z, more);
/** Somebody in an armchair. */
const seated = (who: 'an' | 'villager', x: number, z: number, more: Partial<Guest> = {}): void => { show(who === 'an' ? 'mnseat' : 'mnseat1', x, z - .1, who === 'an' ? .85 : 1.15); put(who, x, z + (who === 'an' ? .08 : .12), { y: who === 'an' ? .5 : .62, sit: true, ...more }); };
/** Pigsy, who took a chair for an ear warmer: three cushions under one ear. */
const cushioned = (x: number): void => { put('pigsy', x, .2, { r: .2, mood: 'sad' }); show('mncushions', x + 1, .3, 1.25); };

/** What a wrong order says, word for word, and what comes of it: the first wrong word decides. */
const told = (zh: string, vi: string, en: string, off: [Both, Both, Both], got: string[], want: string[]): Both => { const why = off[got.findIndex((x, i) => x !== want[i])]; return V(`${zh}: “${vi}” ${why.vi}`, `${zh}: “${en}” ${why.en}`); };
/** Starts a step's own count of rounds again whenever the step begins. */
const counted = (reset: () => void, s: Step): Step => { const { enter } = s; return Object.assign(s, { enter: () => { reset(); enter?.(); } }); };

// ---- Chapter 25A: A chair for An --------------------------------------------------------------------------------------------------
const PUPPETS: Row = {
  hand: { x: -4.2, put: x => show('mnhand', x, .1), is: V('Con rối này giơ bàn tay to: 手.', 'This puppet holds up a big hand: 手.') },
  ear: { x: -1.4, put: x => show('mnear', x, .1), is: V('Con rối này khoe đôi tai to, không ai nhắc tới tai.', 'This puppet shows its big ears, and nobody spoke of ears.') },
  eyes: { x: 1.4, put: x => show('mneyes', x, .1), is: V('Con rối này mở to đôi mắt: 眼睛.', 'This puppet opens its eyes wide: 眼睛.') },
  head: { x: 4.2, put: x => show('mnhead', x, .1), is: V('Con rối này có cái đầu to: 头.', 'This puppet has a big head: 头.') },
};
const PUPPET_CALLS: Call[] = [
  { need: 'head', words: ['头'], short: 'mn_head_hot', full: 'mn_head_hot_not', meant: V('Câu vừa nghe là 我的头有点儿热: cái ĐẦU hơi nóng.', 'You heard 我的头有点儿热: my HEAD is a little hot.') },
  { need: 'hand', words: ['手'], short: 'mn_show_hand', full: 'mn_show_hand_not', meant: V('Câu vừa nghe là 看看你的手: cho xem bàn TAY.', 'You heard 看看你的手: let me see your HAND.') },
  { need: 'eyes', words: ['眼睛'], short: 'mn_big_eyes', full: 'mn_big_eyes_not', meant: V('Câu vừa nghe là 她的眼睛很大: đôi MẮT rất to.', 'You heard 她的眼睛很大: her EYES are very big.') },
];
const REPORTS: Row = {
  well: { x: -4.2, put: x => { put('pigsy', x, .2, { mood: 'cheer' }); }, is: V('Bát Giới nhảy tưng tưng, khỏe như voi: 身体很好.', 'Pigsy is bouncing about, in the best of health: 身体很好.') },
  hurt: { x: -1.4, put: x => { an(x, .5, { mood: 'sad' }); show('mnhurt', x, -.9, .72); }, is: V('An An ôm cổ tay, bàn tay đầy sao đỏ: 手疼.', 'An holds her wrist, and the hand is full of red stars: 手疼.') },
  tired: { x: 1.4, put: x => elder(x, .2, { mood: 'nap' }), is: V('Ông lão đứng mà ngủ gật: 累.', 'The old man nods off on his feet: 累.') },
  cosy: { x: 4.2, put: x => show('mncosy', x, .1), is: V('Con mèo cuộn tròn trong ghế êm: 舒服.', 'The cat is curled up in a soft chair: 舒服.') },
};
const REPORT_CALLS: Call[] = [
  { need: 'tired', words: ['累'], short: 'mn_bit_tired', full: 'mn_bit_tired_not', meant: V('Người nói 我有点儿累 thì hơi MỆT.', 'Whoever says 我有点儿累 is a little TIRED.') },
  { need: 'cosy', words: ['舒服'], short: 'mn_comfy', full: 'mn_comfy_not', meant: V('坐这儿很舒服: ngồi đây rất THOẢI MÁI. Ai đang ngồi?', '坐这儿很舒服: it is COMFORTABLE to sit here. Who is sitting?') },
  { need: 'well', words: ['身体'], short: 'mn_body_good', full: 'mn_body_good_not', meant: V('我身体很好: tôi KHỎE lắm.', '我身体很好: I am in good HEALTH.') },
  { need: 'hurt', words: ['手', '疼'], short: 'mn_hand_hurts', full: 'mn_hand_hurts_not', meant: V('我的手疼: tay mình ĐAU.', '我的手疼: my hand HURTS.') },
];

let turnA = 0;
const askWell = (): void => { if (turnA === 0) { an(-3.4, .2, { r: .4, mood: 'sad' }); chemist(3.4, .1, { r: -.4 }); } else { elder(-3.4, .2, { r: .4, mood: turnA === 1 ? 'nap' : '' }); chemist(3.4, .1, { r: -.4 }); } };
const chairAct = (_: string[], right: boolean): void => {
  clearCloth();
  if (!right) { cushioned(-.9); poof(false); return; }
  if (turnA === 0) seated('an', 0, .1, { mood: 'cheer' }); else if (turnA === 1) seated('villager', 0, .1); else { seated('villager', -.9, .1, { mood: 'wave' }); seated('an', 1.3, .1, { mood: 'cheer' }); }
  poof(true); turnA++;
};
const CHAIRS: Errand[] = [
  { slots: [['你的', '他的'], ['手', '头'], ['疼吗', '累吗']], want: ['你的', '手', '疼吗'], about: ['你', '手', '疼'], line: lineOf('mn_hand_q'), does: chairAct,
    say: V('An An ôm cổ tay. Hỏi cô ấy: TAY BẠN CÓ ĐAU KHÔNG?', 'An is holding her wrist. Ask her: DOES YOUR HAND HURT?'), said: V('Cô ấy gật đầu, và ngồi vào chiếc ghế đầu tiên.', 'She nods, and gets the first chair.'),
    gag: got => told(got.join(''), `${{ 手: 'Tay', 头: 'Đầu' }[got[1]]} ${{ 你的: 'bạn', 他的: 'anh ấy' }[got[0]]} có ${{ 疼吗: 'đau', 累吗: 'mệt' }[got[2]]} không?`, `${{ 疼吗: 'Does', 累吗: 'Is' }[got[2]]} ${{ 你的: 'your', 他的: 'his' }[got[0]]} ${{ 手: 'hand', 头: 'head' }[got[1]]} ${{ 疼吗: 'hurt', 累吗: 'tired' }[got[2]]}?`, [
      V('Bát Giới tưởng hỏi hắn, liền kê ba chiếc gối dưới một bên tai.', 'Pigsy thinks you mean him, and puts three cushions under one ear.'), V('An An đâu có ôm đầu. Bát Giới thì có, cùng ba chiếc gối.', 'An is not holding her head. Pigsy is, with three cushions.'), V('Mệt thì ngáp, còn ĐAU là 疼. Bát Giới lấy gối đi ngủ luôn.', 'Tired people yawn. HURT is 疼. Pigsy takes the cushions to bed.')], got, ['你的', '手', '疼吗']) },
  { slots: [['我', '他'], ['有点儿', '不'], ['疼', '累']], want: ['他', '有点儿', '累'], about: ['他', '有点儿', '累'], line: lineOf('mn_he_tired'), does: chairAct,
    say: V('Ông lão không đau, chỉ ngủ gật. Báo cô dược sĩ: ÔNG ẤY HƠI MỆT!', 'The old man has no pain, he is just nodding off. Tell the pharmacist: HE IS A LITTLE TIRED!'), said: V('Chiếc ghế thứ hai tới ngay! Hỏi thăm ông một câu nào.', 'Here comes the second chair! Now ask him how he is.'),
    gag: got => told(got.join(''), `${{ 我: 'Tôi', 他: 'Ông ấy' }[got[0]]} ${{ 有点儿: 'hơi', 不: 'không' }[got[1]]} ${{ 疼: 'đau', 累: 'mệt' }[got[2]]}.`, `${{ 我: 'I am', 他: 'He is' }[got[0]]} ${{ 有点儿: 'a little', 不: 'not' }[got[1]]} ${{ 疼: 'in pain', 累: 'tired' }[got[2]]}.`, [
      V('Thế là gối tới chỗ Bát Giới, còn ông lão vẫn đứng.', 'So the cushions go to Pigsy, and the old man still stands.'), V('Thế thì ai cần ghế nữa? Bát Giới ôm hết gối.', 'Then who needs a chair? Pigsy keeps all the cushions.'), V('Ông có kêu đau đâu, ông ngáp đấy chứ: MỆT là 累.', 'He never said it hurts, he yawned: TIRED is 累.')], got, ['他', '有点儿', '累']) },
  { slots: [['您', '我'], ['手', '身体'], ['好吗', '很好']], want: ['您', '身体', '好吗'], about: ['您', '身体', '好'], line: lineOf('mn_body_q'), does: chairAct,
    say: V('Hỏi thăm ông thật lễ phép: ÔNG CÓ KHỎE KHÔNG?', 'Ask him politely: ARE YOU IN GOOD HEALTH?'),
    gag: got => told(got.join(''), `${{ 您: 'Ông', 我: 'Tôi' }[got[0]]}: ${{ 手: 'tay', 身体: 'sức khỏe' }[got[1]]} ${{ 好吗: 'có tốt không?', 很好: 'rất tốt.' }[got[2]]}`, `${{ 您: 'Your', 我: 'My' }[got[0]]} ${{ 手: 'hand', 身体: 'health' }[got[1]]}: ${{ 好吗: 'is it good?', 很好: 'very good.' }[got[2]]}`, [
      V('Đang hỏi thăm ông cơ mà! Lễ phép thì gọi 您.', 'We are asking after HIM! The polite word is 您.'), V('Chỉ hỏi mỗi bàn tay sao? Cả người khỏe là 身体.', 'Only after a hand? The whole of him is 身体.'), V('Đó là câu trả lời. Muốn HỎI thì cuối câu có 吗.', 'That is an answer. To ASK, end with 吗.')], got, ['您', '身体', '好吗']) },
];

const ONE: Record<string, Step> = {
  ma_intro: inside(halves(tell({
    who: 'villager', name: () => CHEMIST, line: () => 'dr_how_feel', next: 'ma_teach1', watch: ROOM,
    enter: () => { fresh(); chemist(-1.9, -3.1, { r: .4, mood: 'wave' }); an(.1, -2.7, { r: -.3, mood: 'sad' }); show('mnseat', -.8, -4.3, .95); show('mnbowl', 3.2, -3.5, .8); it(1.8, -2.5, { r: -.5 }); place(4.8, .5); },
    text: () => V('An An vừa nhấc tô mì, chiếc đồng hồ tuột khỏi tay, lăn vào tiệm này. Cô ấy xoa cổ tay. Xe cứ nhích đi, kéo theo cả tiệm lẫn ghế! Quỷ Nuốt Chữ đặt tay lên đồng hồ: mọi thứ đứng yên.', 'An lifted the bowl, and her watch slipped off and rolled in here. She rubs her wrist. The bus keeps edging on, and takes shop and chair along! The Word-Eater puts a paw over the clock: everything stands still.'),
  }))),
  ma_teach1: inside(teach({
    who: 'sandy', next: 'ma_signs1',
    list: [
      { ch: '手', word: '手', say: V('Một bàn tay xòe ra: 手!', 'A hand with its fingers spread: 手!'), does: () => { clearCloth(); show('mnhand', 0, -2, 1.1); shine(); } },
      { ch: '头', word: '头', say: V('Người 大 thêm hai chấm trên cao: cái ĐẦU!', 'A person 大 with two dots up high: the HEAD!'), does: () => { clearCloth(); show('mnhead', 0, -2, 1.1); shine(); } },
      { ch: '眼', word: '眼睛', only: PARTS.眼, say: V('Bên trái đã có 目, con mắt. Viết nốt 艮!', 'On the left is 目, an eye. Write the rest: 艮!'), does: () => { clearCloth(); show('mneyes', 0, -2, 1.1); shine(); } },
      { ch: '睛', word: '眼睛', only: PARTS.睛, say: V('Lại 目, lần này với 青: 眼睛, đôi MẮT!', '目 again, now with 青: 眼睛, the EYES!'), does: () => { clearCloth(); show('mneyes', 0, -2, 1.1); shine(); } },
    ],
    after: V('手 là tay, 头 là đầu, 眼睛 là mắt. Bát Giới lôi cả gánh rối ra diễn!', '手 is a hand, 头 the head, 眼睛 the eyes. Pigsy gets out his puppets!'),
  }), true),
  ma_signs1: inside(impostor({
    who: 'sandy', words: ['手', '头', '眼睛'], next: 'ma_hear1',
    say: V('Mỗi con rối khoe một chỗ TO nhất của mình. Tấm biển nào sai?', 'Each puppet shows off the BIGGEST part of itself. Which sign is wrong?'),
    after: V('Rối nào biển nấy! Giờ cất biển đi, chỉ nghe thôi.', 'Every puppet has its sign! Now the signs go, and you listen.'),
    rounds: [
      { said: V('Đúng! Bàn tay to: 手. Thêm lượt nữa.', 'Right! A big hand: 手. Once more.'), stands: [
        { hz: '头', under: thing('mnhand'), lies: true, truth: '手', words: ['头', '手'] },
        { hz: '头', under: thing('mnhead'), no: V('Cái đầu to nhất: 头 đúng rồi.', 'The head is the biggest: 头 is right.'), words: ['头'] },
        { hz: '眼睛', under: thing('mneyes'), no: V('Đôi mắt tròn xoe: 眼睛 đúng rồi.', 'Two round eyes: 眼睛 is right.'), words: ['眼睛'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '手', under: thing('mnhand'), no: V('Bàn tay to: 手 đúng rồi.', 'A big hand: 手 is right.'), words: ['手'] },
        { hz: '头', under: thing('mnhead'), no: V('Cái đầu to nhất: 头 đúng rồi.', 'The head is the biggest: 头 is right.'), words: ['头'] },
        { hz: '手', under: thing('mneyes'), lies: true, truth: '眼睛', words: ['手', '眼睛'] },
      ] },
    ],
  }), true),
  ma_hear1: inside(hearFour({
    row: PUPPETS, calls: PUPPET_CALLS, next: 'ma_ink1', name: () => SOMEBODY, stand: () => {},
    label: V('Nghe rồi tìm con rối', 'Listen and find the puppet'), button: V('Con rối này', 'This puppet'), next1: V('Đúng con rối đó! Nghe tiếp.', 'That is the one! Listen again.'),
    say: V('Người ta đang nói về chỗ nào? Nghe rồi tới con rối khoe chỗ đó!', 'Which part are they talking about? Listen, and go to the puppet that shows it!'),
    after: V('Tay, đầu, mắt: bạn nghe ra hết!', 'Hand, head, eyes: you heard them all!'),
  }), true),
  ma_ink1: inside(mend({
    who: 'tripitaka', words: ['手', '头', '眼睛'], trace: true, hide: true, next: 'ma_teach2',
    get only() { return { 眼: PARTS.眼, 睛: PARTS.睛, ...gaps({ 手: [2, 3], 头: [2, 3, 4] }) }; },
    holes: [
      { hz: '你的手', at: 2, caption: V('tay của bạn', 'your hand'), line: '手' },
      { hz: '我的头', at: 2, caption: V('đầu của tôi', 'my head'), line: '头' },
      { hz: '她的眼睛', at: [2, 3], caption: V('mắt của cô ấy', 'her eyes'), line: '眼睛' },
    ],
    say: i => [V('Quỷ Nuốt Chữ liếm mất chữ trên thẻ rối. “Tay của bạn”: 手.', 'The Word-Eater licked the puppets’ labels clean. “Your hand”: 手.'), V('“Đầu của tôi”: 头.', '“My head”: 头.'), V('“Mắt của cô ấy”: phần bên phải của 眼 và 睛.', '“Her eyes”: the right side of 眼, then of 睛.')][i],
    after: V('Ba tấm thẻ lại có chữ! Giờ hỏi thăm khách thật.', 'All three labels are back! Now for the real customers.'),
  }), true),
  ma_teach2: inside(teach({
    who: 'tripitaka', next: 'ma_signs2',
    list: [
      { ch: '身', word: '身体', say: V('Một người có thân mình: 身. Với 体 thành 身体, CƠ THỂ, SỨC KHỎE.', 'A person with a body: 身. With 体 it makes 身体, the BODY, HEALTH.'), does: () => { clearCloth(); show('mnchart', 0, -2); shine(); } },
      { ch: '体', word: '身体', say: V('Người 亻 + gốc 本: 体, cái gốc của con người.', 'A person 亻 + the root 本: 体, what a person rests on.'), does: () => { clearCloth(); show('mnchart', 0, -2); shine(); } },
      { ch: '疼', word: '疼', only: PARTS.疼, say: V('疒 là ốm đau. Viết 冬, mùa đông, ở trong: ĐAU!', '疒 is about illness. Write 冬, winter, inside: it HURTS!'), does: () => { clearCloth(); show('mnhurt', 0, -2, 1.1); shine(); } },
      { ch: '舒', word: '舒服', only: PARTS.舒, say: V('Viết 予 bên phải của 舒. 服 bạn đã gặp trong 衣服: 舒服, THOẢI MÁI!', 'Write 予 on the right of 舒. You know 服 from 衣服: 舒服, COMFORTABLE!'), does: () => { clearCloth(); show('mncosy', 0, -2, 1.1); shine(); } },
      { ch: '累', word: '累', only: PARTS.累, say: V('Thửa ruộng 田 đè lên trên: MỆT quá!', 'A field 田 lies on top: how TIRING!'), does: () => { clearCloth(); elder(0, -2, { mood: 'nap' }); shine(); } },
    ],
    after: V('身体 là cơ thể, 疼 là đau, 舒服 là thoải mái, 累 là mệt.', '身体 is the body, 疼 to hurt, 舒服 comfortable, 累 tired.'),
  }), true),
  ma_signs2: inside(impostor({
    who: 'sandy', words: ['身体', '疼', '舒服', '累'], next: 'ma_hear2',
    say: V('Đọc biển, rồi nhìn người thật. Tấm nào treo sai?', 'Read the signs, then look at each one. Which sign is wrong?'),
    after: V('Biển đúng hết! Giờ nghe từng vị khách nói.', 'All the signs are right! Now listen to each customer.'),
    rounds: [
      { said: V('Đúng! Ngủ gật thế kia là MỆT: 累. Thêm lượt nữa.', 'Right! Somebody nodding off is TIRED: 累. Once more.'), stands: [
        { hz: '疼', under: thing('mnhurt', .95), no: V('Bàn tay đầy sao đỏ: 疼 đúng rồi.', 'A hand full of red stars: 疼 is right.'), words: ['疼'] },
        { hz: '舒服', under: thing('mncosy', .95), no: V('Mèo ngủ trong ghế êm: 舒服 đúng rồi.', 'A cat asleep in a soft chair: 舒服 is right.'), words: ['舒服'] },
        { hz: '疼', under: (x, z) => elder(x, z, { mood: 'nap' }), lies: true, truth: '累', words: ['疼', '累'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '累', under: (x, z) => elder(x, z, { mood: 'nap' }), no: V('Ông lão ngủ gật: 累 đúng rồi.', 'The old man nods off: 累 is right.'), words: ['累'] },
        { hz: '累', under: thing('mncosy', .95), lies: true, truth: '舒服', words: ['累', '舒服'] },
        { hz: '身体', under: thing('mnchart', .85), no: V('Bức vẽ cả người: 身体 đúng rồi.', 'A picture of the whole body: 身体 is right.'), words: ['身体'] },
      ] },
    ],
  }), true),
  ma_hear2: inside(hearFour({
    row: REPORTS, calls: REPORT_CALLS, next: 'ma_say', name: () => SOMEBODY, stand: () => chemist(0, -3.2, { mood: 'wave' }),
    label: V('Nghe rồi tìm người nói', 'Listen and find who said it'), button: V('Câu này của người này', 'It was this one'), next1: V('Đúng người rồi! Nghe tiếp.', 'That is who said it! Listen again.'),
    say: V('Cô dược sĩ hỏi: “你觉得怎么样？” Nghe câu trả lời: AI vừa nói?', 'The pharmacist asks: “你觉得怎么样？” Listen to the answer: WHO said it?'),
    after: V('Bốn câu, bốn người, không nhầm ai cả. Giờ tìm ghế!', 'Four answers, four speakers, and nobody mixed up. Now for the chairs!'),
  }), true),
  ma_say: inside(counted(() => { turnA = 0; }, errands(beside(askWell), {
    who: 'wukong', words: ['手', '疼', '累', '身体', '你', '他', '您', '好', '有点儿'], whole: true, next: 'ma_ink2',
    after: V('Cả hai đã có ghế! Ba chiếc gối thì Bát Giới giữ.', 'Both of them have a chair! Pigsy keeps the three cushions.'), rounds: CHAIRS,
  })), true),
  ma_ink2: inside(mend({
    who: 'tripitaka', words: ['身体', '疼', '舒服', '累'], hide: true, next: 'ma_pig',
    get only() { return { 疼: PARTS.疼, 舒: PARTS.舒, 累: PARTS.累, ...gaps({ 身: [3, 4, 5, 6], 体: [2, 3, 4, 5, 6] }) }; },
    holes: [
      { hz: '身体好吗', at: [0, 1], caption: V('có khỏe không?', 'in good health?'), line: '身体' },
      { hz: '手疼', at: 1, caption: V('đau tay', 'the hand hurts'), line: '疼' },
      { hz: '不太舒服', at: 2, caption: V('không khỏe lắm', 'not very well'), line: lineOf('mn_not_comfy') },
      { hz: '有点儿累', at: 3, caption: V('hơi mệt', 'a little tired'), line: '累' },
    ],
    say: i => [V('Ghi vào sổ của tiệm, từ trí nhớ! “Có khỏe không?”: 身体.', 'Write it in the pharmacy’s book, from memory! “In good health?”: 身体.'), V('“Đau tay”: phần 冬 trong 疼.', '“The hand hurts”: the 冬 inside 疼.'), V('“Không khỏe lắm”: phần 予 bên phải của 舒.', '“Not very well”: the 予 on the right of 舒.'), V('“Hơi mệt”: phần 田 ở trên của 累.', '“A little tired”: the 田 on top of 累.')][i],
    after: V('Sổ đã đủ. Cô dược sĩ gật đầu: ghi rõ ràng lắm!', 'The book is complete. The pharmacist nods: very clear!'),
  }), true),
  ma_pig: inside(readable(lies({
    words: ['累', '舒服', '身体', '眼睛'], next: 'ma_end',
    say: V('Lượt hai: Bát Giới đi báo cáo từng người. Nhìn xem hắn nói có khớp không: 对 hay 不对?', 'Second pass: Pigsy reports on everybody. Look, does it fit? 对 or 不对?'),
    after: V('Người nào câu nấy, đúng cả rồi. Ai cũng đã ngồi yên.', 'Every report is with the right person now, and everybody is seated.'),
    rounds: [
      { line: lineOf('mn_he_tired'), honest: true, words: ['累'], no: V('Ông lão ngủ gật rồi kìa: 他有点儿累 là đúng!', 'Look, the old man is nodding off: 他有点儿累 is true!'), scene: () => seated('villager', 1.3, .1, { mood: 'nap' }) },
      { line: lineOf('mn_big_eyes'), honest: false, words: ['眼睛'], no: V('Con rối này to nhất là đôi tai. 眼睛 là mắt cơ!', 'The biggest thing on this puppet is its ears. 眼睛 are eyes!'), scene: () => show('mnear', 1.3, .1) },
      { line: lineOf('mn_comfy'), honest: false, words: ['舒服'], no: V('Mặt hắn nhăn nhó, chồng gối thì nghiêng: thế đâu phải 舒服!', 'His face is all screwed up and the pile is tilting: that is not 舒服!'), scene: () => { put('pigsy', -1.2, .1, { r: .3, mood: 'angry' }); show('mncushions', .4, .3, 1.3); } },
      { line: lineOf('mn_body_good'), honest: true, words: ['身体'], no: V('Hắn vừa nói vừa nhảy. 我身体很好 là đúng!', 'He jumps while he says it. 我身体很好 is true!'), scene: () => { put('pigsy', -1.2, .1, { r: .3, mood: 'cheer' }); show('mnchart', 1.4, .1, .9); } },
    ],
  })), true),
  ma_end: inside({
    who: 'wukong', read: true, apart: true, next: 'mb_intro', watch: () => ROOM, card: () => wonCard(MINUTE_A, g),
    enter: () => { seated('an', .1, -2.8, { mood: 'cheer' }); seated('villager', -1.8, -3.2); chemist(1.4, -3.2, { r: -.4 }); it(2.6, -2.4, { r: -.5, mood: 'cheer' }); place(4.9, .6); tomorrow(...MINUTE_A); sfx.win(); },
    say: V('An An đã ngồi yên. Nghỉ ở đây hay đi rửa tay và tìm đồng hồ nào?', 'An is seated, safe and sound. Rest here, or go and wash up and look for the watch?'),
  }, true),
};

// ---- Chapter 25B: Time to wash up ---------------------------------------------------------------------------------------------------
const PLACES: Row = {
  basin: { x: -4.2, put: x => show('mnbasin', x, .1), is: V('Vòi nước đang chảy để rửa: 洗.', 'The tap is running, for washing: 洗.') },
  shop: { x: -1.4, put: x => show('mnshop', x, .1, .95), is: V('Cả một cửa tiệm có chiếc lá xanh: 药店.', 'A whole shop with a green leaf: 药店.') },
  room: { x: 1.4, put: x => show('mnwashroom', x, .1), is: V('Cánh cửa có hình hai người: 洗手间.', 'The door with two figures: 洗手间.') },
  bag: { x: 4.2, put: x => show('mnbag', x, .1), is: V('Túi giấy đã niêm phong: 药.', 'A paper bag, sealed: 药.') },
};
const PLACE_CALLS: Call[] = [
  { need: 'shop', words: ['药店'], short: 'mn_pharm_there', full: 'mn_pharm_there_not', meant: V('药店在那边: HIỆU THUỐC ở đằng kia.', '药店在那边: the PHARMACY is over there.') },
  { need: 'bag', words: ['药'], short: 'mn_your_med', full: 'mn_your_med_not', meant: V('这是你的药: đây là THUỐC của bạn.', '这是你的药: this is your MEDICINE.') },
  { need: 'basin', words: ['洗'], short: 'mn_wash_hands', full: 'mn_wash_hands_not', meant: V('请洗手: mời RỬA tay, ở chỗ có vòi nước.', '请洗手: please WASH your hands, where the tap is.') },
  { need: 'room', words: ['洗手间'], short: 'mn_where_wc', full: 'mn_where_wc_not', meant: V('洗手间在哪里: NHÀ VỆ SINH ở đâu?', '洗手间在哪里: where is the WASHROOM?') },
];
const MOMENTS: Row = {
  wait: { x: -4.2, put: x => chemist(x, .2, { mood: 'wave' }), is: V('Cô dược sĩ giơ tay bảo chờ: 等一会儿.', 'The pharmacist holds up a hand, asking you to wait: 等一会儿.') },
  phone: { x: -1.4, put: x => show('ringer', x, .1, .95), is: V('Đây là máy điện thoại, không ai nhắc tới.', 'This is a telephone. Nobody spoke of it.') },
  board: { x: 1.4, put: x => { show('busopen', x, -.5, .76); an(x + .5, .75, { r: Math.PI }); }, is: V('An An đang bước lên xe: 上车时.', 'An is getting on the bus: 上车时.') },
  watch: { x: 4.2, put: x => show('mnwatch', x, .1), is: V('Chiếc đồng hồ đeo tay: 手表.', 'The wristwatch: 手表.') },
};
const MOMENT_CALLS: Call[] = [
  { need: 'watch', words: ['手表'], short: 'mn_my_watch', full: 'mn_my_watch_not', meant: V('我的手表呢: ĐỒNG HỒ ĐEO TAY của mình đâu rồi?', '我的手表呢: where is my WATCH?') },
  { need: 'board', words: ['时'], short: 'mn_boarding', full: 'mn_boarding', meant: V('上车时: LÚC lên xe.', '上车时: WHEN getting on the bus.') },
  { need: 'wait', words: ['一会儿'], short: 'mn_wait', full: 'mn_wait_not', meant: V('请等一会儿: xin chờ MỘT LÁT.', '请等一会儿: please wait A MOMENT.') },
];
/** A bus with An on her way in. */
const boarding = (x: number, z: number): void => { show('busopen', x, z - .6, .76); an(x + .5, z + .6, { r: Math.PI }); };

let turnB = 0;
const findCraft = (): void => { an(-3.4, .2, { r: .4 }); if (turnB === 1) show('mnbasin', 3.5, -.2, .85); };
const findAct = (_: string[], right: boolean): void => {
  clearCloth();
  if (turnB === 0) { if (right) boarding(.8, .1); else { put('pigsy', -.6, .2, { mood: 'angry' }); show('mnflour', -.6, .2); } } else { show(right ? 'mnunder' : 'mnbag', .9, .1, 1.1); an(-1, .3, { r: .5, mood: right ? 'cheer' : 'sad' }); }
  poof(right); if (right) turnB++;
};
const FINDS: Errand[] = [
  { slots: [['上车时', '吃饭时'], ['她', '我'], ['看见了她', '洗了手']], want: ['上车时', '我', '看见了她'], about: ['时', '我', '看见'], line: lineOf('mn_boarding'), does: findAct,
    say: V('Chuyện gì xảy ra trước? An An nhớ lại: LÚC LÊN XE, MÌNH ĐÃ NHÌN THẤY BÀ ẤY!', 'What happened, and when? An thinks back: WHEN I GOT ON THE BUS, I SAW HER!'), said: V('Rồi đồng hồ mới tuột tay! Vậy nó lăn đi đâu?', 'And only then did the watch slip off! So where did it roll?'),
    gag: got => told(got.join(''), `Lúc ${{ 上车时: 'lên xe', 吃饭时: 'ăn cơm' }[got[0]]}, ${{ 她: 'bà ấy', 我: 'mình' }[got[1]]} ${{ 看见了她: 'nhìn thấy bà ấy', 洗了手: 'rửa tay' }[got[2]]}.`, `When ${{ 上车时: 'getting on the bus', 吃饭时: 'eating' }[got[0]]}, ${{ 她: 'she', 我: 'I' }[got[1]]} ${{ 看见了她: 'saw her', 洗了手: 'washed hands' }[got[2]]}.`, [
      V('Bát Giới nghe tới ăn là chui ngay vào bao bột. LÚC LÊN XE cơ!', 'Pigsy hears of food and dives into the flour. It was WHEN GETTING ON!'), V('An An đang kể chuyện của chính cô ấy: 我!', 'An is telling what she did herself: 我!'), V('Rửa tay là việc của Bát Giới. An An đã NHÌN THẤY ai đó!', 'Washing is for Pigsy. An SAW somebody!')], got, ['上车时', '我', '看见了她']) },
  { slots: [['手机', '手表'], ['在洗手间', '在药店']], want: ['手表', '在洗手间'], about: ['手表', '洗手间'], line: lineOf('mn_in_wc'), does: findAct,
    say: V('Tích tắc, tích tắc, ngay dưới bồn rửa! Báo cho An An: ĐỒNG HỒ Ở TRONG NHÀ VỆ SINH!', 'Tick, tock, right under the basin! Tell An: THE WATCH IS IN THE WASHROOM!'),
    gag: got => told(got.join(''), `${{ 手机: 'Điện thoại', 手表: 'Đồng hồ' }[got[0]]} ở ${{ 在洗手间: 'trong nhà vệ sinh', 在药店: 'trong hiệu thuốc' }[got[1]]}.`, `The ${{ 手机: 'phone', 手表: 'watch' }[got[0]]} is in the ${{ 在洗手间: 'washroom', 在药店: 'pharmacy' }[got[1]]}.`, [
      V('An An giơ điện thoại lên: nó vẫn ở đây mà. Chữ thứ hai là 表.', 'An holds up her phone: it is right here. The second character is 表.'), V('Hiệu thuốc rộng lắm, tìm tới mai! Tiếng nước chảy ở đâu nhỉ?', 'The pharmacy is big, that would take all day! Where does the water run?'), V('', '')], got, ['手表', '在洗手间']) },
];

const TWO: Record<string, Step> = {
  mb_intro: inside(halves(tell({
    who: 'villager', name: () => CHEMIST, line: () => 'mn_wait', next: 'mb_teach1', watch: ROOM,
    enter: () => { fresh(); chemist(-2.2, -3.1, { r: .4, mood: 'wave' }); an(-.4, -2.6, { r: -.2 }); put('pigsy', 1.4, -3, { r: -.3 }); show('mnflour', 1.4, -3); it(2.75, -2.4, { r: -.5 }); place(4.9, .7); },
    text: () => V('Bát Giới còn nguyên bột mì trên tay, thò luôn vào hũ kẹo. Cô dược sĩ chặn lại: rửa tay đã! Mà chiếc đồng hồ vẫn chưa thấy đâu.', 'Pigsy still has noodle flour all over his hands, and reaches into the sweets. The pharmacist stops him: wash first! And the watch is still missing.'),
  }))),
  mb_teach1: inside(teach({
    who: 'sandy', next: 'mb_signs1',
    list: [
      { ch: '药', word: '药', say: V('艹 là cây cỏ ở trên: THUỐC làm từ lá cây!', '艹, plants, on top: MEDICINE made of leaves!'), does: () => { clearCloth(); show('mnbag', 0, -2, 1.1); shine(); } },
      { ch: '店', word: '药店', say: V('Thuốc 药 + tiệm 店: HIỆU THUỐC!', 'Medicine 药 + shop 店: a PHARMACY!'), does: () => { clearCloth(); show('mnshop', 0, -2); shine(); } },
      { ch: '洗', word: '洗', say: V('氵 là nước, ở bên trái: RỬA!', '氵 is water, on the left: to WASH!'), does: () => { clearCloth(); show('mnbasin', 0, -2, 1.1); shine(); } },
      { ch: '间', word: '洗手间', say: V('Rửa 洗 + tay 手 + gian phòng 间: NHÀ VỆ SINH!', 'Wash 洗 + hand 手 + room 间: the WASHROOM!'), does: () => { clearCloth(); show('mnwashroom', 0, -2); shine(); } },
    ],
    after: V('药 là thuốc, 药店 là hiệu thuốc, 洗 là rửa, 洗手间 là nhà vệ sinh.', '药 is medicine, 药店 a pharmacy, 洗 to wash, 洗手间 a washroom.'),
  })),
  mb_signs1: inside(impostor({
    who: 'sandy', words: ['药', '药店', '洗', '洗手间'], next: 'mb_hear1',
    say: V('Đọc biển trong tiệm trước khi chạm vào thứ gì. Tấm nào sai?', 'Read the signs before you touch anything. Which one is wrong?'),
    after: V('Biển đúng hết! Giờ nghe xem cô dược sĩ nhờ gì.', 'All the signs are right! Now hear what the pharmacist asks for.'),
    rounds: [
      { said: V('Đúng! Cánh cửa đó là 洗手间. Thêm lượt nữa.', 'Right! That door is the 洗手间. Once more.'), stands: [
        { hz: '药店', under: thing('mnwashroom', .95), lies: true, truth: '洗手间', words: ['药店', '洗手间'] },
        { hz: '药店', under: thing('mnshop', .85), no: V('Cửa tiệm có chiếc lá: 药店 đúng rồi.', 'The shop with the leaf: 药店 is right.'), words: ['药店'] },
        { hz: '洗', under: thing('mnbasin', .95), no: V('Vòi nước để rửa: 洗 đúng rồi.', 'A tap to wash at: 洗 is right.'), words: ['洗'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '洗手间', under: thing('mnwashroom', .95), no: V('Cánh cửa có hình hai người: 洗手间 đúng rồi.', 'The door with two figures: 洗手间 is right.'), words: ['洗手间'] },
        { hz: '药', under: thing('mnbag', .95), no: V('Túi giấy đã niêm phong: 药 đúng rồi.', 'The sealed paper bag: 药 is right.'), words: ['药'] },
        { hz: '药', under: thing('mnbasin', .95), lies: true, truth: '洗', words: ['药', '洗'] },
      ] },
    ],
  })),
  mb_hear1: inside(hearFour({
    row: PLACES, calls: PLACE_CALLS, next: 'mb_ink1', name: () => CHEMIST, stand: () => {},
    label: V('Nghe rồi đi tới đó', 'Listen and go there'), button: V('Chỗ này', 'This one'), next1: V('Đúng chỗ rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Cô dược sĩ nói tới thứ gì? Nghe rồi đi tới đúng chỗ!', 'What is the pharmacist speaking of? Listen, and go to it!'),
    after: V('Túi thuốc niêm phong đã giao tận tay cô, và tay Bát Giới đã sạch bột!', 'The sealed bag is in her hands, and the flour is off Pigsy’s!'),
  })),
  mb_ink1: inside(mend({
    who: 'tripitaka', words: ['药', '药店', '洗', '洗手间'], trace: true, hide: true, next: 'mb_teach2',
    get only() { return { 店: [3, 4, 5, 6, 7], 洗: [3, 4, 5, 6, 7, 8], ...gaps({ 药: [3, 4, 5, 6, 7, 8], 间: [3, 4, 5, 6] }) }; }, // four long characters, written twice each
    holes: [
      { hz: '你的药', at: 2, caption: V('thuốc của bạn', 'your medicine'), line: '药' },
      { hz: '药店', at: 1, caption: V('hiệu thuốc', 'pharmacy'), line: '药店' },
      { hz: '请洗手', at: 1, caption: V('mời rửa tay', 'please wash your hands'), line: '洗' },
      { hz: '洗手间', at: 2, caption: V('nhà vệ sinh', 'washroom'), line: '洗手间' },
    ],
    say: i => [V('Nước bắn nhòe hết biển! “Thuốc của bạn”: 药.', 'The water splashed the signs! “Your medicine”: 药.'), V('“Hiệu thuốc”: phần 占 trong 店.', '“Pharmacy”: the 占 inside 店.'), V('“Mời rửa tay”: phần 先 bên phải của 洗.', '“Please wash your hands”: the 先 on the right of 洗.'), V('“Nhà vệ sinh”: chữ cuối, 间.', '“Washroom”: the last one, 间.')][i],
    after: V('Biển lại rõ! Giờ thì tìm đồng hồ.', 'The signs are clear again! Now for the watch.'),
  })),
  mb_teach2: inside(teach({
    who: 'tripitaka', next: 'mb_signs2',
    list: [
      { ch: '表', word: '手表', say: V('Tay 手 + 表: đồng hồ trên tay, 手表!', 'Hand 手 + 表: a watch on your hand, 手表!'), does: () => { clearCloth(); show('mnwatch', 0, -2, 1.1); shine(); } },
      { ch: '会', word: '一会儿', say: V('Một 一 + lúc 会: 一会儿, MỘT LÁT thôi!', 'One 一 + occasion 会: 一会儿, just A MOMENT!'), does: () => { clearCloth(); chemist(0, -2, { mood: 'wave' }); shine(); } },
      { ch: '时', word: '时', say: V('日 mặt trời ở bên trái, đo bằng 寸: LÚC! 上车时 là lúc lên xe.', 'The sun 日 on the left, measured with 寸: WHEN! 上车时 is when getting on.'), does: () => { clearCloth(); boarding(0, -2); shine(); } },
    ],
    after: V('手表 là đồng hồ đeo tay, 一会儿 là một lát, 时 là lúc.', '手表 is a wristwatch, 一会儿 a moment, 时 the time when.'),
  })),
  mb_signs2: inside(holding(impostor({
    who: 'sandy', words: ['手表', '一会儿', '时'], next: 'mb_hear2',
    say: V('Ba cảnh, một tấm biển lạc chỗ. Tấm nào?', 'Three scenes, and one sign that got lost. Which one?'),
    after: V('Đúng hết! Giờ nghe An An nhớ lại.', 'All right! Now listen while An thinks back.'),
    rounds: [
      { said: V('Đúng! Trên bệ là đồng hồ đeo tay: 手表. Thêm lượt nữa.', 'Right! That is a wristwatch: 手表. Once more.'), stands: [
        { hz: '等一会儿', under: (x, z) => chemist(x, z, { mood: 'wave' }), no: V('Cô giơ tay bảo chờ: 等一会儿 đúng rồi.', 'She holds up a hand, asking you to wait: 等一会儿 is right.'), words: ['一会儿'] },
        { hz: '上车时', under: thing('mnwatch', .95), lies: true, truth: '手表', words: ['时', '手表'] },
        { hz: '上车时', under: boarding, no: V('An An đang bước lên xe: 上车时 đúng rồi.', 'An is getting on the bus: 上车时 is right.'), words: ['时'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '手表', under: boarding, lies: true, truth: '上车时', words: ['手表', '时'] },
        { hz: '手表', under: thing('mnwatch', .95), no: V('Đồng hồ đeo tay: 手表 đúng rồi.', 'A wristwatch: 手表 is right.'), words: ['手表'] },
        { hz: '等一会儿', under: (x, z) => chemist(x, z, { mood: 'wave' }), no: V('Cô giơ tay bảo chờ: 等一会儿 đúng rồi.', 'She holds up a hand, asking you to wait: 等一会儿 is right.'), words: ['一会儿'] },
      ] },
    ],
  }))),
  mb_hear2: inside(holding(hearFour({
    row: MOMENTS, calls: MOMENT_CALLS, next: 'mb_say', name: () => AN, stand: () => {},
    label: V('Nghe rồi chọn cảnh', 'Listen and pick the scene'), button: V('Cảnh này', 'This scene'), next1: V('Đúng cảnh đó! Nghe tiếp.', 'That is the one! Listen again.'),
    say: V('An An nhớ lại từng chuyện. Cảnh nào khớp với câu bạn nghe?', 'An thinks back, bit by bit. Which scene fits what you hear?'),
    after: V('Lên xe, nhìn thấy bà ấy, rồi mới mất đồng hồ. Giờ kể lại cho rõ!', 'On the bus, she saw her, and then the watch was gone. Now put it into words!'),
  }))),
  mb_say: inside(holding(counted(() => { turnB = 0; }, errands(beside(findCraft), {
    who: 'wukong', words: ['时', '手表', '洗手间', '我', '看见'], whole: true, next: 'mb_ink2',
    after: V('Nó kia, dưới bồn rửa! Kim vẫn chạy tích tắc.', 'There it is, under the basin! And it is still ticking.'), rounds: FINDS,
  })))),
  mb_ink2: inside(mend({
    who: 'tripitaka', words: ['手表', '一会儿', '时'], hide: true, next: 'mb_pig',
    get only() { return gaps({ 表: [4, 5, 6, 7], 会: [2, 3, 4, 5], 时: [4, 5, 6] }); },
    holes: [
      { hz: '手表', at: [0, 1], caption: V('đồng hồ đeo tay', 'wristwatch'), line: '手表' },
      { hz: '等一会儿', at: 2, caption: V('chờ một lát', 'wait a moment'), line: '一会儿' },
      { hz: '上车时', at: 2, caption: V('lúc lên xe', 'when getting on'), line: lineOf('mn_s_board') },
    ],
    say: i => [V('Nhãn đồng hồ ướt nhoè! Viết lại từ trí nhớ: 手, rồi 表.', 'The watch’s label is soaked! From memory: 手, then 表.'), V('“Chờ một lát”: 会.', '“Wait a moment”: 会.'), V('“Lúc lên xe”: 时.', '“When getting on”: 时.')][i],
    after: V('An An đọc nhãn: 手表. Đúng là của cô ấy rồi!', 'An reads the label: 手表. It is hers!'),
  })),
  mb_pig: inside(readable(lies({
    words: ['洗', '洗手间', '药', '手表', '药店'], next: 'mb_end',
    say: V('Lượt hai: Bát Giới kể lại buổi sáng. Câu nào khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: Pigsy goes over the morning. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới đi rửa tay thật, lần này có cả xà phòng.', 'Pigsy really goes and washes, this time with soap.'),
    rounds: [
      { line: lineOf('mn_washed'), honest: false, words: ['洗'], no: V('Hai tay hắn còn trắng bột kìa! Chưa 洗 đâu.', 'His hands are still white with flour! He has not 洗.'), scene: () => show('mnflour', -1.2, .1) },
      { line: lineOf('mn_in_wc'), honest: true, words: ['手表', '洗手间'], no: V('Nhìn dưới bồn rửa xem: 手表 ở đó, đúng thật!', 'Look under the basin: the 手表 is there, it is true!'), scene: () => show('mnunder', 1.4, .1, 1.1) },
      { line: lineOf('mn_your_med'), honest: true, words: ['药'], no: V('Túi giấy niêm phong của tiệm: 药, đúng thật!', 'A sealed bag from the pharmacy: 药, it is true!'), scene: () => show('mnbag', 1.4, .1) },
      { line: lineOf('mn_pharm_there'), honest: false, words: ['药店'], no: V('Ở đó chỉ có tô mì. 药店 là hiệu thuốc cơ!', 'There is only a bowl of noodles over there. 药店 is a pharmacy!'), scene: () => show('noodles', 1.4, .1) },
    ],
  }))),
  mb_end: inside(holding({
    who: 'wukong', read: true, apart: true, next: 'mc_intro', watch: () => ROOM, card: () => wonCard(MINUTE_B, g),
    enter: () => { show('mnwatch', -.9, -3.1, .95); an(.5, -2.7, { r: -.3, mood: 'cheer' }); chemist(-2.6, -3, { r: .4 }); it(2.1, -2.5, { r: -.5, mood: 'cheer' }); place(4.9, .6); tomorrow(...MINUTE_B); sfx.win(); },
    say: V('Tìm được đồng hồ rồi! Nghỉ ở đây hay ra vỉa hè xem vì sao kim chạy lùi?', 'The watch is found! Rest here, or step outside and see why its hands ran backwards?'),
  })),
};

// ---- Chapter 25C: Three clocks --------------------------------------------------------------------------------------------------------
const BUSES: Row = {
  gone: { x: -4.2, put: x => show('mngone', x, .1, .95), is: V('Bến trống, chỉ còn vết bánh xe: 已经走了.', 'An empty stop with tyre marks: 已经走了.') },
  eating: { x: -1.4, put: x => put('pigsy', x, .2, { bowl: true }), is: V('Bát Giới đang ôm bát cơm: 正吃饭呢.', 'Pigsy is busy with a bowl of rice: 正吃饭呢.') },
  leaving: { x: 1.4, put: x => show('mnleaving', x, .1, .95), is: V('Xe còn ở bến, máy nổ, đèn nháy: 快要开了.', 'Still at the stop, engine running, light flashing: 快要开了.') },
  moving: { x: 4.2, put: x => show('mnmoving', x, .1, .95), is: V('Bánh xe quay tít giữa đường: 正在走.', 'Wheels spinning, out on the road: 正在走.') },
};
const BUS_CALLS: Call[] = [
  { need: 'leaving', words: ['快要'], short: 'mn_leaving', full: 'mn_leaving_not', meant: V('车快要开了: xe SẮP chạy, nhưng chưa chạy.', '车快要开了: it is ABOUT TO leave, and has not yet.') },
  { need: 'eating', words: ['正'], short: 'mn_eating', full: 'mn_eating_not', meant: V('他正吃饭呢: anh ta ĐANG ăn cơm.', '他正吃饭呢: he is eating RIGHT NOW.') },
  { need: 'gone', words: ['已经'], short: 'mn_gone', full: 'mn_gone_not', meant: V('车已经走了: xe ĐÃ đi mất rồi.', '车已经走了: the bus has ALREADY gone.') },
];
const GUESSES: Row = {
  yes: { x: -4.2, put: x => show('mnah', x, .1), is: V('Con rối há miệng kêu “A!”: 啊.', 'The puppet with its mouth open, saying “Ah!”: 啊.') },
  broken: { x: -1.4, put: x => show('mnbroken', x, .1), is: V('Chiếc đồng hồ này bung cả lò xo: 坏了.', 'The springs are coming out of this one: 坏了.') },
  runs: { x: 1.4, put: x => show('mnwatch', x, .1), is: V('Đồng hồ này vẫn chạy bình thường.', 'This watch is running well.') },
  home: { x: 4.2, put: x => show('mnmaybe', x, .1), is: V('Ngôi nhà với dấu hỏi, chưa ai chắc: 可能.', 'The house with a question mark, nobody is sure: 可能.') },
};
const GUESS_CALLS: Call[] = [
  { need: 'home', words: ['可能'], short: 'mn_home', full: 'mn_home_not', meant: V('她可能在家: CÓ THỂ bà ấy ở nhà.', '她可能在家: she MIGHT be at home.') },
  { need: 'broken', words: ['坏'], short: 'mn_broken', full: 'mn_broken_not', meant: V('手表坏了: đồng hồ HỎNG rồi.', '手表坏了: the watch is BROKEN.') },
  { need: 'yes', words: ['啊'], short: 'mn_good_a', full: 'mn_good_a', meant: V('好啊！: vui vẻ đồng ý, miệng mở to: “a!”', '好啊！: a cheerful yes, with an open mouth: “ah!”') },
];

type Phase = 'mnleaving' | 'mnmoving' | 'mngone';
const PHASES: Record<Phase, { hz: string; line: string; is: Both }> = {
  mnleaving: { hz: '快要走了', line: 'mn_s_leaving', is: V('Xe này vẫn đứng ở bến, máy đã nổ, đèn đang nháy.', 'This bus still stands at its stop, engine running, light flashing.') },
  mnmoving: { hz: '正在走', line: 'mn_s_moving', is: V('Xe này đang lăn bánh giữa đường.', 'This bus is rolling along the road.') },
  mngone: { hz: '已经走了', line: 'mn_s_gone', is: V('Bến trống trơn, chỉ còn vết bánh xe.', 'The stop is empty, with only tyre marks left.') },
};
let turnC = 0;
const buses: Phase[] = ['mnmoving', 'mngone', 'mnleaving'];
const busCraft = (): void => { show(buses[turnC], 0, 1.9, 1.05); an(-4.2, 1.2, { r: .5 }); };
const NTH = [V('Chiếc xe giấy thứ nhất', 'The first paper bus'), V('Chiếc xe giấy thứ hai', 'The second paper bus'), V('Chiếc xe giấy thứ ba', 'The third paper bus')];
/** One bus, and the three moments to choose from. Asked in the order the buses stand in now. */
const phase = (i: number): Errand => ({
  slots: [Object.values(PHASES).map(p => p.hz)], get want() { return [PHASES[buses[i]].hz]; }, get about() { return [{ mnleaving: '快要', mnmoving: '正', mngone: '已经' }[buses[i]]]; }, get line() { return lineOf(PHASES[buses[i]].line); },
  say: V(`${NTH[i].vi}: đặt tấm thẻ nào dưới cảnh này?`, `${NTH[i].en}: which slip belongs under this scene?`), said: V('Khớp rồi! Xe tiếp theo.', 'That fits! Next bus.'),
  does: (_, right) => { clearCloth(); show(buses[i], .8, .3, 1.25); an(-1.8, .4, { r: .5, mood: right ? 'cheer' : 'sad' }); poof(right); if (right) turnC = Math.min(2, i + 1); },
  gag: ([got]) => { const is = PHASES[buses[i]].is, means = { 快要走了: V('sắp đi, nhưng chưa đi', 'about to go, but not yet'), 正在走: V('đang đi, ngay lúc này', 'going, right now'), 已经走了: V('đã đi mất rồi', 'already gone') }[got]!; return V(`${got} là “${means.vi}”. ${is.vi}`, `${got} is “${means.en}”. ${is.en}`); },
});

/** The stop folds up again and again: 'watch back' tells the checks when the hands turn round. */
const fold = (): void => {
  if (!watch.aboard) return;
  watch.folding = true; events.push('watch back'); for (let i = 1; i <= 10; i++) later(FOLD * i / 10, () => { scenery.unfold = 3 - i * .15; });
  later(FOLD, () => { watch.folding = false; events.push('watch on'); }); later(FOLD + REST, () => { scenery.unfold = 3; fold(); });
};
let turnW = 0;
const watchCraft = (): void => { an(-3.6, .3, { r: .4 }); if (turnW === 0) show('mnwatch', 3.7, -.2, .95); else { show('busopen', 3.6, -1.9, .85); show('mnwatch', 3.7, -.2, .95); if (!watch.aboard) { watch.aboard = true; fold(); } } };
const watchAct = (_: string[], right: boolean): void => { clearCloth(); an(-1.4, .4, { r: .4, mood: right ? 'cheer' : 'sad' }); if (watch.aboard) show('busopen', 2.3, -1.6, .85); show('mnwatch', .5, .1, 1.1); poof(right); if (right) turnW++; };
const TRIES: Errand[] = [
  { slots: [['车', '手表'], ['没走', '正在走']], want: ['手表', '正在走'], about: ['手表', '正'], line: lineOf('mn_running'), does: watchAct,
    say: V('Đặt đồng hồ xuống vỉa hè: kim chạy tới đều đều. Cho An An thấy: ĐỒNG HỒ ĐANG CHẠY!', 'Put the watch down on the pavement: its hands go forward, steadily. Tell An: THE WATCH IS RUNNING!'), said: V('Vậy là chưa hỏng! Giờ mang nó lên xe.', 'So it is not broken! Now take it on board.'),
    gag: got => told(got.join(''), `${{ 车: 'Xe', 手表: 'Đồng hồ' }[got[0]]} ${{ 没走: 'không chạy', 正在走: 'đang chạy' }[got[1]]}.`, `The ${{ 车: 'bus', 手表: 'watch' }[got[0]]} ${{ 没走: 'is not moving', 正在走: 'is going' }[got[1]]}.`, [V('An An ngó ra đường. Mình đang xem thứ trên bệ cơ mà!', 'An looks out at the road. But we are watching the thing on the cushion!'), V('Nhìn kim dài xem: tích, tắc, nó vẫn đi tới!', 'Look at the long hand: tick, tock, it goes on!'), V('', '')], got, ['手表', '正在走']) },
  { slots: [['手表', '票'], ['坏了', '没坏']], want: ['手表', '没坏'], about: ['手表', '坏'], line: lineOf('mn_works'), does: watchAct,
    say: V('Trên xe, mỗi lần tờ vé gấp lại, kim mới chạy lùi. Vậy lỗi không ở đồng hồ! Nói: ĐỒNG HỒ KHÔNG HỎNG.', 'On board, the hands run back only while the paper folds. So it is not the watch! Say: THE WATCH IS NOT BROKEN.'),
    gag: got => told(got.join(''), `${{ 手表: 'Đồng hồ', 票: 'Vé' }[got[0]]} ${{ 坏了: 'hỏng rồi', 没坏: 'không hỏng' }[got[1]]}.`, `The ${{ 手表: 'watch', 票: 'ticket' }[got[0]]} is ${{ 坏了: 'broken', 没坏: 'not broken' }[got[1]]}.`, [V('Tờ vé tự gấp lại, vẻ mặt vô tội. An An hỏi về đồng hồ cơ!', 'The ticket folds up, looking innocent. But An asked about her watch!'), V('Trên vỉa hè nó chạy đúng, bạn vừa thấy đấy! Đoán lại nào.', 'It ran well on the pavement, you just saw it! Guess again.'), V('', '')], got, ['手表', '没坏']) },
];

let guessed: 'broken' | 'fine' | null = null;
const setGuess = (x: 'broken' | 'fine'): void => { guessed = x; sfx.tap(); q.note = { ...q.note!, text: guessText() }; paint(); };
const guessText = (): Both => guessed === 'broken' ? V('Bạn đoán: hỏng rồi. Được, cứ đoán thế đã! Ta thử nó trên vỉa hè, đổi ý lúc nào cũng được.', 'Your guess: it is broken. Fine, hold on to that! We will try it on the pavement, and you may change your mind.')
  : guessed === 'fine' ? V('Bạn đoán: nó vẫn chạy tốt. Được, cứ đoán thế đã! Ta thử nó trên vỉa hè, đổi ý lúc nào cũng được.', 'Your guess: it works. Fine, hold on to that! We will try it on the pavement, and you may change your mind.')
  : V('An An đưa đồng hồ cho bạn: lúc nãy trên xe, kim chạy lùi. Bạn đoán sao? Đoán sai cũng không mất gì.', 'An hands you the watch: on the bus, its hands ran backwards. What is your guess? A wrong one costs nothing.');

const THREE: Record<string, Step> = {
  mc_intro: outside(halves(tell({
    who: 'villager', name: () => AN, line: () => 'mn_leaving', next: 'mc_teach1', watch: ROOM,
    enter: () => { fresh(); show('mnmoving', 0, -4.6, .95); show('mnleaving', -2.1, -3.2, .8); show('mngone', 2.2, -3.2, .8); an(-.5, -2.2, { r: .2, mood: 'wave' }); it(.9, -2.1, { r: -.2 }); place(4.9, .8); },
    text: () => V('Trên vỉa hè có ba chiếc xe giấy: một chiếc sắp đi, một chiếc đang đi, một chiếc đã đi mất. Ba chiếc xe, ba cái đồng hồ!', 'Three paper buses on the pavement: one is about to go, one is going, and one has gone. Three buses, three clocks!'),
  }))),
  mc_teach1: outside(teach({
    who: 'sandy', next: 'mc_place',
    list: [
      { ch: '正', word: '正', say: V('Bàn chân 止 dừng đúng vạch 一: ĐANG, ngay lúc này!', 'A foot 止 right at the line 一: RIGHT NOW!'), does: () => { clearCloth(); show('mnmoving', 0, -2, 1.15); shine(); } },
      { ch: '已', word: '已经', say: V('Một nét cong, đã khép gần xong: 已, ĐÃ.', 'A curl that is nearly closed: 已, ALREADY.'), does: () => { clearCloth(); show('mngone', 0, -2, 1.15); shine(); } },
      { ch: '经', word: '已经', say: V('纟 sợi tơ ở bên trái: 经, đi qua. 已经, ĐÃ qua rồi!', 'Silk 纟 on the left: 经, to pass. 已经, ALREADY over!'), does: () => { clearCloth(); show('mngone', 0, -2, 1.15); shine(); } },
      { ch: '快', word: '快要', say: V('快 nhanh + 要: nhanh thôi là tới, SẮP!', '快 quick + 要: it will be soon, ABOUT TO!'), does: () => { clearCloth(); show('mnleaving', 0, -2, 1.15); shine(); } },
    ],
    after: V('快要 là sắp, 正 là đang, 已经 là đã. Cả ba thường đi với 了 hoặc 在.', '快要 is about to, 正 right now, 已经 already. They like to go with 了 or 在.'),
  })),
  mc_place: outside(counted(() => { turnC = 0; buses.splice(0, 3, ...shuffle(buses, rng)); }, errands(beside(busCraft), {
    who: 'sandy', words: ['快要', '正', '已经'], whole: true, next: 'mc_hear1',
    after: V('Ba thẻ, ba lúc: 快要走了, 正在走, 已经走了!', 'Three slips, three moments: 快要走了, 正在走, 已经走了!'), rounds: [phase(0), phase(1), phase(2)],
  }))),
  mc_hear1: outside(hearFour({
    row: BUSES, calls: BUS_CALLS, next: 'mc_ink1', name: () => AN, stand: () => an(0, -2.6, { mood: 'wave' }),
    label: V('Nghe rồi chọn đúng lúc', 'Listen and pick the moment'), button: V('Lúc này', 'This moment'), next1: V('Đúng lúc! Nghe tiếp.', 'Just in time! Listen again.'),
    say: V('Sắp, đang hay đã? Nghe An An rồi chọn đúng cảnh!', 'Soon, now or already? Listen to An and pick the scene!'),
    after: V('Bạn nghe ra cả ba lúc!', 'You heard all three moments!'),
  })),
  mc_ink1: outside(mend({
    who: 'tripitaka', words: ['正', '已经', '快要'], trace: true, hide: true, next: 'mc_teach2',
    get only() { return gaps({ 正: [1, 2, 3, 4], 经: [3, 4, 5, 6, 7], 快: [3, 4, 5, 6] }); },
    holes: [
      { hz: '他正吃饭', at: 1, caption: V('hắn đang ăn', 'he is eating'), line: '正' },
      { hz: '已经走了', at: [0, 1], caption: V('đã đi rồi', 'already gone'), line: lineOf('mn_s_gone') },
      { hz: '快要走了', at: 0, caption: V('sắp đi rồi', 'about to go'), line: lineOf('mn_s_leaving') },
    ],
    say: i => [V('Gió cuốn mất chữ trên thẻ! “Hắn ĐANG ăn”: 正.', 'The wind took the ink! “He is eating RIGHT NOW”: 正.'), V('“ĐÃ đi rồi”: 已, rồi 经.', '“ALREADY gone”: 已, then 经.'), V('“SẮP đi rồi”: 快.', '“ABOUT TO go”: 快.')][i],
    after: V('Ba tấm thẻ đã rõ. Giờ tới đồng hồ của An An.', 'The three slips are clear. Now for An’s watch.'),
  })),
  mc_teach2: outside(teach({
    who: 'tripitaka', next: 'mc_signs2',
    list: [
      { ch: '坏', word: '坏', say: V('Đất 土 + không 不: tường đất không còn nguyên, HỎNG!', 'Earth 土 + not 不: an earth wall no longer whole, BROKEN!'), does: () => { clearCloth(); show('mnbroken', 0, -2, 1.1); shine(); } },
      { ch: '可', word: '可能', say: V('可 với 能 bạn đã biết: 可能, CÓ THỂ là thế!', '可 with 能, which you know: 可能, MAYBE!'), does: () => { clearCloth(); show('mnmaybe', 0, -2, 1.1); shine(); } },
      { ch: '啊', word: '啊', only: PARTS.啊, say: V('Miệng 口 mở ra. Viết 阿 bên phải: 啊, “a!”', 'An open mouth 口. Write 阿 on the right: 啊, “ah!”'), does: () => { clearCloth(); show('mnah', 0, -2, 1.1); shine(); } },
    ],
    after: V('坏 là hỏng, 可能 là có thể, 啊 cho câu thêm vui: 好啊！', '坏 is broken, 可能 maybe, and 啊 makes a line friendlier: 好啊！'),
  })),
  mc_signs2: outside(holding(impostor({
    who: 'sandy', words: ['坏', '可能', '啊'], next: 'mc_hear2',
    say: V('Nhìn kỹ rồi hẵng tin biển. Tấm nào sai?', 'Look closely before you trust a sign. Which one is wrong?'),
    after: V('Đúng hết! Giờ nghe rồi đoán.', 'All right! Now listen, and then guess.'),
    rounds: [
      { said: V('Đúng! Chưa ai chắc: 可能. Thêm lượt nữa.', 'Right! Nobody is sure: 可能. Once more.'), stands: [
        { hz: '坏', under: thing('mnbroken', .95), no: V('Mặt kính nứt, lò xo bung: 坏 đúng rồi.', 'Cracked glass and a loose spring: 坏 is right.'), words: ['坏'] },
        { hz: '啊', under: thing('mnah'), no: V('Miệng há to: 啊 đúng rồi.', 'A mouth wide open: 啊 is right.'), words: ['啊'] },
        { hz: '坏', under: thing('mnmaybe', .95), lies: true, truth: '可能', words: ['坏', '可能'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '可能', under: thing('mnmaybe', .95), no: V('Dấu hỏi trên mái nhà: 可能 đúng rồi.', 'A question mark over the house: 可能 is right.'), words: ['可能'] },
        { hz: '啊', under: thing('mnbroken', .95), lies: true, truth: '坏', words: ['啊', '坏'] },
        { hz: '啊', under: thing('mnah'), no: V('Miệng há to: 啊 đúng rồi.', 'A mouth wide open: 啊 is right.'), words: ['啊'] },
      ] },
    ],
  }))),
  mc_hear2: outside(holding(hearFour({
    row: GUESSES, calls: GUESS_CALLS, next: 'mc_guess', name: () => AN, stand: () => an(0, -2.6, { mood: 'wave' }),
    label: V('Nghe rồi chọn hình', 'Listen and pick the picture'), button: V('Hình này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Hỏng thật, chỉ có thể, hay là một tiếng “a”? Nghe An An rồi chọn!', 'Broken, only maybe, or a cheerful “ah”? Listen to An and choose!'),
    after: V('Bạn phân biệt được chuyện chắc chắn với chuyện chỉ CÓ THỂ!', 'You can tell what is certain from what is only MAYBE!'),
  }))),
  mc_guess: outside(counted(() => { guessed = null; }, halves(tell({
    who: 'villager', name: () => AN, line: () => 'mn_maybe_broken', next: 'mc_watch', watch: ROOM, text: guessText,
    enter: () => { show('mnwatch', 1.4, -3.1, 1.05); an(-.6, -2.7, { r: .3, mood: 'sad' }); it(-2.2, -2.4, { r: .4 }); place(4.9, .7); },
    buttons: () => [{ text: V('Hỏng', 'Broken'), key: '1', press: () => setGuess('broken') }, { text: V('Tốt', 'Fine'), key: '2', press: () => setGuess('fine') }],
  })))),
  mc_watch: outside(holding(counted(() => { turnW = 0; }, errands(beside(watchCraft), {
    who: 'wukong', words: ['手表', '正', '坏'], whole: true, next: 'mc_ink2',
    after: V('Đồng hồ tốt nguyên! Mỗi bến gấp lại là con đường lấy đi một phút.', 'Nothing is wrong with the watch! Each stop that folds up takes a minute away.'), rounds: TRIES,
  })))),
  mc_ink2: outside(mend({
    who: 'tripitaka', words: ['坏', '可能', '啊'], hide: true, next: 'mc_pig',
    get only() { return { 啊: PARTS.啊, ...gaps({ 坏: [3, 4, 5, 6], 可: [1, 2, 3, 4], 能: PARTS.能 }) }; },
    holes: [
      { hz: '坏了', at: 0, caption: V('hỏng rồi', 'broken'), line: '坏' },
      { hz: '可能在家', at: [0, 1], caption: V('có thể ở nhà', 'maybe at home'), line: '可能' },
      { hz: '好啊', at: 1, caption: V('được thôi!', 'sure!'), line: lineOf('mn_good_a') },
    ],
    say: i => [V('Viết vào sổ sửa đồng hồ, từ trí nhớ! “Hỏng rồi”: 坏.', 'Fill in the repair book, from memory! “Broken”: 坏.'), V('“Có thể ở nhà”: 可, rồi 能.', '“Maybe at home”: 可, then 能.'), V('“Được thôi!”: phần 阿 bên phải của 啊.', '“Sure!”: the 阿 on the right of 啊.')][i],
    after: V('An An gạch chữ 坏, viết 没坏. Cô ấy cười rồi!', 'An crosses out 坏 and writes 没坏. She is smiling!'),
  })),
  mc_pig: outside(readable(lies({
    words: ['快要', '正', '已经', '坏'], next: 'mc_lid',
    say: V('Lượt hai: ba chiếc xe đổi chỗ, Bát Giới làm phát thanh viên. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: the buses changed places, and Pigsy is the announcer. If it fits, walk to 对. If not, to 不对!'),
    after: V('Phát thanh viên bị cho nghỉ. Còn ba lúc thì bạn nắm chắc rồi!', 'The announcer is dismissed. And you have all three moments down!'),
    rounds: [
      { line: lineOf('mn_leaving'), honest: true, words: ['快要'], no: V('Xe còn ở bến, đèn nháy: 快要开了 đúng thật!', 'Still at the stop, light flashing: 快要开了 is true!'), scene: () => show('mnleaving', 1.5, .1, 1.1) },
      { line: lineOf('mn_gone'), honest: false, words: ['已经'], no: V('Bánh xe đang quay trước mắt kìa: 正在走, chưa 已经走了!', 'Its wheels are turning right here: 正在走, not 已经走了!'), scene: () => show('mnmoving', 1.5, .1, 1.1) },
      { line: lineOf('mn_broken'), honest: false, words: ['坏'], no: V('Đặt trên vỉa hè, kim chạy tới đều đều: nó không 坏!', 'On the pavement its hands go forward: it is not 坏!'), scene: () => show('mnwatch', 1.5, .1, 1.1) },
      { line: lineOf('mn_gone'), honest: true, words: ['已经'], no: V('Bến trống, chỉ còn vết bánh xe: 已经走了 đúng thật!', 'An empty stop and tyre marks: 已经走了 is true!'), scene: () => show('mngone', 1.5, .1, 1.1) },
    ],
  }))),
  mc_lid: outside(halves(tell({
    who: 'villager', name: () => AN, line: () => 'mn_home', next: 'mc_end', watch: ROOM,
    enter: () => { show('mnlid', 1.5, -3.1, 1.15); an(-1.15, -2.7, { r: .3, mood: 'cheer' }); it(-2.6, -2.4, { r: .4, mood: 'cheer' }); place(4.9, .7); sfx.good(); },
    text: () => V('An An bật nắp đồng hồ. Dưới nắp là một cô gái trẻ đang lái chính chiếc xe này! “Lúc lên xe, mình đã nhìn thấy bà ấy. Bà lái chuyến đầu tiên.”', 'An opens the watch. Under the lid, a young woman is driving this very bus! “I saw her when I got on. She drove the first one.”'),
  }))),
  mc_end: outside({
    who: 'wukong', read: true, apart: true, next: 'ga_intro', watch: () => ROOM, card: () => wonCard(MINUTE_C, g),
    buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('ma_intro') }],
    enter: () => { show('mnlid', -1.7, -3.2, 1.05); an(.3, -2.6, { r: .1, mood: 'cheer' }); show('mnbowl', 1.4, -3.4, .8); it(2.6, -2.4, { r: -.4, mood: 'cheer' }); place(4.9, .7); tomorrow(...MINUTE_C); sfx.win(); later(.6, () => say(lineOf('mn_good_a'))); },
    say: V('An An bê tô mì, dẫn mọi người tới nhà bà lái xe đầu tiên. Mai mình đi tiếp nhé!', 'An picks up the bowl and leads the way to the first driver’s house. To be continued!'),
  }),
};

for (const [steps, from] of [[ONE, 'ma_intro'], [TWO, 'mb_intro'], [THREE, 'mc_intro']] as const) onMeadow(steps, from, V('Phút bị đánh rơi', 'The minute that went missing'));
