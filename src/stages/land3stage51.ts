// The Line Under the Picture (design/stage-51-plan.md): Stage 51, in Land 3 (HSK 3).
// Chapter 51A gives every speech bubble back to whoever said it. Chapter 51B reads two captions under one picture, and asks the one they left out.
// Chapter 51C prints a line in which two things are true at once, and the Word-Eater writes a new one. Nobody's opinion is ever marked wrong.
import { say, sfx } from '../audio';
import { lineOf } from '../content/content';
import type { Both } from '../game/types';
import { PARTS, wonCard } from '../play/cards';
import { mend } from '../play/mend';
import { order as errands, type Errand } from '../play/order';
import { V, g, paint, q, save, solved, store, to, type Step, type Target } from '../play/play';
import { clearCloth, type Guest, type Thing } from '../world/picnic';
import { burst } from '../world/scene';
import { fresh, impostor, lies, poof, show, teach } from './feast';
import { counted, one, readTo, told } from './journey';
import { at, beside, readable } from './lost';
import { hour, later, onMeadow, place, put, tell, tomorrow } from './picnic';
import { halves } from './school';
import { itsName } from './name';
import { ROOM, its, shine, thing } from './shop';
import { FOUR, hearFour, type Call, type Row } from './stop';

/** The new words of the three chapters (20 HSK 3 entries). */
export const PRESS_A = ['聊', '聊天儿', '了解', '关系', '认得', '忘记', '明白'];
export const PRESS_B = ['懂得', '好多', '别人', '别的', '其他', '受', '受到'];
export const PRESS_C = ['影响', '一样', '不同', '不但', '而且', '又'];

const LIN = V('Cô Lâm', 'Teacher Lin'), SOMEBODY = V('Giọng ai đó', 'Somebody’s voice');
const GOLD = [0xffc23a, 0xfff1cf, 0xff8a2a], GREY = [0x8f8aa8, 0xffffff];

/** In the print room, by day or at another hour. */
const room = (s: Step, when = .3): Step => { const { enter } = s; return at('printshop')(Object.assign(s, { enter: () => { hour(when); enter?.(); } })); };
const lin = (x: number, z: number, more: Partial<Guest> = {}): void => put('lin', x, z, more);
const it = (x: number, z: number, more: Partial<Guest> = {}): void => put('eater', x, z, { wears: 'new', ...more });
/** Shows one thing alone while a character is taught. */
const alone = (what: Thing, size = 1.1) => (): void => { clearCloth(); show(what, 0, -2, size); shine(); };

/** Something to find out by trying, with no word at stake: only the right thing at the right time goes on, and every other answers in its own way. */
interface Trial { id: string; x: number; z?: number; /** How high its arrow hangs. */ y?: number; button: Both; /** Is this what helps now? */ right: () => boolean; act: () => Both | null }
const tryOut = (o: { next: string; line: string; name: () => Both; label: Both; say: Both; after: Both; lay: () => void; start: () => void; /** Where Wukong stands at first, so that he hides nothing. */ from?: number; trials: Trial[] }): Step => ({
  who: 'villager', name: o.name, label: o.label, next: o.next, clauses: true, max: 4, apart: true, watch: () => FOUR, at: () => ({ x: 0, z: 1 }), line: lineOf(o.line), say: o.say, after: o.after,
  enter: () => { place(o.from ?? -1.6, 5.2); q.look = 0; o.start(); clearCloth(); o.lay(); },
  go: () => o.trials.map((t): Target => ({ x: t.x, z: t.z ?? 1.4, reach: .95, y: t.y ?? 3.6, id: t.id, button: t.button, poor: !t.right(), act: () => {
    const good = t.right(), told = t.act();
    if (!told) { clearCloth(); o.lay(); burst(t.x, 1.8, .4, 44, GOLD, 6); solved(lineOf(o.line)); return; }
    if (good) sfx.tap(); else sfx.thud(); burst(t.x, 1.6, .4, 18, good ? GOLD : GREY); clearCloth(); o.lay(); q.msg = told; paint();
  } })),
});
/** The three sentences of a chapter: what stands beside Lin, and what comes of a right and of a wrong one. */
const scenes = (turn: () => number, up: () => void, good: Thing[], bad: Thing[]) => ({
  ask: (): void => { lin(-3.5, .2, { r: .4, mood: turn() === 0 ? 'wave' : '' }); show(good[Math.min(turn(), 2)], 3.6, -.3, .75); },
  act: (_: string[], right: boolean): void => { clearCloth(); if (right) lin(-1.5, .3, { r: .4, mood: 'cheer' }); else put('pigsy', -1.4, .3, { r: .3, mood: 'angry' }); show((right ? good : bad)[turn()], 1.3, 0, .92); poof(right); if (right) up(); },
});

// ---- Chapter 51A: Remember me ---------------------------------------------------------------------------------------------------------------
const TALKS: Row = {
  study: one(0, 'cpstudy', 'Vừa hỏi vừa ghi, tìm trái tim người ta: 我想了解你.', 'Somebody who asks, takes notes, and looks for the heart: 我想了解你.', .92),
  seat: one(1, 'cpseat', 'Chỗ trống trên ghế, chén trà đã rót: 聊一会儿吧.', 'A free seat on the bench, and tea is poured: 聊一会儿吧.', .92),
  bond: one(2, 'cpbond', 'Hai người, một đường nối và dấu hỏi: 什么关系？', 'Two people, a line between them, and a question mark: 什么关系？', .92),
  chatter: one(3, 'cpchatter', 'Hai người nói không ngớt: 在聊天儿.', 'Two people who never stop talking: 在聊天儿.', .9),
};
const TALK_SAID = {
  seat: V('Câu này là 聊一会儿吧: TRÒ CHUYỆN một lát nhé.', 'It says 聊一会儿吧: let’s CHAT for a while.'), chatter: V('Câu này là 我们在聊天儿: bọn mình đang TÁN GẪU.', 'It says 我们在聊天儿: we are HAVING A CHAT.'),
  study: V('Câu này là 我想了解你: mình muốn HIỂU bạn hơn.', 'It says 我想了解你: I want to GET TO KNOW you.'), bond: V('Câu này là 你们是什么关系: các bạn có QUAN HỆ gì.', 'It says 你们是什么关系: what is the RELATIONSHIP between you.'),
};
const TALK_CALLS: Call[] = [
  { need: 'bond', words: ['关系'], short: 'l3s51_bond', full: 'l3s51_bond_not', meant: TALK_SAID.bond },
  { need: 'chatter', words: ['聊天儿'], short: 'l3s51_chatter', full: 'l3s51_chatter_not', meant: TALK_SAID.chatter },
  { need: 'study', words: ['了解'], short: 'l3s51_study', full: 'l3s51_study_not', meant: TALK_SAID.study },
  { need: 'seat', words: ['聊'], short: 'l3s51_seat', full: 'l3s51_seat_not', meant: TALK_SAID.seat },
];
const MINDS: Row = {
  idea: one(0, 'cpidea', 'Bóng đèn bật sáng trên đầu: 我明白了.', 'A lamp lights up over somebody’s head: 我明白了.', .95),
  mask: one(1, 'cpmask', 'Gỡ mặt nạ ra, người kia ngơ ngác: 你认得我吗？', 'A mask comes off, and the other one wonders: 你认得我吗？', .92),
  asleep: one(2, 'cpasleep', 'Đây là người ngủ gật. Không ai nhắc tới người này.', 'This is somebody who has dozed off. Nobody spoke of them.', .92),
  leaving: one(3, 'cpleaving', 'Tàu sắp chạy, tay vẫy, mắt rưng rưng: 别忘记我.', 'The train is about to leave, and somebody waves: 别忘记我.', .92),
};
const MIND_CALLS: Call[] = [
  { need: 'mask', words: ['认得'], short: 'l3s51_mask', full: 'l3s51_mask_not', meant: V('你认得我吗: bạn NHẬN RA mình không.', '你认得我吗: do you RECOGNISE me.') },
  { need: 'leaving', words: ['忘记'], short: 'l3s51_leaving', full: 'l3s51_leaving_not', meant: V('别忘记我: đừng QUÊN mình.', '别忘记我: don’t FORGET me.') },
  { need: 'idea', words: ['明白'], short: 'l3s51_idea', full: 'l3s51_idea_not', meant: V('我明白了: mình HIỂU rồi.', '我明白了: I UNDERSTAND now.') },
];

/** The bubbles in the air, one after another, and who grows a moustache for having been given a wrong one. */
const SPOKEN = ['album', 'tree', 'pot'] as const, AIR = ['cpsaida', 'cpsaidb', 'cpsaidc', 'cpsaidall'] as const, SITS = { pot: -2.9, album: -.95, tree: .95 } as const;
const PLAIN = { album: 'cpalbum', tree: 'cptree', pot: 'cppot' } as const, HAIRY = { album: 'cpalbumhair', tree: 'cptreehair', pot: 'cppothair' } as const;
const AGAIN = [
  V('“我认得他”: mình NHẬN RA anh ấy. Ai đang cầm ảnh một khuôn mặt?', '“我认得他”: I RECOGNISE him. Who holds the picture of a face?'), V('“他们的关系”: QUAN HỆ của họ. Ai đang cầm hình cả gia đình nối với nhau?', '“他们的关系”: how they are RELATED. Who holds a family, joined by lines?'), V('“我们聊天儿”: bọn mình TÁN GẪU. Ai mang ấm trà tới?', '“我们聊天儿”: we have a CHAT. Who has brought a pot of tea?'),
];
/** What becomes of a bubble that is given to the wrong one, for each of the three. */
const MOUSTACHE: Record<typeof SPOKEN[number], Both> = {
  album: V('Bong bóng dính vào mép người cầm ảnh, xoăn lại thành một bộ ria khổng lồ! Nhờ người nói nhắc lại xem.', 'The bubble sticks to the lip of the one with the face, and curls into an enormous moustache! Ask for it to be said again.'),
  tree: V('Người cầm hình gia đình mọc ria, và cả nhà trong hình cũng mọc ria theo! Không phải câu này rồi. Nhờ nhắc lại xem.', 'The one with the family grows a moustache, and so does everybody in the picture! Not this line. Ask to hear it again.'),
  pot: V('Người có ấm trà mọc ria, nhúng luôn cả bộ ria vào chén! Câu này của người khác. Nhờ nhắc lại xem.', 'The tea drinker grows a moustache, and dips it straight into the cup! Somebody else said this. Ask to hear it again.'),
};
let spoke = 0, silly: typeof SPOKEN[number] | null = null;
const gives = (id: typeof SPOKEN[number], button: Both): Trial => ({ id, x: SITS[id], z: 1.8, y: 2.9, button, right: () => SPOKEN[spoke] === id, act: () => {
  if (SPOKEN[spoke] !== id) { silly = id; return MOUSTACHE[id]; }
  silly = null; spoke++; return spoke === 3 ? null : spoke === 1 ? V('我认得他: đúng người cầm ảnh khuôn mặt! Bong bóng tiếp theo.', '我认得他: the one with the picture of a face! Next bubble.') : V('他们的关系: đúng người cầm hình gia đình! Còn một cái.', '他们的关系: the one with the family! One left.');
} });
const bubbleStep = (): Step => tryOut({
  next: 'l3s51a_teach2', line: 'l3s51_bubbles', name: () => LIN, label: V('Trả lời nói về đúng người', 'Give back the bubbles'),
  say: V('Máy in làm rơi hết lời thoại! Đọc bong bóng đang treo, rồi đưa nó cho người đã nói câu ấy. Gắn nhầm là mọc ria đấy!', 'The press has dropped all the speech bubbles! Read the one that hangs there, and give it to whoever said it. A wrong one grows into a moustache!'),
  after: V('Lời ai về người nấy, và không còn bộ ria nào. Nhận ra một khuôn mặt chưa phải là hiểu được người ta!', 'Every word is back where it belongs, and not a moustache in sight. To know a face is not yet to know the person!'),
  start: () => { spoke = 0; silly = null; }, from: 0,
  lay: () => { show(AIR[spoke], 0, -3.4, 1.35); for (const k of SPOKEN) show(silly === k ? HAIRY[k] : PLAIN[k], SITS[k] * .93, .1, .82); show('cpmic', 2.7, .1, .8); lin(-4.5, -1.8, { r: .5, mood: spoke === 3 ? 'cheer' : '' }); it(4.5, -1.3, { r: -.5, mood: spoke === 3 ? 'cheer' : silly ? 'sad' : '' }); },
  trials: [
    gives('pot', V('Đưa cho người có ấm trà', 'Give it to the tea drinker')), gives('album', V('Đưa cho người có ảnh', 'Give it to the one with the face')), gives('tree', V('Đưa cho người có hình gia đình', 'Give it to the one with the family')),
    { id: 'again', x: 2.9, z: 1.8, y: 2.9, button: V('Nhờ nhắc lại', 'Ask to hear it again'), right: () => false, act: () => { silly = null; return AGAIN[spoke]; } },
  ],
});

let turnA = 0;
const A = scenes(() => turnA, () => { turnA++; }, ['cpchatter', 'cpstudy', 'cpbond'], ['cpasleep', 'cpleaving', 'cpalone']);
const TALK_ASKS: Errand[] = [
  { slots: [['他们', '我们'], ['不', '在'], ['睡觉', '聊天儿']], want: ['我们', '在', '聊天儿'], about: ['我们', '在', '聊天儿'], line: lineOf('l3s51_chatter'), does: A.act,
    say: V('Đường Tăng hỏi sao trong phòng ồn thế. Nói: BỌN MÌNH ĐANG TÁN GẪU!', 'Tripitaka asks what all the noise is about. Say: WE ARE HAVING A CHAT!'), said: V('Đường Tăng kéo ghế ngồi luôn! Rồi cô Lâm mở cuốn sổ.', 'Tripitaka pulls up a chair at once! Then Lin opens her notebook.'),
    gag: got => told(got.join(''), `${{ 他们: 'Họ', 我们: 'Bọn mình' }[got[0]]} ${{ 不: 'không', 在: 'đang' }[got[1]]} ${{ 睡觉: 'ngủ', 聊天儿: 'tán gẫu' }[got[2]]}.`, `${{ 他们: 'They', 我们: 'We' }[got[0]]} ${got[1] === '不' ? `don’t ${{ 睡觉: 'sleep', 聊天儿: 'chat' }[got[2]]}` : `are ${{ 睡觉: 'asleep', 聊天儿: 'having a chat' }[got[2]]}`}.`, [
      V('Đường Tăng nhìn quanh: họ là ai cơ? BỌN MÌNH là 我们.', 'Tripitaka looks round: who are they? WE is 我们.'), V('Vừa nói “không” thì cả phòng cười ầm. ĐANG làm thì dùng 在!', 'You have hardly denied it when the whole room bursts out laughing. For what is GOING ON, use 在!'), V('Tiếng ngáy của Bát Giới rung cả cửa kính. TÁN GẪU là 聊天儿.', 'Pigsy’s snores rattle the windows. To HAVE A CHAT is 聊天儿.')], got, ['我们', '在', '聊天儿']) },
  { slots: [['他', '我'], ['不想', '想'], ['忘记你', '了解你']], want: ['我', '想', '了解你'], about: ['我', '想', '了解'], line: lineOf('l3s51_study'), does: A.act,
    get say() { return V(`Cô Lâm quay sang ${itsName()}, và nói hộ mọi người: MÌNH MUỐN HIỂU BẠN HƠN!`, `Lin turns to ${itsName()}, and says it for everybody: I WANT TO GET TO KNOW YOU!`); }, said: V('Nó đỏ mặt tới tận tai. Rồi có hai người bước vào, giống nhau như đúc!', 'It blushes to the tips of its ears. Then two people walk in, as like as two peas!'),
    gag: got => told(got.join(''), `${{ 他: 'Anh ấy', 我: 'Mình' }[got[0]]} ${{ 不想: 'không muốn', 想: 'muốn' }[got[1]]} ${{ 忘记你: 'quên bạn', 了解你: 'hiểu bạn hơn' }[got[2]]}.`, `${{ 他: 'He', 我: 'I' }[got[0]]} ${got[1] === '不想' ? `${got[0] === '他' ? 'doesn’t' : 'don’t'} want` : got[0] === '他' ? 'wants' : 'want'} to ${{ 忘记你: 'forget you', 了解你: 'get to know you' }[got[2]]}.`, [
      V(`${itsName()} ngó ra cửa: anh ấy nào? MÌNH là 我.`, `${itsName()} looks at the door: who is he? I is 我.`), V(`${itsName()} chui tọt xuống gầm bàn. Đã MUỐN thì bỏ 不 đi!`, `${itsName()} dives under the table. If you WANT to, leave out 不!`), V('Đôi tai nó cụp xuống tận đất. HIỂU một người là 了解.', 'Its ears droop all the way to the floor. To GET TO KNOW somebody is 了解.')], got, ['我', '想', '了解你']) },
  { slots: [['他们', '你们'], ['没有', '是什么'], ['问题', '关系']], want: ['你们', '是什么', '关系'], about: ['你们', '是', '关系'], line: lineOf('l3s51_bond'), does: A.act,
    say: V('Hai người ấy cùng cười một kiểu. Hỏi thẳng họ: CÁC BẠN CÓ QUAN HỆ GÌ?', 'The two of them even laugh alike. Ask them: HOW ARE YOU TWO RELATED?'),
    gag: got => told(got.join('') + (got[1] === '是什么' ? '？' : ''), got[1] === '没有' ? `${{ 他们: 'Họ', 你们: 'Các bạn' }[got[0]]} không có ${{ 问题: 'vấn đề gì', 关系: 'quan hệ gì' }[got[2]]}.` : `${{ 他们: 'Họ', 你们: 'Các bạn' }[got[0]]} là ${{ 问题: 'vấn đề', 关系: 'quan hệ' }[got[2]]} gì?`, got[1] === '没有' ? `${{ 他们: 'They', 你们: 'You' }[got[0]]} have no ${{ 问题: 'problem', 关系: 'relation to each other' }[got[2]]}.` : `What ${{ 问题: 'problem', 关系: 'relation' }[got[2]]} are ${{ 他们: 'they', 你们: 'you' }[got[0]]}?`, [
      V('Hai người nhìn nhau: hỏi ai thế? Hỏi thẳng CÁC BẠN là 你们.', 'The two look at each other: whom do you mean? To ask YOU two, use 你们.'), V('Họ gật đầu, rồi chờ câu hỏi. Hỏi là GÌ thì dùng 是什么!', 'They nod, and wait for the question. To ask WHAT it is, use 是什么!'), V('Hai người chống nạnh: chúng tôi thì có vấn đề gì chứ! QUAN HỆ là 关系.', 'They put their hands on their hips: what is wrong with us? A RELATIONSHIP is 关系.')], got, ['你们', '是什么', '关系']) },
];

const ONE: Record<string, Step> = {
  l3s51a_intro: room(halves(tell({
    who: 'villager', name: () => LIN, line: () => 'l3s51_seat', next: 'l3s51a_teach1', watch: ROOM,
    enter: () => { fresh(); show('cpinvite', -2.2, -3.8, .95); it(.4, -2.6, { r: -.1, mood: 'sad' }); lin(2.3, -2.6, { r: -.3, mood: 'wave' }); place(4.9, .7); },
    text: () => V(`Mặt sau tấm thiệp có hai dòng trống: một cho người cầm máy ảnh, một cho người viết lời dưới ảnh. ${itsName()} thú nhận: dòng “mọi người đều ở đây” là nó viết, để không ai thấy bị bỏ quên. Cô Lâm kéo ghế: ngồi xuống đã!`, `The back of the invitation has two empty lines: one for whoever held the camera, one for whoever wrote the caption. ${itsName()} owns up: it wrote “we are all here”, so that nobody should feel left out. Lin pulls up a chair: sit down first!`),
  }))),
  l3s51a_teach1: room(teach({
    who: 'sandy', next: 'l3s51a_read',
    list: [
      { ch: '聊', word: '聊', only: PARTS.聊, say: V('Có cái tai 耳 để nghe nhau: TRÒ CHUYỆN!', 'With an ear, 耳, for each other: to CHAT!'), does: alone('cpseat') },
      { ch: '儿', word: '聊天儿', say: V('聊 + 天 trời, thêm 儿 cho cong lưỡi: nói chuyện trên trời dưới đất, TÁN GẪU!', '聊 + 天 the sky, with a curl of the tongue, 儿: to talk of everything under the sun, to HAVE A CHAT!'), does: alone('cpchatter') },
      { ch: '解', word: '了解', only: PARTS.解, say: V('Con dao 刀 gỡ cái sừng 角 của con bò 牛: gỡ ra để HIỂU RÕ!', 'A knife, 刀, takes the horn, 角, off an ox, 牛: to take apart, and so to KNOW WELL!'), does: alone('cpstudy') },
      { ch: '系', word: '关系', say: V('Dưới là 糸, sợi tơ buộc hai đầu lại: QUAN HỆ!', 'Below is 糸, a silk thread that ties two ends: a RELATIONSHIP!'), does: alone('cpbond') },
    ],
    after: V('聊 và 聊天儿 là trò chuyện, 了解 là hiểu rõ, 关系 là quan hệ.', '聊 and 聊天儿 are to chat, 了解 to know well, 关系 a relationship.'),
  })),
  l3s51a_read: room(readTo({
    who: 'sandy', name: V('Lời dưới ảnh', 'The line under a picture'), label: V('Đọc rồi tới đúng ảnh', 'Read and go there'), button: V('Ảnh này', 'This one'), words: ['聊', '聊天儿', '了解', '关系'], row: TALKS, next: 'l3s51a_hear1',
    say: V('Mấy dòng chữ đã rời khỏi ảnh của mình. Mỗi dòng thuộc về ảnh nào?', 'Some captions have come loose from their pictures. Which one does each belong to?'),
    after: V('Dòng nào ảnh nấy! Sau tấm rèm có người đang nói.', 'Every line has its picture! And somebody is talking behind the curtain.'),
    notices: [
      { line: 'l3s51_study', words: ['了解'], need: 'study', meant: TALK_SAID.study, said: V('Đúng người muốn hiểu bạn! Dòng tiếp theo.', 'The one who wants to know you! Next line.') },
      { line: 'l3s51_seat', words: ['聊'], need: 'seat', meant: TALK_SAID.seat, said: V('Đúng lời mời ngồi! Dòng tiếp theo.', 'The invitation to sit down! Next line.') },
      { line: 'l3s51_bond', words: ['关系'], need: 'bond', meant: TALK_SAID.bond, said: V('Đúng mối quan hệ! Còn một dòng.', 'The relationship! One left.') },
      { line: 'l3s51_chatter', words: ['聊天儿'], need: 'chatter', meant: TALK_SAID.chatter, said: V('', '') },
    ],
  })),
  l3s51a_hear1: room(hearFour({
    row: TALKS, calls: TALK_CALLS, next: 'l3s51a_ink1', name: () => SOMEBODY, stand: () => {},
    label: V('Nghe rồi tìm đúng ảnh', 'Listen and find it'), button: V('Ảnh này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Lần này không có chữ, chỉ có giọng nói sau rèm. Nghe rồi tới đúng ảnh!', 'No words to read this time, only a voice behind the curtain. Listen, and go to the right picture!'),
    after: V('Không thấy mặt mà vẫn biết ai nói gì!', 'You never saw a face, and still knew who was who!'),
  })),
  l3s51a_ink1: room(mend({
    who: 'tripitaka', words: ['聊', '聊天儿', '了解', '关系'], trace: true, hide: true, next: 'l3s51a_bubbles',
    get only() { return { 聊: PARTS.聊, 解: PARTS.解 }; },
    holes: [
      { hz: '聊一会儿吧', at: 0, caption: V('trò chuyện một lát nhé', 'let’s chat for a while'), line: '聊' },
      { hz: '在聊天儿', at: 3, caption: V('đang tán gẫu', 'having a chat'), line: '聊天儿' },
      { hz: '我想了解你', at: 3, caption: V('mình muốn hiểu bạn hơn', 'I want to get to know you'), line: '了解' },
      { hz: '什么关系', at: 3, caption: V('quan hệ gì', 'how are you related'), line: '关系' },
    ],
    say: i => [V('Mực chưa khô đã bị quệt mất! “Trò chuyện một lát nhé”: 聊.', 'The ink was still wet, and got smudged! “Let’s chat for a while”: 聊.'), V('“Đang tán gẫu”: 儿.', '“Having a chat”: 儿.'), V('“Mình muốn hiểu bạn hơn”: 解.', '“I want to get to know you”: 解.'), V('“Quan hệ gì”: 系.', '“How are you related”: 系.')][i],
    after: V('Chữ in lại rõ rồi. Nhưng cái máy vừa hắt hơi một cái!', 'The print is clear again. But the press has just sneezed!'),
  })),
  l3s51a_bubbles: room(bubbleStep()),
  l3s51a_teach2: room(teach({
    who: 'tripitaka', next: 'l3s51a_signs',
    list: [
      { ch: '认', word: '认得', say: V('Có lời 讠 và người 人: gọi được tên người ta, NHẬN RA!', 'Words, 讠, and a person, 人: to be able to say who it is, to RECOGNISE!'), does: alone('cpmask') },
      { ch: '忘', word: '忘记', say: V('亡 mất + 心 trong lòng: mất khỏi lòng là QUÊN!', '亡 lost + 心 the heart: lost from the heart, to FORGET!'), does: alone('cpleaving') },
      { ch: '白', word: '明白', say: V('明 sáng + 白 trắng: rõ như ban ngày, HIỂU RÕ!', '明 bright + 白 white: as clear as day, to UNDERSTAND!'), does: alone('cpidea') },
    ],
    after: V('认得 là nhận ra, 忘记 là quên, 明白 là hiểu rõ.', '认得 is to recognise, 忘记 to forget, 明白 to understand.'),
  })),
  l3s51a_signs: room(impostor({
    who: 'sandy', words: ['认得', '忘记', '明白'], next: 'l3s51a_hear2',
    say: V('Bát Giới xin in thử vài dòng. Dòng nào sai so với ảnh?', 'Pigsy asks to print a few lines himself. Which one does not fit its picture?'),
    after: V('Ảnh nào lời nấy! Giờ nghe họ nói.', 'Every picture has its own line! Now listen to them.'),
    rounds: [
      { said: V('Đúng! Bóng đèn sáng là 明白了, không phải 不明白. Thêm lượt nữa.', 'Right! A lamp that lights up means 明白了, and not 不明白. Once more.'), stands: [
        { hz: '别忘记', under: thing('cpleaving', .85), no: V('Tay vẫy từ con tàu: 别忘记 đúng rồi.', 'A hand that waves from a train: 别忘记 is right.'), words: ['忘记'] },
        { hz: '认得吗', under: thing('cpmask', .85), no: V('Gỡ mặt nạ, người kia ngơ ngác: 认得吗 đúng rồi.', 'A mask comes off, and the other wonders: 认得吗 is right.'), words: ['认得'] },
        { hz: '不明白', under: thing('cpidea', .85), lies: true, truth: '明白了', words: ['明白'] },
      ] },
      { said: V('Đúng! Tàu chạy, chia tay: 别忘记我, đâu phải 我明白了! Lượt cuối.', 'Right! A goodbye at the train is 别忘记我, and not 我明白了! Last one.'), stands: [
        { hz: '我明白了', under: thing('cpleaving', .85), lies: true, truth: '别忘记我', words: ['明白', '忘记'] },
        { hz: '明白了', under: thing('cpidea', .85), no: V('Bóng đèn bật sáng: 明白了 đúng rồi.', 'A lamp lights up: 明白了 is right.'), words: ['明白'] },
        { hz: '你认得我吗', under: thing('cpmask', .85), no: V('Gỡ mặt nạ, người kia ngơ ngác: 你认得我吗 đúng rồi.', 'A mask comes off, and the other wonders: 你认得我吗 is right.'), words: ['认得'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '我明白', under: thing('cpidea', .85), no: V('Bóng đèn bật sáng: 我明白 đúng rồi.', 'A lamp lights up: 我明白 is right.'), words: ['明白'] },
        { hz: '忘记了', under: thing('cpmask', .85), lies: true, truth: '认得吗', words: ['忘记', '认得'] },
        { hz: '别忘记我', under: thing('cpleaving', .85), no: V('Tay vẫy từ con tàu: 别忘记我 đúng rồi.', 'A hand that waves from a train: 别忘记我 is right.'), words: ['忘记'] },
      ] },
    ],
  })),
  l3s51a_hear2: room(hearFour({
    row: MINDS, calls: MIND_CALLS, next: 'l3s51a_say', name: () => SOMEBODY, stand: () => {},
    label: V('Nghe rồi tìm đúng người', 'Listen and find them'), button: V('Người này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Người hỏi, người dặn, người vừa hiểu ra. Nghe rồi tới đúng người!', 'One asks, one begs, and one has just seen the light. Listen, and go to the right one!'),
    after: V('Đúng cả ba! Tiếng cười vang khắp xưởng in.', 'All three! And there is laughter all over the print room.'),
  })),
  l3s51a_say: room(counted(() => { turnA = 0; }, errands(beside(A.ask), {
    who: 'wukong', words: ['我们', '在', '聊天儿', '我', '想', '了解', '你们', '是', '关系'], whole: true, next: 'l3s51a_ink2',
    after: V('Hai người ấy là chị em! Cô Lâm ghi lại từng lời.', 'The two are sisters! And Lin writes down every word.'), rounds: TALK_ASKS,
  }))),
  l3s51a_ink2: room(mend({
    who: 'tripitaka', words: ['认得', '忘记', '明白'], hide: true, next: 'l3s51a_pig',
    holes: [
      { hz: '别忘记我', at: 1, caption: V('đừng quên mình', 'don’t forget me'), line: '忘记' },
      { hz: '你认得我吗', at: 1, caption: V('bạn nhận ra mình không', 'do you recognise me'), line: '认得' },
      { hz: '我明白了', at: 2, caption: V('mình hiểu rồi', 'I understand now'), line: '明白' },
    ],
    say: i => [V('Viết lời cho ba tấm ảnh, từ trí nhớ! “Đừng quên mình”: 忘.', 'Write the lines for three pictures, from memory! “Don’t forget me”: 忘.'), V('“Bạn nhận ra mình không”: 认.', '“Do you recognise me”: 认.'), V('“Mình hiểu rồi”: 白.', '“I understand now”: 白.')][i],
    after: V('Tên và lời của mọi người đã đủ. Cả phòng thở phào!', 'Everybody has their name and their words back. The whole room breathes out!'),
  })),
  l3s51a_pig: room(readable(lies({
    words: ['聊天儿', '了解', '忘记', '认得'], next: 'l3s51a_end',
    say: V('Lượt hai: Bát Giới đọc lời dưới ảnh! Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: Pigsy reads the captions! If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới xin in một tấm danh thiếp: “Nhà phê bình ảnh”.', 'Pigsy asks for a card of his own: “Picture critic”.'),
    rounds: [
      { line: lineOf('l3s51_chatter'), honest: false, words: ['聊天儿'], no: V('Chỉ có một người, và người ấy đang ngủ: đâu có 聊天儿!', 'There is only one, and fast asleep: nobody is 聊天儿 here!'), scene: () => show('cpasleep', 1.4, .1) },
      { line: lineOf('l3s51_study'), honest: true, words: ['了解'], no: V('Vừa hỏi vừa ghi: 我想了解你 là đúng!', 'Somebody asks and takes notes: 我想了解你 is true!'), scene: () => show('cpstudy', 1.4, .1) },
      { line: lineOf('l3s51_leaving'), honest: true, words: ['忘记'], no: V('Tay vẫy từ con tàu: 别忘记我 là đúng!', 'A hand that waves from a train: 别忘记我 is true!'), scene: () => show('cpleaving', 1.4, .1) },
      { line: lineOf('l3s51_mask'), honest: false, words: ['认得'], no: V('Ở đây chẳng có ai khác, thì hỏi ai 你认得我吗?', 'There is nobody else here: whom could one ask 你认得我吗?'), scene: () => show('cpalone', 1.4, .1) },
    ],
  }))),
  l3s51a_end: room({
    who: 'wukong', read: true, apart: true, next: 'l3s51b_intro', watch: () => ROOM, card: () => wonCard(PRESS_A, g),
    enter: () => { show('cpsaidall', -2, -3.9, .9); it(.6, -2.7, { r: -.1, mood: 'cheer' }); lin(2.3, -2.6, { r: -.3, mood: 'cheer' }); place(4.9, .6); tomorrow(...PRESS_A); sfx.win(); },
    say: V('Lời ai về người nấy rồi. Nhưng dòng chữ dưới tấm ảnh sinh nhật thì sao? Nghỉ ở đây hay xem tấm ảnh ấy?', 'Every word is back with its owner. But what about the line under the birthday picture? Rest here, or go and look at it?'),
  }),
};

// ---- Chapter 51B: What a caption changes ----------------------------------------------------------------------------------------------------
const OTHERS: Row = {
  more: one(0, 'cpmore', 'Hai cái bánh, một chỗ trống và dấu hỏi: 还有别的吗？', 'Two buns, an empty place and a question mark: 还有别的吗？', .92),
  umbrella: one(1, 'cpumbrella', 'Che ô cho người khác giữa trời mưa: 懂得照顾别人.', 'An umbrella held over somebody else in the rain: 懂得照顾别人.', .92),
  crowd: one(2, 'cpcrowd', 'Đông nghịt, đếm không xuể: 好多人.', 'Packed, too many to count: 好多人.', .9),
  hush: one(3, 'cphush', 'Một người im lặng, người kia cầm micro: 听别人说.', 'One keeps quiet, and the other has the microphone: 听别人说.', .92),
};
const OTHER_SAID = {
  umbrella: V('Câu này là 她懂得照顾别人: cô ấy BIẾT chăm sóc người khác.', 'It says 她懂得照顾别人: she KNOWS HOW TO look after others.'), crowd: V('Câu này là 这里有好多人: ở đây có RẤT NHIỀU người.', 'It says 这里有好多人: there are A LOT OF people here.'),
  hush: V('Câu này là 请听别人说: hãy nghe NGƯỜI KHÁC nói.', 'It says 请听别人说: please listen to OTHERS.'), more: V('Câu này là 还有别的吗: còn gì KHÁC không.', 'It says 还有别的吗: is there anything ELSE.'),
};
const OTHER_CALLS: Call[] = [
  { need: 'crowd', words: ['好多'], short: 'l3s51_crowd', full: 'l3s51_crowd_not', meant: OTHER_SAID.crowd },
  { need: 'more', words: ['别的'], short: 'l3s51_more', full: 'l3s51_more_not', meant: OTHER_SAID.more },
  { need: 'hush', words: ['别人'], short: 'l3s51_hush', full: 'l3s51_hush_not', meant: OTHER_SAID.hush },
  { need: 'umbrella', words: ['懂得'], short: 'l3s51_umbrella', full: 'l3s51_umbrella_not', meant: OTHER_SAID.umbrella },
];
const GUESTS: Row = {
  welcome: one(0, 'cpwelcome', 'Xách túi bước vào, pháo giấy bay đầy: 受到了大家的欢迎.', 'Somebody comes in with a bag, and confetti flies: 受到了大家的欢迎.', .92),
  alone: one(1, 'cpalone', 'Đây là người đứng một mình. Không ai nhắc tới người này.', 'This is somebody all alone. Nobody spoke of them.', .95),
  rest: one(2, 'cprest', 'Một người có mặt, ba chỗ chỉ còn nét đứt: 其他人呢？', 'One is there, and three are only dotted lines: 其他人呢？', .92),
  star: one(3, 'cpstar', 'Đứng trên bục, hoa với tiếng reo: 很受欢迎.', 'Up on a stand, with flowers and cheers: 很受欢迎.', .92),
};
const GUEST_CALLS: Call[] = [
  { need: 'rest', words: ['其他'], short: 'l3s51_rest', full: 'l3s51_rest_not', meant: V('其他人呢: những người KHÁC đâu.', '其他人呢: where are the OTHERS.') },
  { need: 'star', words: ['受'], short: 'l3s51_star', full: 'l3s51_star_not', meant: V('他很受欢迎: anh ấy rất ĐƯỢC yêu thích.', '他很受欢迎: he is very popular, he GETS a warm welcome.') },
  { need: 'welcome', words: ['受到'], short: 'l3s51_welcome', full: 'l3s51_welcome_not', meant: V('我受到了大家的欢迎: mình ĐƯỢC mọi người chào đón.', '我受到了大家的欢迎: I RECEIVED a welcome from everybody.') },
];

/** Which of the two captions has been read, and who has had their say. Both captions are kept in the save. */
const CAPTIONS = 'two_captions';
let first = false, second = false, heard = false;
const micStep = (): Step => tryOut({
  next: 'l3s51b_teach2', line: 'l3s51_voice', name: () => LIN, label: V('Hai dòng, một tấm ảnh', 'Two lines, one picture'),
  say: V('Cùng một tấm ảnh, hai dòng chữ. Đặt dòng ĐỎ dưới ảnh trước, rồi dòng XANH, xem ai buồn ai vui. Sau đó đưa micro cho người chưa được hỏi!', 'One picture, two lines. Put the RED line under it first, then the GREEN one, and see who is hurt and who is glad. Then hand the microphone to the one nobody has asked!'),
  after: V('“Mình đứng ngay ở mép ảnh mà!” Cả hai dòng đều được giữ lại, và lời của bạn ấy nằm ngay cạnh.', '“I was right there, at the edge!” Both lines are kept, and what the third one said now stands beside them.'),
  start: () => { first = second = heard = false; delete save.at[CAPTIONS]; }, from: 4.35,
  lay: () => {
    show(second ? 'cppartytwo' : 'cpparty', 0, -3.6, 1.1); show('cpplatea', -2.7, .2, .96); show('cpplateb', -.88, .2, .96); show('cpmic', .95, .2, .8); show(heard ? 'cppartyglad' : first && !second ? 'cppartysad' : 'cpalone', 2.75, .1, .74);
    lin(-4.5, -1.3, { r: .5, mood: heard ? 'cheer' : '' }); it(4.5, -1.4, { r: -.5, mood: heard ? 'cheer' : first && !second ? 'sad' : '' });
  },
  trials: [
    { id: 'red', x: -2.9, z: 1.9, y: 2.2, button: V('Đặt dòng 大家都在', 'Use the line 大家都在'), right: () => !first, act: () => { if (first) return second ? V('Dòng đỏ đã đọc rồi. Giờ là lúc để người khác nói!', 'The red line has been read. Now let somebody else speak!') : V('Dòng đỏ đang ở dưới ảnh đấy. Người bên phải vẫn buồn thiu.', 'The red line is under the picture already. And the one on the right is still hurt.'); first = true; return V('大家都在: mọi người đều có mặt. Ba người trong ảnh cười, còn người đứng bên phải thì rơm rớm. Sao thế nhỉ? Thử dòng xanh xem!', '大家都在: everybody is here. The three in the picture smile, but there are tears on the right. Why? Try the green line!'); } },
    { id: 'green', x: -.98, z: 1.9, y: 2.2, button: V('Đặt dòng 还有别人', 'Use the line 还有别人'), right: () => first && !second, act: () => { if (!first) return V('Dòng xanh để sau: đọc dòng đỏ đã, xem nó làm ai buồn.', 'The green one comes later: read the red line first, and see whom it hurts.'); if (second) return V('Dòng xanh ở dưới ảnh rồi: còn có người khác. Vậy người ấy là ai? Hỏi đi!', 'The green line is there already: there is somebody else. But who? Go and ask!'); second = true; return V('还有别人: còn có người khác. Nhìn kỹ mép phải tấm ảnh: một nửa khuôn mặt! Bây giờ ai cần được nói?', '还有别人: there is somebody else. Look at the right edge of the picture: half a face! So who needs to speak now?'); } },
    { id: 'press', x: .98, z: 1.9, y: 2.2, button: V('Tự nói vào micro', 'Speak yourself'), right: () => false, act: () => second ? V('Bát Giới giật micro, kể một mạch về cái bánh sinh nhật. Không ai hỏi hắn cả!', 'Pigsy grabs the microphone, and talks at length about the birthday cake. Nobody asked him!') : V('Bát Giới hát một bài vào micro. Hay đấy, nhưng hai dòng chữ kia đã đọc xong chưa?', 'Pigsy sings a song into it. Very nice, but have both lines been read yet?') },
    { id: 'edge', x: 2.9, z: 1.9, y: 2.9, button: V('Đưa micro cho bạn này', 'Hand over the microphone'), right: () => second, act: () => { if (!second) return first ? V('Bạn ấy lắc đầu, chưa nói nên lời. Thử đổi dòng chữ dưới ảnh trước đã.', 'A shake of the head, and not a word yet. Try the other line under the picture first.') : V('Bạn ấy còn chưa thấy tấm ảnh. Đặt một dòng chữ vào dưới ảnh đã!', 'They have not even seen the picture yet. Put a line under it first!'); heard = true; save.at[CAPTIONS] = 'both'; store(); return null; } },
  ],
});

let turnB = 0;
const B = scenes(() => turnB, () => { turnB++; }, ['cpumbrella', 'cpcrowd', 'cpwelcome'], ['cpasleep', 'cpalone', 'cpleaving']);
const OTHER_ASKS: Errand[] = [
  { slots: [['他', '她'], ['不想', '懂得'], ['照顾自己', '照顾别人']], want: ['她', '懂得', '照顾别人'], about: ['她', '懂得', '照顾', '别人'], line: lineOf('l3s51_umbrella'), does: B.act,
    say: V('Mưa to, có cô bé nhường cả cái ô. Viết lời cho ảnh: CÔ ẤY BIẾT CHĂM SÓC NGƯỜI KHÁC!', 'It pours, and a girl gives up her umbrella. Write the line: SHE KNOWS HOW TO LOOK AFTER OTHERS!'), said: V('Cô bé cười, tóc ướt nhẹp! Rồi cửa mở, người ta ùa vào trú mưa.', 'She laughs, with dripping hair! Then the door opens, and everybody comes in out of the rain.'),
    gag: got => told(got.join(''), `${{ 他: 'Anh ấy', 她: 'Cô ấy' }[got[0]]} ${{ 不想: 'không muốn', 懂得: 'biết' }[got[1]]} chăm sóc ${{ 照顾自己: 'bản thân', 照顾别人: 'người khác' }[got[2]]}.`, `${{ 他: 'He', 她: 'She' }[got[0]]} ${{ 不想: 'doesn’t want to', 懂得: 'knows how to' }[got[1]]} look after ${got[2] === '照顾自己' ? got[0] === '他' ? 'himself' : 'herself' : 'others'}.`, [
      V('Bát Giới tưởng khen mình, cúi chào lia lịa. CÔ ẤY là 她.', 'Pigsy thinks it is about him, and bows left and right. SHE is 她.'), V('Cô bé tròn mắt, tay vẫn giữ chặt cái ô. BIẾT cách làm là 懂得!', 'The girl stares at you, and still holds up the umbrella. To KNOW HOW is 懂得!'), V('Thế thì cái ô đang che cho ai kia? NGƯỜI KHÁC là 别人.', 'Then whom is the umbrella for? OTHERS is 别人.')], got, ['她', '懂得', '照顾别人']) },
  { slots: [['那里', '这里'], ['没有', '有'], ['别人', '好多人']], want: ['这里', '有', '好多人'], about: ['这里', '有', '好多'], line: lineOf('l3s51_crowd'), does: B.act,
    say: V('Xưởng in chật ních, Sa Tăng phải đứng một chân. Nói: Ở ĐÂY CÓ RẤT NHIỀU NGƯỜI!', 'The print room is packed, and Sandy has to stand on one leg. Say: THERE ARE A LOT OF PEOPLE HERE!'), said: V('Ai cũng dịch vào một chút! Người tới sau cùng còn đứng ngoài cửa, ngại không dám vào.', 'Everybody moves up a little! The last one to come stands at the door, too shy to come in.'),
    gag: got => told(got.join(''), `${{ 那里: 'Ở kia', 这里: 'Ở đây' }[got[0]]} ${{ 没有: 'không có', 有: 'có' }[got[1]]} ${{ 别人: 'người khác', 好多人: 'nhiều người' }[got[2]]}.`, got[1] === '没有' ? `There ${{ 别人: 'is nobody else', 好多人: 'are not many people' }[got[2]]} ${{ 那里: 'there', 这里: 'here' }[got[0]]}.` : `There ${{ 别人: 'is somebody else', 好多人: 'are a lot of people' }[got[2]]} ${{ 那里: 'there', 这里: 'here' }[got[0]]}.`, [
      V('Cả đám đông rủ nhau chạy ra ngoài xem. Ở ĐÂY là 这里.', 'The whole crowd runs outside to have a look. HERE is 这里.'), V('Sa Tăng nhìn bạn, chân vẫn co: thế đây là gì? CÓ là 有!', 'Sandy looks at you, still on one leg: and what is this, then? THERE IS is 有!'), V('Một người thì đâu có chật thế này! RẤT NHIỀU là 好多.', 'One more person would not make it this tight! A LOT OF is 好多.')], got, ['这里', '有', '好多人']) },
  { slots: [['他', '我'], ['忘记了', '受到了'], ['老师的欢迎', '大家的欢迎']], want: ['我', '受到了', '大家的欢迎'], about: ['我', '受到', '大家', '欢迎'], line: lineOf('l3s51_welcome'), does: B.act,
    say: V('Người tới sau cùng được cả phòng vỗ tay. Nói hộ bạn ấy: MÌNH ĐƯỢC MỌI NGƯỜI CHÀO ĐÓN!', 'The whole room claps for the last one to come. Say it for them: I WAS WELCOMED BY EVERYBODY!'),
    gag: got => told(got.join(''), `${{ 他: 'Anh ấy', 我: 'Mình' }[got[0]]} ${{ 忘记了: 'quên mất', 受到了: 'nhận được' }[got[1]]} sự chào đón của ${{ 老师的欢迎: 'thầy cô', 大家的欢迎: 'mọi người' }[got[2]]}.`, `${{ 他: 'He', 我: 'I' }[got[0]]} ${{ 忘记了: 'forgot', 受到了: 'received' }[got[1]]} the ${{ 老师的欢迎: 'teacher’s', 大家的欢迎: 'warm' }[got[2]]} welcome${got[2] === '大家的欢迎' ? ' of everybody' : ''}.`, [
      V('Bạn ấy ngoái lại sau lưng: anh ấy nào? MÌNH là 我.', 'They look over their shoulder: who is he? I is 我.'), V('Tiếng vỗ tay ngưng bặt. NHẬN ĐƯỢC là 受到!', 'The clapping stops dead. To RECEIVE it is 受到!'), V('Chỉ có mỗi thầy cô vỗ tay thôi sao? MỌI NGƯỜI là 大家.', 'Was it only the teacher who clapped? EVERYBODY is 大家.')], got, ['我', '受到了', '大家的欢迎']) },
];

const TWO: Record<string, Step> = {
  l3s51b_intro: room(halves(tell({
    who: 'villager', name: its, line: () => 'l3s51_rest', next: 'l3s51b_teach1', watch: ROOM,
    enter: () => { fresh(); show('cpparty', -2.2, -4, .95); it(.6, -2.6, { r: -.1, mood: 'sad' }); lin(2.3, -2.6, { r: -.3 }); place(4.9, .7); },
    text: () => V(`Đây là tấm ảnh sinh nhật, và dòng chữ của ${itsName()}: “mọi người đều ở đây”. Cô Lâm hỏi khẽ: “Thế trong ảnh có bạn không?” Nó nhìn thật lâu, rồi lắc đầu. Vậy còn thiếu những ai nữa?`, `This is the birthday picture, with ${itsName()}’s line: “we are all here”. Lin asks softly: “And are you in it?” It looks for a long time, and shakes its head. Then who else is missing?`),
  }))),
  l3s51b_teach1: room(teach({
    who: 'sandy', next: 'l3s51b_read',
    list: [
      { ch: '懂', word: '懂得', only: PARTS.懂, say: V('Trái tim 忄 ở bên trái: hiểu bằng cả tấm lòng, BIẾT cách làm!', 'A heart, 忄, on the left: to understand with the heart, to KNOW HOW!'), does: alone('cpumbrella') },
      { ch: '多', word: '好多', say: V('好 ở đây là “rất” + 多 nhiều: RẤT NHIỀU!', '好 means “quite” here + 多 many: A LOT!'), does: alone('cpcrowd') },
      { ch: '别', word: '别人', say: V('别 khác + 人 người: NGƯỜI KHÁC!', '别 other + 人 a person: OTHER PEOPLE!'), does: alone('cphush') },
      { ch: '的', word: '别的', say: V('别 khác + 的: cái KHÁC, thứ khác!', '别 other + 的: something ELSE!'), does: alone('cpmore') },
    ],
    after: V('懂得 là biết cách, 好多 là rất nhiều, 别人 là người khác, 别的 là cái khác.', '懂得 is to know how, 好多 a lot, 别人 other people, 别的 something else.'),
  })),
  l3s51b_read: room(readTo({
    who: 'sandy', name: V('Lời dưới ảnh', 'The line under a picture'), label: V('Đọc rồi tới đúng ảnh', 'Read and go there'), button: V('Ảnh này', 'This one'), words: ['懂得', '好多', '别人', '别的'], row: OTHERS, next: 'l3s51b_hear1',
    say: V('Bốn tấm ảnh vừa rửa xong, dòng chữ còn ướt. Mỗi dòng nói về ảnh nào?', 'Four fresh prints, and the lines are still wet. Which picture does each one speak of?'),
    after: V('Dòng nào ảnh nấy! Khách bắt đầu bàn tán.', 'Every line has its picture! And the visitors begin to talk.'),
    notices: [
      { line: 'l3s51_hush', words: ['别人'], need: 'hush', meant: OTHER_SAID.hush, said: V('Đúng người nhường micro! Dòng tiếp theo.', 'The one who lets others speak! Next line.') },
      { line: 'l3s51_crowd', words: ['好多'], need: 'crowd', meant: OTHER_SAID.crowd, said: V('Đúng đám đông! Dòng tiếp theo.', 'The crowd! Next line.') },
      { line: 'l3s51_umbrella', words: ['懂得'], need: 'umbrella', meant: OTHER_SAID.umbrella, said: V('Đúng cô bé che ô! Còn một dòng.', 'The girl with the umbrella! One left.') },
      { line: 'l3s51_more', words: ['别的'], need: 'more', meant: OTHER_SAID.more, said: V('', '') },
    ],
  })),
  l3s51b_hear1: room(hearFour({
    row: OTHERS, calls: OTHER_CALLS, next: 'l3s51b_ink1', name: () => SOMEBODY, stand: () => {},
    label: V('Nghe rồi tìm đúng ảnh', 'Listen and find it'), button: V('Ảnh này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Khách xem ảnh và nói nhỏ với nhau. Nghe rồi tới đúng ảnh!', 'The visitors look at the pictures and whisper. Listen, and go to the right one!'),
    after: V('Tai bạn thính thật: nói thầm cũng nghe ra!', 'What ears you have: not even a whisper escapes you!'),
  })),
  l3s51b_ink1: room(mend({
    who: 'tripitaka', words: ['懂得', '好多', '别人', '别的'], trace: true, hide: true, next: 'l3s51b_mic',
    get only() { return { 懂: PARTS.懂 }; },
    holes: [
      { hz: '懂得照顾别人', at: 0, caption: V('biết chăm sóc người khác', 'knows how to look after others'), line: '懂得' },
      { hz: '有好多人', at: 2, caption: V('có rất nhiều người', 'there are a lot of people'), line: '好多' },
      { hz: '请听别人说', at: 2, caption: V('hãy nghe người khác nói', 'please listen to others'), line: '别人' },
      { hz: '还有别的吗', at: 3, caption: V('còn gì khác không', 'is there anything else'), line: '别的' },
    ],
    say: i => [V('Giọt mưa rơi trúng mấy tờ in! “Biết chăm sóc người khác”: 懂.', 'Rain has dripped on the prints! “Knows how to look after others”: 懂.'), V('“Có rất nhiều người”: 多.', '“There are a lot of people”: 多.'), V('“Hãy nghe người khác nói”: 别.', '“Please listen to others”: 别.'), V('“Còn gì khác không”: 的.', '“Is there anything else”: 的.')][i],
    after: V('Mấy dòng chữ khô rồi. Giờ thử hai dòng dưới cùng một tấm ảnh!', 'The lines are dry again. Now try two of them under the same picture!'),
  })),
  l3s51b_mic: room(micStep()),
  l3s51b_teach2: room(teach({
    who: 'tripitaka', next: 'l3s51b_signs',
    list: [
      { ch: '其', word: '其他', say: V('其 vốn là cái sàng, nay chỉ phần còn lại. 其他: NHỮNG cái KHÁC!', '其 was once a sieve, and now means what is left. 其他: the OTHERS!'), does: alone('cprest') },
      { ch: '受', word: '受', say: V('Bàn tay trên 爫 trao, bàn tay dưới 又 đón lấy: NHẬN, CHỊU!', 'A hand above, 爫, gives, and a hand below, 又, takes: to RECEIVE, to BEAR!'), does: alone('cpstar') },
      { ch: '到', word: '受到', say: V('受 nhận + 到 tới nơi: tới tay rồi, NHẬN ĐƯỢC!', '受 to receive + 到 to arrive: it has reached you, to have RECEIVED!'), does: alone('cpwelcome') },
    ],
    after: V('其他 là những người, những thứ khác; 受 là được, chịu; 受到 là nhận được.', '其他 is the others, 受 to get or to bear, 受到 to receive.'),
  })),
  l3s51b_signs: room(impostor({
    who: 'sandy', words: ['其他', '受', '受到'], next: 'l3s51b_hear2',
    say: V('Bát Giới lại lẻn vào máy in. Dòng nào sai so với ảnh?', 'Pigsy has been at the press again. Which line does not fit its picture?'),
    after: V('Ảnh nào lời nấy! Giờ nghe khách kể.', 'Every picture has its own line! Now listen to the visitors.'),
    rounds: [
      { said: V('Đúng! Còn ba chỗ trống: 其他人呢, chứ đâu phải mọi người đủ cả! Thêm lượt nữa.', 'Right! Three places are empty: it is 其他人呢, and not everybody at all! Once more.'), stands: [
        { hz: '很受欢迎', under: thing('cpstar', .85), no: V('Hoa với tiếng reo: 很受欢迎 đúng rồi.', 'Flowers and cheers: 很受欢迎 is right.'), words: ['受'] },
        { hz: '都来了', under: thing('cprest', .85), lies: true, truth: '其他人呢', words: ['其他'] },
        { hz: '受到欢迎', under: thing('cpwelcome', .85), no: V('Vừa bước vào đã được chào đón: 受到欢迎 đúng rồi.', 'Welcomed at the door: 受到欢迎 is right.'), words: ['受到'] },
      ] },
      { said: V('Đúng! Hoa ngập tay thế kia thì là 很受欢迎! Lượt cuối.', 'Right! With an armful of flowers, it is 很受欢迎! Last one.'), stands: [
        { hz: '不受欢迎', under: thing('cpstar', .85), lies: true, truth: '很受欢迎', words: ['受'] },
        { hz: '受到大家欢迎', under: thing('cpwelcome', .85), no: V('Vừa bước vào đã được chào đón: 受到大家欢迎 đúng rồi.', 'Welcomed at the door by everybody: 受到大家欢迎 is right.'), words: ['受到'] },
        { hz: '其他人呢', under: thing('cprest', .85), no: V('Ba chỗ chỉ còn nét đứt: 其他人呢 đúng rồi.', 'Three are only dotted lines: 其他人呢 is right.'), words: ['其他'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '其他人', under: thing('cprest', .85), no: V('Ba chỗ chỉ còn nét đứt: 其他人 đúng rồi.', 'Three are only dotted lines: 其他人 is right.'), words: ['其他'] },
        { hz: '受欢迎', under: thing('cpstar', .85), no: V('Hoa với tiếng reo: 受欢迎 đúng rồi.', 'Flowers and cheers: 受欢迎 is right.'), words: ['受'] },
        { hz: '没受到欢迎', under: thing('cpwelcome', .85), lies: true, truth: '受到欢迎', words: ['受到'] },
      ] },
    ],
  })),
  l3s51b_hear2: room(hearFour({
    row: GUESTS, calls: GUEST_CALLS, next: 'l3s51b_say', name: () => SOMEBODY, stand: () => {},
    label: V('Nghe rồi tìm đúng ảnh', 'Listen and find it'), button: V('Ảnh này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Mỗi người kể về một bữa tiệc khác nhau. Nghe rồi tới đúng ảnh!', 'Everybody remembers a party of their own. Listen, and go to the right picture!'),
    after: V('Đúng cả ba! Mỗi người nhớ một kiểu, và ai cũng đúng phần mình.', 'All three! Each remembers it their own way, and each is right.'),
  })),
  l3s51b_say: room(counted(() => { turnB = 0; }, errands(beside(B.ask), {
    who: 'wukong', words: ['她', '懂得', '照顾', '别人', '这里', '有', '好多', '我', '受到', '大家', '欢迎'], whole: true, next: 'l3s51b_ink2',
    after: V('Ba dòng chữ mới, và lần này không ai bị bỏ quên!', 'Three new lines, and this time nobody is left out!'), rounds: OTHER_ASKS,
  }))),
  l3s51b_ink2: room(mend({
    who: 'tripitaka', words: ['其他', '受', '受到'], hide: true, next: 'l3s51b_pig',
    holes: [
      { hz: '他很受欢迎', at: 2, caption: V('anh ấy rất được yêu thích', 'he is very popular'), line: '受' },
      { hz: '其他人呢', at: 0, caption: V('những người khác đâu', 'where are the others'), line: '其他' },
      { hz: '我受到了欢迎', at: 2, caption: V('mình được chào đón', 'I received a welcome'), line: '受到' },
    ],
    say: i => [V('Viết tiếp lời cho ảnh, từ trí nhớ! “Anh ấy rất được yêu thích”: 受.', 'More lines for the pictures, from memory! “He is very popular”: 受.'), V('“Những người khác đâu”: 其.', '“Where are the others”: 其.'), V('“Mình được chào đón”: 到.', '“I received a welcome”: 到.')][i],
    after: V('Cô Lâm cất cả hai dòng chữ cũ vào phong bì: không bỏ dòng nào.', 'Lin puts both of the old lines into an envelope: neither is thrown away.'),
  })),
  l3s51b_pig: room(readable(lies({
    words: ['好多', '别的', '受', '其他'], next: 'l3s51b_end',
    say: V('Lượt hai: Bát Giới làm biên tập viên! Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: Pigsy is the editor! If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới sửa xong, trên giấy còn đúng một vết mỡ.', 'When Pigsy has finished editing, there is one large grease spot left.'),
    rounds: [
      { line: lineOf('l3s51_more'), honest: true, words: ['别的'], no: V('Một chỗ trống và dấu hỏi trên khay: 还有别的吗 là đúng!', 'An empty place on the tray and a question mark: 还有别的吗 is true!'), scene: () => show('cpmore', 1.4, .1) },
      { line: lineOf('l3s51_crowd'), honest: false, words: ['好多'], no: V('Chỉ có đúng một người: đâu phải 好多人!', 'There is exactly one person: not 好多人 at all!'), scene: () => show('cpalone', 1.4, .1) },
      { line: lineOf('l3s51_star'), honest: false, words: ['受'], no: V('Ai cũng bịt tai lại thế kia: đâu có 受欢迎!', 'They all cover their ears: this is not 受欢迎!'), scene: () => show('cpsquawk', 1.4, .1) },
      { line: lineOf('l3s51_rest'), honest: true, words: ['其他'], no: V('Ba chỗ chỉ còn nét đứt: 其他人呢 là đúng!', 'Three are only dotted lines: 其他人呢 is true!'), scene: () => show('cprest', 1.4, .1) },
    ],
  }))),
  l3s51b_end: room({
    who: 'wukong', read: true, apart: true, next: 'l3s51c_intro', watch: () => ROOM, card: () => wonCard(PRESS_B, g),
    enter: () => { show('cppartytwo', -2, -4, .9); it(.6, -2.7, { r: -.1, mood: 'cheer' }); lin(2.3, -2.6, { r: -.3, mood: 'cheer' }); place(4.9, .6); tomorrow(...PRESS_B); sfx.win(); },
    say: V('Hai dòng chữ, hai cách nhìn, đều được giữ lại. Có dòng nào nói được cả hai điều không? Nghỉ ở đây hay thử máy in?', 'Two lines, two ways to see it, and both are kept. Could one line say both things? Rest here, or try the press?'),
  }),
};

// ---- Chapter 51C: Both things are true ------------------------------------------------------------------------------------------------------
const CHANGES: Row = {
  differ: one(0, 'cpdiffer', 'Hai tờ giấy như nhau, chữ thì khác: 不同.', 'Two sheets alike, but not the words on them: 不同.', .95),
  sunny: one(1, 'cpsunny', 'Đây là cuộc đua giữa trời nắng. Không ai nhắc tới nó.', 'This is a race in the sunshine. Nobody spoke of it.', .92),
  storm: one(2, 'cpstorm', 'Mưa trút xuống đường chạy: 天气影响了比赛.', 'Rain pours on the track: 天气影响了比赛.', .92),
  twins: one(3, 'cptwins', 'Hai tấm vé y hệt, có dấu bằng: 一样.', 'Two tickets just alike, with an equals sign: 一样.', .95),
};
const CHANGE_CALLS: Call[] = [
  { need: 'storm', words: ['影响'], short: 'l3s51_storm', full: 'l3s51_storm_not', meant: V('天气影响了比赛: thời tiết ẢNH HƯỞNG tới trận đấu.', '天气影响了比赛: the weather AFFECTED the race.') },
  { need: 'twins', words: ['一样'], short: 'l3s51_twins', full: 'l3s51_twins_not', meant: V('我们的票一样: vé của bọn mình GIỐNG NHAU.', '我们的票一样: our tickets are THE SAME.') },
  { need: 'differ', words: ['不同'], short: 'l3s51_differ', full: 'l3s51_differ_not', meant: V('上面的字不同: chữ ở trên KHÁC NHAU.', '上面的字不同: the words on them are DIFFERENT.') },
];
const DOUBLES: Row = {
  again: one(0, 'cpagain', 'Hôm qua mưa, hôm nay lại mưa: 又下雨了.', 'Rain yesterday, and rain today: 又下雨了.', .9),
  prize: one(1, 'cpprize', 'Hát được ba sao, có cả cúp: 会唱歌，而且唱得很好.', 'Three stars and a cup for the song: 会唱歌，而且唱得很好.', .92),
  squawk: one(2, 'cpsquawk', 'Hát mà ai cũng bịt tai. Không ai nhắc tới người này.', 'A song that makes everybody cover their ears. Nobody spoke of it.', .92),
  both: one(3, 'cpboth', 'Vừa có nốt nhạc vừa có váy xoay: 不但会唱歌，还会跳舞.', 'Notes in the air, and a skirt that twirls: 不但会唱歌，还会跳舞.', .92),
};
const DOUBLE_SAID = {
  both: V('Câu này là 她不但会唱歌，还会跳舞: KHÔNG NHỮNG biết hát mà còn biết múa.', 'It says 她不但会唱歌，还会跳舞: she can NOT ONLY sing but also dance.'), prize: V('Câu này là 她会唱歌，而且唱得很好: biết hát, HƠN NỮA còn hát rất hay.', 'It says 她会唱歌，而且唱得很好: she can sing, AND sings very well.'), again: V('Câu này là 今天又下雨了: hôm nay LẠI mưa.', 'It says 今天又下雨了: it rains AGAIN today.'),
};
const DOUBLE_CALLS: Call[] = [
  { need: 'prize', words: ['而且'], short: 'l3s51_prize', full: 'l3s51_prize_not', meant: DOUBLE_SAID.prize },
  { need: 'again', words: ['又'], short: 'l3s51_again', full: 'l3s51_again_not', meant: DOUBLE_SAID.again },
  { need: 'both', words: ['不但'], short: 'l3s51_both', full: 'l3s51_both_not', meant: DOUBLE_SAID.both },
];

/** How much of the line is set: nothing, 不但, 而且 too, printed. The new caption is kept in the save. */
const DRAFT = 'new_caption';
let type = 0;
const pressStep = (): Step => tryOut({
  next: 'l3s51c_pig', line: 'l3s51_printed', name: () => LIN, label: V('In một dòng nói được cả hai', 'Print a line that says both'),
  say: V('Dòng chữ có hai chỗ trống. Sau 不但 là điều đến trước: gặp là nhận ra. Sau 而且 là điều còn hơn thế: nhớ cả tên! Xếp chữ xong thì kéo cần.', 'The line has two gaps. After 不但 goes what comes first: a face that you know. After 而且 goes even more: the name as well! Set the type, then pull the lever.'),
  after: V('我不但认得你，而且还记得你的名字! Cô Lâm đọc đi đọc lại, rồi đặt bên cạnh một tờ giấy trắng.', '我不但认得你，而且还记得你的名字! Lin reads it again and again, and then lays a blank sheet beside it.'),
  start: () => { type = 0; delete save.at[DRAFT]; }, from: 4.35,
  lay: () => { show((['cppress', 'cppressone', 'cppresstwo', 'cppressdone'] as const)[type], 0, -3.4, .92); show('cpblot', -2.6, .4, .92); show('cpname', -.87, .4, .92); show('cpface', .87, .4, .92); show('cplever', 2.6, .4, .85); lin(-4.5, -1.2, { r: .5, mood: type === 3 ? 'cheer' : '' }); it(4.5, -1.2, { r: -.5, mood: type === 3 ? 'cheer' : 'wave' }); },
  trials: [
    { id: 'blot', x: -2.9, z: 2, y: 2.2, button: V('Xếp 不认识你', 'Set 不认识你'), right: () => false, act: () => type ? V('Vừa nhận ra vừa không quen? Máy in ho sặc sụa, nhả chữ ra. Hai điều phải cùng đúng được!', 'To recognise somebody, and not to know them? The press coughs, and spits it out. Both things have to be true together!') : V(`${itsName()} rơm rớm. Không quen thì còn “hơn nữa” gì được! Chọn một điều vui đi.`, `${itsName()} is close to tears. If you do not know somebody, what more is there to say? Choose something kinder.`) },
    { id: 'name', x: -.98, z: 2, y: 2.2, button: V('Xếp 记得你的名字', 'Set 记得你的名字'), right: () => type === 1, act: () => { if (type === 0) return V('Nhớ cả tên là điều LỚN HƠN, để dành cho chỗ sau 而且. Trước đó là gì?', 'To remember the name is the BIGGER thing: keep it for the gap after 而且. What comes before it?'); if (type === 2) return V('Chữ này nằm trong máy rồi. Kéo cần đi!', 'That one is in the press already. Pull the lever!'); type = 2; return V('而且还记得你的名字! Hai điều cùng đúng, điều sau hơn điều trước. Kéo cần thôi!', '而且还记得你的名字! Both are true, and the second goes further than the first. Now pull the lever!'); } },
    { id: 'face', x: .98, z: 2, y: 2.2, button: V('Xếp 认得你', 'Set 认得你'), right: () => type === 0, act: () => { if (type) return V('认得你 đã ở sau 不但 rồi. In hai lần thì thành nói lắp!', '认得你 is already there, after 不但. Print it twice, and the line will stutter!'); type = 1; return V('我不但认得你… Câu còn lửng lơ, ai cũng nghển cổ chờ. Còn gì hơn thế nữa?', '我不但认得你… The line hangs in the air, and everybody leans forward. What is more than that?'); } },
    { id: 'lever', x: 2.9, z: 2, y: 2.4, button: V('Kéo cần', 'Pull the lever'), right: () => type === 2, act: () => { if (type < 2) return type ? V('Rầm! Tờ giấy chỉ có nửa câu: “Mình không chỉ nhận ra bạn…” Rồi sao nữa?', 'Clunk! Half a sentence: “I not only recognise you…” And then?') : V('Rầm! Một tờ giấy trắng tinh rơi ra. Xếp chữ vào đã!', 'Clunk! Out falls a perfectly blank sheet. Set some type first!'); type = 3; save.at[DRAFT] = 'both'; store(); return null; } },
  ],
});

let turnC = 0;
const D = scenes(() => turnC, () => { turnC++; }, ['cpstorm', 'cptwins', 'cpagain'], ['cpsunny', 'cpdiffer', 'cpsunny']);
const CHANGE_ASKS: Errand[] = [
  { slots: [['音乐', '天气'], ['没影响', '影响了'], ['考试', '比赛']], want: ['天气', '影响了', '比赛'], about: ['天气', '影响', '比赛'], line: lineOf('l3s51_storm'), does: D.act,
    say: V('Đường chạy ngập nước, ai cũng ướt sũng. Viết lời: THỜI TIẾT ẢNH HƯỞNG TỚI TRẬN ĐẤU!', 'The track is under water, and the runners are soaked. Write it: THE WEATHER AFFECTED THE RACE!'), said: V('Mọi người vỗ tay cho cả người về bét! Rồi hai đứa trẻ khoe vé.', 'Everybody claps, even for the last one in! Then two children show off their tickets.'),
    gag: got => told(got.join(''), `${{ 音乐: 'Âm nhạc', 天气: 'Thời tiết' }[got[0]]} ${{ 没影响: 'không ảnh hưởng', 影响了: 'ảnh hưởng' }[got[1]]} tới ${{ 考试: 'kỳ thi', 比赛: 'trận đấu' }[got[2]]}.`, `The ${{ 音乐: 'music', 天气: 'weather' }[got[0]]} ${{ 没影响: 'did not affect', 影响了: 'affected' }[got[1]]} the ${{ 考试: 'exam', 比赛: 'race' }[got[2]]}.`, [
      V('Ban nhạc giơ cái trống đầy nước mưa lên: tại chúng tôi á? THỜI TIẾT là 天气.', 'The band holds up a drum full of rain: is it our fault? The WEATHER is 天气.'), V('Một chiếc giày trôi ngang qua. Không ảnh hưởng thật sao? ĐÃ ẢNH HƯỞNG là 影响了!', 'A shoe floats past. Did it really make no difference? It DID AFFECT it: 影响了!'), V('Cả lớp giật mình: hôm nay có thi á? TRẬN ĐẤU là 比赛.', 'The whole class jumps: is there an exam today? The RACE is 比赛.')], got, ['天气', '影响了', '比赛']) },
  { slots: [['他们的', '我们的'], ['衣服', '票'], ['不同', '一样']], want: ['我们的', '票', '一样'], about: ['我们', '票', '一样'], line: lineOf('l3s51_twins'), does: D.act,
    say: V('Hai đứa trẻ giơ vé sát vào nhau, reo lên. Nói hộ: VÉ CỦA BỌN MÌNH GIỐNG NHAU!', 'The two children hold their tickets side by side, and shout. Say it for them: OUR TICKETS ARE THE SAME!'), said: V('Cùng số ghế luôn, thế thì ngồi chung! Bên ngoài trời lại tối sầm.', 'Even the seat is the same, so they will have to share! And outside it grows dark once more.'),
    gag: got => told(got.join(''), `${{ 衣服: 'Quần áo', 票: 'Vé' }[got[1]]} của ${{ 他们的: 'họ', 我们的: 'bọn mình' }[got[0]]} ${{ 不同: 'khác nhau', 一样: 'giống nhau' }[got[2]]}.`, `${{ 他们的: 'Their', 我们的: 'Our' }[got[0]]} ${{ 衣服: 'clothes', 票: 'tickets' }[got[1]]} are ${{ 不同: 'different', 一样: 'the same' }[got[2]]}.`, [
      V('Hai đứa trẻ nhìn sang bàn bên: của họ cơ à? CỦA BỌN MÌNH là 我们的.', 'The children look at the next table: theirs? OUR is 我们的.'), V('Một đứa mặc áo mưa, một đứa mặc áo ngủ. VÉ là 票!', 'One of them wears a raincoat, and the other pyjamas. A TICKET is 票!'), V('Chúng soi đi soi lại, tìm mãi không ra chỗ khác. GIỐNG NHAU là 一样.', 'They look again and again, and cannot find a difference. THE SAME is 一样.')], got, ['我们的', '票', '一样']) },
  { slots: [['昨天', '今天'], ['也', '又'], ['下雪了', '下雨了']], want: ['今天', '又', '下雨了'], about: ['今天', '又', '下雨'], line: lineOf('l3s51_again'), does: D.act,
    say: V('Áo hôm qua còn chưa khô. Thở dài một cái: HÔM NAY LẠI MƯA RỒI!', 'Yesterday’s coats are not even dry. Give a sigh: IT IS RAINING AGAIN TODAY!'),
    gag: got => told(got.join(''), `${{ 昨天: 'Hôm qua', 今天: 'Hôm nay' }[got[0]]} ${{ 也: 'cũng', 又: 'lại' }[got[1]]} ${{ 下雪了: 'có tuyết', 下雨了: 'mưa' }[got[2]]} rồi.`, `It ${{ 下雪了: 'snowed', 下雨了: 'rained' }[got[2]]} ${{ 昨天: 'yesterday', 今天: 'today' }[got[0]]} ${{ 也: 'too', 又: 'again' }[got[1]]}.`, [
      V('Hôm qua thì biết rồi, nhưng tiếng lộp độp này là bây giờ mà! HÔM NAY là 今天.', 'Yes, we know about yesterday, but that patter is now! TODAY is 今天.'), V('“Cũng” thì cũng được, nhưng việc lặp LẠI lần nữa thì dùng 又!', 'It is true “too”, but for what happens once MORE, use 又!'), V('Bát Giới chạy ra đắp người tuyết, và về với một xô nước. MƯA là 下雨.', 'Pigsy runs out to build a snowman, and comes back with a bucket of water. RAIN is 下雨.')], got, ['今天', '又', '下雨了']) },
];

const THREE: Record<string, Step> = {
  l3s51c_intro: room(halves(tell({
    who: 'villager', name: () => LIN, line: () => 'l3s51_differ', next: 'l3s51c_teach1', watch: ROOM,
    enter: () => { fresh(); show('cppress', -2.4, -4, .72); it(.7, -2.6, { r: -.1 }); lin(2.3, -2.6, { r: -.3, mood: 'wave' }); place(4.9, .7); },
    text: () => V('Cùng một tấm ảnh, đổi dòng chữ là người xem nghĩ khác hẳn. Một dòng chữ mà làm được nhiều thế sao? Cô Lâm phủi bụi cái máy in cũ: trước khi in, phải học cách nói hai điều cùng đúng!', 'Change the line, and people see another picture altogether. Can a few words do that much? Lin blows the dust off the old press: before we print, we have to learn how to say two things that are both true!'),
  }))),
  l3s51c_teach1: room(teach({
    who: 'sandy', next: 'l3s51c_signs1',
    list: [
      { ch: '响', word: '影响', say: V('影 cái bóng + 响 tiếng vang: bóng và tiếng lan sang người khác, ẢNH HƯỞNG!', '影 a shadow + 响 a sound: both reach other people, an INFLUENCE!'), does: alone('cpstorm') },
      { ch: '样', word: '一样', say: V('一 một + 样 kiểu: cùng một kiểu, GIỐNG NHAU!', '一 one + 样 a kind: one and the same kind, the SAME!'), does: alone('cptwins') },
      { ch: '同', word: '不同', say: V('不 không + 同 cùng: không cùng nhau, KHÁC NHAU!', '不 not + 同 alike: DIFFERENT!'), does: alone('cpdiffer') },
    ],
    after: V('影响 là ảnh hưởng, 一样 là giống nhau, 不同 là khác nhau.', '影响 is to affect, 一样 the same, 不同 different.'),
  })),
  l3s51c_signs1: room(impostor({
    who: 'sandy', words: ['影响', '一样', '不同'], next: 'l3s51c_hear1',
    say: V('Máy in chạy thử, và Bát Giới bấm nút. Dòng nào sai so với ảnh?', 'A trial run, with Pigsy at the button. Which line does not fit its picture?'),
    after: V('Dòng nào cũng khớp! Giờ nghe khách so sánh.', 'Every line fits! Now listen to the visitors compare.'),
    rounds: [
      { said: V('Đúng! Hai tấm vé y hệt là 一样, không phải 不一样. Thêm lượt nữa.', 'Right! Two tickets just alike are 一样, and not 不一样. Once more.'), stands: [
        { hz: '不一样', under: thing('cptwins', .85), lies: true, truth: '一样', words: ['一样'] },
        { hz: '影响比赛', under: thing('cpstorm', .85), no: V('Mưa trút xuống đường chạy: 影响比赛 đúng rồi.', 'Rain on the track: 影响比赛 is right.'), words: ['影响'] },
        { hz: '字不同', under: thing('cpdiffer', .85), no: V('Chữ trên hai tờ khác nhau: 字不同 đúng rồi.', 'The words on them are not alike: 字不同 is right.'), words: ['不同'] },
      ] },
      { said: V('Đúng! Một tờ 大, một tờ 小: chữ 不同, đâu có 一样! Lượt cuối.', 'Right! One says 大 and one says 小: they are 不同, and not 一样! Last one.'), stands: [
        { hz: '天气影响比赛', under: thing('cpstorm', .85), no: V('Mưa trút xuống đường chạy: 天气影响比赛 đúng rồi.', 'Rain on the track: 天气影响比赛 is right.'), words: ['影响'] },
        { hz: '票一样', under: thing('cptwins', .85), no: V('Hai tấm vé y hệt: 票一样 đúng rồi.', 'Two tickets just alike: 票一样 is right.'), words: ['一样'] },
        { hz: '字一样', under: thing('cpdiffer', .85), lies: true, truth: '字不同', words: ['一样', '不同'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '不同', under: thing('cpdiffer', .85), no: V('Chữ trên hai tờ khác nhau: 不同 đúng rồi.', 'The words on them are not alike: 不同 is right.'), words: ['不同'] },
        { hz: '没影响', under: thing('cpstorm', .85), lies: true, truth: '影响比赛', words: ['影响'] },
        { hz: '一样', under: thing('cptwins', .85), no: V('Hai tấm vé y hệt: 一样 đúng rồi.', 'Two tickets just alike: 一样 is right.'), words: ['一样'] },
      ] },
    ],
  })),
  l3s51c_hear1: room(hearFour({
    row: CHANGES, calls: CHANGE_CALLS, next: 'l3s51c_ink1', name: () => SOMEBODY, stand: () => {},
    label: V('Nghe rồi tìm đúng ảnh', 'Listen and find it'), button: V('Ảnh này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Giống, khác, hay bị ảnh hưởng? Nghe rồi tới đúng ảnh!', 'Alike, different, or affected? Listen, and go to the right picture!'),
    after: V('Đúng cả ba! Máy in kêu cạch một tiếng, sẵn sàng.', 'All three! The press gives a click: it is ready.'),
  })),
  l3s51c_ink1: room(mend({
    who: 'tripitaka', words: ['影响', '一样', '不同'], trace: true, hide: true, next: 'l3s51c_teach2',
    holes: [
      { hz: '天气影响比赛', at: 3, caption: V('thời tiết ảnh hưởng tới trận đấu', 'the weather affects the race'), line: '影响' },
      { hz: '票一样', at: 2, caption: V('vé giống nhau', 'the tickets are the same'), line: '一样' },
      { hz: '上面的字不同', at: 5, caption: V('chữ ở trên khác nhau', 'the words on them are different'), line: '不同' },
    ],
    say: i => [V('Mấy con chữ rơi khỏi khay! “Thời tiết ảnh hưởng tới trận đấu”: 响.', 'Some type has fallen out of the tray! “The weather affects the race”: 响.'), V('“Vé giống nhau”: 样.', '“The tickets are the same”: 样.'), V('“Chữ ở trên khác nhau”: 同.', '“The words on them are different”: 同.')][i],
    after: V('Khay chữ đã đủ. Ngoài hiên có người vừa hát vừa múa!', 'The tray is complete. And somebody on the porch sings and dances!'),
  })),
  l3s51c_teach2: room(teach({
    who: 'tripitaka', next: 'l3s51c_read',
    list: [
      { ch: '但', word: '不但', say: V('不 không + 但 chỉ: không chỉ thế, KHÔNG NHỮNG!', '不 not + 但 only: NOT ONLY!'), does: alone('cpboth') },
      { ch: '而', word: '而且', say: V('而 mà + 且 lại còn: HƠN NỮA!', '而 and yet + 且 besides: WHAT IS MORE!'), does: alone('cpprize') },
      { ch: '又', word: '又', say: V('Bàn tay phải, lại đưa ra lần nữa: LẠI!', 'A right hand, held out once more: AGAIN!'), does: alone('cpagain') },
    ],
    after: V('不但 mở đầu, 而且 thêm vào: hai điều cùng đúng. 又 là lại một lần nữa.', '不但 opens, and 而且 adds: both things are true. 又 is once more.'),
  })),
  l3s51c_read: room(readTo({
    who: 'sandy', name: V('Lời dưới ảnh', 'The line under a picture'), label: V('Đọc rồi tới đúng ảnh', 'Read and go there'), button: V('Ảnh này', 'This one'), words: ['不但', '而且', '又'], row: DOUBLES, next: 'l3s51c_hear2',
    say: V('Mỗi dòng nói hai điều. Đọc cho hết câu rồi hãy chọn ảnh!', 'Each line says two things. Read to the very end, and only then choose!'),
    after: V('Bạn đọc đến tận chữ cuối! Khách ngoài hiên cũng khen.', 'You read to the last word! And the visitors on the porch agree.'),
    notices: [
      { line: 'l3s51_again', words: ['又'], need: 'again', meant: DOUBLE_SAID.again, said: V('Đúng hai ngày mưa! Dòng tiếp theo.', 'Two rainy days! Next line.') },
      { line: 'l3s51_both', words: ['不但'], need: 'both', meant: DOUBLE_SAID.both, said: V('Đúng người vừa hát vừa múa! Còn một dòng.', 'The one who sings and dances! One left.') },
      { line: 'l3s51_prize', words: ['而且'], need: 'prize', meant: DOUBLE_SAID.prize, said: V('', '') },
    ],
  })),
  l3s51c_hear2: room(hearFour({
    row: DOUBLES, calls: DOUBLE_CALLS, next: 'l3s51c_say', name: () => SOMEBODY, stand: () => {},
    label: V('Nghe rồi tìm đúng ảnh', 'Listen and find it'), button: V('Ảnh này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Nghe cả hai nửa câu. Nửa sau mới cho biết là ảnh nào!', 'Listen to both halves. Only the second one tells you which picture it is!'),
    after: V('Đúng cả ba! Không bỏ sót nửa câu nào.', 'All three! And not half a sentence missed.'),
  })),
  l3s51c_say: room(counted(() => { turnC = 0; }, errands(beside(D.ask), {
    who: 'wukong', words: ['天气', '影响', '比赛', '我们', '票', '一样', '今天', '又', '下雨'], whole: true, next: 'l3s51c_ink2',
    after: V('Ba lời dưới ảnh, câu nào cũng thật!', 'Three captions, and every one of them true!'), rounds: CHANGE_ASKS,
  }))),
  l3s51c_ink2: room(mend({
    who: 'tripitaka', words: ['不但', '而且', '又'], hide: true, next: 'l3s51c_press',
    holes: [
      { hz: '不但会唱歌', at: 1, caption: V('không những biết hát', 'can not only sing'), line: '不但' },
      { hz: '而且唱得很好', at: 0, caption: V('hơn nữa còn hát rất hay', 'and sings very well'), line: '而且' },
      { hz: '今天又下雨了', at: 2, caption: V('hôm nay lại mưa rồi', 'it is raining again today'), line: '又' },
    ],
    say: i => [V('Đúc thêm chữ cho máy in, từ trí nhớ! “Không những biết hát”: 但.', 'Cast some more type for the press, from memory! “Can not only sing”: 但.'), V('“Hơn nữa còn hát rất hay”: 而.', '“And sings very well”: 而.'), V('“Hôm nay lại mưa rồi”: 又.', '“It is raining again today”: 又.')][i],
    after: V('Đủ chữ rồi! Cô Lâm xắn tay áo lên.', 'That is all the type we need! Lin rolls up her sleeves.'),
  })),
  l3s51c_press: room(pressStep()),
  l3s51c_pig: room(readable(lies({
    words: ['一样', '影响', '而且', '又'], next: 'l3s51c_film',
    say: V('Lượt hai: Bát Giới đọc bản in thử! Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: Pigsy reads the proofs! If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới đóng dấu “đã duyệt” lên tất cả, kể cả lên mũi mình.', 'Pigsy stamps “approved” on everything, his own nose included.'),
    rounds: [
      { line: lineOf('l3s51_twins'), honest: true, words: ['一样'], no: V('Hai tấm vé y hệt: 我们的票一样 là đúng!', 'Two tickets just alike: 我们的票一样 is true!'), scene: () => show('cptwins', 1.4, .1) },
      { line: lineOf('l3s51_again'), honest: true, words: ['又'], no: V('Hôm qua mưa, hôm nay cũng mưa: 今天又下雨了 là đúng!', 'Rain yesterday, and rain today: 今天又下雨了 is true!'), scene: () => show('cpagain', 1.4, .1) },
      { line: lineOf('l3s51_prize'), honest: false, words: ['而且'], no: V('Ai cũng bịt tai lại: hát thì có, 而且唱得很好 thì không!', 'They all cover their ears: there is a song, but not 而且唱得很好!'), scene: () => show('cpsquawk', 1.4, .1) },
      { line: lineOf('l3s51_storm'), honest: false, words: ['影响'], no: V('Trời nắng đẹp, ai cũng chạy băng băng: thời tiết có 影响 gì đâu!', 'The sun shines, and everybody runs well: the weather did not 影响 anything!'), scene: () => show('cpsunny', 1.4, .1) },
    ],
  }))),
  l3s51c_film: room(halves(tell({
    who: 'villager', name: its, line: () => 'l3s51_join', next: 'l3s51c_end', watch: ROOM,
    enter: () => { show('cpdraft', -2.5, -3.7, 1); it(-.1, -2.6, { r: -.1, mood: 'wave' }); lin(1.9, -2.6, { r: -.3, mood: 'cheer' }); place(4.9, .7); sfx.good(); },
    text: () => V(`${itsName()} gạch dòng cũ đi, và viết dòng mới: không phải một câu khẳng định, mà là một câu hỏi. Mực thấm sang mặt sau, và ở đó hiện ra nét chữ của lá thư dưới giếng!`, `${itsName()} crosses out the old line, and writes a new one: not a statement this time, but a question. The ink shows through on the back, and there, underneath, is the letter from the well!`),
  })), .8),
  l3s51c_end: room({
    who: 'wukong', read: true, apart: true, next: 'l3s52a_intro', watch: () => ROOM, card: () => wonCard(PRESS_C, g),
    buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('l3s51a_intro') }],
    enter: () => { show('cpdraft', -2.4, -3.8, .95); it(.4, -2.6, { r: -.2, mood: 'cheer' }); lin(2.2, -2.6, { r: -.4, mood: 'wave' }); place(4.9, .7); tomorrow(...PRESS_C); sfx.win(); later(.6, () => say(lineOf('l3s51_join'))); },
    say: V('Đã hỏi “còn ai muốn đi cùng không”, thì phải có chỗ cho cả câu “có” lẫn câu “không”. Cô Lâm muốn tìm một cách trả lời như thế. Mai mình đi xem nhé!', 'If we ask “who else would like to join us”, there has to be room for a yes, and for a no. Lin wants a way to answer either. To be continued!'),
  }, .8),
};

for (const [steps, from] of [[ONE, 'l3s51a_intro'], [TWO, 'l3s51b_intro'], [THREE, 'l3s51c_intro']] as const) onMeadow(steps, from, V('Dòng chữ dưới tấm ảnh', 'The line under the picture'));
