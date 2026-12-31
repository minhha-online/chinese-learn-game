// One Second After (design/stage-53-plan.md): Stage 53, the last of Land 3 (HSK 3).
// Chapter 53A lets everybody choose a place, in the frame or out of it. Chapter 53B puts the camera down, so that nobody has to stay out.
// Chapter 53C takes a stiff first picture, waits one more second for the real one, and sends the letter back to the morning when it all began.
import { say, sfx } from '../audio';
import { lineOf } from '../content/content';
import type { Both } from '../game/types';
import { PARTS, wonCard } from '../play/cards';
import { mend } from '../play/mend';
import { order as errands, type Errand } from '../play/order';
import { V, g, paint, q, save, solved, store, to, type Step, type Target } from '../play/play';
import { clearCloth, type Guest, type Thing } from '../world/picnic';
import { burst } from '../world/scene';
import { fresh, impostor, lies, poof, show, teach } from './feast';
import { counted, one, readTo, told } from './journey';
import { at, beside, readable } from './lost';
import { hour, later, onMeadow, place, put, tell, tomorrow } from './picnic';
import { halves } from './school';
import { itsName } from './name';
import { ROOM, its, shine, thing } from './shop';
import { FOUR, hearFour, type Call, type Row } from './stop';

/** The new words of the three chapters (17 HSK 3 entries). */
export const WELL_A = ['起', '该', '应该', '最好', '当然', '一定', '愿意'];
export const WELL_B = ['为', '为了', '主要', '重要', '中', '子', '咱们'];
export const WELL_C = ['一块儿', '终于', '最后'];

const LIN = V('Cô Lâm', 'Teacher Lin'), SOMEBODY = V('Giọng ai đó', 'Somebody’s voice');
const GOLD = [0xffc23a, 0xfff1cf, 0xff8a2a], GREY = [0x8f8aa8, 0xffffff];

/** Everybody by the well fits into this. */
const SQUARE = ROOM;
/** On the square by the well, in the evening light or at another hour. */
const yard = (s: Step, when = .3): Step => { const { enter } = s; return at('portrait')(Object.assign(s, { enter: () => { hour(when); enter?.(); } })); };
const lin = (x: number, z: number, more: Partial<Guest> = {}): void => put('lin', x, z, more);
const it = (x: number, z: number, more: Partial<Guest> = {}): void => put('eater', x, z, { wears: 'new', ...more });
const ferryman = (x: number, z: number, more: Partial<Guest> = {}): void => put('villager', x, z, more);
/** Shows one thing alone while a character is taught. */
const alone = (what: Thing, size = 1.1) => (): void => { clearCloth(); show(what, 0, -2, size); shine(); };

/** Something to find out by trying, with no word at stake: only the right thing at the right time goes on, and every other answers in its own way. */
interface Trial { id: string; x: number; z?: number; /** How high its arrow hangs. */ y?: number; button: Both; /** Is this what helps now? */ right: () => boolean; act: () => Both | null }
const tryOut = (o: { next: string; line: string; name: Both; label: Both; say: Both; after: Both; lay: () => void; start: () => void; /** Where Wukong stands at first, so that he hides nothing. */ from?: number; trials: Trial[] }): Step => ({
  who: 'villager', name: () => o.name, label: o.label, next: o.next, clauses: true, max: 4, apart: true, watch: () => FOUR, at: () => ({ x: 0, z: 1 }), line: lineOf(o.line), say: o.say, after: o.after,
  enter: () => { place(o.from ?? -1.6, 5.2); q.look = 0; o.start(); clearCloth(); o.lay(); },
  go: () => o.trials.map((t): Target => ({ x: t.x, z: t.z ?? 1.4, reach: .95, y: t.y ?? 3.6, id: t.id, button: t.button, poor: !t.right(), act: () => {
    const good = t.right(), told = t.act();
    if (!told) { clearCloth(); o.lay(); burst(t.x, 1.8, .4, 44, GOLD, 6); solved(lineOf(o.line)); return; }
    if (good) sfx.tap(); else sfx.thud(); burst(t.x, 1.6, .4, 18, good ? GOLD : GREY); clearCloth(); o.lay(); q.msg = told; paint();
  } })),
});
/** The three sentences of a chapter: what stands beside Lin, and what comes of a right and of a wrong one. */
const scenes = (turn: () => number, up: () => void, good: Thing[], bad: Thing[]) => ({
  ask: (): void => { lin(-3.5, .2, { r: .4, mood: turn() === 0 ? 'wave' : '' }); show(good[Math.min(turn(), 2)], 3.6, -.3, .75); },
  act: (_: string[], right: boolean): void => { clearCloth(); if (right) lin(-1.5, .3, { r: .4, mood: 'cheer' }); else put('pigsy', -1.4, .3, { r: .3, mood: 'angry' }); show((right ? good : bad)[turn()], 1.3, 0, .92); poof(right); if (right) up(); },
});

// ---- Chapter 53A: A place by choice ---------------------------------------------------------------------------------------------------------
const PLANS: Row = {
  home: one(0, 'gwhome', 'Trời tối, nhà đã lên đèn: 该回家了.', 'It grows dark, and the lamp is lit at home: 该回家了.', .92),
  wait: one(1, 'gwawait', 'Hai người ngồi chờ, còn thiếu một: 应该等她.', 'Two wait on a bench, and one is missing: 应该等她.', .92),
  rise: one(2, 'gwrise', 'Mặt trời vừa mọc đã vươn vai: 早起.', 'Out of bed with the sun: 早起.', .92),
  now: one(3, 'gwnow', 'Xe sắp chạy, mũi tên chỉ đi ngay: 最好现在去.', 'The bus is about to go, and the arrow says now: 最好现在去.', .92),
};
const PLAN_SAID = {
  rise: V('Câu này là 明天要早起: mai phải DẬY sớm.', 'It says 明天要早起: tomorrow we have to GET UP early.'), home: V('Câu này là 该回家了: ĐẾN LÚC về nhà rồi.', 'It says 该回家了: we OUGHT TO go home now.'),
  wait: V('Câu này là 我们应该等她: chúng ta NÊN chờ cô ấy.', 'It says 我们应该等她: we SHOULD wait for her.'), now: V('Câu này là 最好现在去: TỐT NHẤT là đi ngay.', 'It says 最好现在去: we HAD BETTER go now.'),
};
const PLAN_CALLS: Call[] = [
  { need: 'wait', words: ['应该'], short: 'l3s53_wait', full: 'l3s53_wait_not', meant: PLAN_SAID.wait },
  { need: 'rise', words: ['起'], short: 'l3s53_rise', full: 'l3s53_rise_not', meant: PLAN_SAID.rise },
  { need: 'now', words: ['最好'], short: 'l3s53_now', full: 'l3s53_now_not', meant: PLAN_SAID.now },
  { need: 'home', words: ['该'], short: 'l3s53_home', full: 'l3s53_home_not', meant: PLAN_SAID.home },
];
const YESES: Row = {
  willing: one(0, 'gwwilling', 'Chìa tấm vé ra, chờ câu trả lời: 你愿意来吗？', 'A ticket held out, and a wait for the answer: 你愿意来吗？', .92),
  sure: one(1, 'gwsure', 'Giơ ngón cái, gật liền: 当然可以.', 'A thumb goes up at once: 当然可以.', .95),
  shake: one(2, 'gwshake', 'Đây là người đang từ chối. Không ai nhắc tới người này.', 'This is somebody who says no. Nobody spoke of them.', .95),
  promise: one(3, 'gwpromise', 'Khoanh ngày trên lịch, tay đặt lên tim: 我一定来.', 'A day with a ring round it, and a hand on the heart: 我一定来.', .92),
};
const YES_CALLS: Call[] = [
  { need: 'promise', words: ['一定'], short: 'l3s53_promise', full: 'l3s53_promise_not', meant: V('我一定来: mình NHẤT ĐỊNH tới.', '我一定来: I will DEFINITELY come.') },
  { need: 'willing', words: ['愿意'], short: 'l3s53_willing', full: 'l3s53_willing_not', meant: V('你愿意来吗: bạn có SẴN LÒNG tới không.', '你愿意来吗: are you WILLING to come.') },
  { need: 'sure', words: ['当然'], short: 'l3s53_sure', full: 'l3s53_sure_not', meant: V('当然可以: TẤT NHIÊN là được.', '当然可以: OF COURSE you can.') },
];

/** Who has a place already: nobody, Lin, the ferryman too, the Word-Eater too, and Wukong. Where the player chose to be is kept in the save, and either way leads on. */
const PLACE = 'my_place';
let placed = 0;
const WISHES = ['gwwisha', 'gwwishb', 'gwwishc', 'gwwishyou'] as const, FITS = ['in', 'lamp', 'button'] as const;
const NO_ROOM = [
  V('“Không, không! 我愿意照相: mình MUỐN đứng trong ảnh cơ!” Cô Lâm nhảy ngay ra khỏi chỗ đó.', '“No, no! 我愿意照相: I do WANT to be in the picture!” Lin hops straight out again.'),
  V('Bác lái đò lắc đầu, nhìn về phía cái đèn: 我想拿灯. Muốn cầm đèn thì đứng đâu?', 'The ferryman shakes his head, and looks at the lamp: 我想拿灯. Where would he stand to hold it?'),
  V('我来拍照: nó xin được bấm máy mà! Chỗ này đâu có nút nào để bấm.', '我来拍照: it has asked to press the button! There is nothing to press here.'),
];
/** Where somebody was led by mistake. */
const LED: Record<typeof FITS[number], Both> = { in: V('Đứng giữa khung hình à?', 'In the middle of the frame?'), lamp: V('Đứng cạnh cái đèn à?', 'Beside the lamp?'), button: V('Đứng sau máy ảnh à?', 'Behind the camera?') };
const NOW_IN = [
  V('Cô Lâm đứng vào ảnh, cười thật tươi. Tới lượt bác lái đò: bác muốn gì?', 'Lin steps into the picture with a big smile. Now the ferryman: what would he like?'), V('Bác lái đò giơ đèn lên, ai cũng sáng bừng. Bác đứng ngoài khung, và rất vui! Còn ai nữa?', 'The ferryman lifts the lamp, and every face lights up. He stands outside the frame, and is happy there! Who is next?'),
  V('Nó đứng sau máy ảnh, ngón tay đặt sẵn. Rồi nó nhìn chỗ trống bên cạnh An... Còn bạn, 你呢？ Chọn chỗ nào cũng được!', 'It stands behind the camera, one claw at the ready. Then it looks at the empty place beside An... And you, 你呢？ Any place will do!'),
];
const goesTo = (id: typeof FITS[number], x: number, button: Both): Trial => ({ id, x, z: 1.9, y: 2.1, button, right: () => placed === 3 || FITS[placed] === id, act: () => {
  if (placed === 3) { placed = 4; save.at[PLACE] = id; store(); return null; }
  if (FITS[placed] !== id) { const [a, b] = [LED[id], NO_ROOM[placed]]; return V(`${a.vi} ${b.vi}`, `${a.en} ${b.en}`); }
  return NOW_IN[placed++];
} });
const placesStep = (): Step => tryOut({
  next: 'l3s53a_teach2', line: 'l3s53_places', name: LIN, label: V('Ai muốn đứng ở đâu?', 'Who would like to be where?'),
  say: V('Mỗi người có một ý. Đọc điều ước trên bong bóng, rồi đưa người ấy tới đúng chỗ. Không muốn vào ảnh cũng không sao!', 'Everybody has a wish of their own. Read it in the bubble, and lead them to the right place. Not to be in the picture is fine, too!'),
  after: V('Ai cũng ở đúng chỗ mình muốn, kể cả bạn. Đứng trong hay ngoài khung, vẫn là một nhóm!', 'Everybody is where they want to be, and so are you. In the frame or out of it, you all belong together!'),
  start: () => { placed = 0; delete save.at[PLACE]; }, from: 4.35,
  lay: () => {
    show('gwframe', 0, -4.6, .85); if (placed < 4) show(WISHES[placed], 0, -3.3, 1.25); show('gwspot', -2.6, .1, .8); show('gwlamp', -.87, .1, .8); show('gwcamera', .87, .1, .8); show('gwask', 2.6, .1, .75);
    if (placed) lin(-2.5, -3.4, { r: .1, mood: 'cheer' }); else lin(-4.5, -1.3, { r: .5, mood: 'wave' });
    if (placed === 1) ferryman(-4.5, -1.3, { r: .5, mood: 'wave' }); if (placed > 1) ferryman(-4.5, -2.2, { r: .4, mood: 'cheer' });
    if (placed === 2) it(4.5, -3, { r: -.5, mood: 'wave' }); if (placed > 2) it(4.5, -3, { r: -.5, mood: placed === 4 ? 'cheer' : 'sad' });
    put('an', 4.5, -1.3, { r: -.5, mood: placed === 4 ? 'cheer' : '' });
  },
  trials: [
    goesTo('in', -2.9, V('Đứng vào ảnh', 'Into the picture')), goesTo('lamp', -.98, V('Cầm đèn', 'Hold the lamp')), goesTo('button', .98, V('Bấm máy', 'Press the button')),
    { id: 'again', x: 2.9, z: 1.9, y: 2.1, button: V('Hỏi lại cho chắc', 'Ask once more'), right: () => false, act: () => [V('我愿意照相: 愿意 là SẴN LÒNG, muốn làm. Cô Lâm muốn được chụp.', '我愿意照相: 愿意 is to be WILLING. Lin would like to be in the picture.'), V('我想拿灯: 拿 cầm + 灯 đèn. Bác muốn cầm đèn.', '我想拿灯: 拿 to hold + 灯 a lamp. He would like to hold the light.'), V('我来拍照: để tôi chụp cho! 拍照 là chụp ảnh.', '我来拍照: let me take it! 拍照 is to take a picture.'), V('你呢: còn BẠN thì sao? Không có câu trả lời sai đâu!', '你呢: and YOU? There is no wrong answer!')][Math.min(placed, 3)] },
  ],
});

let turnA = 0;
const A = scenes(() => turnA, () => { turnA++; }, ['gwawait', 'gwpromise', 'gwwilling'], ['gwsolo', 'gwshake', 'gwshake']);
const PLAN_ASKS: Errand[] = [
  { slots: [['他们', '我们'], ['不想', '应该'], ['看她', '等她']], want: ['我们', '应该', '等她'], about: ['我们', '应该', '等'], line: lineOf('l3s53_wait'), does: A.act,
    say: V('An chưa tới, mà ai cũng muốn chụp ngay. Nhắc mọi người: CHÚNG TA NÊN CHỜ CÔ ẤY!', 'An is not here yet, and everybody wants to start. Remind them: WE SHOULD WAIT FOR HER!'), said: V('Mọi người ngồi xuống ghế. An chạy tới, thở hổn hển! Rồi có người hỏi: mai bạn tới không?', 'They all sit down again. And there comes An, out of breath! Then somebody asks: will you be here tomorrow?'),
    gag: got => told(got.join(''), `${{ 他们: 'Họ', 我们: 'Chúng ta' }[got[0]]} ${{ 不想: 'không muốn', 应该: 'nên' }[got[1]]} ${{ 看她: 'nhìn', 等她: 'chờ' }[got[2]]} cô ấy.`, `${{ 他们: 'They', 我们: 'We' }[got[0]]} ${{ 不想: 'don’t want to', 应该: 'should' }[got[1]]} ${{ 看她: 'look at', 等她: 'wait for' }[got[2]]} her.`, [
      V('Cả nhóm nhìn nhau: thế còn mình thì khỏi chờ à? CHÚNG TA là 我们.', 'They look at each other: so we need not wait? WE is 我们.'), V('Từ xa có tiếng An hét: “Này, tớ nghe thấy đấy!” NÊN là 应该.', 'An shouts from far away: “I heard that!” SHOULD is 应该.'), V('Ai cũng nhìn chằm chằm vào con đường trống. CHỜ là 等.', 'Everybody stares at the empty road. To WAIT is 等.')], got, ['我们', '应该', '等她']) },
  { slots: [['他', '我'], ['不', '一定'], ['走', '来']], want: ['我', '一定', '来'], about: ['我', '一定', '来'], line: lineOf('l3s53_promise'), does: A.act,
    say: V('Trả lời cho thật chắc chắn: MÌNH NHẤT ĐỊNH TỚI!', 'Give your word: I WILL DEFINITELY COME!'), said: V('Ngày mai được khoanh đỏ trên lịch! Còn một người đứng nép sau giếng, chưa ai hỏi.', 'Tomorrow gets a red ring on the calendar! But one more stands behind the well, and nobody has asked them.'),
    gag: got => told(got.join(''), `${{ 他: 'Anh ấy', 我: 'Mình' }[got[0]]} ${{ 不: 'không', 一定: 'nhất định' }[got[1]]} ${{ 走: 'đi', 来: 'tới' }[got[2]]}.`, `${{ 他: 'He', 我: 'I' }[got[0]]} ${got[1] === '不' ? `${got[0] === '他' ? 'is' : 'am'} not ${{ 走: 'leaving', 来: 'coming' }[got[2]]}` : `will definitely ${{ 走: 'leave', 来: 'come' }[got[2]]}`}.`, [
      V('Mọi người ngó quanh tìm anh ấy. Hứa cho mình thì nói 我.', 'They look around for him. To give your own word, say 我.'), V('Cả nhóm xị mặt xuống. NHẤT ĐỊNH là 一定!', 'Every face falls. DEFINITELY is 一定!'), V('Bát Giới xách hộ hành lý ra tận xe. TỚI là 来.', 'Pigsy has already carried your bags to the bus. To COME is 来.')], got, ['我', '一定', '来']) },
  { slots: [['她', '你'], ['不想', '愿意'], ['走吗', '来吗']], want: ['你', '愿意', '来吗'], about: ['你', '愿意', '来'], line: lineOf('l3s53_willing'), does: A.act,
    say: V('Hỏi người đứng nép sau giếng, để họ được chọn: BẠN CÓ SẴN LÒNG TỚI KHÔNG?', 'Ask the one behind the well, and let them choose: ARE YOU WILLING TO COME?'),
    gag: got => told(got.join('') + '？', `${{ 她: 'Cô ấy', 你: 'Bạn' }[got[0]]} ${{ 不想: 'không muốn', 愿意: 'sẵn lòng' }[got[1]]} ${{ 走吗: 'đi', 来吗: 'tới' }[got[2]]} à?`, `${{ 她: got[1] === '不想' ? 'Doesn’t she' : 'Is she', 你: got[1] === '不想' ? 'Don’t you' : 'Are you' }[got[0]]} ${{ 不想: 'want', 愿意: 'willing' }[got[1]]} to ${{ 走吗: 'leave', 来吗: 'come' }[got[2]]}?`, [
      V('Người ấy nhìn ra sau lưng: cô nào? Hỏi thẳng BẠN là 你.', 'They look over their shoulder: who is she? To ask YOU, say 你.'), V('Người ấy cúi mặt: nghe như bị trách vậy. SẴN LÒNG là 愿意.', 'They hang their head: it sounds like a reproach. WILLING is 愿意.'), V('Người ấy đã xách túi lên: bị đuổi à? TỚI là 来.', 'They pick up their bag: are they being sent away? To COME is 来.')], got, ['你', '愿意', '来吗']) },
];

const ONE: Record<string, Step> = {
  l3s53a_intro: yard(halves(tell({
    who: 'villager', name: () => LIN, line: () => 'l3s53_photo', next: 'l3s53a_teach1', watch: SQUARE,
    enter: () => { fresh(); show('gwframe', -1.6, -4.6, .8); it(-2.4, -2.5, { r: .2 }); put('an', -.8, -2.7, { mood: 'wave' }); lin(.8, -2.7, { r: -.1, mood: 'cheer' }); ferryman(2.5, -2.5, { r: -.3 }); place(4.9, .7); },
    text: () => V('Cô Lâm nói: có! Cả làng tụ lại bên giếng, ai cũng mang theo một tấm ảnh. Xếp chồng lên nhau, chúng khít tới mức chỉ còn thiếu đúng một khung. Vậy tấm cuối cùng chụp thế nào đây?', 'Lin says yes! The whole village has come to the well, each with a picture. Laid one over the other they fit so well that just one frame is missing. How shall we take the last one?'),
  }))),
  l3s53a_teach1: yard(teach({
    who: 'sandy', next: 'l3s53a_read',
    list: [
      { ch: '起', word: '起', only: PARTS.起, say: V('走 đi + 己 cho âm: đứng DẬY!', '走 to walk + 己 (jǐ) for the sound: to GET UP!'), does: alone('gwrise') },
      { ch: '该', word: '该', say: V('Có lời 讠: lời nhắc đã ĐẾN LÚC, PHẢI làm!', 'With words, 讠: a reminder that you OUGHT TO!'), does: alone('gwhome') },
      { ch: '应', word: '应该', say: V('应 đáp lại + 该 phải: NÊN!', '应 to answer + 该 ought to: SHOULD!'), does: alone('gwawait') },
      { ch: '最', word: '最好', only: [0, 1, 2, 3], say: V('最 nhất + 好 tốt: TỐT NHẤT là!', '最 most + 好 good: it is BEST to, HAD BETTER!'), does: alone('gwnow') },
    ],
    after: V('起 là dậy, 该 là đến lúc, 应该 là nên, 最好 là tốt nhất.', '起 is to get up, 该 ought to, 应该 should, 最好 had better.'),
  })),
  l3s53a_read: yard(readTo({
    who: 'sandy', name: V('Thùng góp ý', 'The suggestion box'), label: V('Đọc rồi tới đúng cảnh', 'Read and go there'), button: V('Ý này', 'This one'), words: ['起', '该', '应该', '最好'], row: PLANS, next: 'l3s53a_hear1',
    say: V('Mấy giờ chụp, chờ ai, khi nào về? Mỗi người bỏ một mẩu giấy vào xô. Mẩu này nói về cảnh nào?', 'When to start, whom to wait for, when to go home? Everybody has dropped a note into the bucket. Which scene does it speak of?'),
    after: V('Đọc hết cả xô! Mọi người bắt đầu bàn nhau.', 'You have read the whole bucket! And now they all talk at once.'),
    notices: [
      { line: 'l3s53_home', words: ['该'], need: 'home', meant: PLAN_SAID.home, said: V('Đúng ngôi nhà lên đèn! Mẩu tiếp theo.', 'The house with the lamp! Next note.') },
      { line: 'l3s53_now', words: ['最好'], need: 'now', meant: PLAN_SAID.now, said: V('Đúng chuyến xe sắp chạy! Mẩu tiếp theo.', 'The bus that is about to go! Next note.') },
      { line: 'l3s53_rise', words: ['起'], need: 'rise', meant: PLAN_SAID.rise, said: V('Đúng người dậy sớm! Còn một mẩu.', 'The early bird! One left.') },
      { line: 'l3s53_wait', words: ['应该'], need: 'wait', meant: PLAN_SAID.wait, said: V('', '') },
    ],
  })),
  l3s53a_hear1: yard(hearFour({
    row: PLANS, calls: PLAN_CALLS, next: 'l3s53a_ink1', name: () => SOMEBODY, stand: () => {},
    label: V('Nghe rồi tìm đúng cảnh', 'Listen and find it'), button: V('Cảnh này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Mỗi người góp một ý, không ai chịu viết ra nữa. Nghe rồi tới đúng cảnh!', 'Everybody has an idea, and nobody writes it down any more. Listen, and go to the right scene!'),
    after: V('Bốn ý, bạn nghe ra cả bốn!', 'Four ideas, and you caught every one!'),
  })),
  l3s53a_ink1: yard(mend({
    who: 'tripitaka', words: ['起', '该', '应该', '最好'], trace: true, hide: true, next: 'l3s53a_places',
    get only() { return { 起: PARTS.起, 最: [0, 1, 2, 3] }; },
    holes: [
      { hz: '明天要早起', at: 4, caption: V('mai phải dậy sớm', 'tomorrow we have to get up early'), line: '起' },
      { hz: '该回家了', at: 0, caption: V('đến lúc về nhà rồi', 'we ought to go home now'), line: '该' },
      { hz: '我们应该等她', at: 2, caption: V('chúng ta nên chờ cô ấy', 'we should wait for her'), line: '应该' },
      { hz: '最好现在去', at: 0, caption: V('tốt nhất là đi ngay', 'we had better go now'), line: '最好' },
    ],
    say: i => [V('Cái xô bị ướt, mấy mẩu giấy nhòe hết! “Mai phải dậy sớm”: 起.', 'The bucket was wet, and the notes have run! “Tomorrow we have to get up early”: 起.'), V('“Đến lúc về nhà rồi”: 该.', '“We ought to go home now”: 该.'), V('“Chúng ta nên chờ cô ấy”: 应.', '“We should wait for her”: 应.'), V('“Tốt nhất là đi ngay”: 最.', '“We had better go now”: 最.')][i],
    after: V('Giờ giấc xong rồi. Còn chỗ đứng thì sao?', 'That settles the time. But who stands where?'),
  })),
  l3s53a_places: yard(placesStep()),
  l3s53a_teach2: yard(teach({
    who: 'tripitaka', next: 'l3s53a_signs',
    list: [
      { ch: '当', word: '当然', say: V('当 đáng + 然 như thế: TẤT NHIÊN!', '当 fitting + 然 like that: OF COURSE!'), does: alone('gwsure') },
      { ch: '定', word: '一定', say: V('Dưới mái nhà 宀, chân đứng yên một chỗ: đã ĐỊNH, NHẤT ĐỊNH!', 'Under a roof, 宀, a foot stands firm: settled, DEFINITELY!'), does: alone('gwpromise') },
      { ch: '愿', word: '愿意', only: PARTS.愿, say: V('原 cho âm, trái tim 心 ở dưới: lòng muốn, SẴN LÒNG!', '原 (yuán) for the sound, and a heart, 心, below: WILLING!'), does: alone('gwwilling') },
    ],
    after: V('当然 là tất nhiên, 一定 là nhất định, 愿意 là sẵn lòng.', '当然 is of course, 一定 definitely, 愿意 willing.'),
  })),
  l3s53a_signs: yard(impostor({
    who: 'sandy', words: ['当然', '一定', '愿意'], next: 'l3s53a_hear2',
    say: V('Bát Giới trả lời thay cho mọi người. Tấm nào không khớp với cảnh ở dưới?', 'Pigsy has answered for everybody. Which board does not fit the scene below it?'),
    after: V('Ai trả lời cho người nấy! Giờ nghe chính họ nói.', 'Everybody answers for themselves! Now listen to what they say.'),
    rounds: [
      { said: V('Đúng! Khoanh lịch, đặt tay lên tim là 一定来, không phải 不来. Thêm lượt nữa.', 'Right! A ring on the calendar and a hand on the heart mean 一定来, and not 不来. Once more.'), stands: [
        { hz: '当然', under: thing('gwsure', .85), no: V('Ngón cái giơ lên liền: 当然 đúng rồi.', 'A thumb goes up at once: 当然 is right.'), words: ['当然'] },
        { hz: '愿意吗', under: thing('gwwilling', .85), no: V('Chìa vé ra và hỏi: 愿意吗 đúng rồi.', 'A ticket is held out, with a question: 愿意吗 is right.'), words: ['愿意'] },
        { hz: '一定不来', under: thing('gwpromise', .85), lies: true, truth: '一定来', words: ['一定'] },
      ] },
      { said: V('Đúng! Ngón cái giơ lên là 当然可以! Lượt cuối.', 'Right! A thumb up means 当然可以! Last one.'), stands: [
        { hz: '当然不可以', under: thing('gwsure', .85), lies: true, truth: '当然可以', words: ['当然'] },
        { hz: '一定来', under: thing('gwpromise', .85), no: V('Khoanh lịch, tay đặt lên tim: 一定来 đúng rồi.', 'A ring on the calendar, a hand on the heart: 一定来 is right.'), words: ['一定'] },
        { hz: '你愿意来吗', under: thing('gwwilling', .85), no: V('Chìa vé ra và hỏi: 你愿意来吗 đúng rồi.', 'A ticket is held out, with a question: 你愿意来吗 is right.'), words: ['愿意'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '我一定来', under: thing('gwpromise', .85), no: V('Khoanh lịch, tay đặt lên tim: 我一定来 đúng rồi.', 'A ring on the calendar, a hand on the heart: 我一定来 is right.'), words: ['一定'] },
        { hz: '不愿意', under: thing('gwwilling', .85), lies: true, truth: '愿意吗', words: ['愿意'] },
        { hz: '当然可以', under: thing('gwsure', .85), no: V('Ngón cái giơ lên liền: 当然可以 đúng rồi.', 'A thumb goes up at once: 当然可以 is right.'), words: ['当然'] },
      ] },
    ],
  })),
  l3s53a_hear2: yard(hearFour({
    row: YESES, calls: YES_CALLS, next: 'l3s53a_say', name: () => SOMEBODY, stand: () => {},
    label: V('Nghe rồi tìm đúng người', 'Listen and find them'), button: V('Người này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Người mời, người gật, người hứa. Nghe rồi tới đúng người!', 'One invites, one nods, and one promises. Listen, and go to the right one!'),
    after: V('Đúng cả ba! Và người đang lắc đầu cũng được để yên.', 'All three! And the one who shook their head was left in peace.'),
  })),
  l3s53a_say: yard(counted(() => { turnA = 0; }, errands(beside(A.ask), {
    who: 'wukong', words: ['我们', '应该', '等', '我', '一定', '来', '你', '愿意'], whole: true, next: 'l3s53a_ink2',
    after: V('Người nép sau giếng bước ra: 愿意! Vậy là đủ mặt.', 'The one behind the well steps out: 愿意! So now everybody is here.'), rounds: PLAN_ASKS,
  }))),
  l3s53a_ink2: yard(mend({
    who: 'tripitaka', words: ['当然', '一定', '愿意'], hide: true, next: 'l3s53a_pig',
    get only() { return { 愿: PARTS.愿 }; },
    holes: [
      { hz: '我一定来', at: 2, caption: V('mình nhất định tới', 'I will definitely come'), line: '一定' },
      { hz: '当然可以', at: 0, caption: V('tất nhiên là được', 'of course you can'), line: '当然' },
      { hz: '你愿意来吗', at: 1, caption: V('bạn có sẵn lòng tới không', 'are you willing to come'), line: '愿意' },
    ],
    say: i => [V('Viết câu trả lời lên khung, từ trí nhớ! “Mình nhất định tới”: 定.', 'Write the answers on the frame, from memory! “I will definitely come”: 定.'), V('“Tất nhiên là được”: 当.', '“Of course you can”: 当.'), V('“Bạn có sẵn lòng tới không”: 愿.', '“Are you willing to come”: 愿.')][i],
    after: V('Khung ảnh có đủ tên người, kể cả người đứng ngoài.', 'Every name is on the frame, and those outside it are there as well.'),
  })),
  l3s53a_pig: yard(readable(lies({
    words: ['该', '起', '应该', '当然'], next: 'l3s53a_end',
    say: V('Lượt hai: Bát Giới làm người dẫn chương trình! Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: Pigsy is master of ceremonies! If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới cúi chào, và cái mũ rơi tõm xuống giếng.', 'Pigsy takes a bow, and his hat drops into the well.'),
    rounds: [
      { line: lineOf('l3s53_home'), honest: false, words: ['该'], no: V('Mặt trời vừa mọc, người ta vừa dậy: đã 该回家 đâu!', 'The sun is just up, and so is everybody: nobody 该回家 yet!'), scene: () => show('gwrise', 1.4, .1) },
      { line: lineOf('l3s53_wait'), honest: true, words: ['应该'], no: V('Còn thiếu một người: 我们应该等她 là đúng!', 'One is still missing: 我们应该等她 is true!'), scene: () => show('gwawait', 1.4, .1) },
      { line: lineOf('l3s53_sure'), honest: false, words: ['当然'], no: V('Lắc đầu với dấu gạch chéo thế kia: đâu phải 当然可以!', 'A shake of the head and a big cross: that is no 当然可以!'), scene: () => show('gwshake', 1.4, .1) },
      { line: lineOf('l3s53_rise'), honest: true, words: ['起'], no: V('Mặt trời vừa mọc đã ra khỏi giường: 早起 là đúng!', 'Out of bed with the sun: 早起 is true!'), scene: () => show('gwrise', 1.4, .1) },
    ],
  }))),
  l3s53a_end: yard({
    who: 'wukong', read: true, apart: true, next: 'l3s53b_intro', watch: () => SQUARE, card: () => wonCard(WELL_A, g),
    enter: () => { show('gwframe', -1.6, -4.6, .8); it(-2.4, -2.5, { r: .2, mood: 'sad' }); put('an', -.8, -2.7, { mood: 'cheer' }); lin(.8, -2.7, { r: -.1, mood: 'cheer' }); ferryman(2.5, -2.5, { r: -.3, mood: 'cheer' }); place(4.9, .6); tomorrow(...WELL_A); sfx.win(); },
    say: () => V(`Ai cũng có chỗ rồi. Nhưng nếu ${itsName()} bấm máy, thì ai đứng vào chỗ của nó? Nghỉ ở đây hay nghĩ cách?`, `Everybody has a place. But if ${itsName()} presses the button, who will stand in its place? Rest here, or think of a way?`),
  }),
};

// ---- Chapter 53B: What matters most ---------------------------------------------------------------------------------------------------------
const REASONS: Row = {
  dear: one(0, 'gwdear', 'Đứng trên trái tim vàng: 你很重要.', 'Up on a golden heart: 你很重要.', .95),
  journey: one(1, 'gwjourney', 'Chạy cả con đường dài tới bạn: 为了见你，我来了.', 'All the long way to a friend: 为了见你，我来了.', .92),
  main: one(2, 'gwmain', 'Một câu hỏi to giữa mấy câu hỏi nhỏ: 主要问题.', 'One big question among the small ones: 主要问题.', .92),
  foryou: one(3, 'gwforyou', 'Người này bấm máy cho người kia: 我为你拍照.', 'One takes a picture for the other: 我为你拍照.', .92),
};
const REASON_SAID = {
  foryou: V('Câu này là 我为你拍照: mình chụp ảnh CHO bạn.', 'It says 我为你拍照: I take a picture FOR you.'), journey: V('Câu này là 为了见你，我来了: ĐỂ gặp bạn, mình đã tới.', 'It says 为了见你，我来了: I have come IN ORDER TO see you.'),
  main: V('Câu này là 这是主要问题: đây là vấn đề CHÍNH.', 'It says 这是主要问题: this is the MAIN question.'), dear: V('Câu này là 你很重要: bạn rất QUAN TRỌNG.', 'It says 你很重要: you are IMPORTANT.'),
};
const REASON_CALLS: Call[] = [
  { need: 'main', words: ['主要'], short: 'l3s53_main', full: 'l3s53_main_not', meant: REASON_SAID.main },
  { need: 'foryou', words: ['为'], short: 'l3s53_foryou', full: 'l3s53_foryou_not', meant: REASON_SAID.foryou },
  { need: 'dear', words: ['重要'], short: 'l3s53_dear', full: 'l3s53_dear_not', meant: REASON_SAID.dear },
  { need: 'journey', words: ['为了'], short: 'l3s53_journey', full: 'l3s53_journey_not', meant: REASON_SAID.journey },
];
const MIDST: Row = {
  under: one(0, 'gwunder', 'Đây là tấm vé rơi dưới đất. Không ai nhắc tới nó.', 'This is a ticket on the ground. Nobody spoke of it.', .92),
  us: one(1, 'gwus', 'Vẫy thêm một người vào cùng đi: 咱们走吧.', 'They wave one more along: 咱们走吧.', .92),
  study: one(2, 'gwstudy', 'Đang đi giữa quyển sách thì gặp dấu hỏi: 学习中.', 'Half way through the book, a question gets in the way: 学习中.', .92),
  table: one(3, 'gwtable', 'Tấm vé nằm trên bàn: 票在桌子上.', 'The ticket lies on the table: 票在桌子上.', .92),
};
const MIDST_CALLS: Call[] = [
  { need: 'table', words: ['子'], short: 'l3s53_table', full: 'l3s53_table_not', meant: V('票在桌子上: vé ở trên BÀN, 桌 thêm 子.', '票在桌子上: the ticket is on the TABLE, 桌 with 子.') },
  { need: 'us', words: ['咱们'], short: 'l3s53_us', full: 'l3s53_us_not', meant: V('咱们走吧: CHÚNG TA đi thôi, cả bạn nữa.', '咱们走吧: let US go, and that includes you.') },
  { need: 'study', words: ['中'], short: 'l3s53_study', full: 'l3s53_study_not', meant: V('我在学习中遇到了问题: TRONG lúc học, mình gặp vấn đề.', '我在学习中遇到了问题: WHILE studying, I met a problem.') },
];

/** What stands under the camera: a table drawn on a ticket, a real one, the camera on it, and the timer that runs. */
const TIMER = 'photo_timer';
let laid = 0;
const timerStep = (): Step => tryOut({
  next: 'l3s53b_teach2', line: 'l3s53_everyone', name: LIN, label: V('Đặt máy ảnh xuống', 'Put the camera down'),
  say: V('Vé có ghi 桌, nhưng thiếu mất đuôi, nên cái bàn chỉ là hình vẽ tí hon! Trả lại chữ thiếu, đặt máy lên bàn, rồi để đồng hồ hẹn giờ bấm máy.', 'The ticket says 桌, but its ending is gone, and so the table is only a tiny drawing! Give it back, put the camera on the table, and let the timer press the button.'),
  after: V('Tích, tắc, tích, tắc... Máy tự bấm được! Không ai phải đứng ngoài nữa, và chỗ trống bên cạnh An đã có chủ.', 'Tick, tock, tick, tock... It can do it by itself! Nobody has to stay out any more, and the empty place beside An is taken.'),
  start: () => { laid = 0; delete save.at[TIMER]; }, from: 4.35,
  lay: () => { show((['gwdrawn', 'gwopen', 'gwset', 'gwticking'] as const)[laid], 0, -2.9, .95); show('gwhold', -2.6, .1, .82); show(laid < 2 ? 'gwcamera' : 'gwspot', -.87, .1, .8); show('gwsuffix', .87, .1, .85); show('gwknob', 2.6, .1, .8); lin(-4.5, -1.3, { r: .5, mood: laid === 3 ? 'cheer' : '' }); it(4.5, -1.3, { r: -.5, mood: laid === 3 ? 'cheer' : 'sad' }); },
  trials: [
    { id: 'hold', x: -2.9, z: 1.9, y: 2.6, button: V('Nhờ ai đó cầm máy', 'Ask somebody to hold it'), right: () => false, act: () => laid ? V('Bàn đã mở ra rồi, sao lại bắt ai đó đứng ngoài? Lần này ai cũng được vào.', 'The table is there: why should anybody stay out? This time everybody gets in.') : V('Ai cầm máy thì người đó lại vắng mặt trong ảnh, y như cô Lâm hôm sinh nhật!', 'Whoever holds it will be missing again, just like Lin at the birthday!') },
    { id: 'camera', x: -.98, z: 1.9, y: 2.6, button: V('Đặt máy lên bàn', 'Put the camera on the table'), right: () => laid === 1, act: () => { if (!laid) return V('Rầm! Máy ảnh rơi xuyên qua cái bàn vẽ. Bàn thật là 桌 gì nhỉ?', 'Crash! The camera falls straight through the drawing. What is missing after 桌?'); if (laid > 1) return V('Máy ảnh đã đứng vững trên bàn rồi.', 'The camera stands on the table already.'); laid = 2; return V('Máy ảnh nằm yên bên cái bánh sinh nhật. Nhưng ai sẽ bấm nút?', 'The camera sits next to the birthday cake. But who is going to press the button?'); } },
    { id: 'suffix', x: .98, z: 1.9, y: 2.4, button: V('Gắn chữ 子 vào sau 桌', 'Put 子 after 桌'), right: () => laid === 0, act: () => { if (laid) return V('桌子 đủ hai chữ rồi. Thêm 子 nữa thì cái bàn đẻ ra bàn con mất!', '桌子 is complete. One more 子, and it might have a little table!'); laid = 1; return V('桌 + 子: 桌子! Tấm vé bung ra, mở mãi, mở mãi, thành cái bàn của buổi sinh nhật!', '桌 + 子: 桌子! The ticket unfolds, and unfolds again, into the table from the birthday!'); } },
    { id: 'timer', x: 2.9, z: 1.9, y: 2.8, button: V('Vặn đồng hồ hẹn giờ', 'Set the timer'), right: () => laid === 2, act: () => { if (laid < 2) return laid ? V('Đồng hồ reng, nhưng máy ảnh còn chưa đặt lên bàn!', 'It rings, but the camera is not on the table yet!') : V('Đồng hồ reng inh ỏi. Chưa có bàn, chưa có máy, chỉ có Bát Giới giật mình!', 'It rings its head off. No table and no camera yet, only Pigsy, who jumps!'); laid = 3; save.at[TIMER] = 'set'; store(); return null; } },
  ],
});

let turnB = 0;
const B = scenes(() => turnB, () => { turnB++; }, ['gwforyou', 'gwtable', 'gwus'], ['gwsolo', 'gwunder', 'gwsolo']);
const REASON_ASKS: Errand[] = [
  { slots: [['他', '我'], ['为自己', '为你'], ['跳舞', '拍照']], want: ['我', '为你', '拍照'], about: ['我', '为', '拍照'], line: lineOf('l3s53_foryou'), does: B.act,
    say: V('Có bạn nhỏ chưa có tấm ảnh nào. Nói với bạn ấy: MÌNH CHỤP ẢNH CHO BẠN!', 'One child has no picture at all. Tell them: I WILL TAKE A PICTURE FOR YOU!'), said: V('Tách! Bạn nhỏ ôm chặt tấm ảnh. Rồi có người hốt hoảng tìm vé.', 'Click! The child hugs the picture. Then somebody looks everywhere for a ticket.'),
    gag: got => told(got.join(''), `${{ 他: 'Anh ấy', 我: 'Mình' }[got[0]]} ${{ 跳舞: 'nhảy múa', 拍照: 'chụp ảnh' }[got[2]]} cho ${{ 为自己: 'bản thân', 为你: 'bạn' }[got[1]]}.`, `${{ 他: 'He', 我: 'I' }[got[0]]} ${{ 跳舞: got[0] === '他' ? 'dances' : 'dance', 拍照: got[0] === '他' ? 'takes pictures' : 'take pictures' }[got[2]]} for ${{ 为自己: got[0] === '他' ? 'himself' : 'myself', 为你: 'you' }[got[1]]}.`, [
      V('Bạn nhỏ nhìn quanh: anh ấy nào? MÌNH là 我.', 'The child looks around: who is he? I is 我.'), V('Bạn nhỏ xị mặt: thế còn tớ? CHO BẠN là 为你.', 'The child’s face falls: and what about me? FOR YOU is 为你.'), V('Bạn quay một vòng rất đẹp, nhưng chưa có tấm ảnh nào. CHỤP ẢNH là 拍照.', 'You spin round beautifully, but there is still no picture. To TAKE A PICTURE is 拍照.')], got, ['我', '为你', '拍照']) },
  { slots: [['手机', '票'], ['不在', '在'], ['椅子上', '桌子上']], want: ['票', '在', '桌子上'], about: ['票', '在', '桌子'], line: lineOf('l3s53_table'), does: B.act,
    say: V('Người ấy lục hết túi này tới túi kia. Chỉ giúp: VÉ Ở TRÊN BÀN!', 'They turn out one pocket after another. Help them: THE TICKET IS ON THE TABLE!'), said: V('Tìm thấy rồi, ngay cạnh cái bánh! Còn An thì cứ đứng một mình bên giếng.', 'There it was, right beside the cake! But An is still by the well, all alone.'),
    gag: got => told(got.join(''), `${{ 手机: 'Điện thoại', 票: 'Vé' }[got[0]]} ${{ 不在: 'không ở', 在: 'ở' }[got[1]]} trên ${{ 椅子上: 'ghế', 桌子上: 'bàn' }[got[2]]}.`, `The ${{ 手机: 'phone', 票: 'ticket' }[got[0]]} is ${{ 不在: 'not ', 在: '' }[got[1]]}on the ${{ 椅子上: 'chair', 桌子上: 'table' }[got[2]]}.`, [
      V('Người ấy rút điện thoại ra khỏi túi: có mất đâu? VÉ là 票.', 'They take the phone out of a pocket: it was never lost! The TICKET is 票.'), V('Thế thì ở đâu mới được? Vé Ở đó thì nói 在!', 'Then where is it? It IS there: 在!'), V('Người ấy ngồi bệt xuống ghế, vé thì không thấy, chỉ thấy bánh. BÀN là 桌子.', 'They sit down on the chair, and find no ticket, only cake. The TABLE is 桌子.')], got, ['票', '在', '桌子上']) },
  { slots: [['他们', '咱们'], ['坐', '走'], ['吗', '吧']], want: ['咱们', '走', '吧'], about: ['咱们', '走', '吧'], line: lineOf('l3s53_us'), does: B.act,
    say: V('Rủ An vào chụp cùng, cả bạn cả mình: CHÚNG TA ĐI THÔI!', 'Ask An to come along, you and me together: LET’S GO!'),
    gag: got => told(got.join('') + (got[2] === '吗' ? '？' : ''), `${{ 他们: 'Họ', 咱们: 'Chúng ta' }[got[0]]} ${{ 坐: 'ngồi', 走: 'đi' }[got[1]]} ${{ 吗: 'không?', 吧: 'thôi.' }[got[2]]}`, got[2] === '吗' ? `Are ${{ 他们: 'they', 咱们: 'we' }[got[0]]} ${{ 坐: 'sitting down', 走: 'going' }[got[1]]}?` : got[0] === '他们' ? `They may as well ${{ 坐: 'sit down', 走: 'go' }[got[1]]}.` : `Let’s ${{ 坐: 'sit down', 走: 'go' }[got[1]]}.`, [
      V('An thở dài: họ đi, còn tớ ở lại à? CHÚNG TA, có cả bạn, là 咱们.', 'An sighs: they go, and I stay here? WE, with you in it, is 咱们.'), V('An ngồi phịch xuống thành giếng. ĐI là 走.', 'An flops down on the edge of the well. To GO is 走.'), V('An cũng không biết: cậu hỏi tớ à? Rủ ai đó thì dùng 吧.', 'An does not know either: are you asking me? To suggest something, use 吧.')], got, ['咱们', '走', '吧']) },
];

const TWO: Record<string, Step> = {
  l3s53b_intro: yard(halves(tell({
    who: 'villager', name: () => LIN, line: () => 'l3s53_mainthing', next: 'l3s53b_teach1', watch: SQUARE,
    enter: () => { fresh(); show('gwcamera', -2.3, -3.5, 1); it(-.7, -2.6, { r: -.2, mood: 'sad' }); put('an', .9, -2.7, {}); lin(2.5, -2.6, { r: -.3 }); place(4.9, .7); },
    text: () => V(`${itsName()} đã xin bấm máy, nhưng cứ nhìn mãi cái chỗ trống bên cạnh An. Cô Lâm hiểu lắm: bao năm cô đứng sau máy ảnh, và chẳng tấm nào có cô. Ta chụp ảnh này để làm gì, và cho ai?`, `${itsName()} did ask to press the button, but it keeps looking at the empty place beside An. Lin knows all about it: for years she stood behind the camera, and is in none of the pictures. What is this one for, and whom is it for?`),
  }))),
  l3s53b_teach1: yard(teach({
    who: 'sandy', next: 'l3s53b_read',
    list: [
      { ch: '为', word: '为', say: V('Bàn tay đang làm việc cho ai đó: VÌ, CHO!', 'A hand at work for somebody: FOR!'), does: alone('gwforyou') },
      { ch: '了', word: '为了', say: V('为 vì + 了: ĐỂ, vì một mục đích!', '为 for + 了: IN ORDER TO, for the sake of!'), does: alone('gwjourney') },
      { ch: '主', word: '主要', say: V('主 người chủ, đứng đầu + 要: CHÍNH, CHỦ YẾU!', '主 the master, who comes first + 要: MAIN!'), does: alone('gwmain') },
      { ch: '重', word: '重要', say: V('重 nặng + 要 cần: nặng ký trong lòng, QUAN TRỌNG!', '重 heavy + 要 to need: it weighs a lot, IMPORTANT!'), does: alone('gwdear') },
    ],
    after: V('为 là cho, vì; 为了 là để; 主要 là chính; 重要 là quan trọng.', '为 is for, 为了 in order to, 主要 main, 重要 important.'),
  })),
  l3s53b_read: yard(readTo({
    who: 'sandy', name: V('Mặt sau tấm ảnh', 'The back of a picture'), label: V('Đọc rồi tới đúng ảnh', 'Read and go there'), button: V('Ảnh này', 'This one'), words: ['为', '为了', '主要', '重要'], row: REASONS, next: 'l3s53b_hear1',
    say: V('Mặt sau mỗi tấm ảnh có ghi vì sao nó được chụp. Dòng này là của ảnh nào?', 'On the back of each picture it says why it was taken. Which one does this line belong to?'),
    after: V('Tấm nào cũng có lý do của nó! Nghe mọi người kể nhé.', 'Every one has its reason! Now listen to the people.'),
    notices: [
      { line: 'l3s53_journey', words: ['为了'], need: 'journey', meant: REASON_SAID.journey, said: V('Đúng người chạy cả con đường dài! Dòng tiếp theo.', 'The one who came all that way! Next line.') },
      { line: 'l3s53_dear', words: ['重要'], need: 'dear', meant: REASON_SAID.dear, said: V('Đúng trái tim vàng! Dòng tiếp theo.', 'The golden heart! Next line.') },
      { line: 'l3s53_foryou', words: ['为'], need: 'foryou', meant: REASON_SAID.foryou, said: V('Đúng người bấm máy! Còn một dòng.', 'The one with the camera! One left.') },
      { line: 'l3s53_main', words: ['主要'], need: 'main', meant: REASON_SAID.main, said: V('', '') },
    ],
  })),
  l3s53b_hear1: yard(hearFour({
    row: REASONS, calls: REASON_CALLS, next: 'l3s53b_ink1', name: () => SOMEBODY, stand: () => {},
    label: V('Nghe rồi tìm đúng ảnh', 'Listen and find it'), button: V('Ảnh này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Lần này không lật ra mặt sau được nữa. Nghe rồi tới đúng ảnh!', 'No more turning them over this time. Listen, and go to the right picture!'),
    after: V('Bạn nhớ hết lý do của từng tấm!', 'You know the reason for every one of them!'),
  })),
  l3s53b_ink1: yard(mend({
    who: 'tripitaka', words: ['为', '为了', '主要', '重要'], trace: true, hide: true, next: 'l3s53b_timer',
    holes: [
      { hz: '我为你拍照', at: 1, caption: V('mình chụp ảnh cho bạn', 'I take a picture for you'), line: '为' },
      { hz: '为了见你', at: 1, caption: V('để gặp bạn', 'in order to see you'), line: '为了' },
      { hz: '这是主要问题', at: 2, caption: V('đây là vấn đề chính', 'this is the main question'), line: '主要' },
      { hz: '你很重要', at: 2, caption: V('bạn rất quan trọng', 'you are important'), line: '重要' },
    ],
    say: i => [V('Kẹp ảnh che mất một chữ ở mỗi dòng! “Mình chụp ảnh cho bạn”: 为.', 'The clips have rubbed out a character in each line! “I take a picture for you”: 为.'), V('“Để gặp bạn”: 了.', '“In order to see you”: 了.'), V('“Đây là vấn đề chính”: 主.', '“This is the main question”: 主.'), V('“Bạn rất quan trọng”: 重.', '“You are important”: 重.')][i],
    after: V('Bạn rất quan trọng: ai cũng vậy. Thế thì đừng bắt ai cầm máy ảnh nữa!', 'You are important: that goes for everybody. So nobody should have to hold the camera!'),
  })),
  l3s53b_timer: yard(timerStep()),
  l3s53b_teach2: yard(teach({
    who: 'tripitaka', next: 'l3s53b_signs',
    list: [
      { ch: '中', word: '中', say: V('Một nét xuyên giữa cái hộp: Ở GIỮA, TRONG lúc!', 'A stroke right through the middle of a box: IN the middle, DURING!'), does: alone('gwstudy') },
      { ch: '子', word: '子', say: V('Đứa bé 子, đi theo sau nhiều danh từ: 桌子, 椅子!', 'A child, 子, that follows many a noun: 桌子, 椅子!'), does: alone('gwtable') },
      { ch: '咱', word: '咱们', say: V('Cái miệng 口 + 自 chính mình, thêm 们: CHÚNG TA, có cả bạn!', 'A mouth, 口, + 自 oneself, with 们: WE, and that includes you!'), does: alone('gwus') },
    ],
    after: V('中 là trong lúc, 子 theo sau danh từ, 咱们 là chúng ta, có cả người nghe.', '中 is during, 子 follows a noun, 咱们 is we, with the listener in it.'),
  })),
  l3s53b_signs: yard(impostor({
    who: 'sandy', words: ['中', '子', '咱们'], next: 'l3s53b_hear2',
    say: V('Bát Giới dán lại nhãn cho từng ảnh. Tấm nào dán nhầm?', 'Pigsy has labelled the pictures again. Which label is wrong?'),
    after: V('Nhãn nào ảnh nấy! Giờ nghe mọi người nói.', 'Every label is right! Now listen to the people.'),
    rounds: [
      { said: V('Đúng! Vé nằm trên bàn: 在桌子上, không phải 不在. Thêm lượt nữa.', 'Right! The ticket is on the table: 在桌子上, and not 不在. Once more.'), stands: [
        { hz: '不在桌子上', under: thing('gwtable', .85), lies: true, truth: '在桌子上', words: ['子'] },
        { hz: '学习中', under: thing('gwstudy', .85), no: V('Đang ở giữa quyển sách: 学习中 đúng rồi.', 'Half way through a book: 学习中 is right.'), words: ['中'] },
        { hz: '咱们走', under: thing('gwus', .85), no: V('Vẫy nhau cùng đi: 咱们走 đúng rồi.', 'They wave one more along: 咱们走 is right.'), words: ['咱们'] },
      ] },
      { said: V('Đúng! Quyển sách với dấu hỏi là 学习中, đâu phải đang ngủ! Lượt cuối.', 'Right! A book and a question mark mean 学习中, and nobody is asleep! Last one.'), stands: [
        { hz: '咱们走吧', under: thing('gwus', .85), no: V('Vẫy nhau cùng đi: 咱们走吧 đúng rồi.', 'They wave one more along: 咱们走吧 is right.'), words: ['咱们'] },
        { hz: '睡觉中', under: thing('gwstudy', .85), lies: true, truth: '学习中', words: ['中'] },
        { hz: '票在桌子上', under: thing('gwtable', .85), no: V('Vé nằm trên bàn: 票在桌子上 đúng rồi.', 'The ticket lies on the table: 票在桌子上 is right.'), words: ['子'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '在桌子上', under: thing('gwtable', .85), no: V('Vé nằm trên bàn: 在桌子上 đúng rồi.', 'The ticket lies on the table: 在桌子上 is right.'), words: ['子'] },
        { hz: '在学习中', under: thing('gwstudy', .85), no: V('Đang ở giữa quyển sách: 在学习中 đúng rồi.', 'Half way through a book: 在学习中 is right.'), words: ['中'] },
        { hz: '咱们不走', under: thing('gwus', .85), lies: true, truth: '咱们走吧', words: ['咱们'] },
      ] },
    ],
  })),
  l3s53b_hear2: yard(hearFour({
    row: MIDST, calls: MIDST_CALLS, next: 'l3s53b_say', name: () => SOMEBODY, stand: () => {},
    label: V('Nghe rồi tìm đúng ảnh', 'Listen and find it'), button: V('Ảnh này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Có người tìm vé, có người rủ đi, có người bí bài. Nghe rồi tới đúng ảnh!', 'One looks for a ticket, one says let’s go, and one is stuck in a book. Listen, and go to the right picture!'),
    after: V('Đúng cả ba! Đồng hồ hẹn giờ vẫn kêu tích tắc.', 'All three! And the timer still goes tick, tock.'),
  })),
  l3s53b_say: yard(counted(() => { turnB = 0; }, errands(beside(B.ask), {
    who: 'wukong', words: ['我', '为', '拍照', '票', '在', '桌子', '咱们', '走', '吧'], whole: true, next: 'l3s53b_ink2',
    after: V('An chạy tới, nắm tay bạn: 咱们走吧!', 'An runs up and takes your hand: 咱们走吧!'), rounds: REASON_ASKS,
  }))),
  l3s53b_ink2: yard(mend({
    who: 'tripitaka', words: ['中', '子', '咱们'], hide: true, next: 'l3s53b_pig',
    holes: [
      { hz: '票在桌子上', at: 3, caption: V('vé ở trên bàn', 'the ticket is on the table'), line: '子' },
      { hz: '咱们走吧', at: 0, caption: V('chúng ta đi thôi', 'let’s go'), line: '咱们' },
      { hz: '在学习中', at: 3, caption: V('trong lúc học', 'while studying'), line: '中' },
    ],
    say: i => [V('Viết lại mặt sau ba tấm ảnh, từ trí nhớ! “Vé ở trên bàn”: 子.', 'Write on the back of three pictures, from memory! “The ticket is on the table”: 子.'), V('“Chúng ta đi thôi”: 咱.', '“Let’s go”: 咱.'), V('“Trong lúc học”: 中.', '“While studying”: 中.')][i],
    after: V('Mặt trước, mặt sau đều xong. Chỉ còn chờ đồng hồ reng!', 'The front and the back are done. Now we only wait for the timer!'),
  })),
  l3s53b_pig: yard(readable(lies({
    words: ['子', '主要', '为了', '重要'], next: 'l3s53b_end',
    say: V('Lượt hai: Bát Giới thuyết minh buổi triển lãm! Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: Pigsy explains the exhibition! If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới xin 5 sao cho bài thuyết minh. Mọi người cho hắn 5 cái bánh.', 'Pigsy asks for five stars. He gets five buns.'),
    rounds: [
      { line: lineOf('l3s53_dear'), honest: true, words: ['重要'], no: V('Đứng trên trái tim vàng: 你很重要 là đúng!', 'Up on a golden heart: 你很重要 is true!'), scene: () => show('gwdear', 1.4, .1) },
      { line: lineOf('l3s53_table'), honest: false, words: ['子'], no: V('Vé rơi dưới đất kia kìa: đâu có 在桌子上!', 'The ticket is on the ground: it is not 在桌子上!'), scene: () => show('gwunder', 1.4, .1) },
      { line: lineOf('l3s53_journey'), honest: true, words: ['为了'], no: V('Chạy cả con đường dài tới bạn: 为了见你 là đúng!', 'All the long way to a friend: 为了见你 is true!'), scene: () => show('gwjourney', 1.4, .1) },
      { line: lineOf('l3s53_main'), honest: false, words: ['主要'], no: V('Ở đây có trái tim, chứ có 主要问题 nào đâu!', 'There is a heart here, and no 主要问题 at all!'), scene: () => show('gwdear', 1.4, .1) },
    ],
  }))),
  l3s53b_end: yard({
    who: 'wukong', read: true, apart: true, next: 'l3s53c_intro', watch: () => SQUARE, card: () => wonCard(WELL_B, g),
    enter: () => { show('gwticking', -2.3, -3.9, .75); it(-.6, -2.6, { r: -.1, mood: 'cheer' }); put('an', .9, -2.7, { mood: 'cheer' }); lin(2.5, -2.6, { r: -.3, mood: 'cheer' }); place(4.9, .6); tomorrow(...WELL_B); sfx.win(); },
    say: V('Đồng hồ nằm trên bàn, không ai phải đứng ngoài nữa. Chỉ còn đếm ngược! Nghỉ ở đây hay chụp luôn?', 'The timer is on the table, and nobody has to stay out. Only the countdown is left! Rest here, or take the picture now?'),
  }),
};

// ---- Chapter 53C: Stay for the second picture -----------------------------------------------------------------------------------------------
const ENDS: Row = {
  finally: one(0, 'gwfinally', 'Chờ tới mạng nhện giăng đầy đồng hồ mới thấy tới: 你终于来了！', 'They waited until the clock had cobwebs: 你终于来了！', .92),
  solo: one(1, 'gwsolo', 'Đây là người đi một mình. Không ai nhắc tới người này.', 'This is somebody on their own. Nobody spoke of them.', .92),
  last: one(2, 'gwlast', 'Đứng cuối hàng, mũi tên chỉ xuống: 最后一个.', 'At the very end of the row: 最后一个.', .92),
  together: one(3, 'gwtogether', 'Hai người dắt tay nhau: 一块儿去.', 'Two of them hand in hand: 一块儿去.', .95),
};
const END_SAID = {
  together: V('Câu này là 我们一块儿去吧: mình CÙNG đi nhé.', 'It says 我们一块儿去吧: let’s go TOGETHER.'), finally: V('Câu này là 你终于来了: CUỐI CÙNG bạn cũng tới.', 'It says 你终于来了: you are here AT LAST.'), last: V('Câu này là 最后一个是我: người CUỐI CÙNG là mình.', 'It says 最后一个是我: the LAST one is me.'),
};
const END_CALLS: Call[] = [
  { need: 'last', words: ['最后'], short: 'l3s53_last', full: 'l3s53_last_not', meant: END_SAID.last },
  { need: 'together', words: ['一块儿'], short: 'l3s53_together', full: 'l3s53_together_not', meant: END_SAID.together },
  { need: 'finally', words: ['终于'], short: 'l3s53_finally', full: 'l3s53_finally_not', meant: END_SAID.finally },
];

/** How far the pictures have come: none, the stiff first one, a second sheet in the camera, and the one where they turn to one another. */
const SECOND = 'second_picture';
let shots = 0;
const secondStep = (): Step => tryOut({
  next: 'l3s53c_pig', line: 'l3s53_together', name: LIN, label: V('Một giây sau', 'One second after'),
  say: V('Tách! Tấm đầu tiên chụp rồi. Rửa ra xem thử, để máy chạy thêm một giây, rồi gọi mọi người quay sang nhau. Đừng vội tắt máy!', 'Click! The first one is taken. Have a look at it, let the camera run for one more second, and then call to everybody. Don’t switch it off too soon!'),
  after: V('Không ai tạo dáng nữa, ai cũng quay sang nhau mà cười. Tấm thứ hai mới là tấm thật!', 'Nobody poses any more: they turn to one another and laugh. The second picture is the real one!'),
  start: () => { shots = 0; delete save.at[SECOND]; }, from: 4.35,
  lay: () => { show((['gwblank', 'gwstiff', 'gwsecond', 'gwwarm'] as const)[shots], 0, -2.9, 1); show('gwoff', -2.6, .1, .85); show('gwreel', -.87, .1, .85); show('gwcall', .87, .1, .82); show('gwtray', 2.6, .1, .85); lin(-4.5, -1.3, { r: .5, mood: shots === 3 ? 'cheer' : '' }); it(4.5, -1.3, { r: -.5, mood: shots === 3 ? 'cheer' : shots ? 'sad' : 'wave' }); },
  trials: [
    { id: 'off', x: -2.9, z: 1.9, y: 2.4, button: V('Tắt máy', 'Switch it off'), right: () => false, act: () => shots ? V('Cô Lâm giữ tay bạn lại: “Khoan! Chuyện hay nhất luôn xảy ra sau tiếng tách.”', 'Lin holds your hand back: “Wait! The best part always comes just after the click.”') : V('Đã xem tấm nào đâu mà tắt? Trong khay có một tấm đang hiện ra kìa.', 'You have not even seen the first one! It is just coming up in the tray.') },
    { id: 'run', x: -.98, z: 1.9, y: 2.4, button: V('Để máy chạy thêm một giây', 'Let it run one more second'), right: () => shots === 1, act: () => { if (shots > 1) return V('Máy đang chạy rồi. Bây giờ thiếu một tiếng gọi thôi!', 'It is running already. All it needs now is a call!'); if (!shots) return V('Trong khay còn một tấm chưa xem. Tấm đầu tiên ra sao nhỉ?', 'There is a print in the tray that nobody has looked at. How did the first one turn out?'); shots = 2; return V('Rè rè... Một tờ giấy mới trượt vào máy, còn trắng tinh. Mọi người vẫn đứng nghiêm như tượng.', 'Whirr... A new sheet slides in, still blank. And they all stand there like statues.'); } },
    { id: 'call', x: .98, z: 1.9, y: 2.8, button: V('Gọi: nhìn nhau đi!', 'Call: look at each other!'), right: () => shots === 2, act: () => { if (shots < 2) return shots ? V('Mọi người quay sang nhau cười, mà máy lại chưa chạy! Tiếc quá, làm lại thôi.', 'They turn to one another and laugh, and the camera is not running! What a pity. Once more.') : V('“Khoan, tấm đầu ra sao đã?” Ai cũng ngóng về phía cái khay.', '“Wait, how did the first one turn out?” They all look at the tray.'); shots = 3; save.at[SECOND] = 'kept'; store(); return null; } },
    { id: 'print', x: 2.9, z: 1.9, y: 2.4, button: V('Xem tấm trong khay', 'Look at the print in the tray'), right: () => shots === 0, act: () => { if (shots) return V('Tấm đầu tiên vẫn thế: ai cũng nín thở, thẳng như que đũa.', 'It is still the same: everybody holds their breath, as straight as chopsticks.'); shots = 1; return V('Đủ mặt cả rồi! Nhưng ai cũng cứng đờ, mắt nhìn thẳng, không ai nhìn ai. Còn thiếu cái gì đó...', 'Everybody is in it! But they are all so stiff, and look straight ahead, and nobody looks at anybody. Something is missing...'); } },
  ],
});

let turnC = 0;
const E = scenes(() => turnC, () => { turnC++; }, ['gwtogether', 'gwfinally', 'gwlast'], ['gwsolo', 'gwsolo', 'gwsolo']);
const END_ASKS: Errand[] = [
  { slots: [['他们', '我们'], ['先', '一块儿'], ['回家吧', '去吧']], want: ['我们', '一块儿', '去吧'], about: ['我们', '一块儿', '去'], line: lineOf('l3s53_together'), does: E.act,
    say: V('Mấy người khách rụt rè đứng ngoài cổng. Rủ họ: MÌNH CÙNG ĐI NHÉ!', 'Some shy guests stand at the gate. Ask them along: LET’S GO TOGETHER!'), said: V('Họ nắm tay nhau bước vào! Rồi xe buýt đỏ dừng lại, và có người bước xuống.', 'They come in, hand in hand! Then the red bus stops, and somebody gets off.'),
    gag: got => told(got.join(''), `${{ 他们: 'Họ', 我们: 'Mình' }[got[0]]} ${{ 先: 'cứ', 一块儿: 'cùng' }[got[1]]} ${{ 回家吧: 'về nhà', 去吧: 'đi' }[got[2]]}${{ 先: ' trước', 一块儿: '' }[got[1]]} nhé.`, `${{ 他们: 'They might', 我们: 'Let’s' }[got[0]]} ${{ 回家吧: 'go home', 去吧: 'go' }[got[2]]} ${{ 先: 'first', 一块儿: 'together' }[got[1]]}.`, [
      V('Khách nhìn quanh xem họ là ai. MÌNH, cả nhóm, là 我们.', 'The guests look around for whoever they may be. WE is 我们.'), V('Khách bị bỏ lại ngoài cổng, vẫy tay buồn thiu. CÙNG NHAU là 一块儿.', 'The guests are left at the gate, and wave sadly. TOGETHER is 一块儿.'), V('Bát Giới đã tắt đèn, khóa cổng. Đi thôi là 去吧.', 'Pigsy has put out the lamp and locked the gate. Let’s go is 去吧.')], got, ['我们', '一块儿', '去吧']) },
  { slots: [['他', '你'], ['又', '终于'], ['走了', '来了']], want: ['你', '终于', '来了'], about: ['你', '终于', '来'], line: lineOf('l3s53_finally'), does: E.act,
    say: V('Người đã chờ mãi mới thấy, đang đứng trước mặt. Reo lên: CUỐI CÙNG BẠN CŨNG TỚI!', 'The one you have waited for so long stands right in front of you. Shout it: YOU ARE HERE AT LAST!'), said: V('Ôm nhau một cái thật chặt! Hàng người đã đủ, chỉ còn một chỗ ở cuối.', 'What a hug! The row is nearly full, with just one place left at the end.'),
    gag: got => told(got.join(''), `${{ 他: 'Anh ấy', 你: 'Bạn' }[got[0]]} ${{ 又: 'lại', 终于: 'cuối cùng cũng' }[got[1]]} ${{ 走了: 'đi', 来了: 'tới' }[got[2]]} rồi.`, `${{ 他: 'He has', 你: 'You have' }[got[0]]} ${{ 走了: 'left', 来了: 'come' }[got[2]]} ${{ 又: 'again', 终于: 'at last' }[got[1]]}.`, [
      V('Người ấy ngoái lại: anh ấy nào? Nói với BẠN thì dùng 你.', 'They look over their shoulder: who is he? To say it to YOU, use 你.'), V('“Lại” à? Nghe như bạn chẳng mong ai cả. CUỐI CÙNG CŨNG là 终于.', '“Again”? You do not sound very pleased. AT LAST is 终于.'), V('Người ấy lủi thủi quay ra xe. TỚI là 来了.', 'They turn back to the bus with a heavy heart. To have COME is 来了.')], got, ['你', '终于', '来了']) },
  { slots: [['第一个', '最后一个'], ['不是', '是'], ['你', '我']], want: ['最后一个', '是', '我'], about: ['最后', '是', '我'], line: lineOf('l3s53_last'), does: E.act,
    say: V('Đếm từ đầu hàng tới cuối hàng, còn đúng một chỗ. Giơ tay lên: NGƯỜI CUỐI CÙNG LÀ MÌNH!', 'Count along the row, and there is just one place left. Put up your hand: THE LAST ONE IS ME!'),
    gag: got => told(got.join(''), `Người ${{ 第一个: 'đầu tiên', 最后一个: 'cuối cùng' }[got[0]]} ${{ 不是: 'không phải là', 是: 'là' }[got[1]]} ${{ 你: 'bạn', 我: 'mình' }[got[2]]}.`, `The ${{ 第一个: 'first', 最后一个: 'last' }[got[0]]} one is ${{ 不是: 'not ', 是: '' }[got[1]]}${{ 你: 'you', 我: 'me' }[got[2]]}.`, [
      V('Bát Giới chen lên: “Đầu hàng là chỗ của ta!” CUỐI CÙNG là 最后.', 'Pigsy pushes in: “The front is mine!” The LAST is 最后.'), V('Thế thì ai đứng đây? LÀ mình thì nói 是!', 'Then who is this? It IS me: 是!'), V('Người bên cạnh giật mình: tôi có chỗ rồi mà! MÌNH là 我.', 'The one next to you jumps: I have a place already! ME is 我.')], got, ['最后一个', '是', '我']) },
];

const THREE: Record<string, Step> = {
  l3s53c_intro: yard(halves(tell({
    who: 'villager', name: its, line: () => 'l3s53_finally', next: 'l3s53c_teach1', watch: SQUARE,
    enter: () => { fresh(); show('gwticking', -2.4, -4.1, .75); it(-.7, -2.6, { r: -.1, mood: 'cheer' }); put('an', .8, -2.7, { mood: 'wave' }); lin(2.4, -2.6, { r: -.3 }); place(4.9, .7); },
    text: () => V('Đồng hồ đang đếm ngược, và xe buýt đỏ thả xuống từng tốp khách: ai bạn từng gặp cũng tới! Có người chạy, có người đi lạc, có người không biết có được mời không. Mau ra gọi họ vào!', 'The timer counts down, and the red bus brings one group of guests after another: everybody you have ever met! Some run, some are lost, and some are not sure if they were invited. Go and call them in!'),
  }))),
  l3s53c_teach1: yard(teach({
    who: 'sandy', next: 'l3s53c_read',
    list: [
      { ch: '块', word: '一块儿', say: V('一 một + 块 khối đất 土 + 儿: chung một khối, CÙNG NHAU!', '一 one + 块 a lump of earth, 土, + 儿: all of one piece, TOGETHER!'), does: alone('gwtogether') },
      { ch: '终', word: '终于', say: V('Sợi tơ 纟 kéo tới mùa đông 冬, hết năm: CUỐI CÙNG CŨNG!', 'A thread, 纟, that runs on into winter, 冬, the end of the year: AT LAST!'), does: alone('gwfinally') },
      { ch: '后', word: '最后', say: V('最 nhất + 后 sau: sau tất cả, CUỐI CÙNG!', '最 most + 后 behind: behind all the others, LAST!'), does: alone('gwlast') },
    ],
    after: V('一块儿 là cùng nhau, 终于 là cuối cùng cũng, 最后 là sau chót.', '一块儿 is together, 终于 at last, 最后 last of all.'),
  })),
  l3s53c_read: yard(readTo({
    who: 'sandy', name: V('Tấm biển ở bến xe', 'The board at the bus stop'), label: V('Đọc rồi tới đúng khách', 'Read and go there'), button: V('Khách này', 'This one'), words: ['一块儿', '终于', '最后'], row: ENDS, next: 'l3s53c_hear',
    say: V('Mỗi tốp khách giơ một tấm biển để tìm nhau. Biển này nói về tốp nào?', 'Each group of guests holds up a board to find each other. Which one does this board speak of?'),
    after: V('Đón đủ rồi! Khách vừa đi vừa gọi nhau ơi ới.', 'You have met them all! And they call to each other as they come.'),
    notices: [
      { line: 'l3s53_finally', words: ['终于'], need: 'finally', meant: END_SAID.finally, said: V('Đúng người chờ mãi mới thấy! Biển tiếp theo.', 'The one they waited for so long! Next board.') },
      { line: 'l3s53_last', words: ['最后'], need: 'last', meant: END_SAID.last, said: V('Đúng người cuối hàng! Còn một biển.', 'The one at the end of the row! One left.') },
      { line: 'l3s53_together', words: ['一块儿'], need: 'together', meant: END_SAID.together, said: V('', '') },
    ],
  })),
  l3s53c_hear: yard(hearFour({
    row: ENDS, calls: END_CALLS, next: 'l3s53c_ink1', name: () => SOMEBODY, stand: () => {},
    label: V('Nghe rồi tìm đúng khách', 'Listen and find them'), button: V('Khách này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Đông quá, không thấy biển đâu nữa, chỉ nghe tiếng gọi. Nghe rồi tới đúng khách!', 'It is so crowded that you cannot see the boards, only hear the calls. Listen, and go to the right guests!'),
    after: V('Không ai bị lạc cả!', 'Nobody got lost!'),
  })),
  l3s53c_ink1: yard(mend({
    who: 'tripitaka', words: ['一块儿', '终于', '最后'], trace: true, hide: true, next: 'l3s53c_signs',
    holes: [
      { hz: '我们一块儿去', at: 3, caption: V('mình cùng đi', 'we go together'), line: '一块儿' },
      { hz: '你终于来了', at: 1, caption: V('cuối cùng bạn cũng tới', 'you are here at last'), line: '终于' },
      { hz: '最后一个是我', at: 1, caption: V('người cuối cùng là mình', 'the last one is me'), line: '最后' },
    ],
    say: i => [V('Gió thổi rách tấm thiệp mời! “Mình cùng đi”: 块.', 'The wind has torn the invitation! “We go together”: 块.'), V('“Cuối cùng bạn cũng tới”: 终.', '“You are here at last”: 终.'), V('“Người cuối cùng là mình”: 后.', '“The last one is me”: 后.')][i],
    after: V('Thiệp mời lành lại rồi! Bát Giới nhận viết biển tên cho khách.', 'The invitation is whole again! And Pigsy offers to write the boards for the guests.'),
  })),
  l3s53c_signs: yard(impostor({
    who: 'sandy', words: ['一块儿', '终于', '最后'], next: 'l3s53c_say',
    say: V('Bát Giới viết biển nhanh lắm, và ẩu lắm. Tấm nào không đúng với khách ở dưới?', 'Pigsy writes very fast, and not very well. Which board does not fit the guests below it?'),
    after: V('Biển nào khách nấy! Mời mọi người vào chỗ.', 'Every board is right! Now to your places, everybody.'),
    rounds: [
      { said: V('Đúng! Đứng tận cuối hàng thì là 最后, chứ đâu phải người đi trước! Thêm lượt nữa.', 'Right! At the end of the row it is 最后, and nobody goes first! Once more.'), stands: [
        { hz: '终于来了', under: thing('gwfinally', .85), no: V('Đồng hồ đã giăng mạng nhện: 终于来了 đúng rồi.', 'The clock has cobwebs: 终于来了 is right.'), words: ['终于'] },
        { hz: '先走', under: thing('gwlast', .85), lies: true, truth: '最后', words: ['最后'] },
        { hz: '一块儿去', under: thing('gwtogether', .85), no: V('Hai người dắt tay nhau: 一块儿去 đúng rồi.', 'Two of them hand in hand: 一块儿去 is right.'), words: ['一块儿'] },
      ] },
      { said: V('Đúng! Dắt tay nhau thì là 一块儿去, đâu phải 不去! Lượt cuối.', 'Right! Hand in hand is 一块儿去, and not 不去! Last one.'), stands: [
        { hz: '最后一个', under: thing('gwlast', .85), no: V('Đứng tận cuối hàng: 最后一个 đúng rồi.', 'At the very end of the row: 最后一个 is right.'), words: ['最后'] },
        { hz: '你终于来了', under: thing('gwfinally', .85), no: V('Đồng hồ đã giăng mạng nhện: 你终于来了 đúng rồi.', 'The clock has cobwebs: 你终于来了 is right.'), words: ['终于'] },
        { hz: '不一块儿去', under: thing('gwtogether', .85), lies: true, truth: '一块儿去', words: ['一块儿'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '还没来', under: thing('gwfinally', .85), lies: true, truth: '终于来了', words: ['终于'] },
        { hz: '我们一块儿去', under: thing('gwtogether', .85), no: V('Hai người dắt tay nhau: 我们一块儿去 đúng rồi.', 'Two of them hand in hand: 我们一块儿去 is right.'), words: ['一块儿'] },
        { hz: '最后', under: thing('gwlast', .85), no: V('Đứng tận cuối hàng: 最后 đúng rồi.', 'At the very end of the row: 最后 is right.'), words: ['最后'] },
      ] },
    ],
  })),
  l3s53c_say: yard(counted(() => { turnC = 0; }, errands(beside(E.ask), {
    who: 'wukong', words: ['我们', '一块儿', '去', '你', '终于', '来', '最后', '是', '我'], whole: true, next: 'l3s53c_ink2',
    after: V('Đủ hết rồi, không thiếu một ai! Ba, hai, một...', 'That is everybody, and nobody is missing! Three, two, one...'), rounds: END_ASKS,
  }))),
  l3s53c_ink2: yard(mend({
    who: 'tripitaka', words: ['一块儿', '终于', '最后'], hide: true, next: 'l3s53c_second',
    holes: [
      { hz: '你终于来了', at: 1, caption: V('cuối cùng bạn cũng tới', 'you are here at last'), line: '终于' },
      { hz: '最后一个是我', at: 1, caption: V('người cuối cùng là mình', 'the last one is me'), line: '最后' },
      { hz: '我们一块儿去', at: 3, caption: V('mình cùng đi', 'we go together'), line: '一块儿' },
    ],
    say: i => [V('Ghi vào sổ khách, từ trí nhớ! “Cuối cùng bạn cũng tới”: 终.', 'Write in the guest book, from memory! “You are here at last”: 终.'), V('“Người cuối cùng là mình”: 后.', '“The last one is me”: 后.'), V('“Mình cùng đi”: 块.', '“We go together”: 块.')][i],
    after: V('Tách! Cả làng nín thở, và máy ảnh chớp một cái.', 'Click! The whole village holds its breath, and the camera flashes.'),
  })),
  l3s53c_second: yard(secondStep()),
  l3s53c_pig: yard(readable(lies({
    words: ['最后', '一块儿', '终于'], next: 'l3s53c_film',
    say: V('Lượt hai: Bát Giới kể lại cả ngày hôm nay! Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: Pigsy tells the story of the day! If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới chốt lại: ngày đẹp nhất, bánh ngon nhì.', 'Pigsy sums it up: the best of days, and the second best of cakes.'),
    rounds: [
      { line: lineOf('l3s53_together'), honest: false, words: ['一块儿'], no: V('Chỉ có một người lủi thủi: đâu có 一块儿!', 'There is only one, all alone: that is not 一块儿!'), scene: () => show('gwsolo', 1.4, .1) },
      { line: lineOf('l3s53_last'), honest: true, words: ['最后'], no: V('Đứng tận cuối hàng: 最后一个是我 là đúng!', 'At the very end of the row: 最后一个是我 is true!'), scene: () => show('gwlast', 1.4, .1) },
      { line: lineOf('l3s53_finally'), honest: true, words: ['终于'], no: V('Đồng hồ đã giăng mạng nhện: 你终于来了 là đúng!', 'The clock has cobwebs: 你终于来了 is true!'), scene: () => show('gwfinally', 1.4, .1) },
      { line: lineOf('l3s53_finally'), honest: false, words: ['终于'], no: V('Có ai chờ ai đâu, chỉ có một người bỏ đi: đâu có 终于来了!', 'Nobody waits here, and somebody walks away: this is not 终于来了!'), scene: () => show('gwsolo', 1.4, .1) },
    ],
  }))),
  l3s53c_film: yard(halves(tell({
    who: 'villager', name: () => LIN, line: () => 'l3s51_join', next: 'l3s53c_hand', watch: SQUARE,
    enter: () => { show('gwletter', -2.4, -3, 1); it(-.8, -2.6, { r: -.2, mood: 'wave' }); put('an', .8, -2.7, { mood: 'cheer' }); lin(2.4, -2.6, { r: -.3, mood: 'cheer' }); place(4.9, .7); sfx.good(); },
    text: () => V(`Cô Lâm chọn tấm thứ hai. Còn tấm thừa, ${itsName()} chép lời mời ra mặt sau, gấp quanh tấm vé. An chạy tới bên giếng, hít một hơi, và thả nó xuống...`, `Lin chooses the second picture. On the back of the spare one, ${itsName()} copies the invitation, and folds it round the ticket. An runs to the well, takes a deep breath, and lets it fall...`),
  })), .55),
  l3s53c_hand: yard(halves(tell({
    who: 'villager', name: () => V('Dưới đáy giếng', 'Deep down in the well'), line: () => 'l3s53_photo', next: 'l3s53c_foot', watch: SQUARE,
    enter: () => { show('gwhand', -.9, -2.9, 1.15); put('an', 2.3, -2.7, { r: -.4, mood: 'wave' }); place(4.9, .7); sfx.good(); },
    text: () => V('Rất sâu bên dưới, trong buổi sáng mà chuyến đi này bắt đầu, có một bàn tay đón lấy lá thư. Tay áo cam, cổ tay vàng... Là tay của chính bạn! Vậy ra lá thư bạn nhặt được hôm ấy là do chính mình gửi.', 'Far, far below, on the very morning when this journey began, a hand catches the letter. An orange sleeve, a golden cuff... It is your own! So the letter you found that day was sent by yourself.'),
  })), .8),
  l3s53c_foot: yard(halves(tell({
    who: 'villager', name: () => LIN, line: () => 'l3s53_everyone', next: 'l3s53c_end', watch: SQUARE,
    enter: () => { show('gwpair', -1.7, -4.4, .85); show('gwsheet', 2.6, -3.2, .72); put('an', -.4, -2.6, { r: .2, mood: 'wave' }); lin(.75, -2.7, { r: .2, mood: 'cheer' }); place(4.9, .7); sfx.good(); },
    text: () => V('Hai tấm ảnh treo bên nhau: một tấm nghiêm trang, một tấm rộn rã. Bỗng nước giếng gợn sóng. Một tờ giấy mới tinh nổi lên, trắng trơn, chỉ có một dấu chân còn ướt ở mép!', 'Both pictures hang side by side: one very proper, and one full of laughter. Then the water in the well stirs. Up comes a fresh sheet, quite blank, with one wet footprint at its edge!'),
  })), .8),
  l3s53c_end: yard({
    who: 'wukong', read: true, apart: true, next: 'rv_s54a_intro', watch: () => SQUARE, card: () => wonCard(WELL_C, g),
    buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('l3s53a_intro') }],
    enter: () => { show('gwpair', -1.7, -4.4, .9); it(-1.4, -2.5, { r: .1, mood: 'cheer' }); put('an', .2, -2.7, { mood: 'cheer' }); lin(1.7, -2.7, { r: -.2, mood: 'cheer' }); ferryman(3.2, -2.5, { r: -.4, mood: 'wave' }); place(4.9, .7); tomorrow(...WELL_C); sfx.win(); later(.6, () => say(lineOf('l3s53_places'))); },
    say: V('Lá thư đã về đúng chỗ, và mọi người đều có trong ảnh, kể cả bạn. Còn dấu chân ướt kia là của ai vậy nhỉ? Hôm khác mình đi tìm nhé!', 'The letter is back where it belongs, and everybody is in the picture, you as well. But whose is that wet footprint? Let’s find out another day!'),
  }, .8),
};

for (const [steps, from] of [[ONE, 'l3s53a_intro'], [TWO, 'l3s53b_intro'], [THREE, 'l3s53c_intro']] as const) onMeadow(steps, from, V('Một giây sau', 'One second after'));
