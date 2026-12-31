// Ten Thousand Journeys (design/stage-27-plan.md): Stage 27, in Land 2 (HSK 2).
// Chapter 27A flies after a bird and finds the swimmer who has the first ticket. Chapter 27B puts three kinds of ticket where they belong, and An's sister comes home.
// Chapter 27C finds the end of her film: every clip stops too soon, and in the whole one the passengers are still waving.
import { say, sfx } from '../audio';
import { lineOf } from '../content/content';
import type { Both } from '../game/types';
import { PARTS, wonCard } from '../play/cards';
import { readable } from '../play/listen';
import { mend } from '../play/mend';
import { order as errands, type Errand } from '../play/order';
import { V, me, g, nextRound, paint, q, solved, to, type Step, type Target } from '../play/play';
import { put, shine, show, thing } from '../play/props';
import { both, halves } from '../play/text';
import { ROOM } from '../play/views';
import { flight } from '../world/journey';
import { clearCloth, guests, scenery, spread, type Guest, type Thing } from '../world/picnic';
import { burst } from '../world/scene';
import { fresh, gaps, impostor, lies, poof, teach } from './feast';
import { at, beside } from './lost';
import { hour, later, onMeadow, place, tell, tomorrow } from './picnic';
import { FOUR, hearFour, type Call, type Row } from './stop';

/** The new words of the three chapters (20 HSK 2 entries). */
export const JOURNEY_A = ['鸟', '飞', '晴', '阴', '运动', '游', '游泳', '爱好'];
export const JOURNEY_B = ['旅游', '外国', '出国', '机场', '机票', '门票'];
export const JOURNEY_C = ['上网', '网上', '万', '没意思', '有意思', '跳舞'];

const SISTER = V('Chị của An An', 'An’s sister'), AN = V('An An', 'An'), SWIMMER = V('Người bơi', 'The swimmer'), SOMEBODY = V('Giọng ai đó', 'Somebody’s voice');
const GOLD = [0xffc23a, 0xfff1cf, 0xff8a2a], GREY = [0x8f8aa8, 0xffffff];
/** How high Wukong flies, and how long Pigsy needs from one end of the swimming lane to the other, in seconds. */
const HIGH = .85, FLAP = 2.4;
flight.at = () => me;

/** At the airport, by day. */
const port = (s: Step): Step => { const { enter } = s; return at('airport')(Object.assign(s, { enter: () => { hour(.3); enter?.(); } })); };
const it = (x: number, z: number, more: Partial<Guest> = {}): void => put('eater', x, z, { wears: 'new', ...more });
/** The Word-Eater keeps the paper road from folding: it sits on the crease. */
const onCrease = (x: number, z: number): void => { show('jycrease', x, z, .9); it(x, z, { y: .22, mood: 'cheer' }); };
const an = (x: number, z: number, more: Partial<Guest> = {}): void => put('an', x, z, more);
const sister = (x: number, z: number, more: Partial<Guest> = {}): void => put('sister', x, z, more);
const swimmer = (x: number, z: number, more: Partial<Guest> = {}): void => put('swimmer', x, z, more);

/** What a wrong order says, word for word, and what comes of it: the first wrong word decides. */
export const told = (zh: string, vi: string, en: string, off: Both[], got: string[], want: string[]): Both => { const why = off[got.findIndex((x, i) => x !== want[i])]; return V(`${zh}: “${vi}” ${why.vi}`, `${zh}: “${en}” ${why.en}`); };
/** Starts a step's own count of rounds again whenever the step begins. */
export const counted = (reset: () => void, s: Step): Step => { const { enter } = s; return Object.assign(s, { enter: () => { reset(); enter?.(); } }); };
/** Shows one thing alone while a character is taught. */
const alone = (what: Thing, size = 1.1) => (): void => { clearCloth(); show(what, 0, -2, size); shine(); };

const FROM = [-4.2, -1.4, 1.4, 4.2] as const;
/** One of four things in a row. */
export const one = (i: number, what: Thing, vi: string, en: string, size = 1): Row[string] => ({ x: FROM[i], put: x => show(what, x, .1, size), is: V(vi, en) });

export interface Notice { line: string; words: string[]; need: string; meant: Both; said: Both }
/** Reading (T6): a notice stands there in Chinese only, and the player goes to the one of four things it fits. slip: what else a wrong one does. */
export const readTo = (o: { who: Step['who']; name: Both; label: Both; button: Both; words: string[]; row: Row; notices: Notice[]; next: string; say: Both; after: Both; stand?: () => void; slip?: () => void }): Step => {
  let r = 0, still = false;
  const lay = (): void => { clearCloth(); for (const s of Object.values(o.row)) s.put(s.x); o.stand?.(); };
  const target = ([id, s]: [string, Row[string]]): Target => {
    const n = o.notices[r], here = { x: s.x, z: 1, reach: 1.3, y: 3.3, id, words: n.words, button: o.button };
    if (id !== n.need) return { ...here, no: both(s.is, n.meant), act: () => { burst(s.x, 1.4, .8, 16, GREY); o.slip?.(); } };
    return { ...here, act: () => {
      burst(s.x, 1.4, .8, 28, GOLD); if (r === o.notices.length - 1) { solved(lineOf(n.line)); return; }
      still = true; nextRound(n.said); say(lineOf(n.line)); q.t = -2.2; later(2.2, () => { still = false; r++; lay(); place(2.8, 4.8); q.look = 0; paint(); });
    } };
  };
  return {
    who: o.who, name: () => o.name, label: o.label, kind: 'T6', words: o.words, next: o.next, after: o.after, max: 4, apart: true, watch: () => FOUR, at: () => ({ x: FROM[0], z: 1 }),
    get line() { return lineOf(o.notices[r]?.line ?? o.notices[0].line); },
    get film() { return q.done ? undefined : () => ({ zh: [lineOf(o.notices[r].line)], open: false }); },
    say: o.say, enter: () => { r = 0; still = false; place(2.8, 4.8); q.look = 0; lay(); }, go: () => still ? [] : Object.entries(o.row).map(target),
  };
};

// ---- Chapter 27A: Bird's-eye view -------------------------------------------------------------------------------------------------------
const SKIES: Row = {
  sunny: one(0, 'jysunny', 'Đây là bầu trời có nắng: 晴天.', 'This piece of sky has the sun in it: 晴天.'),
  bird: one(1, 'jybird', 'Con chim này vẫn đậu trên cành: 没飞.', 'This bird still sits on its branch: 没飞.'),
  cloudy: one(2, 'jycloudy', 'Đây là bầu trời đầy mây xám: 阴天.', 'This piece of sky is full of grey clouds: 阴天.'),
  off: one(3, 'jyoff', 'Con chim này đã rời cành: 飞走了.', 'This bird has left its branch: 飞走了.'),
};
const MEANT = {
  sunny: V('Câu này là 今天是晴天: hôm nay trời QUANG, có nắng.', 'It says 今天是晴天: today it is SUNNY.'), cloudy: V('Câu này là 今天是阴天: hôm nay trời ÂM U.', 'It says 今天是阴天: today it is CLOUDY.'),
  flown: V('Câu này là 鸟飞走了: chim BAY đi rồi.', 'It says 鸟飞走了: the bird has FLOWN away.'), stays: V('Câu này là 鸟没飞: chim KHÔNG bay.', 'It says 鸟没飞: the bird did NOT fly.'),
};
const SKY_CALLS: Call[] = [
  { need: 'cloudy', words: ['阴'], short: 'jy_cloudy', full: 'jy_cloudy_not', meant: MEANT.cloudy },
  { need: 'off', words: ['鸟', '飞'], short: 'jy_flown', full: 'jy_flown_not', meant: MEANT.flown },
  { need: 'sunny', words: ['晴'], short: 'jy_sunny', full: 'jy_sunny_not', meant: MEANT.sunny },
];
const POOL: Row = {
  fish: one(0, 'jyfish', 'Đây là con cá trong bể. Cá thì không biết nói.', 'This is a fish in a bowl. A fish does not talk.', .95),
  run: one(1, 'jyrun', 'Người này đang chạy: 跑步.', 'This one is running: 跑步.'),
  swim: one(2, 'jyswim', 'Người này đang bơi trong bể: 游泳.', 'This one is swimming in the pool: 游泳.', .95),
  sing: one(3, 'jysing', 'Người này cầm micro hát: 唱歌.', 'This one sings into a microphone: 唱歌.'),
};
const POOL_CALLS: Call[] = [
  { need: 'sing', words: ['爱好'], short: 'jy_hobby', full: 'jy_hobby_not', meant: V('我的爱好是唱歌: SỞ THÍCH của mình là ca hát.', '我的爱好是唱歌: my HOBBY is singing.') },
  { need: 'fish', words: ['游'], short: 'jy_fish', full: 'jy_fish_not', meant: V('鱼在水里游: con CÁ bơi trong nước.', '鱼在水里游: the FISH swims in the water.') },
  { need: 'run', words: ['运动'], short: 'jy_sport', full: 'jy_sport_not', meant: V('我喜欢的运动是跑步: MÔN THỂ THAO mình thích là chạy bộ.', '我喜欢的运动是跑步: the SPORT I like is running.') },
  { need: 'swim', words: ['游泳'], short: 'jy_can_swim', full: 'jy_can_swim_not', meant: V('我会游泳: mình biết BƠI.', '我会游泳: I can SWIM.') },
];
/** Pigsy takes "fly" for "swim", and flaps all the way down the lane. */
const flap = (): void => {
  show('jyflap', 0, -2.9, 1.15); put('pigsy', -2.6, -2.9, { r: Math.PI / 2, mood: 'cheer' });
  for (let i = 1; i <= 24; i++) later(FLAP * i / 24, () => { if (spread.has('jyflap') && guests.pigsy) guests.pigsy.x = -2.6 + 5.2 * i / 24; });
  later(FLAP + .5, () => { if (spread.delete('jyflap')) delete guests.pigsy; });
};

let turnA = 0;
const askPool = (): void => { swimmer(-3.5, .2, { r: .4, mood: turnA === 0 ? 'wave' : '' }); if (turnA === 1) show('jyfish', 3.5, -.2, .8); else if (turnA === 2) show('jytkfly', 3.5, -.3, .75); };
const poolAct = (_: string[], right: boolean): void => {
  clearCloth();
  if (!right) { show('jyflap', 0, .1); put('pigsy', -1.8, .1, { r: Math.PI / 2, mood: 'cheer' }); for (let i = 1; i <= 24; i++) later(FLAP * i / 24, () => { if (guests.pigsy && spread.has('jyflap')) guests.pigsy.x = -1.8 + 3.6 * i / 24; }); poof(false); return; }
  if (turnA === 0) show('jyswim', 0, .1, 1.15); else { swimmer(-1.1, .2, { r: .3, mood: 'cheer' }); show(turnA === 1 ? 'jyswim' : 'jytkfly', 1.2, 0, .9); }
  poof(true); turnA++;
};
const POOL_ASKS: Errand[] = [
  { slots: [['你的', '他的'], ['爱好', '书'], ['是什么', '在哪儿']], want: ['你的', '爱好', '是什么'], about: ['你', '爱好', '什么'], line: lineOf('jy_hobby_q'), does: poolAct,
    say: V('Có người đội mũ vàng vẫy tay. Hỏi cô ấy: SỞ THÍCH CỦA BẠN LÀ GÌ?', 'Somebody in a yellow cap is waving. Ask her: WHAT IS YOUR HOBBY?'), said: V('Cô ấy nhảy ùm xuống nước: bơi! Vậy ai xuống nước lấy vé được?', 'She jumps right in: swimming! So who can fetch a ticket from the water?'),
    gag: got => told(got.join(''), `${{ 爱好: 'Sở thích', 书: 'Sách' }[got[1]]} của ${{ 你的: 'bạn', 他的: 'anh ấy' }[got[0]]} ${{ 是什么: 'là gì', 在哪儿: 'ở đâu' }[got[2]]}?`, `${{ 是什么: 'What', 在哪儿: 'Where' }[got[2]]} is ${{ 你的: 'your', 他的: 'his' }[got[0]]} ${{ 爱好: 'hobby', 书: 'book' }[got[1]]}?`, [
      V('Bát Giới tưởng hỏi hắn: “Bay!” Rồi hắn vỗ tay dọc làn bơi.', 'Pigsy thinks you mean him: “Flying!” And he flaps off down the lane.'), V('Sách mà xuống nước thì ướt hết. Đang hỏi SỞ THÍCH cơ: 爱好.', 'A book would get soaked in there. We ask about a HOBBY: 爱好.'), V('Sở thích đâu có chỗ ở! Hỏi LÀ GÌ: 是什么.', 'A hobby has no address! Ask WHAT it is: 是什么.')], got, ['你的', '爱好', '是什么']) },
  { slots: [['鱼', '她'], ['会', '不会'], ['飞', '游泳']], want: ['她', '会', '游泳'], about: ['她', '会', '游泳'], line: lineOf('jy_she_swims'), does: poolAct,
    say: V('Vé nằm dưới đáy bể. Con cá cũng bơi giỏi, nhưng không trả vé được! Chỉ người đội mũ vàng: CÔ ẤY BIẾT BƠI!', 'The ticket is at the bottom. The fish swims well too, but it cannot hand us a ticket! Point to the one in the cap: SHE CAN SWIM!'), said: V('Ùm một cái, cô ấy ngoi lên với tờ vé! Giờ xin lại cho lễ phép.', 'One dive, and up she comes with the ticket! Now ask for it politely.'),
    gag: got => told(got.join(''), `${{ 鱼: 'Con cá', 她: 'Cô ấy' }[got[0]]} ${{ 会: 'biết', 不会: 'không biết' }[got[1]]} ${{ 飞: 'bay', 游泳: 'bơi' }[got[2]]}.`, `${{ 鱼: 'The fish', 她: 'She' }[got[0]]} ${{ 会: 'can', 不会: 'cannot' }[got[1]]} ${{ 飞: 'fly', 游泳: 'swim' }[got[2]]}.`, [
      V('Con cá nhìn tờ vé, rồi nhìn bạn. Nó không có tay! Ta cần CÔ ẤY: 她.', 'The fish looks at the ticket, then at you. It has no hands! We need HER: 她.'), V('Cô ấy vừa bơi ngay trước mắt mà! BIẾT là 会.', 'She just swam right in front of us! CAN is 会.'), V('Bát Giới nghe “bay” liền vỗ tay phành phạch. Bơi là 游泳!', 'Pigsy hears “fly” and flaps his arms. Swimming is 游泳!')], got, ['她', '会', '游泳']) },
  { slots: [['请', '不要'], ['给我', '给鱼'], ['票', '水']], want: ['请', '给我', '票'], about: ['请', '我', '票'], line: lineOf('jy_give_ticket'), does: poolAct,
    say: V('Cô ấy giơ tờ vé ướt lên. Xin thật lễ phép: LÀM ƠN ĐƯA VÉ CHO MÌNH.', 'She holds up the wet ticket. Ask politely: PLEASE GIVE ME THE TICKET.'),
    gag: got => told(got.join(''), `${{ 请: 'Làm ơn', 不要: 'Đừng' }[got[0]]} đưa ${{ 票: 'vé', 水: 'nước' }[got[2]]} cho ${{ 给我: 'mình', 给鱼: 'con cá' }[got[1]]}.`, `${{ 请: 'Please', 不要: 'Do not' }[got[0]]} give ${{ 给我: 'me', 给鱼: 'the fish' }[got[1]]} ${{ 票: 'the ticket', 水: 'water' }[got[2]]}.`, [
      V('Cô ấy giấu tờ vé ra sau lưng. Lễ phép thì bắt đầu bằng 请!', 'She hides the ticket behind her back. Being polite starts with 请!'), V('Con cá há miệng chờ. Đừng, nó nuốt mất! Đưa cho MÌNH: 给我.', 'The fish opens its mouth. Don’t, it will swallow it! Give it to ME: 给我.'), V('Ào! Bát Giới lãnh nguyên một xô nước. VÉ là 票 cơ.', 'Splash! Pigsy gets a whole bucket. The TICKET is 票.')], got, ['请', '给我', '票']) },
];

const ONE: Record<string, Step> = {
  ja_intro: port(halves(tell({
    who: 'villager', name: () => AN, line: () => 'jy_sister_home', next: 'ja_teach1', watch: ROOM,
    enter: () => { fresh(); an(-.8, -2.6, { r: .2, mood: 'cheer' }); onCrease(1.6, -2.6); show('jybird', -3.4, -3.7, .85); place(4.9, .7); },
    text: () => V('Chị của An An hôm nay bay về, mang theo một cuốn phim. Vù! Gió cuốn ba tấm vé bay mất. Xe thấy đồng hồ sân bay, lại muốn gấp đường. Lần này Quỷ Nuốt Chữ ngồi luôn lên nếp gấp!', 'An’s sister flies home today, with a film she made. Whoosh! A gust carries three tickets off. The bus sees the airport clock and wants to fold the road again. This time the Word-Eater sits down right on the crease!'),
  }))),
  ja_teach1: port(teach({
    who: 'sandy', next: 'ja_fly',
    list: [
      { ch: '鸟', word: '鸟', say: V('Cái đầu ở trên, đôi cánh ở dưới: con CHIM!', 'A head on top, wings below: a BIRD!'), does: alone('jybird') },
      { ch: '飞', word: '飞', say: V('Đôi cánh vỗ mạnh: BAY!', 'Wings that beat hard: to FLY!'), does: alone('jyoff') },
      { ch: '晴', word: '晴', only: PARTS.晴, say: V('Bên phải là 青, màu trời xanh. Viết mặt trời 日: trời QUANG!', 'On the right is 青, the blue of the sky. Write the sun 日: SUNNY!'), does: alone('jysunny') },
      { ch: '阴', word: '阴', only: PARTS.阴, say: V('Viết mặt trăng 月 sau sườn đồi: trời ÂM U!', 'Write the moon 月 behind a hill: CLOUDY!'), does: alone('jycloudy') },
    ],
    after: V('鸟 là chim, 飞 là bay, 晴 là trời quang, 阴 là trời âm u. Lên mây thôi!', '鸟 is a bird, 飞 to fly, 晴 sunny, 阴 cloudy. Up on the cloud!'),
  })),
  ja_fly: port((s => { const { enter } = s; return Object.assign(s, { enter: () => { scenery.fly = HIGH; enter?.(); } }); })(readTo({
    who: 'sandy', name: V('Bảng tin trên trời', 'The notice in the sky'), label: V('Đọc rồi bay tới đó', 'Read and fly there'), button: V('Đậu ở đây', 'Land here'), words: ['鸟', '飞', '晴', '阴'], row: SKIES, next: 'ja_hear1', slip: flap, stand: () => show('jycloud', 0, 0),
    say: V('Tờ vé bay theo con chim. Đọc bảng tin rồi cưỡi mây tới đúng chỗ!', 'The ticket flew off after the bird. Read the notice, and ride your cloud to the place it means!'),
    after: V('Con chim đậu bên hồ bơi. Tờ vé rơi xuống nước rồi!', 'The bird lands beside the pool. And the ticket has dropped into the water!'),
    notices: [
      { line: 'jy_sunny', words: ['晴'], need: 'sunny', meant: MEANT.sunny, said: V('Đúng bầu trời có nắng! Thông báo tiếp theo.', 'The sunny sky it is! Next notice.') },
      { line: 'jy_stays', words: ['鸟', '飞'], need: 'bird', meant: MEANT.stays, said: V('Đúng con chim còn đậu! Thông báo tiếp theo.', 'The bird that stayed! Next notice.') },
      { line: 'jy_cloudy', words: ['阴'], need: 'cloudy', meant: MEANT.cloudy, said: V('Đúng chỗ có mây xám! Còn một thông báo.', 'Right, the grey clouds! One notice left.') },
      { line: 'jy_flown', words: ['鸟', '飞'], need: 'off', meant: MEANT.flown, said: V('', '') },
    ],
  }))),
  ja_hear1: port(hearFour({
    row: SKIES, calls: SKY_CALLS, next: 'ja_ink1', name: () => SOMEBODY, stand: () => an(0, -2.8, { mood: 'wave' }),
    label: V('Nghe rồi tìm đúng cảnh', 'Listen and find the picture'), button: V('Cảnh này', 'This picture'), next1: V('Đúng cảnh đó! Nghe tiếp.', 'That is the one! Listen again.'),
    say: V('Loa sân bay báo tin. Nghe rồi tới đúng cảnh!', 'The airport speaker has news. Listen, and go to the right picture!'),
    after: V('Trời quang, trời âm u, chim bay: bạn nghe ra cả!', 'Sunny, cloudy, a bird that flew: you heard them all!'),
  })),
  ja_ink1: port(mend({
    who: 'tripitaka', words: ['鸟', '飞', '晴', '阴'], trace: true, hide: true, next: 'ja_teach2',
    get only() { return { 晴: PARTS.晴, 阴: PARTS.阴, ...gaps({ 鸟: [2, 3, 4] }) }; },
    holes: [
      { hz: '一只鸟', at: 2, caption: V('một con chim', 'a bird'), line: '鸟' },
      { hz: '飞走了', at: 0, caption: V('bay đi rồi', 'flown away'), line: '飞' },
      { hz: '晴天', at: 0, caption: V('trời quang', 'sunny'), line: '晴' },
      { hz: '阴天', at: 0, caption: V('trời âm u', 'cloudy'), line: '阴' },
    ],
    say: i => [V('Mây cọ nhòe hết bảng tin! “Một con chim”: 鸟.', 'The cloud wiped the notices! “A bird”: 鸟.'), V('“Bay đi rồi”: 飞.', '“Flown away”: 飞.'), V('“Trời quang”: phần 日 bên trái của 晴.', '“Sunny”: the 日 on the left of 晴.'), V('“Trời âm u”: phần 月 bên phải của 阴.', '“Cloudy”: the 月 on the right of 阴.')][i],
    after: V('Bảng tin lại rõ! Giờ tìm người lấy được vé dưới nước.', 'The notices are clear! Now for somebody who can get a ticket out of the water.'),
  })),
  ja_teach2: port(teach({
    who: 'tripitaka', next: 'ja_signs',
    list: [
      { ch: '运', word: '运动', only: PARTS.运, say: V('Viết 云, đám mây, trên bước chân 辶. Với 动 thành 运动, THỂ THAO!', 'Write 云, a cloud, on the walking foot 辶. With 动 it makes 运动, SPORT!'), does: alone('jyrun') },
      { ch: '游', word: '游', only: PARTS.游, say: V('氵 là nước ở bên trái. Viết phần bên phải: BƠI!', '氵, water, is on the left. Write the part on the right: to SWIM!'), does: alone('jyfish') },
      { ch: '泳', word: '游泳', only: PARTS.泳, say: V('Lại nước 氵. Viết 永: 游泳, BƠI LỘI!', 'Water 氵 again. Write 永: 游泳, SWIMMING!'), does: alone('jyswim') },
      { ch: '好', word: '爱好', say: V('爱 yêu + 好 thích: 爱好, SỞ THÍCH. Ở đây 好 đọc là hào!', '爱 love + 好 be fond of: 爱好, a HOBBY. Here 好 is said hào!'), does: alone('jyhobby') },
    ],
    after: V('运动 là thể thao, 游 và 游泳 là bơi, 爱好 là sở thích.', '运动 is sport, 游 and 游泳 are to swim, 爱好 is a hobby.'),
  })),
  ja_signs: port(impostor({
    who: 'sandy', words: ['运动', '游', '游泳', '爱好'], next: 'ja_hear2',
    say: V('Hồ bơi treo biển mới. Tấm nào sai?', 'The pool has new signs. Which one is wrong?'),
    after: V('Biển đúng hết! Giờ nghe từng người nói.', 'All the signs are right! Now listen to everybody.'),
    rounds: [
      { said: V('Đúng! Cả một kệ những thứ người ta yêu thích: 爱好. Thêm lượt nữa.', 'Right! A whole shelf of things people love to do: 爱好. Once more.'), stands: [
        { hz: '游', under: thing('jyfish', .95), no: V('Con cá bơi trong bể: 游 đúng rồi.', 'A fish swims in its bowl: 游 is right.'), words: ['游'] },
        { hz: '游泳', under: thing('jyhobby', .95), lies: true, truth: '爱好', words: ['游泳', '爱好'] },
        { hz: '运动', under: thing('jyrun'), no: V('Chạy bộ là một môn thể thao: 运动 đúng rồi.', 'Running is a sport: 运动 is right.'), words: ['运动'] },
      ] },
      { said: V('Đúng! Dưới nước là 游泳. Lượt cuối.', 'Right! In the water it is 游泳. Last one.'), stands: [
        { hz: '唱歌', under: thing('jyswim', .95), lies: true, truth: '游泳', words: ['游泳'] },
        { hz: '爱好', under: thing('jyhobby', .95), no: V('Bóng, máy ảnh, đàn, tranh, và một trái tim: 爱好 đúng rồi.', 'A ball, a camera, a guitar, a picture, and a heart: 爱好 is right.'), words: ['爱好'] },
        { hz: '运动', under: thing('jyrun'), no: V('Chạy bộ là một môn thể thao: 运动 đúng rồi.', 'Running is a sport: 运动 is right.'), words: ['运动'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '游', under: thing('jyfish', .95), no: V('Con cá bơi trong bể: 游 đúng rồi.', 'A fish swims in its bowl: 游 is right.'), words: ['游'] },
        { hz: '唱歌', under: thing('jysing'), no: V('Người này đang hát vào micro: 唱歌 đúng rồi.', 'This one sings into a microphone: 唱歌 is right.'), words: ['爱好'] },
        { hz: '睡觉', under: thing('jyrun'), lies: true, truth: '运动', words: ['运动'] },
      ] },
    ],
  })),
  ja_hear2: port(hearFour({
    row: POOL, calls: POOL_CALLS, next: 'ja_say', name: () => SOMEBODY, stand: () => {},
    label: V('Nghe rồi tìm đúng chỗ', 'Listen and find who it is'), button: V('Câu này ở đây', 'It is this one'), next1: V('Đúng rồi! Nghe tiếp.', 'That is right! Listen again.'),
    say: V('Mỗi câu nói về một chỗ bên hồ. Nghe rồi đi tới đó!', 'Each line is about one place at the pool. Listen, and go there!'),
    after: V('Người biết bơi là cô đội mũ vàng. Lại gần hỏi nào!', 'The one who can swim wears a yellow cap. Let us go and ask her!'),
  })),
  ja_say: port(counted(() => { turnA = 0; }, errands(beside(askPool), {
    who: 'wukong', words: ['爱好', '游泳', '你', '什么', '她', '会', '请', '我', '票'], whole: true, next: 'ja_ink2',
    after: V('Tờ vé đầu tiên về tay! Phơi lên cho khô đã.', 'We have the first ticket! Now hang it up to dry.'), rounds: POOL_ASKS,
  }))),
  ja_ink2: port(mend({
    who: 'tripitaka', words: ['运动', '游', '游泳', '爱好'], hide: true, next: 'ja_pig',
    get only() { return { 运: PARTS.运, 游: PARTS.游, 泳: PARTS.泳, 爱: PARTS.爱, ...gaps({ 动: [2, 3, 4, 5], 好: [3, 4, 5] }) }; },
    holes: [
      { hz: '喜欢运动', at: [2, 3], caption: V('thích thể thao', 'likes sport'), line: '运动' },
      { hz: '在水里游', at: 3, caption: V('bơi trong nước', 'swims in the water'), line: '游' },
      { hz: '会游泳', at: [1, 2], caption: V('biết bơi', 'can swim'), line: '游泳' },
      { hz: '你的爱好', at: [2, 3], caption: V('sở thích của bạn', 'your hobby'), line: '爱好' },
    ],
    say: i => [V('Bảng của hồ bơi ướt nhòe! Viết từ trí nhớ. “Thích thể thao”: 运, rồi 动.', 'The pool’s board is soaked! Write from memory. “Likes sport”: 运, then 动.'), V('“Bơi trong nước”: phần bên phải của 游.', '“Swims in the water”: the right side of 游.'), V('“Biết bơi”: 游, rồi 泳.', '“Can swim”: 游, then 泳.'), V('“Sở thích của bạn”: 爱, rồi 好.', '“Your hobby”: 爱, then 好.')][i],
    after: V('Bảng đã khô, chữ đã rõ. Cô ấy đập tay với bạn!', 'The board is dry and clear. The swimmer gives you a high five!'),
  })),
  ja_pig: port(readable(lies({
    words: ['游泳', '鸟', '飞', '阴', '运动'], next: 'ja_end',
    say: V('Lượt hai: con chim đổi hướng, Bát Giới làm phát thanh viên. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: the bird has changed direction, and Pigsy reads the news. If it fits, walk to 对. If not, to 不对!'),
    after: V('Tin nào đúng, tin nào sai, rõ cả rồi. Bát Giới đi lau khô đôi cánh tưởng tượng.', 'Now we know what is news and what is nonsense. Pigsy goes to dry his imaginary wings.'),
    rounds: [
      { line: lineOf('jy_she_swims'), honest: true, words: ['游泳'], no: V('Cô ấy đang bơi trong bể kìa: 她会游泳 là đúng!', 'Look, she is swimming in the pool: 她会游泳 is true!'), scene: () => show('jyswim', 1.4, .1) },
      { line: lineOf('jy_flown'), honest: false, words: ['鸟', '飞'], no: V('Con chim vẫn đậu trên cành: nó chưa 飞走 đâu!', 'The bird still sits on its branch: it has not 飞走!'), scene: () => show('jybird', 1.4, .1) },
      { line: lineOf('jy_cloudy'), honest: false, words: ['阴'], no: V('Mặt trời đang chiếu: 晴天 chứ, không phải 阴天!', 'The sun is shining: that is 晴天, not 阴天!'), scene: () => show('jysunny', 1.4, .1) },
      { line: lineOf('jy_likes_sport'), honest: true, words: ['运动'], no: V('Chạy hăng thế kia: 喜欢运动 là đúng!', 'Look at that running: 喜欢运动 is true!'), scene: () => show('jyrun', 1.4, .1) },
    ],
  }))),
  ja_end: port({
    who: 'wukong', read: true, apart: true, next: 'jb_intro', watch: () => ROOM, card: () => wonCard(JOURNEY_A, g),
    enter: () => { swimmer(-1.7, -2.8, { r: .3, mood: 'cheer' }); an(.3, -2.7, { mood: 'cheer' }); onCrease(2.5, -2.6); show('jytkfly', -3.6, -3.8, .75); place(4.9, .6); tomorrow(...JOURNEY_A); sfx.win(); },
    say: V('Tờ vé đầu tiên đã khô: một chuyến bay về hôm nay! Nghỉ ở đây hay ra sân bay đón chị?', 'The first ticket is dry: a flight that lands today! Rest here, or go and meet the sister?'),
  }),
};

// ---- Chapter 27B: Which ticket gets her home? -----------------------------------------------------------------------------------------------
const TRIPS: Row = {
  tour: one(0, 'jytour', 'Ba lô, máy ảnh, Trường Thành: người này đi chơi, 旅游.', 'A backpack, a camera, the Great Wall: somebody on a trip, 旅游.', .95),
  home: one(1, 'home', 'Đây là ngôi nhà. Không ai ở nhà cả.', 'This is a house. And nobody is at home.', .9),
  abroad: one(2, 'jyabroad', 'Bàn làm việc dưới tòa tháp nước ngoài: 在外国工作.', 'A desk under a foreign tower: 在外国工作.', .95),
  leave: one(3, 'jyleave', 'Máy bay rời hòn đảo, sang nước khác: 出国.', 'A plane leaves the island for another country: 出国.', .95),
};
const TRIP_CALLS: Call[] = [
  { need: 'leave', words: ['出国'], short: 'jy_leaving', full: 'jy_leaving_not', meant: V('姐姐明天出国: ngày mai chị RA NƯỚC NGOÀI.', '姐姐明天出国: my sister GOES ABROAD tomorrow.') },
  { need: 'tour', words: ['旅游'], short: 'jy_travel', full: 'jy_travel_not', meant: V('我喜欢旅游: mình thích DU LỊCH.', '我喜欢旅游: I like TRAVELLING.') },
  { need: 'abroad', words: ['外国'], short: 'jy_abroad', full: 'jy_abroad_not', meant: V('他在外国工作: anh ấy làm việc ở NƯỚC NGOÀI.', '他在外国工作: he works in a FOREIGN COUNTRY.') },
];
const VENUES: Row = {
  gate: one(0, 'jygate', 'Đây là chiếc máy bay đang chờ khách lên.', 'This is the plane, waiting for its passengers.', .95),
  cinema: one(1, 'jycinema', 'Đây là cửa rạp chiếu phim.', 'This is the entrance of the cinema.', .95),
  dash: one(2, 'jydash', 'Đây là chỗ để vé trên xe buýt.', 'This is the dash of the bus.', .95),
  port: one(3, 'jyport', 'Đây là tòa nhà sân bay có đài quan sát: 机场.', 'This is the airport building with its tower: 机场.', .95),
};
const TICKETS: Row = {
  door: one(0, 'jytkdoor', 'Tờ này vẽ cuộn phim và cánh cửa: 门票.', 'This one shows a film reel and a door: 门票.'),
  port: one(1, 'jyport', 'Đây là tòa nhà sân bay: 机场.', 'This is the airport building: 机场.', .95),
  fly: one(2, 'jytkfly', 'Tờ này vẽ chiếc máy bay: 机票.', 'This one shows a plane: 机票.'),
  bus: one(3, 'jytkbus', 'Tờ này vẽ chiếc xe buýt: vé xe.', 'This one shows a bus: a bus ticket.'),
};
const TICKET_CALLS: Call[] = [
  { need: 'fly', words: ['机票'], short: 'jy_got_plane', full: 'jy_got_plane_not', meant: V('我买了机票: mình đã mua VÉ MÁY BAY.', '我买了机票: I bought a PLANE TICKET.') },
  { need: 'port', words: ['机场'], short: 'jy_to_airport', full: 'jy_to_airport_not', meant: V('我要去机场: mình muốn đến SÂN BAY.', '我要去机场: I am going to the AIRPORT.') },
  { need: 'door', words: ['门票'], short: 'jy_buy_door', full: 'jy_buy_door_not', meant: V('我要买门票: mình muốn mua VÉ VÀO CỬA.', '我要买门票: I want to buy an ADMISSION TICKET.') },
];

let turnB = 0;
const askTrip = (): void => { sister(-3.5, .2, { r: .4, mood: turnB === 0 ? 'wave' : '' }); show((['jytour', 'jydash', 'jycinema'] as const)[turnB] ?? 'jycinema', 3.6, -.4, .75); };
const tripAct = (_: string[], right: boolean): void => {
  clearCloth(); const what = (['jyabroad', 'jydash', 'jycinema'] as const)[turnB];
  if (right) { sister(-1.4, .3, { r: .4, mood: 'cheer' }); show(what, 1.1, -.1, .95); } else { put('pigsy', -1.3, .3, { r: .3, mood: 'angry' }); show((['jyfish', 'jygate', 'jytkfly'] as const)[turnB], 1.1, -.1, .9); }
  poof(right); if (right) turnB++;
};
const TRIP_ASKS: Errand[] = [
  { slots: [['她', '你'], ['去外国', '去水里'], ['旅游了吗', '工作了吗']], want: ['你', '去外国', '旅游了吗'], about: ['你', '外国', '旅游'], line: lineOf('jy_trip_q'), does: tripAct,
    say: V('Chị bước ra từ cửa đến, máy ảnh đeo cổ. Hỏi chị: CHỊ ĐI DU LỊCH NƯỚC NGOÀI À?', 'She walks out of the arrivals door with a camera. Ask her: DID YOU TRAVEL IN A FOREIGN COUNTRY?'), said: V('“Đúng thế! Và chị quay được một cuốn phim.” Giờ mời chị về.', '“I did! And I made a film.” Now ask her to come home with us.'),
    gag: got => told(got.join(''), `${{ 她: 'Cô ấy', 你: 'Chị' }[got[0]]} ra ${{ 去外国: 'nước ngoài', 去水里: 'dưới nước' }[got[1]]} ${{ 旅游了吗: 'du lịch', 工作了吗: 'làm việc' }[got[2]]} à?`, `Did ${{ 她: 'she', 你: 'you' }[got[0]]} go ${{ 去外国: 'to a foreign country', 去水里: 'into the water' }[got[1]]} to ${{ 旅游了吗: 'travel', 工作了吗: 'work' }[got[2]]}?`, [
      V('Chị quay lại tìm xem “cô ấy” nào. Nói với chị thì dùng 你!', 'She looks round for some other “she”. To talk TO her, say 你!'), V('Con cá lắc đầu: không thấy ai xuống đây cả. NƯỚC NGOÀI là 外国.', 'The fish shakes its head: nobody came down here. A FOREIGN COUNTRY is 外国.'), V('Đeo máy ảnh với ba lô thế kia mà đi làm à? DU LỊCH là 旅游!', 'Off to work with a camera and a backpack? TRAVELLING is 旅游!')], got, ['你', '去外国', '旅游了吗']) },
  { slots: [['我们', '他们'], ['坐飞机', '坐公交车'], ['回家', '出国']], want: ['我们', '坐公交车', '回家'], about: ['我们', '公交车', '家'], line: lineOf('jy_bus_home'), does: tripAct,
    say: V('Chiếc xe đỏ đang chờ ngoài cửa. Rủ chị: CHÚNG TA ĐI XE BUÝT VỀ NHÀ!', 'The red bus waits outside. Tell her: WE TAKE THE BUS HOME!'), said: V('Chị cười: “Nhưng phim thì phải chiếu ở rạp!” Tới quầy vé nào.', 'She smiles: “But a film belongs in a cinema!” Off to the ticket window.'),
    gag: got => told(got.join(''), `${{ 我们: 'Chúng ta', 他们: 'Họ' }[got[0]]} đi ${{ 坐飞机: 'máy bay', 坐公交车: 'xe buýt' }[got[1]]} ${{ 回家: 'về nhà', 出国: 'ra nước ngoài' }[got[2]]}.`, `${{ 我们: 'We', 他们: 'They' }[got[0]]} take the ${{ 坐飞机: 'plane', 坐公交车: 'bus' }[got[1]]} ${{ 回家: 'home', 出国: 'to another country' }[got[2]]}.`, [
      V('Thế còn chị đi với ai? CHÚNG TA là 我们!', 'And who goes with her? WE is 我们!'), V('Chị vừa xuống máy bay xong! Chiếc xe đỏ bấm còi: 公交车.', 'She only just got off a plane! The red bus honks: 公交车.'), V('Chị mới về mà lại đi nữa sao? VỀ NHÀ là 回家.', 'Just back, and off abroad again? HOME is 回家.')], got, ['我们', '坐公交车', '回家']) },
  { slots: [['我要买', '我要卖'], ['机票', '门票']], want: ['我要买', '门票'], about: ['买', '门票'], line: lineOf('jy_buy_door'), does: tripAct,
    say: V('Ở quầy của rạp phim. Nói: MÌNH MUỐN MUA VÉ VÀO CỬA!', 'At the window of the cinema. Say: I WANT TO BUY AN ADMISSION TICKET!'),
    gag: got => told(got.join(''), `Mình muốn ${{ 我要买: 'mua', 我要卖: 'bán' }[got[0]]} ${{ 机票: 'vé máy bay', 门票: 'vé vào cửa' }[got[1]]}.`, `I want to ${{ 我要买: 'buy', 我要卖: 'sell' }[got[0]]} ${{ 机票: 'a plane ticket', 门票: 'an admission ticket' }[got[1]]}.`, [
      V('Bán vé là việc của rạp. MUA là 买, không có chữ 十 ở trên.', 'Selling is the cinema’s job. To BUY is 买, with no 十 on top.'), V('Bát Giới ngồi xuống hàng ghế đầu, thắt dây an toàn. Vào CỬA thì cần 门票!', 'Pigsy sits down in the front row and fastens his seat belt. To get through the DOOR you need 门票!')], got, ['我要买', '门票']) },
];

const TWO: Record<string, Step> = {
  jb_intro: port(halves(tell({
    who: 'villager', name: () => SOMEBODY, line: () => 'jy_back', next: 'jb_teach1', watch: ROOM,
    enter: () => { fresh(); show('jyport', -3, -4.1, 1.05); an(-.6, -2.6, { r: -.2, mood: 'wave' }); onCrease(1.9, -2.6); place(4.9, .7); },
    text: () => V('Có giọng gọi từ sau cửa đến. Chị ấy đây rồi! Nhưng khách đông quá, ai mới là người từ nước ngoài về? Đọc bảng thông báo đã.', 'A voice calls from behind the arrivals door. She is here! But there are so many travellers: who is it that comes from abroad? Read the notices first.'),
  }))),
  jb_teach1: port(teach({
    who: 'sandy', next: 'jb_signs1',
    list: [
      { ch: '旅', word: '旅游', only: PARTS.旅, say: V('方 ở bên trái. Viết nốt bên phải: 旅, chuyến đi. Với 游 thành DU LỊCH!', '方 is on the left. Write the right side: 旅, a trip. With 游 it is to TRAVEL!'), does: alone('jytour') },
      { ch: '外', word: '外国', say: V('Ngoài 外 + nước 国: NƯỚC NGOÀI!', 'Outside 外 + country 国: a FOREIGN COUNTRY!'), does: alone('jyabroad') },
      { ch: '出', word: '出国', say: V('Đi ra 出 + nước 国: RA NƯỚC NGOÀI!', 'Go out 出 + country 国: to GO ABROAD!'), does: alone('jyleave') },
    ],
    after: V('旅游 là du lịch, 外国 là nước ngoài, 出国 là ra nước ngoài.', '旅游 is to travel, 外国 a foreign country, 出国 to go abroad.'),
  })),
  jb_signs1: port(impostor({
    who: 'sandy', words: ['旅游', '外国', '出国'], next: 'jb_hear1',
    say: V('Bảng thông báo có ba tấm biển, một tấm treo nhầm. Tấm nào?', 'Three signs on the notice board, and one hangs in the wrong place. Which?'),
    after: V('Thông báo đúng hết! Giờ nghe khách kể chuyến đi.', 'All the notices are right! Now listen to the travellers.'),
    rounds: [
      { said: V('Đúng! Tòa tháp ấy ở nước ngoài: 外国. Thêm lượt nữa.', 'Right! That tower is in a foreign country: 外国. Once more.'), stands: [
        { hz: '中国', under: thing('jyabroad', .95), lies: true, truth: '外国', words: ['外国'] },
        { hz: '旅游', under: thing('jytour', .95), no: V('Ba lô, máy ảnh, Trường Thành: 旅游 đúng rồi.', 'A backpack, a camera, the Great Wall: 旅游 is right.'), words: ['旅游'] },
        { hz: '出国', under: thing('jyleave', .95), no: V('Máy bay bay sang nước khác: 出国 đúng rồi.', 'A plane bound for another country: 出国 is right.'), words: ['出国'] },
      ] },
      { said: V('Đúng! Đi chơi thì là 旅游. Lượt cuối.', 'Right! That is a trip for fun: 旅游. Last one.'), stands: [
        { hz: '外国', under: thing('jyabroad', .95), no: V('Tòa tháp ở nước khác: 外国 đúng rồi.', 'A tower in another country: 外国 is right.'), words: ['外国'] },
        { hz: '出国', under: thing('jyleave', .95), no: V('Máy bay bay sang nước khác: 出国 đúng rồi.', 'A plane bound for another country: 出国 is right.'), words: ['出国'] },
        { hz: '上班', under: thing('jytour', .95), lies: true, truth: '旅游', words: ['旅游'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '旅游', under: thing('jytour', .95), no: V('Ba lô, máy ảnh, Trường Thành: 旅游 đúng rồi.', 'A backpack, a camera, the Great Wall: 旅游 is right.'), words: ['旅游'] },
        { hz: '睡觉', under: thing('jyleave', .95), lies: true, truth: '出国', words: ['出国'] },
        { hz: '外国', under: thing('jyabroad', .95), no: V('Tòa tháp ở nước khác: 外国 đúng rồi.', 'A tower in another country: 外国 is right.'), words: ['外国'] },
      ] },
    ],
  })),
  jb_hear1: port(hearFour({
    row: TRIPS, calls: TRIP_CALLS, next: 'jb_ink1', name: () => SOMEBODY, stand: () => {},
    label: V('Nghe rồi tìm đúng chuyến', 'Listen and find the trip'), button: V('Chuyến này', 'This one'), next1: V('Đúng chuyến đó! Nghe tiếp.', 'That is the one! Listen again.'),
    say: V('Khách kể chuyện ở cửa đến. Câu bạn nghe nói về cảnh nào?', 'The travellers are talking at the arrivals door. Which picture fits what you hear?'),
    after: V('Chị thích du lịch và vừa từ nước ngoài về. Đúng là chị ấy rồi!', 'She likes to travel, and she comes from abroad. That is her!'),
  })),
  jb_ink1: port(mend({
    who: 'tripitaka', words: ['旅游', '外国', '出国'], trace: true, hide: true, next: 'jb_teach2',
    get only() { return { 旅: PARTS.旅, 游: PARTS.游, ...gaps({ 外: [3, 4], 出: [2, 3, 4], 国: [2, 3, 4, 5, 6] }) }; },
    holes: [
      { hz: '喜欢旅游', at: [2, 3], caption: V('thích du lịch', 'likes travelling'), line: '旅游' },
      { hz: '在外国', at: 1, caption: V('ở nước ngoài', 'in a foreign country'), line: '外国' },
      { hz: '明天出国', at: [2, 3], caption: V('mai ra nước ngoài', 'goes abroad tomorrow'), line: '出国' },
    ],
    say: i => [V('Va li cọ mất chữ trên thông báo! “Thích du lịch”: 旅, rồi 游.', 'The suitcases rubbed the notices clean! “Likes travelling”: 旅, then 游.'), V('“Ở nước ngoài”: 外.', '“In a foreign country”: 外.'), V('“Mai ra nước ngoài”: 出, rồi 国.', '“Goes abroad tomorrow”: 出, then 国.')][i],
    after: V('Thông báo lại rõ. Còn hai tấm vé nữa ở đâu nhỉ?', 'The notices are clear. Now where are the other two tickets?'),
  })),
  jb_teach2: port(teach({
    who: 'tripitaka', next: 'jb_tickets',
    list: [
      { ch: '场', word: '机场', say: V('Đất 土 ở bên trái: 场, bãi rộng. Với 机 máy bay thành SÂN BAY!', 'Earth 土 on the left: 场, an open field. With 机, plane, it is an AIRPORT!'), does: alone('jyport') },
      { ch: '机', word: '机票', say: V('机 máy bay + 票 vé: VÉ MÁY BAY!', '机 plane + 票 ticket: a PLANE TICKET!'), does: alone('jytkfly') },
      { ch: '门', word: '门票', say: V('门 cửa + 票 vé: VÉ VÀO CỬA!', '门 door + 票 ticket: an ADMISSION TICKET!'), does: alone('jytkdoor') },
    ],
    after: V('机场 là sân bay, 机票 là vé máy bay, 门票 là vé vào cửa. Tất cả đều là 票!', '机场 is an airport, 机票 a plane ticket, 门票 an admission ticket. And all of them are 票!'),
  })),
  jb_tickets: port(readTo({
    who: 'sandy', name: V('Tờ hướng dẫn', 'The instructions'), label: V('Đọc rồi đặt vé vào chỗ', 'Read and put the ticket there'), button: V('Đặt ở đây', 'Put it here'), words: ['机票', '门票', '机场', '票'], row: VENUES, next: 'jb_hear2',
    say: V('Mỗi chỗ cần một loại vé. Đọc tờ hướng dẫn: nó nói về chỗ nào?', 'Every place wants its own ticket. Read the instructions: which place do they mean?'),
    after: V('Vé nào chỗ nấy! Có tấm vé rạp lạc lên bảng giờ bay, và cả bảng bắt đầu chiếu phim!', 'Every ticket is in its place! One cinema ticket strayed onto the departures board, and now the board is showing a film!'),
    notices: [
      { line: 'jy_need_door', words: ['门票'], need: 'cinema', meant: V('Tờ này viết 进电影院要门票: vào RẠP PHIM cần 门票.', 'It says 进电影院要门票: to enter the CINEMA you need a 门票.'), said: V('Vé vào cửa ở cửa rạp. Tiếp theo!', 'The admission ticket goes to the cinema door. Next!') },
      { line: 'jy_need_plane', words: ['机票'], need: 'gate', meant: V('Tờ này viết 上飞机要机票: lên MÁY BAY cần 机票.', 'It says 上飞机要机票: to board the PLANE you need a 机票.'), said: V('Vé máy bay ở cạnh máy bay. Tiếp theo!', 'The plane ticket goes to the plane. Next!') },
      { line: 'jy_need_bus', words: ['票'], need: 'dash', meant: V('Tờ này viết 上公交车要车票: lên XE BUÝT cần vé xe.', 'It says 上公交车要车票: to board the BUS you need a bus ticket.'), said: V('Vé xe cũ nằm trên xe. Còn một tờ!', 'The old bus ticket goes on the bus. One left!') },
      { line: 'jy_big_port', words: ['机场'], need: 'port', meant: V('Tờ này viết 这个机场很大: SÂN BAY này rất to.', 'It says 这个机场很大: this AIRPORT is very big.'), said: V('', '') },
    ],
  })),
  jb_hear2: port(hearFour({
    row: TICKETS, calls: TICKET_CALLS, next: 'jb_say', name: () => SOMEBODY, stand: () => an(0, -2.8, { mood: 'wave' }),
    label: V('Nghe rồi chọn đúng thứ', 'Listen and pick the right one'), button: V('Thứ này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Khách hỏi ở quầy. Họ nói tới thứ nào?', 'Travellers at the counter. Which of these do they speak of?'),
    after: V('Sân bay, vé máy bay, vé vào cửa: không nhầm tờ nào!', 'Airport, plane ticket, admission ticket: not one mixed up!'),
  })),
  jb_say: port(counted(() => { turnB = 0; }, errands(beside(askTrip), {
    who: 'wukong', words: ['你', '外国', '旅游', '我们', '公交车', '家', '买', '门票'], whole: true, next: 'jb_ink2',
    after: V('Có vé rồi! Chị ôm cuốn phim, An An ôm chị.', 'We have the ticket! The sister hugs her film, and An hugs her sister.'), rounds: TRIP_ASKS,
  }))),
  jb_ink2: port(mend({
    who: 'tripitaka', words: ['机场', '机票', '门票'], hide: true, next: 'jb_pig',
    get only() { return { 票: PARTS.票, ...gaps({ 机: [4, 5], 场: [3, 4, 5] }) }; },
    holes: [
      { hz: '去机场', at: [1, 2], caption: V('đến sân bay', 'to the airport'), line: '机场' },
      { hz: '买机票', at: [1, 2], caption: V('mua vé máy bay', 'buy a plane ticket'), line: '机票' },
      { hz: '要门票', at: [1, 2], caption: V('cần vé vào cửa', 'need an admission ticket'), line: '门票' },
    ],
    say: i => [V('Chị ghi lại chuyến đi vào sổ. Viết giúp từ trí nhớ! “Đến sân bay”: 机, rồi 场.', 'The sister writes up her journey. Help her, from memory! “To the airport”: 机, then 场.'), V('“Mua vé máy bay”: 机, rồi 示 trong 票.', '“Buy a plane ticket”: 机, then the 示 in 票.'), V('“Cần vé vào cửa”: 门, rồi 示 trong 票.', '“Need an admission ticket”: 门, then the 示 in 票.')][i],
    after: V('Cuốn sổ chuyến đi đã đủ!', 'The travel book is complete!'),
  })),
  jb_pig: port(readable(lies({
    words: ['机票', '外国', '出国', '机场'], next: 'jb_end',
    say: V('Lượt hai: Bát Giới dẫn khách từ máy bay ra xe, rồi vào rạp. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: Pigsy guides the travellers from plane to bus to cinema. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới bị trả lại lá cờ hướng dẫn viên.', 'Pigsy has to hand back his tour guide’s flag.'),
    rounds: [
      { line: lineOf('jy_is_plane'), honest: false, words: ['机票'], no: V('Tờ vé vẽ xe buýt cơ mà: không phải 机票!', 'There is a bus on that ticket: it is not a 机票!'), scene: () => show('jytkbus', 1.4, .1, 1.05) },
      { line: lineOf('jy_abroad'), honest: true, words: ['外国'], no: V('Bàn làm việc dưới tòa tháp nước ngoài: 在外国工作 là đúng!', 'A desk under a foreign tower: 在外国工作 is true!'), scene: () => show('jyabroad', 1.4, .1) },
      { line: lineOf('jy_leaving'), honest: true, words: ['出国'], no: V('Máy bay rời đảo sang nước khác: 出国 là đúng!', 'The plane leaves for another country: 出国 is true!'), scene: () => show('jyleave', 1.4, .1) },
      { line: lineOf('jy_big_port'), honest: false, words: ['机场'], no: V('Đây là rạp chiếu phim, đâu phải 机场!', 'This is a cinema, it is no 机场!'), scene: () => show('jycinema', 1.4, .1) },
    ],
  }))),
  jb_end: port({
    who: 'wukong', read: true, apart: true, next: 'jc_intro', watch: () => ROOM, card: () => wonCard(JOURNEY_B, g),
    enter: () => { show('jyport', -3.4, -4.2, .95); sister(-1, -2.8, { r: .3, mood: 'cheer' }); an(.7, -2.7, { r: -.3, mood: 'cheer' }); onCrease(2.7, -2.6); place(4.9, .6); tomorrow(...JOURNEY_B); sfx.win(); },
    say: V('Tìm thấy chị ở cửa đến rồi! Nghỉ ở đây hay xem cuốn phim của chị?', 'We found her at the arrivals door! Rest here, or watch her film?'),
  }),
};

// ---- Chapter 27C: A film that stops too soon -----------------------------------------------------------------------------------------------
const NET: Row = {
  cats: one(0, 'jycats', 'Màn hình đầy mèo con: 上网看小猫.', 'A screen full of kittens: 上网看小猫.'),
  qian: one(1, 'jyqian', 'Chỉ một bó: 一千元, một nghìn.', 'Just one bundle: 一千元, one thousand.'),
  shop: one(2, 'jyshop', 'Màn hình bán vé, có giỏ hàng: 网上买票.', 'A screen that sells tickets, with a basket: 网上买票.'),
  wan: one(3, 'jywan', 'Mười bó một nghìn: 一万元.', 'Ten bundles of one thousand: 一万元.'),
};
const NET_CALLS: Call[] = [
  { need: 'shop', words: ['网上'], short: 'jy_buy_net', full: 'jy_buy_net_not', meant: V('我在网上买票: mình mua vé TRÊN MẠNG.', '我在网上买票: I am buying tickets ON THE INTERNET.') },
  { need: 'wan', words: ['万'], short: 'jy_wan', full: 'jy_wan_not', meant: V('这是一万元: đây là MƯỜI NGHÌN tệ.', '这是一万元: this is TEN THOUSAND yuan.') },
  { need: 'cats', words: ['上网'], short: 'jy_online', full: 'jy_online_not', meant: V('我上网看小猫: mình LÊN MẠNG xem mèo con.', '我上网看小猫: I GO ONLINE to look at kittens.') },
];
const VIEWS: Row = {
  fun: one(0, 'jyfun', 'Quyển sách bắn ra tên lửa với sao: 有意思.', 'A book with rockets and stars flying out: 有意思.'),
  cut: one(1, 'jycut', 'Đoạn phim bị cắt ngang. Không ai nhắc tới nó.', 'A clip that breaks off. Nobody spoke of it.', .95),
  dance: one(2, 'jydance', 'Hai người đang nhảy trên sân khấu: 跳舞.', 'Two people dance on the stage: 跳舞.'),
  dull: one(3, 'jydull', 'Quyển sách này làm người ta ngủ gật: 没意思.', 'This book puts people to sleep: 没意思.'),
};
const VIEW_CALLS: Call[] = [
  { need: 'dance', words: ['跳舞'], short: 'jy_dance', full: 'jy_dance_not', meant: V('我们跳舞吧: mình cùng NHẢY nhé.', '我们跳舞吧: let’s DANCE.') },
  { need: 'dull', words: ['没意思'], short: 'jy_dull', full: 'jy_dull_not', meant: V('这本书没意思: quyển sách này CHÁN lắm.', '这本书没意思: this book is BORING.') },
  { need: 'fun', words: ['有意思'], short: 'jy_fun', full: 'jy_fun_not', meant: V('这本书很有意思: quyển sách này rất THÚ VỊ.', '这本书很有意思: this book is very INTERESTING.') },
];

let turnC = 0;
const askFilm = (): void => { sister(-3.5, .2, { r: .4, mood: 'wave' }); show(turnC === 0 ? 'jycats' : 'jydance', 3.6, -.3, .8); };
const filmAct = (_: string[], right: boolean): void => {
  clearCloth();
  if (!right) { put('pigsy', -1.3, .3, { r: .3, mood: turnC === 0 ? 'angry' : 'nap' }); show(turnC === 0 ? 'cat' : 'jydull', 1.1, 0, .95); } else { sister(-1.5, .3, { r: .3, mood: 'cheer' }); show(turnC === 0 ? 'jycut' : 'jydance', 1.1, 0, .95); }
  poof(right); if (right) turnC++;
};
const FILM_ASKS: Errand[] = [
  { slots: [['我们上网', '我们上车'], ['卖', '找'], ['电影吧', '小猫吧']], want: ['我们上网', '找', '电影吧'], about: ['上网', '找', '电影'], line: lineOf('jy_find_film'), does: filmAct,
    say: V('Cuộn cuối bị thiếu, nhưng chị đã gửi một bản lên mạng. Rủ chị: MÌNH LÊN MẠNG TÌM PHIM NHÉ!', 'The last reel is missing, but she once sent a copy to the net. Say: LET’S GO ONLINE AND LOOK FOR THE FILM!'), said: V('Đây rồi, cả một danh sách! Đoạn đầu tiên có nhạc. Rủ mọi người nào.', 'Here it is, a whole list! The first clip has music. Now ask everybody to join in.'),
    gag: got => told(got.join(''), `Mình lên ${{ 我们上网: 'mạng', 我们上车: 'xe' }[got[0]]} ${{ 卖: 'bán', 找: 'tìm' }[got[1]]} ${{ 电影吧: 'phim', 小猫吧: 'mèo con' }[got[2]]} nhé!`, `Let’s ${{ 我们上网: 'go online', 我们上车: 'get on the bus' }[got[0]]} and ${{ 卖: 'sell', 找: 'look for' }[got[1]]} ${{ 电影吧: 'the film', 小猫吧: 'kittens' }[got[2]]}!`, [
      V('Trên xe chỉ có vé cũ và một con mèo. LÊN MẠNG là 上网!', 'On the bus there is only an old ticket and a cat. To GO ONLINE is 上网!'), V('Chị giữ chặt cuốn phim: không bán! TÌM là 找.', 'The sister holds on to her film: not for sale! To LOOK FOR is 找.'), V('Bát Giới xem mèo suốt buổi chiều. Mình tìm PHIM cơ: 电影.', 'Pigsy watches kittens all afternoon. We are looking for the FILM: 电影.')], got, ['我们上网', '找', '电影吧']) },
  { slots: [['他们', '我们'], ['跳舞', '睡觉'], ['吗', '吧']], want: ['我们', '跳舞', '吧'], about: ['我们', '跳舞', '吧'], line: lineOf('jy_dance'), does: filmAct,
    say: V('Nhạc nổi lên trong phim! Rủ cả nhà: MÌNH CÙNG NHẢY NHÉ!', 'Music starts in the film! Tell everybody: LET’S DANCE!'),
    gag: got => told(got.join(''), `${{ 他们: 'Họ', 我们: 'Mình cùng' }[got[0]]} ${{ 跳舞: 'nhảy', 睡觉: 'ngủ' }[got[1]]} ${{ 吗: 'không?', 吧: 'nhé!' }[got[2]]}`, got[2] === '吗' ? `Do ${got[0] === '他们' ? 'they' : 'we'} ${got[1] === '跳舞' ? 'dance' : 'sleep'}?` : `Let ${got[0] === '他们' ? 'them' : 'us'} ${got[1] === '跳舞' ? 'dance' : 'sleep'}!`, [
      V('Ai cũng nhìn người bên cạnh. MÌNH CÙNG là 我们!', 'Everybody looks at somebody else. LET US needs 我们!'), V('Bát Giới nằm lăn ra ngủ ngay. NHẢY là 跳舞!', 'Pigsy lies down at once. To DANCE is 跳舞!'), V('Câu này thành câu hỏi, chưa ai nhúc nhích. Rủ rê thì dùng 吧!', 'That is a question, and nobody moves. To invite people, end with 吧!')], got, ['我们', '跳舞', '吧']) },
];

let liked: 'yes' | 'no' | null = null;
const likeText = (): Both => liked === 'yes' ? V('Bạn thích điệu nhảy. Chị cũng thế! Ý kiến nào cũng được. Nhưng phần cuối đâu rồi?', 'You like the dance. So does she! Any opinion is fine. But where is the end of it?')
  : liked === 'no' ? V('Bạn không thích điệu nhảy. Không sao, ý kiến nào cũng được! Nhưng phần cuối đâu rồi?', 'You do not like the dance. That is all right, any opinion is fine! But where is the end of it?')
  : V('Đoạn phim có hai hành khách nhảy trên xe, rồi tắt phụt. Bạn thấy điệu nhảy thế nào? Không có câu trả lời sai.', 'Two passengers dance on the bus, and then the clip breaks off. What do you think of the dance? There is no wrong answer.');
const setLike = (x: 'yes' | 'no'): void => { liked = x; sfx.tap(); q.note = { ...q.note!, text: likeText() }; paint(); };

/** The counter of the bus turns once, from 9,999 to 10,000. */
const countStep = (): Step => {
  let turned = false;
  const lay = (): void => { clearCloth(); show('jywan', -2.5, -.2, 1.05); show(turned ? 'jytrips' : 'jynines', 2, -.2, 1.1); };
  return {
    who: 'sandy', next: 'jc_signs1', apart: true, watch: () => ({ ...FOUR, d: 10.4, tall: { ...FOUR.tall, d: 15 } }), at: () => ({ x: 2, z: 1 }), line: lineOf('jy_nth'),
    say: V('Mười bó, mỗi bó một nghìn: 10 000 là 一万. Đồng hồ của xe đang ở 9 999 chuyến. Tới bấm một cái!', 'Ten bundles of one thousand each: 10,000 is 一万. The counter of the bus stands at 9,999 trips. Go and give it one push!'),
    after: V('9 999 thành 一万! Đây là chuyến thứ mười nghìn của xe.', '9,999 turns into 一万! This is the ten-thousandth trip of the bus.'),
    enter: () => { turned = false; place(-.4, 4.6); q.look = 0; lay(); },
    go: () => [{ x: 2, z: 1.1, reach: 1.4, y: 3.1, id: 'count', button: V('Bấm đồng hồ', 'Push the counter'), act: () => { turned = true; lay(); burst(2, 2, .4, 44, GOLD, 6); solved(lineOf('jy_nth')); } }],
  };
};
/** Three clips: two stop too soon, and only the whole one leads on. */
const CLIPS: { id: string; what: Thing; x: number; is: Both }[] = [
  { id: 'cut', what: 'jycut', x: -3.4, is: V('Hai người vừa đứng vào chỗ thì… tắt! Đoạn này bị cắt mất phần cuối. Thử đoạn khác.', 'Two people take their places, and… black! The end of this one is missing. Try another.') },
  { id: 'cutb', what: 'jycutb', x: 0, is: V('Xe vừa tới bến thì… tắt! Đoạn này cũng thiếu phần cuối. Thử đoạn khác.', 'The bus pulls in, and… black! This one has no end either. Try another.') },
  { id: 'whole', what: 'jywhole', x: 3.4, is: V('', '') },
];
const clipStep = (): Step => ({
  who: 'villager', name: () => SISTER, label: V('Tìm đoạn phim đủ', 'Find the whole clip'), next: 'jc_pig', apart: true, watch: () => FOUR, at: () => ({ x: 0, z: 1 }), line: lineOf('jy_waiting'),
  say: V('Đoạn nào cũng tắt đúng lúc sắp có chuyện hay! Chạy thử từng đoạn, tìm đoạn có phần cuối.', 'Every clip stops just before something happens! Play them, and find the one that has an ending.'),
  after: V('Đây là bản đầy đủ! Xe chạy đi, mà mọi người vẫn đứng đó vẫy tay.', 'This is the whole one! The bus drives off, and everybody still stands there, waving.'),
  enter: () => { place(1.7, 4.8); q.look = 0; clearCloth(); for (const c of CLIPS) show(c.what, c.x, 0, .95); },
  go: () => CLIPS.map((c): Target => ({ x: c.x, z: 1, reach: 1.4, y: 3.3, id: c.id, button: V('Chạy đoạn này', 'Play this clip'), poor: c.id !== 'whole', act: () => {
    if (c.id === 'whole') { burst(c.x, 1.8, .4, 44, GOLD, 6); solved(lineOf('jy_waiting')); return; }
    sfx.thud(); burst(c.x, 1.6, .4, 16, GREY); q.msg = c.is; paint();
  } })),
});

const THREE: Record<string, Step> = {
  jc_intro: port(halves(tell({
    who: 'villager', name: () => SISTER, line: () => 'jy_waiting', next: 'jc_teach1', watch: ROOM,
    enter: () => { fresh(); show('jycut', -3, -4, .9); sister(-.8, -2.7, { r: .2, mood: 'sad' }); an(.8, -2.6, { r: -.2 }); onCrease(2.7, -2.6); place(4.9, .7); },
    text: () => V('Chị chiếu phim: những hành khách của mọi chuyến xe. Nhưng đoạn nào cũng tắt trước khi có người vẫy tay! “Họ vẫn đang đợi chúng ta,” chị nói. Cuộn cuối ở đâu?', 'She shows her film: the passengers of every journey. But each clip breaks off before anybody can wave! “They are still waiting for us,” she says. Where is the last reel?'),
  }))),
  jc_teach1: port(teach({
    who: 'sandy', next: 'jc_count',
    list: [
      { ch: '网', word: '上网', say: V('Tấm lưới có mắt đan chéo: 网, MẠNG. 上网 là LÊN MẠNG!', 'A net with crossed threads: 网, the NET. 上网 is to GO ONLINE!'), does: alone('jycats') },
      { ch: '上', word: '网上', say: V('Đảo lại! 网 mạng + 上 trên: TRÊN MẠNG!', 'Turn it round! 网 net + 上 on: ON THE INTERNET!'), does: alone('jyshop') },
      { ch: '万', word: '万', say: V('Chỉ ba nét mà to nhất: 万, MỘT VẠN, mười nghìn!', 'Only three strokes, and such a big number: 万, TEN THOUSAND!'), does: alone('jywan') },
    ],
    after: V('上网 là lên mạng, 网上 là trên mạng, 万 là mười nghìn.', '上网 is to go online, 网上 on the internet, 万 ten thousand.'),
  })),
  jc_count: port(countStep()),
  jc_signs1: port(impostor({
    who: 'sandy', words: ['上网', '网上', '万'], next: 'jc_hear1',
    say: V('Đếm kỹ, nhìn kỹ. Tấm biển nào sai?', 'Count carefully, look carefully. Which sign is wrong?'),
    after: V('Biển đúng hết! Giờ chỉ nghe thôi.', 'All the signs are right! Now just listen.'),
    rounds: [
      { said: V('Đúng! Mười bó một nghìn là 万. Thêm lượt nữa.', 'Right! Ten bundles of a thousand make 万. Once more.'), stands: [
        { hz: '一千', under: thing('jywan', .95), lies: true, truth: '万', words: ['万'] },
        { hz: '上网', under: thing('jycats', .95), no: V('Xem mèo con trên màn hình: 上网 đúng rồi.', 'Watching kittens on a screen: 上网 is right.'), words: ['上网'] },
        { hz: '网上买票', under: thing('jyshop', .95), no: V('Trang bán vé trên mạng: 网上买票 đúng rồi.', 'A page that sells tickets: 网上买票 is right.'), words: ['网上'] },
      ] },
      { said: V('Đúng! Màn hình có mèo con là 上网. Lượt cuối.', 'Right! Kittens on a screen: 上网. Last one.'), stands: [
        { hz: '一万', under: thing('jywan', .95), no: V('Mười bó một nghìn: 一万 đúng rồi.', 'Ten bundles of a thousand: 一万 is right.'), words: ['万'] },
        { hz: '一千', under: thing('jyqian', .95), no: V('Chỉ một bó: 一千 đúng rồi.', 'Just one bundle: 一千 is right.'), words: ['万'] },
        { hz: '睡觉', under: thing('jycats', .95), lies: true, truth: '上网', words: ['上网'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '一万', under: thing('jywan', .95), no: V('Mười bó một nghìn: 一万 đúng rồi.', 'Ten bundles of a thousand: 一万 is right.'), words: ['万'] },
        { hz: '路上', under: thing('jyshop', .95), lies: true, truth: '网上', words: ['网上'] },
        { hz: '上网', under: thing('jycats', .95), no: V('Xem mèo con trên màn hình: 上网 đúng rồi.', 'Watching kittens on a screen: 上网 is right.'), words: ['上网'] },
      ] },
    ],
  })),
  jc_hear1: port(hearFour({
    row: NET, calls: NET_CALLS, next: 'jc_ink1', name: () => SOMEBODY, stand: () => {},
    label: V('Nghe rồi tìm đúng chỗ', 'Listen and find it'), button: V('Chỗ này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Mua vé, xem mèo hay đếm tiền? Nghe rồi tới đó!', 'Buying tickets, watching kittens or counting money? Listen, and go there!'),
    after: V('Một nghìn hay một vạn, bạn nghe ra ngay!', 'One thousand or ten thousand, you hear the difference at once!'),
  })),
  jc_ink1: port(mend({
    who: 'tripitaka', words: ['上网', '网上', '万'], trace: true, hide: true, next: 'jc_teach2',
    get only() { return gaps({ 网: [2, 3, 4, 5] }); },
    holes: [
      { hz: '在上网', at: [1, 2], caption: V('đang lên mạng', 'is online'), line: '上网' },
      { hz: '网上买票', at: [0, 1], caption: V('mua vé trên mạng', 'tickets on the internet'), line: '网上' },
      { hz: '一万元', at: 1, caption: V('mười nghìn tệ', 'ten thousand yuan'), line: '万' },
    ],
    say: i => [V('Màn hình nhiễu hết chữ! “Đang lên mạng”: 上, rồi 网.', 'The screen has lost its words! “Is online”: 上, then 网.'), V('“Mua vé trên mạng”: 网, rồi 上.', '“Tickets on the internet”: 网, then 上.'), V('“Mười nghìn tệ”: 万.', '“Ten thousand yuan”: 万.')][i],
    after: V('Màn hình lại rõ. Có cả một danh sách đoạn phim!', 'The screen is clear again. And there is a whole list of clips!'),
  })),
  jc_teach2: port(teach({
    who: 'tripitaka', next: 'jc_like',
    list: [
      { ch: '没', word: '没意思', say: V('没 không có + 意思 ý vị: 没意思, CHÁN!', '没 not have + 意思 interest: 没意思, BORING!'), does: alone('jydull') },
      { ch: '有', word: '有意思', say: V('有 có + 意思 ý vị: 有意思, THÚ VỊ!', '有 have + 意思 interest: 有意思, INTERESTING!'), does: alone('jyfun') },
      { ch: '跳', word: '跳舞', only: PARTS.跳, say: V('足 bàn chân ở bên trái. Viết 兆: NHẢY!', '足, a foot, is on the left. Write 兆: to JUMP!'), does: alone('jydance') },
      { ch: '舞', word: '跳舞', only: PARTS.舞, say: V('Viết đôi chân 舛 ở dưới: 跳舞, NHẢY MÚA!', 'Write the two feet 舛 at the bottom: 跳舞, to DANCE!'), does: alone('jydance') },
    ],
    after: V('没意思 là chán, 有意思 là thú vị, 跳舞 là nhảy múa.', '没意思 is boring, 有意思 interesting, 跳舞 to dance.'),
  })),
  jc_like: port(counted(() => { liked = null; }, halves(tell({
    who: 'villager', name: () => SISTER, line: () => 'jy_they_dance', next: 'jc_signs2', watch: ROOM, text: likeText,
    enter: () => { show('jydance', 1.5, -3.2, 1.05); sister(-.8, -2.7, { r: .3, mood: 'wave' }); it(-2.6, -2.4, { r: .4 }); place(4.9, .7); },
    buttons: () => [{ text: V('Thích', 'I like it'), key: '1', press: () => setLike('yes') }, { text: V('Không thích', 'I don’t'), key: '2', press: () => setLike('no') }],
  })))),
  jc_signs2: port(impostor({
    who: 'sandy', words: ['没意思', '有意思', '跳舞'], next: 'jc_hear2',
    say: V('Hành khách dán biển lên từng thứ. Tấm nào sai?', 'The passengers put a sign on everything. Which one is wrong?'),
    after: V('Biển đúng hết! Giờ nghe xem ai thấy thế nào.', 'All the signs are right! Now hear what people think.'),
    rounds: [
      { said: V('Đúng! Sách bắn ra tên lửa thì 有意思 quá chứ. Thêm lượt nữa.', 'Right! A book with rockets in it is 有意思. Once more.'), stands: [
        { hz: '跳舞', under: thing('jydance', .95), no: V('Hai người nhảy trên sân khấu: 跳舞 đúng rồi.', 'Two people dancing on a stage: 跳舞 is right.'), words: ['跳舞'] },
        { hz: '没意思', under: thing('jyfun', .95), lies: true, truth: '有意思', words: ['没意思', '有意思'] },
        { hz: '没意思', under: thing('jydull', .95), no: V('Quyển sách xám này ru ngủ cả nhà: 没意思 đúng rồi.', 'This grey book puts everybody to sleep: 没意思 is right.'), words: ['没意思'] },
      ] },
      { said: V('Đúng! Họ đang nhảy: 跳舞. Lượt cuối.', 'Right! They are dancing: 跳舞. Last one.'), stands: [
        { hz: '有意思', under: thing('jyfun', .95), no: V('Tên lửa, ngôi sao, con cá: 有意思 đúng rồi.', 'A rocket, a star, a fish: 有意思 is right.'), words: ['有意思'] },
        { hz: '没意思', under: thing('jydull', .95), no: V('Quyển sách xám này ru ngủ cả nhà: 没意思 đúng rồi.', 'This grey book puts everybody to sleep: 没意思 is right.'), words: ['没意思'] },
        { hz: '睡觉', under: thing('jydance', .95), lies: true, truth: '跳舞', words: ['跳舞'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '有意思', under: thing('jydull', .95), lies: true, truth: '没意思', words: ['有意思', '没意思'] },
        { hz: '跳舞', under: thing('jydance', .95), no: V('Hai người nhảy trên sân khấu: 跳舞 đúng rồi.', 'Two people dancing on a stage: 跳舞 is right.'), words: ['跳舞'] },
        { hz: '有意思', under: thing('jyfun', .95), no: V('Tên lửa, ngôi sao, con cá: 有意思 đúng rồi.', 'A rocket, a star, a fish: 有意思 is right.'), words: ['有意思'] },
      ] },
    ],
  })),
  jc_hear2: port(hearFour({
    row: VIEWS, calls: VIEW_CALLS, next: 'jc_say', name: () => SOMEBODY, stand: () => {},
    label: V('Nghe rồi tìm đúng cảnh', 'Listen and find the picture'), button: V('Cảnh này', 'This picture'), next1: V('Đúng cảnh đó! Nghe tiếp.', 'That is the one! Listen again.'),
    say: V('Giọng nào khen, giọng nào chê, giọng nào rủ nhảy? Nghe rồi tới đó!', 'Who likes it, who does not, who wants to dance? Listen, and go there!'),
    after: V('Khen, chê, rủ rê: bạn nghe ra cả ba!', 'Praise, a complaint, an invitation: you heard all three!'),
  })),
  jc_say: port(counted(() => { turnC = 0; }, errands(beside(askFilm), {
    who: 'wukong', words: ['上网', '找', '电影', '我们', '跳舞', '吧'], whole: true, next: 'jc_ink2',
    after: V('Cả sân bay cùng nhảy! Chỉ thiếu phần cuối của phim.', 'The whole airport is dancing! Only the end of the film is missing.'), rounds: FILM_ASKS,
  }))),
  jc_ink2: port(mend({
    who: 'tripitaka', words: ['没意思', '有意思', '跳舞'], hide: true, next: 'jc_play',
    get only() { return { 意: PARTS.意, 思: PARTS.思, 跳: PARTS.跳, 舞: PARTS.舞, ...gaps({ 没: [3, 4, 5, 6], 有: [2, 3, 4, 5] }) }; },
    holes: [
      { hz: '没意思', at: [0, 1, 2], caption: V('chán', 'boring'), line: '没意思' },
      { hz: '很有意思', at: 1, caption: V('rất thú vị', 'very interesting'), line: '有意思' },
      { hz: '跳舞吧', at: [0, 1], caption: V('nhảy nhé!', 'let’s dance!'), line: '跳舞' },
    ],
    say: i => [V('Viết nhãn cho từng đoạn phim, từ trí nhớ! “Chán”: 没, 意, 思.', 'Label the clips, from memory! “Boring”: 没, 意, 思.'), V('“Rất thú vị”: 有.', '“Very interesting”: 有.'), V('“Nhảy nhé!”: 跳, rồi 舞.', '“Let’s dance!”: 跳, then 舞.')][i],
    after: V('Nhãn đã xong. Giờ chạy từng đoạn xem đoạn nào đủ!', 'The labels are done. Now play the clips, and see which one is whole!'),
  })),
  jc_play: port(clipStep()),
  jc_pig: port(readable(lies({
    words: ['有意思', '万', '上网', '跳舞'], next: 'jc_film',
    say: V('Lượt hai: Bát Giới thuyết minh cho phim. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: Pigsy tells everybody what the film shows. If it fits, walk to 对. If not, to 不对!'),
    after: V('Phim hay thì không cần Bát Giới thuyết minh. Tắt đèn!', 'A good film does not need Pigsy to explain it. Lights out!'),
    rounds: [
      { line: lineOf('jy_fun'), honest: false, words: ['有意思'], no: V('Quyển sách này ai đọc cũng ngủ gật: 没意思 chứ!', 'Everybody falls asleep over this book: it is 没意思!'), scene: () => show('jydull', 1.4, .1) },
      { line: lineOf('jy_wan'), honest: false, words: ['万'], no: V('Chỉ có một bó: một nghìn, 一千, chưa phải 一万!', 'There is only one bundle: 一千, not 一万!'), scene: () => show('jyqian', 1.4, .1) },
      { line: lineOf('jy_they_dance'), honest: true, words: ['跳舞'], no: V('Hai người nhảy tưng bừng: 他们在跳舞 là đúng!', 'The two of them are dancing away: 他们在跳舞 is true!'), scene: () => show('jydance', 1.4, .1) },
      { line: lineOf('jy_she_online'), honest: true, words: ['上网'], no: V('An An ngồi trước màn hình: 她在上网 là đúng!', 'An sits at the screen: 她在上网 is true!'), scene: () => { show('jycats', 1.6, -.3); an(.55, .35, { r: 2.6 }); } },
    ],
  }))),
  jc_film: port(halves(tell({
    who: 'villager', name: () => SISTER, line: () => 'jy_waiting', next: 'jc_end', watch: ROOM,
    enter: () => { hour(.9); show('jyfilm', 0, -4.2, 1); sister(-2.9, -2.4, { r: .5, mood: 'wave' }); an(2.8, -2.4, { r: -.5, mood: 'cheer' }); place(4.9, .7); sfx.good(); },
    text: () => V('Chị chiếu cuốn phim đầy đủ lên kính xe. Chuyến nào xe cũng chạy đi trước khi mọi người kịp vẫy tay. Giờ thì ai cũng thấy: họ vẫn đứng đó, vẫn vẫy.', 'She projects the whole film on the windscreen. On every journey, the bus left before they could wave back. Now everybody can see it: they are still there, still waving.'),
  }))),
  jc_end: port({
    who: 'wukong', read: true, apart: true, next: 'za_intro', watch: () => ROOM, card: () => wonCard(JOURNEY_C, g),
    buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('ja_intro') }],
    enter: () => { show('jytrips', -3, -4, .9); show('jyfold', -.1, -3.6, 1); sister(-1.7, -2.5, { r: .3, mood: 'cheer' }); an(1.3, -2.5, { r: -.2, mood: 'cheer' }); it(2.9, -2.4, { r: -.4, mood: 'cheer' }); place(4.9, .7); tomorrow(...JOURNEY_C); sfx.win(); later(.6, () => say(lineOf('jy_dance'))); },
    say: V('Phim đã nạp, chuyến thứ 一万 đã đếm. Con đường giấy còn đúng một nếp trống: bến bên giếng, nơi mọi chuyện bắt đầu. Mai mình đi tiếp nhé!', 'The film is loaded, and trip number 一万 is counted. One fold of the paper road is still blank: the stop at the well, where it all began. To be continued!'),
  }),
};

for (const [steps, from] of [[ONE, 'ja_intro'], [TWO, 'jb_intro'], [THREE, 'jc_intro']] as const) onMeadow(steps, from, V('Mười nghìn chuyến đi', 'Ten thousand journeys'));
