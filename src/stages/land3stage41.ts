// The Borrowed Ending (design/stage-41-plan.md): Stage 41, in Land 3 (HSK 3).
// Chapter 41A borrows a dictionary and gives a book back: 还 is huán here. Chapter 41B reads one sentence twice, instead of turning two pages.
// Chapter 41C hears two tellings of one day and finds what they share; the missing last page folds out as the programme of a sports day.
import { say, sfx } from '../audio';
import { lineOf } from '../content/content';
import { PARTS, wonCard } from '../play/cards';
import { byEar, type Heard } from '../play/craft';
import { hour, onMeadow, place } from '../play/meadow/life';
import { tomorrow } from '../play/meadow/support';
import { later } from '../play/meadow/timers';
import { mend } from '../play/mend';
import { order as errands, type Errand } from '../play/order';
import { V, g, q, to, type Step } from '../play/play';
import { clearCloth, spread, type Guest, type Thing } from '../world/picnic';
import { craft, fresh, gaps, impostor, lies, poof, show, teach } from './feast';
import { counted, one, readTo, told } from './journey';
import { at, beside, readable } from './lost';
import { put, tell } from './picnic';
import { both, halves } from './school';
import { ROOM, hears, shine, thing } from './shop';
import { FOUR, hearFour, type Call, type Row } from './stop';

/** 还 as giving back, huán. The 还 of HSK 1, hái, is another word (Book.key). */
export const GIVE_BACK = '还:hsk3_0174';
/** The new words of the three chapters (20 HSK 3 entries). */
export const LIBRARY_A = ['图书馆', '借', GIVE_BACK, '字典', '词典', '查', '电子书'];
export const LIBRARY_B = ['页', '句子', '句', '遍', '常用', '记', '对话'];
export const LIBRARY_C = ['讲', '故事', '历史', '文化', '语言', '外语'];

const SHE = V('Cô thủ thư', 'The librarian'), READER = V('Giọng một bạn đọc', 'A reader’s voice'), HEADSET = V('Tai nghe của thư viện', 'The library headphones');

/** In the reading room, by day. */
const room = (s: Step): Step => { const { enter } = s; return at('library')(Object.assign(s, { enter: () => { hour(.3); enter?.(); } })); };
const it = (x: number, z: number, more: Partial<Guest> = {}): void => put('eater', x, z, { wears: 'new', ...more });
const she = (x: number, z: number, more: Partial<Guest> = {}): void => put('librarian', x, z, more);
/** Shows one thing alone while a character is taught. */
const alone = (what: Thing, size = 1.1) => (): void => { clearCloth(); show(what, 0, -2, size); shine(); };
/** What the orders of a chapter do: the librarian is glad when one is right, and Pigsy gets a wrong one wrong. */
const acts = (turn: () => number, good: readonly Thing[], bad: readonly Thing[]) => (right: boolean): void => {
  clearCloth(); if (right) she(-1.6, .3, { r: .4, mood: 'cheer' }); else put('pigsy', -1.5, .3, { r: .3, mood: 'angry' });
  show((right ? good : bad)[turn()], 1.2, 0, .95); poof(right);
};
/** Something unfolds at the back of the room for a moment. */
const flash = (what: Thing, size = 1.05): void => { show(what, 0, -3.6, size); later(2.6, () => { spread.delete(what); }); };
const NEXT1 = V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'), HERE = V('Chỗ này', 'This one');

// ---- Chapter 41A: A word on loan ---------------------------------------------------------------------------------------------------------
const DESK: Row = {
  borrow: one(0, 'lbborrow', 'Quyển sách rời kệ, về tay bạn đọc: 借.', 'A book leaves the shelf for a reader’s hands: 借.', .95),
  zi: one(1, 'lbzi', 'Quyển này giải nghĩa từng chữ một: 字典.', 'This one explains single characters: 字典.', .95),
  hall: one(2, 'lbhall', 'Tòa nhà mở cửa, trên mái có quyển sách: 图书馆.', 'A building with its doors open and a book on its roof: 图书馆.', .95),
  back: one(3, 'lbback', 'Quyển sách chui vào khe nhận sách: 还.', 'A book goes into the return slot: 还.', .95),
};
const SLIP = {
  hall: V('Câu này là 图书馆开门了: THƯ VIỆN mở cửa rồi.', 'It says 图书馆开门了: the LIBRARY is open.'), borrow: V('Câu này là 我想借书: mình muốn MƯỢN sách.', 'It says 我想借书: I’d like to BORROW a book.'),
  back: V('Câu này là 我来还书: mình đến TRẢ sách.', 'It says 我来还书: I’m here to RETURN a book.'), zi: V('Câu này là 这是我的字典: đây là TỰ ĐIỂN của mình.', 'It says 这是我的字典: this is my character DICTIONARY.'),
};
const DESK_CALLS: Call[] = [
  { need: 'back', words: [GIVE_BACK], short: 'l3s41_return', full: 'l3s41_return_not', meant: SLIP.back },
  { need: 'hall', words: ['图书馆'], short: 'l3s41_hall', full: 'l3s41_hall_not', meant: SLIP.hall },
  { need: 'borrow', words: ['借'], short: 'l3s41_borrow', full: 'l3s41_borrow_not', meant: SLIP.borrow },
  { need: 'zi', words: ['字典'], short: 'l3s41_zi', full: 'l3s41_zi_not', meant: SLIP.zi },
];
const READERS: Row = {
  tablet: one(0, 'lbtablet', 'Sách nằm trong một tấm màn hình: 电子书.', 'A book inside a screen: 电子书.', .95),
  look: one(1, 'lblook', 'Bạn này rà kính lúp để tìm: 查.', 'This one searches with a magnifying glass: 查.', .95),
  hall: one(2, 'lbhall', 'Đây là thư viện. Không ai nhắc tới nó.', 'This is the library. Nobody spoke of it.', .95),
  ci: one(3, 'lbci', 'Quyển này giải nghĩa cả từ: 词典.', 'This one explains whole words: 词典.', .95),
};
const READER_CALLS: Call[] = [
  { need: 'ci', words: ['词典'], short: 'l3s41_ci', full: 'l3s41_ci_not', meant: V('我在看词典: mình đang xem TỪ ĐIỂN.', '我在看词典: I’m reading a DICTIONARY.') },
  { need: 'tablet', words: ['电子书'], short: 'l3s41_ebook', full: 'l3s41_ebook_not', meant: V('我喜欢看电子书: mình thích đọc SÁCH ĐIỆN TỬ.', '我喜欢看电子书: I like reading E-BOOKS.') },
  { need: 'look', words: ['查'], short: 'l3s41_look', full: 'l3s41_look_not', meant: V('请查一下: xin hãy TRA thử.', '请查一下: please LOOK it UP.') },
];

let turnA = 0;
const askCounter = (): void => { she(-3.6, .2, { r: .4, mood: turnA === 0 ? 'wave' : '' }); show((['lbzi', 'lblook', 'lbslot'] as const)[turnA] ?? 'lbslot', 3.6, -.3, .75); };
const actA = acts(() => turnA, ['lbborrow', 'lblook', 'lbback'], ['cat', 'lbtablet', 'lbroll']);
const counterAct = (_: string[], right: boolean): void => { actA(right); if (right) turnA++; };
const COUNTER_ASKS: Errand[] = [
  { slots: [['我', '猫'], ['想还', '想借'], ['字典', '裤子']], want: ['我', '想借', '字典'], about: ['我', '借', '字典'], line: lineOf('l3s41_borrow_zi'), does: counterAct,
    say: V('Trên thẻ có một chữ lạ, muốn đọc thì phải tra. Nói với cô: MÌNH MUỐN MƯỢN TỰ ĐIỂN!', 'There is a strange character on the card, and it has to be looked up. Tell her: I’D LIKE TO BORROW A CHARACTER DICTIONARY!'), said: V('Cô đặt quyển sách nặng trịch lên quầy. Giờ nhờ cô tra giúp!', 'She puts the heavy book on the counter. Now ask her to look it up!'),
    gag: got => told(got.join(''), `${{ 我: 'Mình', 猫: 'Mèo' }[got[0]]} muốn ${{ 想还: 'trả', 想借: 'mượn' }[got[1]]} ${{ 字典: 'tự điển', 裤子: 'cái quần' }[got[2]]}.`, `${{ 我: 'I’d', 猫: 'The cat would' }[got[0]]} like to ${{ 想还: 'return', 想借: 'borrow' }[got[1]]} ${{ 字典: 'a dictionary', 裤子: 'trousers' }[got[2]]}.`, [
      V('Con mèo trình thẻ, đóng dấu bằng chân. Nhưng người mượn là MÌNH: 我!', 'The cat shows its card and stamps it with a paw. But the one who borrows is ME: 我!'), V('Cô chìa tay chờ, mà tay bạn trống trơn. MƯỢN là 借, 还 là trả!', 'She holds out her hand, and yours are empty. To BORROW is 借; 还 is to give back!'), V('Bát Giới đỏ mặt, giữ chặt cạp quần. TỰ ĐIỂN là 字典.', 'Pigsy blushes and holds on to his belt. A DICTIONARY is 字典.')], got, ['我', '想借', '字典']) },
  { slots: [['请', '别'], ['查', '吃'], ['一下', '一天']], want: ['请', '查', '一下'], about: ['请', '查', '一下'], line: lineOf('l3s41_look'), does: counterAct,
    say: V('Quyển tự điển dày cả nghìn trang. Nhờ cô: XIN HÃY TRA THỬ!', 'The dictionary has a thousand pages. Ask her: PLEASE LOOK IT UP!'), said: V('Kính lúp lia một vòng. Chữ lạ là 还, và ở đây đọc là huán, trả lại!', 'The glass sweeps round. The strange character is 还, and here it is said huán, to give back!'),
    gag: got => told(got.join(''), `${{ 请: 'Xin hãy', 别: 'Đừng' }[got[0]]} ${{ 查: 'tra', 吃: 'ăn' }[got[1]]} ${{ 一下: 'thử', 一天: 'cả ngày' }[got[2]]}.`, `${{ 请: 'Please', 别: 'Don’t' }[got[0]]} ${{ 查: 'look it up', 吃: 'eat it' }[got[1]]}${{ 一下: ' quickly', 一天: ' all day long' }[got[2]]}.`, [
      V('Cô gấp phập quyển sách lại. Nhờ vả thì bắt đầu bằng 请!', 'She claps the book shut. To ask nicely, start with 请!'), V('Quỷ Nuốt Chữ há miệng, chữ trong sách run cầm cập. TRA là 查!', 'The Word-Eater opens its mouth, and the letters tremble. To LOOK UP is 查!'), V('Tra cả ngày thì thư viện đóng cửa mất. MỘT CHÚT là 一下.', 'All day? The library would close. Just a moment is 一下.')], got, ['请', '查', '一下']) },
  { slots: [['我', '猫'], ['来还', '来买'], ['书', '茶']], want: ['我', '来还', '书'], about: ['我', GIVE_BACK, '书'], line: lineOf('l3s41_return'), does: counterAct,
    say: V('Quyển sách mất trang cuối vẫn phải trả đúng hạn. Nói: MÌNH ĐẾN TRẢ SÁCH!', 'The book without a last page is still due back today. Say: I’M HERE TO RETURN A BOOK!'),
    gag: got => told(got.join(''), `${{ 我: 'Mình', 猫: 'Mèo' }[got[0]]} đến ${{ 来还: 'trả', 来买: 'mua' }[got[1]]} ${{ 书: 'sách', 茶: 'trà' }[got[2]]}.`, `${{ 我: 'I’m', 猫: 'The cat is' }[got[0]]} here to ${{ 来还: 'return', 来买: 'buy' }[got[1]]} ${{ 书: 'a book', 茶: 'tea' }[got[2]]}.`, [
      V('Con mèo đang ngủ trên khe trả sách. Người đến trả là MÌNH: 我.', 'The cat is asleep on the return slot. The one who came is ME: 我.'), V('Cô thủ thư cười: “Ở đây đâu có bán!” TRẢ là 还, đọc là huán.', 'The librarian laughs: “Nothing is for sale here!” To RETURN is 还, said huán.'), V('Trà đổ vào khe trả sách, cái kệ giật mình chạy mất. SÁCH là 书!', 'Tea in the return slot! The shelf takes fright and rolls off. A BOOK is 书!')], got, ['我', '来还', '书']) },
];

/** The shelf by title. Whoever only wants to look up a character may have either dictionary; whoever names a title gets that one. */
const TITLES: Row = {
  slot: one(0, 'lbslot', 'Đây là khe trả sách: 还书.', 'This is the return slot: 还书.', .9),
  zi: one(1, 'lbbooka', 'Bìa ghi 字典.', 'The cover says 字典.', .95),
  ci: one(2, 'lbbookb', 'Bìa ghi 词典.', 'The cover says 词典.', .95),
  tablet: one(3, 'lbtablet', 'Đây là máy đọc 电子书.', 'This one holds 电子书.', .95),
};
const LOANS = [
  { need: 'ci', words: ['查'], key: 'l3s41_any', meant: V('我想查一个字: muốn TRA một chữ, quyển tra nào cũng được.', '我想查一个字: to LOOK UP a character, and any dictionary will do.') },
  { need: 'ci', words: ['词典'], key: 'l3s41_give_ci', meant: V('请给我词典: phải đúng cuốn có 词, TỪ ĐIỂN.', '请给我词典: it must be the one with 词, the WORD DICTIONARY.') },
  { need: 'slot', words: [GIVE_BACK], key: 'l3s41_return', meant: V('我来还书: người này đến TRẢ sách.', '我来还书: this one came to RETURN a book.') },
  { need: 'tablet', words: ['电子书'], key: 'l3s41_want_ebook', meant: V('我想借电子书: muốn mượn SÁCH ĐIỆN TỬ.', '我想借电子书: an E-BOOK, please.') },
];
let loan = 0;
const shelf = (): void => { clearCloth(); for (const s of Object.values(TITLES)) s.put(s.x); };
const lending = (): Step => {
  const s = byEar(craft, {
    who: 'villager', kind: 'T10', words: ['查', '词典', GIVE_BACK, '电子书'], from: [2.8, 4.8], folk: [], next: 'l3s41a_pig', watch: FOUR, enter: () => { loan = 0; shelf(); }, calm: () => { loan++; shelf(); },
    spots: Object.fromEntries(Object.entries(TITLES).map(([k, { x }]) => [k, { x, z: 1, y: 3.4, button: k === 'slot' ? V('Bỏ vào khe trả', 'Use the return slot') : V('Đưa cái này', 'Hand this one over') }])),
    say: V('Bạn đứng quầy thay cô một lát. Nghe bạn đọc cần gì, rồi đọc tên trên bìa!', 'You mind the counter for a while. Listen to what each reader wants, and read the titles!'),
    after: () => V('Ai cũng có đúng thứ mình cần. Cô đóng dấu lên phiếu trả sách!', 'Everybody has what they came for. And the return slip gets its stamp!'),
    rounds: () => LOANS.map((d, r): Heard => ({
      line: hears(d.key, d.key + '_not'), need: d.need, words: d.words, win: () => sfx.good(),
      next: r === 0 ? V('Tra được rồi! Quyển nào cũng có chữ ấy. Người tiếp theo gọi đúng tên sách đấy!', 'Found it! Either book has that character. The next reader asks for one by its title!') : V('Đúng thứ họ cần! Người tiếp theo.', 'Just what they wanted! Next reader.'),
      wrong: id => { const m = both(TITLES[id].is, d.meant); return id === 'slot' ? V(`${m.vi} Chưa mượn mà đã trả, cái kệ dỗi lăn đi mất!`, `${m.en} Returned before it was borrowed? The shelf rolls off in a huff!`) : m; },
    })),
  });
  const { go } = s;
  s.go = () => {
    const all = go!(), right = all.find(t => t.id === 'ci');
    return all.map(t => {
      if (loan === 0 && t.id === 'zi' && right) return { ...right, id: 'zi', x: t.x, z: t.z };
      if (!t.no || t.id !== 'slot') return t;
      // A return that comes too soon: the shelf rolls away until the request has been said again.
      return { ...t, act: () => { t.act?.(); const n = loan; flash('lbroll'); later(2.4, () => { if (loan === n && !q.done && s.line) say(s.line); }); } };
    });
  };
  return readable(Object.assign(s, { label: V('Nghe rồi đưa đúng thứ', 'Listen and hand it over'), name: () => READER }));
};

const ONE: Record<string, Step> = {
  l3s41a_intro: room(halves(tell({
    who: 'villager', name: () => SHE, line: () => 'l3s41_return', next: 'l3s41a_teach1', watch: ROOM,
    enter: () => { fresh(); show('lbtorn', -3.2, -3.8, .95); show('lbcard', 3.6, -3.9, .75); she(-1.1, -2.6, { r: .3, mood: 'wave' }); it(1.7, -2.5, { r: -.3, mood: 'sad' }); place(4.9, .7); },
    text: () => V('Quyển sách mất trang cuối! Ai cũng quay sang nhìn Quỷ Nuốt Chữ. Nó há to miệng cho xem: giữa hai hàm răng chỉ có một tấm thẻ thư viện. Cô thủ thư chìa tay: “Bạn đến trả sách à?”', 'The book has no last page! Everybody turns to the Word-Eater. It opens wide to show them: all it has between its teeth is a library card. The librarian holds out her hand: “Are you here to return a book?”'),
  }))),
  l3s41a_teach1: room(teach({
    who: 'sandy', next: 'l3s41a_read',
    list: [
      { ch: '图', word: '图书馆', say: V('Khung 囗 ôm lấy bức tranh: 图. Tranh và sách, 图书, ở cùng một chỗ.', 'A frame 囗 around a picture: 图. Pictures and books, 图书, live in one place.'), does: alone('lbtorn') },
      { ch: '馆', word: '图书馆', only: PARTS.馆, say: V('饣 ở bên trái. Viết 官: 馆, tòa nhà chung. 图书馆 là THƯ VIỆN!', '饣 is on the left. Write 官: 馆, a public building. 图书馆 is a LIBRARY!'), does: alone('lbhall') },
      { ch: '借', word: '借', only: PARTS.借, say: V('Một người 亻 ở bên trái. Viết 昔: 借, MƯỢN!', 'A person 亻 on the left. Write 昔: 借, to BORROW!'), does: alone('lbborrow') },
      { ch: '还', word: GIVE_BACK, say: V('辶 bước chân quay về: 还, TRẢ LẠI. Bạn từng gặp 还 đọc là hái; ở đây đọc là huán!', '辶, footsteps coming back: 还, to GIVE BACK. You have met 还 said hái; here it is huán!'), does: alone('lbback') },
      { ch: '典', word: '字典', say: V('Quyển sách quý đặt trên bệ: 典. 字 chữ + 典: TỰ ĐIỂN!', 'A precious book on a stand: 典. 字, character, + 典: a DICTIONARY!'), does: alone('lbzi') },
    ],
    after: V('借 là mượn đi, 还 huán là trả về. 字典 giải nghĩa từng chữ.', '借 and the book goes out, 还 huán and it comes back. A 字典 explains single characters.'),
  })),
  l3s41a_read: room(readTo({
    who: 'sandy', name: V('Phiếu kẹp trong sách', 'A slip from a book'), label: V('Đọc phiếu rồi tới đúng chỗ', 'Read the slip and go there'), button: V('Kẹp ở đây', 'Clip it here'), words: ['图书馆', '借', GIVE_BACK, '字典'], row: DESK, next: 'l3s41a_hear1',
    say: V('Phiếu thư viện rơi ra đầy bàn. Đọc từng tờ: nó thuộc về cảnh nào?', 'Library slips drop out of the book. Read each one: which scene does it belong to?'),
    after: V('Phiếu nào chỗ nấy! Từ giữa các kệ có tiếng thì thầm.', 'Every slip is in its place! And somebody whispers between the shelves.'),
    notices: [
      { line: 'l3s41_borrow', words: ['借'], need: 'borrow', meant: SLIP.borrow, said: V('Đúng chỗ mượn sách! Phiếu tiếp theo.', 'That is where books go out! Next slip.') },
      { line: 'l3s41_zi', words: ['字典'], need: 'zi', meant: SLIP.zi, said: V('Đúng quyển tự điển! Phiếu tiếp theo.', 'The dictionary! Next slip.') },
      { line: 'l3s41_return', words: [GIVE_BACK], need: 'back', meant: SLIP.back, said: V('Đúng khe trả sách! Còn một phiếu.', 'The return slot! One slip left.') },
      { line: 'l3s41_hall', words: ['图书馆'], need: 'hall', meant: SLIP.hall, said: V('', '') },
    ],
  })),
  l3s41a_hear1: room(hearFour({
    row: DESK, calls: DESK_CALLS, next: 'l3s41a_ink1', name: () => READER, stand: () => {}, label: V('Nghe rồi tìm đúng cảnh', 'Listen and find the scene'), button: HERE, next1: NEXT1,
    say: V('Trong thư viện ai cũng nói khẽ. Nghe rồi tới đúng cảnh!', 'Everybody whispers in a library. Listen, and go to the right scene!'),
    after: V('Mượn hay trả, bạn nghe không nhầm!', 'Borrowing or returning, you never mixed them up!'),
  })),
  l3s41a_ink1: room(mend({
    who: 'tripitaka', words: ['图书馆', '借', GIVE_BACK, '字典'], hide: true, next: 'l3s41a_teach2',
    get only() { return { 馆: PARTS.馆, 借: PARTS.借, ...gaps({ 图: [2, 3, 4, 5, 6], 还: [4, 5, 6], 典: [5, 6, 7] }) }; },
    holes: [
      { hz: '图书馆', at: [0, 1, 2], caption: V('thư viện', 'library'), line: '图书馆' },
      { hz: '想借书', at: 1, caption: V('muốn mượn sách', 'to borrow a book'), line: '借' },
      { hz: '来还书', at: 1, caption: V('đến trả sách', 'here to return a book'), line: GIVE_BACK },
      { hz: '我的字典', at: [2, 3], caption: V('tự điển của mình', 'my dictionary'), line: '字典' },
    ],
    say: i => [V('Tấm thẻ dính nước miếng, chữ nhòe hết! “Thư viện”.', 'The card is wet with drool, and the ink has run! “Library”.'), V('“Muốn mượn sách”.', '“To borrow a book”.'), V('“Đến trả sách”.', '“Here to return a book”.'), V('“Tự điển của mình”.', '“My dictionary”.')][i],
    after: V('Thẻ đã đọc được. Giờ xem trên kệ còn gì để tra!', 'The card can be read again. Now see what else there is to look things up in!'),
  })),
  l3s41a_teach2: room(teach({
    who: 'tripitaka', next: 'l3s41a_signs',
    list: [
      { ch: '词', word: '词典', only: [2, 3, 4, 5, 6], say: V('讠 lời nói ở bên trái. Viết 司: 词, từ. 词典 giải nghĩa cả TỪ!', '讠, speech, is on the left. Write 司: 词, a word. A 词典 explains whole WORDS!'), does: alone('lbci') },
      { ch: '查', word: '查', say: V('木 ở trên, 旦 ở dưới: 查, TRA! Tiếng Việt cũng là “tra”.', '木 on top, 旦 below: 查, to LOOK UP!'), does: alone('lblook') },
      { ch: '电', word: '电子书', say: V('电 điện. 电子 điện tử + 书 sách: SÁCH ĐIỆN TỬ!', '电 is electric. 电子, electronic, + 书, book: an E-BOOK!'), does: alone('lbtablet') },
    ],
    after: V('Tra một chữ thì 字典 hay 词典 đều được. Ai gọi đúng tên thì đưa đúng quyển ấy!', 'To look up a character, a 字典 or a 词典 will do. But if somebody names one, hand over that one!'),
  })),
  l3s41a_signs: room(impostor({
    who: 'sandy', words: ['词典', '查', '电子书', '图书馆'], next: 'l3s41a_hear2',
    say: V('Ba tấm biển trên kệ, một tấm treo nhầm. Tấm nào?', 'Three signs on the shelves, and one hangs in the wrong place. Which?'),
    after: V('Biển đúng hết! Nghe xem mỗi bạn đọc đang làm gì.', 'All the signs are right! Now hear what the readers are doing.'),
    rounds: [
      { said: V('Đúng! Rà kính lúp để tìm là 查. Thêm lượt nữa.', 'Right! Searching with a glass is 查. Once more.'), stands: [
        { hz: '词典', under: thing('lbci', .95), no: V('Quyển sách giải nghĩa từ: 词典 đúng rồi.', 'A book that explains words: 词典 is right.'), words: ['词典'] },
        { hz: '电子书', under: thing('lblook', .95), lies: true, truth: '查', words: ['电子书', '查'] },
        { hz: '电子书', under: thing('lbtablet', .95), no: V('Sách trong màn hình: 电子书 đúng rồi.', 'A book inside a screen: 电子书 is right.'), words: ['电子书'] },
      ] },
      { said: V('Đúng! Đây là 电子书. Lượt cuối.', 'Right! This is a 电子书. Last one.'), stands: [
        { hz: '图书馆', under: thing('lbtablet', .95), lies: true, truth: '电子书', words: ['图书馆', '电子书'] },
        { hz: '查', under: thing('lblook', .95), no: V('Đang rà kính lúp để tìm: 查 đúng rồi.', 'Searching with a glass: 查 is right.'), words: ['查'] },
        { hz: '词典', under: thing('lbci', .95), no: V('Quyển sách giải nghĩa từ: 词典 đúng rồi.', 'A book that explains words: 词典 is right.'), words: ['词典'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '查', under: thing('lblook', .95), no: V('Đang rà kính lúp để tìm: 查 đúng rồi.', 'Searching with a glass: 查 is right.'), words: ['查'] },
        { hz: '电子书', under: thing('lbtablet', .95), no: V('Sách trong màn hình: 电子书 đúng rồi.', 'A book inside a screen: 电子书 is right.'), words: ['电子书'] },
        { hz: '图书馆', under: thing('lbci', .95), lies: true, truth: '词典', words: ['图书馆', '词典'] },
      ] },
    ],
  })),
  l3s41a_hear2: room(hearFour({
    row: READERS, calls: READER_CALLS, next: 'l3s41a_say', name: () => READER, stand: () => {}, label: V('Nghe rồi tìm đúng cảnh', 'Listen and find the scene'), button: HERE, next1: NEXT1,
    say: V('Mỗi bạn đọc mê một thứ khác nhau. Nghe rồi tới đó!', 'Every reader loves something else. Listen, and go there!'),
    after: V('Tra, đọc hay lướt màn hình: bạn nghe ra cả!', 'Looking up, reading, swiping: you heard them all!'),
  })),
  l3s41a_say: room(counted(() => { turnA = 0; }, errands(beside(askCounter), {
    who: 'wukong', words: ['我', '借', '字典', '请', '查', '一下', GIVE_BACK, '书'], whole: true, next: 'l3s41a_ink2',
    after: V('Cô gật đầu rồi bảo: “Trông quầy giúp cô một lát nhé!”', 'She nods and says: “Would you mind the counter for a moment?”'), rounds: COUNTER_ASKS,
  }))),
  l3s41a_ink2: room(mend({
    who: 'tripitaka', words: ['词典', '查', '电子书'], hide: true, next: 'l3s41a_desk',
    get only() { return gaps({ 词: [2, 3, 4, 5, 6], 典: [5, 6, 7], 查: [4, 5, 6, 7, 8], 电: [3, 4] }); },
    holes: [
      { hz: '看词典', at: [1, 2], caption: V('xem từ điển', 'reading a dictionary'), line: '词典' },
      { hz: '查一下', at: 0, caption: V('tra thử', 'look it up'), line: '查' },
      { hz: '电子书', at: [0, 1, 2], caption: V('sách điện tử', 'an e-book'), line: '电子书' },
    ],
    say: i => [V('Viết nhãn mới cho quầy, từ trí nhớ! “Xem từ điển”.', 'Write new labels for the counter, from memory! “Reading a dictionary”.'), V('“Tra thử”.', '“Look it up”.'), V('“Sách điện tử”.', '“An e-book”.')][i],
    after: V('Nhãn đã dán. Quầy mở cửa, bạn đọc xếp hàng rồi!', 'The labels are up. The counter opens, and the readers are queueing!'),
  })),
  l3s41a_desk: room(lending()),
  l3s41a_pig: room(readable(lies({
    words: ['借', '查', '字典', '图书馆', '词典'], next: 'l3s41a_end',
    say: V('Bát Giới giành ghế thủ thư, giới thiệu từng thứ. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy grabs the librarian’s chair and explains everything. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới bị mời ra ngoài, vì ngáy trong thư viện.', 'Pigsy is asked to leave, for snoring in the library.'),
    rounds: [
      { line: lineOf('l3s41_borrow'), honest: false, words: ['借'], no: V('Quyển sách đang chui vào khe trả: đâu phải 借!', 'The book is going into the return slot: that is no 借!'), scene: () => show('lbback', 1.4, .1) },
      { line: lineOf('l3s41_he_looks'), honest: true, words: ['查', '字典'], no: V('Bạn ấy đang rà kính lúp kìa: 他在查字典 là đúng!', 'Look, he is searching with a glass: 他在查字典 is true!'), scene: () => show('lblook', 1.4, .1) },
      { line: lineOf('l3s41_hall'), honest: true, words: ['图书馆'], no: V('Cửa thư viện mở toang kìa: 图书馆开门了 là đúng!', 'The library doors stand wide open: 图书馆开门了 is true!'), scene: () => show('lbhall', 1.4, .1) },
      { line: lineOf('l3s41_is_ci'), honest: false, words: ['词典'], no: V('Đây là cái khe trả sách, không phải 词典!', 'This is the return slot, it is no 词典!'), scene: () => show('lbslot', 1.4, .1) },
    ],
  }))),
  l3s41a_end: room({
    who: 'wukong', read: true, apart: true, next: 'l3s41b_intro', watch: () => ROOM, card: () => wonCard(LIBRARY_A, g),
    enter: () => { show('lbcard', -3.1, -3.7, .95); she(-1, -2.7, { r: .2, mood: 'cheer' }); it(1.6, -2.6, { r: -.3 }); place(4.9, .6); tomorrow(...LIBRARY_A); sfx.win(); },
    say: V('Phiếu trả sách đã đóng dấu! Nhưng trước khi cất sách, cô muốn nghe đọc thử một câu. Nghỉ ở đây hay vào phòng đọc?', 'The return slip is stamped! But before the book goes back, the librarian would like to hear one sentence of it. Rest here, or go on into the reading room?'),
  }),
};

// ---- Chapter 41B: One sentence twice -------------------------------------------------------------------------------------------------------
const PAGES: Row = {
  long: one(0, 'lblong', 'Một câu dài ngoằng, mãi mới tới dấu chấm: 句子.', 'One endless sentence, and the full stop is miles away: 句子.', .95),
  again: one(1, 'lbagain', 'Đọc xong lại đọc từ đầu: 再读一遍.', 'Read to the end, and then from the start again: 再读一遍.', .95),
  page: one(2, 'lbpage', 'Trang có ghi số 1: 第一页.', 'The page with the number 1: 第一页.', .95),
  first: one(3, 'lbfirst', 'Ba câu ngắn, câu số 1 được tô vàng: 第一句.', 'Three short sentences, and number 1 is marked: 第一句.', .95),
};
const MARK = {
  page: V('Câu này là 请看第一页: xem TRANG thứ nhất.', 'It says 请看第一页: look at PAGE one.'), long: V('Câu này là 这个句子很长: CÂU này rất dài.', 'It says 这个句子很长: this SENTENCE is very long.'),
  first: V('Câu này là 请读第一句: đọc CÂU thứ nhất.', 'It says 请读第一句: read the first SENTENCE.'), again: V('Câu này là 请再读一遍: đọc lại một LẦN nữa.', 'It says 请再读一遍: read it one more TIME.'),
};
const PAGE_CALLS: Call[] = [
  { need: 'first', words: ['句'], short: 'l3s41_first', full: 'l3s41_first_not', meant: MARK.first },
  { need: 'again', words: ['遍'], short: 'l3s41_again', full: 'l3s41_again_not', meant: MARK.again },
  { need: 'long', words: ['句子'], short: 'l3s41_long', full: 'l3s41_long_not', meant: MARK.long },
  { need: 'page', words: ['页'], short: 'l3s41_page', full: 'l3s41_page_not', meant: MARK.page },
];
const MARGIN: Row = {
  note: one(0, 'lbnote', 'Cây bút đang ghi vào sổ: 记.', 'A pen writes in a notebook: 记.', .95),
  page: one(1, 'lbpage', 'Đây là trang số 1. Không ai nhắc tới nó.', 'This is page one. Nobody spoke of it.', .95),
  common: one(2, 'lbcommon', 'Từ này ai cũng cầm tới, 999 lần rồi: 常用.', 'Everybody reaches for this word, 999 times so far: 常用.', .95),
  talk: one(3, 'lbtalk', 'Hai người nói qua nói lại: 对话.', 'Two people talk back and forth: 对话.', .95),
};
const MARGIN_CALLS: Call[] = [
  { need: 'common', words: ['常用'], short: 'l3s41_common', full: 'l3s41_common_not', meant: V('这是常用的词: đây là từ THƯỜNG DÙNG.', '这是常用的词: this word is COMMONLY USED.') },
  { need: 'talk', words: ['对话'], short: 'l3s41_talk', full: 'l3s41_talk_not', meant: V('请听对话: mời nghe ĐỐI THOẠI.', '请听对话: listen to the DIALOGUE.') },
  { need: 'note', words: ['记'], short: 'l3s41_note', full: 'l3s41_note_not', meant: V('请记下来: hãy GHI lại.', '请记下来: please WRITE it DOWN.') },
];

/** Reading aloud: 遍 asks for the sentence that was just read, not for another page. The board at the back counts the readings. */
const PLACES: Row = {
  one: one(0, 'lblineone', 'Đây là câu số 1.', 'This is sentence number 1.', .92),
  page: one(1, 'lbturn', 'Đây là lật sang trang số 2.', 'This turns to page 2.', .92),
  note: one(2, 'lbnote', 'Đây là ghi vào sổ.', 'This writes in the notebook.', .92),
  two: one(3, 'lblinetwo', 'Đây là câu số 2.', 'This is sentence number 2.', .92),
};
const READINGS = [
  { need: 'page', words: ['页'], key: 'l3s41_page_two', meant: V('Cô bảo 请看第二页: xem TRANG thứ hai.', 'She said 请看第二页: look at PAGE two.'), next: V('Đã sang trang 2. Nghe tiếp nào.', 'Page two it is. Listen again.') },
  { need: 'two', words: ['句'], key: 'l3s41_second', meant: V('Cô bảo 请读第二句: đọc CÂU thứ hai.', 'She said 请读第二句: read the second SENTENCE.'), next: V('Đọc xong một lần! Cô thủ thư nghiêng tai: cô muốn gì nữa?', 'Read once! The librarian cups her ear: what does she want now?') },
  { need: 'two', words: ['遍'], key: 'l3s41_again', meant: V('Cô bảo 请再读一遍: đọc lại câu VỪA ĐỌC, câu số 2.', 'She said 请再读一遍: read what you have JUST READ again, sentence number 2.'), next: V('Hai lần, cùng một câu! Còn một việc nữa.', 'Twice, and the same sentence! One more thing.') },
  { need: 'one', words: ['句'], key: 'l3s41_first', meant: V('Cô bảo 请读第一句: đọc CÂU thứ nhất.', 'She said 请读第一句: read the first SENTENCE.'), next: V('', '') },
];
let reading = 0;
const lectern = (): void => { clearCloth(); for (const s of Object.values(PLACES)) s.put(s.x); if (reading >= 2) show(reading === 2 ? 'lbtallyone' : 'lbtallytwo', 0, -3.6, 1.05); };
const aloud = (): Step => {
  const s = byEar(craft, {
    who: 'villager', kind: 'T10', words: ['页', '句', '遍'], from: [2.8, 4.8], folk: [], next: 'l3s41b_teach2', watch: FOUR, enter: () => { reading = 0; lectern(); }, calm: () => { reading++; lectern(); },
    spots: Object.fromEntries(Object.entries(PLACES).map(([k, { x }]) => [k, { x, z: 1, y: 3.4, button: k === 'page' ? V('Lật trang', 'Turn the page') : k === 'note' ? V('Ghi vào sổ', 'Write it down') : V('Đọc câu này', 'Read this one') }])),
    say: V('Cô thủ thư nhắm mắt lắng nghe. Làm đúng từng việc cô nhờ, và nhớ câu bạn vừa đọc!', 'The librarian listens with her eyes shut. Do just what she asks, and remember which sentence you read last!'),
    after: () => V('Hai lần đọc đã ghi vào sổ. Cùng một câu, mà lần sau nghe hay hơn!', 'Two readings are in the log. The same sentence, and it sounded better the second time!'),
    rounds: () => READINGS.map((d): Heard => ({
      line: hears(d.key, d.key + '_not'), need: d.need, words: d.words, win: () => sfx.good(), next: d.next,
      wrong: id => { const m = both(PLACES[id].is, d.meant); return d.need !== 'page' && id === 'page' ? V(`${m.vi} Gió lật liền hai trang, tóc cô bay tung!`, `${m.en} Two pages turn at once, and the wind ruffles her hair!`) : m; },
    })),
  });
  return readable(Object.assign(s, { label: V('Nghe rồi đọc cho cô', 'Listen and read to her'), name: () => SHE }));
};

let turnB = 0;
const askReader = (): void => { she(-3.6, .2, { r: .4, mood: turnB === 0 ? 'wave' : '' }); show((['lblineone', 'lbtallyone', 'lbnote'] as const)[turnB] ?? 'lbnote', 3.6, -.3, .75); };
const actB = acts(() => turnB, ['lblineone', 'lbagain', 'lbnote'], ['lbturn', 'cat', 'lbtalk']);
const readerAct = (_: string[], right: boolean): void => { actB(right); if (right) turnB++; };
const READER_ASKS: Errand[] = [
  { slots: [['请', '别'], ['吃', '读'], ['第一页', '第一句']], want: ['请', '读', '第一句'], about: ['请', '读', '句'], line: lineOf('l3s41_first'), does: readerAct,
    say: V('Giờ tới lượt Quỷ Nuốt Chữ đọc. Chỉ một câu thôi kẻo nó nuốt cả trang! Bảo nó: MỜI ĐỌC CÂU THỨ NHẤT!', 'Now the Word-Eater reads. Just one sentence, or it will swallow the page! Tell it: PLEASE READ THE FIRST SENTENCE!'), said: V('Nó đọc rõ từng chữ, không nuốt chữ nào! Hay quá, đọc lại đi!', 'It reads every word and swallows none! Lovely, once more!'),
    gag: got => told(got.join(''), `${{ 请: 'Mời', 别: 'Đừng' }[got[0]]} ${{ 吃: 'ăn', 读: 'đọc' }[got[1]]} ${{ 第一页: 'trang', 第一句: 'câu' }[got[2]]} thứ nhất.`, `${{ 请: 'Please', 别: 'Don’t' }[got[0]]} ${{ 吃: 'eat', 读: 'read' }[got[1]]} the first ${{ 第一页: 'page', 第一句: 'sentence' }[got[2]]}.`, [
      V('Nó ngậm miệng lại, buồn thiu. MỜI là 请!', 'It shuts its mouth and looks crushed. To invite, say 请!'), V('Rột! Mất toi một góc sách. ĐỌC là 读, không phải 吃!', 'Crunch! There goes a corner of the book. To READ is 读, not 吃!'), V('Nó đọc cả trang, tới tối vẫn chưa xong. CÂU là 句, 页 là trang.', 'It reads the whole page, and it is still going at nightfall. A SENTENCE is 句; 页 is a page.')], got, ['请', '读', '第一句']) },
  { slots: [['请再', '别再'], ['睡', '读'], ['一遍', '一年']], want: ['请再', '读', '一遍'], about: ['请', '读', '遍'], line: lineOf('l3s41_again'), does: readerAct,
    say: V('Cô muốn nghe lại từ đầu tới cuối. Nói: MỜI ĐỌC LẠI MỘT LẦN NỮA!', 'She wants to hear it again, from start to finish. Say: PLEASE READ IT ONCE MORE!'), said: V('Đọc lần hai còn hay hơn! Giờ ghi câu ấy vào sổ.', 'Even better the second time! Now that sentence goes into the notebook.'),
    gag: got => told(got.join(''), `${{ 请再: 'Mời', 别再: 'Đừng' }[got[0]]} ${{ 睡: 'ngủ', 读: 'đọc' }[got[1]]} thêm ${{ 一遍: 'một lần', 一年: 'một năm' }[got[2]]}.`, `${{ 请再: 'Please', 别再: 'Don’t' }[got[0]]} ${{ 睡: 'sleep', 读: 'read' }[got[1]]} ${{ 一遍: 'one more time', 一年: 'for one more year' }[got[2]]}.`, [
      V('Nó gấp sách lại, tủi thân. Mời thì dùng 请!', 'It closes the book, quite hurt. To invite, use 请!'), V('Cả thư viện ngáy khò khò. ĐỌC là 读!', 'The whole library starts to snore. To READ is 读!'), V('Một năm trôi qua, lá rụng đầy bàn. MỘT LẦN là 一遍.', 'A year goes by, and leaves cover the table. ONE TIME is 一遍.')], got, ['请再', '读', '一遍']) },
  { slots: [['别', '请'], ['记', '跑'], ['下来', '起来']], want: ['请', '记', '下来'], about: ['请', '记', '下来'], line: lineOf('l3s41_note'), does: readerAct,
    say: V('Nhờ Đường Tăng ghi câu hay ấy lại. Nói: HÃY GHI LẠI NHÉ!', 'Ask Tripitaka to keep that sentence. Say: PLEASE WRITE IT DOWN!'),
    gag: got => told(got.join(''), `${{ 请: 'Hãy', 别: 'Đừng' }[got[0]]} ${{ 记: 'ghi', 跑: 'chạy' }[got[1]]} ${{ 下来: got[1] === '跑' ? 'xuống' : 'lại', 起来: got[1] === '跑' ? 'lên' : 'nhớ' }[got[2]]}.`, `${{ 请: 'Please', 别: 'Don’t' }[got[0]]} ${{ 记: got[2] === '下来' ? 'write it down' : 'call it to mind', 跑: got[2] === '下来' ? 'run down here' : 'start running' }[got[1]]}.`, [
      V('Bút dừng giữa chừng, câu hay bay mất. Nhờ thì dùng 请!', 'The pen stops halfway, and the sentence flies away. To ask, use 请!'), V('Đường Tăng xắn áo chạy vòng quanh kệ sách. GHI là 记!', 'Tripitaka gathers up his robe and runs round the shelves. To WRITE DOWN is 记!'), V('Ghi cho nằm LẠI trên giấy thì là 记下来.', 'What you set DOWN on paper is 记下来.')], got, ['请', '记', '下来']) },
];

const TWO: Record<string, Step> = {
  l3s41b_intro: room(halves(tell({
    who: 'villager', name: () => SHE, line: () => 'l3s41_again', next: 'l3s41b_teach1', watch: ROOM,
    enter: () => { fresh(); show('lblong', -3.1, -3.8, .95); she(-1.1, -2.6, { r: .3, mood: 'wave' }); it(1.7, -2.5, { r: -.3 }); place(4.9, .7); },
    text: () => V('Ai đó đã ghi bút chì bên lề sách: “Đọc kỹ thì sẽ thấy trang cuối.” Cô thủ thư ngồi xuống nghe. Cô có một tật: câu nào hay, cô bắt đọc lại!', 'Somebody has pencilled in the margin: “Read closely, and you will find the last page.” The librarian sits down to listen. She has one habit: whatever she likes, she wants to hear again!'),
  }))),
  l3s41b_teach1: room(teach({
    who: 'sandy', next: 'l3s41b_read',
    list: [
      { ch: '页', word: '页', say: V('Ngày xưa 页 vẽ cái đầu người. Giờ nó là một TRANG sách!', 'Long ago 页 was a drawing of a head. Now it is a PAGE of a book!'), does: alone('lbpage') },
      { ch: '句', word: '句', say: V('勹 ôm lấy cái miệng 口: nói gọn một hơi. 句 đếm từng CÂU!', '勹 wrapped round a mouth 口: said in one go. 句 counts SENTENCES!'), does: alone('lbfirst') },
      { ch: '子', word: '句子', say: V('句 thêm cái đuôi 子: 句子, một CÂU!', '句 with the little tail 子: 句子, a SENTENCE!'), does: alone('lblong') },
      { ch: '遍', word: '遍', only: PARTS.遍, say: V('辶 bước chân ở dưới. Viết 扁: đi hết một lượt, 遍, một LẦN từ đầu tới cuối!', '辶, footsteps, is below. Write 扁: all the way through, 遍, one TIME from start to finish!'), does: alone('lbagain') },
    ],
    after: V('第一页 là trang đầu, 第一句 là câu đầu, 一遍 là một lần đọc trọn.', '第一页 is the first page, 第一句 the first sentence, 一遍 one whole reading.'),
  })),
  l3s41b_read: room(readTo({
    who: 'sandy', name: V('Ghi chú bên lề sách', 'A note in the margin'), label: V('Đọc rồi tới đúng chỗ', 'Read and go there'), button: V('Đánh dấu ở đây', 'Mark it here'), words: ['页', '句子', '句', '遍'], row: PAGES, next: 'l3s41b_hear1',
    say: V('Bên lề có bốn dòng ghi chú. Mỗi dòng nói về cảnh nào?', 'There are four notes in the margin. Which scene does each one speak of?'),
    after: V('Bốn ghi chú đều khớp! Giờ nghe các bạn đọc ngồi quanh bàn.', 'All four notes fit! Now listen to the readers at the table.'),
    notices: [
      { line: 'l3s41_page', words: ['页'], need: 'page', meant: MARK.page, said: V('Đúng trang số 1! Ghi chú tiếp theo.', 'Page one! Next note.') },
      { line: 'l3s41_long', words: ['句子'], need: 'long', meant: MARK.long, said: V('Đúng câu dài ngoằng! Ghi chú tiếp theo.', 'The endless sentence! Next note.') },
      { line: 'l3s41_again', words: ['遍'], need: 'again', meant: MARK.again, said: V('Đúng, đọc lại từ đầu! Còn một dòng.', 'Right, from the start again! One left.') },
      { line: 'l3s41_first', words: ['句'], need: 'first', meant: MARK.first, said: V('', '') },
    ],
  })),
  l3s41b_hear1: room(hearFour({
    row: PAGES, calls: PAGE_CALLS, next: 'l3s41b_ink1', name: () => READER, stand: () => {}, label: V('Nghe rồi tìm đúng cảnh', 'Listen and find the scene'), button: HERE, next1: NEXT1,
    say: V('Trang, câu hay lần? Nghe rồi tới đúng cảnh!', 'A page, a sentence, or one more time? Listen, and go there!'),
    after: V('Trang ra trang, câu ra câu!', 'You know a page from a sentence!'),
  })),
  l3s41b_ink1: room(mend({
    who: 'tripitaka', words: ['页', '句子', '句', '遍'], hide: true, next: 'l3s41b_aloud',
    get only() { return { 遍: PARTS.遍, ...gaps({ 页: [2, 3, 4, 5], 句: [2, 3, 4] }) }; },
    holes: [
      { hz: '第一页', at: 2, caption: V('trang thứ nhất', 'page one'), line: '页' },
      { hz: '这个句子', at: [2, 3], caption: V('câu này', 'this sentence'), line: '句子' },
      { hz: '第二句', at: 2, caption: V('câu thứ hai', 'the second sentence'), line: '句' },
      { hz: '读一遍', at: 2, caption: V('đọc một lần', 'read it once'), line: '遍' },
    ],
    say: i => [V('Vệt bút chì bị tẩy mất vài chỗ! “Trang thứ nhất”.', 'Somebody has rubbed out some of the pencil! “Page one”.'), V('“Câu này”.', '“This sentence”.'), V('“Câu thứ hai”.', '“The second sentence”.'), V('“Đọc một lần”.', '“Read it once”.')][i],
    after: V('Ghi chú rõ lại rồi. Giờ đọc to cho cô thủ thư nghe!', 'The notes are clear again. Now read aloud for the librarian!'),
  })),
  l3s41b_aloud: room(aloud()),
  l3s41b_teach2: room(teach({
    who: 'tripitaka', next: 'l3s41b_signs',
    list: [
      { ch: '常', word: '常用', only: PARTS.常, say: V('Viết tấm khăn 巾 ở dưới: 常, thường xuyên, như chiếc khăn dùng mỗi ngày.', 'Write 巾, a cloth, below: 常, often, like the towel you use every day.'), does: alone('lbagain') },
      { ch: '用', word: '常用', say: V('用 là dùng. 常用, THƯỜNG DÙNG!', '用 is to use. 常用, COMMONLY USED!'), does: alone('lbcommon') },
      { ch: '记', word: '记', only: [2, 3, 4], say: V('讠 lời nói ở bên trái. Viết 己: giữ lời lại, 记, GHI, NHỚ!', '讠, speech, is on the left. Write 己: keep what was said, 记, to NOTE, to REMEMBER!'), does: alone('lbnote') },
      { ch: '对', word: '对话', say: V('对 đối diện nhau + 话 lời nói: 对话, ĐỐI THOẠI!', '对, facing each other, + 话, words: 对话, a DIALOGUE!'), does: alone('lbtalk') },
    ],
    after: V('常用 là thường dùng, 记 là ghi nhớ, 对话 là đối thoại.', '常用 is commonly used, 记 to note down, 对话 a dialogue.'),
  })),
  l3s41b_signs: room(impostor({
    who: 'sandy', words: ['常用', '记', '对话', '句子'], next: 'l3s41b_hear2',
    say: V('Ba góc học tập có ba tấm biển, một tấm sai. Tấm nào?', 'Three study corners with three signs, and one is wrong. Which?'),
    after: V('Góc nào biển nấy! Giờ nghe trong tai nghe.', 'Every corner has its sign! Now put on the headphones.'),
    rounds: [
      { said: V('Đúng! Hai người nói qua nói lại là 对话. Thêm lượt nữa.', 'Right! Two people talking is a 对话. Once more.'), stands: [
        { hz: '常用的词', under: thing('lbcommon', .95), no: V('Từ này dùng 999 lần rồi: 常用 đúng rồi.', 'This word was used 999 times: 常用 is right.'), words: ['常用'] },
        { hz: '记下来', under: thing('lbnote', .95), no: V('Bút đang ghi vào sổ: 记下来 đúng rồi.', 'The pen is writing it down: 记下来 is right.'), words: ['记'] },
        { hz: '长句子', under: thing('lbtalk', .95), lies: true, truth: '对话', words: ['句子', '对话'] },
      ] },
      { said: V('Đúng! Bút đang ghi: 记下来. Lượt cuối.', 'Right! The pen is writing it down: 记下来. Last one.'), stands: [
        { hz: '对话', under: thing('lbnote', .95), lies: true, truth: '记下来', said: lineOf('l3s41_note'), words: ['对话', '记'] },
        { hz: '对话', under: thing('lbtalk', .95), no: V('Hai người nói qua nói lại: 对话 đúng rồi.', 'Two people talk back and forth: 对话 is right.'), words: ['对话'] },
        { hz: '常用的词', under: thing('lbcommon', .95), no: V('Từ này dùng 999 lần rồi: 常用 đúng rồi.', 'This word was used 999 times: 常用 is right.'), words: ['常用'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '记下来', under: thing('lbnote', .95), no: V('Bút đang ghi vào sổ: 记下来 đúng rồi.', 'The pen is writing it down: 记下来 is right.'), words: ['记'] },
        { hz: '长句子', under: thing('lbcommon', .95), lies: true, truth: '常用的词', said: lineOf('l3s41_common'), words: ['句子', '常用'] },
        { hz: '对话', under: thing('lbtalk', .95), no: V('Hai người nói qua nói lại: 对话 đúng rồi.', 'Two people talk back and forth: 对话 is right.'), words: ['对话'] },
      ] },
    ],
  })),
  l3s41b_hear2: room(hearFour({
    row: MARGIN, calls: MARGIN_CALLS, next: 'l3s41b_say', name: () => HEADSET, stand: () => {}, label: V('Nghe rồi tìm đúng góc', 'Listen and find the corner'), button: HERE, next1: NEXT1,
    say: V('Trong tai nghe là một bài học. Nghe rồi tới đúng góc!', 'There is a lesson on the headphones. Listen, and go to the right corner!'),
    after: V('Nghe, ghi, đối thoại: bài học nào cũng thuộc!', 'Listening, noting, talking: you followed it all!'),
  })),
  l3s41b_say: room(counted(() => { turnB = 0; }, errands(beside(askReader), {
    who: 'wukong', words: ['请', '读', '句', '遍', '记', '下来'], whole: true, next: 'l3s41b_ink2',
    after: V('Câu ấy đã nằm trong sổ: “Trang cuối không mất, nó chỉ gấp lại.”', 'The sentence is in the notebook: “The last page is not lost, only folded away.”'), rounds: READER_ASKS,
  }))),
  l3s41b_ink2: room(mend({
    who: 'tripitaka', words: ['常用', '记', '对话'], hide: true, next: 'l3s41b_pig',
    get only() { return { 常: PARTS.常, ...gaps({ 记: [2, 3, 4], 对: [2, 3, 4], 话: [2, 3, 4, 5, 6, 7] }) }; },
    holes: [
      { hz: '常用的词', at: [0, 1], caption: V('từ thường dùng', 'a commonly used word'), line: '常用' },
      { hz: '记下来', at: 0, caption: V('ghi lại', 'write it down'), line: '记' },
      { hz: '听对话', at: [1, 2], caption: V('nghe đối thoại', 'listen to the dialogue'), line: '对话' },
    ],
    say: i => [V('Đoạn đối thoại bên lề còn thiếu, viết từ trí nhớ! “Từ thường dùng”.', 'Fill in the dialogue in the margin, from memory! “A commonly used word”.'), V('“Ghi lại”.', '“Write it down”.'), V('“Nghe đối thoại”.', '“Listen to the dialogue”.')][i],
    after: V('Bên lề đã đủ chữ. Bát Giới lại xung phong giảng bài!', 'The margin is complete. And Pigsy volunteers to give the lesson!'),
  })),
  l3s41b_pig: room(readable(lies({
    words: ['句子', '页', '对话', '记'], next: 'l3s41b_end',
    say: V('Bát Giới đeo kính, làm thầy giáo. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy puts on glasses and plays the teacher. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới trả lại kính. Nãy giờ hắn đeo ngược!', 'Pigsy hands back the glasses. He had them on upside down all along!'),
    rounds: [
      { line: lineOf('l3s41_long'), honest: true, words: ['句子'], no: V('Câu này ngoằn ngoèo ba hàng mới hết: 很长 là đúng!', 'It winds on for three rows before it ends: 很长 is true!'), scene: () => show('lblong', 1.4, .1) },
      { line: lineOf('l3s41_is_two'), honest: false, words: ['页'], no: V('Trang này ghi số 1: không phải 第二页!', 'This page says 1: it is not 第二页!'), scene: () => show('lbpage', 1.4, .1) },
      { line: lineOf('l3s41_they_talk'), honest: false, words: ['对话'], no: V('Chỉ có một người ngồi đọc một mình: đâu có 对话!', 'There is only one person, reading alone: that is no 对话!'), scene: () => show('lbagain', 1.4, .1) },
      { line: lineOf('l3s41_noted'), honest: true, words: ['记'], no: V('Trong sổ đầy chữ kìa: 我记下来了 là đúng!', 'The notebook is full of writing: 我记下来了 is true!'), scene: () => show('lbnote', 1.4, .1) },
    ],
  }))),
  l3s41b_end: room({
    who: 'wukong', read: true, apart: true, next: 'l3s41c_intro', watch: () => ROOM, card: () => wonCard(LIBRARY_B, g),
    enter: () => { show('lbtallytwo', -3.1, -3.7, .95); she(-1, -2.7, { r: .2, mood: 'cheer' }); it(1.6, -2.6, { r: -.3, mood: 'cheer' }); place(4.9, .6); tomorrow(...LIBRARY_B); sfx.win(); },
    say: V('Hai lần đọc đã vào sổ! “Chỉ gấp lại” là gấp ở đâu? Cô nhớ hồi xưa có người kể chuyện về trường này. Nghỉ ở đây hay nghe tiếp?', 'Two readings are logged! “Only folded away”, but where? The librarian remembers people telling stories about this school. Rest here, or go on and listen?'),
  }),
};

// ---- Chapter 41C: Several endings ------------------------------------------------------------------------------------------------------------
const TELLERS: Row = {
  history: one(0, 'lbhistory', 'Đỉnh đồng và thẻ tre từ ngàn xưa: 历史.', 'An old bronze pot and bamboo slips: 历史.', .95),
  tell: one(1, 'lbtell', 'Người này đứng trên bục kể: 讲.', 'This one stands on a box and tells it: 讲.', .95),
  tablet: one(2, 'lbtablet', 'Đây là sách điện tử. Không ai nhắc tới nó.', 'This is an e-book. Nobody spoke of it.', .95),
  story: one(3, 'lbstory', 'Rồng và lâu đài nhảy ra khỏi trang sách: 故事.', 'A dragon and a castle rise from the page: 故事.', .95),
};
const TELL = {
  tell: V('Câu này là 你来讲吧: bạn KỂ đi.', 'It says 你来讲吧: you TELL it.'), story: V('Câu này là 我爱听故事: mình thích nghe CHUYỆN.', 'It says 我爱听故事: I love listening to STORIES.'), history: V('Câu này là 我在学历史: mình đang học LỊCH SỬ.', 'It says 我在学历史: I’m studying HISTORY.'),
};
const TELL_CALLS: Call[] = [
  { need: 'story', words: ['故事'], short: 'l3s41_story', full: 'l3s41_story_not', meant: TELL.story },
  { need: 'history', words: ['历史'], short: 'l3s41_history', full: 'l3s41_history_not', meant: TELL.history },
  { need: 'tell', words: ['讲'], short: 'l3s41_tell', full: 'l3s41_tell_not', meant: TELL.tell },
];
/** Two tellings of one day, under two language labels. Only one detail is in both. */
const DETAILS: Row = {
  sing: one(0, 'jysing', 'Có người hát, nhưng chỉ một câu chuyện nhắc tới.', 'Somebody sings, but only in one of the stories.', .95),
  laugh: one(1, 'lblaugh', 'Trẻ con cười: 孩子在笑.', 'The children laugh: 孩子在笑.', .95),
  rain: one(2, 'lbrain', 'Trời mưa: 下雨了.', 'It rains: 下雨了.', .95),
  run: one(3, 'jyrun', 'Có người chạy bộ: 有人跑步.', 'Somebody runs: 有人跑步.', .95),
};
const SHARED: Call[] = [
  { need: 'laugh', words: ['讲', '故事'], short: 'l3s41_both_laugh', full: 'l3s41_both_laugh', meant: V('Cả hai chuyện đều có 孩子在笑.', 'Both stories have 孩子在笑.') },
  { need: 'rain', words: ['讲', '故事'], short: 'l3s41_both_rain', full: 'l3s41_both_rain', meant: V('Cả hai chuyện đều có 下雨了.', 'Both stories have 下雨了.') },
  { need: 'run', words: ['讲', '故事'], short: 'l3s41_both_run', full: 'l3s41_both_run', meant: V('Cả hai chuyện đều có 有人跑步.', 'Both stories have 有人跑步.') },
];
const TONGUES: Row = {
  foreign: one(0, 'lbforeign', 'Bạn này ôm sách ABC, tập nói Hello: 学外语.', 'This one holds an ABC and practises Hello: 学外语.', .95),
  culture: one(1, 'lbculture', 'Đèn lồng, bút lông, mặt nạ kinh kịch: 中国文化.', 'A lantern, a brush, an opera mask: 中国文化.', .95),
  tongues: one(2, 'lbtongues', 'Một quả địa cầu, ba kiểu chào: 几种语言.', 'One globe, three greetings: 几种语言.', .95),
  story: one(3, 'lbstory', 'Đây là quyển truyện. Không ai nhắc tới nó.', 'This is a story book. Nobody spoke of it.', .95),
};
const TONGUE_CALLS: Call[] = [
  { need: 'tongues', words: ['语言'], short: 'l3s41_tongues', full: 'l3s41_tongues_not', meant: V('你会几种语言: bạn biết mấy NGÔN NGỮ?', '你会几种语言: how many LANGUAGES do you speak?') },
  { need: 'foreign', words: ['外语'], short: 'l3s41_foreign', full: 'l3s41_foreign_not', meant: V('我在学外语: mình đang học NGOẠI NGỮ.', '我在学外语: I’m studying a FOREIGN LANGUAGE.') },
  { need: 'culture', words: ['文化'], short: 'l3s41_culture', full: 'l3s41_culture_not', meant: V('我喜欢中国文化: mình thích VĂN HÓA Trung Quốc.', '我喜欢中国文化: I like Chinese CULTURE.') },
];

let turnC = 0;
const askGuest = (): void => { she(-3.6, .2, { r: .4, mood: turnC === 0 ? 'wave' : '' }); show((['lbtell', 'lbtongues', 'lbculture'] as const)[turnC] ?? 'lbculture', 3.6, -.3, .75); };
const actC = acts(() => turnC, ['lbtell', 'lbtongues', 'lbculture'], ['cat', 'lbtablet', 'lbstory']);
const guestAct = (_: string[], right: boolean): void => { actC(right); if (right) turnC++; };
const GUEST_ASKS: Errand[] = [
  { slots: [['猫', '你'], ['来讲', '来买'], ['吗', '吧']], want: ['你', '来讲', '吧'], about: ['你', '讲', '吧'], line: lineOf('l3s41_tell'), does: guestAct,
    say: V('Cô biết chuyện ngày hội năm ấy, nhưng còn ngại. Mời cô: BẠN KỂ ĐI!', 'The librarian knows what happened on that sports day, but she is shy. Tell her: YOU TELL IT!'), said: V('Cô hắng giọng. “Năm ấy có khách nước ngoài tới…” Hỏi thêm về cô nào!', 'She clears her throat. “We had visitors from abroad that year…” Ask her something about herself!'),
    gag: got => told(got.join(''), `${{ 猫: 'Mèo', 你: 'Bạn' }[got[0]]} ${{ 来讲: 'kể', 来买: 'mua' }[got[1]]} ${{ 吗: 'không?', 吧: 'đi.' }[got[2]]}`, `${{ 猫: got[2] === '吧' ? 'Let the cat' : 'Will the cat', 你: got[2] === '吧' ? 'Why don’t you' : 'Will you' }[got[0]]} ${{ 来讲: 'tell it', 来买: 'buy it' }[got[1]]}${got[2] === '吧' && got[0] === '猫' ? '.' : '?'}`, [
      V('Con mèo kể: “Meo.” Hết chuyện! BẠN là 你.', 'The cat tells it: “Meow.” The end! YOU is 你.'), V('Cô móc ví ra tìm tiền lẻ. KỂ là 讲!', 'She gets out her purse and looks for change. To TELL is 讲!'), V('Cô ngẫm nghĩ mãi: kể hay không kể? Mời thì dùng 吧.', 'She wonders: shall I, or shall I not? To urge somebody on, use 吧.')], got, ['你', '来讲', '吧']) },
  { slots: [['你会', '你吃'], ['几种', '几个'], ['语言', '饺子']], want: ['你会', '几种', '语言'], about: ['会', '几', '语言'], line: lineOf('l3s41_tongues'), does: guestAct,
    say: V('Cô kể chuyện bằng tiếng này rồi lại tiếng kia. Hỏi cô: BẠN BIẾT MẤY NGÔN NGỮ?', 'She tells it in one language, and then in another. Ask her: HOW MANY LANGUAGES DO YOU SPEAK?'), said: V('Cô giơ ba ngón tay! “Nhưng cô thích nhất là…” Còn bạn thích gì?', 'She holds up three fingers! “And what I like best is…” What do you like?'),
    gag: got => told(got.join(''), `Bạn ${{ 你会: 'biết', 你吃: 'ăn' }[got[0]]} ${{ 几种: 'mấy loại', 几个: 'mấy cái' }[got[1]]} ${{ 语言: 'ngôn ngữ', 饺子: 'sủi cảo' }[got[2]]}?`, `How many ${{ 几种: 'kinds of', 几个: 'pieces of' }[got[1]]} ${{ 语言: 'language', 饺子: 'dumpling' }[got[2]]} do you ${{ 你会: 'know', 你吃: 'eat' }[got[0]]}?`, [
      V('Quỷ Nuốt Chữ giơ tay ngay: “Tôi ăn hết rồi!” BIẾT nói là 会.', 'The Word-Eater’s hand shoots up: “All of them!” To be able to speak one is 会.'), V('Cô thử đặt ngôn ngữ lên cân mà không được. Đếm LOẠI thì dùng 种.', 'She tries to put a language on the table, and it will not stay. KINDS are counted with 种.'), V('Bát Giới xòe hết ngón tay rồi xòe cả ngón chân. NGÔN NGỮ là 语言!', 'Pigsy runs out of fingers and starts on his toes. LANGUAGES are 语言!')], got, ['你会', '几种', '语言']) },
  { slots: [['我', '猫'], ['卖', '喜欢'], ['中国菜', '中国文化']], want: ['我', '喜欢', '中国文化'], about: ['我', '喜欢', '文化'], line: lineOf('l3s41_culture'), does: guestAct,
    say: V('Quỷ Nuốt Chữ thì thầm: hồi trước nó nuốt chữ, giờ nó mê chữ. Nói giúp nó: MÌNH THÍCH VĂN HÓA TRUNG QUỐC!', 'The Word-Eater whispers: it used to swallow writing, and now it loves it. Say it for it: I LIKE CHINESE CULTURE!'),
    gag: got => told(got.join(''), `${{ 我: 'Mình', 猫: 'Mèo' }[got[0]]} ${{ 卖: 'bán', 喜欢: 'thích' }[got[1]]} ${{ 中国菜: 'món Trung Quốc', 中国文化: 'văn hóa Trung Quốc' }[got[2]]}.`, `${{ 我: 'I', 猫: 'The cat' }[got[0]]} ${{ 卖: got[0] === '我' ? 'sell' : 'sells', 喜欢: got[0] === '我' ? 'like' : 'likes' }[got[1]]} Chinese ${{ 中国菜: 'food', 中国文化: 'culture' }[got[2]]}.`, [
      V('Con mèo vờn chùm tua đèn lồng rồi ngủ. Người thích là MÌNH: 我.', 'The cat bats at the tassel of the lantern and falls asleep. It is ME who likes it: 我.'), V('Chẳng ai gói văn hóa mang về được! THÍCH là 喜欢.', 'Nobody can take it home in a bag! To LIKE is 喜欢.'), V('Bát Giới reo lên: “Tôi cũng thế!” rồi bày bát đũa. VĂN HÓA là 文化.', 'Pigsy cheers: “Me too!” and lays the table. CULTURE is 文化.')], got, ['我', '喜欢', '中国文化']) },
];

const THREE: Record<string, Step> = {
  l3s41c_intro: room(halves(tell({
    who: 'villager', name: () => SHE, line: () => 'l3s41_story', next: 'l3s41c_teach1', watch: ROOM,
    enter: () => { fresh(); show('lbstory', -3.2, -3.8, .95); she(-1.1, -2.6, { r: .3, mood: 'wave' }); it(1.7, -2.5, { r: -.3 }); place(4.9, .7); },
    text: () => V('“Ngày hội thể thao năm ấy có nhiều người kể lắm,” cô nói, “mỗi người một kiểu kết.” Cô lấy ra hai cuộn băng dán nhãn hai thứ tiếng. Chỗ nào cả hai cùng nhắc tới, chỗ đó là thật!', '“So many people have told of that sports day,” she says, “and each has another ending.” She brings out two tapes, with labels in two languages. Whatever both of them mention must be true!'),
  }))),
  l3s41c_teach1: room(teach({
    who: 'sandy', next: 'l3s41c_read',
    list: [
      { ch: '讲', word: '讲', only: [2, 3, 4, 5], say: V('讠 lời nói ở bên trái. Viết 井: 讲, KỂ, GIẢNG!', '讠, speech, is on the left. Write 井: 讲, to TELL, to explain!'), does: alone('lbtell') },
      { ch: '故', word: '故事', only: [5, 6, 7, 8], say: V('古 xưa ở bên trái. Viết 攵: 故. Chuyện 事 ngày xưa là 故事, CÂU CHUYỆN!', '古, old, is on the left. Write 攵: 故. An old matter 事 is a 故事, a STORY!'), does: alone('lbstory') },
      { ch: '历', word: '历史', say: V('Mái che 厂 và sức 力: 历, trải qua bao năm tháng.', 'A shelter 厂 and strength 力: 历, to pass through the years.'), does: alone('lbagain') },
      { ch: '史', word: '历史', say: V('史 là sử, người chép lại chuyện đã qua: 历史, LỊCH SỬ!', '史, the one who writes down what happened: 历史, HISTORY!'), does: alone('lbhistory') },
    ],
    after: V('讲故事 là kể chuyện, 历史 là chuyện có thật đã qua.', '讲故事 is to tell a story; 历史 is what really happened.'),
  })),
  l3s41c_read: room(readTo({
    who: 'sandy', name: V('Nhãn trên cuộn băng', 'The label on a tape'), label: V('Đọc nhãn rồi tới đúng chỗ', 'Read the label and go there'), button: V('Đặt băng ở đây', 'Put the tape here'), words: ['讲', '故事', '历史'], row: TELLERS, next: 'l3s41c_hear1',
    say: V('Mấy cuộn băng lẫn hết vào nhau. Đọc nhãn rồi đặt về đúng chỗ!', 'The tapes are all mixed up. Read the labels, and put each one where it belongs!'),
    after: V('Băng đã xếp xong. Bật lên nghe thử nào!', 'The tapes are sorted. Let us play one!'),
    notices: [
      { line: 'l3s41_history', words: ['历史'], need: 'history', meant: TELL.history, said: V('Đúng góc lịch sử! Nhãn tiếp theo.', 'The history corner! Next label.') },
      { line: 'l3s41_tell', words: ['讲'], need: 'tell', meant: TELL.tell, said: V('Đúng người kể chuyện! Còn một nhãn.', 'The storyteller! One label left.') },
      { line: 'l3s41_story', words: ['故事'], need: 'story', meant: TELL.story, said: V('', '') },
    ],
  })),
  l3s41c_hear1: room(hearFour({
    row: TELLERS, calls: TELL_CALLS, next: 'l3s41c_ink1', name: () => READER, stand: () => {}, label: V('Nghe rồi tìm đúng cảnh', 'Listen and find the scene'), button: HERE, next1: NEXT1,
    say: V('Bạn đọc nào cũng muốn nghe thử. Nghe rồi tới đúng cảnh!', 'Every reader wants a turn. Listen, and go to the right scene!'),
    after: V('Kể, chuyện hay lịch sử: bạn phân biệt được cả!', 'Telling, story, history: you can tell them all apart!'),
  })),
  l3s41c_ink1: room(mend({
    who: 'tripitaka', words: ['讲', '故事', '历史'], hide: true, next: 'l3s41c_common',
    get only() { return gaps({ 讲: [2, 3, 4, 5], 故: [5, 6, 7, 8], 事: [5, 6, 7], 史: [3, 4] }); },
    holes: [
      { hz: '你来讲', at: 2, caption: V('bạn kể', 'you tell it'), line: '讲' },
      { hz: '听故事', at: [1, 2], caption: V('nghe kể chuyện', 'listen to a story'), line: '故事' },
      { hz: '学历史', at: [1, 2], caption: V('học lịch sử', 'study history'), line: '历史' },
    ],
    say: i => [V('Nhãn băng bong mất chữ! “Bạn kể”.', 'The labels are peeling off! “You tell it”.'), V('“Nghe kể chuyện”.', '“Listen to a story”.'), V('“Học lịch sử”.', '“Study history”.')][i],
    after: V('Nhãn dán lại xong. Giờ nghe hai người kể cùng một ngày!', 'The labels are back on. Now hear two people tell of the same day!'),
  })),
  // Each part between two marks keeps to one row, so that the two tellings are easy to compare.
  l3s41c_common: room(Object.assign(hearFour({
    row: DETAILS, calls: SHARED, next: 'l3s41c_teach2', name: () => HEADSET, stand: () => {}, label: V('Điều gì có trong cả hai chuyện?', 'What is in both stories?'), button: V('Cả hai đều có', 'It is in both'), next1: V('Đúng, cả hai đều nhắc tới! Nghe đoạn băng tiếp theo.', 'Right, both of them mention it! Next piece of tape.'),
    say: V('Một anh kể, rồi một cô kể. Chi tiết nào có trong CẢ HAI câu chuyện?', 'First he tells it, and then she does. Which detail is in BOTH stories?'),
    after: V('Trời mưa, trẻ con cười, và có người chạy mãi không dừng. Vậy là thật!', 'It rained, the children laughed, and somebody kept on running. So it is true!'),
  }), { clauses: true })),
  l3s41c_teach2: room(teach({
    who: 'tripitaka', next: 'l3s41c_signs',
    list: [
      { ch: '化', word: '文化', say: V('亻 người đứng, 匕 người lộn ngược: 化, biến hóa. 文 chữ nghĩa + 化: VĂN HÓA!', '亻, a person standing, 匕, one upside down: 化, to change. 文, writing, + 化: CULTURE!'), does: alone('lbculture') },
      { ch: '言', word: '语言', say: V('Lời nói bay ra từ cái miệng 口: 言. 语言, NGÔN NGỮ!', 'Words rise from a mouth 口: 言. 语言, LANGUAGE!'), does: alone('lbtongues') },
      { ch: '外', word: '外语', say: V('外 bên ngoài + 语 tiếng nói: 外语, NGOẠI NGỮ!', '外, outside, + 语, speech: 外语, a FOREIGN LANGUAGE!'), does: alone('lbforeign') },
    ],
    after: V('文化 là văn hóa, 语言 là ngôn ngữ nói chung, 外语 là tiếng nước ngoài.', '文化 is culture, 语言 any language, 外语 one from abroad.'),
  })),
  l3s41c_signs: room(impostor({
    who: 'sandy', words: ['文化', '语言', '外语', '历史'], next: 'l3s41c_hear2',
    say: V('Phòng băng đĩa có ba biển, một biển sai. Tấm nào?', 'The tape room has three signs, and one is wrong. Which?'),
    after: V('Biển đúng hết! Khách nước ngoài năm ấy đang nói gì nhỉ?', 'All the signs are right! What were those visitors from abroad saying?'),
    rounds: [
      { said: V('Đúng! Sách ABC, tập nói Hello: 学外语. Thêm lượt nữa.', 'Right! An ABC and a Hello: 学外语. Once more.'), stands: [
        { hz: '学历史', under: thing('lbforeign', .95), lies: true, truth: '学外语', said: lineOf('l3s41_foreign'), words: ['历史', '外语'] },
        { hz: '语言', under: thing('lbtongues', .95), no: V('Một quả địa cầu, ba kiểu chào: 语言 đúng rồi.', 'One globe, three greetings: 语言 is right.'), words: ['语言'] },
        { hz: '中国文化', under: thing('lbculture', .95), no: V('Đèn lồng và mặt nạ: 中国文化 đúng rồi.', 'A lantern and a mask: 中国文化 is right.'), words: ['文化'] },
      ] },
      { said: V('Đúng! Đèn lồng, bút lông, mặt nạ: 中国文化. Lượt cuối.', 'Right! A lantern, a brush, a mask: 中国文化. Last one.'), stands: [
        { hz: '学外语', under: thing('lbforeign', .95), no: V('Bạn này tập nói Hello: 学外语 đúng rồi.', 'This one practises Hello: 学外语 is right.'), words: ['外语'] },
        { hz: '学外语', under: thing('lbculture', .95), lies: true, truth: '中国文化', said: lineOf('l3s41_culture'), words: ['外语', '文化'] },
        { hz: '语言', under: thing('lbtongues', .95), no: V('Một quả địa cầu, ba kiểu chào: 语言 đúng rồi.', 'One globe, three greetings: 语言 is right.'), words: ['语言'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '中国文化', under: thing('lbculture', .95), no: V('Đèn lồng và mặt nạ: 中国文化 đúng rồi.', 'A lantern and a mask: 中国文化 is right.'), words: ['文化'] },
        { hz: '学外语', under: thing('lbforeign', .95), no: V('Bạn này tập nói Hello: 学外语 đúng rồi.', 'This one practises Hello: 学外语 is right.'), words: ['外语'] },
        { hz: '历史', under: thing('lbtongues', .95), lies: true, truth: '语言', words: ['历史', '语言'] },
      ] },
    ],
  })),
  l3s41c_hear2: room(hearFour({
    row: TONGUES, calls: TONGUE_CALLS, next: 'l3s41c_say', name: () => HEADSET, stand: () => {}, label: V('Nghe rồi tìm đúng cảnh', 'Listen and find the scene'), button: HERE, next1: NEXT1,
    say: V('Trong băng, khách và học sinh đang làm quen. Nghe rồi tới đúng cảnh!', 'On the tape, visitors and pupils get to know each other. Listen, and go to the right scene!'),
    after: V('Tiếng nào cũng kể về cùng một ngày!', 'Every language tells of the same day!'),
  })),
  l3s41c_say: room(counted(() => { turnC = 0; }, errands(beside(askGuest), {
    who: 'wukong', words: ['你', '讲', '吧', '会', '几', '语言', '我', '喜欢', '文化'], whole: true, next: 'l3s41c_ink2',
    after: V('Cô thủ thư mỉm cười: “Vậy thì chìa thẻ ra nào.”', 'The librarian smiles: “In that case, let me have that card.”'), rounds: GUEST_ASKS,
  }))),
  l3s41c_ink2: room(mend({
    who: 'tripitaka', words: ['文化', '语言', '外语'], hide: true, next: 'l3s41c_pig',
    get only() { return gaps({ 文: [2, 3], 化: [2, 3], 语: [2, 3, 4, 5, 6, 7, 8], 言: [4, 5, 6], 外: [3, 4] }); },
    holes: [
      { hz: '中国文化', at: [2, 3], caption: V('văn hóa Trung Quốc', 'Chinese culture'), line: '文化' },
      { hz: '几种语言', at: [2, 3], caption: V('mấy ngôn ngữ', 'how many languages'), line: '语言' },
      { hz: '学外语', at: [1, 2], caption: V('học ngoại ngữ', 'study a foreign language'), line: '外语' },
    ],
    say: i => [V('Điền nốt thẻ thư viện, từ trí nhớ! “Văn hóa Trung Quốc”.', 'Fill in the rest of the library card, from memory! “Chinese culture”.'), V('“Mấy ngôn ngữ”.', '“How many languages”.'), V('“Học ngoại ngữ”.', '“Study a foreign language”.')][i],
    after: V('Thẻ điền xong! Chỉ còn thiếu con dấu, mà Bát Giới lại đang giữ nó.', 'The card is filled in! All it needs is the stamp, and Pigsy has got hold of that.'),
  })),
  l3s41c_pig: room(readable(lies({
    words: ['历史', '讲', '故事', '外语', '文化'], next: 'l3s41c_film',
    say: V('Nói đúng thì Bát Giới mới trả con dấu! Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy will not give up the stamp until he is caught out! If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới trả con dấu. Trên trán hắn in một dấu đỏ chót!', 'Pigsy gives the stamp back. There is a bright red mark on his forehead!'),
    rounds: [
      { line: lineOf('l3s41_history'), honest: false, words: ['历史'], no: V('Đang chạy trên đường đua mà: đâu phải 学历史!', 'That is somebody on a running track: no 学历史 here!'), scene: () => show('jyrun', 1.4, .1) },
      { line: lineOf('l3s41_he_tells'), honest: false, words: ['讲', '故事'], no: V('Bạn ấy đang cặm cụi tra sách, chẳng kể gì cả: không phải 讲故事!', 'He is busy looking something up and telling nothing: that is no 讲故事!'), scene: () => show('lblook', 1.4, .1) },
      { line: lineOf('l3s41_he_foreign'), honest: true, words: ['外语'], no: V('Bạn ấy đang tập nói Hello kìa: 他在学外语 là đúng!', 'Look, he is practising his Hello: 他在学外语 is true!'), scene: () => show('lbforeign', 1.4, .1) },
      { line: lineOf('l3s41_is_culture'), honest: true, words: ['文化'], no: V('Đèn lồng, bút lông, mặt nạ kinh kịch: 中国文化 là đúng!', 'A lantern, a brush, an opera mask: 中国文化 is true!'), scene: () => show('lbculture', 1.4, .1) },
    ],
  }))),
  l3s41c_film: room(halves(tell({
    who: 'villager', name: () => SHE, line: () => 'l3s41_lin', next: 'l3s41c_end', watch: ROOM,
    enter: () => { show('lbprogramme', 0, -4, 1.05); she(-2.5, -2.2, { r: .5, mood: 'wave' }); it(2.5, -2.2, { r: -.5, mood: 'cheer' }); place(4.9, .7); sfx.good(); },
    text: () => V('Cộp! Quỷ Nuốt Chữ tự đóng dấu lên thẻ của mình. Gáy sách rung lên, và trang cuối bung ra: tờ chương trình ngày hội thể thao! Một mũi tên bút chì chỉ vào người chạy cuối cùng. Dưới ảnh ghi: 林老师.', 'Thump! The Word-Eater stamps its own card. The spine of the book shivers, and out folds the last page: the programme of a sports day! A pencilled arrow points to the last runner. The credit under the picture says 林老师, Teacher Lin.'),
  }))),
  l3s41c_end: room({
    who: 'wukong', read: true, apart: true, next: 'l3s42a_intro', watch: () => ROOM, card: () => wonCard(LIBRARY_C, g),
    buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('l3s41a_intro') }],
    enter: () => { show('lbprogramme', -2.6, -4.6, .8); show('lbstamped', 3, -4, .8); she(-.9, -2.5, { r: .1, mood: 'cheer' }); it(1.5, -2.4, { r: -.3, mood: 'cheer' }); place(4.9, .7); tomorrow(...LIBRARY_C); sfx.win(); later(.6, () => say(lineOf('l3s41_lin'))); },
    say: V('Trang cuối đã mở: ngày hội thể thao! Ai cũng nhìn người về nhất, chỉ mũi tên này chỉ người chạy cuối. Mai mình ra đường đua hỏi nhé!', 'The last page is open: a sports day! Everybody looks at the winner, and only this arrow points to the last runner. Tomorrow we ask at the track. To be continued!'),
  }),
};

for (const [steps, from] of [[ONE, 'l3s41a_intro'], [TWO, 'l3s41b_intro'], [THREE, 'l3s41c_intro']] as const) onMeadow(steps, from, V('Cái kết đi mượn', 'The borrowed ending'));
