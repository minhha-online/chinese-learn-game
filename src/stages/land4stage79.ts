// A story with two authors (design/stage-79-plan.md): Stage 79, the twenty-sixth of Land 4 (HSK 4).
// Chapter 79A finds the right volume for the librarian, chapter 79B parts the author's print from a reader's margin, and chapter 79C saves a drawing and names what the two writers each did: both.
import { say, sfx } from '../audio';
import { lineOf } from '../content/content';
import { PARTS, wonCard } from '../play/cards';
import { mend } from '../play/mend';
import { order as errands, type Errand } from '../play/order';
import { V, g, solved, to, type Step, type Target } from '../play/play';
import { clearCloth, scenery, type Guest, type Thing } from '../world/picnic';
import { burst, clearProps } from '../world/scene';
import { craft, fresh, impostor, lies, poof, show, teach } from './feast';
import { counted, one, readTo, told } from './journey';
import { finishing, type Scene } from './land3stage39';
import { filling, type Spot, type Told } from './land3stage47';
import { at, beside, readable } from './lost';
import { hour, later, onMeadow, place, put, tell, tomorrow } from './picnic';
import { halves } from './school';
import { ROOM, shine, thing } from './shop';
import { FOUR, hearFour, type Call, type Row } from './stop';

/** The new words of the three chapters (20 HSK 4 entries). */
export const MAGAZINE_A = ['小说', '杂志', '文章', '作文', '篇', '读者', '作家'];
export const MAGAZINE_B = ['作者', '作品', '者', '阅读', '内容', '重点', '积累'];
export const MAGAZINE_C = ['幅', '获取', '存', '既', '不光', '不仅'];

type Both = ReturnType<typeof V>;
const LIBRARIAN = V('Cô thủ thư', 'The librarian'), RUI = V('Tiểu Thụy', 'Rui'), ELDER = V('Ông bưu tá cuối cùng', 'The last postmaster');

/** In the school library, which is the old classroom of Stage 22, by day, with nobody outside the window. */
const room = (s: Step): Step => { const { enter } = s; return at('class')(Object.assign(s, { enter: () => { hour(.3); scenery.pupil = 4; enter?.(); } })); };
/** Somebody else than the one who stands there is heard. */
const heard = (who: Both, s: Step): Step => Object.assign(s, { name: () => who });
type Put = (x: number, z: number, more?: Partial<Guest>) => void;
const librarian: Put = (x, z, more = {}) => put('clerk', x, z, more), rui: Put = (x, z, more = {}) => put('daughter', x, z, more), elder: Put = (x, z, more = {}) => put('postman', x, z, more), pig: Put = (x, z, more = {}) => put('pigsy', x, z, more);
/** Shows one thing alone while a character is taught. */
const alone = (what: Thing, size = 1.05) => (): void => { clearCloth(); show(what, 0, -2, size); shine(); };
/** What a chapter's orders do: somebody is glad when it is right, and Pigsy sits down with a wrong book when it is not. */
const acts = (glad: Put, turn: () => number, good: readonly Thing[]) => (right: boolean): void => {
  clearCloth(); if (right) glad(-1.6, .3, { r: .4, mood: 'cheer' }); else pig(-1.5, .3, { r: .3, mood: 'sad' });
  show(right ? good[turn()] : 'gbbow', 1.2, 0, .9); poof(right);
};
/** A jar with a question mark stands among the things to listen for: nobody speaks of it. */
const spare = (i: number): Row[string] => one(i, 'bmspare', 'Cái lọ có dấu hỏi. Không ai nhắc tới nó.', 'A jar with a question mark. Nobody spoke of it.', .9);
const FIND = V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), THIS = V('Hình này', 'This one'), MORE = V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.');
const GO = V('Đọc rồi tới đúng hình', 'Read and go there'), HERE = V('Đặt ở đây', 'Put it here');
const GOLD = [0xffc23a, 0xfff1cf, 0xff8a2a];

// ---- Chapter 79A: Find the right volume ------------------------------------------------------------------------------------------------------
const FOUR_A: Row = {
  novel: one(0, 'mgnovel', 'Chị gái ôm cuốn 小说 bằng tiếng Trung: 正在读一本中文小说.', 'A sister holds a Chinese 小说: 正在读一本中文小说.', .9),
  mag: one(1, 'mgmag', 'Bố cầm cuốn 杂志 cuối tuần: 喜欢在周末看杂志.', 'Dad has a 杂志 at the weekend: 喜欢在周末看杂志.', .9),
  article: one(2, 'mgarticle', 'Một bài báo được gắn ba ngôi sao: 这篇文章很有意思.', 'An article with three stars: 这篇文章很有意思.', .9),
  essay: one(3, 'mgessay', 'Bài văn kẻ ô của học trò, có dấu khen: 这篇作文很有意思.', 'A pupil’s essay on squared paper, with a tick: 这篇作文很有意思.', .9),
};
const LINE_A = {
  novel: V('姐姐最近正在读一本中文小说: một cuốn TIỂU THUYẾT.', '姐姐最近正在读一本中文小说: a NOVEL.'),
  mag: V('爸爸喜欢在周末看杂志: đọc TẠP CHÍ.', '爸爸喜欢在周末看杂志: reads a MAGAZINE.'),
  article: V('这篇文章写得非常有意思: BÀI BÁO này.', '这篇文章写得非常有意思: this ARTICLE.'),
  essay: V('这篇作文写得很有意思: BÀI VĂN của học trò.', '这篇作文写得很有意思: this school ESSAY.'),
  piece: V('她写了一篇关于旅行的文章: một 篇 là một BÀI.', '她写了一篇关于旅行的文章: 篇 counts a PIECE of writing.'),
  reader: V('这本书很受年轻读者的欢迎: ĐỘC GIẢ trẻ.', '这本书很受年轻读者的欢迎: young READERS.'),
  writer: V('她梦想长大后当一名作家: làm NHÀ VĂN.', '她梦想长大后当一名作家: to be a WRITER.'),
};
const CALLS_A: Call[] = [
  { need: 'article', words: ['文章'], short: 'rv_s79_article', full: 'rv_s79_article_not', meant: LINE_A.article },
  { need: 'novel', words: ['小说'], short: 'rv_s79_novel', full: 'rv_s79_novel_not', meant: LINE_A.novel },
  { need: 'essay', words: ['作文'], short: 'rv_s79_essay', full: 'rv_s79_essay_not', meant: LINE_A.essay },
  { need: 'mag', words: ['杂志'], short: 'rv_s79_mag', full: 'rv_s79_mag_not', meant: LINE_A.mag },
];
const PEOPLE: Row = {
  piece: one(0, 'mgpiece', 'Một tờ giấy về chuyến đi, ghi 一篇: 写了一篇文章.', 'A sheet about a journey marked 一篇: 写了一篇文章.', .9),
  reader: one(1, 'mgreader', 'Bốn người trẻ quanh một cuốn sách: 很受年轻读者的欢迎.', 'Four young people around a book: 很受年轻读者的欢迎.', .9),
  spare: spare(2),
  writer: one(3, 'mgwriter', 'Cô gái mơ có cuốn sách và cây bút: 长大后当一名作家.', 'A girl dreams of a book and a pen: 长大后当一名作家.', .9),
};
const PEOPLE_CALLS: Call[] = [
  { need: 'writer', words: ['作家'], short: 'rv_s79_writer', full: 'rv_s79_writer_not', meant: LINE_A.writer },
  { need: 'piece', words: ['篇'], short: 'rv_s79_piece', full: 'rv_s79_piece_not', meant: LINE_A.piece },
  { need: 'reader', words: ['读者'], short: 'rv_s79_reader', full: 'rv_s79_reader_not', meant: LINE_A.reader },
];

let turnA = 0;
const askA = (): void => { librarian(-3.6, .2, { r: .4, mood: turnA === 0 ? 'wave' : '' }); show((['mgnovel', 'mgarticle', 'mgessay'] as const)[turnA] ?? 'mgessay', 3.6, -.3, .7); };
const doA = acts(librarian, () => turnA, ['mgnovel', 'mgarticle', 'mgessay']);
const actA = (_: string[], right: boolean): void => { doA(right); if (right) turnA++; };
const ASKS_A: Errand[] = [
  { slots: [['我想借', '我想吃'], ['一本', '一条'], ['中文小说', '中文米饭']], want: ['我想借', '一本', '中文小说'], about: ['借', '本', '小说'], line: lineOf('rv_s79_ask_borrow'), does: actA,
    say: V('Cô thủ thư hỏi bạn muốn mượn gì. Nói: TÔI MUỐN MƯỢN MỘT CUỐN TIỂU THUYẾT TIẾNG TRUNG.', 'The librarian asks what you want to borrow. Say: I WOULD LIKE TO BORROW A CHINESE NOVEL.'), said: V('Đúng! Cô lấy cuốn tiểu thuyết xuống. Giờ tìm bài báo.', 'Right! Down comes the novel. Now for the article.'),
    gag: got => told(got.join(''), `${{ 我想借: 'Tôi muốn mượn', 我想吃: 'Tôi muốn ăn' }[got[0]]} ${{ 一本: 'một cuốn', 一条: 'một sợi' }[got[1]]} ${{ 中文小说: 'tiểu thuyết tiếng Trung', 中文米饭: 'cơm tiếng Trung' }[got[2]]}.`, `${{ 我想借: 'I want to borrow', 我想吃: 'I want to eat' }[got[0]]} ${{ 一本: 'a', 一条: 'a long' }[got[1]]} ${{ 中文小说: 'Chinese novel', 中文米饭: 'Chinese rice' }[got[2]]}.`, [
      V('Cô thủ thư ôm chặt giá sách: ăn thì không được! MƯỢN là 借.', 'The librarian hugs the shelf: no eating! To BORROW is 借.'), V('Bát Giới đo cuốn sách bằng sợi mì. MỘT CUỐN là 一本.', 'Pigsy measures the book with a noodle. ONE book is 一本.'), V('Thủ thư bưng ra bát cơm có chữ Hán. TIỂU THUYẾT là 小说.', 'The librarian brings a bowl of rice with characters on it. A NOVEL is 小说.')], got, ['我想借', '一本', '中文小说']) },
  { slots: [['请帮我找', '请帮我吃'], ['一篇', '一只'], ['文章', '面条']], want: ['请帮我找', '一篇', '文章'], about: ['找', '篇', '文章'], line: lineOf('rv_s79_ask_find'), does: actA,
    say: V('Tờ than giấy nhắc tới một bài báo. Nói: TÌM GIÚP TÔI MỘT BÀI BÁO.', 'The carbon sheet points to an article. Say: PLEASE HELP ME FIND AN ARTICLE.'), said: V('Đúng! Còn một bài nữa: bài văn của học trò.', 'Right! And one more: a pupil’s essay.'),
    gag: got => told(got.join(''), `${{ 请帮我找: 'Tìm giúp tôi', 请帮我吃: 'Ăn giúp tôi' }[got[0]]} ${{ 一篇: 'một bài', 一只: 'một con' }[got[1]]} ${{ 文章: 'bài báo', 面条: 'mì sợi' }[got[2]]}.`, `${{ 请帮我找: 'Help me find', 请帮我吃: 'Help me eat' }[got[0]]} ${{ 一篇: 'a', 一只: 'one little' }[got[1]]} ${{ 文章: 'article', 面条: 'noodle' }[got[2]]}.`, [
      V('Bát Giới đã xắn tay áo, sẵn sàng ăn giúp. TÌM là 找.', 'Pigsy rolls up his sleeves, ready to help eat. To FIND is 找.'), V('Bài báo nhảy ra như con thỏ. MỘT BÀI là 一篇.', 'The article hops out like a rabbit. One PIECE is 一篇.'), V('Thủ thư bưng ra một bát mì nóng. BÀI BÁO là 文章.', 'The librarian brings out a bowl of hot noodles. An ARTICLE is 文章.')], got, ['请帮我找', '一篇', '文章']) },
  { slots: [['这个学生', '这只猫'], ['写了一篇', '吃了一篇'], ['作文', '蛋糕']], want: ['这个学生', '写了一篇', '作文'], about: ['学生', '写', '作文'], line: lineOf('rv_s79_ask_essay'), does: actA,
    say: V('Trên bàn có bài văn của học trò ngày xưa. Nói: BẠN HỌC SINH NÀY VIẾT MỘT BÀI VĂN.', 'A pupil’s essay from long ago lies on the table. Say: THIS PUPIL WROTE AN ESSAY.'),
    gag: got => told(got.join(''), `${{ 这个学生: 'Bạn học sinh này', 这只猫: 'Con mèo này' }[got[0]]} ${{ 写了一篇: 'viết một', 吃了一篇: 'ăn mất một' }[got[1]]} ${{ 作文: 'bài văn', 蛋糕: 'cái bánh' }[got[2]]}.`, `${{ 这个学生: 'This pupil', 这只猫: 'This cat' }[got[0]]} ${{ 写了一篇: 'wrote', 吃了一篇: 'ate' }[got[1]]} ${{ 作文: 'an essay', 蛋糕: 'a cake' }[got[2]]}.`, [
      V('Con mèo ngồi viết bằng đuôi, mực dính đầy bàn. HỌC SINH là 学生.', 'A cat writes with its tail and gets ink everywhere. A PUPIL is 学生.'), V('Bát Giới nhai luôn tờ giấy. VIẾT là 写.', 'Pigsy chews up the paper. To WRITE is 写.'), V('Bài văn biến thành bánh kem, cả lớp xếp hàng. BÀI VĂN là 作文.', 'The essay turns into a cake, and the class queues up. An ESSAY is 作文.')], got, ['这个学生', '写了一篇', '作文']) },
];

type Volume = 'novel' | 'mag' | 'article' | 'essay';
const SHELF: Spot<Volume>[] = [
  { k: 'essay', x: -4.2, open: 'mgqbessay', full: 'mglbessay', is: V('Đây là bài văn kẻ ô của học trò.', 'This is a pupil’s essay on squared paper.') },
  { k: 'novel', x: -1.4, open: 'mgqbnovel', full: 'mglbnovel', is: V('Đây là cuốn tiểu thuyết có ngôi sao.', 'This is the novel with a star.') },
  { k: 'article', x: 1.4, open: 'mgqbarticle', full: 'mglbarticle', is: V('Đây là bài báo in một tờ.', 'This is a printed article on one sheet.') },
  { k: 'mag', x: 4.2, open: 'mgqbmag', full: 'mglbmag', is: V('Đây là cuốn tạp chí bìa nhiều hình.', 'This is the magazine with a picture cover.') },
];
const VOLUMES: Told<Volume>[] = [
  { need: 'novel', key: 'rv_s79_to_novel', words: ['小说'], meant: V('请帮我拿那本小说: cuốn TIỂU THUYẾT.', '请帮我拿那本小说: the NOVEL.'), said: V('Đúng: tiểu thuyết về tay cô. Cuốn tiếp theo.', 'Right: the novel is in her hands. Next.') },
  { need: 'mag', key: 'rv_s79_to_mag', words: ['杂志'], meant: V('请帮我拿那本杂志: cuốn TẠP CHÍ.', '请帮我拿那本杂志: the MAGAZINE.'), said: V('Đúng: cuốn tạp chí bìa vẽ, giữ cạnh bên nhé! Còn hai cuốn.', 'Right: the magazine with the picture cover, keep it close! Two left.') },
  { need: 'essay', key: 'rv_s79_to_essay', words: ['作文'], meant: V('请帮我找那篇学生作文: BÀI VĂN của học trò.', '请帮我找那篇学生作文: the pupil’s ESSAY.'), said: V('Đúng: bài văn học trò! Còn bài báo.', 'Right: the pupil’s essay! The article is left.') },
  { need: 'article', key: 'rv_s79_to_article', words: ['文章'], meant: V('请帮我找那篇文章: BÀI BÁO ấy.', '请帮我找那篇文章: the ARTICLE.'), said: V('', '') },
];

const ONE: Record<string, Step> = {
  rv_s79a_intro: room(halves(tell({
    who: 'villager', name: () => LIBRARIAN, line: () => 'rv_s79_listen', next: 'rv_s79a_teach1', watch: ROOM,
    enter: () => { fresh(); show('mgshelf', -2.6, -3.8, .95); librarian(.2, -2.6, { r: -.2, mood: 'wave' }); rui(1.8, -2.5, { r: -.4 }); place(4.9, .7); },
    text: () => V('Tờ giấy than dẫn tới một bài báo trên tạp chí, do ông bưu tá cuối cùng của làng viết. Thư viện đầy sách: tiểu thuyết, tạp chí, bài báo, cả bài văn của học trò. “请帮我找那本杂志。”', 'The carbon sheet points to a magazine article by the village’s last postmaster. The library is full of books: novels, magazines, articles, even pupils’ essays. “请帮我找那本杂志。”'),
  }))),
  rv_s79a_teach1: room(teach({
    who: 'sandy', next: 'rv_s79a_signs',
    list: [
      { ch: '小', word: '小说', say: V('Ba nét nhỏ: 小, bé. 小 bé + 说 lời kể: 小说, TIỂU THUYẾT!', 'Three little strokes: 小, small. 小 + 说, a tale: 小说, a NOVEL!'), does: alone('mgnovel') },
      { ch: '志', word: '杂志', only: PARTS.志, say: V('士 ở trên có sẵn. Viết 心 trái tim ở dưới: 志, ghi chép. 杂 đủ thứ + 志: TẠP CHÍ!', '士 is on top. Write 心, the heart, below: 志, a record. 杂, mixed, + 志: a MAGAZINE!'), does: alone('mgmag') },
      { ch: '章', word: '文章', only: PARTS.章, say: V('立 ở trên. Viết 早 buổi sớm ở dưới: 章, một đoạn văn. 文 + 章: BÀI VĂN, BÀI BÁO!', '立 is on top. Write 早, early, below: 章, a section. 文 + 章: an ARTICLE!'), does: alone('mgarticle') },
      { ch: '作', word: '作文', say: V('亻 người bên cạnh 乍: 作, làm ra. 作 + 文: BÀI VĂN của học trò!', 'A person, 亻, beside 乍: 作, to make. 作 + 文: a school ESSAY!'), does: alone('mgessay') },
    ],
    after: V('小说 để đọc chơi, 杂志 có nhiều bài, mỗi 文章 là một bài, 作文 là bài tự viết ở lớp!', 'A 小说 is for pleasure, a 杂志 holds many pieces, each 文章 is one of them, and a 作文 is written at school!'),
  })),
  rv_s79a_signs: room(impostor({
    who: 'sandy', words: ['小说', '杂志', '文章', '作文', '工资', '加班', '粗心'], next: 'rv_s79a_hear1',
    say: V('Ai đó dán nhãn lên giá sách, mà mỗi lượt có một nhãn dán nhầm. Cái nào?', 'Somebody has labelled the shelves, and each time one label is wrong. Which one?'),
    after: V('Nhãn đúng hết rồi. Giờ nghe cô thủ thư!', 'The labels are right. Now listen to the librarian!'),
    rounds: [
      { said: V('Đúng! Cuốn bìa hồng có ngôi sao là 小说. Thêm lượt nữa.', 'Right! The pink one with a star is 小说. Once more.'), stands: [
        { hz: '杂志', under: thing('mgmag', .9), no: V('Bìa nhiều ảnh, đọc cuối tuần: 杂志 đúng rồi.', 'A picture cover, read at the weekend: 杂志 is right.'), words: ['杂志'] },
        { hz: '加班', under: thing('mgnovel', .9), lies: true, truth: '小说', words: ['加班', '小说'] },
        { hz: '作文', under: thing('mgessay', .9), no: V('Giấy kẻ ô của học trò: 作文 đúng rồi.', 'Squared paper of a pupil: 作文 is right.'), words: ['作文'] },
      ] },
      { said: V('Đúng! Một bài báo có ba sao là 文章. Lượt cuối.', 'Right! The article with three stars is 文章. Last one.'), stands: [
        { hz: '小说', under: thing('mgnovel', .9), no: V('Cuốn truyện dài có ngôi sao: 小说 đúng rồi.', 'A long story with a star: 小说 is right.'), words: ['小说'] },
        { hz: '作文', under: thing('mgessay', .9), no: V('Bài tự viết ở lớp: 作文 đúng rồi.', 'Written at school: 作文 is right.'), words: ['作文'] },
        { hz: '工资', under: thing('mgarticle', .9), lies: true, truth: '文章', words: ['工资', '文章'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '粗心', under: thing('mgmag', .9), lies: true, truth: '杂志', words: ['粗心', '杂志'] },
        { hz: '文章', under: thing('mgarticle', .9), no: V('Tờ in một bài: 文章 đúng rồi.', 'One piece in print: 文章 is right.'), words: ['文章'] },
        { hz: '小说', under: thing('mgnovel', .9), no: V('Cuốn truyện: 小说 đúng rồi.', 'A story book: 小说 is right.'), words: ['小说'] },
      ] },
    ],
  })),
  rv_s79a_hear1: room(heard(LIBRARIAN, hearFour({
    row: FOUR_A, calls: CALLS_A, next: 'rv_s79a_ink1', name: () => LIBRARIAN, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Cô thủ thư kể về từng món trên giá. Nghe rồi tới đúng hình!', 'The librarian talks about each thing on the shelf. Listen, and go to the right picture!'),
    after: V('Bốn thứ để đọc, bạn phân biệt được cả!', 'Four things to read, and you can tell them apart!'),
  }))),
  rv_s79a_ink1: room(mend({
    who: 'tripitaka', words: ['小说', '杂志', '文章', '作文'], trace: true, hide: true, next: 'rv_s79a_teach2',
    get only() { return { 志: PARTS.志, 章: PARTS.章 }; },
    holes: [
      { hz: '小说', at: 0, caption: V('tiểu thuyết', 'a novel'), line: '小说' },
      { hz: '杂志', at: 1, caption: V('tạp chí', 'a magazine'), line: '杂志' },
      { hz: '文章', at: 1, caption: V('bài báo', 'an article'), line: '文章' },
      { hz: '作文', at: 0, caption: V('bài văn', 'an essay'), line: '作文' },
    ],
    say: i => [V('Nhãn trên gáy sách bị phai! “TIỂU THUYẾT”: chữ đầu, 小.', 'The labels on the spines have faded! “A NOVEL”: the first character, 小.'), V('“TẠP CHÍ”: chữ cuối, 志.', '“A MAGAZINE”: the last character, 志.'), V('“BÀI BÁO”: chữ cuối, 章.', '“AN ARTICLE”: the last character, 章.'), V('“BÀI VĂN”: chữ đầu, 作.', '“AN ESSAY”: the first character, 作.')][i],
    after: V('Gáy sách đọc được rồi. Còn người viết và người đọc nữa.', 'The spines can be read. Now for those who write and those who read.'),
  })),
  rv_s79a_teach2: room(teach({
    who: 'tripitaka', next: 'rv_s79a_read',
    list: [
      { ch: '篇', word: '篇', only: PARTS.篇, say: V('Có sẵn khung tre 竹 và phần dưới. Viết 户 cánh cửa: 篇, một BÀI (đếm bài viết)!', 'The bamboo and the rest are there. Write 户, a door: 篇, the word that counts a PIECE of writing!'), does: alone('mgpiece') },
      { ch: '者', word: '读者', say: V('者 là người làm việc gì đó. 读 đọc + 者: ĐỘC GIẢ, người đọc!', '者 is somebody who does a thing. 读, to read, + 者: a READER!'), does: alone('mgreader') },
      { ch: '家', word: '作家', only: PARTS.家, say: V('豕 có sẵn. Viết mái 宀 ở trên: 家. 作 viết ra + 家 người giỏi nghề: NHÀ VĂN!', '豕 is there. Write the roof, 宀, on top: 家. 作 + 家, an expert: a WRITER!'), does: alone('mgwriter') },
    ],
    after: V('读者 đọc, 作家 viết, còn 篇 để đếm bài.', 'A 读者 reads, a 作家 writes, and 篇 counts the pieces.'),
  })),
  rv_s79a_read: room(readTo({
    who: 'sandy', name: V('Giấy kẹp trong tạp chí', 'Notes in the magazine'), label: GO, button: HERE, words: ['篇', '读者', '作家'], row: PEOPLE, next: 'rv_s79a_hear2',
    say: V('Trong tạp chí kẹp ba mẩu giấy. Đọc từng mẩu: nó nói về hình nào?', 'Three notes are tucked into the magazine. Read each one: which picture is it about?'),
    after: V('Ba mẩu giấy, ba người bạn của sách!', 'Three notes, three friends of the book!'),
    notices: [
      { line: 'rv_s79_reader', words: ['读者'], need: 'reader', meant: LINE_A.reader, said: V('Đúng: các độc giả trẻ! Mẩu tiếp theo.', 'Right: young readers! Next note.') },
      { line: 'rv_s79_piece', words: ['篇'], need: 'piece', meant: LINE_A.piece, said: V('Đúng: một bài về chuyến đi! Còn một mẩu.', 'Right: a piece about a journey! One left.') },
      { line: 'rv_s79_writer', words: ['作家'], need: 'writer', meant: LINE_A.writer, said: V('', '') },
    ],
  })),
  rv_s79a_hear2: room(heard(RUI, hearFour({
    row: PEOPLE, calls: PEOPLE_CALLS, next: 'rv_s79a_say', name: () => RUI, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Tiểu Thụy đọc nốt ghi chú cho máy sắp xếp nghe. Nghe rồi tới đúng hình!', 'Rui reads the rest of the notes to the sorting machine. Listen, and go to the right picture!'),
    after: V('Máy kêu bíp: người, người, và bài! Tiểu Thụy gật đầu.', 'The machine beeps: person, person, piece! Rui nods.'),
  }))),
  rv_s79a_say: room(counted(() => { turnA = 0; }, errands(beside(askA), {
    who: 'wukong', words: ['借', '本', '小说', '找', '篇', '文章', '学生', '写', '作文'], whole: true, next: 'rv_s79a_ink2',
    after: V('Ba lời nhờ, cô thủ thư làm được cả ba.', 'Three requests, and the librarian manages all three.'), rounds: ASKS_A,
  }))),
  rv_s79a_ink2: room(mend({
    who: 'tripitaka', words: ['篇', '读者', '作家', '杂志'], hide: true, next: 'rv_s79a_shelf',
    get only() { return { 篇: PARTS.篇, 家: PARTS.家, 志: PARTS.志 }; },
    holes: [
      { hz: '篇', at: 0, caption: V('một bài (đếm)', 'a piece (counted)'), line: '篇' },
      { hz: '读者', at: 1, caption: V('độc giả', 'a reader'), line: '读者' },
      { hz: '作家', at: 1, caption: V('nhà văn', 'a writer'), line: '作家' },
      { hz: '杂志', at: 1, caption: V('tạp chí', 'a magazine'), line: '杂志' },
    ],
    say: i => [V('Viết phiếu mượn từ trí nhớ! “MỘT BÀI”: 篇.', 'Fill in the borrowing slip from memory! “A PIECE”: 篇.'), V('“ĐỘC GIẢ”: chữ cuối, 者.', '“A READER”: the last character, 者.'), V('“NHÀ VĂN”: chữ cuối, 家.', '“A WRITER”: the last character, 家.'), V('“TẠP CHÍ”: chữ cuối, 志.', '“A MAGAZINE”: the last character, 志.')][i],
    after: V('Phiếu mượn xong rồi. Giờ lấy đúng cuốn!', 'The slip is filled in. Now fetch the right volume!'),
  })),
  rv_s79a_shelf: room(heard(LIBRARIAN, filling(SHELF, VOLUMES, {
    label: V('Nghe rồi tìm đúng cuốn', 'Listen and find the volume'), words: ['小说', '杂志', '文章', '作文'], next: 'rv_s79a_pig', button: V('Lấy cuốn này', 'Take this one'), slip: 'gbbow',
    say: V('Bốn món trên giá. Nghe cô thủ thư nhờ lấy món nào!', 'Four things on the shelf. Listen for the one the librarian asks for!'),
    oops: V('Bát Giới ôm nhầm một chồng, đổ ầm xuống. Nghe lại nhé.', 'Pigsy grabs the wrong pile and it crashes down. Listen again.'), after: V('Bốn món đã về đúng tay!', 'All four are in the right hands!'),
  }))),
  rv_s79a_pig: room(readable(lies({
    words: ['小说', '作文', '读者', '杂志'], next: 'rv_s79a_end',
    say: V('Bát Giới đoán trên bìa viết gì. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy guesses what the cover says. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới bảo hắn là 读者 của thực đơn. Cả thư viện gật gù: cái đó thì đúng.', 'Pigsy says he is a 读者 of menus. The whole library agrees: that is true.'),
    rounds: [
      { line: lineOf('rv_s79_essay'), honest: false, words: ['作文'], no: V('Đây là cuốn tạp chí, đâu phải bài văn kẻ ô!', 'That is a magazine, not an essay on squared paper!'), scene: () => show('mgmag', 1.4, .1, .95) },
      { line: lineOf('rv_s79_novel'), honest: false, words: ['小说'], no: V('Đây là bài báo một tờ, đâu phải tiểu thuyết!', 'That is a single sheet of an article, and not a novel!'), scene: () => show('mgarticle', 1.4, .1, .95) },
      { line: lineOf('rv_s79_reader'), honest: true, words: ['读者'], no: V('Bốn người trẻ cùng mở sách: 年轻读者 nói đúng!', 'Four young people with open books: 年轻读者 is true!'), scene: () => show('mgreader', 1.4, .1, .95) },
      { line: lineOf('rv_s79_mag'), honest: true, words: ['杂志'], no: V('Cuối tuần bố cầm cuốn bìa nhiều hình: 看杂志 nói đúng!', 'Dad holds the picture cover at the weekend: 看杂志 is true!'), scene: () => show('mgmag', 1.4, .1, .95) },
    ],
  }))),
  rv_s79a_end: room({
    who: 'wukong', read: true, apart: true, next: 'rv_s79b_intro', watch: () => ROOM, card: () => wonCard(MAGAZINE_A, g),
    enter: () => { show('mgshelf', -2.6, -3.8, .95); librarian(-.1, -2.7, { r: .4, mood: 'cheer' }); rui(1.8, -2.6, { r: -.5 }); place(4.9, .6); tomorrow(...MAGAZINE_A); sfx.win(); },
    say: V('Tìm ra số tạp chí rồi! Trang báo chỉ ghi một tác giả, mà lề giấy chi chít chữ viết tay. Nghỉ ở đây hay đi tiếp?', 'The issue is found! The page names one author, but the margin is crowded with handwriting. Rest here, or go on?'),
  }),
};

// ---- Chapter 79B: Whose words ----------------------------------------------------------------------------------------------------------------
const FOUR_B: Row = {
  author: one(0, 'mgauthor', 'Một bài báo, một dấu hỏi ở chỗ ký tên: 想了解这篇文章的作者.', 'An article with a question mark at the byline: 想了解这篇文章的作者.', .9),
  work: one(1, 'mgwork', 'Ba bức trong khung, người xem đứng dưới: 很多优秀的艺术作品.', 'Three framed pieces and people below: 很多优秀的艺术作品.', .9),
  zhe: one(2, 'mgzhe', 'Cô ấy chỉ vào cuốn sách có dấu tên mình: 她是这本书的作者.', 'She points to the book with her name on it: 她是这本书的作者.', .9),
  yuedu: one(3, 'mgyuedu', 'Trăng lên, ngồi đọc nửa tiếng: 每天晚上阅读半小时.', 'The moon is up, and somebody reads for half an hour: 每天晚上阅读半小时.', .9),
};
const LINE_B = {
  author: V('我想了解这篇文章的作者: TÁC GIẢ bài báo.', '我想了解这篇文章的作者: the AUTHOR of the article.'),
  work: V('这个展览有很多优秀的艺术作品: nhiều TÁC PHẨM.', '这个展览有很多优秀的艺术作品: many WORKS.'),
  zhe: V('她是这本书的作者: 者 đứng sau việc, thành NGƯỜI làm việc ấy.', '她是这本书的作者: 者 after a deed makes the ONE who does it.'),
  yuedu: V('他每天晚上都会阅读半小时: ĐỌC sách.', '他每天晚上都会阅读半小时: to READ.'),
  content: V('这本书的内容很有趣: NỘI DUNG.', '这本书的内容很有趣: the CONTENT.'),
  focus: V('复习时要抓住课程的重点: TRỌNG TÂM.', '复习时要抓住课程的重点: the KEY POINT.'),
  gather: V('年轻人要在工作中多积累经验: TÍCH LŨY.', '年轻人要在工作中多积累经验: to BUILD UP.'),
};
const CALLS_B: Call[] = [
  { need: 'zhe', words: ['者'], short: 'rv_s79_zhe', full: 'rv_s79_zhe_not', meant: LINE_B.zhe },
  { need: 'author', words: ['作者'], short: 'rv_s79_author', full: 'rv_s79_author_not', meant: LINE_B.author },
  { need: 'yuedu', words: ['阅读'], short: 'rv_s79_yuedu', full: 'rv_s79_yuedu_not', meant: LINE_B.yuedu },
  { need: 'work', words: ['作品'], short: 'rv_s79_work', full: 'rv_s79_work_not', meant: LINE_B.work },
];
const MARGIN: Row = {
  content: one(0, 'mgcontent', 'Cuốn sách mở ra, bên trong đầy chuyện: 这本书的内容很有趣.', 'A book opens, full of things inside: 这本书的内容很有趣.', .9),
  focus: one(1, 'mgfocus', 'Một dòng được tô vàng, có ngôi sao: 抓住课程的重点.', 'One line is marked in yellow with a star: 抓住课程的重点.', .9),
  spare: spare(2),
  gather: one(3, 'mggather', 'Khối xếp cao dần từng bậc: 在工作中多积累经验.', 'Blocks pile up step by step: 在工作中多积累经验.', .9),
};
const MARGIN_CALLS: Call[] = [
  { need: 'gather', words: ['积累'], short: 'rv_s79_gather', full: 'rv_s79_gather_not', meant: LINE_B.gather },
  { need: 'content', words: ['内容'], short: 'rv_s79_content', full: 'rv_s79_content_not', meant: LINE_B.content },
  { need: 'focus', words: ['重点'], short: 'rv_s79_focus', full: 'rv_s79_focus_not', meant: LINE_B.focus },
];

let turnB = 0;
const askB = (): void => { rui(-3.6, .2, { r: .4, mood: turnB === 0 ? 'wave' : '' }); show((['mgauthor', 'mgcontent', 'mgfocus'] as const)[turnB] ?? 'mgfocus', 3.6, -.3, .7); };
const doB = acts(rui, () => turnB, ['mgauthor', 'mgcontent', 'mgfocus']);
const actB = (_: string[], right: boolean): void => { doB(right); if (right) turnB++; };
const ASKS_B: Errand[] = [
  { slots: [['我想了解', '我想睡觉'], ['这篇文章', '这个包子'], ['的作者', '的尾巴']], want: ['我想了解', '这篇文章', '的作者'], about: ['了解', '文章', '作者'], line: lineOf('rv_s79_ask_author'), does: actB,
    say: V('Tiểu Thụy muốn biết ai viết. Nói: TÔI MUỐN TÌM HIỂU TÁC GIẢ CỦA BÀI BÁO NÀY.', 'Rui wants to know who wrote it. Say: I WOULD LIKE TO KNOW ABOUT THE AUTHOR OF THIS ARTICLE.'), said: V('Đúng! Ký tên rõ: ông bưu tá. Giờ tới lề giấy.', 'Right! The byline says: the postmaster. Now for the margin.'),
    gag: got => told(got.join(''), `${{ 我想了解: 'Tôi muốn tìm hiểu', 我想睡觉: 'Tôi muốn ngủ' }[got[0]]}: ${{ 这篇文章: 'bài báo này', 这个包子: 'cái bánh bao này' }[got[1]]}, ${{ 的作者: 'tác giả', 的尾巴: 'cái đuôi' }[got[2]]}.`, `${{ 我想了解: 'I would like to know', 我想睡觉: 'I would like to sleep' }[got[0]]}: ${{ 这篇文章: 'this article', 这个包子: 'this bun' }[got[1]]}, ${{ 的作者: 'its author', 的尾巴: 'its tail' }[got[2]]}.`, [
      V('Tiểu Thụy ngáp một cái, máy sắp xếp cũng ngáp theo. TÌM HIỂU là 了解.', 'Rui yawns, and the sorting machine yawns too. To FIND OUT is 了解.'), V('Tác giả của cái bánh bao là Bát Giới, hắn xin ký tên. BÀI BÁO là 文章.', 'The author of the bun is Pigsy, and he wants to sign it. An ARTICLE is 文章.'), V('Bài báo mọc đuôi, quẫy quẫy trên bàn. TÁC GIẢ là 作者.', 'The article grows a tail and wags it on the desk. The AUTHOR is 作者.')], got, ['我想了解', '这篇文章', '的作者']) },
  { slots: [['这本书的', '这把椅子的'], ['内容', '味道'], ['很有趣', '很好吃']], want: ['这本书的', '内容', '很有趣'], about: ['书', '内容', '有趣'], line: lineOf('rv_s79_ask_content'), does: actB,
    say: V('Cô thủ thư hỏi cuốn tạp chí có gì. Nói: NỘI DUNG CUỐN SÁCH NÀY RẤT THÚ VỊ.', 'The librarian asks what is in it. Say: THE CONTENT OF THIS BOOK IS VERY INTERESTING.'), said: V('Đúng! Còn một câu nữa về chuyện ôn bài.', 'Right! One more, about revising.'),
    gag: got => told(got.join(''), `${{ 内容: 'Nội dung', 味道: 'Mùi vị' }[got[1]]} của ${{ 这本书的: 'cuốn sách này', 这把椅子的: 'cái ghế này' }[got[0]]} ${{ 很有趣: 'rất thú vị', 很好吃: 'rất ngon' }[got[2]]}.`, `The ${{ 内容: 'content', 味道: 'taste' }[got[1]]} of ${{ 这本书的: 'this book', 这把椅子的: 'this chair' }[got[0]]} is ${{ 很有趣: 'very interesting', 很好吃: 'very tasty' }[got[2]]}.`, [
      V('Cái ghế bỗng đầy chữ, ngồi vào là đọc được. CUỐN SÁCH là 这本书.', 'The chair is suddenly full of writing: sit down and read it. THIS BOOK is 这本书.'), V('Bát Giới liếm trang giấy xem mùi. NỘI DUNG là 内容.', 'Pigsy licks the page to see how it tastes. The CONTENT is 内容.'), V('Cả cuốn sách bị cắn mất một góc. THÚ VỊ là 有趣.', 'A corner of the book gets bitten off. INTERESTING is 有趣.')], got, ['这本书的', '内容', '很有趣']) },
  { slots: [['复习时', '睡觉时'], ['要抓住', '要丢掉'], ['课程的重点', '课程的尾巴']], want: ['复习时', '要抓住', '课程的重点'], about: ['复习', '要', '重点'], line: lineOf('rv_s79_ask_focus'), does: actB,
    say: V('Ở lề có lời dặn ôn bài. Nói: KHI ÔN TẬP PHẢI NẮM TRỌNG TÂM CỦA MÔN HỌC.', 'There is advice on revising in the margin. Say: WHEN YOU REVISE, GET HOLD OF THE KEY POINTS OF THE COURSE.'),
    gag: got => told(got.join(''), `${{ 复习时: 'Khi ôn tập', 睡觉时: 'Khi đi ngủ' }[got[0]]} ${{ 要抓住: 'phải nắm', 要丢掉: 'phải vứt' }[got[1]]} ${{ 课程的重点: 'trọng tâm môn học', 课程的尾巴: 'cái đuôi môn học' }[got[2]]}.`, `${{ 复习时: 'When you revise', 睡觉时: 'When you sleep' }[got[0]]}, ${{ 要抓住: 'hold on to', 要丢掉: 'throw away' }[got[1]]} ${{ 课程的重点: 'the key points', 课程的尾巴: 'the tail' }[got[2]]} of the course.`, [
      V('Bát Giới ôn bài trong mơ, ngáy đúng ba tiếng. ÔN TẬP là 复习.', 'Pigsy revises in his sleep and snores three times. To REVISE is 复习.'), V('Trọng tâm bay qua cửa sổ, cả lớp đuổi theo. NẮM LẤY là 抓住.', 'The key points fly out of the window, and the class gives chase. To GET HOLD OF is 抓住.'), V('Môn học mọc đuôi, ngoe nguẩy. TRỌNG TÂM là 重点.', 'The course grows a tail and swishes it. The KEY POINT is 重点.')], got, ['复习时', '要抓住', '课程的重点']) },
];

/** The byline and the margin, with 者 and its neighbours gone. */
const BYLINES: Scene[] = [
  { strip: 'mgseqreader', start: '这本书很受年轻读□的欢迎。', want: '者', signs: ['者', '家', '品'], line: 'rv_s79_seq_reader', words: ['者'], about: V('Dưới tạp chí, nhiều bạn trẻ đang đọc.', 'Under the magazine, young people are reading.'), said: V('Đúng: 读者! 者 là người đọc. Dòng tiếp theo.', 'Right: 读者! 者 is the one who reads. Next line.'),
    oops: { 家: ['mgwriter', V('家 hay đi sau 作: 作家. Người đọc thì không gọi là 读家!', '家 goes after 作: 作家. A reader is not called 读家!')], 品: ['mgwork', V('品 đi với 作品, tác phẩm. 读品 chẳng ai nói!', '品 goes in 作品, a work. Nobody says 读品!')] } },
  { strip: 'mgseqauthor', start: '我想了解这篇文章的作□。', want: '者', signs: ['品', '者', '文'], line: 'rv_s79_seq_author', words: ['者'], about: V('Một người cầm bút bên bài báo.', 'Somebody with a pen beside the article.'), said: V('Đúng: 作者! Còn hai dòng.', 'Right: 作者! Two lines left.'),
    oops: { 品: ['mgwork', V('作品 là tác phẩm. Muốn biết ai viết thì hỏi 作者!', '作品 is a work. To ask who wrote it, ask for the 作者!')], 文: ['mgessay', V('作文 là bài văn. Bài báo thì không có “bài văn của nó”!', '作文 is an essay. An article doesn’t have an essay of its own!')] } },
  { strip: 'mgseqwork', start: '这个展览有很多艺术作□。', want: '品', signs: ['文', '为', '品'], line: 'rv_s79_seq_work', words: ['作品'], about: V('Ba khung tranh treo trong phòng triển lãm.', 'Three frames hang in the exhibition.'), said: V('Đúng: tác phẩm nghệ thuật! Dòng cuối.', 'Right: works of art! Last line.'),
    oops: { 文: ['mgessay', V('作文 là bài văn ở lớp. Triển lãm trưng 作品!', '作文 is a school essay. An exhibition shows 作品!')], 为: ['mgpiece', V('作为 nghĩa khác hẳn. Thứ treo trong triển lãm là 作品!', '作为 means something else. What hangs in an exhibition is a 作品!')] } },
  { strip: 'mgseqread', start: '他每天晚上都会阅□半小时。', want: '读', signs: ['读', '者', '品'], line: 'rv_s79_seq_read', words: ['阅读'], about: V('Đêm đã khuya, có người vẫn ngồi mở sách.', 'It is late, and somebody is still sitting with an open book.'), said: V('', ''),
    oops: { 者: ['mgreader', V('者 là người, không phải việc. 阅 đi với 读: 阅读!', '者 is a person, not a deed. 阅 goes with 读: 阅读!')], 品: ['mgwork', V('阅品 không phải một từ. Ngồi đọc thì nói 阅读!', '阅品 is not a word. Sitting and reading is 阅读!')] } },
];

/** Who printed and who wrote beside it. It asks for no word, so it counts for none. */
const LABELS = [['swap', -2.8], ['same', 0], ['right', 2.8]] as const;
const margin: Step = {
  who: 'villager', name: () => LIBRARIAN, label: V('Dán nhãn nào cho đúng?', 'Which labels are right?'), next: 'rv_s79b_pig', apart: true, watch: () => FOUR,
  get line() { return lineOf('rv_s79_labels'); },
  say: V('Nửa trái là chữ in của ông bưu tá, nửa phải viết tay, do người đọc thêm sau. Cả hai là hai người khác nhau. Dán nhãn nào?', 'The left half is the postmaster’s print, the right half was added by hand by somebody who read it. They are two different people. Which labels?'),
  after: V('Ông bưu tá in bài: 作者. Người kia đọc rồi viết thêm: 读者, mà cũng là tác giả nửa sau.', 'The postmaster printed it: 作者. The other one read it and wrote more: a 读者, and author of the second half too.'),
  enter: () => { clearCloth(); clearProps(); show('mgmagazine', 0, -3.2, .9); for (const [k, x] of LABELS) show(`mgsay${k}`, x, -.7, .92); place(2.8, 4.8); },
  go: (): Target[] => LABELS.map(([k, x]): Target => ({ x, z: 1.1, reach: 1.3, y: 3.4, id: k, button: V('Dán thế này', 'Label it so'), ...k === 'right'
    ? { act: () => { clearCloth(); show('mgpage', 0, -1.9, 1.1); librarian(-3.4, -1.3, { r: .4, mood: 'cheer' }); rui(3.4, -1.3, { r: -.4, mood: 'cheer' }); burst(0, 2, -1.2, 34, GOLD); solved(lineOf('rv_s79_margin')); } }
    : { no: k === 'swap' ? V('Đổi nhãn mất rồi! Chữ ở lề phình ra, tràn kín cả trang. Ai in trước, ai đọc sau?', 'The labels are swapped! The margin swells and fills the whole page. Who printed first, and who read after?') : V('Cả hai cùng 作者 thì không biết ai đã đọc bài trước. Người viết ở lề là 读者!', 'Both as 作者, and nobody can tell who read it first. The one in the margin is the 读者!') } })),
};

const TWO: Record<string, Step> = {
  rv_s79b_intro: room(halves(tell({
    who: 'villager', name: () => RUI, line: () => 'rv_s79_margin', next: 'rv_s79b_teach1', watch: ROOM,
    enter: () => { fresh(); show('mgmagazine', -2.6, -3.8, .95); rui(-.1, -2.6, { r: -.2, mood: 'wave' }); librarian(1.8, -2.6, { r: -.4 }); place(4.9, .7); },
    text: () => V('Tiểu Thụy mở trang tạp chí. Lề giấy có người viết hẳn nửa sau của câu chuyện. “他既是读者，也是作者。”', 'Rui opens the magazine. Somebody has written the whole second half of the story in the margin. “他既是读者，也是作者。”'),
  }))),
  rv_s79b_teach1: room(teach({
    who: 'sandy', next: 'rv_s79b_signs',
    list: [
      { ch: '作', word: '作者', say: V('作 làm ra + 者 người: 作者, TÁC GIẢ!', '作, to make, + 者, the one: 作者, the AUTHOR!'), does: alone('mgauthor') },
      { ch: '品', word: '作品', only: PARTS.品, say: V('Cái miệng 口 ở trên có sẵn. Viết hai 口 ở dưới: 品, đồ vật. 作 + 品: TÁC PHẨM!', 'One 口 is on top. Write the two below: 品, a thing. 作 + 品: a WORK!'), does: alone('mgwork') },
      { ch: '者', word: '者', say: V('者 đứng sau việc để chỉ người: 读者, 作者. Viết 者!', '者 comes after a deed to mean the person: 读者, 作者. Write 者!'), does: alone('mgzhe') },
      { ch: '阅', word: '阅读', only: PARTS.阅, say: V('门 cái cửa có sẵn. Viết 兑 bên trong: 阅, xem. 阅 + 读: ĐỌC SÁCH!', 'The door, 门, is there. Write 兑 inside: 阅, to look over. 阅 + 读: READING!'), does: alone('mgyuedu') },
    ],
    after: V('作者 viết 作品, 读者 阅读. Chữ 者 giúp biết là NGƯỜI.', 'A 作者 writes a 作品 and a 读者 阅读s. 者 tells you it is a PERSON.'),
  })),
  rv_s79b_signs: room(impostor({
    who: 'sandy', words: ['作者', '作品', '者', '阅读', '工资', '加班', '细心'], next: 'rv_s79b_hear1',
    say: V('Máy sắp xếp dán nhãn lung tung, mỗi lượt có một cái sai. Cái nào?', 'The sorting machine labels everything wildly, and each time one label is wrong. Which one?'),
    after: V('Nhãn đúng hết rồi. Giờ nghe nhé!', 'The labels are right. Now listen!'),
    rounds: [
      { said: V('Đúng! Dấu hỏi ở chỗ ký tên là hỏi 作者. Thêm lượt nữa.', 'Right! A question mark at the byline asks for the 作者. Once more.'), stands: [
        { hz: '作品', under: thing('mgwork', .9), no: V('Tranh trong khung: 作品 đúng rồi.', 'Framed pieces: 作品 is right.'), words: ['作品'] },
        { hz: '细心', under: thing('mgauthor', .9), lies: true, truth: '作者', words: ['细心', '作者'] },
        { hz: '阅读', under: thing('mgyuedu', .9), no: V('Đọc sách dưới trăng: 阅读 đúng rồi.', 'Reading under the moon: 阅读 is right.'), words: ['阅读'] },
      ] },
      { said: V('Đúng! Ngồi đọc nửa tiếng là 阅读. Lượt cuối.', 'Right! Reading for half an hour is 阅读. Last one.'), stands: [
        { hz: '加班', under: thing('mgyuedu', .9), lies: true, truth: '阅读', words: ['加班', '阅读'] },
        { hz: '者', under: thing('mgzhe', .9), no: V('Cô chỉ vào sách của mình: chữ 者 ở 作者 đúng rồi.', 'She points to her book: the 者 of 作者 is right.'), words: ['者'] },
        { hz: '作者', under: thing('mgauthor', .9), no: V('Ai viết bài này: 作者 đúng rồi.', 'Who wrote it: 作者 is right.'), words: ['作者'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '作品', under: thing('mgwork', .9), no: V('Tranh triển lãm: 作品 đúng rồi.', 'Exhibits: 作品 is right.'), words: ['作品'] },
        { hz: '阅读', under: thing('mgyuedu', .9), no: V('Đọc đêm: 阅读 đúng rồi.', 'Reading at night: 阅读 is right.'), words: ['阅读'] },
        { hz: '工资', under: thing('mgwork', .9), lies: true, truth: '作品', words: ['工资', '作品'] },
      ] },
    ],
  })),
  rv_s79b_hear1: room(heard(RUI, hearFour({
    row: FOUR_B, calls: CALLS_B, next: 'rv_s79b_ink1', name: () => RUI, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Tiểu Thụy đọc từng câu cho máy sắp xếp. Nghe rồi tới đúng hình!', 'Rui reads each sentence to the sorting machine. Listen, and go to the right picture!'),
    after: V('Người viết, tác phẩm, việc đọc: rõ cả!', 'Writer, work and reading, all clear!'),
  }))),
  rv_s79b_ink1: room(mend({
    who: 'tripitaka', words: ['作者', '作品', '阅读'], trace: true, hide: true, next: 'rv_s79b_teach2',
    get only() { return { 品: PARTS.品, 阅: PARTS.阅 }; },
    holes: [
      { hz: '作者', at: 1, caption: V('tác giả', 'an author'), line: '作者' },
      { hz: '作品', at: 1, caption: V('tác phẩm', 'a work'), line: '作品' },
      { hz: '阅读', at: 0, caption: V('đọc sách', 'to read'), line: '阅读' },
    ],
    say: i => [V('Mực ký tên bị nhòe! “TÁC GIẢ”: chữ cuối, 者.', 'The byline is smudged! “AN AUTHOR”: the last character, 者.'), V('“TÁC PHẨM”: chữ cuối, 品.', '“A WORK”: the last character, 品.'), V('“ĐỌC SÁCH”: chữ đầu, 阅.', '“TO READ”: the first character, 阅.')][i],
    after: V('Chữ ký rõ lại rồi. Giờ xem người đọc viết gì ở lề.', 'The byline is clear again. Now for what the reader wrote in the margin.'),
  })),
  rv_s79b_teach2: room(teach({
    who: 'tripitaka', next: 'rv_s79b_read',
    list: [
      { ch: '容', word: '内容', only: PARTS.容, say: V('Mái nhà 宀 có sẵn. Viết 谷 thung lũng ở dưới: 容, chứa được. 内 trong + 容: NỘI DUNG!', 'The roof, 宀, is there. Write 谷, a valley, below: 容, to hold. 内, inside, + 容: CONTENT!'), does: alone('mgcontent') },
      { ch: '重', word: '重点', only: PARTS.重, say: V('Nét trên cùng có sẵn. Viết phần còn lại: 重, nặng. 重 + 点: ĐIỂM NẶNG KÝ, TRỌNG TÂM!', 'The top stroke is there. Write the rest: 重, heavy. 重 + 点, a point: the KEY POINT!'), does: alone('mgfocus') },
      { ch: '累', word: '积累', only: PARTS.累, say: V('Phần dưới có sẵn. Viết 田 ruộng ở trên: 累, chồng chất. 积 gom + 累: TÍCH LŨY!', 'The lower part is there. Write 田, a field, on top: 累, to pile up. 积 + 累: to BUILD UP!'), does: alone('mggather') },
    ],
    after: V('内容 là cái bên trong, 重点 là chỗ quan trọng nhất, 积累 là gom dần.', '内容 is what is inside, 重点 is what matters most, and 积累 is gathering little by little.'),
  })),
  rv_s79b_read: room(readTo({
    who: 'sandy', name: V('Chữ viết ở lề', 'Writing in the margin'), label: GO, button: HERE, words: ['内容', '重点', '积累'], row: MARGIN, next: 'rv_s79b_hear2',
    say: V('Người đọc ghi ba dòng ở lề. Đọc từng dòng: nó nói về hình nào?', 'The reader wrote three lines in the margin. Read each one: which picture is it about?'),
    after: V('Người đọc này đọc kỹ thật!', 'This reader reads closely!'),
    notices: [
      { line: 'rv_s79_focus', words: ['重点'], need: 'focus', meant: LINE_B.focus, said: V('Đúng: trọng tâm được tô vàng! Dòng tiếp theo.', 'Right: the key point is marked! Next line.') },
      { line: 'rv_s79_content', words: ['内容'], need: 'content', meant: LINE_B.content, said: V('Đúng: bên trong đầy chuyện! Còn một dòng.', 'Right: full inside! One left.') },
      { line: 'rv_s79_gather', words: ['积累'], need: 'gather', meant: LINE_B.gather, said: V('', '') },
    ],
  })),
  rv_s79b_hear2: room(heard(LIBRARIAN, hearFour({
    row: MARGIN, calls: MARGIN_CALLS, next: 'rv_s79b_say', name: () => LIBRARIAN, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Cô thủ thư đọc to mấy dòng ở lề. Nghe rồi tới đúng hình!', 'The librarian reads the margin aloud. Listen, and go to the right picture!'),
    after: V('Nghe mà không nhìn chữ cũng được!', 'You can do it by ear, without the writing!'),
  }))),
  rv_s79b_say: room(counted(() => { turnB = 0; }, errands(beside(askB), {
    who: 'wukong', words: ['了解', '文章', '作者', '书', '内容', '有趣', '复习', '要', '重点'], whole: true, next: 'rv_s79b_ink2',
    after: V('Ba câu trả lời, máy sắp xếp ghi đủ ba.', 'Three answers, and the sorting machine takes down all three.'), rounds: ASKS_B,
  }))),
  rv_s79b_ink2: room(mend({
    who: 'tripitaka', words: ['内容', '重点', '积累', '者'], hide: true, next: 'rv_s79b_byline',
    get only() { return { 容: PARTS.容, 重: PARTS.重, 累: PARTS.累 }; },
    holes: [
      { hz: '内容', at: 1, caption: V('nội dung', 'content'), line: '内容' },
      { hz: '重点', at: 0, caption: V('trọng tâm', 'the key point'), line: '重点' },
      { hz: '积累', at: 1, caption: V('tích lũy', 'to build up'), line: '积累' },
      { hz: '者', at: 0, caption: V('người làm việc ấy', 'the one who does it'), line: '者' },
    ],
    say: i => [V('Chép lại lề giấy từ trí nhớ! “NỘI DUNG”: chữ cuối, 容.', 'Copy the margin from memory! “CONTENT”: the last character, 容.'), V('“TRỌNG TÂM”: chữ đầu, 重.', '“THE KEY POINT”: the first character, 重.'), V('“TÍCH LŨY”: chữ cuối, 累.', '“TO BUILD UP”: the last character, 累.'), V('“NGƯỜI làm việc ấy”: 者.', '“THE ONE who does it”: 者.')][i],
    after: V('Lề giấy đã chép đủ. Giờ xem dòng ký tên.', 'The margin is copied. Now look at the byline.'),
  })),
  rv_s79b_byline: room(finishing(BYLINES, {
    who: 'sandy', name: () => V('Dòng ký tên và lề giấy', 'The byline and the margin'), label: V('Chữ nào còn thiếu?', 'Which word is missing?'), words: ['者', '作品', '阅读'], next: 'rv_s79b_margin', ask: V('Chọn chữ còn thiếu!', 'Choose the missing word!'), size: .95, from: .45,
    after: V('Chữ 者 về đúng chỗ. Giờ phân ra ai in, ai viết thêm.', '者 is back in place. Now sort out who printed and who added.'),
  })),
  rv_s79b_margin: room(margin),
  rv_s79b_pig: room(readable(lies({
    words: ['作者', '作品', '内容', '积累'], next: 'rv_s79b_end',
    say: V('Bát Giới đoán mỗi trang nói gì. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy guesses what each page says. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới ký tên lên thực đơn, tự nhận là 作者. Không ai cãi.', 'Pigsy signs the menu and calls himself its 作者. Nobody argues.'),
    rounds: [
      { line: lineOf('rv_s79_work'), honest: true, words: ['作品'], no: V('Ba khung tranh trong triển lãm: 艺术作品 nói đúng!', 'Three frames at an exhibition: 艺术作品 is true!'), scene: () => show('mgwork', 1.4, .1, .95) },
      { line: lineOf('rv_s79_content'), honest: false, words: ['内容'], no: V('Đây là dãy khối chồng cao, đâu phải nội dung cuốn sách!', 'Those are stacked blocks, and not what is inside a book!'), scene: () => show('mggather', 1.4, .1, .95) },
      { line: lineOf('rv_s79_author'), honest: false, words: ['作者'], no: V('Người ta đang đọc đêm, đâu phải hỏi tác giả!', 'That is somebody reading at night, and nobody asking about an author!'), scene: () => show('mgyuedu', 1.4, .1, .95) },
      { line: lineOf('rv_s79_gather'), honest: true, words: ['积累'], no: V('Kinh nghiệm chồng lên từng bậc: 积累经验 nói đúng!', 'Experience piles up step by step: 积累经验 is true!'), scene: () => show('mggather', 1.4, .1, .95) },
    ],
  }))),
  rv_s79b_end: room({
    who: 'wukong', read: true, apart: true, next: 'rv_s79c_intro', watch: () => ROOM, card: () => wonCard(MAGAZINE_B, g),
    enter: () => { show('mgpage', -2.6, -3.8, .95); librarian(-.1, -2.7, { r: .4, mood: 'cheer' }); rui(1.8, -2.6, { r: -.5, mood: 'cheer' }); place(4.9, .6); tomorrow(...MAGAZINE_B); sfx.win(); },
    say: V('Hai người đã lộ diện: ông bưu tá in bài, một người đọc viết nửa sau. Mực ở lề còn vẽ gì đó. Nghỉ ở đây hay đi tiếp?', 'Two contributors are identified: the postmaster printed, and a reader wrote the second half. The ink in the margin is drawing something too. Rest here, or go on?'),
  }),
};

// ---- Chapter 79C: Two things at once ---------------------------------------------------------------------------------------------------------
const FOUR_C: Row = {
  fu: one(0, 'mgfu', 'Một bức tranh trong khung treo trên tường: 挂着一幅中国画.', 'A framed painting hangs on the wall: 挂着一幅中国画.', .9),
  get: one(1, 'mgget', 'Máy đưa tin mới sang tay người: 在网上获取最新信息.', 'News passes from a screen to a person: 在网上获取最新信息.', .9),
  spare: spare(2),
  save: one(3, 'mgsave', 'Ống heo, đồng xu rơi vào mỗi tháng: 每个月都会存钱.', 'A money box, and a coin falls in every month: 每个月都会存钱.', .9),
};
const LINE_C = {
  fu: V('墙上挂着一幅中国画: 幅 đếm TRANH.', '墙上挂着一幅中国画: 幅 counts a PICTURE.'),
  get: V('我们可以在网上获取最新信息: LẤY được tin.', '我们可以在网上获取最新信息: to GET information.'),
  save: V('我每个月都会存一点儿钱: CẤT, để dành.', '我每个月都会存一点儿钱: to SAVE, to keep.'),
  ji: V('这家餐厅的菜既便宜又好吃: VỪA rẻ VỪA ngon.', '这家餐厅的菜既便宜又好吃: BOTH cheap AND tasty.'),
  buguang: V('不光是我，大家都很喜欢他: KHÔNG CHỈ tôi.', '不光是我，大家都很喜欢他: NOT ONLY me.'),
  bujin: V('他不仅聪明，而且很努力: KHÔNG NHỮNG… MÀ CÒN.', '他不仅聪明，而且很努力: NOT ONLY… BUT ALSO.'),
};
const CALLS_C: Call[] = [
  { need: 'save', words: ['存'], short: 'rv_s79_save', full: 'rv_s79_save_not', meant: LINE_C.save },
  { need: 'fu', words: ['幅'], short: 'rv_s79_fu', full: 'rv_s79_fu_not', meant: LINE_C.fu },
  { need: 'get', words: ['获取'], short: 'rv_s79_get', full: 'rv_s79_get_not', meant: LINE_C.get },
];
const PAIRS: Row = {
  ji: one(0, 'mgji', 'Một đĩa đồ ăn, đồng tiền ít, một ngôi sao: 既便宜又好吃.', 'A dish, a small coin and a star: 既便宜又好吃.', .9),
  spare: spare(1),
  buguang: one(2, 'mgbuguang', 'Một người ở giữa, ai xung quanh cũng tặng sao: 不光是我，大家都喜欢他.', 'Somebody in the middle, and everybody around gives a star: 不光是我，大家都喜欢他.', .9),
  bujin: one(3, 'mgbujin', 'Bạn ấy được cả điểm giỏi lẫn bảng luyện tập: 不仅聪明，而且很努力.', 'A child has both a top mark and a training board: 不仅聪明，而且很努力.', .9),
};
const PAIRS_CALLS: Call[] = [
  { need: 'bujin', words: ['不仅'], short: 'rv_s79_bujin', full: 'rv_s79_bujin_not', meant: LINE_C.bujin },
  { need: 'ji', words: ['既'], short: 'rv_s79_ji', full: 'rv_s79_ji_not', meant: LINE_C.ji },
  { need: 'buguang', words: ['不光'], short: 'rv_s79_buguang', full: 'rv_s79_buguang_not', meant: LINE_C.buguang },
];

let turnC = 0;
const askC = (): void => { librarian(-3.6, .2, { r: .4, mood: turnC === 0 ? 'wave' : '' }); show((['mgji', 'mgbujin', 'mgsave'] as const)[turnC] ?? 'mgsave', 3.6, -.3, .7); };
const doC = acts(librarian, () => turnC, ['mgji', 'mgbujin', 'mgsave']);
const actC = (_: string[], right: boolean): void => { doC(right); if (right) turnC++; };
const ASKS_C: Errand[] = [
  { slots: [['这家餐厅的菜', '这家餐厅的椅子'], ['既便宜', '既下雨'], ['又好吃', '又会飞']], want: ['这家餐厅的菜', '既便宜', '又好吃'], about: ['餐厅', '既', '好吃'], line: lineOf('rv_s79_ask_ji'), does: actC,
    say: V('Người đọc khen quán bên sông. Nói: MÓN Ở QUÁN NÀY VỪA RẺ VỪA NGON.', 'The reader praised an eating house by the river. Say: THE FOOD HERE IS BOTH CHEAP AND TASTY.'), said: V('Đúng! 既… 又… nối hai điều hay. Câu tiếp theo.', 'Right! 既… 又… joins two good things. Next.'),
    gag: got => told(got.join(''), `${{ 这家餐厅的菜: 'Món của quán này', 这家餐厅的椅子: 'Ghế của quán này' }[got[0]]} vừa ${{ 既便宜: 'rẻ', 既下雨: 'mưa' }[got[1]]} vừa ${{ 又好吃: 'ngon', 又会飞: 'biết bay' }[got[2]]}.`, `${{ 这家餐厅的菜: 'The food here', 这家餐厅的椅子: 'The chair here' }[got[0]]} is both ${{ 既便宜: 'cheap', 既下雨: 'rainy' }[got[1]]} and ${{ 又好吃: 'tasty', 又会飞: 'able to fly' }[got[2]]}.`, [
      V('Bát Giới gặm chân ghế xem có ngon không. MÓN ĂN là 菜.', 'Pigsy gnaws a chair leg to see whether it is tasty. The FOOD is 菜.'), V('Mưa rơi đúng vào đĩa đồ ăn. RẺ là 便宜.', 'Rain falls right into the dish. CHEAP is 便宜.'), V('Cái bánh vỗ cánh bay qua sông. NGON là 好吃.', 'The cake flaps off across the river. TASTY is 好吃.')], got, ['这家餐厅的菜', '既便宜', '又好吃']) },
  { slots: [['他', '椅子'], ['不仅聪明', '不仅很圆'], ['而且很努力', '而且很好吃']], want: ['他', '不仅聪明', '而且很努力'], about: ['他', '不仅', '努力'], line: lineOf('rv_s79_ask_bujin'), does: actC,
    say: V('Người đọc viết về cậu học trò. Nói: CẬU ẤY KHÔNG NHỮNG THÔNG MINH MÀ CÒN RẤT CHĂM.', 'The reader wrote about a pupil. Say: HE IS NOT ONLY CLEVER BUT ALSO HARD-WORKING.'), said: V('Đúng! Còn chuyện để dành tiền mua giấy vẽ.', 'Right! Now about saving for drawing paper.'),
    gag: got => told(got.join(''), `${{ 他: 'Cậu ấy', 椅子: 'Cái ghế' }[got[0]]} không những ${{ 不仅聪明: 'thông minh', 不仅很圆: 'tròn' }[got[1]]} mà còn ${{ 而且很努力: 'rất chăm', 而且很好吃: 'rất ngon' }[got[2]]}.`, `${{ 他: 'He', 椅子: 'The chair' }[got[0]]} is not only ${{ 不仅聪明: 'clever', 不仅很圆: 'round' }[got[1]]} but also ${{ 而且很努力: 'hard-working', 而且很好吃: 'tasty' }[got[2]]}.`, [
      V('Cái ghế được nhận bằng khen. CẬU ẤY là 他.', 'A chair is given a certificate. HE is 他.'), V('Cậu học trò lăn tròn như quả bóng. THÔNG MINH là 聪明.', 'The pupil rolls about like a ball. CLEVER is 聪明.'), V('Bát Giới liếm môi, định ăn người chăm chỉ. CHĂM CHỈ là 努力.', 'Pigsy licks his lips at the hard worker. HARD-WORKING is 努力.')], got, ['他', '不仅聪明', '而且很努力']) },
  { slots: [['我每个月', '鱼每个月'], ['都会存', '都会吃'], ['一点儿钱', '一点儿雨']], want: ['我每个月', '都会存', '一点儿钱'], about: ['月', '存', '钱'], line: lineOf('rv_s79_ask_save'), does: actC,
    say: V('Người đọc để dành tiền mua giấy vẽ. Nói: THÁNG NÀO TÔI CŨNG ĐỂ DÀNH MỘT ÍT TIỀN.', 'The reader saved up for drawing paper. Say: I PUT A LITTLE MONEY BY EVERY MONTH.'),
    gag: got => told(got.join(''), `${{ 我每个月: 'Tháng nào tôi', 鱼每个月: 'Tháng nào con cá' }[got[0]]} cũng ${{ 都会存: 'để dành', 都会吃: 'ăn hết' }[got[1]]} một ít ${{ 一点儿钱: 'tiền', 一点儿雨: 'mưa' }[got[2]]}.`, `${{ 我每个月: 'Every month I', 鱼每个月: 'Every month the fish' }[got[0]]} ${{ 都会存: 'saves', 都会吃: 'eats' }[got[1]]} a little ${{ 一点儿钱: 'money', 一点儿雨: 'rain' }[got[2]]}.`, [
      V('Con cá ôm ống heo lặn mất. TÔI là 我.', 'A fish dives off with the money box. I is 我.'), V('Bát Giới ăn luôn đồng xu. ĐỂ DÀNH là 存.', 'Pigsy swallows the coin. To SAVE is 存.'), V('Ống heo đầy nước mưa, lắc nghe ọc ạch. TIỀN là 钱.', 'The money box fills with rain and sloshes. MONEY is 钱.')], got, ['我每个月', '都会存', '一点儿钱']) },
];

type Drawer = 'fu' | 'save' | 'get' | 'share';
const DRAWER: Spot<Drawer>[] = [
  { k: 'save', x: -4.2, open: 'mgqdsave', full: 'mgldsave', is: V('Ngăn này có chữ 存, mũi tên đi vào.', 'This has 存 and an arrow going in.') },
  { k: 'share', x: -1.4, open: 'mgqdshare', full: 'mgldshare', is: V('Ngăn này vẽ hai người trao giấy.', 'This shows two people passing paper.') },
  { k: 'get', x: 1.4, open: 'mgqdget', full: 'mgldget', is: V('Ngăn này vẽ màn hình đưa tin cho người.', 'This shows a screen giving news to somebody.') },
  { k: 'fu', x: 4.2, open: 'mgqdfu', full: 'mgldfu', is: V('Ngăn này có bức tranh trong khung.', 'This has a framed painting.') },
];
const ASKED: Told<Drawer>[] = [
  { need: 'fu', key: 'rv_s79_to_fu', words: ['幅'], meant: V('请拿那幅画: bức TRANH ấy.', '请拿那幅画: that PAINTING.'), said: V('Đúng: bức tranh trong khung. Tiếp theo.', 'Right: the framed painting. Next.') },
  { need: 'get', key: 'rv_s79_to_get', words: ['获取'], meant: V('请上网获取新消息: LẤY tin mới trên mạng.', '请上网获取新消息: GET the news online.'), said: V('Đúng: lấy được tin mới! Còn một.', 'Right: the news is got! One left.') },
  { need: 'save', key: 'rv_s79_to_save', words: ['存'], meant: V('请把这张图存起来: CẤT bức hình.', '请把这张图存起来: SAVE the picture.'), said: V('', '') },
];

/** A sentence with its pair of words cut open: the natural alternatives all count. */
const PAIRED: Scene[] = [
  { strip: 'mgseqji', start: '这家餐厅的菜□便宜又好吃。', want: '既', signs: ['但是', '既', '或者'], line: 'rv_s79_seq_ji', words: ['既'], about: V('Hai điều hay đứng cạnh nhau: rẻ và ngon.', 'Two good things side by side: cheap and tasty.'), said: V('Đúng: 既… 又…! Câu tiếp theo.', 'Right: 既… 又…! Next sentence.'),
    oops: { 但是: ['mgji', V('但是 là “nhưng”, chỉ chỗ trái ngược. Rẻ và ngon đi cùng chiều!', '但是 means “but”, for a turn. Cheap and tasty pull the same way!')], 或者: ['mgbuguang', V('或者 là “hoặc”, chọn một trong hai. Đây là cả hai!', '或者 means “or”, one of two. Here it is both!')] } },
  { strip: 'mgseqbujin', start: '他□聪明，而且很努力。', want: '不仅', also: ['不光'], signs: ['不仅', '虽然', '不光'], line: 'rv_s79_seq_bujin', words: ['不仅'], about: V('Bạn ấy được điểm giỏi, lại còn chăm học thêm.', 'A top mark, and extra study as well.'), said: V('Đúng: 不仅 hay 不光 đều được. Câu cuối.', 'Right: 不仅 and 不光 both work. Last one.'),
    oops: { 虽然: ['mgbujin', V('虽然 là “tuy”, câu sau phải nói điều trái lại. Chăm chỉ thì không trái!', '虽然 means “although”, and something against it must follow. Hard work is not against cleverness!')] } },
  { strip: 'mgseqbuguang', start: '□是我，大家都很喜欢他。', want: '不光', also: ['不仅'], signs: ['虽然', '不仅', '不光'], line: 'rv_s79_seq_buguang', words: ['不光'], about: V('Cả làng quý một người.', 'The whole village is fond of one person.'), said: V('', ''),
    oops: { 虽然: ['mgbuguang', V('虽然是我 thì câu sau phải trái ngược. Ở đây ai cũng quý, cùng chiều mà!', '虽然是我 would need something against it. Here everybody agrees!')] } },
];

/** What the two of them did, drawn: only one picture is true to the sentence. It asks for no word, so it counts for none. */
const DRAWINGS = [['reads', -2.8], ['both', 0], ['writes', 2.8]] as const;
const diagram: Step = {
  who: 'villager', name: () => RUI, label: V('Hình nào đúng với câu này?', 'Which drawing is true to the sentence?'), next: 'rv_s79c_pig', apart: true, watch: () => FOUR,
  get line() { return lineOf('rv_s79_both'); },
  say: V('Vẽ cho máy sắp xếp một sơ đồ về người đọc bí ẩn. Hình nào đúng với câu vừa nghe?', 'Draw a diagram of the mysterious reader for the sorting machine. Which drawing is true to the sentence you hear?'),
  after: V('不仅… 还…: không chỉ đọc mà còn viết. Máy vẽ thêm mũi tên qua sông.', '不仅… 还…: not only reads but also writes. The machine adds an arrow across the river.'),
  enter: () => { clearCloth(); clearProps(); show('mgmagazine', 0, -3.2, .9); for (const [k, x] of DRAWINGS) show(`mgsay${k}`, x, -.7, .92); place(2.8, 4.8); },
  go: (): Target[] => DRAWINGS.map(([k, x]): Target => ({ x, z: 1.1, reach: 1.3, y: 3.4, id: k, button: V('Chọn hình này', 'Choose this one'), ...k === 'both'
    ? { act: () => { clearCloth(); show('mgdiagram', 0, -1.9, 1.1); librarian(-3.4, -1.3, { r: .4, mood: 'cheer' }); rui(3.4, -1.3, { r: -.4, mood: 'cheer' }); burst(0, 2, -1.2, 34, GOLD); solved(lineOf('rv_s79_was')); } }
    : { no: k === 'reads' ? V('Chỉ có đọc thì thiếu nửa sau của câu: 还写文章, còn viết nữa!', 'Reading alone leaves out the second half: 还写文章, he writes as well!') : V('Chỉ có viết thì thiếu chữ 看: ông ấy cũng đọc bài người khác!', 'Writing alone leaves out 看: he reads others too!') } })),
};

const THREE: Record<string, Step> = {
  rv_s79c_intro: room(halves(tell({
    who: 'villager', name: () => LIBRARIAN, line: () => 'rv_s79_keep', next: 'rv_s79c_teach1', watch: ROOM,
    enter: () => { fresh(); show('mgmagazine', -2.6, -3.8, .95); librarian(-.1, -2.6, { r: -.2, mood: 'wave' }); rui(1.8, -2.6, { r: -.4 }); place(4.9, .7); },
    text: () => V('Mực ở lề loang ra thành một bức hình: hai bờ sông, một quả bóng bay qua lại. Cô thủ thư vội nói: “这幅图一定要存好。”', 'The ink in the margin spreads into a drawing: two river banks and a ball flying back and forth. The librarian says quickly: “这幅图一定要存好。”'),
  }))),
  rv_s79c_teach1: room(teach({
    who: 'sandy', next: 'rv_s79c_signs',
    list: [
      { ch: '幅', word: '幅', only: PARTS.幅, say: V('巾 tấm vải có sẵn. Viết 田 ruộng ở dưới bên phải: 幅, đếm tranh, đếm tấm!', 'The cloth, 巾, is there. Write the field, 田, at the bottom right: 幅 counts pictures and sheets!'), does: alone('mgfu') },
      { ch: '获', word: '获取', only: PARTS.获, say: V('艹 cỏ và 犭 con thú có sẵn. Viết 犬 con chó: 获, săn được. 获 + 取: LẤY được!', 'The grass and the animal are there. Write 犬, a dog: 获, to catch. 获 + 取: to GET!'), does: alone('mgget') },
      { ch: '存', word: '存', say: V('Bàn tay giữ con 子: 存, giữ lại, để dành!', 'A hand holds a child, 子: 存, to keep, to save!'), does: alone('mgsave') },
    ],
    after: V('一幅画 là một bức tranh, 获取 là lấy được, 存 là cất giữ.', '一幅画 is one painting, 获取 is to get, and 存 is to keep.'),
  })),
  rv_s79c_signs: room(impostor({
    who: 'sandy', words: ['幅', '获取', '存', '工资', '加班', '粗心'], next: 'rv_s79c_hear1',
    say: V('Máy sắp xếp lại dán nhãn bừa, mỗi lượt có một nhãn sai. Cái nào?', 'The sorting machine is sticking labels at random again, and each time one is wrong. Which one?'),
    after: V('Ngăn nào đúng ngăn nấy. Giờ nghe nhé!', 'Every drawer has its label. Now listen!'),
    rounds: [
      { said: V('Đúng! Bức tranh trong khung đếm bằng 幅. Thêm lượt nữa.', 'Right! A framed painting is counted with 幅. Once more.'), stands: [
        { hz: '获取', under: thing('mgget', .9), no: V('Tin mới sang tay người: 获取 đúng rồi.', 'News reaches a person: 获取 is right.'), words: ['获取'] },
        { hz: '加班', under: thing('mgfu', .9), lies: true, truth: '幅', words: ['加班', '幅'] },
        { hz: '存', under: thing('mgsave', .9), no: V('Đồng xu vào ống heo: 存 đúng rồi.', 'A coin goes into the box: 存 is right.'), words: ['存'] },
      ] },
      { said: V('Đúng! Để dành tiền là 存. Lượt cuối.', 'Right! Saving money is 存. Last one.'), stands: [
        { hz: '幅', under: thing('mgfu', .9), no: V('Tranh trong khung: 幅 đúng rồi.', 'A painting in a frame: 幅 is right.'), words: ['幅'] },
        { hz: '获取', under: thing('mgget', .9), no: V('Lấy tin trên mạng: 获取 đúng rồi.', 'Getting news online: 获取 is right.'), words: ['获取'] },
        { hz: '粗心', under: thing('mgsave', .9), lies: true, truth: '存', words: ['粗心', '存'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '工资', under: thing('mgget', .9), lies: true, truth: '获取', words: ['工资', '获取'] },
        { hz: '幅', under: thing('mgfu', .9), no: V('Một bức: 幅 đúng rồi.', 'One picture: 幅 is right.'), words: ['幅'] },
        { hz: '存', under: thing('mgsave', .9), no: V('Ống heo: 存 đúng rồi.', 'A money box: 存 is right.'), words: ['存'] },
      ] },
    ],
  })),
  rv_s79c_hear1: room(heard(LIBRARIAN, hearFour({
    row: FOUR_C, calls: CALLS_C, next: 'rv_s79c_ink1', name: () => LIBRARIAN, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Cô thủ thư kể chuyện cất giữ. Nghe rồi tới đúng hình!', 'The librarian talks of keeping things. Listen, and go to the right picture!'),
    after: V('Tranh, tin, tiền: cất đâu ra đấy!', 'Pictures, news and money, each in its place!'),
  }))),
  rv_s79c_ink1: room(mend({
    who: 'tripitaka', words: ['幅', '获取', '存'], trace: true, hide: true, next: 'rv_s79c_teach2',
    get only() { return { 幅: PARTS.幅, 获: PARTS.获 }; },
    holes: [
      { hz: '幅', at: 0, caption: V('bức (tranh)', 'a picture (counted)'), line: '幅' },
      { hz: '获取', at: 0, caption: V('lấy được', 'to get'), line: '获取' },
      { hz: '存', at: 0, caption: V('cất giữ', 'to save'), line: '存' },
    ],
    say: i => [V('Chép phiếu lưu từ trí nhớ! “MỘT BỨC (tranh)”: 幅.', 'Copy the record card from memory! “ONE PICTURE”: 幅.'), V('“LẤY ĐƯỢC”: chữ đầu, 获.', '“TO GET”: the first character, 获.'), V('“CẤT GIỮ”: 存.', '“TO SAVE”: 存.')][i],
    after: V('Bức hình đã vào kho. Giờ tới hai người viết.', 'The drawing is in the store. Now for the two writers.'),
  })),
  rv_s79c_teach2: room(teach({
    who: 'tripitaka', next: 'rv_s79c_read',
    list: [
      { ch: '既', word: '既', only: PARTS.既, say: V('Bên trái có sẵn. Viết nửa bên phải: 既, đã… lại còn. 既… 又…: VỪA… VỪA…!', 'The left side is there. Write the right half: 既, already. 既… 又…: BOTH… AND…!'), does: alone('mgji') },
      { ch: '光', word: '不光', say: V('Ngọn lửa trên đầu người: 光, ánh sáng, mà cũng là “chỉ”. 不 + 光: KHÔNG CHỈ!', 'A flame over a person: 光, light, and also “only”. 不 + 光: NOT ONLY!'), does: alone('mgbuguang') },
      { ch: '仅', word: '不仅', say: V('亻 người thêm 又: 仅, chỉ có. 不 + 仅: KHÔNG NHỮNG!', 'A person, 亻, and 又: 仅, merely. 不 + 仅: NOT MERELY!'), does: alone('mgbujin') },
    ],
    after: V('不光 và 不仅 gần như nhau, đều đi với 而且, 还, 也.', '不光 and 不仅 are nearly the same, and both go with 而且, 还 and 也.'),
  })),
  rv_s79c_read: room(readTo({
    who: 'sandy', name: V('Lời ghi của người đọc', 'The reader’s remarks'), label: GO, button: HERE, words: ['既', '不光', '不仅'], row: PAIRS, next: 'rv_s79c_hear2',
    say: V('Người đọc ghi ba lời nhận xét. Đọc từng lời: nó nói về hình nào?', 'The reader left three remarks. Read each one: which picture is it about?'),
    after: V('Cả ba lời đều nói hai điều một lúc!', 'All three say two things at once!'),
    notices: [
      { line: 'rv_s79_buguang', words: ['不光'], need: 'buguang', meant: LINE_C.buguang, said: V('Đúng: cả làng quý ông! Lời tiếp theo.', 'Right: the whole village likes him! Next remark.') },
      { line: 'rv_s79_ji', words: ['既'], need: 'ji', meant: LINE_C.ji, said: V('Đúng: rẻ mà ngon! Còn một lời.', 'Right: cheap and good! One left.') },
      { line: 'rv_s79_bujin', words: ['不仅'], need: 'bujin', meant: LINE_C.bujin, said: V('', '') },
    ],
  })),
  rv_s79c_hear2: room(heard(RUI, hearFour({
    row: PAIRS, calls: PAIRS_CALLS, next: 'rv_s79c_say', name: () => RUI, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Tiểu Thụy đọc to ba nhận xét. Nghe rồi tới đúng hình!', 'Rui reads the three remarks aloud. Listen, and go to the right picture!'),
    after: V('Máy bíp ba tiếng: hai điều, hai điều, hai điều!', 'The machine beeps three times: two things, two things, two things!'),
  }))),
  rv_s79c_say: room(counted(() => { turnC = 0; }, errands(beside(askC), {
    who: 'wukong', words: ['餐厅', '菜', '既', '便宜', '好吃', '他', '不仅', '聪明', '而且', '努力', '月', '存', '钱'], whole: true, next: 'rv_s79c_ink2',
    after: V('Ba câu, mỗi câu hai điều.', 'Three sentences, two things in each.'), rounds: ASKS_C,
  }))),
  rv_s79c_ink2: room(mend({
    who: 'tripitaka', words: ['既', '不仅', '不光', '获取'], hide: true, next: 'rv_s79c_drawer',
    get only() { return { 既: PARTS.既 }; },
    holes: [
      { hz: '既', at: 0, caption: V('vừa… lại', 'both'), line: '既' },
      { hz: '不仅', at: 1, caption: V('không những', 'not merely'), line: '不仅' },
      { hz: '不光', at: 1, caption: V('không chỉ', 'not only'), line: '不光' },
      { hz: '获取', at: 1, caption: V('lấy được', 'to get'), line: '获取' },
    ],
    say: i => [V('Viết nối từ vào sơ đồ từ trí nhớ! “VỪA… LẠI”: 既.', 'Write the joining words on the diagram from memory! “BOTH”: 既.'), V('“KHÔNG NHỮNG”: chữ cuối, 仅.', '“NOT MERELY”: the last character, 仅.'), V('“KHÔNG CHỈ”: chữ cuối, 光.', '“NOT ONLY”: the last character, 光.'), V('“LẤY ĐƯỢC”: chữ cuối, 取.', '“TO GET”: the last character, 取.')][i],
    after: V('Sơ đồ có đủ nét nối. Giờ cất bức hình cho kỹ.', 'The diagram has all its links. Now keep the drawing safe.'),
  })),
  rv_s79c_drawer: room(heard(LIBRARIAN, filling(DRAWER, ASKED, {
    label: V('Nghe rồi tìm đúng ngăn', 'Listen and find the drawer'), words: ['幅', '获取', '存'], next: 'rv_s79c_pairs', button: V('Mở ngăn này', 'Open this one'), slip: 'gbbow',
    say: V('Tủ lưu trữ có bốn ngăn. Nghe cô thủ thư dặn làm việc nào!', 'The store cupboard has four drawers. Listen for what the librarian asks!'),
    oops: V('Bát Giới kéo nhầm ngăn, giấy bay tung tóe. Nghe lại nhé.', 'Pigsy pulls the wrong drawer, and paper flies everywhere. Listen again.'), after: V('Bức hình đã được cất, tin mới đã lấy về.', 'The drawing is put away, and the news is in.'),
  }))),
  rv_s79c_pairs: room(finishing(PAIRED, {
    who: 'sandy', name: () => V('Lời ghi còn thiếu chữ', 'Remarks with gaps'), label: V('Chữ nào còn thiếu?', 'Which word is missing?'), words: ['既', '不仅', '不光'], next: 'rv_s79c_diagram', ask: V('Chọn chữ còn thiếu!', 'Choose the missing word!'), size: .95, from: .45,
    after: V('Đôi nào ra đôi nấy. Giờ vẽ sơ đồ cho đúng!', 'Each pair is paired. Now for the diagram!'),
  })),
  rv_s79c_diagram: room(diagram),
  rv_s79c_pig: room(readable(lies({
    words: ['幅', '存', '既', '不光'], next: 'rv_s79c_film',
    say: V('Bát Giới đoán mỗi hình nói gì. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy guesses what each picture says. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới bảo hắn không chỉ ăn mà còn ngủ. Không ai cãi được.', 'Pigsy says he not only eats but also sleeps. Nobody can argue.'),
    rounds: [
      { line: lineOf('rv_s79_buguang'), honest: false, words: ['不光'], no: V('Đây là một đĩa đồ ăn, đâu có ai được mọi người quý!', 'That is a dish of food, and nobody is being liked there!'), scene: () => show('mgji', 1.4, .1, .95) },
      { line: lineOf('rv_s79_fu'), honest: true, words: ['幅'], no: V('Tranh đóng khung trên tường: 一幅中国画 nói đúng!', 'A framed painting on the wall: 一幅中国画 is true!'), scene: () => show('mgfu', 1.4, .1, .95) },
      { line: lineOf('rv_s79_save'), honest: true, words: ['存'], no: V('Mỗi tháng một đồng vào ống heo: 存钱 nói đúng!', 'A coin in the box every month: 存钱 is true!'), scene: () => show('mgsave', 1.4, .1, .95) },
      { line: lineOf('rv_s79_ji'), honest: false, words: ['既'], no: V('Đây là bạn nhỏ được điểm giỏi, đâu phải món ăn vừa rẻ vừa ngon!', 'That is a child with a top mark, not a cheap and tasty dish!'), scene: () => show('mgbujin', 1.4, .1, .95) },
    ],
  }))),
  rv_s79c_film: room(halves(tell({
    who: 'villager', name: () => ELDER, line: () => 'rv_s79_board', next: 'rv_s79c_end', watch: ROOM,
    enter: () => { fresh(); show('mgboard', -2.6, -3.8, .95); show('mgdiagram', 2.6, -3.8, .95); elder(-.6, -2.6, { r: .2 }); librarian(1, -2.6, { r: -.2 }); place(4.9, .7); },
    text: () => V('Trong trí nhớ của ông bưu tá, hai bên bờ sông đấu bóng. Con số trên bảng tỉ số là chữ viết tắt: mỗi trận đấu gửi đi một lời nhắn. “比分牌上写的，其实是信。”', 'In the old postmaster’s memory, the two banks played a match. The numbers on the scoreboard were a code, and each game sent a message across. “比分牌上写的，其实是信。”'),
  }))),
  rv_s79c_end: room({
    who: 'wukong', read: true, apart: true, next: 'rv_s80a_intro', watch: () => ROOM, card: () => wonCard(MAGAZINE_C, g),
    buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('rv_s79a_intro') }],
    enter: () => { show('mgdiagram', -2.6, -3.8, .95); librarian(-.1, -2.7, { r: .1, mood: 'cheer' }); rui(1.8, -2.6, { r: -.2, mood: 'cheer' }); place(4.9, .6); tomorrow(...MAGAZINE_C); sfx.win(); later(.6, () => say(lineOf('rv_s79_was'))); },
    say: V('他们不光比赛，还在写信: họ không chỉ đấu bóng mà còn đang viết thư! Bức sơ đồ được cất kỹ. Chơi lại chặng này, hay nghỉ ở đây?', '他们不光比赛，还在写信: they were not only playing, they were writing letters! The diagram is saved. Play this stage again, or rest here?'),
  }),
};

for (const [steps, from] of [[ONE, 'rv_s79a_intro'], [TWO, 'rv_s79b_intro'], [THREE, 'rv_s79c_intro']] as const) onMeadow(steps, from, V('Câu chuyện của hai người viết', 'A story with two authors'));
