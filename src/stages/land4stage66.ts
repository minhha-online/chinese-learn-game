// Two prices for one packet (design/stage-66-plan.md): Stage 66, the thirteenth of Land 4 (HSK 4).
// Chapter 66A takes a packet of tea to the right one of four shops, chapter 66B puts price tags in the order of their dates, and chapter 66C gives exact change in play money.
// Change has one right answer. Whether the packet is worth its price has none: that choice belongs to the player, scores nothing, and is only remembered. A wrong place sends a shopping basket home on tiny wheels.
import { say, sfx } from '../audio';
import { lineOf } from '../content/content';
import { PARTS, wonCard } from '../play/cards';
import { mend } from '../play/mend';
import { order as errands, type Errand } from '../play/order';
import { V, g, save, solved, store, to, type Step, type Target } from '../play/play';
import { clearCloth, spread, type Guest, type Thing } from '../world/picnic';
import { burst, clearProps, putBoard } from '../world/scene';
import { fresh, impostor, lies, poof, show, teach } from './feast';
import { counted, one, readTo, told } from './journey';
import { finishing, type Scene } from './land3stage39';
import { filling, type Spot, type Told } from './land3stage47';
import { at, beside, readable } from './lost';
import { hour, later, onMeadow, place, put, tell, tomorrow } from './picnic';
import { halves } from './school';
import { ROOM, shine, thing } from './shop';
import { FOUR, hearFour, type Call, type Row } from './stop';

/** The new words of the three chapters (20 HSK 4 entries). */
export const PRICE_A = ['市场', '生意', '商品', '货', '顾客', '购买', '购物'];
export const PRICE_B = ['逛', '价格', '价钱', '打折', '降价', '高价', '低价'];
export const PRICE_C = ['现金', '零钱', '零花钱', '支付', '付', '值'];

const SELLER = V('Bác bán hàng', 'The market seller'), BUYER = V('Cô khách hàng', 'The customer');
/** The light of each chapter: early morning, full day, and the late afternoon. */
const EARLY = .3, NOON = .75, LATE = .2;

/** On the square by the well, at the hour of the chapter. */
const yard = (s: Step, when = EARLY): Step => { const { enter } = s; return at('portrait')(Object.assign(s, { enter: () => { hour(when); enter?.(); } })); };
/** Somebody else than the one who stands there is heard. */
const heard = (who: typeof SELLER, s: Step): Step => Object.assign(s, { name: () => who });
type Put = (x: number, z: number, more?: Partial<Guest>) => void;
const seller: Put = (x, z, more = {}) => put('seller', x, z, more), buyer: Put = (x, z, more = {}) => put('mover', x, z, more), pig: Put = (x, z, more = {}) => put('pigsy', x, z, more);
/** Shows one thing alone while a character is taught. */
const alone = (what: Thing, size = 1.05) => (): void => { clearCloth(); show(what, 0, -2, size); shine(); };
/** What a chapter's orders do: who asked is glad when it is right, and the basket rolls home when it is not. */
const acts = (who: Put, turn: () => number, good: readonly Thing[]) => (right: boolean): void => {
  clearCloth(); if (right) who(-1.6, .3, { r: .4, mood: 'cheer' }); else pig(-1.5, .3, { r: .3, mood: 'angry' });
  show(right ? good[turn()] : 'tpbasket', 1.2, 0, .9); poof(right);
};
/** A jar with a question mark stands among the things to listen for: nobody speaks of it. */
const spare = (i: number): Row[string] => one(i, 'bmspare', 'Cái lọ có dấu hỏi. Không ai nhắc tới nó.', 'A jar with a question mark. Nobody spoke of it.', .9);
const FIND = V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), THIS = V('Hình này', 'This one'), MORE = V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.');

// ---- Chapter 66A: Goods in transit --------------------------------------------------------------------------------------------------------
const FOUR_A: Row = {
  biz: one(0, 'tpbiz', 'Quán bé tí mà người xếp hàng dài: 生意非常好.', 'A tiny shop with a long queue: 生意非常好.', .9),
  cargo: one(1, 'tpcargo', 'Thùng hàng tới lúc mặt trời mọc: 早上收到货.', 'Boxes arrive at sunrise: 早上收到货.', .9),
  market: one(2, 'tpmarket', 'Người cầm bảng câu hỏi giữa các sạp: 市场调查.', 'Somebody with a list of questions among the stalls: 市场调查.', .9),
  goods: one(3, 'tpgoods', 'Kệ siêu thị đủ thứ chai lọ: 商品很丰富.', 'A supermarket shelf with something of everything: 商品很丰富.', .9),
};
const LINE_A = {
  market: V('他们最近正在做市场调查: khảo sát THỊ TRƯỜNG.', '他们最近正在做市场调查: research on the MARKET.'),
  biz: V('这家小店虽然不大，但生意非常好: LÀM ĂN rất tốt.', '这家小店虽然不大，但生意非常好: BUSINESS is very good.'),
  goods: V('这家超市的商品种类很丰富: nhiều loại HÀNG HÓA.', '这家超市的商品种类很丰富: many kinds of GOODS.'),
  cargo: V('老板说明天早上就能收到货: sáng mai nhận được HÀNG.', '老板说明天早上就能收到货: the GOODS come tomorrow morning.'),
  guest: V('这家饭馆的服务让顾客很满意: KHÁCH rất hài lòng.', '这家饭馆的服务让顾客很满意: the CUSTOMERS are very pleased.'),
  online: V('很多人习惯在网上购买日常用品: MUA đồ dùng trên mạng.', '很多人习惯在网上购买日常用品: they BUY daily things online.'),
  mall: V('周末妈妈喜欢去附近的购物中心: trung tâm MUA SẮM.', '周末妈妈喜欢去附近的购物中心: the SHOPPING centre.'),
};
const CALLS_A: Call[] = [
  { need: 'goods', words: ['商品'], short: 'rv_s66_goods', full: 'rv_s66_goods_not', meant: LINE_A.goods },
  { need: 'biz', words: ['生意'], short: 'rv_s66_biz', full: 'rv_s66_biz_not', meant: LINE_A.biz },
  { need: 'cargo', words: ['货'], short: 'rv_s66_cargo', full: 'rv_s66_cargo_not', meant: LINE_A.cargo },
  { need: 'market', words: ['市场'], short: 'rv_s66_market', full: 'rv_s66_market_not', meant: LINE_A.market },
];
const BUYERS: Row = {
  online: one(0, 'tponline', 'Xà phòng, giấy, bàn chải trên màn hình: 在网上购买.', 'Soap, paper and a toothbrush on a screen: 在网上购买.', .9),
  mall: one(1, 'tpmall', 'Mẹ xách túi trước tòa nhà lớn: 购物中心.', 'Mum with her bags in front of a big building: 购物中心.', .9),
  spare: spare(2),
  guest: one(3, 'tpguest', 'Hai người khách cười tươi bên bát mì: 顾客很满意.', 'Two happy guests with a bowl of noodles: 顾客很满意.', .9),
};
const BUYER_CALLS: Call[] = [
  { need: 'mall', words: ['购物'], short: 'rv_s66_mall', full: 'rv_s66_mall_not', meant: LINE_A.mall },
  { need: 'guest', words: ['顾客'], short: 'rv_s66_guest', full: 'rv_s66_guest_not', meant: LINE_A.guest },
  { need: 'online', words: ['购买'], short: 'rv_s66_online', full: 'rv_s66_online_not', meant: LINE_A.online },
];

let turnA = 0;
const askA = (): void => { (turnA === 1 ? buyer : seller)(-3.6, .2, { r: .4, mood: turnA === 0 ? 'wave' : '' }); show((['tpbiz', 'tpcargo', 'tponline'] as const)[turnA] ?? 'tponline', 3.6, -.3, .7); };
const doA = acts(seller, () => turnA, ['tpbiz', 'tpcargo', 'tponline']);
const actA = (_: string[], right: boolean): void => { doA(right); if (right) turnA++; };
const ASKS_A: Errand[] = [
  { slots: [['这家小店', '这只小猫'], ['生意', '头发'], ['非常好', '非常冷']], want: ['这家小店', '生意', '非常好'], about: ['小', '店', '生意', '非常', '好'], line: lineOf('rv_s66_ask_biz'), does: actA,
    say: V('Bác bán hàng đếm khách mỏi cả tay. Nói: CỬA HÀNG NHỎ NÀY LÀM ĂN RẤT TỐT.', 'The seller’s hand is tired from counting customers. Say: THIS LITTLE SHOP DOES VERY GOOD BUSINESS.'), said: V('Bác cười tít mắt! Cô khách nhìn kệ trống.', 'He beams! The customer looks at an empty shelf.'),
    gag: got => told(got.join(''), `${{ 这家小店: 'Cửa hàng nhỏ này', 这只小猫: 'Con mèo nhỏ này' }[got[0]]} ${{ 生意: 'làm ăn', 头发: 'có tóc' }[got[1]]} ${{ 非常好: 'rất tốt', 非常冷: 'rất lạnh' }[got[2]]}.`, `${{ 这家小店: 'This little shop', 这只小猫: 'This little cat' }[got[0]]} has very ${{ 非常好: 'good', 非常冷: 'cold' }[got[2]]} ${{ 生意: 'business', 头发: 'hair' }[got[1]]}.`, [
      V('Con mèo mở sạp bán cá, rồi tự ăn hết. CỬA HÀNG là 店.', 'The cat opens a fish stall and eats all its stock. A SHOP is 店.'), V('Bác vội đội thêm một cái mũ. LÀM ĂN là 生意.', 'The seller quickly puts on a second hat. BUSINESS is 生意.'), V('Băng phủ kín quầy, khách trượt đi hết. TỐT là 好.', 'Ice covers the counter, and the customers slide away. GOOD is 好.')], got, ['这家小店', '生意', '非常好']) },
  { slots: [['货', '猫'], ['明天早上', '一百年以后'], ['就到', '就飞']], want: ['货', '明天早上', '就到'], about: ['货', '明天', '早上', '就', '到'], line: lineOf('rv_s66_ask_cargo'), does: actA,
    say: V('“Bao giờ mới có trà?” cô khách hỏi. Đáp: SÁNG MAI HÀNG SẼ TỚI.', '“When will there be tea?” asks the customer. Say: THE GOODS ARRIVE TOMORROW MORNING.'), said: V('Cô ghi vào sổ. Bác bán hàng mở máy tính.', 'She writes it down. The seller opens his computer.'),
    gag: got => told(got.join(''), `${{ 明天早上: 'Sáng mai', 一百年以后: 'Một trăm năm sau' }[got[1]]} ${{ 货: 'hàng', 猫: 'con mèo' }[got[0]]} sẽ ${{ 就到: 'tới', 就飞: 'bay' }[got[2]]}.`, `${{ 货: 'The goods', 猫: 'The cat' }[got[0]]} will ${{ 就到: 'arrive', 就飞: 'fly' }[got[2]]} ${{ 明天早上: 'tomorrow morning', 一百年以后: 'in a hundred years' }[got[1]]}.`, [
      V('Nó ngồi vào kệ và không chịu cho ai mua. HÀNG là 货.', 'It sits on the shelf and refuses to be sold. GOODS are 货.'), V('Cô khách kê ghế, ngồi đợi luôn. SÁNG MAI là 明天早上.', 'The customer fetches a chair and starts to wait. TOMORROW MORNING is 明天早上.'), V('Trà rơi lả tả xuống khắp chợ. TỚI là 到.', 'It rains tea leaves all over the market. To ARRIVE is 到.')], got, ['货', '明天早上', '就到']) },
  { slots: [['顾客', '老虎'], ['在网上', '在树上'], ['购买茶叶', '学习游泳']], want: ['顾客', '在网上', '购买茶叶'], about: ['顾客', '在', '网上', '购买', '茶叶'], line: lineOf('rv_s66_ask_online'), does: actA,
    say: V('Đơn hàng nhấp nháy trên màn hình. Nói: KHÁCH HÀNG MUA TRÀ TRÊN MẠNG.', 'An order blinks on the screen. Say: CUSTOMERS BUY TEA ONLINE.'),
    gag: got => told(got.join(''), `${{ 顾客: 'Khách hàng', 老虎: 'Con hổ' }[got[0]]} ${{ 购买茶叶: 'mua trà', 学习游泳: 'học bơi' }[got[2]]} ${{ 在网上: 'trên mạng', 在树上: 'trên cây' }[got[1]]}.`, `${{ 顾客: 'Customers', 老虎: 'Tigers' }[got[0]]} ${{ 购买茶叶: 'buy tea', 学习游泳: 'learn to swim' }[got[2]]} ${{ 在网上: 'online', 在树上: 'in a tree' }[got[1]]}.`, [
      V('Nó đòi giao hàng tận hang. KHÁCH HÀNG là 顾客.', 'It wants the parcel brought to its cave. A CUSTOMER is 顾客.'), V('Cành cây gãy, người ngồi trên rơi bịch. TRÊN MẠNG là 网上.', 'The branch breaks, and down they come. ONLINE is 网上.'), V('Nước tràn ra khỏi bàn phím. MUA là 购买.', 'Water pours out of the keyboard. To PURCHASE is 购买.')], got, ['顾客', '在网上', '购买茶叶']) },
];

type Shop = 'cg' | 'cn' | 'ng' | 'nn';
const SHOPS: Spot<Shop>[] = [
  { k: 'cn', x: -4.2, open: 'tpqcn', full: 'tplcn', is: V('Quán này: CÓ khách, HẾT hàng.', 'This shop: customers, but NO goods.') },
  { k: 'ng', x: -1.4, open: 'tpqng', full: 'tplng', is: V('Quán này: KHÔNG khách, CÓ hàng.', 'This shop: NO customers, but goods.') },
  { k: 'cg', x: 1.4, open: 'tpqcg', full: 'tplcg', is: V('Quán này: CÓ khách, CÓ hàng.', 'This shop: customers AND goods.') },
  { k: 'nn', x: 4.2, open: 'tpqnn', full: 'tplnn', is: V('Quán này: KHÔNG khách, HẾT hàng.', 'This shop: NO customers and NO goods.') },
];
const ORDERS: Told<Shop>[] = [
  { need: 'cn', key: 'rv_s66_to_cn', words: ['顾客', '货'], meant: V('顾客很多，但是没有货了: đông KHÁCH, HẾT hàng.', '顾客很多，但是没有货了: many CUSTOMERS, NO goods left.'), said: V('Trà tới đúng lúc, cả hàng người vỗ tay! Gói tiếp theo.', 'The tea comes just in time, and the whole queue claps! Next packet.') },
  { need: 'cg', key: 'rv_s66_to_cg', words: ['生意', '顾客', '商品'], meant: V('生意很好，顾客多，商品也多: đông KHÁCH, nhiều HÀNG.', '生意很好，顾客多，商品也多: many CUSTOMERS and many GOODS.'), said: V('Đúng! Quán này bận tới mức quên cả cảm ơn.', 'Right! They are so busy that they forget to say thank you.') },
  { need: 'nn', key: 'rv_s66_to_nn', words: ['货', '顾客'], meant: V('没有货，也没有顾客: KHÔNG hàng, KHÔNG khách.', '没有货，也没有顾客: NO goods, NO customers.'), said: V('Gói trà là món hàng đầu tiên trên kệ! Còn một.', 'The packet is the first thing on the shelf! One left.') },
  { need: 'ng', key: 'rv_s66_to_ng', words: ['商品', '顾客'], meant: V('商品很多，但是没有顾客: nhiều HÀNG, KHÔNG khách.', '商品很多，但是没有顾客: many GOODS, NO customers.'), said: V('', '') },
];

const ONE: Record<string, Step> = {
  rv_s66a_intro: yard(halves(tell({
    who: 'villager', name: () => SELLER, line: () => 'rv_s66_whose', next: 'rv_s66a_teach1', watch: ROOM,
    enter: () => { fresh(); show('tpstall', -2.8, -4.2, .95); seller(-.3, -2.6, { r: .2, mood: 'wave' }); buyer(1.7, -2.5, { r: -.4 }); show('tppacket', 4.4, -4.4, .6); place(4.9, .7); },
    text: () => V('“这包茶叶是谁的？” Bác bán hàng nhận ra cả hai thẻ giá: một thẻ ghi giá hôm qua, một thẻ ghi một lời hứa. Nhưng trà phải giao cho quán nào?', '“这包茶叶是谁的？” The seller knows both price tags. One is yesterday’s price, and one is a promise. But which shop should get the tea?'),
  }))),
  rv_s66a_teach1: yard(teach({
    who: 'sandy', next: 'rv_s66a_signs',
    list: [
      { ch: '市', word: '市场', only: PARTS.市, say: V('亠 mái che ở trên. Viết 巾: 市, chợ. 市 + 场 bãi rộng: THỊ TRƯỜNG!', '亠, a roof, is on top. Write 巾: 市, a market. 市 + 场, an open place: the MARKET!'), does: alone('tpmarket') },
      { ch: '意', word: '生意', only: PARTS.意, say: V('音 ở trên. Viết 心 trái tim ở dưới: 意. 生 + 意: LÀM ĂN buôn bán!', '音 is on top. Write 心, a heart, below: 意. 生 + 意: BUSINESS!'), does: alone('tpbiz') },
      { ch: '品', word: '商品', only: PARTS.品, say: V('Một cái hộp 口 ở trên. Viết thêm hai hộp ở dưới: 品. 商品, HÀNG HÓA!', 'One box, 口, is on top. Write two more below: 品. 商品, GOODS!'), does: alone('tpgoods') },
      { ch: '货', word: '货', only: PARTS.货, say: V('化 đổi ở trên. Viết 贝 vỏ sò, tiền ngày xưa: 货, HÀNG!', '化, to change, is on top. Write 贝, a shell, the money of old: 货, GOODS!'), does: alone('tpcargo') },
    ],
    after: V('货 nằm trong thùng. Bày lên kệ rồi thì gọi là 商品!', '货 comes in boxes. Once it is on the shelf, call it 商品!'),
  })),
  rv_s66a_signs: yard(impostor({
    who: 'sandy', words: ['市场', '生意', '商品', '货', '零食', '油', '果汁'], next: 'rv_s66a_hear1',
    say: V('Bát Giới đẩy xe quá nhanh, biển chợ đổ hết. Tấm nào dựng sai chỗ?', 'Pigsy pushed the cart too fast, and the signs fell over. Which one is in the wrong place?'),
    after: V('Biển đứng vững rồi. Giờ nghe bác bán hàng kể!', 'The signs stand again. Now hear the seller!'),
    rounds: [
      { said: V('Đúng! Thùng hàng mới tới là 货. Thêm lượt nữa.', 'Right! Boxes that have just come: 货. Once more.'), stands: [
        { hz: '市场', under: thing('tpmarket', .9), no: V('Các sạp nằm liền nhau: 市场 đúng rồi.', 'Stall after stall: 市场 is right.'), words: ['市场'] },
        { hz: '果汁', under: thing('tpcargo', .9), lies: true, truth: '货', words: ['果汁', '货'] },
        { hz: '生意好', under: thing('tpbiz', .9), no: V('Khách xếp hàng dài: 生意好 đúng rồi.', 'A long queue: 生意好 is right.'), words: ['生意'] },
      ] },
      { said: V('Đúng! Sạp chợ là 市场. Lượt cuối.', 'Right! The stalls are the 市场. Last one.'), stands: [
        { hz: '油', under: thing('tpmarket', .9), lies: true, truth: '市场', words: ['油', '市场'] },
        { hz: '商品', under: thing('tpgoods', .9), no: V('Kệ đầy chai lọ: 商品 đúng rồi.', 'Shelves full of things: 商品 is right.'), words: ['商品'] },
        { hz: '货', under: thing('tpcargo', .9), no: V('Thùng chồng lên thùng: 货 đúng rồi.', 'Box upon box: 货 is right.'), words: ['货'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '商品', under: thing('tpgoods', .9), no: V('Đủ thứ bày trên kệ: 商品 đúng rồi.', 'All sorts of things for sale: 商品 is right.'), words: ['商品'] },
        { hz: '市场', under: thing('tpmarket', .9), no: V('Ba mái che ba màu: 市场 đúng rồi.', 'Three roofs in three colours: 市场 is right.'), words: ['市场'] },
        { hz: '零食', under: thing('tpbiz', .9), lies: true, truth: '生意', words: ['零食', '生意'] },
      ] },
    ],
  })),
  rv_s66a_hear1: yard(heard(SELLER, hearFour({
    row: FOUR_A, calls: CALLS_A, next: 'rv_s66a_ink1', name: () => SELLER, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Bác bán hàng kể chuyện chợ. Nghe rồi tới đúng hình!', 'The seller talks about the market. Listen, and go to the right picture!'),
    after: V('Bạn nghe tin chợ còn nhanh hơn Bát Giới!', 'You hear the market news faster than Pigsy does!'),
  }))),
  rv_s66a_ink1: yard(mend({
    who: 'tripitaka', words: ['市场', '生意', '商品', '货'], trace: true, hide: true, next: 'rv_s66a_teach2',
    get only() { return { 市: PARTS.市, 意: PARTS.意, 品: PARTS.品, 货: PARTS.货 }; },
    holes: [
      { hz: '市场', at: 0, caption: V('chợ, thị trường', 'the market'), line: '市场' },
      { hz: '生意', at: 1, caption: V('việc làm ăn', 'business'), line: '生意' },
      { hz: '商品', at: 1, caption: V('hàng hóa', 'goods for sale'), line: '商品' },
      { hz: '收到货', at: 2, caption: V('nhận được hàng', 'get the goods'), line: '货' },
    ],
    say: i => [V('Bánh xe lăn qua tờ giấy giao hàng! “THỊ TRƯỜNG”: chữ đầu, 市.', 'A wheel has run over the delivery note! “The MARKET”: the first character, 市.'), V('“LÀM ĂN”: chữ cuối, 意.', '“BUSINESS”: the last character, 意.'), V('“HÀNG HÓA”: chữ cuối, 品.', '“GOODS for sale”: the last character, 品.'), V('“Nhận được HÀNG”: chữ cuối, 货.', '“Get the GOODS”: the last character, 货.')][i],
    after: V('Giấy giao hàng đọc được rồi. Vậy ai sẽ mua?', 'The note can be read again. So who is going to buy?'),
  })),
  rv_s66a_teach2: yard(teach({
    who: 'tripitaka', next: 'rv_s66a_read',
    list: [
      { ch: '顾', word: '顾客', only: PARTS.顾, say: V('厄 ở bên trái. Viết 页 cái đầu ngoảnh lại: 顾, ngó nhìn. 顾 + 客: KHÁCH HÀNG!', '厄 is on the left. Write 页, a head that turns: 顾, to look round. 顾 + 客: a CUSTOMER!'), does: alone('tpguest') },
      { ch: '购', word: '购买', only: PARTS.购, say: V('贝 tiền ở bên trái. Viết 勾: 购, sắm. 购 + 买: MUA!', '贝, money, is on the left. Write 勾: 购. 购 + 买: to PURCHASE!'), does: alone('tponline') },
      { ch: '物', word: '购物', only: PARTS.物, say: V('牛 con bò ở bên trái. Viết 勿: 物, đồ vật. 购 + 物: MUA SẮM!', '牛, an ox, is on the left. Write 勿: 物, a thing. 购 + 物: SHOPPING!'), does: alone('tpmall') },
    ],
    after: V('顾客 购买 một món thì xong. 购物 thì mất cả buổi chiều!', 'A 顾客 can 购买 one thing and go. 购物 takes all afternoon!'),
  })),
  rv_s66a_read: yard(readTo({
    who: 'sandy', name: V('Giấy trên thùng hàng', 'Notes on the boxes'), label: V('Đọc rồi tới đúng hình', 'Read and go there'), button: V('Đặt ở đây', 'Put it here'), words: ['顾客', '购买', '购物'], row: BUYERS, next: 'rv_s66a_hear2',
    say: V('Ba tờ giấy dán trên thùng. Đọc từng tờ: nó nói về hình nào?', 'Three notes are stuck to the boxes. Read each one: which picture is it about?'),
    after: V('Thùng nào cũng có người nhận!', 'Every box has somebody to go to!'),
    notices: [
      { line: 'rv_s66_guest', words: ['顾客'], need: 'guest', meant: LINE_A.guest, said: V('Đúng: hai người khách cười tươi! Tờ tiếp theo.', 'Right: the two happy guests! Next note.') },
      { line: 'rv_s66_online', words: ['购买'], need: 'online', meant: LINE_A.online, said: V('Đúng: đồ dùng trên màn hình! Còn một tờ.', 'Right: the things on the screen! One left.') },
      { line: 'rv_s66_mall', words: ['购物'], need: 'mall', meant: LINE_A.mall, said: V('', '') },
    ],
  })),
  rv_s66a_hear2: yard(heard(BUYER, hearFour({
    row: BUYERS, calls: BUYER_CALLS, next: 'rv_s66a_say', name: () => BUYER, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Cô khách kể chuyện mua bán. Nghe rồi tới đúng hình!', 'The customer talks about buying things. Listen, and go to the right picture!'),
    after: V('Cô khách gật đầu lia lịa!', 'The customer nods and nods!'),
  }))),
  rv_s66a_say: yard(counted(() => { turnA = 0; }, errands(beside(askA), {
    who: 'wukong', words: ['小', '店', '生意', '非常', '好', '货', '明天', '早上', '就', '到', '顾客', '在', '网上', '购买', '茶叶'], whole: true, next: 'rv_s66a_ink2',
    after: V('Bác đưa bạn cuốn sổ khách: ghi thêm vài dòng nhé!', 'The seller hands you the customer book: write a few lines in it!'), rounds: ASKS_A,
  }))),
  rv_s66a_ink2: yard(mend({
    who: 'tripitaka', words: ['顾客', '购买', '购物', '货'], hide: true, next: 'rv_s66a_shops',
    get only() { return { 顾: PARTS.顾, 购: PARTS.购, 物: PARTS.物, 货: PARTS.货 }; },
    holes: [
      { hz: '顾客', at: 0, caption: V('khách hàng', 'a customer'), line: '顾客' },
      { hz: '购买', at: 0, caption: V('mua', 'to purchase'), line: '购买' },
      { hz: '购物', at: 1, caption: V('mua sắm', 'shopping'), line: '购物' },
      { hz: '没有货', at: 2, caption: V('hết hàng', 'no goods left'), line: '货' },
    ],
    say: i => [V('Viết vào sổ, từ trí nhớ! “KHÁCH HÀNG”: chữ đầu, 顾.', 'Write in the book, from memory! “A CUSTOMER”: the first character, 顾.'), V('“MUA”: chữ đầu, 购.', '“To PURCHASE”: the first character, 购.'), V('“MUA SẮM”: chữ cuối, 物.', '“SHOPPING”: the last character, 物.'), V('“Hết HÀNG”: chữ cuối, 货.', '“No GOODS left”: the last character, 货.')][i],
    after: V('Sổ đủ rồi. Giờ giao trà tới đúng quán!', 'The book is complete. Now take the tea to the right shops!'),
  })),
  rv_s66a_shops: yard(heard(SELLER, filling(SHOPS, ORDERS, {
    label: V('Nghe rồi chọn đúng quán', 'Listen and choose the shop'), words: ['生意', '顾客', '商品', '货'], next: 'rv_s66a_pig', button: V('Giao ở đây', 'Deliver here'), slip: 'tpbasket',
    say: V('Bốn gói trà, bốn quán. Nghe cả hai điều: có KHÁCH không, và có HÀNG không!', 'Four packets of tea, four shops. Listen for two things: are there CUSTOMERS, and are there GOODS?'),
    oops: V('Giỏ hàng tự lăn về trên mấy cái bánh xe tí hon! Nghe lại nhé.', 'The basket rolls home by itself on tiny wheels! Listen again.'),
    after: V('Giao xong cả bốn! Một quán xin đúng gói trà có hai giá.', 'All four delivered! One shop asked for the very packet that has two prices.'),
  }))),
  rv_s66a_pig: yard(readable(lies({
    words: ['市场', '生意', '商品', '顾客'], next: 'rv_s66a_end',
    say: V('Lượt hai: Bát Giới rao hàng. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: Pigsy cries the wares. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới khản cả giọng, mà mới bán được mỗi cái giỏ.', 'Pigsy has lost his voice, and all he sold was the basket.'),
    rounds: [
      { line: lineOf('rv_s66_goods'), honest: false, words: ['商品'], no: V('Đây là bát mì trong quán ăn, đâu phải 商品 của siêu thị!', 'That is a bowl in a restaurant, not the 商品 of a supermarket!'), scene: () => show('tpguest', 1.4, .1, .95) },
      { line: lineOf('rv_s66_biz'), honest: true, words: ['生意'], no: V('Quán nhỏ, hàng người dài: 生意非常好 nói đúng!', 'A little shop and a long queue: 生意非常好 is true!'), scene: () => show('tpbiz', 1.4, .1, .95) },
      { line: lineOf('rv_s66_market'), honest: true, words: ['市场'], no: V('Bảng câu hỏi giữa các sạp: 市场调查 là đúng!', 'A list of questions among the stalls: 市场调查 is true!'), scene: () => show('tpmarket', 1.4, .1, .95) },
      { line: lineOf('rv_s66_guest'), honest: false, words: ['顾客'], no: V('Chỉ có mấy cái thùng, chẳng thấy 顾客 nào!', 'Nothing but boxes, and not one 顾客!'), scene: () => show('tpcargo', 1.4, .1, .95) },
    ],
  }))),
  rv_s66a_end: yard({
    who: 'wukong', read: true, apart: true, next: 'rv_s66b_intro', watch: () => ROOM, card: () => wonCard(PRICE_A, g),
    enter: () => { show('tpstall', -2.8, -4, .95); seller(-.2, -2.7, { r: .2, mood: 'cheer' }); buyer(1.7, -2.6, { r: -.2, mood: 'cheer' }); place(4.9, .6); tomorrow(...PRICE_A); sfx.win(); },
    say: V('Tìm được người mua rồi! Nhưng cô ấy cầm hai thẻ giá, và hai thẻ không giống nhau. Nghỉ ở đây hay đi tiếp?', 'We have found the buyer! But she holds two price tags, and they don’t agree. Rest here, or go on?'),
  }),
};

// ---- Chapter 66B: Before the discount -----------------------------------------------------------------------------------------------------
const FOUR_B: Row = {
  sale: one(0, 'tpsale', 'Cả dãy quần áo đều gắn -50%: 都打折.', 'A whole rail of clothes, all at -50%: 都打折.', .9),
  bag: one(1, 'tpbag', 'Cái túi đỏ, thẻ giá còn dấu hỏi: 问价钱.', 'A red bag, and its tag has a question mark: 问价钱.', .9),
  stroll: one(2, 'tpstroll', 'Hai người bạn đi ngắm cửa hàng: 逛街.', 'Two friends look at the shop windows: 逛街.', .9),
  price: one(3, 'tpprice', 'Một cái áo với thẻ giá vừa phải: 价格不太贵.', 'One shirt, and a price that is all right: 价格不太贵.', .9),
};
const LINE_B = {
  stroll: V('星期天我和朋友一起去逛街了: ĐI DẠO phố.', '星期天我和朋友一起去逛街了: STROLLED round the shops.'),
  price: V('这件衣服的价格不太贵: GIÁ không đắt lắm.', '这件衣服的价格不太贵: the PRICE is not too high.'),
  bag: V('我们先问一下这个包的价钱: hỏi GIÁ TIỀN cái túi.', '我们先问一下这个包的价钱: ask what the bag COSTS.'),
  sale: V('这家商店周末所有衣服都打折: GIẢM GIÁ hết.', '这家商店周末所有衣服都打折: all at a DISCOUNT.'),
  drop: V('这家超市的水果今天降价了: hoa quả HẠ GIÁ.', '这家超市的水果今天降价了: the fruit has COME DOWN in price.'),
  high: V('不要在网上高价买旧手机: đừng mua GIÁ CAO.', '不要在网上高价买旧手机: don’t pay a HIGH PRICE.'),
  low: V('这家店经常用低价吸引顾客: dùng GIÁ THẤP hút khách.', '这家店经常用低价吸引顾客: LOW PRICES draw people in.'),
};
const CALLS_B: Call[] = [
  { need: 'stroll', words: ['逛'], short: 'rv_s66_stroll', full: 'rv_s66_stroll_not', meant: LINE_B.stroll },
  { need: 'sale', words: ['打折'], short: 'rv_s66_sale', full: 'rv_s66_sale_not', meant: LINE_B.sale },
  { need: 'price', words: ['价格'], short: 'rv_s66_price', full: 'rv_s66_price_not', meant: LINE_B.price },
  { need: 'bag', words: ['价钱'], short: 'rv_s66_bag', full: 'rv_s66_bag_not', meant: LINE_B.bag },
];
const UPDOWN: Row = {
  low: one(0, 'tplow', 'Thẻ ¥1 kéo cả hàng người tới quán: 低价.', 'A ¥1 tag draws a queue to the shop: 低价.', .9),
  drop: one(1, 'tpdrop', 'Hoa quả từ ¥10 xuống ¥5: 降价了.', 'Fruit goes from ¥10 down to ¥5: 降价了.', .9),
  high: one(2, 'tphigh', 'Điện thoại cũ nứt màn, giá ¥9999: 高价.', 'An old phone with a crack, for ¥9999: 高价.', .9),
  spare: spare(3),
};
const UPDOWN_CALLS: Call[] = [
  { need: 'high', words: ['高价'], short: 'rv_s66_high', full: 'rv_s66_high_not', meant: LINE_B.high },
  { need: 'low', words: ['低价'], short: 'rv_s66_low', full: 'rv_s66_low_not', meant: LINE_B.low },
  { need: 'drop', words: ['降价'], short: 'rv_s66_drop', full: 'rv_s66_drop_not', meant: LINE_B.drop },
];

let turnB = 0;
const askB = (): void => { (turnB === 2 ? seller : buyer)(-3.6, .2, { r: .4, mood: turnB === 0 ? 'wave' : '' }); show((['tppacket', 'tpbag', 'tpdrop'] as const)[turnB] ?? 'tpdrop', 3.6, -.3, .7); };
const doB = acts(buyer, () => turnB, ['tppacket', 'tpbag', 'tpdrop']);
const actB = (_: string[], right: boolean): void => { doB(right); if (right) turnB++; };
const ASKS_B: Errand[] = [
  { slots: [['打折以后', '下雨以后'], ['这包茶叶', '这只老虎'], ['多少钱', '几点了']], want: ['打折以后', '这包茶叶', '多少钱'], about: ['打折', '以后', '包', '茶叶', '多少', '钱'], line: lineOf('rv_s66_ask_sale'), does: actB,
    say: V('Cô khách muốn biết giá thật. Hỏi: GIẢM GIÁ RỒI THÌ GÓI TRÀ NÀY BAO NHIÊU TIỀN?', 'The customer wants the real price. Ask: HOW MUCH IS THIS PACKET OF TEA AFTER THE DISCOUNT?'), said: V('Bác bán hàng gãi đầu: “Để bác xem ngày đã!” Cô nhìn sang cái túi.', 'The seller scratches his head: “Let me check the date!” She looks at a bag.'),
    gag: got => told(got.join(''), `${{ 打折以后: 'Giảm giá xong', 下雨以后: 'Mưa xong' }[got[0]]}, ${{ 这包茶叶: 'gói trà này', 这只老虎: 'con hổ này' }[got[1]]} ${{ 多少钱: 'bao nhiêu tiền', 几点了: 'mấy giờ rồi' }[got[2]]}?`, `After the ${{ 打折以后: 'discount', 下雨以后: 'rain' }[got[0]]}, ${{ 多少钱: 'how much is', 几点了: 'what time is it for' }[got[2]]} this ${{ 这包茶叶: 'packet of tea', 这只老虎: 'tiger' }[got[1]]}?`, [
      V('Bác mở ô ra đợi mưa tạnh. GIẢM GIÁ là 打折.', 'The seller puts up his umbrella and waits for it to stop. A DISCOUNT is 打折.'), V('Nó tự gắn thẻ giá lên đuôi. GÓI TRÀ là 这包茶叶.', 'It hangs a price tag on its own tail. A PACKET OF TEA is 这包茶叶.'), V('Nó giơ chân ra, nhưng làm gì có đồng hồ. BAO NHIÊU TIỀN là 多少钱.', 'No answer: it doesn’t own a watch. HOW MUCH is 多少钱.')], got, ['打折以后', '这包茶叶', '多少钱']) },
  { slots: [['我先问一下', '我先吃一下'], ['这个包的', '这个月亮的'], ['价钱', '爸爸']], want: ['我先问一下', '这个包的', '价钱'], about: ['我', '先', '问', '一下', '包', '价钱'], line: lineOf('rv_s66_ask_bag'), does: actB,
    say: V('Đừng mua vội! Nói giúp cô: TÔI HỎI GIÁ CÁI TÚI NÀY TRƯỚC ĐÃ.', 'Don’t buy at once! Say for her: LET ME FIRST ASK THE PRICE OF THIS BAG.'), said: V('Hỏi trước, mua sau: khôn đấy! Bác bán hàng đẩy xe hoa quả ra.', 'Ask first, buy later: wise! The seller wheels out the fruit.'),
    gag: got => told(got.join(''), `Tôi ${{ 我先问一下: 'hỏi', 我先吃一下: 'ăn thử' }[got[0]]} ${{ 价钱: 'giá', 爸爸: 'bố' }[got[2]]} của ${{ 这个包的: 'cái túi này', 这个月亮的: 'mặt trăng này' }[got[1]]} trước đã.`, `Let me first ${{ 我先问一下: 'ask about', 我先吃一下: 'eat' }[got[0]]} the ${{ 价钱: 'price', 爸爸: 'father' }[got[2]]} of this ${{ 这个包的: 'bag', 这个月亮的: 'moon' }[got[1]]}.`, [
      V('Bát Giới buộc khăn ăn: “Cho tôi một miếng!” HỎI là 问.', 'Pigsy ties on a napkin: “A slice for me too!” To ASK is 问.'), V('Bác chỉ lên trời: “Cái đó không bán.” TÚI là 包.', 'The seller points at the sky: “That one is not for sale.” A BAG is 包.'), V('Ông ấy đang đi vắng. GIÁ TIỀN là 价钱.', 'He is not at home today. What it COSTS is 价钱.')], got, ['我先问一下', '这个包的', '价钱']) },
  { slots: [['今天', '去年'], ['水果', '月亮'], ['降价了', '起床了']], want: ['今天', '水果', '降价了'], about: ['今天', '水果', '降价', '了'], line: lineOf('rv_s66_ask_drop'), does: actB,
    say: V('Thẻ hoa quả vừa đổi từ ¥10 xuống ¥5. Rao giúp bác: HÔM NAY HOA QUẢ HẠ GIÁ RỒI!', 'The fruit tag has just gone from ¥10 to ¥5. Call it out: THE PRICE OF FRUIT HAS GONE DOWN TODAY!'),
    gag: got => told(got.join(''), `${{ 今天: 'Hôm nay', 去年: 'Năm ngoái' }[got[0]]} ${{ 水果: 'hoa quả', 月亮: 'mặt trăng' }[got[1]]} ${{ 降价了: 'hạ giá rồi', 起床了: 'dậy rồi' }[got[2]]}.`, `${{ 今天: 'Today', 去年: 'Last year' }[got[0]]} the ${{ 水果: 'fruit', 月亮: 'moon' }[got[1]]} ${{ 降价了: 'came down in price', 起床了: 'got out of bed' }[got[2]]}.`, [
      V('Cả chợ thở dài: “Sao giờ mới nói?” HÔM NAY là 今天.', 'The whole market sighs: “Why tell us now?” TODAY is 今天.'), V('Bát Giới xin mua nửa vầng, trả góp. HOA QUẢ là 水果.', 'Pigsy asks for half of it, to pay later. FRUIT is 水果.'), V('Nó ngáp một cái rồi đi đánh răng. HẠ GIÁ là 降价.', 'It yawns and goes to brush its teeth. To CUT THE PRICE is 降价.')], got, ['今天', '水果', '降价了']) },
];
/** The tags in the order of their dates. The last two have the same prices the other way round: the lowest tag is yesterday's once, and once it is only promised. */
const DATES: Scene[] = [
  { strip: 'tpseqa', start: '先是高价，然后□。', want: '打折', signs: ['打折', '顾客', '高价'], line: 'rv_s66_seq_cut', words: ['打折'], about: V('Ngày 1: ¥100. Ngày 2: cây kéo, -50%. Ngày 3: ¥50.', 'Day 1: ¥100. Day 2: scissors, -50%. Day 3: ¥50.'), said: V('Đúng: GIẢM GIÁ! Giờ xem thẻ hôm qua và hôm nay.', 'Right: a DISCOUNT! Now look at yesterday’s tag and today’s.'),
    oops: { 顾客: ['tpguest', V('顾客 là khách hàng. Khách chỉ xem thôi, cây kéo mới cắt giá!', '顾客 are customers. They only look on. It is the scissors that cut the price!')], 高价: ['tphigh', V('高价 là giá cao, ngày 1 rồi. Sau cây kéo thì giá đâu còn cao!', '高价 is the high price, and that was day 1. After the scissors it is high no more!')] } },
  { strip: 'tpseqb', start: '今天茶叶□了。', want: '降价', signs: ['购物', '高价', '降价'], line: 'rv_s66_seq_drop', words: ['降价'], about: V('Hôm qua ¥100, hôm nay ¥50. Trà bị làm sao?', 'Yesterday ¥100, today ¥50. What has happened to the tea?'), said: V('Đúng: HẠ GIÁ! Úi, gió thổi tráo ngày trên hai thẻ.', 'Right: the price CAME DOWN! Oh no, the wind has swapped the dates.'),
    oops: { 购物: ['tpmall', V('购物 là đi mua sắm. Gói trà tự xách túi đi chợ à?', '购物 is to go shopping. Does the packet carry its own bags?')], 高价: ['tphigh', V('高价 là giá cao. Hôm nay còn có ¥50, thấp hơn hôm qua mà!', '高价 is a high price. But today it is ¥50, less than yesterday!')] } },
  { strip: 'tpseqc', start: '昨天是低价，今天是□。', want: '高价', signs: ['低价', '高价', '打折'], line: 'rv_s66_seq_swap', words: ['高价', '低价'], about: V('Vẫn hai giá ấy, nhưng ngày đã đổi. Hôm nay là giá nào?', 'The same two prices, but the dates have changed. Which one is today’s?'), said: V('Đúng: thẻ thấp nhất là của HÔM QUA! Còn thẻ có đám mây.', 'Right: the lowest tag is YESTERDAY’S! Now the one with a cloud.'),
    oops: { 低价: ['tplow', V('低价 là giá thấp, ¥50, nhưng đó là thẻ hôm qua. Nhìn ngày trước, nhìn giá sau!', '低价 is the low price, ¥50, but that tag is from yesterday. Read the date first, then the price!')], 打折: ['tpsale', V('打折 là giảm giá. Hôm nay từ ¥50 lên ¥100, có giảm đâu!', '打折 is a discount. Today it went from ¥50 up to ¥100!')] } },
  { strip: 'tpseqd', start: '今天的□还是一百块。', want: '价格', signs: ['低价', '生意', '价格'], line: 'rv_s66_seq_now', words: ['价格'], about: V('Thẻ ¥50 có đám mây: mai mới có, chỉ là lời hứa. Hôm nay thì sao?', 'The ¥50 tag has a cloud: it is only promised, for tomorrow. And today?'), said: V('', ''),
    oops: { 低价: ['tplow', V('低价 là giá thấp, ¥50, mà mai mới có. Hôm nay vẫn là ¥100!', '低价 is the low price, ¥50, and it only comes tomorrow. Today it is still ¥100!')], 生意: ['tpbiz', V('生意 là việc làm ăn. Con số trên thẻ thì gọi khác cơ!', '生意 is business. The number on a tag has another name!')] } },
];
type Tag = 'yh' | 'yl' | 'th' | 'tl';
const TAGS: Spot<Tag>[] = [
  { k: 'tl', x: -4.2, open: 'tpqtl', full: 'tpltl', is: V('Thẻ này: HÔM NAY, ¥50.', 'This tag: TODAY, ¥50.') },
  { k: 'yh', x: -1.4, open: 'tpqyh', full: 'tplyh', is: V('Thẻ này: HÔM QUA, ¥100.', 'This tag: YESTERDAY, ¥100.') },
  { k: 'yl', x: 1.4, open: 'tpqyl', full: 'tplyl', is: V('Thẻ này: HÔM QUA, ¥50.', 'This tag: YESTERDAY, ¥50.') },
  { k: 'th', x: 4.2, open: 'tpqth', full: 'tplth', is: V('Thẻ này: HÔM NAY, ¥100.', 'This tag: TODAY, ¥100.') },
];
const DAYS: Told<Tag>[] = [
  { need: 'yh', key: 'rv_s66_to_yh', words: ['高价'], meant: V('昨天是高价，一百块: HÔM QUA, GIÁ CAO, 100.', '昨天是高价，一百块: YESTERDAY, the HIGH PRICE, 100.'), said: V('Đúng thẻ hôm qua! Quầy thứ hai.', 'Yesterday’s tag it is! The second stall.') },
  { need: 'tl', key: 'rv_s66_to_tl', words: ['打折'], meant: V('今天打折，五十块: HÔM NAY GIẢM GIÁ, 50.', '今天打折，五十块: TODAY a DISCOUNT, 50.'), said: V('Đúng, giảm giá hôm nay! Quầy thứ ba.', 'Right, today’s discount! The third stall.') },
  { need: 'th', key: 'rv_s66_to_th', words: ['打折', '价格'], meant: V('今天不打折，价格是一百块: HÔM NAY KHÔNG giảm, 100.', '今天不打折，价格是一百块: NO discount TODAY, 100.'), said: V('Nghe được chữ 不 rồi! Quầy cuối.', 'You caught the 不! The last stall.') },
  { need: 'yl', key: 'rv_s66_to_yl', words: ['降价'], meant: V('昨天降价了，五十块: HÔM QUA HẠ GIÁ, 50.', '昨天降价了，五十块: the price was CUT YESTERDAY, to 50.'), said: V('', '') },
];

const TWO: Record<string, Step> = {
  rv_s66b_intro: yard(halves(tell({
    who: 'villager', name: () => BUYER, line: () => 'rv_s66_howmuch', next: 'rv_s66b_teach1', watch: ROOM,
    enter: () => { fresh(); show('tpstall', -2.8, -4.2, .95); buyer(-.3, -2.6, { r: .2, mood: 'wave' }); seller(1.7, -2.5, { r: -.4 }); show('tppacket', 4.4, -4.4, .6); place(4.9, .7); },
    text: () => V('“打折以后多少钱？” Một gói trà, hai thẻ: ¥100 và ¥50. Bác bán hàng chỉ vào góc thẻ: thẻ nào cũng có ngày!', '“打折以后多少钱？” One packet of tea, two tags: ¥100 and ¥50. The seller points at the corners: every tag has a date!'),
  })), NOON),
  rv_s66b_teach1: yard(teach({
    who: 'sandy', next: 'rv_s66b_signs',
    list: [
      { ch: '逛', word: '逛', only: PARTS.逛, say: V('辶 bước đi ở dưới. Viết 狂 thả cửa: 逛, ĐI DẠO phố!', '辶, walking, is below. Write 狂, wild: 逛, to STROLL round the shops!'), does: alone('tpstroll') },
      { ch: '价', word: '价钱', only: PARTS.价, say: V('亻 người ở bên trái. Viết 介: 价, giá. 价 + 钱 tiền: GIÁ TIỀN!', '亻, a person, is on the left. Write 介: 价, a price. 价 + 钱, money: what it COSTS!'), does: alone('tpbag') },
      { ch: '格', word: '价格', only: PARTS.格, say: V('木 gỗ ở bên trái. Viết 各: 格, ô kẻ. 价 + 格: GIÁ CẢ!', '木, wood, is on the left. Write 各: 格, a square on a list. 价 + 格: the PRICE!'), does: alone('tpprice') },
      { ch: '折', word: '打折', only: PARTS.折, say: V('扌 bàn tay ở bên trái. Viết 斤 cái rìu: 折, bẻ gãy. 打折, GIẢM GIÁ!', '扌, a hand, is on the left. Write 斤, an axe: 折, to snap. 打折, a DISCOUNT!'), does: alone('tpsale') },
    ],
    after: V('价钱 để hỏi ở chợ, 价格 để in lên bảng. Cả hai đều là giá!', 'Ask for the 价钱 at the market, print the 价格 on a sign. Both are the price!'),
  }), NOON),
  rv_s66b_signs: yard(impostor({
    who: 'sandy', words: ['逛', '价格', '价钱', '打折', '月饼', '盐', '辣'], next: 'rv_s66b_hear1',
    say: V('Gió thổi thẻ giá bay loạn. Tấm nào rơi sai chỗ?', 'The wind blows the tags about. Which one has landed in the wrong place?'),
    after: V('Thẻ về đúng chỗ. Nghe cô khách kể chuyện mua sắm!', 'The tags are back. Now hear about the customer’s shopping trip!'),
    rounds: [
      { said: V('Đúng! Cả dãy áo -50% là 打折. Thêm lượt nữa.', 'Right! A rail of shirts at -50%: 打折. Once more.'), stands: [
        { hz: '月饼', under: thing('tpsale', .9), lies: true, truth: '打折', words: ['月饼', '打折'] },
        { hz: '价格', under: thing('tpprice', .9), no: V('Áo có thẻ ¥60: 价格 đúng rồi.', 'A shirt with a ¥60 tag: 价格 is right.'), words: ['价格'] },
        { hz: '逛街', under: thing('tpstroll', .9), no: V('Hai bạn đi ngắm cửa hàng: 逛街 đúng rồi.', 'Two friends and the shop windows: 逛街 is right.'), words: ['逛'] },
      ] },
      { said: V('Đúng! Đi dạo ngắm cửa hàng là 逛街. Lượt cuối.', 'Right! A walk past the shops: 逛街. Last one.'), stands: [
        { hz: '问价钱', under: thing('tpbag', .9), no: V('Thẻ còn dấu hỏi: 问价钱 đúng rồi.', 'A tag with a question mark: 问价钱 is right.'), words: ['价钱'] },
        { hz: '很辣', under: thing('tpstroll', .9), lies: true, truth: '逛街', words: ['辣', '逛'] },
        { hz: '打折', under: thing('tpsale', .9), no: V('Cây kéo cắt giá: 打折 đúng rồi.', 'Scissors cut the price: 打折 is right.'), words: ['打折'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '打折', under: thing('tpsale', .9), no: V('-50% khắp nơi: 打折 đúng rồi.', '-50% everywhere: 打折 is right.'), words: ['打折'] },
        { hz: '问价钱', under: thing('tpbag', .9), no: V('Chưa biết túi giá bao nhiêu: 问价钱 đúng rồi.', 'Nobody knows what the bag costs: 问价钱 is right.'), words: ['价钱'] },
        { hz: '盐', under: thing('tpprice', .9), lies: true, truth: '价格', words: ['盐', '价格'] },
      ] },
    ],
  }), NOON),
  rv_s66b_hear1: yard(heard(BUYER, hearFour({
    row: FOUR_B, calls: CALLS_B, next: 'rv_s66b_ink1', name: () => BUYER, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Cô khách kể chuyện đi phố. Nghe rồi tới đúng hình!', 'The customer tells you about her day in town. Listen, and go to the right picture!'),
    after: V('Bạn đi dạo phố bằng tai luôn!', 'You strolled through town with your ears!'),
  })), NOON),
  rv_s66b_ink1: yard(mend({
    who: 'tripitaka', words: ['逛', '价格', '价钱', '打折'], trace: true, hide: true, next: 'rv_s66b_teach2',
    get only() { return { 逛: PARTS.逛, 价: PARTS.价, 格: PARTS.格, 折: PARTS.折 }; },
    holes: [
      { hz: '逛街', at: 0, caption: V('đi dạo phố', 'stroll round the shops'), line: '逛' },
      { hz: '价钱', at: 0, caption: V('giá tiền', 'what it costs'), line: '价钱' },
      { hz: '价格', at: 1, caption: V('giá cả', 'the price'), line: '价格' },
      { hz: '打折', at: 1, caption: V('giảm giá', 'a discount'), line: '打折' },
    ],
    say: i => [V('Mưa làm nhòe thẻ! “ĐI DẠO phố”: chữ đầu, 逛.', 'Rain has smudged the tags! “STROLL round the shops”: the first character, 逛.'), V('“GIÁ TIỀN”: chữ đầu, 价.', '“What it COSTS”: the first character, 价.'), V('“GIÁ CẢ”: chữ cuối, 格.', '“The PRICE”: the last character, 格.'), V('“GIẢM GIÁ”: chữ cuối, 折.', '“A DISCOUNT”: the last character, 折.')][i],
    after: V('Thẻ rõ chữ rồi. Nhưng giá đang lên hay xuống?', 'The tags can be read. But is the price going up or down?'),
  }), NOON),
  rv_s66b_teach2: yard(teach({
    who: 'tripitaka', next: 'rv_s66b_read',
    list: [
      { ch: '降', word: '降价', only: PARTS.降, say: V('阝 sườn đồi ở bên trái. Viết phần bên phải: 降, đi xuống. 降价, HẠ GIÁ!', '阝, a hillside, is on the left. Write the right side: 降, to go down. 降价, to CUT THE PRICE!'), does: alone('tpdrop') },
      { ch: '高', word: '高价', only: PARTS.高, say: V('Cái tháp đã có phần trên. Viết phần dưới: 高, cao. 高价, GIÁ CAO!', 'The top of the tower is there. Write what is below: 高, high. 高价, a HIGH PRICE!'), does: alone('tphigh') },
      { ch: '低', word: '低价', only: PARTS.低, say: V('亻 người ở bên trái. Viết 氐: 低, thấp. 低价, GIÁ THẤP!', '亻, a person, is on the left. Write 氐: 低, low. 低价, a LOW PRICE!'), does: alone('tplow') },
    ],
    after: V('高价 降价 rồi thì thành 低价. Nhớ xem ngày nhé!', 'Let a 高价 降价, and it becomes a 低价. But mind the date!'),
  }), NOON),
  rv_s66b_read: yard(readTo({
    who: 'sandy', name: V('Tờ rơi của chợ', 'The market’s leaflets'), label: V('Đọc rồi tới đúng hình', 'Read and go there'), button: V('Đặt ở đây', 'Put it here'), words: ['降价', '高价', '低价'], row: UPDOWN, next: 'rv_s66b_hear2',
    say: V('Ba tờ rơi bay tới. Đọc từng tờ: nó nói về hình nào?', 'Three leaflets blow in. Read each one: which picture is it about?'),
    after: V('Giá lên hay xuống, bạn nắm hết!', 'Up or down, you know them all!'),
    notices: [
      { line: 'rv_s66_low', words: ['低价'], need: 'low', meant: LINE_B.low, said: V('Đúng: thẻ ¥1 kéo khách tới! Tiếp theo.', 'Right: the ¥1 tag that draws a crowd! Next.') },
      { line: 'rv_s66_drop', words: ['降价'], need: 'drop', meant: LINE_B.drop, said: V('Đúng: hoa quả từ ¥10 xuống ¥5! Còn một.', 'Right: the fruit, from ¥10 to ¥5! One left.') },
      { line: 'rv_s66_high', words: ['高价'], need: 'high', meant: LINE_B.high, said: V('', '') },
    ],
  }), NOON),
  rv_s66b_hear2: yard(heard(SELLER, hearFour({
    row: UPDOWN, calls: UPDOWN_CALLS, next: 'rv_s66b_say', name: () => SELLER, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Bác bán hàng nói về giá. Nghe rồi tới đúng hình!', 'The seller talks about prices. Listen, and go to the right picture!'),
    after: V('Không ai bán hớ cho bạn được đâu!', 'Nobody will ever overcharge you!'),
  })), NOON),
  rv_s66b_say: yard(counted(() => { turnB = 0; }, errands(beside(askB), {
    who: 'wukong', words: ['打折', '以后', '包', '茶叶', '多少', '钱', '我', '先', '问', '一下', '价钱', '今天', '水果', '降价'], whole: true, next: 'rv_s66b_ink2',
    after: V('Bác bán hàng nhờ bạn viết thẻ giá mới!', 'The seller asks you to write the new tags!'), rounds: ASKS_B,
  })), NOON),
  rv_s66b_ink2: yard(mend({
    who: 'tripitaka', words: ['降价', '高价', '低价'], hide: true, next: 'rv_s66b_dates',
    get only() { return { 降: PARTS.降, 价: PARTS.价, 高: PARTS.高, 低: PARTS.低 }; },
    holes: [
      { hz: '降价', at: [0, 1], caption: V('hạ giá', 'cut the price'), line: '降价' },
      { hz: '高价', at: 0, caption: V('giá cao', 'a high price'), line: '高价' },
      { hz: '低价', at: 0, caption: V('giá thấp', 'a low price'), line: '低价' },
    ],
    say: i => [V('Viết thẻ từ trí nhớ! “HẠ GIÁ”: 降, rồi 价.', 'Write the tags from memory! “CUT THE PRICE”: 降, then 价.'), V('“GIÁ CAO”: chữ đầu, 高.', '“A HIGH PRICE”: the first character, 高.'), V('“GIÁ THẤP”: chữ đầu, 低.', '“A LOW PRICE”: the first character, 低.')][i],
    after: V('Thẻ viết xong. Giờ xếp chúng theo ngày!', 'The tags are written. Now put them in the order of their dates!'),
  }), NOON),
  rv_s66b_dates: yard(finishing(DATES, {
    who: 'sandy', name: () => V('Thẻ giá xếp theo ngày', 'Price tags by their dates'), label: V('Chữ nào còn thiếu?', 'Which word is missing?'), words: ['打折', '降价', '高价', '低价', '价格'], next: 'rv_s66b_tags', ask: V('Chọn chữ còn thiếu!', 'Choose the missing word!'), size: .95, from: .45,
    after: V('Thẻ thấp nhất chưa chắc là giá hôm nay. Xem NGÀY trước, xem GIÁ sau!', 'The lowest tag need not be today’s price. Read the DATE first, and then the PRICE!'),
  }), NOON),
  rv_s66b_tags: yard(heard(SELLER, filling(TAGS, DAYS, {
    label: V('Nghe rồi chọn đúng thẻ', 'Listen and choose the tag'), words: ['高价', '打折', '价格', '降价'], next: 'rv_s66b_pig', button: V('Thẻ này', 'This tag'), slip: 'tpbasket',
    say: V('Bốn quầy, bốn thẻ. Nghe cả hai điều: NGÀY nào, và GIÁ bao nhiêu!', 'Four stalls, four tags. Listen for two things: which DAY, and what PRICE!'),
    oops: V('Khách bỏ giỏ lại, giỏ tự lăn về trên bánh xe tí hon! Nghe lại nhé.', 'The customer walks off, and the basket rolls home on its tiny wheels! Listen again.'),
    after: V('Thẻ nào cũng đúng ngày. Hôm nay gói trà lớn giá ¥50, gói nhỏ ¥15!', 'Every tag has its day. Today a big packet of tea costs ¥50, and a small one ¥15!'),
  })), NOON),
  rv_s66b_pig: yard(readable(lies({
    words: ['逛', '价格', '降价', '低价'], next: 'rv_s66b_end',
    say: V('Lượt hai: Bát Giới dán quảng cáo. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: Pigsy puts up the posters. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới dán nhầm một thẻ lên lưng mình: ¥1.', 'Pigsy has stuck one tag to his own back: ¥1.'),
    rounds: [
      { line: lineOf('rv_s66_drop'), honest: true, words: ['降价'], no: V('Hoa quả từ ¥10 xuống ¥5: 降价了 nói đúng!', 'Fruit from ¥10 down to ¥5: 降价了 is true!'), scene: () => show('tpdrop', 1.4, .1, .95) },
      { line: lineOf('rv_s66_low'), honest: false, words: ['低价'], no: V('¥9999 cho cái máy nứt màn, thế mà là 低价 à!', '¥9999 for a cracked phone is no 低价!'), scene: () => show('tphigh', 1.4, .1, .95) },
      { line: lineOf('rv_s66_stroll'), honest: true, words: ['逛'], no: V('Hai bạn đi ngắm phố: 去逛街 nói đúng!', 'Two friends out in town: 去逛街 is true!'), scene: () => show('tpstroll', 1.4, .1, .95) },
      { line: lineOf('rv_s66_price'), honest: false, words: ['价格'], no: V('Đây là hoa quả, đâu phải 衣服的价格!', 'That is fruit, and not 衣服的价格!'), scene: () => show('tpdrop', 1.4, .1, .95) },
    ],
  })), NOON),
  rv_s66b_end: yard({
    who: 'wukong', read: true, apart: true, next: 'rv_s66c_intro', watch: () => ROOM, card: () => wonCard(PRICE_B, g),
    enter: () => { show('tpstall', -2.8, -4, .95); seller(-.2, -2.7, { r: .2, mood: 'cheer' }); buyer(1.7, -2.6, { r: -.2, mood: 'cheer' }); place(4.9, .6); tomorrow(...PRICE_B); sfx.win(); },
    say: V('Giá đã chốt! Giờ tới lúc trả tiền, mà Bát Giới lại xung phong giữ két. Nghỉ ở đây hay đi tiếp?', 'The price is agreed! Now somebody has to pay, and Pigsy wants to look after the till. Rest here, or go on?'),
  }, NOON),
};

// ---- Chapter 66C: Change for Pigsy --------------------------------------------------------------------------------------------------------
const FOUR_C: Row = {
  pocket: one(0, 'tppocket', 'Mẹ đưa con mấy đồng xu, mỗi tuần một lần: 零花钱.', 'Mum gives him a few coins, once a week: 零花钱.', .9),
  cash: one(1, 'tpcash', 'Ví rỗng, bên cạnh có cái thẻ: 没带现金.', 'An empty wallet, and a card beside it: 没带现金.', .9),
  spare: spare(2),
  change: one(3, 'tpchange', 'Lộn cả hai túi quần, không có đồng xu nào: 没有零钱.', 'Both pockets turned out, and not a coin: 没有零钱.', .9),
};
const LINE_C = {
  cash: V('我今天没带现金，能刷卡吗？: không mang TIỀN MẶT.', '我今天没带现金，能刷卡吗？: no CASH with me.'),
  change: V('不好意思，我身上没有零钱: không có TIỀN LẺ.', '不好意思，我身上没有零钱: no small CHANGE.'),
  pocket: V('妈妈每个星期都给他一点儿零花钱: TIỀN TIÊU VẶT.', '妈妈每个星期都给他一点儿零花钱: POCKET MONEY.'),
  paid: V('我用手机支付了午饭钱: THANH TOÁN bữa trưa.', '我用手机支付了午饭钱: I PAID for lunch.'),
  paying: V('我可以用手机付钱吗？: TRẢ tiền bằng điện thoại?', '我可以用手机付钱吗？: may I PAY by phone?'),
  worth: V('这件衣服值两百块钱: áo ĐÁNG GIÁ hai trăm.', '这件衣服值两百块钱: it is WORTH two hundred.'),
};
const CALLS_C: Call[] = [
  { need: 'change', words: ['零钱'], short: 'rv_s66_change', full: 'rv_s66_change_not', meant: LINE_C.change },
  { need: 'pocket', words: ['零花钱'], short: 'rv_s66_pocket', full: 'rv_s66_pocket_not', meant: LINE_C.pocket },
  { need: 'cash', words: ['现金'], short: 'rv_s66_cash', full: 'rv_s66_cash_not', meant: LINE_C.cash },
];
const PAYS: Row = {
  spare: spare(0),
  worth: one(1, 'tpworth', 'Cái áo và ¥200 cân bằng nhau: 值两百块.', 'A shirt and ¥200 balance: 值两百块.', .9),
  paid: one(2, 'tppaid', 'Bát cơm trưa, điện thoại hiện dấu tích xanh: 支付了.', 'Lunch, and a phone with a green tick: 支付了.', .9),
  paying: one(3, 'tppaying', 'Điện thoại trước máy tính tiền, dấu hỏi to: 可以付钱吗.', 'A phone at the till, and a big question mark: 可以付钱吗.', .9),
};
const PAY_CALLS: Call[] = [
  { need: 'paid', words: ['支付'], short: 'rv_s66_paid', full: 'rv_s66_paid_not', meant: LINE_C.paid },
  { need: 'worth', words: ['值'], short: 'rv_s66_worth', full: 'rv_s66_worth_not', meant: LINE_C.worth },
  { need: 'paying', words: ['付'], short: 'rv_s66_paying', full: 'rv_s66_paying_not', meant: LINE_C.paying },
];

let turnC = 0;
const askC = (): void => { (turnC === 0 ? buyer : seller)(-3.6, .2, { r: .4, mood: turnC === 0 ? 'wave' : '' }); show((['tpcash', 'tppaying', 'tppacket'] as const)[turnC] ?? 'tppacket', 3.6, -.3, .7); };
const doC = acts(seller, () => turnC, ['tpcash', 'tppaid', 'tppacket']);
const actC = (_: string[], right: boolean): void => { doC(right); if (right) turnC++; };
const ASKS_C: Errand[] = [
  { slots: [['我没带', '我没洗'], ['现金', '袜子'], ['能刷卡吗', '能跳舞吗']], want: ['我没带', '现金', '能刷卡吗'], about: ['我', '带', '现金', '能', '卡'], line: lineOf('rv_s66_ask_cash'), does: actC,
    say: V('Cô khách mở ví, ví rỗng không! Nói giúp cô: TÔI KHÔNG MANG TIỀN MẶT, QUẸT THẺ ĐƯỢC KHÔNG?', 'The customer opens her wallet, and it is empty! Say for her: I HAVE NO CASH WITH ME, CAN I PAY BY CARD?'), said: V('Máy quẹt thẻ hỏng mất rồi. Bác bán hàng chỉ vào điện thoại.', 'The card machine is broken. The seller points at her phone.'),
    gag: got => told(got.join(''), `Tôi ${{ 我没带: 'không mang', 我没洗: 'chưa giặt' }[got[0]]} ${{ 现金: 'tiền mặt', 袜子: 'tất' }[got[1]]}, ${{ 能刷卡吗: 'quẹt thẻ được không', 能跳舞吗: 'nhảy múa được không' }[got[2]]}?`, `I didn’t ${{ 我没带: 'bring', 我没洗: 'wash' }[got[0]]} my ${{ 现金: 'cash', 袜子: 'socks' }[got[1]]}, can I ${{ 能刷卡吗: 'pay by card', 能跳舞吗: 'dance' }[got[2]]}?`, [
      V('Bát Giới bưng ra chậu xà phòng. MANG theo là 带.', 'Pigsy brings a tub of soapy water. To BRING is 带.'), V('Cả quầy lùi lại ba bước. TIỀN MẶT là 现金.', 'The whole stall takes three steps back. CASH is 现金.'), V('Cô xoay một vòng, trà vẫn chưa trả tiền. QUẸT THẺ là 刷卡.', 'She does a twirl, but the tea is still not paid for. To PAY BY CARD is 刷卡.')], got, ['我没带', '现金', '能刷卡吗']) },
  { slots: [['你可以', '小狗可以'], ['用手机', '用鼻子'], ['付钱', '画画']], want: ['你可以', '用手机', '付钱'], about: ['你', '可以', '用', '手机', '付', '钱'], line: lineOf('rv_s66_ask_pay'), does: actC,
    say: V('Bảo cô khách: BẠN CÓ THỂ TRẢ TIỀN BẰNG ĐIỆN THOẠI.', 'Tell the customer: YOU CAN PAY WITH YOUR PHONE.'), said: V('Tít! Dấu tích xanh hiện ra. Người sau hỏi gói trà đáng bao nhiêu.', 'Beep! A green tick. The next in line asks what the packet is worth.'),
    gag: got => told(got.join(''), `${{ 你可以: 'Bạn', 小狗可以: 'Con chó nhỏ' }[got[0]]} có thể ${{ 付钱: 'trả tiền', 画画: 'vẽ tranh' }[got[2]]} bằng ${{ 用手机: 'điện thoại', 用鼻子: 'mũi' }[got[1]]}.`, `${{ 你可以: 'You', 小狗可以: 'The puppy' }[got[0]]} can ${{ 付钱: 'pay', 画画: 'paint' }[got[2]]} with ${{ 用手机: 'a phone', 用鼻子: 'your nose' }[got[1]]}.`, [
      V('Nó đặt một khúc xương lên quầy. BẠN là 你.', 'It puts a bone on the counter. YOU is 你.'), V('Màn hình dính đầy nước mũi. ĐIỆN THOẠI là 手机.', 'The screen needs a good wipe. A PHONE is 手机.'), V('Bức tranh đẹp đấy, nhưng trà vẫn chưa ai trả. TRẢ tiền là 付.', 'A fine picture, but the tea is still not paid for. To PAY is 付.')], got, ['你可以', '用手机', '付钱']) },
  { slots: [['这包茶叶', '这只小狗'], ['值', '吃了'], ['十五块钱', '十五个人']], want: ['这包茶叶', '值', '十五块钱'], about: ['这', '包', '茶叶', '值', '块', '钱'], line: lineOf('rv_s66_ask_worth'), does: actC,
    say: V('Gói nhỏ có thẻ ¥15. Nói: GÓI TRÀ NÀY ĐÁNG GIÁ MƯỜI LĂM ĐỒNG.', 'The small packet has a ¥15 tag. Say: THIS PACKET OF TEA IS WORTH FIFTEEN YUAN.'),
    gag: got => told(got.join(''), `${{ 这包茶叶: 'Gói trà này', 这只小狗: 'Con chó nhỏ này' }[got[0]]} ${{ 值: 'đáng giá', 吃了: 'đã ăn' }[got[1]]} ${{ 十五块钱: 'mười lăm đồng', 十五个人: 'mười lăm người' }[got[2]]}.`, `This ${{ 这包茶叶: 'packet of tea', 这只小狗: 'puppy' }[got[0]]} ${{ 值: 'is worth', 吃了: 'has eaten' }[got[1]]} fifteen ${{ 十五块钱: 'yuan', 十五个人: 'people' }[got[2]]}.`, [
      V('Nó vẫy đuôi: không bán đâu! TRÀ là 茶叶.', 'It wags its tail: not for sale! TEA is 茶叶.'), V('Có tiếng ợ thật to từ dưới quầy. ĐÁNG GIÁ là 值.', 'A loud burp comes from under the counter. To be WORTH is 值.'), V('Mười lăm người nhìn nhau: ai đếm vậy? TIỀN là 钱.', 'Fifteen people look at each other: who counted us? MONEY is 钱.')], got, ['这包茶叶', '值', '十五块钱']) },
];

type Till = 'cfive' | 'cten' | 'phone' | 'exact';
const TILLS: Spot<Till>[] = [
  { k: 'exact', x: -4.2, open: 'tpqexact', full: 'tplexact', is: V('Quầy này: trả đúng ¥15 tiền lẻ, trả lại 0.', 'This till: exactly ¥15 in coins, 0 back.') },
  { k: 'cten', x: -1.4, open: 'tpqcten', full: 'tplcten', is: V('Quầy này: đưa ¥20, trả lại ¥10.', 'This till: ¥20 in, ¥10 back.') },
  { k: 'phone', x: 1.4, open: 'tpqphone', full: 'tplphone', is: V('Quầy này: trả bằng điện thoại, trả lại 0.', 'This till: paid by phone, 0 back.') },
  { k: 'cfive', x: 4.2, open: 'tpqcfive', full: 'tplcfive', is: V('Quầy này: đưa ¥20, trả lại ¥5.', 'This till: ¥20 in, ¥5 back.') },
];
const PAID: Told<Till>[] = [
  { need: 'cfive', key: 'rv_s66_to_cfive', words: ['付', '现金'], meant: V('茶叶十五块，我付二十块现金: trà 15, đưa 20 TIỀN MẶT, trả lại 5.', '茶叶十五块，我付二十块现金: tea 15, 20 in CASH, so 5 back.'), said: V('Hai mươi trừ mười lăm còn năm. Đúng! Khách tiếp theo.', 'Twenty less fifteen is five. Right! Next customer.') },
  { need: 'phone', key: 'rv_s66_to_phone', words: ['现金', '支付'], meant: V('我没有现金，用手机支付: KHÔNG tiền mặt, trả bằng ĐIỆN THOẠI.', '我没有现金，用手机支付: NO cash, paid by PHONE.'), said: V('Tít! Không có tiền thừa. Khách tiếp theo.', 'Beep! No change needed. Next customer.') },
  { need: 'cten', key: 'rv_s66_to_cten', words: ['付', '现金'], meant: V('茶叶十块，我付二十块现金: trà 10, đưa 20 TIỀN MẶT, trả lại 10.', '茶叶十块，我付二十块现金: tea 10, 20 in CASH, so 10 back.'), said: V('Lần này trà ¥10, trả lại ¥10. Tai thính lắm! Khách cuối.', 'This time the tea was ¥10, so ¥10 back. Sharp ears! The last one.') },
  { need: 'exact', key: 'rv_s66_to_exact', words: ['零钱'], meant: V('茶叶十五块，我有十五块零钱: trà 15, đưa đúng 15 TIỀN LẺ.', '茶叶十五块，我有十五块零钱: tea 15, and exactly 15 in small CHANGE.'), said: V('', '') },
];

/** What the player thought of the packet: buy, or leave. Nobody marks it, and the story goes on either way. */
const CHOICE = 'rv_s66_packet';
const bought = (): boolean => save.at[CHOICE] === 'buy';
/** The free choice: two boards, both allowed. It has no kind and no words, so that it counts for nothing. */
const worth: Step = {
  who: 'villager', name: () => SELLER, label: V('Bạn tự quyết định', 'You decide'), next: 'rv_s66c_pig', apart: true, watch: () => FOUR,
  say: V('Còn một gói trà nhỏ, ¥15. Theo bạn thì có đáng không? Câu này không có đáp án sai: 值 là đáng, 不值 là không đáng.', 'There is one small packet left, for ¥15. Is it worth it to you? There is no wrong answer here: 值, it is worth it, or 不值, it is not.'),
  get after() { return bought() ? V('Bạn mua một gói. “Người thấy đáng thì nó đáng,” bác bán hàng nói, và trả lại một đồng xu nhẹ tênh.', 'You buy a packet. “It is worth what it is worth to you,” says the seller, and gives you a coin that is far too light.') : V('Bạn giữ tiền lại. “Biết nói không cũng là biết mua,” bác bán hàng cười, và cho bạn xem một đồng xu nhẹ tênh.', 'You keep your money. “Saying no is good shopping too,” smiles the seller, and shows you a coin that is far too light.'); },
  enter: () => { clearCloth(); clearProps(); show('tppacket', 0, -1.9, 1.1); seller(-3.9, -1.2, { r: .4, mood: 'wave' }); putBoard(0, { hz: '值' }, -2, -.1, -2, 9); putBoard(1, { hz: '不值' }, 2, -.1, 2, 9); place(0, 4.6); },
  go: () => (['buy', 'leave'] as const).map((id, i): Target => ({ x: i ? 2 : -2, z: .9, reach: 1.3, y: 3.2, id, button: i ? V('Không đáng, không mua', 'Not worth it, don’t buy') : V('Đáng, mua một gói', 'Worth it, buy one'), act: () => {
    save.at[CHOICE] = id; store(); clearProps(); clearCloth(); show(i ? 'tpcoin' : 'tppacket', 0, -1.9, 1.1); seller(-3.9, -1.2, { r: .4, mood: 'cheer' }); burst(0, 1.6, -1.4, 28, [0xf2c14e, 0xffffff]); solved(lineOf(i ? 'rv_s66_leave' : 'rv_s66_buy'));
  } })),
};

const THREE: Record<string, Step> = {
  rv_s66c_intro: yard(halves(tell({
    who: 'villager', name: () => SELLER, line: () => 'rv_s66_how_pay', next: 'rv_s66c_teach1', watch: ROOM,
    enter: () => { fresh(); show('tpstall', -2.8, -4.2, .95); seller(-.3, -2.6, { r: .2, mood: 'wave' }); buyer(1.7, -2.5, { r: -.4 }); show('tppaying', 4.5, -4.6, .55); place(4.9, .7); },
    text: () => V('Bát Giới giữ két, mà lại đếm tiền bằng ngón chân. Giúp cậu ấy nhé!', 'Pigsy has the till, and he counts on his toes. Help him!'),
  })), LATE),
  rv_s66c_teach1: yard(teach({
    who: 'sandy', next: 'rv_s66c_signs',
    list: [
      { ch: '金', word: '现金', only: PARTS.金, say: V('人 mái nhà ở trên. Viết phần dưới: 金, vàng. 现 có ngay + 金: TIỀN MẶT!', '人, a roof, is on top. Write what is below: 金, gold. 现, here and now + 金: CASH!'), does: alone('tpcash') },
      { ch: '零', word: '零钱', only: PARTS.零, say: V('雨 mưa ở trên. Viết 令: 零, lẻ tẻ như giọt mưa. 零 + 钱: TIỀN LẺ!', '雨, rain, is on top. Write 令: 零, odd bits, like raindrops. 零 + 钱: small CHANGE!'), does: alone('tpchange') },
      { ch: '花', word: '零花钱', only: PARTS.花, say: V('艹 cỏ ở trên. Viết 化: 花, hoa, mà cũng là TIÊU tiền. 零花钱: TIỀN TIÊU VẶT!', '艹, grass, is on top. Write 化: 花, a flower, but also to SPEND. 零花钱: POCKET MONEY!'), does: alone('tppocket') },
    ],
    after: V('Trong 零钱 thêm chữ 花 tiêu là thành 零花钱, tiền để tiêu vặt!', 'Put 花, to spend, into 零钱, and you get 零花钱, money to spend as you like!'),
  }), LATE),
  rv_s66c_signs: yard(impostor({
    who: 'sandy', words: ['现金', '零钱', '零花钱', '酸奶', '苦', '葡萄', '咸'], next: 'rv_s66c_hear1',
    say: V('Bát Giới dán nhãn lên két, dính cả vào tay. Tấm nào sai chỗ?', 'Pigsy puts labels on the till, and on his fingers. Which one is wrong?'),
    after: V('Nhãn đúng hết. Giờ nghe khách nói về tiền!', 'The labels are right. Now hear what the customers say about money!'),
    rounds: [
      { said: V('Đúng! Túi lộn ngược, chẳng có xu nào: 没零钱. Thêm lượt nữa.', 'Right! Pockets inside out, no coins: 没零钱. Once more.'), stands: [
        { hz: '没现金', under: thing('tpcash', .9), no: V('Ví rỗng: 没现金 đúng rồi.', 'An empty wallet: 没现金 is right.'), words: ['现金'] },
        { hz: '零花钱', under: thing('tppocket', .9), no: V('Mẹ đưa tiền cho con: 零花钱 đúng rồi.', 'Mum gives him coins: 零花钱 is right.'), words: ['零花钱'] },
        { hz: '酸奶', under: thing('tpchange', .9), lies: true, truth: '没零钱', words: ['酸奶', '零钱'] },
      ] },
      { said: V('Đúng! Mẹ cho con mỗi tuần: 零花钱. Lượt cuối.', 'Right! From Mum, every week: 零花钱. Last one.'), stands: [
        { hz: '葡萄', under: thing('tppocket', .9), lies: true, truth: '零花钱', words: ['葡萄', '零花钱'] },
        { hz: '没零钱', under: thing('tpchange', .9), no: V('Lộn túi mà không có xu: 没零钱 đúng rồi.', 'Pockets out, and no coins: 没零钱 is right.'), words: ['零钱'] },
        { hz: '没现金', under: thing('tpcash', .9), no: V('Không có tờ tiền nào trong ví: 没现金 đúng rồi.', 'Not a note in the wallet: 没现金 is right.'), words: ['现金'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '没零钱', under: thing('tpchange', .9), no: V('Hai túi quần trống trơn: 没零钱 đúng rồi.', 'Two empty pockets: 没零钱 is right.'), words: ['零钱'] },
        { hz: '很咸', under: thing('tpcash', .9), lies: true, truth: '没现金', words: ['咸', '现金'] },
        { hz: '零花钱', under: thing('tppocket', .9), no: V('Mấy đồng xu cho cậu bé: 零花钱 đúng rồi.', 'A few coins for the boy: 零花钱 is right.'), words: ['零花钱'] },
      ] },
    ],
  }), LATE),
  rv_s66c_hear1: yard(heard(BUYER, hearFour({
    row: FOUR_C, calls: CALLS_C, next: 'rv_s66c_ink1', name: () => BUYER, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Cô khách nói về tiền nong. Nghe rồi tới đúng hình!', 'The customer talks about money. Listen, and go to the right picture!'),
    after: V('Nghe tiếng xu cũng chẳng rõ bằng bạn!', 'As clear as the ring of a coin!'),
  })), LATE),
  rv_s66c_ink1: yard(mend({
    who: 'tripitaka', words: ['现金', '零钱', '零花钱'], trace: true, hide: true, next: 'rv_s66c_teach2',
    get only() { return { 金: PARTS.金, 零: PARTS.零, 花: PARTS.花 }; },
    holes: [
      { hz: '现金', at: 1, caption: V('tiền mặt', 'cash'), line: '现金' },
      { hz: '零钱', at: 0, caption: V('tiền lẻ', 'small change'), line: '零钱' },
      { hz: '零花钱', at: 1, caption: V('tiền tiêu vặt', 'pocket money'), line: '零花钱' },
    ],
    say: i => [V('Xu rơi làm xước biển quầy! “TIỀN MẶT”: chữ cuối, 金.', 'Falling coins have scratched the sign! “CASH”: the last character, 金.'), V('“TIỀN LẺ”: chữ đầu, 零.', '“Small CHANGE”: the first character, 零.'), V('“TIỀN TIÊU VẶT”: chữ giữa, 花.', '“POCKET MONEY”: the middle character, 花.')][i],
    after: V('Biển quầy sáng lại rồi. Giờ học cách trả tiền!', 'The sign shines again. Now learn how to pay!'),
  }), LATE),
  rv_s66c_teach2: yard(teach({
    who: 'tripitaka', next: 'rv_s66c_read',
    list: [
      { ch: '支', word: '支付', only: PARTS.支, say: V('十 ở trên. Viết 又 bàn tay ở dưới: 支, chi ra. 支 + 付: THANH TOÁN!', '十 is on top. Write 又, a hand, below: 支, to pay out. 支 + 付: to PAY!'), does: alone('tppaid') },
      { ch: '付', word: '付', only: PARTS.付, say: V('亻 người ở bên trái. Viết 寸 bàn tay: 付, đưa tận tay, TRẢ tiền!', '亻, a person, is on the left. Write 寸, a hand: 付, to hand it over, to PAY!'), does: alone('tppaying') },
      { ch: '值', word: '值', only: PARTS.值, say: V('亻 người ở bên trái. Viết 直 ngay thẳng: 值, ĐÁNG GIÁ!', '亻, a person, is on the left. Write 直, straight: 值, to be WORTH!'), does: alone('tpworth') },
    ],
    after: V('付 nói hằng ngày, 支付 hiện trên điện thoại. Còn 值 hay không là tùy bạn!', 'Say 付 every day, and read 支付 on a phone. But whether it is 值 is up to you!'),
  }), LATE),
  rv_s66c_read: yard(readTo({
    who: 'sandy', name: V('Tin nhắn của khách', 'The customers’ messages'), label: V('Đọc rồi tới đúng hình', 'Read and go there'), button: V('Đặt ở đây', 'Put it here'), words: ['支付', '付', '值'], row: PAYS, next: 'rv_s66c_hear2',
    say: V('Ba khách gửi ba tin nhắn. Đọc từng tin: nó đi với hình nào?', 'Three customers have sent messages. Read each one: which picture does it go with?'),
    after: V('Tin nào cũng có chỗ!', 'Every message has its place!'),
    notices: [
      { line: 'rv_s66_worth', words: ['值'], need: 'worth', meant: LINE_C.worth, said: V('Đúng: cái áo và ¥200 cân bằng! Tiếp theo.', 'Right: the shirt and ¥200 balance! Next.') },
      { line: 'rv_s66_paying', words: ['付'], need: 'paying', meant: LINE_C.paying, said: V('Đúng: đang hỏi ở máy tính tiền! Còn một.', 'Right: somebody asks at the till! One left.') },
      { line: 'rv_s66_paid', words: ['支付'], need: 'paid', meant: LINE_C.paid, said: V('', '') },
    ],
  }), LATE),
  rv_s66c_hear2: yard(heard(SELLER, hearFour({
    row: PAYS, calls: PAY_CALLS, next: 'rv_s66c_say', name: () => SELLER, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Bác bán hàng đọc lại tin nhắn. Nghe rồi tới đúng hình!', 'The seller reads the messages out. Listen, and go to the right picture!'),
    after: V('Bác giao luôn chìa khóa két cho bạn!', 'The seller hands you the key to the till!'),
  })), LATE),
  rv_s66c_say: yard(counted(() => { turnC = 0; }, errands(beside(askC), {
    who: 'wukong', words: ['我', '带', '现金', '能', '卡', '你', '可以', '用', '手机', '付', '钱', '这', '包', '茶叶', '值', '块'], whole: true, next: 'rv_s66c_ink2',
    after: V('Hàng người ngắn lại rồi. Viết nốt biển cho két tiền!', 'The queue is getting shorter. Finish the sign for the till!'), rounds: ASKS_C,
  })), LATE),
  rv_s66c_ink2: yard(mend({
    who: 'tripitaka', words: ['支付', '付', '值', '现金'], hide: true, next: 'rv_s66c_tills',
    get only() { return { 支: PARTS.支, 付: PARTS.付, 值: PARTS.值, 金: PARTS.金 }; },
    holes: [
      { hz: '支付', at: 0, caption: V('thanh toán', 'to pay'), line: '支付' },
      { hz: '付钱', at: 0, caption: V('trả tiền', 'pay money'), line: '付' },
      { hz: '不值', at: 1, caption: V('không đáng', 'not worth it'), line: '值' },
      { hz: '现金', at: 1, caption: V('tiền mặt', 'cash'), line: '现金' },
    ],
    say: i => [V('Viết biển từ trí nhớ! “THANH TOÁN”: chữ đầu, 支.', 'Write the sign from memory! “To PAY”, on a phone: the first character, 支.'), V('“TRẢ tiền”: chữ đầu, 付.', '“PAY money”: the first character, 付.'), V('“Không ĐÁNG”: chữ cuối, 值.', '“Not WORTH it”: the last character, 值.'), V('“TIỀN MẶT”: chữ cuối, 金.', '“CASH”: the last character, 金.')][i],
    after: V('Két mở rồi. Nghe khách trả tiền rồi trả lại cho đúng!', 'The till is open. Listen to how they pay, and give the right change!'),
  }), LATE),
  rv_s66c_tills: yard(heard(BUYER, filling(TILLS, PAID, {
    label: V('Nghe rồi trả lại đúng tiền', 'Listen and give the right change'), words: ['现金', '零钱', '付', '支付'], next: 'rv_s66c_worth', button: V('Trả lại thế này', 'This change'), slip: 'tpbasket',
    say: V('Bên trái là tiền khách trả, bên phải là tiền thừa trả lại. Nghe GIÁ trà và CÁCH trả!', 'On the left is what they pay, on the right is what they get back. Listen for the PRICE and for HOW they pay!'),
    oops: V('Khách lắc đầu, giỏ hàng lăn về trên bánh xe tí hon! Nghe lại nhé.', 'The customer shakes her head, and the basket rolls home on its tiny wheels! Listen again.'),
    after: V('Không thừa một xu, không thiếu một xu!', 'Not a coin too many, and not a coin too few!'),
  })), LATE),
  rv_s66c_worth: yard(worth, LATE),
  rv_s66c_pig: yard(readable(lies({
    words: ['现金', '零花钱', '支付', '值', '零钱'], next: 'rv_s66c_film',
    say: V('Lượt hai: Bát Giới kiểm két. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: Pigsy checks the till. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới cắn thử từng đồng xu. Một đồng kêu “soạt” như giấy!', 'Pigsy bites every coin to test it. One of them rustles like paper!'),
    rounds: [
      { line: lineOf('rv_s66_pocket'), honest: false, words: ['零花钱'], no: V('Đây là bữa trưa đã trả bằng điện thoại, đâu phải 零花钱 mẹ cho!', 'That is a lunch paid by phone, and no 零花钱 from Mum!'), scene: () => show('tppaid', 1.4, .1, .95) },
      { line: lineOf('rv_s66_worth'), honest: true, words: ['值'], no: V('Cái áo và ¥200 cân bằng: 值两百块钱 nói đúng!', 'The shirt and ¥200 balance: 值两百块钱 is true!'), scene: () => show('tpworth', 1.4, .1, .95) },
      { line: lineOf('rv_s66_paid'), honest: false, words: ['支付'], no: V('Ví rỗng thế kia, đã 支付 bữa trưa nào đâu!', 'An empty wallet, and no lunch that anybody has 支付!'), scene: () => show('tpcash', 1.4, .1, .95) },
      { line: lineOf('rv_s66_change'), honest: true, words: ['零钱'], no: V('Hai túi quần trống trơn: 没有零钱 nói đúng!', 'Two empty pockets: 没有零钱 is true!'), scene: () => show('tpchange', 1.4, .1, .95) },
    ],
  })), LATE),
  rv_s66c_film: yard(halves(tell({
    who: 'villager', name: () => SELLER, line: () => 'rv_s66_paper', next: 'rv_s66c_end', watch: ROOM,
    enter: () => { show('tpcoin', -2.7, -4, 1); seller(-.1, -2.6, { r: -.3, mood: 'wave' }); buyer(1.8, -2.5, { r: -.4 }); show('tpstall', 4.5, -4.6, .55); place(4.9, .7); sfx.good(); later(1.8, () => { spread.delete('tpcoin'); show('tpweigh', -2.7, -4, 1); burst(-2.7, 1.4, -3.6, 34, [0xf2c14e, 0xe0584a, 0xffffff]); }); },
    text: () => V('Đồng xu mềm như giấy, mở ra thành một tờ phiếu cân! “这不是钱，是一张票！” Giữa phiếu có một con sông.', 'The coin is as soft as paper, and it unfolds into the ticket of a scale! “这不是钱，是一张票！” A river runs down the middle of it.'),
  })), LATE),
  rv_s66c_end: yard({
    who: 'wukong', read: true, apart: true, next: 'rv_s67a_intro', watch: () => ROOM, card: () => wonCard(PRICE_C, g),
    buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('rv_s66a_intro') }],
    enter: () => { show('tpweigh', -2.8, -4, 1); seller(-.2, -2.7, { r: .2, mood: 'cheer' }); buyer(1.7, -2.6, { r: -.2, mood: 'cheer' }); if (bought()) show('tppacket', 4.4, -4.4, .6); place(4.9, .6); tomorrow(...PRICE_C); sfx.win(); later(.6, () => say(lineOf('rv_s66_twice'))); },
    say: V('Phiếu cân ghi: cùng một gói trà, mà sang bờ sông bên kia lại nặng gấp đôi! Hôm khác mình đi tìm cái cân ấy nhé!', 'The ticket says that the same packet weighed twice as much on one side of the river! Another day we’ll look for that scale!'),
  }, LATE),
};

for (const [steps, from] of [[ONE, 'rv_s66a_intro'], [TWO, 'rv_s66b_intro'], [THREE, 'rv_s66c_intro']] as const) onMeadow(steps, from, V('Hai giá cho một gói', 'Two prices for one packet'));
