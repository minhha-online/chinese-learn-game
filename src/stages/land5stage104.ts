// A boat in a boot (design/stage-104-plan.md): Stage 104, the first of Land 5 (HSK 5).
// Chapter 104A matches a surprised voice and a weary sigh to two pockets, chapter 104B tells the library's parcel from the player's own slip, and chapter 104C passes the parcel down the line by ear.
// The answer of Stage 103 (save.at.s103_reply) is only read: the letter stays as the player left it, and only the library parcel changes hands.
import { sfx, say } from '../audio';
import { lineOf } from '../content/content';
import type { Both } from '../game/types';
import { PARTS, wonCard } from '../play/cards';
import { mend } from '../play/mend';
import { order as errands, type Errand } from '../play/order';
import { T, V, g, save, solved, to, type Step, type Target } from '../play/play';
import '../world/bootboat';
import type { BootKey } from '../world/bootboat';
import '../world/lastwell';
import { setRain, type WellKey } from '../world/lastwell';
import { clearCloth, showScene, type Guest, type Thing } from '../world/picnic';
import { burst, clearProps } from '../world/scene';
import { fresh, impostor, lies, poof, show, teach } from './feast';
import { counted, readTo, told } from './journey';
import { finishing, type Scene } from './land3stage39';
import { beside, readable } from './lost';
import { hour, later, onMeadow, place, put, tell, tomorrow } from './picnic';
import { halves } from './school';
import { ROOM, shine } from './shop';
import { FOUR, hearFour, type Call, type Row } from './stop';

/** The new words of the three chapters (20 HSK 5 entries). */
export const BOAT_A = ['哎', '哎呀', '唉', '白', '薄', '宝贝', '口袋'];
export const BOAT_B = ['藏', '利益', '信封', '包裹', '邮寄', '邮局', '邮票'];
export const BOAT_C = ['递', '传递', '丢失', '捡', '空中', '秘密'];
/** The four earlier words that come back, one of each land (design/land-5-review.csv). */
const EARLIER = ['给', '送', '信', '寄'];

const XIAOMAN = V('Tiểu Mãn', 'Xiaoman'), EATER = V('Quỷ Nuốt Chữ', 'The Word-Eater'), PIG = V('Bát Giới', 'Pigsy');

/** A picture of this stage, or one of Stage 103's that comes back. */
const p = (k: BootKey): Thing => `s104_${k}` as string as Thing;
const old = (k: WellKey): Thing => `s103_${k}` as string as Thing;
/** The morning after the rain, at the well of Stage 103. */
const morning = (s: Step): Step => { const { enter } = s; return Object.assign(s, { enter: () => { showScene('s103_well'); setRain(false); hour(.35); enter?.(); } }); };
/** Somebody else than the one who stands there is heard. */
const heard = (who: Both, s: Step): Step => Object.assign(s, { name: () => who });
type Put = (x: number, z: number, more?: Partial<Guest>) => void;
const girl: Put = (x, z, more = {}) => put('likeness', x, z, more), an: Put = (x, z, more = {}) => put('an', x, z, more), pig: Put = (x, z, more = {}) => put('pigsy', x, z, more);
const it: Put = (x, z, more = {}) => put('eater', x, z, { wears: 'new', ...more });
/** Shows one thing alone while a character is taught. */
const alone = (what: BootKey, size = 1.05) => (): void => { clearCloth(); show(p(what), 0, -2, size); shine(); };
const FROM = [-4.2, -1.4, 1.4, 4.2];
/** One of four pictures in a row. */
const one = (i: number, what: BootKey, vi: string, en: string): Row[string] => ({ x: FROM[i], put: x => show(p(what), x, .1, .9), is: V(vi, en) });
/** A jar with a question mark stands among the things to listen for: nobody speaks of it. */
const spare = (i: number): Row[string] => ({ x: FROM[i], put: x => show('bmspare', x, .1, .9), is: V('Cái lọ có dấu hỏi. Không ai nhắc tới nó.', 'A jar with a question mark. Nobody spoke of it.') });
const FIND = V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), THIS = V('Hình này', 'This one'), MORE = V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.');
const GO = V('Đọc rồi tới đúng hình', 'Read and go there'), HERE = V('Đặt ở đây', 'Put it here');
const GOLD = [0xffc23a, 0xfff1cf, 0xff8a2a];

/** A step that asks for no word, so it counts for none: three boards, and only one is true. */
const chosen = (o: Pick<Step, 'label' | 'next' | 'say' | 'after'> & { line: string; then: string; who: Both; button: Both; boards: readonly { k: string; what: BootKey; no?: Both }[] }): Step => ({
  who: 'villager', name: () => o.who, label: o.label, next: o.next, apart: true, watch: () => FOUR, say: o.say, after: o.after,
  get line() { return lineOf(o.line); },
  enter: () => { clearCloth(); clearProps(); o.boards.forEach((b, i) => show(p(b.what), (i - 1) * 2.8, -.7, .92)); place(2.8, 4.8); },
  go: (): Target[] => o.boards.map(({ k, what, no }, i): Target => ({ x: (i - 1) * 2.8, z: 1.1, reach: 1.3, y: 3.4, id: k, button: o.button, ...no ? { no }
    : { act: () => { clearCloth(); show(p(what), 0, -1.9, 1.1); girl(-3.4, -1.3, { r: .4, mood: 'cheer' }); burst(0, 2, -1.2, 34, GOLD); solved(lineOf(o.then)); } } })),
});

/** What the player answered at the end of Stage 103, if anything: it is read, never written. */
type Reply = 'yes' | 'visit' | 'wait' | 'none';
const reply = (): Reply => { const a = save.at.s103_reply; return a === 'yes' || a === 'visit' || a === 'wait' ? a : 'none'; };
/** The thing that stands for that answer: a stamped slip, a request token, a folded slip, or an unmarked sleeve. */
const slip = (): Thing => ({ yes: old('stamped'), visit: old('heard'), wait: old('folded'), none: p('sleeve') })[reply()];
const CLAIMS: Record<Reply, { line: string; text: Both }> = {
  yes: { line: 'l5s104_claim_yes', text: V('Trên thân thuyền có in chuyện hôm qua. Nhưng tờ phiếu của bạn đã đóng dấu cá đỏ: chuyện “chưa trả lời” là sai.', 'Yesterday is printed along the keel. But your slip carries the red fish stamp: “you did not answer” is wrong.') },
  visit: { line: 'l5s104_claim_visit', text: V('Trên thân thuyền có in chuyện hôm qua. Bạn mới chỉ xin họ ghé thăm, tấm thẻ xin vẫn còn đó: chuyện “đã đến rồi” không có bằng chứng.', 'Yesterday is printed along the keel. You only asked for a visit, and the request token is still here: “they have already come” has no proof.') },
  wait: { line: 'l5s104_claim_wait', text: V('Trên thân thuyền có in chuyện hôm qua. Tờ phiếu của bạn vẫn gấp kín: chuyện “bạn đã nhận lời” là sai.', 'Yesterday is printed along the keel. Your slip is still folded shut: “you have said yes” is wrong.') },
  none: { line: 'l5s104_claim_none', text: V('Trên thân thuyền có in chuyện hôm qua, nhưng không nói bạn đã trả lời thế nào. Chỉ có gói hàng của thư viện và một phong bì trơn.', 'Yesterday is printed along the keel, but it does not say what you answered. There is only the library parcel and a plain sleeve.') },
};

// ---- Chapter 104A: Two pockets --------------------------------------------------------------------------------------------------------------
/** The first two earlier words come back: the old prop is asked for, then passed on. */
const OLD: Scene[] = [
  { strip: p('give'), start: '请把小船□我。', want: '给', signs: ['看', '给', '问'], line: 'l5s104_old_give', words: ['给'], about: V('Bàn tay đưa chiếc thuyền sang phía người nhận.', 'A hand holds the boat out to somebody.'), said: V('Đúng: 给. Giờ là món quà tặng người khác.', 'Right: 给. Now it is a present for somebody else.'),
    oops: { 看: [p('boatbig'), V('看 là xem thôi, thuyền vẫn nằm yên. ĐƯA CHO: 给!', '看 is only looking, and the boat stays put. GIVE TO is 给!')], 问: [old('spilt'), V('问 là hỏi, thuyền chẳng đi đâu cả. ĐƯA CHO: 给!', '问 is asking, and the boat goes nowhere. GIVE TO is 给!')] } },
  { strip: p('send'), start: '请把小船□给安安。', want: '送', signs: ['送', '问', '看'], line: 'l5s104_old_send', words: ['送'], about: V('Một món quà có nơ đi sang người khác.', 'A present with a bow goes over to somebody else.'), said: V('', ''),
    oops: { 问: [old('spilt'), V('问给 không nói được. Muốn TẶNG, ĐƯA ĐI: 送!', '问给 makes no sense. To give as a present is 送!')], 看: [p('boatbig'), V('看给 cũng không nói được. Muốn TẶNG cho ai: 送!', '看给 makes no sense either. To give as a present is 送!')] } },
];

const FOUR_A: Row = {
  call: one(0, 'call', 'Một người giơ tay gọi bạn đợi: 哎，你等我一下吧！', 'Somebody raises a hand to stop a friend: 哎，你等我一下吧！'),
  oops: one(1, 'oops', 'Dấu chấm than và cánh cửa khóa: 哎呀，钥匙忘在家里了！', 'An exclamation mark and a locked door: 哎呀，钥匙忘在家里了！'),
  sigh: one(2, 'sigh', 'Người thở dài dưới mưa: 唉，今天下雨。', 'Somebody sighs under the rain: 唉，今天下雨。'),
  shirt: one(3, 'shirt', 'Chiếc áo sơ mi trắng: 白色的衬衫。', 'A white shirt: 白色的衬衫。'),
};
const LINE_A = {
  call: V('哎，你等我一下吧: GỌI ai đó đợi mình.', '哎，你等我一下吧: CALLING somebody to wait.'),
  oops: V('哎呀，我把钥匙忘在家里了: giật mình vì QUÊN.', '哎呀，我把钥匙忘在家里了: startled by something FORGOTTEN.'),
  sigh: V('唉，今天下雨，真麻烦: THỞ DÀI, chán nản.', '唉，今天下雨，真麻烦: a weary SIGH.'),
  white: V('他今天穿着一件白色的衬衫: áo TRẮNG.', '他今天穿着一件白色的衬衫: a WHITE shirt.'),
  thin: V('天气冷了，这件衣服太薄了: áo MỎNG quá.', '天气冷了，这件衣服太薄了: the clothes are too THIN.'),
  treasure: V('爷爷把这本老书当成宝贝: coi như BÁU VẬT.', '爷爷把这本老书当成宝贝: treats it as a TREASURE.'),
  pocket: V('他把钥匙放进了衣服口袋里: bỏ vào TÚI áo.', '他把钥匙放进了衣服口袋里: put it in a POCKET.'),
};
const CALLS_A: Call[] = [
  { need: 'sigh', words: ['唉'], short: 'l5s104_sigh', full: 'l5s104_sigh_not', meant: LINE_A.sigh },
  { need: 'call', words: ['哎'], short: 'l5s104_call', full: 'l5s104_call_not', meant: LINE_A.call },
  { need: 'shirt', words: ['白'], short: 'l5s104_white', full: 'l5s104_white_not', meant: LINE_A.white },
  { need: 'oops', words: ['哎呀'], short: 'l5s104_oops', full: 'l5s104_oops_not', meant: LINE_A.oops },
];
const THINGS_A: Row = {
  thin: one(0, 'thin', 'Áo mỏng, tuyết rơi: 衣服太薄了。', 'Thin clothes and snowflakes: 衣服太薄了。'),
  treasure: one(1, 'treasure', 'Ông giữ cuốn sách cũ lấp lánh: 宝贝。', 'Grandpa and a shining old book: 宝贝。'),
  spare: spare(2),
  pocket: one(3, 'pocket', 'Chiếc túi áo có chìa khóa: 口袋。', 'A jacket pocket with a key: 口袋。'),
};
const THINGS_A_CALLS: Call[] = [
  { need: 'pocket', words: ['口袋'], short: 'l5s104_pocket', full: 'l5s104_pocket_not', meant: LINE_A.pocket },
  { need: 'thin', words: ['薄'], short: 'l5s104_thin', full: 'l5s104_thin_not', meant: LINE_A.thin },
  { need: 'treasure', words: ['宝贝'], short: 'l5s104_treasure', full: 'l5s104_treasure_not', meant: LINE_A.treasure },
];

let turnA = 0;
const askA = (): void => { girl(-3.6, .2, { r: .4, mood: turnA === 0 ? 'wave' : '' }); show(p('boatboot'), 3.6, -.3, .7); };
const POCKETS: readonly BootKey[] = ['whitepocket', 'thinpocket', 'sealed'];
const actA = (_: string[], right: boolean): void => {
  clearCloth(); girl(-1.6, .3, { r: .4, mood: right ? 'cheer' : 'sad' }); show(p(right ? POCKETS[turnA] : 'sleeve'), 1.2, 0, .9); poof(right); if (right) turnA++;
};
const ASKS_A: Errand[] = [
  { slots: [['把哎呀', '把鞋子'], ['放进', '扔掉'], ['白口袋', '大锅里']], want: ['把哎呀', '放进', '白口袋'], about: ['哎呀', '放', '白'], line: lineOf('l5s104_pocket_oops'), does: actA,
    say: V('Hai túi để hai giọng nói. Nói: ĐỂ TIẾNG “ÔI TRỜI” VÀO TÚI TRẮNG.', 'Two pockets hold two voices. Say: PUT THE “OH DEAR” INTO THE WHITE POCKET.'), said: V('Đúng! Giờ đến tiếng thở dài.', 'Right! Now the sigh.'),
    gag: got => told(got.join(''), `${{ 把哎呀: 'Để tiếng “ôi trời”', 把鞋子: 'Để đôi giày' }[got[0]]} ${{ 放进: 'bỏ vào', 扔掉: 'vứt đi' }[got[1]]} ${{ 白口袋: 'túi trắng', 大锅里: 'trong nồi to' }[got[2]]}.`, `${{ 把哎呀: 'Take the “oh dear”', 把鞋子: 'Take the shoe' }[got[0]]}, ${{ 放进: 'put it into', 扔掉: 'throw it away' }[got[1]]} ${{ 白口袋: 'the white pocket', 大锅里: 'the big pot' }[got[2]]}.`, [
      V('Đôi giày chui tọt vào túi. TIẾNG ÔI TRỜI là 哎呀.', 'The shoe dives into the pocket. The “oh dear” is 哎呀.'), V('Tiếng kêu bay vèo ra ngoài. BỎ VÀO là 放进.', 'The cry flies out. To PUT IN is 放进.'), V('Cái nồi sôi sùng sục. TÚI TRẮNG là 白口袋.', 'The pot bubbles over. THE WHITE POCKET is 白口袋.')], got, ['把哎呀', '放进', '白口袋']) },
  { slots: [['把唉', '把鱼'], ['放进', '送给'], ['薄口袋', '厚口袋']], want: ['把唉', '放进', '薄口袋'], about: ['唉', '放', '薄'], line: lineOf('l5s104_pocket_sigh'), does: actA,
    say: V('Tiếng thở dài nhẹ hơn: ĐỂ TIẾNG “CHAO ÔI” VÀO TÚI MỎNG.', 'A sigh is lighter: PUT THE SIGH INTO THE THIN POCKET.'), said: V('Đúng! Còn lá thư của bạn.', 'Right! Your letter is left.'),
    gag: got => told(got.join(''), `${{ 把唉: 'Để tiếng thở dài', 把鱼: 'Để con cá' }[got[0]]} ${{ 放进: 'bỏ vào', 送给: 'tặng cho' }[got[1]]} ${{ 薄口袋: 'túi mỏng', 厚口袋: 'túi dày' }[got[2]]}.`, `${{ 把唉: 'Take the sigh', 把鱼: 'Take the fish' }[got[0]]}, ${{ 放进: 'put it into', 送给: 'give it to' }[got[1]]} ${{ 薄口袋: 'the thin pocket', 厚口袋: 'the thick pocket' }[got[2]]}.`, [
      V('Con cá quẫy trong túi. TIẾNG THỞ DÀI là 唉.', 'The fish flaps in the pocket. The sigh is 唉.'), V('Tiếng thở dài thành quà tặng. BỎ VÀO là 放进.', 'The sigh turns into a present. To PUT IN is 放进.'), V('Túi dày nuốt mất tiếng thở. TÚI MỎNG là 薄口袋.', 'The thick pocket swallows the sigh. THE THIN POCKET is 薄口袋.')], got, ['把唉', '放进', '薄口袋']) },
  { slots: [['这封信', '这只鞋'], ['先别', '马上'], ['打开', '睡觉']], want: ['这封信', '先别', '打开'], about: ['信', '别', '打开'], line: lineOf('l5s104_closed'), does: actA,
    say: V('Lá thư là của bạn. Nói: LÁ THƯ NÀY KHOAN HÃY MỞ.', 'The letter is yours. Say: DO NOT OPEN THIS LETTER YET.'),
    gag: got => told(got.join(''), `${{ 这封信: 'Lá thư này', 这只鞋: 'Chiếc giày này' }[got[0]]} ${{ 先别: 'khoan đã đừng', 马上: 'ngay lập tức' }[got[1]]} ${{ 打开: 'mở', 睡觉: 'đi ngủ' }[got[2]]}.`, `${{ 这封信: 'This letter', 这只鞋: 'This shoe' }[got[0]]} ${{ 先别: 'do not yet', 马上: 'at once' }[got[1]]} ${{ 打开: 'open', 睡觉: 'sleep' }[got[2]]}.`, [
      V('Chiếc giày bị cấm mở. LÁ THƯ là 信.', 'The shoe is told not to open. A LETTER is 信.'), V('Lá thư bung ra ngay! KHOAN ĐÃ là 先别.', 'The letter bursts open! NOT YET is 先别.'), V('Lá thư ngáp dài rồi ngủ. MỞ là 打开.', 'The letter yawns and dozes off. To OPEN is 打开.')], got, ['这封信', '先别', '打开']) },
];

const ONE: Record<string, Step> = {
  l5s104a_intro: morning(halves(tell({
    who: 'villager', name: () => XIAOMAN, line: () => 'l5s104_found', next: 'l5s104a_give', watch: ROOM,
    enter: () => { fresh(); show(p('boatboot'), -4.1, -3.2, .9); girl(-1.8, -2.5, { r: .2, mood: 'wave' }); an(0, -2.7, { r: -.1 }); it(1.8, -2.5, { r: -.3 }); show(old('lanterns'), 4.1, -3.2, .9); place(4.9, .7); },
    text: () => V('Mưa đã đến cả hai bờ. Trong một chiếc giày của Tiểu Mãn đặt bên giếng, có một chiếc thuyền giấy đậu lại. Dọc sống thuyền in kín chữ.', 'Rain has reached both banks. In one of Xiaoman’s boots beside the well, a paper boat is moored. Tiny print runs along its keel.'),
  }))),
  l5s104a_give: morning(finishing(OLD, {
    who: 'sandy', name: () => V('Chiếc thuyền cũ', 'The boat again'), label: V('Chữ nào còn thiếu?', 'Which word is missing?'), words: ['给', '送'], next: 'l5s104a_claim', ask: V('Chọn chữ còn thiếu!', 'Choose the missing word!'), size: .95, from: .45,
    after: V('Đưa cho và tặng: thuyền đến đúng tay.', 'Giving and presenting: the boat reaches the right hands.'),
  })),
  l5s104a_claim: morning(halves(tell({
    who: 'villager', name: () => XIAOMAN, line: () => CLAIMS[reply()].line, next: 'l5s104a_teach1', watch: ROOM,
    enter: () => { show(p('boatbig'), -4.1, -3.2, .9); girl(-1.8, -2.5, { r: .2 }); an(0, -2.7, { r: -.1 }); it(1.8, -2.5, { r: -.3, mood: 'sad' }); show(slip(), 4.1, -3.2, .9); place(4.9, .7); },
    text: () => CLAIMS[reply()].text,
  }))),
  l5s104a_teach1: morning(teach({
    who: 'sandy', next: 'l5s104a_signs',
    list: [
      { ch: '哎', word: '哎', say: V('口 miệng và 艾: 哎, tiếng gọi “NÀY!”', '口, a mouth, and 艾: 哎, the call “HEY!”'), does: alone('call') },
      { ch: '呀', word: '哎呀', say: V('口 + 牙 răng: 呀. 哎 + 呀: ÔI TRỜI!', '口 + 牙, teeth: 呀. 哎 + 呀: OH DEAR!'), does: alone('oops') },
      { ch: '唉', word: '唉', say: V('口 miệng và 矣: 唉, tiếng thở dài CHAO ÔI.', '口 and 矣: 唉, the sigh “OH…”.'), does: alone('sigh') },
      { ch: '白', word: '白', say: V('白: tia sáng trên mặt trời: TRẮNG!', '白, a ray above the sun: WHITE!'), does: alone('shirt') },
    ],
    after: V('哎 là gọi, 哎呀 là giật mình, 唉 là thở dài.', '哎 calls, 哎呀 is startled, and 唉 sighs.'),
  })),
  l5s104a_signs: morning(impostor({
    who: 'sandy', words: BOAT_A.slice(0, 4), next: 'l5s104a_hear1',
    say: V('Gió tráo nhãn trên mấy tấm hình, mỗi lượt có một nhãn sai. Cái nào?', 'The wind has swapped the tags on the pictures, and each time one is wrong. Which one?'),
    after: V('Nhãn đúng cả rồi. Giờ nghe Tiểu Mãn đọc!', 'Every tag is right. Now listen to Xiaoman!'),
    rounds: [
      { said: V('Đúng! Ôi trời quên chìa khóa là 哎呀. Thêm lượt nữa.', 'Right! Forgetting the key is 哎呀. Once more.'), stands: [
        { hz: '哎', under: (x, z) => show(p('call'), x, z, .9), no: V('Gọi bạn đợi: 哎 đúng rồi.', 'Calling a friend to wait: 哎 is right.'), words: ['哎'] },
        { hz: '唉', under: (x, z) => show(p('oops'), x, z, .9), lies: true, truth: '哎呀', words: ['唉', '哎呀'] },
        { hz: '白', under: (x, z) => show(p('shirt'), x, z, .9), no: V('Áo trắng: 白 đúng rồi.', 'A white shirt: 白 is right.'), words: ['白'] },
      ] },
      { said: V('Đúng! Chiếc áo trắng là 白. Lượt cuối.', 'Right! The white shirt is 白. Last one.'), stands: [
        { hz: '唉', under: (x, z) => show(p('sigh'), x, z, .9), no: V('Thở dài dưới mưa: 唉 đúng rồi.', 'A sigh under the rain: 唉 is right.'), words: ['唉'] },
        { hz: '哎呀', under: (x, z) => show(p('shirt'), x, z, .9), lies: true, truth: '白', words: ['哎呀', '白'] },
        { hz: '哎', under: (x, z) => show(p('call'), x, z, .9), no: V('Tiếng gọi: 哎 đúng rồi.', 'A call: 哎 is right.'), words: ['哎'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '哎呀', under: (x, z) => show(p('oops'), x, z, .9), no: V('Giật mình: 哎呀 đúng rồi.', 'Startled: 哎呀 is right.'), words: ['哎呀'] },
        { hz: '白', under: (x, z) => show(p('sigh'), x, z, .9), lies: true, truth: '唉', words: ['白', '唉'] },
        { hz: '哎', under: (x, z) => show(p('call'), x, z, .9), no: V('Gọi nhau: 哎 đúng rồi.', 'Calling out: 哎 is right.'), words: ['哎'] },
      ] },
    ],
  })),
  l5s104a_hear1: morning(heard(XIAOMAN, hearFour({
    row: FOUR_A, calls: CALLS_A, next: 'l5s104a_ink1', name: () => XIAOMAN, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Tiểu Mãn nói bốn câu. Nghe giọng rồi tới đúng hình!', 'Xiaoman says four lines. Listen to the voice, and go to the right picture!'),
    after: V('Gọi, giật mình, thở dài, màu trắng: nghe là rõ!', 'A call, a start, a sigh and white: all clear by ear!'),
  }))),
  l5s104a_ink1: morning(mend({
    who: 'tripitaka', words: BOAT_A.slice(0, 4), trace: true, hide: true, next: 'l5s104a_teach2',
    get only() { return { 唉: PARTS.唉 }; },
    holes: [
      { hz: '哎', at: 0, caption: V('này!', 'hey!'), line: '哎' },
      { hz: '哎呀', at: 1, caption: V('ôi trời!', 'oh dear!'), line: '哎呀' },
      { hz: '唉', at: 0, caption: V('chao ôi', 'a sigh'), line: '唉' },
      { hz: '白', at: 0, caption: V('trắng', 'white'), line: '白' },
    ],
    say: i => [V('Nước mưa làm nhòe chữ! Tiếng gọi “NÀY!”: 哎.', 'Rain has washed words away! The call “HEY!”: 哎.'), V('“ÔI TRỜI!”: chữ 呀 của 哎呀.', '“OH DEAR!”: the 呀 of 哎呀.'), V('Tiếng thở dài: phần bên phải của 唉.', 'The sigh: the right side of 唉.'), V('“TRẮNG”: 白.', '“WHITE”: 白.')][i],
    after: V('Chữ đọc được rồi. Còn hai cái túi nữa!', 'The words can be read. Two pockets to go!'),
  })),
  l5s104a_teach2: morning(teach({
    who: 'tripitaka', next: 'l5s104a_read',
    list: [
      { ch: '薄', word: '薄', say: V('艹 cỏ và 溥: mỏng manh như lá cỏ: 薄, MỎNG!', '艹, grass, and 溥: thin as a blade of grass: 薄, THIN!'), does: alone('thin') },
      { ch: '贝', word: '宝贝', say: V('贝: vỏ sò, tiền xưa. 宝 quý + 贝: BÁU VẬT!', '贝, a shell, old money. 宝, precious, + 贝: a TREASURE!'), does: alone('treasure') },
      { ch: '袋', word: '口袋', only: PARTS.袋, say: V('代 có sẵn. Viết 衣 áo ở dưới: 袋. 口 + 袋: TÚI!', '代 is there. Write 衣, clothes, below: 袋. 口 + 袋: a POCKET!'), does: alone('pocket') },
    ],
    after: V('薄 là mỏng, 宝贝 là báu vật, 口袋 là túi.', '薄 is thin, 宝贝 a treasure and 口袋 a pocket.'),
  })),
  l5s104a_read: morning(readTo({
    who: 'sandy', name: V('Ba mẩu giấy trong túi', 'Three slips from the pockets'), label: GO, button: HERE, words: ['薄', '宝贝', '口袋'], row: THINGS_A, next: 'l5s104a_hear2',
    say: V('Ba mẩu giấy rơi ra. Đọc từng mẩu: nó đi với hình nào?', 'Three slips fall out. Read each one: which picture does it go with?'),
    after: V('Mẩu nào về đúng chỗ nấy!', 'Every slip is where it belongs!'),
    notices: [
      { line: 'l5s104_treasure', words: ['宝贝'], need: 'treasure', meant: LINE_A.treasure, said: V('Đúng: báu vật của ông! Mẩu tiếp theo.', 'Right: Grandpa’s treasure! Next slip.') },
      { line: 'l5s104_pocket', words: ['口袋'], need: 'pocket', meant: LINE_A.pocket, said: V('Đúng: chìa khóa trong túi! Còn một mẩu.', 'Right: the key in the pocket! One left.') },
      { line: 'l5s104_thin', words: ['薄'], need: 'thin', meant: LINE_A.thin, said: V('', '') },
    ],
  })),
  l5s104a_hear2: morning(heard(XIAOMAN, hearFour({
    row: THINGS_A, calls: THINGS_A_CALLS, next: 'l5s104a_say', name: () => XIAOMAN, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Giờ không nhìn chữ nữa. Nghe Tiểu Mãn đọc rồi tới đúng hình!', 'No text this time. Listen to Xiaoman, and go to the right picture!'),
    after: V('Mỏng, báu vật, túi áo: nghe là phân biệt!', 'Thin, treasure and pocket: you can hear them apart!'),
  }))),
  l5s104a_say: morning(counted(() => { turnA = 0; }, errands(beside(askA), {
    who: 'wukong', words: ['哎呀', '唉', '放', '白', '薄', '信', '别', '打开'], whole: true, next: 'l5s104a_ink2',
    after: V('Hai giọng nói vào hai túi, lá thư vẫn còn nguyên.', 'Two voices in two pockets, and the letter is still sealed.'), rounds: ASKS_A,
  }))),
  l5s104a_ink2: morning(mend({
    who: 'tripitaka', words: ['薄', '宝贝', '口袋', '白'], hide: true, next: 'l5s104a_pig',
    get only() { return { 薄: PARTS.薄, 袋: PARTS.袋 }; },
    holes: [
      { hz: '薄', at: 0, caption: V('mỏng', 'thin'), line: '薄' },
      { hz: '宝贝', at: [0, 1], caption: V('báu vật', 'a treasure'), line: '宝贝' },
      { hz: '口袋', at: [0, 1], caption: V('cái túi', 'a pocket'), line: '口袋' },
      { hz: '白', at: 0, caption: V('trắng', 'white'), line: '白' },
    ],
    say: i => [V('Ghi từ trí nhớ! “MỎNG”: phần bên trái trên của 薄.', 'Write from memory! “THIN”: the upper left of 薄.'), V('“BÁU VẬT”: cả hai chữ 宝贝.', '“A TREASURE”: both characters of 宝贝.'), V('“CÁI TÚI”: 口袋.', '“A POCKET”: 口袋.'), V('“TRẮNG”: 白.', '“WHITE”: 白.')][i],
    after: V('Ghi xong. Bát Giới đọc thử một lượt!', 'Written. Pigsy tries reading it!'),
  })),
  l5s104a_pig: morning(readable(lies({
    words: ['哎呀', '唉', '薄', '口袋'], next: 'l5s104a_end',
    say: V('Bát Giới đọc chú thích dưới từng hình. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy reads out the note under each picture. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới thở dài vì trong túi không có bánh.', 'Pigsy sighs because there is no bun in the pocket.'),
    rounds: [
      { line: lineOf('l5s104_oops'), honest: true, words: ['哎呀'], no: V('Cửa khóa, quên chìa: 哎呀 nói đúng!', 'A locked door and no key: 哎呀 is true!'), scene: () => show(p('oops'), 1.4, .1, .95) },
      { line: lineOf('l5s104_sigh'), honest: false, words: ['唉'], no: V('Đây là người gọi bạn đợi, đâu có thở dài dưới mưa!', 'That is somebody calling a friend, not sighing in the rain!'), scene: () => show(p('call'), 1.4, .1, .95) },
      { line: lineOf('l5s104_thin'), honest: true, words: ['薄'], no: V('Áo mỏng giữa trời tuyết: 太薄了 nói đúng!', 'Thin clothes in the snow: 太薄了 is true!'), scene: () => show(p('thin'), 1.4, .1, .95) },
      { line: lineOf('l5s104_pocket'), honest: false, words: ['口袋'], no: V('Đây là cuốn sách báu, đâu có cái túi nào!', 'That is a treasured book, and there is no pocket!'), scene: () => show(p('treasure'), 1.4, .1, .95) },
    ],
  }))),
  l5s104a_end: morning({
    who: 'wukong', read: true, apart: true, next: 'l5s104b_intro', watch: () => ROOM, card: () => wonCard(BOAT_A, g),
    enter: () => { show(p('boatboot'), -4.1, -3.2, .9); girl(-1.8, -2.5, { r: .2, mood: 'cheer' }); an(0, -2.7, { mood: 'cheer' }); it(1.8, -2.5, { r: -.2, mood: 'cheer' }); place(4.9, .6); tomorrow(...BOAT_A); sfx.win(); later(.6, () => say(lineOf('l5s104_closed'))); },
    say: V('这封信先别打开: lá thư của bạn vẫn còn nguyên. Nhưng con thuyền còn chở một gói hàng. Nghỉ ở đây hay đi tiếp?', '这封信先别打开: your letter is still sealed. But the boat carries a parcel too. Rest here, or go on?'),
  }),
};

// ---- Chapter 104B: The mark on the slip -----------------------------------------------------------------------------------------------------
const EARLIER_ROW: Row = {
  give: one(0, 'give', 'Bàn tay đưa thuyền cho người khác: 给。', 'A hand passes the boat to somebody: 给。'),
  send: one(1, 'send', 'Gói quà có nơ tặng đi: 送。', 'A present with a bow is handed over: 送。'),
  letter: one(2, 'letter', 'Một phong thư: 信。', 'A letter: 信。'),
  posting: one(3, 'posting', 'Bàn tay bỏ thư vào hòm thư: 寄。', 'A hand posts a letter into the box: 寄。'),
};
const LINE_OLD = {
  give: V('请把小船给我: ĐƯA CHO mình.', '请把小船给我: GIVE it to me.'),
  send: V('请把小船送给安安: TẶNG cho An.', '请把小船送给安安: give it to An as a PRESENT.'),
  letter: V('这是一封信: đây là LÁ THƯ.', '这是一封信: this is a LETTER.'),
  post: V('请帮我把信寄出去: nhờ GỬI thư đi.', '请帮我把信寄出去: please POST the letter.'),
};
const EARLIER_CALLS: Call[] = [
  { need: 'letter', words: ['信'], short: 'l5s104_old_letter', full: 'l5s104_old_letter_not', meant: LINE_OLD.letter },
  { need: 'give', words: ['给'], short: 'l5s104_old_give', full: 'l5s104_old_give_not', meant: LINE_OLD.give },
  { need: 'posting', words: ['寄'], short: 'l5s104_old_post', full: 'l5s104_old_post_not', meant: LINE_OLD.post },
  { need: 'send', words: ['送'], short: 'l5s104_old_send', full: 'l5s104_old_send_not', meant: LINE_OLD.send },
];
const FOUR_B: Row = {
  hide: one(0, 'hide', 'Chú mèo nấp sau ghế sô pha: 藏。', 'A kitten behind the sofa: 藏。'),
  benefit: one(1, 'benefit', 'Ba người bên cái cân có đồng vàng: 利益。', 'Three people beside scales with coins: 利益。'),
  envelope: one(2, 'envelope', 'Phong bì viết địa chỉ, có tem: 信封。', 'An addressed, stamped envelope: 信封。'),
  parcel: one(3, 'parcel', 'Gói hàng trước cửa nhà: 包裹。', 'A parcel by the door: 包裹。'),
};
const LINE_B = {
  hide: V('小猫悄悄藏在了沙发后面: chú mèo TRỐN.', '小猫悄悄藏在了沙发后面: the kitten is HIDING.'),
  benefit: V('做决定时不能只考虑个人利益: đừng chỉ nghĩ LỢI ÍCH riêng.', '做决定时不能只考虑个人利益: not only your own BENEFIT.'),
  envelope: V('请把收信人的地址写在信封上: viết lên PHONG BÌ.', '请把收信人的地址写在信封上: write it on the ENVELOPE.'),
  parcel: V('我刚在楼下收到一个包裹: vừa nhận BƯU KIỆN.', '我刚在楼下收到一个包裹: a PARCEL has just come.'),
  mail: V('我想把这些书邮寄到上海: GỬI BƯU ĐIỆN.', '我想把这些书邮寄到上海: MAIL them.'),
  office: V('请问这附近有邮局吗: tìm BƯU ĐIỆN.', '请问这附近有邮局吗: looking for a POST OFFICE.'),
  stamp: V('爷爷喜欢收集各国的邮票: sưu tầm TEM.', '爷爷喜欢收集各国的邮票: collecting STAMPS.'),
};
const CALLS_B: Call[] = [
  { need: 'envelope', words: ['信封'], short: 'l5s104_envelope', full: 'l5s104_envelope_not', meant: LINE_B.envelope },
  { need: 'hide', words: ['藏'], short: 'l5s104_hide', full: 'l5s104_hide_not', meant: LINE_B.hide },
  { need: 'parcel', words: ['包裹'], short: 'l5s104_parcel', full: 'l5s104_parcel_not', meant: LINE_B.parcel },
  { need: 'benefit', words: ['利益'], short: 'l5s104_benefit', full: 'l5s104_benefit_not', meant: LINE_B.benefit },
];
const POST: Row = {
  mail: one(0, 'mail', 'Chồng sách lên xe thư: 邮寄。', 'A pile of books goes into the mail van: 邮寄。'),
  office: one(1, 'office', 'Ngôi nhà có phong bì trên cửa, ai đó đang tìm: 邮局。', 'A building with an envelope on it, being looked for: 邮局。'),
  spare: spare(2),
  stamp: one(3, 'stamp', 'Những con tem xếp cạnh nhau: 邮票。', 'Stamps side by side: 邮票。'),
};
const POST_CALLS: Call[] = [
  { need: 'stamp', words: ['邮票'], short: 'l5s104_stamp', full: 'l5s104_stamp_not', meant: LINE_B.stamp },
  { need: 'mail', words: ['邮寄'], short: 'l5s104_mail', full: 'l5s104_mail_not', meant: LINE_B.mail },
  { need: 'office', words: ['邮局'], short: 'l5s104_office', full: 'l5s104_office_not', meant: LINE_B.office },
];

let turnB = 0;
const askB = (): void => { girl(-3.6, .2, { r: .4, mood: turnB === 0 ? 'wave' : '' }); show(p('libraryparcel'), 3.6, -.3, .7); };
const SENT: readonly BootKey[] = ['office', 'envelope', 'libraryparcel'];
const actB = (_: string[], right: boolean): void => {
  clearCloth(); if (right) girl(-1.6, .3, { r: .4, mood: 'cheer' }); else pig(-1.5, .3, { r: .3 }); show(p(right ? SENT[turnB] : 'sleeve'), 1.2, 0, .9); poof(right); if (right) turnB++;
};
const ASKS_B: Errand[] = [
  { slots: [['请把包裹', '请把小猫'], ['送到', '藏到'], ['邮局', '锅里']], want: ['请把包裹', '送到', '邮局'], about: ['包裹', '送', '邮局'], line: lineOf('l5s104_send'), does: actB,
    say: V('Gói hàng không phải của bạn. Nói: XIN ĐƯA GÓI HÀNG TỚI BƯU ĐIỆN.', 'The parcel is not yours. Say: PLEASE TAKE THE PARCEL TO THE POST OFFICE.'), said: V('Đúng! Bưu điện nhận rồi. Giờ xem phong bì.', 'Right! The post office has it. Now the envelope.'),
    gag: got => told(got.join(''), `${{ 请把包裹: 'Xin đưa gói hàng', 请把小猫: 'Xin đưa chú mèo' }[got[0]]} ${{ 送到: 'tới', 藏到: 'đi giấu ở' }[got[1]]} ${{ 邮局: 'bưu điện', 锅里: 'trong nồi' }[got[2]]}.`, `${{ 请把包裹: 'Please take the parcel', 请把小猫: 'Please take the kitten' }[got[0]]} ${{ 送到: 'to', 藏到: 'and hide it in' }[got[1]]} ${{ 邮局: 'the post office', 锅里: 'the pot' }[got[2]]}.`, [
      V('Chú mèo kêu meo meo đòi xuống. GÓI HÀNG là 包裹.', 'The kitten miaows to be let down. THE PARCEL is 包裹.'), V('Gói hàng trốn mất tiêu. ĐƯA TỚI là 送到.', 'The parcel vanishes into hiding. To TAKE TO is 送到.'), V('Gói hàng bốc khói trong nồi. BƯU ĐIỆN là 邮局.', 'The parcel steams in the pot. THE POST OFFICE is 邮局.')], got, ['请把包裹', '送到', '邮局']) },
  { slots: [['信封上', '鞋子上'], ['还没有', '已经有'], ['邮票', '饺子']], want: ['信封上', '还没有', '邮票'], about: ['信封', '没有', '邮票'], line: lineOf('l5s104_nostamp'), does: actB,
    say: V('Nhìn kỹ phong bì trơn: TRÊN PHONG BÌ CHƯA CÓ TEM.', 'Look at the plain sleeve: THERE IS NO STAMP ON THE ENVELOPE YET.'), said: V('Đúng! Chưa gửi được. Còn hai món đồ.', 'Right! It cannot be sent yet. Two things are left.'),
    gag: got => told(got.join(''), `${{ 信封上: 'Trên phong bì', 鞋子上: 'Trên đôi giày' }[got[0]]} ${{ 还没有: 'chưa có', 已经有: 'đã có' }[got[1]]} ${{ 邮票: 'tem', 饺子: 'bánh chẻo' }[got[2]]}.`, `${{ 信封上: 'On the envelope', 鞋子上: 'On the shoe' }[got[0]]} ${{ 还没有: 'there is not yet', 已经有: 'there is already' }[got[1]]} ${{ 邮票: 'a stamp', 饺子: 'a dumpling' }[got[2]]}.`, [
      V('Đôi giày ngơ ngác chờ tem. PHONG BÌ là 信封.', 'The shoe waits for a stamp, puzzled. THE ENVELOPE is 信封.'), V('Phong bì tự dán tem tưởng tượng. CHƯA CÓ là 还没有.', 'The sleeve sticks on an imaginary stamp. NOT YET is 还没有.'), V('Một cái bánh chẻo dán lên thư, dính nhoe nhoét. TEM là 邮票.', 'A dumpling stuck on a letter is a mess. A STAMP is 邮票.')], got, ['信封上', '还没有', '邮票']) },
  { slots: [['包裹是图书馆的', '包裹是八戒的'], ['信是', '鞋是'], ['你的', '鱼的']], want: ['包裹是图书馆的', '信是', '你的'], about: ['包裹', '信', '你'], line: lineOf('l5s104_two'), does: actB,
    say: V('Phân biệt cho rõ: GÓI HÀNG LÀ CỦA THƯ VIỆN, LÁ THƯ LÀ CỦA BẠN.', 'Keep them apart: THE PARCEL IS THE LIBRARY’S, THE LETTER IS YOURS.'),
    gag: got => told(got.join(''), `${{ 包裹是图书馆的: 'Gói hàng của thư viện', 包裹是八戒的: 'Gói hàng của Bát Giới' }[got[0]]}, ${{ 信是: 'thư là', 鞋是: 'giày là' }[got[1]]} ${{ 你的: 'của bạn', 鱼的: 'của con cá' }[got[2]]}.`, `${{ 包裹是图书馆的: 'The parcel is the library’s', 包裹是八戒的: 'The parcel is Pigsy’s' }[got[0]]}, ${{ 信是: 'the letter is', 鞋是: 'the shoe is' }[got[1]]} ${{ 你的: 'yours', 鱼的: 'the fish’s' }[got[2]]}.`, [
      V('Bát Giới ôm chặt gói hàng. CỦA THƯ VIỆN mới đúng.', 'Pigsy hugs the parcel. It is the LIBRARY’S.'), V('Đôi giày được trao trả. LÁ THƯ là 信.', 'The shoe is handed back. THE LETTER is 信.'), V('Con cá cầm thư bơi mất. CỦA BẠN là 你的.', 'A fish swims off with the letter. YOURS is 你的.')], got, ['包裹是图书馆的', '信是', '你的']) },
];

const TWO: Record<string, Step> = {
  l5s104b_intro: morning(halves(tell({
    who: 'villager', name: () => XIAOMAN, line: () => 'l5s104_address', next: 'l5s104b_old', watch: ROOM,
    enter: () => { fresh(); show(p('libraryparcel'), -4.1, -3.2, .9); girl(-1.8, -2.5, { r: .2 }); an(0, -2.7, { r: -.1, mood: 'wave' }); it(1.8, -2.5, { r: -.3 }); show(slip(), 4.1, -3.2, .9); place(4.9, .7); },
    text: () => V('Con thuyền còn chở một gói hàng. Địa chỉ trên đó ghi một thư viện trên sông. Phiếu của bạn đặt riêng ra một bên.', 'The boat also carries a parcel. Its address names a library on the river. Your own slip is set aside.'),
  }))),
  l5s104b_old: morning(heard(XIAOMAN, hearFour({
    row: EARLIER_ROW, calls: EARLIER_CALLS, next: 'l5s104b_teach1', name: () => XIAOMAN, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Trước khi mở bưu kiện, nghe lại bốn việc cũ: đưa, tặng, thư, gửi.', 'Before the parcel, hear four old things again: give, present, letter and post.'),
    after: V('Bốn chữ cũ vẫn còn đó!', 'The four old words are still there!'),
  }))),
  l5s104b_teach1: morning(teach({
    who: 'sandy', next: 'l5s104b_signs',
    list: [
      { ch: '藏', word: '藏', only: PARTS.藏, say: V('Viết 艹 cỏ che lên trên: 藏, GIẤU!', 'Write 艹, grass as cover, on top: 藏, to HIDE!'), does: alone('hide') },
      { ch: '益', word: '利益', only: PARTS.益, say: V('Viết cái chậu 皿 ở dưới: 益, thêm lên. 利 + 益: LỢI ÍCH!', 'Write 皿, the basin, below: 益, to add. 利 + 益: BENEFIT!'), does: alone('benefit') },
      { ch: '封', word: '信封', say: V('圭 và 寸 tay: 封, niêm lại. 信 + 封: PHONG BÌ!', '圭 and 寸, a hand: 封, to seal. 信 + 封: an ENVELOPE!'), does: alone('envelope') },
      { ch: '裹', word: '包裹', only: PARTS.裹, say: V('Viết 果 vào giữa lớp áo 衣: 裹, bọc. 包 + 裹: BƯU KIỆN!', 'Write 果 inside the clothes 衣: 裹, to wrap. 包 + 裹: a PARCEL!'), does: alone('parcel') },
    ],
    after: V('藏 là giấu, 利益 là lợi ích, 信封 là phong bì, 包裹 là gói hàng.', '藏 hides, 利益 is benefit, 信封 an envelope and 包裹 a parcel.'),
  })),
  l5s104b_signs: morning(impostor({
    who: 'sandy', words: BOAT_B.slice(0, 4), next: 'l5s104b_hear1',
    say: V('Nhãn trên mấy tấm hình lẫn hết, mỗi lượt một cái sai. Cái nào?', 'The labels are muddled, one wrong each time. Which one?'),
    after: V('Nhãn đúng cả. Giờ nghe Tiểu Mãn đọc!', 'Every label is right. Now listen to Xiaoman!'),
    rounds: [
      { said: V('Đúng! Chú mèo nấp là 藏. Thêm lượt nữa.', 'Right! The hiding kitten is 藏. Once more.'), stands: [
        { hz: '信封', under: (x, z) => show(p('envelope'), x, z, .9), no: V('Phong bì ghi địa chỉ: 信封 đúng rồi.', 'An addressed envelope: 信封 is right.'), words: ['信封'] },
        { hz: '包裹', under: (x, z) => show(p('hide'), x, z, .9), lies: true, truth: '藏', words: ['包裹', '藏'] },
        { hz: '利益', under: (x, z) => show(p('benefit'), x, z, .9), no: V('Cân lợi cho mọi người: 利益 đúng rồi.', 'Weighing up what is good: 利益 is right.'), words: ['利益'] },
      ] },
      { said: V('Đúng! Gói trước cửa là 包裹. Lượt cuối.', 'Right! The thing at the door is 包裹. Last one.'), stands: [
        { hz: '利益', under: (x, z) => show(p('parcel'), x, z, .9), lies: true, truth: '包裹', words: ['利益', '包裹'] },
        { hz: '藏', under: (x, z) => show(p('hide'), x, z, .9), no: V('Trốn sau ghế: 藏 đúng rồi.', 'Behind the sofa: 藏 is right.'), words: ['藏'] },
        { hz: '信封', under: (x, z) => show(p('envelope'), x, z, .9), no: V('Có tem có địa chỉ: 信封 đúng rồi.', 'A stamp and an address: 信封 is right.'), words: ['信封'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '藏', under: (x, z) => show(p('benefit'), x, z, .9), lies: true, truth: '利益', words: ['藏', '利益'] },
        { hz: '包裹', under: (x, z) => show(p('parcel'), x, z, .9), no: V('Gói hàng: 包裹 đúng rồi.', 'A parcel: 包裹 is right.'), words: ['包裹'] },
        { hz: '信封', under: (x, z) => show(p('envelope'), x, z, .9), no: V('Phong bì: 信封 đúng rồi.', 'An envelope: 信封 is right.'), words: ['信封'] },
      ] },
    ],
  })),
  l5s104b_hear1: morning(heard(XIAOMAN, hearFour({
    row: FOUR_B, calls: CALLS_B, next: 'l5s104b_ink1', name: () => XIAOMAN, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Tiểu Mãn đọc bốn câu. Nghe rồi tới đúng hình!', 'Xiaoman reads four lines. Listen, and go to the right picture!'),
    after: V('Giấu, lợi ích, phong bì, bưu kiện: nghe là rõ!', 'Hiding, benefit, envelope and parcel: all clear by ear!'),
  }))),
  l5s104b_ink1: morning(mend({
    who: 'tripitaka', words: BOAT_B.slice(0, 4), trace: true, hide: true, next: 'l5s104b_teach2',
    get only() { return { 藏: PARTS.藏, 益: PARTS.益, 裹: PARTS.裹 }; },
    holes: [
      { hz: '藏', at: 0, caption: V('giấu', 'to hide'), line: '藏' },
      { hz: '利益', at: 1, caption: V('lợi ích', 'benefit'), line: '利益' },
      { hz: '信封', at: 1, caption: V('phong bì', 'an envelope'), line: '信封' },
      { hz: '包裹', at: 1, caption: V('bưu kiện', 'a parcel'), line: '包裹' },
    ],
    say: i => [V('Nước sông làm nhòe chữ! “GIẤU”: phần trên của 藏.', 'River water has washed words away! “TO HIDE”: the top of 藏.'), V('“LỢI ÍCH”: chữ 益 của 利益.', '“BENEFIT”: the 益 of 利益.'), V('“PHONG BÌ”: chữ 封 của 信封.', '“AN ENVELOPE”: the 封 of 信封.'), V('“BƯU KIỆN”: chữ 裹 của 包裹.', '“A PARCEL”: the 裹 of 包裹.')][i],
    after: V('Gói hàng ghi nhãn xong. Còn tem và bưu điện!', 'The parcel is labelled. Now the stamps and the post office!'),
  })),
  l5s104b_teach2: morning(teach({
    who: 'tripitaka', next: 'l5s104b_read',
    list: [
      { ch: '寄', word: '邮寄', only: PARTS.寄, say: V('邮 bưu điện có 阝. Viết 奇 vào trong nhà 宀: 寄. 邮 + 寄: GỬI BƯU ĐIỆN!', '邮 is the post. Write 奇 under the roof 宀: 寄. 邮 + 寄: to MAIL!'), does: alone('mail') },
      { ch: '局', word: '邮局', say: V('局: cơ quan. 邮 + 局: BƯU ĐIỆN!', '局 is an office. 邮 + 局: a POST OFFICE!'), does: alone('office') },
      { ch: '票', word: '邮票', only: PARTS.票, say: V('Viết 示 ở dưới: 票, phiếu. 邮 + 票: TEM!', 'Write 示 below: 票, a ticket. 邮 + 票: a STAMP!'), does: alone('stamp') },
    ],
    after: V('邮寄 là gửi, 邮局 là bưu điện, 邮票 là tem: cùng chữ 邮.', '邮寄 mails, 邮局 is the post office and 邮票 a stamp: all with 邮.'),
  })),
  l5s104b_read: morning(readTo({
    who: 'sandy', name: V('Ba dòng ở bưu điện', 'Three lines at the post'), label: GO, button: HERE, words: ['邮寄', '邮局', '邮票'], row: POST, next: 'l5s104b_hear2',
    say: V('Ba dòng trên quầy bưu điện. Đọc từng dòng: nó đi với hình nào?', 'Three lines on the post counter. Read each one: which picture does it go with?'),
    after: V('Dòng nào hình nấy!', 'Every line has its picture!'),
    notices: [
      { line: 'l5s104_office', words: ['邮局'], need: 'office', meant: LINE_B.office, said: V('Đúng: hỏi bưu điện! Dòng tiếp theo.', 'Right: asking for the post office! Next line.') },
      { line: 'l5s104_mail', words: ['邮寄'], need: 'mail', meant: LINE_B.mail, said: V('Đúng: gửi sách đi! Còn một dòng.', 'Right: mailing books! One left.') },
      { line: 'l5s104_stamp', words: ['邮票'], need: 'stamp', meant: LINE_B.stamp, said: V('', '') },
    ],
  })),
  l5s104b_hear2: morning(heard(XIAOMAN, hearFour({
    row: POST, calls: POST_CALLS, next: 'l5s104b_say', name: () => XIAOMAN, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Giờ nghe Tiểu Mãn đọc rồi tới đúng hình!', 'Now listen to Xiaoman, and go to the right picture!'),
    after: V('Gửi, bưu điện, tem: nghe là phân biệt!', 'Mail, post office and stamp: you can hear them apart!'),
  }))),
  l5s104b_say: morning(counted(() => { turnB = 0; }, errands(beside(askB), {
    who: 'wukong', words: ['包裹', '送', '邮局', '信封', '没有', '邮票', '信', '你'], whole: true, next: 'l5s104b_ink2',
    after: V('Gói hàng đi một đường, lá thư ở lại với bạn.', 'The parcel goes one way, and the letter stays with you.'), rounds: ASKS_B,
  }))),
  l5s104b_ink2: morning(mend({
    who: 'tripitaka', words: ['邮寄', '邮局', '邮票', '藏'], hide: true, next: 'l5s104b_address',
    get only() { return { 寄: PARTS.寄, 票: PARTS.票, 藏: PARTS.藏 }; },
    holes: [
      { hz: '邮寄', at: 1, caption: V('gửi bưu điện', 'to mail'), line: '邮寄' },
      { hz: '邮局', at: [0, 1], caption: V('bưu điện', 'post office'), line: '邮局' },
      { hz: '邮票', at: 1, caption: V('con tem', 'a stamp'), line: '邮票' },
      { hz: '藏', at: 0, caption: V('giấu', 'to hide'), line: '藏' },
    ],
    say: i => [V('Ghi từ trí nhớ! “GỬI BƯU ĐIỆN”: chữ 寄 của 邮寄.', 'Write from memory! “TO MAIL”: the 寄 of 邮寄.'), V('“BƯU ĐIỆN”: 邮局.', '“POST OFFICE”: 邮局.'), V('“CON TEM”: chữ 票 của 邮票.', '“A STAMP”: the 票 of 邮票.'), V('“GIẤU”: phần trên của 藏.', '“TO HIDE”: the top of 藏.')][i],
    after: V('Ghi xong. Giờ xem địa chỉ trên gói hàng.', 'Written. Now read the address on the parcel.'),
  })),
  l5s104b_address: morning(chosen({
    who: XIAOMAN, label: V('Gói nào của thư viện?', 'Which parcel is the library’s?'), next: 'l5s104b_pig', line: 'l5s104_address', then: 'l5s104_two', button: V('Gửi gói này', 'Send this one'),
    say: V('Địa chỉ ghi: THƯ VIỆN TRÊN SÔNG. Gói nào gửi tới đó?', 'The address says: THE LIBRARY ON THE RIVER. Which parcel goes there?'),
    after: V('Gói hàng đi về thư viện, lá thư vẫn ở lại.', 'The parcel goes to the library, and the letter stays.'),
    boards: [
      { k: 'home', what: 'homeparcel', no: V('Đây là nhà dân, không phải thư viện trên sông.', 'That is a home, not the library on the river.') },
      { k: 'library', what: 'libraryparcel' },
      { k: 'shop', what: 'shopparcel', no: V('Đây là cửa hàng, không phải thư viện trên sông.', 'That is a shop, not the library on the river.') },
    ],
  })),
  l5s104b_pig: morning(readable(lies({
    words: ['利益', '信封', '邮票', '包裹'], next: 'l5s104b_end',
    say: V('Bát Giới đọc chú thích theo ý hắn. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy reads out the notes in his own way. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới hỏi bưu điện có bán bánh không.', 'Pigsy asks whether the post office sells buns.'),
    rounds: [
      { line: lineOf('l5s104_envelope'), honest: true, words: ['信封'], no: V('Phong bì ghi địa chỉ: 写在信封上 nói đúng!', 'An addressed envelope: 写在信封上 is true!'), scene: () => show(p('envelope'), 1.4, .1, .95) },
      { line: lineOf('l5s104_benefit'), honest: false, words: ['利益'], no: V('Đây là chú mèo trốn, đâu có ai bàn lợi ích!', 'That is a hiding kitten, and nobody is weighing benefits!'), scene: () => show(p('hide'), 1.4, .1, .95) },
      { line: lineOf('l5s104_parcel'), honest: true, words: ['包裹'], no: V('Gói trước cửa: 收到一个包裹 nói đúng!', 'A parcel at the door: 收到一个包裹 is true!'), scene: () => show(p('parcel'), 1.4, .1, .95) },
      { line: lineOf('l5s104_stamp'), honest: false, words: ['邮票'], no: V('Đây là chồng sách lên xe, đâu có tem!', 'Those are books into a van, and there are no stamps!'), scene: () => show(p('mail'), 1.4, .1, .95) },
    ],
  }))),
  l5s104b_end: morning({
    who: 'wukong', read: true, apart: true, next: 'l5s104c_intro', watch: () => ROOM, card: () => wonCard(BOAT_B, g),
    enter: () => { show(p('libraryparcel'), -4.1, -3.2, .9); girl(-1.8, -2.5, { r: .2, mood: 'cheer' }); an(0, -2.7, { mood: 'cheer' }); it(1.8, -2.5, { r: -.2, mood: 'cheer' }); show(slip(), 4.1, -3.2, .8); place(4.9, .6); tomorrow(...BOAT_B); sfx.win(); later(.6, () => say(lineOf('l5s104_two'))); },
    say: V('包裹是图书馆的，信是你的: gói hàng của thư viện, lá thư là của bạn. Chỉ gói hàng đổi tay. Nghỉ ở đây hay đi tiếp?', '包裹是图书馆的，信是你的: the parcel is the library’s, the letter is yours. Only the parcel changes hands. Rest here, or go on?'),
  }),
};

// ---- Chapter 104C: Pass the parcel ----------------------------------------------------------------------------------------------------------
const FOUR_C: Row = {
  pass: one(0, 'pass', 'Một người đưa chai nước cho người kia: 递给我。', 'One hands a bottle of water to another: 递给我。'),
  convey: one(1, 'convey', 'Lá thư mang trái tim từ nhà tới người nhận: 传递关心。', 'A letter carries hearts from home: 传递关心。'),
  spare: spare(2),
  lose: one(3, 'lose', 'Mất hộ chiếu ở sân bay: 丢失。', 'A passport lost at the airport: 丢失。'),
};
const LINE_C = {
  pass: V('麻烦你把桌上的水递给我: ĐƯA giúp mình.', '麻烦你把桌上的水递给我: PASS it to me.'),
  convey: V('这封信传递着家人的关心: lá thư TRUYỀN ĐẠT sự quan tâm.', '这封信传递着家人的关心: the letter CONVEYS care.'),
  lose: V('他在机场不小心丢失了护照: LÀM MẤT.', '他在机场不小心丢失了护照: he LOST it.'),
  pick: V('他在公园的长椅上捡到了一个钱包: NHẶT được.', '他在公园的长椅上捡到了一个钱包: PICKED it up.'),
  air: V('一只小鸟在空中自由地飞翔: bay TRÊN KHÔNG.', '一只小鸟在空中自由地飞翔: flying IN THE AIR.'),
  secret: V('请帮我保守这个小秘密: giữ BÍ MẬT.', '请帮我保守这个小秘密: keep the SECRET.'),
};
const CALLS_C: Call[] = [
  { need: 'lose', words: ['丢失'], short: 'l5s104_lose', full: 'l5s104_lose_not', meant: LINE_C.lose },
  { need: 'pass', words: ['递'], short: 'l5s104_pass', full: 'l5s104_pass_not', meant: LINE_C.pass },
  { need: 'convey', words: ['传递'], short: 'l5s104_convey', full: 'l5s104_convey_not', meant: LINE_C.convey },
];
/** Who the parcel goes to, one after the other, told by ear. */
const HANDS: Row = {
  pig: one(0, 'handpig', 'Bát Giới đứng đầu hàng.', 'Pigsy stands at the front.'),
  an: one(1, 'handan', 'An An đứng giữa hàng.', 'An stands in the middle.'),
  spare: spare(2),
  boat: one(3, 'handboat', 'Con thuyền chờ cuối hàng.', 'The boat waits at the end.'),
};
const HAND_CALLS: Call[] = [
  { need: 'pig', words: ['递'], short: 'l5s104_pass_pig', full: 'l5s104_pass_pig_not', meant: V('先递给八戒: đưa cho BÁT GIỚI trước.', '先递给八戒: hand it to PIGSY first.') },
  { need: 'an', words: ['丢失'], short: 'l5s104_pass_an', full: 'l5s104_pass_an_not', meant: V('再递给安安: rồi đưa cho AN AN.', '再递给安安: then to AN.') },
  { need: 'boat', words: ['递'], short: 'l5s104_pass_boat', full: 'l5s104_pass_boat_not', meant: V('最后递到船上: cuối cùng lên THUYỀN.', '最后递到船上: last of all onto the BOAT.') },
];
const FOUND: Row = {
  pick: one(0, 'pick', 'Người nhặt ví trên ghế đá công viên: 捡到。', 'Somebody picks a wallet off a park bench: 捡到。'),
  air: one(1, 'air', 'Chim bay giữa trời: 空中。', 'A bird in the sky: 空中。'),
  spare: spare(2),
  secret: one(3, 'secret', 'Ngón tay trên môi và ổ khóa: 秘密。', 'A finger to the lips and a lock: 秘密。'),
};
const FOUND_CALLS: Call[] = [
  { need: 'secret', words: ['秘密'], short: 'l5s104_secret', full: 'l5s104_secret_not', meant: LINE_C.secret },
  { need: 'pick', words: ['捡'], short: 'l5s104_pick', full: 'l5s104_pick_not', meant: LINE_C.pick },
  { need: 'air', words: ['空中'], short: 'l5s104_air', full: 'l5s104_air_not', meant: LINE_C.air },
];

let turnC = 0;
const askC = (): void => { girl(-3.6, .2, { r: .4, mood: turnC === 0 ? 'wave' : '' }); show(p('page'), 3.6, -.3, .7); };
const CAUGHT: readonly BootKey[] = ['page', 'sealed'];
const actC = (_: string[], right: boolean): void => {
  clearCloth(); it(1.4, .1, { r: -.3, mood: right ? 'cheer' : 'sad' }); girl(-1.8, .3, { r: .4, mood: right ? 'cheer' : '' }); show(p(right ? CAUGHT[turnC] : 'sleeve'), -.2, -1, .85); poof(right); if (right) turnC++;
};
const ASKS_C: Errand[] = [
  { slots: [['空中的', '锅里的'], ['那张纸', '那只鞋'], ['我来捡', '我来吃']], want: ['空中的', '那张纸', '我来捡'], about: ['空中', '纸', '捡'], line: lineOf('l5s104_catch'), does: actC,
    say: V('Một tờ giấy bay lên. Nói: TỜ GIẤY TRÊN KHÔNG KIA, ĐỂ MÌNH NHẶT.', 'A sheet flies up. Say: THAT SHEET IN THE AIR, I WILL PICK IT UP.'), said: V('Đúng! Đó là trang “Hành trình, bản cuối”. Còn một điều dặn.', 'Right! It is the page headed “Our journey, final edition”. One more warning.'),
    gag: got => told(got.join(''), `${{ 空中的: 'Trên không', 锅里的: 'Trong nồi' }[got[0]]}, ${{ 那张纸: 'tờ giấy kia', 那只鞋: 'chiếc giày kia' }[got[1]]}, ${{ 我来捡: 'để mình nhặt', 我来吃: 'để mình ăn' }[got[2]]}.`, `${{ 空中的: 'In the air', 锅里的: 'In the pot' }[got[0]]}, ${{ 那张纸: 'that sheet', 那只鞋: 'that shoe' }[got[1]]}, ${{ 我来捡: 'I will pick it up', 我来吃: 'I will eat it' }[got[2]]}.`, [
      V('Quỷ ngó vào nồi, chẳng thấy tờ giấy. TRÊN KHÔNG là 空中.', 'The Word-Eater peers into the pot. IN THE AIR is 空中.'), V('Một chiếc giày bay ngang. TỜ GIẤY là 纸.', 'A shoe flies past. A SHEET OF PAPER is 纸.'), V('Quỷ há miệng đớp. NHẶT là 捡.', 'The Word-Eater snaps at it. To PICK UP is 捡.')], got, ['空中的', '那张纸', '我来捡']) },
  { slots: [['这是秘密', '这是面包'], ['别', '快'], ['打开', '吃掉']], want: ['这是秘密', '别', '打开'], about: ['秘密', '别', '打开'], line: lineOf('l5s104_keep_secret'), does: actC,
    say: V('Trang giấy không phải của ai để xem vội: ĐÂY LÀ BÍ MẬT, ĐỪNG MỞ.', 'The page is not for reading yet: THIS IS A SECRET, DO NOT OPEN IT.'),
    gag: got => told(got.join(''), `${{ 这是秘密: 'Đây là bí mật', 这是面包: 'Đây là bánh mì' }[got[0]]}, ${{ 别: 'đừng', 快: 'mau' }[got[1]]} ${{ 打开: 'mở', 吃掉: 'ăn mất' }[got[2]]}.`, `${{ 这是秘密: 'This is a secret', 这是面包: 'This is bread' }[got[0]]}, ${{ 别: 'do not', 快: 'quickly' }[got[1]]} ${{ 打开: 'open it', 吃掉: 'eat it up' }[got[2]]}.`, [
      V('Quỷ nghe “bánh mì” là chảy nước miếng. BÍ MẬT là 秘密.', 'The Word-Eater drools at “bread”. A SECRET is 秘密.'), V('Trang giấy bung mở ngay. ĐỪNG là 别.', 'The page flips open. DO NOT is 别.'), V('Trang giấy bị nhai rào rạo. MỞ là 打开.', 'The page gets chewed. To OPEN is 打开.')], got, ['这是秘密', '别', '打开']) },
];

const END: Scene[] = [
  { strip: p('seqsent'), start: '这本书还没□出去。', want: '寄', signs: ['捡', '寄', '藏'], line: 'l5s104_unsent', words: ['寄'], about: V('Chồng sách vẫn chưa bỏ vào hòm thư.', 'The books have not been posted yet.'), said: V('Đúng: 寄, GỬI ĐI. Một câu nữa.', 'Right: 寄, to POST. One more.'),
    oops: { 捡: [p('pick'), V('捡 là nhặt lên, không phải gửi đi. 寄 mới đúng!', '捡 is picking up, not sending. 寄 is right!')], 藏: [p('hide'), V('藏 là giấu đi, mà sách thì chưa GỬI: 寄!', '藏 is hiding it. The book is not POSTED: 寄!')] } },
  { strip: p('pass'), start: '请把包裹□给八戒。', want: '递', signs: ['递', '捡', '藏'], line: 'l5s104_to_pig', words: ['递'], about: V('Bàn tay chuyền sang bàn tay.', 'One hand passes to another.'), said: V('', ''),
    oops: { 捡: [p('pick'), V('捡给 không nói được. Muốn CHUYỀN cho ai: 递!', '捡给 makes no sense. To PASS to is 递!')], 藏: [p('hide'), V('藏给 cũng không nói được. CHUYỀN cho: 递!', '藏给 makes no sense either. To PASS to is 递!')] } },
];

const THREE: Record<string, Step> = {
  l5s104c_intro: morning(halves(tell({
    who: 'villager', name: () => PIG, line: () => 'l5s104_line_up', next: 'l5s104c_teach1', watch: ROOM,
    enter: () => { fresh(); show(p('libraryparcel'), -4.1, -3.2, .9); pig(-2.4, -2.5, { r: .2, mood: 'wave' }); girl(-.8, -2.6, { r: .1 }); an(.9, -2.7, { r: -.1, mood: 'cheer' }); it(2.6, -2.5, { r: -.3 }); place(4.9, .7); },
    text: () => V('Gói hàng cần đi nhanh ra bến. Cả làng đứng thành một hàng dọc bờ sông.', 'The parcel has to reach the quay quickly. Everybody stands in one line along the river.'),
  }))),
  l5s104c_teach1: morning(teach({
    who: 'sandy', next: 'l5s104c_signs',
    list: [
      { ch: '递', word: '递', only: PARTS.递, say: V('辶 có sẵn. Viết 弟 lên trên: 递, ĐƯA!', '辶 is there. Write 弟 on top: 递, to PASS!'), does: alone('pass') },
      { ch: '传', word: '传递', say: V('亻 người và 专: 传, truyền. 传 + 递: CHUYỂN ĐI!', '亻, a person, and 专: 传, to pass on. 传 + 递: to RELAY!'), does: alone('convey') },
      { ch: '丢', word: '丢失', say: V('丢: đánh rơi. 丢 + 失 mất: LÀM MẤT!', '丢 is to drop. 丢 + 失, to lose: to LOSE!'), does: alone('lose') },
    ],
    after: V('递 là đưa tay, 传递 là chuyển tiếp, 丢失 là đánh mất.', '递 hands over, 传递 passes along and 丢失 loses.'),
  })),
  l5s104c_signs: morning(impostor({
    who: 'sandy', words: BOAT_C.slice(0, 3), next: 'l5s104c_hear1',
    say: V('Ba nhãn trên hàng người, mỗi lượt một cái sai. Cái nào?', 'Three tags on the line, one wrong each time. Which one?'),
    after: V('Nhãn đúng cả. Giờ nghe Bát Giới đọc!', 'Every tag fits. Now listen!'),
    rounds: [
      { said: V('Đúng! Lá thư mang tình nhà là 传递. Thêm lượt nữa.', 'Right! The letter carrying home is 传递. Once more.'), stands: [
        { hz: '递', under: (x, z) => show(p('pass'), x, z, .9), no: V('Đưa chai nước: 递 đúng rồi.', 'Handing over water: 递 is right.'), words: ['递'] },
        { hz: '丢失', under: (x, z) => show(p('convey'), x, z, .9), lies: true, truth: '传递', words: ['丢失', '传递'] },
        { hz: '递', under: (x, z) => show(p('pass'), x, z, .9), no: V('Tay chuyền tay: 递 đúng rồi.', 'Hand to hand: 递 is right.'), words: ['递'] },
      ] },
      { said: V('Đúng! Mất hộ chiếu là 丢失. Lượt cuối.', 'Right! Losing a passport is 丢失. Last one.'), stands: [
        { hz: '传递', under: (x, z) => show(p('lose'), x, z, .9), lies: true, truth: '丢失', words: ['传递', '丢失'] },
        { hz: '传递', under: (x, z) => show(p('convey'), x, z, .9), no: V('Gửi gắm tình cảm: 传递 đúng rồi.', 'Passing care along: 传递 is right.'), words: ['传递'] },
        { hz: '递', under: (x, z) => show(p('pass'), x, z, .9), no: V('Đưa cho nhau: 递 đúng rồi.', 'Passing it over: 递 is right.'), words: ['递'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '丢失', under: (x, z) => show(p('lose'), x, z, .9), no: V('Mất mà không hay: 丢失 đúng rồi.', 'Gone without noticing: 丢失 is right.'), words: ['丢失'] },
        { hz: '传递', under: (x, z) => show(p('pass'), x, z, .9), lies: true, truth: '递', words: ['传递', '递'] },
        { hz: '丢失', under: (x, z) => show(p('lose'), x, z, .9), no: V('Đánh rơi mất: 丢失 đúng rồi.', 'Dropped and gone: 丢失 is right.'), words: ['丢失'] },
      ] },
    ],
  })),
  l5s104c_hear1: morning(heard(PIG, hearFour({
    row: FOUR_C, calls: CALLS_C, next: 'l5s104c_ink1', name: () => PIG, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Bát Giới đọc ba câu trên bờ. Nghe rồi tới đúng hình!', 'Pigsy reads three lines on the bank. Listen, and go to the right picture!'),
    after: V('Đưa, truyền, mất: nghe là rõ!', 'Pass, relay and lose: all clear by ear!'),
  }))),
  l5s104c_ink1: morning(mend({
    who: 'tripitaka', words: BOAT_C.slice(0, 3), trace: true, hide: true, next: 'l5s104c_pass',
    get only() { return { 递: PARTS.递 }; },
    holes: [
      { hz: '递', at: 0, caption: V('đưa', 'to pass'), line: '递' },
      { hz: '传递', at: 0, caption: V('chuyển tiếp', 'to relay'), line: '传递' },
      { hz: '丢失', at: [0, 1], caption: V('làm mất', 'to lose'), line: '丢失' },
    ],
    say: i => [V('Sóng làm nhòe chữ! “ĐƯA”: phần 弟 của 递.', 'A wave blurs the words! “TO PASS”: the 弟 of 递.'), V('“CHUYỂN TIẾP”: chữ 传 của 传递.', '“TO RELAY”: the 传 of 传递.'), V('“LÀM MẤT”: 丢失.', '“TO LOSE”: 丢失.')][i],
    after: V('Chữ rõ rồi. Giờ chuyền gói hàng!', 'The words are clear. Now pass the parcel!'),
  })),
  l5s104c_pass: morning(heard(PIG, hearFour({
    row: HANDS, calls: HAND_CALLS, next: 'l5s104c_teach2', name: () => PIG, stand: () => {}, label: V('Chuyền tới ai?', 'Pass it to whom?'), button: V('Đưa cho người này', 'Pass it here'), next1: V('Đúng người! Nghe tiếp.', 'Right person! Listen again.'),
    say: V('Gói hàng đi từng tay một. Nghe câu chỉ, rồi đưa đúng người!', 'The parcel goes from hand to hand. Hear the call, and pass it to the right one!'),
    after: V('Gói hàng tới thuyền, không ai làm rơi!', 'The parcel reaches the boat without a slip!'),
  }))),
  l5s104c_teach2: morning(teach({
    who: 'tripitaka', next: 'l5s104c_read',
    list: [
      { ch: '捡', word: '捡', only: PARTS.捡, say: V('佥 có sẵn. Viết 扌 tay: 捡, NHẶT!', '佥 is there. Write 扌, the hand: 捡, to PICK UP!'), does: alone('pick') },
      { ch: '空', word: '空中', say: V('穴 hang và 工: 空, trời trống. 空 + 中: TRÊN KHÔNG!', '穴, a cave, and 工: 空, the open sky. 空 + 中: IN THE AIR!'), does: alone('air') },
      { ch: '密', word: '秘密', only: PARTS.密, say: V('Viết 山 ở dưới: 密, kín. 秘 + 密: BÍ MẬT!', 'Write 山 below: 密, tight. 秘 + 密: a SECRET!'), does: alone('secret') },
    ],
    after: V('捡 là nhặt, 空中 là trên không, 秘密 là bí mật.', '捡 picks up, 空中 is in the air and 秘密 a secret.'),
  })),
  l5s104c_read: morning(readTo({
    who: 'sandy', name: V('Ba dòng trên trang giấy bay', 'Three lines on the flying page'), label: GO, button: HERE, words: ['捡', '空中', '秘密'], row: FOUND, next: 'l5s104c_hear2',
    say: V('Trang giấy bay có ba dòng. Đọc từng dòng: nó đi với hình nào?', 'The flying page has three lines. Read each one: which picture does it go with?'),
    after: V('Dòng nào hình nấy!', 'Every line has its picture!'),
    notices: [
      { line: 'l5s104_air', words: ['空中'], need: 'air', meant: LINE_C.air, said: V('Đúng: chim bay trên không! Dòng tiếp theo.', 'Right: a bird in the air! Next line.') },
      { line: 'l5s104_secret', words: ['秘密'], need: 'secret', meant: LINE_C.secret, said: V('Đúng: giữ bí mật! Còn một dòng.', 'Right: a secret to keep! One left.') },
      { line: 'l5s104_pick', words: ['捡'], need: 'pick', meant: LINE_C.pick, said: V('', '') },
    ],
  })),
  l5s104c_hear2: morning(heard(PIG, hearFour({
    row: FOUND, calls: FOUND_CALLS, next: 'l5s104c_say', name: () => PIG, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Bát Giới đọc lại trang giấy. Nghe rồi tới đúng hình!', 'Pigsy reads the page back. Listen, and go to the right picture!'),
    after: V('Nhặt, trên không, bí mật: nghe là phân biệt!', 'Pick up, in the air and secret: you can hear them apart!'),
  }))),
  l5s104c_say: morning(counted(() => { turnC = 0; }, errands(beside(askC), {
    who: 'wukong', words: ['空中', '纸', '捡', '秘密', '别', '打开'], whole: true, next: 'l5s104c_ink2',
    after: V('Quỷ Nuốt Chữ cầm trang giấy mà không nuốt.', 'The Word-Eater holds the page without swallowing it.'), rounds: ASKS_C,
  }))),
  l5s104c_ink2: morning(mend({
    who: 'tripitaka', words: ['捡', '空中', '秘密'], hide: true, next: 'l5s104c_send',
    get only() { return { 捡: PARTS.捡, 秘: PARTS.秘, 密: PARTS.密 }; },
    holes: [
      { hz: '捡', at: 0, caption: V('nhặt', 'to pick up'), line: '捡' },
      { hz: '空中', at: [0, 1], caption: V('trên không', 'in the air'), line: '空中' },
      { hz: '秘密', at: [0, 1], caption: V('bí mật', 'a secret'), line: '秘密' },
    ],
    say: i => [V('Ghi từ trí nhớ! “NHẶT”: bàn tay 扌 của 捡.', 'Write from memory! “TO PICK UP”: the hand 扌 of 捡.'), V('“TRÊN KHÔNG”: 空中.', '“IN THE AIR”: 空中.'), V('“BÍ MẬT”: 秘密.', '“A SECRET”: 秘密.')][i],
    after: V('Ghi xong. Còn hai câu nữa về cuốn sách.', 'Written. Two more lines about the book.'),
  })),
  l5s104c_send: morning(finishing(END, {
    who: 'sandy', name: () => V('Cuốn sách chưa gửi', 'The book that has not gone'), label: V('Chữ nào còn thiếu?', 'Which word is missing?'), words: ['寄', '递'], next: 'l5s104c_old', ask: V('Chọn chữ còn thiếu!', 'Choose the missing word!'), size: .95, from: .45,
    after: V('Người viết chưa gửi gì đi cả.', 'Nothing has been sent out by whoever wrote it.'),
  })),
  l5s104c_old: morning(mend({
    who: 'tripitaka', words: EARLIER, hide: true, next: 'l5s104c_pig',
    get only() { return { 寄: PARTS.寄 }; },
    holes: [
      { hz: '给', at: 0, caption: V('đưa cho', 'to give'), line: '给' },
      { hz: '送', at: 0, caption: V('tặng, đưa đi', 'to present'), line: '送' },
      { hz: '信', at: 0, caption: V('lá thư', 'a letter'), line: '信' },
      { hz: '寄', at: 0, caption: V('gửi đi', 'to post'), line: '寄' },
    ],
    say: i => [V('Bốn chữ cũ, không có lựa chọn! “ĐƯA CHO”: 给.', 'Four old words, no choices! “GIVE TO”: 给.'), V('“TẶNG, ĐƯA ĐI”: 送.', '“TO PRESENT”: 送.'), V('“LÁ THƯ”: 信.', '“A LETTER”: 信.'), V('“GỬI ĐI”: 寄.', '“TO POST”: 寄.')][i],
    after: V('Bốn chữ cũ vẫn viết được!', 'You can still write all four old words!'),
  })),
  l5s104c_pig: morning(readable(lies({
    words: ['递', '传递', '丢失', '捡'], next: 'l5s104c_boat',
    say: V('Bát Giới đọc chú thích. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy reads the notes. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới bảo hắn lỡ làm mất chiếc bánh, chứ không phải ăn mất.', 'Pigsy says he lost the bun, and did not eat it.'),
    rounds: [
      { line: lineOf('l5s104_pass'), honest: true, words: ['递'], no: V('Đưa chai nước: 递给我 nói đúng!', 'Passing the water: 递给我 is true!'), scene: () => show(p('pass'), 1.4, .1, .95) },
      { line: lineOf('l5s104_convey'), honest: false, words: ['传递'], no: V('Đây là mất hộ chiếu, đâu có lá thư nào!', 'That is a lost passport, and there is no letter!'), scene: () => show(p('lose'), 1.4, .1, .95) },
      { line: lineOf('l5s104_lose'), honest: false, words: ['丢失'], no: V('Đây là chuyển thư, đâu ai mất hộ chiếu!', 'That is a letter carrying care, and no passport is lost!'), scene: () => show(p('convey'), 1.4, .1, .95) },
      { line: lineOf('l5s104_pick'), honest: true, words: ['捡'], no: V('Nhặt ví trên ghế: 捡到了 nói đúng!', 'A wallet picked off the bench: 捡到了 is true!'), scene: () => show(p('pick'), 1.4, .1, .95) },
    ],
  }))),
  l5s104c_boat: morning(halves(tell({
    who: 'villager', name: () => XIAOMAN, line: () => 'l5s104_missing', next: 'l5s104c_end', watch: ROOM,
    enter: () => { show(p('ferry'), -4.1, -3.2, .9); girl(-2.4, -2.5, { r: .2 }); an(-.8, -2.7, { mood: 'wave' }); it(1, -2.5, { r: -.2, mood: 'sad' }); pig(2.8, -2.6, { r: -.4 }); place(4.9, .7); sfx.win(); },
    text: () => V('Chiếc thuyền giấy bung ra thành con đò. Trên danh sách hành khách có một dòng gạch trống: còn thiếu một người.', 'The paper boat unfolds into a ferry. One line of its passenger list is empty: somebody is missing.'),
  }))),
  l5s104c_end: morning({
    who: 'wukong', read: true, apart: true, watch: () => ROOM, card: () => wonCard(BOAT_C, g),
    buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('l5s104a_intro') }],
    enter: () => { show(p('ferry'), -1.2, -3.2, 1.15); show(slip(), 3.6, -3.2, .8); girl(1.7, -2.7, { r: -.3, mood: 'cheer' }); an(-3.4, -2.4, { r: .3 }); it(3, -1.9, { r: -.5, mood: 'wave' }); place(4.9, .7); tomorrow(...BOAT_C); sfx.win(); later(.6, () => say(lineOf('l5s104_not_over'))); },
    say: () => { const s = CLAIMS[reply()].text; return V(`我们的故事还没有结束: chuyện chưa hết. Gói hàng đã lên đò, thư viện trên sông đang đợi. ${reply() === 'none' ? '' : 'Câu trả lời của bạn vẫn y nguyên.'} Chơi lại chặng này, hay nghỉ ở đây?`, `我们的故事还没有结束: our story is not over. The parcel is aboard, and the library on the river is waiting. ${reply() === 'none' ? '' : 'Your answer is just as you left it.'} Play this stage again, or rest here?`) ?? s; },
  }),
};

for (const [steps, from] of [[ONE, 'l5s104a_intro'], [TWO, 'l5s104b_intro'], [THREE, 'l5s104c_intro']] as const) onMeadow(steps, from, V('Chiếc thuyền trong giày', 'A boat in a boot'));
