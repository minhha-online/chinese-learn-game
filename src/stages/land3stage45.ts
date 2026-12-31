// Two sisters, one sleeve (design/stage-45-plan.md): Stage 45, in the kitchen the older voice came from.
// Chapter 45A finds out who is speaking in the family album. Chapter 45B puts the family's pictures on their years, counted from a pin.
// Chapter 45C counts days and years from a pinned page, and peels a new picture off an older one.
import { say, sfx } from '../audio';
import { lineOf } from '../content/content';
import type { Both } from '../game/types';
import { PARTS, wonCard } from '../play/cards';
import { byEar, type Heard } from '../play/craft';
import { mend } from '../play/mend';
import { order as errands, type Errand } from '../play/order';
import { V, g, paint, q, solved, to, type Step, type Target } from '../play/play';
import { clearCloth, spread, type Guest, type Thing } from '../world/picnic';
import { burst } from '../world/scene';
import { craft, fresh, gaps, impostor, lies, poof, show, teach } from './feast';
import { counted, one, readTo, told } from './journey';
import { at, beside, readable } from './lost';
import { hour, later, onMeadow, place, put, tell, tomorrow } from './picnic';
import { both, halves } from './school';
import { ROOM, hears, shine, thing } from './shop';
import { FOUR, hearFour, type Call, type Row } from './stop';

/** The new words of the three chapters (20 HSK 3 entries). */
export const ALBUM_A = ['阿姨', '叔叔', '老人', '老', '年轻', '男人', '女人'];
export const ALBUM_B = ['大人', '姐妹', '夫妻', '爱人', '结婚', '出生', '前年'];
export const ALBUM_C = ['前天', '后年', '后天', '以前', '以后', '旧'];

const SISTER = V('Chị của cô Lâm', 'Lin’s sister'), VOICE = V('Giọng trong album', 'A voice in the album');
const GOLD = [0xffc23a, 0xfff1cf, 0xff8a2a], X4 = [-4.2, -1.4, 1.4, 4.2] as const;

/** In the kitchen with the album. */
const kitchen = (s: Step): Step => { const { enter } = s; return at('album')(Object.assign(s, { enter: () => { hour(.3); enter?.(); } })); };
const elder = (x: number, z: number, more: Partial<Guest> = {}): void => put('linsis', x, z, more);
const an = (x: number, z: number, more: Partial<Guest> = {}): void => put('an', x, z, more);
const pig = (x: number, z: number, more: Partial<Guest> = {}): void => put('pigsy', x, z, more);
/** Shows one thing alone while a character is taught. */
const alone = (what: Thing, size = 1.1) => (): void => { clearCloth(); show(what, 0, -2, size); shine(); };
/** The same four things, standing in another order. */
const moved = (row: Row, ids: string[]): Row => Object.fromEntries(ids.map((id, i) => [id, { ...row[id], x: X4[i] }]));
/** What stands beside a request, and what comes of it: right makes An glad, wrong sends in Pigsy. */
const acts = (turn: { n: number }, good: readonly Thing[], bad: readonly Thing[]) => (_: string[], right: boolean): void => {
  clearCloth(); if (right) an(-1.5, .3, { r: .4, mood: 'cheer' }); else pig(-1.4, .3, { r: .3, mood: 'angry' });
  show((right ? good : bad)[turn.n], 1.4, 0, .9); poof(right); if (right) turn.n++;
};
const asking = (turn: { n: number }, things: readonly Thing[]) => (): void => { an(-3.5, .2, { r: .4, mood: turn.n === 1 ? '' : 'wave' }); show(things[Math.min(turn.n, things.length - 1)], 3.6, -.3, .75); };

// ---- Chapter 45A: Who is speaking ---------------------------------------------------------------------------------------------------------------
/** The strokes of 力 in 男, as 田 is left standing. */
const STRENGTH = [5, 6];
const FAMILY: Row = {
  aunt: one(0, 'alauntie', 'Cô mang giỏ quả tới cửa, em bé giơ tay đón: 阿姨.', 'She comes to the door with a basket, and a child runs up to her: 阿姨.', .95),
  uncle: one(1, 'aluncle', 'Chú ngồi trên ghế, dưới mái nhà mình: 叔叔在家.', 'He sits on the sofa, under his own roof: 叔叔在家.', .95),
  elder: one(2, 'aloldster', 'Bà chống gậy đi trước, hai người trẻ đứng chờ: 老人.', 'With her stick she goes first, and two younger ones wait: 老人.', .95),
  pal: one(3, 'alpal', 'Ngày bé chụp chung, giờ vẫn khoác vai nhau: 老朋友.', 'In one picture as boys, and still arm in arm: 老朋友.', .95),
};
const TOLD_A = {
  aunt: V('Câu này là 阿姨来了: CÔ tới rồi.', 'It says 阿姨来了: AUNTIE is here.'), uncle: V('Câu này là 叔叔在家: CHÚ ở nhà.', 'It says 叔叔在家: UNCLE is at home.'),
  elder: V('Câu này là 请让老人先走: nhường NGƯỜI GIÀ đi trước.', 'It says 请让老人先走: let the OLD PERSON go first.'), pal: V('Câu này là 他是我的老朋友: ông ấy là bạn CŨ của tôi.', 'It says 他是我的老朋友: he is my OLD friend.'),
};
const FAMILY_CALLS: Call[] = [
  { need: 'elder', words: ['老人'], short: 'l3s45_elder', full: 'l3s45_elder_not', meant: TOLD_A.elder },
  { need: 'aunt', words: ['阿姨'], short: 'l3s45_aunt', full: 'l3s45_aunt_not', meant: TOLD_A.aunt },
  { need: 'pal', words: ['老'], short: 'l3s45_pal', full: 'l3s45_pal_not', meant: TOLD_A.pal },
  { need: 'uncle', words: ['叔叔'], short: 'l3s45_uncle', full: 'l3s45_uncle_not', meant: TOLD_A.uncle },
];
const PEOPLE: Row = {
  dad: one(0, 'aldad', 'Em bé chỉ người đàn ông có ria: 那个男人.', 'The child points at the man with the moustache: 那个男人.', .95),
  elder: one(1, 'aloldster', 'Đây là 老人, người già. Không ai nhắc tới bà.', 'This is a 老人, an old person. Nobody spoke of her.', .95),
  young: one(2, 'alyoung', 'Bánh sinh nhật có số 20: 年轻.', 'Her birthday cake says 20: 年轻.', .95),
  mum: one(3, 'almum', 'Em bé chỉ người phụ nữ tóc dài: 那个女人.', 'The child points at the woman with long hair: 那个女人.', .95),
};
const PEOPLE_CALLS: Call[] = [
  { need: 'young', words: ['年轻'], short: 'l3s45_young', full: 'l3s45_young_not', meant: V('她很年轻: cô ấy rất TRẺ.', '她很年轻: she is very YOUNG.') },
  { need: 'mum', words: ['女人'], short: 'l3s45_woman', full: 'l3s45_woman_not', meant: V('那个女人是我妈妈: NGƯỜI PHỤ NỮ kia là mẹ mình.', '那个女人是我妈妈: that WOMAN is my mum.') },
  { need: 'dad', words: ['男人'], short: 'l3s45_man', full: 'l3s45_man_not', meant: V('那个男人是我爸爸: NGƯỜI ĐÀN ÔNG kia là bố mình.', '那个男人是我爸爸: that MAN is my dad.') },
];

const turnA = { n: 0 }, GOOD_A = ['aluncle', 'aloldster', 'alyoung'] as const, BAD_A = ['cat', 'dog', 'alturned'] as const;
const DOOR_ASKS: Errand[] = [
  { slots: [['小猫', '叔叔'], ['在', '不在'], ['学校', '家']], want: ['叔叔', '在', '家'], about: ['叔叔', '在', '家'], line: lineOf('l3s45_uncle'), does: acts(turnA, GOOD_A, BAD_A),
    say: V('Có người gõ cửa tìm chú, mà chú đang ngồi trên ghế. Nói: CHÚ Ở NHÀ!', 'Somebody knocks and asks for uncle, who sits on the sofa. Say: UNCLE IS AT HOME!'), said: V('Khách vào nhà. Bà cụ chống gậy cũng muốn ra cửa, nhưng ai cũng chen!', 'The guest comes in. The old lady wants to get to the door, but everybody pushes!'),
    gag: got => told(got.join(''), `${{ 叔叔: 'Chú', 小猫: 'Mèo con' }[got[0]]} ${{ 在: 'ở', 不在: 'không ở' }[got[1]]} ${{ 家: 'nhà', 学校: 'trường' }[got[2]]}.`, `${{ 叔叔: 'Uncle', 小猫: 'The kitten' }[got[0]]} is ${{ 在: '', 不在: 'not ' }[got[1]]}at ${{ 家: 'home', 学校: 'school' }[got[2]]}.`, [
      V('Mèo con ra mở cửa, khách bắt tay nó luôn! CHÚ là 叔叔.', 'The kitten opens the door, and the guest shakes its paw! UNCLE is 叔叔.'), V('Khách quay về, còn chú ngồi ngay sau cửa! Ở là 在, bỏ 不 đi.', 'The guest goes away, with uncle right behind the door! He IS there: 在, without 不.'), V('Khách chạy tới trường, gặp mỗi bác bảo vệ. NHÀ là 家.', 'The guest runs to the school, and finds only the guard. HOME is 家.')], got, ['叔叔', '在', '家']) },
  { slots: [['请让', '别让'], ['小狗', '老人'], ['先吃', '先走']], want: ['请让', '老人', '先走'], about: ['让', '老人', '走'], line: lineOf('l3s45_elder'), does: acts(turnA, GOOD_A, BAD_A),
    say: V('Nói với mọi người: XIN NHƯỜNG NGƯỜI GIÀ ĐI TRƯỚC!', 'Tell everybody: PLEASE LET THE OLD PERSON GO FIRST!'), said: V('Ai cũng nép sang một bên. Bà hỏi về cô gái có bánh sinh nhật số 20.', 'Everybody steps aside. She asks about the young lady with the 20 on her cake.'),
    gag: got => told(got.join(''), `${{ 请让: 'Xin nhường', 别让: 'Đừng để' }[got[0]]} ${{ 老人: 'người già', 小狗: 'cún con' }[got[1]]} ${{ 先走: 'đi trước', 先吃: 'ăn trước' }[got[2]]}.`, `${{ 请让: 'Please let', 别让: 'Don’t let' }[got[0]]} the ${{ 老人: 'old person', 小狗: 'puppy' }[got[1]]} ${{ 先走: 'go', 先吃: 'eat' }[got[2]]} first.`, [
      V('Cả đám khóa luôn cửa lại! Mời lịch sự là 请.', 'They lock the door at once! To ask politely, say 请.'), V('Cún con oai vệ đi đầu, bà cụ vẫn đứng chờ. NGƯỜI GIÀ là 老人.', 'The puppy marches out in front, and she still waits. An OLD PERSON is 老人.'), V('Bà được mời bát mì, mà bà chỉ muốn ra cửa! ĐI là 走.', 'She gets a bowl of noodles, but she only wants the door! To GO is 走.')], got, ['请让', '老人', '先走']) },
  { slots: [['我阿姨', '我的车'], ['不', '很'], ['年轻', '贵']], want: ['我阿姨', '很', '年轻'], about: ['阿姨', '很', '年轻'], line: lineOf('l3s45_wyoung'), does: acts(turnA, GOOD_A, BAD_A),
    say: V('Trả lời bà giúp em bé trong ảnh: DÌ CỦA CHÁU RẤT TRẺ!', 'Answer for the child in the picture: MY AUNTIE IS VERY YOUNG!'),
    gag: got => told(got.join(''), `${{ 我阿姨: 'Dì của cháu', 我的车: 'Xe của cháu' }[got[0]]} ${{ 很: 'rất', 不: 'không' }[got[1]]} ${{ 年轻: 'trẻ', 贵: 'đắt' }[got[2]]}.`, `My ${{ 我阿姨: 'auntie', 我的车: 'car' }[got[0]]} is ${{ 很: 'very', 不: 'not' }[got[1]]} ${{ 年轻: 'young', 贵: 'expensive' }[got[2]]}.`, [
      V('Bà ngó ra sân tìm cái xe. DÌ là 阿姨.', 'She looks for a car in the yard. AUNTIE is 阿姨.'), V('Cô gái phồng má, khung ảnh quay ngoắt đi! RẤT là 很.', 'The lady puffs out her cheeks, and her frame swings round! VERY is 很.'), V('Bà rút ví hỏi giá bao nhiêu! TRẺ là 年轻.', 'She takes out her purse and asks how much! YOUNG is 年轻.')], got, ['我阿姨', '很', '年轻']) },
];

/** The four who could be speaking of Lin. They change places after every voice. */
type Sayer = 'gran' | 'sis' | 'kid' | 'friend';
const SAYER: Record<Sayer, { what: Thing; is: Both }> = {
  gran: { what: 'algran', is: V('Chấm đỏ ở TRÊN ngôi sao: đây là mẹ của Lâm.', 'The red dot is ABOVE the star: this is Lin’s mother.') },
  sis: { what: 'alsis', is: V('Chấm đỏ ở BÊN CẠNH ngôi sao: đây là chị của Lâm.', 'The red dot is BESIDE the star: this is Lin’s sister.') },
  kid: { what: 'alkid', is: V('Chấm đỏ ở DƯỚI người chị: đây là con của chị ấy.', 'The red dot is BELOW the sister: this is the sister’s child.') },
  friend: { what: 'alfriend', is: V('Đường chấm chấm, ở ngoài gia đình: đây là bạn của Lâm.', 'A dotted line, outside the family: this is Lin’s friend.') },
};
const PLACES = ['one', 'two', 'three', 'four'] as const, AROUND: Sayer[][] = [['sis', 'kid', 'gran', 'friend'], ['kid', 'friend', 'sis', 'gran'], ['friend', 'gran', 'kid', 'sis'], ['gran', 'sis', 'friend', 'kid']];
const VOICES: { who: Sayer; words: string[]; short: string; full: string; meant: Both }[] = [
  { who: 'friend', words: ['老'], short: 'l3s45_wfriend', full: 'l3s45_wfriend_not', meant: V('Người nói gọi Lâm là 老朋友, bạn CŨ.', 'The speaker calls Lin 老朋友, an OLD friend.') },
  { who: 'kid', words: ['阿姨'], short: 'l3s45_wkid', full: 'l3s45_wkid_not', meant: V('Người nói gọi Lâm là 我阿姨, DÌ của mình.', 'The speaker calls Lin 我阿姨, my AUNTIE.') },
  { who: 'gran', words: ['女人'], short: 'l3s45_wgran', full: 'l3s45_wgran_not', meant: V('Người nói gọi Lâm là 我女儿, CON GÁI mình.', 'The speaker calls Lin 我女儿, my DAUGHTER.') },
  { who: 'kid', words: ['年轻', '阿姨'], short: 'l3s45_wyoung', full: 'l3s45_wyoung_not', meant: V('Người nói bảo 我阿姨很年轻: DÌ của mình rất trẻ.', 'The speaker says 我阿姨很年轻: my AUNTIE is very young.') },
];
let turn = 0;
const around = (): void => { clearCloth(); AROUND[turn].forEach((k, i) => show(SAYER[k].what, X4[i], .1, .95)); show('allin', 0, -4.6, 1); };
const whoStep = (): Step => {
  const s = byEar(craft, {
    who: 'villager', kind: 'T10', words: ['老', '阿姨', '女人', '年轻'], from: [2.8, 4.8], folk: [], next: 'l3s45a_pig', watch: FOUR, enter: () => { turn = 0; around(); }, calm: () => { turn++; around(); },
    spots: Object.fromEntries(PLACES.map((d, i) => [d, { x: X4[i], z: 1, y: 4.1, button: V('Người này đang nói', 'This one is speaking') }])),
    say: V('Ai cũng nói về Lâm, ngôi sao vàng trong ảnh. Nhìn chấm đỏ xem mỗi người là gì của Lâm, rồi tìm người đang nói!', 'They all speak of Lin, the gold star. The red dot shows what each one is to her. Listen, and find the one who is speaking!'),
    after: () => V('Con của chị, mẹ và bạn đều đã nói. Chỉ khung của người chị là im lặng...', 'The child, the mother and the friend have spoken. Only the sister’s frame never said a word...'),
    rounds: () => VOICES.map((v, r): Heard => ({ line: hears(v.short, v.full), need: PLACES[AROUND[r].indexOf(v.who)], words: v.words, win: () => sfx.good(), next: V('Đúng người rồi! Mấy khung ảnh đổi chỗ, nghe giọng tiếp theo!', 'That is who it was! The frames change places. Listen to the next voice!'), wrong: id => both(SAYER[AROUND[r][PLACES.indexOf(id as typeof PLACES[number])]].is, v.meant) })),
  });
  const { go } = s;
  // A wrong frame swings round and shows its back for a moment.
  s.go = () => go!().map(t => t.no ? { ...t, act: () => { t.act?.(); const i = PLACES.indexOf(t.id as typeof PLACES[number]), now = turn; around(); spread.delete(SAYER[AROUND[turn][i]].what); show('alturned', X4[i], .1, .95); later(2.6, () => { if (turn === now && !q.done) around(); }); } } : t);
  return readable(Object.assign(s, { label: V('Nghe rồi tìm người đang nói', 'Listen and find who is speaking'), name: () => VOICE }));
};

const ONE: Record<string, Step> = {
  l3s45a_intro: kitchen(halves(tell({
    who: 'villager', name: () => SISTER, line: () => 'l3s45_mysis', next: 'l3s45a_teach1', watch: ROOM,
    enter: () => { fresh(); show('altwins', -1.75, -3.4, .72); elder(.2, -2.6, { r: -.3, mood: 'wave' }); an(1.3, -2.4, { r: -.2 }); pig(2.5, -2.6, { r: -.4 }); place(4.9, .7); },
    text: () => V('Giọng gọi “em gái” vọng ra từ gian bếp treo đầy ảnh gia đình. Hai chị em mặc áo giống hệt nhau, chụp chung một tấm. “Rồi em tôi thành thợ ảnh của cả thị trấn,” người chị nói, “và từ đó, trong album chỉ còn một người.”', 'The voice that said “little sister” comes from a kitchen full of family photos. Two sisters in the very same coat share one picture. “Then my sister became the town’s photographer,” says the elder one, “and from that day the album shows only one of us.”'),
  }))),
  l3s45a_teach1: kitchen(teach({
    who: 'sandy', next: 'l3s45a_read',
    list: [
      { ch: '姨', word: '阿姨', only: [3, 4, 5, 6, 7, 8], say: V('Bộ nữ 女 ở bên trái. Viết phần bên phải: 阿姨, CÔ, DÌ!', 'A woman 女 is on the left. Write the right side: 阿姨, AUNTIE!'), does: alone('alauntie') },
      { ch: '叔', word: '叔叔', only: [6, 7], say: V('Bên phải là bàn tay 又, hai nét. Nói hai lần: 叔叔, CHÚ!', 'On the right goes a hand 又, two strokes. Say it twice: 叔叔, UNCLE!'), does: alone('aluncle') },
      { ch: '老', word: '老人', say: V('Sáu nét, người tóc dài chống gậy: 老, GIÀ. 老人, NGƯỜI GIÀ!', 'Six strokes, somebody with long hair and a stick: 老, OLD. 老人, an OLD PERSON!'), does: alone('aloldster') },
      { ch: '老', word: '老', say: V('Viết lại 老 nhé! 老朋友 không phải bạn già, mà là bạn CŨ, quen đã lâu!', 'Write 老 once more! A 老朋友 need not be aged: it is an OLD friend, known for long!'), does: alone('alpal') },
    ],
    after: V('老人 là người già. 老朋友 là bạn quen đã lâu, trẻ con cũng có!', '老人 is an old person. A 老朋友 is a friend of many years, and even a child can have one!'),
  })),
  l3s45a_read: kitchen(readTo({
    who: 'sandy', name: V('Dòng chữ sau ảnh', 'The back of a photo'), label: V('Đọc rồi tới đúng ảnh', 'Read and go there'), button: V('Dán ở đây', 'Stick it here'), words: ['阿姨', '叔叔', '老人', '老'], row: FAMILY, next: 'l3s45a_hear1',
    say: V('Mấy dòng chú thích rơi khỏi album. Đọc từng dòng rồi dán lại đúng ảnh!', 'The captions fell out of the album. Read each one, and stick it to the right picture!'),
    after: V('Trang đầu đã đủ chữ. Ơ, trong album có tiếng nói!', 'The first page has its words again. But listen, there are voices in the album!'),
    notices: [
      { line: 'l3s45_uncle', words: ['叔叔'], need: 'uncle', meant: TOLD_A.uncle, said: V('Đúng chú rồi! Dòng tiếp theo.', 'That is uncle! Next caption.') },
      { line: 'l3s45_pal', words: ['老'], need: 'pal', meant: TOLD_A.pal, said: V('Đúng đôi bạn cũ! Dòng tiếp theo.', 'The old friends! Next caption.') },
      { line: 'l3s45_aunt', words: ['阿姨'], need: 'aunt', meant: TOLD_A.aunt, said: V('Đúng cô rồi! Còn một dòng.', 'That is auntie! One caption left.') },
      { line: 'l3s45_elder', words: ['老人'], need: 'elder', meant: TOLD_A.elder, said: V('', '') },
    ],
  })),
  l3s45a_hear1: kitchen(hearFour({
    row: moved(FAMILY, ['pal', 'elder', 'uncle', 'aunt']), calls: FAMILY_CALLS, next: 'l3s45a_ink1', name: () => SISTER, stand: () => {},
    label: V('Nghe rồi tìm đúng ảnh', 'Listen and find it'), button: V('Ảnh này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Người chị kể chuyện từng tấm ảnh. Nghe rồi tới đúng tấm!', 'The sister has a story for every picture. Listen, and go to the right one!'),
    after: V('Bạn nhận ra cả nhà rồi! Giờ xem mấy cái nhãn.', 'You know the whole family! Now for the labels.'),
  })),
  l3s45a_ink1: kitchen(mend({
    who: 'tripitaka', words: ['阿姨', '叔叔', '老人', '老'], trace: true, hide: true, next: 'l3s45a_teach2',
    get only() { return { 姨: [3, 4, 5, 6, 7, 8], 叔: [6, 7], ...gaps({ 老: [4, 5] }) }; },
    holes: [
      { hz: '阿姨来了', at: 1, caption: V('cô tới rồi', 'auntie is here'), line: '阿姨' },
      { hz: '叔叔在家', at: [0, 1], caption: V('chú ở nhà', 'uncle is at home'), line: '叔叔' },
      { hz: '让老人先走', at: 1, caption: V('nhường người già đi trước', 'let the old person go first'), line: '老人' },
      { hz: '我的老朋友', at: 2, caption: V('bạn cũ của tôi', 'my old friend'), line: '老' },
    ],
    say: i => [V('Hơi nồi canh làm nhòe nhãn! “Cô tới rồi”: thiếu 姨.', 'Steam from the soup got at the labels! “Auntie is here”: 姨 is missing.'), V('“Chú ở nhà”: thiếu 叔, viết hai lần.', '“Uncle is at home”: 叔 is missing, twice.'), V('“Nhường người già đi trước”: thiếu 老.', '“Let the old person go first”: 老 is missing.'), V('“Bạn cũ của tôi”: lại là 老.', '“My old friend”: 老 once more.')][i],
    after: V('Nhãn khô rồi. Trang sau toàn người lạ!', 'The labels are dry. The next page is full of strangers!'),
  })),
  l3s45a_teach2: kitchen(teach({
    who: 'tripitaka', next: 'l3s45a_signs',
    list: [
      { ch: '轻', word: '年轻', only: [4, 5, 6, 7, 8], say: V('Xe 车 ở bên trái. Viết phần bên phải: 轻, NHẸ. Năm tháng 年 còn nhẹ: 年轻, TRẺ!', 'A cart 车 is on the left. Write the right side: 轻, LIGHT. Her years 年 weigh little: 年轻, YOUNG!'), does: alone('alyoung') },
      { ch: '男', word: '男人', only: STRENGTH, say: V('Ruộng 田 ở trên. Viết sức 力 ở dưới: 男人, ĐÀN ÔNG!', 'A field 田 is on top. Write strength 力 below: 男人, a MAN!'), does: alone('aldad') },
      { ch: '女', word: '女人', say: V('Ba nét: 女. Thêm 人: 女人, PHỤ NỮ!', 'Three strokes: 女. Add 人: 女人, a WOMAN!'), does: alone('almum') },
    ],
    after: V('男人 là đàn ông, 女人 là phụ nữ. 年轻 là trẻ, ngược với 老!', '男人 is a man, 女人 a woman. 年轻 is young, the opposite of 老!'),
  })),
  l3s45a_signs: kitchen(impostor({
    who: 'sandy', words: ['年轻', '男人', '女人', '叔叔', '老人'], next: 'l3s45a_hear2',
    say: V('Bát Giới dán nhãn giúp, và dán nhầm một tấm. Tấm nào?', 'Pigsy helped with the labels, and got one wrong. Which?'),
    after: V('Nhãn nào cũng đúng. Trong ảnh lại có tiếng nói!', 'Every label is right. And the pictures are talking again!'),
    rounds: [
      { said: V('Đúng! Bánh sinh nhật số 20: 年轻. Thêm lượt nữa.', 'Right! A cake with 20 on it: 年轻. Once more.'), stands: [
        { hz: '男人', under: thing('aldad', .95), no: V('Em bé chỉ người có ria: 男人 đúng rồi.', 'The child points at a man: 男人 is right.'), words: ['男人'] },
        { hz: '老人', under: thing('alyoung', .95), lies: true, truth: '年轻', words: ['年轻', '老人'] },
        { hz: '女人', under: thing('almum', .95), no: V('Em bé chỉ người tóc dài: 女人 đúng rồi.', 'The child points at a woman: 女人 is right.'), words: ['女人'] },
      ] },
      { said: V('Đúng! Em bé chỉ một 男人. Lượt cuối.', 'Right! The child points at a 男人. Last one.'), stands: [
        { hz: '女人', under: thing('aldad', .95), lies: true, truth: '男人', words: ['男人', '女人'] },
        { hz: '叔叔', under: thing('aluncle', .95), no: V('Chú ngồi ở nhà: 叔叔 đúng rồi.', 'Uncle, at home: 叔叔 is right.'), words: ['叔叔'] },
        { hz: '年轻', under: thing('alyoung', .95), no: V('Bánh sinh nhật số 20: 年轻 đúng rồi.', 'A cake with 20 on it: 年轻 is right.'), words: ['年轻'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '年轻', under: thing('alyoung', .95), no: V('Bánh sinh nhật số 20: 年轻 đúng rồi.', 'A cake with 20 on it: 年轻 is right.'), words: ['年轻'] },
        { hz: '老人', under: thing('aloldster', .95), no: V('Bà chống gậy: 老人 đúng rồi.', 'She walks with a stick: 老人 is right.'), words: ['老人'] },
        { hz: '男人', under: thing('almum', .95), lies: true, truth: '女人', words: ['女人', '男人'] },
      ] },
    ],
  })),
  l3s45a_hear2: kitchen(hearFour({
    row: PEOPLE, calls: PEOPLE_CALLS, next: 'l3s45a_say', name: () => VOICE, stand: () => {},
    label: V('Nghe rồi tìm đúng ảnh', 'Listen and find it'), button: V('Ảnh này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Trẻ con trong ảnh thi nhau khoe. Nghe rồi tới đúng tấm!', 'The children in the pictures all want to tell. Listen, and go to the right one!'),
    after: V('Bạn nghe ra hết! An cần bạn nói giúp vài câu.', 'You heard them all! An needs a few words from you.'),
  })),
  l3s45a_say: kitchen(counted(() => { turnA.n = 0; }, errands(beside(asking(turnA, ['aluncle', 'aloldster', 'alyoung'])), {
    who: 'wukong', words: ['叔叔', '在', '家', '让', '老人', '走', '阿姨', '很', '年轻'], whole: true, next: 'l3s45a_ink2',
    after: V('Bà cụ mỉm cười, rồi đưa bạn ba cái nhãn còn trống.', 'The old lady smiles, and hands you three blank labels.'), rounds: DOOR_ASKS,
  }))),
  l3s45a_ink2: kitchen(mend({
    who: 'tripitaka', words: ['年轻', '男人', '女人'], hide: true, next: 'l3s45a_who',
    get only() { return { 轻: [4, 5, 6, 7, 8], ...gaps({ 男: STRENGTH, 年: [3, 4, 5] }) }; },
    holes: [
      { hz: '她很年轻', at: [2, 3], caption: V('cô ấy rất trẻ', 'she is very young'), line: '年轻' },
      { hz: '那个男人', at: 2, caption: V('người đàn ông kia', 'that man'), line: '男人' },
      { hz: '那个女人', at: 2, caption: V('người phụ nữ kia', 'that woman'), line: '女人' },
    ],
    say: i => [V('Viết nhãn, từ trí nhớ! “Cô ấy rất trẻ”: 年, rồi 轻.', 'Write the labels, from memory! “She is very young”: 年, then 轻.'), V('“Người đàn ông kia”: 男.', '“That man”: 男.'), V('“Người phụ nữ kia”: 女.', '“That woman”: 女.')][i],
    after: V('Còn trang cuối: bốn người, và ai cũng nói về cùng một người!', 'One page is left: four people, and all of them speak of the same one!'),
  })),
  l3s45a_who: kitchen(whoStep()),
  l3s45a_pig: kitchen(readable(lies({
    words: ['叔叔', '女人', '老人', '年轻'], next: 'l3s45a_end',
    say: V('Lượt hai: các tấm ảnh đã đổi chỗ, và Bát Giới giới thiệu cả nhà. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: the pictures have changed places, and Pigsy presents the family. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới giới thiệu cả nồi canh: “Bạn cũ của tôi!”', 'Pigsy presents the soup, too: “My old friend!”'),
    rounds: [
      { line: lineOf('l3s45_woman'), honest: true, words: ['女人'], no: V('Em bé chỉ người phụ nữ: 那个女人 là đúng!', 'The child points at a woman: 那个女人 is true!'), scene: () => show('almum', 1.4, .1) },
      { line: lineOf('l3s45_young'), honest: false, words: ['年轻'], no: V('Tóc bạc, chống gậy: đây là 老人, không phải 年轻!', 'Grey hair and a stick: this is a 老人, not somebody 年轻!'), scene: () => show('aloldster', 1.4, .1) },
      { line: lineOf('l3s45_uncle'), honest: false, words: ['叔叔'], no: V('Người đang tới cửa là 阿姨, không phải 叔叔 ở nhà!', 'This is 阿姨, coming to the door. No 叔叔 is at home here!'), scene: () => show('alauntie', 1.4, .1) },
      { line: lineOf('l3s45_pal'), honest: true, words: ['老'], no: V('Ngày bé đã chụp chung: 老朋友 là đúng!', 'They were in one picture as boys: 老朋友 is true!'), scene: () => show('alpal', 1.4, .1) },
    ],
  }))),
  l3s45a_end: kitchen({
    who: 'wukong', read: true, apart: true, next: 'l3s45b_intro', watch: () => ROOM, card: () => wonCard(ALBUM_A, g),
    enter: () => { show('altwins', -3.3, -3.8, .8); elder(-.9, -2.6, { r: .3 }); an(.7, -2.4, { r: -.1, mood: 'cheer' }); pig(2.2, -2.5, { r: -.3 }); place(4.9, .6); tomorrow(...ALBUM_A); sfx.win(); },
    say: V('Ai nói gì đã rõ. Chỉ người chị là chưa kể: cô ấy đang đứng ngay cạnh bạn! Nghỉ ở đây hay lật sang trang gia đình?', 'Every speaker has a label. Only the sister has not told her part, and she stands right beside you! Rest here, or turn to the family page?'),
  }),
};

// ---- Chapter 45B: One pair twice ------------------------------------------------------------------------------------------------------------------
const PAIRS: Row = {
  mate: one(0, 'almate', 'Cô ấy khoe ảnh chồng, có trái tim ở trên: 爱人.', 'She shows a picture of her husband, with a heart on it: 爱人.', .95),
  grown: one(1, 'algrown', 'Ông bố thắt cà vạt đang chơi xích đu: 大人也可以玩.', 'A dad with a tie, on the swing: 大人也可以玩.', .95),
  pair: one(2, 'alpair', 'Hai cô gái cùng áo, nắm tay nhau: 姐妹.', 'Two girls in the same coat, hand in hand: 姐妹.', .95),
  couple: one(3, 'alcouple', 'Hai người ngồi chung ghế, trên đầu có đôi nhẫn: 夫妻.', 'Two on one sofa, a pair of rings above them: 夫妻.', .95),
};
const TOLD_B = {
  grown: V('Câu này là 大人也可以玩: NGƯỜI LỚN cũng được chơi.', 'It says 大人也可以玩: GROWN-UPS can play too.'), pair: V('Câu này là 她们是姐妹: họ là CHỊ EM.', 'It says 她们是姐妹: they are SISTERS.'),
  couple: V('Câu này là 他们是夫妻: họ là VỢ CHỒNG.', 'It says 他们是夫妻: they are HUSBAND AND WIFE.'), mate: V('Câu này là 这是我的爱人: một người khoe CHỒNG mình.', 'It says 这是我的爱人: one person shows her HUSBAND.'),
};
const PAIR_CALLS: Call[] = [
  { need: 'couple', words: ['夫妻'], short: 'l3s45_couple', full: 'l3s45_couple_not', meant: TOLD_B.couple },
  { need: 'grown', words: ['大人'], short: 'l3s45_grown', full: 'l3s45_grown_not', meant: TOLD_B.grown },
  { need: 'mate', words: ['爱人'], short: 'l3s45_mate', full: 'l3s45_mate_not', meant: TOLD_B.mate },
  { need: 'pair', words: ['姐妹'], short: 'l3s45_pair', full: 'l3s45_pair_not', meant: TOLD_B.pair },
];
const EVENTS: Row = {
  born: one(0, 'alborn', 'Em bé mới ra đời nằm trong nôi: 出生.', 'A new baby in its cradle: 出生.', .95),
  twoback: one(1, 'altwoback', 'Ghim đỏ ở năm nay, mũi tên lùi HAI năm: 前年.', 'The red pin is on this year, and the arrow goes back TWO: 前年.', .95),
  couple: one(2, 'alcouple', 'Đây là 夫妻, hai vợ chồng. Không ai nhắc tới họ.', 'This is a 夫妻, a married couple. Nobody spoke of them.', .95),
  wed: one(3, 'alwed', 'Áo đỏ, hoa cài tóc, chữ hỷ: 结婚.', 'Red clothes, flowers, and the wedding sign: 结婚.', .95),
};
const EVENT_CALLS: Call[] = [
  { need: 'wed', words: ['结婚'], short: 'l3s45_wed', full: 'l3s45_wed_not', meant: V('他们去年结婚了: năm ngoái họ KẾT HÔN.', '他们去年结婚了: they GOT MARRIED last year.') },
  { need: 'twoback', words: ['前年'], short: 'l3s45_twoback', full: 'l3s45_twoback_not', meant: V('前年我在中国: NĂM KIA tôi ở Trung Quốc.', '前年我在中国: THE YEAR BEFORE LAST I was in China.') },
  { need: 'born', words: ['出生'], short: 'l3s45_born', full: 'l3s45_born_not', meant: V('我在这里出生: tôi SINH RA ở đây.', '我在这里出生: I WAS BORN here.') },
];

const turnB = { n: 0 }, GOOD_B = ['alcouple', 'alwed', 'alborn'] as const, BAD_B = ['apples', 'cat', 'jyoff'] as const;
const LIFE_ASKS: Errand[] = [
  { slots: [['苹果', '他们'], ['是', '不是'], ['夫妻', '同学']], want: ['他们', '是', '夫妻'], about: ['他们', '是', '夫妻'], line: lineOf('l3s45_couple'), does: acts(turnB, GOOD_B, BAD_B),
    say: V('An chỉ hai người có đôi nhẫn, hỏi họ là gì của nhau. Nói: HỌ LÀ VỢ CHỒNG!', 'An points at the two with the rings. What are they to each other? Say: THEY ARE HUSBAND AND WIFE!'), said: V('“Từ bao giờ ạ?” An hỏi. Mặt sau tấm ảnh ghi: năm ngoái.', '“Since when?” asks An. The back of the photo says: last year.'),
    gag: got => told(got.join(''), `${{ 他们: 'Họ', 苹果: 'Mấy quả táo' }[got[0]]} ${{ 是: 'là', 不是: 'không phải' }[got[1]]} ${{ 夫妻: 'vợ chồng', 同学: 'bạn học' }[got[2]]}.`, `${{ 他们: 'They', 苹果: 'The apples' }[got[0]]} are ${{ 是: '', 不是: 'not ' }[got[1]]}${{ 夫妻: 'husband and wife', 同学: 'classmates' }[got[2]]}.`, [
      V('Hai quả táo đỏ mặt. HỌ là 他们.', 'Two apples blush. THEY is 他们.'), V('Hai người giật mình nhìn lại cái nhẫn! LÀ thì bỏ 不 đi.', 'The two of them stare at their rings! They ARE: leave out 不.'), V('Họ lục tủ tìm cặp sách ngày xưa. VỢ CHỒNG là 夫妻.', 'They look for their old schoolbags. HUSBAND AND WIFE is 夫妻.')], got, ['他们', '是', '夫妻']) },
  { slots: [['他们', '小猫'], ['昨天', '去年'], ['睡觉了', '结婚了']], want: ['他们', '去年', '结婚了'], about: ['他们', '去年', '结婚'], line: lineOf('l3s45_wed'), does: acts(turnB, GOOD_B, BAD_B),
    say: V('Trả lời An: NĂM NGOÁI HỌ CƯỚI NHAU RỒI!', 'Answer An: THEY GOT MARRIED LAST YEAR!'), said: V('An vỗ tay. Trang sau là một cái nôi đặt ngay giữa gian bếp này!', 'An claps. On the next page a cradle stands in the middle of this very kitchen!'),
    gag: got => told(got.join(''), `${{ 昨天: 'Hôm qua', 去年: 'Năm ngoái' }[got[1]]} ${{ 他们: 'họ', 小猫: 'mèo con' }[got[0]]} ${{ 结婚了: 'cưới rồi', 睡觉了: 'ngủ rồi' }[got[2]]}.`, `${{ 他们: 'They', 小猫: 'The kitten' }[got[0]]} ${{ 结婚了: 'got married', 睡觉了: 'went to sleep' }[got[2]]} ${{ 昨天: 'yesterday', 去年: 'last year' }[got[1]]}.`, [
      V('Mèo con đội khăn voan đi quanh bếp! HỌ là 他们.', 'The kitten walks round the kitchen in a veil! THEY is 他们.'), V('Bát Giới chạy đi tìm bánh cưới còn sót! NĂM NGOÁI là 去年.', 'Pigsy runs to look for what is left of the cake! LAST YEAR is 去年.'), V('Cả đám cưới rón rén, suỵt! KẾT HÔN là 结婚.', 'The whole wedding tiptoes about. Hush! To GET MARRIED is 结婚.')], got, ['他们', '去年', '结婚了']) },
  { slots: [['电脑', '我'], ['在这里', '在飞机上'], ['出生', '上班']], want: ['我', '在这里', '出生'], about: ['我', '这里', '出生'], line: lineOf('l3s45_born'), does: acts(turnB, GOOD_B, BAD_B),
    say: V('Người chị đặt tay lên cái nôi. Nói thay cô ấy: TÔI SINH RA Ở ĐÂY!', 'The sister lays her hand on the cradle. Say it for her: I WAS BORN HERE!'),
    gag: got => told(got.join(''), `${{ 我: 'Tôi', 电脑: 'Máy tính' }[got[0]]} ${{ 出生: 'sinh ra', 上班: 'đi làm' }[got[2]]} ${{ 在这里: 'ở đây', 在飞机上: 'trên máy bay' }[got[1]]}.`, `${{ 我: 'I', 电脑: 'The computer' }[got[0]]} ${{ 出生: 'was born', 上班: got[0] === '我' ? 'work' : 'works' }[got[2]]} ${{ 在这里: 'here', 在飞机上: 'on a plane' }[got[1]]}.`, [
      V('Bát Giới đắp chăn cho cái máy tính, ru nó ngủ. TÔI là 我.', 'Pigsy tucks a computer into the cradle and sings to it. I is 我.'), V('Cái nôi mọc cánh bay vù ra cửa sổ! Ở ĐÂY là 在这里.', 'The cradle grows wings and flies out of the window! HERE is 在这里.'), V('Em bé trong nôi thắt cà vạt, xem đồng hồ! SINH RA là 出生.', 'The baby puts on a tie and looks at the clock! To BE BORN is 出生.')], got, ['我', '在这里', '出生']) },
];

/** The years on the album's edge. The pin stands on 1990, and for the last picture on 1991. */
const YEARS: Record<string, { what: Thing; n: number }> = { ya: { what: 'alya', n: 1988 }, yb: { what: 'alyb', n: 1989 }, yc: { what: 'alyc', n: 1990 }, yd: { what: 'alyd', n: 1991 } };
const PHOTOS: { need: string; now: string; words: string[]; short: string; full: string; meant: Both; next: Both }[] = [
  { need: 'ya', now: 'yc', words: ['前年', '结婚'], short: 'l3s45_rwed', full: 'l3s45_rwed_not', meant: V('前年 là NĂM KIA: từ 今年 lùi HAI năm.', '前年 is the year BEFORE LAST: from 今年, go back TWO.'), next: V('Ảnh cưới vào đúng 1988! Tấm tiếp theo.', 'The wedding goes to 1988! Next picture.') },
  { need: 'yc', now: 'yc', words: ['出生'], short: 'l3s45_rlin', full: 'l3s45_rlin_not', meant: V('今年 là NĂM NAY: đúng chỗ cái ghim.', '今年 is THIS YEAR: right where the pin is.'), next: V('Cô em ra đời đúng năm 1990! Tấm tiếp theo.', 'The little sister was born in 1990! Next picture.') },
  { need: 'yd', now: 'yc', words: ['明年'], short: 'l3s45_rpic', full: 'l3s45_rpic_not', meant: V('明年 là SANG NĂM: từ 今年 tiến MỘT năm.', '明年 is NEXT YEAR: from 今年, go on ONE.'), next: V('Đúng 1991! Lật sang năm mới: cái ghim 今年 nhảy tới 1991. Giờ đếm lại từ đó!', '1991 it is! A new year begins: the 今年 pin hops to 1991. Now count from there!') },
  { need: 'yb', now: 'yd', words: ['前年', '出生'], short: 'l3s45_rsis', full: 'l3s45_rsis_not', meant: V('前年 lùi HAI năm, đếm từ cái ghim MỚI, 1991.', '前年 goes back TWO years, counted from the NEW pin, 1991.'), next: V('', '') },
];
let photo = 0;
const years = (): void => { clearCloth(); Object.values(YEARS).forEach(({ what }, i) => show(what, X4[i], .1, .95)); show('alnowyear', X4[Object.keys(YEARS).indexOf(PHOTOS[photo].now)], .1, .95); };
const yearStep = (): Step => {
  const s = byEar(craft, {
    who: 'villager', kind: 'T10', words: ['前年', '结婚', '出生', '明年'], from: [2.8, 4.8], folk: [], next: 'l3s45b_pig', watch: FOUR, enter: () => { photo = 0; years(); }, calm: () => { photo++; years(); },
    spots: Object.fromEntries(Object.entries(YEARS).map(([id, y], i) => [id, { x: X4[i], z: 1, y: 4.3, button: V(`Năm ${y.n}`, `The year ${y.n}`) }])),
    say: V('', ''), after: () => V('Cưới năm 1988, chị 1989, em 1990, tấm ảnh đôi 1991. Cả hàng ảnh gia đình đủ rồi!', 'The wedding in 1988, one sister in 1989, the other in 1990, both together in 1991. The family row is complete!'),
    rounds: () => PHOTOS.map((d): Heard => ({ line: hears(d.short, d.full), need: d.need, words: d.words, win: () => sfx.good(), next: d.next, wrong: id => both(V(`Đây là năm ${YEARS[id].n}, còn ghim 今年 ở ${YEARS[d.now].n}.`, `This is ${YEARS[id].n}, and the 今年 pin is on ${YEARS[d.now].n}.`), d.meant) })),
  });
  s.say = () => PHOTOS[photo].now === 'yc' ? V('Cái ghim 今年 cắm ở năm 1990. Nghe người chị kể rồi đặt ảnh vào đúng năm!', 'The 今年 pin is on 1990. Listen to the sister, and put each picture on its year!') : V('Cái ghim 今年 giờ ở năm 1991. Nghe rồi đếm từ đó!', 'The 今年 pin is on 1991 now. Listen, and count from there!');
  return readable(Object.assign(s, { label: V('Nghe rồi tìm đúng năm', 'Listen and find the year'), name: () => SISTER }));
};

const TWO: Record<string, Step> = {
  l3s45b_intro: kitchen(halves(tell({
    who: 'villager', name: () => SISTER, line: () => 'l3s45_pair', next: 'l3s45b_teach1', watch: ROOM,
    enter: () => { fresh(); show('alpair', -1.8, -3.3, .8); elder(.1, -2.6, { r: -.3 }); an(1.3, -2.4, { r: -.2, mood: 'wave' }); pig(2.5, -2.5, { r: -.4 }); place(4.9, .7); },
    text: () => V('Cùng một đôi chị em, mà trong album có tới hai lần. “Một tấm em chụp tôi, một tấm tôi chụp em,” người chị nói. Bên cạnh là một đôi nữa, không biết ai với ai. An hỏi: “Ai nuôi hai chị em cô lớn lên ạ?”', 'The same pair is in the album twice. “In one she took my picture, in the other I took hers,” says the sister. Beside them is another pair, and nobody wrote down who they are. “Who raised the two of you?” asks An.'),
  }))),
  l3s45b_teach1: kitchen(teach({
    who: 'sandy', next: 'l3s45b_read',
    list: [
      { ch: '大', word: '大人', say: V('Ba nét, một người dang rộng tay: 大. 大人, NGƯỜI LỚN!', 'Three strokes, somebody with arms spread wide: 大. 大人, a GROWN-UP!'), does: alone('algrown') },
      { ch: '妹', word: '姐妹', only: PARTS.妹, say: V('Bộ nữ 女 ở bên trái. Viết 未: 妹, em gái. Chị 姐 với em 妹: 姐妹, CHỊ EM!', 'A woman 女 is on the left. Write 未: 妹, a little sister. A big one 姐 and a little one 妹: 姐妹, SISTERS!'), does: alone('alpair') },
      { ch: '夫', word: '夫妻', say: V('大 thêm một nét ngang như cái trâm cài tóc: 夫, người CHỒNG!', '大 with one more line, a pin in his hair: 夫, a HUSBAND!'), does: alone('alcouple') },
      { ch: '妻', word: '夫妻', only: [5, 6, 7], say: V('Trên là bàn tay cầm chổi. Viết 女 ở dưới: 妻, người VỢ. 夫妻, VỢ CHỒNG!', 'A hand with a broom is on top. Write 女 below: 妻, a WIFE. 夫妻, HUSBAND AND WIFE!'), does: alone('alcouple') },
      { ch: '爱', word: '爱人', only: PARTS.爱, say: V('Viết 友, bạn bè, ở dưới: 爱, YÊU. 爱人 là VỢ hoặc CHỒNG mình!', 'Write 友, a friend, below: 爱, to LOVE. 爱人 is one’s own HUSBAND or WIFE!'), does: alone('almate') },
    ],
    after: V('夫妻 là cả hai người. 爱人 là một người: vợ hoặc chồng của người đang nói!', '夫妻 is both of them. 爱人 is one: the husband or wife of whoever is speaking!'),
  })),
  l3s45b_read: kitchen(readTo({
    who: 'sandy', name: V('Dòng chữ sau ảnh', 'The back of a photo'), label: V('Đọc rồi tới đúng ảnh', 'Read and go there'), button: V('Dán ở đây', 'Stick it here'), words: ['大人', '姐妹', '夫妻', '爱人'], row: PAIRS, next: 'l3s45b_hear1',
    say: V('Trang này toàn ảnh đôi, nhãn rơi hết! Đọc từng dòng rồi dán lại!', 'This page is full of pairs, and every caption came off! Read each one, and stick it back!'),
    after: V('Nhãn đã về chỗ. Người chị bắt đầu kể rồi!', 'The captions are back. And the sister begins to tell!'),
    notices: [
      { line: 'l3s45_pair', words: ['姐妹'], need: 'pair', meant: TOLD_B.pair, said: V('Đúng hai chị em! Dòng tiếp theo.', 'The sisters! Next caption.') },
      { line: 'l3s45_mate', words: ['爱人'], need: 'mate', meant: TOLD_B.mate, said: V('Đúng người khoe chồng! Dòng tiếp theo.', 'The one who shows her husband! Next caption.') },
      { line: 'l3s45_couple', words: ['夫妻'], need: 'couple', meant: TOLD_B.couple, said: V('Đúng hai vợ chồng! Còn một dòng.', 'The married couple! One caption left.') },
      { line: 'l3s45_grown', words: ['大人'], need: 'grown', meant: TOLD_B.grown, said: V('', '') },
    ],
  })),
  l3s45b_hear1: kitchen(hearFour({
    row: moved(PAIRS, ['couple', 'pair', 'mate', 'grown']), calls: PAIR_CALLS, next: 'l3s45b_ink1', name: () => SISTER, stand: () => {},
    label: V('Nghe rồi tìm đúng ảnh', 'Listen and find it'), button: V('Ảnh này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Hai người hay một người? Nghe kỹ rồi tới đúng ảnh!', 'Two people, or only one? Listen well, and go to the right picture!'),
    after: V('Bạn phân biệt được 夫妻 với 爱人 rồi. Giỏi quá!', 'You can tell 夫妻 from 爱人. Well done!'),
  })),
  l3s45b_ink1: kitchen(mend({
    who: 'tripitaka', words: ['大人', '姐妹', '夫妻', '爱人'], trace: true, hide: true, next: 'l3s45b_teach2',
    get only() { return { 妹: PARTS.妹, 妻: [5, 6, 7], 爱: PARTS.爱 }; },
    holes: [
      { hz: '大人也玩', at: 0, caption: V('người lớn cũng chơi', 'grown-ups play too'), line: '大人' },
      { hz: '好姐妹', at: 2, caption: V('chị em thân thiết', 'close sisters'), line: '姐妹' },
      { hz: '他们是夫妻', at: [3, 4], caption: V('họ là vợ chồng', 'husband and wife'), line: '夫妻' },
      { hz: '我的爱人', at: 2, caption: V('chồng tôi', 'my husband'), line: '爱人' },
    ],
    say: i => [V('Bát Giới lật album bằng tay dính mỡ! “Người lớn cũng chơi”: thiếu 大.', 'Pigsy turned the pages with greasy fingers! “Grown-ups play too”: 大 is missing.'), V('“Chị em thân thiết”: thiếu 妹.', '“Close sisters”: 妹 is missing.'), V('“Họ là vợ chồng”: 夫, rồi 妻.', '“Husband and wife”: 夫, then 妻.'), V('“Chồng tôi”: thiếu 爱.', '“My husband”: 爱 is missing.')][i],
    after: V('Chữ sạch bong. Giờ xem chuyện gì đã xảy ra, và năm nào!', 'Every word is clean again. Now, what happened, and in which year?'),
  })),
  l3s45b_teach2: kitchen(teach({
    who: 'tripitaka', next: 'l3s45b_signs',
    list: [
      { ch: '结', word: '结婚', only: [3, 4, 5, 6, 7, 8], say: V('Sợi tơ 纟 ở bên trái. Viết 吉, may mắn: 结, THẮT NÚT!', 'Silk 纟 is on the left. Write 吉, good luck: 结, to TIE a knot!'), does: alone('alwed') },
      { ch: '婚', word: '结婚', only: [7, 8, 9, 10], say: V('Ngày xưa cưới vào lúc hoàng hôn. Viết mặt trời 日 ở dưới: 婚. 结婚, KẾT HÔN!', 'Weddings were once held at dusk. Write the sun 日 below: 婚. 结婚, to GET MARRIED!'), does: alone('alwed') },
      { ch: '生', word: '出生', say: V('Năm nét, mầm cây nhú khỏi đất: 生. Ra 出 đời: 出生, SINH RA!', 'Five strokes, a sprout that breaks the ground: 生. To come out 出 into life: 出生, to BE BORN!'), does: alone('alborn') },
      { ch: '前', word: '前年', only: PARTS.前, say: V('Viết 月 ở dưới, bên trái: 前, TRƯỚC. 去年 là năm ngoái, 前年 trước nữa: NĂM KIA!', 'Write 月 below, on the left: 前, BEFORE. 去年 is last year, 前年 the one before it: THE YEAR BEFORE LAST!'), does: alone('altwoback') },
    ],
    after: V('今年 là năm nay, 去年 lùi một năm, 前年 lùi hai năm!', '今年 is this year, 去年 goes back one, 前年 goes back two!'),
  })),
  l3s45b_signs: kitchen(impostor({
    who: 'sandy', words: ['结婚', '出生', '前年', '姐妹', '夫妻'], next: 'l3s45b_hear2',
    say: V('Trên giá có ba tấm nhãn, một tấm sai. Tấm nào?', 'Three labels on the shelf, and one of them is wrong. Which?'),
    after: V('Nhãn đúng cả rồi. Người chị nhớ thêm được mấy chuyện!', 'All the labels are right. And the sister remembers more!'),
    rounds: [
      { said: V('Đúng! Áo đỏ, hoa cài tóc: 结婚. Thêm lượt nữa.', 'Right! Red clothes and flowers: 结婚. Once more.'), stands: [
        { hz: '出生', under: thing('alwed', .95), lies: true, truth: '结婚', words: ['结婚', '出生'] },
        { hz: '前年', under: thing('altwoback', .95), no: V('Mũi tên lùi hai năm: 前年 đúng rồi.', 'The arrow goes back two years: 前年 is right.'), words: ['前年'] },
        { hz: '姐妹', under: thing('alpair', .95), no: V('Hai chị em cùng áo: 姐妹 đúng rồi.', 'Two sisters in one kind of coat: 姐妹 is right.'), words: ['姐妹'] },
      ] },
      { said: V('Đúng! Em bé trong nôi: 出生. Lượt cuối.', 'Right! A baby in a cradle: 出生. Last one.'), stands: [
        { hz: '结婚', under: thing('alwed', .95), no: V('Áo đỏ, chữ hỷ: 结婚 đúng rồi.', 'Red clothes, a wedding sign: 结婚 is right.'), words: ['结婚'] },
        { hz: '前年', under: thing('altwoback', .95), no: V('Mũi tên lùi hai năm: 前年 đúng rồi.', 'The arrow goes back two years: 前年 is right.'), words: ['前年'] },
        { hz: '结婚', under: thing('alborn', .95), lies: true, truth: '出生', words: ['出生', '结婚'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '出生', under: thing('alborn', .95), no: V('Em bé trong nôi: 出生 đúng rồi.', 'A baby in a cradle: 出生 is right.'), words: ['出生'] },
        { hz: '明年', under: thing('altwoback', .95), lies: true, truth: '前年', words: ['前年'] },
        { hz: '夫妻', under: thing('alcouple', .95), no: V('Hai người với đôi nhẫn: 夫妻 đúng rồi.', 'Two people with their rings: 夫妻 is right.'), words: ['夫妻'] },
      ] },
    ],
  })),
  l3s45b_hear2: kitchen(hearFour({
    row: EVENTS, calls: EVENT_CALLS, next: 'l3s45b_say', name: () => SISTER, stand: () => {},
    label: V('Nghe rồi tìm đúng cảnh', 'Listen and find the scene'), button: V('Cảnh này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Cưới, sinh, đi xa: đời nào cũng có vài tấm. Nghe rồi tới đúng cảnh!', 'A wedding, a birth, a journey: every life has its pictures. Listen, and go to the right scene!'),
    after: V('Bạn nghe ra cả một đời người!', 'You heard a whole life go by!'),
  })),
  l3s45b_say: kitchen(counted(() => { turnB.n = 0; }, errands(beside(asking(turnB, ['alcouple', 'alwed', 'alborn'])), {
    who: 'wukong', words: ['他们', '是', '夫妻', '去年', '结婚', '我', '这里', '出生'], whole: true, next: 'l3s45b_ink2',
    after: V('“Đúng gian bếp này,” người chị gật đầu. Giờ thì ghi lại, kẻo quên.', '“This very kitchen,” nods the sister. Now write it down, before anybody forgets.'), rounds: LIFE_ASKS,
  }))),
  l3s45b_ink2: kitchen(mend({
    who: 'tripitaka', words: ['结婚', '出生', '前年'], hide: true, next: 'l3s45b_years',
    get only() { return { 结: [3, 4, 5, 6, 7, 8], 婚: [7, 8, 9, 10], 前: PARTS.前, ...gaps({ 生: [3, 4] }) }; },
    holes: [
      { hz: '他们结婚了', at: [2, 3], caption: V('họ cưới nhau rồi', 'they got married'), line: '结婚' },
      { hz: '在这里出生', at: 4, caption: V('sinh ra ở đây', 'born here'), line: '出生' },
      { hz: '前年', at: 0, caption: V('năm kia', 'the year before last'), line: '前年' },
    ],
    say: i => [V('Ghi vào album, từ trí nhớ! “Họ cưới nhau rồi”: 结, rồi 婚.', 'Write it in the album, from memory! “They got married”: 结, then 婚.'), V('“Sinh ra ở đây”: 生.', '“Born here”: 生.'), V('“Năm kia”: 前.', '“The year before last”: 前.')][i],
    after: V('Giờ xếp ảnh theo năm. Cẩn thận cái ghim 今年 nhé!', 'Now put the pictures in the order of the years. And mind the 今年 pin!'),
  })),
  l3s45b_years: kitchen(yearStep()),
  l3s45b_pig: kitchen(readable(lies({
    words: ['出生', '夫妻', '前年', '爱人'], next: 'l3s45b_end',
    say: V('Lượt hai: các tấm ảnh đã đổi chỗ, và Bát Giới kể chuyện gia đình. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: the pictures have changed places, and Pigsy tells the family story. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới kể mình cưới một cái bánh bao, năm kia. Nó không sống được lâu.', 'Pigsy says he married a steamed bun, the year before last. It did not last long.'),
    rounds: [
      { line: lineOf('l3s45_couple'), honest: false, words: ['夫妻'], no: V('Hai cô gái cùng áo là 姐妹, không phải 夫妻!', 'Two girls in the same coat are 姐妹, not 夫妻!'), scene: () => show('alpair', 1.4, .1) },
      { line: lineOf('l3s45_mate'), honest: true, words: ['爱人'], no: V('Cô ấy khoe ảnh chồng: 这是我的爱人 là đúng!', 'She shows her husband’s picture: 这是我的爱人 is true!'), scene: () => show('almate', 1.4, .1) },
      { line: lineOf('l3s45_born'), honest: true, words: ['出生'], no: V('Cái nôi có em bé: 出生 là đúng!', 'A cradle with a baby in it: 出生 is true!'), scene: () => show('alborn', 1.4, .1) },
      { line: lineOf('l3s45_twoback'), honest: false, words: ['前年'], no: V('Mũi tên này đi TỚI hai năm, còn 前年 phải LÙI hai năm!', 'This arrow goes FORWARD two years, and 前年 goes BACK two!'), scene: () => show('alyfwd', 1.4, .1) },
    ],
  }))),
  l3s45b_end: kitchen({
    who: 'wukong', read: true, apart: true, next: 'l3s45c_intro', watch: () => ROOM, card: () => wonCard(ALBUM_B, g),
    enter: () => { show('alrow', -2.6, -4, .85); elder(.2, -2.5, { r: -.2, mood: 'cheer' }); an(1.5, -2.4, { r: -.1, mood: 'cheer' }); pig(2.8, -2.5, { r: -.3 }); place(5.1, .7); tomorrow(...ALBUM_B); sfx.win(); },
    say: V('Hàng ảnh gia đình đủ rồi: cha mẹ, chị, em, rồi cả hai. Nhưng tấm cuối hơi dày, như có gì dán ở dưới! Nghỉ ở đây hay lật mặt sau ra xem?', 'The family row is complete: the parents, one sister, the other, then both. But the last picture is thick, as if another were stuck below it! Rest here, or look at its back?'),
  }),
};

// ---- Chapter 45C: The dated back ------------------------------------------------------------------------------------------------------------------
const SCALE: Row = {
  yfwd: one(0, 'alyfwd', 'Các NĂM, ghim ở năm nay, mũi tên tới hai năm sau: 后年.', 'YEARS, with the pin on this one, and an arrow two years on: 后年.', .92),
  dback: one(1, 'aldback', 'Các NGÀY, ghim ở hôm nay, mũi tên lùi hai ngày: 前天.', 'DAYS, with the pin on today, and an arrow two days back: 前天.', .92),
  twoback: one(2, 'altwoback', 'Đây là 前年: lùi hai NĂM. Không ai nhắc tới.', 'This is 前年: two YEARS back. Nobody spoke of it.', .92),
  dfwd: one(3, 'aldfwd', 'Các NGÀY, ghim ở hôm nay, mũi tên tới hai ngày sau: 后天.', 'DAYS, with the pin on today, and an arrow two days on: 后天.', .92),
};
const TOLD_C = {
  dback: V('Câu này là 前天我去过: HÔM KIA tôi đã tới đó.', 'It says 前天我去过: I went there THE DAY BEFORE YESTERDAY.'), dfwd: V('Câu này là 后天见: NGÀY KIA gặp nhé.', 'It says 后天见: see you THE DAY AFTER TOMORROW.'),
  yfwd: V('Câu này là 后年我上大学: SANG NĂM NỮA mình vào đại học.', 'It says 后年我上大学: I go to university THE YEAR AFTER NEXT.'),
};
const SCALE_CALLS: Call[] = [
  { need: 'dfwd', words: ['后天'], short: 'l3s45_dfwd', full: 'l3s45_dfwd_not', meant: TOLD_C.dfwd },
  { need: 'yfwd', words: ['后年'], short: 'l3s45_yfwd', full: 'l3s45_yfwd_not', meant: TOLD_C.yfwd },
  { need: 'dback', words: ['前天'], short: 'l3s45_dback', full: 'l3s45_dback_not', meant: TOLD_C.dback },
];
const TIMES: Row = {
  old: one(0, 'aloldpic', 'Ảnh ố vàng, rách một góc: 旧照片.', 'A yellowed picture with a torn corner: 旧照片.', .95),
  after: one(1, 'alafter', 'Con đường phía trước, mũi tên đi TỚI: 以后.', 'The road ahead, with the arrow going ON: 以后.', .95),
  fresh: one(2, 'alnewpic', 'Tấm này còn mới, sáng bóng: 新照片. Không ai nhắc tới.', 'This one is new and shiny: 新照片. Nobody spoke of it.', .95),
  before: one(3, 'albefore', 'Ngôi nhà ngày xưa, mũi tên đi LÙI: 以前.', 'A house of long ago, with the arrow going BACK: 以前.', .95),
};
const TIME_CALLS: Call[] = [
  { need: 'before', words: ['以前'], short: 'l3s45_before', full: 'l3s45_before_not', meant: V('我以前住这儿: TRƯỚC ĐÂY tôi sống ở đây.', '我以前住这儿: I USED TO live here.') },
  { need: 'old', words: ['旧'], short: 'l3s45_old', full: 'l3s45_old_not', meant: V('这是旧照片: đây là ảnh CŨ.', '这是旧照片: this is an OLD photo.') },
  { need: 'after', words: ['以后'], short: 'l3s45_after', full: 'l3s45_after_not', meant: V('以后我来: SAU NÀY tôi sẽ tới.', '以后我来: I will come LATER ON.') },
];

const turnC = { n: 0 }, GOOD_C = ['aldback', 'alyfwd', 'aloldpic'] as const, BAD_C = ['cat', 'dog', 'alturned'] as const;
const BACK_ASKS: Errand[] = [
  { slots: [['昨天', '前天'], ['小猫', '我'], ['去过', '吃过']], want: ['前天', '我', '去过'], about: ['前天', '我', '去'], line: lineOf('l3s45_dback'), does: acts(turnC, GOOD_C, BAD_C),
    say: V('Mặt sau tấm ảnh đề ngày 8, mà hôm nay là ngày 10. Nói: HÔM KIA TÔI ĐÃ TỚI ĐÓ!', 'The back says the 8th, and today is the 10th. Say: I WENT THERE THE DAY BEFORE YESTERDAY!'), said: V('Người chị gật đầu. An đếm ngón tay, tính xem mình mấy tuổi thì đi học đại học.', 'The sister nods. An counts on her fingers when she will be old enough for university.'),
    gag: got => told(got.join(''), `${{ 前天: 'Hôm kia', 昨天: 'Hôm qua' }[got[0]]} ${{ 我: 'tôi', 小猫: 'mèo con' }[got[1]]} đã ${{ 去过: 'tới đó', 吃过: 'ăn món đó' }[got[2]]}.`, `${{ 我: 'I', 小猫: 'The kitten' }[got[1]]} ${{ 去过: 'went there', 吃过: 'ate that' }[got[2]]} ${{ 前天: 'the day before yesterday', 昨天: 'yesterday' }[got[0]]}.`, [
      V('Hôm qua là ngày 9 cơ! Lùi HAI ngày: 前天.', 'But yesterday was the 9th! Go back TWO days: 前天.'), V('Mèo con đi một mình, còn mang ảnh về! TÔI là 我.', 'The kitten went all alone, and took pictures! I is 我.'), V('Bát Giới hỏi ngay: “Ngon không?” Đã TỚI là 去过.', '“Was it good?” asks Pigsy at once. To have GONE there is 去过.')], got, ['前天', '我', '去过']) },
  { slots: [['后年', '今年'], ['小狗', '我'], ['上飞机', '上大学']], want: ['后年', '我', '上大学'], about: ['后年', '我', '大学'], line: lineOf('l3s45_yfwd'), does: acts(turnC, GOOD_C, BAD_C),
    say: V('Trong ảnh, cô em mười sáu tuổi khoe: SANG NĂM NỮA MÌNH VÀO ĐẠI HỌC!', 'In the picture the little sister, sixteen, says proudly: I GO TO UNIVERSITY THE YEAR AFTER NEXT!'), said: V('Và cô ấy đã đi thật. Trên bàn còn hai tấm ảnh dính vào nhau.', 'And so she did. On the table two pictures are stuck together.'),
    gag: got => told(got.join(''), `${{ 后年: 'Sang năm nữa', 今年: 'Năm nay' }[got[0]]} ${{ 我: 'mình', 小狗: 'cún con' }[got[1]]} ${{ 上大学: 'vào đại học', 上飞机: 'lên máy bay' }[got[2]]}.`, `${{ 我: 'I', 小狗: 'The puppy' }[got[1]]} ${got[1] === '我' ? '' : 'will '}${{ 上大学: 'go to university', 上飞机: 'get on a plane' }[got[2]]} ${{ 后年: 'the year after next', 今年: 'this year' }[got[0]]}.`, [
      V('Trường gọi điện: “Em còn thiếu hai tuổi!” Tới HAI năm: 后年.', 'The university calls: “You are two years too young!” TWO years on: 后年.'), V('Cún con đội mũ cử nhân, sủa bài phát biểu! MÌNH là 我.', 'The puppy in a gown barks its speech! I is 我.'), V('Bát Giới xếp vali giùm luôn! ĐẠI HỌC là 大学.', 'Pigsy has packed the bags already! UNIVERSITY is 大学.')], got, ['后年', '我', '上大学']) },
  { slots: [['这不是', '这是'], ['旧', '新'], ['手机', '照片']], want: ['这是', '旧', '照片'], about: ['是', '旧', '照片'], line: lineOf('l3s45_old'), does: acts(turnC, GOOD_C, BAD_C),
    say: V('Tấm ở dưới ố vàng, sờn góc. Nói: ĐÂY LÀ ẢNH CŨ!', 'The one below is yellow, with worn corners. Say: THIS IS AN OLD PHOTO!'),
    gag: got => told(got.join(''), `Đây ${{ 这是: 'là', 这不是: 'không phải' }[got[0]]} ${{ 照片: 'ảnh', 手机: 'điện thoại' }[got[2]]} ${{ 旧: 'cũ', 新: 'mới' }[got[1]]}.`, `This is ${{ 这是: '', 这不是: 'not ' }[got[0]]}${{ 旧: 'an old', 新: 'a new' }[got[1]]} ${{ 照片: 'photo', 手机: 'phone' }[got[2]]}.`, [
      V('Tấm ảnh tủi thân quay mặt vào tường! LÀ thì bỏ 不 đi.', 'The picture is hurt, and turns to the wall! It IS one: leave out 不.'), V('Bát Giới lấy giẻ đánh bóng, suýt mất cả hình! CŨ là 旧.', 'Pigsy tries to polish it, and nearly rubs it away! OLD is 旧.'), V('Bạn áp tấm ảnh lên tai: “A lô?” ẢNH là 照片.', 'You hold the picture to your ear: “Hello?” A PHOTO is 照片.')], got, ['这是', '旧', '照片']) },
];

/** Four leaves of the calendar, first days around the 10th and then years around 1990. The pin stands between them and never moves. */
const DAYS = { a: 'alda', b: 'aldb', c: 'aldd', d: 'alde' } as const, AGES = { a: 'alya', b: 'alyb', c: 'alyd', d: 'alye' } as const;
const DAY_NO = { a: 8, b: 9, c: 11, d: 12 } as const, YEAR_NO = { a: 1988, b: 1989, c: 1991, d: 1992 } as const;
type Leaf = keyof typeof DAYS;
const BACKS: { need: Leaf; year: boolean; words: string[]; short: string; full: string; meant: Both; next: Both }[] = [
  { need: 'd', year: false, words: ['后天'], short: 'l3s45_dfwd', full: 'l3s45_dfwd_not', meant: V('后天 là NGÀY KIA: tới HAI ngày.', '后天 is THE DAY AFTER TOMORROW: TWO days on.'), next: V('Đúng ngày 12! Dòng tiếp theo.', 'The 12th! Next line.') },
  { need: 'a', year: false, words: ['前天'], short: 'l3s45_dback', full: 'l3s45_dback_not', meant: V('前天 là HÔM KIA: lùi HAI ngày.', '前天 is THE DAY BEFORE YESTERDAY: TWO days back.'), next: V('Đúng ngày 8! Dòng tiếp theo đếm bằng NĂM. Lịch lật sang trang lớn!', 'The 8th! The next line counts in YEARS. The calendar turns to its big page!') },
  { need: 'a', year: true, words: ['前年'], short: 'l3s45_twoback', full: 'l3s45_twoback_not', meant: V('前年 là NĂM KIA: lùi HAI năm.', '前年 is THE YEAR BEFORE LAST: TWO years back.'), next: V('Đúng 1988! Còn một dòng.', '1988! One line left.') },
  { need: 'd', year: true, words: ['后年'], short: 'l3s45_yfwd', full: 'l3s45_yfwd_not', meant: V('后年 là SANG NĂM NỮA: tới HAI năm.', '后年 is THE YEAR AFTER NEXT: TWO years on.'), next: V('', '') },
];
let back = 0;
const leaves = (): void => { clearCloth(); const { year } = BACKS[back]; Object.values(year ? AGES : DAYS).forEach((what, i) => show(what, X4[i], .1, .92)); show(year ? 'alyc' : 'aldc', 0, -1.3, .92); show(year ? 'alnowyear' : 'alnowday', 0, -1.3, .92); };
const backStep = (): Step => {
  const s = byEar(craft, {
    who: 'villager', kind: 'T10', words: ['后天', '前天', '前年', '后年'], from: [2.8, 4.8], folk: [], next: 'l3s45c_lift', watch: FOUR, enter: () => { back = 0; leaves(); }, calm: () => { back++; leaves(); },
    spots: Object.fromEntries((['a', 'b', 'c', 'd'] as const).map((id, i) => [id, { x: X4[i], z: 1, y: 3.4, button: V('Tờ này', 'This leaf') }])),
    say: V('', ''), after: () => V('Cộng cả bốn dòng lại, chỉ một tấm ảnh khớp: tấm dày nhất. Dưới nó còn một tấm nữa!', 'Only one picture fits all four lines: the thick one. And there is another one below it!'),
    rounds: () => BACKS.map((d): Heard => ({ line: hears(d.short, d.full), need: d.need, words: d.words, win: () => sfx.good(), next: d.next, wrong: id => both(d.year ? V(`Tờ này là năm ${YEAR_NO[id as Leaf]}, năm nay là 1990.`, `This leaf is ${YEAR_NO[id as Leaf]}, and this year is 1990.`) : V(`Tờ này là ngày ${DAY_NO[id as Leaf]}, hôm nay là ngày 10.`, `This leaf is day ${DAY_NO[id as Leaf]}, and today is day 10.`), d.meant) })),
  });
  s.say = () => BACKS[back].year ? V('Giờ là NĂM: cái ghim 今年 ở 1990. Nghe rồi tới đúng tờ!', 'YEARS now: the 今年 pin is on 1990. Listen, and go to the right leaf!') : V('Mặt sau tấm ảnh đọc lên bốn dòng. Cái ghim 今天 ở ngày 10. Nghe rồi tới đúng tờ!', 'The back of the photo reads out four lines. The 今天 pin is on day 10. Listen, and go to the right leaf!');
  const { go } = s;
  s.go = () => go!().map(t => ({ ...t, button: BACKS[back].year ? V(`Năm ${YEAR_NO[t.id as Leaf]}`, `The year ${YEAR_NO[t.id as Leaf]}`) : V(`Ngày ${DAY_NO[t.id as Leaf]}`, `Day ${DAY_NO[t.id as Leaf]}`) }));
  return readable(Object.assign(s, { label: V('Nghe rồi tìm đúng ngày, đúng năm', 'Listen and find the day, or the year'), name: () => VOICE }));
};

/** The old picture, and three pulls at the new one that is stuck over it. A wrong thing only says what it is. */
const liftStep = (): Step => {
  let phase: 'pick' | 'pull' = 'pick', pulls = 0, busy = false;
  const LAYERS = ['allifta', 'alliftb', 'alliftc', 'alliftd'] as const;
  const PICK: [string, Thing, number, Both | null][] = [
    ['paper', 'alpaper', -3.4, V('Đây là 报纸, tờ báo. Người chị xin 照片 cơ!', 'This is a 报纸, a newspaper. She asked for a 照片!')], ['old', 'aloldpic', 0, null], ['new', 'alnewpic', 3.4, V('Tấm này còn sáng bóng: 新照片. Người chị xin tấm 旧!', 'This one still shines: 新照片. She asked for the 旧 one!')]];
  const lay = (): void => { clearCloth(); if (phase === 'pull') show(LAYERS[pulls], 0, -.4, 1.1); else for (const [, what, x] of PICK) show(what, x, 0); };
  const tellIt = (m: Both): void => { q.msg = m; paint(); };
  return {
    who: 'villager', name: () => SISTER, label: V('Tìm ảnh cũ, rồi gỡ tấm dán đè', 'Find the old photo, then peel'), next: 'l3s45c_pig', apart: true, watch: () => FOUR, at: () => ({ x: 0, z: 1 }), hear: true, get line() { return lineOf('l3s45_give'); },
    say: () => phase === 'pick' ? V('Người chị nói 请给我旧照片. Đưa đúng thứ cô ấy xin!', 'The sister says 请给我旧照片. Bring what she asks for!') : V('Tấm ảnh mới dán đè lên tấm cũ. Gỡ nhẹ từ góc trái, từng chút một!', 'A new picture is stuck over the old one. Peel it gently from the left, bit by bit!'),
    after: V('Hiện ra rồi! Một trang báo, cả thị trấn trong ảnh, và một cái máy ảnh nhỏ bên cạnh hai chị em!', 'There it is! A page of the newspaper, the whole town in one picture, and a little camera next to the two sisters!'),
    enter: () => { phase = 'pick'; pulls = 0; busy = false; place(0, 5.2); q.look = 0; lay(); },
    go: (): Target[] => busy ? [] : phase === 'pull' ? [{ x: -2.2, z: 1.1, reach: 1.4, y: 3.6, id: 'corner', button: V('Gỡ tấm ở trên', 'Peel the top one'), act: () => {
      pulls++; lay(); burst(-1.6 + pulls, 2, .4, 18, [0xfff1cf, 0xe8d3a6]);
      if (pulls === 3) { burst(0, 2, .4, 44, GOLD, 5); sfx.win(); solved(lineOf('l3s45_old')); return; }
      sfx.good(); tellIt(pulls === 1 ? V('Xoẹt... Có mấy khuôn mặt màu nâu cũ kỹ. Gỡ tiếp!', 'Rrrip... A few faces in old brown. Go on!') : V('Có cả chữ nữa, ở mép dưới! Một chút nữa thôi!', 'And there are words along the bottom! Just a little more!'));
    } }] : PICK.map(([id, , x, no]): Target => ({ x, z: 1.1, reach: 1.25, y: 3.2, id, poor: !!no, button: V('Đưa cái này', 'Hand this over'), act: () => {
      if (no) { sfx.thud(); tellIt(no); return; }
      sfx.good(); burst(x, 1.6, .4, 34, GOLD); phase = 'pull'; busy = true; tellIt(V('Đúng tấm ảnh cũ! Đặt lên bàn, soi dưới đèn...', 'The old one it is! Put it on the table, under the lamp...'));
      later(1.6, () => { busy = false; lay(); place(0, 5.2); q.look = 0; say(lineOf('l3s45_old')); paint(); });
    } })),
  };
};

const THREE: Record<string, Step> = {
  l3s45c_intro: kitchen(halves(tell({
    who: 'villager', name: () => SISTER, line: () => 'l3s45_together', next: 'l3s45c_teach1', watch: ROOM,
    enter: () => { fresh(); show('aloldpic', -1.75, -3.3, .8); elder(.2, -2.6, { r: -.3 }); an(1.3, -2.4, { r: -.2 }); pig(2.5, -2.5, { r: -.4 }); place(4.9, .7); },
    text: () => V('Mặt sau tấm ảnh đôi có mấy dòng ghi ngày, nhưng không ghi số: chỉ có “hôm kia”, “sang năm nữa”... “Em tôi viết đấy,” người chị nói. “Muốn hiểu thì phải biết hôm ấy là ngày nào.”', 'There are dates on the back of the sisters’ picture, but no numbers: only “the day before yesterday”, “the year after next”... “My sister wrote that,” says the elder one. “To read it, you must know which day she counted from.”'),
  }))),
  l3s45c_teach1: kitchen(teach({
    who: 'sandy', next: 'l3s45c_read',
    list: [
      { ch: '天', word: '前天', say: V('Bốn nét: 天, NGÀY. 昨天 là hôm qua, 前天 trước nữa: HÔM KIA!', 'Four strokes: 天, a DAY. 昨天 is yesterday, 前天 the one before it: THE DAY BEFORE YESTERDAY!'), does: alone('aldback') },
      { ch: '后', word: '后天', say: V('Sáu nét: 后, SAU. 明天 là ngày mai, 后天 sau nữa: NGÀY KIA!', 'Six strokes: 后, AFTER. 明天 is tomorrow, 后天 the one after it: THE DAY AFTER TOMORROW!'), does: alone('aldfwd') },
      { ch: '年', word: '后年', say: V('Sáu nét: 年, NĂM. 明年 là sang năm, 后年 sau nữa: SANG NĂM NỮA!', 'Six strokes: 年, a YEAR. 明年 is next year, 后年 the one after it: THE YEAR AFTER NEXT!'), does: alone('alyfwd') },
    ],
    after: V('前 là lùi hai, 后 là tới hai. 天 đếm ngày, 年 đếm năm!', '前 goes back two, 后 goes on two. 天 counts days, 年 counts years!'),
  })),
  l3s45c_read: kitchen(readTo({
    who: 'sandy', name: V('Mặt sau tấm ảnh', 'The back of the photo'), label: V('Đọc rồi tới đúng chỗ', 'Read and go there'), button: V('Đặt ở đây', 'Put it here'), words: ['前天', '后年', '后天'], row: SCALE, next: 'l3s45c_hear1',
    say: V('Ngày hay năm? Lùi hay tới? Đọc từng dòng rồi tới đúng tờ lịch!', 'Days, or years? Back, or on? Read each line, and go to the right calendar!'),
    after: V('Đọc thì được rồi. Giờ thử nghe xem!', 'You can read them. Now try to hear them!'),
    notices: [
      { line: 'l3s45_dback', words: ['前天'], need: 'dback', meant: TOLD_C.dback, said: V('Đúng, lùi hai ngày! Dòng tiếp theo.', 'Right, two days back! Next line.') },
      { line: 'l3s45_yfwd', words: ['后年'], need: 'yfwd', meant: TOLD_C.yfwd, said: V('Đúng, tới hai năm! Còn một dòng.', 'Right, two years on! One line left.') },
      { line: 'l3s45_dfwd', words: ['后天'], need: 'dfwd', meant: TOLD_C.dfwd, said: V('', '') },
    ],
  })),
  l3s45c_hear1: kitchen(hearFour({
    row: moved(SCALE, ['dfwd', 'yfwd', 'dback', 'twoback']), calls: SCALE_CALLS, next: 'l3s45c_ink1', name: () => VOICE, stand: () => {},
    label: V('Nghe rồi tìm đúng tờ lịch', 'Listen and find it'), button: V('Tờ này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Tấm ảnh tự đọc lên mấy dòng sau lưng nó. Nghe rồi tới đúng tờ lịch!', 'The photo reads its own back aloud. Listen, and go to the right calendar!'),
    after: V('Tai bạn thính thật!', 'What sharp ears you have!'),
  })),
  l3s45c_ink1: kitchen(mend({
    who: 'tripitaka', words: ['前天', '后年', '后天'], trace: true, hide: true, next: 'l3s45c_teach2',
    get only() { return { 前: PARTS.前, ...gaps({ 后: [3, 4, 5] }) }; },
    holes: [
      { hz: '前天去过', at: 0, caption: V('hôm kia đã tới', 'was there two days ago'), line: '前天' },
      { hz: '后年上大学', at: 1, caption: V('sang năm nữa vào đại học', 'university in two years'), line: '后年' },
      { hz: '后天见', at: 0, caption: V('ngày kia gặp', 'see you in two days'), line: '后天' },
    ],
    say: i => [V('Bát Giới đặt cốc nước lên mặt sau ảnh! “Hôm kia đã tới”: thiếu 前.', 'Pigsy put a wet cup on the back of the photo! “Was there two days ago”: 前 is missing.'), V('“Sang năm nữa vào đại học”: thiếu 年.', '“University in two years”: 年 is missing.'), V('“Ngày kia gặp”: thiếu 后.', '“See you in two days”: 后 is missing.')][i],
    after: V('Ba dòng đều rõ. Còn một chữ to ở góc: ngày trước, hay sau này?', 'Three lines are clear. There is one more word in the corner: long ago, or later on?'),
  })),
  l3s45c_teach2: kitchen(teach({
    who: 'tripitaka', next: 'l3s45c_signs',
    list: [
      { ch: '以', word: '以前', say: V('Bốn nét: 以, TỪ chỗ ấy. Lùi về 前: 以前, TRƯỚC ĐÂY!', 'Four strokes: 以, FROM there. Going back 前: 以前, IN THE PAST!'), does: alone('albefore') },
      { ch: '后', word: '以后', only: [3, 4, 5], say: V('Viết phần dưới, có cái miệng 口: 后. Từ đây đi tới: 以后, SAU NÀY!', 'Write the lower part, with a mouth 口: 后. From here on: 以后, LATER ON!'), does: alone('alafter') },
      { ch: '旧', word: '旧', say: V('Năm nét: một vạch, rồi mặt trời 日. Qua một ngày là đã 旧, CŨ!', 'Five strokes: a line, then the sun 日. One day goes by, and it is 旧, OLD!'), does: alone('aloldpic') },
    ],
    after: V('Đồ vật cũ là 旧, người già hay bạn cũ là 老. Đừng lẫn nhé!', 'Old things are 旧, old people and old friends are 老. Don’t mix them up!'),
  })),
  l3s45c_signs: kitchen(impostor({
    who: 'sandy', words: ['以前', '以后', '旧', '后天', '前天'], next: 'l3s45c_hear2',
    say: V('Ba tấm nhãn trên bàn bếp, một tấm sai. Tấm nào?', 'Three labels on the kitchen table, and one of them is wrong. Which?'),
    after: V('Nhãn nào cũng đúng. Người chị nhìn ra cửa sổ, nhớ chuyện xưa.', 'Every label is right. The sister looks out of the window and remembers.'),
    rounds: [
      { said: V('Đúng! Mũi tên đi tới: 以后. Thêm lượt nữa.', 'Right! The arrow goes on: 以后. Once more.'), stands: [
        { hz: '以前', under: thing('albefore', .95), no: V('Nhà ngày xưa, mũi tên lùi: 以前 đúng rồi.', 'A house of long ago, an arrow back: 以前 is right.'), words: ['以前'] },
        { hz: '旧', under: thing('aloldpic', .95), no: V('Ảnh ố vàng, rách góc: 旧 đúng rồi.', 'Yellow, with a torn corner: 旧 is right.'), words: ['旧'] },
        { hz: '以前', under: thing('alafter', .95), lies: true, truth: '以后', words: ['以后', '以前'] },
      ] },
      { said: V('Đúng! Tấm ảnh rách góc này là 旧. Lượt cuối.', 'Right! This torn picture is 旧. Last one.'), stands: [
        { hz: '后天', under: thing('aldfwd', .92), no: V('Mũi tên tới hai ngày: 后天 đúng rồi.', 'The arrow goes on two days: 后天 is right.'), words: ['后天'] },
        { hz: '新', under: thing('aloldpic', .95), lies: true, truth: '旧', words: ['旧'] },
        { hz: '以后', under: thing('alafter', .95), no: V('Con đường phía trước: 以后 đúng rồi.', 'The road ahead: 以后 is right.'), words: ['以后'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '以后', under: thing('albefore', .95), lies: true, truth: '以前', words: ['以前', '以后'] },
        { hz: '新', under: thing('alnewpic', .95), no: V('Tấm này sáng bóng: 新 đúng rồi.', 'This one shines: 新 is right.'), words: ['旧'] },
        { hz: '前天', under: thing('aldback', .92), no: V('Mũi tên lùi hai ngày: 前天 đúng rồi.', 'The arrow goes back two days: 前天 is right.'), words: ['前天'] },
      ] },
    ],
  })),
  l3s45c_hear2: kitchen(hearFour({
    row: TIMES, calls: TIME_CALLS, next: 'l3s45c_say', name: () => SISTER, stand: () => {},
    label: V('Nghe rồi tìm đúng ảnh', 'Listen and find it'), button: V('Ảnh này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Chuyện đã qua hay chuyện sắp tới? Nghe rồi tới đúng ảnh!', 'Something past, or something to come? Listen, and go to the right picture!'),
    after: V('Trước đây, sau này, và một tấm ảnh cũ. Đủ cả rồi!', 'The past, the future, and an old photo. That is all of it!'),
  })),
  l3s45c_say: kitchen(counted(() => { turnC.n = 0; }, errands(beside(asking(turnC, ['aldback', 'alyfwd', 'aloldpic'])), {
    who: 'wukong', words: ['前天', '我', '去', '后年', '大学', '是', '旧', '照片'], whole: true, next: 'l3s45c_ink2',
    after: V('Người chị đeo kính, soi tấm ảnh. “Chữ ở góc này mờ quá!”', 'The sister puts on her glasses. “The words in this corner are so faint!”'), rounds: BACK_ASKS,
  }))),
  l3s45c_ink2: kitchen(mend({
    who: 'tripitaka', words: ['以前', '以后', '旧'], hide: true, next: 'l3s45c_dates',
    get only() { return { 前: PARTS.前, ...gaps({ 以: [2, 3], 后: [3, 4, 5], 旧: [1, 2, 3, 4] }) }; },
    holes: [
      { hz: '以前住这儿', at: [0, 1], caption: V('trước đây sống ở đây', 'used to live here'), line: '以前' },
      { hz: '以后我来', at: 1, caption: V('sau này tôi sẽ tới', 'I will come later'), line: '以后' },
      { hz: '旧照片', at: 0, caption: V('ảnh cũ', 'an old photo'), line: '旧' },
    ],
    say: i => [V('Tô lại chữ mờ, từ trí nhớ! “Trước đây sống ở đây”: 以, rồi 前.', 'Bring back the faint words, from memory! “Used to live here”: 以, then 前.'), V('“Sau này tôi sẽ tới”: 后.', '“I will come later”: 后.'), V('“Ảnh cũ”: 旧.', '“An old photo”: 旧.')][i],
    after: V('Giờ thì cắm ghim vào lịch, và đếm!', 'Now put the pin in the calendar, and count!'),
  })),
  l3s45c_dates: kitchen(backStep()),
  l3s45c_lift: kitchen(liftStep()),
  l3s45c_pig: kitchen(readable(lies({
    words: ['后天', '旧', '以前', '后年', '前天'], next: 'l3s45c_film',
    say: V('Lượt hai: các tấm ảnh đã đổi chỗ, và Bát Giới xem lịch. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: the pictures have changed places, and Pigsy reads the calendar. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới khoanh cả cuốn lịch: ngày nào cũng là ngày ăn bánh.', 'Pigsy draws a ring around every day of the year. They are all cake days.'),
    rounds: [
      { line: lineOf('l3s45_old'), honest: false, words: ['旧'], no: V('Tấm này sáng bóng: 新照片, không phải 旧!', 'This one shines: a 新照片, not a 旧 one!'), scene: () => show('alnewpic', 1.4, .1) },
      { line: lineOf('l3s45_yfwd'), honest: false, words: ['后年', '后天'], no: V('Đây là NGÀY 8 tới 12, không phải năm: 后天, không phải 后年!', 'These are DAYS, 8 to 12, not years: 后天, not 后年!'), scene: () => show('aldfwd', 1.4, .1) },
      { line: lineOf('l3s45_before'), honest: true, words: ['以前'], no: V('Nhà ngày xưa, mũi tên lùi: 以前 là đúng!', 'A house of long ago, an arrow back: 以前 is true!'), scene: () => show('albefore', 1.4, .1) },
      { line: lineOf('l3s45_dback'), honest: true, words: ['前天'], no: V('Ghim ở ngày 10, mũi tên lùi hai ngày: 前天 là đúng!', 'The pin is on day 10, the arrow goes back two: 前天 is true!'), scene: () => show('aldback', 1.4, .1) },
    ],
  }))),
  l3s45c_film: kitchen(halves(tell({
    who: 'villager', name: () => SISTER, line: () => 'l3s45_all', next: 'l3s45c_end', watch: ROOM,
    enter: () => { show('alnews', -1.8, -3.4, .8); elder(.3, -2.5, { r: -.2 }); an(1.45, -2.4, { r: -.2 }); pig(2.6, -2.5, { r: -.4 }); place(5.1, .7); sfx.good(); },
    text: () => V('Tờ báo in tấm ảnh gia đình với dòng chữ “Mọi người đều có mặt”. Có ai đó đã gạch chân chữ “mọi người”, hai lần. “Nét bút của em tôi,” người chị nói. An đếm từng khuôn mặt, rồi đếm lại lần nữa...', 'The newspaper printed a family picture with the words “Everyone was there.” Somebody underlined the word “everyone”, twice. “That is my sister’s pen,” says the elder one. An counts the faces, and then counts them again...'),
  }))),
  l3s45c_end: kitchen({
    who: 'wukong', read: true, apart: true, next: 'l3s46a_intro', watch: () => ROOM, card: () => wonCard(ALBUM_C, g),
    buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('l3s45a_intro') }],
    enter: () => { show('alnews', -1.8, -3.4, .8); elder(.3, -2.5, { r: -.2, mood: 'wave' }); an(1.45, -2.4, { r: -.1, mood: 'cheer' }); pig(2.6, -2.5, { r: -.3, mood: 'cheer' }); place(5.1, .7); tomorrow(...ALBUM_C); sfx.win(); },
    say: V('“Mọi người đều có mặt”, mà sao cô Lâm lại gạch chân hai lần? Tòa soạn báo chắc còn giữ bản gốc. Mai mình tới đó nhé!', '“Everyone was there.” Then why did Lin underline it twice? The newspaper must still have the original. To be continued!'),
  }),
};

for (const [steps, from] of [[ONE, 'l3s45a_intro'], [TWO, 'l3s45b_intro'], [THREE, 'l3s45c_intro']] as const) onMeadow(steps, from, V('Hai chị em, một tay áo', 'Two sisters, one sleeve'));
