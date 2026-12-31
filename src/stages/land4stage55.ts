// A Village Under a Dot (design/stage-55-plan.md): Stage 55, the second of Land 4 (HSK 4).
// Chapter 55A lays a see-through atlas over the well and pins down both of Xiaoman's homes. Chapter 55B reads a page that somebody keeps turning, and walks from downtown to the suburbs.
// Chapter 55C counts the kilometres down until the big dot is small enough to show what lies under it: a bus stop, and the last bus.
import { say, sfx } from '../audio';
import { lineOf } from '../content/content';
import { PARTS, wonCard } from '../play/cards';
import { mend } from '../play/mend';
import { order as errands, type Errand } from '../play/order';
import { V, g, to, type Step } from '../play/play';
import { clearCloth, type Guest, type Thing } from '../world/picnic';
import { fresh, impostor, lies, poof, show, teach } from './feast';
import { counted, one, readTo, told } from './journey';
import { finishing, type Scene } from './land3stage39';
import { filling, type Spot, type Told } from './land3stage47';
import { at, beside, readable } from './lost';
import { itsName } from './name';
import { hour, later, onMeadow, place, put, tell, tomorrow } from './picnic';
import { halves } from './school';
import { ROOM, shine, thing } from './shop';
import { hearFour, type Call, type Row } from './stop';

/** The new words of the three chapters (20 HSK 4 entries). */
export const ATLAS_A = ['城', '村', '家乡', '农村', '老家', '北部', '南部'];
export const ATLAS_B = ['东部', '西部', '区', '市区', '郊区', '街道', '对面'];
export const ATLAS_C = ['周围', '眼前', '左右', '距离', '公里', '大约'];

const AN = V('An', 'An'), XIAO = V('Tiểu Mãn', 'Xiaoman');

/** On the square by the well, in the morning light or at another hour. */
const yard = (s: Step, when = .3): Step => { const { enter } = s; return at('portrait')(Object.assign(s, { enter: () => { hour(when); enter?.(); } })); };
/** Xiaoman is the one who is heard. */
const calling = (s: Step): Step => Object.assign(s, { name: () => XIAO });
const an = (x: number, z: number, more: Partial<Guest> = {}): void => put('an', x, z, more);
/** Xiaoman's paper likeness, which An has cut out: she speaks through it. */
const xiao = (x: number, z: number, more: Partial<Guest> = {}): void => put('likeness', x, z, more);
/** Shows one thing alone while a character is taught. */
const alone = (what: Thing, size = 1.05) => (): void => { clearCloth(); show(what, 0, -2, size); shine(); };
/** What a chapter's orders do: An is glad when it is right, and Pigsy gets it wrong. */
const acts = (turn: () => number, good: readonly Thing[], bad: Thing) => (right: boolean): void => {
  clearCloth(); if (right) an(-1.6, .3, { r: .4, mood: 'cheer' }); else put('pigsy', -1.5, .3, { r: .3, mood: 'angry' });
  show(right ? good[turn()] : bad, 1.2, 0, .9); poof(right);
};
/** An empty page stands among the things to listen for: nobody speaks of it. */
const spare = (i: number): Row[string] => one(i, 'vlblank', 'Đây là trang bản đồ còn trống. Không ai nhắc tới nó.', 'This page of the atlas is empty. Nobody spoke of it.', .9);

// ---- Chapter 55A: Two homes --------------------------------------------------------------------------------------------------------------
const FOUR_A: Row = {
  fest: one(0, 'vlfest', 'Đèn lồng đỏ, pháo hoa, có người xách quà về nhà: 回家乡.', 'Red lanterns, fireworks, and somebody on the way home with presents: 回家乡.', .9),
  city: one(1, 'vlcity', 'Tường thành xưa có cổng, du khách đứng chụp ảnh: 古城.', 'An old wall with a gate, and visitors with a camera: 古城.', .9),
  spare: spare(2),
  village: one(3, 'vlvillage', 'Ba mái nhà nép bên nhau, hai ông bà đứng trước cửa: 小村子.', 'Three roofs close together, and two old people at the door: 小村子.', .9),
};
const LINE_A = {
  city: V('这座古城有很多游客: THÀNH cổ này có nhiều du khách.', '这座古城有很多游客: this ancient CITY has many tourists.'), village: V('住在一个小村子里: sống trong một ngôi LÀNG nhỏ.', '住在一个小村子里: they live in a small VILLAGE.'),
  fest: V('春节的时候我一定回家乡: Tết nhất định về QUÊ HƯƠNG.', '春节的时候我一定回家乡: at the Spring Festival I will surely go back to my HOMETOWN.'), farm: V('我爷爷奶奶住在农村: ông bà sống ở NÔNG THÔN.', '我爷爷奶奶住在农村: my grandparents live in the COUNTRYSIDE.'),
  train: V('坐高铁回老家: đi tàu cao tốc về QUÊ NHÀ.', '坐高铁回老家: take the fast train back to one’s HOMETOWN.'), north: V('北部冬天很冷: MIỀN BẮC mùa đông rất lạnh.', '北部冬天很冷: winter is very cold in the NORTH.'), south: V('南部的天气很暖和: thời tiết MIỀN NAM rất ấm.', '南部的天气很暖和: the weather in the SOUTH is very warm.'),
};
const CALLS_A: Call[] = [
  { need: 'village', words: ['村'], short: 'rv_s55_village', full: 'rv_s55_village_not', meant: LINE_A.village },
  { need: 'fest', words: ['家乡'], short: 'rv_s55_fest', full: 'rv_s55_fest_not', meant: LINE_A.fest },
  { need: 'city', words: ['城'], short: 'rv_s55_city', full: 'rv_s55_city_not', meant: LINE_A.city },
];
const LANDS: Row = {
  south: one(0, 'vlsouth', 'Bản đồ tô đỏ phía dưới, bên cây dừa đầy nắng: 南部.', 'A map that is red at the bottom, a palm tree and the sun: 南部.', .9),
  farm: one(1, 'vlfarm', 'Luống rau xanh, nhà kho, ông đội nón cầm cuốc: 农村.', 'Green rows, a barn, and an old man with a hoe: 农村.', .9),
  north: one(2, 'vlnorth', 'Bản đồ tô đỏ phía trên, bên người tuyết: 北部.', 'A map that is red at the top, a snowman, and falling snow: 北部.', .9),
  train: one(3, 'vltrain', 'Tàu cao tốc chạy tới ngôi nhà nhỏ có ống khói: 回老家.', 'A fast train runs up to a small house with a chimney: 回老家.', .9),
};
const LAND_CALLS: Call[] = [
  { need: 'train', words: ['老家'], short: 'rv_s55_train', full: 'rv_s55_train_not', meant: LINE_A.train },
  { need: 'south', words: ['南部'], short: 'rv_s55_south', full: 'rv_s55_south_not', meant: LINE_A.south },
  { need: 'farm', words: ['农村'], short: 'rv_s55_farm', full: 'rv_s55_farm_not', meant: LINE_A.farm },
  { need: 'north', words: ['北部'], short: 'rv_s55_north', full: 'rv_s55_north_not', meant: LINE_A.north },
];

let turnA = 0;
const askA = (): void => { (turnA === 0 ? xiao : an)(-3.6, .2, { r: .4, mood: turnA === 0 ? 'wave' : '' }); show((['vlatlas', 'vlsouth', 'vlvillage'] as const)[turnA] ?? 'vlvillage', 3.6, -.3, .7); };
const doA = acts(() => turnA, ['vltrain', 'vlvillage', 'vlfarm'], 'vlflip');
const actA = (_: string[], right: boolean): void => { doA(right); if (right) turnA++; };
const ASKS_A: Errand[] = [
  { slots: [['你爸爸', '你老家'], ['在', '不在'], ['哪天', '哪儿']], want: ['你老家', '在', '哪儿'], about: ['老家', '在', '哪儿'], line: lineOf('rv_s55_ask_where'), does: actA,
    say: V('Tiểu Mãn đang nghe máy. Hỏi bạn ấy: QUÊ BẠN Ở ĐÂU?', 'Xiaoman is on the line. Ask her: WHERE IS YOUR HOMETOWN?'), said: V('“Ở phía nam thành phố!” Vậy thì phải tìm ở nửa dưới bản đồ.', '“South of the city!” So it must be in the lower half of the map.'),
    gag: got => told(got.join(''), `${{ 你老家: 'Quê bạn', 你爸爸: 'Bố bạn' }[got[0]]} ${{ 在: 'ở', 不在: 'không ở' }[got[1]]} ${{ 哪儿: 'đâu', 哪天: 'ngày nào' }[got[2]]}?`, `${{ 在: 'Where is', 不在: 'Where isn’t' }[got[1]]} ${{ 你老家: 'your hometown', 你爸爸: 'your father' }[got[0]]}, ${{ 哪儿: 'what place', 哪天: 'which day' }[got[2]]}?`, [
      V('Bát Giới đi gọi bố của bạn ấy. Hỏi QUÊ thì dùng 老家.', 'Pigsy goes off to call her father. To ask about a HOMETOWN, use 老家.'), V('Chỗ KHÔNG phải quê thì nhiều vô kể, Bát Giới đếm mãi không hết. Ở là 在.', 'There are so many places where it is NOT that Pigsy never stops counting. IS AT is 在.'), V('Bát Giới giở lịch ra tìm ngôi làng. Ở ĐÂU là 哪儿.', 'Pigsy looks for the village in a calendar. WHERE is 哪儿.')], got, ['你老家', '在', '哪儿']) },
  { slots: [['北部', '南部'], ['有个', '没有'], ['大城', '小村']], want: ['南部', '有个', '小村'], about: ['南部', '有', '村'], line: lineOf('rv_s55_ask_south'), does: actA,
    say: V('An soi kính lúp, thấy mấy mái nhà bé xíu ở nửa dưới. Báo cho cả bọn: PHÍA NAM CÓ MỘT NGÔI LÀNG NHỎ!', 'With the magnifying glass An finds some tiny roofs in the lower half. Tell the others: THERE IS A SMALL VILLAGE IN THE SOUTH!'), said: V('Đúng là có làng! Nhưng cái chấm to đã che mất tên của nó.', 'A village indeed! But the big dot covers its name.'),
    gag: got => told(got.join(''), `Phía ${{ 南部: 'nam', 北部: 'bắc' }[got[0]]} ${{ 有个: 'có một', 没有: 'không có' }[got[1]]} ${{ 小村: 'ngôi làng nhỏ', 大城: 'thành phố lớn' }[got[2]]}.`, `There is ${{ 有个: 'a', 没有: 'no' }[got[1]]} ${{ 小村: 'small village', 大城: 'big city' }[got[2]]} in the ${{ 南部: 'south', 北部: 'north' }[got[0]]}.`, [
      V('Cả bọn leo lên núi tuyết, chẳng thấy mái nhà nào. PHÍA NAM là 南部.', 'Up they climb into the snow, and there is not one roof. The SOUTH is 南部.'), V('Vừa thấy xong lại bảo không có! CÓ là 有.', 'You have just seen it, and now you say there is none! THERE IS, 有.'), V('Mái nhà bé xíu mà gọi là thành phố lớn, chúng ngượng đỏ cả ngói. Ngôi LÀNG là 村.', 'So few roofs, and you call them a big city? They blush to the last tile. A VILLAGE is 村.')], got, ['南部', '有个', '小村']) },
  { slots: [['他们', '我们'], ['离开', '去'], ['农村', '学校']], want: ['我们', '去', '农村'], about: ['我们', '去', '农村'], line: lineOf('rv_s55_ask_go'), does: actA,
    say: V('Đường tới làng chỉ toàn ruộng. Rủ cả bọn: TỤI MÌNH TỚI VÙNG NÔNG THÔN!', 'The way to the village is all fields. Call everybody together: WE ARE GOING TO THE COUNTRYSIDE!'),
    gag: got => told(got.join(''), `${{ 我们: 'Tụi mình', 他们: 'Họ' }[got[0]]} ${{ 去: 'tới', 离开: 'rời khỏi' }[got[1]]} ${{ 农村: 'vùng nông thôn', 学校: 'trường học' }[got[2]]}.`, `${{ 我们: 'We', 他们: 'They' }[got[0]]} ${{ 去: 'are going to', 离开: 'are leaving' }[got[1]]} ${{ 农村: 'the countryside', 学校: 'school' }[got[2]]}.`, [
      V('Họ đi mất, còn cả bọn đứng nhìn theo. TỤI MÌNH là 我们.', 'Off they go, and here we stand and watch. WE is 我们.'), V('Chưa tới mà đã rời đi! TỚI là 去.', 'You have not even arrived, and you leave already! To GO TO is 去.'), V('Bát Giới đeo cặp tới lớp, ngồi nhầm bàn cô giáo. NÔNG THÔN là 农村.', 'Pigsy takes a satchel to class, and sits down at the teacher’s desk. The COUNTRYSIDE is 农村.')], got, ['我们', '去', '农村']) },
];

type Pin = 'hills' | 'gate' | 'below' | 'lane';
const PINS: Spot<Pin>[] = [
  { k: 'below', x: -4.2, open: 'vlqbelow', full: 'vllbelow', is: V('Đây là ngôi nhà bên dưới tường thành, phía S.', 'This is the house below the city wall, on the S side.') }, { k: 'hills', x: -1.4, open: 'vlqhills', full: 'vllhills', is: V('Đây là dãy núi tuyết phía N.', 'These are the snowy mountains on the N side.') },
  { k: 'lane', x: 1.4, open: 'vlqlane', full: 'vlllane', is: V('Đây là mấy mái nhà giữa ruộng.', 'These are a few roofs among the fields.') }, { k: 'gate', x: 4.2, open: 'vlqgate', full: 'vllgate', is: V('Đây là cổng thành giữa phố xá.', 'This is the city gate among tall houses.') },
];
const HOMES: Told<Pin>[] = [
  { need: 'hills', key: 'rv_s55_pin_hills', words: ['北部'], meant: V('Tiểu Mãn nói 北部有很多山: PHÍA BẮC có nhiều núi.', 'Xiaoman said 北部有很多山: there are many mountains in the NORTH.'), said: V('Núi ở phía bắc! Cắm được mốc đầu tiên rồi. Nghe tiếp.', 'Mountains in the north! That is the first pin. Listen on.') },
  { need: 'gate', key: 'rv_s55_pin_gate', words: ['城'], meant: V('Tiểu Mãn nói 城里有很多人: trong THÀNH PHỐ có nhiều người.', 'Xiaoman said 城里有很多人: there are many people in the CITY.'), said: V('Đây là thành phố! Giờ mới tới hai ngôi nhà của bạn ấy.', 'That is the city! And now for her two homes.') },
  { need: 'below', key: 'rv_s55_pin_below', words: ['老家', '城'], meant: V('Tiểu Mãn nói 我老家在城南: QUÊ mình ở phía nam THÀNH PHỐ.', 'Xiaoman said 我老家在城南: my HOMETOWN is south of the CITY.'), said: V('Ngôi nhà xưa của gia đình, phía nam thành phố! Còn chỗ ở bây giờ?', 'The old family home, south of the city! And where does she live now?') },
  { need: 'lane', key: 'rv_s55_pin_lane', words: ['村'], meant: V('Tiểu Mãn nói 我现在住在村里: bây giờ mình sống trong LÀNG.', 'Xiaoman said 我现在住在村里: I live in the VILLAGE now.'), said: V('', '') },
];

const ONE: Record<string, Step> = {
  rv_s55a_intro: yard(halves(tell({
    who: 'villager', name: () => XIAO, line: () => 'rv_s55_pin_below', next: 'rv_s55a_teach1', watch: ROOM,
    enter: () => { fresh(); show('vlatlas', -2.7, -4, .95); an(-.5, -2.6, { r: -.2 }); xiao(1.5, -2.5, { r: -.2, mood: 'wave' }); place(4.9, .7); },
    text: () => V('An cắt một Tiểu Mãn bằng giấy, để giọng nói có người mà nhìn. Nhưng trên bản đồ, chấm đỏ của thành phố lớn che kín quê bạn ấy!', 'An has cut a Xiaoman out of paper, so that the voice has a face. But on the map, the great red dot of a big city covers her home!'),
  }))),
  rv_s55a_teach1: yard(teach({
    who: 'sandy', next: 'rv_s55a_signs',
    list: [
      { ch: '城', word: '城', only: PARTS.城, say: V('土 đất ở bên trái. Viết 成 cho âm: đất đắp thành tường, 城, THÀNH PHỐ!', '土, earth, is on the left. Write 成 for the sound: earth piled up into a wall, 城, a CITY!'), does: alone('vlcity') },
      { ch: '村', word: '村', only: PARTS.村, say: V('木 cái cây ở bên trái. Viết 寸 cho âm: nhà nép bên cây, 村, ngôi LÀNG!', '木, a tree, is on the left. Write 寸 for the sound: houses under the trees, 村, a VILLAGE!'), does: alone('vlvillage') },
      { ch: '乡', word: '家乡', say: V('Con đường quê uốn ba khúc: 乡, chỉ ba nét. 家 nhà + 乡 làng quê: QUÊ HƯƠNG!', 'A country lane with three bends: 乡, only three strokes. 家, home + 乡, the country: your HOMETOWN!'), does: alone('vlfest') },
    ],
    after: V('城 thì có tường, 村 thì có cây!', '城 has a wall, and 村 has trees!'),
  })),
  rv_s55a_signs: yard(impostor({
    who: 'sandy', words: ['城', '村', '家乡', '土', '步', '出现'], next: 'rv_s55a_hear1',
    say: V('Bản đồ trượt một cái, nhãn chạy lung tung. Tấm nào sai chỗ?', 'The map slips, and the labels run all over it. Which one is wrong?'),
    after: V('Nhãn nào về chỗ nấy! Giờ nghe Tiểu Mãn kể.', 'Every label is back in its place! Now listen to Xiaoman.'),
    rounds: [
      { said: V('Đúng! Có tường, có cổng thành: 古城. Thêm lượt nữa.', 'Right! It has a wall and a gate: 古城. Once more.'), stands: [
        { hz: '家乡', under: thing('vlfest', .9), no: V('Đèn lồng đỏ, người xách quà về nhà: 家乡 đúng rồi.', 'Red lanterns, and somebody on the way home: 家乡 is right.'), words: ['家乡'] },
        { hz: '小村', under: thing('vlcity', .9), lies: true, truth: '古城', words: ['村', '城'] },
        { hz: '土', under: thing('wksoil', .9), no: V('Đất nứt nẻ trong chậu: 土 đúng rồi.', 'Cracked earth in the pot: 土 is right.'), words: ['土'] },
      ] },
      { said: V('Đúng! Về nhà đón Tết: 家乡. Lượt cuối.', 'Right! Home for the festival: 家乡. Last one.'), stands: [
        { hz: '两步', under: thing('wkstep', .9), no: V('Dấu chân 1 và 2: 两步 đúng rồi.', 'Footprints 1 and 2: 两步 is right.'), words: ['步'] },
        { hz: '小村', under: thing('vlvillage', .9), no: V('Ba mái nhà nép bên nhau: 小村 đúng rồi.', 'Three roofs close together: 小村 is right.'), words: ['村'] },
        { hz: '古城', under: thing('vlfest', .9), lies: true, truth: '家乡', words: ['城', '家乡'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '古城', under: thing('vlvillage', .9), lies: true, truth: '小村', words: ['城', '村'] },
        { hz: '出现', under: thing('wkappear', .9), no: V('Mây hiện ra từng đám: 出现 đúng rồi.', 'One cloud after another: 出现 is right.'), words: ['出现'] },
        { hz: '家乡', under: thing('vlfest', .9), no: V('Đèn lồng, pháo hoa, có người về nhà: 家乡 đúng rồi.', 'Lanterns, fireworks, and somebody coming home: 家乡 is right.'), words: ['家乡'] },
      ] },
    ],
  })),
  rv_s55a_hear1: yard(hearFour({
    row: FOUR_A, calls: CALLS_A, next: 'rv_s55a_ink1', name: () => XIAO, stand: () => {},
    label: V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), button: V('Hình này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Tiểu Mãn kể về nơi bạn ấy biết. Nghe rồi tới đúng hình!', 'Xiaoman tells of the places she knows. Listen, and go to the right picture!'),
    after: V('Thành cổ, làng nhỏ, quê hương: bạn nghe rõ cả!', 'An old city, a small village, a hometown: you heard it all!'),
  })),
  rv_s55a_ink1: yard(mend({
    who: 'tripitaka', words: ['城', '村', '家乡'], trace: true, hide: true, next: 'rv_s55a_teach2',
    get only() { return { 城: PARTS.城, 村: PARTS.村 }; },
    holes: [
      { hz: '古城', at: 1, caption: V('thành cổ', 'ancient city'), line: '城' },
      { hz: '小村', at: 1, caption: V('làng nhỏ', 'small village'), line: '村' },
      { hz: '回家乡', at: 2, caption: V('về quê hương', 'back to one’s hometown'), line: '家乡' },
    ],
    say: i => [V('Cái chấm che mất tên! “THÀNH cổ”: 城.', 'The dot has covered the names! “Ancient CITY”: 城.'), V('“LÀNG nhỏ”: chữ cuối, 村.', '“Small VILLAGE”: the last character, 村.'), V('“Về QUÊ HƯƠNG”: chữ cuối, 乡.', '“Back to one’s HOMETOWN”: the last character, 乡.')][i],
    after: V('Tên đã hiện lại. Nhưng bạn ấy có tới hai quê?', 'The names are back. But does she have two homes?'),
  })),
  rv_s55a_teach2: yard(teach({
    who: 'tripitaka', next: 'rv_s55a_read',
    list: [
      { ch: '农', word: '农村', say: V('农 là việc đồng áng, chỉ sáu nét. 农 + 村 làng: ruộng và làng, NÔNG THÔN!', '农 is the work in the fields, in six strokes. 农 + 村, village: fields and villages, the COUNTRYSIDE!'), does: alone('vlfarm') },
      { ch: '老', word: '老家', say: V('老 là già, xưa. 老 + 家 nhà: ngôi nhà xưa của gia đình, QUÊ NHÀ!', '老 is old. 老 + 家, home: the old home of the family, one’s HOMETOWN!'), does: alone('vltrain') },
      { ch: '部', word: '北部', only: PARTS.部, say: V('Bên trái là 咅 cho âm. Viết 阝, vùng đất: 部, một phần. 北 + 部: PHÍA BẮC!', '咅, on the left, is for the sound. Write 阝, a piece of land: 部, a part. 北 + 部: the NORTH!'), does: alone('vlnorth') },
      { ch: '南', word: '南部', only: PARTS.南, say: V('十 ở trên. Viết phần dưới: 南, phương nam. 南 + 部: PHÍA NAM!', '十 is on top. Write the rest: 南, south. 南 + 部: the SOUTH!'), does: alone('vlsouth') },
    ],
    after: V('家乡 là nơi mình lớn lên, 老家 là ngôi nhà gốc của gia đình. Có khi là một!', '家乡 is where you grew up, and 老家 is where the family comes from. They may well be the same!'),
  })),
  rv_s55a_read: yard(readTo({
    who: 'sandy', name: V('Bưu thiếp của Tiểu Mãn', 'Xiaoman’s postcards'), label: V('Đọc rồi tới đúng hình', 'Read and go there'), button: V('Dán ở đây', 'Stick it here'), words: ['农村', '老家', '北部', '南部'], row: LANDS, next: 'rv_s55a_hear2',
    say: V('Giếng thổi lên mấy tấm bưu thiếp. Đọc từng tấm: nó thuộc về hình nào?', 'The well blows up some postcards. Read each one: which picture does it belong to?'),
    after: V('Bốn tấm, bốn nơi. Người đưa thư tí hon đi nhiều thật!', 'Four cards, four places. What a well-travelled little mail carrier!'),
    notices: [
      { line: 'rv_s55_north', words: ['北部'], need: 'north', meant: LINE_A.north, said: V('Đúng: phía trên bản đồ, và tuyết rơi! Tấm tiếp theo.', 'Right: the top of the map, and snow! Next card.') },
      { line: 'rv_s55_farm', words: ['农村'], need: 'farm', meant: LINE_A.farm, said: V('Đúng: ruộng rau và cái cuốc! Tấm tiếp theo.', 'Right: rows of green, and a hoe! Next card.') },
      { line: 'rv_s55_south', words: ['南部'], need: 'south', meant: LINE_A.south, said: V('Đúng: phía dưới bản đồ, nắng ấm! Còn một tấm.', 'Right: the bottom of the map, and sunshine! One left.') },
      { line: 'rv_s55_train', words: ['老家'], need: 'train', meant: LINE_A.train, said: V('', '') },
    ],
  })),
  rv_s55a_hear2: yard(hearFour({
    row: LANDS, calls: LAND_CALLS, next: 'rv_s55a_say', name: () => XIAO, stand: () => {},
    label: V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), button: V('Hình này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Bưu thiếp cất đi rồi, giờ chỉ còn giọng nói. Nghe rồi tới đúng hình!', 'The cards are put away, and there is only the voice. Listen, and go to the right picture!'),
    after: V('Bắc, nam, ruộng đồng, quê nhà: không nhầm chỗ nào!', 'North, south, fields and home: you never went wrong!'),
  })),
  rv_s55a_say: yard(counted(() => { turnA = 0; }, errands(beside(askA), {
    who: 'wukong', words: ['老家', '在', '哪儿', '南部', '有', '村', '我们', '去', '农村'], whole: true, next: 'rv_s55a_ink2',
    after: V('Cả bọn chụm đầu quanh tấm bản đồ, sẵn sàng cắm mốc!', 'All heads bend over the map, ready for the pins!'), rounds: ASKS_A,
  }))),
  rv_s55a_ink2: yard(mend({
    who: 'tripitaka', words: ['农村', '老家', '北部', '南部'], hide: true, next: 'rv_s55a_pins',
    get only() { return { 村: PARTS.村, 部: PARTS.部 }; },
    holes: [
      { hz: '去农村', at: [1, 2], caption: V('tới vùng nông thôn', 'to the countryside'), line: '农村' },
      { hz: '回老家', at: 1, caption: V('về quê nhà', 'back to one’s hometown'), line: '老家' },
      { hz: '在北部', at: [1, 2], caption: V('ở phía bắc', 'in the north'), line: '北部' },
      { hz: '在南部', at: [1, 2], caption: V('ở phía nam', 'in the south'), line: '南部' },
    ],
    say: i => [V('Ghi nhãn cho bốn cái ghim, từ trí nhớ! “Tới NÔNG THÔN”: 农, rồi 村.', 'Write labels for four pins, from memory! “To the COUNTRYSIDE”: 农, then 村.'), V('“Về QUÊ NHÀ”: chữ 老.', '“Back to one’s HOMETOWN”: the character 老.'), V('“Ở PHÍA BẮC”: 北, rồi 部.', '“In the NORTH”: 北, then 部.'), V('“Ở PHÍA NAM”: 南, rồi 部.', '“In the SOUTH”: 南, then 部.')][i],
    after: V('Bốn cái nhãn, bốn cái ghim. Cắm thôi!', 'Four labels and four pins. Let’s put them in!'),
  })),
  rv_s55a_pins: yard(calling(filling(PINS, HOMES, {
    label: V('Nghe rồi cắm ghim', 'Listen and pin it'), words: ['城', '村', '老家', '北部'], next: 'rv_s55a_pig', button: V('Cắm ở đây', 'Pin it here'), slip: 'vlflip',
    say: V('Tiểu Mãn chỉ từng nơi trên bản đồ. Cắm ghim vào đúng chỗ bạn ấy nói!', 'Xiaoman names one place after another. Put the pin where she says!'),
    oops: V('Nhãn bị lật, hai mái nhà đổi chỗ cho nhau!', 'The labels flip over, and two houses trade roofs!'),
    after: V('Hai ngôi nhà, hai cái ghim: một quê gốc, một nơi đang sống!', 'Two homes and two pins: one where she comes from, and one where she lives!'),
  }))),
  rv_s55a_pig: yard(readable(lies({
    words: ['城', '农村', '老家', '北部'], next: 'rv_s55a_end',
    say: V('Lượt hai: Bát Giới làm hướng dẫn viên du lịch. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: Pigsy plays the tourist guide. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới trả lại cái loa: “Nơi nào có cơm thì là quê.”', 'Pigsy gives back the megaphone. “Home is where the rice is.”'),
    rounds: [
      { line: lineOf('rv_s55_farm'), honest: true, words: ['农村'], no: V('Luống rau, nhà kho, cái cuốc: 住在农村 là đúng!', 'Green rows, a barn and a hoe: 住在农村 is true!'), scene: () => show('vlfarm', 1.4, .1, .95) },
      { line: lineOf('rv_s55_north'), honest: false, words: ['北部'], no: V('Phần tô đỏ ở phía dưới, lại có cây dừa: đây là 南部, đâu phải 北部!', 'The bottom is red, and there is a palm tree: that is 南部, not 北部!'), scene: () => show('vlsouth', 1.4, .1, .95) },
      { line: lineOf('rv_s55_city'), honest: false, words: ['城'], no: V('Có ba mái nhà thôi, tường 城 ở đâu ra!', 'Three roofs, and no wall anywhere: that is no 城!'), scene: () => show('vlvillage', 1.4, .1, .95) },
      { line: lineOf('rv_s55_train'), honest: true, words: ['老家'], no: V('Tàu cao tốc chạy tới ngôi nhà nhỏ: 坐高铁回老家 là đúng!', 'A fast train runs up to a small house: 坐高铁回老家 is true!'), scene: () => show('vltrain', 1.4, .1, .95) },
    ],
  }))),
  rv_s55a_end: yard({
    who: 'wukong', read: true, apart: true, next: 'rv_s55b_intro', watch: () => ROOM, card: () => wonCard(ATLAS_A, g),
    enter: () => { show('vlpins', -2.8, -3.9, .95); an(-.5, -2.7, { r: .2, mood: 'cheer' }); xiao(1.5, -2.6, { r: -.2, mood: 'wave' }); place(4.9, .6); tomorrow(...ATLAS_A); sfx.win(); },
    say: V('Hai cái ghim đã cắm: quê gốc và ngôi làng. Nhưng ai đó cứ xoay tấm bản đồ! Nghỉ ở đây hay đi tiếp?', 'Both pins are in: the old home and the village. But somebody keeps turning the map! Rest here, or go on?'),
  }),
};

// ---- Chapter 55B: Four quarters ----------------------------------------------------------------------------------------------------------
const FOUR_B: Row = {
  west: one(0, 'vlwest', 'Bản đồ tô đỏ bên trái, núi cao và người đeo ba lô: 西部.', 'A map that is red on the left, high mountains and a backpack: 西部.', .9),
  spare: spare(1),
  east: one(2, 'vleast', 'Bản đồ tô đỏ bên phải, nhà cao san sát: 东部.', 'A map that is red on the right, and one tower beside another: 东部.', .9),
  block: one(3, 'vlblock', 'Mấy khối nhà ở, xung quanh có vạch đỏ, trên có ngôi sao: 住宅区.', 'Blocks of flats with a red line round them, and a star above: 住宅区.', .9),
};
const LINE_B = {
  east: V('很多大城市都在中国东部: nhiều thành phố lớn ở MIỀN ĐÔNG.', '很多大城市都在中国东部: many big cities are in the EAST of China.'), west: V('我想去中国西部旅游: mình muốn đi du lịch MIỀN TÂY.', '我想去中国西部旅游: I want to travel to the WEST of China.'),
  block: V('很有名的住宅区: một KHU dân cư nổi tiếng.', '很有名的住宅区: a well-known residential AREA.'), town: V('我家住在市区，交通很方便: nhà mình ở KHU TRUNG TÂM.', '我家住在市区，交通很方便: my home is DOWNTOWN.'),
  suburb: V('住在安静的郊区: sống ở NGOẠI Ô yên tĩnh.', '住在安静的郊区: they live in the quiet SUBURBS.'), street: V('雨后街道变得非常干净: sau mưa ĐƯỜNG PHỐ rất sạch.', '雨后街道变得非常干净: after the rain the STREETS are very clean.'), across: V('学校对面有一家饭店: ĐỐI DIỆN trường có quán ăn.', '学校对面有一家饭店: there is a restaurant ACROSS from the school.'),
};
const CALLS_B: Call[] = [
  { need: 'east', words: ['东部'], short: 'rv_s55_east', full: 'rv_s55_east_not', meant: LINE_B.east },
  { need: 'block', words: ['区'], short: 'rv_s55_block', full: 'rv_s55_block_not', meant: LINE_B.block },
  { need: 'west', words: ['西部'], short: 'rv_s55_west', full: 'rv_s55_west_not', meant: LINE_B.west },
];
const ROADS: Row = {
  across: one(0, 'vlacross', 'Trường học bên này, quán ăn bên kia đường: 对面.', 'A school on this side, and a restaurant on the other side of the road: 对面.', .9),
  suburb: one(1, 'vlsuburb', 'Một ngôi nhà giữa hàng cây, hai ông bà ngồi ghế: 安静的郊区.', 'One house among trees, and two old people on a bench: 安静的郊区.', .9),
  street: one(2, 'vlstreet', 'Cầu vồng, vũng nước, mặt đường sáng bóng: 干净的街道.', 'A rainbow, a puddle, and a road that shines: 干净的街道.', .9),
  town: one(3, 'vltown', 'Ngôi nhà lọt giữa nhà cao, có xe buýt và tàu điện: 市区.', 'A house between towers, with a bus and an underground station: 市区.', .9),
};
const ROAD_CALLS: Call[] = [
  { need: 'street', words: ['街道'], short: 'rv_s55_street', full: 'rv_s55_street_not', meant: LINE_B.street },
  { need: 'town', words: ['市区'], short: 'rv_s55_town', full: 'rv_s55_town_not', meant: LINE_B.town },
  { need: 'across', words: ['对面'], short: 'rv_s55_across', full: 'rv_s55_across_not', meant: LINE_B.across },
  { need: 'suburb', words: ['郊区'], short: 'rv_s55_suburb', full: 'rv_s55_suburb_not', meant: LINE_B.suburb },
];

let turnB = 0;
const askB = (): void => { (turnB === 1 ? xiao : an)(-3.6, .2, { r: .4, mood: turnB === 0 ? 'wave' : '' }); show((['vltown', 'vlstreet', 'vlborder'] as const)[turnB] ?? 'vlborder', 3.6, -.3, .7); };
const doB = acts(() => turnB, ['vltown', 'vlstreet', 'vlsuburb'], 'vllost');
const actB = (_: string[], right: boolean): void => { doB(right); if (right) turnB++; };
const ASKS_B: Errand[] = [
  { slots: [['从', '离'], ['郊区', '市区'], ['出发', '不远']], want: ['从', '市区', '出发'], about: ['从', '市区', '出发'], line: lineOf('rv_s55_ask_from'), does: actB,
    say: V('Tiểu Mãn dẫn đường qua điện thoại. Nhắc lại cho cả bọn: XUẤT PHÁT TỪ KHU TRUNG TÂM!', 'Xiaoman gives the way over the phone. Pass it on: SET OFF FROM DOWNTOWN!'), said: V('Cả bọn đứng giữa mấy tòa nhà cao. Đi tiếp!', 'Here we are between the towers. On we go!'),
    gag: got => told(got.join(''), `${{ 从: 'Từ', 离: 'Cách' }[got[0]]} ${{ 市区: 'khu trung tâm', 郊区: 'ngoại ô' }[got[1]]} ${{ 出发: 'xuất phát', 不远: 'không xa' }[got[2]]}.`, `${{ 出发: 'Set off', 不远: 'Not far' }[got[2]]}, ${{ 从: 'from', 离: 'at a distance from' }[got[0]]} ${{ 市区: 'downtown', 郊区: 'the suburbs' }[got[1]]}.`, [
      V('Bát Giới đứng đo khoảng cách, chẳng ai đi đâu cả. TỪ một nơi là 从.', 'Pigsy stands and measures how far it is, and nobody goes anywhere. FROM a place is 从.'), V('Tới tận bìa rừng rồi mới xuất phát, mệt đứt hơi. KHU TRUNG TÂM là 市区.', 'You walk to the edge of the woods just to begin there. DOWNTOWN is 市区.'), V('“Không xa” thì hay rồi, nhưng có đi không? XUẤT PHÁT là 出发.', '“Not far” is nice to know, but are we going? To SET OFF is 出发.')], got, ['从', '市区', '出发']) },
  { slots: [['走过', '看见'], ['那条', '这条'], ['街道', '船']], want: ['走过', '这条', '街道'], about: ['走', '这', '街道'], line: lineOf('rv_s55_ask_walk'), does: actB,
    say: V('Trước mặt là con phố vừa được mưa rửa sạch. Dặn cả bọn: ĐI QUA CON PHỐ NÀY!', 'Ahead lies a street, washed clean by the rain. Tell the others: WALK ALONG THIS STREET!'), said: V('Mười hai bước chân, và phố hết. Trước mặt chỉ còn một hàng cây.', 'A dozen steps, and the street ends. Ahead there is only a row of trees.'),
    gag: got => told(got.join(''), `${{ 走过: 'Đi qua', 看见: 'Nhìn thấy' }[got[0]]} ${{ 街道: 'con phố', 船: 'con thuyền' }[got[2]]} ${{ 这条: 'này', 那条: 'kia' }[got[1]]}.`, `${{ 走过: 'Walk along', 看见: 'See' }[got[0]]} ${{ 这条: 'this', 那条: 'that' }[got[1]]} ${{ 街道: 'street', 船: 'boat' }[got[2]]}.`, [
      V('Cả bọn đứng ngắm phố tới tối. ĐI QUA là 走过.', 'We stand and admire it until nightfall. To WALK ALONG is 走过.'), V('Bát Giới chạy sang phố bên cạnh, nơi có tiệm bánh. Cái NÀY là 这条.', 'Pigsy runs off to the next street, the one with the bakery. THIS one is 这条.'), V('Giữa phố mà có thuyền! Bát Giới ngồi vào vũng nước, chèo bằng cái cào. PHỐ là 街道.', 'A boat in the middle of town! Pigsy sits down in a puddle and rows with his rake. A STREET is 街道.')], got, ['走过', '这条', '街道']) },
  { slots: [['学校', '郊区'], ['就在', '不在'], ['里面', '对面']], want: ['郊区', '就在', '对面'], about: ['郊区', '在', '对面'], line: lineOf('rv_s55_ask_across'), does: actB,
    say: V('Tấm biển ghi hai chữ 郊区, ở bên kia đường! Reo lên: NGOẠI Ô Ở NGAY ĐỐI DIỆN!', 'There is a sign that says 郊区, on the other side of the road! Shout: THE SUBURBS ARE JUST ACROSS FROM HERE!'),
    gag: got => told(got.join(''), `${{ 郊区: 'Ngoại ô', 学校: 'Trường học' }[got[0]]} ${{ 就在: 'ở ngay', 不在: 'không ở' }[got[1]]} ${{ 对面: 'đối diện', 里面: 'bên trong' }[got[2]]}.`, `The ${{ 郊区: 'suburbs', 学校: 'school' }[got[0]]} ${{ 就在: 'just', 不在: 'not' }[got[1]]} ${{ 对面: 'across from here', 里面: 'inside' }[got[2]]}.`, [
      V('Bát Giới trốn sau gốc cây: “Lại đi học à?” NGOẠI Ô là 郊区.', 'Pigsy hides behind a tree. “School again?” The SUBURBS are 郊区.'), V('Cả bọn quay lưng bỏ đi, mà nó ở ngay đó! NGAY Ở là 就在.', 'We turn round and leave, and it was right there! JUST AT is 就在.'), V('Bát Giới chui đầu vào hộp thư tìm bên trong. ĐỐI DIỆN là 对面.', 'Pigsy puts his head into a letter box, to look inside. ACROSS FROM HERE is 对面.')], got, ['郊区', '就在', '对面']) },
];

/** The page is turned every time, and the light in it goes out, and at last it is drawn smaller. Only N can be trusted. */
const QUARTERS: Scene[] = [
  { strip: 'vlturnup', start: '红点在□。', want: '东部', signs: ['南部', '东部', '西部'], line: 'rv_s55_map_east', words: ['东部', '西部'], about: V('N là hướng BẮC, ở phía trên. Quay mặt về N thì bên phải là đông.', 'N is NORTH, and it is at the top. When you face N, east is on your right.'), said: V('Đúng: bên phải của N là ĐÔNG! Ơ, trang bản đồ tự xoay kìa.', 'Right: EAST is to the right of N! But look, the page turns by itself.'),
    oops: { 南部: ['vlsouth', V('Nam thì phải ở phía dưới, đối diện với N. Chấm đỏ nằm bên phải kia mà!', 'South would be at the bottom, opposite N. The red dot is on the right!')], 西部: ['vlwest', V('Tây là bên TRÁI khi quay mặt về N. Chấm đỏ ở bên phải!', 'West is on the LEFT when you face N. The red dot is on the right!')] } },
  { strip: 'vlturnright', start: '红点在□。', want: '西部', signs: ['西部', '北部', '东部'], line: 'rv_s55_map_west', words: ['东部', '西部'], about: V('N đã chạy sang bên phải! Mũi tên vẫn chỉ về N.', 'N has moved to the right! The arrow still points to N.'), said: V('Đúng: quay mặt về N, chấm nằm bên trái, là TÂY! Ánh sáng của trang giấy tắt phụt.', 'Right: face N, and the dot is on your left, WEST! And now the glow of the page goes out.'),
    oops: { 北部: ['vlnorth', V('Phía trên trang giấy chưa chắc là bắc! Chữ N đang ở bên phải.', 'The top of the page need not be north! N is on the right.')], 东部: ['vleast', V('Quay mặt về N thì đông ở bên phải, tức là phía dưới trang này. Chấm lại ở phía trên!', 'Face N, and east is on your right, at the bottom of this page. But the dot is at the top!')] } },
  { strip: 'vlturndown', start: '红点在□。', want: '北部', signs: ['东部', '南部', '北部'], line: 'rv_s55_map_north', words: ['东部', '西部'], about: V('Tối om, và N lộn xuống dưới! Đừng để bị lừa.', 'It is dark, and N is upside down at the bottom! Don’t be fooled.'), said: V('Đúng: chấm nằm sát chữ N, là BẮC, dù nó ở dưới cùng! Giờ thì bản đồ thu nhỏ lại.', 'Right: the dot is next to N, so it is the NORTH, even at the bottom! And now the map shrinks.'),
    oops: { 东部: ['vleast', V('Đông nằm bên phải khi quay mặt về N, tức là bên trái trang này. Chấm lại ở ngay cạnh N!', 'East is on your right when you face N, so it is on the left of this page. The dot is right beside N!')], 南部: ['vlsouth', V('Ở dưới cùng chưa chắc là nam! Nhìn chữ N xem: nó cũng ở dưới.', 'The bottom need not be south! Look for N: it is down there too.')] } },
  { strip: 'vlturnleft', start: '红点在□。', want: '南部', signs: ['东部', '南部', '北部'], line: 'rv_s55_map_south', words: ['东部', '西部'], about: V('Nhỏ hơn, vẫn tối, và N sang bên trái. Địa chỉ thì không đổi!', 'Smaller, still dark, and N on the left. But an address does not change!'), said: V('', ''),
    oops: { 东部: ['vleast', V('Bên phải chỉ là đông khi N ở trên! Giờ N ở bên trái, nên bên phải là phía đối diện của N.', 'The right is east only when N is at the top! Now N is on the left, and the right is opposite N.')], 北部: ['vlnorth', V('Bắc là chỗ có chữ N, tận bên trái. Chấm ở phía đối diện!', 'North is where N is, on the far left. The dot is on the opposite side!')] } },
];

const TWO: Record<string, Step> = {
  rv_s55b_intro: yard(halves(tell({
    who: 'villager', name: () => AN, line: () => 'rv_s55_up', next: 'rv_s55b_teach1', watch: ROOM,
    enter: () => { fresh(); show('vlturnup', -2.8, -3.9, .82); an(-.7, -2.6, { r: -.3, mood: 'wave' }); xiao(1.4, -2.5, { r: -.3 }); show('vlpins', 3.6, -4.1, .62); place(4.9, .7); },
    text: () => V(`An vừa chỉ vào chữ N thì tấm bản đồ kêu cót két, rồi xoay một góc! ${itsName()} thề là mình không đụng vào.`, `No sooner has An pointed to the N than the map creaks and turns! ${itsName()} swears it never touched it.`),
  }))),
  rv_s55b_teach1: yard(teach({
    who: 'sandy', next: 'rv_s55b_quarters',
    list: [
      { ch: '东', word: '东部', say: V('Mặt trời mọc sau cây: 东, phương đông. 东 + 部 phần: PHÍA ĐÔNG!', 'The sun comes up behind a tree: 东, east. 东 + 部, a part: the EAST!'), does: alone('vleast') },
      { ch: '西', word: '西部', say: V('Chim về tổ lúc mặt trời lặn: 西, phương tây. 西 + 部 phần: PHÍA TÂY!', 'A bird is back on its nest at sunset: 西, west. 西 + 部, a part: the WEST!'), does: alone('vlwest') },
      { ch: '区', word: '区', say: V('匚 là đường viền, bên trong có 乂: một KHU đất có ranh giới, 区!', '匚 is a border, with 乂 inside: land with a line round it, 区, an AREA!'), does: alone('vlblock') },
    ],
    after: V('Bốn phía đủ rồi: 东部, 西部, 南部, 北部!', 'Now you have all four: 东部, 西部, 南部 and 北部!'),
  })),
  rv_s55b_quarters: yard(finishing(QUARTERS, {
    who: 'sandy', name: () => V('Trang bản đồ biết xoay', 'The page that turns'), label: V('Chấm đỏ ở phía nào?', 'Where is the red dot?'), words: ['东部', '西部'], next: 'rv_s55b_hear1', ask: V('Chọn chữ còn thiếu!', 'Choose the missing words!'), size: .95, from: .45,
    after: V('Xoay kiểu gì, tắt đèn hay thu nhỏ cũng không lạc: cứ tìm chữ N!', 'Turn it, darken it, shrink it, and you still find your way: just look for N!'),
  })),
  rv_s55b_hear1: yard(hearFour({
    row: FOUR_B, calls: CALLS_B, next: 'rv_s55b_ink1', name: () => XIAO, stand: () => {},
    label: V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), button: V('Hình này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Tiểu Mãn đọc mấy tấm thư chưa giao. Nghe rồi tới đúng hình!', 'Xiaoman reads from letters she still has to deliver. Listen, and go to the right picture!'),
    after: V('Đông, tây, và một khu nhà: thư nào cũng tới nơi!', 'East, west and a block of flats: every letter gets there!'),
  })),
  rv_s55b_ink1: yard(mend({
    who: 'tripitaka', words: ['东部', '西部', '区'], trace: true, hide: true, next: 'rv_s55b_teach2',
    get only() { return { 部: PARTS.部 }; },
    holes: [
      { hz: '在东部', at: [1, 2], caption: V('ở phía đông', 'in the east'), line: '东部' },
      { hz: '在西部', at: [1, 2], caption: V('ở phía tây', 'in the west'), line: '西部' },
      { hz: '小区', at: 1, caption: V('khu nhà ở', 'housing estate'), line: '区' },
    ],
    say: i => [V('Trang giấy xoay nhanh quá, chữ văng cả ra ngoài! “Ở PHÍA ĐÔNG”: 东, rồi 部.', 'The page spins so fast that the words fly off! “In the EAST”: 东, then 部.'), V('“Ở PHÍA TÂY”: 西, rồi 部.', '“In the WEST”: 西, then 部.'), V('“KHU nhà ở”: chữ cuối, 区.', '“Housing ESTATE”: the last character, 区.')][i],
    after: V('Chữ đã về chỗ. Giờ thì đi vào phố!', 'The words are back. Now into the town!'),
  })),
  rv_s55b_teach2: yard(teach({
    who: 'tripitaka', next: 'rv_s55b_read',
    list: [
      { ch: '市', word: '市区', say: V('市 là chợ, là thành phố. 市 + 区 khu: nơi đông nhất, KHU TRUNG TÂM!', '市 is a market, a city. 市 + 区, area: the busiest place, DOWNTOWN!'), does: alone('vltown') },
      { ch: '郊', word: '郊区', only: PARTS.郊, say: V('交 giao nhau ở bên trái. Viết 阝 vùng đất: chỗ phố giáp ruộng, 郊. 郊 + 区: NGOẠI Ô!', '交, to meet, is on the left. Write 阝, land: where the town meets the fields, 郊. 郊 + 区: the SUBURBS!'), does: alone('vlsuburb') },
      { ch: '街', word: '街道', only: PARTS.街, say: V('彳 và 亍 là hai bên đường. Viết 圭 ở giữa: 街, phố. 街 + 道 đường: ĐƯỜNG PHỐ!', '彳 and 亍 are the two sides of the road. Write 圭 between them: 街. 街 + 道, way: a STREET!'), does: alone('vlstreet') },
      { ch: '对', word: '对面', only: PARTS.对, say: V('又 ở bên trái. Viết 寸: 对, hướng vào nhau. 对 + 面 mặt: mặt đối mặt, ĐỐI DIỆN!', '又 is on the left. Write 寸: 对, turned to each other. 对 + 面, face: face to face, OPPOSITE!'), does: alone('vlacross') },
    ],
    after: V('市区 ở giữa, 郊区 ở rìa. 街道 nối hai nơi!', '市区 is in the middle, 郊区 at the edge, and 街道 joins the two!'),
  })),
  rv_s55b_read: yard(readTo({
    who: 'sandy', name: V('Thư chưa giao', 'Undelivered letters'), label: V('Đọc rồi tới đúng hình', 'Read and go there'), button: V('Giao ở đây', 'Deliver it here'), words: ['市区', '郊区', '街道', '对面'], row: ROADS, next: 'rv_s55b_hear2',
    say: V('Trong túi của Tiểu Mãn còn bốn lá thư. Đọc từng lá: giao tới hình nào?', 'There are four letters left in Xiaoman’s bag. Read each one: where does it go?'),
    after: V('Bốn lá thư, bốn hòm thư. Túi nhẹ hẳn!', 'Four letters, four letter boxes. The bag is so much lighter!'),
    notices: [
      { line: 'rv_s55_town', words: ['市区'], need: 'town', meant: LINE_B.town, said: V('Đúng: nhà cao, xe buýt, tàu điện! Lá tiếp theo.', 'Right: towers, a bus, an underground station! Next letter.') },
      { line: 'rv_s55_across', words: ['对面'], need: 'across', meant: LINE_B.across, said: V('Đúng: quán ăn ở bên kia đường! Lá tiếp theo.', 'Right: the restaurant over the road! Next letter.') },
      { line: 'rv_s55_suburb', words: ['郊区'], need: 'suburb', meant: LINE_B.suburb, said: V('Đúng: cây cối và cái ghế dài! Còn một lá.', 'Right: trees and a bench! One left.') },
      { line: 'rv_s55_street', words: ['街道'], need: 'street', meant: LINE_B.street, said: V('', '') },
    ],
  })),
  rv_s55b_hear2: yard(hearFour({
    row: ROADS, calls: ROAD_CALLS, next: 'rv_s55b_say', name: () => XIAO, stand: () => {},
    label: V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), button: V('Hình này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Trời tối, thư đọc không ra chữ nữa. Nghe rồi tới đúng hình!', 'It gets dark, and nobody can read the letters. Listen, and go to the right picture!'),
    after: V('Tối mấy cũng giao đúng nhà!', 'Dark or not, each one finds its door!'),
  })),
  rv_s55b_say: yard(counted(() => { turnB = 0; }, errands(beside(askB), {
    who: 'wukong', words: ['从', '市区', '出发', '走', '这', '街道', '郊区', '在', '对面'], whole: true, next: 'rv_s55b_signs',
    after: V('Từ khu trung tâm, qua con phố, tới ngoại ô: đi đúng đường rồi!', 'From downtown, along the street, to the suburbs: just the right way!'), rounds: ASKS_B,
  }))),
  rv_s55b_signs: yard(impostor({
    who: 'sandy', words: ['东部', '西部', '区', '市区', '郊区', '街道', '对面'], next: 'rv_s55b_ink2',
    say: V('Gió thổi mấy tấm biển chỉ đường lộn xộn, một tấm sai chỗ. Tấm nào?', 'The wind has muddled the road signs, and one is wrong. Which?'),
    after: V('Biển đúng cả rồi, người đưa thư khỏi lạc!', 'Every sign is right, and no mail carrier will get lost!'),
    rounds: [
      { said: V('Đúng! Nhà cao, xe cộ, tàu điện: 市区. Thêm lượt nữa.', 'Right! Towers, traffic, the underground: 市区. Once more.'), stands: [
        { hz: '郊区', under: thing('vltown', .9), lies: true, truth: '市区', words: ['郊区', '市区'] },
        { hz: '小区', under: thing('vlblock', .9), no: V('Mấy khối nhà ở có vạch quanh: 小区 đúng rồi.', 'Blocks of flats with a line round them: 小区 is right.'), words: ['区'] },
        { hz: '对面', under: thing('vlacross', .9), no: V('Quán ăn ở bên kia đường: 对面 đúng rồi.', 'The restaurant over the road: 对面 is right.'), words: ['对面'] },
      ] },
      { said: V('Đúng! Bản đồ tô đỏ bên phải: 东部. Lượt cuối.', 'Right! The map is red on the right: 东部. Last one.'), stands: [
        { hz: '街道', under: thing('vlstreet', .9), no: V('Mặt đường sạch bóng sau mưa: 街道 đúng rồi.', 'A street that shines after the rain: 街道 is right.'), words: ['街道'] },
        { hz: '郊区', under: thing('vlsuburb', .9), no: V('Nhà thưa, cây nhiều, yên tĩnh: 郊区 đúng rồi.', 'One house, many trees, and quiet: 郊区 is right.'), words: ['郊区'] },
        { hz: '西部', under: thing('vleast', .9), lies: true, truth: '东部', words: ['西部', '东部'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '对面', under: thing('vlacross', .9), no: V('Trường bên này, quán bên kia: 对面 đúng rồi.', 'A school here and a restaurant there: 对面 is right.'), words: ['对面'] },
        { hz: '东部', under: thing('vlwest', .9), lies: true, truth: '西部', words: ['东部', '西部'] },
        { hz: '市区', under: thing('vltown', .9), no: V('Nhà cao, xe buýt, tàu điện: 市区 đúng rồi.', 'Towers, a bus and the underground: 市区 is right.'), words: ['市区'] },
      ] },
    ],
  })),
  rv_s55b_ink2: yard(mend({
    who: 'tripitaka', words: ['市区', '郊区', '街道', '对面'], hide: true, next: 'rv_s55b_pig',
    get only() { return { 郊: PARTS.郊, 街: PARTS.街, 对: PARTS.对 }; },
    holes: [
      { hz: '住在市区', at: [2, 3], caption: V('sống ở khu trung tâm', 'live downtown'), line: '市区' },
      { hz: '住在郊区', at: [2, 3], caption: V('sống ở ngoại ô', 'live in the suburbs'), line: '郊区' },
      { hz: '街道干净', at: 0, caption: V('đường phố sạch', 'clean streets'), line: '街道' },
      { hz: '学校对面', at: [2, 3], caption: V('đối diện trường học', 'across from the school'), line: '对面' },
    ],
    say: i => [V('Viết địa chỉ lên bốn phong bì, từ trí nhớ! “Sống ở KHU TRUNG TÂM”: 市, rồi 区.', 'Address four envelopes, from memory! “Live DOWNTOWN”: 市, then 区.'), V('“Sống ở NGOẠI Ô”: 郊, rồi 区.', '“Live in the SUBURBS”: 郊, then 区.'), V('“ĐƯỜNG PHỐ sạch”: chữ đầu, 街.', '“Clean STREETS”: the first character, 街.'), V('“ĐỐI DIỆN trường học”: 对, rồi 面.', '“ACROSS from the school”: 对, then 面.')][i],
    after: V('Bốn phong bì, chữ rõ ràng. Gửi thôi!', 'Four envelopes, clear as day. Off they go!'),
  })),
  rv_s55b_pig: yard(readable(lies({
    words: ['东部', '市区', '郊区', '对面'], next: 'rv_s55b_end',
    say: V('Lượt hai: Bát Giới đội mũ đưa thư. Hắn đọc có khớp với hình không? Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: Pigsy puts on the post cap. Does what he reads fit the picture? If so, walk to 对. If not, to 不对!'),
    after: V('Bát Giới trả mũ: “Thư thì nhẹ, đường thì dài.”', 'Pigsy hands back the cap. “Light letters, long roads.”'),
    rounds: [
      { line: lineOf('rv_s55_across'), honest: true, words: ['对面'], no: V('Quán ăn nằm bên kia đường: 学校对面 là đúng!', 'The restaurant is over the road: 学校对面 is true!'), scene: () => show('vlacross', 1.4, .1, .95) },
      { line: lineOf('rv_s55_east'), honest: false, words: ['东部'], no: V('Phần tô đỏ ở bên trái: đây là 西部, đâu phải 东部!', 'The left side is red: that is 西部, not 东部!'), scene: () => show('vlwest', 1.4, .1, .95) },
      { line: lineOf('rv_s55_town'), honest: true, words: ['市区'], no: V('Nhà cao, xe buýt, tàu điện: 住在市区 là đúng!', 'Towers, a bus, the underground: 住在市区 is true!'), scene: () => show('vltown', 1.4, .1, .95) },
      { line: lineOf('rv_s55_suburb'), honest: false, words: ['郊区'], no: V('Mấy khối nhà ở chen nhau, có hàng cây và ghế dài nào của 郊区 đâu!', 'Blocks of flats side by side: no quiet house among the trees, so no 郊区!'), scene: () => show('vlblock', 1.4, .1, .95) },
    ],
  }))),
  rv_s55b_end: yard({
    who: 'wukong', read: true, apart: true, next: 'rv_s55c_intro', watch: () => ROOM, card: () => wonCard(ATLAS_B, g),
    enter: () => { show('vlborder', -2.8, -3.9, .95); an(-.5, -2.7, { r: .2, mood: 'cheer' }); xiao(1.5, -2.6, { r: -.2, mood: 'cheer' }); place(4.9, .6); tomorrow(...ATLAS_B); sfx.win(); },
    say: V('Ranh giới cũ hiện ra dưới ranh giới mới. Ngày xưa ngôi làng nằm trong bản đồ, rồi có người vẽ lại! Nghỉ ở đây hay đi tiếp?', 'An old boundary shows under the new one. The village was once on the map, and then somebody drew it again! Rest here, or go on?'),
  }),
};

// ---- Chapter 55C: A voice nearby ---------------------------------------------------------------------------------------------------------
const FOUR_C: Row = {
  front: one(0, 'vlfront', 'Dấu hỏi to ngay trước mắt, những cái khác mờ phía xa: 眼前的问题.', 'A big question right before somebody’s eyes, and others faint and far away: 眼前的问题.', .9),
  about: one(1, 'vlabout', 'Từ nhà tới công ty, đồng hồ chỉ 20, xê dịch hai bên một chút: 二十分钟左右.', 'From home to the office, and a clock that says 20, a little more or less: 二十分钟左右.', .9),
  around: one(2, 'vlaround', 'Ngôi nhà ở giữa, quán ăn nhỏ bốn phía: 周围.', 'A house in the middle, and small restaurants on every side: 周围.', .9),
  spare: spare(3),
};
const LINE_C = {
  around: V('我家周围有很多小饭馆: XUNG QUANH nhà mình có nhiều quán nhỏ.', '我家周围有很多小饭馆: there are many small restaurants AROUND my home.'), front: V('先解决眼前的问题: giải quyết vấn đề TRƯỚC MẮT đã.', '先解决眼前的问题: first the problem AT HAND.'), about: V('要二十分钟左右: mất KHOẢNG hai mươi phút.', '要二十分钟左右: it takes ABOUT twenty minutes.'),
  apart: V('我家距离地铁站只有五百米: nhà mình CÁCH ga tàu điện chỉ 500 mét.', '我家距离地铁站只有五百米: my home is only 500 metres FROM the station.'), km: V('我家离公司大概有五公里: nhà mình cách công ty khoảng năm KI-LÔ-MÉT.', '我家离公司大概有五公里: my home is about five KILOMETERS from the company.'), ten: V('走到地铁站大约需要十分钟: đi bộ tới ga mất KHOẢNG mười phút.', '走到地铁站大约需要十分钟: it takes ABOUT ten minutes to walk to the station.'),
};
const CALLS_C: Call[] = [
  { need: 'around', words: ['周围'], short: 'rv_s55_around', full: 'rv_s55_around_not', meant: LINE_C.around },
  { need: 'about', words: ['左右'], short: 'rv_s55_about', full: 'rv_s55_about_not', meant: LINE_C.about },
  { need: 'front', words: ['眼前'], short: 'rv_s55_front', full: 'rv_s55_front_not', meant: LINE_C.front },
];
const FAR: Row = {
  km: one(0, 'vlkm', 'Năm cột mốc từ nhà tới công ty, ghi 5 km: 五公里.', 'Five milestones from home to the company, and 5 km: 五公里.', .9),
  ten: one(1, 'vlten', 'Có người đi bộ tới ga, đồng hồ ghi khoảng 10: 大约十分钟.', 'Somebody walks to the station, and the clock says about 10: 大约十分钟.', .9),
  around: one(2, 'vlaround', 'Ngôi nhà ở giữa, quán ăn nhỏ bốn phía: 周围.', 'A house in the middle, and small restaurants on every side: 周围.', .9),
  apart: one(3, 'vlapart', 'Mũi tên hai đầu giữa ngôi nhà và ga tàu điện, 500 m: 距离.', 'An arrow with two heads between a house and a station, 500 m: 距离.', .9),
};
const FAR_CALLS: Call[] = [
  { need: 'ten', words: ['大约'], short: 'rv_s55_ten', full: 'rv_s55_ten_not', meant: LINE_C.ten },
  { need: 'apart', words: ['距离'], short: 'rv_s55_apart', full: 'rv_s55_apart_not', meant: LINE_C.apart },
  { need: 'km', words: ['公里'], short: 'rv_s55_km', full: 'rv_s55_km_not', meant: LINE_C.km },
];

let turnC = 0;
const askC = (): void => { (turnC === 1 ? xiao : an)(-3.6, .2, { r: .4, mood: turnC === 0 ? 'wave' : '' }); show((['vlatlas', 'vlkm', 'vlborder'] as const)[turnC] ?? 'vlborder', 3.6, -.3, .7); };
const doC = acts(() => turnC, ['vlqfar', 'vlkm', 'vlaround'], 'vllost');
const actC = (_: string[], right: boolean): void => { doC(right); if (right) turnC++; };
const ASKS_C: Errand[] = [
  { slots: [['知道', '距离'], ['车站', '公司'], ['多大', '多远']], want: ['距离', '车站', '多远'], about: ['距离', '车站', '远'], line: lineOf('rv_s55_ask_far'), does: actC,
    say: V('Dưới cái chấm có một bến xe! Hỏi Tiểu Mãn: CÁCH BẾN XE BAO XA?', 'There is a bus stop under the dot! Ask Xiaoman: HOW FAR IS IT TO THE BUS STOP?'), said: V('Trong ống nghe có tiếng bước chân: bạn ấy đang đếm.', 'There are footsteps in the receiver: she is counting.'),
    gag: got => told(got.join(''), `${{ 距离: 'Cách', 知道: 'Biết' }[got[0]]} ${{ 车站: 'bến xe', 公司: 'công ty' }[got[1]]} ${{ 多远: 'bao xa', 多大: 'to cỡ nào' }[got[2]]}?`, `${{ 距离: 'The distance to', 知道: 'Do you know' }[got[0]]} the ${{ 车站: 'bus stop', 公司: 'company' }[got[1]]}: ${{ 多远: 'how far', 多大: 'how big' }[got[2]]}?`, [
      V('“Biết!” Tiểu Mãn đáp, rồi thôi. Muốn hỏi khoảng CÁCH thì dùng 距离.', '“I do!” says Xiaoman, and that is that. To ask about the DISTANCE, use 距离.'), V('Bát Giới mặc áo vest đi làm. BẾN XE là 车站.', 'Pigsy puts on a tie and goes to work. The BUS STOP is 车站.'), V('Bát Giới dang tay đo cái bến xe. XA BAO NHIÊU là 多远.', 'Pigsy stretches out his arms to measure the bus stop. HOW FAR is 多远.')], got, ['距离', '车站', '多远']) },
  { slots: [['不到', '大约'], ['五', '九'], ['公里', '分钟']], want: ['大约', '五', '公里'], about: ['大约', '五', '公里'], line: lineOf('rv_s55_ask_five'), does: actC,
    say: V('Tiểu Mãn đếm được năm cột mốc, cộng thêm vài bước. Ghi lại: KHOẢNG NĂM KI-LÔ-MÉT.', 'Xiaoman has counted five milestones and a few steps more. Write it down: ABOUT FIVE KILOMETERS.'), said: V('Khoảng thôi cũng được! Số tròn thì dễ nhớ.', 'About is good enough! Round numbers are easy to remember.'),
    gag: got => told(got.join(''), `${{ 大约: 'Khoảng', 不到: 'Chưa tới' }[got[0]]} ${{ 五: 'năm', 九: 'chín' }[got[1]]} ${{ 公里: 'ki-lô-mét', 分钟: 'phút' }[got[2]]}.`, `${{ 大约: 'About', 不到: 'Less than' }[got[0]]} ${{ 五: 'five', 九: 'nine' }[got[1]]} ${{ 公里: 'kilometers', 分钟: 'minutes' }[got[2]]}.`, [
      V('Đi hết số ấy mà vẫn chưa tới nơi: bạn ấy đếm được HƠN năm cột một chút. KHOẢNG là 大约.', 'You walk all of it and are not there yet: she counted a little MORE than five. ABOUT is 大约.'), V('Bát Giới đi lố bốn cột mốc, rồi ngồi khóc. NĂM là 五.', 'Pigsy walks four milestones too far, and sits down to cry. FIVE is 五.'), V('Bát Giới nhìn đồng hồ thay vì nhìn cột mốc. KI-LÔ-MÉT là 公里.', 'Pigsy looks at his watch and not at the milestones. KILOMETERS are 公里.')], got, ['大约', '五', '公里']) },
  { slots: [['看看', '听听'], ['我', '你'], ['周围', '后面']], want: ['看看', '你', '周围'], about: ['看', '你', '周围'], line: lineOf('rv_s55_ask_look'), does: actC,
    say: V('Tiểu Mãn dừng chân, trời tối quá. Khuyên bạn ấy: HÃY NHÌN XUNG QUANH BẠN!', 'Xiaoman has stopped, for it is very dark. Tell her: LOOK AROUND YOU!'),
    gag: got => told(got.join(''), `Hãy ${{ 看看: 'nhìn', 听听: 'nghe' }[got[0]]} ${{ 周围: 'xung quanh', 后面: 'phía sau' }[got[2]]} ${{ 你: 'bạn', 我: 'mình' }[got[1]]}.`, `${{ 看看: 'Look', 听听: 'Listen' }[got[0]]} ${{ 周围: 'around', 后面: 'behind' }[got[2]]} ${{ 你: 'you', 我: 'me' }[got[1]]}.`, [
      V('Bát Giới bịt mắt, vểnh tai lên. NHÌN là 看.', 'Pigsy shuts his eyes and pricks up his ears. To LOOK is 看.'), V('Bạn ấy ở cách xa mà lại phải nhìn quanh MÌNH à? BẠN là 你.', 'She is miles away. How can she look around ME? YOU is 你.'), V('Bạn ấy quay lại phía sau, đâm sầm vào cây. XUNG QUANH là 周围.', 'She turns to look behind her, and walks into a tree. AROUND is 周围.')], got, ['看看', '你', '周围']) },
];

type Far = 'far' | 'mid' | 'near' | 'here';
/** The posts show what is really left. The voice says it roundly, and whatever is near enough to that is right. */
const POSTS: Spot<Far>[] = [
  { k: 'near', x: -4.2, open: 'vlqnear', full: 'vllnear', is: V('Biển này ghi 2.0 km.', 'This post says 2.0 km.') }, { k: 'far', x: -1.4, open: 'vlqfar', full: 'vllfar', is: V('Biển này ghi 9.8 km.', 'This post says 9.8 km.') },
  { k: 'here', x: 1.4, open: 'vlqhere', full: 'vllhere', is: V('Biển này ghi 0.0 km, có hình bến xe.', 'This post says 0.0 km, and shows a bus stop.') }, { k: 'mid', x: 4.2, open: 'vlqmid', full: 'vllmid', is: V('Biển này ghi 5.2 km.', 'This post says 5.2 km.') },
];
const DOWN: Told<Far>[] = [
  { need: 'far', key: 'rv_s55_dial_far', words: ['距离', '大约'], meant: V('Tiểu Mãn nói 距离车站大约十公里: CÁCH bến xe KHOẢNG mười ki-lô-mét.', 'Xiaoman said 距离车站大约十公里: ABOUT ten kilometers FROM the bus stop.'), said: V('9.8 là khoảng mười: đúng! Cái chấm co lại một chút.', '9.8 is about ten: right! The dot shrinks a little.') },
  { need: 'mid', key: 'rv_s55_dial_mid', words: ['公里', '左右'], meant: V('Tiểu Mãn nói 还有五公里左右: còn KHOẢNG năm KI-LÔ-MÉT.', 'Xiaoman said 还有五公里左右: ABOUT five KILOMETERS to go.'), said: V('5.2 cũng là khoảng năm! Chấm chỉ còn bằng quả trứng.', '5.2 is about five as well! The dot is no bigger than an egg.') },
  { need: 'near', key: 'rv_s55_dial_near', words: ['公里'], meant: V('Tiểu Mãn nói 只有两公里了: chỉ còn hai KI-LÔ-MÉT.', 'Xiaoman said 只有两公里了: only two KILOMETERS now.'), said: V('Còn hai cây số! Chấm bé như hạt đậu, bên dưới có gì đó màu xanh.', 'Two to go! The dot is a pea, and there is something blue under it.') },
  { need: 'here', key: 'rv_s55_dial_here', words: ['眼前'], meant: V('Tiểu Mãn nói 车站就在眼前: bến xe ở ngay TRƯỚC MẮT.', 'Xiaoman said 车站就在眼前: the bus stop is right BEFORE YOUR EYES.'), said: V('', '') },
];

const THREE: Record<string, Step> = {
  rv_s55c_intro: yard(halves(tell({
    who: 'villager', name: () => XIAO, line: () => 'rv_s55_close', next: 'rv_s55c_teach1', watch: ROOM,
    enter: () => { fresh(); show('vlborder', -3, -3.9, .82); an(-.8, -2.6, { r: .3, mood: 'wave' }); xiao(1.3, -2.5, { r: -.2, mood: 'wave' }); show('vlqfar', 3.6, -4, .7); place(4.9, .7); },
    text: () => V('Tiểu Mãn đang đi về phía giếng. Nhưng gần là bao nhiêu? An dựng biển cây số để dò trên bản đồ.', 'Xiaoman is walking towards the well. But how close is close? An puts up signposts, to follow her on the map.'),
  })), .5),
  rv_s55c_teach1: yard(teach({
    who: 'sandy', next: 'rv_s55c_signs',
    list: [
      { ch: '周', word: '周围', only: PARTS.周, say: V('冂 khung bao ở ngoài. Viết 吉 bên trong: 周, một vòng. 周 + 围 vây quanh: XUNG QUANH!', '冂, a frame, is outside. Write 吉 inside: 周, a full round. 周 + 围, to surround: AROUND!'), does: alone('vlaround') },
      { ch: '眼', word: '眼前', only: PARTS.眼, say: V('目 con mắt ở bên trái. Viết 艮: 眼, mắt. 眼 + 前 trước: ngay TRƯỚC MẮT!', '目, an eye, is on the left. Write 艮: 眼. 眼 + 前, in front: right BEFORE YOUR EYES!'), does: alone('vlfront') },
      { ch: '左', word: '左右', say: V('Bàn tay cầm thước 工: 左, trái. 左 + 右 phải: xê dịch hai bên một chút, KHOẢNG!', 'A hand with a ruler, 工: 左, left. 左 + 右, right: a little to either side, ABOUT!'), does: alone('vlabout') },
    ],
    after: V('左右 luôn đứng SAU con số: 二十分钟左右!', '左右 always comes AFTER the number: 二十分钟左右!'),
  }), .5),
  rv_s55c_signs: yard(impostor({
    who: 'sandy', words: ['周围', '眼前', '左右', '对面', '街道', '市区'], next: 'rv_s55c_hear1',
    say: V('Ba biển trên đường, một biển sai. Biển nào?', 'Three signs by the road, and one is wrong. Which?'),
    after: V('Biển đúng cả rồi! Trong ống nghe lại có tiếng.', 'Every sign is right! And there is the voice in the receiver again.'),
    rounds: [
      { said: V('Đúng! Quán ăn ở bốn phía: 周围. Thêm lượt nữa.', 'Right! Restaurants on every side: 周围. Once more.'), stands: [
        { hz: '左右', under: thing('vlabout', .9), no: V('Đồng hồ chỉ 20, xê dịch hai bên một chút: 左右 đúng rồi.', 'The clock says 20, a little more or less: 左右 is right.'), words: ['左右'] },
        { hz: '眼前', under: thing('vlaround', .9), lies: true, truth: '周围', words: ['眼前', '周围'] },
        { hz: '对面', under: thing('vlacross', .9), no: V('Quán ăn ở bên kia đường: 对面 đúng rồi.', 'The restaurant over the road: 对面 is right.'), words: ['对面'] },
      ] },
      { said: V('Đúng! Dấu hỏi ngay trước mũi: 眼前. Lượt cuối.', 'Right! A question under somebody’s very nose: 眼前. Last one.'), stands: [
        { hz: '左右', under: thing('vlfront', .9), lies: true, truth: '眼前', words: ['左右', '眼前'] },
        { hz: '街道', under: thing('vlstreet', .9), no: V('Mặt đường sạch bóng sau mưa: 街道 đúng rồi.', 'A street that shines after the rain: 街道 is right.'), words: ['街道'] },
        { hz: '周围', under: thing('vlaround', .9), no: V('Ngôi nhà ở giữa, quán ăn bốn phía: 周围 đúng rồi.', 'A house in the middle, restaurants all round: 周围 is right.'), words: ['周围'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '眼前', under: thing('vlfront', .9), no: V('Dấu hỏi to ngay trước mắt: 眼前 đúng rồi.', 'A big question right before the eyes: 眼前 is right.'), words: ['眼前'] },
        { hz: '市区', under: thing('vltown', .9), no: V('Nhà cao, xe buýt, tàu điện: 市区 đúng rồi.', 'Towers, a bus and the underground: 市区 is right.'), words: ['市区'] },
        { hz: '周围', under: thing('vlabout', .9), lies: true, truth: '左右', words: ['周围', '左右'] },
      ] },
    ],
  }), .5),
  rv_s55c_hear1: yard(hearFour({
    row: FOUR_C, calls: CALLS_C, next: 'rv_s55c_ink1', name: () => XIAO, stand: () => {},
    label: V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), button: V('Hình này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Tiểu Mãn vừa đi vừa kể chuyện cho đỡ sợ. Nghe rồi tới đúng hình!', 'Xiaoman tells stories as she walks, so as not to be afraid. Listen, and go to the right picture!'),
    after: V('Xung quanh, trước mắt, khoảng chừng: nghe rõ như bạn ấy đứng cạnh!', 'Around, at hand, about: as clear as if she stood beside you!'),
  }), .5),
  rv_s55c_ink1: yard(mend({
    who: 'tripitaka', words: ['周围', '眼前', '左右'], trace: true, hide: true, next: 'rv_s55c_teach2',
    get only() { return { 周: PARTS.周, 围: PARTS.围, 眼: PARTS.眼 }; },
    holes: [
      { hz: '看看周围', at: [2, 3], caption: V('nhìn xung quanh', 'look around'), line: '周围' },
      { hz: '在眼前', at: 1, caption: V('ở trước mắt', 'before your eyes'), line: '眼前' },
      { hz: '十分钟左右', at: [3, 4], caption: V('khoảng mười phút', 'about ten minutes'), line: '左右' },
    ],
    say: i => [V('Sương đêm làm mờ mấy tấm biển! “Nhìn XUNG QUANH”: 周, rồi 围.', 'The night mist has blurred the signs! “Look AROUND”: 周, then 围.'), V('“Ở TRƯỚC MẮT”: chữ 眼.', '“BEFORE YOUR EYES”: the character 眼.'), V('“KHOẢNG mười phút”: 左, rồi 右.', '“ABOUT ten minutes”: 左, then 右.')][i],
    after: V('Biển lại rõ. Bạn ấy hỏi: còn bao xa nữa?', 'The signs are clear again. And she asks: how much further?'),
  }), .5),
  rv_s55c_teach2: yard(teach({
    who: 'tripitaka', next: 'rv_s55c_read',
    list: [
      { ch: '距', word: '距离', only: PARTS.距, say: V('足 bàn chân ở bên trái. Viết 巨 to lớn: 距, cách. 距 + 离 rời: KHOẢNG CÁCH!', '足, a foot, is on the left. Write 巨, huge: 距, apart. 距 + 离, away from: the DISTANCE!'), does: alone('vlapart') },
      { ch: '里', word: '公里', say: V('田 ruộng trên, 土 đất dưới: 里, dặm đường. 公 chung + 里: KI-LÔ-MÉT!', '田, a field, over 土, earth: 里, a mile. 公, common to all + 里: a KILOMETER!'), does: alone('vlkm') },
      { ch: '约', word: '大约', only: PARTS.约, say: V('纟 sợi tơ ở bên trái. Viết 勺 cái muôi: 约, ước chừng. 大 + 约: KHOẢNG!', '纟, a thread, is on the left. Write 勺, a ladle: 约, to reckon. 大 + 约: ABOUT!'), does: alone('vlten') },
    ],
    after: V('大约 đứng TRƯỚC con số, 左右 đứng SAU: 大约五公里, 五公里左右!', '大约 comes BEFORE the number, and 左右 AFTER it: 大约五公里, 五公里左右!'),
  }), .5),
  rv_s55c_read: yard(readTo({
    who: 'sandy', name: V('Sổ đường của Tiểu Mãn', 'Xiaoman’s road book'), label: V('Đọc rồi tới đúng hình', 'Read and go there'), button: V('Dán ở đây', 'Stick it here'), words: ['周围', '距离', '公里', '大约'], row: FAR, next: 'rv_s55c_hear2',
    say: V('Bạn ấy gửi mấy trang sổ đường xuống giếng. Đọc từng trang: nó thuộc về hình nào?', 'She sends pages of her road book through the well. Read each one: which picture does it belong to?'),
    after: V('Sổ đường đủ trang rồi. Người đưa thư đo bằng chân!', 'The road book is complete. A mail carrier measures with her feet!'),
    notices: [
      { line: 'rv_s55_km', words: ['公里'], need: 'km', meant: LINE_C.km, said: V('Đúng: năm cột mốc! Trang tiếp theo.', 'Right: five milestones! Next page.') },
      { line: 'rv_s55_around', words: ['周围'], need: 'around', meant: LINE_C.around, said: V('Đúng: quán nhỏ bốn phía! Trang tiếp theo.', 'Right: small restaurants all round! Next page.') },
      { line: 'rv_s55_ten', words: ['大约'], need: 'ten', meant: LINE_C.ten, said: V('Đúng: đi bộ khoảng mười phút! Còn một trang.', 'Right: about ten minutes on foot! One left.') },
      { line: 'rv_s55_apart', words: ['距离'], need: 'apart', meant: LINE_C.apart, said: V('', '') },
    ],
  }), .5),
  rv_s55c_hear2: yard(hearFour({
    row: FAR, calls: FAR_CALLS, next: 'rv_s55c_say', name: () => XIAO, stand: () => {},
    label: V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), button: V('Hình này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Bạn ấy vừa thở vừa đọc số. Nghe rồi tới đúng hình!', 'She is out of breath, and reads out numbers. Listen, and go to the right picture!'),
    after: V('Mét, ki-lô-mét, phút: không lẫn con số nào!', 'Metres, kilometres, minutes: you never mixed them up!'),
  }), .5),
  rv_s55c_say: yard(counted(() => { turnC = 0; }, errands(beside(askC), {
    who: 'wukong', words: ['距离', '车站', '远', '大约', '五', '公里', '看', '你', '周围'], whole: true, next: 'rv_s55c_ink2',
    after: V('“Mình thấy rồi! Có một hàng biển cây số!”', '“I can see it! There is a row of signposts!”'), rounds: ASKS_C,
  })), .5),
  rv_s55c_ink2: yard(mend({
    who: 'tripitaka', words: ['距离', '公里', '大约'], hide: true, next: 'rv_s55c_dial',
    get only() { return { 距: PARTS.距, 离: PARTS.离, 约: PARTS.约 }; },
    holes: [
      { hz: '距离车站', at: [0, 1], caption: V('cách bến xe', 'from the bus stop'), line: '距离' },
      { hz: '五公里', at: [1, 2], caption: V('năm ki-lô-mét', 'five kilometers'), line: '公里' },
      { hz: '大约十米', at: [0, 1], caption: V('khoảng mười mét', 'about ten metres'), line: '大约' },
    ],
    say: i => [V('Viết lên biển cây số, từ trí nhớ! “CÁCH bến xe”: 距, rồi 离.', 'Write on the signposts, from memory! “FROM the bus stop”: 距, then 离.'), V('“Năm KI-LÔ-MÉT”: 公, rồi 里.', '“Five KILOMETERS”: 公, then 里.'), V('“KHOẢNG mười mét”: 大, rồi 约.', '“ABOUT ten metres”: 大, then 约.')][i],
    after: V('Biển viết xong. Giờ thì đếm ngược!', 'The signs are written. Now for the countdown!'),
  }), .5),
  rv_s55c_dial: yard(calling(filling(POSTS, DOWN, {
    label: V('Nghe rồi bật biển', 'Listen and light it'), words: ['距离', '大约', '公里', '左右', '眼前'], next: 'rv_s55c_pig', button: V('Bật biển này', 'Light this one'), slip: 'vllost',
    say: V('Biển ghi số thật, còn Tiểu Mãn chỉ nói KHOẢNG chừng. Bật tấm biển gần đúng nhất!', 'The posts show the exact number, and Xiaoman only says ABOUT how far. Light the post that comes closest!'),
    oops: V('La bàn quay tít, cái chấm phình to trở lại!', 'The compass spins, and the dot swells up again!'),
    after: V('Cái chấm co lại, co lại, rồi biến mất. Bên dưới nó là một bến xe buýt!', 'The dot shrinks and shrinks, and is gone. And under it stands a bus stop!'),
  })), .5),
  rv_s55c_pig: yard(readable(lies({
    words: ['周围', '左右', '公里', '大约'], next: 'rv_s55c_film',
    say: V('Lượt hai: Bát Giới đọc sổ đường. Hắn đọc có khớp với hình không? Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: Pigsy reads from the road book. Does it fit the picture? If so, walk to 对. If not, to 不对!'),
    after: V('Bát Giới ngồi phịch xuống ghế bến xe: “Tới nơi là tốt rồi.”', 'Pigsy drops onto the bench of the bus stop. “The best part of a journey.”'),
    rounds: [
      { line: lineOf('rv_s55_around'), honest: false, words: ['周围'], no: V('Chỉ có một dấu hỏi ngay trước mắt, quán ăn 周围 ở đâu!', 'There is a question right before somebody’s eyes, and no restaurants 周围!'), scene: () => show('vlfront', 1.4, .1, .95) },
      { line: lineOf('rv_s55_km'), honest: true, words: ['公里'], no: V('Năm cột mốc, ghi rõ 5 km: 五公里 là đúng!', 'Five milestones, and 5 km: 五公里 is true!'), scene: () => show('vlkm', 1.4, .1, .95) },
      { line: lineOf('rv_s55_ten'), honest: true, words: ['大约'], no: V('Đi bộ tới ga, đồng hồ ghi khoảng 10: 大约十分钟 là đúng!', 'On foot to the station, and about 10 on the clock: 大约十分钟 is true!'), scene: () => show('vlten', 1.4, .1, .95) },
      { line: lineOf('rv_s55_about'), honest: false, words: ['左右'], no: V('Hình ghi 500 mét, làm gì có 二十分钟左右!', 'The picture says 500 metres. There is no 二十分钟左右 in it!'), scene: () => show('vlapart', 1.4, .1, .95) },
    ],
  })), .5),
  rv_s55c_film: yard(halves(tell({
    who: 'villager', name: () => XIAO, line: () => 'rv_s55_bus', next: 'rv_s55c_end', watch: ROOM,
    enter: () => { show('vlstop', -4.2, -3.7, .8); show('vlbus', -1.6, -4.4, .85); an(-.1, -2.6, { r: -.4, mood: 'wave' }); xiao(1.8, -2.5, { r: -.4 }); place(4.9, .7); sfx.good(); },
    text: () => V('Một chiếc xe buýt đỏ dừng ở cái bến không có trên bản đồ nào. Nhưng tấm biển ghi nơi tới thì trống trơn.', 'A red bus pulls up at a stop that is on no map. But the board that should say where it goes is blank.'),
  })), .55),
  rv_s55c_end: yard({
    who: 'wukong', read: true, apart: true, next: 'rv_s56a_intro', watch: () => ROOM, card: () => wonCard(ATLAS_C, g),
    buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('rv_s55a_intro') }],
    enter: () => { show('vlroute', -2.8, -3.9, .95); an(-.5, -2.7, { r: .2, mood: 'cheer' }); xiao(1.5, -2.6, { r: -.2, mood: 'cheer' }); place(4.9, .6); tomorrow(...ATLAS_C); sfx.win(); later(.6, () => say(lineOf('rv_s55_bus'))); },
    say: V('Đường tới làng đã vẽ xong, và chuyến xe cuối đang đợi! Nhưng nó đi đâu, khi tấm biển trống trơn? Hôm khác mình lên xe nhé!', 'The way to the village is on the map, and the last bus is waiting! But where does it go, with nothing on its board? Let’s get on another day!'),
  }, .55),
};

for (const [steps, from] of [[ONE, 'rv_s55a_intro'], [TWO, 'rv_s55b_intro'], [THREE, 'rv_s55c_intro']] as const) onMeadow(steps, from, V('Làng dưới dấu chấm', 'A village under a dot'));
