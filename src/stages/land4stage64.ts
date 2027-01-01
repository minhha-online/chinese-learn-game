// Breakfast at Midnight (design/stage-64-plan.md): Stage 64, the eleventh of Land 4 (HSK 4).
// Chapter 64A counts sittings for a stall that serves breakfast at midnight, chapter 64B changes one dish of a tray at a time, and chapter 64C settles the bill and finds a receipt stuck to a clean plate.
// A wrong meal brings a whole table on wheels. The gap for 垃圾 takes one word only, and the knife stays with the cook.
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
export const MEAL_A = ['早餐', '午餐', '晚餐', '顿', '餐厅', '厨房', '厨师'];
export const MEAL_B = ['快餐', '馒头', '汤', '西红柿', '中餐', '小吃', '美食'];
export const MEAL_C = ['烤', '刀', '结账', '客气', '倒', '垃圾'];

const COOK = V('Bác đầu bếp', 'The cook'), PIG = V('Bát Giới', 'Pigsy');
/** The light of each chapter: deep night, the small hours, and the first grey of morning. */
const MIDNIGHT = -.66, SMALL = -.36, DAWN = .06;

/** On the square by the well, at the hour of the chapter. */
const yard = (s: Step, when = MIDNIGHT): Step => { const { enter } = s; return at('portrait')(Object.assign(s, { enter: () => { hour(when); enter?.(); } })); };
/** Somebody else than the one who stands there is heard. */
const heard = (who: typeof COOK, s: Step): Step => Object.assign(s, { name: () => who });
/** The cook of the breakfast stall. */
const cook = (x: number, z: number, more: Partial<Guest> = {}): void => put('cook', x, z, more);
/** Pigsy, the only guest at this hour. */
const pig = (x: number, z: number, more: Partial<Guest> = {}): void => put('pigsy', x, z, more);
/** Shows one thing alone while a character is taught. */
const alone = (what: Thing, size = 1.05) => (): void => { clearCloth(); show(what, 0, -2, size); shine(); };
/** What a chapter's orders do: the cook is glad when it is right, and Pigsy is cross when it is not. */
const acts = (turn: () => number, good: readonly Thing[], bad: Thing) => (right: boolean): void => {
  clearCloth(); if (right) cook(-1.6, .3, { r: .4, mood: 'cheer' }); else pig(-1.5, .3, { r: .3, mood: 'angry' });
  show(right ? good[turn()] : bad, 1.2, 0, .9); poof(right);
};
/** A jar with a question mark stands among the things to listen for: nobody speaks of it. */
const spare = (i: number): Row[string] => one(i, 'bmspare', 'Cái lọ có dấu hỏi. Không ai nhắc tới nó.', 'A jar with a question mark. Nobody spoke of it.', .9);
const FIND = V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), THIS = V('Hình này', 'This one'), MORE = V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.');

// ---- Chapter 64A: Three meal bells --------------------------------------------------------------------------------------------------------
const FOUR_A: Row = {
  dinner: one(0, 'bmdinner', 'Trăng lên, đồng hồ 7:00, hai người một bàn: 一起吃晚餐.', 'A moon, 7:00, and two at a table: 一起吃晚餐.', .9),
  breakfast: one(1, 'bmbreakfast', 'Mặt trời vừa mọc, 7:00, bát còn nguyên: 早餐.', 'A rising sun, 7:00, and a bowl nobody has touched: 早餐.', .9),
  treat: one(2, 'bmtreat', 'Một người giơ ví mời cả bàn: 请大家吃一顿.', 'Somebody holds up a purse and treats the whole table: 请大家吃一顿.', .9),
  lunch: one(3, 'bmlunch', 'Mặt trời đứng bóng, 12:00, khay cơm nhà ăn: 午餐.', 'A high sun, 12:00, and a canteen tray: 午餐.', .9),
};
const LINE_A = {
  breakfast: V('我今天早上没吃早餐: sáng nay chưa ăn BỮA SÁNG.', '我今天早上没吃早餐: no BREAKFAST this morning.'),
  lunch: V('我们中午去食堂吃午餐: trưa đi ăn BỮA TRƯA.', '我们中午去食堂吃午餐: LUNCH in the canteen at noon.'),
  dinner: V('我们七点一起吃晚餐吧: cùng ăn BỮA TỐI lúc bảy giờ.', '我们七点一起吃晚餐吧: DINNER together at seven.'),
  treat: V('我请大家吃一顿晚饭吧: mời mọi người MỘT BỮA.', '我请大家吃一顿晚饭吧: I treat everyone to ONE MEAL.'),
  eatery: V('学校旁边新开了一家餐厅: NHÀ HÀNG mới cạnh trường.', '学校旁边新开了一家餐厅: a new RESTAURANT by the school.'),
  kitchen: V('妈妈正在厨房里做晚饭: mẹ đang nấu trong BẾP.', '妈妈正在厨房里做晚饭: Mum is cooking in the KITCHEN.'),
  chef: V('这家餐厅的厨师做菜很好吃: ĐẦU BẾP nấu rất ngon.', '这家餐厅的厨师做菜很好吃: the CHEF cooks very well.'),
};
const CALLS_A: Call[] = [
  { need: 'lunch', words: ['午餐'], short: 'rv_s64_lunch', full: 'rv_s64_lunch_not', meant: LINE_A.lunch },
  { need: 'treat', words: ['顿'], short: 'rv_s64_treat', full: 'rv_s64_treat_not', meant: LINE_A.treat },
  { need: 'breakfast', words: ['早餐'], short: 'rv_s64_breakfast', full: 'rv_s64_breakfast_not', meant: LINE_A.breakfast },
  { need: 'dinner', words: ['晚餐'], short: 'rv_s64_dinner', full: 'rv_s64_dinner_not', meant: LINE_A.dinner },
];
const PLACES: Row = {
  chef: one(0, 'bmchef', 'Mũ trắng cao, tay bưng món ngon, có dấu tích: 厨师做菜很好吃.', 'A tall white hat and a fine dish: 厨师做菜很好吃.', .9),
  eatery: one(1, 'bmeatery', 'Quán mới mở, mái hiên đỏ trắng, cạnh trường: 餐厅.', 'A new place with a striped awning by the school: 餐厅.', .9),
  kitchen: one(2, 'bmkitchen', 'Nồi đang sôi trên bếp, có người đang khuấy: 厨房.', 'A pot on the stove, and somebody stirs it: 厨房.', .9),
  spare: spare(3),
};
const PLACE_CALLS: Call[] = [
  { need: 'kitchen', words: ['厨房'], short: 'rv_s64_kitchen', full: 'rv_s64_kitchen_not', meant: LINE_A.kitchen },
  { need: 'chef', words: ['厨师'], short: 'rv_s64_chef', full: 'rv_s64_chef_not', meant: LINE_A.chef },
  { need: 'eatery', words: ['餐厅'], short: 'rv_s64_eatery', full: 'rv_s64_eatery_not', meant: LINE_A.eatery },
];

let turnA = 0;
const askA = (): void => { (turnA === 1 ? pig : cook)(-3.6, .2, { r: .4, mood: turnA === 0 ? 'wave' : '' }); show((['bmbreakfast', 'bmlunch', 'bmkitchen'] as const)[turnA] ?? 'bmkitchen', 3.6, -.3, .7); };
const doA = acts(() => turnA, ['bmbreakfast', 'bmlunch', 'bmkitchen'], 'bmcart');
const actA = (_: string[], right: boolean): void => { doA(right); if (right) turnA++; };
const ASKS_A: Errand[] = [
  { slots: [['我', '小猫'], ['想吃', '想卖'], ['早餐', '椅子']], want: ['我', '想吃', '早餐'], about: ['我', '吃', '早餐'], line: lineOf('rv_s64_ask_break'), does: actA,
    say: V('Nửa đêm, bác đầu bếp hỏi bạn muốn gì. Đáp: TÔI MUỐN ĂN BỮA SÁNG.', 'It is midnight, and the cook asks what you want. Say: I WANT TO EAT BREAKFAST.'), said: V('Bác múc cháo ngay. Bát Giới dắt thêm một vị khách tới.', 'He fills a bowl at once. Pigsy brings another guest.'),
    gag: got => told(got.join(''), `${{ 我: 'Tôi', 小猫: 'Con mèo con' }[got[0]]} ${{ 想吃: 'muốn ăn', 想卖: 'muốn bán' }[got[1]]} ${{ 早餐: 'bữa sáng', 椅子: 'cái ghế' }[got[2]]}.`, `${{ 我: 'I', 小猫: 'The kitten' }[got[0]]} ${{ 想吃: 'would like to eat', 想卖: 'would like to sell' }[got[1]]} ${{ 早餐: 'breakfast', 椅子: 'the chair' }[got[2]]}.`, [
      V('Con mèo nhảy tót lên quầy đòi cá. TÔI là 我.', 'The kitten jumps on the counter and asks for fish. I is 我.'), V('Bác tưởng bạn tới tranh khách với bác. ĂN là 吃.', 'The cook thinks you have come to steal his customers. To EAT is 吃.'), V('Bát Giới gặm thử chân ghế: “Hơi dai!” BỮA SÁNG là 早餐.', 'Pigsy chews a chair leg: “A bit tough!” BREAKFAST is 早餐.')], got, ['我', '想吃', '早餐']) },
  { slots: [['请客人', '请小狗'], ['吃', '看'], ['一顿午餐', '一条裤子']], want: ['请客人', '吃', '一顿午餐'], about: ['请', '客人', '吃', '顿', '午餐'], line: lineOf('rv_s64_ask_lunch'), does: actA,
    say: V('Phiếu của Bát Giới ghi: MỜI KHÁCH ĂN MỘT BỮA TRƯA.', 'Pigsy’s ticket says: TREAT THE GUEST TO ONE LUNCH.'), said: V('Chuông trưa kêu leng keng lúc nửa đêm! Còn một phiếu nữa.', 'The lunch bell rings at midnight! One more ticket.'),
    gag: got => told(got.join(''), `${{ 请客人: 'Mời khách', 请小狗: 'Mời con chó nhỏ' }[got[0]]} ${{ 吃: 'ăn', 看: 'xem' }[got[1]]} ${{ 一顿午餐: 'một bữa trưa', 一条裤子: 'một cái quần' }[got[2]]}.`, `${{ 请客人: 'Invite the guest', 请小狗: 'Invite the puppy' }[got[0]]} ${{ 吃: 'to eat', 看: 'to look at' }[got[1]]} ${{ 一顿午餐: 'one lunch', 一条裤子: 'a pair of trousers' }[got[2]]}.`, [
      V('Con chó ngồi vào bàn, đeo cả yếm. KHÁCH là 客人.', 'The puppy sits down at the table with a bib on. The GUEST is 客人.'), V('Khách nhìn đĩa cơm cả buổi, bụng réo ầm ầm. ĂN là 吃.', 'The guest stares at the food while his stomach growls. To EAT is 吃.'), V('Bác bưng ra một cái quần rắc hành. MỘT BỮA là 一顿.', 'The cook serves trousers with spring onions on top. ONE MEAL is 一顿.')], got, ['请客人', '吃', '一顿午餐']) },
  { slots: [['厨师', '老虎'], ['在厨房', '在车站'], ['做晚餐', '睡觉']], want: ['厨师', '在厨房', '做晚餐'], about: ['厨师', '在', '厨房', '做', '晚餐'], line: lineOf('rv_s64_ask_cook'), does: actA,
    say: V('Khách hỏi bác đi đâu rồi. Đáp: ĐẦU BẾP NẤU BỮA TỐI TRONG BẾP.', 'A guest asks where the cook is. Say: THE COOK IS MAKING DINNER IN THE KITCHEN.'),
    gag: got => told(got.join(''), `${{ 厨师: 'Đầu bếp', 老虎: 'Con hổ' }[got[0]]} ${{ 在厨房: 'ở trong bếp', 在车站: 'ở bến xe' }[got[1]]} ${{ 做晚餐: 'nấu bữa tối', 睡觉: 'ngủ' }[got[2]]}.`, `${{ 厨师: 'The cook', 老虎: 'The tiger' }[got[0]]} ${{ 做晚餐: 'is making dinner', 睡觉: 'is asleep' }[got[2]]} ${{ 在厨房: 'in the kitchen', 在车站: 'at the station' }[got[1]]}.`, [
      V('Khách chui hết xuống gầm bàn. ĐẦU BẾP là 厨师.', 'All the guests hide under the table. The COOK is 厨师.'), V('Nồi canh lên xe buýt đi mất. NHÀ BẾP là 厨房.', 'The soup pot leaves on the bus. The KITCHEN is 厨房.'), V('Bác gối đầu lên bao bột ngáy khò khò. NẤU BỮA TỐI là 做晚餐.', 'He snores on a sack of flour. To MAKE DINNER is 做晚餐.')], got, ['厨师', '在厨房', '做晚餐']) },
];

type Meal = 'lunch3' | 'dinner2' | 'break3' | 'lunch2';
const ORDERS: Spot<Meal>[] = [
  { k: 'lunch3', x: -4.2, open: 'bmqlunch3', full: 'bmllunch3', is: V('Phiếu này: TRƯA, ba bát.', 'This ticket: NOON, three bowls.') },
  { k: 'dinner2', x: -1.4, open: 'bmqdinner2', full: 'bmldinner2', is: V('Phiếu này: TỐI, hai bát.', 'This ticket: EVENING, two bowls.') },
  { k: 'break3', x: 1.4, open: 'bmqbreak3', full: 'bmlbreak3', is: V('Phiếu này: SÁNG, ba bát.', 'This ticket: MORNING, three bowls.') },
  { k: 'lunch2', x: 4.2, open: 'bmqlunch2', full: 'bmllunch2', is: V('Phiếu này: TRƯA, hai bát.', 'This ticket: NOON, two bowls.') },
];
const BELLS: Told<Meal>[] = [
  { need: 'break3', key: 'rv_s64_to_break3', words: ['厨师', '顿', '早餐'], meant: V('厨师今天做了三顿早餐: BA BỮA SÁNG.', '厨师今天做了三顿早餐: THREE BREAKFASTS.'), said: V('Ba bát cháo sáng lên đường! Phiếu tiếp theo.', 'Three breakfasts are on their way! Next ticket.') },
  { need: 'lunch2', key: 'rv_s64_to_lunch2', words: ['顿', '午餐'], meant: V('请准备两顿午餐: HAI BỮA TRƯA.', '请准备两顿午餐: TWO LUNCHES.'), said: V('Đúng hai bữa trưa! Còn hai phiếu.', 'Two lunches, right! Two tickets left.') },
  { need: 'dinner2', key: 'rv_s64_to_dinner2', words: ['厨房', '顿', '晚餐'], meant: V('厨房要做两顿晚餐: HAI BỮA TỐI.', '厨房要做两顿晚餐: TWO DINNERS.'), said: V('Bếp đỏ lửa cho bữa tối. Còn phiếu cuối.', 'The stove is lit for dinner. One left.') },
  { need: 'lunch3', key: 'rv_s64_to_lunch3', words: ['顿', '午餐'], meant: V('客人要吃三顿午餐: BA BỮA TRƯA.', '客人要吃三顿午餐: THREE LUNCHES.'), said: V('', '') },
];

const ONE: Record<string, Step> = {
  rv_s64a_intro: yard(halves(tell({
    who: 'villager', name: () => COOK, line: () => 'rv_s64_three', next: 'rv_s64a_teach1', watch: ROOM,
    enter: () => { fresh(); show('bmstall', -2.8, -4.2, .95); cook(-.3, -2.6, { r: -.3, mood: 'wave' }); pig(1.7, -2.4, { r: -.4 }); show('bmslips', 4.3, -4.4, .62); place(4.9, .7); },
    text: () => V('Nửa đêm mà quán ăn sáng vẫn mở. “今天我做了三顿早餐！” Phiếu nào cũng ghi giờ của trạm bên kia.', 'It is midnight, and the breakfast stall is open. “今天我做了三顿早餐！” Every order slip shows the other station’s hour.'),
  }))),
  rv_s64a_teach1: yard(teach({
    who: 'sandy', next: 'rv_s64a_signs',
    list: [
      { ch: '餐', word: '早餐', only: PARTS.餐, say: V('Phần trên của 餐 đã có. Viết 食, ăn, ở dưới: 餐, bữa ăn. 早 sớm + 餐: BỮA SÁNG!', 'The top of 餐 is there. Write 食, to eat, under it: 餐, a meal. 早, early + 餐: BREAKFAST!'), does: alone('bmbreakfast') },
      { ch: '午', word: '午餐', say: V('午: mặt trời đứng bóng, giữa trưa. 午 + 餐: BỮA TRƯA!', '午, the sun straight above: noon. 午 + 餐: LUNCH!'), does: alone('bmlunch') },
      { ch: '晚', word: '晚餐', only: PARTS.晚, say: V('日 mặt trời ở bên trái. Viết 免: 晚, tối. 晚 + 餐: BỮA TỐI!', '日, the sun, is on the left. Write 免: 晚, evening. 晚 + 餐: DINNER!'), does: alone('bmdinner') },
      { ch: '顿', word: '顿', only: PARTS.顿, say: V('页 ở bên phải. Viết 屯 bên trái: 顿, đếm BỮA ĂN: 一顿, 两顿!', '页 is on the right. Write 屯 on the left: 顿 counts MEALS: 一顿, 两顿!'), does: alone('bmtreat') },
    ],
    after: V('Sáng, trưa, tối đều có 餐. Đếm mấy bữa thì dùng 顿!', 'Morning, noon and evening all have 餐. To count them, use 顿!'),
  })),
  rv_s64a_signs: yard(impostor({
    who: 'sandy', words: ['早餐', '午餐', '晚餐', '顿', '厨房', '刀', '垃圾'], next: 'rv_s64a_hear1',
    say: V('Chuông rung mạnh quá, biển rơi hết. Tấm nào sai chỗ?', 'The bell rang so hard that the signs fell. Which one is wrong?'),
    after: V('Biển ngay ngắn rồi. Khách bắt đầu gọi món!', 'The signs are straight. The guests begin to order!'),
    rounds: [
      { said: V('Đúng! Mặt trời 12:00 là 午餐. Thêm lượt nữa.', 'Right! The sun at 12:00 is 午餐. Once more.'), stands: [
        { hz: '早餐', under: thing('bmbreakfast', .9), no: V('Mặt trời vừa mọc: 早餐 đúng rồi.', 'The sun is rising: 早餐 is right.'), words: ['早餐'] },
        { hz: '晚餐', under: thing('bmdinner', .9), no: V('Có trăng, 7:00 tối: 晚餐 đúng rồi.', 'A moon at 7:00: 晚餐 is right.'), words: ['晚餐'] },
        { hz: '刀', under: thing('bmlunch', .9), lies: true, truth: '午餐', words: ['刀', '午餐'] },
      ] },
      { said: V('Đúng! Trăng lên rồi: 晚餐. Lượt cuối.', 'Right! The moon is up: 晚餐. Last one.'), stands: [
        { hz: '垃圾', under: thing('bmdinner', .9), lies: true, truth: '晚餐', words: ['垃圾', '晚餐'] },
        { hz: '午餐', under: thing('bmlunch', .9), no: V('Mặt trời đứng bóng: 午餐 đúng rồi.', 'A high sun: 午餐 is right.'), words: ['午餐'] },
        { hz: '一顿饭', under: thing('bmtreat', .9), no: V('Một người mời cả bàn một bữa: 一顿饭 đúng rồi.', 'One meal for the whole table: 一顿饭 is right.'), words: ['顿'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '一顿饭', under: thing('bmtreat', .9), no: V('Cả bàn ăn một bữa: 一顿饭 đúng rồi.', 'One meal for the table: 一顿饭 is right.'), words: ['顿'] },
        { hz: '厨房', under: thing('bmbreakfast', .9), lies: true, truth: '早餐', words: ['厨房', '早餐'] },
        { hz: '午餐', under: thing('bmlunch', .9), no: V('Khay cơm lúc 12:00: 午餐 đúng rồi.', 'A tray at 12:00: 午餐 is right.'), words: ['午餐'] },
      ] },
    ],
  })),
  rv_s64a_hear1: yard(heard(COOK, hearFour({
    row: FOUR_A, calls: CALLS_A, next: 'rv_s64a_ink1', name: () => COOK, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Bác đầu bếp nhắc lại lời khách. Nghe rồi tới đúng hình!', 'The cook repeats what the guests said. Listen, and go to the right picture!'),
    after: V('Tai thính như chuông!', 'Ears as clear as a bell!'),
  }))),
  rv_s64a_ink1: yard(mend({
    who: 'tripitaka', words: ['早餐', '晚餐', '顿'], trace: true, hide: true, next: 'rv_s64a_teach2',
    get only() { return { 餐: PARTS.餐, 晚: PARTS.晚, 顿: PARTS.顿 }; },
    holes: [
      { hz: '早餐', at: 1, caption: V('bữa sáng', 'breakfast'), line: '早餐' },
      { hz: '晚餐', at: 0, caption: V('bữa tối', 'dinner'), line: '晚餐' },
      { hz: '一顿', at: 1, caption: V('một bữa', 'one meal'), line: '顿' },
    ],
    say: i => [V('Dầu mỡ làm nhòe thực đơn! “BỮA SÁNG”: chữ cuối, 餐.', 'Grease has blurred the menu! “BREAKFAST”: the last character, 餐.'), V('“BỮA TỐI”: chữ đầu, 晚.', '“DINNER”: the first character, 晚.'), V('“MỘT BỮA”: chữ cuối, 顿.', '“ONE MEAL”: the last character, 顿.')][i],
    after: V('Thực đơn đọc được rồi. Giờ vào bếp!', 'The menu can be read. Now into the kitchen!'),
  })),
  rv_s64a_teach2: yard(teach({
    who: 'tripitaka', next: 'rv_s64a_read',
    list: [
      { ch: '厅', word: '餐厅', say: V('厂 mái che, 丁 ở trong: 厅, gian lớn. 餐 + 厅: NHÀ HÀNG!', '厂, a shelter, with 丁 inside: 厅, a hall. 餐 + 厅: a RESTAURANT!'), does: alone('bmeatery') },
      { ch: '厨', word: '厨房', only: PARTS.厨, say: V('厂 mái che và 豆 đã có. Viết 寸 bên phải: 厨, bếp. 厨 + 房 phòng: NHÀ BẾP!', '厂, a shelter, and 豆 are there. Write 寸 on the right: 厨. 厨 + 房, a room: the KITCHEN!'), does: alone('bmkitchen') },
      { ch: '师', word: '厨师', say: V('师 bậc thầy, như trong 老师. 厨 + 师: ĐẦU BẾP!', '师, a master, as in 老师. 厨 + 师: a CHEF!'), does: alone('bmchef') },
    ],
    after: V('厨师 đứng trong 厨房, khách ngồi ngoài 餐厅!', 'The 厨师 stands in the 厨房; the guests sit in the 餐厅!'),
  })),
  rv_s64a_read: yard(readTo({
    who: 'sandy', name: V('Phiếu ở quầy', 'Slips on the counter'), label: V('Đọc rồi tới đúng hình', 'Read and go there'), button: V('Đặt ở đây', 'Put it here'), words: ['餐厅', '厨房', '厨师'], row: PLACES, next: 'rv_s64a_hear2',
    say: V('Ba tờ phiếu dính vào nhau. Đọc từng tờ: nó thuộc về hình nào?', 'Three slips stuck together. Read each one: which picture does it belong to?'),
    after: V('Phiếu nào về chỗ nấy!', 'Every slip is back!'),
    notices: [
      { line: 'rv_s64_eatery', words: ['餐厅'], need: 'eatery', meant: LINE_A.eatery, said: V('Đúng: quán mới bên cạnh trường! Tờ tiếp theo.', 'Right: the new place by the school! Next slip.') },
      { line: 'rv_s64_chef', words: ['厨师'], need: 'chef', meant: LINE_A.chef, said: V('Đúng: bác nấu ngon tuyệt! Còn một tờ.', 'Right: he cooks so well! One left.') },
      { line: 'rv_s64_kitchen', words: ['厨房'], need: 'kitchen', meant: LINE_A.kitchen, said: V('', '') },
    ],
  })),
  rv_s64a_hear2: yard(heard(PIG, hearFour({
    row: PLACES, calls: PLACE_CALLS, next: 'rv_s64a_say', name: () => PIG, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Bát Giới kể chuyện ăn uống. Nghe rồi tới đúng hình!', 'Pigsy talks about food. Listen, and go to the right picture!'),
    after: V('Nghe Bát Giới kể mà cũng đói!', 'It makes you hungry just to listen!'),
  }))),
  rv_s64a_say: yard(counted(() => { turnA = 0; }, errands(beside(askA), {
    who: 'wukong', words: ['我', '想', '吃', '早餐', '请', '客人', '顿', '午餐', '厨师', '在', '厨房', '做', '晚餐'], whole: true, next: 'rv_s64a_ink2',
    after: V('Bác đưa bạn cây bút: ghi biển cho quán nào!', 'The cook hands you a pen: write the signs for his stall!'), rounds: ASKS_A,
  }))),
  rv_s64a_ink2: yard(mend({
    who: 'tripitaka', words: ['午餐', '餐厅', '厨房', '厨师'], hide: true, next: 'rv_s64a_bells',
    get only() { return { 厨: PARTS.厨 }; },
    holes: [
      { hz: '午餐', at: 0, caption: V('bữa trưa', 'lunch'), line: '午餐' },
      { hz: '餐厅', at: 1, caption: V('nhà hàng', 'a restaurant'), line: '餐厅' },
      { hz: '厨房', at: 0, caption: V('nhà bếp', 'the kitchen'), line: '厨房' },
      { hz: '厨师', at: 1, caption: V('đầu bếp', 'a chef'), line: '厨师' },
    ],
    say: i => [V('Viết từ trí nhớ! “BỮA TRƯA”: chữ đầu, 午.', 'Write from memory! “LUNCH”: the first character, 午.'), V('“NHÀ HÀNG”: chữ cuối, 厅.', '“RESTAURANT”: the last character, 厅.'), V('“NHÀ BẾP”: chữ đầu, 厨.', '“KITCHEN”: the first character, 厨.'), V('“ĐẦU BẾP”: chữ cuối, 师.', '“CHEF”: the last character, 师.')][i],
    after: V('Biển xong. Giờ nghe chuông và đếm bữa!', 'The signs are done. Now listen for the bells and count the meals!'),
  })),
  rv_s64a_bells: yard(heard(COOK, filling(ORDERS, BELLS, {
    label: V('Nghe rồi chọn đúng phiếu', 'Listen and choose the ticket'), words: ['早餐', '午餐', '晚餐', '顿', '厨师', '厨房'], next: 'rv_s64a_pig', button: V('Phiếu này', 'This ticket'), slip: 'bmcart',
    say: V('Bốn lần gọi món. Nghe kỹ: bữa nào, và mấy bữa!', 'Four orders. Listen: which meal, and how many!'),
    oops: V('Chuông rung nhầm, cả một cái bàn chạy bánh xe lao tới! Nghe lại nhé.', 'The wrong bell, and a whole table rolls in on wheels! Listen again.'),
    after: V('Bốn phiếu vào bếp đúng chỗ. Cái bàn có bánh xe lăn về nhà!', 'All four tickets reach the kitchen. The table on wheels rolls home!'),
  }))),
  rv_s64a_pig: yard(readable(lies({
    words: ['早餐', '午餐', '餐厅', '厨师'], next: 'rv_s64a_end',
    say: V('Lượt hai: Bát Giới giới thiệu quán. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: Pigsy shows you round. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới ăn sáng ba lần, vì phiếu bảo thế.', 'Pigsy eats breakfast three times, because the slips say so.'),
    rounds: [
      { line: lineOf('rv_s64_lunch'), honest: false, words: ['午餐'], no: V('Trăng đang lên, sao mà 午餐!', 'The moon is up, so this is no 午餐!'), scene: () => show('bmdinner', 1.4, .1, .95) },
      { line: lineOf('rv_s64_chef'), honest: true, words: ['厨师'], no: V('Mũ trắng, món ngon: 厨师 nói đúng!', 'A white hat and a fine dish: the 厨师 line is true!'), scene: () => show('bmchef', 1.4, .1, .95) },
      { line: lineOf('rv_s64_breakfast'), honest: true, words: ['早餐'], no: V('Mặt trời mọc, bát còn nguyên: 早餐 nói đúng!', 'A rising sun and a full bowl: the 早餐 line is true!'), scene: () => show('bmbreakfast', 1.4, .1, .95) },
      { line: lineOf('rv_s64_eatery'), honest: false, words: ['餐厅'], no: V('Nồi trên bếp: đây là 厨房, không phải 餐厅!', 'A pot on a stove: this is a 厨房, not a 餐厅!'), scene: () => show('bmkitchen', 1.4, .1, .95) },
    ],
  }))),
  rv_s64a_end: yard({
    who: 'wukong', read: true, apart: true, next: 'rv_s64b_intro', watch: () => ROOM, card: () => wonCard(MEAL_A, g),
    enter: () => { show('bmstall', -2.8, -4, .95); cook(-.2, -2.7, { r: .2, mood: 'cheer' }); pig(1.7, -2.5, { r: -.2, mood: 'cheer' }); place(4.9, .6); tomorrow(...MEAL_A); sfx.win(); },
    say: V('Bữa nào ra bữa nấy rồi! Nhưng khách đang vội. Nghỉ ở đây hay đi tiếp?', 'Every meal has its place! But the guests are in a hurry. Rest here, or go on?'),
  }),
};

// ---- Chapter 64B: Soup in a hurry ---------------------------------------------------------------------------------------------------------
const FOUR_B: Row = {
  tomato: one(0, 'bmtomato', 'Thùng quả đỏ mọng cuống xanh ở chợ: 西红柿.', 'A crate of red fruit with green stalks: 西红柿.', .9),
  fast: one(1, 'bmfast', 'Bánh kẹp, cốc giấy, chồng giấy tờ: 工作忙，吃快餐.', 'A burger, a paper cup and a stack of work: 工作忙，吃快餐.', .9),
  soup: one(2, 'bmsoup', 'Bát canh gà vàng óng bốc khói: 鸡汤.', 'A steaming golden bowl: 鸡汤.', .9),
  mantou: one(3, 'bmmantou', 'Hai cái bánh trắng tròn trong xửng: 馒头.', 'Two round white buns in a steamer: 馒头.', .9),
};
const LINE_B = {
  fast: V('我们平时工作忙，经常吃快餐: hay ăn ĐỒ ĂN NHANH.', '我们平时工作忙，经常吃快餐: we often eat FAST FOOD.'),
  mantou: V('我早餐买了两个热馒头: hai cái MÀN THẦU nóng.', '我早餐买了两个热馒头: two hot STEAMED BUNS.'),
  soup: V('妈妈做了一碗热鸡汤: một bát CANH gà nóng.', '妈妈做了一碗热鸡汤: a bowl of hot chicken SOUP.'),
  tomato: V('妈妈在市场买了一些新鲜的西红柿: CÀ CHUA tươi.', '妈妈在市场买了一些新鲜的西红柿: fresh TOMATOES.'),
  chinese: V('中午我们去吃中餐吧: trưa đi ăn MÓN TRUNG.', '中午我们去吃中餐吧: let’s eat CHINESE FOOD at noon.'),
  snack: V('这里的特色小吃非常便宜: ĐỒ ĂN VẶT ở đây rất rẻ.', '这里的特色小吃非常便宜: the SNACKS here are very cheap.'),
  gourmet: V('我想尝尝当地的美食: nếm thử MÓN NGON địa phương.', '我想尝尝当地的美食: try the local DELICACIES.'),
};
const CALLS_B: Call[] = [
  { need: 'soup', words: ['汤'], short: 'rv_s64_soup', full: 'rv_s64_soup_not', meant: LINE_B.soup },
  { need: 'tomato', words: ['西红柿'], short: 'rv_s64_tomato', full: 'rv_s64_tomato_not', meant: LINE_B.tomato },
  { need: 'mantou', words: ['馒头'], short: 'rv_s64_mantou', full: 'rv_s64_mantou_not', meant: LINE_B.mantou },
  { need: 'fast', words: ['快餐'], short: 'rv_s64_fast', full: 'rv_s64_fast_not', meant: LINE_B.fast },
];
const DISHES: Row = {
  snack: one(0, 'bmsnack', 'Quầy xiên que, bảng giá có 3元: 小吃非常便宜.', 'A stall of skewers, only 3元 each: 小吃非常便宜.', .9),
  spare: spare(1),
  chinese: one(2, 'bmchinese', 'Bàn tròn, sủi cảo, đôi đũa: 中餐.', 'A round table, dumplings and chopsticks: 中餐.', .9),
  gourmet: one(3, 'bmgourmet', 'Bản đồ cắm ghim, món ăn dưới nắp vàng: 当地的美食.', 'A pin on a map, and a dish under a golden cover: 当地的美食.', .9),
};
const DISH_CALLS: Call[] = [
  { need: 'gourmet', words: ['美食'], short: 'rv_s64_gourmet', full: 'rv_s64_gourmet_not', meant: LINE_B.gourmet },
  { need: 'snack', words: ['小吃'], short: 'rv_s64_snack', full: 'rv_s64_snack_not', meant: LINE_B.snack },
  { need: 'chinese', words: ['中餐'], short: 'rv_s64_chinese', full: 'rv_s64_chinese_not', meant: LINE_B.chinese },
];

let turnB = 0;
const askB = (): void => { (turnB === 1 ? pig : cook)(-3.6, .2, { r: .4, mood: turnB === 0 ? 'wave' : '' }); show((['bmfast', 'bmsoup', 'bmsnack'] as const)[turnB] ?? 'bmsnack', 3.6, -.3, .7); };
const doB = acts(() => turnB, ['bmfast', 'bmsoup', 'bmsnack'], 'bmduck');
const actB = (_: string[], right: boolean): void => { doB(right); if (right) turnB++; };
const ASKS_B: Errand[] = [
  { slots: [['我们', '椅子'], ['经常', '从来不'], ['吃快餐', '洗快餐']], want: ['我们', '经常', '吃快餐'], about: ['我们', '经常', '吃', '快餐'], line: lineOf('rv_s64_ask_fast'), does: actB,
    say: V('Bác hỏi sao ai cũng vội. Đáp: CHÚNG TÔI THƯỜNG ĂN ĐỒ ĂN NHANH.', 'The cook asks why everybody hurries. Say: WE OFTEN EAT FAST FOOD.'), said: V('Bác lắc đầu, múc thêm canh. Bát Giới muốn biết có gì.', 'He shakes his head and ladles out more soup. Pigsy asks what there is.'),
    gag: got => told(got.join(''), `${{ 我们: 'Chúng tôi', 椅子: 'Cái ghế' }[got[0]]} ${{ 经常: 'thường', 从来不: 'không bao giờ' }[got[1]]} ${{ 吃快餐: 'ăn đồ ăn nhanh', 洗快餐: 'rửa đồ ăn nhanh' }[got[2]]}.`, `${{ 我们: 'We', 椅子: 'The chairs' }[got[0]]} ${{ 经常: 'often', 从来不: 'never' }[got[1]]} ${{ 吃快餐: 'eat fast food', 洗快餐: 'wash fast food' }[got[2]]}.`, [
      V('Cái ghế há miệng đòi bánh kẹp. CHÚNG TÔI là 我们.', 'The chair opens its mouth for a burger. WE is 我们.'), V('Bác nhìn vết sốt trên má bạn, chẳng tin. THƯỜNG là 经常.', 'The cook sees the sauce on your cheek and doubts it. OFTEN is 经常.'), V('Cái bánh kẹp nổi lềnh bềnh trong chậu xà phòng. ĂN là 吃.', 'The burger floats in soapy water. To EAT is 吃.')], got, ['我们', '经常', '吃快餐']) },
  { slots: [['厨师', '小猫'], ['做了', '丢了'], ['一碗鸡汤', '一张地图']], want: ['厨师', '做了', '一碗鸡汤'], about: ['厨师', '做', '碗', '鸡', '汤'], line: lineOf('rv_s64_ask_soup'), does: actB,
    say: V('Trả lời Bát Giới: ĐẦU BẾP ĐÃ NẤU MỘT BÁT CANH GÀ.', 'Answer Pigsy: THE COOK HAS MADE A BOWL OF CHICKEN SOUP.'), said: V('Bát Giới húp một hơi. Còn món ngoài quầy thì sao?', 'Pigsy drinks it in one go. And what about the stall?'),
    gag: got => told(got.join(''), `${{ 厨师: 'Đầu bếp', 小猫: 'Con mèo con' }[got[0]]} ${{ 做了: 'đã nấu', 丢了: 'đã làm mất' }[got[1]]} ${{ 一碗鸡汤: 'một bát canh gà', 一张地图: 'một tấm bản đồ' }[got[2]]}.`, `${{ 厨师: 'The cook', 小猫: 'The kitten' }[got[0]]} ${{ 做了: 'has made', 丢了: 'has lost' }[got[1]]} ${{ 一碗鸡汤: 'a bowl of chicken soup', 一张地图: 'a map' }[got[2]]}.`, [
      V('Con mèo nêm canh bằng một con cá khô. ĐẦU BẾP là 厨师.', 'The kitten seasons the pot with a dried fish. The COOK is 厨师.'), V('Cả quán chui xuống bàn tìm. NẤU là 做.', 'The whole stall crawls under the tables to look. To MAKE is 做.'), V('Bát Giới nhúng bản đồ vào nồi. CANH GÀ là 鸡汤.', 'Pigsy dips the map in the pot. CHICKEN SOUP is 鸡汤.')], got, ['厨师', '做了', '一碗鸡汤']) },
  { slots: [['这里的', '月亮上的'], ['小吃', '老虎'], ['很便宜', '很害羞']], want: ['这里的', '小吃', '很便宜'], about: ['这里', '小吃', '便宜'], line: lineOf('rv_s64_ask_snack'), does: actB,
    say: V('Mời khách qua đường: ĐỒ ĂN VẶT Ở ĐÂY RẤT RẺ!', 'Call to the people who pass: THE SNACKS HERE ARE CHEAP!'),
    gag: got => told(got.join(''), `${{ 小吃: 'Đồ ăn vặt', 老虎: 'Con hổ' }[got[1]]} ${{ 这里的: 'ở đây', 月亮上的: 'trên mặt trăng' }[got[0]]} ${{ 很便宜: 'rất rẻ', 很害羞: 'rất nhút nhát' }[got[2]]}.`, `${{ 小吃: 'The snacks', 老虎: 'The tigers' }[got[1]]} ${{ 这里的: 'here', 月亮上的: 'on the moon' }[got[0]]} ${{ 很便宜: 'are cheap', 很害羞: 'are shy' }[got[2]]}.`, [
      V('Khách ngước lên trời, tìm cái thang. Ở ĐÂY là 这里.', 'The guests look up and ask for a ladder. HERE is 这里.'), V('Chẳng ai dám mua. ĐỒ ĂN VẶT là 小吃.', 'Nobody dares to buy one. SNACKS are 小吃.'), V('Xiên que đỏ mặt, trốn sau lọ tương. RẺ là 便宜.', 'The skewers blush and hide behind the sauce. CHEAP is 便宜.')], got, ['这里的', '小吃', '很便宜']) },
];

type Tray = 'eggtom' | 'bunsoup' | 'eggsoup' | 'buntom';
const TRAYS: Spot<Tray>[] = [
  { k: 'eggtom', x: -4.2, open: 'bmqeggtom', full: 'bmleggtom', is: V('Khay này: TRỨNG và CÀ CHUA.', 'This tray: EGGS and TOMATOES.') },
  { k: 'bunsoup', x: -1.4, open: 'bmqbunsoup', full: 'bmlbunsoup', is: V('Khay này: MÀN THẦU và CANH.', 'This tray: BUNS and SOUP.') },
  { k: 'eggsoup', x: 1.4, open: 'bmqeggsoup', full: 'bmleggsoup', is: V('Khay này: TRỨNG và CANH.', 'This tray: EGGS and SOUP.') },
  { k: 'buntom', x: 4.2, open: 'bmqbuntom', full: 'bmlbuntom', is: V('Khay này: MÀN THẦU và CÀ CHUA.', 'This tray: BUNS and TOMATOES.') },
];
const CHANGES: Told<Tray>[] = [
  { need: 'bunsoup', key: 'rv_s64_to_bunsoup', words: ['馒头', '汤'], meant: V('我要馒头和汤: MÀN THẦU và CANH.', '我要馒头和汤: BUNS and SOUP.'), said: V('Khay xong! Ơ kìa, khách đổi ý.', 'The tray is ready! Oh, the guest has a new idea.') },
  { need: 'buntom', key: 'rv_s64_to_buntom', words: ['汤', '西红柿', '馒头'], meant: V('不要汤了，换西红柿，馒头还要: bỏ CANH, lấy CÀ CHUA, giữ MÀN THẦU.', '不要汤了，换西红柿，馒头还要: TOMATOES for the SOUP, and keep the BUNS.'), said: V('Chỉ đổi đúng một món! Khách lại nghĩ tiếp.', 'Just one dish changed! The guest thinks again.') },
  { need: 'eggtom', key: 'rv_s64_to_eggtom', words: ['馒头', '西红柿'], meant: V('不要馒头了，换鸡蛋，西红柿还要: bỏ MÀN THẦU, lấy TRỨNG, giữ CÀ CHUA.', '不要馒头了，换鸡蛋，西红柿还要: EGGS for the BUNS, and keep the TOMATOES.'), said: V('Trứng lên khay! Một lần đổi cuối.', 'Eggs on the tray! One last change.') },
  { need: 'eggsoup', key: 'rv_s64_to_eggsoup', words: ['西红柿', '汤'], meant: V('不要西红柿了，换汤，鸡蛋还要: bỏ CÀ CHUA, lấy CANH, giữ TRỨNG.', '不要西红柿了，换汤，鸡蛋还要: SOUP for the TOMATOES, and keep the EGGS.'), said: V('', '') },
];

const TWO: Record<string, Step> = {
  rv_s64b_intro: yard(halves(tell({
    who: 'villager', name: () => PIG, line: () => 'rv_s64_hungry', next: 'rv_s64b_teach1', watch: ROOM,
    enter: () => { fresh(); show('bmstall', -2.8, -4.2, .95); cook(-.3, -2.6, { r: .3 }); pig(1.7, -2.4, { r: -.4, mood: 'angry' }); show('bmsoup', 4.3, -4.4, .6); place(4.9, .7); },
    text: () => V('“快一点儿，我饿了！” Bát Giới gõ bát. Khách đọc món nhanh như gió, lại còn đổi ý giữa chừng.', '“快一点儿，我饿了！” Pigsy bangs his bowl. The guests order as fast as the wind, and change their minds halfway.'),
  })), SMALL),
  rv_s64b_teach1: yard(teach({
    who: 'sandy', next: 'rv_s64b_signs',
    list: [
      { ch: '快', word: '快餐', only: PARTS.快, say: V('忄 trái tim ở bên trái. Viết 夬: 快, nhanh. 快 + 餐: ĐỒ ĂN NHANH!', '忄, the heart, is on the left. Write 夬: 快, quick. 快 + 餐: FAST FOOD!'), does: alone('bmfast') },
      { ch: '馒', word: '馒头', only: PARTS.馒, say: V('饣 đồ ăn và 日 đã có. Viết nốt 罒 và 又: 馒头, bánh MÀN THẦU!', '饣, food, and 日 are there. Write the rest, 罒 and 又: 馒头, a STEAMED BUN!'), does: alone('bmmantou') },
      { ch: '汤', word: '汤', only: PARTS.汤, say: V('氵 nước ở bên trái. Viết phần bên phải: 汤, CANH nóng!', '氵, water, is on the left. Write the right side: 汤, hot SOUP!'), does: alone('bmsoup') },
      { ch: '柿', word: '西红柿', only: PARTS.柿, say: V('木 cây ở bên trái. Viết 市: 柿, quả hồng. 西红柿, quả hồng đỏ từ phương Tây: CÀ CHUA!', '木, a tree, is on the left. Write 市: 柿, a persimmon. 西红柿, the red one from the west: a TOMATO!'), does: alone('bmtomato') },
    ],
    after: V('Màn thầu không có nhân, đừng tìm thịt trong đó!', 'A 馒头 has no filling, so don’t look for meat in it!'),
  }), SMALL),
  rv_s64b_signs: yard(impostor({
    who: 'sandy', words: ['快餐', '馒头', '汤', '西红柿', '刀', '厨房', '垃圾'], next: 'rv_s64b_hear1',
    say: V('Bát Giới chạy vội, xô đổ mấy tấm biển. Tấm nào sai chỗ?', 'Pigsy ran past and knocked the signs over. Which one is wrong?'),
    after: V('Biển đứng lại rồi. Nghe khách gọi món!', 'The signs stand again. Now hear the orders!'),
    rounds: [
      { said: V('Đúng! Bát nước nóng bốc khói là 汤. Thêm lượt nữa.', 'Right! The steaming bowl is 汤. Once more.'), stands: [
        { hz: '厨房', under: thing('bmsoup', .9), lies: true, truth: '汤', words: ['厨房', '汤'] },
        { hz: '馒头', under: thing('bmmantou', .9), no: V('Hai cái bánh trắng: 馒头 đúng rồi.', 'Two white buns: 馒头 is right.'), words: ['馒头'] },
        { hz: '西红柿', under: thing('bmtomato', .9), no: V('Quả đỏ cuống xanh: 西红柿 đúng rồi.', 'Red with green stalks: 西红柿 is right.'), words: ['西红柿'] },
      ] },
      { said: V('Đúng! Bánh trắng trong xửng là 馒头. Lượt cuối.', 'Right! The white buns are 馒头. Last one.'), stands: [
        { hz: '快餐', under: thing('bmfast', .9), no: V('Bánh kẹp và cốc giấy: 快餐 đúng rồi.', 'A burger and a paper cup: 快餐 is right.'), words: ['快餐'] },
        { hz: '汤', under: thing('bmsoup', .9), no: V('Bát canh bốc khói: 汤 đúng rồi.', 'A steaming bowl: 汤 is right.'), words: ['汤'] },
        { hz: '垃圾', under: thing('bmmantou', .9), lies: true, truth: '馒头', words: ['垃圾', '馒头'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '西红柿', under: thing('bmtomato', .9), no: V('Thùng cà chua: 西红柿 đúng rồi.', 'A crate of tomatoes: 西红柿 is right.'), words: ['西红柿'] },
        { hz: '刀', under: thing('bmfast', .9), lies: true, truth: '快餐', words: ['刀', '快餐'] },
        { hz: '馒头', under: thing('bmmantou', .9), no: V('Xửng bánh nóng: 馒头 đúng rồi.', 'A steamer of buns: 馒头 is right.'), words: ['馒头'] },
      ] },
    ],
  }), SMALL),
  rv_s64b_hear1: yard(heard(PIG, hearFour({
    row: FOUR_B, calls: CALLS_B, next: 'rv_s64b_ink1', name: () => PIG, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Bát Giới kể các món mình nhớ. Nghe rồi tới đúng hình!', 'Pigsy lists what he remembers. Listen, and go to the right picture!'),
    after: V('Món nào bạn cũng nghe ra!', 'You caught every dish!'),
  })), SMALL),
  rv_s64b_ink1: yard(mend({
    who: 'tripitaka', words: ['快餐', '馒头', '汤', '西红柿'], trace: true, hide: true, next: 'rv_s64b_teach2',
    get only() { return { 快: PARTS.快, 汤: PARTS.汤, 柿: PARTS.柿 }; },
    holes: [
      { hz: '快餐', at: 0, caption: V('đồ ăn nhanh', 'fast food'), line: '快餐' },
      { hz: '馒头', at: 1, caption: V('bánh màn thầu', 'a steamed bun'), line: '馒头' },
      { hz: '鸡汤', at: 1, caption: V('canh gà', 'chicken soup'), line: '汤' },
      { hz: '西红柿', at: 2, caption: V('cà chua', 'a tomato'), line: '西红柿' },
    ],
    say: i => [V('Canh bắn lên phiếu! “ĐỒ ĂN NHANH”: chữ đầu, 快.', 'Soup has splashed the slips! “FAST FOOD”: the first character, 快.'), V('“MÀN THẦU”: chữ cuối, 头.', '“STEAMED BUN”: the last character, 头.'), V('“CANH gà”: chữ cuối, 汤.', '“Chicken SOUP”: the last character, 汤.'), V('“CÀ CHUA”: chữ cuối, 柿.', '“TOMATO”: the last character, 柿.')][i],
    after: V('Phiếu khô rồi. Giờ xem ngoài phố có gì ngon!', 'The slips are dry. Now see what is good in the street!'),
  }), SMALL),
  rv_s64b_teach2: yard(teach({
    who: 'tripitaka', next: 'rv_s64b_read',
    list: [
      { ch: '中', word: '中餐', say: V('中 là Trung Quốc. 中 + 餐: MÓN TRUNG!', '中 stands for China. 中 + 餐: CHINESE FOOD!'), does: alone('bmchinese') },
      { ch: '吃', word: '小吃', say: V('口 miệng ở bên trái: 吃, ăn. 小 nhỏ + 吃: ĐỒ ĂN VẶT!', '口, a mouth, is on the left: 吃, to eat. 小, small + 吃: a SNACK!'), does: alone('bmsnack') },
      { ch: '美', word: '美食', only: PARTS.美, say: V('羊 con cừu ở trên. Viết 大 to ở dưới: 美, đẹp. 美 + 食 thức ăn: MÓN NGON!', '羊, a sheep, is on top. Write 大, big, below: 美, beautiful. 美 + 食, food: DELICACIES!'), does: alone('bmgourmet') },
    ],
    after: V('小吃 nhỏ và rẻ, 美食 là món ngon đáng nhớ!', '小吃 is small and cheap; 美食 is food worth remembering!'),
  }), SMALL),
  rv_s64b_read: yard(readTo({
    who: 'sandy', name: V('Tờ rơi của khách', 'The guests’ leaflets'), label: V('Đọc rồi tới đúng hình', 'Read and go there'), button: V('Đặt ở đây', 'Put it here'), words: ['中餐', '小吃', '美食'], row: DISHES, next: 'rv_s64b_hear2',
    say: V('Khách bỏ quên ba tờ rơi. Đọc từng tờ: nó thuộc về hình nào?', 'The guests left three leaflets. Read each one: which picture is it for?'),
    after: V('Tờ rơi nào về hình nấy!', 'Every leaflet has its picture!'),
    notices: [
      { line: 'rv_s64_chinese', words: ['中餐'], need: 'chinese', meant: LINE_B.chinese, said: V('Đúng: bàn tròn và đôi đũa! Tiếp theo.', 'Right: the round table with chopsticks! Next.') },
      { line: 'rv_s64_gourmet', words: ['美食'], need: 'gourmet', meant: LINE_B.gourmet, said: V('Đúng: món ngon trên bản đồ! Còn một.', 'Right: the dish on the map! One left.') },
      { line: 'rv_s64_snack', words: ['小吃'], need: 'snack', meant: LINE_B.snack, said: V('', '') },
    ],
  }), SMALL),
  rv_s64b_hear2: yard(heard(COOK, hearFour({
    row: DISHES, calls: DISH_CALLS, next: 'rv_s64b_say', name: () => COOK, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Bác đầu bếp mách chỗ ăn ngon. Nghe rồi tới đúng hình!', 'The cook knows where to eat well. Listen, and go to the right picture!'),
    after: V('Bạn thuộc hết quán ngon rồi!', 'You know all the good places now!'),
  })), SMALL),
  rv_s64b_say: yard(counted(() => { turnB = 0; }, errands(beside(askB), {
    who: 'wukong', words: ['我们', '经常', '吃', '快餐', '厨师', '做', '碗', '鸡', '汤', '这里', '小吃', '便宜'], whole: true, next: 'rv_s64b_ink2',
    after: V('Khách kéo tới đông nghịt. Viết nhanh thực đơn!', 'A crowd arrives. Write the menu, quickly!'), rounds: ASKS_B,
  })), SMALL),
  rv_s64b_ink2: yard(mend({
    who: 'tripitaka', words: ['中餐', '小吃', '美食', '西红柿'], hide: true, next: 'rv_s64b_trays',
    get only() { return { 餐: PARTS.餐, 美: PARTS.美 }; },
    holes: [
      { hz: '中餐', at: 1, caption: V('món Trung', 'Chinese food'), line: '中餐' },
      { hz: '小吃', at: 1, caption: V('đồ ăn vặt', 'snacks'), line: '小吃' },
      { hz: '美食', at: 0, caption: V('món ngon', 'delicacies'), line: '美食' },
      { hz: '西红柿', at: 1, caption: V('cà chua', 'a tomato'), line: '西红柿' },
    ],
    say: i => [V('Viết thực đơn, từ trí nhớ! “MÓN TRUNG”: chữ cuối, 餐.', 'Write the menu from memory! “CHINESE FOOD”: the last character, 餐.'), V('“ĐỒ ĂN VẶT”: chữ cuối, 吃.', '“SNACKS”: the last character, 吃.'), V('“MÓN NGON”: chữ đầu, 美.', '“DELICACIES”: the first character, 美.'), V('“CÀ CHUA”: chữ giữa, 红 đỏ.', '“TOMATO”: the middle character, 红, red.')][i],
    after: V('Thực đơn xong. Giờ xếp khay, coi chừng khách đổi ý!', 'The menu is done. Now the trays, and mind the guest who keeps changing!'),
  }), SMALL),
  rv_s64b_trays: yard(heard(PIG, filling(TRAYS, CHANGES, {
    label: V('Nghe rồi chọn đúng khay', 'Listen and choose the tray'), words: ['馒头', '汤', '西红柿'], next: 'rv_s64b_pig', button: V('Khay này', 'This tray'), slip: 'bmduck',
    say: V('Khách gọi món, rồi đổi ý ba lần. Mỗi lần chỉ đổi MỘT món!', 'The guest orders, then changes three times. Each time only ONE dish changes!'),
    oops: V('Nhầm khay! Mở nắp ra thấy một con vịt cao su. Nghe lại nhé.', 'The wrong tray! Under the cover sits a rubber duck. Listen again.'),
    after: V('Khay đúng rồi! Vịt cao su được về bồn tắm.', 'The tray is right! The rubber duck may go back to its bath.'),
  })), SMALL),
  rv_s64b_pig: yard(readable(lies({
    words: ['馒头', '汤', '小吃', '中餐'], next: 'rv_s64b_end',
    say: V('Lượt hai: Bát Giới đọc thực đơn. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: Pigsy reads the menu. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới gọi “một ít” mỗi món. Bàn oằn cả chân.', 'Pigsy orders “a little” of everything. The table legs bend.'),
    rounds: [
      { line: lineOf('rv_s64_mantou'), honest: true, words: ['馒头'], no: V('Hai cái bánh trắng: 两个馒头 nói đúng!', 'Two white buns: 两个馒头 is true!'), scene: () => show('bmmantou', 1.4, .1, .95) },
      { line: lineOf('rv_s64_snack'), honest: true, words: ['小吃'], no: V('Quầy xiên que 3元: 小吃非常便宜 là đúng!', 'Skewers for 3元: 小吃非常便宜 is true!'), scene: () => show('bmsnack', 1.4, .1, .95) },
      { line: lineOf('rv_s64_soup'), honest: false, words: ['汤'], no: V('Đây là thùng cà chua, làm gì có 汤!', 'That is a crate of tomatoes, with no 汤 at all!'), scene: () => show('bmtomato', 1.4, .1, .95) },
      { line: lineOf('rv_s64_chinese'), honest: false, words: ['中餐'], no: V('Bánh kẹp và cốc giấy không phải 中餐!', 'A burger and a paper cup are no 中餐!'), scene: () => show('bmfast', 1.4, .1, .95) },
    ],
  })), SMALL),
  rv_s64b_end: yard({
    who: 'wukong', read: true, apart: true, next: 'rv_s64c_intro', watch: () => ROOM, card: () => wonCard(MEAL_B, g),
    enter: () => { show('bmlbunsoup', -2.8, -4, .95); cook(-.2, -2.7, { r: .2, mood: 'cheer' }); pig(1.7, -2.5, { r: -.2, mood: 'cheer' }); place(4.9, .6); tomorrow(...MEAL_B); sfx.win(); },
    say: V('Khay đã sẵn sàng! Ăn xong còn phải tính tiền. Nghỉ ở đây hay đi tiếp?', 'The tray is ready! After the meal comes the bill. Rest here, or go on?'),
  }, SMALL),
};

// ---- Chapter 64C: The bill beneath the bowl -----------------------------------------------------------------------------------------------
const FOUR_C: Row = {
  knife: one(0, 'bmknife', 'Bác đầu bếp cầm dao cắt trái cây: 用刀切水果.', 'The cook cuts fruit with a knife: 用刀切水果.', .9),
  bill: one(1, 'bmbill', 'Tờ hóa đơn ¥36 và cái ví: 结账.', 'A bill of ¥36 and a purse: 结账.', .9),
  spare: spare(2),
  roast: one(3, 'bmroast', 'Bánh mì vàng ươm trong lò: 烤面包.', 'Golden bread in the oven: 烤面包.', .9),
};
const LINE_C = {
  roast: V('妈妈今天在家烤了面包: mẹ NƯỚNG bánh mì.', '妈妈今天在家烤了面包: Mum BAKED bread.'),
  knife: V('你用刀切水果的时候要小心: dùng DAO phải cẩn thận.', '你用刀切水果的时候要小心: be careful with the KNIFE.'),
  bill: V('服务员，我们要结账: cho chúng tôi TÍNH TIỀN.', '服务员，我们要结账: we want to PAY THE BILL.'),
  polite: V('大家都是朋友，别这么客气: đừng KHÁCH SÁO.', '大家都是朋友，别这么客气: don’t be so POLITE.'),
  pour: V('请给客人倒一杯热茶: RÓT trà nóng cho khách.', '请给客人倒一杯热茶: POUR the guest hot tea.'),
  trash: V('请把垃圾扔进桶里: bỏ RÁC vào thùng.', '请把垃圾扔进桶里: throw the RUBBISH into the bin.'),
};
const CALLS_C: Call[] = [
  { need: 'bill', words: ['结账'], short: 'rv_s64_bill', full: 'rv_s64_bill_not', meant: LINE_C.bill },
  { need: 'roast', words: ['烤'], short: 'rv_s64_roast', full: 'rv_s64_roast_not', meant: LINE_C.roast },
  { need: 'knife', words: ['刀'], short: 'rv_s64_knife', full: 'rv_s64_knife_not', meant: LINE_C.knife },
];
const TABLES: Row = {
  pour: one(0, 'bmpour', 'Ấm nghiêng, trà chảy vào tách: 倒一杯热茶.', 'The pot tips, and tea runs into the cup: 倒一杯热茶.', .9),
  trash: one(1, 'bmtrash', 'Giấy vụn, vỏ chuối bay vào thùng: 垃圾.', 'Paper and peel fly into the bin: 垃圾.', .9),
  polite: one(2, 'bmpolite', 'Hai người bạn, một người cúi gập cả lưng: 别这么客气.', 'Two friends, and one bows far too low: 别这么客气.', .9),
  spare: spare(3),
};
const TABLE_CALLS: Call[] = [
  { need: 'trash', words: ['垃圾'], short: 'rv_s64_trash', full: 'rv_s64_trash_not', meant: LINE_C.trash },
  { need: 'polite', words: ['客气'], short: 'rv_s64_polite', full: 'rv_s64_polite_not', meant: LINE_C.polite },
  { need: 'pour', words: ['倒'], short: 'rv_s64_pour', full: 'rv_s64_pour_not', meant: LINE_C.pour },
];

let turnC = 0;
const askC = (): void => { (turnC === 1 ? pig : cook)(-3.6, .2, { r: .4, mood: turnC === 0 ? 'wave' : '' }); show((['bmroast', 'bmbill', 'bmpour'] as const)[turnC] ?? 'bmpour', 3.6, -.3, .7); };
const doC = acts(() => turnC, ['bmroast', 'bmbill', 'bmpour'], 'bmduck');
const actC = (_: string[], right: boolean): void => { doC(right); if (right) turnC++; };
const ASKS_C: Errand[] = [
  { slots: [['厨师', '小狗'], ['正在', '不想'], ['烤面包', '烤手机']], want: ['厨师', '正在', '烤面包'], about: ['厨师', '正在', '烤', '面包'], line: lineOf('rv_s64_ask_roast'), does: actC,
    say: V('Mùi thơm bay ra. Báo cho khách: ĐẦU BẾP ĐANG NƯỚNG BÁNH MÌ.', 'Something smells good. Tell the guests: THE COOK IS BAKING BREAD.'), said: V('Khách ngồi lại chờ bánh. Bát Giới đặt tay lên ví.', 'The guests stay for the bread. Pigsy puts a hand on his purse.'),
    gag: got => told(got.join(''), `${{ 厨师: 'Đầu bếp', 小狗: 'Con chó nhỏ' }[got[0]]} ${{ 正在: 'đang', 不想: 'không muốn' }[got[1]]} ${{ 烤面包: 'nướng bánh mì', 烤手机: 'nướng điện thoại' }[got[2]]}.`, `${{ 厨师: 'The cook', 小狗: 'The puppy' }[got[0]]} ${{ 正在: 'is busy', 不想: 'does not want to be' }[got[1]]} ${{ 烤面包: 'baking bread', 烤手机: 'baking a phone' }[got[2]]}.`, [
      V('Con chó đội mũ bếp, đuôi vẫy tung bột mì. ĐẦU BẾP là 厨师.', 'The puppy wears the hat and wags flour everywhere. The COOK is 厨师.'), V('Cái lò tủi thân, tự tắt lửa. ĐANG là 正在.', 'The oven sulks and goes out. IS … NOW is 正在.'), V('Điện thoại kêu “nóng quá” rồi đổ chuông. BÁNH MÌ là 面包.', 'The phone cries “too hot!” and starts to ring. BREAD is 面包.')], got, ['厨师', '正在', '烤面包']) },
  { slots: [['这顿饭', '这条鱼'], ['我来', '小猫来'], ['结账', '睡觉']], want: ['这顿饭', '我来', '结账'], about: ['这', '顿', '饭', '我', '来', '结账'], line: lineOf('rv_s64_ask_bill'), does: actC,
    say: V('Bát Giới tìm mãi không thấy tiền. Nói: BỮA NÀY ĐỂ MÌNH TRẢ TIỀN.', 'Pigsy cannot find his money. Say: I’LL PAY FOR THIS MEAL.'), said: V('Bát Giới ôm chầm lấy bạn. Khách mới ngồi xuống kìa!', 'Pigsy hugs you. And a new guest sits down!'),
    gag: got => told(got.join(''), `${{ 这顿饭: 'Bữa này', 这条鱼: 'Con cá này' }[got[0]]} ${{ 我来: 'để mình', 小猫来: 'để mèo con' }[got[1]]} ${{ 结账: 'trả tiền', 睡觉: 'đi ngủ' }[got[2]]}.`, `${{ 这顿饭: 'This meal', 这条鱼: 'This fish' }[got[0]]}: ${{ 我来: 'I’ll', 小猫来: 'the kitten will' }[got[1]]} ${{ 结账: 'pay the bill', 睡觉: 'go to sleep' }[got[2]]}.`, [
      V('Con cá trong đĩa mở mắt: “Cảm ơn nhé!” BỮA NÀY là 这顿饭.', 'The fish on the plate opens an eye: “Thank you!” THIS MEAL is 这顿饭.'), V('Con mèo trả bằng một cái xương cá. ĐỂ MÌNH là 我来.', 'The kitten pays with a fish bone. I’LL do it is 我来.'), V('Bạn ngủ gục trên hóa đơn, nước miếng chảy dài. TRẢ TIỀN là 结账.', 'You fall asleep on the bill and drool. To PAY is 结账.')], got, ['这顿饭', '我来', '结账']) },
  { slots: [['请给客人', '请给椅子'], ['倒一杯', '画一杯'], ['热茶', '雪']], want: ['请给客人', '倒一杯', '热茶'], about: ['请', '给', '客人', '倒', '热', '茶'], line: lineOf('rv_s64_ask_pour'), does: actC,
    say: V('Nhờ Bát Giới: HÃY RÓT CHO KHÁCH MỘT TÁCH TRÀ NÓNG.', 'Ask Pigsy: PLEASE POUR THE GUEST A CUP OF HOT TEA.'),
    gag: got => told(got.join(''), `${{ 请给客人: 'Hãy vì khách', 请给椅子: 'Hãy vì cái ghế' }[got[0]]} mà ${{ 倒一杯: 'rót một tách', 画一杯: 'vẽ một tách' }[got[1]]} ${{ 热茶: 'trà nóng', 雪: 'tuyết' }[got[2]]}.`, `${{ 请给客人: 'For the guest, please', 请给椅子: 'For the chair, please' }[got[0]]} ${{ 倒一杯: 'pour a cup of', 画一杯: 'draw a cup of' }[got[1]]} ${{ 热茶: 'hot tea', 雪: 'snow' }[got[2]]}.`, [
      V('Cái ghế ướt sũng, vẫn lịch sự im lặng. KHÁCH là 客人.', 'The chair is soaked and says nothing, politely. The GUEST is 客人.'), V('Khách liếm thử bức tranh. RÓT là 倒.', 'The guest licks the drawing. To POUR is 倒.'), V('Khách uống một ngụm, tóc đóng băng. TRÀ là 茶.', 'One sip, and the guest’s hair freezes. TEA is 茶.')], got, ['请给客人', '倒一杯', '热茶']) },
];
const JOBS: Scene[] = [
  { strip: 'bmroast', start: '厨师在厨房□面包。', want: '烤', signs: ['结账', '烤', '客气'], line: 'rv_s64_job_roast', words: ['烤'], about: V('Bánh mì nằm trong lò lửa. Bác đầu bếp đang làm gì với nó?', 'The bread lies in a hot oven. What is the cook doing to it?'), said: V('Đúng: NƯỚNG! Việc thứ hai: khách khát nước.', 'Right: BAKING! Job two: a guest is thirsty.'),
    oops: { 结账: ['bmbill', V('结账 là tính tiền. Bánh còn chưa chín mà đã đòi tiền!', '结账 is to pay. The bread isn’t even done, and you want the money!')], 客气: ['bmpolite', V('客气 là khách sáo. Bác đâu có cúi chào ổ bánh!', '客气 is polite. The cook isn’t bowing to a loaf!')] } },
  { strip: 'bmpour', start: '请给客人□一杯茶。', want: '倒', signs: ['倒', '垃圾', '烤'], line: 'rv_s64_job_pour', words: ['倒'], about: V('Ấm nghiêng về phía cái tách. Chữ nào?', 'The pot tips towards the cup. Which word?'), said: V('Đúng: RÓT! Việc thứ ba: hóa đơn trên bàn.', 'Right: POUR! Job three: the bill on the table.'),
    oops: { 垃圾: ['bmtrash', V('垃圾 là rác. Đừng mời khách uống cái đó!', '垃圾 is rubbish. Don’t offer that to a guest!')], 烤: ['bmroast', V('烤 là nướng. Tách trà nứt đôi trong lò rồi!', '烤 is to bake. The teacup has cracked in the oven!')] } },
  { strip: 'bmbill', start: '吃完了，这顿饭我来□。', want: '结账', signs: ['垃圾', '客气', '结账'], line: 'rv_s64_job_bill', words: ['结账'], about: V('Hóa đơn ¥36, cái ví đã mở. Mình sẽ làm gì?', 'A bill of ¥36, and an open purse. What will you do?'), said: V('Đúng: TÍNH TIỀN! Việc cuối: dọn bàn.', 'Right: PAY! The last job: clear the table.'),
    oops: { 垃圾: ['bmtrash', V('垃圾 là rác. Hóa đơn chưa trả, đừng vứt!', '垃圾 is rubbish. Don’t throw away a bill you haven’t paid!')], 客气: ['bmpolite', V('客气 là khách sáo. Cúi chào mãi thì ai trả tiền?', '客气 is polite. If everyone keeps bowing, who pays?')] } },
  { strip: 'bmtrash', start: '吃完以后，请把□扔进桶里。', want: '垃圾', signs: ['倒', '垃圾', '客气'], line: 'rv_s64_job_trash', words: ['垃圾'], about: V('Giấy vụn và vỏ chuối còn trên bàn. Bỏ cái gì vào thùng?', 'Paper and peel are left over. What goes into the bin?'), said: V('', ''),
    oops: { 倒: ['bmpour', V('倒 là rót, là việc làm, không phải thứ để vứt.', '倒 is to pour: something you do, not something to throw away.')], 客气: ['bmpolite', V('客气 là khách sáo. Phép lịch sự thì đừng vứt vào thùng!', '客气 is polite. Good manners don’t belong in the bin!')] } },
];

const THREE: Record<string, Step> = {
  rv_s64c_intro: yard(halves(tell({
    who: 'villager', name: () => PIG, line: () => 'rv_s64_who', next: 'rv_s64c_teach1', watch: ROOM,
    enter: () => { fresh(); show('bmbill', -2.8, -4.2, .95); cook(-.3, -2.6, { r: .3 }); pig(1.7, -2.4, { r: -.4, mood: 'wave' }); show('bmstall', 4.4, -4.5, .55); place(4.9, .7); },
    text: () => V('Trời hửng sáng, bát đã sạch trơn. “吃完了，谁来结账？” Bát Giới hỏi, mắt nhìn lên trời.', 'The sky turns grey, and the bowls are empty. “吃完了，谁来结账？” asks Pigsy, looking at the clouds.'),
  })), DAWN),
  rv_s64c_teach1: yard(teach({
    who: 'sandy', next: 'rv_s64c_signs',
    list: [
      { ch: '烤', word: '烤', only: PARTS.烤, say: V('火 lửa ở bên trái. Viết 考: 烤, NƯỚNG trên lửa!', '火, fire, is on the left. Write 考: 烤, to BAKE or ROAST!'), does: alone('bmroast') },
      { ch: '刀', word: '刀', say: V('Hai nét, một lưỡi cong: 刀, con DAO. Để bác đầu bếp cầm nhé!', 'Two strokes and a curved blade: 刀, a KNIFE. Leave it to the cook!'), does: alone('bmknife') },
      { ch: '账', word: '结账', only: PARTS.账, say: V('贝 vỏ sò, tiền ngày xưa, ở bên trái. Viết 长: 账, sổ tiền. 结 + 账: TÍNH TIỀN!', '贝, a shell, once used as money, is on the left. Write 长: 账, an account. 结 + 账: to PAY THE BILL!'), does: alone('bmbill') },
    ],
    after: V('Bác 烤 bánh, bác cầm 刀, còn khách thì 结账!', 'The cook 烤 the bread and holds the 刀; the guests 结账!'),
  }), DAWN),
  rv_s64c_signs: yard(impostor({
    who: 'sandy', words: ['烤', '刀', '结账', '客气', '垃圾', '早餐', '汤'], next: 'rv_s64c_hear1',
    say: V('Gió sớm lật mấy tấm biển trên quầy. Tấm nào sai chỗ?', 'The morning wind turns the signs over. Which one is wrong?'),
    after: V('Biển xong rồi. Nghe khách nói gì!', 'The signs are up. Now hear the guests!'),
    rounds: [
      { said: V('Đúng! Hóa đơn và ví tiền là 结账. Thêm lượt nữa.', 'Right! A bill and a purse: 结账. Once more.'), stands: [
        { hz: '刀', under: thing('bmknife', .9), no: V('Bác cầm dao cắt dưa: 刀 đúng rồi.', 'The cook cuts a melon: 刀 is right.'), words: ['刀'] },
        { hz: '早餐', under: thing('bmbill', .9), lies: true, truth: '结账', words: ['早餐', '结账'] },
        { hz: '烤', under: thing('bmroast', .9), no: V('Bánh trong lò lửa: 烤 đúng rồi.', 'Bread in the oven: 烤 is right.'), words: ['烤'] },
      ] },
      { said: V('Đúng! Bánh trong lò là 烤. Lượt cuối.', 'Right! Bread in the oven: 烤. Last one.'), stands: [
        { hz: '结账', under: thing('bmbill', .9), no: V('Tờ hóa đơn ¥36: 结账 đúng rồi.', 'A bill of ¥36: 结账 is right.'), words: ['结账'] },
        { hz: '刀', under: thing('bmknife', .9), no: V('Con dao sáng loáng: 刀 đúng rồi.', 'A shining blade: 刀 is right.'), words: ['刀'] },
        { hz: '汤', under: thing('bmroast', .9), lies: true, truth: '烤', words: ['汤', '烤'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '客气', under: thing('bmknife', .9), lies: true, truth: '刀', words: ['客气', '刀'] },
        { hz: '烤', under: thing('bmroast', .9), no: V('Lò đỏ lửa: 烤 đúng rồi.', 'A hot oven: 烤 is right.'), words: ['烤'] },
        { hz: '结账', under: thing('bmbill', .9), no: V('Ví mở sẵn: 结账 đúng rồi.', 'An open purse: 结账 is right.'), words: ['结账'] },
      ] },
    ],
  }), DAWN),
  rv_s64c_hear1: yard(heard(PIG, hearFour({
    row: FOUR_C, calls: CALLS_C, next: 'rv_s64c_ink1', name: () => PIG, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Khách nói gì, Bát Giới nhắc lại. Nghe rồi tới đúng hình!', 'Pigsy repeats what the guests say. Listen, and go to the right picture!'),
    after: V('Khách nào bạn cũng hiểu!', 'You understand every guest!'),
  })), DAWN),
  rv_s64c_ink1: yard(mend({
    who: 'tripitaka', words: ['烤', '刀', '结账'], trace: true, hide: true, next: 'rv_s64c_teach2',
    get only() { return { 烤: PARTS.烤, 账: PARTS.账 }; },
    holes: [
      { hz: '烤面包', at: 0, caption: V('nướng bánh mì', 'bake bread'), line: '烤' },
      { hz: '小刀', at: 1, caption: V('con dao nhỏ', 'a small knife'), line: '刀' },
      { hz: '结账', at: 1, caption: V('tính tiền', 'pay the bill'), line: '结账' },
    ],
    say: i => [V('Khói lò bám đen bảng giá! “NƯỚNG bánh mì”: chữ đầu, 烤.', 'Smoke has blackened the price board! “BAKE bread”: the first character, 烤.'), V('“Con DAO nhỏ”: chữ cuối, 刀.', '“A small KNIFE”: the last character, 刀.'), V('“TÍNH TIỀN”: chữ cuối, 账.', '“PAY THE BILL”: the last character, 账.')][i],
    after: V('Bảng giá sạch rồi. Giờ tiếp khách!', 'The price board is clean. Now look after the guests!'),
  }), DAWN),
  rv_s64c_teach2: yard(teach({
    who: 'tripitaka', next: 'rv_s64c_read',
    list: [
      { ch: '客', word: '客气', only: PARTS.客, say: V('宀 mái nhà ở trên. Viết 各: 客, khách tới nhà. 客 + 气: KHÁCH SÁO!', '宀, a roof, is on top. Write 各: 客, a guest under your roof. 客 + 气: POLITE!'), does: alone('bmpolite') },
      { ch: '倒', word: '倒', only: PARTS.倒, say: V('亻 người ở bên trái. Viết 到: 倒 dào, nghiêng ấm mà RÓT!', '亻, a person, is on the left. Write 到: 倒 dào, tip the pot and POUR!'), does: alone('bmpour') },
      { ch: '垃', word: '垃圾', only: PARTS.垃, say: V('土 đất ở bên trái. Viết 立: 垃. Đi cùng 圾: RÁC!', '土, earth, is on the left. Write 立: 垃. With 圾 it is RUBBISH!'), does: alone('bmtrash') },
      { ch: '圾', word: '垃圾', only: PARTS.圾, say: V('Cũng 土 ở bên trái. Viết 及: 圾. 垃圾 vào thùng!', '土 on the left again. Write 及: 圾. Into the bin with the 垃圾!'), does: alone('bmtrash') },
    ],
    after: V('Bạn bè thì 别客气: cứ 倒 trà mà uống, xong nhớ dọn 垃圾!', 'Among friends, 别客气: 倒 yourself some tea, and clear the 垃圾 afterwards!'),
  }), DAWN),
  rv_s64c_read: yard(readTo({
    who: 'sandy', name: V('Giấy nhắc trên bàn', 'Notes on the tables'), label: V('Đọc rồi tới đúng hình', 'Read and go there'), button: V('Đặt ở đây', 'Put it here'), words: ['客气', '倒', '垃圾'], row: TABLES, next: 'rv_s64c_hear2',
    say: V('Ba tờ giấy nhắc trên bàn. Đọc từng tờ: nó thuộc về hình nào?', 'Three notes on the tables. Read each one: which picture is it for?'),
    after: V('Bàn nào ra bàn nấy!', 'Every table has its note!'),
    notices: [
      { line: 'rv_s64_polite', words: ['客气'], need: 'polite', meant: LINE_C.polite, said: V('Đúng: bạn bè đừng cúi thấp thế! Tiếp theo.', 'Right: friends needn’t bow like that! Next.') },
      { line: 'rv_s64_pour', words: ['倒'], need: 'pour', meant: LINE_C.pour, said: V('Đúng: trà chảy vào tách! Còn một tờ.', 'Right: tea runs into the cup! One left.') },
      { line: 'rv_s64_trash', words: ['垃圾'], need: 'trash', meant: LINE_C.trash, said: V('', '') },
    ],
  }), DAWN),
  rv_s64c_hear2: yard(heard(COOK, hearFour({
    row: TABLES, calls: TABLE_CALLS, next: 'rv_s64c_say', name: () => COOK, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Bác đầu bếp dặn việc. Nghe rồi tới đúng hình!', 'The cook hands out the jobs. Listen, and go to the right picture!'),
    after: V('Bác giao việc là bạn làm được ngay!', 'He only has to say it once!'),
  })), DAWN),
  rv_s64c_say: yard(counted(() => { turnC = 0; }, errands(beside(askC), {
    who: 'wukong', words: ['厨师', '正在', '烤', '面包', '这', '顿', '饭', '我', '来', '结账', '请', '给', '客人', '倒', '热', '茶'], whole: true, next: 'rv_s64c_ink2',
    after: V('Khách vui, bác cũng vui. Viết biển nhắc cho quán!', 'The guests are happy, and so is the cook. Write the notes for his stall!'), rounds: ASKS_C,
  })), DAWN),
  rv_s64c_ink2: yard(mend({
    who: 'tripitaka', words: ['客气', '倒', '垃圾'], hide: true, next: 'rv_s64c_jobs',
    get only() { return { 客: PARTS.客, 倒: PARTS.倒, 垃: PARTS.垃, 圾: PARTS.圾 }; },
    holes: [
      { hz: '别客气', at: 1, caption: V('đừng khách sáo', 'don’t be so polite'), line: '客气' },
      { hz: '倒茶', at: 0, caption: V('rót trà', 'pour tea'), line: '倒' },
      { hz: '垃圾', at: [0, 1], caption: V('rác', 'rubbish'), line: '垃圾' },
    ],
    say: i => [V('Viết biển nhắc, từ trí nhớ! “Đừng KHÁCH SÁO”: chữ giữa, 客.', 'Write the notes from memory! “Don’t be so POLITE”: the middle character, 客.'), V('“RÓT trà”: chữ đầu, 倒.', '“POUR tea”: the first character, 倒.'), V('“RÁC”: 垃, rồi 圾.', '“RUBBISH”: 垃, then 圾.')][i],
    after: V('Biển nhắc xong. Giờ làm nốt bốn việc cuối ca!', 'The notes are done. Now the last four jobs of the shift!'),
  }), DAWN),
  rv_s64c_jobs: yard(finishing(JOBS, {
    who: 'sandy', name: () => V('Việc cuối ca', 'The last jobs of the shift'), label: V('Chữ nào còn thiếu?', 'Which word is missing?'), words: ['烤', '倒', '结账', '垃圾'], next: 'rv_s64c_pig', ask: V('Chọn chữ còn thiếu!', 'Choose the missing word!'), size: .95, from: .45,
    after: V('Xong hết việc! Lạ chưa, tờ hóa đơn dính chặt vào một cái đĩa sạch.', 'All the jobs are done! How odd: the receipt sticks to a clean plate.'),
  }), DAWN),
  rv_s64c_pig: yard(readable(lies({
    words: ['刀', '结账', '倒', '垃圾'], next: 'rv_s64c_film',
    say: V('Lượt hai: Bát Giới tả lại buổi sáng. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: Pigsy retells the morning. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới bảo mình đã rửa bát. Bát vẫn còn nguyên.', 'Pigsy says he did the dishes. The dishes say otherwise.'),
    rounds: [
      { line: lineOf('rv_s64_pour'), honest: false, words: ['倒'], no: V('Đây là thùng rác, chẳng ai 倒 trà!', 'That is a bin, and nobody pours any tea!'), scene: () => show('bmtrash', 1.4, .1, .95) },
      { line: lineOf('rv_s64_knife'), honest: true, words: ['刀'], no: V('Bác cầm dao cắt trái cây: câu này đúng!', 'The cook cuts fruit with a knife: it is true!'), scene: () => show('bmknife', 1.4, .1, .95) },
      { line: lineOf('rv_s64_trash'), honest: false, words: ['垃圾'], no: V('Đây là hóa đơn và ví, không phải 垃圾!', 'That is a bill and a purse, not 垃圾!'), scene: () => show('bmbill', 1.4, .1, .95) },
      { line: lineOf('rv_s64_bill'), honest: true, words: ['结账'], no: V('Hóa đơn ¥36, ví mở sẵn: 我们要结账 là đúng!', 'A bill of ¥36 and an open purse: 我们要结账 is true!'), scene: () => show('bmbill', 1.4, .1, .95) },
    ],
  })), DAWN),
  rv_s64c_film: yard(halves(tell({
    who: 'villager', name: () => COOK, line: () => 'rv_s64_spring', next: 'rv_s64c_end', watch: ROOM,
    enter: () => { show('bmplate', -2.7, -4.1, 1); cook(-.1, -2.6, { r: -.4, mood: 'wave' }); pig(1.7, -2.4, { r: -.4 }); show('bmslips', 4.4, -4.4, .55); place(4.9, .7); sfx.good(); },
    text: () => V('Hóa đơn tính tiền một hương vị lạ. Bác đầu bếp giật mình: “这个去年春天就不卖了！” Vậy ai vừa gọi món ấy?', 'The receipt charges for a strange flavour. The cook jumps: “这个去年春天就不卖了！” So who has just ordered it?'),
  })), DAWN),
  rv_s64c_end: yard({
    who: 'wukong', read: true, apart: true, next: 'rv_s65a_intro', watch: () => ROOM, card: () => wonCard(MEAL_C, g),
    buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('rv_s64a_intro') }],
    enter: () => { show('bmplate', -2.8, -4, .95); cook(-.2, -2.7, { r: .2, mood: 'cheer' }); pig(1.7, -2.5, { r: -.2, mood: 'cheer' }); place(4.9, .6); tomorrow(...MEAL_C); sfx.win(); later(.6, () => say(lineOf('rv_s64_spring'))); },
    say: V('Hóa đơn đòi tiền một hương vị đã biến mất từ mùa xuân năm ngoái. Hôm khác mình đi tìm hương vị ấy nhé!', 'The receipt charges for a flavour that vanished last spring. Another day we’ll go and look for it!'),
  }, DAWN),
};

for (const [steps, from] of [[ONE, 'rv_s64a_intro'], [TWO, 'rv_s64b_intro'], [THREE, 'rv_s64c_intro']] as const) onMeadow(steps, from, V('Bữa sáng lúc nửa đêm', 'Breakfast at midnight'));
