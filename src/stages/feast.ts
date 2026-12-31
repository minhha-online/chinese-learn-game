// The Feast (design/stage-9-plan.md): chapters 2 and 3 of Stage 9, on the meadow of The Empty Seat. First the player gets a meal cooked for
// the guests; then more people come than there is food for, and at last the player gives away the seat that was kept for them.
import { sfx } from '../audio';
import { lineOf } from '../content/content';
import type { Speech } from '../game/skill';
import type { Both } from '../game/types';
import { wonCard } from '../play/cards';
import * as shared from '../play/craft';
import type { Craft, Stand } from '../play/craft';
import { mend } from '../play/mend';
import { order as errands } from '../play/order';
import { V, g, me, q, type Step } from '../play/play';
import { SEAT, clearCloth, guests, spread, type Food, type Guest, type Thing } from '../world/picnic';
import { burst } from '../world/scene';
import { party, seated, serve, tell, type Item, type Wish } from './picnic';
import { put, show } from '../play/props';
import { CLOTH, near } from '../play/views';
import { fresh, poof } from '../play/feedback';
import { onMeadow, place } from '../play/meadow/life';
import { begin, fit, speech, tomorrow } from '../play/meadow/support';
import { later } from '../play/meadow/timers';

/** For stage branches from before these moved (tools/stages/compat.json). */
export { fresh, poof };

/** For stage branches from before these moved (tools/stages/compat.json). */
export { show };

/** The new words of the two chapters. */
export const MEAL = ['饭', '米饭', '面包', '面条儿', '饺子', '菜', '做', '做饭'], SHARE = ['多', '少', '一点儿', '一些', '些', '坐', '都'];
const GOLD = [0xffc23a, 0xfff1cf, 0xff8a2a];

export const craft: Craft = { later, settle: clearCloth, place, host: () => put('pigsy', -1.2, .1, { r: .3 }) };
export const teach = shared.teach.bind(null, craft), impostor = shared.impostor.bind(null, craft), guess = shared.guess.bind(null, craft), lies = shared.lies.bind(null, craft), order = errands.bind(null, craft);
const thing = (k: Thing) => (x: number, z: number): void => show(k, x, z);
/** In a teaching scene: the thing itself appears behind the sheet. */
const appears = (...ks: Thing[]) => (): void => { clearCloth(); ks.forEach((k, i) => show(k, (i - (ks.length - 1) / 2) * 1.8, -2)); burst(0, 1.5, -2, 28, GOLD); };
/** Three signs, each with what is under it. */
const honest = (hz: string, k: Thing, no: Both): Stand => ({ hz, under: thing(k), no }), liar = (hz: string, k: Thing, truth: string): Stand => ({ hz, under: thing(k), lies: true, truth });
/** A player who has trouble writing finds a part of the character still there. */
export const gaps = (parts: Record<string, number[]>): Record<string, number[]> => fit().ink === 'half' || fit().extra /* knows the words, but cannot write them */ ? parts : {};

// ---- Who asks for something --------------------------------------------------------------------------------------------
type Asker = 'ma' | 'ba' | 'mei' | 'pigsy' | 'eater';
const NAMES: Record<Asker, Both> = { ma: V('Cô hàng xóm', 'The neighbour'), ba: V('Bác lái đò', 'The ferryman'), mei: V('Cô bé', 'The little girl'), pigsy: V('Bát Giới', 'Pigsy'), eater: V('Quỷ Nuốt Chữ bé xíu', 'The little Word-Eater') };
let asker: Asker = 'ma';
/** The name over the panel while guests ask for things, each in turn. */
export const askerName = (): Both | null => q.done ? null : NAMES[asker];
/** Everybody asks from the same place, in the gap between two things of the row. */
const HERE = -1.55, asks = (k: Asker, more: Partial<Guest> = {}): void => { asker = k; for (const o of ['ma', 'ba', 'mei', 'pigsy', 'eater'] as const) delete guests[o]; put(k, HERE, -3.1, { r: 0, ...more }); };
interface Ask { by: Asker; line: string; again: [string, string]; needs: Item[]; from: Item[]; words: string[]; no: Wish['no']; next?: Both; say?: Both; /** How they stand there. */ look?: Partial<Guest>; /** What they do with what they wanted, when they neither drink it nor eat it from a bowl. */ glad?: (i: Item) => Partial<Guest> }
export const wish = (a: Ask): Wish => ({ ...a, stand: () => asks(a.by, a.look), at: () => near(HERE), does: (i, right) => {
  if (right && a.glad) { asks(a.by, { mood: 'cheer', ...a.glad(i) }); if (i.startsWith('lamp')) show(i, HERE + 1, -2.6, .62); }
  else if (right) asks(a.by, i === 'tea' ? { drink: 'tea', mood: 'cheer' } : { bowl: true, mood: 'cheer' });
  else { asks(a.by, i === 'tea' ? { drink: 'tea', mood: 'sad' } : { mood: 'sad' }); show(i, HERE + 1.15, -2.7, .8); }
} });
export const no = (text: Both, ...words: string[]): { text: Both; words: string[] } => ({ text, words });

/** How the second guest spoke. Kept, as a slip changes how the next one would speak, but not which words this scene is about. */
let spoke: Speech = 'short';

const wantsRice = (): Wish => { spoke = 'short'; const full = speech(true) !== 'short'; return wish({
  by: 'ma', line: full ? 'ft_rice_not' : 'ft_rice', again: ['ft_ask', 'ft_re_rice'], needs: ['rice'], from: ['rice', 'noodles', 'bread'], words: ['米饭'], next: V('Bát cơm sạch trơn! Người tiếp theo.', 'The bowl is empty in no time! Who is next?'),
  no: { noodles: no(V('Cô gắp một sợi mì. Sợi mì dài mãi, dài mãi... kéo tới tận gốc cây vẫn chưa hết. Cô chỉ muốn 米饭, cơm trắng!', 'She picks up one noodle. It is long, so long... it reaches the tree and still does not end. All she wants is 米饭, rice!'), '米饭'), bread: no(V('Cô gõ ổ bánh mì xuống bàn: cộc, cộc. Cô nói 米饭, có hạt 米 cơ mà!', 'She knocks the loaf on the table: knock, knock. She said 米饭, with grains 米 in it!'), '米饭') },
}); };
const wantsNoodles = (): Wish => {
  const how = spoke = speech(false), next = V('Sụp soạt! Còn một người nữa.', 'Slurp! One more to go.');
  if (how === 'order') return wish({ by: 'ba', line: 'ft_order', again: ['ft_ask', 'ft_re_order'], needs: ['dumplings', 'tea'], from: ['dumplings', 'tea', 'noodles', 'rice'], words: ['饺子', '面条儿'], next, no: {
    noodles: no(V('Bác vừa nói 不要面条儿: không lấy mì! Sợi mì quấn luôn vào chòm râu.', 'He did say 不要面条儿: no noodles! They are all tangled up in his beard.'), '面条儿'), rice: no(V('Bác nhìn bát cơm, rồi nhìn bạn: “Tôi gọi 饺子, sủi cảo mà!”', 'He looks at the rice, then at you: “I asked for 饺子, dumplings!”'), '饺子') } });
  return wish({ by: 'ba', line: how === 'short' ? 'ft_noodles' : 'ft_noodles_not', again: ['ft_ask', 'ft_re_noodles'], needs: ['noodles'], from: ['noodles', 'rice', 'dumplings'], words: ['面条儿'], next, no: {
    rice: no(V('Bác húp bát cơm như húp mì: “Khụ khụ!” Hạt cơm bay khắp bãi cỏ. Bác thích 面条儿 cơ!', 'He slurps the rice as if it were noodles: “Cough!” Grains fly all over the meadow. He wanted 面条儿!'), '面条儿'), dumplings: no(V('Bác cầm một cái sủi cảo, tìm mãi không thấy đầu sợi mì đâu.', 'He holds up a dumpling and looks for the end of the noodle. There is none.'), '面条儿') } });
};
const wantsBread = (): Wish => wish({
  by: 'mei', line: speech(false) === 'short' ? 'ft_bread' : 'ft_bread_not', again: ['ft_ask', 'ft_re_bread'], needs: ['bread'], from: ['bread', 'buns', 'noodles'], words: ['面包'],
  no: { buns: no(V('Bánh bao 包子! Bé cắn một miếng, nhân bắn lên mũi. Bé nói 面包: chữ 包 đứng sau.', 'A bun, 包子! One bite, and the filling lands on her nose. She said 面包: there 包 comes last.'), '面包'), noodles: no(V('Cùng có chữ 面, nhưng 面条儿 là mì. Bé quàng sợi mì lên cổ làm vòng.', 'Both have 面, but 面条儿 is noodles. She wears one as a necklace.'), '面包') },
});
const FULL = V('Bát cơm cao hơn cả đầu cô! Một hạt lăn xuống, rồi cả núi cơm đổ. 一点儿 là một chút thôi.', 'The rice is taller than she is! One grain rolls down, then the whole hill. 一点儿 is only a little.');
const wantsLittle = (): Wish => { spoke = 'short'; const full = speech(true) !== 'short'; return wish({
  by: 'ma', line: full ? 'ft_little_not' : 'ft_little', again: ['ft_how_much', 'ft_re_little'], needs: ['ricelow'], from: ['ricelow', 'ricehigh', 'dumplings'], words: ['一点儿'], next: V('Vừa đủ! Còn dư cho người khác. Tiếp nào.', 'Just enough, and some is left for the others. Next!'),
  no: { ricehigh: no(FULL, '一点儿'), dumplings: no(V('Cô xua tay: cô xin một chút cơm, đâu phải sủi cảo.', 'She waves it away: a little rice, not dumplings.'), '一点儿') },
}); };
const wantsSome = (): Wish => {
  const how = spoke = speech(false), word = how === 'contrast' ? '些' : '一些', bread = no(V('Bác cất ổ bánh mì làm gối. Bác xin một ít 饺子 cơ!', 'He keeps the loaf as a pillow. It was some 饺子 he asked for!'), word);
  if (how === 'order') return wish({ by: 'ba', line: 'ft_some_order', again: ['ft_how_much', 'ft_re_some'], needs: ['dumplings', 'ricelow'], from: ['dumplings', 'ricelow', 'ricehigh', 'bread'], words: ['一些', '一点儿'], no: {
    ricehigh: no(V('Bác chỉ xin 一点儿, một chút cơm. Cả núi cơm đè bẹp cái mũ!', 'He asked for 一点儿, a little rice. The hill of rice flattens his hat!'), '一点儿'), bread: no(V('Bác vừa nói 不要面包: không lấy bánh mì mà!', 'He did say 不要面包: no bread!'), '一些') } });
  return wish({ by: 'ba', line: how === 'short' ? 'ft_some' : 'ft_some_not', again: ['ft_how_much', 'ft_re_some'], needs: ['dumplings'], from: ['dumplings', 'ricelow', 'bread'], words: [word], no: { ricelow: no(V('Bác lục tung bát cơm tìm sủi cảo. Không có cái nào!', 'He digs through the rice for a dumpling. Not one!'), word), bread } });
};

// ---- Pigsy does as he is told --------------------------------------------------------------------------------------------
const PLATE: Record<string, Food> = { 饺子: 'dumplings', 菜: 'dish', 面条儿: 'noodles' }, FOOD_IS: Record<string, Both> = { 饺子: V('sủi cảo', 'dumplings'), 菜: V('món rau', 'greens'), 面条儿: V('mì', 'noodles') };
const cook = ([verb, what]: string[], right: boolean): void => {
  clearCloth(); const makes = verb === '做';
  put('pigsy', makes ? -1.1 : 0, .1, { r: makes ? .5 : 0, mood: right ? 'cheer' : makes ? 'wave' : verb === '吃' ? 'cheer' : 'sad', bowl: verb === '吃' });
  if (makes) { show('pot', .3, -.3); show(PLATE[what], 2.2, .1); } poof(right);
};
const cookGag = (want: string) => ([verb, what]: string[]): Both => verb === '做' ? V(`Hắn hì hục nấu ${FOOD_IS[what].vi}. Thơm lắm, nhưng khách đang đợi ${FOOD_IS[want].vi}: ${want}!`, `He stirs and sweats and serves ${FOOD_IS[what].en}. It smells lovely, but the guests are waiting for ${FOOD_IS[want].en}: ${want}!`)
  : verb === '吃' ? V(`Hắn vâng lời răm rắp: ăn sạch ${FOOD_IS[what].vi}, liếm luôn cái đĩa. 吃 là ăn, còn 做 mới là làm!`, `He obeys at once: he eats all the ${FOOD_IS[what].en} and licks the plate. 吃 is to eat; to make is 做!`)
  : V(`Hắn chạy đi mua ${FOOD_IS[what].vi}. Túi rỗng, hắn để lại cái giày làm tin. 买 là mua, còn 做 mới là làm!`, `He runs off to buy ${FOOD_IS[what].en}. With empty pockets, he leaves a shoe as payment. 买 is to buy; to make is 做!`);
const COOK = [['做', '吃', '买'], ['饺子', '菜', '面条儿']];
const portion = ([how, verb]: string[], right: boolean): void => {
  clearCloth(); put('pigsy', -1.1, .1, { r: .4, mood: right ? 'cheer' : 'wave', bowl: verb === '吃' });
  if (verb === '做') show('pot', .3, -.3); show(how === '多' ? verb === '做' ? 'heap' : 'two' : verb === '做' ? 'two' : 'heap', 2.1, .1); poof(right);
};
const portionGag = ([how, verb]: string[]): Both => how === '多' && verb === '吃' ? V('多吃: ăn nhiều vào! Hắn mừng rơn, quét sạch cả đĩa, chỉ chừa lại hai cái.', '多吃: eat more! He is overjoyed and clears the whole plate, but for two.')
  : how === '多' ? V('多做: làm thêm! Đĩa sủi cảo cao vút, mà miệng hắn vẫn nhai không ngừng.', '多做: make more! The plate towers up, and he has not stopped chewing for a moment.')
  : verb === '做' ? V('少做: làm ít thôi! Hắn nặn đúng hai cái, rồi nằm nghỉ.', '少做: make less! He makes exactly two, and lies down for a rest.') : V('少吃: ăn ít đi! Hắn ngừng nhai, nhưng cũng chẳng nấu thêm gì cả.', '少吃: eat less! He stops chewing, but he does not cook anything either.');
const HOW = [['多', '少'], ['做', '吃']];

// ---- The child who has no seat --------------------------------------------------------------------------------------------
const child = (more: Partial<Guest> = {}): void => put('di', SEAT.x, SEAT.z + .1, { r: 0, ...more });
/** All of them sit around the cloth, and the seat in the middle is the child's. */
export const everybody = (more: Partial<Guest> = {}): void => { party({ x: -3.1, bowl: true }); put('mei', 2.9, -3, { r: -.3, mood: 'cheer' }); put('ma', -1.2, -4.5, { r: .15, bowl: true }); put('ba', 2.1, -4.3, { r: -.15, bowl: true }); child(more); show('dumplings', -1.3, -2.1, .7); place(1.25, -2.7); me.r = -.2; /* beside the child, never in front */ };
/** The child waits beside the boards while the player looks for the words. */
const waitsThere: Craft = { ...craft, settle: () => { clearCloth(); put('di', -3.1, .5, { r: .4, mood: 'sad' }); } };
const invite = (got: string[], right: boolean): void => {
  clearCloth(); put('di', 0, right ? 1.4 : .8, { mood: right ? 'cheer' : got[1] === '吃' && got[0] === '请' ? '' : 'sad', bowl: got[1] === '吃' && got[0] === '请' }); poof(right);
};
const inviteGag = ([first, verb]: string[]): Both => first === '不要' ? V(`不要${verb}: đừng ${verb === '坐' ? 'ngồi' : 'ăn'}! Đứa trẻ cúi đầu, lùi lại một bước. Mau mời lại đi!`, `不要${verb}: do not ${verb === '坐' ? 'sit' : 'eat'}! The child looks down and takes a step back. Quick, ask again!`)
  : V('请吃: mời ăn. Đứa trẻ đỡ lấy bát, nhưng vẫn đứng đó mà ăn. Phải mời NGỒI cơ!', '请吃: please eat. The child takes the bowl, but eats it standing up. Invite them to SIT!');

const crowdIn = (): void => { party({ mood: 'wave' }); put('ma', -.9, -4.7, { r: .1, mood: 'wave' }); put('ba', .9, -4.7, { r: -.1, mood: 'wave' }); };
const RICE_OK = V('Hạt cơm trắng tinh: 米饭 đúng rồi.', 'White grains of rice: 米饭 is right.'), BREAD_OK = V('Bóp nhẹ một cái: mềm và thơm. 面包 là bánh mì, đúng rồi.', 'A gentle squeeze: soft and warm. 面包 is bread, that is right.'), NOODLE_OK = V('Sợi nào cũng dài: 条 là sợi dài. 面条儿 đúng rồi.', 'Every one of them is long: 条 is a long strip. 面条儿 is right.');
const FEW_OK = V('Có mỗi hai cái: ít thật. 少 đúng rồi.', 'Only two of them: few indeed. 少 is right.'), MANY_OK = V('Đếm mãi không hết: nhiều thật. 多 đúng rồi.', 'You lose count: many indeed. 多 is right.');

const TWO: Record<string, Step> = {
  ft_intro: { who: 'wukong', next: 'ft_teach1', read: true, apart: true, watch: () => CLOTH, enter: () => { fresh(); crowdIn(); place(1.9, -1.2); q.look = 0; },
    say: V('Mùi trà bay xa, hàng xóm kéo tới. Uống đủ rồi, mà bụng ai cũng réo ùng ục! Hôm nay mình nấu một bữa cho cả làng.', 'The smell of tea has brought the neighbours. There is plenty to drink, but every stomach is growling! Today we cook for the whole village.') },
  ft_teach1: teach({ who: 'tripitaka', next: 'ft_signs', list: [
    { ch: '米', word: '米饭', say: V('Mấy hạt nhỏ quanh một cái cây 木. Viết theo nét mờ xem là hạt gì!', 'Small grains around a plant 木. Write over the faint strokes: what grains are they?'), does: appears('rice') },
    { ch: '面', word: '面包', say: V('Chữ này là bột mì. Bọc lại rồi nướng lên thì thành gì?', 'This one is flour. Wrap it up and bake it: what do you get?'), does: appears('bread') },
    { ch: '条', word: '面条儿', say: V('Vẫn là bột mì, nhưng kéo thành từng sợi dài. Viết chữ “sợi”!', 'Flour again, but pulled into long strips. Write the “strip”!'), does: appears('noodles') },
  ], after: V('米饭 cơm trắng, 面包 bánh mì, 面条儿 mì. Hai thứ sau đều làm từ bột: 面.', '米饭 rice, 面包 bread, 面条儿 noodles. The last two are made of flour: 面.') }),
  ft_signs: impostor({ who: 'sandy', words: ['米饭', '面包', '面条儿'], next: 'ft_teach2', say: V('Sa Tăng dán nhãn lên từng món, mà gió đã tráo một tấm. Tấm nào sai? Đi tới đó!', 'Sandy put a sign on every dish, but the wind swapped one. Which sign is wrong? Walk there!'), after: V('Nhãn đúng hết rồi. Giờ thì nấu!', 'Every sign is right. Time to cook!'), rounds: [
    { said: V('Đúng, đó là mì: 面条儿. Thêm lượt nữa.', 'Yes, those are noodles: 面条儿. Once more.'), stands: [honest('米饭', 'rice', RICE_OK), liar('面包', 'noodles', '面条儿'), honest('面包', 'bread', BREAD_OK)] },
    { said: V('', ''), stands: [honest('面条儿', 'noodles', NOODLE_OK), honest('面包', 'bread', BREAD_OK), liar('面包', 'rice', '米饭')] },
  ] }),
  ft_teach2: teach({ who: 'pigsy', next: 'ft_guess', list: [
    { ch: '饭', word: '饭', say: V('Bên trái là đồ ăn 饣. Viết xong, cả nhà sẽ ngồi vào bàn!', 'Food 饣 is on the left. Write it, and everybody comes to the table!'), does: appears('rice', 'dish') },
    { ch: '饺', word: '饺子', say: V('Lại có 饣. Món này gói hình trăng khuyết!', '饣 once more. This one is folded like a half moon!'), does: appears('dumplings') },
    { ch: '菜', word: '菜', only: [3, 4, 5, 6, 7, 8, 9, 10], say: V('Cỏ 艹 đã có sẵn. Viết bàn tay hái ở dưới!', 'The plants 艹 are there. Write the hand that picks them, below!'), does: appears('dish') },
    { ch: '做', word: '做', only: [0, 1], say: V('Muốn có món ăn thì phải có người 亻. Viết người đó!', 'No dish without a person 亻. Write that person!'), does: () => { clearCloth(); put('pigsy', -.9, -2, { r: .5, mood: 'cheer' }); show('pot', .6, -2); burst(0, 1.5, -2, 28, GOLD); } },
  ], after: V('饭 là cơm, cũng là bữa ăn. 饺子 sủi cảo, 菜 món ăn, rau. 做 là làm.', '饭 is cooked rice, and also a meal. 饺子 dumplings, 菜 a dish or vegetables. 做 is to make.') }),
  ft_guess: guess({ who: 'tripitaka', next: 'ft_cook', after: V('做 làm + 饭 bữa ăn = 做饭: nấu ăn!', '做 to make + 饭 a meal = 做饭: to cook!'), list: [{ word: '做饭', said: V('', ''), say: V('做 là làm, 饭 là bữa ăn. Vậy 做饭 là đang làm gì? Đoán thử, sai cũng không sao!', '做 is to make, 饭 is a meal. So who is doing 做饭? Take a guess, a wrong one costs nothing!'), spots: [
    { put: (x, z) => { put('ma', x - .55, z - .4, { r: .5, mood: 'wave' }); show('pot', x + .5, z); }, button: V('Người bên bếp lửa', 'The one at the fire') },
    { put: (x, z) => put('ba', x, z, { bowl: true, mood: 'cheer' }), button: V('Người đang bưng bát', 'The one with a bowl'), no: V('Bác ấy có làm gì đâu, chỉ chờ ăn thôi! 吃饭 thì đúng hơn.', 'He is not making anything, only eating! That would be 吃饭.') },
    { put: (x, z) => put('ge', x, z, { mood: 'nap' }), button: V('Người đang ngủ', 'The one asleep'), no: V('Khò khò... Trong mơ thì cậu ấy có 做饭 thật.', 'Zzz... He may be 做饭 in his dream.') },
  ] }] }),
  ft_cook: order({ who: 'pigsy', words: ['做', '饺子', '菜', '面条儿'], whole: true, next: 'ft_serve', after: V('Bếp đỏ lửa, món nào cũng nóng hổi. Mời khách!', 'The fire is roaring and every dish is hot. Call the guests!'), rounds: [
    { slots: COOK, want: ['做', '饺子'], line: lineOf('ft_make_dumplings'), does: cook, gag: cookGag('饺子'), say: V('Bát Giới xung phong vào bếp! Bạn bảo gì, hắn làm đúng nấy. Bảo hắn LÀM SỦI CẢO.', 'Pigsy volunteers for the kitchen! He does exactly what you say. Tell him to MAKE DUMPLINGS.'), said: V('Một đĩa sủi cảo bốc khói! Món tiếp theo.', 'A steaming plate of dumplings! Next.') },
    { slots: COOK, want: ['做', '菜'], line: lineOf('ft_make_dish'), does: cook, gag: cookGag('菜'), say: V('Cần chút rau xanh. Bảo hắn NẤU MÓN RAU.', 'We need something green. Tell him to COOK A DISH of vegetables.'), said: V('Xèo xèo! Món cuối cùng.', 'Sizzle! One more.') },
    { slots: COOK, want: ['做', '面条儿'], line: lineOf('ft_make_noodles'), does: cook, gag: cookGag('面条儿'), say: V('Bác lái đò thèm mì. Bảo hắn LÀM MÌ.', 'The ferryman longs for noodles. Tell him to MAKE NOODLES.') },
  ] }),
  ft_serve: serve({ who: 'villager', name: askerName, words: () => ['米饭', '面条儿', '面包', ...spoke === 'order' ? ['饺子'] : []], wishes: () => [wantsRice, wantsNoodles, wantsBread], next: 'ft_ink', enter: () => {}, calm: () => {},
    say: V('Khách nói mình muốn ăn gì. Nghe rồi mang đúng món tới.', 'A guest says what they want to eat. Listen, then bring it.'), after: () => V('Cả làng ngồi ăn, chỉ còn tiếng nhai. Đó là lời khen hay nhất!', 'The whole village is eating, and nobody says a word. There is no higher praise!') }),
  ft_ink: mend({ who: 'tripitaka', words: ['米饭', '饭', '饺子'], next: 'ft_lies', get only() { return gaps({ 饭: [0, 1, 2], 饺: [0, 1, 2] }); },
    holes: [{ hz: '米饭', at: [0, 1], caption: V('cơm trắng', 'cooked rice') }, { hz: '饺子', at: 0, caption: V('sủi cảo', 'dumplings') }],
    say: i => [V('Hơi nước làm nhòe thực đơn! Viết lại “cơm trắng” từ trí nhớ: hạt gạo, rồi bữa ăn.', 'The steam has washed out the menu! Write “cooked rice” from memory: the grains, then the meal.'), V('“Sủi cảo”: chữ đầu có 饣, đồ ăn.', '“Dumplings”: the first character has food 饣 in it.')][i], after: V('Thực đơn rõ ràng trở lại. Mai còn dùng nữa!', 'The menu is clear again. We will need it tomorrow!') }),
  ft_lies: lies({ words: ['菜', '饺子', '面包', '米饭'], next: 'ft_end', say: V('Bát Giới bịt mắt nếm thử rồi đoán món. Nhìn món ăn, nghe hắn nói. Khớp thì tới 对, không khớp thì tới 不对.', 'Pigsy tastes with his eyes shut and names the dish. Look at it, then listen. If it fits, walk to 对. If not, walk to 不对.'), after: V('Hắn đoán sai một nửa, nhưng ăn hết cả bốn.', 'He got half of them wrong, but he finished all four.'), rounds: [
    { line: lineOf('ft_is_dumplings'), honest: false, words: ['饺子'], no: V('Nhìn kỹ nào: cả đĩa toàn rau! Sủi cảo 饺子 thì gói hình trăng khuyết.', 'Look again: it is a plate of greens! 饺子 are folded like half moons.'), scene: () => show('dish', 1, .2) },
    { line: lineOf('ft_is_bread'), honest: true, words: ['面包'], no: V('Lần này hắn đoán trúng: 面包 đúng là bánh mì.', 'This time he is right: 面包 is bread.'), scene: () => show('bread', 1, .2) },
    { line: lineOf('ft_is_dish'), honest: true, words: ['菜'], no: V('Rau xanh cả đĩa: 菜, đúng mà!', 'A plate full of greens: 菜, and he is right!'), scene: () => show('dish', 1, .2) },
    { line: lineOf('ft_is_rice'), honest: false, words: ['米饭'], no: V('Sợi dài thế kia là mì! 米饭 là cơm trắng.', 'Long strips like that are noodles! 米饭 is rice.'), scene: () => show('noodles', 1, .2) },
  ] }),
  ft_end: { who: 'villager', read: true, apart: true, next: 'fm_intro', watch: () => CLOTH, card: () => wonCard(MEAL, g), enter: () => { party({ bowl: true }); seated(); put('ma', -3.6, -2, { r: .5, bowl: true }); put('ba', 3.6, -2, { r: -.5, bowl: true }); tomorrow(...MEAL); sfx.win(); },
    say: V('Một bữa ăn do chính bạn gọi bếp. Nghỉ ở đây là đẹp nhất: mai mấy món này sẽ hỏi lại bạn.', 'A meal you ordered from the kitchen yourself. This is the best place to stop: tomorrow these dishes will ask for you again.') },
};

const THREE: Record<string, Step> = {
  fm_intro: { who: 'wukong', next: 'fm_teach1', read: true, apart: true, watch: () => CLOTH, enter: () => { fresh(); crowdIn(); put('ge', -3.5, -4.6, { r: .3, mood: 'wave' }); put('jie', 3.4, -4.8, { r: -.3, mood: 'wave' }); show('two', 0, -1.9, .8); place(1.9, -1.2); q.look = 0; },
    say: V('Tiếng lành đồn xa: cả làng bên cũng tới! Người thì đông, mà trên bàn còn đúng hai cái sủi cảo. Chia sao cho đủ đây?', 'Word gets around: the next village is here too! So many people, and two dumplings left on the table. How do we share?') },
  fm_teach1: teach({ who: 'sandy', next: 'fm_signs', list: [
    { ch: '多', word: '多', say: V('Hai miếng 夕 chồng lên nhau. Viết xem đĩa bánh biến thành gì!', 'Two pieces 夕, one on the other. Write it and watch the plate!'), does: appears('heap') },
    { ch: '少', word: '少', say: V('小 là nhỏ, thêm một nét gạt đi. Đĩa bánh còn lại bao nhiêu?', '小 is small, and one more stroke sweeps some away. How much is left on the plate?'), does: appears('two') },
  ], after: V('多 là nhiều, 少 là ít. Ghép lại thành 多少: bao nhiêu? Từ này bạn đã hỏi giá ở chợ đêm rồi!', '多 is many, 少 is few. Together, 多少 asks: how many? You used it for prices at the Night Market!') }),
  fm_signs: impostor({ who: 'sandy', words: ['多', '少'], next: 'fm_teach2', say: V('Đĩa nào nhiều, đĩa nào ít? Một tấm biển nói sai. Tìm nó!', 'Which plate has many, which has few? One sign is wrong. Find it!'), after: V('Giờ thì ai cũng thấy: có đĩa thừa, có đĩa thiếu.', 'Now everybody can see it: too much here, too little there.'), rounds: [
    { said: V('Đúng! Cả núi thế kia là 多. Thêm lượt nữa.', 'Right! A hill like that is 多. Once more.'), stands: [honest('多', 'ricehigh', MANY_OK), liar('少', 'heap', '多'), honest('少', 'two', FEW_OK)] },
    { said: V('', ''), stands: [liar('多', 'two', '少'), honest('多', 'heap', MANY_OK), honest('少', 'ricelow', V('Cơm chỉ vừa dính đáy bát: ít thật. 少 đúng rồi.', 'The rice hardly covers the bowl: little indeed. 少 is right.'))] },
  ] }),
  fm_teach2: ((s: Step): Step => ({ ...s, words: [...s.words!, '些'] }))(teach({ who: 'tripitaka', next: 'fm_pot', list: [
    { ch: '点', word: '一点儿', say: V('Bốn chấm nhỏ ở dưới. Một chấm, một tí thôi!', 'Four little dots below. Just a dot, just a bit!'), does: appears('ricelow') },
    { ch: '些', word: '一些', say: V('Ở dưới là 二, hai: hơn một cái rồi. Một ít, một vài.', '二, two, is at the bottom: more than one. Some, a few.'), does: appears('dumplings') },
  ], after: V('一点儿 là một chút. 一些 là một ít, một vài. Trong 吃些饺子, chữ 一 được bỏ đi cho gọn.', '一点儿 is a little. 一些 is some, a few. In 吃些饺子, 一 is dropped to keep it short.') })),
  fm_pot: order({ who: 'pigsy', words: ['多', '少', '做', '吃'], whole: true, next: 'fm_serve', after: V('Nấu thêm một ít, ăn bớt một chút: thế là đủ cho cả hai làng!', 'Cook some more, eat a little less: now there is enough for two villages!'), rounds: [
    { slots: HOW, want: ['多', '做'], line: lineOf('ft_make_more'), does: portion, gag: portionGag, say: V('Thiếu sủi cảo rồi! Bảo Bát Giới LÀM THÊM. Tiếng Trung nói “nhiều” trước, “làm” sau.', 'We are short of dumplings! Tell Pigsy to MAKE MORE. In Chinese, “more” comes first, then “make”.'), said: V('多做一些饺子: làm thêm một ít sủi cảo. Đĩa đầy lại rồi! Nhưng khoan...', '多做一些饺子: make some more dumplings. The plate is full again! But wait...') },
    { slots: HOW, want: ['少', '吃'], line: lineOf('ft_eat_less'), does: portion, gag: portionGag, say: V('Hắn vừa nấu vừa ăn vụng! Bảo hắn ĂN ÍT ĐI.', 'He nibbles while he cooks! Tell him to EAT LESS.') },
  ] }),
  fm_serve: serve({ who: 'villager', name: askerName, words: () => ['一点儿', spoke === 'contrast' ? '些' : '一些'], wishes: () => [wantsLittle, wantsSome], next: 'fm_teach3', enter: () => {}, calm: () => {},
    say: V('Lần này nghe cả BAO NHIÊU nữa. Mang đúng phần tới!', 'This time, listen for HOW MUCH as well. Bring the right share!'), after: () => V('Mỗi người một ít, ai cũng có phần.', 'A little for each, and everybody has a share.') }),
  fm_teach3: teach({ who: 'villager', next: 'fm_all', list: [
    { ch: '坐', word: '坐', say: V('Hai người 人人 trên mặt đất 土. Họ đang làm gì?', 'Two people 人人 on the ground 土. What are they doing?'), does: () => { clearCloth(); put('ma', -1.1, -2, { r: .4, bowl: true }); put('ba', 1.1, -2, { r: -.4, bowl: true }); burst(0, 1.5, -2, 28, GOLD); } },
    { ch: '都', word: '都', only: [8, 9], say: V('Bên phải là 阝, cả một thành phố. Viết nó, và mọi đĩa đều đầy!', 'On the right is 阝, a whole town. Write it, and every plate is full!'), does: appears('dumplings', 'dumplings2', 'dumplings3') },
  ], after: V('坐 là ngồi. 都 là đều, tất cả: không sót cái nào.', '坐 is to sit. 都 is all: not one is left out.') }),
  fm_all: lies({ words: ['都'], next: 'fm_ink', say: V('Bát Giới kiểm bàn ăn. Hắn nói 都 thì TẤT CẢ phải đúng. Khớp thì tới 对, không khớp thì tới 不对.', 'Pigsy checks the tables. When he says 都, it must be true of ALL. If it fits, walk to 对. If not, walk to 不对.'), after: V('Chỉ một đĩa khác thôi là không còn 都 nữa.', 'One plate that differs, and it is no longer 都.'), rounds: ([
    ['ft_all_dumplings', ['dumplings', 'dumplings1', 'dumplings2'], V('Đĩa nào cũng là sủi cảo: 都, hắn nói đúng.', 'Every plate holds dumplings: 都, he is right.')], ['ft_all_rice', ['rice', 'bread', 'rice1'], V('Còn một ổ bánh mì ở giữa kìa! Không phải 都.', 'There is a loaf in the middle! That is not 都.')],
    ['ft_all_noodles', ['noodles', 'noodles1', 'dish'], V('Đĩa cuối là rau! Không phải 都.', 'The last plate is greens! That is not 都.')], ['ft_all_bread', ['bread', 'bread1', 'bread2'], V('Ba ổ bánh mì, không lẫn thứ gì: 都 đúng rồi.', 'Three loaves and nothing else: 都 is right.')],
  ] as [string, Thing[], Both][]).map(([line, ks, text]) => ({ line: lineOf(line), honest: new Set(ks.map(k => k.replace(/\d/, ''))).size === 1, words: ['都'], no: text, scene: () => { put('pigsy', .2, -1.5, { r: 0, mood: 'wave' }); ks.forEach((k, i) => show(k, -1.25 + i * 1.45, .3, .85)); } })) }),
  fm_ink: mend({ who: 'tripitaka', words: ['多', '少', '些', '一些', '坐'], next: 'fm_child', get only() { return gaps({ 多: [3, 4, 5], 些: [6, 7], 坐: [4, 5, 6] }); },
    holes: [{ hz: '多', at: 0, caption: V('nhiều', 'many') }, { hz: '少', at: 0, caption: V('ít', 'few') }, { hz: '一些', at: 1, caption: V('một ít', 'some') }, { hz: '坐', at: 0, caption: V('ngồi', 'to sit') }],
    say: i => [V('Viết biển cho bàn ăn, từ trí nhớ. Đầu tiên là “nhiều”.', 'Write the signs for the table, from memory. First, “many”.'), V('Rồi tới “ít”: nhỏ, thêm một nét gạt đi.', 'Then “few”: small, and one more stroke.'), V('“Một ít”: chữ sau, có 二 ở dưới.', '“Some”: the second character, with 二 at the bottom.'), V('Cuối cùng là “ngồi”: hai người trên mặt đất.', 'And last, “to sit”: two people on the ground.')][i], after: V('Bàn đã bày xong. Chỗ nào cũng có người ngồi...', 'The table is laid. Every place is taken...') }),
  fm_child: { who: 'villager', next: 'fm_seat', read: true, apart: true, watch: () => ({ ...CLOTH, d: 9.6, tall: { y: 1, d: 14 } }), enter: () => { party({ bowl: true }); seated(); put('di', 1.2, .2, { r: -.5, mood: 'sad' }); sfx.tap(); },
    say: V('Khoan. Ngoài rìa tấm khăn có một đứa trẻ. Không ai gọi, không ai biết. Hết chỗ rồi, chỉ còn chiếc ghế ông lão để dành cho BẠN.', 'Wait. There is a child at the edge of the cloth. Nobody called them, nobody knows them. Every place is taken, but for the seat that was kept for YOU.') },
  fm_seat: errands(waitsThere, { who: 'wukong', words: ['请', '坐'], whole: true, next: 'fm_home', after: V('Hôm trước người ta mời bạn. Hôm nay bạn mời người khác.', 'Last time, somebody asked you. Today you asked somebody else.'), rounds: [
    { slots: [['请', '不要'], ['坐', '吃']], want: ['请', '坐'], line: lineOf('ft_sit'), does: invite, gag: inviteGag, say: V('Nhường ghế của bạn nhé? Lần này không ai nói giúp. Hãy MỜI NGỒI, bằng tiếng Trung.', 'Will you give up your seat? Nobody says it for you this time. INVITE THE CHILD TO SIT, in Chinese.') },
  ] }),
  fm_home: tell({ who: 'villager', line: () => 'ft_all_here', next: 'fm_end', watch: { ...CLOTH, d: 9.4, tall: { y: 1, d: 13 } }, enter: () => { everybody({ mood: 'cheer' }); sfx.win(); later(.3, () => burst(0, 2.4, -3, 60, GOLD, 7)); }, text: () => V('Đứa trẻ ngồi xuống, và mọi ngọn đèn cùng sáng. Không còn chiếc ghế nào trống.', 'The child sits down, and every lantern glows. No seat is empty any more.') }),
  fm_end: { who: 'villager', read: true, apart: true, watch: () => ({ ...CLOTH, d: 9.4, tall: { y: 1, d: 13 } }), card: () => wonCard(SHARE, g), next: 'na_intro', enter: () => { everybody({ bowl: true }); tomorrow(...SHARE); },
    say: V('Ông lão hỏi tên đứa trẻ. Nó mở miệng, mà không có chữ nào bay ra. Ai đã ăn mất tên của nó? Nghỉ ở đây là đẹp nhất, mai ta đi tìm.', 'The old villager asks the child’s name. They open their mouth, and no word comes out. Who has eaten their name? This is the best place to stop: tomorrow we look for it.') },
};
onMeadow(TWO, 'ft_intro'); onMeadow(THREE, 'fm_intro');
