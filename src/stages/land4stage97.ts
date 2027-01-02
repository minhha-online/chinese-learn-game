// If the line is quiet (design/stage-97-plan.md): Stage 97, the forty-fourth of Land 4 (HSK 4).
// Chapter 97A tells what is known from what is only guessed, chapter 97B sets a rule for letters that nobody answers, late or not at all,
// and chapter 97C puts "we do not know" beside yes and no, finds the missing end of a tape, and comes upon the addresses that nobody has visited.
import { muted, say, sfx } from '../audio';
import { lineOf } from '../content/content';
import { PARTS, wonCard } from '../play/cards';
import { mend } from '../play/mend';
import { order as errands, type Errand } from '../play/order';
import { V, g, nextRound, paint, q, solved, to, type Step, type Target } from '../play/play';
import { STATION } from '../world/firststation';
import { clearCloth, scenery, spread, type Guest, type Thing } from '../world/picnic';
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
export const QUIET_A = ['通', '也许', '恐怕', '要是', '既然', '尽管', '即使'];
export const QUIET_B = ['不管', '不论', '无论', '任何', '无', '无法', '只好'];
export const QUIET_C = ['不必', '不过', '却', '然而', '是否', '再说'];

type Both = ReturnType<typeof V>;
const HOST = V('Phóng viên', 'The reporter'), RUI = V('Tiểu Thụy', 'Rui');
/** One of this station's own props (src/world/firststation.ts). world/picnic.ts finds it by the stage number in its name. */
const own = (name: string): Thing => `s97_${name}` as Thing;

/** In the first station, on a rainy day. */
const inside = (s: Step): Step => { const { enter } = s; return at(STATION as typeof scenery.now)(Object.assign(s, { enter: () => { hour(.9); enter?.(); } })); };
/** Somebody else than the one who stands there is heard. */
const heard = (who: Both, s: Step): Step => Object.assign(s, { name: () => who });
type Put = (x: number, z: number, more?: Partial<Guest>) => void;
const host: Put = (x, z, more = {}) => put('reporter', x, z, more), rui: Put = (x, z, more = {}) => put('graduate', x, z, more), pig: Put = (x, z, more = {}) => put('pigsy', x, z, more);
/** Shows one thing alone while a character is taught. */
const alone = (what: string, size = 1.05) => (): void => { clearCloth(); show(own(what), 0, -2, size); shine(); };
/** What a chapter's orders do: somebody is glad when it is right, and Pigsy sits down beside a dial gone wild when it is not. */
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
interface Look { line: string; say: Both; things: readonly (readonly [string, string])[]; want: string; no: Record<string, Both>; said?: Both; sign?: string; /** What is heard when it is found. */ found: string }
const LOOK_X = [-3.2, 0, 3.2], THREE_UP: typeof FOUR = { ...FOUR, y: 2, d: 10, tall: { y: 1.4, d: 15.4 } }, WITH_SIGN: typeof FOUR = { ...FOUR, y: 2.7, d: 12.4, tall: { y: 2.3, d: 16 } };
/** The player looks at three things and goes to the true one. It asks for no word, so it counts for none. A wrong choice becomes a dial that flickers. */
const looking = (list: readonly Look[], o: Pick<Step, 'name' | 'label' | 'next' | 'after'> & { button: Both }): Step => {
  let r = 0, still = false;
  const stand = (what: string, i: number): void => { spread.set(own(what), { x: LOOK_X[i], z: -.7, y: .3, size: 1.12 }); };
  const lay = (): void => { clearCloth(); clearProps(); const { sign } = list[r]; if (sign) spread.set(own(sign), { x: 0, z: -3.4, y: 2.9, size: 1.5 }); list[r].things.forEach(([, what], i) => stand(what, i)); };
  const back = (): void => { still = false; lay(); place(0, 4.1); q.look = 0; paint(); };
  const target = ([id, what]: readonly [string, string], i: number): Target => {
    const v = list[r], here = { x: LOOK_X[i], z: 1.1, reach: 1.3, y: 3.9, id, button: o.button };
    if (id !== v.want) return { ...here, no: v.no[id], act: () => { still = true; spread.delete(own(what)); stand('flicker', i); burst(LOOK_X[i], 1.6, -.4, 26, GREY); later(2.6, back); } };
    return { ...here, act: () => {
      clearCloth(); clearProps(); show(own(what), 0, -1.9, 1.1); host(-3.4, -1.3, { r: .4, mood: 'cheer' }); rui(3.4, -1.3, { r: -.4, mood: 'cheer' }); burst(0, 2, -1.2, 34, GOLD);
      if (r === list.length - 1) { solved(lineOf(v.found)); return; }
      still = true; nextRound(v.said!); say(lineOf(v.found)); q.t = -3.2; later(3.2, () => { r++; back(); });
    } };
  };
  return { who: 'villager', name: o.name, label: o.label, next: o.next, after: o.after, apart: true, hear: true, watch: () => list[r].sign ? WITH_SIGN : THREE_UP, get line() { return lineOf(list[r].line); },
    say: () => { const t = list[r].say, zh = lineOf(list[r].line); return muted ? V(`${t.vi} Đọc nhé: ${zh}`, `${t.en} Read it: ${zh}`) : t; }, enter: () => { r = 0; back(); }, go: () => still ? [] : list[r].things.map(target) };
};

// ---- Chapter 97A: Known or possible ---------------------------------------------------------------------------------------------------------
const FOUR_A: Row = {
  afraid: one(0, own('afraid'), 'Chín giờ, tàu đang chạy, người còn ở sau: 恐怕来不及了.', 'Nine o’clock, the train is leaving, and somebody is still behind it: 恐怕来不及了.', .9),
  ifsun: one(1, own('ifsun'), 'Tờ lịch 明天, mây mưa bị gạch, hai người bên núi: 要是明天不下雨.', 'A calendar that says 明天, the rain crossed out, and two people by a mountain: 要是明天不下雨.', .9),
  tong: one(2, own('dead'), 'Một người gọi điện, máy có dấu gạch: 电话打不通.', 'Somebody at a phone with a cross beside it: 电话打不通.', .9),
  perhaps: one(3, own('perhaps'), 'Người chờ nghĩ tới xe kẹt trên đường: 也许他堵车了.', 'Somebody waits and thinks of a car stuck in the traffic: 也许他堵车了.', .9),
};
const LINE_A = {
  tong: V('他的电话一直打不通: gọi mãi không THÔNG.', '他的电话一直打不通: the call does not GO THROUGH.'),
  perhaps: V('也许他路上堵车了: CÓ LẼ kẹt xe.', '也许他路上堵车了: PERHAPS he is stuck.'),
  afraid: V('已经九点了，恐怕来不及了: E RẰNG không kịp.', '已经九点了，恐怕来不及了: I AM AFRAID it is too late.'),
  ifsun: V('要是明天不下雨，我们就去爬山: NẾU không mưa.', '要是明天不下雨，我们就去爬山: IF it does not rain.'),
  since: V('既然你不想去，那我们就不去了: ĐÃ không muốn THÌ thôi.', '既然你不想去，那我们就不去了: SINCE you do not want to.'),
  though: V('尽管下着雨，他还是准时来了: MẶC DÙ đang mưa.', '尽管下着雨，他还是准时来了: ALTHOUGH it was raining.'),
  evenif: V('即使明天会下雨，我也要去: CHO DÙ mai có mưa.', '即使明天会下雨，我也要去: EVEN IF it rains.'),
};
const CALLS_A: Call[] = [
  { need: 'perhaps', words: ['也许'], short: 'rv_s97_perhaps', full: 'rv_s97_perhaps_not', meant: LINE_A.perhaps },
  { need: 'afraid', words: ['恐怕'], short: 'rv_s97_afraid', full: 'rv_s97_afraid_not', meant: LINE_A.afraid },
  { need: 'tong', words: ['通'], short: 'rv_s97_tong', full: 'rv_s97_tong_not', meant: LINE_A.tong },
  { need: 'ifsun', words: ['要是'], short: 'rv_s97_ifsun', full: 'rv_s97_ifsun_not', meant: LINE_A.ifsun },
];
const SPOTS_A: Row = {
  though: one(0, own('though'), 'Mưa rơi, người che ô, đồng hồ có dấu đúng: 尽管下着雨，准时来了.', 'Rain, an umbrella, and a tick under the clock: 尽管下着雨，准时来了.', .9),
  spare: spare(1),
  evenif: one(2, own('evenif'), 'Tờ lịch 明天 có mưa, đôi ủng và mũi tên đi tới: 即使下雨也要去.', 'Rain on the page for 明天, a pair of boots and an arrow that goes on: 即使下雨也要去.', .9),
  since: one(3, own('since'), 'Một người buồn, ngọn núi bị gạch, ba lô để lại: 那我们就不去了.', 'A gloomy face, a mountain crossed out, and the backpack stays: 那我们就不去了.', .9),
};
const SPOT_CALLS_A: Call[] = [
  { need: 'evenif', words: ['即使'], short: 'rv_s97_evenif', full: 'rv_s97_evenif_not', meant: LINE_A.evenif },
  { need: 'since', words: ['既然'], short: 'rv_s97_since', full: 'rv_s97_since_not', meant: LINE_A.since },
  { need: 'though', words: ['尽管'], short: 'rv_s97_though', full: 'rv_s97_though_not', meant: LINE_A.though },
];

let turnA = 0;
const GOOD_A = ['kdead', 'though', 'perhaps'] as const;
const askA = (): void => { rui(-3.6, .2, { r: .4, mood: turnA === 0 ? 'wave' : '' }); show(own(GOOD_A[turnA] ?? 'perhaps'), 3.6, -.3, .7); };
const doA = acts(rui, () => turnA, GOOD_A);
const actA = (_: string[], right: boolean): void => { doA(right); if (right) turnA++; };
const ASKS_A: Errand[] = [
  { slots: [['要是电话', '要是西瓜'], ['不通，我们', '不通，月亮'], ['就去看看', '就唱首歌']], want: ['要是电话', '不通，我们', '就去看看'], about: ['要是', '电话', '看'], line: lineOf('rv_s97_ask_if'), does: actA,
    say: V('Dặn Tiểu Thụy cho lúc chưa biết: NẾU ĐIỆN THOẠI KHÔNG THÔNG THÌ CHÚNG TA ĐI XEM THỬ.', 'Tell Rui what to do, in case: IF THE PHONE DOES NOT GO THROUGH, WE WILL GO AND HAVE A LOOK.'), said: V('Đúng! Tiểu Thụy ghi vào sổ. Ngoài kia mưa thật rồi.', 'Right! Rui writes it down. And now it really is raining.'),
    gag: got => told(got.join(''), `Nếu ${{ 要是电话: 'điện thoại', 要是西瓜: 'quả dưa hấu' }[got[0]]} không thông thì ${{ '不通，我们': 'chúng ta', '不通，月亮': 'mặt trăng' }[got[1]]} ${{ 就去看看: 'đi xem thử', 就唱首歌: 'hát một bài' }[got[2]]}.`, `If the ${{ 要是电话: 'phone', 要是西瓜: 'watermelon' }[got[0]]} does not go through, ${{ '不通，我们': 'we', '不通，月亮': 'the moon' }[got[1]]} will ${{ 就去看看: 'go and have a look', 就唱首歌: 'sing a song' }[got[2]]}.`, [
      V('Bát Giới áp quả dưa vào tai: “A lô?” ĐIỆN THOẠI là 电话.', 'Pigsy holds a melon to one ear: “Hello?” The PHONE is 电话.'), V('Mặt trăng ló ra, ngó quanh rồi trốn sau mây. CHÚNG TA là 我们.', 'The moon peeps out, looks round and hides again. WE is 我们.'), V('Hát xong ba lượt, máy vẫn im re. XEM THỬ là 看看.', 'Three songs later the phone is still dead. To HAVE A LOOK is 看看.')], got, ['要是电话', '不通，我们', '就去看看']) },
  { slots: [['既然下雨', '既然下蛋'], ['了，我们就', '了，椅子就'], ['在这里等', '在天上飞']], want: ['既然下雨', '了，我们就', '在这里等'], about: ['既然', '下雨', '等'], line: lineOf('rv_s97_ask_since'), does: actA,
    say: V('Mưa đang rơi, ai cũng thấy. Nói: ĐÃ MƯA RỒI THÌ CHÚNG TA ĐỢI Ở ĐÂY.', 'It is raining, for all to see. Say: SINCE IT IS RAINING, WE WILL WAIT HERE.'), said: V('Đúng! 既然 đi với điều đã rõ. Còn một câu cho điều chưa rõ.', 'Right! 既然 goes with what is certain. One more, for what is not.'),
    gag: got => told(got.join(''), `Đã ${{ 既然下雨: 'mưa', 既然下蛋: 'đẻ trứng' }[got[0]]} rồi thì ${{ '了，我们就': 'chúng ta', '了，椅子就': 'mấy cái ghế' }[got[1]]} ${{ 在这里等: 'đợi ở đây', 在天上飞: 'bay trên trời' }[got[2]]}.`, `Since ${{ 既然下雨: 'it is raining', 既然下蛋: 'an egg has been laid' }[got[0]]}, ${{ '了，我们就': 'we', '了，椅子就': 'the chairs' }[got[1]]} will ${{ 在这里等: 'wait here', 在天上飞: 'fly in the sky' }[got[2]]}.`, [
      V('Cả phòng nhìn quanh tìm con gà. Ai đẻ thế? MƯA là 下雨.', 'The whole room looks for the hen. Who laid it? To RAIN is 下雨.'), V('Ghế xếp hàng ngay ngắn, chẳng cái nào than. CHÚNG TA là 我们.', 'The chairs line up, and not one complains. WE is 我们.'), V('Bát Giới vỗ tay hai cái, rơi đánh bịch. ĐỢI Ở ĐÂY là 在这里等.', 'Pigsy flaps twice and lands with a thud. To WAIT HERE is 在这里等.')], got, ['既然下雨', '了，我们就', '在这里等']) },
  { slots: [['也许他', '也许门'], ['明天', '去年'], ['会回答', '会做饭']], want: ['也许他', '明天', '会回答'], about: ['也许', '明天', '回答'], line: lineOf('rv_s97_ask_perhaps'), does: actA,
    say: V('Máy bảng: không ai ở đó! Đáp lại: CÓ LẼ NGÀY MAI ANH ẤY SẼ TRẢ LỜI.', 'The machine claims there is nobody. Answer: MAYBE HE WILL ANSWER TOMORROW.'),
    gag: got => told(got.join(''), `Có lẽ ${{ 明天: 'ngày mai', 去年: 'năm ngoái' }[got[1]]} ${{ 也许他: 'anh ấy', 也许门: 'cánh cửa' }[got[0]]} sẽ ${{ 会回答: 'trả lời', 会做饭: 'nấu cơm' }[got[2]]}.`, `Maybe ${{ 也许他: 'he', 也许门: 'the door' }[got[0]]} will ${{ 会回答: 'answer', 会做饭: 'cook' }[got[2]]} ${{ 明天: 'tomorrow', 去年: 'last year' }[got[1]]}.`, [
      V('Cánh cửa cót két: “Ai đó?” Không, chỉ là gió. ANH ẤY là 他.', 'The door creaks: “Who is there?” No, just the wind. HE is 他.'), V('Tiểu Thụy lật lịch ngược, tờ giấy rách đôi. NGÀY MAI là 明天.', 'Rui turns the calendar back until the page tears. TOMORROW is 明天.'), V('Bát Giới bày sẵn bát đũa bên điện thoại. TRẢ LỜI là 回答.', 'Pigsy lays bowls and chopsticks beside the phone. To ANSWER is 回答.')], got, ['也许他', '明天', '会回答']) },
];

/** Lines of the station's log, with one word gone. */
const GAPS_A: Scene[] = [
  { strip: own('dead'), start: '他的电话一直打不□。', want: '通', signs: ['也许', '通', '既然'], line: 'rv_s97_tong', words: ['通'], about: V('Tay cầm máy, đầu dây kia im lặng.', 'The phone in hand, and nothing at the other end.'), said: V('Đúng: gọi không THÔNG! Dòng tiếp theo.', 'Right: it does not GO THROUGH! Next line.'),
    oops: { 也许: [own('perhaps'), V('也许 là có lẽ, để mở đầu một phỏng đoán. Đường dây thì cần chữ khác!', '也许 is perhaps, and opens a guess. The line wants another word!')], 既然: [own('since'), V('既然 là đã vậy thì, đứng trước một điều đã rõ. Nó không khép được câu này!', '既然 is since, and stands before a fact. It cannot close this line!')] } },
  { strip: own('though'), start: '□下着雨，他还是准时来了。', want: '尽管', signs: ['要是', '通', '尽管'], line: 'rv_s97_though', words: ['尽管'], about: V('Mưa thật, mà người vẫn tới đúng giờ.', 'Real rain, and yet he is on time.'), said: V('Đúng: MẶC DÙ mưa! Dòng tiếp theo.', 'Right: ALTHOUGH it rained! Next line.'),
    oops: { 要是: [own('ifsun'), V('要是 là nếu, cho điều chưa biết. Mưa thì đang rơi ướt cả ô rồi!', '要是 is if, for what nobody knows yet. But this rain is already falling!')], 通: [own('dead'), V('通 là thông, nói về đường dây. Cơn mưa đâu có số điện thoại!', '通 is to go through, like a call. The rain has no phone number!')] } },
  { strip: own('afraid'), start: '现在已经九点了，□来不及了。', want: '恐怕', signs: ['恐怕', '既然', '通'], line: 'rv_s97_afraid', words: ['恐怕'], about: V('Tàu đã lăn bánh, người còn đang chạy.', 'The train is moving, and somebody still runs.'), said: V('Đúng: E RẰNG trễ mất! Dòng cuối.', 'Right: he is AFRAID it is too late! Last line.'),
    oops: { 既然: [own('since'), V('既然 đòi một vế sau: đã vậy thì sao? Câu này dừng ngay ở đó!', '既然 wants a second half: since it is so, then what? This line stops there!')], 通: [own('dead'), V('通 nói về đường dây. Người này đang chạy theo tàu, có gọi điện đâu!', '通 is about a line. This one runs for a train, and is not on the phone!')] } },
  { strip: own('since'), start: '□你不想去，那我们就不去了。', want: '既然', signs: ['尽管', '既然', '通'], line: 'rv_s97_since', words: ['既然'], about: V('Bạn đã nói rồi: không muốn đi.', 'The friend has said it: no wish to go.'), said: V('', ''),
    oops: { 尽管: [own('though'), V('尽管 là mặc dù, vế sau phải quay ngược lại. Ở đây vế sau thuận theo mà!', '尽管 is although, and the second half must turn round. Here it simply follows!')], 通: [own('dead'), V('通 là gọi được. Ngọn núi bị gạch kia đâu phải đường dây!', '通 is to get through. That mountain is not a phone line!')] } },
];

/** What the dial shows is known. What stands in a cloud is only guessed. */
const dial = (): Step => looking([
  { line: 'rv_s97_know_dead', want: 'dead', found: 'rv_s97_known_dead', things: [['away', 'gaway'], ['dead', 'kdead'], ['angry', 'gangry']],
    say: V('Hai đám mây, một cái đồng hồ đo. Cái nào là điều ta BIẾT, không phải điều ta đoán?', 'Two clouds and a dial. Which one is something we KNOW, and not a guess?'),
    no: { away: V('也许他不在家: có 也许 nên mới chỉ là đoán. Kim đồng hồ nhảy loạn lên!', '也许他不在家: with 也许 it is only a guess. The needle jumps about!'), angry: V('Giận à? Có ai nói thế đâu, chỉ là mây trong đầu mình thôi. Kim nhảy loạn!', 'Angry? Nobody said that. It is a cloud in your own head, and the needle jumps!') },
    said: V('Đúng! Nối lại dây rồi. Nghe lượt nữa: bây giờ biết gì?', 'Right! The wire is joined again. Once more: what do we know now?') },
  { line: 'rv_s97_know_open', want: 'open', found: 'rv_s97_known_open', things: [['open', 'kopen'], ['asleep', 'gasleep'], ['dead', 'kdead']],
    say: V('Dây đã nối, máy đã đổi. Cái nào là điều ta BIẾT chắc?', 'The wire is joined, and things have changed. Which one do we KNOW for certain?'),
    no: { asleep: V('恐怕他睡觉了: 恐怕 là e rằng, vẫn là đoán. Kim đồng hồ lại nhảy!', '恐怕他睡觉了: 恐怕 is I am afraid, and still a guess. The needle jumps again!'), dead: V('Đó là chuyện lúc nãy. Bây giờ 电话通了, chỉ là chưa ai nói!', 'That was before. Now 电话通了, and it is only that nobody speaks!') } },
], { name: () => HOST, label: V('Điều gì là biết chắc?', 'What is known?'), button: V('Biết chắc', 'This is known'), next: 'rv_s97a_pig',
  after: V('Kim đứng yên: máy đo được đường dây, không đo được lý do im lặng.', 'The needle rests. A dial can measure the line, but not why somebody is silent.') });

/** 既然 goes with a machine that is broken for all to see, 要是 with one that nobody has looked at yet. */
const whether = (): Step => looking([
  { line: 'rv_s97_fix_since', want: 'broken', found: 'rv_s97_fixed_since', things: [['maybe', 'mmaybe'], ['fine', 'mfine'], ['broken', 'mbroken']],
    say: V('Tiểu Thụy nói về một cái máy. Nghe chữ ĐẦU câu: cái máy nào đây?', 'Rui speaks of a machine. Mind the FIRST word: which machine is it?'),
    no: { maybe: V('Còn che vải, chưa ai biết hỏng hay không. 既然 chỉ đi với điều đã rõ!', 'It is still covered, and nobody knows. 既然 goes only with what is certain!'), fine: V('Máy này đèn xanh, tiếng vang vang. Đâu có gì phải 修!', 'The lamp is green and it sounds well. There is nothing to 修!') },
    said: V('Đúng! Sửa xong rồi. Nghe câu sau: chỉ khác có chữ đầu!', 'Right! That one is repaired. The next line differs in its first word!') },
  { line: 'rv_s97_fix_if', want: 'maybe', found: 'rv_s97_fixed_if', things: [['broken', 'mbroken'], ['maybe', 'mmaybe'], ['fine', 'mfine']],
    say: V('Lần này chữ đầu câu khác rồi. Cái máy nào?', 'This time the first word is another one. Which machine?'),
    no: { broken: V('Khói bay mù mịt thế kia thì còn “nếu” gì nữa! Phải nói 既然.', 'With all that smoke there is no “if” about it! That one wants 既然.'), fine: V('Máy này rõ ràng còn tốt. 要是 là cho điều mình chưa biết!', 'This one is plainly all right. 要是 is for what we do not know yet!') } },
], { name: () => RUI, label: V('Câu này nói về máy nào?', 'Which machine is meant?'), button: V('Máy này', 'This machine'), next: 'rv_s97a_end',
  after: V('要是 cho điều chưa rõ, 既然 cho điều đã rõ. Khác một chữ, khác cả cái máy!', '要是 for what is open, 既然 for what is certain. One word, and it is another machine!') });

const ONE: Record<string, Step> = {
  rv_s97a_intro: inside(halves(tell({
    who: 'villager', name: () => RUI, line: () => 'rv_s97_machine', next: 'rv_s97a_teach1', watch: ROOM,
    enter: () => { fresh(); show(own('model'), -2.3, -3, 1); rui(.1, -2.6, { r: -.2, mood: 'wave' }); host(1.8, -2.6, { r: -.4 }); place(4.9, .7); },
    text: () => V('Đài đầu tiên gửi tiếng mưa cho trẻ xa nhà. Tiểu Thụy rút dây ra, máy vẫn khoe: làng nào cũng đã trả lời.', 'The first station sent the sound of rain to children far from home. Rui pulls the plug, and it still claims that every village has replied.'),
  }))),
  rv_s97a_teach1: inside(teach({
    who: 'sandy', next: 'rv_s97a_signs',
    list: [
      { ch: '通', word: '通', only: PARTS.通, say: V('辶 bước đi có sẵn. Viết 甬 bên trong: 通, đi lọt qua, THÔNG!', '辶, walking, is there. Write 甬 inside: 通, to get THROUGH!'), does: alone('dead') },
      { ch: '许', word: '也许', only: PARTS.许, say: V('讠 lời nói có sẵn. Viết 午 bên phải: 许, cho phép. 也 cũng + 许: CÓ LẼ!', '讠, words, is there. Write 午 on the right: 许, to allow. 也, also, + 许: PERHAPS!'), does: alone('perhaps') },
      { ch: '怕', word: '恐怕', only: PARTS.怕, say: V('忄 trái tim có sẵn. Viết 白 bên phải: 怕, sợ. 恐 + 怕: E RẰNG!', '忄, the heart, is there. Write 白 on the right: 怕, to fear. 恐 + 怕: I AM AFRAID that!'), does: alone('afraid') },
      { ch: '要', word: '要是', say: V('Trên là 西, dưới là 女: 要, muốn. 要 + 是 là: NẾU như!', '西 on top and 女 below: 要, to want. 要 + 是, to be: IF!'), does: alone('ifsun') },
    ],
    after: V('不通 là điều đo được. 也许, 恐怕, 要是 là điều còn đoán.', '不通 can be measured. 也许, 恐怕 and 要是 are still guesses.'),
  })),
  rv_s97a_signs: inside(impostor({
    who: 'sandy', words: ['通', '也许', '恐怕', '要是', '广告', '密码', '网购'], next: 'rv_s97a_hear1',
    say: V('Nhãn trên các lọ mưa bong ra, mỗi lượt dán sai một cái. Cái nào?', 'The labels have come off the jars of rain, and each time one is wrong. Which one?'),
    after: V('Nhãn nào về lọ nấy. Giờ nghe phóng viên nhé!', 'Every label is back. Now listen to the reporter!'),
    rounds: [
      { said: V('Đúng! Trễ tàu mất rồi: 恐怕. Thêm lượt nữa.', 'Right! The train is as good as gone: 恐怕. Once more.'), stands: [
        { hz: '通', under: thing(own('dead'), .9), no: V('Gọi mãi không được, không 通: nhãn này đúng rồi.', 'The call will not 通, so this label is right.'), words: ['通'] },
        { hz: '广告', under: thing(own('afraid'), .9), lies: true, truth: '恐怕', words: ['广告', '恐怕'] },
        { hz: '也许', under: thing(own('perhaps'), .9), no: V('Đoán là kẹt xe: 也许 đúng rồi.', 'A guess about the traffic: 也许 is right.'), words: ['也许'] },
      ] },
      { said: V('Đúng! Mai chưa biết mưa hay không: 要是. Lượt cuối.', 'Right! Nobody knows if it will rain: 要是. Last one.'), stands: [
        { hz: '也许', under: thing(own('perhaps'), .9), no: V('Chiếc xe chỉ có trong đám mây: 也许 đúng rồi.', 'The car is only in a cloud: 也许 is right.'), words: ['也许'] },
        { hz: '通', under: thing(own('dead'), .9), no: V('Chuyện của đường dây: 通 đúng rồi.', 'It is about the line: 通 is right.'), words: ['通'] },
        { hz: '网购', under: thing(own('ifsun'), .9), lies: true, truth: '要是', words: ['网购', '要是'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '密码', under: thing(own('perhaps'), .9), lies: true, truth: '也许', words: ['密码', '也许'] },
        { hz: '恐怕', under: thing(own('afraid'), .9), no: V('Chín giờ rồi, tàu chạy rồi: 恐怕 đúng rồi.', 'Nine o’clock, and there goes the train: 恐怕 is right.'), words: ['恐怕'] },
        { hz: '要是', under: thing(own('ifsun'), .9), no: V('Nếu mai không mưa: 要是 đúng rồi.', 'If it does not rain: 要是 is right.'), words: ['要是'] },
      ] },
    ],
  })),
  rv_s97a_hear1: inside(heard(HOST, hearFour({
    row: FOUR_A, calls: CALLS_A, next: 'rv_s97a_ink1', name: () => HOST, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Phóng viên bật lại băng cũ của đài. Nghe rồi tới đúng hình!', 'The reporter plays old tapes of the station. Listen, and go to the right picture!'),
    after: V('Bốn câu, bốn hình, bạn nghe ra hết!', 'Four lines, four pictures, and you heard them all!'),
  }))),
  rv_s97a_ink1: inside(mend({
    who: 'tripitaka', words: ['通', '也许', '恐怕', '要是'], trace: true, hide: true, next: 'rv_s97a_teach2',
    get only() { return { 通: PARTS.通, 许: PARTS.许, 怕: PARTS.怕, 要: PARTS.要 }; },
    holes: [
      { hz: '通', at: 0, caption: V('thông, gọi được', 'to go through'), line: '通' },
      { hz: '也许', at: 1, caption: V('có lẽ', 'perhaps'), line: '也许' },
      { hz: '恐怕', at: 1, caption: V('e rằng', 'I am afraid that'), line: '恐怕' },
      { hz: '要是', at: 0, caption: V('nếu như', 'if'), line: '要是' },
    ],
    say: i => [V('Mưa dột ướt sổ trực! “THÔNG”, một chữ: 通.', 'The roof leaks on the log book! “TO GO THROUGH”, one character: 通.'), V('“CÓ LẼ”: chữ cuối, 许.', '“PERHAPS”: the last character, 许.'), V('“E RẰNG”: chữ cuối, 怕.', '“I AM AFRAID THAT”: the last character, 怕.'), V('“NẾU NHƯ”: chữ đầu, 要.', '“IF”: the first character, 要.')][i],
    after: V('Sổ trực khô rồi. Còn ba từ nữa để nối hai vế câu.', 'The log is dry. Three more words, to join two halves of a sentence.'),
  })),
  rv_s97a_teach2: inside(teach({
    who: 'tripitaka', next: 'rv_s97a_read',
    list: [
      { ch: '既', word: '既然', only: PARTS.既, say: V('Nửa trái có sẵn. Viết nửa phải: 既, đã. 既 + 然 như thế: ĐÃ VẬY THÌ!', 'The left half is there. Write the right one: 既, already. 既 + 然, so: SINCE it is so!'), does: alone('since') },
      { ch: '尽', word: '尽管', say: V('Trên là 尺 cái thước, dưới thêm hai chấm: 尽, hết mức. 尽 + 管: MẶC DÙ!', '尺, a ruler, on top, and two dots below: 尽, to the limit. 尽 + 管: ALTHOUGH!'), does: alone('though') },
      { ch: '即', word: '即使', say: V('Trái là chỗ ăn, phải là 卩 người quỳ: 即, ngay tới. 即 + 使 khiến: CHO DÙ!', 'Food on the left, and 卩, somebody who kneels, on the right: 即. 即 + 使, to make: EVEN IF!'), does: alone('evenif') },
    ],
    after: V('尽管: mưa thật rồi vẫn đi. 即使: mưa hay không cũng đi.', '尽管: it does rain, and we go. 即使: it may rain, and we go.'),
  })),
  rv_s97a_read: inside(readTo({
    who: 'sandy', name: V('Giấy nhớ trên máy', 'Notes on the machine'), label: GO, button: HERE, words: ['既然', '尽管', '即使'], row: SPOTS_A, next: 'rv_s97a_hear2',
    say: V('Người trực đài ngày xưa để lại giấy nhớ. Đọc từng mẩu: nó nói về hình nào?', 'Whoever kept this station has left notes. Read each one: which picture is it about?'),
    after: V('Giấy nhớ nào cũng có chỗ của nó rồi!', 'Every note has found its place!'),
    notices: [
      { line: 'rv_s97_since', words: ['既然'], need: 'since', meant: LINE_A.since, said: V('Đúng: đã không muốn thì thôi! Mẩu tiếp theo.', 'Right: since you do not want to, we stay! Next note.') },
      { line: 'rv_s97_though', words: ['尽管'], need: 'though', meant: LINE_A.though, said: V('Đúng: mưa mà vẫn đúng giờ! Còn một mẩu.', 'Right: on time in the rain! One left.') },
      { line: 'rv_s97_evenif', words: ['即使'], need: 'evenif', meant: LINE_A.evenif, said: V('', '') },
    ],
  })),
  rv_s97a_hear2: inside(heard(RUI, hearFour({
    row: SPOTS_A, calls: SPOT_CALLS_A, next: 'rv_s97a_say', name: () => RUI, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Tiểu Thụy đọc to sổ trực. Nghe rồi tới đúng hình!', 'Rui reads the log aloud. Listen, and go to the right picture!'),
    after: V('Trời mưa trong cả ba câu, mà bạn không lẫn câu nào.', 'There was rain or a journey in every line, and you mixed up none.'),
  }))),
  rv_s97a_say: inside(counted(() => { turnA = 0; }, errands(beside(askA), {
    who: 'wukong', words: ['要是', '电话', '看', '既然', '下雨', '等', '也许', '明天', '回答'], whole: true, next: 'rv_s97a_ink2',
    after: V('Nếu, đã vậy, có lẽ: mỗi điều được nói đúng mức chắc chắn của nó.', 'If, since, maybe: each thing was said just as surely as it is known.'), rounds: ASKS_A,
  }))),
  rv_s97a_ink2: inside(mend({
    who: 'tripitaka', words: ['既然', '尽管', '即使', '也许'], hide: true, next: 'rv_s97a_gaps',
    get only() { return { 既: PARTS.既, 许: PARTS.许 }; },
    holes: [
      { hz: '既然', at: 0, caption: V('đã vậy thì', 'since, now that'), line: '既然' },
      { hz: '尽管', at: 0, caption: V('mặc dù', 'although'), line: '尽管' },
      { hz: '即使', at: 0, caption: V('cho dù', 'even if'), line: '即使' },
      { hz: '也许', at: 1, caption: V('có lẽ', 'perhaps'), line: '也许' },
    ],
    say: i => [V('Viết lại sổ từ trí nhớ! “ĐÃ VẬY THÌ”: chữ đầu, 既.', 'Write the log from memory! “SINCE, NOW THAT”: the first character, 既.'), V('“MẶC DÙ”: chữ đầu, 尽.', '“ALTHOUGH”: the first character, 尽.'), V('“CHO DÙ”: chữ đầu, 即.', '“EVEN IF”: the first character, 即.'), V('“CÓ LẼ”: chữ cuối, 许.', '“PERHAPS”: the last character, 许.')][i],
    after: V('Chữ về đủ. Mấy dòng dưới vẫn còn lỗ thủng vì mưa.', 'The words are back. But the rain has left holes in the lines below.'),
  })),
  rv_s97a_gaps: inside(finishing(GAPS_A, {
    who: 'sandy', name: () => V('Sổ trực bị ướt', 'The wet log book'), label: V('Chữ nào còn thiếu?', 'Which word is missing?'), words: ['通', '尽管', '恐怕', '既然'], next: 'rv_s97a_dial', ask: V('Chọn chữ còn thiếu!', 'Choose the missing word!'), size: .95, from: .45,
    after: V('Sổ liền lại. Giờ thử đường dây thật!', 'The log is whole. Now test the real line!'),
  })),
  rv_s97a_dial: inside(dial()),
  rv_s97a_pig: inside(readable(lies({
    words: ['也许', '即使', '通', '既然'], next: 'rv_s97a_fix',
    say: V('Bát Giới đọc sổ trực. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy reads from the log. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới: 也许 trong lọ này là canh? Uống thử: không, là mưa.', 'Pigsy: 也许 there is soup in this jar? One sip. No, it is rain.'),
    rounds: [
      { line: lineOf('rv_s97_evenif'), honest: true, words: ['即使'], no: V('Tờ 明天 có mưa, ủng sẵn sàng, mũi tên đi tới: 我也要去 nói đúng!', 'Rain on the page for 明天, boots ready, and off we go: 我也要去 is true!'), scene: () => show(own('evenif'), 1.4, .1, .95) },
      { line: lineOf('rv_s97_perhaps'), honest: false, words: ['也许'], no: V('Đây là người lỡ chuyến tàu lúc chín giờ, chẳng có xe nào kẹt cả!', 'That is somebody who misses a train at nine, and no car is stuck at all!'), scene: () => show(own('afraid'), 1.4, .1, .95) },
      { line: lineOf('rv_s97_tong'), honest: false, words: ['通'], no: V('Đây là người che ô đi trong mưa, làm gì có điện thoại!', 'That is somebody under an umbrella, with no phone in sight!'), scene: () => show(own('though'), 1.4, .1, .95) },
      { line: lineOf('rv_s97_since'), honest: true, words: ['既然'], no: V('Ngọn núi bị gạch, ba lô để lại: 我们就不去了 nói đúng!', 'The mountain is crossed out and the backpack stays: 我们就不去了 is true!'), scene: () => show(own('since'), 1.4, .1, .95) },
    ],
  }))),
  rv_s97a_fix: inside(whether()),
  rv_s97a_end: inside({
    who: 'wukong', read: true, apart: true, next: 'rv_s97b_intro', watch: () => ROOM, card: () => wonCard(QUIET_A, g),
    enter: () => { show(own('kopen'), -2.3, -3.2, 1); rui(-.1, -2.7, { r: .2, mood: 'cheer' }); host(1.8, -2.6, { r: -.4, mood: 'cheer' }); place(4.9, .6); tomorrow(...QUIET_A); sfx.win(); },
    say: V('电话通了: đường dây đã thử xong. Nhưng thư gửi đi mà không ai đáp thì sao? Nghỉ ở đây hay đi tiếp?', '电话通了: the line is tested. But what about letters that nobody answers? Rest here, or go on?'),
  }),
};

// ---- Chapter 97B: Whatever happens ----------------------------------------------------------------------------------------------------------
const FOUR_B: Row = {
  question: one(0, own('ask'), 'Bao nhiêu dấu hỏi giữa hai người: 任何问题，随时可以问我.', 'Question marks of every colour between two people: 任何问题，随时可以问我.', .9),
  busy: one(1, own('busy'), 'Giấy tờ chất hai bên, người ở giữa mở sách: 不管多忙，都看书.', 'Papers piled up on both sides, and a book in the middle: 不管多忙，都看书.', .9),
  sport: one(2, own('sport'), 'Bỏ chồng giấy lại, chạy một vòng: 无论多忙，都运动.', 'Away from the pile of papers, and off for a run: 无论多忙，都运动.', .9),
  result: one(3, own('result'), 'Một bên đúng, một bên sai, ở giữa là dấu hỏi: 不论结果怎样.', 'A tick on one side, a cross on the other, and a question mark between: 不论结果怎样.', .9),
};
const LINE_B = {
  busy: V('不管多忙，他每天都会看书: BẤT KỂ bận đến đâu.', '不管多忙，他每天都会看书: NO MATTER how busy.'),
  result: V('不论结果怎样，我们都要试试: BẤT LUẬN kết quả.', '不论结果怎样，我们都要试试: WHATEVER the result.'),
  sport: V('无论多忙，他每天都运动: DÙ bận vẫn tập.', '无论多忙，他每天都运动: HOWEVER busy he is.'),
  question: V('如果你有任何问题: BẤT KỲ câu hỏi nào.', '如果你有任何问题: ANY question at all.'),
  hush: V('教室里安静得无人说话: KHÔNG ai nói.', '教室里安静得无人说话: there is NO talking.'),
  cannot: V('因为下雨，我们无法出去玩: KHÔNG THỂ ra ngoài.', '因为下雨，我们无法出去玩: they CANNOT go out.'),
  home: V('外面下大雨，我们只好待在家里: ĐÀNH ở nhà.', '外面下大雨，我们只好待在家里: they HAVE TO stay in.'),
};
const CALLS_B: Call[] = [
  { need: 'result', words: ['不论'], short: 'rv_s97_result', full: 'rv_s97_result_not', meant: LINE_B.result },
  { need: 'busy', words: ['不管'], short: 'rv_s97_busy', full: 'rv_s97_busy_not', meant: LINE_B.busy },
  { need: 'question', words: ['任何'], short: 'rv_s97_question', full: 'rv_s97_question_not', meant: LINE_B.question },
  { need: 'sport', words: ['无论'], short: 'rv_s97_sport', full: 'rv_s97_sport_not', meant: LINE_B.sport },
];
const SPOTS_B: Row = {
  cannot: one(0, own('cannot'), 'Đứng trong cửa nhìn mưa, quả bóng bị gạch: 无法出去玩.', 'In the doorway, with rain outside and the ball crossed out: 无法出去玩.', .9),
  hush: one(1, own('hush'), 'Ba bạn cúi đọc sách, bong bóng lời bị gạch: 无人说话.', 'Three pupils with books, and speech crossed out: 无人说话.', .9),
  home: one(2, own('home'), 'Ghế đỏ, trà nóng, mưa ngoài cửa sổ: 只好待在家里.', 'A red armchair, hot tea, and rain at the window: 只好待在家里.', .9),
  spare: spare(3),
};
const SPOT_CALLS_B: Call[] = [
  { need: 'home', words: ['只好'], short: 'rv_s97_home', full: 'rv_s97_home_not', meant: LINE_B.home },
  { need: 'cannot', words: ['无法'], short: 'rv_s97_cannot', full: 'rv_s97_cannot_not', meant: LINE_B.cannot },
  { need: 'hush', words: ['无'], short: 'rv_s97_hush', full: 'rv_s97_hush_not', meant: LINE_B.hush },
];

let turnB = 0;
const GOOD_B = ['keep', 'late', 'mbroken'] as const;
const askB = (): void => { host(-3.6, .2, { r: .4, mood: turnB === 0 ? 'wave' : '' }); show(own(GOOD_B[turnB] ?? 'mbroken'), 3.6, -.3, .7); };
const doB = acts(host, () => turnB, GOOD_B);
const actB = (_: string[], right: boolean): void => { doB(right); if (right) turnB++; };
const ASKS_B: Errand[] = [
  { slots: [['不管有没有', '小狗有没有'], ['回答，我们', '回答，大象'], ['都留着信', '都洗着信']], want: ['不管有没有', '回答，我们', '都留着信'], about: ['不管', '回答', '留'], line: lineOf('rv_s97_ask_keep'), does: actB,
    say: V('Đọc luật mới của đài: BẤT KỂ CÓ TRẢ LỜI HAY KHÔNG, CHÚNG TA ĐỀU GIỮ THƯ LẠI.', 'Read out the new rule: NO MATTER WHETHER THERE IS AN ANSWER, WE KEEP THE LETTER.'), said: V('Đúng! Luật được dán lên tường. Có người hỏi: trễ thì sao?', 'Right! The rule goes up on the wall. Somebody asks: what if I am late?'),
    gag: got => told(got.join(''), `${{ 不管有没有: 'Bất kể có', 小狗有没有: 'Chó con có' }[got[0]]} trả lời hay không, ${{ '回答，我们': 'chúng ta', '回答，大象': 'con voi' }[got[1]]} đều ${{ 都留着信: 'giữ thư lại', 都洗着信: 'giặt thư' }[got[2]]}.`, `${{ 不管有没有: 'No matter whether there is an answer', 小狗有没有: 'Has the puppy answered or not' }[got[0]]}, ${{ '回答，我们': 'we', '回答，大象': 'the elephants' }[got[1]]} ${{ 都留着信: 'keep', 都洗着信: 'wash' }[got[2]]} the letter.`, [
      V('Chó con nghiêng đầu, sủa một tiếng. BẤT KỂ là 不管.', 'The puppy tilts its head, and barks once. NO MATTER is 不管.'), V('Con voi cuộn vòi quanh hòm, không ai mở được nữa. CHÚNG TA là 我们.', 'A trunk is wound round the box, and nobody can open it now. WE is 我们.'), V('Mực trôi hết, tờ giấy trắng tinh. GIỮ LẠI là 留.', 'All the ink is gone, and the page is spotless. To KEEP is 留.')], got, ['不管有没有', '回答，我们', '都留着信']) },
  { slots: [['任何人', '任何鱼'], ['都可以晚', '都不敢晚'], ['一点儿回答', '一点儿洗澡']], want: ['任何人', '都可以晚', '一点儿回答'], about: ['任何', '可以', '晚'], line: lineOf('rv_s97_ask_any'), does: actB,
    say: V('Trấn an cả làng: BẤT KỲ AI CŨNG CÓ THỂ TRẢ LỜI MUỘN MỘT CHÚT.', 'Set the village at ease: ANYBODY MAY ANSWER A LITTLE LATER.'), said: V('Đúng! Mấy ông bà già thở phào. Còn cái máy kia thì sao?', 'Right! The old people breathe again. And what about that machine?'),
    gag: got => told(got.join(''), `Bất kỳ ${{ 任何人: 'ai', 任何鱼: 'con cá nào' }[got[0]]} cũng ${{ 都可以晚: 'có thể', 都不敢晚: 'không dám' }[got[1]]} ${{ 一点儿回答: 'trả lời', 一点儿洗澡: 'tắm' }[got[2]]} muộn một chút.`, `${{ 任何人: 'Anybody', 任何鱼: 'Any fish' }[got[0]]} ${{ 都可以晚: 'may', 都不敢晚: 'would never dare to' }[got[1]]} ${{ 一点儿回答: 'answer', 一点儿洗澡: 'take a bath' }[got[2]]} a little later.`, [
      V('Cả đàn cá nhìn nhau, nhả bong bóng. NGƯỜI là 人.', 'The fish look at each other and blow bubbles. A PERSON is 人.'), V('Cả làng run rẩy cầm bút lên. Đâu cần thế! CÓ THỂ là 可以.', 'The whole village picks up its pens in fright. No need! MAY is 可以.'), V('Bát Giới xin tắm muộn, muộn đến tuần sau. TRẢ LỜI là 回答.', 'Pigsy asks for a later bath, say next week. To ANSWER is 回答.')], got, ['任何人', '都可以晚', '一点儿回答']) },
  { slots: [['机器坏了，', '裤子破了，'], ['我们只好', '奶奶只好'], ['先修', '先跳舞']], want: ['机器坏了，', '我们只好', '先修'], about: ['坏', '只好', '修'], line: lineOf('rv_s97_ask_repair'), does: actB,
    say: V('Khói bốc lên từ máy. Nói: MÁY HỎNG RỒI, CHÚNG TA ĐÀNH PHẢI SỬA TRƯỚC.', 'Smoke comes out of the machine. Say: THE MACHINE IS BROKEN, SO WE HAVE TO REPAIR IT FIRST.'),
    gag: got => told(got.join(''), `${{ '机器坏了，': 'Máy hỏng', '裤子破了，': 'Quần rách' }[got[0]]} rồi, ${{ 我们只好: 'chúng ta', 奶奶只好: 'bà' }[got[1]]} đành phải ${{ 先修: 'sửa', 先跳舞: 'nhảy múa' }[got[2]]} trước.`, `${{ '机器坏了，': 'The machine is broken', '裤子破了，': 'The trousers are torn' }[got[0]]}, so ${{ 我们只好: 'we', 奶奶只好: 'Granny' }[got[1]]} can only ${{ 先修: 'do the repairs', 先跳舞: 'dance' }[got[2]]} first.`, [
      V('Bát Giới vội che mông, đi giật lùi ra cửa. MÁY là 机器.', 'Pigsy covers a hole with both hands and leaves backwards. The MACHINE is 机器.'), V('Bà xắn tay áo, lôi búa to ra. Khoan đã bà ơi! CHÚNG TA là 我们.', 'Granny rolls up her sleeves and fetches the big hammer. Wait! WE is 我们.'), V('Cái máy giật giật theo nhịp, khói càng dày. SỬA là 修.', 'The machine jerks along to the beat, and smokes even more. To REPAIR is 修.')], got, ['机器坏了，', '我们只好', '先修']) },
];

/** Lines of the new rule book, with one word gone. */
const GAPS_B: Scene[] = [
  { strip: own('cannot'), start: '因为下雨，我们□出去玩。', want: '无法', signs: ['无法', '任何', '不管'], line: 'rv_s97_cannot', words: ['无法'], about: V('Mưa ngoài cửa, quả bóng nằm im.', 'Rain at the door, and the ball lies still.'), said: V('Đúng: KHÔNG THỂ ra! Dòng tiếp theo.', 'Right: they CANNOT! Next line.'),
    oops: { 任何: [own('ask'), V('任何 là bất kỳ, nó cần một danh từ theo sau: 任何人, 任何问题!', '任何 is any, and wants a noun behind it: 任何人, 任何问题!')], 不管: [own('busy'), V('不管 mở đầu câu “bất kể…”. Ở đây lý do đã rõ: vì mưa!', '不管 opens a “no matter what”. Here the reason is plain: the rain!')] } },
  { strip: own('home'), start: '外面下大雨，我们□待在家里。', want: '只好', signs: ['无', '不论', '只好'], line: 'rv_s97_home', words: ['只好'], about: V('Không còn cách nào khác, thôi uống trà.', 'There is no other way, so let it be tea.'), said: V('Đúng: ĐÀNH ở nhà! Dòng tiếp theo.', 'Right: they HAVE TO stay in! Next line.'),
    oops: { 无: [own('hush'), V('无 là không có. Nhà vẫn có đó, có cả ghế lẫn trà!', '无 is without. But there is a home, with a chair and tea in it!')], 不论: [own('result'), V('不论 cần một câu hỏi theo sau, như 结果怎样. Ở đây chỉ còn một cách!', '不论 wants a question behind it, such as 结果怎样. Here only one way is left!')] } },
  { strip: own('ask'), start: '如果你有□问题，随时可以问我。', want: '任何', signs: ['只好', '任何', '不论'], line: 'rv_s97_question', words: ['任何'], about: V('Hỏi gì cũng được, lúc nào cũng được.', 'Ask anything, at any time.'), said: V('Đúng: BẤT KỲ câu hỏi nào! Dòng cuối.', 'Right: ANY question! Last line.'),
    oops: { 只好: [own('home'), V('只好 là đành phải, đứng trước một việc làm. 问题 đâu phải việc để làm!', '只好 is to have no choice but to do a thing. A 问题 is not a thing to do!')], 不论: [own('result'), V('不论 đứng đầu câu “bất luận…”, không chen giữa 有 và 问题 được!', '不论 opens a “whatever”. It cannot squeeze in between 有 and 问题!')] } },
  { strip: own('result'), start: '□结果怎样，我们都要试试。', want: '不论', signs: ['不论', '无法', '任何'], line: 'rv_s97_result', words: ['不论'], about: V('Đúng hay sai cũng thử một lần.', 'Right or wrong, let us try.'), said: V('', ''),
    oops: { 无法: [own('cannot'), V('无法 là không thể. Nhưng câu này nói vẫn cứ thử cơ mà!', '无法 is cannot. But the line says that we do try!')], 任何: [own('ask'), V('任何 đi với danh từ. Còn 结果怎样 là cả một câu hỏi!', '任何 goes with a noun. But 结果怎样 is a whole question!')] } },
];

/** Three receivers: one is silent, one answers late, and one cannot be reached. The letter is kept every time, and none of them has refused. */
const rule = (): Step => looking([
  { line: 'rv_s97_rule_silent', sign: 'silent', want: 'keep', found: 'rv_s97_ruled_silent', things: [['refused', 'refused'], ['keep', 'keep'], ['bin', 'bin']],
    say: V('Đài thứ nhất: đèn sáng mà im lặng. Lá thư đi đâu?', 'The first receiver: its lamp is on, and it is silent. Where does the letter go?'),
    no: { refused: V('不要? Có ai nói “không” đâu, họ chỉ chưa nói gì. Im lặng không phải từ chối!', '不要? Nobody has said no. They have said nothing yet, and silence is no refusal!'), bin: V('Vứt đi thì mai họ hỏi thư, lấy gì mà đưa? Luật của đài là 不管!', 'If you throw it away, what will you give them when they ask? The rule says 不管!') },
    said: V('Đúng! Lá thư nằm yên trong hòm. Đài thứ hai: có thư về!', 'Right! The letter rests in the box. The second receiver: a letter has come back!') },
  { line: 'rv_s97_rule_late', sign: 'late', want: 'answer', found: 'rv_s97_ruled_late', things: [['answer', 'answer'], ['echo', 'echo'], ['refused', 'refused']],
    say: V('Đài thứ hai đáp sau ba ngày. Đóng dấu nào đây?', 'The second receiver took three days. Which stamp does it get?'),
    no: { echo: V('回声 về ngay tức khắc, lại y hệt giọng mình. Lá thư này do người khác viết!', 'An 回声 is back in a moment, in your own voice. This letter was written by somebody else!'), refused: V('Trễ ba ngày vẫn là trả lời. Đừng đóng dấu 不要 lên một người chậm chân!', 'Three days late is still an answer. Do not stamp 不要 on somebody who is slow!') },
    said: V('Đúng! Trễ cũng là trả lời. Đài thứ ba: dây bị đứt.', 'Right! Late is an answer too. The third receiver: the wire is cut.') },
  { line: 'rv_s97_rule_cut', sign: 'cut', want: 'mend', found: 'rv_s97_ruled_cut', things: [['sent', 'sent'], ['refused', 'refused'], ['mend', 'mend']],
    say: V('Đài thứ ba chưa hề nhận được gì. Làm sao với lá thư này?', 'The third receiver never got a thing. What do we do with this letter?'),
    no: { sent: V('送到了? Dây đứt giữa đường, thư chưa tới nơi. Đúng lỗi của cái máy cũ!', '送到了? The wire is cut, and nothing has arrived. That was the old machine’s mistake!'), refused: V('Họ còn chưa biết có thư, sao mà từ chối được!', 'They do not even know that there is a letter. How could they refuse it!') } },
], { name: () => HOST, label: V('Lá thư này thì sao?', 'What about this letter?'), button: V('Dấu này', 'This stamp'), next: 'rv_s97b_pig',
  after: V('Im lặng, trễ, mất dây: ba chuyện khác nhau, và chưa ai từ chối cả.', 'Silent, late, cut off: three different things, and nobody has refused.') });

const TWO: Record<string, Step> = {
  rv_s97b_intro: inside(halves(tell({
    who: 'villager', name: () => HOST, line: () => 'rv_s97_nobody', next: 'rv_s97b_teach1', watch: ROOM,
    enter: () => { fresh(); show(own('chest'), -2.3, -3, 1.1); host(.1, -2.6, { r: -.2, mood: 'wave' }); rui(1.8, -2.6, { r: -.4 }); place(4.9, .7); },
    text: () => V('Máy cũ vứt mọi lá thư không có hồi âm. Tiểu Thụy muốn một luật mới: có ai đáp hay không, thư vẫn còn đó.', 'The old machine threw away every letter without a reply. Rui wants a new rule: answered or not, a letter stays safe.'),
  }))),
  rv_s97b_teach1: inside(teach({
    who: 'sandy', next: 'rv_s97b_signs',
    list: [
      { ch: '管', word: '不管', only: PARTS.管, say: V('⺮ tre có sẵn. Viết 官 ở dưới: 管, trông coi. 不 + 管: BẤT KỂ!', '⺮, bamboo, is there. Write 官 below: 管, to look after. 不 + 管: NO MATTER!'), does: alone('busy') },
      { ch: '不', word: '不论', say: V('Một nét ngang, rồi ba nét xoè xuống: 不, không. 不 + 论 bàn: BẤT LUẬN!', 'One stroke across, and three that spread below: 不, not. 不 + 论, to argue: WHATEVER!'), does: alone('result') },
      { ch: '论', word: '无论', only: PARTS.论, say: V('讠 lời nói có sẵn. Viết 仑 bên phải: 论, bàn. 无 không + 论: DÙ thế nào!', '讠, words, is there. Write 仑 on the right: 论, to argue. 无, without, + 论: HOWEVER it is!'), does: alone('sport') },
      { ch: '何', word: '任何', only: PARTS.何, say: V('亻 người có sẵn. Viết 可 bên phải: 何, nào. 任 tuỳ ý + 何: BẤT KỲ!', '亻, a person, is there. Write 可 on the right: 何, which. 任, as you please, + 何: ANY!'), does: alone('ask') },
    ],
    after: V('不管, 不论, 无论: ba cách nói “bất kể”, vế sau có 都.', '不管, 不论, 无论: three ways to say “no matter”, with 都 to follow.'),
  })),
  rv_s97b_signs: inside(impostor({
    who: 'sandy', words: ['不管', '不论', '无论', '任何', '记者', '网址', '饼干'], next: 'rv_s97b_hear1',
    say: V('Bát Giới dán bảng luật lúc đói bụng, mỗi lượt sai một nhãn. Cái nào?', 'Pigsy put up the rules on an empty stomach, and each time one label is wrong. Which one?'),
    after: V('Bảng luật sửa xong. Giờ nghe nhé!', 'The rules are put right. Now listen!'),
    rounds: [
      { said: V('Đúng! Hỏi gì cũng được là 任何. Thêm lượt nữa.', 'Right! Ask anything you like: 任何. Once more.'), stands: [
        { hz: '饼干', under: thing(own('ask'), .9), lies: true, truth: '任何', words: ['饼干', '任何'] },
        { hz: '不管', under: thing(own('busy'), .9), no: V('Giấy chất đống vẫn đọc sách: 不管 đúng rồi.', 'A book between the piles of work: 不管 is right.'), words: ['不管'] },
        { hz: '不论', under: thing(own('result'), .9), no: V('Đúng hay sai cũng thử: 不论 đúng rồi.', 'Tick or cross, we try: 不论 is right.'), words: ['不论'] },
      ] },
      { said: V('Đúng! Bận mấy cũng chạy một vòng là 无论. Lượt cuối.', 'Right! However busy, there is time for a run: 无论. Last one.'), stands: [
        { hz: '不论', under: thing(own('result'), .9), no: V('Kết quả còn là dấu hỏi: 不论 đúng rồi.', 'The result is still a question mark: 不论 is right.'), words: ['不论'] },
        { hz: '任何', under: thing(own('ask'), .9), no: V('Dấu hỏi đủ màu: 任何 đúng rồi.', 'Questions of every colour: 任何 is right.'), words: ['任何'] },
        { hz: '网址', under: thing(own('sport'), .9), lies: true, truth: '无论', words: ['网址', '无论'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '任何', under: thing(own('ask'), .9), no: V('Câu nào cũng hỏi được: 任何 đúng rồi.', 'Any question will do: 任何 is right.'), words: ['任何'] },
        { hz: '记者', under: thing(own('busy'), .9), lies: true, truth: '不管', words: ['记者', '不管'] },
        { hz: '无论', under: thing(own('sport'), .9), no: V('Việc nhiều vẫn vận động: 无论 đúng rồi.', 'So much to do, and still a run: 无论 is right.'), words: ['无论'] },
      ] },
    ],
  })),
  rv_s97b_hear1: inside(heard(RUI, hearFour({
    row: FOUR_B, calls: CALLS_B, next: 'rv_s97b_ink1', name: () => RUI, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Tiểu Thụy thử micro bằng mấy câu ví dụ. Nghe rồi tới đúng hình!', 'Rui tests the microphone with a few lines. Listen, and go to the right picture!'),
    after: V('Bốn câu “bất kể”, bạn phân biệt được cả bốn!', 'Four ways of not minding, and you told them all apart!'),
  }))),
  rv_s97b_ink1: inside(mend({
    who: 'tripitaka', words: ['不管', '不论', '任何', '无论'], trace: true, hide: true, next: 'rv_s97b_teach2',
    get only() { return { 管: PARTS.管, 论: PARTS.论, 何: PARTS.何 }; },
    holes: [
      { hz: '不管', at: 1, caption: V('bất kể', 'no matter'), line: '不管' },
      { hz: '不论', at: 1, caption: V('bất luận', 'whatever'), line: '不论' },
      { hz: '任何', at: 1, caption: V('bất kỳ', 'any'), line: '任何' },
      { hz: '无论', at: 0, caption: V('dù thế nào', 'however it is'), line: '无论' },
    ],
    say: i => [V('Keo bảng luật dính mất chữ! “BẤT KỂ”: chữ cuối, 管.', 'The glue has eaten the rules! “NO MATTER”: the last character, 管.'), V('“BẤT LUẬN”: chữ cuối, 论.', '“WHATEVER”: the last character, 论.'), V('“BẤT KỲ”: chữ cuối, 何.', '“ANY”: the last character, 何.'), V('“DÙ THẾ NÀO”: chữ đầu, 无, là không.', '“HOWEVER IT IS”: the first character, 无, without.')][i],
    after: V('Bảng luật đọc được rồi. Còn lúc không làm gì được thì sao?', 'The rules can be read. But what if there is nothing one can do?'),
  })),
  rv_s97b_teach2: inside(teach({
    who: 'tripitaka', next: 'rv_s97b_read',
    list: [
      { ch: '无', word: '无', say: V('Hai nét ngang, rồi hai chân, một chân cong lên: 无, KHÔNG CÓ!', 'Two strokes across and two legs, one with a hook: 无, WITHOUT!'), does: alone('hush') },
      { ch: '法', word: '无法', only: PARTS.法, say: V('氵 nước có sẵn. Viết 去 bên phải: 法, cách. 无 + 法: hết cách, KHÔNG THỂ!', '氵, water, is there. Write 去 on the right: 法, a way. 无 + 法: no way, CANNOT!'), does: alone('cannot') },
      { ch: '好', word: '只好', only: PARTS.好, say: V('女 có sẵn. Viết 子 bên phải: 好, tốt. 只 chỉ + 好: chỉ còn cách ấy, ĐÀNH!', '女 is there. Write 子 on the right: 好, good. 只, only, + 好: the only way left, to HAVE TO!'), does: alone('home') },
    ],
    after: V('无法 ra ngoài thì 只好 ở nhà: hết cách này, đành cách kia.', 'You 无法 go out, so you 只好 stay in: one way shut, one way left.'),
  })),
  rv_s97b_read: inside(readTo({
    who: 'sandy', name: V('Thư trong hòm cũ', 'Letters in the old box'), label: GO, button: HERE, words: ['无', '无法', '只好'], row: SPOTS_B, next: 'rv_s97b_hear2',
    say: V('Ba lá thư chưa ai đáp. Đọc từng lá: nó nói về hình nào?', 'Three letters that nobody has answered. Read each one: which picture is it about?'),
    after: V('Ba lá thư được đọc lại, sau bao nhiêu năm.', 'Three letters are read again, after all those years.'),
    notices: [
      { line: 'rv_s97_hush', words: ['无'], need: 'hush', meant: LINE_B.hush, said: V('Đúng: cả lớp im phăng phắc! Lá tiếp theo.', 'Right: not a sound in class! Next letter.') },
      { line: 'rv_s97_home', words: ['只好'], need: 'home', meant: LINE_B.home, said: V('Đúng: đành ngồi uống trà! Còn một lá.', 'Right: there is nothing for it but tea! One left.') },
      { line: 'rv_s97_cannot', words: ['无法'], need: 'cannot', meant: LINE_B.cannot, said: V('', '') },
    ],
  })),
  rv_s97b_hear2: inside(heard(HOST, hearFour({
    row: SPOTS_B, calls: SPOT_CALLS_B, next: 'rv_s97b_say', name: () => HOST, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Phóng viên đọc ba lá thư lên sóng. Nghe rồi tới đúng hình!', 'The reporter reads the letters on the air. Listen, and go to the right picture!'),
    after: V('Đâu đó có người nghe thấy thư mình được đọc. Cũng có thể không.', 'Somewhere, somebody may have heard their own letter. Or not.'),
  }))),
  rv_s97b_say: inside(counted(() => { turnB = 0; }, errands(beside(askB), {
    who: 'wukong', words: ['不管', '回答', '留', '任何', '可以', '晚', '坏', '只好', '修'], whole: true, next: 'rv_s97b_ink2',
    after: V('Luật đã đọc, người chậm được chờ, máy hỏng được sửa.', 'The rule is read, slow people may take their time, and the machine gets repaired.'), rounds: ASKS_B,
  }))),
  rv_s97b_ink2: inside(mend({
    who: 'tripitaka', words: ['无', '无法', '只好', '任何'], hide: true, next: 'rv_s97b_gaps',
    get only() { return { 法: PARTS.法, 好: PARTS.好, 何: PARTS.何 }; },
    holes: [
      { hz: '无', at: 0, caption: V('không có', 'without'), line: '无' },
      { hz: '无法', at: 1, caption: V('không thể', 'cannot'), line: '无法' },
      { hz: '只好', at: 1, caption: V('đành phải', 'to have to'), line: '只好' },
      { hz: '任何', at: 1, caption: V('bất kỳ', 'any'), line: '任何' },
    ],
    say: i => [V('Chép luật từ trí nhớ! “KHÔNG CÓ”, một chữ: 无.', 'Copy the rules from memory! “WITHOUT”, one character: 无.'), V('“KHÔNG THỂ”: chữ cuối, 法.', '“CANNOT”: the last character, 法.'), V('“ĐÀNH PHẢI”: chữ cuối, 好.', '“TO HAVE TO”: the last character, 好.'), V('“BẤT KỲ”: chữ cuối, 何.', '“ANY”: the last character, 何.')][i],
    after: V('Chép xong. Bát Giới chép giúp một trang, thủng lỗ chỗ.', 'All copied. Pigsy copied a page too, and it is full of holes.'),
  })),
  rv_s97b_gaps: inside(finishing(GAPS_B, {
    who: 'sandy', name: () => V('Trang luật bị thủng', 'A page with holes'), label: V('Chữ nào còn thiếu?', 'Which word is missing?'), words: ['无法', '只好', '任何', '不论'], next: 'rv_s97b_rule', ask: V('Chọn chữ còn thiếu!', 'Choose the missing word!'), size: .95, from: .45,
    after: V('Trang luật liền lại. Giờ đem ra thử với ba đài!', 'The page is whole. Now try the rule on three receivers!'),
  })),
  rv_s97b_rule: inside(rule()),
  rv_s97b_pig: inside(readable(lies({
    words: ['无论', '只好', '无', '不管'], next: 'rv_s97b_end',
    say: V('Bát Giới đọc thư thay phóng viên. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy reads the letters on the air. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới: 不管 ai trả lời, 我都要吃饭! Luật này cũng được dán lên.', 'Pigsy: 不管 who answers, 我都要吃饭! That rule goes up on the wall too.'),
    rounds: [
      { line: lineOf('rv_s97_home'), honest: false, words: ['只好'], no: V('Đây là lớp học có ba bạn đọc sách, đâu phải ở nhà uống trà!', 'That is a classroom with three readers, and not tea at home!'), scene: () => show(own('hush'), 1.4, .1, .95) },
      { line: lineOf('rv_s97_sport'), honest: false, words: ['无论'], no: V('Người này đang đọc sách giữa hai chồng giấy, có chạy bước nào đâu!', 'This one reads a book between two piles, and is not running a step!'), scene: () => show(own('busy'), 1.4, .1, .95) },
      { line: lineOf('rv_s97_hush'), honest: true, words: ['无'], no: V('Ba bạn đọc sách, bong bóng lời bị gạch: 无人说话 nói đúng!', 'Three readers, and speech is crossed out: 无人说话 is true!'), scene: () => show(own('hush'), 1.4, .1, .95) },
      { line: lineOf('rv_s97_busy'), honest: true, words: ['不管'], no: V('Hai chồng giấy cao ngất, vẫn mở sách: 不管多忙 nói đúng!', 'Two tall piles of work, and an open book: 不管多忙 is true!'), scene: () => show(own('busy'), 1.4, .1, .95) },
    ],
  }))),
  rv_s97b_end: inside({
    who: 'wukong', read: true, apart: true, next: 'rv_s97c_intro', watch: () => ROOM, card: () => wonCard(QUIET_B, g),
    enter: () => { show(own('keep'), -2.3, -3.2, 1); host(-.1, -2.7, { r: .2, mood: 'cheer' }); rui(1.8, -2.6, { r: -.4, mood: 'cheer' }); place(4.9, .6); tomorrow(...QUIET_B); sfx.win(); },
    say: V('信都留着: thư đều được giữ lại. Mai phát thử một buổi thật, xem ai nghe thấy. Nghỉ ở đây hay đi tiếp?', '信都留着: every letter is kept. Next comes a real broadcast, to see who hears it. Rest here, or go on?'),
  }),
};

// ---- Chapter 97C: Wait for evidence ---------------------------------------------------------------------------------------------------------
const FOUR_C: Row = {
  clothes: one(0, own('clothes'), 'Áo xanh có ngôi sao, thẻ giá ¥999: 很好看，不过有点儿贵.', 'A blue shirt with a star, and a price tag of ¥999: 很好看，不过有点儿贵.', .9),
  spare: spare(1),
  want: one(2, own('want'), 'Nghĩ tới ngọn núi, mà đồng hồ bị gạch, giấy tờ chất đống: 却没有时间.', 'Somebody dreams of a mountain, but the clock is crossed out: 却没有时间.', .9),
  worry: one(3, own('worry'), 'Một người toát mồ hôi, một người giơ ngón cái bên đồng hồ: 不必担心.', 'One is in a sweat, and the other has a thumb up beside the clock: 不必担心.', .9),
};
const LINE_C = {
  worry: V('你不必担心，我会准时到的: KHÔNG CẦN lo.', '你不必担心，我会准时到的: NO NEED to worry.'),
  clothes: V('这件衣服很好看，不过有点儿贵: đẹp, NHƯNG đắt.', '这件衣服很好看，不过有点儿贵: nice, BUT expensive.'),
  want: V('他很想去，却没有时间: muốn đi mà LẠI không rảnh.', '他很想去，却没有时间: he wants to, YET has no time.'),
  tried: V('他很努力，然而结果并不理想: TUY NHIÊN điểm thấp.', '他很努力，然而结果并不理想: HOWEVER, the marks are low.'),
  meeting: V('你明天是否参加会议: CÓ HAY KHÔNG dự họp.', '你明天是否参加会议: WHETHER you will come.'),
  later: V('这件事等明天再说吧: để mai NÓI SAU.', '这件事等明天再说吧: LATER, tomorrow.'),
};
const CALLS_C: Call[] = [
  { need: 'worry', words: ['不必'], short: 'rv_s97_worry', full: 'rv_s97_worry_not', meant: LINE_C.worry },
  { need: 'clothes', words: ['不过'], short: 'rv_s97_clothes', full: 'rv_s97_clothes_not', meant: LINE_C.clothes },
  { need: 'want', words: ['却'], short: 'rv_s97_want', full: 'rv_s97_want_not', meant: LINE_C.want },
];
const SPOTS_C: Row = {
  spare: spare(0),
  later: one(1, own('later'), 'Đêm rồi, tờ giấy được dời sang trang 明天: 明天再说.', 'It is night, and the paper moves to the page for 明天: 明天再说.', .9),
  meeting: one(2, own('meeting'), 'Bàn họp 明天, dấu hỏi, một dấu đúng và một dấu gạch: 是否参加.', 'A meeting 明天, a question mark, a tick and a cross: 是否参加.', .9),
  tried: one(3, own('tried'), 'Một chồng sách, bài thi 59 điểm: 然而结果并不理想.', 'A stack of books, and 59 on the test: 然而结果并不理想.', .9),
};
const SPOT_CALLS_C: Call[] = [
  { need: 'meeting', words: ['是否'], short: 'rv_s97_meeting', full: 'rv_s97_meeting_not', meant: LINE_C.meeting },
  { need: 'tried', words: ['然而'], short: 'rv_s97_tried', full: 'rv_s97_tried_not', meant: LINE_C.tried },
  { need: 'later', words: ['再说'], short: 'rv_s97_later', full: 'rv_s97_later_not', meant: LINE_C.later },
];

let turnC = 0;
const GOOD_C = ['worry', 'pquiet', 'meeting'] as const;
const askC = (): void => { host(-3.6, .2, { r: .4, mood: turnC === 0 ? 'wave' : '' }); show(own(GOOD_C[turnC] ?? 'meeting'), 3.6, -.3, .7); };
const doC = acts(host, () => turnC, GOOD_C);
const actC = (_: string[], right: boolean): void => { doC(right); if (right) turnC++; };
const ASKS_C: Errand[] = [
  { slots: [['你', '你的鞋'], ['不必', '忘了'], ['现在回答', '现在起床']], want: ['你', '不必', '现在回答'], about: ['不必', '现在', '回答'], line: lineOf('rv_s97_ask_need'), does: actC,
    say: V('Một bà cụ cuống lên tìm bút. Nói với bà: BẠN KHÔNG CẦN TRẢ LỜI NGAY BÂY GIỜ.', 'An old woman hunts for her pen in a panic. Tell her: YOU DON’T NEED TO ANSWER NOW.'), said: V('Đúng! Bà ngồi xuống, rót trà. Giờ kể chuyện cái điện thoại.', 'Right! She sits down and pours some tea. Now, about that phone.'),
    gag: got => told(got.join(''), `${{ 你: 'Bạn', 你的鞋: 'Giày của bạn' }[got[0]]} ${{ 不必: 'không cần', 忘了: 'quên' }[got[1]]} ${{ 现在回答: 'trả lời', 现在起床: 'thức dậy' }[got[2]]} ngay bây giờ.`, `${{ 你: 'You', 你的鞋: 'Your shoes' }[got[0]]} ${{ 不必: 'do not need to', 忘了: 'forgot to' }[got[1]]} ${{ 现在回答: 'answer', 现在起床: 'get up' }[got[2]]} now.`, [
      V('Đôi giày nằm im thin thít dưới gầm bàn. BẠN là 你.', 'The shoes keep very quiet under the table. YOU is 你.'), V('“Quên à?” Bà cụ càng cuống hơn. KHÔNG CẦN là 不必.', '“Forgot?” Now she is really upset. NO NEED is 不必.'), V('Bát Giới nghe thế, chui lại vào chăn. TRẢ LỜI là 回答.', 'Pigsy hears that, and crawls back into bed. To ANSWER is 回答.')], got, ['你', '不必', '现在回答']) },
  { slots: [['电话响了，', '肚子响了，'], ['却没有人', '却没有猫'], ['说话', '唱歌']], want: ['电话响了，', '却没有人', '说话'], about: ['电话', '却', '说话'], line: lineOf('rv_s97_ask_yet'), does: actC,
    say: V('Ghi đúng điều đã xảy ra: ĐIỆN THOẠI REO, NHƯNG LẠI KHÔNG CÓ AI NÓI.', 'Put down just what happened: THE PHONE RANG, YET NOBODY SPOKE.'), said: V('Đúng! Reo là biết, còn vì sao im thì chưa. Hỏi thẳng nhé!', 'Right! It rang, that we know. Why it was silent, we do not. So ask!'),
    gag: got => told(got.join(''), `${{ '电话响了，': 'Điện thoại', '肚子响了，': 'Bụng' }[got[0]]} reo, nhưng lại không có ${{ 却没有人: 'ai', 却没有猫: 'con mèo nào' }[got[1]]} ${{ 说话: 'nói', 唱歌: 'hát' }[got[2]]}.`, `The ${{ '电话响了，': 'phone rang', '肚子响了，': 'stomach rumbled' }[got[0]]}, yet no ${{ 却没有人: 'person', 却没有猫: 'cat' }[got[1]]} ${{ 说话: 'spoke', 唱歌: 'sang' }[got[2]]}.`, [
      V('Mọi người quay lại nhìn Bát Giới. ĐIỆN THOẠI là 电话.', 'Everybody turns to look at Pigsy. The PHONE is 电话.'), V('Mèo con ngồi cạnh máy, liếm chân, không bình luận. NGƯỜI là 人.', 'The kitten sits by the phone, licks a paw, and has no comment. A PERSON is 人.'), V('Cả phòng chờ khúc ca. Chờ mãi. NÓI là 说话.', 'The whole room waits for a song. And waits. To SPEAK is 说话.')], got, ['电话响了，', '却没有人', '说话']) },
  { slots: [['请告诉我', '请告诉鸡'], ['你是否', '椅子是否'], ['听到了', '感冒了']], want: ['请告诉我', '你是否', '听到了'], about: ['告诉', '是否', '听'], line: lineOf('rv_s97_ask_whether'), does: actC,
    say: V('Hỏi, đừng đoán: XIN CHO TÔI BIẾT BẠN CÓ NGHE THẤY HAY KHÔNG.', 'Ask, and do not guess: PLEASE TELL ME WHETHER YOU HEARD IT.'),
    gag: got => told(got.join(''), `Xin cho ${{ 请告诉我: 'tôi', 请告诉鸡: 'con gà' }[got[0]]} biết ${{ 你是否: 'bạn', 椅子是否: 'cái ghế' }[got[1]]} có ${{ 听到了: 'nghe thấy', 感冒了: 'bị cảm' }[got[2]]} hay không.`, `Please tell ${{ 请告诉我: 'me', 请告诉鸡: 'the chicken' }[got[0]]} whether ${{ 你是否: 'you have', 椅子是否: 'the chair has' }[got[1]]} ${{ 听到了: 'heard it', 感冒了: 'caught a cold' }[got[2]]}.`, [
      V('Con gà nghiêng đầu, cục tác, rồi đẻ một quả trứng. TÔI là 我.', 'The chicken tilts its head, clucks, and lays an egg. ME is 我.'), V('Cái ghế kêu “kẹt” một tiếng. Tính là có hay không? BẠN là 你.', 'The chair says “creak”. Is that a yes or a no? YOU is 你.'), V('Bát Giới hắt hơi vào micro, cả làng giật mình. NGHE THẤY là 听到.', 'Pigsy sneezes into the microphone, and the whole village jumps. To HEAR is 听到.')], got, ['请告诉我', '你是否', '听到了']) },
];

/** Lines of the evening's report, with one word gone. */
const GAPS_C: Scene[] = [
  { strip: own('worry'), start: '你□担心，我会准时到的。', want: '不必', signs: ['再说', '不必', '任何'], line: 'rv_s97_worry', words: ['不必'], about: V('Một ngón cái giơ lên, đồng hồ vẫn còn sớm.', 'A thumb goes up, and the clock is in no hurry.'), said: V('Đúng: KHÔNG CẦN lo! Câu tiếp theo.', 'Right: there is NO NEED! Next one.'),
    oops: { 再说: [own('later'), V('再说 là để sau hẵng nói, thường đứng cuối câu. Lo lắng thì ai mà hẹn giờ!', '再说 puts a matter off, at the end of a line. Nobody makes a date to worry!')], 任何: [own('ask'), V('任何 cần một danh từ: 任何人, 任何问题. 担心 là việc người ta làm!', '任何 wants a noun: 任何人, 任何问题. But 担心 is a thing one does!')] } },
  { strip: own('want'), start: '他很想去，□没有时间。', want: '却', signs: ['却', '不必', '再说'], line: 'rv_s97_want', words: ['却'], about: V('Lòng thì ở trên núi, tay thì ở trong đống giấy.', 'The heart is on the mountain, and the hands are in the papers.'), said: V('Đúng: muốn mà LẠI không được! Câu tiếp theo.', 'Right: he wants to, and YET! Next one.'),
    oops: { 不必: [own('worry'), V('不必 là không cần. Anh ấy cần thời gian lắm chứ!', '不必 is no need. But time is just what he does need!')], 再说: [own('later'), V('再说 là để sau. Câu này cần một chữ để quay ngược lại!', '再说 is later. This line wants a word that turns it round!')] } },
  { strip: own('meeting'), start: '请告诉我你明天□参加会议。', want: '是否', signs: ['然而', '再说', '是否'], line: 'rv_s97_meeting', words: ['是否'], about: V('Có dấu đúng, có dấu gạch: chọn một.', 'A tick and a cross: which is it to be?'), said: V('Đúng: CÓ HAY KHÔNG? Câu cuối.', 'Right: WHETHER or not? Last one.'),
    oops: { 然而: [own('tried'), V('然而 là tuy nhiên, nối hai vế ngược nhau. Ở đây chỉ có một câu hỏi!', '然而 is however, between two halves that clash. Here is just one question!')], 再说: [own('later'), V('再说 là để sau. Người ta đang cần biết ngay cơ mà!', '再说 is to put it off. But they want to know now!')] } },
  { strip: own('later'), start: '这件事等明天□吧。', want: '再说', signs: ['然而', '再说', '是否'], line: 'rv_s97_later', words: ['再说'], about: V('Đêm khuya, tờ giấy sang trang ngày mai.', 'Late at night, the paper moves on to tomorrow.'), said: V('', ''),
    oops: { 然而: [own('tried'), V('然而 là tuy nhiên, sau nó phải còn một vế nữa. Câu này hết rồi!', '然而 is however, with more to come behind it. This line is over!')], 是否: [own('meeting'), V('是否 là có hay không, phải kèm một việc. Còn đây là lời hẹn!', '是否 is whether, and wants a thing to ask about. This is a promise!')] } },
];

/** Yes, no and "we do not know" each have a place of their own, and so has the station's own echo, which nobody asks for. */
type Mark = 'yes' | 'echo' | 'unknown' | 'no';
const MARKS: Spot<Mark>[] = [
  { k: 'yes', x: -4.2, open: own('qmyes'), full: own('lmyes'), is: V('Đây là 有回答: đã có người đáp.', 'This is 有回答: somebody has answered.') },
  { k: 'echo', x: -1.4, open: own('qmecho'), full: own('lmecho'), is: V('Đây là 回声: giọng của chính cái máy.', 'This is 回声: the machine’s own voice.') },
  { k: 'no', x: 1.4, open: own('qmno'), full: own('lmno'), is: V('Đây là 不要信: họ nói rõ là không.', 'This is 不要信: they have said no.') },
  { k: 'unknown', x: 4.2, open: own('qmunknown'), full: own('lmunknown'), is: V('Đây là 不知道: chưa ai biết cả.', 'This is 不知道: nobody knows yet.') },
];
const REPORTS: Told<Mark>[] = [
  { need: 'unknown', key: 'rv_s97_mark_hill', words: ['是否'], meant: V('是否听到，还不知道: CHƯA BIẾT có hay không.', '是否听到，还不知道: we do NOT KNOW yet.'), said: V('Đúng: chưa biết không phải là không! Còn hai làng.', 'Right: not known is not the same as no! Two villages left.') },
  { need: 'yes', key: 'rv_s97_mark_east', words: ['不过'], meant: V('收到信了，不过回答晚了: ĐÃ đáp, chỉ là muộn.', '收到信了，不过回答晚了: they DID answer, only late.'), said: V('Đúng: muộn vẫn là có! Còn một làng.', 'Right: late is still a yes! One village left.') },
  { need: 'no', key: 'rv_s97_mark_river', words: ['不必'], meant: V('不必再送信了: họ nói KHÔNG CẦN nữa.', '不必再送信了: they say there is NO NEED.'), said: V('', '') },
];

/** The first half of a sentence leads one way, and the word in the middle turns it round. */
const tape = (): Step => looking([
  { line: 'rv_s97_tape_quiet', sign: 'tape', want: 'quiet', found: 'rv_s97_taped_quiet', things: [['clap', 'pclap'], ['answer', 'panswer'], ['quiet', 'pquiet']],
    say: V('Băng mất một khúc ở cuối. Nghe cả câu rồi chọn khúc còn thiếu!', 'The end of the tape is missing. Listen to the whole line, and choose the piece!'),
    no: { clap: V('广播很成功 nghe như có vỗ tay. Nhưng chữ 却 quay ngược câu lại!', '广播很成功 sounds like applause. But then 却 turns the line round!'), answer: V('Có người nói 收到? Trong câu là 没有人回答 cơ mà!', 'Somebody says 收到? But the line says 没有人回答!') },
    said: V('Đúng! Khúc im lặng cũng phải giữ. Còn một cuộn nữa.', 'Right! Silence is part of the tape too. One more reel.') },
  { line: 'rv_s97_tape_clear', sign: 'tape', want: 'clear', found: 'rv_s97_taped_clear', things: [['clear', 'pclear'], ['smoke', 'psmoke'], ['quiet', 'pquiet']],
    say: V('Cuộn thứ hai. Chữ ở giữa câu đưa ta về phía nào?', 'The second reel. Which way does the word in the middle take us?'),
    no: { smoke: V('机器很旧, đúng. Nhưng 然而 báo trước: phần sau ngược lại!', '机器很旧, that is so. But 然而 gives notice: what follows is the opposite!'), quiet: V('Im lặng là của cuộn trước. Cuộn này nói 声音还很清楚!', 'The silence was on the other reel. This one says 声音还很清楚!') } },
], { name: () => HOST, label: V('Khúc băng nào còn thiếu?', 'Which piece is missing?'), button: V('Khúc này', 'This piece'), next: 'rv_s97c_pig',
  after: V('Thành công, 却 không ai đáp. Cũ, 然而 còn rõ. Nghe hết câu rồi hãy tin!', 'A success, 却 no answer. Old, 然而 clear. Hear a line to its end before you trust it!') });

const THREE: Record<string, Step> = {
  rv_s97c_intro: inside(halves(tell({
    who: 'villager', name: () => HOST, line: () => 'rv_s97_aired', next: 'rv_s97c_teach1', watch: ROOM,
    enter: () => { fresh(); show(own('pclear'), -2.3, -3.2, 1); host(.1, -2.6, { r: -.2, mood: 'wave' }); rui(1.8, -2.6, { r: -.4 }); place(4.9, .7); },
    text: () => V('Tiếng mưa đã lên sóng, rõ từng giọt. Bảng cũ chỉ có hai ô: có và không. Tiểu Thụy cầm phấn, chưa biết ghi đâu.', 'The rain went out on the air, every drop of it. The old board has two boxes, yes and no, and Rui does not know where to write.'),
  }))),
  rv_s97c_teach1: inside(teach({
    who: 'sandy', next: 'rv_s97c_signs',
    list: [
      { ch: '必', word: '不必', say: V('Trái tim 心, thêm một nét phẩy xuyên qua: 必, ắt phải. 不 + 必: KHÔNG CẦN!', 'A heart, 心, with a stroke right through it: 必, must. 不 + 必: NO NEED!'), does: alone('worry') },
      { ch: '过', word: '不过', only: PARTS.过, say: V('辶 bước đi có sẵn. Viết 寸 bên trong: 过, qua. 不 + 过: NHƯNG mà!', '辶, walking, is there. Write 寸 inside: 过, to pass. 不 + 过: BUT!'), does: alone('clothes') },
      { ch: '却', word: '却', only: PARTS.却, say: V('卩 có sẵn. Viết 去 bên trái: 却, lùi lại. Câu đang đi tới thì quay đầu: thế mà LẠI!', '卩 is there. Write 去 on the left: 却, to step back. The line turns round: and YET!'), does: alone('want') },
    ],
    after: V('不过 và 却 đều quay đầu câu. 却 đứng sau chủ ngữ.', '不过 and 却 both turn a line round. 却 comes after the subject.'),
  })),
  rv_s97c_signs: inside(impostor({
    who: 'sandy', words: ['不必', '不过', '却', '听众', '零食', '网友'], next: 'rv_s97c_hear1',
    say: V('Nhãn trên bảng báo cáo lẫn lộn, mỗi lượt sai một cái. Cái nào?', 'The labels on the report are mixed up, and each time one is wrong. Which one?'),
    after: V('Nhãn đúng hết rồi. Giờ nghe báo cáo nhé!', 'All the labels are right. Now hear the report!'),
    rounds: [
      { said: V('Đúng! Đẹp mà đắt là 不过. Thêm lượt nữa.', 'Right! Nice, but expensive: 不过. Once more.'), stands: [
        { hz: '却', under: thing(own('want'), .9), no: V('Muốn đi mà không rảnh: 却 đúng rồi.', 'The wish is there, the time is not: 却 is right.'), words: ['却'] },
        { hz: '不必', under: thing(own('worry'), .9), no: V('Có người trấn an: 不必 đúng rồi.', 'Somebody puts you at ease: 不必 is right.'), words: ['不必'] },
        { hz: '零食', under: thing(own('clothes'), .9), lies: true, truth: '不过', words: ['零食', '不过'] },
      ] },
      { said: V('Đúng! Núi trong mơ, giấy trên bàn: 却. Lượt cuối.', 'Right! A mountain in a dream, and papers on the desk: 却. Last one.'), stands: [
        { hz: '听众', under: thing(own('want'), .9), lies: true, truth: '却', words: ['听众', '却'] },
        { hz: '不过', under: thing(own('clothes'), .9), no: V('Thẻ giá làm mất vui: 不过 đúng rồi.', 'The price spoils the fun: 不过 is right.'), words: ['不过'] },
        { hz: '不必', under: thing(own('worry'), .9), no: V('Còn sớm, khỏi lo: 不必 đúng rồi.', 'It is early, so never mind: 不必 is right.'), words: ['不必'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '不过', under: thing(own('clothes'), .9), no: V('Khen trước, chê giá sau: 不过 đúng rồi.', 'First the praise and then the price: 不过 is right.'), words: ['不过'] },
        { hz: '网友', under: thing(own('worry'), .9), lies: true, truth: '不必', words: ['网友', '不必'] },
        { hz: '却', under: thing(own('want'), .9), no: V('Đồng hồ bị gạch: 却 đúng rồi.', 'The clock is crossed out: 却 is right.'), words: ['却'] },
      ] },
    ],
  })),
  rv_s97c_hear1: inside(heard(HOST, hearFour({
    row: FOUR_C, calls: CALLS_C, next: 'rv_s97c_ink1', name: () => HOST, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Phóng viên thử giọng trước buổi phát. Nghe rồi tới đúng hình!', 'The reporter warms up before the show. Listen, and go to the right picture!'),
    after: V('Ba câu, ba lần đổi hướng, bạn theo kịp cả.', 'Three lines with a turn in them, and you kept up with all.'),
  }))),
  rv_s97c_ink1: inside(mend({
    who: 'tripitaka', words: ['不必', '不过', '却'], trace: true, hide: true, next: 'rv_s97c_teach2',
    get only() { return { 过: PARTS.过, 却: PARTS.却 }; },
    holes: [
      { hz: '不必', at: 1, caption: V('không cần', 'no need'), line: '不必' },
      { hz: '不过', at: 1, caption: V('nhưng mà', 'but'), line: '不过' },
      { hz: '却', at: 0, caption: V('thế mà lại', 'and yet'), line: '却' },
    ],
    say: i => [V('Phấn trên bảng nhoè mất! “KHÔNG CẦN”: chữ cuối, 必.', 'The chalk is smudged! “NO NEED”: the last character, 必.'), V('“NHƯNG MÀ”: chữ cuối, 过.', '“BUT”: the last character, 过.'), V('“THẾ MÀ LẠI”, một chữ: 却.', '“AND YET”, one character: 却.')][i],
    after: V('Bảng rõ lại rồi. Còn ba từ nữa cho bản báo cáo.', 'The board is clear again. Three more words for the report.'),
  })),
  rv_s97c_teach2: inside(teach({
    who: 'tripitaka', next: 'rv_s97c_read',
    list: [
      { ch: '而', word: '然而', say: V('Một nét ngang, dưới như chòm râu bốn sợi: 而, mà. 然 như thế + 而: TUY NHIÊN!', 'A line across, and a beard of four hairs below: 而, and yet. 然, so, + 而: HOWEVER!'), does: alone('tried') },
      { ch: '否', word: '是否', only: PARTS.否, say: V('不 có sẵn. Viết 口 miệng ở dưới: 否, nói không. 是 phải + 否: CÓ HAY KHÔNG!', '不 is there. Write 口, a mouth, below: 否, to say no. 是, yes, + 否: WHETHER or not!'), does: alone('meeting') },
      { ch: '说', word: '再说', only: PARTS.说, say: V('讠 lời nói có sẵn. Viết 兑 bên phải: 说, nói. 再 lại + 说: để SAU HẴNG NÓI!', '讠, words, is there. Write 兑 on the right: 说, to speak. 再, again, + 说: LATER!'), does: alone('later') },
    ],
    after: V('是否 để hỏi, 再说 để hẹn, 然而 để quay đầu câu.', '是否 asks, 再说 puts off, and 然而 turns a line round.'),
  })),
  rv_s97c_read: inside(readTo({
    who: 'sandy', name: V('Tin nhắn gửi tới đài', 'Messages to the station'), label: GO, button: HERE, words: ['然而', '是否', '再说'], row: SPOTS_C, next: 'rv_s97c_hear2',
    say: V('Ba tin nhắn vừa tới. Đọc từng câu: nó nói về hình nào?', 'Three messages have just come in. Read each one: which picture is it about?'),
    after: V('Ba tin nhắn, ba hình, đúng cả.', 'Three messages, three pictures, all correct.'),
    notices: [
      { line: 'rv_s97_tried', words: ['然而'], need: 'tried', meant: LINE_C.tried, said: V('Đúng: học nhiều mà điểm thấp! Câu tiếp theo.', 'Right: so many books, and such a mark! Next message.') },
      { line: 'rv_s97_later', words: ['再说'], need: 'later', meant: LINE_C.later, said: V('Đúng: khuya rồi, để mai! Còn một câu.', 'Right: it is late, so tomorrow! One left.') },
      { line: 'rv_s97_meeting', words: ['是否'], need: 'meeting', meant: LINE_C.meeting, said: V('', '') },
    ],
  })),
  rv_s97c_hear2: inside(heard(RUI, hearFour({
    row: SPOTS_C, calls: SPOT_CALLS_C, next: 'rv_s97c_say', name: () => RUI, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Tiểu Thụy đọc lại tin nhắn qua loa. Nghe rồi tới đúng hình!', 'Rui reads the messages over the speaker. Listen, and go to the right picture!'),
    after: V('Nghe qua loa rè mà bạn vẫn bắt được từng chữ.', 'The speaker crackles, and you still caught every word.'),
  }))),
  rv_s97c_say: inside(counted(() => { turnC = 0; }, errands(beside(askC), {
    who: 'wukong', words: ['不必', '现在', '回答', '电话', '却', '说话', '告诉', '是否', '听'], whole: true, next: 'rv_s97c_ink2',
    after: V('Không giục, không đoán, chỉ hỏi: như thế mới có câu trả lời thật.', 'No hurry, no guess, just a question: that is how a real answer comes.'), rounds: ASKS_C,
  }))),
  rv_s97c_ink2: inside(mend({
    who: 'tripitaka', words: ['然而', '是否', '再说', '不必'], hide: true, next: 'rv_s97c_gaps',
    get only() { return { 否: PARTS.否, 说: PARTS.说 }; },
    holes: [
      { hz: '然而', at: 1, caption: V('tuy nhiên', 'however'), line: '然而' },
      { hz: '是否', at: 1, caption: V('có hay không', 'whether or not'), line: '是否' },
      { hz: '再说', at: 1, caption: V('để sau hẵng nói', 'to put off'), line: '再说' },
      { hz: '不必', at: 1, caption: V('không cần', 'no need'), line: '不必' },
    ],
    say: i => [V('Viết báo cáo từ trí nhớ! “TUY NHIÊN”: chữ cuối, 而.', 'Write the report from memory! “HOWEVER”: the last character, 而.'), V('“CÓ HAY KHÔNG”: chữ cuối, 否.', '“WHETHER OR NOT”: the last character, 否.'), V('“ĐỂ SAU HẴNG NÓI”: chữ cuối, 说.', '“TO PUT OFF”: the last character, 说.'), V('“KHÔNG CẦN”: chữ cuối, 必.', '“NO NEED”: the last character, 必.')][i],
    after: V('Báo cáo gần xong, chỉ còn vài chỗ trống.', 'The report is almost done. Only a few gaps are left.'),
  })),
  rv_s97c_gaps: inside(finishing(GAPS_C, {
    who: 'sandy', name: () => V('Báo cáo buổi tối', 'The evening report'), label: V('Chữ nào còn thiếu?', 'Which word is missing?'), words: ['不必', '却', '是否', '再说'], next: 'rv_s97c_marks', ask: V('Chọn chữ còn thiếu!', 'Choose the missing word!'), size: .95, from: .45,
    after: V('Kín chỗ trống. Giờ đánh dấu từng ngôi làng!', 'No gaps left. Now give every village its mark!'),
  })),
  rv_s97c_marks: inside(heard(RUI, filling(MARKS, REPORTS, {
    label: V('Nghe rồi chọn đúng dấu', 'Listen and find the mark'), words: ['是否', '不过', '不必'], next: 'rv_s97c_tape', button: V('Ghi vào đây', 'Mark it here'), slip: own('flicker'),
    say: V('Tiểu Thụy vẽ thêm một ô: 不知道. Nghe tin từng làng rồi ghi đúng ô!', 'Rui draws one more box: 不知道. Hear about each village, and mark the right one!'),
    oops: V('Ghi nhầm ô, kim đồng hồ nhảy loạn lên. Nghe lại nhé.', 'The wrong box, and the needle jumps about. Listen again.'), after: V('Có, không, và chưa biết: ba ô khác nhau. Ô 回声 bỏ trống, nhẹ cả người!', 'Yes, no, and not known: three boxes. And 回声 stays empty, what a relief!'),
  }))),
  rv_s97c_tape: inside(tape()),
  rv_s97c_pig: inside(readable(lies({
    words: ['不过', '再说', '然而', '却'], next: 'rv_s97c_film',
    say: V('Bát Giới giành micro. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy grabs the microphone. If it fits, walk to 对. If not, to 不对!'),
    after: V('“Rửa bát hả? 明天再说!” Cả làng nghe thấy hết, qua loa.', '“The dishes? 明天再说!” And the whole village heard it, over the speaker.'),
    rounds: [
      { line: lineOf('rv_s97_later'), honest: true, words: ['再说'], no: V('Đêm rồi, tờ giấy sang trang 明天: 明天再说 nói đúng!', 'It is night, and the paper moves to 明天: 明天再说 is true!'), scene: () => show(own('later'), 1.4, .1, .95) },
      { line: lineOf('rv_s97_tried'), honest: false, words: ['然而'], no: V('Đây là cái áo với thẻ giá, đâu phải bài thi 59 điểm!', 'That is a shirt with a price tag, and not a test with 59 on it!'), scene: () => show(own('clothes'), 1.4, .1, .95) },
      { line: lineOf('rv_s97_want'), honest: true, words: ['却'], no: V('Mơ núi mà đồng hồ bị gạch: 却没有时间 nói đúng!', 'A mountain in the mind and a clock crossed out: 却没有时间 is true!'), scene: () => show(own('want'), 1.4, .1, .95) },
      { line: lineOf('rv_s97_clothes'), honest: false, words: ['不过'], no: V('Đây là bàn họp ngày mai, chẳng có cái áo nào!', 'That is tomorrow’s meeting, and there is no shirt!'), scene: () => show(own('meeting'), 1.4, .1, .95) },
    ],
  }))),
  rv_s97c_film: inside(halves(tell({
    who: 'villager', name: () => HOST, line: () => 'rv_s97_truth', next: 'rv_s97c_end', watch: ROOM,
    enter: () => { fresh(); show(own('stack'), -2.3, -2.9, 1.1); host(.1, -2.6, { r: -.2, mood: 'wave' }); rui(1.8, -2.6, { r: -.5, mood: 'cheer' }); place(4.9, .7); },
    text: () => V('Ô 不知道 vừa sáng đèn, một ngăn kéo bật ra: cả chồng địa chỉ máy từng coi là xong, mà chưa ai tới.', 'The lamp of 不知道 comes on, and a drawer springs open: stacks of addresses that the machine had called done, and nobody ever visited.'),
  }))),
  rv_s97c_end: inside({
    who: 'wukong', read: true, apart: true, next: 'rv_s98a_intro', watch: () => ROOM, card: () => wonCard(QUIET_C, g),
    buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('rv_s97a_intro') }],
    enter: () => { show(own('stack'), -2.4, -3.2, 1); host(-.1, -2.7, { r: .2, mood: 'cheer' }); rui(1.8, -2.6, { r: -.4, mood: 'cheer' }); place(4.9, .6); tomorrow(...QUIET_C); sfx.win(); },
    say: V('还有很多地址: còn nhiều địa chỉ lắm. Tiểu Thụy cần một kế hoạch để đi từng nhà. Chơi lại chặng này, hay nghỉ ở đây?', '还有很多地址: so many addresses are left. Rui needs a plan for visiting them all. Play this stage again, or rest here?'),
  }),
};

for (const [steps, from] of [[ONE, 'rv_s97a_intro'], [TWO, 'rv_s97b_intro'], [THREE, 'rv_s97c_intro']] as const) onMeadow(steps, from, V('Đường dây im lặng', 'If the line is quiet'));
