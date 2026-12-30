// Lost at the Festival (design/stage-11-plan.md): Stage 11, on from the end of Stage 10. Xiaoming has a name again and looks for his home.
// Chapter 1 asks politely and meets his mother without knowing it, chapter 2 runs after him from here to there, chapter 3 finds the house.
import { muted, say, sfx } from '../audio';
import { lineOf } from '../content/content';
import type { Both } from '../game/types';
import { pictureCard, wonCard } from '../play/cards';
import { WIDE, YARD, byEar, type Craft, type Heard, type Stand } from '../play/craft';
import { hunt } from '../play/crowd';
import { mend } from '../play/mend';
import { order as errands } from '../play/order';
import { V, g, me, q, to, type Focus, type Step } from '../play/play';
import { clearCloth, scenery, spread, type Guest } from '../world/picnic';
import { burst } from '../world/scene';
import { askerName, craft, fresh, gaps, impostor, lies, no, poof, show, teach, wish } from './feast';
import { itsName } from './name';
import { CLOTH, fit, hour, later, near, onMeadow, place, put, serve, speech, tell, tomorrow, type Wish } from './picnic';

/** The new words of the three chapters. */
export const POLITE = ['请问', '找', '哪里', '对不起', '没关系', '不客气'], PLACES = ['这儿', '那儿', '这里', '那里', '这边', '那边', '边'], HOME = ['前', '后', '外', '到'];
const GOLD = [0xffc23a, 0xfff1cf, 0xff8a2a], NIGHT = -.42;
const MING = V('Tiểu Minh', 'Xiaoming'), MOTHER = V('Người mẹ', 'The mother'), WOMAN = V('Người phụ nữ áo cam', 'The woman in orange');
/** The step takes place at the festival, or in the lane behind it. */
export const at = (where: typeof scenery.now) => (s: Step): Step => { const { enter } = s; s.enter = () => { scenery.now = where; hour(NIGHT); enter?.(); }; return s; };
const fair = at('fair'), lane = at('lane');
/** Who comes in with the sound off reads the line instead of hearing it. Then it is no listening test, and proves nothing about the words. */
export const readable = (s: Step): Step => {
  const kind = Object.getOwnPropertyDescriptor(s, 'kind')!, words = Object.getOwnPropertyDescriptor(s, 'words')!, task = s.say, { enter } = s; let reading = false;
  const own = <T>(d: PropertyDescriptor): T => (d.get ? d.get.call(s) : d.value) as T;
  return Object.defineProperties(s, {
    kind: { get: () => reading ? undefined : own(kind) }, words: { get: () => reading ? [] : own(words) }, ears: { get: () => !reading },
    say: { value: () => { const t = (typeof task === 'function' ? task() : task) as Both; return reading ? V(`${t.vi} Đọc nhé: ${s.line}`, `${t.en} Read it: ${s.line}`) : t; } },
    enter: { value: () => { reading = muted; enter?.(); }, writable: true },
  });
};
/** The step's own words, when its helper names others. */
export const about = (s: Step, words: string[], card?: string[]): Step => Object.defineProperties(s, { words: { value: words }, ...card && { card: { value: () => pictureCard(card) } } });
/** The place is put back by who: they stand beside the boards, in front of nobody. */
export const beside = (who: () => void): Craft => ({ ...craft, settle: () => { clearCloth(); who(); } });
const shine = (y = 1.6): void => burst(0, y, -2, 28, GOLD);
export const child = (x: number, z: number, more: Partial<Guest> = {}): void => put('di', x, z, more), mother = (x: number, z: number, more: Partial<Guest> = {}): void => put('mama', x, z, more);
const small = (x: number, z: number, more: Partial<Guest> = {}): void => put('eater', x, z, more);
/** Pigsy, the child and the Word-Eater, who came along. */
const company = (): void => { put('pigsy', -2.9, -2.8, { r: .3, mood: 'cheer' }); child(-.9, -2.5, { r: .1, mood: 'wave' }); small(.9, -2.6, { r: -.2, mood: 'wave' }); };

// ---- Chapter 1: excuse me ------------------------------------------------------------------------------------------------------
let turn = 0;
/** What happened, and what is said to the player. They stand before the gaps of the three boards, so that every board can be read. */
const MANNERS = [
  () => { put('mei', -1.55, 1.5, { r: .4, mood: 'sad' }); spread.set('spill', { x: -.2, z: 2.1, size: .7 }); put('pigsy', 1.55, 1.5, { r: -.4 }); },
  () => { put('ba', -1.55, 1.5, { r: .4, mood: 'sad' }); put('pigsy', 1.55, 1.5, { r: -.4, mood: 'angry' }); later(.7, () => say('对不起')); },
  () => { put('ma', -1.55, 1.5, { r: .4, mood: 'cheer' }); show('lamp小雨', 1.55, 1.5, .8); later(.7, () => say(lineOf('lf_thank_you'))); },
];
const REPLY: Record<string, Both> = {
  谢谢: V('谢谢: “Cảm ơn”?! Bát Giới cảm ơn cô bé vì được... giẫm lên táo của cô. Cô bé òa khóc.', '谢谢: “Thank you”?! Pigsy thanks the girl for letting him... trample on her apples. She bursts into tears.'),
  没关系: V('没关系: “Không sao!” Làm đổ đồ của người ta mà lại tự bảo không sao! Câu đó phải để cô bé nói.', '没关系: “No harm done!” He spills her apples and tells HER it does not matter! That is for her to say.'),
  好吃: V('好吃: “Ngon lắm!” Bác lái đò nhìn xuống chân Bát Giới, rồi nhìn hắn, rồi lùi ba bước.', '好吃: “Delicious!” The ferryman looks at Pigsy’s foot, looks at Pigsy, and takes three steps back.'),
  太贵: V('太贵: “Đắt quá!” Cô hàng xóm ngơ ngác: “Tôi cảm ơn thôi, có bán gì đâu?”', '太贵: “Too expensive!” The neighbour blinks: “I only said thank you, I am not selling anything!”'),
};
const REPLY2: Record<string, Both> = {
  谢谢: V('谢谢: “Cảm ơn vì đã giẫm lên chân tôi!” Bác lái đò tưởng thật, định giẫm thêm cái nữa.', '谢谢: “Thank you for stepping on my foot!” The ferryman takes him at his word and is about to do it again.'),
  对不起: V('对不起: cô vừa cảm ơn mà bạn lại xin lỗi! Cô kiểm tra chiếc đèn từ trên xuống dưới: “Bạn làm hỏng gì à?”', '对不起: she thanks you, and you apologise! She checks the lantern from top to bottom: “Did you break something?”'),
};
const polite = (): Step => {
  const s = errands({ ...craft, settle: () => { clearCloth(); MANNERS[turn](); } }, { who: 'sandy', words: ['对不起', '没关系', '不客气'], whole: true, next: 'la_teach2', after: V('Có lỗi: 对不起. Đáp lại lời xin lỗi: 没关系. Đáp lại lời cảm ơn: 不客气.', 'When you are at fault: 对不起. To answer a sorry: 没关系. To answer a thank-you: 不客气.'), rounds: [
    { slots: [['对不起', '谢谢', '没关系']], want: ['对不起'], line: '对不起', gag: ([w]) => REPLY[w], does: (_, right) => { clearCloth(); put('pigsy', -1, .4, { r: .6, mood: right ? 'sad' : 'cheer' }); put('mei', 1, .4, { r: -.6, mood: right ? 'cheer' : 'sad' }); poof(right); if (right) turn = 1; }, say: V('Bát Giới thấy hàng bánh bao, lao vèo qua đám đông. Rầm! Táo của cô bé lăn khắp nơi. Hắn phải nói gì?', 'Pigsy sees a bun stall and charges through the crowd. Crash! The little girl’s apples roll everywhere. What must he say?'), said: V('Cô bé nín khóc, cả hai cùng nhặt táo.', 'She stops crying, and they pick up the apples together.') },
    { slots: [['没关系', '谢谢', '好吃']], want: ['没关系'], line: '没关系', gag: ([w]) => w === '谢谢' ? REPLY2[w] : REPLY[w], does: (_, right) => { clearCloth(); put('pigsy', -1, .4, { r: .6, mood: right ? 'cheer' : 'angry' }); put('ba', 1, .4, { r: -.6, mood: right ? 'cheer' : 'wave' }); poof(right); if (right) turn = 2; }, say: V('Đông quá! Bác lái đò giẫm phải chân Bát Giới, cuống quýt: “对不起！” Hắn nên đáp gì?', 'What a crowd! The ferryman steps on Pigsy’s foot and is horrified: “对不起！” What should he answer?'), said: V('Bác thở phào. Chân thì vẫn đau, nhưng lòng nhẹ hẳn.', 'The ferryman breathes again. The foot still hurts, but nobody is upset.') },
    { slots: [['不客气', '对不起', '太贵']], want: ['不客气'], line: '不客气', gag: ([w]) => w === '对不起' ? REPLY2[w] : REPLY[w], does: (_, right) => { clearCloth(); put('ma', 0, .4, { mood: right ? 'cheer' : 'sad' }); show('lamp小雨', 1.5, .2, .9); poof(right); }, say: V('Bạn nhặt được chiếc đèn, trả lại cho cô hàng xóm. Cô mừng rỡ: “谢谢你！” Bạn đáp gì?', 'You find a lantern and give it back to the neighbour. She is delighted: “谢谢你！” What do you answer?') },
  ] });
  const { enter } = s; s.enter = () => { turn = 0; enter!(); }; return s;
};

/** At the lost-and-found: what was found is given back, and stands beside whoever lost it. */
const given = (w: Wish): Wish => ({ ...w, does: (i, right) => { w.does(i, right); if (right) show(i as 'cat', -.35, -2.7, .85); } });
const forGirl = (): Wish => { const full = speech(true) !== 'short'; return given(wish({
  by: 'mei', line: full ? 'lf_find_cat_not' : 'lf_find_cat', again: ['lf_find_what', 'lf_re_cat'], needs: ['cat'], from: ['cat', 'dog', 'cow'], words: ['找'], glad: () => ({}), next: V('Con mèo nhảy tót vào lòng cô bé! Người tiếp theo.', 'The cat jumps into her arms! Who is next?'),
  no: {
    dog: no(full ? V('Con chó 来了: tới rồi mà! Bé đang TÌM con khác cơ: 找.', 'The dog 来了: it is here already! It is another one she is LOOKING FOR: 找.') : V('Con chó liếm mặt bé. Bé cười, nhưng lắc đầu: thứ bé tìm biết kêu meo meo.', 'The dog licks her face. She laughs, but shakes her head: what she is looking for says meow.'), '找'),
    cow: no(V('Con bò trèo lên lòng cô bé. Cả hai cùng ngã. Bé đâu có tìm bò!', 'The cow climbs onto her lap. They both fall over. She never asked for a cow!'), '找'),
  },
})); };
const forFerryman = (): Wish => {
  const how = speech(false), cow = no(V('Con bò nhìn bác. Bác nhìn con bò. Không ai tìm ai cả.', 'The cow looks at him. He looks at the cow. Neither was looking for the other.'), '找');
  if (how === 'order') return given(wish({ by: 'ba', line: 'lf_find_both', again: ['lf_find_what', 'lf_re_both'], needs: ['dog', 'cat'], from: ['dog', 'cat', 'cow', 'apples'], words: ['找'], glad: () => ({}), no: { cow, apples: no(V('Bác nhìn quả táo rất lâu: “Cái này... không biết sủa.”', 'He looks at the apples for a long time: “These... do not bark.”'), '找') } }));
  const full = how !== 'short';
  return given(wish({ by: 'ba', line: full ? 'lf_find_dog_not' : 'lf_find_dog', again: ['lf_find_what', 'lf_re_dog'], needs: ['dog'], from: ['dog', 'cat', 'cow'], words: ['找'], glad: () => ({}), no: { cow, cat: no(full ? V('Bác vừa nói 不找猫: KHÔNG tìm mèo. Con mèo cũng chẳng tìm bác, nó quay lưng đi.', 'He did say 不找猫: he is NOT looking for a cat. The cat is not looking for him either, and turns its back.') : V('Con mèo nhìn bác từ đầu đến chân, rồi quay lưng đi. Bác tìm con biết sủa cơ!', 'The cat looks him up and down, and turns its back. He is looking for the one that barks!'), '找') } }));
};

const ASK_SLOTS = [['请问', '再见'], ['小明的家', '小明的菜'], ['在哪里', '是谁']];
const askWay = ([, what]: string[], right: boolean): void => { clearCloth(); put('ba', .9, .3, { r: -.3, mood: right ? 'wave' : 'sad' }); child(-.8, .6, { r: .3, mood: right ? 'wave' : 'sad' }); if (what === '小明的菜') show('dish', 2.4, .2); poof(right); };
const askGag = ([first, what, where]: string[]): Both => first === '再见' ? V('再见: “Tạm biệt!” Bác lái đò vẫy tay chào rồi đi luôn. Chưa kịp hỏi gì cả! Muốn hỏi thì mở lời bằng 请问.', '再见: “Goodbye!” The ferryman waves and is gone, before you could ask a thing! To ask, begin with 请问.')
  : what === '小明的菜' ? where === '是谁' ? V('小明的菜是谁: “Món rau của Tiểu Minh là AI?” Bác nhìn đĩa rau. Đĩa rau nhìn bác.', '小明的菜是谁: “WHO is Xiaoming’s dish?” He looks at the greens. The greens look at him.') : V('小明的菜在哪里: “Món rau của Tiểu Minh ở đâu?” Bác bưng ra một đĩa. Ngon, nhưng không phải là nhà!', '小明的菜在哪里: “Where is Xiaoming’s dish?” He brings a plate of greens. Tasty, but it is not a home!')
  : V('小明的家是谁: “Nhà của Tiểu Minh là AI?” Bác gãi đầu: nhà thì phải hỏi Ở ĐÂU chứ!', '小明的家是谁: “WHO is Xiaoming’s home?” He scratches his head: of a home you ask WHERE it is!');

const pigsy = (more: Partial<Guest>): void => put('pigsy', -1.2, .1, { r: .3, ...more });

const ONE: Record<string, Step> = {
  la_intro: fair({ who: 'wukong', next: 'la_teach1', read: true, apart: true, watch: () => CLOTH, enter: () => { fresh(); company(); place(3, -.6); q.look = 0; },
    say: () => V(`Lễ hội đèn lồng! Đâu đó sau biển người này là nhà của 小明. ${itsName()} cũng đòi đi theo. Ở đây chẳng ai quen ta, nên phải hỏi đường. Mà hỏi thì phải lịch sự!`, `The lantern festival! Somewhere behind this sea of people is 小明’s home. ${itsName()} insisted on coming too. Nobody here knows us, so we must ask the way. And politely!`) }),
  la_teach1: fair(teach({ who: 'tripitaka', next: 'la_polite', list: [
    { ch: '对', word: '对不起', say: V('对 ở đây là đối mặt. 对不起: không dám nhìn mặt, tức là XIN LỖI.', '对 is to face somebody here. 对不起: not able to face them, so SORRY!'), does: () => { clearCloth(); put('pigsy', -.8, -2, { r: .5, mood: 'sad' }); put('mei', .8, -2, { r: -.5, mood: 'sad' }); shine(); } },
    { ch: '关', word: '没关系', say: V('Người ta xin lỗi mình rồi. Viết 关, và mọi chuyện nhẹ như không: 没关系, KHÔNG SAO!', 'Somebody said sorry to you. Write 关, and it is nothing any more: 没关系, NO HARM DONE!'), does: () => { clearCloth(); put('pigsy', -.8, -2, { r: .5, mood: 'cheer' }); put('mei', .8, -2, { r: -.5, mood: 'cheer' }); shine(); } },
    { ch: '客', word: '不客气', say: V('客 là khách, đứng dưới mái nhà 宀. Được cảm ơn thì đáp 不客气: ĐỪNG KHÁCH SÁO!', '客 is a guest under a roof 宀. When you are thanked, say 不客气: no need to act like a guest, YOU ARE WELCOME!'), does: () => { clearCloth(); put('ma', 0, -2, { mood: 'cheer' }); shine(1.9); } },
  ], after: V('Ba câu cho chỗ đông người: xin lỗi, không sao, đừng khách sáo.', 'Three things to say in a crowd: sorry, no harm done, you are welcome.') })),
  la_polite: fair(polite()),
  la_teach2: fair(teach({ who: 'tripitaka', next: 'la_lost', list: [
    { ch: '问', word: '请问', say: V('Cái miệng 口 ghé vào cửa 门 để hỏi. Thêm 请 ở trước cho lịch sự: XIN HỎI.', 'A mouth 口 at a door 门, asking. Put 请 before it to be polite: EXCUSE ME, MAY I ASK.'), does: () => { clearCloth(); child(-.8, -2, { r: .5, mood: 'wave' }); put('villager', .8, -2, { r: -.5, mood: 'wave' }); shine(); } },
    { ch: '找', word: '找', say: V('扌 là bàn tay, lục lọi khắp nơi. Đang làm gì thế?', '扌 is a hand, rummaging everywhere. What is it doing?'), does: () => { clearCloth(); child(0, -2, { mood: 'wave' }); shine(); } },
    { ch: '哪', word: '哪里', say: V('那 là kia. Thêm cái miệng 口 thì thành câu hỏi: Ở ĐÂU?', '那 is that. Add a mouth 口 and it is a question: WHERE?'), does: () => { clearCloth(); show('home', 0, -2.6, .8); shine(2); } },
  ], after: V('请问: xin hỏi. 找: tìm. 哪里: ở đâu, y như 哪儿.', '请问: excuse me. 找: to look for. 哪里: where, just like 哪儿.') })),
  la_lost: fair(serve({ who: 'villager', name: askerName, words: () => ['找'], wishes: () => [forGirl, forFerryman], next: 'la_ask', enter: () => {}, calm: () => {},
    say: V('Quầy đồ thất lạc! Ai cũng đang tìm một thứ. Nghe xem họ TÌM con gì, rồi trả lại.', 'The lost-and-found stall! Everybody is looking for something. Listen for the one they are LOOKING FOR, and give it back.'), after: () => V('Ai mất gì cũng tìm lại được. Vậy ai mất cả một ngôi nhà thì sao?', 'Everybody finds what they lost. But what if you have lost a whole home?') })),
  la_ask: fair(errands(beside(() => { put('ba', -3.4, .2, { r: .4 }); child(3.3, .5, { r: -.4 }); }), { who: 'wukong', words: ['请问', '家', '哪里'], whole: true, next: 'la_dunno', after: V('Hỏi đúng rồi, lịch sự nữa. Bác lái đò nghĩ rất lâu...', 'Well asked, and politely too. The ferryman thinks for a long time...'), rounds: [
    { slots: ASK_SLOTS, want: ['请问', '小明的家', '在哪里'], about: ['请问', '家', '哪里'], line: lineOf('lf_where_home'), does: askWay, gag: askGag, say: V('Giờ tới lượt mình hỏi. Hỏi bác lái đò cho lịch sự: XIN HỎI, NHÀ CỦA 小明 Ở ĐÂU?', 'Now it is our turn to ask. Ask the ferryman politely: EXCUSE ME, WHERE IS 小明’S HOME?') },
  ] })),
  la_dunno: fair(tell({ who: 'villager', name: () => V('Bác lái đò', 'The ferryman'), line: () => 'lf_dont_know', next: 'la_ink', watch: near(.2, 5.4), enter: () => { put('ba', .9, -3, { r: -.4, mood: 'sad' }); child(-.7, -2.9, { r: .5, mood: 'sad' }); place(4, .4); },
    text: () => V('Bác không biết. Người thứ hai, người thứ ba cũng lắc đầu. 小明 kiễng chân nhìn quanh. Hay là viết lên bảng tin, để cả lễ hội cùng đọc?', 'He does not know. The second and the third shake their heads as well. 小明 stands on tiptoe to look around. What if we wrote it on the notice board, for everybody to read?') })),
  la_ink: fair(mend({ who: 'tripitaka', words: ['请问', '找', '哪里', '没关系'], next: 'la_rude', hide: true, get only() { return gaps({ 问: [3, 4, 5], 找: [3, 4, 5, 6], 哪: [0, 1, 2] }); },
    holes: [{ hz: '请问', at: 1, caption: V('xin hỏi', 'excuse me') }, { hz: '我找妈妈', at: 1, caption: V('tôi tìm mẹ', 'I am looking for Mom'), line: lineOf('lf_note_find') }, { hz: '家在哪里', at: 2, caption: V('nhà ở đâu', 'where is home'), line: '哪里' }, { hz: '没关系', at: 1, caption: V('không sao', 'it does not matter') }],
    say: i => [V('Viết lên bảng tin, từ trí nhớ. “Xin hỏi”: cái miệng ở giữa cánh cửa.', 'Write on the notice board, from memory. “Excuse me”: a mouth in a door.'), V('“Tìm”: bàn tay ở bên trái.', '“To look for”: a hand on the left.'), V('“Ở đâu”: cái miệng đứng trước 那.', '“Where”: a mouth in front of 那.'), V('Ai không biết thì cũng “không sao”. Viết chữ ở giữa.', 'And whoever does not know: “it does not matter”. Write the one in the middle.')][i], after: V('Cả bảng tin sáng lên. Người qua đường bắt đầu dừng lại đọc.', 'The whole board lights up. People begin to stop and read.') })),
  la_rude: fair(readable(lies({ plain: true, words: ['对不起', '没关系', '不客气'], next: 'la_mama', say: V('Bát Giới khoe mình đã học được phép lịch sự. Nghe hắn nói: hợp cảnh thì tới 对, không hợp thì tới 不对.', 'Pigsy brags about his new manners. Listen to him: if it fits what happened, walk to 对. If not, walk to 不对.'), after: V('Một nửa là lịch sự. Với Bát Giới, thế là kỷ lục rồi!', 'Polite half of the time. For Pigsy, that is a record!'), rounds: [
    { line: '没关系', honest: false, words: ['没关系'], say: V('Bát Giới ăn vụng quả táo của cô bé. Cô bé khóc. Hắn nói gì? Hợp thì tới 对, không hợp thì tới 不对.', 'Pigsy has eaten the little girl’s apple. She is crying. What does he say? If it fits, walk to 对. If not, to 不对.'), no: V('Ăn vụng xong lại tự nói 没关系, “không sao”? Phải là 对不起 chứ!', 'He eats her apple and says 没关系, “it does not matter”? It should be 对不起!'), scene: () => { pigsy({ bite: true, mood: 'cheer' }); put('mei', .9, .2, { r: -.4, mood: 'sad' }); } },
    { line: '对不起', honest: true, words: ['对不起'], say: V('Bát Giới lại đâm sầm vào sọt táo của cô bé. Hắn nói gì? Hợp thì tới 对, không hợp thì tới 不对.', 'Pigsy has run into the girl’s apples once more. What does he say? If it fits, walk to 对. If not, to 不对.'), no: V('Có lỗi thì nói 对不起, xin lỗi. Lần này hắn nói đúng!', 'He is at fault, and he says 对不起, sorry. This time he is right!'), scene: () => { pigsy({ mood: 'sad' }); put('mei', 1.5, -.2, { r: -.4, mood: 'sad' }); show('spill', .4, .6, .6); } },
    { line: '没关系', honest: true, words: ['没关系'], say: V('Bác lái đò làm đổ canh lên áo Bát Giới, vội xin lỗi. Hắn đáp gì? Hợp thì tới 对, không hợp thì tới 不对.', 'The ferryman spills soup on Pigsy’s coat and says sorry. What does he answer? If it fits, walk to 对. If not, to 不对.'), no: V('Người ta xin lỗi thì đáp 没关系, không sao. Hắn nói đúng!', 'Somebody says sorry, and he answers 没关系, no harm done. He is right!'), scene: () => { pigsy({ mood: 'wave' }); put('ba', 1.1, .1, { r: -.4, bowl: true, mood: 'sad' }); } },
    { line: '不客气', honest: false, words: ['不客气'], say: V('Cô hàng xóm mời Bát Giới một chén trà. Hắn nói gì? Hợp thì tới 对, không hợp thì tới 不对.', 'The neighbour gives Pigsy a cup of tea. What does he say? If it fits, walk to 对. If not, to 不对.'), no: V('Được mời trà thì phải nói 谢谢. 不客气 là để người mời đáp lại!', 'When you are given tea, you say 谢谢. 不客气 is for the one who gives!'), scene: () => { pigsy({ drink: 'tea', mood: 'cheer' }); put('ma', 1.1, .1, { r: -.4, mood: 'wave' }); } },
  ] }))),
  la_mama: fair(tell({ who: 'villager', name: () => WOMAN, line: () => 'lf_seen_child', next: 'la_name', watch: near(.1, 5.2), enter: () => { mother(.1, -3, { mood: 'wave' }); show('lamp1', 1.3, -3.2, .72); place(3.8, .3); },
    text: () => V('Một người phụ nữ rẽ đám đông chạy tới, hụt hơi. Chiếc đèn cô mang theo có vết răng, chữ trên đó đã mất.', 'A woman pushes through the crowd, out of breath. The lantern she has with her is bitten, and the word on it is gone.') })),
  la_name: fair(tell({ who: 'villager', name: () => WOMAN, line: () => 'lf_his_name', next: 'la_end', watch: near(.1, 4.6), enter: () => { mother(.1, -3, { mood: 'cheer' }); show('lamp1', 1.3, -3.2, .72); place(3.8, .3); later(.9, () => burst(.1, 2.4, -3, 50, GOLD, 6)); },
    text: () => V('“Suốt bao lâu, tôi quên mất tên con mình! Ai hỏi cũng không trả lời được. Vậy mà tối nay, tự nhiên cái tên quay về...” Đúng lúc bạn viết nó lên chiếc đèn.', '“For so long I could not remember my own child’s name! Whoever asked, I had no answer. And tonight, all at once, it came back...” Just when you wrote it on the lantern.') })),
  la_end: fair({ who: 'wukong', read: true, apart: true, next: 'lb_intro', watch: () => CLOTH, card: () => wonCard(POLITE, g), enter: () => { put('pigsy', -2.2, -2.8, { r: .5, mood: 'wave' }); small(1.6, -2.7, { r: -.4, mood: 'sad' }); place(3.4, -.4); tomorrow(...POLITE); sfx.win(); },
    say: V('Mẹ của 小明! Bạn quay lại gọi cậu bé... Không thấy đâu. Quay sang người mẹ... Cô cũng chạy đi tìm mất rồi. Nghỉ ở đây là đẹp nhất, mai đuổi theo cả hai!', '小明’s mother! You turn round to call the boy... He is gone. You turn back to his mother... She has run off to look for him. This is the best place to stop. Tomorrow we go after them both!') }),
};

// ---- Chapter 2: here and there ---------------------------------------------------------------------------------------------------
/** One dog, three people: whoever stands beside it says 这儿, the others 那儿. */
const nearIt = (hz: string, who: 'ma' | 'jie', pet: 'dog' | 'cat', more: Partial<Stand>): Stand => ({ hz: lineOf(hz), under: (x, z) => { put(who, x - .45, z, { r: .3, mood: 'wave' }); show(pet, x + .6, z + .5); }, ...more });
const farOff = (hz: string, who: 'ba' | 'ge' | 'mei', more: Partial<Stand>): Stand => ({ hz: lineOf(hz), under: (x, z) => put(who, x, z, { mood: 'wave' }), ...more });
const HERE_THERE = ['这儿', '那儿'], SIDES = ['这边', '那边'];
const RUN: Record<string, Both> = {
  边: V('Nó chạy sát mép vòng tròn: 边, bên rìa!', 'It runs along the edge: 边, the side!'), 这: V('Nó nhảy vào lòng bạn: 这, ở đây!', 'It jumps into your arms: 这, here!'), 那: V('Nó chỉ tít đằng xa: 那, kia!', 'It points far away: 那, there!'),
  哪: V('Nó nghiêng đầu, miệng há ra: 哪, nào, đâu? Có 口 là để hỏi.', 'It tilts its head with an open mouth: 哪, which, where? The 口 is there to ask.'), 里: V('Nó chui tọt vào giỏ: 里, bên trong!', 'It dives into a basket: 里, inside!'),
};
const chase = hunt({
  chars: ['边', '这', '那', '哪', '里'], seek: ['边', '那', '这'], ring: { x: 0, z: 3.4, r: 3.3 }, wrong: ch => RUN[ch],
  ask: ch => ({ 边: V('Một cơn gió! Chữ trên biển chỉ đường bay hết xuống đất. Bắt chữ “BÊN, PHÍA”.', 'A gust of wind! The characters fly off the signposts. Catch the one for “SIDE”.'), 那: V('Giờ bắt chữ “KIA”, ở xa.', 'Now the one for “THAT”, far away.'), 这: V('Còn chữ “ĐÂY”, ngay gần!', 'And the one for “THIS”, close by!') })[ch]!,
});

/** Two people call from two sides. The basket next to whoever speaks is 这儿, the other one is 那儿. */
const CALLS = [
  { by: 'ma', line: 'lf_he_there', need: 'right', words: ['那儿'] }, { by: 'ba', line: 'lf_he_there', need: 'left', words: ['那儿'] },
  { by: 'ma', line: 'lf_he_here', need: 'left', words: ['这里'] }, { by: 'ba', line: 'lf_he_side', need: 'right', words: ['这边'] },
] as const;
const FOLK = { ma: V('Cô hàng xóm, bên trái', 'The neighbour, on the left'), ba: V('Bác lái đò, bên phải', 'The ferryman, on the right') };
let call = 0;
const SIDE = { left: -2.5, right: 2.5 }, BASKET = { left: 'hamper0', right: 'hamper1' } as const;
const callers = (): void => {
  clearCloth(); const { by } = CALLS[call];
  put('ma', -4, -.3, { r: .3, mood: by === 'ma' ? 'wave' : '' }); put('ba', 4, -.3, { r: -.3, mood: by === 'ba' ? 'wave' : '' });
  for (const k of ['left', 'right'] as const) spread.set(BASKET[k], { x: SIDE[k], z: -.2 });
};
const voices = (): Step => {
  const s = byEar(craft, {
    who: 'villager', kind: 'T10', words: ['这里', '那儿', '这边'], from: [0, 4.8], folk: [], next: 'lb_ink', watch: { ...WIDE, y: 1.5, d: 11.8, tall: { y: 1.2, d: 19 } }, enter: () => { call = 0; callers(); }, calm: () => { call++; callers(); },
    spots: { left: { x: SIDE.left, z: .8, button: V('Tìm trong giỏ này', 'Look in this basket') }, right: { x: SIDE.right, z: .8, button: V('Tìm trong giỏ này', 'Look in this basket') } },
    say: V('Có người thấy 小明 trốn trong giỏ! Nhìn xem AI đang gọi, nghe 这 hay 那, rồi chạy tới đúng chiếc giỏ.', 'Somebody saw 小明 hiding in a basket! See WHO is calling, listen for 这 or 那, and run to the right basket.'), after: () => V('Trong giỏ chỉ còn rơm ấm! 小明 lại chui ra lối sau, chạy mất.', 'Nothing but warm straw! 小明 has slipped out at the back and is off again.'),
    rounds: () => CALLS.map((c, i): Heard => ({
      line: lineOf(c.line), need: c.need, words: [...c.words], next: [V('Giỏ trống trơn, còn ấm! Giờ người bên kia gọi.', 'Empty, and still warm! Now the other one calls.'), V('Cùng một câu 他在那儿, mà lại chỉ sang bên này! Nghe tiếp.', 'The very same 他在那儿, and it meant the other side! Listen again.'), V('Lại trượt! Nhanh như sóc.', 'Missed him again! Quick as a squirrel.')][i],
      wrong: () => c.words[0].startsWith('那') ? V('Giỏ này ở ngay cạnh người gọi. Người ấy nói 那: đằng KIA, chỗ xa mình.', 'This basket is right beside the one who calls. They said 那: over THERE, away from them.') : V('Giỏ này ở xa người gọi. Người ấy nói 这: ở ĐÂY, ngay cạnh mình.', 'This basket is far from the one who calls. They said 这: HERE, right beside them.'),
      win: () => { spread.set(BASKET[c.need], { x: SIDE[c.need], z: -.2, open: true }); },
    })),
  });
  return Object.assign(s, { name: () => q.done ? null : FOLK[CALLS[call].by] });
};

const stay = (): void => { place(-1.4, 4.4); child(3.4, -.2, { r: -.4, mood: 'wave' }); put('pigsy', -3.4, .5, { r: .4 }); };
const sitGag = ([who, verb, where]: string[]): Both => who === '我' ? verb === '坐' ? V('我坐: “TÔI ngồi”. Bạn ngồi phịch xuống đất. 小明 vẫy tay chào rồi chạy tiếp.', '我坐: “I sit”. You plop down on the ground. 小明 waves goodbye and runs on.') : V('我去: “TÔI đi”. Bạn chạy một vòng rồi về chỗ cũ, còn cậu bé vẫn không biết phải làm gì.', '我去: “I go”. You run a lap and come back, and the boy still does not know what to do.')
  : verb === '去' ? V('你去: “Bạn ĐI đi!” Cậu bé nghe lời ngay: lại chạy tiếp. Phải bảo cậu NGỒI yên cơ!', '你去: “GO!” The boy does as he is told: he runs on. Tell him to SIT still!')
  : where === '这儿' ? V('你坐这儿: ngồi Ở ĐÂY, chỗ bạn! Cậu bé chạy về phía bạn, giữa đường lạc mất trong đám đông. Bảo cậu ngồi yên đằng KIA!', '你坐这儿: sit HERE, beside you! He sets off towards you, and the crowd swallows him on the way. Tell him to stay over THERE!') : V('', '');
const goGag = ([who, verb, where]: string[]): Both => who === '你们' ? verb === '坐' ? V('你们坐: “CÁC BẠN ngồi đi”. Bát Giới ngồi phịch xuống, thở phào. Chẳng ai sang đón cậu bé cả.', '你们坐: “YOU lot sit down”. Pigsy drops to the ground with a happy sigh. Nobody goes to fetch the boy.') : V('你们去: “CÁC BẠN”, không có bạn trong đó. Bát Giới đi một mình, gặp hàng bánh bao và quên hết mọi chuyện.', '你们去: “YOU lot go”, without you. Pigsy goes alone, meets a bun stall, and forgets everything.')
  : verb === '坐' ? V('我们坐: “chúng ta NGỒI”. Bát Giới mừng quá, ngồi luôn. Ai đi đón cậu bé đây?', '我们坐: “we SIT”. Pigsy is delighted and sits down. And who fetches the boy?')
  : where === '这边' ? V('我们去这边: sang bên NÀY? Ta đang ở bên này rồi! Bát Giới đi một vòng quanh chính mình.', '我们去这边: to THIS side? We are on this side! Pigsy walks a circle around himself.') : V('', '');

const TWO: Record<string, Step> = {
  lb_intro: fair({ who: 'pigsy', next: 'lb_teach', read: true, apart: true, watch: () => CLOTH, enter: () => { fresh(); put('pigsy', -2.2, -2.8, { r: .3, mood: 'wave' }); put('villager', 0, -3, { mood: 'wave' }); small(1.9, -2.7, { r: -.3, mood: 'wave' }); place(3.4, -.4); q.look = 0; },
    say: V('Con tìm mẹ, mẹ tìm con. Cậu bé chạy sang chỗ mẹ vừa đứng, mẹ lại chạy sang chỗ con vừa đứng! Người ta chỉ “đây”, chỉ “kia” loạn cả lên. Phải hiểu mấy chữ chỉ chỗ thôi.', 'The boy looks for his mother, and she looks for him. He runs to where she just was, and she to where he just was! People point “here” and “there” all over the place. We had better learn those words.') }),
  lb_teach: fair(about(teach({ who: 'tripitaka', next: 'lb_signs', list: [
    { ch: '儿', word: '这儿', say: V('这 là “này”. Thêm 儿, hai nét thôi, thành một CHỖ: ngay ĐÂY.', '这 is “this”. Add 儿, two strokes only, and it is a PLACE: right HERE.'), does: () => { clearCloth(); put('ma', -.5, -2, { r: .4, mood: 'wave' }); show('dog', .6, -1.7); shine(); } },
    { ch: '里', word: '那里', say: V('那 là “kia”. Thêm 里 thì thành chỗ Ở KIA.', '那 is “that”. Add 里, and it is a place OVER THERE.'), does: () => { clearCloth(); put('ma', -1.2, -1.8, { r: .9, mood: 'wave' }); show('dog', 1.6, -3.6, .8); shine(); } },
    { ch: '边', word: '边', say: V('边 là BÊN, phía. 这边 bên này, 那边 bên kia.', '边 is a SIDE. 这边 this side, 那边 that side.'), does: () => { clearCloth(); put('ma', -1.3, -2, { r: .3, mood: 'wave' }); put('ba', 1.3, -2, { r: -.3, mood: 'wave' }); shine(); } },
  ], after: V('这 + 儿, 里, 边: ĐÂY, gần người nói. 那 + 儿, 里, 边: KIA, xa người nói. Ba cách nói, một ý!', '这 + 儿, 里, 边: HERE, near the speaker. 那 + 儿, 里, 边: THERE, away from the speaker. Three ways to say one thing!') }), ['这儿', '那里', '边'], ['这儿', '那里', '边'])),
  lb_signs: fair(impostor({ who: 'sandy', words: [...HERE_THERE, ...SIDES], next: 'lb_hunt', say: V('Ba người, MỘT con vật. Mỗi người giơ biển nói nó ở đâu, tính từ chỗ CỦA MÌNH. Biển nào sai? Đi tới đó!', 'Three people, ONE animal. Each holds a sign saying where it is, seen from where THEY stand. Which sign is wrong? Walk there!'), after: V('这儿 của tôi là 那儿 của bạn. Bảo sao hai mẹ con cứ chạy lạc nhau!', 'My 这儿 is your 那儿. No wonder those two keep missing each other!'), rounds: [
    { said: V('Đúng! Con chó đâu có ở cạnh người đó: phải là 那儿. Thêm lượt nữa.', 'Right! The dog is not beside that one: it should be 那儿. Once more.'), stands: [
      nearIt('lf_dog_here', 'ma', 'dog', { no: V('Con chó ngồi ngay cạnh cô: 在这儿 đúng rồi.', 'The dog sits right beside her: 在这儿 is right.'), words: ['这儿'] }), farOff('lf_dog_there', 'ba', { no: V('Con chó ở xa bác: 在那儿 đúng rồi.', 'The dog is far from him: 在那儿 is right.'), words: ['那儿'] }), farOff('lf_dog_here', 'ge', { lies: true, truth: lineOf('lf_dog_there'), words: HERE_THERE })] },
    { said: V('', ''), stands: [
      nearIt('lf_cat_there', 'jie', 'cat', { lies: true, truth: lineOf('lf_cat_here'), words: SIDES }), farOff('lf_cat_there', 'ba', { no: V('Con mèo ở xa bác: 那边 đúng rồi.', 'The cat is far from him: 那边 is right.'), words: ['那边'] }), farOff('lf_cat_there', 'mei', { no: V('Con mèo ở xa cô bé: 那边 đúng rồi.', 'The cat is far from her: 那边 is right.'), words: ['那边'] })] },
  ] })),
  lb_hunt: fair(about({ who: 'wukong', next: 'lb_voice', at: () => me, watch: () => ({ ...YARD, z: 3.2, d: 10.5, tall: { d: 18 } }), after: V('Có 口 ở bên trái thì là hỏi: 哪. Không có thì là chỉ: 那. Mà khoan, có tiếng gọi!', 'With 口 on the left it asks: 哪. Without, it points: 那. But wait, somebody is calling!'), ...chase, enter: () => { place(0, .4); me.r = 0; q.look = 0; chase.enter!(); }, go: () => chase.go!().map(o => ({ ...o, words: o.words!.filter(w => ['边', '这', '那'].includes(w)) })) }, ['边', '这', '那'])),
  lb_voice: fair(readable(voices())),
  lb_ink: fair(mend({ who: 'tripitaka', words: ['这儿', '那里', '那边'], next: 'lb_sit', hide: true, get only() { return gaps({ 里: [3, 4, 5, 6], 边: [2, 3, 4] }); },
    holes: [{ hz: '我在这儿', at: 3, caption: V('tôi ở đây', 'I am here'), line: lineOf('lf_i_here') }, { hz: '家在那里', at: 3, caption: V('nhà ở kia', 'home is there'), line: lineOf('lf_home_there') }, { hz: '去那边', at: 2, caption: V('đi sang bên kia', 'go to that side'), line: lineOf('lf_go_side') }],
    say: i => [V('Gió thổi mất chữ trên biển chỉ đường. Viết lại từ trí nhớ: “đây”, hai nét thôi.', 'The wind took the characters off the signposts. Write them again from memory: “here”, only two strokes.'), V('“Ở kia”: chữ đứng sau 那, có ruộng 田 trên đất 土.', '“There”: the one after 那, a field 田 on earth 土.'), V('“Bên kia”: chữ có nghĩa là phía, bên.', '“That side”: the one that means side.')][i], after: V('Biển đứng thẳng lại rồi. Và đằng kia, giữa đám đông: một cái đầu trọc bé xíu!', 'The signposts stand again. And over there in the crowd: a tiny bald head!') })),
  lb_sit: fair(errands(beside(stay), { who: 'wukong', words: ['你', '坐', '那儿', '我们', '去', '那边'], whole: true, next: 'lb_found', after: V('Muốn tìm nhau thì một người phải đứng yên!', 'If two people want to find each other, one of them must stay put!'), rounds: [
    { slots: [['你', '我'], ['坐', '去'], ['那儿', '这儿']], want: ['你', '坐', '那儿'], line: lineOf('lf_you_sit'), gag: sitGag, say: V('小明 ở tít đằng KIA! Đừng để cậu chạy nữa. Gọi to: BẠN NGỒI Ở ĐÓ!', '小明 is way over THERE! Do not let him run again. Call out: YOU SIT THERE!'), said: V('Cậu bé ngồi thụp xuống, ngoan như cún. Giờ tới lượt chúng ta!', 'He sits down at once, good as gold. Now it is our turn!'),
      does: ([who, verb, where], right) => { clearCloth(); if (who === '你') child(where === '这儿' && verb === '坐' ? .4 : 3, verb === '坐' ? .2 : -3.4, { sit: right, r: verb === '去' ? 2.6 : -.2, mood: right ? 'cheer' : '' }); else child(3, -3.2, { r: 2.6 }); put('pigsy', -1.2, .4, { r: .4, mood: right ? 'cheer' : 'sad' }); poof(right); } },
    { slots: [['我们', '你们'], ['去', '坐'], ['那边', '这边']], want: ['我们', '去', '那边'], line: lineOf('lf_we_go'), gag: goGag, say: V('Cậu bé đang ngồi đợi bên kia. Gọi cả bọn: CHÚNG TA ĐI SANG BÊN KIA!', 'He is waiting on the other side. Call everybody: LET US GO OVER THERE!'),
      does: ([who, verb], right) => { clearCloth(); child(3, .2, { sit: true, r: -.3, mood: right ? 'cheer' : '' }); put('pigsy', right ? 1.4 : verb === '去' && who === '你们' ? .2 : -1.2, .5, { r: .5, sit: verb === '坐', mood: right ? 'cheer' : '' }); poof(right); } },
  ] })),
  lb_found: fair(tell({ who: 'villager', name: () => MING, line: () => 'lf_find_mom', next: 'lb_home', watch: near(0, 5), enter: () => { child(0, -3, { mood: 'sad' }); small(1.2, -2.9, { r: -.6, mood: 'wave' }); put('pigsy', -1.6, -3.2, { r: .5 }); place(3.8, .4); },
    text: () => V('Bắt được rồi! 小明 thở hổn hển, mắt đỏ hoe. Ai áo cam cậu cũng chạy theo.', 'Got him! 小明 is out of breath, and his eyes are red. He has been running after every orange coat he saw.') })),
  lb_home: fair(tell({ who: 'villager', line: () => 'lf_mom_home', next: 'lb_end', watch: near(-.2, 5.4), enter: () => { put('villager', -1, -3.1, { r: .4, mood: 'wave' }); child(.8, -2.9, { r: -.3, mood: 'cheer' }); place(3.8, .4); },
    text: () => V('Ông lão bên giếng vừa gặp mẹ cậu: “Cô ấy về nhà rồi. Cô bảo: con lạc thì phải có người đợi ở nhà.” Một người phải đứng yên, cô ấy cũng biết điều đó!', 'The old man from the well has just met his mother: “She has gone home. When a child is lost, she said, somebody must wait at home.” One of the two must stay put. She knew it too!') })),
  lb_end: fair({ who: 'wukong', read: true, apart: true, next: 'lc_intro', watch: () => CLOTH, card: () => wonCard(PLACES, g), enter: () => { company(); place(3, -.6); tomorrow(...PLACES); sfx.win(); },
    say: V('Vậy là chỉ còn một việc: tìm ra ngôi nhà. Nhưng ở phía sau lễ hội có bao nhiêu là nhà... Nghỉ ở đây là đẹp nhất, mai đưa 小明 về!', 'So there is only one thing left: find the house. But there are so many houses behind the festival... This is the best place to stop. Tomorrow we take 小明 home!') }),
};

// ---- Chapter 3: home ---------------------------------------------------------------------------------------------------------------
type Where = 'front' | 'back' | 'side' | 'in';
/** A basket and the cat, seen a little from above. n tells the three of a row apart. */
const catAt = (n: 0 | 1 | 2, where: Where) => (x: number, z: number): void => {
  spread.set(`hamper${n}`, { x, z: z - .2, open: where === 'in' });
  const [dx, dy, dz, s] = { front: [0, 0, 1.25, 1], back: [.1, .3, -1.1, 1], side: [1.25, 0, 0, .9], in: [0, .62, -.1, .8] }[where]; spread.set(`cat${n + 1 as 1 | 2 | 3}`, { x: x + dx, z: z - .2 + dz, y: dy, size: s });
};
const true_ = (hz: string, n: 0 | 1 | 2, where: Where, text: Both): Stand => ({ hz, under: catAt(n, where), no: text }), false_ = (hz: string, n: 0 | 1 | 2, where: Where, truth: string): Stand => ({ hz, under: catAt(n, where), lies: true, truth, words: [hz, truth] });

/** Three houses: what stands in front of each, and what behind. */
const HOUSES = { one: ['dog1', 'cat1'], two: ['cat2', 'dog2'], three: ['apples3', 'dog3'] } as const, HX = { one: -3.2, two: 0, three: 3.2 };
let house = 0;
const HOME_OF: { by: 'mei' | 'ge' | 'di'; need: keyof typeof HOUSES; words: string[]; line: () => string }[] = [
  { by: 'mei', need: 'two', words: ['前'], line: () => 'lf_cat_front' }, { by: 'ge', need: 'one', words: ['后'], line: () => 'lf_cat_behind' },
  { by: 'di', need: 'three', words: ['前', '后'], line: () => fit().first === 'short' ? 'lf_apples_front' : 'lf_no_cat' },
];
const NAMES = { mei: V('Cô bé', 'The little girl'), ge: V('Cậu ngủ gật', 'The sleepy boy'), di: MING };
const street = (): void => {
  clearCloth();
  (Object.keys(HOUSES) as (keyof typeof HOUSES)[]).forEach((k, i) => { const [front, back] = HOUSES[k]; show(`home${i + 1 as 1 | 2 | 3}`, HX[k], -1.6, .62); show(front, HX[k], .2, .8); spread.set(back, { x: HX[k] + .25, z: -3.6, y: .1, size: 1 }); });
  put(HOME_OF[house].by, -1.6, 2, { r: .2, mood: 'wave' });
};
const wrongHouse = (id: string): Both => {
  const { need } = HOME_OF[house];
  return need === 'two' ? id === 'one' ? V('Nhà này có mèo thật, nhưng ở phía SAU: 后. Cô bé nói 前面, phía trước cơ!', 'There is a cat here, but BEHIND the house: 后. She said 前面, in front!') : V('Trước nhà này là táo, sau nhà là chó. Không có con mèo nào!', 'Apples in front, a dog behind. No cat at all!')
    : need === 'one' ? id === 'two' ? V('Con mèo ở phía TRƯỚC nhà này: 前. Cậu ấy nói 后面, phía sau cơ!', 'The cat is IN FRONT of this one: 前. He said 后面, behind!') : V('Sau nhà này là con chó. Cậu ấy tìm con mèo ở phía sau.', 'Behind this one is a dog. He wants the cat behind the house.')
    : fit().first === 'short' ? V('Trước nhà này không có quả táo nào. 小明 nói 前面有苹果: PHÍA TRƯỚC có táo.', 'There are no apples in front of this one. 小明 said 前面有苹果: there are apples IN FRONT.')
    : id === 'one' ? V('Sau nhà này có một con mèo. Nhà 小明 trước hay sau đều không có mèo, chỉ có táo ở phía trước.', 'There is a cat behind this one. 小明’s house has no cat, neither in front nor behind, only apples in front.') : V('Trước nhà này có một con mèo. Nhà 小明 trước hay sau đều không có mèo, chỉ có táo ở phía trước.', 'There is a cat in front of this one. 小明’s house has no cat, neither in front nor behind, only apples in front.');
};
const houses = (): Step => {
  const s = byEar(craft, {
    who: 'villager', kind: 'T10', words: ['前', '后'], from: [1.6, 4.8], folk: [], next: 'lc_ink', watch: { ...WIDE, y: 1, z: -1, d: 12.4, pitch: .52, tall: { y: .6, d: 19.5 } }, enter: () => { house = 0; street(); }, calm: () => { house++; street(); },
    spots: Object.fromEntries((Object.keys(HOUSES) as (keyof typeof HOUSES)[]).map(k => [k, { x: HX[k], z: 1.3, y: 3.4, button: V('Nhà này', 'This house') }])),
    say: V('Nhà nào cũng giống nhau! Nghe xem trước nhà, sau nhà có gì, rồi tới đúng nhà.', 'All the houses look the same! Listen for what is in front and what is behind, and walk to the right one.'), after: () => V('小明 đứng sững lại. Mùi táo này... Cậu nhớ ra rồi! Đi tiếp vào ngõ!', '小明 stops short. That smell of apples... He remembers! On, down the lane!'),
    rounds: () => HOME_OF.map((h, i): Heard => ({ line: lineOf(h.line()), need: h.need, words: h.words, wrong: wrongHouse, win: () => sfx.good(), say: i === 2 ? V('Cuối cùng là 小明. Cậu nhắm mắt lại, cố nhớ. Trước nhà, sau nhà có gì, không có gì?', 'And now 小明. He shuts his eyes and tries to remember. What is there in front and behind, and what is not?') : undefined, next: V('Đúng nhà rồi! Người tiếp theo.', 'That is the one! Who is next?') })),
  });
  return Object.assign(s, { name: () => q.done ? null : NAMES[HOME_OF[house].by] });
};

/** Home: the house at the end of the lane, and all the lanterns that were put out for him. */
const yard = (lit: boolean): void => {
  show('apples', 2.9, -3.9, .8);
  ([[-3.4, -3.3], [-2.4, -4.1], [-1.4, -4.6]] as const).forEach(([x, z], i) => show(`lamp${i + 1}`, x, z, .72)); if (lit) show('lamp小明', 1.7, -4.4, .85);
};
const DOOR: Focus = { ...CLOTH, y: 1.7, z: -3, d: 9, tall: { y: 1.4, d: 14 } };
const HOMES = [['我', '你'], ['到家了', '在找家', '到饭店了']];
const homeGag = ([who, what]: string[]): Both => what === '到饭店了' ? V('到饭店了: “tới quán ăn rồi”?! Bát Giới từ đâu lao tới, tay cầm sẵn cái bát.', '到饭店了: “at the restaurant”?! Pigsy comes running out of nowhere with a bowl in his hand.')
  : who === '你' ? what === '到家了' ? V('你到家了: “MẸ về tới nhà rồi”. Mẹ có đi đâu nữa đâu, mẹ đợi ở đây cả tối! Người vừa về là con: 我.', '你到家了: “YOU are home”. She has been here all evening! The one who just came home is he: 我.') : V('你在找家: “MẸ đang tìm nhà à?” Mẹ đang ngồi ngay trước cửa nhà mình mà!', '你在找家: “Are YOU looking for home?” She is sitting at her own front door!')
  : V('我在找家: “con đang TÌM nhà”. Hết phải tìm rồi, nhìn xem: 到, TỚI nơi rồi!', '我在找家: “I am LOOKING FOR home”. No more looking! See where you are: 到, you have ARRIVED!');

const THREE: Record<string, Step> = {
  lc_intro: lane(tell({ who: 'villager', line: () => 'lf_home_behind', next: 'lc_teach', watch: { ...CLOTH, d: 8.6, tall: { y: 1, d: 13 } }, enter: () => { fresh(); put('villager', -1.9, -2.9, { r: .4, mood: 'wave' }); child(0, -2.6, { mood: 'cheer' }); small(1.6, -2.7, { r: -.3, mood: 'sad' }); place(4, .2); },
    text: () => V(`后面: phía SAU, sau lưng lễ hội. Ở đây yên tĩnh, nhà nào cũng giống nhau. ${itsName()} đi chậm dần. Ngôi nhà này, nó đã từng tới một lần...`, `后面: at the BACK, behind the festival. It is quiet here, and every house looks the same. ${itsName()} walks slower and slower. It has been to this house once before...`) })),
  lc_teach: lane(about(teach({ who: 'tripitaka', next: 'lc_signs', list: [
    { ch: '前', word: '前', say: V('Ngày xưa vẽ một con thuyền lướt tới. Phía nào? Viết đi!', 'Once a picture of a boat gliding on. Which way? Write it!'), does: () => { clearCloth(); show('home1', 0, -3.4, .62); show('cat', 0, -1.7); shine(); } },
    { ch: '后', word: '后', say: V('Con mèo đi vòng ra chỗ khuất...', 'The cat walks round to where you cannot see it...'), does: () => { clearCloth(); show('home1', 0, -2.2, .5); spread.set('cat', { x: 1.5, z: -4, size: 1 }); shine(); } },
    { ch: '外', word: '外', say: V('夕 là buổi tối. Tối rồi mà còn ở đâu thế kia?', '夕 is evening. So late, and where are they still?'), does: () => { clearCloth(); show('home1', -1, -3, .62); mother(1.2, -2, { mood: 'wave' }); shine(); } },
    { ch: '到', word: '到', say: V('Mũi tên cắm xuống đất: không bay nữa, TỚI rồi!', 'An arrow sticks in the ground: it flies no more, it has ARRIVED!'), does: () => { clearCloth(); show('home1', 0, -3.2, .62); child(0, -1.7, { mood: 'cheer' }); shine(2); } },
  ], after: V('前 trước, 后 sau, 外 ngoài, 到 tới. Khi nói thường thêm 面 hoặc 边: 前面, 后面, 外边.', '前 front, 后 behind, 外 outside, 到 to arrive. In speech 面 or 边 often follows: 前面, 后面, 外边.') }), HOME)),
  lc_signs: lane(impostor({ who: 'sandy', words: ['前', '后', '外', '里'], next: 'lc_house', say: V('Con mèo ở đâu so với chiếc giỏ? Biển nào sai? Đi tới đó!', 'Where is the cat, seen from the basket? Which sign is wrong? Walk there!'), after: V('Trước, sau, trong, ngoài: đủ để tả một ngôi nhà rồi!', 'In front, behind, inside, outside: enough to describe a house!'), rounds: [
    { said: V('Đúng! Con mèo nấp phía sau: 后. Thêm lượt nữa.', 'Right! The cat hides behind it: 后. Once more.'), stands: [true_('前', 0, 'front', V('Con mèo ngồi trước giỏ: 前 đúng rồi.', 'The cat sits in front of the basket: 前 is right.')), false_('前', 1, 'back', '后'), true_('里', 2, 'in', V('Con mèo nằm trong giỏ: 里 đúng rồi.', 'The cat lies in the basket: 里 is right.'))] },
    { said: V('', ''), stands: [true_('后', 0, 'back', V('Con mèo nấp sau giỏ: 后 đúng rồi.', 'The cat hides behind the basket: 后 is right.')), false_('里', 1, 'side', '外'), true_('前', 2, 'front', V('Con mèo ngồi trước giỏ: 前 đúng rồi.', 'The cat sits in front of the basket: 前 is right.'))] },
  ] })),
  lc_house: lane(readable(houses())),
  lc_ink: lane(mend({ who: 'tripitaka', words: HOME, next: 'lc_there', hide: true, get only() { return gaps({ 前: [7, 8], 后: [3, 4, 5], 外: [3, 4], 到: [6, 7] }); },
    holes: [{ hz: '家前面', at: 1, caption: V('trước nhà', 'in front of the house'), line: lineOf('lf_sign_front') }, { hz: '家后面', at: 1, caption: V('sau nhà', 'behind the house'), line: lineOf('lf_sign_back') }, { hz: '外边', at: 0, caption: V('bên ngoài', 'outside') }, { hz: '到家了', at: 0, caption: V('về tới nhà rồi', 'home at last'), line: lineOf('lf_sign_home') }],
    say: i => [V('Biển trong ngõ có vết răng cũ. Lần này không ai chối. Viết lại: “trước”.', 'The signs in the lane have old tooth marks. This time nobody denies it. Write them again: “front”.'), V('“Sau”: có 口 ở dưới.', '“Behind”: with 口 at the bottom.'), V('“Ngoài”: buổi tối 夕 ở bên trái.', '“Outside”: evening 夕 on the left.'), V('“Tới”: con dao 刂 ở bên phải.', '“To arrive”: a knife 刂 on the right.')][i], get after() { return V(`${itsName()} giữ thang cho bạn suốt từ đầu đến cuối, không nói một lời.`, `${itsName()} held the ladder for you from beginning to end, without a word.`); } })),
  lc_there: lane(readable(lies({ words: ['前', '后', '到'], next: 'lc_out', say: V('Bát Giới đi trước dẫn đường, báo tin liên tục. Nhìn cảnh rồi nghe hắn. Khớp thì tới 对, không khớp thì tới 不对.', 'Pigsy walks ahead and keeps reporting. Look at the scene, then listen. If it fits, walk to 对. If not, to 不对.'), after: V('Lần này thì tới thật rồi. Có ánh đèn trước cửa...', 'This time we really are there. There is a light at the door...'), rounds: [
    { line: lineOf('lf_dog_front'), honest: true, words: ['前'], no: V('Con chó ngồi ngay trước nhà: 前面 đúng rồi!', 'The dog sits right in front of the house: 前面 is right!'), scene: () => { show('home1', 1.1, -2, .62); show('dog', 1.1, .3); } },
    { line: lineOf('lf_dog_behind'), honest: false, words: ['后'], no: V('Con chó vẫn ngồi trước cửa kia mà! Hắn nói 后面, phía sau.', 'The dog is still at the front door! He said 后面, behind.'), scene: () => { show('home1', 1.1, -2, .62); show('dog', 1.1, .3); } },
    { line: lineOf('lf_we_there'), honest: false, words: ['到'], no: V('Ngôi nhà còn bé xíu tít đằng xa! 到 là đã TỚI nơi.', 'The house is still tiny, far away! 到 means you have ARRIVED.'), scene: () => { show('home1', 1.2, -6.4, .42); child(.4, .3, { mood: 'sad' }); } },
    { line: lineOf('lf_we_there'), honest: true, words: ['到'], no: V('Cửa nhà ở ngay sau lưng họ: 到了, tới rồi, hắn nói thật!', 'The door is right behind them: 到了, arrived, he is telling the truth!'), scene: () => { show('home1', .9, -1.7, .75); child(.6, .5, { mood: 'cheer' }); } },
  ] }))),
  lc_out: lane(tell({ who: 'villager', name: () => MING, line: () => 'lf_mom_out', next: 'lc_say', watch: DOOR, enter: () => { yard(false); mother(.9, -3.7, { r: 2.4, mood: 'sad' }); child(-1, -1.6, { r: 2.9, mood: 'wave' }); place(3.9, -.4); },
    text: () => V('外边: mẹ ngồi ở NGOÀI, quay lưng lại, đang thắp đèn. Quanh nhà là cả một hàng đèn. Chiếc nào cũng có tờ giấy bị gặm mất chữ.', '外边: his mother is OUTSIDE, her back to us, lighting a lantern. There is a whole row of them around the house. On every one, the paper is bitten and the word is gone.') })),
  lc_say: lane(errands(beside(() => { mother(-3.4, .2, { r: 2.6, mood: 'sad' }); child(3.3, .5, { r: -.4, mood: 'wave' }); }), { who: 'tripitaka', words: ['我', '到'], whole: true, next: 'lc_hug', after: V('Chiếc đèn rơi khỏi tay mẹ.', 'The lantern falls from her hands.'), rounds: [
    { slots: HOMES, want: ['我', '到家了'], about: ['我', '到'], line: lineOf('lf_im_home'), gag: homeGag, say: V('小明 há miệng mà không nói nên lời. Giúp cậu nói với mẹ: CON VỀ TỚI NHÀ RỒI!', '小明 opens his mouth, and nothing comes out. Help him tell his mother: I AM HOME!'),
      does: ([, what], right) => { clearCloth(); mother(.6, .2, { r: right ? -.6 : 2.4, mood: right ? 'cheer' : 'sad' }); child(-.6, .5, { r: right ? .6 : 0, mood: right ? 'cheer' : 'sad' }); if (what === '到饭店了') put('pigsy', -2.2, .4, { r: .4, bowl: true, mood: 'cheer' }); poof(right); } },
  ] })),
  lc_hug: lane(tell({ who: 'villager', name: () => MOTHER, line: () => 'lf_you_home', next: 'lc_sorry', watch: DOOR, enter: () => { yard(true); mother(.65, -2.8, { r: -.5, mood: 'cheer' }); child(-.6, -2.8, { r: .5, mood: 'cheer' }); place(4, -.2); sfx.win(); later(.5, () => burst(0, 2.2, -2.8, 80, GOLD, 7)); },
    text: () => V('Tối nào mẹ cũng viết tên con lên một chiếc đèn, và sáng ra chữ lại biến mất. Mẹ quên cái tên, nhưng chưa tối nào quên thắp đèn.', 'Every evening she wrote his name on a lantern, and every morning the word was gone. She forgot the name, but she never once forgot to light the lantern.') })),
  lc_sorry: lane(tell({ who: 'villager', name: () => V(itsName(), itsName()), line: () => 'lf_eat_me', next: 'lc_fine', watch: near(0, 5.2), enter: () => { small(0, -2.9, { mood: 'sad' }); show('lamp1', -1.4, -3.4, .72); show('lamp2', 1.4, -3.4, .72); place(3.8, .4); },
    text: () => V('Nó đếm từng vết răng của mình trên từng chiếc đèn. Rồi nó bước ra chỗ sáng. Bao nhiêu chữ đã nuốt, mà câu này là câu khó nói nhất.', 'It counts its own tooth marks, lantern by lantern. Then it steps into the light. It has swallowed so many words, and this one is the hardest to say.') })),
  lc_fine: lane(tell({ who: 'villager', name: () => MOTHER, line: () => 'lf_fine', next: 'lc_thanks', watch: DOOR, enter: () => { yard(true); mother(.9, -2.8, { r: -.6, mood: 'wave' }); child(-1.7, -2.6, { r: .6, mood: 'cheer' }); small(-.4, -2.5, { r: .6, mood: 'sad' }); place(4, -.2); },
    text: () => V('Mẹ im lặng rất lâu. Rồi cô nhích sang một bên, nhường nửa bậc cửa. Đứa trẻ nào đi lạc cũng cần có người gọi vào nhà.', 'She says nothing for a long time. Then she moves over and makes room on the doorstep. Every child who is lost needs somebody to call them in.') })),
  lc_thanks: lane(tell({ who: 'wukong', line: () => 'lf_welcome', next: 'lc_end', watch: DOOR, enter: () => { yard(true); mother(.6, -2.8, { mood: 'cheer' }); child(-.7, -2.6, { mood: 'cheer' }); small(-1.9, -2.5, { r: .2, mood: 'cheer' }); place(2.6, -1.4); },
    text: () => V('Mẹ quay sang bạn: “谢谢你！” Bạn biết phải đáp thế nào rồi.', 'She turns to you: “谢谢你！” And you know just what to answer.') })),
  lc_end: lane({ who: 'wukong', read: true, apart: true, next: 'sa_intro', watch: () => DOOR, card: () => wonCard(HOME, g), buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('la_intro') }], enter: () => { yard(true); mother(.6, -2.8, { mood: 'cheer' }); child(-.7, -2.6, { mood: 'cheer' }); small(-1.9, -2.5, { r: .2, mood: 'sad' }); place(2.6, -1.4); me.r = 0; tomorrow(...HOME); sfx.win(); },
    say: () => V(`小明 về tới nhà rồi. Gió đêm thổi qua. ${itsName()} run cầm cập trong bộ đồ rách như tổ đỉa. Mẹ nhìn nó, rồi nhìn sang tiệm may cuối ngõ... Nghỉ ở đây cũng được, mai đi tiếp.`, `小明 is home. The night wind blows. ${itsName()} is shivering in its rags. The mother looks at it, and then at the tailor’s shop at the end of the lane... A good place to stop for today, or go on.`) }),
};
for (const [steps, from] of [[ONE, 'la_intro'], [TWO, 'lb_intro'], [THREE, 'lc_intro']] as const) onMeadow(steps, from, V('Lạc giữa lễ hội', 'Lost at the Festival'));
