// One More Minute (design/stage-28-plan.md): Stage 28, the last of Land 2 (HSK 2).
// Chapter 28A runs two short films until the bus sees why nobody came to its party. Chapter 28B opens the last fold of the road.
// Chapter 28C lays the table, lets the bus rest, writes 等 on the ticket, and gives the bus the birthday it left a minute too early.
import { say, sfx } from '../audio';
import { tune } from '../config';
import { book, lineOf } from '../content/content';
import { planGate } from '../game/gate';
import { countLand, type LandCount } from '../game/land';
import type { Both } from '../game/types';
import { alike, ask, kindsFor, pool } from '../play/ask';
import { PARTS, wonCard } from '../play/cards';
import { fresh, poof } from '../play/feedback';
import { readable } from '../play/listen';
import { hour, onMeadow, place } from '../play/meadow/life';
import { tomorrow } from '../play/meadow/support';
import { later } from '../play/meadow/timers';
import { mend } from '../play/mend';
import { order as errands, type Errand } from '../play/order';
import { RULES, T, V, addSteps, g, q, rng, save, store, to, type Step } from '../play/play';
import { put, shine, show, thing } from '../play/props';
import { type Call, type Row } from '../play/rows';
import { halves } from '../play/text';
import { ROOM } from '../play/views';
import { clearCloth, scenery, type Guest, type Thing } from '../world/picnic';
import { gaps, impostor, lies, teach } from './feast';
import { at, beside } from './lost';
import { tell } from './picnic';
import { hearFour } from './stop';

/** The new words of the three chapters (18 HSK 2 entries). */
export const ONEMORE_A = ['为什么', '因为', '所以', '虽然', '但', '但是'];
export const ONEMORE_B = ['这么', '那么', '这样', '那样', '就', '开始', '完'];
export const ONEMORE_C = ['准备', '自己', '一起', '希望', '让'];

const BUS = V('Chiếc xe buýt', 'The bus'), GRANNY = V('Bà lái xe đầu tiên', 'The first driver'), EATER = V('Quỷ Nuốt Chữ', 'The Word-Eater'), ALL = V('Mọi người', 'Everybody'), SOMEBODY = V('Giọng ai đó', 'Somebody’s voice');

/** On the road home, with this much of the paper road open. */
const road = (open: number, s: Step): Step => { const { enter } = s; return at('stop')(Object.assign(s, { enter: () => { hour(.28); scenery.unfold = open; enter?.(); } })); };
const it = (x: number, z: number, more: Partial<Guest> = {}): void => put('eater', x, z, { wears: 'new', ...more });
const an = (x: number, z: number, more: Partial<Guest> = {}): void => put('an', x, z, more);
const granny = (x: number, z: number, more: Partial<Guest> = {}): void => put('granny', x, z, more);
/** One thing in the middle, while a character of it is written. */
const lesson = (k: Thing) => (): void => { clearCloth(); show(k, 0, -2, 1.05); shine(); };
/** A film between the players who listen or judge. */
const onFilm = (k: Thing) => (): void => show(k, .95, -.1, .9); // clear of the 不对 board
/** What a wrong order says, word for word, and what comes of it: the first wrong word decides. */
const told = (got: string[], want: string[], vi: string, en: string, off: Both[]): Both => { const why = off[got.findIndex((x, i) => x !== want[i])], zh = got.join(''); return V(`${zh}: “${vi}” ${why.vi}`, `${zh}: “${en}” ${why.en}`); };
/** Starts a step's own count of rounds again whenever the step begins. */
const counted = (reset: () => void, s: Step): Step => { const { enter } = s; return Object.assign(s, { enter: () => { reset(); enter?.(); } }); };

// ---- Chapter 28A: Because the bus left ----------------------------------------------------------------------------------------------
const CAUSES: Row = {
  why: { x: -4.2, put: x => show('omwhy', x, .1, .98), is: V('Khung sáng là dấu hỏi: ai đó hỏi TẠI SAO, 为什么.', 'The lit box is a question mark: somebody asks WHY, 为什么.') },
  because: { x: -1.4, put: x => show('ombecause', x, .1, .98), is: V('Khung sáng là chuyện xảy ra TRƯỚC, nguyên nhân: 因为.', 'The lit box is what came FIRST, the cause: 因为.') },
  so: { x: 1.4, put: x => show('omso', x, .1, .98), is: V('Khung sáng là chuyện xảy ra SAU, kết quả: 所以.', 'The lit box is what came AFTER, the result: 所以.') },
  near: { x: 4.2, put: x => show('omnear', x, .1, .98), is: V('Phim này: nhà ở gần, tới ngay. Không ai nhắc tới.', 'In this film the house is near and he is there at once. Nobody spoke of it.') },
};
const CAUSE_CALLS: Call[] = [
  { need: 'because', words: ['因为'], short: 'om_because', full: 'om_because_not', meant: V('Câu vừa nghe chỉ nói NGUYÊN NHÂN: 因为我很累.', 'You heard only the CAUSE: 因为我很累.') },
  { need: 'why', words: ['为什么'], short: 'om_why_left', full: 'om_why_left_not', meant: V('Câu vừa nghe là câu hỏi: 你为什么走了, SAO bạn đi mất?', 'You heard a question: 你为什么走了, WHY did you leave?') },
  { need: 'so', words: ['所以'], short: 'om_so', full: 'om_so', meant: V('Câu vừa nghe đi tới KẾT QUẢ: 所以想休息, nên muốn nghỉ.', 'The line went on to the RESULT: 所以想休息, so I want to rest.') },
];
const TURNS: Row = {
  though: { x: -4.2, put: x => show('omthoughall', x, .1, .98), is: V('Đường xa tít, mà vẫn tới nơi: 虽然…但是….', 'A very long road, and yet he got there: 虽然…但是….') },
  near: { x: -1.4, put: x => show('omnear', x, .1, .98), is: V('Nhà ngay bên cạnh, tới ngay: mũi tên không hề quay đầu.', 'The house is next door and he is there at once: this arrow never turns back.') },
  time: { x: 1.4, put: x => show('ombut', x, .1, .98), is: V('Muốn về nhà mà đồng hồ quay tít: 没有时间.', 'She longs for home, but the clock is racing: 没有时间.') },
  car: { x: 4.2, put: x => show('ombutcar', x, .1, .98), is: V('Muốn đi mà bến không có xe: 车不在这儿.', 'He wants to leave, but there is no bus at the stop: 车不在这儿.') },
};
const TURN_CALLS: Call[] = [
  { need: 'time', words: ['但'], short: 'om_but', full: 'om_but', meant: V('Muốn đi, NHƯNG không có thời gian: 但我没有时间.', 'I want to go, BUT I have no time: 但我没有时间.') },
  { need: 'though', words: ['虽然', '但是'], short: 'om_though', full: 'om_though', meant: V('TUY rất xa, NHƯNG tôi đã tới: 虽然很远，但是我来了.', 'ALTHOUGH it is far, I came: 虽然很远，但是我来了.') },
  { need: 'car', words: ['但是'], short: 'om_butcar', full: 'om_butcar', meant: V('Muốn đi, NHƯNG xe không ở đây: 但是车不在这儿.', 'I want to leave, BUT the bus is not here: 但是车不在这儿.') },
];

let turnA = 0, heardA: string[] = [];
const reel = (): void => { an(-3.7, .2, { r: .4 }); show(turnA === 1 ? 'omfull' : 'omempty', 4, -.3, .8); };
const reelAct = (got: string[], right: boolean): void => {
  heardA = got; clearCloth(); an(-2.2, .3, { r: .4, mood: right ? 'cheer' : 'sad' }); show(right ? turnA === 1 ? 'omfull' : 'omempty' : 'omnear', .9, .1, 1.15); poof(right); if (right) turnA++;
};
const PAST: Record<string, [string, string]> = { 因为你走了: ['Vì bạn đi mất', 'Because you left'], 因为你等了: ['Vì bạn đã đợi', 'Because you waited'], 虽然你是第一: ['Tuy bạn về nhất', 'Although you were first'], 因为你是第一: ['Vì bạn về nhất', 'Because you were first'] };
const LINK: Record<string, [string, string]> = { 所以: ['nên', 'so'], 但是: ['nhưng', 'but'], 但: ['nhưng', 'but'] };
const CAME: Record<string, [string, string]> = { 没人来: ['không ai tới', 'nobody came'], 他们来了: ['họ đã tới', 'they came'] };
const clause = (got: string[], k: 0 | 1): string => `${PAST[got[0]][k]}, ${LINK[got[1]][k]} ${CAME[got[2]][k]}.`;
const REELS: Errand[] = [
  { slots: [['因为你走了', '因为你等了'], ['所以', '但是'], ['没人来', '他们来了']], want: ['因为你走了', '所以', '没人来'], about: ['因为', '所以', '所以'], line: lineOf('om_you_left'), does: reelAct,
    say: V('Phim thứ nhất: xe phóng vụt đi, bến trống không. Trả lời nó: VÌ BẠN ĐI MẤT, NÊN KHÔNG AI TỚI.', 'Film one: the bus shoots off, and nobody is at the stop. Answer it: BECAUSE YOU LEFT, SO NOBODY CAME.'), said: V('Đèn xe chớp chớp. Nó hiểu rồi! Giờ chiếu phim thứ hai.', 'The headlights blink. It sees! Now for film two.'),
    gag: got => told(got, ['因为你走了', '所以', '没人来'], clause(got, 0), clause(got, 1), [
      V('Trong phim này nó có đợi đâu! Bánh xe còn bốc khói kìa.', 'It did not wait in this film! Its wheels are still smoking.'), V('Chuyện sau là KẾT QUẢ của chuyện trước, đường đi thẳng: 所以.', 'The second thing COMES OF the first, the road goes straight on: 所以.'), V('Bến trống trơn mà! Bát Giới vẫy tay chào không khí.', 'The stop is empty! Pigsy waves at thin air.')]) },
  { slots: [['因为你走了', '因为你等了'], ['所以', '但是'], ['没人来', '他们来了']], want: ['因为你等了', '所以', '他们来了'], about: ['因为', '所以', '所以'], line: lineOf('om_you_waited'), does: reelAct,
    say: V('Phim thứ hai: xe đứng thêm MỘT PHÚT. Đổi nguyên nhân, đổi luôn kết quả: VÌ BẠN ĐÃ ĐỢI, NÊN HỌ ĐÃ TỚI!', 'Film two: the bus stands for ONE MORE MINUTE. Change the cause, and the result changes: BECAUSE YOU WAITED, THEY CAME!'), said: V('Một phút thôi mà khác hẳn! Còn một điều nó chưa hiểu.', 'One minute, and all is different! There is one thing it still does not see.'),
    gag: got => told(got, ['因为你等了', '所以', '他们来了'], clause(got, 0), clause(got, 1), [
      V('Đó là phim trước rồi. Lần này cửa xe vẫn mở!', 'That was the last film. This time the door is still open!'), V('Đợi thì khách tới, thuận chiều mà: 所以.', 'It waits and they come, all in one direction: 所以.'), V('Nhìn cửa xe xem: ba người đang bước lên!', 'Look at the door: three people are getting on!')]) },
  { slots: [['虽然你是第一', '因为你是第一'], ['但', '但是', '所以'], ['没人来', '他们来了']], want: ['虽然你是第一', '但是', '没人来'], same: { 但: '但是' }, about: ['虽然', '但是', '但是'], get line() { return lineOf(heardA[1] === '但' ? 'om_first_dan' : 'om_first'); }, does: reelAct,
    say: V('Chiếc xe khoe: “Nhưng tôi về NHẤT mà!” Đáp lại: TUY BẠN VỀ NHẤT, NHƯNG KHÔNG AI TỚI.', '“But I came FIRST!” says the bus. Answer: ALTHOUGH YOU WERE FIRST, NOBODY CAME.'),
    gag: got => told(got.map(x => x === '但' ? '但是' : x), ['虽然你是第一', '但是', '没人来'], clause(got, 0), clause(got, 1), [
      V('Mình khen nó một câu trước đã, rồi mới quay đầu: TUY là 虽然.', 'First grant it that it won, then turn round: ALTHOUGH is 虽然.'), V('Sau 虽然 thì đường quay đầu: 但 hay 但是 đều được, 所以 thì không.', 'After 虽然 the road turns back: 但 or 但是 will do, 所以 will not.'), V('Phim đầu làm gì có ai! Nó về nhất, một mình.', 'There is nobody in the first film! It came first, all alone.')]) },
];

const ONE: Record<string, Step> = {
  za_intro: road(1, halves(tell({
    who: 'villager', name: () => BUS, line: () => 'om_why_nobody', next: 'za_invite', watch: ROOM,
    enter: () => { fresh(); show('omwhy', -.4, -3.6, 1.05); granny(-2.6, -2.7, { r: .3 }); an(1.5, -2.6, { r: -.3, mood: 'sad' }); it(2.9, -2.4, { r: -.5 }); place(4.9, .7); },
    text: () => V('Màn hình bật sáng, chiếc xe viết: 为什么? Ngày nào nó cũng chạy nhanh hơn, về sớm hơn. Vậy mà sinh nhật nó, chẳng ai tới. Nó hỏi: “Sao không ai lên xe?”', 'The screen lights up, and the bus writes: 为什么? Every day it ran faster and came home sooner. And still nobody came to its birthday. “Why did nobody get on?”'),
  }))),
  za_invite: road(1, halves(tell({
    who: 'pigsy', line: () => 'om_you_left', next: 'za_teach1', watch: ROOM,
    enter: () => { show('ominvite', -.4, -3.5, 1.1); put('pigsy', -2.7, -2.6, { r: .3, mood: 'cheer' }); an(1.6, -2.6, { r: -.3 }); it(2.9, -2.4, { r: -.5 }); place(4.9, .7); },
    text: () => V('Bát Giới mở tấm thiệp mời. Xe chạy lúc 8:00. Tiệc bắt đầu lúc 8:01! Khách tới đúng giờ, còn chiếc xe thì đi trước đúng MỘT PHÚT.', 'Pigsy opens the invitation. The bus left at 8:00. The party began at 8:01! The guests were on time, and the bus had gone exactly ONE MINUTE before.'),
  }))),
  za_teach1: road(1, teach({
    who: 'sandy', next: 'za_signs1',
    list: [
      { ch: '为', word: '为什么', say: V('Viết 为. Thêm 什么, “cái gì”, bạn biết rồi: 为什么, TẠI SAO?', 'Write 为. Add 什么, “what”, which you know: 为什么, WHY?'), does: lesson('omwhy') },
      { ch: '因', word: '因为', say: V('Một người 大 trong khung 囗: 因. Với 为 thành 因为, VÌ. Khung bên TRÁI sáng lên.', 'A person 大 in a box 囗: 因. With 为 it makes 因为, BECAUSE. The box on the LEFT lights up.'), does: lesson('ombecause') },
      { ch: '所', word: '所以', say: V('Giờ tới chuyện xảy ra SAU: chữ 所.', 'Now for what happens NEXT: 所.'), does: lesson('omso') },
      { ch: '以', word: '所以', say: V('Viết 以: 所以, CHO NÊN. Khung bên PHẢI sáng lên.', 'Write 以: 所以, SO. The box on the RIGHT lights up.'), does: lesson('omso') },
    ],
    after: V('为什么 hỏi, 因为 nói nguyên nhân, 所以 nói kết quả.', '为什么 asks, 因为 gives the cause, 所以 the result.'),
  })),
  za_signs1: road(1, impostor({
    who: 'sandy', words: ['为什么', '因为', '所以'], next: 'za_hear1',
    say: V('Trong mỗi phim, khung SÁNG là phần được nói tới. Tấm biển nào treo sai?', 'In each film the LIT box is the part that is spoken of. Which sign is wrong?'),
    after: V('Hỏi, vì, nên: đúng chỗ cả rồi! Cất biển, giờ chỉ nghe.', 'Why, because, so: all in place! The signs go, now just listen.'),
    rounds: [
      { said: V('Đúng! Khung bên trái, nguyên nhân: 因为. Thêm lượt nữa.', 'Right! The left box, the cause: 因为. Once more.'), stands: [
        { hz: '所以', under: thing('ombecause', .95), lies: true, truth: '因为', words: ['所以', '因为'] },
        { hz: '为什么', under: thing('omwhy', .95), no: V('Dấu hỏi sáng lên: 为什么 đúng rồi.', 'The question mark is lit: 为什么 is right.'), words: ['为什么'] },
        { hz: '所以', under: thing('omso', .95), no: V('Khung bên phải, kết quả: 所以 đúng rồi.', 'The right box, the result: 所以 is right.'), words: ['所以'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '因为', under: thing('omwhy', .95), lies: true, truth: '为什么', words: ['因为', '为什么'] },
        { hz: '因为', under: thing('ombecause', .95), no: V('Khung bên trái, nguyên nhân: 因为 đúng rồi.', 'The left box, the cause: 因为 is right.'), words: ['因为'] },
        { hz: '所以', under: thing('omso', .95), no: V('Khung bên phải, kết quả: 所以 đúng rồi.', 'The right box, the result: 所以 is right.'), words: ['所以'] },
      ] },
    ],
  })),
  za_hear1: road(1, hearFour({
    row: CAUSES, calls: CAUSE_CALLS, next: 'za_ink1', name: () => SOMEBODY, stand: () => {},
    label: V('Nghe rồi tìm phim', 'Listen and find the film'), button: V('Phim này', 'This film'), next1: V('Đúng phim đó! Nghe tiếp.', 'That is the one! Listen again.'),
    say: V('Người ta đang hỏi, nói nguyên nhân, hay nói tới kết quả? Tới đúng phim đó!', 'Is it a question, a cause, or a result? Go to that film!'),
    after: V('Bạn nghe ra cả câu hỏi lẫn câu trả lời!', 'You heard both the question and the answer!'),
  })),
  za_ink1: road(1, mend({
    who: 'tripitaka', words: ['为什么', '因为', '所以'], trace: true, hide: true, next: 'za_teach2',
    get only() { return gaps({ 为: [2, 3], 因: [2, 3, 4], 所: [4, 5, 6, 7], 以: [2, 3] }); },
    holes: [
      { hz: '为什么走', at: 0, caption: V('tại sao đi', 'why leave'), line: '为什么' },
      { hz: '因为累', at: 0, caption: V('vì mệt', 'because of being tired'), line: '因为' },
      { hz: '所以休息', at: [0, 1], caption: V('cho nên nghỉ', 'so (I) rest'), line: '所以' },
    ],
    say: i => [V('Phụ đề phim bị nhòe. “Tại sao đi”: chữ đầu.', 'The film’s captions have run. “Why leave”: the first one.'), V('“Vì mệt”: chữ đầu, một người trong khung.', '“Because of being tired”: the first one, a person in a box.'), V('“Cho nên nghỉ”: hai chữ đầu.', '“So I rest”: the first two.')][i],
    after: V('Phụ đề rõ lại rồi! Phim tiếp theo có khúc quay đầu.', 'The captions are back! The next film takes a sharp turn.'),
  })),
  za_teach2: road(1, teach({
    who: 'tripitaka', next: 'za_signs2',
    list: [
      { ch: '虽', word: '虽然', only: PARTS.虽, say: V('Trên đã có 口. Viết 虫, con sâu, ở dưới: 虽.', '口 is there already. Write 虫, a worm, below: 虽.'), does: lesson('omthough') },
      { ch: '然', word: '虽然', only: PARTS.然, say: V('Viết 犬 và bốn chấm lửa 灬: 虽然, TUY. Mũi tên sắp quay đầu!', 'Write 犬 and the four dots of fire 灬: 虽然, ALTHOUGH. The arrow is about to turn!'), does: lesson('omthough') },
      { ch: '但', word: '但', say: V('Người 亻 + 旦, mặt trời trên đường chân trời: 但, NHƯNG!', 'A person 亻 + 旦, the sun on the horizon: 但, BUT!'), does: lesson('ombut') },
      { ch: '是', word: '但是', say: V('Thêm 是 quen thuộc: 但是, vẫn là NHƯNG. Dùng từ nào cũng được!', 'Add 是, an old friend: 但是, still BUT. Either one will do!'), does: lesson('ombutcar') },
    ],
    after: V('虽然 là tuy, 但 và 但是 đều là nhưng. 虽然 đi trước, 但是 theo sau.', '虽然 is although, 但 and 但是 are both but. 虽然 goes first, 但是 follows.'),
  })),
  za_signs2: road(1, impostor({
    who: 'sandy', words: ['虽然', '但', '但是'], next: 'za_hear2',
    say: V('Mũi tên nào cũng quay đầu. Khung sáng nói TUY hay NHƯNG? Tìm biển sai.', 'Every arrow turns back here. Does the lit box say ALTHOUGH or BUT? Find the wrong sign.'),
    after: V('Trước khúc quanh: 虽然. Sau khúc quanh: 但, 但是!', 'Before the bend: 虽然. After it: 但, 但是!'),
    rounds: [
      { said: V('Đúng! Bến không có xe, sau khúc quanh: 但是. Thêm lượt nữa.', 'Right! No bus, after the bend: 但是. Once more.'), stands: [
        { hz: '虽然', under: thing('ombutcar', .95), lies: true, truth: '但是', words: ['虽然', '但是'] },
        { hz: '虽然', under: thing('omthough', .95), no: V('Khung trước khúc quanh: 虽然 đúng rồi.', 'The box before the bend: 虽然 is right.'), words: ['虽然'] },
        { hz: '但', under: thing('ombut', .95), no: V('Khung sau khúc quanh: 但 đúng rồi.', 'The box after the bend: 但 is right.'), words: ['但'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '但是', under: thing('omthough', .95), lies: true, truth: '虽然', words: ['但是', '虽然'] },
        { hz: '但', under: thing('ombut', .95), no: V('Khung sau khúc quanh: 但 đúng rồi.', 'The box after the bend: 但 is right.'), words: ['但'] },
        { hz: '但是', under: thing('ombutcar', .95), no: V('Khung sau khúc quanh: 但是 đúng rồi.', 'The box after the bend: 但是 is right.'), words: ['但是'] },
      ] },
    ],
  })),
  za_hear2: road(1, hearFour({
    row: TURNS, calls: TURN_CALLS, next: 'za_say', name: () => SOMEBODY, stand: () => {},
    label: V('Nghe rồi tìm phim', 'Listen and find the film'), button: V('Phim này', 'This film'), next1: V('Đúng phim đó! Nghe tiếp.', 'That is the one! Listen again.'),
    say: V('Nghe phần sau chữ NHƯNG: chuyện gì xảy ra? Tới phim đó!', 'Listen for what comes after BUT: what happens? Go to that film!'),
    after: V('Tuy khó, nhưng bạn nghe ra hết!', 'It was hard, but you heard them all!'),
  })),
  za_say: road(1, counted(() => { turnA = 0; heardA = []; }, errands(beside(reel), {
    who: 'wukong', words: ['因为', '所以', '虽然', '但是'], whole: true, next: 'za_ink2', rounds: REELS,
    after: V('Chiếc xe lặng đi. Nó đã thấy phút bị thiếu: chính là phút nó không chờ.', 'The bus is quiet. It has seen the missing minute: the one it did not wait.'),
  }))),
  za_ink2: road(1, mend({
    who: 'tripitaka', words: ['虽然', '但', '但是'], hide: true, next: 'za_pig',
    get only() { return { 虽: PARTS.虽, 然: PARTS.然, ...gaps({ 但: [2, 3, 4, 5, 6] }) }; },
    holes: [
      { hz: '虽然远', at: [0, 1], caption: V('tuy xa', 'although far'), line: '虽然' },
      { hz: '但是来了', at: 0, caption: V('nhưng đã tới', 'but came'), line: '但是' },
    ],
    say: i => [V('Viết vào nhật ký hành trình, từ trí nhớ! “Tuy xa”: hai chữ đầu, một con sâu, rồi ngọn lửa.', 'Fill in the trip log, from memory! “Although far”: the first two, a worm, then a fire.'), V('“Nhưng đã tới”: chữ đầu, có người đứng cạnh mặt trời.', '“But came”: the first one, a person beside the sun.')][i],
    after: V('Tuy xa, nhưng đã tới. Nhật ký xong một trang!', 'Although it was far, they came. One page of the log is done!'),
  })),
  za_pig: road(1, readable(lies({
    words: ['因为', '所以', '虽然', '但是'], next: 'za_end',
    say: V('Bát Giới thuyết minh phim. Lời khớp hình thì tới 对, không khớp thì tới 不对!', 'Pigsy narrates the films. If his words fit the picture, walk to 对. If not, to 不对!'),
    after: V('Thuyết minh viên bị mời xuống. Cả chiếc xe cũng nghe ra chỗ sai!', 'The narrator is asked to step down. Even the bus heard what was wrong!'),
    rounds: [
      { line: lineOf('om_you_waited'), honest: false, words: ['因为'], no: V('Bến trống trơn, xe phóng mất: nó đâu có 等!', 'An empty stop, and the bus shoots off: it did not 等!'), scene: onFilm('omempty') },
      { line: lineOf('om_so'), honest: true, words: ['所以'], no: V('Mệt nên nằm nghỉ, hình đúng y như lời!', 'Tired, so resting: the picture says just that!'), scene: onFilm('omso') },
      { line: lineOf('om_though'), honest: false, words: ['虽然'], no: V('Nhà ở ngay bên cạnh, 很远 gì đâu mà 虽然!', 'The house is right there. Nothing is 很远, so why 虽然?'), scene: onFilm('omnear') },
      { line: lineOf('om_butcar'), honest: true, words: ['但是'], no: V('Muốn đi mà bến không có xe: đúng thật!', 'He wants to leave and there is no bus: it is true!'), scene: onFilm('ombutcar') },
    ],
  }))),
  za_end: road(1, {
    who: 'wukong', next: 'zb_intro', read: true, apart: true, watch: () => ROOM, card: () => wonCard(ONEMORE_A, g),
    enter: () => { show('omfull', -.4, -3.6, 1.05); granny(-2.6, -2.7, { r: .3, mood: 'wave' }); an(1.5, -2.6, { r: -.3, mood: 'cheer' }); it(2.9, -2.4, { r: -.5, mood: 'cheer' }); place(4.9, .7); tomorrow(...ONEMORE_A); sfx.win(); later(.6, () => say(lineOf('om_you_waited'))); },
    say: V('Chiếc xe đã thấy phút bị thiếu. Nó quay đầu, chạy thật CHẬM về giếng làng. Đi tiếp, hay nghỉ một đêm?', 'The bus has seen the missing minute. It turns round and drives home to the well, SLOWLY. Go on, or rest for the night?'),
  }),
};

// ---- Chapter 28B: So long, so slowly ------------------------------------------------------------------------------------------------
const WAYS: Row = {
  this: { x: -4.2, put: x => show('omthis', x, .1, .98), is: V('Bạn ấy chỉ con đường ngay dưới chân: 这么长.', 'The road is right at his feet: 这么长.') },
  unlike: { x: -1.4, put: x => show('omunlike', x, .1, .98), is: V('Tờ giấy nhàu ở đằng KIA, có dấu chéo đỏ: 那样.', 'The crumpled paper over THERE, with a red cross: 那样.') },
  that: { x: 1.4, put: x => show('omthat', x, .1, .98), is: V('Bạn ấy chỉ con đường tít đằng xa: 那么远.', 'He points at a road far, far away: 那么远.') },
  like: { x: 4.2, put: x => show('omlike', x, .1, .98), is: V('Tờ giấy gấp phẳng ngay TRONG TAY, có dấu đúng: 这样.', 'The neat paper right HERE, with a tick: 这样.') },
};
const WAY_CALLS: Call[] = [
  { need: 'that', words: ['那么'], short: 'om_so_far', full: 'om_so_far', meant: V('那条路那么远: con đường KIA, xa THẾ KIA.', '那条路那么远: THAT road, THAT far.') },
  { need: 'like', words: ['这样'], short: 'om_do_this', full: 'om_do_this', meant: V('请这样做: hãy làm như THẾ NÀY.', '请这样做: please do it like THIS.') },
  { need: 'this', words: ['这么'], short: 'om_so_long', full: 'om_so_long', meant: V('这条路这么长: con đường NÀY, dài THẾ NÀY.', '这条路这么长: THIS road, THIS long.') },
  { need: 'unlike', words: ['那样'], short: 'om_not_that', full: 'om_not_that', meant: V('别那样做: ĐỪNG làm như THẾ KIA.', '别那样做: do NOT do it like THAT.') },
];
const SHOWS: Row = {
  late: { x: -4.2, put: x => show('omlate', x, .1, .98), is: V('Lên xe lâu rồi, đồng hồ chạy mãi, bạn ấy vẫn chưa cười.', 'She got on long ago, the clock runs on, and she has not smiled yet.') },
  start: { x: -1.4, put: x => show('omstart', x, .1, .98), is: V('Màn vừa mở, thanh phim mới ở đầu: 开始.', 'The curtain has just opened, the bar is at its beginning: 开始.') },
  just: { x: 1.4, put: x => show('omjust', x, .1, .98), is: V('Vừa bước lên là cười LIỀN: 就.', 'One step on board, and she smiles AT ONCE: 就.') },
  done: { x: 4.2, put: x => show('omdone', x, .1, .98), is: V('Màn khép, thanh phim đầy, ai cũng vỗ tay: 完.', 'The curtain is shut, the bar is full, they clap: 完.') },
};
const SHOW_CALLS: Call[] = [
  { need: 'done', words: ['完'], short: 'om_seen', full: 'om_seen', meant: V('我看完了: xem XONG rồi.', '我看完了: I have FINISHED watching.') },
  { need: 'just', words: ['就'], short: 'om_smiled', full: 'om_smiled', meant: V('她一上车就笑了: vừa lên xe là cười LIỀN.', '她一上车就笑了: on she got, and smiled AT ONCE.') },
  { need: 'start', words: ['开始'], short: 'om_film_on', full: 'om_film_on', meant: V('电影开始了: phim BẮT ĐẦU rồi.', '电影开始了: the film has STARTED.') },
];
let turnB = 0;
const fold = (): void => { put('pigsy', -3.7, .2, { r: .4 }); show(turnB === 0 ? 'omlike' : turnB === 1 ? 'omunlike' : 'omjust', 4, -.3, .8); };
const foldAct = (_: string[], right: boolean): void => {
  clearCloth(); put('pigsy', -2.2, .3, { r: .4, mood: right ? 'cheer' : 'sad' }); show(turnB === 2 ? right ? 'omjust' : 'omlate' : right && turnB === 0 ? 'omlike' : 'omunlike', .9, .1, 1.15); poof(right); if (right) turnB++;
};
const ASKS: Record<string, [string, string]> = { 请: ['Hãy', 'Please'], 别: ['Đừng', 'Do not'] }, MANNER: Record<string, [string, string]> = { 这样: ['như thế này', 'like this'], 那样: ['như thế kia', 'like that'] }, ACT: Record<string, [string, string]> = { 做: ['làm', 'do it'], 走: ['đi', 'walk'] };
const manner = (got: string[], k: 0 | 1): string => `${ASKS[got[0]][k]} ${ACT[got[2]][k]} ${MANNER[got[1]][k]}.`;
const FOLDS: Errand[] = [
  { slots: [['请', '别'], ['这样', '那样'], ['做', '走']], want: ['请', '这样', '做'], about: ['这样', '这样', '这样'], line: lineOf('om_do_this'), does: foldAct,
    say: V('Trong tay bạn là nếp gấp phẳng phiu. Bảo Bát Giới: HÃY LÀM NHƯ THẾ NÀY!', 'In your hands is a neat fold. Tell Pigsy: PLEASE DO IT LIKE THIS!'), said: V('Phẳng phiu! Nhưng tờ thứ hai thì...', 'How neat! But the second sheet...'),
    gag: got => told(got, ['请', '这样', '做'], manner(got, 0), manner(got, 1), [
      V('Thế là hắn khoanh tay ngồi chơi. Muốn NHỜ thì nói 请.', 'So he folds his arms and does nothing. To ASK for it, say 请.'), V('Hắn nhìn đằng kia, rồi vo tròn tờ giấy! THẾ NÀY là 这样.', 'He looks over there, and crumples the paper! LIKE THIS is 这样.'), V('Hắn đi qua đi lại, chân gấp từng nếp. LÀM là 做.', 'He walks up and down in little folds. To DO is 做.')]) },
  { slots: [['请', '别'], ['这样', '那样'], ['做', '走']], want: ['别', '那样', '做'], about: ['那样', '那样', '那样'], line: lineOf('om_not_that'), does: foldAct,
    say: V('Đằng kia hắn vo tròn mất một tờ! Kêu lên: ĐỪNG LÀM NHƯ THẾ KIA!', 'Over there he has crumpled one! Call out: DO NOT DO IT LIKE THAT!'), said: V('Hắn vuốt phẳng lại, mặt đỏ bừng. Giờ kể cho chiếc xe nghe về cô bé.', 'He smooths it out, red in the face. Now tell the bus about the girl.'),
    gag: got => told(got, ['别', '那样', '做'], manner(got, 0), manner(got, 1), [
      V('Hắn tưởng được khen, vo tròn thêm ba tờ nữa! ĐỪNG là 别.', 'He takes it for praise and crumples three more! DO NOT is 别.'), V('Đừng gấp phẳng ư? Hắn hoang mang. Tờ nhàu ở đằng KIA: 那样.', 'Not neatly? Now he is puzzled. The bad one is over THERE: 那样.'), V('Hắn đứng im, tay vẫn vo giấy. LÀM là 做.', 'He stands still, and goes on crumpling. To DO is 做.')]) },
  { slots: [['她一上车', '她一下车'], ['就', '也'], ['笑了', '走了']], want: ['她一上车', '就', '笑了'], about: ['就', '就', '就'], line: lineOf('om_smiled'), does: foldAct,
    say: V('Chiếc xe hỏi: đợi thì được gì? Kể cho nó: VỪA LÊN XE LÀ CÔ BÉ CƯỜI LIỀN!', 'What does waiting bring? asks the bus. Tell it: AS SOON AS SHE GOT ON, SHE SMILED!'),
    gag: got => told(got, ['她一上车', '就', '笑了'], `Vừa ${got[0] === '她一上车' ? 'lên' : 'xuống'} xe là bạn ấy ${got[1] === '就' ? 'liền' : 'cũng'} ${got[2] === '笑了' ? 'cười' : 'đi mất'}.`, `As soon as she got ${got[0] === '她一上车' ? 'on' : 'off'}, she ${got[1] === '就' ? 'at once' : 'also'} ${got[2] === '笑了' ? 'smiled' : 'left'}.`, [
      V('Chiếc xe xịu mặt: xuống xe thì còn gì vui! LÊN là 上.', 'The bus droops: where is the fun in getting OFF? ON is 上.'), V('Cũng? Cùng với ai? Việc sau tới LIỀN: 一…就….', 'Also? With whom? One thing right after the other: 一…就….'), V('Chiếc xe hoảng hốt mở cửa tìm. Bạn ấy CƯỜI mà: 笑.', 'The bus opens its door in a fright to look for her. She SMILED: 笑.')]) },
];

const TWO: Record<string, Step> = {
  zb_intro: road(2, halves(tell({
    who: 'villager', name: () => BUS, line: () => 'om_so_long', next: 'zb_teach1', watch: ROOM,
    enter: () => { fresh(); show('omthis', -.4, -3.6, 1.05); granny(-2.6, -2.7, { r: .3 }); an(1.5, -2.6, { r: -.3 }); it(2.9, -2.4, { r: -.5, mood: 'wave' }); place(4.9, .7); },
    text: () => V('Lần đầu tiên chiếc xe chạy chậm, và nó ngạc nhiên: “Con đường này dài thế này!” Hồi trước nó gấp hết lại cho nhanh. Còn vài nếp gấp nữa là tới giếng làng.', 'For the first time the bus goes slowly, and it is amazed: “This road is this long!” It used to fold it all up to be quick. A few more folds, and there is the well.'),
  }))),
  zb_teach1: road(2, teach({
    who: 'sandy', next: 'zb_signs1',
    list: [
      { ch: '这', word: '这么', say: V('这, “này”, bạn biết rồi. Viết lại nào!', 'You know 这, “this”. Write it once more!'), does: lesson('omthis') },
      { ch: '么', word: '这么', say: V('Thêm 么: 这么长, dài THẾ NÀY! Con đường ngay dưới chân.', 'Add 么: 这么长, THIS long! The road right at your feet.'), does: lesson('omthis') },
      { ch: '那', word: '那么', say: V('Đổi 这 thành 那, “kia”: 那么远, xa THẾ KIA!', 'Change 这 to 那, “that”: 那么远, THAT far!'), does: lesson('omthat') },
      { ch: '样', word: '这样', only: PARTS.样, say: V('Viết 羊 bên phải của 样, “kiểu”: 这样, NHƯ THẾ NÀY, tờ giấy trong tay.', 'Write 羊 on the right of 样, “manner”: 这样, LIKE THIS, the paper in your hands.'), does: lesson('omlike') },
      { ch: '样', word: '那样', only: PARTS.样, say: V('Lại 样, lần này với 那: 那样, NHƯ THẾ KIA, tờ nhàu đằng kia.', '样 again, now with 那: 那样, LIKE THAT, the crumpled one over there.'), does: lesson('omunlike') },
    ],
    after: V('么 nói về MỨC ĐỘ: dài thế này, xa thế kia. 样 nói về CÁCH LÀM.', '么 is about HOW MUCH: this long, that far. 样 is about HOW IT IS DONE.'),
  })),
  zb_signs1: road(2, impostor({
    who: 'sandy', words: ['这么', '那么', '这样', '那样'], next: 'zb_hear1',
    say: V('Gần hay xa? Mức độ hay cách làm? Tấm biển nào treo sai?', 'Near or far? How much, or how it is done? Which sign is wrong?'),
    after: V('Này, kia, 么, 样: đúng hết!', 'This, that, 么, 样: all right!'),
    rounds: [
      { said: V('Đúng! Con đường ngay dưới chân: 这么. Thêm lượt nữa.', 'Right! The road at his feet: 这么. Once more.'), stands: [
        { hz: '那么', under: thing('omthis', .95), lies: true, truth: '这么', words: ['那么', '这么'] },
        { hz: '这样', under: thing('omlike', .95), no: V('Tờ giấy phẳng trong tay: 这样 đúng rồi.', 'The neat paper in his hands: 这样 is right.'), words: ['这样'] },
        { hz: '那样', under: thing('omunlike', .95), no: V('Tờ giấy nhàu đằng kia: 那样 đúng rồi.', 'The crumpled paper over there: 那样 is right.'), words: ['那样'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '这么', under: thing('omthis', .95), no: V('Con đường ngay dưới chân: 这么 đúng rồi.', 'The road at his feet: 这么 is right.'), words: ['这么'] },
        { hz: '那么', under: thing('omthat', .95), no: V('Con đường tít đằng xa: 那么 đúng rồi.', 'The road far away: 那么 is right.'), words: ['那么'] },
        { hz: '这样', under: thing('omunlike', .95), lies: true, truth: '那样', words: ['这样', '那样'] },
      ] },
    ],
  })),
  zb_hear1: road(2, hearFour({
    row: WAYS, calls: WAY_CALLS, next: 'zb_ink1', name: () => BUS, stand: () => {},
    label: V('Nghe rồi tìm phim', 'Listen and find the film'), button: V('Phim này', 'This film'), next1: V('Đúng rồi! Nghe tiếp.', 'That is the one! Listen again.'),
    say: V('Chiếc xe nói về thứ ở gần hay ở xa, con đường hay cách gấp giấy? Tới phim đó!', 'Is the bus talking of something near or far, of a road or of folding? Go to that film!'),
    after: V('Gần xa gì bạn cũng nghe ra!', 'Near or far, you heard them all!'),
  })),
  zb_ink1: road(2, mend({
    who: 'tripitaka', words: ['这么', '那么', '这样', '那样'], trace: true, hide: true, next: 'zb_teach2',
    get only() { return { 样: PARTS.样, ...gaps({ 么: [1, 2], 那: [4, 5] }) }; },
    holes: [
      { hz: '这么长', at: 1, caption: V('dài thế này', 'this long'), line: '这么' },
      { hz: '那么远', at: 0, caption: V('xa thế kia', 'that far'), line: '那么' },
      { hz: '这样做', at: 1, caption: V('làm như thế này', 'do it like this'), line: '这样' },
      { hz: '那样做', at: 0, caption: V('làm như thế kia', 'do it like that'), line: '那样' },
    ],
    say: i => [V('Biển chỉ đường bị gấp mất chữ. “Dài THẾ này”: chữ giữa.', 'The road signs lost a letter in the folds. “THIS long”: the middle one.'), V('“Xa thế KIA”: chữ đầu.', '“THAT far”: the first one.'), V('“Làm NHƯ thế này”: phần còn thiếu bên cạnh cái cây.', '“Do it LIKE this”: what is missing beside the tree.'), V('“Làm như thế KIA”: chữ đầu.', '“Do it like THAT”: the first one.')][i],
    after: V('Bốn tấm biển thẳng lại rồi! Phía trước là rạp phim bên đường.', 'Four signs stand straight again! Ahead is a film show by the road.'),
  })),
  zb_teach2: road(2, teach({
    who: 'tripitaka', next: 'zb_signs2',
    list: [
      { ch: '就', word: '就', only: PARTS.就, say: V('Bên trái đã có 京. Viết 尤: 就, LIỀN, ngay lập tức!', '京 is there on the left. Write 尤: 就, AT ONCE!'), does: lesson('omjust') },
      { ch: '开', word: '开始', say: V('开, “mở”, bạn biết rồi: mở màn!', 'You know 开, “open”: up goes the curtain!'), does: lesson('omstart') },
      { ch: '始', word: '开始', only: PARTS.始, say: V('Bên trái có 女. Viết 台, cái sân khấu: 开始, BẮT ĐẦU!', '女 is on the left. Write 台, a stage: 开始, to START!'), does: lesson('omstart') },
      { ch: '完', word: '完', say: V('Mái nhà 宀 trên 元: 完, XONG. 看完 là xem xong.', 'A roof 宀 over 元: 完, DONE. 看完 is to finish watching.'), does: lesson('omdone') },
    ],
    after: V('一…就… là vừa… liền…, 开始 là bắt đầu, 完 là xong.', '一…就… is as soon as, 开始 to start, 完 done.'),
  })),
  zb_signs2: road(2, impostor({
    who: 'sandy', words: ['就', '开始', '完'], next: 'zb_hear2',
    say: V('Mở màn, hết phim, hay cười liền? Tấm biển nào treo sai?', 'Curtain up, the end, or a smile at once? Which sign is wrong?'),
    after: V('Đúng hết! Cất biển, nghe xem khán giả nói gì.', 'All right! Away with the signs, hear what the audience says.'),
    rounds: [
      { said: V('Đúng! Màn khép, phim hết: 完. Thêm lượt nữa.', 'Right! Curtain down, film over: 完. Once more.'), stands: [
        { hz: '开始', under: thing('omdone', .95), lies: true, truth: '完', words: ['开始', '完'] },
        { hz: '开始', under: thing('omstart', .95), no: V('Màn vừa mở: 开始 đúng rồi.', 'The curtain has just opened: 开始 is right.'), words: ['开始'] },
        { hz: '就', under: thing('omjust', .95), no: V('Vừa lên xe là cười liền: 就 đúng rồi.', 'On board and smiling at once: 就 is right.'), words: ['就'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '完', under: thing('omdone', .95), no: V('Màn khép, thanh phim đầy: 完 đúng rồi.', 'Curtain down, the bar full: 完 is right.'), words: ['完'] },
        { hz: '就', under: thing('omstart', .95), lies: true, truth: '开始', words: ['就', '开始'] },
        { hz: '就', under: thing('omjust', .95), no: V('Vừa lên xe là cười liền: 就 đúng rồi.', 'On board and smiling at once: 就 is right.'), words: ['就'] },
      ] },
    ],
  })),
  zb_hear2: road(2, hearFour({
    row: SHOWS, calls: SHOW_CALLS, next: 'zb_say', name: () => SOMEBODY, stand: () => {},
    label: V('Nghe rồi tìm phim', 'Listen and find the film'), button: V('Phim này', 'This film'), next1: V('Đúng rồi! Nghe tiếp.', 'That is the one! Listen again.'),
    say: V('Khán giả thì thầm trong bóng tối. Họ nói về phim nào?', 'The audience whispers in the dark. Which film do they mean?'),
    after: V('Bắt đầu, xong, liền: tai bạn thính thật!', 'Start, done, at once: what sharp ears!'),
  })),
  zb_say: road(2, counted(() => { turnB = 0; }, errands(beside(fold), {
    who: 'wukong', words: ['这样', '那样', '就'], whole: true, next: 'zb_ink2', rounds: FOLDS,
    after: V('Chiếc xe chớp đèn: thì ra đợi một phút là được một nụ cười!', 'The bus blinks its lights: so one minute of waiting is worth a smile!'),
  }))),
  zb_ink2: road(2, mend({
    who: 'tripitaka', words: ['就', '开始', '完'], hide: true, next: 'zb_pig',
    get only() { return { 就: PARTS.就, 始: PARTS.始, ...gaps({ 开: [2, 3], 完: [3, 4, 5, 6] }) }; },
    holes: [
      { hz: '开始看', at: [0, 1], caption: V('bắt đầu xem', 'start watching'), line: '开始' },
      { hz: '看完了', at: 1, caption: V('xem xong rồi', 'finished watching'), line: '完' },
      { hz: '就笑了', at: 0, caption: V('liền cười', 'smiled at once'), line: '就' },
    ],
    say: i => [V('Viết tờ chương trình, từ trí nhớ! “Bắt đầu xem”: mở màn, rồi cái sân khấu.', 'Write the programme, from memory! “Start watching”: open the curtain, then the stage.'), V('“Xem XONG rồi”: chữ giữa, có mái nhà.', '“FINISHED watching”: the middle one, with a roof.'), V('“LIỀN cười”: phần còn thiếu của chữ đầu.', '“Smiled AT ONCE”: what is missing from the first one.')][i],
    after: V('Tờ chương trình đủ từ đầu tới cuối!', 'The programme is whole, from start to finish!'),
  })),
  zb_pig: road(2, readable(lies({
    words: ['那么', '开始', '完', '就'], next: 'zb_fold',
    say: V('Bát Giới bán vé và quảng cáo phim. Hắn nói thật thì tới 对, nói dối thì tới 不对!', 'Pigsy sells the tickets and praises the films. If it is true, walk to 对. If not, to 不对!'),
    after: V('Khán giả đòi lại tiền vé. Bát Giới trả bằng bánh bao!', 'The audience wants its money back. Pigsy pays in buns!'),
    rounds: [
      { line: lineOf('om_film_on'), honest: false, words: ['开始'], no: V('Màn khép, thanh phim đầy: phim 完 rồi!', 'The curtain is shut and the bar is full: it is 完!'), scene: onFilm('omdone') },
      { line: lineOf('om_so_far'), honest: true, words: ['那么'], no: V('Con đường tít đằng xa: 那么远 đúng thật!', 'The road is far, far away: 那么远 is true!'), scene: onFilm('omthat') },
      { line: lineOf('om_smiled'), honest: false, words: ['就'], no: V('Đồng hồ quay mãi mà bạn ấy chưa cười: 就 gì đâu!', 'The clock goes round and she is not smiling: that is no 就!'), scene: onFilm('omlate') },
      { line: lineOf('om_seen'), honest: true, words: ['完'], no: V('Hết phim, ai cũng vỗ tay: 看完了 đúng thật!', 'The film is over and they clap: 看完了 is true!'), scene: onFilm('omdone') },
    ],
  }))),
  zb_fold: road(3, halves(tell({
    who: 'villager', name: () => GRANNY, line: () => 'om_do_this', next: 'zb_end', watch: ROOM,
    enter: () => { show('omlike', -.4, -3.6, 1.05); granny(-2.6, -2.7, { r: .3, mood: 'wave' }); an(1.5, -2.6, { r: -.3 }); it(2.9, -2.4, { r: -.5 }); place(4.9, .7); sfx.good(); },
    text: () => V('Bà vuốt nếp gấp cuối cùng: “Cứ như thế này.” Con đường duỗi ra, dài thật dài, và ở cuối đường là chiếc giếng làng. Mọi bến đều ở đúng chỗ của mình.', 'She smooths out the last fold: “Just like this.” The road stretches out, long, long, and at the end of it stands the village well. Every stop is back in its place.'),
  }))),
  zb_end: road(3, {
    who: 'wukong', next: 'zc_intro', read: true, apart: true, watch: () => ROOM, card: () => wonCard(ONEMORE_B, g),
    enter: () => { show('omticket', -.4, -3.4, .9); granny(-2.6, -2.7, { r: .3 }); an(1.5, -2.6, { r: -.3, mood: 'cheer' }); it(2.9, -2.4, { r: -.5, mood: 'cheer' }); place(4.9, .7); tomorrow(...ONEMORE_B); sfx.win(); later(.6, () => say(lineOf('om_seen'))); },
    say: V('Con đường mở hết rồi, giếng làng ngay trước mặt! Còn một bữa tiệc phải làm lại. Đi tiếp, hay nghỉ một đêm?', 'The road is all open, and there is the well! One party still has to be held again. Go on, or rest for the night?'),
  }),
};

// ---- Chapter 28C: A minute later ------------------------------------------------------------------------------------------------------
const HANDS: Row = {
  self: { x: -4.2, put: x => show('omself', x, .1, .98), is: V('Một mình bê hộp quà, mũi tên chỉ vào chính mình: 自己.', 'One boy lifts the box, and the arrow points back at him: 自己.') },
  unready: { x: -1.4, put: x => show('omunready', x, .1, .98), is: V('Bàn trống, chưa ô nào được gạch: chưa chuẩn bị gì cả.', 'An empty table, and nothing ticked: nothing is prepared.') },
  together: { x: 1.4, put: x => show('omtogether', x, .1, .98), is: V('Bốn người khiêng chung một sợi mì: 一起.', 'Four people carry one long noodle: 一起.') },
  ready: { x: 4.2, put: x => show('omready', x, .1, .98), is: V('Quà đủ, danh sách gạch hết: 准备好了.', 'The gifts are there and the list is ticked off: 准备好了.') },
};
const HAND_CALLS: Call[] = [
  { need: 'ready', words: ['准备'], short: 'om_ready', full: 'om_ready', meant: V('我准备好了: tôi CHUẨN BỊ xong rồi.', '我准备好了: I am READY.') },
  { need: 'self', words: ['自己'], short: 'om_myself', full: 'om_myself_not', meant: V('我自己来: để TỰ TÔI làm.', '我自己来: I will do it MYSELF.') },
  { need: 'together', words: ['一起'], short: 'om_go', full: 'om_go_not', meant: V('我们一起走吧: CÙNG đi nhé.', '我们一起走吧: let us go TOGETHER.') },
];
const HOPES: Row = {
  wait: { x: -4.2, put: x => show('omwait', x, .1, .98), is: V('Mấy người ngồi chung một ghế, nhìn đồng hồ: 一起等.', 'They sit on one bench and watch the clock: 一起等.') },
  hope: { x: -1.4, put: x => show('omhope', x, .1, .98), is: V('Bạn ấy nhìn trời, nghĩ tới người khách chưa tới: 希望.', 'She looks at the sky and thinks of a guest who is not there yet: 希望.') },
  rush: { x: 1.4, put: x => show('omrush', x, .1, .98), is: V('Chiếc xe phóng ào ào, có nghỉ đâu.', 'The bus is racing along. That is no rest.') },
  rest: { x: 4.2, put: x => show('omrest', x, .1, .98), is: V('Chiếc xe ngủ dưới tấm chăn: 让它休息.', 'The bus sleeps under a blanket: 让它休息.') },
};
const HOPE_CALLS: Call[] = [
  { need: 'rest', words: ['让'], short: 'om_rest', full: 'om_rest', meant: V('让它休息一下吧: ĐỂ nó nghỉ một chút.', '让它休息一下吧: LET it rest a little.') },
  { need: 'hope', words: ['希望'], short: 'om_hope', full: 'om_hope', meant: V('我希望你能来: tôi MONG bạn tới được.', '我希望你能来: I HOPE you can come.') },
  { need: 'wait', words: ['一起'], short: 'om_wait', full: 'om_wait', meant: V('我们一起等吧: CÙNG đợi nhé.', '我们一起等吧: let us wait TOGETHER.') },
];
let turnC = 0;
const wish = (): void => { granny(-3.7, .2, { r: .4 }); show(turnC === 0 ? 'omhope' : turnC === 1 ? 'omrest' : 'omwait', 4, -.3, .8); };
const wishAct = (_: string[], right: boolean): void => {
  clearCloth(); granny(-2.2, .3, { r: .4, mood: right ? 'cheer' : 'sad' }); show(right ? turnC === 0 ? 'omhope' : turnC === 1 ? 'omrest' : 'omwait' : turnC === 1 ? 'omrush' : 'omunready', .9, .1, 1.15); poof(right); if (right) turnC++;
};
const pickOf = (got: string[], k: 0 | 1, words: Record<string, [string, string]>): string => got.map(x => words[x][k]).join(' ');
const PARTY: Record<string, [string, string]> = { 我希望: ['Tôi mong', 'I hope'], 我不想: ['Tôi không muốn', 'I do not want that'], 你跟我们: ['bạn cùng chúng tôi', 'you, with us,'], 他跟我们: ['anh ấy cùng chúng tôi', 'he, with us,'], 一起过生日: ['mừng sinh nhật', 'will spend the birthday'], 一起走路: ['đi bộ', 'will walk'] };
const LETIT: Record<string, [string, string]> = { 让它: ['Để nó', 'Let it'], 让我: ['Để tôi', 'Let me'], 休息一下吧: ['nghỉ một chút đi', 'rest a little'], 开始工作吧: ['bắt đầu làm việc đi', 'start work'] };
const WAITS: Record<string, [string, string]> = { 我们: ['Chúng ta', 'We'], 你: ['Bạn', 'You'], 一起: ['cùng', 'together'], 自己: ['tự mình', 'alone'], 等吧: ['đợi nhé', 'wait'], 走吧: ['đi nhé', 'leave'] };
const WISHES: Errand[] = [
  { slots: [['我希望', '我不想'], ['你跟我们', '他跟我们'], ['一起过生日', '一起走路']], want: ['我希望', '你跟我们', '一起过生日'], about: ['希望', '一起', '一起'], line: lineOf('om_party'), does: wishAct,
    say: V('Viết lại thiệp mời cho chiếc xe: TÔI MONG BẠN MỪNG SINH NHẬT CÙNG CHÚNG TÔI.', 'Write the bus a new invitation: I HOPE YOU WILL SPEND THE BIRTHDAY WITH US.'), said: V('Đèn xe đỏ lên. Nhưng nó mệt lắm rồi, còn đòi chạy thêm một vòng!', 'Its lights turn red. But it is so tired, and wants to do one more round!'),
    gag: got => told(got, ['我希望', '你跟我们', '一起过生日'], `${pickOf(got, 0, PARTY)}.`, `${pickOf(got, 1, PARTY)}.`, [
      V('Mời kiểu gì mà buồn thế! MONG là 希望.', 'What a sad invitation! To HOPE is 希望.'), V('Bát Giới tưởng mời hắn. Đang nói với chiếc xe mà: 你!', 'Pigsy thinks it is for him. We are talking to the bus: 你!'), V('Đi bộ thì chiếc xe biết làm sao! MỪNG SINH NHẬT là 过生日.', 'How is a bus to WALK? To spend a birthday is 过生日.')]) },
  { slots: [['让它', '让我'], ['休息一下吧', '开始工作吧']], want: ['让它', '休息一下吧'], about: ['让', '让'], line: lineOf('om_rest'), does: wishAct,
    say: V('Bà lấy tấm chăn ra. Nói giúp chiếc xe: ĐỂ NÓ NGHỈ MỘT CHÚT ĐI!', 'Grandma gets out a blanket. Speak up for the bus: LET IT REST A LITTLE!'), said: V('Chăn đắp kín mui, động cơ thở nhẹ. Giờ tới lượt chúng ta.', 'The blanket covers its roof, and the engine breathes softly. Now it is our turn.'),
    gag: got => told(got, ['让它', '休息一下吧'], `${pickOf(got, 0, LETIT)}.`, `${pickOf(got, 1, LETIT)}.`, [
      V('Bát Giới chui tọt vào chăn! Người cần nghỉ là chiếc xe: 它.', 'Pigsy dives under the blanket! It is the bus that needs it: 它.'), V('Nó chạy vụt đi ngay! NGHỈ là 休息.', 'Off it shoots! To REST is 休息.')]) },
  { slots: [['我们', '你'], ['一起', '自己'], ['等吧', '走吧']], want: ['我们', '一起', '等吧'], about: ['一起', '一起', '一起'], line: lineOf('om_wait'), does: wishAct,
    say: V('Còn một người khách chưa tới. Rủ mọi người: CHÚNG TA CÙNG ĐỢI NHÉ!', 'One guest is still missing. Ask everybody: LET US WAIT TOGETHER!'),
    gag: got => told(got, ['我们', '一起', '等吧'], `${pickOf(got, 0, WAITS)}.`, `${pickOf(got, 1, WAITS)}.`, [
      V('Ai cũng chỉ sang người bên cạnh. CHÚNG TA là 我们.', 'Everybody points at the next one. WE is 我们.'), V('Thế là mỗi người ngồi một góc, buồn thiu. CÙNG NHAU là 一起.', 'So each of them sits in a corner, looking glum. TOGETHER is 一起.'), V('Lại đi trước một phút nữa sao? ĐỢI là 等.', 'Off again, a minute too soon? To WAIT is 等.')]) },
];

/** The words of Land 2, from the list itself, and how many of them are learned. */
const land = (): LandCount => countLand(save, [...book.byId.keys()].filter(id => id.startsWith('hsk2_')), RULES);
/** Up to so many missing words at one visit to the well. */
const SHEET = tune.ticket_words, WELL = { x: 0, z: -1.6, px: 0, pz: 3.2 };
/** Practice for the words that are still missing: each is asked in a way it has not passed yet. The checkpoint stays at the end of the stage. */
function practise(): void {
  const all = pool(), can = (id: string): ReturnType<typeof kindsFor> => { const kinds = kindsFor(id, all.length, true), open = kinds.filter(k => !save.words[id]?.kinds.includes(k)); return open.length ? open : kinds; };
  const asked = planGate({ ids: land().missing.slice(0, SHEET), can, pool: all, alike, easierAfter: tune.easier_after, save, rng }), steps: Record<string, Step> = {};
  if (!asked.length) return;
  asked.forEach((question, i) => {
    const s = ask(question, WELL, { who: 'tripitaka', buttons: () => [{ text: V('Thôi, để sau', 'Enough for now'), key: 'G', press: () => to('zc_end') }], next: i < asked.length - 1 ? `zc_slip${i + 1}` : 'zc_end' });
    steps[`zc_slip${i}`] = { ...s, enter: () => { clearCloth(); hour(.28); scenery.now = 'stop'; scenery.unfold = 3; place(WELL.px, WELL.pz); s.enter?.(); } };
  });
  addSteps(steps, 'zc_slip'); to('zc_slip0');
}
/** What the notebook at the well says. */
const tally = (): string => {
  const n = land(), left = n.missing.slice(0, SHEET).map(id => book.byId.get(id)!.hanzi).join(' · ') + (n.missing.length > SHEET ? '…' : '');
  return `<p id="land2">${T(V(`Sổ vé vùng 2: đã thuộc ${n.done}/${n.total} từ.`, `Land 2 ticket book: ${n.done}/${n.total} words learned.`))}${left ? ` ${T(V('Còn thiếu', 'Still missing'))}: ${left}` : ''}</p>`;
};

const waitInk = (next: NonNullable<Step['next']>, say0: Both, after: Both): Step => road(3, mend({
  who: 'tripitaka', words: ['等'], hide: true, next, holes: [{ hz: '等', at: 0, caption: V('đợi', 'to wait'), line: '等' }], say: () => say0, after,
  onWhole: () => { clearCloth(); show('omticketwait', -3.2, -2.2, .9); sfx.good(); },
}));
const THREE: Record<string, Step> = {
  zc_intro: road(3, halves(tell({
    who: 'villager', name: () => GRANNY, line: () => 'om_ready', next: 'zc_teach1', watch: ROOM,
    enter: () => { fresh(); show('omready', -.4, -3.6, 1.05); granny(-2.6, -2.7, { r: .3, mood: 'wave' }); an(1.5, -2.6, { r: -.3, mood: 'cheer' }); it(2.9, -2.4, { r: -.5, mood: 'cheer' }); place(4.9, .7); },
    text: () => V('Trưa nay, bên giếng làng: “Bà chuẩn bị xong rồi!” Cùng bàn tiệc, cùng tấm thiệp, nhưng lần này chiếc xe đã đứng sẵn ở đây. Chỉ còn việc của chúng ta.', 'Noon, at the village well: “I am ready!” The same table and the same invitation, but this time the bus is already here. The rest is up to us.'),
  }))),
  zc_teach1: road(3, teach({
    who: 'sandy', next: 'zc_signs1',
    list: [
      { ch: '准', word: '准备', only: PARTS.准, say: V('Bên trái có 冫. Viết 隹, con chim: 准.', '冫 is on the left. Write 隹, a bird: 准.'), does: lesson('omready') },
      { ch: '备', word: '准备', say: V('Viết 备: 准备, CHUẨN BỊ. Danh sách gạch hết!', 'Write 备: 准备, to PREPARE. The whole list is ticked!'), does: lesson('omready') },
      { ch: '自', word: '自己', say: V('自 vốn là hình cái mũi. Người ta chỉ vào mũi mình để nói “tôi”.', '自 was once a picture of a nose. People point at their nose to say “me”.'), does: lesson('omself') },
      { ch: '己', word: '自己', say: V('Thêm 己: 自己, TỰ MÌNH. Đừng ai giúp nhé!', 'Add 己: 自己, ONESELF. Nobody help!'), does: lesson('omself') },
      { ch: '起', word: '一起', only: PARTS.起, say: V('Phần 己 còn đó. Viết 走: 起. 一起, CÙNG NHAU!', '己 is there again. Write 走: 起. 一起, TOGETHER!'), does: lesson('omtogether') },
    ],
    after: V('准备 là chuẩn bị, 自己 là tự mình, 一起 là cùng nhau.', '准备 is to prepare, 自己 oneself, 一起 together.'),
  })),
  zc_signs1: road(3, impostor({
    who: 'sandy', words: ['准备', '自己', '一起'], next: 'zc_hear1',
    say: V('Ai làm một mình, ai làm cùng nhau? Tấm biển nào treo sai?', 'Who does it alone, and who with others? Which sign is wrong?'),
    after: V('Việc nào biển nấy! Giờ nghe họ gọi nhau.', 'Every job has its sign! Now hear them call to each other.'),
    rounds: [
      { said: V('Đúng! Bốn người một sợi mì: 一起. Thêm lượt nữa.', 'Right! Four people, one noodle: 一起. Once more.'), stands: [
        { hz: '自己', under: thing('omtogether', .95), lies: true, truth: '一起', words: ['自己', '一起'] },
        { hz: '自己', under: thing('omself', .95), no: V('Bạn ấy bê một mình: 自己 đúng rồi.', 'He lifts it alone: 自己 is right.'), words: ['自己'] },
        { hz: '准备', under: thing('omready', .95), no: V('Danh sách gạch hết: 准备 đúng rồi.', 'The list is ticked off: 准备 is right.'), words: ['准备'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '一起', under: thing('omtogether', .95), no: V('Bốn người một sợi mì: 一起 đúng rồi.', 'Four people, one noodle: 一起 is right.'), words: ['一起'] },
        { hz: '一起', under: thing('omready', .95), lies: true, truth: '准备', words: ['一起', '准备'] },
        { hz: '自己', under: thing('omself', .95), no: V('Bạn ấy bê một mình: 自己 đúng rồi.', 'He lifts it alone: 自己 is right.'), words: ['自己'] },
      ] },
    ],
  })),
  zc_hear1: road(3, hearFour({
    row: HANDS, calls: HAND_CALLS, next: 'zc_ink1', name: () => SOMEBODY, stand: () => {},
    label: V('Nghe rồi tìm phim', 'Listen and find the film'), button: V('Phim này', 'This film'), next1: V('Đúng rồi! Nghe tiếp.', 'That is the one! Listen again.'),
    say: V('Ai vừa nói câu đó? Tới đúng người đang làm việc ấy!', 'Who said that? Go to the one who is doing it!'),
    after: V('Bạn nghe ra hết! Bàn tiệc sắp xong.', 'You heard them all! The table is nearly done.'),
  })),
  zc_ink1: road(3, mend({
    who: 'tripitaka', words: ['准备', '自己', '一起'], trace: true, hide: true, next: 'zc_teach2',
    get only() { return { 起: PARTS.起, ...gaps({ 备: [3, 4, 5, 6, 7], 自: [3, 4, 5], 己: [1, 2] }) }; },
    holes: [
      { hz: '准备好', at: 1, caption: V('chuẩn bị xong', 'all prepared'), line: '准备' },
      { hz: '自己做', at: [0, 1], caption: V('tự làm', 'made by oneself'), line: '自己' },
      { hz: '一起吃', at: 1, caption: V('cùng ăn', 'eat together'), line: '一起' },
    ],
    say: i => [V('Thẻ tên trên bàn bị dính nước mì. “Chuẩn bị xong”: chữ giữa.', 'Soup has dripped on the table cards. “All prepared”: the middle one.'), V('“Tự làm”: cái mũi, rồi chữ đi cùng nó.', '“Made by oneself”: the nose, then the one that goes with it.'), V('“Cùng ăn”: phần còn thiếu của chữ giữa.', '“Eat together”: what is missing from the middle one.')][i],
    after: V('Thẻ nào cũng đọc được rồi! Nhưng vẫn còn một chỗ trống.', 'Every card can be read again! But one place is still empty.'),
  })),
  zc_teach2: road(3, teach({
    who: 'tripitaka', next: 'zc_signs2',
    list: [
      { ch: '希', word: '希望', say: V('Viết 希: dưới có 巾, tấm khăn đang vẫy.', 'Write 希: below is 巾, a cloth that waves.'), does: lesson('omhope') },
      { ch: '望', word: '希望', only: PARTS.望, say: V('Trên đã có mặt trăng 月. Viết 王: 希望, MONG!', 'The moon 月 is up there already. Write 王: 希望, to HOPE!'), does: lesson('omhope') },
      { ch: '让', word: '让', say: V('Lời nói 讠 + 上: 让, ĐỂ cho ai làm gì. 让它休息: để nó nghỉ.', 'Speech 讠 + 上: 让, to LET. 让它休息: let it rest.'), does: lesson('omrest') },
    ],
    after: V('希望 là mong, 让 là để cho.', '希望 is to hope, 让 to let.'),
  })),
  zc_signs2: road(3, impostor({
    who: 'sandy', words: ['希望', '让', '一起'], next: 'zc_hear2',
    say: V('Mong, để cho, hay cùng nhau? Tấm biển nào treo sai?', 'Hope, let, or together? Which sign is wrong?'),
    after: V('Đúng hết! Chiếc xe vẫn ngủ, nghe thật khẽ thôi.', 'All right! The bus is still asleep, so listen softly.'),
    rounds: [
      { said: V('Đúng! Để chiếc xe ngủ: 让. Thêm lượt nữa.', 'Right! They let the bus sleep: 让. Once more.'), stands: [
        { hz: '希望', under: thing('omrest', .95), lies: true, truth: '让', words: ['希望', '让'] },
        { hz: '希望', under: thing('omhope', .95), no: V('Bạn ấy nghĩ tới người khách: 希望 đúng rồi.', 'She thinks of the guest: 希望 is right.'), words: ['希望'] },
        { hz: '一起', under: thing('omwait', .95), no: V('Ngồi đợi chung một ghế: 一起 đúng rồi.', 'Waiting on one bench: 一起 is right.'), words: ['一起'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '让', under: thing('omhope', .95), lies: true, truth: '希望', words: ['让', '希望'] },
        { hz: '让', under: thing('omrest', .95), no: V('Để chiếc xe ngủ: 让 đúng rồi.', 'They let the bus sleep: 让 is right.'), words: ['让'] },
        { hz: '一起', under: thing('omwait', .95), no: V('Ngồi đợi chung một ghế: 一起 đúng rồi.', 'Waiting on one bench: 一起 is right.'), words: ['一起'] },
      ] },
    ],
  })),
  zc_hear2: road(3, hearFour({
    row: HOPES, calls: HOPE_CALLS, next: 'zc_say', name: () => SOMEBODY, stand: () => {},
    label: V('Nghe rồi tìm phim', 'Listen and find the film'), button: V('Phim này', 'This film'), next1: V('Đúng rồi! Nghe tiếp.', 'That is the one! Listen again.'),
    say: V('Mọi người thì thầm quanh bàn tiệc. Họ nói về phim nào?', 'They are whispering round the table. Which film do they mean?'),
    after: V('Bạn nghe ra cả tiếng thì thầm!', 'You can even hear a whisper!'),
  })),
  zc_say: road(3, counted(() => { turnC = 0; }, errands(beside(wish), {
    who: 'wukong', words: ['希望', '让', '一起'], whole: true, next: 'zc_ink2', rounds: WISHES,
    after: V('Không ai nhìn đồng hồ nữa. Cả bàn tiệc cùng ngồi đợi.', 'Nobody looks at the clock any more. The whole table waits together.'),
  }))),
  zc_ink2: road(3, mend({
    who: 'tripitaka', words: ['希望', '让'], hide: true, next: 'zc_pig',
    get only() { return { 望: PARTS.望, ...gaps({ 希: [2, 3, 4, 5, 6], 让: [2, 3, 4] }) }; },
    holes: [
      { hz: '希望你来', at: [0, 1], caption: V('mong bạn tới', 'hope you come'), line: '希望' },
      { hz: '让它休息', at: 0, caption: V('để nó nghỉ', 'let it rest'), line: '让' },
    ],
    say: i => [V('Viết thiệp cho người khách cuối cùng, từ trí nhớ! “Mong bạn tới”: tấm khăn vẫy, rồi phần dưới mặt trăng.', 'Write to the last guest, from memory! “Hope you come”: the waving cloth, then what is under the moon.'), V('Và tấm biển treo trước xe, “để nó nghỉ”: chữ đầu, có lời nói bên trái.', 'And the sign on the bus, “let it rest”: the first one, with speech on its left.')][i],
    after: V('Thiệp đã viết xong, đặt ngay ở chỗ còn trống.', 'The card is written, and lies at the empty place.'),
  })),
  zc_pig: road(3, readable(lies({
    words: ['准备', '自己', '一起', '让'], next: 'zc_ticket',
    say: V('Bát Giới làm quản tiệc. Hắn báo đúng thì tới 对, báo sai thì tới 不对!', 'Pigsy is master of ceremonies. If his report is true, walk to 对. If not, to 不对!'),
    after: V('Quản tiệc bị bắt quả tang ngậm bánh kem. Bàn tiệc vẫn còn nguyên!', 'The master of ceremonies has cream on his snout. But the table is safe!'),
    rounds: [
      { line: lineOf('om_ready'), honest: false, words: ['准备'], no: V('Danh sách chưa gạch ô nào: chưa 准备 gì cả!', 'Not one box is ticked: nothing is 准备 yet!'), scene: onFilm('omunready') },
      { line: lineOf('om_go'), honest: true, words: ['一起'], no: V('Bốn người khiêng chung mà: 一起 đúng thật!', 'Four of them carry it: 一起 is true!'), scene: onFilm('omtogether') },
      { line: lineOf('om_rest'), honest: true, words: ['让'], no: V('Chăn đắp kín, xe ngủ khì: 让它休息 đúng thật!', 'A blanket and a sleeping bus: 让它休息 is true!'), scene: onFilm('omrest') },
      { line: lineOf('om_myself'), honest: false, words: ['自己'], no: V('Bốn người cùng khiêng, có ai 自己 đâu!', 'Four people carry it. Nobody does it 自己!'), scene: onFilm('omtogether') },
    ],
  }))),
  zc_ticket: waitInk(() => { save.at.onemore_help = q.miss ? '1' : ''; return 'zc_film'; },
    V('Tấm vé nhòe chỉ còn một chỗ trống. Chiếc xe cả đời chỉ biết CHẠY. Viết cho nó chữ “đợi”, từ trí nhớ!', 'The smudged ticket has one empty space. All its life the bus knew only RUN. Write it the word “wait”, from memory!'),
    V('Tre 竹 ở trên, chùa 寺 ở dưới: 等! Chiếc xe đứng yên. Một phút bắt đầu trôi.', 'Bamboo 竹 above, a temple 寺 below: 等! The bus stands still. A minute begins to pass.')),
  zc_film: road(3, halves(tell({
    who: 'villager', name: () => ALL, line: () => 'om_wait', next: 'zc_guest', watch: ROOM,
    enter: () => { show('omscreen', -.6, -4.3, .98); it(2.4, -2.1, { r: -.5 }); an(-2.6, -2, { r: .4 }); place(4.9, .7); },
    text: () => V('Trên màn chiếu bóng, một phút trôi qua. Không ai đứng dậy. Kim đỏ đi hết một vòng... và có ai đó lăn bánh vào vùng sáng. Người khách cuối cùng!', 'On the shadow screen a minute goes by. Nobody gets up. The red hand goes all the way round... and somebody rolls into the light. The last guest!'),
  }))),
  zc_guest: road(3, halves(tell({
    who: 'villager', name: () => ALL, line: () => 'om_hbd', next: 'zc_photo', watch: ROOM,
    enter: () => { show('omtable', -1.3, -3.4, .95); show('omguest', 1.6, -3.3, 1.05); granny(-2.7, -4.3, { r: .3, mood: 'cheer' }); it(2.9, -1.9, { r: -.5, mood: 'cheer' }); place(4.9, .7); sfx.win(); },
    text: () => V('Là chính chiếc xe! Bọn trẻ vẽ nó bằng giấy, nhỏ vừa đúng một chỗ ngồi. Bà mở nắp tô mì: sợi mì dài bằng cả con đường. Chúc mừng sinh nhật!', 'It is the bus itself! The children drew it on paper, just small enough for a seat at the table. Grandma lifts the lid: a noodle as long as the road. Happy birthday!'),
  }))),
  zc_photo: road(3, halves(tell({
    who: 'villager', name: () => EATER, line: () => 'om_here', next: 'zc_candles', watch: ROOM,
    enter: () => { show('omphoto', -.6, -3.9, 1.05); it(2.2, -2.5, { r: -.4, mood: 'wave' }); an(-2.7, -2.4, { r: .4, mood: 'cheer' }); place(4.9, .7); save.at.photo = 'here'; store(); sfx.good(); },
    text: () => V('Quỷ Nuốt Chữ lấy tấm ảnh lớp ra. Nó từng nuốt mất dòng chữ dưới ảnh. Giờ nó tự tay viết lại, nắn nót từng nét: 我们都在这儿. Chúng ta đều ở đây.', 'The Word-Eater gets out the class photo. It once ate the line under it. Now it writes a new one by its own hand, stroke by careful stroke: 我们都在这儿. We are all here.'),
  }))),
  zc_candles: road(3, halves(tell({
    who: 'villager', name: () => BUS, line: () => 'om_here', next: () => save.at.onemore_help ? 'zc_again' : 'zc_end', watch: ROOM,
    enter: () => { show('omtableout', -1.3, -3.4, .95); show('omguest', 1.6, -3.3, 1.05); granny(-2.7, -4.3, { r: .3, mood: 'cheer' }); it(2.9, -1.9, { r: -.5, mood: 'cheer' }); place(4.9, .7); sfx.win(); },
    text: () => V('Chiếc xe không có miệng, nên nó thổi nến bằng CỬA: phụt! Tắt hết, bay luôn cả mũ Bát Giới. Tối đó nó không chạy đi đâu cả. Nó đợi mọi người ăn xong.', 'A bus has no mouth, so it blows out the candles with its DOORS: whoosh! Out they go, and Pigsy’s hat as well. That night it drives nowhere. It waits until everyone has eaten.'),
  }))),
  zc_again: waitInk('zc_end',
    V('Chiếc xe chìa thêm một tấm vé nhòe: “Viết cho tôi lần nữa!” Lần này không cần nhắc: chữ “đợi”.', 'The bus holds out another smudged ticket: “Write it for me again!” No help this time: “wait”.'),
    V('等! Lần này là của riêng bạn. Chiếc xe dán tấm vé lên kính.', '等! This one is all yours. The bus sticks the ticket on its window.')),
  zc_end: road(3, {
    who: 'wukong', read: true, apart: true, next: 'l3s29a_intro', watch: () => ROOM, card: () => wonCard(ONEMORE_C, g).replace(/<p>.*<\/p>$/, tally()),
    buttons: () => [...land().missing.length ? [{ text: V('Luyện từ còn thiếu', 'Practise missing words'), key: 'T', press: practise }] : [], { text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('za_intro') }],
    enter: () => { show('omblank', -.9, -3.5, 1); an(-3.2, -2.6, { r: .4 }); it(1.6, -2.5, { r: -.3, mood: 'wave' }); granny(3, -2.4, { r: -.5, mood: 'wave' }); place(4.9, .7); save.at.ticket = 'blank'; save.at.photo = 'here'; tomorrow(...ONEMORE_C); sfx.win(); later(.6, () => say(lineOf('om_where'))); },
    say: V('Sáng hôm sau, bên giếng có tấm vé mới tinh, nơi đến để trống. Chiếc xe hỏi: BẠN muốn đi đâu?', 'The next morning a new ticket leans on the well, its destination blank. The bus asks: where do YOU want to go?'),
  }),
};

for (const [steps, from] of [[ONE, 'za_intro'], [TWO, 'zb_intro'], [THREE, 'zc_intro']] as const) onMeadow(steps, from, V('Thêm một phút nữa', 'One more minute'));
