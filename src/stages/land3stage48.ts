// The guest nobody announced (design/stage-48-plan.md): Stage 48, a New Year party that has introduced everybody but its quietest guest.
// Chapter 48A sends gifts to the right table by its holiday sign. Chapter 48B matches arrivals to their doors, forwards and backwards, and finds
// the guest whose name sounds like a celebrity's. Chapter 48C tells two things at once from one thing after the other, on a puppet stage.
import { sfx } from '../audio';
import { lineOf } from '../content/content';
import type { Both } from '../game/types';
import { PARTS, wonCard } from '../play/cards';
import { byEar, type Heard } from '../play/craft';
import { mend } from '../play/mend';
import { order as errands, type Errand } from '../play/order';
import { V, g, q, to, type Step } from '../play/play';
import { clearCloth, spread, type Guest, type Thing } from '../world/picnic';
import { craft, fresh, gaps, impostor, lies, poof, show, teach } from './feast';
import { counted, one, readTo, told } from './journey';
import { at, beside, readable } from './lost';
import { hour, later, onMeadow, place, put, tell, tomorrow } from './picnic';
import { both, halves } from './school';
import { ROOM, hears, shine, thing } from './shop';
import { FOUR, hearFour, type Call, type Row } from './stop';

/** The new words of the three chapters (20 HSK 3 entries). */
export const PARTY_A = ['新年', '过节', '节日', '晚会', '礼物', '开心', '游戏'];
export const PARTY_B = ['机会', '名人', '有名', '游客', '外地', '国家', '世界'];
export const PARTY_C = ['留学', '留学生', '感兴趣', '兴趣', '特别', '一边'];

const STUDENT = V('Tiểu Văn', 'Xiaowen'), HOST = V('Loa dạ hội', 'The party speaker'), VOICE = V('Một vị khách', 'A guest');
const X4 = [-4.2, -1.4, 1.4, 4.2] as const, PLACES = ['one', 'two', 'three', 'four'] as const;
type Place = typeof PLACES[number];

/** At the party, in the evening. */
const gala = (s: Step): Step => { const { enter } = s; return at('gala')(Object.assign(s, { enter: () => { hour(.42); enter?.(); } })); };
const student = (x: number, z: number, more: Partial<Guest> = {}): void => put('visitor', x, z, more);
const an = (x: number, z: number, more: Partial<Guest> = {}): void => put('an', x, z, more);
const pig = (x: number, z: number, more: Partial<Guest> = {}): void => put('pigsy', x, z, more);
/** Shows one thing alone while a character is taught. */
const alone = (what: Thing, size = 1.1) => (): void => { clearCloth(); show(what, 0, -2, size); shine(); };
/** The same four things, standing in another order. */
const moved = (row: Row, ids: string[]): Row => Object.fromEntries(ids.map((id, i) => [id, { ...row[id], x: X4[i] }]));
/** What stands beside a request, and what comes of it: right makes the student glad, wrong sends in Pigsy. */
const acts = (turn: { n: number }, good: readonly Thing[], bad: readonly Thing[]) => (_: string[], right: boolean): void => {
  clearCloth(); if (right) student(-1.5, .3, { r: .4, mood: 'cheer' }); else pig(-1.4, .3, { r: .3, mood: 'angry' });
  show((right ? good : bad)[turn.n], 1.4, 0, .9); poof(right); if (right) turn.n++;
};
const asking = (turn: { n: number }, things: readonly Thing[]) => (): void => { student(-3.5, .2, { r: .4, mood: turn.n === 1 ? '' : 'wave' }); show(things[Math.min(turn.n, things.length - 1)], 3.6, -.3, .75); };
/** The three who are at every beginning and end. */
const crowd = (what: Thing, size: number, moods: [Guest['mood'], Guest['mood'], Guest['mood']] = ['', '', '']): void => { show(what, -1.75, -3.3, size); student(.2, -2.6, { r: -.2, mood: moods[0] }); an(1.3, -2.4, { r: -.2, mood: moods[1] }); pig(2.5, -2.6, { r: -.4, mood: moods[2] }); place(4.9, .7); };

/** Four signs in a row, in another order every round. lines: what is heard, the sign it means, and what a wrong place answers. show: what stands under a sign. slip: what a wrong place turns into. */
interface Sorting { words: string[]; next: string; label: Both; say: Both; after: Both; name: Both; button: (id: string) => Both; hung: string[][]; prop: (id: string) => Thing; slip?: Thing; size?: number; lines: { need: string; words: string[]; key: string; next?: Both; wrong: (got: string) => Both }[] }
const sorting = (o: Sorting): Step => {
  let n = 0; const X = (p: Place): number => X4[PLACES.indexOf(p)], lay = (): void => { clearCloth(); o.hung[n].forEach((k, i) => show(o.prop(k), X4[i], .1, o.size ?? .95)); }, there = (p: string): string => o.hung[n][PLACES.indexOf(p as Place)];
  const s = byEar(craft, {
    who: 'villager', kind: 'T10', words: o.words, from: [2.8, 4.8], folk: [], next: o.next, watch: FOUR, enter: () => { n = 0; lay(); }, calm: () => { n++; lay(); },
    spots: Object.fromEntries(PLACES.map(p => [p, { x: X(p), z: 1, y: 4.1, button: V('Chỗ này', 'This one') }])), say: o.say, after: () => o.after,
    rounds: () => o.lines.map((l, r): Heard => ({ line: hears(l.key, `${l.key}_not`), need: PLACES[o.hung[r].indexOf(l.need)], words: l.words, win: () => sfx.good(), next: l.next, wrong: id => l.wrong(o.hung[r][PLACES.indexOf(id as Place)]) })),
  });
  const { go } = s;
  s.go = () => go!().map(t => ({ ...t, button: o.button(there(t.id!)) })).map(t => t.no && o.slip ? { ...t, act: () => { t.act?.(); const now = n; lay(); spread.delete(o.prop(there(t.id!))); show(o.slip!, X(t.id as Place), .1, .95); later(2.6, () => { if (n === now && !q.done) lay(); }); } } : t);
  return readable(Object.assign(s, { label: o.label, name: () => o.name }));
};

// ---- Chapter 48A: The party game ---------------------------------------------------------------------------------------------------------------
const FEAST: Row = {
  ny: one(0, 'glny', 'Pháo hoa và tờ lịch ngày 1 tháng 1: 新年.', 'Fireworks and the first day of month 1: 新年.', .95),
  home: one(1, 'glhome', 'Cả nhà quây quần bên mâm cơm lễ: 过节.', 'A family around its festive table: 过节.', .95),
  day: one(2, 'glholiday', 'Một ngày được khoanh đỏ, có vẽ đèn lồng: 节日.', 'One day circled in red, with a lantern on it: 节日.', .95),
  party: one(3, 'glparty', 'Sân khấu có rèm, trăng và micro: 晚会.', 'A stage with curtains, a moon and a microphone: 晚会.', .95),
};
const TOLD_A = {
  ny: V('Câu này là 新年快乐: chúc mừng NĂM MỚI!', 'It says 新年快乐: happy NEW YEAR!'), home: V('Câu này là 我们回家过节: chúng mình về nhà ĂN LỄ.', 'It says 我们回家过节: we go home to CELEBRATE THE HOLIDAY.'),
  day: V('Câu này là 今天是什么节日: hôm nay là NGÀY LỄ gì?', 'It says 今天是什么节日: what HOLIDAY is it today?'), party: V('Câu này là 晚会开始了: DẠ HỘI bắt đầu rồi.', 'It says 晚会开始了: the EVENING PARTY has begun.'),
};
const FEAST_CALLS: Call[] = [
  { need: 'party', words: ['晚会'], short: 'l3s48_party', full: 'l3s48_party_not', meant: TOLD_A.party },
  { need: 'home', words: ['过节'], short: 'l3s48_home', full: 'l3s48_home_not', meant: TOLD_A.home },
  { need: 'ny', words: ['新年'], short: 'l3s48_ny', full: 'l3s48_ny_not', meant: TOLD_A.ny },
  { need: 'day', words: ['节日'], short: 'l3s48_day', full: 'l3s48_day_not', meant: TOLD_A.day },
];
const PLAY: Row = {
  game: one(0, 'glgame', 'Hai bạn đang ném vòng vào cọc: 游戏.', 'Two friends toss rings onto the pegs: 游戏.', .95),
  party: one(1, 'glparty', 'Đây là sân khấu dạ hội. Không ai nhắc tới nó.', 'This is the stage of the party. Nobody spoke of it.', .95),
  happy: one(2, 'glhappy', 'Bạn này cười tít mắt, nhảy cẫng lên: 开心.', 'Somebody laughs and jumps for joy: 开心.', .95),
  gift: one(3, 'glgift', 'Cái hộp có nơ và thẻ: 礼物.', 'A box with a bow and a tag: 礼物.', .95),
};
const PLAY_CALLS: Call[] = [
  { need: 'happy', words: ['开心'], short: 'l3s48_happy', full: 'l3s48_happy_not', meant: V('我很开心: mình rất VUI.', '我很开心: I am very HAPPY.') },
  { need: 'gift', words: ['礼物'], short: 'l3s48_gift', full: 'l3s48_gift_not', meant: V('这是给你的礼物: đây là QUÀ cho bạn.', '这是给你的礼物: this is a GIFT for you.') },
  { need: 'game', words: ['游戏'], short: 'l3s48_game', full: 'l3s48_game_not', meant: V('我们玩游戏吧: chúng mình chơi TRÒ CHƠI đi.', '我们玩游戏吧: let us play a GAME.') },
];

const turnA = { n: 0 }, GOOD_A = ['glparty', 'glgift', 'glgame'] as const, BAD_A = ['cat', 'dog', 'glchain'] as const;
const PARTY_ASKS: Errand[] = [
  { slots: [['考试', '晚会'], ['开始', '结束'], ['吗', '了']], want: ['晚会', '开始', '了'], about: ['晚会', '开始', '了'], line: lineOf('l3s48_party'), does: acts(turnA, GOOD_A, BAD_A),
    say: V('Đèn sáng rồi mà ai cũng mải ăn! Báo cho cả phòng: DẠ HỘI BẮT ĐẦU RỒI!', 'The lights are on, but everybody is busy eating! Tell the room: THE PARTY HAS BEGUN!'), said: V('Cả phòng vỗ tay! Một bé đứng nép sau rèm. Đưa bé hộp quà, nói: ĐÂY LÀ QUÀ CHO BẠN!', 'Applause! A shy child hides behind the curtain. Hand over a box, and say: THIS IS A GIFT FOR YOU!'),
    gag: got => told(got.join(''), `${{ 晚会: 'Dạ hội', 考试: 'Kỳ thi' }[got[0]]} ${{ 开始: 'bắt đầu', 结束: 'kết thúc' }[got[1]]} ${{ 了: 'rồi.', 吗: 'à?' }[got[2]]}`, got[2] === '吗' ? `Is ${{ 晚会: 'the party', 考试: 'the exam' }[got[0]]} ${{ 开始: 'beginning', 结束: 'ending' }[got[1]]}?` : `${{ 晚会: 'The party', 考试: 'The exam' }[got[0]]} has ${{ 开始: 'begun', 结束: 'ended' }[got[1]]}.`, [
      V('Khách nào cũng rút bút ra, mặt tái mét! DẠ HỘI là 晚会.', 'Every guest pulls out a pen and turns pale! The PARTY is 晚会.'), V('Cả phòng thở dài, xách áo ra về! BẮT ĐẦU là 开始.', 'Everybody sighs and picks up their coats! To BEGIN is 开始.'), V('Ai cũng nhún vai: “Không biết!” Chuyện đã xảy ra thì thêm 了.', 'Everybody shrugs: “No idea!” For something that has happened, end with 了.')], got, ['晚会', '开始', '了']) },
  { slots: [['这不是', '这是'], ['给你的', '给猫的'], ['手机', '礼物']], want: ['这是', '给你的', '礼物'], about: ['是', '你', '礼物'], line: lineOf('l3s48_gift'), does: acts(turnA, GOOD_A, BAD_A),
    say: V('Đưa hộp có nơ cho bé. Nói: ĐÂY LÀ QUÀ CHO BẠN!', 'Hand the child the box with the bow. Say: THIS IS A GIFT FOR YOU!'), said: V('Bé ôm hộp quà cười tít mắt. Giờ rủ bé chơi cùng: CHÚNG MÌNH CHƠI TRÒ CHƠI ĐI!', 'The child hugs the box and beams. Now ask for a game: LET US PLAY A GAME!'),
    gag: got => told(got.join(''), `Đây ${{ 这是: 'là', 这不是: 'không phải' }[got[0]]} ${{ 礼物: 'quà', 手机: 'điện thoại' }[got[2]]} cho ${{ 给你的: 'bạn', 给猫的: 'mèo' }[got[1]]}.`, `This is ${{ 这是: '', 这不是: 'not ' }[got[0]]}a ${{ 礼物: 'gift', 手机: 'phone' }[got[2]]} for ${{ 给你的: 'you', 给猫的: 'the cat' }[got[1]]}.`, [
      V('Bé buồn thiu, trả hộp lại. Bỏ 不 đi: ĐÂY LÀ là 这是!', 'The child sadly gives the box back. Leave out 不: THIS IS is 这是!'), V('Con mèo giật hộp, chui tọt vào trong! BẠN là 你.', 'The cat grabs the box and climbs right in! YOU is 你.'), V('Bé áp hộp vào tai: “A lô?” QUÀ là 礼物.', 'The child holds the box to one ear: “Hello?” A GIFT is 礼物.')], got, ['这是', '给你的', '礼物']) },
  { slots: [['我们', '小猫们'], ['吃', '玩'], ['手机吧', '游戏吧']], want: ['我们', '玩', '游戏吧'], about: ['我们', '玩', '游戏'], line: lineOf('l3s48_game'), does: acts(turnA, GOOD_A, BAD_A),
    say: V('Vòng và cọc đã sẵn sàng. Nói: CHÚNG MÌNH CHƠI TRÒ CHƠI ĐI!', 'The rings and pegs are ready. Say: LET US PLAY A GAME!'),
    gag: got => told(got.join(''), `${{ 我们: 'Chúng mình', 小猫们: 'Mấy chú mèo con' }[got[0]]} ${{ 玩: 'chơi', 吃: 'ăn' }[got[1]]} ${{ 游戏吧: 'trò chơi', 手机吧: 'điện thoại' }[got[2]]} đi.`, `Let ${{ 我们: 'us', 小猫们: 'the kittens' }[got[0]]} ${{ 玩: got[2] === '游戏吧' ? 'play' : 'play with', 吃: 'eat' }[got[1]]} ${{ 游戏吧: 'a game', 手机吧: 'the phone' }[got[2]]}.`, [
      V('Mèo con đeo hết vòng vào cổ rồi ngủ! CHÚNG MÌNH là 我们.', 'The kittens wear all the rings and fall asleep! US is 我们.'), V('Bát Giới nhai cái vòng, kêu rôm rốp. CHƠI là 玩.', 'Pigsy crunches a ring. To PLAY is 玩.'), V('Ai cũng cúi xuống màn hình, phòng im như tờ! TRÒ CHƠI là 游戏.', 'Every head bends over a screen, and the room goes silent! A GAME is 游戏.')], got, ['我们', '玩', '游戏吧']) },
];

const SIGN_A = { ny: { what: 'glsny', zh: '新年', vi: 'năm mới', en: 'the New Year' }, birthday: { what: 'glsbday', zh: '生日', vi: 'sinh nhật', en: 'a birthday' }, party: { what: 'glsparty', zh: '晚会', vi: 'dạ hội', en: 'the party' }, game: { what: 'glsgame', zh: '游戏', vi: 'trò chơi', en: 'the game' } } as const;
type Feast = keyof typeof SIGN_A;
const strayGift = (want: Feast) => (got: string): Both => { const a = SIGN_A[got as Feast], b = SIGN_A[want]; return V(`Bàn này ghi ${a.zh}, ${a.vi}! Hộp quà bung ra một dây xích giấy dài, kéo về tận tay người gửi. Loa nói ${b.zh}: ${b.vi.toUpperCase()}!`, `This table says ${a.zh}, ${a.en}! The box springs open, and a long paper chain leads all the way back to the sender. You heard ${b.zh}: ${b.en.toUpperCase()}!`); };

const ONE: Record<string, Step> = {
  l3s48a_intro: gala(halves(tell({
    who: 'villager', name: () => HOST, line: () => 'l3s48_ny', next: 'l3s48a_teach1', watch: ROOM,
    enter: () => { fresh(); crowd('glparcel', .85, ['wave', '', '']); },
    text: () => V('Bạn du học sinh cầm thiệp mời cô Lâm, chạy tới dạ hội năm mới. Loa vừa giới thiệu xong mọi vị khách nổi tiếng! Bạn ấy đứng cuối phòng, nói nhỏ: “Vị khách lặng lẽ nhất về mất rồi.” Bên micro còn lại một gói nhỏ, không ai biết của ai.', 'A student from abroad has brought Teacher Lin’s invitation to the New Year party. The speaker has just announced every famous guest! “The quietest one has already left,” the student says from the back. A small parcel remains beside the microphone, and nobody knows whose it is.'),
  }))),
  l3s48a_teach1: gala(teach({
    who: 'sandy', next: 'l3s48a_read',
    list: [
      { ch: '新', word: '新年', only: PARTS.新, say: V('Viết cái rìu 斤 ở bên phải: 新, MỚI. Thêm 年, năm: 新年, NĂM MỚI!', 'Write the axe 斤 on the right: 新, NEW. With 年, a year: 新年, the NEW YEAR!'), does: alone('glny') },
      { ch: '过', word: '过节', say: V('Sáu nét: 过, đi qua. Đi qua một ngày lễ cùng nhau: 过节, ĂN LỄ!', 'Six strokes: 过, to pass. To pass a festival together: 过节, to CELEBRATE!'), does: alone('glhome') },
      { ch: '节', word: '节日', say: V('Cỏ 艹 ở trên, năm nét: 节, dịp lễ. Thêm 日, ngày: 节日, NGÀY LỄ!', 'Grass 艹 on top, five strokes: 节, a festival. With 日, a day: 节日, a HOLIDAY!'), does: alone('glholiday') },
      { ch: '晚', word: '晚会', only: PARTS.晚, say: V('Mặt trời 日 ở bên trái. Viết 免: 晚, buổi tối. Gặp nhau 会 buổi tối: 晚会, DẠ HỘI!', 'The sun 日 is on the left. Write 免: 晚, evening. To meet 会 in the evening: 晚会, an EVENING PARTY!'), does: alone('glparty') },
    ],
    after: V('节日 là ngày lễ. 过节 là việc mình làm trong ngày ấy: ăn lễ!', '节日 is the holiday itself. 过节 is what you do on it: celebrate!'),
  })),
  l3s48a_read: gala(readTo({
    who: 'sandy', name: V('Thiệp mừng', 'A greeting card'), label: V('Đọc rồi tới đúng chỗ', 'Read and go there'), button: V('Đặt thiệp ở đây', 'Put the card here'), words: ['新年', '过节', '节日', '晚会'], row: FEAST, next: 'l3s48a_hear1',
    say: V('Gió thổi bay bốn tấm thiệp mừng. Đọc từng tấm rồi đặt vào đúng chỗ!', 'The wind blew four cards off the table. Read each one, and put it where it belongs!'),
    after: V('Thiệp về đúng chỗ. Loa lại kêu lên rồi!', 'The cards are back. And the speaker crackles again!'),
    notices: [
      { line: 'l3s48_day', words: ['节日'], need: 'day', meant: TOLD_A.day, said: V('Đúng ngày khoanh đỏ! Tấm tiếp theo.', 'The day in red! Next card.') },
      { line: 'l3s48_ny', words: ['新年'], need: 'ny', meant: TOLD_A.ny, said: V('Đúng ngày 1 tháng 1! Tấm tiếp theo.', 'The first of month 1! Next card.') },
      { line: 'l3s48_party', words: ['晚会'], need: 'party', meant: TOLD_A.party, said: V('Đúng sân khấu! Còn một tấm.', 'The stage! One card left.') },
      { line: 'l3s48_home', words: ['过节'], need: 'home', meant: TOLD_A.home, said: V('', '') },
    ],
  })),
  l3s48a_hear1: gala(hearFour({
    row: moved(FEAST, ['party', 'ny', 'home', 'day']), calls: FEAST_CALLS, next: 'l3s48a_ink1', name: () => HOST, stand: () => {},
    label: V('Nghe rồi tìm đúng chỗ', 'Listen and find it'), button: V('Chỗ này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Loa dạ hội rè rè đọc thông báo. Nghe rồi tới đúng chỗ!', 'The party speaker has some news. Listen, and go to the right place!'),
    after: V('Loa rè mà bạn nghe ra hết. Giờ sửa mấy tấm băng rôn nào!', 'You heard it all, crackle or no crackle. Now for the banners!'),
  })),
  l3s48a_ink1: gala(mend({
    who: 'tripitaka', words: ['新年', '过节', '节日', '晚会'], trace: true, hide: true, next: 'l3s48a_teach2',
    get only() { return { 新: PARTS.新, 晚: PARTS.晚, ...gaps({ 过: [3, 4, 5], 节: [3, 4] }) }; },
    holes: [
      { hz: '新年快乐', at: 0, caption: V('chúc mừng năm mới', 'happy New Year'), line: '新年' },
      { hz: '回家过节', at: 2, caption: V('về nhà ăn lễ', 'home for the holiday'), line: '过节' },
      { hz: '什么节日', at: 2, caption: V('ngày lễ gì', 'which holiday'), line: '节日' },
      { hz: '晚会开始', at: 0, caption: V('dạ hội bắt đầu', 'the party begins'), line: '晚会' },
    ],
    say: i => [V('Bát Giới lau tay vào băng rôn, mất cả chữ! “Chúc mừng năm mới”: thiếu 新.', 'Pigsy wiped his hands on the banners! “Happy New Year”: 新 is missing.'), V('“Về nhà ăn lễ”: thiếu 过.', '“Home for the holiday”: 过 is missing.'), V('“Ngày lễ gì”: thiếu 节.', '“Which holiday”: 节 is missing.'), V('“Dạ hội bắt đầu”: thiếu 晚.', '“The party begins”: 晚 is missing.')][i],
    after: V('Băng rôn sạch đẹp rồi. Tới lượt quà và trò chơi!', 'The banners are fine again. Now for gifts and games!'),
  })),
  l3s48a_teach2: gala(teach({
    who: 'tripitaka', next: 'l3s48a_signs',
    list: [
      { ch: '礼', word: '礼物', say: V('Năm nét: 礼, lễ phép. Món đồ 物 tặng nhau cho phải lễ: 礼物, QUÀ!', 'Five strokes: 礼, courtesy. A thing 物 you give out of courtesy: 礼物, a GIFT!'), does: alone('glgift') },
      { ch: '开', word: '开心', say: V('Bốn nét: 开, mở. Mở trái tim 心 ra: 开心, VUI VẺ!', 'Four strokes: 开, to open. Open your heart 心: 开心, HAPPY!'), does: alone('glhappy') },
      { ch: '戏', word: '游戏', say: V('又 bên trái, 戈 bên phải: 戏, trò vui. 游 là đi chơi: 游戏, TRÒ CHƠI!', '又 on the left, 戈 on the right: 戏, play. 游 is to roam: 游戏, a GAME!'), does: alone('glgame') },
    ],
    after: V('玩 là chơi. 玩游戏 là chơi trò chơi!', '玩 is to play. 玩游戏 is to play a game!'),
  })),
  l3s48a_signs: gala(impostor({
    who: 'sandy', words: ['礼物', '开心', '游戏', '新年'], next: 'l3s48a_hear2',
    say: V('Bát Giới dán nhãn giúp mấy gian hàng, và dán nhầm một cái. Cái nào?', 'Pigsy helped to label the stands, and got one wrong. Which?'),
    after: V('Nhãn đúng cả rồi. Khách khứa đang nói chuyện rôm rả!', 'All the labels are right. And the guests are chatting away!'),
    rounds: [
      { said: V('Đúng! Bạn này đang 开心. Thêm lượt nữa.', 'Right! This one is 开心. Once more.'), stands: [
        { hz: '生气', under: thing('glhappy', .95), lies: true, truth: '开心', words: ['开心'] },
        { hz: '礼物', under: thing('glgift', .95), no: V('Cái hộp có nơ: 礼物 đúng rồi.', 'A box with a bow: 礼物 is right.'), words: ['礼物'] },
        { hz: '游戏', under: thing('glgame', .95), no: V('Hai bạn ném vòng: 游戏 đúng rồi.', 'Two friends toss rings: 游戏 is right.'), words: ['游戏'] },
      ] },
      { said: V('Đúng! Ném vòng là 游戏. Lượt cuối.', 'Right! Tossing rings is a 游戏. Last one.'), stands: [
        { hz: '新年', under: thing('glny', .95), no: V('Ngày 1 tháng 1: 新年 đúng rồi.', 'The first of month 1: 新年 is right.'), words: ['新年'] },
        { hz: '礼物', under: thing('glgame', .95), lies: true, truth: '游戏', words: ['礼物', '游戏'] },
        { hz: '开心', under: thing('glhappy', .95), no: V('Nhảy cẫng lên vì vui: 开心 đúng rồi.', 'Jumping for joy: 开心 is right.'), words: ['开心'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '游戏', under: thing('glgame', .95), no: V('Hai bạn ném vòng: 游戏 đúng rồi.', 'Two friends toss rings: 游戏 is right.'), words: ['游戏'] },
        { hz: '开心', under: thing('glhappy', .95), no: V('Nhảy cẫng lên vì vui: 开心 đúng rồi.', 'Jumping for joy: 开心 is right.'), words: ['开心'] },
        { hz: '节日', under: thing('glgift', .95), lies: true, truth: '礼物', words: ['礼物', '节日'] },
      ] },
    ],
  })),
  l3s48a_hear2: gala(hearFour({
    row: PLAY, calls: PLAY_CALLS, next: 'l3s48a_say', name: () => VOICE, stand: () => {},
    label: V('Nghe rồi tìm đúng cảnh', 'Listen and find the scene'), button: V('Cảnh này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Mỗi vị khách một câu. Nghe rồi tới đúng cảnh!', 'Every guest has something to say. Listen, and go to the right scene!'),
    after: V('Bạn nghe được cả phòng! Giờ lên giúp dẫn dạ hội một tay.', 'You heard the whole room! Now lend a hand on the stage.'),
  })),
  l3s48a_say: gala(counted(() => { turnA.n = 0; }, errands(beside(asking(turnA, ['glmic', 'glgift', 'glhappy'])), {
    who: 'wukong', words: ['晚会', '开始', '了', '是', '你', '礼物', '我们', '玩', '游戏'], whole: true, next: 'l3s48a_ink2',
    after: V('Trò chơi chia quà sắp bắt đầu, mà thẻ trò chơi còn thiếu chữ!', 'The gift game is about to start, but its cards have holes in them!'), rounds: PARTY_ASKS,
  }))),
  l3s48a_ink2: gala(mend({
    who: 'tripitaka', words: ['礼物', '开心', '游戏'], hide: true, next: 'l3s48a_gifts',
    get only() { return { 物: PARTS.物, 游: PARTS.游, ...gaps({ 礼: [4], 开: [2, 3], 心: [1, 2, 3], 戏: [2, 3, 4, 5] }) }; },
    holes: [
      { hz: '你的礼物', at: [2, 3], caption: V('quà của bạn', 'your gift'), line: '礼物' },
      { hz: '我很开心', at: [2, 3], caption: V('mình rất vui', 'I am very happy'), line: '开心' },
      { hz: '玩游戏', at: [1, 2], caption: V('chơi trò chơi', 'play a game'), line: '游戏' },
    ],
    say: i => [V('Điền thẻ, từ trí nhớ! “Quà của bạn”: 礼, rồi 物.', 'Fill in the cards, from memory! “Your gift”: 礼, then 物.'), V('“Mình rất vui”: 开, rồi 心.', '“I am very happy”: 开, then 心.'), V('“Chơi trò chơi”: 游, rồi 戏.', '“Play a game”: 游, then 戏.')][i],
    after: V('Thẻ đủ chữ, trò chơi bắt đầu! Mỗi hộp quà có một bàn của nó.', 'The cards are whole, and the game begins! Every gift has a table of its own.'),
  })),
  l3s48a_gifts: gala(sorting({
    words: ['新年', '晚会', '游戏'], next: 'l3s48a_pig', name: HOST, label: V('Nghe, đọc biển, rồi đặt quà', 'Listen, read the signs, place the gift'), prop: id => SIGN_A[id as Feast].what, slip: 'glchain', button: id => { const s = SIGN_A[id as Feast]; return V(`Đặt ở bàn ${s.zh}`, `Put it on ${s.zh}`); },
    say: V('Trò chơi chia quà! Bàn nào cũng có biển tên. Nghe loa nói hộp này là quà gì, rồi đặt lên đúng bàn. Đặt nhầm là hộp bung dây xích giấy ra đó!', 'The gift game! Every table has its sign. Hear what this gift is for, and put it on the right table. A misplaced one opens into a paper chain!'),
    after: V('Hộp nào cũng tới đúng bàn. Dây xích giấy cuối cùng lại kéo về gói nhỏ bên micro, và lôi ra một tấm thẻ!', 'Every gift is on its table. The last paper chain leads back to the small parcel by the microphone, and pulls out a tag!'),
    hung: [['birthday', 'party', 'game', 'ny'], ['party', 'ny', 'birthday', 'game'], ['ny', 'game', 'party', 'birthday']],
    lines: [
      { need: 'ny', words: ['新年'], key: 'l3s48_g_ny', wrong: strayGift('ny'), next: V('Đúng bàn 新年! Mấy cái bàn đổi chỗ, nghe hộp tiếp theo!', 'The 新年 table! The tables change places. Listen for the next gift!') },
      { need: 'party', words: ['晚会'], key: 'l3s48_g_party', wrong: strayGift('party'), next: V('Đúng bàn 晚会! Còn một hộp nữa.', 'The 晚会 table! One gift left.') },
      { need: 'game', words: ['游戏'], key: 'l3s48_g_game', wrong: strayGift('game') },
    ],
  })),
  l3s48a_pig: gala(readable(lies({
    words: ['过节', '礼物', '开心', '晚会'], next: 'l3s48a_end',
    say: V('Lượt hai: đồ trong phòng đã đổi chỗ, và Bát Giới cầm loa. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: the things have changed places, and Pigsy has the speaker. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới tự tặng mình một hộp quà. Bên trong là bữa tối của Bát Giới.', 'Pigsy gives himself a gift. Inside is his own dinner.'),
    rounds: [
      { line: lineOf('l3s48_home'), honest: true, words: ['过节'], no: V('Cả nhà ngồi bên mâm cơm lễ: 我们回家过节 là đúng!', 'A family at its festive table: 我们回家过节 is true!'), scene: () => show('glhome', 1.4, .1) },
      { line: lineOf('l3s48_gift'), honest: false, words: ['礼物'], no: V('Đây là vòng và cọc của 游戏, không phải 礼物!', 'These are the rings and pegs of a 游戏, no 礼物!'), scene: () => show('glgame', 1.4, .1) },
      { line: lineOf('l3s48_happy'), honest: true, words: ['开心'], no: V('Bạn này nhảy cẫng lên cười: 我很开心 là đúng!', 'Somebody jumps for joy: 我很开心 is true!'), scene: () => show('glhappy', 1.4, .1) },
      { line: lineOf('l3s48_party'), honest: false, words: ['晚会'], no: V('Đây là một ngày khoanh đỏ trên lịch: 节日, không phải 晚会!', 'This is a day circled on the calendar: a 节日, no 晚会!'), scene: () => show('glholiday', 1.4, .1) },
    ],
  }))),
  l3s48a_end: gala({
    who: 'wukong', read: true, apart: true, next: 'l3s48b_intro', watch: () => ROOM, card: () => wonCard(PARTY_A, g),
    enter: () => { crowd('gltag', .85, ['cheer', 'cheer', '']); tomorrow(...PARTY_A); sfx.win(); },
    say: V('Trên thẻ ghi 林老师的: CỦA CÔ LÂM! Cô đã ở đây, và không ai gọi tên cô. Người duy nhất để ý là bạn du học sinh, mà cũng chưa ai giới thiệu bạn ấy! Nghỉ ở đây hay gọi bạn ấy lên?', 'The tag says 林老师的: TEACHER LIN’S! She was here, and nobody announced her. The only one who noticed is the student, whom nobody announced either! Rest here, or call the student up?'),
  }),
};

// ---- Chapter 48B: The wrong celebrity ----------------------------------------------------------------------------------------------------------
const FAME: Row = {
  tourist: one(0, 'gltourist', 'Mũ rộng vành, ba lô, bản đồ và máy ảnh: 游客.', 'A sun hat, a backpack, a map and a camera: 游客.', .95),
  chance: one(1, 'glchance', 'Tấm vé vàng vừa tầm với, nhảy lên là được: 机会.', 'A golden ticket just within reach: 机会.', .95),
  famous: one(2, 'glfamous', 'Ngọn tháp đầy sao, ai cũng tới ngắm: 有名.', 'A tower with four stars that everybody comes to see: 有名.', .95),
  celeb: one(3, 'glceleb', 'Kính đen, thảm đỏ, máy ảnh chớp liên tục: 名人.', 'Dark glasses, a red carpet and flashing cameras: 名人.', .95),
};
const TOLD_B = {
  chance: V('Câu này là 这是个好机会: đây là một CƠ HỘI tốt.', 'It says 这是个好机会: this is a good CHANCE.'), celeb: V('Câu này là 他是名人: anh ấy là NGƯỜI NỔI TIẾNG.', 'It says 他是名人: he is a CELEBRITY.'),
  famous: V('Câu này là 这个地方很有名: nơi này rất NỔI TIẾNG.', 'It says 这个地方很有名: this place is very FAMOUS.'), tourist: V('Câu này là 游客来了: DU KHÁCH tới rồi.', 'It says 游客来了: the TOURISTS are here.'),
};
const FAME_CALLS: Call[] = [
  { need: 'famous', words: ['有名'], short: 'l3s48_famous', full: 'l3s48_famous_not', meant: TOLD_B.famous },
  { need: 'tourist', words: ['游客'], short: 'l3s48_tourist', full: 'l3s48_tourist_not', meant: TOLD_B.tourist },
  { need: 'celeb', words: ['名人'], short: 'l3s48_celeb', full: 'l3s48_celeb_not', meant: TOLD_B.celeb },
  { need: 'chance', words: ['机会'], short: 'l3s48_chance', full: 'l3s48_chance_not', meant: TOLD_B.chance },
];
const LANDS: Row = {
  world: one(0, 'glworld', 'Cả quả địa cầu đang quay: 世界.', 'The whole globe, turning: 世界.', .95),
  away: one(1, 'glaway', 'Một mái nhà ở xa, một đường dài qua sông tới đây: 外地.', 'A house far off, and a long road over the river to here: 外地.', .95),
  chance: one(2, 'glchance', 'Đây là tấm vé vàng. Không ai nhắc tới nó.', 'This is the golden ticket. Nobody spoke of it.', .95),
  country: one(3, 'glcountry', 'Nhiều lá cờ và một quyển hộ chiếu: 国家.', 'Many flags and one passport: 国家.', .95),
};
const LAND_CALLS: Call[] = [
  { need: 'country', words: ['国家'], short: 'l3s48_country', full: 'l3s48_country_not', meant: V('你去过哪些国家: bạn từng đến những NƯỚC nào?', '你去过哪些国家: which COUNTRIES have you been to?') },
  { need: 'away', words: ['外地'], short: 'l3s48_away', full: 'l3s48_away_not', meant: V('他来自外地: anh ấy đến từ NƠI KHÁC.', '他来自外地: he comes from ANOTHER PLACE.') },
  { need: 'world', words: ['世界'], short: 'l3s48_world', full: 'l3s48_world_not', meant: V('世界很大: THẾ GIỚI rất rộng lớn.', '世界很大: the WORLD is big.') },
];

const turnB = { n: 0 }, GOOD_B = ['glfamous', 'glaway', 'glworld'] as const, BAD_B = ['cat', 'dog', 'apples'] as const;
const LAND_ASKS: Errand[] = [
  { slots: [['这个地方', '这只猫'], ['不', '很'], ['有名', '好吃']], want: ['这个地方', '很', '有名'], about: ['地方', '很', '有名'], line: lineOf('l3s48_famous'), does: acts(turnB, GOOD_B, BAD_B),
    say: V('Du khách hỏi vì sao ai cũng chụp ngọn tháp. Trả lời: NƠI NÀY RẤT NỔI TIẾNG!', 'The tourists wonder why everybody photographs that tower. Say: THIS PLACE IS VERY FAMOUS!'), said: V('Tách, tách, tách! Họ lại hỏi người đứng nép một góc là ai. Nói giúp: ANH ẤY ĐẾN TỪ NƠI KHÁC!', 'Click, click, click! Then they ask about somebody in the corner. Say: HE COMES FROM ANOTHER PLACE!'),
    gag: got => told(got.join(''), `${{ 这个地方: 'Nơi này', 这只猫: 'Con mèo này' }[got[0]]} ${{ 很: 'rất', 不: 'không' }[got[1]]} ${{ 有名: 'nổi tiếng', 好吃: 'ngon' }[got[2]]}.`, `${{ 这个地方: 'This place', 这只猫: 'This cat' }[got[0]]} is ${{ 很: 'very', 不: 'not' }[got[1]]} ${{ 有名: 'famous', 好吃: 'tasty' }[got[2]]}.`, [
      V('Con mèo ngồi thẳng dậy, đòi thảm đỏ! NƠI NÀY là 这个地方.', 'The cat sits up and asks for a red carpet! THIS PLACE is 这个地方.'), V('Du khách cất máy ảnh, quay về hết. RẤT là 很.', 'The tourists pack up their cameras and leave. VERY is 很.'), V('Bát Giới cắn một miếng chân tháp, gãy mất cái răng! NỔI TIẾNG là 有名.', 'Pigsy bites the foot of the tower and loses a tooth! FAMOUS is 有名.')], got, ['这个地方', '很', '有名']) },
  { slots: [['苹果', '他'], ['来自', '不去'], ['冰箱', '外地']], want: ['他', '来自', '外地'], about: ['他', '来自', '外地'], line: lineOf('l3s48_away'), does: acts(turnB, GOOD_B, BAD_B),
    say: V('Có va li, có bản đồ, chẳng quen ai. Nói: ANH ẤY ĐẾN TỪ NƠI KHÁC!', 'A suitcase, a map, and nobody to talk to. Say: HE COMES FROM ANOTHER PLACE!'), said: V('Mọi người kéo ghế mời ngồi. “Đường xa không?” Nói cho họ biết: THẾ GIỚI RẤT RỘNG LỚN!', 'They pull up a chair for him. “Was it far?” Tell them: THE WORLD IS BIG!'),
    gag: got => told(got.join(''), `${{ 他: 'Anh ấy', 苹果: 'Quả táo' }[got[0]]} ${{ 来自: 'đến từ', 不去: 'không đi tới' }[got[1]]} ${{ 外地: 'nơi khác', 冰箱: 'tủ lạnh' }[got[2]]}.`, `${{ 他: 'He', 苹果: 'The apple' }[got[0]]} ${{ 来自: 'comes from', 不去: 'does not go to' }[got[1]]} ${{ 外地: 'another place', 冰箱: 'the fridge' }[got[2]]}.`, [
      V('Ai cũng bắt tay quả táo! ANH ẤY là 他.', 'Everybody shakes hands with the apple! HE is 他.'), V('Cả phòng ngơ ngác: thế va li để làm gì? ĐẾN TỪ là 来自.', 'Everybody is puzzled: then why the suitcase? To COME FROM is 来自.'), V('Bát Giới mở tủ lạnh tìm thêm khách! NƠI KHÁC là 外地.', 'Pigsy opens the fridge to look for more guests! ANOTHER PLACE is 外地.')], got, ['他', '来自', '外地']) },
  { slots: [['世界', '房间'], ['很', '不'], ['贵', '大']], want: ['世界', '很', '大'], about: ['世界', '很', '大'], line: lineOf('l3s48_world'), does: acts(turnB, GOOD_B, BAD_B),
    say: V('Quả địa cầu quay tít. Nói: THẾ GIỚI RẤT RỘNG LỚN!', 'The globe spins round and round. Say: THE WORLD IS BIG!'),
    gag: got => told(got.join(''), `${{ 世界: 'Thế giới', 房间: 'Căn phòng' }[got[0]]} ${{ 很: 'rất', 不: 'không' }[got[1]]} ${{ 大: 'rộng lớn', 贵: 'đắt' }[got[2]]}.`, `The ${{ 世界: 'world', 房间: 'room' }[got[0]]} is ${{ 很: 'very', 不: 'not' }[got[1]]} ${{ 大: 'big', 贵: 'expensive' }[got[2]]}.`, [
      V('Mọi người quay ra đo cái phòng! THẾ GIỚI là 世界.', 'Everybody starts to measure the room! The WORLD is 世界.'), V('Quả địa cầu xẹp xuống bằng quả cam. RẤT là 很.', 'The globe shrinks to the size of an orange. VERY is 很.'), V('Bát Giới lục túi, xem đủ tiền mua cả thế giới không! RỘNG LỚN là 大.', 'Pigsy counts his coins to see if he can buy the world! BIG is 大.')], got, ['世界', '很', '大']) },
];

const DOOR_B = { away: { what: 'glbaway', zh: '外地', vi: 'nơi khác', en: 'another place' }, celeb: { what: 'glbceleb', zh: '名人', vi: 'người nổi tiếng', en: 'celebrities' }, tour: { what: 'glbtour', zh: '游客', vi: 'du khách', en: 'tourists' }, teach: { what: 'glbteach', zh: '老师', vi: 'thầy cô', en: 'teachers' } } as const;
type Arrival = keyof typeof DOOR_B;
const SPOKE: Record<Exclude<Arrival, 'teach'>, Both> = {
  tour: V('Người này nói 我是游客: tôi là DU KHÁCH!', 'This guest said 我是游客: I am a TOURIST!'),
  celeb: V('Đại Văn 大文 nói 我是名人: tôi là NGƯỜI NỔI TIẾNG!', 'Dawen 大文 said 我是名人: I am a CELEBRITY!'),
  away: V('Tiểu Văn 小文 nói 我来自外地: mình đến từ NƠI KHÁC!', 'Xiaowen 小文 said 我来自外地: I come from ANOTHER PLACE!'),
};
const wrongDoor = (want: Exclude<Arrival, 'teach'>) => (got: string): Both => {
  const d = DOOR_B[got as Arrival]; if (got === 'celeb' && want === 'away') return both(V('Nhầm sang Đại Văn rồi! Hai cái tên chỉ khác một chữ.', 'That is Dawen’s door! The two names differ by a single character.'), SPOKE.away); if (got === 'away' && want === 'celeb') return both(V('Nhầm sang Tiểu Văn rồi! Hai cái tên chỉ khác một chữ.', 'That is Xiaowen’s door! The two names differ by a single character.'), SPOKE.celeb);
  return both(V(`Cửa này ghi ${d.zh}, ${d.vi}.`, `This door says ${d.zh}, for ${d.en}.`), SPOKE[want]);
};

const TWO: Record<string, Step> = {
  l3s48b_intro: gala(halves(tell({
    who: 'villager', name: () => HOST, line: () => 'l3s48_chance', next: 'l3s48b_teach1', watch: ROOM,
    enter: () => { fresh(); crowd('glmic', .85, ['', 'cheer', '']); },
    text: () => V('Micro đang trống: cơ hội tốt cho một người chưa được giới thiệu! Bạn du học sinh tên là Tiểu Văn, 小文. Nhưng loa vừa đọc nhầm thành Đại Văn, 大文, một ngôi sao, và cả phòng ùa ra ngó cửa. Phải tìm cho đúng người!', 'The microphone is free: a good chance for somebody nobody has announced! The student is called Xiaowen, 小文. But the speaker has just read out Dawen, 大文, who is a star, and the whole room rushes to the door. Let us find the right one!'),
  }))),
  l3s48b_teach1: gala(teach({
    who: 'sandy', next: 'l3s48b_read',
    list: [
      { ch: '机', word: '机会', only: PARTS.机, say: V('Gỗ 木 ở bên trái. Viết 几: 机, dịp, cũng là 机 của 手机. Dịp được gặp 会: 机会, CƠ HỘI!', 'Wood 木 is on the left. Write 几: 机, an occasion, and the 机 of 手机. An occasion to meet 会: 机会, a CHANCE!'), does: alone('glchance') },
      { ch: '名', word: '名人', say: V('Buổi tối 夕 không thấy mặt, phải dùng miệng 口 xưng tên: 名. Người 人 có tên tuổi: 名人, NGƯỜI NỔI TIẾNG!', 'In the evening 夕 nobody sees you, so your mouth 口 says your name: 名. A person 人 with a name: 名人, a CELEBRITY!'), does: alone('glceleb') },
      { ch: '有', word: '有名', say: V('Sáu nét: 有, có. Có tên 名 ai cũng biết: 有名, NỔI TIẾNG!', 'Six strokes: 有, to have. To have a name 名 that everybody knows: 有名, FAMOUS!'), does: alone('glfamous') },
      { ch: '客', word: '游客', only: PARTS.客, say: V('Mái nhà 宀 ở trên. Viết 各 ở dưới: 客, khách. Khách đi chơi 游: 游客, DU KHÁCH!', 'A roof 宀 is on top. Write 各 below: 客, a guest. A guest who travels 游: 游客, a TOURIST!'), does: alone('gltourist') },
    ],
    after: V('名人 là NGƯỜI nổi tiếng. 有名 là NỔI TIẾNG: người, nơi chốn, món ăn đều được!', '名人 is a famous PERSON. 有名 is just FAMOUS: a person, a place or a dish!'),
  })),
  l3s48b_read: gala(readTo({
    who: 'sandy', name: V('Tin trên bảng', 'News on the board'), label: V('Đọc rồi tới đúng chỗ', 'Read and go there'), button: V('Tin này ở đây', 'It fits here'), words: ['机会', '名人', '有名', '游客'], row: FAME, next: 'l3s48b_hear1',
    say: V('Bảng tin ngoài sảnh có bốn dòng, mỗi dòng nói về một chỗ. Đọc rồi tới đúng chỗ!', 'The board in the hall has four lines, each about one of these. Read, and go to the right place!'),
    after: V('Bốn tin, bốn chỗ. Khách sắp vào rồi!', 'Four lines, four places. And here come the guests!'),
    notices: [
      { line: 'l3s48_celeb', words: ['名人'], need: 'celeb', meant: TOLD_B.celeb, said: V('Đúng ngôi sao đeo kính đen! Dòng tiếp theo.', 'The star in dark glasses! Next line.') },
      { line: 'l3s48_chance', words: ['机会'], need: 'chance', meant: TOLD_B.chance, said: V('Đúng tấm vé vàng! Dòng tiếp theo.', 'The golden ticket! Next line.') },
      { line: 'l3s48_tourist', words: ['游客'], need: 'tourist', meant: TOLD_B.tourist, said: V('Đúng vị khách đội mũ! Còn một dòng.', 'The guest with the sun hat! One line left.') },
      { line: 'l3s48_famous', words: ['有名'], need: 'famous', meant: TOLD_B.famous, said: V('', '') },
    ],
  })),
  l3s48b_hear1: gala(hearFour({
    row: moved(FAME, ['famous', 'celeb', 'tourist', 'chance']), calls: FAME_CALLS, next: 'l3s48b_ink1', name: () => HOST, stand: () => {},
    label: V('Nghe rồi tìm đúng chỗ', 'Listen and find it'), button: V('Chỗ này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Loa đọc tin thật nhanh. Nghe kỹ: 名人 hay 有名? Rồi tới đúng chỗ!', 'The speaker reads the news in a hurry. Listen well: 名人, or 有名? Then go there!'),
    after: V('Bạn phân biệt được hết! Giờ viết lại tấm bảng đón khách.', 'You told them all apart! Now for the welcome boards.'),
  })),
  l3s48b_ink1: gala(mend({
    who: 'tripitaka', words: ['机会', '名人', '有名', '游客'], trace: true, hide: true, next: 'l3s48b_teach2',
    get only() { return { 机: PARTS.机, 客: PARTS.客, ...gaps({ 名: [3, 4, 5], 有: [2, 3, 4, 5] }) }; },
    holes: [
      { hz: '好机会', at: 1, caption: V('cơ hội tốt', 'a good chance'), line: '机会' },
      { hz: '他是名人', at: 2, caption: V('anh ấy là người nổi tiếng', 'he is a celebrity'), line: '名人' },
      { hz: '很有名', at: 1, caption: V('rất nổi tiếng', 'very famous'), line: '有名' },
      { hz: '游客来了', at: 1, caption: V('du khách tới rồi', 'the tourists are here'), line: '游客' },
    ],
    say: i => [V('Đám đông chen nhau quẹt mất chữ trên bảng! “Cơ hội tốt”: thiếu 机.', 'The crowd rubbed out the boards! “A good chance”: 机 is missing.'), V('“Anh ấy là người nổi tiếng”: thiếu 名.', '“He is a celebrity”: 名 is missing.'), V('“Rất nổi tiếng”: thiếu 有.', '“Very famous”: 有 is missing.'), V('“Du khách tới rồi”: thiếu 客.', '“The tourists are here”: 客 is missing.')][i],
    after: V('Bảng đón khách xong rồi. Mà khách này từ đâu tới nhỉ?', 'The boards are ready. But where do all these guests come from?'),
  })),
  l3s48b_teach2: gala(teach({
    who: 'tripitaka', next: 'l3s48b_signs',
    list: [
      { ch: '外', word: '外地', say: V('Năm nét: 外, bên ngoài. Vùng đất 地 bên ngoài: 外地, NƠI KHÁC!', 'Five strokes: 外, outside. Land 地 outside: 外地, ANOTHER PLACE!'), does: alone('glaway') },
      { ch: '国', word: '国家', only: PARTS.国, say: V('Bức tường 囗 bao quanh. Viết viên ngọc 玉 ở trong: 国, nước. Nước là nhà 家: 国家, ĐẤT NƯỚC!', 'A wall 囗 goes all around. Write the jade 玉 inside: 国, a state. A state that is a home 家: 国家, a COUNTRY!'), does: alone('glcountry') },
      { ch: '界', word: '世界', only: PARTS.界, say: V('Ruộng 田 ở trên. Viết 介 ở dưới: 界, ranh giới. Mọi đời 世, mọi ranh giới: 世界, THẾ GIỚI!', 'A field 田 is on top. Write 介 below: 界, a border. All ages 世 and all borders: 世界, the WORLD!'), does: alone('glworld') },
    ],
    after: V('外国 là nước ngoài. 外地 chỉ là nơi khác, cùng một nước cũng được!', '外国 is a foreign country. 外地 is just another place, even in the same country!'),
  })),
  l3s48b_signs: gala(impostor({
    who: 'sandy', words: ['外地', '国家', '世界', '名人'], next: 'l3s48b_hear2',
    say: V('Quầy vé treo ba tấm biển, và Bát Giới treo nhầm một tấm. Tấm nào?', 'Three signs hang at the ticket booth, and Pigsy got one wrong. Which?'),
    after: V('Biển đúng cả rồi. Khách đang kể chuyện đi xa!', 'All the signs are right. And the guests tell of their travels!'),
    rounds: [
      { said: V('Đúng! Quả địa cầu là 世界. Thêm lượt nữa.', 'Right! The globe is the 世界. Once more.'), stands: [
        { hz: '外地', under: thing('glaway', .95), no: V('Con đường dài từ xa tới: 外地 đúng rồi.', 'A long road from far away: 外地 is right.'), words: ['外地'] },
        { hz: '月亮', under: thing('glworld', .95), lies: true, truth: '世界', words: ['世界'] },
        { hz: '国家', under: thing('glcountry', .95), no: V('Nhiều lá cờ, một hộ chiếu: 国家 đúng rồi.', 'Many flags, one passport: 国家 is right.'), words: ['国家'] },
      ] },
      { said: V('Đúng! Những lá cờ này là 国家. Lượt cuối.', 'Right! These flags are 国家. Last one.'), stands: [
        { hz: '世界', under: thing('glworld', .95), no: V('Cả quả địa cầu: 世界 đúng rồi.', 'The whole globe: 世界 is right.'), words: ['世界'] },
        { hz: '名人', under: thing('glceleb', .95), no: V('Kính đen, thảm đỏ: 名人 đúng rồi.', 'Dark glasses, a red carpet: 名人 is right.'), words: ['名人'] },
        { hz: '机会', under: thing('glcountry', .95), lies: true, truth: '国家', words: ['国家', '机会'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '国家', under: thing('glcountry', .95), no: V('Nhiều lá cờ, một hộ chiếu: 国家 đúng rồi.', 'Many flags, one passport: 国家 is right.'), words: ['国家'] },
        { hz: '名人', under: thing('glaway', .95), lies: true, truth: '外地', words: ['外地', '名人'] },
        { hz: '世界', under: thing('glworld', .95), no: V('Cả quả địa cầu: 世界 đúng rồi.', 'The whole globe: 世界 is right.'), words: ['世界'] },
      ] },
    ],
  })),
  l3s48b_hear2: gala(hearFour({
    row: LANDS, calls: LAND_CALLS, next: 'l3s48b_say', name: () => VOICE, stand: () => {},
    label: V('Nghe rồi tìm đúng cảnh', 'Listen and find the scene'), button: V('Cảnh này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Khách nói chuyện bên quầy vé. Nghe rồi tới đúng cảnh!', 'The guests chat by the ticket booth. Listen, and go to the right scene!'),
    after: V('Nơi khác, đất nước, thế giới: nghe ra hết!', 'Another place, a country, the world: you heard them all!'),
  })),
  l3s48b_say: gala(counted(() => { turnB.n = 0; }, errands(beside(asking(turnB, ['gltourist', 'glmic', 'glcountry'])), {
    who: 'wukong', words: ['地方', '很', '有名', '他', '来自', '外地', '世界', '大'], whole: true, next: 'l3s48b_ink2',
    after: V('Du khách gật gù. Quầy vé nhờ bạn ghi sổ khách tới.', 'The tourists nod. The booth asks you to keep the guest book.'), rounds: LAND_ASKS,
  }))),
  l3s48b_ink2: gala(mend({
    who: 'tripitaka', words: ['外地', '国家', '世界'], hide: true, next: 'l3s48b_board',
    get only() { return { 国: PARTS.国, 界: PARTS.界, 家: PARTS.家, ...gaps({ 外: [3, 4], 地: [3, 4, 5], 世: [3, 4] }) }; },
    holes: [
      { hz: '来自外地', at: [2, 3], caption: V('đến từ nơi khác', 'from another place'), line: '外地' },
      { hz: '哪些国家', at: [2, 3], caption: V('những nước nào', 'which countries'), line: '国家' },
      { hz: '世界很大', at: [0, 1], caption: V('thế giới rất rộng lớn', 'the world is big'), line: '世界' },
    ],
    say: i => [V('Ghi sổ khách, từ trí nhớ! “Đến từ nơi khác”: 外, rồi 地.', 'Fill in the guest book, from memory! “From another place”: 外, then 地.'), V('“Những nước nào”: 国, rồi 家.', '“Which countries”: 国, then 家.'), V('“Thế giới rất rộng lớn”: 世, rồi 界.', '“The world is big”: 世, then 界.')][i],
    after: V('Sổ xong rồi! Giờ khách tự giới thiệu, bạn mở đúng cửa cho họ.', 'The book is done! Now the guests introduce themselves, and you open the right door.'),
  })),
  l3s48b_board: gala(sorting({
    words: ['游客', '名人', '外地'], next: 'l3s48b_pig', name: VOICE, label: V('Nghe giới thiệu, rồi mở đúng cửa', 'Hear who it is, open the right door'), prop: id => DOOR_B[id as Arrival].what, button: id => { const d = DOOR_B[id as Arrival]; return V(`Mở cửa ${d.zh}`, `Open ${d.zh}`); },
    say: V('Ba vị khách lần lượt tự giới thiệu, rồi băng quay NGƯỢC lại từ cuối về đầu! Nghe từng người và mở đúng cửa. Coi chừng: 大文 và 小文 nghe rất giống nhau!', 'Three guests introduce themselves, and then the tape runs BACKWARDS, from last to first! Listen, and open the right door. Careful: 大文 and 小文 sound much alike!'),
    after: V('Xuôi hay ngược, bạn vẫn tìm ra 小文, người đến từ nơi khác. Đại Văn cười xòa, nhường micro!', 'Forwards or backwards, you found 小文, who comes from another place. Dawen laughs, and hands over the microphone!'),
    hung: [['celeb', 'tour', 'teach', 'away'], ['away', 'teach', 'celeb', 'tour'], ['tour', 'away', 'celeb', 'teach'], ['teach', 'celeb', 'away', 'tour'], ['away', 'celeb', 'tour', 'teach']],
    lines: [
      { need: 'tour', words: ['游客'], key: 'l3s48_b_tour', wrong: wrongDoor('tour'), next: V('Đúng là du khách! Người thứ hai.', 'A tourist it is! Number two.') },
      { need: 'celeb', words: ['名人'], key: 'l3s48_b_celeb', wrong: wrongDoor('celeb'), next: V('Đại Văn, ngôi sao đây rồi! Người thứ ba.', 'Dawen, the star! Number three.') },
      { need: 'away', words: ['外地'], key: 'l3s48_b_away', wrong: wrongDoor('away'), next: V('Tiểu Văn đây rồi! Giờ băng quay NGƯỢC lại: ai nói ngay trước Tiểu Văn?', 'Xiaowen at last! Now the tape runs BACKWARDS: who spoke just before Xiaowen?') },
      { need: 'celeb', words: ['名人'], key: 'l3s48_b_celeb', wrong: wrongDoor('celeb'), next: V('Đúng rồi! Lùi thêm một người nữa.', 'Right! One more step back.') },
      { need: 'tour', words: ['游客'], key: 'l3s48_b_tour', wrong: wrongDoor('tour') },
    ],
  })),
  l3s48b_pig: gala(readable(lies({
    words: ['国家', '有名', '外地', '名人'], next: 'l3s48b_end',
    say: V('Lượt hai: đồ trong sảnh đã đổi chỗ, và Bát Giới làm hướng dẫn viên. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: the things have changed places, and Pigsy plays the guide. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới xin chữ ký của chính mình, rồi ăn luôn tờ giấy.', 'Pigsy asks himself for an autograph, and eats the paper.'),
    rounds: [
      { line: lineOf('l3s48_country'), honest: false, words: ['国家'], no: V('Đây là tấm vé vàng, một 机会, không có 国家 nào!', 'This is the golden ticket, a 机会. There is no 国家 here!'), scene: () => show('glchance', 1.4, .1) },
      { line: lineOf('l3s48_famous'), honest: true, words: ['有名'], no: V('Ngọn tháp đầy sao, ai cũng tới ngắm: 这个地方很有名 là đúng!', 'A tower with stars that everybody comes to see: 这个地方很有名 is true!'), scene: () => show('glfamous', 1.4, .1) },
      { line: lineOf('l3s48_away'), honest: true, words: ['外地'], no: V('Một đường dài từ xa tới: 他来自外地 là đúng!', 'A long road from far away: 他来自外地 is true!'), scene: () => show('glaway', 1.4, .1) },
      { line: lineOf('l3s48_celeb'), honest: false, words: ['名人'], no: V('Đây là quả địa cầu: 世界, không phải 名人!', 'This is the globe: the 世界, no 名人!'), scene: () => show('glworld', 1.4, .1) },
    ],
  }))),
  l3s48b_end: gala({
    who: 'wukong', read: true, apart: true, next: 'l3s48c_intro', watch: () => ROOM, card: () => wonCard(PARTY_B, g),
    enter: () => { show('glmic', -1.3, -3.4, .85); student(-1.3, -2.4, { r: .15, mood: 'cheer' }); an(.9, -2.4, { r: -.2, mood: 'cheer' }); pig(2.3, -2.6, { r: -.3, mood: 'cheer' }); place(4.9, .7); tomorrow(...PARTY_B); sfx.win(); },
    say: V('Tiểu Văn đứng trước micro, tay ôm gói nhỏ của cô Lâm. Lần đầu tiên tối nay, cả phòng im lặng lắng nghe! Nghỉ ở đây hay nghe bạn ấy kể chuyện?', 'Xiaowen stands at the microphone with Teacher Lin’s parcel. For the first time tonight, the whole room listens! Rest here, or hear the story now?'),
  }),
};

// ---- Chapter 48C: Two things at once -----------------------------------------------------------------------------------------------------------
const ABROAD: Row = {
  into: one(0, 'glinto', 'Đeo tai nghe, trái tim bay lên cùng nốt nhạc: 感兴趣.', 'Headphones, a heart and a cloud of notes: 感兴趣.', .95),
  student: one(1, 'glstudent', 'Ba lô, sách vở và tấm thẻ học sinh: 留学生.', 'A backpack, books and a student card: 留学生.', .95),
  gift: one(2, 'glgift', 'Đây là hộp quà. Không ai nhắc tới nó.', 'This is a gift. Nobody spoke of it.', .95),
  abroad: one(3, 'glabroad', 'Máy bay bay qua biển tới một ngôi trường: 留学.', 'A plane crosses the sea to a school: 留学.', .95),
};
const TOLD_C = {
  abroad: V('Câu này là 我想出国留学: mình muốn đi DU HỌC.', 'It says 我想出国留学: I want to STUDY ABROAD.'), student: V('Câu này là 她是留学生: cô ấy là DU HỌC SINH.', 'It says 她是留学生: she is an INTERNATIONAL STUDENT.'),
  into: V('Câu này là 我对音乐感兴趣: mình CÓ HỨNG THÚ với âm nhạc.', 'It says 我对音乐感兴趣: I AM INTERESTED in music.'),
};
const ABROAD_CALLS: Call[] = [
  { need: 'student', words: ['留学生'], short: 'l3s48_student', full: 'l3s48_student_not', meant: TOLD_C.student },
  { need: 'into', words: ['感兴趣'], short: 'l3s48_into', full: 'l3s48_into_not', meant: TOLD_C.into },
  { need: 'abroad', words: ['留学'], short: 'l3s48_abroad', full: 'l3s48_abroad_not', meant: TOLD_C.abroad },
];
const HOBBY: Row = {
  student: one(0, 'glstudent', 'Đây là bạn 留学生. Không ai nhắc tới bạn ấy.', 'This is the 留学生. Nobody spoke of her.', .95),
  hobby: one(1, 'glhobby', 'Bóng, màu vẽ, sách, đàn và một dấu hỏi: 兴趣.', 'A ball, paints, books, a guitar and a question mark: 兴趣.', .95),
  both: one(2, 'glboth', 'Con rối bước đi, miệng vẫn hát: 一边走一边唱歌.', 'The puppet walks and keeps singing: 一边走一边唱歌.', .95),
  hot: one(3, 'glhot', 'Nhiệt kế vỡ tung, mồ hôi nhễ nhại: 特别热.', 'The thermometer bursts, and somebody is dripping: 特别热.', .95),
};
const HOBBY_CALLS: Call[] = [
  { need: 'hot', words: ['特别'], short: 'l3s48_hot', full: 'l3s48_hot_not', meant: V('今天特别热: hôm nay ĐẶC BIỆT nóng.', '今天特别热: it is ESPECIALLY hot today.') },
  { need: 'both', words: ['一边'], short: 'l3s48_both', full: 'l3s48_both_not', meant: V('她一边走一边唱歌: cô ấy VỪA đi VỪA hát.', '她一边走一边唱歌: she walks and sings AT THE SAME TIME.') },
  { need: 'hobby', words: ['兴趣'], short: 'l3s48_hobby', full: 'l3s48_hobby_not', meant: V('你有什么兴趣: bạn có SỞ THÍCH gì?', '你有什么兴趣: what are your INTERESTS?') },
];

const turnC = { n: 0 }, GOOD_C = ['glabroad', 'glinto', 'glhot'] as const, BAD_C = ['cat', 'dog', 'glgift'] as const;
const STORY_ASKS: Errand[] = [
  { slots: [['小猫', '我'], ['想', '不想'], ['在家睡觉', '出国留学']], want: ['我', '想', '出国留学'], about: ['我', '想', '留学'], line: lineOf('l3s48_abroad'), does: acts(turnC, GOOD_C, BAD_C),
    say: V('Tiểu Văn run quá, quên lời! Nhắc giúp bạn ấy: MÌNH MUỐN ĐI DU HỌC!', 'Xiaowen is so nervous that the words are gone! Whisper: I WANT TO STUDY ABROAD!'), said: V('Cả phòng ồ lên! Có người hỏi bạn ấy thích gì. Nhắc: MÌNH CÓ HỨNG THÚ VỚI ÂM NHẠC!', 'The room is impressed! Somebody asks about hobbies. Whisper: I AM INTERESTED IN MUSIC!'),
    gag: got => told(got.join(''), `${{ 我: 'Mình', 小猫: 'Mèo con' }[got[0]]} ${{ 想: 'muốn', 不想: 'không muốn' }[got[1]]} ${{ 出国留学: 'đi du học', 在家睡觉: 'ở nhà ngủ' }[got[2]]}.`, `${{ 我: 'I', 小猫: 'The kitten' }[got[0]]} ${{ 我: got[1] === '想' ? 'want' : 'do not want', 小猫: got[1] === '想' ? 'wants' : 'does not want' }[got[0]]} to ${{ 出国留学: 'study abroad', 在家睡觉: 'stay at home and sleep' }[got[2]]}.`, [
      V('Mèo con đội mũ cử nhân, xếp va li! MÌNH là 我.', 'The kitten puts on a graduation cap and packs a suitcase! I is 我.'), V('Máy bay ngoài cửa sổ quay đầu bay về! MUỐN là 想, bỏ 不 đi.', 'The plane outside the window turns around! To WANT is 想, without 不.'), V('Cả phòng ngáp dài, Bát Giới ngáy luôn! DU HỌC là 留学.', 'The whole room yawns, and Pigsy starts to snore! To STUDY ABROAD is 留学.')], got, ['我', '想', '出国留学']) },
  { slots: [['我', '狗'], ['对米饭', '对音乐'], ['生气', '感兴趣']], want: ['我', '对音乐', '感兴趣'], about: ['我', '音乐', '感兴趣'], line: lineOf('l3s48_into'), does: acts(turnC, GOOD_C, BAD_C),
    say: V('Bạn ấy gõ nhịp chân theo tiếng nhạc. Nhắc: MÌNH CÓ HỨNG THÚ VỚI ÂM NHẠC!', 'Xiaowen’s foot taps along with the band. Whisper: I AM INTERESTED IN MUSIC!'), said: V('Ban nhạc chơi to hơn, ai cũng nhảy, mồ hôi như tắm! Nói: HÔM NAY ĐẶC BIỆT NÓNG!', 'The band plays louder, everybody dances, and the room is boiling! Say: IT IS ESPECIALLY HOT TODAY!'),
    gag: got => told(got.join(''), `${{ 我: 'Mình', 狗: 'Con chó' }[got[0]]} ${{ 感兴趣: 'có hứng thú với', 生气: 'giận' }[got[2]]} ${{ 对音乐: 'âm nhạc', 对米饭: 'cơm' }[got[1]]}.`, `${{ 我: 'I am', 狗: 'The dog is' }[got[0]]} ${{ 感兴趣: 'interested in', 生气: 'angry with' }[got[2]]} ${{ 对音乐: 'music', 对米饭: 'rice' }[got[1]]}.`, [
      V('Con chó tru lên một bài dài lê thê! MÌNH là 我.', 'The dog howls a very long song! I is 我.'), V('Bát Giới bê nồi cơm lên làm trống! ÂM NHẠC là 音乐.', 'Pigsy carries in the rice pot and plays it as a drum! MUSIC is 音乐.'), V('Cây đàn sợ quá trốn dưới gầm bàn! CÓ HỨNG THÚ là 感兴趣.', 'The guitar is so scared that it hides under a table! To BE INTERESTED is 感兴趣.')], got, ['我', '对音乐', '感兴趣']) },
  { slots: [['昨天', '今天'], ['特别', '不'], ['冷', '热']], want: ['今天', '特别', '热'], about: ['今天', '特别', '热'], line: lineOf('l3s48_hot'), does: acts(turnC, GOOD_C, BAD_C),
    say: V('Nhiệt kế trên tường vỡ tung. Nói: HÔM NAY ĐẶC BIỆT NÓNG!', 'The thermometer on the wall has burst. Say: IT IS ESPECIALLY HOT TODAY!'),
    gag: got => told(got.join(''), `Hôm ${{ 今天: 'nay', 昨天: 'qua' }[got[0]]} ${{ 特别: 'đặc biệt', 不: 'không' }[got[1]]} ${{ 热: 'nóng', 冷: 'lạnh' }[got[2]]}.`, `It ${{ 今天: 'is', 昨天: 'was' }[got[0]]} ${{ 特别: 'especially', 不: 'not' }[got[1]]} ${{ 热: 'hot', 冷: 'cold' }[got[2]]} ${{ 今天: 'today', 昨天: 'yesterday' }[got[0]]}.`, [
      V('Mọi người lật lịch, quên mất cái quạt. HÔM NAY là 今天.', 'Everybody looks at the calendar and forgets the fan. TODAY is 今天.'), V('Quạt tắt phụt, ai cũng chảy ra như kem! ĐẶC BIỆT là 特别.', 'Off goes the fan, and everybody melts like ice cream! ESPECIALLY is 特别.'), V('Bát Giới mang ra năm cái áo bông! NÓNG là 热.', 'Pigsy hands out five winter coats! HOT is 热.')], got, ['今天', '特别', '热']) },
];

const PUPPET = {
  both: { what: 'glpboth', is: V('Con rối này VỪA đi VỪA vẫy tay, hai việc cùng lúc.', 'This puppet walks AND waves, both at once.'), button: V('Đi và vẫy', 'Walks and waves') },
  then: { what: 'glpthen', is: V('Con rối này đi xong, dừng lại, RỒI mới vẫy tay.', 'This puppet walks, stops, and only THEN waves.'), button: V('Đi rồi vẫy', 'Walks, then waves') },
  walk: { what: 'glpwalk', is: V('Con rối này chỉ đi, không vẫy tay.', 'This puppet only walks. It never waves.'), button: V('Chỉ đi', 'Only walks') },
  wave: { what: 'glpwave', is: V('Con rối này đứng yên, chỉ vẫy tay.', 'This puppet stands still. It only waves.'), button: V('Chỉ vẫy', 'Only waves') },
  sing: { what: 'glpsing', is: V('Con rối này VỪA đi VỪA hát, nốt nhạc bay theo từng bước.', 'This puppet walks AND sings, with notes at every step.'), button: V('Đi và hát', 'Walks and sings') },
  song: { what: 'glpsong', is: V('Con rối này đi xong, dừng lại, RỒI mới hát.', 'This puppet walks, stops, and only THEN sings.'), button: V('Đi rồi hát', 'Walks, then sings') },
} as const;
type Puppet = keyof typeof PUPPET;
const pulled = (meant: Both) => (got: string): Both => both(PUPPET[got as Puppet].is, meant);

const THREE: Record<string, Step> = {
  l3s48c_intro: gala(halves(tell({
    who: 'villager', name: () => STUDENT, line: () => 'l3s48_into', next: 'l3s48c_teach1', watch: ROOM,
    enter: () => { fresh(); crowd('glinto', .85, ['wave', '', '']); },
    text: () => V('“Mình tới đây học, chưa quen ai,” Tiểu Văn kể vào micro. “Tối nay có một cô ngồi cạnh mình ở cuối phòng. Cô hỏi mình thích gì, mình nói thích âm nhạc. Cô bảo: thế thì lên sân khấu đi! Rồi cô về mất, bỏ quên cả gói đồ.”', '“I came here to study, and I knew nobody,” Xiaowen says into the microphone. “Tonight a lady sat beside me at the back. She asked what I like, and I said music. Then go up on that stage, she told me! And she left, and forgot her parcel.”'),
  }))),
  l3s48c_teach1: gala(teach({
    who: 'sandy', next: 'l3s48c_read',
    list: [
      { ch: '留', word: '留学', only: PARTS.留, say: V('Viết ruộng 田 ở dưới: 留, ở lại. Ở lại nước khác mà học 学: 留学, DU HỌC!', 'Write the field 田 below: 留, to stay. To stay in another country and study 学: 留学, to STUDY ABROAD!'), does: alone('glabroad') },
      { ch: '生', word: '留学生', say: V('Năm nét: 生, như trong 学生. Người đi 留学: 留学生, DU HỌC SINH!', 'Five strokes: 生, as in 学生. Somebody who goes 留学: 留学生, an INTERNATIONAL STUDENT!'), does: alone('glstudent') },
      { ch: '感', word: '感兴趣', only: PARTS.感, say: V('Viết trái tim 心 ở dưới: 感, cảm thấy. Trong lòng thấy thích: 感兴趣, CÓ HỨNG THÚ!', 'Write the heart 心 below: 感, to feel. To feel drawn to something: 感兴趣, to BE INTERESTED!'), does: alone('glinto') },
      { ch: '趣', word: '感兴趣', only: PARTS.趣, say: V('Chân chạy 走 ở bên trái. Viết 取, lấy: chạy theo điều mình thích, 趣!', 'Running feet 走 are on the left. Write 取, to take: you run after what you like, 趣!'), does: alone('glinto') },
    ],
    after: V('Nói thích gì thì thêm 对 ở trước: 对音乐感兴趣, có hứng thú VỚI âm nhạc!', 'What you like comes after 对: 对音乐感兴趣, interested IN music!'),
  })),
  l3s48c_read: gala(readTo({
    who: 'sandy', name: V('Giấy nhắc lời', 'A cue card'), label: V('Đọc rồi tới đúng chỗ', 'Read and go there'), button: V('Đúng cảnh này', 'This scene'), words: ['留学', '留学生', '感兴趣'], row: ABROAD, next: 'l3s48c_hear1',
    say: V('Tiểu Văn làm rơi mấy tờ giấy nhắc lời. Đọc từng tờ, rồi tới đúng cảnh để bạn ấy kể tiếp!', 'Xiaowen dropped the cue cards. Read each one, and go to the right scene so that the story can go on!'),
    after: V('Giấy nhắc đủ cả rồi. Giờ thì lắng nghe!', 'The cue cards are in order. Now listen!'),
    notices: [
      { line: 'l3s48_student', words: ['留学生'], need: 'student', meant: TOLD_C.student, said: V('Đúng bạn có thẻ học sinh! Tờ tiếp theo.', 'The one with the student card! Next card.') },
      { line: 'l3s48_abroad', words: ['留学'], need: 'abroad', meant: TOLD_C.abroad, said: V('Đúng chuyến bay tới trường! Còn một tờ.', 'The flight to the school! One card left.') },
      { line: 'l3s48_into', words: ['感兴趣'], need: 'into', meant: TOLD_C.into, said: V('', '') },
    ],
  })),
  l3s48c_hear1: gala(hearFour({
    row: moved(ABROAD, ['abroad', 'gift', 'into', 'student']), calls: ABROAD_CALLS, next: 'l3s48c_ink1', name: () => STUDENT, stand: () => {},
    label: V('Nghe rồi tìm đúng cảnh', 'Listen and find the scene'), button: V('Cảnh này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Cả phòng im lặng. Nghe kỹ: 留学 hay 留学生? Rồi tới đúng cảnh!', 'The room is quiet. Listen well: 留学, or 留学生? Then go to the right scene!'),
    after: V('Bạn nghe không sót câu nào!', 'You did not miss a word!'),
  })),
  l3s48c_ink1: gala(mend({
    who: 'tripitaka', words: ['留学', '留学生', '感兴趣'], trace: true, hide: true, next: 'l3s48c_teach2',
    get only() { return { 留: PARTS.留, 感: PARTS.感, 趣: PARTS.趣, ...gaps({ 生: [2, 3, 4] }) }; },
    holes: [
      { hz: '出国留学', at: 2, caption: V('đi du học', 'study abroad'), line: '留学' },
      { hz: '她是留学生', at: 4, caption: V('cô ấy là du học sinh', 'she is an international student'), line: '留学生' },
      { hz: '我感兴趣', at: [1, 3], caption: V('mình có hứng thú', 'I am interested'), line: '感兴趣' },
    ],
    say: i => [V('Bát Giới xúc động quá, nước mắt làm nhòe phụ đề! “Đi du học”: thiếu 留.', 'Pigsy is so moved that his tears smudge the subtitles! “Study abroad”: 留 is missing.'), V('“Cô ấy là du học sinh”: thiếu 生.', '“She is an international student”: 生 is missing.'), V('“Mình có hứng thú”: 感, rồi 趣.', '“I am interested”: 感, then 趣.')][i],
    after: V('Phụ đề rõ ràng rồi. Tiểu Văn vẫn còn chuyện chưa kể!', 'The subtitles are clear. And Xiaowen has more to tell!'),
  })),
  l3s48c_teach2: gala(teach({
    who: 'tripitaka', next: 'l3s48c_signs',
    list: [
      { ch: '兴', word: '兴趣', say: V('Sáu nét: 兴. Bỏ 感 đi, còn lại điều mình thích: 兴趣, SỞ THÍCH!', 'Six strokes: 兴. Without 感, it is the thing you like: 兴趣, an INTEREST!'), does: alone('glhobby') },
      { ch: '特', word: '特别', only: PARTS.特, say: V('Con trâu 牛 ở bên trái. Viết 寺: 特, khác thường!', 'An ox 牛 is on the left. Write 寺: 特, out of the ordinary!'), does: alone('glhot') },
      { ch: '别', word: '特别', say: V('Bảy nét: 别, khác. Khác hẳn ngày thường: 特别, ĐẶC BIỆT!', 'Seven strokes: 别, different. Quite unlike other days: 特别, ESPECIALLY!'), does: alone('glhot') },
      { ch: '边', word: '一边', only: PARTS.边, say: V('Viết sức 力 trên con đường 辶: 边, bên. Nói HAI lần, 一边走一边唱: VỪA đi VỪA hát!', 'Write strength 力 on the road 辶: 边, a side. Say it TWICE, 一边走一边唱: to walk and sing AT ONCE!'), does: alone('glboth') },
    ],
    after: V('一边 đi thành cặp: 一边 việc này 一边 việc kia, cả hai CÙNG LÚC!', '一边 comes in pairs: 一边 one thing, 一边 another, both AT THE SAME TIME!'),
  })),
  l3s48c_signs: gala(impostor({
    who: 'sandy', words: ['兴趣', '特别', '一边', '留学生'], next: 'l3s48c_hear2',
    say: V('Bát Giới viết tựa cho ba cảnh diễn, và viết nhầm một cái. Cái nào?', 'Pigsy wrote the titles of three scenes, and got one wrong. Which?'),
    after: V('Tựa đúng cả rồi. Tiểu Văn kể tiếp nào!', 'All the titles are right. Go on, Xiaowen!'),
    rounds: [
      { said: V('Đúng! Kệ này là 兴趣. Thêm lượt nữa.', 'Right! This shelf is 兴趣. Once more.'), stands: [
        { hz: '特别热', under: thing('glhot', .95), no: V('Nhiệt kế vỡ tung: 特别热 đúng rồi.', 'The thermometer has burst: 特别热 is right.'), words: ['特别'] },
        { hz: '留学生', under: thing('glstudent', .95), no: V('Bạn có thẻ học sinh: 留学生 đúng rồi.', 'The one with the student card: 留学生 is right.'), words: ['留学生'] },
        { hz: '机会', under: thing('glhobby', .95), lies: true, truth: '兴趣', words: ['兴趣'] },
      ] },
      { said: V('Đúng! Nóng tới vỡ nhiệt kế là 特别热. Lượt cuối.', 'Right! That hot is 特别热. Last one.'), stands: [
        { hz: '一边走一边唱', under: thing('glboth', .95), no: V('Con rối vừa đi vừa hát: tựa này đúng rồi.', 'The puppet walks and sings at once: this title is right.'), words: ['一边'] },
        { hz: '特别冷', under: thing('glhot', .95), lies: true, truth: '特别热', words: ['特别'], said: '今天特别热。' },
        { hz: '兴趣', under: thing('glhobby', .95), no: V('Cả một kệ sở thích: 兴趣 đúng rồi.', 'A whole shelf of hobbies: 兴趣 is right.'), words: ['兴趣'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '一边吃一边看', under: thing('glboth', .95), lies: true, truth: '一边走一边唱', words: ['一边'], said: '她一边走一边唱歌。' },
        { hz: '兴趣', under: thing('glhobby', .95), no: V('Cả một kệ sở thích: 兴趣 đúng rồi.', 'A whole shelf of hobbies: 兴趣 is right.'), words: ['兴趣'] },
        { hz: '特别热', under: thing('glhot', .95), no: V('Nhiệt kế vỡ tung: 特别热 đúng rồi.', 'The thermometer has burst: 特别热 is right.'), words: ['特别'] },
      ] },
    ],
  })),
  l3s48c_hear2: gala(hearFour({
    row: HOBBY, calls: HOBBY_CALLS, next: 'l3s48c_say', name: () => STUDENT, stand: () => {},
    label: V('Nghe rồi tìm đúng cảnh', 'Listen and find the scene'), button: V('Cảnh này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Mỗi câu một cảnh trên sân khấu. Nghe rồi tới đúng cảnh!', 'Every line is a scene on the stage. Listen, and go to the right one!'),
    after: V('Hay quá! Nhưng tới lượt nói thật thì Tiểu Văn lại run...', 'Bravo! But now that it counts, Xiaowen gets nervous...'),
  })),
  l3s48c_say: gala(counted(() => { turnC.n = 0; }, errands(beside(asking(turnC, ['glmic', 'glhobby', 'glboth'])), {
    who: 'wukong', words: ['我', '想', '留学', '音乐', '感兴趣', '今天', '特别', '热'], whole: true, next: 'l3s48c_ink2',
    after: V('Tiểu Văn hết run rồi! Bạn ấy muốn viết lời cho một màn múa rối.', 'No more nerves! Xiaowen wants to write the words for a puppet show.'), rounds: STORY_ASKS,
  }))),
  l3s48c_ink2: gala(mend({
    who: 'tripitaka', words: ['兴趣', '特别', '一边'], hide: true, next: 'l3s48c_puppet',
    get only() { return { 趣: PARTS.趣, 特: PARTS.特, 边: PARTS.边, ...gaps({ 兴: [3, 4, 5], 别: [5, 6] }) }; },
    holes: [
      { hz: '什么兴趣', at: [2, 3], caption: V('sở thích gì', 'which interest'), line: '兴趣' },
      { hz: '今天特别热', at: [2, 3], caption: V('hôm nay đặc biệt nóng', 'especially hot today'), line: '特别' },
      { hz: '一边走一边唱', at: [0, 1, 3, 4], caption: V('vừa đi vừa hát', 'walk and sing at once'), line: lineOf('l3s48_both') },
    ],
    say: i => [V('Viết lời cho màn múa rối, từ trí nhớ! “Sở thích gì”: 兴, rồi 趣.', 'Write the words of the puppet show, from memory! “Which interest”: 兴, then 趣.'), V('“Hôm nay đặc biệt nóng”: 特, rồi 别.', '“Especially hot today”: 特, then 别.'), V('“Vừa đi vừa hát”: 一边 thứ nhất, rồi 一边 thứ hai. Viết đủ cả cặp thì câu mới hiện ra!', '“Walk and sing at once”: the first 一边, then the second. The line appears once the pair is whole!')][i],
    after: V('Lời đã xong, rối lên sân khấu! Con nào làm đúng như lời?', 'The words are ready, and the puppets take the stage! Which one does what they say?'),
  })),
  l3s48c_puppet: gala(sorting({
    words: ['一边'], next: 'l3s48c_pig', name: STUDENT, label: V('Nghe, xem rối diễn, rồi chọn', 'Listen, watch the puppets, choose'), prop: id => PUPPET[id as Puppet].what, button: id => PUPPET[id as Puppet].button,
    say: V('Con nào cũng biết đi và vẫy tay chào tạm biệt. CÙNG LÚC, hay việc này RỒI mới tới việc kia? Nghe Tiểu Văn đọc lời, xem kỹ, rồi chọn con rối đúng!', 'These puppets can walk, and wave goodbye. Both AT ONCE, or one THEN the other? Hear Xiaowen’s line, watch closely, and choose the right puppet!'),
    after: V('Cả phòng vỗ tay! Tiểu Văn cúi chào, và dải nơ trên gói nhỏ tuột ra...', 'The whole room claps! Xiaowen takes a bow, and the ribbon slips off the small parcel...'),
    hung: [['then', 'walk', 'both', 'wave'], ['wave', 'both', 'then', 'walk'], ['walk', 'sing', 'wave', 'song']],
    lines: [
      { need: 'both', words: ['一边'], key: 'l3s48_p_both', wrong: pulled(V('一边走一边说再见: VỪA đi VỪA chào tạm biệt!', '一边走一边说再见: to say goodbye WHILE walking!')), next: V('Đúng, hai việc cùng lúc! Cũng hai động tác ấy, nghe lời mới xem.', 'Right, both at once! The same two motions, but now another line.') },
      { need: 'then', words: [], key: 'l3s48_p_then', wrong: pulled(V('先走，再说再见: đi TRƯỚC, RỒI mới chào tạm biệt!', '先走，再说再见: FIRST walk, THEN say goodbye!')), next: V('Đúng, việc này rồi tới việc kia! Màn cuối: rối biết hát.', 'Right, one after the other! Last scene: puppets that sing.') },
      { need: 'sing', words: ['一边'], key: 'l3s48_both', wrong: pulled(V('一边走一边唱歌: VỪA đi VỪA hát!', '一边走一边唱歌: to walk and sing AT THE SAME TIME!')) },
    ],
  })),
  l3s48c_pig: gala(readable(lies({
    words: ['感兴趣', '留学', '一边', '特别'], next: 'l3s48c_film',
    say: V('Lượt hai: các cảnh đã đổi chỗ, và Bát Giới đòi làm người dẫn chuyện. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: the scenes have changed places, and Pigsy wants to be the narrator. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới vừa ăn vừa cúi chào. Đó cũng là 一边, 一边!', 'Pigsy bows and eats at the same time. That is 一边, 一边 too!'),
    rounds: [
      { line: lineOf('l3s48_into'), honest: true, words: ['感兴趣'], no: V('Tai nghe, trái tim, nốt nhạc: 我对音乐感兴趣 là đúng!', 'Headphones, a heart and notes: 我对音乐感兴趣 is true!'), scene: () => show('glinto', 1.4, .1) },
      { line: lineOf('l3s48_abroad'), honest: false, words: ['留学'], no: V('Đây là kệ sở thích: 兴趣, không phải 留学!', 'This is the shelf of hobbies: 兴趣, not 留学!'), scene: () => show('glhobby', 1.4, .1) },
      { line: lineOf('l3s48_both'), honest: false, words: ['一边'], no: V('Con rối này đi xong mới hát: việc này RỒI tới việc kia, không phải 一边, 一边!', 'This puppet walks first and sings later: one THEN the other, no 一边, 一边!'), scene: () => show('glpsong', 1.4, .1) },
      { line: lineOf('l3s48_hot'), honest: true, words: ['特别'], no: V('Nhiệt kế vỡ tung: 今天特别热 là đúng!', 'The thermometer has burst: 今天特别热 is true!'), scene: () => show('glhot', 1.4, .1) },
    ],
  }))),
  l3s48c_film: gala(halves(tell({
    who: 'villager', name: () => STUDENT, line: () => 'l3s48_quiet', next: 'l3s48c_end', watch: ROOM,
    enter: () => { show('glferry', -2.1, -3.4, .7); show('glback', -.55, -3.6, .62); student(.75, -2.5, { r: -.2 }); an(1.75, -2.4, { r: -.2, mood: 'cheer' }); pig(2.85, -2.6, { r: -.4 }); place(5.2, .7); sfx.good(); },
    text: () => V('Trong gói chỉ có một tấm ảnh: chiếc phà trên mặt nước lặng, với một ghế trống. Mặt sau là nét chữ của cô Lâm. Tiểu Văn đọc to cho cả phòng nghe.', 'The parcel holds a single photograph: a ferry on still water, with one empty bench. Teacher Lin has written on the back. Xiaowen reads it out to the whole room.'),
  }))),
  l3s48c_end: gala({
    who: 'wukong', read: true, apart: true, next: 'l3s49a_intro', watch: () => ROOM, card: () => wonCard(PARTY_C, g),
    buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('l3s48a_intro') }],
    enter: () => { crowd('glopened', .85, ['cheer', 'cheer', 'cheer']); tomorrow(...PARTY_C); sfx.win(); },
    say: V('Tiểu Văn gói tấm ảnh lại, đặt vào tay bạn: “Nhờ bạn trả cô giúp mình. Cô thích yên tĩnh, chắc cô đang ở bến phà!” Mai mình ra đó tìm cô nhé!', 'Xiaowen wraps the photograph up again and puts it into your hands: “Please take it back to her. She likes the quiet, so she must be at the ferry!” To be continued!'),
  }),
};

for (const [steps, from] of [[ONE, 'l3s48a_intro'], [TWO, 'l3s48b_intro'], [THREE, 'l3s48c_intro']] as const) onMeadow(steps, from, V('Vị khách không ai giới thiệu', 'The guest nobody announced'));
