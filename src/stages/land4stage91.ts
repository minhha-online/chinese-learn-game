// Three tables and one task (design/stage-91-plan.md): Stage 91, the thirty-eighth of Land 4 (HSK 4).
// Chapter 91A gives each group its work and lays the goal at the far end of the table, chapter 91B tells what was only mentioned from what is proposed, and neither from a decision,
// and chapter 91C finds the one thing that all three tables agree on, before and after they think again, and puts out the first collection box.
import { muted, say, sfx } from '../audio';
import { lineOf } from '../content/content';
import { PARTS, wonCard } from '../play/cards';
import { mend } from '../play/mend';
import { order as errands, type Errand } from '../play/order';
import { V, g, nextRound, paint, q, solved, to, type Step, type Target } from '../play/play';
import { clearCloth, spread, type Guest, type Thing } from '../world/picnic';
import { burst, clearProps } from '../world/scene';
import { craft, fresh, impostor, lies, poof, show, teach } from './feast';
import { counted, one, readTo, told } from './journey';
import { finishing, type Scene } from './land3stage39';
import { filling, type Spot, type Told } from './land3stage47';
import { at, beside, readable } from './lost';
import { hour, later, onMeadow, place, put, tell, tomorrow } from './picnic';
import { halves } from './school';
import { ROOM, shine, thing } from './shop';
import { FOUR, hearFour, type Call, type Row } from './stop';

/** The new words of the three chapters (20 HSK 4 entries). */
export const COUNCIL_A = ['小组', '组', '任务', '安排', '计划', '目标', '目的'];
export const COUNCIL_B = ['提出', '建议', '商量', '讨论', '谈', '提到', '提'];
export const COUNCIL_C = ['意见', '想法', '考虑', '主意', '积极', '共同'];

type Both = ReturnType<typeof V>;
const CHAIR = V('Người chủ trì', 'The chair'), RUI = V('Tiểu Thụy', 'Rui'), COOK = V('Bác đầu bếp', 'The cook');

/** In the hall where the village meets. */
const inside = (s: Step): Step => { const { enter } = s; return at('council')(Object.assign(s, { enter: () => { hour(.9); enter?.(); } })); };
/** Somebody else than the one who stands there is heard. */
const heard = (who: Both, s: Step): Step => Object.assign(s, { name: () => who });
type Put = (x: number, z: number, more?: Partial<Guest>) => void;
const chair: Put = (x, z, more = {}) => put('manager', x, z, more), rui: Put = (x, z, more = {}) => put('graduate', x, z, more), cook: Put = (x, z, more = {}) => put('cook', x, z, more), pig: Put = (x, z, more = {}) => put('pigsy', x, z, more);
/** Shows one thing alone while a character is taught. */
const alone = (what: Thing, size = 1.05) => (): void => { clearCloth(); show(what, 0, -2, size); shine(); };
/** What a chapter's orders do: somebody is glad when it is right, and Pigsy sits down beside a runaway table when it is not. */
const acts = (glad: Put, turn: () => number, good: readonly Thing[]) => (right: boolean): void => {
  clearCloth(); if (right) glad(-1.6, .3, { r: .4, mood: 'cheer' }); else pig(-1.5, .3, { r: .3, mood: 'sad' });
  show(right ? good[turn()] : 'hywheels', 1.2, 0, .9); poof(right);
};
/** A jar with a question mark stands among the things to listen for: nobody speaks of it. */
const spare = (i: number): Row[string] => one(i, 'bmspare', 'Cái lọ có dấu hỏi. Không ai nhắc tới nó.', 'A jar with a question mark. Nobody spoke of it.', .9);
const FIND = V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), THIS = V('Hình này', 'This one'), MORE = V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.');
const GO = V('Đọc rồi tới đúng hình', 'Read and go there'), HERE = V('Đặt ở đây', 'Put it here');
const GOLD = [0xffc23a, 0xfff1cf, 0xff8a2a], GREY = [0x8f8aa8, 0xffffff];

/** One question about three things that stand there. want: which one is true. no: why each of the others is not. sign: what hangs over them. */
interface Look { line: string; say: Both; things: readonly (readonly [string, Thing])[]; want: string; no: Record<string, Both>; said?: Both; sign?: Thing; /** What is heard when it is found. */ found: string }
const LOOK_X = [-3.2, 0, 3.2], THREE_UP: typeof FOUR = { ...FOUR, y: 2, d: 10, tall: { y: 1.4, d: 15.4 } }, WITH_SIGN: typeof FOUR = { ...FOUR, y: 2.7, d: 12.4, tall: { y: 2.3, d: 16 } };
/** The player looks at three things and goes to the true one. It asks for no word, so it counts for none. slip: what a wrong choice turns into. */
const looking = (list: readonly Look[], o: Pick<Step, 'name' | 'label' | 'next' | 'after'> & { button: Both; glad: () => void; slip: Thing }): Step => {
  let r = 0, still = false;
  const stand = (what: Thing, i: number): void => { spread.set(what, { x: LOOK_X[i], z: -.7, y: .3, size: 1.12 }); };
  const lay = (): void => { clearCloth(); clearProps(); const { sign } = list[r]; if (sign) spread.set(sign, { x: 0, z: -3.4, y: 2.9, size: 1.5 }); list[r].things.forEach(([, what], i) => stand(what, i)); };
  const back = (): void => { still = false; lay(); place(0, 4.1); q.look = 0; paint(); };
  const target = ([id, what]: readonly [string, Thing], i: number): Target => {
    const v = list[r], here = { x: LOOK_X[i], z: 1.1, reach: 1.3, y: 3.9, id, button: o.button };
    if (id !== v.want) return { ...here, no: v.no[id], act: () => { still = true; spread.delete(what); stand(o.slip, i); burst(LOOK_X[i], 1.6, -.4, 26, GREY); later(2.6, back); } };
    return { ...here, act: () => {
      clearCloth(); clearProps(); show(what, 0, -1.9, 1.1); o.glad(); burst(0, 2, -1.2, 34, GOLD);
      if (r === list.length - 1) { solved(lineOf(v.found)); return; }
      still = true; nextRound(v.said!); say(lineOf(v.found)); q.t = -3.2; later(3.2, () => { r++; back(); });
    } };
  };
  return { who: 'villager', name: o.name, label: o.label, next: o.next, after: o.after, apart: true, hear: true, watch: () => list[r].sign ? WITH_SIGN : THREE_UP, get line() { return lineOf(list[r].line); },
    say: () => { const t = list[r].say, zh = lineOf(list[r].line); return muted ? V(`${t.vi} Đọc nhé: ${zh}`, `${t.en} Read it: ${zh}`) : t; }, enter: () => { r = 0; back(); }, go: () => still ? [] : list[r].things.map(target) };
};
const cheer = (): void => { chair(-3.4, -1.3, { r: .4, mood: 'cheer' }); rui(3.4, -1.3, { r: -.4, mood: 'cheer' }); };

// ---- Chapter 91A: Sort the jobs -------------------------------------------------------------------------------------------------------------
const FOUR_A: Row = {
  plan: one(0, 'hyplan', 'Trang lịch 明天, giờ nào việc nấy, đã đánh dấu: 活动安排好了.', 'The page for 明天, hour by hour, all ticked: 活动安排好了.', .9),
  team: one(1, 'hyteam', 'Thầy giáo, bảng 学习, bốn bạn với bốn cuốn sách: 四个学习小组.', 'A teacher, a 学习 board and four pupils with books: 四个学习小组.', .9),
  spare: spare(2),
  task: one(3, 'hytask', 'Danh sách ba việc, việc nào cũng xong, đồng hồ vẫn còn giờ: 完成了任务.', 'A list of three jobs, all done, with time on the clock: 完成了任务.', .9),
};
const LINE_A = {
  team: V('老师把我们分成了四个学习小组: NHÓM học tập.', '老师把我们分成了四个学习小组: study GROUPS.'),
  four: V('我们班分成四个组讨论: bốn TỔ thảo luận.', '我们班分成四个组讨论: four GROUPS that discuss.'),
  task: V('我们已经按时完成了今天的任务: xong NHIỆM VỤ.', '我们已经按时完成了今天的任务: the TASK is done.'),
  plan: V('明天的活动已经安排好了: đã SẮP XẾP.', '明天的活动已经安排好了: it is ARRANGED.'),
  trip: V('你暑假有什么旅行计划: KẾ HOẠCH du lịch.', '你暑假有什么旅行计划: travel PLANS.'),
  goal: V('他终于实现了自己的目标: đạt MỤC TIÊU.', '他终于实现了自己的目标: he reached his GOAL.'),
  aim: V('你学中文的目的是什么: MỤC ĐÍCH học.', '你学中文的目的是什么: the PURPOSE of learning.'),
};
const CALLS_A: Call[] = [
  { need: 'team', words: ['小组'], short: 'rv_s91_team', full: 'rv_s91_team_not', meant: LINE_A.team },
  { need: 'task', words: ['任务'], short: 'rv_s91_task', full: 'rv_s91_task_not', meant: LINE_A.task },
  { need: 'plan', words: ['安排'], short: 'rv_s91_plan', full: 'rv_s91_plan_not', meant: LINE_A.plan },
];
const SPOTS_A: Row = {
  goal: one(0, 'hygoal', 'Mũi tên cắm đúng hồng tâm: 实现了目标.', 'The arrow is in the middle of the target: 实现了目标.', .9),
  aim: one(1, 'hyaim', 'Một người ôm sách, tự hỏi 中文 để làm gì: 学中文的目的.', 'Somebody with a book wonders what 中文 is for: 学中文的目的.', .9),
  trip: one(2, 'hytrip', 'Va li, biển xanh, bản đồ và dấu hỏi: 旅行计划.', 'A suitcase, the sea, a map and a question mark: 旅行计划.', .9),
  four: one(3, 'hyfour', 'Bốn tổ bốn màu, tổ nào cũng đang nói: 四个组讨论.', 'Four groups in four colours, all talking: 四个组讨论.', .9),
};
const SPOT_CALLS_A: Call[] = [
  { need: 'aim', words: ['目的'], short: 'rv_s91_aim', full: 'rv_s91_aim_not', meant: LINE_A.aim },
  { need: 'four', words: ['组'], short: 'rv_s91_four', full: 'rv_s91_four_not', meant: LINE_A.four },
  { need: 'goal', words: ['目标'], short: 'rv_s91_goal', full: 'rv_s91_goal_not', meant: LINE_A.goal },
  { need: 'trip', words: ['计划'], short: 'rv_s91_trip', full: 'rv_s91_trip_not', meant: LINE_A.trip },
];

let turnA = 0;
const GOOD_A: readonly Thing[] = ['hytask', 'hygoal', 'hyplan'];
const askA = (): void => { chair(-3.6, .2, { r: .4, mood: turnA === 0 ? 'wave' : '' }); show(GOOD_A[turnA] ?? 'hyplan', 3.6, -.3, .7); };
const doA = acts(chair, () => turnA, GOOD_A);
const actA = (_: string[], right: boolean): void => { doA(right); if (right) turnA++; };
const ASKS_A: Errand[] = [
  { slots: [['第一组的', '小猫的'], ['任务是', '早饭是'], ['写问题', '吃桌子']], want: ['第一组的', '任务是', '写问题'], about: ['组', '任务', '写'], line: lineOf('rv_s91_ask_task'), does: actA,
    say: V('Đọc phiếu giao việc: NHIỆM VỤ CỦA TỔ MỘT LÀ VIẾT CÂU HỎI.', 'Read out the job sheet: THE TASK OF GROUP ONE IS TO WRITE QUESTIONS.'), said: V('Đúng! Tổ một gọt bút chì. Giờ nói mục tiêu chung.', 'Right! Group one sharpens its pencils. Now say what it is all for.'),
    gag: got => told(got.join(''), `${{ 任务是: 'Nhiệm vụ', 早饭是: 'Bữa sáng' }[got[1]]} ${{ 第一组的: 'của tổ một', 小猫的: 'của mèo con' }[got[0]]} là ${{ 写问题: 'viết câu hỏi', 吃桌子: 'ăn cái bàn' }[got[2]]}.`, `The ${{ 任务是: 'task', 早饭是: 'breakfast' }[got[1]]} of ${{ 第一组的: 'group one', 小猫的: 'the kitten' }[got[0]]} is to ${{ 写问题: 'write questions', 吃桌子: 'eat the table' }[got[2]]}.`, [
      V('Mèo con nhận phiếu, giẫm mực đi khắp bàn. TỔ MỘT là 第一组.', 'The kitten takes the sheet and leaves inky paws all over. GROUP ONE is 第一组.'), V('Cả tổ buộc khăn ăn, cầm sẵn thìa. NHIỆM VỤ là 任务.', 'The whole group ties on napkins and lifts its spoons. A TASK is 任务.'), V('Bát Giới cắn thử một góc bàn, mẻ răng. VIẾT CÂU HỎI là 写问题.', 'Pigsy bites a corner of the table and chips a tooth. To WRITE QUESTIONS is 写问题.')], got, ['第一组的', '任务是', '写问题']) },
  { slots: [['我们的目标', '我们的蛋糕'], ['是让大家', '是让椅子'], ['都能回答', '都能跳舞']], want: ['我们的目标', '是让大家', '都能回答'], about: ['目标', '大家', '回答'], line: lineOf('rv_s91_ask_goal'), does: actA,
    say: V('Nói cho cả ba bàn: MỤC TIÊU CỦA CHÚNG TA LÀ ĐỂ AI CŨNG TRẢ LỜI ĐƯỢC.', 'Tell all three tables: OUR GOAL IS THAT EVERYONE CAN ANSWER.'), said: V('Đúng! Ba bàn cùng gật đầu. Còn việc của ngày mai.', 'Right! All three tables nod. One more thing, for tomorrow.'),
    gag: got => told(got.join(''), `${{ 我们的目标: 'Mục tiêu', 我们的蛋糕: 'Cái bánh ngọt' }[got[0]]} của chúng ta là để ${{ 是让大家: 'ai cũng', 是让椅子: 'cái ghế nào cũng' }[got[1]]} ${{ 都能回答: 'trả lời được', 都能跳舞: 'nhảy múa được' }[got[2]]}.`, `Our ${{ 我们的目标: 'goal', 我们的蛋糕: 'cake' }[got[0]]} is that ${{ 是让大家: 'everyone', 是让椅子: 'every chair' }[got[1]]} can ${{ 都能回答: 'answer', 都能跳舞: 'dance' }[got[2]]}.`, [
      V('Bát Giới xé nháp vẽ một cái bánh ba tầng. MỤC TIÊU là 目标.', 'Pigsy turns the page over and draws a cake with three layers. A GOAL is 目标.'), V('Mấy cái ghế đứng nghiêm chờ đến lượt. MỌI NGƯỜI là 大家.', 'The chairs stand to attention and wait their turn. EVERYONE is 大家.'), V('Cả phòng nhảy, chẳng ai trả lời câu nào. TRẢ LỜI là 回答.', 'The whole hall dances, and nobody answers a thing. To ANSWER is 回答.')], got, ['我们的目标', '是让大家', '都能回答']) },
  { slots: [['请把明天的', '请把昨天的'], ['活动', '面包'], ['安排好', '吃完']], want: ['请把明天的', '活动', '安排好'], about: ['明天', '活动', '安排'], line: lineOf('rv_s91_ask_plan'), does: actA,
    say: V('Dặn Tiểu Thụy: XIN SẮP XẾP XONG HOẠT ĐỘNG NGÀY MAI.', 'Ask Rui: PLEASE ARRANGE TOMORROW’S ACTIVITY.'),
    gag: got => told(got.join(''), `Xin ${{ 安排好: 'sắp xếp xong', 吃完: 'ăn hết' }[got[2]]} ${{ 活动: 'hoạt động', 面包: 'bánh mì' }[got[1]]} ${{ 请把明天的: 'ngày mai', 请把昨天的: 'hôm qua' }[got[0]]}.`, `Please ${{ 安排好: 'arrange', 吃完: 'eat up' }[got[2]]} ${{ 请把明天的: 'tomorrow’s', 请把昨天的: 'yesterday’s' }[got[0]]} ${{ 活动: 'activity', 面包: 'bread' }[got[1]]}.`, [
      V('Tiểu Thụy lật lịch ngược, hôm qua thì xong mất rồi! NGÀY MAI là 明天.', 'Rui turns the calendar back, but yesterday is over! TOMORROW is 明天.'), V('Bánh mì được xếp giờ họp lúc chín rưỡi. HOẠT ĐỘNG là 活动.', 'The bread gets a meeting at half past nine. An ACTIVITY is 活动.'), V('Bát Giới nhai luôn tờ chương trình. SẮP XẾP là 安排.', 'Pigsy chews up the programme. To ARRANGE is 安排.')], got, ['请把明天的', '活动', '安排好']) },
];

type Team = 'one' | 'two' | 'three' | 'four';
const TEAMS: Spot<Team>[] = [
  { k: 'one', x: -4.2, open: 'hyqgone', full: 'hylgone', is: V('Đây là bàn của tổ một: 一组.', 'This is the table of group one: 一组.') },
  { k: 'two', x: -1.4, open: 'hyqgtwo', full: 'hylgtwo', is: V('Đây là bàn của tổ hai: 二组.', 'This is the table of group two: 二组.') },
  { k: 'three', x: 1.4, open: 'hyqgthree', full: 'hylgthree', is: V('Đây là bàn của tổ ba: 三组. Hôm nay họ rót trà.', 'This is the table of group three: 三组. Today they pour the tea.') },
  { k: 'four', x: 4.2, open: 'hyqgfour', full: 'hylgfour', is: V('Đây là bàn của tổ bốn: 四组.', 'This is the table of group four: 四组.') },
];
const JOBS: Told<Team>[] = [
  { need: 'two', key: 'rv_s91_to_map', words: ['任务'], meant: V('第二组，你们的任务是画地图: TỔ HAI vẽ bản đồ.', '第二组，你们的任务是画地图: GROUP TWO draws the map.'), said: V('Đúng: tổ hai trải giấy vẽ! Còn hai việc.', 'Right: group two spreads out its map! Two jobs left.') },
  { need: 'one', key: 'rv_s91_to_write', words: ['安排'], meant: V('我安排第一组写问题: TỔ MỘT viết câu hỏi.', '我安排第一组写问题: GROUP ONE writes the questions.'), said: V('Đúng: tổ một viết câu hỏi! Còn một việc.', 'Right: group one writes the questions! One job left.') },
  { need: 'four', key: 'rv_s91_to_box', words: ['小组'], meant: V('第四个小组，请做一个箱子: NHÓM THỨ TƯ làm hộp.', '第四个小组，请做一个箱子: the FOURTH group makes a box.'), said: V('', '') },
];

/** The goal belongs at the far end of the table. The other way round, the table rolls off. */
const goal = (): Step => looking([{
  line: 'rv_s91_order', want: 'fit', found: 'rv_s91_ordered', things: [['back', 'hyrowback'], ['mixed', 'hyrowmixed'], ['fit', 'hyrowfit']],
  say: V('Ba cách bày một bàn, đi theo chiều mũi tên. Nghe thứ tự rồi chọn bàn đúng!', 'One table, laid in three ways, to be read along the arrow. Listen to the order, and choose the right one!'),
  no: {
    back: V('Bàn này bắt đầu bằng 目标: việc làm lùi, cả bàn xoay vòng trên bánh xe chạy mất!', 'This one starts with 目标: the work runs backwards, and the table spins off on its wheels!'),
    mixed: V('目标 nằm giữa bàn, 任务 thì ở sau. Tới đích rồi mới làm việc? Cái bàn lăn đi mất!', '目标 lies in the middle, and 任务 comes after it. Work after the finish? The table rolls away!'),
  },
}], { name: () => CHAIR, label: V('Bàn nào đúng thứ tự?', 'Which table is in order?'), button: V('Bàn này', 'This table'), next: 'rv_s91a_pig', slip: 'hywheels', glad: cheer,
  after: V('计划, 任务, rồi 目标 ở cuối bàn. Bàn đứng yên, việc chạy!', '计划, 任务, and the 目标 at the far end. The table stands still, and the work moves!') });

const ONE: Record<string, Step> = {
  rv_s91a_intro: inside(halves(tell({
    who: 'villager', name: () => CHAIR, line: () => 'rv_s91_reply', next: 'rv_s91a_teach1', watch: ROOM,
    enter: () => { fresh(); show('hytables', -2.3, -3, 1); chair(.1, -2.6, { r: -.2, mood: 'wave' }); rui(1.8, -2.6, { r: -.4 }); place(4.9, .7); },
    text: () => V('Hồi âm vốn miễn phí. Nhưng nhà nào không có đài thì trả lời kiểu gì? Ba bàn họp, ba cách làm, chưa ai vẽ đường cho thư về.', 'Replies were always free. But how can a home without a radio answer? Three tables, three meetings, and nobody has drawn a way back.'),
  }))),
  rv_s91a_teach1: inside(teach({
    who: 'sandy', next: 'rv_s91a_signs',
    list: [
      { ch: '组', word: '组', only: PARTS.组, say: V('纟 sợi tơ có sẵn. Viết 且 bên phải: 组, buộc lại thành TỔ!', '纟, silk, is there. Write 且 on the right: 组, tied into a GROUP!'), does: alone('hyfour') },
      { ch: '小', word: '小组', say: V('Một nét dựng, hai chấm hai bên: 小, nhỏ. 小 + 组: một NHÓM nhỏ!', 'One stroke down and a dot on each side: 小, small. 小 + 组: a small GROUP!'), does: alone('hyteam') },
      { ch: '任', word: '任务', only: PARTS.任, say: V('亻 người có sẵn. Viết 壬 bên phải: 任, gánh lấy. 任 + 务 việc: NHIỆM VỤ!', '亻, a person, is there. Write 壬 on the right: 任, to take on. 任 + 务, a matter: a TASK!'), does: alone('hytask') },
      { ch: '排', word: '安排', only: PARTS.排, say: V('扌 bàn tay có sẵn. Viết 非 bên phải: 排, xếp hàng. 安 yên + 排: SẮP XẾP!', '扌, a hand, is there. Write 非 on the right: 排, to line up. 安, settled, + 排: to ARRANGE!'), does: alone('hyplan') },
    ],
    after: V('安排 mỗi 小组 một 任务: thế là vào việc!', '安排 a 任务 for every 小组, and the work begins!'),
  })),
  rv_s91a_signs: inside(impostor({
    who: 'sandy', words: ['组', '小组', '任务', '安排', '海洋', '空气', '塑料'], next: 'rv_s91a_hear1',
    say: V('Gió lùa qua cửa, biển trên bàn lẫn hết, mỗi lượt sai một cái. Cái nào?', 'A draught has mixed up the signs on the tables, and each time one is wrong. Which one?'),
    after: V('Biển nào về bàn nấy. Giờ nghe người chủ trì nhé!', 'Every sign is back on its table. Now listen to the chair!'),
    rounds: [
      { said: V('Đúng! Danh sách việc đã làm xong là 任务. Thêm lượt nữa.', 'Right! A list of jobs that are done: 任务. Once more.'), stands: [
        { hz: '组', under: thing('hyfour', .9), no: V('Bốn màu, bốn tổ đang bàn: 组 đúng rồi.', 'Four colours, four groups at talk: 组 is right.'), words: ['组'] },
        { hz: '安排', under: thing('hyplan', .9), no: V('Giờ nào việc nấy: 安排 đúng rồi.', 'Every hour has its job: 安排 is right.'), words: ['安排'] },
        { hz: '海洋', under: thing('hytask', .9), lies: true, truth: '任务', words: ['海洋', '任务'] },
      ] },
      { said: V('Đúng! Trang lịch đã xếp kín là 安排. Lượt cuối.', 'Right! A page of the calendar with every hour filled: 安排. Last one.'), stands: [
        { hz: '空气', under: thing('hyplan', .9), lies: true, truth: '安排', words: ['空气', '安排'] },
        { hz: '小组', under: thing('hyteam', .9), no: V('Thầy giáo chia lớp ra học: 小组 đúng rồi.', 'A teacher divides the class: 小组 is right.'), words: ['小组'] },
        { hz: '任务', under: thing('hytask', .9), no: V('Ba việc, ba dấu tích: 任务 đúng rồi.', 'Three jobs, three ticks: 任务 is right.'), words: ['任务'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '安排', under: thing('hyplan', .9), no: V('Lịch ngày mai đã xong: 安排 đúng rồi.', 'Tomorrow is all set: 安排 is right.'), words: ['安排'] },
        { hz: '塑料', under: thing('hyfour', .9), lies: true, truth: '组', words: ['塑料', '组'] },
        { hz: '任务', under: thing('hytask', .9), no: V('Việc xong trước giờ: 任务 đúng rồi.', 'Done before the time is up: 任务 is right.'), words: ['任务'] },
      ] },
    ],
  })),
  rv_s91a_hear1: inside(heard(CHAIR, hearFour({
    row: FOUR_A, calls: CALLS_A, next: 'rv_s91a_ink1', name: () => CHAIR, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Người chủ trì điểm lại công việc. Nghe rồi tới đúng hình!', 'The chair goes over the work. Listen, and go to the right picture!'),
    after: V('Ba câu, ba hình, bạn nghe ra hết!', 'Three lines, three pictures, and you heard them all!'),
  }))),
  rv_s91a_ink1: inside(mend({
    who: 'tripitaka', words: ['小组', '任务', '安排', '组'], trace: true, hide: true, next: 'rv_s91a_teach2',
    get only() { return { 任: PARTS.任, 排: PARTS.排, 组: PARTS.组 }; },
    holes: [
      { hz: '小组', at: 0, caption: V('nhóm', 'a group'), line: '小组' },
      { hz: '任务', at: 0, caption: V('nhiệm vụ', 'a task'), line: '任务' },
      { hz: '安排', at: 1, caption: V('sắp xếp', 'to arrange'), line: '安排' },
      { hz: '组', at: 0, caption: V('tổ', 'a group, a set'), line: '组' },
    ],
    say: i => [V('Trà đổ lên phiếu giao việc! “NHÓM”: chữ đầu, 小.', 'Tea on the job sheet! “A GROUP”: the first character, 小.'), V('“NHIỆM VỤ”: chữ đầu, 任.', '“A TASK”: the first character, 任.'), V('“SẮP XẾP”: chữ cuối, 排.', '“TO ARRANGE”: the last character, 排.'), V('“TỔ”, một chữ thôi: 组.', '“A GROUP”, in one character: 组.')][i],
    after: V('Phiếu giao việc đọc được rồi. Nhưng làm để đi tới đâu?', 'The job sheet can be read again. But where does the work lead?'),
  })),
  rv_s91a_teach2: inside(teach({
    who: 'tripitaka', next: 'rv_s91a_read',
    list: [
      { ch: '计', word: '计划', only: PARTS.计, say: V('讠 lời nói có sẵn. Viết 十 mười bên phải: 计, tính. 计 + 划 vạch: KẾ HOẠCH!', '讠, words, is there. Write 十, ten, on the right: 计, to count. 计 + 划, to mark out: a PLAN!'), does: alone('hytrip') },
      { ch: '标', word: '目标', only: PARTS.标, say: V('木 cây có sẵn. Viết 示 bên phải: 标, dấu mốc. 目 mắt + 标: MỤC TIÊU!', '木, wood, is there. Write 示 on the right: 标, a mark. 目, the eye, + 标: a GOAL!'), does: alone('hygoal') },
      { ch: '目', word: '目的', say: V('Con mắt dựng đứng, hai nét ngang là con ngươi: 目. 目 + 的: MỤC ĐÍCH!', 'An eye stood on end, with two lines for the pupil: 目. 目 + 的: the PURPOSE!'), does: alone('hyaim') },
    ],
    after: V('目标 là đích để tới, 目的 là lý do để đi.', 'A 目标 is where you want to get, and a 目的 is why you go.'),
  })),
  rv_s91a_read: inside(readTo({
    who: 'sandy', name: V('Giấy nhớ trên ba bàn', 'Notes on the tables'), label: GO, button: HERE, words: ['计划', '目标', '目的', '组'], row: SPOTS_A, next: 'rv_s91a_hear2',
    say: V('Mỗi bàn để lại giấy nhớ. Đọc từng mẩu: nó nói về hình nào?', 'Each table has left its notes. Read each one: which picture is it about?'),
    after: V('Giấy nhớ nào cũng có chỗ của nó rồi!', 'Every note has found its place!'),
    notices: [
      { line: 'rv_s91_trip', words: ['计划'], need: 'trip', meant: LINE_A.trip, said: V('Đúng: đi chơi thì phải có kế hoạch! Mẩu tiếp theo.', 'Right: a journey needs a plan! Next note.') },
      { line: 'rv_s91_goal', words: ['目标'], need: 'goal', meant: LINE_A.goal, said: V('Đúng: bắn trúng đích! Mẩu tiếp theo.', 'Right: he hit the mark! Next note.') },
      { line: 'rv_s91_four', words: ['组'], need: 'four', meant: LINE_A.four, said: V('Đúng: bốn tổ, bốn màu! Còn một mẩu.', 'Right: four groups, four colours! One left.') },
      { line: 'rv_s91_aim', words: ['目的'], need: 'aim', meant: LINE_A.aim, said: V('', '') },
    ],
  })),
  rv_s91a_hear2: inside(heard(RUI, hearFour({
    row: SPOTS_A, calls: SPOT_CALLS_A, next: 'rv_s91a_say', name: () => RUI, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Tiểu Thụy đọc lại biên bản cho cả phòng. Nghe rồi tới đúng hình!', 'Rui reads the minutes back to the hall. Listen, and go to the right picture!'),
    after: V('Bốn câu biên bản, không sót câu nào.', 'Four lines of the minutes, and not one was lost.'),
  }))),
  rv_s91a_say: inside(counted(() => { turnA = 0; }, errands(beside(askA), {
    who: 'wukong', words: ['组', '任务', '写', '目标', '大家', '回答', '明天', '活动', '安排'], whole: true, next: 'rv_s91a_ink2',
    after: V('Việc đã giao, đích đã nói, ngày mai đã xếp.', 'The work is given out, the goal is named, and tomorrow is arranged.'), rounds: ASKS_A,
  }))),
  rv_s91a_ink2: inside(mend({
    who: 'tripitaka', words: ['计划', '目标', '目的', '任务'], hide: true, next: 'rv_s91a_jobs',
    get only() { return { 划: PARTS.划, 标: PARTS.标, 的: PARTS.的 }; },
    holes: [
      { hz: '计划', at: 1, caption: V('kế hoạch', 'a plan'), line: '计划' },
      { hz: '目标', at: 1, caption: V('mục tiêu', 'a goal'), line: '目标' },
      { hz: '目的', at: 1, caption: V('mục đích', 'the purpose'), line: '目的' },
      { hz: '任务', at: 1, caption: V('nhiệm vụ', 'a task'), line: '任务' },
    ],
    say: i => [V('Viết biển bàn từ trí nhớ! “KẾ HOẠCH”: chữ cuối, 划.', 'Write the signs from memory! “A PLAN”: the last character, 划.'), V('“MỤC TIÊU”: chữ cuối, 标.', '“A GOAL”: the last character, 标.'), V('“MỤC ĐÍCH”: chữ cuối, 的.', '“THE PURPOSE”: the last character, 的.'), V('“NHIỆM VỤ”: chữ cuối, 务.', '“A TASK”: the last character, 务.')][i],
    after: V('Biển bàn đủ chữ. Giờ giao việc cho từng tổ!', 'The signs are whole. Now give every group its job!'),
  })),
  rv_s91a_jobs: inside(heard(CHAIR, filling(TEAMS, JOBS, {
    label: V('Nghe rồi tìm đúng tổ', 'Listen and find the group'), words: ['任务', '安排', '小组'], next: 'rv_s91a_goal', button: V('Giao cho tổ này', 'Give it to them'), slip: 'hywheels',
    say: V('Bốn tổ ngồi chờ. Nghe xem việc này của tổ nào, rồi giao tận tay!', 'Four groups sit and wait. Listen for whose job it is, and hand it over!'),
    oops: V('Giao nhầm, cái bàn mọc bánh xe chạy vòng vòng. Nghe lại nhé.', 'The wrong group, and the table grows wheels and runs in circles. Listen again.'), after: V('Ba việc, ba tổ, còn tổ ba rót trà cho cả phòng!', 'Three jobs for three groups, and group three pours the tea!'),
  }))),
  rv_s91a_goal: inside(goal()),
  rv_s91a_pig: inside(readable(lies({
    words: ['小组', '目标', '安排', '计划'], next: 'rv_s91a_end',
    say: V('Bát Giới đọc biên bản họp. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy reads out the minutes. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới xin lập tổ năm: tổ ăn thử. Cả phòng bỏ phiếu chống.', 'Pigsy asks for a fifth group, to taste things. The hall votes against it.'),
    rounds: [
      { line: lineOf('rv_s91_goal'), honest: false, words: ['目标'], no: V('Đây là va li với bản đồ đi biển, chưa ai tới đích nào cả!', 'That is a suitcase and a map to the sea, and nobody has reached anything yet!'), scene: () => show('hytrip', 1.4, .1, .95) },
      { line: lineOf('rv_s91_plan'), honest: true, words: ['安排'], no: V('Trang 明天 kín giờ, việc nào cũng đánh dấu: 安排好了 nói đúng!', 'The page for 明天 is full, and everything is ticked: 安排好了 is true!'), scene: () => show('hyplan', 1.4, .1, .95) },
      { line: lineOf('rv_s91_team'), honest: true, words: ['小组'], no: V('Thầy giáo và bốn bạn với sách: 学习小组 nói đúng!', 'A teacher and four pupils with books: 学习小组 is true!'), scene: () => show('hyteam', 1.4, .1, .95) },
      { line: lineOf('rv_s91_trip'), honest: false, words: ['计划'], no: V('Đây là bia với mũi tên, đâu có chuyến đi nào!', 'That is a target with an arrow in it, and no journey at all!'), scene: () => show('hygoal', 1.4, .1, .95) },
    ],
  }))),
  rv_s91a_end: inside({
    who: 'wukong', read: true, apart: true, next: 'rv_s91b_intro', watch: () => ROOM, card: () => wonCard(COUNCIL_A, g),
    enter: () => { show('hyrowfit', -2.3, -3.2, 1); chair(-.1, -2.7, { r: .2, mood: 'cheer' }); rui(1.8, -2.6, { r: -.4, mood: 'cheer' }); place(4.9, .6); tomorrow(...COUNCIL_A); sfx.win(); },
    say: V('任务都安排好了: việc đã giao xong. Nhưng ba bàn mới có ba kế hoạch, chưa có một. Nghỉ ở đây hay đi tiếp?', '任务都安排好了: the work is all given out. But three tables still have three plans, and not one. Rest here, or go on?'),
  }),
};

// ---- Chapter 91B: Mention or propose --------------------------------------------------------------------------------------------------------
const FOUR_B: Row = {
  family: one(0, 'hyfamily', 'Cả nhà ngồi quanh bàn dưới mái nhà: 和家人商量.', 'A family round the table, under their own roof: 和家人商量.', .9),
  propose: one(1, 'hypropose', 'Giữa cuộc họp, một người giơ tay, đèn sáng: 在会上提出意见.', 'In a meeting somebody raises a hand, and a lamp lights up: 在会上提出意见.', .9),
  debate: one(2, 'hydebate', 'Tờ lịch 下周 và mọi người cùng nói: 讨论下周的计划.', 'A calendar that says 下周, and everybody talks: 讨论下周的计划.', .9),
  advice: one(3, 'hyadvice', '谢谢! Một người nhận tờ giấy có bóng đèn: 谢谢你的建议.', '谢谢! Somebody is given a sheet with a lamp on it: 谢谢你的建议.', .9),
};
const LINE_B = {
  propose: V('他在会上提出了好意见: anh ấy NÊU RA.', '他在会上提出了好意见: he PUT FORWARD an idea.'),
  advice: V('谢谢你给我提出的建议: cảm ơn lời ĐỀ NGHỊ.', '谢谢你给我提出的建议: thanks for the SUGGESTION.'),
  family: V('这件事我需要和家人商量一下: BÀN với gia đình.', '这件事我需要和家人商量一下: TALK IT OVER at home.'),
  debate: V('大家正在讨论下周的计划: đang THẢO LUẬN.', '大家正在讨论下周的计划: they are DISCUSSING.'),
  talk: V('经理想和你谈一下工作: NÓI CHUYỆN công việc.', '经理想和你谈一下工作: to TALK about work.'),
  mention: V('老师刚才提到了那本书: vừa NHẮC ĐẾN cuốn sách.', '老师刚才提到了那本书: he MENTIONED the book.'),
  carry: V('她手里提着一个大包: tay XÁCH túi to.', '她手里提着一个大包: she CARRIES a big bag.'),
};
const CALLS_B: Call[] = [
  { need: 'debate', words: ['讨论'], short: 'rv_s91_debate', full: 'rv_s91_debate_not', meant: LINE_B.debate },
  { need: 'advice', words: ['建议'], short: 'rv_s91_advice', full: 'rv_s91_advice_not', meant: LINE_B.advice },
  { need: 'family', words: ['商量'], short: 'rv_s91_family', full: 'rv_s91_family_not', meant: LINE_B.family },
  { need: 'propose', words: ['提出'], short: 'rv_s91_propose', full: 'rv_s91_propose_not', meant: LINE_B.propose },
];
const SPOTS_B: Row = {
  carry: one(0, 'hycarry', 'Một người xách cái túi to bằng nửa người: 提着一个大包.', 'Somebody carries a bag half as big as she is: 提着一个大包.', .9),
  mention: one(1, 'hymention', 'Thầy giáo nói tới một cuốn sách đỏ: 提到了那本书.', 'A teacher speaks of a red book: 提到了那本书.', .9),
  spare: spare(2),
  talk: one(3, 'hytalk', 'Giám đốc và nhân viên, cặp công việc trên bàn: 谈一下工作.', 'The manager and a worker, with a briefcase on the desk: 谈一下工作.', .9),
};
const SPOT_CALLS_B: Call[] = [
  { need: 'mention', words: ['提到'], short: 'rv_s91_mention', full: 'rv_s91_mention_not', meant: LINE_B.mention },
  { need: 'talk', words: ['谈'], short: 'rv_s91_talk', full: 'rv_s91_talk_not', meant: LINE_B.talk },
  { need: 'carry', words: ['提'], short: 'rv_s91_carry', full: 'rv_s91_carry_not', meant: LINE_B.carry },
];

let turnB = 0;
const GOOD_B: readonly Thing[] = ['hypropose', 'hyfamily', 'hymention'];
const askB = (): void => { rui(-3.6, .2, { r: .4, mood: turnB === 0 ? 'wave' : '' }); show(GOOD_B[turnB] ?? 'hymention', 3.6, -.3, .7); };
const doB = acts(rui, () => turnB, GOOD_B);
const actB = (_: string[], right: boolean): void => { doB(right); if (right) turnB++; };
const ASKS_B: Errand[] = [
  { slots: [['我想', '我的鱼想'], ['提出', '洗干净'], ['一个建议', '一个西瓜']], want: ['我想', '提出', '一个建议'], about: ['想', '提出', '建议'], line: lineOf('rv_s91_ask_propose'), does: actB,
    say: V('Giơ tay xin nói: TÔI MUỐN NÊU RA MỘT ĐỀ NGHỊ.', 'Raise your hand and say: I WANT TO PUT FORWARD A SUGGESTION.'), said: V('Đúng! Cả phòng quay lại nghe. Đừng vội quyết nhé.', 'Right! The whole hall turns to listen. Do not rush to decide, though.'),
    gag: got => told(got.join(''), `${{ 我想: 'Tôi', 我的鱼想: 'Con cá của tôi' }[got[0]]} muốn ${{ 提出: 'nêu ra', 洗干净: 'rửa sạch' }[got[1]]} ${{ 一个建议: 'một đề nghị', 一个西瓜: 'một quả dưa hấu' }[got[2]]}.`, `${{ 我想: 'I want', 我的鱼想: 'My fish wants' }[got[0]]} to ${{ 提出: 'put forward', 洗干净: 'wash' }[got[1]]} a ${{ 一个建议: 'suggestion', 一个西瓜: 'watermelon' }[got[2]]}.`, [
      V('Con cá há miệng, nhả ra đúng ba cái bong bóng. TÔI MUỐN là 我想.', 'The fish opens its mouth and lets out three bubbles. I WANT is 我想.'), V('Lời đề nghị được giặt rồi đem phơi. NÊU RA là 提出.', 'The suggestion is washed and hung out to dry. To PUT FORWARD is 提出.'), V('Quả dưa lăn dọc bàn, Bát Giới giơ cả hai tay. ĐỀ NGHỊ là 建议.', 'The melon rolls down the table, and Pigsy raises both hands. A SUGGESTION is 建议.')], got, ['我想', '提出', '一个建议']) },
  { slots: [['这件事，', '这碗汤，'], ['我们先', '小鸟先'], ['商量一下', '睡一下']], want: ['这件事，', '我们先', '商量一下'], about: ['事', '先', '商量'], line: lineOf('rv_s91_ask_talk'), does: actB,
    say: V('Có người đòi chốt ngay. Nói: VIỆC NÀY, CHÚNG TA BÀN MỘT CHÚT TRƯỚC.', 'Somebody wants to settle it at once. Say: LET US TALK THIS MATTER OVER FIRST.'), said: V('Đúng! Con dấu 决定 được cất vào ngăn kéo. Còn một câu.', 'Right! The stamp that says 决定 goes back in the drawer. One more.'),
    gag: got => told(got.join(''), `${{ '这件事，': 'Việc này', '这碗汤，': 'Bát canh này' }[got[0]]}, ${{ 我们先: 'chúng ta', 小鸟先: 'chim nhỏ' }[got[1]]} ${{ 商量一下: 'bàn một chút trước', 睡一下: 'ngủ một chút trước' }[got[2]]}.`, `${{ '这件事，': 'On this matter', '这碗汤，': 'On this bowl of soup' }[got[0]]}, ${{ 我们先: 'let us', 小鸟先: 'let the birds' }[got[1]]} ${{ 商量一下: 'talk it over', 睡一下: 'sleep a little' }[got[2]]} first.`, [
      V('Bàn tới bàn lui, bát canh nguội ngắt. VIỆC NÀY là 这件事.', 'They talk and talk, and the soup goes cold. THIS MATTER is 这件事.'), V('Bầy chim ríu rít cả buổi, chẳng ai hiểu gì. CHÚNG TA là 我们.', 'The birds twitter all morning, and nobody understands. WE is 我们.'), V('Cả phòng ngáy, chỉ Tiểu Thụy còn ghi chép. BÀN BẠC là 商量.', 'The whole hall snores, and only Rui takes notes. To TALK IT OVER is 商量.')], got, ['这件事，', '我们先', '商量一下']) },
  { slots: [['刚才他', '刚才门'], ['提到了', '吃掉了'], ['去年的办法', '去年的饺子']], want: ['刚才他', '提到了', '去年的办法'], about: ['刚才', '提到', '办法'], line: lineOf('rv_s91_ask_mention'), does: actB,
    say: V('Ghi cho đúng biên bản: VỪA RỒI ANH ẤY NHẮC ĐẾN CÁCH CỦA NĂM NGOÁI.', 'Put it in the minutes: JUST NOW HE MENTIONED THE WAY WE DID IT LAST YEAR.'),
    gag: got => told(got.join(''), `Vừa rồi ${{ 刚才他: 'anh ấy', 刚才门: 'cánh cửa' }[got[0]]} ${{ 提到了: 'nhắc đến', 吃掉了: 'ăn mất' }[got[1]]} ${{ 去年的办法: 'cách của năm ngoái', 去年的饺子: 'sủi cảo năm ngoái' }[got[2]]}.`, `Just now ${{ 刚才他: 'he', 刚才门: 'the door' }[got[0]]} ${{ 提到了: 'mentioned', 吃掉了: 'ate up' }[got[1]]} last year’s ${{ 去年的办法: 'method', 去年的饺子: 'dumplings' }[got[2]]}.`, [
      V('Cánh cửa kẽo kẹt một tiếng rồi thôi. ANH ẤY là 他.', 'The door creaks once, and has no more to say. HE is 他.'), V('Trang sổ năm ngoái thủng một lỗ to bằng cái miệng. NHẮC ĐẾN là 提到.', 'Last year’s page has a hole the size of a mouth. To MENTION is 提到.'), V('Bát Giới mở tủ đi tìm, đóng lại ngay, mặt xanh lè. CÁCH là 办法.', 'Pigsy opens the cupboard to look, and shuts it again, quite green. A WAY is 办法.')], got, ['刚才他', '提到了', '去年的办法']) },
];

/** Lines of the minutes, with one word gone. */
const GAPS_B: Scene[] = [
  { strip: 'hyfamily', start: '这件事我需要和家人□一下。', want: '商量', signs: ['任务', '目标', '商量'], line: 'rv_s91_family', words: ['商量'], about: V('Cả nhà ngồi quanh bàn.', 'The whole family sits round the table.'), said: V('Đúng: BÀN với nhau đã! Dòng tiếp theo.', 'Right: they TALK it over! Next line.'),
    oops: { 任务: ['hytask', V('任务 là nhiệm vụ, một việc để làm. Đâu có “nhiệm vụ một chút” với cả nhà!', '任务 is a task, a thing to be done. You cannot “task” with your family!')], 目标: ['hygoal', V('目标 là mục tiêu. Đừng lấy cả nhà ra làm bia bắn!', '目标 is a goal, a target. Do not aim at your family!')] } },
  { strip: 'hycarry', start: '她手里□着一个大包。', want: '提', signs: ['讨论', '提', '安排'], line: 'rv_s91_carry', words: ['提'], about: V('Tay cầm quai túi, túi nặng trĩu.', 'A hand on the strap, and a heavy bag.'), said: V('Đúng: XÁCH túi! Dòng tiếp theo.', 'Right: she CARRIES it! Next line.'),
    oops: { 讨论: ['hydebate', V('讨论 là thảo luận. Cái túi không cãi lại được câu nào!', '讨论 is to discuss. The bag has nothing to say for itself!')], 安排: ['hyplan', V('安排 là sắp xếp giờ giấc. Túi thì phải dùng tay mà cầm!', '安排 is to arrange times and jobs. A bag wants a hand!')] } },
  { strip: 'hymention', start: '老师刚才□了那本书。', want: '提到', signs: ['提到', '目的', '小组'], line: 'rv_s91_mention', words: ['提到'], about: V('Cuốn sách hiện ra trong lời thầy.', 'The book appears in what the teacher says.'), said: V('Đúng: thầy NHẮC ĐẾN nó! Dòng cuối.', 'Right: he MENTIONED it! Last line.'),
    oops: { 目的: ['hyaim', V('目的 là mục đích. Nó không phải việc mà thầy vừa làm!', '目的 is a purpose. It is nothing that a teacher does!')], 小组: ['hyteam', V('小组 là nhóm người. Cuốn sách ngồi một mình, có nhóm nào đâu!', '小组 is a group of people. The book is all by itself!')] } },
  { strip: 'hytalk', start: '经理想和你□一下工作。', want: '谈', signs: ['目标', '谈', '小组'], line: 'rv_s91_talk', words: ['谈'], about: V('Hai người, một cái bàn, một cặp công việc.', 'Two people, one desk and a briefcase.'), said: V('', ''),
    oops: { 目标: ['hygoal', V('目标 là mục tiêu. Giám đốc cầm cung tên thì ai dám vào phòng!', '目标 is a goal. Who would go in to a manager with a bow and arrow!')], 小组: ['hyteam', V('小组 là nhóm. Ở đây chỉ có hai người, và một cái cặp!', '小组 is a group. There are only two people here, and a briefcase!')] } },
];

/** What was mentioned stays off the board, and a proposal is not a decision. Then the two change places in the sentence. */
const sift = (): Step => looking([
  { line: 'rv_s91_sift_letter', want: 'letter', found: 'rv_s91_sifted', things: [['letter', 'hypropletter'], ['phone', 'hypropphone'], ['stamped', 'hydoneletter']],
    say: V('Người chủ trì nhắc một cách cũ rồi đề nghị một cách mới. Tờ nào được lên bảng kế hoạch?', 'The chair mentions an old way, and proposes a new one. Which sheet goes on the planning board?'),
    no: { phone: V('Gọi điện là chuyện năm ngoái, chỉ 提到 thôi. Năm nay người ấy 建议 cách khác!', 'Phoning was last year, and only 提到. This year the chair 建议 another way!'), stamped: V('Con dấu này ghi 决定, mà đã ai quyết gì đâu! Đây mới là lời 建议.', 'The stamp says 决定, and nobody has decided a thing! It is only a 建议.') },
    said: V('Đúng! Nghe lượt nữa: lần này lời đề nghị nói TRƯỚC.', 'Right! Once more, and this time the proposal comes FIRST.') },
  { line: 'rv_s91_sift_door', want: 'visit', found: 'rv_s91_sifted_too', things: [['stamped', 'hydonevisit'], ['visit', 'hypropvisit'], ['letter', 'hypropletter']],
    say: V('Thứ tự đảo rồi, coi chừng. Tờ nào là lời đề nghị MỚI?', 'The order is turned round, so take care. Which sheet is the NEW proposal?'),
    no: { stamped: V('Đúng cách rồi, nhưng có dấu 决定. Đề nghị thì chưa phải quyết định!', 'That is the right way, but it is stamped 决定. A suggestion is not a decision!'), letter: V('Viết thư thì 刚才已经提到了: nhắc lại thôi, không phải đề nghị mới!', 'Letters? 刚才已经提到了: that was only mentioned again, and is not the new proposal!') } },
], { name: () => CHAIR, label: V('Đâu là lời đề nghị?', 'Which one is proposed?'), button: V('Lên bảng', 'Pin this one'), next: 'rv_s91b_pig', slip: 'hywheels', glad: cheer,
  after: V('提到 là nhắc lại, 建议 là đề nghị, còn 决定 thì phải chờ cả ba bàn.', 'To 提到 is to mention, to 建议 is to propose, and a 决定 must wait for all three tables.') });

const TWO: Record<string, Step> = {
  rv_s91b_intro: inside(halves(tell({
    who: 'villager', name: () => CHAIR, line: () => 'rv_s91_first', next: 'rv_s91b_teach1', watch: ROOM,
    enter: () => { fresh(); show('hydebate', -2.3, -3.2, 1); chair(.1, -2.6, { r: -.2, mood: 'wave' }); rui(1.8, -2.6, { r: -.4 }); place(4.9, .7); },
    text: () => V('Ba bàn cùng nói một lúc: cách cũ, cách mới, cả tiếng ngáy. Tiểu Thụy hỏi: câu nào là đề nghị thật?', 'Three tables talk at once: old ways, new ways, and one snore. Rui asks which of it was really a proposal.'),
  }))),
  rv_s91b_teach1: inside(teach({
    who: 'sandy', next: 'rv_s91b_signs',
    list: [
      { ch: '出', word: '提出', say: V('Hai ngọn núi chồng lên nhau, như mầm chui khỏi đất: 出, ra. 提 đưa lên + 出: NÊU RA!', 'Like a shoot that pushes out of the ground: 出, out. 提, to raise, + 出: to PUT FORWARD!'), does: alone('hypropose') },
      { ch: '议', word: '建议', only: PARTS.议, say: V('讠 lời nói có sẵn. Viết 义 bên phải: 议, bàn. 建 dựng + 议: ĐỀ NGHỊ!', '讠, words, is there. Write 义 on the right: 议, to discuss. 建, to set up, + 议: a SUGGESTION!'), does: alone('hyadvice') },
      { ch: '量', word: '商量', only: PARTS.量, say: V('Phần trên có sẵn. Viết 里 ở dưới: 量, cân đo. 商 bàn + 量: BÀN BẠC!', 'The top is there. Write 里 below: 量, to measure. 商, to consult, + 量: to TALK IT OVER!'), does: alone('hyfamily') },
      { ch: '论', word: '讨论', only: PARTS.论, say: V('讠 lời nói có sẵn. Viết 仑 bên phải: 论, bàn luận. 讨 tìm + 论: THẢO LUẬN!', '讠, words, is there. Write 仑 on the right: 论, to argue a point. 讨, to seek, + 论: to DISCUSS!'), does: alone('hydebate') },
    ],
    after: V('提出 một 建议, rồi cả nhà 商量, cả phòng 讨论.', '提出 a 建议, then 商量 at home and 讨论 in the hall.'),
  })),
  rv_s91b_signs: inside(impostor({
    who: 'sandy', words: ['提出', '建议', '商量', '讨论', '污染', '节约', '地球'], next: 'rv_s91b_hear1',
    say: V('Bát Giới ghi biên bản lúc buồn ngủ, mỗi lượt sai một nhãn. Cái nào?', 'Pigsy took the minutes half asleep, and each time one label is wrong. Which one?'),
    after: V('Biên bản sửa xong. Giờ nghe nhé!', 'The minutes are put right. Now listen!'),
    rounds: [
      { said: V('Đúng! Ngồi lại với gia đình là 商量. Thêm lượt nữa.', 'Right! Sitting down with the family: 商量. Once more.'), stands: [
        { hz: '污染', under: thing('hyfamily', .9), lies: true, truth: '商量', words: ['污染', '商量'] },
        { hz: '提出', under: thing('hypropose', .9), no: V('Giơ tay giữa cuộc họp: 提出 đúng rồi.', 'A hand goes up in the meeting: 提出 is right.'), words: ['提出'] },
        { hz: '讨论', under: thing('hydebate', .9), no: V('Ai cũng đang nói về 下周: 讨论 đúng rồi.', 'Everybody talks about 下周: 讨论 is right.'), words: ['讨论'] },
      ] },
      { said: V('Đúng! Tờ giấy có bóng đèn là 建议. Lượt cuối.', 'Right! The sheet with the lamp on it is a 建议. Last one.'), stands: [
        { hz: '商量', under: thing('hyfamily', .9), no: V('Cả nhà quanh một bàn: 商量 đúng rồi.', 'A family round one table: 商量 is right.'), words: ['商量'] },
        { hz: '讨论', under: thing('hydebate', .9), no: V('Bốn người, hai bong bóng lời: 讨论 đúng rồi.', 'Four people, all with something to say: 讨论 is right.'), words: ['讨论'] },
        { hz: '节约', under: thing('hyadvice', .9), lies: true, truth: '建议', words: ['节约', '建议'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '建议', under: thing('hyadvice', .9), no: V('谢谢 vì một ý hay: 建议 đúng rồi.', '谢谢 for a good thought: 建议 is right.'), words: ['建议'] },
        { hz: '地球', under: thing('hydebate', .9), lies: true, truth: '讨论', words: ['地球', '讨论'] },
        { hz: '商量', under: thing('hyfamily', .9), no: V('Hỏi ý người nhà: 商量 đúng rồi.', 'Asking the family: 商量 is right.'), words: ['商量'] },
      ] },
    ],
  })),
  rv_s91b_hear1: inside(heard(CHAIR, hearFour({
    row: FOUR_B, calls: CALLS_B, next: 'rv_s91b_ink1', name: () => CHAIR, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Tiếng nói từ bốn góc phòng. Nghe rồi tới đúng hình!', 'Voices come from the four corners of the hall. Listen, and go to the right picture!'),
    after: V('Bốn giọng nói, bạn không lẫn giọng nào!', 'Four voices, and you mixed up none of them!'),
  }))),
  rv_s91b_ink1: inside(mend({
    who: 'tripitaka', words: ['提出', '建议', '商量', '讨论'], trace: true, hide: true, next: 'rv_s91b_teach2',
    get only() { return { 议: PARTS.议, 量: PARTS.量, 论: PARTS.论 }; },
    holes: [
      { hz: '提出', at: 1, caption: V('nêu ra', 'to put forward'), line: '提出' },
      { hz: '建议', at: 1, caption: V('đề nghị', 'a suggestion'), line: '建议' },
      { hz: '商量', at: 1, caption: V('bàn bạc', 'to talk it over'), line: '商量' },
      { hz: '讨论', at: 1, caption: V('thảo luận', 'to discuss'), line: '讨论' },
    ],
    say: i => [V('Cục tẩy của Bát Giới xoá quá tay! “NÊU RA”: chữ cuối, 出.', 'Pigsy’s eraser went too far! “TO PUT FORWARD”: the last character, 出.'), V('“ĐỀ NGHỊ”: chữ cuối, 议.', '“A SUGGESTION”: the last character, 议.'), V('“BÀN BẠC”: chữ cuối, 量.', '“TO TALK IT OVER”: the last character, 量.'), V('“THẢO LUẬN”: chữ cuối, 论.', '“TO DISCUSS”: the last character, 论.')][i],
    after: V('Chữ đã về. Nhưng ai chỉ nói chuyện, ai chỉ nhắc qua?', 'The words are back. But who was only talking, and who only mentioned something?'),
  })),
  rv_s91b_teach2: inside(teach({
    who: 'tripitaka', next: 'rv_s91b_read',
    list: [
      { ch: '谈', word: '谈', only: PARTS.谈, say: V('讠 lời nói có sẵn. Viết 炎, hai ngọn lửa, bên phải: 谈, NÓI CHUYỆN bên bếp!', '讠, words, is there. Write 炎, two fires, on the right: 谈, to TALK by the fire!'), does: alone('hytalk') },
      { ch: '提', word: '提', only: PARTS.提, say: V('扌 bàn tay có sẵn. Viết 是 bên phải: 提, XÁCH lên. Nhắc một chuyện cũng là 提!', '扌, a hand, is there. Write 是 on the right: 提, to CARRY. To raise a matter is 提 too!'), does: alone('hycarry') },
      { ch: '到', word: '提到', only: PARTS.到, say: V('至 có sẵn. Viết 刂 bên phải: 到, tới nơi. 提 + 到: NHẮC ĐẾN!', '至 is there. Write 刂 on the right: 到, to reach. 提 + 到: to MENTION!'), does: alone('hymention') },
    ],
    after: V('提 cái túi bằng tay, 提到 cuốn sách bằng lời.', 'You 提 a bag with your hand, and 提到 a book with words.'),
  })),
  rv_s91b_read: inside(readTo({
    who: 'sandy', name: V('Mảnh giấy rơi dưới bàn', 'Notes under the table'), label: GO, button: HERE, words: ['谈', '提到', '提'], row: SPOTS_B, next: 'rv_s91b_hear2',
    say: V('Ba mảnh giấy rơi dưới gầm bàn. Đọc từng mảnh: nó nói về hình nào?', 'Three notes have dropped under the table. Read each one: which picture is it about?'),
    after: V('Ba mảnh giấy về đúng chỗ rồi!', 'All three notes are in their places!'),
    notices: [
      { line: 'rv_s91_carry', words: ['提'], need: 'carry', meant: LINE_B.carry, said: V('Đúng: xách túi to! Mảnh tiếp theo.', 'Right: a big bag in one hand! Next note.') },
      { line: 'rv_s91_mention', words: ['提到'], need: 'mention', meant: LINE_B.mention, said: V('Đúng: nhắc tới cuốn sách! Còn một mảnh.', 'Right: he spoke of the book! One left.') },
      { line: 'rv_s91_talk', words: ['谈'], need: 'talk', meant: LINE_B.talk, said: V('', '') },
    ],
  })),
  rv_s91b_hear2: inside(heard(RUI, hearFour({
    row: SPOTS_B, calls: SPOT_CALLS_B, next: 'rv_s91b_say', name: () => RUI, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Tiểu Thụy đọc lại điều nghe được. Nghe rồi tới đúng hình!', 'Rui reads back what was overheard. Listen, and go to the right picture!'),
    after: V('Tiểu Thụy đánh dấu từng câu: ai nói gì, nói để làm gì.', 'Rui marks every line: who said it, and what for.'),
  }))),
  rv_s91b_say: inside(counted(() => { turnB = 0; }, errands(beside(askB), {
    who: 'wukong', words: ['想', '提出', '建议', '事', '先', '商量', '刚才', '提到', '办法'], whole: true, next: 'rv_s91b_ink2',
    after: V('Đã đề nghị, đã xin bàn trước, đã ghi đúng điều được nhắc.', 'You have proposed, asked to talk first, and noted what was only mentioned.'), rounds: ASKS_B,
  }))),
  rv_s91b_ink2: inside(mend({
    who: 'tripitaka', words: ['谈', '提', '提到', '讨论'], hide: true, next: 'rv_s91b_gaps',
    get only() { return { 谈: PARTS.谈, 提: PARTS.提, 到: PARTS.到, 讨: PARTS.讨 }; },
    holes: [
      { hz: '谈', at: 0, caption: V('nói chuyện', 'to talk'), line: '谈' },
      { hz: '提', at: 0, caption: V('xách', 'to carry by hand'), line: '提' },
      { hz: '提到', at: 1, caption: V('nhắc đến', 'to mention'), line: '提到' },
      { hz: '讨论', at: 0, caption: V('thảo luận', 'to discuss'), line: '讨论' },
    ],
    say: i => [V('Chép biên bản từ trí nhớ! “NÓI CHUYỆN”, một chữ: 谈.', 'Copy the minutes from memory! “TO TALK”, one character: 谈.'), V('“XÁCH”, một chữ: 提.', '“TO CARRY”, one character: 提.'), V('“NHẮC ĐẾN”: chữ cuối, 到.', '“TO MENTION”: the last character, 到.'), V('“THẢO LUẬN”: chữ đầu, 讨.', '“TO DISCUSS”: the first character, 讨.')][i],
    after: V('Chép xong. Mấy dòng Bát Giới ghi vẫn còn thủng.', 'All copied. But the lines that Pigsy wrote still have holes.'),
  })),
  rv_s91b_gaps: inside(finishing(GAPS_B, {
    who: 'sandy', name: () => V('Biên bản bị thủng', 'Minutes with holes'), label: V('Chữ nào còn thiếu?', 'Which word is missing?'), words: ['商量', '提', '提到', '谈'], next: 'rv_s91b_sift', ask: V('Chọn chữ còn thiếu!', 'Choose the missing word!'), size: .95, from: .45,
    after: V('Biên bản liền lại. Giờ lọc ra lời đề nghị thật!', 'The minutes are whole. Now sift out the real proposal!'),
  })),
  rv_s91b_sift: inside(sift()),
  rv_s91b_pig: inside(readable(lies({
    words: ['讨论', '谈', '提', '建议'], next: 'rv_s91b_end',
    say: V('Bát Giới tường thuật cuộc họp. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy reports on the meeting. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới 建议 nghỉ ăn trưa. Đó là đề nghị duy nhất được vỗ tay.', 'Pigsy 建议 a break for lunch. It is the only proposal that gets applause.'),
    rounds: [
      { line: lineOf('rv_s91_carry'), honest: true, words: ['提'], no: V('Tay nắm quai, túi to bằng nửa người: 提着大包 nói đúng!', 'A hand on the strap of a huge bag: 提着大包 is true!'), scene: () => show('hycarry', 1.4, .1, .95) },
      { line: lineOf('rv_s91_debate'), honest: false, words: ['讨论'], no: V('Đây là một người nhận tờ góp ý và nói 谢谢, không ai bàn chuyện 下周!', 'That is one person giving another a sheet, and a 谢谢. Nobody talks about 下周!'), scene: () => show('hyadvice', 1.4, .1, .95) },
      { line: lineOf('rv_s91_advice'), honest: false, words: ['建议'], no: V('Đây là giám đốc và nhân viên nói chuyện, đâu có tờ góp ý nào!', 'That is a manager and a worker at a desk, with no suggestion in sight!'), scene: () => show('hytalk', 1.4, .1, .95) },
      { line: lineOf('rv_s91_talk'), honest: true, words: ['谈'], no: V('Hai người, một bàn, một cặp công việc: 谈工作 nói đúng!', 'Two people, a desk and a briefcase: 谈工作 is true!'), scene: () => show('hytalk', 1.4, .1, .95) },
    ],
  }))),
  rv_s91b_end: inside({
    who: 'wukong', read: true, apart: true, next: 'rv_s91c_intro', watch: () => ROOM, card: () => wonCard(COUNCIL_B, g),
    enter: () => { show('hypropvisit', -2.3, -3.2, 1); chair(-.1, -2.7, { r: .2, mood: 'cheer' }); rui(1.8, -2.6, { r: -.4, mood: 'cheer' }); place(4.9, .6); tomorrow(...COUNCIL_B); sfx.win(); },
    say: V('建议找到了: đã lọc ra lời đề nghị. Nhưng đề nghị chưa phải quyết định, ba bàn còn phải gật đầu. Nghỉ ở đây hay đi tiếp?', '建议找到了: the proposals are found. But a proposal is no decision, and three tables must still agree. Rest here, or go on?'),
  }),
};

// ---- Chapter 91C: Build a shared plan -------------------------------------------------------------------------------------------------------
const FOUR_C: Row = {
  spare: spare(0),
  weigh: one(1, 'hyweigh', 'Một người chống cằm bên đồng hồ: 需要时间考虑.', 'Somebody with chin in hand, beside a clock: 需要时间考虑.', .9),
  opinion: one(2, 'hyopinion', 'Giơ tay nói thẳng một câu có dấu chấm than: 有意见直接提出来.', 'A raised hand and plain words with an exclamation mark: 有意见直接提出来.', .9),
  idea: one(3, 'hyidea', 'Bóng đèn trong đám mây ý nghĩ, một ngón cái giơ lên: 想法很好.', 'A lamp in a cloud of thought, and a thumb up: 想法很好.', .9),
};
const LINE_C = {
  opinion: V('如果你有什么意见，可以直接提出来: Ý KIẾN.', '如果你有什么意见，可以直接提出来: an OPINION.'),
  idea: V('我觉得你的想法很好: Ý TƯỞNG rất hay.', '我觉得你的想法很好: a good IDEA.'),
  weigh: V('我需要时间再考虑一下: CÂN NHẮC thêm.', '我需要时间再考虑一下: to THINK IT OVER.'),
  climb: V('去爬山真是个好主意: SÁNG KIẾN hay.', '去爬山真是个好主意: a good IDEA.'),
  sport: V('他每天都积极参加体育锻炼: TÍCH CỰC tập.', '他每天都积极参加体育锻炼: ACTIVE every day.'),
  together: V('经过大家的共同努力，我们成功了: CÙNG NHAU.', '经过大家的共同努力，我们成功了: TOGETHER.'),
};
const CALLS_C: Call[] = [
  { need: 'idea', words: ['想法'], short: 'rv_s91_idea', full: 'rv_s91_idea_not', meant: LINE_C.idea },
  { need: 'weigh', words: ['考虑'], short: 'rv_s91_weigh', full: 'rv_s91_weigh_not', meant: LINE_C.weigh },
  { need: 'opinion', words: ['意见'], short: 'rv_s91_opinion', full: 'rv_s91_opinion_not', meant: LINE_C.opinion },
];
const SPOTS_C: Row = {
  sport: one(0, 'hysport', 'Mặt trời vừa lên, một người đã chạy trên đường đua: 积极参加体育锻炼.', 'The sun is up, and somebody is already on the track: 积极参加体育锻炼.', .9),
  climb: one(1, 'hyclimb', 'Hai người leo lên đỉnh núi có cờ: 去爬山.', 'Two people climb towards a flag on a mountain: 去爬山.', .9),
  together: one(2, 'hytogether', 'Bốn người cùng nâng một chiếc cúp: 共同努力.', 'Four people lift one cup: 共同努力.', .9),
  spare: spare(3),
};
const SPOT_CALLS_C: Call[] = [
  { need: 'together', words: ['共同'], short: 'rv_s91_together', full: 'rv_s91_together_not', meant: LINE_C.together },
  { need: 'sport', words: ['积极'], short: 'rv_s91_sport', full: 'rv_s91_sport_not', meant: LINE_C.sport },
  { need: 'climb', words: ['主意'], short: 'rv_s91_climb', full: 'rv_s91_climb_not', meant: LINE_C.climb },
];

let turnC = 0;
const GOOD_C: readonly Thing[] = ['hyopinion', 'hyweigh', 'hytogether'];
const askC = (): void => { chair(-3.6, .2, { r: .4, mood: turnC === 0 ? 'wave' : '' }); show(GOOD_C[turnC] ?? 'hytogether', 3.6, -.3, .7); };
const doC = acts(chair, () => turnC, GOOD_C);
const actC = (_: string[], right: boolean): void => { doC(right); if (right) turnC++; };
const ASKS_C: Errand[] = [
  { slots: [['大家的', '小狗的'], ['意见', '帽子'], ['都很重要', '都很好吃']], want: ['大家的', '意见', '都很重要'], about: ['大家', '意见', '重要'], line: lineOf('rv_s91_ask_views'), does: actC,
    say: V('Có người rụt tay lại. Nói: Ý KIẾN CỦA MỌI NGƯỜI ĐỀU RẤT QUAN TRỌNG.', 'Somebody takes back a raised hand. Say: EVERYONE’S OPINION MATTERS.'), said: V('Đúng! Cánh tay ấy lại giơ lên. Giờ tới lượt bạn trả lời.', 'Right! The hand goes up again. Now they want your answer.'),
    gag: got => told(got.join(''), `${{ 意见: 'Ý kiến', 帽子: 'Cái mũ' }[got[1]]} của ${{ 大家的: 'mọi người', 小狗的: 'chó con' }[got[0]]} đều rất ${{ 都很重要: 'quan trọng', 都很好吃: 'ngon' }[got[2]]}.`, `${{ 大家的: 'Everyone’s', 小狗的: 'The puppy’s' }[got[0]]} ${{ 意见: 'opinions', 帽子: 'hats' }[got[1]]} are all very ${{ 都很重要: 'important', 都很好吃: 'tasty' }[got[2]]}.`, [
      V('Chó con được mời lên bàn chủ toạ, vẫy đuôi đổ cả ấm trà. MỌI NGƯỜI là 大家.', 'The puppy is given the chair, and its tail knocks over the teapot. EVERYONE is 大家.'), V('Mũ chất thành đống, chẳng ai nghe thấy ai. Ý KIẾN là 意见.', 'Hats pile up until nobody can hear a thing. An OPINION is 意见.'), V('Bát Giới nhai thử một tờ góp ý, chê nhạt. QUAN TRỌNG là 重要.', 'Pigsy chews on one of the sheets and finds it bland. IMPORTANT is 重要.')], got, ['大家的', '意见', '都很重要']) },
  { slots: [['请给我', '请给猫'], ['时间', '牛奶'], ['考虑', '洗澡']], want: ['请给我', '时间', '考虑'], about: ['给', '时间', '考虑'], line: lineOf('rv_s91_ask_time'), does: actC,
    say: V('Họ hỏi bạn chọn cách nào, mà bạn chưa chắc: XIN CHO TÔI THỜI GIAN CÂN NHẮC.', 'They ask which way you choose, and you are not sure yet: PLEASE GIVE ME TIME TO THINK IT OVER.'), said: V('Đúng! Không ai giục nữa. Còn một câu cho cả phòng.', 'Right! Nobody hurries you now. One more, for the whole hall.'),
    gag: got => told(got.join(''), `Xin cho ${{ 请给我: 'tôi', 请给猫: 'con mèo' }[got[0]]} ${{ 时间: 'thời gian', 牛奶: 'sữa' }[got[1]]} để ${{ 考虑: 'cân nhắc', 洗澡: 'tắm' }[got[2]]}.`, `Please give ${{ 请给我: 'me', 请给猫: 'the cat' }[got[0]]} ${{ 时间: 'time', 牛奶: 'milk' }[got[1]]} to ${{ 考虑: 'think it over', 洗澡: 'have a bath' }[got[2]]}.`, [
      V('Con mèo nhận lấy, nhắm mắt, và không mở ra nữa. TÔI là 我.', 'The cat accepts, shuts its eyes, and does not open them again. ME is 我.'), V('Một ly sữa đặt trước mặt bạn. Rồi sao nữa? THỜI GIAN là 时间.', 'A glass of milk is set before you. And then? TIME is 时间.'), V('Bát Giới bưng chậu nước vào phòng họp. CÂN NHẮC là 考虑.', 'Pigsy carries a bathtub into the meeting. To THINK IT OVER is 考虑.')], got, ['请给我', '时间', '考虑']) },
  { slots: [['我们', '桌子们'], ['共同', '从来不'], ['想办法', '找袜子']], want: ['我们', '共同', '想办法'], about: ['我们', '共同', '办法'], line: lineOf('rv_s91_ask_joint'), does: actC,
    say: V('Gọi ba bàn lại một chỗ: CHÚNG TA CÙNG NHAU NGHĨ CÁCH.', 'Call the three tables together: WE THINK OF A WAY TOGETHER.'),
    gag: got => told(got.join(''), `${{ 我们: 'Chúng ta', 桌子们: 'Mấy cái bàn' }[got[0]]} ${{ 共同: 'cùng nhau', 从来不: 'không bao giờ' }[got[1]]} ${{ 想办法: 'nghĩ cách', 找袜子: 'đi tìm tất' }[got[2]]}.`, `${{ 我们: 'We', 桌子们: 'The tables' }[got[0]]} ${{ 共同: 'together', 从来不: 'never' }[got[1]]} ${{ 想办法: 'think of a way', 找袜子: 'look for socks' }[got[2]]}.`, [
      V('Ba cái bàn chụm đầu vào nhau, kêu cọt kẹt. CHÚNG TA là 我们.', 'The three tables put their heads together and creak. WE is 我们.'), V('Cả phòng nhìn nhau rồi giải tán. CÙNG NHAU là 共同.', 'The hall looks at one another and goes home. TOGETHER is 共同.'), V('Mười hai người chui gầm bàn, tìm được ba chiếc tất lẻ. NGHĨ CÁCH là 想办法.', 'Twelve people crawl under the tables and find three odd socks. To THINK OF A WAY is 想办法.')], got, ['我们', '共同', '想办法']) },
];

/** What the tables said, with one word gone. */
const GAPS_C: Scene[] = [
  { strip: 'hyweigh', start: '我需要时间再□一下。', want: '考虑', signs: ['考虑', '目的', '小组'], line: 'rv_s91_weigh', words: ['考虑'], about: V('Chống cằm bên đồng hồ.', 'Chin in hand, beside the clock.'), said: V('Đúng: CÂN NHẮC cho kỹ! Câu tiếp theo.', 'Right: THINK it over! Next one.'),
    oops: { 目的: ['hyaim', V('目的 là mục đích, thứ để hướng tới. Nó không phải việc cần thêm giờ để làm!', '目的 is a purpose, a thing you have. It is nothing you do for a while!')], 小组: ['hyteam', V('小组 là nhóm. Người này ngồi một mình với cái đồng hồ kia mà!', '小组 is a group. This one sits alone with a clock!')] } },
  { strip: 'hytogether', start: '经过大家的□努力，我们成功了。', want: '共同', signs: ['任务', '目标', '共同'], line: 'rv_s91_together', words: ['共同'], about: V('Bốn đôi tay, một chiếc cúp.', 'Four pairs of hands, one cup.'), said: V('Đúng: nỗ lực CHUNG! Câu tiếp theo.', 'Right: a JOINT effort! Next one.'),
    oops: { 任务: ['hytask', V('任务 là việc được giao. Chiếc cúp này là nhờ mọi người chung tay!', '任务 is a job you are given. The cup came from hands that joined!')], 目标: ['hygoal', V('目标 là cái đích. Ở đây đang nói mọi người nỗ lực thế nào!', '目标 is the target. The line says how everybody tried!')] } },
  { strip: 'hyclimb', start: '去爬山真是个好□！', want: '主意', signs: ['小组', '主意', '任务'], line: 'rv_s91_climb', words: ['主意'], about: V('Núi, nắng và một lá cờ.', 'A mountain, the sun and a flag.'), said: V('Đúng: SÁNG KIẾN hay! Câu cuối.', 'Right: a good IDEA! Last one.'),
    oops: { 小组: ['hyteam', V('小组 là nhóm người. Leo núi là việc để làm, đâu phải một nhóm!', '小组 is a group of people. Climbing is a thing to do!')], 任务: ['hytask', V('任务 là nhiệm vụ. Có ai bắt đâu, đi chơi vui mà!', '任务 is a task. Nobody has to do it, for it is fun!')] } },
  { strip: 'hysport', start: '他每天都□参加体育锻炼。', want: '积极', signs: ['目的', '积极', '小组'], line: 'rv_s91_sport', words: ['积极'], about: V('Mặt trời mới lên mà đã chạy rồi.', 'The sun is barely up, and he is running.'), said: V('', ''),
    oops: { 目的: ['hyaim', V('目的 là mục đích. Câu này hỏi anh ấy tập VỚI TINH THẦN nào!', '目的 is a purpose. The line wants to know in what SPIRIT he trains!')], 小组: ['hyteam', V('小组 là nhóm. Trên đường chạy chỉ có một mình anh ấy!', '小组 is a group. He is all alone on the track!')] } },
];

/** What each table is ready to do hangs over three ways. Only one way stands in every row, and when the tables have thought again it is another one. */
const agree = (): Step => looking([
  { line: 'rv_s91_agree_letter', sign: 'hyviewsfirst', want: 'letter', found: 'rv_s91_agreed_letter', things: [['phone', 'hyactphone'], ['visit', 'hyactvisit'], ['letter', 'hyactletter']],
    say: V('Ba dòng là ý của ba bàn. Tìm việc có mặt ở CẢ BA dòng!', 'Three rows show what the three tables want. Find the way that stands in ALL THREE!'),
    no: { phone: V('Chỉ bàn đỏ muốn gọi điện. Nhà không có đài thì thường cũng không có điện thoại!', 'Only the red table wants to phone. And a home with no radio may well have no phone!'), visit: V('Chỉ bàn xanh lá muốn tới tận nhà. Hai bàn kia chưa gật đầu!', 'Only the green table wants to visit. The other two have not agreed!') },
    said: V('Đúng! Nhưng thư viết rồi để đâu? Ba bàn 考虑 lại lần nữa.', 'Right! But where do the letters go? The three tables 考虑 once more.') },
  { line: 'rv_s91_agree_box', sign: 'hyviewsagain', want: 'box', found: 'rv_s91_agreed_box', things: [['box', 'hyactbox'], ['letter', 'hyactletter'], ['phone', 'hyactphone']],
    say: V('Ý kiến đã đổi. Đọc lại cả ba dòng: bây giờ việc nào chung?', 'Their minds have changed. Read all three rows again: which way do they share now?'),
    no: { letter: V('Đó là chuyện lượt trước. Bây giờ chỉ bàn xanh dương còn ghi lá thư!', 'That was the last round. Now only the blue table still shows a letter!'), phone: V('Vẫn chỉ mình bàn đỏ muốn gọi điện. Một bàn thì chưa phải cả ba!', 'Still only the red table wants to phone. One table is not all three!') } },
], { name: () => CHAIR, label: V('Cả ba đồng ý việc nào?', 'What do all three agree on?'), button: V('Việc này', 'This one'), next: 'rv_s91c_pig', slip: 'hywheels', glad: cheer,
  after: V('Ý kiến đổi thì điểm chung cũng đổi: giờ cả ba bàn cùng muốn đặt hộp thư!', 'New opinions, new common ground: now all three tables want a box!') });

const putBox = (): Step => looking([{
  line: 'rv_s91_place', want: 'hall', found: 'rv_s91_hall', things: [['hill', 'hysitehill'], ['hall', 'hysitehall'], ['gate', 'hysitegate']],
  say: V('Con phố giấy có ba chỗ. Nghe xem hộp thư đầu tiên phải đứng ở đâu!', 'There are three places in the paper street. Listen for where the first box has to stand!'),
  no: { hill: V('Đỉnh núi 一年一次 mới có người lên. Lá thư nằm chờ đến sang năm!', 'People come up here 一年一次. A letter would wait until next year!'), gate: V('Cổng khoá, biển ghi 没有人. Hộp thư đứng đây thì ai bỏ thư vào?', 'The gate is locked, and the sign says 没有人. Who would post a letter here?') },
}], { name: () => CHAIR, label: V('Hộp thư đặt ở đâu?', 'Where does the box go?'), button: V('Đặt ở đây', 'Put it here'), next: 'rv_s91c_film', slip: 'hywheels', glad: () => { spread.set('hycrate', { x: 2.5, z: -1.2, size: .8 }); chair(-3.4, -1.3, { r: .4, mood: 'cheer' }); rui(4.4, -1.3, { r: -.4, mood: 'cheer' }); },
  after: V('Nhà ăn của làng: nơi duy nhất ngày nào ai cũng tới sẵn.', 'The dining hall: the one place where everybody goes every day already.') });

const THREE: Record<string, Step> = {
  rv_s91c_intro: inside(halves(tell({
    who: 'villager', name: () => CHAIR, line: () => 'rv_s91_listen', next: 'rv_s91c_teach1', watch: ROOM,
    enter: () => { fresh(); show('hystreet', -2.3, -3, 1); chair(.1, -2.6, { r: -.2, mood: 'wave' }); rui(1.8, -2.6, { r: -.4 }); place(4.9, .7); },
    text: () => V('Ba bàn ghép lại, nhà giấy mọc lên thành một con phố. Người chủ trì mời từng người nói.', 'The three tables are pushed together, and paper houses rise into a street. The chair asks everybody to speak.'),
  }))),
  rv_s91c_teach1: inside(teach({
    who: 'sandy', next: 'rv_s91c_signs',
    list: [
      { ch: '意', word: '意见', only: PARTS.意, say: V('音 âm thanh có sẵn. Viết 心 trái tim ở dưới: 意, ý. 意 + 见 thấy: Ý KIẾN!', '音, a sound, is there. Write 心, the heart, below: 意, a thought. 意 + 见, to see: an OPINION!'), does: alone('hyopinion') },
      { ch: '法', word: '想法', only: PARTS.法, say: V('氵 nước có sẵn. Viết 去 bên phải: 法, cách. 想 nghĩ + 法: Ý TƯỞNG!', '氵, water, is there. Write 去 on the right: 法, a way. 想, to think, + 法: an IDEA!'), does: alone('hyidea') },
      { ch: '虑', word: '考虑', only: PARTS.虑, say: V('Phần trên có sẵn. Viết 心 trái tim ở dưới: 虑, lo nghĩ. 考 xét + 虑: CÂN NHẮC!', 'The top is there. Write 心, the heart, below: 虑, to ponder. 考, to examine, + 虑: to CONSIDER!'), does: alone('hyweigh') },
    ],
    after: V('Nghe 意见, khen 想法, rồi 考虑 cho kỹ.', 'Hear the 意见, praise the 想法, and then 考虑 with care.'),
  })),
  rv_s91c_signs: inside(impostor({
    who: 'sandy', words: ['意见', '想法', '考虑', '扔', '桶', '增长'], next: 'rv_s91c_hear1',
    say: V('Nhãn trên phố giấy dán vội, mỗi lượt sai một cái. Cái nào?', 'The labels of the paper street were stuck on in a hurry, and each time one is wrong. Which one?'),
    after: V('Nhãn đúng hết rồi. Giờ nghe từng người nói nhé!', 'All the labels are right. Now hear what everybody has to say!'),
    rounds: [
      { said: V('Đúng! Chống cằm nhìn đồng hồ là 考虑. Thêm lượt nữa.', 'Right! Chin in hand and an eye on the clock: 考虑. Once more.'), stands: [
        { hz: '意见', under: thing('hyopinion', .9), no: V('Giơ tay nói thẳng: 意见 đúng rồi.', 'A hand up and plain words: 意见 is right.'), words: ['意见'] },
        { hz: '扔', under: thing('hyweigh', .9), lies: true, truth: '考虑', words: ['扔', '考虑'] },
        { hz: '想法', under: thing('hyidea', .9), no: V('Bóng đèn trong đầu: 想法 đúng rồi.', 'A lamp in the mind: 想法 is right.'), words: ['想法'] },
      ] },
      { said: V('Đúng! Bóng đèn trong đám mây là 想法. Lượt cuối.', 'Right! The lamp in the cloud is a 想法. Last one.'), stands: [
        { hz: '桶', under: thing('hyidea', .9), lies: true, truth: '想法', words: ['桶', '想法'] },
        { hz: '考虑', under: thing('hyweigh', .9), no: V('Còn đang nghĩ: 考虑 đúng rồi.', 'Still thinking: 考虑 is right.'), words: ['考虑'] },
        { hz: '意见', under: thing('hyopinion', .9), no: V('Dấu chấm than, nói ra ngay: 意见 đúng rồi.', 'An exclamation mark, and out it comes: 意见 is right.'), words: ['意见'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '考虑', under: thing('hyweigh', .9), no: V('Cần thêm giờ: 考虑 đúng rồi.', 'More time is needed: 考虑 is right.'), words: ['考虑'] },
        { hz: '想法', under: thing('hyidea', .9), no: V('Ngón cái khen một ý: 想法 đúng rồi.', 'A thumb up for a thought: 想法 is right.'), words: ['想法'] },
        { hz: '增长', under: thing('hyopinion', .9), lies: true, truth: '意见', words: ['增长', '意见'] },
      ] },
    ],
  })),
  rv_s91c_hear1: inside(heard(CHAIR, hearFour({
    row: FOUR_C, calls: CALLS_C, next: 'rv_s91c_ink1', name: () => CHAIR, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Người chủ trì trả lời từng bàn. Nghe rồi tới đúng hình!', 'The chair answers table after table. Listen, and go to the right picture!'),
    after: V('Ba câu trả lời, ba hình, khớp cả.', 'Three answers, three pictures, all matched.'),
  }))),
  rv_s91c_ink1: inside(mend({
    who: 'tripitaka', words: ['意见', '想法', '考虑'], trace: true, hide: true, next: 'rv_s91c_teach2',
    get only() { return { 意: PARTS.意, 法: PARTS.法, 虑: PARTS.虑 }; },
    holes: [
      { hz: '意见', at: 0, caption: V('ý kiến', 'an opinion'), line: '意见' },
      { hz: '想法', at: 1, caption: V('ý tưởng', 'an idea'), line: '想法' },
      { hz: '考虑', at: 1, caption: V('cân nhắc', 'to consider'), line: '考虑' },
    ],
    say: i => [V('Keo dính mất nửa tấm nhãn! “Ý KIẾN”: chữ đầu, 意.', 'Glue has taken half of the labels! “AN OPINION”: the first character, 意.'), V('“Ý TƯỞNG”: chữ cuối, 法.', '“AN IDEA”: the last character, 法.'), V('“CÂN NHẮC”: chữ cuối, 虑.', '“TO CONSIDER”: the last character, 虑.')][i],
    after: V('Nhãn lành rồi. Còn ba từ nữa để cả phòng cùng làm.', 'The labels are mended. Three more words, and the whole hall can set to work.'),
  })),
  rv_s91c_teach2: inside(teach({
    who: 'tripitaka', next: 'rv_s91c_read',
    list: [
      { ch: '主', word: '主意', say: V('Một chấm lửa trên chân đèn 王: 主, chính. 主 + 意 ý: SÁNG KIẾN!', 'A flame, one dot, on its stand, 王: 主, the main thing. 主 + 意: an IDEA!'), does: alone('hyclimb') },
      { ch: '极', word: '积极', only: PARTS.极, say: V('木 cây có sẵn. Viết 及 bên phải: 极, tột cùng. 积 tích góp + 极: TÍCH CỰC!', '木, wood, is there. Write 及 on the right: 极, the utmost. 积, to build up, + 极: ACTIVE!'), does: alone('hysport') },
      { ch: '共', word: '共同', say: V('Hai tay cùng nâng một vật: 共, chung. 共 + 同 giống: CÙNG NHAU!', 'Two hands that hold up one thing: 共, shared. 共 + 同, the same: TOGETHER!'), does: alone('hytogether') },
    ],
    after: V('Một 主意 hay, ai cũng 积极, rồi 共同 làm!', 'One good 主意, everybody 积极, and then 共同 to work!'),
  })),
  rv_s91c_read: inside(readTo({
    who: 'sandy', name: V('Lời nhắn trên phố giấy', 'Notes in the paper street'), label: GO, button: HERE, words: ['主意', '积极', '共同'], row: SPOTS_C, next: 'rv_s91c_hear2',
    say: V('Ba lời nhắn dán lên nhà giấy. Đọc từng câu: nó nói về hình nào?', 'Three notes are stuck to the paper houses. Read each one: which picture is it about?'),
    after: V('Ba lời nhắn, ba nhà, đúng cả.', 'Three notes, three houses, all correct.'),
    notices: [
      { line: 'rv_s91_climb', words: ['主意'], need: 'climb', meant: LINE_C.climb, said: V('Đúng: rủ nhau leo núi! Câu tiếp theo.', 'Right: off to the mountain! Next note.') },
      { line: 'rv_s91_together', words: ['共同'], need: 'together', meant: LINE_C.together, said: V('Đúng: bốn người một chiếc cúp! Còn một câu.', 'Right: four people and one cup! One left.') },
      { line: 'rv_s91_sport', words: ['积极'], need: 'sport', meant: LINE_C.sport, said: V('', '') },
    ],
  })),
  rv_s91c_hear2: inside(heard(RUI, hearFour({
    row: SPOTS_C, calls: SPOT_CALLS_C, next: 'rv_s91c_say', name: () => RUI, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Tiểu Thụy kể vì sao dân làng làm được việc. Nghe rồi tới đúng hình!', 'Rui tells how this village gets things done. Listen, and go to the right picture!'),
    after: V('Bạn nghe được cả tiếng reo của bốn người nâng cúp.', 'You could almost hear the four of them cheer.'),
  }))),
  rv_s91c_say: inside(counted(() => { turnC = 0; }, errands(beside(askC), {
    who: 'wukong', words: ['大家', '意见', '重要', '给', '时间', '考虑', '我们', '共同', '办法'], whole: true, next: 'rv_s91c_ink2',
    after: V('Ai cũng được nghe, ai cũng có giờ nghĩ, và ba bàn đã thành một.', 'Everyone was heard, everyone had time to think, and three tables are one.'), rounds: ASKS_C,
  }))),
  rv_s91c_ink2: inside(mend({
    who: 'tripitaka', words: ['主意', '积极', '共同', '想法'], hide: true, next: 'rv_s91c_gaps',
    get only() { return { 积: PARTS.积, 想: PARTS.想 }; },
    holes: [
      { hz: '主意', at: 0, caption: V('sáng kiến', 'an idea, a plan'), line: '主意' },
      { hz: '积极', at: 0, caption: V('tích cực', 'active, keen'), line: '积极' },
      { hz: '共同', at: 1, caption: V('cùng nhau', 'joint, together'), line: '共同' },
      { hz: '想法', at: 0, caption: V('ý tưởng', 'an idea, a thought'), line: '想法' },
    ],
    say: i => [V('Viết bảng kế hoạch chung từ trí nhớ! “SÁNG KIẾN”: chữ đầu, 主.', 'Write the shared plan from memory! “AN IDEA, A PLAN”: the first character, 主.'), V('“TÍCH CỰC”: chữ đầu, 积.', '“ACTIVE”: the first character, 积.'), V('“CÙNG NHAU”: chữ cuối, 同.', '“TOGETHER”: the last character, 同.'), V('“Ý TƯỞNG”: chữ đầu, 想.', '“AN IDEA, A THOUGHT”: the first character, 想.')][i],
    after: V('Bảng kế hoạch gần xong, chỉ còn vài chỗ trống.', 'The shared plan is almost done. Only a few gaps are left.'),
  })),
  rv_s91c_gaps: inside(finishing(GAPS_C, {
    who: 'sandy', name: () => V('Bảng kế hoạch chung', 'The shared plan'), label: V('Chữ nào còn thiếu?', 'Which word is missing?'), words: ['考虑', '共同', '主意', '积极'], next: 'rv_s91c_agree', ask: V('Chọn chữ còn thiếu!', 'Choose the missing word!'), size: .95, from: .45,
    after: V('Kín chỗ trống. Giờ so ý kiến của ba bàn!', 'No gaps left. Now compare what the three tables want!'),
  })),
  rv_s91c_agree: inside(agree()),
  rv_s91c_pig: inside(readable(lies({
    words: ['想法', '主意', '积极', '意见'], next: 'rv_s91c_box',
    say: V('Bát Giới tự phong làm thư ký. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy has made himself secretary. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới có một 主意: đặt hộp thư ngay cạnh nồi cơm. Khoan, cũng không tệ!', 'Pigsy has a 主意: put the box right beside the rice pot. Wait, that is not bad at all!'),
    rounds: [
      { line: lineOf('rv_s91_sport'), honest: false, words: ['积极'], no: V('Đây là người chống cằm nhìn đồng hồ, có chạy bước nào đâu!', 'That is somebody thinking beside a clock, and not running a step!'), scene: () => show('hyweigh', 1.4, .1, .95) },
      { line: lineOf('rv_s91_idea'), honest: true, words: ['想法'], no: V('Bóng đèn và ngón cái giơ lên: 想法很好 nói đúng!', 'The lamp and the thumb up: 想法很好 is true!'), scene: () => show('hyidea', 1.4, .1, .95) },
      { line: lineOf('rv_s91_climb'), honest: false, words: ['主意'], no: V('Đây là bốn người nâng cúp trong nhà, chẳng có ngọn núi nào!', 'That is four people with a cup, and there is no mountain!'), scene: () => show('hytogether', 1.4, .1, .95) },
      { line: lineOf('rv_s91_opinion'), honest: true, words: ['意见'], no: V('Giơ tay, nói thẳng: 有意见直接提出来 nói đúng!', 'A hand up and plain words: 有意见直接提出来 is true!'), scene: () => show('hyopinion', 1.4, .1, .95) },
    ],
  }))),
  rv_s91c_box: inside(putBox()),
  rv_s91c_film: inside(halves(tell({
    who: 'villager', name: () => COOK, line: () => 'rv_s91_cooks', next: 'rv_s91c_end', watch: ROOM,
    enter: () => { fresh(); show('hycrate', -2.3, -2.9, 1.1); cook(-.4, -2.6, { r: .1, mood: 'wave' }); chair(1.1, -2.7, { r: -.3 }); rui(2.5, -2.6, { r: -.5, mood: 'cheer' }); place(4.9, .7); },
    text: () => V('Bác đầu bếp thò đầu vào, tay còn cầm muôi. Đằng nào bếp cũng đưa cơm khắp làng.', 'The cook looks in with the ladle still in hand. The kitchen carries meals all over the village anyway.'),
  }))),
  rv_s91c_end: inside({
    who: 'wukong', read: true, apart: true, next: 'rv_s92a_intro', watch: () => ROOM, card: () => wonCard(COUNCIL_C, g),
    buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('rv_s91a_intro') }],
    enter: () => { show('hyslips', -2.4, -3.4, .95); cook(-.6, -2.7, { r: .2, mood: 'cheer' }); chair(.9, -2.7, { r: -.1, mood: 'cheer' }); rui(2.4, -2.6, { r: -.4, mood: 'cheer' }); place(4.9, .6); tomorrow(...COUNCIL_C); sfx.win(); },
    say: V('回信有路了: lá thư trả lời đã có đường về. Trưa mai, hộp thư đứng ở nhà ăn. Chơi lại chặng này, hay nghỉ ở đây?', '回信有路了: a reply has its way back. At noon tomorrow the box stands in the dining hall. Play this stage again, or rest here?'),
  }),
};

for (const [steps, from] of [[ONE, 'rv_s91a_intro'], [TWO, 'rv_s91b_intro'], [THREE, 'rv_s91c_intro']] as const) onMeadow(steps, from, V('Ba bàn, một việc', 'Three tables and one task'));
