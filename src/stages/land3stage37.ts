// The Coat with Nobody in It (design/stage-37-plan.md): Stage 37, in Land 3 (HSK 3), in a tailor's workshop full of puppets.
// Chapter 37A reads the garment order and counts shoes in pairs. Chapter 37B fits a coat by its length, whatever its colour, and measures a paper figure.
// Chapter 37C changes a painted puppet until it is like the outline, and finds a paw print in the lining. Only the two cloth cats are ever called chubby or thin.
import { say, sfx } from '../audio';
import { lineOf } from '../content/content';
import type { Both } from '../game/types';
import { PARTS, wonCard } from '../play/cards';
import { byEar, type Heard } from '../play/craft';
import { hour, onMeadow, place } from '../play/meadow/life';
import { tomorrow } from '../play/meadow/support';
import { later } from '../play/meadow/timers';
import { mend } from '../play/mend';
import { order as errands, type Errand } from '../play/order';
import { V, g, me, paint, q, solved, to, type Step, type Target } from '../play/play';
import { clearCloth, spread, type Guest, type Thing } from '../world/picnic';
import type { Cloth, Cut } from '../world/puppets';
import { burst } from '../world/scene';
import { craft, fresh, gaps, impostor, lies, poof, show, teach } from './feast';
import { counted, one, readTo, told } from './journey';
import { at, beside, readable } from './lost';
import { put, tell } from './picnic';
import { both, halves } from './school';
import { ROOM, TAILOR, hears, shine, thing } from './shop';
import { FOUR, hearFour, type Call, type Row } from './stop';

/** The new words of the three chapters (20 HSK 3 entries). */
export const COAT_A = ['衬衫', '大衣', '上衣', '短裤', '裙子', '鞋', '双'];
export const COAT_B = ['试', '合适', '短', '身高', '矮', '黄色', '蓝'];
export const COAT_C = ['头发', '脸', '胖', '瘦', '像', '难看'];

const AN = V('An An', 'An'), SOMEBODY = V('Giọng con rối', 'A puppet’s voice');
const GOLD = [0xffc23a, 0xfff1cf, 0xff8a2a], GREY = [0x8f8aa8, 0xffffff];

/** In the workshop, by lamplight. */
const room = (s: Step): Step => { const { enter } = s; return at('puppets')(Object.assign(s, { enter: () => { hour(.3); enter?.(); } })); };
const tailor = (x: number, z: number, more: Partial<Guest> = {}): void => put('tailor', x, z, more);
const an = (x: number, z: number, more: Partial<Guest> = {}): void => put('an', x, z, more);
/** Something that stands turned. */
const turned = (what: Thing, x: number, z: number, size: number, r: number): void => { spread.set(what, { x, z, size, r }); };
/** The two cloth cats at the two ends of the row, in front of nobody. */
const cats = (): void => { turned('tlfat', -2.75, -2.5, .85, .3); turned('tlthin', 2.75, -2.5, .85, -.3); };
/** Shows one thing alone while a character is taught. */
const alone = (what: Thing, size = 1.1) => (): void => { clearCloth(); show(what, 0, -2, size); shine(); };

// ---- Chapter 37A: A pair with one foot -----------------------------------------------------------------------------------------------------
const CLOTHES: Row = {
  shirt: one(0, 'tlshirt', 'Áo trắng, có cổ và cúc: 衬衫.', 'White, with a collar and buttons: 衬衫.'),
  shorts: one(1, 'tlshorts', 'Chiếc quần chỉ tới đầu gối: 短裤.', 'These only reach the knee: 短裤.'),
  coat: one(2, 'tlcoat', 'Áo dài tới gót, cổ lông: 大衣.', 'Down to the heels, with a fur collar: 大衣.'),
  top: one(3, 'tltop', 'Chiếc áo còn nguyên mác, mới tinh: 上衣.', 'It still has its tag on, brand new: 上衣.'),
};
const ORDER = {
  shirt: V('Câu này là 这件衬衫很好看: chiếc ÁO SƠ MI rất đẹp.', 'It says 这件衬衫很好看: the SHIRT looks very nice.'), coat: V('Câu này là 请穿大衣: mời mặc ÁO KHOÁC DÀI.', 'It says 请穿大衣: put on the COAT.'),
  top: V('Câu này là 上衣是新的: chiếc ÁO này mới.', 'It says 上衣是新的: the TOP is new.'), shorts: V('Câu này là 我想买短裤: muốn mua QUẦN ĐÙI.', 'It says 我想买短裤: to buy SHORTS.'),
};
const ORDER_CALLS: Call[] = [
  { need: 'coat', words: ['大衣'], short: 'l3s37_coat', full: 'l3s37_coat_not', meant: ORDER.coat },
  { need: 'top', words: ['上衣'], short: 'l3s37_top', full: 'l3s37_top_not', meant: ORDER.top },
  { need: 'shirt', words: ['衬衫'], short: 'l3s37_shirt', full: 'l3s37_shirt_not', meant: ORDER.shirt },
  { need: 'shorts', words: ['短裤'], short: 'l3s37_shorts', full: 'l3s37_shorts_not', meant: ORDER.shorts },
];

/** The shoe shelves: one shoe alone, and one, two or three pairs. */
const SHOES: Row = {
  two: one(0, 'tlpairtwo', 'Kệ này có hai đôi: 两双, bốn chiếc.', 'Two pairs on this shelf: 两双, four shoes.'),
  single: one(1, 'tlshoe', 'Chỉ có một chiếc! Phát mỗi con rối một chiếc, thế là đôi giày nhảy lò cò đi tìm nhau.', 'That is one shoe! Give each puppet one, and the pair hops about until it is together again.'),
  three: one(2, 'tlpairthree', 'Kệ này có ba đôi: 三双, sáu chiếc.', 'Three pairs on this shelf: 三双, six shoes.'),
  pair: one(3, 'tlpairone', 'Kệ này có một đôi: 一双, hai chiếc.', 'One pair on this shelf: 一双, two shoes.'),
};
const PAIR_CALLS: Call[] = [
  { need: 'two', words: ['双'], short: 'l3s37_two', full: 'l3s37_two_not', meant: V('Bạn vừa nghe 两双: HAI ĐÔI.', 'You heard 两双: TWO PAIRS.') },
  { need: 'pair', words: ['双', '鞋'], short: 'l3s37_pair', full: 'l3s37_pair_not', meant: V('Bạn vừa nghe 一双鞋: MỘT ĐÔI giày.', 'You heard 一双鞋: ONE PAIR of shoes.') },
  { need: 'three', words: ['双', '鞋'], short: 'l3s37_three', full: 'l3s37_three_not', meant: V('Bạn vừa nghe 三双鞋: BA ĐÔI giày.', 'You heard 三双鞋: THREE PAIRS of shoes.') },
];
const layShoes = (): void => { clearCloth(); for (const s of Object.values(SHOES)) s.put(s.x); };
const pairsStep = (): Step => readable(Object.assign(byEar(craft, {
  who: 'villager', kind: 'T10', words: ['双', '鞋'], from: [2.8, 4.8], folk: [], next: 'l3s37a_say', watch: FOUR, enter: layShoes, calm: layShoes,
  spots: Object.fromEntries(Object.entries(SHOES).map(([k, { x }]) => [k, { x, z: 1, y: 3.3, button: V('Lấy ở đây', 'Take these') }])),
  say: V('Các con rối đòi giày. Nghe xem mấy ĐÔI, rồi tới đúng kệ!', 'The puppets want shoes. Listen for how many PAIRS, and go to the right shelf!'),
  after: () => V('Đôi nào ra đôi nấy! Trong tiếng Trung, giày đếm bằng 双.', 'Every shoe has its partner! In Chinese, shoes are counted in 双.'),
  rounds: () => PAIR_CALLS.map((c): Heard => ({
    line: hears(c.short, c.full), need: c.need, words: c.words, win: () => sfx.good(), next: V('Đủ đôi rồi! Nghe tiếp.', 'All in pairs! Listen again.'),
    wrong: id => { if (id === 'single') { show('tlhop', -1.4, 2.1, .7); sfx.bite(); later(4, () => { spread.delete('tlhop'); }); } return both(SHOES[id].is, c.meant); },
  })),
}), { label: V('Nghe rồi đếm đôi', 'Listen and count the pairs'), name: () => SOMEBODY }));

let turnA = 0;
const askA = (): void => { tailor(-3.5, .2, { r: .4, mood: turnA === 0 ? 'wave' : '' }); show((['tlcoat', 'tlshorts', 'tlpairtwo'] as const)[turnA] ?? 'tlpairtwo', 3.6, -.3, .75); };
const actA = (_: string[], right: boolean): void => {
  clearCloth(); if (right) tailor(-1.5, .3, { r: .4, mood: 'cheer' }); else put('pigsy', -1.4, .3, { r: .3, mood: 'angry' });
  show(right ? (['tlcoat', 'tlshorts', 'tlpairtwo'] as const)[turnA] : (['tlmini', 'buns', 'tlhop'] as const)[turnA], 1.2, 0, .95); poof(right); if (right) turnA++;
};
const ASKS_A: Errand[] = [
  { slots: [['请', '别'], ['洗', '穿'], ['大衣', '裙子']], want: ['请', '穿', '大衣'], about: ['请', '穿', '大衣'], line: lineOf('l3s37_coat'), does: actA,
    say: V('Khách đầu tiên run cầm cập vì lạnh. Nói: MỜI MẶC ÁO KHOÁC DÀI!', 'The first customer shivers with cold. Say: PLEASE PUT ON THE COAT!'), said: V('Ấm rồi! Khách thứ hai nóng quá, muốn mua thứ mát hơn.', 'Warm at last! The second customer is hot, and wants something cooler.'),
    gag: got => told(got.join(''), `${{ 请: 'Mời', 别: 'Đừng' }[got[0]]} ${{ 洗: 'giặt', 穿: 'mặc' }[got[1]]} ${{ 大衣: 'áo khoác', 裙子: 'váy' }[got[2]]}.`, `${{ 请: 'Please', 别: 'Don’t' }[got[0]]} ${{ 洗: 'wash', 穿: 'put on' }[got[1]]} the ${{ 大衣: 'coat', 裙子: 'skirt' }[got[2]]}.`, [
      V('Bát Giới giằng lại, khách run to hơn. MỜI là 请!', 'Pigsy snatches it back, and the customer shivers harder. PLEASE is 请!'), V('Bát Giới xách ngay một xô nước. Ướt mà lạnh! MẶC là 穿.', 'Pigsy brings a bucket of water. Wet and cold! To PUT ON is 穿.'), V('Đẹp đấy, mà gió vẫn lùa vào chân. ÁO KHOÁC là 大衣.', 'Very pretty, and very draughty. A COAT is 大衣.')], got, ['请', '穿', '大衣']) },
  { slots: [['猫', '我'], ['想买', '想吃'], ['短裤', '衬衫']], want: ['我', '想买', '短裤'], about: ['我', '买', '短裤'], line: lineOf('l3s37_shorts'), does: actA,
    say: V('Trời nóng, thứ mát nhất treo trên giá chỉ dài tới đầu gối. Nói: TÔI MUỐN MUA QUẦN ĐÙI!', 'It is hot, and the coolest thing on the rack only reaches the knee. Say: I WANT TO BUY SHORTS!'), said: V('Bán được rồi! Khách còn khoe hai cái hộp giày.', 'Sold! And the customer shows off two shoe boxes.'),
    gag: got => told(got.join(''), `${{ 猫: 'Con mèo', 我: 'Tôi' }[got[0]]} ${{ 想买: 'muốn mua', 想吃: 'muốn ăn' }[got[1]]} ${{ 短裤: 'quần đùi', 衬衫: 'áo sơ mi' }[got[2]]}.`, `${{ 猫: 'The cat wants', 我: 'I want' }[got[0]]} to ${{ 想买: 'buy', 想吃: 'eat' }[got[1]]} ${{ 短裤: 'shorts', 衬衫: 'a shirt' }[got[2]]}.`, [
      V('Con mèo vải ngơ ngác lộn túi ra: không có tiền. TÔI là 我!', 'The cloth cat turns out its pockets: no money. I is 我!'), V('Bát Giới cắn thử một miếng, nhè ra cái cúc. MUA là 买.', 'Pigsy takes a bite, and spits out a button. To BUY is 买.'), V('Lại thêm một lớp áo nữa! QUẦN ĐÙI là 短裤.', 'One more thing to sweat in! SHORTS are 短裤.')], got, ['我', '想买', '短裤']) },
  { slots: [['我', '他们'], ['买了', '吃了'], ['一双', '两双']], want: ['我', '买了', '两双'], about: ['我', '买', '双'], line: lineOf('l3s37_two'), does: actA,
    say: V('Hai kệ đầy, mỗi kệ một đôi. Khoe đi: TÔI ĐÃ MUA HAI ĐÔI!', 'Two shelves are full, with a pair on each. Show them off: I BOUGHT TWO PAIRS!'),
    gag: got => told(got.join(''), `${{ 我: 'Tôi', 他们: 'Họ' }[got[0]]} đã ${{ 买了: 'mua', 吃了: 'ăn' }[got[1]]} ${{ 一双: 'một đôi', 两双: 'hai đôi' }[got[2]]}.`, `${{ 我: 'I', 他们: 'They' }[got[0]]} ${{ 买了: 'bought', 吃了: 'ate' }[got[1]]} ${{ 一双: 'one pair', 两双: 'two pairs' }[got[2]]}.`, [
      V('Bà thợ may gói giày đưa cho người khác mất rồi! TÔI là 我.', 'The tailor wraps them up for somebody else! I is 我.'), V('Bát Giới ợ một tiếng, mùi da thuộc. MUA là 买.', 'Pigsy burps, and it smells of leather. To BUY is 买.'), V('Đôi còn lại nhảy lò cò đuổi theo bạn. HAI ĐÔI là 两双!', 'The pair you forgot comes hopping after you. TWO PAIRS is 两双!')], got, ['我', '买了', '两双']) },
];

const ONE: Record<string, Step> = {
  l3s37a_intro: room(halves(tell({
    who: 'villager', name: () => AN, line: () => 'l3s37_whose', next: 'l3s37a_teach1', watch: ROOM,
    enter: () => { fresh(); show('tlpattern', 0, -4.6, .95); cats(); an(-1.35, -2.8, { r: .3, mood: 'wave' }); tailor(1.35, -2.8, { r: -.3 }); place(5, .8); },
    text: () => V('Mẫu cắt trong nắp hộp dẫn tới một xưởng rối: hình người bị cắt mất, chỉ còn đôi giày giấy. Bà thợ may khoe may được người to bằng cái nhà. An An hỏi một câu mà chưa ai hỏi: áo này của ai?', 'The pattern in the lid leads to a puppet workshop: the person is cut out, and only two paper shoes are left. The tailor can make them as tall as a house. An asks what nobody has asked: whose coat is it?'),
  }))),
  l3s37a_teach1: room(teach({
    who: 'sandy', next: 'l3s37a_read',
    list: [
      { ch: '衬', word: '衬衫', only: PARTS.衬, say: V('衤 là quần áo, có sẵn bên trái. Viết 寸: 衬. Với 衫 thành ÁO SƠ MI!', '衤, clothes, is on the left. Write 寸: 衬. With 衫 it is a SHIRT!'), does: alone('tlshirt') },
      { ch: '衣', word: '大衣', say: V('衣 là áo, như trong 衣服. 大衣, áo to: ÁO KHOÁC DÀI!', '衣 is clothing, as in 衣服. 大衣, the big one: an OVERCOAT!'), does: alone('tlcoat', 1) },
      { ch: '上', word: '上衣', say: V('上 trên + 衣 áo: đồ mặc nửa người trên, 上衣!', '上 up + 衣 clothes: what goes on your upper half, a TOP!'), does: alone('tltop') },
      { ch: '裤', word: '短裤', only: [5, 6, 7, 8, 9, 10, 11], say: V('Lại là 衤! Viết 库: 裤, quần. 短裤 là QUẦN ĐÙI!', '衤 again! Write 库: 裤, trousers. 短裤 are SHORTS!'), does: alone('tlshorts') },
    ],
    after: V('衬衫 là áo sơ mi, 大衣 áo khoác dài, 上衣 áo, 短裤 quần đùi.', '衬衫 is a shirt, 大衣 an overcoat, 上衣 a top, 短裤 shorts.'),
  })),
  l3s37a_read: room(readTo({
    who: 'sandy', name: V('Phiếu đặt may', 'The garment order'), label: V('Đọc rồi tìm đúng món', 'Read and find it'), button: V('Món này', 'This one'), words: ['衬衫', '大衣', '上衣', '短裤'], row: CLOTHES, next: 'l3s37a_hear1',
    say: V('Phiếu đặt may có bốn dòng. Mỗi dòng nói về món nào trên giá?', 'There are four lines on the garment order. Which thing on the rack does each one mean?'),
    after: V('Đủ bốn món! Mấy con rối trên giá bắt đầu xì xào.', 'All four are found! And the puppets on the rack begin to whisper.'),
    notices: [
      { line: 'l3s37_shirt', words: ['衬衫'], need: 'shirt', meant: ORDER.shirt, said: V('Đúng áo sơ mi! Dòng tiếp theo.', 'The shirt! Next line.') },
      { line: 'l3s37_shorts', words: ['短裤'], need: 'shorts', meant: ORDER.shorts, said: V('Đúng quần đùi! Dòng tiếp theo.', 'The shorts! Next line.') },
      { line: 'l3s37_top', words: ['上衣'], need: 'top', meant: ORDER.top, said: V('Đúng chiếc áo mới! Còn một dòng.', 'The new top! One left.') },
      { line: 'l3s37_coat', words: ['大衣'], need: 'coat', meant: ORDER.coat, said: V('', '') },
    ],
  })),
  l3s37a_hear1: room(hearFour({
    row: CLOTHES, calls: ORDER_CALLS, next: 'l3s37a_ink1', name: () => SOMEBODY, stand: () => {},
    label: V('Nghe rồi tìm đúng món', 'Listen and find it'), button: V('Món này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Mỗi con rối nói về một món đồ. Nghe rồi tới đúng món!', 'Every puppet talks about one thing on the rack. Listen, and go to it!'),
    after: V('Con rối nào cũng gật gù: bạn nghe đúng cả!', 'All the puppets nod: you heard them right!'),
  })),
  l3s37a_ink1: room(mend({
    who: 'tripitaka', words: ['衬衫', '大衣', '上衣', '短裤'], trace: true, hide: true, next: 'l3s37a_teach2',
    get only() { return { 衫: PARTS.衫, 裤: [5, 6, 7, 8, 9, 10, 11] }; },
    holes: [
      { hz: '这件衬衫', at: 3, caption: V('chiếc áo sơ mi này', 'this shirt'), line: '衬衫' },
      { hz: '穿大衣', at: 2, caption: V('mặc áo khoác dài', 'put on the coat'), line: '大衣' },
      { hz: '新上衣', at: 1, caption: V('áo mới', 'a new top'), line: '上衣' },
      { hz: '买短裤', at: 2, caption: V('mua quần đùi', 'buy shorts'), line: '短裤' },
    ],
    say: i => [V('Bát Giới là phiếu đặt may, chữ cháy mất mấy chỗ! “Chiếc áo sơ mi này”: 衫.', 'Pigsy ironed the order, and burnt holes in it! “This shirt”: 衫.'), V('“Mặc áo khoác dài”: 衣.', '“Put on the coat”: 衣.'), V('“Áo mới”: 上.', '“A new top”: 上.'), V('“Mua quần đùi”: 裤.', '“Buy shorts”: 裤.')][i],
    after: V('Phiếu đã lành. Còn mặt sau: váy và giày!', 'The order is whole again. Now for its other side: a skirt, and shoes!'),
  })),
  l3s37a_teach2: room(teach({
    who: 'tripitaka', next: 'l3s37a_signs',
    list: [
      { ch: '裙', word: '裙子', only: PARTS.裙, say: V('衤 + 君: 裙子 là cái VÁY. Nghe như “quần”, mà không phải quần đâu!', '衤 + 君 for the sound: 裙子 is a SKIRT!'), does: alone('tlskirt') },
      { ch: '鞋', word: '鞋', only: PARTS.鞋, say: V('革 là da, có sẵn bên trái. Viết 圭: 鞋, GIÀY!', '革, leather, is on the left. Write 圭: 鞋, a SHOE!'), does: alone('tlshoe') },
      { ch: '双', word: '双', say: V('又 và thêm một 又 nữa: 双, một ĐÔI!', '又 and one more 又: 双, a PAIR!'), does: alone('tlpairone', .95) },
    ],
    after: V('裙子 là váy, 鞋 là giày, 双 là đôi: 一双鞋.', '裙子 is a skirt, 鞋 a shoe, 双 a pair: 一双鞋.'),
  })),
  l3s37a_signs: room(impostor({
    who: 'sandy', words: ['裙子', '鞋', '大衣', '短裤'], next: 'l3s37a_pairs',
    say: V('Mèo vải chơi đùa làm nhãn rơi lung tung. Nhãn nào treo sai?', 'The cloth cats have been playing with the labels. Which one hangs in the wrong place?'),
    after: V('Nhãn đúng hết! Giờ tới tủ giày.', 'All the labels are right! Now for the shoe shelves.'),
    rounds: [
      { said: V('Đúng! Dài và xòe ra: 裙子. Thêm lượt nữa.', 'Right! Long, and wide at the foot: 裙子. Once more.'), stands: [
        { hz: '鞋', under: thing('tlshoe', .95), no: V('Thứ xỏ vào chân: 鞋 đúng rồi.', 'It goes on your foot: 鞋 is right.'), words: ['鞋'] },
        { hz: '大衣', under: thing('tlcoat', .9), no: V('Dài tới gót, cổ lông: 大衣 đúng rồi.', 'Down to the heels, with fur: 大衣 is right.'), words: ['大衣'] },
        { hz: '短裤', under: thing('tlskirt', .95), lies: true, truth: '裙子', words: ['短裤', '裙子'] },
      ] },
      { said: V('Đúng! Có hai ống, chỉ tới đầu gối: 短裤. Lượt cuối.', 'Right! Two legs, down to the knee: 短裤. Last one.'), stands: [
        { hz: '裙子', under: thing('tlshorts', .95), lies: true, truth: '短裤', words: ['裙子', '短裤'] },
        { hz: '裙子', under: thing('tlskirt', .95), no: V('Đây đúng là váy: 裙子. Tấm kia mới treo sai!', 'This really is a skirt: 裙子. It is the other one that lies!'), words: ['裙子'] },
        { hz: '衬衫', under: thing('tlshirt', .95), no: V('Có cổ và cúc: 衬衫 đúng rồi.', 'A collar and buttons: 衬衫 is right.'), words: ['裙子'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '短裤', under: thing('tlshorts', .95), no: V('Hai ống ngắn: 短裤 đúng rồi.', 'Two short legs: 短裤 is right.'), words: ['短裤'] },
        { hz: '大衣', under: thing('tlshoe', .95), lies: true, truth: '鞋', words: ['大衣', '鞋'] },
        { hz: '裙子', under: thing('tlskirt', .95), no: V('Dài và xòe ra: 裙子 đúng rồi.', 'Long, and wide at the foot: 裙子 is right.'), words: ['裙子'] },
      ] },
    ],
  })),
  l3s37a_pairs: room(pairsStep()),
  l3s37a_say: room(counted(() => { turnA = 0; }, errands(beside(askA), {
    who: 'wukong', words: ['请', '穿', '大衣', '我', '买', '短裤', '双'], whole: true, next: 'l3s37a_ink2',
    after: V('Ba khách hài lòng! Bà thợ may đếm giày: chẵn đôi cả.', 'Three happy customers! The tailor counts the shoes: all in pairs.'), rounds: ASKS_A,
  }))),
  l3s37a_ink2: room(mend({
    who: 'tripitaka', words: ['裙子', '鞋', '双'], hide: true, next: 'l3s37a_pig',
    get only() { return { 裙: PARTS.裙, 鞋: PARTS.鞋 }; },
    holes: [
      { hz: '裙子很长', at: 0, caption: V('váy rất dài', 'the skirt is very long'), line: '裙子' },
      { hz: '我的鞋呢', at: 2, caption: V('giày của tôi đâu', 'where are my shoes'), line: lineOf('l3s37_shoe') },
      { hz: '买了两双', at: 3, caption: V('đã mua hai đôi', 'bought two pairs'), line: '双' },
    ],
    say: i => [V('Viết hóa đơn từ trí nhớ! “Váy rất dài”: 裙.', 'Write the bill, from memory! “The skirt is very long”: 裙.'), V('“Giày của tôi đâu”: 鞋.', '“Where are my shoes”: 鞋.'), V('“Đã mua hai đôi”: 双.', '“Bought two pairs”: 双.')][i],
    after: V('Hóa đơn xong! Bát Giới xin làm người bán hàng.', 'The bill is done! And Pigsy wants to run the shop.'),
  })),
  l3s37a_pig: room(readable(lies({
    words: ['双', '鞋', '裙子', '上衣', '短裤'], next: 'l3s37a_end',
    say: V('Đổi vai: Bát Giới bán hàng, bạn kiểm tra. Khớp thì tới 对, không khớp thì tới 不对!', 'Change of roles: Pigsy sells, and you check. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới bị trừ lương, bằng một chiếc giày. Chỉ một chiếc thôi.', 'Pigsy is paid with a shoe. Just the one.'),
    rounds: [
      { line: lineOf('l3s37_is_pair'), honest: false, words: ['双', '鞋'], no: V('Chỉ có một chiếc thôi! Một đôi, 一双, là hai chiếc.', 'There is only one shoe! A pair, 一双, is two of them.'), scene: () => show('tlshoe', 1.4, .1) },
      { line: lineOf('l3s37_skirt'), honest: true, words: ['裙子'], no: V('Chiếc váy dài chấm đất: 这条裙子很长 là đúng!', 'The skirt reaches the ground: 这条裙子很长 is true!'), scene: () => show('tlskirt', 1.4, .1) },
      { line: lineOf('l3s37_top'), honest: true, words: ['上衣'], no: V('Áo còn nguyên mác, sáng lấp lánh: 上衣是新的 là đúng!', 'The tag is still on, and it sparkles: 上衣是新的 is true!'), scene: () => show('tltop', 1.4, .1) },
      { line: lineOf('l3s37_is_shorts'), honest: false, words: ['短裤'], no: V('Có tay, có cổ, có cúc: đó là 衬衫, không phải 短裤!', 'It has sleeves, a collar and buttons: that is a 衬衫, not 短裤!'), scene: () => show('tlshirt', 1.4, .1) },
    ],
  }))),
  l3s37a_end: room({
    who: 'wukong', read: true, apart: true, next: 'l3s37b_intro', watch: () => ROOM, card: () => wonCard(COAT_A, g),
    enter: () => { show('tlcoat', -.55, -4.2, .95); cats(); tailor(.8, -2.7, { r: -.2, mood: 'cheer' }); place(4.9, .6); tomorrow(...COAT_A); sfx.win(); },
    say: V('Bộ đồ đã đủ: áo, quần, và một đôi giày đi cùng nhau. Nhưng chiếc áo khoác thì treo không, chưa có ai bên trong. Nghỉ ở đây hay thử áo luôn?', 'The outfit is complete, and both shoes are together. But the coat hangs there with nobody in it. Rest here, or go on to the fitting?'),
  }),
};

// ---- Chapter 37B: A very short table ---------------------------------------------------------------------------------------------------------
const FITTING: Row = {
  height: one(0, 'tlheight', 'Thước đo người giấy: 1.6. Đó là 身高.', 'A measure beside the paper figure: 1.6. That is 身高.'),
  fit: one(1, 'tlfit', 'Áo vừa in, có dấu tích xanh: 合适.', 'The coat sits well, with a green tick: 合适.'),
  short: one(2, 'tlshort', 'Ống quần hở cả cổ chân: 短.', 'The legs end far above the ankles: 短.'),
  try: one(3, 'tltry', 'Người này ướm áo trước gương: 试.', 'This one holds a coat up at the mirror: 试.'),
};
const FIT = {
  try: V('Câu này là 我想试一下: muốn THỬ một chút.', 'It says 我想试一下: to TRY it on.'), fit: V('Câu này là 大小很合适: cỡ rất VỪA.', 'It says 大小很合适: the size FITS.'),
  short: V('Câu này là 这条裤子太短了: quần NGẮN quá.', 'It says 这条裤子太短了: the trousers are too SHORT.'), height: V('Câu này là 她的身高是一米六: CHIỀU CAO một mét sáu.', 'It says 她的身高是一米六: a HEIGHT of one metre sixty.'),
};
const FIT_CALLS: Call[] = [
  { need: 'short', words: ['短'], short: 'l3s37_short', full: 'l3s37_short_not', meant: FIT.short },
  { need: 'height', words: ['身高'], short: 'l3s37_height', full: 'l3s37_height_not', meant: FIT.height },
  { need: 'try', words: ['试'], short: 'l3s37_try', full: 'l3s37_try_not', meant: FIT.try },
  { need: 'fit', words: ['合适'], short: 'l3s37_size', full: 'l3s37_size_not', meant: FIT.fit },
];

/** The fitting: one coat ends at the red line of the paper silhouette. The cloths change with every round and every visit, so that no colour is ever the answer. */
const FITS: { who: 'a' | 'b'; coats: Cut[]; right: Cut; off: Partial<Record<Cut, Both>> }[] = [
  { who: 'a', coats: ['m', 's', 'l'], right: 'm', off: { s: V('太短了! Gấu áo còn cách vạch đỏ cả gang tay.', '太短了! The hem ends far above the red line.'), l: V('太长了! Áo trùm quá vạch đỏ, vấp ngã mất.', '太长了! It hangs below the red line. Somebody will trip!') } },
  { who: 'b', coats: ['m', 'x', 'l'], right: 'l', off: { m: V('太短了! Cỡ này vừa người trước, mà người này cao hơn.', '太短了! This cut fitted the last one, but this figure is taller.'), x: V('太长了! Gấu áo quét sàn luôn.', '太长了! The hem sweeps the floor.') } },
];
const DYES: Cloth[] = ['y', 'b', 'g'];
let visits = 0;
const fitStep = (): Step => {
  let r = 0, still = false, on: Cut | null = null; const dye = (c: Cut): Cloth => DYES[(FITS[r].coats.indexOf(c) + r + visits) % 3], X = (i: number): number => [-3.8, 1.35, 3.8][i];
  /** Where each coat hangs; the pegs change with every visit too. */
  const pegs = (): Cut[] => { const { coats } = FITS[r]; return coats.map((_, i) => coats[(i + visits) % 3]); };
  const lay = (): void => { clearCloth(); const f = FITS[r]; show(on ? `tlsil${f.who}${on}${dye(on)}` : `tlsil${f.who}n`, -1.3, -.5, 1.1); pegs().forEach((c, i) => { if (c !== on) show(`tlhang${c}${dye(c)}`, X(i), .1, .8); }); };
  return {
    who: 'villager', name: () => TAILOR, label: V('Thử áo cho người giấy', 'Fit the paper figure'), next: 'l3s37b_teach2', max: 4, apart: true, watch: () => FOUR, at: () => ({ x: 0, z: 1 }), line: lineOf('l3s37_size'),
    say: V('这件大衣合适吗? Gấu áo phải chạm đúng vạch đỏ. Cứ thử thoải mái, đừng nhìn màu!', '这件大衣合适吗? The hem has to meet the red line. Try as many as you like, and never mind the colour!'),
    after: V('大小很合适! Người cao hơn cần áo dài hơn. Màu vải thì chẳng liên quan gì.', '大小很合适! A taller figure needs a longer coat. The colour had nothing to do with it.'),
    enter: () => { r = 0; still = false; on = null; visits++; place(.2, 5); q.look = 0; lay(); },
    go: () => still ? [] : pegs().map((c, i): Target => ({ x: X(i), z: 1.1, reach: 1.05, y: 3.2, id: c, button: V('Thử áo này', 'Try this one'), poor: c !== FITS[r].right, act: () => {
      const f = FITS[r]; on = c; lay(); burst(-1.3, 1.6, .2, 24, c === f.right ? GOLD : GREY);
      if (c !== f.right) { sfx.thud(); q.msg = f.off[c]!; paint(); return; }
      if (r === FITS.length - 1) { solved(lineOf('l3s37_size')); return; }
      still = true; sfx.good(); say(lineOf('l3s37_size')); q.msg = V('Vừa in! Giờ tới một người giấy cao hơn, và vải cũng đổi màu.', 'A perfect fit! Now a taller figure, and the cloths have changed colour.'); paint();
      later(2.6, () => { still = false; r++; on = null; lay(); place(.2, 5); q.look = 0; paint(); });
    } })),
  };
};

const COLOURS: Row = {
  blue: one(0, 'tlblue', 'Chiếc này màu xanh lam: 蓝.', 'This one is blue: 蓝.'),
  low: one(1, 'tllow', 'Cái bàn thấp hơn cả ghế: 矮.', 'A table lower than its chair: 矮.'),
  height: one(2, 'tlheight', 'Đây là thước đo chiều cao: 身高.', 'This is for measuring height: 身高.'),
  yellow: one(3, 'tlyellow', 'Chiếc này màu vàng: 黄色.', 'This one is yellow: 黄色.'),
};
const COLOUR_CALLS: Call[] = [
  { need: 'low', words: ['矮'], short: 'l3s37_low', full: 'l3s37_low_not', meant: V('这张桌子很矮: cái bàn này rất THẤP.', '这张桌子很矮: this table is very LOW.') },
  { need: 'yellow', words: ['黄色'], short: 'l3s37_yellow', full: 'l3s37_yellow_not', meant: V('我要黄色的: lấy cái MÀU VÀNG.', '我要黄色的: the YELLOW one, please.') },
  { need: 'blue', words: ['蓝'], short: 'l3s37_blue', full: 'l3s37_blue_not', meant: V('那件是蓝的: chiếc kia MÀU XANH LAM.', '那件是蓝的: that one is BLUE.') },
];

let turnB = 0;
const askB = (): void => { tailor(-3.5, .2, { r: .4, mood: turnB === 0 ? 'wave' : '' }); show((['tltry', 'tllow', 'tlblue'] as const)[turnB] ?? 'tlblue', 3.6, -.3, .75); };
const actB = (_: string[], right: boolean): void => {
  clearCloth(); if (right) tailor(-1.5, .3, { r: .4, mood: 'cheer' }); else put('pigsy', -1.4, .3, { r: .3, mood: 'angry' });
  show(right ? (['tltry', 'tllow', 'tlblue'] as const)[turnB] : (['buns', 'tlshort', 'tlyellow'] as const)[turnB], 1.2, 0, .95); poof(right); if (right) turnB++;
};
const ASKS_B: Errand[] = [
  { slots: [['我', '猫'], ['不想', '想'], ['吃一下', '试一下']], want: ['我', '想', '试一下'], about: ['我', '想', '试'], line: lineOf('l3s37_try'), does: actB,
    say: V('Áo đẹp quá, nhưng đừng mua vội. Nói với bà thợ may: TÔI MUỐN THỬ MỘT CHÚT!', 'A lovely coat, but do not buy it yet. Tell the tailor: I WOULD LIKE TO TRY IT ON!'), said: V('Mời vào! Bà thợ may dọn cái bàn cắt vải, mà sao phải cúi gập người?', 'Please do! The tailor clears her cutting table. Why does she have to bend down so far?'),
    gag: got => told(got.join(''), `${{ 我: 'Tôi', 猫: 'Con mèo' }[got[0]]} ${{ 不想: 'không muốn', 想: 'muốn' }[got[1]]} ${{ 吃一下: 'ăn', 试一下: 'thử' }[got[2]]} một chút.`, `${{ 我: 'I', 猫: 'The cat' }[got[0]]} ${{ 不想: 'would not', 想: 'would' }[got[1]]} like to ${{ 吃一下: 'have a bite', 试一下: 'try it on' }[got[2]]}.`, [
      V('Con mèo mập chui vào tay áo, kẹt luôn. TÔI là 我!', 'The chubby cat climbs into a sleeve, and stays there. I is 我!'), V('Bà thợ may buồn thiu cất áo đi. Bỏ 不 đi!', 'The tailor sadly puts the coat away. Drop the 不!'), V('Bát Giới gặm ngay cái cổ lông. THỬ là 试!', 'Pigsy bites into the fur collar. To TRY is 试!')], got, ['我', '想', '试一下']) },
  { slots: [['这条裤子', '这张桌子'], ['很', '不'], ['短', '矮']], want: ['这张桌子', '很', '矮'], about: ['桌子', '很', '矮'], line: lineOf('l3s37_low'), does: actB,
    say: V('Mặt bàn còn thấp hơn ghế ngồi! Nói về nó: CÁI BÀN NÀY RẤT THẤP!', 'The table top is lower than the seat of the chair! Say it: THIS TABLE IS VERY LOW!'), said: V('Đúng thế! Kê thêm bốn viên gạch là vừa. Còn chiếc áo treo đằng kia?', 'So it is! Four bricks will help. And what about the coat over there?'),
    gag: got => told(got.join(''), `${{ 这条裤子: 'Cái quần này', 这张桌子: 'Cái bàn này' }[got[0]]} ${{ 很: 'rất', 不: 'không' }[got[1]]} ${{ 短: 'ngắn', 矮: 'thấp' }[got[2]]}.`, `${{ 这条裤子: 'These trousers are', 这张桌子: 'This table is' }[got[0]]} ${{ 很: 'very', 不: 'not' }[got[1]]} ${{ 短: 'short', 矮: 'low' }[got[2]]}.`, [
      V('Bà thợ may nhìn quanh tìm quần. Ta đang nói về CÁI BÀN: 桌子!', 'The tailor looks around for trousers. We mean the TABLE: 桌子!'), V('Bà thợ may cúi xuống, cộc đầu một cái. Rõ ràng là RẤT thấp: 很!', 'The tailor bends down, and bumps her head. It is VERY low: 很!'), V('短 là ngắn, đo từ đầu này sang đầu kia. Đo từ mặt đất lên thì nói THẤP: 矮!', '短 is short from end to end. Measured up from the floor, it is LOW: 矮!')], got, ['这张桌子', '很', '矮']) },
  { slots: [['那件', '那只猫'], ['不是', '是'], ['蓝的', '黄色的']], want: ['那件', '是', '蓝的'], about: ['件', '是', '蓝'], line: lineOf('l3s37_blue'), does: actB,
    say: V('Chiếc áo đằng kia có màu của bầu trời. Nói: CHIẾC KIA MÀU XANH LAM!', 'The coat over there has the colour of the sky. Say: THAT ONE IS BLUE!'),
    gag: got => told(got.join(''), `${{ 那件: 'Chiếc kia', 那只猫: 'Con mèo kia' }[got[0]]} ${{ 不是: 'không phải', 是: '' }[got[1]]} màu ${{ 蓝的: 'xanh lam', 黄色的: 'vàng' }[got[2]]}.`.replace(/ +/g, ' '), `${{ 那件: 'That one', 那只猫: 'That cat' }[got[0]]} is ${{ 不是: 'not ', 是: '' }[got[1]]}${{ 蓝的: 'blue', 黄色的: 'yellow' }[got[2]]}.`, [
      V('Con mèo nhìn xuống bụng mình, hoang mang. Áo thì đếm bằng 件: 那件!', 'The cat looks down at itself, puzzled. Clothes are counted with 件: 那件!'), V('“Thế màu gì?” Bà thợ may vẫn cầm bút chờ. Bỏ 不 đi!', '“What colour is it, then?” The tailor waits with her pencil. Drop the 不!'), V('Bát Giới bê ra một chiếc vàng chóe. XANH LAM là 蓝!', 'Pigsy brings one as yellow as an egg. BLUE is 蓝!')], got, ['那件', '是', '蓝的']) },
];

const TWO: Record<string, Step> = {
  l3s37b_intro: room(halves(tell({
    who: 'villager', name: () => TAILOR, line: () => 'l3s37_fits', next: 'l3s37b_teach1', watch: ROOM,
    enter: () => { fresh(); show('tlsilan', 0, -4.4, .95); cats(); an(-1.35, -2.8, { r: .3 }); tailor(1.35, -2.8, { r: -.3, mood: 'wave' }); place(5, .8); },
    text: () => V('Muốn biết áo của ai thì phải biết áo vừa ai! Bà thợ may dựng một người giấy lên, kẻ một vạch đỏ, rồi hỏi: chiếc áo này có vừa không?', 'To know whose coat it is, find out whom it fits! The tailor puts up a paper figure, draws a red line, and asks: does this coat fit?'),
  }))),
  l3s37b_teach1: room(teach({
    who: 'sandy', next: 'l3s37b_read',
    list: [
      { ch: '试', word: '试', say: V('讠 lời nói + 式 kiểu: hỏi thử, mặc THỬ! Có trong 考试 rồi đấy.', '讠 speech + 式 a style: 试, to TRY! You know it from 考试.'), does: alone('tltry') },
      { ch: '合', word: '合适', say: V('Cái nắp đậy khít lên miệng 口: 合. Với 适 thành VỪA, PHÙ HỢP!', 'A lid that closes well on a mouth 口: 合. With 适 it is a good FIT!'), does: alone('tlfit') },
      { ch: '短', word: '短', only: PARTS.短, say: V('矢 mũi tên có sẵn. Viết hạt đậu 豆 bên cạnh: 短, NGẮN!', '矢, an arrow, is there. Write a bean 豆 beside it: 短, SHORT!'), does: alone('tlshort') },
      { ch: '身', word: '身高', say: V('身 là thân người. Với 高 cao: 身高, CHIỀU CAO!', '身 is the body. With 高, tall: 身高, somebody’s HEIGHT!'), does: alone('tlheight') },
    ],
    after: V('试 là thử, 合适 là vừa, 短 là ngắn, 身高 là chiều cao.', '试 is to try, 合适 to fit, 短 short, 身高 height.'),
  })),
  l3s37b_read: room(readTo({
    who: 'sandy', name: V('Sổ thử áo', 'The fitting book'), label: V('Đọc rồi tới đúng chỗ', 'Read and go there'), button: V('Chỗ này', 'This one'), words: ['试', '合适', '短', '身高'], row: FITTING, next: 'l3s37b_hear1',
    say: V('Sổ thử áo ghi bốn dòng. Mỗi dòng tả cảnh nào?', 'There are four notes in the fitting book. Which picture does each one describe?'),
    after: V('Đọc hết sổ rồi! Phòng thử áo bắt đầu đông khách.', 'You read the whole book! And the fitting room fills up.'),
    notices: [
      { line: 'l3s37_size', words: ['合适'], need: 'fit', meant: FIT.fit, said: V('Đúng chiếc áo vừa in! Dòng tiếp theo.', 'The one that fits! Next note.') },
      { line: 'l3s37_try', words: ['试'], need: 'try', meant: FIT.try, said: V('Đúng người ướm áo! Dòng tiếp theo.', 'The one at the mirror! Next note.') },
      { line: 'l3s37_height', words: ['身高'], need: 'height', meant: FIT.height, said: V('Đúng thước đo! Còn một dòng.', 'The measure! One left.') },
      { line: 'l3s37_short', words: ['短'], need: 'short', meant: FIT.short, said: V('', '') },
    ],
  })),
  l3s37b_hear1: room(hearFour({
    row: FITTING, calls: FIT_CALLS, next: 'l3s37b_ink1', name: () => SOMEBODY, stand: () => {},
    label: V('Nghe rồi tìm đúng cảnh', 'Listen and find it'), button: V('Cảnh này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Khách trong phòng thử nói vọng ra. Nghe rồi tới đúng cảnh!', 'Voices come from the fitting room. Listen, and go to the right picture!'),
    after: V('Thử, vừa, ngắn, cao: bạn nghe ra cả!', 'Trying, fitting, short, height: you heard them all!'),
  })),
  l3s37b_ink1: room(mend({
    who: 'tripitaka', words: ['试', '合适', '短', '身高'], trace: true, hide: true, next: 'l3s37b_fit',
    get only() { return { 短: PARTS.短, ...gaps({ 试: [2, 3, 4, 5, 6, 7] }) }; },
    holes: [
      { hz: '试一下', at: 0, caption: V('thử một chút', 'try it on'), line: '试' },
      { hz: '很合适', at: 1, caption: V('rất vừa', 'fits very well'), line: '合适' },
      { hz: '太短了', at: 1, caption: V('ngắn quá', 'too short'), line: '短' },
      { hz: '她的身高', at: 2, caption: V('chiều cao của cô ấy', 'her height'), line: '身高' },
    ],
    say: i => [V('Phấn may bay mất chữ rồi! “Thử một chút”: 试.', 'The tailor’s chalk has rubbed off! “Try it on”: 试.'), V('“Rất vừa”: 合.', '“Fits very well”: 合.'), V('“Ngắn quá”: 短.', '“Too short”: 短.'), V('“Chiều cao của cô ấy”: 身.', '“Her height”: 身.')][i],
    after: V('Sổ đã rõ chữ. Giờ thử áo thật nhé!', 'The book is clear again. Now for a real fitting!'),
  })),
  l3s37b_fit: room(fitStep()),
  l3s37b_teach2: room(teach({
    who: 'tripitaka', next: 'l3s37b_signs',
    list: [
      { ch: '矮', word: '矮', only: PARTS.矮, say: V('Lại là mũi tên 矢! Viết 委 cúi xuống: 矮, THẤP. Đo từ mặt đất lên!', 'The arrow 矢 again! Write 委, bending down: 矮, LOW, measured from the ground!'), does: alone('tllow') },
      { ch: '黄', word: '黄色', only: PARTS.黄, say: V('Viết phần dưới của 黄, vàng. Với 色 màu thành MÀU VÀNG!', 'Write the lower part of 黄, yellow. With 色, colour, it is 黄色!'), does: alone('tlyellow') },
      { ch: '蓝', word: '蓝', only: PARTS.蓝, say: V('艹 cây chàm ở trên. Viết 皿, cái chậu nhuộm ở dưới: 蓝, XANH LAM!', '艹, the indigo plant, is on top. Write 皿, the dye pot below: 蓝, BLUE!'), does: alone('tlblue') },
    ],
    after: V('短 là ngắn, trái với 长. 矮 là thấp, trái với 高. 黄色 vàng, 蓝 xanh lam.', '短 is the opposite of 长, long. 矮 is the opposite of 高, tall. 黄色 yellow, 蓝 blue.'),
  })),
  l3s37b_signs: room(impostor({
    who: 'sandy', words: ['短', '矮', '黄色', '蓝'], next: 'l3s37b_hear2',
    say: V('Ống quần ngắn với cái bàn thấp không dùng chung một chữ! Tấm biển nào sai?', 'A short trouser leg and a low table do not share a word! Which sign is wrong?'),
    after: V('Ngắn là 短, thấp là 矮. Biển đúng hết rồi!', 'Short is 短, low is 矮. Every sign is right!'),
    rounds: [
      { said: V('Đúng! Bàn đo từ mặt đất lên: 矮. Thêm lượt nữa.', 'Right! A table is measured from the ground: 矮. Once more.'), stands: [
        { hz: '短', under: thing('tllow', .95), lies: true, truth: '矮', words: ['短', '矮'] },
        { hz: '蓝', under: thing('tlblue', .95), no: V('Màu của bầu trời: 蓝 đúng rồi.', 'The colour of the sky: 蓝 is right.'), words: ['蓝'] },
        { hz: '短', under: thing('tlshort', .95), no: V('Ống quần hở cổ chân: 短 đúng rồi. Tấm kia mới sai!', 'The legs do not reach the ankles: 短 is right here. The other one is not!'), words: ['短'] },
      ] },
      { said: V('Đúng! Màu lòng đỏ trứng: 黄色. Lượt cuối.', 'Right! The colour of an egg yolk: 黄色. Last one.'), stands: [
        { hz: '矮', under: thing('tllow', .95), no: V('Cái bàn thấp hơn ghế: 矮 đúng rồi.', 'A table lower than the chair: 矮 is right.'), words: ['矮'] },
        { hz: '蓝', under: thing('tlyellow', .95), lies: true, truth: '黄色', words: ['蓝', '黄色'] },
        { hz: '合适', under: thing('tlfit', .95), no: V('Áo vừa in: 合适 đúng rồi.', 'The coat fits: 合适 is right.'), words: ['矮'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '黄色', under: thing('tlyellow', .95), no: V('Màu lòng đỏ trứng: 黄色 đúng rồi.', 'The colour of an egg yolk: 黄色 is right.'), words: ['黄色'] },
        { hz: '矮', under: thing('tlshort', .95), lies: true, truth: '短', words: ['矮', '短'] },
        { hz: '蓝', under: thing('tlblue', .95), no: V('Màu của bầu trời: 蓝 đúng rồi.', 'The colour of the sky: 蓝 is right.'), words: ['蓝'] },
      ] },
    ],
  })),
  l3s37b_hear2: room(hearFour({
    row: COLOURS, calls: COLOUR_CALLS, next: 'l3s37b_say', name: () => SOMEBODY, stand: () => {},
    label: V('Nghe rồi tìm đúng món', 'Listen and find it'), button: V('Món này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Các con rối chọn đồ cho sân khấu. Nghe rồi tới đúng món!', 'The puppets choose what goes on their stage. Listen, and go to it!'),
    after: V('Sân khấu có đủ màu rồi!', 'Now the stage has its colours!'),
  })),
  l3s37b_say: room(counted(() => { turnB = 0; }, errands(beside(askB), {
    who: 'wukong', words: ['我', '想', '试', '桌子', '很', '矮', '件', '是', '蓝'], whole: true, next: 'l3s37b_ink2',
    after: V('Bà thợ may ghi hết vào sổ: thử, thấp, xanh lam.', 'The tailor writes it all down: to try, low, blue.'), rounds: ASKS_B,
  }))),
  l3s37b_ink2: room(mend({
    who: 'tripitaka', words: ['矮', '黄色', '蓝'], hide: true, next: 'l3s37b_pig',
    get only() { return { 矮: PARTS.矮, 黄: PARTS.黄, 蓝: PARTS.蓝 }; },
    holes: [
      { hz: '桌子很矮', at: 3, caption: V('bàn rất thấp', 'the table is very low'), line: '矮' },
      { hz: '要黄色的', at: 1, caption: V('lấy cái màu vàng', 'want the yellow one'), line: '黄色' },
      { hz: '是蓝的', at: 1, caption: V('màu xanh lam', 'it is blue'), line: '蓝' },
    ],
    say: i => [V('Viết nhãn vải mới, từ trí nhớ! “Bàn rất thấp”: 矮.', 'Write new labels, from memory! “The table is very low”: 矮.'), V('“Lấy cái màu vàng”: 黄.', '“Want the yellow one”: 黄.'), V('“Màu xanh lam”: 蓝.', '“It is blue”: 蓝.')][i],
    after: V('Nhãn xong rồi! Bát Giới giành cây thước.', 'The labels are done! And Pigsy grabs the measure.'),
  })),
  l3s37b_pig: room(readable(lies({
    words: ['矮', '身高', '短', '蓝'], next: 'l3s37b_end',
    say: V('Đổi vai: Bát Giới đo, bạn kiểm tra. Khớp thì tới 对, không khớp thì tới 不对!', 'Change of roles: Pigsy measures, and you check. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới cầm thước ngược. Giờ thì hắn cũng biết rồi!', 'Pigsy held the measure upside down. Now he knows too!'),
    rounds: [
      { line: lineOf('l3s37_low'), honest: true, words: ['矮'], no: V('Mặt bàn còn thấp hơn ghế: 这张桌子很矮 là đúng!', 'The table is lower than the seat: 这张桌子很矮 is true!'), scene: () => show('tllow', 1.4, .1) },
      { line: lineOf('l3s37_height'), honest: false, words: ['身高'], no: V('Vạch đỏ chỉ 1.8: đó là 一米八, không phải 一米六!', 'The red pointer is at 1.8: that is 一米八, not 一米六!'), scene: () => show('tlheighttall', 1.4, .1) },
      { line: lineOf('l3s37_short'), honest: false, words: ['短'], no: V('Ống quần chạm tới giày rồi, không ngắn chút nào!', 'These trousers reach the shoes, they are not short at all!'), scene: () => show('tllong', 1.4, .1) },
      { line: lineOf('l3s37_blue'), honest: true, words: ['蓝'], no: V('Màu của bầu trời: 那件是蓝的 là đúng!', 'The colour of the sky: 那件是蓝的 is true!'), scene: () => show('tlblue', 1.4, .1) },
    ],
  }))),
  l3s37b_end: room({
    who: 'wukong', read: true, apart: true, next: 'l3s37c_intro', watch: () => ROOM, card: () => wonCard(COAT_B, g),
    enter: () => { show('tlfit', -.55, -4.2, .95); cats(); tailor(.8, -2.7, { r: -.2, mood: 'cheer' }); place(4.9, .6); tomorrow(...COAT_B); sfx.win(); },
    say: V('Áo đã đo xong, tay áo cũng vậy. Hai con mèo vải nhìn nhau: hay áo là của tụi mình? Nghỉ ở đây hay thử tiếp?', 'The coat is measured, sleeves and all. The two cloth cats look at each other: could it be theirs? Rest here, or go on?'),
  }),
};

// ---- Chapter 37C: The wrong likeness -----------------------------------------------------------------------------------------------------------
const LOOKS: Row = {
  face: one(0, 'tlface', 'Người này đang rửa mặt: 洗脸.', 'This one is washing their face: 洗脸.'),
  thin: one(1, 'tlthin', 'Con mèo vải xanh xám, mảnh như que: 瘦.', 'The grey cloth cat, as slim as a stick: 瘦.'),
  hair: one(2, 'tlhair', 'Con rối tóc dài tới vai, có cái lược: 头发.', 'A puppet with long hair, and a comb: 头发.'),
  fat: one(3, 'tlfat', 'Con mèo vải vàng cam, tròn như quả bóng: 胖.', 'The orange cloth cat, as round as a ball: 胖.', .95),
};
const LOOK_CALLS: Call[] = [
  { need: 'hair', words: ['头发'], short: 'l3s37_hair', full: 'l3s37_hair_not', meant: V('她的头发很长: TÓC cô ấy rất dài.', '她的头发很长: her HAIR is very long.') },
  { need: 'fat', words: ['胖'], short: 'l3s37_fat', full: 'l3s37_fat_not', meant: V('这只猫很胖: con mèo này rất MẬP.', '这只猫很胖: this cat is very CHUBBY.') },
  { need: 'face', words: ['脸'], short: 'l3s37_face', full: 'l3s37_face_not', meant: V('请洗脸: mời rửa MẶT.', '请洗脸: please wash your FACE.') },
];
const SEAMS: Row = {
  ugly: one(0, 'tlugly', 'Bức tranh treo lệch, đường chỉ khâu xiên xẹo: 难看.', 'The picture hangs askew, and its seam is crooked: 难看.'),
  fat: one(1, 'tlfat', 'Con mèo này tròn như quả bóng: 胖.', 'This cat is as round as a ball: 胖.', .95),
  like: one(2, 'tllike', 'Con mèo đứng cạnh bức tranh y hệt nó: 像.', 'A cat beside a picture that is just like it: 像.'),
  thin: one(3, 'tlthin', 'Con mèo này mảnh như que: 瘦.', 'This cat is as slim as a stick: 瘦.'),
};
const SEAM = {
  thin: V('那只猫很瘦: con mèo kia rất GẦY.', '那只猫很瘦: that cat is very THIN.'), like: V('它像我的猫: nó GIỐNG con mèo của tôi.', '它像我的猫: it LOOKS LIKE my cat.'), ugly: V('这张画有点儿难看: bức tranh này hơi XẤU.', '这张画有点儿难看: this picture is a little UGLY.'),
};
const SEAM_CALLS: Call[] = [
  { need: 'like', words: ['像'], short: 'l3s37_like', full: 'l3s37_like_not', meant: SEAM.like },
  { need: 'ugly', words: ['难看'], short: 'l3s37_ugly', full: 'l3s37_ugly_not', meant: SEAM.ugly },
  { need: 'thin', words: ['瘦'], short: 'l3s37_thin', full: 'l3s37_thin_not', meant: SEAM.thin },
];

/** The painted puppet beside the outline that was cut out: hair and face are changed until the two are alike. */
const likeStep = (): Step => {
  let long = false, round = false;
  const lay = (): void => { clearCloth(); show(`tlface${long ? 'l' : 's'}${round ? 'r' : 'o'}`, -1.15, -.5, 1.05); show('tlcut', 1.3, -.6, 1); show('tlcomb', -3, 1.2, .8); show('tlbrush', 0, 1.2, .8); show('tlframe', 3, 1.2, .8); tailor(-4.25, 1.35, { r: .7 }); };
  const change = (msg: Both): void => { sfx.tap(); lay(); burst(-1.15, 1.9, .2, 20, GOLD); q.msg = msg; paint(); };
  return {
    who: 'villager', name: () => TAILOR, label: V('Sửa con rối cho giống', 'Make the puppet look like it'), next: 'l3s37c_pig', max: 4, apart: true, watch: () => FOUR, at: () => ({ x: 0, z: 1 }), line: lineOf('l3s37_like'),
    say: V('Mẫu cắt còn để lại cái bóng: 头发 và 脸. Dùng lược và cọ sửa con rối cho GIỐNG cái bóng, rồi soi lại!', 'The pattern kept an outline: 头发 and 脸. Use the comb and the brush until the puppet is LIKE it, then compare!'),
    after: V('像! Tóc dài, mặt tròn. Con rối giống hệt cái bóng, nhưng nó vẫn chưa phải chủ chiếc áo.', '像! Long hair, a round face. The puppet is just like the outline, and still not the owner of the coat.'),
    enter: () => { long = false; round = false; place(1.5, 5); q.look = 0; lay(); },
    go: () => [
      { x: -3, z: 2.1, reach: 1.05, y: 2.4, id: 'hair', poor: long, button: V('Đổi tóc', 'Change the hair'), act: () => { long = !long; change(long ? V('Tóc dài ra tới vai: 头发很长!', 'The hair grows down to the shoulders: 头发很长!') : V('Xoẹt! Tóc lại ngắn: 头发很短.', 'Snip! The hair is short again: 头发很短.')); } },
      { x: 0, z: 2.1, reach: 1.05, y: 2.4, id: 'face', poor: round, button: V('Vẽ lại mặt', 'Paint the face again'), act: () => { round = !round; change(round ? V('Khuôn mặt giờ tròn như mặt trăng: 脸!', 'Now the face is as round as the moon: 脸!') : V('Khuôn mặt lại dài như quả dưa chuột: 脸!', 'The face is as long as a cucumber again: 脸!')); } },
      { x: 3, z: 2.1, reach: 1.05, y: 2.4, id: 'compare', poor: !(long && round), button: V('Soi lại', 'Compare'), act: () => {
        if (long && round) { burst(0, 2, .2, 44, GOLD, 6); solved(lineOf('l3s37_like')); return; }
        sfx.thud(); burst(1.3, 1.6, .2, 16, GREY); q.msg = long ? V('不像! Tóc khớp rồi, nhưng khuôn mặt trong bóng tròn hơn.', '不像! The hair is right, but the face in the outline is rounder.') : round ? V('不像! Mặt khớp rồi, nhưng tóc trong bóng dài tới vai.', '不像! The face is right, but the hair in the outline reaches the shoulders.') : V('不像! Tóc và mặt đều chưa khớp. Nhìn cái bóng xem!', '不像! Neither the hair nor the face is right yet. Look at the outline!'); paint();
      } },
    ],
  };
};

let turnC = 0;
const askC = (): void => { tailor(-3.5, .2, { r: .4, mood: turnC === 0 ? 'wave' : '' }); show((['tlface', 'tlthin', 'tllike'] as const)[turnC] ?? 'tllike', 3.6, -.3, .75); };
const actC = (_: string[], right: boolean): void => {
  clearCloth(); if (right) tailor(-1.5, .3, { r: .4, mood: 'cheer' }); else put('pigsy', -1.4, .3, { r: .3, mood: 'angry' });
  show(right ? (['tlface', 'tlthin', 'tllike'] as const)[turnC] : (['tlshoe', 'tlfat', 'tlunlike'] as const)[turnC], 1.2, 0, .95); poof(right); if (right) turnC++;
};
const ASKS_C: Errand[] = [
  { slots: [['别', '请'], ['洗', '画'], ['脸', '鞋']], want: ['请', '洗', '脸'], about: ['请', '洗', '脸'], line: lineOf('l3s37_face'), does: actC,
    say: V('Con rối dính sơn đầy mũi! Chậu nước đây. Nói: MỜI RỬA MẶT!', 'The puppet has paint all over its nose! Here is the water. Say: PLEASE WASH YOUR FACE!'), said: V('Sạch bóng! Hai con mèo vải tới lượt soi gương.', 'Spotless! Now the two cloth cats look in the mirror.'),
    gag: got => told(got.join(''), `${{ 请: 'Mời', 别: 'Đừng' }[got[0]]} ${{ 洗: 'rửa', 画: 'vẽ' }[got[1]]} ${{ 脸: 'mặt', 鞋: 'giày' }[got[2]]}.`, `${{ 请: 'Please', 别: 'Don’t' }[got[0]]} ${{ 洗: 'wash', 画: 'draw' }[got[1]]} ${{ 脸: 'your face', 鞋: 'the shoe' }[got[2]]}.`, [
      V('Con rối ôm cái mũi xanh lè chạy mất. MỜI là 请!', 'The puppet runs off with its nose still blue. PLEASE is 请!'), V('Bát Giới vẽ thêm bộ ria mép. RỬA là 洗!', 'Pigsy paints a moustache on it. To WASH is 洗!'), V('Chiếc giày thơm phức, cái mũi vẫn xanh. MẶT là 脸!', 'The shoe smells lovely, the nose is still blue. The FACE is 脸!')], got, ['请', '洗', '脸']) },
  { slots: [['那只猫', '那张画'], ['不', '很'], ['胖', '瘦']], want: ['那只猫', '很', '瘦'], about: ['猫', '很', '瘦'], line: lineOf('l3s37_thin'), does: actC,
    say: V('Chiếc áo tuột khỏi vai con mèo xanh xám, trôi xuống tận chân. Nói: CON MÈO KIA RẤT GẦY!', 'The coat slides off the grey cloth cat, all the way down. Say: THAT CAT IS VERY THIN!'), said: V('Thêm ba nắm bông vẫn chưa đủ! Giờ nhìn bức tranh bên kia.', 'Three more handfuls of stuffing are not enough! Now look at the picture over there.'),
    gag: got => told(got.join(''), `${{ 那只猫: 'Con mèo kia', 那张画: 'Bức tranh kia' }[got[0]]} ${{ 不: 'không', 很: 'rất' }[got[1]]} ${{ 胖: 'mập', 瘦: 'gầy' }[got[2]]}.`, `That ${{ 那只猫: 'cat', 那张画: 'picture' }[got[0]]} is ${{ 不: 'not', 很: 'very' }[got[1]]} ${{ 胖: 'chubby', 瘦: 'thin' }[got[2]]}.`, [
      V('Bức tranh thì lúc nào chẳng mỏng! Nói về CON MÈO: 那只猫.', 'Pictures are always flat! We mean the CAT: 那只猫.'), V('Con mèo soi gương, lắc đầu. RẤT là 很!', 'The cat looks in the mirror and shakes its head. VERY is 很!'), V('Con mèo vàng cam giơ tay: “Đó là em!” GẦY là 瘦.', 'The orange cat puts up a paw: “That is me!” THIN is 瘦.')], got, ['那只猫', '很', '瘦']) },
  { slots: [['她', '它'], ['像', '不像'], ['我的猫', '我的鞋']], want: ['它', '像', '我的猫'], about: ['它', '像', '猫'], line: lineOf('l3s37_like'), does: actC,
    say: V('Con mèo trong tranh có tai, có ria, y như mèo của bạn. Nói về nó: NÓ GIỐNG CON MÈO CỦA TÔI!', 'The cat in the picture has the same ears and whiskers as yours. Say: IT LOOKS LIKE MY CAT!'),
    gag: got => told(got.join(''), `${{ 她: 'Cô ấy', 它: 'Nó' }[got[0]]} ${{ 像: 'giống', 不像: 'không giống' }[got[1]]} ${{ 我的猫: 'con mèo', 我的鞋: 'chiếc giày' }[got[2]]} của tôi.`, `${{ 她: 'She', 它: 'It' }[got[0]]} ${{ 像: 'looks', 不像: 'does not look' }[got[1]]} like my ${{ 我的猫: 'cat', 我的鞋: 'shoe' }[got[2]]}.`, [
      V('Bà thợ may sờ tai mình, giật mình. Con vật thì viết 它!', 'The tailor feels for whiskers on her own face. An animal is 它!'), V('Con mèo ngắm tranh rồi ngắm mình: giống quá mà! Bỏ 不 đi.', 'The cat looks at the picture, and at itself: but it is! Drop the 不.'), V('Con mèo giận dỗi, chui vào chiếc giày. MÈO là 猫!', 'The cat is hurt, and climbs into the shoe. A CAT is 猫!')], got, ['它', '像', '我的猫']) },
];

const THREE: Record<string, Step> = {
  l3s37c_intro: room(halves(tell({
    who: 'villager', name: () => AN, line: () => 'l3s37_fat', next: 'l3s37c_teach1', watch: ROOM,
    enter: () => { fresh(); show('tlcoat', 0, -4.5, .95); cats(); an(-1.35, -2.8, { r: -.4, mood: 'wave' }); tailor(1.35, -2.8, { r: -.3 }); place(5, .8); },
    text: () => V('Hai con mèo vải giành nhau chiếc áo. Con vàng cam nhồi đầy bông, con xanh xám chỉ có một nắm. Muốn biết áo là của ai, hãy so chúng với cái bóng trên mẫu cắt!', 'The two cloth cats fight over the coat. The orange one is full of stuffing, the grey one got a single handful. To find the owner, compare them with the outline of the pattern!'),
  }))),
  l3s37c_teach1: room(teach({
    who: 'sandy', next: 'l3s37c_signs1',
    list: [
      { ch: '头', word: '头发', say: V('头 là cái đầu. Với 发, thứ mọc trên đầu: TÓC!', '头 is the head. With 发, what grows on it: HAIR!'), does: alone('tlhair') },
      { ch: '脸', word: '脸', only: PARTS.脸, say: V('月 là phần thân thể. Viết 佥 bên phải: 脸, KHUÔN MẶT!', '月 means a part of the body. Write 佥 on the right: 脸, the FACE!'), does: alone('tlface') },
      { ch: '胖', word: '胖', only: PARTS.胖, say: V('月 thịt + 半 một nửa: thêm nửa bụng bông, MẬP!', '月 flesh + 半 half: half as much stuffing again, CHUBBY!'), does: alone('tlfat') },
    ],
    after: V('头发 là tóc, 脸 là mặt, 胖 là mập. Ở đây chỉ nói về mèo vải thôi nhé!', '头发 is hair, 脸 the face, 胖 chubby. And here we only say that of cloth cats!'),
  })),
  l3s37c_signs1: room(impostor({
    who: 'sandy', words: ['头发', '脸', '胖'], next: 'l3s37c_hear1',
    say: V('Hộp phụ tùng rối dán nhãn lẫn lộn. Tấm nào sai?', 'The labels of the puppet parts are mixed up. Which one is wrong?'),
    after: V('Nhãn đúng hết! Giờ nghe các con rối nói.', 'All the labels are right! Now listen to the puppets.'),
    rounds: [
      { said: V('Đúng! Thứ đang được rửa là 脸. Thêm lượt nữa.', 'Right! What is being washed is a 脸. Once more.'), stands: [
        { hz: '头发', under: thing('tlhair', .95), no: V('Dài tới vai, có cái lược: 头发 đúng rồi.', 'Down to the shoulders, with a comb: 头发 is right.'), words: ['头发'] },
        { hz: '头发', under: thing('tlface', .95), lies: true, truth: '脸', words: ['头发', '脸'] },
        { hz: '胖', under: thing('tlfat', .95), no: V('Tròn như quả bóng: 胖 đúng rồi.', 'As round as a ball: 胖 is right.'), words: ['胖'] },
      ] },
      { said: V('Đúng! Dài tới vai là 头发. Lượt cuối.', 'Right! What reaches the shoulders is 头发. Last one.'), stands: [
        { hz: '脸', under: thing('tlhair', .95), lies: true, truth: '头发', words: ['脸', '头发'] },
        { hz: '大衣', under: thing('tlcoat', .9), no: V('Áo dài tới gót: 大衣 đúng rồi.', 'A coat down to the heels: 大衣 is right.'), words: ['脸'] },
        { hz: '脸', under: thing('tlface', .95), no: V('Đang rửa mặt: 脸 đúng rồi. Tấm kia mới sai!', 'A face is being washed: 脸 is right here. The other one is not!'), words: ['脸'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '脸', under: thing('tlface', .95), no: V('Đang rửa mặt: 脸 đúng rồi.', 'A face is being washed: 脸 is right.'), words: ['脸'] },
        { hz: '头发', under: thing('tlhair', .95), no: V('Dài tới vai: 头发 đúng rồi.', 'Down to the shoulders: 头发 is right.'), words: ['头发'] },
        { hz: '合适', under: thing('tlfatcoat', .95), lies: true, truth: '胖', words: ['胖'] },
      ] },
    ],
  })),
  l3s37c_hear1: room(hearFour({
    row: LOOKS, calls: LOOK_CALLS, next: 'l3s37c_ink1', name: () => SOMEBODY, stand: () => {},
    label: V('Nghe rồi tìm đúng cảnh', 'Listen and find it'), button: V('Cảnh này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Trong tối có tiếng thì thầm về từng con rối. Nghe rồi tới đúng cảnh!', 'Somebody whispers about each puppet. Listen, and go to the right picture!'),
    after: V('Tóc, bụng, mặt: bạn nghe ra cả!', 'Hair, tummy, face: you heard them all!'),
  })),
  l3s37c_ink1: room(mend({
    who: 'tripitaka', words: ['头发', '脸', '胖'], trace: true, hide: true, next: 'l3s37c_teach2',
    get only() { return { 脸: PARTS.脸, 胖: PARTS.胖 }; },
    holes: [
      { hz: '头发很长', at: [0, 1], caption: V('tóc rất dài', 'the hair is very long'), line: '头发' },
      { hz: '请洗脸', at: 2, caption: V('mời rửa mặt', 'please wash your face'), line: '脸' },
      { hz: '猫很胖', at: 2, caption: V('con mèo rất mập', 'the cat is very chubby'), line: '胖' },
    ],
    say: i => [V('Nước rửa mặt bắn ướt tờ ghi chú! “Tóc rất dài”: 头, rồi 发.', 'The notes got splashed! “The hair is very long”: 头, then 发.'), V('“Mời rửa mặt”: 脸.', '“Please wash your face”: 脸.'), V('“Con mèo rất mập”: 胖.', '“The cat is very chubby”: 胖.')][i],
    after: V('Ghi chú khô rồi. Còn con mèo kia, và một đường chỉ lệch...', 'The notes are dry. There is still the other cat, and a crooked seam...'),
  })),
  l3s37c_teach2: room(teach({
    who: 'tripitaka', next: 'l3s37c_read',
    list: [
      { ch: '瘦', word: '瘦', only: PARTS.瘦, say: V('疒 cái giường bệnh ở ngoài. Viết 叟 bên trong: 瘦, GẦY!', '疒, a sickbed, is outside. Write 叟 inside it: 瘦, THIN!'), does: alone('tlthin') },
      { ch: '像', word: '像', only: PARTS.像, say: V('亻 người vẽ con voi 象. Viết chân và đuôi voi: 像, GIỐNG!', '亻 a person draws an elephant 象. Write its legs and tail: 像, to be LIKE!'), does: alone('tllike') },
      { ch: '难', word: '难看', only: PARTS.难, say: V('又 có sẵn. Viết 隹: 难, khó. Khó nhìn quá: 难看, XẤU!', '又 is there. Write 隹: 难, hard. Hard to look at: 难看, UGLY!'), does: alone('tlugly') },
    ],
    after: V('瘦 là gầy, 像 là giống, 难看 là xấu, trái với 好看.', '瘦 is thin, 像 to look like, 难看 ugly, the opposite of 好看.'),
  })),
  l3s37c_read: room(readTo({
    who: 'sandy', name: V('Lời phê của bà thợ may', 'The tailor’s remarks'), label: V('Đọc rồi tới đúng chỗ', 'Read and go there'), button: V('Chỗ này', 'This one'), words: ['瘦', '像', '难看'], row: SEAMS, next: 'l3s37c_hear2',
    say: V('Bà thợ may phê ba câu, ghim ở ba chỗ. Câu nào về cái nào?', 'The tailor has written three remarks. What is each of them about?'),
    after: V('Bà khó tính thật, nhưng phê đúng: đường chỉ ấy lệch!', 'She is strict, but she is right: that seam is crooked!'),
    notices: [
      { line: 'l3s37_thin', words: ['瘦'], need: 'thin', meant: SEAM.thin, said: V('Đúng con mèo gầy! Câu tiếp theo.', 'The thin cat! Next one.') },
      { line: 'l3s37_ugly', words: ['难看'], need: 'ugly', meant: SEAM.ugly, said: V('Đúng bức tranh khâu lệch! Còn một câu.', 'The crooked picture! One left.') },
      { line: 'l3s37_like', words: ['像'], need: 'like', meant: SEAM.like, said: V('', '') },
    ],
  })),
  l3s37c_hear2: room(hearFour({
    row: SEAMS, calls: SEAM_CALLS, next: 'l3s37c_say', name: () => TAILOR, stand: () => {},
    label: V('Nghe rồi tìm đúng chỗ', 'Listen and find it'), button: V('Chỗ này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Bà thợ may vừa may vừa lẩm bẩm. Nghe rồi tới đúng thứ bà nói!', 'The tailor mumbles while she sews. Listen, and go to what she means!'),
    after: V('Bà tháo đường chỉ lệch ra khâu lại. Bạn tinh tai đấy!', 'She undoes the crooked seam, and sews it again. You have good ears!'),
  })),
  l3s37c_say: room(counted(() => { turnC = 0; }, errands(beside(askC), {
    who: 'wukong', words: ['请', '洗', '脸', '猫', '很', '瘦', '它', '像'], whole: true, next: 'l3s37c_ink2',
    after: V('Mũi sạch, mèo vui, tranh giống. Chỉ còn cái bóng là chưa có tên.', 'A clean nose, two happy cats, and a good likeness. Only the outline has no name yet.'), rounds: ASKS_C,
  }))),
  l3s37c_ink2: room(mend({
    who: 'tripitaka', words: ['瘦', '像', '难看'], hide: true, next: 'l3s37c_like',
    get only() { return { 瘦: PARTS.瘦, 像: PARTS.像, 难: PARTS.难 }; },
    holes: [
      { hz: '猫很瘦', at: 2, caption: V('con mèo rất gầy', 'the cat is very thin'), line: '瘦' },
      { hz: '像我的猫', at: 0, caption: V('giống mèo của tôi', 'like my cat'), line: '像' },
      { hz: '有点儿难看', at: 3, caption: V('hơi xấu', 'a little ugly'), line: '难看' },
    ],
    say: i => [V('Viết lời phê mới, từ trí nhớ! “Con mèo rất gầy”: 瘦.', 'Write the new remarks, from memory! “The cat is very thin”: 瘦.'), V('“Giống mèo của tôi”: 像.', '“Like my cat”: 像.'), V('“Hơi xấu”: 难.', '“A little ugly”: 难.')][i],
    after: V('Lời phê đã đủ. Giờ so con rối với cái bóng!', 'The remarks are done. Now compare the puppet with the outline!'),
  })),
  l3s37c_like: room(likeStep()),
  l3s37c_pig: room(readable(lies({
    words: ['胖', '像', '头发', '瘦'], next: 'l3s37c_film',
    say: V('Đổi vai: Bát Giới tả, bạn kiểm tra. Khớp thì tới 对, không khớp thì tới 不对!', 'Change of roles: Pigsy describes, and you check. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới xin lỗi cả hai con mèo. Giờ mặc áo thử xem!', 'Pigsy says sorry to both cats. Now put the coat on them!'),
    rounds: [
      { line: lineOf('l3s37_fat'), honest: false, words: ['胖'], no: V('Con mèo này mảnh như que: đó là 瘦, không phải 胖!', 'This cat is as slim as a stick: that is 瘦, not 胖!'), scene: () => show('tlthin', 1.4, .1) },
      { line: lineOf('l3s37_like'), honest: false, words: ['像'], no: V('Trong tranh là con chó, tai cụp, thè lưỡi. Không giống mèo chút nào!', 'There is a dog in the picture, with floppy ears and a tongue. Not like a cat at all!'), scene: () => show('tlunlike', 1.4, .1) },
      { line: lineOf('l3s37_hair'), honest: true, words: ['头发'], no: V('Tóc con rối dài quá vai: 她的头发很长 là đúng!', 'The puppet’s hair falls past its shoulders: 她的头发很长 is true!'), scene: () => show('tlhair', 1.4, .1) },
      { line: lineOf('l3s37_thin'), honest: true, words: ['瘦'], no: V('Con mèo xanh xám mảnh như que: 那只猫很瘦 là đúng!', 'The grey cat is as slim as a stick: 那只猫很瘦 is true!'), scene: () => show('tlthin', 1.4, .1) },
    ],
  }))),
  l3s37c_film: room(halves(tell({
    who: 'villager', name: () => TAILOR, line: () => 'l3s37_neither', next: 'l3s37c_lining', watch: ROOM,
    enter: () => { hour(.6); show('tlcut', -.55, -4.4, 1); turned('tlfatcoat', -2.6, -2.5, .9, .3); tailor(.95, -2.8, { r: -.2, mood: 'sad' }); turned('tlthincoat', 2.7, -2.5, .9, -.3); place(5, .8); sfx.good(); },
    text: () => V('Mặc cho con mập: áo bung cúc, không khép nổi. Mặc cho con gầy: áo nuốt mất cả con mèo! Cái bóng không phải của con nào. Chiếc áo này may cho một người khác.', 'On the chubby cat the coat will not close. On the thin one there is hardly any cat to be seen! The outline is neither of them. This coat was made for somebody else.'),
  }))),
  l3s37c_lining: room(halves(tell({
    who: 'villager', name: () => AN, line: () => 'l3s37_whose', next: 'l3s37c_end', watch: ROOM,
    enter: () => { show('tlpaw', 0, -4.2, 1.15); cats(); an(-1.6, -2.7, { r: .4, mood: 'wave' }); tailor(1.6, -2.7, { r: -.4 }); place(5, .8); sfx.good(); },
    text: () => V('An An lộn áo ra. Trên lớp lót có một dấu chân bé xíu, và một chiếc nhãn hình cổng vườn thú. Chủ chiếc áo từng làm việc ở đó!', 'An turns the coat inside out. In the lining there is one tiny paw print, and a label with the gate of an animal park. The owner once worked there!'),
  }))),
  l3s37c_end: room({
    who: 'wukong', read: true, apart: true, next: 'l3s38a_intro', watch: () => ROOM, card: () => wonCard(COAT_C, g),
    buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('l3s37a_intro') }],
    enter: () => { show('tlpaw', -.6, -4.3, 1.05); cats(); tailor(.95, -2.7, { r: -.3, mood: 'wave' }); place(4.9, .6); tomorrow(...COAT_C); sfx.win(); later(.6, () => say(lineOf('l3s37_whose'))); },
    say: V('Dấu chân bé xíu chỉ về phía vườn thú. Ai đã mặc chiếc áo này, và ai đã trèo vào lòng người ấy? Mai mình tới xem nhé!', 'The tiny paw print points to the animal park. Who wore this coat, and who climbed onto their lap? To be continued!'),
  }),
};

for (const [steps, from] of [[ONE, 'l3s37a_intro'], [TWO, 'l3s37b_intro'], [THREE, 'l3s37c_intro']] as const) onMeadow(steps, from, V('Chiếc áo vô chủ', 'The coat with nobody in it'));
