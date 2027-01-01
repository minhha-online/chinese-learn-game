// The form with no second line (design/stage-78-plan.md): Stage 78, the twenty-fifth of Land 4 (HSK 4).
// Chapter 78A finds the right counter for Rui's application, chapter 78B prints the village's original and copies the rest, and chapter 78C hands in what is asked for until the carbon sheet underneath shows both names.
// The application is made up for the story: no step asks the player for anything about themselves.
import { say, sfx } from '../audio';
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
import { both, halves } from './school';
import { ROOM, shine, thing } from './shop';
import { FOUR, hearFour, type Call, type Row } from './stop';

/** The new words of the three chapters (20 HSK 4 entries). */
export const DESK_A = ['办公', '部门', '办理', '办事', '表格', '填写', '文件'];
export const DESK_B = ['资料', '打印', '打印机', '复印', '材料', '申请', '条件'];
export const DESK_C = ['符合', '证明', '正式', '交', '抱歉', '打扰'];

type Both = ReturnType<typeof V>;
const RUI = V('Tiểu Thụy', 'Xiaorui'), CLERK = V('Người ở quầy', 'The desk clerk');

/** In the town office (Stage 47), in the afternoon. */
const room = (s: Step): Step => { const { enter } = s; return at('office')(Object.assign(s, { enter: () => { hour(.3); enter?.(); } })); };
/** Somebody else than the one who stands there is heard. */
const heard = (who: Both, s: Step): Step => Object.assign(s, { name: () => who });
type Put = (x: number, z: number, more?: Partial<Guest>) => void;
const rui: Put = (x, z, more = {}) => put('graduate', x, z, more), clerk: Put = (x, z, more = {}) => put('clerk', x, z, more), pig: Put = (x, z, more = {}) => put('pigsy', x, z, more);
/** Shows one thing alone while a character is taught. */
const alone = (what: Thing, size = 1.05) => (): void => { clearCloth(); show(what, 0, -2, size); shine(); };
/** What a chapter's orders do: somebody is glad when it is right, and Pigsy stands in the queue when it is not. */
const acts = (glad: Put, turn: () => number, good: readonly Thing[]) => (right: boolean): void => {
  clearCloth(); if (right) glad(-1.6, .3, { r: .4, mood: 'cheer' }); else pig(-1.5, .3, { r: .3, mood: 'sad' });
  show(right ? good[turn()] : 'dkqueue', 1.2, 0, .9); poof(right);
};
/** A jar with a question mark stands among the things to listen for: nobody speaks of it. */
const spare = (i: number): Row[string] => one(i, 'bmspare', 'Cái lọ có dấu hỏi. Không ai nhắc tới nó.', 'A jar with a question mark. Nobody spoke of it.', .9);
const FIND = V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), THIS = V('Hình này', 'This one'), MORE = V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.');
const GO = V('Đọc rồi tới đúng hình', 'Read and go there'), HERE = V('Đặt ở đây', 'Put it here');
const GOLD = [0xffc23a, 0xfff1cf, 0xff8a2a];

// ---- Chapter 78A: Find the counter --------------------------------------------------------------------------------------------------------
const FOUR_A: Row = {
  floor: one(0, 'dkfloor', 'Toà nhà, người làm việc ở tầng ba: 他在三楼办公.', 'A building, and somebody at work on the third floor: 他在三楼办公.', .9),
  dept: one(1, 'dkdept', 'Người đeo cà vạt dưới bảng phòng ban: 部门的经理.', 'Somebody with a tie under a department sign: 部门的经理.', .9),
  card: one(2, 'dkcard', 'Một ngân hàng và một chiếc thẻ mới: 办理一张卡.', 'A bank and a new card: 办理一张卡.', .9),
  careful: one(3, 'dkcareful', 'Người đeo kính soát từng dòng: 办事非常认真.', 'Somebody in glasses checks line by line: 办事非常认真.', .9),
};
const LINE_A = {
  floor: V('他在三楼办公: LÀM VIỆC ở tầng ba.', '他在三楼办公: he WORKS on the third floor.'),
  dept: V('这是我们部门的经理: quản lý PHÒNG BAN mình.', '这是我们部门的经理: the manager of our DEPARTMENT.'),
  card: V('我要去银行办理一张卡: LÀM THỦ TỤC lấy thẻ.', '我要去银行办理一张卡: to ARRANGE a card.'),
  careful: V('他办事非常认真: LÀM VIỆC gì cũng nghiêm túc.', '他办事非常认真: serious in the way he HANDLES THINGS.'),
  form: V('这张表格只能写一个名字: một tờ BIỂU MẪU.', '这张表格只能写一个名字: a FORM.'),
  fill: V('请先填写这张表格: hãy ĐIỀN trước.', '请先填写这张表格: FILL IT IN first.'),
  doc: V('请把重要文件保存好: TÀI LIỆU quan trọng.', '请把重要文件保存好: important DOCUMENTS.'),
};
const CALLS_A: Call[] = [
  { need: 'dept', words: ['部门'], short: 'rv_s78_dept', full: 'rv_s78_dept_not', meant: LINE_A.dept },
  { need: 'card', words: ['办理'], short: 'rv_s78_card', full: 'rv_s78_card_not', meant: LINE_A.card },
  { need: 'floor', words: ['办公'], short: 'rv_s78_floor', full: 'rv_s78_floor_not', meant: LINE_A.floor },
  { need: 'careful', words: ['办事'], short: 'rv_s78_careful', full: 'rv_s78_careful_not', meant: LINE_A.careful },
];
const PAPER: Row = {
  form: one(0, 'dkform', 'Tờ đơn chỉ có một dòng ghi tên: 只能写一个名字.', 'A form with one line for a name: 只能写一个名字.', .9),
  fill: one(1, 'dkfill', 'Cây bút đang viết vào ô trống: 先填写.', 'A pen writes into the empty boxes: 先填写.', .9),
  spare: spare(2),
  doc: one(3, 'dkdoc', 'Tập hồ sơ đóng dấu đỏ cất trong tủ: 重要文件.', 'A folder with a red seal goes into the safe: 重要文件.', .9),
};
const PAPER_CALLS: Call[] = [
  { need: 'doc', words: ['文件'], short: 'rv_s78_doc', full: 'rv_s78_doc_not', meant: LINE_A.doc },
  { need: 'form', words: ['表格'], short: 'rv_s78_form', full: 'rv_s78_form_not', meant: LINE_A.form },
  { need: 'fill', words: ['填写'], short: 'rv_s78_fill', full: 'rv_s78_fill_not', meant: LINE_A.fill },
];

let turnA = 0;
const askA = (): void => { rui(-3.6, .2, { r: .4, mood: turnA === 0 ? 'wave' : '' }); show((['dkcard', 'dkmeeting', 'dkfill'] as const)[turnA] ?? 'dkfill', 3.6, -.3, .7); };
const doA = acts(clerk, () => turnA, ['dkcard', 'dkmeeting', 'dkfill']);
const actA = (_: string[], right: boolean): void => { doA(right); if (right) turnA++; };
const ASKS_A: Errand[] = [
  { slots: [['我', '猫'], ['要去三楼', '要去河里'], ['办理证件', '办理包子']], want: ['我', '要去三楼', '办理证件'], about: ['我', '要', '办理'], line: lineOf('rv_s78_ask_go'), does: actA,
    say: V('Người ở quầy hỏi Tiểu Thụy muốn gì. Nói: TÔI MUỐN LÊN TẦNG BA LÀM GIẤY TỜ.', 'The clerk asks what Xiaorui wants. Say: I AM GOING TO THE THIRD FLOOR TO GET PAPERS DONE.'), said: V('Đúng! Cửa tầng ba còn đóng. Hỏi giờ làm việc đã.', 'Right! The third-floor door is still shut. Now the opening hour.'),
    gag: got => told(got.join(''), `${{ 我: 'Tôi', 猫: 'Con mèo' }[got[0]]} ${{ 要去三楼: 'muốn lên tầng ba', 要去河里: 'muốn xuống sông' }[got[1]]} ${{ 办理证件: 'làm giấy tờ', 办理包子: 'làm thủ tục bánh bao' }[got[2]]}.`, `${{ 我: 'I', 猫: 'The cat' }[got[0]]} will go ${{ 要去三楼: 'to the third floor', 要去河里: 'into the river' }[got[1]]} to arrange ${{ 办理证件: 'papers', 办理包子: 'a bun' }[got[2]]}.`, [
      V('Con mèo ngậm tờ giấy đi thang máy. TÔI là 我.', 'A cat rides the lift with a paper in its mouth. I is 我.'), V('Ướt hết cả hồ sơ. TẦNG BA là 三楼.', 'Every paper is soaked. The THIRD FLOOR is 三楼.'), V('Bánh bao được phát giấy tờ tùy thân. GIẤY TỜ là 证件.', 'A bun is issued an identity card. PAPERS is 证件.')], got, ['我', '要去三楼', '办理证件']) },
  { slots: [['这个部门', '这个包子'], ['九点开始', '九点睡觉'], ['办公', '唱歌']], want: ['这个部门', '九点开始', '办公'], about: ['部门', '开始', '办公'], line: lineOf('rv_s78_ask_open'), does: actA,
    say: V('Đọc bảng giờ cho Tiểu Thụy. Nói: PHÒNG BAN NÀY CHÍN GIỜ BẮT ĐẦU LÀM VIỆC.', 'Read Xiaorui the sign. Say: THIS DEPARTMENT STARTS WORK AT NINE.'), said: V('Đúng! Cửa mở. Giờ tới tờ đơn.', 'Right! The door opens. Now for the form.'),
    gag: got => told(got.join(''), `${{ 这个部门: 'Phòng ban này', 这个包子: 'Cái bánh bao này' }[got[0]]} ${{ 九点开始: 'chín giờ bắt đầu', 九点睡觉: 'chín giờ đi ngủ' }[got[1]]} ${{ 办公: 'làm việc', 唱歌: 'hát' }[got[2]]}.`, `${{ 这个部门: 'This department', 这个包子: 'This bun' }[got[0]]} ${{ 九点开始: 'starts at nine', 九点睡觉: 'goes to sleep at nine' }[got[1]]}, ${{ 办公: 'working', 唱歌: 'singing' }[got[2]]}.`, [
      V('Cái bánh bao đeo thẻ nhân viên. PHÒNG BAN là 部门.', 'A bun wears a staff badge. A DEPARTMENT is 部门.'), V('Cả phòng gục xuống bàn ngáy. BẮT ĐẦU là 开始.', 'The whole office snores on the desks. To START is 开始.'), V('Cả phòng đứng lên hợp ca. LÀM VIỆC là 办公.', 'The whole office rises to sing. To WORK at the office is 办公.')], got, ['这个部门', '九点开始', '办公']) },
  { slots: [['请先', '请别'], ['填写', '吃掉'], ['这张表格', '这张桌子']], want: ['请先', '填写', '这张表格'], about: ['请', '填写', '表格'], line: lineOf('rv_s78_fill'), does: actA,
    say: V('Người ở quầy đưa tờ đơn. Nhắc Tiểu Thụy: HÃY ĐIỀN TỜ BIỂU MẪU NÀY TRƯỚC.', 'The clerk hands over a form. Tell Xiaorui: PLEASE FILL IN THIS FORM FIRST.'),
    gag: got => told(got.join(''), `${{ 请先: 'Hãy trước tiên', 请别: 'Xin đừng' }[got[0]]} ${{ 填写: 'điền', 吃掉: 'ăn mất' }[got[1]]} ${{ 这张表格: 'tờ biểu mẫu này', 这张桌子: 'cái bàn này' }[got[2]]}.`, `${{ 请先: 'Please first', 请别: 'Please do not' }[got[0]]} ${{ 填写: 'fill in', 吃掉: 'eat up' }[got[1]]} ${{ 这张表格: 'this form', 这张桌子: 'this table' }[got[2]]}.`, [
      V('Tiểu Thụy cất bút đi, đứng chờ mãi. HÃY… TRƯỚC là 请先.', 'Xiaorui puts the pen away and waits for ever. PLEASE… FIRST is 请先.'), V('Bát Giới nhai mất góc đơn. ĐIỀN là 填写.', 'Pigsy chews off a corner of the form. To FILL IN is 填写.'), V('Cả cái bàn bị viết kín tên. BIỂU MẪU là 表格.', 'The whole table is covered in names. A FORM is 表格.')], got, ['请先', '填写', '这张表格']) },
];

type Door = 'tray' | 'card' | 'safe' | 'desk';
const DOORS: Spot<Door>[] = [
  { k: 'card', x: -4.2, open: 'dkqdcard', full: 'dkldcard', is: V('Cửa này vẽ chiếc thẻ có ảnh.', 'This door shows a card with a photo.') },
  { k: 'tray', x: -1.4, open: 'dkqdtray', full: 'dkldtray', is: V('Cửa này vẽ khay giấy trắng.', 'This door shows a tray of blank forms.') },
  { k: 'desk', x: 1.4, open: 'dkqddesk', full: 'dklddesk', is: V('Cửa này vẽ bàn của quản lý.', 'This door shows the manager’s desk.') },
  { k: 'safe', x: 4.2, open: 'dkqdsafe', full: 'dkldsafe', is: V('Cửa này vẽ tủ cất hồ sơ.', 'This door shows a safe for files.') },
];
const WAYS: Told<Door>[] = [
  { need: 'tray', key: 'rv_s78_to_tray', words: ['表格'], meant: V('请先去拿一张表格: đi lấy BIỂU MẪU.', '请先去拿一张表格: go and get a FORM.'), said: V('Đúng: lấy được tờ đơn. Tiếp theo.', 'Right: a form in hand. Next.') },
  { need: 'card', key: 'rv_s78_to_card', words: ['办理', '部门'], meant: V('请去办理身份证的部门: nơi LÀM thẻ căn cước.', '请去办理身份证的部门: where identity cards are ARRANGED.'), said: V('Đúng: cửa làm thẻ. Còn hai cửa.', 'Right: the card counter. Two doors left.') },
  { need: 'safe', key: 'rv_s78_to_safe', words: ['文件'], meant: V('请把这份文件送去保存: đem TÀI LIỆU đi cất.', '请把这份文件送去保存: take the DOCUMENT to be kept.'), said: V('Đúng: hồ sơ vào tủ. Còn một cửa.', 'Right: the file is put away. One door left.') },
  { need: 'desk', key: 'rv_s78_to_desk', words: ['办公'], meant: V('请去经理办公的地方: chỗ quản lý LÀM VIỆC.', '请去经理办公的地方: where the manager WORKS.'), said: V('', '') },
];

type Line = 'name' | 'addr' | 'phone' | 'date';
const BOXES: Spot<Line>[] = [
  { k: 'phone', x: -4.2, open: 'dkqfphone', full: 'dklfphone', is: V('Dòng này vẽ cái điện thoại.', 'This line shows a telephone.') },
  { k: 'name', x: -1.4, open: 'dkqfname', full: 'dklfname', is: V('Dòng này vẽ một người đeo thẻ tên.', 'This line shows somebody with a name tag.') },
  { k: 'date', x: 1.4, open: 'dkqfdate', full: 'dklfdate', is: V('Dòng này vẽ tờ lịch.', 'This line shows a calendar.') },
  { k: 'addr', x: 4.2, open: 'dkqfaddr', full: 'dklfaddr', is: V('Dòng này vẽ ngôi nhà trong làng.', 'This line shows a house in the village.') },
];
const FIELDS: Told<Line>[] = [
  { need: 'name', key: 'rv_s78_to_name', words: ['填写'], meant: V('请填写您的姓名: ĐIỀN họ tên.', '请填写您的姓名: FILL IN your name.'), said: V('Đúng: tên làng vào dòng đầu. Tiếp.', 'Right: the village’s name on the first line. Next.') },
  { need: 'addr', key: 'rv_s78_to_addr', words: ['填写'], meant: V('请填写村里的地址: ĐIỀN địa chỉ trong làng.', '请填写村里的地址: FILL IN the address in the village.'), said: V('Đúng: địa chỉ. Còn hai dòng.', 'Right: the address. Two lines left.') },
  { need: 'phone', key: 'rv_s78_to_phone', words: ['填写', '办公'], meant: V('请填写办公电话: điện thoại VĂN PHÒNG.', '请填写办公电话: the OFFICE telephone.'), said: V('Đúng: số điện thoại. Còn một dòng.', 'Right: the telephone. One line left.') },
  { need: 'date', key: 'rv_s78_to_date', words: ['填写'], meant: V('请填写今天是几号: ĐIỀN ngày hôm nay.', '请填写今天是几号: FILL IN today’s date.'), said: V('', '') },
];

const OOPS_A = V('Bát Giới đẩy nhầm, rồi xếp hàng lại từ đầu. Nghe lại nhé.', 'Pigsy barges into the wrong one and goes to the back of the queue. Listen again.');

const ONE: Record<string, Step> = {
  rv_s78a_intro: room(halves(tell({
    who: 'villager', name: () => CLERK, line: () => 'rv_s78_ask_what', next: 'rv_s78a_teach1', watch: ROOM,
    enter: () => { fresh(); show('dktwice', -2.6, -3.8, .95); clerk(.2, -2.6, { r: -.2, mood: 'wave' }); rui(1.8, -2.5, { r: -.4 }); place(4.9, .7); },
    text: () => V('Muốn sửa máy chia thư, Tiểu Thụy cần lá đơn xin địa chỉ gốc của làng. Đơn cũ chỉ ghi được một tên. Đơn mới có hai dòng, mà máy lại in tên đầu hai lần.', 'To change the sorter, Xiaorui needs the village’s original address application. The old form takes one name. The new one has two lines, but the copier prints the first name twice.'),
  }))),
  rv_s78a_teach1: room(teach({
    who: 'sandy', next: 'rv_s78a_signs',
    list: [
      { ch: '办', word: '办公', say: V('Viết 办, lo liệu. 办 + 公 việc chung: 办公, LÀM VIỆC ở cơ quan!', 'Write 办, to manage. 办 + 公, public business: 办公, to WORK at an office!'), does: alone('dkfloor') },
      { ch: '部', word: '部门', only: PARTS.部, say: V('Bên trái có sẵn. Viết 阝 xóm làng: 部, một bộ phận. 部 + 门: PHÒNG BAN!', 'The left side is there. Write 阝, a town: 部, a section. 部 + 门: a DEPARTMENT!'), does: alone('dkdept') },
      { ch: '理', word: '办理', only: PARTS.理, say: V('Chữ 王 có sẵn. Viết 里: 理, sắp xếp. 办 + 理: LÀM THỦ TỤC!', '王 is there. Write 里: 理, to put in order. 办 + 理: to ARRANGE, to process!'), does: alone('dkcard') },
      { ch: '事', word: '办事', say: V('Viết 事, việc. 办 + 事: GIẢI QUYẾT CÔNG VIỆC!', 'Write 事, a matter. 办 + 事: to HANDLE THINGS!'), does: alone('dkcareful') },
    ],
    after: V('部门 là nơi chốn, còn 办公, 办理, 办事 là việc làm ở đó!', 'A 部门 is the place; 办公, 办理 and 办事 are what gets done there!'),
  })),
  rv_s78a_signs: room(impostor({
    who: 'sandy', words: ['办公', '部门', '办理', '办事', '工资', '加班', '粗心'], next: 'rv_s78a_hear1',
    say: V('Biển trên cửa bị treo lộn, mỗi lượt có một biển sai. Cái nào?', 'The door signs have been mixed up, and each time one is wrong. Which one?'),
    after: V('Biển đúng hết rồi. Giờ nghe nhé!', 'The signs are right. Now listen!'),
    rounds: [
      { said: V('Đúng! Toà nhà người ta làm việc là 办公. Thêm lượt nữa.', 'Right! The building where people work is 办公. Once more.'), stands: [
        { hz: '部门', under: thing('dkdept', .9), no: V('Bảng phòng ban: 部门 đúng rồi.', 'A department sign: 部门 is right.'), words: ['部门'] },
        { hz: '加班', under: thing('dkfloor', .9), lies: true, truth: '办公', words: ['加班', '办公'] },
        { hz: '办理', under: thing('dkcard', .9), no: V('Làm thẻ ở ngân hàng: 办理 đúng rồi.', 'Getting a card at the bank: 办理 is right.'), words: ['办理'] },
      ] },
      { said: V('Đúng! Soát từng dòng là 办事认真. Lượt cuối.', 'Right! Checking line by line is 办事认真. Last one.'), stands: [
        { hz: '工资', under: thing('dkcareful', .9), lies: true, truth: '办事', words: ['工资', '办事'] },
        { hz: '办公', under: thing('dkfloor', .9), no: V('Làm việc ở tầng ba: 办公 đúng rồi.', 'At work on the third floor: 办公 is right.'), words: ['办公'] },
        { hz: '部门', under: thing('dkdept', .9), no: V('Quản lý của một phòng: 部门 đúng rồi.', 'The manager of a section: 部门 is right.'), words: ['部门'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '办事', under: thing('dkcareful', .9), no: V('Làm việc kỹ càng: 办事 đúng rồi.', 'Working with care: 办事 is right.'), words: ['办事'] },
        { hz: '办理', under: thing('dkcard', .9), no: V('Làm thủ tục lấy thẻ: 办理 đúng rồi.', 'Arranging a card: 办理 is right.'), words: ['办理'] },
        { hz: '粗心', under: thing('dkdept', .9), lies: true, truth: '部门', words: ['粗心', '部门'] },
      ] },
    ],
  })),
  rv_s78a_hear1: room(heard(CLERK, hearFour({
    row: FOUR_A, calls: CALLS_A, next: 'rv_s78a_ink1', name: () => CLERK, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Người ở quầy chỉ đường. Nghe rồi tới đúng hình!', 'The clerk explains the way. Listen, and go to the right picture!'),
    after: V('Không lạc cửa nào!', 'Not one wrong door!'),
  }))),
  rv_s78a_ink1: room(mend({
    who: 'tripitaka', words: ['办公', '部门', '办理', '办事'], trace: true, hide: true, next: 'rv_s78a_teach2',
    get only() { return { 部: PARTS.部, 理: PARTS.理 }; },
    holes: [
      { hz: '办公', at: 0, caption: V('làm việc ở cơ quan', 'to work at an office'), line: '办公' },
      { hz: '部门', at: 0, caption: V('phòng ban', 'a department'), line: '部门' },
      { hz: '办理', at: 1, caption: V('làm thủ tục', 'to process'), line: '办理' },
      { hz: '办事', at: 1, caption: V('giải quyết việc', 'to handle things'), line: '办事' },
    ],
    say: i => [V('Sơ đồ toà nhà bị phai chữ! “LÀM VIỆC Ở CƠ QUAN”: chữ đầu, 办.', 'The floor plan has faded! “To WORK at an office”: the first character, 办.'), V('“PHÒNG BAN”: chữ đầu, 部.', '“A DEPARTMENT”: the first character, 部.'), V('“LÀM THỦ TỤC”: chữ cuối, 理.', '“To PROCESS”: the last character, 理.'), V('“GIẢI QUYẾT VIỆC”: chữ cuối, 事.', '“To HANDLE THINGS”: the last character, 事.')][i],
    after: V('Sơ đồ rõ rồi. Giờ tới giấy tờ.', 'The plan is clear. Now for the paperwork.'),
  })),
  rv_s78a_teach2: room(teach({
    who: 'tripitaka', next: 'rv_s78a_read',
    list: [
      { ch: '表', word: '表格', say: V('Viết 表, cái bảng kê. 表 + 格 ô: BIỂU MẪU!', 'Write 表, a list. 表 + 格, a square: a FORM!'), does: alone('dkform') },
      { ch: '填', word: '填写', only: PARTS.填, say: V('土 đất ở bên trái. Viết 真: 填, lấp đầy. 填 + 写: ĐIỀN VÀO!', '土, earth, is on the left. Write 真: 填, to fill. 填 + 写: to FILL IN!'), does: alone('dkfill') },
      { ch: '文', word: '文件', say: V('Viết 文, chữ viết. 文 + 件: TÀI LIỆU!', 'Write 文, writing. 文 + 件: a DOCUMENT!'), does: alone('dkdoc') },
    ],
    after: V('表格 còn trống thì phải 填写, rồi mới thành 文件!', 'A blank 表格 gets 填写, and only then is it a 文件!'),
  })),
  rv_s78a_read: room(readTo({
    who: 'sandy', name: V('Giấy dán trên quầy', 'Notes on the counter'), label: GO, button: HERE, words: ['表格', '填写', '文件'], row: PAPER, next: 'rv_s78a_hear2',
    say: V('Trên quầy dán ba dòng dặn. Đọc từng dòng: nó nói về hình nào?', 'Three notes are stuck on the counter. Read each one: which picture is it about?'),
    after: V('Đọc đúng cả ba!', 'All three read right!'),
    notices: [
      { line: 'rv_s78_form', words: ['表格'], need: 'form', meant: LINE_A.form, said: V('Đúng: đơn chỉ có một dòng tên! Dòng tiếp.', 'Right: one line for a name! Next note.') },
      { line: 'rv_s78_fill', words: ['填写'], need: 'fill', meant: LINE_A.fill, said: V('Đúng: điền trước đã! Còn một dòng.', 'Right: fill it in first! One left.') },
      { line: 'rv_s78_doc', words: ['文件'], need: 'doc', meant: LINE_A.doc, said: V('', '') },
    ],
  })),
  rv_s78a_hear2: room(heard(CLERK, hearFour({
    row: PAPER, calls: PAPER_CALLS, next: 'rv_s78a_say', name: () => CLERK, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Người ở quầy nói qua lớp kính. Nghe rồi tới đúng hình!', 'The clerk speaks through the glass. Listen, and go to the right picture!'),
    after: V('Qua kính mà vẫn nghe rõ!', 'Heard clearly, glass and all!'),
  }))),
  rv_s78a_say: room(counted(() => { turnA = 0; }, errands(beside(askA), {
    who: 'wukong', words: ['我', '要', '三', '楼', '办理', '证件', '这个', '部门', '九', '点', '开始', '办公', '请', '先', '填写', '这', '张', '表格'], whole: true, next: 'rv_s78a_ink2',
    after: V('Tiểu Thụy hỏi đâu trúng đó!', 'Xiaorui says just the right thing every time!'), rounds: ASKS_A,
  }))),
  rv_s78a_ink2: room(mend({
    who: 'tripitaka', words: ['表格', '填写', '文件', '部门'], hide: true, next: 'rv_s78a_doors',
    holes: [
      { hz: '表格', at: 0, caption: V('biểu mẫu', 'a form'), line: '表格' },
      { hz: '填写', at: 1, caption: V('điền vào', 'to fill in'), line: '填写' },
      { hz: '文件', at: 1, caption: V('tài liệu', 'a document'), line: '文件' },
      { hz: '部门', at: 1, caption: V('phòng ban', 'a department'), line: '部门' },
    ],
    say: i => [V('Ghi phiếu hẹn từ trí nhớ! “BIỂU MẪU”: chữ đầu, 表.', 'Write the slip from memory! “A FORM”: the first character, 表.'), V('“ĐIỀN VÀO”: chữ cuối, 写.', '“To FILL IN”: the last character, 写.'), V('“TÀI LIỆU”: chữ cuối, 件.', '“A DOCUMENT”: the last character, 件.'), V('“PHÒNG BAN”: chữ cuối, 门.', '“A DEPARTMENT”: the last character, 门.')][i],
    after: V('Phiếu ghi xong. Giờ đi đúng cửa!', 'The slip is written. Now find the right doors!'),
  })),
  rv_s78a_doors: room(heard(CLERK, filling(DOORS, WAYS, {
    label: V('Nghe rồi tìm đúng cửa', 'Listen and find the door'), words: ['表格', '办理', '部门', '文件', '办公'], next: 'rv_s78a_pig', button: V('Cửa này', 'This door'), slip: 'dkqueue',
    say: V('Bốn cánh cửa giống nhau. Nghe người ở quầy bảo tới cửa nào!', 'Four doors that look alike. Listen for where the clerk sends you!'),
    oops: OOPS_A, after: V('Đi đủ bốn cửa, không lạc lần nào nữa!', 'All four doors found!'),
  }))),
  rv_s78a_pig: room(readable(lies({
    words: ['办公', '办理', '表格', '文件'], next: 'rv_s78a_field',
    say: V('Bát Giới kể lại lời người ở quầy theo hình. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy repeats what the clerk said, from pictures. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới đòi 办理 một thẻ ăn bánh bao. Không có phòng nào nhận.', 'Pigsy wants to 办理 a bun card. No department will take him.'),
    rounds: [
      { line: lineOf('rv_s78_floor'), honest: true, words: ['办公'], no: V('Làm việc ở tầng ba: 在三楼办公 nói đúng!', 'Work on the third floor: 在三楼办公 is true!'), scene: () => show('dkfloor', 1.4, .1, .95) },
      { line: lineOf('rv_s78_card'), honest: false, words: ['办理'], no: V('Đây là người soát giấy, đâu phải ngân hàng làm thẻ!', 'That is somebody checking papers, and no bank making a card!'), scene: () => show('dkcareful', 1.4, .1, .95) },
      { line: lineOf('rv_s78_form'), honest: true, words: ['表格'], no: V('Một dòng tên thôi: 只能写一个名字 nói đúng!', 'Just one line: 只能写一个名字 is true!'), scene: () => show('dkform', 1.4, .1, .95) },
      { line: lineOf('rv_s78_doc'), honest: false, words: ['文件'], no: V('Đây là bút đang điền đơn, chưa ai cất 文件 cả!', 'That is a pen filling in a form. Nobody is saving a 文件!'), scene: () => show('dkfill', 1.4, .1, .95) },
    ],
  }))),
  rv_s78a_field: room(heard(CLERK, filling(BOXES, FIELDS, {
    label: V('Nghe rồi tìm đúng dòng', 'Listen and find the line'), words: ['填写', '办公'], next: 'rv_s78a_end', button: V('Dòng này', 'This line'), slip: 'dkqueue',
    say: V('Đơn làng có bốn dòng. Nghe người ở quầy hỏi dòng nào!', 'The village form has four lines. Listen for the one the clerk asks for!'),
    oops: V('Bát Giới viết nhầm dòng, phải xếp hàng xin tờ khác. Nghe lại nhé.', 'Pigsy writes on the wrong line and queues for a new sheet. Listen again.'), after: V('Bốn dòng đã điền xong!', 'All four lines are filled in!'),
  }))),
  rv_s78a_end: room({
    who: 'wukong', read: true, apart: true, next: 'rv_s78b_intro', watch: () => ROOM, card: () => wonCard(DESK_A, g),
    enter: () => { show('dkform', -2.6, -3.8, .95); rui(-.1, -2.7, { r: .4, mood: 'cheer' }); clerk(1.8, -2.6, { r: -.5 }); place(4.9, .6); tomorrow(...DESK_A); sfx.win(); later(.6, () => say(lineOf('rv_s78_located'))); },
    say: V('这就是我要找的表格: đúng là tờ đơn Tiểu Thụy cần! Nhưng còn phải in ra và chép giấy tờ. Nghỉ ở đây hay đi tiếp?', '这就是我要找的表格: the very form Xiaorui was after! But it still has to be printed and the papers copied. Rest here, or go on?'),
  }),
};

// ---- Chapter 78B: Original or copy ----------------------------------------------------------------------------------------------------------
const FOUR_B: Row = {
  mail: one(0, 'dkmail', 'Thư bay từ máy tính vào hộp thư: 学习资料发到邮箱.', 'A letter flies from a computer to a mailbox: 学习资料发到邮箱.', .9),
  print: one(1, 'dkprint', 'Máy đang đẩy ra hai tờ: 打印这两份文件.', 'Two sheets come out of the machine: 打印这两份文件.', .9),
  broken: one(2, 'dkbroken', 'Máy in bốc khói: 打印机好像坏了.', 'The printer smokes: 打印机好像坏了.', .9),
  copy: one(3, 'dkcopy', 'Một tờ thành hai tờ y hệt: 复印两份.', 'One sheet becomes two alike: 复印两份.', .9),
};
const LINE_B = {
  mail: V('我把学习资料发到你邮箱了: gửi TÀI LIỆU.', '我把学习资料发到你邮箱了: the MATERIALS are sent.'),
  print: V('麻烦你帮我打印这两份文件: IN hai bản.', '麻烦你帮我打印这两份文件: PRINT two files.'),
  broken: V('办公室的打印机好像坏了: cái MÁY IN.', '办公室的打印机好像坏了: the PRINTER.'),
  copy: V('请帮我复印两份文件: PHOTOCOPY hai bản.', '请帮我复印两份文件: PHOTOCOPY two files.'),
  found: V('我已经找到学习材料了: tìm ra TÀI LIỆU HỌC.', '我已经找到学习材料了: found the study MATERIAL.'),
  job: V('他正在网上申请新的工作: NỘP ĐƠN xin việc.', '他正在网上申请新的工作: APPLYING for a job.'),
  living: V('这里的生活条件很不错: ĐIỀU KIỆN sống tốt.', '这里的生活条件很不错: good living CONDITIONS.'),
};
const CALLS_B: Call[] = [
  { need: 'broken', words: ['打印机'], short: 'rv_s78_broken', full: 'rv_s78_broken_not', meant: LINE_B.broken },
  { need: 'mail', words: ['资料'], short: 'rv_s78_mail', full: 'rv_s78_mail_not', meant: LINE_B.mail },
  { need: 'copy', words: ['复印'], short: 'rv_s78_copy', full: 'rv_s78_copy_not', meant: LINE_B.copy },
  { need: 'print', words: ['打印'], short: 'rv_s78_print', full: 'rv_s78_print_not', meant: LINE_B.print },
];
const NEEDS: Row = {
  found: one(0, 'dkfound', 'Kính lúp tìm ra chồng tài liệu: 找到学习材料了.', 'A magnifying glass finds a pile of material: 找到学习材料了.', .9),
  spare: spare(1),
  job: one(2, 'dkjob', 'Gửi đơn xin việc qua máy tính: 网上申请工作.', 'An application for a job goes off from a computer: 网上申请工作.', .9),
  living: one(3, 'dkliving', 'Nhà cửa, cây cối, chợ gần bên: 生活条件很不错.', 'A house, trees and a market close by: 生活条件很不错.', .9),
};
const NEED_CALLS: Call[] = [
  { need: 'living', words: ['条件'], short: 'rv_s78_living', full: 'rv_s78_living_not', meant: LINE_B.living },
  { need: 'found', words: ['材料'], short: 'rv_s78_found', full: 'rv_s78_found_not', meant: LINE_B.found },
  { need: 'job', words: ['申请'], short: 'rv_s78_job', full: 'rv_s78_job_not', meant: LINE_B.job },
];

let turnB = 0;
const askB = (): void => { rui(-3.6, .2, { r: .4, mood: turnB === 0 ? 'wave' : '' }); show((['dkprint', 'dkbroken', 'dkjob'] as const)[turnB] ?? 'dkjob', 3.6, -.3, .7); };
const doB = acts(clerk, () => turnB, ['dkprint', 'dkbroken', 'dkjob']);
const actB = (_: string[], right: boolean): void => { doB(right); if (right) turnB++; };
const ASKS_B: Errand[] = [
  { slots: [['请帮我', '请看我'], ['打印', '吃掉'], ['这份资料', '这份早饭']], want: ['请帮我', '打印', '这份资料'], about: ['帮', '打印', '资料'], line: lineOf('rv_s78_ask_print'), does: actB,
    say: V('Tiểu Thụy nhờ in. Nói: LÀM ƠN IN GIÚP TÔI TƯ LIỆU NÀY.', 'Xiaorui asks for a print. Say: PLEASE PRINT THIS INFORMATION FOR ME.'), said: V('Đúng! Máy kêu rè rè rồi im. Có chuyện rồi.', 'Right! The machine whirrs and stops. Trouble.'),
    gag: got => told(got.join(''), `${{ 请帮我: 'Làm ơn giúp tôi', 请看我: 'Làm ơn nhìn tôi' }[got[0]]} ${{ 打印: 'in', 吃掉: 'ăn mất' }[got[1]]} ${{ 这份资料: 'tư liệu này', 这份早饭: 'suất ăn sáng này' }[got[2]]}.`, `${{ 请帮我: 'Please help me', 请看我: 'Please watch me' }[got[0]]} ${{ 打印: 'print', 吃掉: 'eat up' }[got[1]]} ${{ 这份资料: 'this information', 这份早饭: 'this breakfast' }[got[2]]}.`, [
      V('Người ở quầy nhìn Tiểu Thụy chằm chằm, không làm gì. GIÚP là 帮.', 'The clerk stares at Xiaorui and does nothing. To HELP is 帮.'), V('Bát Giới nuốt luôn tờ giấy. IN là 打印.', 'Pigsy swallows the paper. To PRINT is 打印.'), V('Máy in ra một quả trứng ốp. TƯ LIỆU là 资料.', 'The machine prints a fried egg. INFORMATION is 资料.')], got, ['请帮我', '打印', '这份资料']) },
  { slots: [['办公室的', '河里的'], ['打印机', '大熊猫'], ['坏了', '睡了']], want: ['办公室的', '打印机', '坏了'], about: ['办公室', '打印机', '坏'], line: lineOf('rv_s78_ask_broken'), does: actB,
    say: V('Báo cho người ở quầy. Nói: MÁY IN Ở VĂN PHÒNG HỎNG RỒI.', 'Tell the clerk. Say: THE OFFICE PRINTER IS BROKEN.'), said: V('Đúng! Máy được sửa. Giờ nói Tiểu Thụy cần gì.', 'Right! It gets mended. Now say what Xiaorui wants.'),
    gag: got => told(got.join(''), `${{ 打印机: 'Máy in', 大熊猫: 'Gấu trúc' }[got[1]]} ${{ 办公室的: 'ở văn phòng', 河里的: 'dưới sông' }[got[0]]} ${{ 坏了: 'hỏng rồi', 睡了: 'ngủ rồi' }[got[2]]}.`, `The ${{ 打印机: 'printer', 大熊猫: 'panda' }[got[1]]} ${{ 办公室的: 'in the office', 河里的: 'in the river' }[got[0]]} ${{ 坏了: 'is broken', 睡了: 'is asleep' }[got[2]]}.`, [
      V('Mọi người xách vợt ra bờ sông tìm. VĂN PHÒNG là 办公室.', 'Everybody goes to the river with a net. The OFFICE is 办公室.'), V('Một chú gấu trúc nằm trong phòng, không chịu in. MÁY IN là 打印机.', 'A panda lies in the office and will not print. A PRINTER is 打印机.'), V('Người ta đắp chăn cho máy in. HỎNG là 坏了.', 'Somebody tucks the printer in with a blanket. BROKEN is 坏了.')], got, ['办公室的', '打印机', '坏了']) },
  { slots: [['她', '鱼'], ['想申请', '想吃'], ['新的地址', '新的面包']], want: ['她', '想申请', '新的地址'], about: ['她', '申请', '地址'], line: lineOf('rv_s78_ask_apply'), does: actB,
    say: V('Nói giúp Tiểu Thụy: CÔ ẤY MUỐN XIN ĐỊA CHỈ MỚI.', 'Speak for Xiaorui. Say: SHE WANTS TO APPLY FOR A NEW ADDRESS.'),
    gag: got => told(got.join(''), `${{ 她: 'Cô ấy', 鱼: 'Con cá' }[got[0]]} ${{ 想申请: 'muốn xin', 想吃: 'muốn ăn' }[got[1]]} ${{ 新的地址: 'địa chỉ mới', 新的面包: 'bánh mì mới' }[got[2]]}.`, `${{ 她: 'She', 鱼: 'The fish' }[got[0]]} wants ${{ 想申请: 'to apply for', 想吃: 'to eat' }[got[1]]} ${{ 新的地址: 'a new address', 新的面包: 'fresh bread' }[got[2]]}.`, [
      V('Con cá nộp đơn, đơn ướt nhèm. CÔ ẤY là 她.', 'A fish hands in a very wet form. SHE is 她.'), V('Tiểu Thụy được mời đi ăn, đơn để quên trên bàn. XIN là 申请.', 'Xiaorui is taken to lunch and leaves the form behind. To APPLY is 申请.'), V('Người ở quầy đưa ra một ổ bánh. ĐỊA CHỈ là 地址.', 'The clerk hands over a loaf. An ADDRESS is 地址.')], got, ['她', '想申请', '新的地址']) },
];

type Key = 'print' | 'one' | 'two' | 'small';
const BUTTONS: Spot<Key>[] = [
  { k: 'two', x: -4.2, open: 'dkqctwo', full: 'dklctwo', is: V('Nút này ra hai bản chép.', 'This button makes two copies.') },
  { k: 'small', x: -1.4, open: 'dkqcsmall', full: 'dklcsmall', is: V('Nút này thu nhỏ cả nhà tờ giấy. Đừng bấm!', 'This button shrinks a whole family of forms. Don’t!') },
  { k: 'print', x: 1.4, open: 'dkqcprint', full: 'dklcprint', is: V('Nút này in từ máy tính ra.', 'This button prints from the computer.') },
  { k: 'one', x: 4.2, open: 'dkqcone', full: 'dklcone', is: V('Nút này chép thêm một bản.', 'This button makes one copy.') },
];
const PRESS: Told<Key>[] = [
  { need: 'print', key: 'rv_s78_to_print', words: ['打印', '申请'], meant: V('请打印这份申请: IN lá đơn từ máy tính.', '请打印这份申请: PRINT the application.'), said: V('Đúng: bản gốc đã in. Tiếp theo.', 'Right: the original is printed. Next.') },
  { need: 'two', key: 'rv_s78_to_two', words: ['复印', '材料'], meant: V('请复印两份材料: PHOTOCOPY hai bản.', '请复印两份材料: PHOTOCOPY two sets.'), said: V('Đúng: hai bản chép. Còn một việc.', 'Right: two copies. One more job.') },
  { need: 'one', key: 'rv_s78_to_one', words: ['复印', '资料'], meant: V('请再复印一份资料: PHOTOCOPY thêm một bản.', '请再复印一份资料: one MORE copy.'), said: V('', '') },
];

/** Small scenes with one word gone. */
const ALBUM: Scene[] = [
  { strip: 'dkseqbroken', start: '□坏了，不能用。', want: '打印机', signs: ['条件', '打印机', '复印'], line: 'rv_s78_seq_broken', words: ['打印机'], about: V('Cái máy bốc khói, giấy kẹt bên trong.', 'The machine smokes, with paper stuck inside.'), said: V('Đúng: MÁY IN hỏng! Ảnh tiếp theo.', 'Right: the PRINTER is broken! Next picture.'),
    oops: { 条件: ['dkliving', V('条件 là điều kiện. Cái đang bốc khói là một cái máy!', '条件 means conditions. What is smoking is a machine!')], 复印: ['dkcopy', V('复印 là việc chép bản. Chỗ trống là cái máy bị hỏng!', '复印 is the copying. The gap is for the machine that broke!')] } },
  { strip: 'dkseqapply', start: '他在网上□工作。', want: '申请', signs: ['申请', '打印机', '复印'], line: 'rv_s78_seq_apply', words: ['申请'], about: V('Cậu ấy gửi đơn đi từ máy tính.', 'He sends a form off from his computer.'), said: V('Đúng: NỘP ĐƠN xin việc! Còn hai ảnh.', 'Right: APPLYING for work! Two pictures left.'),
    oops: { 打印机: ['dkbroken', V('打印机 là cái máy in. Chỗ trống là một việc cậu ấy làm!', '打印机 is a printer. The gap is for something he does!')], 复印: ['dkcopy', V('复印 là photocopy. Đâu ai đi chép công việc!', '复印 is to photocopy. Nobody photocopies a job!')] } },
  { strip: 'dkseqcopy', start: '请帮我□两份。', want: '复印', signs: ['条件', '申请', '复印'], line: 'rv_s78_seq_copy', words: ['复印'], about: V('Một tờ đưa vào máy, hai tờ y hệt đi ra.', 'One sheet goes into the machine, and two alike come out.'), said: V('Đúng: PHOTOCOPY hai bản! Ảnh cuối.', 'Right: PHOTOCOPY two! Last picture.'),
    oops: { 条件: ['dkliving', V('条件 là điều kiện, không phải một việc nhờ làm!', '条件 means conditions, and nothing you ask to have done!')], 申请: ['dkjob', V('申请 là nộp đơn. Máy không nộp đơn hai bản!', '申请 is to apply. The machine does not apply twice!')] } },
  { strip: 'dkseqliving', start: '他们家的□很好。', want: '条件', signs: ['条件', '打印机', '复印'], line: 'rv_s78_seq_living', words: ['条件'], about: V('Nhà rộng, vườn xanh, chợ ngay cạnh.', 'A big house, a green garden and a market next door.'), said: V('', ''),
    oops: { 打印机: ['dkbroken', V('打印机 là máy in. Cái đang khen là cả nếp sống!', '打印机 is a printer. What is praised is how they live!')], 复印: ['dkcopy', V('复印 là photocopy. Nhà người ta đâu chép ra được!', '复印 is to photocopy. You cannot copy somebody’s home!')] } },
];

/** Four sheets that look alike: only one was written by hand and stamped. It asks for no word, so it counts for none. */
const SHEETS = [['a', -4.2], ['b', -1.4], ['c', 1.4], ['d', 4.2]] as const;
const original: Step = {
  who: 'villager', name: () => RUI, label: V('Tìm bản gốc', 'Find the original'), next: 'rv_s78b_pig', apart: true, max: 4, watch: () => FOUR,
  say: V('Bốn tờ giống nhau lẫn trên bàn. Bản gốc viết tay, dấu đỏ tươi. Bản chép thì xám xịt. Tờ nào?', 'Four sheets lie mixed on the table. The original is in handwriting with a red seal. Copies are grey. Which one?'),
  after: V('Bản chép thì đem nộp được, còn bản gốc phải giữ lại.', 'A copy can be handed over; the original is to be kept.'),
  enter: () => { clearCloth(); clearProps(); for (const [k, x] of SHEETS) show(`dksheet${k}`, x, -.7, .92); place(2.8, 4.8); },
  go: (): Target[] => SHEETS.map(([k, x]): Target => ({ x, z: 1.1, reach: 1.3, y: 3.4, id: k, button: V('Giữ tờ này', 'Keep this one'), ...k === 'b'
    ? { act: () => { clearCloth(); show('dksheetb', 0, -1.9, 1.15); rui(-3.4, -1.3, { r: .4, mood: 'cheer' }); clerk(3.4, -1.3, { r: -.4, mood: 'cheer' }); burst(0, 2, -1.2, 34, GOLD); solved(lineOf('rv_s78_own')); } }
    : { no: k === 'c' ? V('Dấu đỏ mà in thành xám: đây là bản chép. Bản gốc có dấu đỏ tươi!', 'A red seal that came out grey: that is a copy. The original has a bright red seal!') : k === 'a' ? V('Toàn chữ máy, không có dấu: đây là bản chép. Tìm nét mực tay!', 'All typed, and no seal: that is a copy. Look for pen strokes!') : V('Tờ tí hon này là bản chép bị thu nhỏ. Tìm tờ có nét mực tay và dấu đỏ!', 'This tiny one is a shrunken copy. Look for pen strokes and a red seal!') } })),
};

const TWO: Record<string, Step> = {
  rv_s78b_intro: room(halves(tell({
    who: 'villager', name: () => RUI, line: () => 'rv_s78_same', next: 'rv_s78b_teach1', watch: ROOM,
    enter: () => { fresh(); show('dkcopier', -2.6, -3.8, .95); show('dktwice', 2.6, -3.8, .95); rui(-.1, -2.6, { r: .2 }); clerk(1.4, -2.6, { r: -.3 }); place(4.9, .7); },
    text: () => V('Máy chép in ra lá đơn: hai dòng, cùng một tên. Muốn làm cho đúng thì phải in bản gốc và chép từng thứ. “两个名字怎么都一样？”', 'The copier gives out the form: two lines, one name. To do it right, the original must be printed and each paper copied. “两个名字怎么都一样？”'),
  }))),
  rv_s78b_teach1: room(teach({
    who: 'sandy', next: 'rv_s78b_signs',
    list: [
      { ch: '料', word: '资料', only: PARTS.料, say: V('米 gạo ở bên trái. Viết 斗 cái đấu: 料, đồ dùng. 资 + 料: TƯ LIỆU!', '米, rice, is on the left. Write 斗, a measure: 料, stuff. 资 + 料: INFORMATION!'), does: alone('dkmail') },
      { ch: '印', word: '打印', say: V('Viết 印, con dấu. 打 + 印: IN ẤN!', 'Write 印, a seal. 打 + 印: to PRINT!'), does: alone('dkprint') },
      { ch: '机', word: '打印机', say: V('木 gỗ và 几: 机, cái máy. 打印 + 机: MÁY IN!', '木, wood, and 几: 机, a machine. 打印 + 机: a PRINTER!'), does: alone('dkbroken') },
      { ch: '复', word: '复印', say: V('Viết 复, làm lại. 复 + 印: PHOTOCOPY!', 'Write 复, again. 复 + 印: to PHOTOCOPY!'), does: alone('dkcopy') },
    ],
    after: V('打印 ra từ máy tính, còn 复印 chép từ tờ giấy!', '打印 comes out of a computer; 复印 copies a sheet!'),
  })),
  rv_s78b_signs: room(impostor({
    who: 'sandy', words: ['资料', '打印', '打印机', '复印', '工资', '加班', '粗心'], next: 'rv_s78b_hear1',
    say: V('Nhãn trên khay giấy dán lộn, mỗi lượt có một nhãn sai. Cái nào?', 'The labels on the paper trays are muddled, and each time one is wrong. Which one?'),
    after: V('Nhãn đúng rồi. Giờ nghe!', 'The labels are right. Now listen!'),
    rounds: [
      { said: V('Đúng! Máy bốc khói là 打印机 hỏng. Thêm lượt nữa.', 'Right! The smoking machine is a broken 打印机. Once more.'), stands: [
        { hz: '资料', under: thing('dkmail', .9), no: V('Tài liệu gửi vào hộp thư: 资料 đúng rồi.', 'Material going to a mailbox: 资料 is right.'), words: ['资料'] },
        { hz: '打印', under: thing('dkprint', .9), no: V('Giấy chui ra khỏi máy: 打印 đúng rồi.', 'Paper coming out: 打印 is right.'), words: ['打印'] },
        { hz: '加班', under: thing('dkbroken', .9), lies: true, truth: '打印机', words: ['加班', '打印机'] },
      ] },
      { said: V('Đúng! Một thành hai là 复印. Lượt cuối.', 'Right! One becoming two is 复印. Last one.'), stands: [
        { hz: '打印机', under: thing('dkbroken', .9), no: V('Cái máy in hỏng: 打印机 đúng rồi.', 'A broken printer: 打印机 is right.'), words: ['打印机'] },
        { hz: '粗心', under: thing('dkcopy', .9), lies: true, truth: '复印', words: ['粗心', '复印'] },
        { hz: '资料', under: thing('dkmail', .9), no: V('Tư liệu học: 资料 đúng rồi.', 'Study material: 资料 is right.'), words: ['资料'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '工资', under: thing('dkmail', .9), lies: true, truth: '资料', words: ['工资', '资料'] },
        { hz: '打印', under: thing('dkprint', .9), no: V('In hai bản: 打印 đúng rồi.', 'Printing two: 打印 is right.'), words: ['打印'] },
        { hz: '复印', under: thing('dkcopy', .9), no: V('Chép bản: 复印 đúng rồi.', 'Making copies: 复印 is right.'), words: ['复印'] },
      ] },
    ],
  })),
  rv_s78b_hear1: room(heard(CLERK, hearFour({
    row: FOUR_B, calls: CALLS_B, next: 'rv_s78b_ink1', name: () => CLERK, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Cả văn phòng nhao nhao. Nghe rồi tới đúng hình!', 'The whole office is talking. Listen, and go to the right picture!'),
    after: V('Ồn thế mà vẫn nghe ra!', 'Heard through all that noise!'),
  }))),
  rv_s78b_ink1: room(mend({
    who: 'tripitaka', words: ['资料', '打印', '打印机', '复印'], trace: true, hide: true, next: 'rv_s78b_teach2',
    get only() { return { 料: PARTS.料 }; },
    holes: [
      { hz: '资料', at: 1, caption: V('tư liệu', 'information'), line: '资料' },
      { hz: '打印', at: 1, caption: V('in', 'to print'), line: '打印' },
      { hz: '打印机', at: 2, caption: V('máy in', 'a printer'), line: '打印机' },
      { hz: '复印', at: 0, caption: V('photocopy', 'to photocopy'), line: '复印' },
    ],
    say: i => [V('Mực máy phai rồi! “TƯ LIỆU”: chữ cuối, 料.', 'The toner is pale! “INFORMATION”: the last character, 料.'), V('“IN”: chữ cuối, 印.', '“To PRINT”: the last character, 印.'), V('“MÁY IN”: chữ cuối, 机.', '“A PRINTER”: the last character, 机.'), V('“PHOTOCOPY”: chữ đầu, 复.', '“To PHOTOCOPY”: the first character, 复.')][i],
    after: V('Nút bấm đọc được rồi. Giờ xem cần giấy gì.', 'The buttons can be read. Now what papers are needed?'),
  })),
  rv_s78b_teach2: room(teach({
    who: 'tripitaka', next: 'rv_s78b_read',
    list: [
      { ch: '材', word: '材料', only: PARTS.材, say: V('木 gỗ ở bên trái. Viết 才: 材, vật liệu. 材 + 料: GIẤY TỜ, VẬT LIỆU!', '木, wood, is on the left. Write 才: 材, timber. 材 + 料: MATERIALS!'), does: alone('dkfound') },
      { ch: '申', word: '申请', say: V('Viết 申, trình bày. 申 + 请 xin: NỘP ĐƠN XIN!', 'Write 申, to state. 申 + 请, to ask: to APPLY!'), does: alone('dkjob') },
      { ch: '条', word: '条件', say: V('Viết 条, từng điều. 条 + 件: ĐIỀU KIỆN!', 'Write 条, an item. 条 + 件: CONDITIONS!'), does: alone('dkliving') },
    ],
    after: V('Muốn 申请 phải đủ 条件 và 材料!', 'To 申请 you need to meet the 条件 and bring the 材料!'),
  })),
  rv_s78b_read: room(readTo({
    who: 'sandy', name: V('Tờ hướng dẫn', 'The instruction sheet'), label: GO, button: HERE, words: ['材料', '申请', '条件'], row: NEEDS, next: 'rv_s78b_hear2',
    say: V('Tờ hướng dẫn có ba ví dụ. Đọc từng câu: nó nói về hình nào?', 'The instruction sheet gives three examples. Read each one: which picture is it about?'),
    after: V('Hiểu tờ hướng dẫn rồi!', 'The instructions make sense!'),
    notices: [
      { line: 'rv_s78_found', words: ['材料'], need: 'found', meant: LINE_B.found, said: V('Đúng: tìm ra tài liệu! Câu tiếp.', 'Right: the material is found! Next one.') },
      { line: 'rv_s78_job', words: ['申请'], need: 'job', meant: LINE_B.job, said: V('Đúng: nộp đơn trên mạng! Còn một câu.', 'Right: applying online! One left.') },
      { line: 'rv_s78_living', words: ['条件'], need: 'living', meant: LINE_B.living, said: V('', '') },
    ],
  })),
  rv_s78b_hear2: room(heard(RUI, hearFour({
    row: NEEDS, calls: NEED_CALLS, next: 'rv_s78b_say', name: () => RUI, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Tiểu Thụy đọc to lại. Nghe rồi tới đúng hình!', 'Xiaorui reads them back aloud. Listen, and go to the right picture!'),
    after: V('Tiểu Thụy gật đầu: thuộc rồi!', 'Xiaorui nods: got it!'),
  }))),
  rv_s78b_say: room(counted(() => { turnB = 0; }, errands(beside(askB), {
    who: 'wukong', words: ['请', '帮', '我', '打印', '这', '份', '资料', '办公室', '打印机', '坏', '她', '想', '申请', '新', '地址'], whole: true, next: 'rv_s78b_ink2',
    after: V('Ba câu trôi chảy, máy cũng chịu chạy!', 'Three smooth sentences, and even the machine gives in!'), rounds: ASKS_B,
  }))),
  rv_s78b_ink2: room(mend({
    who: 'tripitaka', words: ['材料', '申请', '条件', '资料'], hide: true, next: 'rv_s78b_copier',
    get only() { return { 材: PARTS.材, 资: PARTS.资 }; },
    holes: [
      { hz: '材料', at: 0, caption: V('giấy tờ, vật liệu', 'materials'), line: '材料' },
      { hz: '申请', at: 0, caption: V('nộp đơn xin', 'to apply'), line: '申请' },
      { hz: '条件', at: 0, caption: V('điều kiện', 'conditions'), line: '条件' },
      { hz: '资料', at: 0, caption: V('tư liệu', 'information'), line: '资料' },
    ],
    say: i => [V('Ghi nhãn khay từ trí nhớ! “VẬT LIỆU”: chữ đầu, 材.', 'Label the trays from memory! “MATERIALS”: the first character, 材.'), V('“NỘP ĐƠN XIN”: chữ đầu, 申.', '“To APPLY”: the first character, 申.'), V('“ĐIỀU KIỆN”: chữ đầu, 条.', '“CONDITIONS”: the first character, 条.'), V('“TƯ LIỆU”: chữ đầu, 资.', '“INFORMATION”: the first character, 资.')][i],
    after: V('Khay nào ra khay nấy. Giờ bấm máy!', 'Every tray is labelled. Now work the machine!'),
  })),
  rv_s78b_copier: room(heard(CLERK, filling(BUTTONS, PRESS, {
    label: V('Nghe rồi bấm đúng nút', 'Listen and press the button'), words: ['打印', '申请', '复印', '材料', '资料'], next: 'rv_s78b_album', button: V('Bấm nút này', 'Press this'), slip: 'dkfamily',
    say: V('Máy chép có bốn nút. Nghe kỹ rồi hãy bấm!', 'The copier has four buttons. Listen well before you press!'),
    oops: V('Máy nhả ra cả một nhà tờ đơn, to đến bé tí. Nghe lại nhé.', 'The copier gives birth to a family of forms, big to tiny. Listen again.'), after: V('In một, chép hai, chép thêm một. Đủ cả!', 'One print, two copies and one more. All there!'),
  }))),
  rv_s78b_album: room(finishing(ALBUM, {
    who: 'sandy', name: () => V('Chuyện ở văn phòng', 'Office scenes'), label: V('Chữ nào còn thiếu?', 'Which word is missing?'), words: ['打印机', '申请', '复印', '条件'], next: 'rv_s78b_original', ask: V('Chọn chữ còn thiếu!', 'Choose the missing word!'), size: .95, from: .45,
    after: V('Bốn cảnh đủ chữ. Giờ tìm lại bản gốc!', 'Four scenes complete. Now find the original!'),
  })),
  rv_s78b_original: room(original),
  rv_s78b_pig: room(readable(lies({
    words: ['资料', '打印机', '复印', '条件'], next: 'rv_s78b_end',
    say: V('Bát Giới đoán mỗi người vừa nói gì. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy guesses what each person said. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới đòi 复印 bát cơm. Máy từ chối.', 'Pigsy tries to 复印 his rice bowl. The machine refuses.'),
    rounds: [
      { line: lineOf('rv_s78_broken'), honest: true, words: ['打印机'], no: V('Máy in bốc khói thế kia: 好像坏了 nói đúng!', 'A smoking printer: 好像坏了 is true!'), scene: () => show('dkbroken', 1.4, .1, .95) },
      { line: lineOf('rv_s78_copy'), honest: false, words: ['复印'], no: V('Đây là thư bay vào hộp, có ai 复印 đâu!', 'That is a letter going to a mailbox. Nobody 复印!'), scene: () => show('dkmail', 1.4, .1, .95) },
      { line: lineOf('rv_s78_living'), honest: true, words: ['条件'], no: V('Nhà đẹp, chợ gần: 生活条件很不错 nói đúng!', 'A nice house by a market: 生活条件很不错 is true!'), scene: () => show('dkliving', 1.4, .1, .95) },
      { line: lineOf('rv_s78_mail'), honest: false, words: ['资料'], no: V('Đây là máy chép, đâu có ai gửi vào 邮箱!', 'That is copying. Nothing goes to a 邮箱!'), scene: () => show('dkcopy', 1.4, .1, .95) },
    ],
  }))),
  rv_s78b_end: room({
    who: 'wukong', read: true, apart: true, next: 'rv_s78c_intro', watch: () => ROOM, card: () => wonCard(DESK_B, g),
    enter: () => { show('dksheetb', -2.6, -3.8, .95); rui(-.1, -2.7, { r: .1, mood: 'cheer' }); clerk(1.8, -2.6, { r: -.2, mood: 'cheer' }); place(4.9, .6); tomorrow(...DESK_B); sfx.win(); },
    say: V('Bản gốc được giữ nguyên, bản chép đủ bộ. Còn chuyện hai cái tên giống nhau thì chưa xong. Nghỉ ở đây hay đi tiếp?', 'The original is safe and the copies are complete. The two identical names are still unsolved. Rest here, or go on?'),
  }),
};

// ---- Chapter 78C: Meet the conditions -----------------------------------------------------------------------------------------------------
const FOUR_C: Row = {
  meets: one(0, 'dkmeets', 'Danh sách điều kiện tích đủ: 完全符合要求.', 'Every condition on the list is ticked: 完全符合要求.', .9),
  proof: one(1, 'dkproof', 'Bóng đèn đúng, dấu tích xanh: 事实证明.', 'A light bulb and a green tick: 事实证明.', .9),
  spare: spare(2),
  meeting: one(3, 'dkmeeting', 'Đồng hồ chín giờ, cuộc họp mở đầu: 九点正式开始.', 'The clock says nine and the meeting opens: 九点正式开始.', .9),
};
const LINE_C = {
  meets: V('他的条件完全符合要求: PHÙ HỢP yêu cầu.', '他的条件完全符合要求: MEETS the requirements.'),
  proof: V('事实证明你的想法是对的: CHỨNG MINH là đúng.', '事实证明你的想法是对的: it is PROVED right.'),
  meeting: V('会议将在九点正式开始: CHÍNH THỨC bắt đầu.', '会议将在九点正式开始: OFFICIALLY starts.'),
  homework: V('请把作业交到老师的办公室: NỘP bài.', '请把作业交到老师的办公室: HAND IN the homework.'),
  late: V('很抱歉，我来晚了: XIN LỖI vì đến muộn.', '很抱歉，我来晚了: SORRY to be late.'),
  knock: V('不好意思，打扰您一下: LÀM PHIỀN một chút.', '不好意思，打扰您一下: to BOTHER you a moment.'),
};
const CALLS_C: Call[] = [
  { need: 'meeting', words: ['正式'], short: 'rv_s78_meeting', full: 'rv_s78_meeting_not', meant: LINE_C.meeting },
  { need: 'meets', words: ['符合'], short: 'rv_s78_meets', full: 'rv_s78_meets_not', meant: LINE_C.meets },
  { need: 'proof', words: ['证明'], short: 'rv_s78_proof', full: 'rv_s78_proof_not', meant: LINE_C.proof },
];
const MANNERS: Row = {
  homework: one(0, 'dkhomework', 'Chồng vở đặt lên bàn giáo viên: 作业交到办公室.', 'A pile of exercise books on the teacher’s desk: 作业交到办公室.', .9),
  late: one(1, 'dklate', 'Người chạy tới, đồng hồ đã quá giờ: 我来晚了.', 'Somebody runs in, past the hour: 我来晚了.', .9),
  spare: spare(2),
  knock: one(3, 'dkknock', 'Gõ cửa khe khẽ: 打扰您一下.', 'A soft knock on a door: 打扰您一下.', .9),
};
const MANNER_CALLS: Call[] = [
  { need: 'knock', words: ['打扰'], short: 'rv_s78_knock', full: 'rv_s78_knock_not', meant: LINE_C.knock },
  { need: 'homework', words: ['交'], short: 'rv_s78_homework', full: 'rv_s78_homework_not', meant: LINE_C.homework },
  { need: 'late', words: ['抱歉'], short: 'rv_s78_late', full: 'rv_s78_late_not', meant: LINE_C.late },
];

let turnC = 0;
const askC = (): void => { rui(-3.6, .2, { r: .4, mood: turnC === 0 ? 'wave' : '' }); show((['dkmeets', 'dkproof', 'dkknock'] as const)[turnC] ?? 'dkknock', 3.6, -.3, .7); };
const doC = acts(clerk, () => turnC, ['dkmeets', 'dkproof', 'dkknock']);
const actC = (_: string[], right: boolean): void => { doC(right); if (right) turnC++; };
const ASKS_C: Errand[] = [
  { slots: [['这份申请', '这份早饭'], ['符合', '吃掉'], ['要求', '鸡蛋']], want: ['这份申请', '符合', '要求'], about: ['申请', '符合', '要求'], line: lineOf('rv_s78_ask_meet'), does: actC,
    say: V('Người ở quầy soát đơn. Nói: LÁ ĐƠN NÀY ĐÁP ỨNG YÊU CẦU.', 'The clerk checks the form. Say: THIS APPLICATION MEETS THE REQUIREMENTS.'), said: V('Đúng! Giờ Tiểu Thụy nộp giấy chứng minh.', 'Right! Now Xiaorui hands in the certificate.'),
    gag: got => told(got.join(''), `${{ 这份申请: 'Lá đơn này', 这份早饭: 'Suất ăn sáng này' }[got[0]]} ${{ 符合: 'đáp ứng', 吃掉: 'ăn mất' }[got[1]]} ${{ 要求: 'yêu cầu', 鸡蛋: 'quả trứng' }[got[2]]}.`, `${{ 这份申请: 'This application', 这份早饭: 'This breakfast' }[got[0]]} ${{ 符合: 'meets', 吃掉: 'eats' }[got[1]]} the ${{ 要求: 'requirements', 鸡蛋: 'egg' }[got[2]]}.`, [
      V('Một đĩa xôi được đóng dấu. LÁ ĐƠN là 申请.', 'A plate of rice gets a stamp. The APPLICATION is 申请.'), V('Lá đơn nhai rau ráu. ĐÁP ỨNG là 符合.', 'The form munches loudly. To MEET is 符合.'), V('Người ở quầy đòi quả trứng. YÊU CẦU là 要求.', 'The clerk asks for an egg. REQUIREMENTS is 要求.')], got, ['这份申请', '符合', '要求']) },
  { slots: [['我来', '猫来'], ['交', '吃'], ['证明', '早饭']], want: ['我来', '交', '证明'], about: ['我', '交', '证明'], line: lineOf('rv_s78_ask_hand'), does: actC,
    say: V('Nói giúp Tiểu Thụy: TÔI ĐẾN NỘP GIẤY CHỨNG MINH.', 'Speak for Xiaorui. Say: I HAVE COME TO HAND IN THE CERTIFICATE.'), said: V('Đúng! Ô tên thứ hai bỗng biến mất. Phải hỏi lại cho lịch sự.', 'Right! The second name box vanishes. Time to ask politely.'),
    gag: got => told(got.join(''), `${{ 我来: 'Tôi đến', 猫来: 'Mèo đến' }[got[0]]} ${{ 交: 'nộp', 吃: 'ăn' }[got[1]]} ${{ 证明: 'giấy chứng minh', 早饭: 'bữa sáng' }[got[2]]}.`, `${{ 我来: 'I have come', 猫来: 'The cat has come' }[got[0]]} to ${{ 交: 'hand in', 吃: 'eat' }[got[1]]} ${{ 证明: 'the certificate', 早饭: 'breakfast' }[got[2]]}.`, [
      V('Con mèo đẩy tờ giấy qua quầy. TÔI ĐẾN là 我来.', 'A cat pushes a paper over the counter. I HAVE COME is 我来.'), V('Giấy tờ bị nhấm mất góc. NỘP là 交.', 'A corner of the paper is nibbled. To HAND IN is 交.'), V('Quầy nhận một bát cháo. CHỨNG MINH là 证明.', 'The counter accepts a bowl of porridge. A CERTIFICATE is 证明.')], got, ['我来', '交', '证明']) },
  { slots: [['很抱歉', '很高兴'], ['打扰', '忘记'], ['您了', '月亮了']], want: ['很抱歉', '打扰', '您了'], about: ['抱歉', '打扰', '您'], line: lineOf('rv_s78_ask_sorry'), does: actC,
    say: V('Gõ lại cửa quầy. Nói: RẤT XIN LỖI, ĐÃ LÀM PHIỀN BẠN.', 'Knock at the counter again. Say: VERY SORRY TO HAVE BOTHERED YOU.'),
    gag: got => told(got.join(''), `${{ 很抱歉: 'Rất xin lỗi', 很高兴: 'Vui quá' }[got[0]]}, ${{ 打扰: 'đã làm phiền', 忘记: 'đã quên mất' }[got[1]]} ${{ 您了: 'bạn', 月亮了: 'mặt trăng' }[got[2]]}.`, `${{ 很抱歉: 'Very sorry', 很高兴: 'So glad' }[got[0]]}, I have ${{ 打扰: 'bothered', 忘记: 'forgotten' }[got[1]]} ${{ 您了: 'you', 月亮了: 'the moon' }[got[2]]}.`, [
      V('Vui vì làm phiền? Cửa quầy đóng sầm. XIN LỖI là 抱歉.', 'Glad to be a bother? The hatch slams. SORRY is 抱歉.'), V('“Quên bạn rồi!” Người ở quầy tủi thân. LÀM PHIỀN là 打扰.', '“I forgot you!” The clerk looks hurt. To BOTHER is 打扰.'), V('Mặt trăng thò đầu vào hỏi ai gọi. BẠN là 您.', 'The moon peeps in to ask who called. YOU is 您.')], got, ['很抱歉', '打扰', '您了']) },
];

type Pack = 'apply' | 'proof' | 'both' | 'pig';
const FOLDERS: Spot<Pack>[] = [
  { k: 'proof', x: -4.2, open: 'dkqbproof', full: 'dklbproof', is: V('Tập này chỉ có giấy chứng minh.', 'This folder holds only the certificate.') },
  { k: 'both', x: -1.4, open: 'dkqbboth', full: 'dklbboth', is: V('Tập này có cả đơn và giấy chứng minh.', 'This folder holds the application and the certificate.') },
  { k: 'pig', x: 1.4, open: 'dkqbpig', full: 'dklbpig', is: V('Tập này có cái bằng Bát Giới tự vẽ!', 'This folder holds a licence Pigsy drew himself!') },
  { k: 'apply', x: 4.2, open: 'dkqbapply', full: 'dklbapply', is: V('Tập này chỉ có lá đơn.', 'This folder holds only the application.') },
];
const HAND: Told<Pack>[] = [
  { need: 'apply', key: 'rv_s78_to_apply', words: ['交', '申请'], meant: V('请只交申请: CHỈ NỘP đơn.', '请只交申请: HAND IN only the application.'), said: V('Đúng: chỉ lá đơn. Quầy bên cạnh gọi.', 'Right: just the application. The next window calls.') },
  { need: 'proof', key: 'rv_s78_to_proof', words: ['申请', '交', '证明'], meant: V('申请有了，请再交证明: nộp thêm giấy CHỨNG MINH.', '申请有了，请再交证明: now the CERTIFICATE.'), said: V('Đúng: thêm giấy chứng minh. Còn một lượt.', 'Right: the certificate too. One more.') },
  { need: 'both', key: 'rv_s78_to_both', words: ['申请', '证明', '交'], meant: V('请把申请和证明一起交: NỘP cả hai.', '请把申请和证明一起交: HAND IN both together.'), said: V('', '') },
];

const POLITE: Scene[] = [
  { strip: 'dkseqknock', start: '不好意思，□您一下。', want: '打扰', signs: ['符合', '打扰', '正式'], line: 'rv_s78_knock', words: ['打扰'], about: V('Tay gõ cửa, người bên trong đang bận.', 'A knock, and somebody busy inside.'), said: V('Đúng: xin LÀM PHIỀN một chút! Ảnh tiếp.', 'Right: may I BOTHER you! Next picture.'),
    oops: { 符合: ['dkmeets', V('符合 là phù hợp. Đang gõ cửa xin phép cơ!', '符合 means to meet a requirement. This is a knock at the door!')], 正式: ['dkmeeting', V('正式 là chính thức. Gõ cửa đâu cần long trọng thế!', '正式 means official. A knock is no ceremony!')] } },
  { strip: 'dkseqsorry', start: '很□，第二个名字不见了。', want: '抱歉', signs: ['抱歉', '证明', '正式'], line: 'rv_s78_seq_sorry', words: ['抱歉'], about: V('Người ở quầy cúi đầu: ô tên thứ hai trống trơn.', 'The clerk bows: the second name box is empty.'), said: V('Đúng: quầy XIN LỖI! Còn hai ảnh.', 'Right: the counter says SORRY! Two pictures left.'),
    oops: { 证明: ['dkproof', V('证明 là chứng minh. Mất tên thì phải nói câu xin lỗi trước!', '证明 is to prove. A lost name calls for an apology first!')], 正式: ['dkmeeting', V('正式 là chính thức. “很” không đi với chuyện đó ở đây!', '正式 means official. This needs an apology!')] } },
  { strip: 'dkseqhand', start: '我来□申请和证明。', want: '交', signs: ['交', '打扰', '符合'], line: 'rv_s78_seq_hand', words: ['交'], about: V('Tiểu Thụy đặt hai tờ giấy lên quầy.', 'Xiaorui puts two papers on the counter.'), said: V('Đúng: đến NỘP! Ảnh cuối.', 'Right: come to HAND IN! Last picture.'),
    oops: { 打扰: ['dkknock', V('打扰 là làm phiền. Đâu ai làm phiền tờ đơn!', '打扰 is to bother. Nobody bothers a form!')], 符合: ['dkmeets', V('符合 là phù hợp. Tay đang đưa giấy đi mà!', '符合 is to match. Her hand is giving papers over!')] } },
  { strip: 'dkseqopen', start: '我们九点□开始办公。', want: '正式', signs: ['抱歉', '打扰', '正式'], line: 'rv_s78_seq_open', words: ['正式'], about: V('Đúng chín giờ, cửa quầy kéo lên.', 'At nine sharp the shutter goes up.'), said: V('', ''),
    oops: { 抱歉: ['dklate', V('抱歉 là xin lỗi. Mở cửa đúng giờ thì xin lỗi gì!', '抱歉 is sorry. Opening on time needs no apology!')], 打扰: ['dkknock', V('打扰 là làm phiền. Đây là giờ mở cửa!', '打扰 is to bother. This is opening time!')] } },
];

/** What the counter still asks for is on its own list: the certificate is missing. It asks for no word, so it counts for none. */
const OFFERS = [['proof', -1.2], ['none', 1.4], ['pig', 4]] as const;
const submit: Step = {
  who: 'villager', name: () => CLERK, label: V('Nộp thêm gì?', 'What else to hand in?'), next: 'rv_s78c_pig', apart: true, watch: () => FOUR,
  get line() { return lineOf('rv_s78_need'); },
  say: V('“还需要交什么材料？” Đọc tờ danh sách bên trái: thứ nào còn chưa được tích?', '“What else do I need to submit?” Read the list on the left: which thing has no tick yet?'),
  after: V('Nộp đúng thứ còn thiếu, không thiếu không thừa, và không bịa giấy tờ.', 'Hand in what is missing: no less, no more, and nothing made up.'),
  enter: () => { clearCloth(); clearProps(); show('dkneed', -4.2, -.7, 1.05); for (const [k, x] of OFFERS) show(`dksay${k}`, x, -.7, .92); place(2.8, 4.8); },
  go: (): Target[] => OFFERS.map(([k, x]): Target => ({ x, z: 1.1, reach: 1.3, y: 3.4, id: k, button: V('Đưa cái này', 'Hand this over'), ...k === 'proof'
    ? { act: () => { clearCloth(); show('dkneed', 0, -1.9, 1.1); rui(-3.4, -1.3, { r: .4, mood: 'cheer' }); clerk(3.4, -1.3, { r: -.4, mood: 'cheer' }); burst(0, 2, -1.2, 34, GOLD); solved(lineOf('rv_s78_all')); } }
    : { no: k === 'none' ? V('Danh sách còn một ô trống: thiếu giấy thì đơn chưa được nhận.', 'One box on the list is still empty: without that paper the form is not accepted.') : V('Bằng Bát Giới tự vẽ không phải giấy tờ! Chỉ nộp thứ có thật trong danh sách.', 'Pigsy’s drawn licence is no document! Hand in only what is really on the list.') } })),
};

const THREE: Record<string, Step> = {
  rv_s78c_intro: room(halves(tell({
    who: 'villager', name: () => CLERK, line: () => 'rv_s78_need', next: 'rv_s78c_teach1', watch: ROOM,
    enter: () => { fresh(); show('dkneed', -2.6, -3.8, .95); clerk(-.1, -2.6, { r: -.2 }); rui(1.8, -2.6, { r: -.4, mood: 'wave' }); place(4.9, .7); },
    text: () => V('Quầy xét điều kiện từng mục. Tiểu Thụy nhìn danh sách rồi hỏi: “还需要交什么材料？” Còn phải nộp giấy tờ gì nữa?', 'The counter checks the conditions one by one. Xiaorui looks at the list and asks: “还需要交什么材料？” What else is to be handed in?'),
  }))),
  rv_s78c_teach1: room(teach({
    who: 'sandy', next: 'rv_s78c_signs',
    list: [
      { ch: '符', word: '符合', only: PARTS.符, say: V('⺮ tre ở trên. Viết 付: 符, thẻ tre làm tin. 符 + 合 khớp: PHÙ HỢP!', 'Bamboo is on top. Write 付: 符, a tally. 符 + 合, to join: to MATCH, to meet!'), does: alone('dkmeets') },
      { ch: '证', word: '证明', only: PARTS.证, say: V('讠 lời nói ở bên trái. Viết 正 đúng: 证, làm chứng. 证 + 明 rõ: CHỨNG MINH!', '讠, words, is on the left. Write 正, right: 证, to testify. 证 + 明, clear: to PROVE!'), does: alone('dkproof') },
      { ch: '正', word: '正式', say: V('Viết 正, ngay ngắn. 正 + 式 kiểu: CHÍNH THỨC!', 'Write 正, straight. 正 + 式, a form: OFFICIAL!'), does: alone('dkmeeting') },
    ],
    after: V('证明 để chứng tỏ mình 符合, rồi mới 正式!', 'A 证明 shows that you 符合, and then it is 正式!'),
  })),
  rv_s78c_signs: room(impostor({
    who: 'sandy', words: ['符合', '证明', '正式', '工资', '加班', '粗心'], next: 'rv_s78c_hear1',
    say: V('Con dấu trên khay đóng lộn, mỗi lượt có một cái sai. Cái nào?', 'The stamps on the trays are muddled, and each time one is wrong. Which one?'),
    after: V('Dấu đúng chỗ rồi. Giờ nghe!', 'The stamps are right. Now listen!'),
    rounds: [
      { said: V('Đúng! Tích đủ mọi mục là 符合. Thêm lượt nữa.', 'Right! Every box ticked is 符合. Once more.'), stands: [
        { hz: '证明', under: thing('dkproof', .9), no: V('Sự thật chứng tỏ: 证明 đúng rồi.', 'The facts show it: 证明 is right.'), words: ['证明'] },
        { hz: '加班', under: thing('dkmeets', .9), lies: true, truth: '符合', words: ['加班', '符合'] },
        { hz: '正式', under: thing('dkmeeting', .9), no: V('Họp mở đầu đúng giờ: 正式 đúng rồi.', 'The meeting opens: 正式 is right.'), words: ['正式'] },
      ] },
      { said: V('Đúng! Chứng tỏ ai đúng là 证明. Lượt cuối.', 'Right! Showing who was right is 证明. Last one.'), stands: [
        { hz: '符合', under: thing('dkmeets', .9), no: V('Đủ điều kiện: 符合 đúng rồi.', 'The conditions are met: 符合 is right.'), words: ['符合'] },
        { hz: '工资', under: thing('dkproof', .9), lies: true, truth: '证明', words: ['工资', '证明'] },
        { hz: '正式', under: thing('dkmeeting', .9), no: V('Chín giờ khai mạc: 正式 đúng rồi.', 'It opens at nine: 正式 is right.'), words: ['正式'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '粗心', under: thing('dkmeeting', .9), lies: true, truth: '正式', words: ['粗心', '正式'] },
        { hz: '证明', under: thing('dkproof', .9), no: V('Dấu tích và bóng đèn: 证明 đúng rồi.', 'A tick and a bulb: 证明 is right.'), words: ['证明'] },
        { hz: '符合', under: thing('dkmeets', .9), no: V('Danh sách tích đủ: 符合 đúng rồi.', 'A full list of ticks: 符合 is right.'), words: ['符合'] },
      ] },
    ],
  })),
  rv_s78c_hear1: room(heard(CLERK, hearFour({
    row: FOUR_C, calls: CALLS_C, next: 'rv_s78c_ink1', name: () => CLERK, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Người ở quầy đọc quy định. Nghe rồi tới đúng hình!', 'The clerk reads out the rules. Listen, and go to the right picture!'),
    after: V('Quy định nghe qua là hiểu!', 'You follow the rules by ear!'),
  }))),
  rv_s78c_ink1: room(mend({
    who: 'tripitaka', words: ['符合', '证明', '正式'], trace: true, hide: true, next: 'rv_s78c_teach2',
    get only() { return { 符: PARTS.符, 证: PARTS.证 }; },
    holes: [
      { hz: '符合', at: 0, caption: V('phù hợp', 'to meet'), line: '符合' },
      { hz: '证明', at: 0, caption: V('chứng minh', 'to prove'), line: '证明' },
      { hz: '正式', at: 0, caption: V('chính thức', 'official'), line: '正式' },
    ],
    say: i => [V('Con dấu mòn mất nét! “PHÙ HỢP”: chữ đầu, 符.', 'The stamps are worn! “To MEET”: the first character, 符.'), V('“CHỨNG MINH”: chữ đầu, 证.', '“To PROVE”: the first character, 证.'), V('“CHÍNH THỨC”: chữ đầu, 正.', '“OFFICIAL”: the first character, 正.')][i],
    after: V('Dấu lại rõ. Giờ học cách nói cho lịch sự.', 'The stamps are clear. Now for good manners.'),
  })),
  rv_s78c_teach2: room(teach({
    who: 'tripitaka', next: 'rv_s78c_read',
    list: [
      { ch: '交', word: '交', say: V('Viết 交, hai chân bắt chéo, trao qua lại: NỘP!', 'Write 交, legs crossed, a hand-over: to HAND IN!'), does: alone('dkhomework') },
      { ch: '歉', word: '抱歉', only: PARTS.歉, say: V('兼 ở bên trái. Viết 欠 há miệng, còn thiếu: 歉. 抱 + 歉: XIN LỖI!', '兼 is on the left. Write 欠, to owe: 歉. 抱 + 歉: SORRY!'), does: alone('dklate') },
      { ch: '扰', word: '打扰', only: PARTS.扰, say: V('扌 bàn tay ở bên trái. Viết 尤: 扰, quấy. 打 + 扰: LÀM PHIỀN!', '扌, a hand, is on the left. Write 尤: 扰, to disturb. 打 + 扰: to BOTHER!'), does: alone('dkknock') },
    ],
    after: V('打扰 thì nói trước, 抱歉 thì nói sau!', 'Say 打扰 before you interrupt, and 抱歉 after a mistake!'),
  })),
  rv_s78c_read: room(readTo({
    who: 'sandy', name: V('Tấm bảng phép lịch sự', 'A card of good manners'), label: GO, button: HERE, words: ['交', '抱歉', '打扰'], row: MANNERS, next: 'rv_s78c_hear2',
    say: V('Trên quầy có ba câu mẫu. Đọc từng câu: nó nói về hình nào?', 'Three model sentences stand on the counter. Read each one: which picture is it about?'),
    after: V('Câu nào cũng lịch sự!', 'Every one of them polite!'),
    notices: [
      { line: 'rv_s78_homework', words: ['交'], need: 'homework', meant: LINE_C.homework, said: V('Đúng: nộp vở! Câu tiếp.', 'Right: handing in books! Next one.') },
      { line: 'rv_s78_late', words: ['抱歉'], need: 'late', meant: LINE_C.late, said: V('Đúng: xin lỗi vì muộn! Còn một câu.', 'Right: sorry to be late! One left.') },
      { line: 'rv_s78_knock', words: ['打扰'], need: 'knock', meant: LINE_C.knock, said: V('', '') },
    ],
  })),
  rv_s78c_hear2: room(heard(RUI, hearFour({
    row: MANNERS, calls: MANNER_CALLS, next: 'rv_s78c_say', name: () => RUI, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Tiểu Thụy tập nói trước khi tới quầy. Nghe rồi tới đúng hình!', 'Xiaorui practises before going to the window. Listen, and go to the right picture!'),
    after: V('Tiểu Thụy nói nghe lễ phép ghê!', 'Xiaorui sounds very polite!'),
  }))),
  rv_s78c_say: room(counted(() => { turnC = 0; }, errands(beside(askC), {
    who: 'wukong', words: ['这', '份', '申请', '符合', '要求', '我', '来', '交', '证明', '很', '抱歉', '打扰', '您'], whole: true, next: 'rv_s78c_ink2',
    after: V('Nói đâu ra đấy!', 'Every sentence in its place!'), rounds: ASKS_C,
  }))),
  rv_s78c_ink2: room(mend({
    who: 'tripitaka', words: ['交', '抱歉', '打扰', '符合'], hide: true, next: 'rv_s78c_folders',
    get only() { return { 歉: PARTS.歉, 扰: PARTS.扰 }; },
    holes: [
      { hz: '交', at: 0, caption: V('nộp', 'to hand in'), line: '交' },
      { hz: '抱歉', at: 1, caption: V('xin lỗi', 'sorry'), line: '抱歉' },
      { hz: '打扰', at: 1, caption: V('làm phiền', 'to bother'), line: '打扰' },
      { hz: '符合', at: 1, caption: V('phù hợp', 'to meet'), line: '符合' },
    ],
    say: i => [V('Viết giấy nhắn từ trí nhớ! “NỘP”: chữ 交.', 'Write a note from memory! “To HAND IN”: 交.'), V('“XIN LỖI”: chữ cuối, 歉.', '“SORRY”: the last character, 歉.'), V('“LÀM PHIỀN”: chữ cuối, 扰.', '“To BOTHER”: the last character, 扰.'), V('“PHÙ HỢP”: chữ cuối, 合.', '“To MEET”: the last character, 合.')][i],
    after: V('Giấy nhắn viết xong. Giờ nộp hồ sơ!', 'The note is written. Now hand in the folders!'),
  })),
  rv_s78c_folders: room(heard(CLERK, filling(FOLDERS, HAND, {
    label: V('Nghe rồi nộp đúng tập', 'Listen and hand in the folder'), words: ['交', '申请', '证明'], next: 'rv_s78c_polite', button: V('Nộp tập này', 'Hand in this one'), slip: 'dkqueue',
    say: V('Ba quầy, ba lời dặn khác nhau. Nghe kỹ rồi nộp!', 'Three windows, three different requests. Listen well before you hand anything in!'),
    oops: V('Bát Giới nộp nhầm, lại ra cuối hàng. Nghe lại nhé.', 'Pigsy hands in the wrong one and goes to the back of the queue. Listen again.'), after: V('Ba quầy đều đã nhận!', 'All three windows have what they asked for!'),
  }))),
  rv_s78c_polite: room(finishing(POLITE, {
    who: 'sandy', name: () => V('Ở quầy tiếp nhận', 'At the window'), label: V('Chữ nào còn thiếu?', 'Which word is missing?'), words: ['打扰', '抱歉', '交', '正式'], next: 'rv_s78c_submit', ask: V('Chọn chữ còn thiếu!', 'Choose the missing word!'), size: .95, from: .45,
    after: V('Lời lẽ đâu vào đấy. Còn thiếu một thứ giấy!', 'Well said. One paper is still missing!'),
  })),
  rv_s78c_submit: room(submit),
  rv_s78c_pig: room(readable(lies({
    words: ['符合', '证明', '抱歉', '打扰'], next: 'rv_s78c_film',
    say: V('Bát Giới kể lại chuyện ở quầy theo hình. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy retells the visit from pictures. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới 抱歉 cái ghế vì lỡ ngồi lên.', 'Pigsy says 抱歉 to his chair for sitting on it.'),
    rounds: [
      { line: lineOf('rv_s78_meets'), honest: true, words: ['符合'], no: V('Mọi mục đều tích: 完全符合要求 nói đúng!', 'Every box ticked: 完全符合要求 is true!'), scene: () => show('dkmeets', 1.4, .1, .95) },
      { line: lineOf('rv_s78_proof'), honest: false, words: ['证明'], no: V('Đây là người chạy muộn, chưa 证明 được gì!', 'That is somebody running late. Nothing is 证明 there!'), scene: () => show('dklate', 1.4, .1, .95) },
      { line: lineOf('rv_s78_late'), honest: false, words: ['抱歉'], no: V('Đây là chồng vở trên bàn, đâu có ai 来晚!', 'That is a pile of books. Nobody is late!'), scene: () => show('dkhomework', 1.4, .1, .95) },
      { line: lineOf('rv_s78_knock'), honest: true, words: ['打扰'], no: V('Gõ cửa khe khẽ: 打扰您一下 nói đúng!', 'A soft knock: 打扰您一下 is true!'), scene: () => show('dkknock', 1.4, .1, .95) },
    ],
  }))),
  rv_s78c_film: room(halves(tell({
    who: 'villager', name: () => RUI, line: () => 'rv_s78_under', next: 'rv_s78c_end', watch: ROOM,
    enter: () => { fresh(); show('dkcarbon', 0, -3.4, 1.15); rui(-2.4, -2.4, { r: .4, mood: 'cheer' }); clerk(2.4, -2.4, { r: -.4 }); place(4.9, .7); },
    text: () => V('Nhấc tờ đơn lên, bên dưới là tờ giấy than. Ô thứ hai in mất, mà giấy than vẫn giữ đủ hai tên, trong đó có 回声村. “你看，下面还有一张纸！”', 'Under the form lies a carbon sheet. The printer lost the second box, but the carbon kept both names, and one of them is 回声村. “你看，下面还有一张纸！”'),
  }))),
  rv_s78c_end: room({
    who: 'wukong', read: true, apart: true, next: 'rv_s79a_intro', watch: () => ROOM, card: () => wonCard(DESK_C, g),
    buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('rv_s78a_intro') }],
    enter: () => { show('dkcarbon', -2.6, -3.8, .95); rui(-.1, -2.7, { r: .1, mood: 'cheer' }); clerk(1.8, -2.6, { r: -.2, mood: 'cheer' }); place(4.9, .6); tomorrow(...DESK_C); sfx.win(); later(.6, () => say(lineOf('rv_s78_names'))); },
    say: V('一个村，两个名字: một làng, hai tên. Góc giấy than ghi bài báo của người trưởng bưu cục cuối cùng. Chơi lại, hay nghỉ ở đây?', '一个村，两个名字: one village, two names. A corner of the carbon points to an article by the last postmaster. Play again, or rest here?'),
  }),
};

for (const [steps, from] of [[ONE, 'rv_s78a_intro'], [TWO, 'rv_s78b_intro'], [THREE, 'rv_s78c_intro']] as const) onMeadow(steps, from, V('Tờ đơn một tên', 'The one-name form'));
