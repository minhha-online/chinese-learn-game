// The Child With No Name (design/stage-10-plan.md): Stage 10, on the meadow of Stage 9. The child who was given the seat has no name.
// Chapter 1 finds out what a name is for, chapter 2 lines everybody up and finds one guest too many, chapter 3 gets two names back.
import { say, sfx } from '../audio';
import { lineOf } from '../content/content';
import type { Both } from '../game/types';
import { PARTS, pictureCard, wonCard } from '../play/cards';
import { YARD, type Craft, type Stand } from '../play/craft';
import { hunt } from '../play/crowd';
import { fresh, poof } from '../play/feedback';
import { forge } from '../play/forge';
import { hour, onMeadow, place } from '../play/meadow/life';
import { fit, speech, tomorrow } from '../play/meadow/support';
import { later } from '../play/meadow/timers';
import { mend } from '../play/mend';
import { order as errands } from '../play/order';
import { V, g, me, q, save, solved, store, to, type Focus, type Step, type Target } from '../play/play';
import { put, show } from '../play/props';
import { CLOTH, near } from '../play/views';
import { SEAT, clearCloth, guests, spread, type Lamp } from '../world/picnic';
import { burst, putBoard } from '../world/scene';
import { askerName, craft, everybody, gaps, guess, impostor, lies, no, teach, wish } from './feast';
import { PAD, ROW, party, rise, serve, tell, type Wish } from './picnic';

/** The new words of the three chapters. */
export const CALL = ['叫', '名字', '孩子', '小朋友', '朋友', '的'], ALL = ['们', '我们', '你们', '他们', '她们', '它们', '大家'], FRIENDS = ['认识', '高兴', '很', '也', '和'];
const GOLD = [0xffc23a, 0xfff1cf, 0xff8a2a], INK = [0x7a52b0, 0x4a3080, 0xffffff], DARK = -.35, EVENING = -.45;
/** The words that were really needed so far in a listening scene: they depend on how much the player was told. */
const heard = new Set<string>(), needs = <T>(x: T, ...words: string[]): T => { for (const w of words) heard.add(w); return x; };
/** Boards that stand far enough apart for somebody to wait beside them, in front of nobody. */
const beside = (who: () => void): Craft => ({ ...craft, settle: () => { clearCloth(); who(); } });
/** A step in the evening. */
const late = (s: Step, to = DARK): Step => { const { enter } = s; s.enter = () => { hour(to); enter?.(); }; return s; };
/** The step's own words, when its helper names others. */
const about = (s: Step, words: string[], card?: string[]): Step => Object.defineProperties(s, { words: { value: words }, ...card && { card: { value: () => pictureCard(card) } } });

// ---- Chapter 1: what is a name for? ------------------------------------------------------------------------------------------
const twoKids = (): void => { put('mei', -3.4, .5, { r: .4, mood: 'wave' }); put('ge', 3.4, .4, { r: -.4, mood: 'nap' }); };
const askGag = (boy: boolean) => ([who, verb, what]: string[]): Both => who !== (boy ? '他' : '你')
  ? boy ? V('你: cô bé tưởng bạn hỏi mình nên khai tên lần nữa. Cậu đang ngủ là 他!', '你: she thinks you mean her, and says her own name again. The boy asleep is 他!') : V('他: cô bé quay sang nhìn cậu đang ngủ. Muốn hỏi chính cô bé thì phải là 你!', '他: she turns to look at the boy asleep. To ask her about herself, say 你!')
  : verb === '吃' ? what === '什么名字' ? V('吃什么名字: ăn cái tên nào? Cô bé tái mặt: “Có ai lại đi ĂN tên bao giờ?” Hừm. Có một kẻ như thế thật...', '吃什么名字: which name to EAT? She turns pale: “Who would ever eat a name?” Hm. Somebody would...') : V('吃什么菜: ăn món gì? Cô bé xoa bụng, chỉ đĩa rau. Ta đang hỏi TÊN cơ mà!', '吃什么菜: which dish to eat? She rubs her tummy and points at the greens. We want a NAME!')
  : V('叫什么菜: món này tên gì? “Người mà, có phải đồ ăn đâu!” Hỏi tên người thì dùng 名字.', '叫什么菜: what is this dish called? “A person is not a dish!” A person has a 名字.');
const answers = (boy: boolean) => (got: string[], right: boolean): void => {
  clearCloth(); put('mei', right && !boy ? 0 : -1, .4, { mood: right ? 'cheer' : got[1] === '吃' ? 'sad' : 'wave' }); if (boy || got[0] === '他') put('ge', 1, .2, { mood: 'nap' });
  if (got[2] === '什么菜') show('dish', 1.9, .5); poof(right); if (right) later(1.7, () => say(lineOf(boy ? 'nm_he_tian' : 'nm_me_yue')));
};
const NAME_SLOTS = [['你', '他'], ['叫', '吃'], ['什么名字', '什么菜']];

/** A lantern, with the name said under it for a player who does not read well yet. */
const lamp = (name: string): Lamp => `lamp${name}${fit().bare ? '' : '+'}`;
const LAMP_GLAD = (): object => ({});
const forChild = (): Wish => {
  const full = speech(true) !== 'short', words = full ? ['孩子', '朋友'] : ['叫'];
  return needs(wish({
    by: 'ma', line: full ? 'nm_child_not' : 'nm_child', again: ['nm_what_name', 'nm_re_child'], needs: [lamp('小月')], from: [lamp('小月'), lamp('小雪'), lamp('小雨')], words, glad: LAMP_GLAD, next: V('Đèn sáng, và có tiếng trẻ con chạy tới! Người tiếp theo.', 'The lantern glows, and small feet come running! Who is next?'),
    say: V('Trời tối, ai cũng tìm đèn. Cô hàng xóm muốn chiếc đèn của CON mình. Nghe tên rồi mang tới.', 'It is dark, and everybody needs a lantern. The neighbour wants the one of HER CHILD. Listen for the name and bring it.'),
    no: {
      [lamp('小雪')]: no(full ? V('小雪 là bạn của cô: 朋友. Cô đang gọi con: 孩子!', '小雪 is her friend, 朋友. She is calling her child, 孩子!') : V('Một người lạ chạy tới nhận đèn: “Tuyết, xuě, là tôi!” Cô gọi yuè, mặt trăng cơ.', 'A stranger comes for the lantern: “Snow, xuě, is me!” She said yuè, the moon.'), ...words),
      [lamp('小雨')]: no(V('Cô giơ đèn lên soi: 雨 là mưa. Tên con cô là mặt trăng!', 'She holds the lantern up: 雨 is rain. Her child is called after the moon!'), ...full ? ['孩子'] : words),
    },
  }), ...words);
};
const forFriend = (): Wish => {
  const how = speech(false);
  if (how === 'order') return needs(wish({
    by: 'ba', line: 'nm_order', again: ['nm_what_name', 'nm_re_order'], needs: [lamp('小天'), lamp('小雨')], from: [lamp('小天'), lamp('小雨'), lamp('小雪'), lamp('小月')], words: ['的'], glad: LAMP_GLAD,
    say: V('Bác lái đò lấy đèn giúp mấy người. Của những ai?', 'The ferryman fetches lanterns for others. Whose?'),
    no: { [lamp('小雪')]: no(V('Bác vừa nói 不要小雪的: không lấy CỦA Tiểu Tuyết!', 'He did say 不要小雪的: NOT Xiaoxue’s!'), '的'), [lamp('小月')]: no(V('Chiếc đó là của cô bé 小月, bác có nhắc tới đâu!', 'That one is little 小月’s. He never mentioned it!'), '的') },
  }), '的');
  const full = how !== 'short', words = full ? ['孩子', '朋友'] : ['叫'];
  return needs(wish({
    by: 'ba', line: full ? 'nm_friend_not' : 'nm_friend', again: ['nm_what_name', 'nm_re_friend'], needs: [lamp('小雨')], from: [lamp('小雨'), lamp('小天'), lamp('小雪')], words, glad: LAMP_GLAD,
    say: V('Bác lái đò muốn chiếc đèn của BẠN mình. Nghe tên rồi mang tới.', 'The ferryman wants the lantern of HIS FRIEND. Listen for the name and bring it.'),
    no: {
      [lamp('小天')]: no(full ? V('小天 là con bác: 孩子. Bác đang tìm bạn: 朋友!', '小天 is his child, 孩子. He is looking for his friend, 朋友!') : V('天 là trời. Bác chỉ lên trời, lắc đầu, rồi giả làm mưa rơi.', '天 is the sky. He points up, shakes his head, and plays the falling rain.'), ...words),
      [lamp('小雪')]: no(V('雪 là tuyết. Bác rùng mình: “Mưa cơ mà, yǔ!”', '雪 is snow. He shivers: “Rain, yǔ!”'), ...full ? ['朋友'] : words),
    },
  }), ...words);
};
/** Pigsy, a thing, and the tag that says whose it is. */
const tagged = (what: Parameters<typeof show>[0], tag: string) => (): void => { show(what, 1, .3); putBoard(2, { hz: tag }, 1, -1.1, 1, 9, .55); };
const blankLamp = (x: number, z: number): void => show('lamp', x, z);

const ONE: Record<string, Step> = {
  na_intro: { who: 'villager', next: 'na_teach1', read: true, apart: true, watch: () => CLOTH, enter: () => { fresh(); party({ x: -1.9, mood: 'wave' }); put('di', SEAT.x, SEAT.z + .1, { r: 0 }); place(4, .2); q.look = 0; },
    say: V('Đứa trẻ ngồi ở chỗ của bạn, ăn no rồi, mà hỏi gì cũng chỉ lắc đầu. Ông lão gãi râu: “Không có tên thì... gọi nó bằng gì bây giờ?”', 'The child sits in your seat, full at last, but only shakes their head at every question. The old villager scratches his beard: “Without a name... what do we call them?”') },
  na_teach1: teach({ who: 'tripitaka', next: 'na_guess', list: [
    { ch: '朋', word: '朋友', say: V('Hai chữ 月 đứng sát vai nhau. Ai mà thân thế?', 'Two 月 stand shoulder to shoulder. Who are they to each other?'), does: () => { clearCloth(); put('ge', -.75, -2, { r: .35, mood: 'wave' }); put('jie', .75, -2, { r: -.35, mood: 'wave' }); burst(0, 1.5, -2, 28, GOLD); } },
    { ch: '友', word: '朋友', say: V('Ngày xưa chữ này vẽ hai bàn tay. Viết xong thì họ là...?', 'Long ago this was a picture of two hands. Write it, and they are...?'), does: () => { put('ge', -.6, -2, { r: .4, mood: 'cheer' }); put('jie', .6, -2, { r: -.4, mood: 'cheer' }); burst(0, 1.8, -2, 28, GOLD); } },
    { ch: '孩', word: '孩子', only: [0, 1, 2], say: V('Bên trái là 子, một em bé. Viết em bé đó!', '子, a little one, is on the left. Write that little one!'), does: () => { clearCloth(); put('mei', 0, -2, { mood: 'cheer' }); burst(0, 1.5, -2, 28, GOLD); } },
  ], after: V('朋友 là bạn bè. 孩子 là trẻ con, cũng là con của ai đó.', '朋友 is a friend. 孩子 is a child, also somebody’s son or daughter.') }),
  na_guess: guess({ who: 'tripitaka', next: 'na_call', after: V('小 nhỏ + 朋友 bạn = 小朋友: “bạn nhỏ”, cách gọi một đứa trẻ mà ta chưa biết tên!', '小 small + 朋友 friend = 小朋友: “little friend”, what you call a child whose name you do not know!'), list: [{ word: '小朋友', said: V('', ''), say: V('小 là nhỏ, 朋友 là bạn. Vậy 小朋友 là ai? Đoán thử, sai cũng không sao!', '小 is small, 朋友 is a friend. So who is a 小朋友? Take a guess, a wrong one costs nothing!'), spots: [
    { put: (x, z) => put('mei', x, z, { mood: 'wave' }), button: V('Cô bé', 'The little girl') },
    { put: (x, z) => put('ba', x, z, { mood: 'wave' }), button: V('Bác lái đò', 'The ferryman'), no: V('Bạn thì đúng là bạn, mà bác to thế kia! 小 là nhỏ cơ.', 'A friend, yes, but look at the size of him! 小 is small.') },
    { put: (x, z) => show('cow', x, z, .62), button: V('Con bò', 'The cow'), no: V('Con bò cảm động lắm. Bạn thật, mà... nhỏ thì không!', 'The cow is touched. A friend, truly, but... not a small one!') },
  ] }] }),
  na_call: tell({ who: 'villager', line: () => 'nm_hello_kid', next: 'na_teach2', watch: { ...CLOTH, d: 8.6, tall: { y: 1, d: 13 } }, enter: () => { party({ x: -3.1, mood: 'wave' }); put('mei', -1.3, -2.9, { r: -.3, mood: 'cheer' }); show('dog', 1.5, -2.7); show('cat', 2.5, -2.4); put('di', SEAT.x, SEAT.z + .1, { r: 0 }); place(4.6, .3); tomorrow('小朋友'); },
    text: () => V('Ông gọi thử “小朋友”. Cả cô bé, con chó, con mèo đều ngẩng lên! Gọi thế thì ai cũng là nó. Đứa trẻ vẫn ngồi im. Nó cần một thứ của riêng nó.', 'He tries “小朋友”. The girl, the dog and the cat all look up! That could be anybody. The child does not move. They need something of their very own.') }),
  na_teach2: late(teach({ who: 'tripitaka', next: 'na_ask', list: [
    { ch: '名', word: '名字', say: V('夕 là buổi tối, 口 là cái miệng. Tối om, không thấy mặt nhau, phải mở miệng nói gì?', '夕 is evening, 口 is a mouth. When it is too dark to see a face, what must you say?'), does: () => { clearCloth(); hour(DARK); show('lamp小月', 0, -1.9); burst(0, 1.5, -2, 28, GOLD); } },
    { ch: '叫', word: '叫', say: V('Lại có cái miệng 口! Viết xong, có người cất tiếng gọi.', '口, a mouth again! Write it, and somebody calls out.'), does: () => { clearCloth(); put('ma', 0, -2, { mood: 'wave' }); burst(0, 1.8, -2, 28, GOLD); } },
    { ch: '的', word: '的', say: V('Chữ nhỏ mà hay gặp nhất tiếng Trung! Đứng sau ai thì đồ là CỦA người đó.', 'The most common character of all! Whoever stands before it, OWNS the thing.'), does: () => { clearCloth(); put('mei', -.8, -2, { r: .3, mood: 'cheer' }); show('milk', .8, -2); burst(0, 1.5, -2, 28, GOLD); } },
  ], after: V('名字 là tên. 叫 là gọi, và “tên là”: 我叫小月. 的 là của: 小月的.', '名字 is a name. 叫 is to call, and to be called: 我叫小月. 的 makes it yours: 小月的.') }), .1),
  na_ask: late(errands(beside(twoKids), { who: 'wukong', words: ['你', '他', '叫', '名字'], whole: true, next: 'na_lamps', after: V('Ai cũng có tên. Chỉ mình đứa trẻ là không.', 'Everybody has a name. Everybody but the child.'), rounds: [
    { slots: NAME_SLOTS, want: ['你', '叫', '什么名字'], about: ['你', '叫', '名字'], line: lineOf('nm_ask_you'), does: answers(false), gag: askGag(false), say: V('Hỏi thử mọi người xem tên là thế nào. HỎI TÊN CÔ BÉ, hỏi thẳng cô bé nhé.', 'Let us see how others do it. ASK THE GIRL HER NAME, straight to her.'), said: V('“我叫小月！” Cô bé tên là Mặt Trăng Nhỏ.', '“我叫小月！” Her name is Little Moon.') },
    { slots: NAME_SLOTS, want: ['他', '叫', '什么名字'], about: ['他', '叫', '名字'], line: lineOf('nm_ask_he'), does: answers(true), gag: askGag(true), say: V('Cậu kia ngủ say quá. Hỏi cô bé xem ANH ẤY TÊN LÀ GÌ.', 'That boy is fast asleep. Ask the girl WHAT HIS NAME IS.') },
  ] })),
  na_lamps: late(serve({ who: 'villager', name: askerName, words: () => [...heard], wishes: () => { heard.clear(); return [forChild, forFriend]; }, next: 'na_ink', enter: () => {}, calm: () => {},
    say: V('Nghe tên rồi mang đúng chiếc đèn.', 'Listen for the name and bring the right lantern.'), after: () => V('Đêm tối, chẳng thấy mặt ai. Nhưng gọi đúng tên là có người thưa.', 'It is dark and no face can be seen. But call a name, and somebody answers.') })),
  na_ink: late(mend({ who: 'tripitaka', words: ['名字', '叫', '朋友', '的'], next: 'na_tags', get only() { return gaps({ 名: [3, 4, 5], 叫: [3, 4], 的: [5, 6, 7] }); },
    holes: [{ hz: '名字', at: 0, caption: V('tên', 'name') }, { hz: '叫', at: 0, caption: V('gọi; tên là', 'to call; to be called') }, { hz: '朋友', at: 1, caption: V('bạn bè', 'friend') }, { hz: '我的', at: 1, caption: V('của tôi', 'mine'), line: '的' }],
    say: i => [V('Lạ chưa? Mấy tấm biển bị gặm mất chữ. Viết lại từ trí nhớ: “tên”, buổi tối và cái miệng.', 'Strange! Something has nibbled at the signs. Write them again from memory: “name”, an evening and a mouth.'), V('“Gọi, tên là”: cái miệng 口 ở bên trái.', '“To call”: the mouth 口 is on the left.'), V('“Bạn bè”: chữ sau, hai bàn tay.', '“Friend”: the second character, two hands.'), V('“Của tôi”: chữ “của”.', '“Mine”: the character that makes it yours.')][i], after: V('Biển lành lại rồi. Vết gặm nhỏ xíu, mà toàn là gặm CHỮ...', 'The signs are whole again. Tiny bites, and only ever in the WORDS...') })),
  na_tags: late(lies({ words: ['的'], next: 'na_blank', say: V('Bát Giới nhận vơ hết mọi thứ! Đọc tấm biển sau món đồ, nghe hắn nói. Khớp thì tới 对, không khớp thì tới 不对.', 'Pigsy says that everything is his! Read the sign behind the thing, then listen to him. If it fits, walk to 对. If not, walk to 不对.'), after: V('Có tên thì có đồ của mình. Vậy còn chiếc đèn cuối cùng kia, của ai?', 'With a name, things can be yours. So whose is that last lantern over there?'), rounds: [
    { line: lineOf('nm_my_apples'), honest: false, words: ['的'], no: V('Biển ghi 小月的: của Tiểu Nguyệt. Hắn nói 我的: của tôi. Tay nhanh hơn não!', 'The sign says 小月的: Xiaoyue’s. He said 我的: mine. Quick hands, that one!'), scene: tagged('apples', '小月的') },
    { line: lineOf('nm_yue_milk'), honest: true, words: ['的'], no: V('Biển ghi 小月的, hắn cũng nói 小月的. Lần này hắn thật thà!', 'The sign says 小月的, and so does he. Honest for once!'), scene: tagged('milk', '小月的') },
    { line: lineOf('nm_my_buns'), honest: true, words: ['的'], no: V('八戒的 là của Bát Giới, mà người đang nói chính là hắn. 我的 đúng rồi!', '八戒的 is Pigsy’s, and he is the one speaking. 我的 is right!'), scene: tagged('buns', '八戒的') },
    { line: lineOf('nm_my_dumplings'), honest: false, words: ['的'], no: V('妈妈的 là của mẹ! Hắn nuốt nước bọt cái ực.', '妈妈的 is Mom’s! He swallows hard.'), scene: tagged('dumplings', '妈妈的') },
  ] })),
  na_blank: late(tell({ who: 'villager', line: () => 'nm_blank', next: 'na_end', watch: { ...CLOTH, y: 1.3, z: -2.2, d: 6.4, tall: { y: .8, d: 9 } }, enter: () => { put('villager', -2.1, -2.4, { r: .4, mood: 'sad' }); put('di', 1.3, -2.1, { r: -.35, mood: 'sad' }); blankLamp(-.4, -2.4); place(4.6, .6); },
    text: () => V('Chiếc đèn cuối cùng là của đứa trẻ. Nó soi hai tay lên tờ giấy trống.', 'The last lantern is the child’s. They hold both hands against the empty paper.') })),
  na_end: late({ who: 'wukong', read: true, apart: true, next: 'nb_intro', watch: () => CLOTH, card: () => wonCard(CALL, g), enter: () => { put('di', 1.3, -2.1, { r: -.35 }); blankLamp(-.4, -2.4); tomorrow(...CALL); sfx.win(); },
    say: V('Không phải quên viết: góc giấy có dấu răng. Răng bé xíu, như răng mèo. Bạn đã thấy bộ răng này rồi... Nghỉ ở đây là đẹp nhất, mai điều tra tiếp.', 'Nobody forgot to write it: the paper has tooth marks. Tiny ones, like a cat’s. You have seen those teeth before... This is the best place to stop. Tomorrow we look into it.') }),
};

// ---- Chapter 2: one guest too many ---------------------------------------------------------------------------------------------
type Group = (x: number, z: number) => void;
const pair = (a: 'ma' | 'jie' | 'mei' | 'ba' | 'ge', b: 'ma' | 'jie' | 'mei' | 'ba' | 'ge'): Group => (x, z) => { put(a, x - .55, z, { r: .2 }); put(b, x + .55, z, { r: -.2 }); };
const beasts: Group = (x, z) => { show('cat', x - .5, z); show('dog', x + .5, z); };
const sign = (hz: string, under: Group, text: Both): Stand => ({ hz, under, no: text }), wrong = (hz: string, under: Group, truth: string): Stand => ({ hz, under, lies: true, truth });
const WE = [['你们', '我们'], ['坐', '来']];
/** Wukong counts as one of us, and Pigsy stands beside him. */
const obeyAll = ([who, verb]: string[], right: boolean): void => {
  clearCloth(); const sit = verb === '坐', z = sit ? -.6 : 1.3;
  if (who === '你们') { put('ma', -1.1, z, { r: .1, sit, mood: right ? 'cheer' : 'wave' }); put('ba', 1.1, z, { r: -.1, sit, mood: right ? 'cheer' : 'wave' }); }
  else { put('ma', -2.4, -2.6, { mood: 'wave' }); put('ba', 2.4, -2.6, { mood: 'wave' }); place(-.8, 1.2); me.r = 0; put('pigsy', 1, 1.2, { sit, mood: 'cheer' }); }
  poof(right);
};
const obeyGag = (want: string) => ([who, verb]: string[]): Both => want === '你们'
  ? who === '我们' ? verb === '坐' ? V('我们 có cả bạn trong đó! Bạn và Bát Giới ngồi phịch xuống, còn khách vẫn đứng.', '我们 has you in it too! You and Pigsy plop down, and the guests are still standing.') : V('我们来: chúng ta tới! Bạn chạy tới, còn khách ngơ ngác: thế họ làm gì?', '我们来: here we come! You run up, and the guests wonder: what about them?') : V('你们来: các bạn tới đây! Khách ùa tới sát mặt bạn. Ấm áp thật, mà ảnh thì hỏng.', '你们来: come here, all of you! They crowd right up to your nose. Cosy, but no good for a picture.')
  : who === '你们' ? verb === '来' ? V('你们来: khách lại đứng dậy chạy tới. Lần này là CHÚNG TA tới cơ!', '你们来: the guests get up and come running. This time it is US who come!') : V('你们坐: khách ngơ ngác: “Ngồi rồi mà?” Giờ tới lượt chúng ta!', '你们坐: the guests blink: “But we are sitting!” Now it is our turn!') : V('我们坐: bạn với Bát Giới ngồi xuống ngay tại chỗ, xa tít ngoài khung hình.', '我们坐: you and Pigsy sit down right where you are, far outside the picture.');
/** Everybody in two rows. The one too many looks out between the two at the right. */
const picture = (mood: 'cheer' | '' = ''): void => {
  put('ba', -2.7, -4.3, { r: .1, mood }); put('ma', -1.4, -4.4, { r: .05, mood }); put('ge', 1.4, -4.4, { r: -.05, mood }); put('jie', 2.9, -4.3, { r: -.1, mood });
  put('mei', -1.4, -2.6, { r: .1, mood }); put('di', 0, -2.7, { r: 0 }); put('villager', -.1, -4.7, { mood: '' }); show('cat', 1.2, -2.5); show('dog', 2.2, -2.5); show('cow', 4.8, -4.4, .85); show('lamp', -2.6, -2.5, .7);
  put('eater', 2.15, -5.1, { r: 0 });
};
const TA = '他她它', RUN: Record<string, Both> = {
  他: V('Nó khoanh tay: 他 có 亻, một người. Dùng cho đàn ông, con trai.', 'It folds its arms: 他 has 亻, a person. It is for men and boys.'), 她: V('Nó xoay một vòng: 她 có 女. Dùng cho phụ nữ, con gái.', 'It twirls: 她 has 女. It is for women and girls.'), 它: V('Nó cuộn tròn dưới mái nhà: 它 dùng cho con vật và đồ vật.', 'It curls up under its roof: 它 is for animals and things.'),
  你: V('Nó chỉ thẳng vào bạn: 你, là bạn!', 'It points straight at you: 你, you!'), 我: V('Nó tự vỗ ngực: 我, tôi!', 'It pats its own chest: 我, me!'),
};
const chase = hunt({
  chars: ['他', '她', '它', '你', '我'], seek: ['它', '她', '他'], ring: { x: 0, z: 3.4, r: 3.3 }, wrong: ch => RUN[ch],
  ask: ch => ({ 它: V('Có gì đó lao vụt qua, tím tím, bé tí! Chữ trên biển rơi hết xuống cỏ. Bắt chữ dùng cho CON VẬT.', 'Something small and purple shoots past! The characters fall off the signs. Catch the one for ANIMALS.'), 她: V('Giờ bắt chữ dùng cho CON GÁI.', 'Now the one for GIRLS.'), 他: V('Còn chữ dùng cho CON TRAI nữa!', 'And the one for BOYS!') })[ch]!,
});

const TWO: Record<string, Step> = {
  nb_intro: { who: 'wukong', next: 'nb_teach1', read: true, apart: true, watch: () => CLOTH, enter: () => { fresh(); party({ mood: 'wave' }); put('ma', -.9, -4.7, { r: .1, mood: 'wave' }); put('ba', .9, -4.7, { r: -.1, mood: 'wave' }); put('di', SEAT.x, SEAT.z + .1); place(4.4, -.4); q.look = 0; },
    say: V('Trời sáng rồi. Kẻ gặm tên chắc vẫn quanh đây, lẫn trong đám khách. Bát Giới có cái 手机: chụp một tấm ảnh thật đông đủ, rồi đếm từng người!', 'Morning. Whoever nibbled at the name must still be here among the guests. Pigsy has a 手机: let us take one big picture, then count the heads!') },
  nb_teach1: ((s: Step): Step => about(s, ['们', '我们', '你们']))(teach({ who: 'sandy', next: 'nb_we', list: [
    { ch: '们', word: '我们', say: V('我 là tôi, một mình thì buồn. Viết 们, và cả bọn kéo tới!', '我 is me, all alone. Write 们, and the others come along!'), does: () => { clearCloth(); put('pigsy', -.9, -2, { r: .2, mood: 'cheer' }); put('villager', .9, -2, { r: -.2, mood: 'cheer' }); burst(0, 1.5, -2, 28, GOLD); } },
    { ch: '们', word: '你们', say: V('你 là bạn. Thêm 们 lần nữa thì thành ai?', '你 is you. Add 们 once more: who is it now?'), does: () => { clearCloth(); (['ma', 'mei', 'ba'] as const).forEach((k, i) => put(k, (i - 1) * 1.2, -2, { mood: 'wave' })); burst(0, 1.5, -2, 28, GOLD); } },
  ], after: V('们 đứng sau thì một người thành nhiều người. 我们: chúng ta, có cả tôi. 你们: các bạn, không có tôi.', '们 turns one person into many. 我们: we, and I am one of them. 你们: all of you, without me.') })),
  nb_we: errands(beside(() => { put('ma', -4, .3, { r: .4 }); put('ba', -3, -.1, { r: .4 }); }), { who: 'pigsy', words: ['你们', '我们', '坐', '来'], whole: true, next: 'nb_teach2', after: V('你们 hay 我们: chỉ khác nhau là có MÌNH trong đó hay không.', '你们 or 我们: the difference is whether YOU, the speaker, are in it.'), rounds: [
    { slots: WE, want: ['你们', '坐'], line: lineOf('nm_you_sit'), does: obeyAll, gag: obeyGag('你们'), say: V('Khách nhấp nhổm mãi. Bảo CÁC BẠN ẤY NGỒI xuống.', 'The guests will not keep still. Tell THEM ALL TO SIT: “you, sit!”'), said: V('Khách ngồi ngay ngắn. Nhưng còn thiếu chúng ta!', 'The guests sit nicely. But we are missing!') },
    { slots: WE, want: ['我们', '来'], line: lineOf('nm_we_come'), does: obeyAll, gag: obeyGag('我们'), say: V('Giờ gọi to: CHÚNG TA TỚI đây!', 'Now call out: here WE COME!') },
  ] }),
  nb_teach2: ((s: Step): Step => about(s, ['他们', '她们', '它们'], ['他们', '她们', '它们']))(teach({ who: 'tripitaka', next: 'nb_signs', list: [
    { ch: '她', word: '她们', say: V('Có 女 ở bên trái: đang nói về mấy cô mấy bà.', '女 is on the left: we are speaking of women.'), does: () => { clearCloth(); pair('ma', 'jie')(0, -2); burst(0, 1.5, -2, 28, GOLD); } },
    { ch: '它', word: '它们', say: V('Dưới mái nhà 宀 có gì cuộn tròn. Không phải người!', 'Something is curled up under the roof 宀. It is no person!'), does: () => { clearCloth(); beasts(0, -1.8); burst(0, 1.5, -2, 28, GOLD); } },
  ], after: V('他们, 她们, 它们 đều đọc là tāmen: tai nghe y hệt, mắt mới phân biệt được! 他们 có đàn ông, 她们 toàn phụ nữ, 它们 là con vật, đồ vật.', '他们, 她们 and 它们 are all said tāmen: the ear cannot tell them apart, only the eye! 他们 has a man in it, 她们 is women only, 它们 is animals and things.') })),
  nb_signs: impostor({ who: 'sandy', words: ['他们', '她们', '它们'], next: 'nb_guess', say: V('Mỗi nhóm đứng dưới một tấm biển để chụp ảnh. Tấm nào sai? Đi tới đó!', 'Each group stands under a sign for the picture. Which sign is wrong? Walk there!'), after: V('Đứng đúng chỗ cả rồi!', 'Everyone is in the right place!'), rounds: [
    { said: V('Đúng! Toàn phụ nữ thì là 她们, có 女. Thêm lượt nữa.', 'Right! Women only: 她们, with 女. Once more.'), stands: [sign('他们', pair('ba', 'ge'), V('Hai người đàn ông: 他们, đúng mà.', 'Two men: 他们 is right.')), wrong('他们', pair('ma', 'jie'), '她们'), sign('它们', beasts, V('Con mèo và con chó: 它们, đúng rồi. Gâu!', 'A cat and a dog: 它们 is right. Woof!'))] },
    { said: V('', ''), stands: [sign('他们', pair('ba', 'ma'), V('Có cả nam lẫn nữ thì dùng 他们. Đúng rồi.', 'A man and a woman together: 他们. That is right.')), sign('她们', pair('jie', 'mei'), V('Hai chị em gái: 她们 đúng rồi.', 'Two girls: 她们 is right.')), wrong('她们', beasts, '它们')] },
  ] }),
  nb_guess: guess({ who: 'tripitaka', next: 'nb_hunt', after: V('大 lớn + 家 nhà = 大家: mọi người, như thể cả làng ở chung một mái nhà.', '大 big + 家 home = 大家: everybody, as if the whole village lived under one roof.'), list: [{ word: '大家', said: V('', ''), say: V('Bát Giới hô: “大家!” 大 là lớn, 家 là nhà. Hắn gọi ai? Đoán thử, sai cũng không sao!', 'Pigsy shouts: “大家!” 大 is big, 家 is home. Whom is he calling? Take a guess, a wrong one costs nothing!'), spots: [
    { put: (x, z) => { put('ma', x - .75, z - .5, { r: .1, mood: 'wave' }); put('ge', x + .75, z - .5, { r: -.1, mood: 'wave' }); put('mei', x, z + .3, { mood: 'cheer' }); }, button: V('Tất cả mọi người', 'All of them') },
    { put: (x, z) => show('home', x, z - .5), button: V('Ngôi nhà lớn', 'The big house'), no: V('Ghép từng chữ thì đúng là “nhà lớn”! Mà ngôi nhà có biết chụp ảnh đâu.', 'Word by word it is a “big home”, true! But a house does not smile for a picture.') },
    { put: (x, z) => put('ba', x, z, { mood: 'wave' }), button: V('Bác lái đò', 'The ferryman'), no: V('Bác to thật, nhưng có mỗi một mình!', 'He is big, but he is only one!') },
  ] }] }),
  nb_hunt: ((s: Step): Step => about(s, ['他们', '她们', '它们']))({
    who: 'wukong', next: 'nb_pig', at: () => me, watch: () => ({ ...YARD, z: 3.2, d: 10.5, tall: { d: 18 } }), after: V('他, 她, 它: cùng một tiếng tā, ba cách viết. Nhưng cái bóng tím ban nãy... là ai?', '他, 她, 它: one sound, tā, and three ways to write it. But who was that purple thing?'), ...chase,
    enter: () => { place(0, .4); me.r = 0; q.look = 0; /* behind them, so they run onto the grass, where they can be read */ chase.enter!(); }, go: () => chase.go!().map(o => ({ ...o, words: [...TA].filter(ch => o.words!.includes(ch)) })), onSolved: () => tomorrow('大家'),
  }),
  nb_pig: lies({ words: ['我们', '他们', '大家'], next: 'nb_ink', say: V('Bát Giới tả lại ai đang làm gì. Nhìn kỹ xem hắn nói về AI. Khớp thì tới 对, không khớp thì tới 不对.', 'Pigsy tells who is doing what. Look closely: WHOM does he speak of? If it fits, walk to 对. If not, walk to 不对.'), after: V('大家 thì phải đủ mặt, không trừ một ai.', '大家 means every single one, with nobody left out.'), rounds: [
    { line: lineOf('nm_we_eat'), honest: false, words: ['我们'], no: V('我们 phải có cả hắn, mà bát của hắn đâu? Chỉ có HỌ đang ăn thôi!', '我们 must have him in it, and where is his bowl? Only THEY are eating!'), scene: () => { put('ma', .5, .1, { bowl: true }); put('ba', 1.7, .1, { bowl: true }); } },
    { line: lineOf('nm_they_kids'), honest: true, words: ['他们'], no: V('Hai đứa bé tí, trong đó có một cậu con trai: 他们都是孩子, đúng mà!', 'Two little ones, and one is a boy: 他们都是孩子 is true!'), scene: () => { put('mei', .5, .3, { mood: 'cheer' }); put('di', 1.6, .3, { mood: 'cheer' }); } },
    { line: lineOf('nm_all_tea'), honest: true, words: ['大家'], no: V('Đếm xem: ai cũng cầm chén trà, kể cả Bát Giới. 大家 đúng rồi!', 'Count them: everybody has a cup, Pigsy too. 大家 is right!'), scene: () => { put('pigsy', -1.2, .1, { r: .3, drink: 'tea' }); put('ma', .4, .1, { drink: 'tea' }); put('ba', 1.7, .1, { drink: 'tea' }); } },
    { line: lineOf('nm_all_sleep'), honest: false, words: ['大家'], no: V('Cô hàng xóm vẫn thức, vẫy tay rối rít kia kìa! Thiếu một người thì 大家 không còn đúng nữa.', 'The neighbour is wide awake and waving! With one missing it is not 大家.'), scene: () => { put('ge', .2, .1, { mood: 'nap' }); put('ma', 1.1, -.5, { mood: 'wave' }); put('ba', 2, .1, { mood: 'nap' }); } },
  ] }),
  nb_ink: mend({ who: 'tripitaka', words: ['们', '我们', '她们', '它们', '大家'], next: 'nb_photo', hide: true, get only() { return { 家: PARTS.家, ...gaps({ 们: [2, 3, 4], 她: [0, 1, 2] }) }; },
    holes: [{ hz: '我们', at: 1, caption: V('chúng ta', 'we') }, { hz: '她们', at: 0, caption: V('họ, toàn phụ nữ', 'they, all women') }, { hz: '它们', at: 0, caption: V('chúng, con vật', 'they, animals') }, { hz: '大家', at: 1, caption: V('mọi người', 'everybody') }],
    say: i => [V('Viết lại biển từ trí nhớ. “Chúng ta”: chữ làm cho một người thành nhiều người.', 'Write the signs again from memory. “We”: the character that turns one into many.'), V('“Họ”, toàn phụ nữ.', '“They”, all of them women.'), V('“Chúng”, con vật: có gì cuộn tròn dưới mái nhà.', '“They”, animals: something curled up under a roof.'), V('“Mọi người”: viết mái nhà cho cả làng.', '“Everybody”: write the roof over the whole village.')][i], after: V('Đủ biển, đủ người. Đứng yên nào, cười lên!', 'Signs ready, people ready. Hold still, and smile!') }),
  nb_photo: tell({ who: 'pigsy', line: () => 'nm_all_here', next: 'nb_look', watch: { ...CLOTH, y: 1.4, z: -3.4, d: 9.6, tall: { y: .9, d: 15 } }, enter: () => { picture('cheer'); place(-4.4, -2.9); me.r = .2; later(1.4, () => { burst(0, 3, -1.6, 90, [0xffffff, 0xfff1cf], 7); sfx.poof(); }); }, text: () => V('Một, hai, ba... tách! Tấm ảnh đẹp nhất làng. Giờ đếm thử xem: có ai lạ không?', 'One, two, three... click! The finest picture this village ever had. Now count the heads: is there a stranger?') }),
  nb_look: tell({ who: 'villager', line: () => 'nm_who_this', next: 'nb_end', watch: { x: 2.15, y: 1, z: -4.6, d: 5, yaw: 0, pitch: .1, tall: { y: .5, d: 6.4 } }, enter: () => { picture(); put('ge', .4, -4.4, { r: .5, mood: 'wave' }); put('jie', 3.9, -4.3, { r: -.5, mood: 'wave' }); guests.eater = { x: 2.15, z: -4.4, r: 0, mood: 'sad', full: true }; delete guests.villager; for (const k of ['cat', 'dog'] as const) spread.delete(k); place(-4.4, -2.9); sfx.thud(); burst(2.15, 1.4, -4.4, 30, INK); },
    text: () => V('Thừa một người! Tím, nhỏ bằng con mèo, hai mắt vàng tròn xoe. Miệng ngậm chặt, má phồng lên...', 'One too many! Purple, the size of a cat, with two round yellow eyes. Its mouth is shut tight, and its cheeks are full...') }),
  nb_end: { who: 'wukong', read: true, apart: true, next: 'nc_intro', watch: () => CLOTH, card: () => wonCard(ALL, g), enter: () => { put('eater', 0, -2.6, { mood: 'sad', full: true }); tomorrow(...ALL); sfx.win(); },
    say: V('Quỷ Nuốt Chữ! Nó không chạy. Nó đứng đó, cúi đầu, run run. Nghỉ ở đây là đẹp nhất: mai nghe nó kể.', 'The Word-Eater! It does not run. It stands there with its head down, shaking. This is the best place to stop: tomorrow we hear its story.') },
};

// ---- Chapter 3: two names --------------------------------------------------------------------------------------------------------
const small = (x: number, z: number, more: Parameters<typeof put>[3] = {}): void => put('eater', x, z, more);
const cheerful = (k: 'mei' | 'jie' | 'ma'): Group => (x, z) => put(k, x, z, { mood: 'cheer' });
const GLAD = ['很', '高兴'];
const greet = ([, what]: string[], right: boolean): void => { clearCloth(); small(right ? 0 : .6, right ? .6 : -1.4, { mood: right ? 'cheer' : 'sad', full: true, r: right || what === '认识你' ? 0 : 2.6 }); poof(right); };
const greetGag = ([how, what]: string[]): Both => what === '吃你' ? how === '不高兴' ? V('不高兴吃你: “Không vui khi ăn bạn”?! Nó quay lưng bỏ chạy, chân vấp chân.', '不高兴吃你: “not glad to EAT you”?! It turns and runs, tripping over its own feet.') : V('很高兴吃你: “Rất vui được ĂN bạn!” Nó trợn tròn mắt. Xưa nay câu đó là của nó cơ mà!', '很高兴吃你: “Very glad to EAT you!” Its eyes go wide. That used to be ITS line!')
  : V('不高兴认识你: “Chẳng vui gì khi quen bạn.” Nó co người lại, bé hơn cả con mèo.', '不高兴认识你: “Not glad to meet you.” It shrinks until it is smaller than a cat.');
const wantsBoth = (): Wish => { const full = speech(true) !== 'short'; return needs(wish({
  by: 'mei', line: full ? 'nm_and_not' : 'nm_and', again: ['nm_want_what', 'nm_re_and'], needs: ['apples', 'milk'], from: full ? ['apples', 'milk', 'tea', 'buns'] : ['apples', 'milk', 'tea'], words: ['和'], glad: i => i === 'milk' ? { drink: 'milk' } : { bite: true }, next: V('Một tay táo, một tay sữa! Tới cô hàng xóm.', 'An apple in one hand and milk in the other! Now the neighbour.'),
  say: V('Muốn nó mở miệng thì phải mời ăn. Mở tiệc nào! Cô bé gọi trước.', 'To make it open its mouth, offer it food. Let us have a feast! The girl goes first.'),
  no: { tea: no(full ? V('Em vừa nói 不要茶: không lấy trà mà!', 'She did say 不要茶: no tea!') : V('Trà đắng lắm! Em gọi HAI thứ, nối với nhau bằng 和.', 'Tea is bitter! She asked for TWO things, joined by 和.'), '和'), buns: no(V('Em chỉ tay đếm: táo 和 sữa. Không có bánh bao!', 'She counts on her fingers: apples 和 milk. No buns!'), '和') },
}), '和'); };
const wantsTea = (): Wish => needs(wish({
  by: 'ma', line: 'pc_like_tea', again: ['pc_ask_drink', 'pc_re_tea'], needs: ['tea'], from: ['tea', 'milk', 'water'], words: ['茶'], next: V('Thơm quá! Quỷ Nuốt Chữ hít hít mũi. Nhớ cô vừa uống gì nhé: nó sắp lên tiếng đấy!', 'It smells lovely! The Word-Eater sniffs the air. Remember what she is drinking: it is about to speak!'),
  say: V('Cô hàng xóm nói mình thích uống gì.', 'The neighbour says what she likes to drink.'),
  no: { milk: no(V('Cô lắc đầu: cô thích thứ có khói bay lên cơ.', 'She shakes her head: she likes the one with steam on top.'), '茶'), water: no(V('Cô tưới luôn cho khóm hoa. Cô thích trà!', 'She waters the flowers with it. She likes tea!'), '茶') },
}), '茶');
const wantsToo = (): Wish => { const told = speech(false) === 'short', words = told ? ['茶'] : ['也']; return needs(wish({
  by: 'eater', look: { mood: 'wave', full: true }, line: told ? 'nm_also_tea' : 'nm_also', again: ['pc_ask_drink', 'nm_re_also'], needs: ['tea'], from: ['tea', 'milk', 'water'], words, glad: () => ({ drink: 'tea' }),
  say: V('Nó hé miệng, lí nhí một câu. Nó muốn uống gì?', 'It opens its mouth a crack and whispers something. What does it want?'),
  no: { milk: no(V('Nó lắc đầu nguầy nguậy, chỉ sang chén của cô hàng xóm. 也 là CŨNG: giống như cô!', 'It shakes its head and points at the neighbour’s cup. 也 is TOO: the same as hers!'), ...words), water: no(V('Nó nhìn cốc nước, rồi nhìn chén trà của cô hàng xóm mà thèm. 也 là CŨNG vậy!', 'It looks at the water, then longingly at the neighbour’s tea. 也 is TOO: the same as hers!'), ...words) },
}), ...words); };

const NAMES = [['大口', 'nm_big_mouth', V('Miệng Rộng', 'Big Mouth')], ['小猫', 'nm_kitty', V('Mèo Con', 'Kitty')], ['好吃', 'nm_yummy', V('Ngon Lắm', 'Yummy')]] as const;
/** The name the player gave to the Word-Eater. */
export const itsName = (): string => NAMES.find(n => n[0] === save.at.picnic_name)?.[0] ?? NAMES[0][0];
const FRIEND = [['它', '他'], ['是', '不是'], ['我的朋友', '我的菜']];
const vouch = ([, is, what]: string[], right: boolean): void => { clearCloth(); small(-.9, .7, { mood: right ? 'cheer' : 'sad', r: right ? .3 : 0 }); put('ba', 1, .5, { r: -.4, mood: right ? 'cheer' : is === '不是' ? 'angry' : 'wave' }); if (what === '我的菜') show('pot', 2.4, .2); poof(right); };
const vouchGag = ([who, is, what]: string[]): Both => who === '他' ? V('Bác lái đò nhìn quanh: “Người nào?” 他 là một người đàn ông. Nó đâu phải người: 它!', 'The ferryman looks around: “What man?” 他 is a man. It is no person: 它!')
  : what === '我的菜' ? is === '是' ? V('它是我的菜: “Nó là MÓN ĂN của tôi”?! Bát Giới bắc nồi. Quỷ tái mét, bác lái đò cũng tái mét.', '它是我的菜: “It is my DISH”?! Pigsy puts the pot on. The Word-Eater turns pale, and so does the ferryman.') : V('它不是我的菜: nó không phải món ăn của tôi. Mừng quá, mà bác vẫn chưa hạ mái chèo!', '它不是我的菜: it is not my dish. Good to know, but he is still holding up the oar!')
  : V('不是: KHÔNG phải bạn tôi?! Mắt nó rưng rưng. Bác giơ mái chèo cao hơn.', '不是: NOT my friend?! Its eyes fill with tears. The oar goes up higher.');
const both = (): void => { everybody({ mood: 'cheer' }); spread.delete('dumplings'); small(-1.35, -2.6, { r: .15, mood: 'cheer' }); show(`lamp${itsName()}`, -2.5, -1.9, .62); };
const LANTERN: Focus = { ...CLOTH, y: 2.4, d: 9.4, tall: { y: 2.2, d: 14 } };
const writeName = (): string => ['once', 'word'].includes(fit().ink) ? 'blank' : 'trace';

/** The child's name comes out in pieces. It is part of the story and tests no word, so nothing is counted. */
const bright = forge({
  rounds: [{ ch: '明', word: '明天', mean: V('sáng', 'bright'), said: '', stray: ['口', '子'], say: V('Trả lại nào! Tên của đứa trẻ có hai chữ. 小 còn nguyên, chữ kia vỡ vụn. Ghép lại chữ SÁNG: ban ngày cái gì sáng nhất, ban đêm cái gì sáng nhất?', 'Time to give it back! The child’s name has two characters. 小 is whole, the other is in pieces. Join the one that means BRIGHT: what shines by day, and what by night?') }],
  where: (i, n) => ({ x: (i - (n - 1) / 2) * 2, z: 3.4 }) /* on the grass: gold is hard to read on the red and white cloth */, anvil: { x: 0, y: 2.7, z: .6, turn: 0 }, size: 1.7,
});

const THREE: Record<string, Step> = {
  nc_intro: tell({ who: 'villager', line: () => 'nm_not_know', next: 'nc_teach1', watch: { ...CLOTH, d: 8.8, tall: { y: 1, d: 13 } }, enter: () => { fresh(); put('villager', -3.4, -4.2, { r: .5 }); put('ma', -2.3, -4.6, { r: .4 }); put('ba', 2.5, -4.6, { r: -.4 }); put('mei', 3.5, -4.2, { r: -.5 }); put('di', 1.3, -2.8, { r: -.8 }); small(-.2, -2.4, { mood: 'sad', full: true }); place(4.6, .2); q.look = 0; },
    text: () => V('Hết chữ trong bụng, Quỷ Nuốt Chữ chỉ còn bằng con mèo, sống một mình. Cả làng lùi lại: không ai quen nó. Chỉ có đứa trẻ bước lên một bước.', 'With no words left in its belly, the Word-Eater is as small as a cat, and lives alone. The village steps back: nobody knows it. Only the child takes a step closer.') }),
  nc_teach1: teach({ who: 'tripitaka', next: 'nc_faces', list: [
    { ch: '认', word: '认识', say: V('讠 lời nói + 人 người. Nói với nhau một câu, thế là thành người quen!', '讠 speech + 人 a person. Say a word to each other, and you are strangers no more!'), does: () => { clearCloth(); put('ma', -.7, -2, { r: .5, mood: 'wave' }); put('ba', .7, -2, { r: -.5, mood: 'wave' }); burst(0, 1.6, -2, 28, GOLD); } },
    { ch: '兴', word: '高兴', say: V('Ngày xưa vẽ nhiều bàn tay cùng nâng một vật lên. Lòng cũng được nâng lên!', 'Once a picture of many hands lifting something together. It lifts the heart as well!'), does: () => { clearCloth(); (['mei', 'jie'] as const).forEach((k, i) => put(k, i * 1.4 - .7, -2, { mood: 'cheer' })); burst(0, 1.8, -2, 34, GOLD); } },
    { ch: '很', word: '很', say: V('Thêm chữ này thì vui thành RẤT vui. Bên trái là 彳, bước chân.', 'Add this one, and glad becomes VERY glad. 彳, a footstep, is on the left.'), does: () => { clearCloth(); (['mei', 'ma', 'jie', 'ba'] as const).forEach((k, i) => put(k, i * 1.2 - 1.8, -2, { mood: 'cheer' })); burst(0, 2.4, -2, 70, GOLD, 7); } },
  ], after: V('认识 là quen biết. 高兴 là vui. 很 là rất: 很高兴.', '认识 is to know somebody. 高兴 is glad. 很 is very: 很高兴.') }),
  nc_faces: impostor({ who: 'sandy', words: GLAD, next: 'nc_greet', say: V('Nhìn dáng người mà đoán lòng. Tấm biển nào nói sai? Đi tới đó!', 'You can see how somebody feels by how they stand. Which sign is wrong? Walk there!'), after: V('Vậy là nó đang buồn. Kẻ nuốt chữ mà cũng biết buồn sao?', 'So it is unhappy. Can a word-eater be unhappy?'), rounds: [
    { said: V('Đúng! Đầu cúi gằm thế kia thì 不高兴. Thêm lượt nữa.', 'Right! With a head that low, it is 不高兴. Once more.'), stands: [{ ...sign('很高兴', cheerful('mei'), V('Bé nhảy tưng tưng: rất vui! 很高兴 đúng rồi.', 'She is jumping up and down: very glad! 很高兴 is right.')), words: GLAD }, { ...sign('不高兴', (x, z) => put('ge', x, z, { mood: 'sad' }), V('Cậu ấy cúi gằm đầu: không vui. 不高兴 đúng rồi.', 'His head hangs low: not glad. 不高兴 is right.')), words: ['高兴'] }, { ...wrong('很高兴', (x, z) => put('ba', x, z, { mood: 'sad' }), '不高兴'), words: GLAD }] },
    { said: V('', ''), stands: [{ ...wrong('不高兴', cheerful('jie'), '很高兴'), words: GLAD }, { ...sign('很高兴', cheerful('ma'), V('Cô giơ cả hai tay lên trời: 很高兴 đúng rồi.', 'Both her arms are in the air: 很高兴 is right.')), words: GLAD }, { ...sign('不高兴', (x, z) => small(x, z, { mood: 'sad', full: true }), V('Nó cúi đầu, tay buông thõng: 不高兴, đúng là thế.', 'Its head is down and its arms hang: 不高兴, so it is.')), words: ['高兴'] }] },
  ] }),
  nc_greet: errands(beside(() => small(-3.3, .5, { r: .4, mood: 'sad', full: true })), { who: 'wukong', words: ['很', '高兴', '认识'], whole: true, next: 'nc_too', after: V('Chưa từng có ai nói với nó câu này.', 'Nobody has ever said that to it before.'), rounds: [
    { slots: [['很高兴', '不高兴'], ['认识你', '吃你']], want: ['很高兴', '认识你'], about: ['很', '认识'], line: lineOf('nm_glad'), does: greet, gag: greetGag, say: V('Muốn làm quen thì phải chào trước. Nói với nó: RẤT VUI ĐƯỢC QUEN BẠN.', 'To get to know somebody, say hello first. Tell it: VERY GLAD TO MEET YOU.') },
  ] }),
  nc_too: tell({ who: 'villager', name: () => V('Quỷ Nuốt Chữ bé xíu', 'The little Word-Eater'), line: () => 'nm_glad_too', next: 'nc_teach2', watch: near(0, 5), enter: () => { small(0, -3, { mood: 'wave', full: true }); place(3.6, .4); },
    text: () => V('“Tôi CŨNG rất vui.” Nó nói qua kẽ răng, vì trong miệng còn ngậm thứ gì. Phải làm nó mở miệng ra!', '“I am very glad TOO.” It speaks through its teeth, for there is something in its mouth. We must get it to open up!') }),
  nc_teach2: teach({ who: 'pigsy', next: 'nc_feast', list: [
    { ch: '也', word: '也', say: V('Chữ này nằm sẵn trong 他 và 她. Cũng ba nét, cũng dễ. 也 là CŨNG!', 'You know it from inside 他 and 她. Easy too, only three strokes: 也 is TOO!'), does: () => { clearCloth(); put('ma', -.8, -2, { r: .2, drink: 'tea' }); put('ba', .8, -2, { r: -.2, drink: 'tea' }); burst(0, 1.6, -2, 28, GOLD); } },
    { ch: '和', word: '和', say: V('禾 cây lúa, 口 cái miệng. Có cơm cùng ăn thì người này VÀ người kia thành một nhà.', '禾 grain, 口 a mouth. Share your food, and this one AND that one become a family.'), does: () => { clearCloth(); show('apples', -.9, -2); show('milk', .9, -2); burst(0, 1.6, -2, 28, GOLD); } },
  ], after: V('也 là cũng, đứng ngay sau người: 我也... 和 là và: 苹果和牛奶.', '也 is too, right after the person: 我也... 和 is and: 苹果和牛奶.') }),
  nc_feast: serve({ who: 'villager', name: askerName, words: () => [...heard], wishes: () => { heard.clear(); return [wantsBoth, wantsTea, wantsToo]; }, next: 'nc_note', enter: () => {}, calm: () => {},
    say: V('Nghe rồi mang tới.', 'Listen, then bring it.'), after: () => V('Nó há miệng uống trà. Lạch cạch! Mấy mảnh chữ rơi ra, cùng một mẩu giấy nhàu nát.', 'It opens its mouth for the tea. Clink, clank! Out fall some pieces of a word, and a crumpled note.') }),
  nc_note: mend({ who: 'tripitaka', words: ['认识', '也', '和', '很'], next: 'nc_forge', hide: true, get only() { return gaps({ 和: [5, 6, 7], 很: [3, 4, 5, 6, 7, 8] }); },
    holes: [{ hz: '我不认识你们', at: 2, caption: V('Tôi không quen các bạn.', 'I did not know you.'), line: lineOf('nm_note_know') }, { hz: '我也想要名字', at: 1, caption: V('Tôi cũng muốn có tên.', 'I want a name too.'), line: lineOf('nm_note_also') }, { hz: '我和孩子都没有', at: 1, caption: V('Tôi và đứa trẻ đều không có.', 'Neither I nor the child has one.'), line: lineOf('nm_note_and') }, { hz: '我很不高兴', at: 1, caption: V('Tôi rất buồn.', 'I am very unhappy.'), line: lineOf('nm_note_very') }],
    say: i => [V('Mẩu giấy ướt nhòe, chữ nguệch ngoạc. Nó viết gì? Viết lại chữ còn thiếu: “quen”, lời nói và một người.', 'The note is soaked, and the writing is a scrawl. What does it say? Write what is missing: “to know”, speech and a person.'), V('Dòng này thiếu “cũng”.', 'This line lost its “too”.'), V('Dòng này thiếu “và”: cây lúa và cái miệng.', 'This line lost its “and”: grain and a mouth.'), V('Dòng cuối thiếu “rất”.', 'The last line lost its “very”.')][i], after: V('Thì ra thế. Chưa từng có ai đặt tên cho nó. Nó nuốt tên của đứa trẻ, vì tưởng làm vậy thì mình sẽ có tên.', 'So that is it. Nobody ever gave it a name. It swallowed the child’s, hoping that would make it its own.') }),
  nc_forge: { ...bright, kind: undefined, words: [], who: 'sandy', next: 'nc_lamp', apart: true, at: () => ({ x: 0, z: .6 }), watch: () => ({ x: 0, y: 1.1, z: 1.4, d: 10.6, yaw: 0, pitch: .55, tall: { y: .6, d: 17 } }),
    say: () => q.done ? V('日 mặt trời + 月 mặt trăng = 明: sáng! Bạn đã gặp chữ này trong 明天, ngày mai.', '日 sun + 月 moon = 明: bright! You know it from 明天, tomorrow.') : (bright.say as () => Both)(),
    enter: () => { put('di', -2.4, -1.4, { r: .4 }); small(2.4, -1.4, { r: -.4, mood: 'sad' }); place(0, 6.6); q.look = 0; bright.enter!(); } },
  nc_lamp: late({ who: 'tripitaka', teach: true, words: [], next: 'nc_ming', focus: () => PAD, aside: true, at: () => ({ x: 0, z: -1.2 }), enter: () => { place(5.2, 2.4); show('lamp', 0, -1.4, 1.1); },
    say: () => q.done ? V('Vết răng biến mất. Đứa trẻ nhìn chiếc đèn, môi mấp máy...', 'The tooth marks are gone. The child looks at the lantern, and their lips begin to move...') : q.pad?.at ? V('Rồi 明: mặt trời 日, mặt trăng 月.', 'Then 明: the sun 日 and the moon 月.') : V('Trả tên lại cho chiếc đèn. Đầu tiên là 小, “nhỏ”.', 'Give the lantern its name back. First 小, “little”.'),
    get pad() { return { text: '小明', rounds: [writeName() as 'trace' | 'blank'], splash: () => ({ x: 0, z: -1.2 }), onStroke: (part: number) => { clearCloth(); show(part < .75 ? 'lamp小' : 'lamp小明', 0, -1.4, 1.1); burst(0, 1.6, -1.2, 34, GOLD); } }; } }),
  nc_ming: late(tell({ who: 'villager', name: () => V('Tiểu Minh', 'Xiaoming'), line: () => 'nm_i_ming', next: 'nc_ask', watch: near(.35, 6), enter: () => { put('di', -.2, -3, { mood: 'cheer' }); show('lamp小明', 1.15, -3.2, .8); place(4, .4); sfx.win(); later(.6, () => burst(0, 1.8, -3, 80, GOLD, 7)); },
    text: () => V('Tiếng nói đầu tiên của đứa trẻ! 小明: “Ánh sáng nhỏ”. Cả làng ùa tới, tung nó lên trời.', 'The first words the child has ever said to us! 小明: “Little Bright One”. The whole village rushes over and throws them up in the air.') })),
  nc_ask: late(tell({ who: 'villager', name: () => V('Tiểu Minh', 'Xiaoming'), line: () => 'nm_ask_you', next: 'nc_none', watch: { ...CLOTH, y: 1, d: 7, tall: { y: .8, d: 9.6 } }, enter: () => { put('di', -1.1, -2.6, { r: .9, mood: 'wave' }); small(1.5, -3, { r: 2.4, mood: 'sad' }); place(-3.8, .4); },
    text: () => V('Giữa tiếng reo hò, không ai để ý Quỷ Nuốt Chữ đang lặng lẽ quay đi. Trừ một người. Người biết rõ hơn ai hết cảm giác không có tên.', 'In all the cheering, nobody sees the Word-Eater quietly turn to go. Nobody but one: the one who knows best how it feels to have no name.') })),
  nc_none: late(tell({ who: 'villager', name: () => V('Quỷ Nuốt Chữ bé xíu', 'The little Word-Eater'), line: () => 'nm_no_name', next: 'nc_name', watch: near(.4, 4.6), enter: () => { small(.7, -3, { r: -.5, mood: 'sad' }); put('di', -.7, -3, { r: .5 }); place(-3.8, .4); },
    text: () => V('Từ trước tới giờ, chưa một ai hỏi nó câu ấy.', 'In all this time, nobody had ever asked it that.') })),
  nc_name: late({
    who: 'tripitaka', max: 3, apart: true, next: 'nc_friend', at: () => me, watch: () => ROW, say: () => V('Vậy thì BẠN đặt tên cho nó đi. Tên nào cũng được: đã là quà thì không có đáp án sai.', 'Then YOU give it one. Any name will do: a gift is never a wrong answer.'),
    enter: () => { place(1.55, 4.8); q.look = 0; small(-1.55, -.2, { mood: 'wave' }); put('di', 1.55, -.6, { mood: 'cheer' }); NAMES.forEach(([hz, , mean], i) => putBoard(i, { hz, caption: mean[save.lang] }, (i - 1) * 3.1, -.8, (i - 1) * 3.1, 9, .75)); },
    go: () => NAMES.map(([hz, line], i): Target => ({ x: (i - 1) * 3.1, z: .9, reach: 1.25, y: 3.8, id: hz, button: V('Tặng cái tên này', 'Give it this name'), act: () => { save.at.picnic_name = hz; store(); small(-1.55, -.2, { mood: 'cheer' }); solved(lineOf(line)); } })),
    after: V('Nó đọc đi đọc lại, mắt sáng hơn cả đèn. Đây là chữ đầu tiên nó không nuốt.', 'It says it over and over, and its eyes outshine the lanterns. This is the first word it does not swallow.'),
  }),
  nc_friend: late(errands(beside(() => { small(-3.3, .6, { r: .4, mood: 'sad' }); put('ba', 3.4, .4, { r: -.4, mood: 'angry' }); }), { who: 'wukong', words: ['它们', '是', '的', '朋友'], whole: true, next: 'nc_home', after: V('Bác hạ mái chèo, gãi đầu, rồi bẻ đôi cái bánh bao, chìa cho nó một nửa.', 'He lowers the oar, scratches his head, breaks a bun in two, and holds out one half to it.'), rounds: [
    { slots: FRIEND, want: ['它', '是', '我的朋友'], about: ['它们', '是', '朋友'], line: lineOf('nm_is_friend'), does: vouch, gag: vouchGag, say: V('Bác lái đò tới muộn, thấy Quỷ liền giơ mái chèo lên! Nói mau: NÓ LÀ BẠN CỦA TÔI.', 'The ferryman comes late, sees the Word-Eater, and raises his oar! Quick, tell him: IT IS MY FRIEND.') },
  ] })),
  nc_home: late(tell({ who: 'villager', line: () => 'nm_all_friends', next: 'nc_end', watch: LANTERN, enter: () => { both(); rise(0, '小明'); sfx.win(); later(.3, () => burst(0, 2.4, -3, 60, GOLD, 7)); }, text: () => V(`Hai chỗ ngồi, hai cái tên: 小明 và ${itsName()}. Hôm nay không ai phải ngồi một mình.`, `Two seats, two names: 小明 and ${itsName()}. Nobody sits alone tonight.`) }), EVENING),
  nc_end: late({ who: 'villager', name: () => V('Tiểu Minh', 'Xiaoming'), read: true, apart: true, watch: () => LANTERN, next: 'la_intro', card: () => wonCard(FRIENDS, g), buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('na_intro') }], enter: () => { both(); rise(1, '小明'); hour(EVENING); save.at.picnic_named = '1'; tomorrow(...FRIENDS); later(1, () => say(lineOf('nm_where_home'))); },
    say: V('“我家在哪儿？” Có tên rồi, 小明 mới dám hỏi câu tiếp theo: nhà mình ở đâu? Ngoài kia, lễ hội đèn lồng đông nghịt người... Nghỉ ở đây cũng được, mai đi tiếp.', '“我家在哪儿？” Now that there is a name, 小明 dares to ask the next question: where is my home? Out there, the lantern festival is full of people... A good place to stop for today, or go on.') }, EVENING),
};
for (const [steps, from] of [[ONE, 'na_intro'], [TWO, 'nb_intro'], [THREE, 'nc_intro']] as const) onMeadow(steps, from, V('Đứa trẻ không tên', 'The Child With No Name'));
