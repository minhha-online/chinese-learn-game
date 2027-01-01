// The extra actor (design/stage-82-plan.md): Stage 82, the twenty-ninth of Land 4 (HSK 4).
// Chapter 82A finds the mark of every actor behind the curtain, chapter 82B counts the shows of the day, and chapter 82C tells a joke from an instruction, and finds what stood behind the cardboard river.
import { say, sfx } from '../audio';
import { lineOf } from '../content/content';
import { PARTS, wonCard } from '../play/cards';
import { mend } from '../play/mend';
import { order as errands, type Errand } from '../play/order';
import { V, g, solved, to, type Step, type Target } from '../play/play';
import { clearCloth, type Guest, type Thing } from '../world/picnic';
import { burst, clearProps } from '../world/scene';
import { craft, fresh, impostor, lies, poof, show, teach } from './feast';
import { counted, one, readTo, told } from './journey';
import { finishing, type Scene } from './land3stage39';
import { filling, type Spot, type Told } from './land3stage47';
import { at, beside, readable } from './lost';
import { hour, later, onMeadow, place, put, tell, tomorrow } from './picnic';
import { itsName } from './name';
import { halves } from './school';
import { ROOM, shine, thing } from './shop';
import { FOUR, hearFour, type Call, type Row } from './stop';

/** The new words of the three chapters (20 HSK 4 entries). */
export const BACKSTAGE_A = ['剧院', '话剧', '演', '演员', '京剧', '艺术', '动作'];
export const BACKSTAGE_B = ['电视剧', '部', '场', '举办', '举行', '活动', '加入'];
export const BACKSTAGE_C = ['活泼', '有趣', '好笑', '幽默', '笑话', '开玩笑'];

type Both = ReturnType<typeof V>;
const STAGER = V('Quản lý sân khấu', 'The stage manager'), COMIC = V('Chú hề Kinh kịch', 'The opera clown'), RADIO = V('Đài Làng Tiếng Vọng', 'Echo Village Radio');

/** In the wings of the village theatre. */
const wings = (s: Step): Step => { const { enter } = s; return at('backstage')(Object.assign(s, { enter: () => { hour(.3); enter?.(); } })); };
/** Somebody else than the one who stands there is heard. */
const heard = (who: Both, s: Step): Step => Object.assign(s, { name: () => who });
type Put = (x: number, z: number, more?: Partial<Guest>) => void;
const stager: Put = (x, z, more = {}) => put('stager', x, z, more), comic: Put = (x, z, more = {}) => put('comic', x, z, more), it: Put = (x, z, more = {}) => put('eater', x, z, { wears: 'new', ...more }), pig: Put = (x, z, more = {}) => put('pigsy', x, z, more);
/** Shows one thing alone while a character is taught. */
const alone = (what: Thing, size = 1.05) => (): void => { clearCloth(); show(what, 0, -2, size); shine(); };
/** What a chapter's orders do: somebody is glad when it is right, and Pigsy sits down with a wrong prop when it is not. */
const acts = (glad: Put, turn: () => number, good: readonly Thing[]) => (right: boolean): void => {
  clearCloth(); if (right) glad(-1.6, .3, { r: .4, mood: 'cheer' }); else pig(-1.5, .3, { r: .3, mood: 'sad' });
  show(right ? good[turn()] : 'gbbow', 1.2, 0, .9); poof(right);
};
/** A jar with a question mark stands among the things to listen for: nobody speaks of it. */
const spare = (i: number): Row[string] => one(i, 'bmspare', 'Cái lọ có dấu hỏi. Không ai nhắc tới nó.', 'A jar with a question mark. Nobody spoke of it.', .9);
const FIND = V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), THIS = V('Hình này', 'This one'), MORE = V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.');
const GO = V('Đọc rồi tới đúng hình', 'Read and go there'), HERE = V('Đặt ở đây', 'Put it here');
const GOLD = [0xffc23a, 0xfff1cf, 0xff8a2a];

// ---- Chapter 82A: Three stages ---------------------------------------------------------------------------------------------------------------
const FOUR_A: Row = {
  actor: one(0, 'xjactor', 'Một ngôi sao điện ảnh đứng trong ánh đèn: 最喜欢的电影演员.', 'A film star stands in the light: 最喜欢的电影演员.', .9),
  theatre: one(1, 'xjtheatre', 'Cả nhà đứng trước cổng nhà hát vào cuối tuần: 去剧院看表演.', 'A family in front of the theatre at the weekend: 去剧院看表演.', .9),
  act: one(2, 'xjact', 'Máy quay đang quay một người mặc áo bác sĩ: 演一名医生.', 'A camera films somebody in a doctor’s coat: 演一名医生.', .9),
  play: one(3, 'xjplay', 'Hai người đứng giữa màn đỏ, nói qua nói lại: 看话剧.', 'Two people talk to each other between red curtains: 看话剧.', .9),
};
const LINE_A = {
  theatre: V('周末我和家人去剧院看表演: đi NHÀ HÁT.', '周末我和家人去剧院看表演: to the THEATRE.'),
  play: V('星期六晚上我们打算去看话剧: xem KỊCH NÓI.', '星期六晚上我们打算去看话剧: to see a STAGE PLAY.'),
  act: V('他在一部新电影里演一名医生: ĐÓNG VAI bác sĩ.', '他在一部新电影里演一名医生: PLAYS a doctor.'),
  actor: V('她是我最喜欢的一位电影演员: DIỄN VIÊN.', '她是我最喜欢的一位电影演员: an ACTRESS.'),
  opera: V('爷爷非常喜欢看京剧: xem KINH KỊCH.', '爷爷非常喜欢看京剧: PEKING OPERA.'),
  art: V('我对中国的传统艺术很感兴趣: NGHỆ THUẬT truyền thống.', '我对中国的传统艺术很感兴趣: traditional ART.'),
  move: V('老师让我们跟着她做这个动作: làm ĐỘNG TÁC này.', '老师让我们跟着她做这个动作: do this MOVEMENT.'),
};
const CALLS_A: Call[] = [
  { need: 'play', words: ['话剧'], short: 'rv_s82_play', full: 'rv_s82_play_not', meant: LINE_A.play },
  { need: 'actor', words: ['演员'], short: 'rv_s82_actor', full: 'rv_s82_actor_not', meant: LINE_A.actor },
  { need: 'theatre', words: ['剧院'], short: 'rv_s82_theatre', full: 'rv_s82_theatre_not', meant: LINE_A.theatre },
  { need: 'act', words: ['演'], short: 'rv_s82_act', full: 'rv_s82_act_not', meant: LINE_A.act },
];
const TRUNK: Row = {
  spare: spare(0),
  move: one(1, 'xjmove', 'Cô giáo giơ chân, hai bạn làm theo: 跟着她做这个动作.', 'A teacher lifts a leg and two pupils do the same: 跟着她做这个动作.', .9),
  opera: one(2, 'xjopera', 'Ông nội ngắm một gương mặt vẽ và những lá cờ: 喜欢看京剧.', 'Grandpa looks at a painted face with flags: 喜欢看京剧.', .9),
  art: one(3, 'xjart', 'Tranh núi, thư pháp và một chiếc bình cổ: 中国的传统艺术.', 'A mountain painting, brush writing and an old vase: 中国的传统艺术.', .9),
};
const TRUNK_CALLS: Call[] = [
  { need: 'art', words: ['艺术'], short: 'rv_s82_art', full: 'rv_s82_art_not', meant: LINE_A.art },
  { need: 'move', words: ['动作'], short: 'rv_s82_move', full: 'rv_s82_move_not', meant: LINE_A.move },
  { need: 'opera', words: ['京剧'], short: 'rv_s82_opera', full: 'rv_s82_opera_not', meant: LINE_A.opera },
];

let turnA = 0;
const askA = (): void => { stager(-3.6, .2, { r: .4, mood: turnA === 0 ? 'wave' : '' }); show((['xjtheatre', 'xjact', 'xjmove'] as const)[turnA] ?? 'xjmove', 3.6, -.3, .7); };
const doA = acts(stager, () => turnA, ['xjplay', 'xjact', 'xjmove']);
const actA = (_: string[], right: boolean): void => { doA(right); if (right) turnA++; };
const ASKS_A: Errand[] = [
  { slots: [['我们去', '我们搬'], ['剧院', '医院'], ['看话剧', '吃话剧']], want: ['我们去', '剧院', '看话剧'], about: ['去', '剧院', '话剧'], line: lineOf('rv_s82_ask_go'), does: actA,
    say: V('Người gác cửa hỏi cả nhóm đi đâu. Nói: CHÚNG TÔI ĐI NHÀ HÁT XEM KỊCH NÓI.', 'The doorkeeper asks where you are going. Say: WE ARE GOING TO THE THEATRE TO SEE A PLAY.'), said: V('Đúng! Cửa mở. Giờ tới vai còn trống.', 'Right! The door opens. Now for the empty part.'),
    gag: got => told(got.join(''), `${{ 我们去: 'Chúng tôi đi', 我们搬: 'Chúng tôi khiêng' }[got[0]]} ${{ 剧院: 'nhà hát', 医院: 'bệnh viện' }[got[1]]} ${{ 看话剧: 'xem kịch nói', 吃话剧: 'ăn kịch nói' }[got[2]]}.`, `${{ 我们去: 'We go to', 我们搬: 'We carry' }[got[0]]} the ${{ 剧院: 'theatre', 医院: 'hospital' }[got[1]]} to ${{ 看话剧: 'see a play', 吃话剧: 'eat a play' }[got[2]]}.`, [
      V('Bát Giới vác cả toà nhà lên vai, ngói rơi lộp độp. ĐI là 去.', 'Pigsy lifts the whole building, and the tiles rain down. To GO is 去.'), V('Diễn viên phải diễn giữa hai hàng giường bệnh. NHÀ HÁT là 剧院.', 'The actors have to play between two rows of beds. A THEATRE is 剧院.'), V('Bát Giới nhai luôn tấm màn đỏ. XEM là 看.', 'Pigsy chews on the red curtain. To WATCH is 看.')], got, ['我们去', '剧院', '看话剧']) },
  { slots: [['她想演', '她想吃'], ['一名', '一碗'], ['医生', '面条']], want: ['她想演', '一名', '医生'], about: ['演', '名', '医生'], line: lineOf('rv_s82_ask_act'), does: actA,
    say: V('Một cô diễn viên chỉ vào chiếc áo trắng. Nói: CÔ ẤY MUỐN ĐÓNG VAI MỘT BÁC SĨ.', 'An actress points at a white coat. Say: SHE WANTS TO PLAY A DOCTOR.'), said: V('Đúng! Cô ấy có áo rồi. Còn điệu múa mở màn.', 'Right! She has her coat. Now the opening dance.'),
    gag: got => told(got.join(''), `${{ 她想演: 'Cô ấy muốn đóng vai', 她想吃: 'Cô ấy muốn ăn' }[got[0]]} ${{ 一名: 'một', 一碗: 'một bát' }[got[1]]} ${{ 医生: 'bác sĩ', 面条: 'mì sợi' }[got[2]]}.`, `${{ 她想演: 'She wants to play', 她想吃: 'She wants to eat' }[got[0]]} ${{ 一名: 'a', 一碗: 'a bowl of' }[got[1]]} ${{ 医生: 'doctor', 面条: 'noodles' }[got[2]]}.`, [
      V('Vị bác sĩ thật bỏ chạy, áo bay phần phật. ĐÓNG VAI là 演.', 'A real doctor runs for it, coat flapping. To PLAY a part is 演.'), V('Bác sĩ ngồi gọn trong cái bát, tay cầm ống nghe. MỘT vị bác sĩ là 一名.', 'The doctor sits in a bowl with a stethoscope. ONE doctor is 一名.'), V('Sợi mì cúi chào khán giả rồi đứt đôi. BÁC SĨ là 医生.', 'A noodle takes a bow and snaps in two. A DOCTOR is 医生.')], got, ['她想演', '一名', '医生']) },
  { slots: [['请跟着我', '请抱着我'], ['做这个', '喝这个'], ['动作', '果汁']], want: ['请跟着我', '做这个', '动作'], about: ['跟', '做', '动作'], line: lineOf('rv_s82_ask_move'), does: actA,
    say: V('Tới lượt bạn dạy điệu múa. Nói: HÃY LÀM THEO TÔI ĐỘNG TÁC NÀY.', 'Now you teach the dance. Say: PLEASE FOLLOW ME AND DO THIS MOVEMENT.'),
    gag: got => told(got.join(''), `Hãy ${{ 请跟着我: 'theo tôi', 请抱着我: 'ôm tôi' }[got[0]]} ${{ 做这个: 'làm', 喝这个: 'uống' }[got[1]]} ${{ 动作: 'động tác', 果汁: 'nước ép' }[got[2]]} này.`, `Please ${{ 请跟着我: 'follow me', 请抱着我: 'hug me' }[got[0]]} and ${{ 做这个: 'do', 喝这个: 'drink' }[got[1]]} this ${{ 动作: 'movement', 果汁: 'juice' }[got[2]]}.`, [
      V('Cả đoàn ôm chầm lấy bạn, không ai múa được. LÀM THEO là 跟着.', 'The whole company hugs you, and nobody can dance. To FOLLOW is 跟着.'), V('Bát Giới há miệng chờ động tác chảy vào. LÀM là 做.', 'Pigsy opens his mouth and waits for it to pour in. To DO is 做.'), V('Ai cũng múa với ly nước ép, sàn ướt nhẹp. ĐỘNG TÁC là 动作.', 'Everybody dances with a glass of juice, and the floor is soaked. A MOVEMENT is 动作.')], got, ['请跟着我', '做这个', '动作']) },
];

type Mark = 'house' | 'play' | 'opera' | 'move';
const MARKS: Spot<Mark>[] = [
  { k: 'move', x: -4.2, open: 'xjqsmove', full: 'xjlsmove', is: V('Đây là người đang giơ chân, không nói gì.', 'This is somebody with a leg in the air, who says nothing.') },
  { k: 'opera', x: -1.4, open: 'xjqsopera', full: 'xjlsopera', is: V('Đây là gương mặt vẽ với cờ sau lưng.', 'This is a painted face with flags behind it.') },
  { k: 'house', x: 1.4, open: 'xjqshouse', full: 'xjlshouse', is: V('Đây là toà nhà có cổng lớn.', 'This is a building with a big door.') },
  { k: 'play', x: 4.2, open: 'xjqsplay', full: 'xjlsplay', is: V('Đây là hai người đang nói với nhau.', 'These are two people talking to each other.') },
];
const PLACES: Told<Mark>[] = [
  { need: 'house', key: 'rv_s82_to_house', words: ['剧院'], meant: V('请先找到剧院的大门: cổng NHÀ HÁT.', '请先找到剧院的大门: the door of the THEATRE.'), said: V('Đúng: cổng nhà hát! Giờ tới ba sân khấu.', 'Right: the theatre door! Now the three stages.') },
  { need: 'play', key: 'rv_s82_to_play', words: ['话剧'], meant: V('请找话剧: KỊCH NÓI thì phải nói.', '请找话剧: in a STAGE PLAY they speak.'), said: V('Đúng: kịch nói, hai người nói chuyện! Còn hai chỗ.', 'Right: a spoken play, with two who talk! Two left.') },
  { need: 'move', key: 'rv_s82_to_move', words: ['动作', '演员'], meant: V('请找做动作的演员: DIỄN VIÊN làm ĐỘNG TÁC, không nói.', '请找做动作的演员: the ACTOR who does a MOVEMENT and is silent.'), said: V('Đúng: người múa không nói! Chỗ cuối cùng.', 'Right: the dancer does not speak! Last one.') },
  { need: 'opera', key: 'rv_s82_to_opera', words: ['京剧'], meant: V('请找京剧: KINH KỊCH, áo đẹp nhất.', '请找京剧: PEKING OPERA, with the finest clothes.'), said: V('', '') },
];

const ONE: Record<string, Step> = {
  rv_s82a_intro: wings(halves(tell({
    who: 'villager', name: () => STAGER, line: () => 'rv_s82_missing', next: 'rv_s82a_teach1', watch: ROOM,
    enter: () => { fresh(); show('xjfish', -2.6, -3, .95); stager(.2, -2.6, { r: -.2, mood: 'wave' }); comic(1.9, -2.6, { r: -.4 }); place(4.9, .7); },
    text: () => V('Sợi dây dẫn sang nhà hát bên cạnh. Trên dấu băng dính, một con cá giấy không chịu nhúc nhích. Người quản lý kêu lên.', 'The wire leads to the theatre next door. A paper fish stands on the tape mark and will not budge. The stage manager calls out.'),
  }))),
  rv_s82a_teach1: wings(teach({
    who: 'sandy', next: 'rv_s82a_signs',
    list: [
      { ch: '院', word: '剧院', only: PARTS.院, say: V('Bên trái 阝 có sẵn. Viết 完 bên phải: 院, toà nhà lớn. 剧 kịch + 院: NHÀ HÁT!', '阝 is on the left. Write 完 on the right: 院, a big house. 剧, a play, + 院: a THEATRE!'), does: alone('xjtheatre') },
      { ch: '剧', word: '话剧', only: PARTS.剧, say: V('居 bên trái có sẵn. Viết 刂 con dao bên phải: 剧, vở kịch. 话 lời nói + 剧: KỊCH NÓI!', '居 is on the left. Write 刂, a knife, on the right: 剧, a play. 话, speech, + 剧: a STAGE PLAY!'), does: alone('xjplay') },
      { ch: '演', word: '演', only: PARTS.演, say: V('Ba chấm nước 氵 có sẵn. Viết phần bên phải: 演, DIỄN, đóng vai!', 'The water, 氵, is there. Write the right side: 演, to ACT, to play a part!'), does: alone('xjact') },
      { ch: '员', word: '演员', say: V('Cái miệng 口 trên 贝: 员, người làm một việc. 演 + 员: DIỄN VIÊN!', 'A mouth, 口, over 贝: 员, a member. 演 + 员: an ACTOR!'), does: alone('xjactor') },
    ],
    after: V('演员 đứng trong 剧院, 演 một vở 话剧. Đủ cả rồi!', 'An 演员 stands in a 剧院 and 演s a 话剧. All complete!'),
  })),
  rv_s82a_signs: wings(impostor({
    who: 'sandy', words: ['剧院', '话剧', '演', '演员', '工资', '粗心', '重点'], next: 'rv_s82a_hear1',
    say: V('Ai đó dán nhãn lên phông cảnh, mỗi lượt có một nhãn dán nhầm. Cái nào?', 'Somebody has labelled the scenery, and each time one label is wrong. Which one?'),
    after: V('Nhãn đúng hết rồi. Giờ nghe người quản lý!', 'The labels are right. Now listen to the stage manager!'),
    rounds: [
      { said: V('Đúng! Toà nhà có màn, có ghế là 剧院. Thêm lượt nữa.', 'Right! The house where shows are played is 剧院. Once more.'), stands: [
        { hz: '粗心', under: thing('xjtheatre', .9), lies: true, truth: '剧院', words: ['粗心', '剧院'] },
        { hz: '话剧', under: thing('xjplay', .9), no: V('Hai người nói trên sân khấu: 话剧 đúng rồi.', 'Two who speak on a stage: 话剧 is right.'), words: ['话剧'] },
        { hz: '演员', under: thing('xjactor', .9), no: V('Ngôi sao dưới ánh đèn: 演员 đúng rồi.', 'A star in the light: 演员 is right.'), words: ['演员'] },
      ] },
      { said: V('Đúng! Ngôi sao dưới ánh đèn là 演员. Lượt cuối.', 'Right! The star in the light is an 演员. Last one.'), stands: [
        { hz: '剧院', under: thing('xjtheatre', .9), no: V('Toà nhà để xem diễn: 剧院 đúng rồi.', 'A house for shows: 剧院 is right.'), words: ['剧院'] },
        { hz: '演', under: thing('xjact', .9), no: V('Đóng vai bác sĩ trước máy quay: 演 đúng rồi.', 'Playing a doctor for the camera: 演 is right.'), words: ['演'] },
        { hz: '重点', under: thing('xjactor', .9), lies: true, truth: '演员', words: ['重点', '演员'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '演', under: thing('xjact', .9), no: V('Mặc áo bác sĩ để đóng phim: 演 đúng rồi.', 'In a doctor’s coat for a film: 演 is right.'), words: ['演'] },
        { hz: '工资', under: thing('xjplay', .9), lies: true, truth: '话剧', words: ['工资', '话剧'] },
        { hz: '剧院', under: thing('xjtheatre', .9), no: V('Cổng nhà hát: 剧院 đúng rồi.', 'The theatre door: 剧院 is right.'), words: ['剧院'] },
      ] },
    ],
  })),
  rv_s82a_hear1: wings(heard(STAGER, hearFour({
    row: FOUR_A, calls: CALLS_A, next: 'rv_s82a_ink1', name: () => STAGER, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Người quản lý nói vào tai nghe. Nghe rồi tới đúng hình!', 'The stage manager speaks into the headset. Listen, and go to the right picture!'),
    after: V('Bốn câu, bốn hình, không nhầm chỗ nào!', 'Four lines, four pictures, and none mixed up!'),
  }))),
  rv_s82a_ink1: wings(mend({
    who: 'tripitaka', words: ['剧院', '话剧', '演', '演员'], trace: true, hide: true, next: 'rv_s82a_teach2',
    get only() { return { 院: PARTS.院, 剧: PARTS.剧, 演: PARTS.演 }; },
    holes: [
      { hz: '剧院', at: 1, caption: V('nhà hát', 'a theatre'), line: '剧院' },
      { hz: '话剧', at: 1, caption: V('kịch nói', 'a stage play'), line: '话剧' },
      { hz: '演', at: 0, caption: V('diễn, đóng vai', 'to act'), line: '演' },
      { hz: '演员', at: 1, caption: V('diễn viên', 'an actor'), line: '演员' },
    ],
    say: i => [V('Tờ chương trình bị ướt! “NHÀ HÁT”: chữ cuối, 院.', 'The programme got wet! “A THEATRE”: the last character, 院.'), V('“KỊCH NÓI”: chữ cuối, 剧.', '“A STAGE PLAY”: the last character, 剧.'), V('“DIỄN, ĐÓNG VAI”: 演.', '“TO ACT”: 演.'), V('“DIỄN VIÊN”: chữ cuối, 员.', '“AN ACTOR”: the last character, 员.')][i],
    after: V('Tờ chương trình đọc được rồi. Mở tiếp rương phục trang!', 'The programme can be read. Now open the costume trunk!'),
  })),
  rv_s82a_teach2: wings(teach({
    who: 'tripitaka', next: 'rv_s82a_read',
    list: [
      { ch: '京', word: '京剧', say: V('Toà nhà cao trên nền đất: 京, kinh đô, Bắc Kinh. 京 + 剧: KINH KỊCH!', 'A tall building on its mound: 京, the capital, Beijing. 京 + 剧: PEKING OPERA!'), does: alone('xjopera') },
      { ch: '术', word: '艺术', say: V('木 cái cây thêm một chấm: 术, kỹ thuật. 艺 tài nghệ + 术: NGHỆ THUẬT!', '木, a tree, with one dot more: 术, technique. 艺, skill, + 术: ART!'), does: alone('xjart') },
      { ch: '动', word: '动作', say: V('云 đám mây và 力 sức lực: 动, chuyển động. 动 + 作 làm: ĐỘNG TÁC!', '云, a cloud, and 力, strength: 动, to move. 动 + 作, to do: a MOVEMENT!'), does: alone('xjmove') },
    ],
    after: V('京剧 là 艺术 của mặt nạ, áo gấm và từng 动作.', '京剧 is an 艺术 of painted faces, fine robes and 动作.'),
  })),
  rv_s82a_read: wings(readTo({
    who: 'sandy', name: V('Giấy ghim trên rương', 'Notes pinned to the trunk'), label: GO, button: HERE, words: ['京剧', '艺术', '动作'], row: TRUNK, next: 'rv_s82a_hear2',
    say: V('Trên rương phục trang ghim ba mẩu giấy. Đọc từng mẩu: nó nói về hình nào?', 'Three notes are pinned to the costume trunk. Read each one: which picture is it about?'),
    after: V('Ba mẩu giấy về đúng ngăn rồi!', 'All three notes are in the right tray!'),
    notices: [
      { line: 'rv_s82_opera', words: ['京剧'], need: 'opera', meant: LINE_A.opera, said: V('Đúng: gương mặt vẽ là Kinh kịch! Mẩu tiếp theo.', 'Right: the painted face is Peking Opera! Next note.') },
      { line: 'rv_s82_art', words: ['艺术'], need: 'art', meant: LINE_A.art, said: V('Đúng: tranh, chữ và bình cổ! Còn một mẩu.', 'Right: painting, writing and a vase! One left.') },
      { line: 'rv_s82_move', words: ['动作'], need: 'move', meant: LINE_A.move, said: V('', '') },
    ],
  })),
  rv_s82a_hear2: wings(heard(COMIC, hearFour({
    row: TRUNK, calls: TRUNK_CALLS, next: 'rv_s82a_say', name: () => COMIC, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Chú hề vừa tô mặt vừa kể chuyện. Nghe rồi tới đúng hình!', 'The clown talks while painting his face. Listen, and go to the right picture!'),
    after: V('Chú hề vỗ tay bằng ống tay áo dài!', 'The clown claps with his long sleeves!'),
  }))),
  rv_s82a_say: wings(counted(() => { turnA = 0; }, errands(beside(askA), {
    who: 'wukong', words: ['去', '剧院', '话剧', '演', '名', '医生', '跟', '做', '动作'], whole: true, next: 'rv_s82a_ink2',
    after: V('Cửa mở, áo có người mặc, điệu múa có người theo.', 'The door is open, the coat is worn, and the dance is followed.'), rounds: ASKS_A,
  }))),
  rv_s82a_ink2: wings(mend({
    who: 'tripitaka', words: ['京剧', '艺术', '动作', '演员'], hide: true, next: 'rv_s82a_marks',
    holes: [
      { hz: '京剧', at: 0, caption: V('Kinh kịch', 'Peking Opera'), line: '京剧' },
      { hz: '艺术', at: 1, caption: V('nghệ thuật', 'art'), line: '艺术' },
      { hz: '动作', at: 0, caption: V('động tác', 'a movement'), line: '动作' },
      { hz: '演员', at: 1, caption: V('diễn viên', 'an actor'), line: '演员' },
    ],
    say: i => [V('Viết thẻ treo áo từ trí nhớ! “KINH KỊCH”: chữ đầu, 京.', 'Write the costume tags from memory! “PEKING OPERA”: the first character, 京.'), V('“NGHỆ THUẬT”: chữ cuối, 术.', '“ART”: the last character, 术.'), V('“ĐỘNG TÁC”: chữ đầu, 动.', '“A MOVEMENT”: the first character, 动.'), V('“DIỄN VIÊN”: chữ cuối, 员.', '“AN ACTOR”: the last character, 员.')][i],
    after: V('Áo nào thẻ nấy. Giờ đưa từng người ra đúng dấu!', 'Every costume has its tag. Now send everybody to the right mark!'),
  })),
  rv_s82a_marks: wings(heard(STAGER, filling(MARKS, PLACES, {
    label: V('Nghe rồi tìm đúng chỗ', 'Listen and find the mark'), words: ['剧院', '话剧', '演员', '动作', '京剧'], next: 'rv_s82a_pig', button: V('Đứng ở đây', 'Stand here'), slip: 'gbbow',
    say: V('Bốn dấu trên sàn còn tối. Nghe người quản lý tả chỗ nào thì tới chỗ ấy!', 'Four marks on the floor are still dark. Go to the one the stage manager describes!'),
    oops: V('Bát Giới cúi chào nhầm cảnh, màn sập xuống. Nghe lại nhé.', 'Pigsy bows in the wrong scene, and the curtain drops. Listen again.'), after: V('Bốn dấu đều sáng đèn!', 'All four marks are lit!'),
  }))),
  rv_s82a_pig: wings(readable(lies({
    words: ['演', '京剧', '艺术', '话剧'], next: 'rv_s82a_end',
    say: V('Bát Giới đọc lời giới thiệu cho từng cảnh. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy introduces each scene. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới xin một vai chỉ có ăn. Người quản lý ghi vào sổ: để sau.', 'Pigsy asks for a part that only eats. The stage manager writes down: later.'),
    rounds: [
      { line: lineOf('rv_s82_act'), honest: true, words: ['演'], no: V('Mặc áo bác sĩ trước máy quay: 演一名医生 nói đúng!', 'In a doctor’s coat for the camera: 演一名医生 is true!'), scene: () => show('xjact', 1.4, .1, .95) },
      { line: lineOf('rv_s82_opera'), honest: false, words: ['京剧'], no: V('Đây là tranh, thư pháp và bình cổ, đâu có ai diễn Kinh kịch!', 'That is a painting, brush writing and a vase, and nobody sings opera there!'), scene: () => show('xjart', 1.4, .1, .95) },
      { line: lineOf('rv_s82_play'), honest: false, words: ['话剧'], no: V('Đây là cô giáo dạy động tác, đâu phải kịch nói!', 'That is a teacher showing a movement, and not a stage play!'), scene: () => show('xjmove', 1.4, .1, .95) },
      { line: lineOf('rv_s82_art'), honest: true, words: ['艺术'], no: V('Tranh, chữ và bình cổ: 传统艺术 nói đúng!', 'A painting, writing and an old vase: 传统艺术 is true!'), scene: () => show('xjart', 1.4, .1, .95) },
    ],
  }))),
  rv_s82a_end: wings({
    who: 'wukong', read: true, apart: true, next: 'rv_s82b_intro', watch: () => ROOM, card: () => wonCard(BACKSTAGE_A, g),
    enter: () => { show('xjfish', -2.6, -3, .95); stager(-.1, -2.7, { r: .2, mood: 'cheer' }); comic(1.8, -2.6, { r: -.4, mood: 'cheer' }); place(4.9, .6); tomorrow(...BACKSTAGE_A); sfx.win(); later(.6, () => say(lineOf('rv_s82_placed'))); },
    say: V('演员都到了: diễn viên tới đủ rồi! Con cá giấy nghe đúng câu của nó, quẫy đuôi một cái. Nghỉ ở đây hay đi tiếp?', '演员都到了: all the actors are here! The paper fish hears its line and flicks its tail. Rest here, or go on?'),
  }),
};

// ---- Chapter 82B: Count the shows ------------------------------------------------------------------------------------------------------------
const FOUR_B: Row = {
  chang: one(0, 'xjchang', 'Mây đen, mưa trắng trời, một trận: 下了一场大雨.', 'A dark cloud and pouring rain, once: 下了一场大雨.', .9),
  host: one(1, 'xjhost', 'Trường học, cờ và đường chạy, tháng sau: 学校要举办运动会.', 'A school, flags and a running track, next month: 学校要举办运动会.', .9),
  tv: one(2, 'xjtv', 'Mẹ ngồi trước màn hình lúc tối: 每天晚上看电视剧.', 'Mum sits in front of a screen at night: 每天晚上看电视剧.', .9),
  bu: one(3, 'xjbu', 'Một cuộn phim được ba sao: 这部电影非常好看.', 'One film with three stars: 这部电影非常好看.', .9),
};
const LINE_B = {
  tv: V('妈妈每天晚上都会看电视剧: PHIM TRUYỀN HÌNH.', '妈妈每天晚上都会看电视剧: a TV SERIES.'),
  bu: V('这部电影非常好看: 部 đếm PHIM.', '这部电影非常好看: 部 counts a FILM.'),
  chang: V('昨晚下了一场大雨: 一场 là một TRẬN.', '昨晚下了一场大雨: 场 counts a FALL of rain.'),
  host: V('学校下个月要举办运动会: trường TỔ CHỨC.', '学校下个月要举办运动会: the school ORGANISES it.'),
  hold: V('比赛明天上午九点在公园举行: trận đấu DIỄN RA.', '比赛明天上午九点在公园举行: the match is HELD.'),
  event: V('周末学校有一个文化活动: một HOẠT ĐỘNG.', '周末学校有一个文化活动: an EVENT.'),
  join: V('他去年加入了公司的足球队: GIA NHẬP đội.', '他去年加入了公司的足球队: JOINED the team.'),
};
const CALLS_B: Call[] = [
  { need: 'host', words: ['举办'], short: 'rv_s82_host', full: 'rv_s82_host_not', meant: LINE_B.host },
  { need: 'bu', words: ['部'], short: 'rv_s82_bu', full: 'rv_s82_bu_not', meant: LINE_B.bu },
  { need: 'chang', words: ['场'], short: 'rv_s82_chang', full: 'rv_s82_chang_not', meant: LINE_B.chang },
  { need: 'tv', words: ['电视剧'], short: 'rv_s82_tv', full: 'rv_s82_tv_not', meant: LINE_B.tv },
];
const POSTERS: Row = {
  event: one(0, 'xjevent', 'Đèn lồng, thư pháp và mặt nạ vào cuối tuần: 文化活动.', 'Lanterns, brush writing and a mask at the weekend: 文化活动.', .9),
  join: one(1, 'xjjoin', 'Một người áo đỏ bước vào hàng cầu thủ: 加入了足球队.', 'Somebody in red walks up to a team: 加入了足球队.', .9),
  hold: one(2, 'xjhold', 'Đồng hồ chỉ chín giờ, trận bóng giữa hàng cây: 九点在公园举行.', 'A clock says nine, and a match among the trees: 九点在公园举行.', .9),
  spare: spare(3),
};
const POSTER_CALLS: Call[] = [
  { need: 'join', words: ['加入'], short: 'rv_s82_join', full: 'rv_s82_join_not', meant: LINE_B.join },
  { need: 'hold', words: ['举行'], short: 'rv_s82_hold', full: 'rv_s82_hold_not', meant: LINE_B.hold },
  { need: 'event', words: ['活动'], short: 'rv_s82_event', full: 'rv_s82_event_not', meant: LINE_B.event },
];

let turnB = 0;
const askB = (): void => { comic(-3.6, .2, { r: .4, mood: turnB === 0 ? 'wave' : '' }); show((['xjhost', 'xjhold', 'xjjoin'] as const)[turnB] ?? 'xjjoin', 3.6, -.3, .7); };
const doB = acts(comic, () => turnB, ['xjhost', 'xjhold', 'xjjoin']);
const actB = (_: string[], right: boolean): void => { doB(right); if (right) turnB++; };
const ASKS_B: Errand[] = [
  { slots: [['学校要', '小狗要'], ['举办', '吃完'], ['运动会', '椅子']], want: ['学校要', '举办', '运动会'], about: ['学校', '举办', '运动会'], line: lineOf('rv_s82_ask_host'), does: actB,
    say: V('Tấm áp phích đầu tiên có cờ và đường chạy. Nói: TRƯỜNG SẮP TỔ CHỨC HỘI THAO.', 'The first poster has flags and a track. Say: THE SCHOOL IS GOING TO HOLD A SPORTS MEETING.'), said: V('Đúng! Dán lên. Tấm tiếp theo có đồng hồ.', 'Right! Up it goes. The next one has a clock.'),
    gag: got => told(got.join(''), `${{ 学校要: 'Trường', 小狗要: 'Chó con' }[got[0]]} sắp ${{ 举办: 'tổ chức', 吃完: 'ăn hết' }[got[1]]} ${{ 运动会: 'hội thao', 椅子: 'cái ghế' }[got[2]]}.`, `The ${{ 学校要: 'school', 小狗要: 'puppy' }[got[0]]} is going to ${{ 举办: 'organise', 吃完: 'eat up' }[got[1]]} ${{ 运动会: 'a sports meeting', 椅子: 'a chair' }[got[2]]}.`, [
      V('Chó con thổi còi, cả đội chạy theo cái xương. TRƯỜNG HỌC là 学校.', 'The puppy blows a whistle, and the teams chase a bone. A SCHOOL is 学校.'), V('Đường chạy bị cắn mất một khúc. TỔ CHỨC là 举办.', 'A bite is missing from the running track. To ORGANISE is 举办.'), V('Cái ghế về nhất chạy trăm mét. HỘI THAO là 运动会.', 'A chair wins the hundred metres. A SPORTS MEETING is 运动会.')], got, ['学校要', '举办', '运动会']) },
  { slots: [['这场比赛', '这场大雨'], ['在公园', '在杯子里'], ['举行', '睡觉']], want: ['这场比赛', '在公园', '举行'], about: ['比赛', '公园', '举行'], line: lineOf('rv_s82_ask_hold'), does: actB,
    say: V('Người xem hỏi trận đấu ở đâu. Nói: TRẬN ĐẤU NÀY DIỄN RA Ở CÔNG VIÊN.', 'Somebody asks where the match is. Say: THIS MATCH IS BEING HELD IN THE PARK.'), said: V('Đúng! Tấm cuối: đội bóng đang tìm người.', 'Right! The last one: a team looks for players.'),
    gag: got => told(got.join(''), `${{ 这场比赛: 'Trận đấu này', 这场大雨: 'Trận mưa to này' }[got[0]]} ${{ 举行: 'diễn ra', 睡觉: 'đi ngủ' }[got[2]]} ${{ 在公园: 'ở công viên', 在杯子里: 'trong cái cốc' }[got[1]]}.`, `This ${{ 这场比赛: 'match', 这场大雨: 'heavy rain' }[got[0]]} ${{ 举行: 'is being held', 睡觉: 'is asleep' }[got[2]]} ${{ 在公园: 'in the park', 在杯子里: 'in a cup' }[got[1]]}.`, [
      V('Đám mây xếp hàng mua vé vào sân. TRẬN ĐẤU là 比赛.', 'A cloud queues for a ticket. A MATCH is 比赛.'), V('Hai mươi hai cầu thủ bơi trong tách trà. CÔNG VIÊN là 公园.', 'Twenty-two players swim in a teacup. A PARK is 公园.'), V('Cả hai đội ngáy đều trên cỏ. DIỄN RA là 举行.', 'Both teams snore on the grass. To be HELD is 举行.')], got, ['这场比赛', '在公园', '举行']) },
  { slots: [['我想加入', '我想离开'], ['你们的', '小猫的'], ['足球队', '帽子']], want: ['我想加入', '你们的', '足球队'], about: ['加入', '你们', '足球'], line: lineOf('rv_s82_ask_join'), does: actB,
    say: V('Đội bóng thiếu một chân. Nói: TÔI MUỐN GIA NHẬP ĐỘI BÓNG ĐÁ CỦA CÁC BẠN.', 'The team is one short. Say: I WOULD LIKE TO JOIN YOUR FOOTBALL TEAM.'),
    gag: got => told(got.join(''), `Tôi muốn ${{ 我想加入: 'gia nhập', 我想离开: 'rời khỏi' }[got[0]]} ${{ 足球队: 'đội bóng đá', 帽子: 'cái mũ' }[got[2]]} ${{ 你们的: 'của các bạn', 小猫的: 'của mèo con' }[got[1]]}.`, `I want to ${{ 我想加入: 'join', 我想离开: 'leave' }[got[0]]} ${{ 你们的: 'your', 小猫的: 'the kitten’s' }[got[1]]} ${{ 足球队: 'football team', 帽子: 'hat' }[got[2]]}.`, [
      V('Chưa vào đã đòi ra, cả đội ngơ ngác. GIA NHẬP là 加入.', 'Leaving before you are in puzzles everybody. To JOIN is 加入.'), V('Mèo con làm đội trưởng, chỉ đuổi theo quả bóng len. CỦA CÁC BẠN là 你们的.', 'The kitten is captain, and only chases wool. YOUR is 你们的.'), V('Bạn chui vào cái mũ, chật quá! ĐỘI BÓNG ĐÁ là 足球队.', 'You climb into the hat, and it is tight in there! A FOOTBALL TEAM is 足球队.')], got, ['我想加入', '你们的', '足球队']) },
];

/** The day's list with 部 and 场 gone: a thing that was made, or a time when something takes place. */
const COUNTS: Scene[] = [
  { strip: 'xjseqmatch', start: '下午有一□足球比赛。', want: '场', signs: ['部', '场', '条'], line: 'rv_s82_seq_match', words: ['场'], about: V('Hai cầu thủ, một quả bóng, buổi chiều.', 'Two players and a ball, in the afternoon.'), said: V('Đúng: trận đấu diễn ra một lần, 一场. Dòng tiếp theo.', 'Right: a match takes place, so 一场. Next line.'),
    oops: { 部: ['xjbu', V('部 đếm phim, thứ được làm ra. Trận đấu thì diễn ra: 一场!', '部 counts a film, a thing that was made. A match takes place: 一场!')], 条: ['xjriver', V('条 đếm thứ dài như con sông. Trận bóng không dài kiểu ấy!', '条 counts long things, such as a river. A match is not long in that way!')] } },
  { strip: 'xjseqfilm', start: '他们今年拍了三□电影。', want: '部', signs: ['部', '只', '场'], line: 'rv_s82_seq_film', words: ['部'], about: V('Ba cuộn phim vừa quay xong, xếp thành hàng.', 'Three reels, just finished, stand in a row.'), said: V('Đúng: quay ra ba bộ phim, 三部. Còn hai dòng.', 'Right: three films were made, 三部. Two lines left.'),
    oops: { 只: ['mgyuedu', V('只 đếm mèo, chó, chim. Cuộn phim đâu có kêu!', '只 counts cats, dogs and birds. A film does not bark!')], 场: ['xjseqmatch', V('场 đếm buổi chiếu. Ở đây họ QUAY ra phim, nên đếm bằng 部!', '场 counts screenings. Here they MADE films, so 部 counts them!')] } },
  { strip: 'xjseqsnow', start: '昨晚下了一□大雪。', want: '场', signs: ['场', '部', '本'], line: 'rv_s82_seq_snow', words: ['场'], about: V('Đêm qua tuyết phủ trắng làng.', 'Last night snow covered the village.'), said: V('Đúng: tuyết cũng rơi một trận, 一场. Dòng cuối.', 'Right: snow comes in a fall too, 一场. Last line.'),
    oops: { 部: ['xjbu', V('Trận tuyết không phải bộ phim, dù trông rất đẹp. Dùng 场!', 'A snowfall is no film, however pretty. Use 场!')], 本: ['mgnovel', V('本 đếm sách. Tuyết rơi thì là một trận: 一场!', '本 counts books. Snow comes in a fall: 一场!')] } },
  { strip: 'xjseqtv', start: '我很喜欢这□电视剧。', want: '部', signs: ['位', '场', '部'], line: 'rv_s82_seq_tv', words: ['部', '电视剧'], about: V('Hai nhân vật trên màn hình, tối nào cũng gặp.', 'Two characters on the screen, there every night.'), said: V('', ''),
    oops: { 位: ['xjactor', V('位 đếm người, như 一位演员. Còn đây là cả bộ phim!', '位 counts people, as in 一位演员. This is a whole series!')], 场: ['xjchang', V('场 là một trận, một buổi. Phim truyền hình là một BỘ: 部!', '场 is one fall or one show. A TV series is counted with 部!')] } },
];

/** What is on in the afternoon, and what at night. It asks for no word, so it counts for none. */
const PLANS = [['right', -2.8], ['same', 0], ['swap', 2.8]] as const;
const plan: Step = {
  who: 'villager', name: () => STAGER, label: V('Bảng nào đúng?', 'Which board is right?'), next: 'rv_s82b_pig', apart: true, watch: () => FOUR,
  get line() { return lineOf('rv_s82_plan'); },
  say: V('Nửa trái là buổi chiều có mặt trời, nửa phải là buổi tối có trăng. Bảng nào khớp với câu vừa nghe?', 'The left half is the afternoon, with the sun, and the right half the evening, with the moon. Which board fits the sentence you hear?'),
  after: V('Chiều diễn kịch nói, tối chiếu phim: màn kéo đúng lúc!', 'A play in the afternoon and a film at night: the curtain knows its hours!'),
  enter: () => { clearCloth(); clearProps(); show('xjboard', 0, -3.2, .9); for (const [k, x] of PLANS) show(`xjsay${k}`, x, -.7, .92); place(2.8, 4.8); },
  go: (): Target[] => PLANS.map(([k, x]): Target => ({ x, z: 1.1, reach: 1.3, y: 3.4, id: k, button: V('Treo bảng này', 'Hang this one'), ...k === 'right'
    ? { act: () => { clearCloth(); show('xjfull', 0, -1.9, 1.1); stager(-3.4, -1.3, { r: .4, mood: 'cheer' }); comic(3.4, -1.3, { r: -.4, mood: 'cheer' }); burst(0, 2, -1.2, 34, GOLD); solved(lineOf('rv_s82_welcome')); } }
    : { no: k === 'swap' ? V('Đảo mất rồi: phim chiếu giữa nắng, còn diễn viên đứng diễn lúc nửa đêm! 下午 đi với 话剧.', 'It is turned round: the film runs in the sun, and the actors play at midnight! 下午 goes with 话剧.') : V('Bảng này có hai buổi kịch, không có phim. Câu nói có 一部电影 cơ mà!', 'This board has two plays and no film. But the sentence has 一部电影!') } })),
};

const TWO: Record<string, Step> = {
  rv_s82b_intro: wings(halves(tell({
    who: 'villager', name: () => STAGER, line: () => 'rv_s82_busy', next: 'rv_s82b_teach1', watch: ROOM,
    enter: () => { fresh(); show('xjboard', -2.6, -3.8, .95); stager(-.1, -2.6, { r: -.2, mood: 'wave' }); comic(1.8, -2.6, { r: -.4 }); place(4.9, .7); },
    text: () => V('Bảng lịch trong cánh gà còn trống trơn: phim, kịch và trận đấu dồn cả vào hôm nay.', 'The board in the wings is still empty: films, plays and matches all fall on today.'),
  }))),
  rv_s82b_teach1: wings(teach({
    who: 'sandy', next: 'rv_s82b_signs',
    list: [
      { ch: '视', word: '电视剧', only: PARTS.视, say: V('礻 bên trái có sẵn. Viết 见 thấy: 视, nhìn. 电视 ti vi + 剧 kịch: PHIM TRUYỀN HÌNH!', '礻 is on the left. Write 见, to see: 视, to look. 电视, television, + 剧, a play: a TV SERIES!'), does: alone('xjtv') },
      { ch: '部', word: '部', say: V('咅 bên trái, 阝 bên phải: 部, một BỘ. Đếm phim, đếm máy!', '咅 on the left and 阝 on the right: 部 counts films, series and machines!'), does: alone('xjbu') },
      { ch: '场', word: '场', say: V('土 đất và 昜: 场, bãi đất, rồi thành một BUỔI, một TRẬN!', '土, earth, and 昜: 场, an open ground, and then one SHOW, one MATCH, one fall of rain!'), does: alone('xjchang') },
      { ch: '办', word: '举办', say: V('力 sức lực với hai chấm: 办, lo việc. 举 giơ lên + 办: ĐỨNG RA TỔ CHỨC!', '力, strength, with two dots: 办, to manage. 举, to raise, + 办: to ORGANISE!'), does: alone('xjhost') },
    ],
    after: V('一部 là một bộ phim, 一场 là một buổi diễn.', '一部 is one film, and 一场 is one showing.'),
  })),
  rv_s82b_signs: wings(impostor({
    who: 'sandy', words: ['电视剧', '部', '场', '举办', '粗心', '重点', '加班'], next: 'rv_s82b_hear1',
    say: V('Áp phích dán vội quá, mỗi lượt có một nhãn sai. Cái nào?', 'The posters went up in a hurry, and each time one label is wrong. Which one?'),
    after: V('Áp phích đúng hết rồi. Giờ nghe nhé!', 'The posters are right. Now listen!'),
    rounds: [
      { said: V('Đúng! Một cuộn phim đếm bằng 部. Thêm lượt nữa.', 'Right! One film is counted with 部. Once more.'), stands: [
        { hz: '电视剧', under: thing('xjtv', .9), no: V('Mẹ xem màn hình buổi tối: 电视剧 đúng rồi.', 'Mum watches the screen at night: 电视剧 is right.'), words: ['电视剧'] },
        { hz: '举办', under: thing('xjhost', .9), no: V('Trường đứng ra làm hội thao: 举办 đúng rồi.', 'The school runs a sports meeting: 举办 is right.'), words: ['举办'] },
        { hz: '粗心', under: thing('xjbu', .9), lies: true, truth: '部', words: ['粗心', '部'] },
      ] },
      { said: V('Đúng! Trường lo việc hội thao là 举办. Lượt cuối.', 'Right! The school runs the event: 举办. Last one.'), stands: [
        { hz: '重点', under: thing('xjhost', .9), lies: true, truth: '举办', words: ['重点', '举办'] },
        { hz: '场', under: thing('xjchang', .9), no: V('Một trận mưa: 场 đúng rồi.', 'One fall of rain: 场 is right.'), words: ['场'] },
        { hz: '部', under: thing('xjbu', .9), no: V('Một bộ phim: 部 đúng rồi.', 'One film: 部 is right.'), words: ['部'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '场', under: thing('xjchang', .9), no: V('Mưa một trận: 场 đúng rồi.', 'It rained once: 场 is right.'), words: ['场'] },
        { hz: '加班', under: thing('xjtv', .9), lies: true, truth: '电视剧', words: ['加班', '电视剧'] },
        { hz: '举办', under: thing('xjhost', .9), no: V('Trường tổ chức hội thao: 举办 đúng rồi.', 'The school organises it: 举办 is right.'), words: ['举办'] },
      ] },
    ],
  })),
  rv_s82b_hear1: wings(heard(STAGER, hearFour({
    row: FOUR_B, calls: CALLS_B, next: 'rv_s82b_ink1', name: () => STAGER, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Tai nghe kêu rè rè. Nghe từng câu rồi tới đúng hình!', 'The headset crackles. Listen to each line, and go to the right picture!'),
    after: V('Phim, mưa, hội thao: tai bạn phân ra được cả!', 'Films, rain, sports: your ears tell them all apart!'),
  }))),
  rv_s82b_ink1: wings(mend({
    who: 'tripitaka', words: ['电视剧', '部', '场', '举办'], trace: true, hide: true, next: 'rv_s82b_teach2',
    get only() { return { 视: PARTS.视 }; },
    holes: [
      { hz: '电视剧', at: 1, caption: V('phim truyền hình', 'a TV series'), line: '电视剧' },
      { hz: '部', at: 0, caption: V('một bộ (phim)', 'counts films'), line: '部' },
      { hz: '场', at: 0, caption: V('một trận, một buổi', 'counts shows'), line: '场' },
      { hz: '举办', at: 1, caption: V('đứng ra tổ chức', 'to organise'), line: '举办' },
    ],
    say: i => [V('Phấn trên bảng bị lau mất! “PHIM TRUYỀN HÌNH”: chữ giữa, 视.', 'The chalk has been wiped off! “A TV SERIES”: the middle character, 视.'), V('“MỘT BỘ (phim)”: 部.', 'It counts FILMS: 部.'), V('“MỘT TRẬN, MỘT BUỔI”: 场.', 'It counts SHOWS and MATCHES: 场.'), V('“TỔ CHỨC”: chữ cuối, 办.', '“TO ORGANISE”: the last character, 办.')][i],
    after: V('Bảng có chữ lại rồi. Còn ba tấm áp phích chưa đọc.', 'The board can be read again. Three posters are still unread.'),
  })),
  rv_s82b_teach2: wings(teach({
    who: 'tripitaka', next: 'rv_s82b_read',
    list: [
      { ch: '举', word: '举行', say: V('Hai bàn tay nâng lên cao: 举, giơ lên. 举 + 行 tiến hành: DIỄN RA, được tổ chức!', 'Hands lift something up: 举, to raise. 举 + 行, to go on: to be HELD!'), does: alone('xjhold') },
      { ch: '活', word: '活动', only: PARTS.活, say: V('氵 nước có sẵn. Viết 舌 cái lưỡi: 活, sống. 活 + 动 chuyển động: HOẠT ĐỘNG!', 'The water, 氵, is there. Write 舌, a tongue: 活, alive. 活 + 动, to move: an ACTIVITY!'), does: alone('xjevent') },
      { ch: '加', word: '加入', say: V('力 sức lực và 口 cái miệng: 加, thêm. 加 + 入 vào: GIA NHẬP!', '力, strength, and 口, a mouth: 加, to add. 加 + 入, to enter: to JOIN!'), does: alone('xjjoin') },
    ],
    after: V('Trường 举办 một 活动, nó 举行 ở công viên, bạn 加入!', 'A school 举办s an 活动, it is 举行 in the park, and you 加入!'),
  })),
  rv_s82b_read: wings(readTo({
    who: 'sandy', name: V('Ba tấm áp phích', 'Three posters'), label: GO, button: HERE, words: ['举行', '活动', '加入'], row: POSTERS, next: 'rv_s82b_hear2',
    say: V('Ba dòng chữ rơi khỏi áp phích. Đọc từng dòng: nó thuộc về hình nào?', 'Three lines fell off the posters. Read each one: which picture does it belong to?'),
    after: V('Áp phích nào cũng có chữ của nó!', 'Every poster has its own words!'),
    notices: [
      { line: 'rv_s82_event', words: ['活动'], need: 'event', meant: LINE_B.event, said: V('Đúng: đèn lồng và thư pháp! Dòng tiếp theo.', 'Right: lanterns and brush writing! Next line.') },
      { line: 'rv_s82_hold', words: ['举行'], need: 'hold', meant: LINE_B.hold, said: V('Đúng: chín giờ ở công viên! Còn một dòng.', 'Right: nine o’clock in the park! One left.') },
      { line: 'rv_s82_join', words: ['加入'], need: 'join', meant: LINE_B.join, said: V('', '') },
    ],
  })),
  rv_s82b_hear2: wings(heard(COMIC, hearFour({
    row: POSTERS, calls: POSTER_CALLS, next: 'rv_s82b_say', name: () => COMIC, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Chú hề rao trước cửa nhà hát. Nghe rồi tới đúng hình!', 'The clown calls out at the theatre door. Listen, and go to the right picture!'),
    after: V('Rao to thế, cả phố nghe thấy!', 'The whole street can hear that!'),
  }))),
  rv_s82b_say: wings(counted(() => { turnB = 0; }, errands(beside(askB), {
    who: 'wukong', words: ['学校', '举办', '运动会', '比赛', '公园', '举行', '加入', '你们', '足球'], whole: true, next: 'rv_s82b_ink2',
    after: V('Ba tấm áp phích, ba câu trả lời.', 'Three posters, three answers.'), rounds: ASKS_B,
  }))),
  rv_s82b_ink2: wings(mend({
    who: 'tripitaka', words: ['举行', '活动', '加入', '场'], hide: true, next: 'rv_s82b_count',
    get only() { return { 活: PARTS.活 }; },
    holes: [
      { hz: '举行', at: 0, caption: V('diễn ra, tổ chức', 'to be held'), line: '举行' },
      { hz: '活动', at: 0, caption: V('hoạt động', 'an activity'), line: '活动' },
      { hz: '加入', at: 0, caption: V('gia nhập', 'to join'), line: '加入' },
      { hz: '场', at: 0, caption: V('một trận, một buổi', 'counts shows'), line: '场' },
    ],
    say: i => [V('Viết vé vào cửa từ trí nhớ! “DIỄN RA”: chữ đầu, 举.', 'Write the tickets from memory! “TO BE HELD”: the first character, 举.'), V('“HOẠT ĐỘNG”: chữ đầu, 活.', '“AN ACTIVITY”: the first character, 活.'), V('“GIA NHẬP”: chữ đầu, 加.', '“TO JOIN”: the first character, 加.'), V('“MỘT TRẬN, MỘT BUỔI”: 场.', 'It counts SHOWS and MATCHES: 场.')][i],
    after: V('Vé xong rồi. Giờ đếm cho đúng: 部 hay 场?', 'The tickets are ready. Now count them right: 部 or 场?'),
  })),
  rv_s82b_count: wings(finishing(COUNTS, {
    who: 'sandy', name: () => V('Sổ đếm của nhà hát', 'The theatre’s counting book'), label: V('Chữ nào còn thiếu?', 'Which word is missing?'), words: ['部', '场', '电视剧'], next: 'rv_s82b_plan', ask: V('Chọn chữ còn thiếu!', 'Choose the missing word!'), size: .95, from: .45,
    after: V('Thứ làm ra đếm bằng 部, thứ diễn ra đếm bằng 场!', 'What is made takes 部, and what takes place takes 场!'),
  })),
  rv_s82b_plan: wings(plan),
  rv_s82b_pig: wings(readable(lies({
    words: ['活动', '电视剧', '加入', '场'], next: 'rv_s82b_end',
    say: V('Bát Giới soát vé và đọc to từng tấm. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy checks the tickets and reads them out. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới hỏi có hoạt động ăn uống không. Người quản lý giả vờ mất sóng.', 'Pigsy asks for an eating event. The stage manager pretends the headset is broken.'),
    rounds: [
      { line: lineOf('rv_s82_tv'), honest: false, words: ['电视剧'], no: V('Đây là trận mưa to, đâu có ti vi nào!', 'That is a heavy fall of rain, and there is no television there!'), scene: () => show('xjchang', 1.4, .1, .95) },
      { line: lineOf('rv_s82_join'), honest: true, words: ['加入'], no: V('Người áo đỏ bước vào đội: 加入足球队 nói đúng!', 'The one in red walks up to the team: 加入足球队 is true!'), scene: () => show('xjjoin', 1.4, .1, .95) },
      { line: lineOf('rv_s82_event'), honest: true, words: ['活动'], no: V('Đèn lồng, thư pháp, mặt nạ: 文化活动 nói đúng!', 'Lanterns, writing and a mask: 文化活动 is true!'), scene: () => show('xjevent', 1.4, .1, .95) },
      { line: lineOf('rv_s82_chang'), honest: false, words: ['场'], no: V('Đây là cuộn phim ba sao, trời có mưa đâu!', 'That is a film with three stars, and it is not raining!'), scene: () => show('xjbu', 1.4, .1, .95) },
    ],
  }))),
  rv_s82b_end: wings({
    who: 'wukong', read: true, apart: true, next: 'rv_s82c_intro', watch: () => ROOM, card: () => wonCard(BACKSTAGE_B, g),
    enter: () => { show('xjfull', -2.6, -3.8, .95); stager(-.1, -2.7, { r: .4, mood: 'cheer' }); comic(1.8, -2.6, { r: -.5, mood: 'cheer' }); place(4.9, .6); tomorrow(...BACKSTAGE_B); sfx.win(); },
    say: V('Lịch diễn đã kín bảng: chiều kịch nói, tối phim. Phông cảnh cuối cùng là một dòng sông bằng bìa. Nghỉ ở đây hay đi tiếp?', 'The board is full: a play in the afternoon and a film at night. The last piece of scenery is a cardboard river. Rest here, or go on?'),
  }),
};

// ---- Chapter 82C: A joke travels -------------------------------------------------------------------------------------------------------------
const FOUR_C: Row = {
  fun: one(0, 'xjfun', 'Cuốn sách lịch sử có hình tường thành: 关于历史的书非常有趣.', 'A history book with an old wall in it: 关于历史的书非常有趣.', .9),
  spare: spare(1),
  funny: one(2, 'xjfunny', 'Ông kể chuyện, hai người nghe cười ha hả: 那个故事真的很好笑.', 'An old man tells a story, and two listeners roar: 那个故事真的很好笑.', .9),
  lively: one(3, 'xjlively', 'Đứa trẻ vừa nhảy vừa hát dưới nắng: 性格非常活泼.', 'A child jumps and sings in the sun: 性格非常活泼.', .9),
};
const LINE_C = {
  lively: V('这个孩子性格非常活泼: HOẠT BÁT.', '这个孩子性格非常活泼: LIVELY.'),
  fun: V('这本关于历史的书非常有趣: cuốn sách THÚ VỊ.', '这本关于历史的书非常有趣: an INTERESTING book.'),
  funny: V('他讲的那个故事真的很好笑: câu chuyện BUỒN CƯỜI.', '他讲的那个故事真的很好笑: a FUNNY story.'),
  humor: V('他说话很幽默，经常把大家逗笑: nói chuyện HÀI HƯỚC.', '他说话很幽默，经常把大家逗笑: HUMOROUS, and everybody laughs.'),
  joke: V('他讲了一个很有趣的笑话: một TRUYỆN CƯỜI.', '他讲了一个很有趣的笑话: one JOKE.'),
  kidding: V('别生气，我只是在开玩笑: chỉ ĐÙA thôi.', '别生气，我只是在开玩笑: only JOKING.'),
};
const CALLS_C: Call[] = [
  { need: 'funny', words: ['好笑'], short: 'rv_s82_funny', full: 'rv_s82_funny_not', meant: LINE_C.funny },
  { need: 'lively', words: ['活泼'], short: 'rv_s82_lively', full: 'rv_s82_lively_not', meant: LINE_C.lively },
  { need: 'fun', words: ['有趣'], short: 'rv_s82_fun', full: 'rv_s82_fun_not', meant: LINE_C.fun },
];
const JOKES: Row = {
  kidding: one(0, 'xjkidding', 'Một người cau mày, người kia giơ hai tay cười xoà: 别生气，我在开玩笑.', 'One frowns, and the other smiles with both hands up: 别生气，我在开玩笑.', .9),
  humor: one(1, 'xjhumor', 'Người ở giữa nói, cả bốn người quanh đó cười: 把大家逗笑.', 'One talks in the middle, and all four around laugh: 把大家逗笑.', .9),
  joke: one(2, 'xjjoke', 'Một tờ giấy ghi 笑话, chỉ một chuyện: 讲了一个笑话.', 'One sheet marked 笑话, a single story: 讲了一个笑话.', .9),
  spare: spare(3),
};
const JOKE_CALLS: Call[] = [
  { need: 'joke', words: ['笑话'], short: 'rv_s82_joke', full: 'rv_s82_joke_not', meant: LINE_C.joke },
  { need: 'kidding', words: ['开玩笑'], short: 'rv_s82_kidding', full: 'rv_s82_kidding_not', meant: LINE_C.kidding },
  { need: 'humor', words: ['幽默'], short: 'rv_s82_humor', full: 'rv_s82_humor_not', meant: LINE_C.humor },
];

let turnC = 0;
const askC = (): void => { stager(-3.6, .2, { r: .4, mood: turnC === 0 ? 'wave' : '' }); show((['xjfunny', 'xjkidding', 'xjlively'] as const)[turnC] ?? 'xjlively', 3.6, -.3, .7); };
const doC = acts(stager, () => turnC, ['xjfunny', 'xjkidding', 'xjlively']);
const actC = (_: string[], right: boolean): void => { doC(right); if (right) turnC++; };
const ASKS_C: Errand[] = [
  { slots: [['他讲的', '他穿的'], ['笑话', '苹果'], ['很好笑', '很好吃']], want: ['他讲的', '笑话', '很好笑'], about: ['讲', '笑话', '好笑'], line: lineOf('rv_s82_ask_tale'), does: actC,
    say: V('Người quản lý hỏi chú hề diễn thế nào. Nói: TRUYỆN CƯỜI ANH ẤY KỂ RẤT BUỒN CƯỜI.', 'The stage manager asks how the clown was. Say: THE JOKE HE TOLD IS VERY FUNNY.'), said: V('Đúng! Nhưng có người đang giận chú hề.', 'Right! But somebody is cross with the clown.'),
    gag: got => told(got.join(''), `${{ 笑话: 'Truyện cười', 苹果: 'Quả táo' }[got[1]]} anh ấy ${{ 他讲的: 'kể', 他穿的: 'mặc' }[got[0]]} ${{ 很好笑: 'rất buồn cười', 很好吃: 'rất ngon' }[got[2]]}.`, `The ${{ 笑话: 'joke', 苹果: 'apple' }[got[1]]} he ${{ 他讲的: 'tells', 他穿的: 'wears' }[got[0]]} is very ${{ 很好笑: 'funny', 很好吃: 'tasty' }[got[2]]}.`, [
      V('Chú hề khoác nó lên người, xoay một vòng. KỂ là 讲.', 'The clown puts it on and turns around. To TELL is 讲.'), V('Quả táo đứng giữa sân khấu, ho khẽ một tiếng. TRUYỆN CƯỜI là 笑话.', 'An apple stands on the stage and clears its throat. A JOKE is 笑话.'), V('Bát Giới liếm mép: chuyện này vị gì? BUỒN CƯỜI là 好笑.', 'Pigsy licks his lips: what does it taste of? FUNNY is 好笑.')], got, ['他讲的', '笑话', '很好笑']) },
  { slots: [['别生气', '别起床'], ['我只是', '椅子只是'], ['在开玩笑', '在做饭']], want: ['别生气', '我只是', '在开玩笑'], about: ['生气', '只是', '开玩笑'], line: lineOf('rv_s82_ask_calm'), does: actC,
    say: V('Nói giúp chú hề: ĐỪNG GIẬN, TÔI CHỈ ĐANG NÓI ĐÙA THÔI.', 'Speak for the clown: DON’T BE ANGRY, I WAS ONLY JOKING.'), said: V('Đúng! Hết giận rồi. Còn đứa trẻ trong đoàn.', 'Right! All is forgiven. Now the child of the company.'),
    gag: got => told(got.join(''), `${{ 别生气: 'Đừng giận', 别起床: 'Đừng dậy' }[got[0]]}, ${{ 我只是: 'tôi', 椅子只是: 'cái ghế' }[got[1]]} chỉ ${{ 在开玩笑: 'đang đùa thôi', 在做饭: 'đang nấu cơm thôi' }[got[2]]}.`, `Don’t ${{ 别生气: 'be angry', 别起床: 'get up' }[got[0]]}, ${{ 我只是: 'I am', 椅子只是: 'the chair is' }[got[1]]} only ${{ 在开玩笑: 'joking', 在做饭: 'cooking' }[got[2]]}.`, [
      V('Cả hàng ghế kéo chăn ngủ tiếp. GIẬN là 生气.', 'The front row pulls up its blankets. To be ANGRY is 生气.'), V('Cái ghế cúi đầu xin lỗi, kêu cót két. TÔI là 我.', 'The chair bows and creaks an apology. I is 我.'), V('Khói bốc lên từ hộp nhắc lời. NÓI ĐÙA là 开玩笑.', 'Smoke rises from the prompter’s box. To JOKE is 开玩笑.')], got, ['别生气', '我只是', '在开玩笑']) },
  { slots: [['这个孩子', '这把椅子'], ['性格', '味道'], ['很活泼', '很便宜']], want: ['这个孩子', '性格', '很活泼'], about: ['孩子', '性格', '活泼'], line: lineOf('rv_s82_ask_child'), does: actC,
    say: V('Đứa trẻ nhảy khắp cánh gà. Nói: ĐỨA TRẺ NÀY TÍNH CÁCH RẤT HOẠT BÁT.', 'The child bounces all over the wings. Say: THIS CHILD HAS A LIVELY PERSONALITY.'),
    gag: got => told(got.join(''), `${{ 性格: 'Tính cách', 味道: 'Mùi vị' }[got[1]]} của ${{ 这个孩子: 'đứa trẻ này', 这把椅子: 'cái ghế này' }[got[0]]} rất ${{ 很活泼: 'hoạt bát', 很便宜: 'rẻ' }[got[2]]}.`, `The ${{ 性格: 'personality', 味道: 'taste' }[got[1]]} of ${{ 这个孩子: 'this child', 这把椅子: 'this chair' }[got[0]]} is very ${{ 很活泼: 'lively', 很便宜: 'cheap' }[got[2]]}.`, [
      V('Cái ghế nhảy lò cò quanh sân khấu. ĐỨA TRẺ là 孩子.', 'The chair hops around the stage. A CHILD is 孩子.'), V('Bát Giới ngửi thử, bị mắng ngay. TÍNH CÁCH là 性格.', 'Pigsy takes a sniff and is told off. PERSONALITY is 性格.'), V('Có người dán tem giảm giá, ai cũng lắc đầu. HOẠT BÁT là 活泼.', 'Somebody sticks on a price tag, and everybody shakes their head. LIVELY is 活泼.')], got, ['这个孩子', '性格', '很活泼']) },
];

type Cue = 'lamp' | 'laugh' | 'stay' | 'take';
const CUES: Spot<Cue>[] = [
  { k: 'take', x: -4.2, open: 'xjqctake', full: 'xjlctake', is: V('Hình này là khiêng con sông đi mất.', 'This one carries the river away.') },
  { k: 'stay', x: -1.4, open: 'xjqcstay', full: 'xjlcstay', is: V('Hình này là để con sông đứng yên.', 'This one leaves the river where it is.') },
  { k: 'laugh', x: 1.4, open: 'xjqclaugh', full: 'xjlclaugh', is: V('Hình này là cả nhóm cùng cười.', 'In this one everybody laughs.') },
  { k: 'lamp', x: 4.2, open: 'xjqclamp', full: 'xjlclamp', is: V('Hình này là bật đèn.', 'This one turns on the light.') },
];
const SAID: Told<Cue>[] = [
  { need: 'laugh', key: 'rv_s82_to_laugh', words: ['开玩笑'], meant: V('我在开玩笑: chú ấy ĐÙA, cứ cười là được.', '我在开玩笑: he is JOKING, so just laugh.'), said: V('Đúng: nói đùa thì cười! Câu tiếp theo.', 'Right: a joke is for laughing! Next line.') },
  { need: 'lamp', key: 'rv_s82_to_lamp', words: ['认真'], meant: V('我是认真的: chú ấy NÓI THẬT, hãy bật đèn.', '我是认真的: he is SERIOUS, so turn on the light.'), said: V('Đúng: câu này là nói thật! Còn một câu.', 'Right: this one was serious! One left.') },
  { need: 'stay', key: 'rv_s82_to_stay', words: ['笑话'], meant: V('那只是一个笑话: chỉ là CHUYỆN CƯỜI, đừng đem sông đi.', '那只是一个笑话: only a JOKE, so leave the river.'), said: V('', '') },
];

/** What is said of a joke, a joker and a child, with the word gone. Whatever is good Chinese counts. */
const TONES: Scene[] = [
  { strip: 'xjseqtalk', start: '他说话很□，大家都喜欢听。', want: '幽默', also: ['有趣'], signs: ['笑话', '有趣', '幽默'], line: 'rv_s82_seq_talk', words: ['幽默'], about: V('Một người nói, ai nghe cũng cười.', 'One talks, and everybody who listens laughs.'), said: V('Đúng: 幽默 hay 有趣 đều được. Câu tiếp theo.', 'Right: 幽默 and 有趣 both work. Next one.'),
    oops: { 笑话: ['xjjoke', V('笑话 là một câu chuyện. Tả người thì cần một tính từ!', '笑话 is a story. To say what somebody is like, take an adjective!')] } },
  { strip: 'xjseqtale', start: '他给我们讲了一个□。', want: '笑话', signs: ['好笑', '笑话', '活泼'], line: 'rv_s82_seq_tale', words: ['笑话'], about: V('Chú hề cầm một tờ giấy có chữ “ha ha”.', 'The clown holds a sheet that says “ha ha”.'), said: V('Đúng: 一个笑话, một truyện cười! Câu cuối.', 'Right: 一个笑话, one joke! Last one.'),
    oops: { 好笑: ['xjfunny', V('好笑 là “buồn cười”. Sau 一个 phải là một thứ: 笑话!', '好笑 means “funny”. After 一个 there must be a thing: 笑话!')], 活泼: ['xjlively', V('活泼 tả đứa trẻ hiếu động. Đâu có kể được một cái hoạt bát!', '活泼 is for a lively child. Nobody can tell “a lively”!')] } },
  { strip: 'xjseqcalm', start: '别生气，他只是在□。', want: '开玩笑', signs: ['开玩笑', '幽默', '活泼'], line: 'rv_s82_seq_calm', words: ['开玩笑'], about: V('Một người cau mày, người kia cười xoà.', 'One frowns, and the other smiles.'), said: V('', ''),
    oops: { 幽默: ['xjhumor', V('在 cần một việc đang làm. 幽默 là tính cách, không phải việc!', '在 wants something being done. 幽默 is a quality, and not a deed!')], 活泼: ['xjlively', V('活泼 là tính cách. Việc chú ấy đang làm là 开玩笑!', '活泼 is a quality. What he is doing is 开玩笑!')] } },
];

/** The Word-Eater took a joke for an instruction. What now? It asks for no word, so it counts for none. */
const RIVERS = [['roll', -2.8], ['away', 0], ['back', 2.8]] as const;
const river: Step = {
  who: 'villager', name: () => COMIC, label: V('Làm gì với con sông?', 'What about the river?'), next: 'rv_s82c_pig', apart: true, watch: () => FOUR,
  get line() { return lineOf('rv_s82_literal'); },
  say: () => V(`${itsName()} tin thật, vác con sông bìa ra khỏi sân khấu! Nghe chú hề nói lại, rồi chọn việc phải làm.`, `${itsName()} took it at its word and carried the cardboard river off the stage! Listen to the clown, and choose what to do.`),
  after: V('Con sông về chỗ cũ, kêu cạch một tiếng. Phía sau có gì đó!', 'The river is back in its place, with a clack. There is something behind it!'),
  enter: () => { clearCloth(); clearProps(); show('xjriver', 0, -3.2, .9); for (const [k, x] of RIVERS) show(`xjsay${k}`, x, -.7, .92); place(2.8, 4.8); },
  go: (): Target[] => RIVERS.map(([k, x]): Target => ({ x, z: 1.1, reach: 1.3, y: 3.4, id: k, button: V('Làm thế này', 'Do this'), ...k === 'back'
    ? { act: () => { clearCloth(); show('xjriver', 0, -1.9, 1.1); it(-2.6, -1.2, { r: .4, mood: 'cheer' }); comic(3.2, -1.3, { r: -.4, mood: 'cheer' }); burst(0, 2, -1.2, 34, GOLD); solved(lineOf('rv_s82_behind')); } }
    : { no: k === 'away' ? V('Khiêng đi tiếp thì vở kịch mất sông. Chú ấy vừa bảo chỉ là 开玩笑 thôi mà!', 'Carry it further, and the play has no river. But the clown just said it was only 开玩笑!') : V('Cắt con sông thành ba khúc? Không ai nhờ việc ấy. Chú ấy chỉ đùa, hãy trả lại chỗ cũ!', 'Cut the river in three? Nobody asked for that. The clown was only joking, so put it back!') } })),
};

const THREE: Record<string, Step> = {
  rv_s82c_intro: wings(halves(tell({
    who: 'villager', name: () => STAGER, line: () => 'rv_s82_is_kidding', next: 'rv_s82c_teach1', watch: ROOM,
    enter: () => { fresh(); show('xjriver', -3.1, -3.6, 1); it(-.9, -2.3, { r: .1 }); stager(.3, -2.7, { r: -.2 }); comic(1.6, -2.6, { r: -.4, mood: 'wave' }); place(5, .8); },
    text: () => V(`Chú hề bảo: đem con sông đi, tôi khát! ${itsName()} xắn tay áo liền. Người quản lý vội cản: “他在开玩笑。”`, `The clown says: take the river away, I am thirsty! ${itsName()} gets ready at once. The stage manager steps in: “他在开玩笑。”`),
  }))),
  rv_s82c_teach1: wings(teach({
    who: 'sandy', next: 'rv_s82c_signs',
    list: [
      { ch: '泼', word: '活泼', only: PARTS.泼, say: V('氵 nước có sẵn. Viết 发 bên phải: 泼, té nước. 活 sống + 泼: HOẠT BÁT!', 'The water, 氵, is there. Write 发 on the right: 泼, to splash. 活, alive, + 泼: LIVELY!'), does: alone('xjlively') },
      { ch: '趣', word: '有趣', only: PARTS.趣, say: V('走 đi có sẵn. Viết 取 lấy: 趣, điều thú vị. 有 có + 趣: THÚ VỊ!', '走, to go, is there. Write 取, to take: 趣, interest. 有, to have, + 趣: INTERESTING!'), does: alone('xjfun') },
      { ch: '笑', word: '好笑', only: PARTS.笑, say: V('竹 tre ở trên có sẵn. Viết 夭 ở dưới: 笑, cười. 好 dễ + 笑: BUỒN CƯỜI!', 'Bamboo is on top. Write 夭 below: 笑, to laugh. 好, easy, + 笑: FUNNY!'), does: alone('xjfunny') },
    ],
    after: V('Người thì 活泼, sách thì 有趣, chuyện thì 好笑.', 'A child is 活泼, a book is 有趣, and a story is 好笑.'),
  })),
  rv_s82c_signs: wings(impostor({
    who: 'sandy', words: ['活泼', '有趣', '好笑', '工资', '加班', '重点'], next: 'rv_s82c_hear1',
    say: V('Chú hề tráo nhãn cho vui, mỗi lượt có một nhãn sai. Cái nào?', 'The clown has swapped labels for fun, and each time one is wrong. Which one?'),
    after: V('Bắt được hết trò tráo nhãn! Giờ nghe nhé.', 'You caught every trick! Now listen.'),
    rounds: [
      { said: V('Đúng! Đứa trẻ nhảy nhót là 活泼. Thêm lượt nữa.', 'Right! The child that jumps about is 活泼. Once more.'), stands: [
        { hz: '有趣', under: thing('xjfun', .9), no: V('Cuốn sách lịch sử hay: 有趣 đúng rồi.', 'A good history book: 有趣 is right.'), words: ['有趣'] },
        { hz: '工资', under: thing('xjlively', .9), lies: true, truth: '活泼', words: ['工资', '活泼'] },
        { hz: '好笑', under: thing('xjfunny', .9), no: V('Người nghe cười ha hả: 好笑 đúng rồi.', 'The listeners roar with laughter: 好笑 is right.'), words: ['好笑'] },
      ] },
      { said: V('Đúng! Cuốn sách đọc mê là 有趣. Lượt cuối.', 'Right! A book that holds you is 有趣. Last one.'), stands: [
        { hz: '重点', under: thing('xjfun', .9), lies: true, truth: '有趣', words: ['重点', '有趣'] },
        { hz: '活泼', under: thing('xjlively', .9), no: V('Đứa trẻ vừa nhảy vừa hát: 活泼 đúng rồi.', 'A child that jumps and sings: 活泼 is right.'), words: ['活泼'] },
        { hz: '好笑', under: thing('xjfunny', .9), no: V('Câu chuyện làm người ta cười: 好笑 đúng rồi.', 'A story that makes people laugh: 好笑 is right.'), words: ['好笑'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '活泼', under: thing('xjlively', .9), no: V('Nhảy dưới nắng: 活泼 đúng rồi.', 'Jumping in the sun: 活泼 is right.'), words: ['活泼'] },
        { hz: '有趣', under: thing('xjfun', .9), no: V('Sách lịch sử: 有趣 đúng rồi.', 'The history book: 有趣 is right.'), words: ['有趣'] },
        { hz: '加班', under: thing('xjfunny', .9), lies: true, truth: '好笑', words: ['加班', '好笑'] },
      ] },
    ],
  })),
  rv_s82c_hear1: wings(heard(STAGER, hearFour({
    row: FOUR_C, calls: CALLS_C, next: 'rv_s82c_ink1', name: () => STAGER, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Người quản lý khen từng tiết mục. Nghe rồi tới đúng hình!', 'The stage manager praises each act. Listen, and go to the right picture!'),
    after: V('Khen ai, khen gì, bạn nghe ra hết!', 'You heard who and what was praised!'),
  }))),
  rv_s82c_ink1: wings(mend({
    who: 'tripitaka', words: ['活泼', '有趣', '好笑'], trace: true, hide: true, next: 'rv_s82c_teach2',
    get only() { return { 泼: PARTS.泼, 趣: PARTS.趣, 笑: PARTS.笑 }; },
    holes: [
      { hz: '活泼', at: 1, caption: V('hoạt bát', 'lively'), line: '活泼' },
      { hz: '有趣', at: 1, caption: V('thú vị', 'interesting'), line: '有趣' },
      { hz: '好笑', at: 1, caption: V('buồn cười', 'funny'), line: '好笑' },
    ],
    say: i => [V('Kịch bản dính phấn trắng! “HOẠT BÁT”: chữ cuối, 泼.', 'The script is covered in white powder! “LIVELY”: the last character, 泼.'), V('“THÚ VỊ”: chữ cuối, 趣.', '“INTERESTING”: the last character, 趣.'), V('“BUỒN CƯỜI”: chữ cuối, 笑.', '“FUNNY”: the last character, 笑.')][i],
    after: V('Kịch bản sạch rồi. Trang sau toàn chuyện đùa!', 'The script is clean. The next page is full of jokes!'),
  })),
  rv_s82c_teach2: wings(teach({
    who: 'tripitaka', next: 'rv_s82c_read',
    list: [
      { ch: '默', word: '幽默', only: PARTS.默, say: V('黑 đen có sẵn. Viết 犬 con chó: 默, im lặng. 幽默 mượn âm “humour”: HÀI HƯỚC!', '黑, black, is there. Write 犬, a dog: 默, silent. 幽默 borrows its sound from “humour”: HUMOROUS!'), does: alone('xjhumor') },
      { ch: '话', word: '笑话', only: PARTS.话, say: V('讠 lời nói có sẵn. Viết 舌 cái lưỡi: 话, lời. 笑 cười + 话: TRUYỆN CƯỜI!', '讠, speech, is there. Write 舌, a tongue: 话, words. 笑, to laugh, + 话: a JOKE!'), does: alone('xjjoke') },
      { ch: '玩', word: '开玩笑', only: PARTS.玩, say: V('王 có sẵn. Viết 元 bên phải: 玩, chơi. 开 + 玩 + 笑: NÓI ĐÙA!', '王 is there. Write 元 on the right: 玩, to play. 开 + 玩 + 笑: to be JOKING!'), does: alone('xjkidding') },
    ],
    after: V('Người 幽默 hay kể 笑话, và hay 开玩笑.', 'Somebody 幽默 tells 笑话 and likes to 开玩笑.'),
  })),
  rv_s82c_read: wings(readTo({
    who: 'sandy', name: V('Lề kịch bản', 'The margin of the script'), label: GO, button: HERE, words: ['幽默', '笑话', '开玩笑'], row: JOKES, next: 'rv_s82c_hear2',
    say: V('Lề kịch bản có ba dòng ghi chú. Đọc từng dòng: nó nói về hình nào?', 'There are three notes in the margin of the script. Read each one: which picture is it about?'),
    after: V('Đọc mà không phì cười, giỏi thật!', 'You read them all with a straight face!'),
    notices: [
      { line: 'rv_s82_humor', words: ['幽默'], need: 'humor', meant: LINE_C.humor, said: V('Đúng: ai quanh đó cũng cười! Dòng tiếp theo.', 'Right: everybody around laughs! Next note.') },
      { line: 'rv_s82_joke', words: ['笑话'], need: 'joke', meant: LINE_C.joke, said: V('Đúng: một tờ, một truyện cười! Còn một dòng.', 'Right: one sheet, one joke! One left.') },
      { line: 'rv_s82_kidding', words: ['开玩笑'], need: 'kidding', meant: LINE_C.kidding, said: V('', '') },
    ],
  })),
  rv_s82c_hear2: wings(heard(COMIC, hearFour({
    row: JOKES, calls: JOKE_CALLS, next: 'rv_s82c_say', name: () => COMIC, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Chú hề tập thoại sau màn. Nghe rồi tới đúng hình!', 'The clown rehearses behind the curtain. Listen, and go to the right picture!'),
    after: V('Chú hề cúi chào: khán giả tốt nhất hôm nay!', 'The clown bows: the best audience of the day!'),
  }))),
  rv_s82c_say: wings(counted(() => { turnC = 0; }, errands(beside(askC), {
    who: 'wukong', words: ['讲', '笑话', '好笑', '生气', '只是', '开玩笑', '孩子', '性格', '活泼'], whole: true, next: 'rv_s82c_ink2',
    after: V('Khen xong, dỗ xong, cả cánh gà vui vẻ.', 'Praise given, peace made, and the wings are merry.'), rounds: ASKS_C,
  }))),
  rv_s82c_ink2: wings(mend({
    who: 'tripitaka', words: ['幽默', '笑话', '开玩笑', '有趣'], hide: true, next: 'rv_s82c_cue',
    get only() { return { 默: PARTS.默, 话: PARTS.话, 玩: PARTS.玩, 趣: PARTS.趣 }; },
    holes: [
      { hz: '幽默', at: 1, caption: V('hài hước', 'humorous'), line: '幽默' },
      { hz: '笑话', at: 1, caption: V('truyện cười', 'a joke'), line: '笑话' },
      { hz: '开玩笑', at: 1, caption: V('nói đùa', 'to be joking'), line: '开玩笑' },
      { hz: '有趣', at: 1, caption: V('thú vị', 'interesting'), line: '有趣' },
    ],
    say: i => [V('Viết thẻ nhắc lời từ trí nhớ! “HÀI HƯỚC”: chữ cuối, 默.', 'Write the cue cards from memory! “HUMOROUS”: the last character, 默.'), V('“TRUYỆN CƯỜI”: chữ cuối, 话.', '“A JOKE”: the last character, 话.'), V('“NÓI ĐÙA”: chữ giữa, 玩.', '“TO BE JOKING”: the middle character, 玩.'), V('“THÚ VỊ”: chữ cuối, 趣.', '“INTERESTING”: the last character, 趣.')][i],
    after: V('Thẻ nhắc lời đủ rồi. Nhưng câu nào đùa, câu nào thật?', 'The cue cards are ready. But which line is a joke, and which is meant?'),
  })),
  rv_s82c_cue: wings(heard(COMIC, filling(CUES, SAID, {
    label: V('Nghe: đùa hay thật?', 'Listen: a joke or not?'), words: ['开玩笑', '认真', '笑话'], next: 'rv_s82c_tone', button: V('Làm việc này', 'Do this'), slip: 'gbbow',
    say: V('Chú hề lúc đùa lúc thật, mặt vẽ nên không đoán được. Nghe lời, rồi chọn việc phải làm!', 'The clown jokes one moment and means it the next, and the painted face tells nothing. Listen to the words, and choose what to do!'),
    oops: V('Bát Giới làm nhầm, đạo cụ đổ ầm ầm. Nghe lại nhé.', 'Pigsy does the wrong thing, and the props crash down. Listen again.'), after: V('Đùa thì cười, thật thì làm!', 'Laugh at a joke, and act on a request!'),
  }))),
  rv_s82c_tone: wings(finishing(TONES, {
    who: 'sandy', name: () => V('Thẻ nhắc lời bị thủng', 'Cue cards with holes'), label: V('Chữ nào còn thiếu?', 'Which word is missing?'), words: ['幽默', '笑话', '开玩笑'], next: 'rv_s82c_river', ask: V('Chọn chữ còn thiếu!', 'Choose the missing word!'), size: .95, from: .45,
    after: V('Thẻ lành lại rồi. Ơ, con sông đâu mất?', 'The cards are whole again. But where has the river gone?'),
  })),
  rv_s82c_river: wings(river),
  rv_s82c_pig: wings(readable(lies({
    words: ['活泼', '笑话', '开玩笑', '有趣'], next: 'rv_s82c_film',
    say: V('Bát Giới giới thiệu tiết mục cuối. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy introduces the last acts. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới kể truyện cười về cái bánh bao, rồi tự ăn luôn đoạn kết.', 'Pigsy tells a joke about a bun, and then eats the ending himself.'),
    rounds: [
      { line: lineOf('rv_s82_fun'), honest: true, words: ['有趣'], no: V('Cuốn sách lịch sử ở ngay đó: 书非常有趣 nói đúng!', 'The history book is right there: 书非常有趣 is true!'), scene: () => show('xjfun', 1.4, .1, .95) },
      { line: lineOf('rv_s82_lively'), honest: true, words: ['活泼'], no: V('Đứa trẻ nhảy và hát: 性格活泼 nói đúng!', 'The child jumps and sings: 性格活泼 is true!'), scene: () => show('xjlively', 1.4, .1, .95) },
      { line: lineOf('rv_s82_joke'), honest: false, words: ['笑话'], no: V('Đây là đứa trẻ đang nhảy, đâu có ai kể truyện cười!', 'That is a child jumping, and nobody is telling a joke!'), scene: () => show('xjlively', 1.4, .1, .95) },
      { line: lineOf('rv_s82_kidding'), honest: false, words: ['开玩笑'], no: V('Đây là cuốn sách lịch sử, đâu có ai giận hay đùa!', 'That is a history book, and nobody is angry or joking!'), scene: () => show('xjfun', 1.4, .1, .95) },
    ],
  }))),
  rv_s82c_film: wings(halves(tell({
    who: 'villager', name: () => RADIO, line: () => 'rv_s82_radio', next: 'rv_s82c_end', watch: ROOM,
    enter: () => { fresh(); show('xjmic', -3, -3.4, 1); it(-.9, -2.3, { r: -.2 }); stager(.3, -2.7, { r: -.3 }); comic(1.6, -2.6, { r: -.4 }); place(5.1, .8); },
    text: () => V('Sau con sông là micro của một đài phát thanh. Đèn đỏ còn sáng, bản tin cuối vẫn chạy.', 'Behind the river stands the microphone of a radio station. The red lamp is on, and the last announcement still plays.'),
  }))),
  rv_s82c_end: wings({
    who: 'wukong', read: true, apart: true, next: 'rv_s83a_intro', watch: () => ROOM, card: () => wonCard(BACKSTAGE_C, g),
    buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('rv_s82a_intro') }],
    enter: () => { show('xjmic', -3, -3.4, .95); it(-.9, -2.3, { r: .1 }); stager(.3, -2.7, { r: .1, mood: 'cheer' }); comic(1.6, -2.6, { r: -.2, mood: 'cheer' }); place(5, .7); tomorrow(...BACKSTAGE_C); sfx.win(); },
    say: V('Đài Làng Tiếng Vọng vẫn phát, mà trong phòng không có ai. Bản tin này thu từ bao giờ? Chơi lại chặng này, hay nghỉ ở đây?', 'Echo Village Radio is still on the air, with nobody in the room. When was this recorded? Play this stage again, or rest here?'),
  }),
};

for (const [steps, from] of [[ONE, 'rv_s82a_intro'], [TWO, 'rv_s82b_intro'], [THREE, 'rv_s82c_intro']] as const) onMeadow(steps, from, V('Diễn viên dư ra', 'The extra actor'));
