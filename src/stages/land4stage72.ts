// A toast with an empty glass (design/stage-72-plan.md): Stage 72, the nineteenth of Land 4 (HSK 4).
// Chapter 72A reads the invitations, greets each guest by name and walks in with whoever asks for company, chapter 72B seats the guests by their toasts and finds the right sealed bottle, and chapter 72C lays a letter and a printed card side by side and finds the date that was printed wrong.
// Nobody has to drink: tea, water, juice and an empty glass are all as good for the toast. Whoever speaks, the date stays the same.
import { say, sfx } from '../audio';
import { lineOf } from '../content/content';
import { PARTS, wonCard } from '../play/cards';
import { byEar, type Heard } from '../play/craft';
import { mend } from '../play/mend';
import { order as errands, type Errand } from '../play/order';
import { V, g, solved, to, type Step, type Target } from '../play/play';
import { clearCloth, spread, type Guest, type Thing } from '../world/picnic';
import { burst, clearProps } from '../world/scene';
import { craft, fresh, impostor, lies, poof, show, teach } from './feast';
import { counted, one, readTo, told } from './journey';
import { finishing, slip, type Scene } from './land3stage39';
import { filling, type Spot, type Told } from './land3stage47';
import { at, beside, readable } from './lost';
import { hour, later, onMeadow, place, put, tell, tomorrow } from './picnic';
import { both, halves } from './school';
import { ROOM, hears, shine, thing } from './shop';
import { FOUR, hearFour, type Call, type Row } from './stop';

/** The new words of the three chapters (20 HSK 4 entries). */
export const TOAST_A = ['聚', '聚餐', '聚会', '邀请', '陪', '打招呼', '点头'];
export const TOAST_B = ['礼貌', '红包', '白酒', '葡萄酒', '干杯', '庆祝', '祝'];
export const TOAST_C = ['祝贺', '感谢', '美好', '爱情', '浪漫', '约会'];

type Both = ReturnType<typeof V>;
const NANA = V('Bà của Tiểu Mãn', 'Xiaoman’s grandmother'), HE = V('Ông đưa thư', 'The old postman'), SHE = V('Bà đưa thư', 'The old postwoman');
/** The light of the evening: lanterns on, and the sky still red. */
const EVENING = .02;

/** In the courtyard, on the evening of the dinner. */
const yard = (s: Step): Step => { const { enter } = s; return at('portrait')(Object.assign(s, { enter: () => { hour(EVENING); enter?.(); } })); };
/** Somebody else than the one who stands there is heard. */
const heard = (who: Both, s: Step): Step => Object.assign(s, { name: () => who });
type Put = (x: number, z: number, more?: Partial<Guest>) => void;
const nana: Put = (x, z, more = {}) => put('nana', x, z, more), he: Put = (x, z, more = {}) => put('postman', x, z, more), she: Put = (x, z, more = {}) => put('postlady', x, z, more), pig: Put = (x, z, more = {}) => put('pigsy', x, z, more);
/** Shows one thing alone while a character is taught. */
const alone = (what: Thing, size = 1.05) => (): void => { clearCloth(); show(what, 0, -2, size); shine(); };
/** What a chapter's orders do: somebody is glad when it is right, and Pigsy bows to his own chair when it is not. */
const acts = (glad: Put, turn: () => number, good: readonly Thing[]) => (right: boolean): void => {
  clearCloth(); if (right) glad(-1.6, .3, { r: .4, mood: 'cheer' }); else pig(-1.5, .3, { r: .3, mood: 'sad' });
  show(right ? good[turn()] : 'gbbow', 1.2, 0, .9); poof(right);
};
/** A jar with a question mark stands among the things to listen for: nobody speaks of it. */
const spare = (i: number): Row[string] => one(i, 'bmspare', 'Cái lọ có dấu hỏi. Không ai nhắc tới nó.', 'A jar with a question mark. Nobody spoke of it.', .9);
const FIND = V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), THIS = V('Hình này', 'This one'), MORE = V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.');
const GO = V('Đọc rồi tới đúng hình', 'Read and go there'), HERE = V('Đặt ở đây', 'Put it here');

// ---- Chapter 72A: Arrivals ----------------------------------------------------------------------------------------------------------------
const FOUR_A: Row = {
  office: one(0, 'gboffice', 'Lịch ghi thứ Sáu, ba người đeo cà vạt quanh nồi lẩu: 公司聚餐.', 'Friday on the calendar, and three ties around a hot pot: 公司聚餐.', .9),
  newyear: one(1, 'gbnewyear', 'Pháo hoa, chữ 福, cả nhà một bàn: 新年聚在一起.', 'Fireworks, a 福, and a whole family at one table: 新年聚在一起.', .9),
  invite: one(2, 'gbinvite', 'Tấm thiệp ghi 请, mũi tên chỉ về ngôi nhà: 邀请我去他家.', 'A card that says 请, and an arrow to a house: 邀请我去他家.', .9),
  party: one(3, 'gbparty', 'Trăng, bóng bay, bạn bè giơ tay: 朋友的聚会.', 'A moon, balloons and friends with their hands up: 朋友的聚会.', .9),
};
const LINE_A = {
  newyear: V('大家聚在一起吃饭: năm mới TỤ HỌP.', '大家聚在一起吃饭: everybody GATHERS at New Year.'),
  office: V('星期五晚上公司要一起聚餐: công ty LIÊN HOAN.', '星期五晚上公司要一起聚餐: the company DINES TOGETHER.'),
  party: V('今晚我要去参加朋友的聚会: BUỔI HỌP MẶT bạn bè.', '今晚我要去参加朋友的聚会: a PARTY with friends.'),
  invite: V('他邀请我周末去他家吃饭: anh ấy MỜI tôi về nhà.', '他邀请我周末去他家吃饭: he INVITES me to his home.'),
  mum: V('周末我陪妈妈去超市买菜: ĐI CÙNG mẹ.', '周末我陪妈妈去超市买菜: I KEEP Mum COMPANY.'),
  hello: V('他进门时笑着跟大家打招呼: CHÀO mọi người.', '他进门时笑着跟大家打招呼: he says HELLO to everybody.'),
  nod: V('经理笑着点头同意了: GẬT ĐẦU đồng ý.', '经理笑着点头同意了: the manager NODS.'),
};
const CALLS_A: Call[] = [
  { need: 'invite', words: ['邀请'], short: 'rv_s72_invite', full: 'rv_s72_invite_not', meant: LINE_A.invite },
  { need: 'newyear', words: ['聚'], short: 'rv_s72_newyear', full: 'rv_s72_newyear_not', meant: LINE_A.newyear },
  { need: 'party', words: ['聚会'], short: 'rv_s72_party', full: 'rv_s72_party_not', meant: LINE_A.party },
  { need: 'office', words: ['聚餐'], short: 'rv_s72_office', full: 'rv_s72_office_not', meant: LINE_A.office },
];
const MANNERS: Row = {
  hello: one(0, 'gbhello', 'Người ở cửa vẫy tay với mọi người: 跟大家打招呼.', 'Somebody waves to everyone from the door: 跟大家打招呼.', .9),
  mum: one(1, 'gbmum', 'Hai mẹ con đẩy xe chở rau: 陪妈妈去买菜.', 'Mother and child with a trolley of vegetables: 陪妈妈去买菜.', .9),
  spare: spare(2),
  nod: one(3, 'gbnod', 'Cái đầu gật xuống bên tờ kế hoạch: 点头同意.', 'A head goes down beside a plan: 点头同意.', .9),
};
const MANNER_CALLS: Call[] = [
  { need: 'nod', words: ['点头'], short: 'rv_s72_nod', full: 'rv_s72_nod_not', meant: LINE_A.nod },
  { need: 'mum', words: ['陪'], short: 'rv_s72_mum', full: 'rv_s72_mum_not', meant: LINE_A.mum },
  { need: 'hello', words: ['打招呼'], short: 'rv_s72_hello', full: 'rv_s72_hello_not', meant: LINE_A.hello },
];

let turnA = 0;
const askA = (): void => { nana(-3.6, .2, { r: .4, mood: turnA === 0 ? 'wave' : '' }); show((['gbparty', 'gbhello', 'gbnod'] as const)[turnA] ?? 'gbnod', 3.6, -.3, .7); };
const doA = acts(nana, () => turnA, ['gbparty', 'gbmum', 'gbnod']);
const actA = (_: string[], right: boolean): void => { doA(right); if (right) turnA++; };
const ASKS_A: Errand[] = [
  { slots: [['今天晚上', '昨天晚上'], ['我们家', '月亮上'], ['有聚会', '有考试']], want: ['今天晚上', '我们家', '有聚会'], about: ['今天', '家', '聚会'], line: lineOf('rv_s72_ask_party'), does: actA,
    say: V('Hàng xóm hỏi sao treo nhiều đèn lồng thế. Nói: TỐI NAY NHÀ CHÚNG TÔI CÓ HỌP MẶT.', 'A neighbour asks about the lanterns. Say: THERE’S A PARTY AT OUR HOME THIS EVENING.'), said: V('Hàng xóm chạy về lấy thêm ghế. Có vị khách đứng ngoài cổng, ngại vào một mình.', 'The neighbour runs home for more chairs. One guest stands outside, too shy to walk in alone.'),
    gag: got => told(got.join(''), `${{ 今天晚上: 'Tối nay', 昨天晚上: 'Tối qua' }[got[0]]} ${{ 我们家: 'nhà chúng tôi', 月亮上: 'trên mặt trăng' }[got[1]]} có ${{ 有聚会: 'họp mặt', 有考试: 'bài thi' }[got[2]]}.`, `There ${{ 今天晚上: 'is', 昨天晚上: 'was' }[got[0]]} ${{ 有聚会: 'a party', 有考试: 'an exam' }[got[2]]} ${{ 我们家: 'at our home', 月亮上: 'on the moon' }[got[1]]} ${{ 今天晚上: 'this evening', 昨天晚上: 'last night' }[got[0]]}.`, [
      V('Bát Giới òa khóc: tiệc xong rồi sao? TỐI NAY là 今天晚上.', 'Pigsy bursts into tears: is it over already? THIS EVENING is 今天晚上.'), V('Khách bắt đầu bắc thang. NHÀ CHÚNG TÔI là 我们家.', 'The guests start to build a ladder. OUR HOME is 我们家.'), V('Cả đám khách quay đầu chạy mất dép. HỌP MẶT là 聚会.', 'Every guest turns round and runs. A PARTY is 聚会.')], got, ['今天晚上', '我们家', '有聚会']) },
  { slots: [['我', '老虎'], ['陪客人', '吃客人'], ['进去', '睡觉']], want: ['我', '陪客人', '进去'], about: ['我', '陪', '进去'], line: lineOf('rv_s72_ask_walk'), does: actA,
    say: V('Đưa tay cho vị khách ngại ngùng. Nói: TÔI ĐI CÙNG KHÁCH VÀO.', 'Offer the shy guest your arm. Say: I’LL GO IN WITH THE GUEST.'), said: V('Hai người cùng bước vào sân. Giờ dạy Bát Giới đón khách!', 'You walk in side by side. Now teach Pigsy how to welcome guests!'),
    gag: got => told(got.join(''), `${{ 我: 'Tôi', 老虎: 'Con hổ' }[got[0]]} ${{ 陪客人: 'đi cùng khách', 吃客人: 'ăn khách' }[got[1]]} ${{ 进去: 'vào', 睡觉: 'đi ngủ' }[got[2]]}.`, `${{ 我: 'I', 老虎: 'The tiger' }[got[0]]} ${{ 陪客人: got[0] === '我' ? 'go with the guest' : 'goes with the guest', 吃客人: got[0] === '我' ? 'eat the guest' : 'eats the guest' }[got[1]]} ${{ 进去: 'and in', 睡觉: 'and to sleep' }[got[2]]}.`, [
      V('Vị khách bỗng thấy đi một mình cũng được. TÔI là 我.', 'The guest suddenly feels fine about going alone. I is 我.'), V('Tối nay có đủ món rồi mà! ĐI CÙNG khách là 陪客人.', 'There is plenty of other food tonight! To KEEP the guest COMPANY is 陪客人.'), V('Cả hai ngáy khò khò ngay ngoài cổng. VÀO là 进去.', 'Two people snore outside the gate. To go IN is 进去.')], got, ['我', '陪客人', '进去']) },
  { slots: [['看见客人', '看见椅子'], ['请你', '请月饼'], ['点头', '唱歌']], want: ['看见客人', '请你', '点头'], about: ['看见', '你', '点头'], line: lineOf('rv_s72_ask_nod'), does: actA,
    say: V('Bát Giới đứng gác cổng. Dặn hắn: THẤY KHÁCH THÌ BẠN HÃY GẬT ĐẦU.', 'Pigsy guards the gate. Tell him: WHEN YOU SEE A GUEST, PLEASE NOD.'),
    gag: got => told(got.join(''), `Thấy ${{ 看见客人: 'khách', 看见椅子: 'cái ghế' }[got[0]]}, mời ${{ 请你: 'bạn', 请月饼: 'bánh trung thu' }[got[1]]} ${{ 点头: 'gật đầu', 唱歌: 'hát' }[got[2]]}.`, `When you see a ${{ 看见客人: 'guest', 看见椅子: 'chair' }[got[0]]}, ${{ 请你: 'please', 请月饼: 'dear mooncake, please' }[got[1]]} ${{ 点头: 'nod', 唱歌: 'sing' }[got[2]]}.`, [
      V('Bát Giới cúi chào cái ghế của chính mình, rất trang trọng. KHÁCH là 客人.', 'Pigsy bows to his own chair, with great respect. A GUEST is 客人.'), V('Bát Giới chờ mãi, cái bánh chẳng nhúc nhích. Hắn đành ăn nó. BẠN là 你.', 'Pigsy waits, but the mooncake does not move. So he eats it. YOU is 你.'), V('Khách bịt tai chạy vào nhà cho nhanh. GẬT ĐẦU là 点头.', 'The guests cover their ears and hurry inside. To NOD is 点头.')], got, ['看见客人', '请你', '点头']) },
];

type Door = 'gw' | 'gl' | 'ew' | 'el';
const GATE: Spot<Door>[] = [
  { k: 'ew', x: -4.2, open: 'gbqew', full: 'gblew', is: V('Người này họ 王, muốn có người đi cùng.', 'This guest is Mr 王, and wants company.') },
  { k: 'gl', x: -1.4, open: 'gbqgl', full: 'gblgl', is: V('Người này họ 李, đang vẫy tay chào.', 'This guest is Mr 李, and waves hello.') },
  { k: 'gw', x: 1.4, open: 'gbqgw', full: 'gblgw', is: V('Người này họ 王, đang vẫy tay chào.', 'This guest is Mr 王, and waves hello.') },
  { k: 'el', x: 4.2, open: 'gbqel', full: 'gblel', is: V('Người này họ 李, muốn có người đi cùng.', 'This guest is Mr 李, and wants company.') },
];
const GUESTS: Told<Door>[] = [
  { need: 'gl', key: 'rv_s72_to_gl', words: ['打招呼'], meant: V('请跟李先生打招呼: CHÀO ông 李.', '请跟李先生打招呼: say HELLO to Mr 李.'), said: V('Đúng: ông 李 vẫy lại! Khách tiếp theo.', 'Right: Mr 李 waves back! Next guest.') },
  { need: 'ew', key: 'rv_s72_to_ew', words: ['陪'], meant: V('请陪王先生进去: ĐI CÙNG ông 王.', '请陪王先生进去: GO IN WITH Mr 王.'), said: V('Đúng: ông 王 khoác tay bạn vào sân! Còn hai người.', 'Right: Mr 王 takes your arm! Two to go.') },
  { need: 'el', key: 'rv_s72_to_el', words: ['陪'], meant: V('请陪李先生进去: ĐI CÙNG ông 李.', '请陪李先生进去: GO IN WITH Mr 李.'), said: V('Đúng: hai người vừa đi vừa kể chuyện! Người cuối.', 'Right: you chat all the way in! Last one.') },
  { need: 'gw', key: 'rv_s72_to_gw', words: ['打招呼'], meant: V('请跟王先生打招呼: CHÀO ông 王.', '请跟王先生打招呼: say HELLO to Mr 王.'), said: V('', '') },
];

const ONE: Record<string, Step> = {
  rv_s72a_intro: yard(halves(tell({
    who: 'villager', name: () => NANA, line: () => 'rv_s72_come', next: 'rv_s72a_teach1', watch: ROOM,
    enter: () => { fresh(); show('gbtable', -2.6, -3.8, .95); nana(.2, -2.6, { r: -.2, mood: 'wave' }); put('likeness', 1.8, -2.5, { r: -.4 }); place(4.9, .7); },
    text: () => V('Bữa tiệc kỷ niệm! Đúng ngày này, tuyến đưa thư cũ được đọc tên lần cuối. Bà của Tiểu Mãn mời cả hai người đưa thư đã nghỉ hưu. “今晚大家聚在一起吃饭。”', 'The anniversary dinner! On this day, the old post route was called out for the last time. Xiaoman’s grandmother has invited both of its retired carriers. “今晚大家聚在一起吃饭。”'),
  }))),
  rv_s72a_teach1: yard(teach({
    who: 'sandy', next: 'rv_s72a_signs',
    list: [
      { ch: '聚', word: '聚', only: PARTS.聚, say: V('Phần dưới là ba người, có sẵn. Viết 取 ở trên: 聚, TỤ HỌP!', 'The three people below are there. Write 取 on top: 聚, to GATHER!'), does: alone('gbnewyear') },
      { ch: '餐', word: '聚餐', only: PARTS.餐, say: V('Phần trên có sẵn. Viết 食 món ăn ở dưới: 餐, bữa ăn. 聚 + 餐: LIÊN HOAN!', 'The top is there. Write 食, food, below: 餐, a meal. 聚 + 餐: to DINE TOGETHER!'), does: alone('gboffice') },
      { ch: '会', word: '聚会', say: V('Mái nhà 人, bên dưới là 云: 会, gặp gỡ. 聚 + 会: BUỔI HỌP MẶT!', 'A roof, 人, and 云 below it: 会, to meet. 聚 + 会: a PARTY!'), does: alone('gbparty') },
      { ch: '邀', word: '邀请', only: PARTS.邀, say: V('Viết 辶 bước chân, để khách bước tới: 邀. 邀 + 请: MỜI!', 'Write 辶, footsteps, so that the guest can come: 邀. 邀 + 请: to INVITE!'), does: alone('gbinvite') },
    ],
    after: V('邀请 rồi mới 聚会, 聚会 rồi mới 聚餐!', 'First you 邀请, then you 聚会, and then you 聚餐!'),
  })),
  rv_s72a_signs: yard(impostor({
    who: 'sandy', words: ['聚', '聚餐', '聚会', '邀请', '工资', '加班', '粗心'], next: 'rv_s72a_hear1',
    say: V('Thiệp mời treo đầy sân, mà mỗi lượt có một nhãn dán nhầm. Tấm nào?', 'The yard is full of invitations, and each time one of them has the wrong label. Which one?'),
    after: V('Thiệp đúng hết rồi. Giờ nghe bà kể!', 'The invitations are right. Now listen to Grandmother!'),
    rounds: [
      { said: V('Đúng! Tấm thiệp có mũi tên về nhà là 邀请. Thêm lượt nữa.', 'Right! The card with an arrow to a house is 邀请. Once more.'), stands: [
        { hz: '聚会', under: thing('gbparty', .9), no: V('Bóng bay và bạn bè: 聚会 đúng rồi.', 'Balloons and friends: 聚会 is right.'), words: ['聚会'] },
        { hz: '加班', under: thing('gbinvite', .9), lies: true, truth: '邀请', words: ['加班', '邀请'] },
        { hz: '聚餐', under: thing('gboffice', .9), no: V('Nồi lẩu của công ty: 聚餐 đúng rồi.', 'The company’s hot pot: 聚餐 is right.'), words: ['聚餐'] },
      ] },
      { said: V('Đúng! Cả nhà quanh bàn năm mới là 聚. Lượt cuối.', 'Right! A family around the New Year table is 聚. Last one.'), stands: [
        { hz: '工资', under: thing('gbnewyear', .9), lies: true, truth: '聚', words: ['工资', '聚'] },
        { hz: '邀请', under: thing('gbinvite', .9), no: V('Tấm thiệp ghi 请: 邀请 đúng rồi.', 'The card says 请: 邀请 is right.'), words: ['邀请'] },
        { hz: '聚会', under: thing('gbparty', .9), no: V('Trăng lên, bạn bè giơ tay: 聚会 đúng rồi.', 'The moon is up, and so are their hands: 聚会 is right.'), words: ['聚会'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '聚', under: thing('gbnewyear', .9), no: V('Cả nhà về một chỗ: 聚 đúng rồi.', 'The whole family in one place: 聚 is right.'), words: ['聚'] },
        { hz: '邀请', under: thing('gbinvite', .9), no: V('Thiệp chỉ đường về nhà: 邀请 đúng rồi.', 'The card shows the way to a house: 邀请 is right.'), words: ['邀请'] },
        { hz: '粗心', under: thing('gboffice', .9), lies: true, truth: '聚餐', words: ['粗心', '聚餐'] },
      ] },
    ],
  })),
  rv_s72a_hear1: yard(heard(NANA, hearFour({
    row: FOUR_A, calls: CALLS_A, next: 'rv_s72a_ink1', name: () => NANA, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Bà vừa bày bát vừa kể chuyện tiệc tùng. Nghe rồi tới đúng hình!', 'Grandmother lays the table and talks about parties. Listen, and go to the right picture!'),
    after: V('Bốn kiểu tụ họp, bạn nghe ra cả bốn!', 'Four ways to get together, and you heard them all!'),
  }))),
  rv_s72a_ink1: yard(mend({
    who: 'tripitaka', words: ['聚', '聚餐', '聚会', '邀请'], trace: true, hide: true, next: 'rv_s72a_teach2',
    get only() { return { 聚: PARTS.聚, 餐: PARTS.餐, 邀: PARTS.邀 }; },
    holes: [
      { hz: '聚一聚', at: 0, caption: V('tụ họp một chút', 'to get together'), line: '聚' },
      { hz: '聚餐', at: 1, caption: V('liên hoan', 'to dine together'), line: '聚餐' },
      { hz: '聚会', at: 1, caption: V('buổi họp mặt', 'a party'), line: '聚会' },
      { hz: '邀请', at: 0, caption: V('mời', 'to invite'), line: '邀请' },
    ],
    say: i => [V('Trà đổ lên thiệp mời! “TỤ HỌP”: chữ đầu, 聚.', 'Tea on the invitations! “To GATHER”: the first character, 聚.'), V('“LIÊN HOAN”: chữ cuối, 餐.', '“To DINE TOGETHER”: the last character, 餐.'), V('“BUỔI HỌP MẶT”: chữ cuối, 会.', '“A PARTY”: the last character, 会.'), V('“MỜI”: chữ đầu, 邀.', '“To INVITE”: the first character, 邀.')][i],
    after: V('Thiệp lại sạch đẹp. Khách sắp tới rồi, phải đón thế nào đây?', 'The invitations are fine again. The guests are coming, and how do you welcome them?'),
  })),
  rv_s72a_teach2: yard(teach({
    who: 'tripitaka', next: 'rv_s72a_read',
    list: [
      { ch: '陪', word: '陪', only: PARTS.陪, say: V('阝 ở bên trái. Viết phần bên phải: 陪, ở bên cạnh, ĐI CÙNG!', '阝 is on the left. Write the right side: 陪, to be beside somebody, to KEEP them COMPANY!'), does: alone('gbmum') },
      { ch: '招', word: '打招呼', only: PARTS.招, say: V('扌 bàn tay ở bên trái. Viết 召 gọi: 招, vẫy tay gọi. 打 + 招 + 呼: CHÀO HỎI!', '扌, a hand, is on the left. Write 召, to call: 招, to wave. 打 + 招 + 呼: to say HELLO!'), does: alone('gbhello') },
      { ch: '点', word: '点头', only: PARTS.点, say: V('灬 bốn chấm ở dưới. Viết 占 ở trên: 点, chấm một cái. 点 + 头 đầu: GẬT ĐẦU!', '灬, four dots, is below. Write 占 on top: 点, a dot, a dip. 点 + 头, the head: to NOD!'), does: alone('gbnod') },
    ],
    after: V('Ngoài xa thì 打招呼, tới gần thì 点头!', 'From afar you 打招呼, and up close you 点头!'),
  })),
  rv_s72a_read: yard(readTo({
    who: 'sandy', name: V('Lời dặn dán ở cổng', 'Notes by the gate'), label: GO, button: HERE, words: ['陪', '打招呼', '点头'], row: MANNERS, next: 'rv_s72a_hear2',
    say: V('Ở cổng dán ba mẩu giấy nói về cách đón người. Đọc từng mẩu: nó nói về hình nào?', 'Three notes by the gate tell how people meet. Read each one: which picture is it about?'),
    after: V('Bạn sẵn sàng đón khách rồi!', 'You are ready for the guests!'),
    notices: [
      { line: 'rv_s72_mum', words: ['陪'], need: 'mum', meant: LINE_A.mum, said: V('Đúng: đi siêu thị cùng mẹ! Mẩu tiếp theo.', 'Right: to the supermarket with Mum! Next note.') },
      { line: 'rv_s72_hello', words: ['打招呼'], need: 'hello', meant: LINE_A.hello, said: V('Đúng: vào cửa là vẫy tay! Còn một mẩu.', 'Right: a wave at the door! One left.') },
      { line: 'rv_s72_nod', words: ['点头'], need: 'nod', meant: LINE_A.nod, said: V('', '') },
    ],
  })),
  rv_s72a_hear2: yard(heard(NANA, hearFour({
    row: MANNERS, calls: MANNER_CALLS, next: 'rv_s72a_say', name: () => NANA, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Bà đọc lại lời dặn, tiếng xào nấu xèo xèo. Nghe rồi tới đúng hình!', 'Grandmother reads the notes out over a sizzling pan. Listen, and go to the right picture!'),
    after: V('Tai thính thật! Bà gật đầu hài lòng: 点头!', 'Sharp ears! Grandmother nods, well pleased: 点头!'),
  }))),
  rv_s72a_say: yard(counted(() => { turnA = 0; }, errands(beside(askA), {
    who: 'wukong', words: ['今天', '晚上', '我们', '家', '有', '聚会', '我', '陪', '进去', '看见', '请', '你', '点头'], whole: true, next: 'rv_s72a_ink2',
    after: V('Bát Giới gật đầu với từng người khách, với cả con mèo!', 'Pigsy nods to every single guest, and to the cat as well!'), rounds: ASKS_A,
  }))),
  rv_s72a_ink2: yard(mend({
    who: 'tripitaka', words: ['陪', '打招呼', '点头', '聚会'], hide: true, next: 'rv_s72a_doors',
    get only() { return { 陪: PARTS.陪, 招: PARTS.招, 点: PARTS.点, 聚: PARTS.聚 }; },
    holes: [
      { hz: '我陪你', at: 1, caption: V('tôi đi cùng bạn', 'I’ll go with you'), line: '陪' },
      { hz: '打招呼', at: 1, caption: V('chào hỏi', 'to say hello'), line: '打招呼' },
      { hz: '点头', at: 0, caption: V('gật đầu', 'to nod'), line: '点头' },
      { hz: '聚会', at: 0, caption: V('buổi họp mặt', 'a party'), line: '聚会' },
    ],
    say: i => [V('Viết bảng đón khách từ trí nhớ! “Tôi ĐI CÙNG bạn”: chữ giữa, 陪.', 'Write the welcome board from memory! “I’ll GO WITH you”: the middle character, 陪.'), V('“CHÀO HỎI”: chữ giữa, 招.', '“To say HELLO”: the middle character, 招.'), V('“GẬT ĐẦU”: chữ đầu, 点.', '“To NOD”: the first character, 点.'), V('“BUỔI HỌP MẶT”: chữ đầu, 聚.', '“A PARTY”: the first character, 聚.')][i],
    after: V('Bảng xong rồi. Khách đã đứng đầy ngoài cổng!', 'The board is done. And there is a crowd at the gate!'),
  })),
  rv_s72a_doors: yard(heard(NANA, filling(GATE, GUESTS, {
    label: V('Nghe rồi tới đúng khách', 'Listen and find the guest'), words: ['陪', '打招呼'], next: 'rv_s72a_pig', button: V('Người này', 'This guest'), slip: 'gbbow',
    say: V('Hai ông họ 王, hai ông họ 李! Nghe hai điều: tên ai, và cần 打招呼 hay cần 陪!', 'Two guests called 王, and two called 李! Listen for two things: whose name, and is it 打招呼 or 陪?'),
    oops: V('Bát Giới gật thêm một cái, thế là cúi chào luôn cái ghế của mình. Nghe lại nhé.', 'Pigsy nods once too often, and bows to his own chair. Listen again.'), after: V('Bốn vị khách, không ai phải đứng một mình!', 'Four guests, and nobody was left alone!'),
  }))),
  rv_s72a_pig: yard(readable(lies({
    words: ['聚餐', '邀请', '陪', '点头'], next: 'rv_s72a_end',
    say: V('Bát Giới giới thiệu ảnh treo trong sân. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy shows the guests the pictures in the yard. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới hỏi ăn một mình có tính là 聚餐 không. Cái ghế gật đầu.', 'Pigsy asks if eating alone counts as 聚餐. His chair seems to nod.'),
    rounds: [
      { line: lineOf('rv_s72_office'), honest: true, words: ['聚餐'], no: V('Thứ Sáu, nồi lẩu, cà vạt: 公司聚餐 nói đúng!', 'Friday, a hot pot and ties: 公司聚餐 is true!'), scene: () => show('gboffice', 1.4, .1, .95) },
      { line: lineOf('rv_s72_mum'), honest: false, words: ['陪'], no: V('Đây là người gật đầu bên bản kế hoạch, đâu phải 陪妈妈!', 'That is somebody who nods at a plan, and not 陪妈妈!'), scene: () => show('gbnod', 1.4, .1, .95) },
      { line: lineOf('rv_s72_invite'), honest: true, words: ['邀请'], no: V('Thiệp mời, mũi tên về nhà: 邀请我去他家 nói đúng!', 'A card, and an arrow to a house: 邀请我去他家 is true!'), scene: () => show('gbinvite', 1.4, .1, .95) },
      { line: lineOf('rv_s72_nod'), honest: false, words: ['点头'], no: V('Người này đang vẫy tay ở cửa, đâu có 点头!', 'This one waves at the door. Nobody does 点头 here!'), scene: () => show('gbhello', 1.4, .1, .95) },
    ],
  }))),
  rv_s72a_end: yard({
    who: 'wukong', read: true, apart: true, next: 'rv_s72b_intro', watch: () => ROOM, card: () => wonCard(TOAST_A, g),
    enter: () => { show('gbtable', -2.6, -3.8, .95); he(-.1, -2.7, { r: .2, mood: 'cheer' }); she(1.8, -2.6, { r: -.2, mood: 'cheer' }); place(4.9, .6); tomorrow(...TOAST_A); sfx.win(); },
    say: V('Khách vào đủ cả rồi! Hai người đưa thư già tới cuối cùng, tay trong tay mà vẫn cãi nhau chuyện gì đó. Nghỉ ở đây hay đi tiếp?', 'All the guests are in! The two old carriers come last, hand in hand, and still arguing about something. Rest here, or go on?'),
  }),
};

// ---- Chapter 72B: Glasses up --------------------------------------------------------------------------------------------------------------
const FOUR_B: Row = {
  wine: one(0, 'gbwine', 'Ly rượu đỏ bên chùm nho: 一杯葡萄酒.', 'A glass of red beside some grapes: 一杯葡萄酒.', .9),
  polite: one(1, 'gbpolite', 'Đứa trẻ nói 您好 với bà cụ: 有礼貌.', 'A child says 您好 to an old lady: 有礼貌.', .9),
  baijiu: one(2, 'gbbaijiu', 'Chai ghi 白 giăng mạng nhện, bố xua tay: 很少喝白酒.', 'Cobwebs on a bottle marked 白, and Dad waves it away: 很少喝白酒.', .9),
  envelope: one(3, 'gbenvelope', 'Bà cho cháu cái bao đỏ to: 大红包.', 'Grandma has a big red envelope for a child: 大红包.', .9),
};
const LINE_B = {
  polite: V('那个孩子说话非常有礼貌: rất LỄ PHÉP.', '那个孩子说话非常有礼貌: a very POLITE child.'),
  envelope: V('奶奶给了我一个大红包: BAO LÌ XÌ to.', '奶奶给了我一个大红包: a big RED ENVELOPE.'),
  baijiu: V('爸爸平时很少喝白酒: ít uống RƯỢU TRẮNG.', '爸爸平时很少喝白酒: Dad rarely drinks BAIJIU.'),
  wine: V('爸爸晚饭时喝了一杯葡萄酒: một ly RƯỢU VANG.', '爸爸晚饭时喝了一杯葡萄酒: a glass of WINE.'),
  cheers: V('大家一起干杯: cùng CẠN LY.', '大家一起干杯: a TOAST together.'),
  birthday: V('去饭店庆祝他的生日: ra nhà hàng ĂN MỪNG.', '去饭店庆祝他的生日: they CELEBRATE at a restaurant.'),
  wish: V('祝你生日快乐，身体健康: tấm thiệp CHÚC.', '祝你生日快乐，身体健康: a card full of good WISHES.'),
};
const CALLS_B: Call[] = [
  { need: 'baijiu', words: ['白酒'], short: 'rv_s72_baijiu', full: 'rv_s72_baijiu_not', meant: LINE_B.baijiu },
  { need: 'envelope', words: ['红包'], short: 'rv_s72_envelope', full: 'rv_s72_envelope_not', meant: LINE_B.envelope },
  { need: 'wine', words: ['葡萄酒'], short: 'rv_s72_wine', full: 'rv_s72_wine_not', meant: LINE_B.wine },
  { need: 'polite', words: ['礼貌'], short: 'rv_s72_polite', full: 'rv_s72_polite_not', meant: LINE_B.polite },
];
const FEAST: Row = {
  spare: spare(0),
  wish: one(1, 'gbwish', 'Tấm thiệp mở ra: cái bánh, cánh tay khỏe: 祝你生日快乐.', 'An open card with a cake and a strong arm: 祝你生日快乐.', .9),
  cheers: one(2, 'gbcheers', 'Hai cái ly chạm nhau: 一起干杯.', 'Two glasses touch: 一起干杯.', .9),
  birthday: one(3, 'gbbirthday', 'Nhà hàng sáng đèn, có bánh kem: 去饭店庆祝.', 'A restaurant with its lights on, and a cake: 去饭店庆祝.', .9),
};
const FEAST_CALLS: Call[] = [
  { need: 'birthday', words: ['庆祝'], short: 'rv_s72_birthday', full: 'rv_s72_birthday_not', meant: LINE_B.birthday },
  { need: 'cheers', words: ['干杯'], short: 'rv_s72_cheers', full: 'rv_s72_cheers_not', meant: LINE_B.cheers },
  { need: 'wish', words: ['祝'], short: 'rv_s72_wish', full: 'rv_s72_wish_not', meant: LINE_B.wish },
];

let turnB = 0;
const askB = (): void => { he(-3.6, .2, { r: .4, mood: turnB === 0 ? 'wave' : '' }); show((['gbseqe', 'gbbaijiu', 'gbseqd'] as const)[turnB] ?? 'gbseqd', 3.6, -.3, .7); };
const doB = acts(he, () => turnB, ['gbseqe', 'gbglasstea', 'gbcheers']);
const actB = (_: string[], right: boolean): void => { doB(right); if (right) turnB++; };
const ASKS_B: Errand[] = [
  { slots: [['大家一起', '月饼一起'], ['庆祝他们', '检查他们'], ['结婚五十年', '迟到五十年']], want: ['大家一起', '庆祝他们', '结婚五十年'], about: ['大家', '庆祝', '年'], line: lineOf('rv_s72_ask_fifty'), does: actB,
    say: V('Hai người đưa thư cưới nhau đã nửa thế kỷ! Nói: MỌI NGƯỜI CÙNG ĂN MỪNG HỌ CƯỚI NHAU NĂM MƯƠI NĂM.', 'The two carriers have been married for half a century! Say: WE ALL CELEBRATE THEIR FIFTY YEARS OF MARRIAGE.'), said: V('Cả sân vỗ tay! Có người mang rượu trắng tới mời bạn.', 'The whole yard claps! Somebody comes to offer you baijiu.'),
    gag: got => told(got.join(''), `${{ 大家一起: 'Mọi người', 月饼一起: 'Bánh trung thu' }[got[0]]} cùng ${{ 庆祝他们: 'ăn mừng', 检查他们: 'kiểm tra' }[got[1]]} họ ${{ 结婚五十年: 'cưới nhau', 迟到五十年: 'đi muộn' }[got[2]]} năm mươi năm.`, `${{ 大家一起: 'We all', 月饼一起: 'The mooncakes' }[got[0]]} ${{ 庆祝他们: 'celebrate', 检查他们: 'inspect' }[got[1]]} their fifty years of ${{ 结婚五十年: 'marriage', 迟到五十年: 'being late' }[got[2]]}.`, [
      V('Đĩa bánh nhảy múa một vòng rồi chui vào miệng Bát Giới. MỌI NGƯỜI là 大家.', 'The cakes dance once around the plate, and into Pigsy’s mouth. EVERYBODY is 大家.'), V('Ông bà giơ tay lên: có giấu gì đâu! ĂN MỪNG là 庆祝.', 'The old couple put up their hands: they have nothing to hide! To CELEBRATE is 庆祝.'), V('Bưu điện mà nghe thấy thì gay to! CƯỚI NHAU là 结婚.', 'Don’t let the post office hear that! To be MARRIED is 结婚.')], got, ['大家一起', '庆祝他们', '结婚五十年']) },
  { slots: [['谢谢', '再见'], ['我不喝白酒', '我不喝水'], ['我喝茶', '我喝油']], want: ['谢谢', '我不喝白酒', '我喝茶'], about: ['谢谢', '白酒', '茶'], line: lineOf('rv_s72_ask_tea'), does: actB,
    say: V('Không uống thì cứ nói, chẳng ai giận. Nói: CẢM ƠN, TÔI KHÔNG UỐNG RƯỢU TRẮNG, TÔI UỐNG TRÀ.', 'You never have to drink, and nobody minds. Say: THANK YOU, I DON’T DRINK BAIJIU, I’LL HAVE TEA.'), said: V('“Trà cũng quý!” Người ta rót đầy cho bạn. Giờ tới lời chúc.', '“Tea is just as good!” They fill your cup. Now for the toast.'),
    gag: got => told(got.join('，'), `${{ 谢谢: 'Cảm ơn', 再见: 'Tạm biệt' }[got[0]]}, tôi không uống ${{ 我不喝白酒: 'rượu trắng', 我不喝水: 'nước' }[got[1]]}, tôi uống ${{ 我喝茶: 'trà', 我喝油: 'dầu' }[got[2]]}.`, `${{ 谢谢: 'Thank you', 再见: 'Goodbye' }[got[0]]}, I don’t drink ${{ 我不喝白酒: 'baijiu', 我不喝水: 'water' }[got[1]]}, I’ll have ${{ 我喝茶: 'tea', 我喝油: 'oil' }[got[2]]}.`, [
      V('Người mời rượu tưởng bạn về, vẫy khăn tiễn ra cổng. CẢM ƠN là 谢谢.', 'They think you are leaving, and wave you off at the gate. THANK YOU is 谢谢.'), V('Người ta cất nước đi, mà chai rượu vẫn còn đó! RƯỢU TRẮNG là 白酒.', 'They take the water away, and the bottle is still there! BAIJIU is 白酒.'), V('Bếp mang lên một bát dầu nóng. Thôi xin kiếu! TRÀ là 茶.', 'The kitchen brings a bowl of hot oil. No, thank you! TEA is 茶.')], got, ['谢谢', '我不喝白酒', '我喝茶']) },
  { slots: [['祝你们', '祝椅子'], ['身体健康', '身体很重'], ['干杯', '加班']], want: ['祝你们', '身体健康', '干杯'], about: ['祝', '健康', '干杯'], line: lineOf('rv_s72_ask_toast'), does: actB,
    say: V('Nâng chén trà lên! Nói với ông bà: CHÚC HAI BÁC DỒI DÀO SỨC KHỎE, CẠN LY!', 'Raise your cup of tea! Tell the couple: TO YOUR GOOD HEALTH, CHEERS!'),
    gag: got => told(got.join(''), `Chúc ${{ 祝你们: 'hai bác', 祝椅子: 'cái ghế' }[got[0]]} ${{ 身体健康: 'khỏe mạnh', 身体很重: 'nặng cân' }[got[1]]}, ${{ 干杯: 'cạn ly', 加班: 'tăng ca' }[got[2]]}!`, `May ${{ 祝你们: 'you both', 祝椅子: 'the chair' }[got[0]]} be ${{ 身体健康: 'healthy', 身体很重: 'very heavy' }[got[1]]}, ${{ 干杯: 'cheers' , 加班: 'and now, overtime' }[got[2]]}!`, [
      V('Bát Giới cảm động lau mắt thay cho cái ghế. CHÚC hai bác là 祝你们.', 'Pigsy wipes a tear on behalf of his chair. To wish YOU BOTH is 祝你们.'), V('Bà đưa thư đặt miếng bánh thứ ba xuống. KHỎE MẠNH là 健康.', 'The old postwoman puts down her third slice of cake. HEALTHY is 健康.'), V('Bác thợ in ở bàn bên ngất xỉu. CẠN LY là 干杯.', 'The printer at the next table faints. CHEERS is 干杯.')], got, ['祝你们', '身体健康', '干杯']) },
];
/** The dinner so far: manners, a present, a toast with tea, and a card. */
const ALBUM: Scene[] = [
  { strip: 'gbseqa', start: '她请奶奶先坐，真有□！', want: '礼貌', signs: ['白酒', '礼貌', '红包'], line: 'rv_s72_seq_chair', words: ['礼貌'], about: V('Tiểu Mãn kéo ghế cho bà.', 'Xiaoman pulls out a chair for Grandmother.'), said: V('Đúng: LỄ PHÉP thật! Ảnh tiếp theo.', 'Right: so POLITE! Next picture.'),
    oops: { 白酒: ['gbbaijiu', V('白酒 là rượu trắng. Cô bé mời bà ngồi, đâu có mời rượu!', '白酒 is baijiu. She offers a chair, and not a drink!')], 红包: ['gbenvelope', V('红包 là bao lì xì. Trong ảnh chỉ có cái ghế, chưa ai cho gì cả!', '红包 is a red envelope. There is only a chair here, and no present yet!')] } },
  { strip: 'gbseqb', start: '奶奶给小满一个□。', want: '红包', signs: ['红包', '葡萄酒', '礼貌'], line: 'rv_s72_seq_red', words: ['红包'], about: V('Bà đưa cho cháu một vật màu đỏ, giữa có đồng tiền vàng.', 'Grandmother gives her something red, with a gold coin on it.'), said: V('Đúng: một BAO LÌ XÌ! Còn hai ảnh.', 'Right: a RED ENVELOPE! Two pictures left.'),
    oops: { 葡萄酒: ['gbwine', V('葡萄酒 là rượu vang. Ai lại đưa rượu cho trẻ con!', '葡萄酒 is wine. Nobody gives wine to a child!')], 礼貌: ['gbpolite', V('礼貌 là sự lễ phép. Quý lắm, nhưng đâu gói vào giấy đỏ được!', '礼貌 is politeness. It is worth a lot, but you can’t wrap it in red paper!')] } },
  { strip: 'gbseqc', start: '我喝茶，也能跟你□！', want: '干杯', signs: ['邀请', '红包', '干杯'], line: 'rv_s72_seq_clink', words: ['干杯'], about: V('Chén trà nóng chạm vào ly nước cam.', 'A hot cup of tea touches a glass of orange juice.'), said: V('Đúng: trà cũng CẠN LY được! Ảnh cuối.', 'Right: you can say CHEERS with tea! Last picture.'),
    oops: { 邀请: ['gbinvite', V('邀请 là mời. Khách đã ngồi đây rồi, giờ hai cái ly đang chạm nhau!', '邀请 is to invite. The guests are here already, and two glasses touch!')], 红包: ['gbenvelope', V('红包 là bao lì xì. Đem chạm vào ly nước cam là ướt hết tiền!', '红包 is a red envelope. Dip it in the juice, and the money gets wet!')] } },
  { strip: 'gbseqd', start: '□你们身体健康！', want: '祝', signs: ['陪', '祝', '聚'], line: 'rv_s72_seq_card', words: ['祝'], about: V('Tấm thiệp vẽ cánh tay khỏe và trái tim.', 'A card with a strong arm and a heart.'), said: V('', ''),
    oops: { 陪: ['gbmum', V('陪 là đi cùng ai đó. Tấm thiệp gửi lời tốt lành, đâu đi đâu cả!', '陪 is to go along with somebody. This card brings good wishes, and goes nowhere!')], 聚: ['gbnewyear', V('聚 là tụ họp lại. Sau chỗ trống là điều tốt lành cho hai bác cơ!', '聚 is to gather. What follows the gap is something good for the two of them!')] } },
];

type Seat = 'health' | 'study' | 'job' | 'trip';
const CHAIRS: Spot<Seat>[] = [
  { k: 'trip', x: -4.2, open: 'gbqtrip', full: 'gbltrip', is: V('Ghế này có hình máy bay: đi chơi xa.', 'This chair has a plane on it: a trip.') },
  { k: 'health', x: -1.4, open: 'gbqhealth', full: 'gblhealth', is: V('Ghế này có cánh tay khỏe: sức khỏe.', 'This chair has a strong arm on it: good health.') },
  { k: 'study', x: 1.4, open: 'gbqstudy', full: 'gblstudy', is: V('Ghế này có quyển sách, điểm A+: học hành.', 'This chair has a book and an A+ on it: studies.') },
  { k: 'job', x: 4.2, open: 'gbqjob', full: 'gbljob', is: V('Ghế này có cái cặp đi làm: công việc.', 'This chair has a briefcase on it: work.') },
];
const TOASTS: Told<Seat>[] = [
  { need: 'health', key: 'rv_s72_to_health', words: ['祝', '干杯'], meant: V('祝你身体健康，干杯: CHÚC sức khỏe.', '祝你身体健康，干杯: a WISH for good health.'), said: V('Đúng: ghế của ông, vai còn khỏe lắm! Lời chúc tiếp theo.', 'Right: the old postman’s chair, and his arms are still strong! Next toast.') },
  { need: 'job', key: 'rv_s72_to_job', words: ['庆祝'], meant: V('我们庆祝你找到新工作: ĂN MỪNG việc mới.', '我们庆祝你找到新工作: to CELEBRATE a new job.'), said: V('Đúng: người vừa có việc mới ngồi đây! Còn hai ghế.', 'Right: this seat is for the one with a new job! Two chairs left.') },
  { need: 'trip', key: 'rv_s72_to_trip', words: ['祝', '干杯'], meant: V('祝你旅游快乐，干杯: CHÚC đi chơi vui.', '祝你旅游快乐，干杯: a WISH for a happy trip.'), said: V('Đúng: vali đã để sẵn dưới gầm ghế! Ghế cuối.', 'Right: there is a suitcase under it already! Last chair.') },
  { need: 'study', key: 'rv_s72_to_study', words: ['祝'], meant: V('祝你学习越来越好: CHÚC học ngày càng giỏi.', '祝你学习越来越好: a WISH for better and better studies.'), said: V('', '') },
];

type Bottle = 'bb' | 'sb' | 'bw' | 'sw';
const CELLAR: Spot<Bottle>[] = [
  { k: 'sw', x: -4.2, open: 'gbqsw', full: 'gblsw', is: V('Chai này nhỏ, có chùm nho.', 'This is a small bottle, with grapes.') },
  { k: 'bb', x: -1.4, open: 'gbqbb', full: 'gblbb', is: V('Chai này to, ghi chữ 白.', 'This is a big bottle, and it says 白.') },
  { k: 'bw', x: 1.4, open: 'gbqbw', full: 'gblbw', is: V('Chai này to, có chùm nho.', 'This is a big bottle, with grapes.') },
  { k: 'sb', x: 4.2, open: 'gbqsb', full: 'gblsb', is: V('Chai này nhỏ, ghi chữ 白.', 'This is a small bottle, and it says 白.') },
];
const ORDERS: Told<Bottle>[] = [
  { need: 'bw', key: 'rv_s72_to_bw', words: ['葡萄酒'], meant: V('请拿大瓶的葡萄酒: RƯỢU VANG, chai TO.', '请拿大瓶的葡萄酒: the BIG bottle of WINE.'), said: V('Đúng: vang chai to! Bà cất vào giỏ của người lớn. Tiếp theo.', 'Right: the big wine! Grandmother puts it in the adults’ basket. Next.') },
  { need: 'sb', key: 'rv_s72_to_sb', words: ['白酒'], meant: V('请拿小瓶的白酒: RƯỢU TRẮNG, chai NHỎ.', '请拿小瓶的白酒: the SMALL bottle of BAIJIU.'), said: V('Đúng: rượu trắng chai nhỏ, nút còn nguyên! Còn hai chai.', 'Right: the small baijiu, still sealed! Two left.') },
  { need: 'sw', key: 'rv_s72_to_sw', words: ['葡萄酒'], meant: V('请拿小瓶的葡萄酒: RƯỢU VANG, chai NHỎ.', '请拿小瓶的葡萄酒: the SMALL bottle of WINE.'), said: V('Đúng: vang chai nhỏ! Chai cuối.', 'Right: the small wine! Last bottle.') },
  { need: 'bb', key: 'rv_s72_to_bb', words: ['白酒'], meant: V('请拿大瓶的白酒: RƯỢU TRẮNG, chai TO.', '请拿大瓶的白酒: the BIG bottle of BAIJIU.'), said: V('', '') },
];

/** What the player raises for the toast. All four are right, the empty glass too: it asks for no word, so it counts for none. */
const GLASSES = [['tea', -4.2], ['water', -1.4], ['empty', 1.4], ['juice', 4.2]] as const;
const cheers: Step = {
  who: 'villager', name: () => NANA, label: V('Chọn ly của bạn', 'Choose your glass'), next: 'rv_s72b_pig', apart: true, max: 4, watch: () => FOUR,
  say: V('Tới giờ nâng ly! Trà, nước, nước cam, hay cái ly không: thích ly nào thì cầm ly ấy. Ly nào cũng được!', 'Time for the toast! Tea, water, orange juice or an empty glass: take whichever you like. They are all fine!'),
  after: V('Keng! Bà cười: quý ở lời chúc, chứ đâu ở thứ trong ly!', 'Clink! Grandmother smiles: what counts is the wish, and not what is in the glass!'),
  enter: () => { clearCloth(); clearProps(); for (const [k, x] of GLASSES) show(`gbglass${k}`, x, -.7, .92); place(2.8, 4.8); },
  go: (): Target[] => GLASSES.map(([k, x]): Target => ({ x, z: 1.1, reach: 1.3, y: 3.4, id: k, button: V('Nâng ly này', 'Raise this one'), act: () => {
    clearCloth(); show(`gbglass${k}`, 0, -1.9, 1.1); nana(-3.4, -1.4, { r: .4, mood: 'cheer' }); he(2.6, -1.6, { r: -.3, mood: 'cheer' }); she(4, -1.3, { r: -.4, mood: 'cheer' }); burst(0, 2, -1.2, 34, [0xffc23a, 0xffffff, 0xe0523a]); solved(lineOf(k === 'empty' ? 'rv_s72_empty' : 'rv_s72_any'));
  } })),
};

const TWO: Record<string, Step> = {
  rv_s72b_intro: yard(halves(tell({
    who: 'villager', name: () => NANA, line: () => 'rv_s72_sit', next: 'rv_s72b_teach1', watch: ROOM,
    enter: () => { fresh(); show('gbtable', -2.6, -3.8, .95); nana(-.1, -2.6, { r: -.2, mood: 'wave' }); he(1.8, -2.6, { r: -.4 }); place(4.9, .7); },
    text: () => V('Bát đũa xong xuôi, ly còn trống trơn. Ai ngồi đâu, uống gì, bà để khách tự chọn. “请坐！我们要庆祝了！”', 'The table is laid, and every glass is still empty. Where to sit and what to drink is up to each guest. “请坐！我们要庆祝了！”'),
  }))),
  rv_s72b_teach1: yard(teach({
    who: 'sandy', next: 'rv_s72b_signs',
    list: [
      { ch: '礼', word: '礼貌', say: V('礻 việc lễ, thêm một nét cúi mình 乚: 礼, lễ. 礼 + 貌: LỄ PHÉP!', '礻, a rite, and one stroke that bows, 乚: 礼, manners. 礼 + 貌: POLITE!'), does: alone('gbpolite') },
      { ch: '红', word: '红包', only: PARTS.红, say: V('纟 sợi tơ ở bên trái. Viết 工: 红, tơ nhuộm ĐỎ. 红 + 包: BAO LÌ XÌ!', '纟, a silk thread, is on the left. Write 工: 红, RED silk. 红 + 包: a RED ENVELOPE!'), does: alone('gbenvelope') },
      { ch: '白', word: '白酒', say: V('Mặt trời 日 thêm một tia sáng: 白, trắng. 白 + 酒: RƯỢU TRẮNG!', 'The sun, 日, with one ray of light: 白, white. 白 + 酒: BAIJIU!'), does: alone('gbbaijiu') },
      { ch: '酒', word: '葡萄酒', only: PARTS.酒, say: V('氵 nước ở bên trái. Viết 酉 cái vò: 酒, rượu. 葡萄 nho + 酒: RƯỢU VANG!', '氵, water, is on the left. Write 酉, a jar: 酒, alcohol. 葡萄, grapes + 酒: WINE!'), does: alone('gbwine') },
    ],
    after: V('白酒 với 葡萄酒 là của người lớn. Còn 礼貌 với 红包 thì ai cũng thích!', '白酒 and 葡萄酒 are for adults. And 礼貌 and 红包 are for everybody!'),
  })),
  rv_s72b_signs: yard(impostor({
    who: 'sandy', words: ['礼貌', '红包', '白酒', '葡萄酒', '工资', '加班', '细心'], next: 'rv_s72b_hear1',
    say: V('Bà dán nhãn lên đồ trên bàn, mà bị gió đổi mất một cái. Nhãn nào sai?', 'Grandmother has put labels on everything, and the wind has swapped one. Which label is wrong?'),
    after: V('Nhãn về đúng chỗ. Giờ nghe khách nói chuyện!', 'Every label is in its place. Now listen to the guests!'),
    rounds: [
      { said: V('Đúng! Chùm nho và ly đỏ là 葡萄酒. Thêm lượt nữa.', 'Right! Grapes and a red glass are 葡萄酒. Once more.'), stands: [
        { hz: '细心', under: thing('gbwine', .9), lies: true, truth: '葡萄酒', words: ['细心', '葡萄酒'] },
        { hz: '白酒', under: thing('gbbaijiu', .9), no: V('Chai ghi chữ 白: 白酒 đúng rồi.', 'The bottle says 白: 白酒 is right.'), words: ['白酒'] },
        { hz: '有礼貌', under: thing('gbpolite', .9), no: V('Đứa trẻ nói 您好: 有礼貌 đúng rồi.', 'The child says 您好: 有礼貌 is right.'), words: ['礼貌'] },
      ] },
      { said: V('Đúng! Bao đỏ có chữ 福 là 红包. Lượt cuối.', 'Right! A red envelope with 福 on it is 红包. Last one.'), stands: [
        { hz: '有礼貌', under: thing('gbpolite', .9), no: V('Thưa gửi đàng hoàng: 有礼貌 đúng rồi.', 'Such good manners: 有礼貌 is right.'), words: ['礼貌'] },
        { hz: '加班', under: thing('gbenvelope', .9), lies: true, truth: '红包', words: ['加班', '红包'] },
        { hz: '葡萄酒', under: thing('gbwine', .9), no: V('Rượu làm từ nho: 葡萄酒 đúng rồi.', 'It is made from grapes: 葡萄酒 is right.'), words: ['葡萄酒'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '红包', under: thing('gbenvelope', .9), no: V('Bà cho cháu bao đỏ: 红包 đúng rồi.', 'Something red from Grandma: 红包 is right.'), words: ['红包'] },
        { hz: '有礼貌', under: thing('gbpolite', .9), no: V('Bà cụ nghe mà mát lòng: 有礼貌 đúng rồi.', 'The old lady is delighted: 有礼貌 is right.'), words: ['礼貌'] },
        { hz: '工资', under: thing('gbbaijiu', .9), lies: true, truth: '白酒', words: ['工资', '白酒'] },
      ] },
    ],
  })),
  rv_s72b_hear1: yard(heard(SHE, hearFour({
    row: FOUR_B, calls: CALLS_B, next: 'rv_s72b_ink1', name: () => SHE, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Bà đưa thư kể chuyện nhà cho cả bàn nghe. Nghe rồi tới đúng hình!', 'The old postwoman tells the table about her family. Listen, and go to the right picture!'),
    after: V('Cả bàn cười ồ, còn bạn thì nghe trúng hết!', 'The table laughs, and you got every one!'),
  }))),
  rv_s72b_ink1: yard(mend({
    who: 'tripitaka', words: ['礼貌', '红包', '白酒', '葡萄酒'], trace: true, hide: true, next: 'rv_s72b_teach2',
    get only() { return { 红: PARTS.红, 酒: PARTS.酒 }; },
    holes: [
      { hz: '礼貌', at: 0, caption: V('lễ phép', 'polite'), line: '礼貌' },
      { hz: '红包', at: 0, caption: V('bao lì xì', 'a red envelope'), line: '红包' },
      { hz: '白酒', at: 0, caption: V('rượu trắng', 'baijiu'), line: '白酒' },
      { hz: '葡萄酒', at: 2, caption: V('rượu vang', 'wine'), line: '葡萄酒' },
    ],
    say: i => [V('Canh bắn lên thẻ bàn! “LỄ PHÉP”: chữ đầu, 礼.', 'Soup on the table cards! “POLITE”: the first character, 礼.'), V('“BAO LÌ XÌ”: chữ đầu, 红.', '“A RED ENVELOPE”: the first character, 红.'), V('“RƯỢU TRẮNG”: chữ đầu, 白.', '“BAIJIU”: the first character, 白.'), V('“RƯỢU VANG”: chữ cuối, 酒.', '“WINE”: the last character, 酒.')][i],
    after: V('Thẻ bàn xong rồi. Giờ học cách chúc!', 'The table cards are done. Now learn how to make a toast!'),
  })),
  rv_s72b_teach2: yard(teach({
    who: 'tripitaka', next: 'rv_s72b_read',
    list: [
      { ch: '杯', word: '干杯', only: PARTS.杯, say: V('木 gỗ ở bên trái. Viết 不: 杯, cái ly. 干 cạn + 杯: CẠN LY!', '木, wood, is on the left. Write 不: 杯, a cup. 干, dry + 杯: CHEERS!'), does: alone('gbcheers') },
      { ch: '庆', word: '庆祝', say: V('Mái nhà 广, bên trong có 大, chuyện lớn: 庆, mừng. 庆 + 祝: ĂN MỪNG!', 'A roof, 广, with something 大, big, inside: 庆, joy. 庆 + 祝: to CELEBRATE!'), does: alone('gbbirthday') },
      { ch: '祝', word: '祝', only: PARTS.祝, say: V('礻 việc lễ ở bên trái. Viết 兄 người đang nói: 祝, CHÚC!', '礻, a rite, is on the left. Write 兄, somebody who speaks: 祝, to WISH!'), does: alone('gbwish') },
    ],
    after: V('祝 là lời nói, 庆祝 là cả bữa tiệc!', '祝 is something you say, and 庆祝 is a whole party!'),
  })),
  rv_s72b_read: yard(readTo({
    who: 'sandy', name: V('Thiệp khách gửi tới', 'Cards from the guests'), label: GO, button: HERE, words: ['干杯', '庆祝', '祝'], row: FEAST, next: 'rv_s72b_hear2',
    say: V('Trên bàn có ba tấm thiệp khách mang tới. Đọc từng tấm: nó nói về hình nào?', 'The guests have brought three cards. Read each one: which picture is it about?'),
    after: V('Tấm nào cũng ấm lòng!', 'Every card is a warm one!'),
    notices: [
      { line: 'rv_s72_cheers', words: ['干杯'], need: 'cheers', meant: LINE_B.cheers, said: V('Đúng: hai cái ly chạm nhau! Tấm tiếp theo.', 'Right: two glasses touch! Next card.') },
      { line: 'rv_s72_wish', words: ['祝'], need: 'wish', meant: LINE_B.wish, said: V('Đúng: lời chúc viết trong thiệp! Còn một tấm.', 'Right: the wishes in a card! One left.') },
      { line: 'rv_s72_birthday', words: ['庆祝'], need: 'birthday', meant: LINE_B.birthday, said: V('', '') },
    ],
  })),
  rv_s72b_hear2: yard(heard(HE, hearFour({
    row: FEAST, calls: FEAST_CALLS, next: 'rv_s72b_say', name: () => HE, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Ông đưa thư đọc thiệp, ly tách leng keng. Nghe rồi tới đúng hình!', 'The old postman reads the cards out, and the glasses tinkle. Listen, and go to the right picture!'),
    after: V('祝, 庆祝, 干杯: ba lời vui nhất trong bữa tiệc!', '祝, 庆祝, 干杯: the three happiest words of a dinner!'),
  }))),
  rv_s72b_say: yard(counted(() => { turnB = 0; }, errands(beside(askB), {
    who: 'wukong', words: ['大家', '一起', '庆祝', '他们', '年', '谢谢', '我', '不', '喝', '白酒', '茶', '祝', '你们', '身体', '健康', '干杯'], whole: true, next: 'rv_s72b_ink2',
    after: V('Ông bà cười tít mắt. Viết lại lời chúc cho đẹp nào!', 'The old couple beam. Now write the wishes down nicely!'), rounds: ASKS_B,
  }))),
  rv_s72b_ink2: yard(mend({
    who: 'tripitaka', words: ['干杯', '庆祝', '祝', '红包'], hide: true, next: 'rv_s72b_album',
    get only() { return { 杯: PARTS.杯, 祝: PARTS.祝 }; },
    holes: [
      { hz: '干杯', at: 1, caption: V('cạn ly', 'cheers'), line: '干杯' },
      { hz: '庆祝', at: 0, caption: V('ăn mừng', 'to celebrate'), line: '庆祝' },
      { hz: '祝你们', at: 0, caption: V('chúc hai bác', 'to wish you both'), line: '祝' },
      { hz: '红包', at: 1, caption: V('bao lì xì', 'a red envelope'), line: '红包' },
    ],
    say: i => [V('Viết thiệp chúc từ trí nhớ! “CẠN LY”: chữ cuối, 杯.', 'Write a card from memory! “CHEERS”: the last character, 杯.'), V('“ĂN MỪNG”: chữ đầu, 庆.', '“To CELEBRATE”: the first character, 庆.'), V('“CHÚC hai bác”: chữ đầu, 祝.', '“To WISH you both”: the first character, 祝.'), V('“BAO LÌ XÌ”: chữ cuối, 包.', '“A RED ENVELOPE”: the last character, 包.')][i],
    after: V('Thiệp đẹp quá! Tiểu Mãn vừa in xong mấy tấm ảnh của bữa tiệc.', 'What a fine card! And Xiaoman has photos of the dinner.'),
  })),
  rv_s72b_album: yard(finishing(ALBUM, {
    who: 'sandy', name: () => V('Ảnh của bữa tiệc', 'Photos of the dinner'), label: V('Chữ nào còn thiếu?', 'Which word is missing?'), words: ['礼貌', '红包', '干杯', '祝'], next: 'rv_s72b_seats', ask: V('Chọn chữ còn thiếu!', 'Choose the missing word!'), size: .95, from: .45,
    after: V('Bốn tấm ảnh, bốn lời ghi. Giờ xếp chỗ cho khách!', 'Four photos, and four captions. Now find everybody a seat!'),
  })),
  rv_s72b_seats: yard(heard(NANA, filling(CHAIRS, TOASTS, {
    label: V('Nghe lời chúc rồi chọn ghế', 'Hear the toast, find the chair'), words: ['祝', '庆祝', '干杯'], next: 'rv_s72b_bottles', button: V('Ghế này', 'This chair'), slip: 'gbbow',
    say: V('Mỗi ghế có một thẻ hình. Bà bật lời chúc đã ghi âm: lời chúc nói về điều gì, thì khách ngồi ghế ấy!', 'Every chair has a picture card. Grandmother plays the toasts she recorded: what does each one wish for? That is the guest’s chair!'),
    oops: V('Bát Giới ngồi đó mất rồi, còn cúi chào cái ghế! Nghe lại nhé.', 'Pigsy is there already, and bows to the chair! Listen again.'), after: V('Ai cũng có chỗ, ai cũng có một lời chúc!', 'A seat for everyone, and a wish for everyone!'),
  }))),
  rv_s72b_bottles: yard(heard(NANA, filling(CELLAR, ORDERS, {
    label: V('Nghe rồi lấy đúng chai', 'Listen and find the bottle'), words: ['白酒', '葡萄酒'], next: 'rv_s72b_cheers', button: V('Chai này', 'This bottle'), slip: 'gbpop',
    say: V('Bốn chai còn đóng nút, để dành cho người lớn. Nghe hai điều: 白酒 hay 葡萄酒, và chai 大 hay 小!', 'Four sealed bottles, put aside for the adults. Listen for two things: 白酒 or 葡萄酒, and is it 大 or 小?'),
    oops: V('Bốp! Cái nút bay trúng đèn lồng. Nghe lại nhé.', 'Pop! The cork hits a lantern. Listen again.'), after: V('Bà cất cả bốn chai vào giỏ. Giờ mỗi người tự chọn ly của mình!', 'Grandmother puts all four in her basket. Now everybody chooses their own glass!'),
  }))),
  rv_s72b_cheers: yard(cheers),
  rv_s72b_pig: yard(readable(lies({
    words: ['礼貌', '红包', '葡萄酒', '庆祝'], next: 'rv_s72b_end',
    say: V('Bát Giới kể lại bữa tiệc theo ảnh. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy tells the story of the dinner from pictures. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới đã 干杯 với từng người, rồi 干杯 với nồi canh.', 'Pigsy has said 干杯 to everybody, and then to the soup.'),
    rounds: [
      { line: lineOf('rv_s72_envelope'), honest: false, words: ['红包'], no: V('Đứa trẻ đang nói 您好, chưa ai cho 红包 cả!', 'The child says 您好, and there is no 红包 yet!'), scene: () => show('gbpolite', 1.4, .1, .95) },
      { line: lineOf('rv_s72_wine'), honest: true, words: ['葡萄酒'], no: V('Một ly đỏ, một chùm nho: 一杯葡萄酒 nói đúng!', 'A red glass and some grapes: 一杯葡萄酒 is true!'), scene: () => show('gbwine', 1.4, .1, .95) },
      { line: lineOf('rv_s72_birthday'), honest: true, words: ['庆祝'], no: V('Nhà hàng, bánh kem: 去饭店庆祝生日 nói đúng!', 'A restaurant and a cake: 去饭店庆祝生日 is true!'), scene: () => show('gbbirthday', 1.4, .1, .95) },
      { line: lineOf('rv_s72_polite'), honest: false, words: ['礼貌'], no: V('Đây là chai rượu giăng mạng nhện, đâu có đứa trẻ nào 有礼貌!', 'That is a bottle with cobwebs. There is no child here who is 有礼貌!'), scene: () => show('gbbaijiu', 1.4, .1, .95) },
    ],
  }))),
  rv_s72b_end: yard({
    who: 'wukong', read: true, apart: true, next: 'rv_s72c_intro', watch: () => ROOM, card: () => wonCard(TOAST_B, g),
    enter: () => { show('gbtable', -2.6, -3.8, .95); nana(-.1, -2.7, { r: .1, mood: 'cheer' }); she(1.8, -2.6, { r: -.2, mood: 'cheer' }); place(4.9, .6); tomorrow(...TOAST_B); sfx.win(); },
    say: V('Năm mươi năm rồi! Ông bà quen nhau bên thùng thư, mà cứ nhắc tới buổi hẹn đầu tiên là lại cãi nhau về ngày. Nghỉ ở đây hay đi tiếp?', 'Fifty years! They met beside a postbox, and whenever that first date comes up, they argue about the day. Rest here, or go on?'),
  }),
};

// ---- Chapter 72C: Two dates ---------------------------------------------------------------------------------------------------------------
const FOUR_C: Row = {
  life: one(0, 'gblife', 'Ngày 1 tháng 1, mặt trời lên, cả nhà ra đón: 新的一年生活美好.', 'The first of January, a sunrise, and a happy family: 新的一年生活美好.', .9),
  thanks: one(1, 'gbthanks', 'Có người bê thùng giúp, bà cụ gửi trái tim: 感谢你的帮助.', 'Somebody carries the boxes, and gets a heart: 感谢你的帮助.', .9),
  spare: spare(2),
  exam: one(3, 'gbexam', 'Bài thi 100 điểm: 祝贺你通过了考试.', '100 points in the exam: 祝贺你通过了考试.', .9),
};
const LINE_C = {
  exam: V('祝贺你通过了这次考试: CHÚC MỪNG thi đỗ.', '祝贺你通过了这次考试: CONGRATULATIONS on the exam.'),
  thanks: V('非常感谢你一直以来的帮助: BIẾT ƠN sự giúp đỡ.', '非常感谢你一直以来的帮助: THANKS for all the help.'),
  life: V('祝大家新的一年生活美好: cuộc sống TỐT ĐẸP.', '祝大家新的一年生活美好: a WONDERFUL new year.'),
  story: V('他写了一个爱情故事: chuyện TÌNH YÊU.', '他写了一个爱情故事: a LOVE story.'),
  sea: V('他们在海边吃了一顿浪漫的晚餐: bữa tối LÃNG MẠN.', '他们在海边吃了一顿浪漫的晚餐: a ROMANTIC dinner.'),
  date: V('她今晚和男朋友去约会: đi HẸN HÒ.', '她今晚和男朋友去约会: she goes on a DATE.'),
};
const CALLS_C: Call[] = [
  { need: 'thanks', words: ['感谢'], short: 'rv_s72_thanks', full: 'rv_s72_thanks_not', meant: LINE_C.thanks },
  { need: 'exam', words: ['祝贺'], short: 'rv_s72_exam', full: 'rv_s72_exam_not', meant: LINE_C.exam },
  { need: 'life', words: ['美好'], short: 'rv_s72_life', full: 'rv_s72_life_not', meant: LINE_C.life },
];
const LOVE: Row = {
  date: one(0, 'gbdate', 'Đôi bạn trẻ, bó hoa, trăng lên: 今晚去约会.', 'A young couple, flowers, and the moon: 今晚去约会.', .9),
  spare: spare(1),
  sea: one(2, 'gbsea', 'Bàn ăn bên bờ biển, một ngọn nến: 浪漫的晚餐.', 'A table by the sea, with one candle: 浪漫的晚餐.', .9),
  story: one(3, 'gbstory', 'Quyển sách có trái tim, người cầm bút: 爱情故事.', 'A book with a heart in it, and somebody with a pen: 爱情故事.', .9),
};
const LOVE_CALLS: Call[] = [
  { need: 'story', words: ['爱情'], short: 'rv_s72_story', full: 'rv_s72_story_not', meant: LINE_C.story },
  { need: 'date', words: ['约会'], short: 'rv_s72_date', full: 'rv_s72_date_not', meant: LINE_C.date },
  { need: 'sea', words: ['浪漫'], short: 'rv_s72_sea', full: 'rv_s72_sea_not', meant: LINE_C.sea },
];

let turnC = 0;
const askC = (): void => { she(-3.6, .2, { r: .4, mood: turnC === 0 ? 'wave' : '' }); show((['gbthanks', 'gbseqe', 'gbseqg'] as const)[turnC] ?? 'gbseqg', 3.6, -.3, .7); };
const doC = acts(she, () => turnC, ['gbthanks', 'gbseqe', 'gbseqh']);
const actC = (_: string[], right: boolean): void => { doC(right); if (right) turnC++; };
const ASKS_C: Errand[] = [
  { slots: [['感谢大家', '感谢椅子'], ['来参加', '来打扫'], ['聚会', '火车']], want: ['感谢大家', '来参加', '聚会'], about: ['感谢', '参加', '聚会'], line: lineOf('rv_s72_ask_guests'), does: actC,
    say: V('Bà đưa thư xúc động quá, nhờ bạn nói thay: CẢM ƠN MỌI NGƯỜI ĐÃ ĐẾN DỰ BUỔI HỌP MẶT.', 'The old postwoman is too moved to speak. Say it for her: THANK YOU ALL FOR COMING TO THE PARTY.'), said: V('Mọi người vỗ tay. Có người hỏi về chuyện của hai ông bà.', 'Everybody claps. Somebody asks about the two of them.'),
    gag: got => told(got.join(''), `Cảm ơn ${{ 感谢大家: 'mọi người', 感谢椅子: 'cái ghế' }[got[0]]} đã đến ${{ 来参加: 'dự', 来打扫: 'quét dọn' }[got[1]]} ${{ 聚会: 'buổi họp mặt', 火车: 'xe lửa' }[got[2]]}.`, `Thank you, ${{ 感谢大家: 'everybody', 感谢椅子: 'dear chair' }[got[0]]}, for coming to ${{ 来参加: 'join', 来打扫: 'sweep' }[got[1]]} the ${{ 聚会: 'party', 火车: 'train' }[got[2]]}.`, [
      V('Cái ghế của Bát Giới được vỗ tay to nhất. MỌI NGƯỜI là 大家.', 'Pigsy’s chair gets the loudest applause. EVERYBODY is 大家.'), V('Khách nhìn nhau, rồi lặng lẽ đi tìm chổi. DỰ là 参加.', 'The guests look at each other, and go to find a broom. To COME TO it is 参加.'), V('Tu tu! Cả đoàn khách đứng dậy tìm vé. BUỔI HỌP MẶT là 聚会.', 'Choo choo! All the guests get up and look for their tickets. A PARTY is 聚会.')], got, ['感谢大家', '来参加', '聚会']) },
  { slots: [['他们的', '包子的'], ['爱情', '工资'], ['非常美好', '非常便宜']], want: ['他们的', '爱情', '非常美好'], about: ['他们', '爱情', '美好'], line: lineOf('rv_s72_ask_love'), does: actC,
    say: V('Kể cho khách nghe: TÌNH YÊU CỦA HỌ VÔ CÙNG ĐẸP.', 'Tell the guests: THEIR LOVE IS TRULY BEAUTIFUL.'), said: V('Ông đưa thư đỏ cả tai. Thế lần hẹn đầu tiên thì sao?', 'The old postman’s ears turn red. And what about that first date?'),
    gag: got => told(got.join(''), `${{ 爱情: 'Tình yêu', 工资: 'Tiền lương' }[got[1]]} của ${{ 他们的: 'họ', 包子的: 'cái bánh bao' }[got[0]]} vô cùng ${{ 非常美好: 'đẹp', 非常便宜: 'rẻ' }[got[2]]}.`, `${{ 他们的: 'Their', 包子的: 'The bun’s' }[got[0]]} ${{ 爱情: 'love', 工资: 'pay' }[got[1]]} is truly ${{ 非常美好: 'beautiful', 非常便宜: 'cheap' }[got[2]]}.`, [
      V('Bát Giới bỗng không nỡ ăn cái bánh nữa. Được ba giây. CỦA HỌ là 他们的.', 'Suddenly Pigsy can’t bring himself to eat it. For three seconds. THEIR is 他们的.'), V('Hai ông bà nhìn nhau: lương đưa thư mà đẹp á? TÌNH YÊU là 爱情.', 'The two look at each other: a postman’s pay? LOVE is 爱情.'), V('Bà đưa thư khoanh tay, chờ ai đó giải thích. ĐẸP là 美好.', 'The old postwoman folds her arms and waits for somebody to explain. BEAUTIFUL is 美好.')], got, ['他们的', '爱情', '非常美好']) },
  { slots: [['第一次约会', '第一次加班'], ['在这里', '在冰箱里'], ['非常浪漫', '非常干净']], want: ['第一次约会', '在这里', '非常浪漫'], about: ['约会', '这里', '浪漫'], line: lineOf('rv_s72_ask_first'), does: actC,
    say: V('Chỉ vào tấm ảnh thùng thư. Nói: LẦN HẸN HÒ ĐẦU TIÊN Ở ĐÂY, VÔ CÙNG LÃNG MẠN.', 'Point at the photo of the postbox. Say: THE FIRST DATE WAS HERE, AND VERY ROMANTIC.'),
    gag: got => told(got.join(''), `Lần ${{ 第一次约会: 'hẹn hò', 第一次加班: 'tăng ca' }[got[0]]} đầu tiên ở ${{ 在这里: 'đây', 在冰箱里: 'trong tủ lạnh' }[got[1]]}, vô cùng ${{ 非常浪漫: 'lãng mạn', 非常干净: 'sạch sẽ' }[got[2]]}.`, `The first ${{ 第一次约会: 'date', 第一次加班: 'overtime' }[got[0]]} was ${{ 在这里: 'here', 在冰箱里: 'in the fridge' }[got[1]]}, and very ${{ 非常浪漫: 'romantic', 非常干净: 'clean' }[got[2]]}.`, [
      V('Ông thở dài: hôm đó đúng là có tăng ca thật. HẸN HÒ là 约会.', 'He sighs: there was overtime that day as well. A DATE is 约会.'), V('Bà rùng mình: hèn gì hôm ấy lạnh thế! Ở ĐÂY là 在这里.', 'She shivers: so that is why it was so cold! HERE is 在这里.'), V('Bà nhớ ra: hôm ấy ông lau thùng thư tới ba lần. LÃNG MẠN là 浪漫.', 'She remembers: he polished that postbox three times. ROMANTIC is 浪漫.')], got, ['第一次约会', '在这里', '非常浪漫']) },
];
/** The cards on the present table: congratulations or thanks, and how it all began. */
const GIFTS: Scene[] = [
  { strip: 'gbseqe', start: '□你们结婚五十年！', want: '祝贺', signs: ['祝贺', '感谢', '约会'], line: 'rv_s72_seq_gold', words: ['祝贺'], about: V('Trái tim ghi số 50, giữa hai ông bà.', 'A heart with a 50 on it, between the two of them.'), said: V('Đúng: CHÚC MỪNG hai bác! Tấm tiếp theo.', 'Right: CONGRATULATIONS! Next card.'),
    oops: { 感谢: ['gbthanks', V('感谢 là cảm ơn. Cưới nhau là chuyện vui của họ, đâu phải giúp mình!', '感谢 is to thank. They didn’t get married to help you!')], 约会: ['gbdate', V('约会 là hẹn hò. Cưới năm mươi năm rồi, đây là lời mừng cơ!', '约会 is a date. After fifty years of marriage, this is about good wishes!')] } },
  { strip: 'gbseqf', start: '□你帮我拿东西。', want: '感谢', signs: ['浪漫', '祝贺', '感谢'], line: 'rv_s72_seq_help', words: ['感谢'], about: V('Tiểu Mãn xách hộ bà hai cái túi.', 'Xiaoman carries two bags for the old postwoman.'), said: V('Đúng: giúp mình thì mình CẢM ƠN! Còn hai tấm.', 'Right: for help you say THANK YOU! Two cards left.'),
    oops: { 浪漫: ['gbsea', V('浪漫 là lãng mạn. Hai cái túi rau thì lãng mạn chỗ nào!', '浪漫 is romantic. Two bags of vegetables are not!')], 祝贺: ['gbexam', V('祝贺 là chúc mừng ai làm được việc. Còn đây là người ta giúp mình!', '祝贺 is for somebody’s success. This one helped you!')] } },
  { strip: 'gbseqg', start: '他们第一次□，在这里见面。', want: '约会', signs: ['爱情', '约会', '祝贺'], line: 'rv_s72_seq_post', words: ['约会'], about: V('Hồi trẻ, hai người đứng bên thùng thư.', 'When they were young, the two stood beside a postbox.'), said: V('Đúng: lần HẸN HÒ đầu tiên! Tấm cuối.', 'Right: their first DATE! Last card.'),
    oops: { 爱情: ['gbstory', V('爱情 là tình yêu, một tình cảm. Chỗ trống là một buổi gặp nhau!', '爱情 is love, a feeling. The gap is for a time when they met!')], 祝贺: ['gbexam', V('祝贺 là chúc mừng. Hồi ấy đã có gì đâu mà mừng, mới gặp thôi!', '祝贺 is to congratulate. It was too early for that: they had only just met!')] } },
  { strip: 'gbseqh', start: '有花，有月亮，真□！', want: '浪漫', signs: ['礼貌', '聚餐', '浪漫'], line: 'rv_s72_seq_moon', words: ['浪漫'], about: V('Trăng sáng, hoa nở, chỉ có hai người.', 'A bright moon, flowers, and just the two of them.'), said: V('', ''),
    oops: { 礼貌: ['gbpolite', V('礼貌 là lễ phép. Trăng với hoa thì chào hỏi ai bao giờ!', '礼貌 is politeness. The moon and the flowers greet nobody!')], 聚餐: ['gboffice', V('聚餐 là liên hoan đông người. Đây chỉ có hai người, không có món nào!', '聚餐 is a big meal together. Here are two people, and no food at all!')] } },
];

type Day = 'd7' | 'd8' | 'p7' | 'p8';
const WHERE = [-4.2, -1.4, 1.4, 4.2] as const;
const IS_DAY: Record<Day, Both> = { d7: V('Trái tim, ngày 7: buổi hẹn, mùng bảy.', 'A heart and a 7: the date, on the seventh.'), d8: V('Trái tim, ngày 8: buổi hẹn, mùng tám.', 'A heart and an 8: the date, on the eighth.'), p7: V('Đèn lồng, ngày 7: bữa tiệc, mùng bảy.', 'A lantern and a 7: the party, on the seventh.'), p8: V('Đèn lồng, ngày 8: bữa tiệc, mùng tám.', 'A lantern and an 8: the party, on the eighth.') };
const MET = V('我们约会那天是七月七号: HẸN HÒ, ngày 7.', '我们约会那天是七月七号: the DATE, on the 7th.');
/** Between two rounds the calendars change places and somebody else speaks. He and she say the very same thing: the date stays. */
const DAYS: { row: readonly Day[]; need: Day; who: Both; key: string; words: string[]; meant: Both; next: Both }[] = [
  { row: ['p7', 'd8', 'd7', 'p8'], need: 'd7', who: HE, key: 'rv_s72_to_d7', words: ['约会'], meant: MET, next: V('Ông nói hôm hẹn hò là mùng 7. Giờ bà của Tiểu Mãn nói về tối nay.', 'He says the date was on the 7th. Now Xiaoman’s grandmother speaks of tonight.') },
  { row: ['d7', 'p8', 'p7', 'd8'], need: 'p8', who: NANA, key: 'rv_s72_to_p8', words: ['聚会'], meant: V('今天的聚会是七月八号: BUỔI HỌP MẶT, ngày 8.', '今天的聚会是七月八号: the PARTY, on the 8th.'), next: V('Tiệc là mùng 8! Giờ tới lượt bà đưa thư: bà có nhớ khác ông không?', 'The party is on the 8th! Now the old postwoman: does she remember it another way?') },
  { row: ['d8', 'p7', 'p8', 'd7'], need: 'd7', who: SHE, key: 'rv_s72_to_d7', words: ['约会'], meant: MET, next: V('Người khác nói, mà vẫn là mùng 7! Hai người nhớ y hệt nhau. Thế còn trong thư?', 'Another speaker, and still the 7th! They remember the very same day. But what does the letter say?') },
  { row: ['p8', 'd7', 'd8', 'p7'], need: 'd8', who: HE, key: 'rv_s72_to_d8', words: ['约会'], meant: V('信上写的约会是七月八号: thư ghi HẸN HÒ ngày 8.', '信上写的约会是七月八号: the letter says the DATE is on the 8th.'), next: V('', '') },
];
let turn = 0;
const lineDays = (): void => { clearCloth(); DAYS[turn].row.forEach((d, i) => show(`gbday${d}`, WHERE[i], -.7, .92)); };
const dates = (): Step => {
  const s = byEar(craft, {
    who: 'villager', kind: 'T10', words: ['约会', '聚会'], from: [2.8, 4.8], folk: [], next: 'rv_s72c_cards', watch: FOUR, enter: () => { turn = 0; lineDays(); }, calm: lineDays,
    spots: Object.fromEntries(WHERE.map((x, i) => [String(i), { x, z: 1.1, y: 3.4, button: V('Ngày này', 'This day') }])),
    say: V('Trái tim là buổi hẹn đầu tiên, đèn lồng là bữa tiệc tối nay. Nghe: chuyện gì, và ngày mấy?', 'The heart is their first date, and the lantern is tonight’s party. Listen: which one is it, and on what day?'), after: () => V('Gặp nhau mùng 7, mà thư hẹn mùng 8! Thế thì ai cũng tới sớm một ngày. Sao lại thế?', 'They met on the 7th, but the letter says the 8th! So both of them came a day early. How come?'),
    rounds: () => DAYS.map((d, i): Heard => ({
      line: hears(d.key, d.key + '_not'), need: String(d.row.indexOf(d.need)), words: d.words, next: d.next, win: () => { burst(WHERE[d.row.indexOf(d.need)], 1.6, -.4, 30, [0xffc23a, 0xfff1cf, 0xff8a2a]); sfx.good(); turn = Math.min(i + 1, DAYS.length - 1); },
      wrong: id => { const m = both(IS_DAY[d.row[Number(id)]], d.meant); return V(`${m.vi} Nghe lại nhé.`, `${m.en} Listen again.`); },
    })),
  });
  return readable(Object.assign(slip(s, t => { const i = Number(t.id); spread.delete(`gbday${DAYS[turn].row[i]}`); show('gbbow', WHERE[i], -.7, .92); burst(WHERE[i], 1.6, -.4, 26, [0x8f8aa8, 0xffffff]); }, lineDays, () => turn), { label: V('Nghe rồi tìm đúng ngày', 'Listen and find the day'), name: () => DAYS[turn].who }));
};

/** The letter over the printed card, line by line: one line is not the same. It asks for no word, so it counts for none. */
const PARTS_OF = [['a', -4.2], ['b', -1.4], ['c', 1.4], ['d', 4.2]] as const;
const compare: Step = {
  who: 'villager', name: () => V('Lá thư và tấm thiệp in', 'The letter and the printed card'), label: V('Tìm dòng in sai', 'Find the misprinted line'), next: 'rv_s72c_pig', apart: true, max: 4, watch: () => FOUR,
  say: V('Chữ xanh ở trên là lá thư viết tay. Chữ đỏ ở dưới là tấm thiệp bưu điện in lại. Dòng nào không giống nhau?', 'The blue writing on top is the letter. The red print below is the post office’s copy on a card. Which line is not the same?'),
  after: V('Thư hẹn mùng 8, thiệp in nhầm thành mùng 7! Cả hai cùng tin tấm thiệp, nên mới gặp được nhau.', 'The letter said the 8th, and the card was misprinted as the 7th! Both of them trusted the card, and that is how they met.'),
  enter: () => { clearCloth(); clearProps(); for (const [k, x] of PARTS_OF) show(`gbrow${k}`, x, -.7, .92); place(2.8, 4.8); },
  go: (): Target[] => PARTS_OF.map(([k, x]): Target => ({ x, z: 1.1, reach: 1.3, y: 3.4, id: k, button: V('Dòng này', 'This line'), ...k === 'c'
    ? { act: () => { clearCloth(); show('gbtwo', 0, -1.9, 1.1); he(-3.4, -1.3, { r: .4, mood: 'cheer' }); she(3.4, -1.3, { r: -.4, mood: 'cheer' }); burst(0, 2, -1.2, 34, [0xe0523a, 0xffffff, 0xf2c14e]); solved(lineOf('rv_s72_wrong')); } }
    : { no: V('Hai dòng này giống hệt nhau, thư sao thì thiệp vậy. Tìm chỗ xanh một đằng, đỏ một nẻo!', 'These two are just the same: the card says what the letter says. Look for a line where blue and red don’t agree!') } })),
};

const THREE: Record<string, Step> = {
  rv_s72c_intro: yard(halves(tell({
    who: 'villager', name: () => HE, line: () => 'rv_s72_early', next: 'rv_s72c_teach1', watch: ROOM,
    enter: () => { fresh(); show('gbbox', -2.6, -3.8, .95); he(-.1, -2.6, { r: .5, mood: 'angry' }); she(1.8, -2.6, { r: -.5, mood: 'angry' }); place(4.9, .7); },
    text: () => V('Năm mươi năm trước, hai người hẹn nhau bên thùng thư này. Ông chỉ vào bà: “你早来了一天！” Bà chỉ lại ông, nói y như thế. Ai mới là người tới sớm?', 'Fifty years ago, they agreed to meet beside this postbox. He points at her: “你早来了一天！” She points right back, and says the same. So who came early?'),
  }))),
  rv_s72c_teach1: yard(teach({
    who: 'sandy', next: 'rv_s72c_signs',
    list: [
      { ch: '贺', word: '祝贺', only: PARTS.贺, say: V('加 thêm ở trên. Viết 贝 tiền quý ở dưới: 贺, mang quà tới mừng. 祝 + 贺: CHÚC MỪNG!', '加, to add, is on top. Write 贝, something precious: 贺, to come with a gift. 祝 + 贺: to CONGRATULATE!'), does: alone('gbexam') },
      { ch: '感', word: '感谢', only: PARTS.感, say: V('Phần trên có sẵn. Viết 心 trái tim ở dưới: 感, cảm động. 感 + 谢: BIẾT ƠN!', 'The top is there. Write 心, a heart, below: 感, to feel. 感 + 谢: to THANK from the heart!'), does: alone('gbthanks') },
      { ch: '美', word: '美好', only: PARTS.美, say: V('Phần trên có sẵn. Viết 大 ở dưới: 美, đẹp. 美 + 好: TỐT ĐẸP!', 'The top is there. Write 大 below: 美, beautiful. 美 + 好: WONDERFUL!'), does: alone('gblife') },
    ],
    after: V('Người ta làm được việc thì 祝贺, người ta giúp mình thì 感谢!', '祝贺 is for what they did well, and 感谢 is for what they did for you!'),
  })),
  rv_s72c_signs: yard(impostor({
    who: 'sandy', words: ['祝贺', '感谢', '美好', '工资', '加班', '粗心'], next: 'rv_s72c_hear1',
    say: V('Thiệp mừng chất đầy bàn quà, có một tấm dán nhầm nhãn. Tấm nào?', 'The present table is full of cards, and one has the wrong label. Which one?'),
    after: V('Mừng ra mừng, cảm ơn ra cảm ơn. Giờ nghe nhé!', 'Congratulations here, and thanks there. Now listen!'),
    rounds: [
      { said: V('Đúng! Được giúp thì nói 感谢. Thêm lượt nữa.', 'Right! For help you say 感谢. Once more.'), stands: [
        { hz: '祝贺你', under: thing('gbexam', .9), no: V('Bài thi 100 điểm: 祝贺你 đúng rồi.', '100 points: 祝贺你 is right.'), words: ['祝贺'] },
        { hz: '生活美好', under: thing('gblife', .9), no: V('Mặt trời năm mới: 生活美好 đúng rồi.', 'A New Year’s sunrise: 生活美好 is right.'), words: ['美好'] },
        { hz: '加班', under: thing('gbthanks', .9), lies: true, truth: '感谢你', words: ['加班', '感谢'] },
      ] },
      { said: V('Đúng! Thi được 100 điểm thì nói 祝贺. Lượt cuối.', 'Right! For 100 points you say 祝贺. Last one.'), stands: [
        { hz: '粗心', under: thing('gbexam', .9), lies: true, truth: '祝贺你', words: ['粗心', '祝贺'] },
        { hz: '感谢你', under: thing('gbthanks', .9), no: V('Có người bê hộ hai cái thùng: 感谢你 đúng rồi.', 'Somebody carries the boxes: 感谢你 is right.'), words: ['感谢'] },
        { hz: '生活美好', under: thing('gblife', .9), no: V('Cả nhà đón nắng sớm: 生活美好 đúng rồi.', 'A family in the morning sun: 生活美好 is right.'), words: ['美好'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '感谢你', under: thing('gbthanks', .9), no: V('Trái tim gửi người giúp mình: 感谢你 đúng rồi.', 'A heart for the one who helps: 感谢你 is right.'), words: ['感谢'] },
        { hz: '工资', under: thing('gblife', .9), lies: true, truth: '生活美好', words: ['工资', '美好'] },
        { hz: '祝贺你', under: thing('gbexam', .9), no: V('Thi đỗ rồi: 祝贺你 đúng rồi.', 'The exam is passed: 祝贺你 is right.'), words: ['祝贺'] },
      ] },
    ],
  })),
  rv_s72c_hear1: yard(heard(NANA, hearFour({
    row: FOUR_C, calls: CALLS_C, next: 'rv_s72c_ink1', name: () => NANA, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Bà đọc thiệp cho hai người đang giận nhau nghe. Nghe rồi tới đúng hình!', 'Grandmother reads the cards to the two who won’t look at each other. Listen, and go to the right picture!'),
    after: V('Nghe thiệp xong, ông bà bớt cau mày rồi!', 'After the cards, they frown a little less!'),
  }))),
  rv_s72c_ink1: yard(mend({
    who: 'tripitaka', words: ['祝贺', '感谢', '美好'], trace: true, hide: true, next: 'rv_s72c_teach2',
    get only() { return { 贺: PARTS.贺, 感: PARTS.感, 美: PARTS.美 }; },
    holes: [
      { hz: '祝贺', at: 1, caption: V('chúc mừng', 'to congratulate'), line: '祝贺' },
      { hz: '感谢', at: 0, caption: V('biết ơn', 'to thank'), line: '感谢' },
      { hz: '美好', at: 0, caption: V('tốt đẹp', 'wonderful'), line: '美好' },
    ],
    say: i => [V('Nước cam đổ lên thiệp mừng! “CHÚC MỪNG”: chữ cuối, 贺.', 'Orange juice on the cards! “To CONGRATULATE”: the last character, 贺.'), V('“BIẾT ƠN”: chữ đầu, 感.', '“To THANK”: the first character, 感.'), V('“TỐT ĐẸP”: chữ đầu, 美.', '“WONDERFUL”: the first character, 美.')][i],
    after: V('Thiệp lại đẹp như mới. Giờ nghe chuyện ngày xưa của ông bà!', 'The cards look like new. Now for the story of the two of them!'),
  })),
  rv_s72c_teach2: yard(teach({
    who: 'tripitaka', next: 'rv_s72c_read',
    list: [
      { ch: '情', word: '爱情', only: PARTS.情, say: V('忄 trái tim ở bên trái. Viết 青 xanh trong: 情, tình cảm. 爱 + 情: TÌNH YÊU!', '忄, a heart, is on the left. Write 青, clear blue: 情, feelings. 爱 + 情: LOVE!'), does: alone('gbstory') },
      { ch: '浪', word: '浪漫', only: PARTS.浪, say: V('氵 nước ở bên trái. Viết 良: 浪, con sóng. 浪 + 漫: LÃNG MẠN!', '氵, water, is on the left. Write 良: 浪, a wave. 浪 + 漫: ROMANTIC!'), does: alone('gbsea') },
      { ch: '约', word: '约会', only: PARTS.约, say: V('纟 sợi tơ ở bên trái. Viết 勺: 约, buộc lời hẹn. 约 + 会: HẸN HÒ!', '纟, a silk thread, is on the left. Write 勺: 约, to tie a promise. 约 + 会: a DATE!'), does: alone('gbdate') },
    ],
    after: V('Có 约会 thì mới có 爱情, có trăng thì mới 浪漫!', 'A 约会 can lead to 爱情, and a moon makes it 浪漫!'),
  })),
  rv_s72c_read: yard(readTo({
    who: 'sandy', name: V('Sổ kỷ niệm của ông bà', 'The couple’s scrapbook'), label: GO, button: HERE, words: ['爱情', '浪漫', '约会'], row: LOVE, next: 'rv_s72c_hear2',
    say: V('Trong sổ kỷ niệm có ba dòng ghi. Đọc từng dòng: nó nói về hình nào?', 'There are three notes in the scrapbook. Read each one: which picture is it about?'),
    after: V('Ông bà liếc trộm quyển sổ, rồi liếc trộm nhau!', 'They steal a look at the scrapbook, and then at each other!'),
    notices: [
      { line: 'rv_s72_sea', words: ['浪漫'], need: 'sea', meant: LINE_C.sea, said: V('Đúng: bữa tối bên biển, có nến! Dòng tiếp theo.', 'Right: dinner by the sea, with a candle! Next note.') },
      { line: 'rv_s72_date', words: ['约会'], need: 'date', meant: LINE_C.date, said: V('Đúng: tối nay, bó hoa trên tay! Còn một dòng.', 'Right: tonight, with flowers! One left.') },
      { line: 'rv_s72_story', words: ['爱情'], need: 'story', meant: LINE_C.story, said: V('', '') },
    ],
  })),
  rv_s72c_hear2: yard(heard(SHE, hearFour({
    row: LOVE, calls: LOVE_CALLS, next: 'rv_s72c_say', name: () => SHE, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Bà đưa thư đọc sổ kỷ niệm, giọng nhỏ dần. Nghe rồi tới đúng hình!', 'The old postwoman reads from the scrapbook, more and more softly. Listen, and go to the right picture!'),
    after: V('Ông cũng nghe thấy hết. Tai lại đỏ rồi!', 'He heard it all too. His ears are red again!'),
  }))),
  rv_s72c_say: yard(counted(() => { turnC = 0; }, errands(beside(askC), {
    who: 'wukong', words: ['感谢', '大家', '来', '参加', '聚会', '他们', '的', '爱情', '非常', '美好', '第', '一', '次', '约会', '在', '这里', '浪漫'], whole: true, next: 'rv_s72c_ink2',
    after: V('Cả sân “ồ” lên một tiếng! Ghi vào sổ kỷ niệm nào.', 'The whole yard goes “Aah!” Write it in the scrapbook.'), rounds: ASKS_C,
  }))),
  rv_s72c_ink2: yard(mend({
    who: 'tripitaka', words: ['爱情', '浪漫', '约会', '感谢'], hide: true, next: 'rv_s72c_gifts',
    get only() { return { 情: PARTS.情, 浪: PARTS.浪, 约: PARTS.约, 感: PARTS.感 }; },
    holes: [
      { hz: '爱情', at: 1, caption: V('tình yêu', 'love'), line: '爱情' },
      { hz: '浪漫', at: 0, caption: V('lãng mạn', 'romantic'), line: '浪漫' },
      { hz: '约会', at: 0, caption: V('hẹn hò', 'a date'), line: '约会' },
      { hz: '感谢', at: 0, caption: V('biết ơn', 'to thank'), line: '感谢' },
    ],
    say: i => [V('Viết vào sổ kỷ niệm, từ trí nhớ! “TÌNH YÊU”: chữ cuối, 情.', 'Write in the scrapbook, from memory! “LOVE”: the last character, 情.'), V('“LÃNG MẠN”: chữ đầu, 浪.', '“ROMANTIC”: the first character, 浪.'), V('“HẸN HÒ”: chữ đầu, 约.', '“A DATE”: the first character, 约.'), V('“BIẾT ƠN”: chữ đầu, 感.', '“To THANK”: the first character, 感.')][i],
    after: V('Trong sổ rơi ra mấy tấm ảnh cũ. Ghi lời cho từng tấm nhé!', 'Some old photos fall out of the scrapbook. Find the words for each one!'),
  })),
  rv_s72c_gifts: yard(finishing(GIFTS, {
    who: 'sandy', name: () => V('Ảnh trong sổ kỷ niệm', 'Photos in the scrapbook'), label: V('Chữ nào còn thiếu?', 'Which word is missing?'), words: ['祝贺', '感谢', '约会', '浪漫'], next: 'rv_s72c_dates', ask: V('Chọn chữ còn thiếu!', 'Choose the missing word!'), size: .95, from: .45,
    after: V('祝贺 là mừng, 感谢 là cảm ơn, không lẫn nữa! Giờ hỏi cho ra: hẹn ngày nào?', '祝贺 is for joy and 感谢 is for thanks, and that is settled! Now, about that date: which day was it?'),
  })),
  rv_s72c_dates: yard(dates()),
  rv_s72c_cards: yard(compare),
  rv_s72c_pig: yard(readable(lies({
    words: ['祝贺', '感谢', '爱情', '约会'], next: 'rv_s72c_film',
    say: V('Bát Giới đọc sổ kỷ niệm cho cả bàn nghe. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy reads the scrapbook to the whole table. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới bảo hắn cũng có 约会: với cái bánh, lúc chín giờ.', 'Pigsy says that he has a 约会 as well: with a cake, at nine.'),
    rounds: [
      { line: lineOf('rv_s72_exam'), honest: false, words: ['祝贺'], no: V('Người ta đang bê thùng giúp, đâu có bài thi nào để 祝贺!', 'Somebody carries boxes here. There is no exam to 祝贺!'), scene: () => show('gbthanks', 1.4, .1, .95) },
      { line: lineOf('rv_s72_story'), honest: true, words: ['爱情'], no: V('Quyển sách có trái tim: 爱情故事 nói đúng!', 'A book with a heart: 爱情故事 is true!'), scene: () => show('gbstory', 1.4, .1, .95) },
      { line: lineOf('rv_s72_date'), honest: true, words: ['约会'], no: V('Trăng, hoa, hai người trẻ: 今晚去约会 nói đúng!', 'A moon, flowers and a young couple: 今晚去约会 is true!'), scene: () => show('gbdate', 1.4, .1, .95) },
      { line: lineOf('rv_s72_thanks'), honest: false, words: ['感谢'], no: V('Đây là mặt trời năm mới, đâu có ai giúp ai để 感谢!', 'That is a New Year’s sunrise. Nobody helps anybody, so there is nothing to 感谢!'), scene: () => show('gblife', 1.4, .1, .95) },
    ],
  }))),
  rv_s72c_film: yard(halves(tell({
    who: 'villager', name: () => SHE, line: () => 'rv_s72_always', next: 'rv_s72c_end', watch: ROOM,
    enter: () => { show('gbtwo', -2.6, -3.8, .95); he(-.1, -2.6, { r: .4, mood: 'cheer' }); she(1.5, -2.6, { r: -.4, mood: 'cheer' }); place(4.9, .7); sfx.good(); burst(.8, 2, -2.4, 34, [0xe0523a, 0xffb0c0, 0xffffff]); },
    text: () => V('Cả hai đều tới sớm một ngày, nhờ một chữ in sai! Bà nâng cái ly không, chạm nhẹ vào ly của ông: “谢谢你一直陪着我。”', 'Both of them came a day early, thanks to one misprint! She raises her empty glass and touches his: “谢谢你一直陪着我。”'),
  }))),
  rv_s72c_end: yard({
    who: 'wukong', read: true, apart: true, watch: () => ROOM, card: () => wonCard(TOAST_C, g),
    buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('rv_s72a_intro') }],
    enter: () => { show('gbbox', -2.6, -3.8, .95); he(-.1, -2.7, { r: .2, mood: 'cheer' }); she(1.8, -2.6, { r: -.2, mood: 'cheer' }); place(4.9, .6); tomorrow(...TOAST_C); sfx.win(); later(.6, () => say(lineOf('rv_s72_quiet'))); },
    say: V('Từ nay lễ kỷ niệm là mùng 7! Ông bà chỉ về khoảng sân cuối làng: thùng thư ở đó từng ngân vang mỗi tối, giờ thì im lặng. Hôm khác mình tới nghe thử nhé!', 'From now on, the anniversary is on the 7th! The couple point to a courtyard at the end of the village. The postbox there used to ring every evening, and now it is silent. Another day we’ll go and listen!'),
  }),
};

for (const [steps, from] of [[ONE, 'rv_s72a_intro'], [TWO, 'rv_s72b_intro'], [THREE, 'rv_s72c_intro']] as const) onMeadow(steps, from, V('Cạn chiếc ly không', 'A toast with an empty glass'));
