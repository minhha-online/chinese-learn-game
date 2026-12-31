// The class that never graduates (design/stage-40-plan.md): Stage 40, behind the school gate the sundial pointed at.
// Chapter 40A seats the pupils by grade and by class. Chapter 40B puts lessons, the end of the day and a holiday on one calendar, and moves a leave slip.
// Chapter 40C listens to a text, writes the missing note, and rubs a pencil over a margin until a library stamp shows.
import { say, sfx } from '../audio';
import { lineOf } from '../content/content';
import type { Both } from '../game/types';
import { PARTS, wonCard } from '../play/cards';
import { byEar, type Heard } from '../play/craft';
import { hour, onMeadow, place } from '../play/meadow/life';
import { tomorrow } from '../play/meadow/support';
import { later } from '../play/meadow/timers';
import { mend } from '../play/mend';
import { order as errands, type Errand } from '../play/order';
import { V, g, paint, q, solved, to, type Step, type Target } from '../play/play';
import { clearCloth, spread, type Guest, type Thing } from '../world/picnic';
import { burst } from '../world/scene';
import { craft, fresh, gaps, impostor, lies, poof, show, teach } from './feast';
import { counted, one, readTo, told } from './journey';
import { at, beside, readable } from './lost';
import { put, tell } from './picnic';
import { both, halves } from './school';
import { ROOM, hears, shine, thing } from './shop';
import { FOUR, hearFour, type Call, type Row } from './stop';

/** The new words of the three chapters (20 HSK 3 entries). */
export const CLASS_A = ['校园', '校长', '班级', '年级', '初中', '男生', '女生'];
export const CLASS_B = ['学期', '节', '放学', '放假', '假期', '作业', '请假'];
export const CLASS_C = ['黑板', '课本', '课文', '铅笔', '笔记', '笔记本'];

const HEAD = V('Cô hiệu trưởng', 'The principal'), RUNNER = V('Bạn liên lạc', 'The messenger'), PUPIL = V('Giọng một bạn học sinh', 'A pupil’s voice');
const GOLD = [0xffc23a, 0xfff1cf, 0xff8a2a], X4 = [-4.2, -1.4, 1.4, 4.2] as const;

/** In the school yard, by day. */
const yard = (s: Step): Step => { const { enter } = s; return at('campus')(Object.assign(s, { enter: () => { hour(.3); enter?.(); } })); };
const head = (x: number, z: number, more: Partial<Guest> = {}): void => put('principal', x, z, more);
const runner = (x: number, z: number, more: Partial<Guest> = {}): void => put('messenger', x, z, more);
const pig = (x: number, z: number, more: Partial<Guest> = {}): void => put('pigsy', x, z, more);
/** Shows one thing alone while a character is taught. */
const alone = (what: Thing, size = 1.1) => (): void => { clearCloth(); show(what, 0, -2, size); shine(); };
/** The same four things, standing in another order. */
const moved = (row: Row, ids: string[]): Row => Object.fromEntries(ids.map((id, i) => [id, { ...row[id], x: X4[i] }]));
/** What stands beside a request, and what comes of it: right makes the messenger glad, wrong sends in Pigsy. */
const acts = (turn: { n: number }, good: readonly Thing[], bad: readonly Thing[]) => (_: string[], right: boolean): void => {
  clearCloth(); if (right) runner(-1.5, .3, { r: .4, mood: 'cheer' }); else pig(-1.4, .3, { r: .3, mood: 'angry' });
  show((right ? good : bad)[turn.n], 1.4, 0, .9); poof(right); if (right) turn.n++;
};
const asking = (turn: { n: number }, things: readonly Thing[]) => (): void => { runner(-3.5, .2, { r: .4, mood: turn.n === 1 ? '' : 'wave' }); show(things[Math.min(turn.n, things.length - 1)], 3.6, -.3, .75); };

// ---- Chapter 40A: Which class ----------------------------------------------------------------------------------------------------------------
const SCHOOL: Row = {
  campus: one(0, 'cgcampus', 'Cổng, sân, cây và nhà học, tất cả nằm trong tường rào: 校园.', 'A gate, a yard, trees and a building, all inside one wall: 校园.', .95),
  boss: one(1, 'cgboss', 'Người đứng sau bục có micro: 校长.', 'The one at the stand with the microphone: 校长.', .95),
  klass: one(2, 'cgklass', 'Các bạn cùng chụp chung một tấm ảnh: 班级.', 'Pupils who sit for one photo together: 班级.', .95),
  grade: one(3, 'cggrade', 'Các bậc 1, 2, 3, mỗi năm lên một bậc: 年级.', 'Steps 1, 2, 3, one up every year: 年级.', .95),
};
const TOLD_A = {
  campus: V('Câu này là 校园很大: KHUÔN VIÊN TRƯỜNG rất rộng.', 'It says 校园很大: the CAMPUS is very big.'), boss: V('Câu này là 校长来了: HIỆU TRƯỞNG tới rồi.', 'It says 校长来了: the PRINCIPAL is here.'),
  klass: V('Câu này là 这是我们的班级: đây là LỚP của chúng mình.', 'It says 这是我们的班级: this is our CLASS.'), grade: V('Câu này là 我上三年级: mình học KHỐI ba.', 'It says 我上三年级: I am in the third GRADE.'),
};
const SCHOOL_CALLS: Call[] = [
  { need: 'campus', words: ['校园'], short: 'l3s40_campus', full: 'l3s40_campus_not', meant: TOLD_A.campus },
  { need: 'boss', words: ['校长'], short: 'l3s40_head', full: 'l3s40_head_not', meant: TOLD_A.boss },
  { need: 'klass', words: ['班级'], short: 'l3s40_class', full: 'l3s40_class_not', meant: TOLD_A.klass },
  { need: 'grade', words: ['年级'], short: 'l3s40_grade', full: 'l3s40_grade_not', meant: TOLD_A.grade },
];
const PUPILS: Row = {
  boy: one(0, 'cgboy', 'Bạn nam ngồi bàn, cầm bút viết: 男生.', 'A boy at a desk, with a pen in his hand: 男生.', .95),
  boss: one(1, 'cgboss', 'Đây là hiệu trưởng. Không ai nhắc tới cô.', 'This is the principal. Nobody spoke of her.', .95),
  junior: one(2, 'cgjunior', 'Trường có khối 7, 8, 9: 初中.', 'A school with grades 7, 8 and 9: 初中.', .95),
  girls: one(3, 'cggirls', 'Hai bạn nữ tết tóc, mỗi bạn một quyển sách: 女生.', 'Two girls with plaits, a book each: 女生.', .95),
};
const PUPIL_CALLS: Call[] = [
  { need: 'girls', words: ['女生'], short: 'l3s40_girls', full: 'l3s40_girls_not', meant: V('女生们在看书: các BẠN NỮ đang đọc sách.', '女生们在看书: the GIRLS are reading.') },
  { need: 'junior', words: ['初中'], short: 'l3s40_junior', full: 'l3s40_junior_not', meant: V('我在读初中: mình đang học CẤP HAI.', '我在读初中: I am in JUNIOR HIGH.') },
  { need: 'boy', words: ['男生'], short: 'l3s40_boy', full: 'l3s40_boy_not', meant: V('那个男生在写字: BẠN NAM kia đang viết chữ.', '那个男生在写字: that BOY is writing.') },
];

const turnA = { n: 0 };
const YARD_ASKS: Errand[] = [
  { slots: [['校长', '小狗'], ['睡觉', '来'], ['了', '吗']], want: ['校长', '来', '了'], about: ['校长', '来', '了'], line: lineOf('l3s40_head'), does: acts(turnA, ['cgboss', 'cgjunior', 'cggirls'], ['cat', 'cgtiny', 'cgcampus']),
    say: V('Có tiếng giày cộp cộp! Cả sân ồn quá, báo cho các bạn: HIỆU TRƯỞNG TỚI RỒI!', 'Footsteps! The yard is far too loud. Tell everybody: THE PRINCIPAL IS HERE!'), said: V('Cả sân im phăng phắc, đứng thẳng hàng. Có bạn hỏi bạn học trường nào, trả lời đi!', 'The whole yard goes quiet and stands in line. Somebody asks which school you go to. Answer!'),
    gag: got => told(got.join(''), `${{ 校长: 'Hiệu trưởng', 小狗: 'Cún con' }[got[0]]} ${{ 来: 'tới', 睡觉: 'ngủ' }[got[1]]} ${{ 了: 'rồi.', 吗: 'à?' }[got[2]]}`, got[2] === '吗' ? `Is ${{ 校长: 'the principal', 小狗: 'the puppy' }[got[0]]} ${{ 来: 'coming', 睡觉: 'asleep' }[got[1]]}?` : `${{ 校长: 'The principal', 小狗: 'The puppy' }[got[0]]} is ${{ 来: 'here', 睡觉: 'asleep' }[got[1]]}.`, [
      V('Cả sân ùa ra tìm cún con, càng ồn hơn! HIỆU TRƯỞNG là 校长.', 'The whole yard runs off to find the puppy, louder than ever! The PRINCIPAL is 校长.'), V('Các bạn rón rén đi, ai cũng suỵt. TỚI là 来.', 'Everybody tiptoes about and says hush. To COME is 来.'), V('Đó là câu hỏi, ai cũng ngó quanh. Chuyện đã rồi thì thêm 了!', 'That is a question, and everybody looks around. For something that has happened, end with 了!')], got, ['校长', '来', '了']) },
  { slots: [['狗在', '我在'], ['吃', '读'], ['初中', '米饭']], want: ['我在', '读', '初中'], about: ['我', '读', '初中'], line: lineOf('l3s40_junior'), does: acts(turnA, ['cgboss', 'cgjunior', 'cggirls'], ['cat', 'cgtiny', 'cgcampus']),
    say: V('Bạn ấy đeo phù hiệu số 7. Nói giúp bạn ấy: MÌNH ĐANG HỌC CẤP HAI!', 'The badge says 7. Say it for them: I AM IN JUNIOR HIGH!'), said: V('“A, thế là đàn anh đàn chị!” Từ góc sân có tiếng lật sách. Kể xem ai ở đó!', '“Oh, one of the big ones!” Pages rustle in a corner of the yard. Say who is there!'),
    gag: got => told(got.join(''), `${{ 我在: 'Mình', 狗在: 'Con chó' }[got[0]]} đang ${{ 读: got[2] === '初中' ? 'học' : 'đọc', 吃: 'ăn' }[got[1]]} ${{ 初中: 'cấp hai', 米饭: 'cơm' }[got[2]]}.`, `${{ 我在: 'I am', 狗在: 'The dog is' }[got[0]]} ${{ 读: got[2] === '初中' ? 'attending' : 'reading', 吃: 'eating' }[got[1]]} ${{ 初中: 'junior high', 米饭: 'rice' }[got[2]]}.`, [
      V('Con chó ngồi vào bàn đầu, giơ chân xin phát biểu! MÌNH là 我.', 'The dog takes a seat in front and puts up a paw! I is 我.'), V('Bát Giới gặm luôn cái cổng trường. HỌC ở một trường là 读.', 'Pigsy takes a bite out of the school gate. To ATTEND a school is 读.'), V('Giở bát cơm ra mà đọc, chẳng thấy chữ nào! CẤP HAI là 初中.', 'You open the rice bowl, and there is nothing to read! JUNIOR HIGH is 初中.')], got, ['我在', '读', '初中']) },
  { slots: [['小猫们', '女生们'], ['在看', '在吃'], ['书', '苹果']], want: ['女生们', '在看', '书'], about: ['女生', '看', '书'], line: lineOf('l3s40_girls'), does: acts(turnA, ['cgboss', 'cgjunior', 'cggirls'], ['cat', 'cgtiny', 'cgcampus']),
    say: V('Hai bạn tết tóc ngồi dưới gốc cây. Nói: CÁC BẠN NỮ ĐANG ĐỌC SÁCH!', 'Two pupils with plaits sit under a tree. Say: THE GIRLS ARE READING!'),
    gag: got => told(got.join(''), `${{ 女生们: 'Các bạn nữ', 小猫们: 'Mấy chú mèo con' }[got[0]]} đang ${{ 在看: got[2] === '书' ? 'đọc' : 'ngắm', 在吃: 'ăn' }[got[1]]} ${{ 书: 'sách', 苹果: 'táo' }[got[2]]}.`, `${{ 女生们: 'The girls', 小猫们: 'The kittens' }[got[0]]} are ${{ 在看: got[2] === '书' ? 'reading' : 'looking at', 在吃: 'eating' }[got[1]]} ${{ 书: 'books', 苹果: 'apples' }[got[2]]}.`, [
      V('Mèo con lật trang bằng đuôi, giỏi thật! Nhưng CÁC BẠN NỮ là 女生们.', 'The kittens turn the pages with their tails. Clever! But the GIRLS are 女生们.'), V('Bát Giới xin một miếng, rồi nhăn mặt. ĐỌC sách là 看.', 'Pigsy asks for a bite, and pulls a face. To READ a book is 看.'), V('Hai bạn nhìn quả táo mãi, chờ nó kể chuyện! SÁCH là 书.', 'They stare at the apple and wait for a story! A BOOK is 书.')], got, ['女生们', '在看', '书']) },
];

/** The four doors, every grade with every class, in another order for each pupil. */
const DOORS = ['one', 'two', 'three', 'four'] as const;
type Door = 'dcb' | 'dbc' | 'dcc' | 'dbb';
const PLATE: Record<Door, { what: Thing; grade: number; group: number; name: string }> = { dcb: { what: 'cgdcb', grade: 3, group: 2, name: '三年级二班' }, dbc: { what: 'cgdbc', grade: 2, group: 3, name: '二年级三班' }, dcc: { what: 'cgdcc', grade: 3, group: 3, name: '三年级三班' }, dbb: { what: 'cgdbb', grade: 2, group: 2, name: '二年级二班' } };
const HUNG: Door[][] = [['dbc', 'dcc', 'dcb', 'dbb'], ['dcc', 'dcb', 'dbb', 'dbc'], ['dbb', 'dcc', 'dbc', 'dcb']];
const SEATS: { door: Door; short: string; full: string; meant: Both; who: 'mei' | 'di' | 'an' }[] = [
  { door: 'dcb', who: 'mei', short: 'l3s40_dcb', full: 'l3s40_dcb_not', meant: V('Cô nói 三年级二班: KHỐI ba, LỚP hai!', 'She said 三年级二班: GRADE three, CLASS two!') },
  { door: 'dbc', who: 'di', short: 'l3s40_dbc', full: 'l3s40_dbc_not', meant: V('Cô nói 二年级三班: KHỐI hai, LỚP ba!', 'She said 二年级三班: GRADE two, CLASS three!') },
  { door: 'dcc', who: 'an', short: 'l3s40_dcc', full: 'l3s40_dcc_not', meant: V('Cô nói 三年级三班: KHỐI ba, LỚP ba!', 'She said 三年级三班: GRADE three, CLASS three!') },
];
let seat = 0;
const doors = (): void => { clearCloth(); HUNG[seat].forEach((k, i) => show(PLATE[k].what, X4[i], .1, .95)); };
const seatStep = (): Step => {
  const s = byEar(craft, {
    who: 'villager', kind: 'T10', words: ['年级'], from: [2.8, 4.8], folk: [], next: 'l3s40a_pig', watch: FOUR, enter: () => { seat = 0; doors(); }, calm: () => { seat++; doors(); },
    spots: Object.fromEntries(DOORS.map((d, i) => [d, { x: X4[i], z: 1, y: 4.3, button: V('Mời vào lớp này', 'Seat them here') }])),
    say: V('Cửa nào cũng có hai tấm biển: vàng là khối 年级, xanh là lớp 班. Nghe cô giới thiệu từng bạn rồi mời bạn ấy vào đúng cửa!', 'Every door has two plates: yellow for the grade, 年级, and blue for the class, 班. Listen to each introduction, and seat the pupil behind the right door!'),
    after: () => V('Ba bạn đã ngồi đúng chỗ. Trong sổ chỉ còn một cái tên không có bàn...', 'All three are in their seats. Only one name in the register has no desk...'),
    rounds: () => SEATS.map((d, r): Heard => ({
      line: hears(d.short, d.full), need: DOORS[HUNG[r].indexOf(d.door)], words: ['年级'], win: () => sfx.good(), next: V('Đúng lớp rồi! Mấy tấm biển lại đổi chỗ, nghe bạn tiếp theo!', 'The right class! The plates change places again. Listen for the next pupil!'),
      wrong: id => {
        const got = PLATE[HUNG[r][DOORS.indexOf(id as typeof DOORS[number])]], want = PLATE[d.door], grade = got.grade !== want.grade, group = got.group !== want.group;
        return both(grade && group ? V('Sai cả khối lẫn lớp! Bát Giới ngồi vào, cái bàn bé tí kẹt cứng.', 'Wrong grade and wrong class! Pigsy sits down there, and the tiny desk is stuck to him.') : grade ? V('Đúng số lớp, nhưng sai KHỐI! Bàn ở đây bé tí, Bát Giới ngồi vào là kẹt.', 'The right class number, but the wrong GRADE! The desks are tiny here, and Pigsy is stuck in one.') : V('Đúng khối, nhưng sai LỚP! Bát Giới ngồi vào cái bàn bé tí của người khác.', 'The right grade, but the wrong CLASS! Pigsy squeezes into somebody else’s tiny desk.'), d.meant);
      },
    })),
  });
  const { go } = s;
  // A wrong door opens on Pigsy at a desk that is far too small.
  s.go = () => go!().map(t => { const { name } = PLATE[HUNG[seat][DOORS.indexOf(t.id as typeof DOORS[number])]]; return { ...t, button: V(`Vào ${name}`, `Into ${name}`) }; }).map(t => t.no ? { ...t, act: () => { t.act?.(); const i = DOORS.indexOf(t.id as typeof DOORS[number]), now = seat; doors(); spread.delete(PLATE[HUNG[seat][i]].what); show('cgtiny', X4[i], .1, .95); later(2.6, () => { if (seat === now && !q.done) doors(); }); } } : t);
  return readable(Object.assign(s, { label: V('Nghe khối và lớp, rồi chọn cửa', 'Listen for the grade and the class'), name: () => HEAD }));
};

const ONE: Record<string, Step> = {
  l3s40a_intro: yard(halves(tell({
    who: 'villager', name: () => RUNNER, line: () => 'l3s40_campus', next: 'l3s40a_teach1', watch: ROOM,
    enter: () => { fresh(); show('cgphotos', -1.75, -3.4, .68); head(.2, -2.6, { r: -.3 }); runner(1.3, -2.5, { r: -.2, mood: 'wave' }); pig(2.5, -2.6, { r: -.4 }); place(4.9, .7); },
    text: () => V('Bóng đồng hồ mặt trời chỉ qua cổng trường. Trên bảng là ảnh lớp của bốn năm, mà năm nào cũng có cùng một bạn, bốn bộ đồng phục khác nhau! Góc ảnh nào bạn ấy cũng vẽ một cái máy ảnh nhỏ. Cô hiệu trưởng bảo: “Em ấy tốt nghiệp lâu rồi mà!”', 'The sundial’s shadow points through a school gate. Four years of class photos hang on one board, and the same pupil is in all of them, in four different uniforms! She drew a little camera in every margin. “But she graduated long ago,” says the principal.'),
  }))),
  l3s40a_teach1: yard(teach({
    who: 'sandy', next: 'l3s40a_read',
    list: [
      { ch: '园', word: '校园', only: PARTS.园, say: V('Tường rào 囗 bao quanh. Viết 元 ở trong: 园, khu vườn. 校园 là KHUÔN VIÊN TRƯỜNG!', 'The wall 囗 goes all around. Write 元 inside: 园, a garden. 校园 is the school’s own, the CAMPUS!'), does: alone('cgcampus') },
      { ch: '长', word: '校长', say: V('Bốn nét! Đọc là zhǎng, người đứng đầu: 校长, HIỆU TRƯỞNG!', 'Four strokes! Said zhǎng, it is the head: 校长, the PRINCIPAL!'), does: alone('cgboss') },
      { ch: '班', word: '班级', only: PARTS.班, say: V('Viết 王 ở bên trái. Hai chữ 王, ở giữa là vạch chia nhóm: 班级, LỚP!', 'Write 王 on the left. Two 王 with a line that parts them: 班级, a CLASS!'), does: alone('cgklass') },
      { ch: '级', word: '年级', only: PARTS.级, say: V('Sợi tơ 纟 ở bên trái. Viết 及: 级, một bậc. Mỗi năm 年 một bậc: 年级, KHỐI!', 'Silk 纟 is on the left. Write 及: 级, a step. One step for every year 年: 年级, a GRADE!'), does: alone('cggrade') },
    ],
    after: V('年级 là khối, đếm theo năm. 班级 là lớp, các bạn học chung một phòng.', '年级 is the grade, counted in years. 班级 is the class, those who share a room.'),
  })),
  l3s40a_read: yard(readTo({
    who: 'sandy', name: V('Mặt sau tấm ảnh', 'The back of a photo'), label: V('Đọc rồi tới đúng chỗ', 'Read and go there'), button: V('Dán ảnh ở đây', 'Stick it here'), words: ['校园', '校长', '班级', '年级'], row: SCHOOL, next: 'l3s40a_hear1',
    say: V('Bốn tấm ảnh rơi khỏi bảng. Mặt sau mỗi tấm có ghi một câu: đọc rồi dán lại đúng chỗ!', 'Four photos fell off the board. Each has a line on its back: read it, and stick the photo where it belongs!'),
    after: V('Ảnh về đúng chỗ. Chuông vào lớp vừa reo!', 'The photos are back. And there goes the bell!'),
    notices: [
      { line: 'l3s40_grade', words: ['年级'], need: 'grade', meant: TOLD_A.grade, said: V('Đúng, bậc số 3! Tấm tiếp theo.', 'Right, step number 3! Next photo.') },
      { line: 'l3s40_head', words: ['校长'], need: 'boss', meant: TOLD_A.boss, said: V('Đúng cô hiệu trưởng! Tấm tiếp theo.', 'The principal it is! Next photo.') },
      { line: 'l3s40_class', words: ['班级'], need: 'klass', meant: TOLD_A.klass, said: V('Đúng cả lớp! Còn một tấm.', 'The whole class! One photo left.') },
      { line: 'l3s40_campus', words: ['校园'], need: 'campus', meant: TOLD_A.campus, said: V('', '') },
    ],
  })),
  l3s40a_hear1: yard(hearFour({
    row: moved(SCHOOL, ['boss', 'grade', 'campus', 'klass']), calls: SCHOOL_CALLS, next: 'l3s40a_ink1', name: () => RUNNER, stand: () => {},
    label: V('Nghe rồi tìm đúng chỗ', 'Listen and find it'), button: V('Chỗ này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Bạn liên lạc hô to giữa sân. Nghe rồi tới đúng chỗ!', 'The messenger shouts across the yard. Listen, and go to the right place!'),
    after: V('Bạn nghe ra cả trường! Giờ xem lại sổ lớp nào.', 'You heard the whole school! Now for the class register.'),
  })),
  l3s40a_ink1: yard(mend({
    who: 'tripitaka', words: ['校园', '校长', '班级', '年级'], trace: true, hide: true, next: 'l3s40a_teach2',
    get only() { return { 园: PARTS.园, 班: PARTS.班, 级: PARTS.级, ...gaps({ 长: [2, 3] }) }; },
    holes: [
      { hz: '校园很大', at: 1, caption: V('khuôn viên rất rộng', 'a very big campus'), line: '校园' },
      { hz: '校长来了', at: 1, caption: V('hiệu trưởng tới rồi', 'the principal is here'), line: '校长' },
      { hz: '我们的班级', at: 3, caption: V('lớp của chúng mình', 'our class'), line: '班级' },
      { hz: '三年级', at: 2, caption: V('khối ba', 'grade three'), line: '年级' },
    ],
    say: i => [V('Mưa làm nhòe sổ lớp! “Khuôn viên rất rộng”: thiếu 园.', 'Rain got into the register! “A very big campus”: 园 is missing.'), V('“Hiệu trưởng tới rồi”: thiếu 长.', '“The principal is here”: 长 is missing.'), V('“Lớp của chúng mình”: thiếu 班.', '“Our class”: 班 is missing.'), V('“Khối ba”: thiếu 级.', '“Grade three”: 级 is missing.')][i],
    after: V('Bìa sổ đọc được rồi. Giờ tới tên các bạn!', 'The cover can be read again. Now for the pupils!'),
  })),
  l3s40a_teach2: yard(teach({
    who: 'tripitaka', next: 'l3s40a_signs',
    list: [
      { ch: '初', word: '初中', only: PARTS.初, say: V('Áo 衤 ở bên trái. Viết con dao 刀: cắt vải là bước ĐẦU TIÊN may áo. 初中, CẤP HAI!', 'Clothes 衤 are on the left. Write the knife 刀: cutting cloth is the FIRST step. 初中, JUNIOR HIGH!'), does: alone('cgjunior') },
      { ch: '男', word: '男生', only: PARTS.男, say: V('Ruộng 田 ở trên. Viết sức 力 ở dưới: 男生, BẠN NAM!', 'A field 田 is on top. Write strength 力 below: 男生, a BOY at school!'), does: alone('cgboy') },
      { ch: '女', word: '女生', say: V('Ba nét: 女. Thêm 生 của 学生: 女生, BẠN NỮ!', 'Three strokes: 女. Add the 生 of 学生: 女生, a GIRL at school!'), does: alone('cggirls') },
    ],
    after: V('初中 là cấp hai, rồi mới tới 高中. 男生 là bạn nam, 女生 là bạn nữ.', '初中 is junior high, and 高中 comes after it. 男生 is a boy, 女生 a girl.'),
  })),
  l3s40a_signs: yard(impostor({
    who: 'sandy', words: ['初中', '男生', '女生', '校园'], next: 'l3s40a_hear2',
    say: V('Bát Giới ghi chú giúp dưới mấy tấm ảnh, và ghi nhầm một tấm. Tấm nào?', 'Pigsy wrote the captions for these photos, and got one wrong. Which?'),
    after: V('Chú thích nào cũng đúng. Nghe các bạn ngoài sân nào!', 'Every caption is right. Now listen to the pupils in the yard!'),
    rounds: [
      { said: V('Đúng! Bạn này là 男生. Thêm lượt nữa.', 'Right! This one is a 男生. Once more.'), stands: [
        { hz: '女生', under: thing('cggirls', .95), no: V('Hai bạn nữ tết tóc: 女生 đúng rồi.', 'Two girls with plaits: 女生 is right.'), words: ['女生'] },
        { hz: '初中', under: thing('cgjunior', .95), no: V('Trường có khối 7, 8, 9: 初中 đúng rồi.', 'A school with grades 7, 8, 9: 初中 is right.'), words: ['初中'] },
        { hz: '女生', under: thing('cgboy', .95), lies: true, truth: '男生', words: ['女生', '男生'] },
      ] },
      { said: V('Đúng! Khối 7, 8, 9 là 初中. Lượt cuối.', 'Right! Grades 7, 8 and 9 are 初中. Last one.'), stands: [
        { hz: '高中', under: thing('cgjunior', .95), lies: true, truth: '初中', words: ['初中'] },
        { hz: '男生', under: thing('cgboy', .95), no: V('Bạn nam đang viết: 男生 đúng rồi.', 'A boy, writing: 男生 is right.'), words: ['男生'] },
        { hz: '校园', under: thing('cgcampus', .95), no: V('Cổng, sân, cây và nhà học: 校园 đúng rồi.', 'A gate, a yard, trees, a building: 校园 is right.'), words: ['校园'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '初中', under: thing('cgjunior', .95), no: V('Trường có khối 7, 8, 9: 初中 đúng rồi.', 'A school with grades 7, 8, 9: 初中 is right.'), words: ['初中'] },
        { hz: '校长', under: thing('cggirls', .95), lies: true, truth: '女生', words: ['女生'] },
        { hz: '男生', under: thing('cgboy', .95), no: V('Bạn nam đang viết: 男生 đúng rồi.', 'A boy, writing: 男生 is right.'), words: ['男生'] },
      ] },
    ],
  })),
  l3s40a_hear2: yard(hearFour({
    row: PUPILS, calls: PUPIL_CALLS, next: 'l3s40a_say', name: () => PUPIL, stand: () => {},
    label: V('Nghe rồi tìm đúng cảnh', 'Listen and find the scene'), button: V('Cảnh này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Ngoài sân ai cũng nói. Nghe từng bạn rồi tới đúng cảnh!', 'Everybody in the yard talks at once. Listen, and go to the right scene!'),
    after: V('Giờ thì giúp bạn liên lạc một tay!', 'Now give the messenger a hand!'),
  })),
  l3s40a_say: yard(counted(() => { turnA.n = 0; }, errands(beside(asking(turnA, ['cgcampus', 'cgboy', 'cgklass'])), {
    who: 'wukong', words: ['校长', '来', '了', '我', '读', '初中', '女生', '看', '书'], whole: true, next: 'l3s40a_ink2',
    after: V('Tin nào cũng tới nơi. Bạn liên lạc đưa bạn mấy tấm thẻ tên để điền.', 'Every message got through. The messenger hands you some name cards to fill in.'), rounds: YARD_ASKS,
  }))),
  l3s40a_ink2: yard(mend({
    who: 'tripitaka', words: ['初中', '男生', '女生'], hide: true, next: 'l3s40a_seat',
    get only() { return { 初: PARTS.初, 男: PARTS.男, ...gaps({ 中: [3], 生: [2, 3, 4], 女: [2] }) }; },
    holes: [
      { hz: '读初中', at: [1, 2], caption: V('học cấp hai', 'in junior high'), line: '初中' },
      { hz: '那个男生', at: [2, 3], caption: V('bạn nam kia', 'that boy'), line: '男生' },
      { hz: '女生们', at: [0, 1], caption: V('các bạn nữ', 'the girls'), line: '女生' },
    ],
    say: i => [V('Điền thẻ tên, từ trí nhớ! “Học cấp hai”: 初, rồi 中.', 'Fill in the cards, from memory! “In junior high”: 初, then 中.'), V('“Bạn nam kia”: 男, rồi 生.', '“That boy”: 男, then 生.'), V('“Các bạn nữ”: 女, rồi 生.', '“The girls”: 女, then 生.')][i],
    after: V('Ai cũng có thẻ tên. Cô hiệu trưởng nhờ bạn đưa các bạn vào lớp!', 'Everybody has a card. The principal asks you to show the pupils to their rooms!'),
  })),
  l3s40a_seat: yard(seatStep()),
  l3s40a_pig: yard(readable(lies({
    words: ['女生', '年级', '校长', '班级'], next: 'l3s40a_end',
    say: V('Lượt hai: các tấm ảnh đã đổi chỗ, và Bát Giới điểm danh. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: the photos have changed places, and Pigsy calls the roll. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới tự điểm danh ba lần, lần nào cũng “có mặt”.', 'Pigsy calls his own name three times, and is present every time.'),
    rounds: [
      { line: lineOf('l3s40_girls'), honest: false, words: ['女生'], no: V('Đây là một bạn nam đang viết, không phải 女生 đọc sách!', 'This is one boy, writing. No 女生 is reading here!'), scene: () => show('cgboy', 1.4, .1) },
      { line: lineOf('l3s40_grade'), honest: true, words: ['年级'], no: V('Bậc số 3 sáng lên: 三年级 là đúng!', 'Step number 3 is lit: 三年级 is true!'), scene: () => show('cggrade', 1.4, .1) },
      { line: lineOf('l3s40_head'), honest: true, words: ['校长'], no: V('Cô đang đứng sau bục: 校长来了 là đúng!', 'She is at her stand: 校长来了 is true!'), scene: () => show('cgboss', 1.4, .1) },
      { line: lineOf('l3s40_class'), honest: false, words: ['班级'], no: V('Đây là cả khuôn viên trường, không phải một 班级!', 'This is the whole campus, not one 班级!'), scene: () => show('cgcampus', 1.4, .1) },
    ],
  }))),
  l3s40a_end: yard({
    who: 'wukong', read: true, apart: true, next: 'l3s40b_intro', watch: () => ROOM, card: () => wonCard(CLASS_A, g),
    enter: () => { show('cgregister', -3.1, -3.6, 1); head(-.9, -2.6, { r: .3, mood: 'cheer' }); runner(.8, -2.4, { r: -.1, mood: 'cheer' }); pig(2.3, -2.5, { r: -.3 }); place(4.9, .6); tomorrow(...CLASS_A); sfx.win(); },
    say: V('Sổ lớp đã đủ tên. Bạn có cái máy ảnh thì năm nào cũng ghi tên, mà chưa năm nào nộp bài! Nghỉ ở đây hay đi tìm bài tập của bạn ấy?', 'The register is whole again. The pupil with the camera is in it every year, and never once handed in her homework! Rest here, or go and look for it?'),
  }),
};

// ---- Chapter 40B: The missing afternoon --------------------------------------------------------------------------------------------------------
const TIMES: Row = {
  out: one(0, 'cgout', 'Hết tiết cuối, đeo cặp chạy ra cổng: 放学. Mai lại đi học!', 'The last lesson is over, off they run with their bags: 放学. Back again tomorrow!', .95),
  term: one(1, 'cgterm', 'Tháng 9 tới tháng 1, một quãng dài đi học: 学期.', 'From month 9 to month 1, one long stretch of school: 学期.', .95),
  off: one(2, 'cgoff', 'Dù che nắng, ghế nằm, cả ngày không đi học: 放假.', 'A sunshade and a deck chair, no school all day: 放假.', .95),
  three: one(3, 'cgthree', 'Ba khung 1, 2, 3, mỗi khung một quyển sách: 三节课.', 'Blocks 1, 2, 3 with a book in each: 三节课.', .95),
};
const TOLD_B = {
  term: V('Câu này là 新学期开始了: HỌC KỲ mới bắt đầu.', 'It says 新学期开始了: the new TERM has begun.'), three: V('Câu này là 今天有三节课: hôm nay có ba TIẾT.', 'It says 今天有三节课: there are three LESSONS today.'),
  out: V('Câu này là 放学了: TAN HỌC rồi.', 'It says 放学了: SCHOOL IS OUT for today.'), off: V('Câu này là 我们放假了: chúng mình ĐƯỢC NGHỈ rồi.', 'It says 我们放假了: we are ON HOLIDAY.'),
};
const TIME_CALLS: Call[] = [
  { need: 'off', words: ['放假'], short: 'l3s40_off', full: 'l3s40_off_not', meant: TOLD_B.off },
  { need: 'three', words: ['节'], short: 'l3s40_three', full: 'l3s40_three_not', meant: TOLD_B.three },
  { need: 'out', words: ['放学'], short: 'l3s40_out', full: 'l3s40_out_not', meant: TOLD_B.out },
  { need: 'term', words: ['学期'], short: 'l3s40_term', full: 'l3s40_term_not', meant: TOLD_B.term },
];
const DESKS: Row = {
  leave: one(0, 'cgleave', 'Bạn này ốm, giơ tay đưa tờ đơn: 请假.', 'This pupil is ill, and hands in a slip: 请假.', .95),
  hw: one(1, 'cghw', 'Ngồi dưới ánh đèn, viết hết chồng vở này: 作业.', 'Writing by lamplight, with a pile still to do: 作业.', .95),
  boy: one(2, 'cgout', 'Hai bạn này đang tan học. Không ai nhắc tới họ.', 'These two are on their way home. Nobody spoke of them.', .95),
  vac: one(3, 'cgvac', 'Năm ngày liền có mặt trời trên lịch: 假期.', 'Five days in a row with the sun on them: 假期.', .95),
};
const DESK_CALLS: Call[] = [
  { need: 'hw', words: ['作业'], short: 'l3s40_hw', full: 'l3s40_hw_not', meant: V('我在写作业: mình đang làm BÀI TẬP.', '我在写作业: I am doing my HOMEWORK.') },
  { need: 'vac', words: ['假期'], short: 'l3s40_days', full: 'l3s40_days_not', meant: V('假期有几天: KỲ NGHỈ có mấy ngày?', '假期有几天: how many days is the VACATION?') },
  { need: 'leave', words: ['请假'], short: 'l3s40_leave', full: 'l3s40_leave_not', meant: V('我想请假: mình muốn XIN NGHỈ.', '我想请假: I want to ASK FOR LEAVE.') },
];

const turnB = { n: 0 }, GOOD_B = ['cgthree', 'cghw', 'cgleave'] as const, BAD_B = ['cat', 'cgtiny', 'cgoff'] as const;
const DAY_ASKS: Errand[] = [
  { slots: [['今天', '苹果'], ['有几个', '有几节'], ['课', '猫']], want: ['今天', '有几节', '课'], about: ['今天', '节', '课'], line: lineOf('l3s40_howmany'), does: acts(turnB, GOOD_B, BAD_B),
    say: V('Thời khóa biểu trống trơn! Hỏi giúp bạn liên lạc: HÔM NAY CÓ MẤY TIẾT HỌC?', 'The timetable is blank! Ask for the messenger: HOW MANY LESSONS ARE THERE TODAY?'), said: V('“Ba tiết!” Tiết ba thì đáng lẽ nộp bài. Nói xem bạn đang làm gì!', '“Three!” And in the third, homework is due. Say what you are doing!'),
    gag: got => told(got.join(''), `${{ 今天: 'Hôm nay', 苹果: 'Quả táo' }[got[0]]} có mấy ${{ 有几节: 'tiết', 有几个: 'cái' }[got[1]]} ${{ 课: 'học', 猫: 'mèo' }[got[2]]}?`, `How many ${{ 课: { 有几节: 'lessons', 有几个: 'pieces of lesson' }[got[1]], 猫: { 有几节: 'periods of cat', 有几个: 'cats' }[got[1]] }[got[2]]} ${{ 今天: 'are there today', 苹果: 'does the apple have' }[got[0]]}?`, [
      V('Quả táo không trả lời, chỉ lăn đi. HÔM NAY là 今天.', 'The apple says nothing, and rolls away. TODAY is 今天.'), V('Bạn liên lạc đếm quyển vở, đếm cái ghế... Đếm TIẾT học thì dùng 节!', 'The messenger counts books, then chairs... LESSONS are counted with 节!'), V('Tiết đầu: ngủ. Tiết hai: rửa mặt. Tiết HỌC là 课!', 'First period: sleeping. Second period: washing. A LESSON is 课!')], got, ['今天', '有几节', '课']) },
  { slots: [['我', '小狗'], ['在写', '在喝'], ['电影', '作业']], want: ['我', '在写', '作业'], about: ['我', '写', '作业'], line: lineOf('l3s40_hw'), does: acts(turnB, GOOD_B, BAD_B),
    say: V('Cô hiệu trưởng ngó qua vai. Nói: MÌNH ĐANG LÀM BÀI TẬP!', 'The principal looks over your shoulder. Say: I AM DOING MY HOMEWORK!'), said: V('Cô gật đầu đi tiếp. Mà có một tờ đơn không tên: ai đó muốn nghỉ hôm có ba tiết!', 'She nods and walks on. But here is a slip without a name: somebody wants the day with three lessons off!'),
    gag: got => told(got.join(''), `${{ 我: 'Mình', 小狗: 'Cún con' }[got[0]]} đang ${{ 在写: got[2] === '作业' ? 'làm' : 'viết', 在喝: 'uống' }[got[1]]} ${{ 作业: 'bài tập', 电影: 'phim' }[got[2]]}.`, `${{ 我: 'I am', 小狗: 'The puppy is' }[got[0]]} ${{ 在写: got[2] === '作业' ? 'doing' : 'writing', 在喝: 'drinking' }[got[1]]} ${{ 作业: got[0] === '我' ? 'my homework' : 'its homework', 电影: 'a film' }[got[2]]}.`, [
      V('Cún con ăn mất bài tập thì có! MÌNH là 我.', 'More likely the puppy ate the homework! I is 我.'), V('Mực chảy xanh cả cằm. Làm bài thì phải VIẾT: 写.', 'Ink runs all down your chin. Homework is WRITTEN: 写.'), V('Bát Giới đòi vai chính! BÀI TẬP là 作业.', 'Pigsy wants the leading part! HOMEWORK is 作业.')], got, ['我', '在写', '作业']) },
  { slots: [['猫想', '我想'], ['星期一', '星期六'], ['请假', '上课']], want: ['我想', '星期一', '请假'], about: ['我', '想', '请假'], line: lineOf('l3s40_monday'), does: acts(turnB, GOOD_B, BAD_B),
    say: V('Đọc lại tờ đơn cho cô nghe: MÌNH MUỐN XIN NGHỈ THỨ HAI!', 'Read the slip out to the principal: I’D LIKE TO TAKE MONDAY OFF!'),
    gag: got => told(got.join(''), `${{ 我想: 'Mình', 猫想: 'Con mèo' }[got[0]]} muốn ${{ 请假: 'xin nghỉ', 上课: 'đi học' }[got[2]]} ${{ 星期一: 'thứ hai', 星期六: 'thứ bảy' }[got[1]]}.`, `${{ 我想: 'I want', 猫想: 'The cat wants' }[got[0]]} to ${{ 请假: 'take', 上课: 'have lessons on' }[got[2]]} ${{ 星期一: 'Monday', 星期六: 'Saturday' }[got[1]]}${{ 请假: ' off', 上课: '' }[got[2]]}.`, [
      V('Con mèo ngày nào mà chẳng nghỉ! MÌNH là 我.', 'The cat takes every day off as it is! I is 我.'), V('Cô bật cười: thứ bảy đã nghỉ sẵn rồi, xin làm gì! THỨ HAI là 星期一.', 'The principal laughs: Saturday is free anyway! MONDAY is 星期一.'), V('Cô xếp luôn cho thêm ba tiết nữa! XIN NGHỈ là 请假.', 'She adds three more lessons at once! To ASK FOR LEAVE is 请假.')], got, ['我想', '星期一', '请假']) },
];

/** Four leaves of the calendar: a day of three lessons, one of two, one that ends at noon, and a holiday. */
const LEAVES: Row = {
  mon: one(0, 'cgmon', 'Ngày này là 星期一, thứ hai: ba tiết.', 'This is 星期一, Monday: three lessons.', .95),
  wed: one(1, 'cgwed', 'Ngày này là 星期三, thứ tư: hai tiết.', 'This is 星期三, Wednesday: two lessons.', .95),
  fri: one(2, 'cgfri', 'Ngày này là 星期五, thứ sáu: đi học tới trưa rồi về.', 'This is 星期五, Friday: school until noon, then home.', .95),
  sat: one(3, 'cgsat', 'Ngày này là 星期六, thứ bảy: cả ngày không đi học.', 'This is 星期六, Saturday: no school all day.', .95),
};
const DATES: { need: string; words: string[]; short: string; full: string; meant: Both; next: Both }[] = [
  { need: 'mon', words: ['节'], short: 'l3s40_day3', full: 'l3s40_day3_not', meant: V('Câu này là 三节课: ngày có BA tiết.', 'It was 三节课: the day with THREE lessons.'), next: V('Đúng, ba tiết! Nghe câu tiếp theo.', 'Right, three lessons! Listen to the next line.') },
  { need: 'fri', words: ['放学'], short: 'l3s40_dayout', full: 'l3s40_dayout_not', meant: V('放学 là TAN HỌC: có đi học, rồi mới về.', '放学 means school ENDS for the day: first there are lessons.'), next: V('Đúng, trưa là về! Nghe tiếp, đừng nhầm hai chữ 放 nhé.', 'Right, home at noon! Listen on, and mind the two words with 放.') },
  { need: 'sat', words: ['放假'], short: 'l3s40_dayoff', full: 'l3s40_dayoff_not', meant: V('放假 là ĐƯỢC NGHỈ: cả ngày không có tiết nào.', '放假 means a HOLIDAY: no lessons at all.'), next: V('Đúng, ngày nghỉ! Ơ, tờ đơn xin nghỉ lại treo ngay ngày này. Nghỉ rồi thì xin làm gì? Nghe xem phải dời đi đâu!', 'Right, a holiday! But the leave slip hangs on this very day. Who asks for a free day off? Hear where it belongs!') },
  { need: 'mon', words: ['请假'], short: 'l3s40_monday', full: 'l3s40_monday_not', meant: V('Đơn này là 星期一请假: xin nghỉ THỨ HAI.', 'The slip says 星期一请假: MONDAY off.'), next: V('', '') },
];
const DAY: Record<string, string> = { mon: '星期一', wed: '星期三', fri: '星期五', sat: '星期六' };
let date = 0;
const calendar = (slip: string): void => { clearCloth(); for (const s of Object.values(LEAVES)) s.put(s.x); show('cgslip', LEAVES[slip].x, .1, .95); };
const dateStep = (): Step => {
  const s = byEar(craft, {
    who: 'villager', kind: 'T10', words: ['节', '放学', '放假', '请假'], from: [2.8, 4.8], folk: [], next: 'l3s40b_pig', watch: FOUR, enter: () => { date = 0; calendar('sat'); }, calm: () => { date++; calendar('sat'); },
    spots: Object.fromEntries(Object.entries(LEAVES).map(([id, r]) => [id, { x: r.x, z: 1, y: 4, button: V(`Ngày ${DAY[id]}`, `This day, ${DAY[id]}`) }])),
    say: V('', ''), after: () => V('Tờ đơn về đúng thứ hai, ngày có ba tiết. Cạch! Ngăn kéo bài tập tự bật khóa!', 'The slip hangs on Monday, the day with three lessons. Click! The homework drawer unlocks itself!'),
    rounds: () => DATES.map((d): Heard => ({ line: hears(d.short, d.full), need: d.need, words: d.words, win: () => { sfx.good(); if (d.words[0] === '请假') { calendar('mon'); later(.7, () => { if (q.done) { spread.delete('cgsat'); show('cgdrawer', LEAVES.sat.x, .1, .95); burst(LEAVES.sat.x, 1.6, .4, 34, GOLD); } }); } }, next: d.next, wrong: id => both(LEAVES[id].is, d.meant) })),
  });
  s.say = () => date < 3 ? V('Nghe cô hiệu trưởng nói về từng ngày, rồi tới đúng tờ lịch!', 'The principal speaks of one day at a time. Listen, and go to the right leaf of the calendar!') : V('Tờ đơn 请假 treo nhầm vào ngày nghỉ. Nghe rồi dời nó tới đúng ngày!', 'The 请假 slip hangs on a holiday by mistake. Listen, and move it to the right day!');
  return readable(Object.assign(s, { label: V('Nghe rồi tìm đúng ngày', 'Listen and find the day'), name: () => date < 3 ? HEAD : PUPIL }));
};

const TWO: Record<string, Step> = {
  l3s40b_intro: yard(halves(tell({
    who: 'villager', name: () => RUNNER, line: () => 'l3s40_howmany', next: 'l3s40b_teach1', watch: ROOM,
    enter: () => { fresh(); show('cgterm', -3.1, -3.6, .95); head(-.8, -2.6, { r: .2 }); runner(.9, -2.4, { r: -.2, mood: 'wave' }); pig(2.4, -2.5, { r: -.3, mood: 'sad' }); place(4.9, .7); },
    text: () => V('Ngăn kéo bài tập khóa chặt, và lịch của trường trống mất một buổi chiều. Bạn liên lạc hỏi cô hiệu trưởng một câu, còn Bát Giới thì mong đáp án là số không!', 'The homework drawer is locked, and one afternoon is missing from the school calendar. The messenger has a question for the principal, and Pigsy hopes that the answer is none!'),
  }))),
  l3s40b_teach1: yard(teach({
    who: 'sandy', next: 'l3s40b_read',
    list: [
      { ch: '期', word: '学期', only: PARTS.期, say: V('其 ở bên trái. Viết mặt trăng 月: 期, một quãng thời gian. 学期, HỌC KỲ!', '其 is on the left. Write the moon 月: 期, a stretch of time. 学期, a school TERM!'), does: alone('cgterm') },
      { ch: '节', word: '节', say: V('Năm nét! 艹 ở trên, 卩 ở dưới, như một đốt tre. Ngày học chia thành từng TIẾT: 三节课!', 'Five strokes! 艹 above, 卩 below, like a joint of bamboo. A school day comes in joints too, in LESSONS: 三节课!'), does: alone('cgthree') },
      { ch: '放', word: '放学', only: [0, 1, 2, 3], say: V('Viết 方 bên trái 攵: 放, THẢ RA. Lớp học thả bạn ra: 放学, TAN HỌC!', 'Write 方 to the left of 攵: 放, to LET GO. The class lets you go: 放学, SCHOOL IS OUT!'), does: alone('cgout') },
      { ch: '假', word: '放假', only: PARTS.假, say: V('Người 亻 ở bên trái. Viết nét cuối bên phải: 假, đọc jià, ngày nghỉ. 放假, ĐƯỢC NGHỈ!', 'A person 亻 is on the left. Write the last part on the right: 假, said jià, time off. 放假, to be ON HOLIDAY!'), does: alone('cgoff') },
    ],
    after: V('放学 là học xong rồi về, mai lại học. 放假 là cả ngày không phải tới trường!', '放学 is going home after school, and back tomorrow. 放假 is no school at all!'),
  })),
  l3s40b_read: yard(readTo({
    who: 'sandy', name: V('Tờ lịch rơi', 'A page of the calendar'), label: V('Đọc rồi tới đúng chỗ', 'Read and go there'), button: V('Ghim ở đây', 'Pin it here'), words: ['学期', '节', '放学', '放假'], row: TIMES, next: 'l3s40b_hear1',
    say: V('Gió lật tung cuốn lịch! Đọc từng tờ rồi ghim lại đúng chỗ!', 'The wind has torn the calendar apart! Read each page, and pin it where it belongs!'),
    after: V('Lịch đã đủ trang, chỉ thiếu ngày. Chuông reo rồi!', 'The calendar has its pages again, and only the dates are missing. There goes the bell!'),
    notices: [
      { line: 'l3s40_off', words: ['放假'], need: 'off', meant: TOLD_B.off, said: V('Đúng ngày nghỉ! Tờ tiếp theo.', 'The holiday! Next page.') },
      { line: 'l3s40_out', words: ['放学'], need: 'out', meant: TOLD_B.out, said: V('Đúng, đeo cặp về nhà! Tờ tiếp theo.', 'Right, bags on and home! Next page.') },
      { line: 'l3s40_three', words: ['节'], need: 'three', meant: TOLD_B.three, said: V('Đúng ba tiết! Còn một tờ.', 'Three lessons! One page left.') },
      { line: 'l3s40_term', words: ['学期'], need: 'term', meant: TOLD_B.term, said: V('', '') },
    ],
  })),
  l3s40b_hear1: yard(hearFour({
    row: moved(TIMES, ['three', 'off', 'term', 'out']), calls: TIME_CALLS, next: 'l3s40b_ink1', name: () => HEAD, stand: () => {},
    label: V('Nghe rồi tìm đúng chỗ', 'Listen and find it'), button: V('Chỗ này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Loa trường kêu rè rè, cô hiệu trưởng đọc thông báo. Nghe rồi tới đúng chỗ!', 'The school speaker crackles: the principal has some news. Listen, and go to the right place!'),
    after: V('Loa rè mà bạn vẫn nghe ra. Giỏi quá!', 'You heard it all, crackle or no crackle!'),
  })),
  l3s40b_ink1: yard(mend({
    who: 'tripitaka', words: ['学期', '节', '放学', '放假'], trace: true, hide: true, next: 'l3s40b_teach2',
    get only() { return { 期: PARTS.期, 放: [0, 1, 2, 3], 假: PARTS.假 }; },
    holes: [
      { hz: '新学期', at: 2, caption: V('học kỳ mới', 'a new term'), line: '学期' },
      { hz: '三节课', at: 1, caption: V('ba tiết học', 'three lessons'), line: '节' },
      { hz: '放学了', at: 0, caption: V('tan học rồi', 'school is out'), line: '放学' },
      { hz: '我们放假', at: 3, caption: V('chúng mình được nghỉ', 'we are on holiday'), line: '放假' },
    ],
    say: i => [V('Bát Giới ngủ gục trên lịch, nước dãi làm trôi chữ! “Học kỳ mới”: thiếu 期.', 'Pigsy fell asleep on the calendar and dribbled on it! “A new term”: 期 is missing.'), V('“Ba tiết học”: chỉ thiếu 节.', '“Three lessons”: only 节 is missing.'), V('“Tan học rồi”: thiếu 放.', '“School is out”: 放 is missing.'), V('“Chúng mình được nghỉ”: thiếu 假.', '“We are on holiday”: 假 is missing.')][i],
    after: V('Lịch lại rõ ràng. Ngăn kéo vẫn khóa, nhưng có tiếng giấy sột soạt bên trong!', 'The calendar is clear again. The drawer is still locked, but paper rustles inside it!'),
  })),
  l3s40b_teach2: yard(teach({
    who: 'tripitaka', next: 'l3s40b_signs',
    list: [
      { ch: '假', word: '假期', say: V('Lần này viết cả chữ 假! 放假 là bắt đầu nghỉ, 假期 là cả KỲ NGHỈ!', 'This time write all of 假! 放假 is to get time off, 假期 is the whole VACATION!'), does: alone('cgvac') },
      { ch: '作', word: '作业', only: PARTS.作, say: V('Người 亻 ở bên trái. Viết 乍: 作, LÀM, như trong 工作!', 'A person 亻 is on the left. Write 乍: 作, to DO, as in 工作!'), does: alone('cghw') },
      { ch: '业', word: '作业', say: V('Năm nét: 业, việc phải làm. 作业, việc của học sinh: BÀI TẬP!', 'Five strokes: 业, work to be done. 作业, a pupil’s work: HOMEWORK!'), does: alone('cghw') },
      { ch: '请', word: '请假', say: V('讠 lời nói + 青: 请, XIN. Thêm 假, ngày nghỉ: 请假, XIN NGHỈ!', '讠 speech + 青: 请, to ASK. Add 假, time off: 请假, to ASK FOR LEAVE!'), does: alone('cgleave') },
    ],
    after: V('Trường cho nghỉ là 放假. Tự mình xin nghỉ là 请假!', 'When the school gives you the day off, it is 放假. When you ask for it yourself, 请假!'),
  })),
  l3s40b_signs: yard(impostor({
    who: 'sandy', words: ['假期', '作业', '请假', '放学'], next: 'l3s40b_hear2',
    say: V('Mấy tấm nhãn trên bàn cô hiệu trưởng có một tấm sai. Tấm nào?', 'One of the labels on the principal’s desk is wrong. Which?'),
    after: V('Nhãn đúng cả rồi. Ngoài sân có ai đang gọi!', 'All the labels are right. Somebody calls out in the yard!'),
    rounds: [
      { said: V('Đúng! Tờ đơn này là 请假. Thêm lượt nữa.', 'Right! This slip is a 请假. Once more.'), stands: [
        { hz: '放学', under: thing('cgleave', .95), lies: true, truth: '请假', words: ['请假', '放学'] },
        { hz: '假期', under: thing('cgvac', .95), no: V('Năm ngày liền có mặt trời: 假期 đúng rồi.', 'Five sunny days in a row: 假期 is right.'), words: ['假期'] },
        { hz: '作业', under: thing('cghw', .95), no: V('Chồng vở dưới ánh đèn: 作业 đúng rồi.', 'A pile of work by lamplight: 作业 is right.'), words: ['作业'] },
      ] },
      { said: V('Đúng! Chồng vở này là 作业. Lượt cuối.', 'Right! This pile is 作业. Last one.'), stands: [
        { hz: '请假', under: thing('cgleave', .95), no: V('Bạn ốm đưa tờ đơn: 请假 đúng rồi.', 'An ill pupil with a slip: 请假 is right.'), words: ['请假'] },
        { hz: '放学', under: thing('cgout', .95), no: V('Đeo cặp chạy ra cổng: 放学 đúng rồi.', 'Running home with their bags: 放学 is right.'), words: ['放学'] },
        { hz: '假期', under: thing('cghw', .95), lies: true, truth: '作业', words: ['作业', '假期'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '作业', under: thing('cghw', .95), no: V('Chồng vở dưới ánh đèn: 作业 đúng rồi.', 'A pile of work by lamplight: 作业 is right.'), words: ['作业'] },
        { hz: '学期', under: thing('cgvac', .95), lies: true, truth: '假期', words: ['假期', '学期'] },
        { hz: '请假', under: thing('cgleave', .95), no: V('Bạn ốm đưa tờ đơn: 请假 đúng rồi.', 'An ill pupil with a slip: 请假 is right.'), words: ['请假'] },
      ] },
    ],
  })),
  l3s40b_hear2: yard(hearFour({
    row: DESKS, calls: DESK_CALLS, next: 'l3s40b_say', name: () => PUPIL, stand: () => {},
    label: V('Nghe rồi tìm đúng cảnh', 'Listen and find the scene'), button: V('Cảnh này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Mỗi bạn một chuyện. Nghe rồi tới đúng cảnh!', 'Everybody has something to say. Listen, and go to the right scene!'),
    after: V('Bài tập, kỳ nghỉ, xin nghỉ: bạn nghe ra hết!', 'Homework, vacation, leave: you heard them all!'),
  })),
  l3s40b_say: yard(counted(() => { turnB.n = 0; }, errands(beside(asking(turnB, ['cgboss', 'cgregister', 'cgleave'])), {
    who: 'wukong', words: ['今天', '节', '课', '我', '写', '作业', '想', '请假'], whole: true, next: 'l3s40b_ink2',
    after: V('Thứ hai à? Cô hiệu trưởng cau mày: tờ đơn đang treo ở một ngày khác hẳn.', 'Monday? The principal frowns: the slip hangs on quite another day.'), rounds: DAY_ASKS,
  }))),
  l3s40b_ink2: yard(mend({
    who: 'tripitaka', words: ['假期', '作业', '请假'], hide: true, next: 'l3s40b_date',
    get only() { return { 期: PARTS.期, 作: PARTS.作, ...gaps({ 假: PARTS.假, 业: [2, 3, 4], 请: [6, 7, 8, 9] }) }; },
    holes: [
      { hz: '假期几天', at: [0, 1], caption: V('kỳ nghỉ mấy ngày', 'how long a vacation'), line: '假期' },
      { hz: '写作业', at: [1, 2], caption: V('làm bài tập', 'do homework'), line: '作业' },
      { hz: '我想请假', at: 2, caption: V('mình muốn xin nghỉ', 'I want to ask for leave'), line: '请假' },
    ],
    say: i => [V('Ghi vào lịch, từ trí nhớ! “Kỳ nghỉ mấy ngày”: 假, rồi 期.', 'Write on the calendar, from memory! “How long a vacation”: 假, then 期.'), V('“Làm bài tập”: 作, rồi 业.', '“Do homework”: 作, then 业.'), V('“Mình muốn xin nghỉ”: 请.', '“I want to ask for leave”: 请.')][i],
    after: V('Giờ đặt từng ngày vào lịch, và tìm chỗ đúng cho tờ đơn!', 'Now put the days in order, and find the right place for the slip!'),
  })),
  l3s40b_date: yard(dateStep()),
  l3s40b_pig: yard(readable(lies({
    words: ['放学', '作业', '节', '请假'], next: 'l3s40b_end',
    say: V('Lượt hai: các tờ lịch đã đổi chỗ, và Bát Giới đọc thông báo. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: the pages have changed places, and Pigsy reads the news. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới viết đơn xin nghỉ cho cả năm. Lý do: đói.', 'Pigsy asks for the whole year off. Reason: hungry.'),
    rounds: [
      { line: lineOf('l3s40_hw'), honest: true, words: ['作业'], no: V('Cầm bút viết bên chồng vở: 我在写作业 là đúng!', 'A pen, and a pile of work: 我在写作业 is true!'), scene: () => show('cghw', 1.4, .1) },
      { line: lineOf('l3s40_leave'), honest: true, words: ['请假'], no: V('Bạn ốm giơ tay đưa đơn: 我想请假 là đúng!', 'An ill pupil hands in a slip: 我想请假 is true!'), scene: () => show('cgleave', 1.4, .1) },
      { line: lineOf('l3s40_out'), honest: false, words: ['放学'], no: V('Dù che nắng, ghế nằm: đây là 放假, có đi học đâu mà 放学!', 'A sunshade, a deck chair: this is 放假. Without lessons there is no 放学!'), scene: () => show('cgoff', 1.4, .1) },
      { line: lineOf('l3s40_three'), honest: false, words: ['节'], no: V('Tờ lịch này chỉ có hai khung: 两节课, không phải ba!', 'This page has only two blocks: 两节课, not three!'), scene: () => show('cgwed', 1.4, .1) },
    ],
  }))),
  l3s40b_end: yard({
    who: 'wukong', read: true, apart: true, next: 'l3s40c_intro', watch: () => ROOM, card: () => wonCard(CLASS_B, g),
    enter: () => { show('cgmon', -4.4, -3.8, .9); show('cgslip', -4.4, -3.8, .9); show('cgdrawer', -1.9, -3.8, .85); head(-.2, -2.5, { r: .2, mood: 'cheer' }); runner(1.2, -2.4, { r: -.1, mood: 'cheer' }); pig(2.6, -2.5, { r: -.3, mood: 'sad' }); place(4.9, .6); tomorrow(...CLASS_B); sfx.win(); },
    say: V('Tờ đơn đã đúng ngày, ngăn kéo đã mở. Trong đó có bài tập của bạn ấy, và một quyển sổ vẽ máy ảnh! Nghỉ ở đây hay mở sổ ra xem?', 'The slip has its date, and the drawer is open. Inside lie her homework, and a notebook with a camera drawn in it! Rest here, or open it now?'),
  }),
};

// ---- Chapter 40C: A pencil in the gutter -------------------------------------------------------------------------------------------------------
const LESSON: Row = {
  book: one(0, 'cgbook', 'Quyển sách để học trên lớp: 课本.', 'The book you learn from in class: 课本.', .95),
  hw: one(1, 'cgboy', 'Bạn này đang viết. Không ai nhắc tới bạn ấy.', 'This pupil is writing. Nobody spoke of him.', .95),
  board: one(2, 'cgboard', 'Tấm bảng to có phấn: 黑板.', 'The big board with the chalk: 黑板.', .95),
  text: one(3, 'cgtext', 'Bạn này cầm sách đọc to một đoạn dài: 读课文.', 'This pupil reads a long passage aloud: 读课文.', .95),
};
const LESSON_CALLS: Call[] = [
  { need: 'text', words: ['课文'], short: 'l3s40_text', full: 'l3s40_text_not', meant: V('我在读课文: mình đang đọc BÀI KHÓA.', '我在读课文: I am reading the TEXT aloud.') },
  { need: 'board', words: ['黑板'], short: 'l3s40_board', full: 'l3s40_board_not', meant: V('请看黑板: hãy nhìn lên BẢNG.', '请看黑板: please look at the BLACKBOARD.') },
  { need: 'book', words: ['课本'], short: 'l3s40_book', full: 'l3s40_book_not', meant: V('请打开课本: hãy mở SÁCH GIÁO KHOA.', '请打开课本: please open your TEXTBOOK.') },
];
const PAPER: Row = {
  nb: one(0, 'cgnb', 'Quyển sổ thò ra khỏi cặp sách: 笔记本.', 'A notebook peeps out of the bag: 笔记本.', .95),
  pencil: one(1, 'cgpencil', 'Thân gỗ, ruột chì, đầu tẩy hồng: 铅笔.', 'Wood outside, lead inside, a pink rubber on top: 铅笔.', .95),
  book: one(2, 'cgbook', 'Đây là 课本, sách giáo khoa in sẵn chữ.', 'This is a 课本, a textbook. Its words are printed.', .95),
  notes: one(3, 'cgnotes', 'Tờ giấy đầy dòng ghi nhanh, có chỗ khoanh đỏ: 笔记.', 'A sheet of quick lines, with one circled in red: 笔记.', .95),
};
const TOLD_C = {
  pencil: V('Câu này là 这是我的铅笔: đây là BÚT CHÌ của mình.', 'It says 这是我的铅笔: this is my PENCIL.'), notes: V('Câu này là 请看笔记: hãy xem phần GHI CHÉP.', 'It says 请看笔记: please look at the NOTES.'),
  nb: V('Câu này là 笔记本在书包里: SỔ GHI ở trong cặp.', 'It says 笔记本在书包里: the NOTEBOOK is in the bag.'), book: V('Câu này là 请打开课本: hãy mở SÁCH GIÁO KHOA.', 'It says 请打开课本: open your TEXTBOOK.'),
};
const PAPER_CALLS: Call[] = [
  { need: 'notes', words: ['笔记'], short: 'l3s40_notes', full: 'l3s40_notes_not', meant: TOLD_C.notes },
  { need: 'nb', words: ['笔记本'], short: 'l3s40_nb', full: 'l3s40_nb_not', meant: TOLD_C.nb },
  { need: 'pencil', words: ['铅笔'], short: 'l3s40_pencil', full: 'l3s40_pencil_not', meant: TOLD_C.pencil },
];

const turnC = { n: 0 }, GOOD_C = ['cgboard', 'cgtext', 'cgnb'] as const, BAD_C = ['cat', 'cgtiny', 'cgbook'] as const;
const CLASS_ASKS: Errand[] = [
  { slots: [['请', '别'], ['吃', '看'], ['黑板', '电视']], want: ['请', '看', '黑板'], about: ['请', '看', '黑板'], line: lineOf('l3s40_board'), does: acts(turnC, GOOD_C, BAD_C),
    say: V('Cả lớp đang nhìn con bướm ngoài cửa sổ. Nói: HÃY NHÌN LÊN BẢNG!', 'The whole class is looking at a butterfly. Say: PLEASE LOOK AT THE BLACKBOARD!'), said: V('Cả lớp quay lên. Bạn liên lạc hỏi bạn đang làm gì, trả lời đi!', 'Every head turns to the front. The messenger asks what you are doing. Answer!'),
    gag: got => told(got.join(''), `${{ 请: 'Hãy', 别: 'Đừng' }[got[0]]} ${{ 看: got[2] === '电视' ? 'xem' : 'nhìn', 吃: 'ăn' }[got[1]]} ${{ 黑板: 'bảng', 电视: 'ti vi' }[got[2]]}.`, `${{ 请: 'Please', 别: 'Don’t' }[got[0]]} ${{ 看: got[2] === '电视' ? 'watch' : 'look at', 吃: 'eat' }[got[1]]} the ${{ 黑板: 'blackboard', 电视: 'television' }[got[2]]}.`, [
      V('Cả lớp nhắm tịt mắt lại! Mời lịch sự là 请.', 'The whole class shuts its eyes! To ask politely, say 请.'), V('Bát Giới liếm phấn, hắt xì một cái trắng xóa. NHÌN là 看.', 'Pigsy licks the chalk, and sneezes a white cloud. To LOOK is 看.'), V('Cả lớp reo hò, tiết học thành buổi chiếu phim! BẢNG là 黑板.', 'Cheers! The lesson turns into a film show. The BLACKBOARD is 黑板.')], got, ['请', '看', '黑板']) },
  { slots: [['猫在', '我在'], ['读', '喝'], ['茶', '课文']], want: ['我在', '读', '课文'], about: ['我', '读', '课文'], line: lineOf('l3s40_text'), does: acts(turnC, GOOD_C, BAD_C),
    say: V('Bạn cầm sách, đứng lên. Nói: MÌNH ĐANG ĐỌC BÀI KHÓA!', 'You stand up with the book. Say: I AM READING THE TEXT ALOUD!'), said: V('Cả lớp đọc theo. Trong bài có câu nhắc tới một quyển sổ. Nó ở đâu nhỉ?', 'The class reads along. One line speaks of a notebook. Where could it be?'),
    gag: got => told(got.join(''), `${{ 我在: 'Mình', 猫在: 'Con mèo' }[got[0]]} đang ${{ 读: 'đọc', 喝: 'uống' }[got[1]]} ${{ 课文: 'bài khóa', 茶: 'trà' }[got[2]]}.`, `${{ 我在: 'I am', 猫在: 'The cat is' }[got[0]]} ${{ 读: 'reading', 喝: 'drinking' }[got[1]]} ${{ 课文: 'the text', 茶: 'tea' }[got[2]]}.`, [
      V('Con mèo đọc: “Meo.” Hết bài! MÌNH là 我.', 'The cat reads: “Meow.” The end! I is 我.'), V('Trang sách ướt nhẹp, chữ trôi xuống cằm. ĐỌC to là 读.', 'The page is soaked, and words run down your chin. To READ ALOUD is 读.'), V('Bạn nhìn lá trà đáy chén mà đoán chữ! BÀI KHÓA là 课文.', 'You look for words among the tea leaves! The TEXT is 课文.')], got, ['我在', '读', '课文']) },
  { slots: [['小狗', '笔记本'], ['不在', '在'], ['书包里', '医院里']], want: ['笔记本', '在', '书包里'], about: ['笔记本', '在', '书包'], line: lineOf('l3s40_nb'), does: acts(turnC, GOOD_C, BAD_C),
    say: V('Góc quyển sổ thò ra kìa! Nói: SỔ GHI Ở TRONG CẶP SÁCH!', 'One corner of it peeps out! Say: THE NOTEBOOK IS IN THE SCHOOLBAG!'),
    gag: got => told(got.join(''), `${{ 笔记本: 'Sổ ghi', 小狗: 'Cún con' }[got[0]]} ${{ 在: 'ở', 不在: 'không ở' }[got[1]]} trong ${{ 书包里: 'cặp sách', 医院里: 'bệnh viện' }[got[2]]}.`, `The ${{ 笔记本: 'notebook', 小狗: 'puppy' }[got[0]]} is ${{ 在: '', 不在: 'not ' }[got[1]]}in the ${{ 书包里: 'schoolbag', 医院里: 'hospital' }[got[2]]}.`, [
      V('Cái cặp sủa “gâu” một tiếng! SỔ GHI là 笔记本.', 'The bag says “woof”! The NOTEBOOK is 笔记本.'), V('Mọi người bỏ đi tìm chỗ khác, dù góc sổ vẫn thò ra. Ở là 在, bỏ 不 đi!', 'Everybody goes to look elsewhere, though its corner shows. It IS there: 在, without 不!'), V('Quyển sổ có ốm đâu mà! CẶP SÁCH là 书包.', 'But the notebook is not even ill! The SCHOOLBAG is 书包.')], got, ['笔记本', '在', '书包里']) },
];

/** The right pencil, the right book, and three rubs over the margin: the grey brings out a stamp. A wrong thing only says what it is. */
const rubStep = (): Step => {
  let phase: 'pencil' | 'nb' | 'rub' = 'pencil', rubs = 0, busy = false;
  const LINES = { pencil: 'l3s40_give', nb: 'l3s40_open_nb', rub: 'l3s40_open_nb' } as const, PAGES = ['cgpagea', 'cgpageb', 'cgpagec', 'cgpaged'] as const;
  const PICK = {
    pencil: [['pen', 'clspen', -3.4, V('Bút này ra mực, chà lên là lem hết! 铅笔 là bút CHÌ.', 'This one writes in ink, and would smear it all! 铅笔 is a PENCIL.')], ['book', 'cgbook', 0, V('Đây là 课本, sách giáo khoa. Cô xin 铅笔 cơ!', 'This is a 课本, a textbook. She asked for a 铅笔!')], ['pencil', 'cgpencil', 3.4, null]],
    nb: [['nb', 'cgnb', -3.4, null], ['notes', 'cgnotes', 0, V('Đây là 笔记, tờ ghi chép. Có 本 mới thành QUYỂN: 笔记本!', 'These are 笔记, notes on a sheet. With 本 it is a BOOK: 笔记本!')], ['book', 'cgbook', 3.4, V('Đây là 课本, in sẵn chữ. Sổ GHI là 笔记本!', 'This is a 课本, with printed words. The one you WRITE in is a 笔记本!')]],
  } as const;
  const lay = (): void => { clearCloth(); if (phase === 'rub') show(PAGES[rubs], 0, -.4, 1.15); else for (const [, what, x] of PICK[phase]) show(what, x, 0); };
  const tellIt = (m: Both): void => { q.msg = m; paint(); };
  const go = (m: Both): void => { busy = true; tellIt(m); later(1.6, () => { busy = false; lay(); place(0, 5.2); q.look = 0; if (phase !== 'rub') say(lineOf(LINES[phase])); paint(); }); };
  return {
    who: 'villager', name: () => HEAD, label: V('Bút chì, sổ ghi, rồi chà lề giấy', 'A pencil, a notebook, and a margin to rub'), next: 'l3s40c_pig', apart: true, watch: () => FOUR, at: () => ({ x: 0, z: 1 }), hear: true, get line() { return lineOf(LINES[phase]); },
    say: () => ({
      pencil: V('Lề sổ có vết lõm, như bị ai đóng dấu mạnh tay! Cô hiệu trưởng nói 请给我铅笔. Lấy đúng thứ cô xin!', 'The margin is dented, as if somebody had stamped it hard! The principal says 请给我铅笔. Bring what she asks for!'),
      nb: V('Giờ cô nói 请打开笔记本. Mở đúng quyển!', 'Now she says 请打开笔记本. Open the right one!'),
      rub: V('Chà nhẹ bút chì lên lề giấy, dưới hình máy ảnh. Chỗ lõm sẽ trắng ra!', 'Rub the pencil gently over the margin, below the camera. The dents will stay white!'),
    })[phase],
    after: V('Hiện ra rồi! Một con dấu tròn có hình quyển sách mở: dấu của thư viện!', 'There it is! A round stamp with an open book in it: the stamp of a library!'),
    enter: () => { phase = 'pencil'; rubs = 0; busy = false; place(0, 5.2); q.look = 0; lay(); },
    go: (): Target[] => busy ? [] : phase === 'rub' ? [{ x: 2.2, z: 1.1, reach: 1.4, y: 3.6, id: 'margin', button: V('Chà bút chì', 'Rub the pencil'), act: () => {
      rubs++; lay(); burst(-.8, 1.7, .4, 18, [0x9a96a8, 0xd8d6e0]);
      if (rubs === 3) { burst(-.8, 1.9, .4, 44, GOLD, 5); sfx.win(); solved(lineOf('l3s40_open_nb')); return; }
      sfx.good(); tellIt(rubs === 1 ? V('Xoẹt xoẹt... Có một đường cong trắng hiện ra. Chà tiếp!', 'Scritch, scratch... A white curve comes up. Go on!') : V('Hình như là một vòng tròn, bên trong có gì đó. Một lượt nữa thôi!', 'It looks like a circle, with something in it. Once more!'));
    } }] : PICK[phase].map(([id, , x, no]): Target => ({ x, z: 1.1, reach: 1.25, y: 3.2, id, poor: !!no, button: phase === 'pencil' ? V('Đưa cái này', 'Hand this over') : V('Mở quyển này', 'Open this one'), act: () => {
      if (no) { sfx.thud(); tellIt(no); return; }
      sfx.good(); burst(x, 1.6, .4, 34, GOLD); if (phase === 'pencil') { phase = 'nb'; go(V('Đúng cây bút chì! Giờ tìm quyển sổ.', 'The pencil! Now for the notebook.')); } else { phase = 'rub'; go(V('Đúng quyển sổ có hình máy ảnh. Mở ra trang có vết lõm...', 'The notebook with the camera. Open it at the dented page...')); }
    } })),
  };
};

const THREE: Record<string, Step> = {
  l3s40c_intro: yard(halves(tell({
    who: 'villager', name: () => HEAD, line: () => 'l3s40_notes', next: 'l3s40c_teach1', watch: ROOM,
    enter: () => { fresh(); show('cgpagea', -1.75, -3.3, .64); head(.2, -2.6, { r: -.3 }); runner(1.3, -2.4, { r: -.2 }); pig(2.5, -2.5, { r: -.4 }); place(4.9, .7); },
    text: () => V('Quyển sổ mở ra, và một dòng ghi chép bị xé mất. Bên lề, dưới cái máy ảnh nhỏ, giấy hơi lõm xuống như giấu gì đó. Cô hiệu trưởng cho bạn vào lớp ngồi thử một tiết: bài hôm ấy nói về cái gì?', 'The notebook opens, and one line of the notes has been torn out. In the margin, below the little camera, the paper is dented as if it hid something. The principal lets you sit in on a lesson: what was it about, that day?'),
  }))),
  l3s40c_teach1: yard(teach({
    who: 'sandy', next: 'l3s40c_read',
    list: [
      { ch: '黑', word: '黑板', only: PARTS.黑, say: V('Trên là ống khói. Viết bốn chấm lửa 灬 ở dưới: 黑, ĐEN vì khói!', 'A chimney is on top. Write the fire 灬 below, four dots: 黑, BLACK with soot!'), does: alone('cgboard') },
      { ch: '板', word: '黑板', only: PARTS.板, say: V('Gỗ 木 ở bên trái. Viết 反: 板, tấm ván. 黑板, BẢNG ĐEN!', 'Wood 木 is on the left. Write 反: 板, a board. 黑板, the BLACKBOARD!'), does: alone('cgboard') },
      { ch: '课', word: '课本', only: PARTS.课, say: V('Lời 讠 ở bên trái. Viết 果, quả ngọt: 课, bài học. Đóng thành quyển 本: 课本, SÁCH GIÁO KHOA!', 'Speech 讠 is on the left. Write 果, a fruit: 课, a lesson. Bound into a book 本: 课本, a TEXTBOOK!'), does: alone('cgbook') },
      { ch: '文', word: '课文', say: V('Bốn nét: 文, bài văn. Bài văn trong sách học: 课文, BÀI KHÓA!', 'Four strokes: 文, writing. The writing in a lesson: 课文, the TEXT!'), does: alone('cgtext') },
    ],
    after: V('课本 là cả quyển sách, 课文 là bài đọc nằm trong đó.', '课本 is the whole book, 课文 the passage you read in it.'),
  })),
  l3s40c_read: yard(readTo({
    who: 'sandy', name: V('Giấy nhắn trong lớp', 'A note in class'), label: V('Đọc rồi tới đúng chỗ', 'Read and go there'), button: V('Tới chỗ này', 'Go here'), words: ['黑板', '课本', '课文'], row: LESSON, next: 'l3s40c_hear1',
    say: V('Suỵt, trong lớp không được nói chuyện! Các bạn chuyền giấy cho nhau. Đọc rồi tới đúng chỗ!', 'Hush, no talking in class! The pupils pass notes instead. Read each one, and go to the right place!'),
    after: V('Bạn theo kịp bài rồi. Giờ thì mở tai ra!', 'You are keeping up with the lesson. Now open your ears!'),
    notices: [
      { line: 'l3s40_book', words: ['课本'], need: 'book', meant: V('Câu này là 请打开课本: hãy mở SÁCH GIÁO KHOA.', 'It says 请打开课本: please open your TEXTBOOK.'), said: V('Đúng quyển sách! Tờ tiếp theo.', 'The book! Next note.') },
      { line: 'l3s40_text', words: ['课文'], need: 'text', meant: V('Câu này là 我在读课文: mình đang đọc BÀI KHÓA.', 'It says 我在读课文: I am reading the TEXT aloud.'), said: V('Đúng bạn đang đọc! Còn một tờ.', 'The one who reads aloud! One note left.') },
      { line: 'l3s40_board', words: ['黑板'], need: 'board', meant: V('Câu này là 请看黑板: hãy nhìn lên BẢNG.', 'It says 请看黑板: please look at the BLACKBOARD.'), said: V('', '') },
    ],
  })),
  l3s40c_hear1: yard(hearFour({
    row: moved(LESSON, ['text', 'book', 'hw', 'board']), calls: LESSON_CALLS, next: 'l3s40c_ink1', name: () => HEAD, stand: () => {},
    label: V('Nghe rồi tìm đúng thứ', 'Listen and find it'), button: V('Chỗ này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Hôm nay cô hiệu trưởng đứng lớp. Nghe rồi tới đúng chỗ!', 'The principal takes the lesson herself today. Listen, and go to the right place!'),
    after: V('Bảng, sách, bài khóa: bạn nghe ra cả!', 'Board, book, text: you heard them all!'),
  })),
  l3s40c_ink1: yard(mend({
    who: 'tripitaka', words: ['黑板', '课本', '课文'], trace: true, hide: true, next: 'l3s40c_teach2',
    get only() { return { 板: PARTS.板, 课: PARTS.课, ...gaps({ 文: [2, 3] }) }; },
    holes: [
      { hz: '看黑板', at: 2, caption: V('nhìn lên bảng', 'look at the blackboard'), line: '黑板' },
      { hz: '打开课本', at: 2, caption: V('mở sách giáo khoa', 'open your textbook'), line: '课本' },
      { hz: '读课文', at: 2, caption: V('đọc bài khóa', 'read the text aloud'), line: '课文' },
    ],
    say: i => [V('Bát Giới lau bảng hơi mạnh tay, mất cả chữ! “Nhìn lên bảng”: thiếu 板.', 'Pigsy wiped the board a little too well! “Look at the blackboard”: 板 is missing.'), V('“Mở sách giáo khoa”: thiếu 课.', '“Open your textbook”: 课 is missing.'), V('“Đọc bài khóa”: chỉ thiếu 文.', '“Read the text aloud”: only 文 is missing.')][i],
    after: V('Bảng đủ chữ rồi. Bài hôm ấy nói về đồ để ghi chép!', 'The board is whole again. The lesson that day was about things to write with!'),
  })),
  l3s40c_teach2: yard(teach({
    who: 'tripitaka', next: 'l3s40c_signs',
    list: [
      { ch: '铅', word: '铅笔', only: PARTS.铅, say: V('Kim loại 钅 ở bên trái. Viết phần bên phải: 铅, CHÌ. Thêm 笔: 铅笔, BÚT CHÌ!', 'Metal 钅 is on the left. Write the right side: 铅, LEAD. With 笔: 铅笔, a PENCIL!'), does: alone('cgpencil') },
      { ch: '笔', word: '铅笔', only: PARTS.笔, say: V('Trúc ⺮ ở trên. Viết 毛, lông: cái bút lông ngày xưa. 笔, BÚT!', 'Bamboo ⺮ is on top. Write 毛, hair: that is an old brush. 笔, a PEN!'), does: alone('cgpencil') },
      { ch: '记', word: '笔记', only: PARTS.记, say: V('Lời 讠 ở bên trái. Viết 己: 记, GHI NHỚ. Dùng bút mà nhớ: 笔记, GHI CHÉP!', 'Speech 讠 is on the left. Write 己: 记, to REMEMBER. To remember with a pen: 笔记, NOTES!'), does: alone('cgnotes') },
      { ch: '本', word: '笔记本', say: V('Cây 木, thêm một gạch ở gốc: 本, QUYỂN. 笔记 đóng thành quyển: 笔记本, SỔ GHI!', 'A tree 木 with a mark at its root: 本, a bound BOOK. 笔记 in a book: 笔记本, a NOTEBOOK!'), does: alone('cgnb') },
    ],
    after: V('笔记 là phần bạn ghi, 笔记本 là quyển sổ để ghi vào.', '笔记 is what you write down, 笔记本 the book you write it in.'),
  })),
  l3s40c_signs: yard(impostor({
    who: 'sandy', words: ['铅笔', '笔记', '笔记本'], next: 'l3s40c_hear2',
    say: V('Tủ đồ dùng học tập có ba tấm nhãn. Tấm nào dán nhầm?', 'Three labels on the shelf of school things. Which one is wrong?'),
    after: V('Tủ gọn gàng rồi. Các bạn đang hỏi mượn đồ!', 'The shelf is tidy. And the pupils want to borrow things!'),
    rounds: [
      { said: V('Đúng! Tờ giấy này là 笔记. Thêm lượt nữa.', 'Right! This sheet is 笔记. Once more.'), stands: [
        { hz: '铅笔', under: thing('cgpencil', .95), no: V('Thân gỗ, đầu tẩy hồng: 铅笔 đúng rồi.', 'Wood, with a pink rubber on top: 铅笔 is right.'), words: ['铅笔'] },
        { hz: '黑板', under: thing('cgnotes', .95), lies: true, truth: '笔记', words: ['笔记'] },
        { hz: '笔记本', under: thing('cgnb', .95), no: V('Quyển sổ thò ra khỏi cặp: 笔记本 đúng rồi.', 'A notebook in a bag: 笔记本 is right.'), words: ['笔记本'] },
      ] },
      { said: V('Đúng! Cây này là 铅笔. Lượt cuối.', 'Right! This is a 铅笔. Last one.'), stands: [
        { hz: '笔记', under: thing('cgnotes', .95), no: V('Tờ giấy đầy dòng ghi: 笔记 đúng rồi.', 'A sheet full of quick lines: 笔记 is right.'), words: ['笔记'] },
        { hz: '笔记本', under: thing('cgnb', .95), no: V('Quyển sổ thò ra khỏi cặp: 笔记本 đúng rồi.', 'A notebook in a bag: 笔记本 is right.'), words: ['笔记本'] },
        { hz: '桌子', under: thing('cgpencil', .95), lies: true, truth: '铅笔', words: ['铅笔'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '铅笔', under: thing('cgnb', .95), lies: true, truth: '笔记本', words: ['铅笔', '笔记本'] },
        { hz: '笔记', under: thing('cgnotes', .95), no: V('Tờ giấy đầy dòng ghi: 笔记 đúng rồi.', 'A sheet full of quick lines: 笔记 is right.'), words: ['笔记'] },
        { hz: '铅笔', under: thing('cgpencil', .95), no: V('Thân gỗ, đầu tẩy hồng: 铅笔 đúng rồi.', 'Wood, with a pink rubber on top: 铅笔 is right.'), words: ['铅笔'] },
      ] },
    ],
  })),
  l3s40c_hear2: yard(hearFour({
    row: PAPER, calls: PAPER_CALLS, next: 'l3s40c_say', name: () => PUPIL, stand: () => {},
    label: V('Nghe rồi tìm đúng thứ', 'Listen and find it'), button: V('Thứ này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Bạn nào cũng tìm đồ của mình. Nghe kỹ: 笔记 hay 笔记本?', 'Everybody is looking for something. Listen well: 笔记, or 笔记本?'),
    after: V('Ai cũng có đồ của mình. Tới lượt bạn phát biểu!', 'Everybody has their things. Your turn to speak in class!'),
  })),
  l3s40c_say: yard(counted(() => { turnC.n = 0; }, errands(beside(asking(turnC, ['cgbook', 'cgboss', 'cgnotes'])), {
    who: 'wukong', words: ['请', '看', '黑板', '我', '读', '课文', '笔记本', '在', '书包'], whole: true, next: 'l3s40c_ink2',
    after: V('Bạn liên lạc rút quyển sổ ra khỏi cặp. Đúng chỗ dòng chữ bị xé mất!', 'The messenger pulls the notebook out of the bag. And there is the line that was torn out!'), rounds: CLASS_ASKS,
  }))),
  l3s40c_ink2: yard(mend({
    who: 'tripitaka', words: ['铅笔', '笔记', '笔记本'], hide: true, next: 'l3s40c_rub',
    get only() { return { 铅: PARTS.铅, 笔: PARTS.笔, 记: PARTS.记, ...gaps({ 本: [4] }) }; },
    holes: [
      { hz: '我的铅笔', at: [2, 3], caption: V('bút chì của mình', 'my pencil'), line: '铅笔' },
      { hz: '看笔记', at: [1, 2], caption: V('xem phần ghi chép', 'look at the notes'), line: '笔记' },
      { hz: '笔记本', at: [0, 2], caption: V('sổ ghi', 'notebook'), line: '笔记本' },
    ],
    say: i => [V('Chép lại dòng bị mất vào sổ, từ trí nhớ! “Bút chì của mình”: 铅, rồi 笔.', 'Copy the lost line into the notebook, from memory! “My pencil”: 铅, then 笔.'), V('“Xem phần ghi chép”: 笔, rồi 记.', '“Look at the notes”: 笔, then 记.'), V('“Sổ ghi”: 笔 ở đầu, 本 ở cuối.', '“Notebook”: 笔 in front, 本 at the end.')][i],
    after: V('“Bút chì của mình... xem ghi chép... sổ ghi.” Đó là một lời dặn: lấy bút chì mà xem quyển sổ!', '“My pencil... look at the notes... notebook.” It is a hint: look at this book with a pencil!'),
  })),
  l3s40c_rub: yard(rubStep()),
  l3s40c_pig: yard(readable(lies({
    words: ['笔记本', '铅笔', '课文', '黑板'], next: 'l3s40c_film',
    say: V('Lượt hai: đồ trong lớp đã đổi chỗ, và Bát Giới làm thầy giáo. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: the things have changed places, and Pigsy plays the teacher. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới tự chấm mình một trăm điểm, rồi ăn mất cục tẩy.', 'Pigsy gives himself full marks, and eats the rubber.'),
    rounds: [
      { line: lineOf('l3s40_nb'), honest: true, words: ['笔记本'], no: V('Quyển sổ thò ra khỏi cặp: 笔记本在书包里 là đúng!', 'The notebook peeps out of the bag: 笔记本在书包里 is true!'), scene: () => show('cgnb', 1.4, .1) },
      { line: lineOf('l3s40_pencil'), honest: false, words: ['铅笔'], no: V('Đây là quyển sách giáo khoa, không phải 铅笔!', 'This is a textbook, it is no 铅笔!'), scene: () => show('cgbook', 1.4, .1) },
      { line: lineOf('l3s40_board'), honest: false, words: ['黑板'], no: V('Đây chỉ là một tờ ghi chép, không có 黑板 nào!', 'This is only a sheet of notes, there is no 黑板!'), scene: () => show('cgnotes', 1.4, .1) },
      { line: lineOf('l3s40_text'), honest: true, words: ['课文'], no: V('Bạn ấy cầm sách đọc to: 我在读课文 là đúng!', 'She holds the book and reads aloud: 我在读课文 is true!'), scene: () => show('cgtext', 1.4, .1) },
    ],
  }))),
  l3s40c_film: yard(halves(tell({
    who: 'villager', name: () => HEAD, line: () => 'l3s40_who', next: 'l3s40c_end', watch: ROOM,
    enter: () => { show('cghome', -2.05, -3.4, .7); show('cglib', -.7, -3.2, .62); head(.5, -2.5, { r: -.2 }); runner(1.55, -2.4, { r: -.2, mood: 'cheer' }); pig(2.7, -2.5, { r: -.4 }); place(5.2, .7); sfx.good(); },
    text: () => V('Dưới đáy ngăn kéo là bài tập cuối cùng của bạn ấy: một tấm ảnh có đủ mọi người, và chỉ một câu hỏi. Bạn liên lạc nhận ra con dấu trong sổ: “Đáp án kẹp trong một quyển sách của thư viện!”', 'At the bottom of the drawer lies her very last homework: a picture with everybody in it, and one single question. The messenger knows the stamp from the notebook: “She tucked the answer into a library book!”'),
  }))),
  l3s40c_end: yard({
    who: 'wukong', read: true, apart: true, next: 'l3s41a_intro', watch: () => ROOM, card: () => wonCard(CLASS_C, g),
    buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('l3s40a_intro') }],
    enter: () => { show('cgpaged', -1.75, -3.3, .64); head(.2, -2.5, { r: .2, mood: 'cheer' }); runner(1.3, -2.4, { r: -.1, mood: 'cheer' }); pig(2.5, -2.5, { r: -.3, mood: 'cheer' }); place(4.9, .7); tomorrow(...CLASS_C); sfx.win(); },
    say: V('Con dấu dưới hình máy ảnh là của thư viện! Bạn ấy đã giấu câu trả lời trong một quyển sách ở đó. Mai mình đi tìm nhé!', 'The stamp below the camera belongs to a library! She hid the answer in one of its books. To be continued!'),
  }),
};

for (const [steps, from] of [[ONE, 'l3s40a_intro'], [TWO, 'l3s40b_intro'], [THREE, 'l3s40c_intro']] as const) onMeadow(steps, from, V('Lớp học không bao giờ tốt nghiệp', 'The class that never graduates'));
