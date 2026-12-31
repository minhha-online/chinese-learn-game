// Dinner for an Empty Chair (design/stage-35-plan.md): Stage 35, in Land 3 (HSK 3).
// Chapter 35A takes the orders of a chair nobody sits on. Chapter 35B lays its place, and puts the bottles for grown-ups on a high shelf.
// Chapter 35C follows a takeaway label to the kitchen: the voice belongs to the cook, and only what somebody said decides who pays.
import { say, sfx } from '../audio';
import { lineOf } from '../content/content';
import type { Both } from '../game/types';
import { PARTS, wonCard } from '../play/cards';
import { counted, fresh, poof, told } from '../play/feedback';
import { hour, onMeadow, place } from '../play/meadow/life';
import { tomorrow } from '../play/meadow/support';
import { later } from '../play/meadow/timers';
import { mend } from '../play/mend';
import { order as errands, type Errand } from '../play/order';
import { V, g, nextRound, paint, q, solved, to, type Step, type Target } from '../play/play';
import { type Call, type Row, one } from '../play/rows';
import { FOUR } from '../play/views';
import { clearCloth, spread, type Guest, type Thing } from '../world/picnic';
import { burst } from '../world/scene';
import { craft, gaps, impostor, lies, show, teach } from './feast';
import { readTo } from './journey';
import { at, beside, readable } from './lost';
import { put, tell } from './picnic';
import { halves } from './school';
import { ROOM, shine, thing } from './shop';
import { hearFour } from './stop';

/** The new words of the three chapters (20 HSK 3 entries). */
export const DINNER_A = ['菜单', '饿', '饱', '渴', '方便面', '筷子', '勺子'];
export const DINNER_B = ['盘子', '碗', '瓶子', '矿泉水', '饮料', '酒', '啤酒'];
export const DINNER_C = ['鸡', '外卖', '请客', '热情', '做客', '尝'];

const HOST = V('Cô hàng xóm', 'The neighbour'), CHAIR = V('Chiếc ghế trống', 'The empty chair'), TUBE = V('Ống nói', 'The speaking tube'), COOK = V('Cô đầu bếp', 'The cook');
const GOLD = [0xffc23a, 0xfff1cf, 0xff8a2a];

/** In the dining room, in the evening light. */
const room = (s: Step): Step => { const { enter } = s; return at('dining')(Object.assign(s, { enter: () => { hour(.3); enter?.(); } })); };
const host = (x: number, z: number, more: Partial<Guest> = {}): void => put('ma', x, z, more);
const pig = (x: number, z: number, more: Partial<Guest> = {}): void => put('pigsy', x, z, more);
const cook = (x: number, z: number, more: Partial<Guest> = {}): void => put('chef', x, z, more);
/** Shows one thing alone while a character is taught. */
const alone = (what: Thing, size = 1.1) => (): void => { clearCloth(); show(what, 0, -2, size); shine(); };

// ---- Chapter 35A: An invisible order ---------------------------------------------------------------------------------------------------------
const GUESTS: Row = {
  thirsty: one(0, 'dnthirsty', 'Khách này mơ tới một cốc nước: 渴.', 'This guest dreams of a glass of water: 渴.'),
  menu: one(1, 'dnmenu', 'Đây là cuốn thực đơn: 菜单.', 'This is the menu: 菜单.'),
  full: one(2, 'dnfull', 'Khách này đẩy bát cơm ra: 吃饱了.', 'This guest pushes the bowl away: 吃饱了.'),
  hungry: one(3, 'dnhungry', 'Khách này mơ tới bát cơm, bụng réo: 饿.', 'This guest dreams of a bowl of rice, with a growling stomach: 饿.'),
};
const WANTS = {
  menu: V('Câu này là 请给我菜单: xin cuốn THỰC ĐƠN.', 'It says 请给我菜单: the MENU, please.'), hungry: V('Câu này là 我饿了: mình ĐÓI rồi.', 'It says 我饿了: I am HUNGRY.'),
  full: V('Câu này là 我吃饱了: mình ăn NO rồi.', 'It says 我吃饱了: I am FULL.'), thirsty: V('Câu này là 我有点儿渴: mình hơi KHÁT.', 'It says 我有点儿渴: I am a little THIRSTY.'),
};
const GUEST_CALLS: Call[] = [
  { need: 'full', words: ['饱'], short: 'l3s35_full', full: 'l3s35_full_not', meant: WANTS.full },
  { need: 'thirsty', words: ['渴'], short: 'l3s35_thirsty', full: 'l3s35_thirsty_not', meant: WANTS.thirsty },
  { need: 'menu', words: ['菜单'], short: 'l3s35_menu', full: 'l3s35_menu_not', meant: WANTS.menu },
  { need: 'hungry', words: ['饿'], short: 'l3s35_hungry', full: 'l3s35_hungry_not', meant: WANTS.hungry },
];
const TOOLS: Row = {
  chop: one(0, 'dnchop', 'Đây là đôi đũa: 筷子.', 'These are chopsticks: 筷子.'),
  noodles: one(1, 'dnnoodles', 'Đây là cốc mì gói: 方便面.', 'This is a cup of instant noodles: 方便面.'),
  spoon: one(2, 'dnspoon', 'Đây là cái thìa: 勺子.', 'This is a spoon: 勺子.'),
  menu: one(3, 'dnmenu', 'Đây là cuốn thực đơn. Không ai nhắc tới nó.', 'This is the menu. Nobody spoke of it.'),
};
const TOOL_CALLS: Call[] = [
  { need: 'spoon', words: ['勺子'], short: 'l3s35_spoon', full: 'l3s35_spoon_not', meant: V('请给我勺子: xin cái THÌA.', '请给我勺子: a SPOON, please.') },
  { need: 'noodles', words: ['方便面'], short: 'l3s35_noodles', full: 'l3s35_noodles_not', meant: V('我吃方便面: mình ăn MÌ GÓI.', '我吃方便面: I am having INSTANT NOODLES.') },
  { need: 'chop', words: ['筷子'], short: 'l3s35_chopsticks', full: 'l3s35_chopsticks_not', meant: V('请给我筷子: xin đôi ĐŨA.', '请给我筷子: CHOPSTICKS, please.') },
];

let turnA = 0;
const askChair = (): void => { show('dnchair', -3.6, .2, .9); show((['dntube', 'dnnoodles', 'dnbowl'] as const)[turnA] ?? 'dnbowl', 3.6, -.3, .75); };
/** Right: the chair gets what it asked for. Wrong: Pigsy brings something else. */
const chairAct = (_: string[], right: boolean): void => {
  clearCloth(); if (right) host(-1.5, .3, { r: .4, mood: 'cheer' }); else pig(-1.5, .3, { r: .3, mood: 'angry' });
  show(right ? (['dnmenu', 'dnnoodles', 'dnfull'] as const)[turnA] : (['cat', 'dnspoon', 'dnhungry'] as const)[turnA], 1.2, 0, .95); poof(right); if (right) turnA++;
};
const CHAIR_ASKS: Errand[] = [
  { slots: [['别', '请'], ['给我', '给猫'], ['手机', '菜单']], want: ['请', '给我', '菜单'], about: ['请', '给', '菜单'], line: lineOf('l3s35_menu'), does: chairAct,
    say: V('Ống nói đang chờ. Nói thay chiếc ghế: LÀM ƠN CHO MÌNH THỰC ĐƠN!', 'The speaking tube is waiting. Speak for the chair: PLEASE GIVE ME THE MENU!'), said: V('Thực đơn bay ra khỏi ống! Giờ hỏi chiếc ghế xem nó muốn ăn gì.', 'A menu shoots out of the tube! Now ask the chair what it would like.'),
    gag: got => told(got.join(''), `${{ 请: 'Làm ơn', 别: 'Đừng' }[got[0]]} cho ${{ 给我: 'mình', 给猫: 'mèo' }[got[1]]} ${{ 菜单: 'thực đơn', 手机: 'điện thoại' }[got[2]]}.`, `${{ 请: 'Please give', 别: 'Do not give' }[got[0]]} ${{ 给我: 'me', 给猫: 'the cat' }[got[1]]} the ${{ 菜单: 'menu', 手机: 'phone' }[got[2]]}.`, [
      V('Ống nói tự đóng nắp lại. Muốn xin thì bắt đầu bằng 请!', 'The tube shuts its own lid. To ask for something, start with 请!'), V('Con mèo giở từng trang, tìm món cá. CHO MÌNH là 给我.', 'The cat turns the pages, looking for fish. Give ME is 给我.'), V('Bát Giới gọi điện cho cái bếp ngay bên cạnh. THỰC ĐƠN là 菜单.', 'Pigsy rings up the kitchen next door. The MENU is 菜单.')], got, ['请', '给我', '菜单']) },
  { slots: [['你', '猫'], ['想看', '想吃'], ['方便面吗', '本子吗']], want: ['你', '想吃', '方便面吗'], about: ['你', '吃', '方便面'], line: lineOf('l3s35_want_noodles'), does: chairAct,
    say: V('Hỏi chiếc ghế: BẠN MUỐN ĂN MÌ GÓI KHÔNG?', 'Ask the chair: WOULD YOU LIKE INSTANT NOODLES?'), said: V('Chiếc ghế gật gù. Cốc mì cạn sạch, mà không thấy ai ăn! Nói giúp nó một câu.', 'The chair nods. The cup is empty, and nobody was seen eating! Say one more thing for it.'),
    gag: got => told(got.join(''), `${{ 你: 'Bạn', 猫: 'Mèo' }[got[0]]} muốn ${{ 想看: 'xem', 想吃: 'ăn' }[got[1]]} ${{ 方便面吗: 'mì gói', 本子吗: 'quyển vở' }[got[2]]} không?`, `Would ${{ 你: 'you', 猫: 'the cat' }[got[0]]} like to ${{ 想看: 'look at', 想吃: 'eat' }[got[1]]} the ${{ 方便面吗: 'instant noodles', 本子吗: 'notebook' }[got[2]]}?`, [
      V('Con mèo đồng ý ngay. Nhưng chiếc ghế mới đang đói! BẠN là 你.', 'The cat says yes at once. But it is the chair that is hungry! YOU is 你.'), V('Chiếc ghế nhìn cốc mì cho tới khi nguội ngắt. ĂN là 吃.', 'The chair looks at the noodles until they are stone cold. To EAT is 吃.'), V('Bát Giới rắc muối lên quyển vở. MÌ GÓI là 方便面.', 'Pigsy sprinkles salt on a notebook. INSTANT NOODLES are 方便面.')], got, ['你', '想吃', '方便面吗']) },
  { slots: [['我', '桌子'], ['睡', '吃'], ['饱了', '饿了']], want: ['我', '吃', '饱了'], about: ['我', '吃', '饱'], line: lineOf('l3s35_full'), does: chairAct,
    say: V('Bát Giới vẫn bưng thêm cơm. Nói thay chiếc ghế: MÌNH ĂN NO RỒI!', 'Pigsy keeps bringing rice. Speak for the chair: I HAVE EATEN MY FILL!'),
    gag: got => told(got.join(''), `${{ 我: 'Mình', 桌子: 'Cái bàn' }[got[0]]} ${{ 睡: 'ngủ', 吃: 'ăn' }[got[1]]} ${{ 饱了: 'đẫy rồi', 饿了: 'xong lại đói' }[got[2]]}.`, `${{ 我: 'I have', 桌子: 'The table has' }[got[0]]} ${{ 睡: 'slept', 吃: 'eaten' }[got[1]]} ${{ 饱了: 'my fill', 饿了: 'and got hungry' }[got[2]]}.`, [
      V('Bát Giới bón cơm cho cái bàn. MÌNH là 我.', 'Pigsy starts to feed the table. I is 我.'), V('Bát Giới mang ra cái gối. Ở đây mình nói chuyện ĂN: 吃.', 'Pigsy brings a pillow. This is about EATING: 吃.'), V('Nghe thấy ĐÓI, Bát Giới bưng ra thêm ba bát nữa! NO là 饱.', 'Pigsy hears HUNGRY and brings three more bowls! FULL is 饱.')], got, ['我', '吃', '饱了']) },
];

const ONE: Record<string, Step> = {
  l3s35a_intro: room(halves(tell({
    who: 'villager', name: () => CHAIR, line: () => 'l3s35_menu', next: 'l3s35a_teach1', watch: ROOM,
    enter: () => { fresh(); show('dntube', -.75, -3.5, 1); show('dnchair', .75, -3.6, 1.05); host(-2.3, -2.6, { r: .3, mood: 'sad' }); pig(2.3, -2.5, { r: -.3 }); place(4.9, .7); },
    text: () => V('Bàn ăn trong chiếc vali đã mở ra. Cứ mỗi lần cô hàng xóm đếm đĩa, một cái lại trượt đi. Còn chiếc ghế trống thì tự gọi món qua ống nói! Ai từng ngồi ở đó?', 'The table from the suitcase is unpacked. Each time the neighbour counts the plates, one slides away. And the empty chair is ordering dinner through the speaking tube! Who used to sit there?'),
  }))),
  l3s35a_teach1: room(teach({
    who: 'sandy', next: 'l3s35a_read',
    list: [
      { ch: '单', word: '菜单', say: V('菜 là món ăn. Viết 单, tờ kê: 菜单, THỰC ĐƠN!', '菜 is a dish. Write 单, a list: 菜单, the MENU!'), does: alone('dnmenu') },
      { ch: '饿', word: '饿', only: PARTS.饿, say: V('饣 đồ ăn ở bên trái. Viết 我, tôi: tôi cần đồ ăn, ĐÓI!', '饣, food, is on the left. Write 我, I: I need food, HUNGRY!'), does: alone('dnhungry') },
      { ch: '饱', word: '饱', only: PARTS.饱, say: V('Vẫn là 饣. Viết 包, gói đầy: bụng NO căng!', '饣 again. Write 包, to wrap up: a belly that is FULL!'), does: alone('dnfull') },
      { ch: '渴', word: '渴', only: PARTS.渴, say: V('Viết nước 氵: thiếu nước thì KHÁT! Còn 喝, uống, có cái miệng 口.', 'Write water 氵: without it you are THIRSTY! 喝, to drink, has a mouth 口.'), does: alone('dnthirsty') },
    ],
    after: V('菜单 là thực đơn, 饿 là đói, 饱 là no, 渴 là khát.', '菜单 is the menu, 饿 hungry, 饱 full, 渴 thirsty.'),
  })),
  l3s35a_read: room(readTo({
    who: 'sandy', name: V('Phiếu gọi món', 'An order slip'), label: V('Đọc rồi tới đúng chỗ', 'Read and go there'), button: V('Đưa phiếu tới đây', 'Bring the slip here'), words: ['菜单', '饿', '饱', '渴'], row: GUESTS, next: 'l3s35a_hear1',
    say: V('Phiếu gọi món rơi ra từ ống nói. Đọc từng tờ: nó nói về ai, về thứ gì?', 'Order slips drop out of the speaking tube. Read each one: who or what is it about?'),
    after: V('Phiếu nào cũng về đúng chỗ. Ống nói lại ọt ẹt!', 'Every slip is where it belongs. And the tube starts to gurgle again!'),
    notices: [
      { line: 'l3s35_hungry', words: ['饿'], need: 'hungry', meant: WANTS.hungry, said: V('Đúng khách đang đói! Phiếu tiếp theo.', 'The hungry guest! Next slip.') },
      { line: 'l3s35_menu', words: ['菜单'], need: 'menu', meant: WANTS.menu, said: V('Đúng cuốn thực đơn! Phiếu tiếp theo.', 'The menu! Next slip.') },
      { line: 'l3s35_full', words: ['饱'], need: 'full', meant: WANTS.full, said: V('Đúng khách đã no! Còn một phiếu.', 'The guest who is full! One slip left.') },
      { line: 'l3s35_thirsty', words: ['渴'], need: 'thirsty', meant: WANTS.thirsty, said: V('', '') },
    ],
  })),
  l3s35a_hear1: room(hearFour({
    row: GUESTS, calls: GUEST_CALLS, next: 'l3s35a_ink1', name: () => TUBE, stand: () => {},
    label: V('Nghe rồi tìm đúng chỗ', 'Listen and find it'), button: V('Chỗ này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Có tiếng nói trong ống. Đói, khát hay no? Nghe rồi tới đó!', 'There is a voice in the tube. Hungry, thirsty or full? Listen, and go there!'),
    after: V('Đói, khát hay no, bạn đều nghe ra!', 'Hungry, thirsty or full: you heard them all!'),
  })),
  l3s35a_ink1: room(mend({
    who: 'tripitaka', words: ['菜单', '饿', '饱', '渴'], trace: true, hide: true, next: 'l3s35a_teach2',
    get only() { return { 菜: PARTS.菜, 饿: PARTS.饿, 饱: PARTS.饱, 渴: PARTS.渴, 单: [2, 3, 4, 5, 6, 7] }; },
    holes: [
      { hz: '看菜单', at: [1, 2], caption: V('xem thực đơn', 'look at the menu'), line: '菜单' },
      { hz: '我饿了', at: 1, caption: V('mình đói rồi', 'I am hungry'), line: '饿' },
      { hz: '吃饱了', at: 1, caption: V('ăn no rồi', 'I am full'), line: '饱' },
      { hz: '有点儿渴', at: 3, caption: V('hơi khát', 'a little thirsty'), line: '渴' },
    ],
    say: i => [V('Nước canh bắn lên sổ gọi món! “Xem thực đơn”: 菜, rồi 单.', 'Soup has splashed the order book! “Look at the menu”: 菜, then 单.'), V('“Mình đói rồi”: phần 我 của 饿.', '“I am hungry”: the 我 of 饿.'), V('“Ăn no rồi”: phần 包 của 饱.', '“I am full”: the 包 of 饱.'), V('“Hơi khát”: phần nước 氵 của 渴.', '“A little thirsty”: the water 氵 of 渴.')][i],
    after: V('Sổ gọi món đã rõ chữ. Chiếc ghế đòi mì!', 'The order book is clear again. And the chair wants noodles!'),
  })),
  l3s35a_teach2: room(teach({
    who: 'tripitaka', next: 'l3s35a_signs',
    list: [
      { ch: '便', word: '方便面', only: PARTS.便, say: V('Viết người 亻: 方便, tiện cho người. Thêm 面, mì: 方便面, MÌ GÓI!', 'Write a person 亻: 方便, handy for people. Add 面, noodles: 方便面, INSTANT NOODLES!'), does: alone('dnnoodles') },
      { ch: '筷', word: '筷子', only: PARTS.筷, say: V('⺮ tre ở trên. Viết 快, nhanh: gắp cho nhanh bằng ĐŨA!', '⺮, bamboo, is on top. Write 快, quick: quick bits of bamboo, CHOPSTICKS!'), does: alone('dnchop') },
      { ch: '勺', word: '勺子', say: V('Cái muôi có một giọt bên trong: 勺子, cái THÌA!', 'A ladle with one drop in it: 勺子, a SPOON!'), does: alone('dnspoon') },
    ],
    after: V('方便面 là mì gói, 筷子 là đũa, 勺子 là thìa.', '方便面 is instant noodles, 筷子 chopsticks, 勺子 a spoon.'),
  })),
  l3s35a_signs: room(impostor({
    who: 'sandy', words: ['方便面', '筷子', '勺子', '菜单'], next: 'l3s35a_hear2',
    say: V('Ngăn tủ nào cũng có nhãn, mà một nhãn dán nhầm. Nhãn nào?', 'Every drawer has a label, and one is on the wrong drawer. Which?'),
    after: V('Nhãn đúng hết! Giờ nghe chiếc ghế gọi món.', 'All the labels are right! Now listen to what the chair orders.'),
    rounds: [
      { said: V('Đúng! Đôi đũa là 筷子. Thêm lượt nữa.', 'Right! Chopsticks are 筷子. Once more.'), stands: [
        { hz: '勺子', under: thing('dnchop', .95), lies: true, truth: '筷子', words: ['勺子', '筷子'] },
        { hz: '方便面', under: thing('dnnoodles', .95), no: V('Mì trong cốc giấy: 方便面 đúng rồi.', 'Noodles in a paper cup: 方便面 is right.'), words: ['方便面'] },
        { hz: '菜单', under: thing('dnmenu', .95), no: V('Cuốn sổ có hình món ăn: 菜单 đúng rồi.', 'A book with pictures of dishes: 菜单 is right.'), words: ['菜单'] },
      ] },
      { said: V('Đúng! Mì gói là 方便面. Lượt cuối.', 'Right! Instant noodles are 方便面. Last one.'), stands: [
        { hz: '筷子', under: thing('dnchop', .95), no: V('Hai cái que dài: 筷子 đúng rồi.', 'Two long sticks: 筷子 is right.'), words: ['筷子'] },
        { hz: '勺子', under: thing('dnspoon', .95), no: V('Một đầu tròn để múc: 勺子 đúng rồi.', 'A round end to scoop with: 勺子 is right.'), words: ['勺子'] },
        { hz: '米饭', under: thing('dnnoodles', .95), lies: true, truth: '方便面', words: ['方便面'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '方便面', under: thing('dnnoodles', .95), no: V('Mì trong cốc giấy: 方便面 đúng rồi.', 'Noodles in a paper cup: 方便面 is right.'), words: ['方便面'] },
        { hz: '筷子', under: thing('dnspoon', .95), lies: true, truth: '勺子', words: ['筷子', '勺子'] },
        { hz: '菜单', under: thing('dnmenu', .95), no: V('Cuốn sổ có hình món ăn: 菜单 đúng rồi.', 'A book with pictures of dishes: 菜单 is right.'), words: ['菜单'] },
      ] },
    ],
  })),
  l3s35a_hear2: room(hearFour({
    row: TOOLS, calls: TOOL_CALLS, next: 'l3s35a_say', name: () => CHAIR, stand: () => {},
    label: V('Nghe rồi lấy đúng thứ', 'Listen and fetch it'), button: V('Lấy thứ này', 'Take this one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Chiếc ghế gõ xuống sàn đòi đồ. Nghe rồi tới đúng thứ nó cần!', 'The chair raps on the floor for something. Listen, and go to what it needs!'),
    after: V('Mì đây, đũa đây, thìa đây! Chiếc ghế ngồi im chờ.', 'Noodles, chopsticks, a spoon! The chair waits quietly.'),
  })),
  l3s35a_say: room(counted(() => { turnA = 0; }, errands(beside(askChair), {
    who: 'wukong', words: ['请', '给', '菜单', '你', '吃', '方便面', '我', '饱'], whole: true, next: 'l3s35a_ink2',
    after: V('Bát cơm thừa tự trượt về đầu bàn bên kia. Chiếc ghế no rồi!', 'The extra bowl slides back along the table by itself. The chair has had enough!'), rounds: CHAIR_ASKS,
  }))),
  l3s35a_ink2: room(mend({
    who: 'tripitaka', words: ['方便面', '筷子', '勺子'], hide: true, next: 'l3s35a_pig',
    get only() { return { 便: PARTS.便, 筷: PARTS.筷, ...gaps({ 方: [2, 3], 面: [3, 4, 5, 6, 7, 8] }) }; },
    holes: [
      { hz: '方便面', at: [0, 1, 2], caption: V('mì gói', 'instant noodles'), line: '方便面' },
      { hz: '要筷子', at: [1, 2], caption: V('cần đũa', 'chopsticks, please'), line: '筷子' },
      { hz: '要勺子', at: [1, 2], caption: V('cần thìa', 'a spoon, please'), line: '勺子' },
    ],
    say: i => [V('Ghi thêm vào thực đơn, từ trí nhớ! “Mì gói”: 方, 便, rồi 面.', 'Add it to the menu, from memory! “Instant noodles”: 方, 便, then 面.'), V('“Cần đũa”: 筷, rồi 子.', '“Chopsticks, please”: 筷, then 子.'), V('“Cần thìa”: 勺, rồi 子.', '“A spoon, please”: 勺, then 子.')][i],
    after: V('Thực đơn đã ghi đủ. Ống nói im bặt!', 'The menu is complete. And the tube has gone quiet!'),
  })),
  l3s35a_pig: room(readable(lies({
    words: ['饿', '筷子', '饱', '方便面'], next: 'l3s35a_end',
    say: V('Lượt hai: đổi vai, Bát Giới làm bồi bàn. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: the parts change, and Pigsy is the waiter. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới bị trừ lương, vì đã ăn mất món phải bưng.', 'Pigsy loses his wages: he ate what he was carrying.'),
    rounds: [
      { line: lineOf('l3s35_hungry'), honest: true, words: ['饿'], no: V('Khách này mơ tới bát cơm, bụng réo: 我饿了 là đúng!', 'This guest dreams of rice, with a growling stomach: 我饿了 is true!'), scene: () => show('dnhungry', 1.4, .1) },
      { line: lineOf('l3s35_is_chopsticks'), honest: false, words: ['筷子'], no: V('Đây là cái thìa: không phải 筷子!', 'This is a spoon: it is no 筷子!'), scene: () => show('dnspoon', 1.4, .1) },
      { line: lineOf('l3s35_full'), honest: false, words: ['饱'], no: V('Khách này đang khát, chưa ăn gì cả: 吃饱了 là sai!', 'This guest is thirsty, and has not eaten at all: 吃饱了 is wrong!'), scene: () => show('dnthirsty', 1.4, .1) },
      { line: lineOf('l3s35_is_noodles'), honest: true, words: ['方便面'], no: V('Mì trong cốc giấy đây mà: 这是方便面 là đúng!', 'Here are noodles in a paper cup: 这是方便面 is true!'), scene: () => show('dnnoodles', 1.4, .1) },
    ],
  }))),
  l3s35a_end: room({
    who: 'wukong', read: true, apart: true, next: 'l3s35b_intro', watch: () => ROOM, card: () => wonCard(DINNER_A, g),
    enter: () => { show('dnmenu', -3.1, -3.6, .95); show('dnchair', 0, -3.9, .95); host(-1.4, -2.5, { r: .3, mood: 'cheer' }); pig(1.6, -2.5, { r: -.3, mood: 'cheer' }); place(4.9, .6); tomorrow(...DINNER_A); sfx.win(); },
    say: V('Thực đơn đã ghi đủ món. Nhưng chỗ ngồi của vị khách vẫn chưa có đĩa! Nghỉ ở đây hay dọn bàn tiếp?', 'The menu is filled in. But the guest’s place still has no plate! Rest here, or go on and lay the table?'),
  }),
};

// ---- Chapter 35B: Glass or bowl -----------------------------------------------------------------------------------------------------------------
const TABLE: Row = {
  bowl: one(0, 'dnbowl', 'Đây là một bát cơm: 一碗饭.', 'This is a bowl of rice: 一碗饭.'),
  vase: one(1, 'dnvase', 'Cái chai này cắm hoa: 瓶子里有花.', 'This bottle has flowers in it: 瓶子里有花.', .9),
  water: one(2, 'dnwater', 'Chai này có hình núi và suối: 矿泉水.', 'A mountain and a spring on the label: 矿泉水.', .95),
  plate: one(3, 'dnplate', 'Đây là cái đĩa: 盘子.', 'This is a plate: 盘子.'),
};
const ON_TABLE = {
  plate: V('Câu này là 盘子在桌子上: cái ĐĨA ở trên bàn.', 'It says 盘子在桌子上: the PLATE is on the table.'), bowl: V('Câu này là 我要一碗饭: một BÁT cơm.', 'It says 我要一碗饭: a BOWL of rice.'),
  vase: V('Câu này là 瓶子里有花: trong CHAI có HOA.', 'It says 瓶子里有花: there are FLOWERS in the BOTTLE.'), water: V('Câu này là 我要矿泉水: xin NƯỚC KHOÁNG.', 'It says 我要矿泉水: MINERAL WATER, please.'),
};
const TABLE_CALLS: Call[] = [
  { need: 'water', words: ['矿泉水'], short: 'l3s35_water', full: 'l3s35_water_not', meant: ON_TABLE.water },
  { need: 'plate', words: ['盘子'], short: 'l3s35_plate', full: 'l3s35_plate_not', meant: ON_TABLE.plate },
  { need: 'vase', words: ['瓶子'], short: 'l3s35_flowers', full: 'l3s35_flowers_not', meant: ON_TABLE.vase },
  { need: 'bowl', words: ['碗'], short: 'l3s35_bowl', full: 'l3s35_bowl_not', meant: ON_TABLE.bowl },
];
const BAR: Row = {
  beer: one(0, 'dnbeer', 'Cốc này đầy bọt: 啤酒.', 'A mug with a head of foam: 啤酒.'),
  plate: one(1, 'dnplate', 'Đây là cái đĩa. Không ai nhắc tới nó.', 'This is a plate. Nobody spoke of it.'),
  drinks: one(2, 'dndrinks', 'Ba cốc nước ngọt đủ màu: 饮料.', 'Three soft drinks, each of another colour: 饮料.'),
  nowine: one(3, 'dnnowine', 'Khách này từ chối vò rượu: 不喝酒.', 'This guest says no to the wine jar: 不喝酒.'),
};
const BAR_CALLS: Call[] = [
  { need: 'nowine', words: ['酒'], short: 'l3s35_no_wine', full: 'l3s35_no_wine_not', meant: V('我不喝酒: mình KHÔNG uống RƯỢU.', '我不喝酒: I do NOT drink ALCOHOL.') },
  { need: 'drinks', words: ['饮料'], short: 'l3s35_drink', full: 'l3s35_drink_not', meant: V('你喝什么饮料: bạn uống ĐỒ UỐNG gì?', '你喝什么饮料: which DRINK would you like?') },
  { need: 'beer', words: ['啤酒'], short: 'l3s35_beer', full: 'l3s35_beer_not', meant: V('这是啤酒: đây là BIA.', '这是啤酒: this is BEER.') },
];

let turnB = 0;
const askTable = (): void => { host(-3.5, .2, { r: .4, mood: turnB === 1 ? 'wave' : '' }); show((['dnplate', 'dndrinks', 'dnkids'] as const)[turnB] ?? 'dnkids', 3.6, -.3, .72); };
const tableAct = (_: string[], right: boolean): void => {
  clearCloth(); if (right) host(-1.5, .3, { r: .4, mood: 'cheer' }); else pig(-1.5, .3, { r: .3, mood: 'angry' });
  show(right ? (['dnbowl', 'dndrinks', 'dnkids'] as const)[turnB] : (['cat', 'dnvase', 'dnringing'] as const)[turnB], 1.2, 0, .9); poof(right); if (right) turnB++;
};
const TABLE_ASKS: Errand[] = [
  { slots: [['猫', '我'], ['要', '不要'], ['一个盘子', '一碗饭']], want: ['我', '要', '一碗饭'], about: ['我', '要', '碗'], line: lineOf('l3s35_bowl'), does: tableAct,
    say: V('Chỗ ngồi của vị khách còn thiếu cơm. Gọi xuống bếp: MÌNH MUỐN MỘT BÁT CƠM!', 'The guest’s place still has no rice. Call to the kitchen: I WOULD LIKE A BOWL OF RICE!'), said: V('Một bát cơm nóng hổi! Giờ hỏi khách uống gì.', 'A steaming bowl! Now ask the guest about a drink.'),
    gag: got => told(got.join(''), `${{ 猫: 'Mèo', 我: 'Mình' }[got[0]]} ${{ 要: 'muốn', 不要: 'không cần' }[got[1]]} ${{ 一个盘子: 'một cái đĩa', 一碗饭: 'một bát cơm' }[got[2]]}.`, `${{ 猫: 'The cat', 我: 'I' }[got[0]]} ${{ 要: 'would like', 不要: 'would not like' }[got[1]]} ${{ 一个盘子: 'a plate', 一碗饭: 'a bowl of rice' }[got[2]]}.`, [
      V('Con mèo ngồi luôn vào bát. MÌNH là 我.', 'The cat sits down in the bowl. I is 我.'), V('Bếp đóng cửa sổ lại. MUỐN là 要, không có 不!', 'The kitchen shuts its hatch. To WANT is 要, without 不!'), V('Một cái đĩa trống trơn, rồi nó cũng trượt đi mất! BÁT cơm là 一碗饭.', 'An empty plate, and off it slides! A BOWL of rice is 一碗饭.')], got, ['我', '要', '一碗饭']) },
  { slots: [['你', '桌子'], ['洗', '喝'], ['什么饮料', '什么衣服']], want: ['你', '喝', '什么饮料'], about: ['你', '喝', '饮料'], line: lineOf('l3s35_drink'), does: tableAct,
    say: V('Hỏi vị khách vô hình: BẠN UỐNG ĐỒ UỐNG GÌ?', 'Ask the guest nobody sees: WHAT WOULD YOU LIKE TO DRINK?'), said: V('Ống hút tự khuấy: nước cam! Mà Bát Giới lại rót bia cho trẻ con kìa.', 'A straw starts to stir by itself: orange juice! But look, Pigsy is pouring beer for the children.'),
    gag: got => told(got.join(''), `${{ 你: 'Bạn', 桌子: 'Cái bàn' }[got[0]]} ${{ 洗: 'giặt rửa', 喝: 'uống' }[got[1]]} ${{ 什么饮料: 'đồ uống', 什么衣服: 'quần áo' }[got[2]]} gì?`, `What ${{ 什么饮料: 'drink', 什么衣服: 'clothes' }[got[2]]} ${{ 你: 'do you', 桌子: 'does the table' }[got[0]]} ${{ 洗: 'wash', 喝: 'drink' }[got[1]]}?`, [
      V('Bát Giới rót nước lên bàn và chờ nó trả lời. BẠN là 你.', 'Pigsy pours juice on the table and waits for its answer. YOU is 你.'), V('Bát Giới đổ xà phòng vào cốc: bong bóng khắp phòng! UỐNG là 喝.', 'Pigsy puts soap in the glasses: bubbles everywhere! To DRINK is 喝.'), V('Bát Giới bưng ra một cái áo ướt. ĐỒ UỐNG là 饮料.', 'Pigsy serves a wet shirt. A DRINK is 饮料.')], got, ['你', '喝', '什么饮料']) },
  { slots: [['椅子', '孩子'], ['不喝', '喝'], ['水', '酒']], want: ['孩子', '不喝', '酒'], about: ['孩子', '不', '酒'], line: lineOf('l3s35_kids'), does: tableAct,
    say: V('Ngăn Bát Giới lại! Nói: TRẺ CON KHÔNG UỐNG RƯỢU!', 'Stop Pigsy! Say: CHILDREN DO NOT DRINK ALCOHOL!'),
    gag: got => told(got.join(''), `${{ 椅子: 'Cái ghế', 孩子: 'Trẻ con' }[got[0]]} ${{ 不喝: 'không uống', 喝: 'uống' }[got[1]]} ${{ 水: 'nước', 酒: 'rượu' }[got[2]]}.`, `${{ 椅子: 'Chairs', 孩子: 'Children' }[got[0]]} ${{ 不喝: 'do not drink', 喝: 'drink' }[got[1]]} ${{ 水: 'water', 酒: 'alcohol' }[got[2]]}.`, [
      V('Chiếc ghế trống hơi tự ái. TRẺ CON là 孩子.', 'The empty chair is a little hurt. CHILDREN are 孩子.'), V('Cả bàn hốt hoảng, cái cốc kêu ầm lên! KHÔNG uống là 不喝.', 'The whole table gasps, and the glass rings out! Do NOT drink is 不喝.'), V('Bọn trẻ kêu khát. Nước thì được uống chứ! RƯỢU là 酒.', 'The children are thirsty. Water is quite all right! ALCOHOL is 酒.')], got, ['孩子', '不喝', '酒']) },
];

/** Four bottles that look the same: only the label says who may have them. shelf: for grown-ups. */
const BOTTLES: { what: Thing; zh: string; shelf: boolean; is: Both }[] = [
  { what: 'dnlbeer', zh: '啤酒', shelf: true, is: V('bia', 'beer') }, { what: 'dnlwater', zh: '矿泉水', shelf: false, is: V('nước khoáng', 'mineral water') },
  { what: 'dnldrink', zh: '饮料', shelf: false, is: V('nước ngọt', 'a soft drink') }, { what: 'dnlwine', zh: '酒', shelf: true, is: V('rượu', 'alcohol') },
];
/** The neighbour sorts the sealed bottles: what holds alcohol goes on the high shelf. After a mix-up the empty glass rings until the bottle stands where it belongs. */
const shelfStep = (): Step => {
  let r = 0, still = false, rings = false;
  const lay = (): void => { clearCloth(); show('dnadult', -3.7, -.2, .95); show('dnkids', 3.7, -.2, .9); if (r < BOTTLES.length) show(BOTTLES[r].what, 0, -.5, .95); show(rings ? 'dnringing' : 'dnglass', 1.7, .9, .8); host(-1.75, -1, { r: .3, mood: rings ? 'sad' : 'wave' }); };
  const choose = (shelf: boolean, x: number): void => {
    const b = BOTTLES[r];
    if (shelf !== b.shelf) {
      rings = true; lay(); sfx.thud(); q.msg = b.shelf ? V(`Reng! Cái cốc rỗng kêu ầm lên. Nhãn ghi ${b.zh}: ${b.is.vi}, không để cho trẻ con!`, `Ring! The empty glass makes a racket. The label says ${b.zh}: ${b.is.en}, not for the children!`) : V(`Reng! Cái cốc rỗng kêu ầm lên. Nhãn ghi ${b.zh}: ${b.is.vi}, trẻ con uống được mà!`, `Ring! The empty glass makes a racket. The label says ${b.zh}: ${b.is.en}, that is fine for the children!`); paint(); return;
    }
    rings = false; burst(x, 1.8, .2, 30, GOLD);
    if (r === BOTTLES.length - 1) { spread.delete(b.what); if (spread.delete('dnringing')) show('dnglass', 1.7, .9, .8); solved(lineOf('l3s35_kids')); return; }
    say(b.zh);
    still = true; nextRound(V('Đúng chỗ! Cái cốc im lặng. Chai tiếp theo.', 'That is its place! The glass keeps still. Next bottle.')); q.t = -1.6; spread.delete(b.what); if (spread.delete('dnringing')) show('dnglass', 1.7, .9, .8);
    later(1.6, () => { still = false; r++; lay(); place(0, 5.2); q.look = 0; paint(); });
  };
  return {
    who: 'villager', name: () => HOST, label: V('Đọc nhãn rồi xếp chai', 'Read the label, sort the bottle'), next: 'l3s35b_pig', apart: true, watch: () => FOUR, at: () => ({ x: 0, z: 1 }),
    say: V('Chai nào cũng giống nhau và còn niêm phong. Đọc nhãn: đồ có cồn cất lên kệ cao, còn lại để ở bàn trẻ con!', 'The bottles all look the same, and all are sealed. Read the label: alcohol goes on the high shelf, the rest on the children’s table!'),
    after: V('Kệ của người lớn đã khóa. Trên bàn chỉ còn nước lành!', 'The grown-ups’ shelf is locked. Only good clean drinks are left on the table!'),
    enter: () => { r = 0; still = false; rings = false; place(0, 5.2); q.look = 0; lay(); },
    go: () => still ? [] : [
      { x: -3.7, z: 1.2, reach: 1.3, y: 3.5, id: 'shelf', button: V('Cất lên kệ cao', 'Onto the high shelf'), poor: !BOTTLES[r].shelf, act: () => choose(true, -3.7) },
      { x: 3.7, z: 1.2, reach: 1.3, y: 3, id: 'table', button: V('Để ở bàn trẻ con', 'Onto the children’s table'), poor: BOTTLES[r].shelf, act: () => choose(false, 3.7) },
    ] as Target[],
  };
};

const TWO: Record<string, Step> = {
  l3s35b_intro: room(halves(tell({
    who: 'villager', name: () => TUBE, line: () => 'l3s35_drink', next: 'l3s35b_teach1', watch: ROOM,
    enter: () => { fresh(); show('dnchair', 0, -3.7, 1); show('dnglass', 3, -3.4, 1.1); host(-1.9, -2.6, { r: .3 }); pig(1.5, -2.5, { r: -.3, mood: 'wave' }); place(4.9, .7); },
    text: () => V('Trước chiếc ghế chỉ có một cái cốc rỗng. Cứ để nhầm thứ gì cạnh nó là nó kêu reng reng! Bát Giới định rót canh vào chai và bày cơm lên cốc.', 'There is only an empty glass before the chair. Put the wrong thing beside it, and it rings! Pigsy is about to pour soup into a bottle and heap rice on a glass.'),
  }))),
  l3s35b_teach1: room(teach({
    who: 'sandy', next: 'l3s35b_read',
    list: [
      { ch: '盘', word: '盘子', only: PARTS.盘, say: V('Viết 皿, cái đồ đựng, ở dưới: 盘子, cái ĐĨA!', 'Write 皿, a dish, at the bottom: 盘子, a PLATE!'), does: alone('dnplate') },
      { ch: '碗', word: '碗', only: PARTS.碗, say: V('Viết đá 石 ở bên trái, vì xưa làm bằng đá: 碗, cái BÁT!', 'Write stone 石 on the left, what they once were made of: 碗, a BOWL!'), does: alone('dnbowl') },
      { ch: '瓶', word: '瓶子', only: PARTS.瓶, say: V('Viết 瓦, đồ gốm, ở bên phải: 瓶子, cái CHAI!', 'Write 瓦, pottery, on the right: 瓶子, a BOTTLE!'), does: alone('dnvase', 1) },
      { ch: '矿', word: '矿泉水', only: PARTS.矿, say: V('石 đá ở bên trái. Viết 广: 矿, mỏ đá. Nước suối từ đá: 矿泉水, NƯỚC KHOÁNG!', '石, stone, is on the left. Write 广: 矿, a mine. Spring water out of the rock: 矿泉水, MINERAL WATER!'), does: alone('dnwater') },
    ],
    after: V('盘子 là đĩa, 碗 là bát, 瓶子 là chai, 矿泉水 là nước khoáng.', '盘子 is a plate, 碗 a bowl, 瓶子 a bottle, 矿泉水 mineral water.'),
  })),
  l3s35b_read: room(readTo({
    who: 'sandy', name: V('Giấy xếp bàn', 'A note for the table'), label: V('Đọc rồi tới đúng chỗ', 'Read and go there'), button: V('Đặt giấy ở đây', 'Put the note here'), words: ['盘子', '碗', '瓶子', '矿泉水'], row: TABLE, next: 'l3s35b_hear1',
    say: V('Cô hàng xóm viết giấy cho từng món đồ. Đọc rồi đặt vào đúng chỗ!', 'The neighbour wrote a note for everything on the table. Read it, and put it where it belongs!'),
    after: V('Đĩa ra đĩa, bát ra bát! Giờ tới lượt nghe.', 'A plate is a plate and a bowl is a bowl! Now listen.'),
    notices: [
      { line: 'l3s35_bowl', words: ['碗'], need: 'bowl', meant: ON_TABLE.bowl, said: V('Đúng bát cơm! Tờ tiếp theo.', 'The bowl of rice! Next note.') },
      { line: 'l3s35_flowers', words: ['瓶子'], need: 'vase', meant: ON_TABLE.vase, said: V('Đúng cái chai cắm hoa! Tờ tiếp theo.', 'The bottle with the flowers! Next note.') },
      { line: 'l3s35_plate', words: ['盘子'], need: 'plate', meant: ON_TABLE.plate, said: V('Đúng cái đĩa! Còn một tờ.', 'The plate! One left.') },
      { line: 'l3s35_water', words: ['矿泉水'], need: 'water', meant: ON_TABLE.water, said: V('', '') },
    ],
  })),
  l3s35b_hear1: room(hearFour({
    row: TABLE, calls: TABLE_CALLS, next: 'l3s35b_ink1', name: () => TUBE, stand: () => {},
    label: V('Nghe rồi tìm đúng thứ', 'Listen and find it'), button: V('Thứ này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Ống nói đọc từng thứ trên bàn. Nghe rồi tới đó!', 'The tube names one thing on the table after another. Listen, and go there!'),
    after: V('Bạn nghe là biết ngay phải lấy gì!', 'You only have to hear it to know what to fetch!'),
  })),
  l3s35b_ink1: room(mend({
    who: 'tripitaka', words: ['盘子', '碗', '瓶子', '矿泉水'], trace: true, hide: true, next: 'l3s35b_teach2',
    get only() { return { 盘: PARTS.盘, 碗: PARTS.碗, 瓶: PARTS.瓶, 矿: PARTS.矿, 泉: PARTS.泉 }; },
    holes: [
      { hz: '大盘子', at: 1, caption: V('cái đĩa to', 'a big plate'), line: '盘子' },
      { hz: '一碗饭', at: 1, caption: V('một bát cơm', 'a bowl of rice'), line: '碗' },
      { hz: '瓶子里', at: 0, caption: V('trong chai', 'in the bottle'), line: '瓶子' },
      { hz: '矿泉水', at: [0, 1, 2], caption: V('nước khoáng', 'mineral water'), line: '矿泉水' },
    ],
    say: i => [V('Nhãn trên tủ bị lau mất chữ! “Cái đĩa to”: phần 皿 của 盘.', 'Somebody has wiped the labels off the dresser! “A big plate”: the 皿 of 盘.'), V('“Một bát cơm”: phần 石 của 碗.', '“A bowl of rice”: the 石 of 碗.'), V('“Trong chai”: phần 瓦 của 瓶.', '“In the bottle”: the 瓦 of 瓶.'), V('“Nước khoáng”: 矿, 泉, rồi 水.', '“Mineral water”: 矿, 泉, then 水.')][i],
    after: V('Tủ đã có nhãn lại. Còn thứ để uống thì sao?', 'The dresser has its labels back. But what about something to drink?'),
  })),
  l3s35b_teach2: room(teach({
    who: 'tripitaka', next: 'l3s35b_signs',
    list: [
      { ch: '饮', word: '饮料', only: PARTS.饮, say: V('饣 đồ ăn thức uống ở bên trái. Viết 欠, cái miệng há: 饮, uống!', '饣, food and drink, is on the left. Write 欠, an open mouth: 饮, to drink!'), does: alone('dndrinks') },
      { ch: '料', word: '饮料', only: PARTS.料, say: V('Viết 斗, cái đấu đong: 料, nguyên liệu. 饮料, ĐỒ UỐNG!', 'Write 斗, a measuring cup: 料, stuff. 饮料, a DRINK!'), does: alone('dndrinks') },
      { ch: '酒', word: '酒', only: PARTS.酒, say: V('氵 chất lỏng ở bên trái. Viết 酉, cái vò: RƯỢU!', '氵, liquid, is on the left. Write 酉, a jar: ALCOHOL!'), does: alone('dnwine') },
      { ch: '啤', word: '啤酒', only: PARTS.啤, say: V('Viết miệng 口: 啤 chỉ mượn âm “bia”. 啤酒, BIA!', 'Write a mouth 口: 啤 only borrows the sound of “beer”. 啤酒, BEER!'), does: alone('dnbeer') },
    ],
    after: V('饮料 là đồ uống, 酒 là rượu, 啤酒 là bia. Hai thứ sau chỉ dành cho người lớn!', '饮料 is a drink, 酒 alcohol, 啤酒 beer. The last two are for grown-ups only!'),
  })),
  l3s35b_signs: room(impostor({
    who: 'sandy', words: ['饮料', '酒', '啤酒', '矿泉水', '碗', '盘子', '瓶子'], next: 'l3s35b_hear2',
    say: V('Quầy nước có ba tấm biển, một tấm nguy hiểm vì treo nhầm. Tấm nào?', 'Three signs over the drinks, and one hangs in the wrong place. Which?'),
    after: V('Biển đúng hết, không ai uống nhầm nữa!', 'Every sign is right, and nobody will drink the wrong thing!'),
    rounds: [
      { said: V('Đúng! Vò này là 酒, không phải nước khoáng. Thêm lượt nữa.', 'Right! The jar is 酒, and no mineral water. Once more.'), stands: [
        { hz: '饮料', under: thing('dndrinks', .95), no: V('Nước ngọt đủ màu: 饮料 đúng rồi.', 'Soft drinks in all colours: 饮料 is right.'), words: ['饮料'] },
        { hz: '矿泉水', under: thing('dnwine', .95), lies: true, truth: '酒', words: ['矿泉水', '酒'] },
        { hz: '碗', under: thing('dnbowl', .95), no: V('Một bát cơm: 碗 đúng rồi.', 'A bowl of rice: 碗 is right.'), words: ['碗'] },
      ] },
      { said: V('Đúng! Cốc đầy bọt là 啤酒. Lượt cuối.', 'Right! The mug with the foam is 啤酒. Last one.'), stands: [
        { hz: '牛奶', under: thing('dnbeer', .95), lies: true, truth: '啤酒', words: ['啤酒'] },
        { hz: '酒', under: thing('dnwine', .95), no: V('Vò rượu bịt vải đỏ: 酒 đúng rồi.', 'A wine jar under a red cloth: 酒 is right.'), words: ['酒'] },
        { hz: '盘子', under: thing('dnplate', .95), no: V('Cái đĩa: 盘子 đúng rồi.', 'A plate: 盘子 is right.'), words: ['盘子'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '啤酒', under: thing('dnbeer', .95), no: V('Cốc đầy bọt: 啤酒 đúng rồi.', 'A mug with foam: 啤酒 is right.'), words: ['啤酒'] },
        { hz: '瓶子', under: thing('dnvase', .9), no: V('Cái chai cắm hoa: 瓶子 đúng rồi.', 'The bottle with flowers: 瓶子 is right.'), words: ['瓶子'] },
        { hz: '米饭', under: thing('dndrinks', .95), lies: true, truth: '饮料', words: ['饮料'] },
      ] },
    ],
  })),
  l3s35b_hear2: room(hearFour({
    row: BAR, calls: BAR_CALLS, next: 'l3s35b_say', name: () => TUBE, stand: () => {},
    label: V('Nghe rồi tìm đúng chỗ', 'Listen and find it'), button: V('Chỗ này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Khách hỏi về đồ uống. Nghe rồi tới đúng chỗ!', 'The guests talk about drinks. Listen, and go to the right place!'),
    after: V('Ai uống gì, ai không uống gì: rõ cả rồi!', 'Who drinks what, and who does not: all clear!'),
  })),
  l3s35b_say: room(counted(() => { turnB = 0; }, errands(beside(askTable), {
    who: 'wukong', words: ['我', '要', '碗', '你', '喝', '饮料', '孩子', '不', '酒'], whole: true, next: 'l3s35b_ink2',
    after: V('Bát Giới bỏ chai bia xuống. Phải cất hết mấy thứ đó đi!', 'Pigsy puts the beer down. Those bottles had better be put away!'), rounds: TABLE_ASKS,
  }))),
  l3s35b_ink2: room(mend({
    who: 'tripitaka', words: ['饮料', '酒', '啤酒'], hide: true, next: 'l3s35b_shelf',
    get only() { return { 饮: PARTS.饮, 料: PARTS.料, 酒: PARTS.酒, 啤: PARTS.啤 }; },
    holes: [
      { hz: '喝饮料', at: [1, 2], caption: V('uống nước ngọt', 'have a soft drink'), line: '饮料' },
      { hz: '不喝酒', at: 2, caption: V('không uống rượu', 'drink no alcohol'), line: '酒' },
      { hz: '是啤酒', at: [1, 2], caption: V('là bia', 'it is beer'), line: '啤酒' },
    ],
    say: i => [V('Viết biển cho quầy nước, từ trí nhớ! “Uống nước ngọt”: 饮, rồi 料.', 'Write signs for the drinks, from memory! “Have a soft drink”: 饮, then 料.'), V('“Không uống rượu”: 酒.', '“Drink no alcohol”: 酒.'), V('“Là bia”: 啤, rồi 酒.', '“It is beer”: 啤, then 酒.')][i],
    after: V('Biển xong rồi. Giờ xếp mấy cái chai còn niêm phong!', 'The signs are done. Now for the sealed bottles!'),
  })),
  l3s35b_shelf: room(shelfStep()),
  l3s35b_pig: room(readable(lies({
    words: ['啤酒', '盘子', '酒', '瓶子'], next: 'l3s35b_end',
    say: V('Lượt hai: đồ trên bàn đổi chỗ, và Bát Giới dọn bàn. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: things have moved about, and Pigsy lays the table. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới dọn sạch bàn thật: chẳng còn miếng nào!', 'Pigsy clears the table very well: not a bite is left!'),
    rounds: [
      { line: lineOf('l3s35_beer'), honest: false, words: ['啤酒'], no: V('Chai này có hình núi và suối, là nước khoáng: không phải 啤酒!', 'A mountain and a spring on the label, so it is mineral water: no 啤酒!'), scene: () => show('dnwater', 1.4, .1) },
      { line: lineOf('l3s35_plate'), honest: true, words: ['盘子'], no: V('Cái đĩa ở ngay trên bàn: 盘子在桌子上 là đúng!', 'The plate is right there on the table: 盘子在桌子上 is true!'), scene: () => show('dnplate', 1.4, .1) },
      { line: lineOf('l3s35_no_wine'), honest: true, words: ['酒'], no: V('Khách này từ chối vò rượu: 我不喝酒 là đúng!', 'This guest says no to the wine jar: 我不喝酒 is true!'), scene: () => show('dnnowine', 1.4, .1) },
      { line: lineOf('l3s35_flowers'), honest: false, words: ['瓶子'], no: V('Trong chai này chỉ có nước, làm gì có hoa: câu này sai!', 'There is only water in this bottle, and not one flower: it does not fit!'), scene: () => show('dnwater', 1.4, .1) },
    ],
  }))),
  l3s35b_end: room({
    who: 'wukong', read: true, apart: true, next: 'l3s35c_intro', watch: () => ROOM, card: () => wonCard(DINNER_B, g),
    enter: () => { show('dnchair', 0, -4.6, .95); show('dnset', 0, -3.5, .9); host(-2.2, -2.4, { r: .4, mood: 'cheer' }); pig(2.1, -2.4, { r: -.4, mood: 'cheer' }); place(4.9, .6); tomorrow(...DINNER_B); sfx.win(); },
    say: V('Chỗ ngồi đã dọn xong: đĩa, bát, chai nước. Vậy mà vẫn chưa thấy khách! Nghỉ ở đây hay đi tìm giọng nói trong ống?', 'The place is laid: plate, bowl, water. And still there is no guest! Rest here, or go and find the voice in the tube?'),
  }),
};

// ---- Chapter 35C: The real host ------------------------------------------------------------------------------------------------------------------
const ARRIVE: Row = {
  treat: one(0, 'dntreat', 'Người này rút ví trả hóa đơn: 请客.', 'This one takes out a wallet for the bill: 请客.'),
  chicken: one(1, 'dnchicken', 'Đây là con gà quay: 鸡肉.', 'This is a roast chicken: 鸡肉.'),
  noodles: one(2, 'dnnoodles', 'Đây là cốc mì gói. Không ai nhắc tới nó.', 'This is a cup of noodles. Nobody spoke of it.'),
  takeout: one(3, 'dntakeout', 'Người giao hàng xách túi đồ ăn tới: 外卖.', 'A courier comes with a bag of food: 外卖.'),
};
const ARRIVE_CALLS: Call[] = [
  { need: 'takeout', words: ['外卖'], short: 'l3s35_takeout', full: 'l3s35_takeout_not', meant: V('外卖到了: ĐỒ ĂN GIAO tới rồi.', '外卖到了: the FOOD DELIVERY is here.') },
  { need: 'treat', words: ['请客'], short: 'l3s35_treat', full: 'l3s35_treat_not', meant: V('今天我请客: hôm nay mình MỜI, mình trả tiền.', '今天我请客: it is my TREAT today, I pay.') },
  { need: 'chicken', words: ['鸡'], short: 'l3s35_chicken', full: 'l3s35_chicken_not', meant: V('我要吃鸡肉: mình muốn ăn thịt GÀ.', '我要吃鸡肉: I would like CHICKEN.') },
];
const WELCOME: Row = {
  visit: one(0, 'dnvisit', 'Khách mang quà tới trước cửa nhà: 做客.', 'A guest at the door with a present: 做客.', .95),
  taste: one(1, 'dntaste', 'Người này đưa thìa canh lên miệng: 尝.', 'This one lifts a spoon of soup to the mouth: 尝.'),
  treat: one(2, 'dntreat', 'Người này rút ví trả hóa đơn: 请客.', 'This one takes out a wallet for the bill: 请客.'),
  warm: one(3, 'dnwarm', 'Cô này dang tay đón, tim bay khắp nơi: 热情.', 'She opens her arms, and hearts fly about: 热情.'),
};
const GREETS = {
  visit: V('Câu này là 请来我家做客: mời đến nhà CHƠI.', 'It says 请来我家做客: come and VISIT my home.'), taste: V('Câu này là 你尝一下: bạn NẾM thử đi.', 'It says 你尝一下: have a TASTE.'),
  treat: V('Câu này là 今天我请客: hôm nay mình MỜI, mình trả tiền.', 'It says 今天我请客: it is my TREAT today, I pay.'), warm: V('Câu này là 她很热情: cô ấy rất NỒNG HẬU.', 'It says 她很热情: she is very WARM and welcoming.'),
};
const WELCOME_CALLS: Call[] = [
  { need: 'taste', words: ['尝'], short: 'l3s35_taste', full: 'l3s35_taste_not', meant: GREETS.taste },
  { need: 'warm', words: ['热情'], short: 'l3s35_warm', full: 'l3s35_warm_not', meant: GREETS.warm },
  { need: 'visit', words: ['做客'], short: 'l3s35_visit', full: 'l3s35_visit_not', meant: GREETS.visit },
];

let turnC = 0;
const askKitchen = (): void => { if (turnC === 0) host(-3.5, .2, { r: .4 }); else cook(-3.5, .2, { r: .4, mood: turnC === 1 ? 'sad' : 'wave' }); show((['dnlabel', 'dnchair', 'dntaste'] as const)[turnC] ?? 'dntaste', 3.6, -.4, .75); };
const kitchenAct = (_: string[], right: boolean): void => {
  clearCloth(); if (!right) pig(-1.5, .3, { r: .3, mood: 'angry' }); else if (turnC === 0) host(-1.5, .3, { r: .4, mood: 'cheer' }); else cook(-1.5, .3, { r: .4, mood: 'cheer' });
  show(right ? (['dntakeout', 'dnvisit', 'dntaste'] as const)[turnC] : (['cat', 'dnmenu', 'dnringing'] as const)[turnC], 1.2, 0, .95); poof(right); if (right) turnC++;
};
const KITCHEN_ASKS: Errand[] = [
  { slots: [['猫的', '我们的'], ['外卖', '飞机'], ['到了', '丢了']], want: ['我们的', '外卖', '到了'], about: ['我们', '外卖', '到'], line: lineOf('l3s35_takeout_ours'), does: kitchenAct,
    say: V('Có tiếng gõ cửa. Báo cho cả nhà: ĐỒ ĂN CỦA CHÚNG MÌNH TỚI RỒI!', 'There is a knock. Tell everybody: OUR FOOD DELIVERY IS HERE!'), said: V('Nhãn trên hộp chỉ về phía bếp. Người nấu đang đứng đó, ngập ngừng! Mời cô vào nhé.', 'The label on the box points to the kitchen. There stands the cook, not sure whether to come in! Invite her.'),
    gag: got => told(got.join(''), `${{ 外卖: 'Đồ ăn giao', 飞机: 'Máy bay' }[got[1]]} của ${{ 猫的: 'mèo', 我们的: 'chúng mình' }[got[0]]} ${{ 到了: 'tới rồi', 丢了: 'mất rồi' }[got[2]]}.`, `${{ 猫的: 'The cat’s', 我们的: 'Our' }[got[0]]} ${{ 外卖: 'food delivery', 飞机: 'plane' }[got[1]]} ${{ 到了: 'is here', 丢了: 'is lost' }[got[2]]}.`, [
      V('Con mèo ra cửa ký nhận bằng một dấu chân. CỦA CHÚNG MÌNH là 我们的.', 'The cat signs for it with a paw print. OUR is 我们的.'), V('Bát Giới chạy ra sân ngó lên trời. ĐỒ ĂN GIAO là 外卖.', 'Pigsy runs outside and looks up at the sky. A FOOD DELIVERY is 外卖.'), V('Người giao hàng quay xe đi tìm. TỚI RỒI là 到了.', 'The courier turns round to go and look for it. It is HERE is 到了.')], got, ['我们的', '外卖', '到了']) },
  { slots: [['请来', '别来'], ['医院', '我家'], ['睡觉', '做客']], want: ['请来', '我家', '做客'], about: ['请', '家', '做客'], line: lineOf('l3s35_visit'), does: kitchenAct,
    say: V('Cô đầu bếp nấu cho mọi người, mà chưa ai mời cô bao giờ. Nói: MỜI CÔ ĐẾN NHÀ MÌNH CHƠI!', 'The cook has fed everybody, and nobody ever invited her. Say: PLEASE COME AND VISIT MY HOME!'), said: V('Cô cởi tạp dề, mắt sáng lên. Mời cô nếm trước đi!', 'She takes off her apron, and her eyes light up. Let her have the first taste!'),
    gag: got => told(got.join(''), `${{ 请来: 'Mời đến', 别来: 'Đừng đến' }[got[0]]} ${{ 医院: 'bệnh viện', 我家: 'nhà mình' }[got[1]]} ${{ 睡觉: 'ngủ', 做客: 'chơi' }[got[2]]}.`, `${{ 请来: 'Please come', 别来: 'Do not come' }[got[0]]} to ${{ 医院: 'the hospital', 我家: 'my home' }[got[1]]} ${{ 睡觉: 'to sleep', 做客: 'for a visit' }[got[2]]}.`, [
      V('Cô lùi lại một bước, mặt buồn thiu. MỜI ĐẾN là 请来!', 'She takes a step back and looks sad. Please COME is 请来!'), V('Cô sờ trán mình: có sốt đâu! NHÀ MÌNH là 我家.', 'She feels her forehead: no fever there! MY HOME is 我家.'), V('Bát Giới trải sẵn chiếu. ĐẾN CHƠI, làm khách, là 做客.', 'Pigsy has already rolled out a mat. To VISIT, to be a guest, is 做客.')], got, ['请来', '我家', '做客']) },
  { slots: [['猫', '你'], ['尝', '等'], ['一年', '一下']], want: ['你', '尝', '一下'], about: ['你', '尝', '一下'], line: lineOf('l3s35_taste'), does: kitchenAct,
    say: V('Đưa thìa canh cho cô đầu bếp. Nói: BẠN NẾM THỬ ĐI!', 'Hold out a spoon of soup to the cook. Say: HAVE A TASTE!'),
    gag: got => told(got.join(''), `${{ 猫: 'Mèo', 你: 'Bạn' }[got[0]]} ${{ 尝: 'nếm', 等: 'đợi' }[got[1]]} ${{ 一年: 'một năm', 一下: 'một chút' }[got[2]]}.`, `${{ 猫: 'The cat', 你: 'You' }[got[0]]} ${{ 尝: got[0] === '猫' ? 'tastes' : 'taste', 等: got[0] === '猫' ? 'waits' : 'wait' }[got[1]]} ${{ 一年: 'for a year', 一下: 'a little' }[got[2]]}.`, [
      V('Con mèo nhảy lên bàn, cái cốc kêu reng! BẠN là 你.', 'The cat jumps on the table, and the glass rings! YOU is 你.'), V('Canh nguội dần, chẳng ai dám động thìa. NẾM là 尝.', 'The soup gets cold, and nobody dares to lift a spoon. To TASTE is 尝.'), V('Nếm tới sang năm thì hết cả nồi! Một chút, một cái, là 一下.', 'By next year the pot will be empty! Just a little is 一下.')], got, ['你', '尝', '一下']) },
];

type Payer = 'ma' | 'chef';
/** Who speaks, what they say, and who pays by it. flip: the two hosts have changed places. */
const BILLS: { by: Payer; line: string; pays: Payer; flip: boolean; why: Both }[] = [
  { by: 'chef', line: 'l3s35_treat', pays: 'chef', flip: false, why: V('Cô đầu bếp nói 今天我请客: CÔ ẤY mời.', 'The cook said 今天我请客: SHE pays.') },
  { by: 'ma', line: 'l3s35_treat', pays: 'ma', flip: true, why: V('Lần này cô hàng xóm nói 今天我请客: cô hàng xóm mời.', 'This time the neighbour said 今天我请客: the neighbour pays.') },
  { by: 'chef', line: 'l3s35_treat_you', pays: 'ma', flip: false, why: V('Cô đầu bếp nói 今天你请客, 你 là người đang nghe: cô hàng xóm mời.', 'The cook said 今天你请客, and 你 is the one who listens: the neighbour pays.') },
];
/** The bill goes to whoever pays by what was said, not to whoever stands nearest. */
const billStep = (): Step => {
  let r = 0, still = false;
  const X = (k: Payer): number => (k === 'ma') === BILLS[r].flip ? 3.4 : -3.4;
  const lay = (): void => { clearCloth(); const b = BILLS[r]; for (const k of ['ma', 'chef'] as const) put(k, X(k), .1, { r: X(k) < 0 ? .4 : -.4, mood: b.by === k ? 'wave' : '' }); show('dnbill', 0, -.8, 1.15); };
  const speak = (): void => { later(.5, () => { if (!q.done) say(lineOf(BILLS[r].line)); }); };
  const give = (k: Payer): void => {
    const b = BILLS[r];
    if (k !== b.pays) { sfx.thud(); q.msg = V(`Tờ hóa đơn cuộn tròn lại, trượt về giữa bàn. ${b.why.vi}`, `The bill rolls itself up and slides back. ${b.why.en}`); paint(); say(lineOf(b.line)); return; }
    burst(X(k), 1.6, .4, 34, GOLD); put(k, X(k), .1, { r: X(k) < 0 ? .4 : -.4, mood: 'cheer' }); spread.delete('dnbill'); show('dncoins', X(k) * .62, .5, 1.1);
    if (r === BILLS.length - 1) { solved(lineOf(b.line)); return; }
    still = true; nextRound(V('Đúng người mời rồi! Lại thêm một tờ hóa đơn. Xem ai nói gì nhé.', 'The right one pays! Here comes another bill. Look who says what.')); q.t = -2; later(2, () => { still = false; r++; lay(); place(0, 5.2); q.look = 0; paint(); speak(); });
  };
  return {
    who: 'villager', name: () => BILLS[r].by === 'ma' ? HOST : COOK, label: V('Nghe ai mời rồi đưa hóa đơn', 'Hear who treats, hand over the bill'), next: 'l3s35c_pig', apart: true, watch: () => FOUR, at: () => ({ x: 0, z: 1 }), get line() { return lineOf(BILLS[r].line); },
    say: () => V(`${BILLS[r].by === 'ma' ? HOST.vi : COOK.vi} nói: ${lineOf(BILLS[r].line)} Vậy ai trả tiền? Đưa hóa đơn cho người đó!`, `${BILLS[r].by === 'ma' ? HOST.en : COOK.en} says: ${lineOf(BILLS[r].line)} So who pays? Hand them the bill!`),
    after: V('Ai nói 我请客 thì người đó trả. Nghe cho kỹ là khỏi giành nhau!', 'Whoever says 我请客 pays. Listen well, and nobody has to fight over the bill!'),
    enter: () => { r = 0; still = false; place(0, 5.2); q.look = 0; lay(); speak(); },
    go: () => still ? [] : (['ma', 'chef'] as const).map((k): Target => ({ x: X(k), z: 1.2, reach: 1.3, y: 3, id: k, button: k === 'ma' ? V('Đưa cho cô hàng xóm', 'Give it to the neighbour') : V('Đưa cho cô đầu bếp', 'Give it to the cook'), poor: k !== BILLS[r].pays, act: () => give(k) })),
  };
};

/** The player tastes the soup, or does not: both are fine, and neither is a slip. */
const tasteStep = (): Step => {
  let ate = false;
  return {
    who: 'villager', name: () => COOK, label: V('Nếm hay không, tùy bạn', 'Taste it or not, as you like'), next: 'l3s35c_end', apart: true, watch: () => FOUR, at: () => ({ x: 0, z: 1 }), line: lineOf('l3s35_taste'),
    say: V('Cô đầu bếp mời: 你尝一下。 Muốn nếm thì tới bát canh. No rồi thì cứ nói, cô không giận đâu!', 'The cook offers: 你尝一下。 Go to the soup for a taste. If you are full, just say so: she will not mind!'),
    get after() { return ate ? V('Ngon quá! Cô đầu bếp cười, múc cho cả chiếc ghế trống.', 'Delicious! The cook smiles, and ladles some out for the empty chair too.') : V('“Không sao, để phần cho bạn!” Cô đầu bếp đậy nắp lại, vẫn cười.', '“Never mind, I will keep some for you!” The cook puts the lid on, still smiling.'); },
    enter: () => { ate = false; place(0, 5.2); q.look = 0; cook(-1.6, -.8, { mood: 'wave' }); show('dntaste', -3.4, -.1, 1); show('dnfull', 3.4, -.1, 1); later(.5, () => say(lineOf('l3s35_taste'))); },
    go: () => [
      { x: -3.4, z: 1.2, reach: 1.3, y: 3, id: 'taste', button: V('Nếm thử', 'Have a taste'), act: () => { ate = true; cook(-1.6, -.8, { mood: 'cheer' }); burst(-3.4, 1.4, .4, 34, GOLD); solved(lineOf('l3s35_taste')); } },
      { x: 3.4, z: 1.2, reach: 1.3, y: 3, id: 'decline', button: V('Mình ăn no rồi', 'I am full, thank you'), act: () => { cook(-1.6, -.8, { mood: 'cheer' }); burst(3.4, 1.4, .4, 34, GOLD); solved(lineOf('l3s35_full')); } },
    ] as Target[],
  };
};

const THREE: Record<string, Step> = {
  l3s35c_intro: room(halves(tell({
    who: 'villager', name: () => TUBE, line: () => 'l3s35_takeout', next: 'l3s35c_teach1', watch: ROOM,
    enter: () => { fresh(); show('dntube', -.85, -3.5, 1); show('dnlabel', .75, -3.5, 1); host(-2.4, -2.5, { r: .3, mood: 'wave' }); pig(2.5, -2.4, { r: -.3, mood: 'cheer' }); place(4.9, .7); },
    text: () => V('Một hộp đồ ăn trượt ra từ cửa bếp. Trên nhãn có mũi tên chỉ ngược về bếp! Vậy ai đang nói trong ống, và ai mời ai bữa này?', 'A box of food slides out of the kitchen hatch. The arrow on its label points straight back to the kitchen! So who is talking in the tube, and who is treating whom?'),
  }))),
  l3s35c_teach1: room(teach({
    who: 'sandy', next: 'l3s35c_signs1',
    list: [
      { ch: '鸡', word: '鸡', only: PARTS.鸡, say: V('Viết con chim 鸟 ở bên phải: 鸡, con GÀ!', 'Write the bird 鸟 on the right: 鸡, a CHICKEN!'), does: alone('dnchicken') },
      { ch: '卖', word: '外卖', say: V('外 bên ngoài. Viết 卖, bán: 外卖, đồ ăn GIAO TẬN NƠI!', '外 is outside. Write 卖, to sell: 外卖, food DELIVERED to you!'), does: alone('dntakeout') },
      { ch: '客', word: '请客', only: PARTS.客, say: V('Dưới mái nhà 宀, viết 各: 客, khách. 请客, mình MỜI, mình trả tiền!', 'Under the roof 宀, write 各: 客, a guest. 请客, it is MY TREAT!'), does: alone('dntreat') },
    ],
    after: V('鸡 là gà, 外卖 là đồ ăn giao tận nơi, 请客 là đãi khách.', '鸡 is a chicken, 外卖 a food delivery, 请客 to treat somebody.'),
  })),
  l3s35c_signs1: room(impostor({
    who: 'sandy', words: ['鸡', '外卖', '请客'], next: 'l3s35c_hear1',
    say: V('Cửa bếp có ba tấm biển, một tấm sai. Tấm nào?', 'Three signs by the kitchen hatch, and one is wrong. Which?'),
    after: V('Biển đúng hết! Trong ống lại có tiếng nói.', 'All the signs are right! And there is that voice in the tube again.'),
    rounds: [
      { said: V('Đúng! Người giao hàng mang 外卖 tới. Thêm lượt nữa.', 'Right! The courier brings 外卖. Once more.'), stands: [
        { hz: '鸡肉', under: thing('dnchicken', .95), no: V('Gà quay trên đĩa: 鸡肉 đúng rồi.', 'A roast chicken on a plate: 鸡肉 is right.'), words: ['鸡'] },
        { hz: '请客', under: thing('dntreat', .95), no: V('Rút ví ra trả tiền: 请客 đúng rồi.', 'Out comes the wallet to pay: 请客 is right.'), words: ['请客'] },
        { hz: '开学', under: thing('dntakeout', .95), lies: true, truth: '外卖', words: ['外卖'] },
      ] },
      { said: V('Đúng! Đây là 鸡肉. Lượt cuối.', 'Right! This is 鸡肉. Last one.'), stands: [
        { hz: '米饭', under: thing('dnchicken', .95), lies: true, truth: '鸡', words: ['鸡'] },
        { hz: '外卖', under: thing('dntakeout', .95), no: V('Người giao hàng với túi đồ ăn: 外卖 đúng rồi.', 'A courier with a bag of food: 外卖 is right.'), words: ['外卖'] },
        { hz: '请客', under: thing('dntreat', .95), no: V('Rút ví ra trả tiền: 请客 đúng rồi.', 'Out comes the wallet to pay: 请客 is right.'), words: ['请客'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '外卖', under: thing('dntakeout', .95), no: V('Người giao hàng với túi đồ ăn: 外卖 đúng rồi.', 'A courier with a bag of food: 外卖 is right.'), words: ['外卖'] },
        { hz: '睡觉', under: thing('dntreat', .95), lies: true, truth: '请客', words: ['请客'] },
        { hz: '鸡肉', under: thing('dnchicken', .95), no: V('Gà quay trên đĩa: 鸡肉 đúng rồi.', 'A roast chicken on a plate: 鸡肉 is right.'), words: ['鸡'] },
      ] },
    ],
  })),
  l3s35c_hear1: room(hearFour({
    row: ARRIVE, calls: ARRIVE_CALLS, next: 'l3s35c_ink1', name: () => TUBE, stand: () => {},
    label: V('Nghe rồi tìm đúng chỗ', 'Listen and find it'), button: V('Chỗ này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Giọng trong ống nói gì? Nghe rồi tới đó!', 'What does the voice in the tube say? Listen, and go there!'),
    after: V('Giọng này thơm mùi gà quay. Ai mà nói từ trong bếp thế?', 'This voice smells of roast chicken. Who is talking from the kitchen?'),
  })),
  l3s35c_ink1: room(mend({
    who: 'tripitaka', words: ['鸡', '外卖', '请客'], trace: true, hide: true, next: 'l3s35c_teach2',
    get only() { return { 鸡: PARTS.鸡, 客: PARTS.客, 请: [0, 1], ...gaps({ 外: [3, 4], 卖: [2, 3, 4, 5, 6, 7] }) }; },
    holes: [
      { hz: '吃鸡肉', at: 1, caption: V('ăn thịt gà', 'eat chicken'), line: '鸡' },
      { hz: '外卖到了', at: [0, 1], caption: V('đồ ăn giao tới rồi', 'the delivery is here'), line: '外卖' },
      { hz: '我请客', at: [1, 2], caption: V('mình mời', 'it is my treat'), line: '请客' },
    ],
    say: i => [V('Hơi nóng làm nhòe tấm nhãn! “Ăn thịt gà”: phần 鸟 của 鸡.', 'Steam has blurred the label! “Eat chicken”: the 鸟 of 鸡.'), V('“Đồ ăn giao tới rồi”: 外, rồi 卖.', '“The delivery is here”: 外, then 卖.'), V('“Mình mời”: phần lời nói 讠 của 请, rồi 客.', '“It is my treat”: the speech 讠 of 请, then 客.')][i],
    after: V('Nhãn đã rõ: người nấu bữa này vẫn ở trong bếp!', 'The label is clear: whoever cooked this is still in the kitchen!'),
  })),
  l3s35c_teach2: room(teach({
    who: 'tripitaka', next: 'l3s35c_read',
    list: [
      { ch: '情', word: '热情', only: [0, 1, 2], say: V('热 nóng. Viết trái tim 忄 vào 情, tình cảm: 热情, NỒNG HẬU!', '热 is hot. Write the heart 忄 of 情, feeling: 热情, WARM and welcoming!'), does: alone('dnwarm') },
      { ch: '做', word: '做客', only: PARTS.做, say: V('Viết người 亻: 做 làm + 客 khách. 做客, đến nhà người ta CHƠI!', 'Write a person 亻: 做 to be + 客 a guest. 做客, to VISIT somebody!'), does: alone('dnvisit') },
      { ch: '尝', word: '尝', only: PARTS.尝, say: V('Viết 云, đám mây thơm bay lên: 尝, NẾM thử!', 'Write 云, a cloud of good smells: 尝, to TASTE!'), does: alone('dntaste') },
    ],
    after: V('热情 là nồng hậu, 做客 là đến chơi nhà, 尝 là nếm thử.', '热情 is warm and welcoming, 做客 to visit a home, 尝 to taste.'),
  })),
  l3s35c_read: room(readTo({
    who: 'sandy', name: V('Giấy nhắn trong hộp', 'A note from the box'), label: V('Đọc rồi tới đúng chỗ', 'Read and go there'), button: V('Đưa giấy tới đây', 'Bring the note here'), words: ['热情', '做客', '尝', '请客'], row: WELCOME, next: 'l3s35c_hear2',
    say: V('Dưới đáy hộp có mấy tờ giấy nhắn. Đọc từng tờ: nó hợp với cảnh nào?', 'There are notes at the bottom of the box. Read each one: which scene does it fit?'),
    after: V('Toàn lời mời của một người chưa từng được ai mời!', 'All of them invitations, from somebody nobody ever invited!'),
    notices: [
      { line: 'l3s35_visit', words: ['做客'], need: 'visit', meant: GREETS.visit, said: V('Đúng người khách trước cửa! Tờ tiếp theo.', 'The guest at the door! Next note.') },
      { line: 'l3s35_warm', words: ['热情'], need: 'warm', meant: GREETS.warm, said: V('Đúng người dang tay đón! Tờ tiếp theo.', 'The one with open arms! Next note.') },
      { line: 'l3s35_taste', words: ['尝'], need: 'taste', meant: GREETS.taste, said: V('Đúng người nếm canh! Còn một tờ.', 'The one with the soup! One left.') },
      { line: 'l3s35_treat', words: ['请客'], need: 'treat', meant: GREETS.treat, said: V('', '') },
    ],
  })),
  l3s35c_hear2: room(hearFour({
    row: WELCOME, calls: WELCOME_CALLS, next: 'l3s35c_say', name: () => TUBE, stand: () => {},
    label: V('Nghe rồi tìm đúng cảnh', 'Listen and find the scene'), button: V('Cảnh này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Giọng nói ấm áp hơn rồi. Nghe rồi tới đúng cảnh!', 'The voice sounds warmer now. Listen, and go to the right scene!'),
    after: V('Mời đến chơi, mời nếm thử: cô ấy mến khách ghê!', 'Come and visit, have a taste: what a kind host!'),
  })),
  l3s35c_say: room(counted(() => { turnC = 0; }, errands(beside(askKitchen), {
    who: 'wukong', words: ['我们', '外卖', '到', '请', '家', '做客', '你', '尝', '一下'], whole: true, next: 'l3s35c_ink2',
    after: V('Thì ra giọng nói trong ống là của cô đầu bếp! Cô nếm một thìa rồi gật đầu.', 'So the voice in the tube was the cook’s! She takes one spoonful and nods.'), rounds: KITCHEN_ASKS,
  }))),
  l3s35c_ink2: room(mend({
    who: 'tripitaka', words: ['热情', '做客', '尝'], hide: true, next: 'l3s35c_bill',
    get only() { return { 热: PARTS.热, 情: [0, 1, 2], 做: PARTS.做, 客: PARTS.客, 尝: PARTS.尝 }; },
    holes: [
      { hz: '很热情', at: [1, 2], caption: V('rất nồng hậu', 'very warm'), line: '热情' },
      { hz: '来做客', at: [1, 2], caption: V('đến chơi nhà', 'come and visit'), line: '做客' },
      { hz: '尝一下', at: 0, caption: V('nếm thử', 'have a taste'), line: '尝' },
    ],
    say: i => [V('Viết thiệp mời cô đầu bếp, từ trí nhớ! “Rất nồng hậu”: 热, rồi 情.', 'Write the cook an invitation, from memory! “Very warm”: 热, then 情.'), V('“Đến chơi nhà”: 做, rồi 客.', '“Come and visit”: 做, then 客.'), V('“Nếm thử”: 尝.', '“Have a taste”: 尝.')][i],
    after: V('Thiệp mời xong rồi! Nhưng tờ hóa đơn thì đưa ai đây?', 'The invitation is written! But who gets the bill?'),
  })),
  l3s35c_bill: room(billStep()),
  l3s35c_pig: room(readable(lies({
    words: ['热情', '请客', '外卖', '鸡'], next: 'l3s35c_taste',
    say: V('Lượt hai: chủ và khách đổi vai, và Bát Giới đứng bếp. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: host and guest change places, and Pigsy runs the kitchen. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới trả lại cái mũ đầu bếp. Bên trong giấu một cái đùi gà!', 'Pigsy hands back the cook’s hat. There is a drumstick hidden inside!'),
    rounds: [
      { line: lineOf('l3s35_warm'), honest: true, words: ['热情'], no: V('Cô ấy dang tay đón, tim bay khắp nơi: 她很热情 là đúng!', 'Her arms are open, and hearts fly about: 她很热情 is true!'), scene: () => show('dnwarm', 1.4, .1) },
      { line: lineOf('l3s35_treat'), honest: true, words: ['请客'], no: V('Người này rút ví ra trả tiền: 今天我请客 là đúng!', 'This one takes out a wallet to pay: 今天我请客 is true!'), scene: () => show('dntreat', 1.4, .1) },
      { line: lineOf('l3s35_takeout'), honest: false, words: ['外卖'], no: V('Khách mang quà tới chơi, đâu phải người giao đồ ăn: không có 外卖!', 'A guest with a present, not a courier: there is no 外卖!'), scene: () => show('dnvisit', 1.4, .1) },
      { line: lineOf('l3s35_is_chicken'), honest: false, words: ['鸡'], no: V('Đây là cốc mì gói: không phải 鸡肉!', 'This is a cup of noodles: it is no 鸡肉!'), scene: () => show('dnnoodles', 1.4, .1) },
    ],
  }))),
  l3s35c_taste: room(tasteStep()),
  l3s35c_end: room({
    who: 'wukong', read: true, apart: true, next: 'l3s36a_intro', watch: () => ROOM, card: () => wonCard(DINNER_C, g),
    buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('l3s35a_intro') }],
    enter: () => { show('dnset', .6, -3.5, .8); show('dnchair', .6, -4.6, .95); cook(-1.1, -3.3, { r: .3, mood: 'cheer' }); host(-2.6, -2.5, { r: .4, mood: 'cheer' }); pig(2.4, -2.4, { r: -.4, mood: 'cheer' }); place(4.9, .7); tomorrow(...DINNER_C); sfx.win(); later(.6, () => say(lineOf('l3s35_not_here'))); },
    say: V('Cô đầu bếp đã ngồi vào bàn. Người khách vắng mặt luôn đứng dậy chụp ảnh trước miếng đầu tiên. Bánh cô thích vẫn ở ngoài chợ!', 'The cook has a seat at last. The missing guest always stood up to take pictures before the first bite. Her favourite cake is still at the market!'),
  }),
};

for (const [steps, from] of [[ONE, 'l3s35a_intro'], [TWO, 'l3s35b_intro'], [THREE, 'l3s35c_intro']] as const) onMeadow(steps, from, V('Bữa tối cho chiếc ghế trống', 'Dinner for an empty chair'));
