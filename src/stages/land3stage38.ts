// The Panda's Second Shadow (design/stage-38-plan.md): Stage 38, in Land 3 (HSK 3).
// Chapter 38A calls the roll in the animal park. Chapter 38B follows the smaller shadow through the garden.
// Chapter 38C lets two pictures of one panda move, and finds the years between them.
import { say, sfx } from '../audio';
import { lineOf } from '../content/content';
import type { Both } from '../game/types';
import { PARTS, wonCard } from '../play/cards';
import { hour, onMeadow, place } from '../play/meadow/life';
import { tomorrow } from '../play/meadow/support';
import { later } from '../play/meadow/timers';
import { mend } from '../play/mend';
import { order as errands, type Errand } from '../play/order';
import { V, g, paint, q, save, solved, store, to, type Step, type Target } from '../play/play';
import { clearCloth, type Guest, type Thing } from '../world/picnic';
import { burst } from '../world/scene';
import { fresh, impostor, lies, poof, show, teach } from './feast';
import { counted, one, readTo, told } from './journey';
import { at, beside, readable } from './lost';
import { put, tell } from './picnic';
import { halves } from './school';
import { ROOM, shine, thing } from './shop';
import { FOUR, hearFour, type Call, type Row } from './stop';

/** 长 said zhǎng, to grow. The same character said cháng, long, is hsk2_0014: neither may earn for the other (Book.key). */
export const GROW = '长:hsk3_0464';
/** The new words of the three chapters (20 HSK 3 entries). */
export const PANDA_A = ['动物', '动物园', '大熊猫', '马', '牛', '羊', '养'];
export const PANDA_B = ['可爱', '草', '草地', '树', '公园', '园', '花园'];
export const PANDA_C = ['爬', '跳', GROW, '常见', '喜爱', '害怕'];

const KEEPER = V('Người trông thú', 'The keeper'), SOMEBODY = V('Giọng ai đó', 'Somebody’s voice');
const GOLD = [0xffc23a, 0xfff1cf, 0xff8a2a], GREY = [0x8f8aa8, 0xffffff];

/** At the animal park, by day. */
const park = (s: Step): Step => { const { enter } = s; return at('zoo')(Object.assign(s, { enter: () => { hour(.3); enter?.(); } })); };
const keeper = (x: number, z: number, more: Partial<Guest> = {}): void => put('ranger', x, z, more);
const panda = (x: number, z: number, more: Partial<Guest> = {}): void => put('panda', x, z, more);
/** Shows one thing alone while a character is taught. */
const alone = (what: Thing, size = 1.1) => (): void => { clearCloth(); show(what, 0, -2, size); shine(); };

/** Something to find out by trying, with no word at stake: only the right thing at the right time goes on, and every other answers in its own way. */
interface Trial { id: string; x: number; z?: number; /** How high its arrow hangs. */ y?: number; button: Both; /** Is this what helps now? */ right: () => boolean; act: () => Both | null }
const tryOut = (o: { next: string; line: string; label: Both; say: Both; after: Both; lay: () => void; start: () => void; /** Where Wukong stands at first, so that he hides nothing. */ from?: number; trials: Trial[] }): Step => ({
  who: 'villager', name: () => KEEPER, label: o.label, next: o.next, max: 4, apart: true, watch: () => FOUR, at: () => ({ x: 0, z: 1 }), line: lineOf(o.line), say: o.say, after: o.after,
  enter: () => { place(o.from ?? -1.6, 5.2); q.look = 0; o.start(); clearCloth(); o.lay(); },
  go: () => o.trials.map((t): Target => ({ x: t.x, z: t.z ?? 1.4, reach: .95, y: t.y ?? 3.6, id: t.id, button: t.button, poor: !t.right(), act: () => {
    const good = t.right(), told = t.act();
    if (!told) { clearCloth(); o.lay(); burst(t.x, 1.8, .4, 44, GOLD, 6); solved(lineOf(o.line)); return; }
    if (good) sfx.tap(); else sfx.thud(); burst(t.x, 1.6, .4, 18, good ? GOLD : GREY); clearCloth(); o.lay(); q.msg = told; paint();
  } })),
});

// ---- Chapter 38A: A roll call in hoofbeats -------------------------------------------------------------------------------------------------
const PENS: Row = {
  panda: one(0, 'pkpanda', 'Trắng đen, ôm cây tre: 大熊猫.', 'Black and white, with a stalk of bamboo: 大熊猫.', .95),
  zoo: one(1, 'pkzoo', 'Cổng vào có dấu chân thú trên biển: 动物园.', 'A gate with paw prints on its sign: 动物园.', .92),
  horse: one(2, 'pkhorse', 'Bờm đen, bốn móng: 马.', 'A black mane and four hooves: 马.', .95),
  beasts: one(3, 'pkbeasts', 'Một người ôm cả đàn thú vào lòng: 喜欢动物.', 'Somebody with an armful of animals: 喜欢动物.', .95),
};
const ROLL = {
  animal: V('Câu này là 我喜欢动物: mình thích ĐỘNG VẬT.', 'It says 我喜欢动物: I like ANIMALS.'), zoo: V('Câu này là 我们去动物园: chúng mình đi VƯỜN THÚ.', 'It says 我们去动物园: we are going to the ZOO.'),
  panda: V('Câu này là 我看到大熊猫了: mình thấy GẤU TRÚC rồi.', 'It says 我看到大熊猫了: I can see the PANDA.'), horse: V('Câu này là 这是我的马: đây là NGỰA của mình.', 'It says 这是我的马: this is my HORSE.'),
};
const PEN_CALLS: Call[] = [
  { need: 'zoo', words: ['动物园'], short: 'l3s38_zoo', full: 'l3s38_zoo_not', meant: ROLL.zoo },
  { need: 'horse', words: ['马'], short: 'l3s38_horse', full: 'l3s38_horse_not', meant: ROLL.horse },
  { need: 'beasts', words: ['动物'], short: 'l3s38_animal', full: 'l3s38_animal_not', meant: ROLL.animal },
  { need: 'panda', words: ['大熊猫'], short: 'l3s38_panda', full: 'l3s38_panda_not', meant: ROLL.panda },
];
const HERD: Row = {
  sheep: one(0, 'pksheep', 'Bộ lông xoăn trắng như mây: 羊.', 'A white coat as curly as a cloud: 羊.', .95),
  pig: one(1, 'pkpigframe', 'Đó là Bát Giới đứng trong khung. Không ai gọi tên hắn.', 'That is Pigsy in a frame. Nobody called him.', .95),
  raise: one(2, 'pkraise', 'Con mèo có nhà, có bát ăn: 养了一只猫.', 'A cat with a house and a bowl of its own: 养了一只猫.', .95),
  cow: one(3, 'pkcow', 'Có sừng, có đốm đen: 牛.', 'Horns, and black patches: 牛.', .95),
};
const HERD_CALLS: Call[] = [
  { need: 'raise', words: ['养'], short: 'l3s38_raise', full: 'l3s38_raise_not', meant: V('我养了一只猫: mình NUÔI một con mèo.', '我养了一只猫: I KEEP a cat.') },
  { need: 'cow', words: ['牛'], short: 'l3s38_cow', full: 'l3s38_cow_not', meant: V('那是牛: kia là con BÒ.', '那是牛: that is a COW.') },
  { need: 'sheep', words: ['羊'], short: 'l3s38_sheep', full: 'l3s38_sheep_not', meant: V('羊在吃东西: con CỪU đang ăn.', '羊在吃东西: the SHEEP is eating.') },
];

/** The roll: the boards from left to right, and how many animals already stand at theirs. */
const NAMES = ['sheep', 'horse', 'cow'] as const, BOARDS = { sheep: 'pknsheep', horse: 'pknhorse', cow: 'pkncow' } as const, BEASTS = { sheep: 'pksheep', horse: 'pkhorse', cow: 'pkcow' } as const, WAIT = { horse: -3, cow: 0, sheep: 3 } as const;
let here = 0;
const calls = (who: typeof NAMES[number], button: Both, wrong: Both): Trial => ({ id: who, x: WAIT[who], z: 1.9, y: 2.3, button, right: () => NAMES[here] === who, act: () => {
  if (NAMES.indexOf(who) < here) return V('Con này đã về đúng chỗ rồi. Tìm con kế tiếp nhé!', 'This one is already in its place. Look for the next!');
  if (NAMES[here] !== who) return wrong;
  here++; return here === 3 ? null : here === 1 ? V('羊: đúng tên rồi! Mũi tên nhảy sang bảng kế.', '羊: that is its name! The arrow hops to the next board.') : V('马: đúng tên rồi! Còn một con nữa.', '马: that is its name! One more to go.');
} });
const rollStep = (): Step => tryOut({
  next: 'l3s38a_teach2', line: 'l3s38_all_here', label: V('Dẫn thú về bảng tên', 'Lead the animals to their boards'),
  say: V('Mũi tên đỏ chỉ vào một bảng tên. Đọc bảng, rồi dẫn đúng con vật tới đó!', 'The red arrow points at a name board. Read it, and lead the right animal there!'),
  after: V('Đủ ba con! Khung cuối còn trống, và Bát Giới bước ngay vào.', 'All three are here! The last frame was empty, so Pigsy has stepped into it.'),
  start: () => { here = 0; }, from: -1.5,
  lay: () => {
    NAMES.forEach((n, i) => { const x = -4.5 + i * 3; show(BOARDS[n], x, -3, 1); if (i < here) show(BEASTS[n], x, -1.9, .62); else show(BEASTS[n], WAIT[n], .7, .8); });
    if (here < 3) { show('pknext', -4.5 + here * 3, -3, 1); show('pknopen', 4.5, -3, 1); } else show('pkpigframe', 4.5, -2.8, 1);
    keeper(-4.6, 1, { r: .5, mood: here === 3 ? 'cheer' : 'wave' }); panda(4.6, 1, { r: -.5 });
  },
  trials: [
    calls('horse', V('Dẫn con ngựa đi', 'Lead the horse'), V('Con ngựa hí vang, không chịu đứng: đó không phải tên nó.', 'The horse neighs and will not stay: that is not its name.')),
    calls('cow', V('Dẫn con bò đi', 'Lead the cow'), V('Con bò ngồi bệt xuống: đó không phải tên nó.', 'The cow sits down on the spot: that is not its name.')),
    calls('sheep', V('Dẫn con cừu đi', 'Lead the sheep'), V('Con cừu quay lưng gặm cỏ: đó không phải tên nó.', 'The sheep turns round and eats grass: that is not its name.')),
  ],
});

let turnA = 0;
const askRoll = (): void => { keeper(-3.5, .2, { r: .4, mood: turnA === 0 ? 'wave' : '' }); show((['pkzoo', 'pksheep', 'pkraise'] as const)[turnA] ?? 'pkraise', 3.6, -.3, .75); };
const rollAct = (_: string[], right: boolean): void => {
  clearCloth(); if (right) keeper(-1.5, .3, { r: .4, mood: 'cheer' }); else put('pigsy', -1.4, .3, { r: .3, mood: 'angry' });
  show(right ? (['pkzoo', 'pksheep', 'pkraise'] as const)[turnA] : (['pkslawn', 'pkhorse', 'cat'] as const)[turnA], 1.3, 0, .95); poof(right); if (right) turnA++;
};
const ROLL_ASKS: Errand[] = [
  { slots: [['你们', '我们'], ['不去', '去'], ['动物园', '医院']], want: ['我们', '去', '动物园'], about: ['我们', '去', '动物园'], line: lineOf('l3s38_zoo'), does: rollAct,
    say: V('Người gác cổng hỏi đi đâu. Nói: CHÚNG MÌNH ĐI VƯỜN THÚ!', 'The gate asks where you are going. Say: WE ARE GOING TO THE ZOO!'), said: V('Cổng mở! Người trông thú hỏi con cừu đang làm gì.', 'The gate opens! The keeper asks what the sheep is doing.'),
    gag: got => told(got.join(''), `${{ 你们: 'Các bạn', 我们: 'Chúng mình' }[got[0]]} ${{ 不去: 'không đi', 去: 'đi' }[got[1]]} ${{ 动物园: 'vườn thú', 医院: 'bệnh viện' }[got[2]]}.`, `${{ 你们: 'You', 我们: 'We' }[got[0]]} ${{ 不去: 'are not going', 去: 'are going' }[got[1]]} to the ${{ 动物园: 'zoo', 医院: 'hospital' }[got[2]]}.`, [
      V('Người gác cổng ngơ ngác nhìn quanh: ai cơ? CHÚNG MÌNH là 我们.', 'The guard looks around: who, me? WE is 我们.'), V('Cổng đóng sầm lại ngay. Bỏ 不 đi!', 'The gate slams shut at once. Drop the 不!'), V('Xe cứu thương tới đón luôn cả đoàn. VƯỜN THÚ là 动物园.', 'An ambulance comes for all of you. The ZOO is 动物园.')], got, ['我们', '去', '动物园']) },
  { slots: [['羊', '马'], ['不', '在'], ['睡觉', '吃东西']], want: ['羊', '在', '吃东西'], about: ['羊', '在', '吃'], line: lineOf('l3s38_sheep'), does: rollAct,
    say: V('Nhìn con cừu gặm cỏ kìa! Báo lại: CON CỪU ĐANG ĂN!', 'Look at the sheep with its grass! Report: THE SHEEP IS EATING!'), said: V('Ghi vào sổ rồi! Giờ kể về con vật trong nhà mình.', 'It is in the book! Now tell them about the animal in your own home.'),
    gag: got => told(got.join(''), `${{ 羊: 'Con cừu', 马: 'Con ngựa' }[got[0]]} ${{ 不: 'không', 在: 'đang' }[got[1]]} ${{ 睡觉: 'ngủ', 吃东西: 'ăn' }[got[2]]}.`, `The ${{ 羊: 'sheep', 马: 'horse' }[got[0]]} ${got[1] === '不' ? { 睡觉: 'doesn’t sleep', 吃东西: 'doesn’t eat' }[got[2]] : { 睡觉: 'is sleeping', 吃东西: 'is eating' }[got[2]]}.`, [
      V('Con ngựa hí lên: đừng có đổ oan! CON CỪU là 羊.', 'The horse neighs: it was not me! A SHEEP is 羊.'), V('Người trông thú lo quýnh lên. ĐANG làm thì dùng 在!', 'The keeper is worried sick. For what is going on now, use 在!'), V('Bát Giới ngáy theo ngay lập tức. ĂN là 吃东西.', 'Pigsy starts to snore at once. To EAT is 吃东西.')], got, ['羊', '在', '吃东西']) },
  { slots: [['我吃了', '我养了'], ['一只', '两只'], ['羊', '猫']], want: ['我养了', '一只', '猫'], about: ['养', '一', '猫'], line: lineOf('l3s38_raise'), does: rollAct,
    say: V('Một cái nhà nhỏ, một cái bát. Kể đi: MÌNH NUÔI MỘT CON MÈO!', 'One little house, one bowl. Tell them: I KEEP A CAT!'),
    gag: got => told(got.join(''), `Mình ${{ 我吃了: 'ăn', 我养了: 'nuôi' }[got[0]]} ${{ 一只: 'một', 两只: 'hai' }[got[1]]} con ${{ 羊: 'cừu', 猫: 'mèo' }[got[2]]}.`, `I ${{ 我吃了: 'ate', 我养了: 'keep' }[got[0]]} ${{ 一只: 'one', 两只: 'two' }[got[1]]} ${got[1] === '两只' ? { 羊: 'sheep', 猫: 'cats' }[got[2]] : { 羊: 'sheep', 猫: 'cat' }[got[2]]}.`, [
      V('Cả vườn thú chạy trốn hết! NUÔI là 养, không phải 吃.', 'The whole zoo runs away! To KEEP is 养, and not 吃.'), V('Trong nhà nhỏ chỉ có một con thôi. MỘT con là 一只.', 'There is only one in the little house. ONE is 一只.'), V('Con mèo giận dỗi bỏ đi. MÈO là 猫.', 'The cat walks off, deeply hurt. A CAT is 猫.')], got, ['我养了', '一只', '猫']) },
];

const ONE: Record<string, Step> = {
  l3s38a_intro: park(halves(tell({
    who: 'villager', name: () => KEEPER, line: () => 'l3s38_animal', next: 'l3s38a_teach1', watch: ROOM,
    enter: () => { fresh(); show('pktwo', -1.4, -3.9, 1.1); panda(-2.9, -2.4, { r: .15 }); keeper(1.9, -2.6, { r: -.3, mood: 'wave' }); place(4.9, .7); },
    text: () => V('Dấu chân nhỏ xíu trong lớp vải lót chiếc áo dẫn tới vườn thú, nơi chủ áo từng làm việc. Ở đây có một con gấu trúc: một thân mà hai cái bóng! Cái bóng nhỏ cứ trèo mãi một cái cây.', 'The tiny paw print in the lining of the coat leads to the animal park, where its owner once worked. There is a panda here with one body and two shadows! The smaller one keeps climbing a tree.'),
  }))),
  l3s38a_teach1: park(teach({
    who: 'sandy', next: 'l3s38a_read',
    list: [
      { ch: '物', word: '动物', say: V('动 cử động + 物 vật: vật biết cử động, ĐỘNG VẬT!', '动 to move + 物 a thing: a thing that moves, an ANIMAL!'), does: alone('pkbeasts') },
      { ch: '园', word: '动物园', say: V('Hàng rào 囗 bao quanh: 园, khu vườn. Vườn của động vật là VƯỜN THÚ!', 'A fence 囗 all the way round: 园, a garden. A garden of animals is a ZOO!'), does: alone('pkzoo') },
      { ch: '熊', word: '大熊猫', only: PARTS.熊, say: V('Bốn cái chân 灬 ở dưới con gấu 熊. To như gấu, tròn như mèo: GẤU TRÚC!', 'Four paws 灬 under the bear, 熊. As big as a bear, as round as a cat: a PANDA!'), does: alone('pkpanda') },
      { ch: '马', word: '马', say: V('Đầu, bờm và cái đuôi: con NGỰA!', 'A head, a mane and a tail: a HORSE!'), does: alone('pkhorse') },
    ],
    after: V('动物 là động vật, 动物园 là vườn thú, 大熊猫 là gấu trúc, 马 là ngựa.', '动物 is an animal, 动物园 a zoo, 大熊猫 a panda, 马 a horse.'),
  })),
  l3s38a_read: park(readTo({
    who: 'sandy', name: V('Lời ghi ở cổng', 'A note at the gate'), label: V('Đọc rồi tới đúng chỗ', 'Read and go there'), button: V('Chỗ này', 'This one'), words: ['动物', '动物园', '大熊猫', '马'], row: PENS, next: 'l3s38a_hear1',
    say: V('Người trông thú ghi mấy tờ giấy. Mỗi tờ nói về chỗ nào?', 'The keeper has written some notes. Which place does each one mean?'),
    after: V('Đọc hết rồi! Khách tới xem thú bắt đầu trò chuyện.', 'You read them all! And the visitors start to talk.'),
    notices: [
      { line: 'l3s38_horse', words: ['马'], need: 'horse', meant: ROLL.horse, said: V('Đúng con ngựa! Lời tiếp theo.', 'The horse! Next note.') },
      { line: 'l3s38_animal', words: ['动物'], need: 'beasts', meant: ROLL.animal, said: V('Đúng người yêu thú! Lời tiếp theo.', 'Somebody who likes them all! Next note.') },
      { line: 'l3s38_panda', words: ['大熊猫'], need: 'panda', meant: ROLL.panda, said: V('Đúng gấu trúc! Còn một lời.', 'The panda! One left.') },
      { line: 'l3s38_zoo', words: ['动物园'], need: 'zoo', meant: ROLL.zoo, said: V('', '') },
    ],
  })),
  l3s38a_hear1: park(hearFour({
    row: PENS, calls: PEN_CALLS, next: 'l3s38a_ink1', name: () => SOMEBODY, stand: () => {},
    label: V('Nghe rồi tìm đúng chỗ', 'Listen and find it'), button: V('Chỗ này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Mỗi người khách nói một chuyện. Nghe rồi tới đúng chỗ họ nói!', 'Every visitor talks about something else. Listen, and go to what they mean!'),
    after: V('Con nào, cổng nào: bạn nghe ra cả!', 'Every animal and every gate: you heard them all!'),
  })),
  l3s38a_ink1: park(mend({
    who: 'tripitaka', words: ['动物', '动物园', '大熊猫', '马'], trace: true, hide: true, next: 'l3s38a_roll',
    get only() { return { 熊: PARTS.熊 }; },
    holes: [
      { hz: '喜欢动物', at: 3, caption: V('thích động vật', 'like animals'), line: '动物' },
      { hz: '去动物园', at: 3, caption: V('đi vườn thú', 'go to the zoo'), line: '动物园' },
      { hz: '大熊猫', at: 1, caption: V('gấu trúc', 'panda'), line: '大熊猫' },
      { hz: '我的马', at: 2, caption: V('ngựa của mình', 'my horse'), line: '马' },
    ],
    say: i => [V('Con dê gặm mất mấy chữ trên biển! “Thích động vật”: 物.', 'A goat has nibbled at the signs! “Like animals”: 物.'), V('“Đi vườn thú”: 园.', '“Go to the zoo”: 园.'), V('“Gấu trúc”: 熊.', '“Panda”: 熊.'), V('“Ngựa của mình”: 马.', '“My horse”: 马.')][i],
    after: V('Biển đã lành lặn. Tới giờ điểm danh!', 'The signs are whole again. Time for the roll call!'),
  })),
  l3s38a_roll: park(rollStep()),
  l3s38a_teach2: park(teach({
    who: 'tripitaka', next: 'l3s38a_signs',
    list: [
      { ch: '牛', word: '牛', say: V('Cái đầu có sừng: con BÒ!', 'A head with a horn: a COW!'), does: alone('pkcow') },
      { ch: '羊', word: '羊', say: V('Hai cái sừng cong ở trên: con CỪU!', 'Two curved horns on top: a SHEEP!'), does: alone('pksheep') },
      { ch: '养', word: '养', say: V('Trên đầu là con cừu 羊. Cho nó ăn mỗi ngày: NUÔI!', 'A sheep, 羊, on top. Feed it every day: to KEEP it!'), does: alone('pkraise') },
    ],
    after: V('牛 là bò, 羊 là cừu, 养 là nuôi.', '牛 is a cow, 羊 a sheep, 养 to keep an animal.'),
  })),
  l3s38a_signs: park(impostor({
    who: 'sandy', words: ['牛', '羊', '养', '马'], next: 'l3s38a_hear2',
    say: V('Bát Giới treo lại bảng tên. Bảng nào sai?', 'Pigsy has hung the name boards again. Which one is wrong?'),
    after: V('Con nào cũng đúng tên! Giờ nghe người trông thú kể.', 'Every animal has its own name! Now listen to the keeper.'),
    rounds: [
      { said: V('Đúng! Lông xoăn là 羊, không phải 牛. Thêm lượt nữa.', 'Right! A curly coat is 羊, not 牛. Once more.'), stands: [
        { hz: '牛', under: thing('pksheep', .9), lies: true, truth: '羊', words: ['牛', '羊'] },
        { hz: '马', under: thing('pkhorse', .9), no: V('Bờm đen, bốn móng: 马 đúng rồi.', 'A black mane and hooves: 马 is right.'), words: ['马'] },
        { hz: '养猫', under: thing('pkraise', .9), no: V('Con mèo có nhà, có bát ăn: 养猫 đúng rồi.', 'A cat with a house and a bowl: 养猫 is right.'), words: ['养'] },
      ] },
      { said: V('Đúng! Trong nhà nhỏ là con mèo: 养猫. Lượt cuối.', 'Right! It is a cat that lives there: 养猫. Last one.'), stands: [
        { hz: '羊', under: thing('pksheep', .9), no: V('Lông xoăn như mây: 羊 đúng rồi.', 'As curly as a cloud: 羊 is right.'), words: ['羊'] },
        { hz: '牛', under: thing('pkcow', .9), no: V('Có sừng, có đốm: 牛 đúng rồi.', 'Horns and patches: 牛 is right.'), words: ['牛'] },
        { hz: '养牛', under: thing('pkraise', .9), lies: true, truth: '养猫', words: ['养', '牛'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '羊', under: thing('pksheep', .9), no: V('Lông xoăn như mây: 羊 đúng rồi.', 'As curly as a cloud: 羊 is right.'), words: ['羊'] },
        { hz: '马', under: thing('pkcow', .9), lies: true, truth: '牛', words: ['牛', '马'] },
        { hz: '养猫', under: thing('pkraise', .9), no: V('Con mèo có nhà, có bát ăn: 养猫 đúng rồi.', 'A cat with a house and a bowl: 养猫 is right.'), words: ['养'] },
      ] },
    ],
  })),
  l3s38a_hear2: park(hearFour({
    row: HERD, calls: HERD_CALLS, next: 'l3s38a_say', name: () => KEEPER, stand: () => {},
    label: V('Nghe rồi tìm đúng con', 'Listen and find it'), button: V('Con này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Tới giờ cho ăn! Người trông thú nói về con nào thì tới con ấy.', 'Feeding time! Go to the animal that the keeper speaks of.'),
    after: V('Con nào cũng no. Còn Bát Giới vẫn đứng trong khung, chờ tới lượt.', 'They have all been fed. And Pigsy is still in his frame, waiting for his turn.'),
  })),
  l3s38a_say: park(counted(() => { turnA = 0; }, errands(beside(askRoll), {
    who: 'wukong', words: ['我们', '去', '动物园', '羊', '在', '吃', '养', '一', '猫'], whole: true, next: 'l3s38a_ink2',
    after: V('Người trông thú gật đầu: bạn nói đúng cả!', 'The keeper nods: you said it all just right!'), rounds: ROLL_ASKS,
  }))),
  l3s38a_ink2: park(mend({
    who: 'tripitaka', words: ['牛', '羊', '养'], hide: true, next: 'l3s38a_pig',
    holes: [
      { hz: '那是牛', at: 2, caption: V('kia là con bò', 'that is a cow'), line: '牛' },
      { hz: '羊在吃', at: 0, caption: V('con cừu đang ăn', 'the sheep is eating'), line: '羊' },
      { hz: '养猫', at: 0, caption: V('nuôi mèo', 'to keep a cat'), line: '养' },
    ],
    say: i => [V('Viết vào sổ của người trông thú, từ trí nhớ! “Kia là con bò”: 牛.', 'Write in the keeper’s book, from memory! “That is a cow”: 牛.'), V('“Con cừu đang ăn”: 羊.', '“The sheep is eating”: 羊.'), V('“Nuôi mèo”: 养.', '“To keep a cat”: 养.')][i],
    after: V('Sổ đã ghi đủ, không thiếu con nào!', 'The book is complete, and nobody is missing!'),
  })),
  l3s38a_pig: park(readable(lies({
    words: ['牛', '养', '马', '动物园'], next: 'l3s38a_end',
    say: V('Lượt hai: đổi vai, Bát Giới làm người trông thú! Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: roles are swapped, and Pigsy is the keeper! If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới trả lại cái mũ rơm, đã bị con cừu gặm một miếng.', 'Pigsy hands the straw hat back. The sheep has had a bite of it.'),
    rounds: [
      { line: lineOf('l3s38_cow'), honest: false, words: ['牛'], no: V('Lông xoăn như mây: đây là 羊, không phải 牛!', 'As curly as a cloud: this is 羊, not 牛!'), scene: () => show('pksheep', 1.4, .1) },
      { line: lineOf('l3s38_raise'), honest: true, words: ['养'], no: V('Con mèo có nhà, có bát ăn: 养了一只猫 là đúng!', 'A cat with a house and a bowl: 养了一只猫 is true!'), scene: () => show('pkraise', 1.4, .1) },
      { line: lineOf('l3s38_zoo'), honest: true, words: ['动物园'], no: V('Cổng có dấu chân thú: 动物园 là đúng!', 'A gate with paw prints: 动物园 is true!'), scene: () => show('pkzoo', 1.4, .1) },
      { line: lineOf('l3s38_horse'), honest: false, words: ['马'], no: V('Có sừng, có đốm: đây là 牛, không phải 马!', 'Horns and patches: this is 牛, not 马!'), scene: () => show('pkcow', 1.4, .1) },
    ],
  }))),
  l3s38a_end: park({
    who: 'wukong', read: true, apart: true, next: 'l3s38b_intro', watch: () => ROOM, card: () => wonCard(PANDA_A, g),
    enter: () => { show('pklist', -3.1, -3.7, 1.05); panda(-.8, -2.7, { r: .1, mood: 'cheer' }); keeper(1.7, -2.6, { r: -.3, mood: 'cheer' }); place(4.9, .6); tomorrow(...PANDA_A); sfx.win(); },
    say: V('Danh sách đã đủ tên. Nhưng con gấu trúc vẫn có hai cái bóng, và cái nhỏ vừa chạy vào vườn! Nghỉ ở đây hay đuổi theo?', 'The keeper’s list is complete. But the panda still has two shadows, and the small one has just run into the garden! Rest here, or go after it?'),
  }),
};

// ---- Chapter 38B: Through the garden -------------------------------------------------------------------------------------------------------
const FIELD: Row = {
  tree: one(0, 'pktree', 'Có người đứng dưới bóng cây, vẫy tay: 在树下.', 'Somebody waves from under a tree: 在树下.', .92),
  grass: one(1, 'pkgrass', 'Con ngựa cúi đầu gặm: 吃草.', 'A horse puts its head down to eat: 吃草.', .95),
  cute: one(2, 'pkcute', 'Gấu trúc con lắc lư, trái tim bay đầy: 真可爱.', 'A cub that rocks to and fro, with hearts all round: 真可爱.', .95),
  lawn: one(3, 'pklawn', 'Dấu chân bước từ đường lên bãi cỏ: 走到草地上.', 'Footprints lead from the path onto the grass: 走到草地上.', .92),
};
const GREEN = {
  cute: V('Câu này là 它真可爱: nó ĐÁNG YÊU thật.', 'It says 它真可爱: it is so CUTE.'), grass: V('Câu này là 马在吃草: con ngựa đang ăn CỎ.', 'It says 马在吃草: the horse is eating GRASS.'),
  lawn: V('Câu này là 请走到草地上: mời bước lên BÃI CỎ.', 'It says 请走到草地上: please walk onto the LAWN.'), tree: V('Câu này là 我在树下: mình ở dưới gốc CÂY.', 'It says 我在树下: I am under the TREE.'),
};
const GREEN_CALLS: Call[] = [
  { need: 'lawn', words: ['草地'], short: 'l3s38_lawn', full: 'l3s38_lawn_not', meant: GREEN.lawn },
  { need: 'cute', words: ['可爱'], short: 'l3s38_cute', full: 'l3s38_cute_not', meant: GREEN.cute },
  { need: 'tree', words: ['树'], short: 'l3s38_tree', full: 'l3s38_tree_not', meant: GREEN.tree },
  { need: 'grass', words: ['草'], short: 'l3s38_grass', full: 'l3s38_grass_not', meant: GREEN.grass },
];
const GATES: Row = {
  gate: one(0, 'pkgate', 'Cánh cổng tròn mở sẵn, mũi tên chỉ vào trong: 进园.', 'A round gate stands open, and an arrow points inside: 进园.', .9),
  garden: one(1, 'pkgarden', 'Luống hoa dài, đủ màu: 花园.', 'Long beds of flowers in every colour: 花园.', .88),
  tree: one(2, 'pktree', 'Đây là một cái cây. Không ai nhắc tới nó.', 'This is a tree. Nobody spoke of it.', .92),
  park: one(3, 'pkpark', 'Ghế dài, cầu trượt, biển chỉ về phía trước: 公园在前面.', 'A bench, a slide, and a sign that points ahead: 公园在前面.', .9),
};
const GATE_CALLS: Call[] = [
  { need: 'garden', words: ['花园'], short: 'l3s38_garden', full: 'l3s38_garden_not', meant: V('花园很大: VƯỜN HOA rất rộng.', '花园很大: the FLOWER GARDEN is very big.') },
  { need: 'gate', words: ['园'], short: 'l3s38_enter', full: 'l3s38_enter_not', meant: V('请进园: mời vào VƯỜN.', '请进园: please come into the GARDEN.') },
  { need: 'park', words: ['公园'], short: 'l3s38_park', full: 'l3s38_park_not', meant: V('公园在前面: CÔNG VIÊN ở phía trước.', '公园在前面: the PARK is up ahead.') },
];

/** The forks: where the small shadow is, and whether the last way was a wrong one. */
const FORKS = ['lawn', 'garden', 'tree'] as const, SHADES = { lawn: 'pkshlawn', garden: 'pkshgarden', tree: 'pkshtree' } as const;
let fork = 0, astray = false;
const way = (id: typeof FORKS[number], x: number, button: Both): Trial => ({ id, x, z: 2.1, y: 2.4, button, right: () => FORKS[fork] === id, act: () => {
  if (FORKS[fork] !== id) { astray = true; return V('Lạc rồi! Cây cối xếp thành một cái khung tranh, và trong tranh chẳng có ai. Nhìn lại xem bóng đang ở đâu!', 'The wrong way! The trees line up like a picture frame, and there is nobody in the picture. Look again: where is the shadow?'); }
  astray = false; if (fork === 2) return null; fork++;
  return fork === 1 ? V('草地: đúng lối rồi! Cái bóng nhảy phốc vào giữa đám hoa.', '草地: the right way! The shadow hops in among the flowers.') : V('花园: đúng lối rồi! Cái bóng chạy tới nấp bên một gốc cây.', '花园: the right way! The shadow runs off to hide by a tree.');
} });
const pathStep = (): Step => tryOut({
  next: 'l3s38b_teach2', line: 'l3s38_under', label: V('Đuổi theo cái bóng nhỏ', 'Follow the small shadow'),
  say: V('Cái bóng nhỏ đang ở đâu? Nhìn nó, rồi chọn tấm biển ghi đúng chỗ ấy!', 'Where is the small shadow? Look at it, and take the sign that names the place!'),
  after: V('它在树下! Cái bóng nhỏ ôm chặt thân cây, cố trèo lên.', '它在树下! The small shadow hugs the trunk, and tries to climb it.'),
  start: () => { fork = 0; astray = false; }, from: -1.5,
  lay: () => {
    show(astray ? 'pkframe' : SHADES[FORKS[fork]], 0, -2.7, 1.15); show('pkstree', -2.6, .7, .78); show('pkslawn', 0, 1, .72); show('pksgarden', 2.6, .7, .78);
    keeper(-4.5, -1.2, { r: .5, mood: astray ? 'sad' : 'wave' }); panda(4.5, -1.2, { r: -.5 });
  },
  trials: [
    way('tree', -2.9, V('Theo biển 树下', 'Take the sign 树下')), way('lawn', 0, V('Theo biển 草地', 'Take the sign 草地')), way('garden', 2.9, V('Theo biển 花园', 'Take the sign 花园')),
  ],
});

let turnB = 0;
const askGreen = (): void => { keeper(-3.5, .2, { r: .4, mood: turnB === 0 ? 'wave' : '' }); show((['pklawn', 'pkgarden', 'pkcute'] as const)[turnB] ?? 'pkcute', 3.6, -.3, .72); };
const greenAct = (_: string[], right: boolean): void => {
  clearCloth(); if (right) keeper(-1.5, .3, { r: .4, mood: 'cheer' }); else put('pigsy', -1.4, .3, { r: .3, mood: 'angry' });
  show(right ? (['pklawn', 'pkgarden', 'pkcute'] as const)[turnB] : (['pktree', 'pkpark', 'pksheep'] as const)[turnB], 1.3, 0, .95); poof(right); if (right) turnB++;
};
const GREEN_ASKS: Errand[] = [
  { slots: [['别', '请'], ['走到', '坐在'], ['草地上', '树下']], want: ['请', '走到', '草地上'], about: ['请', '走', '草地'], line: lineOf('l3s38_lawn'), does: greenAct,
    say: V('Khách đứng chật cả lối đi. Mời họ: XIN BƯỚC LÊN BÃI CỎ!', 'The visitors block the path. Tell them: PLEASE WALK ONTO THE LAWN!'), said: V('Lối đi đã trống! Khách hỏi vườn hoa thế nào.', 'The path is free! The visitors ask what the flower garden is like.'),
    gag: got => told(got.join(''), `${{ 别: 'Đừng', 请: 'Mời' }[got[0]]} ${got[1] === '走到' ? { 草地上: 'bước lên bãi cỏ', 树下: 'bước tới gốc cây' }[got[2]] : { 草地上: 'ngồi trên bãi cỏ', 树下: 'ngồi dưới gốc cây' }[got[2]]}.`, `${{ 别: 'Don’t', 请: 'Please' }[got[0]]} ${got[1] === '走到' ? { 草地上: 'walk onto the lawn', 树下: 'walk to the tree' }[got[2]] : { 草地上: 'sit on the lawn', 树下: 'sit under the tree' }[got[2]]}.`, [
      V('Khách rụt chân lại, đứng chật cứng cả đường. Muốn mời thì dùng 请!', 'Everybody draws back, and the path is more crowded than ever. To invite somebody, use 请!'), V('Bát Giới ngồi phịch xuống, không ai đi qua được. BƯỚC TỚI là 走到.', 'Pigsy sits down, and nobody can get past him. To WALK TO is 走到.'), V('Cả đoàn chen nhau dưới một gốc cây. BÃI CỎ là 草地.', 'The whole group squeezes in under one tree. The LAWN is 草地.')], got, ['请', '走到', '草地上']) },
  { slots: [['公园', '花园'], ['很', '不'], ['小', '大']], want: ['花园', '很', '大'], about: ['花园', '很', '大'], line: lineOf('l3s38_garden'), does: greenAct,
    say: V('Hoa trải tới tận chân đồi. Kể đi: VƯỜN HOA RẤT RỘNG!', 'There are flowers all the way to the hill. Tell them: THE FLOWER GARDEN IS VERY BIG!'), said: V('Khách ồ lên! Rồi một cục bông trắng đen lăn ra.', 'The visitors say “Oh!” And then a black and white ball of fur rolls out.'),
    gag: got => told(got.join(''), `${{ 公园: 'Công viên', 花园: 'Vườn hoa' }[got[0]]} ${{ 很: 'rất', 不: 'không' }[got[1]]} ${{ 小: 'nhỏ', 大: 'rộng' }[got[2]]}.`, `The ${{ 公园: 'park', 花园: 'flower garden' }[got[0]]} is ${{ 很: 'very', 不: 'not' }[got[1]]} ${{ 小: 'small', 大: 'big' }[got[2]]}.`, [
      V('Khách kéo nhau ra chơi cầu trượt. VƯỜN HOA có hoa 花: 花园.', 'The visitors run off to the slide. A FLOWER GARDEN has flowers, 花: 花园.'), V('Hoa tủi thân, cụp hết cánh. RẤT là 很!', 'The flowers are hurt, and close up. VERY is 很!'), V('Bát Giới định nhét cả vườn vào túi. RỘNG là 大.', 'Pigsy tries to put the whole garden into his pocket. BIG is 大.')], got, ['花园', '很', '大']) },
  { slots: [['它', '我'], ['不', '真'], ['饿', '可爱']], want: ['它', '真', '可爱'], about: ['它', '真', '可爱'], line: lineOf('l3s38_cute'), does: greenAct,
    say: V('Nhìn gấu trúc con lắc lư kìa! Khen đi: NÓ ĐÁNG YÊU THẬT!', 'Look at that cub rocking to and fro! Say it: IT IS SO CUTE!'),
    gag: got => told(got.join(''), `${{ 它: 'Nó', 我: 'Mình' }[got[0]]} ${got[1] === '不' ? 'không' : ''} ${{ 饿: 'đói', 可爱: 'đáng yêu' }[got[2]]}${got[1] === '真' ? ' thật' : ''}.`.replace('  ', ' '), `${{ 它: 'It is', 我: 'I am' }[got[0]]} ${{ 不: 'not', 真: 'so' }[got[1]]} ${{ 饿: 'hungry', 可爱: 'cute' }[got[2]]}.`, [
      V('Bát Giới chớp mắt làm duyên. NÓ là 它!', 'Pigsy bats his eyelashes. IT is 它!'), V('Gấu con ngừng lắc, mắt rưng rưng. THẬT là 真!', 'The cub stops rocking, and its eyes fill with tears. SO is 真!'), V('Bát Giới chạy đi lấy cơm, rồi tự ăn hết. ĐÁNG YÊU là 可爱.', 'Pigsy runs to fetch some food, and eats it all himself. CUTE is 可爱.')], got, ['它', '真', '可爱']) },
];

const TWO: Record<string, Step> = {
  l3s38b_intro: park(halves(tell({
    who: 'villager', name: () => KEEPER, line: () => 'l3s38_cute', next: 'l3s38b_teach1', watch: ROOM,
    enter: () => { fresh(); show('pkcute', -3, -3.7, .95); panda(-.6, -2.7, { r: -.2 }); keeper(1.7, -2.6, { r: -.3, mood: 'wave' }); place(4.9, .7); },
    text: () => V('Người trông thú lấy ra một tấm ảnh cũ: gấu trúc con, tròn như cục bông. Còn gấu trúc lớn đứng yên một chỗ, trong khi cái bóng nhỏ của nó chạy vèo qua vườn. Đuổi theo thôi!', 'The keeper takes out an old photograph: a panda cub, as round as a ball of wool. The big panda stands quite still, while its small shadow races off through the garden. After it!'),
  }))),
  l3s38b_teach1: park(teach({
    who: 'sandy', next: 'l3s38b_read',
    list: [
      { ch: '可', word: '可爱', say: V('可 đáng + 爱 yêu: ĐÁNG YÊU!', '可 worth + 爱 to love: CUTE!'), does: alone('pkcute') },
      { ch: '草', word: '草', say: V('艹 là hai ngọn cây mọc lên: 草, CỎ!', '艹 is two plants coming up: 草, GRASS!'), does: alone('pkgrass') },
      { ch: '地', word: '草地', say: V('草 cỏ + 地 đất: đất phủ đầy cỏ, BÃI CỎ!', '草 grass + 地 ground: ground full of grass, a LAWN!'), does: alone('pklawn') },
      { ch: '树', word: '树', only: PARTS.树, say: V('Viết 木, gỗ, ở bên trái: 树, cái CÂY!', 'Write 木, wood, on the left: 树, a TREE!'), does: alone('pktree') },
    ],
    after: V('可爱 là đáng yêu, 草 là cỏ, 草地 là bãi cỏ, 树 là cây.', '可爱 is cute, 草 grass, 草地 a lawn, 树 a tree.'),
  })),
  l3s38b_read: park(readTo({
    who: 'sandy', name: V('Lời ghi trong vườn', 'A note in the garden'), label: V('Đọc rồi tới đúng chỗ', 'Read and go there'), button: V('Chỗ này', 'This one'), words: ['可爱', '草', '草地', '树'], row: FIELD, next: 'l3s38b_hear1',
    say: V('Cái bóng chạy qua làm mấy tờ giấy bay tứ tung. Mỗi tờ nói về chỗ nào?', 'The shadow has blown the notes all over the garden. Which place does each one mean?'),
    after: V('Đọc hết rồi! Trong vườn có tiếng người gọi nhau.', 'You read them all! And there are voices in the garden.'),
    notices: [
      { line: 'l3s38_grass', words: ['草'], need: 'grass', meant: GREEN.grass, said: V('Đúng con ngựa ăn cỏ! Lời tiếp theo.', 'The horse and its grass! Next note.') },
      { line: 'l3s38_tree', words: ['树'], need: 'tree', meant: GREEN.tree, said: V('Đúng gốc cây! Lời tiếp theo.', 'The tree! Next note.') },
      { line: 'l3s38_lawn', words: ['草地'], need: 'lawn', meant: GREEN.lawn, said: V('Đúng bãi cỏ! Còn một lời.', 'The lawn! One left.') },
      { line: 'l3s38_cute', words: ['可爱'], need: 'cute', meant: GREEN.cute, said: V('', '') },
    ],
  })),
  l3s38b_hear1: park(hearFour({
    row: FIELD, calls: GREEN_CALLS, next: 'l3s38b_ink1', name: () => SOMEBODY, stand: () => {},
    label: V('Nghe rồi tìm đúng chỗ', 'Listen and find it'), button: V('Chỗ này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Ai cũng thấy cái bóng ở một chỗ khác nhau. Nghe rồi tới đúng chỗ!', 'Everybody has seen the shadow somewhere else. Listen, and go to the right place!'),
    after: V('Cỏ, cây, bãi cỏ: bạn nghe ra cả!', 'Grass, tree and lawn: you heard them all!'),
  })),
  l3s38b_ink1: park(mend({
    who: 'tripitaka', words: ['可爱', '草', '草地', '树'], trace: true, hide: true, next: 'l3s38b_path',
    get only() { return { 树: PARTS.树 }; },
    holes: [
      { hz: '真可爱', at: 1, caption: V('đáng yêu thật', 'so cute'), line: '可爱' },
      { hz: '马吃草', at: 2, caption: V('ngựa ăn cỏ', 'the horse eats grass'), line: '草' },
      { hz: '草地上', at: 1, caption: V('trên bãi cỏ', 'on the lawn'), line: '草地' },
      { hz: '在树下', at: 1, caption: V('ở dưới gốc cây', 'under the tree'), line: '树' },
    ],
    say: i => [V('Sương ướt làm nhòe biển trong vườn! “Đáng yêu thật”: 可.', 'Dew has washed the garden signs away! “So cute”: 可.'), V('“Ngựa ăn cỏ”: 草.', '“The horse eats grass”: 草.'), V('“Trên bãi cỏ”: 地.', '“On the lawn”: 地.'), V('“Ở dưới gốc cây”: 树.', '“Under the tree”: 树.')][i],
    after: V('Biển đã rõ, đường đã thông. Cái bóng kia rồi!', 'The signs can be read, and the way is clear. There goes the shadow!'),
  })),
  l3s38b_path: park(pathStep()),
  l3s38b_teach2: park(teach({
    who: 'tripitaka', next: 'l3s38b_signs',
    list: [
      { ch: '公', word: '公园', say: V('公 chung + 园 vườn: vườn chung của mọi người, CÔNG VIÊN!', '公 shared + 园 a garden: the garden that everybody shares, a PARK!'), does: alone('pkpark') },
      { ch: '园', word: '园', say: V('Hàng rào 囗 vẽ sau cùng một nét đóng lại: khu VƯỜN!', 'A fence 囗, and its last stroke shuts it: a GARDEN!'), does: alone('pkgate') },
      { ch: '花', word: '花园', say: V('艹 cây cỏ nở ra 花 hoa. 花园 là VƯỜN HOA!', '艹 plants that turn into 花, flowers. 花园 is a FLOWER GARDEN!'), does: alone('pkgarden') },
    ],
    after: V('公园 là công viên, 园 là khu vườn, 花园 là vườn hoa.', '公园 is a park, 园 a garden, 花园 a flower garden.'),
  })),
  l3s38b_signs: park(impostor({
    who: 'sandy', words: ['公园', '园', '花园'], next: 'l3s38b_hear2',
    say: V('Cái bóng nhỏ đổi mất một tấm biển. Biển nào sai?', 'The small shadow has swapped one of the signs. Which one is wrong?'),
    after: V('Biển nào về chỗ nấy! Trong vườn lại có tiếng gọi.', 'Every sign is back in its place! And there are voices in the garden again.'),
    rounds: [
      { said: V('Đúng! Có ghế và cầu trượt: 公园. Thêm lượt nữa.', 'Right! With a bench and a slide it is 公园. Once more.'), stands: [
        { hz: '花园', under: thing('pkpark', .88), lies: true, truth: '公园', words: ['公园', '花园'] },
        { hz: '进园', under: thing('pkgate', .85), no: V('Mũi tên chỉ vào trong cổng: 进园 đúng rồi.', 'The arrow points in through the gate: 进园 is right.'), words: ['园'] },
        { hz: '草地', under: thing('pklawn', .88), no: V('Dấu chân bước lên cỏ: 草地 đúng rồi.', 'Footprints onto the grass: 草地 is right.'), words: ['园'] },
      ] },
      { said: V('Đúng! Mũi tên chỉ vào trong: 进园, không phải 出园. Lượt cuối.', 'Right! The arrow points in: 进园, and not 出园. Last one.'), stands: [
        { hz: '公园', under: thing('pkpark', .88), no: V('Có ghế, có cầu trượt: 公园 đúng rồi.', 'A bench and a slide: 公园 is right.'), words: ['公园'] },
        { hz: '花园', under: thing('pkgarden', .85), no: V('Luống hoa đủ màu: 花园 đúng rồi.', 'Flowers in every colour: 花园 is right.'), words: ['花园'] },
        { hz: '出园', under: thing('pkgate', .85), lies: true, truth: '进园', words: ['园'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '进园', under: thing('pkgate', .85), no: V('Mũi tên chỉ vào trong cổng: 进园 đúng rồi.', 'The arrow points in through the gate: 进园 is right.'), words: ['园'] },
        { hz: '公园', under: thing('pkgarden', .85), lies: true, truth: '花园', words: ['花园', '公园'] },
        { hz: '树下', under: thing('pktree', .63), no: V('Có người đứng dưới gốc cây: 树下 đúng rồi.', 'Somebody stands under a tree: 树下 is right.'), words: ['花园'] },
      ] },
    ],
  })),
  l3s38b_hear2: park(hearFour({
    row: GATES, calls: GATE_CALLS, next: 'l3s38b_say', name: () => SOMEBODY, stand: () => {},
    label: V('Nghe rồi tìm đúng chỗ', 'Listen and find it'), button: V('Chỗ này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Ba chỗ đều có chữ 园. Nghe kỹ rồi tới đúng chỗ!', 'Three places have 园 in their names. Listen well, and go to the right one!'),
    after: V('公园, 花园, hay chỉ 园 thôi: bạn không nhầm chỗ nào!', '公园, 花园, or simply 园: you never took one for the other!'),
  })),
  l3s38b_say: park(counted(() => { turnB = 0; }, errands(beside(askGreen), {
    who: 'wukong', words: ['请', '走', '草地', '花园', '很', '大', '它', '真', '可爱'], whole: true, next: 'l3s38b_ink2',
    after: V('Khách vỗ tay, và cái bóng nhỏ ló đầu ra nghe.', 'The visitors clap, and the small shadow looks out to listen.'), rounds: GREEN_ASKS,
  }))),
  l3s38b_ink2: park(mend({
    who: 'tripitaka', words: ['公园', '园', '花园'], hide: true, next: 'l3s38b_pig',
    holes: [
      { hz: '去公园', at: 1, caption: V('đi công viên', 'go to the park'), line: '公园' },
      { hz: '请进园', at: 2, caption: V('mời vào vườn', 'please come into the garden'), line: '园' },
      { hz: '花园很大', at: 0, caption: V('vườn hoa rất rộng', 'the flower garden is very big'), line: '花园' },
    ],
    say: i => [V('Vẽ bản đồ khu vườn cho khách, từ trí nhớ! “Đi công viên”: 公.', 'Make a map of the garden for the visitors, from memory! “Go to the park”: 公.'), V('“Mời vào vườn”: 园.', '“Please come into the garden”: 园.'), V('“Vườn hoa rất rộng”: 花.', '“The flower garden is very big”: 花.')][i],
    after: V('Bản đồ xong rồi. Không ai lạc nữa, kể cả cái bóng!', 'The map is done. Nobody will get lost now, not even a shadow!'),
  })),
  l3s38b_pig: park(readable(lies({
    words: ['公园', '花园', '草', '树'], next: 'l3s38b_end',
    say: V('Lượt hai: Bát Giới dẫn khách đi tham quan. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: Pigsy shows the visitors round. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới dẫn cả đoàn khách tới thẳng quán ăn.', 'Pigsy leads the whole group straight to the canteen.'),
    rounds: [
      { line: lineOf('l3s38_grass'), honest: true, words: ['草'], no: V('Con ngựa cúi đầu gặm cỏ: 马在吃草 là đúng!', 'The horse has its head in the grass: 马在吃草 is true!'), scene: () => show('pkgrass', 1.4, .1) },
      { line: lineOf('l3s38_garden'), honest: false, words: ['花园'], no: V('Ghế dài, cầu trượt: đây là 公园, không phải 花园!', 'A bench and a slide: this is 公园, not 花园!'), scene: () => show('pkpark', 1.4, .1) },
      { line: lineOf('l3s38_tree'), honest: false, words: ['树'], no: V('Ở đây chỉ có 草地, bãi cỏ, chẳng có cái cây nào!', 'There is only a lawn here, 草地, and no tree at all!'), scene: () => show('pklawn', 1.4, .1) },
      { line: lineOf('l3s38_park'), honest: true, words: ['公园'], no: V('Biển chỉ về phía cầu trượt: 公园在前面 là đúng!', 'The sign points past the slide: 公园在前面 is true!'), scene: () => show('pkpark', 1.4, .1) },
    ],
  }))),
  l3s38b_end: park({
    who: 'wukong', read: true, apart: true, next: 'l3s38c_intro', watch: () => ROOM, card: () => wonCard(PANDA_B, g),
    enter: () => { show('pktwo', -2.2, -3.9, 1.1); panda(-.9, -2.5, { r: -.1, mood: 'cheer' }); keeper(1.9, -2.6, { r: -.3, mood: 'cheer' }); place(4.9, .6); tomorrow(...PANDA_B); sfx.win(); },
    say: V('Hai cái bóng đứng cạnh nhau rồi: một lớn, một nhỏ, cùng một đôi tai! Nghỉ ở đây hay đi hỏi người trông thú?', 'The two shadows stand side by side: one big, one small, with the very same ears! Rest here, or go and ask the keeper?'),
  }),
};

// ---- Chapter 38C: Then and now -------------------------------------------------------------------------------------------------------------
const YOUNG: Row = {
  small: one(0, 'pksmall', 'Mèo con bên cây thước, còn bé xíu: 没长大.', 'A kitten beside a ruler, still tiny: 没长大.', .95),
  jump: one(1, 'pkjump', 'Gấu trúc con nhảy qua cả cái xà: 跳得很高.', 'A cub that jumps right over the bar: 跳得很高.', .95),
  climb: one(2, 'pkclimb', 'Con mèo leo lên thân cây: 爬树.', 'A cat goes up the trunk: 爬树.', .92),
  grown: one(3, 'pkgrown', 'Mèo con ngày trước, mèo lớn bây giờ: 长大了.', 'A kitten then, a big cat now: 长大了.', .92),
};
const YOUNG_CALLS: Call[] = [
  { need: 'jump', words: ['跳'], short: 'l3s38_jump', full: 'l3s38_jump_not', meant: V('它跳得很高: nó NHẢY rất cao.', '它跳得很高: it JUMPS very high.') },
  { need: 'grown', words: [GROW], short: 'l3s38_grown', full: 'l3s38_grown_not', meant: V('小猫长大了: mèo con LỚN rồi.', '小猫长大了: the kitten has GROWN up.') },
  { need: 'climb', words: ['爬'], short: 'l3s38_climb', full: 'l3s38_climb_not', meant: V('猫会爬树: mèo biết TRÈO cây.', '猫会爬树: cats can CLIMB trees.') },
];
const FEEL: Row = {
  afraid: one(0, 'pkafraid', 'Có người run cầm cập, nấp sau cái thùng: 害怕.', 'Somebody hides behind a crate, and trembles: 害怕.', .95),
  common: one(1, 'pkcommon', 'Cả đàn chim giống hệt nhau, đâu cũng gặp: 常见.', 'A whole flock of the same bird, seen everywhere: 常见.', .95),
  loved: one(2, 'pkloved', 'Bốn người vây quanh, trái tim bay đầy: 喜爱.', 'Four people all round it, and hearts in the air: 喜爱.', .92),
  calm: one(3, 'pkcalm', 'Người này đứng cạnh gấu trúc, vẫy tay cười. Không ai nhắc tới họ.', 'This one stands by the panda, waves and smiles. Nobody spoke of them.', .95),
};
const FEELS = {
  common: V('Câu này là 这种鸟很常见: loại chim này rất THƯỜNG GẶP.', 'It says 这种鸟很常见: this kind of bird is very COMMON.'), loved: V('Câu này là 大家都喜爱它: mọi người đều YÊU QUÝ nó.', 'It says 大家都喜爱它: everybody LOVES it.'),
  afraid: V('Câu này là 别害怕: đừng SỢ. Nói với ai đang run ấy!', 'It says 别害怕: don’t be AFRAID. It is meant for whoever trembles!'),
};
const FEEL_CALLS: Call[] = [
  { need: 'loved', words: ['喜爱'], short: 'l3s38_loved', full: 'l3s38_loved_not', meant: FEELS.loved },
  { need: 'afraid', words: ['害怕'], short: 'l3s38_afraid', full: 'l3s38_afraid_not', meant: FEELS.afraid },
  { need: 'common', words: ['常见'], short: 'l3s38_common', full: 'l3s38_common_not', meant: FEELS.common },
];

/** Have the pictures moved, and is the keeper calm? The pair, once found, is kept in the save: another day does not part it. */
const PAIR = 'panda_pair';
let moved = false, calm = false, named = false;
const wall = (): Thing => named ? 'pkpair' : moved ? 'pkplay' : 'pkstill';
const datesStep = (): Step => tryOut({
  next: 'l3s38c_pig', line: 'l3s38_grew', label: V('Tìm bức ảnh sau', 'Find the later picture'),
  say: V('Hai bức ảnh, hai cái bóng. Tấm biển 长大, LỚN RỒI, phải treo ở bức chụp sau. Cho ảnh chạy lại, để ý người trông thú, rồi hãy treo!', 'Two pictures, two shadows. The sign 长大, GROWN UP, belongs to the later one. Let the pictures move, look after the keeper, and then hang it!'),
  after: V('它长大了! Không phải hai con gấu trúc. Là một con, chụp vào hai năm khác nhau.', '它长大了! There never were two pandas. It is the same one, in two different years.'),
  start: () => { moved = calm = named = false; delete save.at[PAIR]; }, from: -1.2,
  lay: () => { show(wall(), 0, -2.3, 1.05); keeper(-4.2, -.8, { r: .5, mood: named ? 'cheer' : moved && !calm ? 'sad' : '' }); panda(4.2, -.8, { r: -.5, mood: named ? 'cheer' : '' }); },
  trials: [
    { id: 'move', x: -3.6, z: 1.7, button: V('Cho ảnh chạy lại', 'Let the pictures move'), right: () => !moved, act: () => { if (moved) return V('Vẫn thế: một con bé tí trèo lên, một con to đùng nhảy xuống.', 'The same again: a tiny one climbs up, a huge one jumps down.'); moved = true; return V('Con bé trèo lên, con to nhảy xuống! Người trông thú giật mình, run lên.', 'The small one climbs up, the big one jumps down! The keeper is startled, and trembles.'); } },
    { id: 'young', x: -1.2, z: 2.1, button: V('Treo 长大 ở ảnh trái', 'Hang 长大 on the left'), right: () => false, act: () => moved ? V('Con trong ảnh này còn bé, ôm cây bằng cả bốn chân. Nó chưa 长大.', 'The one in this picture is small, and holds on with all four paws. It has not 长大 yet.') : V('Chưa biết ảnh nào chụp trước. Cho ảnh chạy lại đã!', 'Nobody knows yet which one came first. Let the pictures move!') },
    { id: 'old', x: 1.2, z: 2.1, button: V('Treo 长大 ở ảnh phải', 'Hang 长大 on the right'), right: () => moved && calm, act: () => { if (!moved) return V('Có thể lắm, nhưng chưa có gì làm chứng. Cho ảnh chạy lại đã!', 'It may be so, but nothing proves it yet. Let the pictures move!'); if (!calm) return V('Người trông thú run quá, chẳng dám nhìn. Đợi một chút đã!', 'The keeper trembles, and does not dare to look. Give them a moment first!'); named = true; save.at[PAIR] = 'grown'; store(); return null; } },
    { id: 'wait', x: 3.6, z: 1.7, button: V('Nói 别害怕 rồi đợi', 'Say 别害怕, and wait'), right: () => moved && !calm, act: () => { if (!moved) return V('Người trông thú đang bình tĩnh mà. Xem ảnh trước đã.', 'The keeper is quite calm. Look at the pictures first.'); if (calm) return V('Người trông thú đã hết sợ, và đang nhìn hai bức ảnh.', 'The keeper is not afraid any more, and looks at the two pictures.'); calm = true; return V('别害怕! Người trông thú thở ra, rồi nhìn kỹ: cùng một đôi tai ấy.', '别害怕! The keeper breathes out, and looks closely: they have the very same ears.'); } },
  ],
});

let turnC = 0;
const askGrown = (): void => { keeper(-3.5, .2, { r: .4, mood: turnC === 0 ? 'wave' : '' }); show((['pkclimb', 'pkgrown', 'pkloved'] as const)[turnC] ?? 'pkloved', 3.6, -.3, .72); };
const grownAct = (_: string[], right: boolean): void => {
  clearCloth(); if (right) keeper(-1.5, .3, { r: .4, mood: 'cheer' }); else put('pigsy', -1.4, .3, { r: .3, mood: 'angry' });
  show(right ? (['pkclimb', 'pkgrown', 'pkloved'] as const)[turnC] : (['pktree', 'pksmall', 'pkafraid'] as const)[turnC], 1.3, 0, .95); poof(right); if (right) turnC++;
};
const GROWN_ASKS: Errand[] = [
  { slots: [['猫', '鱼'], ['不会', '会'], ['开车', '爬树']], want: ['猫', '会', '爬树'], about: ['猫', '会', '爬'], line: lineOf('l3s38_climb'), does: grownAct,
    say: V('Con mèo leo vèo lên ngọn cây. Kể đi: MÈO BIẾT TRÈO CÂY!', 'The cat is up the tree in no time. Say it: CATS CAN CLIMB TREES!'), said: V('Đúng thế! Người trông thú đo chiều cao của mèo con.', 'Quite so! The keeper measures the kitten.'),
    gag: got => told(got.join(''), `${{ 猫: 'Mèo', 鱼: 'Cá' }[got[0]]} ${{ 不会: 'không biết', 会: 'biết' }[got[1]]} ${{ 开车: 'lái xe', 爬树: 'trèo cây' }[got[2]]}.`, `${{ 猫: 'Cats', 鱼: 'Fish' }[got[0]]} ${{ 不会: 'cannot', 会: 'can' }[got[1]]} ${{ 开车: 'drive', 爬树: 'climb trees' }[got[2]]}.`, [
      V('Con cá nhìn lên ngọn cây, rồi nhìn xuống ao. MÈO là 猫!', 'A fish looks up at the tree, and back at its pond. A CAT is 猫!'), V('Con mèo phật ý, leo luôn lên đầu Bát Giới. BIẾT làm là 会!', 'The cat takes offence, and climbs onto Pigsy’s head instead. CAN is 会!'), V('Con mèo cầm vô lăng, bóp còi inh ỏi. TRÈO CÂY là 爬树.', 'The cat takes the wheel and blows the horn. To CLIMB A TREE is 爬树.')], got, ['猫', '会', '爬树']) },
  { slots: [['小鸟', '小猫'], ['长大', '回家'], ['吧', '了']], want: ['小猫', '长大', '了'], about: ['猫', GROW, '了'], line: lineOf('l3s38_grown'), does: grownAct,
    say: V('Hôm qua đứng tới vạch hai, hôm nay chạm vạch bảy. Nói: MÈO CON LỚN RỒI!', 'It used to reach the second mark, and now it reaches the seventh. Say: THE KITTEN HAS GROWN UP!'), said: V('Ghi vào sổ rồi! Khách kéo tới vây quanh gấu trúc.', 'It is in the book! And the visitors crowd round the panda.'),
    gag: got => told(got.join(''), got[2] === '了' ? `${{ 小鸟: 'Chim non', 小猫: 'Mèo con' }[got[0]]} ${{ 长大: 'lớn', 回家: 'về nhà' }[got[1]]} rồi.` : `${{ 小鸟: 'Chim non', 小猫: 'Mèo con' }[got[0]]}, ${{ 长大: 'lớn lên', 回家: 'về nhà' }[got[1]]} đi!`, got[2] === '了' ? `The ${{ 小鸟: 'little bird', 小猫: 'kitten' }[got[0]]} has ${{ 长大: 'grown up', 回家: 'gone home' }[got[1]]}.` : `${{ 长大: 'Grow up', 回家: 'Go home' }[got[1]]}, ${{ 小鸟: 'little bird', 小猫: 'kitten' }[got[0]]}!`, [
      V('Con chim nhìn lại đôi cánh bé xíu của mình. MÈO là 猫!', 'The bird looks at its own tiny wings. A CAT is 猫!'), V('Con mèo xách túi đi về. LỚN LÊN là 长大, đọc zhǎng!', 'The kitten packs its bag and leaves. To GROW UP is 长大, said zhǎng!'), V('Con mèo gồng hết sức mà chẳng cao thêm chút nào. Việc đã xong thì dùng 了.', 'The kitten strains as hard as it can, and is no taller. For what has happened already, use 了.')], got, ['小猫', '长大', '了']) },
  { slots: [['他们', '大家'], ['不', '都'], ['喜爱它', '害怕它']], want: ['大家', '都', '喜爱它'], about: ['大家', '都', '喜爱'], line: lineOf('l3s38_loved'), does: grownAct,
    say: V('Bốn người, bốn trái tim. Nói với gấu trúc: MỌI NGƯỜI ĐỀU YÊU QUÝ NÓ!', 'Four people, four hearts. Say it: EVERYBODY LOVES IT!'),
    gag: got => told(got.join(''), `${{ 他们: 'Họ', 大家: 'Mọi người' }[got[0]]} ${{ 不: 'không', 都: 'đều' }[got[1]]} ${{ 喜爱它: 'yêu quý nó', 害怕它: 'sợ nó' }[got[2]]}.`, `${{ 他们: 'They', 大家: 'Everybody' }[got[0]]} ${got[1] === '不' ? { 喜爱它: 'does not love it', 害怕它: 'is not afraid of it' }[got[2]] : { 喜爱它: 'loves it', 害怕它: 'is afraid of it' }[got[2]]}.`.replace('They does not', 'They do not').replace('They is', 'They are').replace('They loves', 'They all love').replace('They are afraid', 'They are all afraid'), [
      V('“Họ là ai?” Khách nhìn nhau. MỌI NGƯỜI là 大家!', '“Who are they?” The visitors look at each other. EVERYBODY is 大家!'), V('Gấu trúc cụp tai xuống. Ai CŨNG thế thì dùng 都!', 'The panda’s ears droop. When it is true of ALL of them, use 都!'), V('Khách chạy mất dép. YÊU QUÝ là 喜爱.', 'The visitors run out of their shoes. To LOVE is 喜爱.')], got, ['大家', '都', '喜爱它']) },
];

const THREE: Record<string, Step> = {
  l3s38c_intro: park(halves(tell({
    who: 'villager', name: () => KEEPER, line: () => 'l3s38_climb', next: 'l3s38c_teach1', watch: ROOM,
    enter: () => { fresh(); show('pkstill', -2, -3.9, .82); panda(.5, -2.7, { r: -.2 }); keeper(2.3, -2.6, { r: -.3 }); place(4.9, .7); },
    text: () => V('Cái bóng nhỏ trèo cây như một con mèo. Nhưng gấu trúc lớn thì to gấp đôi cái cây ấy rồi! Trong nhà người trông thú có hai bức ảnh, không ghi ngày. Có phải hai con gấu trúc không?', 'The small shadow climbs its tree like a cat. But the big panda is far too large for that tree! In the keeper’s hut there are two pictures without a date. Are there two pandas?'),
  }))),
  l3s38c_teach1: park(teach({
    who: 'sandy', next: 'l3s38c_signs1',
    list: [
      { ch: '爬', word: '爬', say: V('Móng vuốt 爪 bám chặt vào thân cây: TRÈO!', 'Claws, 爪, hold on to the trunk: to CLIMB!'), does: alone('pkclimb') },
      { ch: '跳', word: '跳', only: PARTS.跳, say: V('Bàn chân 足 ở bên trái, đạp một cái: NHẢY!', 'A foot, 足, is on the left. One push, and JUMP!'), does: alone('pkjump') },
      { ch: '长', word: GROW, say: V('Chữ 长 này đọc zhǎng: LỚN LÊN! Đọc cháng thì là dài, một chữ khác nghĩa.', 'Here 长 is said zhǎng: to GROW! Said cháng it means long, and that is another word.'), does: alone('pkgrown') },
    ],
    after: V('爬 là trèo, 跳 là nhảy, 长 (zhǎng) là lớn lên.', '爬 is to climb, 跳 to jump, 长 (zhǎng) to grow.'),
  })),
  l3s38c_signs1: park(impostor({
    who: 'sandy', words: ['爬', '跳', GROW], next: 'l3s38c_hear1',
    say: V('Ai đó dán lộn chú thích của mấy bức ảnh cũ. Chú thích nào sai?', 'Somebody has mixed up the captions of the old pictures. Which caption is wrong?'),
    after: V('Ảnh nào chú thích nấy! Giờ nghe khách kể chuyện.', 'Every picture has its own caption! Now listen to the visitors.'),
    rounds: [
      { said: V('Đúng! Con này còn bé xíu: 没长大. Thêm lượt nữa.', 'Right! This one is still tiny: 没长大. Once more.'), stands: [
        { hz: '爬树', under: thing('pkclimb', .63), no: V('Con mèo leo lên thân cây: 爬树 đúng rồi.', 'The cat goes up the trunk: 爬树 is right.'), words: ['爬'] },
        { hz: '长大了', under: thing('pksmall', .95), lies: true, truth: '没长大', words: [GROW] },
        { hz: '跳得高', under: thing('pkjump', .9), no: V('Nhảy qua cả cái xà: 跳得高 đúng rồi.', 'Right over the bar: 跳得高 is right.'), words: ['跳'] },
      ] },
      { said: V('Đúng! Nó nhảy qua xà: 跳得高, không phải 爬树. Lượt cuối.', 'Right! It jumps over the bar: 跳得高, and not 爬树. Last one.'), stands: [
        { hz: '爬树', under: thing('pkjump', .9), lies: true, truth: '跳得高', words: ['跳', '爬'] },
        { hz: '长大了', under: thing('pkgrown', .85), no: V('Ngày trước bé, bây giờ to: 长大了 đúng rồi.', 'Small then, big now: 长大了 is right.'), words: [GROW] },
        { hz: '在树下', under: thing('pktree', .63), no: V('Có người đứng dưới gốc cây: 在树下 đúng rồi.', 'Somebody stands under a tree: 在树下 is right.'), words: ['爬'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '长大了', under: thing('pkgrown', .85), no: V('Ngày trước bé, bây giờ to: 长大了 đúng rồi.', 'Small then, big now: 长大了 is right.'), words: [GROW] },
        { hz: '跳得高', under: thing('pkjump', .9), no: V('Nhảy qua cả cái xà: 跳得高 đúng rồi.', 'Right over the bar: 跳得高 is right.'), words: ['跳'] },
        { hz: '跳下来', under: thing('pkclimb', .63), lies: true, truth: '爬上去', words: ['爬', '跳'] },
      ] },
    ],
  })),
  l3s38c_hear1: park(hearFour({
    row: YOUNG, calls: YOUNG_CALLS, next: 'l3s38c_ink1', name: () => SOMEBODY, stand: () => {},
    label: V('Nghe rồi tìm đúng ảnh', 'Listen and find the picture'), button: V('Ảnh này', 'This picture'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Khách kể lại những gì họ từng thấy. Nghe rồi tới đúng cảnh ấy!', 'The visitors tell you what they once saw. Listen, and go to the right scene!'),
    after: V('Trèo, nhảy, lớn lên: bạn nghe ra cả!', 'Climbing, jumping, growing up: you heard them all!'),
  })),
  l3s38c_ink1: park(mend({
    who: 'tripitaka', words: ['爬', '跳', GROW], trace: true, hide: true, next: 'l3s38c_teach2',
    get only() { return { 跳: PARTS.跳 }; },
    holes: [
      { hz: '猫会爬树', at: 2, caption: V('mèo biết trèo cây', 'cats can climb trees'), line: '爬' },
      { hz: '跳得很高', at: 0, caption: V('nhảy rất cao', 'to jump very high'), line: '跳' },
      { hz: '小猫长大了', at: 2, caption: V('mèo con lớn rồi', 'the kitten has grown up'), line: GROW },
    ],
    say: i => [V('Chú thích phai hết mực rồi! “Mèo biết trèo cây”: 爬.', 'The ink of the captions has faded! “Cats can climb trees”: 爬.'), V('“Nhảy rất cao”: 跳.', '“To jump very high”: 跳.'), V('“Mèo con lớn rồi”: 长, đọc zhǎng.', '“The kitten has grown up”: 长, said zhǎng.')][i],
    after: V('Chú thích đã rõ. Nhưng người trông thú vẫn chưa dám nhìn hai bức ảnh.', 'The captions are clear. But the keeper still does not dare to look at the two pictures.'),
  })),
  l3s38c_teach2: park(teach({
    who: 'tripitaka', next: 'l3s38c_read',
    list: [
      { ch: '常', word: '常见', say: V('常 thường + 见 thấy: ngày nào cũng thấy, THƯỜNG GẶP!', '常 often + 见 to see: you see it every day, COMMON!'), does: alone('pkcommon') },
      { ch: '喜', word: '喜爱', say: V('喜 của 喜欢 + 爱 yêu: YÊU QUÝ!', 'The 喜 of 喜欢 + 爱 love: to be very FOND of!'), does: alone('pkloved') },
      { ch: '怕', word: '害怕', say: V('Trái tim 忄 đập thình thịch, mặt trắng 白 bệch: SỢ!', 'A heart 忄 that pounds, a face gone white 白: AFRAID!'), does: alone('pkafraid') },
    ],
    after: V('常见 là thường gặp, 喜爱 là yêu quý, 害怕 là sợ.', '常见 is common, 喜爱 to be fond of, 害怕 to be afraid.'),
  })),
  l3s38c_read: park(readTo({
    who: 'sandy', name: V('Lời ghi trong sổ', 'A note in the keeper’s book'), label: V('Đọc rồi tới đúng chỗ', 'Read and go there'), button: V('Chỗ này', 'This one'), words: ['常见', '喜爱', '害怕'], row: FEEL, next: 'l3s38c_hear2',
    say: V('Người trông thú cho xem cuốn sổ cũ. Mỗi lời ghi nói về cảnh nào?', 'The keeper shows you an old book. Which scene does each note mean?'),
    after: V('Đọc hết rồi! Khách lại kể tiếp.', 'You read them all! And the visitors have more to tell.'),
    notices: [
      { line: 'l3s38_common', words: ['常见'], need: 'common', meant: FEELS.common, said: V('Đúng đàn chim! Lời tiếp theo.', 'The flock of birds! Next note.') },
      { line: 'l3s38_loved', words: ['喜爱'], need: 'loved', meant: FEELS.loved, said: V('Đúng con gấu trúc được yêu! Còn một lời.', 'The panda that they love! One left.') },
      { line: 'l3s38_afraid', words: ['害怕'], need: 'afraid', meant: FEELS.afraid, said: V('', '') },
    ],
  })),
  l3s38c_hear2: park(hearFour({
    row: FEEL, calls: FEEL_CALLS, next: 'l3s38c_say', name: () => SOMEBODY, stand: () => {},
    label: V('Nghe rồi tìm đúng cảnh', 'Listen and find the scene'), button: V('Cảnh này', 'This scene'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Nghe khách nói, rồi tới đúng cảnh họ nhắc tới!', 'Listen to the visitors, and go to the scene that they speak of!'),
    after: V('Ai sợ, ai yêu, con gì thường gặp: bạn nghe ra cả!', 'Who is afraid, who is loved, and what is common: you heard them all!'),
  })),
  l3s38c_say: park(counted(() => { turnC = 0; }, errands(beside(askGrown), {
    who: 'wukong', words: ['猫', '会', '爬', GROW, '了', '大家', '都', '喜爱'], whole: true, next: 'l3s38c_ink2',
    after: V('Gấu trúc vểnh tai lên nghe, rồi vẫy tay với mọi người.', 'The panda pricks up its ears, and waves to everybody.'), rounds: GROWN_ASKS,
  }))),
  l3s38c_ink2: park(mend({
    who: 'tripitaka', words: ['常见', '喜爱', '害怕'], hide: true, next: 'l3s38c_dates',
    holes: [
      { hz: '很常见', at: 1, caption: V('rất thường gặp', 'very common'), line: '常见' },
      { hz: '都喜爱它', at: 1, caption: V('đều yêu quý nó', 'they all love it'), line: '喜爱' },
      { hz: '别害怕', at: 2, caption: V('đừng sợ', 'don’t be afraid'), line: '害怕' },
    ],
    say: i => [V('Viết mấy lời cho người trông thú, từ trí nhớ! “Rất thường gặp”: 常.', 'Write a few words for the keeper, from memory! “Very common”: 常.'), V('“Đều yêu quý nó”: 喜.', '“They all love it”: 喜.'), V('“Đừng sợ”: 怕.', '“Don’t be afraid”: 怕.')][i],
    after: V('Người trông thú đọc 别害怕, rồi từ từ quay lại nhìn tường ảnh.', 'The keeper reads 别害怕, and slowly turns to the pictures on the wall.'),
  })),
  l3s38c_dates: park(datesStep()),
  l3s38c_pig: park(readable(lies({
    words: [GROW, '常见', '喜爱', '跳'], next: 'l3s38c_film',
    say: V('Lượt hai: Bát Giới thuyết minh ảnh cũ. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: Pigsy explains the old pictures. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới đòi treo thêm ảnh hồi bé của mình. Tròn y như bây giờ!', 'Pigsy wants his own baby picture on the wall. He was just as round then!'),
    rounds: [
      { line: lineOf('l3s38_loved'), honest: true, words: ['喜爱'], no: V('Ai cũng giơ tay, trái tim bay đầy: 大家都喜爱它 là đúng!', 'Hands up, and hearts in the air: 大家都喜爱它 is true!'), scene: () => show('pkloved', 1.4, .1) },
      { line: lineOf('l3s38_grown'), honest: false, words: [GROW], no: V('Con mèo này còn bé xíu bên cây thước: chưa 长大 đâu!', 'This kitten is still tiny beside the ruler: it has not 长大!'), scene: () => show('pksmall', 1.4, .1) },
      { line: lineOf('l3s38_common'), honest: false, words: ['常见'], no: V('Con chim đuôi bảy màu này, cả đời mới gặp một lần: không 常见!', 'You see a bird with such a tail once in a lifetime: it is not 常见!'), scene: () => show('pkrare', 1.4, .1) },
      { line: lineOf('l3s38_jump'), honest: true, words: ['跳'], no: V('Nhảy qua cả cái xà: 它跳得很高 là đúng!', 'Right over the bar: 它跳得很高 is true!'), scene: () => show('pkjump', 1.4, .1) },
    ],
  }))),
  l3s38c_film: park(halves(tell({
    who: 'villager', name: () => KEEPER, line: () => 'l3s38_grew', next: 'l3s38c_end', watch: ROOM,
    enter: () => { hour(.8); show(save.at[PAIR] ? 'pkpair' : 'pkstill', -2.2, -3.9, .82); show('pkcalendar', 3.1, -3.7, .8); panda(-.05, -2.9, { r: -.1, mood: 'cheer' }); keeper(1.3, -2.4, { r: .1, mood: 'wave' }); place(4.9, .7); sfx.good(); },
    text: () => V('Hai bức ảnh chụp cùng một con gấu trúc, cách nhau nhiều năm. Hai cái bóng giờ cử động vào hai ngày khác nhau. Người trông thú đưa bạn một tờ lịch: cả bốn mùa đều in vào đúng một ngày!', 'These are two pictures of the same panda, taken years apart. Now each shadow moves on a date of its own. The keeper hands you a calendar: all four seasons are printed on one single day!'),
  }))),
  l3s38c_end: park({
    who: 'wukong', read: true, apart: true, next: 'l3s39a_intro', watch: () => ROOM, card: () => wonCard(PANDA_C, g),
    buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('l3s38a_intro') }],
    enter: () => { show('pkprints', -3, -3.9, 1.05); panda(-.4, -2.7, { r: -.1, mood: 'cheer' }); keeper(1.9, -2.6, { r: -.4, mood: 'wave' }); place(4.9, .7); tomorrow(...PANDA_C); sfx.win(); later(.6, () => say(lineOf('l3s38_grew'))); },
    say: V('Hai dấu chân đã có ngày tháng. Nhưng làm sao xuân, hạ, thu, đông lại rơi vào cùng một ngày? Mai mình đi xem nhé!', 'Both paw prints have their dates. But how can spring, summer, autumn and winter fall on one and the same day? To be continued!'),
  }),
};

for (const [steps, from] of [[ONE, 'l3s38a_intro'], [TWO, 'l3s38b_intro'], [THREE, 'l3s38c_intro']] as const) onMeadow(steps, from, V('Cái bóng thứ hai của gấu trúc', 'The panda’s second shadow'));
