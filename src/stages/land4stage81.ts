// Applause in an empty hall (design/stage-81-plan.md): Stage 81, the twenty-eighth of Land 4 (HSK 4).
// Chapter 81A sets the programme of a concert, chapter 81B tells the live show from the recording that claps too early, and chapter 81C puts a feeling to each thing the audience says, until a wire leads out of the hall.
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
import { ROOM, shine, thing } from './shop';
import { FOUR, hearFour, type Call, type Row } from './stop';

/** The new words of the three chapters (20 HSK 4 entries). */
export const HALL_A = ['钢琴', '琴', '弹', '首', '歌声', '歌手', '演唱'];
export const HALL_B = ['演出', '观众', '观看', '精彩', '播放', '喊', '台'];
export const HALL_C = ['激动', '兴奋', '厉害', '棒', '得意', '骄傲'];

type Both = ReturnType<typeof V>;
const SINGER = V('Cô ca sĩ', 'The singer'), PIANIST = V('Thầy dạy đàn', 'The pianist'), HAND = V('Anh hậu đài', 'The stagehand');

/** In the auditorium, with the curtain drawn and the seats empty. */
const room = (s: Step): Step => { const { enter } = s; return at('recital')(Object.assign(s, { enter: () => { hour(.3); enter?.(); } })); };
/** Somebody else than the one who stands there is heard. */
const heard = (who: Both, s: Step): Step => Object.assign(s, { name: () => who });
type Put = (x: number, z: number, more?: Partial<Guest>) => void;
const singer: Put = (x, z, more = {}) => put('singer', x, z, more), pianist: Put = (x, z, more = {}) => put('pianist', x, z, more), stagehand: Put = (x, z, more = {}) => put('stagehand', x, z, more), pig: Put = (x, z, more = {}) => put('pigsy', x, z, more);
/** Shows one thing alone while a character is taught. */
const alone = (what: Thing, size = 1.05) => (): void => { clearCloth(); show(what, 0, -2, size); shine(); };
/** What a chapter's orders do: somebody is glad when it is right, and Pigsy sits down with a wrong thing when it is not. */
const acts = (glad: Put, turn: () => number, good: readonly Thing[]) => (right: boolean): void => {
  clearCloth(); if (right) glad(-1.6, .3, { r: .4, mood: 'cheer' }); else pig(-1.5, .3, { r: .3, mood: 'sad' });
  show(right ? good[turn()] : 'gbbow', 1.2, 0, .9); poof(right);
};
/** A jar with a question mark stands among the things to listen for: nobody speaks of it. */
const spare = (i: number): Row[string] => one(i, 'bmspare', 'Cái lọ có dấu hỏi. Không ai nhắc tới nó.', 'A jar with a question mark. Nobody spoke of it.', .9);
const FIND = V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), THIS = V('Hình này', 'This one'), MORE = V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.');
const GO = V('Đọc rồi tới đúng hình', 'Read and go there'), HERE = V('Đặt ở đây', 'Put it here');
const GOLD = [0xffc23a, 0xfff1cf, 0xff8a2a];

// ---- Chapter 81A: Before the performance ---------------------------------------------------------------------------------------------------
const FOUR_A: Row = {
  piano: one(0, 'rcpiano', 'Cây đàn piano đen đứng giữa phòng khách: 客厅里的钢琴很漂亮.', 'A black piano stands in the living room: 客厅里的钢琴很漂亮.', .9),
  qin: one(1, 'rcqin', 'Ngôi nhà có cửa sổ trên lầu, nốt nhạc bay xuống: 楼上传来很好听的琴声.', 'A house with a window upstairs, and notes drifting down: 楼上传来很好听的琴声.', .9),
  tan: one(2, 'rctan', 'Trời tối, hai bàn tay trên phím: 每天晚上练习弹钢琴.', 'It is night, and two hands are on the keys: 每天晚上练习弹钢琴.', .9),
  shou: one(3, 'rcshou', 'Một bài hát đánh số 1, có người nghe mỗi ngày: 这首歌很好听.', 'A song sheet numbered 1, and somebody who listens every day: 这首歌很好听.', .9),
};
const LINE_A = {
  piano: V('客厅里的钢琴很漂亮: ĐÀN PIANO trong phòng khách.', '客厅里的钢琴很漂亮: the PIANO in the living room.'),
  qin: V('楼上传来很好听的琴声: tiếng ĐÀN từ trên lầu.', '楼上传来很好听的琴声: the sound of an INSTRUMENT from upstairs.'),
  tan: V('妹妹每天晚上练习弹钢琴: tập GÕ PHÍM, tập chơi đàn.', '妹妹每天晚上练习弹钢琴: she practises PLAYING.'),
  shou: V('这首歌很好听: 首 đếm BÀI hát.', '这首歌很好听: 首 counts SONGS.'),
  voice: V('教室里传出学生们快乐的歌声: TIẾNG HÁT.', '教室里传出学生们快乐的歌声: the SINGING.'),
  singer: V('这位年轻的歌手非常受欢迎: người CA SĨ.', '这位年轻的歌手非常受欢迎: the SINGER.'),
  sing: V('这位歌手昨晚演唱了一首经典老歌: BIỂU DIỄN HÁT.', '这位歌手昨晚演唱了一首经典老歌: to SING on stage.'),
};
const CALLS_A: Call[] = [
  { need: 'qin', words: ['琴'], short: 'rv_s81_qin', full: 'rv_s81_qin_not', meant: LINE_A.qin },
  { need: 'piano', words: ['钢琴'], short: 'rv_s81_piano', full: 'rv_s81_piano_not', meant: LINE_A.piano },
  { need: 'shou', words: ['首'], short: 'rv_s81_shou', full: 'rv_s81_shou_not', meant: LINE_A.shou },
  { need: 'tan', words: ['弹'], short: 'rv_s81_tan', full: 'rv_s81_tan_not', meant: LINE_A.tan },
];
const VOICES: Row = {
  voice: one(0, 'rcvoice', 'Lớp học có các bạn nhỏ, nốt nhạc bay ra ngoài: 传出学生们快乐的歌声.', 'A classroom with children, and notes flying out: 传出学生们快乐的歌声.', .9),
  singer: one(1, 'rcsinger', 'Một người trẻ cầm mic, nhiều bạn yêu thích: 这位年轻的歌手非常受欢迎.', 'A young person with a microphone and many fans: 这位年轻的歌手非常受欢迎.', .9),
  spare: spare(2),
  sing: one(3, 'rcsing', 'Trên sân khấu, có đĩa hát cũ: 昨晚演唱了一首经典老歌.', 'On the stage, with an old record: 昨晚演唱了一首经典老歌.', .9),
};
const VOICE_CALLS: Call[] = [
  { need: 'sing', words: ['演唱'], short: 'rv_s81_sing', full: 'rv_s81_sing_not', meant: LINE_A.sing },
  { need: 'voice', words: ['歌声'], short: 'rv_s81_voice', full: 'rv_s81_voice_not', meant: LINE_A.voice },
  { need: 'singer', words: ['歌手'], short: 'rv_s81_singer', full: 'rv_s81_singer_not', meant: LINE_A.singer },
];

let turnA = 0;
const askA = (): void => { singer(-3.6, .2, { r: .4, mood: turnA === 0 ? 'wave' : '' }); show((['rctan', 'rcshou', 'rcsinger'] as const)[turnA] ?? 'rcsinger', 3.6, -.3, .7); };
const doA = acts(singer, () => turnA, ['rctan', 'rcshou', 'rcsinger']);
const actA = (_: string[], right: boolean): void => { doA(right); if (right) turnA++; };
const ASKS_A: Errand[] = [
  { slots: [['妹妹', '椅子'], ['每天晚上', '每天吃饭'], ['练习弹钢琴', '练习弹面条']], want: ['妹妹', '每天晚上', '练习弹钢琴'], about: ['妹妹', '晚上', '钢琴'], line: lineOf('rv_s81_tan'), does: actA,
    say: V('Tờ chương trình ghi phần đệm đàn. Nói: TỐI NÀO EM GÁI CŨNG TẬP ĐÀN PIANO.', 'The programme lists the accompaniment. Say: MY LITTLE SISTER PRACTISES THE PIANO EVERY EVENING.'), said: V('Đúng! Thầy đàn gật đầu. Giờ xin một bài hát.', 'Right! The pianist nods. Now ask for a song.'),
    gag: got => told(got.join(''), `${{ 妹妹: 'Em gái', 椅子: 'Cái ghế' }[got[0]]} ${{ 每天晚上: 'tối nào cũng', 每天吃饭: 'ngày nào ăn cơm cũng' }[got[1]]} ${{ 练习弹钢琴: 'tập đàn piano', 练习弹面条: 'tập gảy mì' }[got[2]]}.`, `${{ 妹妹: 'My sister', 椅子: 'The chair' }[got[0]]} ${{ 每天晚上: 'every evening', 每天吃饭: 'at every meal' }[got[1]]} ${{ 练习弹钢琴: 'practises the piano', 练习弹面条: 'practises plucking noodles' }[got[2]]}.`, [
      V('Cái ghế ngồi trước đàn mà không có ngón tay nào. EM GÁI là 妹妹.', 'The chair sits at the piano without a single finger. A LITTLE SISTER is 妹妹.'), V('Bát Giới vừa nhai vừa đàn, phím dính đầy cơm. MỖI TỐI là 每天晚上.', 'Pigsy eats as he plays, and the keys are full of rice. EVERY EVENING is 每天晚上.'), V('Sợi mì căng như dây đàn, kêu “phựt”. ĐÀN PIANO là 钢琴.', 'A noodle is stretched like a string and snaps. A PIANO is 钢琴.')], got, ['妹妹', '每天晚上', '练习弹钢琴']) },
  { slots: [['我想听', '我想吃'], ['一首', '一条'], ['老歌', '老面']], want: ['我想听', '一首', '老歌'], about: ['听', '首', '歌'], line: lineOf('rv_s81_ask_song'), does: actA,
    say: V('Cô ca sĩ hỏi bạn muốn nghe gì. Nói: TÔI MUỐN NGHE MỘT BÀI HÁT CŨ.', 'The singer asks what you would like to hear. Say: I WOULD LIKE TO HEAR AN OLD SONG.'), said: V('Đúng! Cô hát thử một câu. Câu cuối.', 'Right! The singer tries a line. One more.'),
    gag: got => told(got.join(''), `${{ 我想听: 'Tôi muốn nghe', 我想吃: 'Tôi muốn ăn' }[got[0]]} ${{ 一首: 'một bài', 一条: 'một sợi' }[got[1]]} ${{ 老歌: 'hát cũ', 老面: 'mì cũ' }[got[2]]}.`, `${{ 我想听: 'I want to hear', 我想吃: 'I want to eat' }[got[0]]} ${{ 一首: 'one', 一条: 'one strand of' }[got[1]]} ${{ 老歌: 'old song', 老面: 'old noodle' }[got[2]]}.`, [
      V('Bát Giới nuốt luôn tờ nhạc, ợ ra một nốt. NGHE là 听.', 'Pigsy swallows the music sheet and burps a note. To HEAR is 听.'), V('Cô ca sĩ cầm một sợi dài mà không biết hát sao. MỘT BÀI là 一首.', 'The singer holds a long strand and cannot sing it. ONE SONG is 一首.'), V('Cả khán phòng thơm mùi mì để lâu. BÀI HÁT là 歌.', 'The whole hall smells of stale noodles. A SONG is 歌.')], got, ['我想听', '一首', '老歌']) },
  { slots: [['这位歌手', '这把椅子'], ['演唱了', '吃掉了'], ['一首歌', '一碗面']], want: ['这位歌手', '演唱了', '一首歌'], about: ['歌手', '演唱', '首'], line: lineOf('rv_s81_ask_singer'), does: actA,
    say: V('Viết vào chương trình. Nói: CA SĨ NÀY ĐÃ HÁT MỘT BÀI.', 'Write it on the programme. Say: THIS SINGER SANG A SONG.'),
    gag: got => told(got.join(''), `${{ 这位歌手: 'Ca sĩ này', 这把椅子: 'Cái ghế này' }[got[0]]} ${{ 演唱了: 'đã hát', 吃掉了: 'đã ăn mất' }[got[1]]} ${{ 一首歌: 'một bài hát', 一碗面: 'một bát mì' }[got[2]]}.`, `${{ 这位歌手: 'This singer', 这把椅子: 'This chair' }[got[0]]} ${{ 演唱了: 'sang', 吃掉了: 'ate up' }[got[1]]} ${{ 一首歌: 'a song', 一碗面: 'a bowl of noodles' }[got[2]]}.`, [
      V('Cái ghế đứng hát, giọng kẽo kẹt. CA SĨ là 歌手.', 'The chair stands up to sing, creaking. A SINGER is 歌手.'), V('Cô ca sĩ cắn tờ nhạc, ngơ ngác nhìn bạn. HÁT trên sân khấu là 演唱.', 'The singer bites the music and stares at you. To SING on stage is 演唱.'), V('Bát Giới bưng mì lên sân khấu, khán giả đói bụng. BÀI HÁT là 歌.', 'Pigsy carries noodles on stage and the audience gets hungry. A SONG is 歌.')], got, ['这位歌手', '演唱了', '一首歌']) },
];

/** The programme with a word gone from each line. */
const PROGRAMME: Scene[] = [
  { strip: 'rcseqshou', start: '这□歌很好听。', want: '首', signs: ['台', '首', '本'], line: 'rv_s81_shou', words: ['首'], about: V('Một bài hát được đánh số 1.', 'A song sheet numbered 1.'), said: V('Đúng: 一首歌! Dòng tiếp theo.', 'Right: 一首歌! Next line.'),
    oops: { 台: ['rctai', V('台 đếm máy móc, như máy tính. Bài hát thì đếm bằng 首!', '台 counts machines, such as computers. A song is counted with 首!')], 本: ['rcshou', V('本 đếm sách vở. Bài hát đâu có đóng thành quyển!', '本 counts books. A song is not bound like a book!')] } },
  { strip: 'rcseqtan', start: '妹妹每天晚上练习□钢琴。', want: '弹', signs: ['弹', '喊', '唱'], line: 'rv_s81_tan', words: ['弹'], about: V('Trời tối, cây đàn và một cô bé.', 'Night, a piano and a little girl.'), said: V('Đúng: 弹钢琴! Còn hai dòng.', 'Right: 弹钢琴! Two lines left.'),
    oops: { 喊: ['rcshout', V('喊 là hét. Hét vào đàn thì phím không kêu!', '喊 means to shout. Shouting at a piano makes no note!')], 唱: ['rcsinger', V('唱 là hát, không dùng cho đàn. Đàn thì phải 弹!', '唱 means to sing, not for a piano. A piano you 弹!')] } },
  { strip: 'rcseqsinger', start: '这位年轻的□非常受欢迎。', want: '歌手', signs: ['钢琴', '歌手', '歌声'], line: 'rv_s81_singer', words: ['歌手'], about: V('Một người trẻ cầm mic, ai cũng thích.', 'A young person with a microphone, liked by all.'), said: V('Đúng: 歌手 là người hát! Dòng cuối.', 'Right: a 歌手 is the one who sings! Last line.'),
    oops: { 钢琴: ['rcpiano', V('钢琴 là cái đàn. Cây đàn đâu có “trẻ”, cũng không đi với 这位!', '钢琴 is the piano. A piano is not “young”, and 这位 is for people!')], 歌声: ['rcvoice', V('歌声 là tiếng hát, không phải người. 这位 chỉ đi với người!', '歌声 is the singing, not a person. 这位 goes with people only!')] } },
  { strip: 'rcseqvoice', start: '教室里传出学生们快乐的□。', want: '歌声', signs: ['歌手', '歌声', '首'], line: 'rv_s81_voice', words: ['歌声'], about: V('Nốt nhạc bay ra từ cửa lớp.', 'Notes drift out of the classroom door.'), said: V('', ''),
    oops: { 歌手: ['rcsinger', V('传出 là vọng ra. Ca sĩ thì đâu vọng ra ngoài như âm thanh!', '传出 means to drift out. A singer does not drift out like a sound!')], 首: ['rcshou', V('首 chỉ để đếm bài. Sau 快乐的 cần tiếng gì đó!', '首 only counts songs. After 快乐的 you need something that is heard!')] } },
];

/** Where the chair goes, so that the pianist sits at the keys. It asks for no word, so it counts for none. */
const SEATS = [['top', -2.8], ['front', 0], ['behind', 2.8]] as const;
const bench: Step = {
  who: 'villager', name: () => PIANIST, label: V('Đặt ghế ở đâu?', 'Where does the chair go?'), next: 'rv_s81a_pig', apart: true, watch: () => FOUR,
  get line() { return lineOf('rv_s81_bench'); },
  say: V('Người khuân đồ đặt ghế lộn chỗ. Nghe thầy dạy đàn rồi chọn chỗ đặt ghế!', 'The carrier has put the chair in the wrong place. Listen to the pianist and choose where it goes!'),
  after: V('Ghế nằm trước phím đàn: 钢琴前面. Thầy ngồi xuống, tay đặt lên phím.', 'The chair is in front of the keys: 钢琴前面. The pianist sits down, hands on the keys.'),
  enter: () => { clearCloth(); clearProps(); show('rcpiano', 0, -3.2, .9); for (const [k, x] of SEATS) show(`rcsay${k}`, x, -.7, .92); place(2.8, 4.8); },
  go: (): Target[] => SEATS.map(([k, x]): Target => ({ x, z: 1.1, reach: 1.3, y: 3.4, id: k, button: V('Đặt ở đây', 'Put it here'), ...k === 'front'
    ? { act: () => { clearCloth(); show('rcbench', 0, -1.9, 1.1); singer(-3.4, -1.3, { r: .4, mood: 'cheer' }); pianist(3.4, -1.3, { r: -.4, mood: 'cheer' }); burst(0, 2, -1.2, 34, GOLD); solved(lineOf('rv_s81_bench')); } }
    : { no: k === 'behind' ? V('Ghế ở sau đàn: thầy ngồi chỉ thấy lưng cây đàn, với không tới phím. Trước đàn là 前面!', 'Behind the piano, the pianist sees only its back and cannot reach the keys. In front is 前面!') : V('Ghế trên nắp đàn: thầy phải trèo lên nóc! Phải đặt ở 钢琴前面.', 'On the lid, the pianist would have to climb onto the piano! It goes in 钢琴前面.') } })),
};

const ONE: Record<string, Step> = {
  rv_s81a_intro: room(halves(tell({
    who: 'villager', name: () => SINGER, line: () => 'rv_s81_open', next: 'rv_s81a_teach1', watch: ROOM,
    enter: () => { fresh(); show('rclamp', -2.6, -3.8, .95); show('rcstage', 2.6, -3.8, .95); singer(-.1, -2.6, { r: -.2, mood: 'wave' }); pianist(1.8, -2.5, { r: -.4 }); place(4.9, .7); },
    text: () => V('Ngọn đèn dẫn tới một khán phòng đáng lẽ trống không. Cô ca sĩ chưa kịp cất tiếng thì đã có tiếng vỗ tay. “还没开始，怎么就有人鼓掌了？”', 'The lamp leads to an auditorium that should be empty. Applause comes before the singer has made a sound. “还没开始，怎么就有人鼓掌了？”'),
  }))),
  rv_s81a_teach1: room(teach({
    who: 'sandy', next: 'rv_s81a_signs',
    list: [
      { ch: '钢', word: '钢琴', only: [5, 6, 7, 8], say: V('Bên trái 钅 kim loại có sẵn. Viết nửa bên phải 冈: 钢, thép. 钢 thép + 琴 đàn: ĐÀN PIANO!', 'The metal side, 钅, is there. Write the right half, 冈: 钢, steel. 钢 + 琴, an instrument: a PIANO!'), does: alone('rcpiano') },
      { ch: '琴', word: '琴', only: PARTS.琴, say: V('Hai chữ 王 ở trên có sẵn như hàng dây. Viết 今 ở dưới: 琴, cây ĐÀN!', 'The two 王 on top are there, like a row of strings. Write 今 below: 琴, a musical INSTRUMENT!'), does: alone('rcqin') },
      { ch: '弹', word: '弹', only: PARTS.弹, say: V('弓 cây cung có sẵn. Viết 单 bên phải: 弹, gảy, chơi đàn!', 'The bow, 弓, is there. Write 单 on the right: 弹, to pluck or play!'), does: alone('rctan') },
      { ch: '首', word: '首', say: V('首 là cái đầu, mà cũng đếm BÀI hát, bài thơ: 一首歌.', '首 means head, and it also counts SONGS and poems: 一首歌.'), does: alone('rcshou') },
    ],
    after: V('钢琴 là đàn piano, 琴 là đàn nói chung, 弹 là chơi đàn, 首 để đếm bài hát.', 'A 钢琴 is a piano, 琴 any stringed or keyed instrument, 弹 is to play it, and 首 counts songs.'),
  })),
  rv_s81a_signs: room(impostor({
    who: 'sandy', words: ['钢琴', '琴', '弹', '首', '工资', '加班', '细心'], next: 'rv_s81a_hear1',
    say: V('Ai đó dán nhãn lên đạo cụ, mỗi lượt có một nhãn dán nhầm. Cái nào?', 'Somebody has labelled the props, and each time one label is wrong. Which one?'),
    after: V('Nhãn đúng hết rồi. Giờ nghe thầy dạy đàn!', 'The labels are right. Now listen to the pianist!'),
    rounds: [
      { said: V('Đúng! Cây đàn đen kia là 钢琴. Thêm lượt nữa.', 'Right! The black instrument is a 钢琴. Once more.'), stands: [
        { hz: '首', under: thing('rcshou', .9), no: V('Một bài hát đánh số 1: 首 đúng rồi.', 'A song sheet numbered 1: 首 is right.'), words: ['首'] },
        { hz: '工资', under: thing('rcpiano', .9), lies: true, truth: '钢琴', words: ['工资', '钢琴'] },
        { hz: '琴', under: thing('rcqin', .9), no: V('Cây đàn dây nằm ngang: 琴 đúng rồi.', 'A flat stringed instrument: 琴 is right.'), words: ['琴'] },
      ] },
      { said: V('Đúng! Tờ nhạc đánh số là 首. Lượt cuối.', 'Right! The numbered sheet is 首. Last one.'), stands: [
        { hz: '弹', under: thing('rctan', .9), no: V('Hai bàn tay trên phím: 弹 đúng rồi.', 'Hands on the keys: 弹 is right.'), words: ['弹'] },
        { hz: '钢琴', under: thing('rcpiano', .9), no: V('Cây đàn piano: 钢琴 đúng rồi.', 'The piano: 钢琴 is right.'), words: ['钢琴'] },
        { hz: '加班', under: thing('rcshou', .9), lies: true, truth: '首', words: ['加班', '首'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '钢琴', under: thing('rcpiano', .9), no: V('Đàn piano: 钢琴 đúng rồi.', 'A piano: 钢琴 is right.'), words: ['钢琴'] },
        { hz: '细心', under: thing('rctan', .9), lies: true, truth: '弹', words: ['细心', '弹'] },
        { hz: '首', under: thing('rcshou', .9), no: V('Bài hát số 1: 首 đúng rồi.', 'Song number 1: 首 is right.'), words: ['首'] },
      ] },
    ],
  })),
  rv_s81a_hear1: room(heard(PIANIST, hearFour({
    row: FOUR_A, calls: CALLS_A, next: 'rv_s81a_ink1', name: () => PIANIST, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Thầy dạy đàn kể về buổi diễn. Nghe rồi tới đúng hình!', 'The pianist talks about the concert. Listen, and go to the right picture!'),
    after: V('Đàn, tiếng đàn, việc đàn và số bài: rõ cả!', 'Piano, sound, playing and pieces, all clear!'),
  }))),
  rv_s81a_ink1: room(mend({
    who: 'tripitaka', words: ['钢琴', '琴', '弹', '首'], trace: true, hide: true, next: 'rv_s81a_teach2',
    get only() { return { 钢: [5, 6, 7, 8], 琴: PARTS.琴, 弹: PARTS.弹 }; },
    holes: [
      { hz: '钢琴', at: 0, caption: V('đàn piano', 'a piano'), line: '钢琴' },
      { hz: '琴', at: 0, caption: V('cây đàn', 'an instrument'), line: '琴' },
      { hz: '弹', at: 0, caption: V('chơi đàn', 'to play'), line: '弹' },
      { hz: '首', at: 0, caption: V('một bài (đếm)', 'a song (counted)'), line: '首' },
    ],
    say: i => [V('Nhãn đạo cụ bị phai! “ĐÀN PIANO”: chữ đầu, 钢.', 'The prop labels have faded! “A PIANO”: the first character, 钢.'), V('“CÂY ĐÀN”: 琴.', '“AN INSTRUMENT”: 琴.'), V('“CHƠI ĐÀN”: 弹.', '“TO PLAY”: 弹.'), V('“MỘT BÀI”: 首.', '“A SONG”: 首.')][i],
    after: V('Nhãn đọc được rồi. Giờ tới người hát.', 'The labels can be read. Now for the singers.'),
  })),
  rv_s81a_teach2: room(teach({
    who: 'tripitaka', next: 'rv_s81a_read',
    list: [
      { ch: '声', word: '歌声', say: V('声 là âm thanh. 歌 bài hát + 声: TIẾNG HÁT!', '声 is a sound. 歌, a song, + 声: the SINGING!'), does: alone('rcvoice') },
      { ch: '手', word: '歌手', say: V('手 bàn tay, mà cũng là người giỏi một nghề. 歌 + 手: CA SĨ!', '手 is a hand, and also somebody skilled. 歌 + 手: a SINGER!'), does: alone('rcsinger') },
      { ch: '演', word: '演唱', only: PARTS.演, say: V('氵 nước và 宀 mái có sẵn. Viết phần dưới: 演, diễn. 演 + 唱 hát: BIỂU DIỄN HÁT!', 'The water and the roof are there. Write the lower part: 演, to perform. 演 + 唱: to SING on stage!'), does: alone('rcsing') },
    ],
    after: V('歌声 là tiếng hát, 歌手 là người hát, 演唱 là hát trên sân khấu.', '歌声 is the singing, a 歌手 the one who sings, and 演唱 is to sing on stage.'),
  })),
  rv_s81a_read: room(readTo({
    who: 'sandy', name: V('Tờ chương trình', 'The programme'), label: GO, button: HERE, words: ['歌声', '歌手', '演唱'], row: VOICES, next: 'rv_s81a_hear2',
    say: V('Tờ chương trình có ba dòng. Đọc từng dòng: nó nói về hình nào?', 'The programme has three lines. Read each one: which picture is it about?'),
    after: V('Ba dòng, ba hình: người hát, tiếng hát, bài diễn!', 'Three lines, three pictures: the singer, the singing and the performance!'),
    notices: [
      { line: 'rv_s81_singer', words: ['歌手'], need: 'singer', meant: LINE_A.singer, said: V('Đúng: ca sĩ trẻ được yêu thích! Dòng tiếp theo.', 'Right: a well-liked young singer! Next line.') },
      { line: 'rv_s81_voice', words: ['歌声'], need: 'voice', meant: LINE_A.voice, said: V('Đúng: tiếng hát từ lớp học! Còn một dòng.', 'Right: singing from the classroom! One left.') },
      { line: 'rv_s81_sing', words: ['演唱'], need: 'sing', meant: LINE_A.sing, said: V('', '') },
    ],
  })),
  rv_s81a_hear2: room(heard(SINGER, hearFour({
    row: VOICES, calls: VOICE_CALLS, next: 'rv_s81a_say', name: () => SINGER, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Cô ca sĩ đọc to chương trình. Nghe rồi tới đúng hình!', 'The singer reads the programme aloud. Listen, and go to the right picture!'),
    after: V('Nghe mà không nhìn chữ cũng được!', 'You can do it by ear, without the writing!'),
  }))),
  rv_s81a_say: room(counted(() => { turnA = 0; }, errands(beside(askA), {
    who: 'wukong', words: ['妹妹', '晚上', '钢琴', '听', '首', '歌', '歌手', '演唱'], whole: true, next: 'rv_s81a_ink2',
    after: V('Ba câu, chương trình đã xong.', 'Three sentences, and the programme is ready.'), rounds: ASKS_A,
  }))),
  rv_s81a_ink2: room(mend({
    who: 'tripitaka', words: ['首', '歌声', '歌手', '演唱'], hide: true, next: 'rv_s81a_gaps',
    get only() { return { 演: PARTS.演 }; },
    holes: [
      { hz: '首', at: 0, caption: V('một bài (đếm)', 'a song (counted)'), line: '首' },
      { hz: '歌声', at: 1, caption: V('tiếng hát', 'singing'), line: '歌声' },
      { hz: '歌手', at: 1, caption: V('ca sĩ', 'a singer'), line: '歌手' },
      { hz: '演唱', at: 0, caption: V('biểu diễn hát', 'to sing on stage'), line: '演唱' },
    ],
    say: i => [V('Chép chương trình từ trí nhớ! “MỘT BÀI”: 首.', 'Copy the programme from memory! “A SONG”: 首.'), V('“TIẾNG HÁT”: chữ cuối, 声.', '“SINGING”: the last character, 声.'), V('“CA SĨ”: chữ cuối, 手.', '“A SINGER”: the last character, 手.'), V('“BIỂU DIỄN HÁT”: chữ đầu, 演.', '“TO SING ON STAGE”: the first character, 演.')][i],
    after: V('Chương trình đã chép xong. Giờ điền nốt chỗ trống.', 'The programme is copied. Now fill the gaps.'),
  })),
  rv_s81a_gaps: room(finishing(PROGRAMME, {
    who: 'sandy', name: () => V('Chương trình thiếu chữ', 'A programme with gaps'), label: V('Chữ nào còn thiếu?', 'Which word is missing?'), words: ['首', '弹', '歌手', '歌声'], next: 'rv_s81a_bench', ask: V('Chọn chữ còn thiếu!', 'Choose the missing word!'), size: .95, from: .45,
    after: V('Chương trình đủ chữ rồi. Giờ kê ghế cho thầy đàn.', 'The programme is whole. Now set the chair for the pianist.'),
  })),
  rv_s81a_bench: room(bench),
  rv_s81a_pig: room(readable(lies({
    words: ['钢琴', '琴', '歌声', '歌手'], next: 'rv_s81a_end',
    say: V('Bát Giới đoán mỗi hình nói gì. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy guesses what each picture says. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới tự xưng là 歌手 và hát một câu. Cả khán phòng bịt tai.', 'Pigsy calls himself a 歌手 and sings a line. The whole hall covers its ears.'),
    rounds: [
      { line: lineOf('rv_s81_piano'), honest: false, words: ['钢琴'], no: V('Đây là cây đàn dây và ngôi nhà, đâu phải đàn piano trong phòng khách!', 'That is a stringed instrument and a house, not a piano in a living room!'), scene: () => show('rcqin', 1.4, .1, .95) },
      { line: lineOf('rv_s81_voice'), honest: true, words: ['歌声'], no: V('Nốt nhạc bay ra từ lớp học: 歌声 nói đúng!', 'Notes drift out of a classroom: 歌声 is true!'), scene: () => show('rcvoice', 1.4, .1, .95) },
      { line: lineOf('rv_s81_singer'), honest: true, words: ['歌手'], no: V('Người trẻ cầm mic, ai cũng thích: 歌手 nói đúng!', 'A young person with a microphone and fans: 歌手 is true!'), scene: () => show('rcsinger', 1.4, .1, .95) },
      { line: lineOf('rv_s81_qin'), honest: false, words: ['琴'], no: V('Đây là người hát, đâu phải tiếng đàn từ trên lầu!', 'That is somebody singing, not music from upstairs!'), scene: () => show('rcsinger', 1.4, .1, .95) },
    ],
  }))),
  rv_s81a_end: room({
    who: 'wukong', read: true, apart: true, next: 'rv_s81b_intro', watch: () => ROOM, card: () => wonCard(HALL_A, g),
    enter: () => { show('rcstage', -2.6, -3.8, .95); singer(-.1, -2.7, { r: .4, mood: 'cheer' }); pianist(1.8, -2.6, { r: -.5 }); place(4.9, .6); tomorrow(...HALL_A); sfx.win(); },
    say: V('Chương trình đã xếp xong, ghế cũng đúng chỗ. Vậy mà tiếng vỗ tay lại vang lên, chẳng có ai cả. Nghỉ ở đây hay đi tiếp?', 'The programme is set and the chair is in place. Then the applause comes again, and nobody is there. Rest here, or go on?'),
  }),
};

// ---- Chapter 81B: Live or recorded ---------------------------------------------------------------------------------------------------------
const FOUR_B: Row = {
  show: one(0, 'rcshow', 'Tấm áp phích ghi 8:00, có diễn viên: 晚上八点开始演出.', 'A poster says 8:00 and shows the players: 晚上八点开始演出.', .9),
  audience: one(1, 'rcaudience', 'Nhiều người ngồi vỗ tay: 观众们都在鼓掌.', 'Many people sit clapping: 观众们都在鼓掌.', .9),
  watch: one(2, 'rcwatch', 'Cả nhà ngồi trên ghế xem ti vi: 我们一起在家里观看比赛.', 'A family on the sofa before the television: 我们一起在家里观看比赛.', .9),
  great: one(3, 'rcgreat', 'Quả bóng bay vào lưới, đầy sao: 足球比赛非常精彩.', 'A ball flies at the net, stars all round: 足球比赛非常精彩.', .9),
};
const LINE_B = {
  show: V('今天晚上八点开始演出: BUỔI BIỂU DIỄN.', '今天晚上八点开始演出: the SHOW.'),
  audience: V('演出结束后，观众们都在鼓掌: KHÁN GIẢ.', '演出结束后，观众们都在鼓掌: the AUDIENCE.'),
  watch: V('昨晚我们一起在家里观看比赛: XEM.', '昨晚我们一起在家里观看比赛: to WATCH.'),
  great: V('昨晚的足球比赛非常精彩: ĐẶC SẮC.', '昨晚的足球比赛非常精彩: BRILLIANT.'),
  play: V('电视正在播放足球比赛: PHÁT hình.', '电视正在播放足球比赛: to BROADCAST.'),
  shout: V('妈妈在楼下喊我们回家吃饭: GỌI TO.', '妈妈在楼下喊我们回家吃饭: to CALL OUT.'),
  tai: V('公司新买了三台电脑: 台 đếm MÁY.', '公司新买了三台电脑: 台 counts MACHINES.'),
};
const CALLS_B: Call[] = [
  { need: 'watch', words: ['观看'], short: 'rv_s81_watch', full: 'rv_s81_watch_not', meant: LINE_B.watch },
  { need: 'show', words: ['演出'], short: 'rv_s81_show', full: 'rv_s81_show_not', meant: LINE_B.show },
  { need: 'great', words: ['精彩'], short: 'rv_s81_great', full: 'rv_s81_great_not', meant: LINE_B.great },
  { need: 'audience', words: ['观众'], short: 'rv_s81_audience', full: 'rv_s81_audience_not', meant: LINE_B.audience },
];
const BOOTH: Row = {
  play: one(0, 'rcplay', 'Ti vi có nút tam giác đang phát: 电视正在播放足球比赛.', 'A television with the play triangle on: 电视正在播放足球比赛.', .9),
  shout: one(1, 'rcshout', 'Mẹ đứng dưới cầu thang gọi to: 妈妈在楼下喊我们.', 'A mother calls up the stairs: 妈妈在楼下喊我们.', .9),
  spare: spare(2),
  tai: one(3, 'rctai', 'Ba cái máy tính đếm số 3: 买了三台电脑.', 'Three computers and the number 3: 买了三台电脑.', .9),
};
const BOOTH_CALLS: Call[] = [
  { need: 'shout', words: ['喊'], short: 'rv_s81_shout', full: 'rv_s81_shout_not', meant: LINE_B.shout },
  { need: 'tai', words: ['台'], short: 'rv_s81_tai', full: 'rv_s81_tai_not', meant: LINE_B.tai },
  { need: 'play', words: ['播放'], short: 'rv_s81_play', full: 'rv_s81_play_not', meant: LINE_B.play },
];

let turnB = 0;
const askB = (): void => { pianist(-3.6, .2, { r: .4, mood: turnB === 0 ? 'wave' : '' }); show((['rcplay', 'rcaudience', 'rcshout'] as const)[turnB] ?? 'rcshout', 3.6, -.3, .7); };
const doB = acts(pianist, () => turnB, ['rcplay', 'rcaudience', 'rcshout']);
const actB = (_: string[], right: boolean): void => { doB(right); if (right) turnB++; };
const ASKS_B: Errand[] = [
  { slots: [['这台电脑', '这台包子'], ['正在播放', '正在喝掉'], ['比赛', '汤']], want: ['这台电脑', '正在播放', '比赛'], about: ['台', '播放', '比赛'], line: lineOf('rv_s81_ask_play'), does: actB,
    say: V('Thầy đàn hỏi máy tính đang làm gì. Nói: CÁI MÁY TÍNH NÀY ĐANG PHÁT TRẬN ĐẤU.', 'The pianist asks what the computer is doing. Say: THIS COMPUTER IS PLAYING THE MATCH.'), said: V('Đúng! Giờ nói về khán giả.', 'Right! Now about the audience.'),
    gag: got => told(got.join(''), `${{ 这台电脑: 'Cái máy tính này', 这台包子: 'Cái bánh bao này' }[got[0]]} ${{ 正在播放: 'đang phát', 正在喝掉: 'đang uống hết' }[got[1]]} ${{ 比赛: 'trận đấu', 汤: 'bát canh' }[got[2]]}.`, `${{ 这台电脑: 'This computer', 这台包子: 'This bun' }[got[0]]} is ${{ 正在播放: 'playing', 正在喝掉: 'drinking up' }[got[1]]} ${{ 比赛: 'the match', 汤: 'the soup' }[got[2]]}.`, [
      V('Bát Giới cắm dây điện vào bánh bao. MÁY TÍNH là 电脑.', 'Pigsy plugs a cable into a bun. A COMPUTER is 电脑.'), V('Máy tính húp nước sùn sụt rồi tắt ngấm. PHÁT là 播放.', 'The computer slurps and dies. To PLAY is 播放.'), V('Màn hình hiện bát canh bốc khói. TRẬN ĐẤU là 比赛.', 'The screen shows a steaming soup. A MATCH is 比赛.')], got, ['这台电脑', '正在播放', '比赛']) },
  { slots: [['观众们', '椅子们'], ['正在观看', '正在吃掉'], ['精彩的演出', '精彩的面条']], want: ['观众们', '正在观看', '精彩的演出'], about: ['观众', '观看', '演出'], line: lineOf('rv_s81_ask_watch'), does: actB,
    say: V('Ghi vào sổ buổi diễn. Nói: KHÁN GIẢ ĐANG XEM BUỔI DIỄN ĐẶC SẮC.', 'Put it in the show log. Say: THE AUDIENCE ARE WATCHING A BRILLIANT SHOW.'), said: V('Đúng! Còn chuyện mẹ gọi về.', 'Right! Now about being called home.'),
    gag: got => told(got.join(''), `${{ 观众们: 'Khán giả', 椅子们: 'Các cái ghế' }[got[0]]} ${{ 正在观看: 'đang xem', 正在吃掉: 'đang ăn mất' }[got[1]]} ${{ 精彩的演出: 'buổi diễn đặc sắc', 精彩的面条: 'bát mì đặc sắc' }[got[2]]}.`, `${{ 观众们: 'The audience', 椅子们: 'The chairs' }[got[0]]} are ${{ 正在观看: 'watching', 正在吃掉: 'eating up' }[got[1]]} ${{ 精彩的演出: 'a brilliant show', 精彩的面条: 'brilliant noodles' }[got[2]]}.`, [
      V('Ghế trống vỗ tay cho nhau, kêu lạch cạch. KHÁN GIẢ là 观众.', 'The empty chairs clap one another, clattering. The AUDIENCE is 观众.'), V('Khán giả cắn luôn tấm màn. XEM là 观看.', 'The audience takes a bite of the curtain. To WATCH is 观看.'), V('Sợi mì nhảy múa trên sân khấu. BUỔI DIỄN là 演出.', 'Noodles dance on the stage. A SHOW is 演出.')], got, ['观众们', '正在观看', '精彩的演出']) },
  { slots: [['妈妈', '帽子'], ['在楼下喊', '在楼下飞'], ['我们', '鱼']], want: ['妈妈', '在楼下喊', '我们'], about: ['妈妈', '喊', '我们'], line: lineOf('rv_s81_ask_shout'), does: actB,
    say: V('Có tiếng gọi từ cuối hội trường. Nói: MẸ Ở DƯỚI LẦU GỌI CHÚNG TÔI.', 'A voice comes from the back of the hall. Say: MOM IS CALLING US FROM DOWNSTAIRS.'),
    gag: got => told(got.join(''), `${{ 妈妈: 'Mẹ', 帽子: 'Cái mũ' }[got[0]]} ${{ 在楼下喊: 'ở dưới lầu gọi', 在楼下飞: 'ở dưới lầu bay' }[got[1]]} ${{ 我们: 'chúng tôi', 鱼: 'con cá' }[got[2]]}.`, `${{ 妈妈: 'Mom', 帽子: 'The hat' }[got[0]]} ${{ 在楼下喊: 'calls from downstairs', 在楼下飞: 'flies downstairs' }[got[1]]} ${{ 我们: 'to us', 鱼: 'to the fish' }[got[2]]}.`, [
      V('Cái mũ há vành ra gọi, chẳng ai nghe. MẸ là 妈妈.', 'The hat opens its brim to call, and nobody hears. MOM is 妈妈.'), V('Ai đó bay vù qua cầu thang. GỌI TO là 喊.', 'Somebody whizzes past the stairs. To CALL OUT is 喊.'), V('Con cá trong chậu ngoi lên “dạ!”. CHÚNG TÔI là 我们.', 'The fish in the bowl surfaces and answers. US is 我们.')], got, ['妈妈', '在楼下喊', '我们']) },
];

type Gear = 'left' | 'call' | 'right';
const MACHINES: Spot<Gear>[] = [
  { k: 'left', x: -2.8, open: 'rcqgleft', full: 'rclgleft', is: V('Đây là máy bên trái.', 'This is the machine on the left.') },
  { k: 'call', x: 0, open: 'rcqgcall', full: 'rclgcall', is: V('Đây là cái loa gọi khán giả.', 'This is the horn for calling the audience.') },
  { k: 'right', x: 2.8, open: 'rcqgright', full: 'rclgright', is: V('Đây là máy bên phải.', 'This is the machine on the right.') },
];
const CUES: Told<Gear>[] = [
  { need: 'right', key: 'rv_s81_to_right', words: ['播放', '台'], meant: V('右边那台: máy bên PHẢI đang phát tiếng vỗ tay.', '右边那台: the one on the RIGHT is playing applause.'), said: V('Đúng: tiếng vỗ tay tắt. Giờ tới nhạc mở màn.', 'Right: the applause stops. Now for the opening music.') },
  { need: 'left', key: 'rv_s81_to_left', words: ['播放', '台'], meant: V('左边那台: máy bên TRÁI có nhạc buổi diễn.', '左边那台: the one on the LEFT has the music of the show.'), said: V('Đúng: nhạc đã lên. Còn gọi khán giả.', 'Right: the music is on. Now call the audience.') },
  { need: 'call', key: 'rv_s81_to_call', words: ['喊'], meant: V('请喊观众们: GỌI khán giả về chỗ.', '请喊观众们: CALL the audience back.'), said: V('', '') },
];

const TWO: Record<string, Step> = {
  rv_s81b_intro: room(halves(tell({
    who: 'villager', name: () => PIANIST, line: () => 'rv_s81_slow', next: 'rv_s81b_teach1', watch: ROOM,
    enter: () => { fresh(); show('rcstage', -2.6, -3.8, .95); singer(-.1, -2.6, { r: -.2 }); pianist(1.8, -2.6, { r: -.4, mood: 'wave' }); place(4.9, .7); },
    text: () => V('Sau tấm màn có hai cái máy giống hệt nhau. Một cái đang phát tiếng vỗ tay. Phải tìm đúng máy và cho dừng trước khi giới thiệu tiết mục sau. “别急，先让它停下来。”', 'Behind the curtain stand two machines that look just alike. One is playing applause. Find the right one and stop it before the next introduction. “别急，先让它停下来。”'),
  }))),
  rv_s81b_teach1: room(teach({
    who: 'sandy', next: 'rv_s81b_signs',
    list: [
      { ch: '出', word: '演出', say: V('出 là ra. 演 diễn + 出: BUỔI BIỂU DIỄN!', '出 is to come out. 演, to perform, + 出: a SHOW!'), does: alone('rcshow') },
      { ch: '众', word: '观众', say: V('Ba chữ 人 chồng lên nhau: 众, đông người. 观 xem + 众: KHÁN GIẢ!', 'Three 人 together: 众, a crowd. 观, to look, + 众: the AUDIENCE!'), does: alone('rcaudience') },
      { ch: '看', word: '观看', say: V('手 bàn tay che trên 目 mắt: 看, nhìn. 观 + 看: XEM!', 'A hand over an eye: 看, to look. 观 + 看: to WATCH!'), does: alone('rcwatch') },
      { ch: '彩', word: '精彩', only: PARTS.彩, say: V('采 hái có sẵn. Viết ba nét 彡 tia sáng: 彩, màu sắc. 精 tinh + 彩: ĐẶC SẮC!', 'The left part is there. Write the three strokes, 彡, like rays: 彩, colour. 精 + 彩: BRILLIANT!'), does: alone('rcgreat') },
    ],
    after: V('演出 là buổi diễn, 观众 là khán giả, 观看 là xem, 精彩 là đặc sắc.', 'A 演出 is a show, the 观众 is the audience, 观看 is to watch, and 精彩 is brilliant.'),
  })),
  rv_s81b_signs: room(impostor({
    who: 'sandy', words: ['演出', '观众', '观看', '精彩', '工资', '加班', '粗心'], next: 'rv_s81b_hear1',
    say: V('Người dán nhãn lại vội quá, mỗi lượt có một nhãn sai. Cái nào?', 'The labeller was in a hurry again, and each time one label is wrong. Which one?'),
    after: V('Nhãn đúng hết rồi. Giờ nghe nhé!', 'The labels are right. Now listen!'),
    rounds: [
      { said: V('Đúng! Nhiều người vỗ tay là 观众. Thêm lượt nữa.', 'Right! Many clapping people are the 观众. Once more.'), stands: [
        { hz: '演出', under: thing('rcshow', .9), no: V('Áp phích giờ diễn: 演出 đúng rồi.', 'A show-time poster: 演出 is right.'), words: ['演出'] },
        { hz: '加班', under: thing('rcaudience', .9), lies: true, truth: '观众', words: ['加班', '观众'] },
        { hz: '观看', under: thing('rcwatch', .9), no: V('Cả nhà xem ti vi: 观看 đúng rồi.', 'A family watching: 观看 is right.'), words: ['观看'] },
      ] },
      { said: V('Đúng! Cả nhà ngồi xem là 观看. Lượt cuối.', 'Right! A family watching is 观看. Last one.'), stands: [
        { hz: '观众', under: thing('rcaudience', .9), no: V('Người ngồi vỗ tay: 观众 đúng rồi.', 'People clapping: 观众 is right.'), words: ['观众'] },
        { hz: '精彩', under: thing('rcgreat', .9), no: V('Pha bóng đẹp đầy sao: 精彩 đúng rồi.', 'A fine shot with stars: 精彩 is right.'), words: ['精彩'] },
        { hz: '粗心', under: thing('rcwatch', .9), lies: true, truth: '观看', words: ['粗心', '观看'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '工资', under: thing('rcshow', .9), lies: true, truth: '演出', words: ['工资', '演出'] },
        { hz: '观众', under: thing('rcaudience', .9), no: V('Khán giả: 观众 đúng rồi.', 'The audience: 观众 is right.'), words: ['观众'] },
        { hz: '精彩', under: thing('rcgreat', .9), no: V('Trận đấu đẹp: 精彩 đúng rồi.', 'A fine match: 精彩 is right.'), words: ['精彩'] },
      ] },
    ],
  })),
  rv_s81b_hear1: room(heard(SINGER, hearFour({
    row: FOUR_B, calls: CALLS_B, next: 'rv_s81b_ink1', name: () => SINGER, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Cô ca sĩ kể về buổi diễn. Nghe rồi tới đúng hình!', 'The singer talks about the evening. Listen, and go to the right picture!'),
    after: V('Buổi diễn, khán giả, việc xem và lời khen: rõ cả!', 'The show, the audience, watching and praise, all clear!'),
  }))),
  rv_s81b_ink1: room(mend({
    who: 'tripitaka', words: ['演出', '观众', '观看', '精彩'], trace: true, hide: true, next: 'rv_s81b_teach2',
    get only() { return { 彩: PARTS.彩 }; },
    holes: [
      { hz: '演出', at: 1, caption: V('buổi diễn', 'a show'), line: '演出' },
      { hz: '观众', at: 1, caption: V('khán giả', 'the audience'), line: '观众' },
      { hz: '观看', at: 1, caption: V('xem', 'to watch'), line: '观看' },
      { hz: '精彩', at: 1, caption: V('đặc sắc', 'brilliant'), line: '精彩' },
    ],
    say: i => [V('Áp phích bị mưa làm nhòe! “BUỔI DIỄN”: chữ cuối, 出.', 'The rain has smudged the poster! “A SHOW”: the last character, 出.'), V('“KHÁN GIẢ”: chữ cuối, 众.', '“THE AUDIENCE”: the last character, 众.'), V('“XEM”: chữ cuối, 看.', '“TO WATCH”: the last character, 看.'), V('“ĐẶC SẮC”: chữ cuối, 彩.', '“BRILLIANT”: the last character, 彩.')][i],
    after: V('Áp phích đọc được rồi. Giờ tới phòng máy.', 'The poster can be read. Now for the machine room.'),
  })),
  rv_s81b_teach2: room(teach({
    who: 'tripitaka', next: 'rv_s81b_read',
    list: [
      { ch: '播', word: '播放', only: PARTS.播, say: V('扌 bàn tay và phần trên có sẵn. Viết 田 ở dưới: 播, gieo đi. 播 + 放: PHÁT hình, phát nhạc!', 'The hand and the top are there. Write 田 below: 播, to sow. 播 + 放: to PLAY or BROADCAST!'), does: alone('rcplay') },
      { ch: '喊', word: '喊', only: PARTS.喊, say: V('口 cái miệng có sẵn. Viết 咸 bên phải: 喊, hét to!', 'The mouth, 口, is there. Write 咸 on the right: 喊, to shout!'), does: alone('rcshout') },
      { ch: '台', word: '台', say: V('台 là cái bục, mà cũng đếm MÁY: 一台电脑.', '台 is a platform, and it also counts MACHINES: 一台电脑.'), does: alone('rctai') },
    ],
    after: V('播放 là phát, 喊 là gọi to, 台 để đếm máy.', '播放 is to play, 喊 is to call out, and 台 counts machines.'),
  })),
  rv_s81b_read: room(readTo({
    who: 'sandy', name: V('Giấy dán ở phòng máy', 'Notes in the machine room'), label: GO, button: HERE, words: ['播放', '喊', '台'], row: BOOTH, next: 'rv_s81b_hear2',
    say: V('Phòng máy dán ba tờ giấy. Đọc từng tờ: nó nói về hình nào?', 'Three notes are stuck up in the machine room. Read each one: which picture is it about?'),
    after: V('Máy, tiếng gọi, máy đếm: hiểu hết!', 'The player, the call and the count, all understood!'),
    notices: [
      { line: 'rv_s81_tai', words: ['台'], need: 'tai', meant: LINE_B.tai, said: V('Đúng: ba máy tính! Tờ tiếp theo.', 'Right: three computers! Next note.') },
      { line: 'rv_s81_play', words: ['播放'], need: 'play', meant: LINE_B.play, said: V('Đúng: ti vi đang phát! Còn một tờ.', 'Right: the television is playing! One left.') },
      { line: 'rv_s81_shout', words: ['喊'], need: 'shout', meant: LINE_B.shout, said: V('', '') },
    ],
  })),
  rv_s81b_hear2: room(heard(PIANIST, hearFour({
    row: BOOTH, calls: BOOTH_CALLS, next: 'rv_s81b_say', name: () => PIANIST, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Thầy đàn đọc to mấy tờ giấy. Nghe rồi tới đúng hình!', 'The pianist reads the notes aloud. Listen, and go to the right picture!'),
    after: V('Nghe là biết, chẳng cần đọc!', 'You know it by ear, with no need to read!'),
  }))),
  rv_s81b_say: room(counted(() => { turnB = 0; }, errands(beside(askB), {
    who: 'wukong', words: ['台', '电脑', '播放', '比赛', '观众', '观看', '演出', '妈妈', '喊', '我们'], whole: true, next: 'rv_s81b_ink2',
    after: V('Sổ buổi diễn ghi đủ ba dòng.', 'The show log has all three lines.'), rounds: ASKS_B,
  }))),
  rv_s81b_ink2: room(mend({
    who: 'tripitaka', words: ['播放', '喊', '台', '观众'], hide: true, next: 'rv_s81b_machines',
    get only() { return { 播: PARTS.播, 喊: PARTS.喊 }; },
    holes: [
      { hz: '播放', at: 0, caption: V('phát (hình, nhạc)', 'to play'), line: '播放' },
      { hz: '喊', at: 0, caption: V('gọi to', 'to call out'), line: '喊' },
      { hz: '台', at: 0, caption: V('cái (máy)', 'a machine (counted)'), line: '台' },
      { hz: '观众', at: 1, caption: V('khán giả', 'the audience'), line: '观众' },
    ],
    say: i => [V('Chép phiếu máy từ trí nhớ! “PHÁT”: chữ đầu, 播.', 'Copy the machine card from memory! “TO PLAY”: the first character, 播.'), V('“GỌI TO”: 喊.', '“TO CALL OUT”: 喊.'), V('“CÁI (máy)”: 台.', '“A MACHINE, counted”: 台.'), V('“KHÁN GIẢ”: chữ cuối, 众.', '“THE AUDIENCE”: the last character, 众.')][i],
    after: V('Phiếu máy xong rồi. Giờ tìm máy đang vỗ tay.', 'The card is done. Now find the machine that claps.'),
  })),
  rv_s81b_machines: room(heard(PIANIST, filling(MACHINES, CUES, {
    label: V('Nghe rồi chọn đúng máy', 'Listen and choose the machine'), words: ['播放', '台', '喊'], next: 'rv_s81b_pig', button: V('Chọn cái này', 'Choose this one'), slip: 'gbbow',
    say: V('Hai máy giống hệt nhau, ở giữa có cái loa. Nghe thầy đàn dặn!', 'The two machines look just alike, with a horn between them. Listen to the pianist!'),
    oops: V('Bát Giới bấm nhầm, loa rú lên inh ỏi. Nghe lại nhé.', 'Pigsy presses the wrong one and the hall howls. Listen again.'), after: V('Tiếng vỗ tay dừng, nhạc mở màn vang lên, khán giả về chỗ.', 'The applause stops, the music begins, and the audience is called back.'),
  }))),
  rv_s81b_pig: room(readable(lies({
    words: ['台', '观看', '播放', '精彩'], next: 'rv_s81b_end',
    say: V('Bát Giới đoán mỗi hình nói gì. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy guesses what each picture says. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới bảo hắn là 观众 của mọi nồi cơm. Ai cũng tin.', 'Pigsy says he is the 观众 of every pot of rice. Everybody believes it.'),
    rounds: [
      { line: lineOf('rv_s81_tai'), honest: true, words: ['台'], no: V('Ba cái máy tính đếm số 3: 三台电脑 nói đúng!', 'Three computers and the number 3: 三台电脑 is true!'), scene: () => show('rctai', 1.4, .1, .95) },
      { line: lineOf('rv_s81_watch'), honest: false, words: ['观看'], no: V('Đây là khán giả trong hội trường, đâu phải cả nhà xem ở nhà!', 'That is an audience in a hall, not a family watching at home!'), scene: () => show('rcaudience', 1.4, .1, .95) },
      { line: lineOf('rv_s81_play'), honest: false, words: ['播放'], no: V('Đây là mẹ gọi con, đâu có ti vi đang phát!', 'That is a mother calling, and no television is playing!'), scene: () => show('rcshout', 1.4, .1, .95) },
      { line: lineOf('rv_s81_great'), honest: true, words: ['精彩'], no: V('Pha bóng đẹp đầy sao: 比赛非常精彩 nói đúng!', 'A fine shot with stars: 比赛非常精彩 is true!'), scene: () => show('rcgreat', 1.4, .1, .95) },
    ],
  }))),
  rv_s81b_end: room({
    who: 'wukong', read: true, apart: true, next: 'rv_s81c_intro', watch: () => ROOM, card: () => wonCard(HALL_B, g),
    enter: () => { show('rcstage', -2.6, -3.8, .95); singer(-.1, -2.7, { r: .4, mood: 'cheer' }); pianist(1.8, -2.6, { r: -.5, mood: 'cheer' }); place(4.9, .6); tomorrow(...HALL_B); sfx.win(); },
    say: V('Tiếng vỗ tay đã dừng. Khán giả thật bắt đầu vào, ai cũng xì xào khen ngợi. Nghỉ ở đây hay đi tiếp?', 'The applause has stopped. A real audience comes in, all murmuring praise. Rest here, or go on?'),
  }),
};

// ---- Chapter 81C: Whose reaction -----------------------------------------------------------------------------------------------------------
const FOUR_C: Row = {
  moved: one(0, 'rcmoved', 'Cô ấy cầm lá thư, nước mắt rưng rưng: 听到这个好消息，她非常激动.', 'She holds a letter with tears in her eyes: 听到这个好消息，她非常激动.', .9),
  excite: one(1, 'rcexcite', 'Ba người nhảy cẫng dưới bảng tỉ số: 听到比赛赢了，大家都很兴奋.', 'Three people leap under the scoreboard: 听到比赛赢了，大家都很兴奋.', .9),
  spare: spare(2),
  fierce: one(3, 'rcfierce', 'Người khách nói chuyện giữa người bản địa: 他中文说得真厉害.', 'A visitor talks among the locals: 他中文说得真厉害.', .9),
};
const LINE_C = {
  moved: V('听到这个好消息，她非常激动: XÚC ĐỘNG.', '听到这个好消息，她非常激动: MOVED.'),
  excite: V('听到比赛赢了，大家都很兴奋: PHẤN KHÍCH.', '听到比赛赢了，大家都很兴奋: EXCITED.'),
  fierce: V('他中文说得真厉害: GIỎI ghê.', '他中文说得真厉害: AMAZING.'),
  bang: V('你做的蛋糕真棒: TUYỆT quá.', '你做的蛋糕真棒: GREAT.'),
  smug: V('他有点儿得意: hơi ĐẮC Ý.', '他有点儿得意: a bit PLEASED WITH HIMSELF.'),
  pride: V('爸爸妈妈都为你感到骄傲: TỰ HÀO.', '爸爸妈妈都为你感到骄傲: PROUD.'),
};
const CALLS_C: Call[] = [
  { need: 'excite', words: ['兴奋'], short: 'rv_s81_excite', full: 'rv_s81_excite_not', meant: LINE_C.excite },
  { need: 'fierce', words: ['厉害'], short: 'rv_s81_fierce', full: 'rv_s81_fierce_not', meant: LINE_C.fierce },
  { need: 'moved', words: ['激动'], short: 'rv_s81_moved', full: 'rv_s81_moved_not', meant: LINE_C.moved },
];
const PRAISE: Row = {
  bang: one(0, 'rcbang', 'Cái bánh và ngón tay cái giơ cao: 你做的蛋糕真棒.', 'A cake and a thumb held high: 你做的蛋糕真棒.', .9),
  smug: one(1, 'rcsmug', 'Cậu bé cầm bài 100 điểm, mặt vênh lên: 他有点儿得意.', 'A boy with a 100 on his paper and his nose in the air: 他有点儿得意.', .9),
  spare: spare(2),
  pride: one(3, 'rcpride', 'Bố mẹ nhìn con đeo huy chương, tim bay: 爸爸妈妈都为你感到骄傲.', 'Parents look at their child with a medal, hearts above: 爸爸妈妈都为你感到骄傲.', .9),
};
const PRAISE_CALLS: Call[] = [
  { need: 'pride', words: ['骄傲'], short: 'rv_s81_pride', full: 'rv_s81_pride_not', meant: LINE_C.pride },
  { need: 'bang', words: ['棒'], short: 'rv_s81_bang', full: 'rv_s81_bang_not', meant: LINE_C.bang },
  { need: 'smug', words: ['得意'], short: 'rv_s81_smug', full: 'rv_s81_smug_not', meant: LINE_C.smug },
];

let turnC = 0;
const askC = (): void => { singer(-3.6, .2, { r: .4, mood: turnC === 0 ? 'wave' : '' }); show((['rcmoved', 'rcexcite', 'rcpride'] as const)[turnC] ?? 'rcpride', 3.6, -.3, .7); };
const doC = acts(singer, () => turnC, ['rcmoved', 'rcexcite', 'rcpride']);
const actC = (_: string[], right: boolean): void => { doC(right); if (right) turnC++; };
const ASKS_C: Errand[] = [
  { slots: [['听到好消息', '听到坏面条'], ['她', '椅子'], ['非常激动', '非常好吃']], want: ['听到好消息', '她', '非常激动'], about: ['消息', '她', '激动'], line: lineOf('rv_s81_ask_moved'), does: actC,
    say: V('Thầy đàn hỏi cô ấy ra sao. Nói: NGHE TIN VUI, CÔ ẤY VÔ CÙNG XÚC ĐỘNG.', 'The pianist asks how she took it. Say: ON HEARING THE GOOD NEWS SHE WAS VERY MOVED.'), said: V('Đúng! Giờ tới cả hội trường.', 'Right! Now the whole hall.'),
    gag: got => told(got.join(''), `${{ 听到好消息: 'Nghe tin vui', 听到坏面条: 'Nghe bát mì hỏng' }[got[0]]}, ${{ 她: 'cô ấy', 椅子: 'cái ghế' }[got[1]]} ${{ 非常激动: 'vô cùng xúc động', 非常好吃: 'vô cùng ngon' }[got[2]]}.`, `${{ 听到好消息: 'Hearing good news', 听到坏面条: 'Hearing of bad noodles' }[got[0]]}, ${{ 她: 'she', 椅子: 'the chair' }[got[1]]} was ${{ 非常激动: 'very moved', 非常好吃: 'very tasty' }[got[2]]}.`, [
      V('Bát Giới nghe mì hỏng thì khóc thật sự. TIN là 消息.', 'Pigsy hears the noodles are off and weeps in earnest. NEWS is 消息.'), V('Cái ghế rung rinh, chẳng ai biết nó vui hay buồn. CÔ ẤY là 她.', 'The chair trembles, and nobody can tell if it is glad. SHE is 她.'), V('Cô ca sĩ bị cắn thử một miếng, la oai oái. XÚC ĐỘNG là 激动.', 'Somebody takes a bite of the singer, who yelps. MOVED is 激动.')], got, ['听到好消息', '她', '非常激动']) },
  { slots: [['看到比赛', '吃到比赛'], ['大家都', '桌子都'], ['很兴奋', '很咸']], want: ['看到比赛', '大家都', '很兴奋'], about: ['比赛', '大家', '兴奋'], line: lineOf('rv_s81_ask_excite'), does: actC,
    say: V('Ghi phản ứng của khán giả. Nói: NHÌN THẤY TRẬN ĐẤU, MỌI NGƯỜI ĐỀU PHẤN KHÍCH.', 'Note the audience’s reaction. Say: SEEING THE MATCH, EVERYBODY WAS EXCITED.'), said: V('Đúng! Còn chuyện bố mẹ tự hào.', 'Right! Now about proud parents.'),
    gag: got => told(got.join(''), `${{ 看到比赛: 'Nhìn thấy trận đấu', 吃到比赛: 'Ăn được trận đấu' }[got[0]]}, ${{ 大家都: 'mọi người đều', 桌子都: 'mấy cái bàn đều' }[got[1]]} ${{ 很兴奋: 'phấn khích', 很咸: 'mặn chát' }[got[2]]}.`, `${{ 看到比赛: 'Seeing the match', 吃到比赛: 'Tasting the match' }[got[0]]}, ${{ 大家都: 'everybody was', 桌子都: 'all the tables were' }[got[1]]} ${{ 很兴奋: 'excited', 很咸: 'very salty' }[got[2]]}.`, [
      V('Bát Giới nhai trận đấu, kêu “dai quá”. NHÌN THẤY là 看到.', 'Pigsy chews the match and complains it is tough. To SEE is 看到.'), V('Mấy cái bàn đứng lên vỗ chân. MỌI NGƯỜI là 大家.', 'The tables stand up and stamp. EVERYBODY is 大家.'), V('Cả hội trường lau miệng vì mặn. PHẤN KHÍCH là 兴奋.', 'The whole hall wipes its mouth of the salt. EXCITED is 兴奋.')], got, ['看到比赛', '大家都', '很兴奋']) },
  { slots: [['爸爸妈妈', '面条'], ['为你', '为鱼'], ['感到骄傲', '感到好吃']], want: ['爸爸妈妈', '为你', '感到骄傲'], about: ['爸爸', '你', '骄傲'], line: lineOf('rv_s81_ask_pride'), does: actC,
    say: V('Trên sổ lưu bút. Nói: BỐ MẸ TỰ HÀO VỀ CON.', 'For the guest book. Say: MOM AND DAD ARE PROUD OF YOU.'),
    gag: got => told(got.join(''), `${{ 爸爸妈妈: 'Bố mẹ', 面条: 'Sợi mì' }[got[0]]} ${{ 感到骄傲: 'tự hào', 感到好吃: 'thấy ngon miệng' }[got[2]]} ${{ 为你: 'về con', 为鱼: 'về con cá' }[got[1]]}.`, `${{ 爸爸妈妈: 'Mom and Dad', 面条: 'The noodle' }[got[0]]} ${{ 感到骄傲: 'are proud', 感到好吃: 'find it tasty' }[got[2]]} ${{ 为你: 'of you', 为鱼: 'of the fish' }[got[1]]}.`, [
      V('Sợi mì ngẩng cao đầu đầy tự hào rồi đứt đôi. BỐ MẸ là 爸爸妈妈.', 'A noodle holds its head high and snaps in two. MOM AND DAD are 爸爸妈妈.'), V('Con cá được treo huy chương, quẫy đuôi. BẠN là 你.', 'The fish gets a medal and flaps its tail. YOU is 你.'), V('Bát Giới nếm huy chương, gãy một cái răng. TỰ HÀO là 骄傲.', 'Pigsy tastes the medal and breaks a tooth. PROUD is 骄傲.')], got, ['爸爸妈妈', '为你', '感到骄傲']) },
];

type Feeling = 'pride' | 'moved' | 'smug' | 'bang';
const FEELINGS: Spot<Feeling>[] = [
  { k: 'smug', x: -4.2, open: 'rcqfsmug', full: 'rclfsmug', is: V('Đây là người đang soi gương, mặt vênh.', 'This is somebody admiring the mirror, nose in the air.') },
  { k: 'pride', x: -1.4, open: 'rcqfpride', full: 'rclfpride', is: V('Đây là bố mẹ nhìn con đeo huy chương.', 'This is parents looking at a child with a medal.') },
  { k: 'bang', x: 1.4, open: 'rcqfbang', full: 'rclfbang', is: V('Đây là người giơ ngón tay cái khen.', 'This is somebody giving a thumbs up.') },
  { k: 'moved', x: 4.2, open: 'rcqfmoved', full: 'rclfmoved', is: V('Đây là người rơi nước mắt.', 'This is somebody with tears.') },
];
const COMMENTS: Told<Feeling>[] = [
  { need: 'pride', key: 'rv_s81_to_pride', words: ['骄傲'], meant: V('我为她感到骄傲: TỰ HÀO về người khác.', '我为她感到骄傲: PROUD of somebody else.'), said: V('Đúng: tự hào về cô ấy. Lời tiếp theo.', 'Right: proud of her. Next comment.') },
  { need: 'moved', key: 'rv_s81_to_moved', words: ['激动'], meant: V('她太激动了: XÚC ĐỘNG đến rơi nước mắt.', '她太激动了: so MOVED.'), said: V('Đúng: xúc động. Còn hai lời.', 'Right: moved. Two left.') },
  { need: 'smug', key: 'rv_s81_to_smug', words: ['得意'], meant: V('多得意啊: ĐẮC Ý, khoe mình.', '多得意啊: so PLEASED WITH HIMSELF.'), said: V('Đúng: đắc ý. Lời cuối.', 'Right: pleased with himself. Last one.') },
  { need: 'bang', key: 'rv_s81_to_bang', words: ['棒'], meant: V('唱得太棒了: KHEN giỏi.', '唱得太棒了: PRAISE, great singing.'), said: V('', '') },
];

const THREE: Record<string, Step> = {
  rv_s81c_intro: room(halves(tell({
    who: 'villager', name: () => SINGER, line: () => 'rv_s81_feel', next: 'rv_s81c_teach1', watch: ROOM,
    enter: () => { fresh(); show('rcstage', -2.6, -3.8, .95); singer(-.1, -2.6, { r: -.2, mood: 'cheer' }); pianist(1.8, -2.6, { r: -.4 }); place(4.9, .7); },
    text: () => V('Tiết mục vừa dứt, hội trường ồn ào. Người thì khen, người thì rơi nước mắt, mỗi người một cảm xúc. “大家为什么这么激动？”', 'The number ends and the hall is loud. Some praise, some weep, each feeling something else. “大家为什么这么激动？”'),
  }))),
  rv_s81c_teach1: room(teach({
    who: 'sandy', next: 'rv_s81c_signs',
    list: [
      { ch: '激', word: '激动', only: PARTS.激, say: V('氵 nước và phần giữa có sẵn. Viết 攵 bên phải: 激, dâng trào. 激 + 动: XÚC ĐỘNG!', 'The water and the middle are there. Write 攵 on the right: 激, to surge. 激 + 动: MOVED!'), does: alone('rcmoved') },
      { ch: '奋', word: '兴奋', say: V('大 to trên 田 ruộng: 奋, hăng hái. 兴 + 奋: PHẤN KHÍCH!', '大 over 田: 奋, to rouse. 兴 + 奋: EXCITED!'), does: alone('rcexcite') },
      { ch: '害', word: '厉害', only: PARTS.害, say: V('Phần trên có sẵn. Viết 口 ở dưới: 害. 厉 + 害: GHÊ, GIỎI!', 'The top is there. Write 口 below: 害. 厉 + 害: AMAZING, or fierce!'), does: alone('rcfierce') },
    ],
    after: V('激动 là xúc động, 兴奋 là phấn khích, 厉害 là giỏi ghê.', '激动 is moved, 兴奋 is excited, and 厉害 is amazingly good.'),
  })),
  rv_s81c_signs: room(impostor({
    who: 'sandy', words: ['激动', '兴奋', '厉害', '工资', '加班', '粗心'], next: 'rv_s81c_hear1',
    say: V('Tấm bảng cảm xúc dán nhầm, mỗi lượt có một nhãn sai. Cái nào?', 'The board of feelings is mislabelled, and each time one label is wrong. Which one?'),
    after: V('Nhãn đúng hết rồi. Giờ nghe khán giả!', 'The labels are right. Now listen to the audience!'),
    rounds: [
      { said: V('Đúng! Nhảy cẫng lên là 兴奋. Thêm lượt nữa.', 'Right! Leaping about is 兴奋. Once more.'), stands: [
        { hz: '激动', under: thing('rcmoved', .9), no: V('Thư và nước mắt: 激动 đúng rồi.', 'A letter and tears: 激动 is right.'), words: ['激动'] },
        { hz: '加班', under: thing('rcexcite', .9), lies: true, truth: '兴奋', words: ['加班', '兴奋'] },
        { hz: '厉害', under: thing('rcfierce', .9), no: V('Nói giỏi giữa người bản địa: 厉害 đúng rồi.', 'Speaking well among the locals: 厉害 is right.'), words: ['厉害'] },
      ] },
      { said: V('Đúng! Nói giỏi ghê là 厉害. Lượt cuối.', 'Right! Speaking amazingly well is 厉害. Last one.'), stands: [
        { hz: '兴奋', under: thing('rcexcite', .9), no: V('Nhảy mừng: 兴奋 đúng rồi.', 'Leaping for joy: 兴奋 is right.'), words: ['兴奋'] },
        { hz: '粗心', under: thing('rcfierce', .9), lies: true, truth: '厉害', words: ['粗心', '厉害'] },
        { hz: '激动', under: thing('rcmoved', .9), no: V('Rưng rưng: 激动 đúng rồi.', 'Misty-eyed: 激动 is right.'), words: ['激动'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '工资', under: thing('rcmoved', .9), lies: true, truth: '激动', words: ['工资', '激动'] },
        { hz: '兴奋', under: thing('rcexcite', .9), no: V('Mừng thắng trận: 兴奋 đúng rồi.', 'Glad of the win: 兴奋 is right.'), words: ['兴奋'] },
        { hz: '厉害', under: thing('rcfierce', .9), no: V('Giỏi ghê: 厉害 đúng rồi.', 'Amazing: 厉害 is right.'), words: ['厉害'] },
      ] },
    ],
  })),
  rv_s81c_hear1: room(heard(PIANIST, hearFour({
    row: FOUR_C, calls: CALLS_C, next: 'rv_s81c_ink1', name: () => PIANIST, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Thầy đàn thuật lại chuyện của khán giả. Nghe rồi tới đúng hình!', 'The pianist retells what the audience felt. Listen, and go to the right picture!'),
    after: V('Xúc động, phấn khích, giỏi ghê: nghe ra hết!', 'Moved, excited, amazing: you hear them all!'),
  }))),
  rv_s81c_ink1: room(mend({
    who: 'tripitaka', words: ['激动', '兴奋', '厉害'], trace: true, hide: true, next: 'rv_s81c_teach2',
    get only() { return { 激: PARTS.激 }; },
    holes: [
      { hz: '激动', at: 0, caption: V('xúc động', 'moved'), line: '激动' },
      { hz: '兴奋', at: 1, caption: V('phấn khích', 'excited'), line: '兴奋' },
      { hz: '厉害', at: 0, caption: V('giỏi ghê', 'amazing'), line: '厉害' },
    ],
    say: i => [V('Sổ lưu bút bị nhòe! “XÚC ĐỘNG”: chữ đầu, 激.', 'The guest book is smudged! “MOVED”: the first character, 激.'), V('“PHẤN KHÍCH”: chữ cuối, 奋.', '“EXCITED”: the last character, 奋.'), V('“GIỎI GHÊ”: chữ đầu, 厉.', '“AMAZING”: the first character, 厉.')][i],
    after: V('Ba cảm xúc đã ghi rõ. Giờ tới lời khen và niềm kiêu hãnh.', 'Three feelings are written out. Now for praise and pride.'),
  })),
  rv_s81c_teach2: room(teach({
    who: 'tripitaka', next: 'rv_s81c_read',
    list: [
      { ch: '棒', word: '棒', only: PARTS.棒, say: V('木 cây gỗ có sẵn. Viết 奉 bên phải: 棒, cái gậy, mà cũng là TUYỆT VỜI!', 'The wood, 木, is there. Write 奉 on the right: 棒, a club, and also GREAT!'), does: alone('rcbang') },
      { ch: '意', word: '得意', only: PARTS.意, say: V('立 và 日 có sẵn. Viết 心 trái tim ở dưới: 意. 得 được + 意: ĐẮC Ý!', 'The top is there. Write 心, the heart, below: 意. 得, to get, + 意: PLEASED WITH YOURSELF!'), does: alone('rcsmug') },
      { ch: '骄', word: '骄傲', only: [3, 4, 5, 6, 7, 8], say: V('马 con ngựa có sẵn. Viết 乔 bên phải: 骄, ngựa ngẩng cao. 骄 + 傲: TỰ HÀO, kiêu ngạo!', 'The horse, 马, is there. Write 乔 on the right: 骄, a horse with its head high. 骄 + 傲: PROUD!'), does: alone('rcpride') },
    ],
    after: V('棒 là giỏi, 得意 là hài lòng về mình, 骄傲 là tự hào (hoặc kiêu ngạo).', '棒 is great, 得意 is pleased with yourself, and 骄傲 is proud (or arrogant).'),
  })),
  rv_s81c_read: room(readTo({
    who: 'sandy', name: V('Sổ lưu bút', 'The guest book'), label: GO, button: HERE, words: ['棒', '得意', '骄傲'], row: PRAISE, next: 'rv_s81c_hear2',
    say: V('Sổ lưu bút có ba dòng. Đọc từng dòng: nó nói về hình nào?', 'The guest book has three lines. Read each one: which picture is it about?'),
    after: V('Khen, đắc ý, tự hào: ba kiểu vui khác nhau!', 'Praise, smugness and pride: three kinds of joy!'),
    notices: [
      { line: 'rv_s81_smug', words: ['得意'], need: 'smug', meant: LINE_C.smug, said: V('Đúng: cậu bé đắc ý! Dòng tiếp theo.', 'Right: the boy is pleased with himself! Next line.') },
      { line: 'rv_s81_pride', words: ['骄傲'], need: 'pride', meant: LINE_C.pride, said: V('Đúng: bố mẹ tự hào! Còn một dòng.', 'Right: the parents are proud! One left.') },
      { line: 'rv_s81_bang', words: ['棒'], need: 'bang', meant: LINE_C.bang, said: V('', '') },
    ],
  })),
  rv_s81c_hear2: room(heard(SINGER, hearFour({
    row: PRAISE, calls: PRAISE_CALLS, next: 'rv_s81c_say', name: () => SINGER, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Cô ca sĩ đọc to sổ lưu bút. Nghe rồi tới đúng hình!', 'The singer reads the guest book aloud. Listen, and go to the right picture!'),
    after: V('Ba dòng khen đều nghe ra cả!', 'All three lines come through by ear!'),
  }))),
  rv_s81c_say: room(counted(() => { turnC = 0; }, errands(beside(askC), {
    who: 'wukong', words: ['消息', '她', '激动', '比赛', '大家', '兴奋', '爸爸', '你', '骄傲'], whole: true, next: 'rv_s81c_ink2',
    after: V('Ba câu cảm xúc, ai cũng gật đầu.', 'Three sentences of feeling, and everybody nods.'), rounds: ASKS_C,
  }))),
  rv_s81c_ink2: room(mend({
    who: 'tripitaka', words: ['棒', '得意', '骄傲', '厉害'], hide: true, next: 'rv_s81c_comments',
    get only() { return { 棒: PARTS.棒, 意: PARTS.意, 骄: [3, 4, 5, 6, 7, 8] }; },
    holes: [
      { hz: '棒', at: 0, caption: V('tuyệt vời', 'great'), line: '棒' },
      { hz: '得意', at: 1, caption: V('đắc ý', 'pleased with yourself'), line: '得意' },
      { hz: '骄傲', at: 0, caption: V('tự hào', 'proud'), line: '骄傲' },
      { hz: '厉害', at: 1, caption: V('giỏi ghê', 'amazing'), line: '厉害' },
    ],
    say: i => [V('Viết lại tấm thiệp từ trí nhớ! “TUYỆT VỜI”: 棒.', 'Write the card again from memory! “GREAT”: 棒.'), V('“ĐẮC Ý”: chữ cuối, 意.', '“PLEASED WITH YOURSELF”: the last character, 意.'), V('“TỰ HÀO”: chữ đầu, 骄.', '“PROUD”: the first character, 骄.'), V('“GIỎI GHÊ”: chữ cuối, 害.', '“AMAZING”: the last character, 害.')][i],
    after: V('Tấm thiệp xong rồi. Giờ ghép từng lời với đúng người.', 'The card is done. Now match each comment to its owner.'),
  })),
  rv_s81c_comments: room(heard(PIANIST, filling(FEELINGS, COMMENTS, {
    label: V('Lời này là cảm xúc nào?', 'Which feeling is this?'), words: ['骄傲', '激动', '得意', '棒'], next: 'rv_s81c_pig', button: V('Lời của người này', 'This one said it'), slip: 'gbbow',
    say: V('Bốn người trong hội trường. Nghe lời bình rồi tìm đúng người!', 'Four people in the hall. Listen to the comment and find who said it!'),
    oops: V('Bát Giới đưa nhầm khăn giấy cho người đang vênh mặt. Nghe lại nhé.', 'Pigsy hands a tissue to the one with the nose in the air. Listen again.'), after: V('Lời bình nào cũng tìm đúng chủ!', 'Every comment has found its owner!'),
  }))),
  rv_s81c_pig: room(readable(lies({
    words: ['骄傲', '激动', '得意', '棒'], next: 'rv_s81c_film',
    say: V('Bát Giới đoán mỗi hình nói gì. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy guesses what each picture says. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới bảo hắn rất 得意 vì đoán đúng nửa số câu.', 'Pigsy is very 得意: half his guesses were right.'),
    rounds: [
      { line: lineOf('rv_s81_pride'), honest: true, words: ['骄傲'], no: V('Bố mẹ nhìn con đeo huy chương: 为你感到骄傲 nói đúng!', 'Parents with a child and a medal: 为你感到骄傲 is true!'), scene: () => show('rcpride', 1.4, .1, .95) },
      { line: lineOf('rv_s81_moved'), honest: true, words: ['激动'], no: V('Lá thư và nước mắt: 非常激动 nói đúng!', 'A letter and tears: 非常激动 is true!'), scene: () => show('rcmoved', 1.4, .1, .95) },
      { line: lineOf('rv_s81_smug'), honest: false, words: ['得意'], no: V('Đây là ba người nhảy mừng, đâu phải bài thi của một cậu bé!', 'Those are three people leaping, not one boy’s exam paper!'), scene: () => show('rcexcite', 1.4, .1, .95) },
      { line: lineOf('rv_s81_bang'), honest: false, words: ['棒'], no: V('Đây là chuyện nói tiếng Trung, đâu phải cái bánh!', 'That is about speaking Chinese, not a cake!'), scene: () => show('rcfierce', 1.4, .1, .95) },
    ],
  }))),
  rv_s81c_film: room(halves(tell({
    who: 'villager', name: () => PIANIST, line: () => 'rv_s81_wire', next: 'rv_s81c_end', watch: ROOM,
    enter: () => { fresh(); show('rcwire', -2.6, -3.8, .95); show('rcstage', 2.6, -3.8, .95); pianist(-.6, -2.6, { r: .5, mood: 'wave' }); singer(1.2, -2.6, { r: -.3 }); place(4.9, .7); },
    text: () => V('Thầy đàn chỉ xuống tấm màn: có một sợi dây chạy ra khỏi hội trường, sang phòng bên cạnh. “快看，台下面有一根线！”', 'The pianist points under the curtain: a wire runs out of the hall into the next room. “快看，台下面有一根线！”'),
  }))),
  rv_s81c_end: room({
    who: 'wukong', read: true, apart: true, next: 'rv_s82a_intro', watch: () => ROOM, card: () => wonCard(HALL_C, g),
    buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('rv_s81a_intro') }],
    enter: () => { show('rcwire', -2.6, -3.8, .95); singer(-.9, -2.7, { r: .2 }); stagehand(.7, -2.7, { r: -.1, mood: 'wave' }); pianist(2.3, -2.6, { r: -.3 }); place(4.9, .6); tomorrow(...HALL_C); sfx.win(); later(.6, () => say(lineOf('rv_s81_sorry'))); },
    say: V('Sợi dây dẫn tới một vở kịch ở phòng bên. Anh hậu đài tưởng hội trường này cũng thuộc sân khấu: 对不起，我以为这儿也是舞台的一部分. Chơi lại chặng này, hay nghỉ ở đây?', 'The wire carries cues from the play next door. A stagehand thought this hall was still part of the set: 对不起，我以为这儿也是舞台的一部分. Play this stage again, or rest here?'),
  }),
};

for (const [steps, from] of [[ONE, 'rv_s81a_intro'], [TWO, 'rv_s81b_intro'], [THREE, 'rv_s81c_intro']] as const) onMeadow(steps, from, V('Tiếng vỗ tay trong hội trường trống', 'Applause in an empty hall'));
