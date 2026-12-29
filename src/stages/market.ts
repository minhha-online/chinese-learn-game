// Stage 4, Night Market: the square by the river behind door 四 (design/land-1-spec.md, design/land-1-plan.md Session 4).
// One night, one stall, one hundred coins for the ferry. The right word sells buns; the wrong one sells the stool.
import { say, sfx, talk } from '../audio';
import { tune } from '../config';
import { book, lineOf } from '../content/content';
import { clamp } from '../game/math';
import type { Both } from '../game/types';
import { PARTS, wonCard } from '../play/cards';
import * as shared from '../play/craft';
import { CARD_AFTER, WIDE, YARD, drawEar, onTime, tickEar, type Craft, type Heard, type Spot, type Thing as Named } from '../play/craft';
import { hunt } from '../play/crowd';
import { setHere } from '../play/here';
import { mend } from '../play/mend';
import { standAt } from '../play/move';
import { order as errands } from '../play/order';
import { setTitles } from '../play/panel';
import { V, addSteps, g, me, paint, q, save, store, to, type Focus, type Step } from '../play/play';
import { COUNTERS, COUNTER_Z, EVENING, GUESTS, goods, market, packUp, people, type Market, type Mood, type Thing } from '../world/market';
import type { Kin } from '../world/models';
import { bar } from '../world/cloud';
import { burst, cast, finger, putProp, setSky, showPlace } from '../world/scene';

/** The words of the two chapters. */
export const CHAPTER1 = ['吃', '茶', '包子', '鸡蛋', '好吃', '买', '卖', '个', '两', '五', '六'], CHAPTER2 = ['七', '八', '九', '百', '钱', '块', '多少', '太', '贵', '便宜'];
const GOLD = [0xffc23a, 0xfff1cf, 0xff8a2a], GREY = [0x8f8aa8, 0xffffff];

// ---- The market now ------------------------------------------------------------------------------------------------
let goal: Market = { ...EVENING }, now: Market = { ...EVENING }, inside = false, restoring = false, carded = false, waiting: { t: number; f: () => void }[] = [];
const later = (t: number, f: () => void): void => { waiting.push({ t, f }); };

function tick(dt: number): void {
  for (const w of waiting.slice()) if ((w.t -= dt) <= 0) { waiting.splice(waiting.indexOf(w), 1); w.f(); paint(); }
  now.saved += clamp(goal.saved - now.saved, -dt * 4, dt * 1.6); now.day += clamp(goal.day - now.day, -dt * .5, dt * .5); now.dark += clamp(goal.dark - now.dark, -dt, dt); now.sail += clamp(goal.sail - now.sail, -dt, dt * .09);
  tickEar(dt);
  if (q.done && q.pad && !carded && q.t >= CARD_AFTER) { carded = true; paint(); }
}
function draw(t: number): void {
  if (!inside) return;
  setSky(now.day, now.dark); market().draw(now, t); drawEar(t);
  if (people.pigsy && talk.t > 0) cast.pigsy.userData.j.head.rotation.x += Math.sin(t * 15) * .08;
}
const put = (k: Kin | 'pigsy', x: number, z: number, mood: Mood = '', r = 0): void => { people[k] = { x, z, r, mood }; };
const show = (k: Thing, x: number, z: number, r = 0, y = 0): void => { goods.set(k, { x, z, r, y }); };
/** Empties the square. */
const settle = (): void => { packUp(); };
const place = (x: number, z: number): void => { Object.assign(me, { x, z, r: Math.PI, goal: null }); };
const craft: Craft = { later, settle, place, host: () => put('pigsy', -.8, .1, '', .2) };
const teach = shared.teach.bind(null, craft), impostor = shared.impostor.bind(null, craft), guess = shared.guess.bind(null, craft), lies = shared.lies.bind(null, craft), naming = shared.naming.bind(null, craft), order = errands.bind(null, craft);
const byEar = shared.byEar.bind(null, craft);

// ---- The steps ------------------------------------------------------------------------------------------------------
/** saved: the stacks of ten coins on the stall when the step starts. earns: how many it adds when it is solved. */
interface Part { id: string; step: Step; saved: number; earns?: number; begin?: Partial<Market> }
const parts: Part[] = [], byId = new Map<string, Part>();

function add(p: Part): void {
  const { enter, onSolved } = p.step;
  p.step.enter = () => {
    waiting = []; carded = false; settle(); goal = { ...EVENING, saved: p.saved, ...p.begin };
    if (!inside || restoring) { inside = true; now = { ...goal }; showPlace(market()); standAt(0, 6.4, Math.PI); }
    restoring = false;
    save.at.market = p.id; save.at.here = 'market'; store();
    enter?.();
  };
  p.step.onSolved = () => { onSolved?.(); if (p.earns) later(.4, () => { goal.saved = p.saved + p.earns!; burst(.7, 1.6, -7, 40, GOLD); }); };
  parts.push(p); byId.set(p.id, p);
}

let goHome: () => void = () => {};
/** What happens when the player leaves the Night Market. */
export function onLeaveMarket(f: () => void): void { goHome = f; }
function leave(): void { inside = false; packUp(); bar.visible = false; save.at.here = 'square'; store(); goHome(); }
const homeButton: Step['buttons'] = () => [{ text: V('Nghỉ, về làng', 'Rest, back to the village'), key: 'N', press: leave }];

/** Someone at a spot, or a thing there: what stands under a sign. */
const one = (k: Kin, mood: Mood = '', r = 0) => (x: number, z: number): void => put(k, x, z, mood, r);
const thing = (k: Thing) => (x: number, z: number): void => show(k, x, z);
/** Behind a table full of buns, with a hand in the air: a seller. With a coin in the hand: a buyer. */
const seller = (k: Kin) => (x: number, z: number): void => { put(k, x, z - .55, 'wave'); show('buns6', x, z + .25); }, buyer = (k: Kin) => (x: number, z: number): void => put(k, x, z, 'pay');
/** Good and bad news of an order Pigsy carries out in the middle of the square. */
const MID = { x: 0, z: .2 };
const poof = (cols = GOLD): void => { burst(MID.x, 1.6, MID.z, 44, cols, 6); };

function build(): void {
  // ---- Chapter 1: before midnight --------------------------------------------------------------------------------------
  const TABLE = { 茶: 'tea', 包子: 'buns5', 鸡蛋: 'eggs5' } as const;
  add({ id: 'm_intro', saved: 0, step: { who: 'sandy', say: V('Con đò qua sông giá một trăm đồng, mà túi cả bọn chỉ có... một cái cúc áo. Đêm nay chợ mở, mình bán hàng kiếm tiền đi đò!', 'The ferry across the river costs one hundred coins, and all we have is... a button. The market is open tonight: let us run a stall and earn it!'), next: 'm_teach1', read: true, buttons: homeButton } });
  add({ id: 'm_teach1', saved: 0, step: teach({
    who: 'pigsy', next: 'm_signs1',
    list: [
      { ch: '吃', word: '吃', say: V('“Quan trọng nhất trước!” Viết theo nét mờ, xem Bát Giới làm gì.', '“First things first!” Write over the faint strokes and see what Pigsy does.'), does: () => { put('pigsy', 0, -2, 'eat'); burst(0, 1.6, -2, 24, GOLD); sfx.bite(); } },
      { ch: '茶', word: '茶', say: V('Lá ở trên, cây ở dưới, một người ở giữa. Viết đi, thứ gì sẽ hiện ra?', 'Leaves above, a tree below, a person between. Write it: what will appear?'), does: () => { settle(); show('tea', 0, -2.2); burst(0, 1.4, -2.2, 24, GOLD); } },
      { ch: '包', word: '包子', say: V('Thứ gì đó được bọc kín bên trong. Viết xem!', 'Something wrapped up tight. Write it!'), does: () => { settle(); show('buns5', 0, -2.2); burst(0, 1.4, -2.2, 24, GOLD); } },
      { ch: '鸡', word: '鸡蛋', only: PARTS.鸡, say: V('Viết con chim bên phải. Nó đẻ ra cái gì?', 'Write the bird on the right. What did it lay?'), does: () => { settle(); show('eggs5', 0, -2.2); burst(0, 1.4, -2.2, 24, GOLD); } },
    ],
    after: V('吃 là ăn. Hàng tối nay có 茶 trà, 包子 bánh bao và 鸡蛋 trứng gà.', '吃 is to eat. Tonight we sell 茶 tea, 包子 buns and 鸡蛋 eggs.'),
  }) });
  const TEA = V('Sa Tăng rót một chén: “Trà mà!” Biển 茶 đúng rồi.', 'Sandy pours a cup: “It IS tea!” 茶 is right.'), BUNS = V('Mở vung ra, khói bay nghi ngút: bánh bao thật! Biển 包子 đúng rồi.', 'Steam rises from the tray: real buns! 包子 is right.'), EGGS = V('Cộc cộc! Vỏ trứng cứng đanh. Biển 鸡蛋 đúng rồi.', 'Knock, knock! A hard shell. 鸡蛋 is right.');
  add({ id: 'm_signs1', saved: 0, earns: 1, step: impostor({
    who: 'sandy', words: ['茶', '包子', '鸡蛋'], next: 'm_guess', say: V('Treo biển lên quầy thôi! Nhưng Quỷ Nuốt Chữ đã tráo một tấm. Tấm nào không khớp với món ở dưới? Đi tới đó!', 'Up go the signs! But the Word-Eater swapped one. Which sign does not fit the goods under it? Walk there!'),
    after: V('Biển đúng, khách bắt đầu ghé. Mười đồng đầu tiên!', 'The signs are right, and the first guests stop by. Our first ten coins!'),
    rounds: [
      { said: V('Đúng, đó là trứng gà: 鸡蛋. Có 鸟, con chim! Lượt nữa.', 'Yes, those are eggs: 鸡蛋. There is a bird 鸟 in it! Once more.'), stands: [{ hz: '茶', under: thing(TABLE.茶), no: TEA }, { hz: '包子', under: thing(TABLE.鸡蛋), lies: true, truth: '鸡蛋' }, { hz: '包子', under: thing(TABLE.包子), no: BUNS }] },
      { said: V('', ''), stands: [{ hz: '茶', under: thing(TABLE.包子), lies: true, truth: '包子' }, { hz: '鸡蛋', under: thing(TABLE.鸡蛋), no: EGGS }, { hz: '茶', under: thing(TABLE.茶), no: TEA }] },
    ],
  }) });
  add({ id: 'm_guess', saved: 1, step: guess({
    who: 'tripitaka', next: 'm_order1', after: V('好 tốt + 吃 ăn = 好吃: ăn ngon! Ghép hai chữ đã biết là có từ mới.', '好 good + 吃 to eat = 好吃: tasty! Two words you know make a new one.'),
    list: [{ word: '好吃', said: V('', ''), say: V('Khách viết lời khen lên biển: 好 là tốt, 吃 là ăn. Chưa ai dạy từ này. Ai là người viết? Đoán thử, sai cũng không sao!', 'A guest left a note: 好 is good, 吃 is to eat. Nobody taught you this word. Who wrote it? Take a guess, a wrong one costs nothing!'), spots: [
      { put: one('ge', 'eat'), button: V('Người đang ăn bánh', 'The one eating a bun') },
      { put: (x, z) => { put('mei', x, z - .3, 'sad'); show('raw', x, z + .55); }, button: V('Cô bé cạnh quả trứng vỡ', 'The girl by the broken egg'), no: V('Cô bé nhăn mặt: “Eo ơi, trứng sống!” Thế này đâu có 好.', 'She pulls a face: “Yuck, raw egg!” That is not 好 at all.') },
      { put: one('ba', 'nap'), button: V('Người đang ngủ', 'The one asleep'), no: V('Khò khò... Ông ấy đã 吃 miếng nào đâu!', 'Zzz... He has not had a bite to 吃 yet!') } ] }],
  }) });
  const GOT: Record<string, Both> = { 茶: V('trà', 'tea'), 包子: V('bánh bao', 'a bun'), 鸡蛋: V('trứng', 'an egg') };
  const feed = (got: string[], right: boolean): void => {
    settle(); const [verb, what] = got, ok = right || (verb === '喝') === (what === '茶');
    put('pigsy', MID.x, MID.z, ok ? verb === '喝' ? 'drink' : 'eat' : 'sad'); show(what === '茶' ? 'tea' : what === '包子' ? 'buns5' : 'eggs5', 2.3, -.4);
    if (!ok && what === '鸡蛋') show('raw', -1.5, .7);
    if (ok) { sfx.bite(); poof(); } else { sfx.thud(); poof(GREY); }
  };
  const eatGag = (want: Both) => ([verb, what]: string[]): Both => {
    if (verb === '喝' && what === '包子') return V('Bát Giới cắm ống hút vào bánh bao và hút... hút... mặt tím ngắt! 喝 là uống.', 'Pigsy sticks a straw in a bun and sucks... and sucks... and turns purple! 喝 is to drink.');
    if (verb === '喝') return V('Ực! Hắn nuốt chửng quả trứng sống, cả vỏ. 喝 là uống mà!', 'Gulp! He drinks the egg raw, shell and all. 喝 is to drink!');
    if (what === '茶') return V('Rộp rộp! Hắn nhai cả lá trà lẫn cái chén. 吃 là ăn, còn trà thì phải uống!', 'Crunch! He chews the leaves and the cup as well. 吃 is to eat, but tea is for drinking!');
    return V(`Hắn nuốt ${GOT[what].vi} trong một miếng rồi lại chìa tay: “Nhưng ta cần ${want.vi} cơ!”`, `He swallows ${GOT[what].en} in one bite and holds out his hand: “But I need ${want.en}!”`);
  };
  const FOOD = [['吃', '喝'], ['茶', '包子', '鸡蛋']];
  add({ id: 'm_order1', saved: 1, step: order({
    who: 'pigsy', words: ['吃', '茶', '包子', '鸡蛋'], next: 'm_teach2', after: V('Ăn no uống đủ, giờ Bát Giới mới chịu làm việc.', 'Well fed at last, Pigsy is ready to work.'),
    rounds: [
      { slots: FOOD, want: ['吃', '包子'], line: lineOf('eat_buns'), does: feed, gag: eatGag(V('bánh bao', 'a bun')), say: V('“Đói quá, không làm nổi! Bảo ta ăn bánh bao đi!” Bạn bảo gì, hắn làm đúng nấy. Chọn từng chữ một.', '“Too hungry to work! Tell me to eat a bun!” He does exactly what you say. Choose one word at a time.'), said: V('Nhoàm! Cái bánh biến mất. Lệnh tiếp theo.', 'Chomp! The bun is gone. Next order.') },
      { slots: FOOD, want: ['喝', '茶'], line: lineOf('drink_tea'), does: feed, gag: eatGag(V('trà', 'tea')), say: V('“Nghẹn rồi! Cho ta uống trà!”', '“It is stuck in my throat! Let me drink tea!”'), said: V('Ực! Hắn thở phào. Lệnh cuối.', 'Gulp! What a relief. Last order.') },
      { slots: FOOD, want: ['吃', '鸡蛋'], line: lineOf('eat_egg'), does: feed, gag: eatGag(V('trứng gà', 'an egg')), say: V('“Một món nữa thôi! Bảo ta ăn trứng gà!”', '“Just one more thing! Tell me to eat an egg!”') },
    ],
  }) });
  add({ id: 'm_teach2', saved: 1, step: teach({
    who: 'wukong', next: 'm_lie1',
    list: [
      { ch: '买', word: '买', say: V('Hai chữ này trông như anh em sinh đôi. Viết chữ thứ nhất, xem đồng tiền đi đâu.', 'These two look like twins. Write the first and see where the coin goes.'), does: () => { put('jie', -1, -1.6, 'pay', .9); show('buns6', 1, -2.2); burst(-.4, 1.4, -1.6, 24, GOLD); } },
      { ch: '卖', word: '卖', only: [0, 1], say: V('Chữ thứ hai chỉ khác cái mũ 十 trên đầu. Viết nó! Giờ ai cầm bánh?', 'The second one only adds a hat, 十. Write it! Who has the buns now?'), does: () => { settle(); seller('ba')(0, -2.2); burst(0, 1.6, -2.2, 24, GOLD); } },
    ],
    after: V('买 là mua, giọng xuống thấp. 卖 là bán, giọng rơi từ trên cao. Nghe lại xem!', '买 is to buy, and dips low. 卖 is to sell, and falls from high. Hear them again!'),
  }) });
  add({ id: 'm_lie1', saved: 1, earns: 1, step: lies({
    words: ['买', '卖', '好吃'], next: 'm_ink', say: V('Bát Giới rao hàng. Nhìn hắn, rồi nghe hắn nói. Khớp thì tới 对, không khớp thì tới 不对.', 'Pigsy shouts his wares. Look at him, then hear what he says. If it fits, walk to 对. If not, walk to 不对.'),
    after: V('Tay cầm tiền là 买, tay chìa hàng là 卖. Hết lừa được bạn!', 'A coin in the hand is 买, goods in front is 卖. No fooling you!'),
    rounds: [
      { line: lineOf('i_sell_buns'), honest: true, words: ['卖'], no: V('Hắn vỗ lên khay bánh: “Ta đang bán thật mà!” Giọng rơi xuống: 卖, bán.', 'He pats his tray: “I AM selling!” The voice falls: 卖, to sell.'), scene: () => { put('pigsy', 0, -.5, 'wave'); show('buns6', 0, .5); } },
      { line: lineOf('i_buy_buns'), honest: false, words: ['买'], no: V('Hắn lục túi: rỗng không! Có tiền đâu mà mua. Giọng xuống thấp: 买, mua.', 'He turns out his pockets: empty! Buying, with what? The voice dips low: 买, to buy.'), scene: () => { put('pigsy', 0, -.5, 'wave'); show('buns6', 0, .5); } },
      { line: lineOf('buns_good'), honest: true, words: ['好吃'], no: V('Hắn liếm mép: “Ngon thật mà!” 好吃 là ngon.', 'He licks his lips: “It really is tasty!” 好吃 is tasty.'), scene: () => put('pigsy', 0, .2, 'eat') },
      { line: lineOf('i_buy_eggs'), honest: true, words: ['买'], no: V('Hắn giơ đồng tiền ra: “Tiền đây, ta mua!” Giọng xuống thấp: 买, mua.', 'He holds out his coin: “Here, I am buying!” The voice dips low: 买, to buy.'), scene: () => { put('pigsy', -1.05, .2, 'pay', 1.1); show('eggs6', 1.1, .2); } },
      { line: lineOf('i_sell_eggs'), honest: false, words: ['卖'], no: V('Đồng tiền vẫn nằm trong tay hắn: hắn đang mua! 卖, giọng rơi xuống, là bán.', 'The coin is still in his hand: he is buying! 卖, with a falling voice, is to sell.'), scene: () => { put('pigsy', -1.05, .2, 'pay', 1.1); show('eggs6', 1.1, .2); } },
    ],
  }) });
  add({ id: 'm_ink', saved: 2, step: mend({
    who: 'tripitaka', fade: true, words: ['吃', '买', '卖'], next: 'm_teach3',
    holes: [{ hz: '吃', at: 0, caption: V('ăn', 'to eat') }, { hz: '买', at: 0, caption: V('mua', 'to buy') }, { hz: '卖', at: 0, caption: V('bán', 'to sell') }],
    say: i => [V('Sương đêm làm nhòe mực! Nhìn nhanh, rồi viết “ăn”: cái miệng trước.', 'The night mist washes the ink away! Look quickly, then write “to eat”: the mouth first.'), V('“Mua”: chữ không đội mũ.', '“To buy”: the one without a hat.'), V('“Bán”: chữ có cái mũ 十 trên đầu.', '“To sell”: the one with the hat 十.')][i],
    after: V('Ba tấm biển rõ như ban ngày.', 'Three signs, as clear as day.'),
  }) });
  add({ id: 'm_teach3', saved: 2, step: teach({
    who: 'sandy', next: 'm_rush1',
    list: [
      { ch: '个', word: '个', say: V('Khách hay hỏi “mấy cái”. Viết chữ dùng để đếm đồ vật này.', 'Guests ask for “so many of them”. Write the word that counts things.'), does: () => { show('buns1', 0, -2.2); burst(0, 1.4, -2.2, 20, GOLD); } },
      { ch: '两', word: '两', say: V('Bao nhiêu cái? Viết rồi đếm nhé!', 'How many? Write it and count!'), does: () => { settle(); show('buns2', 0, -2.2); burst(0, 1.4, -2.2, 20, GOLD); } },
      { ch: '五', word: '五', say: V('Còn chữ này? Đếm nào.', 'And this one? Count them.'), does: () => { settle(); show('buns5', 0, -2.2); burst(0, 1.4, -2.2, 20, GOLD); } },
      { ch: '六', word: '六', say: V('Thêm một cái nữa!', 'One more!'), does: () => { settle(); show('buns6', 0, -2.2); burst(0, 1.4, -2.2, 20, GOLD); } },
    ],
    after: V('Đếm đồ vật thì thêm 个: 五个, 六个. Hai cái thì nói 两个, không nói 二个!', 'To count things, add 个: 五个, 六个. Two of them is 两个, never 二个!'),
  }) });
  const RUSH: Focus = { x: 0, y: 1.6, z: -.6, d: 12.4, yaw: 0, pitch: .36, tall: { y: 1, d: 19 } }, FROM: [number, number] = [0, 4.9];
  const spots = (list: [string, Both, Thing][]): Record<string, Spot> => Object.fromEntries(list.map(([id, button], i) => [id, { x: COUNTERS[i], z: COUNTER_Z + .2, button }]));
  const lay = (list: Thing[]) => (): void => { list.forEach((k, i) => show(k, COUNTERS[i], COUNTER_Z - .5)); calm(); };
  const CROWD: Kin[] = ['ma', 'ba', 'jie', 'ge'], calm = (): void => CROWD.forEach((k, i) => put(k, GUESTS[i][0], GUESTS[i][1], '', -GUESTS[i][0] * .06));
  const glad = (who: number) => (): void => put(CROWD[who], GUESTS[who][0], GUESTS[who][1], 'cheer');
  let bites = 0;
  /** Nobody looks: Pigsy helps himself. */
  const munch = (): void => { bites++; put('pigsy', -5.6, -1, 'eat', 1); sfx.bite(); };
  const closing = (n: number, text: Both): Both => { const s = onTime(n, text); return bites ? V(`${s.vi} Trong lúc chờ, Bát Giới ăn vụng ${bites} cái bánh.`, `${s.en} Meanwhile Pigsy ate ${bites} ${bites > 1 ? 'buns' : 'bun'} from the stock.`) : s; };
  const answer = (got: Record<string, Both>, want: Both) => (id: string): Both => V(`${got[id].vi} ${want.vi}`, `${got[id].en} ${want.en}`);
  const serve = (got: Record<string, Both>) => (who: number, line: string, need: string, words: string[], want: Both): Heard => ({ line: lineOf(line), need, words, who, wrong: answer(got, want), win: glad(who) });
  const S1: [string, Both, Thing][] = [['two', V('Đưa hai cái bánh', 'Give two buns'), 'buns2'], ['five', V('Đưa năm cái bánh', 'Give five buns'), 'buns5'], ['six', V('Đưa sáu quả trứng', 'Give six eggs'), 'eggs6'], ['tea', V('Đưa trà', 'Give tea'), 'tea']];
  add({ id: 'm_rush1', saved: 2, earns: 1, step: byEar({
    who: 'wukong', kind: 'T7', words: ['两', '个', '五', '六', '茶', '包子', '鸡蛋'], from: FROM, next: 'm_signs2', watch: RUSH, folk: GUESTS, spots: spots(S1), calm, onLate: munch, enter: () => { bites = 0; lay(S1.map(s => s[2]))(); },
    say: V('Khách tới! Nghe người dưới mũi tên, rồi tới đúng món. Để khách đợi lâu là Bát Giới ăn vụng đấy!', 'Guests! Listen to the one under the arrow and walk to the right goods. Keep them waiting, and Pigsy nibbles at the stock!'),
    after: () => closing(5, V('Hết đợt khách đầu!', 'The first rush is over!')),
    rounds: () => {
      const s = serve({ two: V('Khách nhìn hai cái bánh lăn lóc trên đĩa.', 'The guest stares at two lonely buns.'), five: V('Năm cái bánh chất cao che cả mặt khách.', 'Five buns pile up over the guest’s nose.'), six: V('Sáu quả trứng lăn tứ tung!', 'Six eggs roll all over the place!'), tea: V('Trà nóng đổ lên giày khách.', 'Hot tea on the guest’s shoes.') });
      return [
        s(1, 'order_5buns', 'five', ['五', '个', '包子'], V('Khách cần 五个包子: năm cái bánh bao.', 'They want 五个包子: five buns.')), s(2, 'order_drink_tea', 'tea', ['茶'], V('Khách muốn 喝茶, uống trà.', 'They want 喝茶, to drink tea.')),
        s(0, 'order_2buns', 'two', ['两', '个', '包子'], V('Khách cần 两个: hai cái.', 'They want 两个: two of them.')), s(3, 'order_6eggs', 'six', ['六', '个', '鸡蛋'], V('Khách cần 六个鸡蛋: sáu quả trứng.', 'They want 六个鸡蛋: six eggs.')),
        s(1, 'buy_2buns', 'two', ['两', '个', '包子'], V('Khách mua 两个包子: hai cái bánh.', 'They buy 两个包子: two buns.')),
      ];
    },
  }) });
  add({ id: 'm_signs2', saved: 3, earns: 1, step: impostor({
    who: 'sandy', words: ['吃', '买', '卖', '两', '五', '六'], next: 'm_name', say: V('Quỷ lại tráo biển! Lần này nhìn xem người ta đang làm gì. Biển nào sai?', 'The signs were swapped again! This time, look at what people are doing. Which sign is wrong?'),
    after: V('Đếm chuẩn như ông chủ thật sự!', 'You count like a real shopkeeper!'),
    rounds: [
      { said: V('Đúng! Người đó bán hàng: 卖, có mũ. Giờ thì đếm nhé!', 'Right! That one sells: 卖, with the hat. Now count!'), stands: [{ hz: '吃', under: one('ge', 'eat'), no: V('Miệng đầy bánh, cậu ấy chỉ vào 口 trong biển: ăn, đúng quá!', 'With a full mouth he points at 口 in the sign: eating, how true!') }, { hz: '买', under: seller('ba'), lies: true, truth: '卖' }, { hz: '买', under: buyer('jie'), no: V('Cô ấy giơ đồng tiền: “Tôi mua mà!” 买, không có mũ.', 'She shows her coin: “I AM buying!” 买, without a hat.') }] },
      { said: V('', ''), stands: [{ hz: '两个', under: thing('buns2'), no: V('Một, hai. Hai cái thật: 两个.', 'One, two. Two it is: 两个.') }, { hz: '五个', under: thing('buns6'), lies: true, truth: '六个' }, { hz: '五个', under: thing('eggs5'), no: V('Đếm đủ năm quả: 五个 đúng rồi.', 'Count them, five: 五个 is right.') }] },
    ],
  }) });
  const thingOf = (word: string, k: Thing): Named => ({ word, put: thing(k) });
  add({ id: 'm_name', saved: 4, step: naming({
    who: 'tripitaka', next: 'm_order2', only: { 鸡: PARTS.鸡, 蛋: PARTS.蛋 }, things: [thingOf('茶', 'tea'), thingOf('包子', 'buns5'), thingOf('鸡蛋', 'eggs5')],
    say: i => [V('Gió thổi bay hết biển rồi! Món này tên là gì? Viết từ trí nhớ.', 'The wind blew all the signs away! What is this called? Write it from memory.'), V('Còn món này? Hai chữ nhé.', 'And this? Two characters.'), V('Món cuối: viết con chim, rồi tới con sâu ở dưới chữ “trứng”.', 'The last one: write the bird, then the insect below in “egg”.')][i],
    after: V('Không cần nhìn biển, bạn vẫn gọi được tên từng món!', 'No signs, and you still know what everything is called!'),
  }) });
  /** Selling and buying as Pigsy understands it. */
  const trade = (got: string[], right: boolean): void => {
    settle(); const [verb, count, what] = got, n = ({ 两个: 2, 五个: 5, 六个: 6 } as Record<string, number>)[count] ?? 5;
    show(`${what === '包子' ? 'buns' : 'eggs'}${n}`, verb === '卖' ? 1.9 : -2.1, .1); put('pigsy', -.5, -.2, right ? 'cheer' : verb === '买' ? 'pay' : 'wave', .1);
    if (right) { put('ma', verb === '卖' ? 3.4 : 2.4, -.7, verb === '卖' ? 'cheer' : 'wave', -.4); poof(); return; }
    put('ma', 3.4, -.7, 'angry', -.5); if (verb === '买') show('stool', 2.2, .3); else if (count) show('stool', -2.3, .3); sfx.thud(); poof(GREY);
  };
  const tradeGag = (want: string[]) => (got: string[]): Both => {
    if (got[0] !== want[0]) return got[0] === '买' ? V('Hắn chạy ra MUA hàng của khách, và trả bằng chính cái ghế của bạn! 买 là mua, 卖 là bán.', 'He runs out and BUYS from the guest, and pays with your own stool! 买 is to buy, 卖 is to sell.') : V('Hắn đem BÁN hết trứng, bán luôn cả cái ghế bạn đang ngồi! 卖 là bán, 买 là mua.', 'He SELLS every last egg, and the stool you sit on too! 卖 is to sell, 买 is to buy.');
    if (got[2] !== want[2]) return got[2] === '包子' ? V('Hắn vác bánh bao tới, còn người ta đang chờ trứng! 包子 là bánh bao.', 'He brings buns, and they are waiting for eggs! 包子 is a bun.') : V('Trứng lăn khắp quầy, còn người ta đang chờ bánh! 鸡蛋 là trứng gà.', 'Eggs roll over the counter, and they are waiting for buns! 鸡蛋 is an egg.');
    return V(`Hắn đếm đúng ${got[1]} như bạn bảo, mà số đó sai rồi! Đếm lại xem.`, `He counts out ${got[1]}, just as you said, and that is the wrong number! Count again.`);
  };
  const TRADE = [['买', '卖'], ['两个', '五个', '六个'], ['包子', '鸡蛋']], deal = (want: string[], line: string, vi: string, en: string): Parameters<typeof order>[0]['rounds'][number] => ({ slots: TRADE, want, line: lineOf(line), does: trade, gag: tradeGag(want), say: V(vi, en) });
  add({ id: 'm_order2', saved: 4, earns: 1, step: order({
    who: 'pigsy', words: ['买', '卖', '两', '五', '六', '个'], next: 'm_mend', after: V('Mua đúng, bán đúng, và cái ghế vẫn còn nguyên!', 'Bought right, sold right, and we still have the stool!'),
    rounds: [
      deal(['卖', '两个', '包子'], 'sell_2buns', 'Một bà khách chìa tiền ra, muốn lấy hai cái bánh bao. Bảo Bát Giới làm gì?', 'A guest holds out her money for two buns. What should Pigsy do?'),
      deal(['买', '五个', '鸡蛋'], 'buy_5eggs', 'Hết trứng rồi! Bà hàng bên cạnh có trứng. Bảo Bát Giới đi lấy năm quả về, trả tiền đàng hoàng.', 'We ran out of eggs! The lady next door has some. Send Pigsy to get five, and to pay for them.'),
      deal(['卖', '六个', '鸡蛋'], 'sell_6eggs', 'Có khách chờ lấy sáu quả trứng. Bảo Bát Giới đi!', 'A guest is waiting for six eggs. Tell Pigsy!'),
    ],
  }) });
  add({ id: 'm_mend', saved: 5, step: mend({
    who: 'villager', words: ['好吃', '两', '个', '五', '六'], next: 'm_rest',
    holes: [{ hz: '好吃', at: [0, 1], caption: V('ngon', 'tasty') }, { hz: '两个包子', at: [0, 1], caption: V('hai cái bánh bao', 'two buns') }, { hz: '五个鸡蛋', at: 0, caption: V('năm quả trứng', 'five eggs') }, { hz: '六个包子', at: 0, caption: V('sáu cái bánh bao', 'six buns') }],
    say: i => [V('Chuột gặm bảng hàng! Tấm này khen “ngon”: tốt + ăn.', 'Mice chewed our boards! This one says “tasty”: good + to eat.'), V('“Hai cái”: nhớ chữ hai để đếm đồ vật, rồi tới chữ “cái”.', '“Two of them”: remember the two for counting, then the counting word.'), V('Tấm này thiếu số “năm”.', 'This one lost its “five”.'), V('Tấm này thiếu số “sáu”.', 'This one lost its “six”.')][i],
    after: V('Bảng hàng lành lặn. Đã được một nửa tiền đò!', 'The boards are whole again. Half of the ferry fare is saved!'),
  }) });
  add({ id: 'm_rest', saved: 5, step: {
    who: 'sandy', say: V('Năm chồng, mỗi chồng mười đồng: được một nửa rồi! Nửa đêm chợ mới đông. Nghỉ một chút, hoặc bán tiếp luôn.', 'Five stacks of ten coins: that is half! The real crowd comes at midnight. Take a rest, or keep selling.'),
    card: () => wonCard(CHAPTER1, g), read: true, next: 'k_intro', buttons: homeButton, enter: () => { place(0, 5); sfx.win(); },
  } });

  // ---- Chapter 2: midnight ------------------------------------------------------------------------------------------------
  const NIGHT: Partial<Market> = { day: -.7 }, two = (id: string, saved: number, step: Step, earns?: number): void => add({ id, saved, earns, step, begin: NIGHT });
  two('k_intro', 5, { who: 'pigsy', say: V('Tùng, tùng! Trống nửa đêm. Khách bắt đầu hỏi giá, mà cả bọn mới đếm tới sáu. Phải học nốt mấy con số!', 'Boom, boom! The midnight drum. Guests start asking for prices, and we can only count to six. Time to learn the rest!'), next: 'k_teach1', read: true, buttons: homeButton, enter: () => { calmAll(); } });
  const count = (k: Thing) => (): void => { settle(); show(k, 0, -2.2); burst(0, 1.5, -2.2, 24, GOLD); };
  two('k_teach1', 5, teach({
    who: 'sandy', next: 'k_hunt',
    list: [
      { ch: '七', word: '七', say: V('Viết theo nét mờ, rồi đếm đồng tiền.', 'Write over the faint strokes, then count the coins.'), does: count('coins7') },
      { ch: '八', word: '八', say: V('Hai nét tách ra hai bên. Bao nhiêu đồng?', 'Two strokes, moving apart. How many coins?'), does: count('coins8') },
      { ch: '九', word: '九', say: V('Một cánh tay gập lại. Đếm nào!', 'A bent arm. Count!'), does: count('coins9') },
      { ch: '百', word: '百', say: V('Còn chữ này... đếm từng đồng thì tới sáng!', 'And this one... counting them one by one would take till morning!'), does: count('coins100') },
    ],
    after: V('七 bảy, 八 tám, 九 chín. 百 là trăm: mười chồng, mỗi chồng mười đồng. Đúng bằng tiền đò!', '七 seven, 八 eight, 九 nine. 百 is a hundred: ten stacks of ten. That is the ferry fare!'),
  }));
  two('k_hunt', 5, {
    who: 'wukong', next: 'k_guess', at: () => me, watch: () => YARD, after: V('Đủ số rồi, giờ thì viết giá được!', 'All the numbers are back. Now we can write prices!'),
    ...hunt({
      chars: ['七', '八', '九', '百', '六'], seek: ['九', '七', '百', '八'], ring: { x: 0, z: .8, r: 4 },
      ask: ch => ({ 九: V('Tiếng trống làm mấy con số chạy tán loạn! Bắt số chín.', 'The drum scares the numbers, and they run! Catch nine.'), 七: V('Giờ bắt số bảy.', 'Now catch seven.'), 百: V('Bắt số một trăm, to nhất đám!', 'Catch the hundred, the biggest of them!'), 八: V('Còn số tám!', 'And eight!') })[ch]!,
      wrong: ch => ({ 七: V('Nó chìa ra bảy đồng: ta là 七, bảy!', 'It holds out seven coins: I am 七, seven!'), 八: V('Nó tách làm đôi rồi nhập lại: ta là 八, tám!', 'It splits in two and joins again: I am 八, eight!'), 九: V('Nó gập tay khoe cơ bắp: ta là 九, chín!', 'It bends its arm to show its muscles: I am 九, nine!'), 百: V('Nó ngã lăn ra vì mang nặng quá: ta là 百, một trăm!', 'It falls over, its load is so heavy: I am 百, a hundred!'), 六: V('Nó chui vào túp lều của nó: ta là 六, sáu!', 'It hides in its hut: I am 六, six!') })[ch]!,
      onCatch: ch => say(ch),
    }),
  });
  two('k_guess', 5, guess({
    who: 'tripitaka', next: 'k_teach2', after: V('多 nhiều + 少 ít: nhiều hay ít? 多少 là “bao nhiêu”!', '多 many + 少 few: many or few? 多少 is “how many” or “how much”!'),
    list: [{ word: '多少', said: V('', ''), say: V('Một câu hỏi chỉ có hai chữ: 多 là nhiều, 少 là ít. Chưa ai dạy từ này. Ai đang hỏi câu đó? Đoán thử, sai cũng không sao!', 'A question in two characters: 多 is many, 少 is few. Nobody taught you this word. Who is asking it? Take a guess, a wrong one costs nothing!'), spots: [
      { put: (x, z) => { put('jie', x - .75, z, 'pay', .8); show('buns5', x + .75, z - .5); }, button: V('Người cầm tiền, nhìn bánh', 'The one with a coin, looking at the buns') },
      { put: one('di', 'cheer'), button: V('Cậu bé đang nhảy', 'The boy who jumps about'), no: V('Cậu bé nhảy tưng tưng: “Vui quá!” Cậu ấy có hỏi gì đâu.', 'He bounces up and down: “So much fun!” He is not asking anything.') },
      { put: one('ba', 'nap'), button: V('Người đang ngủ', 'The one asleep'), no: V('Khò khò... Trong mơ ông ấy cũng không hỏi nhiều hay ít.', 'Zzz... Not even in his dream does he ask about many or few.') } ] }],
  }));
  two('k_teach2', 5, teach({
    who: 'tripitaka', next: 'k_lie',
    list: [
      { ch: '钱', word: '钱', only: PARTS.钱, say: V('Viết phần bên trái, 钅: kim loại. Thứ gì leng keng trong túi?', 'Write the left side, 钅: metal. What jingles in your pocket?'), does: count('coins5') },
      { ch: '块', word: '块', only: PARTS.块, say: V('Viết phần bên trái, 土: đất. Ngày xưa là một cục, giờ dùng để đếm tiền.', 'Write the left side, 土: earth. Once a lump, now it counts money.'), does: count('coins1') },
      { ch: '多', word: '多少', say: V('Chữ “nhiều”: hai miếng chồng lên nhau.', '“Many”: two pieces, one on the other.'), does: count('buns9') },
      { ch: '少', word: '多少', say: V('Chữ “ít”: 小 thêm một nét.', '“Few”: 小 with one more stroke.'), does: count('buns1') },
    ],
    after: V('多少钱？ là “bao nhiêu tiền?”. Trả lời: 五块, năm đồng.', '多少钱？ is “how much is it?”. The answer: 五块, five yuan.'),
  }));
  const priced = (what: Thing, coins: Thing) => (): void => { show(what, 1.35, -.9); show(coins, 1.25, .75, 0, -.25); };
  two('k_lie', 5, lies({
    words: ['七', '八', '九', '百', '块'], next: 'k_mend', say: V('Bát Giới đọc giá. Đếm đồng tiền trước món hàng, rồi nghe hắn nói. Khớp thì tới 对, sai thì tới 不对.', 'Pigsy reads out the prices. Count the coins in front of the goods, then listen. If it fits, walk to 对. If not, to 不对.'),
    after: V('Bạn đếm nhanh hơn hắn nói dối!', 'You count faster than he can fib!'),
    rounds: [
      { line: lineOf('buns_7'), honest: true, words: ['七', '块'], no: V('Hắn xếp từng đồng: năm và hai là bảy. 七块, hắn nói thật!', 'He lays them out: five and two is seven. 七块, it is true!'), scene: priced('buns5', 'coins7') },
      { line: lineOf('eggs_9'), honest: false, words: ['九', '八'], no: V('Đếm lại: năm và ba là tám, 八块. Hắn định bỏ túi một đồng!', 'Count again: five and three is eight, 八块. He wanted to pocket one coin!'), scene: priced('eggs5', 'coins8') },
      { line: lineOf('tea_8'), honest: true, words: ['八', '块'], no: V('Năm và ba là tám: 八块. Lần này đúng giá!', 'Five and three is eight: 八块. The right price this time!'), scene: priced('tea', 'coins8') },
      { line: lineOf('buns_100'), honest: false, words: ['百', '九'], no: V('Một trăm đồng một khay bánh? Khách xỉu mất! Trên bàn chỉ có chín đồng.', 'A hundred for a tray of buns? The guest would faint! There are only nine coins.'), scene: priced('buns5', 'coins9') },
      { line: lineOf('eggs_9'), honest: true, words: ['九', '块'], no: V('Năm và bốn là chín: 九块. Hắn nói thật đấy!', 'Five and four is nine: 九块. He is telling the truth!'), scene: priced('eggs5', 'coins9') },
    ],
  }), 1);
  two('k_mend', 6, mend({
    who: 'sandy', words: ['七', '八', '九', '百'], next: 'k_teach3',
    holes: [{ hz: '七块', at: 0, caption: V('7 đồng', '7 yuan') }, { hz: '八块', at: 0, caption: V('8 đồng', '8 yuan') }, { hz: '九块', at: 0, caption: V('9 đồng', '9 yuan') }, { hz: '一百块', at: 1, caption: V('100 đồng', '100 yuan'), line: lineOf('kuai_100') }].map((h, i) => i < 3 ? { ...h, line: lineOf(`kuai_${i + 7}`) } : h),
    say: i => [V('Bảng giá bị gặm mất số! Tấm này là bảy đồng.', 'The numbers were bitten off the price tags! This one is seven yuan.'), V('Tấm này tám đồng.', 'This one is eight yuan.'), V('Tấm này chín đồng.', 'This one is nine yuan.'), V('Còn đây là vé đò: một trăm đồng.', 'And this is the ferry ticket: one hundred yuan.')][i],
    after: V('Giá nào ra giá nấy!', 'Every price in its place!'),
  }), 1);
  two('k_teach3', 7, teach({
    who: 'pigsy', next: 'k_signs',
    list: [
      { ch: '太', word: '太', say: V('大 là to. Thêm một chấm nữa thì sao? Viết xem!', '大 is big. What does one more dot do? Write it!'), does: () => { settle(); show('buns40', 0, -2.4); put('pigsy', -1.9, -2, 'cheer', .5); burst(0, 2, -2.4, 40, GOLD); } },
      { ch: '贵', word: '贵', only: PARTS.贵, say: V('Viết phần dưới, 贝: vỏ sò, tiền ngày xưa. Món này tốn nhiều hay ít?', 'Write the lower part, 贝: a shell, the money of old. Does this cost much or little?'), does: () => { settle(); show('gold', -.9, -2.4); show('coins100', 1.3, -2.2); burst(0, 1.6, -2.4, 30, GOLD); } },
      { ch: '便', word: '便宜', only: PARTS.便, say: V('Viết người 亻 đi mua hàng.', 'Write the person 亻 who goes shopping.'), does: () => { settle(); show('broken', -.9, -2.4); show('coins1', 1.1, -2.2); burst(0, 1.4, -2.4, 24, GOLD); } },
      { ch: '宜', word: '便宜', only: PARTS.宜, say: V('Và cái mái 宀 của cửa hàng.', 'And the roof 宀 of the shop.'), does: () => { burst(0, 1.4, -2.4, 24, GOLD); } },
    ],
    after: V('贵 là đắt, 便宜 là rẻ, 太 là quá. 太贵了！ Đắt quá!', '贵 is expensive, 便宜 is cheap, 太 is too. 太贵了！ Too expensive!'),
  }));
  const dear = (x: number, z: number): void => { show('gold', x - .35, z - .5); show('coins100', x + .35, z + .75, 0, -.5); }, cheap = (x: number, z: number): void => { show('broken', x, z - .3); show('coins1', x, z + .85, 0, -.55); };
  const DEAR = V('Con lợn vàng nháy mắt: một trăm đồng, không bớt! 贵 đúng rồi.', 'The golden pig winks: one hundred, not a coin less! 贵 is right.'), CHEAP = V('Cái ghế gãy, một đồng, vẫn chẳng ai thèm mua. 便宜 là rẻ, đúng rồi.', 'A broken stool for one coin, and still nobody wants it. 便宜 is cheap, so it is right.'), CASH = V('Leng keng! Tiền thật: 钱 có kim loại 钅.', 'Jingle! Real money: 钱 has metal 钅.');
  two('k_signs', 7, impostor({
    who: 'sandy', words: ['贵', '便宜', '钱'], next: 'k_haggle', say: V('Quỷ gắn lại biển ở hàng đồ cũ. Nhìn món hàng và số tiền ở trước. Biển nào sai?', 'The Word-Eater mixed up the signs at the junk stall. Look at the goods and the coins in front. Which sign is wrong?'),
    after: V('Suýt nữa có người mua con lợn vàng với giá rẻ!', 'Someone nearly got a golden pig for next to nothing!'),
    rounds: [
      { said: V('Đúng! Một đồng thì 便宜, rẻ. Lượt nữa.', 'Right! One coin is 便宜, cheap. Once more.'), stands: [{ hz: '钱', under: thing('coins9'), no: CASH }, { hz: '贵', under: dear, no: DEAR }, { hz: '贵', under: cheap, lies: true, truth: '便宜' }] },
      { said: V('', ''), stands: [{ hz: '便宜', under: dear, lies: true, truth: '贵' }, { hz: '便宜', under: cheap, no: CHEAP }, { hz: '钱', under: thing('coins9'), no: CASH }] },
    ],
  }));
  const SAY = ['太贵了', '太便宜了', '太好吃了'];
  /** Haggling: the seller ba and his rope, or the guest ma who wants the whole stall. */
  const bargain = (selling: boolean) => (got: string[], right: boolean): void => {
    settle(); put('pigsy', -1.3, -.1, right ? 'cheer' : 'sad', .5); put(selling ? 'ma' : 'ba', 1.7, -.2, right ? selling ? 'pay' : 'cheer' : got[0] === '太好吃了' ? 'eat' : got[0] === '太便宜了' && !selling ? 'cheer' : 'angry', -.5);
    show(selling ? 'buns9' : 'rope', .3, -1.5); const coins = ({ 七块: 'coins7', 八块: 'coins8', 九块: 'coins9', 一百块: 'coins100' } as Record<string, Thing>)[got[1]]; if (coins) show(coins, .2, 1, 0, -.4);
    if (right) poof(); else { sfx.thud(); poof(GREY); }
  };
  two('k_haggle', 7, order({
    who: 'pigsy', words: ['太', '贵', '便宜', '八', '百', '块'], next: 'k_ink', after: V('Một trăm đồng cho cả quầy bánh! Bát Giới há hốc mồm.', 'A hundred for all our buns! Pigsy’s jaw drops.'),
    rounds: [
      { slots: [SAY, ['七块', '八块', '九块']], want: ['太贵了', '八块'], line: lineOf('haggle_8'), does: bargain(false), said: V('Ông hàng dây thở dài: “Thôi được, tám đồng!” Giờ tới lượt bạn bán.', 'The rope man sighs: “All right, eight!” Now it is your turn to sell.'),
        say: V('Cần dây buộc đò, mà ông hàng đòi chín đồng. Trong túi có đúng tám đồng. Dạy Bát Giới mặc cả: chê đắt trước, rồi ra giá tám đồng.', 'We need a rope for the ferry, and the man asks for nine. You have exactly eight coins. Teach Pigsy to haggle: say it is too expensive, then offer eight.'),
        gag: ([a, b]) => a === '太便宜了' ? V('Ông hàng dây sáng mắt: “Chê rẻ à? Vậy thì một trăm!” 便宜 là rẻ.', 'The rope man beams: “Too cheap? Then it is a hundred!” 便宜 is cheap.') : a === '太好吃了' ? V('Ông hàng dây nhìn cuộn dây... rồi cắn thử một miếng. 好吃 là ngon.', 'The rope man looks at the rope... and takes a bite. 好吃 is tasty.') : b === '九块' ? V('“Chín đồng? Thì đúng giá ta nói mà!” Và túi bạn chỉ có tám đồng.', '“Nine? That is what I said!” And you only have eight.') : V('Bảy đồng? Ông ấy khoanh tay quay đi. Bạn có tám đồng cơ mà.', 'Seven? He folds his arms and turns away. You do have eight.') },
      { slots: [SAY, ['七块', '九块', '一百块']], want: ['太便宜了', '一百块'], line: lineOf('haggle_100'), does: bargain(true),
        say: V('Bà khách này đòi mua hết sạch bánh với giá chín đồng! Dạy Bát Giới chê rẻ, rồi đòi một trăm đồng.', 'This guest wants every bun we have for nine coins! Teach Pigsy to say it is too cheap, then to ask for a hundred.'),
        gag: ([a]) => a === '太贵了' ? V('Bà khách gật gù: “Đúng, đắt quá! Vậy năm đồng nhé.” 贵 là đắt: ta đang bán cơ mà!', 'The guest nods: “Yes, too expensive! Five, then.” 贵 is expensive, and we are the ones selling!') : a === '太好吃了' ? V('Bát Giới khen bánh ngon, rồi ăn luôn. 好吃 là ngon.', 'Pigsy praises the buns, and eats them. 好吃 is tasty.') : V('Bà khách cười tít mắt, vội trả tiền rồi ôm hết bánh! Ta cần một trăm: 百.', 'The guest grins, pays at once and grabs all the buns! We need a hundred: 百.') },
    ],
  }), 1);
  two('k_ink', 8, mend({
    who: 'tripitaka', fade: true, words: ['太', '贵', '便宜'], only: { 贵: PARTS.贵, 便: PARTS.便, 宜: PARTS.宜 }, next: 'k_rush',
    holes: [{ hz: '太', at: 0, caption: V('quá', 'too') }, { hz: '贵', at: 0, caption: V('đắt', 'expensive') }, { hz: '便宜', at: [0, 1], caption: V('rẻ', 'cheap') }],
    say: i => [V('Mực trên biển giảm giá sắp bay mất! Nhìn nhanh, rồi viết “quá”: to, và to hơn nữa.', 'The ink on our sale signs is about to go! Look quickly, then write “too”: big, and bigger still.'), V('“Đắt”: viết phần dưới, vỏ sò.', '“Expensive”: write the lower part, the shell.'), V('“Rẻ”: một người, rồi một mái nhà.', '“Cheap”: a person, then a roof.')][i],
    after: V('Đắt hay rẻ, giờ bạn viết được cả rồi.', 'Expensive or cheap, now you can write both.'),
  }));
  const S2: [string, Both, Thing][] = [['price', V('Chỉ bảng giá', 'Show the price board'), 'price'], ['seven', V('Đưa bảy cái bánh', 'Give seven buns'), 'buns7'], ['nine', V('Đưa chín quả trứng', 'Give nine eggs'), 'eggs9'], ['sale', V('Cắt giá', 'Cut the price'), 'sale']];
  two('k_rush', 8, byEar({
    who: 'wukong', kind: 'T7', words: ['七', '九', '多少', '钱', '太', '贵', '便宜'], from: FROM, next: 'k_fare', watch: RUSH, folk: GUESTS, spots: spots(S2), calm, onLate: munch, enter: () => { bites = 0; lay(S2.map(s => s[2]))(); },
    say: V('Nửa đêm, cả làng đổ ra chợ! Có bảng giá, bánh, trứng, và cái kéo để cắt giá. Chỉ dùng tai thôi!', 'Midnight, and the whole village is here! There is the price board, buns, eggs, and scissors to cut a price. Use nothing but your ears!'),
    after: () => closing(7, V('Bán sạch cả quầy!', 'Everything is sold!')),
    rounds: () => {
      const s = serve({ price: V('Khách gãi đầu nhìn bảng giá.', 'The guest scratches their head at the price board.'), seven: V('Bảy cái bánh nhét vào tay khách, rơi mất ba.', 'Seven buns land in the guest’s arms, and three on the floor.'), nine: V('Chín quả trứng... bốp! Còn tám.', 'Nine eggs... crack! Eight.'), sale: V('Xoẹt! Bạn cắt nhầm vạt áo của khách.', 'Snip! You cut the guest’s sleeve.') });
      const ask = V('Khách hỏi 多少钱: bao nhiêu tiền?', 'They ask 多少钱: how much is it?'), dearer = V('Khách kêu 太贵了: đắt quá, bớt đi!', 'They cry 太贵了: too expensive, make it less!');
      return [
        s(1, 'how_much', 'price', ['多少', '钱'], ask), s(3, 'order_7buns', 'seven', ['七'], V('Khách cần 七个: bảy cái.', 'They want 七个: seven of them.')), s(0, 'too_dear', 'sale', ['太', '贵'], dearer),
        s(2, 'order_9eggs', 'nine', ['九'], V('Khách cần 九个鸡蛋: chín quả trứng.', 'They want 九个鸡蛋: nine eggs.')), s(1, 'want_cheap', 'sale', ['便宜'], V('Khách muốn 便宜的: thứ rẻ!', 'They want 便宜的: a cheap one!')), s(3, 'how_much', 'price', ['多少', '钱'], ask), s(0, 'order_7buns', 'seven', ['七'], V('Khách cần 七个: bảy cái.', 'They want 七个: seven of them.')),
      ];
    },
  }), 1);
  two('k_fare', 9, mend({
    who: 'villager', words: ['多少', '钱', '块'], only: { 钱: PARTS.钱, 块: PARTS.块 }, next: 'k_end',
    holes: [{ hz: '多少钱', at: [0, 1, 2], caption: V('Bao nhiêu tiền?', 'How much is it?'), line: lineOf('how_much') }, { hz: '一百块', at: 2, caption: V('một trăm đồng', 'one hundred yuan'), line: lineOf('kuai_100') }],
    say: i => i ? V('Ông lái đò viết giá, mà thiếu chữ cuối. Viết cho đủ!', 'The ferryman writes the price, but the last character is missing. Complete it!') : V('Hỏi ông lái đò bằng chữ nhé, ông ấy nặng tai. “Bao nhiêu tiền?”: nhiều, ít, tiền.', 'The ferryman is hard of hearing, so ask him in writing. “How much is it?”: many, few, money.'),
    after: V('Một trăm đồng, không thừa không thiếu. Lên đò thôi!', 'One hundred, not a coin more or less. All aboard!'),
  }), 1);
  two('k_end', 10, {
    who: 'sandy', say: V('Mười chồng, mỗi chồng mười đồng: 一百块! Hai mươi mốt chữ theo ta qua sông. Mai quay lại nhé: cổng làng sẽ hỏi thăm chúng!', 'Ten stacks of ten coins: 一百块! Twenty-one words cross the river with us. Come back tomorrow: the village gate will ask after them!'),
    card: () => wonCard([...CHAPTER1, ...CHAPTER2], g), read: true, enter: () => { place(0, 5); CROWD.forEach((k, i) => put(k, GUESTS[i][0], GUESTS[i][1], 'cheer')); goal.sail = 1; sfx.win(); },
    buttons: () => [{ text: V('Về làng', 'Back to the village'), key: 'Enter', press: () => { save.at.market = 'done'; leave(); } }],
  });
  addSteps(Object.fromEntries(parts.map(p => [p.id, p.step])));
}
/** Everybody is out tonight. */
const calmAll = (): void => { (['ba', 'ma', 'ge', 'jie', 'di', 'mei'] as Kin[]).forEach((k, i) => put(k, (i - 2.5) * 1.8, -3.4, i % 2 ? '' : 'wave')); };

/** Goes in through door 四, to the step the player left. */
export function enterMarket(): void {
  if (!parts.length) build();
  setTitles({ place: V('Cửa 四: Chợ đêm', 'Door 四: Night Market') });
  setHere({ tick, draw });
  Object.assign(g, { won: [], clean: 0, asked: 0 });
  const id = save.at.market;
  restoring = true;
  to(id && byId.has(id) ? id : 'm_intro');
}
