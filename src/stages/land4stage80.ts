// A score across the river (design/stage-80-plan.md): Stage 80, the twenty-seventh of Land 4 (HSK 4).
// Chapter 80A sends the two teams to their courts, chapter 80B reads who beat whom off the scoreboard the two banks share, and chapter 80C parts winning a match from winning a prize.
import { say, sfx } from '../audio';
import { lineOf } from '../content/content';
import { PARTS, wonCard } from '../play/cards';
import { mend } from '../play/mend';
import { order as errands, type Errand } from '../play/order';
import { V, g, solved, to, type Step, type Target } from '../play/play';
import { clearCloth, scenery, type Guest, type Thing } from '../world/picnic';
import { burst, clearProps } from '../world/scene';
import { craft, fresh, impostor, lies, poof, show, teach } from './feast';
import { counted, one, readTo, told } from './journey';
import { finishing, type Scene } from './land3stage39';
import { filling, type Spot, type Told } from './land3stage47';
import { at, beside, readable } from './lost';
import { hour, later, onMeadow, place, put, tell, tomorrow } from './picnic';
import { halves } from './school';
import { ROOM, shine } from './shop';
import { FOUR, hearFour, type Call, type Row } from './stop';

/** The new words of the three chapters (20 HSK 4 entries). */
export const SPORT_A = ['操场', '排球', '乒乓球', '队', '队员', '队长', '教练'];
export const SPORT_B = ['球队', '球迷', '参赛', '大赛', '竞争', '打败', '输'];
export const SPORT_C = ['赢', '赢得', '奖', '获奖', '奖金', '鼓励'];

type Both = ReturnType<typeof V>;
const NORTH = V('Đội trưởng bờ Bắc', 'The captain of the north bank'), SOUTH = V('Đội trưởng bờ Nam', 'The captain of the south bank'), COACH = V('Thầy huấn luyện viên', 'The coach');

/** On the sports field of the school (Stage 23), by day. */
const field = (s: Step): Step => { const { enter } = s; return at('track')(Object.assign(s, { enter: () => { hour(.3); enter?.(); } })); };
/** Somebody else than the one who stands there is heard. */
const heard = (who: Both, s: Step): Step => Object.assign(s, { name: () => who });
type Put = (x: number, z: number, more?: Partial<Guest>) => void;
/** The north captain in green, the south captain in red, the coach and Pigsy. */
const north: Put = (x, z, more = {}) => put('runner', x, z, more), south: Put = (x, z, more = {}) => put('medalist', x, z, more), coach: Put = (x, z, more = {}) => put('teacher', x, z, more), pig: Put = (x, z, more = {}) => put('pigsy', x, z, more);
/** Shows one thing alone while a character is taught. */
const alone = (what: Thing, size = 1.05) => (): void => { clearCloth(); show(what, 0, -2, size); shine(); };
/** What a chapter's orders do: somebody is glad when it is right, and Pigsy drops a bowl when it is not. */
const acts = (glad: Put, turn: () => number, good: readonly Thing[]) => (right: boolean): void => {
  clearCloth(); if (right) glad(-1.6, .3, { r: .4, mood: 'cheer' }); else pig(-1.5, .3, { r: .3, mood: 'sad' });
  show(right ? good[turn()] : 'gbbow', 1.2, 0, .9); poof(right);
};
/** A jar with a question mark stands among the things to listen for: nobody speaks of it. */
const spare = (i: number): Row[string] => one(i, 'bmspare', 'Cái lọ có dấu hỏi. Không ai nhắc tới nó.', 'A jar with a question mark. Nobody spoke of it.', .9);
const FIND = V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), THIS = V('Hình này', 'This one'), MORE = V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.');
const GO = V('Đọc rồi tới đúng hình', 'Read and go there'), HERE = V('Đặt ở đây', 'Put it here');
const GOLD = [0xffc23a, 0xfff1cf, 0xff8a2a];
/** A wrong label on a sign, over the picture it was stuck on; and a right one. */
const lie = (hz: string, what: Thing, truth: string) => ({ hz, under: (x: number, z: number) => show(what, x, z, .9), lies: true, truth, words: [hz, truth] });
const right = (hz: string, what: Thing, vi: string, en: string) => ({ hz, under: (x: number, z: number) => show(what, x, z, .9), no: V(vi, en), words: [hz] });

// ---- Chapter 80A: Two courts -----------------------------------------------------------------------------------------------------------------
const FOUR_A: Row = {
  ground: one(0, 'sbground', 'Sân trường có đường chạy, mọi người đang chạy: 在操场跑步.', 'The sports ground with its track, and people running: 在操场跑步.', .9),
  volley: one(1, 'sbvolley', 'Một cô đập bóng qua lưới, buổi chiều: 下午去打排球.', 'A woman hits a ball over the net in the afternoon: 下午去打排球.', .9),
  pong: one(2, 'sbpong', 'Hai người bên bàn bóng bàn: 打乒乓球打得很好.', 'Two people at a little table: 打乒乓球打得很好.', .9),
  queue: one(3, 'sbqueue', 'Bốn người đứng thẳng một hàng: 排好队.', 'Four people in one straight line: 排好队.', .9),
};
const LINE_A = {
  ground: V('早上很多人在操场跑步: chạy bộ ở SÂN TẬP.', '早上很多人在操场跑步: running on the SPORTS GROUND.'),
  volley: V('她每天下午都去打排球: chơi BÓNG CHUYỀN.', '她每天下午都去打排球: plays VOLLEYBALL.'),
  pong: V('我哥哥打乒乓球打得很好: chơi BÓNG BÀN.', '我哥哥打乒乓球打得很好: good at TABLE TENNIS.'),
  queue: V('请大家排好队: xếp một HÀNG, một đội.', '请大家排好队: form a LINE.'),
  members: V('所有队员都在努力准备: các ĐỘI VIÊN.', '所有队员都在努力准备: the TEAM MEMBERS.'),
  captain: V('他是队长: ĐỘI TRƯỞNG đội bóng rổ.', '他是队长: CAPTAIN of the basketball team.'),
  coach: V('我们的篮球教练非常严格: HUẤN LUYỆN VIÊN.', '我们的篮球教练非常严格: the COACH.'),
};
const CALLS_A: Call[] = [
  { need: 'pong', words: ['乒乓球'], short: 'rv_s80_pong', full: 'rv_s80_pong_not', meant: LINE_A.pong },
  { need: 'ground', words: ['操场'], short: 'rv_s80_ground', full: 'rv_s80_ground_not', meant: LINE_A.ground },
  { need: 'queue', words: ['队'], short: 'rv_s80_queue', full: 'rv_s80_queue_not', meant: LINE_A.queue },
  { need: 'volley', words: ['排球'], short: 'rv_s80_volley', full: 'rv_s80_volley_not', meant: LINE_A.volley },
];
const PEOPLE: Row = {
  members: one(0, 'sbmembers', 'Ba người mặc áo số cùng tập: 所有队员.', 'Three players in numbered shirts: 所有队员.', .9),
  spare: spare(1),
  captain: one(2, 'sbcaptain', 'Một người đeo băng chữ C đứng giữa đội: 队长.', 'One with a C on the arm stands among the team: 队长.', .9),
  coach: one(3, 'sbcoach', 'Người có còi, mặt nghiêm, chỉ dẫn hai người: 教练非常严格.', 'Somebody strict with a whistle, directing two players: 教练非常严格.', .9),
};
const PEOPLE_CALLS: Call[] = [
  { need: 'coach', words: ['教练'], short: 'rv_s80_coach', full: 'rv_s80_coach_not', meant: LINE_A.coach },
  { need: 'members', words: ['队员'], short: 'rv_s80_members', full: 'rv_s80_members_not', meant: LINE_A.members },
  { need: 'captain', words: ['队长'], short: 'rv_s80_captain', full: 'rv_s80_captain_not', meant: LINE_A.captain },
];

let turnA = 0;
const askA = (): void => { north(-3.6, .2, { r: .4, mood: turnA === 0 ? 'wave' : '' }); show((['sbvolley', 'sbqueue', 'sbcaptain'] as const)[turnA] ?? 'sbcaptain', 3.6, -.3, .7); };
const doA = acts(north, () => turnA, ['sbvolley', 'sbqueue', 'sbcaptain']);
const actA = (_: string[], ok: boolean): void => { doA(ok); if (ok) turnA++; };
const ASKS_A: Errand[] = [
  { slots: [['我想', '我怕'], ['打', '吃'], ['排球', '鸡蛋']], want: ['我想', '打', '排球'], about: ['想', '打', '排球'], line: lineOf('rv_s80_ask_play'), does: actA,
    say: V('Đội trưởng bờ Bắc hỏi bạn muốn chơi gì. Nói: TÔI MUỐN CHƠI BÓNG CHUYỀN.', 'The north captain asks what you want to play. Say: I WANT TO PLAY VOLLEYBALL.'), said: V('Đúng! Bóng chuyền thì ra sân lưới. Giờ xếp hàng.', 'Right! Volleyball goes to the net. Now line up.'),
    gag: got => told(got.join(''), `${{ 我想: 'Tôi muốn', 我怕: 'Tôi sợ' }[got[0]]} ${{ 打: 'chơi', 吃: 'ăn' }[got[1]]} ${{ 排球: 'bóng chuyền', 鸡蛋: 'trứng gà' }[got[2]]}.`, `${{ 我想: 'I want to', 我怕: 'I am afraid to' }[got[0]]} ${{ 打: 'play', 吃: 'eat' }[got[1]]} ${{ 排球: 'volleyball', 鸡蛋: 'an egg' }[got[2]]}.`, [
      V('Đội trưởng cất bóng đi, sợ bạn khóc. MUỐN là 想.', 'The captain hides the ball, in case you cry. To WANT is 想.'), V('Bát Giới hăm hở cầm đũa. CHƠI bóng là 打.', 'Pigsy eagerly picks up chopsticks. To PLAY a ball game is 打.'), V('Quả trứng bay qua lưới, vỡ tung. BÓNG CHUYỀN là 排球.', 'An egg flies over the net and bursts. VOLLEYBALL is 排球.')], got, ['我想', '打', '排球']) },
  { slots: [['请大家', '请小鱼'], ['到操场', '到厕所'], ['排好队', '睡好觉']], want: ['请大家', '到操场', '排好队'], about: ['大家', '操场', '队'], line: lineOf('rv_s80_ask_queue'), does: actA,
    say: V('Đến giờ tập. Nói: MỜI MỌI NGƯỜI RA SÂN TẬP XẾP HÀNG.', 'Practice time. Say: EVERYBODY, PLEASE LINE UP ON THE SPORTS GROUND.'), said: V('Đúng! Hàng thẳng tắp. Còn giới thiệu đội trưởng.', 'Right! A straight line. Now introduce the captain.'),
    gag: got => told(got.join(''), `${{ 请大家: 'Mời mọi người', 请小鱼: 'Mời cá con' }[got[0]]} ${{ 到操场: 'ra sân tập', 到厕所: 'vào nhà vệ sinh' }[got[1]]} ${{ 排好队: 'xếp hàng', 睡好觉: 'ngủ cho ngon' }[got[2]]}.`, `${{ 请大家: 'Everybody', 请小鱼: 'Little fish' }[got[0]]}, please ${{ 到操场: 'go to the sports ground', 到厕所: 'go to the toilet' }[got[1]]} and ${{ 排好队: 'line up', 睡好觉: 'sleep well' }[got[2]]}.`, [
      V('Một đàn cá con nhảy lên bờ, ngơ ngác. MỌI NGƯỜI là 大家.', 'A school of little fish jumps ashore, puzzled. EVERYBODY is 大家.'), V('Cả đội chen nhau trước cửa nhà vệ sinh. SÂN TẬP là 操场.', 'The whole team crowds at the toilet door. The SPORTS GROUND is 操场.'), V('Cả đội nằm ra cỏ ngáy khò khò. HÀNG là 队.', 'The team lies down on the grass and snores. A LINE is 队.')], got, ['请大家', '到操场', '排好队']) },
  { slots: [['她是', '它是'], ['我们的', '鱼们的'], ['队长', '蛋糕']], want: ['她是', '我们的', '队长'], about: ['她', '我们', '队长'], line: lineOf('rv_s80_ask_captain'), does: actA,
    say: V('Thầy hỏi ai dẫn đội. Nói: CÔ ẤY LÀ ĐỘI TRƯỞNG CỦA CHÚNG TÔI.', 'The coach asks who leads. Say: SHE IS OUR CAPTAIN.'),
    gag: got => told(got.join(''), `${{ 她是: 'Cô ấy là', 它是: 'Nó (con vật) là' }[got[0]]} ${{ 队长: 'đội trưởng', 蛋糕: 'cái bánh ngọt' }[got[2]]} của ${{ 我们的: 'chúng tôi', 鱼们的: 'bầy cá' }[got[1]]}.`, `${{ 她是: 'She is', 它是: 'It is' }[got[0]]} ${{ 我们的: 'our', 鱼们的: 'the fish’s' }[got[1]]} ${{ 队长: 'captain', 蛋糕: 'cake' }[got[2]]}.`, [
      V('Đội trưởng nhăn mặt: “Tôi đâu phải con vật!” CÔ ẤY là 她.', 'The captain frowns: “I am not an animal!” SHE is 她.'), V('Bầy cá dưới sông bầu luôn đội trưởng. CỦA CHÚNG TÔI là 我们的.', 'The fish in the river elect a captain on the spot. OUR is 我们的.'), V('Bát Giới xin cắn đội trưởng một miếng. ĐỘI TRƯỞNG là 队长.', 'Pigsy asks for a bite of the captain. A CAPTAIN is 队长.')], got, ['她是', '我们的', '队长']) },
];

type Court = 'volley' | 'pong' | 'ground' | 'coach';
const COURTS: Spot<Court>[] = [
  { k: 'pong', x: -4.2, open: 'sbqcpong', full: 'sblcpong', is: V('Chỗ này là bàn bóng bàn.', 'This is the table tennis table.') },
  { k: 'coach', x: -1.4, open: 'sbqccoach', full: 'sblccoach', is: V('Chỗ này là ghế của huấn luyện viên.', 'This is the coach’s bench.') },
  { k: 'volley', x: 1.4, open: 'sbqcvolley', full: 'sblcvolley', is: V('Chỗ này là sân bóng chuyền có lưới.', 'This is the volleyball net.') },
  { k: 'ground', x: 4.2, open: 'sbqcground', full: 'sblcground', is: V('Chỗ này là sân tập có đường chạy.', 'This is the sports ground with its track.') },
];
const ANNOUNCED: Told<Court>[] = [
  { need: 'volley', key: 'rv_s80_to_volley', words: ['排球'], meant: V('打排球的队员: các đội viên BÓNG CHUYỀN.', '打排球的队员: the VOLLEYBALL players.'), said: V('Đúng: đội bóng chuyền ra lưới. Thông báo tiếp.', 'Right: the volleyball team goes to the net. Next announcement.') },
  { need: 'pong', key: 'rv_s80_to_pong', words: ['乒乓球'], meant: V('打乒乓球的队员: các đội viên BÓNG BÀN.', '打乒乓球的队员: the TABLE TENNIS players.'), said: V('Đúng: bóng bàn sang bàn. Còn hai.', 'Right: table tennis to the table. Two more.') },
  { need: 'coach', key: 'rv_s80_to_coach', words: ['教练'], meant: V('请教练到这儿坐: mời HUẤN LUYỆN VIÊN.', '请教练到这儿坐: the COACH, please sit.'), said: V('Đúng: thầy có ghế. Còn một.', 'Right: the coach has a seat. One left.') },
  { need: 'ground', key: 'rv_s80_to_ground', words: ['操场'], meant: V('请大家到操场去跑步: ra SÂN TẬP chạy.', '请大家到操场去跑步: off to the SPORTS GROUND.'), said: V('', '') },
];

/** Who is the captain, and who plays: the tall one, and Pigsy, who put every badge on himself. It asks for no new word, so it counts for none. */
const LABELS = [['right', -2.8], ['swap', 0], ['same', 2.8]] as const;
const badges: Step = {
  who: 'villager', name: () => COACH, label: V('Thẻ nào đúng cho hai người?', 'Which badges are right for the two?'), next: 'rv_s80a_pig', apart: true, watch: () => FOUR,
  get line() { return lineOf('rv_s80_badges'); },
  say: V('Đội của Bát Giới ngắn một cách kỳ lạ: hắn đeo cả hai thẻ. Cô áo xanh bên trái là người dẫn đội. Phát thẻ lại theo câu vừa nghe!', 'Pigsy’s team is oddly short: he is wearing both badges. The one in green on the left leads. Hand the badges out again, as you hear!'),
  after: V('她是队长, 他是队员: cô ấy dẫn đội, Bát Giới là một đội viên. Đội lại đủ người!', '她是队长, 他是队员: she leads, and Pigsy is one of the players. The team is whole again!'),
  enter: () => { clearCloth(); clearProps(); show('sbteam', 0, -3.2, .9); for (const [k, x] of LABELS) show(`sbsay${k}`, x, -.7, 1.04); place(2.8, 4.8); },
  go: (): Target[] => LABELS.map(([k, x]): Target => ({ x, z: 1.1, reach: 1.3, y: 3.4, id: k, button: V('Phát thẻ thế này', 'Hand them out so'), ...k === 'right'
    ? { act: () => { clearCloth(); show('sbcaptain', 0, -1.9, 1.1); north(-3.4, -1.3, { r: .4, mood: 'cheer' }); pig(3.4, -1.3, { r: -.4, mood: 'cheer' }); burst(0, 2, -1.2, 34, GOLD); solved(lineOf('rv_s80_badges')); } }
    : { no: k === 'swap' ? V('Đổi thẻ mất rồi! Bát Giới làm đội trưởng thì đội chỉ còn mình hắn hò hét. 她 mới là 队长!', 'Swapped! With Pigsy as captain the team is one pig shouting. 她 is the 队长!') : V('Hai đội trưởng thì không ai làm đội viên! Bát Giới phải là 队员.', 'Two captains and nobody to play! Pigsy must be a 队员.') } })),
};

const ONE: Record<string, Step> = {
  rv_s80a_intro: field(halves(tell({
    who: 'villager', name: () => COACH, line: () => 'rv_s80_announce', next: 'rv_s80a_teach1', watch: ROOM,
    enter: () => { fresh(); show('sbboard', -2.6, -3.8, .95); coach(.2, -2.6, { r: -.2, mood: 'wave' }); north(1.8, -2.5, { r: -.4 }); place(4.9, .7); },
    text: () => V('Bảng tỉ số bên sông là của cả hai bờ: một bên ghi điểm, con cá bên kia cũng nhảy. Ông bưu tá và người đọc từng gửi thư bằng các con số ấy. Loa gọi tập. Bát Giới đã đeo đầy người thẻ đội. “请队员到操场！”', 'The scoreboard by the river belongs to both banks: score on one side, and a fish jumps on the other. The postmaster and his reader once sent letters in those numbers. The speaker calls practice, and Pigsy is already covered in team badges. “请队员到操场！”'),
  }))),
  rv_s80a_teach1: field(teach({
    who: 'sandy', next: 'rv_s80a_signs',
    list: [
      { ch: '操', word: '操场', only: PARTS.操, say: V('Tay 扌 và cây 木 có sẵn. Viết ba miệng 品 ở giữa: 操, tập luyện. 操 + 场 bãi: SÂN TẬP!', 'The hand, 扌, and the tree, 木, are there. Write the three mouths, 品, between: 操, to drill. 操 + 场, a ground: a SPORTS GROUND!'), does: alone('sbground') },
      { ch: '排', word: '排球', only: PARTS.排, say: V('Tay 扌 có sẵn. Viết 非: 排, đẩy ra. 排 + 球 quả bóng: BÓNG CHUYỀN!', 'The hand, 扌, is there. Write 非: 排, to push away. 排 + 球, a ball: VOLLEYBALL!'), does: alone('sbvolley') },
      { ch: '乒', word: '乒乓球', say: V('Nghe tiếng bóng nảy: 乒! 乓! 乒乓球: BÓNG BÀN. Viết chữ 乒!', 'Hear the ball bounce: 乒! 乓! 乒乓球: TABLE TENNIS. Write 乒!'), does: alone('sbpong') },
      { ch: '队', word: '队', say: V('阝 gò đất và 人 người: 队, một ĐỘI, một hàng người!', '阝, a mound, and 人, a person: 队, a TEAM, a line of people!'), does: alone('sbqueue') },
    ],
    after: V('操场 để chạy, 排球 đập qua lưới, 乒乓球 đánh trên bàn, 队 là đội và hàng!', 'A 操场 is for running, 排球 goes over a net, 乒乓球 on a table, and a 队 is a team or a line!'),
  })),
  rv_s80a_signs: field(impostor({
    who: 'sandy', words: ['操场', '排球', '乒乓球', '队', '花园', '礼物', '周末'], next: 'rv_s80a_hear1',
    say: V('Ai đó dán nhãn lên sân, mà mỗi lượt có một nhãn dán nhầm. Cái nào?', 'Somebody has labelled the field, and each time one label is wrong. Which one?'),
    after: V('Nhãn đúng hết rồi. Giờ nghe thầy đọc thông báo!', 'The labels are right. Now listen to the coach!'),
    rounds: [
      { said: V('Đúng! Sân có đường chạy là 操场. Thêm lượt nữa.', 'Right! The ground with a track is 操场. Once more.'), stands: [right('排球', 'sbvolley', 'Lưới và bóng: 排球 đúng rồi.', 'A net and a ball: 排球 is right.'), right('队', 'sbqueue', 'Đứng thành hàng: 队 đúng rồi.', 'Standing in line: 队 is right.'), lie('花园', 'sbground', '操场')] },
      { said: V('Đúng! Bàn nhỏ, bóng nhỏ là 乒乓球. Lượt cuối.', 'Right! A small table and a small ball: 乒乓球. Last one.'), stands: [lie('礼物', 'sbpong', '乒乓球'), right('操场', 'sbground', 'Đường chạy: 操场 đúng rồi.', 'A running track: 操场 is right.'), right('排球', 'sbvolley', 'Qua lưới: 排球 đúng rồi.', 'Over the net: 排球 is right.')] },
      { said: V('', ''), stands: [right('乒乓球', 'sbpong', 'Bóng nhỏ trên bàn: 乒乓球 đúng rồi.', 'A small ball on a table: 乒乓球 is right.'), lie('周末', 'sbqueue', '队'), right('操场', 'sbground', 'Sân tập: 操场 đúng rồi.', 'The sports ground: 操场 is right.')] },
    ],
  })),
  rv_s80a_hear1: field(heard(COACH, hearFour({
    row: FOUR_A, calls: CALLS_A, next: 'rv_s80a_ink1', name: () => COACH, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Thầy kể ai chơi gì ở đâu. Nghe rồi tới đúng hình!', 'The coach tells who plays what, and where. Listen, and go to the right picture!'),
    after: V('Sân tập, bóng chuyền, bóng bàn, hàng đội: rõ cả!', 'Sports ground, volleyball, table tennis, line: all clear!'),
  }))),
  rv_s80a_ink1: field(mend({
    who: 'tripitaka', words: ['操场', '排球', '乒乓球', '队'], trace: true, hide: true, next: 'rv_s80a_teach2',
    get only() { return { 操: PARTS.操, 排: PARTS.排 }; },
    holes: [
      { hz: '操场', at: 0, caption: V('sân tập', 'sports ground'), line: '操场' },
      { hz: '排球', at: 0, caption: V('bóng chuyền', 'volleyball'), line: '排球' },
      { hz: '乒乓球', at: 0, caption: V('bóng bàn', 'table tennis'), line: '乒乓球' },
      { hz: '队', at: 0, caption: V('đội, hàng', 'team, line'), line: '队' },
    ],
    say: i => [V('Biển chỉ sân bị mưa rửa mất chữ! “SÂN TẬP”: chữ đầu, 操.', 'The rain has washed the signs! “SPORTS GROUND”: the first character, 操.'), V('“BÓNG CHUYỀN”: chữ đầu, 排.', '“VOLLEYBALL”: the first character, 排.'), V('“BÓNG BÀN”: chữ đầu, 乒.', '“TABLE TENNIS”: the first character, 乒.'), V('“ĐỘI”: 队.', '“TEAM”: 队.')][i],
    after: V('Biển sân đọc được rồi. Giờ tới người trong đội.', 'The signs can be read. Now for the people in a team.'),
  })),
  rv_s80a_teach2: field(teach({
    who: 'tripitaka', next: 'rv_s80a_read',
    list: [
      { ch: '员', word: '队员', only: PARTS.员, say: V('口 ở trên có sẵn. Viết 贝 ở dưới: 员, người trong nhóm. 队 + 员: ĐỘI VIÊN!', '口 is on top. Write 贝 below: 员, a member. 队 + 员: a TEAM MEMBER!'), does: alone('sbmembers') },
      { ch: '长', word: '队长', say: V('长 là dài, mà cũng đọc zhǎng là người đứng đầu. 队 + 长: ĐỘI TRƯỞNG!', '长 is long, and read zhǎng it is a head. 队 + 长: a CAPTAIN!'), does: alone('sbcaptain') },
      { ch: '教', word: '教练', only: PARTS.教, say: V('Bên trái có sẵn. Viết 攵 bên phải: 教, dạy. 教 + 练 rèn: HUẤN LUYỆN VIÊN!', 'The left side is there. Write 攵 on the right: 教, to teach. 教 + 练, to train: a COACH!'), does: alone('sbcoach') },
    ],
    after: V('队员 chơi, 队长 dẫn đội, 教练 dạy cả đội.', 'A 队员 plays, a 队长 leads, and a 教练 teaches the team.'),
  })),
  rv_s80a_read: field(readTo({
    who: 'sandy', name: V('Thẻ tên trên ghế', 'Name cards on the bench'), label: GO, button: HERE, words: ['队员', '队长', '教练'], row: PEOPLE, next: 'rv_s80a_hear2',
    say: V('Ba tấm thẻ rơi trên ghế. Đọc từng tấm: nó nói về hình nào?', 'Three cards have dropped on the bench. Read each one: which picture is it about?'),
    after: V('Ba tấm thẻ, ba vai trong đội!', 'Three cards, three parts in a team!'),
    notices: [
      { line: 'rv_s80_captain', words: ['队长'], need: 'captain', meant: LINE_A.captain, said: V('Đúng: đội trưởng đeo băng C! Tấm tiếp theo.', 'Right: the captain with the C! Next card.') },
      { line: 'rv_s80_members', words: ['队员'], need: 'members', meant: LINE_A.members, said: V('Đúng: các đội viên! Còn một tấm.', 'Right: the players! One left.') },
      { line: 'rv_s80_coach', words: ['教练'], need: 'coach', meant: LINE_A.coach, said: V('', '') },
    ],
  })),
  rv_s80a_hear2: field(heard(NORTH, hearFour({
    row: PEOPLE, calls: PEOPLE_CALLS, next: 'rv_s80a_say', name: () => NORTH, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Đội trưởng bờ Bắc giới thiệu người của đội. Nghe rồi tới đúng hình!', 'The north captain introduces the team. Listen, and go to the right picture!'),
    after: V('Bạn biết ai là ai rồi!', 'You know who is who!'),
  }))),
  rv_s80a_say: field(counted(() => { turnA = 0; }, errands(beside(askA), {
    who: 'wukong', words: ['想', '打', '排球', '大家', '操场', '队', '她', '我们', '队长'], whole: true, next: 'rv_s80a_ink2',
    after: V('Ba câu, cả đội nghe theo.', 'Three sentences, and the team does as told.'), rounds: ASKS_A,
  }))),
  rv_s80a_ink2: field(mend({
    who: 'tripitaka', words: ['队员', '队长', '教练', '操场'], hide: true, next: 'rv_s80a_courts',
    get only() { return { 员: PARTS.员, 教: PARTS.教, 操: PARTS.操 }; },
    holes: [
      { hz: '队员', at: 1, caption: V('đội viên', 'team member'), line: '队员' },
      { hz: '队长', at: 1, caption: V('đội trưởng', 'captain'), line: '队长' },
      { hz: '教练', at: 0, caption: V('huấn luyện viên', 'coach'), line: '教练' },
      { hz: '操场', at: 0, caption: V('sân tập', 'sports ground'), line: '操场' },
    ],
    say: i => [V('Viết danh sách tập từ trí nhớ! “ĐỘI VIÊN”: chữ cuối, 员.', 'Write the practice list from memory! “TEAM MEMBER”: the last character, 员.'), V('“ĐỘI TRƯỞNG”: chữ cuối, 长.', '“CAPTAIN”: the last character, 长.'), V('“HUẤN LUYỆN VIÊN”: chữ đầu, 教.', '“COACH”: the first character, 教.'), V('“SÂN TẬP”: chữ đầu, 操.', '“SPORTS GROUND”: the first character, 操.')][i],
    after: V('Danh sách đủ. Giờ phát loa cho mọi người về đúng chỗ!', 'The list is done. Now call everybody to the right place!'),
  })),
  rv_s80a_courts: field(heard(COACH, filling(COURTS, ANNOUNCED, {
    label: V('Nghe rồi tới đúng chỗ', 'Listen and go to the place'), words: ['排球', '乒乓球', '教练', '操场'], next: 'rv_s80a_badges', button: V('Mời tới đây', 'Send them here'), slip: 'gbbow',
    say: V('Loa phát lời gọi tập. Nghe xem thầy mời ai tới đâu!', 'The speaker gives the practice announcement. Listen for who goes where!'),
    oops: V('Cả đội chạy nhầm chỗ, Bát Giới vấp ngã. Nghe lại nhé.', 'The team runs to the wrong place and Pigsy trips. Listen again.'), after: V('Ai cũng về đúng chỗ!', 'Everybody is in the right place!'),
  }))),
  rv_s80a_badges: field(badges),
  rv_s80a_pig: field(readable(lies({
    words: ['乒乓球', '队员', '教练', '排球'], next: 'rv_s80a_end',
    say: V('Bát Giới làm bình luận viên. Lời hắn khớp hình thì tới 对, không khớp thì tới 不对!', 'Pigsy commentates. If what he says fits the picture, walk to 对. If not, to 不对!'),
    after: V('Bát Giới tự phong mình là huấn luyện viên. Không đội nào nhận.', 'Pigsy appoints himself coach. No team takes him.'),
    rounds: [
      { line: lineOf('rv_s80_pong'), honest: true, words: ['乒乓球'], no: V('Hai người bên bàn nhỏ: 打乒乓球 nói đúng!', 'Two people at the little table: 打乒乓球 is true!'), scene: () => show('sbpong', 1.4, .1, .95) },
      { line: lineOf('rv_s80_members'), honest: false, words: ['队员'], no: V('Đây là người thổi còi dạy bóng, đâu phải các đội viên!', 'That is somebody coaching with a whistle, and not the players!'), scene: () => show('sbcoach', 1.4, .1, .95) },
      { line: lineOf('rv_s80_coach'), honest: false, words: ['教练'], no: V('Đây là bốn người xếp hàng, đâu phải huấn luyện viên!', 'Those are four people in a line, and no coach!'), scene: () => show('sbqueue', 1.4, .1, .95) },
      { line: lineOf('rv_s80_volley'), honest: true, words: ['排球'], no: V('Cô đập bóng qua lưới: 打排球 nói đúng!', 'She hits the ball over the net: 打排球 is true!'), scene: () => show('sbvolley', 1.4, .1, .95) },
    ],
  }))),
  rv_s80a_end: field({
    who: 'wukong', read: true, apart: true, next: 'rv_s80b_intro', watch: () => ROOM, card: () => wonCard(SPORT_A, g),
    enter: () => { show('sbteam', -2.6, -3.8, .95); coach(-.1, -2.7, { r: .4, mood: 'cheer' }); north(1.8, -2.6, { r: -.5 }); place(4.9, .6); tomorrow(...SPORT_A); sfx.win(); },
    say: V('Hai đội đã về đủ chỗ. Trận đấu bắt đầu, con cá trên bảng nhảy liên hồi. Nghỉ ở đây hay đi tiếp?', 'Both teams are in place. The match begins, and the fish on the board keeps jumping. Rest here, or go on?'),
  }),
};

// ---- Chapter 80B: Who beat whom --------------------------------------------------------------------------------------------------------------
const FOUR_B: Row = {
  club: one(0, 'sbclub', 'Cả đội mặc áo xanh ôm cúp: 学校的球队赢了.', 'A team in green with a cup: 学校的球队赢了.', .9),
  fan: one(1, 'sbfan', 'Người cầm cờ, hô cổ vũ: 热情的球迷.', 'Somebody waving a flag and cheering: 热情的球迷.', .9),
  enter: one(2, 'sbenter', 'Một người điền phiếu báo danh: 报名参赛.', 'Somebody filling in an entry form: 报名参赛.', .9),
  contest: one(3, 'sbcontest', 'Sân khấu lớn, micro và chiếc cúp: 演讲大赛.', 'A big stage, a microphone and a cup: 演讲大赛.', .9),
};
const LINE_B = {
  club: V('我们学校的球队赢了比赛: ĐỘI BÓNG của trường.', '我们学校的球队赢了比赛: the school TEAM.'),
  fan: V('他是一个非常热情的球迷: NGƯỜI HÂM MỘ.', '他是一个非常热情的球迷: a keen FAN.'),
  enter: V('很多学生报名参赛了: đăng ký THAM GIA THI ĐẤU.', '很多学生报名参赛了: signed up to COMPETE.'),
  contest: V('她参加了中文演讲大赛: một GIẢI THI LỚN.', '她参加了中文演讲大赛: a big CONTEST.'),
  compete: V('市场竞争越来越激烈: CẠNH TRANH gay gắt.', '市场竞争越来越激烈: fierce COMPETITION.'),
  beat: V('我们的球队打败了对手: ĐÁNH BẠI đối thủ.', '我们的球队打败了对手: BEAT the opponents.'),
  lost: V('虽然我们输了比赛: chúng tôi THUA.', '虽然我们输了比赛: we LOST.'),
};
const CALLS_B: Call[] = [
  { need: 'contest', words: ['大赛'], short: 'rv_s80_contest', full: 'rv_s80_contest_not', meant: LINE_B.contest },
  { need: 'club', words: ['球队'], short: 'rv_s80_club', full: 'rv_s80_club_not', meant: LINE_B.club },
  { need: 'enter', words: ['参赛'], short: 'rv_s80_enter', full: 'rv_s80_enter_not', meant: LINE_B.enter },
  { need: 'fan', words: ['球迷'], short: 'rv_s80_fan', full: 'rv_s80_fan_not', meant: LINE_B.fan },
];
const MATCHES: Row = {
  compete: one(0, 'sbcompete', 'Hai quầy hàng đua nhau, mũi tên chọi nhau: 市场竞争.', 'Two stalls racing each other: 市场竞争.', .9),
  beat: one(1, 'sbbeat', 'Đội xanh giơ tay, đội đỏ ngồi bệt: 打败了对手.', 'Green with arms up, red on the ground: 打败了对手.', .9),
  spare: spare(2),
  lost: one(3, 'sblost', 'Tỉ số 1:3, đội đỏ vẫn cười: 输了比赛，但很开心.', 'The score is 1:3 and the red team still smiles: 输了比赛，但很开心.', .9),
};
const MATCH_CALLS: Call[] = [
  { need: 'lost', words: ['输'], short: 'rv_s80_lost', full: 'rv_s80_lost_not', meant: LINE_B.lost },
  { need: 'compete', words: ['竞争'], short: 'rv_s80_compete', full: 'rv_s80_compete_not', meant: LINE_B.compete },
  { need: 'beat', words: ['打败'], short: 'rv_s80_beat', full: 'rv_s80_beat_not', meant: LINE_B.beat },
];

let turnB = 0;
const askB = (): void => { south(-3.6, .2, { r: .4, mood: turnB === 0 ? 'wave' : '' }); show((['sbbeat', 'sblost', 'sbenter'] as const)[turnB] ?? 'sbenter', 3.6, -.3, .7); };
const doB = acts(south, () => turnB, ['sbbeat', 'sblost', 'sbenter']);
const actB = (_: string[], ok: boolean): void => { doB(ok); if (ok) turnB++; };
const ASKS_B: Errand[] = [
  { slots: [['我们队', '我们的猫'], ['打败了', '吃掉了'], ['他们队', '他们的饭']], want: ['我们队', '打败了', '他们队'], about: ['队', '打败', '他们'], line: lineOf('rv_s80_ask_beat'), does: actB,
    say: V('Đội trưởng bờ Nam hỏi kết quả lượt đầu. Nói: ĐỘI CHÚNG TÔI ĐÃ ĐÁNH BẠI ĐỘI HỌ.', 'The south captain asks about the first round. Say: OUR TEAM BEAT THEIR TEAM.'), said: V('Đúng! Ai đứng trước 打败 là người thắng. Lượt sau thì sao?', 'Right! Whoever stands before 打败 won. And the next round?'),
    gag: got => told(got.join(''), `${{ 我们队: 'Đội chúng tôi', 我们的猫: 'Con mèo của chúng tôi' }[got[0]]} ${{ 打败了: 'đã đánh bại', 吃掉了: 'đã ăn mất' }[got[1]]} ${{ 他们队: 'đội họ', 他们的饭: 'cơm của họ' }[got[2]]}.`, `${{ 我们队: 'Our team', 我们的猫: 'Our cat' }[got[0]]} ${{ 打败了: 'beat', 吃掉了: 'ate up' }[got[1]]} ${{ 他们队: 'their team', 他们的饭: 'their dinner' }[got[2]]}.`, [
      V('Con mèo ngẩng đầu nhận cúp. ĐỘI CHÚNG TÔI là 我们队.', 'The cat lifts its head to receive the cup. OUR TEAM is 我们队.'), V('Bát Giới liếm mép, đội kia bỏ chạy. ĐÁNH BẠI là 打败.', 'Pigsy licks his lips and the other side runs away. To BEAT is 打败.'), V('Đội ấy đói meo cả buổi tối. ĐỘI HỌ là 他们队.', 'The other side goes hungry all evening. THEIR TEAM is 他们队.')], got, ['我们队', '打败了', '他们队']) },
  { slots: [['虽然', '因为'], ['我们输了', '我们睡了'], ['但很开心', '但很好吃']], want: ['虽然', '我们输了', '但很开心'], about: ['虽然', '输', '开心'], line: lineOf('rv_s80_ask_lost'), does: actB,
    say: V('Lượt sau đội xanh bị dẫn trước, mà ai cũng cười. Nói: TUY CHÚNG TÔI THUA, NHƯNG RẤT VUI.', 'In the next round the green side trails, and yet they all smile. Say: ALTHOUGH WE LOST, WE ARE HAPPY.'), said: V('Đúng! 虽然… 但… nối hai điều trái nhau. Câu cuối.', 'Right! 虽然… 但… joins two things that pull apart. Last one.'),
    gag: got => told(got.join(''), `${{ 虽然: 'Tuy', 因为: 'Vì' }[got[0]]} ${{ 我们输了: 'chúng tôi thua', 我们睡了: 'chúng tôi ngủ' }[got[1]]}, ${{ 但很开心: 'nhưng rất vui', 但很好吃: 'nhưng rất ngon' }[got[2]]}.`, `${{ 虽然: 'Although', 因为: 'Because' }[got[0]]} ${{ 我们输了: 'we lost', 我们睡了: 'we fell asleep' }[got[1]]}, ${{ 但很开心: 'we are happy', 但很好吃: 'it is tasty' }[got[2]]}.`, [
      V('Cả đội ngơ ngác: thua là lý do để vui ư? TUY là 虽然.', 'The team stares: is losing the reason to be glad? ALTHOUGH is 虽然.'), V('Cả đội ngủ khò giữa sân. THUA là 输.', 'The whole team snores on the field. To LOSE is 输.'), V('Bát Giới nếm thử trận thua. VUI là 开心.', 'Pigsy tastes the defeat. HAPPY is 开心.')], got, ['虽然', '我们输了', '但很开心']) },
  { slots: [['很多学生', '很多小鱼'], ['报名', '忘记'], ['参赛了', '回家了']], want: ['很多学生', '报名', '参赛了'], about: ['学生', '报名', '参赛'], line: lineOf('rv_s80_ask_enter'), does: actB,
    say: V('Đội trưởng ghi giải tới. Nói: NHIỀU HỌC SINH ĐÃ ĐĂNG KÝ THI ĐẤU.', 'The captain writes up the next contest. Say: MANY PUPILS HAVE SIGNED UP TO COMPETE.'),
    gag: got => told(got.join(''), `${{ 很多学生: 'Nhiều học sinh', 很多小鱼: 'Nhiều cá con' }[got[0]]} ${{ 报名: 'đăng ký', 忘记: 'quên' }[got[1]]} ${{ 参赛了: 'thi đấu', 回家了: 'về nhà' }[got[2]]}.`, `${{ 很多学生: 'Many pupils', 很多小鱼: 'Many little fish' }[got[0]]} ${{ 报名: 'signed up', 忘记: 'forgot' }[got[1]]}: ${{ 参赛了: 'to compete', 回家了: 'and went home' }[got[2]]}.`, [
      V('Đàn cá xếp hàng nộp phiếu, ướt hết giấy. HỌC SINH là 学生.', 'The fish queue up with their forms and soak the paper. PUPILS are 学生.'), V('Phiếu trắng trơn, cả bọn gãi đầu. ĐĂNG KÝ là 报名.', 'The forms stay blank and they scratch their heads. To SIGN UP is 报名.'), V('Cả lớp xách cặp về nhà, sân vắng tanh. THI ĐẤU là 参赛.', 'The class takes its bags home and the field is empty. To COMPETE is 参赛.')], got, ['很多学生', '报名', '参赛了']) },
];

/** The board after each report: both teams stay in the picture, whoever won. */
const BOARDS: Row = {
  t: one(0, 'sbboardt', 'Bảng này hai đội bằng điểm, 2:2.', 'This board has the teams level, 2:2.', .9),
  n: one(1, 'sbboardn', 'Bảng này đội Bắc nhiều điểm hơn: 北 thắng.', 'This board has more points for the north: 北 won.', .9),
  z: one(2, 'sbboardz', 'Bảng này chưa đấu, 0:0.', 'This board is from before the match, 0:0.', .9),
  s: one(3, 'sbboards', 'Bảng này đội Nam nhiều điểm hơn: 南 thắng.', 'This board has more points for the south: 南 won.', .9),
};

/** Sentences of the match report with a word gone. */
const REPORT: Scene[] = [
  { strip: 'sbseqenter', start: '很多学生报名参□了。', want: '赛', signs: ['长', '赛', '迷'], line: 'rv_s80_enter', words: ['参赛'], about: V('Học sinh xếp hàng bên phiếu báo danh.', 'Pupils wait beside an entry form.'), said: V('Đúng: 参赛! Dòng tiếp theo.', 'Right: 参赛! Next line.'),
    oops: { 长: ['sbcaptain', V('队长 là đội trưởng. 参长 không phải một từ nào cả!', '队长 is a captain. 参长 is no word at all!')], 迷: ['sbfan', V('迷 đi sau 球 thành 球迷. Còn 参迷 thì nghe chẳng ai hiểu gì cả!', '迷 follows 球 to make 球迷. Nobody would know what 参迷 is!')] } },
  { strip: 'sbseqbeat', start: '我们的球队打□了对手。', want: '败', signs: ['败', '球', '长'], line: 'rv_s80_beat', words: ['打败'], about: V('Một đội mừng rỡ, đội kia ngồi bệt.', 'One side rejoices and the other sits down.'), said: V('Đúng: 打败! Còn hai dòng.', 'Right: 打败! Two lines left.'),
    oops: { 球: ['sbclub', V('打球了对手? Đánh bóng thì không đánh đối thủ!', '打球了对手? You play ball, you don’t play your opponents like one!')], 长: ['sbcaptain', V('打长 không phải một từ. Thắng đối thủ là 打败!', '打长 is no word. To beat the opponents is 打败!')] } },
  { strip: 'sbseqlost', start: '虽然我们□了比赛，但大家都很开心。', want: '输', signs: ['队', '奖', '输'], line: 'rv_s80_lost', words: ['输'], about: V('Bảng ghi 1:3, mà ai cũng vui.', 'The board says 1:3, and everybody is glad.'), said: V('Đúng: 输了! Dòng cuối.', 'Right: 输了! Last line.'),
    oops: { 队: ['sbqueue', V('队 là đội, là hàng. “队了比赛” thì không nói được!', '队 is a team or a line. 队了比赛 cannot be said!')], 奖: ['sbprizes', V('奖 là giải thưởng. Ở đây là thua: 输!', '奖 is a prize. Here they lost: 输!')] } },
  { strip: 'sbseqfan', start: '他是一个非常热情的球□。', want: '迷', signs: ['场', '迷', '队'], line: 'rv_s80_fan', words: ['球迷'], about: V('Một người cầm cờ hò reo một mình.', 'One person waving a flag and cheering.'), said: V('', ''),
    oops: { 场: ['sbground', V('球场 là sân bóng. Người thì không phải một cái sân!', '球场 is a pitch. A person is not a pitch!')], 队: ['sbclub', V('球队 là cả đội. Đây chỉ có một người hâm mộ: 球迷!', '球队 is a whole team. This is one fan: 球迷!')] } },
];

const TWO: Record<string, Step> = {
  rv_s80b_intro: field(halves(tell({
    who: 'villager', name: () => SOUTH, line: () => 'rv_s80_who', next: 'rv_s80b_teach1', watch: ROOM,
    enter: () => { fresh(); show('sbboard', -2.6, -3.8, .95); south(-.1, -2.6, { r: -.2, mood: 'wave' }); north(1.8, -2.6, { r: -.4 }); place(4.9, .7); },
    text: () => V('Trận đấu xong, bản tường thuật bay tứ tung. Đội trưởng bờ Nam nhìn con cá vẫn nhảy rồi hỏi: “谁打败了谁？”', 'The match is over and the report has blown everywhere. The south captain watches the fish still jumping and asks: “谁打败了谁？”'),
  }))),
  rv_s80b_teach1: field(teach({
    who: 'sandy', next: 'rv_s80b_signs',
    list: [
      { ch: '球', word: '球队', only: PARTS.球, say: V('王 có sẵn. Viết 求: 球, quả bóng. 球 + 队: ĐỘI BÓNG!', '王 is there. Write 求: 球, a ball. 球 + 队: a ball TEAM!'), does: alone('sbclub') },
      { ch: '迷', word: '球迷', say: V('米 gạo trên đường 辶: 迷, mê. 球 + 迷: người MÊ BÓNG, người hâm mộ!', '米, rice, on the road, 辶: 迷, to be lost in. 球 + 迷: a FAN, lost in ball games!'), does: alone('sbfan') },
      { ch: '参', word: '参赛', say: V('参 là góp mặt. 参 + 赛 cuộc đua: THAM GIA THI ĐẤU!', '参 is to join. 参 + 赛, a contest: to COMPETE!'), does: alone('sbenter') },
      { ch: '赛', word: '大赛', only: PARTS.赛, say: V('Phần trên có sẵn. Viết 贝 ở dưới: 赛, cuộc đua. 大 + 赛: GIẢI THI LỚN!', 'The top is there. Write 贝 below: 赛, a contest. 大 + 赛: a MAJOR CONTEST!'), does: alone('sbcontest') },
    ],
    after: V('球队 thi đấu, 球迷 cổ vũ, 参赛 là vào thi, 大赛 là giải lớn.', 'A 球队 plays, a 球迷 cheers, to 参赛 is to enter, and a 大赛 is a big contest.'),
  })),
  rv_s80b_signs: field(impostor({
    who: 'sandy', words: ['球队', '球迷', '参赛', '大赛', '照片', '花园', '礼物'], next: 'rv_s80b_hear1',
    say: V('Gió thổi nhãn dán lộn xộn, mỗi lượt có một cái sai. Cái nào?', 'The wind has muddled the labels, and each time one is wrong. Which one?'),
    after: V('Nhãn đúng hết rồi. Giờ nghe nhé!', 'The labels are right. Now listen!'),
    rounds: [
      { said: V('Đúng! Người vẫy cờ là 球迷. Thêm lượt nữa.', 'Right! The one with the flag is a 球迷. Once more.'), stands: [right('球队', 'sbclub', 'Cả đội ôm cúp: 球队 đúng rồi.', 'A team with a cup: 球队 is right.'), lie('照片', 'sbfan', '球迷'), right('参赛', 'sbenter', 'Điền phiếu vào thi: 参赛 đúng rồi.', 'Signing up to take part: 参赛 is right.')] },
      { said: V('Đúng! Sân khấu to là 大赛. Lượt cuối.', 'Right! The big stage is a 大赛. Last one.'), stands: [right('球迷', 'sbfan', 'Cổ vũ hết mình: 球迷 đúng rồi.', 'Cheering hard: 球迷 is right.'), right('球队', 'sbclub', 'Đội mặc chung áo: 球队 đúng rồi.', 'A team in one colour: 球队 is right.'), lie('花园', 'sbcontest', '大赛')] },
      { said: V('', ''), stands: [lie('礼物', 'sbenter', '参赛'), right('大赛', 'sbcontest', 'Giải lớn: 大赛 đúng rồi.', 'A big contest: 大赛 is right.'), right('球迷', 'sbfan', 'Người hâm mộ: 球迷 đúng rồi.', 'A fan: 球迷 is right.')] },
    ],
  })),
  rv_s80b_hear1: field(heard(SOUTH, hearFour({
    row: FOUR_B, calls: CALLS_B, next: 'rv_s80b_ink1', name: () => SOUTH, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Đội trưởng bờ Nam đọc từng câu trong bản tường thuật. Nghe rồi tới đúng hình!', 'The south captain reads the report line by line. Listen, and go to the right picture!'),
    after: V('Đội, người hâm mộ, dự thi, giải lớn: rõ cả!', 'Team, fan, taking part and contest, all clear!'),
  }))),
  rv_s80b_ink1: field(mend({
    who: 'tripitaka', words: ['球队', '球迷', '参赛', '大赛'], trace: true, hide: true, next: 'rv_s80b_teach2',
    get only() { return { 球: PARTS.球, 赛: PARTS.赛 }; },
    holes: [
      { hz: '球队', at: 0, caption: V('đội bóng', 'ball team'), line: '球队' },
      { hz: '球迷', at: 1, caption: V('người hâm mộ', 'fan'), line: '球迷' },
      { hz: '参赛', at: 0, caption: V('dự thi', 'to compete'), line: '参赛' },
      { hz: '大赛', at: 1, caption: V('giải lớn', 'major contest'), line: '大赛' },
    ],
    say: i => [V('Mực tường thuật nhòe rồi! “ĐỘI BÓNG”: chữ đầu, 球.', 'The report has smudged! “BALL TEAM”: the first character, 球.'), V('“NGƯỜI HÂM MỘ”: chữ cuối, 迷.', '“FAN”: the last character, 迷.'), V('“DỰ THI”: chữ đầu, 参.', '“TO COMPETE”: the first character, 参.'), V('“GIẢI LỚN”: chữ cuối, 赛.', '“MAJOR CONTEST”: the last character, 赛.')][i],
    after: V('Đọc lại được rồi. Giờ xem thắng thua.', 'It can be read again. Now for winning and losing.'),
  })),
  rv_s80b_teach2: field(teach({
    who: 'tripitaka', next: 'rv_s80b_read',
    list: [
      { ch: '竞', word: '竞争', only: PARTS.竞, say: V('立 đứng ở trên có sẵn. Viết 兄 ở dưới: 竞, đua. 竞 + 争 giành: CẠNH TRANH!', '立, to stand, is on top. Write 兄 below: 竞, to race. 竞 + 争, to fight for: to COMPETE!'), does: alone('sbcompete') },
      { ch: '败', word: '打败', say: V('贝 của cải bị 攵 đánh: 败, thua. 打 + 败: ĐÁNH BẠI người ta!', '贝, treasure, gets a knock, 攵: 败, defeat. 打 + 败: to BEAT somebody!'), does: alone('sbbeat') },
      { ch: '输', word: '输', only: PARTS.输, say: V('Bên phải có sẵn. Viết 车 cái xe ở bên trái: 输, chở đi mất, THUA!', 'The right side is there. Write 车, a cart, on the left: 输, to cart away, to LOSE!'), does: alone('sblost') },
    ],
    after: V('竞争 là đua nhau, 打败 là thắng người ta, 输 là thua.', 'To 竞争 is to vie, to 打败 is to beat somebody, and to 输 is to lose.'),
  })),
  rv_s80b_read: field(readTo({
    who: 'sandy', name: V('Mẩu tường thuật', 'Scraps of the report'), label: GO, button: HERE, words: ['竞争', '打败', '输'], row: MATCHES, next: 'rv_s80b_hear2',
    say: V('Ba mẩu giấy bay về. Đọc từng mẩu: nó nói về hình nào?', 'Three scraps blow back. Read each one: which picture is it about?'),
    after: V('Ba mẩu, ba chuyện thắng thua!', 'Three scraps, three tales of winning and losing!'),
    notices: [
      { line: 'rv_s80_beat', words: ['打败'], need: 'beat', meant: LINE_B.beat, said: V('Đúng: đội xanh thắng đối thủ! Mẩu tiếp.', 'Right: the green side beat them! Next scrap.') },
      { line: 'rv_s80_lost', words: ['输'], need: 'lost', meant: LINE_B.lost, said: V('Đúng: thua mà vẫn cười! Còn một mẩu.', 'Right: lost and still smiling! One left.') },
      { line: 'rv_s80_compete', words: ['竞争'], need: 'compete', meant: LINE_B.compete, said: V('', '') },
    ],
  })),
  rv_s80b_hear2: field(heard(NORTH, hearFour({
    row: MATCHES, calls: MATCH_CALLS, next: 'rv_s80b_report', name: () => NORTH, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Đội trưởng bờ Bắc đọc to ba mẩu. Nghe rồi tới đúng hình!', 'The north captain reads the three scraps aloud. Listen, and go to the right picture!'),
    after: V('Nghe mà không nhìn chữ cũng được!', 'You can do it by ear, without the writing!'),
  }))),
  rv_s80b_report: field(finishing(REPORT, {
    who: 'sandy', name: () => V('Bản tường thuật thủng lỗ', 'A report with holes'), label: V('Chữ nào còn thiếu?', 'Which word is missing?'), words: ['参赛', '打败', '输', '球迷'], next: 'rv_s80b_ink2', ask: V('Chọn chữ còn thiếu!', 'Choose the missing word!'), size: .95, from: .45,
    after: V('Bản tường thuật lành lặn. Giờ chép kết quả vào sổ.', 'The report is whole. Now copy the result into the book.'),
  })),
  rv_s80b_ink2: field(mend({
    who: 'tripitaka', words: ['竞争', '打败', '输', '球迷'], hide: true, next: 'rv_s80b_say',
    get only() { return { 竞: PARTS.竞, 输: PARTS.输 }; },
    holes: [
      { hz: '竞争', at: 0, caption: V('cạnh tranh', 'to compete'), line: '竞争' },
      { hz: '打败', at: 1, caption: V('đánh bại', 'to beat'), line: '打败' },
      { hz: '输', at: 0, caption: V('thua', 'to lose'), line: '输' },
      { hz: '球迷', at: 1, caption: V('người hâm mộ', 'fan'), line: '球迷' },
    ],
    say: i => [V('Chép lại kết quả từ trí nhớ! “CẠNH TRANH”: chữ đầu, 竞.', 'Copy the result from memory! “TO COMPETE”: the first character, 竞.'), V('“ĐÁNH BẠI”: chữ cuối, 败.', '“TO BEAT”: the last character, 败.'), V('“THUA”: 输.', '“TO LOSE”: 输.'), V('“NGƯỜI HÂM MỘ”: chữ cuối, 迷.', '“FAN”: the last character, 迷.')][i],
    after: V('Kết quả đã chép. Giờ nói lại cho mọi người nghe.', 'The result is copied. Now tell it to everybody.'),
  })),
  rv_s80b_say: field(counted(() => { turnB = 0; }, errands(beside(askB), {
    who: 'wukong', words: ['队', '打败', '他们', '虽然', '输', '开心', '学生', '报名', '参赛'], whole: true, next: 'rv_s80b_pig',
    after: V('Ba câu, bản tường thuật chép đủ.', 'Three sentences, and the report has them all.'), rounds: ASKS_B,
  }))),
  rv_s80b_pig: field(readable(lies({
    words: ['球队', '竞争', '打败', '大赛'], next: 'rv_s80b_score',
    say: V('Bát Giới đoán mỗi hình nói gì. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy guesses what each picture says. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới bảo hắn là 球迷 trung thành nhất: hội nào có đồ ăn hắn cũng cổ vũ.', 'Pigsy says he is the truest 球迷: he cheers for whichever side has snacks.'),
    rounds: [
      { line: lineOf('rv_s80_club'), honest: false, words: ['球队'], no: V('Đây là phiếu báo danh, đâu phải đội bóng thắng trận!', 'That is an entry form, and no team that won!'), scene: () => show('sbenter', 1.4, .1, .95) },
      { line: lineOf('rv_s80_compete'), honest: false, words: ['竞争'], no: V('Đây là người cầm cờ cổ vũ, đâu phải chợ đua nhau!', 'That is a fan with a flag, and no market at odds!'), scene: () => show('sbfan', 1.4, .1, .95) },
      { line: lineOf('rv_s80_beat'), honest: true, words: ['打败'], no: V('Đội xanh giơ tay, đội đỏ ngồi: 打败了对手 nói đúng!', 'Green with arms up and red sitting down: 打败了对手 is true!'), scene: () => show('sbbeat', 1.4, .1, .95) },
      { line: lineOf('rv_s80_contest'), honest: true, words: ['大赛'], no: V('Sân khấu, micro, cúp lớn: 演讲大赛 nói đúng!', 'A stage, a microphone and a big cup: 演讲大赛 is true!'), scene: () => show('sbcontest', 1.4, .1, .95) },
    ],
  }))),
  rv_s80b_score: field(readTo({
    who: 'sandy', name: V('Bảng tỉ số hai bờ', 'The scoreboard of both banks'), label: V('Bảng nào đúng với câu này?', 'Which board is true to this line?'), button: V('Treo bảng này', 'Hang this board'), words: ['打败', '输'], row: BOARDS, next: 'rv_s80b_end',
    say: V('Người thua vẫn đứng trên bảng. Đọc kỹ: ai đứng đầu câu, ai thắng?', 'The losers stay on the board. Read carefully: who starts the sentence, and who won?'),
    after: V('北队打败了南队, 南队输给了北队: đổi người đứng đầu câu mà bên thắng vẫn là đội Bắc.', '北队打败了南队 and 南队输给了北队: the sentence starts with another team, and the north still won.'),
    notices: [
      { line: 'rv_s80_north_beat', words: ['打败'], need: 'n', meant: V('北队打败了南队: đội BẮC đánh bại đội Nam, Bắc thắng.', '北队打败了南队: the NORTH beat the South, so the north won.'), said: V('Đúng: 打败 thì người đứng trước thắng. Câu đảo ngược!', 'Right: before 打败 stands the winner. Now it is turned round!') },
      { line: 'rv_s80_south_beat', words: ['打败'], need: 's', meant: V('南队打败了北队: lần này đội NAM thắng.', '南队打败了北队: this time the SOUTH won.'), said: V('Đúng: đổi chỗ hai đội thì đổi người thắng. Câu cuối.', 'Right: swap the teams and you swap the winner. Last one.') },
      { line: 'rv_s80_south_lost', words: ['输'], need: 'n', meant: V('南队输给了北队: đội Nam THUA, nên đội Bắc thắng.', '南队输给了北队: the south LOST, so the north won.'), said: V('', '') },
    ],
  })),
  rv_s80b_end: field({
    who: 'wukong', read: true, apart: true, next: 'rv_s80c_intro', watch: () => ROOM, card: () => wonCard(SPORT_B, g),
    enter: () => { show('sbboardn', -2.6, -3.8, .95); north(-.1, -2.7, { r: .4, mood: 'cheer' }); south(1.8, -2.6, { r: -.5 }); place(4.9, .6); tomorrow(...SPORT_B); sfx.win(); },
    say: V('Kết quả hiện cả hai bờ: đội Bắc thắng, đội Nam vẫn đứng đó. Mà đèn thưởng còn tối. Nghỉ ở đây hay đi tiếp?', 'The result shows on both banks: the north won, and the south still stands there. But the prize lamp is dark. Rest here, or go on?'),
  }),
};

// ---- Chapter 80C: The hidden prize -----------------------------------------------------------------------------------------------------------
const FOUR_C: Row = {
  won: one(0, 'sbwon', 'Lớp nhảy lên reo mừng sau trận bóng: 比赛中赢了.', 'A class leaps for joy after the match: 比赛中赢了.', .9),
  spare: spare(1),
  respect: one(2, 'sbrespect', 'Một người đứng giữa, ai cũng vỗ tay: 赢得了大家的尊重.', 'One person in the middle and everybody clapping: 赢得了大家的尊重.', .9),
  prizes: one(3, 'sbprizes', 'Nhiều tấm giấy khen treo tường: 领了不少奖.', 'A wall of certificates: 领了不少奖.', .9),
};
const LINE_C = {
  won: V('我们班在足球比赛中赢了: THẮNG một trận.', '我们班在足球比赛中赢了: WON a match.'),
  respect: V('他的真诚和努力赢得了大家的尊重: GIÀNH ĐƯỢC sự tôn trọng.', '他的真诚和努力赢得了大家的尊重: EARNED respect.'),
  prizes: V('她今年在学校领了不少奖: GIẢI THƯỞNG.', '她今年在学校领了不少奖: AWARDS.'),
  award: V('他的照片在比赛中获奖了: ĐOẠT GIẢI.', '他的照片在比赛中获奖了: WON A PRIZE.'),
  bonus: V('他用年终奖金买了新手机: TIỀN THƯỞNG.', '他用年终奖金买了新手机: a BONUS.'),
  cheer: V('老师经常鼓励我们多开口说中文: ĐỘNG VIÊN.', '老师经常鼓励我们多开口说中文: ENCOURAGES.'),
};
const CALLS_C: Call[] = [
  { need: 'prizes', words: ['奖'], short: 'rv_s80_prizes', full: 'rv_s80_prizes_not', meant: LINE_C.prizes },
  { need: 'won', words: ['赢'], short: 'rv_s80_won', full: 'rv_s80_won_not', meant: LINE_C.won },
  { need: 'respect', words: ['赢得'], short: 'rv_s80_respect', full: 'rv_s80_respect_not', meant: LINE_C.respect },
];
const PRIZE: Row = {
  award: one(0, 'sbaward', 'Bức ảnh lồng khung đeo huy chương: 照片在比赛中获奖.', 'A framed photograph with a medal: 照片在比赛中获奖.', .9),
  bonus: one(1, 'sbbonus', 'Phong bì tiền thưởng đổi lấy điện thoại: 年终奖金.', 'A bonus envelope turned into a phone: 年终奖金.', .9),
  spare: spare(2),
  cheer: one(3, 'sbcheer', 'Thầy vỗ vai bạn nhỏ, bạn mở miệng nói: 鼓励我们说中文.', 'A teacher pats a pupil who starts to speak: 鼓励我们说中文.', .9),
};
const PRIZE_CALLS: Call[] = [
  { need: 'cheer', words: ['鼓励'], short: 'rv_s80_cheer', full: 'rv_s80_cheer_not', meant: LINE_C.cheer },
  { need: 'award', words: ['获奖'], short: 'rv_s80_award', full: 'rv_s80_award_not', meant: LINE_C.award },
  { need: 'bonus', words: ['奖金'], short: 'rv_s80_bonus', full: 'rv_s80_bonus_not', meant: LINE_C.bonus },
];

let turnC = 0;
const askC = (): void => { coach(-3.6, .2, { r: .4, mood: turnC === 0 ? 'wave' : '' }); show((['sbwon', 'sbaward', 'sbcheer'] as const)[turnC] ?? 'sbcheer', 3.6, -.3, .7); };
const doC = acts(coach, () => turnC, ['sbwon', 'sbaward', 'sbcheer']);
const actC = (_: string[], ok: boolean): void => { doC(ok); if (ok) turnC++; };
const ASKS_C: Errand[] = [
  { slots: [['我们班', '我们的猫'], ['在比赛中', '在梦里'], ['赢了', '睡了']], want: ['我们班', '在比赛中', '赢了'], about: ['班', '比赛', '赢'], line: lineOf('rv_s80_ask_won'), does: actC,
    say: V('Thầy chép công trạng. Nói: LỚP CHÚNG TÔI ĐÃ THẮNG TRONG TRẬN ĐẤU.', 'The coach writes down the deeds. Say: OUR CLASS WON THE MATCH.'), said: V('Đúng! 赢 đứng sau chỗ đấu. Câu tiếp theo.', 'Right! 赢 comes after where the contest was. Next.'),
    gag: got => told(got.join(''), `${{ 我们班: 'Lớp chúng tôi', 我们的猫: 'Con mèo của chúng tôi' }[got[0]]} ${{ 赢了: 'đã thắng', 睡了: 'đã ngủ' }[got[2]]} ${{ 在比赛中: 'trong trận đấu', 在梦里: 'trong mơ' }[got[1]]}.`, `${{ 我们班: 'Our class', 我们的猫: 'Our cat' }[got[0]]} ${{ 赢了: 'won', 睡了: 'slept' }[got[2]]} ${{ 在比赛中: 'in the match', 在梦里: 'in a dream' }[got[1]]}.`, [
      V('Con mèo nhận cúp rồi liếm chân. LỚP CHÚNG TÔI là 我们班.', 'The cat takes the cup and licks its paw. OUR CLASS is 我们班.'), V('Trận này không ai thấy. TRẬN ĐẤU là 比赛.', 'Nobody saw that match. A MATCH is 比赛.'), V('Cả đội ngủ say giữa trận. THẮNG là 赢.', 'The team sleeps through the match. To WIN is 赢.')], got, ['我们班', '在比赛中', '赢了']) },
  { slots: [['他的照片', '他的鞋子'], ['在比赛中', '在河里'], ['获奖了', '不见了']], want: ['他的照片', '在比赛中', '获奖了'], about: ['照片', '比赛', '获奖'], line: lineOf('rv_s80_ask_award'), does: actC,
    say: V('Một bức ảnh chụp đội Nam được treo lên. Nói: BỨC ẢNH CỦA ANH ẤY ĐOẠT GIẢI TRONG CUỘC THI.', 'A photograph of the south team is hung up. Say: HIS PHOTOGRAPH WON A PRIZE IN THE COMPETITION.'), said: V('Đúng! Còn lời động viên của thầy.', 'Right! And the coach’s encouragement.'),
    gag: got => told(got.join(''), `${{ 他的照片: 'Bức ảnh của anh ấy', 他的鞋子: 'Đôi giày của anh ấy' }[got[0]]} ${{ 获奖了: 'đoạt giải', 不见了: 'biến mất' }[got[2]]} ${{ 在比赛中: 'trong cuộc thi', 在河里: 'dưới sông' }[got[1]]}.`, `${{ 他的照片: 'His photograph', 他的鞋子: 'His shoes' }[got[0]]} ${{ 获奖了: 'won a prize', 不见了: 'vanished' }[got[2]]} ${{ 在比赛中: 'in the competition', 在河里: 'in the river' }[got[1]]}.`, [
      V('Đôi giày cũ bỗng được lên bục nhận giải. BỨC ẢNH là 照片.', 'An old pair of shoes climbs the podium. A PHOTOGRAPH is 照片.'), V('Con cá ôm giải bơi đi. CUỘC THI là 比赛.', 'A fish swims off with the prize. A COMPETITION is 比赛.'), V('Cái khung trống trơn, ai nấy đi tìm. ĐOẠT GIẢI là 获奖.', 'The frame is empty and everybody searches. To WIN A PRIZE is 获奖.')], got, ['他的照片', '在比赛中', '获奖了']) },
  { slots: [['老师', '小猫'], ['鼓励我们', '忘记我们'], ['多说中文', '多吃蛋糕']], want: ['老师', '鼓励我们', '多说中文'], about: ['老师', '鼓励', '中文'], line: lineOf('rv_s80_ask_cheer'), does: actC,
    say: V('Đội thua đứng lặng. Nói: THẦY GIÁO ĐỘNG VIÊN CHÚNG TÔI NÓI TIẾNG TRUNG NHIỀU HƠN.', 'The losing side stands quiet. Say: OUR TEACHER ENCOURAGES US TO SPEAK MORE CHINESE.'),
    gag: got => told(got.join(''), `${{ 老师: 'Thầy giáo', 小猫: 'Con mèo con' }[got[0]]} ${{ 鼓励我们: 'động viên chúng tôi', 忘记我们: 'quên chúng tôi' }[got[1]]} ${{ 多说中文: 'nói tiếng Trung nhiều hơn', 多吃蛋糕: 'ăn nhiều bánh hơn' }[got[2]]}.`, `${{ 老师: 'Our teacher', 小猫: 'The kitten' }[got[0]]} ${{ 鼓励我们: 'encourages us', 忘记我们: 'forgets us' }[got[1]]} to ${{ 多说中文: 'speak more Chinese', 多吃蛋糕: 'eat more cake' }[got[2]]}.`, [
      V('Con mèo kêu meo một tiếng dài, ai cũng cười. THẦY GIÁO là 老师.', 'The kitten gives one long mew and everybody laughs. A TEACHER is 老师.'), V('Thầy đi mất, cả đội gọi với theo. ĐỘNG VIÊN là 鼓励.', 'The teacher wanders off and the team calls after him. To ENCOURAGE is 鼓励.'), V('Bát Giới vỗ tay rầm rầm: bài tập tuyệt nhất! TIẾNG TRUNG là 中文.', 'Pigsy applauds: the best homework ever! CHINESE is 中文.')], got, ['老师', '鼓励我们', '多说中文']) },
];

type Glow = 'north' | 'south' | 'trainer' | 'bench';
const GLOWS: Spot<Glow>[] = [
  { k: 'trainer', x: -4.2, open: 'sbqdtrainer', full: 'sbldtrainer', is: V('Đây là thầy huấn luyện viên với chiếc cúp.', 'This is the coach with a cup.') },
  { k: 'south', x: -1.4, open: 'sbqdsouth', full: 'sbldsouth', is: V('Đây là đèn của đội Nam: 南.', 'This is the lamp of the south team: 南.') },
  { k: 'bench', x: 1.4, open: 'sbqdbench', full: 'sbldbench', is: V('Đây là ghế các đội viên đội Nam đang buồn.', 'This is the bench with the sad south players.') },
  { k: 'north', x: 4.2, open: 'sbqdnorth', full: 'sbldnorth', is: V('Đây là đèn của đội Bắc: 北.', 'This is the lamp of the north team: 北.') },
];
const LAST_WORDS: Told<Glow>[] = [
  { need: 'north', key: 'rv_s80_to_north', words: ['赢'], meant: V('今天赢的是北队: đội BẮC thắng.', '今天赢的是北队: the NORTH won.'), said: V('Đúng: đèn bắc sáng. Còn giải thưởng.', 'Right: the north lamp is lit. Now the prizes.') },
  { need: 'trainer', key: 'rv_s80_to_trainer', words: ['奖'], meant: V('这个奖是给北队教练的: GIẢI cho thầy.', '这个奖是给北队教练的: the PRIZE is for the coach.'), said: V('Đúng: thầy được giải. Còn đội Nam.', 'Right: the coach has the prize. Now the south team.') },
  { need: 'bench', key: 'rv_s80_to_bench', words: ['鼓励'], meant: V('请大家鼓励一下南队的队员: ĐỘNG VIÊN đội Nam.', '请大家鼓励一下南队的队员: CHEER the south players.'), said: V('Đúng: cả sân vỗ tay. Thông báo cuối!', 'Right: the whole field claps. The last announcement!') },
  { need: 'south', key: 'rv_s80_to_south', words: ['获奖'], meant: V('南队获奖了: đội NAM được giải.', '南队获奖了: the SOUTH team won a prize.'), said: V('', '') },
];

/** Sentences about the prize with a word gone. */
const GAPS: Scene[] = [
  { strip: 'sbseqrespect', start: '他的真诚和努力赢□了大家的尊重。', want: '得', signs: ['金', '队', '得'], line: 'rv_s80_respect', words: ['赢得'], about: V('Một người chân thành, ai cũng quý.', 'A sincere person whom everybody respects.'), said: V('Đúng: 赢得! Câu tiếp theo.', 'Right: 赢得! Next sentence.'),
    oops: { 金: ['sbbonus', V('奖金 là tiền thưởng. 赢金 thì không nói thế này!', '奖金 is prize money. 赢金 cannot go here!')], 队: ['sbclub', V('赢队 chẳng phải một từ. Giành được là 赢得!', '赢队 is no word. To earn is 赢得!')] } },
  { strip: 'sbseqbonus', start: '他用年终奖□买了新手机。', want: '金', signs: ['金', '队', '员'], line: 'rv_s80_bonus', words: ['奖金'], about: V('Phong bì đỏ đổi thành chiếc điện thoại.', 'A red envelope turns into a phone.'), said: V('Đúng: 奖金! Câu cuối.', 'Right: 奖金! Last sentence.'),
    oops: { 队: ['sbqueue', V('奖队 không phải tiền thưởng. Mua được điện thoại phải là 奖金!', '奖队 is no money. What buys a phone is a 奖金!')], 员: ['sbmembers', V('奖员 chẳng ai nói. 员 là người trong đội!', 'Nobody says 奖员. 员 is a member!')] } },
  { strip: 'sbseqcheer', start: '老师鼓□我们多说中文。', want: '励', signs: ['员', '励', '队'], line: 'rv_s80_ask_cheer', words: ['鼓励'], about: V('Thầy giục học trò mở miệng nói.', 'The teacher urges the pupils to speak up.'), said: V('', ''),
    oops: { 员: ['sbmembers', V('鼓员 không phải động viên. Thầy 鼓励 ta!', '鼓员 is not encouraging. The teacher 鼓励s us!')], 队: ['sbclub', V('鼓队 là một đội đánh trống. Còn câu này nói thầy 鼓励 học trò!', '鼓队 is a drum band. This sentence says the teacher 鼓励s the pupils!')] } },
];

/** What happened to the team that lost, drawn: only one picture is true to the sentence. It asks for no word, so it counts for none. */
const ENDS = [['cup', -2.8], ['leave', 0], ['both', 2.8]] as const;
const picture: Step = {
  who: 'villager', name: () => COACH, label: V('Hình nào đúng với câu này?', 'Which drawing is true to the sentence?'), next: 'rv_s80c_pig', apart: true, watch: () => FOUR,
  get line() { return lineOf('rv_s80_both'); },
  say: V('Đội Nam thua mà chiếc đèn thưởng lại sáng cho họ. Hình nào đúng với câu vừa nghe?', 'The south team lost, and yet the prize lamp shone for them. Which drawing is true to the sentence you hear?'),
  after: V('输了比赛，却赢得了尊重: thua trận, mà lại thắng được lòng người.', '输了比赛，却赢得了尊重: the match was lost, and respect was won.'),
  enter: () => { clearCloth(); clearProps(); show('sbboards', 0, -3.2, .9); for (const [k, x] of ENDS) show(`sbsay${k}`, x, -.7, .92); place(2.8, 4.8); },
  go: (): Target[] => ENDS.map(([k, x]): Target => ({ x, z: 1.1, reach: 1.3, y: 3.4, id: k, button: V('Chọn hình này', 'Choose this one'), ...k === 'both'
    ? { act: () => { clearCloth(); show('sbrespect', 0, -1.9, 1.1); north(-3.4, -1.3, { r: .4, mood: 'cheer' }); south(3.4, -1.3, { r: -.4, mood: 'cheer' }); burst(0, 2, -1.2, 34, GOLD); solved(lineOf('rv_s80_both')); } }
    : { no: k === 'cup' ? V('Ôm cúp thì là thắng rồi. Câu này nói 南队输了比赛: họ thua!', 'Holding the cup means winning. The sentence says 南队输了比赛: they lost!') : V('Thua rồi ai cũng bỏ đi thì sao 赢得大家的尊重? Phải có người vỗ tay!', 'If everybody walks off, how did they 赢得大家的尊重? Somebody has to clap!') } })),
};

const THREE: Record<string, Step> = {
  rv_s80c_intro: field(halves(tell({
    who: 'villager', name: () => COACH, line: () => 'rv_s80_cheer_up', next: 'rv_s80c_teach1', watch: ROOM,
    enter: () => { fresh(); show('sbboards', -2.6, -3.8, .95); coach(-.1, -2.6, { r: -.2, mood: 'wave' }); south(1.8, -2.6, { r: -.4, mood: 'sad' }); show('sblamp', 2.6, -3.8, .85); place(4.9, .7); },
    text: () => V('Đội Nam thua trận này, đèn thưởng bên bảng vẫn tối. Thầy vỗ vai đội trưởng bờ Nam: “输了没关系，你们打得很好！”', 'The south team lost this one, and the prize lamp by the board is still dark. The coach pats the south captain on the shoulder: “输了没关系，你们打得很好！”'),
  }))),
  rv_s80c_teach1: field(teach({
    who: 'sandy', next: 'rv_s80c_signs',
    list: [
      { ch: '赢', word: '赢', only: PARTS.赢, say: V('Phần trên và hai bên có sẵn. Viết 贝 ở giữa dưới: 赢, được của, THẮNG!', 'The top and sides are there. Write 贝 in the middle below: 赢, to get the treasure, to WIN!'), does: alone('sbwon') },
      { ch: '得', word: '赢得', only: PARTS.得, say: V('彳 bước chân có sẵn. Viết bên phải: 得, được. 赢 + 得: GIÀNH ĐƯỢC!', '彳, a step, is there. Write the right side: 得, to get. 赢 + 得: to EARN!'), does: alone('sbrespect') },
      { ch: '奖', word: '奖', say: V('丬 tấm ván và 大 lớn: 奖, giải thưởng. Viết chữ 奖!', 'A plank, 丬, and 大, big: 奖, a prize. Write 奖!'), does: alone('sbprizes') },
    ],
    after: V('赢 là thắng trận, 赢得 là giành được điều gì, 奖 là giải thưởng. Thắng và được giải không giống nhau!', '赢 is to win a match, 赢得 is to earn something, and 奖 is a prize. Winning and being given a prize are not the same!'),
  })),
  rv_s80c_signs: field(impostor({
    who: 'sandy', words: ['赢', '赢得', '奖', '周末', '照片', '花园'], next: 'rv_s80c_hear1',
    say: V('Người treo nhãn hấp tấp, mỗi lượt treo sai một cái. Cái nào?', 'Whoever hung the labels was in a hurry, and each time one is wrong. Which one?'),
    after: V('Nhãn nào ra nhãn ấy. Giờ nghe nhé!', 'Every label is in place. Now listen!'),
    rounds: [
      { said: V('Đúng! Treo đầy giấy khen là 奖. Thêm lượt nữa.', 'Right! A wall of certificates is 奖. Once more.'), stands: [right('赢', 'sbwon', 'Nhảy mừng chiến thắng: 赢 đúng rồi.', 'Jumping for joy: 赢 is right.'), right('赢得', 'sbrespect', 'Được mọi người vỗ tay: 赢得 đúng rồi.', 'Applause earned: 赢得 is right.'), lie('周末', 'sbprizes', '奖')] },
      { said: V('Đúng! Nhảy lên vì thắng là 赢. Lượt cuối.', 'Right! Leaping for a win is 赢. Last one.'), stands: [lie('照片', 'sbwon', '赢'), right('奖', 'sbprizes', 'Giấy khen: 奖 đúng rồi.', 'Certificates: 奖 is right.'), right('赢得', 'sbrespect', 'Được tôn trọng: 赢得 đúng rồi.', 'Respect earned: 赢得 is right.')] },
      { said: V('', ''), stands: [right('奖', 'sbprizes', 'Giải thưởng: 奖 đúng rồi.', 'Awards: 奖 is right.'), lie('花园', 'sbrespect', '赢得'), right('赢', 'sbwon', 'Thắng trận: 赢 đúng rồi.', 'A won match: 赢 is right.')] },
    ],
  })),
  rv_s80c_hear1: field(heard(COACH, hearFour({
    row: FOUR_C, calls: CALLS_C, next: 'rv_s80c_ink1', name: () => COACH, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Thầy kể ba loại “được”. Nghe rồi tới đúng hình!', 'The coach tells of three kinds of winning. Listen, and go to the right picture!'),
    after: V('Thắng trận, được lòng người, được giải: ba chuyện khác nhau!', 'A won match, earned respect and a prize: three different things!'),
  }))),
  rv_s80c_ink1: field(mend({
    who: 'tripitaka', words: ['赢', '赢得', '奖'], trace: true, hide: true, next: 'rv_s80c_teach2',
    get only() { return { 赢: PARTS.赢, 得: PARTS.得 }; },
    holes: [
      { hz: '赢', at: 0, caption: V('thắng', 'to win'), line: '赢' },
      { hz: '赢得', at: 1, caption: V('giành được', 'to earn'), line: '赢得' },
      { hz: '奖', at: 0, caption: V('giải thưởng', 'prize'), line: '奖' },
    ],
    say: i => [V('Chữ trên đèn mờ rồi! “THẮNG”: 赢.', 'The writing on the lamps has faded! “TO WIN”: 赢.'), V('“GIÀNH ĐƯỢC”: chữ cuối, 得.', '“TO EARN”: the last character, 得.'), V('“GIẢI THƯỞNG”: 奖.', '“PRIZE”: 奖.')][i],
    after: V('Đèn đọc được rồi. Giờ tới những người đoạt giải.', 'The lamps can be read. Now for those who win prizes.'),
  })),
  rv_s80c_teach2: field(teach({
    who: 'tripitaka', next: 'rv_s80c_read',
    list: [
      { ch: '获', word: '获奖', only: PARTS.获, say: V('艹 và 犭 có sẵn. Viết 犬 con chó: 获, săn được. 获 + 奖: ĐOẠT GIẢI!', 'The grass and the animal are there. Write 犬, a dog: 获, to catch. 获 + 奖: to WIN A PRIZE!'), does: alone('sbaward') },
      { ch: '金', word: '奖金', only: PARTS.金, say: V('人 ở trên có sẵn. Viết phần dưới: 金, vàng, tiền. 奖 + 金: TIỀN THƯỞNG!', 'The top is there. Write the rest: 金, gold, money. 奖 + 金: a BONUS!'), does: alone('sbbonus') },
      { ch: '励', word: '鼓励', say: V('厉 gắng sức thêm 力 sức: 励, khuyến khích. 鼓 trống + 励: ĐỘNG VIÊN!', '厉, fierce, with 力, strength: 励, to urge on. 鼓, a drum, + 励: to ENCOURAGE!'), does: alone('sbcheer') },
    ],
    after: V('获奖 là được giải, 奖金 là tiền thưởng, 鼓励 là động viên.', 'To 获奖 is to win a prize, 奖金 is bonus money, and 鼓励 is to encourage.'),
  })),
  rv_s80c_read: field(readTo({
    who: 'sandy', name: V('Thiệp chúc treo cạnh đèn', 'Cards hung by the lamp'), label: GO, button: HERE, words: ['获奖', '奖金', '鼓励'], row: PRIZE, next: 'rv_s80c_hear2',
    say: V('Ba tấm thiệp treo cạnh đèn. Đọc từng tấm: nó nói về hình nào?', 'Three cards hang by the lamp. Read each one: which picture is it about?'),
    after: V('Ba tấm thiệp, ba niềm vui!', 'Three cards, three glad things!'),
    notices: [
      { line: 'rv_s80_award', words: ['获奖'], need: 'award', meant: LINE_C.award, said: V('Đúng: bức ảnh đoạt giải! Tấm tiếp theo.', 'Right: the photograph won! Next card.') },
      { line: 'rv_s80_cheer', words: ['鼓励'], need: 'cheer', meant: LINE_C.cheer, said: V('Đúng: thầy động viên! Còn một tấm.', 'Right: the teacher encourages! One left.') },
      { line: 'rv_s80_bonus', words: ['奖金'], need: 'bonus', meant: LINE_C.bonus, said: V('', '') },
    ],
  })),
  rv_s80c_hear2: field(heard(SOUTH, hearFour({
    row: PRIZE, calls: PRIZE_CALLS, next: 'rv_s80c_say', name: () => SOUTH, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Đội trưởng bờ Nam đọc thiệp cho đội nghe. Nghe rồi tới đúng hình!', 'The south captain reads the cards to the team. Listen, and go to the right picture!'),
    after: V('Cả đội Nam cười lại rồi!', 'The south team smiles again!'),
  }))),
  rv_s80c_say: field(counted(() => { turnC = 0; }, errands(beside(askC), {
    who: 'wukong', words: ['班', '比赛', '赢', '照片', '获奖', '老师', '鼓励', '中文'], whole: true, next: 'rv_s80c_ink2',
    after: V('Ba câu, ai cũng được khen.', 'Three sentences, and praise for everybody.'), rounds: ASKS_C,
  }))),
  rv_s80c_ink2: field(mend({
    who: 'tripitaka', words: ['获奖', '奖金', '鼓励', '奖'], hide: true, next: 'rv_s80c_lamps',
    get only() { return { 获: PARTS.获, 金: PARTS.金 }; },
    holes: [
      { hz: '获奖', at: 0, caption: V('đoạt giải', 'to win a prize'), line: '获奖' },
      { hz: '奖金', at: 1, caption: V('tiền thưởng', 'bonus'), line: '奖金' },
      { hz: '鼓励', at: 1, caption: V('động viên', 'to encourage'), line: '鼓励' },
      { hz: '奖', at: 0, caption: V('giải thưởng', 'prize'), line: '奖' },
    ],
    say: i => [V('Viết phiếu trao giải từ trí nhớ! “ĐOẠT GIẢI”: chữ đầu, 获.', 'Write the award slip from memory! “TO WIN A PRIZE”: the first character, 获.'), V('“TIỀN THƯỞNG”: chữ cuối, 金.', '“BONUS”: the last character, 金.'), V('“ĐỘNG VIÊN”: chữ cuối, 励.', '“TO ENCOURAGE”: the last character, 励.'), V('“GIẢI THƯỞNG”: 奖.', '“PRIZE”: 奖.')][i],
    after: V('Phiếu đã xong. Giờ nghe các thông báo cuối.', 'The slip is done. Now hear the last announcements.'),
  })),
  rv_s80c_lamps: field(heard(COACH, filling(GLOWS, LAST_WORDS, {
    label: V('Nghe rồi tới đúng chỗ', 'Listen and go to the place'), words: ['赢', '奖', '鼓励', '获奖'], next: 'rv_s80c_gaps', button: V('Làm ở đây', 'Do it here'), slip: 'gbbow',
    say: V('Loa đọc các thông báo cuối. Nghe kỹ rồi tới đúng chỗ!', 'The speaker reads the last announcements. Listen closely and go to the right place!'),
    oops: V('Bát Giới bật nhầm đèn, cá nhảy loạn xạ. Nghe lại nhé.', 'Pigsy flicks the wrong switch and the fish go wild. Listen again.'), after: V('Đèn đội Nam sáng: thua trận mà được giải!', 'The south lamp is lit: they lost the match and won a prize!'),
  }))),
  rv_s80c_gaps: field(finishing(GAPS, {
    who: 'sandy', name: () => V('Giấy khen thiếu chữ', 'Certificates with gaps'), label: V('Chữ nào còn thiếu?', 'Which word is missing?'), words: ['赢得', '奖金', '鼓励'], next: 'rv_s80c_picture', ask: V('Chọn chữ còn thiếu!', 'Choose the missing word!'), size: .95, from: .45,
    after: V('Giấy khen đủ chữ. Giờ nhìn lại đội thua.', 'The certificates are whole. Now look again at the losing side.'),
  })),
  rv_s80c_picture: field(picture),
  rv_s80c_pig: field(readable(lies({
    words: ['赢', '奖', '获奖', '鼓励'], next: 'rv_s80c_film',
    say: V('Bát Giới đoán mỗi hình nói gì. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy guesses what each picture says. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới đòi giải “ăn nhiều nhất”. Lạ thay, không ai phản đối.', 'Pigsy claims the prize for eating most. Oddly, nobody objects.'),
    rounds: [
      { line: lineOf('rv_s80_won'), honest: true, words: ['赢'], no: V('Cả lớp nhảy mừng trên sân: 赢了 nói đúng!', 'The class leaps for joy on the field: 赢了 is true!'), scene: () => show('sbwon', 1.4, .1, .95) },
      { line: lineOf('rv_s80_prizes'), honest: true, words: ['奖'], no: V('Tường đầy giấy khen: 领了不少奖 nói đúng!', 'A wall of certificates: 领了不少奖 is true!'), scene: () => show('sbprizes', 1.4, .1, .95) },
      { line: lineOf('rv_s80_award'), honest: false, words: ['获奖'], no: V('Đây là phong bì tiền và điện thoại, đâu phải bức ảnh đoạt giải!', 'That is an envelope and a phone, and no prize-winning photograph!'), scene: () => show('sbbonus', 1.4, .1, .95) },
      { line: lineOf('rv_s80_cheer'), honest: true, words: ['鼓励'], no: V('Thầy vỗ vai, bạn mở miệng: 鼓励我们说中文 nói đúng!', 'The teacher pats a pupil who starts to speak: 鼓励 is true!'), scene: () => show('sbcheer', 1.4, .1, .95) },
    ],
  }))),
  rv_s80c_film: field(halves(tell({
    who: 'villager', name: () => V('Ngọn đèn trả lời', 'The answering lamp'), line: () => 'rv_s80_cue', next: 'rv_s80c_end', watch: ROOM,
    enter: () => { fresh(); show('sbboard', -2.6, -3.8, .95); show('sblit', 2.6, -3.8, .95); north(-.6, -2.6, { r: .2 }); south(1, -2.6, { r: -.2 }); place(4.9, .7); },
    text: () => V('Ngọn đèn chớp lại theo nhịp, như ai đang nhắc diễn. Nó đến từ hội trường bỏ trống: “请大家准备，节目马上开始。”', 'The lamp flashes back like a rehearsal cue. It comes from the empty hall: “请大家准备，节目马上开始。”'),
  }))),
  rv_s80c_end: field({
    who: 'wukong', read: true, apart: true, next: 'rv_s81a_intro', watch: () => ROOM, card: () => wonCard(SPORT_C, g),
    buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('rv_s80a_intro') }],
    enter: () => { show('sblit', -2.6, -3.8, .95); coach(-.1, -2.7, { r: .1, mood: 'cheer' }); north(1.8, -2.6, { r: -.2, mood: 'cheer' }); south(3.4, -2.3, { r: -.4, mood: 'cheer' }); place(4.9, .6); tomorrow(...SPORT_C); sfx.win(); later(.6, () => say(lineOf('rv_s80_cue'))); },
    say: V('节目马上开始: tiết mục sắp bắt đầu! Đèn vẫn chớp về phía hội trường vắng. Chơi lại chặng này, hay nghỉ ở đây?', '节目马上开始: the show is about to begin! The lamp keeps flashing toward the empty hall. Play this stage again, or rest here?'),
  }),
};

for (const [steps, from] of [[ONE, 'rv_s80a_intro'], [TWO, 'rv_s80b_intro'], [THREE, 'rv_s80c_intro']] as const) onMeadow(steps, from, V('Tỉ số qua sông', 'A score across the river'));
