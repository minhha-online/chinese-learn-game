// The Other Winner (design/stage-42-plan.md): Stage 42, in Land 3 (HSK 3).
// Chapter 42A gives every athlete the right court. Chapter 42B looks at the last rally in slow motion: a point is 得分, the first prize is 得第一, and practice counts for neither.
// Chapter 42C turns the finish camera round, from the winner to the last runner. Whoever stood behind it put it down to help her.
import { say, sfx } from '../audio';
import { lineOf } from '../content/content';
import type { Both } from '../game/types';
import { PARTS, wonCard } from '../play/cards';
import { byEar, type Heard } from '../play/craft';
import { mend } from '../play/mend';
import { order as errands, type Errand } from '../play/order';
import { V, g, to, type Step } from '../play/play';
import { clearCloth, spread, type Guest, type Thing } from '../world/picnic';
import { burst } from '../world/scene';
import { craft, fresh, impostor, lies, poof, show, teach } from './feast';
import { counted, one, readTo, told } from './journey';
import { finishing, slip, type Scene } from './land3stage39';
import { at, beside, readable } from './lost';
import { hour, later, onMeadow, place, put, tell, tomorrow } from './picnic';
import { both, halves } from './school';
import { ROOM, hears, shine, thing } from './shop';
import { FOUR, hearFour, type Call, type Row } from './stop';

/** 得 as to win, dé. The 得 of HSK 2, de, and the 得 of Stage 30, děi, are other words. */
export const WIN = '得:hsk3_0083';
/** The new words of the three chapters (20 HSK 3 entries). */
export const GAMES_A = ['体育', '体育馆', '球场', '运动会', '运动员', '羽毛球', '网球'];
export const GAMES_B = ['比赛', '参加', '得分', WIN, '成绩', '锻炼', '练'];
export const GAMES_C = ['练习', '坚持', '努力', '提高', '水平', '得到'];

const RUNNER = V('Cô chạy cuối', 'The last runner'), AN = V('An An', 'An'), SOMEBODY = V('Giọng ai đó', 'Somebody’s voice');
const GOLD = [0xffc23a, 0xfff1cf, 0xff8a2a], GREY = [0x8f8aa8, 0xffffff];

/** In the gym, in the afternoon. */
const hallway = (s: Step): Step => { const { enter } = s; return at('gym')(Object.assign(s, { enter: () => { hour(.3); enter?.(); } })); };
const her = (x: number, z: number, more: Partial<Guest> = {}): void => put('runner', x, z, more);
const an = (x: number, z: number, more: Partial<Guest> = {}): void => put('an', x, z, more);
/** Shows one thing alone while a character is taught. */
const alone = (what: Thing, size = 1.05) => (): void => { clearCloth(); show(what, 0, -2, size); shine(); };
/** What a chapter's orders do: the runner is glad when it is right, and Pigsy gets it wrong. */
const acts = (turn: () => number, good: readonly Thing[], bad: readonly Thing[]) => (right: boolean): void => {
  clearCloth(); if (right) her(-1.6, .3, { r: .4, mood: 'cheer' }); else put('pigsy', -1.5, .3, { r: .3, mood: 'angry' });
  show((right ? good : bad)[turn()], 1.2, 0, .9); poof(right);
};

// ---- Chapter 42A: A mixed-up court -------------------------------------------------------------------------------------------------------
const PROGRAMME: Row = {
  lesson: one(0, 'gmclass', 'Thầy thổi còi, cả lớp nhảy: tiết 体育.', 'The teacher blows a whistle and the class jumps: a 体育 lesson.', .9),
  court: one(1, 'gmcourt', 'Một cái sân có lưới và vạch kẻ: 球场.', 'A court with a net and white lines: 球场.', .9),
  meet: one(2, 'gmmeet', 'Cờ bay và bục trao giải: 运动会.', 'Flags and a winners’ podium: 运动会.', .9),
  hall: one(3, 'gmhall', 'Cả một tòa nhà để chơi thể thao: 体育馆.', 'A whole building for sports: 体育馆.', .9),
};
const LINE_A = {
  lesson: V('Câu này là 今天有体育课: hôm nay có tiết THỂ DỤC.', 'It says 今天有体育课: there is a SPORTS lesson today.'), court: V('Câu này là 球场在哪儿: SÂN BÓNG ở đâu?', 'It says 球场在哪儿: where is the COURT?'),
  meet: V('Câu này là 运动会开始了: HỘI THAO bắt đầu rồi.', 'It says 运动会开始了: the SPORTS DAY has begun.'), hall: V('Câu này là 体育馆开门了: NHÀ THI ĐẤU mở cửa rồi.', 'It says 体育馆开门了: the GYM has opened.'),
};
const PROGRAMME_CALLS: Call[] = [
  { need: 'meet', words: ['运动会'], short: 'l3s42_meet', full: 'l3s42_meet_not', meant: LINE_A.meet },
  { need: 'lesson', words: ['体育'], short: 'l3s42_class', full: 'l3s42_class_not', meant: LINE_A.lesson },
  { need: 'hall', words: ['体育馆'], short: 'l3s42_hall', full: 'l3s42_hall_not', meant: LINE_A.hall },
  { need: 'court', words: ['球场'], short: 'l3s42_court', full: 'l3s42_court_not', meant: LINE_A.court },
];
const PLAYERS: Row = {
  tennis: one(0, 'gmten', 'Lưới thấp, bóng tròn màu vàng xanh: 网球.', 'A low net and a round yellow-green ball: 网球.', .9),
  soccer: one(1, 'gmsoc', 'Đây là bóng đá. Không ai nhắc tới nó.', 'This is football. Nobody spoke of it.', .9),
  athlete: one(2, 'gmath', 'Người này đeo số áo và chạy rất nhanh: 运动员.', 'This one wears a number and runs fast: 运动员.', .9),
  badm: one(3, 'gmbad', 'Lưới cao, quả cầu có lông: 羽毛球.', 'A high net and a ball with feathers: 羽毛球.', .9),
};
const PLAYER_CALLS: Call[] = [
  { need: 'badm', words: ['羽毛球'], short: 'l3s42_badm', full: 'l3s42_badm_not', meant: V('我们打羽毛球吧: chúng mình đánh CẦU LÔNG đi.', '我们打羽毛球吧: let’s play BADMINTON.') },
  { need: 'athlete', words: ['运动员'], short: 'l3s42_athlete', full: 'l3s42_athlete_not', meant: V('她是运动员: cô ấy là VẬN ĐỘNG VIÊN.', '她是运动员: she is an ATHLETE.') },
  { need: 'tennis', words: ['网球'], short: 'l3s42_tennis', full: 'l3s42_tennis_not', meant: V('他会打网球: anh ấy biết đánh QUẦN VỢT.', '他会打网球: he can play TENNIS.') },
];

let turnA = 0;
const askGames = (): void => { her(-3.6, .2, { r: .4, mood: turnA === 0 ? 'wave' : '' }); show((['gmcourt', 'gmbad', 'gmclass'] as const)[turnA] ?? 'gmclass', 3.6, -.3, .7); };
const actA = acts(() => turnA, ['gmcourt', 'gmbad', 'gmclass'], ['gmlazy', 'gmhuge', 'gmlazy']);
const gamesAct = (_: string[], right: boolean): void => { actA(right); if (right) turnA++; };
const GAME_ASKS: Errand[] = [
  { slots: [['请问，', '谢谢，'], ['饭店', '球场'], ['在哪儿', '在这儿']], want: ['请问，', '球场', '在哪儿'], about: ['请问', '球场', '哪儿'], line: lineOf('l3s42_ask_court'), does: gamesAct,
    say: V('Mũi tên bút chì dẫn vào nhà thi đấu rồi mất hút. Hỏi cô chạy cuối: XIN HỎI, SÂN BÓNG Ở ĐÂU?', 'The pencilled arrow leads into the gym and stops. Ask the last runner: EXCUSE ME, WHERE IS THE COURT?'), said: V('Cô chỉ tay sang bên. Hai sân, hai cái lưới, mà biển thì trống trơn!', 'She points across the hall. Two courts, two nets, and not a word on the signs!'),
    gag: got => told(got.join(''), `${{ '请问，': 'Xin hỏi', '谢谢，': 'Cảm ơn' }[got[0]]}, ${{ 球场: 'sân bóng', 饭店: 'quán ăn' }[got[1]]} ở ${{ 在哪儿: 'đâu', 在这儿: 'đây' }[got[2]]}.`, `${{ '请问，': 'Excuse me', '谢谢，': 'Thank you' }[got[0]]}, ${{ 在哪儿: 'where is', 在这儿: 'here is' }[got[2]]} the ${{ 球场: 'court', 饭店: 'restaurant' }[got[1]]}.`, [
      V('Cô tưởng bạn đã tìm ra rồi, vẫy tay chào. XIN HỎI là 请问!', 'She thinks you have found it, and waves goodbye. EXCUSE ME is 请问!'), V('Bát Giới nghe tới quán ăn, chạy trước cả vận động viên. SÂN BÓNG là 球场.', 'Pigsy hears of a restaurant and outruns every athlete. The COURT is 球场.'), V('Cô nhìn xuống chân: “Ở đây á?” Hỏi Ở ĐÂU thì phải là 在哪儿.', 'She looks down at her feet. “Right here?” To ask WHERE, say 在哪儿.')], got, ['请问，', '球场', '在哪儿']) },
  { slots: [['我们', '你们'], ['吃', '打'], ['羽毛球吧', '网球吧']], want: ['我们', '打', '羽毛球吧'], about: ['我们', '打', '羽毛球'], line: lineOf('l3s42_badm'), does: gamesAct,
    say: V('An An cầm quả cầu có lông, chưa có ai chơi cùng. Rủ: CHÚNG MÌNH ĐÁNH CẦU LÔNG ĐI!', 'An holds a shuttle with feathers, and nobody to play with. Say: LET’S PLAY BADMINTON!'), said: V('An An cười tít mắt, phát quả cầu đầu tiên. Bỗng chuông reo!', 'An beams, and serves. And then a bell rings!'),
    gag: got => told(got.join(''), `${{ 我们: 'Chúng mình', 你们: 'Các bạn' }[got[0]]} ${{ 打: 'đánh', 吃: 'ăn' }[got[1]]} ${{ 羽毛球吧: 'cầu lông', 网球吧: 'quần vợt' }[got[2]]} đi.`, `${{ 我们: 'Let us', 你们: 'You all' }[got[0]]} ${{ 打: 'play', 吃: 'eat' }[got[1]]} ${{ 羽毛球吧: 'badminton', 网球吧: 'tennis' }[got[2]]}.`, [
      V('Mọi người vào sân, còn bạn đứng ngoài. CHÚNG MÌNH là 我们!', 'Everybody goes in, and you are left outside. LET US is 我们!'), V('Bát Giới nhai thử quả cầu, ho ra ba sợi lông. ĐÁNH là 打.', 'Pigsy takes a bite, and coughs up three feathers. To PLAY is 打.'), V('Một quả bóng vàng xanh bay tới, quả cầu rơi mất. CẦU LÔNG là 羽毛球.', 'A yellow-green ball flies in, and the shuttle is lost. BADMINTON is 羽毛球.')], got, ['我们', '打', '羽毛球吧']) },
  { slots: [['明天', '今天'], ['有', '没有'], ['体育课', '汉语课']], want: ['今天', '有', '体育课'], about: ['今天', '有', '体育'], line: lineOf('l3s42_class'), does: gamesAct,
    say: V('Chuông reo mà ai cũng ngồi yên. Báo cho cả lớp: HÔM NAY CÓ TIẾT THỂ DỤC!', 'The bell rings, and nobody gets up. Tell the class: THERE IS A SPORTS LESSON TODAY!'),
    gag: got => told(got.join(''), `${{ 今天: 'Hôm nay', 明天: 'Ngày mai' }[got[0]]} ${{ 有: 'có', 没有: 'không có' }[got[1]]} tiết ${{ 体育课: 'thể dục', 汉语课: 'tiếng Trung' }[got[2]]}.`, `There is ${{ 有: 'a', 没有: 'no' }[got[1]]} ${{ 体育课: 'sports', 汉语课: 'Chinese' }[got[2]]} lesson ${{ 今天: 'today', 明天: 'tomorrow' }[got[0]]}.`, [
      V('Cả lớp nằm xuống ngủ tiếp tới mai. HÔM NAY là 今天!', 'The whole class lies down until tomorrow. TODAY is 今天!'), V('Tiếng reo hò, rồi tiếng ngáy. CÓ là 有.', 'First they cheer, and then they snore. THERE IS: 有.'), V('Ai cũng mở sách ra chép chữ trên sàn đấu. THỂ DỤC là 体育.', 'Everybody opens a book, and copies characters on the court. SPORTS is 体育.')], got, ['今天', '有', '体育课']) },
];

/** The four places of the sports day. Their boards have lost their pictures, and come back when the right athletes stand there. */
type Place = 'bad' | 'ten' | 'hall' | 'run';
const PLACES: { k: Place; x: number; is: Both }[] = [
  { k: 'ten', x: -4.2, is: V('Sân này lưới thấp, bóng tròn: 网球.', 'This one has a low net and round balls: 网球.') }, { k: 'run', x: -1.4, is: V('Đây là đường chạy.', 'This is the running track.') },
  { k: 'bad', x: 1.4, is: V('Sân này lưới cao: 羽毛球.', 'This one has a high net: 羽毛球.') }, { k: 'hall', x: 4.2, is: V('Đây là cả tòa nhà: 体育馆.', 'This is the whole building: 体育馆.') },
];
const GOES: { need: Place; key: string; words: string[]; meant: Both; said: Both }[] = [
  { need: 'bad', key: 'l3s42_go_badm', words: ['羽毛球'], meant: V('Người ấy nói 我想打羽毛球: muốn đánh CẦU LÔNG.', 'They said 我想打羽毛球: I want to play BADMINTON.'), said: V('Quả cầu bay qua lưới cao! Người tiếp theo.', 'The shuttle sails over the high net! Next, please.') },
  { need: 'ten', key: 'l3s42_go_tennis', words: ['网球'], meant: V('Người ấy nói 我想打网球: muốn đánh QUẦN VỢT.', 'They said 我想打网球: I want to play TENNIS.'), said: V('Bóng nảy đúng sân! Còn hai chỗ nữa.', 'The ball bounces on the right court! Two places to go.') },
  { need: 'hall', key: 'l3s42_go_hall', words: ['运动员', '体育馆'], meant: V('Người ấy nói 运动员在体育馆: vận động viên ở NHÀ THI ĐẤU.', 'They said 运动员在体育馆: the athletes are in the GYM.'), said: V('Các vận động viên đã vào nhà thi đấu! Còn một người.', 'The athletes are in the gym! One left.') },
  { need: 'run', key: 'l3s42_go_run', words: ['运动会'], meant: V('Người ấy nói 运动会开始了，我去跑步: hội thao bắt đầu rồi, đi CHẠY.', 'They said 运动会开始了，我去跑步: the sports day has begun, and off to RUN.'), said: V('', '') },
];
let placed = 0;
const places = (): void => { clearCloth(); for (const p of PLACES) show(GOES.findIndex(t => t.need === p.k) < placed ? `gml${p.k}` : `gmq${p.k}`, p.x, -.7, .92); };
const courts = (): Step => {
  const s = byEar(craft, {
    who: 'villager', kind: 'T10', words: ['羽毛球', '网球', '运动员', '体育馆', '运动会'], from: [2.8, 4.8], folk: [], next: 'l3s42a_pig', watch: FOUR, enter: () => { placed = 0; places(); }, calm: places,
    spots: Object.fromEntries(PLACES.map(({ k, x }) => [k, { x, z: 1.1, y: 3.4, button: V('Mời vào chỗ này', 'Send them here') }])),
    say: V('Biển của bốn nơi đều mất hình. Nghe từng người nói rồi mời vào đúng chỗ!', 'The boards of all four places have lost their pictures. Listen to each of them, and send them to the right place!'),
    after: () => V('Cầu lông, quần vợt, nhà thi đấu, đường chạy: chương trình đã in lại xong!', 'Badminton, tennis, the gym and the track: the programme is complete again!'),
    rounds: () => GOES.map((d): Heard => ({
      line: hears(d.key, d.key + '_not'), need: d.need, words: d.words, win: () => { placed++; places(); burst(PLACES.find(x => x.k === d.need)!.x, 1.6, -.4, 30, GOLD); sfx.good(); }, next: d.said,
      wrong: id => { const m = both(PLACES.find(x => x.k === id)!.is, d.meant); return V(`${m.vi} Nhầm đồ rồi: một quả cầu khổng lồ trôi lững lờ qua lưới!`, `${m.en} The wrong gear: an enormous shuttle drifts across the net!`); },
    })),
  });
  return readable(Object.assign(slip(s, t => { const p = PLACES.find(x => x.k === t.id)!; spread.delete(`gml${p.k}`); spread.delete(`gmq${p.k}`); show('gmhuge', p.x, -.7, .92); burst(p.x, 1.6, -.4, 26, GREY); }, places, () => placed), { label: V('Nghe rồi mời đúng chỗ', 'Listen and send them there'), name: () => SOMEBODY }));
};

const ONE: Record<string, Step> = {
  l3s42a_intro: hallway(halves(tell({
    who: 'villager', name: () => RUNNER, line: () => 'l3s42_meet', next: 'l3s42a_teach1', watch: ROOM,
    enter: () => { fresh(); show('gmphoto', -3.2, -3.9, .85); her(-1.2, -2.6, { r: .3, mood: 'wave' }); an(1.6, -2.5, { r: -.3 }); place(4.9, .7); },
    text: () => V('Mũi tên bút chì chỉ vào người chạy cuối cùng. Dưới bức ảnh ở vạch đích ghi: 林老师, cô giáo Lâm. Người chạy nhanh nhất giữ chiếc cúp. Còn cô chạy cuối giữ một bức ảnh lồng khung, mà người trong ảnh không phải chỉ có cô.', 'The pencilled arrow points to the last runner. Under the picture from the finish it says 林老师, Teacher Lin. The fastest runner kept the trophy. The last one kept a framed photograph, and there is somebody at its edge.'),
  }))),
  l3s42a_teach1: hallway(teach({
    who: 'sandy', next: 'l3s42a_read',
    list: [
      { ch: '体', word: '体育', only: PARTS.体, say: V('亻 người ở bên trái. Viết 本 gốc: gốc của con người là thân thể, 体. 体育: THỂ DỤC!', '亻, a person, is on the left. Write 本, the root: the root of a person is the body, 体. 体育: SPORTS!'), does: alone('gmclass') },
      { ch: '馆', word: '体育馆', only: PARTS.馆, say: V('饣 đã có ở bên trái. Viết 官: 馆, tòa nhà cho mọi người. 体育馆: NHÀ THI ĐẤU!', '饣 is on the left. Write 官: 馆, a house open to all. 体育馆: the GYM!'), does: alone('gmhall') },
      { ch: '场', word: '球场', only: PARTS.场, say: V('土 đất ở bên trái. Viết nửa bên phải: 场, bãi đất rộng. 球场: SÂN BÓNG!', '土, earth, is on the left. Write the right side: 场, an open field. 球场: a COURT!'), does: alone('gmcourt') },
      { ch: '会', word: '运动会', only: PARTS.会, say: V('人 người ở trên. Viết 云 mây ở dưới: người kéo tới đông như mây, 会. 运动会: HỘI THAO!', '人, people, is on top. Write 云, clouds, below: people gather like clouds, 会. 运动会: a SPORTS DAY!'), does: alone('gmmeet') },
    ],
    after: V('体育 là môn học, 体育馆 là tòa nhà, 球场 là cái sân, 运动会 là ngày hội.', '体育 is the subject, 体育馆 the building, 球场 the court, 运动会 the big day.'),
  })),
  l3s42a_read: hallway(readTo({
    who: 'sandy', name: V('Tờ chương trình', 'The programme'), label: V('Đọc rồi tới đúng chỗ', 'Read and go there'), button: V('Dán ở đây', 'Stick it here'), words: ['体育', '体育馆', '球场', '运动会'], row: PROGRAMME, next: 'l3s42a_hear1',
    say: V('Tờ chương trình hội thao rách thành từng dòng. Đọc mỗi dòng: nó thuộc về hình nào?', 'The programme of the sports day is torn into strips. Read each one: which picture does it belong to?'),
    after: V('Chương trình dán lại xong! Loa trong nhà thi đấu kêu rè rè.', 'The programme is whole again! And the loudspeaker in the gym begins to crackle.'),
    notices: [
      { line: 'l3s42_class', words: ['体育'], need: 'lesson', meant: LINE_A.lesson, said: V('Đúng tiết thể dục! Dòng tiếp theo.', 'The sports lesson! Next strip.') },
      { line: 'l3s42_hall', words: ['体育馆'], need: 'hall', meant: LINE_A.hall, said: V('Đúng tòa nhà mở cửa! Dòng tiếp theo.', 'The building with its doors open! Next strip.') },
      { line: 'l3s42_court', words: ['球场'], need: 'court', meant: LINE_A.court, said: V('Đúng cái sân! Còn một dòng.', 'The court! One left.') },
      { line: 'l3s42_meet', words: ['运动会'], need: 'meet', meant: LINE_A.meet, said: V('', '') },
    ],
  })),
  l3s42a_hear1: hallway(hearFour({
    row: PROGRAMME, calls: PROGRAMME_CALLS, next: 'l3s42a_ink1', name: () => SOMEBODY, stand: () => {},
    label: V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), button: V('Hình này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Loa phát thanh kêu rè rè. Nghe rồi tới đúng hình!', 'The loudspeaker crackles. Listen, and go to the right picture!'),
    after: V('Tiết học, tòa nhà, cái sân, ngày hội: bạn nghe ra hết!', 'The lesson, the building, the court, the big day: you can hear them all!'),
  })),
  l3s42a_ink1: hallway(mend({
    who: 'tripitaka', words: ['体育', '体育馆', '球场', '运动会'], trace: true, hide: true, next: 'l3s42a_teach2',
    get only() { return { 体: PARTS.体, 育: PARTS.育, 馆: PARTS.馆, 场: PARTS.场, 会: PARTS.会 }; },
    holes: [
      { hz: '有体育课', at: [1, 2], caption: V('có tiết thể dục', 'a sports lesson'), line: '体育' },
      { hz: '体育馆开门', at: 2, caption: V('nhà thi đấu mở cửa', 'the gym opens'), line: '体育馆' },
      { hz: '球场在哪儿', at: 1, caption: V('sân bóng ở đâu', 'where is the court'), line: '球场' },
      { hz: '运动会开始', at: 2, caption: V('hội thao bắt đầu', 'the sports day begins'), line: '运动会' },
    ],
    say: i => [V('Mồ hôi nhỏ nhòe cả chữ! “Có tiết THỂ DỤC”: 体, rồi 育.', 'Sweat has washed the words away! “A SPORTS lesson”: 体, then 育.'), V('“NHÀ THI ĐẤU mở cửa”: chữ cuối, 馆.', '“The GYM opens”: the last character, 馆.'), V('“SÂN BÓNG ở đâu”: chữ sau, 场.', '“Where is the COURT”: the second character, 场.'), V('“HỘI THAO bắt đầu”: chữ cuối, 会.', '“The SPORTS DAY begins”: the last character, 会.')][i],
    after: V('Biển sáng rõ rồi. Người chơi bắt đầu kéo tới!', 'The signs are clear again. And here come the players!'),
  })),
  l3s42a_teach2: hallway(teach({
    who: 'tripitaka', next: 'l3s42a_signs',
    list: [
      { ch: '员', word: '运动员', only: PARTS.员, say: V('口 cái miệng ở trên. Viết 贝 ở dưới: 员, một người trong đội. 运动员: VẬN ĐỘNG VIÊN!', '口, a mouth, is on top. Write 贝 below: 员, one of the team. 运动员: an ATHLETE!'), does: alone('gmath') },
      { ch: '羽', word: '羽毛球', say: V('Hai cánh chim đặt cạnh nhau: 羽, lông cánh. 羽毛球, quả bóng có lông: CẦU LÔNG!', 'Two wings side by side: 羽, feathers. 羽毛球, the ball with feathers: BADMINTON!'), does: alone('gmbad') },
      { ch: '网', word: '网球', say: V('Cái khung, rồi hai dấu chéo đan bên trong: 网, tấm lưới. 网球: QUẦN VỢT!', 'A frame, and two crosses woven inside: 网, a net. 网球: TENNIS!'), does: alone('gmten') },
    ],
    after: V('羽毛球 có lông, 网球 có lưới trong tên. Đừng đưa nhầm vợt nhé!', '羽毛球 has feathers in its name, and 网球 has a net. Don’t mix up the rackets!'),
  })),
  l3s42a_signs: hallway(impostor({
    who: 'sandy', words: ['运动员', '羽毛球', '网球', '体育馆', '球场'], next: 'l3s42a_hear2',
    say: V('Có kẻ tráo biển trong nhà thi đấu, một tấm sai chỗ. Tấm nào?', 'Somebody has switched the signs in the gym, and one is wrong. Which?'),
    after: V('Biển nào sân nấy! Giờ nghe xem ai muốn chơi gì.', 'Every sign is back! Now hear who wants to play what.'),
    rounds: [
      { said: V('Đúng! Lưới cao, quả cầu có lông: 羽毛球. Thêm lượt nữa.', 'Right! A high net and feathers: 羽毛球. Once more.'), stands: [
        { hz: '运动员', under: thing('gmath', .9), no: V('Người đeo số áo đang chạy: 运动员 đúng rồi.', 'A runner with a number: 运动员 is right.'), words: ['运动员'] },
        { hz: '网球', under: thing('gmbad', .9), lies: true, truth: '羽毛球', words: ['网球', '羽毛球'] },
        { hz: '体育馆', under: thing('gmhall', .9), no: V('Cả một tòa nhà: 体育馆 đúng rồi.', 'A whole building: 体育馆 is right.'), words: ['体育馆'] },
      ] },
      { said: V('Đúng! Lưới thấp, bóng tròn: 网球. Lượt cuối.', 'Right! A low net and a round ball: 网球. Last one.'), stands: [
        { hz: '羽毛球', under: thing('gmten', .9), lies: true, truth: '网球', words: ['羽毛球', '网球'] },
        { hz: '球场', under: thing('gmcourt', .9), no: V('Cái sân có vạch kẻ: 球场 đúng rồi.', 'A court with its lines: 球场 is right.'), words: ['球场'] },
        { hz: '运动员', under: thing('gmath', .9), no: V('Người đeo số áo đang chạy: 运动员 đúng rồi.', 'A runner with a number: 运动员 is right.'), words: ['运动员'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '网球', under: thing('gmten', .9), no: V('Lưới thấp, bóng tròn: 网球 đúng rồi.', 'A low net and a round ball: 网球 is right.'), words: ['网球'] },
        { hz: '羽毛球', under: thing('gmbad', .9), no: V('Quả cầu có lông: 羽毛球 đúng rồi.', 'A ball with feathers: 羽毛球 is right.'), words: ['羽毛球'] },
        { hz: '体育馆', under: thing('gmath', .9), lies: true, truth: '运动员', words: ['体育馆', '运动员'] },
      ] },
    ],
  })),
  l3s42a_hear2: hallway(hearFour({
    row: PLAYERS, calls: PLAYER_CALLS, next: 'l3s42a_say', name: () => AN, stand: () => {},
    label: V('Nghe rồi tìm đúng người', 'Listen and find them'), button: V('Chỗ này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('An An kể về từng người trong sân. Nghe rồi tới đúng chỗ!', 'An talks about everybody in the hall. Listen, and go to them!'),
    after: V('Ai chơi môn nào, bạn nghe là biết ngay!', 'You can hear at once who plays what!'),
  })),
  l3s42a_say: hallway(counted(() => { turnA = 0; }, errands(beside(askGames), {
    who: 'wukong', words: ['请问', '球场', '哪儿', '我们', '打', '羽毛球', '今天', '有', '体育'], whole: true, next: 'l3s42a_ink2',
    after: V('Cả lớp chạy ào ra. Cô chạy cuối cười: “Khoan, sân nào của ai đã chứ!”', 'The whole class storms out. The last runner laughs. “Wait, whose court is whose?”'), rounds: GAME_ASKS,
  }))),
  l3s42a_ink2: hallway(mend({
    who: 'tripitaka', words: ['运动员', '羽毛球', '网球'], hide: true, next: 'l3s42a_court',
    get only() { return { 员: PARTS.员, 球: PARTS.球 }; },
    holes: [
      { hz: '她是运动员', at: 4, caption: V('là vận động viên', 'is an athlete'), line: '运动员' },
      { hz: '打羽毛球', at: [1, 2, 3], caption: V('đánh cầu lông', 'play badminton'), line: '羽毛球' },
      { hz: '会打网球', at: 2, caption: V('biết đánh quần vợt', 'can play tennis'), line: '网球' },
    ],
    say: i => [V('Viết thẻ tên cho người chơi, từ trí nhớ! “Là VẬN ĐỘNG VIÊN”: chữ cuối, 员.', 'Write cards for the players, from memory! “Is an ATHLETE”: the last character, 员.'), V('“Đánh CẦU LÔNG”: 羽, 毛, rồi 球.', '“Play BADMINTON”: 羽, 毛, then 球.'), V('“Biết đánh QUẦN VỢT”: chữ trước, 网.', '“Can play TENNIS”: the first character, 网.')][i],
    after: V('Ai cũng có thẻ rồi. Mời vào sân!', 'Everybody has a card. Now to the courts!'),
  })),
  l3s42a_court: hallway(courts()),
  l3s42a_pig: hallway(readable(lies({
    words: ['网球', '羽毛球', '运动会', '体育馆'], next: 'l3s42a_end',
    say: V('Lượt hai: các môn đổi chỗ, và Bát Giới làm bình luận viên. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: the sports have changed places, and Pigsy is the commentator. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới chỉ giỏi một môn: nằm ghế dự bị.', 'Pigsy is good at one sport only: lying on the substitutes’ bench.'),
    rounds: [
      { line: lineOf('l3s42_is_tennis'), honest: false, words: ['网球'], no: V('Quả cầu có lông kìa: đây là 羽毛球, không phải 网球!', 'Look at those feathers: this is 羽毛球, not 网球!'), scene: () => show('gmbad', 1.4, .1, .95) },
      { line: lineOf('l3s42_meet'), honest: true, words: ['运动会'], no: V('Cờ bay và bục trao giải: 运动会开始了 là đúng!', 'Flags and a podium: 运动会开始了 is true!'), scene: () => show('gmmeet', 1.4, .1, .95) },
      { line: lineOf('l3s42_is_badm'), honest: false, words: ['羽毛球'], no: V('Bóng tròn, lưới thấp: đây là 网球, không phải 羽毛球!', 'A round ball and a low net: this is 网球, not 羽毛球!'), scene: () => show('gmten', 1.4, .1, .95) },
      { line: lineOf('l3s42_hall'), honest: true, words: ['体育馆'], no: V('Tòa nhà mở toang cửa: 体育馆开门了 là đúng!', 'The building stands wide open: 体育馆开门了 is true!'), scene: () => show('gmhall', 1.4, .1, .95) },
    ],
  }))),
  l3s42a_end: hallway({
    who: 'wukong', read: true, apart: true, next: 'l3s42b_intro', watch: () => ROOM, card: () => wonCard(GAMES_A, g),
    enter: () => { show('gmlbad', -3.1, -3.9, .9); her(-.9, -2.7, { r: .3, mood: 'cheer' }); an(1.6, -2.6, { r: -.3, mood: 'cheer' }); place(4.9, .6); tomorrow(...GAMES_A); sfx.win(); },
    say: V('Sân nào biển nấy! Nhưng trên bảng điểm có hai con số không chịu đứng yên. Nghỉ ở đây hay đi tiếp?', 'Every court has its sign! But on the scoreboard two numbers will not stay put. Rest here, or go on?'),
  }),
};

// ---- Chapter 42B: Two scores -------------------------------------------------------------------------------------------------------------
const MATCH: Row = {
  first: one(0, 'gmfirst', 'Đứng trên bục số 1, có cúp: 得了第一名.', 'On step number 1, with a trophy: 得了第一名.', .9),
  join: one(1, 'gmjoin', 'Giơ tay ở bàn ghi danh: 我想参加.', 'A hand goes up at the desk: 我想参加.', .9),
  point: one(2, 'gmpoint', 'Bảng điểm vừa nhảy thêm một: 得分.', 'The board has just gone up by one: 得分.', .9),
  match: one(3, 'gmmatch', 'Hai bên đấu với nhau, bảng còn 0 : 0: 比赛开始了.', 'Two sides, and the board still says 0 : 0: 比赛开始了.', .9),
};
const LINE_B = {
  first: V('Câu này là 她得了第一名: cô ấy GIÀNH hạng nhất.', 'It says 她得了第一名: she TOOK first place.'), join: V('Câu này là 我想参加: mình muốn THAM GIA.', 'It says 我想参加: I want to TAKE PART.'),
  point: V('Câu này là 他得分了: anh ấy GHI ĐIỂM rồi.', 'It says 他得分了: he has SCORED.'), match: V('Câu này là 比赛开始了: TRẬN ĐẤU bắt đầu rồi.', 'It says 比赛开始了: the MATCH has begun.'),
};
const MATCH_CALLS: Call[] = [
  { need: 'point', words: ['得分'], short: 'l3s42_point', full: 'l3s42_point_not', meant: LINE_B.point },
  { need: 'match', words: ['比赛'], short: 'l3s42_match', full: 'l3s42_match_not', meant: LINE_B.match },
  { need: 'first', words: [WIN], short: 'l3s42_first', full: 'l3s42_first_not', meant: LINE_B.first },
  { need: 'join', words: ['参加'], short: 'l3s42_join', full: 'l3s42_join_not', meant: LINE_B.join },
];
const TRAINING: Row = {
  train: one(0, 'gmtrain', 'Nâng tạ toát mồ hôi: 锻炼.', 'Lifting weights and sweating: 锻炼.', .9),
  again: one(1, 'gmagain', 'Đánh vào tường, hết lần này tới lần khác: 再练一次.', 'Against the wall, again and again: 再练一次.', .9),
  lazy: one(2, 'gmlazy', 'Người này đang ngủ. Không ai nhắc tới.', 'This one is asleep. Nobody spoke of that.', .9),
  result: one(3, 'gmgrade', 'Tờ giấy ghi 98 điểm: 成绩很好.', 'A sheet with 98 on it: 成绩很好.', .9),
};
const TRAINING_CALLS: Call[] = [
  { need: 'result', words: ['成绩'], short: 'l3s42_result', full: 'l3s42_result_not', meant: V('你的成绩很好: THÀNH TÍCH của bạn rất tốt.', '你的成绩很好: your RESULT is very good.') },
  { need: 'train', words: ['锻炼'], short: 'l3s42_train', full: 'l3s42_train_not', meant: V('我每天锻炼: mình TẬP LUYỆN mỗi ngày.', '我每天锻炼: I EXERCISE every day.') },
  { need: 'again', words: ['练'], short: 'l3s42_again', full: 'l3s42_again_not', meant: V('我想再练一次: mình muốn LUYỆN lại một lần.', '我想再练一次: I want to PRACTISE it once more.') },
];

let turnB = 0;
const askMatch = (): void => { her(-3.6, .2, { r: .4, mood: turnB === 0 ? 'wave' : '' }); show((['gmjoin', 'gmfirst', 'gmagain'] as const)[turnB] ?? 'gmagain', 3.6, -.3, .7); };
const actB = acts(() => turnB, ['gmjoin', 'gmfirst', 'gmagain'], ['gmlazy', 'gmroll', 'gmlazy']);
const matchAct = (_: string[], right: boolean): void => { actB(right); if (right) turnB++; };
const MATCH_ASKS: Errand[] = [
  { slots: [['我', '猫'], ['不想', '想'], ['参加', '睡觉']], want: ['我', '想', '参加'], about: ['我', '想', '参加'], line: lineOf('l3s42_join'), does: matchAct,
    say: V('Bàn ghi danh sắp đóng cửa! Giơ tay lên và nói: MÌNH MUỐN THAM GIA!', 'The desk is about to close! Put up your hand and say: I WANT TO TAKE PART!'), said: V('Có tên trên danh sách rồi! Trọng tài quay sang hỏi ai đứng nhất.', 'Your name is on the list! Now the referee asks who came first.'),
    gag: got => told(got.join(''), `${{ 我: 'Mình', 猫: 'Mèo' }[got[0]]} ${{ 想: 'muốn', 不想: 'không muốn' }[got[1]]} ${{ 参加: 'tham gia', 睡觉: 'ngủ' }[got[2]]}.`, `${{ 我: 'I', 猫: 'The cat' }[got[0]]} ${{ 想: 'want', 不想: 'do not want' }[got[1]]} to ${{ 参加: 'take part', 睡觉: 'sleep' }[got[2]]}.`, [
      V('Trọng tài đeo số áo cho con mèo. MÌNH là 我!', 'The referee pins a number on the cat. I is 我!'), V('Tên bạn bị gạch đi. MUỐN là 想, không cần 不.', 'Your name is crossed out. To WANT is 想, without 不.'), V('Bát Giới ngáy ngay trên ghế dự bị. THAM GIA là 参加.', 'Pigsy is snoring on the substitutes’ bench. To TAKE PART is 参加.')], got, ['我', '想', '参加']) },
  { slots: [['谁', '她'], ['得了', '买了'], ['第一名', '第二名']], want: ['她', '得了', '第一名'], about: ['她', WIN, '第'], line: lineOf('l3s42_first'), does: matchAct,
    say: V('Cô gái áo xanh đứng trên bục cao nhất. Báo cho trọng tài: CÔ ẤY GIÀNH HẠNG NHẤT!', 'The girl in blue stands on the highest step. Tell the referee: SHE TOOK FIRST PLACE!'), said: V('Cả nhà thi đấu vỗ tay. Còn cậu áo đỏ thì nhặt bóng lên.', 'The whole gym claps. And the boy in red picks up the ball.'),
    gag: got => told(got.join(''), `${{ 她: 'Cô ấy', 谁: 'Ai' }[got[0]]} ${{ 得了: 'giành', 买了: 'mua' }[got[1]]} hạng ${{ 第一名: 'nhất', 第二名: 'nhì' }[got[2]]}${got[0] === '谁' ? '?' : '.'}`, `${{ 她: 'She', 谁: 'Who' }[got[0]]} ${{ 得了: 'took', 买了: 'bought' }[got[1]]} ${{ 第一名: 'first', 第二名: 'second' }[got[2]]} place${got[0] === '谁' ? '?' : '.'}`, [
      V('Trọng tài gãi đầu: “Tôi hỏi bạn cơ mà!” CÔ ẤY là 她.', 'The referee scratches a head. “That is what I asked you!” SHE is 她.'), V('Bát Giới móc ví, hỏi hạng nhất giá bao nhiêu. GIÀNH được là 得, đọc là dé.', 'Pigsy gets out his purse, and asks the price of first place. To WIN it is 得, said dé.'), V('Bảng điểm lùi lại một nấc. HẠNG NHẤT là 第一名.', 'The scoreboard rolls back by one. FIRST PLACE is 第一名.')], got, ['她', '得了', '第一名']) },
  { slots: [['我想', '你别'], ['再吃', '再练'], ['十次', '一次']], want: ['我想', '再练', '一次'], about: ['想', '练', '次'], line: lineOf('l3s42_again'), does: matchAct,
    say: V('Cậu áo đỏ đánh hụt một quả, nhưng không chịu về. Nói hộ cậu: MÌNH MUỐN LUYỆN LẠI MỘT LẦN NỮA!', 'The boy in red has missed a ball, but he will not go home. Say it for him: I WANT TO PRACTISE IT ONCE MORE!'),
    gag: got => told(got.join(''), `${{ 我想: 'Mình muốn', 你别: 'Bạn đừng' }[got[0]]} ${{ 再练: 'luyện', 再吃: 'ăn' }[got[1]]} thêm ${{ 一次: 'một', 十次: 'mười' }[got[2]]} lần nữa.`, `${{ 我想: 'I want to', 你别: 'Don’t' }[got[0]]} ${{ 再练: 'practise', 再吃: 'eat' }[got[1]]} ${{ 一次: 'once', 十次: 'ten times' }[got[2]]} more.`, [
      V('Cậu bé buồn rầu cất vợt đi. MÌNH MUỐN là 我想!', 'The boy puts his racket away, crestfallen. I WANT TO is 我想!'), V('Bát Giới giơ bát lên: “Thêm lần nữa!” LUYỆN là 练.', 'Pigsy holds up his bowl. “Once more!” To PRACTISE is 练.'), V('Tới lần thứ chín thì ai cũng ngủ gục. MỘT LẦN là 一次.', 'By the ninth time everybody has fallen asleep. ONCE is 一次.')], got, ['我想', '再练', '一次']) },
];

/** The last rally, again and in slow motion. What happened there: a point, the first prize, or only practice? */
const RALLY: Scene[] = [
  { strip: 'gmleft', start: '□得分了。', want: '左边', signs: ['右边', '左边', '他们'], line: 'l3s42_left', words: ['得分'], about: V('Xem lại thật chậm: bóng rơi xuống sân nào?', 'Watch it slowly: on whose side does the ball come down?'), said: V('Đúng: bóng rơi bên phải thì bên trái được điểm. Pha tiếp theo!', 'Right: it comes down on the right, so the left side scores. Next rally!'),
    oops: { 右边: ['gmroll', V('Bóng rơi NGAY bên phải mà, nên bên TRÁI được điểm. Bảng điểm lùi lại một nấc!', 'But the ball comes down ON the right side, so the point goes to the LEFT. The board rolls back by one!')], 他们: ['gmroll', V('他们 là cả hai bên. Một pha bóng chỉ có một bên được điểm. Bảng điểm lùi lại một nấc!', '他们 is both of them. A rally has only one winner. The board rolls back by one!')] } },
  { strip: 'gmright', start: '右边□了。', want: '得分', signs: ['得第一', '参加', '得分'], line: 'l3s42_right', words: ['得分', WIN], about: V('Lần này bóng rơi bên trái. Trận đấu vẫn còn tiếp.', 'This time it comes down on the left. And the match goes on.'), said: V('Đúng: mới là một điểm thôi, 5 : 5. Giờ tới lễ trao giải.', 'Right: it is just one point, 5 : 5. And now the prizes.'),
    oops: { 得第一: ['gmroll', V('得第一 là giành hạng nhất. Mới 5 : 5 mà đã trao cúp? Bảng điểm lùi lại một nấc! Một điểm là 得分.', '得第一 is to win the first prize. A trophy, at 5 : 5? The board rolls back by one! One point is 得分.')], 参加: ['gmjoin', V('参加 là ghi danh tham gia. Cả hai đang đấu rồi mà! Bảng vừa thêm một điểm: 得分.', '参加 is to sign up. But they are playing already! The board has gone up by one: 得分.')] } },
  { strip: 'gmstage', start: '右边□了。', want: '得第一', signs: ['得分', '得第一', '参加'], line: 'l3s42_stage', words: ['得分', WIN], about: V('Trận đấu xong rồi. Bên phải đang đứng ở đâu?', 'The match is over. Where does the right side stand now?'), said: V('Đúng: bục số 1 và chiếc cúp, 得第一! Còn một cuốn băng cũ hơn.', 'Right: step number 1 and the trophy, 得第一! And there is one older tape.'),
    oops: { 得分: ['gmpoint', V('得分 chỉ là thêm một điểm trên bảng. Đây là cả chiếc cúp: 得第一.', '得分 is one more point on the board. This is the whole trophy: 得第一.')], 参加: ['gmjoin', V('参加 là ghi danh, từ trước trận đấu cơ. Giờ người ấy cầm cúp rồi!', '参加 is to sign up, and that was before the match. Now there is a trophy!')] } },
  { strip: 'gmwall', start: '他在□。', want: '练球', signs: ['练球', '得分', '比赛'], line: 'l3s42_wall', words: ['练', '得分', '比赛'], about: V('Cuốn băng cũ: chỉ có một người và một bức tường.', 'The older tape: one person and a wall.'), said: V('', ''),
    oops: { 得分: ['gmroll', V('Những vạch này chỉ đếm số lần tập, không vào bảng điểm trận đấu. Bảng điểm lùi lại ngay!', 'Those marks only count tries, and do not go on the board of the match. It rolls straight back!')], 比赛: ['gmmatch', V('比赛 thì phải có đối thủ và cái lưới. Ở đây chỉ có một mình với bức tường.', 'For a 比赛 you need somebody on the other side of a net. Here there is only a wall.')] } },
];

const TWO: Record<string, Step> = {
  l3s42b_intro: hallway(halves(tell({
    who: 'villager', name: () => RUNNER, line: () => 'l3s42_match', next: 'l3s42b_teach1', watch: ROOM,
    enter: () => { fresh(); show('gmroll', -3.2, -4.2, .9); her(-1.1, -2.6, { r: .3, mood: 'wave' }); an(1.6, -2.5, { r: -.3 }); place(4.9, .7); },
    text: () => V('Bảng điểm cứ nhảy tới rồi lùi lại. “Ngày hôm đó có hai người thắng,” cô nói. “Một người thắng trận đấu. Người kia thì phải xem lại thật chậm mới thấy.”', 'The scoreboard goes up, and then back down. “There were two winners that day,” she says. “One of them won the match. To see the other, you have to watch it again, very slowly.”'),
  }))),
  l3s42b_teach1: hallway(teach({
    who: 'sandy', next: 'l3s42b_read',
    list: [
      { ch: '赛', word: '比赛', only: PARTS.赛, say: V('Nửa trên đã có. Viết 贝 vỏ sò, vật quý để thi nhau giành: 赛. 比赛: TRẬN ĐẤU!', 'The top is there. Write 贝, a shell, the prize they compete for: 赛. 比赛: a MATCH!'), does: alone('gmmatch') },
      { ch: '加', word: '参加', only: PARTS.加, say: V('力 sức ở bên trái. Viết 口 miệng: góp sức, góp lời, 加 thêm vào. 参加: THAM GIA!', '力, strength, is on the left. Write 口, a mouth: with hands and voice you add yourself, 加. 参加: to TAKE PART!'), does: alone('gmjoin') },
      { ch: '分', word: '得分', say: V('八 tách ra ở trên, 刀 con dao ở dưới: 分 chia ra, từng điểm một. 得分: GHI ĐIỂM!', '八, apart, on top, and 刀, a knife, below: 分, cut into points. 得分: to SCORE!'), does: alone('gmpoint') },
      { ch: '得', word: WIN, only: PARTS.得, say: V('彳 bước đi ở bên trái. Viết nửa bên phải, dưới cùng là bàn tay 寸: đi tới và nắm được. Ở đây 得 đọc là dé: GIÀNH ĐƯỢC!', '彳, to walk, is on the left. Write the right side, with 寸, a hand, at the bottom: you get there and take hold of it. Here 得 is said dé: to WIN!'), does: alone('gmfirst') },
    ],
    after: V('他跑得很快 thì 得 đọc nhẹ, de. 得了第一名 thì đọc là dé: cầm được giải trong tay!', 'In 他跑得很快 it is a light de. In 得了第一名 it is dé: the prize is in your hand!'),
  })),
  l3s42b_read: hallway(readTo({
    who: 'sandy', name: V('Biên bản trận đấu', 'The match report'), label: V('Đọc rồi tới đúng chỗ', 'Read and go there'), button: V('Đóng dấu ở đây', 'Stamp it here'), words: ['比赛', '参加', '得分', WIN], row: MATCH, next: 'l3s42b_hear1',
    say: V('Biên bản trận đấu bay tứ tung. Đọc từng dòng rồi đóng dấu vào đúng cảnh!', 'The match report has blown all over the hall. Read each line, and stamp the right scene!'),
    after: V('Biên bản đủ dấu rồi! Trọng tài cầm loa lên.', 'The report has all its stamps! And the referee picks up a megaphone.'),
    notices: [
      { line: 'l3s42_join', words: ['参加'], need: 'join', meant: LINE_B.join, said: V('Đúng bàn ghi danh! Dòng tiếp theo.', 'The desk! Next line.') },
      { line: 'l3s42_match', words: ['比赛'], need: 'match', meant: LINE_B.match, said: V('Đúng lúc trận đấu bắt đầu! Dòng tiếp theo.', 'The match, just begun! Next line.') },
      { line: 'l3s42_point', words: ['得分'], need: 'point', meant: LINE_B.point, said: V('Đúng bảng điểm vừa nhảy! Còn một dòng.', 'The board that went up! One left.') },
      { line: 'l3s42_first', words: [WIN], need: 'first', meant: LINE_B.first, said: V('', '') },
    ],
  })),
  l3s42b_hear1: hallway(hearFour({
    row: MATCH, calls: MATCH_CALLS, next: 'l3s42b_ink1', name: () => V('Trọng tài', 'The referee'), stand: () => {},
    label: V('Nghe rồi tìm đúng cảnh', 'Listen and find the scene'), button: V('Cảnh này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Trọng tài nói qua loa. Nghe rồi tới đúng cảnh!', 'The referee speaks through the megaphone. Listen, and go to the right scene!'),
    after: V('Một điểm và một giải nhất, bạn nghe ra khác nhau rồi!', 'One point, or the first prize: you can hear which!'),
  })),
  l3s42b_ink1: hallway(mend({
    who: 'tripitaka', words: ['比赛', '参加', '得分', WIN], trace: true, hide: true, next: 'l3s42b_teach2',
    get only() { return { 赛: PARTS.赛, 加: PARTS.加, 得: PARTS.得 }; },
    holes: [
      { hz: '比赛开始了', at: [0, 1], caption: V('trận đấu bắt đầu', 'the match begins'), line: '比赛' },
      { hz: '我想参加', at: 3, caption: V('muốn tham gia', 'want to take part'), line: '参加' },
      { hz: '他得分了', at: 2, caption: V('ghi điểm rồi', 'has scored'), line: '得分' },
      { hz: '得了第一名', at: 0, caption: V('giành hạng nhất', 'took first place'), line: lineOf('l3s42_first') },
    ],
    say: i => [V('Ai đó tẩy mất biên bản! “TRẬN ĐẤU bắt đầu”: 比, rồi 赛.', 'Somebody has rubbed out the report! “The MATCH begins”: 比, then 赛.'), V('“Muốn THAM GIA”: chữ sau, 加.', '“Want to TAKE PART”: the second character, 加.'), V('“GHI ĐIỂM rồi”: chữ sau, 分.', '“Has SCORED”: the second character, 分.'), V('“GIÀNH hạng nhất”: 得, đọc là dé.', '“TOOK first place”: 得, said dé.')][i],
    after: V('Biên bản viết lại xong. Nhưng trước trận đấu, họ đã làm gì?', 'The report is written again. But what did they do before the match?'),
  })),
  l3s42b_teach2: hallway(teach({
    who: 'tripitaka', next: 'l3s42b_signs',
    list: [
      { ch: '绩', word: '成绩', only: PARTS.绩, say: V('纟 sợi tơ ở bên trái. Viết 责 phần việc của mình: công sức dệt từng sợi, 绩. 成绩: THÀNH TÍCH!', '纟, a thread, is on the left. Write 责, your share of the work: spun thread by thread, 绩. 成绩: a RESULT!'), does: alone('gmgrade') },
      { ch: '炼', word: '锻炼', only: PARTS.炼, say: V('火 lửa ở bên trái. Viết nửa bên phải: nung trong lửa cho chắc, 炼. 锻炼: TẬP LUYỆN!', '火, fire, is on the left. Write the right side: made strong in the fire, 炼. 锻炼: to EXERCISE!'), does: alone('gmtrain') },
      { ch: '练', word: '练', only: PARTS.练, say: V('Cùng nửa bên phải, nhưng bên trái là 纟 sợi tơ: làm lại nhiều lần cho mềm, 练, LUYỆN!', 'The same right side, but with 纟, a thread, on the left: worked over and over until it is soft, 练, to PRACTISE!'), does: alone('gmagain') },
    ],
    after: V('炼 có lửa, 练 có tơ. 锻炼 cho khỏe người, 练 cho giỏi một việc.', '炼 has fire, and 练 has a thread. 锻炼 makes you strong, 练 makes you good at one thing.'),
  })),
  l3s42b_signs: hallway(impostor({
    who: 'sandy', words: ['比赛', '参加', '得分', '成绩', '锻炼', '练'], next: 'l3s42b_hear2',
    say: V('Ảnh treo trong phòng truyền thống, có một tấm biển sai. Tấm nào?', 'Pictures hang in the club room, and one of their signs is wrong. Which?'),
    after: V('Biển đúng cả rồi! Nghe xem ngày thường họ làm gì.', 'All the signs are right! Now hear what they do on other days.'),
    rounds: [
      { said: V('Đúng! Tờ giấy ghi điểm là 成绩. Thêm lượt nữa.', 'Right! A sheet with a mark on it is 成绩. Once more.'), stands: [
        { hz: '锻炼', under: thing('gmtrain', .9), no: V('Người này đang nâng tạ: 锻炼 đúng rồi.', 'This one is lifting weights: 锻炼 is right.'), words: ['锻炼'] },
        { hz: '参加', under: thing('gmgrade', .9), lies: true, truth: '成绩', words: ['参加', '成绩'] },
        { hz: '得分', under: thing('gmpoint', .9), no: V('Bảng điểm vừa nhảy thêm một: 得分 đúng rồi.', 'The board has gone up by one: 得分 is right.'), words: ['得分'] },
      ] },
      { said: V('Đúng! Giơ tay ghi danh là 参加. Lượt cuối.', 'Right! A hand up at the desk is 参加. Last one.'), stands: [
        { hz: '比赛', under: thing('gmmatch', .9), no: V('Hai bên đấu qua lưới: 比赛 đúng rồi.', 'Two sides and a net: 比赛 is right.'), words: ['比赛'] },
        { hz: '成绩', under: thing('gmgrade', .9), no: V('Tờ giấy ghi 98: 成绩 đúng rồi.', 'A sheet that says 98: 成绩 is right.'), words: ['成绩'] },
        { hz: '得分', under: thing('gmjoin', .9), lies: true, truth: '参加', words: ['得分', '参加'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '比赛', under: thing('gmtrain', .9), lies: true, truth: '锻炼', words: ['比赛', '锻炼'] },
        { hz: '再练一次', under: thing('gmagain', .9), no: V('Đánh vào tường hết lần này tới lần khác: 再练一次 đúng rồi.', 'Against the wall, again and again: 再练一次 is right.'), words: ['练'] },
        { hz: '参加', under: thing('gmjoin', .9), no: V('Giơ tay ghi danh: 参加 đúng rồi.', 'A hand up at the desk: 参加 is right.'), words: ['参加'] },
      ] },
    ],
  })),
  l3s42b_hear2: hallway(hearFour({
    row: TRAINING, calls: TRAINING_CALLS, next: 'l3s42b_say', name: () => RUNNER, stand: () => {},
    label: V('Nghe rồi tìm đúng cảnh', 'Listen and find the scene'), button: V('Cảnh này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Cô kể về những ngày trước trận đấu. Nghe rồi tới đúng cảnh!', 'She talks about the days before the match. Listen, and go to the right scene!'),
    after: V('Tập luyện, luyện lại, thành tích: thiếu cái nào cũng không được!', 'Exercise, practice, result: you need all three!'),
  })),
  l3s42b_say: hallway(counted(() => { turnB = 0; }, errands(beside(askMatch), {
    who: 'wukong', words: ['我', '想', '参加', '她', WIN, '第', '练', '次'], whole: true, next: 'l3s42b_ink2',
    after: V('Lần này thì trúng! Trọng tài gật đầu: “Giờ xem lại pha bóng cuối nào.”', 'And this time he hits it! The referee nods. “Now let us see that last rally again.”'), rounds: MATCH_ASKS,
  }))),
  l3s42b_ink2: hallway(mend({
    who: 'tripitaka', words: ['成绩', '锻炼', '练'], hide: true, next: 'l3s42b_rally',
    get only() { return { 绩: PARTS.绩, 锻: PARTS.锻, 炼: PARTS.炼, 练: PARTS.练 }; },
    holes: [
      { hz: '成绩很好', at: [0, 1], caption: V('thành tích rất tốt', 'a very good result'), line: '成绩' },
      { hz: '每天锻炼', at: [2, 3], caption: V('tập luyện mỗi ngày', 'exercise every day'), line: '锻炼' },
      { hz: '再练一次', at: 1, caption: V('luyện lại một lần', 'practise once more'), line: '练' },
    ],
    say: i => [V('Viết lên bảng của đội, từ trí nhớ! “THÀNH TÍCH rất tốt”: 成, rồi 绩.', 'Write it on the team’s board, from memory! “A very good RESULT”: 成, then 绩.'), V('“TẬP LUYỆN mỗi ngày”: 锻, rồi 炼 có lửa.', '“EXERCISE every day”: 锻, then 炼 with the fire.'), V('“LUYỆN lại một lần”: 练 có sợi tơ.', '“PRACTISE once more”: 练 with the thread.')][i],
    after: V('Bảng của đội đầy chữ rồi. Tắt đèn, bật máy chiếu!', 'The team’s board is full. Lights off, and roll the tape!'),
  })),
  l3s42b_rally: hallway(finishing(RALLY, {
    who: 'sandy', name: () => V('Pha bóng cuối', 'The last rally'), label: V('Xem lại rồi chọn câu đúng', 'Watch it again and choose'), words: ['得分', WIN, '练', '比赛'], next: 'l3s42b_pig', ask: V('Chọn chữ còn thiếu!', 'Choose what is missing!'), size: .95, from: .45,
    after: V('Một điểm là 得分, giải nhất là 得第一, còn 练 thì chẳng ai chấm điểm cả.', 'One point is 得分, the first prize is 得第一, and for 练 nobody keeps the score.'),
  })),
  l3s42b_pig: hallway(readable(lies({
    words: ['得分', WIN, '成绩', '锻炼'], next: 'l3s42b_end',
    say: V('Lượt hai: các cảnh đổi chỗ, và Bát Giới đọc kết quả. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: the scenes have changed places, and Pigsy reads out the results. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới đòi giải nhất môn ngủ trên ghế. Không ai tranh với hắn.', 'Pigsy claims first prize for sleeping on a bench. Nobody challenges him.'),
    rounds: [
      { line: lineOf('l3s42_first'), honest: false, words: [WIN], no: V('Mới chỉ ghi danh thôi, đã thi đâu mà 得了第一名!', 'That is only signing up. Nobody has 得了第一名 yet!'), scene: () => show('gmjoin', 1.4, .1, .95) },
      { line: lineOf('l3s42_point'), honest: true, words: ['得分'], no: V('Bảng điểm vừa nhảy thêm một: 他得分了 là đúng!', 'The board has just gone up by one: 他得分了 is true!'), scene: () => show('gmpoint', 1.4, .1, .95) },
      { line: lineOf('l3s42_train'), honest: false, words: ['锻炼'], no: V('Nằm ngáy khò khò trên ghế: 锻炼 kiểu gì vậy!', 'Fast asleep on a bench: what kind of 锻炼 is that!'), scene: () => show('gmlazy', 1.4, .1, .95) },
      { line: lineOf('l3s42_result'), honest: true, words: ['成绩'], no: V('98 điểm cơ mà: 你的成绩很好 là đúng!', 'It says 98: 你的成绩很好 is true!'), scene: () => show('gmgrade', 1.4, .1, .95) },
    ],
  }))),
  l3s42b_end: hallway({
    who: 'wukong', read: true, apart: true, next: 'l3s42c_intro', watch: () => ROOM, card: () => wonCard(GAMES_B, g),
    enter: () => { show('gmfirst', -3.1, -3.7, .95); her(-.7, -2.7, { r: .3, mood: 'cheer' }); an(1.6, -2.6, { r: -.3, mood: 'cheer' }); place(4.9, .6); tomorrow(...GAMES_B); sfx.win(); },
    say: V('Kết quả đã được đóng dấu! Nhưng máy ảnh ở vạch đích vẫn quay theo người thắng. Còn người chạy cuối thì sao? Nghỉ ở đây hay đi tiếp?', 'The result is certified! But the finish camera still follows the winner. What about the last runner? Rest here, or go on?'),
  }),
};

// ---- Chapter 42C: A slower replay --------------------------------------------------------------------------------------------------------
const TRACK: Row = {
  effort: one(0, 'gmeffort', 'Leo từng bậc, mồ hôi nhễ nhại: 努力.', 'Up the steps, dripping with sweat: 努力.', .9),
  pair: one(1, 'gmpair', 'Hai người cùng tập với nhau: 一起练习.', 'Two people training together: 一起练习.', .9),
  lazy: one(2, 'gmlazy', 'Người này đang ngủ. Không ai nhắc tới.', 'This one is asleep. Nobody spoke of that.', .9),
  keep: one(3, 'gmkeep', 'Mưa vẫn chạy, ngày nào cũng có dấu tích: 坚持.', 'Running in the rain, with a tick for every day: 坚持.', .9),
};
const TRACK_CALLS: Call[] = [
  { need: 'keep', words: ['坚持'], short: 'l3s42_keep', full: 'l3s42_keep_not', meant: V('他每天坚持跑步: anh ấy KIÊN TRÌ chạy bộ mỗi ngày.', '他每天坚持跑步: he KEEPS ON running every day.') },
  { need: 'pair', words: ['练习'], short: 'l3s42_pair', full: 'l3s42_pair_not', meant: V('我们一起练习: chúng mình cùng LUYỆN TẬP.', '我们一起练习: we PRACTISE together.') },
  { need: 'effort', words: ['努力'], short: 'l3s42_effort', full: 'l3s42_effort_not', meant: V('她很努力: cô ấy rất NỖ LỰC.', '她很努力: she TRIES very HARD.') },
];
const DIARY: Row = {
  high: one(0, 'gmhigh', 'Nhảy qua xà cao vút: 水平很高.', 'Over a very high bar: 水平很高.', .9),
  help: one(1, 'gmhelp', 'Có người dìu một bên: 得到了帮助.', 'Somebody holds her up: 得到了帮助.', .9),
  keep: one(2, 'gmkeep', 'Mưa vẫn chạy, ngày nào cũng có dấu tích: 坚持.', 'Running in the rain, with a tick for every day: 坚持.', .9),
  up: one(3, 'gmup', 'Cột sau cao hơn cột trước: 提高.', 'Every bar is taller than the last: 提高.', .9),
};
const LINE_C = {
  high: V('Câu này là 她的水平很高: TRÌNH ĐỘ của cô ấy rất cao.', 'It says 她的水平很高: her LEVEL is very high.'), help: V('Câu này là 我得到了帮助: mình ĐÃ NHẬN ĐƯỢC sự giúp đỡ.', 'It says 我得到了帮助: I GOT help.'),
  keep: V('Câu này là 他每天坚持跑步: anh ấy KIÊN TRÌ chạy bộ.', 'It says 他每天坚持跑步: he KEEPS ON running.'), up: V('Câu này là 我的成绩提高了: thành tích ĐÃ NÂNG CAO.', 'It says 我的成绩提高了: my results have IMPROVED.'),
};
const DIARY_CALLS: Call[] = [
  { need: 'help', words: ['得到'], short: 'l3s42_help', full: 'l3s42_help_not', meant: LINE_C.help },
  { need: 'up', words: ['提高'], short: 'l3s42_up', full: 'l3s42_up_not', meant: LINE_C.up },
  { need: 'high', words: ['水平'], short: 'l3s42_high', full: 'l3s42_high_not', meant: LINE_C.high },
];

let turnC = 0;
const askDiary = (): void => { her(-3.6, .2, { r: .4, mood: turnC === 0 ? 'wave' : '' }); show((['gmpair', 'gmup', 'gmhelp'] as const)[turnC] ?? 'gmhelp', 3.6, -.3, .7); };
const actC = acts(() => turnC, ['gmpair', 'gmup', 'gmhelp'], ['gmlazy', 'gmroll', 'gmfeet']);
const diaryAct = (_: string[], right: boolean): void => { actC(right); if (right) turnC++; };
const DIARY_ASKS: Errand[] = [
  { slots: [['他们', '我们'], ['一起', '不想'], ['练习', '睡觉']], want: ['我们', '一起', '练习'], about: ['我们', '一起', '练习'], line: lineOf('l3s42_pair'), does: diaryAct,
    say: V('An An tập một mình thì buồn lắm. Rủ em: CHÚNG MÌNH CÙNG LUYỆN TẬP!', 'It is dull for An to train alone. Say: WE PRACTISE TOGETHER!'), said: V('Hai người, hai cây vợt. Cô mở cuốn sổ cũ ra cho xem.', 'Two people, two rackets. The runner opens an old notebook for you.'),
    gag: got => told(got.join(''), `${{ 我们: 'Chúng mình', 他们: 'Họ' }[got[0]]} ${{ 一起: 'cùng', 不想: 'không muốn' }[got[1]]} ${{ 练习: 'luyện tập', 睡觉: 'ngủ' }[got[2]]}.`, `${{ 我们: 'We', 他们: 'They' }[got[0]]} ${{ 一起: '', 不想: 'don’t want to ' }[got[1]]}${{ 练习: 'practise', 睡觉: 'sleep' }[got[2]]}${got[1] === '一起' ? ' together' : ''}.`, [
      V('An An nhìn quanh tìm xem “họ” là ai. CHÚNG MÌNH là 我们!', 'An looks around for “them”. WE is 我们!'), V('An An xụ mặt, cất vợt. CÙNG NHAU là 一起.', 'An’s face falls, and the racket goes back. TOGETHER is 一起.'), V('Hai người ngủ lăn ra sân, Bát Giới nằm giữa. LUYỆN TẬP là 练习.', 'Everybody falls asleep on the court, with Pigsy in the middle. To PRACTISE is 练习.')], got, ['我们', '一起', '练习']) },
  { slots: [['猫的', '我的'], ['成绩', '手机'], ['提高了', '不见了']], want: ['我的', '成绩', '提高了'], about: ['我', '成绩', '提高'], line: lineOf('l3s42_up'), does: diaryAct,
    say: V('Đường trong sổ đi lên, đi lên mãi. Đọc hộ cô: THÀNH TÍCH CỦA MÌNH ĐÃ NÂNG CAO!', 'The line in the notebook goes up and up. Read it for her: MY RESULTS HAVE IMPROVED!'), said: V('“Đúng thế, tới tận ngày hôm đó.” Cô chỉ vào cái chân.', '“So they had, until that day.” She points to her foot.'),
    gag: got => told(got.join(''), `${{ 成绩: 'Thành tích', 手机: 'Điện thoại' }[got[1]]} của ${{ 我的: 'mình', 猫的: 'mèo' }[got[0]]} ${{ 提高了: 'đã nâng cao', 不见了: 'biến mất' }[got[2]]} rồi.`, `${{ 我的: 'My', 猫的: 'The cat’s' }[got[0]]} ${{ 成绩: 'results have', 手机: 'phone has' }[got[1]]} ${{ 提高了: 'improved', 不见了: 'disappeared' }[got[2]]}.`, [
      V('Con mèo gật đầu, đúng là nó nhảy cao hơn thật. CỦA MÌNH là 我的!', 'The cat nods. Its jumps are indeed higher. MY is 我的!'), V('Bát Giới giơ điện thoại lên thật cao. THÀNH TÍCH là 成绩.', 'Pigsy holds his phone up as high as he can. RESULTS are 成绩.'), V('Cả đường kẻ trong sổ rơi xuống đất. NÂNG CAO là 提高.', 'The whole line drops out of the notebook. To IMPROVE is 提高.')], got, ['我的', '成绩', '提高了']) },
  { slots: [['我', '谁'], ['忘了', '得到了'], ['水果', '帮助']], want: ['我', '得到了', '帮助'], about: ['我', '得到', '帮助'], line: lineOf('l3s42_help'), does: diaryAct,
    say: V('Cô bị đau chân, nhưng không phải đi một mình. Kể lại: MÌNH ĐÃ NHẬN ĐƯỢC SỰ GIÚP ĐỠ!', 'Her foot hurt, but she did not have to walk alone. Tell it: I GOT HELP!'),
    gag: got => told(got.join(''), `${{ 我: 'Mình', 谁: 'Ai' }[got[0]]} ${{ 得到了: 'đã nhận được', 忘了: 'quên mất' }[got[1]]} ${{ 帮助: 'sự giúp đỡ', 水果: 'hoa quả' }[got[2]]}${got[0] === '谁' ? '?' : '.'}`, `${{ 我: 'I', 谁: 'Who' }[got[0]]} ${{ 得到了: 'got', 忘了: 'forgot' }[got[1]]} ${{ 帮助: 'help', 水果: 'some fruit' }[got[2]]}${got[0] === '谁' ? '?' : '.'}`, [
      V('Cô nghiêng đầu: “Thì tôi đang kể mà!” MÌNH là 我.', 'She tilts her head. “But I am telling you!” I is 我.'), V('Máy ảnh chụp trúng hai cái chân rồi quên luôn. NHẬN ĐƯỢC là 得到.', 'The camera takes a picture of two feet, and forgets the rest. To GET is 得到.'), V('Bát Giới ôm một rổ chuối chạy tới. SỰ GIÚP ĐỠ là 帮助.', 'Pigsy comes running with a basket of bananas. HELP is 帮助.')], got, ['我', '得到了', '帮助']) },
];

/** What the finish camera may look at, and what it is told to. The last picture is not of the winner. */
type Shot = 'first' | 'pair' | 'page' | 'last';
const SHOTS: Record<Shot, { what: Thing; x: number; is: Both }> = {
  last: { what: 'gmlast', x: -4.2, is: V('Đây là người chạy cuối, vẫn chưa tới đích.', 'This is the last runner, not at the finish yet.') }, page: { what: 'gmpage', x: -1.4, is: V('Đây là cuốn sổ luyện tập.', 'This is the practice notebook.') },
  pair: { what: 'gmpair', x: 1.4, is: V('Đây là hai người đang cùng tập.', 'These are the two who train together.') }, first: { what: 'gmfirst', x: 4.2, is: V('Đây là người đứng hạng nhất.', 'This is the one in first place.') },
};
const LOOKS: { need: Shot; key: string; words: string[]; meant: Both; said: Both }[] = [
  { need: 'first', key: 'l3s42_cam_first', words: ['水平'], meant: V('Máy ảnh nghe 请看第一名，她的水平很高: nhìn người hạng nhất, TRÌNH ĐỘ rất cao.', 'The camera heard 请看第一名，她的水平很高: look at first place, her LEVEL is high.'), said: V('Tách! Ảnh số 1 là chiếc cúp. Xoay ống kính đi, nghe tiếp.', 'Click! Picture 1 is the trophy. Turn the lens, and listen again.') },
  { need: 'pair', key: 'l3s42_cam_pair', words: ['练习'], meant: V('Máy ảnh nghe 请看他们，他们在练习: nhìn hai người đang LUYỆN TẬP.', 'The camera heard 请看他们，他们在练习: look at the two who are PRACTISING.'), said: V('Tách! Ảnh số 2. Còn cuốn sổ kia ghi gì nhỉ?', 'Click! Picture 2. And what does that notebook say?') },
  { need: 'page', key: 'l3s42_cam_page', words: ['提高'], meant: V('Máy ảnh nghe 请看本子，成绩提高了: nhìn cuốn sổ, thành tích NÂNG CAO rồi.', 'The camera heard 请看本子，成绩提高了: look at the notebook, the results have IMPROVED.'), said: V('Tách! Ảnh số 3. Cuối cùng, ống kính quay về phía sau.', 'Click! Picture 3. And now, at last, the lens turns round.') },
  { need: 'last', key: 'l3s42_cam_last', words: ['坚持'], meant: V('Máy ảnh nghe 请看后面，她还在坚持: nhìn phía sau, cô ấy vẫn KIÊN TRÌ.', 'The camera heard 请看后面，她还在坚持: look behind, she still KEEPS ON.'), said: V('', '') },
];
const FILM = ['gmcama', 'gmcamb', 'gmcamc', 'gmcamd'] as const;
let shots = 0;
const studio = (): void => { clearCloth(); for (const k of Object.keys(SHOTS) as Shot[]) show(SHOTS[k].what, SHOTS[k].x, -.6, .9); show(FILM[Math.min(shots, 3)], 1.4, -4, 1.05); };
const lens = (): Step => {
  const s = byEar(craft, {
    who: 'villager', kind: 'T10', words: ['水平', '练习', '提高', '坚持'], from: [2.8, 4.8], folk: [], next: 'l3s42c_pig', watch: FOUR, enter: () => { shots = 0; studio(); }, calm: studio,
    spots: Object.fromEntries((Object.keys(SHOTS) as Shot[]).map(k => [k, { x: SHOTS[k].x, z: 1.1, y: 3.2, button: V('Chụp ở đây', 'Take it here') }])),
    say: V('Máy ảnh ở vạch đích chỉ biết nhìn người thắng. Nghe lời hướng dẫn rồi xoay nó tới đúng chỗ!', 'The finish camera only ever looks at the winner. Listen to the directions, and turn it to the right place!'),
    after: () => V('Tấm cuối cùng bị nghiêng: người cầm máy vừa đặt nó xuống để chạy tới!', 'The last picture is crooked: whoever held the camera has just put it down, and run!'),
    rounds: () => LOOKS.map((d): Heard => ({
      line: hears(d.key, d.key + '_not'), need: d.need, words: d.words, win: () => { shots++; studio(); burst(SHOTS[d.need].x, 1.8, -.2, 34, [0xffffff, 0xfff1cf]); sfx.good(); }, next: d.said,
      wrong: id => { const m = both(SHOTS[id as Shot].is, d.meant); return V(`${m.vi} Tách! Trong ảnh chỉ có hai cái chân.`, `${m.en} Click! All it shows is two feet.`); },
    })),
  });
  return readable(Object.assign(slip(s, t => { const k = t.id as Shot; spread.delete(SHOTS[k].what); show('gmfeet', SHOTS[k].x, -.6, .8); burst(SHOTS[k].x, 1.6, -.3, 24, GREY); }, studio, () => shots), { label: V('Nghe rồi xoay ống kính', 'Listen and turn the lens'), name: () => SOMEBODY }));
};

const THREE: Record<string, Step> = {
  l3s42c_intro: hallway(halves(tell({
    who: 'villager', name: () => RUNNER, line: () => 'l3s42_pair', next: 'l3s42c_teach1', watch: ROOM,
    enter: () => { fresh(); show('gmpage', -3.2, -3.9, .9); her(-1.1, -2.6, { r: .3, mood: 'wave' }); an(1.6, -2.5, { r: -.3 }); place(4.9, .7); },
    text: () => V('Cô mở cuốn sổ luyện tập, ngày nào cũng có một chấm. “Muốn hiểu bức ảnh này thì đừng nhìn người thắng,” cô nói. “Hãy tua lại, thật chậm, và nhìn ra phía sau.”', 'She opens her practice notebook, with a dot for every day. “If you want to understand this picture, don’t look at the winner,” she says. “Play it again, slower, and look behind.”'),
  }))),
  l3s42c_teach1: hallway(teach({
    who: 'tripitaka', next: 'l3s42c_signs',
    list: [
      { ch: '习', word: '练习', say: V('Một chiếc cánh chim non, vỗ mãi mới bay được: 习. 练 luyện + 习 tập: LUYỆN TẬP!', 'The wing of a young bird, which beats until it can fly: 习. 练 + 习: PRACTICE!'), does: alone('gmpair') },
      { ch: '持', word: '坚持', only: PARTS.持, say: V('扌 bàn tay ở bên trái. Viết 寺: tay nắm chặt không buông, 持. 坚持: KIÊN TRÌ!', '扌, a hand, is on the left. Write 寺: the hand holds on, 持. 坚持: to KEEP ON!'), does: alone('gmkeep') },
      { ch: '努', word: '努力', only: PARTS.努, say: V('奴 ở trên. Viết 力 sức ở dưới: dồn hết sức, 努. 努力: NỖ LỰC!', '奴 is on top. Write 力, strength, below: with all your might, 努. 努力: to TRY HARD!'), does: alone('gmeffort') },
    ],
    after: V('练习 là tập, 坚持 là không bỏ, 努力 là hết sức mình.', '练习 is to practise, 坚持 is not to give up, 努力 is to give all you have.'),
  })),
  l3s42c_signs: hallway(impostor({
    who: 'sandy', words: ['练习', '坚持', '努力', '提高', '水平'], next: 'l3s42c_hear1',
    say: V('Cuốn sổ dán ảnh, nhưng một tấm bị ghi nhầm chữ. Tấm nào?', 'There are pictures in the notebook, and one of them has the wrong words. Which?'),
    after: V('Chữ đúng ảnh rồi! Nghe xem trong ảnh là ai.', 'The words are right! Now hear who is in the pictures.'),
    rounds: [
      { said: V('Đúng! Mưa vẫn chạy mỗi ngày là 坚持. Thêm lượt nữa.', 'Right! Every day, even in the rain: 坚持. Once more.'), stands: [
        { hz: '一起练习', under: thing('gmpair', .9), no: V('Hai người cùng tập: 一起练习 đúng rồi.', 'Two people training together: 一起练习 is right.'), words: ['练习'] },
        { hz: '睡觉', under: thing('gmkeep', .9), lies: true, truth: '坚持', words: ['坚持'] },
        { hz: '很努力', under: thing('gmeffort', .9), no: V('Mồ hôi nhễ nhại: 很努力 đúng rồi.', 'Dripping with sweat: 很努力 is right.'), words: ['努力'] },
      ] },
      { said: V('Đúng! Hai người cùng tập là 练习. Lượt cuối.', 'Right! Two people training: 练习. Last one.'), stands: [
        { hz: '坚持', under: thing('gmkeep', .9), no: V('Mưa vẫn chạy: 坚持 đúng rồi.', 'Running in the rain: 坚持 is right.'), words: ['坚持'] },
        { hz: '努力', under: thing('gmeffort', .9), no: V('Leo từng bậc, mồ hôi nhễ nhại: 努力 đúng rồi.', 'Up the steps, dripping with sweat: 努力 is right.'), words: ['努力'] },
        { hz: '比赛', under: thing('gmpair', .9), lies: true, truth: '练习', words: ['比赛', '练习'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '很努力', under: thing('gmlazy', .9), lies: true, truth: '睡觉', words: ['努力'] },
        { hz: '练习', under: thing('gmpair', .9), no: V('Hai người cùng tập: 练习 đúng rồi.', 'Two people training: 练习 is right.'), words: ['练习'] },
        { hz: '坚持跑步', under: thing('gmkeep', .9), no: V('Ngày nào cũng có dấu tích: 坚持跑步 đúng rồi.', 'A tick for every day: 坚持跑步 is right.'), words: ['坚持'] },
      ] },
    ],
  })),
  l3s42c_hear1: hallway(hearFour({
    row: TRACK, calls: TRACK_CALLS, next: 'l3s42c_ink1', name: () => RUNNER, stand: () => {},
    label: V('Nghe rồi tìm đúng ảnh', 'Listen and find the picture'), button: V('Ảnh này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Cô kể từng tấm ảnh trong sổ. Nghe rồi tới đúng ảnh!', 'She tells you about each picture in the notebook. Listen, and go to it!'),
    after: V('Không có tấm nào chụp chiếc cúp, mà tấm nào cô cũng nhớ.', 'There is no trophy in any of them, and she remembers them all.'),
  })),
  l3s42c_ink1: hallway(mend({
    who: 'tripitaka', words: ['练习', '坚持', '努力'], trace: true, hide: true, next: 'l3s42c_teach2',
    get only() { return { 练: PARTS.练, 坚: PARTS.坚, 持: PARTS.持, 努: PARTS.努 }; },
    holes: [
      { hz: '一起练习', at: [2, 3], caption: V('cùng luyện tập', 'practise together'), line: '练习' },
      { hz: '坚持跑步', at: [0, 1], caption: V('kiên trì chạy bộ', 'keep on running'), line: '坚持' },
      { hz: '她很努力', at: [2, 3], caption: V('rất nỗ lực', 'tries very hard'), line: '努力' },
    ],
    say: i => [V('Nước mưa làm nhòe cuốn sổ! “Cùng LUYỆN TẬP”: 练, rồi 习.', 'Rain has blurred the notebook! “PRACTISE together”: 练, then 习.'), V('“KIÊN TRÌ chạy bộ”: 坚, rồi 持.', '“KEEP ON running”: 坚, then 持.'), V('“Rất NỖ LỰC”: 努, rồi 力.', '“TRIES very HARD”: 努, then 力.')][i],
    after: V('Trang sổ rõ lại rồi. Và rồi điều gì xảy ra?', 'The page is clear again. And what came of it?'),
  })),
  l3s42c_teach2: hallway(teach({
    who: 'sandy', next: 'l3s42c_read',
    list: [
      { ch: '提', word: '提高', only: PARTS.提, say: V('扌 bàn tay ở bên trái. Viết 是: đưa tay nhấc lên, 提. 高 là cao: 提高, NÂNG CAO!', '扌, a hand, is on the left. Write 是: a hand lifts it up, 提. 高 is high: 提高, to IMPROVE!'), does: alone('gmup') },
      { ch: '平', word: '水平', say: V('Mặt nước phẳng lặng: 平. 水平, nước dâng tới đâu thì TRÌNH ĐỘ tới đó!', 'Still water, quite flat: 平. 水平, how high the water stands: a LEVEL!'), does: alone('gmhigh') },
      { ch: '到', word: '得到', only: PARTS.到, say: V('至 tới nơi ở bên trái. Viết 刂 ở bên phải: 到. 得 (dé) + 到: tới tận tay, NHẬN ĐƯỢC!', '至, to arrive, is on the left. Write 刂 on the right: 到. 得 (dé) + 到: it has come to your hands, to GET!'), does: alone('gmhelp') },
    ],
    after: V('成绩提高 là điểm đi lên, 水平高 là giỏi, 得到 là có người trao cho mình.', '成绩提高: results go up. 水平高: somebody is good at it. 得到: somebody gave it to you.'),
  })),
  l3s42c_read: hallway(readTo({
    who: 'sandy', name: V('Cuốn sổ luyện tập', 'The practice notebook'), label: V('Đọc rồi tới đúng ảnh', 'Read and go there'), button: V('Dán ở đây', 'Stick it here'), words: ['提高', '水平', '得到', '坚持'], row: DIARY, next: 'l3s42c_hear2',
    say: V('Mấy dòng cuối của cuốn sổ bong ra. Đọc từng dòng rồi dán vào đúng ảnh!', 'The last lines of the notebook have come loose. Read each one, and stick it to the right picture!'),
    after: V('Cuốn sổ đủ dòng rồi! Cô khép nó lại, đọc thuộc lòng.', 'The notebook is complete! She closes it, and says the lines by heart.'),
    notices: [
      { line: 'l3s42_keep', words: ['坚持'], need: 'keep', meant: LINE_C.keep, said: V('Đúng người chạy dưới mưa! Dòng tiếp theo.', 'The runner in the rain! Next line.') },
      { line: 'l3s42_up', words: ['提高'], need: 'up', meant: LINE_C.up, said: V('Đúng mấy cái cột đang cao lên! Dòng tiếp theo.', 'The rising bars! Next line.') },
      { line: 'l3s42_high', words: ['水平'], need: 'high', meant: LINE_C.high, said: V('Đúng người nhảy qua xà cao! Còn một dòng.', 'Over the high bar! One left.') },
      { line: 'l3s42_help', words: ['得到'], need: 'help', meant: LINE_C.help, said: V('', '') },
    ],
  })),
  l3s42c_hear2: hallway(hearFour({
    row: DIARY, calls: DIARY_CALLS, next: 'l3s42c_say', name: () => RUNNER, stand: () => {},
    label: V('Nghe rồi tìm đúng ảnh', 'Listen and find the picture'), button: V('Ảnh này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Sổ khép lại rồi, chỉ còn giọng cô. Nghe rồi tới đúng ảnh!', 'The notebook is closed, and there is only her voice. Listen, and go to the right picture!'),
    after: V('Bạn nhớ cả cuốn sổ rồi đấy!', 'Now you know the whole notebook!'),
  })),
  l3s42c_say: hallway(counted(() => { turnC = 0; }, errands(beside(askDiary), {
    who: 'wukong', words: ['我们', '一起', '练习', '我', '成绩', '提高', '得到', '帮助'], whole: true, next: 'l3s42c_ink2',
    after: V('“Có người đã dìu tôi,” cô nói. “Mà người ấy lại không có mặt trong ảnh.”', '“Somebody held me up,” she says. “And that somebody is not in the picture.”'), rounds: DIARY_ASKS,
  }))),
  l3s42c_ink2: hallway(mend({
    who: 'tripitaka', words: ['提高', '水平', '得到'], hide: true, next: 'l3s42c_lens',
    get only() { return { 提: PARTS.提, 高: PARTS.高, 得: PARTS.得, 到: PARTS.到 }; },
    holes: [
      { hz: '成绩提高了', at: [2, 3], caption: V('thành tích nâng cao', 'results improved'), line: '提高' },
      { hz: '水平很高', at: 1, caption: V('trình độ rất cao', 'a very high level'), line: '水平' },
      { hz: '得到了帮助', at: [0, 1], caption: V('nhận được giúp đỡ', 'got help'), line: '得到' },
    ],
    say: i => [V('Viết lại lời cảm ơn, từ trí nhớ! “Thành tích NÂNG CAO rồi”: 提, rồi 高.', 'Write her thank-you card, from memory! “Results IMPROVED”: 提, then 高.'), V('“TRÌNH ĐỘ rất cao”: chữ sau, 平.', '“A very high LEVEL”: the second character, 平.'), V('“NHẬN ĐƯỢC sự giúp đỡ”: 得, rồi 到.', '“GOT help”: 得, then 到.')][i],
    after: V('Tấm thiệp viết xong. Nhưng gửi cho ai? Xoay máy ảnh lại mà xem!', 'The card is ready. But who is it for? Turn the camera round and see!'),
  })),
  l3s42c_lens: hallway(lens()),
  l3s42c_pig: hallway(readable(lies({
    words: ['提高', '努力', '得到', '练习'], next: 'l3s42c_film',
    say: V('Lượt hai: ảnh đã đổi chỗ, và Bát Giới thuyết minh. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: the pictures have changed places, and Pigsy explains them. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới thở dài: “Thôi được, mai lão Trư cũng 练习.” Mai thì chưa biết.', 'Pigsy sighs. “All right, tomorrow I will 练习 too.” Tomorrow, perhaps.'),
    rounds: [
      { line: lineOf('l3s42_up'), honest: true, words: ['提高'], no: V('Cột sau cao hơn cột trước: 我的成绩提高了 là đúng!', 'Every bar is taller than the last: 我的成绩提高了 is true!'), scene: () => show('gmup', 1.4, .1, .95) },
      { line: lineOf('l3s42_effort'), honest: false, words: ['努力'], no: V('Ngáy khò khò trên ghế thì 努力 chỗ nào!', 'Snoring on a bench: where is the 努力 in that!'), scene: () => show('gmlazy', 1.4, .1, .95) },
      { line: lineOf('l3s42_pair'), honest: false, words: ['练习'], no: V('Chỉ có một mình dưới mưa, đâu có 一起练习!', 'All alone in the rain: that is not 一起练习!'), scene: () => show('gmkeep', 1.4, .1, .95) },
      { line: lineOf('l3s42_help'), honest: true, words: ['得到'], no: V('Có người dìu một bên: 我得到了帮助 là đúng!', 'Somebody holds her up: 我得到了帮助 is true!'), scene: () => show('gmhelp', 1.4, .1, .95) },
    ],
  }))),
  l3s42c_film: hallway(halves(tell({
    who: 'villager', name: () => RUNNER, line: () => 'l3s42_help', next: 'l3s42c_end', watch: ROOM,
    enter: () => { hour(.6); show('gmhelp', 0, -4, 1); her(-2.6, -2.9, { r: .5, mood: 'wave' }); an(2.6, -2.9, { r: -.5, mood: 'wave' }); place(4.9, .7); sfx.good(); },
    text: () => V('Đoạn phim chạy chậm hết mức. Người đứng sau ống kính đặt máy xuống, chạy ra dìu người chạy cuối qua vạch đích, rồi đi cùng tới tận phòng khám. “Đó là cô giáo Lâm,” cô chạy cuối kể. “Giải của cô ấy là bức ảnh này. Tôi chỉ giữ hộ thôi.”', 'The tape runs as slowly as it can. Whoever stood behind the lens puts the camera down, runs out, holds her up to the finish, and goes with her all the way to the clinic. “That was Teacher Lin,” she says. “This picture is the other prize. I am only keeping it.”'),
  }))),
  l3s42c_end: hallway({
    who: 'wukong', read: true, apart: true, next: 'l3s43a_intro', watch: () => ROOM, card: () => wonCard(GAMES_C, g),
    buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('l3s42a_intro') }],
    enter: () => { show('gmsleeve', -2.9, -3.9, .95); her(-.4, -2.7, { r: -.2, mood: 'wave' }); an(1.8, -2.6, { r: -.4 }); place(4.9, .6); tomorrow(...GAMES_C); sfx.win(); later(.6, () => say(lineOf('l3s42_help'))); },
    say: V('Ở mép ảnh có một ống tay áo xanh thêu mây trắng. Hoa văn này trông quen quá! Phòng khám năm ấy còn nhớ gì không? Mai mình đi tiếp nhé!', 'At the edge of the picture there is a sleeve, blue with white clouds. That pattern looks familiar! Does the clinic remember that day? To be continued!'),
  }),
};

for (const [steps, from] of [[ONE, 'l3s42a_intro'], [TWO, 'l3s42b_intro'], [THREE, 'l3s42c_intro']] as const) onMeadow(steps, from, V('Người thắng thứ hai', 'The other winner'));
