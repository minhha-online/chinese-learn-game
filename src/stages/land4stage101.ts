// The echo in the wire (design/stage-101-plan.md): Stage 101, the forty-eighth of Land 4 (HSK 4).
// Chapter 101A joins a cause to its consequence and cuts the line from the horn to the box marked 回答, chapter 101B tells who sent each voice and which came together,
// and chapter 101C changes one thing at a time: an echo alone leaves the letter waiting, and only a person's own answer stamps the receipt.
import { muted, say, sfx } from '../audio';
import { lineOf } from '../content/content';
import { PARTS, wonCard } from '../play/cards';
import { mend } from '../play/mend';
import { order as errands, type Errand } from '../play/order';
import { V, g, nextRound, paint, q, solved, to, type Step, type Target } from '../play/play';
import { WIRING } from '../world/circuit';
import { clearCloth, scenery, spread, type Guest, type Thing } from '../world/picnic';
import { burst, clearProps } from '../world/scene';
import { fresh, impostor, lies, poof, show, teach } from './feast';
import { counted, one, readTo, told } from './journey';
import { finishing, type Scene } from './land3stage39';
import { at, beside, readable } from './lost';
import { itsName } from './name';
import { hour, later, onMeadow, place, put, tell, tomorrow } from './picnic';
import { halves } from './school';
import { ROOM, shine, thing } from './shop';
import { FOUR, hearFour, type Call, type Row } from './stop';

/** The new words of the three chapters (20 HSK 4 entries). */
export const ECHO_A = ['原因', '由于', '因此', '引起', '将', '使', '产生'];
export const ECHO_B = ['由', '与', '同时', '叫作', '加快', '将要', '快速'];
export const ECHO_C = ['随着', '推出', '直接', '乱', '正常', '改变'];

type Both = ReturnType<typeof V>;
const OPERATOR = V('Người trực đài', 'The relay operator');
/** The Word-Eater keeps the name the player gave it. */
const PET: Record<string, Both> = { 大口: V('Miệng Rộng', 'Big Mouth'), 小猫: V('Mèo Con', 'Kitty'), 好吃: V('Ngon Lắm', 'Yummy') };
const pet = (): Both => PET[itsName()];
/** One of this stage's own props (src/world/circuit.ts). world/picnic.ts finds it by the stage number in its name. */
const own = (name: string): Thing => `s101_${name}` as Thing;

/** In the wiring room, at dusk. */
const inside = (s: Step): Step => { const { enter } = s; return at(WIRING as typeof scenery.now)(Object.assign(s, { enter: () => { hour(.7); enter?.(); } })); };
/** Somebody else than the one who stands there is heard. */
const heard = (who: () => Both, s: Step): Step => Object.assign(s, { name: who });
type Put = (x: number, z: number, more?: Partial<Guest>) => void;
const operator: Put = (x, z, more = {}) => put('operator', x, z, more), it: Put = (x, z, more = {}) => put('eater', x, z, { wears: 'new', ...more }), pig: Put = (x, z, more = {}) => put('pigsy', x, z, more);
/** Shows one thing alone while a character is taught. */
const alone = (what: string, size = 1.05) => (): void => { clearCloth(); show(own(what), 0, -2, size); shine(); };
/** What a chapter's orders do: somebody is glad when it is right, and Pigsy gets tangled in the wires when it is not. */
const acts = (glad: Put, turn: () => number, good: readonly string[]) => (right: boolean): void => {
  clearCloth(); if (right) glad(-1.6, .3, { r: .4, mood: 'cheer' }); else pig(-1.5, .3, { r: .3, mood: 'sad' });
  show(own(right ? good[turn()] : 'flicker'), 1.2, 0, .9); poof(right);
};
/** A jar with a question mark stands among the things to listen for: nobody speaks of it. */
const spare = (i: number): Row[string] => one(i, 'bmspare', 'Cái lọ có dấu hỏi. Không ai nhắc tới nó.', 'A jar with a question mark. Nobody spoke of it.', .9);
const FIND = V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), THIS = V('Hình này', 'This one'), MORE = V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.');
const GO = V('Đọc rồi tới đúng hình', 'Read and go there'), HERE = V('Đặt ở đây', 'Put it here');
const GOLD = [0xffc23a, 0xfff1cf, 0xff8a2a], GREY = [0x8f8aa8, 0xffffff];

/** One question about three things that stand there. want: which one is true. no: why each of the others is not. sign: what hangs over them. */
interface Look { line: string; say: Both; things: readonly string[]; want: string; no: Record<string, Both>; said?: Both; sign?: string; /** What is heard when it is found. */ found: string }
const LOOK_X = [-3.2, 0, 3.2], THREE_UP: typeof FOUR = { ...FOUR, y: 2, d: 10, tall: { y: 1.4, d: 15.4 } }, WITH_SIGN: typeof FOUR = { ...FOUR, y: 2.7, d: 12.4, tall: { y: 2.3, d: 16 } };
/** The player looks at three things and goes to the true one. It asks for no word, so it counts for none. A wrong choice tangles the wires. */
const looking = (list: readonly Look[], o: Pick<Step, 'name' | 'label' | 'next' | 'after'> & { button: Both }): Step => {
  let r = 0, still = false;
  const stand = (what: string, i: number): void => { spread.set(own(what), { x: LOOK_X[i], z: -.7, y: .3, size: 1.12 }); };
  const lay = (): void => { clearCloth(); clearProps(); const { sign } = list[r]; if (sign) spread.set(own(sign), { x: 0, z: -3.4, y: 2.9, size: 1.5 }); list[r].things.forEach(stand); };
  const back = (): void => { still = false; lay(); place(0, 4.1); q.look = 0; paint(); };
  const target = (id: string, i: number): Target => {
    const v = list[r], here = { x: LOOK_X[i], z: 1.1, reach: 1.3, y: 3.9, id, button: o.button };
    if (id !== v.want) return { ...here, no: v.no[id], act: () => { still = true; spread.delete(own(id)); stand('flicker', i); burst(LOOK_X[i], 1.6, -.4, 26, GREY); later(2.6, back); } };
    return { ...here, act: () => {
      clearCloth(); clearProps(); show(own(id), 0, -1.9, 1.1); operator(-3.4, -1.3, { r: .4, mood: 'cheer' }); it(3.4, -1.3, { r: -.4, mood: 'cheer' }); burst(0, 2, -1.2, 34, GOLD);
      if (r === list.length - 1) { solved(lineOf(v.found)); return; }
      still = true; nextRound(v.said!); say(lineOf(v.found)); q.t = -3.2; later(3.2, () => { r++; back(); });
    } };
  };
  return { who: 'villager', name: o.name, label: o.label, next: o.next, after: o.after, apart: true, hear: true, watch: () => list[r].sign ? WITH_SIGN : THREE_UP, get line() { return lineOf(list[r].line); },
    say: () => { const t = list[r].say, zh = lineOf(list[r].line); return muted ? V(`${t.vi} Đọc nhé: ${zh}`, `${t.en} Read it: ${zh}`) : t; }, enter: () => { r = 0; back(); }, go: () => still ? [] : list[r].things.map(target) };
};

// ---- Chapter 101A: Cause and effect ---------------------------------------------------------------------------------------------------------
const FOUR_A: Row = {
  reason: one(0, own('reason'), 'Một người đến muộn, kính lúp và dấu hỏi: 迟到的原因.', 'Somebody is late, with a magnifying glass and a question mark: 迟到的原因.', .9),
  due: one(1, own('due'), 'Mưa to, máy bay bị gạch, đồng hồ chờ: 由于下大雨.', 'Heavy rain, a crossed-out plane and a clock that waits: 由于下大雨.', .9),
  therefore: one(2, own('therefore'), 'Sách mở mỗi ngày rồi cột cao dần: 因此进步很快.', 'A book every day, and columns that climb: 因此进步很快.', .9),
  cause: one(3, own('cause'), 'Một tờ báo, bốn người cùng nhìn vào: 引起了注意.', 'A newspaper and four people who all look: 引起了注意.', .9),
};
const LINE_A = {
  reason: V('还不知道他迟到的原因: chưa rõ NGUYÊN NHÂN.', '还不知道他迟到的原因: the REASON is still not known.'),
  due: V('由于下大雨，航班推迟了: DO mưa to.', '由于下大雨，航班推迟了: DUE TO the heavy rain.'),
  therefore: V('他每天努力练习，因此进步很快: VÌ VẬY tiến bộ.', '他每天努力练习，因此进步很快: THEREFORE he gets better.'),
  cause: V('这篇文章引起了很多人的注意: bài viết KHIẾN nhiều người để ý.', '这篇文章引起了很多人的注意: the article AROUSED attention.'),
  will: V('比赛将于明天上午九点开始: cuộc thi SẼ bắt đầu.', '比赛将于明天上午九点开始: the match WILL begin.'),
  make: V('老师的鼓励使他重新有了信心: lời động viên KHIẾN bạn ấy tự tin.', '老师的鼓励使他重新有了信心: the teacher’s words MADE him confident.'),
  arise: V('她对中国文化产生了兴趣: cô ấy NẢY SINH hứng thú.', '她对中国文化产生了兴趣: an interest AROSE in her.'),
};
const CALLS_A: Call[] = [
  { need: 'due', words: ['由于'], short: 'rv_s101_due', full: 'rv_s101_due_not', meant: LINE_A.due },
  { need: 'cause', words: ['引起'], short: 'rv_s101_cause', full: 'rv_s101_cause_not', meant: LINE_A.cause },
  { need: 'reason', words: ['原因'], short: 'rv_s101_reason', full: 'rv_s101_reason_not', meant: LINE_A.reason },
  { need: 'therefore', words: ['因此'], short: 'rv_s101_therefore', full: 'rv_s101_therefore_not', meant: LINE_A.therefore },
];
const SPOTS_A: Row = {
  make: one(0, own('make'), 'Thầy giơ ngón cái, bạn nhỏ sáng bừng lên: 鼓励使他有了信心.', 'A teacher’s thumb goes up, and the pupil lights up: 鼓励使他有了信心.', .9),
  spare: spare(1),
  will: one(2, own('will'), 'Tờ lịch 明天, đồng hồ chín giờ và lá cờ đỏ: 比赛将开始.', 'A page for 明天, nine on the clock and a red flag: 比赛将开始.', .9),
  arise: one(3, own('arise'), 'Một người, những trái tim, chiếc đèn lồng và quyển sách: 产生了兴趣.', 'Somebody, hearts, a lantern and a book: 产生了兴趣.', .9),
};
const SPOT_CALLS_A: Call[] = [
  { need: 'will', words: ['将'], short: 'rv_s101_will', full: 'rv_s101_will_not', meant: LINE_A.will },
  { need: 'arise', words: ['产生'], short: 'rv_s101_arise', full: 'rv_s101_arise_not', meant: LINE_A.arise },
  { need: 'make', words: ['使'], short: 'rv_s101_make', full: 'rv_s101_make_not', meant: LINE_A.make },
];

let turnA = 0;
const GOOD_A = ['cloop', 'rdone', 'make'] as const;
const askA = (): void => { operator(-3.6, .2, { r: .4, mood: turnA === 0 ? 'wave' : '' }); show(own(GOOD_A[turnA] ?? 'make'), 3.6, -.3, .7); };
const doA = acts(operator, () => turnA, GOOD_A);
const actA = (_: string[], right: boolean): void => { doA(right); if (right) turnA++; };
const ASKS_A: Errand[] = [
  { slots: [['由于接错了，', '由于下雨了，'], ['机器听到了', '冰箱听到了'], ['自己的声音', '自己的肚子']], want: ['由于接错了，', '机器听到了', '自己的声音'], about: ['错', '错', '声音'], line: lineOf('rv_s101_ask_due'), does: actA,
    say: V('Ghi vào sổ cho người trực: DO DÂY NỐI SAI, MÁY NGHE THẤY GIỌNG CỦA CHÍNH NÓ.', 'Put it in the operator’s log: BECAUSE THE LINE WAS JOINED WRONGLY, THE MACHINE HEARD ITS OWN VOICE.'), said: V('Đúng! Người trực gạch dưới chữ 由于. Còn hậu quả thì sao?', 'Right! The operator underlines 由于. And what came of it?'),
    gag: got => told(got.join(''), `Do ${{ '由于接错了，': 'nối sai', '由于下雨了，': 'trời mưa' }[got[0]]}, ${{ 机器听到了: 'máy', 冰箱听到了: 'cái tủ lạnh' }[got[1]]} nghe thấy ${{ 自己的声音: 'giọng của chính nó', 自己的肚子: 'cái bụng của chính nó' }[got[2]]}.`, `Because ${{ '由于接错了，': 'it was joined wrongly', '由于下雨了，': 'it rained' }[got[0]]}, ${{ 机器听到了: 'the machine', 冰箱听到了: 'the fridge' }[got[1]]} heard ${{ 自己的声音: 'its own voice', 自己的肚子: 'its own tummy' }[got[2]]}.`, [
      V('Bát Giới bung ô, ngóng lên trần nhà chờ mưa. SAI là 错.', 'Pigsy opens an umbrella and waits under the roof for rain. WRONG is 错.'), V('Cái tủ lạnh rùng mình, kêu ừ ừ. MÁY ở đây là 机器.', 'The fridge shudders and hums. The MACHINE here is 机器.'), V('Bát Giới áp tai vào bụng máy: chỉ có tiếng ọc ọc. TIẾNG NÓI là 声音.', 'Pigsy puts an ear to the machine’s tummy and hears only gurgles. A VOICE is 声音.')], got, ['由于接错了，', '机器听到了', '自己的声音']) },
  { slots: [['因此它', '但是西瓜'], ['以为有人', '以为有鱼'], ['回答', '唱歌']], want: ['因此它', '以为有人', '回答'], about: ['因此', '以为', '回答'], line: lineOf('rv_s101_ask_therefore'), does: actA,
    say: V('Nói hậu quả: VÌ VẬY NÓ TƯỞNG CÓ NGƯỜI TRẢ LỜI.', 'Now the consequence: SO IT THOUGHT THAT SOMEBODY HAD ANSWERED.'), said: V('Đúng! Nguyên nhân đứng trước, hậu quả đứng sau. Còn một câu.', 'Right! Cause first, consequence after. One more line.'),
    gag: got => told(got.join(''), `${{ 因此它: 'Vì vậy nó', 但是西瓜: 'Nhưng quả dưa hấu' }[got[0]]} tưởng có ${{ 以为有人: 'người', 以为有鱼: 'cá' }[got[1]]} ${{ 回答: 'trả lời', 唱歌: 'hát' }[got[2]]}.`, `${{ 因此它: 'So it', 但是西瓜: 'But the watermelon' }[got[0]]} thought that ${{ 以为有人: 'somebody', 以为有鱼: 'a fish' }[got[1]]} had ${{ 回答: 'answered', 唱歌: 'sung' }[got[2]]}.`, [
      V('Quả dưa lăn khỏi bàn, chẳng nghĩ gì cả. VÌ VẬY là 因此.', 'The melon rolls off the table without a thought. SO is 因此.'), V('Con cá há miệng, chỉ nhả ra bong bóng. NGƯỜI là 人.', 'A fish opens its mouth and lets out bubbles. A PERSON is 人.'), V('Cái máy ngân nga một bài, rồi tự vỗ tay. TRẢ LỜI là 回答.', 'The machine hums a tune and claps for itself. To ANSWER is 回答.')], got, ['因此它', '以为有人', '回答']) },
  { slots: [['这个声音', '这个包子'], ['使机器', '使桌子'], ['很高兴', '很饿']], want: ['这个声音', '使机器', '很高兴'], about: ['使', '声音', '高兴'], line: lineOf('rv_s101_ask_make'), does: actA,
    say: V('Một câu cuối: ÂM THANH NÀY LÀM CÁI MÁY RẤT VUI.', 'One last line: THIS SOUND MAKES THE MACHINE VERY HAPPY.'),
    gag: got => told(got.join(''), `${{ 这个声音: 'Âm thanh này', 这个包子: 'Cái bánh bao này' }[got[0]]} làm ${{ 使机器: 'cái máy', 使桌子: 'cái bàn' }[got[1]]} rất ${{ 很高兴: 'vui', 很饿: 'đói' }[got[2]]}.`, `${{ 这个声音: 'This sound', 这个包子: 'This bun' }[got[0]]} makes ${{ 使机器: 'the machine', 使桌子: 'the table' }[got[1]]} very ${{ 很高兴: 'happy', 很饿: 'hungry' }[got[2]]}.`, [
      V('Bát Giới đã chén mất cái bánh. ÂM THANH là 声音.', 'Pigsy has already eaten the bun. A SOUND is 声音.'), V('Cái bàn lắc lư, đổ cả tách trà. CÁI MÁY là 机器.', 'The table wobbles and spills the tea. The MACHINE is 机器.'), V('Máy há cái miệng to đòi cơm. VUI là 高兴.', 'The machine opens its big mouth for dinner. HAPPY is 高兴.')], got, ['这个声音', '使机器', '很高兴']) },
];

/** Lines of the operator's log, with one word gone. */
const GAPS_A: Scene[] = [
  { strip: own('reason'), start: '这个问题的□很简单。', want: '原因', signs: ['引起', '原因', '因此'], line: 'rv_s101_reason', words: ['原因'], about: V('Dấu hỏi và kính lúp: đi tìm vì sao.', 'A question mark and a magnifying glass: looking for why.'), said: V('Đúng: NGUYÊN NHÂN đơn giản! Dòng tiếp theo.', 'Right: the REASON is simple! Next line.'),
    oops: { 引起: [own('cause'), V('引起 là gây ra, phải có cái gì bị gây ra đứng sau. Sau chữ 的 cần một danh từ!', '引起 is to give rise to, and wants something after it. A noun must follow 的!')], 因此: [own('therefore'), V('因此 là vì vậy, đứng đầu vế kết quả. Không thể đứng sau 的 được!', '因此 is therefore, and opens the result. It cannot stand after 的!')] } },
  { strip: own('due'), start: '□线接错了，回答是假的。', want: '由于', signs: ['由于', '原因', '产生'], line: 'rv_s101_due', words: ['由于'], about: V('Lý do đứng trước, kết quả theo sau.', 'The cause comes first, and the result follows.'), said: V('Đúng: DO dây nối sai! Dòng tiếp theo.', 'Right: BECAUSE the line was joined wrongly! Next line.'),
    oops: { 原因: [own('reason'), V('原因 là danh từ “nguyên nhân”, không mở đầu được một vế như thế này!', '原因 is the noun “reason”. It cannot open a clause like this!')], 产生: [own('arise'), V('产生 là nảy sinh, phải có thứ gì đó sinh ra. Đây chỉ cần chữ nêu lý do!', '产生 is to arise, and something must come of it. Here a word for the cause is wanted!')] } },
  { strip: own('therefore'), start: '线接错了，□机器听到了自己。', want: '因此', signs: ['原因', '产生', '因此'], line: 'rv_s101_therefore', words: ['因此'], about: V('Chuyện trước sinh ra chuyện sau.', 'The first thing leads to the second.'), said: V('Đúng: VÌ VẬY nó nghe chính mình! Dòng cuối.', 'Right: SO it heard itself! Last line.'),
    oops: { 原因: [own('reason'), V('原因 là nguyên nhân, mà vế này là kết quả cơ. Đảo ngược thì biên nhận tới trước cả thư!', '原因 is the cause, but this half is the result. Turned round, the receipt comes before the letter!')], 产生: [own('arise'), V('产生 là nảy sinh ra cái gì. Ở đây cần chữ nối hai vế!', '产生 is to bring something forth. Here a word is wanted that joins the two halves!')] } },
  { strip: own('cause'), start: '一根线□了很大的问题。', want: '引起', signs: ['因此', '引起', '原因'], line: 'rv_s101_cause', words: ['引起'], about: V('Một sợi dây nhỏ, một rắc rối to.', 'A little wire and a big trouble.'), said: V('', ''),
    oops: { 因此: [own('therefore'), V('因此 không đứng trước 了 được. Câu này thiếu một động từ: gây ra!', '因此 cannot stand before 了. The line lacks a verb: to cause!')], 原因: [own('reason'), V('原因 là danh từ, không đi với 了 kiểu này. Câu cần một động từ!', '原因 is a noun and does not take 了 like this. The line needs a verb!')] } },
];

/** Play the paper circuit forwards, then cut the one line that lets the machine hear itself. */
const circuit = (): Step => looking([
  { line: 'rv_s101_know_forward', want: 'cforward', found: 'rv_s101_known_forward', things: ['creverse', 'cforward', 'cloop'],
    say: V('Ba sơ đồ giấy. Cái nào chạy đúng chiều: thư trước, trả lời sau?', 'Three paper circuits. Which one runs forwards: the letter first, then the answer?'),
    no: { creverse: V('Biên nhận hiện ra trước cả lá thư! Đảo hai vế là đảo cả thời gian.', 'The receipt appears before the letter! Turn the clauses round and you turn time round.'), cloop: V('Tiếng loa chạy vòng tròn rồi tự vào ô 回答. Chính là lỗi của cái máy cũ!', 'The horn’s voice goes round in a ring and into the 回答 box. That is the old machine’s fault!') },
    said: V('Đúng chiều rồi! Giờ tìm chỗ phải cắt.', 'The right way round! Now find where to cut.') },
  { line: 'rv_s101_know_cut', sign: 'diagram', want: 'cutline', found: 'rv_s101_own', things: ['cutpower', 'cuthorn', 'cutline'],
    say: V('Muốn máy thôi tự trả lời mình, ta cắt chỗ nào?', 'To stop the machine answering itself, where do we cut?'),
    no: { cutpower: V('Rút điện thì cả làng mất đài, mà sợi dây sai vẫn còn nguyên đó!', 'Pull the plug and the whole village loses its radio, and the wrong wire is still there!'), cuthorn: V('Cắt loa thì chẳng ai nghe tiếng mưa nữa. Loa không có lỗi!', 'Cut off the horn and nobody hears the rain any more. The horn did nothing wrong!') } },
], { name: () => OPERATOR, label: V('Sơ đồ nào đúng?', 'Which circuit is right?'), button: V('Chọn sơ đồ này', 'This circuit'), next: 'rv_s101a_pig',
  after: V('Đường dây sai đã tách ra: từ nay loa không tự trả lời mình nữa.', 'The wrong line is cut away: from now on the horn does not answer itself.') });

const ONE: Record<string, Step> = {
  rv_s101a_intro: inside(halves(tell({
    who: 'villager', name: () => OPERATOR, line: () => 'rv_s101_question', next: 'rv_s101a_teach1', watch: ROOM,
    enter: () => { fresh(); show(own('diagram'), -2.3, -3, 1.1); operator(.1, -2.6, { r: -.2, mood: 'wave' }); it(1.8, -2.6, { r: -.4 }); place(4.9, .7); },
    text: () => { const p = pet(); return V(`Sơ đồ gốc: đường mực từ loa vào thẳng ô 回答. ${p.vi} rụt cổ: nó từng nuốt một cái tên rồi tưởng là tên mình.`, `The first diagram: ink runs from the horn into the 回答 box. ${p.en} shrinks: it once swallowed a name and took it for its own.`); },
  }))),
  rv_s101a_teach1: inside(teach({
    who: 'sandy', next: 'rv_s101a_signs',
    list: [
      { ch: '因', word: '原因', only: PARTS.因, say: V('Khung 囗 có sẵn. Viết 大 bên trong: 因, vì. 原 gốc + 因: NGUYÊN NHÂN!', 'The frame 囗 is there. Write 大 inside: 因, because. 原, source, + 因: the REASON!'), does: alone('reason') },
      { ch: '于', word: '由于', say: V('Hai nét ngang và một nét móc: 于, ở. 由 do + 于: DO, VÌ!', 'Two strokes across and a hook: 于, at. 由, from, + 于: DUE TO!'), does: alone('due') },
      { ch: '此', word: '因此', only: PARTS.此, say: V('止 dừng có sẵn. Viết 匕 bên phải: 此, cái này. 因 vì + 此 thế: VÌ VẬY!', '止, to stop, is there. Write 匕 on the right: 此, this. 因, because, + 此: THEREFORE!'), does: alone('therefore') },
      { ch: '引', word: '引起', say: V('弓 cái cung, thêm một nét dọc: 引, kéo. 引 + 起 dậy: GÂY RA!', 'A bow, 弓, and a stroke down: 引, to draw. 引 + 起, to rise: to GIVE RISE TO!'), does: alone('cause') },
    ],
    after: V('原因 là cái vì sao. 由于 mở vế lý do, 因此 mở vế kết quả.', '原因 is the why. 由于 opens the cause, and 因此 opens the result.'),
  })),
  rv_s101a_signs: inside(impostor({
    who: 'sandy', words: ['原因', '由于', '因此', '引起', '广告', '密码', '网友'], next: 'rv_s101a_hear1',
    say: V('Nhãn trên các cuộn dây bong ra, mỗi lượt dán sai một cái. Cái nào?', 'The labels have come off the reels, and each time one is wrong. Which one?'),
    after: V('Cuộn nào về nhãn nấy. Giờ nghe người trực đài nhé!', 'Every reel has its label. Now listen to the operator!'),
    rounds: [
      { said: V('Đúng! Mưa to mà bay trễ: 由于. Thêm lượt nữa.', 'Right! A late flight in the rain: 由于. Once more.'), stands: [
        { hz: '原因', under: thing(own('reason'), .9), no: V('Đi tìm vì sao đến muộn: 原因 đúng rồi.', 'Looking for why somebody is late: 原因 is right.'), words: ['原因'] },
        { hz: '广告', under: thing(own('due'), .9), lies: true, truth: '由于', words: ['广告', '由于'] },
        { hz: '引起', under: thing(own('cause'), .9), no: V('Ai cũng quay lại nhìn: 引起 đúng rồi.', 'Everybody turns to look: 引起 is right.'), words: ['引起'] },
      ] },
      { said: V('Đúng! Học đều nên tiến bộ: 因此. Lượt cuối.', 'Right! Practice, and so progress: 因此. Last one.'), stands: [
        { hz: '引起', under: thing(own('cause'), .9), no: V('Tờ báo làm người ta để ý: 引起 đúng rồi.', 'The paper makes people look: 引起 is right.'), words: ['引起'] },
        { hz: '密码', under: thing(own('therefore'), .9), lies: true, truth: '因此', words: ['密码', '因此'] },
        { hz: '由于', under: thing(own('due'), .9), no: V('Vì trời mưa to: 由于 đúng rồi.', 'Because of the heavy rain: 由于 is right.'), words: ['由于'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '网友', under: thing(own('reason'), .9), lies: true, truth: '原因', words: ['网友', '原因'] },
        { hz: '因此', under: thing(own('therefore'), .9), no: V('Cố gắng rồi kết quả tới: 因此 đúng rồi.', 'Hard work, then the result: 因此 is right.'), words: ['因此'] },
        { hz: '由于', under: thing(own('due'), .9), no: V('Chuyến bay hoãn vì mưa: 由于 đúng rồi.', 'The flight waits for the rain: 由于 is right.'), words: ['由于'] },
      ] },
    ],
  })),
  rv_s101a_hear1: inside(heard(() => OPERATOR, hearFour({
    row: FOUR_A, calls: CALLS_A, next: 'rv_s101a_ink1', name: () => OPERATOR, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Người trực đài đọc sổ lỗi. Nghe rồi tới đúng hình!', 'The operator reads the fault book. Listen, and go to the right picture!'),
    after: V('Bốn câu, bốn hình, bạn nghe ra hết!', 'Four lines, four pictures, and you heard them all!'),
  }))),
  rv_s101a_ink1: inside(mend({
    who: 'tripitaka', words: ['原因', '由于', '因此', '引起'], trace: true, hide: true, next: 'rv_s101a_teach2',
    get only() { return { 因: PARTS.因, 此: PARTS.此 }; },
    holes: [
      { hz: '原因', at: 1, caption: V('nguyên nhân', 'reason'), line: '原因' },
      { hz: '由于', at: 1, caption: V('do, vì', 'due to'), line: '由于' },
      { hz: '因此', at: 1, caption: V('vì vậy', 'therefore'), line: '因此' },
      { hz: '引起', at: 0, caption: V('gây ra', 'to give rise to'), line: '引起' },
    ],
    say: i => [V('Mực trên sơ đồ nhoè đi! “NGUYÊN NHÂN”: chữ cuối, 因.', 'The ink on the diagram has run! “REASON”: the last character, 因.'), V('“DO, VÌ”: chữ cuối, 于.', '“DUE TO”: the last character, 于.'), V('“VÌ VẬY”: chữ cuối, 此.', '“THEREFORE”: the last character, 此.'), V('“GÂY RA”: chữ đầu, 引.', '“TO GIVE RISE TO”: the first character, 引.')][i],
    after: V('Sơ đồ đọc lại được rồi. Còn ba từ nữa ở mép giấy.', 'The diagram can be read again. Three more words stand in the margin.'),
  })),
  rv_s101a_teach2: inside(teach({
    who: 'tripitaka', next: 'rv_s101a_read',
    list: [
      { ch: '将', word: '将', only: PARTS.将, say: V('Nửa trái có sẵn. Viết 夕 trên 寸 bên phải: 将, sẽ!', 'The left half is there. Write 夕 over 寸 on the right: 将, will!'), does: alone('will') },
      { ch: '使', word: '使', only: PARTS.使, say: V('亻 người có sẵn. Viết 吏 bên phải: 使, khiến, làm cho!', '亻, a person, is there. Write 吏 on the right: 使, to make!'), does: alone('make') },
      { ch: '产', word: '产生', say: V('Trên là chấm và hai nét, dưới một mái xiên: 产, sinh. 产 + 生: NẢY SINH!', 'A dot and strokes on top, a slope below: 产, to bear. 产 + 生: to ARISE!'), does: alone('arise') },
    ],
    after: V('将 nói việc sắp đến, 使 nói cái gì làm cho ai thế nào.', '将 tells what is coming, and 使 tells what makes somebody so.'),
  })),
  rv_s101a_read: inside(readTo({
    who: 'sandy', name: V('Giấy nhớ ghim trên sơ đồ', 'Notes pinned to the diagram'), label: GO, button: HERE, words: ['将', '使', '产生'], row: SPOTS_A, next: 'rv_s101a_hear2',
    say: V('Ai đó đã ghim ba mẩu giấy. Đọc từng mẩu: nó nói về hình nào?', 'Somebody has pinned up three notes. Read each one: which picture is it about?'),
    after: V('Ba mẩu giấy, ba chỗ, đúng cả.', 'Three notes, three places, all right.'),
    notices: [
      { line: 'rv_s101_make', words: ['使'], need: 'make', meant: LINE_A.make, said: V('Đúng: lời khen làm người ta tự tin! Mẩu tiếp theo.', 'Right: a kind word gives heart! Next note.') },
      { line: 'rv_s101_will', words: ['将'], need: 'will', meant: LINE_A.will, said: V('Đúng: chín giờ sáng mai! Còn một mẩu.', 'Right: nine tomorrow morning! One left.') },
      { line: 'rv_s101_arise', words: ['产生'], need: 'arise', meant: LINE_A.arise, said: V('', '') },
    ],
  })),
  rv_s101a_hear2: inside(heard(pet, hearFour({
    row: SPOTS_A, calls: SPOT_CALLS_A, next: 'rv_s101a_say', name: pet, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Quỷ Nuốt Chữ đọc to mấy mẩu giấy, nhịn không ăn. Nghe rồi tới đúng hình!', 'The Word-Eater reads the notes aloud, and does not eat them. Listen, and go to the right picture!'),
    after: V('Nó đọc xong mà giấy vẫn còn nguyên. Giỏi quá!', 'It has read them, and the paper is still whole. Well done!'),
  }))),
  rv_s101a_say: inside(counted(() => { turnA = 0; }, errands(beside(askA), {
    who: 'wukong', words: ['由于', '错', '声音', '因此', '以为', '回答', '使', '高兴'], whole: true, next: 'rv_s101a_ink2',
    after: V('Vì sao, rồi thế nào: nguyên nhân đi trước, kết quả đi sau.', 'Why, then what: the cause goes first and the result follows.'), rounds: ASKS_A,
  }))),
  rv_s101a_ink2: inside(mend({
    who: 'tripitaka', words: ['将', '使', '产生', '由于'], hide: true, next: 'rv_s101a_gaps',
    get only() { return { 将: PARTS.将, 使: PARTS.使 }; },
    holes: [
      { hz: '将', at: 0, caption: V('sẽ', 'will'), line: '将' },
      { hz: '使', at: 0, caption: V('khiến, làm cho', 'to make'), line: '使' },
      { hz: '产生', at: 0, caption: V('nảy sinh', 'to arise'), line: '产生' },
      { hz: '由于', at: 1, caption: V('do, vì', 'due to'), line: '由于' },
    ],
    say: i => [V('Chép sổ từ trí nhớ! “SẼ”, một chữ: 将.', 'Copy the log from memory! “WILL”, one character: 将.'), V('“KHIẾN”, một chữ: 使.', '“TO MAKE”, one character: 使.'), V('“NẢY SINH”: chữ đầu, 产.', '“TO ARISE”: the first character, 产.'), V('“DO, VÌ”: chữ cuối, 于.', '“DUE TO”: the last character, 于.')][i],
    after: V('Chép xong. Nhưng mấy dòng bên dưới còn thủng lỗ.', 'All copied. But the lines below still have holes in them.'),
  })),
  rv_s101a_gaps: inside(finishing(GAPS_A, {
    who: 'sandy', name: () => V('Sổ lỗi của người trực', 'The operator’s fault book'), label: V('Chữ nào còn thiếu?', 'Which word is missing?'), words: ['原因', '由于', '因此', '引起'], next: 'rv_s101a_circuit', ask: V('Chọn chữ còn thiếu!', 'Choose the missing word!'), size: .95, from: .45,
    after: V('Sổ liền lại. Giờ thử sơ đồ!', 'The book is whole. Now try the circuit!'),
  })),
  rv_s101a_circuit: inside(circuit()),
  rv_s101a_pig: inside(readable(lies({
    words: ['由于', '引起', '将', '原因'], next: 'rv_s101a_end',
    say: V('Bát Giới đọc sổ lỗi. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy reads from the fault book. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới: 由于我饿了，因此我要吃饭! Câu này khỏi cần kiểm tra.', 'Pigsy: 由于我饿了，因此我要吃饭! Nobody needs to check that one.'),
    rounds: [
      { line: lineOf('rv_s101_due'), honest: true, words: ['由于'], no: V('Mưa to, máy bay bị gạch, đồng hồ chờ: 航班推迟了 nói đúng!', 'Heavy rain, a crossed-out plane and a clock: 航班推迟了 is true!'), scene: () => show(own('due'), 1.4, .1, .95) },
      { line: lineOf('rv_s101_cause'), honest: false, words: ['引起'], no: V('Đây là thầy khen trò, chẳng có bài báo nào cả!', 'That is a teacher praising a pupil, and there is no article!'), scene: () => show(own('make'), 1.4, .1, .95) },
      { line: lineOf('rv_s101_will'), honest: false, words: ['将'], no: V('Đây là trái tim và đèn lồng, đâu có cuộc thi nào sắp mở!', 'Those are hearts and a lantern, and no match is about to start!'), scene: () => show(own('arise'), 1.4, .1, .95) },
      { line: lineOf('rv_s101_reason'), honest: true, words: ['原因'], no: V('Người đến muộn, kính lúp, dấu hỏi: 迟到的原因 nói đúng!', 'A latecomer, a glass and a question mark: 迟到的原因 is true!'), scene: () => show(own('reason'), 1.4, .1, .95) },
    ],
  }))),
  rv_s101a_end: inside({
    who: 'wukong', read: true, apart: true, next: 'rv_s101b_intro', watch: () => ROOM, card: () => wonCard(ECHO_A, g),
    enter: () => { show(own('cutline'), -2.3, -3.2, 1); operator(-.1, -2.7, { r: .2, mood: 'cheer' }); it(1.8, -2.6, { r: -.4, mood: 'cheer' }); place(4.9, .6); tomorrow(...ECHO_A); sfx.win(); },
    say: V('机器听到的是自己的声音: máy nghe thấy chính giọng của nó, và vòng lặp đã tách. Nhưng hai giọng cùng lúc thì sao? Nghỉ ở đây hay đi tiếp?', '机器听到的是自己的声音: the machine heard its own voice, and the loop is cut. But what when two voices come at once? Rest here, or go on?'),
  }),
};

// ---- Chapter 101B: Two voices at once ---------------------------------------------------------------------------------------------------------
const FOUR_B: Row = {
  by: one(0, own('by'), 'Một cô cầm bảng việc, dẫn cả nhóm dưới dây cờ: 活动由王老师负责.', 'Somebody with a list leads a group under the flags: 活动由王老师负责.', .9),
  with: one(1, own('with'), 'Hai người bắt tay, có dấu đúng: 与你们合作.', 'Two people shake hands, with a tick: 与你们合作.', .9),
  same: one(2, own('same'), 'Hai người tới cửa từ hai phía, cùng một giờ: 几乎同时到.', 'Two reach the door from both sides at one time: 几乎同时到.', .9),
  named: one(3, own('named'), 'Gấu trúc bên rặng tre, có thẻ tên: 叫作大熊猫.', 'A panda by the bamboo, with a name tag: 叫作大熊猫.', .9),
};
const LINE_B = {
  by: V('这次活动由王老师负责组织: hoạt động DO thầy Vương phụ trách.', '这次活动由王老师负责组织: it is run BY Teacher Wang.'),
  with: V('我们愿意与你们长期合作: sẵn lòng hợp tác VỚI các bạn.', '我们愿意与你们长期合作: we will work WITH you.'),
  same: V('两人几乎同时到了教室: tới lớp gần như CÙNG LÚC.', '两人几乎同时到了教室: they arrived almost AT THE SAME TIME.'),
  named: V('中国有一种动物叫作大熊猫: GỌI LÀ gấu trúc lớn.', '中国有一种动物叫作大熊猫: it is CALLED the giant panda.'),
  speed: V('快迟到了，我们加快速度吧: ĐẨY NHANH tốc độ.', '快迟到了，我们加快速度吧: let us SPEED UP.'),
  soon: V('新年将要到来: năm mới SẮP đến.', '新年将要到来: the New Year is ABOUT TO come.'),
  rapid: V('城市发展得非常快速: phát triển rất NHANH CHÓNG.', '城市发展得非常快速: the city grows very FAST.'),
};
const CALLS_B: Call[] = [
  { need: 'same', words: ['同时'], short: 'rv_s101_same', full: 'rv_s101_same_not', meant: LINE_B.same },
  { need: 'by', words: ['由'], short: 'rv_s101_by', full: 'rv_s101_by_not', meant: LINE_B.by },
  { need: 'named', words: ['叫作'], short: 'rv_s101_named', full: 'rv_s101_named_not', meant: LINE_B.named },
  { need: 'with', words: ['与'], short: 'rv_s101_with', full: 'rv_s101_with_not', meant: LINE_B.with },
];
const SPOTS_B: Row = {
  soon: one(0, own('soon'), 'Pháo hoa trên tờ lịch 新年 đang tới: 新年将要到来.', 'Fireworks over the page for 新年 that is on its way: 新年将要到来.', .9),
  rapid: one(1, own('rapid'), 'Nhà cao mọc lên, mũi tên vàng vút đi: 发展得快速.', 'Towers shoot up, and a golden arrow with them: 发展得快速.', .9),
  speed: one(2, own('speed'), 'Hai người chạy, đồng hồ sắp muộn: 加快速度.', 'Two people run, and the clock says late: 加快速度.', .9),
  spare: spare(3),
};
const SPOT_CALLS_B: Call[] = [
  { need: 'speed', words: ['加快'], short: 'rv_s101_speed', full: 'rv_s101_speed_not', meant: LINE_B.speed },
  { need: 'soon', words: ['将要'], short: 'rv_s101_soon', full: 'rv_s101_soon_not', meant: LINE_B.soon },
  { need: 'rapid', words: ['快速'], short: 'rv_s101_rapid', full: 'rv_s101_rapid_not', meant: LINE_B.rapid },
];

let turnB = 0;
const GOOD_B = ['vboth', 'vmachine', 'vperson'] as const;
const askB = (): void => { it(-3.6, .2, { r: .4, mood: turnB === 0 ? 'wave' : '' }); show(own(GOOD_B[turnB] ?? 'vperson'), 3.6, -.3, .7); };
const doB = acts(it, () => turnB, GOOD_B);
const actB = (_: string[], right: boolean): void => { doB(right); if (right) turnB++; };
const ASKS_B: Errand[] = [
  { slots: [['请你与我', '请鱼与我'], ['同时', '明年'], ['说话', '睡觉']], want: ['请你与我', '同时', '说话'], about: ['与', '同时', '说话'], line: lineOf('rv_s101_ask_with'), does: actB,
    say: V('Thử hai giọng một lúc: MỜI BẠN CÙNG NÓI VỚI TÔI.', 'Try two voices together: PLEASE SPEAK AT THE SAME TIME AS ME.'), said: V('Đúng! Hai giọng chồng lên nhau, nghe rõ cả hai. Giờ đặt tên cho tiếng máy.', 'Right! The two voices overlap, and both can be heard. Now name the machine’s sound.'),
    gag: got => told(got.join(''), `Mời ${{ 请你与我: 'bạn', 请鱼与我: 'con cá' }[got[0]]} ${{ 同时: 'cùng lúc', 明年: 'sang năm' }[got[1]]} ${{ 说话: 'nói', 睡觉: 'ngủ' }[got[2]]} với tôi.`, `Please, ${{ 请你与我: 'you', 请鱼与我: 'fish' }[got[0]]}, ${{ 说话: 'speak', 睡觉: 'sleep' }[got[2]]} with me ${{ 同时: 'at the same time', 明年: 'next year' }[got[1]]}.`, [
      V('Con cá mở miệng, chẳng ra tiếng nào. BẠN là 你.', 'The fish opens its mouth and no sound comes. YOU is 你.'), V('Cả phòng lật lịch tìm sang năm. CÙNG LÚC là 同时.', 'The room leafs through the calendar for next year. AT THE SAME TIME is 同时.'), V('Hai giọng ngáy vang dội, chẳng nghe được gì. NÓI là 说话.', 'Two loud snores, and nothing to be heard. To SPEAK is 说话.')], got, ['请你与我', '同时', '说话']) },
  { slots: [['这种声音', '这只小猫'], ['叫作', '不叫作'], ['广播', '面包']], want: ['这种声音', '叫作', '广播'], about: ['声音', '叫作', '广播'], line: lineOf('rv_s101_ask_named'), does: actB,
    say: V('Đặt nhãn cho đường phát: TIẾNG NÀY GỌI LÀ PHÁT THANH.', 'Label the outgoing line: THIS KIND OF SOUND IS CALLED A BROADCAST.'), said: V('Đúng! Nhãn dán xong: phát ra là phát ra, không phải trả lời. Còn đường trả lời.', 'Right! The label is on: what goes out is only sent, and is no answer. Now the answer line.'),
    gag: got => told(got.join(''), `${{ 这种声音: 'Tiếng này', 这只小猫: 'Con mèo con này' }[got[0]]} ${{ 叫作: 'gọi là', 不叫作: 'không gọi là' }[got[1]]} ${{ 广播: 'phát thanh', 面包: 'bánh mì' }[got[2]]}.`, `${{ 这种声音: 'This kind of sound', 这只小猫: 'This kitten' }[got[0]]} ${{ 叫作: 'is called', 不叫作: 'is not called' }[got[1]]} ${{ 广播: 'a broadcast', 面包: 'bread' }[got[2]]}.`, [
      V('Con mèo con ngáp, rồi quay đi. TIẾNG là 声音.', 'The kitten yawns and turns its back. A SOUND is 声音.'), V('Người trực gãi đầu: thế nó tên gì? GỌI LÀ là 叫作.', 'The operator scratches their head: then what is it? To be CALLED is 叫作.'), V('Bát Giới nhét cái loa vào miệng tìm bánh. PHÁT THANH là 广播.', 'Pigsy bites the horn in search of bread. A BROADCAST is 广播.')], got, ['这种声音', '叫作', '广播']) },
  { slots: [['回答要', '早饭要'], ['由人', '由桌子'], ['来说', '来吃']], want: ['回答要', '由人', '来说'], about: ['回答', '由', '说'], line: lineOf('rv_s101_ask_by'), does: actB,
    say: V('Ghi luật mới: CÂU TRẢ LỜI PHẢI DO NGƯỜI NÓI.', 'Write the new rule: AN ANSWER MUST BE SPOKEN BY A PERSON.'),
    gag: got => told(got.join(''), `${{ 回答要: 'Câu trả lời', 早饭要: 'Bữa sáng' }[got[0]]} phải ${{ 由人: 'do người', 由桌子: 'do cái bàn' }[got[1]]} ${{ 来说: 'nói', 来吃: 'ăn' }[got[2]]}.`, `${{ 回答要: 'An answer', 早饭要: 'Breakfast' }[got[0]]} must be ${{ 来说: 'spoken', 来吃: 'eaten' }[got[2]]} by ${{ 由人: 'a person', 由桌子: 'the table' }[got[1]]}.`, [
      V('Bát Giới reo lên, luật gì hay thế! TRẢ LỜI là 回答.', 'Pigsy cheers: what a fine rule! To ANSWER is 回答.'), V('Cái bàn im lặng suốt buổi. NGƯỜI là 人.', 'The table says nothing all evening. A PERSON is 人.'), V('Câu trả lời bị nhai rau ráu, không ai nghe được. NÓI là 说.', 'The answer is chewed up, and nobody hears it. To SAY is 说.')], got, ['回答要', '由人', '来说']) },
];

/** Lines of the new rule for two voices, with one word gone. */
const GAPS_B: Scene[] = [
  { strip: own('by'), start: '这件事□机器决定，不好。', want: '由', signs: ['叫作', '由', '将要'], line: 'rv_s101_by', words: ['由'], about: V('Ai là người quyết định chuyện này?', 'Who is it that decides?'), said: V('Đúng: DO máy quyết thì không ổn! Dòng tiếp theo.', 'Right: decided BY a machine is no good! Next line.'),
    oops: { 叫作: [own('named'), V('叫作 là gọi là, đặt tên cho vật. Ở đây cần chữ chỉ người làm!', '叫作 is to be called, and names a thing. A word for the doer is wanted!')], 将要: [own('soon'), V('将要 là sắp sửa, đi trước động từ. 机器 không phải động từ!', '将要 is about to, and stands before a verb. 机器 is no verb!')] } },
  { strip: own('with'), start: '广播□回答不一样。', want: '与', signs: ['与', '叫作', '由'], line: 'rv_s101_with', words: ['与'], about: V('Hai việc khác nhau, nối lại để so.', 'Two different things, set side by side.'), said: V('Đúng: phát đi VÀ trả lời khác nhau! Dòng tiếp theo.', 'Right: a broadcast AND an answer are not the same! Next line.'),
    oops: { 叫作: [own('named'), V('叫作 là gọi là. Phát thanh đâu có tên là trả lời, đó chính là lỗi cũ!', '叫作 is to be called. A broadcast is not called an answer: that was the old fault!')], 由: [own('by'), V('由 chỉ người phụ trách. Câu này đang so hai việc với nhau!', '由 names who does a thing. This line sets two things side by side!')] } },
  { strip: own('same'), start: '两个声音□响了。', want: '同时', signs: ['叫作', '同时', '与'], line: 'rv_s101_same', words: ['同时'], about: V('Cả hai cùng vang một lúc.', 'Both ring out at one moment.'), said: V('Đúng: CÙNG LÚC vang lên! Dòng cuối.', 'Right: they rang AT THE SAME TIME! Last line.'),
    oops: { 叫作: [own('named'), V('叫作 cần một cái tên theo sau. 响了 đâu phải tên!', '叫作 wants a name after it. 响了 is no name!')], 与: [own('with'), V('与 nối hai người hay hai vật. Ở đây sau nó chỉ có động từ!', '与 joins two people or two things. Only a verb follows it here!')] } },
  { strip: own('named'), start: '机器放的声音□广播。', want: '叫作', signs: ['由', '与', '叫作'], line: 'rv_s101_named', words: ['叫作'], about: V('Cái này tên là gì?', 'What is this thing called?'), said: V('', ''),
    oops: { 由: [own('by'), V('由 đứng trước người làm việc, sau đó còn phải có việc nữa!', '由 stands before the doer, and a deed must follow!')], 与: [own('with'), V('与 là “và”. Thế thì câu mới có hai thứ, chưa nói được gì!', '与 is “and”. Then there are two things and nothing said about them!')] } },
];

/** Who sent the voice, and whether two came at once. Broadcast and reply are kept apart. */
const voices = (): Step => looking([
  { line: 'rv_s101_who_machine', want: 'vmachine', found: 'rv_s101_found_machine', things: ['vperson', 'vmachine', 'vboth'],
    say: V('Người trực phát chậm một đoạn. Giọng này của ai?', 'The operator plays a piece slowly. Whose voice is this?'),
    no: { vperson: V('Người chưa mở miệng lần nào! Câu nói rõ: 由机器放出来.', 'The person has not opened their mouth! The line says it: 由机器放出来.'), vboth: V('Chỉ có một giọng thôi, không phải hai.', 'There is one voice only, not two.') },
    said: V('Đúng: máy phát, chưa phải trả lời. Giờ phát với tốc độ thường.', 'Right: the machine sends, and that is no answer. Now at the usual speed.') },
  { line: 'rv_s101_who_both', want: 'vboth', found: 'rv_s101_found_both', things: ['vmachine', 'vboth', 'vturns'],
    say: V('Nhanh hơn rồi. Nghe kỹ: chuyện gì xảy ra?', 'Faster now. Listen well: what happens?'),
    no: { vmachine: V('Còn một giọng người nữa đấy! 与人同时 là cùng với người.', 'There is a person’s voice too! 与人同时 is along with a person.'), vturns: V('Không phải lần lượt. 同时 là cùng một lúc!', 'Not one after the other. 同时 is at the same moment!') },
    said: V('Đúng: hai giọng chồng nhau. Còn đoạn cuối, nghe xem ai nói.', 'Right: two voices overlap. One last piece: who speaks?') },
  { line: 'rv_s101_who_person', want: 'vperson', found: 'rv_s101_found_person', things: ['vboth', 'vmachine', 'vperson'],
    say: V('Máy im rồi. Bây giờ ai đang nói?', 'The machine is quiet now. Who is speaking?'),
    no: { vboth: V('Bây giờ chỉ có một người lên tiếng thôi: 只由一个人回答.', 'Now only one person is speaking: 只由一个人回答.'), vmachine: V('Máy đã im, đừng tính tiếng của nó nữa!', 'The machine has stopped. Do not count its voice any more!') } },
], { name: () => OPERATOR, label: V('Ai đang nói?', 'Who is speaking?'), button: V('Giọng này', 'This voice'), next: 'rv_s101b_pig',
  after: V('Phát đi là một đường, trả lời là đường khác. Hai kênh đã tách.', 'Sending is one line, answering another. The two channels are apart.') });

const TWO: Record<string, Step> = {
  rv_s101b_intro: inside(halves(tell({
    who: 'villager', name: () => OPERATOR, line: () => 'rv_s101_two', next: 'rv_s101b_teach1', watch: ROOM,
    enter: () => { fresh(); show(own('vboth'), -2.3, -3, 1.1); operator(.1, -2.6, { r: -.2, mood: 'wave' }); it(1.8, -2.6, { r: -.4 }); place(4.9, .7); },
    text: () => V('Hai giọng cùng vang lên trong ống nghe. Người trực chạy thử thật chậm, rồi chạy lại hai dòng ấy ở tốc độ thường.', 'Two voices ring in the earphone. The operator runs them very slowly, then plays the same two lines at the usual speed.'),
  }))),
  rv_s101b_teach1: inside(teach({
    who: 'sandy', next: 'rv_s101b_signs',
    list: [
      { ch: '由', word: '由', say: V('Một ô ruộng 田 có mầm nhô lên: 由, do, từ!', 'A field, 田, with a shoot through the top: 由, from, by!'), does: alone('by') },
      { ch: '与', word: '与', say: V('Ba nét: 与, cùng với. Cách nói trang trọng của 和!', 'Three strokes: 与, together with. A formal way of saying 和!'), does: alone('with') },
      { ch: '同', word: '同时', say: V('Khung trùm lấy 一 và 口: 同, cùng. 同 + 时 lúc: CÙNG LÚC!', 'A frame over 一 and 口: 同, the same. 同 + 时, time: AT THE SAME TIME!'), does: alone('same') },
      { ch: '叫', word: '叫作', only: PARTS.叫, say: V('口 cái miệng có sẵn. Viết 丩 bên phải: 叫, gọi. 叫 + 作: GỌI LÀ!', '口, a mouth, is there. Write 丩 on the right: 叫, to call. 叫 + 作: to be CALLED!'), does: alone('named') },
    ],
    after: V('由 chỉ ai làm, 与 nối hai bên, 同时 là cùng lúc, 叫作 là tên gọi.', '由 names the doer, 与 joins two, 同时 is one moment, and 叫作 gives a name.'),
  })),
  rv_s101b_signs: inside(impostor({
    who: 'sandy', words: ['由', '与', '同时', '叫作', '零食', '听众', '网购'], next: 'rv_s101b_hear1',
    say: V('Nhãn dây loa lẫn lộn, mỗi lượt sai một cái. Cái nào?', 'The labels on the wires are mixed up, and each time one is wrong. Which one?'),
    after: V('Dây nào đúng nhãn nấy. Giờ nghe Quỷ Nuốt Chữ đọc nhé!', 'Every wire has its label. Now the Word-Eater reads!'),
    rounds: [
      { said: V('Đúng! Bắt tay là 与. Thêm lượt nữa.', 'Right! A handshake is 与. Once more.'), stands: [
        { hz: '由', under: thing(own('by'), .9), no: V('Người phụ trách dẫn đầu: 由 đúng rồi.', 'The one in charge leads: 由 is right.'), words: ['由'] },
        { hz: '零食', under: thing(own('with'), .9), lies: true, truth: '与', words: ['零食', '与'] },
        { hz: '同时', under: thing(own('same'), .9), no: V('Cùng tới cửa một lúc: 同时 đúng rồi.', 'Both at the door at once: 同时 is right.'), words: ['同时'] },
      ] },
      { said: V('Đúng! Gấu trúc có tên: 叫作. Lượt cuối.', 'Right! The panda has a name: 叫作. Last one.'), stands: [
        { hz: '听众', under: thing(own('named'), .9), lies: true, truth: '叫作', words: ['听众', '叫作'] },
        { hz: '与', under: thing(own('with'), .9), no: V('Hai người cùng làm: 与 đúng rồi.', 'Two work together: 与 is right.'), words: ['与'] },
        { hz: '由', under: thing(own('by'), .9), no: V('Việc do cô ấy lo: 由 đúng rồi.', 'It is in that one’s hands: 由 is right.'), words: ['由'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '叫作', under: thing(own('named'), .9), no: V('Thẻ tên bên gấu trúc: 叫作 đúng rồi.', 'A name tag by the panda: 叫作 is right.'), words: ['叫作'] },
        { hz: '网购', under: thing(own('same'), .9), lies: true, truth: '同时', words: ['网购', '同时'] },
        { hz: '与', under: thing(own('with'), .9), no: V('Bắt tay nhau: 与 đúng rồi.', 'A shake of hands: 与 is right.'), words: ['与'] },
      ] },
    ],
  })),
  rv_s101b_hear1: inside(heard(pet, hearFour({
    row: FOUR_B, calls: CALLS_B, next: 'rv_s101b_ink1', name: pet, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Quỷ Nuốt Chữ đọc lại các tin đã thu. Nghe rồi tới đúng hình!', 'The Word-Eater reads back the recorded messages. Listen, and go to the right picture!'),
    after: V('Bốn tin, bốn hình, không nhầm tin nào!', 'Four messages, four pictures, not one mixed up!'),
  }))),
  rv_s101b_ink1: inside(mend({
    who: 'tripitaka', words: ['由', '与', '同时', '叫作'], trace: true, hide: true, next: 'rv_s101b_teach2',
    get only() { return { 叫: PARTS.叫 }; },
    holes: [
      { hz: '由', at: 0, caption: V('do, bởi', 'by'), line: '由' },
      { hz: '与', at: 0, caption: V('và, với', 'and, with'), line: '与' },
      { hz: '同时', at: 0, caption: V('cùng lúc', 'at the same time'), line: '同时' },
      { hz: '叫作', at: 0, caption: V('gọi là', 'to be called'), line: '叫作' },
    ],
    say: i => [V('Nhãn dây bị cạo mất chữ! “DO”, một chữ: 由.', 'The wire labels are scraped! “BY”, one character: 由.'), V('“VÀ, VỚI”, một chữ: 与.', '“AND, WITH”, one character: 与.'), V('“CÙNG LÚC”: chữ đầu, 同.', '“AT THE SAME TIME”: the first character, 同.'), V('“GỌI LÀ”: chữ đầu, 叫.', '“TO BE CALLED”: the first character, 叫.')][i],
    after: V('Nhãn dán lại đủ. Còn ba từ nói về tốc độ.', 'The labels are back. Three more words tell of speed.'),
  })),
  rv_s101b_teach2: inside(teach({
    who: 'tripitaka', next: 'rv_s101b_read',
    list: [
      { ch: '加', word: '加快', only: PARTS.加, say: V('力 sức có sẵn. Viết 口 bên phải: 加, thêm. 加 + 快 nhanh: ĐẨY NHANH!', '力, strength, is there. Write 口 on the right: 加, to add. 加 + 快, fast: to SPEED UP!'), does: alone('speed') },
      { ch: '要', word: '将要', only: PARTS.要, say: V('Trên là 西 có sẵn. Viết 女 ở dưới: 要. 将 sẽ + 要 muốn: SẮP!', '西 is there on top. Write 女 below: 要. 将, will, + 要: ABOUT TO!'), does: alone('soon') },
      { ch: '速', word: '快速', only: PARTS.速, say: V('辶 bước đi có sẵn. Viết 束 bên trong: 速, nhanh. 快 + 速: NHANH CHÓNG!', '辶, walking, is there. Write 束 inside: 速, speedy. 快 + 速: RAPID!'), does: alone('rapid') },
    ],
    after: V('加快 là làm cho nhanh hơn, 快速 là nhanh, 将要 là sắp tới.', '加快 makes a thing faster, 快速 is fast, and 将要 is soon to be.'),
  })),
  rv_s101b_read: inside(readTo({
    who: 'sandy', name: V('Băng thu đánh nhãn', 'Labelled reels of tape'), label: GO, button: HERE, words: ['加快', '将要', '快速'], row: SPOTS_B, next: 'rv_s101b_hear2',
    say: V('Ba cuộn băng có ghi chữ. Đọc từng cuộn: nó nói về hình nào?', 'Three reels with writing on them. Read each one: which picture is it about?'),
    after: V('Ba cuộn về đúng chỗ.', 'All three reels are in their places.'),
    notices: [
      { line: 'rv_s101_speed', words: ['加快'], need: 'speed', meant: LINE_B.speed, said: V('Đúng: chạy nhanh lên kẻo muộn! Cuộn tiếp theo.', 'Right: run faster or be late! Next reel.') },
      { line: 'rv_s101_soon', words: ['将要'], need: 'soon', meant: LINE_B.soon, said: V('Đúng: năm mới sắp tới! Còn một cuộn.', 'Right: the New Year is nearly here! One left.') },
      { line: 'rv_s101_rapid', words: ['快速'], need: 'rapid', meant: LINE_B.rapid, said: V('', '') },
    ],
  })),
  rv_s101b_hear2: inside(heard(() => OPERATOR, hearFour({
    row: SPOTS_B, calls: SPOT_CALLS_B, next: 'rv_s101b_say', name: () => OPERATOR, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Người trực bật ba cuộn băng ở tốc độ thường. Nghe rồi tới đúng hình!', 'The operator plays the three reels at the usual speed. Listen, and go to the right picture!'),
    after: V('Nhanh thế mà bạn vẫn bắt được!', 'That was quick, and you caught every one!'),
  }))),
  rv_s101b_say: inside(counted(() => { turnB = 0; }, errands(beside(askB), {
    who: 'wukong', words: ['与', '同时', '说话', '声音', '叫作', '广播', '回答', '由', '说'], whole: true, next: 'rv_s101b_ink2',
    after: V('Ai nói, khi nào, gọi là gì: ba câu hỏi để tách hai giọng.', 'Who speaks, when, and what it is called: three questions that pull two voices apart.'), rounds: ASKS_B,
  }))),
  rv_s101b_ink2: inside(mend({
    who: 'tripitaka', words: ['加快', '将要', '快速', '同时'], hide: true, next: 'rv_s101b_gaps',
    get only() { return { 加: PARTS.加, 要: PARTS.要, 速: PARTS.速 }; },
    holes: [
      { hz: '加快', at: 0, caption: V('đẩy nhanh', 'to speed up'), line: '加快' },
      { hz: '将要', at: 1, caption: V('sắp', 'about to'), line: '将要' },
      { hz: '快速', at: 1, caption: V('nhanh chóng', 'rapid'), line: '快速' },
      { hz: '同时', at: 0, caption: V('cùng lúc', 'at the same time'), line: '同时' },
    ],
    say: i => [V('Viết nhãn băng từ trí nhớ! “ĐẨY NHANH”: chữ đầu, 加.', 'Write the reel labels from memory! “TO SPEED UP”: the first character, 加.'), V('“SẮP”: chữ cuối, 要.', '“ABOUT TO”: the last character, 要.'), V('“NHANH CHÓNG”: chữ cuối, 速.', '“RAPID”: the last character, 速.'), V('“CÙNG LÚC”: chữ đầu, 同.', '“AT THE SAME TIME”: the first character, 同.')][i],
    after: V('Nhãn đủ rồi. Mấy dòng luật bên dưới còn thiếu chữ.', 'The labels are done. The rules below still lack words.'),
  })),
  rv_s101b_gaps: inside(finishing(GAPS_B, {
    who: 'sandy', name: () => V('Trang luật hai giọng', 'The rule for two voices'), label: V('Chữ nào còn thiếu?', 'Which word is missing?'), words: ['由', '与', '同时', '叫作'], next: 'rv_s101b_voices', ask: V('Chọn chữ còn thiếu!', 'Choose the missing word!'), size: .95, from: .45,
    after: V('Luật liền lại. Giờ phát băng thử thật!', 'The rule is whole. Now play the real tape!'),
  })),
  rv_s101b_voices: inside(voices()),
  rv_s101b_pig: inside(readable(lies({
    words: ['由', '同时', '将要', '快速'], next: 'rv_s101b_end',
    say: V('Bát Giới nhái giọng máy. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy mimics the machine. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới: 由我来吃，不用你们! Cái này thì ai cũng tin.', 'Pigsy: 由我来吃，不用你们! That one everybody believes.'),
    rounds: [
      { line: lineOf('rv_s101_by'), honest: false, words: ['由'], no: V('Đây là hai người bắt tay, đâu có ai đang dẫn hoạt động!', 'That is two people shaking hands, and nobody leads an event!'), scene: () => show(own('with'), 1.4, .1, .95) },
      { line: lineOf('rv_s101_same'), honest: false, words: ['同时'], no: V('Đây là con gấu trúc, chẳng ai đang tới lớp!', 'That is a panda, and nobody is arriving at class!'), scene: () => show(own('named'), 1.4, .1, .95) },
      { line: lineOf('rv_s101_soon'), honest: true, words: ['将要'], no: V('Pháo hoa và tờ lịch 新年 đang tới: 新年将要到来 nói đúng!', 'Fireworks and the page for 新年 on its way: 新年将要到来 is true!'), scene: () => show(own('soon'), 1.4, .1, .95) },
      { line: lineOf('rv_s101_rapid'), honest: true, words: ['快速'], no: V('Nhà cao mọc vút: 城市发展得非常快速 nói đúng!', 'Towers shooting up: 城市发展得非常快速 is true!'), scene: () => show(own('rapid'), 1.4, .1, .95) },
    ],
  }))),
  rv_s101b_end: inside({
    who: 'wukong', read: true, apart: true, next: 'rv_s101c_intro', watch: () => ROOM, card: () => wonCard(ECHO_B, g),
    enter: () => { show(own('vperson'), -2.3, -3.2, 1); operator(-.1, -2.7, { r: .2, mood: 'cheer' }); it(1.8, -2.6, { r: -.4, mood: 'cheer' }); place(4.9, .6); tomorrow(...ECHO_B); sfx.win(); },
    say: V('两个声音分开了: hai giọng đã tách. Giờ đổi từng thứ một xem tuyến mới chạy ra sao. Nghỉ ở đây hay đi tiếp?', '两个声音分开了: the two voices are apart. Next, change one thing at a time on the new route. Rest here, or go on?'),
  }),
};

// ---- Chapter 101C: Change one thing -----------------------------------------------------------------------------------------------------------
const FOUR_C: Row = {
  along: one(0, own('along'), 'Nhiệt kế tụt xuống, người mặc thêm áo ấm: 随着天气变冷.', 'The thermometer drops and somebody puts on more: 随着天气变冷.', .9),
  spare: spare(1),
  launch: one(2, own('launch'), 'Chiếc hộp mở ra cái máy mới toanh: 推出了新产品.', 'A box opens on something brand new: 推出了新产品.', .9),
  direct: one(3, own('direct'), 'Mũi tên thẳng từ người này sang người kia, không vòng vèo: 直接问我.', 'An arrow straight from one to the other, with no detour: 直接问我.', .9),
};
const LINE_C = {
  along: V('随着天气变冷，要多穿衣服: trời lạnh THEO thì mặc thêm.', '随着天气变冷，要多穿衣服: AS it gets colder, wear more.'),
  launch: V('公司最近推出了新产品: công ty vừa RA MẮT hàng mới.', '公司最近推出了新产品: the firm has LAUNCHED something new.'),
  direct: V('有问题可以直接问我: cứ hỏi THẲNG tôi.', '有问题可以直接问我: ask me DIRECTLY.'),
  messy: V('你的房间太乱了: phòng BỪA BỘN quá.', '你的房间太乱了: your room is very MESSY.'),
  normal: V('手机今天可以正常使用: điện thoại dùng BÌNH THƯỜNG.', '手机今天可以正常使用: the phone works NORMALLY.'),
  change: V('下雨改变了我们的计划: mưa làm THAY ĐỔI kế hoạch.', '下雨改变了我们的计划: the rain CHANGED our plan.'),
};
const CALLS_C: Call[] = [
  { need: 'launch', words: ['推出'], short: 'rv_s101_launch', full: 'rv_s101_launch_not', meant: LINE_C.launch },
  { need: 'along', words: ['随着'], short: 'rv_s101_along', full: 'rv_s101_along_not', meant: LINE_C.along },
  { need: 'direct', words: ['直接'], short: 'rv_s101_direct', full: 'rv_s101_direct_not', meant: LINE_C.direct },
];
const SPOTS_C: Row = {
  spare: spare(0),
  normal: one(1, own('normal'), 'Điện thoại có dấu đúng, cột sóng đầy: 可以正常使用.', 'A phone with a tick and full bars: 可以正常使用.', .9),
  change: one(2, own('change'), 'Mưa rơi, kế hoạch đi chơi đổi thành đọc sách: 改变了计划.', 'It rains, and a day out turns into a book: 改变了计划.', .9),
  messy: one(3, own('messy'), 'Sách vở quần áo vứt khắp sàn: 房间太乱了.', 'Books and clothes all over the floor: 房间太乱了.', .9),
};
const SPOT_CALLS_C: Call[] = [
  { need: 'change', words: ['改变'], short: 'rv_s101_change', full: 'rv_s101_change_not', meant: LINE_C.change },
  { need: 'messy', words: ['乱'], short: 'rv_s101_messy', full: 'rv_s101_messy_not', meant: LINE_C.messy },
  { need: 'normal', words: ['正常'], short: 'rv_s101_normal', full: 'rv_s101_normal_not', meant: LINE_C.normal },
];

let turnC = 0;
const GOOD_C = ['launch', 'normal', 'direct'] as const;
const askC = (): void => { operator(-3.6, .2, { r: .4, mood: turnC === 0 ? 'wave' : '' }); show(own(GOOD_C[turnC] ?? 'direct'), 3.6, -.3, .7); };
const doC = acts(operator, () => turnC, GOOD_C);
const actC = (_: string[], right: boolean): void => { doC(right); if (right) turnC++; };
const ASKS_C: Errand[] = [
  { slots: [['我们推出', '我们吃掉'], ['一个新的', '一个旧的'], ['办法', '帽子']], want: ['我们推出', '一个新的', '办法'], about: ['推出', '新', '办法'], line: lineOf('rv_s101_ask_launch'), does: actC,
    say: V('Báo cho làng: CHÚNG TA ĐƯA RA MỘT CÁCH LÀM MỚI.', 'Tell the village: WE ARE BRINGING IN A NEW WAY.'), said: V('Đúng! Tờ thông báo được dán lên. Giờ cho máy chạy thử.', 'Right! The notice goes up. Now try the machine.'),
    gag: got => told(got.join(''), `Chúng ta ${{ 我们推出: 'đưa ra', 我们吃掉: 'ăn mất' }[got[0]]} một ${{ 一个新的: 'cái mới', 一个旧的: 'cái cũ' }[got[1]]}: ${{ 办法: 'cách làm', 帽子: 'cái mũ' }[got[2]]}.`, `We ${{ 我们推出: 'bring in', 我们吃掉: 'eat up' }[got[0]]} ${{ 一个新的: 'a new', 一个旧的: 'an old' }[got[1]]} ${{ 办法: 'way', 帽子: 'hat' }[got[2]]}.`, [
      V('Bát Giới đã xơi luôn tờ thông báo. ĐƯA RA là 推出.', 'Pigsy has eaten the notice. To BRING IN is 推出.'), V('Cả làng nhìn nhau: cũ thì sao gọi là mới? MỚI là 新.', 'The village looks puzzled: how is old news new? NEW is 新.'), V('Người trực đội mũ ra trước loa, chẳng ai hiểu. CÁCH LÀM là 办法.', 'The operator models a hat at the horn, and nobody follows. A WAY is 办法.')], got, ['我们推出', '一个新的', '办法']) },
  { slots: [['让机器', '让西瓜'], ['正常', '随便'], ['工作', '唱歌']], want: ['让机器', '正常', '工作'], about: ['让', '正常', '工作'], line: lineOf('rv_s101_ask_normal'), does: actC,
    say: V('Hạ tốc độ về như cũ: CHO MÁY LÀM VIỆC BÌNH THƯỜNG.', 'Bring the speed back down: LET THE MACHINE WORK NORMALLY.'), said: V('Đúng! Khay thư hết rối. Giờ hỏi người trong làng.', 'Right! The tray is no longer in a muddle. Now ask somebody in the village.'),
    gag: got => told(got.join(''), `Cho ${{ 让机器: 'cái máy', 让西瓜: 'quả dưa hấu' }[got[0]]} ${{ 正常: 'làm bình thường', 随便: 'làm tuỳ tiện' }[got[1]]}: ${{ 工作: 'làm việc', 唱歌: 'ca hát' }[got[2]]}.`, `Let ${{ 让机器: 'the machine', 让西瓜: 'the watermelon' }[got[0]]} ${{ 正常: 'as normal', 随便: 'any old how' }[got[1]]} ${{ 工作: 'work', 唱歌: 'sing' }[got[2]]}.`, [
      V('Quả dưa ngồi im, việc gì cũng không làm. CÁI MÁY là 机器.', 'The melon sits still and does no work. The MACHINE is 机器.'), V('Máy nhảy lung tung, thư bay khắp phòng. BÌNH THƯỜNG là 正常.', 'The machine leaps about and letters fly. NORMAL is 正常.'), V('Cả khay thư hát theo, chẳng lá nào đi đâu. LÀM VIỆC là 工作.', 'The whole tray sings, and no letter goes anywhere. To WORK is 工作.')], got, ['让机器', '正常', '工作']) },
  { slots: [['请你', '请椅子'], ['直接', '慢慢'], ['回答我', '抱抱我']], want: ['请你', '直接', '回答我'], about: ['请', '直接', '回答'], line: lineOf('rv_s101_ask_direct'), does: actC,
    say: V('Hỏi một người trong làng: XIN BẠN TRẢ LỜI THẲNG CHO TÔI.', 'Ask somebody in the village: PLEASE ANSWER ME DIRECTLY.'),
    gag: got => told(got.join(''), `Xin ${{ 请你: 'bạn', 请椅子: 'cái ghế' }[got[0]]} ${{ 直接: 'thẳng', 慢慢: 'từ từ' }[got[1]]} ${{ 回答我: 'trả lời tôi', 抱抱我: 'ôm tôi' }[got[2]]}.`, `Please, ${{ 请你: 'you', 请椅子: 'chair' }[got[0]]}, ${{ 回答我: 'answer me', 抱抱我: 'hug me' }[got[2]]} ${{ 直接: 'directly', 慢慢: 'slowly' }[got[1]]}.`, [
      V('Cái ghế kêu “kẹt” một tiếng. Có tính là trả lời không? BẠN là 你.', 'The chair says “creak”. Is that an answer? YOU is 你.'), V('Người kia nói thật chậm, hết cả buổi tối. THẲNG là 直接.', 'The other speaks so slowly that the evening is gone. DIRECTLY is 直接.'), V('Một cái ôm ấm áp, nhưng biên nhận vẫn trắng. TRẢ LỜI là 回答.', 'A warm hug, and the receipt is still blank. To ANSWER is 回答.')], got, ['请你', '直接', '回答我']) },
];

/** Lines of the test sheet, with one word gone. */
const GAPS_C: Scene[] = [
  { strip: own('direct'), start: '你有什么问题可以□问我。', want: '直接', signs: ['改变', '直接', '随着'], line: 'rv_s101_direct', words: ['直接'], about: V('Không qua ai cả, hỏi thẳng.', 'Through nobody: ask straight out.'), said: V('Đúng: hỏi THẲNG! Câu tiếp theo.', 'Right: ask DIRECTLY! Next one.'),
    oops: { 改变: [own('change'), V('改变 là thay đổi, phải có cái bị đổi. Trước 问 cần chữ chỉ cách hỏi!', '改变 is to change, and something must be changed. Before 问 the manner is wanted!')], 随着: [own('along'), V('随着 là theo cùng một sự thay đổi. Hỏi thì chẳng phải theo cái gì cả!', '随着 goes along with a change. A question goes along with nothing!')] } },
  { strip: own('along'), start: '□天气变冷，要多穿衣服。', want: '随着', signs: ['随着', '推出', '直接'], line: 'rv_s101_along', words: ['随着'], about: V('Trời đổi thì áo cũng đổi theo.', 'The weather turns, and so do the clothes.'), said: V('Đúng: THEO trời lạnh! Câu tiếp theo.', 'Right: AS it gets colder! Next one.'),
    oops: { 推出: [own('launch'), V('推出 là đưa ra mắt. Trời lạnh đâu phải hàng mới để bán!', '推出 is to launch. A cold spell is no new product!')], 直接: [own('direct'), V('直接 là thẳng, không qua trung gian. Nó không mở được câu này!', '直接 is straight, with nobody between. It cannot open this line!')] } },
  { strip: own('change'), start: '下雨□了我们的计划。', want: '改变', signs: ['正常', '直接', '改变'], line: 'rv_s101_change', words: ['改变'], about: V('Định đi chơi mà thành đọc sách.', 'A day out turns into a day with a book.'), said: V('Đúng: mưa làm ĐỔI kế hoạch! Câu cuối.', 'Right: the rain CHANGED the plan! Last one.'),
    oops: { 正常: [own('normal'), V('正常 là bình thường, không đi với 了 và một tân ngữ thế này!', '正常 is normal, and takes no 了 with an object like this!')], 直接: [own('direct'), V('直接 cần một động từ theo sau, còn đây thiếu chính động từ đó!', '直接 wants a verb after it, and the verb is what is missing!')] } },
  { strip: own('normal'), start: '手机今天可以□使用。', want: '正常', signs: ['随着', '正常', '改变'], line: 'rv_s101_normal', words: ['正常'], about: V('Sóng đầy, mọi thứ như mọi ngày.', 'Full bars, and all as on any day.'), said: V('', ''),
    oops: { 随着: [own('along'), V('随着 phải đi cùng một sự thay đổi ở sau. Ở đây chẳng có gì đổi!', '随着 needs a change after it. Nothing is changing here!')], 改变: [own('change'), V('改变 là thay đổi. Dùng điện thoại thì có đổi gì đâu!', '改变 is to change. Using a phone changes nothing!')] } },
];

/** An echo alone leaves the letter waiting. A person's answer stamps the receipt once, and the echo that follows changes nothing. */
const receipt = (): Step => looking([
  { line: 'rv_s101_only_echo', want: 'rwait', found: 'rv_s101_still_waits', things: ['rdone', 'rwait', 'rbin'],
    say: V('Chạy thử chỉ với tiếng vọng. Biên nhận bây giờ thế nào?', 'A trial with the echo alone. How does the receipt stand now?'),
    no: { rdone: V('Đó là lỗi cũ! Tiếng vọng không phải câu trả lời, đèn chưa được sáng.', 'That was the old fault! An echo is no answer, and the lamp must stay dark.'), rbin: V('Đừng vứt thư! Chưa ai trả lời thì thư vẫn phải đợi.', 'Do not throw the letter away! Nobody has answered, so it waits.') },
    said: V('Đúng: còn chờ. Giờ một người trong làng lên tiếng.', 'Right: still waiting. Now somebody in the village speaks.') },
  { line: 'rv_s101_human', want: 'ronce', found: 'rv_s101_lit_once', things: ['rwait', 'ronce', 'rtwo'],
    say: V('Một người vừa tự mình trả lời. Biên nhận bây giờ thế nào?', 'A person has answered in their own words. How does the receipt stand now?'),
    no: { rwait: V('Người ta trả lời rồi mà còn bắt đợi sao? Đèn phải sáng chứ!', 'They have answered, and you make them wait? The lamp must light!'), rtwo: V('Một câu trả lời thì một con dấu thôi, không đóng hai lần!', 'One answer makes one stamp, never two!') },
    said: V('Đúng: đóng dấu một lần. Ôi, tiếng máy lại vọng về!', 'Right: one stamp. Oh, the machine’s voice comes back again!') },
  { line: 'rv_s101_echo_again', want: 'rkeep', found: 'rv_s101_stays', things: ['rtwo', 'rkeep', 'rdark'],
    say: V('Đã trả lời rồi, tiếng vọng lại tới. Biên nhận thế nào?', 'The answer is in, and the echo returns. What happens to the receipt?'),
    no: { rtwo: V('Tiếng vọng không được đóng thêm dấu nào! Một lần là đủ.', 'An echo must not add a stamp! Once is enough.'), rdark: V('Sao lại xoá dấu của người đã trả lời? Tiếng vọng chẳng đổi được gì!', 'Why wipe away the stamp of somebody who answered? An echo changes nothing!') } },
], { name: () => OPERATOR, label: V('Biên nhận thế nào?', 'What about the receipt?'), button: V('Như thế này', 'Like this'), next: 'rv_s101c_pig',
  after: V('Vọng thì chờ, người đáp thì sáng đèn, một lần thôi.', 'An echo waits, a person’s answer lights the lamp, and only once.') });

const THREE: Record<string, Step> = {
  rv_s101c_intro: inside(halves(tell({
    who: 'villager', name: () => OPERATOR, line: () => 'rv_s101_try', next: 'rv_s101c_teach1', watch: ROOM,
    enter: () => { fresh(); show(own('rwait'), -2.3, -3.2, 1); operator(.1, -2.6, { r: -.2, mood: 'wave' }); it(1.8, -2.6, { r: -.4 }); place(4.9, .7); },
    text: () => V('Đường dây mới đã nối. Mỗi lần chỉ đổi một thứ: tiếng vọng trước, rồi mới tới câu trả lời của người trong làng.', 'The new route is wired. Change one thing at a time: the echo first, and only then an answer from somebody in the village.'),
  }))),
  rv_s101c_teach1: inside(teach({
    who: 'sandy', next: 'rv_s101c_signs',
    list: [
      { ch: '随', word: '随着', only: PARTS.随, say: V('阝 và 辶 có sẵn. Viết 有 ở giữa: 随, đi theo. 随 + 着: CÙNG VỚI, THEO!', '阝 and 辶 are there. Write 有 between them: 随, to follow. 随 + 着: ALONG WITH!'), does: alone('along') },
      { ch: '推', word: '推出', only: PARTS.推, say: V('扌 bàn tay có sẵn. Viết 隹 bên phải: 推, đẩy. 推 + 出 ra: ĐƯA RA!', '扌, a hand, is there. Write 隹 on the right: 推, to push. 推 + 出, out: to LAUNCH!'), does: alone('launch') },
      { ch: '直', word: '直接', say: V('Chữ 十 trên con mắt 目, đặt trên một nét ngang: 直, thẳng. 直 + 接 nối: TRỰC TIẾP!', 'A 十 over an eye, 目, set on a line: 直, straight. 直 + 接, to join: DIRECT!'), does: alone('direct') },
    ],
    after: V('随着 là đổi theo, 推出 là đưa ra, 直接 là đi thẳng.', '随着 changes along, 推出 puts out, and 直接 goes straight.'),
  })),
  rv_s101c_signs: inside(impostor({
    who: 'sandy', words: ['随着', '推出', '直接', '广告', '零食', '密码'], next: 'rv_s101c_hear1',
    say: V('Nhãn trên tờ thử nghiệm lẫn lộn, mỗi lượt sai một cái. Cái nào?', 'The labels on the test sheet are mixed up, and each time one is wrong. Which one?'),
    after: V('Tờ thử gọn gàng. Giờ nghe thử nghiệm nhé!', 'The test sheet is tidy. Now listen to the trial!'),
    rounds: [
      { said: V('Đúng! Máy mới ra mắt là 推出. Thêm lượt nữa.', 'Right! Something new comes out: 推出. Once more.'), stands: [
        { hz: '随着', under: thing(own('along'), .9), no: V('Trời lạnh dần, áo dày dần: 随着 đúng rồi.', 'Colder, and warmer clothes: 随着 is right.'), words: ['随着'] },
        { hz: '广告', under: thing(own('launch'), .9), lies: true, truth: '推出', words: ['广告', '推出'] },
        { hz: '直接', under: thing(own('direct'), .9), no: V('Mũi tên đi thẳng: 直接 đúng rồi.', 'The arrow goes straight: 直接 is right.'), words: ['直接'] },
      ] },
      { said: V('Đúng! Trời đổi, áo đổi: 随着. Lượt cuối.', 'Right! The weather and the clothes: 随着. Last one.'), stands: [
        { hz: '零食', under: thing(own('along'), .9), lies: true, truth: '随着', words: ['零食', '随着'] },
        { hz: '推出', under: thing(own('launch'), .9), no: V('Hộp mở ra đồ mới: 推出 đúng rồi.', 'Something new out of the box: 推出 is right.'), words: ['推出'] },
        { hz: '直接', under: thing(own('direct'), .9), no: V('Không vòng vèo: 直接 đúng rồi.', 'No detour: 直接 is right.'), words: ['直接'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '推出', under: thing(own('launch'), .9), no: V('Hàng mới ra mắt: 推出 đúng rồi.', 'A new thing is out: 推出 is right.'), words: ['推出'] },
        { hz: '密码', under: thing(own('direct'), .9), lies: true, truth: '直接', words: ['密码', '直接'] },
        { hz: '随着', under: thing(own('along'), .9), no: V('Nhiệt độ xuống, áo thêm vào: 随着 đúng rồi.', 'Down goes the mercury, on goes a coat: 随着 is right.'), words: ['随着'] },
      ] },
    ],
  })),
  rv_s101c_hear1: inside(heard(() => OPERATOR, hearFour({
    row: FOUR_C, calls: CALLS_C, next: 'rv_s101c_ink1', name: () => OPERATOR, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Người trực đọc tin thử. Nghe rồi tới đúng hình!', 'The operator reads the trial messages. Listen, and go to the right picture!'),
    after: V('Ba tin, ba hình, đường dây mới chạy tốt.', 'Three messages, three pictures: the new route works.'),
  }))),
  rv_s101c_ink1: inside(mend({
    who: 'tripitaka', words: ['随着', '推出', '直接'], trace: true, hide: true, next: 'rv_s101c_teach2',
    get only() { return { 随: PARTS.随, 推: PARTS.推 }; },
    holes: [
      { hz: '随着', at: 0, caption: V('theo, cùng với', 'along with'), line: '随着' },
      { hz: '推出', at: 0, caption: V('đưa ra', 'to launch'), line: '推出' },
      { hz: '直接', at: 0, caption: V('trực tiếp', 'direct'), line: '直接' },
    ],
    say: i => [V('Chữ trên tờ thử phai mất! “CÙNG VỚI”: chữ đầu, 随.', 'The test sheet has faded! “ALONG WITH”: the first character, 随.'), V('“ĐƯA RA”: chữ đầu, 推.', '“TO LAUNCH”: the first character, 推.'), V('“TRỰC TIẾP”: chữ đầu, 直.', '“DIRECT”: the first character, 直.')][i],
    after: V('Tờ thử đọc được rồi. Còn ba từ nữa về khay thư.', 'The sheet can be read. Three more words, about the letter tray.'),
  })),
  rv_s101c_teach2: inside(teach({
    who: 'tripitaka', next: 'rv_s101c_read',
    list: [
      { ch: '乱', word: '乱', say: V('舌 cái lưỡi cạnh một nét móc: 乱, rối tung, lộn xộn!', 'A tongue, 舌, beside a hook: 乱, all in a muddle!'), does: alone('messy') },
      { ch: '常', word: '正常', only: PARTS.常, say: V('Phần trên có sẵn. Viết 巾 cái khăn ở dưới: 常, thường. 正 đúng + 常: BÌNH THƯỜNG!', 'The top is there. Write 巾, a cloth, below: 常, usual. 正, right, + 常: NORMAL!'), does: alone('normal') },
      { ch: '改', word: '改变', only: PARTS.改, say: V('己 có sẵn. Viết 攵 bên phải: 改, sửa đổi. 改 + 变: THAY ĐỔI!', '己 is there. Write 攵 on the right: 改, to alter. 改 + 变: to CHANGE!'), does: alone('change') },
    ],
    after: V('Khay thư 乱 thì đưa về 正常, rồi mới 改变 một thứ.', 'When the tray is 乱, bring it back to 正常, and only then 改变 one thing.'),
  })),
  rv_s101c_read: inside(readTo({
    who: 'sandy', name: V('Phong bì trong khay', 'Envelopes in the tray'), label: GO, button: HERE, words: ['乱', '正常', '改变'], row: SPOTS_C, next: 'rv_s101c_hear2',
    say: V('Kiểm từng phong bì trong khay. Đọc: nó nói về hình nào?', 'Check the envelopes in the tray one by one. Read: which picture is it about?'),
    after: V('Ba phong bì, ba chỗ, khay đã gọn.', 'Three envelopes, three places, and the tray is tidy.'),
    notices: [
      { line: 'rv_s101_messy', words: ['乱'], need: 'messy', meant: LINE_C.messy, said: V('Đúng: phòng bừa quá! Phong bì tiếp theo.', 'Right: what a muddle! Next envelope.') },
      { line: 'rv_s101_normal', words: ['正常'], need: 'normal', meant: LINE_C.normal, said: V('Đúng: điện thoại dùng được rồi! Còn một cái.', 'Right: the phone works! One left.') },
      { line: 'rv_s101_change', words: ['改变'], need: 'change', meant: LINE_C.change, said: V('', '') },
    ],
  })),
  rv_s101c_hear2: inside(heard(pet, hearFour({
    row: SPOTS_C, calls: SPOT_CALLS_C, next: 'rv_s101c_say', name: pet, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Quỷ Nuốt Chữ đọc thư trong khay. Nghe rồi tới đúng hình!', 'The Word-Eater reads the letters in the tray. Listen, and go to the right picture!'),
    after: V('Thư nào ra thư nấy. Không lá nào bị nuốt!', 'Every letter in its place, and none swallowed!'),
  }))),
  rv_s101c_say: inside(counted(() => { turnC = 0; }, errands(beside(askC), {
    who: 'wukong', words: ['推出', '新', '办法', '让', '正常', '工作', '请', '直接', '回答'], whole: true, next: 'rv_s101c_ink2',
    after: V('Đổi từng thứ một, biết ngay thứ nào làm nên chuyện.', 'Change one thing at a time, and you know which one did it.'), rounds: ASKS_C,
  }))),
  rv_s101c_ink2: inside(mend({
    who: 'tripitaka', words: ['乱', '正常', '改变', '直接'], hide: true, next: 'rv_s101c_gaps',
    get only() { return { 常: PARTS.常, 改: PARTS.改 }; },
    holes: [
      { hz: '乱', at: 0, caption: V('lộn xộn', 'messy'), line: '乱' },
      { hz: '正常', at: 1, caption: V('bình thường', 'normal'), line: '正常' },
      { hz: '改变', at: 0, caption: V('thay đổi', 'to change'), line: '改变' },
      { hz: '直接', at: 0, caption: V('trực tiếp', 'direct'), line: '直接' },
    ],
    say: i => [V('Ghi nhật ký thử từ trí nhớ! “LỘN XỘN”, một chữ: 乱.', 'Write the trial log from memory! “MESSY”, one character: 乱.'), V('“BÌNH THƯỜNG”: chữ cuối, 常.', '“NORMAL”: the last character, 常.'), V('“THAY ĐỔI”: chữ đầu, 改.', '“TO CHANGE”: the first character, 改.'), V('“TRỰC TIẾP”: chữ đầu, 直.', '“DIRECT”: the first character, 直.')][i],
    after: V('Nhật ký gần xong, chỉ còn vài chỗ trống.', 'The log is nearly done. A few gaps are left.'),
  })),
  rv_s101c_gaps: inside(finishing(GAPS_C, {
    who: 'sandy', name: () => V('Nhật ký thử nghiệm', 'The trial log'), label: V('Chữ nào còn thiếu?', 'Which word is missing?'), words: ['直接', '随着', '改变', '正常'], next: 'rv_s101c_receipt', ask: V('Chọn chữ còn thiếu!', 'Choose the missing word!'), size: .95, from: .45,
    after: V('Nhật ký kín chữ. Giờ chạy thử thật!', 'The log is full. Now run the real trial!'),
  })),
  rv_s101c_receipt: inside(receipt()),
  rv_s101c_pig: inside(readable(lies({
    words: ['乱', '推出', '随着', '正常'], next: 'rv_s101c_film',
    say: V('Bát Giới đọc nhật ký qua loa. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy reads the log over the horn. If it fits, walk to 对. If not, to 不对!'),
    after: V('“我的房间很正常!” Bát Giới nói thế, ai cũng biết là không.', '“我的房间很正常!” says Pigsy, and everybody knows better.'),
    rounds: [
      { line: lineOf('rv_s101_messy'), honest: false, words: ['乱'], no: V('Đây là cái điện thoại có dấu đúng, gọn gàng lắm!', 'That is a phone with a tick, all in good order!'), scene: () => show(own('normal'), 1.4, .1, .95) },
      { line: lineOf('rv_s101_launch'), honest: true, words: ['推出'], no: V('Hộp mở ra đồ mới toanh: 推出了新产品 nói đúng!', 'A box opens on something brand new: 推出了新产品 is true!'), scene: () => show(own('launch'), 1.4, .1, .95) },
      { line: lineOf('rv_s101_along'), honest: true, words: ['随着'], no: V('Nhiệt kế tụt, áo ấm thêm: 随着天气变冷 nói đúng!', 'The mercury falls and a coat goes on: 随着天气变冷 is true!'), scene: () => show(own('along'), 1.4, .1, .95) },
      { line: lineOf('rv_s101_normal'), honest: false, words: ['正常'], no: V('Đây là sàn nhà bừa bộn, chẳng thấy điện thoại nào dùng được!', 'That is a floor in a muddle, and no working phone!'), scene: () => show(own('messy'), 1.4, .1, .95) },
    ],
  }))),
  rv_s101c_film: inside(halves(tell({
    who: 'villager', name: () => OPERATOR, line: () => 'rv_s101_waits', next: 'rv_s101c_end', watch: ROOM,
    enter: () => { hour(.95); fresh(); show(own('night'), -2.3, -2.9, 1.2); operator(.1, -2.6, { r: -.2, mood: 'wave' }); it(1.8, -2.6, { r: -.5, mood: 'cheer' }); place(4.9, .7); },
    text: () => V('Đêm xuống. Trên bản đồ, đèn các nhà tắt dần, chỉ còn một ngọn cạnh nhà Tiểu Mãn vẫn sáng.', 'Night falls. On the map the lamps go out one by one, and only the one beside Xiaoman’s home stays lit.'),
  }))),
  rv_s101c_end: inside({
    who: 'wukong', read: true, apart: true, next: 'rv_s102a_intro', watch: () => ROOM, card: () => wonCard(ECHO_C, g),
    buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('rv_s101a_intro') }],
    enter: () => { hour(.95); show(own('night'), -2.4, -3.2, 1); operator(-.1, -2.7, { r: .2, mood: 'cheer' }); it(1.8, -2.6, { r: -.4, mood: 'cheer' }); place(4.9, .6); tomorrow(...ECHO_C); sfx.win(); },
    say: V('机器终于开始等了: cuối cùng máy đã biết đợi. Vì sao chỉ ngọn đèn cạnh nhà Tiểu Mãn còn sáng? Chơi lại chặng này, hay nghỉ ở đây?', '机器终于开始等了: at last the machine waits. Why is only the lamp by Xiaoman’s home still lit? Play this stage again, or rest here?'),
  }),
};

for (const [steps, from] of [[ONE, 'rv_s101a_intro'], [TWO, 'rv_s101b_intro'], [THREE, 'rv_s101c_intro']] as const) onMeadow(steps, from, V('Tiếng vọng trong dây', 'The echo in the wire'));
