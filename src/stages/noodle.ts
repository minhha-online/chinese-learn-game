// Noodles as long as the road (design/stage-24-plan.md): Stage 24, following Stage 23 in Land 2 (HSK 2).
// Chapter 24A asks for cloth and trousers by colour and number, until the noodle comes out of a trouser leg.
// Chapter 24B orders through the window of a restaurant: a dish by reading, a drink by ear, and an order that is changed.
// Chapter 24C follows an answer to the right pot, and ends with a covered bowl and a watch that runs backwards.
import { say, sfx } from '../audio';
import { lineOf } from '../content/content';
import type { Both } from '../game/types';
import { PARTS, wonCard } from '../play/cards';
import { WIDE } from '../play/craft';
import { fresh, poof } from '../play/feedback';
import { readable } from '../play/listen';
import { hour, onMeadow, place } from '../play/meadow/life';
import { tomorrow } from '../play/meadow/support';
import { later } from '../play/meadow/timers';
import { mend } from '../play/mend';
import { order as errands } from '../play/order';
import { V, g, me, q, solved, to, type Step, type Target } from '../play/play';
import { put, shine, show, thing } from '../play/props';
import { halves } from '../play/text';
import { clearCloth, type Guest, type Thing } from '../world/picnic';
import { clearProps, putBoard } from '../world/scene';
import { gaps, impostor, lies, teach } from './feast';
import { at, beside } from './lost';
import { tell } from './picnic';
import { END_VIEW, FROM, LONG, assign, fourByEar, one, type Call, type Place, type Row } from './rows';
import { TAILOR } from './shop';

/** The new words of the three chapters (20 HSK 2 entries). */
export const NOODLE_A = ['白色', '黑色', '红色', '绿色', '颜色', '商场', '裤子', '条'];
export const NOODLE_B = ['饭馆', '肉', '鱼', '红茶', '绿茶', '咖啡', '奶茶'];
export const NOODLE_C = ['还是', '面', '长', '花', '不错'];

const AN = V('An An', 'An'), COOK = V('Bác đầu bếp', 'The cook'), GUEST = V('Khách trong chợ', 'A customer');
/** In the street at lunchtime. */
const street = (s: Step): Step => { const { enter } = s; return at('noodle')(Object.assign(s, { enter: () => { hour(.55); enter?.(); } })); };
const it = (x: number, z: number, more: Partial<Guest> = {}): void => put('eater', x, z, { wears: 'new', ...more });
const an = (x: number, z: number, more: Partial<Guest> = {}): void => put('an', x, z, more);
const cook = (x: number, z: number, more: Partial<Guest> = {}): void => put('cook', x, z, more);
const tailor = (x: number, z: number, more: Partial<Guest> = {}): void => put('tailor', x, z, more);
const host = beside(() => it(-2.6, .4, { r: .4 }));
/** What an order brings: one thing beside whoever serves it. */
const brings = (what: Thing, who: 'tailor' | 'cook' | 'pigsy', right: boolean, size = 1): void => { clearCloth(); show(what, 1.3, .1, size); put(who, -1.7, .3, { r: .4, mood: right ? 'cheer' : 'sad' }); poof(right); };
/** The thing itself, behind the sheet. */
const see = (what: Thing, size = 1) => (): void => { clearCloth(); show(what, 0, -2, size); shine(); };

// ---- Chapter 24A: Follow that thread --------------------------------------------------------------------------------------------
const CLOTHS: Row = {
  black: one(0, 'swatchblack', V('Đây là vải đen, có trăng và sao.', 'This is the black cloth, with moon and stars.')),
  red: one(1, 'swatchred', V('Đây là vải đỏ, có trái tim.', 'This is the red cloth, with hearts.')),
  green: one(2, 'swatchgreen', V('Đây là vải xanh lá, có chiếc lá.', 'This is the green cloth, with leaves.')),
  white: one(3, 'swatchwhite', V('Đây là vải trắng, có bông tuyết.', 'This is the white cloth, with snowflakes.')),
};
const CLOTH_CALLS: Call[] = [
  { need: 'black', words: ['黑色'], short: 'nd_is_black', full: 'nd_is_black_full', meant: V('Bà thợ may nói 黑色的: cái màu ĐEN.', 'The tailor said 黑色的: the BLACK one.') },
  { need: 'red', words: ['红色'], short: 'nd_want_red', full: 'nd_want_red_full', meant: V('Bà thợ may nói 我要红色的: cái màu ĐỎ.', 'The tailor said 我要红色的: the RED one.') },
  { need: 'green', words: ['绿色'], short: 'nd_where_green', full: 'nd_where_green_full', meant: V('Bà thợ may hỏi 绿色的在哪儿: tìm cái màu XANH LÁ.', 'The tailor asked 绿色的在哪儿: she wants the GREEN one.') },
];
const cloth = (i: number, what: Thing, is: Both): Place => ({ x: FROM[i], put: () => show(what, FROM[i], .1, .9), is, button: V('Lấy tấm vải này', 'Take this cloth') });
const SHELF: Record<string, Place> = {
  green: cloth(0, 'swatchgreen', V('Đây là vải xanh lá, có chiếc lá.', 'This is the green cloth, with leaves.')),
  white: cloth(1, 'swatchwhite', V('Đây là vải trắng, có bông tuyết.', 'This is the white cloth, with snowflakes.')),
  black: cloth(2, 'swatchblack', V('Đây là vải đen, có trăng và sao.', 'This is the black cloth, with moon and stars.')),
  red: cloth(3, 'swatchred', V('Đây là vải đỏ, có trái tim.', 'This is the red cloth, with hearts.')),
};
const SHOPS: Row = {
  mall: one(0, 'mallfront', V('Đây là tòa nhà nhiều tầng cửa hàng.', 'This is a building with floors full of shops.')),
  mine: one(1, 'pantsmine', V('Đây là người vàng khoe chiếc quần của mình.', 'Here the golden one shows their own trousers.')),
  two: one(2, 'pantstwo', V('Đây là hai chiếc quần.', 'These are two pairs of trousers.')),
  all: one(3, 'palette', V('Đây là người đang hỏi, trước đủ các màu.', 'Here somebody asks a question, with every colour before them.')),
};
const SHOP_CALLS: Call[] = [
  { need: 'mine', words: ['裤子'], short: 'nd_my_pants', full: 'nd_my_pants_full', meant: V('Khách nói 我的裤子: QUẦN của tôi.', 'The customer said 我的裤子: MY TROUSERS.') },
  { need: 'mall', words: ['商场'], short: 'nd_go_mall', full: 'nd_go_mall_full', meant: V('Khách rủ 去商场吧: đi TRUNG TÂM THƯƠNG MẠI.', 'The customer said 去商场吧: off to the MALL.') },
  { need: 'all', words: ['颜色'], short: 'nd_what_colour', full: 'nd_what_colour_full', meant: V('Khách hỏi 什么颜色: MÀU gì? Mọi màu đều có.', 'The customer asked 什么颜色: which COLOUR? They are all there.') },
  { need: 'two', words: ['条', '裤子'], short: 'nd_two_pants', full: 'nd_two_pants_full', meant: V('Khách nói 两条裤子: HAI chiếc quần.', 'The customer said 两条裤子: TWO pairs of trousers.') },
];
// One mistake changes only its own part of the order: the number, the colour, or the thing.
const pantsAct = ([who, many, what]: string[], right: boolean): void => brings(who === '我不要' ? 'swatches' : what === '衣服' ? many === '两条' ? 'coats' : 'coatblue' : many === '两条' ? 'pantstwo' : 'pantsone', 'tailor', right, who === '我不要' ? .75 : 1.05);
const pantsGag = ([who, many, what]: string[]): Both => {
  const zh = `${who}${many}${what}`;
  if (who === '我不要') return V(`${zh}: 我不要 là KHÔNG lấy. Bà thợ may cất hết quần, chỉ còn mấy tấm vải!`, `${zh}: 我不要 is I do NOT want. The tailor puts everything away but the cloth!`);
  if (what === '衣服') return V(`${zh}: 衣服 là áo. Hai cái chân vẫn lạnh! Cần 裤子.`, `${zh}: 衣服 is a coat or shirt. Your legs are still cold! You need 裤子.`);
  return V(`${zh}: 一条 là MỘT chiếc. Hai người, mỗi người một ống quần! Cần 两条.`, `${zh}: 一条 is ONE pair. Two people, one leg each! You need 两条.`);
};
const HUE: Record<string, 'black' | 'white' | 'green' | 'red'> = { 黑色的: 'black', 白色的: 'white', 绿色的: 'green', 红色的: 'red' };
const hueAct = ([many, colour, what]: string[], right: boolean): void => brings(what === '面条儿' ? 'noodles' : what === '衣服' ? 'coatgreen' : right && colour === '绿色的' ? 'pantsfree' : `${many === '我要两条' ? 'pantstwo' : 'pantsone'}${HUE[colour]}`, 'tailor', right, 1.05);
/** need: the number and the colour that were wanted. */
const hueGag = (need: [string, string], more: Record<string, Both>) => ([many, colour, what]: string[]): Both => {
  const zh = `${many}${colour}${what}`, odd = more[what]; if (odd) return V(`${zh}: ${odd.vi}`, `${zh}: ${odd.en}`);
  const n = many !== need[0], c = colour !== need[1], vi = need[0] === '我要两条' ? 'HAI chiếc: 两条' : 'MỘT chiếc: 一条', en = need[0] === '我要两条' ? 'TWO pairs: 两条' : 'ONE pair: 一条';
  if (n && c) return V(`${zh}: sai cả số lẫn màu! Cần ${vi}, và màu là ${need[1]}.`, `${zh}: both the number and the colour are wrong! It takes ${en}, and the colour ${need[1]}.`);
  if (n) return V(`${zh}: màu đúng rồi, chỉ sai số. Cần ${vi}.`, `${zh}: the colour is right, only the number is wrong. It takes ${en}.`);
  return V(`${zh}: số đúng rồi, chỉ sai màu. Cần ${need[1]}.`, `${zh}: the number is right, only the colour is wrong. It takes ${need[1]}.`);
};

const ONE: Record<string, Step> = {
  qa_intro: street(halves(tell({
    who: 'villager', name: () => COOK, line: () => 'nd_my_noodle', next: 'qa_teach1', watch: LONG,
    enter: () => { fresh(); show('longnoodle', 0, -1.5, .8); show('swatches', .3, -4.2, .95); cook(-1.8, -2.5, { r: .4, mood: 'wave' }); an(1.7, -2.5, { r: -.4 }); it(2.9, -2.6, { r: -.4 }); place(4.8, .6); },
    text: () => V('Đến giờ ăn trưa, cả con phố tự trải ra! Bác đầu bếp kéo một sợi mì dài tới mức chạy xuyên qua chợ, và xe buýt tưởng đó là đường. Đầu sợi mì chui vào hàng vải mất rồi. Đi theo nó!', 'At lunchtime a whole street unrolls! A cook has pulled one noodle so long that it runs through the market, and the bus takes it for a road. Its end has slipped in among the cloth. Follow it!'),
  }))),
  qa_teach1: street(teach({
    who: 'sandy', next: 'qa_signs1',
    list: [
      { ch: '白', word: '白色', say: V('白 trắng + 色 màu: 白色, vải trắng có bông tuyết!', '白 white + 色 colour: 白色, the white cloth has snowflakes!'), does: see('swatchwhite') },
      { ch: '黑', word: '黑色', only: PARTS.黑, say: V('Khói bám đen trên bếp lửa 灬: 黑色, vải đen có trăng sao! Viết phần lửa.', 'Soot above a fire 灬: 黑色, the black cloth has moon and stars! Write the fire.'), does: see('swatchblack') },
      { ch: '红', word: '红色', say: V('纟 sợi tơ + 工: tơ nhuộm đỏ. 红色, vải đỏ có trái tim!', '纟 silk + 工: silk dyed red. 红色, the red cloth has hearts!'), does: see('swatchred') },
      { ch: '绿', word: '绿色', only: PARTS.绿, say: V('Lại sợi tơ 纟: 绿色, vải xanh lá có chiếc lá! Viết phần 录.', 'Silk 纟 again: 绿色, the green cloth has leaves! Write the 录 part.'), does: see('swatchgreen') },
    ],
    after: V('白色 trắng, 黑色 đen, 红色 đỏ, 绿色 xanh lá!', '白色 white, 黑色 black, 红色 red, 绿色 green!'),
  })),
  qa_signs1: street(impostor({
    who: 'sandy', words: ['白色', '黑色', '红色', '绿色'], next: 'qa_hear1',
    say: V('Sợi mì làm rơi mấy tấm nhãn vải. Một nhãn treo nhầm. Nhãn nào?', 'The noodle knocked the labels off the cloth. One hangs in the wrong place. Which one?'),
    after: V('Nhãn đúng hết! Bà thợ may có việc nhờ bạn.', 'All labels are right! The tailor needs you.'),
    rounds: [
      { said: V('Đúng! Vải có trái tim màu đỏ: 红色. Thêm lượt nữa.', 'Right! The cloth with hearts is red: 红色. Once more.'), stands: [
        { hz: '白色', under: thing('swatchwhite', .9), no: V('Vải trắng có bông tuyết: 白色 đúng rồi.', 'White cloth with snowflakes: 白色 is right.'), words: ['白色'] },
        { hz: '黑色', under: thing('swatchred', .9), lies: true, truth: '红色', words: ['黑色', '红色'] },
        { hz: '黑色', under: thing('swatchblack', .9), no: V('Vải đen có trăng sao: 黑色 đúng rồi.', 'Black cloth with moon and stars: 黑色 is right.'), words: ['黑色'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '红色', under: thing('swatchgreen', .9), lies: true, truth: '绿色', words: ['红色', '绿色'] },
        { hz: '白色', under: thing('swatchwhite', .9), no: V('Bông tuyết trên vải trắng: 白色 đúng rồi.', 'Snowflakes on white cloth: 白色 is right.'), words: ['白色'] },
        { hz: '红色', under: thing('swatchred', .9), no: V('Vải đỏ có trái tim: 红色 đúng rồi.', 'Red cloth with hearts: 红色 is right.'), words: ['红色'] },
      ] },
    ],
  })),
  qa_hear1: street(fourByEar({
    row: CLOTHS, calls: CLOTH_CALLS, next: 'qa_cloth', name: TAILOR, stand: () => tailor(0, -2.6, { mood: 'wave' }),
    label: V('Nghe bà thợ may', 'Listen to the tailor'), button: V('Hình này', 'This picture'), next1: V('Đúng rồi! Nghe bà nói tiếp.', 'Right! Listen to her again.'),
    say: V('Bà thợ may nói về màu nào? Nghe rồi đi tới đúng hình!', 'Which colour does the tailor talk about? Listen, and go to the right picture!'),
    after: V('Tai bạn nghe ra cả màu sắc!', 'You can hear colours!'),
  })),
  qa_cloth: street(assign({
    who: 'villager', name: V('Phiếu của khách', 'A customer’s note'), label: V('Đọc rồi lấy vải', 'Read and take the cloth'), words: ['白色', '红色', '绿色'], next: 'qa_ink1', spots: SHELF,
    say: V('Khách viết ra giấy. Đọc xem họ muốn màu nào, rồi tới tấm vải ấy.', 'The customers wrote it down. Read which colour they want, then go to that cloth.'),
    after: V('Ai cũng có vải ưng ý! Mà sợi mì vẫn chạy tiếp...', 'Everybody has the right cloth! And the noodle runs on...'),
    wishes: [
      { line: 'nd_like_white', words: ['白色'], need: 'white', meant: V('Phiếu viết 白色: màu TRẮNG.', 'The note says 白色: WHITE.'), win: () => put('mei', FROM[1], .9, { mood: 'cheer' }), said: V('Cô bé ôm tấm vải trắng. Phiếu tiếp theo!', 'The little girl hugs the white cloth. Next note!') },
      { line: 'nd_want_red', words: ['红色'], need: 'red', meant: V('Phiếu viết 红色的: cái màu ĐỎ.', 'The note says 红色的: the RED one.'), win: () => put('ma', FROM[3], .9, { mood: 'cheer' }), said: V('Cô hàng xóm lấy vải đỏ. Còn một phiếu!', 'The neighbour takes the red cloth. One note left!') },
      { line: 'nd_where_green', words: ['绿色'], need: 'green', meant: V('Phiếu hỏi 绿色的在哪儿: cái màu XANH LÁ ở đâu.', 'The note asks 绿色的在哪儿: where the GREEN one is.'), win: () => put('ba', FROM[0], .9, { mood: 'cheer' }), said: V('', '') },
    ],
  })),
  qa_ink1: street(mend({
    who: 'tripitaka', words: ['白色', '黑色', '红色', '绿色'], trace: true, hide: true, next: 'qa_teach2',
    get only() { return { 黑: PARTS.黑, 绿: PARTS.绿, ...gaps({ 白: [2, 3, 4], 色: [2, 3, 4, 5], 红: [3, 4, 5] }) }; },
    holes: [
      { hz: '白色', at: [0, 1], caption: V('màu trắng', 'white'), line: lineOf('nd_like_white') },
      { hz: '黑色', at: 0, caption: V('màu đen', 'black'), line: lineOf('nd_is_black') },
      { hz: '红色', at: 0, caption: V('màu đỏ', 'red'), line: lineOf('nd_want_red') },
      { hz: '绿色', at: 0, caption: V('màu xanh lá', 'green'), line: lineOf('nd_where_green') },
    ],
    say: i => [
      V('Nước mì làm nhòe nhãn vải! “Màu TRẮNG”: tô một lần, rồi tự viết cả hai chữ.', 'Noodle soup has washed the labels out! “WHITE”: trace it once, then write both characters yourself.'),
      V('“Màu ĐEN”: viết ngọn lửa ở dưới.', '“BLACK”: write the fire below.'),
      V('“Màu ĐỎ”: sợi tơ và chữ 工.', '“RED”: silk, and 工.'),
      V('“Màu XANH LÁ”: viết phần bên phải.', '“GREEN”: write the right side.'),
    ][i],
    after: V('Nhãn vải lại rõ ràng! Sợi mì chui vào tiệm quần kìa.', 'The labels can be read again! And there goes the noodle, into the trousers.'),
  })),
  qa_teach2: street(teach({
    who: 'tripitaka', next: 'qa_signs2',
    list: [
      { ch: '颜', word: '颜色', only: PARTS.颜, say: V('Trắng, đen, đỏ, xanh đều là 颜色, MÀU SẮC. Viết phần đầu người 页!', 'White, black, red, green: each is a 颜色, a COLOUR. Write the head 页!'), does: see('palette') },
      { ch: '商', word: '商场', only: PARTS.商, say: V('商 buôn bán + 场 khoảng rộng: 商场, TRUNG TÂM THƯƠNG MẠI! Viết cái miệng 口 rao hàng.', '商 trade + 场 a big place: 商场, a MALL! Write the mouth 口 that calls the customers.'), does: see('mallfront') },
      { ch: '裤', word: '裤子', only: PARTS.裤, say: V('衤 quần áo + 库 (âm kù): 裤子, cái QUẦN! Viết phần 车.', '衤 clothes + 库 for the sound kù: 裤子, TROUSERS! Write the 车 part.'), does: see('pantsmine') },
      { ch: '条', word: '条', say: V('Cái gì DÀI thì đếm bằng 条: 两条裤子, một con cá, một con đường!', 'Whatever is LONG is counted with 条: 两条裤子, and also a fish or a road!'), does: see('pantstwo') },
    ],
    after: V('颜色 màu sắc, 商场 trung tâm thương mại, 裤子 quần, 条 đếm đồ dài!', '颜色 a colour, 商场 a mall, 裤子 trousers, 条 counts long things!'),
  })),
  qa_signs2: street(impostor({
    who: 'sandy', words: ['颜色', '商场', '裤子', '条'], next: 'qa_hear2',
    say: V('Ba tấm biển trong tiệm. Đọc và đếm cho kỹ: biển nào sai?', 'Three signs in the shop. Read them, and count: which one is wrong?'),
    after: V('Đếm đúng, đọc đúng! Giờ nghe khách nói.', 'Well read and well counted! Now hear the customers.'),
    rounds: [
      { said: V('Đúng! Có hai chiếc quần: 两条. Thêm lượt nữa.', 'Right! There are two pairs: 两条. Once more.'), stands: [
        { hz: '商场', under: thing('mallfront', .85), no: V('Tòa nhà nhiều tầng cửa hàng: 商场 đúng rồi.', 'Floors full of shops: 商场 is right.'), words: ['商场'] },
        { hz: '一条', under: thing('pantstwo', .9), lies: true, truth: '两条', words: ['条'] },
        { hz: '裤子', under: thing('pantsmine', .9), no: V('Chiếc quần đang được khoe: 裤子 đúng rồi.', 'Somebody shows their trousers: 裤子 is right.'), words: ['裤子'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '颜色', under: thing('mallfront', .85), lies: true, truth: '商场', words: ['颜色', '商场'] },
        { hz: '颜色', under: thing('palette', .9), no: V('Đủ các màu, hỏi thích màu nào: 颜色 đúng rồi.', 'All the colours, and which one you like: 颜色 is right.'), words: ['颜色'] },
        { hz: '裤子', under: thing('pantsmine', .9), no: V('Chiếc quần của người vàng: 裤子 đúng rồi.', 'The trousers of the golden one: 裤子 is right.'), words: ['裤子'] },
      ] },
    ],
  })),
  qa_hear2: street(fourByEar({
    row: SHOPS, calls: SHOP_CALLS, next: 'qa_say', name: GUEST, stand: () => put('ba', 0, -2.6, { mood: 'wave' }),
    label: V('Nghe khách rồi chọn hình', 'Listen to the customer'), button: V('Hình này', 'This picture'), next1: V('Đúng rồi! Nghe khách nói tiếp.', 'Right! Listen to the customer again.'),
    say: V('Khách nói hay hỏi về cái gì? Đi tới đúng hình!', 'What does the customer talk or ask about? Go to the right picture!'),
    after: V('Nghe ra cả đồ lẫn số!', 'You heard the thing and the number!'),
  })),
  qa_say: street(errands(host, {
    who: 'wukong', words: ['条', '裤子', '黑色', '绿色'], whole: true, next: 'qa_ink2',
    after: V('Bà thợ may giũ chiếc quần xanh... và đầu sợi mì rơi ra khỏi ống quần!', 'The tailor shakes out the green trousers... and the end of the noodle drops from a trouser leg!'),
    rounds: [
      { slots: [['我要', '我不要'], ['两条', '一条'], ['裤子', '衣服']], want: ['我要', '两条', '裤子'], about: ['条', '条', '裤子'], line: lineOf('nd_two_pants'), does: pantsAct, gag: pantsGag, say: V('Một chiếc cho bạn, một chiếc cho An An. Nói: TÔI MUỐN HAI CHIẾC QUẦN!', 'One pair for you, one for An. Say: I WANT TWO PAIRS OF TROUSERS!'), said: V('Đúng rồi! Giờ vải cất đi, bạn tự nhớ màu nhé.', 'Right! Now the cloth is put away: remember the colours yourself.') },
      { slots: [['我要两条', '我要一条'], ['黑色的', '白色的'], ['裤子', '面条儿']], want: ['我要两条', '黑色的', '裤子'], about: ['条', '黑色', '裤子'], line: lineOf('nd_two_black'), does: hueAct, gag: hueGag(['我要两条', '黑色的'], { 面条儿: V('sợi mì thì bác đầu bếp đang tìm rồi! Bạn cần 裤子.', 'the cook is already looking for his noodle! You need 裤子.') }), say: V('Đổi màu: TÔI MUỐN HAI CHIẾC QUẦN MÀU ĐEN!', 'Another colour: I WANT TWO PAIRS OF BLACK TROUSERS!'), said: V('Hai chiếc đen! Mà chiếc xanh kia cứ động đậy...', 'Two black pairs! But the green one over there keeps wriggling...') },
      { slots: [['我要一条', '我要两条'], ['绿色的', '红色的'], ['裤子', '衣服']], want: ['我要一条', '绿色的', '裤子'], about: ['条', '绿色', '裤子'], line: lineOf('nd_one_green'), does: hueAct, gag: hueGag(['我要一条', '绿色的'], { 衣服: V('trong áo chẳng có sợi mì nào. Nó nằm trong ống quần: 裤子!', 'no noodle in a coat. It hides in a trouser leg: 裤子!') }), say: V('Có gì ngọ nguậy trong ống quần xanh! TÔI MUỐN MỘT CHIẾC QUẦN MÀU XANH LÁ!', 'Something moves inside the green trouser leg! I WANT ONE PAIR OF GREEN TROUSERS!') },
    ],
  })),
  qa_ink2: street(mend({
    who: 'tripitaka', words: ['颜色', '商场', '裤子', '条'], hide: true, next: 'qa_pig',
    get only() { return { 颜: PARTS.颜, 商: PARTS.商, 裤: PARTS.裤, ...gaps({ 场: [3, 4, 5], 条: [3, 4, 5, 6] }) }; },
    holes: [
      { hz: '什么颜色', at: 2, caption: V('màu gì', 'which colour'), line: lineOf('nd_what_colour') },
      { hz: '去商场', at: [1, 2], caption: V('đi trung tâm thương mại', 'go to the mall'), line: lineOf('nd_go_mall') },
      { hz: '我的裤子', at: 2, caption: V('quần của tôi', 'my trousers'), line: lineOf('nd_my_pants') },
      { hz: '两条', at: 1, caption: V('hai chiếc', 'two pairs'), line: lineOf('nd_two_pants') },
    ],
    say: i => [
      V('Viết từ trí nhớ cho sổ của bà thợ may! “MÀU gì”: viết phần đầu người 页.', 'From memory, for the tailor’s book! “Which COLOUR”: write the head 页.'),
      V('“Đi TRUNG TÂM THƯƠNG MẠI”: cái miệng 口, rồi chữ 场.', '“To the MALL”: the mouth 口, then 场.'),
      V('“QUẦN của tôi”: viết phần 车.', '“My TROUSERS”: write the 车 part.'),
      V('“Hai CHIẾC”: chữ đếm đồ dài.', '“Two PAIRS”: the word that counts long things.'),
    ][i],
    after: V('Sổ sách đâu vào đấy!', 'The book is in order!'),
  })),
  qa_pig: street(readable(lies({
    words: ['白色', '条', '裤子', '黑色'], next: 'qa_end',
    say: V('Bát Giới trông hàng giúp bà thợ may. Khớp hình = 对, không khớp = 不对!', 'Pigsy minds the tailor’s shop. It fits = 对, it does not = 不对!'),
    after: V('Bán hàng thế là xong! Bát Giới chỉ mải nhìn sợi mì.', 'Shop closed! Pigsy only had eyes for the noodle.'),
    rounds: [
      { line: lineOf('nd_is_two'), honest: false, words: ['条', '裤子'], no: V('Chỉ có MỘT chiếc: 一条, không phải 两条!', 'There is only ONE pair: 一条, not 两条!'), scene: () => show('pantsone', 1.4, .1, 1) },
      { line: lineOf('nd_is_white'), honest: true, words: ['白色'], no: V('Vải trắng có bông tuyết: 白色 là thật!', 'White cloth with snowflakes: 白色 is true!'), scene: () => show('swatchwhite', 1.4, .1, 1) },
      { line: lineOf('nd_is_two'), honest: true, words: ['条', '裤子'], no: V('Đếm lại nhé, đúng hai chiếc: 两条裤子 là thật!', 'Count again, there are two: 两条裤子 is true!'), scene: () => show('pantstwo', 1.4, .1, 1) },
      { line: lineOf('nd_is_black'), honest: false, words: ['黑色'], no: V('Vải có chiếc lá là vải xanh: 绿色, không phải 黑色!', 'The cloth with leaves is green: 绿色, not 黑色!'), scene: () => show('swatchgreen', 1.4, .1, 1) },
    ],
  }))),
  qa_end: street({
    who: 'wukong', read: true, apart: true, next: 'qb_intro', watch: () => END_VIEW, card: () => wonCard(NOODLE_A, g),
    enter: () => { show('noodleend', .1, -1.9, 1); show('pantsonegreen', .1, -3.7, 1); cook(-1.7, -2.5, { r: .4, mood: 'cheer' }); tailor(1.6, -2.6, { r: -.4, mood: 'cheer' }); an(2.9, -2.4, { r: -.4, mood: 'cheer' }); place(4.8, .4); tomorrow(...NOODLE_A); sfx.win(); },
    say: V('Sợi mì thoát khỏi hàng vải rồi! Nghỉ ở làng, hay lần theo nó tới ô cửa quán ăn?', 'The noodle is free of the cloth! Rest in the village, or follow it to the restaurant window?'),
  }),
};

// ---- Chapter 24B: Lunch through a moving window ----------------------------------------------------------------------------------
const DISHES: Row = {
  noodleshop: one(0, 'noodleshop', V('Đây là quán có bát và đũa trên mái.', 'This is the house with a bowl and chopsticks on its roof.')),
  nomeat: one(1, 'nomeat', V('Ở đây người vàng đẩy đĩa thịt ra.', 'Here the golden one pushes the meat away.')),
  fish: one(2, 'fish', V('Đây là đĩa cá.', 'This is a plate of fish.')),
  rice: one(3, 'rice', V('Đây là bát cơm.', 'This is a bowl of rice.')),
};
const DISH_CALLS: Call[] = [
  { need: 'nomeat', words: ['肉'], short: 'nd_no_meat', full: 'nd_no_meat', meant: V('Khách nói 我不吃肉: KHÔNG ăn THỊT.', 'The customer said 我不吃肉: NO MEAT.') },
  { need: 'noodleshop', words: ['饭馆'], short: 'nd_where_eatery', full: 'nd_where_eatery_full', meant: V('Khách hỏi 饭馆在哪里: QUÁN ĂN ở đâu?', 'The customer asked 饭馆在哪里: where is the RESTAURANT?') },
  { need: 'fish', words: ['鱼'], short: 'nd_want_fish', full: 'nd_want_fish_full', meant: V('Khách nói 我想吃鱼: muốn ăn CÁ.', 'The customer said 我想吃鱼: they want FISH.') },
];
const DRINKS: Row = {
  coffee: one(0, 'coffee', V('Đây là cà phê, có mấy hạt cà phê bên cạnh.', 'This is coffee, with coffee beans beside it.')),
  red: one(1, 'redtea', V('Đây là hồng trà, tách trắng có túi trà đỏ.', 'This is black tea, in a white cup with a red tea tag.')),
  milk: one(2, 'milktea', V('Đây là trà sữa, cốc cao có ống hút.', 'This is milk tea, a tall cup with a straw.')),
  green: one(3, 'greentea', V('Đây là trà xanh, có lá trà ở trên.', 'This is green tea, with leaves on top.')),
};
const DRINK_CALLS: Call[] = [
  { need: 'red', words: ['红茶'], short: 'nd_drink_red', full: 'nd_drink_red_full', meant: V('Khách muốn 红茶: HỒNG TRÀ.', 'The customer wants 红茶: BLACK TEA.') },
  { need: 'milk', words: ['奶茶'], short: 'nd_like_milktea', full: 'nd_like_milktea_full', meant: V('Khách thích 奶茶: sữa và trà trong MỘT cốc.', 'The customer likes 奶茶: milk and tea in ONE cup.') },
  { need: 'coffee', words: ['咖啡'], short: 'nd_want_coffee', full: 'nd_want_coffee_full', meant: V('Khách muốn 咖啡: CÀ PHÊ.', 'The customer wants 咖啡: COFFEE.') },
  { need: 'green', words: ['绿茶'], short: 'nd_drink_green', full: 'nd_drink_green_full', meant: V('Khách mời 绿茶: TRÀ XANH.', 'The customer offers 绿茶: GREEN TEA.') },
];
const tray = (i: number, what: Thing, is: Both): Place => ({ x: FROM[i], put: () => show(what, FROM[i], .1, .92), is, button: V('Đưa khay này', 'Serve this tray') });
const TRAYS: Record<string, Place> = {
  fishcoffee: tray(0, 'trayfishcoffee', V('Khay này có cá và cà phê.', 'This tray has fish and coffee.')),
  meatgreen: tray(1, 'traymeatgreen', V('Khay này có thịt và trà xanh.', 'This tray has meat and green tea.')),
  fishgreen: tray(2, 'trayfishgreen', V('Khay này có cá và trà xanh.', 'This tray has fish and green tea.')),
  meatmilk: tray(3, 'traymeatmilk', V('Khay này có thịt và trà sữa.', 'This tray has meat and milk tea.')),
};
const eatAct = ([, eat, what]: string[], right: boolean): void => brings(right ? 'nomeat' : what === '鱼' ? 'fish' : eat === '不吃' ? 'nomeat' : 'meat', 'cook', right, 1.05);
const eatGag = ([who, eat, what]: string[]): Both => {
  const zh = `${who}${eat}${what}`;
  if (who === '你') return V(`${zh}: 你 là “bạn”. Bác đầu bếp gãi đầu: “Tôi có ăn đâu?” Nói về mình thì 我.`, `${zh}: 你 is “you”. The cook scratches his head: “Who, me?” For yourself it is 我.`);
  if (what === '鱼') return V(`${zh}: 鱼 là cá, mà bạn chẳng nói gì về thịt. Cần 肉!`, `${zh}: 鱼 is fish, and you said nothing about meat. It takes 肉!`);
  return V(`${zh}: 想吃 là MUỐN ăn. Một núi thịt bay qua cửa sổ! Cần 不吃.`, `${zh}: 想吃 is you WANT it. A mountain of meat flies through the window! It takes 不吃.`);
};
const teaAct = ([want, , what]: string[], right: boolean): void => brings(want === '我不想' ? 'hatchshut' : what === '红茶' ? 'redtea' : 'greentea', 'cook', right, want === '我不想' ? .75 : 1.05);
const teaGag = ([want, how, what]: string[]): Both => {
  const zh = `${want}${how}${what}`;
  if (want === '我不想') return V(`${zh}: 我不想 là KHÔNG muốn. Bác đầu bếp kéo cửa xuống!`, `${zh}: 我不想 is I do NOT want to. Down comes the shutter!`);
  if (how === '吃') return V(`${zh}: 吃 là ăn. Bác đầu bếp đưa trà kèm dao nĩa! Uống thì 喝.`, `${zh}: 吃 is to eat. The cook serves tea with a knife and fork! For drinking it is 喝.`);
  return V(`${zh}: 绿茶 là trà xanh, có lá. Hồng trà là 红茶.`, `${zh}: 绿茶 is green tea, with leaves. Black tea is 红茶.`);
};
const milkAct = ([like, what]: string[], right: boolean): void => brings(what === '奶茶' ? like === '我喜欢' ? 'milktea' : 'hatchshut' : 'milkandtea', 'pigsy', right, what === '奶茶' && like !== '我喜欢' ? .75 : 1.05);
const milkGag = ([like, what]: string[]): Both => {
  const zh = `${like}${what}`;
  if (what === '牛奶和茶') return like === '我喜欢'
    ? V(`${zh}: Bát Giới bê ra một cốc sữa VÀ một ấm trà riêng! Chung một cốc thì gọi 奶茶.`, `${zh}: Pigsy brings a glass of milk AND a separate pot of tea! Both in one cup is 奶茶.`)
    : V(`${zh}: không thích sữa, cũng chẳng thích trà. Bát Giới tự uống hết cả hai!`, `${zh}: no milk, and no tea either. Pigsy drinks up both himself!`);
  return V(`${zh}: 不喜欢 là KHÔNG thích. Cốc trà sữa quay về bếp, cửa sổ đóng lại!`, `${zh}: 不喜欢 is NOT liking it. Back goes the milk tea, and the window shuts!`);
};

const TWO: Record<string, Step> = {
  qb_intro: street(halves(tell({
    who: 'villager', name: () => AN, line: () => 'nd_where_eatery', next: 'qb_teach1', watch: LONG,
    enter: () => { fresh(); show('hatch', -.2, -4.6, 1.15); show('noodleend', .2, -1.9, .9); cook(-1.8, -2.6, { r: .4, mood: 'wave' }); an(1.7, -2.5, { r: -.4, mood: 'wave' }); it(2.9, -2.6, { r: -.4 }); place(4.8, .6); },
    text: () => V('Sợi mì dẫn thẳng tới ô cửa của quán ăn. Hàng tuần nay, bác đầu bếp chỉ kịp hét hai chữ đầu là xe buýt đã chạy mất. Hôm nay xe dừng hẳn lại. Không ai phải vội!', 'The noodle leads straight to a restaurant window. For weeks the cook could only shout two words before the bus was gone. Today the bus stands still. Nobody has to hurry!'),
  }))),
  qb_teach1: street(teach({
    who: 'sandy', next: 'qb_signs1',
    list: [
      { ch: '馆', word: '饭馆', only: PARTS.馆, say: V('饭 cơm + 馆 nhà tiếp khách: 饭馆, QUÁN ĂN! Viết phần 官.', '饭 meals + 馆 a house for guests: 饭馆, a RESTAURANT! Write the 官 part.'), does: see('noodleshop') },
      { ch: '肉', word: '肉', say: V('Miếng thịt với những thớ ở trong: 肉, THỊT!', 'A cut of meat with the lines inside: 肉, MEAT!'), does: see('meat', 1.1) },
      { ch: '鱼', word: '鱼', say: V('Đầu nhọn, thân có vảy: 鱼, con CÁ!', 'A pointed head and a body with scales: 鱼, a FISH!'), does: see('fish', 1.1) },
    ],
    after: V('饭馆 quán ăn, 肉 thịt, 鱼 cá!', '饭馆 a restaurant, 肉 meat, 鱼 fish!'),
  })),
  qb_signs1: street(impostor({
    who: 'sandy', words: ['饭馆', '肉', '鱼'], next: 'qb_hear1',
    say: V('Hơi nước làm bay mấy tấm thực đơn. Tấm nào dán nhầm?', 'The steam blew the menu cards about. Which one is in the wrong place?'),
    after: V('Thực đơn chuẩn rồi! Khách bắt đầu nói.', 'The menu is right! And the customers begin to talk.'),
    rounds: [
      { said: V('Đúng! Có vây có đuôi: 鱼. Thêm lượt nữa.', 'Right! It has fins and a tail: 鱼. Once more.'), stands: [
        { hz: '饭馆', under: thing('noodleshop', .85), no: V('Nhà có bát đũa trên mái: 饭馆 đúng rồi.', 'A house with a bowl and chopsticks: 饭馆 is right.'), words: ['饭馆'] },
        { hz: '肉', under: thing('meat', 1), no: V('Miếng thịt có xương: 肉 đúng rồi.', 'Meat on the bone: 肉 is right.'), words: ['肉'] },
        { hz: '肉', under: thing('fish', 1), lies: true, truth: '鱼', words: ['肉', '鱼'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '鱼', under: thing('meat', 1), lies: true, truth: '肉', words: ['鱼', '肉'] },
        { hz: '饭馆', under: thing('noodleshop', .85), no: V('Quán có đèn lồng, bát đũa: 饭馆 đúng rồi.', 'Lanterns, a bowl and chopsticks: 饭馆 is right.'), words: ['饭馆'] },
        { hz: '鱼', under: thing('fish', 1), no: V('Con cá trên đĩa: 鱼 đúng rồi.', 'A fish on a plate: 鱼 is right.'), words: ['鱼'] },
      ] },
    ],
  })),
  qb_hear1: street(fourByEar({
    row: DISHES, calls: DISH_CALLS, next: 'qb_ink1', name: GUEST, stand: () => put('ma', 0, -2.6, { mood: 'wave' }),
    label: V('Nghe khách rồi chọn hình', 'Listen to the customer'), button: V('Hình này', 'This picture'), next1: V('Đúng rồi! Nghe khách nói tiếp.', 'Right! Listen to the customer again.'),
    say: V('Khách hỏi đường, từ chối, hay gọi món? Đi tới đúng hình!', 'Is the customer asking the way, saying no, or ordering? Go to the right picture!'),
    after: V('Ăn gì, không ăn gì, bạn nghe ra hết!', 'What they eat and what they don’t: you heard it all!'),
  })),
  qb_ink1: street(mend({
    who: 'tripitaka', words: ['饭馆', '肉', '鱼'], trace: true, hide: true, next: 'qb_teach2',
    get only() { return { 馆: PARTS.馆, ...gaps({ 肉: [2, 3, 4, 5], 鱼: [3, 4, 5, 6, 7], 饭: [3, 4, 5, 6] }) }; },
    holes: [
      { hz: '饭馆', at: [0, 1], caption: V('quán ăn', 'restaurant'), line: lineOf('nd_where_eatery') },
      { hz: '不吃肉', at: 2, caption: V('không ăn thịt', 'no meat'), line: lineOf('nd_no_meat') },
      { hz: '想吃鱼', at: 2, caption: V('muốn ăn cá', 'would like fish'), line: lineOf('nd_want_fish') },
    ],
    say: i => [
      V('Biển “QUÁN ĂN” ám khói rồi! Tô một lần, rồi tự viết.', 'Smoke has covered the “RESTAURANT” sign! Trace it once, then write it yourself.'),
      V('“Không ăn THỊT”: miếng thịt có thớ.', '“No MEAT”: a cut with lines inside.'),
      V('“Muốn ăn CÁ”: đầu, thân, rồi đuôi.', '“Would like FISH”: head, body, then tail.'),
    ][i],
    after: V('Biển sáng bóng! Giờ tới đồ uống.', 'A shining sign! Now for the drinks.'),
  })),
  qb_teach2: street(teach({
    who: 'tripitaka', next: 'qb_signs2',
    list: [
      { ch: '茶', word: '红茶', say: V('红 đỏ + 茶 trà: 红茶, HỒNG TRÀ. Tách trắng, túi trà đỏ!', '红 red + 茶 tea: 红茶, which English calls BLACK TEA. A white cup with a red tag!'), does: see('redtea', 1.1) },
      { ch: '绿', word: '绿茶', only: PARTS.绿, say: V('绿 xanh + 茶 trà: 绿茶, TRÀ XANH, có lá ở trên!', '绿 green + 茶 tea: 绿茶, GREEN TEA, with leaves on top!'), does: see('greentea', 1.1) },
      { ch: '咖', word: '咖啡', say: V('Hai chữ đều có 口 miệng, còn 加 và 非 cho biết âm: 咖啡, CÀ PHÊ!', 'Both have a mouth 口, with 加 and 非 for the sound: 咖啡, COFFEE!'), does: see('coffee', 1.1) },
      { ch: '奶', word: '奶茶', say: V('奶 sữa + 茶 trà trong MỘT cốc: 奶茶, TRÀ SỮA!', '奶 milk + 茶 tea in ONE cup: 奶茶, MILK TEA!'), does: see('milktea', 1.1) },
    ],
    after: V('红茶 hồng trà, 绿茶 trà xanh, 咖啡 cà phê, 奶茶 trà sữa!', '红茶 black tea, 绿茶 green tea, 咖啡 coffee, 奶茶 milk tea!'),
  })),
  qb_signs2: street(impostor({
    who: 'sandy', words: ['红茶', '绿茶', '咖啡', '奶茶'], next: 'qb_hear2',
    say: V('Nhãn cốc bị hơi nóng làm bong. Cốc nào mang nhầm nhãn?', 'The steam loosened the labels on the cups. Which cup has the wrong one?'),
    after: V('Nhãn đúng cả! Giờ nghe khách gọi đồ uống.', 'All labels are right! Now hear what they want to drink.'),
    rounds: [
      { said: V('Đúng! Lá trà nổi ở trên: 绿茶. Thêm lượt nữa.', 'Right! Leaves float on top: 绿茶. Once more.'), stands: [
        { hz: '红茶', under: thing('greentea', 1), lies: true, truth: '绿茶', words: ['红茶', '绿茶'] },
        { hz: '咖啡', under: thing('coffee', 1), no: V('Cốc đậm, có hạt cà phê: 咖啡 đúng rồi.', 'A dark mug and coffee beans: 咖啡 is right.'), words: ['咖啡'] },
        { hz: '红茶', under: thing('redtea', 1), no: V('Tách trắng có túi trà đỏ: 红茶 đúng rồi.', 'A white cup with a red tag: 红茶 is right.'), words: ['红茶'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '奶茶', under: thing('milktea', 1), no: V('Cốc cao có ống hút: 奶茶 đúng rồi.', 'A tall cup with a straw: 奶茶 is right.'), words: ['奶茶'] },
        { hz: '绿茶', under: thing('greentea', 1), no: V('Trà có lá xanh: 绿茶 đúng rồi.', 'Tea with green leaves: 绿茶 is right.'), words: ['绿茶'] },
        { hz: '奶茶', under: thing('coffee', 1), lies: true, truth: '咖啡', words: ['奶茶', '咖啡'] },
      ] },
    ],
  })),
  qb_hear2: street(fourByEar({
    row: DRINKS, calls: DRINK_CALLS, next: 'qb_say', name: GUEST, stand: () => put('jie', 0, -2.6, { mood: 'wave' }),
    label: V('Nghe rồi chọn đồ uống', 'Listen and choose the drink'), button: V('Cốc này', 'This cup'), next1: V('Đúng cốc rồi! Nghe tiếp nhé.', 'The right cup! Listen again.'),
    say: V('Nghe cả câu: khách nói tới đồ uống nào? Xe không chạy đâu, cứ từ từ!', 'Hear the whole sentence: which drink is it? The bus is waiting, take your time!'),
    after: V('Bốn cốc, không cốc nào nhầm!', 'Four cups, and not one mistake!'),
  })),
  qb_say: street(errands(host, {
    who: 'wukong', words: ['肉', '红茶', '奶茶'], whole: true, next: 'qb_ink2',
    after: V('Bát Giới bưng ra đúng MỘT cốc trà sữa. Lần đầu tiên!', 'Pigsy brings exactly ONE cup of milk tea. For the first time ever!'),
    rounds: [
      { slots: [['我', '你'], ['不吃', '想吃'], ['肉', '鱼']], want: ['我', '不吃', '肉'], about: ['肉', '肉', '肉'], line: lineOf('nd_no_meat'), does: eatAct, gag: eatGag, say: V('Bác đầu bếp sắp múc một núi thịt. Nói: TÔI KHÔNG ĂN THỊT!', 'The cook is about to serve a mountain of meat. Say: I DO NOT EAT MEAT!'), said: V('Đĩa thịt được cất đi. Giờ gọi đồ uống.', 'The meat goes away. Now order a drink.') },
      { slots: [['我想', '我不想'], ['喝', '吃'], ['红茶', '绿茶']], want: ['我想', '喝', '红茶'], about: ['红茶', '红茶', '红茶'], line: lineOf('nd_drink_red'), does: teaAct, gag: teaGag, say: V('Nói: TÔI MUỐN UỐNG HỒNG TRÀ!', 'Say: I WOULD LIKE TO DRINK BLACK TEA!'), said: V('Hồng trà nóng hổi! Còn An An thì thích trà sữa.', 'Hot black tea! And An would like milk tea.') },
      { slots: [['我喜欢', '我不喜欢'], ['奶茶', '牛奶和茶']], want: ['我喜欢', '奶茶'], about: ['奶茶', '奶茶'], line: lineOf('nd_like_milktea'), does: milkAct, gag: milkGag, say: V('Lần này Bát Giới bưng. Nói hộ An An: TÔI THÍCH TRÀ SỮA!', 'Pigsy is the waiter now. Say it for An: I LIKE MILK TEA!') },
    ],
  })),
  qb_ink2: street(mend({
    who: 'tripitaka', words: ['红茶', '绿茶', '咖啡', '奶茶'], hide: true, next: 'qb_tray',
    get only() { return { 绿: PARTS.绿, 啡: PARTS.啡, ...gaps({ 红: [3, 4, 5], 茶: [5, 6, 7, 8], 咖: [3, 4, 5, 6, 7], 奶: [3, 4] }) }; },
    holes: [
      { hz: '喝红茶', at: [1, 2], caption: V('uống hồng trà', 'drink black tea'), line: lineOf('nd_drink_red') },
      { hz: '喝绿茶', at: 1, caption: V('uống trà xanh', 'drink green tea'), line: lineOf('nd_drink_green') },
      { hz: '要咖啡', at: [1, 2], caption: V('muốn cà phê', 'want coffee'), line: lineOf('nd_want_coffee') },
      { hz: '喜欢奶茶', at: 2, caption: V('thích trà sữa', 'like milk tea'), line: lineOf('nd_like_milktea') },
    ],
    say: i => [
      V('Ghi phiếu gọi món từ trí nhớ! “Uống HỒNG TRÀ”: cả hai chữ.', 'Write the order slips from memory! “Drink BLACK TEA”: both characters.'),
      V('“Uống TRÀ XANH”: phần bên phải của 绿.', '“Drink GREEN TEA”: the right side of 绿.'),
      V('“Muốn CÀ PHÊ”: hai chữ có miệng 口.', '“Want COFFEE”: two characters with a mouth 口.'),
      V('“Thích TRÀ SỮA”: chữ sữa.', '“Like MILK TEA”: the character for milk.'),
    ][i],
    after: V('Phiếu nào cũng đọc được! Giờ bưng khay ra.', 'Every slip can be read! Now serve the trays.'),
  })),
  qb_tray: street(assign({
    who: 'villager', name: V('Phiếu gọi món', 'The order slip'), label: V('Đọc rồi đưa đúng khay', 'Read and serve the tray'), words: ['肉', '鱼', '绿茶', '咖啡', '奶茶'], next: 'qb_pig', spots: TRAYS,
    // The window shuts after the first order, and only then does the customer change it.
    stand: r => { show(r ? 'hatchshut' : 'hatch', 0, -4.4, 1); cook(0, -2.9, { mood: r ? undefined : 'wave' }); },
    say: V('Đọc cả món ăn lẫn đồ uống, rồi tới đúng khay.', 'Read both the dish and the drink, then go to the right tray.'),
    after: V('Khách đổi ý mà vẫn có đúng khay của mình!', 'The customer changed their mind and still got the right tray!'),
    wishes: [
      { line: 'nd_fish_green', words: ['肉', '鱼', '绿茶'], need: 'fishgreen', meant: V('Phiếu viết 不吃肉, 要鱼和绿茶: CÁ và TRÀ XANH.', 'The slip says 不吃肉, 要鱼和绿茶: FISH and GREEN TEA.'), win: () => put('ma', FROM[2], .95, { mood: 'cheer' }), said: V('Đúng khay! Cửa sổ vừa đóng thì... khách đổi ý!', 'The right tray! The window has just shut when... the customer thinks again!') },
      { line: 'nd_change_coffee', words: ['绿茶', '咖啡'], need: 'fishcoffee', meant: V('Khách chỉ đổi đồ uống: 不要绿茶, 要咖啡. Món cá vẫn giữ.', 'Only the drink has changed: 不要绿茶, 要咖啡. The fish stays.'), win: () => put('ma', FROM[0], .95, { mood: 'cheer' }), said: V('Đổi xong! Khách tiếp theo.', 'Changed! Next customer.') },
      { line: 'nd_meat_milktea', words: ['肉', '奶茶'], need: 'meatmilk', meant: V('Phiếu viết 肉和奶茶: THỊT và TRÀ SỮA.', 'The slip says 肉和奶茶: MEAT and MILK TEA.'), win: () => put('ba', FROM[3], .95, { mood: 'cheer' }), said: V('', '') },
    ],
  })),
  qb_pig: street(readable(lies({
    words: ['鱼', '咖啡', '奶茶'], next: 'qb_out',
    say: V('Bát Giới nếm thử từng món rồi gọi tên. Khớp hình = 对, không khớp = 不对!', 'Pigsy tastes everything and names it. It fits = 对, it does not = 不对!'),
    after: V('Nếm xong thì chẳng còn gì trên đĩa...', 'When he has tasted it all, the plates are empty...'),
    rounds: [
      { line: lineOf('nd_is_fish'), honest: true, words: ['鱼'], no: V('Con cá nằm trên đĩa: 鱼 là thật!', 'A fish on a plate: 鱼 is true!'), scene: () => show('fish', 1.4, .1, 1.1) },
      { line: lineOf('nd_is_milktea'), honest: false, words: ['奶茶'], no: V('Tách trắng có túi trà đỏ: đó là 红茶, không có sữa!', 'A white cup with a red tag: that is 红茶, without milk!'), scene: () => show('redtea', 1.4, .1, 1.1) },
      { line: lineOf('nd_is_coffee'), honest: false, words: ['咖啡'], no: V('Cốc cao có ống hút: đó là 奶茶, không phải 咖啡!', 'A tall cup with a straw: that is 奶茶, not 咖啡!'), scene: () => show('milktea', 1.4, .1, 1.1) },
      { line: lineOf('nd_is_coffee'), honest: true, words: ['咖啡'], no: V('Cốc đậm, có hạt cà phê: 咖啡 là thật!', 'A dark mug with coffee beans: 咖啡 is true!'), scene: () => show('coffee', 1.4, .1, 1.1) },
    ],
  }))),
  qb_out: street(halves(tell({
    who: 'villager', name: () => AN, line: () => 'nd_thanks_tea', next: 'qb_end', watch: LONG,
    enter: () => { show('hatch', -.2, -4.6, 1.15); show('milktea', .1, -2.2, .9); cook(-1.8, -2.6, { r: .4, mood: 'cheer' }); an(1.7, -2.5, { r: -.4, mood: 'cheer' }); it(2.9, -2.6, { r: -.4 }); place(4.8, .6); },
    text: () => V('Bác đầu bếp chuyền đồ uống qua cửa sổ. Lần đầu tiên có người ở lại đủ lâu để nói cảm ơn!', 'The cook passes the drinks through the window. For the first time somebody stays long enough to say thank you!'),
  }))),
  qb_end: street({
    who: 'wukong', read: true, apart: true, next: 'qc_intro', watch: () => END_VIEW, card: () => wonCard(NOODLE_B, g),
    enter: () => { show('hatch', -.2, -4.6, 1.15); show('coffee', -.5, -2.1, .85); show('milktea', .7, -2.1, .85); cook(-1.8, -2.6, { r: .4, mood: 'cheer' }); an(1.8, -2.5, { r: -.4, mood: 'cheer' }); it(2.9, -2.5, { r: -.4 }); place(4.8, .4); tomorrow(...NOODLE_B); sfx.win(); },
    say: V('Đồ uống ra đủ cả rồi! Nghỉ ở làng, hay ở lại nghe trọn câu hỏi của bác đầu bếp?', 'Every drink is served! Rest in the village, or stay and hear the cook’s whole question at last?'),
  }),
};

// ---- Chapter 24C: One long bowl --------------------------------------------------------------------------------------------------
/** The cook's own question. Every answer is right, and 面条儿 is as good as 面. */
const TASTE: { id: string; hz: string; line: string; what: Thing; back: Both }[] = [
  { id: 'noodles', hz: '面', line: 'nd_want_noodles', what: 'noodles', back: V('Mì đây! Bác đầu bếp múc từ nồi mì.', 'Noodles it is! The cook fills your bowl from the noodle pot.') },
  { id: 'long', hz: '面条儿', line: 'nd_pick_miantiao', what: 'noodles', back: V('面条儿 hay 面 đều là mì! Bác múc từ nồi mì.', '面条儿 or 面, both are noodles! The cook fills your bowl from the noodle pot.') },
  { id: 'rice', hz: '米饭', line: 'nd_pick_rice', what: 'rice', back: V('Cơm đây! Bác đầu bếp xới từ nồi cơm.', 'Rice it is! The cook fills your bowl from the rice pot.') },
];
let taste = TASTE[0];
const POTS: Row = {
  noodles: one(0, 'noodles', V('Đây là bát mì.', 'This is a bowl of noodles.'), 1),
  meat: one(1, 'meat', V('Đây là đĩa thịt.', 'This is a plate of meat.'), 1),
  rice: one(2, 'rice', V('Đây là bát cơm.', 'This is a bowl of rice.'), 1),
  fish: one(3, 'fish', V('Đây là đĩa cá.', 'This is a plate of fish.'), 1),
};
const POT_CALLS: Call[] = [
  { need: 'rice', words: ['还是'], short: 'nd_ask_rice', full: 'nd_ask_rice', meant: V('Hỏi 面还是米饭, khách đáp 我要米饭: CƠM.', 'Asked 面还是米饭, the customer said 我要米饭: RICE.') },
  { need: 'noodles', words: ['面', '还是'], short: 'nd_ask_noodles', full: 'nd_ask_noodles', meant: V('Hỏi 面还是米饭, khách đáp 我要面: MÌ.', 'Asked 面还是米饭, the customer said 我要面: NOODLES.') },
  { need: 'noodles', words: ['面'], short: 'nd_want_noodles', full: 'nd_want_noodles_full', meant: V('Khách nói 我想吃面: muốn ăn MÌ.', 'The customer said 我想吃面: they want NOODLES.') },
];
const VIEWS: Row = {
  flower: one(0, 'flowertable', V('Đây là chiếc bàn có lọ hoa.', 'This is a table with a flower.')),
  or: one(1, 'teaorwater', V('Đây là trà và nước, với dấu hỏi ở giữa.', 'This is tea and water, with a question mark between them.')),
  good: one(2, 'goodeatery', V('Đây là người vàng khen một quán ăn.', 'Here the golden one praises a restaurant.')),
  road: one(3, 'endlessroad', V('Đây là con đường chạy xa tít.', 'This is a road that runs far, far away.')),
};
const VIEW_CALLS: Call[] = [
  { need: 'or', words: ['还是'], short: 'nd_tea_or_water', full: 'nd_tea_or_water', meant: V('Câu hỏi là 茶还是水: trà HAY nước?', 'The question was 茶还是水: tea OR water?') },
  { need: 'road', words: ['长'], short: 'nd_long_road', full: 'nd_long_road', meant: V('Câu nói là 这条路很长: đường rất DÀI.', 'They said 这条路很长: the road is very LONG.') },
  { need: 'good', words: ['不错'], short: 'nd_not_bad', full: 'nd_not_bad', meant: V('Câu nói là 这家饭馆不错: quán này KHÁ LẮM.', 'They said 这家饭馆不错: this restaurant is PRETTY GOOD.') },
  { need: 'flower', words: ['花'], short: 'nd_flower', full: 'nd_flower_full', meant: V('Câu nói là 桌子上有花: trên bàn có HOA.', 'They said 桌子上有花: there are FLOWERS on the table.') },
];
const bowlAt = (i: number, what: Thing, is: Both): Place => ({ x: FROM[i], put: () => show(what, FROM[i], .1, 1), is, button: V('Bưng bát này', 'Serve this bowl') });
const BOWLS: Record<string, Place> = {
  shortred: bowlAt(0, 'bowlshortred', V('Mì ở đây nằm gọn trong bát, không dài; hoa đỏ.', 'These noodles stay in the bowl, they are not long; the flower is red.')),
  longwhite: bowlAt(1, 'bowllongwhite', V('Mì dài, hoa trắng.', 'Long noodles, a white flower.')),
  ricered: bowlAt(2, 'ricered', V('Đây là cơm, hoa đỏ.', 'This is rice, with a red flower.')),
  longred: bowlAt(3, 'bowllongred', V('Mì dài, hoa đỏ.', 'Long noodles, a red flower.')),
};
const orAct = ([what, or, rest]: string[], right: boolean): void => brings(right ? 'eitheror' : what === '您要花' ? 'flowertable' : rest === '花' ? 'bowlshortred' : or === '和' ? 'ricered' : 'eitheror', 'cook', right, 1.1);
const orGag = ([what, or, rest]: string[]): Both => {
  const zh = `${what}${or}${rest}`;
  if (what === '您要花' && rest === '花') return V(`${zh}: hoa rồi lại hoa? Khách tới ăn trưa cơ mà!`, `${zh}: flowers and flowers? The customer came for lunch!`);
  if (what === '您要花') return V(`${zh}: 花 là hoa. Khách nhai thử một cánh hoa... Mì là 面!`, `${zh}: 花 is a flower. The customer tries a petal... Noodles are 面!`);
  if (rest === '花') return V(`${zh}: 花 là hoa, đâu ai ăn thay cơm! Cần 米饭.`, `${zh}: 花 is a flower, nobody eats that for lunch! It takes 米饭.`);
  return V(`${zh}: 和 là VÀ. Thế là mang ra cả hai! Muốn cho khách CHỌN thì dùng 还是.`, `${zh}: 和 is AND, so out come both! To let them CHOOSE, use 还是.`);
};
const vaseAct = ([where, what]: string[], right: boolean): void => { clearCloth(); show(what === '有书' ? 'booktable' : 'flowertable', 1.3, .1, 1.1); if (where === '桌子下') show('undertable', 3.4, -.8, .9); cook(-1.7, .3, { r: .4, mood: right ? 'cheer' : 'sad' }); poof(right); };
const vaseGag = ([where, what]: string[]): Both => {
  const zh = `${where}${what}`;
  if (where === '桌子下' && what === '有书') return V(`${zh}: dưới gầm bàn có sách? Cả chỗ lẫn đồ đều sai! Cần 桌子上 và 花.`, `${zh}: a book under the table? Both the place and the thing are wrong! It takes 桌子上 and 花.`);
  if (what === '有书') return V(`${zh}: 书 là sách. Khách đọc luôn, quên cả ăn! Cần 花.`, `${zh}: 书 is a book. The customer starts to read and forgets to eat! It takes 花.`);
  return V(`${zh}: 桌子下 là DƯỚI bàn. Bát Giới bò đi tìm hoa! Cần 桌子上.`, `${zh}: 桌子下 is UNDER the table. Pigsy crawls about looking for flowers! It takes 桌子上.`);
};
const praiseAct = ([where, how]: string[], right: boolean): void => brings(how === '很长' ? 'endlessroad' : where === '这家商场' ? 'mallfront' : 'goodeatery', 'cook', right, 1);
const praiseGag = ([where, how]: string[]): Both => {
  const zh = `${where}${how}`;
  if (where === '这家商场' && how === '很长') return V(`${zh}: trung tâm thương mại dài lắm? Bác đầu bếp chẳng hiểu gì cả!`, `${zh}: the mall is very long? The cook has no idea what you mean!`);
  if (how === '很长') return V(`${zh}: 很长 là rất DÀI. Bác lấy thước ra đo cái quán! Khen thì nói 不错.`, `${zh}: 很长 is very LONG. The cook gets a ruler to measure his house! To praise it, say 不错.`);
  return V(`${zh}: 商场 là trung tâm thương mại. Bác đầu bếp tủi thân! Quán ăn là 饭馆.`, `${zh}: 商场 is the mall. The cook is hurt! A restaurant is 饭馆.`);
};

const THREE: Record<string, Step> = {
  qc_intro: street(halves(tell({
    who: 'villager', name: () => COOK, line: () => 'nd_noodle_or_rice', next: 'qc_teach1', watch: LONG,
    enter: () => { fresh(); show('hatch', -.2, -4.6, 1.15); show('eitheror', .1, -2.3, .85); cook(-1.8, -2.5, { r: .4, mood: 'wave' }); an(1.9, -2.5, { r: -.4 }); it(3, -2.5, { r: -.4 }); place(4.8, .6); },
    text: () => V('Bao tuần nay người ta chỉ nghe thấy 您要... rồi xe chạy mất. Hôm nay bác đầu bếp nói được trọn câu. Bác đợi câu trả lời của bạn!', 'For weeks people only heard 您要... and the bus was gone. Today the cook gets to the end of his question. And he waits for your answer!'),
  }))),
  qc_teach1: street(teach({
    who: 'sandy', next: 'qc_pick',
    list: [
      { ch: '面', word: '面', only: PARTS.面, say: V('面 bạn đã gặp trong 上面. Ở quán ăn, 面 là MÌ!', 'You met 面 in 上面. In a restaurant, 面 is NOODLES!'), does: see('noodles', 1.1) },
      { ch: '还', word: '还是', say: V('Cái này HAY cái kia? Đặt 还是 ở giữa: 面还是米饭?', 'This one OR that one? Put 还是 between them: 面还是米饭?'), does: see('eitheror', 1.1) },
    ],
    after: V('面 mì, 还是 hay là. Giờ trả lời bác đầu bếp nào!', '面 noodles, 还是 or. Now give the cook your answer!'),
  })),
  qc_pick: street({
    who: 'villager', name: () => q.done ? V('Bạn', 'You') : COOK, line: lineOf('nd_noodle_or_rice'), talk: true, max: 3, apart: true, next: 'qc_reply', at: () => me, watch: () => ({ ...WIDE, y: 2.1, d: 12.6, pitch: .2, tall: { y: 1.4, d: 21.5 } }),
    enter: () => {
      cook(-4.9, .2, { r: .4, mood: 'wave' }); an(4.9, .2, { r: -.4 }); place(0, 5); q.look = 0; TASTE.forEach((m, i) => putBoard(i, { hz: m.hz }, (i - 1) * 3.1, -.4, (i - 1) * 3.1, 9)); later(.6, () => say(lineOf('nd_noodle_or_rice')));
      q.note = { text: V('Bác đầu bếp hỏi BẠN: mì hay cơm? Thích gì nói nấy. Câu nào cũng đúng.', 'The cook asks YOU: noodles or rice? Say what you like. Every answer is right.'), x: me.x, z: me.z, reach: 99 };
    },
    go: () => TASTE.map((m, i): Target => ({ x: (i - 1) * 3.1, z: .7, reach: 1.25, y: 3.8, id: m.id, button: V('Tôi muốn món này', 'This is what I want'), act: () => { taste = m; clearCloth(); clearProps(); show(m.what, 0, .2, 1.2); cook(-1.9, .2, { r: .4, mood: 'cheer' }); an(1.9, .2, { r: -.4, mood: 'cheer' }); solved(lineOf(m.line)); } })),
    get after() { return taste.back; },
  }),
  qc_reply: street(fourByEar({
    row: POTS, calls: POT_CALLS, next: 'qc_ink1', name: GUEST, stand: () => put('ma', 0, -2.6, { mood: 'wave' }),
    label: V('Nghe câu trả lời', 'Listen to the answer'), button: V('Món này', 'This dish'), next1: V('Đúng món rồi! Khách tiếp theo.', 'The right dish! Next customer.'),
    say: V('Khách nhắc lại câu hỏi rồi trả lời. Họ CHỌN món nào?', 'The customer repeats the question and then answers. Which dish do they CHOOSE?'),
    after: V('Nghe tới cuối câu mới biết: giỏi lắm!', 'You have to listen to the very end: well done!'),
  })),
  qc_ink1: street(mend({
    who: 'tripitaka', words: ['还是', '面'], trace: true, hide: true, next: 'qc_teach2',
    get only() { return { 面: PARTS.面, ...gaps({ 还: [3, 4, 5, 6], 是: [4, 5, 6, 7, 8] }) }; },
    holes: [
      { hz: '想吃面', at: 2, caption: V('muốn ăn mì', 'would like noodles'), line: lineOf('nd_want_noodles') },
      { hz: '茶还是水', at: [1, 2], caption: V('trà hay nước', 'tea or water'), line: lineOf('nd_tea_or_water') },
    ],
    say: i => [
      V('Bảng ngoài cửa phai chữ MÌ. Tô một lần, rồi tự viết!', 'The board outside has lost its NOODLES. Trace it once, then write it yourself!'),
      V('“Trà HAY LÀ nước”: viết cả hai chữ.', '“Tea OR water”: write both characters.'),
    ][i],
    after: V('Bảng rõ rồi! Giờ chuẩn bị bát mì đặc biệt.', 'The board is clear! Now for one very special bowl.'),
  })),
  qc_teach2: street(teach({
    who: 'tripitaka', next: 'qc_signs',
    list: [
      { ch: '长', word: '长', say: V('Ngày xưa là hình mái tóc bay: 长, DÀI! Con đường, sợi mì, chiếc quần đều có thể 长.', 'Once a picture of flowing hair: 长, LONG! A road, a noodle or trousers can be 长.'), does: see('endlessroad') },
      { ch: '花', word: '花', say: V('艹 cỏ cây + 化 (cho biết âm): 花, bông HOA!', '艹 plants + 化 for the sound: 花, a FLOWER!'), does: see('flowertable', 1.1) },
      { ch: '错', word: '不错', only: PARTS.错, say: V('错 là sai. 不错, không sai tí nào: KHÁ LẮM! Viết phần 昔.', '错 is wrong. 不错, nothing wrong with it: PRETTY GOOD! Write the 昔 part.'), does: see('goodeatery') },
    ],
    after: V('长 dài, 花 hoa, 不错 khá lắm!', '长 long, 花 a flower, 不错 pretty good!'),
  })),
  qc_signs: street(impostor({
    who: 'sandy', words: ['面', '长', '花', '还是', '不错'], next: 'qc_hear',
    say: V('Bác đầu bếp dán giấy nhớ khắp bếp, một tờ dán nhầm. Tờ nào?', 'The cook sticks notes all over his kitchen, and one is in the wrong place. Which one?'),
    after: V('Bếp gọn gàng rồi! Nghe mọi người nói chuyện nào.', 'A tidy kitchen! Now hear what people are saying.'),
    rounds: [
      { said: V('Đúng! Trong lọ là bông hoa: 花. Thêm lượt nữa.', 'Right! In the vase there is a flower: 花. Once more.'), stands: [
        { hz: '长', under: thing('endlessroad', .9), no: V('Con đường chạy xa tít: 长 đúng rồi.', 'A road that runs far away: 长 is right.'), words: ['长'] },
        { hz: '面', under: thing('noodles', 1), no: V('Bát mì có đũa: 面 đúng rồi.', 'A bowl of noodles with chopsticks: 面 is right.'), words: ['面'] },
        { hz: '面', under: thing('flowertable', 1), lies: true, truth: '花', words: ['面', '花'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '还是', under: thing('goodeatery', .85), lies: true, truth: '不错', words: ['还是', '不错'] },
        { hz: '花', under: thing('flowertable', 1), no: V('Bông hoa trong lọ: 花 đúng rồi.', 'A flower in a vase: 花 is right.'), words: ['花'] },
        { hz: '还是', under: thing('eitheror', .85), no: V('Hai món và dấu hỏi, chọn một: 还是 đúng rồi.', 'Two dishes and a question mark, choose one: 还是 is right.'), words: ['还是'] },
      ] },
    ],
  })),
  qc_hear: street(fourByEar({
    row: VIEWS, calls: VIEW_CALLS, next: 'qc_say', name: AN, stand: () => {},
    label: V('Nghe An An kể', 'Listen to An'), button: V('Hình này', 'This picture'), next1: V('Đúng rồi! Nghe tiếp nhé.', 'Right! Listen again.'),
    say: V('Hỏi, tả hay khen? Nghe An An rồi đi tới đúng hình!', 'A question, a description or praise? Listen to An, and go to the right picture!'),
    after: V('An An nói gì bạn cũng hiểu!', 'You understand everything An says!'),
  })),
  qc_say: street(errands(host, {
    who: 'wukong', words: ['还是', '面', '花', '不错', '饭馆'], whole: true, next: 'qc_ink2',
    after: V('Bác đầu bếp đỏ mặt vì được khen. Bác lấy chiếc bát đẹp nhất ra!', 'The cook blushes at the praise. He takes out his finest bowl!'),
    rounds: [
      { slots: [['您要面', '您要花'], ['还是', '和'], ['米饭', '花']], want: ['您要面', '还是', '米饭'], about: ['面', '还是', '花'], line: lineOf('nd_noodle_or_rice'), does: orAct, gag: orGag, say: V('Đổi vai: giờ BẠN là đầu bếp! Hỏi khách: BÁC MUỐN MÌ HAY CƠM?', 'Now YOU are the cook! Ask the customer: WOULD YOU LIKE NOODLES OR RICE?'), said: V('Khách gật gù chọn món! Giờ bày bàn cho đẹp.', 'The customer nods and chooses! Now make the table pretty.') },
      { slots: [['桌子上', '桌子下'], ['有花', '有书']], want: ['桌子上', '有花'], about: ['花', '花'], line: lineOf('nd_flower'), does: vaseAct, gag: vaseGag, say: V('Khoe với khách: TRÊN BÀN CÓ HOA!', 'Show the customer: THERE ARE FLOWERS ON THE TABLE!'), said: V('Đẹp quá! Còn thiếu một lời khen cho bác đầu bếp.', 'Lovely! Only a word of praise for the cook is missing.') },
      { slots: [['这家饭馆', '这家商场'], ['不错', '很长']], want: ['这家饭馆', '不错'], about: ['饭馆', '不错'], line: lineOf('nd_not_bad'), does: praiseAct, gag: praiseGag, say: V('Khen bác đầu bếp: QUÁN ĂN NÀY KHÁ LẮM!', 'Praise the cook: THIS RESTAURANT IS PRETTY GOOD!') },
    ],
  })),
  qc_ink2: street(mend({
    who: 'tripitaka', words: ['长', '花', '不错'], hide: true, next: 'qc_bowl',
    get only() { return { 错: PARTS.错, ...gaps({ 长: [2, 3], 花: [3, 4, 5, 6] }) }; },
    holes: [
      { hz: '很长', at: 1, caption: V('rất dài', 'very long'), line: lineOf('nd_noodle_long') },
      { hz: '有花', at: 1, caption: V('có hoa', 'there are flowers'), line: lineOf('nd_flower') },
      { hz: '不错', at: [0, 1], caption: V('khá lắm', 'pretty good'), line: lineOf('nd_not_bad') },
    ],
    say: i => [
      V('Phiếu gọi món dài thật dài! Viết từ trí nhớ: “rất DÀI”.', 'What a long order slip! From memory: “very LONG”.'),
      V('“Có HOA”: cỏ cây 艹 ở trên.', '“There are FLOWERS”: plants 艹 on top.'),
      V('“KHÁ LẮM”: 不, rồi phần 昔 của 错.', '“PRETTY GOOD”: 不, then the 昔 of 错.'),
    ][i],
    after: V('Phiếu viết xong rồi! Bưng bát ra thôi.', 'The slip is written! Time to serve the bowl.'),
  })),
  qc_bowl: street(assign({
    who: 'villager', name: V('Phiếu dài thật dài', 'The very long slip'), label: V('Đọc rồi bưng đúng bát', 'Read and serve the bowl'), words: ['长', '面', '花'], next: 'qc_pig', spots: BOWLS,
    say: V('Đọc phiếu: mì hay cơm, dài hay không, hoa màu gì? Rồi tới đúng bát.', 'Read the slip: noodles or rice, long or not, which flower? Then go to the right bowl.'),
    after: V('Bát nào cũng tới đúng người!', 'Every bowl has found its guest!'),
    wishes: [
      { line: 'nd_long_and_red', words: ['长', '面', '花'], need: 'longred', meant: V('Phiếu viết 长的面 và 红色的花: mì DÀI, hoa ĐỎ.', 'The slip says 长的面 and 红色的花: LONG noodles, a RED flower.'), win: () => put('ma', FROM[3], 1.35, { mood: 'cheer' }), said: V('Mì dài, hoa đỏ! Tới bát của An An.', 'Long noodles, a red flower! Now An’s bowl.') },
      { line: 'nd_white_flower', words: ['花'], need: 'longwhite', meant: V('Phiếu viết 白色的花: hoa TRẮNG.', 'The slip says 白色的花: a WHITE flower.'), win: () => an(FROM[1], 1.35, { mood: 'cheer' }), said: V('An An có hoa trắng! Còn một phiếu.', 'An has her white flower! One slip left.') },
      { line: 'nd_pick_rice', words: ['面'], need: 'ricered', meant: V('Phiếu viết 米饭: CƠM, không phải mì.', 'The slip says 米饭: RICE, not noodles.'), win: () => put('ba', FROM[2], 1.35, { mood: 'cheer' }), said: V('', '') },
    ],
  })),
  qc_pig: street(readable(lies({
    words: ['长', '面', '花'], next: 'qc_taste',
    say: V('Bát Giới bưng món và tả lại. Khớp hình = 对, không khớp = 不对!', 'Pigsy serves and tells what he carries. It fits = 对, it does not = 不对!'),
    after: V('Còn lại đúng một bát, dài nhất, đẹp nhất...', 'Only one bowl is left, the longest and the finest...'),
    rounds: [
      { line: lineOf('nd_noodle_long'), honest: true, words: ['面', '长'], no: V('Sợi mì chảy từ bát xuống tận đất: 很长 là thật!', 'The noodle runs from the bowl down to the ground: 很长 is true!'), scene: () => show('longbowl', 1.4, .1, 1.05) },
      { line: lineOf('nd_red_flower'), honest: false, words: ['花'], no: V('Có hoa thật, nhưng là hoa TRẮNG: 白色, không phải 红色!', 'There is a flower, but it is WHITE: 白色, not 红色!'), scene: () => show('flowerwhite', 1.4, .1, 1.05) },
      { line: lineOf('nd_noodle_long'), honest: false, words: ['面', '长'], no: V('Mì bị cắt vụn hết rồi, có 长 đâu!', 'These noodles are chopped to bits, they are not 长!'), scene: () => show('shortbowl', 1.4, .1, 1.05) },
      { line: lineOf('nd_red_flower'), honest: true, words: ['花'], no: V('Trên bàn có hoa, và hoa màu đỏ: thật mà!', 'There is a flower on the table, and it is red: true!'), scene: () => show('flowertable', 1.4, .1, 1.05) },
    ],
  }))),
  qc_taste: street(halves(tell({
    who: 'villager', name: () => COOK, line: () => 'nd_taste', next: 'qc_watch', watch: LONG,
    enter: () => { show('bowbowl', .1, -2.3, 1.05); cook(-1.8, -2.5, { r: .4, mood: 'cheer' }); an(1.9, -2.5, { r: -.4 }); it(3, -2.5, { r: -.4 }); place(4.8, .6); },
    text: () => V('Bác đầu bếp nếm một miếng, gật đầu, rồi thắt sợi mì dài nhất đời mình thành một chiếc nơ. Bát này không bán. Nó dành cho bác tài đầu tiên!', 'The cook tastes it, nods, and ties the longest noodle of his life into a bow. This bowl is not for sale. It is for the first driver!'),
  }))),
  qc_watch: street(halves(tell({
    who: 'villager', name: () => AN, line: () => 'nd_wait_watch', next: 'qc_end', watch: LONG,
    enter: () => { show('coveredbowl', -.4, -2.3, 1); show('watch', .75, -1.8, .95); cook(-1.9, -2.5, { r: .4 }); an(1.9, -2.4, { r: -.6, mood: 'wave' }); it(3, -2.5, { r: -.4 }); place(4.8, .6); },
    text: () => V('Bác đậy nắp bát lại. An An vừa ôm bát lên thì đồng hồ tuột khỏi cổ tay! Nó lăn đi, lăn mãi, và hai cái kim đang chạy NGƯỢC...', 'He puts a lid on the bowl. An lifts it, and her watch slips off her wrist! Away it rolls, and its hands are running BACKWARDS...'),
  }))),
  qc_end: street({
    who: 'wukong', read: true, apart: true, next: 'ma_intro', watch: () => END_VIEW, card: () => wonCard(NOODLE_C, g),
    buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('qa_intro') }],
    enter: () => { show('coveredbowl', -.4, -2.3, 1); show('watch', .75, -1.8, .95); cook(-1.9, -2.5, { r: .4, mood: 'cheer' }); an(1.9, -2.4, { r: -.4 }); it(3, -2.5, { r: -.4 }); place(4.8, .4); tomorrow(...NOODLE_C); sfx.win(); },
    say: V('Bát mì đã đậy nắp, còn chiếc đồng hồ thì lăn vào hiệu thuốc bên cạnh. Nghỉ ở làng rồi đi tìm nó nhé!', 'The bowl is covered, but the watch has rolled into the pharmacy next door. Rest in the village, then go and find it!'),
  }),
};

for (const [steps, from] of [[ONE, 'qa_intro'], [TWO, 'qb_intro'], [THREE, 'qc_intro']] as const) onMeadow(steps, from, V('Sợi mì xuyên phố', 'Noodles as long as the road'));
