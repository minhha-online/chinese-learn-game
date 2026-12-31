// The Suitcase in the Sky (design/stage-59-plan.md): Stage 59, the sixth of Land 4 (HSK 4).
// Chapter 59A finds the flight an old case belongs to, and the four places of an airport. Chapter 59B sorts the papers of paper passengers, by what is printed on them and nothing else.
// Chapter 59C lightens a backpack: what to carry on the back, and what may stay. A wrong gate only brings the bag back with one more sticker. 重 is zhòng here (hsk4_0955), and not chóng (hsk4_0086).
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

/** 重 said zhòng, heavy: the second entry of its character (Book.key). The first one is chóng, again. */
export const HEAVY = '重:hsk4_0955';
/** The new words of the three chapters (20 HSK 4 entries). */
export const SKY_A = ['航班', '转机', '降落', '登机', '安检', '证件', '证'];
export const SKY_B = ['身份证', '签证', '使馆', '国籍', '国际', '首都', '亚洲'];
export const SKY_C = ['过程', '背', '背包', HEAVY, '减轻', '待'];

const CLERK = V('Nhân viên sân bay', 'The airport clerk'), XIAO = V('Tiểu Mãn', 'Xiaoman'), SPEAKER = V('Loa sân bay', 'The airport speaker');

/** On the square by the well, in the morning light or at another hour. */
const yard = (s: Step, when = .34): Step => { const { enter } = s; return at('portrait')(Object.assign(s, { enter: () => { hour(when); enter?.(); } })); };
/** Somebody else than the one who stands there is heard. */
const heard = (who: typeof CLERK, s: Step): Step => Object.assign(s, { name: () => who });
/** The airport clerk. */
const clerk = (x: number, z: number, more: Partial<Guest> = {}): void => put('groundcrew', x, z, more);
/** Xiaoman's paper likeness: she speaks through it, as in Stage 55. */
const xiao = (x: number, z: number, more: Partial<Guest> = {}): void => put('likeness', x, z, more);
/** Shows one thing alone while a character is taught. */
const alone = (what: Thing, size = 1.05) => (): void => { clearCloth(); show(what, 0, -2, size); shine(); };
/** What a chapter's orders do: the clerk is glad when it is right, and Pigsy gets it wrong. */
const acts = (turn: () => number, good: readonly Thing[], bad: Thing) => (right: boolean): void => {
  clearCloth(); if (right) clerk(-1.6, .3, { r: .4, mood: 'cheer' }); else put('pigsy', -1.5, .3, { r: .3, mood: 'angry' });
  show(right ? good[turn()] : bad, 1.2, 0, .9); poof(right);
};
/** The lost umbrella goes round among the things to listen for: nobody speaks of it. */
const spare = (i: number): Row[string] => one(i, 'vsbrolly', 'Cái ô bị bỏ quên, cứ quay vòng trên băng chuyền. Không ai nhắc tới nó.', 'A lost umbrella that rides round and round on the belt. Nobody spoke of it.', .9);

// ---- Chapter 59A: Flight connections -----------------------------------------------------------------------------------------------------
const FOUR_A: Row = {
  landed: one(0, 'vslanded', 'Máy bay nằm yên trên đường băng, có dấu xanh: 飞机安全降落了.', 'A plane stands still on the runway, with a green tick: 飞机安全降落了.', .9),
  board: one(1, 'vsboard', 'Hành khách leo thang, đồng hồ sắp điểm: 马上开始登机.', 'Passengers climb the steps, and it is almost time: 马上开始登机.', .9),
  rain: one(2, 'vsrain', 'Mây đen trút mưa, bảng giờ đổi từ 9:00 sang 11:00: 航班晚点了.', 'Dark clouds and rain, and the board changes from 9:00 to 11:00: 航班晚点了.', .9),
  link: one(3, 'vslink', 'Ba chấm, hai chặng bay, đáp xuống giữa đường rồi bay tiếp: 在北京转机.', 'Three dots and two hops, with a stop on the way: 在北京转机.', .9),
};
const LINE_A = {
  rain: V('因为下大雨，我们的航班晚点了: mưa to, CHUYẾN BAY bị trễ.', '因为下大雨，我们的航班晚点了: the FLIGHT is late because of the rain.'),
  link: V('去上海的航班需要在北京转机: phải CHUYỂN MÁY BAY ở Bắc Kinh.', '去上海的航班需要在北京转机: you CHANGE PLANES in Beijing.'),
  landed: V('飞机已经安全降落了: máy bay đã HẠ CÁNH an toàn.', '飞机已经安全降落了: the plane has LANDED safely.'),
  board: V('航班马上就要开始登机了: sắp tới giờ LÊN MÁY BAY.', '航班马上就要开始登机了: BOARDING is about to start.'),
  check: V('上飞机前要先过安检: trước khi bay phải qua KIỂM TRA AN NINH.', '上飞机前要先过安检: first you go through SECURITY.'),
  papers: V('去机场别忘了带证件: ra sân bay nhớ mang GIẤY TỜ.', '去机场别忘了带证件: take your PAPERS to the airport.'),
  student: V('进图书馆要带学生证: vào thư viện phải có THẺ học sinh.', '进图书馆要带学生证: you need your student CARD for the library.'),
};
const CALLS_A: Call[] = [
  { need: 'link', words: ['转机'], short: 'rv_s59_link', full: 'rv_s59_link_not', meant: LINE_A.link },
  { need: 'rain', words: ['航班'], short: 'rv_s59_rain', full: 'rv_s59_rain_not', meant: LINE_A.rain },
  { need: 'board', words: ['登机'], short: 'rv_s59_board', full: 'rv_s59_board_not', meant: LINE_A.board },
  { need: 'landed', words: ['降落'], short: 'rv_s59_landed', full: 'rv_s59_landed_not', meant: LINE_A.landed },
];
const COUNTER: Row = {
  student: one(0, 'vsstudent', 'Kệ sách đầy ắp, tấm thẻ có hình mũ tốt nghiệp: 学生证.', 'Shelves full of books, and a card with a graduate’s cap: 学生证.', .9),
  papers: one(1, 'vspapers', 'Hộ chiếu, thẻ căn cước, ai đó giơ tay nhắc: 别忘了带证件.', 'A passport, an ID card, and somebody who waves: 别忘了带证件.', .9),
  spare: spare(2),
  check: one(3, 'vscheck', 'Bước qua cái khung, hành lý chui vào máy soi: 过安检.', 'Through the frame, while the case goes into the scanner: 过安检.', .9),
};
const COUNTER_CALLS: Call[] = [
  { need: 'papers', words: ['证件'], short: 'rv_s59_papers', full: 'rv_s59_papers_not', meant: LINE_A.papers },
  { need: 'check', words: ['安检'], short: 'rv_s59_check', full: 'rv_s59_check_not', meant: LINE_A.check },
  { need: 'student', words: ['证'], short: 'rv_s59_student', full: 'rv_s59_student_not', meant: LINE_A.student },
];

let turnA = 0;
const askA = (): void => { (turnA === 1 ? xiao : clerk)(-3.6, .2, { r: .4, mood: turnA === 0 ? 'wave' : '' }); show((['vsrain', 'vslink', 'vscheck'] as const)[turnA] ?? 'vscheck', 3.6, -.3, .7); };
const doA = acts(() => turnA, ['vsrain', 'vslink', 'vspapers'], 'vssticker');
const actA = (_: string[], right: boolean): void => { doA(right); if (right) turnA++; };
const ASKS_A: Errand[] = [
  { slots: [['我们的', '他们的'], ['航班', '电影'], ['晚点了', '下课了']], want: ['我们的', '航班', '晚点了'], about: ['我们', '航班', '晚点'], line: lineOf('rv_s59_ask_late'), does: actA,
    say: V('Mưa to quá! Báo cho quầy biết: CHUYẾN BAY CỦA CHÚNG TA BỊ TRỄ RỒI!', 'What a downpour! Tell the counter: OUR FLIGHT IS DELAYED!'), said: V('Nhân viên đổi giờ trên bảng. Nhưng bay thẳng thì không có!', 'The clerk changes the time on the board. But there is no direct flight!'),
    gag: got => told(got.join(''), `${{ 航班: 'Chuyến bay', 电影: 'Bộ phim' }[got[1]]} của ${{ 我们的: 'chúng ta', 他们的: 'họ' }[got[0]]} ${{ 晚点了: 'bị trễ rồi', 下课了: 'tan học rồi' }[got[2]]}.`, `${{ 我们的: 'Our', 他们的: 'Their' }[got[0]]} ${{ 航班: 'flight', 电影: 'film' }[got[1]]} ${{ 晚点了: 'is delayed', 下课了: 'is out of school' }[got[2]]}.`, [
      V('Quầy bên cạnh cuống lên thay cho “họ”. CỦA CHÚNG TA là 我们的.', 'The next counter panics on behalf of “them”. OUR is 我们的.'), V('Nhân viên bày ghế, rang bỏng ngô, đợi chiếu phim. CHUYẾN BAY là 航班.', 'The clerk puts out chairs, makes popcorn, and waits for the film. A FLIGHT is 航班.'), V('Chuông reo, máy bay giấy đeo cặp chạy về nhà. BỊ TRỄ là 晚点.', 'A bell rings, and the paper plane runs home with its school bag. To be DELAYED is 晚点.')], got, ['我们的', '航班', '晚点了']) },
  { slots: [['请在', '别在'], ['北京', '床上'], ['转机', '游泳']], want: ['请在', '北京', '转机'], about: ['请', '在', '转机'], line: lineOf('rv_s59_ask_link'), does: actA,
    say: V('Tiểu Mãn không biết bay thế nào. Chỉ cho bạn ấy: XIN CHUYỂN MÁY BAY Ở BẮC KINH!', 'Xiaoman doesn’t know which way to fly. Tell her: PLEASE CHANGE PLANES IN BEIJING!'), said: V('Hiểu rồi: hai chặng bay! Giờ thì còn cửa an ninh.', 'I see: two hops! That leaves security.'),
    gag: got => told(got.join(''), `${{ 请在: 'Xin hãy', 别在: 'Đừng' }[got[0]]} ${{ 转机: 'chuyển máy bay', 游泳: 'bơi' }[got[2]]} ${{ 北京: 'ở Bắc Kinh', 床上: 'trên giường' }[got[1]]}.`, `${{ 请在: 'Please', 别在: 'Don’t' }[got[0]]} ${{ 转机: 'change planes', 游泳: 'swim' }[got[2]]} ${{ 北京: 'in Beijing', 床上: 'in bed' }[got[1]]}.`, [
      V('Máy bay giấy ngại ngùng bay thẳng qua luôn. XIN HÃY là 请.', 'The paper plane is shy now, and flies straight past. PLEASE is 请.'), V('Hai chiếc máy bay cố đậu lên một cái gối. Ở BẮC KINH là 在北京.', 'Two planes try to park on one pillow. IN BEIJING is 在北京.'), V('Hành khách mặc đồ bơi, xếp hàng ở cửa số 7. CHUYỂN MÁY BAY là 转机.', 'Passengers in swimsuits queue at gate 7. To CHANGE PLANES is 转机.')], got, ['请在', '北京', '转机']) },
  { slots: [['过安检', '去公园'], ['要带', '别带'], ['证件', '鸡蛋']], want: ['过安检', '要带', '证件'], about: ['安检', '要', '带', '证件'], line: lineOf('rv_s59_ask_papers'), does: actA,
    say: V('Hành khách giấy đứng ngơ ngác trước cái khung. Nhắc họ: QUA CỬA AN NINH PHẢI MANG GIẤY TỜ!', 'The paper passengers stare at the frame. Tell them: YOU NEED YOUR PAPERS TO GO THROUGH SECURITY!'),
    gag: got => told(got.join(''), `${{ 过安检: 'Qua cửa an ninh', 去公园: 'Đi công viên' }[got[0]]} ${{ 要带: 'phải mang', 别带: 'đừng mang' }[got[1]]} ${{ 证件: 'giấy tờ', 鸡蛋: 'trứng gà' }[got[2]]}.`, `${{ 要带: 'Take', 别带: 'Don’t take' }[got[1]]} ${{ 证件: 'your papers', 鸡蛋: 'eggs' }[got[2]]} ${{ 过安检: 'through security', 去公园: 'to the park' }[got[0]]}.`, [
      V('Đàn vịt ở công viên đòi xem hộ chiếu. CỬA AN NINH là 安检.', 'The ducks in the park ask for a passport. SECURITY is 安检.'), V('Hành khách ngoan ngoãn bỏ hết vào thùng rác. PHẢI MANG là 要带.', 'The passengers are good, and drop it all into the bin. You must TAKE it: 要带.'), V('Máy soi kêu cạch cạch, rồi nhả ra món trứng ốp la. GIẤY TỜ là 证件.', 'The scanner clacks, and out comes a fried egg. PAPERS are 证件.')], got, ['过安检', '要带', '证件']) },
];

type Where = 'scan' | 'door' | 'swap' | 'land';
const GATES: Spot<Where>[] = [
  { k: 'door', x: -4.2, open: 'vsqdoor', full: 'vsldoor', is: V('Biển này vẽ bậc thang đi lên một chiếc máy bay.', 'This sign shows steps that go up to a plane.') },
  { k: 'land', x: -1.4, open: 'vsqland', full: 'vslland', is: V('Biển này vẽ máy bay chúi mũi xuống đường băng.', 'This sign shows a plane with its nose down, over a runway.') },
  { k: 'scan', x: 1.4, open: 'vsqscan', full: 'vslscan', is: V('Biển này vẽ một người đứng trong cái khung.', 'This sign shows somebody in a frame.') },
  { k: 'swap', x: 4.2, open: 'vsqswap', full: 'vslswap', is: V('Biển này vẽ hai chiếc máy bay và mũi tên ở giữa.', 'This sign shows two planes, and an arrow from one to the other.') },
];
const CALLED: Told<Where>[] = [
  { need: 'scan', key: 'rv_s59_gate_scan', words: ['安检', '证件'], meant: V('这里是安检，请拿出证件: đây là CỬA AN NINH, lấy GIẤY TỜ ra.', '这里是安检，请拿出证件: this is SECURITY, take out your PAPERS.'), said: V('Đèn xanh, qua cửa an ninh! Nghe loa tiếp.', 'A green light, and through security! Listen on.') },
  { need: 'swap', key: 'rv_s59_gate_swap', words: ['转机'], meant: V('要转机的人，请走这边: ai CHUYỂN MÁY BAY thì đi lối này.', '要转机的人，请走这边: this way to CHANGE PLANES.'), said: V('Hai chiếc máy bay chào nhau! Nghe loa tiếp.', 'Two planes say hello to each other! Listen on.') },
  { need: 'door', key: 'rv_s59_gate_door', words: ['登机'], meant: V('开始登机了，请大家排队: bắt đầu LÊN MÁY BAY, xếp hàng nào.', '开始登机了，请大家排队: BOARDING has started, queue up.'), said: V('Hành khách lên thang! Chỉ còn một chỗ.', 'Up the steps they go! Only one place is left.') },
  { need: 'land', key: 'rv_s59_gate_land', words: ['降落'], meant: V('飞机降落了，我们去接她吧: máy bay HẠ CÁNH rồi, đi đón bạn ấy.', '飞机降落了，我们去接她吧: the plane has LANDED, let’s meet her.'), said: V('', '') },
];

const ONE: Record<string, Step> = {
  rv_s59a_intro: yard(halves(tell({
    who: 'villager', name: () => CLERK, line: () => 'rv_s59_flown', next: 'rv_s59a_teach1', watch: ROOM,
    enter: () => { fresh(); show('vsbelt', -2.7, -4.2, .92); clerk(-.2, -2.6, { r: -.3, mood: 'wave' }); xiao(1.5, -2.4, { r: -.4 }); show('vsqueue', 4.2, -4.3, .62); place(4.9, .7); },
    text: () => V('Trên băng chuyền có cái vali cũ. Tiểu Mãn nhận ra ngay cái nhãn hình cá!', 'There is an old case on the belt. Xiaoman knows the worn fish label at once!'),
  }))),
  rv_s59a_teach1: yard(teach({
    who: 'sandy', next: 'rv_s59a_signs',
    list: [
      { ch: '航', word: '航班', only: PARTS.航, say: V('舟 con thuyền ở bên trái. Viết 亢: 航, đi trên sông, trên trời. 航 + 班: CHUYẾN BAY!', '舟, a boat, is on the left. Write 亢: 航, to sail, on water or in the air. 航 + 班: a FLIGHT!'), does: alone('vsrain') },
      { ch: '机', word: '转机', say: V('木 gỗ + 几 cái bàn: 机, máy móc, máy bay. 转 đổi + 机: CHUYỂN MÁY BAY!', '木, wood + 几, a small table: 机, a machine, a plane. 转, to change + 机: to CHANGE PLANES!'), does: alone('vslink') },
      { ch: '降', word: '降落', only: PARTS.降, say: V('阝 sườn dốc ở bên trái. Viết hai bàn chân đi xuống: 降. 降 + 落 rơi: HẠ CÁNH!', '阝, a slope, is on the left. Write two feet that come down: 降. 降 + 落, to fall: to LAND!'), does: alone('vslanded') },
      { ch: '登', word: '登机', only: PARTS.登, say: V('癶 hai bàn chân ở trên. Viết 豆: 登, bước lên. 登 + 机: LÊN MÁY BAY!', '癶, two feet, is on top. Write 豆: 登, to climb. 登 + 机: to BOARD!'), does: alone('vsboard') },
    ],
    after: V('登机 là đi lên, 降落 là đi xuống, còn 转机 là làm cả hai thêm lần nữa!', '登机 is up, 降落 is down, and 转机 is both of them once more!'),
  })),
  rv_s59a_signs: yard(impostor({
    who: 'sandy', words: ['航班', '转机', '降落', '登机', '取消', '停车', '停车场', '前方'], next: 'rv_s59a_hear1',
    say: V('Máy bay giấy lướt qua, quạt bay mấy tấm biển. Tấm nào sai chỗ?', 'A paper plane swept past, and blew the signs about. Which one is wrong?'),
    after: V('Biển treo ngay ngắn. Loa sân bay kêu rè rè kìa!', 'The signs hang straight. And there crackles the airport speaker!'),
    rounds: [
      { said: V('Đúng! Hai chặng bay, dừng ở giữa: 转机. Thêm lượt nữa.', 'Right! Two hops, with a stop between them: 转机. Once more.'), stands: [
        { hz: '航班', under: thing('vsrain', .9), no: V('Máy bay đợi mưa tạnh, bảng ghi giờ: 航班 đúng rồi.', 'A plane that waits, and a board with its time: 航班 is right.'), words: ['航班'] },
        { hz: '取消', under: thing('vslink', .9), lies: true, truth: '转机', words: ['取消', '转机'] },
        { hz: '降落', under: thing('vslanded', .9), no: V('Máy bay nằm trên đường băng: 降落 đúng rồi.', 'A plane on the runway: 降落 is right.'), words: ['降落'] },
      ] },
      { said: V('Đúng! Hành khách leo thang vào máy bay: 登机. Lượt cuối.', 'Right! Up the steps and into the plane: 登机. Last one.'), stands: [
        { hz: '停车', under: thing('vsboard', .9), lies: true, truth: '登机', words: ['停车', '登机'] },
        { hz: '转机', under: thing('vslink', .9), no: V('Đáp xuống rồi bay tiếp: 转机 đúng rồi.', 'Down, and off again: 转机 is right.'), words: ['转机'] },
        { hz: '停车场', under: thing('volot', .9), no: V('Biển P và ô kẻ vạch trắng: 停车场 đúng rồi.', 'A P, and white bays: 停车场 is right.'), words: ['停车场'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '降落', under: thing('vsrain', .9), lies: true, truth: '航班', words: ['降落', '航班'] },
        { hz: '登机', under: thing('vsboard', .9), no: V('Đang bước lên máy bay: 登机 đúng rồi.', 'They climb into the plane: 登机 is right.'), words: ['登机'] },
        { hz: '前方', under: thing('vometro', .9), no: V('Mũi tên đi thẳng: 前方 đúng rồi.', 'An arrow straight on: 前方 is right.'), words: ['前方'] },
      ] },
    ],
  })),
  rv_s59a_hear1: yard(hearFour({
    row: FOUR_A, calls: CALLS_A, next: 'rv_s59a_ink1', name: () => SPEAKER, stand: () => {},
    label: V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), button: V('Hình này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Loa rè, lại thêm tiếng động cơ. Nghe rồi tới đúng hình!', 'A crackling speaker, and engines on top of it. Listen, and go to the right picture!'),
    after: V('Loa rè thế mà bạn nghe ra hết!', 'All that crackling, and you heard every word!'),
  })),
  rv_s59a_ink1: yard(mend({
    who: 'tripitaka', words: ['航班', '转机', '降落', '登机'], trace: true, hide: true, next: 'rv_s59a_teach2',
    get only() { return { 航: PARTS.航, 降: PARTS.降, 登: PARTS.登 }; },
    holes: [
      { hz: '航班', at: 0, caption: V('chuyến bay', 'a flight'), line: '航班' },
      { hz: '转机', at: 1, caption: V('chuyển máy bay', 'to change planes'), line: '转机' },
      { hz: '降落', at: 0, caption: V('hạ cánh', 'to land'), line: '降落' },
      { hz: '登机', at: 0, caption: V('lên máy bay', 'to board'), line: '登机' },
    ],
    say: i => [V('Mưa làm nhòe bảng giờ bay! “CHUYẾN BAY”: chữ đầu, 航.', 'The rain has washed the board! “A FLIGHT”: the first character, 航.'), V('“CHUYỂN MÁY BAY”: chữ cuối, 机.', '“To CHANGE PLANES”: the last character, 机.'), V('“HẠ CÁNH”: chữ đầu, 降.', '“To LAND”: the first character, 降.'), V('“LÊN MÁY BAY”: chữ đầu, 登.', '“To BOARD”: the first character, 登.')][i],
    after: V('Bảng rõ rồi. Muốn đi tiếp thì phải qua một cái khung!', 'The board is clear. And the way on leads through a frame!'),
  })),
  rv_s59a_teach2: yard(teach({
    who: 'tripitaka', next: 'rv_s59a_read',
    list: [
      { ch: '检', word: '安检', only: PARTS.检, say: V('木 gỗ ở bên trái. Viết nốt bên phải: 检, xem xét. 安 an toàn + 检: KIỂM TRA AN NINH!', '木, wood, is on the left. Write the rest: 检, to check. 安, safe + 检: SECURITY!'), does: alone('vscheck') },
      { ch: '件', word: '证件', say: V('亻 người dắt 牛 con bò: 件, một món đồ. 证 + 件: GIẤY TỜ!', '亻, a person, with 牛, an ox: 件, an item. 证 + 件: PAPERS!'), does: alone('vspapers') },
      { ch: '证', word: '证', say: V('讠 lời nói + 正 đúng: 证, tấm THẺ nói đúng sự thật. 学生证 là thẻ học sinh!', '讠, words + 正, correct: 证, a CARD that says what is true. 学生证 is a student card!'), does: alone('vsstudent') },
    ],
    after: V('学生证 là một loại 证, và 证 nào cũng là 证件!', 'A 学生证 is one kind of 证, and every 证 is a 证件!'),
  })),
  rv_s59a_read: yard(readTo({
    who: 'sandy', name: V('Giấy dán ở quầy', 'Notes at the counter'), label: V('Đọc rồi tới đúng hình', 'Read and go there'), button: V('Dán ở đây', 'Stick it here'), words: ['安检', '证件', '证'], row: COUNTER, next: 'rv_s59a_hear2',
    say: V('Ba mẩu giấy nhắc việc bay khỏi quầy. Đọc từng mẩu: nó thuộc về hình nào?', 'Three notes have blown off the counter. Read each one: which picture does it belong to?'),
    after: V('Mẩu nào về chỗ nấy. Cái ô thì vẫn quay!', 'Every note is back. And the umbrella still goes round!'),
    notices: [
      { line: 'rv_s59_student', words: ['证'], need: 'student', meant: LINE_A.student, said: V('Đúng: thẻ có hình mũ tốt nghiệp! Mẩu tiếp theo.', 'Right: the card with the graduate’s cap! Next note.') },
      { line: 'rv_s59_check', words: ['安检'], need: 'check', meant: LINE_A.check, said: V('Đúng: đi qua cái khung! Còn một mẩu.', 'Right: through the frame! One left.') },
      { line: 'rv_s59_papers', words: ['证件'], need: 'papers', meant: LINE_A.papers, said: V('', '') },
    ],
  })),
  rv_s59a_hear2: yard(heard(CLERK, hearFour({
    row: COUNTER, calls: COUNTER_CALLS, next: 'rv_s59a_say', name: () => CLERK, stand: () => {},
    label: V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), button: V('Hình này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Hết keo dán, nhân viên đành nhắc bằng miệng. Nghe rồi tới đúng hình!', 'The glue has run out, so the clerk says it aloud. Listen, and go to the right picture!'),
    after: V('Nhắc một lần là nhớ!', 'You only need to be told once!'),
  }))),
  rv_s59a_say: yard(counted(() => { turnA = 0; }, errands(beside(askA), {
    who: 'wukong', words: ['我们', '航班', '晚点', '请', '在', '转机', '安检', '要', '带', '证件'], whole: true, next: 'rv_s59a_ink2',
    after: V('Hành khách giấy lục túi, giơ cao từng tờ!', 'The paper passengers dig in their pockets, and hold everything up!'), rounds: ASKS_A,
  }))),
  rv_s59a_ink2: yard(mend({
    who: 'tripitaka', words: ['安检', '证件', '证'], hide: true, next: 'rv_s59a_gate',
    get only() { return { 检: PARTS.检 }; },
    holes: [
      { hz: '安检', at: [0, 1], caption: V('kiểm tra an ninh', 'security'), line: '安检' },
      { hz: '证件', at: [0, 1], caption: V('giấy tờ', 'papers'), line: '证件' },
      { hz: '学生证', at: 2, caption: V('thẻ học sinh', 'a student card'), line: '证' },
    ],
    say: i => [V('Viết lại biển cho quầy, từ trí nhớ! “KIỂM TRA AN NINH”: 安, rồi 检.', 'Write the signs for the counter, from memory! “SECURITY”: 安, then 检.'), V('“GIẤY TỜ”: 证, rồi 件.', '“PAPERS”: 证, then 件.'), V('“THẺ học sinh”: chữ cuối, 证.', '“A student CARD”: the last character, 证.')][i],
    after: V('Biển xong rồi. Giờ mang vali đi, qua bốn cánh cửa xám!', 'The signs are done. Now take the case along, past four grey gates!'),
  })),
  rv_s59a_gate: yard(heard(SPEAKER, filling(GATES, CALLED, {
    label: V('Nghe rồi chọn đúng cửa', 'Listen and choose the gate'), words: ['安检', '证件', '转机', '登机', '降落'], next: 'rv_s59a_pig', button: V('Cửa này', 'This gate'), slip: 'vssticker',
    say: V('Loa gọi, vali chạy theo. Nghe rồi đưa nó tới đúng cửa!', 'The speaker calls, and the case rolls along. Listen, and take it to the right gate!'),
    oops: V('Nhầm cửa! Vali bay một vòng rồi quay về, trên mình thêm một miếng dán máy bay. Nghe lại nhé.', 'The wrong gate! The case flies round and comes back, with one more plane sticker on it. Listen again.'),
    after: V('Bốn cửa cùng sáng. Vali tìm ra chuyến bay của mình rồi!', 'All four gates are lit. The case has found its flight!'),
  }))),
  rv_s59a_pig: yard(readable(lies({
    words: ['航班', '降落', '登机', '安检'], next: 'rv_s59a_end',
    say: V('Lượt hai: Bát Giới giành mic của loa. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: Pigsy has taken the microphone. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới trả mic: “Bao giờ gọi tới giờ cơm?”', 'Pigsy gives back the microphone. “When do they announce lunch?”'),
    rounds: [
      { line: lineOf('rv_s59_landed'), honest: false, words: ['降落'], no: V('Hành khách còn đang leo thang lên, máy bay đã bay đâu mà 降落!', 'They are still climbing in, so nothing has 降落 yet!'), scene: () => show('vsboard', 1.4, .1, .95) },
      { line: lineOf('rv_s59_rain'), honest: true, words: ['航班'], no: V('Mưa to, 9:00 đổi thành 11:00: 航班晚点了 là đúng!', 'Heavy rain, and 9:00 has become 11:00: 航班晚点了 is true!'), scene: () => show('vsrain', 1.4, .1, .95) },
      { line: lineOf('rv_s59_check'), honest: true, words: ['安检'], no: V('Đi qua khung, soi hành lý: 要先过安检 là đúng!', 'Through the frame, and the case into the scanner: 要先过安检 is true!'), scene: () => show('vscheck', 1.4, .1, .95) },
      { line: lineOf('rv_s59_board'), honest: false, words: ['登机'], no: V('Đây là thư viện, có máy bay nào mà 登机!', 'That is a library, and there is no plane for 登机!'), scene: () => show('vsstudent', 1.4, .1, .95) },
    ],
  }))),
  rv_s59a_end: yard({
    who: 'wukong', read: true, apart: true, next: 'rv_s59b_intro', watch: () => ROOM, card: () => wonCard(SKY_A, g),
    enter: () => { show('vstag', -2.8, -4, .95); clerk(-.2, -2.7, { r: .2, mood: 'cheer' }); xiao(1.6, -2.5, { r: -.2, mood: 'cheer' }); place(4.9, .6); tomorrow(...SKY_A); sfx.win(); },
    say: V('Tìm ra chuyến bay rồi! Nhưng một hàng khách giấy đang cầm lẫn giấy tờ của nhau. Nghỉ ở đây hay đi tiếp?', 'The flight is found! But a row of paper passengers have mixed up their papers. Rest here, or go on?'),
  }),
};

// ---- Chapter 59B: Paper passengers -------------------------------------------------------------------------------------------------------
const FOUR_B: Row = {
  form: one(0, 'vsform', 'Tờ khai có chữ ký, có ô lá cờ, cây bút đang viết: 填写姓名和国籍.', 'A form with a name, a box with a flag, and a pen at work: 填写姓名和国籍.', .9),
  bank: one(1, 'vsbank', 'Quầy ngân hàng, tấm thẻ có ảnh và số: 需要带身份证.', 'A bank counter, and a card with a photo and a number: 需要带身份证.', .9),
  visa: one(2, 'vsvisa', 'Trang giấy có máy bay và con dấu đỏ, vali để sẵn: 出国前要办好签证.', 'A page with a plane and a red stamp, and a case that is packed: 出国前要办好签证.', .9),
  embassy: one(3, 'vsembassy', 'Tòa nhà cột trắng, lá cờ bay trước cửa: 去使馆.', 'A house with white columns, and a flag at the door: 去使馆.', .9),
};
const LINE_B = {
  bank: V('办理银行卡需要带身份证: làm thẻ ngân hàng cần mang CĂN CƯỚC.', '办理银行卡需要带身份证: bring your ID CARD for a bank card.'),
  visa: V('下个月出国前我要办好签证: trước khi xuất ngoại phải làm xong THỊ THỰC.', '下个月出国前我要办好签证: get the VISA before going abroad.'),
  embassy: V('他明天要去使馆办理签证: mai anh ấy tới ĐẠI SỨ QUÁN.', '他明天要去使馆办理签证: he goes to the EMBASSY tomorrow.'),
  form: V('请在表格上填写你的姓名和国籍: điền họ tên và QUỐC TỊCH.', '请在表格上填写你的姓名和国籍: fill in your name and NATIONALITY.'),
  abroad: V('明天我们要去国际机场接朋友: mai ra sân bay QUỐC TẾ đón bạn.', '明天我们要去国际机场接朋友: to the INTERNATIONAL airport, to meet a friend.'),
  capital: V('北京是中国的首都: Bắc Kinh là THỦ ĐÔ của Trung Quốc.', '北京是中国的首都: Beijing is the CAPITAL of China.'),
  asia: V('中国和越南都是亚洲国家: Trung Quốc và Việt Nam đều thuộc CHÂU Á.', '中国和越南都是亚洲国家: China and Vietnam are both in ASIA.'),
};
const CALLS_B: Call[] = [
  { need: 'visa', words: ['签证'], short: 'rv_s59_visa', full: 'rv_s59_visa_not', meant: LINE_B.visa },
  { need: 'form', words: ['国籍'], short: 'rv_s59_form', full: 'rv_s59_form_not', meant: LINE_B.form },
  { need: 'bank', words: ['身份证'], short: 'rv_s59_bank', full: 'rv_s59_bank_not', meant: LINE_B.bank },
  { need: 'embassy', words: ['使馆'], short: 'rv_s59_embassy', full: 'rv_s59_embassy_not', meant: LINE_B.embassy },
];
const WORLD: Row = {
  asia: one(0, 'vsasia', 'Bản đồ có hai lá cờ, hai nước nằm cạnh nhau: 都是亚洲国家.', 'A map with two flags, and two countries side by side: 都是亚洲国家.', .9),
  spare: spare(1),
  capital: one(2, 'vscapital', 'Ngôi sao đỏ nhấp nháy trên bản đồ, cạnh cổng thành mái vàng: 首都.', 'A red star that twinkles on the map, and a gate with a golden roof: 首都.', .9),
  abroad: one(3, 'vsabroad', 'Quả địa cầu trên nóc nhà ga, hai người giơ tay đón bạn: 国际机场.', 'A globe on the roof of the terminal, and two people who wave to a friend: 国际机场.', .9),
};
const WORLD_CALLS: Call[] = [
  { need: 'capital', words: ['首都'], short: 'rv_s59_capital', full: 'rv_s59_capital_not', meant: LINE_B.capital },
  { need: 'abroad', words: ['国际'], short: 'rv_s59_abroad', full: 'rv_s59_abroad_not', meant: LINE_B.abroad },
  { need: 'asia', words: ['亚洲'], short: 'rv_s59_asia', full: 'rv_s59_asia_not', meant: LINE_B.asia },
];

let turnB = 0;
const askB = (): void => { (turnB === 2 ? xiao : clerk)(-3.6, .2, { r: .4, mood: turnB === 0 ? 'wave' : '' }); show((['vsqueue', 'vslink', 'vscapital'] as const)[turnB] ?? 'vscapital', 3.6, -.3, .7); };
const doB = acts(() => turnB, ['vsembassy', 'vsabroad', 'vscapital'], 'vssticker');
const actB = (_: string[], right: boolean): void => { doB(right); if (right) turnB++; };
const ASKS_B: Errand[] = [
  { slots: [['我要', '他要'], ['去使馆', '去超市'], ['办签证', '买牛奶']], want: ['我要', '去使馆', '办签证'], about: ['我', '要', '去', '使馆', '办', '签证'], line: lineOf('rv_s59_ask_visa'), does: actB,
    say: V('Hành khách giấy muốn ra nước ngoài. Nói giúp: TÔI MUỐN TỚI ĐẠI SỨ QUÁN LÀM THỊ THỰC!', 'A paper passenger wants to go abroad. Say it: I WANT TO GO TO THE EMBASSY FOR A VISA!'), said: V('Con dấu đỏ đóng cái cộp! Giờ thì bay từ đâu?', 'Down comes the red stamp! And where does the plane leave from?'),
    gag: got => told(got.join(''), `${{ 我要: 'Tôi', 他要: 'Anh ấy' }[got[0]]} muốn ${{ 去使馆: 'tới đại sứ quán', 去超市: 'tới siêu thị' }[got[1]]} ${{ 办签证: 'làm thị thực', 买牛奶: 'mua sữa' }[got[2]]}.`, `${{ 我要: 'I want', 他要: 'He wants' }[got[0]]} to go to the ${{ 去使馆: 'embassy', 去超市: 'supermarket' }[got[1]]} for ${{ 办签证: 'a visa', 买牛奶: 'milk' }[got[2]]}.`, [
      V('Người đứng sau được đóng dấu lên trán. TÔI MUỐN là 我要.', 'The next one in the queue gets a stamp on the forehead. I WANT is 我要.'), V('Cô thu ngân quét tờ thị thực: “Giảm giá hai mươi phần trăm!” ĐẠI SỨ QUÁN là 使馆.', 'The cashier scans the visa. “Twenty per cent off!” The EMBASSY is 使馆.'), V('Ngài đại sứ lục tủ lạnh, tìm được đúng một hộp. THỊ THỰC là 签证.', 'The ambassador looks in the fridge, and finds one carton. A VISA is 签证.')], got, ['我要', '去使馆', '办签证']) },
  { slots: [['请去', '别去'], ['国际', '最小的'], ['机场', '厨房']], want: ['请去', '国际', '机场'], about: ['请', '去', '国际', '机场'], line: lineOf('rv_s59_ask_abroad'), does: actB,
    say: V('Taxi giấy hỏi đi đâu. Bảo tài xế: XIN TỚI SÂN BAY QUỐC TẾ!', 'A paper taxi asks where to. Tell the driver: TO THE INTERNATIONAL AIRPORT, PLEASE!'), said: V('Quả địa cầu trên nóc kìa, tới nơi rồi! Tiểu Mãn có câu hỏi.', 'There is the globe on the roof, and here we are! Xiaoman has a question.'),
    gag: got => told(got.join(''), `${{ 请去: 'Xin tới', 别去: 'Đừng tới' }[got[0]]} ${{ 机场: 'sân bay', 厨房: 'nhà bếp' }[got[2]]} ${{ 国际: 'quốc tế', 最小的: 'nhỏ nhất' }[got[1]]}.`, `${{ 请去: 'Please go to', 别去: 'Don’t go to' }[got[0]]} the ${{ 国际: 'international', 最小的: 'smallest' }[got[1]]} ${{ 机场: 'airport', 厨房: 'kitchen' }[got[2]]}.`, [
      V('Tài xế gật đầu, rồi chạy thẳng hướng ngược lại. XIN TỚI là 请去.', 'The driver nods, and heads straight the other way. PLEASE GO TO is 请去.'), V('Sân bay này chỉ vừa một con chuồn chuồn đậu. QUỐC TẾ là 国际.', 'This airport is just large enough for one dragonfly. INTERNATIONAL is 国际.'), V('Bát Giới đứng đợi sẵn, tay cầm đũa. SÂN BAY là 机场.', 'Pigsy is there already, chopsticks in hand. An AIRPORT is 机场.')], got, ['请去', '国际', '机场']) },
  { slots: [['北京', '桌子'], ['是', '不是'], ['首都', '水果']], want: ['北京', '是', '首都'], about: ['是', '首都'], line: lineOf('rv_s59_ask_capital'), does: actB,
    say: V('Tiểu Mãn chỉ ngôi sao đỏ: “Đây là gì?” Trả lời: BẮC KINH LÀ THỦ ĐÔ!', 'Xiaoman points at the red star. “What is this?” Answer: BEIJING IS THE CAPITAL!'),
    gag: got => told(got.join(''), `${{ 北京: 'Bắc Kinh', 桌子: 'Cái bàn' }[got[0]]} ${{ 是: 'là', 不是: 'không phải là' }[got[1]]} ${{ 首都: 'thủ đô', 水果: 'trái cây' }[got[2]]}.`, `${{ 北京: 'Beijing', 桌子: 'The table' }[got[0]]} ${{ 是: 'is', 不是: 'is not' }[got[1]]} ${{ 首都: 'the capital', 水果: 'fruit' }[got[2]]}.`, [
      V('Mọi người vây quanh cái bàn, chào cờ. BẮC KINH là 北京.', 'Everybody stands round the table, and salutes. BEIJING is 北京.'), V('Ngôi sao đỏ dỗi, tắt phụt. LÀ chỉ một chữ: 是.', 'The red star is hurt, and goes out. IS is just one character: 是.'), V('Bát Giới cắn thử một góc bản đồ. THỦ ĐÔ là 首都.', 'Pigsy tries a bite out of the map. The CAPITAL is 首都.')], got, ['北京', '是', '首都']) },
];

/** One paper passenger's papers, by what is printed on them. */
const PAPERS: Scene[] = [
  { strip: 'vscard', start: '这是我的□。', want: '身份证', signs: ['使馆', '身份证', '首都'], line: 'rv_s59_desk_card', words: ['身份证'], about: V('Tấm thẻ in ảnh, tên và một dãy số. Khách giấy gọi nó là gì?', 'A card with a photo, a name and a long number. What does the passenger call it?'), said: V('Đúng: CĂN CƯỚC! Tờ tiếp theo có in một lá cờ.', 'Right: an ID CARD! The next page has a flag printed on it.'),
    oops: { 使馆: ['vsembassy', V('使馆 là đại sứ quán, cả một tòa nhà. Làm sao cầm trên tay được!', '使馆 is an embassy, a whole house. Nobody can hold that in one hand!')], 首都: ['vscapital', V('首都 là thủ đô. Tấm này nhỏ xíu, có ảnh một người!', '首都 is a capital city. This is a small card, with somebody’s photo!')] } },
  { strip: 'vspage', start: '她的□是越南。', want: '国籍', signs: ['国籍', '国际', '签证'], line: 'rv_s59_desk_page', words: ['国籍'], about: V('Trang này IN RÕ lá cờ và chữ VIỆT NAM. Đọc giấy, đừng đoán theo mặt! Đó là cái gì của bạn ấy?', 'The page PRINTS a flag, and VIỆT NAM. Read the paper, never guess from a face! What does it tell about her?'), said: V('Đúng: QUỐC TỊCH! Giờ khách muốn có con dấu đỏ.', 'Right: her NATIONALITY! Now the passenger wants the red stamp.'),
    oops: { 国际: ['vsabroad', V('国际 đọc nghe gần giống, nhưng là quốc tế. 国籍 mới là quốc tịch!', '国际 sounds almost the same, but it means international. Nationality is 国籍!')], 签证: ['vsvisa', V('签证 là con dấu xin vào nước khác. Trang này nói bạn ấy là người nước nào!', '签证 is the stamp to enter another country. This page says which country is hers!')] } },
  { strip: 'vshouse', start: '办签证要去□。', want: '使馆', signs: ['银行', '厨房', '使馆'], line: 'rv_s59_desk_house', words: ['签证', '使馆'], about: V('Tòa nhà cột trắng có lá cờ, và mẫu thị thực bên cạnh. Phải tới đâu?', 'White columns, a flag, and a visa beside it. Where must the passenger go?'), said: V('Đúng: ĐẠI SỨ QUÁN! Còn đúng một tờ: tấm bản đồ.', 'Right: the EMBASSY! One sheet is left, and it is a map.'),
    oops: { 银行: ['vsbank', V('银行 là ngân hàng. Ở đó làm thẻ rút tiền, không làm thị thực!', '银行 is a bank. They make bank cards there, and no visas!')], 厨房: ['vshome', V('厨房 là nhà bếp. Ở đó chỉ xin được bát canh thôi!', '厨房 is a kitchen. All you get there is a bowl of soup!')] } },
  { strip: 'vsmap', start: '越南和中国都在□。', want: '亚洲', signs: ['国际', '亚洲', '北京'], line: 'rv_s59_desk_map', words: ['亚洲'], about: V('Vòng đỏ khoanh cả hai lá cờ. Hai nước cùng nằm ở đâu?', 'A red ring goes round both flags. Where are the two countries?'), said: V('', ''),
    oops: { 国际: ['vsabroad', V('国际 là quốc tế, giữa nước này với nước kia. Nó không phải một vùng đất!', '国际 is international, between countries. It is no place on a map!')], 北京: ['vscapital', V('北京 chỉ là một thành phố. Việt Nam đâu có nằm trong đó!', '北京 is only a city. Vietnam is not inside it!')] } },
];

const TWO: Record<string, Step> = {
  rv_s59b_intro: yard(halves(tell({
    who: 'villager', name: () => CLERK, line: () => 'rv_s59_show', next: 'rv_s59b_teach1', watch: ROOM,
    enter: () => { fresh(); show('vsqueue', -2.8, -4.2, .92); clerk(-.2, -2.6, { r: -.3, mood: 'wave' }); xiao(1.5, -2.4, { r: -.4 }); show('vsembassy', 4.3, -4.5, .58); place(4.9, .7); },
    text: () => V('Khách giấy cầm lẫn giấy tờ. Cứ đọc chữ in trên giấy, đừng nhìn mặt mà đoán!', 'The paper passengers have mixed up their papers. Read what is printed, and never guess from a face!'),
  })), .4),
  rv_s59b_teach1: yard(teach({
    who: 'sandy', next: 'rv_s59b_signs',
    list: [
      { ch: '份', word: '身份证', say: V('亻 người + 分 phần: 份, phần của mỗi người. 身份 + 证: CĂN CƯỚC!', '亻, a person + 分, a part: 份, somebody’s share. 身份 + 证: an ID CARD!'), does: alone('vsbank') },
      { ch: '签', word: '签证', only: PARTS.签, say: V('⺮ thẻ tre ở trên. Viết phần dưới: 签, ký tên. 签 + 证: THỊ THỰC!', '⺮, bamboo strips, is on top. Write what is below: 签, to sign. 签 + 证: a VISA!'), does: alone('vsvisa') },
      { ch: '馆', word: '使馆', only: PARTS.馆, say: V('饣 thức ăn ở bên trái. Viết 官 quan: 馆, nhà đón khách. 使 sứ giả + 馆: ĐẠI SỨ QUÁN!', '饣, food, is on the left. Write 官, an official: 馆, a guest house. 使, an envoy + 馆: an EMBASSY!'), does: alone('vsembassy') },
      { ch: '国', word: '国籍', say: V('囗 bờ cõi bao quanh 玉 viên ngọc: 国, đất nước. 国 + 籍 sổ: QUỐC TỊCH!', '囗, a border, round 玉, a piece of jade: 国, a country. 国 + 籍, a register: NATIONALITY!'), does: alone('vsform') },
    ],
    after: V('身份证 nói bạn là ai, 国籍 nói bạn là người nước nào, 签证 cho bạn vào nước khác!', '身份证 says who you are, 国籍 which country is yours, and 签证 lets you into another!'),
  })),
  rv_s59b_signs: yard(impostor({
    who: 'sandy', words: ['身份证', '签证', '使馆', '国籍', '安检', '登机', '降落', '停车场'], next: 'rv_s59b_hear1',
    say: V('Khách giấy bị gió thổi, va đổ mấy tấm biển. Tấm nào sai chỗ?', 'A gust of wind, and the paper passengers knocked down the signs. Which one is wrong?'),
    after: V('Biển đứng thẳng rồi. Quầy bắt đầu gọi!', 'The signs are up again. And the counter begins to call!'),
    rounds: [
      { said: V('Đúng! Con dấu đỏ để ra nước ngoài: 签证. Thêm lượt nữa.', 'Right! The red stamp to go abroad: 签证. Once more.'), stands: [
        { hz: '身份证', under: thing('vsbank', .9), no: V('Thẻ có ảnh và số, đưa ở ngân hàng: 身份证 đúng rồi.', 'A card with a photo and a number, for the bank: 身份证 is right.'), words: ['身份证'] },
        { hz: '安检', under: thing('vsvisa', .9), lies: true, truth: '签证', words: ['安检', '签证'] },
        { hz: '降落', under: thing('vslanded', .9), no: V('Máy bay đã đáp xuống: 降落 đúng rồi.', 'The plane is down: 降落 is right.'), words: ['降落'] },
      ] },
      { said: V('Đúng! Cột trắng, lá cờ trước cửa: 使馆. Lượt cuối.', 'Right! White columns, and a flag at the door: 使馆. Last one.'), stands: [
        { hz: '登机', under: thing('vsembassy', .9), lies: true, truth: '使馆', words: ['登机', '使馆'] },
        { hz: '签证', under: thing('vsvisa', .9), no: V('Trang giấy có con dấu đỏ: 签证 đúng rồi.', 'A page with a red stamp: 签证 is right.'), words: ['签证'] },
        { hz: '停车场', under: thing('volot', .9), no: V('Biển P và ô kẻ vạch trắng: 停车场 đúng rồi.', 'A P, and white bays: 停车场 is right.'), words: ['停车场'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '身份证', under: thing('vsbank', .9), no: V('Thẻ có ảnh và số: 身份证 đúng rồi.', 'A card with a photo and a number: 身份证 is right.'), words: ['身份证'] },
        { hz: '使馆', under: thing('vsembassy', .9), no: V('Tòa nhà có lá cờ: 使馆 đúng rồi.', 'The house with the flag: 使馆 is right.'), words: ['使馆'] },
        { hz: '降落', under: thing('vsform', .9), lies: true, truth: '国籍', words: ['降落', '国籍'] },
      ] },
    ],
  })),
  rv_s59b_hear1: yard(heard(CLERK, hearFour({
    row: FOUR_B, calls: CALLS_B, next: 'rv_s59b_ink1', name: () => CLERK, stand: () => {},
    label: V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), button: V('Hình này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Mỗi khách một chuyện, nhân viên đọc hộ từng câu. Nghe rồi tới đúng hình!', 'Every passenger has a story, and the clerk reads them out. Listen, and go to the right picture!'),
    after: V('Bốn khách, bốn câu, không sót chữ nào!', 'Four passengers, four sentences, and not a word missed!'),
  }))),
  rv_s59b_ink1: yard(mend({
    who: 'tripitaka', words: ['身份证', '签证', '使馆', '国籍'], trace: true, hide: true, next: 'rv_s59b_teach2',
    get only() { return { 签: PARTS.签, 馆: PARTS.馆 }; },
    holes: [
      { hz: '身份证', at: 1, caption: V('căn cước', 'an ID card'), line: '身份证' },
      { hz: '签证', at: 0, caption: V('thị thực', 'a visa'), line: '签证' },
      { hz: '使馆', at: 1, caption: V('đại sứ quán', 'an embassy'), line: '使馆' },
      { hz: '国籍', at: 0, caption: V('quốc tịch', 'nationality'), line: '国籍' },
    ],
    say: i => [V('Giấy ướt mưa, mất chữ! “CĂN CƯỚC”: chữ giữa, 份.', 'The papers got wet, and characters are gone! “An ID CARD”: the middle one, 份.'), V('“THỊ THỰC”: chữ đầu, 签.', '“A VISA”: the first character, 签.'), V('“ĐẠI SỨ QUÁN”: chữ cuối, 馆.', '“An EMBASSY”: the last character, 馆.'), V('“QUỐC TỊCH”: chữ đầu, 国.', '“NATIONALITY”: the first character, 国.')][i],
    after: V('Giấy khô, chữ rõ. Nhưng họ bay đi đâu?', 'The papers are dry again. But where are they all flying to?'),
  })),
  rv_s59b_teach2: yard(teach({
    who: 'tripitaka', next: 'rv_s59b_read',
    list: [
      { ch: '际', word: '国际', say: V('阝 bờ đất + 示: 际, chỗ giáp nhau. 国 + 际: giữa các nước, QUỐC TẾ!', '阝, a bank of earth + 示: 际, where two things meet. 国 + 际: between countries, INTERNATIONAL!'), does: alone('vsabroad') },
      { ch: '首', word: '首都', say: V('Tóc, trán và mắt: 首, cái đầu. 首 + 都 thành phố lớn: THỦ ĐÔ!', 'Hair, a forehead and an eye: 首, the head. 首 + 都, a great city: a CAPITAL!'), does: alone('vscapital') },
      { ch: '洲', word: '亚洲', only: PARTS.洲, say: V('氵 nước ở bên trái. Viết 州 bãi đất giữa sông: 洲, châu lục. 亚 + 洲: CHÂU Á!', '氵, water, is on the left. Write 州, land in a river: 洲, a continent. 亚 + 洲: ASIA!'), does: alone('vsasia') },
    ],
    after: V('国籍 và 国际 nghe gần như nhau: guójí là quốc tịch, guójì là quốc tế!', '国籍 and 国际 sound almost alike: guójí is nationality, and guójì is international!'),
  })),
  rv_s59b_read: yard(readTo({
    who: 'sandy', name: V('Nhãn hành lý', 'Luggage labels'), label: V('Đọc rồi tới đúng hình', 'Read and go there'), button: V('Buộc ở đây', 'Tie it here'), words: ['国际', '首都', '亚洲'], row: WORLD, next: 'rv_s59b_hear2',
    say: V('Ba cái nhãn rơi khỏi túi của khách. Đọc từng cái: nó thuộc về hình nào?', 'Three labels came off the bags. Read each one: which picture does it belong to?'),
    after: V('Nhãn nào túi nấy, không ai bay lạc!', 'Every label on its bag, and nobody will get lost!'),
    notices: [
      { line: 'rv_s59_asia', words: ['亚洲'], need: 'asia', meant: LINE_B.asia, said: V('Đúng: hai lá cờ trên một bản đồ! Nhãn tiếp theo.', 'Right: two flags on one map! Next label.') },
      { line: 'rv_s59_abroad', words: ['国际'], need: 'abroad', meant: LINE_B.abroad, said: V('Đúng: nhà ga có quả địa cầu! Còn một nhãn.', 'Right: the terminal with the globe! One left.') },
      { line: 'rv_s59_capital', words: ['首都'], need: 'capital', meant: LINE_B.capital, said: V('', '') },
    ],
  })),
  rv_s59b_hear2: yard(heard(SPEAKER, hearFour({
    row: WORLD, calls: WORLD_CALLS, next: 'rv_s59b_say', name: () => SPEAKER, stand: () => {},
    label: V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), button: V('Hình này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Loa kể chuyện khắp thế giới cho khách đỡ buồn. Nghe rồi tới đúng hình!', 'The speaker tells the queue about the world. Listen, and go to the right picture!'),
    after: V('Ngồi một chỗ mà đi khắp châu Á!', 'All over Asia, and you never left the square!'),
  }))),
  rv_s59b_say: yard(counted(() => { turnB = 0; }, errands(beside(askB), {
    who: 'wukong', words: ['我', '要', '去', '使馆', '办', '签证', '请', '国际', '机场', '是', '首都'], whole: true, next: 'rv_s59b_ink2',
    after: V('Tiểu Mãn ghi hết vào mặt sau tấm bản đồ!', 'Xiaoman writes it all on the back of her map!'), rounds: ASKS_B,
  }))),
  rv_s59b_ink2: yard(mend({
    who: 'tripitaka', words: ['国际', '首都', '亚洲'], hide: true, next: 'rv_s59b_desk',
    get only() { return { 洲: PARTS.洲 }; },
    holes: [
      { hz: '国际', at: [0, 1], caption: V('quốc tế', 'international'), line: '国际' },
      { hz: '首都', at: [0, 1], caption: V('thủ đô', 'a capital'), line: '首都' },
      { hz: '亚洲', at: [0, 1], caption: V('châu Á', 'Asia'), line: '亚洲' },
    ],
    say: i => [V('Viết nhãn mới cho khách, từ trí nhớ! “QUỐC TẾ”: 国, rồi 际.', 'Write new labels, from memory! “INTERNATIONAL”: 国, then 际.'), V('“THỦ ĐÔ”: 首, rồi 都.', '“A CAPITAL”: 首, then 都.'), V('“CHÂU Á”: 亚, rồi 洲.', '“ASIA”: 亚, then 洲.')][i],
    after: V('Nhãn đẹp lắm! Giờ xếp giấy tờ, từng tờ một.', 'Beautiful labels! Now for the papers, one by one.'),
  })),
  rv_s59b_desk: yard(finishing(PAPERS, {
    who: 'sandy', name: () => V('Xếp giấy tờ', 'Sort the papers'), label: V('Chữ nào còn thiếu?', 'Which word is missing?'), words: ['身份证', '国籍', '签证', '使馆', '亚洲'], next: 'rv_s59b_pig', ask: V('Chọn chữ còn thiếu!', 'Choose the missing word!'), size: .95, from: .45,
    after: V('Tờ nào vào khay nấy. Máy bay đồ chơi nổ máy rồi!', 'Every paper in its tray. And the toy plane starts its engine!'),
  })),
  rv_s59b_pig: yard(readable(lies({
    words: ['身份证', '使馆', '首都', '国际'], next: 'rv_s59b_end',
    say: V('Lượt hai: Bát Giới ngồi vào quầy. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: Pigsy sits down at the counter. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới đóng dấu nhầm vào cái bánh bao.', 'Pigsy has stamped his own steamed bun by mistake.'),
    rounds: [
      { line: lineOf('rv_s59_bank'), honest: true, words: ['身份证'], no: V('Quầy ngân hàng, thẻ có ảnh: 需要带身份证 là đúng!', 'A bank counter, and a card with a photo: 需要带身份证 is true!'), scene: () => show('vsbank', 1.4, .1, .95) },
      { line: lineOf('rv_s59_embassy'), honest: false, words: ['使馆'], no: V('Đây là thư viện đầy sách, không phải 使馆!', 'That is a library full of books, and no 使馆!'), scene: () => show('vsstudent', 1.4, .1, .95) },
      { line: lineOf('rv_s59_capital'), honest: true, words: ['首都'], no: V('Ngôi sao đỏ và cổng thành mái vàng: 北京是首都 là đúng!', 'A red star, and the gate with the golden roof: 北京是首都 is true!'), scene: () => show('vscapital', 1.4, .1, .95) },
      { line: lineOf('rv_s59_abroad'), honest: false, words: ['国际'], no: V('Đây là quầy ngân hàng, không ai ra 国际机场 cả!', 'That is a bank counter, and nobody goes to the 国际机场!'), scene: () => show('vsbank', 1.4, .1, .95) },
    ],
  }))),
  rv_s59b_end: yard({
    who: 'wukong', read: true, apart: true, next: 'rv_s59c_intro', watch: () => ROOM, card: () => wonCard(SKY_B, g),
    enter: () => { show('vssorted', -2.8, -4, .95); clerk(-.2, -2.7, { r: .2, mood: 'cheer' }); xiao(1.6, -2.5, { r: -.2, mood: 'cheer' }); place(4.9, .6); tomorrow(...SKY_B); sfx.win(); },
    say: V('Giấy tờ đâu vào đấy! Nhưng máy bay không cất cánh nổi: hành lý quá nặng. Nghỉ ở đây hay đi tiếp?', 'All the papers are sorted! But the plane can’t take off: the luggage is too heavy. Rest here, or go on?'),
  }, .4),
};

// ---- Chapter 59C: Lighten the load -------------------------------------------------------------------------------------------------------
const FOUR_C: Row = {
  study: one(0, 'vsstudy', 'Từng bậc, từng bậc, mồ hôi rơi mà vẫn cười, trên cao có ngôi sao: 学习的过程.', 'Step by step, sweating and smiling, up to a star: 学习的过程.', .9),
  spare: spare(1),
  school: one(2, 'vsschool', 'Cậu bé có cặp xanh trên lưng, phía sau là trường học: 背着书包去上学.', 'A boy with a blue bag on his back, and a school behind him: 背着书包去上学.', .9),
  laptop: one(3, 'vslaptop', 'Sách và máy tính thò ra khỏi miệng túi: 都在背包里.', 'Books and a computer look out of the bag: 都在背包里.', .9),
};
const LINE_C = {
  study: V('学习的过程虽然辛苦但很有趣: QUÁ TRÌNH học tuy vất vả nhưng rất thú vị.', '学习的过程虽然辛苦但很有趣: the PROCESS of learning is hard, but fun.'),
  school: V('他背着书包去上学: cậu ấy ĐEO cặp đi học.', '他背着书包去上学: he goes to school with a bag ON HIS BACK.'),
  laptop: V('我的书和电脑都在背包里: sách và máy tính ở trong BA LÔ.', '我的书和电脑都在背包里: my books and computer are in the BACKPACK.'),
  heavy: V('这个箱子太重了，我搬不动: cái thùng NẶNG quá, khiêng không nổi.', '这个箱子太重了，我搬不动: this box is too HEAVY to lift.'),
  music: V('多听音乐可以减轻工作压力: nghe nhạc GIẢM NHẸ áp lực công việc.', '多听音乐可以减轻工作压力: music EASES the stress of work.'),
  home: V('下雨了，我想待在家里看书: mưa rồi, muốn Ở nhà đọc sách.', '下雨了，我想待在家里看书: it rains, so I want to STAY home and read.'),
};
const CALLS_C: Call[] = [
  { need: 'school', words: ['背'], short: 'rv_s59_school', full: 'rv_s59_school_not', meant: LINE_C.school },
  { need: 'study', words: ['过程'], short: 'rv_s59_study', full: 'rv_s59_study_not', meant: LINE_C.study },
  { need: 'laptop', words: ['背包'], short: 'rv_s59_laptop', full: 'rv_s59_laptop_not', meant: LINE_C.laptop },
];
const EASE: Row = {
  music: one(0, 'vsmusic', 'Giấy tờ chất đống, nhưng tai đeo tai nghe, nốt nhạc bay: 听音乐可以减轻压力.', 'Piles of paper, but headphones on, and notes in the air: 听音乐可以减轻压力.', .9),
  home: one(1, 'vshome', 'Ngoài cửa sổ mưa rơi, trong nhà có ghế đỏ và quyển sách: 待在家里看书.', 'Rain at the window, a red chair and a book: 待在家里看书.', .9),
  heavy: one(2, 'vsheavy', 'Cái thùng có hình quả cân, đẩy toát mồ hôi mà không nhúc nhích: 箱子太重了.', 'A box with a weight on it, and all that pushing doesn’t move it: 箱子太重了.', .9),
  spare: spare(3),
};
const EASE_CALLS: Call[] = [
  { need: 'heavy', words: [HEAVY], short: 'rv_s59_heavy', full: 'rv_s59_heavy_not', meant: LINE_C.heavy },
  { need: 'music', words: ['减轻'], short: 'rv_s59_music', full: 'rv_s59_music_not', meant: LINE_C.music },
  { need: 'home', words: ['待'], short: 'rv_s59_home', full: 'rv_s59_home_not', meant: LINE_C.home },
];

let turnC = 0;
const askC = (): void => { (turnC === 1 ? xiao : clerk)(-3.6, .2, { r: .4, mood: turnC === 0 ? 'wave' : '' }); show((['vsheap', 'vsqmaps', 'vsbrolly'] as const)[turnC] ?? 'vsbrolly', 3.6, -.3, .7); };
const doC = acts(() => turnC, ['vsheap', 'vslmaps', 'vslstay'], 'vssticker');
const actC = (_: string[], right: boolean): void => { doC(right); if (right) turnC++; };
const ASKS_C: Errand[] = [
  { slots: [['这个背包', '这杯茶'], ['太', '不'], ['重了', '甜了']], want: ['这个背包', '太', '重了'], about: ['背包', '太', HEAVY], line: lineOf('rv_s59_ask_heavy'), does: actC,
    say: V('Kim cân nhảy lên 30, chỉ được 20 thôi! Báo cho quầy: CÁI BA LÔ NÀY NẶNG QUÁ!', 'The needle jumps to 30, and 20 is the limit! Tell the counter: THIS BACKPACK IS TOO HEAVY!'), said: V('Nhân viên gật đầu. Vậy bớt ra kiểu gì đây?', 'The clerk nods. So how do we get some of it out?'),
    gag: got => told(got.join(''), `${{ 这个背包: 'Cái ba lô này', 这杯茶: 'Chén trà này' }[got[0]]} ${got[1] === '太' ? `${{ 重了: 'nặng', 甜了: 'ngọt' }[got[2]]} quá` : `hết ${{ 重了: 'nặng', 甜了: 'ngọt' }[got[2]]} rồi`}.`, `${{ 这个背包: 'This backpack', 这杯茶: 'This cup of tea' }[got[0]]} is ${{ 太: 'too', 不: 'no longer' }[got[1]]} ${{ 重了: 'heavy', 甜了: 'sweet' }[got[2]]}.`, [
      V('Nhân viên đặt chén trà lên cân, gật gù. BA LÔ là 背包.', 'The clerk puts a cup of tea on the scale, and nods wisely. A BACKPACK is 背包.'), V('Quầy cho qua ngay. Máy bay chúi mũi, cả đuôi chổng lên trời! QUÁ là 太.', 'The counter waves it through. The plane sits down on its nose, tail in the air! TOO is 太.'), V('Bát Giới liếm thử quai ba lô: “Ngọt đâu mà ngọt!” NẶNG là 重, đọc zhòng.', 'Pigsy licks the strap. “Sweet? Not at all!” HEAVY is 重, said zhòng.')], got, ['这个背包', '太', '重了']) },
  { slots: [['请帮我', '别给我'], ['减轻', '介绍'], ['一点儿', '五十年']], want: ['请帮我', '减轻', '一点儿'], about: ['请', '帮', '减轻', '一点儿'], line: lineOf('rv_s59_ask_less'), does: actC,
    say: V('Trong túi có sáu tấm bản đồ giống hệt nhau! Nói với bạn bè: GIÚP TÔI BỚT NẶNG MỘT CHÚT!', 'There are six copies of the same map in the bag! Ask your friends: PLEASE HELP ME MAKE IT A BIT LIGHTER!'), said: V('Năm tấm bản đồ bay ra ngoài! Còn cái ô thì sao?', 'Out fly five maps! And what about the umbrella?'),
    gag: got => told(got.join(''), `${{ 请帮我: 'Xin giúp tôi', 别给我: 'Đừng' }[got[0]]} ${{ 减轻: 'giảm nhẹ', 介绍: 'giới thiệu' }[got[1]]} ${got[0] === '别给我' ? 'cho tôi ' : ''}${{ 一点儿: 'một chút', 五十年: 'năm mươi năm' }[got[2]]}.`, `${{ 请帮我: 'Please help me', 别给我: 'Don’t' }[got[0]]} ${{ 减轻: 'lighten it', 介绍: 'introduce it' }[got[1]]}${got[0] === '别给我' ? ' for me' : ''} ${{ 一点儿: 'a bit', 五十年: 'for fifty years' }[got[2]]}.`, [
      V('Mọi người khoanh tay đứng nhìn. GIÚP TÔI là 帮我.', 'Everybody folds their arms and watches. HELP ME is 帮我.'), V('“Đây là bản đồ số một. Đây là bản đồ số hai...” GIẢM NHẸ là 减轻.', '“This is map number one. This is map number two...” To LIGHTEN is 减轻.'), V('Sa Tăng đặt đồng hồ hẹn giờ, rồi ngồi xuống ghế. MỘT CHÚT là 一点儿.', 'Sandy sets an alarm clock, and takes a seat. A BIT is 一点儿.')], got, ['请帮我', '减轻', '一点儿']) },
  { slots: [['雨伞', '月亮'], ['待在', '忘了'], ['这里', '名字']], want: ['雨伞', '待在', '这里'], about: ['待', '在', '这里'], line: lineOf('rv_s59_ask_stay'), does: actC,
    say: V('Trời tạnh rồi, chẳng cần mang ô. Bảo nó: CÁI Ô Ở LẠI ĐÂY!', 'The rain is over, and nobody needs an umbrella. Say: THE UMBRELLA STAYS HERE!'),
    gag: got => told(got.join(''), `${{ 雨伞: 'Cái ô', 月亮: 'Mặt trăng' }[got[0]]} ${{ 待在: 'ở lại', 忘了: 'quên mất' }[got[1]]} ${{ 这里: got[1] === '待在' ? 'đây' : 'chỗ này', 名字: got[1] === '待在' ? 'trong cái tên' : 'tên mình' }[got[2]]}.`, `The ${{ 雨伞: 'umbrella', 月亮: 'moon' }[got[0]]} ${{ 待在: 'stays', 忘了: 'has forgotten' }[got[1]]} ${{ 这里: got[1] === '待在' ? 'here' : 'this place', 名字: got[1] === '待在' ? 'in a name' : 'its name' }[got[2]]}.`, [
      V('Mặt trăng tụt xuống băng chuyền, quay vòng vòng. CÁI Ô là 雨伞.', 'The moon slides down onto the belt, and goes round and round. The UMBRELLA is 雨伞.'), V('Cái ô đứng ngẩn ra: “Tôi là ai? Đây là đâu?” Ở LẠI là 待在.', 'The umbrella stares. “Who am I? Where is this?” To STAY is 待在.'), V('Cái ô chui vào quyển danh sách, nằm giữa hai dòng. Ở ĐÂY là 这里.', 'The umbrella climbs into the passenger list, and lies down between two lines. HERE is 这里.')], got, ['雨伞', '待在', '这里']) },
];

type Pile = 'pack' | 'box' | 'maps' | 'stay';
const PILE: Spot<Pile>[] = [
  { k: 'box', x: -4.2, open: 'vsqbox', full: 'vslbox', is: V('Đây là cái thùng to nhất, có nẹp hai bên.', 'This is the biggest box, with two bands round it.') },
  { k: 'stay', x: -1.4, open: 'vsqstay', full: 'vslstay', is: V('Đây là cái ô, cắm trong một cái chậu.', 'This is the umbrella, in a tub.') },
  { k: 'maps', x: 1.4, open: 'vsqmaps', full: 'vslmaps', is: V('Đây là chồng bản đồ, tấm nào cũng giống nhau.', 'This is a pile of maps, and they are all the same.') },
  { k: 'pack', x: 4.2, open: 'vsqpack', full: 'vslpack', is: V('Đây là cái túi có hai quai để đeo lên lưng.', 'This is the bag with two straps for your back.') },
];
const UNPACK: Told<Pile>[] = [
  { need: 'box', key: 'rv_s59_load_box', words: [HEAVY], meant: V('那个大箱子太重了，别带走: cái thùng to NẶNG quá, đừng mang đi.', '那个大箱子太重了，别带走: the big box is too HEAVY, leave it.'), said: V('Trong thùng có quả tạ! Kim cân tụt hẳn xuống. Nghe tiếp.', 'There was an iron weight in it! Down goes the needle. Listen on.') },
  { need: 'maps', key: 'rv_s59_load_maps', words: ['减轻'], meant: V('少带几张地图，可以减轻一点儿: bớt mấy tấm bản đồ cho NHẸ ĐI.', '少带几张地图，可以减轻一点儿: fewer maps, and it gets LIGHTER.'), said: V('Giữ một tấm là đủ! Kim cân nhích xuống nữa. Nghe tiếp.', 'One map will do! The needle goes down some more. Listen on.') },
  { need: 'stay', key: 'rv_s59_load_stay', words: ['待'], meant: V('不下雨了，雨伞待在这儿吧: hết mưa rồi, cái ô Ở LẠI đây nhé.', '不下雨了，雨伞待在这儿吧: no more rain, so the umbrella STAYS.'), said: V('Cái ô cuối cùng cũng được nghỉ! Còn một món.', 'The umbrella can rest at last! One thing is left.') },
  { need: 'pack', key: 'rv_s59_load_pack', words: ['背包', '背'], meant: V('背包你自己背着吧: BA LÔ thì bạn tự ĐEO nhé.', '背包你自己背着吧: CARRY the BACKPACK on your own back.'), said: V('', '') },
];

const THREE: Record<string, Step> = {
  rv_s59c_intro: yard(halves(tell({
    who: 'villager', name: () => XIAO, line: () => 'rv_s59_heap', next: 'rv_s59c_teach1', watch: ROOM,
    enter: () => { fresh(); show('vsheap', -2.8, -4.2, .92); clerk(-.2, -2.6, { r: -.4 }); xiao(1.5, -2.4, { r: -.4, mood: 'wave' }); show('vsbrolly', 4.3, -4.3, .66); place(4.9, .7); },
    text: () => V('Cân chỉ 30, mà chỉ được mang 20. Phải bớt đồ thì túi thư mới xuống được!', 'The scale says 30, and only 20 may go. The mailbag comes down once the load is lighter!'),
  })), .46),
  rv_s59c_teach1: yard(teach({
    who: 'sandy', next: 'rv_s59c_signs',
    list: [
      { ch: '程', word: '过程', only: PARTS.程, say: V('禾 cây lúa ở bên trái. Viết 呈: 程, chặng đường. 过 đi qua + 程: QUÁ TRÌNH!', '禾, grain, is on the left. Write 呈: 程, a stretch of road. 过, to pass + 程: a PROCESS!'), does: alone('vsstudy') },
      { ch: '背', word: '背', say: V('北 hai người quay lưng, 月 thân thể: 背, cái lưng. Đọc bēi: ĐEO trên lưng!', '北, two people back to back, and 月, the body: 背, the back. Said bēi: to CARRY ON YOUR BACK!'), does: alone('vsschool') },
      { ch: '包', word: '背包', say: V('勹 ôm lấy 巳: 包, gói lại, cái túi. 背 + 包: BA LÔ!', '勹 wraps round 巳: 包, to wrap, a bag. 背 + 包: a BACKPACK!'), does: alone('vslaptop') },
    ],
    after: V('背 là việc làm, 背包 là cái túi: 背着背包, đeo ba lô!', '背 is what you do, and 背包 is the bag: 背着背包, with a backpack on your back!'),
  })),
  rv_s59c_signs: yard(impostor({
    who: 'sandy', words: ['过程', '背', '背包', '国籍', '签证', '停车', '登机', '安检', '加油站'], next: 'rv_s59c_hear1',
    say: V('Ba lô lăn xuống băng chuyền, xô đổ mấy tấm biển. Tấm nào sai chỗ?', 'The backpack rolled down the belt, and into the signs. Which one is wrong?'),
    after: V('Biển đâu vào đấy. Tiểu Mãn lục túi, vừa lục vừa kể!', 'The signs are back. Xiaoman digs in the bag, and talks while she digs!'),
    rounds: [
      { said: V('Đúng! Từng bậc từng bậc tới ngôi sao: 过程. Thêm lượt nữa.', 'Right! Step by step up to the star: 过程. Once more.'), stands: [
        { hz: '背包', under: thing('vslaptop', .9), no: V('Cái túi có quai đeo, đựng sách: 背包 đúng rồi.', 'A bag with straps, full of books: 背包 is right.'), words: ['背包'] },
        { hz: '国籍', under: thing('vsstudy', .9), lies: true, truth: '过程', words: ['国籍', '过程'] },
        { hz: '签证', under: thing('vsvisa', .9), no: V('Trang giấy có con dấu đỏ: 签证 đúng rồi.', 'A page with a red stamp: 签证 is right.'), words: ['签证'] },
      ] },
      { said: V('Đúng! Cặp nằm trên lưng cậu bé: 背书包. Lượt cuối.', 'Right! The bag is on the boy’s back: 背书包. Last one.'), stands: [
        { hz: '停车', under: thing('vsschool', .9), lies: true, truth: '背书包', words: ['停车', '背'] },
        { hz: '过程', under: thing('vsstudy', .9), no: V('Đi từng bước từ dưới lên trên: 过程 đúng rồi.', 'Step by step, from the bottom to the top: 过程 is right.'), words: ['过程'] },
        { hz: '登机', under: thing('vsboard', .9), no: V('Bước lên máy bay: 登机 đúng rồi.', 'Up into the plane: 登机 is right.'), words: ['登机'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '背书包', under: thing('vsschool', .9), no: V('Đeo cặp đi học: 背书包 đúng rồi.', 'Off to school with a bag on his back: 背书包 is right.'), words: ['背'] },
        { hz: '加油站', under: thing('vopump', .9), no: V('Mái che đỏ và cột bơm: 加油站 đúng rồi.', 'A red roof and a pump: 加油站 is right.'), words: ['加油站'] },
        { hz: '安检', under: thing('vslaptop', .9), lies: true, truth: '背包', words: ['安检', '背包'] },
      ] },
    ],
  })),
  rv_s59c_hear1: yard(heard(XIAO, hearFour({
    row: FOUR_C, calls: CALLS_C, next: 'rv_s59c_ink1', name: () => XIAO, stand: () => {},
    label: V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), button: V('Hình này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Giọng Tiểu Mãn vọng ra từ trong túi. Nghe rồi tới đúng hình!', 'Xiaoman’s voice comes from inside the bag. Listen, and go to the right picture!'),
    after: V('Nghe từ trong túi mà vẫn rõ từng chữ!', 'Even from inside a bag, you heard every word!'),
  }))),
  rv_s59c_ink1: yard(mend({
    who: 'tripitaka', words: ['过程', '背', '背包'], trace: true, hide: true, next: 'rv_s59c_teach2',
    get only() { return { 程: PARTS.程 }; },
    holes: [
      { hz: '过程', at: 1, caption: V('quá trình', 'a process'), line: '过程' },
      { hz: '背书包', at: 0, caption: V('đeo cặp sách', 'to carry a school bag'), line: '背' },
      { hz: '背包', at: 1, caption: V('ba lô', 'a backpack'), line: '背包' },
    ],
    say: i => [V('Nhãn bị cọ vào băng chuyền, mòn hết chữ! “QUÁ TRÌNH”: chữ cuối, 程.', 'The belt has rubbed the labels blank! “A PROCESS”: the last character, 程.'), V('“ĐEO cặp sách”: chữ đầu, 背.', '“To CARRY a school bag”: the first character, 背.'), V('“BA LÔ”: chữ cuối, 包.', '“A BACKPACK”: the last character, 包.')][i],
    after: V('Nhãn rõ rồi. Nhưng cái cân vẫn kêu bíp bíp!', 'The labels are clear. But the scale still beeps!'),
  })),
  rv_s59c_teach2: yard(teach({
    who: 'tripitaka', next: 'rv_s59c_read',
    list: [
      { ch: '重', word: HEAVY, say: V('Lớp này chồng lên lớp kia: 重, đọc zhòng, NẶNG! Đọc chóng thì là “lại lần nữa”, một chữ khác nghĩa.', 'Layer upon layer: 重, said zhòng, HEAVY! Said chóng it means “again”, and that is another word.'), does: alone('vsheavy') },
      { ch: '轻', word: '减轻', only: PARTS.轻, say: V('车 xe ở bên trái. Viết nốt bên phải: 轻, xe không chở gì, nhẹ. 减 bớt + 轻: GIẢM NHẸ!', '车, a cart, is on the left. Write the rest: 轻, an empty cart, light. 减, less + 轻: to LIGHTEN!'), does: alone('vsmusic') },
      { ch: '待', word: '待', only: PARTS.待, say: V('彳 bước chân ở bên trái. Viết 寺: 待, đọc dāi, Ở LẠI một chỗ!', '彳, a step, is on the left. Write 寺: 待, said dāi, to STAY where you are!'), does: alone('vshome') },
    ],
    after: V('重 quá thì 减轻, cái gì không cần thì cho nó 待 ở đây!', 'Too 重? Then 减轻 it, and let what you don’t need 待 here!'),
  })),
  rv_s59c_read: yard(readTo({
    who: 'sandy', name: V('Giấy nhớ trong túi', 'Notes in the bag'), label: V('Đọc rồi tới đúng hình', 'Read and go there'), button: V('Để ở đây', 'Put it here'), words: [HEAVY, '减轻', '待'], row: EASE, next: 'rv_s59c_hear2',
    say: V('Trong túi còn ba mẩu giấy nhớ. Đọc từng mẩu: nó thuộc về hình nào?', 'There are three notes left in the bag. Read each one: which picture does it belong to?'),
    after: V('Ba mẩu giấy ra ngoài, túi nhẹ thêm tí xíu!', 'Three notes out, and the bag is a tiny bit lighter!'),
    notices: [
      { line: 'rv_s59_home', words: ['待'], need: 'home', meant: LINE_C.home, said: V('Đúng: mưa ngoài cửa sổ, sách trên tay! Mẩu tiếp theo.', 'Right: rain outside, and a book in the chair! Next note.') },
      { line: 'rv_s59_heavy', words: [HEAVY], need: 'heavy', meant: LINE_C.heavy, said: V('Đúng: đẩy mãi không nhúc nhích! Còn một mẩu.', 'Right: it won’t move an inch! One left.') },
      { line: 'rv_s59_music', words: ['减轻'], need: 'music', meant: LINE_C.music, said: V('', '') },
    ],
  })),
  rv_s59c_hear2: yard(heard(CLERK, hearFour({
    row: EASE, calls: EASE_CALLS, next: 'rv_s59c_say', name: () => CLERK, stand: () => {},
    label: V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), button: V('Hình này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Nhân viên giơ mấy mẩu giấy lên đọc cho cả hàng nghe. Nghe rồi tới đúng hình!', 'The clerk reads the notes to the whole queue. Listen, and go to the right picture!'),
    after: V('Nghe xong thấy nhẹ cả người!', 'You feel lighter already!'),
  }))),
  rv_s59c_say: yard(counted(() => { turnC = 0; }, errands(beside(askC), {
    who: 'wukong', words: ['背包', '太', HEAVY, '请', '帮', '减轻', '一点儿', '待', '在', '这里'], whole: true, next: 'rv_s59c_ink2',
    after: V('Cái ô cụp lại, vui vẻ nhường chỗ!', 'The umbrella folds itself up, and is glad to stay!'), rounds: ASKS_C,
  }))),
  rv_s59c_ink2: yard(mend({
    who: 'tripitaka', words: [HEAVY, '减轻', '待'], hide: true, next: 'rv_s59c_load',
    get only() { return { 减: PARTS.减, 轻: PARTS.轻, 待: PARTS.待 }; },
    holes: [
      { hz: '太重了', at: 1, caption: V('nặng quá', 'too heavy'), line: HEAVY },
      { hz: '减轻', at: [0, 1], caption: V('giảm nhẹ', 'to lighten'), line: '减轻' },
      { hz: '待在这里', at: 0, caption: V('ở lại đây', 'to stay here'), line: '待' },
    ],
    say: i => [V('Viết giấy dán lên đống hành lý, từ trí nhớ! “NẶNG quá”: chữ giữa, 重.', 'Write notes for the pile of luggage, from memory! “Too HEAVY”: the middle character, 重.'), V('“GIẢM NHẸ”: 减, rồi 轻.', '“To LIGHTEN”: 减, then 轻.'), V('“Ở LẠI đây”: chữ đầu, 待.', '“To STAY here”: the first character, 待.')][i],
    after: V('Dán xong rồi. Giờ dỡ đồ ra, tới khi cân chỉ đúng 20!', 'All done. Now unpack, until the scale says 20!'),
  })),
  rv_s59c_load: yard(heard(CLERK, filling(PILE, UNPACK, {
    label: V('Nghe rồi chọn đúng món', 'Listen and choose the thing'), words: [HEAVY, '减轻', '待', '背包', '背'], next: 'rv_s59c_pig', button: V('Món này', 'This thing'), slip: 'vssticker',
    say: V('Món nào mang đi, món nào ở lại? Nghe rồi tới đúng món!', 'What goes along, and what stays? Listen, and go to the right thing!'),
    oops: V('Chưa phải món này! Túi quay một vòng trên băng chuyền, thêm một miếng dán. Nghe lại nhé.', 'Not this one! The bag goes round on the belt, and gets one more sticker. Listen again.'),
    after: V('Kim cân đứng im ở số 20. Túi thư xanh từ từ hạ xuống!', 'The needle stops at 20. And slowly the blue mailbag comes down!'),
  }))),
  rv_s59c_pig: yard(readable(lies({
    words: ['过程', '背', HEAVY, '减轻'], next: 'rv_s59c_film',
    say: V('Lượt hai: Bát Giới trông cái cân. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: Pigsy looks after the scale. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới bước lên cân. Cái cân xin nghỉ phép.', 'Pigsy steps on the scale. The scale asks for a holiday.'),
    rounds: [
      { line: lineOf('rv_s59_heavy'), honest: true, words: [HEAVY], no: V('Đẩy toát mồ hôi mà thùng không nhúc nhích: 太重了 là đúng!', 'All that sweat, and it won’t move: 太重了 is true!'), scene: () => show('vsheavy', 1.4, .1, .95) },
      { line: lineOf('rv_s59_school'), honest: false, words: ['背'], no: V('Bạn này ngồi trên ghế, trên lưng chẳng 背 gì cả!', 'Somebody sits in a chair, and there is nothing on their back to 背!'), scene: () => show('vshome', 1.4, .1, .95) },
      { line: lineOf('rv_s59_study'), honest: true, words: ['过程'], no: V('Leo từng bậc, mồ hôi rơi mà vẫn cười: 过程虽然辛苦但很有趣 là đúng!', 'Step by step, sweating and smiling: 过程虽然辛苦但很有趣 is true!'), scene: () => show('vsstudy', 1.4, .1, .95) },
      { line: lineOf('rv_s59_music'), honest: false, words: ['减轻'], no: V('Người này đang đẩy cái thùng nặng, không có nhạc nào để 减轻 cả!', 'That is somebody with a heavy box, and no music to 减轻 anything!'), scene: () => show('vsheavy', 1.4, .1, .95) },
    ],
  }))),
  rv_s59c_film: yard(halves(tell({
    who: 'villager', name: () => XIAO, line: () => 'rv_s59_keys', next: 'rv_s59c_end', watch: ROOM,
    enter: () => { show('vskeys', -2.7, -4.1, .95); clerk(-.1, -2.6, { r: -.4 }); xiao(1.6, -2.4, { r: -.4, mood: 'cheer' }); show('vsscale', 4.4, -4.4, .6); place(4.9, .7); sfx.good(); },
    text: () => V('Hai mươi chiếc chìa khóa phòng! Thẻ nào cũng ghi cùng địa chỉ một quán trọ ven sông.', 'Twenty room keys! And every tag has the address of the same inn by a river.'),
  })), .5),
  rv_s59c_end: yard({
    who: 'wukong', read: true, apart: true, watch: () => ROOM, card: () => wonCard(SKY_C, g),
    buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('rv_s59a_intro') }],
    enter: () => { show('vskeys', -2.8, -3.9, .92); clerk(-.4, -2.7, { r: .2, mood: 'cheer' }); xiao(1.5, -2.5, { r: -.2, mood: 'cheer' }); place(4.9, .6); tomorrow(...SKY_C); sfx.win(); later(.6, () => say(lineOf('rv_s59_keys'))); },
    say: V('Túi thư đã xuống đất! Hai mươi chìa khóa, mà khách trọ đâu cả rồi? Hôm khác mình tới quán trọ xem nhé!', 'The mailbag is down! Twenty keys, but where are all the guests? Let’s go and see that inn another day!'),
  }, .5),
};

for (const [steps, from] of [[ONE, 'rv_s59a_intro'], [TWO, 'rv_s59b_intro'], [THREE, 'rv_s59c_intro']] as const) onMeadow(steps, from, V('Vali trên trời', 'The suitcase in the sky'));
