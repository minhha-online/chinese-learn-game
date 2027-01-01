// The missing flavour (design/stage-65-plan.md): Stage 65, the twelfth of Land 4 (HSK 4).
// Chapter 65A follows a smell and a taste to the right jar, chapter 65B puts together a recipe that is written as a conversation, and chapter 65C finds the tea and opens the mooncake it is wrapped round.
// A wrong jar or cup makes Pigsy run for water. The parcels change their paper after every answer: only what is said tells them apart.
import { say, sfx } from '../audio';
import { lineOf } from '../content/content';
import { PARTS, wonCard } from '../play/cards';
import { mend } from '../play/mend';
import { order as errands, type Errand } from '../play/order';
import { V, g, to, type Step } from '../play/play';
import { clearCloth, spread, type Guest, type Thing } from '../world/picnic';
import { burst } from '../world/scene';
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
export const TASTE_A = ['味', '味道', '闻', '香', '咸', '酸', '辣'];
export const TASTE_B = ['盐', '油', '苦', '鲜', '葡萄', '酸奶', '果汁'];
export const TASTE_C = ['汽水', '茶叶', '饼干', '零食', '巧克力', '月饼'];

const TEA = V('Bà bán trà', 'The tea seller'), COOK = V('Bác đầu bếp', 'The cook'), BAKER = V('Bác thợ bánh', 'The baker');
/** The light of each chapter: early morning, full day, and the late afternoon. */
const EARLY = .3, NOON = .75, LATE = .2;

/** On the square by the well, at the hour of the chapter. */
const yard = (s: Step, when = EARLY): Step => { const { enter } = s; return at('portrait')(Object.assign(s, { enter: () => { hour(when); enter?.(); } })); };
/** Somebody else than the one who stands there is heard. */
const heard = (who: typeof TEA, s: Step): Step => Object.assign(s, { name: () => who });
type Put = (x: number, z: number, more?: Partial<Guest>) => void;
const tea: Put = (x, z, more = {}) => put('teaseller', x, z, more), cook: Put = (x, z, more = {}) => put('cook', x, z, more), baker: Put = (x, z, more = {}) => put('baker', x, z, more), pig: Put = (x, z, more = {}) => put('pigsy', x, z, more);
/** Shows one thing alone while a character is taught. */
const alone = (what: Thing, size = 1.05) => (): void => { clearCloth(); show(what, 0, -2, size); shine(); };
/** What a chapter's orders do: who asked is glad when it is right, and Pigsy runs for water when it is not. */
const acts = (who: Put, turn: () => number, good: readonly Thing[]) => (right: boolean): void => {
  clearCloth(); if (right) who(-1.6, .3, { r: .4, mood: 'cheer' }); else pig(-1.5, .3, { r: .3, mood: 'angry' });
  show(right ? good[turn()] : 'tfbucket', 1.2, 0, .9); poof(right);
};
/** A jar with a question mark stands among the things to listen for: nobody speaks of it. */
const spare = (i: number): Row[string] => one(i, 'bmspare', 'Cái lọ có dấu hỏi. Không ai nhắc tới nó.', 'A jar with a question mark. Nobody spoke of it.', .9);
const FIND = V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), THIS = V('Hình này', 'This one'), MORE = V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.');

// ---- Chapter 65A: Follow the nose ---------------------------------------------------------------------------------------------------------
const FOUR_A: Row = {
  coffee: one(0, 'tfcoffee', 'Tách cà phê bốc khói, trái tim bay lên: 咖啡闻起来真香.', 'A steaming cup, with hearts above it: 咖啡闻起来真香.', .9),
  good: one(1, 'tfgood', 'Quán có mái hiên, món ăn được ba ngôi sao: 味道很不错.', 'A place with an awning, and three stars for its dish: 味道很不错.', .9),
  smell: one(2, 'tfsmell', 'Một cái mũi ghé sát bông hoa: 你闻一下.', 'A nose close to a flower: 你闻一下.', .9),
  sweet: one(3, 'tfsweet', 'Đường viên rơi vào bát, bên cạnh có kẹo mút: 甜味.', 'Sugar cubes fall into a bowl, next to a lollipop: 甜味.', .9),
};
const LINE_A = {
  sweet: V('这个菜有一点儿甜味: món này có VỊ ngọt.', '这个菜有一点儿甜味: a slightly sweet TASTE.'),
  good: V('这家店的菜味道很不错: HƯƠNG VỊ món ăn rất ngon.', '这家店的菜味道很不错: the FLAVOUR of the food is very good.'),
  smell: V('你闻一下，这朵花真香: NGỬI thử bông hoa.', '你闻一下，这朵花真香: SMELL this flower.'),
  coffee: V('这杯咖啡闻起来真香: cà phê ngửi THƠM thật.', '这杯咖啡闻起来真香: the coffee smells so GOOD.'),
  salty: V('这碗汤做得有点儿咸: canh hơi MẶN.', '这碗汤做得有点儿咸: the soup is a bit SALTY.'),
  sour: V('这个苹果有点儿酸: quả táo hơi CHUA.', '这个苹果有点儿酸: the apple is a bit SOUR.'),
  spicy: V('四川菜有点儿辣，但是很好吃: món Tứ Xuyên hơi CAY.', '四川菜有点儿辣，但是很好吃: Sichuan food is a bit SPICY.'),
};
const CALLS_A: Call[] = [
  { need: 'smell', words: ['闻'], short: 'rv_s65_smell', full: 'rv_s65_smell_not', meant: LINE_A.smell },
  { need: 'sweet', words: ['味'], short: 'rv_s65_sweet', full: 'rv_s65_sweet_not', meant: LINE_A.sweet },
  { need: 'coffee', words: ['香'], short: 'rv_s65_coffee', full: 'rv_s65_coffee_not', meant: LINE_A.coffee },
  { need: 'good', words: ['味道'], short: 'rv_s65_good', full: 'rv_s65_good_not', meant: LINE_A.good },
];
const TONGUE: Row = {
  spicy: one(0, 'tfspicy', 'Chảo ớt đỏ, lửa bốc ngùn ngụt: 辣.', 'A pan of red chillies in flames: 辣.', .9),
  spare: spare(1),
  sour: one(2, 'tfsour', 'Quả táo nhăn mặt giữa mấy lát chanh: 酸.', 'An apple pulls a face next to two lemons: 酸.', .9),
  salty: one(3, 'tfsalty', 'Lọ muối trút cả đống vào bát canh: 咸.', 'A heap of salt lands in the soup: 咸.', .9),
};
const TONGUE_CALLS: Call[] = [
  { need: 'sour', words: ['酸'], short: 'rv_s65_sour', full: 'rv_s65_sour_not', meant: LINE_A.sour },
  { need: 'salty', words: ['咸'], short: 'rv_s65_salty', full: 'rv_s65_salty_not', meant: LINE_A.salty },
  { need: 'spicy', words: ['辣'], short: 'rv_s65_spicy', full: 'rv_s65_spicy_not', meant: LINE_A.spicy },
];

let turnA = 0;
const askA = (): void => { (turnA === 1 ? cook : tea)(-3.6, .2, { r: .4, mood: turnA === 0 ? 'wave' : '' }); show((['tfsmell', 'tfsour', 'tfspicy'] as const)[turnA] ?? 'tfspicy', 3.6, -.3, .7); };
const doA = acts(tea, () => turnA, ['tfsmell', 'tfsour', 'tfspicy']);
const actA = (_: string[], right: boolean): void => { doA(right); if (right) turnA++; };
const ASKS_A: Errand[] = [
  { slots: [['你', '小狗'], ['闻一下', '洗一下'], ['这朵花', '这双鞋']], want: ['你', '闻一下', '这朵花'], about: ['你', '闻', '一下', '花'], line: lineOf('rv_s65_ask_smell'), does: actA,
    say: V('Bà bán trà hỏi mùi trên hóa đơn là mùi gì. Đưa bà bông hoa: BẠN NGỬI THỬ BÔNG HOA NÀY.', 'The tea seller wonders what the receipt smells of. Hold out a flower: SMELL THIS FLOWER.'), said: V('Đúng mùi hoa ấy! Bác đầu bếp chìa ra một quả táo.', 'The very same scent! Now the cook holds out an apple.'),
    gag: got => told(got.join(''), `${{ 你: 'Bạn', 小狗: 'Con chó nhỏ' }[got[0]]} ${{ 闻一下: 'ngửi thử', 洗一下: 'giặt thử' }[got[1]]} ${{ 这朵花: 'bông hoa này', 这双鞋: 'đôi giày này' }[got[2]]}.`, `${{ 你: 'You', 小狗: 'Puppy' }[got[0]]}, ${{ 闻一下: 'smell', 洗一下: 'wash' }[got[1]]} ${{ 这朵花: 'this flower', 这双鞋: 'these shoes' }[got[2]]}.`, [
      V('Con chó hít một hơi, hắt xì bay cả hóa đơn. BẠN là 你.', 'The puppy sniffs, sneezes, and the receipt flies off. YOU is 你.'), V('Bông hoa ướt sũng, cánh rụng sạch. NGỬI là 闻.', 'It comes out of the soap with nothing left on it. To SMELL is 闻.'), V('Cả chợ bịt mũi chạy. BÔNG HOA là 花.', 'The whole market runs, holding its nose. A FLOWER is 花.')], got, ['你', '闻一下', '这朵花']) },
  { slots: [['这个苹果', '这个手机'], ['有点儿', '一点儿也不'], ['酸', '冷']], want: ['这个苹果', '有点儿', '酸'], about: ['这个', '苹果', '有点儿', '酸'], line: lineOf('rv_s65_ask_sour'), does: actA,
    say: V('Bác đầu bếp cắn một miếng, nhăn cả mặt. Nói: QUẢ TÁO NÀY HƠI CHUA.', 'The cook takes a bite and pulls a face. Say: THIS APPLE IS A BIT SOUR.'), said: V('Đúng thế, chua! Bà bán trà thử sang chảo đỏ.', 'Sour it is! The tea seller tries the red pan.'),
    gag: got => told(got.join(''), `${{ 这个苹果: 'Quả táo này', 这个手机: 'Cái điện thoại này' }[got[0]]} ${{ 有点儿: 'hơi', 一点儿也不: 'không hề' }[got[1]]} ${{ 酸: 'chua', 冷: 'lạnh' }[got[2]]}.`, `${{ 这个苹果: 'This apple', 这个手机: 'This phone' }[got[0]]} ${{ 有点儿: 'is a bit', 一点儿也不: 'is not at all' }[got[1]]} ${{ 酸: 'sour', 冷: 'cold' }[got[2]]}.`, [
      V('Bát Giới liếm màn hình, gọi nhầm cho Ngọc Hoàng. QUẢ TÁO là 苹果.', 'Pigsy licks the screen and rings the Jade Emperor. An APPLE is 苹果.'), V('Bác vẫn đang nhăn mặt nhìn bạn. HƠI là 有点儿.', 'The cook looks at you, his face still in knots. A BIT is 有点儿.'), V('Quả táo run lập cập, xin một chiếc khăn len. CHUA là 酸.', 'The apple shivers and asks for a scarf. SOUR is 酸.')], got, ['这个苹果', '有点儿', '酸']) },
  { slots: [['这个菜', '这条路'], ['很辣', '很长'], ['但是很好吃', '但是会飞']], want: ['这个菜', '很辣', '但是很好吃'], about: ['这个', '菜', '很', '辣', '但是', '好吃'], line: lineOf('rv_s65_ask_spicy'), does: actA,
    say: V('Bà chảy nước mắt mà vẫn gắp tiếp. Nói: MÓN NÀY RẤT CAY, NHƯNG RẤT NGON.', 'Tears run down her face, and still she eats. Say: THIS DISH IS VERY SPICY, BUT VERY TASTY.'),
    gag: got => told(got.join(''), `${{ 这个菜: 'Món này', 这条路: 'Con đường này' }[got[0]]} ${{ 很辣: 'rất cay', 很长: 'rất dài' }[got[1]]}, ${{ 但是很好吃: 'nhưng rất ngon', 但是会飞: 'nhưng biết bay' }[got[2]]}.`, `${{ 这个菜: 'This dish', 这条路: 'This road' }[got[0]]} is very ${{ 很辣: 'spicy', 很长: 'long' }[got[1]]}, but ${{ 但是很好吃: 'very tasty', 但是会飞: 'it can fly' }[got[2]]}.`, [
      V('Bát Giới cúi xuống gặm mặt đường. MÓN ĂN là 菜.', 'Pigsy bends down to chew the road. A DISH is 菜.'), V('Sợi mì kéo mãi tới tận bến xe. CAY là 辣.', 'It is pulled out all the way to the station. SPICY is 辣.'), V('Cái chảo vỗ cánh, bay qua mái nhà. NGON là 好吃.', 'The pan flaps its handles and sails over the roof. TASTY is 好吃.')], got, ['这个菜', '很辣', '但是很好吃']) },
];

type Jar = 'flhot' | 'nosalt' | 'flsour' | 'flsalt';
const JARS: Spot<Jar>[] = [
  { k: 'flhot', x: -4.2, open: 'tfqflhot', full: 'tflflhot', is: V('Lọ này: THƠM và CAY.', 'This jar: FRAGRANT and SPICY.') },
  { k: 'nosalt', x: -1.4, open: 'tfqnosalt', full: 'tflnosalt', is: V('Lọ này: KHÔNG thơm, và MẶN.', 'This jar: NOT fragrant, and SALTY.') },
  { k: 'flsour', x: 1.4, open: 'tfqflsour', full: 'tflflsour', is: V('Lọ này: THƠM và CHUA.', 'This jar: FRAGRANT and SOUR.') },
  { k: 'flsalt', x: 4.2, open: 'tfqflsalt', full: 'tflflsalt', is: V('Lọ này: THƠM và MẶN.', 'This jar: FRAGRANT and SALTY.') },
];
const TASTED: Told<Jar>[] = [
  { need: 'flsour', key: 'rv_s65_to_flsour', words: ['闻', '香', '味道', '酸'], meant: V('闻起来很香，味道很酸: ngửi THƠM, vị CHUA.', '闻起来很香，味道很酸: smells GOOD, tastes SOUR.'), said: V('Nhãn “chua” về đúng lọ! Người nếm thứ hai.', 'The sour label is home! The second taster.') },
  { need: 'nosalt', key: 'rv_s65_to_nosalt', words: ['闻', '香', '味道', '咸'], meant: V('闻起来不香，味道很咸: KHÔNG thơm, vị MẶN.', '闻起来不香，味道很咸: does NOT smell good, tastes SALTY.'), said: V('Đúng: không thơm mà mặn! Còn hai lọ.', 'Right: no scent, and salty! Two jars left.') },
  { need: 'flhot', key: 'rv_s65_to_flhot', words: ['闻', '香', '味道', '辣'], meant: V('闻起来很香，味道有点儿辣: ngửi THƠM, vị hơi CAY.', '闻起来很香，味道有点儿辣: smells GOOD, tastes a bit SPICY.'), said: V('Người nếm phẩy tay quạt lưỡi. Lọ cuối!', 'The taster fans her tongue. The last jar!') },
  { need: 'flsalt', key: 'rv_s65_to_flsalt', words: ['闻', '香', '味道', '咸'], meant: V('闻起来很香，味道很咸: ngửi THƠM, vị MẶN.', '闻起来很香，味道很咸: smells GOOD, tastes SALTY.'), said: V('', '') },
];

const ONE: Record<string, Step> = {
  rv_s65a_intro: yard(halves(tell({
    who: 'villager', name: () => TEA, line: () => 'rv_s65_fragrant', next: 'rv_s65a_teach1', watch: ROOM,
    enter: () => { fresh(); show('tfstall', -2.8, -4.2, .95); tea(-.3, -2.6, { r: .2, mood: 'wave' }); cook(1.7, -2.5, { r: -.4 }); show('bmplate', 4.4, -4.4, .6); place(4.9, .7); },
    text: () => V('“闻起来很香。” Bà bán trà ngửi tờ hóa đơn. Hương vị này mất khỏi quán từ mùa xuân năm ngoái, sao giấy còn thơm?', '“闻起来很香。” The tea seller sniffs the receipt. This flavour left the stall last spring. So why does the paper still smell of it?'),
  }))),
  rv_s65a_teach1: yard(teach({
    who: 'sandy', next: 'rv_s65a_signs',
    list: [
      { ch: '味', word: '味', only: PARTS.味, say: V('口 miệng ở bên trái. Viết 未: 味, VỊ. 甜味 là vị ngọt!', '口, a mouth, is on the left. Write 未: 味, a TASTE. 甜味 is a sweet taste!'), does: alone('tfsweet') },
      { ch: '道', word: '味道', only: PARTS.道, say: V('辶 bước đi đã có. Viết 首: 道, con đường. 味 + 道: HƯƠNG VỊ!', '辶, walking, is there. Write 首: 道, a way. 味 + 道: the FLAVOUR of food!'), does: alone('tfgood') },
      { ch: '闻', word: '闻', only: PARTS.闻, say: V('门 cánh cửa ở ngoài. Viết 耳 tai vào trong: 闻, NGỬI!', '门, a door, is outside. Write 耳, an ear, inside it: 闻, to SMELL!'), does: alone('tfsmell') },
      { ch: '香', word: '香', only: PARTS.香, say: V('禾 cây lúa ở trên. Viết 日 mặt trời ở dưới: 香, THƠM!', '禾, grain, is on top. Write 日, the sun, below: 香, FRAGRANT!'), does: alone('tfcoffee') },
    ],
    after: V('Mũi thì 闻, thấy 香. Lưỡi thì nếm ra 味道!', 'The nose does the 闻 and finds it 香. The tongue finds the 味道!'),
  })),
  rv_s65a_signs: yard(impostor({
    who: 'sandy', words: ['味', '味道', '闻', '香', '结账', '垃圾', '刀'], next: 'rv_s65a_hear1',
    say: V('Bát Giới hắt hơi, biển trên kệ trà bay lung tung. Tấm nào sai chỗ?', 'Pigsy sneezes, and the signs on the tea shelf fly about. Which one is wrong?'),
    after: V('Biển đứng yên rồi. Giờ nghe khách nói về mùi vị!', 'The signs are straight. Now hear what the guests say about it!'),
    rounds: [
      { said: V('Đúng! Mũi ghé vào hoa là 闻. Thêm lượt nữa.', 'Right! A nose at a flower: 闻. Once more.'), stands: [
        { hz: '甜味', under: thing('tfsweet', .9), no: V('Đường viên và kẹo: 甜味 đúng rồi.', 'Sugar and sweets: 甜味 is right.'), words: ['味'] },
        { hz: '刀', under: thing('tfsmell', .9), lies: true, truth: '闻', words: ['刀', '闻'] },
        { hz: '真香', under: thing('tfcoffee', .9), no: V('Khói cà phê thơm phức: 真香 đúng rồi.', 'Lovely steam from the cup: 真香 is right.'), words: ['香'] },
      ] },
      { said: V('Đúng! Ba ngôi sao cho món ăn: 味道. Lượt cuối.', 'Right! Three stars for the dish: 味道. Last one.'), stands: [
        { hz: '结账', under: thing('tfgood', .9), lies: true, truth: '味道', words: ['结账', '味道'] },
        { hz: '闻', under: thing('tfsmell', .9), no: V('Cái mũi và bông hoa: 闻 đúng rồi.', 'A nose and a flower: 闻 is right.'), words: ['闻'] },
        { hz: '甜味', under: thing('tfsweet', .9), no: V('Bát đầy đường: 甜味 đúng rồi.', 'A bowl of sugar: 甜味 is right.'), words: ['味'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '闻', under: thing('tfsmell', .9), no: V('Đang ngửi hoa: 闻 đúng rồi.', 'Smelling a flower: 闻 is right.'), words: ['闻'] },
        { hz: '味道', under: thing('tfgood', .9), no: V('Món ăn ba sao: 味道 đúng rồi.', 'A dish with three stars: 味道 is right.'), words: ['味道'] },
        { hz: '垃圾', under: thing('tfcoffee', .9), lies: true, truth: '香', words: ['垃圾', '香'] },
      ] },
    ],
  })),
  rv_s65a_hear1: yard(heard(TEA, hearFour({
    row: FOUR_A, calls: CALLS_A, next: 'rv_s65a_ink1', name: () => TEA, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Bà bán trà nhắc lại lời khách. Nghe rồi tới đúng hình!', 'The tea seller repeats what the guests said. Listen, and go to the right picture!'),
    after: V('Bạn nghe mà như ngửi thấy luôn!', 'You can almost smell it by ear!'),
  }))),
  rv_s65a_ink1: yard(mend({
    who: 'tripitaka', words: ['味', '味道', '闻', '香'], trace: true, hide: true, next: 'rv_s65a_teach2',
    get only() { return { 味: PARTS.味, 道: PARTS.道, 闻: PARTS.闻, 香: PARTS.香 }; },
    holes: [
      { hz: '甜味', at: 1, caption: V('vị ngọt', 'a sweet taste'), line: '味' },
      { hz: '味道', at: 1, caption: V('hương vị', 'flavour'), line: '味道' },
      { hz: '闻一下', at: 0, caption: V('ngửi thử', 'have a smell'), line: '闻' },
      { hz: '真香', at: 1, caption: V('thơm thật', 'so fragrant'), line: '香' },
    ],
    say: i => [V('Nước trà đổ lên nhãn! “VỊ ngọt”: chữ cuối, 味.', 'Tea has spilled on the labels! “A sweet TASTE”: the last character, 味.'), V('“HƯƠNG VỊ”: chữ cuối, 道.', '“FLAVOUR”: the last character, 道.'), V('“NGỬI thử”: chữ đầu, 闻.', '“Have a SMELL”: the first character, 闻.'), V('“THƠM thật”: chữ cuối, 香.', '“So FRAGRANT”: the last character, 香.')][i],
    after: V('Nhãn khô rồi. Mũi xong việc, tới lượt cái lưỡi!', 'The labels are dry. The nose has done its part, and now the tongue!'),
  })),
  rv_s65a_teach2: yard(teach({
    who: 'tripitaka', next: 'rv_s65a_read',
    list: [
      { ch: '咸', word: '咸', only: PARTS.咸, say: V('Khung ngoài đã có. Viết 口 cái miệng vào trong: 咸, MẶN!', 'The frame is there. Write 口, a mouth, inside: 咸, SALTY!'), does: alone('tfsalty') },
      { ch: '酸', word: '酸', only: PARTS.酸, say: V('酉 hũ lên men ở bên trái. Viết phần bên phải: 酸, CHUA!', '酉, a jar of ferment, is on the left. Write the right side: 酸, SOUR!'), does: alone('tfsour') },
      { ch: '辣', word: '辣', only: PARTS.辣, say: V('辛 cay nồng ở bên trái. Viết 束: 辣, CAY!', '辛, pungent, is on the left. Write 束: 辣, SPICY!'), does: alone('tfspicy') },
    ],
    after: V('咸 thì khát, 酸 thì nhăn mặt, 辣 thì chạy đi tìm nước!', '咸 makes you thirsty, 酸 makes you pull a face, and 辣 makes you run for water!'),
  })),
  rv_s65a_read: yard(readTo({
    who: 'sandy', name: V('Phiếu của người nếm', 'The tasters’ slips'), label: V('Đọc rồi tới đúng hình', 'Read and go there'), button: V('Đặt ở đây', 'Put it here'), words: ['咸', '酸', '辣'], row: TONGUE, next: 'rv_s65a_hear2',
    say: V('Ba người nếm để lại ba tờ phiếu. Đọc từng tờ: nó nói về hình nào?', 'Three tasters left three slips. Read each one: which picture is it about?'),
    after: V('Phiếu nào về món nấy!', 'Every slip has its dish!'),
    notices: [
      { line: 'rv_s65_spicy', words: ['辣'], need: 'spicy', meant: LINE_A.spicy, said: V('Đúng: chảo ớt đỏ rực! Tờ tiếp theo.', 'Right: the pan of red chillies! Next slip.') },
      { line: 'rv_s65_salty', words: ['咸'], need: 'salty', meant: LINE_A.salty, said: V('Đúng: bát canh đầy muối! Còn một tờ.', 'Right: the soup full of salt! One left.') },
      { line: 'rv_s65_sour', words: ['酸'], need: 'sour', meant: LINE_A.sour, said: V('', '') },
    ],
  })),
  rv_s65a_hear2: yard(heard(COOK, hearFour({
    row: TONGUE, calls: TONGUE_CALLS, next: 'rv_s65a_say', name: () => COOK, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Bác đầu bếp nếm thử từng món. Nghe rồi tới đúng hình!', 'The cook tries every dish. Listen, and go to the right picture!'),
    after: V('Nghe là biết vị ngay!', 'One word, and you know the taste!'),
  }))),
  rv_s65a_say: yard(counted(() => { turnA = 0; }, errands(beside(askA), {
    who: 'wukong', words: ['你', '闻', '一下', '花', '这个', '苹果', '有点儿', '酸', '菜', '很', '辣', '但是', '好吃'], whole: true, next: 'rv_s65a_ink2',
    after: V('Bà bán trà đưa bạn cây bút: viết nhãn mới cho mấy cái lọ!', 'The tea seller hands you a pen: write new labels for her jars!'), rounds: ASKS_A,
  }))),
  rv_s65a_ink2: yard(mend({
    who: 'tripitaka', words: ['咸', '酸', '辣', '味道'], hide: true, next: 'rv_s65a_jars',
    get only() { return { 咸: PARTS.咸, 酸: PARTS.酸, 辣: PARTS.辣, 味: PARTS.味 }; },
    holes: [
      { hz: '很咸', at: 1, caption: V('rất mặn', 'very salty'), line: '咸' },
      { hz: '很酸', at: 1, caption: V('rất chua', 'very sour'), line: '酸' },
      { hz: '很辣', at: 1, caption: V('rất cay', 'very spicy'), line: '辣' },
      { hz: '味道', at: 0, caption: V('hương vị', 'flavour'), line: '味道' },
    ],
    say: i => [V('Viết nhãn từ trí nhớ! “Rất MẶN”: chữ cuối, 咸.', 'Write the labels from memory! “Very SALTY”: the last character, 咸.'), V('“Rất CHUA”: chữ cuối, 酸.', '“Very SOUR”: the last character, 酸.'), V('“Rất CAY”: chữ cuối, 辣.', '“Very SPICY”: the last character, 辣.'), V('“HƯƠNG VỊ”: chữ đầu, 味.', '“FLAVOUR”: the first character, 味.')][i],
    after: V('Nhãn xong. Giờ nghe người nếm và tìm đúng lọ!', 'The labels are done. Now listen to the tasters and find each jar!'),
  })),
  rv_s65a_jars: yard(heard(TEA, filling(JARS, TASTED, {
    label: V('Nghe rồi chọn đúng lọ', 'Listen and choose the jar'), words: ['闻', '香', '味道', '酸', '咸', '辣'], next: 'rv_s65a_pig', button: V('Lọ này', 'This jar'), slip: 'tfbucket',
    say: V('Bốn lọ, bốn người nếm. Nghe cả hai điều: MÙI thế nào, và VỊ ra sao!', 'Four jars, four tasters. Listen for two things: how it SMELLS, and how it TASTES!'),
    oops: V('Bát Giới nếm nhầm, cắm cả mõm vào xô nước! Nghe lại nhé.', 'Pigsy tastes the wrong one, and his snout goes into the water bucket! Listen again.'),
    after: V('Bốn lọ đúng nhãn. Còn một chỗ trống trên kệ: lọ trà đã mất!', 'All four jars are labelled. One place on the shelf is empty: the tea that is gone!'),
  }))),
  rv_s65a_pig: yard(readable(lies({
    words: ['香', '咸', '酸', '味'], next: 'rv_s65a_end',
    say: V('Lượt hai: Bát Giới làm người nếm. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: Pigsy is the taster now. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới nếm mỗi lọ ba lần, “cho chắc”.', 'Pigsy tastes every jar three times, “to be sure”.'),
    rounds: [
      { line: lineOf('rv_s65_coffee'), honest: true, words: ['香'], no: V('Tách cà phê bốc khói thơm: 真香 nói đúng!', 'A lovely steaming cup: 真香 is true!'), scene: () => show('tfcoffee', 1.4, .1, .95) },
      { line: lineOf('rv_s65_salty'), honest: false, words: ['咸'], no: V('Đây là chảo ớt, 辣 chứ không phải bát canh 咸!', 'That is a pan of chillies: 辣, and no salty soup!'), scene: () => show('tfspicy', 1.4, .1, .95) },
      { line: lineOf('rv_s65_sour'), honest: true, words: ['酸'], no: V('Quả táo nhăn mặt: 有点儿酸 nói đúng!', 'The apple pulls a face: 有点儿酸 is true!'), scene: () => show('tfsour', 1.4, .1, .95) },
      { line: lineOf('rv_s65_sweet'), honest: false, words: ['味'], no: V('Cả đống muối thế kia, làm gì có 甜味!', 'With that heap of salt there is no 甜味 at all!'), scene: () => show('tfsalty', 1.4, .1, .95) },
    ],
  }))),
  rv_s65a_end: yard({
    who: 'wukong', read: true, apart: true, next: 'rv_s65b_intro', watch: () => ROOM, card: () => wonCard(TASTE_A, g),
    enter: () => { show('tfstall', -2.8, -4, .95); tea(-.2, -2.7, { r: .2, mood: 'cheer' }); cook(1.7, -2.6, { r: -.2, mood: 'cheer' }); place(4.9, .6); tomorrow(...TASTE_A); sfx.win(); },
    say: V('Sổ nếm đã đầy! Có người từng nướng bánh với loại trà bị mất. Nghỉ ở đây hay đi tiếp?', 'The tasting notes are full! Somebody once baked with the tea that is gone. Rest here, or go on?'),
  }),
};

// ---- Chapter 65B: A tray of opposites -----------------------------------------------------------------------------------------------------
const FOUR_B: Row = {
  fresh: one(0, 'tffresh', 'Con cá vừa nhảy lên lúc mặt trời mọc: 早晨买的鱼，非常鲜.', 'A fish leaps at sunrise: 早晨买的鱼，非常鲜.', .9),
  salt: one(1, 'tfsalt', 'Lọ có lỗ nhỏ, đống hạt trắng: 盐.', 'A shaker with little holes and a white heap: 盐.', .9),
  bitter: one(2, 'tfbitter', 'Tách cà phê đen, mặt nhăn lè lưỡi, đang xin đường: 苦.', 'Black coffee, and a face that begs for sugar: 苦.', .9),
  oil: one(3, 'tfoil', 'Chai vàng óng nhỏ giọt xuống chảo: 油.', 'A golden bottle drips into the pan: 油.', .9),
};
const LINE_B = {
  salt: V('这道菜有点儿淡，再放一点儿盐吧: thêm MUỐI.', '这道菜有点儿淡，再放一点儿盐吧: add a little SALT.'),
  oil: V('做这道菜的时候不要放太多油: đừng nhiều DẦU quá.', '做这道菜的时候不要放太多油: not too much OIL.'),
  bitter: V('这杯咖啡太苦了，加点儿糖吧: cà phê ĐẮNG quá.', '这杯咖啡太苦了，加点儿糖吧: the coffee is too BITTER.'),
  fresh: V('早晨买的鱼非常鲜: cá rất TƯƠI.', '早晨买的鱼非常鲜: the fish is very FRESH.'),
  grape: V('这些葡萄非常甜: NHO rất ngọt.', '这些葡萄非常甜: the GRAPES are very sweet.'),
  yogurt: V('我每天早上都会喝一杯酸奶: mỗi sáng một cốc SỮA CHUA.', '我每天早上都会喝一杯酸奶: a cup of YOGURT every morning.'),
  juice: V('我更喜欢喝新鲜的果汁: thích NƯỚC ÉP tươi hơn.', '我更喜欢喝新鲜的果汁: I prefer fresh JUICE.'),
};
const CALLS_B: Call[] = [
  { need: 'bitter', words: ['苦'], short: 'rv_s65_bitter', full: 'rv_s65_bitter_not', meant: LINE_B.bitter },
  { need: 'oil', words: ['油'], short: 'rv_s65_oil', full: 'rv_s65_oil_not', meant: LINE_B.oil },
  { need: 'fresh', words: ['鲜'], short: 'rv_s65_fresh', full: 'rv_s65_fresh_not', meant: LINE_B.fresh },
  { need: 'salt', words: ['盐'], short: 'rv_s65_salt', full: 'rv_s65_salt_not', meant: LINE_B.salt },
];
const COLD: Row = {
  juice: one(0, 'tfjuice', 'Ly nước cam, ống hút, nửa quả cam: 果汁.', 'A glass of orange, a straw and half the fruit: 果汁.', .9),
  yogurt: one(1, 'tfyogurt', 'Cốc trắng, kem xoáy và cái thìa: 酸奶.', 'A white pot with a creamy swirl and a spoon: 酸奶.', .9),
  grape: one(2, 'tfgrape', 'Chùm quả tím có lá xanh: 葡萄.', 'A purple bunch with green leaves: 葡萄.', .9),
  spare: spare(3),
};
const COLD_CALLS: Call[] = [
  { need: 'grape', words: ['葡萄'], short: 'rv_s65_grape', full: 'rv_s65_grape_not', meant: LINE_B.grape },
  { need: 'juice', words: ['果汁'], short: 'rv_s65_juice', full: 'rv_s65_juice_not', meant: LINE_B.juice },
  { need: 'yogurt', words: ['酸奶'], short: 'rv_s65_yogurt', full: 'rv_s65_yogurt_not', meant: LINE_B.yogurt },
];

let turnB = 0;
const askB = (): void => { (turnB === 1 ? cook : baker)(-3.6, .2, { r: .4, mood: turnB === 0 ? 'wave' : '' }); show((['tfsalt', 'tfbitter', 'tfjuice'] as const)[turnB] ?? 'tfjuice', 3.6, -.3, .7); };
const doB = acts(baker, () => turnB, ['tfsalt', 'tfbitter', 'tfjuice']);
const actB = (_: string[], right: boolean): void => { doB(right); if (right) turnB++; };
const ASKS_B: Errand[] = [
  { slots: [['请再放', '请别放'], ['一点儿', '一百斤'], ['盐', '书']], want: ['请再放', '一点儿', '盐'], about: ['请', '再', '放', '一点儿', '盐'], line: lineOf('rv_s65_ask_salt'), does: actB,
    say: V('Bác thợ bánh nếm bột: nhạt quá! Nói: HÃY CHO THÊM MỘT CHÚT MUỐI.', 'The baker tries the dough: it tastes of nothing! Say: PLEASE ADD A LITTLE MORE SALT.'), said: V('Bột vừa miệng rồi. Bác đầu bếp nhấp một ngụm cà phê.', 'Now the dough is right. The cook takes a sip of coffee.'),
    gag: got => told(got.join(''), `${{ 请再放: 'Hãy cho thêm', 请别放: 'Xin đừng cho' }[got[0]]} ${{ 一点儿: 'một chút', 一百斤: 'năm mươi cân' }[got[1]]} ${{ 盐: 'muối', 书: 'sách' }[got[2]]}.`, `${{ 请再放: 'Please add', 请别放: 'Please don’t add' }[got[0]]} ${{ 一点儿: 'a little', 一百斤: 'fifty kilos of' }[got[1]]} ${{ 盐: 'salt', 书: 'book' }[got[2]]}.`, [
      V('Bột vẫn nhạt như giấy. CHO THÊM là 再放.', 'The dough still tastes of paper. To ADD MORE is 再放.'), V('Cả cái bàn sập xuống. MỘT CHÚT là 一点儿.', 'The table breaks in two. A LITTLE is 一点儿.'), V('Bánh nướng xong đầy chữ, nhai mãi không hết trang. MUỐI là 盐.', 'The cake comes out full of pages, and takes a week to chew. SALT is 盐.')], got, ['请再放', '一点儿', '盐']) },
  { slots: [['这杯咖啡', '这双鞋'], ['太苦了', '太高兴了'], ['加点儿糖吧', '加点儿油吧']], want: ['这杯咖啡', '太苦了', '加点儿糖吧'], about: ['这', '咖啡', '太', '苦', '加', '糖'], line: lineOf('rv_s65_ask_bitter'), does: actB,
    say: V('Mặt bác đầu bếp nhăn như quả táo khô. Nói: CÀ PHÊ NÀY ĐẮNG QUÁ, THÊM CHÚT ĐƯỜNG ĐI.', 'The cook’s face looks like a dried apple. Say: THIS COFFEE IS TOO BITTER, ADD SOME SUGAR.'), said: V('Ba viên đường rơi tõm. Bác thợ bánh cũng khát!', 'Three lumps go in. Now the baker is thirsty too!'),
    gag: got => told(got.join(''), `${{ 这杯咖啡: 'Cốc cà phê này', 这双鞋: 'Đôi giày này' }[got[0]]} ${{ 太苦了: 'đắng quá', 太高兴了: 'vui quá' }[got[1]]}, ${{ 加点儿糖吧: 'thêm chút đường đi', 加点儿油吧: 'thêm chút dầu đi' }[got[2]]}.`, `${{ 这杯咖啡: 'This coffee is', 这双鞋: 'These shoes are' }[got[0]]} too ${{ 太苦了: 'bitter', 太高兴了: 'happy' }[got[1]]}, add some ${{ 加点儿糖吧: 'sugar', 加点儿油吧: 'oil' }[got[2]]}.`, [
      V('Bát Giới cởi giày ra nếm. CÀ PHÊ là 咖啡.', 'Pigsy takes off his shoes and has a taste. COFFEE is 咖啡.'), V('Nó cười sặc, bắn tung tóe khắp quầy. ĐẮNG là 苦.', 'It laughs so hard that it spills over the counter. BITTER is 苦.'), V('Bác uống một ngụm, trơn tuột khỏi ghế. ĐƯỜNG là 糖.', 'One sip, and the cook slides off his chair. SUGAR is 糖.')], got, ['这杯咖啡', '太苦了', '加点儿糖吧']) },
  { slots: [['我想喝', '我想穿'], ['新鲜的', '去年的'], ['果汁', '衣服']], want: ['我想喝', '新鲜的', '果汁'], about: ['我', '想', '喝', '新鲜', '的', '果汁'], line: lineOf('rv_s65_ask_juice'), does: actB,
    say: V('Bác thợ bánh hỏi bạn uống gì. Đáp: TÔI MUỐN UỐNG NƯỚC ÉP TƯƠI.', 'The baker asks what you will drink. Say: I WOULD LIKE SOME FRESH JUICE.'),
    gag: got => told(got.join(''), `${{ 我想喝: 'Tôi muốn uống', 我想穿: 'Tôi muốn mặc' }[got[0]]} ${{ 果汁: 'nước ép', 衣服: 'quần áo' }[got[2]]} ${{ 新鲜的: 'tươi', 去年的: 'năm ngoái' }[got[1]]}.`, `I want to ${{ 我想喝: 'drink', 我想穿: 'wear' }[got[0]]} ${{ 新鲜的: 'fresh', 去年的: 'last year’s' }[got[1]]} ${{ 果汁: 'juice', 衣服: 'clothes' }[got[2]]}.`, [
      V('Ong bay theo bạn suốt cả buổi. UỐNG là 喝.', 'Bees follow you about all day. To DRINK is 喝.'), V('Nút chai bật ra, cả chợ bịt mũi. TƯƠI là 新鲜.', 'The cork pops, and the whole market holds its nose. FRESH is 新鲜.'), V('Một chiếc tất nổi lên trong ly. NƯỚC ÉP là 果汁.', 'A sock floats up in the glass. JUICE is 果汁.')], got, ['我想喝', '新鲜的', '果汁']) },
];
/** The recipe is a conversation: the baker, the cook, and Pigsy, who was not asked. */
const RECIPE: Scene[] = [
  { strip: 'tfsalt', start: '不够咸，再放一点儿□。', want: '盐', signs: ['葡萄', '盐', '酸奶'], line: 'rv_s65_mix_salt', words: ['盐'], about: V('Bác thợ bánh nếm bột: chưa đủ MẶN. Thêm gì đây?', 'The baker tries the dough: not SALTY enough. What goes in?'), said: V('Đúng: MUỐI! Dòng thứ hai: bác đầu bếp đáp lời.', 'Right: SALT! Line two: the cook answers.'),
    oops: { 葡萄: ['tfgrape', V('葡萄 là nho. Càng thêm thì bánh càng ngọt!', '葡萄 are grapes. The more you add, the sweeter it gets!')], 酸奶: ['tfyogurt', V('酸奶 là sữa chua. Bột chua lè, mà vẫn chưa mặn!', '酸奶 is yogurt. Now it is sour, and still not salty!')] } },
  { strip: 'tfoil', start: '然后在碗里放一点儿□。', want: '油', signs: ['油', '果汁', '盐'], line: 'rv_s65_mix_oil', words: ['油'], about: V('Chai vàng óng đang nhỏ giọt. Cho gì vào bát?', 'A golden bottle drips. What goes into the bowl?'), said: V('Đúng: DẦU! Dòng thứ ba: nồi trà bốc khói đen.', 'Right: OIL! Line three: the tea is as black as ink.'),
    oops: { 果汁: ['tfjuice', V('果汁 là nước ép. Bột loãng thành chè mất rồi!', '果汁 is juice. The dough has turned into soup!')], 盐: ['tfsalt', V('盐 là muối, dòng trên cho rồi. Cho nữa là Bát Giới nhảy xuống giếng!', '盐 is salt, and that went in already. Any more, and Pigsy jumps into the well!')] } },
  { strip: 'tfbitter', start: '茶太□了，加点儿糖吧。', want: '苦', signs: ['香', '鲜', '苦'], line: 'rv_s65_mix_bitter', words: ['苦'], about: V('Mặt nhăn, lưỡi lè, xin thêm đường. Trà bị sao?', 'A screwed-up face begs for sugar. What is wrong with the tea?'), said: V('Đúng: ĐẮNG! Dòng cuối: Bát Giới chen ngang.', 'Right: BITTER! The last line: Pigsy butts in.'),
    oops: { 香: ['tfcoffee', V('香 là thơm. Thơm thì ai lại nhăn mặt!', '香 is fragrant. Who pulls a face at that?')], 鲜: ['tffresh', V('鲜 là tươi. Tươi thì đâu cần thêm đường!', '鲜 is fresh. Fresh tea needs no sugar!')] } },
  { strip: 'tffresh', start: '我早上买的鱼非常□！', want: '鲜', signs: ['苦', '鲜', '油'], line: 'rv_s65_mix_fresh', words: ['鲜'], about: V('Bát Giới đòi cho cá vào bánh! Cá vừa mua lúc rạng đông thì sao?', 'Pigsy wants fish in the cake! What is a fish bought at dawn like?'), said: V('', ''),
    oops: { 苦: ['tfbitter', V('苦 là đắng. Con cá nghe xong giận, bơi mất!', '苦 is bitter. The fish is hurt, and swims away!')], 油: ['tfoil', V('油 là dầu, một thứ để nấu, không phải lời khen con cá.', '油 is oil: something to cook with, and no praise for a fish.')] } },
];
type Cup = 'ygrape' | 'jsour' | 'jbitter' | 'ysalt';
const CUPS: Spot<Cup>[] = [
  { k: 'ygrape', x: -4.2, open: 'tfqygrape', full: 'tflygrape', is: V('Cốc này: SỮA CHUA có NHO.', 'This cup: YOGURT with GRAPES.') },
  { k: 'jsour', x: -1.4, open: 'tfqjsour', full: 'tfljsour', is: V('Cốc này: NƯỚC ÉP CHUA.', 'This cup: SOUR JUICE.') },
  { k: 'jbitter', x: 1.4, open: 'tfqjbitter', full: 'tfljbitter', is: V('Cốc này: NƯỚC ÉP ĐẮNG.', 'This cup: BITTER JUICE.') },
  { k: 'ysalt', x: 4.2, open: 'tfqysalt', full: 'tflysalt', is: V('Cốc này: SỮA CHUA có MUỐI.', 'This cup: YOGURT with SALT.') },
];
const REPORTS: Told<Cup>[] = [
  { need: 'jsour', key: 'rv_s65_to_jsour', words: ['果汁', '酸', '苦'], meant: V('这杯果汁很酸，一点儿也不苦: nước ép CHUA, KHÔNG đắng.', '这杯果汁很酸，一点儿也不苦: the juice is SOUR, NOT bitter.'), said: V('Đúng cốc chua mà công thức cần! Còn ba cốc phải dán nhãn.', 'The sour one, just what the recipe needs! Three more to label.') },
  { need: 'ysalt', key: 'rv_s65_to_ysalt', words: ['酸奶', '盐', '咸'], meant: V('酸奶里有盐，太咸了: sữa chua có MUỐI.', '酸奶里有盐，太咸了: SALT in the yogurt.'), said: V('Ai lại bỏ muối vào sữa chua? Bát Giới nhìn lên trời.', 'Who puts salt in yogurt? Pigsy looks at the clouds.') },
  { need: 'jbitter', key: 'rv_s65_to_jbitter', words: ['果汁', '苦', '酸'], meant: V('这杯果汁太苦了，一点儿也不酸: nước ép ĐẮNG, KHÔNG chua.', '这杯果汁太苦了，一点儿也不酸: the juice is BITTER, NOT sour.'), said: V('Đúng: đắng, không chua! Cốc cuối.', 'Right: bitter, not sour! The last cup.') },
  { need: 'ygrape', key: 'rv_s65_to_ygrape', words: ['酸奶', '葡萄'], meant: V('酸奶里有葡萄，很甜: sữa chua có NHO.', '酸奶里有葡萄，很甜: GRAPES in the yogurt.'), said: V('', '') },
];

const TWO: Record<string, Step> = {
  rv_s65b_intro: yard(halves(tell({
    who: 'villager', name: () => BAKER, line: () => 'rv_s65_remember', next: 'rv_s65b_teach1', watch: ROOM,
    enter: () => { fresh(); show('tfrecipe', -2.8, -4.2, 1); baker(-.3, -2.6, { r: .2, mood: 'wave' }); cook(1.7, -2.5, { r: -.4 }); show('tfstall', 4.5, -4.6, .55); place(4.9, .7); },
    text: () => V('“我记得这个味道！” Bác thợ bánh từng làm bánh với trà của ngôi làng biến mất. Công thức của bác lại là một cuộc trò chuyện.', '“我记得这个味道！” The baker once made a mooncake with tea from the village that vanished. The recipe is written as a conversation.'),
  })), NOON),
  rv_s65b_teach1: yard(teach({
    who: 'sandy', next: 'rv_s65b_signs',
    list: [
      { ch: '盐', word: '盐', only: PARTS.盐, say: V('皿 cái đĩa ở dưới đã có. Viết 土 và 卜 lên trên: 盐, MUỐI!', '皿, a dish, is at the bottom. Write 土 and 卜 on top: 盐, SALT!'), does: alone('tfsalt') },
      { ch: '油', word: '油', only: PARTS.油, say: V('氵 chất lỏng ở bên trái. Viết 由: 油, DẦU ăn!', '氵, a liquid, is on the left. Write 由: 油, OIL!'), does: alone('tfoil') },
      { ch: '苦', word: '苦', only: PARTS.苦, say: V('艹 lá cây ở trên. Viết 古 ở dưới: 苦, ĐẮNG!', '艹, leaves, are on top. Write 古 below: 苦, BITTER!'), does: alone('tfbitter') },
      { ch: '鲜', word: '鲜', only: PARTS.鲜, say: V('鱼 cá ở bên trái. Viết 羊 cừu: 鲜, TƯƠI ngon!', '鱼, a fish, is on the left. Write 羊, a lamb: 鲜, FRESH!'), does: alone('tffresh') },
    ],
    after: V('Thiếu 盐 thì nhạt, thừa 油 thì ngấy, còn 鲜 thì khỏi cần gì thêm!', 'Too little 盐 is dull, too much 油 is heavy, and what is 鲜 needs nothing more!'),
  }), NOON),
  rv_s65b_signs: yard(impostor({
    who: 'sandy', words: ['盐', '油', '苦', '鲜', '辣', '餐厅', '厨师'], next: 'rv_s65b_hear1',
    say: V('Bột bay mù mịt, nhãn trong bếp dán lộn. Tấm nào sai chỗ?', 'Flour everywhere, and the kitchen labels are mixed up. Which one is wrong?'),
    after: V('Nhãn đúng rồi. Nghe bác thợ bánh dặn!', 'The labels are right. Now hear the baker!'),
    rounds: [
      { said: V('Đúng! Chai vàng óng là 油. Thêm lượt nữa.', 'Right! The golden bottle is 油. Once more.'), stands: [
        { hz: '盐', under: thing('tfsalt', .9), no: V('Đống hạt trắng: 盐 đúng rồi.', 'A white heap: 盐 is right.'), words: ['盐'] },
        { hz: '很鲜', under: thing('tffresh', .9), no: V('Con cá vừa nhảy lên: 很鲜 đúng rồi.', 'A fish that still leaps: 很鲜 is right.'), words: ['鲜'] },
        { hz: '厨师', under: thing('tfoil', .9), lies: true, truth: '油', words: ['厨师', '油'] },
      ] },
      { said: V('Đúng! Cà phê đen, lưỡi lè: 很苦. Lượt cuối.', 'Right! Black coffee and a tongue out: 很苦. Last one.'), stands: [
        { hz: '餐厅', under: thing('tfbitter', .9), lies: true, truth: '很苦', words: ['餐厅', '苦'] },
        { hz: '油', under: thing('tfoil', .9), no: V('Giọt vàng rơi xuống chảo: 油 đúng rồi.', 'Golden drops over a pan: 油 is right.'), words: ['油'] },
        { hz: '盐', under: thing('tfsalt', .9), no: V('Lọ có lỗ nhỏ: 盐 đúng rồi.', 'A shaker with little holes: 盐 is right.'), words: ['盐'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '很苦', under: thing('tfbitter', .9), no: V('Đang xin thêm đường: 很苦 đúng rồi.', 'Begging for sugar: 很苦 is right.'), words: ['苦'] },
        { hz: '很辣', under: thing('tffresh', .9), lies: true, truth: '很鲜', words: ['辣', '鲜'] },
        { hz: '油', under: thing('tfoil', .9), no: V('Chai dầu và cái chảo: 油 đúng rồi.', 'A bottle and a pan: 油 is right.'), words: ['油'] },
      ] },
    ],
  }), NOON),
  rv_s65b_hear1: yard(heard(BAKER, hearFour({
    row: FOUR_B, calls: CALLS_B, next: 'rv_s65b_ink1', name: () => BAKER, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Bác thợ bánh vừa nhào bột vừa dặn. Nghe rồi tới đúng hình!', 'The baker talks while kneading. Listen, and go to the right picture!'),
    after: V('Bạn làm phụ bếp được rồi đấy!', 'You would make a fine kitchen hand!'),
  })), NOON),
  rv_s65b_ink1: yard(mend({
    who: 'tripitaka', words: ['盐', '油', '苦', '鲜'], trace: true, hide: true, next: 'rv_s65b_teach2',
    get only() { return { 盐: PARTS.盐, 油: PARTS.油, 苦: PARTS.苦, 鲜: PARTS.鲜 }; },
    holes: [
      { hz: '放盐', at: 1, caption: V('cho muối', 'add salt'), line: '盐' },
      { hz: '放油', at: 1, caption: V('cho dầu', 'add oil'), line: '油' },
      { hz: '很苦', at: 1, caption: V('rất đắng', 'very bitter'), line: '苦' },
      { hz: '很鲜', at: 1, caption: V('rất tươi', 'very fresh'), line: '鲜' },
    ],
    say: i => [V('Dầu loang trên công thức! “Cho MUỐI”: chữ cuối, 盐.', 'Oil has run over the recipe! “Add SALT”: the last character, 盐.'), V('“Cho DẦU”: chữ cuối, 油.', '“Add OIL”: the last character, 油.'), V('“Rất ĐẮNG”: chữ cuối, 苦.', '“Very BITTER”: the last character, 苦.'), V('“Rất TƯƠI”: chữ cuối, 鲜.', '“Very FRESH”: the last character, 鲜.')][i],
    after: V('Đọc lại được rồi. Giờ mở tủ lạnh lấy đồ uống!', 'It can be read again. Now open the fridge and get the drinks!'),
  }), NOON),
  rv_s65b_teach2: yard(teach({
    who: 'tripitaka', next: 'rv_s65b_read',
    list: [
      { ch: '葡', word: '葡萄', only: PARTS.葡, say: V('艹 lá cây ở trên. Viết phần dưới: 葡, nửa đầu của NHO!', '艹, leaves, are on top. Write what is below: 葡, the first half of GRAPES!'), does: alone('tfgrape') },
      { ch: '萄', word: '葡萄', only: PARTS.萄, say: V('Lại 艹 ở trên. Viết phần dưới: 萄. 葡萄, quả NHO!', '艹 again. Write what is below: 萄. 葡萄, GRAPES!'), does: alone('tfgrape') },
      { ch: '奶', word: '酸奶', only: PARTS.奶, say: V('女 ở bên trái. Viết 乃: 奶, sữa. 酸 chua + 奶: SỮA CHUA!', '女 is on the left. Write 乃: 奶, milk. 酸, sour + 奶: YOGURT!'), does: alone('tfyogurt') },
      { ch: '汁', word: '果汁', only: PARTS.汁, say: V('氵 nước ở bên trái. Viết 十: 汁, nước cốt. 果 quả + 汁: NƯỚC ÉP!', '氵, water, is on the left. Write 十: 汁. 果, fruit + 汁: JUICE!'), does: alone('tfjuice') },
    ],
    after: V('酸奶 có chữ 酸, nhưng thêm 葡萄 là ngọt ngay!', '酸奶 has 酸, sour, in it. But a few 葡萄 make it sweet!'),
  }), NOON),
  rv_s65b_read: yard(readTo({
    who: 'sandy', name: V('Giấy dán tủ lạnh', 'Notes on the fridge'), label: V('Đọc rồi tới đúng hình', 'Read and go there'), button: V('Đặt ở đây', 'Put it here'), words: ['葡萄', '酸奶', '果汁'], row: COLD, next: 'rv_s65b_hear2',
    say: V('Ba tờ giấy dán trên tủ lạnh. Đọc từng tờ: nó thuộc về hình nào?', 'Three notes on the fridge. Read each one: which picture is it for?'),
    after: V('Tủ lạnh ngăn nắp rồi!', 'The fridge is in order!'),
    notices: [
      { line: 'rv_s65_juice', words: ['果汁'], need: 'juice', meant: LINE_B.juice, said: V('Đúng: ly nước cam tươi! Tiếp theo.', 'Right: the glass of fresh orange! Next.') },
      { line: 'rv_s65_yogurt', words: ['酸奶'], need: 'yogurt', meant: LINE_B.yogurt, said: V('Đúng: cốc trắng và cái thìa! Còn một.', 'Right: the white pot and its spoon! One left.') },
      { line: 'rv_s65_grape', words: ['葡萄'], need: 'grape', meant: LINE_B.grape, said: V('', '') },
    ],
  }), NOON),
  rv_s65b_hear2: yard(heard(COOK, hearFour({
    row: COLD, calls: COLD_CALLS, next: 'rv_s65b_say', name: () => COOK, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Bác đầu bếp gọi đồ trong tủ. Nghe rồi tới đúng hình!', 'The cook calls for things from the fridge. Listen, and go to the right picture!'),
    after: V('Chưa kịp gọi xong bạn đã mang tới!', 'You bring it before the call is over!'),
  })), NOON),
  rv_s65b_say: yard(counted(() => { turnB = 0; }, errands(beside(askB), {
    who: 'wukong', words: ['请', '再', '放', '一点儿', '盐', '这', '咖啡', '太', '苦', '加', '糖', '我', '想', '喝', '新鲜', '的', '果汁'], whole: true, next: 'rv_s65b_ink2',
    after: V('Cả bếp tươi tỉnh lại. Ghi nốt mấy món vào công thức!', 'The whole kitchen feels better. Write the last things into the recipe!'), rounds: ASKS_B,
  })), NOON),
  rv_s65b_ink2: yard(mend({
    who: 'tripitaka', words: ['葡萄', '酸奶', '果汁'], hide: true, next: 'rv_s65b_recipe',
    get only() { return { 葡: PARTS.葡, 萄: PARTS.萄, 奶: PARTS.奶, 汁: PARTS.汁 }; },
    holes: [
      { hz: '葡萄', at: [0, 1], caption: V('quả nho', 'grapes'), line: '葡萄' },
      { hz: '酸奶', at: 1, caption: V('sữa chua', 'yogurt'), line: '酸奶' },
      { hz: '果汁', at: 1, caption: V('nước ép', 'juice'), line: '果汁' },
    ],
    say: i => [V('Viết từ trí nhớ! “QUẢ NHO”: 葡, rồi 萄.', 'Write from memory! “GRAPES”: 葡, then 萄.'), V('“SỮA CHUA”: chữ cuối, 奶.', '“YOGURT”: the last character, 奶.'), V('“NƯỚC ÉP”: chữ cuối, 汁.', '“JUICE”: the last character, 汁.')][i],
    after: V('Đủ nguyên liệu rồi. Giờ đọc cuộc trò chuyện của bác thợ bánh!', 'Everything is on the list. Now read the baker’s conversation!'),
  }), NOON),
  rv_s65b_recipe: yard(finishing(RECIPE, {
    who: 'sandy', name: () => V('Công thức là một cuộc trò chuyện', 'A recipe that is a conversation'), label: V('Chữ nào còn thiếu?', 'Which word is missing?'), words: ['盐', '油', '苦', '鲜'], next: 'rv_s65b_cups', ask: V('Chọn chữ còn thiếu!', 'Choose the missing word!'), size: .95, from: .45,
    after: V('Công thức liền lại rồi! Chỉ gạch bỏ con cá của Bát Giới.', 'The recipe is whole again! Only Pigsy’s fish is crossed out.'),
  }), NOON),
  rv_s65b_cups: yard(heard(BAKER, filling(CUPS, REPORTS, {
    label: V('Nghe rồi chọn đúng cốc', 'Listen and choose the cup'), words: ['果汁', '酸奶', '酸', '苦', '葡萄', '盐', '咸'], next: 'rv_s65b_pig', button: V('Cốc này', 'This cup'), slip: 'tfbucket',
    say: V('Bánh cần loại nước ép CHUA. Có người đã tráo cốc! Nghe kỹ, nhất là chữ 不.', 'The cake needs the SOUR juice. Somebody has swapped the cups! Listen well, above all for 不.'),
    oops: V('Bát Giới uống nhầm, lao thẳng tới xô nước! Nghe lại nhé.', 'Pigsy drinks the wrong one and dives for the water! Listen again.'),
    after: V('Cốc nào cũng có nhãn. Nước ép chua vào bát, bánh sắp vào lò!', 'Every cup has its label. The sour juice goes in, and the cake is nearly ready to bake!'),
  })), NOON),
  rv_s65b_pig: yard(readable(lies({
    words: ['盐', '鲜', '葡萄', '果汁'], next: 'rv_s65b_end',
    say: V('Lượt hai: Bát Giới đọc lại công thức. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: Pigsy reads the recipe back. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới đã uống hết ba cốc “để kiểm tra”.', 'Pigsy has emptied three of the cups, “to check”.'),
    rounds: [
      { line: lineOf('rv_s65_grape'), honest: false, words: ['葡萄'], no: V('Đây là sữa chua, chẳng có quả 葡萄 nào!', 'That is yogurt, without a single 葡萄!'), scene: () => show('tfyogurt', 1.4, .1, .95) },
      { line: lineOf('rv_s65_fresh'), honest: true, words: ['鲜'], no: V('Con cá lúc mặt trời mọc: 非常鲜 nói đúng!', 'A fish at sunrise: 非常鲜 is true!'), scene: () => show('tffresh', 1.4, .1, .95) },
      { line: lineOf('rv_s65_salt'), honest: false, words: ['盐'], no: V('Chai này là 油, không phải 盐!', 'That bottle is 油, not 盐!'), scene: () => show('tfoil', 1.4, .1, .95) },
      { line: lineOf('rv_s65_juice'), honest: true, words: ['果汁'], no: V('Ly nước cam tươi: 新鲜的果汁 là đúng!', 'A glass of fresh orange: 新鲜的果汁 is true!'), scene: () => show('tfjuice', 1.4, .1, .95) },
    ],
  })), NOON),
  rv_s65b_end: yard({
    who: 'wukong', read: true, apart: true, next: 'rv_s65c_intro', watch: () => ROOM, card: () => wonCard(TASTE_B, g),
    enter: () => { show('tfrecipe', -2.8, -4, 1); tea(-.2, -2.7, { r: .2, mood: 'cheer' }); cook(1.7, -2.6, { r: -.2, mood: 'cheer' }); place(4.9, .6); tomorrow(...TASTE_B); sfx.win(); },
    say: V('Công thức đã đủ, chỉ thiếu mỗi trà! Nó nằm trong một gói nào đó ở chợ. Nghỉ ở đây hay đi tiếp?', 'The recipe is complete, except for the tea! It must be in one of the market’s parcels. Rest here, or go on?'),
  }, NOON),
};

// ---- Chapter 65C: The tea wrapper ---------------------------------------------------------------------------------------------------------
const FOUR_C: Row = {
  spare: spare(0),
  biscuit: one(1, 'tfbiscuit', 'Đĩa bánh tròn, giòn, có chấm nâu: 饼干.', 'A plate of round, crisp things with brown dots: 饼干.', .9),
  soda: one(2, 'tfsoda', 'Chai xanh sủi bọt, mấy viên đá: 汽水.', 'A green bottle full of bubbles, and ice: 汽水.', .9),
  tea: one(3, 'tftea', 'Hộp thiếc đầy lá, thắt nơ đỏ: 茶叶.', 'A tin full of leaves with a red bow: 茶叶.', .9),
};
const LINE_C = {
  soda: V('天气太热了，我想喝一瓶汽水: một chai NƯỚC NGỌT CÓ GA.', '天气太热了，我想喝一瓶汽水: a bottle of FIZZY DRINK.'),
  tea: V('我给爷爷买了一盒好茶叶: hộp LÁ TRÀ cho ông.', '我给爷爷买了一盒好茶叶: a box of TEA for Grandpa.'),
  biscuit: V('我饿了，想吃一点儿饼干: muốn ăn BÁNH QUY.', '我饿了，想吃一点儿饼干: I want some BISCUITS.'),
  snacks: V('看电影的时候大家喜欢吃零食: ăn VẶT khi xem phim.', '看电影的时候大家喜欢吃零食: SNACKS at the cinema.'),
  choc: V('妹妹最喜欢吃巧克力蛋糕: bánh SÔ-CÔ-LA.', '妹妹最喜欢吃巧克力蛋糕: CHOCOLATE cake.'),
  moon: V('中秋节的时候，我们一家人喜欢吃月饼: BÁNH TRUNG THU.', '中秋节的时候，我们一家人喜欢吃月饼: MOONCAKES.'),
};
const CALLS_C: Call[] = [
  { need: 'tea', words: ['茶叶'], short: 'rv_s65_tea', full: 'rv_s65_tea_not', meant: LINE_C.tea },
  { need: 'biscuit', words: ['饼干'], short: 'rv_s65_biscuit', full: 'rv_s65_biscuit_not', meant: LINE_C.biscuit },
  { need: 'soda', words: ['汽水'], short: 'rv_s65_soda', full: 'rv_s65_soda_not', meant: LINE_C.soda },
];
const TREATS: Row = {
  moon: one(0, 'tfmoon', 'Chiếc bánh in hoa dưới trăng tròn: 月饼.', 'A cake with a flower on it under a full moon: 月饼.', .9),
  choc: one(1, 'tfchoc', 'Bánh nâu, cắm một thanh kẹo nhiều ô: 巧克力.', 'A brown cake with a bar of little squares: 巧克力.', .9),
  spare: spare(2),
  snacks: one(3, 'tfsnacks', 'Bỏng ngô, bánh giòn trước màn ảnh: 零食.', 'Popcorn and crisps in front of a screen: 零食.', .9),
};
const TREAT_CALLS: Call[] = [
  { need: 'choc', words: ['巧克力'], short: 'rv_s65_choc', full: 'rv_s65_choc_not', meant: LINE_C.choc },
  { need: 'moon', words: ['月饼'], short: 'rv_s65_moon', full: 'rv_s65_moon_not', meant: LINE_C.moon },
  { need: 'snacks', words: ['零食'], short: 'rv_s65_snacks', full: 'rv_s65_snacks_not', meant: LINE_C.snacks },
];

let turnC = 0;
const askC = (): void => { (turnC === 2 ? baker : tea)(-3.6, .2, { r: .4, mood: turnC === 0 ? 'wave' : '' }); show((['tfsoda', 'tftea', 'tfmoon'] as const)[turnC] ?? 'tfmoon', 3.6, -.3, .7); };
const doC = acts(tea, () => turnC, ['tfsoda', 'tftea', 'tfmoon']);
const actC = (_: string[], right: boolean): void => { doC(right); if (right) turnC++; };
const ASKS_C: Errand[] = [
  { slots: [['我想', '我不敢'], ['喝一瓶', '穿一瓶'], ['汽水', '油']], want: ['我想', '喝一瓶', '汽水'], about: ['我', '想', '喝', '汽水'], line: lineOf('rv_s65_ask_soda'), does: actC,
    say: V('Trời nóng, bà bán trà mời nước. Đáp: TÔI MUỐN UỐNG MỘT CHAI NƯỚC NGỌT CÓ GA.', 'It is hot, and the tea seller offers a drink. Say: I WOULD LIKE A BOTTLE OF FIZZY DRINK.'), said: V('Ợ một tiếng thật to! Bà hỏi về hộp trà.', 'What a burp! Now she asks about the tin of tea.'),
    gag: got => told(got.join(''), `${{ 我想: 'Tôi muốn', 我不敢: 'Tôi không dám' }[got[0]]} ${{ 喝一瓶: 'uống một chai', 穿一瓶: 'mặc một chai' }[got[1]]} ${{ 汽水: 'nước ngọt có ga', 油: 'dầu ăn' }[got[2]]}.`, `${{ 我想: 'I want to', 我不敢: 'I don’t dare to' }[got[0]]} ${{ 喝一瓶: 'drink a bottle of', 穿一瓶: 'wear a bottle of' }[got[1]]} ${{ 汽水: 'fizzy drink', 油: 'oil' }[got[2]]}.`, [
      V('Bong bóng trong chai cười rúc rích. MUỐN là 想.', 'The bubbles in the bottle giggle at you. To WANT to is 想.'), V('Bạn kẹt đầu trong cổ chai. UỐNG là 喝.', 'Your head is stuck in the neck of it. To DRINK is 喝.'), V('Bạn trượt một mạch ra tận cổng chợ. NƯỚC NGỌT CÓ GA là 汽水.', 'You slide all the way to the market gate. A FIZZY DRINK is 汽水.')], got, ['我想', '喝一瓶', '汽水']) },
  { slots: [['我给爷爷', '我给老虎'], ['买了', '画了'], ['一盒茶叶', '一条裤子']], want: ['我给爷爷', '买了', '一盒茶叶'], about: ['我', '给', '爷爷', '买', '茶叶'], line: lineOf('rv_s65_ask_tea'), does: actC,
    say: V('Hộp thiếc thắt nơ là của ai? Đáp: TÔI ĐÃ MUA CHO ÔNG NỘI MỘT HỘP TRÀ.', 'Who is the tin with the bow for? Say: I BOUGHT A BOX OF TEA FOR GRANDPA.'), said: V('Ông sẽ vui lắm! Bác thợ bánh dọn bàn.', 'He will be so glad! The baker lays the table.'),
    gag: got => told(got.join(''), `Tôi đã ${{ 买了: 'mua', 画了: 'vẽ' }[got[1]]} cho ${{ 我给爷爷: 'ông nội', 我给老虎: 'con hổ' }[got[0]]} ${{ 一盒茶叶: 'một hộp trà', 一条裤子: 'một cái quần' }[got[2]]}.`, `I ${{ 买了: 'bought', 画了: 'drew' }[got[1]]} ${{ 一盒茶叶: 'a box of tea', 一条裤子: 'a pair of trousers' }[got[2]]} for ${{ 我给爷爷: 'Grandpa', 我给老虎: 'the tiger' }[got[0]]}.`, [
      V('Con hổ gầm lên: “Cảm ơn!” Cả chợ chạy mất. ÔNG NỘI là 爷爷.', 'The tiger roars “Thank you!”, and the market is empty. GRANDPA is 爷爷.'), V('Đổ nước sôi vào thì mực loang hết. MUA là 买.', 'He pours hot water on it, and the ink runs. To BUY is 买.'), V('Ấm nước sôi, có ống quần thò ra. LÁ TRÀ là 茶叶.', 'A trouser leg hangs out of the teapot. TEA LEAVES are 茶叶.')], got, ['我给爷爷', '买了', '一盒茶叶']) },
  { slots: [['我们一家人', '我们的椅子'], ['一起吃', '一起洗'], ['月饼', '雨伞']], want: ['我们一家人', '一起吃', '月饼'], about: ['我们', '家人', '一起', '吃', '月饼'], line: lineOf('rv_s65_ask_moon'), does: actC,
    say: V('Trăng sắp lên. Kể cho bác nghe: CẢ NHÀ TÔI CÙNG ĂN BÁNH TRUNG THU.', 'The moon is on its way. Tell the baker: OUR WHOLE FAMILY EATS MOONCAKES TOGETHER.'),
    gag: got => told(got.join(''), `${{ 我们一家人: 'Cả nhà tôi', 我们的椅子: 'Mấy cái ghế nhà tôi' }[got[0]]} cùng ${{ 一起吃: 'ăn', 一起洗: 'rửa' }[got[1]]} ${{ 月饼: 'bánh trung thu', 雨伞: 'cái ô' }[got[2]]}.`, `${{ 我们一家人: 'Our whole family', 我们的椅子: 'Our chairs' }[got[0]]} ${{ 一起吃: 'eat', 一起洗: 'wash' }[got[1]]} ${{ 月饼: 'mooncakes', 雨伞: 'umbrellas' }[got[2]]} together.`, [
      V('Ghế ăn hết sạch, chẳng ai còn chỗ ngồi. CẢ NHÀ là 一家人.', 'The chairs finish everything and won’t let anyone sit. A FAMILY is 一家人.'), V('Tất cả đứng quanh chậu xà phòng, bụng đói meo. ĂN là 吃.', 'Everybody stands round the soapy water, hungry. To EAT is 吃.'), V('Có tiếng nhai rôm rốp, rồi trời đổ mưa. BÁNH TRUNG THU là 月饼.', 'Crunch, crunch, and then it starts to rain. MOONCAKES are 月饼.')], got, ['我们一家人', '一起吃', '月饼']) },
];

type Parcel = 'choc' | 'tea' | 'soda' | 'bis';
/** Which paper the parcels wear: it moves on by one after every answer, so that no colour ever stands for a thing. */
let coat = 0;
const papers = (k: Parcel, i: number) => ({ get open(): Thing { return `tfp${k}q${((i + coat) % 4) as 0 | 1 | 2 | 3}`; }, get full(): Thing { return `tfp${k}l${((i + coat) % 4) as 0 | 1 | 2 | 3}`; } });
/** All parcels that stand there change their paper at once. */
const rewrap = (): void => {
  coat = (coat + 1) % 4;
  for (const [k, v] of [...spread]) { const m = /^(tfp\w+?)([0-3])$/.exec(k); if (m) { spread.delete(k); spread.set(`${m[1]}${(+m[2] + 1) % 4}` as Thing, v); } }
};
/** A step after each answer of which the parcels are wrapped anew. */
const rewrapped = (s: Step): Step => { const { go } = s; s.go = () => go!().map(t => ({ ...t, act: () => { t.act?.(); rewrap(); } })); return s; };
const spot = (k: Parcel, i: number, vi: string, en: string): Spot<Parcel> => Object.defineProperties({ k, x: -4.2 + i * 2.8, is: V(vi, en) }, Object.getOwnPropertyDescriptors(papers(k, i))) as Spot<Parcel>;
const PARCELS: Spot<Parcel>[] = [
  spot('choc', 0, 'Gói này: SÔ-CÔ-LA.', 'This parcel: CHOCOLATE.'), spot('tea', 1, 'Gói này: LÁ TRÀ.', 'This parcel: TEA LEAVES.'), spot('soda', 2, 'Gói này: NƯỚC NGỌT CÓ GA.', 'This parcel: a FIZZY DRINK.'), spot('bis', 3, 'Gói này: BÁNH QUY.', 'This parcel: BISCUITS.'),
];
const WANTED: Told<Parcel>[] = [
  { need: 'bis', key: 'rv_s65_to_bis', words: ['饼干'], meant: V('我饿了，请给我饼干: đói, xin BÁNH QUY.', '我饿了，请给我饼干: hungry for BISCUITS.'), said: V('Bánh quy đây! Ơ, giấy gói đổi màu rồi kìa.', 'Biscuits it is! Oh, the paper has changed its colour.') },
  { need: 'soda', key: 'rv_s65_to_soda', words: ['汽水'], meant: V('我不想喝茶，我想喝汽水: KHÔNG uống trà, muốn NƯỚC NGỌT.', '我不想喝茶，我想喝汽水: NO tea, a FIZZY DRINK.'), said: V('Đúng! Giấy lại đổi màu: đừng tin màu, tin lời nói.', 'Right! New paper again: trust the words, not the colour.') },
  { need: 'choc', key: 'rv_s65_to_choc', words: ['饼干', '巧克力'], meant: V('妹妹不吃饼干，她要巧克力: KHÔNG bánh quy, em muốn SÔ-CÔ-LA.', '妹妹不吃饼干，她要巧克力: NO biscuits, she wants CHOCOLATE.'), said: V('Cô bé cười toe. Giờ là câu cuối của bác thợ bánh!', 'She beams. And now the baker’s last line!') },
  { need: 'tea', key: 'rv_s65_to_tea', words: ['月饼', '茶叶'], meant: V('最后，月饼里要放茶叶: cho LÁ TRÀ vào bánh.', '最后，月饼里要放茶叶: TEA LEAVES go into the cake.'), said: V('', '') },
];

const THREE: Record<string, Step> = {
  rv_s65c_intro: yard(halves(tell({
    who: 'villager', name: () => TEA, line: () => 'rv_s65_which', next: 'rv_s65c_teach1', watch: ROOM,
    enter: () => { fresh(); coat = 0; show('tfpteaq1', -3.6, -4.1, .8); show('tfpbisq3', -2, -4.6, .8); tea(-.1, -2.6, { r: -.2, mood: 'wave' }); baker(1.8, -2.5, { r: -.4 }); show('tfstall', 4.5, -4.6, .55); place(4.9, .7); },
    text: () => V('“茶叶在哪个包里？” Chợ gửi tới một đống gói đồ, giấy cứ đổi màu liên tục. Nhìn màu thì không tìm được trà đâu!', '“茶叶在哪个包里？” The market has sent a pile of parcels, and their paper keeps changing colour. Colours won’t lead you to the tea!'),
  })), LATE),
  rv_s65c_teach1: yard(teach({
    who: 'sandy', next: 'rv_s65c_signs',
    list: [
      { ch: '汽', word: '汽水', only: PARTS.汽, say: V('氵 nước ở bên trái. Viết 气: 汽, hơi. 汽 + 水: NƯỚC NGỌT CÓ GA!', '氵, water, is on the left. Write 气: 汽, gas. 汽 + 水: a FIZZY DRINK!'), does: alone('tfsoda') },
      { ch: '叶', word: '茶叶', only: PARTS.叶, say: V('口 ở bên trái. Viết 十: 叶, chiếc lá. 茶 + 叶: LÁ TRÀ!', '口 is on the left. Write 十: 叶, a leaf. 茶 + 叶: TEA LEAVES!'), does: alone('tftea') },
      { ch: '饼', word: '饼干', only: PARTS.饼, say: V('饣 đồ ăn ở bên trái. Viết 并: 饼, bánh dẹt. 饼 + 干 khô: BÁNH QUY!', '饣, food, is on the left. Write 并: 饼, a flat cake. 饼 + 干, dry: a BISCUIT!'), does: alone('tfbiscuit') },
    ],
    after: V('干 ở đây đọc gān, là khô: 饼干 giòn rụm!', '干 is read gān here, dry: that is why 饼干 crunch!'),
  }), LATE),
  rv_s65c_signs: yard(impostor({
    who: 'sandy', words: ['汽水', '茶叶', '饼干', '厨房', '盐', '晚餐', '辣'], next: 'rv_s65c_hear1',
    say: V('Gió chợ lật tung nhãn trên quầy. Tấm nào sai chỗ?', 'The market wind has turned the labels over. Which one is wrong?'),
    after: V('Nhãn xong rồi. Nghe bà bán trà nào!', 'The labels are right. Now hear the tea seller!'),
    rounds: [
      { said: V('Đúng! Hộp đầy lá là 茶叶. Thêm lượt nữa.', 'Right! A tin of leaves: 茶叶. Once more.'), stands: [
        { hz: '晚餐', under: thing('tftea', .9), lies: true, truth: '茶叶', words: ['晚餐', '茶叶'] },
        { hz: '汽水', under: thing('tfsoda', .9), no: V('Chai sủi bọt: 汽水 đúng rồi.', 'A bottle of bubbles: 汽水 is right.'), words: ['汽水'] },
        { hz: '饼干', under: thing('tfbiscuit', .9), no: V('Đĩa bánh giòn: 饼干 đúng rồi.', 'A crisp plateful: 饼干 is right.'), words: ['饼干'] },
      ] },
      { said: V('Đúng! Bánh tròn giòn là 饼干. Lượt cuối.', 'Right! Round and crisp: 饼干. Last one.'), stands: [
        { hz: '茶叶', under: thing('tftea', .9), no: V('Lá trà trong hộp thiếc: 茶叶 đúng rồi.', 'Leaves in a tin: 茶叶 is right.'), words: ['茶叶'] },
        { hz: '厨房', under: thing('tfbiscuit', .9), lies: true, truth: '饼干', words: ['厨房', '饼干'] },
        { hz: '汽水', under: thing('tfsoda', .9), no: V('Bọt bay lên, đá lạnh: 汽水 đúng rồi.', 'Bubbles and ice: 汽水 is right.'), words: ['汽水'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '饼干', under: thing('tfbiscuit', .9), no: V('Bánh có chấm nâu: 饼干 đúng rồi.', 'Brown dots on top: 饼干 is right.'), words: ['饼干'] },
        { hz: '茶叶', under: thing('tftea', .9), no: V('Hộp trà thắt nơ: 茶叶 đúng rồi.', 'The tin with a bow: 茶叶 is right.'), words: ['茶叶'] },
        { hz: '很辣', under: thing('tfsoda', .9), lies: true, truth: '汽水', words: ['辣', '汽水'] },
      ] },
    ],
  }), LATE),
  rv_s65c_hear1: yard(heard(TEA, hearFour({
    row: FOUR_C, calls: CALLS_C, next: 'rv_s65c_ink1', name: () => TEA, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Bà bán trà đọc đơn hàng. Nghe rồi tới đúng hình!', 'The tea seller reads out the orders. Listen, and go to the right picture!'),
    after: V('Đơn nào cũng trúng!', 'Every order found!'),
  })), LATE),
  rv_s65c_ink1: yard(mend({
    who: 'tripitaka', words: ['汽水', '茶叶', '饼干'], trace: true, hide: true, next: 'rv_s65c_teach2',
    get only() { return { 汽: PARTS.汽, 叶: PARTS.叶, 饼: PARTS.饼 }; },
    holes: [
      { hz: '汽水', at: 0, caption: V('nước ngọt có ga', 'a fizzy drink'), line: '汽水' },
      { hz: '茶叶', at: 1, caption: V('lá trà', 'tea leaves'), line: '茶叶' },
      { hz: '饼干', at: 0, caption: V('bánh quy', 'biscuits'), line: '饼干' },
    ],
    say: i => [V('Bọt ga bắn ướt nhãn! “NƯỚC NGỌT CÓ GA”: chữ đầu, 汽.', 'Bubbles have wet the labels! “A FIZZY DRINK”: the first character, 汽.'), V('“LÁ TRÀ”: chữ cuối, 叶.', '“TEA LEAVES”: the last character, 叶.'), V('“BÁNH QUY”: chữ đầu, 饼.', '“BISCUITS”: the first character, 饼.')][i],
    after: V('Nhãn đã khô. Giờ tới kệ bánh kẹo!', 'The labels are dry. Now for the shelf of sweets!'),
  }), LATE),
  rv_s65c_teach2: yard(teach({
    who: 'tripitaka', next: 'rv_s65c_read',
    list: [
      { ch: '零', word: '零食', only: PARTS.零, say: V('雨 ở trên. Viết 令: 零, lẻ tẻ. 零 + 食 thức ăn: ĐỒ ĂN VẶT!', '雨 is on top. Write 令: 零, odd bits. 零 + 食, food: SNACKS!'), does: alone('tfsnacks') },
      { ch: '巧', word: '巧克力', only: PARTS.巧, say: V('工 ở bên trái. Viết nốt bên phải: 巧. 巧克力 đọc nghe như SÔ-CÔ-LA!', '工 is on the left. Write the rest: 巧. Say 巧克力 aloud, and you hear CHOCOLATE!'), does: alone('tfchoc') },
      { ch: '月', word: '月饼', say: V('Mặt trăng khuyết: 月. 月 + 饼 bánh: BÁNH TRUNG THU!', 'The moon, half full: 月. 月 + 饼, a cake: a MOONCAKE!'), does: alone('tfmoon') },
    ],
    after: V('巧克力 là 零食, còn 月饼 thì đợi trăng lên!', '巧克力 is a 零食. But a 月饼 waits for the moon!'),
  }), LATE),
  rv_s65c_read: yard(readTo({
    who: 'sandy', name: V('Thiệp kẹp trong gói', 'Cards in the parcels'), label: V('Đọc rồi tới đúng hình', 'Read and go there'), button: V('Đặt ở đây', 'Put it here'), words: ['零食', '巧克力', '月饼'], row: TREATS, next: 'rv_s65c_hear2',
    say: V('Trong gói rơi ra ba tấm thiệp. Đọc từng tấm: nó đi với hình nào?', 'Three cards fall out of the parcels. Read each one: which picture does it go with?'),
    after: V('Thiệp nào đi với quà nấy!', 'Every card has its treat!'),
    notices: [
      { line: 'rv_s65_moon', words: ['月饼'], need: 'moon', meant: LINE_C.moon, said: V('Đúng: bánh in hoa dưới trăng! Tiếp theo.', 'Right: the cake under the moon! Next.') },
      { line: 'rv_s65_snacks', words: ['零食'], need: 'snacks', meant: LINE_C.snacks, said: V('Đúng: bỏng ngô ở rạp phim! Còn một.', 'Right: popcorn at the cinema! One left.') },
      { line: 'rv_s65_choc', words: ['巧克力'], need: 'choc', meant: LINE_C.choc, said: V('', '') },
    ],
  }), LATE),
  rv_s65c_hear2: yard(heard(BAKER, hearFour({
    row: TREATS, calls: TREAT_CALLS, next: 'rv_s65c_say', name: () => BAKER, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Bác thợ bánh kể ai thích ăn gì. Nghe rồi tới đúng hình!', 'The baker knows what everybody likes. Listen, and go to the right picture!'),
    after: V('Bạn biết sở thích cả chợ rồi!', 'Now you know what the whole market likes!'),
  })), LATE),
  rv_s65c_say: yard(counted(() => { turnC = 0; }, errands(beside(askC), {
    who: 'wukong', words: ['我', '想', '喝', '汽水', '给', '爷爷', '买', '茶叶', '我们', '家人', '一起', '吃', '月饼'], whole: true, next: 'rv_s65c_ink2',
    after: V('Bác thợ bánh nhờ bạn viết nhãn cho hộp bánh!', 'The baker asks you to write the labels for the cake boxes!'), rounds: ASKS_C,
  })), LATE),
  rv_s65c_ink2: yard(mend({
    who: 'tripitaka', words: ['零食', '巧克力', '月饼'], hide: true, next: 'rv_s65c_parcels',
    get only() { return { 零: PARTS.零, 巧: PARTS.巧, 饼: PARTS.饼 }; },
    holes: [
      { hz: '零食', at: 0, caption: V('đồ ăn vặt', 'snacks'), line: '零食' },
      { hz: '巧克力', at: [0, 2], caption: V('sô-cô-la', 'chocolate'), line: '巧克力' },
      { hz: '月饼', at: [0, 1], caption: V('bánh trung thu', 'a mooncake'), line: '月饼' },
    ],
    say: i => [V('Viết nhãn hộp, từ trí nhớ! “ĐỒ ĂN VẶT”: chữ đầu, 零.', 'Write the labels from memory! “SNACKS”: the first character, 零.'), V('“SÔ-CÔ-LA”: 巧, rồi 力.', '“CHOCOLATE”: 巧, then 力.'), V('“BÁNH TRUNG THU”: 月, rồi 饼.', '“A MOONCAKE”: 月, then 饼.')][i],
    after: V('Nhãn xong. Giờ tìm gói trà giữa đống giấy đổi màu!', 'The labels are done. Now find the tea among the parcels that change colour!'),
  }), LATE),
  rv_s65c_parcels: yard(heard(BAKER, rewrapped(filling(PARCELS, WANTED, {
    label: V('Nghe rồi chọn đúng gói', 'Listen and choose the parcel'), words: ['饼干', '汽水', '巧克力', '茶叶', '月饼'], next: 'rv_s65c_pig', button: V('Gói này', 'This parcel'), slip: 'tfbucket',
    say: V('Giấy gói đổi màu sau mỗi lượt! Nghe người ta cần gì, rồi nhìn nhãn.', 'The paper changes after every turn! Hear what is wanted, and look at the label.'),
    oops: V('Bát Giới mở nhầm, bị phun đầy mặt, chạy đi tìm nước! Nghe lại nhé.', 'Pigsy opens the wrong one, gets a faceful, and runs for water! Listen again.'),
    after: V('Tìm thấy trà rồi! Một chiếc bánh trung thu gói kín trong giấy trà lá.', 'Here is the tea! And in the same paper, a mooncake, still wrapped.'),
  }))), LATE),
  rv_s65c_pig: yard(readable(lies({
    words: ['茶叶', '零食', '巧克力', '月饼'], next: 'rv_s65c_film',
    say: V('Lượt hai: Bát Giới giao hàng. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: Pigsy delivers the parcels. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới giao đủ mọi gói. Gói nào cũng nhẹ hơn lúc đầu.', 'Pigsy delivers every parcel. They are all lighter than before.'),
    rounds: [
      { line: lineOf('rv_s65_moon'), honest: true, words: ['月饼'], no: V('Bánh in hoa dưới trăng: 月饼 nói đúng!', 'A cake under the moon: the 月饼 line is true!'), scene: () => show('tfmoon', 1.4, .1, .95) },
      { line: lineOf('rv_s65_tea'), honest: false, words: ['茶叶'], no: V('Đĩa bánh quy, làm gì có 茶叶!', 'A plate of biscuits, and no 茶叶 at all!'), scene: () => show('tfbiscuit', 1.4, .1, .95) },
      { line: lineOf('rv_s65_choc'), honest: true, words: ['巧克力'], no: V('Bánh nâu và thanh kẹo: 巧克力蛋糕 là đúng!', 'A brown cake with a bar on top: 巧克力蛋糕 is true!'), scene: () => show('tfchoc', 1.4, .1, .95) },
      { line: lineOf('rv_s65_snacks'), honest: false, words: ['零食'], no: V('Hộp lá trà, chẳng ai mang đi xem phim làm 零食!', 'A tin of tea leaves is no 零食 for the cinema!'), scene: () => show('tftea', 1.4, .1, .95) },
    ],
  })), LATE),
  rv_s65c_film: yard(halves(tell({
    who: 'villager', name: () => BAKER, line: () => 'rv_s65_inside', next: 'rv_s65c_end', watch: ROOM,
    enter: () => { show('tfwrap', -2.7, -4, 1); baker(-.1, -2.6, { r: -.3, mood: 'wave' }); tea(1.8, -2.5, { r: -.4 }); show('tfstall', 4.5, -4.6, .55); place(4.9, .7); sfx.good(); later(1.8, () => { spread.delete('tfwrap'); show('tftags', -2.7, -4, 1); burst(-2.7, 1.4, -3.6, 34, [0xf2c14e, 0xe0584a, 0xffffff]); }); },
    text: () => V('Lớp giấy trà mở ra. “看，月饼里面有东西！” Trong bánh có một sợi dây đỏ, buộc hai tấm thẻ giá của chợ.', 'The tea paper opens. “看，月饼里面有东西！” Inside the cake is a red string, and on it are two price tags from the market.'),
  })), LATE),
  rv_s65c_end: yard({
    who: 'wukong', read: true, apart: true, next: 'rv_s66a_intro', watch: () => ROOM, card: () => wonCard(TASTE_C, g),
    buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('rv_s65a_intro') }],
    enter: () => { show('tftags', -2.8, -4, 1); tea(-.2, -2.7, { r: .2, mood: 'cheer' }); cook(1.7, -2.6, { r: -.2, mood: 'cheer' }); place(4.9, .6); tomorrow(...TASTE_C); sfx.win(); later(.6, () => say(lineOf('rv_s65_two'))); },
    say: V('Chợ đã tính tiền cùng một gói trà cho hai quầy, dưới hai cái tên. Hôm khác mình ra chợ hỏi cho ra nhé!', 'The market charged two stalls for the same packet, under two names. Another day we’ll go to the market and ask!'),
  }, LATE),
};

for (const [steps, from] of [[ONE, 'rv_s65a_intro'], [TWO, 'rv_s65b_intro'], [THREE, 'rv_s65c_intro']] as const) onMeadow(steps, from, V('Hương vị biến mất', 'The missing flavour'));
