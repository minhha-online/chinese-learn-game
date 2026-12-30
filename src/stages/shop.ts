// The Costume Shop (design/stage-12-plan.md): Stage 12, on from the end of Stage 11. The Word-Eater is cold and needs a coat.
// Chapter 1 finds the shop whose sign was eaten long ago, chapter 2 chooses, chapter 3 earns a coat that costs a thousand yuan.
import { say, sfx } from '../audio';
import { lineOf } from '../content/content';
import type { Both } from '../game/types';
import { PARTS, wonCard } from '../play/cards';
import { WIDE, YARD, byEar, type Heard, type Spot, type Stand } from '../play/craft';
import { hunt } from '../play/crowd';
import { mend } from '../play/mend';
import { order as errands } from '../play/order';
import { V, g, me, q, to, type Focus, type Step } from '../play/play';
import { clearCloth, scenery, type Guest, type Thing } from '../world/picnic';
import { burst, putBoard } from '../world/scene';
import type { Wear } from '../world/shop';
import { craft, fresh, gaps, guess, impostor, lies, poof, show, teach } from './feast';
import { about, at, beside, child, mother, readable } from './lost';
import { itsName } from './name';
import { CLOTH, fit, hour, later, near, onMeadow, place, put, speech, tell, tomorrow } from './picnic';

/** The new words of the three chapters. */
export const FIND = ['店', '商店', '超市', '衣服', '穿', '件'], CHOOSE = ['这个', '那个', '哪', '这些', '那些', '哪些'], EARN = ['新', '漂亮', '真', '几', '元', '千'];
const GOLD = [0xffc23a, 0xfff1cf, 0xff8a2a];
export const TAILOR = V('Bà thợ may', 'The tailor'), LADY = V('Vị khách sang trọng', 'The fine lady');
const lane = at('lane');
/** In the shop by lamplight. robe: does the coat still hang in the window? */
const inside = (s: Step, robe = true): Step => { const { enter } = s; return at('shop')(Object.assign(s, { enter: () => { hour(-.12); scenery.robe = robe; enter?.(); } })); };
const it = (x: number, z: number, more: Partial<Guest> = {}): void => put('eater', x, z, { wears: 'rags', ...more }), tailor = (x: number, z: number, more: Partial<Guest> = {}): void => put('tailor', x, z, more);
export const shine = (y = 1.6): void => burst(0, y, -2, 28, GOLD);
export const thing = (k: Thing, size = 1) => (x: number, z: number): void => show(k, x, z, size);
export const its = (): Both => V(itsName(), itsName());
/** What a player who listens well hears, and what anybody else does. */
export const hears = (short: string, full: string): string => lineOf(speech(false) === 'short' ? short : full);
/** A little closer. An upright phone steps back, so that nobody is cut off at its edges. */
export const close = (x: number, d = 5.6): Focus => ({ ...near(x, d), tall: { y: .9, d: d + 3.4 } });
export const ROOM: Focus = { ...CLOTH, d: 8.8, tall: { y: 1, d: 13 } };

// ---- Chapter 1: the shop nobody finds ------------------------------------------------------------------------------------------
const PLACES: Record<string, Spot & { hz: string; under: Thing }> = {
  shop: { x: -3.2, z: 1, y: 5.2, hz: '商店', under: 'coats', button: V('Dẫn tới đây', 'Lead them here') },
  market: { x: 0, z: 1, y: 5.2, hz: '超市', under: 'goods', button: V('Dẫn tới đây', 'Lead them here') },
  food: { x: 3.2, z: 1, y: 5.2, hz: '饭店', under: 'noodles', button: V('Dẫn tới đây', 'Lead them here') },
};
const ASKERS = [
  { by: 'ma', need: 'shop', words: ['商店'], short: 'cs_go_shop', full: 'cs_go_shop_not' }, { by: 'ba', need: 'market', words: ['超市'], short: 'cs_go_market', full: 'cs_go_market_not' }, { by: 'mei', need: 'market', words: ['超市'], short: 'cs_fruit', full: 'cs_fruit_not' },
] as const;
const FOLK = { ma: V('Cô hàng xóm', 'The neighbour'), ba: V('Bác lái đò', 'The ferryman'), mei: V('Cô bé', 'The little girl') };
let turn = 0;
const street = (): void => { clearCloth(); for (const p of Object.values(PLACES)) show(p.under, p.x, .2); put(ASKERS[turn].by, -1.6, 2.2, { r: .2, mood: 'wave' }); };
/** Where the player led them, and what the word they said means. */
const LED: Record<string, Both> = {
  shop: V('Trước mặt là một dãy áo: đây là 商店, shāngdiàn, cửa hàng.', 'A row of coats: this is the 商店, shāngdiàn, the shop.'),
  market: V('Kệ hàng cao ngất: đây là 超市, chāoshì, siêu thị.', 'Shelves up to the roof: this is the 超市, chāoshì, the supermarket.'),
  food: V('Mùi mì thơm phức: đây là 饭店, fàndiàn, quán ăn.', 'It smells of noodles: this is the 饭店, fàndiàn, the restaurant.'),
};
const WANTED: Record<string, Both> = { shop: V('Họ hỏi 商店 cơ!', 'They asked for the 商店!'), market: V('Họ hỏi 超市 cơ!', 'They asked for the 超市!') };
const lead = (): Step => {
  const s = byEar(craft, {
    who: 'sandy', kind: 'T10', words: ['商店', '超市'], from: [1.6, 4.8], folk: [], next: 'sa_door', watch: { ...WIDE, y: 2.2, d: 11.8, pitch: .2, tall: { y: 1.6, d: 17.5 } }, enter: () => { turn = 0; Object.values(PLACES).forEach((p, i) => putBoard(i, { hz: p.hz }, p.x, -.9, p.x, 9, 1.35)); street(); }, calm: () => { turn++; street(); },
    spots: Object.fromEntries(Object.entries(PLACES).map(([k, { x, z, y, button }]) => [k, { x, z, y, button }])),
    say: V('Hôm trước mình đi hỏi đường. Hôm nay có biển mới, người ta lại hỏi MÌNH! Nghe xem họ muốn đi đâu, rồi dẫn tới.', 'Last time we asked the way. Now that there are signs, people ask US! Listen for where they want to go, and lead them there.'), after: () => V('Cả ngõ nhộn nhịp hẳn lên. Còn tiệm may cuối ngõ thì...', 'The whole lane comes to life. But the tailor’s shop at the end...'),
    rounds: () => ASKERS.map((a): Heard => ({ line: hears(a.short, a.full), need: a.need, words: [...a.words], win: () => sfx.good(), next: V('Đúng chỗ rồi! Lại có người hỏi.', 'That is the place! Somebody else has a question.'), wrong: id => V(`${LED[id].vi} ${WANTED[a.need].vi}`, `${LED[id].en} ${WANTED[a.need].en}`) })),
  });
  return Object.assign(s, { label: V('Nghe rồi dẫn đường', 'Listen and lead the way'), name: () => q.done ? null : FOLK[ASKERS[turn].by] });
};

const dress = ([verb, what]: string[], right: boolean): void => {
  clearCloth(); const cloth = what === '衣服';
  if (verb === '卖') { it(0, .2, { mood: 'wave' }); show(cloth ? 'coatgreen' : 'bread', 1.5, .1); } else it(0, .4, { mood: right ? 'cheer' : 'sad', wears: verb === '穿' && cloth ? 'lent' : 'rags', full: verb === '吃' });
  if (verb === '穿' && !cloth) show('bread', 1.4, .2, .9);
  tailor(-2.2, -.4, { r: .5, mood: right ? 'cheer' : 'wave' }); poof(right); if (verb === '吃') sfx.bite();
};
const dressGag = ([verb, what]: string[]): Both => verb === '吃' ? what === '衣服' ? V('吃衣服: “ĂN quần áo đi!” Nó mừng rơn, nuốt gọn một ống tay áo. Thói cũ khó bỏ! Mặc là 穿.', '吃衣服: “EAT the clothes!” Overjoyed, it swallows a sleeve. Old habits! To wear is 穿.') : V('吃面包: “Ăn bánh mì đi!” Nó ăn sạch. No bụng rồi, mà vẫn run cầm cập.', '吃面包: “Eat the bread!” It eats it all up. Now it is full, and still shivering.')
  : verb === '卖' ? what === '衣服' ? V('卖衣服: “BÁN quần áo!” Nó đứng rao hàng, còn mình thì vẫn rét.', '卖衣服: “SELL the clothes!” It stands there crying its wares, as cold as ever.') : V('卖面包: “Bán bánh mì!” Bà thợ may gãi đầu: đây là tiệm may cơ mà?', '卖面包: “Sell the bread!” The tailor scratches her head: is this not a tailor’s?')
  : V('穿面包: “MẶC bánh mì vào!” Nó đội ổ bánh lên đầu, rất tự hào. Ấm được đúng hai cái tai.', '穿面包: “WEAR the bread!” It puts the loaf on its head and looks proud. It warms two ears and nothing else.');
const buy = ([verb, , what]: string[], right: boolean): void => {
  clearCloth(); tailor(-1.4, .1, { r: .4, mood: right ? 'cheer' : 'wave' }); child(.2, .5, { mood: right ? 'cheer' : '' }); it(1.3, .4, { wears: 'lent', r: -.3, mood: right ? 'cheer' : 'sad' }); show(what === '包子' ? 'buns' : 'coatred', verb === '卖' ? -2.9 : 2.8, -.2); poof(right);
};
const buyGag = ([verb, how, what]: string[]): Both => verb === '卖' ? V(`卖${how}${what}: “BÁN...” Bà lắc đầu: “Tiệm của tôi thì tôi bán chứ!” Mình tới để MUA: 买.`, `卖${how}${what}: “SELL...” She shakes her head: “I do the selling here!” We came to BUY: 买.`)
  : what === '包子' ? how === '一件' ? V('买一件包子: “mua một CHIẾC bánh bao”, như mua áo! Bà hỏi: “Bánh bao có tay áo không?” Mình cần quần áo cơ.', '买一件包子: a bun, counted like a shirt! “With or without sleeves?” she asks. We need clothes.') : V('买一个包子: “mua một cái bánh bao”. Nói thì đúng, mà nhầm tiệm rồi!', '买一个包子: “buy a bun”. Well said, but in the wrong shop!')
  : V('买一个衣服: bà hiểu, nhưng quần áo không đếm bằng 个. Đếm từng chiếc áo thì dùng 件!', '买一个衣服: she understands, but clothes are not counted with 个. Each piece of clothing is a 件!');

const wearing = (wears: Wear, more: Partial<Guest> = {}) => (): void => it(1.3, .2, { wears, ...more });

const ONE: Record<string, Step> = {
  sa_intro: lane(tell({ who: 'villager', name: () => V('Người mẹ', 'The mother'), line: () => 'cs_cold', next: 'sa_guess', watch: ROOM, enter: () => { fresh(); mother(-1.5, -2.9, { r: .5, mood: 'wave' }); child(-.2, -2.5, { r: .5, mood: 'sad' }); it(1.2, -2.6, { r: -.4, mood: 'sad' }); place(3.8, .2); },
    text: () => V(`Bộ đồ rách của ${itsName()} toàn là giấy vụn, còn sót lại từ những trang sách nó từng nuốt. “Cuối ngõ có tiệm may. Nhưng lâu rồi chẳng thấy tấm biển nào...”`, `${itsName()}’s rags are nothing but scraps of paper, left over from the pages it once swallowed. “There is a tailor at the end of the lane. But I have not seen a sign there for years...”`) })),
  sa_guess: lane(guess({ who: 'tripitaka', next: 'sa_teach1', after: V('书店 bán sách, 饭店 bán cơm. Vậy 店 là TIỆM, cửa hàng: nơi người ta bán đồ!', '书店 sells books, 饭店 sells meals. So a 店 is a SHOP: a place where things are sold!'), list: [{ word: '店', said: V('', ''), say: V('书店 là hiệu sách, 饭店 là quán ăn. Vậy một mình chữ 店 là gì? Đoán thử, sai cũng không sao!', '书店 is a bookshop, 饭店 is a restaurant. So what is 店 all by itself? Take a guess, a wrong one costs nothing!'), spots: [
    { put: (x, z) => { show('goods', x, z - .4, .9); put('jie', x + 1.1, z + .2, { r: -.3, mood: 'wave' }); }, button: V('Nơi bán hàng', 'The place that sells things') },
    { put: thing('home'), button: V('Ngôi nhà', 'The house'), no: V('Trong nhà có cả gia đình đang ngủ, chẳng bán gì. Nhà là 家.', 'A family is asleep in there, and nothing is for sale. A home is 家.') },
    { put: thing('cow', .62), button: V('Con bò', 'The cow'), no: V('Con bò lại được mời! Nó chẳng bán gì cả, chỉ nhai thôi.', 'The cow is back! It sells nothing at all. It only chews.') },
  ] }] })),
  sa_teach1: lane(teach({ who: 'sandy', next: 'sa_signs', list: [
    { ch: '店', word: '店', say: V('广 là mái hiên. Viết xong, dưới mái hiên sẽ bày đầy hàng!', '广 is a roof. Write it, and the wares are laid out beneath!'), does: () => { clearCloth(); show('coats', 0, -2); shine(); } },
    { ch: '商', word: '商店', only: PARTS.商, say: V('商 là buôn bán: phải mở MIỆNG 口 mời khách. Viết cái miệng ở giữa đi!', '商 is trade, and a trader must open the MOUTH 口. Write the one in the middle!'), does: () => { clearCloth(); put('jie', -1, -2, { r: .3, mood: 'wave' }); show('coats', .8, -2); shine(); } },
    { ch: '超', word: '超市', only: PARTS.超, say: V('超 là vượt hơn, “siêu”. Viết phần bên phải: 刀 trên 口.', '超 is to go beyond, “super”. Write the right side: 刀 over 口.'), does: () => { clearCloth(); show('goods', 0, -2, .8); shine(); } },
    { ch: '市', word: '超市', say: V('市 là chợ, là thị. Siêu + thị, thành cái gì?', '市 is a market. Super + market: what do you get?'), does: () => { clearCloth(); show('goods', -.9, -2); show('goods1', 1.1, -2); shine(2); } },
  ], after: V('店 là tiệm, 商店 là cửa hàng, 超市 là siêu thị. Biển trong ngõ mất chữ hết rồi, mình treo lại nào!', '店 and 商店 are a shop, 超市 is a supermarket. The signs in this lane have lost their words: let us hang new ones!') })),
  sa_signs: lane(impostor({ who: 'sandy', words: ['店', '商店', '超市'], next: 'sa_lead', say: V('Sa Tăng treo biển lại cho cả ngõ. Có một tấm treo nhầm chỗ. Tấm nào? Đi tới đó!', 'Sandy hangs new signs all along the lane. One is in the wrong place. Which one? Walk there!'), after: V('Biển đúng, đèn sáng. Thế là người ta kéo tới!', 'The signs are right, the lights go on, and here come the people!'), rounds: [
    { said: V('Đúng! Ở đây bán áo chứ không bán cơm: 商店. Thêm lượt nữa.', 'Right! They sell coats here, not meals: 商店. Once more.'), stands: [
      { hz: '书店', under: thing('books'), no: V('Sách xếp thẳng hàng: 书店, hiệu sách, đúng rồi.', 'Books in a row: 书店, a bookshop, is right.'), words: ['店'] }, { hz: '饭店', under: thing('noodles'), no: V('Mì nóng đây: 饭店, quán ăn, đúng rồi.', 'Hot noodles: 饭店, a restaurant, is right.'), words: ['店'] }, { hz: '饭店', under: thing('coats'), lies: true, truth: '商店', words: ['商店'] }] },
    { said: V('', ''), stands: [
      { hz: '超市', under: thing('books'), lies: true, truth: '书店', words: ['超市'] }, { hz: '商店', under: thing('coats'), no: V('Cửa hàng bán áo: 商店 đúng rồi.', 'A shop with coats: 商店 is right.'), words: ['商店'] }, { hz: '超市', under: thing('goods'), no: V('Kệ nào cũng đầy ắp đủ thứ: 超市 đúng rồi.', 'Every shelf is full of all sorts of things: 超市 is right.'), words: ['超市'] }] },
  ] })),
  sa_lead: lane(readable(lead())),
  sa_door: inside(tell({ who: 'villager', name: () => TAILOR, line: () => 'cs_somebody', next: 'sa_teach2', watch: ROOM, enter: () => { tailor(0, -3, { mood: 'cheer' }); show('coats1', -2.6, -4.2); show('coats2', 2.6, -4.2); place(4, .4); },
    text: () => V('Đẩy cửa vào, ai cũng sững lại: áo quần treo kín từ sàn lên trần. Bà thợ may đánh rơi cả kéo. Tấm biển mất chữ đã bao năm, và từng ấy năm không một ai tìm ra tiệm của bà.', 'You push the door open and stop short: clothes from floor to ceiling. The tailor drops her scissors. Years ago her sign lost its words, and in all those years nobody ever found her shop.') })),
  sa_teach2: inside(teach({ who: 'tripitaka', next: 'sa_dress', list: [
    { ch: '衣', word: '衣服', say: V('Cổ áo ở trên, hai vạt ở dưới. Bà may cái gì vậy?', 'A collar above, two skirts below. What does she make?'), does: () => { clearCloth(); show('coatred', 0, -2); shine(); } },
    { ch: '服', word: '衣服', say: V('Thêm 服 nữa là đủ bộ: y phục.', 'Add 服, and the outfit is complete.'), does: () => { clearCloth(); show('coatred', -1, -2); show('coatblue', 1, -2); shine(); } },
    { ch: '穿', word: '穿', say: V('Trên là 穴, cái lỗ. Chui đầu qua lỗ, thế là đang làm gì?', '穴, a hole, is on top. You put your head through it: what are you doing?'), does: () => { clearCloth(); child(0, -2, { mood: 'cheer' }); it(1.2, -2, { wears: 'lent' }); shine(); } },
    { ch: '件', word: '件', say: V('Đếm người thì dùng 个. Còn đếm quần áo thì dùng chữ này!', 'People are counted with 个. For clothes there is this one!'), does: () => { clearCloth(); show('coatred', -1.6, -2); show('coatblue', 0, -2); show('coatgreen', 1.6, -2); shine(); } },
  ], after: V('衣服 là quần áo, 穿 là mặc. 一件, 两件: một chiếc, hai chiếc.', '衣服 is clothes, 穿 is to wear. 一件, 两件: one piece, two pieces.') })),
  sa_dress: inside(errands(beside(() => it(-2.35, 2.6, { r: .2, mood: 'sad' })), { who: 'wukong', words: ['穿', '衣服', '买', '件'], whole: true, next: 'sa_pig', after: V('一件衣服. Bà rút thước dây ra: “Vậy thì phải đo đã!”', '一件衣服. She pulls out her tape: “Then let me measure you first!”'), rounds: [
    { slots: [['穿', '吃', '卖'], ['衣服', '面包']], want: ['穿', '衣服'], line: lineOf('cs_wear'), does: dress, gag: dressGag, say: V('Bà cho nó mượn tạm một chiếc áo. Nó cầm áo, há miệng ra... Nói mau: MẶC ÁO VÀO!', 'She lends it a coat for now. It takes the coat and opens its mouth wide... Quick, tell it: PUT YOUR CLOTHES ON!'), said: V('Nó chui đầu vào, chui mãi mới ra. Áo mượn, nhưng ấm!', 'It dives in head first, and comes out at last. Only borrowed, but warm!') },
    { slots: [['买', '卖'], ['一件', '一个'], ['衣服', '包子']], want: ['买', '一件', '衣服'], about: ['买', '件', '衣服'], line: lineOf('cs_buy_one'), does: buy, gag: buyGag, say: V('Bà hỏi mình tới làm gì. Nói với bà: MUA MỘT CHIẾC ÁO.', 'She asks what brings you here. Tell her: BUY ONE PIECE OF CLOTHING.') },
  ] })),
  sa_pig: inside(readable(lies({ words: ['衣服', '穿', '件'], next: 'sa_ink', say: V('Bát Giới đi một vòng quanh tiệm, thấy gì cũng nói. Khớp thì tới 对, không khớp thì tới 不对.', 'Pigsy wanders through the shop and talks about everything he sees. If it fits, walk to 对. If not, to 不对.'), after: V('Hắn ướm thử hết cả tiệm. Không chiếc nào cài nổi cúc.', 'He tries on the whole shop. Not one button will close.'), rounds: [
    { line: lineOf('cs_it_wears'), honest: true, words: ['穿'], no: V('Nó đang mặc chiếc áo xanh đi mượn: 穿了一件衣服, đúng rồi!', 'It has the borrowed green coat on: 穿了一件衣服 is true!'), scene: wearing('lent', { mood: 'cheer' }) },
    { line: lineOf('cs_two'), honest: false, words: ['件'], no: V('Đếm lại nào: ba chiếc! 两件 là hai chiếc.', 'Count again: three of them! 两件 is two pieces.'), scene: () => { show('coatred', -.1, -.4, .9); show('coatblue', 1, .1, .9); show('coatgreen', 2, -.4, .9); } },
    { line: lineOf('cs_it_eats'), honest: false, words: ['衣服'], no: V('Nhìn trước mặt nó kìa: bánh bao mà! 衣服 là quần áo. Lần này nó ngoan.', 'Look what is in front of it: buns! 衣服 is clothes. This time it behaved.'), scene: () => { it(.8, .2, { wears: 'lent', full: true }); show('buns', 2, .2, .8); } },
    { line: lineOf('cs_two'), honest: true, words: ['件'], no: V('Một, hai: 两件, đúng hai chiếc!', 'One, two: 两件, two pieces!'), scene: () => { show('coatred', .4, 0); show('coatblue', 1.8, 0); } },
  ] }))),
  sa_ink: inside(mend({ who: 'tripitaka', words: ['衣服', '穿', '件'], next: 'sa_tooth', hide: true, get only() { return gaps({ 服: [4, 5, 6, 7], 穿: [5, 6, 7, 8], 件: [2, 3, 4, 5] }); },
    holes: [{ hz: '衣服', at: [0, 1], caption: V('quần áo', 'clothes') }, { hz: '一件', at: 1, caption: V('một chiếc', 'one piece'), line: '件' }, { hz: '穿', at: 0, caption: V('mặc', 'to wear') }],
    say: i => [V('Nhãn trên tủ cũng mất chữ. Viết lại giúp bà, từ trí nhớ: “quần áo”.', 'The labels on the cupboards have lost their words as well. Help her write them again, from memory: “clothes”.'), V('“Một chiếc”: người 亻 và con bò 牛.', '“One piece”: a person 亻 and an ox 牛.'), V('“Mặc”: cái lỗ ở trên, cái răng ở dưới.', '“To wear”: a hole above, a tooth below.')][i], after: V('Bà lướt tay trên từng nhãn. Rồi bà vào kho, lôi ra một tấm biển cũ.', 'She runs her hand over every label. Then she goes to the back and drags out an old sign.') })),
  sa_tooth: inside(tell({ who: 'villager', name: () => TAILOR, line: () => 'cs_who_ate', next: 'sa_end', watch: ROOM, enter: () => { tailor(-1.9, -3.1, { r: .4, mood: 'sad' }); show('sign', 0, -2.7); child(1.45, -2.7, { r: -.2, mood: 'sad' }); it(2.75, -2.7, { r: -.4, mood: 'sad', wears: 'lent' }); place(4.4, -.2); },
    text: () => V(`“Một buổi sáng, tôi mở cửa thì chữ đã biến mất.” Trên gỗ là những vết răng. Răng bé xíu. ${itsName()} lùi ra sau lưng 小明, tay vẫn nắm chặt chiếc áo bà cho mượn.`, `“One morning I opened the door, and the words were gone.” There are tooth marks in the wood. Tiny ones. ${itsName()} edges behind 小明, still clutching the coat she lent it.`) })),
  sa_end: inside({ who: 'wukong', read: true, apart: true, next: 'sb_intro', watch: () => ROOM, card: () => wonCard(FIND, g), enter: () => { tailor(-1.9, -3.1, { r: .4, mood: 'sad' }); show('sign', 0, -2.7); it(2.1, -2.8, { r: -.5, mood: 'sad', wears: 'lent' }); place(4.4, -.2); tomorrow(...FIND); sfx.win(); },
    say: V('Bà nhìn tấm biển, nhìn bộ răng, rồi nhìn đôi tay đang run. Bà sẽ nói gì đây? Nghỉ ở đây là đẹp nhất, mai quay lại tiệm!', 'She looks at the sign, at the teeth, and at the shaking paws. What will she say? This is the best place to stop. Tomorrow we come back to the shop!') }),
};

// ---- Chapter 2: this one or that one ---------------------------------------------------------------------------------------------
/** Who stands beside the coat of this round, and who stands far from it. All of them speak of the same one. */
const beside_ = (hz: string, who: 'ma' | 'jie', what: Thing, more: Partial<Stand>): Stand => ({ hz, under: (x, z) => { put(who, x - .8, z + .1, { r: .3, mood: 'wave' }); show(what, x + .5, z, .95); }, ...more }), away = (hz: string, who: 'ba' | 'ge' | 'mei', more: Partial<Stand>): Stand => ({ hz, under: (x, z) => put(who, x, z, { mood: 'wave' }), ...more });
const RUN: Record<string, Both> = {
  些: V('Cả đám chạy theo nó: 些, nhiều cái!', 'A whole crowd runs after it: 些, several of them!'), 哪: V('Nó nghiêng đầu, há miệng 口: 哪, nào?', 'It tilts its head and opens its mouth 口: 哪, which?'), 个: V('Nó giơ một ngón tay: 个, một cái!', 'It holds up one finger: 个, just one!'),
  那: V('Nó chỉ tay ra xa: 那, kia! Không có 口 thì không phải là hỏi.', 'It points far away: 那, that! With no 口, it is not a question.'), 件: V('Nó khoác áo vào: 件, chiếc, để đếm quần áo.', 'It slips into a coat: 件, for counting clothes.'),
};
const chase = hunt({
  chars: ['些', '哪', '个', '那', '件'], seek: ['些', '哪', '个'], ring: { x: 0, z: 3.4, r: 3.3 }, wrong: ch => RUN[ch],
  ask: ch => ({ 些: V('Rương cúc áo đổ ụp, chữ trên nhãn chạy tán loạn! Bắt chữ dùng khi có NHIỀU cái.', 'The button box tips over, and the characters on the labels run for it! Catch the one for SEVERAL things.'), 哪: V('Giờ bắt chữ để HỎI: “nào?”', 'Now the one that ASKS: “which?”'), 个: V('Còn chữ dùng cho MỘT cái nữa!', 'And the one for a SINGLE thing!') })[ch]!,
});

/** Two of them point at the clothes, each from their own side of the shop. */
const RACKS: Record<string, { x: number; what: Thing }> = { oneleft: { x: -4.75, what: 'coatred' }, manyleft: { x: -1.5, what: 'coats1' }, oneright: { x: 1.75, what: 'coatblue' }, manyright: { x: 5, what: 'coats2' } };
const POINTS = [
  { by: 'eater', need: 'oneleft', words: ['这个'], line: () => speech(false) === 'short' ? '我要这个。' : lineOf('cs_this_not') }, { by: 'di', need: 'manyleft', words: ['那些'], line: () => hears('cs_those', 'cs_those_not') },
  { by: 'eater', need: 'oneright', words: ['那个'], line: () => speech(false) === 'short' ? '我要那个。' : lineOf('cs_that_not') }, { by: 'di', need: 'manyright', words: ['这些'], line: () => hears('cs_these', 'cs_these_not') },
] as const;
let point = 0;
const pointers = (): void => {
  clearCloth(); const { by } = POINTS[point]; for (const [, r] of Object.entries(RACKS)) show(r.what, r.x, .1, .82);
  it(-3.2, .5, { r: .2, wears: 'lent', mood: by === 'eater' ? 'wave' : '' }); child(3.25, .5, { r: -.2, mood: by === 'di' ? 'wave' : '' });
};
const pointing = (): Step => {
  const s = byEar(craft, {
    who: 'wukong', kind: 'T10', words: ['这个', '那些', '那个', '这些'], from: [0, 4.8], folk: [], next: 'sb_ask', watch: { ...WIDE, y: 1.5, d: 12.8, tall: { y: 1, d: 21.5 } }, enter: () => { point = 0; pointers(); }, calm: () => { point++; pointers(); },
    spots: Object.fromEntries(Object.entries(RACKS).map(([k, r]) => [k, { x: r.x, z: .9, button: k.startsWith('one') ? V('Lấy chiếc này', 'Take this one') : V('Lấy cả giá này', 'Take this whole rail') }])),
    say: V('Thử đồ thôi! Nhìn xem AI đang chỉ. Gần hay xa người đó? MỘT chiếc hay NHIỀU chiếc? Nghe rồi lấy giúp.', 'Time to try things on! See WHO is pointing. Is it near them or far away? ONE piece or SEVERAL? Listen, then fetch it.'), after: () => V('Áo chất thành núi. Mà vẫn chưa chiếc nào vừa cả!', 'There is a mountain of clothes now, and still nothing that fits!'),
    rounds: () => POINTS.map((p): Heard => ({
      line: p.line(), need: p.need, words: [...p.words], win: () => sfx.good(), next: V('Đúng thứ đó! Giờ nhìn xem ai chỉ tiếp.', 'That is it! Now see who points next.'),
      wrong: id => { const far = p.words[0].startsWith('那'), many = p.words[0].endsWith('些'), right = p.need.endsWith('left') === id.endsWith('left');
        return !right ? far ? V('Chỗ này ở ngay cạnh người đang chỉ. Người ấy nói 那: đằng KIA, xa mình.', 'This is right beside the one who points. They said 那: over THERE, away from them.') : V('Chỗ này ở xa người đang chỉ. Người ấy nói 这: ngay ĐÂY, cạnh mình.', 'This is far from the one who points. They said 这: right HERE, beside them.')
          : many ? V('Đúng phía rồi, nhưng đây chỉ có một chiếc. 些 là NHIỀU chiếc!', 'The right side, but there is only one here. 些 is SEVERAL!') : V('Đúng phía rồi, nhưng đây có tới ba chiếc. 个 là MỘT cái thôi!', 'The right side, but there are three here. 个 is just ONE!'); },
    })),
  });
  return Object.assign(s, { label: V('Nghe rồi lấy giúp', 'Listen and fetch it'), name: () => q.done ? null : POINTS[point].by === 'eater' ? its() : V('Tiểu Minh', 'Xiaoming') });
};

const askIt = ([who, like, what]: string[], right: boolean): void => { clearCloth(); it(0, .5, { wears: 'lent', mood: right ? 'cheer' : who === '我' ? 'wave' : 'sad' }); tailor(-1.8, -.2, { r: .5, mood: right ? 'cheer' : '' }); if (what === '那个') show(like === '不喜欢' ? 'oldcoat' : 'coatgreen', 1.8, .1); poof(right); };
const askGag = ([who, like, what]: string[]): Both => who === '我' ? what === '哪个' ? V(`我${like}哪个: “TÔI ${like === '喜欢' ? 'thích' : 'không thích'} cái nào nhỉ?” Nó nhìn bạn: “Hỏi tôi thì làm sao tôi biết?” Phải hỏi NÓ: 你.`, `我${like}哪个: “Which one do I ${like === '喜欢' ? 'like' : 'not like'}?” It stares at you: how should it know? Ask about IT: 你.`) : V(`我${like}那个: “TÔI ${like === '喜欢' ? 'thích' : 'không thích'} cái kia.” Bà ghi lại. Nhưng hôm nay đâu phải mua cho bạn!`, `我${like}那个: “I ${like === '喜欢' ? 'like' : 'do not like'} that one.” She writes it down. But today is not about you!`)
  : like === '不喜欢' ? what === '哪个' ? V('你不喜欢哪个: “Bạn KHÔNG thích cái nào?” Nó chỉ từng chiếc một, chỉ mãi, chỉ mãi. Hỏi cái nó THÍCH đi!', '你不喜欢哪个: “Which one do you NOT like?” It points at one after another, on and on. Ask what it LIKES!') : V('你不喜欢那个: “Bạn không thích cái kia.” Nó ngơ ngác: “Thế à?” Đây là câu kể, chưa phải câu hỏi.', '你不喜欢那个: “You do not like that one.” “Oh?” it says. That tells it something. It does not ask.')
  : V('你喜欢那个: “Bạn thích cái KIA.” Nó ngoan ngoãn gật đầu, ôm luôn cái áo bạn chỉ. Đừng chọn hộ, hãy HỎI: 哪, có 口!', '你喜欢那个: “You like THAT one.” It nods politely and takes the one you pointed at. Do not choose for it, ASK: 哪, with a 口!');
const askAll = ([who, verb, what]: string[], right: boolean): void => { clearCloth(); child(-1.1, .5, { r: .2, mood: right ? 'cheer' : '' }); mother(0, -.1, { mood: right ? 'cheer' : '' }); put('pigsy', 1.3, .3, { r: -.2, mood: right ? 'cheer' : who === '我们' ? 'wave' : 'sad' }); if (verb === '卖' || what !== '哪些') show(what === '哪个' ? 'coatred' : 'coats', 2.9, -.1); poof(right); };
const allGag = ([who, verb, what]: string[]): Both => verb === '卖' ? V(`${who}卖${what}: “${who === '你们' ? 'Các bạn' : 'Chúng tôi'} BÁN...” Bà bật cười: “Định mở tiệm cạnh tranh với tôi đấy à?” Thích là 喜欢.`, `${who}卖${what}: “${who === '你们' ? 'You' : 'We'} SELL...” She laughs: “Are you opening a shop of your own?” To like is 喜欢.`)
  : who === '我们' ? V(`我们喜欢${what}: “CHÚNG TÔI thích...” Mọi người quay sang nhìn bạn. Muốn hỏi họ thì phải là 你们!`, `我们喜欢${what}: “WE like...” They all turn to look at you. To ask them, say 你们!`)
  : what === '那些' ? V('你们喜欢那些: “Các bạn thích những cái KIA.” Cả nhà gật gù, ôm hết những thứ bạn chỉ. Hỏi thì phải có 口: 哪些!', '你们喜欢那些: “You all like THOSE.” They nod and take whatever you pointed at. A question has a 口 in it: 哪些!') : V('你们喜欢哪个: “thích cái nào”, MỘT cái cho cả nhà?! Ba người cùng kéo một chiếc áo. Nhiều cái thì dùng 些!', '你们喜欢哪个: which ONE, for all of them?! Three people pull at the same coat. For several, say 些!');

/** Clothes near Pigsy, and clothes far behind him. */
const sizes = (close: Thing, far: Thing) => (): void => { show(close, .3, .5, close.includes('big') ? .75 : 1); show(far, 1.75, -3.6, .95); };
/** The coat in the window, and who looks up at it. */
const WINDOW: Focus = { x: 0, y: 1.55, z: -4, d: 9.4, yaw: 0, pitch: .12, tall: { y: 1.5, d: 12 } };
const TWO: Record<string, Step> = {
  sb_intro: inside(tell({ who: 'villager', name: () => TAILOR, line: () => 'cs_which', next: 'sb_teach', watch: ROOM, enter: () => { fresh(); tailor(-1.3, -3, { r: .5, mood: 'wave' }); it(1, -2.7, { r: -.4, mood: 'sad', wears: 'lent' }); child(2.1, -3, { r: -.4 }); place(4.4, -.2); },
    text: () => V(`Bà im lặng một lúc lâu. “Cái rét trước đã. Tấm biển tính sau.” Rồi bà hỏi ${itsName()} một câu mà từ trước tới giờ chưa ai hỏi nó: nó thích chiếc NÀO?`, `She is silent for a long while. “First the cold. The sign can wait.” Then she asks ${itsName()} something nobody has ever asked it: WHICH one does it like?`) })),
  sb_teach: inside(about(teach({ who: 'tripitaka', next: 'sb_signs', list: [
    { ch: '哪', word: '哪', say: V('那 là kia. Có thêm cái miệng 口 thì thành câu hỏi: cái NÀO?', '那 is that. With a mouth 口 it asks: WHICH one?'), does: () => { clearCloth(); show('coatred', -1.1, -2); show('coatblue', 1.1, -2); it(0, -1.6, { wears: 'lent', mood: 'wave' }); shine(); } },
    { ch: '个', word: '这个', say: V('这 là này. Viết 个, và chỉ còn MỘT cái, ngay gần đây.', '这 is this. Write 个, and there is just ONE of it, right here.'), does: () => { clearCloth(); it(-.7, -1.8, { wears: 'lent', r: .4, mood: 'wave' }); show('coatred', .7, -2); shine(); } },
    { ch: '些', word: '那些', say: V('那 là kia. Viết 些, và ở đằng kia có NHIỀU cái.', '那 is that. Write 些, and there are SEVERAL of them over there.'), does: () => { clearCloth(); it(-1.4, -1.4, { wears: 'lent', r: .8, mood: 'wave' }); show('coats', 1.4, -3.6); shine(); } },
  ], after: V('Gần là 这, xa là 那, hỏi là 哪. Một cái là 个, nhiều cái là 些. Ghép lại được sáu từ!', 'Near is 这, far is 那, and 哪 asks. One is 个, several are 些. Put together, that makes six words!') }), CHOOSE, ['哪', '这个', '那些'])),
  sb_signs: inside(impostor({ who: 'sandy', words: ['这个', '那个', '这些', '那些'], next: 'sb_point', say: V('Cả ba người cùng nói về MỘT chỗ treo áo, mỗi người đứng một nơi. Biển của ai sai? Đi tới đó!', 'All three speak of the SAME clothes, each from where they stand. Whose sign is wrong? Walk there!'), after: V('Hai điều phải nhìn: gần hay xa, một hay nhiều.', 'Two things to look at: near or far, one or several.'), rounds: [
    { said: V('Đúng! Chiếc áo ở xa người đó: phải là 那个. Thêm lượt nữa.', 'Right! The coat is far from that one: it should be 那个. Once more.'), stands: [
      beside_('这个', 'ma', 'coatred', { no: V('Một chiếc áo, ngay cạnh cô: 这个 đúng rồi.', 'One coat, right beside her: 这个 is right.'), words: ['这个'] }), away('那个', 'ba', { no: V('Một chiếc áo, ở xa bác: 那个 đúng rồi.', 'One coat, far from him: 那个 is right.'), words: ['那个'] }), away('这个', 'ge', { lies: true, truth: '那个', words: ['这个', '那个'] })] },
    { said: V('', ''), stands: [
      away('那个', 'ba', { lies: true, truth: '那些', words: ['那个', '那些'] }), beside_('这些', 'jie', 'coats', { no: V('Ba chiếc áo, ngay cạnh cô: 这些 đúng rồi.', 'Three coats, right beside her: 这些 is right.'), words: ['这些'] }), away('那些', 'mei', { no: V('Ba chiếc áo, ở xa cô bé: 那些 đúng rồi.', 'Three coats, far from her: 那些 is right.'), words: ['那些'] })] },
  ] })),
  sb_point: inside(readable(pointing())),
  sb_ask: inside(errands(beside(() => it(-2.35, 2.6, { r: .2, wears: 'lent' })), { who: 'wukong', words: ['你', '喜欢', '哪', '你们', '哪些'], whole: true, next: 'sb_hunt', after: V('哪个 hỏi một cái, 哪些 hỏi nhiều cái. Có 口 là hỏi!', '哪个 asks for one, 哪些 for several. The 口 means a question!'), rounds: [
    { slots: [['你', '我'], ['喜欢', '不喜欢'], ['哪个', '那个']], want: ['你', '喜欢', '哪个'], about: ['你', '喜欢', '哪'], line: lineOf('cs_you_which'), does: askIt, gag: askGag, say: V('Nó cứ đứng ngẩn ra. Hỏi nó: BẠN THÍCH CÁI NÀO?', 'It just stands there, at a loss. Ask it: WHICH ONE DO YOU LIKE?'), said: V('Nó suy nghĩ rất nghiêm túc. Chọn cho mình, hóa ra khó thế!', 'It thinks very hard. Who knew that choosing for yourself is so difficult!') },
    { slots: [['你们', '我们'], ['喜欢', '卖'], ['哪些', '那些', '哪个']], want: ['你们', '喜欢', '哪些'], line: lineOf('cs_all_which'), does: askAll, gag: allGag, say: V('Trong lúc nó nghĩ, hỏi cả nhà luôn: CÁC BẠN THÍCH NHỮNG CÁI NÀO?', 'While it thinks, ask everybody else: WHICH ONES DO YOU ALL LIKE?') },
  ] })),
  sb_hunt: inside(about({ who: 'sandy', next: 'sb_ink', at: () => me, watch: () => ({ ...YARD, z: 3.2, d: 10.5, tall: { d: 18 } }), after: V('些 nhiều cái, 个 một cái, 哪 để hỏi. Nhốt lại vào nhãn thôi!', '些 for several, 个 for one, 哪 to ask. Back onto your labels, all of you!'), ...chase, enter: () => { place(0, .4); me.r = 0; q.look = 0; chase.enter!(); }, go: () => chase.go!().map(o => ({ ...o, words: o.words!.filter(w => '些哪个'.includes(w)) })) }, ['这些', '哪', '这个'])),
  sb_ink: inside(mend({ who: 'tripitaka', words: ['哪', '这个', '那些'], next: 'sb_pig', hide: true, get only() { return gaps({ 哪: [0, 1, 2], 些: [6, 7] }); },
    holes: [{ hz: '哪件', at: 0, caption: V('chiếc nào', 'which piece'), line: '哪' }, { hz: '这个', at: 1, caption: V('cái này', 'this one') }, { hz: '那些', at: 1, caption: V('những cái kia', 'those') }],
    say: i => [V('Viết lại nhãn cho bà, từ trí nhớ. “Chiếc NÀO”: chữ để hỏi, có 口.', 'Write her labels again, from memory. “WHICH piece”: the one that asks, with a 口.'), V('“Cái này”: MỘT cái thôi.', '“This one”: just ONE.'), V('“Những cái kia”: có NHIỀU cái, 二 ở dưới cùng.', '“Those”: SEVERAL of them, with 二 at the very bottom.')][i], after: V('Nhãn đâu vào đấy. Giờ thử đồ!', 'Every label is in its place. Now for the fitting!') })),
  sb_pig: inside(readable(lies({ words: ['那个', '这些'], next: 'sb_fit', say: V('Bát Giới tìm áo cỡ to. Hắn nói về cái GẦN hắn hay cái ở XA? Khớp thì tới 对, không khớp thì tới 不对.', 'Pigsy is looking for something large. Does he speak of what is NEAR him, or FAR away? If it fits, walk to 对. If not, to 不对.'), after: V('Cỡ to nhất tiệm, mà hắn hít vào một hơi mới vừa!', 'The largest size in the shop, and he still has to hold his breath!'), rounds: [
    { line: lineOf('cs_that_big'), honest: false, words: ['那个'], no: V('那个 là cái ở XA, mà chiếc đó bé tí! To là chiếc ngay cạnh hắn.', '那个 is the one FAR away, and that is tiny! The big one is right beside him.'), scene: sizes('coatbig', 'coatsmall') },
    { line: lineOf('cs_that_big'), honest: true, words: ['那个'], no: V('那个 là cái ở XA: chiếc áo xanh to đùng kia. Hắn nói đúng!', '那个 is the one FAR away: that huge blue coat. He is right!'), scene: sizes('coatsmall', 'coatbig') },
    { line: lineOf('cs_these_big'), honest: true, words: ['这些'], no: V('这些 là những cái GẦN hắn: chiếc nào cũng to. Hắn nói đúng!', '这些 are the ones NEAR him, and all of them are big. He is right!'), scene: sizes('coatsbig', 'coatssmall') },
    { line: lineOf('cs_these_big'), honest: false, words: ['这些'], no: V('这些 là những cái GẦN hắn, mà mấy chiếc đó bé tí! To là mấy chiếc ở đằng xa.', '这些 are the ones NEAR him, and they are tiny! The big ones are far away.'), scene: sizes('coatssmall', 'coatsbig') },
  ] }))),
  sb_fit: inside(tell({ who: 'villager', name: () => TAILOR, line: () => 'cs_fit', next: 'sb_window', watch: close(0, 5.4), enter: () => { it(-.1, -2.8, { wears: 'big', mood: 'sad' }); tailor(-1.9, -3.4, { r: .5, mood: 'wave' }); show('coatsmall', 1.5, -3.2); place(4, .4); },
    text: () => V('Chiếc này tay áo quét đất, bước một bước là ngã. Chiếc kia vừa cài cúc thì cúc bay mất. Ba mươi chiếc áo, và chiếc nào cũng là của người khác.', 'In this one the sleeves sweep the floor, and it trips at every step. On that one the button popped right off. Thirty coats, and every one of them is made for somebody else.') })),
  sb_window: inside(tell({ who: 'villager', name: its, line: () => 'cs_like_that', next: 'sb_end', watch: WINDOW, enter: () => { it(-1.3, -3.8, { wears: 'lent', r: 2.5, mood: 'wave' }); child(1.4, -3.7, { r: -2.6 }); place(4.6, -1); },
    text: () => V('Nó thôi không nhìn quanh nữa. Tay nó chỉ lên cửa sổ, nơi ánh trăng rọi vào chiếc áo đỏ đính sao vàng. 那个: cái KIA. Lần đầu tiên nó muốn một thứ, mà không há miệng ra.', 'It has stopped looking around. It points up at the window, where the moon shines on a red coat with golden stars. 那个: THAT one. For the first time it wants something, and does not open its mouth.') })),
  sb_end: inside({ who: 'wukong', read: true, apart: true, next: 'sc_intro', watch: () => WINDOW, card: () => wonCard(CHOOSE, g), enter: () => { it(-1.3, -3.8, { wears: 'lent', r: 2.5 }); child(1.4, -3.7, { r: -2.6 }); place(4.6, -1); tomorrow(...CHOOSE); sfx.win(); },
    say: V('Bà thợ may thở dài. Chiếc áo ấy có gắn một tấm giá, và con số trên đó dài lắm... Nghỉ ở đây là đẹp nhất, mai tính chuyện tiền nong!', 'The tailor sighs. There is a price tag on that coat, and a long number on the tag... This is the best place to stop. Tomorrow we talk about money!') }),
};

// ---- Chapter 3: a thousand yuan ----------------------------------------------------------------------------------------------------
/** Three coats with their prices, round after round. */
const TAGS = [
  { need: '三千元', from: ['三十元', '三千元', '三百元'], short: 'cs_3000', full: 'cs_3000_not', words: ['千'] },
  { need: '八百元', from: ['八百元', '八千元', '八十元'], short: 'cs_800', full: 'cs_800_not', words: ['元'] },
  { need: '九千元', from: ['七千元', '九百元', '九千元'], short: 'cs_9000', full: 'cs_9000_not', words: ['千'] },
];
const SAID: Record<string, string> = { 三十元: 'sānshí yuán', 三百元: 'sānbǎi yuán', 三千元: 'sānqiān yuán', 八十元: 'bāshí yuán', 八百元: 'bābǎi yuán', 八千元: 'bāqiān yuán', 七千元: 'qīqiān yuán', 九百元: 'jiǔbǎi yuán', 九千元: 'jiǔqiān yuán' };
const IN_WORDS: Record<string, Both> = { 三十元: V('30 tệ', '30 yuan'), 三百元: V('300 tệ', '300 yuan'), 三千元: V('3000 tệ', '3000 yuan'), 八十元: V('80 tệ', '80 yuan'), 八百元: V('800 tệ', '800 yuan'), 八千元: V('8000 tệ', '8000 yuan'), 七千元: V('7000 tệ', '7000 yuan'), 九百元: V('900 tệ', '900 yuan'), 九千元: V('9000 tệ', '9000 yuan') };
const PX = [-3.1, 0, 3.1], HUNG: Thing[] = ['coatred', 'coatblue', 'coatgreen'];
let tag = 0;
const hang = (): void => { clearCloth(); TAGS[tag].from.forEach((hz, i) => { putBoard(i, { hz, caption: fit().bare ? undefined : SAID[hz] }, PX[i], -.9, PX[i], 9, 1.35); show(HUNG[(i + tag) % 3], PX[i], .1); }); tailor(-1.55, 1.6, { r: .2, mood: 'wave' }); };
const prices = (): Step => {
  const s = byEar(craft, {
    who: 'villager', kind: 'T10', words: ['千', '元'], from: [1.6, 4.8], folk: [], next: 'sc_teach2', watch: { ...WIDE, y: 2.2, d: 11.8, pitch: .2, tall: { y: 1.6, d: 17.5 } }, enter: () => { tag = 0; hang(); }, calm: () => { tag++; hang(); },
    spots: Object.fromEntries(PX.map((x, i) => [`p${i}`, { x, z: 1, y: 5.2, button: V('Chiếc này', 'This one') }])),
    say: V('Muốn làm ở tiệm thì phải thuộc giá! Bà đọc một giá. Nghe cho rõ: 十, 百 hay 千? Rồi tới đúng chiếc áo.', 'To work in a shop, you must know the prices! She calls one out. Listen closely: 十, 百 or 千? Then walk to that coat.'), after: () => V('Một số không là cả một trời một vực. Nó lẩm nhẩm mãi: 十, 百, 千...', 'One little zero makes all the difference. It keeps muttering: 十, 百, 千...'),
    rounds: () => TAGS.map((t): Heard => ({ line: hears(t.short, t.full), need: `p${t.from.indexOf(t.need)}`, words: t.words, win: () => sfx.good(), next: V('Đúng giá! Chiếc tiếp theo.', 'That is the price! Next one.'), wrong: id => { const hz = t.from[Number(id[1])]; return V(`Biển này ghi ${hz}: ${IN_WORDS[hz].vi}. Không phải giá bà vừa đọc.`, `This tag says ${hz}: ${IN_WORDS[hz].en}. That is not the price she called.`); } })),
  });
  return Object.assign(s, { label: V('Nghe giá', 'Listen for the price'), name: () => TAILOR });
};

const customer = ([who, verb]: string[], right: boolean): void => { clearCloth(); put('ma', 0, .5, { mood: right ? 'cheer' : who === '我' ? '' : 'wave' }); it(-1.4, .4, { r: .4, wears: 'lent', mood: right ? 'cheer' : 'sad' }); show(verb === '卖' ? 'coatred' : 'coats', 1.9, -.1); poof(right); if (right) sfx.poof(); };
const customerGag = ([who, verb, how]: string[]): Both => who === '我' ? verb === '卖' ? V(`我卖${how}: “TÔI bán ${how === '几件' ? 'mấy chiếc nhỉ' : 'một chiếc'}?” Cô khách nhìn đồng hồ. Hỏi KHÁCH muốn mấy chiếc cơ!`, `我卖${how}: “I sell ${how === '几件' ? 'how many, I wonder' : 'one piece'}?” The customer looks at the clock. Ask how many SHE wants!`) : V(`我要${how}: “TÔI muốn ${how === '几件' ? 'mấy chiếc nhỉ' : 'một chiếc'}?” Người bán lại đòi mua! Hỏi khách thì phải là 你.`, `我要${how}: “I want ${how === '几件' ? 'how many, I wonder' : 'one piece'}?” The shopkeeper goes shopping! To ask a customer, say 你.`)
  : verb === '卖' ? V(`你卖${how}: “BẠN bán...” Cô khách xua tay: “Tôi tới MUA mà!” Muốn là 要.`, `你卖${how}: “YOU sell...” She waves it away: “I came to BUY!” To want is 要.`) : V('你要一件: “Bạn muốn MỘT chiếc.” Cô gật đầu: “Ừ thì một...” rồi đặt hai chiếc kia xuống. Phải hỏi MẤY: 几!', '你要一件: “You want ONE.” “Well, one, then...” she says, and puts the other two back. Ask HOW MANY: 几!');
const praise = ([which, how, what]: string[], right: boolean): void => { clearCloth(); put('ma', -.7, 1.5, { mood: right ? 'cheer' : how === '不' && what === '漂亮' ? 'sad' : what === '冷' ? 'angry' : '' }); show('coatred', -1.9, 1.7); show('oldcoat', 3.6, -3.4); it(.8, 1, { r: -.3, wears: 'lent', mood: right ? 'cheer' : '' }); poof(right); if (which === '那件') burst(3.6, 1.6, -3.4, 24, GOLD); };
const praiseGag = ([which, how, what]: string[]): Both => what === '冷' ? how === '真' ? V(`${which}真冷: “Chiếc ${which === '这件' ? 'này' : 'kia'} LẠNH thật!” Cô khách rùng mình, khoác vội áo cũ vào. Đẹp là 漂亮.`, `${which}真冷: “${which === '这件' ? 'This' : 'That'} one is really COLD!” She shudders and puts her old coat back on. Pretty is 漂亮.`) : V(`${which}不冷: “Chiếc ${which === '这件' ? 'này' : 'kia'} không lạnh.” Cô gật đầu: “Tốt, nhưng có đẹp không?”`, `${which}不冷: “${which === '这件' ? 'This' : 'That'} one is not cold.” She nods: “Good, but is it pretty?”`)
  : how === '不' ? V(`${which}不漂亮: “KHÔNG đẹp”?! Cô xị mặt, treo áo trả lại. Bán hàng kiểu gì thế này! Đẹp THẬT là 真漂亮.`, `${which}不漂亮: “NOT pretty”?! Her face falls, and she hangs it back up. What a salesman! REALLY pretty is 真漂亮.`) : V('那件真漂亮: “Chiếc KIA đẹp thật!” Cô quay lại nhìn chiếc áo vá ở góc xa. Chiếc ngay cạnh bạn là 这件!', '那件真漂亮: “THAT one is really pretty!” She turns to look at the patched coat in the far corner. The one beside you is 这件!');
const LAST = [['你', '我'], ['真', '不'], ['漂亮', '贵']];
const praiseIt = ([who, , what]: string[], right: boolean): void => { clearCloth(); it(0, .5, { wears: 'new', mood: right ? 'cheer' : what === '贵' ? '' : 'sad' }); if (who === '我') { put('pigsy', 1.6, .3, { r: -.4, mood: 'cheer' }); } tailor(-1.8, -.2, { r: .5, mood: right ? 'cheer' : '' }); poof(right); };
const lastGag = ([who, how, what]: string[]): Both => who === '我' ? what === '漂亮' ? how === '真' ? V('我真漂亮: “TÔI đẹp thật!” Bạn tự khen mình. Bát Giới vỗ tay nhiệt liệt: hắn cũng hay làm thế.', '我真漂亮: “I am so pretty!” You praise yourself. Pigsy claps loudly: he does that all the time.') : V('我不漂亮: “TÔI không đẹp.” Ai cũng vội an ủi bạn, còn nó vẫn đứng đợi.', '我不漂亮: “I am not pretty.” Everybody hurries to comfort you, and it is still waiting.') : V(`我${how}贵: “TÔI ${how === '真' ? 'đắt thật' : 'không đắt'}!” Bát Giới hỏi ngay: “Thế bao nhiêu một cân?”`, `我${how}贵: “I am ${how === '真' ? 'really' : 'not'} expensive!” “How much a pound?” asks Pigsy at once.`)
  : what === '贵' ? how === '真' ? V('你真贵: “Bạn ĐẮT thật!” Nó lục túi: chỉ có một cái cúc áo.', '你真贵: “You are really EXPENSIVE!” It turns out its pockets: one button.') : V('你不贵: “Bạn không đắt.” Nó gãi đầu: “Cảm ơn...?”', '你不贵: “You are not expensive.” It scratches its head: “Thank you...?”')
  : V('你不漂亮: “Bạn KHÔNG đẹp.” Hai vai nó rũ xuống. Mau nói lại! THẬT là 真.', '你不漂亮: “You are NOT pretty.” Its shoulders drop. Quick, say it again! REALLY is 真.');
/** A tag, and what hangs under it. */
const priced = (hz: string, k: Thing) => (): void => { putBoard(2, { hz }, 1.2, -1, 1.2, 9, 1.1); show(k, 1.2, .1); };
const crowd = (): void => { put('ba', -2.9, -3.7, { r: .4, mood: 'cheer' }); put('ma', 2.9, -3.7, { r: -.4, mood: 'cheer' }); };
const FINAL: Focus = { ...CLOTH, y: 1.4, d: 8, tall: { y: 1, d: 12 } };

const THREE: Record<string, Step> = {
  sc_intro: inside(tell({ who: 'villager', name: () => TAILOR, line: () => 'cs_thousand', next: 'sc_teach1', watch: ROOM, enter: () => { fresh(); tailor(-1.7, -3, { r: .4, mood: 'wave' }); show('sign', -3.3, -4.4, .8); show('coins', -.2, -2.6); child(.9, -2.9, { r: -.2, mood: 'sad' }); it(2, -2.7, { r: -.4, mood: 'sad', wears: 'lent' }); place(4.4, -.2); },
    text: () => V('Cả bọn dốc hết túi: bốn đồng và một cái cúc áo. Bà nhìn đống tiền, rồi nhìn tấm biển mất chữ dựa ở góc tường. “Tối nay giúp tôi trông tiệm đi. Rồi ta nói chuyện.”', 'You all turn out your pockets: four coins and a button. She looks at the money, and then at the blank sign in the corner. “Help me run the shop tonight. Then we shall talk.”') })),
  sc_teach1: inside(teach({ who: 'sandy', next: 'sc_price', list: [
    { ch: '千', word: '千', say: V('十 là mười, 百 là trăm. Người xưa vẽ một người với một vạch ngang chân: con số to hơn nữa!', '十 is ten, 百 is a hundred. A person with a line across the legs was a number bigger still!'), does: () => { clearCloth(); show('robe', 0, -2.4, .9); shine(2); } },
    { ch: '元', word: '元', say: V('Đơn vị tiền ghi trên bảng giá. Khi nói thì hay dùng 块, còn khi viết thì dùng chữ này.', 'The money on a price tag. People say 块, but write this one.'), does: () => { clearCloth(); show('coins', 0, -2, 1.2); shine(); } },
    { ch: '几', word: '几', say: V('Chỉ hai nét, để hỏi những số nhỏ: MẤY?', 'Only two strokes, and it asks for small numbers: HOW MANY?'), does: () => { clearCloth(); show('coatred', -1.4, -2); show('coatblue', 0, -2); show('coatgreen', 1.4, -2); shine(); } },
  ], after: V('千 là nghìn, 元 là tệ. 几 là mấy: 几件, mấy chiếc?', '千 is a thousand, 元 is a yuan. 几 is how many: 几件, how many pieces?') })),
  sc_price: inside(readable(prices())),
  sc_teach2: inside(teach({ who: 'tripitaka', next: 'sc_new', list: [
    { ch: '新', word: '新', only: PARTS.新, say: V('Bên trái là cái cây. Viết cái rìu 斤 bên phải: gỗ vừa đốn xong thì thế nào?', 'A tree stands on the left. Write the axe 斤 on the right: what is wood like when it was just cut?'), does: () => { clearCloth(); show('coatred', 0, -2); shine(); } },
    { ch: '漂', word: '漂亮', only: PARTS.漂, say: V('Bên trái là nước 氵, trong veo.', 'Water 氵 is on the left, clear and bright.'), does: () => { clearCloth(); put('jie', 0, -2, { mood: 'wave' }); shine(); } },
    { ch: '亮', word: '漂亮', say: V('Viết thêm 亮, sáng, thì ai cũng phải ngoái nhìn!', 'Add 亮, bright, and every head turns!'), does: () => { clearCloth(); put('jie', 0, -2, { mood: 'cheer' }); shine(); burst(0, 2.4, -2, 60, GOLD, 6); } },
    { ch: '真', word: '真', only: PARTS.真, say: V('Con mắt 目 ở giữa: tận mắt nhìn thấy. Viết nốt phần chân cho nó đứng vững!', 'There is an eye 目 in the middle: you saw it yourself. Write the feet, so that it stands firm!'), does: () => { clearCloth(); put('ba', -.9, -2, { r: .3, mood: 'cheer' }); put('ma', .9, -2, { r: -.3, mood: 'cheer' }); shine(); } },
  ], after: V('新 là mới, 漂亮 là đẹp, 真 là thật: 真漂亮, đẹp thật!', '新 is new, 漂亮 is pretty, 真 is really: 真漂亮, really pretty!') })),
  sc_new: inside(impostor({ who: 'sandy', words: ['新'], next: 'sc_sign', say: V('Xếp hàng ra trước tiệm nào! Áo mới để riêng, áo cũ để riêng. Biển nào sai? Đi tới đó!', 'Let us set out the wares! New clothes here, old ones there. Which sign is wrong? Walk there!'), after: V('Giờ chỉ còn thiếu một thứ: tấm biển của tiệm.', 'Only one thing is missing now: the sign of the shop.'), rounds: [
    { said: V('Đúng! Vá chằng vá đụp thế kia thì 不新. Thêm lượt nữa.', 'Right! With that many patches it is 不新. Once more.'), stands: [{ hz: '新衣服', under: thing('coatred'), no: V('Đường kim còn thẳng tắp: áo mới, đúng rồi.', 'Not a stitch out of place: new clothes, that is right.'), words: ['新'] }, { hz: '新衣服', under: thing('oldcoat'), lies: true, truth: '不新', words: ['新'] }, { hz: '新衣服', under: thing('coatgreen'), no: V('Chưa ai mặc lần nào: áo mới, đúng rồi.', 'Nobody has ever worn it: new clothes, that is right.'), words: ['新'] }] },
    { said: V('', ''), stands: [{ hz: '不新', under: thing('coatblue'), lies: true, truth: '新衣服', words: ['新'] }, { hz: '不新', under: thing('oldcoat'), no: V('Ba miếng vá, gấu áo sờn rách: 不新 đúng rồi.', 'Three patches and a frayed hem: 不新 is right.'), words: ['新'] }, { hz: '新衣服', under: thing('coatred'), no: V('Đường kim còn thẳng tắp: áo mới, đúng rồi.', 'Not a stitch out of place: new clothes, that is right.'), words: ['新'] }] },
  ] })),
  sc_sign: lane(mend({ who: 'tripitaka', words: ['店', '新', '真', '千', '元'], next: 'sc_sell', hide: true, get only() { return { 新: PARTS.新, 真: PARTS.真, ...gaps({ 店: [3, 4, 5, 6, 7], 元: [2, 3] }) }; },
    done: () => { it(-1.35, 2, { wears: 'lent', mood: 'cheer', r: .3 }); burst(-4, 2.4, -.5, 70, GOLD, 6); },
    holes: [{ hz: '商店', at: 1, caption: V('cửa hàng', 'shop') }, { hz: '新衣服', at: 0, caption: V('quần áo mới', 'new clothes'), line: lineOf('cs_new') }, { hz: '真漂亮', at: 0, caption: V('đẹp thật', 'really pretty'), line: lineOf('cs_pretty') }, { hz: '一千元', at: [1, 2], caption: V('1000 tệ', '1000 yuan'), line: lineOf('cs_thousand') }],
    get say() { return (i: number): Both => [V(`Tấm biển đã bao năm thiếu một chữ. ${itsName()} xách thùng mực, bạn viết, từ trí nhớ: “tiệm”.`, `The sign that was a word short for all those years. ${itsName()} carries the ink, and you write, from memory: “shop”.`), V('Quảng cáo bên cửa: quần áo “mới”. Viết cái rìu.', 'Now the advertisement by the door: “new” clothes. Write the axe.'), V('Đẹp “thật”: viết nốt phần chân.', '“Really” pretty: write its feet.'), V('Và giá của chiếc áo trên cửa sổ: “nghìn”, rồi “tệ”.', 'And the price of the coat in the window: “thousand”, then “yuan”.')][i]; }, get after() { return V(`Đèn trên biển bật sáng. ${itsName()} reo lên: chữ nó từng nuốt đã về chỗ cũ! Rồi có tiếng chân. Rất nhiều tiếng chân...`, `The lamp over the sign goes on. ${itsName()} jumps for joy: the word it once swallowed is back in its place! Then there are footsteps. A great many footsteps...`); } })),
  sc_sell: inside(errands(beside(() => { put('ma', -3.3, .5, { r: .4, mood: 'wave' }); it(3.3, .4, { r: -.4, wears: 'lent' }); }), { who: 'wukong', words: ['你', '要', '几', '这', '真', '漂亮'], whole: true, next: 'sc_pig', after: V('Khách ra về ai cũng cười, tay xách nách mang. Giá áo vơi dần!', 'Every customer leaves with a smile and both arms full. The rails are emptying!'), rounds: [
    { slots: [['你', '我'], ['要', '卖'], ['几件', '一件']], want: ['你', '要', '几件'], about: ['你', '要', '几'], line: lineOf('cs_how_many'), does: customer, gag: customerGag, say: V('Khách đông nghịt! Cô hàng xóm vẫy tay rối rít. Hỏi cô: BẠN MUỐN MẤY CHIẾC?', 'The shop is packed! The neighbour is waving. Ask her: HOW MANY PIECES DO YOU WANT?'), said: V('“三件！” Ba chiếc. Cô ướm thử chiếc áo đỏ ngay cạnh bạn...', '“三件！” Three of them. She tries the red coat right beside you...') },
    { slots: [['这件', '那件'], ['真', '不'], ['漂亮', '冷']], want: ['这件', '真', '漂亮'], about: ['这', '真', '漂亮'], line: lineOf('cs_this_pretty'), does: praise, gag: praiseGag, say: V('Cô hỏi có đẹp không. Chiếc áo ở NGAY CẠNH bạn. Khen đi: CHIẾC NÀY ĐẸP THẬT!', 'She asks how it looks. The coat is RIGHT BESIDE you. Say it: THIS ONE IS REALLY PRETTY!') },
  ] })),
  sc_pig: inside(readable(lies({ words: ['千', '元', '新'], next: 'sc_lady', say: V('Bát Giới xung phong đọc giá cho khách. Nhìn áo, nhìn giá, nghe hắn. Khớp thì tới 对, không khớp thì tới 不对.', 'Pigsy volunteers to read out the tags. Look at the coat and the price, then listen. If it fits, walk to 对. If not, to 不对.'), after: V('Bà đổi việc cho hắn: từ giờ hắn gói hàng. Bằng hai tay thôi, không dùng miệng!', 'She gives him another job: from now on he wraps the parcels. With his hands, not his mouth!'), rounds: [
    { line: lineOf('cs_8000'), honest: false, words: ['千'], no: V('Biển ghi 八百元: tám TRĂM. Hắn đọc thành 八千: tám NGHÌN!', 'The tag says 八百元: eight HUNDRED. He made it 八千: eight THOUSAND!'), scene: priced('八百元', 'coatblue') },
    { line: lineOf('cs_is_new'), honest: false, words: ['新'], no: V('新 là mới. Chiếc này có tới ba miếng vá!', '新 is new. This one has three patches!'), scene: () => show('oldcoat', 1.2, .1) },
    { line: lineOf('cs_2000'), honest: true, words: ['千'], no: V('Biển ghi 两千元, hắn cũng đọc 两千元: hai nghìn. Đúng rồi!', 'The tag says 两千元, and so does he: two thousand. That is right!'), scene: priced('两千元', 'coatgreen') },
    { line: lineOf('cs_is_new'), honest: true, words: ['新'], no: V('Đường kim thẳng tắp, chưa ai mặc: 新的, hắn nói thật!', 'Not a stitch out of place, never worn: 新的, he tells the truth!'), scene: () => show('coatred', 1.2, .1) },
  ] }))),
  sc_lady: inside(tell({ who: 'villager', name: () => LADY, line: () => 'cs_lady', next: 'sc_give', watch: { ...WINDOW, y: 1.4 }, enter: () => { show('coins', 1.15, -2.9, .9); put('jie', 2.3, -3.5, { r: -.4, mood: 'wave' }); tailor(-1.6, -3.6, { r: .4 }); it(-.35, -2.9, { mood: 'sad', wears: 'lent' }); place(4.6, -1); },
    text: () => V('Khuya rồi, tiệm chỉ còn đúng một chiếc áo, chiếc trên cửa sổ. Một vị khách sang trọng bước vào, đặt đủ tiền lên bàn. Cả tiệm lặng đi.', 'It is late, and one single coat is left: the one in the window. A fine lady walks in and puts the full price on the table. The whole shop falls silent.') })),
  sc_give: inside(tell({ who: 'villager', name: its, line: () => 'cs_pretty', next: 'sc_not', watch: close(.3), enter: () => { it(-.8, -2.9, { r: .5, mood: 'wave', wears: 'lent' }); show('robe', .5, -3.4, .95); put('jie', 2, -3.2, { r: -.5 }); place(4.6, .2); },
    text: () => V(`${itsName()} tự tay hạ chiếc áo xuống. Nó vuốt một ngôi sao, chỉ một lần. Rồi nó giơ áo ra cho vị khách. Ngày trước, thứ gì nó thèm là nó nuốt.`, `${itsName()} takes the coat down by itself. It strokes one of the stars, just once. Then it holds the coat out to the lady. There was a time when it swallowed whatever it longed for.`) }), false),
  sc_not: inside(tell({ who: 'villager', name: () => TAILOR, line: () => 'cs_not_sold', next: 'sc_say', watch: close(.5), enter: () => { tailor(-1.2, -2.9, { r: .5, mood: 'wave' }); show('robe', .1, -3.5, .95); it(1.3, -2.8, { r: -.5, wears: 'lent' }); put('jie', 2.7, -3.7, { r: -.5, mood: 'wave' }); place(4.8, .2); sfx.win(); },
    text: () => V('Bà đặt tay lên chiếc áo. “Tôi treo nó ở đó từ cái đêm mất biển. Tôi tự nhủ: ai trả lại chữ cho tôi, chiếc áo này là của người đó.” Vị khách mỉm cười, cất tiền đi.', 'She lays her hand on the coat. “I hung it there the night my sign went blank. I told myself: whoever brings my word back, this coat is theirs.” The lady smiles, and puts her money away.') }), false),
  sc_say: inside(errands(beside(() => { it(-3.3, .5, { r: .4, wears: 'new' }); tailor(3.4, .3, { r: -.4, mood: 'cheer' }); }), { who: 'wukong', words: ['你', '真', '漂亮'], whole: true, next: 'sc_mine', after: V('Nó soi gương thật lâu. Người trong gương cũng cười với nó.', 'It looks in the mirror for a long, long time. Somebody in there is smiling back.'), rounds: [
    { slots: LAST, want: ['你', '真', '漂亮'], line: lineOf('cs_you_pretty'), does: praiseIt, gag: lastGag, say: V('Vừa như in! Nó xoay một vòng, rồi nhìn bạn, chờ đợi. Nói với nó: BẠN ĐẸP THẬT ĐẤY!', 'A perfect fit! It turns around once, then looks at you and waits. Tell it: YOU LOOK REALLY PRETTY!') },
  ] }), false),
  sc_mine: inside(tell({ who: 'villager', name: its, line: () => 'cs_mine', next: 'sc_collar', watch: FINAL, enter: () => { it(0, -2.6, { wears: 'new', mood: 'cheer' }); child(-1.3, -2.8, { r: .3, mood: 'cheer' }); tailor(1.5, -3.2, { r: -.3, mood: 'cheer' }); crowd(); place(4.4, -.2); later(.5, () => burst(0, 2.2, -2.6, 80, GOLD, 7)); },
    text: () => V('Áo mới, của RIÊNG nó. Còn bộ đồ bằng giấy vụn, bà vuốt phẳng từng mảnh, cất vào ngăn kéo: “Chữ mà, ai lại vứt đi.”', 'New clothes, and all its OWN. As for the rags of paper, she smooths out every scrap and puts it in a drawer: “These are words. One does not throw words away.”') }), false),
  sc_collar: inside(tell({ who: 'villager', name: its, line: () => 'bo_c_word', next: 'sc_end', watch: close(.5, 5.2), enter: () => { it(.5, -2.9, { wears: 'new', mood: 'wave', r: -.3 }); tailor(-1, -3.1, { r: .4 }); putBoard(0, { hz: itsName() }, 2.3, -4.3, 1.4, 6, .3); place(-4.4, .2); },
    text: () => V(`Bà thêu hai chữ lên cổ áo. Nó xoay ngang, xoay ngược, rồi thì thầm hỏi. Đó là tên của chính nó: ${itsName()}. Nó đã nuốt cả nghìn chữ, mà chưa đọc được chữ nào.`, `She stitches two characters into the collar. It turns the coat this way and that, and then it whispers its question. It is its own name: ${itsName()}. It has swallowed characters by the thousand, and cannot read a single one.`) }), false),
  sc_end: lane({ who: 'wukong', read: true, apart: true, next: 'ta_intro', watch: () => ROOM, card: () => wonCard(EARN, g), buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('sa_intro') }], enter: () => { it(-.6, -2.6, { wears: 'new', r: .3 }); child(.8, -2.7, { r: -.2, mood: 'wave' }); mother(2, -3, { r: -.3 }); place(3.9, -.6); me.r = 0; tomorrow(...EARN); sfx.win(); later(1, () => say('一')); },
    say: () => V(`Khách về hết, ngõ lại yên tĩnh. Sau một ô cửa sáng đèn, có tiếng trẻ con đọc bài: 一, 二, 三... ${itsName()} dừng lại, nắm cổ áo có tên mình, lắng nghe. Nghỉ ở đây cũng được, mai đi tiếp.`, `The customers have gone home, and the lane is quiet again. Behind a lighted window, children are reading aloud: 一, 二, 三... ${itsName()} stops, holds on to the collar with its name in it, and listens. A good place to stop for today, or go on.`) }),
};
for (const [steps, from] of [[ONE, 'sa_intro'], [TWO, 'sb_intro'], [THREE, 'sc_intro']] as const) onMeadow(steps, from, V('Tiệm may cuối ngõ', 'The Costume Shop'));
