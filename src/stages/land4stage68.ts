// The press that works overtime (design/stage-68-plan.md): Stage 68, the fifteenth of Land 4 (HSK 4).
// Chapter 68A reads the work rota of the night shift and hands out the pay, chapter 68B passes only a sample that meets both standards, and chapter 68C follows the badges to the step that prints one line twice.
// A mistake never blames a worker: a wrong envelope prints a polite slip, and a smear rubs away. The fault belongs to a step, and the player stops the press at the doubled line.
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
export const PRESS_A = ['厂', '工厂', '工人', '干活儿', '打工', '工资', '加班'];
export const PRESS_B = ['辛苦', '收入', '赚', '经济', '质量', '标准', '合格'];
export const PRESS_C = ['严格', '负责', '负责人', '责任', '细心', '粗心'];

const PRINTER = V('Bác thợ in', 'The printer'), MANAGER = V('Trưởng ca', 'The shift leader');

/** In the factory, late at night. */
const hall = (s: Step): Step => { const { enter } = s; return at('factory')(Object.assign(s, { enter: () => { hour(-.3); enter?.(); } })); };
/** Somebody else than the one who stands there is heard. */
const heard = (who: typeof PRINTER, s: Step): Step => Object.assign(s, { name: () => who });
type Put = (x: number, z: number, more?: Partial<Guest>) => void;
const printer: Put = (x, z, more = {}) => put('printer', x, z, more), chief: Put = (x, z, more = {}) => put('manager', x, z, more), pig: Put = (x, z, more = {}) => put('pigsy', x, z, more);
/** Shows one thing alone while a character is taught. */
const alone = (what: Thing, size = 1.05) => (): void => { clearCloth(); show(what, 0, -2, size); shine(); };
/** What a chapter's orders do: the printer is glad when it is right, and the press spits out a polite slip or a smear when it is not. */
const acts = (turn: () => number, good: readonly Thing[], bad: Thing) => (right: boolean): void => {
  clearCloth(); if (right) printer(-1.6, .3, { r: .4, mood: 'cheer' }); else pig(-1.5, .3, { r: .3, mood: 'angry' });
  show(right ? good[turn()] : bad, 1.2, 0, .9); poof(right);
};
/** A jar with a question mark stands among the things to listen for: nobody speaks of it. */
const spare = (i: number): Row[string] => one(i, 'bmspare', 'Cái lọ có dấu hỏi. Không ai nhắc tới nó.', 'A jar with a question mark. Nobody spoke of it.', .9);
const FIND = V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), THIS = V('Hình này', 'This one'), MORE = V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.');
const GO = V('Đọc rồi tới đúng hình', 'Read and go there'), HERE = V('Đặt ở đây', 'Put it here');

// ---- Chapter 68A: Change of shift ---------------------------------------------------------------------------------------------------------
const FOUR_A: Row = {
  road: one(0, 'nfroad', 'Hai người đội mũ bảo hộ đang sửa đường: 工人们.', 'Two people in hard hats mend a road: 工人们.', .9),
  cars: one(1, 'nfcars', 'Chiếc xe mới chạy ra khỏi xưởng: 汽车厂.', 'A new car rolls out of the works: 汽车厂.', .9),
  garden: one(2, 'nfgarden', 'Ông cụ cầm xẻng trồng hoa: 喜欢干活儿.', 'An old man plants flowers with his spade: 喜欢干活儿.', .9),
  decade: one(3, 'nfdecade', 'Một người thợ, và tấm biển mười năm: 在工厂工作十年.', 'A worker, and a sign that says ten years: 在工厂工作十年.', .9),
};
const LINE_A = {
  cars: V('叔叔在一家汽车厂工作: XƯỞNG ô tô.', '叔叔在一家汽车厂工作: a car PLANT.'),
  decade: V('他爸爸在这家工厂工作十年了: NHÀ MÁY, mười năm.', '他爸爸在这家工厂工作十年了: ten years at this FACTORY.'),
  road: V('工人们正在忙着修这条马路: CÔNG NHÂN sửa đường.', '工人们正在忙着修这条马路: WORKERS mending the road.'),
  garden: V('爷爷虽然退休了，但还喜欢干活儿: ông vẫn thích LÀM VIỆC.', '爷爷虽然退休了，但还喜欢干活儿: he still likes to WORK.'),
  cafe: V('他暑假在一家咖啡店打工: hè đi LÀM THÊM.', '他暑假在一家咖啡店打工: a summer JOB in a café.'),
  payday: V('公司每个月十号发工资: ngày mười phát LƯƠNG.', '公司每个月十号发工资: WAGES on the tenth.'),
  late: V('哥哥今天晚上要在公司加班: tối nay TĂNG CA.', '哥哥今天晚上要在公司加班: he works OVERTIME tonight.'),
};
const CALLS_A: Call[] = [
  { need: 'garden', words: ['干活儿'], short: 'rv_s68_garden', full: 'rv_s68_garden_not', meant: LINE_A.garden },
  { need: 'cars', words: ['厂'], short: 'rv_s68_cars', full: 'rv_s68_cars_not', meant: LINE_A.cars },
  { need: 'road', words: ['工人'], short: 'rv_s68_road', full: 'rv_s68_road_not', meant: LINE_A.road },
  { need: 'decade', words: ['工厂'], short: 'rv_s68_decade', full: 'rv_s68_decade_not', meant: LINE_A.decade },
];
const SHIFTS: Row = {
  payday: one(0, 'nfpayday', 'Ngày mười, một phong bì tiền: 十号发工资.', 'The tenth, and an envelope of money: 十号发工资.', .9),
  late: one(1, 'nflate', 'Ngoài cửa sổ có trăng, trong phòng còn sáng đèn: 晚上加班.', 'The moon is up, and the desk lamp is still on: 晚上加班.', .9),
  spare: spare(2),
  cafe: one(3, 'nfcafe', 'Trời hè, tách cà phê, người bán đeo tạp dề: 在咖啡店打工.', 'A summer day, a cup of coffee, somebody in an apron: 在咖啡店打工.', .9),
};
const SHIFT_CALLS: Call[] = [
  { need: 'late', words: ['加班'], short: 'rv_s68_late', full: 'rv_s68_late_not', meant: LINE_A.late },
  { need: 'cafe', words: ['打工'], short: 'rv_s68_cafe', full: 'rv_s68_cafe_not', meant: LINE_A.cafe },
  { need: 'payday', words: ['工资'], short: 'rv_s68_payday', full: 'rv_s68_payday_not', meant: LINE_A.payday },
];

let turnA = 0;
const askA = (): void => { chief(-3.6, .2, { r: .4, mood: turnA === 0 ? 'wave' : '' }); show((['nfroad', 'nflate', 'nfpayday'] as const)[turnA] ?? 'nfpayday', 3.6, -.3, .7); };
const doA = acts(() => turnA, ['nfdecade', 'nflate', 'nfpayday'], 'nfsorry');
const actA = (_: string[], right: boolean): void => { doA(right); if (right) turnA++; };
const ASKS_A: Errand[] = [
  { slots: [['这个工人', '这只老虎'], ['在工厂', '在月亮上'], ['干活儿', '睡觉']], want: ['这个工人', '在工厂', '干活儿'], about: ['工人', '工厂', '干活儿'], line: lineOf('rv_s68_ask_work'), does: actA,
    say: V('Trưởng ca hỏi người đội mũ kia là ai. Nói: NGƯỜI CÔNG NHÂN NÀY LÀM VIỆC Ở NHÀ MÁY.', 'The shift leader asks about the one in the hat. Say: THIS WORKER WORKS AT THE FACTORY.'), said: V('Trưởng ca gật đầu, ghi tên vào bảng ca. Còn tối nay thì sao?', 'The shift leader nods and writes the name on the rota. And what about tonight?'),
    gag: got => told(got.join(''), `${{ 这个工人: 'Người công nhân này', 这只老虎: 'Con hổ này' }[got[0]]} ${{ 干活儿: 'làm việc', 睡觉: 'ngủ' }[got[2]]} ${{ 在工厂: 'ở nhà máy', 在月亮上: 'trên mặt trăng' }[got[1]]}.`, `This ${{ 这个工人: 'worker', 这只老虎: 'tiger' }[got[0]]} ${{ 干活儿: 'works', 睡觉: 'sleeps' }[got[2]]} ${{ 在工厂: 'at the factory', 在月亮上: 'on the moon' }[got[1]]}.`, [
      V('Nó đội mũ bảo hộ, thò móng vuốt ra bấm giờ vào ca. CÔNG NHÂN là 工人.', 'It puts on a hard hat and clocks in with one claw. A WORKER is 工人.'), V('Đi làm bằng thang thì tới sáng mai mới tới. NHÀ MÁY là 工厂.', 'By ladder, that takes until tomorrow morning. The FACTORY is 工厂.'), V('Tiếng ngáy to hơn cả tiếng máy in. LÀM VIỆC là 干活儿.', 'The snoring drowns out the press. To WORK is 干活儿.')], got, ['这个工人', '在工厂', '干活儿']) },
  { slots: [['他今天', '月亮今天'], ['晚上', '中午'], ['要加班', '要结婚']], want: ['他今天', '晚上', '要加班'], about: ['他', '晚上', '加班'], line: lineOf('rv_s68_ask_night'), does: actA,
    say: V('Bác thợ in ngáp dài. Nói hộ bác: HÔM NAY BUỔI TỐI ANH ẤY PHẢI TĂNG CA.', 'The printer gives a long yawn. Say it for them: TONIGHT HE HAS TO WORK OVERTIME.'), said: V('Cả ca đêm thở dài. May là sắp tới ngày lĩnh lương!', 'The whole night shift sighs. At least payday is near!'),
    gag: got => told(got.join(''), `${{ 晚上: 'Tối nay', 中午: 'Trưa nay' }[got[1]]} ${{ 他今天: 'anh ấy', 月亮今天: 'mặt trăng' }[got[0]]} phải ${{ 要加班: 'tăng ca', 要结婚: 'cưới' }[got[2]]}.`, `${{ 晚上: 'Tonight', 中午: 'At noon today' }[got[1]]} ${{ 他今天: 'he', 月亮今天: 'the moon' }[got[0]]} has to ${{ 要加班: 'work overtime', 要结婚: 'get married' }[got[2]]}.`, [
      V('Mặt trăng thì đêm nào chẳng trực! ANH ẤY là 他.', 'The moon is on duty every night anyway! HE is 他.'), V('Giữa trưa mà đã tăng ca thì ăn cơm lúc nào? BUỔI TỐI là 晚上.', 'Overtime at noon? And when is lunch? The EVENING is 晚上.'), V('Cả xưởng ném giấy vụn thay hoa. TĂNG CA là 加班.', 'The whole factory throws paper scraps for confetti. To work OVERTIME is 加班.')], got, ['他今天', '晚上', '要加班']) },
  { slots: [['工厂', '大猫'], ['每个月十号', '每天十点'], ['发工资', '发苹果']], want: ['工厂', '每个月十号', '发工资'], about: ['工厂', '月', '工资'], line: lineOf('rv_s68_ask_pay'), does: actA,
    say: V('Bát Giới hỏi bao giờ có tiền. Nói: NHÀ MÁY PHÁT LƯƠNG VÀO NGÀY MƯỜI HẰNG THÁNG.', 'Pigsy asks when the money comes. Say: THE FACTORY PAYS WAGES ON THE TENTH OF EVERY MONTH.'),
    gag: got => told(got.join(''), `${{ 工厂: 'Nhà máy', 大猫: 'Con mèo to' }[got[0]]} phát ${{ 发工资: 'lương', 发苹果: 'táo' }[got[2]]} ${{ 每个月十号: 'vào ngày mười hằng tháng', 每天十点: 'lúc mười giờ mỗi ngày' }[got[1]]}.`, `The ${{ 工厂: 'factory', 大猫: 'big cat' }[got[0]]} gives out ${{ 发工资: 'wages', 发苹果: 'apples' }[got[2]]} ${{ 每个月十号: 'on the tenth of every month', 每天十点: 'at ten every day' }[got[1]]}.`, [
      V('Nó trả bằng cá khô, tính theo con. NHÀ MÁY là 工厂.', 'It pays in dried fish, by the tail. The FACTORY is 工厂.'), V('Bát Giới xếp hàng từ chín giờ rưỡi, ngày nào cũng xếp! NGÀY MƯỜI HẰNG THÁNG là 每个月十号.', 'Pigsy queues from half past nine, every single day! The TENTH OF EVERY MONTH is 每个月十号.'), V('Phong bì lăn lông lốc khắp sàn. LƯƠNG là 工资.', 'The envelopes roll all over the floor. WAGES are 工资.')], got, ['工厂', '每个月十号', '发工资']) },
];

type Pay = 'of' | 'ot' | 'nf' | 'nt';
const ROTA: Spot<Pay>[] = [
  { k: 'nf', x: -4.2, open: 'nfqnf', full: 'nflnf', is: V('Dòng này: về lúc 17:00, ¥500.', 'This row: home at 17:00, ¥500.') },
  { k: 'ot', x: -1.4, open: 'nfqot', full: 'nflot', is: V('Dòng này: về lúc 22:00, ¥300.', 'This row: home at 22:00, ¥300.') },
  { k: 'nt', x: 1.4, open: 'nfqnt', full: 'nflnt', is: V('Dòng này: về lúc 17:00, ¥300.', 'This row: home at 17:00, ¥300.') },
  { k: 'of', x: 4.2, open: 'nfqof', full: 'nflof', is: V('Dòng này: về lúc 22:00, ¥500.', 'This row: home at 22:00, ¥500.') },
];
const PAID: Told<Pay>[] = [
  { need: 'of', key: 'rv_s68_to_of', words: ['工人', '加班', '工资'], meant: V('昨天加班了，工资五百块: CÓ TĂNG CA, LƯƠNG 500.', '昨天加班了，工资五百块: OVERTIME, and WAGES of 500.'), said: V('Đúng: 22 giờ mới về, 500 đồng! Người tiếp theo.', 'Right: home at 22:00, with 500! Next, please.') },
  { need: 'nt', key: 'rv_s68_to_nt', words: ['工人', '加班', '工资'], meant: V('昨天没加班，工资三百块: KHÔNG tăng ca, LƯƠNG 300.', '昨天没加班，工资三百块: NO overtime, and WAGES of 300.'), said: V('Đúng: về lúc trời còn sáng, 300 đồng! Còn hai người.', 'Right: home in daylight, with 300! Two to go.') },
  { need: 'ot', key: 'rv_s68_to_ot', words: ['工人', '加班', '工资'], meant: V('昨天加班了，工资三百块: CÓ TĂNG CA, LƯƠNG 300.', '昨天加班了，工资三百块: OVERTIME, and WAGES of 300.'), said: V('Đúng: người mới vào nghề, lương còn thấp. Người cuối!', 'Right: still learning the job, so the pay is lower. Last one!') },
  { need: 'nf', key: 'rv_s68_to_nf', words: ['工人', '加班', '工资'], meant: V('昨天没加班，工资五百块: KHÔNG tăng ca, LƯƠNG 500.', '昨天没加班，工资五百块: NO overtime, and WAGES of 500.'), said: V('', '') },
];

const ONE: Record<string, Step> = {
  rv_s68a_intro: hall(halves(tell({
    who: 'villager', name: () => PRINTER, line: () => 'rv_s68_again', next: 'rv_s68a_teach1', watch: ROOM,
    enter: () => { fresh(); show('nfpress', -2.5, -3.8, .85); printer(.3, -2.6, { r: -.3 }); chief(2, -2.7, { r: -.4 }); place(4.9, .7); },
    text: () => V('Ca đêm ở nhà máy in! Bác thợ in mệt lử, đút vào một tờ giấy. Máy nhả ra hai địa chỉ: tờ này “回声”, tờ kia “声村”, mỗi tờ có nửa tên làng! “今天晚上又要加班！”', 'The night shift at the print factory! A worn-out printer feeds in one sheet. Out come two addresses, “回声” and “声村”, each with half the name of the village! “今天晚上又要加班！”'),
  }))),
  rv_s68a_teach1: hall(teach({
    who: 'sandy', next: 'rv_s68a_signs',
    list: [
      { ch: '厂', word: '厂', say: V('Một nét ngang, một nét phẩy dài: mái nhà rộng trống trơn, 厂, XƯỞNG!', 'One line across, one long sweep down: a wide empty roof, 厂, a PLANT!'), does: alone('nfcars') },
      { ch: '工', word: '工厂', say: V('Cái thước thợ: 工, công việc. 工 + 厂: NHÀ MÁY!', 'A builder’s square: 工, work. 工 + 厂: a FACTORY!'), does: alone('nfdecade') },
      { ch: '人', word: '工人', say: V('Hai nét, một người đang bước: 人. 工 + 人: CÔNG NHÂN!', 'Two strokes, a person walking: 人. 工 + 人: a WORKER!'), does: alone('nfroad') },
      { ch: '活', word: '干活儿', only: PARTS.活, say: V('氵 nước ở bên trái. Viết 舌 cái lưỡi: 活, sống, và cả việc làm. 干 + 活 + 儿: LÀM VIỆC!', '氵, water, is on the left. Write 舌, a tongue: 活, alive, and also a job of work. 干 + 活 + 儿: to WORK!'), does: alone('nfgarden') },
    ],
    after: V('工人 ở 工厂 干活儿: ba chữ là thành một câu rồi!', '工人 干活儿 in a 工厂: that is nearly a whole sentence!'),
  })),
  rv_s68a_signs: hall(impostor({
    who: 'sandy', words: ['厂', '工厂', '工人', '干活儿', '月饼', '葡萄', '油'], next: 'rv_s68a_hear1',
    say: V('Máy in nhãn cho bảng ảnh của nhà máy, mà mỗi lượt lại nhầm một tấm. Tấm nào?', 'The press prints labels for the factory’s photo board, and gets one wrong each time. Which one?'),
    after: V('Nhãn đúng hết rồi. Giờ nghe bác thợ in kể!', 'The labels are right. Now listen to the printer!'),
    rounds: [
      { said: V('Đúng! Hai người sửa đường là 工人. Thêm lượt nữa.', 'Right! The two who mend the road are 工人. Once more.'), stands: [
        { hz: '汽车厂', under: thing('nfcars', .9), no: V('Ô tô chạy ra khỏi xưởng: 汽车厂 đúng rồi.', 'A car comes out of the works: 汽车厂 is right.'), words: ['厂'] },
        { hz: '月饼', under: thing('nfroad', .9), lies: true, truth: '工人', words: ['月饼', '工人'] },
        { hz: '干活儿', under: thing('nfgarden', .9), no: V('Ông cụ đang cuốc đất: 干活儿 đúng rồi.', 'The old man is digging: 干活儿 is right.'), words: ['干活儿'] },
      ] },
      { said: V('Đúng! Ông cụ đang làm việc: 干活儿. Lượt cuối.', 'Right! The old man is at work: 干活儿. Last one.'), stands: [
        { hz: '葡萄', under: thing('nfgarden', .9), lies: true, truth: '干活儿', words: ['葡萄', '干活儿'] },
        { hz: '工厂', under: thing('nfdecade', .9), no: V('Ống khói, mái răng cưa: 工厂 đúng rồi.', 'A chimney and a jagged roof: 工厂 is right.'), words: ['工厂'] },
        { hz: '工人', under: thing('nfroad', .9), no: V('Mũ bảo hộ và cái xẻng: 工人 đúng rồi.', 'Hard hats and a shovel: 工人 is right.'), words: ['工人'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '工人', under: thing('nfroad', .9), no: V('Hai người thợ trên đường: 工人 đúng rồi.', 'Two people at work on the road: 工人 is right.'), words: ['工人'] },
        { hz: '汽车厂', under: thing('nfcars', .9), no: V('Xe mới ra lò: 汽车厂 đúng rồi.', 'A brand new car: 汽车厂 is right.'), words: ['厂'] },
        { hz: '油', under: thing('nfdecade', .9), lies: true, truth: '工厂', words: ['油', '工厂'] },
      ] },
    ],
  })),
  rv_s68a_hear1: hall(heard(PRINTER, hearFour({
    row: FOUR_A, calls: CALLS_A, next: 'rv_s68a_ink1', name: () => PRINTER, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Bác thợ in kể về người quen cho đỡ buồn ngủ. Nghe rồi tới đúng hình!', 'The printer talks about friends and family to stay awake. Listen, and go to the right picture!'),
    after: V('Máy chạy ầm ầm mà bạn vẫn nghe ra!', 'You heard it all over the noise of the press!'),
  }))),
  rv_s68a_ink1: hall(mend({
    who: 'tripitaka', words: ['厂', '工厂', '工人', '干活儿'], trace: true, hide: true, next: 'rv_s68a_teach2',
    get only() { return { 活: PARTS.活 }; },
    holes: [
      { hz: '汽车厂', at: 2, caption: V('xưởng ô tô', 'a car plant'), line: '厂' },
      { hz: '工厂', at: 0, caption: V('nhà máy', 'a factory'), line: '工厂' },
      { hz: '工人', at: 1, caption: V('công nhân', 'a worker'), line: '工人' },
      { hz: '干活儿', at: 1, caption: V('làm việc', 'to work'), line: '干活儿' },
    ],
    say: i => [V('Mực dây lên bảng ca! “XƯỞNG ô tô”: chữ cuối, 厂.', 'Ink on the rota! “A car PLANT”: the last character, 厂.'), V('“NHÀ MÁY”: chữ đầu, 工.', '“A FACTORY”: the first character, 工.'), V('“CÔNG NHÂN”: chữ cuối, 人.', '“A WORKER”: the last character, 人.'), V('“LÀM VIỆC”: chữ giữa, 活.', '“To WORK”: the middle character, 活.')][i],
    after: V('Bảng ca đọc được rồi. Giờ tới chuyện tiền lương!', 'The rota can be read again. Now, about the pay!'),
  })),
  rv_s68a_teach2: hall(teach({
    who: 'tripitaka', next: 'rv_s68a_read',
    list: [
      { ch: '打', word: '打工', only: PARTS.打, say: V('扌 bàn tay ở bên trái. Viết 丁 cái đinh: 打, đóng, bắt tay vào. 打 + 工: đi LÀM THÊM!', '扌, a hand, is on the left. Write 丁, a nail: 打, to hit, to get to work. 打 + 工: to have a JOB!'), does: alone('nfcafe') },
      { ch: '资', word: '工资', only: PARTS.资, say: V('次 ở trên. Viết 贝 vỏ sò, tiền ngày xưa: 资, tiền của. 工 + 资: LƯƠNG!', '次 is on top. Write 贝, a shell, the money of long ago: 资, funds. 工 + 资: WAGES!'), does: alone('nfpayday') },
      { ch: '班', word: '加班', only: PARTS.班, say: V('Viết 王 ở bên trái, phần còn lại có sẵn: 班, ca làm. 加 thêm + 班: TĂNG CA!', 'Write 王 on the left; the rest is there: 班, a shift. 加, to add + 班: to work OVERTIME!'), does: alone('nflate') },
    ],
    after: V('打工 thì có 工资, 加班 thì có thêm quầng mắt!', '打工 brings 工资, and 加班 brings rings under your eyes!'),
  })),
  rv_s68a_read: hall(readTo({
    who: 'sandy', name: V('Giấy trên bảng tin', 'Notes on the notice board'), label: GO, button: HERE, words: ['打工', '工资', '加班'], row: SHIFTS, next: 'rv_s68a_hear2',
    say: V('Bảng tin của nhà máy có ba mẩu giấy. Đọc từng mẩu: nó nói về hình nào?', 'There are three notes on the factory’s notice board. Read each one: which picture is it about?'),
    after: V('Mẩu nào ra hình nấy!', 'Every note has its picture!'),
    notices: [
      { line: 'rv_s68_cafe', words: ['打工'], need: 'cafe', meant: LINE_A.cafe, said: V('Đúng: làm thêm ở quán cà phê! Mẩu tiếp theo.', 'Right: a summer job in a café! Next note.') },
      { line: 'rv_s68_payday', words: ['工资'], need: 'payday', meant: LINE_A.payday, said: V('Đúng: ngày mười, phong bì tiền! Còn một mẩu.', 'Right: the tenth, and an envelope! One left.') },
      { line: 'rv_s68_late', words: ['加班'], need: 'late', meant: LINE_A.late, said: V('', '') },
    ],
  })),
  rv_s68a_hear2: hall(heard(MANAGER, hearFour({
    row: SHIFTS, calls: SHIFT_CALLS, next: 'rv_s68a_say', name: () => MANAGER, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Trưởng ca đọc bảng tin qua loa, máy chạy rầm rầm. Nghe rồi tới đúng hình!', 'The shift leader reads the notice board over the loudspeaker, and the press rumbles on. Listen, and go to the right picture!'),
    after: V('Loa rè mà tai bạn vẫn thính!', 'A crackly loudspeaker, and very sharp ears!'),
  }))),
  rv_s68a_say: hall(counted(() => { turnA = 0; }, errands(beside(askA), {
    who: 'wukong', words: ['这个', '工人', '在', '工厂', '干活儿', '他', '今天', '晚上', '要', '加班', '每', '月', '十', '号', '发', '工资'], whole: true, next: 'rv_s68a_ink2',
    after: V('Trưởng ca đưa bạn cây bút: điền nốt bảng lương nhé!', 'The shift leader hands you a pen: fill in the pay sheet!'), rounds: ASKS_A,
  }))),
  rv_s68a_ink2: hall(mend({
    who: 'tripitaka', words: ['打工', '工资', '加班', '工厂'], hide: true, next: 'rv_s68a_pay',
    get only() { return { 打: PARTS.打, 资: PARTS.资, 班: PARTS.班 }; },
    holes: [
      { hz: '打工', at: 0, caption: V('làm thêm', 'to have a job'), line: '打工' },
      { hz: '工资', at: 1, caption: V('tiền lương', 'wages'), line: '工资' },
      { hz: '加班', at: 1, caption: V('tăng ca', 'to work overtime'), line: '加班' },
      { hz: '工厂', at: 1, caption: V('nhà máy', 'a factory'), line: '工厂' },
    ],
    say: i => [V('Viết vào bảng lương, từ trí nhớ! “LÀM THÊM”: chữ đầu, 打.', 'Fill in the pay sheet, from memory! “To have a JOB”: the first character, 打.'), V('“TIỀN LƯƠNG”: chữ cuối, 资.', '“WAGES”: the last character, 资.'), V('“TĂNG CA”: chữ cuối, 班.', '“To work OVERTIME”: the last character, 班.'), V('“NHÀ MÁY”: chữ cuối, 厂.', '“A FACTORY”: the last character, 厂.')][i],
    after: V('Bảng lương đủ rồi. Giờ phát phong bì!', 'The pay sheet is complete. Now hand out the envelopes!'),
  })),
  rv_s68a_pay: hall(heard(MANAGER, filling(ROTA, PAID, {
    label: V('Nghe rồi chọn đúng dòng', 'Listen and choose the row'), words: ['工人', '工资', '加班'], next: 'rv_s68a_pig', button: V('Phát ở đây', 'Pay this one'), slip: 'nfsorry',
    say: V('Bảng ca ghi giờ về và phong bì. Nghe hai điều: người đó CÓ TĂNG CA không, và LƯƠNG bao nhiêu!', 'The rota shows when each one went home, and the envelope. Listen for two things: was there OVERTIME, and how much are the WAGES?'),
    oops: V('Máy nhả ra một tờ giấy lịch sự: “对不起！” Nghe lại nhé.', 'The press prints a very polite slip: “对不起！” Listen again.'), after: V('Bốn phong bì, bốn người, không ai nhầm. Bảng ca khớp hết!', 'Four envelopes, four people, and no mix-up. The rota is right!'),
  }))),
  rv_s68a_pig: hall(readable(lies({
    words: ['工厂', '工人', '工资', '加班'], next: 'rv_s68a_end',
    say: V('Lượt hai: Bát Giới đọc bảng tin cho cả xưởng nghe. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: Pigsy reads the board to the whole factory. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới hỏi ăn đêm có được tính là 加班 không. Không ai trả lời.', 'Pigsy asks if a midnight snack counts as 加班. Nobody answers.'),
    rounds: [
      { line: lineOf('rv_s68_late'), honest: true, words: ['加班'], no: V('Trăng ngoài cửa sổ, đèn còn sáng: 晚上加班 nói đúng!', 'The moon outside, and the lamp still on: 晚上加班 is true!'), scene: () => show('nflate', 1.4, .1, .95) },
      { line: lineOf('rv_s68_road'), honest: false, words: ['工人'], no: V('Đây là ông cụ trồng hoa, đâu phải 工人们修马路!', 'That is an old man with his flowers, and not 工人们修马路!'), scene: () => show('nfgarden', 1.4, .1, .95) },
      { line: lineOf('rv_s68_payday'), honest: false, words: ['工资'], no: V('Đây là tách cà phê, đâu phải 发工资!', 'That is a cup of coffee, and not 发工资!'), scene: () => show('nfcafe', 1.4, .1, .95) },
      { line: lineOf('rv_s68_decade'), honest: true, words: ['工厂'], no: V('Tấm biển ghi 10 năm trước nhà máy: 在工厂工作十年了 nói đúng!', 'The sign by the factory says 10 years: 在工厂工作十年了 is true!'), scene: () => show('nfdecade', 1.4, .1, .95) },
    ],
  }))),
  rv_s68a_end: hall({
    who: 'wukong', read: true, apart: true, next: 'rv_s68b_intro', watch: () => ROOM, card: () => wonCard(PRESS_A, g),
    enter: () => { show('nfrota', -2.6, -3.8, .95); printer(-.1, -2.7, { r: .2, mood: 'cheer' }); chief(1.8, -2.6, { r: -.2, mood: 'cheer' }); place(4.9, .6); tomorrow(...PRESS_A); sfx.win(); },
    say: V('Bảng ca đúng, lương đúng: không ai làm sai cả! Vậy sao tờ in vẫn hỏng? Nghỉ ở đây hay đi tiếp?', 'The rota is right, and so is the pay: nobody did anything wrong! Then why do the labels still come out broken? Rest here, or go on?'),
  }),
};

// ---- Chapter 68B: A fair inspection -------------------------------------------------------------------------------------------------------
const FOUR_B: Row = {
  earn: one(0, 'nfearn', 'Thứ bảy, chủ nhật, rồi tiền rơi vào tay: 周末打工赚了钱.', 'Saturday, Sunday, and coins in a hand: 周末打工赚了钱.', .9),
  city: one(1, 'nfcity', 'Từ mấy căn nhà nhỏ thành nhà cao tầng: 经济发展很快.', 'Small houses, then taller and taller towers: 经济发展很快.', .9),
  dad: one(2, 'nfdad', '23:00, vẫn còn vác thùng, mồ hôi rơi: 非常辛苦.', '23:00, still carrying boxes, dripping with sweat: 非常辛苦.', .9),
  raise: one(3, 'nfraise', 'Chồng tiền thấp, rồi chồng tiền cao: 收入提高了.', 'A low pile of coins, then a high one: 收入提高了.', .9),
};
const LINE_B = {
  dad: V('爸爸每天工作到很晚，非常辛苦: rất VẤT VẢ.', '爸爸每天工作到很晚，非常辛苦: such HARD work.'),
  raise: V('换工作以后，他的收入提高了不少: THU NHẬP tăng.', '换工作以后，他的收入提高了不少: his INCOME went up.'),
  earn: V('他靠周末打工赚了一些生活费: KIẾM được tiền.', '他靠周末打工赚了一些生活费: he EARNED some money.'),
  city: V('这几年这里的经济发展很快: KINH TẾ phát triển.', '这几年这里的经济发展很快: the ECONOMY grew fast.'),
  shoes: V('这双鞋的质量非常好: CHẤT LƯỢNG rất tốt.', '这双鞋的质量非常好: very good QUALITY.'),
  voice: V('她的普通话说得很标准: nói rất CHUẨN.', '她的普通话说得很标准: a very STANDARD accent.'),
  goods: V('这些产品经过检查，全部合格: đều ĐẠT CHUẨN.', '这些产品经过检查，全部合格: all UP TO STANDARD.'),
};
const CALLS_B: Call[] = [
  { need: 'raise', words: ['收入'], short: 'rv_s68_raise', full: 'rv_s68_raise_not', meant: LINE_B.raise },
  { need: 'dad', words: ['辛苦'], short: 'rv_s68_dad', full: 'rv_s68_dad_not', meant: LINE_B.dad },
  { need: 'city', words: ['经济'], short: 'rv_s68_city', full: 'rv_s68_city_not', meant: LINE_B.city },
  { need: 'earn', words: ['赚'], short: 'rv_s68_earn', full: 'rv_s68_earn_not', meant: LINE_B.earn },
];
const CHECKS: Row = {
  spare: spare(0),
  goods: one(1, 'nfgoods', 'Ba cái thùng, thùng nào cũng có dấu tích: 全部合格.', 'Three boxes, and a tick on each of them: 全部合格.', .9),
  shoes: one(2, 'nfshoes', 'Đôi giày dưới kính lúp, năm ngôi sao: 质量非常好.', 'Shoes under a magnifying glass, five stars: 质量非常好.', .9),
  voice: one(3, 'nfvoice', 'Cô gái đọc bốn thanh, có dấu tích: 说得很标准.', 'A girl says the four tones, and gets a tick: 说得很标准.', .9),
};
const CHECK_CALLS: Call[] = [
  { need: 'voice', words: ['标准'], short: 'rv_s68_voice', full: 'rv_s68_voice_not', meant: LINE_B.voice },
  { need: 'goods', words: ['合格'], short: 'rv_s68_goods', full: 'rv_s68_goods_not', meant: LINE_B.goods },
  { need: 'shoes', words: ['质量'], short: 'rv_s68_shoes', full: 'rv_s68_shoes_not', meant: LINE_B.shoes },
];

let turnB = 0;
const askB = (): void => { chief(-3.6, .2, { r: .4, mood: turnB === 0 ? 'wave' : '' }); show((['nfdad', 'nfearn', 'nfgoods'] as const)[turnB] ?? 'nfgoods', 3.6, -.3, .7); };
const doB = acts(() => turnB, ['nfdad', 'nfraise', 'nfgoods'], 'nfsmear');
const actB = (_: string[], right: boolean): void => { doB(right); if (right) turnB++; };
const ASKS_B: Errand[] = [
  { slots: [['他', '月饼'], ['工作到很晚', '睡到很晚'], ['非常辛苦', '非常好吃']], want: ['他', '工作到很晚', '非常辛苦'], about: ['他', '工作', '辛苦'], line: lineOf('rv_s68_ask_hard'), does: actB,
    say: V('Nói một câu cho bác thợ in vui: ANH ẤY LÀM VIỆC TỚI KHUYA, RẤT VẤT VẢ.', 'Say something kind about the printer: HE WORKS UNTIL LATE, SUCH HARD WORK.'), said: V('Bác thợ in lau mắt. Trưởng ca hỏi tháng này bác kiếm được bao nhiêu.', 'The printer wipes away a tear. The shift leader asks about this month’s money.'),
    gag: got => told(got.join('，').replace('，', ''), `${{ 他: 'Anh ấy', 月饼: 'Bánh trung thu' }[got[0]]} ${{ 工作到很晚: 'làm việc', 睡到很晚: 'ngủ' }[got[1]]} tới muộn, rất ${{ 非常辛苦: 'vất vả', 非常好吃: 'ngon' }[got[2]]}.`, `${{ 他: 'He', 月饼: 'The mooncake' }[got[0]]} ${{ 工作到很晚: 'works', 睡到很晚: 'sleeps' }[got[1]]} until late, and it is very ${{ 非常辛苦: 'hard', 非常好吃: 'tasty' }[got[2]]}.`, [
      V('Bát Giới nhìn quanh: bánh nào? Ở đâu? ANH ẤY là 他.', 'Pigsy looks around: what mooncake? Where? HE is 他.'), V('Bác thợ in ước gì được như thế! LÀM VIỆC tới khuya là 工作到很晚.', 'The printer can only dream of it! To WORK until late is 工作到很晚.'), V('Bát Giới liếm thử tay áo dính mực: chẳng ngon gì. VẤT VẢ là 辛苦.', 'Pigsy licks an inky sleeve: not tasty at all. HARD, tiring is 辛苦.')], got, ['他', '工作到很晚', '非常辛苦']) },
  { slots: [['他这个月', '他的狗'], ['赚了', '吃了'], ['五百块', '五百碗饭']], want: ['他这个月', '赚了', '五百块'], about: ['他', '赚', '块'], line: lineOf('rv_s68_ask_earn'), does: actB,
    say: V('Đọc sổ lương cho trưởng ca: THÁNG NÀY ANH ẤY KIẾM ĐƯỢC NĂM TRĂM ĐỒNG.', 'Read out the pay book: THIS MONTH HE EARNED FIVE HUNDRED YUAN.'), said: V('Khớp với phong bì! Giờ tới chồng nhãn vừa in.', 'It matches the envelope! Now for the pile of new labels.'),
    gag: got => told(got.join(''), `${{ 他这个月: 'Tháng này anh ấy', 他的狗: 'Con chó của anh ấy' }[got[0]]} ${{ 赚了: 'kiếm được', 吃了: 'ăn hết' }[got[1]]} năm trăm ${{ 五百块: 'đồng', 五百碗饭: 'bát cơm' }[got[2]]}.`, `${{ 他这个月: 'This month he', 他的狗: 'His dog' }[got[0]]} ${{ 赚了: 'earned', 吃了: 'ate' }[got[1]]} five hundred ${{ 五百块: 'yuan', 五百碗饭: 'bowls of rice' }[got[2]]}.`, [
      V('Con chó vẫy đuôi, đòi mở tài khoản. THÁNG NÀY ANH ẤY là 他这个月.', 'The dog wags its tail and asks for a bank account. THIS MONTH HE is 他这个月.'), V('Tiền giấy vị mực, khó tiêu lắm. KIẾM được là 赚了.', 'Banknotes taste of ink and are hard to digest. EARNED is 赚了.'), V('Bát Giới nộp đơn xin việc ngay lập tức! NĂM TRĂM ĐỒNG là 五百块.', 'Pigsy applies for a job on the spot! FIVE HUNDRED YUAN is 五百块.')], got, ['他这个月', '赚了', '五百块']) },
  { slots: [['这些票', '这些老虎'], ['全部', '都不'], ['合格', '结婚了']], want: ['这些票', '全部', '合格'], about: ['票', '全部', '合格'], line: lineOf('rv_s68_ask_pass'), does: actB,
    say: V('Chồng nhãn này không có lỗi nào. Nói: NHỮNG TỜ NHÃN NÀY ĐỀU ĐẠT CHUẨN.', 'There is no fault in this pile. Say: ALL THESE LABELS ARE UP TO STANDARD.'),
    gag: got => told(got.join(''), `${{ 这些票: 'Những tờ nhãn này', 这些老虎: 'Mấy con hổ này' }[got[0]]} ${{ 全部: 'đều', 都不: 'đều không' }[got[1]]} ${{ 合格: 'đạt chuẩn', 结婚了: 'kết hôn' }[got[2]]}.`, `${{ 全部: 'All', 都不: 'None of' }[got[1]]} ${{ 这些票: 'these labels', 这些老虎: 'these tigers' }[got[0]]} are ${{ 合格: 'up to standard', 结婚了: 'married' }[got[2]]}.`, [
      V('Ai dám cầm thước lại đo chúng nó? NHỮNG TỜ NHÃN là 这些票.', 'And who will go and measure them? THESE LABELS are 这些票.'), V('Bác thợ in ngồi phịch xuống: in lại hết à? ĐỀU, TOÀN BỘ là 全部.', 'The printer sits down with a bump: print them all again? ALL of them is 全部.'), V('Hai tờ dính keo vào nhau thôi mà! ĐẠT CHUẨN là 合格.', 'They are only stuck together with glue! UP TO STANDARD is 合格.')], got, ['这些票', '全部', '合格']) },
];
/** The pay book beside the quality checklist: money in, money earned, how good, and how exact. */
const RECORD: Scene[] = [
  { strip: 'nfseqa', start: '这个月五百，□高了。', want: '收入', signs: ['质量', '标准', '收入'], line: 'rv_s68_seq_more', words: ['收入'], about: V('Tháng 11 là ¥300, tháng 12 là ¥500.', '¥300 in November, ¥500 in December.'), said: V('Đúng: THU NHẬP cao hơn! Dòng tiếp theo.', 'Right: a higher INCOME! Next line.'),
    oops: { 质量: ['nfshoes', V('质量 là chất lượng, tốt hay xấu. Đây là tiền thu vào mà!', '质量 is quality, good or bad. This is money coming in!')], 标准: ['nfvoice', V('标准 là cái mốc để so. Hai con số này là tiền mỗi tháng!', '标准 is something to measure by. These two numbers are money, month by month!')] } },
  { strip: 'nfseqb', start: '加班两小时，多□一百块。', want: '赚', signs: ['辛苦', '赚', '加班'], line: 'rv_s68_seq_earn', words: ['赚', '加班'], about: V('Thêm 2 tiếng ban đêm, thêm ¥100.', '2 more hours at night, ¥100 more.'), said: V('Đúng: KIẾM thêm một trăm! Giờ sang phiếu chất lượng.', 'Right: a hundred more EARNED! Now the quality checklist.'),
    oops: { 辛苦: ['nfdad', V('辛苦 là vất vả. Vất vả thật, nhưng đâu đếm bằng đồng!', '辛苦 is hard, tiring. True, but nobody counts that in yuan!')], 加班: ['nflate', V('加班 đã nằm ở đầu câu rồi. Tăng ca xong thì được gì?', '加班 is already at the start. And what does the overtime bring?')] } },
  { strip: 'nfseqc', start: '字看不清楚，□不好。', want: '质量', signs: ['质量', '收入', '辛苦'], line: 'rv_s68_seq_blur', words: ['质量'], about: V('Tờ nhãn này nhòe hết mực.', 'The ink has run all over this label.'), said: V('Đúng: CHẤT LƯỢNG kém! Còn dòng cuối.', 'Right: poor QUALITY! One line to go.'),
    oops: { 收入: ['nfraise', V('收入 là tiền thu vào. Tờ nhãn này có lĩnh lương đâu!', '收入 is money coming in. A label gets no wages!')], 辛苦: ['nfdad', V('辛苦 là vất vả. Người mới vất vả, còn đây là tờ giấy nhòe!', '辛苦 is hard, tiring. People get tired; this is a smudged piece of paper!')] } },
  { strip: 'nfseqd', start: '这张票的大小很□。', want: '标准', signs: ['辛苦', '收入', '标准'], line: 'rv_s68_seq_size', words: ['标准'], about: V('Đặt thước vào: vừa khít hai vạch đỏ.', 'Hold a ruler to it: exactly between the two red lines.'), said: V('', ''),
    oops: { 辛苦: ['nfdad', V('辛苦 là vất vả. Tờ nhãn nằm yên cho đo, vất vả gì!', '辛苦 is hard, tiring. The label only has to lie still!')], 收入: ['nfraise', V('收入 là thu nhập. Cái thước đo độ dài, đâu đo tiền!', '收入 is income. A ruler measures length, and not money!')] } },
];

type Sample = 'cs' | 'ds' | 'cb' | 'db';
const BENCH: Spot<Sample>[] = [
  { k: 'ds', x: -4.2, open: 'nfqds', full: 'nflds', is: V('Tờ này: vừa khung, nhưng nhòe mực.', 'This one: it fits the frame, but it is smeared.') },
  { k: 'db', x: -1.4, open: 'nfqdb', full: 'nfldb', is: V('Tờ này: nhòe mực, lại nhỏ hơn khung.', 'This one: smeared, and smaller than the frame.') },
  { k: 'cs', x: 1.4, open: 'nfqcs', full: 'nflcs', is: V('Tờ này: chữ rõ, vừa khung.', 'This one: clear print, and it fits the frame.') },
  { k: 'cb', x: 4.2, open: 'nfqcb', full: 'nflcb', is: V('Tờ này: chữ rõ, nhưng nhỏ hơn khung.', 'This one: clear print, but smaller than the frame.') },
];
const TESTED: Told<Sample>[] = [
  { need: 'ds', key: 'rv_s68_to_ds', words: ['标准', '质量', '合格'], meant: V('大小很标准，但是质量不好: cỡ CHUẨN, CHẤT LƯỢNG kém.', '大小很标准，但是质量不好: STANDARD size, poor QUALITY.'), said: V('Đúng: vừa khung mà nhòe, không đạt! Tờ tiếp theo.', 'Right: it fits, but it is smeared. Not passed! Next.') },
  { need: 'cs', key: 'rv_s68_to_cs', words: ['质量', '标准', '合格'], meant: V('质量很好，大小也标准，这张合格: cả hai đều tốt, ĐẠT.', '质量很好，大小也标准，这张合格: good on both, PASSED.'), said: V('Đúng: tờ duy nhất đạt cả hai! Còn hai tờ.', 'Right: the only one that meets both! Two left.') },
  { need: 'db', key: 'rv_s68_to_db', words: ['质量', '标准', '合格'], meant: V('质量不好，大小也不标准: CHẤT LƯỢNG kém, cỡ cũng KHÔNG CHUẨN.', '质量不好，大小也不标准: poor QUALITY, and NOT the STANDARD size.'), said: V('Đúng: hỏng cả hai! Tờ cuối.', 'Right: wrong on both! The last one.') },
  { need: 'cb', key: 'rv_s68_to_cb', words: ['质量', '标准', '合格'], meant: V('质量很好，但是大小不标准: CHẤT LƯỢNG tốt, cỡ KHÔNG CHUẨN.', '质量很好，但是大小不标准: good QUALITY, NOT the STANDARD size.'), said: V('', '') },
];

const TWO: Record<string, Step> = {
  rv_s68b_intro: hall(halves(tell({
    who: 'villager', name: () => MANAGER, line: () => 'rv_s68_check', next: 'rv_s68b_teach1', watch: ROOM,
    enter: () => { fresh(); show('nfhalves', -2.6, -3.8, .95); chief(-.1, -2.6, { r: -.2, mood: 'wave' }); printer(1.8, -2.6, { r: -.4 }); place(4.9, .7); },
    text: () => V('Trưởng ca đặt hai tờ nhãn hỏng lên bàn. Muốn công bằng thì đừng đoán, phải kiểm tra! “每一张票都要检查质量。”', 'The shift leader lays the two broken labels on the table. To be fair, don’t guess: inspect! “每一张票都要检查质量。”'),
  }))),
  rv_s68b_teach1: hall(teach({
    who: 'sandy', next: 'rv_s68b_signs',
    list: [
      { ch: '苦', word: '辛苦', only: PARTS.苦, say: V('艹 cỏ ở trên. Viết 古 cổ xưa: cỏ già thì đắng, 苦. 辛 cay + 苦 đắng: VẤT VẢ!', '艹, grass, is on top. Write 古, old: old grass is bitter, 苦. 辛, hot + 苦, bitter: HARD, tiring!'), does: alone('nfdad') },
      { ch: '收', word: '收入', only: PARTS.收, say: V('Bên trái có sẵn. Viết 攵 bàn tay làm việc: 收, thu về. 收 + 入 vào: THU NHẬP!', 'The left side is there. Write 攵, a hand at work: 收, to take in. 收 + 入, in: INCOME!'), does: alone('nfraise') },
      { ch: '赚', word: '赚', only: PARTS.赚, say: V('Viết 贝 tiền ở bên trái, 兼 có sẵn: 赚, KIẾM TIỀN!', 'Write 贝, money, on the left; 兼 is there: 赚, to EARN!'), does: alone('nfearn') },
      { ch: '济', word: '经济', only: PARTS.济, say: V('氵 nước ở bên trái. Viết 齐 đều nhau: 济, giúp qua sông. 经 + 济: KINH TẾ!', '氵, water, is on the left. Write 齐, even: 济, to help across. 经 + 济: the ECONOMY!'), does: alone('nfcity') },
    ],
    after: V('辛苦 một ngày, 赚 được tiền, 收入 tăng, 经济 cũng lên!', 'A 辛苦 day, some money 赚, a better 收入, and the 经济 grows too!'),
  })),
  rv_s68b_signs: hall(impostor({
    who: 'sandy', words: ['辛苦', '收入', '赚', '经济', '零食', '盐', '果汁'], next: 'rv_s68b_hear1',
    say: V('Máy in nhãn cho sổ lương, và lại nhầm. Tấm nào sai chỗ?', 'The press prints labels for the pay book, and slips again. Which one is in the wrong place?'),
    after: V('Sổ lương dán đúng nhãn cả rồi. Giờ nghe nhé!', 'The pay book has its labels. Now listen!'),
    rounds: [
      { said: V('Đúng! Chồng tiền cao lên là 收入高. Thêm lượt nữa.', 'Right! The pile of money grows: 收入高. Once more.'), stands: [
        { hz: '很辛苦', under: thing('nfdad', .9), no: V('23:00 còn vác thùng: 很辛苦 đúng rồi.', 'Still carrying boxes at 23:00: 很辛苦 is right.'), words: ['辛苦'] },
        { hz: '赚了', under: thing('nfearn', .9), no: V('Tiền rơi vào tay: 赚了 đúng rồi.', 'Coins drop into a hand: 赚了 is right.'), words: ['赚'] },
        { hz: '加盐', under: thing('nfraise', .9), lies: true, truth: '收入高', words: ['盐', '收入'] },
      ] },
      { said: V('Đúng! Nhà cao dần lên là 经济. Lượt cuối.', 'Right! Taller and taller towers: 经济. Last one.'), stands: [
        { hz: '零食', under: thing('nfcity', .9), lies: true, truth: '经济', words: ['零食', '经济'] },
        { hz: '收入高', under: thing('nfraise', .9), no: V('Chồng tiền bên phải cao hơn: 收入高 đúng rồi.', 'The pile on the right is higher: 收入高 is right.'), words: ['收入'] },
        { hz: '很辛苦', under: thing('nfdad', .9), no: V('Mồ hôi rơi thế kia: 很辛苦 đúng rồi.', 'Look at that sweat: 很辛苦 is right.'), words: ['辛苦'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '经济', under: thing('nfcity', .9), no: V('Cả vùng lớn lên từng năm: 经济 đúng rồi.', 'The whole town grows year by year: 经济 is right.'), words: ['经济'] },
        { hz: '果汁', under: thing('nfearn', .9), lies: true, truth: '赚了', words: ['果汁', '赚'] },
        { hz: '收入高', under: thing('nfraise', .9), no: V('Tiền nhiều hơn trước: 收入高 đúng rồi.', 'More money than before: 收入高 is right.'), words: ['收入'] },
      ] },
    ],
  })),
  rv_s68b_hear1: hall(heard(PRINTER, hearFour({
    row: FOUR_B, calls: CALLS_B, next: 'rv_s68b_ink1', name: () => PRINTER, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Bác thợ in vừa lau trục máy vừa kể chuyện tiền nong. Nghe rồi tới đúng hình!', 'The printer wipes the rollers and talks about money. Listen, and go to the right picture!'),
    after: V('Chuyện tiền nong, bạn nghe không sót đồng nào!', 'You did not miss a single coin!'),
  }))),
  rv_s68b_ink1: hall(mend({
    who: 'tripitaka', words: ['辛苦', '收入', '赚', '经济'], trace: true, hide: true, next: 'rv_s68b_teach2',
    get only() { return { 苦: PARTS.苦, 收: PARTS.收, 赚: PARTS.赚, 济: PARTS.济 }; },
    holes: [
      { hz: '辛苦', at: 1, caption: V('vất vả', 'hard, tiring'), line: '辛苦' },
      { hz: '收入', at: 0, caption: V('thu nhập', 'income'), line: '收入' },
      { hz: '赚钱', at: 0, caption: V('kiếm tiền', 'to earn money'), line: '赚' },
      { hz: '经济', at: 1, caption: V('kinh tế', 'the economy'), line: '经济' },
    ],
    say: i => [V('Mực bắn vào sổ lương! “VẤT VẢ”: chữ cuối, 苦.', 'A splash of ink on the pay book! “HARD, tiring”: the last character, 苦.'), V('“THU NHẬP”: chữ đầu, 收.', '“INCOME”: the first character, 收.'), V('“KIẾM tiền”: chữ đầu, 赚.', '“To EARN money”: the first character, 赚.'), V('“KINH TẾ”: chữ cuối, 济.', '“The ECONOMY”: the last character, 济.')][i],
    after: V('Sổ lương sạch rồi. Giờ học ba chữ của người kiểm tra!', 'The pay book is clean. Now three words that every inspector needs!'),
  })),
  rv_s68b_teach2: hall(teach({
    who: 'tripitaka', next: 'rv_s68b_read',
    list: [
      { ch: '质', word: '质量', only: PARTS.质, say: V('Phần trên có sẵn. Viết 贝 ở dưới: 质, bản chất. 质 + 量: CHẤT LƯỢNG!', 'The top is there. Write 贝 below: 质, what it is made of. 质 + 量: QUALITY!'), does: alone('nfshoes') },
      { ch: '标', word: '标准', only: PARTS.标, say: V('木 cái cọc ở bên trái. Viết 示 chỉ cho xem: 标, cái mốc. 标 + 准 đúng: TIÊU CHUẨN!', '木, a post, is on the left. Write 示, to show: 标, a mark. 标 + 准, exact: the STANDARD!'), does: alone('nfvoice') },
      { ch: '格', word: '合格', only: PARTS.格, say: V('木 ở bên trái. Viết 各 mỗi cái: 格, cái khung. 合 khớp + 格: ĐẠT CHUẨN!', '木 is on the left. Write 各, each: 格, a frame. 合, to fit + 格: UP TO STANDARD!'), does: alone('nfgoods') },
    ],
    after: V('质量 phải tốt, cỡ phải 标准: đủ cả hai mới 合格!', 'Good 质量 and 标准 size: only both together are 合格!'),
  })),
  rv_s68b_read: hall(readTo({
    who: 'sandy', name: V('Phiếu của phòng kiểm tra', 'Slips from the inspection room'), label: GO, button: HERE, words: ['质量', '标准', '合格'], row: CHECKS, next: 'rv_s68b_hear2',
    say: V('Phòng kiểm tra để lại ba tờ phiếu. Đọc từng tờ: nó đi với hình nào?', 'The inspection room has left three slips. Read each one: which picture does it go with?'),
    after: V('Bạn đọc phiếu kiểm tra như người trong nghề!', 'You read those slips like an old hand!'),
    notices: [
      { line: 'rv_s68_goods', words: ['合格'], need: 'goods', meant: LINE_B.goods, said: V('Đúng: thùng nào cũng có dấu tích! Phiếu tiếp theo.', 'Right: a tick on every box! Next slip.') },
      { line: 'rv_s68_shoes', words: ['质量'], need: 'shoes', meant: LINE_B.shoes, said: V('Đúng: đôi giày năm sao! Còn một.', 'Right: the five-star shoes! One left.') },
      { line: 'rv_s68_voice', words: ['标准'], need: 'voice', meant: LINE_B.voice, said: V('', '') },
    ],
  })),
  rv_s68b_hear2: hall(heard(MANAGER, hearFour({
    row: CHECKS, calls: CHECK_CALLS, next: 'rv_s68b_say', name: () => MANAGER, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Trưởng ca đọc phiếu kiểm tra. Nghe rồi tới đúng hình!', 'The shift leader reads out the inspection slips. Listen, and go to the right picture!'),
    after: V('Tai bạn 合格, đóng dấu!', 'Your ears are 合格. Stamped!'),
  }))),
  rv_s68b_say: hall(counted(() => { turnB = 0; }, errands(beside(askB), {
    who: 'wukong', words: ['他', '工作', '到', '很', '晚', '非常', '辛苦', '这个', '月', '赚', '五', '百', '块', '这些', '票', '全部', '合格'], whole: true, next: 'rv_s68b_ink2',
    after: V('Trưởng ca nhờ bạn viết phiếu kiểm tra!', 'The shift leader asks you to write the checklist!'), rounds: ASKS_B,
  }))),
  rv_s68b_ink2: hall(mend({
    who: 'tripitaka', words: ['质量', '标准', '合格', '收入'], hide: true, next: 'rv_s68b_record',
    get only() { return { 质: PARTS.质, 准: PARTS.准, 格: PARTS.格, 收: PARTS.收 }; },
    holes: [
      { hz: '质量', at: 0, caption: V('chất lượng', 'quality'), line: '质量' },
      { hz: '标准', at: 1, caption: V('tiêu chuẩn', 'the standard'), line: '标准' },
      { hz: '合格', at: 1, caption: V('đạt chuẩn', 'up to standard'), line: '合格' },
      { hz: '收入', at: 0, caption: V('thu nhập', 'income'), line: '收入' },
    ],
    say: i => [V('Viết phiếu kiểm tra từ trí nhớ! “CHẤT LƯỢNG”: chữ đầu, 质.', 'Write the checklist from memory! “QUALITY”: the first character, 质.'), V('“TIÊU CHUẨN”: chữ cuối, 准.', '“The STANDARD”: the last character, 准.'), V('“ĐẠT CHUẨN”: chữ cuối, 格.', '“Up to STANDARD”: the last character, 格.'), V('“THU NHẬP”: chữ đầu, 收.', '“INCOME”: the first character, 收.')][i],
    after: V('Giờ so sổ lương với phiếu kiểm tra, từng dòng một!', 'Now compare the pay book with the checklist, line by line!'),
  })),
  rv_s68b_record: hall(finishing(RECORD, {
    who: 'sandy', name: () => V('Sổ lương và phiếu kiểm tra', 'The pay book and the checklist'), label: V('Chữ nào còn thiếu?', 'Which word is missing?'), words: ['收入', '赚', '加班', '质量', '标准'], next: 'rv_s68b_samples', ask: V('Chọn chữ còn thiếu!', 'Choose the missing word!'), size: .95, from: .45,
    after: V('Tiền và chất lượng là hai chuyện khác nhau. Giờ xem hàng mẫu!', 'Money and quality are two different things. Now for the samples!'),
  })),
  rv_s68b_samples: hall(heard(MANAGER, filling(BENCH, TESTED, {
    label: V('Nghe rồi chọn đúng tờ mẫu', 'Listen and choose the sample'), words: ['质量', '标准', '合格'], next: 'rv_s68b_pig', button: V('Tờ này', 'This sample'), slip: 'nfsmear',
    say: V('Khung nét đứt là cỡ chuẩn. Nghe hai điều: 质量, mực có sạch không, và 大小, có vừa khung không!', 'The dashed frame is the standard size. Listen for two things: 质量, is the print clean, and 大小, does it fit the frame?'),
    oops: V('Mực dây ra một vệt! Lau đi, rồi nghe lại nhé.', 'A smear of ink! It rubs away. Listen again.'), after: V('Chỉ một tờ đạt cả hai tiêu chuẩn. Kiểm tra công bằng là thế!', 'Only one sample meets both standards. That is a fair inspection!'),
  }))),
  rv_s68b_pig: hall(readable(lies({
    words: ['质量', '合格', '辛苦', '经济'], next: 'rv_s68b_end',
    say: V('Lượt hai: Bát Giới làm người kiểm tra. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: Pigsy plays the inspector. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới tự đóng dấu 合格 lên bụng mình.', 'Pigsy stamps 合格 on his own belly.'),
    rounds: [
      { line: lineOf('rv_s68_shoes'), honest: false, words: ['质量'], no: V('Đây là ba cái thùng, đâu có đôi giày nào!', 'Those are three boxes. There are no shoes!'), scene: () => show('nfgoods', 1.4, .1, .95) },
      { line: lineOf('rv_s68_dad'), honest: true, words: ['辛苦'], no: V('23:00 còn vác thùng: 工作到很晚，非常辛苦 nói đúng!', 'Still carrying boxes at 23:00: 工作到很晚，非常辛苦 is true!'), scene: () => show('nfdad', 1.4, .1, .95) },
      { line: lineOf('rv_s68_goods'), honest: true, words: ['合格'], no: V('Ba thùng, ba dấu tích: 全部合格 nói đúng!', 'Three boxes, three ticks: 全部合格 is true!'), scene: () => show('nfgoods', 1.4, .1, .95) },
      { line: lineOf('rv_s68_city'), honest: false, words: ['经济'], no: V('Đây là cô gái đọc bốn thanh, đâu phải 经济发展!', 'That is a girl saying the four tones, and not 经济发展!'), scene: () => show('nfvoice', 1.4, .1, .95) },
    ],
  }))),
  rv_s68b_end: hall({
    who: 'wukong', read: true, apart: true, next: 'rv_s68c_intro', watch: () => ROOM, card: () => wonCard(PRESS_B, g),
    enter: () => { show('nfpress', -2.5, -3.8, .85); printer(.3, -2.7, { r: .1, mood: 'cheer' }); chief(2, -2.6, { r: -.2, mood: 'cheer' }); place(4.9, .6); tomorrow(...PRESS_B); sfx.win(); },
    say: V('Giấy tốt, mực tốt, thợ in cũng giỏi! Vậy lỗi nằm ở một bước nào đó, bước ấy in một dòng hai lần. Nghỉ ở đây hay đi tiếp?', 'Good paper, good ink, and a good printer! So the fault is in one of the steps, and that step prints a line twice. Rest here, or go on?'),
  }),
};

// ---- Chapter 68C: Who signs ---------------------------------------------------------------------------------------------------------------
const FOUR_C: Row = {
  phone: one(0, 'nfphone', 'Gọi thẳng cho người đeo thẻ có ngôi sao: 直接联系负责人.', 'A call straight to the badge with the star: 直接联系负责人.', .9),
  spare: spare(1),
  teacher: one(2, 'nfteacher', '99 điểm mà cô giáo vẫn trừ một: 要求非常严格.', '99 points, and the teacher still takes one off: 要求非常严格.', .9),
  library: one(3, 'nflibrary', 'Kệ sách, và người giữ chìa khóa: 负责管理图书馆.', 'Shelves of books, and somebody with the key: 负责管理图书馆.', .9),
};
const LINE_C = {
  teacher: V('王老师对学生的要求非常严格: rất NGHIÊM KHẮC.', '王老师对学生的要求非常严格: a very STRICT teacher.'),
  library: V('王老师负责管理图书馆: PHỤ TRÁCH thư viện.', '王老师负责管理图书馆: IN CHARGE of the library.'),
  phone: V('你可以直接联系负责人: gọi NGƯỜI PHỤ TRÁCH.', '你可以直接联系负责人: call the PERSON IN CHARGE.'),
  family: V('照顾孩子是父母的责任: TRÁCH NHIỆM của bố mẹ.', '照顾孩子是父母的责任: the parents’ RESPONSIBILITY.'),
  neat: V('她做事非常细心，很少出错: rất CẨN THẬN.', '她做事非常细心，很少出错: very CAREFUL.'),
  slip: V('你做题太粗心了，又写错了一个字: quá CẨU THẢ.', '你做题太粗心了，又写错了一个字: too CARELESS.'),
};
const CALLS_C: Call[] = [
  { need: 'library', words: ['负责'], short: 'rv_s68_library', full: 'rv_s68_library_not', meant: LINE_C.library },
  { need: 'phone', words: ['负责人'], short: 'rv_s68_phone', full: 'rv_s68_phone_not', meant: LINE_C.phone },
  { need: 'teacher', words: ['严格'], short: 'rv_s68_teacher', full: 'rv_s68_teacher_not', meant: LINE_C.teacher },
];
const CARE: Row = {
  slip: one(0, 'nfslip', 'Chữ 太 thiếu một chấm, bị khoanh đỏ: 又写错了一个字.', 'One 太 has lost its dot, and gets a red ring: 又写错了一个字.', .9),
  family: one(1, 'nffamily', 'Bố mẹ dắt tay đứa con: 照顾孩子.', 'A father and a mother hold a child’s hands: 照顾孩子.', .9),
  neat: one(2, 'nfneat', 'Kính lúp soi từng dòng, dòng nào cũng có dấu tích: 做事非常细心.', 'A magnifying glass, and a tick on every line: 做事非常细心.', .9),
  spare: spare(3),
};
const CARE_CALLS: Call[] = [
  { need: 'neat', words: ['细心'], short: 'rv_s68_neat', full: 'rv_s68_neat_not', meant: LINE_C.neat },
  { need: 'family', words: ['责任'], short: 'rv_s68_family', full: 'rv_s68_family_not', meant: LINE_C.family },
  { need: 'slip', words: ['粗心'], short: 'rv_s68_slip', full: 'rv_s68_slip_not', meant: LINE_C.slip },
];

let turnC = 0;
const askC = (): void => { chief(-3.6, .2, { r: .4, mood: turnC === 0 ? 'wave' : '' }); show((['nfneat', 'nflibrary', 'nfseqh'] as const)[turnC] ?? 'nfseqh', 3.6, -.3, .7); };
const doC = acts(() => turnC, ['nfneat', 'nfbdhead', 'nfseqh'], 'nfsorry');
const actC = (_: string[], right: boolean): void => { doC(right); if (right) turnC++; };
const ASKS_C: Errand[] = [
  { slots: [['他', '猫'], ['对质量的要求', '对月亮的要求'], ['非常严格', '非常好吃']], want: ['他', '对质量的要求', '非常严格'], about: ['他', '质量', '严格'], line: lineOf('rv_s68_ask_strict'), does: actC,
    say: V('Giới thiệu người soát chữ: YÊU CẦU CỦA ANH ẤY VỀ CHẤT LƯỢNG RẤT NGHIÊM.', 'Introduce the proofreader: HIS DEMANDS FOR QUALITY ARE VERY STRICT.'), said: V('Người soát chữ đỏ mặt. Trưởng ca hỏi: vậy ai nhận việc này?', 'The proofreader blushes. The shift leader asks: so who will take this on?'),
    gag: got => told(got.join(''), `Yêu cầu của ${{ 他: 'anh ấy', 猫: 'con mèo' }[got[0]]} về ${{ 对质量的要求: 'chất lượng', 对月亮的要求: 'mặt trăng' }[got[1]]} rất ${{ 非常严格: 'nghiêm', 非常好吃: 'ngon' }[got[2]]}.`, `${{ 他: 'His', 猫: 'The cat’s' }[got[0]]} demands for ${{ 对质量的要求: 'quality', 对月亮的要求: 'the moon' }[got[1]]} are very ${{ 非常严格: 'strict', 非常好吃: 'tasty' }[got[2]]}.`, [
      V('Cá phải tươi, gối phải mềm, không thì cào. ANH ẤY là 他.', 'Fresh fish and a soft pillow, or it scratches. HE is 他.'), V('Mặt trăng nghe thế, vội tròn lên cho đủ. CHẤT LƯỢNG là 质量.', 'The moon hears it and hurries to be full. QUALITY is 质量.'), V('Bát Giới xin nếm thử một yêu cầu. NGHIÊM là 严格.', 'Pigsy would like to taste a demand. STRICT is 严格.')], got, ['他', '对质量的要求', '非常严格']) },
  { slots: [['这件事', '这只猫'], ['由我', '由老虎'], ['负责', '加班']], want: ['这件事', '由我', '负责'], about: ['事', '由', '负责'], line: lineOf('rv_s68_ask_me'), does: actC,
    say: V('Cả phòng im lặng. Bạn giơ tay nói: VIỆC NÀY DO MÌNH PHỤ TRÁCH.', 'Nobody says a word. You put up your hand: I AM IN CHARGE OF THIS.'), said: V('Mọi người vỗ tay! Nhưng một mình bạn thì không xuể.', 'Everybody claps! But it is too much for one person.'),
    gag: got => told(got.join(''), `${{ 这件事: 'Việc này', 这只猫: 'Con mèo này' }[got[0]]} do ${{ 由我: 'tôi', 由老虎: 'con hổ' }[got[1]]} ${{ 负责: 'phụ trách', 加班: 'tăng ca' }[got[2]]}.`, `${{ 由我: 'I am', 由老虎: 'The tiger is' }[got[1]]} ${{ 负责: 'in charge of', 加班: 'working overtime on' }[got[2]]} ${{ 这件事: 'this job', 这只猫: 'this cat' }[got[0]]}.`, [
      V('Con mèo nhướng mày: ai phụ trách ai cơ? VIỆC NÀY là 这件事.', 'The cat raises an eyebrow: who is in charge of whom? THIS JOB is 这件事.'), V('Từ đó không ai dám nộp bài muộn. DO MÌNH là 由我.', 'After that, nobody dares to be late. BY ME is 由我.'), V('Bác thợ in lắc đầu lia lịa: đừng thêm giờ nữa! PHỤ TRÁCH là 负责.', 'The printer shakes a weary head: no more hours, please! To be IN CHARGE is 负责.')], got, ['这件事', '由我', '负责']) },
  { slots: [['检查票', '吃月饼'], ['是大家的', '是奶奶的'], ['责任', '生日']], want: ['检查票', '是大家的', '责任'], about: ['检查', '大家', '责任'], line: lineOf('rv_s68_ask_duty'), does: actC,
    say: V('Nói với cả xưởng: KIỂM TRA NHÃN LÀ TRÁCH NHIỆM CỦA MỌI NGƯỜI.', 'Tell the whole factory: CHECKING THE LABELS IS EVERYBODY’S RESPONSIBILITY.'),
    gag: got => told(got.join(''), `${{ 检查票: 'Kiểm tra nhãn', 吃月饼: 'Ăn bánh trung thu' }[got[0]]} là ${{ 责任: 'trách nhiệm', 生日: 'sinh nhật' }[got[2]]} của ${{ 是大家的: 'mọi người', 是奶奶的: 'bà' }[got[1]]}.`, `${{ 检查票: 'Checking labels', 吃月饼: 'Eating mooncakes' }[got[0]]} is ${{ 是大家的: 'everybody’s', 是奶奶的: 'Grandma’s' }[got[1]]} ${{ 责任: 'responsibility', 生日: 'birthday' }[got[2]]}.`, [
      V('Bát Giới đặt tay lên ngực: xin nhận trách nhiệm này! KIỂM TRA nhãn là 检查票.', 'Pigsy puts a hand on his heart: he accepts! To CHECK labels is 检查票.'), V('Bà đeo kính vào, soi từng tờ tới sáng. MỌI NGƯỜI là 大家.', 'Grandma puts on her glasses and checks until dawn. EVERYBODY is 大家.'), V('Có người đã thắp nến. Cẩn thận, toàn giấy! TRÁCH NHIỆM là 责任.', 'Somebody has lit candles. Careful, all this paper! RESPONSIBILITY is 责任.')], got, ['检查票', '是大家的', '责任']) },
];
/** The handover sheet: it blames a step and never a worker. */
const STEPS: Scene[] = [
  { strip: 'nfseqe', start: '最后一步由她□。', want: '负责', signs: ['加班', '负责', '粗心'], line: 'rv_s68_seq_who', words: ['负责'], about: V('4 bước. Người cầm kính lúp nhận bước cuối.', '4 steps. The one with the magnifying glass takes the last.'), said: V('Đúng: cô ấy PHỤ TRÁCH bước 4! Xem cô ấy làm nhé.', 'Right: she is IN CHARGE of step 4! See how she does it.'),
    oops: { 加班: ['nflate', V('加班 là làm thêm giờ. Tranh nói ai nhận bước nào, đâu nói mấy giờ!', '加班 is to work extra hours. The picture says who takes which step, and not when!')], 粗心: ['nfslip', V('粗心 là cẩu thả. Đừng vội trách ai, người ta mới nhận việc!', '粗心 is careless. Don’t blame anybody: she has only just taken the job!')] } },
  { strip: 'nfseqf', start: '每个字都看两遍，非常□。', want: '细心', signs: ['粗心', '责任', '细心'], line: 'rv_s68_seq_twice', words: ['细心'], about: V('Dòng nào cũng có hai dấu tích.', 'Every line has two ticks.'), said: V('Đúng: rất CẨN THẬN! Bước 4 không có lỗi. Còn bước 3?', 'Right: very CAREFUL! Step 4 is fine. And step 3?'),
    oops: { 粗心: ['nfslip', V('粗心 thì sót lỗi. Đây dòng nào cũng soi hai lần!', 'If you are 粗心, you miss things. Here every line is checked twice!')], 责任: ['nffamily', V('责任 là trách nhiệm, sau 非常 phải là một tính tình!', '责任 is a responsibility, and after 非常 comes what somebody is like!')] } },
  { strip: 'nfseqg', start: '第三步太□了，少看了一行。', want: '粗心', signs: ['粗心', '细心', '严格'], line: 'rv_s68_seq_skip', words: ['粗心'], about: V('Bước 3: có một dòng không ai đánh dấu.', 'Step 3: one line has no tick.'), said: V('Đúng: BƯỚC này sơ sài quá, đâu phải lỗi của ai! Còn dòng cuối.', 'Right: the STEP is too careless, and it is nobody’s fault! One line to go.'),
    oops: { 细心: ['nfneat', V('细心 thì đâu có sót. Nhìn ô nét đứt màu đỏ kìa!', '细心 leaves nothing out. Look at the dashed red box!')], 严格: ['nfteacher', V('严格 là nghiêm khắc: thiếu một dấu tích là không cho qua rồi!', '严格 is strict: with a tick missing, it would never have passed!')] } },
  { strip: 'nfseqh', start: '检查是大家的□。', want: '责任', signs: ['负责人', '责任', '工资'], line: 'rv_s68_seq_all', words: ['责任'], about: V('Năm người đứng quanh một tờ nhãn.', 'Five people around one label.'), said: V('', ''),
    oops: { 负责人: ['nfphone', V('负责人 là một người. Kiểm tra là một việc, đâu phải một người!', '负责人 is a person. Checking is a job, and not a person!')], 工资: ['nfpayday', V('工资 là tiền lương. Kiểm tra mà ra lương thì Bát Giới thức cả đêm!', '工资 is wages. If checking were wages, Pigsy would be up all night!')] } },
];

type Person = 'a' | 'b' | 'c' | 'd';
type Role = 'zi' | 'size' | 'paper' | 'head';
const PLACES: Record<Person, number> = { a: -4.2, b: -1.4, c: 1.4, d: 4.2 }, PEOPLE = Object.keys(PLACES) as Person[];
const BADGE: Record<Role, Both2> = { zi: V('Thẻ ghi 字: người này soát chữ.', 'The badge says 字: this one checks the characters.'), size: V('Thẻ ghi 大小: người này đo cỡ.', 'The badge says 大小: this one checks the size.'), paper: V('Thẻ ghi 纸: người này xem giấy.', 'The badge says 纸: this one checks the paper.'), head: V('Thẻ ghi 负责人: đây là người phụ trách.', 'The badge says 负责人: this is the person in charge.') };
type Both2 = ReturnType<typeof V>;
const TO_ZI = V('请找负责检查字的人: người PHỤ TRÁCH soát CHỮ.', '请找负责检查字的人: whoever is IN CHARGE of checking CHARACTERS.'), TO_HEAD = V('请找这里的负责人: tìm NGƯỜI PHỤ TRÁCH ở đây.', '请找这里的负责人: the PERSON IN CHARGE here.');
/** Between two rounds the badges change hands, so that the same words lead to somebody else: the badge counts and not the face. */
const HANDS: { who: Record<Person, Role>; need: Person; key: string; words: string[]; meant: Both2; next: Both2 }[] = [
  { who: { a: 'paper', b: 'zi', c: 'head', d: 'size' }, need: 'b', key: 'rv_s68_to_zi', words: ['负责'], meant: TO_ZI, next: V('Đúng người soát chữ! Tới giờ đổi ca: mọi người đổi thẻ cho nhau.', 'That is the proofreader! Time to change shifts: everybody swaps badges.') },
  { who: { a: 'size', b: 'head', c: 'paper', d: 'zi' }, need: 'd', key: 'rv_s68_to_zi', words: ['负责'], meant: TO_ZI, next: V('Cũng câu ấy, mà người khác rồi: nhìn thẻ, đừng nhìn mặt! Lại đổi thẻ.', 'The same words, and somebody else: read the badge, not the face! They swap again.') },
  { who: { a: 'head', b: 'paper', c: 'zi', d: 'size' }, need: 'a', key: 'rv_s68_to_head', words: ['负责人'], meant: TO_HEAD, next: V('Đúng người phụ trách! Đổi thẻ lần cuối.', 'That is the person in charge! One last swap.') },
  { who: { a: 'zi', b: 'size', c: 'head', d: 'paper' }, need: 'c', key: 'rv_s68_to_head', words: ['负责人'], meant: TO_HEAD, next: V('', '') },
];
let hand = 0;
const card = (p: Person, r = hand): Thing => `nfb${p}${HANDS[r].who[p]}`;
const line4 = (): void => { clearCloth(); for (const p of PEOPLE) show(card(p), PLACES[p], -.7, .92); };
const badges = (): Step => {
  const s = byEar(craft, {
    who: 'villager', kind: 'T10', words: ['负责', '负责人'], from: [2.8, 4.8], folk: [], next: 'rv_s68c_stop', watch: FOUR, enter: () => { hand = 0; line4(); }, calm: line4,
    spots: Object.fromEntries(PEOPLE.map(p => [p, { x: PLACES[p], z: 1.1, y: 3.4, button: V('Người này', 'This person') }])),
    say: V('Bốn người, bốn thẻ: thẻ ghi việc người đó kiểm tra. Trưởng ca cần ai? Nghe rồi đọc thẻ!', 'Four people, four badges, and each says what that person checks. Whom does the shift leader need? Listen, and read the badges!'), after: () => V('Người phụ trách ký tên: bước 3 in một dòng hai lần. Phải dừng máy lại!', 'The person in charge signs: step 3 prints one line twice. The press has to stop!'),
    rounds: () => HANDS.map((h, i): Heard => ({
      line: hears(h.key, h.key + '_not'), need: h.need, words: h.words, next: h.next, win: () => { burst(PLACES[h.need], 1.6, -.4, 30, [0xffc23a, 0xfff1cf, 0xff8a2a]); sfx.good(); hand = Math.min(i + 1, HANDS.length - 1); },
      wrong: id => { const m = both(BADGE[h.who[id as Person]], h.meant); return V(`${m.vi} Nghe lại nhé.`, `${m.en} Listen again.`); },
    })),
  });
  return readable(Object.assign(slip(s, t => { const p = t.id as Person; spread.delete(card(p)); show('nfsorry', PLACES[p], -.7, .92); burst(PLACES[p], 1.6, -.4, 26, [0x8f8aa8, 0xffffff]); }, line4, () => hand), { label: V('Nghe rồi tìm đúng người', 'Listen and find the person'), name: () => MANAGER }));
};

/** The player stops the press at the doubled line. It asks for no word, so it counts for none. */
const stop: Step = {
  who: 'villager', name: () => PRINTER, label: V('Dừng máy ở dòng in hai lần', 'Stop the press at the doubled line'), next: 'rv_s68c_pig', apart: true, max: 4, watch: () => FOUR,
  say: V('Dải giấy chạy qua, bốn mảnh địa chỉ. Mảnh nào in một dòng tới hai lần? Tới đó kéo cần dừng máy!', 'The strip of paper runs by, with four pieces of the address. Which piece has its line twice? Go there and pull the lever!'),
  after: V('Két! Máy đứng im. Bác thợ in vỗ vai chiếc máy: “Mày cũng 辛苦 rồi!”', 'Screech! The press stands still. The printer pats it on the side: “You are 辛苦 too!”'),
  enter: () => { clearCloth(); clearProps(); for (const p of PEOPLE) show(`nfrow${p}`, PLACES[p], -.7, .92); place(2.8, 4.8); },
  go: (): Target[] => PEOPLE.map((p): Target => ({ x: PLACES[p], z: 1.1, reach: 1.3, y: 3.4, id: p, button: V('Kéo cần', 'Pull the lever'), ...p === 'c'
    ? { act: () => { clearCloth(); show('nfpaused', 0, -1.9, 1.1); printer(-3.9, -1.2, { r: .4, mood: 'cheer' }); burst(0, 2, -1.2, 34, [0xe0523a, 0xffffff, 0xf2c14e]); solved(lineOf('rv_s68_stop')); } }
    : { no: V('Mảnh này chỉ có một dòng, in đúng một lần. Cho máy chạy tiếp, tìm mảnh có hai dòng y hệt nhau!', 'This piece has one line, printed once. Let it run, and look for two lines that are just the same!') } })),
};

const THREE: Record<string, Step> = {
  rv_s68c_intro: hall(halves(tell({
    who: 'villager', name: () => MANAGER, line: () => 'rv_s68_who', next: 'rv_s68c_teach1', watch: ROOM,
    enter: () => { fresh(); show('nfseqe', -2.6, -3.8, .95); chief(-.1, -2.6, { r: -.2, mood: 'wave' }); printer(1.8, -2.6, { r: -.4 }); place(4.9, .7); },
    text: () => V('Một tờ nhãn đi qua bốn bước, từ tay người này sang tay người khác. Trưởng ca hỏi cả xưởng, ai cũng nhìn xuống giày. “这件事由谁负责？”', 'A label goes through four steps, from hand to hand. The shift leader asks the whole factory, and everybody looks at their shoes. “这件事由谁负责？”'),
  }))),
  rv_s68c_teach1: hall(teach({
    who: 'sandy', next: 'rv_s68c_signs',
    list: [
      { ch: '严', word: '严格', say: V('Một hàng thẳng ở trên, mái 厂 che bên dưới: 严, nghiêm. 严 + 格 khuôn phép: NGHIÊM KHẮC!', 'A straight row on top, and the roof 厂 below: 严, stern. 严 + 格, a rule: STRICT!'), does: alone('nfteacher') },
      { ch: '负', word: '负责', say: V('Người cúi mình vác 贝 ở dưới: 负, vác lên vai. 负 + 责: PHỤ TRÁCH!', 'Somebody bends over 贝: 负, to carry on your back. 负 + 责: to be IN CHARGE!'), does: alone('nflibrary') },
      { ch: '责', word: '负责人', only: PARTS.责, say: V('Phần trên có sẵn. Viết 贝 ở dưới: 责, bổn phận. 负责 + 人: NGƯỜI PHỤ TRÁCH!', 'The top is there. Write 贝 below: 责, a duty. 负责 + 人: the PERSON IN CHARGE!'), does: alone('nfphone') },
    ],
    after: V('负责 là việc làm, 负责人 là người. Thêm 人 là thành người ngay!', '负责 is what you do, and 负责人 is who does it. Add 人, and there is a person!'),
  })),
  rv_s68c_signs: hall(impostor({
    who: 'sandy', words: ['严格', '负责', '负责人', '月饼', '葡萄', '零食'], next: 'rv_s68c_hear1',
    say: V('Bát Giới dán nhãn cho bảng phân công, mà đầu đang nghĩ tới bữa khuya. Tấm nào sai?', 'Pigsy puts labels on the duty board, with his mind on supper. Which one is wrong?'),
    after: V('Bảng phân công rõ ràng rồi. Giờ nghe nhé!', 'The duty board is clear. Now listen!'),
    rounds: [
      { said: V('Đúng! 99 điểm vẫn bị trừ một: 严格. Thêm lượt nữa.', 'Right! One off, even at 99: 严格. Once more.'), stands: [
        { hz: '葡萄', under: thing('nfteacher', .9), lies: true, truth: '严格', words: ['葡萄', '严格'] },
        { hz: '负责人', under: thing('nfphone', .9), no: V('Gọi cho người đeo thẻ sao: 负责人 đúng rồi.', 'A call to the one with the star: 负责人 is right.'), words: ['负责人'] },
        { hz: '我负责', under: thing('nflibrary', .9), no: V('Người giữ chìa khóa thư viện: 我负责 đúng rồi.', 'The one with the library key: 我负责 is right.'), words: ['负责'] },
      ] },
      { said: V('Đúng! Người giữ chìa khóa nói 我负责. Lượt cuối.', 'Right! The one with the key says 我负责. Last one.'), stands: [
        { hz: '负责人', under: thing('nfphone', .9), no: V('Thẻ đỏ có ngôi sao: 负责人 đúng rồi.', 'A red badge with a star: 负责人 is right.'), words: ['负责人'] },
        { hz: '严格', under: thing('nfteacher', .9), no: V('Cô giáo cau mày: 严格 đúng rồi.', 'Look at that frown: 严格 is right.'), words: ['严格'] },
        { hz: '零食', under: thing('nflibrary', .9), lies: true, truth: '我负责', words: ['零食', '负责'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '我负责', under: thing('nflibrary', .9), no: V('Cầm chìa khóa là nhận việc: 我负责 đúng rồi.', 'Whoever holds the key has the job: 我负责 is right.'), words: ['负责'] },
        { hz: '月饼', under: thing('nfphone', .9), lies: true, truth: '负责人', words: ['月饼', '负责人'] },
        { hz: '严格', under: thing('nfteacher', .9), no: V('99 điểm vẫn chưa vừa lòng: 严格 đúng rồi.', '99 points, and still not good enough: 严格 is right.'), words: ['严格'] },
      ] },
    ],
  })),
  rv_s68c_hear1: hall(heard(MANAGER, hearFour({
    row: FOUR_C, calls: CALLS_C, next: 'rv_s68c_ink1', name: () => MANAGER, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Trưởng ca kể ai nhận việc gì. Nghe rồi tới đúng hình!', 'The shift leader explains who does what. Listen, and go to the right picture!'),
    after: V('负责 hay 负责人, bạn nghe ra ngay!', '负责 or 负责人, you heard the difference!'),
  }))),
  rv_s68c_ink1: hall(mend({
    who: 'tripitaka', words: ['严格', '负责', '负责人'], trace: true, hide: true, next: 'rv_s68c_teach2',
    get only() { return { 责: PARTS.责 }; },
    holes: [
      { hz: '严格', at: 0, caption: V('nghiêm khắc', 'strict'), line: '严格' },
      { hz: '我负责', at: 1, caption: V('tôi phụ trách', 'I am in charge'), line: '负责' },
      { hz: '负责人', at: [1, 2], caption: V('người phụ trách', 'the person in charge'), line: '负责人' },
    ],
    say: i => [V('Dầu máy nhỏ lên bảng phân công! “NGHIÊM KHẮC”: chữ đầu, 严.', 'Machine oil on the duty board! “STRICT”: the first character, 严.'), V('“Tôi PHỤ TRÁCH”: chữ giữa, 负.', '“I am IN CHARGE”: the middle character, 负.'), V('“NGƯỜI PHỤ TRÁCH”: 责, rồi 人.', '“The PERSON IN CHARGE”: 责, then 人.')][i],
    after: V('Bảng phân công sạch rồi. Giờ xem ai làm việc thế nào!', 'The duty board is clean. Now see how the work gets done!'),
  })),
  rv_s68c_teach2: hall(teach({
    who: 'tripitaka', next: 'rv_s68c_read',
    list: [
      { ch: '任', word: '责任', say: V('亻 người đứng cạnh 壬 cái gánh: 任, gánh lấy. 责 + 任: TRÁCH NHIỆM!', '亻, a person, beside 壬, a load: 任, to take it on. 责 + 任: RESPONSIBILITY!'), does: alone('nffamily') },
      { ch: '细', word: '细心', only: PARTS.细, say: V('纟 sợi tơ ở bên trái. Viết 田 thửa ruộng: 细, nhỏ như tơ. 细 + 心: CẨN THẬN!', '纟, a silk thread, is on the left. Write 田, a field: 细, fine. 细 + 心, the heart: CAREFUL!'), does: alone('nfneat') },
      { ch: '粗', word: '粗心', only: PARTS.粗, say: V('米 hạt gạo ở bên trái. Viết 且: 粗, gạo xay dối, thô. 粗 + 心: CẨU THẢ!', '米, rice, is on the left. Write 且: 粗, coarse. 粗 + 心: CARELESS!'), does: alone('nfslip') },
    ],
    after: V('细心 với 粗心 chỉ khác nhau một chữ, mà khác nhau cả một tờ nhãn!', '细心 and 粗心 differ by one character, and that is the difference between a good label and a bad one!'),
  })),
  rv_s68c_read: hall(readTo({
    who: 'sandy', name: V('Giấy trên cửa phòng trực', 'Notes on the duty room door'), label: GO, button: HERE, words: ['责任', '细心', '粗心'], row: CARE, next: 'rv_s68c_hear2',
    say: V('Trên cửa phòng trực có ba tờ giấy. Đọc từng tờ: nó nói về hình nào?', 'There are three notes on the door of the duty room. Read each one: which picture is it about?'),
    after: V('Bạn đọc thật 细心!', 'That was very 细心 reading!'),
    notices: [
      { line: 'rv_s68_family', words: ['责任'], need: 'family', meant: LINE_C.family, said: V('Đúng: bố mẹ và đứa con! Tiếp theo.', 'Right: the parents and their child! Next.') },
      { line: 'rv_s68_slip', words: ['粗心'], need: 'slip', meant: LINE_C.slip, said: V('Đúng: chữ 太 rơi mất cái chấm! Còn một.', 'Right: the 太 that lost its dot! One left.') },
      { line: 'rv_s68_neat', words: ['细心'], need: 'neat', meant: LINE_C.neat, said: V('', '') },
    ],
  })),
  rv_s68c_hear2: hall(heard(PRINTER, hearFour({
    row: CARE, calls: CARE_CALLS, next: 'rv_s68c_say', name: () => PRINTER, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Bác thợ in đọc giấy trên cửa, mắt díp lại. Nghe rồi tới đúng hình!', 'The printer reads the notes on the door, with heavy eyes. Listen, and go to the right picture!'),
    after: V('Bác thợ in cười: có người 细心 ở đây rồi!', 'The printer smiles: somebody 细心 is here!'),
  }))),
  rv_s68c_say: hall(counted(() => { turnC = 0; }, errands(beside(askC), {
    who: 'wukong', words: ['他', '质量', '的', '要求', '非常', '严格', '这', '件', '事', '由', '我', '负责', '检查', '票', '是', '大家', '责任'], whole: true, next: 'rv_s68c_ink2',
    after: V('Cả xưởng đồng ý! Viết bản bàn giao nào.', 'The whole factory agrees! Write the handover sheet.'), rounds: ASKS_C,
  }))),
  rv_s68c_ink2: hall(mend({
    who: 'tripitaka', words: ['责任', '细心', '粗心', '负责'], hide: true, next: 'rv_s68c_steps',
    get only() { return { 细: PARTS.细, 粗: PARTS.粗, 责: PARTS.责 }; },
    holes: [
      { hz: '责任', at: 1, caption: V('trách nhiệm', 'responsibility'), line: '责任' },
      { hz: '细心', at: 0, caption: V('cẩn thận', 'careful'), line: '细心' },
      { hz: '粗心', at: 0, caption: V('cẩu thả', 'careless'), line: '粗心' },
      { hz: '负责', at: 1, caption: V('phụ trách', 'to be in charge'), line: '负责' },
    ],
    say: i => [V('Viết bản bàn giao từ trí nhớ! “TRÁCH NHIỆM”: chữ cuối, 任.', 'Write the handover sheet from memory! “RESPONSIBILITY”: the last character, 任.'), V('“CẨN THẬN”: chữ đầu, 细.', '“CAREFUL”: the first character, 细.'), V('“CẨU THẢ”: chữ đầu, 粗.', '“CARELESS”: the first character, 粗.'), V('“PHỤ TRÁCH”: chữ cuối, 责.', '“To be IN CHARGE”: the last character, 责.')][i],
    after: V('Giờ lần theo bốn bước, xem dòng thừa từ đâu ra!', 'Now follow the four steps and see where the extra line comes from!'),
  })),
  rv_s68c_steps: hall(finishing(STEPS, {
    who: 'sandy', name: () => V('Bản bàn giao', 'The handover sheet'), label: V('Chữ nào còn thiếu?', 'Which word is missing?'), words: ['负责', '细心', '粗心', '责任'], next: 'rv_s68c_badges', ask: V('Chọn chữ còn thiếu!', 'Choose the missing word!'), size: .95, from: .45,
    after: V('Lỗi nằm ở bước 3, đâu phải ở người nào. Giờ đi tìm người ký tên!', 'The fault is in step 3, and not in any person. Now find the one who signs!'),
  })),
  rv_s68c_badges: hall(badges()),
  rv_s68c_stop: hall(stop),
  rv_s68c_pig: hall(readable(lies({
    words: ['严格', '负责人', '责任', '粗心'], next: 'rv_s68c_film',
    say: V('Lượt hai: Bát Giới đọc giấy trên cửa cho cả ca nghe. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: Pigsy reads the notes to the whole shift. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới xin làm 负责人 của nhà bếp. Cả xưởng đồng thanh: không!', 'Pigsy offers to be the 负责人 of the kitchen. The whole factory says: no!'),
    rounds: [
      { line: lineOf('rv_s68_teacher'), honest: true, words: ['严格'], no: V('99 điểm vẫn trừ một: 要求非常严格 nói đúng!', 'One off, even at 99: 要求非常严格 is true!'), scene: () => show('nfteacher', 1.4, .1, .95) },
      { line: lineOf('rv_s68_slip'), honest: false, words: ['粗心'], no: V('Dòng nào cũng có dấu tích, đâu phải 太粗心!', 'There is a tick on every line. That is not 太粗心!'), scene: () => show('nfneat', 1.4, .1, .95) },
      { line: lineOf('rv_s68_family'), honest: true, words: ['责任'], no: V('Bố mẹ dắt con: 照顾孩子是父母的责任 nói đúng!', 'Parents holding a child’s hands: 照顾孩子是父母的责任 is true!'), scene: () => show('nffamily', 1.4, .1, .95) },
      { line: lineOf('rv_s68_phone'), honest: false, words: ['负责人'], no: V('Đây là thư viện, không có điện thoại nào để 联系负责人!', 'That is a library, and there is no phone to 联系负责人!'), scene: () => show('nflibrary', 1.4, .1, .95) },
    ],
  }))),
  rv_s68c_film: hall(halves(tell({
    who: 'villager', name: () => PRINTER, line: () => 'rv_s68_note', next: 'rv_s68c_end', watch: ROOM,
    enter: () => { show('nfpaused', -2.5, -3.8, .85); printer(.3, -2.6, { r: -.3 }); chief(2, -2.7, { r: -.4 }); place(4.9, .7); sfx.good(); later(1.8, () => { spread.delete('nfpaused'); show('nfnote', -2.6, -3.8, 1); burst(-2.6, 1.4, -3.4, 34, [0xf2c14e, 0xfff3a8, 0xffffff]); }); },
    text: () => V('Máy im rồi, bác thợ in mới thấy một mẩu giấy vàng dán sau nắp máy: giấy dặn của thợ bảo trì! “请把那一行再印一遍。”', 'Now that the press is quiet, the printer finds a yellow note stuck inside the cover, from whoever services the machine! “请把那一行再印一遍。”'),
  }))),
  rv_s68c_end: hall({
    who: 'wukong', read: true, apart: true, next: 'rv_s69a_intro', watch: () => ROOM, card: () => wonCard(PRESS_C, g),
    buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('rv_s68a_intro') }],
    enter: () => { show('nfnote', -2.6, -3.8, 1); printer(-.1, -2.7, { r: .2, mood: 'cheer' }); chief(1.8, -2.6, { r: -.2, mood: 'cheer' }); place(4.9, .6); tomorrow(...PRESS_C); sfx.win(); later(.6, () => say(lineOf('rv_s68_which'))); },
    say: V('Thì ra chiếc máy chỉ làm theo lời dặn! Nhưng “那一行” là dòng nào? Không ai biết cả. Tối nay cả ca đêm được về nhà ngủ, hôm khác mình tìm tiếp!', 'So the press was only doing as it was told! But which line is “那一行”? Nobody knows. Tonight the whole night shift goes home to bed. Another day we’ll find out!'),
  }),
};

for (const [steps, from] of [[ONE, 'rv_s68a_intro'], [TWO, 'rv_s68b_intro'], [THREE, 'rv_s68c_intro']] as const) onMeadow(steps, from, V('Chiếc máy in tăng ca', 'The press that works overtime'));
