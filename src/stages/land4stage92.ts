// A bowl for every bank (design/stage-92-plan.md): Stage 92, the thirty-ninth of Land 4 (HSK 4).
// Chapter 92A seats guests from many places, chapter 92B finds what the canteen lacks, and chapter 92C moves the lunch to an hour that fits each household.
// Nobody's home is ever told from a face or a bowl: the guests say it themselves. The second household has another hour than the first.
import { sfx, say } from '../audio';
import { lineOf } from '../content/content';
import { PARTS, wonCard } from '../play/cards';
import { mend } from '../play/mend';
import { order as errands, type Errand } from '../play/order';
import { V, g, solved, to, type Step, type Target } from '../play/play';
import { clearCloth, type Guest, type Thing } from '../world/picnic';
import { burst, clearProps } from '../world/scene';
import { fresh, impostor, lies, poof, show, teach } from './feast';
import { counted, one, readTo, told } from './journey';
import { finishing, type Scene } from './land3stage39';
import { filling, type Spot, type Told } from './land3stage47';
import { at, beside, readable } from './lost';
import { hour, later, onMeadow, place, put, tell, tomorrow } from './picnic';
import { halves } from './school';
import { ROOM, shine, thing } from './shop';
import { FOUR, hearFour, type Call, type Row } from './stop';

/** The new words of the three chapters (20 HSK 4 entries). */
export const BOWL_A = ['普通', '社会', '民族', '各地', '各', '各个', '各种'];
export const BOWL_B = ['多样', '丰富', '食品', '食堂', '食物', '提供', '缺'];
export const BOWL_C = ['缺少', '适合', '适应', '起到', '省', '有着'];

type Both = ReturnType<typeof V>;
const COOK = V('Bác đầu bếp', 'The cook'), GUEST = V('Một vị khách', 'A guest'), RADIO = V('Đài Làng Tiếng Vọng', 'Echo Village Radio');

/** In the community dining hall, around noon. */
const hall = (s: Step, when = .34): Step => { const { enter } = s; return at('kitchen')(Object.assign(s, { enter: () => { hour(when); enter?.(); } })); };
/** Somebody else than the one who stands there is heard. */
const heard = (who: Both, s: Step): Step => Object.assign(s, { name: () => who });
type Put = (x: number, z: number, more?: Partial<Guest>) => void;
const cook: Put = (x, z, more = {}) => put('cook', x, z, more), pig: Put = (x, z, more = {}) => put('pigsy', x, z, more);
/** Shows one thing alone while a character is taught. */
const alone = (what: Thing, size = 1.05) => (): void => { clearCloth(); show(what, 0, -2, size); shine(); };
/** What a chapter's orders do: the cook is glad when it is right, and a pile of extra menus is printed when it is not. */
const acts = (turn: () => number, good: readonly Thing[]) => (right: boolean): void => {
  clearCloth(); if (right) cook(-1.6, .3, { r: .4, mood: 'cheer' }); else pig(-1.5, .3, { r: .3, mood: 'sad' });
  show(right ? good[turn()] : 'xkmenus', 1.2, 0, .9); poof(right);
};
/** A jar with a question mark stands among the things to listen for: nobody speaks of it. */
const spare = (i: number): Row[string] => one(i, 'bmspare', 'Cái lọ có dấu hỏi. Không ai nhắc tới nó.', 'A jar with a question mark. Nobody spoke of it.', .9);
const FIND = V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), THIS = V('Hình này', 'This one'), MORE = V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.');
const GO = V('Đọc rồi tới đúng hình', 'Read and go there'), HERE = V('Đặt ở đây', 'Put it here'), HOLE = V('Chữ nào còn thiếu?', 'Which word is missing?'), CHOOSE = V('Chọn chữ còn thiếu!', 'Choose the missing word!');
const GOLD = [0xffc23a, 0xfff1cf, 0xff8a2a];

/** A step that asks for no word, so it counts for none: three boards, and only one is true. */
const chosen = (o: Pick<Step, 'label' | 'next' | 'say' | 'after'> & { line: string; then: string; who?: Both; button: Both; boards: readonly { k: string; what: Thing; no?: Both }[] }): Step => ({
  who: 'villager', name: () => o.who ?? COOK, label: o.label, next: o.next, apart: true, watch: () => FOUR, say: o.say, after: o.after,
  get line() { return lineOf(o.line); },
  enter: () => { clearCloth(); clearProps(); o.boards.forEach((b, i) => show(b.what, (i - 1) * 2.8, -.7, .92)); place(2.8, 4.8); },
  go: (): Target[] => o.boards.map(({ k, what, no }, i): Target => ({ x: (i - 1) * 2.8, z: 1.1, reach: 1.3, y: 3.4, id: k, button: o.button, ...no ? { no }
    : { act: () => { clearCloth(); show(what, 0, -1.9, 1.1); cook(-3.4, -1.3, { r: .4, mood: 'cheer' }); burst(0, 2, -1.2, 34, GOLD); solved(lineOf(o.then)); } } })),
});

// ---- Chapter 92A: Many tables -----------------------------------------------------------------------------------------------------------------
const FOUR_A: Row = {
  snacks: one(0, 'xksnacks', 'Lồng đèn Tết, ba món vặt, món nào cũng có ghim bản đồ: 各地的特色小吃.', 'New Year lanterns and three snacks, each with a map pin: 各地的特色小吃.', .9),
  student: one(1, 'xkstudent', 'Một học sinh ôm sách, giống hệt các bạn: 普通的学生.', 'A student with a book, just like the others: 普通的学生.', .9),
  society: one(2, 'xksociety', 'Mũ tốt nghiệp bỏ lại, bước vào phố đông người: 社会生活.', 'The graduation cap stays behind, and a busy street begins: 社会生活.', .9),
  peoples: one(3, 'xkpeoples', 'Nhiều người, trang phục mỗi người một khác: 不同的民族.', 'Many people, each dressed in their own way: 不同的民族.', .9),
};
const LINE_A = {
  student: V('我只是一个普通的学生: học sinh BÌNH THƯỜNG.', '我只是一个普通的学生: an ORDINARY student.'),
  society: V('毕业后他很快适应了社会生活: quen với đời sống XÃ HỘI.', '毕业后他很快适应了社会生活: life in SOCIETY.'),
  peoples: V('中国有很多不同的民族: nhiều DÂN TỘC khác nhau.', '中国有很多不同的民族: many ETHNIC GROUPS.'),
  snacks: V('春节能吃到各地的特色小吃: món vặt KHẮP NƠI.', '春节能吃到各地的特色小吃: snacks from ALL OVER.'),
  study: V('各国的学生都在这里学习中文: học sinh CÁC nước.', '各国的学生都在这里学习中文: students of VARIOUS countries.'),
  meeting: V('公司各个部门都在忙着开会: TỪNG phòng ban.', '公司各个部门都在忙着开会: EVERY SINGLE department.'),
  fruit: V('超市里卖着各种各样的水果: ĐỦ LOẠI trái cây.', '超市里卖着各种各样的水果: ALL KINDS of fruit.'),
};
const CALLS_A: Call[] = [
  { need: 'student', words: ['普通'], short: 'rv_s92_student', full: 'rv_s92_student_not', meant: LINE_A.student },
  { need: 'peoples', words: ['民族'], short: 'rv_s92_peoples', full: 'rv_s92_peoples_not', meant: LINE_A.peoples },
  { need: 'snacks', words: ['各地'], short: 'rv_s92_snacks', full: 'rv_s92_snacks_not', meant: LINE_A.snacks },
  { need: 'society', words: ['社会'], short: 'rv_s92_society', full: 'rv_s92_society_not', meant: LINE_A.society },
];
const EACH: Row = {
  fruit: one(0, 'xkfruit', 'Kệ siêu thị xếp dưa, táo, chuối, nho: 各种各样的水果.', 'Shelves of melons, apples, bananas and grapes: 各种各样的水果.', .9),
  spare: spare(1),
  study: one(2, 'xkstudy', 'Ba học sinh quanh tấm bảng 中文: 各国的学生.', 'Three students round a board that says 中文: 各国的学生.', .9),
  meeting: one(3, 'xkmeeting', 'Ba căn phòng, phòng nào cũng đang họp: 各个部门都在开会.', 'Three rooms with a meeting in each: 各个部门都在开会.', .9),
};
const EACH_CALLS: Call[] = [
  { need: 'meeting', words: ['各个'], short: 'rv_s92_meeting', full: 'rv_s92_meeting_not', meant: LINE_A.meeting },
  { need: 'fruit', words: ['各种'], short: 'rv_s92_fruit', full: 'rv_s92_fruit_not', meant: LINE_A.fruit },
  { need: 'study', words: ['各'], short: 'rv_s92_study', full: 'rv_s92_study_not', meant: LINE_A.study },
];

let turnA = 0;
const askA = (): void => { cook(-3.6, .2, { r: .4, mood: turnA === 0 ? 'wave' : '' }); show('xkhall', 3.6, -.3, .7); };
const doA = acts(() => turnA, ['xkguests', 'xkpeoples', 'xkdishes']);
const actA = (_: string[], right: boolean): void => { doA(right); if (right) turnA++; };
const ASKS_A: Errand[] = [
  { slots: [['欢迎', '忘记'], ['各地的', '月亮的'], ['朋友', '面条儿']], want: ['欢迎', '各地的', '朋友'], about: ['欢迎', '各地', '朋友'], line: lineOf('rv_s92_ask_welcome'), does: actA,
    say: V('Khách tới đầy cửa. Nói: CHÀO MỪNG BẠN BÈ KHẮP NƠI.', 'Guests fill the doorway. Say: WELCOME, FRIENDS FROM ALL OVER.'), said: V('Đúng! Khách vào hết rồi. Giờ báo cho nhà bếp.', 'Right! Everybody is in. Now tell the kitchen.'),
    gag: got => told(got.join(''), `${{ 欢迎: 'Chào mừng', 忘记: 'Quên' }[got[0]]} ${{ 朋友: 'bạn bè', 面条儿: 'mì sợi' }[got[2]]} ${{ 各地的: 'khắp nơi', 月亮的: 'trên mặt trăng' }[got[1]]}.`, `${{ 欢迎: 'Welcome', 忘记: 'Forget' }[got[0]]} the ${{ 朋友: 'friends', 面条儿: 'noodles' }[got[2]]} from ${{ 各地的: 'all over', 月亮的: 'the moon' }[got[1]]}.`, [
      V('Khách nhìn nhau rồi quay ra cửa. CHÀO MỪNG là 欢迎.', 'The guests look at each other and turn to leave. To WELCOME is 欢迎.'), V('Bát Giới bắc thang lên mái chờ khách. KHẮP NƠI là 各地.', 'Pigsy climbs on the roof to wait for them. ALL OVER is 各地.'), V('Bát mì được mời ngồi ghế đầu. BẠN BÈ là 朋友.', 'A bowl of noodles gets the best seat. FRIENDS is 朋友.')], got, ['欢迎', '各地的', '朋友']) },
  { slots: [['各个', '半个'], ['家庭', '饺子'], ['都来了', '都丢了']], want: ['各个', '家庭', '都来了'], about: ['各个', '家庭', '来'], line: lineOf('rv_s92_ask_families'), does: actA,
    say: V('Nhà bếp hỏi đã đủ chưa. Nói: TỪNG GIA ĐÌNH ĐỀU ĐẾN RỒI.', 'The kitchen asks who is here. Say: EVERY SINGLE FAMILY HAS COME.'), said: V('Đúng! Bếp nổi lửa. Còn một câu về món ăn.', 'Right! The stoves are lit. One more, about the food.'),
    gag: got => told(got.join(''), `${{ 各个: 'Từng', 半个: 'Nửa' }[got[0]]} ${{ 家庭: 'gia đình', 饺子: 'cái sủi cảo' }[got[1]]} đều ${{ 都来了: 'đến', 都丢了: 'lạc mất' }[got[2]]} rồi.`, `${{ 各个: 'Every single', 半个: 'Half a' }[got[0]]} ${{ 家庭: 'family', 饺子: 'dumpling' }[got[1]]} ${{ 都来了: 'has come', 都丢了: 'got lost' }[got[2]]}.`, [
      V('Bếp chỉ nấu nửa nồi cơm. TỪNG là 各个.', 'The kitchen cooks half a pot. EVERY SINGLE is 各个.'), V('Bác đầu bếp xếp ghế cho sủi cảo. GIA ĐÌNH là 家庭.', 'The cook sets out chairs for dumplings. A FAMILY is 家庭.'), V('Cả bếp bỏ nồi chạy đi tìm người. ĐẾN RỒI là 来了.', 'The whole kitchen runs out to search. HAS COME is 来了.')], got, ['各个', '家庭', '都来了']) },
  { slots: [['我们做了', '我们忘了'], ['各种', '半个'], ['菜', '椅子']], want: ['我们做了', '各种', '菜'], about: ['做', '各种', '菜'], line: lineOf('rv_s92_ask_dishes'), does: actA,
    say: V('Có vị khách hỏi hôm nay ăn gì. Nói: CHÚNG TÔI ĐÃ NẤU ĐỦ LOẠI MÓN.', 'A guest asks what is for lunch. Say: WE MADE ALL KINDS OF DISHES.'),
    gag: got => told(got.join(''), `Chúng tôi đã ${{ 我们做了: 'nấu', 我们忘了: 'quên' }[got[0]]} ${{ 各种: 'đủ loại', 半个: 'nửa' }[got[1]]} ${{ 菜: 'món', 椅子: 'cái ghế' }[got[2]]}.`, `We ${{ 我们做了: 'made', 我们忘了: 'forgot' }[got[0]]} ${{ 各种: 'all kinds of', 半个: 'half of the' }[got[1]]} ${{ 菜: 'dishes', 椅子: 'chairs' }[got[2]]}.`, [
      V('Khách nhìn bàn trống, bụng kêu ọt ọt. ĐÃ LÀM là 做了.', 'The guests see an empty table, and stomachs rumble. MADE is 做了.'), V('Cả phòng chia nhau nửa đĩa. ĐỦ LOẠI là 各种.', 'The whole hall shares half a plate. ALL KINDS is 各种.'), V('Bát Giới cắn thử chân ghế. MÓN ĂN là 菜.', 'Pigsy tries a bite of a chair leg. A DISH is 菜.')], got, ['我们做了', '各种', '菜']) },
];

type Home = 'sea' | 'hill' | 'city' | 'river';
const HOMES: Spot<Home>[] = [
  { k: 'river', x: -4.2, open: 'xkqhriver', full: 'xklhriver', is: V('Chỗ này: ngôi làng nhỏ bên sông.', 'This place: a small village by a river.') },
  { k: 'city', x: -1.4, open: 'xkqhcity', full: 'xklhcity', is: V('Chỗ này: thành phố nhiều nhà cao tầng.', 'This place: a city of tall buildings.') },
  { k: 'sea', x: 1.4, open: 'xkqhsea', full: 'xklhsea', is: V('Chỗ này: bờ biển có thuyền.', 'This place: the seaside, with a boat.') },
  { k: 'hill', x: 4.2, open: 'xkqhhill', full: 'xklhhill', is: V('Chỗ này: những ngôi nhà trên núi.', 'This place: houses on a mountain.') },
];
/** Each guest speaks of their own home. */
const FROM: Told<Home>[] = [
  { need: 'sea', key: 'rv_s92_to_sea', words: ['各种'], meant: V('我的家乡在海边，有各种各样的鱼: ở bờ biển, ĐỦ LOẠI cá.', '我的家乡在海边，有各种各样的鱼: by the sea, with ALL KINDS of fish.'), said: V('Đúng: bờ biển! Mời vị khách tiếp theo.', 'Right: the seaside! Next guest, please.') },
  { need: 'river', key: 'rv_s92_to_river', words: ['普通'], meant: V('我来自河边一个普通的小村: ngôi làng nhỏ BÌNH THƯỜNG bên sông.', '我来自河边一个普通的小村: an ORDINARY little village by a river.'), said: V('Đúng: làng bên sông! Còn hai vị khách.', 'Right: the village by the river! Two guests left.') },
  { need: 'hill', key: 'rv_s92_to_hill', words: ['民族'], meant: V('我住在山上，那里有很多民族: trên núi, có nhiều DÂN TỘC.', '我住在山上，那里有很多民族: on a mountain, with many ETHNIC GROUPS.'), said: V('Đúng: trên núi! Vị khách cuối.', 'Right: up the mountain! The last guest.') },
  { need: 'city', key: 'rv_s92_to_city', words: ['各'], meant: V('我在大城市工作，那里有各国的人: thành phố lớn, người CÁC nước.', '我在大城市工作，那里有各国的人: a big city, with people of VARIOUS countries.'), said: V('', '') },
];

const ONE: Record<string, Step> = {
  rv_s92a_intro: hall(halves(tell({
    who: 'villager', name: () => COOK, line: () => 'rv_s92_open', next: 'rv_s92a_teach1', watch: ROOM,
    enter: () => { fresh(); show('xkslips', -2.6, -3, .95); cook(.2, -2.6, { r: -.2, mood: 'wave' }); show('xkhall', 2.6, -3, .95); place(4.9, .7); },
    text: () => V('Nhà ăn chung nhận gửi phiếu trả lời. Trên bàn là bát từ khắp tỉnh.', 'The dining hall will carry the reply slips. Bowls from all over the province are out.'),
  }))),
  rv_s92a_teach1: hall(teach({
    who: 'sandy', next: 'rv_s92a_signs',
    list: [
      { ch: '普', word: '普通', only: PARTS.普, say: V('Phần trên có sẵn. Viết 日 mặt trời bên dưới: 普, chiếu khắp. 普通: BÌNH THƯỜNG!', 'The top is there. Write 日, the sun, under it: 普, over all. 普通: ORDINARY!'), does: alone('xkstudent') },
      { ch: '社', word: '社会', only: PARTS.社, say: V('礻 có sẵn. Viết 土 đất bên phải: 社. 社 + 会 họp lại: XÃ HỘI!', '礻 is there. Write 土, earth, on the right: 社. 社 + 会, to gather: SOCIETY!'), does: alone('xksociety') },
      { ch: '民', word: '民族', say: V('民: người dân. 民 + 族 dòng họ: DÂN TỘC!', '民: the people. 民 + 族, a clan: an ETHNIC GROUP!'), does: alone('xkpeoples') },
      { ch: '地', word: '各地', only: PARTS.地, say: V('土 có sẵn. Viết 也 bên phải: 地, đất. 各地: KHẮP NƠI!', '土 is there. Write 也 on the right: 地, land. 各地: ALL OVER!'), does: alone('xksnacks') },
    ],
    after: V('Khách 各地 tới, mà ai cũng là người 普通 như mình.', 'The guests are from 各地, and they are 普通 people like you.'),
  })),
  rv_s92a_signs: hall(impostor({
    who: 'sandy', words: ['普通', '社会', '民族', '各地', '警察', '停止', '勇敢'], next: 'rv_s92a_hear1',
    say: V('Thẻ trên bàn bị xếp lẫn, mỗi lượt có một thẻ sai. Cái nào?', 'The cards on the tables are muddled, and each time one is wrong. Which one?'),
    after: V('Thẻ nào về bàn nấy. Giờ nghe khách nói!', 'Every card is on its table. Now listen to the guests!'),
    rounds: [
      { said: V('Đúng! Học sinh như bao bạn khác là 普通. Thêm lượt nữa.', 'Right! A student like any other is 普通. Once more.'), stands: [
        { hz: '社会', under: thing('xksociety', .9), no: V('Bước vào phố đông: 社会 đúng rồi.', 'Out into the busy street: 社会 is right.'), words: ['社会'] },
        { hz: '警察', under: thing('xkstudent', .9), lies: true, truth: '普通', words: ['警察', '普通'] },
        { hz: '各地', under: thing('xksnacks', .9), no: V('Món nào cũng có ghim bản đồ: 各地 đúng rồi.', 'Every snack has its map pin: 各地 is right.'), words: ['各地'] },
      ] },
      { said: V('Đúng! Mỗi người một kiểu trang phục là 民族. Lượt cuối.', 'Right! Each in their own dress: 民族. Last one.'), stands: [
        { hz: '停止', under: thing('xkpeoples', .9), lies: true, truth: '民族', words: ['停止', '民族'] },
        { hz: '普通', under: thing('xkstudent', .9), no: V('Giống các bạn: 普通 đúng rồi.', 'Like all the others: 普通 is right.'), words: ['普通'] },
        { hz: '社会', under: thing('xksociety', .9), no: V('Phố xá và người đi làm: 社会 đúng rồi.', 'Streets and people at work: 社会 is right.'), words: ['社会'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '民族', under: thing('xkpeoples', .9), no: V('Nhiều dân tộc nắm tay nhau: 民族 đúng rồi.', 'Many groups, hand in hand: 民族 is right.'), words: ['民族'] },
        { hz: '普通', under: thing('xkstudent', .9), no: V('Một học sinh bình thường: 普通 đúng rồi.', 'An ordinary student: 普通 is right.'), words: ['普通'] },
        { hz: '勇敢', under: thing('xksnacks', .9), lies: true, truth: '各地', words: ['勇敢', '各地'] },
      ] },
    ],
  })),
  rv_s92a_hear1: hall(heard(GUEST, hearFour({
    row: FOUR_A, calls: CALLS_A, next: 'rv_s92a_ink1', name: () => GUEST, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Khách nói chuyện quanh bàn. Nghe từng câu rồi tới đúng hình!', 'The guests talk around the table. Listen to each, and go to the right picture!'),
    after: V('Bốn câu chuyện, bốn bức hình!', 'Four stories, four pictures!'),
  }))),
  rv_s92a_ink1: hall(mend({
    who: 'tripitaka', words: ['普通', '社会', '民族', '各地'], trace: true, hide: true, next: 'rv_s92a_teach2',
    get only() { return { 普: PARTS.普, 社: PARTS.社, 地: PARTS.地 }; },
    holes: [
      { hz: '普通', at: 0, caption: V('bình thường', 'ordinary'), line: '普通' },
      { hz: '社会', at: 0, caption: V('xã hội', 'society'), line: '社会' },
      { hz: '民族', at: 0, caption: V('dân tộc', 'an ethnic group'), line: '民族' },
      { hz: '各地', at: 1, caption: V('khắp nơi', 'all over'), line: '各地' },
    ],
    say: i => [V('Nước canh làm nhòe thẻ! “BÌNH THƯỜNG”: chữ đầu, 普.', 'Soup has smudged the cards! “ORDINARY”: the first character, 普.'), V('“XÃ HỘI”: chữ đầu, 社.', '“SOCIETY”: the first character, 社.'), V('“DÂN TỘC”: chữ đầu, 民.', '“ETHNIC GROUP”: the first character, 民.'), V('“KHẮP NƠI”: chữ cuối, 地.', '“ALL OVER”: the last character, 地.')][i],
    after: V('Thẻ đọc được rồi. Còn ba chữ 各!', 'The cards can be read. Three words with 各 are next!'),
  })),
  rv_s92a_teach2: hall(teach({
    who: 'tripitaka', next: 'rv_s92a_read',
    list: [
      { ch: '各', word: '各', say: V('夂 bàn chân + 口 cái miệng: 各, MỖI, CÁC!', '夂, a foot, + 口, a mouth: 各, EACH, VARIOUS!'), does: alone('xkstudy') },
      { ch: '个', word: '各个', say: V('个 đếm từng cái. 各 + 个: TỪNG CÁI MỘT!', '个 counts one by one. 各 + 个: EVERY SINGLE one!'), does: alone('xkmeeting') },
      { ch: '种', word: '各种', only: PARTS.种, say: V('禾 cây lúa có sẵn. Viết 中 bên phải: 种, loại. 各 + 种: ĐỦ LOẠI!', '禾, grain, is there. Write 中 on the right: 种, a kind. 各 + 种: ALL KINDS!'), does: alone('xkfruit') },
    ],
    after: V('各 đứng trước 国, 各个 nói từng phần một, 各种 nói nhiều loại.', '各 goes before 国, 各个 takes them one by one, and 各种 is about kinds.'),
  })),
  rv_s92a_read: hall(readTo({
    who: 'sandy', name: V('Ba mẩu giấy dưới bát', 'Three notes under the bowls'), label: GO, button: HERE, words: ['各', '各个', '各种'], row: EACH, next: 'rv_s92a_hear2',
    say: V('Dưới ba cái bát có ba mẩu giấy. Đọc từng mẩu: nó thuộc về hình nào?', 'Three notes were under the bowls. Read each one: which picture does it belong to?'),
    after: V('Mẩu nào về chỗ nấy!', 'Every note is in its place!'),
    notices: [
      { line: 'rv_s92_study', words: ['各'], need: 'study', meant: LINE_A.study, said: V('Đúng: lớp học tiếng Trung! Mẩu tiếp theo.', 'Right: the Chinese class! Next note.') },
      { line: 'rv_s92_fruit', words: ['各种'], need: 'fruit', meant: LINE_A.fruit, said: V('Đúng: kệ trái cây! Còn một mẩu.', 'Right: the fruit shelves! One left.') },
      { line: 'rv_s92_meeting', words: ['各个'], need: 'meeting', meant: LINE_A.meeting, said: V('', '') },
    ],
  })),
  rv_s92a_hear2: hall(heard(COOK, hearFour({
    row: EACH, calls: EACH_CALLS, next: 'rv_s92a_say', name: () => COOK, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Giờ không nhìn chữ nữa. Nghe bác đầu bếp đọc rồi tới đúng hình!', 'No text this time. Listen to the cook, and go to the right picture!'),
    after: V('Ba chữ 各, không lẫn chữ nào!', 'Three words with 各, and none mixed up!'),
  }))),
  rv_s92a_say: hall(counted(() => { turnA = 0; }, errands(beside(askA), {
    who: 'wukong', words: ['欢迎', '各地', '朋友', '各个', '家庭', '来', '做', '各种', '菜'], whole: true, next: 'rv_s92a_ink2',
    after: V('Khách đã vào, bếp đã nấu: bữa trưa bắt đầu!', 'The guests are in and the food is cooked: lunch begins!'), rounds: ASKS_A,
  }))),
  rv_s92a_ink2: hall(mend({
    who: 'tripitaka', words: ['各', '各个', '各种', '社会'], hide: true, next: 'rv_s92a_homes',
    get only() { return { 种: PARTS.种, 社: PARTS.社 }; },
    holes: [
      { hz: '各', at: 0, caption: V('mỗi, các', 'each, various'), line: '各' },
      { hz: '各个', at: 1, caption: V('từng cái một', 'every single one'), line: '各个' },
      { hz: '各种', at: 1, caption: V('đủ loại', 'all kinds'), line: '各种' },
      { hz: '社会', at: 0, caption: V('xã hội', 'society'), line: '社会' },
    ],
    say: i => [V('Viết thẻ mới từ trí nhớ! “MỖI, CÁC”: 各.', 'Write new cards from memory! “EACH, VARIOUS”: 各.'), V('“TỪNG CÁI MỘT”: chữ cuối, 个.', '“EVERY SINGLE ONE”: the last character, 个.'), V('“ĐỦ LOẠI”: chữ cuối, 种.', '“ALL KINDS”: the last character, 种.'), V('“XÃ HỘI”: chữ đầu, 社.', '“SOCIETY”: the first character, 社.')][i],
    after: V('Thẻ xong rồi. Giờ hỏi xem khách từ đâu tới!', 'The cards are ready. Now ask the guests where they come from!'),
  })),
  rv_s92a_homes: hall(heard(GUEST, filling(HOMES, FROM, {
    label: V('Nghe rồi tìm quê của khách', 'Listen and find the guest’s home'), words: ['各种', '普通', '民族', '各'], next: 'rv_s92a_seats', button: V('Quê ở đây', 'This is home'), slip: 'xkmenus',
    say: V('Mỗi vị khách tự kể về quê mình. Nghe rồi tới đúng nơi trên bản đồ!', 'Each guest tells you about home. Listen, and go to the right place on the map!'),
    oops: V('Vị khách mỉm cười kể lại.', 'The guest smiles and tells it again.'), after: V('Bốn người, bốn quê, một bàn ăn!', 'Four people, four homes, one table!'),
  }))),
  rv_s92a_seats: hall(chosen({
    label: V('Vị khách nào?', 'Which guest?'), next: 'rv_s92a_pig', line: 'rv_s92_swap', then: 'rv_s92_askthem', button: V('Người này', 'This one'),
    say: V('Mọi người vừa đổi chỗ, bát thì đứng yên. Hình nào đúng với câu vừa nghe?', 'Everybody changed seats, and the bowls stayed. Which picture fits what you hear?'),
    after: V('Cái bát không biết ai ngồi trước nó. Muốn biết thì hỏi!', 'A bowl does not know who sits behind it. To find out, ask!'),
    boards: [
      { k: 'fishsea', what: 'xkseatfishsea', no: V('Người này kể về biển. Đừng đoán theo bát cá: câu nói là 来自山上, từ trên núi!', 'This guest talks of the sea. Don’t guess by the fish: it says 来自山上, from the mountains!') },
      { k: 'noodlehill', what: 'xkseatnoodlehill', no: V('Người này đúng là từ núi, nhưng đang ăn mì. Câu nói là 吃鱼的人, người ăn cá!', 'This one is from the mountains, and is eating noodles. It says 吃鱼的人, the one eating fish!') },
      { k: 'fishhill', what: 'xkseatfishhill' },
    ],
  })),
  rv_s92a_pig: hall(readable(lies({
    words: ['普通', '各种', '各个', '社会'], next: 'rv_s92a_end',
    say: V('Bát Giới đọc nhãn dưới từng hình. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy reads out the label under each picture. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới nói mình là khách của 各地, nên xin mỗi bàn một bát.', 'Pigsy says he is a guest from 各地, so he asks for one bowl at each table.'),
    rounds: [
      { line: lineOf('rv_s92_fruit'), honest: true, words: ['各种'], no: V('Dưa, táo, chuối, nho: 各种各样的水果 nói đúng!', 'Melons, apples, bananas, grapes: 各种各样的水果 is true!'), scene: () => show('xkfruit', 1.4, .1, .95) },
      { line: lineOf('rv_s92_meeting'), honest: false, words: ['各个'], no: V('Đây là một học sinh ôm sách, đâu có phòng ban nào họp!', 'That is a student with a book, and no department is meeting!'), scene: () => show('xkstudent', 1.4, .1, .95) },
      { line: lineOf('rv_s92_society'), honest: true, words: ['社会'], no: V('Rời trường, bước vào phố đông: 社会生活 nói đúng!', 'Out of school and into the busy street: 社会生活 is true!'), scene: () => show('xksociety', 1.4, .1, .95) },
      { line: lineOf('rv_s92_student'), honest: false, words: ['普通'], no: V('Đây là kệ trái cây, không có học sinh nào cả!', 'Those are shelves of fruit, and there is no student at all!'), scene: () => show('xkfruit', 1.4, .1, .95) },
    ],
  }))),
  rv_s92a_end: hall({
    who: 'wukong', read: true, apart: true, next: 'rv_s92b_intro', watch: () => ROOM, card: () => wonCard(BOWL_A, g),
    enter: () => { show('xkguests', -2.6, -3, .95); cook(.2, -2.6, { r: .1, mood: 'cheer' }); place(4.9, .6); tomorrow(...BOWL_A); sfx.win(); later(.6, () => say(lineOf('rv_s92_seated'))); },
    say: V('大家都有座位了: ai cũng có chỗ, phiếu ghi rõ quê từng người. Nhưng bếp thiếu đồ. Nghỉ ở đây hay đi tiếp?', '大家都有座位了: everybody has a seat, and the slips name each home. But the kitchen is short of food. Rest here, or go on?'),
  }),
};

// ---- Chapter 92B: What is missing ---------------------------------------------------------------------------------------------------------------
const FOUR_B: Row = {
  date: one(0, 'xkdate', 'Kính lúp soi ngày in trên gói đồ ăn: 看生产日期.', 'A magnifying glass on the date of a packet: 看生产日期.', .9),
  food: one(1, 'xkfood', 'Một bàn kín đĩa, đĩa nào cũng khác: 种类很多样.', 'A table full of plates, all different: 种类很多样.', .9),
  lunch: one(2, 'xklunch', 'Đồng hồ 12:00, khay cơm, hai người bạn: 去学校食堂吃饭.', 'A clock at 12:00, a tray and two friends: 去学校食堂吃饭.', .9),
  book: one(3, 'xkbook', 'Cuốn sách mở ra, bao nhiêu thứ bay lên: 内容非常丰富.', 'An open book, with all sorts of things flying out: 内容非常丰富.', .9),
};
const LINE_B = {
  food: V('这里的食物种类很多样: các loại món ăn rất ĐA DẠNG.', '这里的食物种类很多样: the food is very VARIED.'),
  book: V('这本书的内容非常丰富: nội dung rất PHONG PHÚ.', '这本书的内容非常丰富: the content is RICH.'),
  date: V('买食品时要注意看生产日期: khi mua THỰC PHẨM.', '买食品时要注意看生产日期: when you buy FOOD.'),
  lunch: V('中午我们一起去学校食堂吃饭吧: ăn ở NHÀ ĂN trường.', '中午我们一起去学校食堂吃饭吧: eat in the school CANTEEN.'),
  fridge: V('冰箱里的食物已经不多了: THỨC ĂN trong tủ lạnh.', '冰箱里的食物已经不多了: the FOOD in the fridge.'),
  hotel: V('这家酒店提供免费早餐: CUNG CẤP bữa sáng miễn phí.', '这家酒店提供免费早餐: it PROVIDES free breakfast.'),
  worker: V('我们公司现在很缺有经验的人: rất THIẾU người.', '我们公司现在很缺有经验的人: very SHORT OF people.'),
};
const CALLS_B: Call[] = [
  { need: 'book', words: ['丰富'], short: 'rv_s92_book', full: 'rv_s92_book_not', meant: LINE_B.book },
  { need: 'lunch', words: ['食堂'], short: 'rv_s92_lunch', full: 'rv_s92_lunch_not', meant: LINE_B.lunch },
  { need: 'food', words: ['多样'], short: 'rv_s92_food', full: 'rv_s92_food_not', meant: LINE_B.food },
  { need: 'date', words: ['食品'], short: 'rv_s92_date', full: 'rv_s92_date_not', meant: LINE_B.date },
];
const NEED: Row = {
  worker: one(0, 'xkworker', 'Hai người làm việc, một ghế trống có dấu hỏi: 很缺有经验的人.', 'Two people at work and an empty chair: 很缺有经验的人.', .9),
  hotel: one(1, 'xkhotel', 'Giường khách sạn, khay bữa sáng ghi 0: 提供免费早餐.', 'A hotel bed, and a breakfast tray marked 0: 提供免费早餐.', .9),
  fridge: one(2, 'xkfridge', 'Tủ lạnh mở, chỉ còn một quả trứng: 食物已经不多了.', 'An open fridge with one egg left: 食物已经不多了.', .9),
  spare: spare(3),
};
const NEED_CALLS: Call[] = [
  { need: 'hotel', words: ['提供'], short: 'rv_s92_hotel', full: 'rv_s92_hotel_not', meant: LINE_B.hotel },
  { need: 'worker', words: ['缺'], short: 'rv_s92_worker', full: 'rv_s92_worker_not', meant: LINE_B.worker },
  { need: 'fridge', words: ['食物'], short: 'rv_s92_fridge', full: 'rv_s92_fridge_not', meant: LINE_B.fridge },
];

let turnB = 0;
const askB = (): void => { cook(-3.6, .2, { r: .4, mood: turnB === 0 ? 'wave' : '' }); show('xklist', 3.6, -.3, .7); };
const doB = acts(() => turnB, ['xklunch', 'xklpegg', 'xkfood']);
const actB = (_: string[], right: boolean): void => { doB(right); if (right) turnB++; };
const ASKS_B: Errand[] = [
  { slots: [['食堂', '动物园'], ['提供', '忘记了'], ['午饭', '帽子']], want: ['食堂', '提供', '午饭'], about: ['食堂', '提供', '午饭'], line: lineOf('rv_s92_ask_lunch'), does: actB,
    say: V('Khách ngoài cửa còn ngập ngừng. Nói: NHÀ ĂN CUNG CẤP BỮA TRƯA.', 'Some guests still wait at the door. Say: THE CANTEEN PROVIDES LUNCH.'), said: V('Đúng! Khách vào xếp hàng. Giờ gọi người đi chợ.', 'Right! The guests line up. Now send for supplies.'),
    gag: got => told(got.join(''), `${{ 食堂: 'Nhà ăn', 动物园: 'Vườn thú' }[got[0]]} ${{ 提供: 'cung cấp', 忘记了: 'quên mất' }[got[1]]} ${{ 午饭: 'bữa trưa', 帽子: 'cái mũ' }[got[2]]}.`, `The ${{ 食堂: 'canteen', 动物园: 'zoo' }[got[0]]} ${{ 提供: 'provides', 忘记了: 'forgot' }[got[1]]} ${{ 午饭: 'lunch', 帽子: 'hats' }[got[2]]}.`, [
      V('Cả đoàn khách kéo sang xem gấu trúc ăn tre. NHÀ ĂN là 食堂.', 'The guests go off to watch a panda eat bamboo. A CANTEEN is 食堂.'), V('Khách thở dài, bác đầu bếp vội xua tay. CUNG CẤP là 提供.', 'The guests sigh, and the cook waves both hands. To PROVIDE is 提供.'), V('Ai cũng đội mũ mà bụng vẫn đói. BỮA TRƯA là 午饭.', 'Everybody has a hat, and nobody has eaten. LUNCH is 午饭.')], got, ['食堂', '提供', '午饭']) },
  { slots: [['厨房', '月亮'], ['还缺', '不要'], ['鸡蛋', '沙发']], want: ['厨房', '还缺', '鸡蛋'], about: ['厨房', '缺', '鸡蛋'], line: lineOf('rv_s92_ask_egg'), does: actB,
    say: V('Người đi chợ cầm sẵn giỏ. Nói: NHÀ BẾP CÒN THIẾU TRỨNG.', 'Somebody is ready with a basket. Say: THE KITCHEN IS STILL SHORT OF EGGS.'), said: V('Đúng! Trứng về đủ. Còn lời mời cuối.', 'Right! Here come the eggs. One last invitation.'),
    gag: got => told(got.join(''), `${{ 厨房: 'Nhà bếp', 月亮: 'Mặt trăng' }[got[0]]} ${{ 还缺: 'còn thiếu', 不要: 'không cần' }[got[1]]} ${{ 鸡蛋: 'trứng', 沙发: 'ghế sofa' }[got[2]]}.`, `The ${{ 厨房: 'kitchen', 月亮: 'moon' }[got[0]]} ${{ 还缺: 'is still short of', 不要: 'does not want' }[got[1]]} ${{ 鸡蛋: 'eggs', 沙发: 'sofas' }[got[2]]}.`, [
      V('Người đi chợ ngẩng nhìn trời, tìm cái thang. NHÀ BẾP là 厨房.', 'The shopper looks up at the sky for a ladder. A KITCHEN is 厨房.'), V('Trứng được chở trả về trại gà. CÒN THIẾU là 还缺.', 'The eggs go back to the farm. STILL SHORT OF is 还缺.'), V('Ghế sofa mới kẹt ngay cửa bếp. TRỨNG là 鸡蛋.', 'A new sofa is stuck in the kitchen door. EGGS is 鸡蛋.')], got, ['厨房', '还缺', '鸡蛋']) },
  { slots: [['这里的', '梦里的'], ['食物', '裙子'], ['很丰富', '很害怕']], want: ['这里的', '食物', '很丰富'], about: ['这里', '食物', '丰富'], line: lineOf('rv_s92_ask_rich'), does: actB,
    say: V('Đài làng hỏi bữa trưa thế nào. Nói: ĐỒ ĂN Ở ĐÂY RẤT PHONG PHÚ.', 'The village radio asks about the lunch. Say: THE FOOD HERE IS PLENTIFUL.'),
    gag: got => told(got.join(''), `${{ 食物: 'Đồ ăn', 裙子: 'Váy' }[got[1]]} ${{ 这里的: 'ở đây', 梦里的: 'trong mơ' }[got[0]]} ${{ 很丰富: 'rất phong phú', 很害怕: 'rất sợ' }[got[2]]}.`, `The ${{ 食物: 'food', 裙子: 'skirts' }[got[1]]} ${{ 这里的: 'here', 梦里的: 'in dreams' }[got[0]]} ${{ 很丰富: 'is plentiful', 很害怕: 'is afraid' }[got[2]]}.`, [
      V('Thính giả nhắm mắt đi ngủ để được ăn. Ở ĐÂY là 这里.', 'The listeners go to sleep to get some. HERE is 这里.'), V('Người ta mang vải tới thay vì mang bát. ĐỒ ĂN là 食物.', 'People arrive with cloth, and not with bowls. FOOD is 食物.'), V('Bát canh run lên bần bật. PHONG PHÚ là 丰富.', 'The soup trembles in its bowl. PLENTIFUL is 丰富.')], got, ['这里的', '食物', '很丰富']) },
];

/** The supply list with a word gone. */
const LIST: Scene[] = [
  { strip: 'xkseqfridge', start: '冰箱里的□已经不多了。', want: '食物', signs: ['食堂', '食物', '提供'], line: 'rv_s92_fridge', words: ['食物'], about: V('Tủ lạnh gần như trống trơn.', 'The fridge is almost empty.'), said: V('Đúng: thứ ở trong tủ lạnh là 食物. Dòng tiếp theo.', 'Right: what is in a fridge is 食物. Next line.'),
    oops: { 食堂: ['xklunch', V('食堂 là cả một nhà ăn, sao nhét vừa tủ lạnh! THỨC ĂN: 食物!', '食堂 is a whole canteen, too big for a fridge! FOOD: 食物!')], 提供: ['xkhotel', V('提供 là cung cấp, một việc làm. Trong tủ là một thứ: 食物!', '提供 is to provide, something one does. In the fridge is a thing: 食物!')] } },
  { strip: 'xkseqhotel', start: '这家酒店□免费早餐。', want: '提供', signs: ['提供', '缺', '食品'], line: 'rv_s92_hotel', words: ['提供'], about: V('Khay bữa sáng không mất tiền đặt cạnh giường.', 'A breakfast tray that costs nothing stands by the bed.'), said: V('Đúng: khách sạn 提供 bữa sáng. Dòng cuối.', 'Right: the hotel 提供 breakfast. Last line.'),
    oops: { 缺: ['xkworker', V('Khay đang ở ngay đó, đâu có thiếu. Khách sạn CUNG CẤP: 提供!', 'The tray is right there, so nothing is lacking. The hotel PROVIDES: 提供!')], 食品: ['xkdate', V('食品 là thực phẩm. Câu còn thiếu việc khách sạn LÀM: 提供!', '食品 is foodstuff. The sentence needs what the hotel DOES: 提供!')] } },
  { strip: 'xkseqworker', start: '我们公司现在很□有经验的人。', want: '缺', signs: ['丰富', '食物', '缺'], line: 'rv_s92_worker', words: ['缺'], about: V('Một cái ghế trống đợi người.', 'An empty chair waits for somebody.'), said: V('', ''),
    oops: { 丰富: ['xkbook', V('丰富 là phong phú, mà ghế thì đang trống. THIẾU người: 缺!', '丰富 is plentiful, and the chair is empty. SHORT OF people: 缺!')], 食物: ['xkfridge', V('Đồng nghiệp mới đâu phải thức ăn! THIẾU người: 缺!', 'A new colleague is no food! SHORT OF people: 缺!')] } },
];

type Pocket = 'egg' | 'milk' | 'rice' | 'fruit';
const POCKETS: Spot<Pocket>[] = [
  { k: 'fruit', x: -4.2, open: 'xkqpfruit', full: 'xklpfruit', is: V('Túi này dành cho trái cây.', 'This pocket is for fruit.') },
  { k: 'egg', x: -1.4, open: 'xkqpegg', full: 'xklpegg', is: V('Túi này dành cho trứng.', 'This pocket is for eggs.') },
  { k: 'rice', x: 1.4, open: 'xkqprice', full: 'xklprice', is: V('Túi này dành cho gạo.', 'This pocket is for rice.') },
  { k: 'milk', x: 4.2, open: 'xkqpmilk', full: 'xklpmilk', is: V('Túi này dành cho sữa.', 'This pocket is for milk.') },
];
const LACKS: Told<Pocket>[] = [
  { need: 'egg', key: 'rv_s92_to_egg', words: ['缺'], meant: V('厨房里缺鸡蛋，不缺菜: THIẾU trứng, không thiếu rau.', '厨房里缺鸡蛋，不缺菜: SHORT OF eggs, and not of vegetables.'), said: V('Đúng: trứng! Phiếu tiếp theo.', 'Right: eggs! Next slip.') },
  { need: 'rice', key: 'rv_s92_to_rice', words: ['多样'], meant: V('水果很多样，可是米不够: trái cây ĐA DẠNG, nhưng gạo không đủ.', '水果很多样，可是米不够: the fruit is VARIED, but there is not enough rice.'), said: V('Đúng: thiếu gạo, không phải trái cây! Còn hai phiếu.', 'Right: rice is short, and fruit is not! Two slips left.') },
  { need: 'milk', key: 'rv_s92_to_milk', words: ['提供'], meant: V('请给我们提供一些牛奶: xin CUNG CẤP ít sữa.', '请给我们提供一些牛奶: please PROVIDE some milk.'), said: V('Đúng: sữa! Phiếu cuối.', 'Right: milk! The last slip.') },
  { need: 'fruit', key: 'rv_s92_to_fruit', words: ['食堂'], meant: V('明天食堂需要水果: ngày mai NHÀ ĂN cần trái cây.', '明天食堂需要水果: the CANTEEN needs fruit tomorrow.'), said: V('', '') },
];

const TWO: Record<string, Step> = {
  rv_s92b_intro: hall(halves(tell({
    who: 'villager', name: () => COOK, line: () => 'rv_s92_lacking', next: 'rv_s92b_teach1', watch: ROOM,
    enter: () => { fresh(); show('xklist', -2.6, -3, .95); cook(.2, -2.6, { r: -.2, mood: 'wave' }); show('xkfridge', 2.6, -3, .95); place(4.9, .7); },
    text: () => V('Khách đông hơn dự tính. Bác đầu bếp mở tủ lạnh rồi cầm danh sách lên.', 'More guests came than planned. The cook opens the fridge and picks up the list.'),
  }))),
  rv_s92b_teach1: hall(teach({
    who: 'sandy', next: 'rv_s92b_signs',
    list: [
      { ch: '样', word: '多样', only: PARTS.样, say: V('木 có sẵn. Viết 羊 bên phải: 样, kiểu. 多 nhiều + 样: ĐA DẠNG!', '木 is there. Write 羊 on the right: 样, a kind. 多, many, + 样: VARIED!'), does: alone('xkfood') },
      { ch: '富', word: '丰富', only: PARTS.富, say: V('Mái nhà 宀 có sẵn. Viết 田 ruộng bên dưới: 富, giàu. 丰富: PHONG PHÚ!', 'The roof 宀 is there. Write 田, a field, under it: 富, rich. 丰富: PLENTIFUL!'), does: alone('xkbook') },
      { ch: '品', word: '食品', only: PARTS.品, say: V('Một 口 có sẵn. Viết thêm hai 口: 品, món hàng. 食品: THỰC PHẨM!', 'One 口 is there. Write two more: 品, goods. 食品: FOODSTUFF!'), does: alone('xkdate') },
      { ch: '堂', word: '食堂', only: PARTS.堂, say: V('Phần trên có sẵn. Viết 土 bên dưới: 堂, gian nhà lớn. 食堂: NHÀ ĂN!', 'The top is there. Write 土 under it: 堂, a hall. 食堂: a CANTEEN!'), does: alone('xklunch') },
    ],
    after: V('食品 có bao bì và ngày tháng. 食堂 là nơi ăn cơm.', '食品 has a packet and a date. 食堂 is where one eats.'),
  })),
  rv_s92b_signs: hall(impostor({
    who: 'sandy', words: ['多样', '丰富', '食品', '食堂', '警察', '停止', '勇敢'], next: 'rv_s92b_hear1',
    say: V('Nhãn trong kho bị dán lẫn, mỗi lượt một nhãn sai. Cái nào?', 'The labels in the store are muddled, one of them wrong each time. Which one?'),
    after: V('Kho gọn rồi. Giờ nghe đài đọc!', 'The store is tidy. Now listen to the radio!'),
    rounds: [
      { said: V('Đúng! Gói đồ có ngày in là 食品. Thêm lượt nữa.', 'Right! A packet with a date is 食品. Once more.'), stands: [
        { hz: '停止', under: thing('xkdate', .9), lies: true, truth: '食品', words: ['停止', '食品'] },
        { hz: '食堂', under: thing('xklunch', .9), no: V('Khay cơm lúc 12:00: 食堂 đúng rồi.', 'A tray at 12:00: 食堂 is right.'), words: ['食堂'] },
        { hz: '多样', under: thing('xkfood', .9), no: V('Đĩa nào cũng khác: 多样 đúng rồi.', 'No two plates alike: 多样 is right.'), words: ['多样'] },
      ] },
      { said: V('Đúng! Sách đầy ắp mọi thứ là 丰富. Lượt cuối.', 'Right! A book full of things is 丰富. Last one.'), stands: [
        { hz: '食品', under: thing('xkdate', .9), no: V('Bao bì có ngày: 食品 đúng rồi.', 'A packet with a date: 食品 is right.'), words: ['食品'] },
        { hz: '警察', under: thing('xkbook', .9), lies: true, truth: '丰富', words: ['警察', '丰富'] },
        { hz: '食堂', under: thing('xklunch', .9), no: V('Nhà ăn giờ trưa: 食堂 đúng rồi.', 'The canteen at noon: 食堂 is right.'), words: ['食堂'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '丰富', under: thing('xkbook', .9), no: V('Nội dung đầy ắp: 丰富 đúng rồi.', 'Full of content: 丰富 is right.'), words: ['丰富'] },
        { hz: '多样', under: thing('xkfood', .9), no: V('Đủ kiểu món: 多样 đúng rồi.', 'All sorts of dishes: 多样 is right.'), words: ['多样'] },
        { hz: '勇敢', under: thing('xklunch', .9), lies: true, truth: '食堂', words: ['勇敢', '食堂'] },
      ] },
    ],
  })),
  rv_s92b_hear1: hall(heard(RADIO, hearFour({
    row: FOUR_B, calls: CALLS_B, next: 'rv_s92b_ink1', name: () => RADIO, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Đài làng đọc bốn mẩu tin giờ trưa. Nghe rồi tới đúng hình!', 'The village radio reads four lunchtime notes. Listen, and go to the right picture!'),
    after: V('Bốn mẩu tin, không lẫn mẩu nào!', 'Four notes, and none mixed up!'),
  }))),
  rv_s92b_ink1: hall(mend({
    who: 'tripitaka', words: ['多样', '丰富', '食品', '食堂'], trace: true, hide: true, next: 'rv_s92b_teach2',
    get only() { return { 样: PARTS.样, 富: PARTS.富, 品: PARTS.品, 堂: PARTS.堂 }; },
    holes: [
      { hz: '多样', at: 1, caption: V('đa dạng', 'varied'), line: '多样' },
      { hz: '丰富', at: 1, caption: V('phong phú', 'plentiful'), line: '丰富' },
      { hz: '食品', at: 1, caption: V('thực phẩm', 'foodstuff'), line: '食品' },
      { hz: '食堂', at: 1, caption: V('nhà ăn', 'a canteen'), line: '食堂' },
    ],
    say: i => [V('Hơi nước làm bong nhãn! “ĐA DẠNG”: chữ cuối, 样.', 'Steam took the labels off! “VARIED”: the last character, 样.'), V('“PHONG PHÚ”: chữ cuối, 富.', '“PLENTIFUL”: the last character, 富.'), V('“THỰC PHẨM”: chữ cuối, 品.', '“FOODSTUFF”: the last character, 品.'), V('“NHÀ ĂN”: chữ cuối, 堂.', '“A CANTEEN”: the last character, 堂.')][i],
    after: V('Nhãn đủ rồi. Nhưng kho vẫn thiếu đồ!', 'The labels are back. But the store still lacks things!'),
  })),
  rv_s92b_teach2: hall(teach({
    who: 'tripitaka', next: 'rv_s92b_read',
    list: [
      { ch: '物', word: '食物', only: PARTS.物, say: V('牛 có sẵn. Viết 勿 bên phải: 物, đồ vật. 食 ăn + 物: THỨC ĂN!', '牛 is there. Write 勿 on the right: 物, a thing. 食, to eat, + 物: FOOD!'), does: alone('xkfridge') },
      { ch: '供', word: '提供', only: PARTS.供, say: V('亻 có sẵn. Viết 共 bên phải: 供, cấp cho. 提供: CUNG CẤP!', '亻 is there. Write 共 on the right: 供, to supply. 提供: to PROVIDE!'), does: alone('xkhotel') },
      { ch: '缺', word: '缺', only: PARTS.缺, say: V('缶 cái vò có sẵn. Viết 夬 bên phải: vò bị mẻ, 缺, THIẾU!', '缶, a jar, is there. Write 夬 on the right: a chipped jar, 缺, to LACK!'), does: alone('xkworker') },
    ],
    after: V('缺 cái gì thì xin người ta 提供 cái đó.', 'Whatever you 缺, you ask somebody to 提供.'),
  })),
  rv_s92b_read: hall(readTo({
    who: 'sandy', name: V('Ba tờ phiếu hàng', 'Three supply slips'), label: GO, button: HERE, words: ['食物', '提供', '缺'], row: NEED, next: 'rv_s92b_hear2',
    say: V('Ba tờ phiếu rơi khỏi danh sách. Đọc từng tờ: nó nói về hình nào?', 'Three slips fell off the list. Read each one: which picture is it about?'),
    after: V('Phiếu nào hình nấy!', 'Every slip has its picture!'),
    notices: [
      { line: 'rv_s92_fridge', words: ['食物'], need: 'fridge', meant: LINE_B.fridge, said: V('Đúng: chỉ còn một quả trứng! Tờ tiếp theo.', 'Right: one egg left! Next slip.') },
      { line: 'rv_s92_worker', words: ['缺'], need: 'worker', meant: LINE_B.worker, said: V('Đúng: một ghế trống! Còn một tờ.', 'Right: an empty chair! One left.') },
      { line: 'rv_s92_hotel', words: ['提供'], need: 'hotel', meant: LINE_B.hotel, said: V('', '') },
    ],
  })),
  rv_s92b_hear2: hall(heard(COOK, hearFour({
    row: NEED, calls: NEED_CALLS, next: 'rv_s92b_say', name: () => COOK, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Bác đầu bếp đọc lại từng tờ phiếu. Nghe rồi tới đúng hình!', 'The cook reads the slips aloud. Listen, and go to the right picture!'),
    after: V('Thiếu gì, có gì, nghe là rõ!', 'What is there and what is not: you can hear it!'),
  }))),
  rv_s92b_say: hall(counted(() => { turnB = 0; }, errands(beside(askB), {
    who: 'wukong', words: ['食堂', '提供', '午饭', '厨房', '缺', '鸡蛋', '这里', '食物', '丰富'], whole: true, next: 'rv_s92b_ink2',
    after: V('Mời khách, gọi hàng, trả lời đài: xong cả ba!', 'The guests, the supplies and the radio: all three done!'), rounds: ASKS_B,
  }))),
  rv_s92b_ink2: hall(mend({
    who: 'tripitaka', words: ['食物', '提供', '缺', '丰富'], hide: true, next: 'rv_s92b_list',
    get only() { return { 物: PARTS.物, 供: PARTS.供, 缺: PARTS.缺 }; },
    holes: [
      { hz: '食物', at: 1, caption: V('thức ăn', 'food'), line: '食物' },
      { hz: '提供', at: 1, caption: V('cung cấp', 'to provide'), line: '提供' },
      { hz: '缺', at: 0, caption: V('thiếu', 'to lack'), line: '缺' },
      { hz: '丰富', at: 0, caption: V('phong phú', 'plentiful'), line: '丰富' },
    ],
    say: i => [V('Viết danh sách mới từ trí nhớ! “THỨC ĂN”: chữ cuối, 物.', 'Write a new list from memory! “FOOD”: the last character, 物.'), V('“CUNG CẤP”: chữ cuối, 供.', '“TO PROVIDE”: the last character, 供.'), V('“THIẾU”: 缺.', '“TO LACK”: 缺.'), V('“PHONG PHÚ”: chữ đầu, 丰.', '“PLENTIFUL”: the first character, 丰.')][i],
    after: V('Danh sách mới có rồi. Tờ cũ còn ba dòng thủng.', 'The new list is ready. The old one still has three holes.'),
  })),
  rv_s92b_list: hall(finishing(LIST, {
    who: 'sandy', name: () => V('Danh sách bị thủng', 'The list with holes'), label: HOLE, words: ['食物', '提供', '缺'], next: 'rv_s92b_pockets', ask: CHOOSE, size: .95, from: .45,
    after: V('Danh sách đọc trôi chảy rồi!', 'The list reads well now!'),
  })),
  rv_s92b_pockets: hall(heard(COOK, filling(POCKETS, LACKS, {
    label: V('Nghe rồi chọn đúng túi', 'Listen and choose the pocket'), words: ['缺', '多样', '提供', '食堂'], next: 'rv_s92b_tray', button: V('Bỏ phiếu vào đây', 'Put the slip in here'), slip: 'xkmenus',
    say: V('Cạnh khay có bốn cái túi. Nghe xem bếp cần gì, rồi bỏ phiếu vào đúng túi!', 'Four pockets hang beside the trays. Hear what the kitchen needs, and put the slip in the right one!'),
    oops: V('Máy in nhả thêm một xấp thực đơn, bác đầu bếp đọc lại.', 'The printer spits out extra menus, and the cook reads it again.'), after: V('Bốn phiếu, bốn túi: hàng đang trên đường tới!', 'Four slips, four pockets: the food is on its way!'),
  }))),
  rv_s92b_tray: hall(chosen({
    label: V('Khay nào?', 'Which tray?'), next: 'rv_s92b_pig', line: 'rv_s92_tray', then: 'rv_s92_served', button: V('Khay này', 'This tray'),
    say: V('Một khay còn thiếu một món. Hình nào đúng với lời vừa nghe?', 'One tray still lacks something. Which picture fits what you hear?'),
    after: V('Thêm bát cơm là đủ khay!', 'Add a bowl of rice, and the tray is full!'),
    boards: [
      { k: 'rice', what: 'xktrayrice' },
      { k: 'soup', what: 'xktraysoup', no: V('Khay này có cá và cơm, thiếu canh. Bác đầu bếp nói 汤也有了: canh có rồi!', 'This tray has fish and rice, and no soup. The cook says 汤也有了: there is soup!') },
      { k: 'fish', what: 'xktrayfish', no: V('Khay này thiếu cá. Bác đầu bếp nói 鱼有了: cá có rồi!', 'This tray has no fish. The cook says 鱼有了: there is fish!') },
    ],
  })),
  rv_s92b_pig: hall(readable(lies({
    words: ['多样', '食物', '食品', '缺'], next: 'rv_s92b_end',
    say: V('Bát Giới đọc báo cáo nhà kho. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy reads out the store report. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới báo kho chỉ 缺 một thứ: một cái ghế gần nồi canh.', 'Pigsy reports that the store 缺 one thing: a chair closer to the soup.'),
    rounds: [
      { line: lineOf('rv_s92_food'), honest: false, words: ['多样'], no: V('Tủ lạnh chỉ còn một quả trứng, sao gọi là đa dạng!', 'One egg in a fridge is not varied at all!'), scene: () => show('xkfridge', 1.4, .1, .95) },
      { line: lineOf('rv_s92_date'), honest: true, words: ['食品'], no: V('Kính lúp soi ngày trên gói: 看生产日期 nói đúng!', 'A magnifying glass on the date: 看生产日期 is true!'), scene: () => show('xkdate', 1.4, .1, .95) },
      { line: lineOf('rv_s92_worker'), honest: true, words: ['缺'], no: V('Còn một ghế trống: 很缺有经验的人 nói đúng!', 'There is an empty chair: 很缺有经验的人 is true!'), scene: () => show('xkworker', 1.4, .1, .95) },
      { line: lineOf('rv_s92_fridge'), honest: false, words: ['食物'], no: V('Đây là một bàn đầy ắp món, đâu phải tủ lạnh sắp hết!', 'That is a table full of dishes, and no empty fridge!'), scene: () => show('xkfood', 1.4, .1, .95) },
    ],
  }))),
  rv_s92b_end: hall({
    who: 'wukong', read: true, apart: true, next: 'rv_s92c_intro', watch: () => ROOM, card: () => wonCard(BOWL_B, g),
    enter: () => { show('xkfood', -2.6, -3, .95); cook(.2, -2.6, { r: .1, mood: 'cheer' }); place(4.9, .6); tomorrow(...BOWL_B); sfx.win(); later(.6, () => say(lineOf('rv_s92_served'))); },
    say: V('食物都到了: đủ món cho cả phòng. Nhưng có nhà không tới được. Nghỉ ở đây hay đi tiếp?', '食物都到了: there is food for the whole hall. But some households can’t come. Rest here, or go on?'),
  }),
};

// ---- Chapter 92C: Fit the route ------------------------------------------------------------------------------------------------------------------
const FOUR_C: Row = {
  shoes: one(0, 'xkshoes', 'Đôi giày thể thao trên đường chạy: 非常适合跑步.', 'Sports shoes on a running track: 非常适合跑步.', .9),
  spare: spare(1),
  plan: one(2, 'xkplan', 'Bản kế hoạch còn mấy ô trống: 缺少一些重要的资料.', 'A plan with empty boxes: 缺少一些重要的资料.', .9),
  newcity: one(3, 'xknewcity', 'Va li đặt xuống, người tươi cười giữa phố lạ: 适应了新城市的生活.', 'A suitcase put down, and a smile among new streets: 适应了新城市的生活.', .9),
};
const LINE_C = {
  plan: V('这个计划还缺少一些重要的资料: còn THIẾU tài liệu.', '这个计划还缺少一些重要的资料: it LACKS some material.'),
  shoes: V('这双运动鞋非常适合跑步: rất PHÙ HỢP để chạy.', '这双运动鞋非常适合跑步: they SUIT running.'),
  newcity: V('他很快就适应了新城市的生活: đã THÍCH NGHI.', '他很快就适应了新城市的生活: he ADAPTED quickly.'),
  sport: V('每天运动对健康起到很大作用: CÓ tác dụng lớn.', '每天运动对健康起到很大作用: it HAS a big effect.'),
  view: V('这个省的风景特别美: phong cảnh TỈNH này.', '这个省的风景特别美: the scenery of this PROVINCE.'),
  old: V('这座古城有着很长的历史: CÓ lịch sử lâu đời.', '这座古城有着很长的历史: it HAS a long history.'),
};
const CALLS_C: Call[] = [
  { need: 'newcity', words: ['适应'], short: 'rv_s92_newcity', full: 'rv_s92_newcity_not', meant: LINE_C.newcity },
  { need: 'plan', words: ['缺少'], short: 'rv_s92_plan', full: 'rv_s92_plan_not', meant: LINE_C.plan },
  { need: 'shoes', words: ['适合'], short: 'rv_s92_shoes', full: 'rv_s92_shoes_not', meant: LINE_C.shoes },
];
const LAND: Row = {
  old: one(0, 'xkold', 'Cổng thành cổ và cuộn sử dài: 有着很长的历史.', 'An old city gate and a long scroll: 有着很长的历史.', .9),
  sport: one(1, 'xksport', 'Người chạy bộ, trái tim khỏe lên: 对健康起到很大作用.', 'Somebody jogs, and the heart grows strong: 对健康起到很大作用.', .9),
  spare: spare(2),
  view: one(3, 'xkview', 'Bản đồ tỉnh với núi và hồ: 这个省的风景特别美.', 'A province map with hills and a lake: 这个省的风景特别美.', .9),
};
const LAND_CALLS: Call[] = [
  { need: 'view', words: ['省'], short: 'rv_s92_view', full: 'rv_s92_view_not', meant: LINE_C.view },
  { need: 'sport', words: ['起到'], short: 'rv_s92_sport', full: 'rv_s92_sport_not', meant: LINE_C.sport },
  { need: 'old', words: ['有着'], short: 'rv_s92_old', full: 'rv_s92_old_not', meant: LINE_C.old },
];

let turnC = 0;
const askC = (): void => { cook(-3.6, .2, { r: .4, mood: turnC === 0 ? 'wave' : '' }); show('xkmap', 3.6, -.3, .7); };
const doC = acts(() => turnC, ['xkgraneleven', 'xkmap', 'xkguests']);
const actC = (_: string[], right: boolean): void => { doC(right); if (right) turnC++; };
const ASKS_C: Errand[] = [
  { slots: [['这个时间', '这只小狗'], ['适合', '害怕'], ['老人', '西瓜']], want: ['这个时间', '适合', '老人'], about: ['时间', '适合', '老人'], line: lineOf('rv_s92_ask_time'), does: actC,
    say: V('Người giao cơm hỏi giờ này có ổn không. Nói: GIỜ NÀY PHÙ HỢP VỚI NGƯỜI GIÀ.', 'The driver asks if the hour is good. Say: THIS TIME SUITS OLDER PEOPLE.'), said: V('Đúng! Giờ đã chốt. Còn thiếu một thứ trên xe.', 'Right! The hour is set. One thing is missing in the van.'),
    gag: got => told(got.join(''), `${{ 这个时间: 'Giờ này', 这只小狗: 'Con chó con này' }[got[0]]} ${{ 适合: 'phù hợp với', 害怕: 'sợ' }[got[1]]} ${{ 老人: 'người già', 西瓜: 'dưa hấu' }[got[2]]}.`, `${{ 这个时间: 'This time', 这只小狗: 'This puppy' }[got[0]]} ${{ 适合: 'suits', 害怕: 'fears' }[got[1]]} ${{ 老人: 'older people', 西瓜: 'watermelons' }[got[2]]}.`, [
      V('Con chó con được cử đi giao cơm, và ăn hết. GIỜ NÀY là 这个时间.', 'A puppy delivers the lunch, and eats it. THIS TIME is 这个时间.'), V('Người giao cơm trốn sau xe. PHÙ HỢP là 适合.', 'The driver hides behind the van. To SUIT is 适合.'), V('Quả dưa nhận cơm mà không ký tên. NGƯỜI GIÀ là 老人.', 'A melon gets the lunch and signs for nothing. OLDER PEOPLE is 老人.')], got, ['这个时间', '适合', '老人']) },
  { slots: [['我们', '小猫'], ['缺少', '吃了'], ['一张地图', '一条裙子']], want: ['我们', '缺少', '一张地图'], about: ['我们', '缺少', '地图'], line: lineOf('rv_s92_ask_map'), does: actC,
    say: V('Người giao cơm không biết đường. Nói: CHÚNG TÔI THIẾU MỘT TẤM BẢN ĐỒ.', 'The driver doesn’t know the way. Say: WE LACK A MAP.'), said: V('Đúng! Bản đồ tới rồi. Báo tin vui cuối cùng nào.', 'Right! Here is the map. Now the last good news.'),
    gag: got => told(got.join(''), `${{ 我们: 'Chúng tôi', 小猫: 'Mèo con' }[got[0]]} ${{ 缺少: 'thiếu', 吃了: 'ăn' }[got[1]]} ${{ 一张地图: 'một tấm bản đồ', 一条裙子: 'một cái váy' }[got[2]]}.`, `${{ 我们: 'We', 小猫: 'The kitten' }[got[0]]} ${{ 缺少: 'lack', 吃了: 'ate' }[got[1]]} ${{ 一张地图: 'a map', 一条裙子: 'a skirt' }[got[2]]}.`, [
      V('Mèo con ngồi vào ghế lái. CHÚNG TÔI là 我们.', 'The kitten takes the driver’s seat. WE is 我们.'), V('Bát Giới nhai giấy, bảo hơi nhạt. THIẾU là 缺少.', 'Pigsy chews on paper and calls it bland. To LACK is 缺少.'), V('Chiếc váy rất đẹp mà không chỉ đường. BẢN ĐỒ là 地图.', 'A lovely skirt, and it shows no roads. A MAP is 地图.')], got, ['我们', '缺少', '一张地图']) },
  { slots: [['大家', '小鱼'], ['都适应了', '都丢了'], ['新时间', '新帽子']], want: ['大家', '都适应了', '新时间'], about: ['大家', '适应', '时间'], line: lineOf('rv_s92_ask_used'), does: actC,
    say: V('Đài làng hỏi giờ mới ra sao. Nói: MỌI NGƯỜI ĐỀU QUEN VỚI GIỜ MỚI RỒI.', 'The radio asks about the new hours. Say: EVERYBODY HAS GOT USED TO THE NEW TIME.'),
    gag: got => told(got.join(''), `${{ 大家: 'Mọi người', 小鱼: 'Lũ cá con' }[got[0]]} đều ${{ 都适应了: 'quen với', 都丢了: 'làm mất' }[got[1]]} ${{ 新时间: 'giờ mới', 新帽子: 'mũ mới' }[got[2]]}.`, `${{ 大家: 'Everybody', 小鱼: 'The little fish' }[got[0]]} ${{ 都适应了: 'got used to', 都丢了: 'lost' }[got[1]]} the new ${{ 新时间: 'time', 新帽子: 'hat' }[got[2]]}.`, [
      V('Lũ cá bơi tới đúng giờ, còn khách thì không. MỌI NGƯỜI là 大家.', 'The fish are on time, and the guests are not. EVERYBODY is 大家.'), V('Cả làng đi tìm giờ dưới gầm bàn. QUEN VỚI là 适应.', 'The village looks for the time under the tables. To GET USED TO is 适应.'), V('Ai cũng đội mũ mới mà vẫn tới muộn. GIỜ MỚI là 新时间.', 'Everybody has a new hat, and is late. THE NEW TIME is 新时间.')], got, ['大家', '都适应了', '新时间']) },
];

type Stop = 'gate' | 'school' | 'bridge' | 'town';
const STOPS: Spot<Stop>[] = [
  { k: 'bridge', x: -4.2, open: 'xkqrbridge', full: 'xklrbridge', is: V('Điểm này: cây cầu sang tỉnh bên.', 'This stop: the bridge to the next province.') },
  { k: 'town', x: -1.4, open: 'xkqrtown', full: 'xklrtown', is: V('Điểm này: khu phố cổ.', 'This stop: the old town.') },
  { k: 'gate', x: 1.4, open: 'xkqrgate', full: 'xklrgate', is: V('Điểm này: cửa nhà bà cụ.', 'This stop: the old lady’s door.') },
  { k: 'school', x: 4.2, open: 'xkqrschool', full: 'xklrschool', is: V('Điểm này: trường học.', 'This stop: the school.') },
];
const ROUTE: Told<Stop>[] = [
  { need: 'gate', key: 'rv_s92_to_gate', words: ['适合'], meant: V('奶奶走路慢，送到门口最适合: bà đi chậm, tận cửa là HỢP nhất.', '奶奶走路慢，送到门口最适合: Grandma walks slowly, so her door SUITS best.'), said: V('Đúng: tận cửa nhà bà! Điểm tiếp theo.', 'Right: to her door! Next stop.') },
  { need: 'school', key: 'rv_s92_to_school', words: ['适应'], meant: V('学生适应了新时间，请送到学校: học sinh QUEN giờ mới, giao tới trường.', '学生适应了新时间，请送到学校: the students are USED TO the new time, so go to the school.'), said: V('Đúng: tới trường! Còn hai điểm.', 'Right: to the school! Two stops left.') },
  { need: 'bridge', key: 'rv_s92_to_bridge', words: ['省'], meant: V('过了桥就是别的省，请在桥边等: qua cầu là TỈNH khác, đợi bên cầu.', '过了桥就是别的省，请在桥边等: another PROVINCE starts past the bridge, so wait beside it.'), said: V('Đúng: đợi bên cầu! Điểm cuối.', 'Right: wait by the bridge! The last stop.') },
  { need: 'town', key: 'rv_s92_to_town', words: ['有着'], meant: V('老城有着很多小饭馆，送到那里吧: phố cổ CÓ nhiều quán nhỏ.', '老城有着很多小饭馆，送到那里吧: the old town HAS many small eateries.'), said: V('', '') },
];

/** The cooks' plan with its words gone. */
const HOLES: Scene[] = [
  { strip: 'xkseqplan', start: '计划还□重要的资料。', want: '缺少', signs: ['适合', '缺少', '适应'], line: 'rv_s92_plan', words: ['缺少'], about: V('Bản kế hoạch còn mấy ô trống.', 'The plan has some empty boxes.'), said: V('Đúng: ô còn trống là 缺少. Dòng tiếp theo.', 'Right: empty boxes, so 缺少. Next line.'),
    oops: { 适合: ['xkshoes', V('适合 là phù hợp. Mấy ô trống nói rằng kế hoạch còn THIẾU: 缺少!', '适合 is to suit. The empty boxes say that the plan LACKS something: 缺少!')], 适应: ['xknewcity', V('适应 là quen với chỗ mới. Kế hoạch thì đang THIẾU tài liệu: 缺少!', '适应 is to get used to things. The plan LACKS material: 缺少!')] } },
  { strip: 'xkseqnewcity', start: '他很快就□了新城市的生活。', want: '适应', signs: ['适应', '适合', '缺少'], line: 'rv_s92_newcity', words: ['适应'], about: V('Người mới tới đang tươi cười giữa phố.', 'The newcomer smiles in the street.'), said: V('Đúng: 适应 là quen dần, có 了 theo sau. Còn hai dòng.', 'Right: 适应 is getting used to it, and 了 follows. Two lines left.'),
    oops: { 适合: ['xkshoes', V('适合 là vừa hợp sẵn, như đôi giày. Người thì phải QUEN DẦN: 适应!', '适合 is a good fit from the start, like shoes. A person GETS USED TO it: 适应!')], 缺少: ['xkplan', V('Người này đang cười, đâu có thiếu gì. QUEN DẦN: 适应!', 'This one is smiling and lacks nothing. To GET USED TO: 适应!')] } },
  { strip: 'xkseqsport', start: '每天运动对健康□很大作用。', want: '起到', signs: ['适应', '省', '起到'], line: 'rv_s92_sport', words: ['起到'], about: V('Chạy bộ, và trái tim khỏe lên.', 'Jogging, and a stronger heart.'), said: V('Đúng: 起到 đi với 作用. Dòng cuối.', 'Right: 起到 goes with 作用. Last line.'),
    oops: { 适应: ['xknewcity', V('Tập thể dục không cần làm quen với tác dụng. CÓ tác dụng: 起到作用!', 'Sport does not get used to an effect. It HAS one: 起到作用!')], 省: ['xkview', V('省 là một tỉnh trên bản đồ. CÓ tác dụng: 起到作用!', '省 is a province on the map. To HAVE an effect: 起到作用!')] } },
  { strip: 'xkseqold', start: '这座古城□很长的历史。', want: '有着', signs: ['起到', '有着', '适合'], line: 'rv_s92_old', words: ['有着'], about: V('Cổng thành cũ kỹ, rêu phong.', 'A very old city gate.'), said: V('', ''),
    oops: { 起到: ['xksport', V('起到 đi với 作用. Lịch sử thì thành cổ đang CÓ: 有着!', '起到 goes with 作用. A history is something the city HAS: 有着!')], 适合: ['xkshoes', V('Lịch sử có phải đôi giày đâu mà vừa với không! CÓ: 有着!', 'A history is no pair of shoes that fits! To HAVE: 有着!')] } },
];

const THREE: Record<string, Step> = {
  rv_s92c_intro: hall(halves(tell({
    who: 'villager', name: () => COOK, line: () => 'rv_s92_fit', next: 'rv_s92c_teach1', watch: ROOM,
    enter: () => { fresh(); show('xkmap', -2.6, -3, .95); cook(.2, -2.6, { r: -.2, mood: 'wave' }); show('xkslips', 2.6, -3, .95); place(4.9, .7); },
    text: () => V('Cơm sẽ đi cùng phiếu trả lời tới từng nhà. Nhưng mỗi nhà ăn trưa một giờ.', 'Lunch will travel with the reply slips to each home. But every home eats at its own hour.'),
  }))),
  rv_s92c_teach1: hall(teach({
    who: 'sandy', next: 'rv_s92c_signs',
    list: [
      { ch: '少', word: '缺少', say: V('少: ít. 缺 thiếu + 少 ít: THIẾU HỤT!', '少: few. 缺, to lack, + 少, few: to be SHORT OF!'), does: alone('xkplan') },
      { ch: '适', word: '适合', only: PARTS.适, say: V('舌 có sẵn. Viết 辶 bước đi: 适, vừa. 适 + 合 khớp: PHÙ HỢP!', '舌 is there. Write 辶, to walk: 适, fitting. 适 + 合, to match: to SUIT!'), does: alone('xkshoes') },
      { ch: '应', word: '适应', only: PARTS.应, say: V('广 có sẵn. Viết phần bên trong: 应, đáp lại. 适 + 应: THÍCH NGHI!', '广 is there. Write the inside: 应, to respond. 适 + 应: to ADAPT!'), does: alone('xknewcity') },
    ],
    after: V('Giày thì 适合, vừa sẵn. Người thì 适应, quen dần.', 'Shoes 适合, they just fit. People 适应, they get used to it.'),
  })),
  rv_s92c_signs: hall(impostor({
    who: 'sandy', words: ['缺少', '适合', '适应', '警察', '停止', '勇敢'], next: 'rv_s92c_hear1',
    say: V('Thẻ trên xe giao cơm bị lẫn, mỗi lượt một thẻ sai. Cái nào?', 'The cards in the lunch van are muddled, one of them wrong each time. Which one?'),
    after: V('Thẻ đúng hết rồi. Giờ nghe đài!', 'The cards are right. Now listen to the radio!'),
    rounds: [
      { said: V('Đúng! Giày hợp để chạy là 适合. Thêm lượt nữa.', 'Right! Shoes made for running are 适合. Once more.'), stands: [
        { hz: '缺少', under: thing('xkplan', .9), no: V('Bản kế hoạch có ô trống: 缺少 đúng rồi.', 'A plan with empty boxes: 缺少 is right.'), words: ['缺少'] },
        { hz: '适应', under: thing('xknewcity', .9), no: V('Tươi cười giữa phố lạ: 适应 đúng rồi.', 'A smile among new streets: 适应 is right.'), words: ['适应'] },
        { hz: '勇敢', under: thing('xkshoes', .9), lies: true, truth: '适合', words: ['勇敢', '适合'] },
      ] },
      { said: V('Đúng! Ô còn trống là 缺少. Lượt cuối.', 'Right! Empty boxes are 缺少. Last one.'), stands: [
        { hz: '警察', under: thing('xkplan', .9), lies: true, truth: '缺少', words: ['警察', '缺少'] },
        { hz: '适合', under: thing('xkshoes', .9), no: V('Giày chạy trên đường chạy: 适合 đúng rồi.', 'Running shoes on a track: 适合 is right.'), words: ['适合'] },
        { hz: '适应', under: thing('xknewcity', .9), no: V('Quen với phố mới: 适应 đúng rồi.', 'At home in a new city: 适应 is right.'), words: ['适应'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '适合', under: thing('xkshoes', .9), no: V('Vừa để chạy: 适合 đúng rồi.', 'Good for running: 适合 is right.'), words: ['适合'] },
        { hz: '停止', under: thing('xknewcity', .9), lies: true, truth: '适应', words: ['停止', '适应'] },
        { hz: '缺少', under: thing('xkplan', .9), no: V('Còn thiếu tài liệu: 缺少 đúng rồi.', 'Some material is missing: 缺少 is right.'), words: ['缺少'] },
      ] },
    ],
  })),
  rv_s92c_hear1: hall(heard(RADIO, hearFour({
    row: FOUR_C, calls: CALLS_C, next: 'rv_s92c_ink1', name: () => RADIO, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Đài trên xe đọc từng câu. Nghe rồi tới đúng hình!', 'The radio in the van reads one sentence at a time. Listen, and go to the right picture!'),
    after: V('适合 với 适应, nghe là phân biệt được!', '适合 and 适应: you can tell them apart by ear!'),
  }))),
  rv_s92c_ink1: hall(mend({
    who: 'tripitaka', words: ['缺少', '适合', '适应'], trace: true, hide: true, next: 'rv_s92c_teach2',
    get only() { return { 适: PARTS.适, 应: PARTS.应 }; },
    holes: [
      { hz: '缺少', at: 1, caption: V('thiếu hụt', 'to be short of'), line: '缺少' },
      { hz: '适合', at: 0, caption: V('phù hợp', 'to suit'), line: '适合' },
      { hz: '适应', at: 1, caption: V('thích nghi', 'to adapt'), line: '适应' },
    ],
    say: i => [V('Nhãn hộp cơm bị nhòe! “THIẾU HỤT”: chữ cuối, 少.', 'The lunch box labels are smudged! “TO BE SHORT OF”: the last character, 少.'), V('“PHÙ HỢP”: chữ đầu, 适.', '“TO SUIT”: the first character, 适.'), V('“THÍCH NGHI”: chữ cuối, 应.', '“TO ADAPT”: the last character, 应.')][i],
    after: V('Nhãn rõ rồi. Giờ tới tấm bản đồ!', 'The labels are clear. Now for the map!'),
  })),
  rv_s92c_teach2: hall(teach({
    who: 'tripitaka', next: 'rv_s92c_read',
    list: [
      { ch: '到', word: '起到', only: PARTS.到, say: V('至 có sẵn. Viết 刂 bên phải: 到, tới. 起到作用: CÓ tác dụng!', '至 is there. Write 刂 on the right: 到, to reach. 起到作用: to HAVE an effect!'), does: alone('xksport') },
      { ch: '省', word: '省', only: PARTS.省, say: V('少 có sẵn. Viết 目 con mắt bên dưới: 省, TỈNH!', '少 is there. Write 目, an eye, under it: 省, a PROVINCE!'), does: alone('xkview') },
      { ch: '着', word: '有着', only: PARTS.着, say: V('Phần trên có sẵn. Viết 目 bên dưới: 着, đọc zhe. 有着: đang CÓ!', 'The top is there. Write 目 under it: 着, said zhe. 有着: to HAVE!'), does: alone('xkold') },
    ],
    after: V('起到 đi với 作用, còn 有着 đi với 历史.', '起到 goes with 作用, and 有着 goes with 历史.'),
  })),
  rv_s92c_read: hall(readTo({
    who: 'sandy', name: V('Ba tấm bưu thiếp', 'Three postcards'), label: GO, button: HERE, words: ['起到', '省', '有着'], row: LAND, next: 'rv_s92c_hear2',
    say: V('Trong hộp phiếu có ba tấm bưu thiếp. Đọc từng tấm: nó nói về hình nào?', 'Three postcards were among the slips. Read each one: which picture is it about?'),
    after: V('Bưu thiếp nào hình nấy!', 'Every postcard has its picture!'),
    notices: [
      { line: 'rv_s92_old', words: ['有着'], need: 'old', meant: LINE_C.old, said: V('Đúng: cổng thành cổ! Tấm tiếp theo.', 'Right: the old city gate! Next postcard.') },
      { line: 'rv_s92_view', words: ['省'], need: 'view', meant: LINE_C.view, said: V('Đúng: núi và hồ của tỉnh! Còn một tấm.', 'Right: the hills and the lake! One left.') },
      { line: 'rv_s92_sport', words: ['起到'], need: 'sport', meant: LINE_C.sport, said: V('', '') },
    ],
  })),
  rv_s92c_hear2: hall(heard(COOK, hearFour({
    row: LAND, calls: LAND_CALLS, next: 'rv_s92c_say', name: () => COOK, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Bác đầu bếp đọc bưu thiếp cho cả phòng. Nghe rồi tới đúng hình!', 'The cook reads the postcards to the hall. Listen, and go to the right picture!'),
    after: V('Nghe là thấy cả tỉnh!', 'You can hear the whole province!'),
  }))),
  rv_s92c_say: hall(counted(() => { turnC = 0; }, errands(beside(askC), {
    who: 'wukong', words: ['时间', '适合', '老人', '我们', '缺少', '地图', '大家', '适应'], whole: true, next: 'rv_s92c_ink2',
    after: V('Giờ, bản đồ, lời báo: xe sẵn sàng rồi!', 'The hour, the map and the news: the van is ready!'), rounds: ASKS_C,
  }))),
  rv_s92c_ink2: hall(mend({
    who: 'tripitaka', words: ['起到', '省', '有着', '适合'], hide: true, next: 'rv_s92c_first',
    get only() { return { 到: PARTS.到, 省: PARTS.省, 着: PARTS.着 }; },
    holes: [
      { hz: '起到', at: 1, caption: V('có (tác dụng)', 'to have (an effect)'), line: '起到' },
      { hz: '省', at: 0, caption: V('tỉnh', 'a province'), line: '省' },
      { hz: '有着', at: 1, caption: V('có, mang', 'to have'), line: '有着' },
      { hz: '适合', at: 1, caption: V('phù hợp', 'to suit'), line: '适合' },
    ],
    say: i => [V('Ghi chú bản đồ từ trí nhớ! “CÓ (TÁC DỤNG)”: chữ cuối, 到.', 'Label the map from memory! “TO HAVE (AN EFFECT)”: the last character, 到.'), V('“TỈNH”: 省.', '“A PROVINCE”: 省.'), V('“CÓ, MANG”: chữ cuối, 着.', '“TO HAVE”: the last character, 着.'), V('“PHÙ HỢP”: chữ cuối, 合.', '“TO SUIT”: the last character, 合.')][i],
    after: V('Bản đồ ghi 省 rồi. Giờ xem mỗi nhà ăn lúc nào!', 'The map says 省 now. Next: when does each home eat?'),
  })),
  rv_s92c_first: hall(chosen({
    label: V('Giao lúc nào?', 'When to deliver?'), next: 'rv_s92c_route', line: 'rv_s92_kids', then: 'rv_s92_atone', button: V('Giao giờ này', 'Deliver then'),
    say: V('Nhà thứ nhất có hai đứa trẻ đi học. Giao cơm giờ nào thì vừa?', 'The first home has two children at school. Which delivery time fits?'),
    after: V('Một giờ trưa: cơm nóng gặp trẻ con về!', 'One o’clock: hot lunch meets hungry children!'),
    boards: [
      { k: 'twelve', what: 'xkkidstwelve', no: V('12 giờ, cửa còn khóa, cơm đứng đợi ngoài hiên. 一点才到家: một giờ mới về tới nhà!', 'At 12 the door is locked and the lunch waits outside. 一点才到家: they get home at one!') },
      { k: 'one', what: 'xkkidsone' },
      { k: 'three', what: 'xkkidsthree', no: V('3 giờ thì bọn trẻ đói lả, cơm nguội ngắt. Chúng về lúc 一点: một giờ!', 'By 3 the children are starving and the lunch is cold. They are home at 一点: one o’clock!') },
    ],
  })),
  rv_s92c_route: hall(heard(COOK, filling(STOPS, ROUTE, {
    label: V('Nghe rồi chọn điểm giao', 'Listen and choose the stop'), words: ['适合', '适应', '省', '有着'], next: 'rv_s92c_holes', button: V('Giao ở đây', 'Deliver here'), slip: 'xkmenus',
    say: V('Bốn phần cơm, bốn điểm giao. Nghe rồi đưa xe tới đúng chỗ!', 'Four lunches and four stops. Listen, and send the van to the right place!'),
    oops: V('Không ai ở đó cả, bác đầu bếp nói lại.', 'Nobody is there, and the cook says it again.'), after: V('Bốn nhà đều có cơm nóng!', 'Four homes have a hot lunch!'),
  }))),
  rv_s92c_holes: hall(finishing(HOLES, {
    who: 'sandy', name: () => V('Kế hoạch bị thủng', 'The plan with holes'), label: HOLE, words: ['缺少', '适应', '起到', '有着'], next: 'rv_s92c_again', ask: CHOOSE, size: .95, from: .45,
    after: V('Kế hoạch đủ chữ rồi. Nhưng còn một nhà nữa!', 'The plan has all its words. But there is one more home!'),
  })),
  rv_s92c_again: hall(chosen({
    label: V('Còn nhà này thì sao?', 'And this home?'), next: 'rv_s92c_pig', line: 'rv_s92_gran', then: 'rv_s92_differ', button: V('Giao giờ này', 'Deliver then'),
    say: V('Nhà thứ hai là một bà cụ, giờ giấc khác hẳn. Giao lúc nào thì vừa?', 'The second home is an old lady’s, with quite different hours. When does it fit?'),
    after: V('Giờ của nhà này không phải giờ của nhà kia!', 'One home’s hour is not another’s!'),
    boards: [
      { k: 'one', what: 'xkgranone', no: V('Một giờ hợp với bọn trẻ. Còn bà 十二点睡觉: 12 giờ đã ngủ rồi!', 'One o’clock was right for the children. But she 十二点睡觉: she sleeps from 12!') },
      { k: 'eleven', what: 'xkgraneleven' },
      { k: 'twelve', what: 'xkgrantwelve', no: V('12 giờ bà vừa tắt đèn đi ngủ. Bà ăn lúc 十一点: 11 giờ!', 'At 12 she has just gone to bed. She eats at 十一点: 11 o’clock!') },
    ],
  })),
  rv_s92c_pig: hall(readable(lies({
    words: ['适合', '省', '起到', '缺少'], next: 'rv_s92c_film',
    say: V('Bát Giới đọc lại sổ giao cơm. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy reads the delivery book. If it fits its picture, walk to 对. If not, to 不对!'),
    after: V('Bát Giới nói giờ nào cũng 适合 cho bụng mình.', 'Pigsy says that any hour 适合 his stomach.'),
    rounds: [
      { line: lineOf('rv_s92_shoes'), honest: true, words: ['适合'], no: V('Giày trên đường chạy: 适合跑步 nói đúng!', 'Shoes on a track: 适合跑步 is true!'), scene: () => show('xkshoes', 1.4, .1, .95) },
      { line: lineOf('rv_s92_plan'), honest: false, words: ['缺少'], no: V('Đây là cổng thành cổ, đâu phải bản kế hoạch!', 'That is an old city gate, and no plan!'), scene: () => show('xkold', 1.4, .1, .95) },
      { line: lineOf('rv_s92_sport'), honest: false, words: ['起到'], no: V('Đây là bản đồ có núi có hồ, không ai chạy bộ cả!', 'That is a map with hills and a lake, and nobody is jogging!'), scene: () => show('xkview', 1.4, .1, .95) },
      { line: lineOf('rv_s92_view'), honest: true, words: ['省'], no: V('Núi, hồ, bản đồ tỉnh: 风景特别美 nói đúng!', 'Hills, a lake and the province: 风景特别美 is true!'), scene: () => show('xkview', 1.4, .1, .95) },
    ],
  }))),
  rv_s92c_film: hall(halves(tell({
    who: 'villager', name: () => COOK, line: () => 'rv_s92_diary', next: 'rv_s92c_end', watch: ROOM,
    enter: () => { fresh(); show('xkdiary', -2.2, -2.8, 1.05); cook(.6, -2.6, { r: -.3 }); show('xkslips', 2.8, -3, .9); place(5.1, .8); },
    text: () => V('Ngày cuối mưa rơi ở cả hai bờ.', 'The last day it rained on both banks.'),
  }))),
  rv_s92c_end: hall({
    who: 'wukong', read: true, apart: true, next: 'rv_s93a_intro', watch: () => ROOM, card: () => wonCard(BOWL_C, g),
    buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('rv_s92a_intro') }],
    enter: () => { show('xkdiary', -2.4, -2.8, 1); cook(.4, -2.6, { r: .1, mood: 'cheer' }); show('xkguests', 2.8, -3, .9); place(5, .7); tomorrow(...BOWL_C); sfx.win(); later(.6, () => say(lineOf('rv_s92_drop'))); },
    say: V('日记里有那天的雨: giữa hai trang còn ép một giọt nước. Mưa hôm ấy là ngày nào? Chơi lại chặng này, hay nghỉ ở đây?', '日记里有那天的雨: a drop of water is still pressed between two pages. Which day was that rain? Play this stage again, or rest here?'),
  }),
};

for (const [steps, from] of [[ONE, 'rv_s92a_intro'], [TWO, 'rv_s92b_intro'], [THREE, 'rv_s92c_intro']] as const) onMeadow(steps, from, V('Mỗi bờ một bát', 'A bowl for every bank'));
