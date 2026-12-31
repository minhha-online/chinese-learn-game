// Everyone was there (design/stage-46-plan.md): Stage 46, in the press room of the newspaper that printed the family picture.
// Chapter 46A matches the website's stories to the printed pages and puts the photograph under 根据. Chapter 46B sorts what four witnesses say by how they know it.
// Chapter 46C puts four days in order by their time words, changes the headline and pulls a sheet out of the press, with a notice on its back.
import { sfx } from '../audio';
import { lineOf } from '../content/content';
import { shuffle } from '../game/math';
import type { Both } from '../game/types';
import { PARTS, wonCard } from '../play/cards';
import { byEar, type Heard } from '../play/craft';
import { mend } from '../play/mend';
import { order as errands, type Errand } from '../play/order';
import { V, g, paint, q, rng, solved, to, type Step, type Target } from '../play/play';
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
export const NEWS_A = ['报纸', '新闻', '网站', '关注', '关于', '有关', '根据'];
export const NEWS_B = ['清楚', '听说', '其实', '以为', '认为', '相信', '看来'];
export const NEWS_C = ['发生', '后来', '刚才', '不久', '最近', '发展'];

const EDITOR = V('Ông biên tập', 'The editor'), SISTER = V('Chị của cô Lâm', 'Lin’s sister'), CALLER = V('Tiếng trong điện thoại', 'A voice on the phone');
const GOLD = [0xffc23a, 0xfff1cf, 0xff8a2a], X4 = [-4.2, -1.4, 1.4, 4.2] as const, SPOTS = ['one', 'two', 'three', 'four'] as const;

/** In the press room, by day. */
const press = (s: Step): Step => { const { enter } = s; return at('press')(Object.assign(s, { enter: () => { hour(.3); enter?.(); } })); };
const editor = (x: number, z: number, more: Partial<Guest> = {}): void => put('editor', x, z, more);
const sister = (x: number, z: number, more: Partial<Guest> = {}): void => put('linsis', x, z, more);
const pig = (x: number, z: number, more: Partial<Guest> = {}): void => put('pigsy', x, z, more);
/** Shows one thing alone while a character is taught. */
const alone = (what: Thing, size = 1.1) => (): void => { clearCloth(); show(what, 0, -2, size); shine(); };
/** The same four things, standing in another order. */
const moved = (row: Row, ids: string[]): Row => Object.fromEntries(ids.map((id, i) => [id, { ...row[id], x: X4[i] }]));
/** What stands beside a request, and what comes of it: right makes the editor glad, wrong sends in Pigsy. */
const acts = (turn: { n: number }, good: readonly Thing[], bad: readonly Thing[]) => (_: string[], right: boolean): void => {
  clearCloth(); if (right) editor(-1.5, .3, { r: .4, mood: 'cheer' }); else pig(-1.4, .3, { r: .3, mood: 'angry' });
  show((right ? good : bad)[turn.n], 1.4, 0, .9); poof(right); if (right) turn.n++;
};
const asking = (turn: { n: number }, things: readonly Thing[]) => (): void => { editor(-3.5, .2, { r: .4, mood: turn.n === 1 ? '' : 'wave' }); show(things[Math.min(turn.n, things.length - 1)], 3.6, -.3, .75); };
/** What stands at each of four places in one round of a listening step. */
const at4 = <T extends string>(hung: readonly T[], id: string): T => hung[SPOTS.indexOf(id as typeof SPOTS[number])];

// ---- Chapter 46A: The ink trail ----------------------------------------------------------------------------------------------------------------
const DESK: Row = {
  paper: one(0, 'npreader', 'Người này mở tờ giấy in to ra đọc: 报纸.', 'Somebody with big printed sheets wide open: 报纸.', .95),
  news: one(1, 'nptv', 'Trên ti vi có người đọc chuyện hôm nay: 新闻.', 'On television somebody reads out what is new today: 新闻.', .95),
  site: one(2, 'npsite', 'Màn hình máy tính, có dòng www.: 网站.', 'A computer screen, with www. at the top: 网站.', .95),
  follow: one(3, 'npfollow', 'Cầm kính lúp soi mãi một tấm ảnh: 关注.', 'A magnifying glass that never leaves one picture: 关注.', .95),
};
const TOLD_A = {
  paper: V('Câu này là 我在看报纸: mình đang đọc BÁO.', 'It says 我在看报纸: I am reading the NEWSPAPER.'), news: V('Câu này là 今天有什么新闻: hôm nay có TIN gì?', 'It says 今天有什么新闻: what is in the NEWS today?'),
  site: V('Câu này là 这是学校的网站: đây là TRANG WEB của trường.', 'It says 这是学校的网站: this is the school’s WEBSITE.'), follow: V('Câu này là 他很关注这件事: anh ấy rất QUAN TÂM chuyện này.', 'It says 他很关注这件事: he FOLLOWS this matter closely.'),
};
const DESK_CALLS: Call[] = [
  { need: 'site', words: ['网站'], short: 'l3s46_site', full: 'l3s46_site_not', meant: TOLD_A.site },
  { need: 'paper', words: ['报纸'], short: 'l3s46_paper', full: 'l3s46_paper_not', meant: TOLD_A.paper },
  { need: 'follow', words: ['关注'], short: 'l3s46_follow', full: 'l3s46_follow_not', meant: TOLD_A.follow },
  { need: 'news', words: ['新闻'], short: 'l3s46_news', full: 'l3s46_news_not', meant: TOLD_A.news },
];
const LINKS: Row = {
  rel: one(0, 'nprel', 'Quả bóng, cửa kính vỡ, và một cậu bé toát mồ hôi: 有关.', 'A ball, a broken window, and a boy who sweats: 有关.', .95),
  tv: one(1, 'nptv', 'Đây là bản tin trên ti vi. Không ai nhắc tới nó.', 'This is the news on television. Nobody spoke of it.', .95),
  base: one(2, 'npbase', 'Họa sĩ nhìn tấm ảnh rồi vẽ lại: 根据.', 'A painter looks at a photo and copies it: 根据.', .95),
  about: one(3, 'npschool', 'Trang báo in hình trường học: 关于学校.', 'A page with a school on it: 关于学校.', .95),
};
const LINK_CALLS: Call[] = [
  { need: 'base', words: ['根据'], short: 'l3s46_base', full: 'l3s46_base_not', meant: V('这是根据照片画的: vẽ DỰA THEO ảnh.', '这是根据照片画的: painted FROM a photo.') },
  { need: 'about', words: ['关于'], short: 'l3s46_about', full: 'l3s46_about_not', meant: V('这是关于学校的: viết VỀ trường học.', '这是关于学校的: it is ABOUT the school.') },
  { need: 'rel', words: ['有关'], short: 'l3s46_rel', full: 'l3s46_rel_not', meant: V('这跟他有关: chuyện này LIÊN QUAN tới bạn ấy.', '这跟他有关: it HAS TO DO with him.') },
];

const turnA = { n: 0 };
const ROOM_ASKS: Errand[] = [
  { slots: [['小狗在', '我在'], ['看', '吃'], ['面包', '报纸']], want: ['我在', '看', '报纸'], about: ['我', '看', '报纸'], line: lineOf('l3s46_paper'), does: acts(turnA, ['npreader', 'nptv', 'nprel'], ['dog', 'npzoo', 'cat']),
    say: V('“Cậu ngồi đó làm gì thế?” Trả lời ông biên tập: MÌNH ĐANG ĐỌC BÁO!', '“What are you doing there?” Tell the editor: I AM READING THE NEWSPAPER!'), said: V('Ông gật gù. Máy in sắp chạy mà trang nhất còn trống. Hỏi ông đi!', 'He nods. The press is about to run, and page one is still blank. Ask him!'),
    gag: got => told(got.join(''), `${{ 我在: 'Mình', 小狗在: 'Cún con' }[got[0]]} đang ${{ 看: got[2] === '报纸' ? 'đọc' : 'ngắm', 吃: 'ăn' }[got[1]]} ${{ 报纸: 'báo', 面包: 'bánh mì' }[got[2]]}.`, `${{ 我在: 'I am', 小狗在: 'The puppy is' }[got[0]]} ${{ 看: got[2] === '报纸' ? 'reading' : 'looking at', 吃: 'eating' }[got[1]]} the ${{ 报纸: 'newspaper', 面包: 'bread' }[got[2]]}.`, [
      V('Cún con đeo kính, lật sang trang thể thao! MÌNH là 我.', 'The puppy puts on glasses and turns to the sports page! I is 我.'), V('Bát Giới nhai hết trang nhất, lưỡi đen sì mực. ĐỌC báo là 看.', 'Pigsy chews up page one, and his tongue is black with ink. To READ a paper is 看.'), V('Ổ bánh chẳng có tin gì, chỉ có vụn! BÁO là 报纸.', 'There is no news in a loaf, only crumbs! A NEWSPAPER is 报纸.')], got, ['我在', '看', '报纸']) },
  { slots: [['今天', '桌子'], ['有几个', '有什么'], ['新闻', '西瓜']], want: ['今天', '有什么', '新闻'], about: ['今天', '什么', '新闻'], line: lineOf('l3s46_news'), does: acts(turnA, ['npreader', 'nptv', 'nprel'], ['dog', 'npzoo', 'cat']),
    say: V('Hỏi ông biên tập: HÔM NAY CÓ TIN GÌ?', 'Ask the editor: WHAT IS IN THE NEWS TODAY?'), said: V('“Có người làm vỡ cửa kính nhà in!” Dưới đất có quả bóng, sợi chỉ đỏ dẫn tới một cậu bé.', '“Somebody broke our window!” A ball lies on the floor, and a red thread leads to a boy.'),
    gag: got => told(got.join(''), `${{ 今天: 'Hôm nay', 桌子: 'Cái bàn' }[got[0]]} có ${{ 有什么: '', 有几个: 'mấy ' }[got[1]]}${{ 新闻: 'tin', 西瓜: got[1] === '有几个' ? 'quả dưa hấu' : 'dưa hấu' }[got[2]]}${{ 有什么: ' gì', 有几个: '' }[got[1]]}?`, `${{ 有什么: 'What', 有几个: 'How many' }[got[1]]} ${{ 新闻: got[1] === '有几个' ? 'pieces of news' : 'news', 西瓜: got[1] === '有几个' ? 'watermelons' : 'watermelon' }[got[2]]} ${{ 今天: got[1] === '有几个' ? 'are there today' : 'is there today', 桌子: 'does the table have' }[got[0]]}?`, [
      V('Cái bàn im lặng, nó không đọc báo. HÔM NAY là 今天.', 'The table keeps silent. It does not follow the news. TODAY is 今天.'), V('Ông ngồi đếm tin trên đầu ngón tay, quên cả kể! Hỏi tin GÌ thì dùng 什么.', 'He counts the stories on his fingers and forgets to tell you any! To ask WHAT, say 什么.'), V('Ông chạy ra chợ mua dưa! TIN TỨC là 新闻.', 'He runs off to the market for melons! NEWS is 新闻.')], got, ['今天', '有什么', '新闻']) },
  { slots: [['这跟', '饭跟'], ['猫', '他'], ['有关', '回家了']], want: ['这跟', '他', '有关'], about: ['这', '他', '有关'], line: lineOf('l3s46_rel'), does: acts(turnA, ['npreader', 'nptv', 'nprel'], ['dog', 'npzoo', 'cat']),
    say: V('Cậu bé toát mồ hôi. Nói với ông biên tập: CHUYỆN NÀY LIÊN QUAN TỚI CẬU ẤY!', 'The boy is sweating. Tell the editor: THIS HAS TO DO WITH HIM!'),
    gag: got => told(got.join(''), got[2] === '有关' ? `${{ 这跟: 'Chuyện này', 饭跟: 'Bữa cơm' }[got[0]]} liên quan tới ${{ 他: 'cậu ấy', 猫: 'con mèo' }[got[1]]}.` : `${{ 这跟: 'Cái này', 饭跟: 'Bát cơm' }[got[0]]} đi theo ${{ 他: 'cậu ấy', 猫: 'con mèo' }[got[1]]} về nhà rồi.`, got[2] === '有关' ? `${{ 这跟: 'This', 饭跟: 'Dinner' }[got[0]]} has to do with ${{ 他: 'him', 猫: 'the cat' }[got[1]]}.` : `${{ 这跟: 'This', 饭跟: 'The rice' }[got[0]]} went home with ${{ 他: 'him', 猫: 'the cat' }[got[1]]}.`, [
      V('Bát Giới giật mình ôm chặt bát cơm! CHUYỆN NÀY là 这.', 'Pigsy hugs his bowl in alarm! THIS is 这.'), V('Con mèo ngáp: nó ngủ từ sáng tới giờ mà! CẬU ẤY là 他.', 'The cat yawns. It has slept since morning! HIM is 他.'), V('Thế thì còn gì mà điều tra! LIÊN QUAN là 有关.', 'Then there is nothing left to look into! To BE RELATED is 有关.')], got, ['这跟', '他', '有关']) },
];

/** The printed pages, in another order for each story of the website. A wrong page only prints a tiny football score. */
type Page = 'npschool' | 'nptrain' | 'npzoo' | 'npphoto';
const PAGES: readonly (readonly Page[])[] = [['nptrain', 'npzoo', 'npphoto', 'npschool'], ['npphoto', 'nptrain', 'npschool', 'npzoo'], ['npschool', 'npzoo', 'npphoto', 'nptrain']];
const PAGE_IS: Record<Page, Both> = { npschool: V('Trang này in hình trường học.', 'This page shows a school.'), nptrain: V('Trang này in hình tàu hỏa.', 'This page shows a train.'), npzoo: V('Trang này in hình gấu trúc.', 'This page shows a panda.'), npphoto: V('Trang này có kẹp một tấm ảnh.', 'This page has a photo clipped to it.') };
const STORIES: { page: Page; words: string[]; short: string; full: string; meant: Both }[] = [
  { page: 'npschool', words: ['关于'], short: 'l3s46_web', full: 'l3s46_web_not', meant: V('Tin trên web là 关于学校: VỀ trường học!', 'The story is 关于学校: ABOUT the school!') },
  { page: 'nptrain', words: ['有关'], short: 'l3s46_train', full: 'l3s46_train_not', meant: V('Tin này 跟火车有关: LIÊN QUAN tới tàu hỏa!', 'This one is 跟火车有关: it HAS TO DO with a train!') },
  { page: 'npphoto', words: ['根据'], short: 'l3s46_photo', full: 'l3s46_photo_not', meant: V('Tin này 根据照片写的: viết DỰA THEO ảnh!', 'This one is 根据照片写的: written FROM a photo!') },
];
let story = 0;
const pages = (): void => { clearCloth(); PAGES[story].forEach((k, i) => show(k, X4[i], .1, .95)); };
const matchStep = (): Step => {
  const s = byEar(craft, {
    who: 'villager', kind: 'T10', words: ['关于', '有关', '根据'], from: [2.8, 4.8], folk: [], next: 'l3s46a_pig', watch: FOUR, enter: () => { story = 0; pages(); }, calm: () => { story++; pages(); },
    spots: Object.fromEntries(SPOTS.map((d, i) => [d, { x: X4[i], z: 1, y: 3.3, button: V('Khớp với trang này', 'It fits this page') }])),
    say: V('Trang web đọc to từng tin. Nghe rồi tìm trang báo in cùng một tin!', 'The website reads its stories aloud. Listen, and find the printed page with the same story!'),
    after: () => V('Tấm ảnh trượt vào đúng chỗ, ngay trên chữ 根据. Cả bài “Mọi người đều đã đến” chỉ dựa theo một tấm ảnh!', 'The photo slides into place, right above the word 根据. All of “Everyone was there” was written from one single photo!'),
    rounds: () => STORIES.map((d, r): Heard => ({
      line: hears(d.short, d.full), need: SPOTS[PAGES[r].indexOf(d.page)], words: d.words, next: V('Khớp rồi! Các trang đổi chỗ, nghe tin tiếp theo!', 'They match! The pages change places. Listen to the next story!'),
      win: () => { sfx.good(); if (d.page === 'npphoto') { const x = X4[PAGES[r].indexOf(d.page)]; spread.delete(d.page); show('npbased', x, .1, .95); burst(x, 1.8, .4, 34, GOLD); } },
      wrong: id => both(both(V('Tạch! Máy chỉ in ra một tỉ số bóng đá bé tí.', 'Clack! Out comes nothing but a tiny football score.'), PAGE_IS[at4(PAGES[r], id)]), d.meant),
    })),
  });
  const { go } = s;
  s.go = () => go!().map(t => t.no ? { ...t, act: () => { t.act?.(); const i = SPOTS.indexOf(t.id as typeof SPOTS[number]), now = story; pages(); spread.delete(PAGES[story][i]); show('npsport', X4[i], .1, .95); later(2.6, () => { if (story === now && !q.done) pages(); }); } } : t);
  return readable(Object.assign(s, { label: V('Nghe tin, rồi tìm trang báo', 'Listen, and find the page'), name: () => EDITOR }));
};

const ONE: Record<string, Step> = {
  l3s46a_intro: press(halves(tell({
    who: 'villager', name: () => EDITOR, line: () => 'l3s46_news', next: 'l3s46a_teach1', watch: ROOM,
    enter: () => { fresh(); show('npfront', -1.75, -3.4, .68); editor(.2, -2.6, { r: .3 }); sister(1.3, -2.5, { r: -.2 }); put('an', 2.5, -2.6, { r: -.4 }); place(4.9, .7); },
    text: () => V('Tòa soạn báo ồn ào tiếng máy in. An đặt trang nhất năm ngoái cạnh trang năm nay: tên người khác hết, mà dòng tít vẫn y nguyên, “Mọi người đều đã đến”. Chị của cô Lâm gạch hai gạch dưới chữ “mọi người”.', 'The press room hums. An lays last year’s front page beside this year’s. All the names are different, but the headline never changes: “Everyone was there.” Lin’s sister underlines “everyone” twice.'),
  }))),
  l3s46a_teach1: press(teach({
    who: 'sandy', next: 'l3s46a_read',
    list: [
      { ch: '报', word: '报纸', only: PARTS.报, say: V('Bàn tay 扌 ở bên trái. Viết phần bên phải: 报, BÁO TIN. In trên giấy 纸: 报纸, TỜ BÁO!', 'A hand 扌 is on the left. Write the right side: 报, to REPORT. On paper 纸: 报纸, a NEWSPAPER!'), does: alone('npreader') },
      { ch: '闻', word: '新闻', only: PARTS.闻, say: V('Cánh cửa 门 bao ngoài. Viết cái tai 耳 ở trong: 闻, nghe ngóng. Điều MỚI nghe: 新闻, TIN TỨC!', 'A door 门 is outside. Write an ear 耳 in it: 闻, to hear. What is NEW to the ear: 新闻, NEWS!'), does: alone('nptv') },
      { ch: '网', word: '网站', say: V('Sáu nét, đan như tấm lưới: 网, MẠNG. Một trạm 站 trên mạng: 网站, TRANG WEB!', 'Six strokes, woven like a net: 网, the NET. A stop 站 on the net: 网站, a WEBSITE!'), does: alone('npsite') },
      { ch: '注', word: '关注', only: PARTS.注, say: V('Nước 氵 ở bên trái. Viết 主: 注, RÓT vào. Dồn mắt vào một chuyện: 关注, QUAN TÂM!', 'Water 氵 is on the left. Write 主: 注, to POUR. To pour your eyes into one matter: 关注, to FOLLOW it!'), does: alone('npfollow') },
    ],
    after: V('新闻 là tin, 报纸 là tờ giấy in tin, 网站 là nơi đăng tin trên mạng.', '新闻 is the news, 报纸 the paper it is printed on, 网站 the place where it stands online.'),
  })),
  l3s46a_read: press(readTo({
    who: 'sandy', name: V('Giấy dán trên bàn', 'A slip on the desk'), label: V('Đọc rồi tới đúng chỗ', 'Read and go there'), button: V('Dán ở đây', 'Stick it here'), words: ['报纸', '新闻', '网站', '关注'], row: DESK, next: 'l3s46a_hear1',
    say: V('Gió từ máy in thổi tung nhãn của các bàn. Đọc từng nhãn rồi dán lại đúng chỗ!', 'The wind of the press blew the labels off the desks. Read each one, and stick it where it belongs!'),
    after: V('Bàn nào ra bàn nấy. Điện thoại bắt đầu reo!', 'Every desk has its label. And now the phones ring!'),
    notices: [
      { line: 'l3s46_news', words: ['新闻'], need: 'news', meant: TOLD_A.news, said: V('Đúng bàn tin tức! Nhãn tiếp theo.', 'The news desk! Next label.') },
      { line: 'l3s46_follow', words: ['关注'], need: 'follow', meant: TOLD_A.follow, said: V('Đúng người soi kính lúp! Nhãn tiếp theo.', 'The one with the glass! Next label.') },
      { line: 'l3s46_paper', words: ['报纸'], need: 'paper', meant: TOLD_A.paper, said: V('Đúng người đọc báo! Còn một nhãn.', 'The newspaper reader! One label left.') },
      { line: 'l3s46_site', words: ['网站'], need: 'site', meant: TOLD_A.site, said: V('', '') },
    ],
  })),
  l3s46a_hear1: press(hearFour({
    row: moved(DESK, ['news', 'follow', 'paper', 'site']), calls: DESK_CALLS, next: 'l3s46a_ink1', name: () => CALLER, stand: () => {},
    label: V('Nghe rồi tìm đúng bàn', 'Listen and find the desk'), button: V('Bàn này', 'This desk'), next1: V('Đúng rồi! Máy khác lại reo.', 'Right! Another phone rings.'),
    say: V('Mỗi cuộc gọi nói về một bàn. Nghe rồi tới đúng bàn!', 'Each call speaks of one desk. Listen, and go to it!'),
    after: V('Không sót cuộc gọi nào! Ông biên tập đưa bạn mấy dòng tít bị nhòe.', 'Not one call was missed! The editor hands you some smudged headlines.'),
  })),
  l3s46a_ink1: press(mend({
    who: 'tripitaka', words: ['报纸', '新闻', '网站', '关注'], trace: true, hide: true, next: 'l3s46a_teach2',
    get only() { return { 报: PARTS.报, 闻: PARTS.闻, 注: PARTS.注, ...gaps({ 网: [2, 3, 4, 5] }) }; },
    holes: [
      { hz: '看报纸', at: 1, caption: V('đọc báo', 'read the newspaper'), line: '报纸' },
      { hz: '看新闻', at: 2, caption: V('xem tin tức', 'watch the news'), line: '新闻' },
      { hz: '学校网站', at: 2, caption: V('trang web trường', 'the school website'), line: '网站' },
      { hz: '很关注', at: 2, caption: V('rất quan tâm', 'follow closely'), line: '关注' },
    ],
    say: i => [V('Bát Giới tựa lưng vào bản in còn ướt! “Đọc báo”: thiếu 报.', 'Pigsy leaned on the wet type! “Read the newspaper”: 报 is missing.'), V('“Xem tin tức”: thiếu 闻.', '“Watch the news”: 闻 is missing.'), V('“Trang web trường”: thiếu 网.', '“The school website”: 网 is missing.'), V('“Rất quan tâm”: thiếu 注.', '“Follow closely”: 注 is missing.')][i],
    after: V('Tít đọc được rồi. Trên lưng Bát Giới còn nguyên bốn chữ ngược!', 'The headlines are clear again. Pigsy still wears them on his back, the wrong way round!'),
  })),
  l3s46a_teach2: press(teach({
    who: 'tripitaka', next: 'l3s46a_signs',
    list: [
      { ch: '于', word: '关于', say: V('Ba nét: 于. Đứng trước câu chuyện: 关于学校, VỀ trường học!', 'Three strokes: 于. It goes before the matter: 关于学校, ABOUT the school!'), does: alone('npschool') },
      { ch: '关', word: '有关', say: V('Sáu nét: 关, mối dây nối. CÓ dây nối với ai đó: 跟他有关, LIÊN QUAN tới bạn ấy!', 'Six strokes: 关, a tie. To HAVE a tie with somebody: 跟他有关, it HAS TO DO with him!'), does: alone('nprel') },
      { ch: '根', word: '根据', only: PARTS.根, say: V('Cây 木 ở bên trái. Viết 艮: 根, RỄ cây.', 'A tree 木 is on the left. Write 艮: 根, a ROOT.'), does: alone('npbase') },
      { ch: '据', word: '根据', only: PARTS.据, say: V('Bàn tay 扌 ở bên trái. Viết 居: 据, chỗ bám. Có rễ, có chỗ bám: 根据, DỰA THEO!', 'A hand 扌 is on the left. Write 居: 据, a hold. With a root and a hold: 根据, BASED ON!'), does: alone('npbase') },
    ],
    after: V('关于 đứng trước: 关于他. 有关 đứng sau: 跟他有关.', '关于 goes in front: 关于他. 有关 comes at the end: 跟他有关.'),
  })),
  l3s46a_signs: press(impostor({
    who: 'sandy', words: ['关于', '有关', '根据', '报纸'], next: 'l3s46a_hear2',
    say: V('Bát Giới viết chú thích cho trang nhất, và viết nhầm một tấm. Tấm nào?', 'Pigsy wrote the captions for page one, and got one wrong. Which?'),
    after: V('Chú thích đúng cả rồi. Lại có điện thoại!', 'The captions are right. There goes the phone again!'),
    rounds: [
      { said: V('Đúng! Tranh này vẽ 根据照片. Thêm lượt nữa.', 'Right! This one is painted 根据照片. Once more.'), stands: [
        { hz: '关于学校', under: thing('npschool', .95), no: V('Trang báo in hình trường học: 关于学校 đúng rồi.', 'A page with a school on it: 关于学校 is right.'), words: ['关于'] },
        { hz: '关于学校', under: thing('npbase', .95), lies: true, truth: '根据照片', said: lineOf('l3s46_base'), words: ['关于', '根据'] },
        { hz: '跟他有关', under: thing('nprel', .95), no: V('Quả bóng, cửa kính vỡ, sợi chỉ đỏ: 跟他有关 đúng rồi.', 'A ball, a broken window, a red thread: 跟他有关 is right.'), words: ['有关'] },
      ] },
      { said: V('Đúng! Trang này là 关于学校. Lượt cuối.', 'Right! This page is 关于学校. Last one.'), stands: [
        { hz: '跟他有关', under: thing('npschool', .95), lies: true, truth: '关于学校', said: lineOf('l3s46_about'), words: ['有关', '关于'] },
        { hz: '看报纸', under: thing('npreader', .95), no: V('Người này đang đọc báo: 看报纸 đúng rồi.', 'Somebody reads the paper: 看报纸 is right.'), words: ['报纸'] },
        { hz: '根据照片', under: thing('npbase', .95), no: V('Họa sĩ nhìn ảnh mà vẽ: 根据照片 đúng rồi.', 'The painter copies a photo: 根据照片 is right.'), words: ['根据'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '根据照片', under: thing('npbase', .95), no: V('Họa sĩ nhìn ảnh mà vẽ: 根据照片 đúng rồi.', 'The painter copies a photo: 根据照片 is right.'), words: ['根据'] },
        { hz: '根据照片', under: thing('nprel', .95), lies: true, truth: '跟他有关', said: lineOf('l3s46_rel'), words: ['根据', '有关'] },
        { hz: '关于学校', under: thing('npschool', .95), no: V('Trang báo in hình trường học: 关于学校 đúng rồi.', 'A page with a school on it: 关于学校 is right.'), words: ['关于'] },
      ] },
    ],
  })),
  l3s46a_hear2: press(hearFour({
    row: LINKS, calls: LINK_CALLS, next: 'l3s46a_say', name: () => EDITOR, stand: () => {},
    label: V('Nghe rồi tìm đúng cảnh', 'Listen and find the scene'), button: V('Cảnh này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Ông biên tập nói về từng tấm hình. Nghe rồi tới đúng tấm!', 'The editor speaks of one picture at a time. Listen, and go to it!'),
    after: V('Về cái gì, liên quan tới ai, dựa theo đâu: bạn nghe ra hết!', 'About what, to do with whom, based on what: you heard it all!'),
  })),
  l3s46a_say: press(counted(() => { turnA.n = 0; }, errands(beside(asking(turnA, ['npfront', 'nptv', 'nprel'])), {
    who: 'wukong', words: ['我', '看', '报纸', '今天', '什么', '新闻', '这', '他', '有关'], whole: true, next: 'l3s46a_ink2',
    after: V('Cậu bé xin lỗi, và được ở lại phụ máy in. Còn trang nhất thì vẫn thiếu nguồn tin!', 'The boy says sorry, and may stay to help with the press. But page one still lacks its source!'), rounds: ROOM_ASKS,
  }))),
  l3s46a_ink2: press(mend({
    who: 'tripitaka', words: ['关于', '有关', '根据'], hide: true, next: 'l3s46a_match',
    get only() { return { 根: PARTS.根, 据: PARTS.据, ...gaps({ 于: [1, 2], 关: [2, 3, 4, 5], 有: [2, 3, 4, 5] }) }; },
    holes: [
      { hz: '关于学校', at: [0, 1], caption: V('về trường học', 'about the school'), line: '关于' },
      { hz: '根据照片', at: [0, 1], caption: V('dựa theo ảnh', 'based on a photo'), line: '根据' },
      { hz: '跟他有关', at: [2, 3], caption: V('liên quan tới bạn ấy', 'to do with him'), line: '有关' },
    ],
    say: i => [V('Ghi nguồn tin, từ trí nhớ! “Về trường học”: 关, rồi 于.', 'Note where the news is from, by heart! “About the school”: 关, then 于.'), V('“Dựa theo ảnh”: 根, rồi 据.', '“Based on a photo”: 根, then 据.'), V('“Liên quan tới bạn ấy”: 有, rồi 关.', '“To do with him”: 有, then 关.')][i],
    after: V('Giờ so trang web với trang báo in, tin nào khớp tin nào!', 'Now match the stories on the website with the printed pages!'),
  })),
  l3s46a_match: press(matchStep()),
  l3s46a_pig: press(readable(lies({
    words: ['关于', '根据', '网站', '有关'], next: 'l3s46a_end',
    say: V('Lượt hai: các tấm hình đã đổi chỗ, và Bát Giới làm phóng viên. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: the pictures have changed places, and Pigsy plays the reporter. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới đòi lên trang nhất. Tít: “Tôi đói”.', 'Pigsy wants to be on page one. Headline: “I am hungry”.'),
    rounds: [
      { line: lineOf('l3s46_site'), honest: false, words: ['网站'], no: V('Đây là người đang đọc báo giấy, không phải 网站!', 'Somebody is reading a paper here. This is no 网站!'), scene: () => show('npreader', 1.4, .1) },
      { line: lineOf('l3s46_rel'), honest: true, words: ['有关'], no: V('Sợi chỉ đỏ nối cậu bé với quả bóng: 这跟他有关 là đúng!', 'The red thread ties the boy to the ball: 这跟他有关 is true!'), scene: () => show('nprel', 1.4, .1) },
      { line: lineOf('l3s46_base'), honest: true, words: ['根据'], no: V('Họa sĩ nhìn tấm ảnh mà vẽ: 根据照片 là đúng!', 'The painter copies the photo: 根据照片 is true!'), scene: () => show('npbase', 1.4, .1) },
      { line: lineOf('l3s46_about'), honest: false, words: ['关于'], no: V('Trang này in hình gấu trúc, không phải 关于学校!', 'This page shows a panda. It is not 关于学校!'), scene: () => show('npzoo', 1.4, .1) },
    ],
  }))),
  l3s46a_end: press({
    who: 'wukong', read: true, apart: true, next: 'l3s46b_intro', watch: () => ROOM, card: () => wonCard(NEWS_A, g),
    enter: () => { show('npbased', -2.9, -3.5, .95); editor(-.9, -2.6, { r: .3 }); sister(.8, -2.4, { r: -.1, mood: 'cheer' }); pig(2.3, -2.5, { r: -.3, mood: 'cheer' }); place(4.9, .6); tomorrow(...NEWS_A); sfx.win(); },
    say: V('Đã rõ nguồn tin: cả bài chỉ dựa theo một tấm ảnh, chưa ai hỏi người có mặt hôm đó! Nghỉ ở đây hay đi gặp nhân chứng?', 'The source is found: one photo, and nobody ever asked those who were there! Rest here, or go and meet the witnesses?'),
  }),
};

// ---- Chapter 46B: Heard or seen ----------------------------------------------------------------------------------------------------------------
const TALK: Row = {
  home: one(0, 'nphome', 'Bạn này đang ngồi trong nhà mình: 其实我在家.', 'This one sits at home: 其实我在家.', .95),
  heard: one(1, 'npheard', 'Người này rỉ tai người kia: 听说.', 'One whispers it into the other’s ear: 听说.', .95),
  behind: one(2, 'npbehind', 'Cứ nghĩ bạn đi rồi, mà bạn đứng ngay sau lưng: 以为.', 'The friend is thought to have left, and stands right behind: 以为.', .95),
  clear: one(3, 'npclear', 'Lời nói rối như tơ, phải nói lại từng ý: 清楚.', 'The words are a tangle, and must be said again point by point: 清楚.', .95),
};
const TOLD_B = {
  home: V('Câu này là 其实我在家: THẬT RA mình ở nhà.', 'It says 其实我在家: ACTUALLY, I am at home.'), heard: V('Câu này là 我听说他来了: mình NGHE NÓI bạn ấy tới rồi.', 'It says 我听说他来了: I HEAR he has come.'),
  behind: V('Câu này là 我以为你走了: mình TƯỞNG bạn đi rồi.', 'It says 我以为你走了: I THOUGHT you had left.'), clear: V('Câu này là 请说清楚: xin nói cho RÕ.', 'It says 请说清楚: please say it CLEARLY.'),
};
const TALK_CALLS: Call[] = [
  { need: 'behind', words: ['以为'], short: 'l3s46_gone', full: 'l3s46_gone_not', meant: TOLD_B.behind },
  { need: 'clear', words: ['清楚'], short: 'l3s46_clear', full: 'l3s46_clear_not', meant: TOLD_B.clear },
  { need: 'heard', words: ['听说'], short: 'l3s46_heard', full: 'l3s46_heard_not', meant: TOLD_B.heard },
  { need: 'home', words: ['其实'], short: 'l3s46_home', full: 'l3s46_home_not', meant: TOLD_B.home },
];
const VIEWS: Row = {
  gone: one(0, 'npgone', 'Cửa đóng, đèn tắt, thư chất đống: 看来他不在.', 'The door is shut, the window dark, the post piles up: 看来他不在.', .95),
  ask: one(1, 'npask', 'Người này chìa micro ra hỏi ý bạn: 你认为呢.', 'Somebody holds out a microphone and asks for your view: 你认为呢.', .95),
  clear: one(2, 'npclear', 'Đây là lời nói rối như tơ. Không ai nhắc tới nó.', 'These are the tangled words. Nobody spoke of them.', .95),
  trust: one(3, 'nptrust', 'Hai người nắm tay nhau, có trái tim ở trên: 相信.', 'Two hold hands, with a heart above them: 相信.', .95),
};
const VIEW_CALLS: Call[] = [
  { need: 'trust', words: ['相信'], short: 'l3s46_trust', full: 'l3s46_trust_not', meant: V('我相信你: mình TIN bạn.', '我相信你: I BELIEVE you.') },
  { need: 'gone', words: ['看来'], short: 'l3s46_seems', full: 'l3s46_seems_not', meant: V('看来他不在: XEM RA bạn ấy không có nhà.', '看来他不在: it SEEMS he is not in.') },
  { need: 'ask', words: ['认为'], short: 'l3s46_think', full: 'l3s46_think_not', meant: V('你认为呢: còn bạn NGHĨ sao?', '你认为呢: and what do you THINK?') },
];

const turnB = { n: 0 }, GOOD_B = ['npclear', 'npbehind', 'nptrust'] as const, BAD_B = ['apples', 'npgone', 'cat'] as const;
const TALK_ASKS: Errand[] = [
  { slots: [['别', '请'], ['说', '吃'], ['清楚', '苹果']], want: ['请', '说', '清楚'], about: ['请', '说', '清楚'], line: lineOf('l3s46_clear'), does: acts(turnB, GOOD_B, BAD_B),
    say: V('Nhân chứng lí nhí mãi không ra câu. Nói: XIN NÓI CHO RÕ!', 'The witness mumbles and mumbles. Say: PLEASE SAY IT CLEARLY!'), said: V('Rõ rồi! Ơ, một người bạn bỗng đứng ngay sau lưng bạn...', 'Now it is clear! But who is that, standing right behind you?'),
    gag: got => told(got.join(''), `${{ 请: 'Mời', 别: 'Đừng' }[got[0]]} ${{ 说: 'nói', 吃: 'ăn' }[got[1]]} ${{ 清楚: got[1] === '说' ? 'cho rõ' : 'sự rõ ràng', 苹果: got[1] === '说' ? 'về quả táo' : 'táo' }[got[2]]}.`, `${{ 请: 'Please', 别: 'Don’t' }[got[0]]} ${{ 说: got[2] === '清楚' ? 'say it' : 'say', 吃: 'eat' }[got[1]]} ${{ 清楚: got[1] === '说' ? 'clearly' : 'clear', 苹果: got[1] === '说' ? '“apple”' : 'the apple' }[got[2]]}.`, [
      V('Nhân chứng lấy tay bịt luôn miệng! Mời lịch sự là 请.', 'The witness claps both hands over their mouth! To ask politely, say 请.'), V('Bát Giới há miệng chờ sẵn. NÓI là 说.', 'Pigsy opens his mouth at once. To SAY is 说.'), V('Nhân chứng kể chuyện quả táo suốt một tiếng! RÕ là 清楚.', 'The witness talks of apples for an hour! CLEAR is 清楚.')], got, ['请', '说', '清楚']) },
  { slots: [['我以为', '小猫以为'], ['月亮', '你'], ['饿了', '走了']], want: ['我以为', '你', '走了'], about: ['以为', '你', '走'], line: lineOf('l3s46_gone'), does: acts(turnB, GOOD_B, BAD_B),
    say: V('Giật cả mình! Nói với người bạn đó: MÌNH TƯỞNG BẠN ĐI RỒI!', 'What a fright! Tell your friend: I THOUGHT YOU HAD LEFT!'), said: V('“Tôi vẫn ở đây mà!” Người bạn kể hết chuyện, rồi lo lắng nhìn bạn.', '“I was here all the time!” Your friend tells you everything, and looks at you anxiously.'),
    gag: got => told(got.join(''), `${{ 我以为: 'Mình', 小猫以为: 'Mèo con' }[got[0]]} tưởng ${{ 你: 'bạn', 月亮: 'mặt trăng' }[got[1]]} ${{ 走了: 'đi rồi', 饿了: 'đói rồi' }[got[2]]}.`, `${{ 我以为: 'I', 小猫以为: 'The kitten' }[got[0]]} thought ${{ 你: 'you', 月亮: 'the moon' }[got[1]]} ${{ 走了: 'had left', 饿了: got[1] === '你' ? 'were hungry' : 'was hungry' }[got[2]]}.`, [
      V('Mèo con chẳng tưởng gì cả, nó đang ngủ! MÌNH là 我.', 'The kitten thinks nothing at all. It is asleep! I is 我.'), V('Mặt trăng nghe thấy, giận dỗi nấp sau mây. BẠN là 你.', 'The moon hears it and sulks behind a cloud. YOU is 你.'), V('Bát Giới chìa bát ra: “Tôi mới đói!” ĐI RỒI là 走了.', 'Pigsy holds out his bowl: “I am the hungry one!” To have LEFT is 走了.')], got, ['我以为', '你', '走了']) },
  { slots: [['冰箱', '我'], ['相信', '不认识'], ['电话', '你']], want: ['我', '相信', '你'], about: ['我', '相信', '你'], line: lineOf('l3s46_trust'), does: acts(turnB, GOOD_B, BAD_B),
    say: V('Người bạn sợ không ai tin. Nói cho bạn ấy yên lòng: MÌNH TIN BẠN!', 'Your friend is afraid that nobody will. Say it: I BELIEVE YOU!'),
    gag: got => told(got.join(''), `${{ 我: 'Mình', 冰箱: 'Tủ lạnh' }[got[0]]} ${{ 相信: 'tin', 不认识: 'không quen' }[got[1]]} ${{ 你: 'bạn', 电话: 'cái điện thoại' }[got[2]]}.`, `${{ 我: 'I', 冰箱: 'The fridge' }[got[0]]} ${{ 相信: got[0] === '我' ? 'believe' : 'believes', 不认识: got[0] === '我' ? 'do not know' : 'does not know' }[got[1]]} ${{ 你: 'you', 电话: 'the telephone' }[got[2]]}.`, [
      V('Tủ lạnh kêu ù ù, chẳng ai thấy ấm lòng. MÌNH là 我.', 'The fridge hums. That warms nobody’s heart. I is 我.'), V('Người bạn òa khóc: quen nhau mười năm rồi mà! TIN là 相信.', 'Your friend bursts into tears, after ten years! To BELIEVE is 相信.'), V('Điện thoại reo lên một tiếng cảm ơn! BẠN là 你.', 'The telephone rings its thanks! YOU is 你.')], got, ['我', '相信', '你']) },
];

/** Four trays: told by somebody else, believed and found wrong, a view, and seen with one's own eyes. No witness names the word of the tray. */
type Tray = 'nptrayheard' | 'nptraythought' | 'nptrayview' | 'nptraysaw';
const TRAYS: Record<Tray, { is: Both; button: Both }> = {
  nptrayheard: { is: V('Khay 听说 dành cho chuyện nghe người khác kể.', 'The 听说 tray is for what others told you.'), button: V('Khay 听说', 'The 听说 tray') },
  nptraythought: { is: V('Khay 以为 dành cho điều tưởng thế mà sai.', 'The 以为 tray is for what was believed and proved wrong.'), button: V('Khay 以为', 'The 以为 tray') },
  nptrayview: { is: V('Khay 认为 dành cho ý kiến riêng.', 'The 认为 tray is for a personal view.'), button: V('Khay 认为', 'The 认为 tray') },
  nptraysaw: { is: V('Khay 看见 dành cho điều tận mắt thấy.', 'The 看见 tray is for what somebody saw.'), button: V('Khay 看见', 'The 看见 tray') },
};
const WITNESS: { tray: Tray; name: Both; words: string[]; short: string; full: string; meant: Both }[] = [
  { tray: 'nptrayheard', name: V('Nhân chứng: bác đưa thư', 'Witness: the postman'), words: ['听说'], short: 'l3s46_wheard', full: 'l3s46_wheard_not', meant: V('Bác nói 我朋友告诉我: bạn bác KỂ lại, bác không thấy!', 'He said 我朋友告诉我: a friend TOLD him, he saw nothing!') },
  { tray: 'nptraythought', name: V('Nhân chứng: chú bán hoa', 'Witness: the florist'), words: ['以为'], short: 'l3s46_wthought', full: 'l3s46_wthought_not', meant: V('Chú nói 但是我错了: chú tưởng thế, mà NHẦM rồi!', 'He said 但是我错了: he believed it, and was WRONG!') },
  { tray: 'nptrayview', name: V('Nhân chứng: cô qua đường', 'Witness: a passer-by'), words: ['认为'], short: 'l3s46_wview', full: 'l3s46_wview_not', meant: V('Cô nói 我觉得很好看: đẹp hay không là Ý KIẾN riêng!', 'She said 我觉得很好看: whether it is beautiful is her own VIEW!') },
  { tray: 'nptraysaw', name: SISTER, words: [], short: 'l3s46_wsaw', full: 'l3s46_wsaw_not', meant: V('Chị nói 我在那儿: chị CÓ MẶT, chính mắt chị thấy!', 'She said 我在那儿: she WAS THERE and saw it herself!') },
];
let heard = 0, called: typeof WITNESS = [], stands: Tray[] = [];
const trays = (): void => { clearCloth(); stands.forEach((k, i) => show(k, X4[i], .1, .95)); };
const sortStep = (): Step => {
  const s = byEar(craft, {
    who: 'villager', kind: 'T10', words: ['听说', '以为', '认为'], from: [2.8, 4.8], folk: [], next: 'l3s46b_press', watch: FOUR, enter: () => { heard = 0; trays(); }, calm: () => { heard++; trays(); },
    spots: Object.fromEntries(SPOTS.map((d, i) => [d, { x: X4[i], z: 1, y: 3.6, button: V('Khay này', 'This tray') }])),
    say: V('Bốn nhân chứng! Người thì nghe kể, người thì tưởng nhầm, người thì nêu ý kiến. Bỏ lời từng người vào đúng khay!', 'Four witnesses! One was told, one was wrong, one has a view. Put what each of them says into the right tray!'),
    after: () => V('Bốn lời, bốn khay. Chỉ có một người tận mắt nhìn thấy!', 'Four statements, four trays. And only one of them saw it!'),
    // Every visit hears the witnesses in another order, and finds the trays in another order.
    rounds: () => { called = shuffle(WITNESS, rng); stands = shuffle(Object.keys(TRAYS) as Tray[], rng); return called.map((w): Heard => ({ line: hears(w.short, w.full), need: SPOTS[stands.indexOf(w.tray)], words: w.words, win: () => sfx.good(), next: V('Đúng khay! Mời nhân chứng tiếp theo.', 'The right tray! Next witness, please.'), wrong: id => both(TRAYS[at4(stands, id)].is, w.meant) })); },
  });
  const { go } = s;
  s.go = () => go!().map(t => ({ ...t, button: TRAYS[at4(stands, t.id!)].button }));
  return readable(Object.assign(s, { label: V('Nghe nhân chứng, rồi chọn khay', 'Listen, and choose the tray'), name: () => called[Math.min(heard, 3)]?.name ?? EDITOR }));
};

/** The sister's account again, and three sentences in type: only what she saw can be printed. A wrong one only says what is missing. */
const proofStep = (): Step => {
  const TYPE = [
    ['all', 'npsaidall', V('In “大家都来了”', 'Print “大家都来了”'), V('Chị không hề nói 大家都来了. Câu đó chỉ là lời nghe kể, chưa in được!', 'She never said 大家都来了. That was only hearsay, and it cannot be printed!')],
    ['away', 'npsaidaway', V('In “她没来”', 'Print “她没来”'), V('她没来 là “cô ấy không tới”. Nhưng cô ấy có tới, tay cầm máy ảnh!', '她没来 means that she did not come. But she was there, camera in hand!')],
    ['shot', 'npsaidshot', V('In “她给大家拍照”', 'Print “她给大家拍照”'), null],
  ] as const;
  return {
    who: 'villager', name: () => SISTER, label: V('Chọn câu có thể in', 'Choose what can be printed'), next: 'l3s46b_pig', apart: true, watch: () => FOUR, at: () => ({ x: 0, z: 1 }), hear: true, get line() { return lineOf('l3s46_wsaw'); },
    say: V('Nghe lại chị của cô Lâm: 我在那儿，她在给大家拍照。 Ba câu đã xếp chữ xong. Câu nào có người tận mắt thấy?', 'Listen to Lin’s sister once more: 我在那儿，她在给大家拍照。 Three sentences are set in type. Which one did somebody see?'),
    after: V('In được rồi! Cô Lâm có mặt, nhưng không có trong ảnh: cô đứng SAU máy ảnh!', 'That can be printed! Lin was there, and yet she is not in the picture: she stood BEHIND the camera!'),
    enter: () => { clearCloth(); place(1.7, 5.2); q.look = 0; TYPE.forEach(([, what], i) => show(what, (i - 1) * 3.4, 0)); },
    go: (): Target[] => TYPE.map(([id, , button, no], i): Target => ({ x: (i - 1) * 3.4, z: 1.1, reach: 1.25, y: 3.5, id, poor: !!no, button, act: () => {
      if (no) { sfx.thud(); q.msg = no; paint(); return; }
      burst((i - 1) * 3.4, 1.6, .4, 40, GOLD); sfx.win(); solved(lineOf('l3s46_wsaw'));
    } })),
  };
};

const TWO: Record<string, Step> = {
  l3s46b_intro: press(halves(tell({
    who: 'villager', name: () => SISTER, line: () => 'l3s46_everyone', next: 'l3s46b_teach1', watch: ROOM,
    enter: () => { fresh(); show('npfront', -1.75, -3.4, .68); editor(.2, -2.6, { r: .2 }); sister(1.3, -2.5, { r: -.1 }); pig(2.5, -2.6, { r: -.4 }); place(4.9, .7); },
    text: () => V('Chị của cô Lâm nhìn trang báo rồi thở dài: chính chị cũng từng tưởng thế. Ông biên tập gãi đầu, mời hết người biết chuyện tới tòa soạn. Ai nghe kể, ai tận mắt thấy?', 'Lin’s sister looks at the page and sighs: she used to think so too. The editor scratches his head, and calls in everybody who knows something. Who was only told, and who saw it?'),
  }))),
  l3s46b_teach1: press(teach({
    who: 'sandy', next: 'l3s46b_read',
    list: [
      { ch: '楚', word: '清楚', only: PARTS.楚, say: V('Hai cái cây 木 ở trên. Viết phần dưới: 楚, rành mạch. 清 là nước trong: 清楚, RÕ RÀNG!', 'Two trees 木 are on top. Write what is below: 楚, distinct. 清 is clear water: 清楚, CLEAR!'), does: alone('npclear') },
      { ch: '听', word: '听说', only: [3, 4, 5, 6], say: V('Cái miệng 口 ở bên trái. Viết 斤: 听, NGHE. Nghe người khác nói 说: 听说, NGHE NÓI!', 'A mouth 口 is on the left. Write 斤: 听, to HEAR. What others say 说: 听说, to HEAR SAY!'), does: alone('npheard') },
      { ch: '实', word: '其实', only: PARTS.实, say: V('Mái nhà 宀 ở trên. Viết 头 ở dưới: 实, SỰ THẬT. 其实, THẬT RA!', 'A roof 宀 is on top. Write 头 below: 实, REAL. 其实, ACTUALLY!'), does: alone('nphome') },
      { ch: '为', word: '以为', say: V('Bốn nét: 为. Coi là thế, mà hóa ra không phải: 以为, TƯỞNG!', 'Four strokes: 为. You took it to be so, and it was not: 以为, to THINK by mistake!'), does: alone('npbehind') },
    ],
    after: V('听说 là nghe người khác kể. 以为 là mình tưởng, mà nhầm mất rồi!', '听说 is what others tell you. 以为 is what you thought, and got wrong!'),
  })),
  l3s46b_read: press(readTo({
    who: 'sandy', name: V('Sổ tay phóng viên', 'The reporter’s pad'), label: V('Đọc rồi tới đúng chỗ', 'Read and go there'), button: V('Ghi ở đây', 'Note it here'), words: ['清楚', '听说', '其实', '以为'], row: TALK, next: 'l3s46b_hear1',
    say: V('Phóng viên ghi vội bốn câu, quên ghi của ai. Đọc rồi tìm đúng người nói!', 'The reporter jotted down four lines, but not who said them. Read each one, and find the speaker!'),
    after: V('Câu nào có chủ câu nấy. Giờ nghe họ nói tận tai!', 'Every line has its speaker. Now hear them for yourself!'),
    notices: [
      { line: 'l3s46_heard', words: ['听说'], need: 'heard', meant: TOLD_B.heard, said: V('Đúng người nghe rỉ tai! Câu tiếp theo.', 'The one who was told! Next line.') },
      { line: 'l3s46_home', words: ['其实'], need: 'home', meant: TOLD_B.home, said: V('Đúng bạn ngồi ở nhà! Câu tiếp theo.', 'The one at home! Next line.') },
      { line: 'l3s46_clear', words: ['清楚'], need: 'clear', meant: TOLD_B.clear, said: V('Đúng lời nói rối như tơ! Còn một câu.', 'The tangled words! One line left.') },
      { line: 'l3s46_gone', words: ['以为'], need: 'behind', meant: TOLD_B.behind, said: V('', '') },
    ],
  })),
  l3s46b_hear1: press(hearFour({
    row: moved(TALK, ['clear', 'behind', 'home', 'heard']), calls: TALK_CALLS, next: 'l3s46b_ink1', name: () => CALLER, stand: () => {},
    label: V('Nghe rồi tìm đúng người', 'Listen and find who it is'), button: V('Người này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Ông biên tập bật máy ghi âm. Nghe rồi tới đúng người!', 'The editor plays his recordings. Listen, and go to the right one!'),
    after: V('Ghi âm khớp hết với sổ tay. Nhưng sổ tay lại dính mực...', 'The recordings match the notes. But there is ink on the notes...'),
  })),
  l3s46b_ink1: press(mend({
    who: 'tripitaka', words: ['清楚', '听说', '其实', '以为'], trace: true, hide: true, next: 'l3s46b_teach2',
    get only() { return { 楚: PARTS.楚, 听: [3, 4, 5, 6], 实: PARTS.实, ...gaps({ 为: [2, 3] }) }; },
    holes: [
      { hz: '说清楚', at: 2, caption: V('nói cho rõ', 'say it clearly'), line: '清楚' },
      { hz: '我听说', at: 1, caption: V('mình nghe nói', 'I hear'), line: '听说' },
      { hz: '其实在家', at: 1, caption: V('thật ra ở nhà', 'at home, actually'), line: '其实' },
      { hz: '我以为', at: 2, caption: V('mình cứ tưởng', 'I thought'), line: '以为' },
    ],
    say: i => [V('Lọ mực đổ lên sổ tay phóng viên! “Nói cho rõ”: thiếu 楚.', 'The ink pot tipped over the reporter’s pad! “Say it clearly”: 楚 is missing.'), V('“Mình nghe nói”: thiếu 听.', '“I hear”: 听 is missing.'), V('“Thật ra ở nhà”: thiếu 实.', '“At home, actually”: 实 is missing.'), V('“Mình cứ tưởng”: thiếu 为.', '“I thought”: 为 is missing.')][i],
    after: V('Sổ tay sạch rồi. Ông biên tập nhờ bạn đi hỏi chuyện từng người!', 'The pad is clean. The editor asks you to do the interviews!'),
  })),
  l3s46b_teach2: press(teach({
    who: 'tripitaka', next: 'l3s46b_signs',
    list: [
      { ch: '认', word: '认为', say: V('Lời 讠, thêm một người 人: 认, nhận ra. 认为 là ý của mình: CHO RẰNG!', 'Speech 讠 and a person 人: 认, to recognise. 认为 is your own view: to THINK so!'), does: alone('npask') },
      { ch: '相', word: '相信', only: PARTS.相, say: V('Cây 木 ở bên trái. Viết con mắt 目: 相, với nhau. Thêm 信: 相信, TIN!', 'A tree 木 is on the left. Write an eye 目: 相, each other. With 信: 相信, to BELIEVE!'), does: alone('nptrust') },
      { ch: '看', word: '看来', only: PARTS.看, say: V('Bàn tay che ở trên. Viết con mắt 目 ở dưới: 看, NHÌN. Nhìn thế này thì: 看来, XEM RA!', 'A hand shades the brow. Write the eye 目 below: 看, to LOOK. From the look of it: 看来, it SEEMS!'), does: alone('npgone') },
    ],
    after: V('认为 là ý kiến, 以为 là tưởng nhầm. Khác nhau có một chữ thôi!', '认为 is a view, 以为 is a mistake. One character makes the difference!'),
  })),
  l3s46b_signs: press(impostor({
    who: 'sandy', words: ['认为', '相信', '看来', '听说'], next: 'l3s46b_hear2',
    say: V('Bát Giới xếp chữ dưới ảnh nhân chứng, và xếp sai một tấm. Tấm nào?', 'Pigsy set the lines for the witness photos, and got one wrong. Which?'),
    after: V('Ảnh nào lời nấy. Lên băng ghi âm thôi!', 'Every photo has its line. On with the recordings!'),
    rounds: [
      { said: V('Đúng! Nhà này thì phải là 看来他不在. Thêm lượt nữa.', 'Right! For this house it is 看来他不在. Once more.'), stands: [
        { hz: '我相信你', under: thing('npgone', .95), lies: true, truth: '看来他不在', said: lineOf('l3s46_seems'), words: ['相信', '看来'] },
        { hz: '你认为呢', under: thing('npask', .95), no: V('Chìa micro ra hỏi ý bạn: 你认为呢 đúng rồi.', 'A microphone, and a question to you: 你认为呢 is right.'), words: ['认为'] },
        { hz: '听说他来了', under: thing('npheard', .95), no: V('Rỉ tai nhau: 听说 đúng rồi.', 'One whispers to the other: 听说 is right.'), words: ['听说'] },
      ] },
      { said: V('Đúng! Người chìa micro nói 你认为呢. Lượt cuối.', 'Right! The one with the microphone says 你认为呢. Last one.'), stands: [
        { hz: '看来他不在', under: thing('npgone', .95), no: V('Cửa đóng, đèn tắt: 看来他不在 đúng rồi.', 'A shut door and a dark window: 看来他不在 is right.'), words: ['看来'] },
        { hz: '看来他不在', under: thing('npask', .95), lies: true, truth: '你认为呢', said: lineOf('l3s46_think'), words: ['看来', '认为'] },
        { hz: '我相信你', under: thing('nptrust', .95), no: V('Nắm tay nhau, có trái tim: 我相信你 đúng rồi.', 'Hand in hand, with a heart: 我相信你 is right.'), words: ['相信'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '听说他来了', under: thing('npheard', .95), no: V('Rỉ tai nhau: 听说 đúng rồi.', 'One whispers to the other: 听说 is right.'), words: ['听说'] },
        { hz: '看来他不在', under: thing('npgone', .95), no: V('Cửa đóng, đèn tắt: 看来他不在 đúng rồi.', 'A shut door and a dark window: 看来他不在 is right.'), words: ['看来'] },
        { hz: '你认为呢', under: thing('nptrust', .95), lies: true, truth: '我相信你', said: lineOf('l3s46_trust'), words: ['认为', '相信'] },
      ] },
    ],
  })),
  l3s46b_hear2: press(hearFour({
    row: VIEWS, calls: VIEW_CALLS, next: 'l3s46b_say', name: () => CALLER, stand: () => {},
    label: V('Nghe rồi tìm đúng cảnh', 'Listen and find the scene'), button: V('Cảnh này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Cuộn băng thứ hai. Nghe rồi tới đúng cảnh!', 'The second tape. Listen, and go to the right scene!'),
    after: V('Tin, đoán, hay hỏi ý: bạn phân biệt được hết!', 'Belief, guess or question: you can tell them all apart!'),
  })),
  l3s46b_say: press(counted(() => { turnB.n = 0; }, errands(beside(asking(turnB, ['npheard', 'npgone', 'npclear'])), {
    who: 'wukong', words: ['请', '说', '清楚', '以为', '你', '走', '我', '相信'], whole: true, next: 'l3s46b_ink2',
    after: V('Người bạn cười tươi, và viết hẳn tên mình vào danh sách nhân chứng.', 'Your friend beams, and signs the list of witnesses.'), rounds: TALK_ASKS,
  }))),
  l3s46b_ink2: press(mend({
    who: 'tripitaka', words: ['认为', '相信', '看来'], hide: true, next: 'l3s46b_sort',
    get only() { return { 相: PARTS.相, 信: PARTS.信, 看: PARTS.看, ...gaps({ 认: [2, 3], 为: [2, 3], 来: [4, 5, 6] }) }; },
    holes: [
      { hz: '你认为呢', at: [1, 2], caption: V('bạn nghĩ sao', 'what do you think'), line: '认为' },
      { hz: '我相信你', at: [1, 2], caption: V('mình tin bạn', 'I believe you'), line: '相信' },
      { hz: '看来不在', at: [0, 1], caption: V('xem ra không có nhà', 'it seems nobody is in'), line: '看来' },
    ],
    say: i => [V('Chép lại lời khai, từ trí nhớ! “Bạn nghĩ sao”: 认, rồi 为.', 'Write up the interviews, by heart! “What do you think”: 认, then 为.'), V('“Mình tin bạn”: 相, rồi 信.', '“I believe you”: 相, then 信.'), V('“Xem ra không có nhà”: 看, rồi 来.', '“It seems nobody is in”: 看, then 来.')][i],
    after: V('Đủ lời khai rồi. Giờ xếp vào khay: ai biết chuyện bằng cách nào?', 'All written up. Now for the trays: how does each of them know?'),
  })),
  l3s46b_sort: press(sortStep()),
  l3s46b_press: press(proofStep()),
  l3s46b_pig: press(readable(lies({
    words: ['其实', '看来', '听说', '相信'], next: 'l3s46b_end',
    say: V('Lượt hai: các cảnh đã đổi chỗ, và Bát Giới ra làm chứng. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: the scenes have changed places, and Pigsy takes the stand. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới khai: bánh tự biến mất. Khóe miệng còn dính vụn.', 'Pigsy testifies that the cake vanished by itself. There are crumbs on his chin.'),
    rounds: [
      { line: lineOf('l3s46_seems'), honest: true, words: ['看来'], no: V('Cửa đóng, đèn tắt, thư chất đống: 看来他不在 là đúng!', 'A shut door, a dark window, a pile of post: 看来他不在 is true!'), scene: () => show('npgone', 1.4, .1) },
      { line: lineOf('l3s46_heard'), honest: true, words: ['听说'], no: V('Người này được rỉ tai: 我听说他来了 là đúng!', 'This one was told in a whisper: 我听说他来了 is true!'), scene: () => show('npheard', 1.4, .1) },
      { line: lineOf('l3s46_home'), honest: false, words: ['其实'], no: V('Nhà này không có ai, sao lại 其实我在家 được!', 'There is nobody in this house, so it cannot be 其实我在家!'), scene: () => show('npgone', 1.4, .1) },
      { line: lineOf('l3s46_trust'), honest: false, words: ['相信'], no: V('Đây là lời nói rối như tơ, chẳng ai nói 我相信你 cả!', 'These are only tangled words. Nobody says 我相信你 here!'), scene: () => show('npclear', 1.4, .1) },
    ],
  }))),
  l3s46b_end: press({
    who: 'wukong', read: true, apart: true, next: 'l3s46c_intro', watch: () => ROOM, card: () => wonCard(NEWS_B, g),
    enter: () => { show('npfixed', -2.9, -3.5, .95); editor(-.9, -2.6, { r: .3, mood: 'cheer' }); sister(.8, -2.4, { r: -.1, mood: 'cheer' }); pig(2.3, -2.5, { r: -.3 }); place(4.9, .6); tomorrow(...NEWS_B); sfx.win(); },
    say: V('Đã sửa xong: chuyện nghe kể và chuyện tưởng nhầm đều bị gạch. Ông biên tập quyết định in lại trang nhất! Nghỉ ở đây hay làm bản in mới?', 'The corrections are in: hearsay and mistakes are crossed out. The editor will print page one again! Rest here, or start on the new edition?'),
  }),
};

// ---- Chapter 46C: The second edition -----------------------------------------------------------------------------------------------------------
const EVENTS: Row = {
  back: one(0, 'npback', 'Cô ấy đi, rồi lại quay về: 后来她回来了.', 'She goes away, and then she returns: 后来她回来了.', .95),
  happen: one(1, 'nphappen', 'Rầm! Ai cũng giơ tay kinh ngạc: 发生.', 'Crash! Everybody throws up their hands: 发生.', .95),
  tv: one(2, 'nptv', 'Đây là bản tin trên ti vi. Không ai nhắc tới nó.', 'This is the news on television. Nobody spoke of it.', .95),
  just: one(3, 'npjustnow', 'Cửa còn mở, dấu chân còn ướt: 刚才.', 'The door still open, the footprints still wet: 刚才.', .95),
};
const TOLD_C = {
  happen: V('Câu này là 发生了什么: đã XẢY RA chuyện gì?', 'It says 发生了什么: what HAPPENED?'), back: V('Câu này là 后来她回来了: VỀ SAU cô ấy đã quay lại.', 'It says 后来她回来了: LATER she came back.'), just: V('Câu này là 刚才谁来了: VỪA NÃY ai tới vậy?', 'It says 刚才谁来了: who came JUST NOW?'),
};
const EVENT_CALLS: Call[] = [
  { need: 'just', words: ['刚才'], short: 'l3s46_just', full: 'l3s46_just_not', meant: TOLD_C.just },
  { need: 'back', words: ['后来'], short: 'l3s46_back', full: 'l3s46_back_not', meant: TOLD_C.back },
  { need: 'happen', words: ['发生'], short: 'l3s46_happen', full: 'l3s46_happen_not', meant: TOLD_C.happen },
];
const TIMES: Row = {
  how: one(0, 'nphow', 'Hai bạn chào nhau, hỏi thăm mấy ngày gần đây: 最近.', 'Two friends greet each other and ask about the last few days: 最近.', .95),
  city: one(1, 'npcity', 'Từ nhà nhỏ tới nhà cao tầng: 发展.', 'From a small house to tall towers: 发展.', .95),
  just: one(2, 'npjustnow', 'Đây là dấu chân ướt trước cửa. Không ai nhắc tới nó.', 'These are the wet footprints at the door. Nobody spoke of them.', .95),
  soon: one(3, 'npsoon', 'Đồng hồ mới nhích một chút, bạn ấy đã chạy tới: 不久.', 'The clock has hardly moved, and here he comes running: 不久.', .95),
};
const TIME_CALLS: Call[] = [
  { need: 'city', words: ['发展'], short: 'l3s46_city', full: 'l3s46_city_not', meant: V('城市发展很快: thành phố PHÁT TRIỂN rất nhanh.', '城市发展很快: the city is DEVELOPING fast.') },
  { need: 'soon', words: ['不久'], short: 'l3s46_soon', full: 'l3s46_soon_not', meant: V('不久他就来了: CHẲNG BAO LÂU thì bạn ấy tới.', '不久他就来了: BEFORE LONG he came.') },
  { need: 'how', words: ['最近'], short: 'l3s46_how', full: 'l3s46_how_not', meant: V('你最近好吗: DẠO NÀY bạn khỏe không?', '你最近好吗: how have you been LATELY?') },
];

const turnC = { n: 0 }, GOOD_C = ['npjustnow', 'npcity', 'npplatewho'] as const, BAD_C = ['cat', 'apples', 'npplatecake'] as const;
const EDITION_ASKS: Errand[] = [
  { slots: [['明年', '刚才'], ['谁', '大熊猫'], ['睡了', '来了']], want: ['刚才', '谁', '来了'], about: ['刚才', '谁', '来'], line: lineOf('l3s46_just'), does: acts(turnC, GOOD_C, BAD_C),
    say: V('Cửa nhà in mở toang, sàn đầy dấu chân ướt! Hỏi: VỪA NÃY AI TỚI VẬY?', 'The door is wide open, and there are wet footprints on the floor! Ask: WHO CAME JUST NOW?'), said: V('Chỉ có một xấp ảnh cũ để lại: con phố này năm xưa, và bây giờ!', 'Whoever it was left some old photos: this very street long ago, and now!'),
    gag: got => told(got.join(''), `${{ 刚才: 'Vừa nãy', 明年: 'Sang năm' }[got[0]]} ${{ 谁: 'ai', 大熊猫: 'gấu trúc' }[got[1]]} ${{ 来了: 'tới', 睡了: 'ngủ' }[got[2]]} rồi${got[1] === '谁' ? '?' : '.'}`, got[1] === '谁' ? `Who ${{ 来了: 'came', 睡了: 'slept' }[got[2]]} ${{ 刚才: 'just now', 明年: 'next year' }[got[0]]}?` : `The panda ${{ 来了: 'came', 睡了: 'slept' }[got[2]]} ${{ 刚才: 'just now', 明年: 'next year' }[got[0]]}.`, [
      V('Sang năm đã tới đâu mà biết! VỪA NÃY là 刚才.', 'Next year is not here yet, so who can tell! JUST NOW is 刚才.'), V('Dấu chân bé thế này, gấu trúc nào đi vừa! AI là 谁.', 'No panda has feet as small as that! WHO is 谁.'), V('Cả nhà in nhón chân đi cho khẽ. TỚI là 来.', 'The whole press room goes on tiptoe. To COME is 来.')], got, ['刚才', '谁', '来了']) },
  { slots: [['城市', '蛋糕'], ['起床', '发展'], ['很快', '很晚']], want: ['城市', '发展', '很快'], about: ['城市', '发展', '快'], line: lineOf('l3s46_city'), does: acts(turnC, GOOD_C, BAD_C),
    say: V('Năm xưa một mái nhà, bây giờ nhà cao tầng! Nói: THÀNH PHỐ PHÁT TRIỂN RẤT NHANH!', 'One roof long ago, and towers now! Say: THE CITY IS DEVELOPING FAST!'), said: V('Ông ghi ngay vào trang hai. Còn trang nhất? Dòng tít cũ phải bỏ, thay bằng một câu hỏi!', 'That goes on page two. And page one? The old headline must go, and a question takes its place!'),
    gag: got => told(got.join(''), `${{ 城市: 'Thành phố', 蛋糕: 'Bánh kem' }[got[0]]} ${{ 发展: 'phát triển', 起床: 'ngủ dậy' }[got[1]]} rất ${{ 很快: 'nhanh', 很晚: 'muộn' }[got[2]]}.`, `The ${{ 城市: 'city', 蛋糕: 'cake' }[got[0]]} ${{ 发展: 'develops', 起床: 'gets up' }[got[1]]} very ${{ 很快: 'fast', 很晚: 'late' }[got[2]]}.`, [
      V('Cái bánh nở phồng tới trần nhà! THÀNH PHỐ là 城市.', 'The cake swells up to the ceiling! The CITY is 城市.'), V('Cả khu phố vươn vai, ngáp một cái rõ to. PHÁT TRIỂN là 发展.', 'All the houses stretch and yawn. To DEVELOP is 发展.'), V('Nhà cao tầng nhìn đồng hồ, ngượng quá. NHANH là 快.', 'The towers look at the clock and blush. FAST is 快.')], got, ['城市', '发展', '很快']) },
  { slots: [['谁', '猫'], ['吃的', '拍的'], ['蛋糕', '照片']], want: ['谁', '拍的', '照片'], about: ['谁', '拍照', '照片'], line: lineOf('l3s46_who'), does: acts(turnC, GOOD_C, BAD_C),
    say: V('Đọc tít mới cho ông biên tập chép: AI ĐÃ CHỤP TẤM ẢNH?', 'Dictate the new headline to the editor: WHO TOOK THE PICTURE?'),
    gag: got => told(got.join(''), got[0] === '谁' ? `Ai đã ${{ 拍的: 'chụp', 吃的: 'ăn' }[got[1]]} ${{ 照片: 'tấm ảnh', 蛋糕: 'cái bánh' }[got[2]]}?` : `${{ 照片: 'Tấm ảnh', 蛋糕: 'Cái bánh' }[got[2]]} do con mèo ${{ 拍的: 'chụp', 吃的: 'ăn' }[got[1]]}.`, got[0] === '谁' ? `Who ${{ 拍的: 'photographed', 吃的: 'ate' }[got[1]]} the ${{ 照片: 'picture', 蛋糕: 'cake' }[got[2]]}?` : `The ${{ 照片: 'picture', 蛋糕: 'cake' }[got[2]]} that the cat ${{ 拍的: 'took', 吃的: 'ate' }[got[1]]}.`, [
      V('Con mèo ưỡn ngực đòi ký tên! AI là 谁.', 'The cat puffs up its chest and wants to sign! WHO is 谁.'), V('Bát Giới vội giấu tay ra sau lưng. CHỤP là 拍.', 'Pigsy quickly hides his hands behind his back. To TAKE a picture is 拍.'), V('Bát Giới đỏ mặt: “Đừng in chuyện đó!” TẤM ẢNH là 照片.', 'Pigsy turns red: “Do not print that!” The PICTURE is 照片.')], got, ['谁', '拍的', '照片']) },
];

/** Four days, each with its calendar leaf or its clock, hung in another order for each line. */
type Day = 'npdayone' | 'npdaytwo' | 'npdaylate' | 'npdaynow';
const INORDER: readonly Day[] = ['npdayone', 'npdaytwo', 'npdaylate', 'npdaynow'];
const HUNG: readonly (readonly Day[])[] = [['npdaytwo', 'npdaynow', 'npdayone', 'npdaylate'], ['npdaylate', 'npdayone', 'npdaynow', 'npdaytwo'], ['npdaynow', 'npdaytwo', 'npdaylate', 'npdayone'], ['npdaylate', 'npdaynow', 'npdayone', 'npdaytwo']];
const DAY_IS: Record<Day, Both> = {
  npdayone: V('Tờ lịch số 1: chính hôm chụp ảnh.', 'Leaf number 1: the very day of the picture.'), npdaytwo: V('Tờ lịch số 3: mới hai ngày sau, báo vừa ra.', 'Leaf number 3: only two days on, and the paper is out.'),
  npdaylate: V('Tờ lịch số 365: tận một năm sau, tít bị gạch.', 'Leaf number 365: a whole year on, and the headline is crossed out.'), npdaynow: V('Cái đồng hồ: mới vài phút trước, dấu chân còn ướt.', 'A clock: only minutes ago, and the footprints are wet.'),
};
const LINE_UP: { day: Day; words: string[]; short: string; full: string; meant: Both }[] = [
  { day: 'npdayone', words: ['发生'], short: 'l3s46_that', full: 'l3s46_that_not', meant: V('那天发生了一件事: HÔM ĐÓ xảy ra một chuyện.', '那天发生了一件事: something happened THAT DAY.') },
  { day: 'npdaylate', words: ['后来'], short: 'l3s46_change', full: 'l3s46_change_not', meant: V('后来新闻变了: VỀ SAU tin ấy đổi.', '后来新闻变了: LATER the news changed.') },
  { day: 'npdaytwo', words: ['不久'], short: 'l3s46_first', full: 'l3s46_first_not', meant: V('不久就有了新闻: CHẲNG BAO LÂU đã có tin.', '不久就有了新闻: BEFORE LONG it was in the news.') },
  { day: 'npdaynow', words: ['刚才'], short: 'l3s46_just', full: 'l3s46_just_not', meant: V('刚才谁来了: VỪA NÃY ai tới?', '刚才谁来了: who came JUST NOW?') },
];
let hung = 0;
const days = (row: readonly Day[]): void => { clearCloth(); row.forEach((k, i) => show(k, X4[i], .1, .95)); };
const timeStep = (): Step => {
  const s = byEar(craft, {
    who: 'villager', kind: 'T10', words: ['发生', '后来', '不久', '刚才'], from: [2.8, 4.8], folk: [], next: 'l3s46c_press', watch: FOUR, enter: () => { hung = 0; days(HUNG[0]); }, calm: () => { hung++; days(HUNG[hung]); },
    spots: Object.fromEntries(SPOTS.map((d, i) => [d, { x: X4[i], z: 1, y: 3.3, button: V('Chuyện này', 'This one') }])),
    say: V('Bốn tấm hình, bốn lúc khác nhau: xem tờ lịch ở góc! Nghe ông biên tập kể, rồi chọn đúng tấm!', 'Four pictures, four moments: look at the calendar in the corner! Listen to the editor, and choose the right one!'),
    after: () => V('Xếp đúng thứ tự rồi: hôm đó, chẳng bao lâu, về sau, vừa nãy. Giờ thì lên khuôn!', 'All in order now: that day, before long, later on, just now. Time to go to press!'),
    rounds: () => LINE_UP.map((d, r): Heard => ({
      line: hears(d.short, d.full), need: SPOTS[HUNG[r].indexOf(d.day)], words: d.words, next: V('Đúng lúc đó! Gió thổi, mấy tấm hình đổi chỗ. Nghe tiếp!', 'That was the moment! A gust, and the pictures change places. Listen on!'),
      win: () => { sfx.good(); if (r === LINE_UP.length - 1) { days(INORDER); burst(0, 2.4, .4, 40, GOLD, 5); } }, wrong: id => both(DAY_IS[at4(HUNG[r], id)], d.meant),
    })),
  });
  return readable(Object.assign(s, { label: V('Nghe chữ chỉ thời gian', 'Listen for the time word'), name: () => EDITOR }));
};

/** The new headline goes into the press, two pulls bring the sheet out, and its back is a notice. A wrong headline only says what it says. */
const rollStep = (): Step => {
  let phase: 'plate' | 'pull' | 'turn' = 'plate', pulls = 0, busy = false;
  const PLATES = [
    ['who', 'npplatewho', -3.4, V('Tít “谁拍的照片”', '“谁拍的照片”'), null],
    ['cake', 'npplatecake', 0, V('Tít “谁吃的蛋糕”', '“谁吃的蛋糕”'), V('谁吃的蛋糕: “Ai đã ăn cái bánh?” Bát Giới xin đừng in!', '谁吃的蛋糕: “Who ate the cake?” Pigsy begs you not to print it!')],
    ['all', 'npplateall', 3.4, V('Tít “大家都来了”', '“大家都来了”'), V('大家都来了: đây là tít cũ. Giờ ai cũng biết nó sai rồi!', '大家都来了: that is the old headline, and we know now that it is wrong!')],
  ] as const, OUT = ['nprolla', 'nprollb', 'nprollc'] as const;
  const lay = (): void => { clearCloth(); if (phase === 'plate') for (const [, what, x] of PLATES) show(what, x, 0); else show(OUT[pulls], 0, -.4, 1.1); };
  const tellIt = (m: Both): void => { q.msg = m; paint(); };
  return {
    who: 'villager', name: () => EDITOR, label: V('Đổi tít rồi chạy máy in', 'Change the headline and run the press'), next: 'l3s46c_pig', apart: true, watch: () => FOUR, at: () => ({ x: 0, z: 1 }), get line() { return lineOf('l3s46_who'); },
    say: () => ({
      plate: V('Tít mới là một câu hỏi: ai đã chụp tấm ảnh? Lấy đúng khuôn chữ!', 'The new headline is a question: who took the picture? Take the right plate!'),
      pull: V('Khuôn đã vào máy. Kéo cần gạt cho tờ báo chạy ra!', 'The plate is in. Pull the lever, and let the sheet run out!'),
      turn: V('Bản in mới nóng hổi! Ơ, mặt sau cũng có chữ. Lật lại xem!', 'The new edition, still warm! But there is something on the back. Turn it over!'),
    })[phase],
    after: V('Mặt sau là một tờ thông báo: “Tấm ảnh tiếp theo, mời mọi người cùng tới!”', 'The back is a notice: “For the next photo, everybody is asked to come!”'),
    enter: () => { phase = 'plate'; pulls = 0; busy = false; place(1.7, 5.2); q.look = 0; lay(); },
    go: (): Target[] => busy ? [] : phase === 'plate' ? PLATES.map(([id, , x, button, no]): Target => ({ x, z: 1.1, reach: 1.25, y: 3.5, id, poor: !!no, button, act: () => {
      if (no) { sfx.thud(); tellIt(no); return; }
      sfx.good(); burst(x, 1.6, .4, 34, GOLD); busy = true; tellIt(V('Đúng rồi! Khuôn chữ trượt vào máy...', 'That is it! The plate slides into the press...')); later(1.6, () => { busy = false; phase = 'pull'; lay(); place(0, 5.2); q.look = 0; paint(); });
    } })) : [{ x: 2.4, z: 1.1, reach: 1.4, y: 3.6, id: phase === 'pull' ? 'lever' : 'sheet', button: phase === 'pull' ? V('Kéo cần gạt', 'Pull the lever') : V('Lật tờ báo', 'Turn the sheet over'), act: () => {
      if (phase === 'turn') { clearCloth(); show('npnotice', 0, -.4, 1.1); burst(0, 2, .4, 44, GOLD, 5); sfx.win(); solved(lineOf('l3s46_next')); return; }
      pulls++; lay(); burst(0, 1.2, .5, 18, [0xf4ecd6, 0xd8dde6]); sfx.good(); if (pulls === 2) phase = 'turn';
      tellIt(pulls === 1 ? V('Rầm rầm... Nửa tờ báo đã ló ra. Kéo thêm lần nữa!', 'Rattle, rattle... Half a sheet is out. Pull once more!') : V('Cả tờ báo đã ra! “Ai đã chụp tấm ảnh?”', 'The whole sheet is out! “Who took the picture?”'));
    } }],
  };
};

const THREE: Record<string, Step> = {
  l3s46c_intro: press(halves(tell({
    who: 'villager', name: () => EDITOR, line: () => 'l3s46_happen', next: 'l3s46c_teach1', watch: ROOM,
    enter: () => { fresh(); show('npfixed', -1.9, -3.4, .85); editor(.2, -2.6, { r: -.3 }); sister(1.3, -2.4, { r: -.2, mood: 'wave' }); pig(2.5, -2.5, { r: -.4 }); place(4.9, .7); },
    text: () => V('Ông biên tập xắn tay áo làm lại trang nhất. Nhưng chuyện nào trước, chuyện nào sau? Hôm chụp ảnh, hôm báo ra, rồi mấy phút trước có ai vừa ghé nhà in... Phải kể lại từ đầu!', 'The editor rolls up his sleeves to make page one again. But what came first, and what came later? The day of the picture, the day of the paper, and somebody at the door only minutes ago... Tell it from the start!'),
  }))),
  l3s46c_teach1: press(teach({
    who: 'sandy', next: 'l3s46c_read',
    list: [
      { ch: '发', word: '发生', say: V('Năm nét: 发, nảy ra. 生 là sinh ra. Chuyện tự nảy ra: 发生, XẢY RA!', 'Five strokes: 发, to come out. 生 is to be born. A matter comes to be: 发生, to HAPPEN!'), does: alone('nphappen') },
      { ch: '后', word: '后来', say: V('Sáu nét: 后, SAU. Kể tiếp chuyện đã qua: 后来, VỀ SAU!', 'Six strokes: 后, AFTER. To go on with a story of the past: 后来, LATER ON!'), does: alone('npback') },
      { ch: '刚', word: '刚才', only: PARTS.刚, say: V('Viết con dao 刂 ở bên phải: 刚, VỪA mới. 刚才, VỪA NÃY, mấy phút trước!', 'Write the knife 刂 on the right: 刚, JUST. 刚才, JUST NOW, minutes ago!'), does: alone('npjustnow') },
    ],
    after: V('刚才 là mấy phút trước. 后来 là một lúc sau, trong chuyện đã qua.', '刚才 is minutes ago. 后来 is some time after, in a story of the past.'),
  })),
  l3s46c_read: press(readTo({
    who: 'sandy', name: V('Giấy ghim trên tường', 'A note on the wall'), label: V('Đọc rồi tới đúng chỗ', 'Read and go there'), button: V('Ghim ở đây', 'Pin it here'), words: ['发生', '后来', '刚才'], row: EVENTS, next: 'l3s46c_hear1',
    say: V('Ông biên tập ghim giấy lên tường để nhớ chuyện. Đọc rồi ghim đúng tấm hình!', 'The editor pins up notes to keep the story straight. Read each one, and pin it to the right picture!'),
    after: V('Tường kín giấy rồi. Ông bắt đầu kể thành lời!', 'The wall is full. Now he tells it aloud!'),
    notices: [
      { line: 'l3s46_happen', words: ['发生'], need: 'happen', meant: TOLD_C.happen, said: V('Đúng chỗ ai cũng giơ tay! Tờ tiếp theo.', 'Where all the hands are up! Next note.') },
      { line: 'l3s46_just', words: ['刚才'], need: 'just', meant: TOLD_C.just, said: V('Đúng dấu chân còn ướt! Còn một tờ.', 'The wet footprints! One note left.') },
      { line: 'l3s46_back', words: ['后来'], need: 'back', meant: TOLD_C.back, said: V('', '') },
    ],
  })),
  l3s46c_hear1: press(hearFour({
    row: moved(EVENTS, ['happen', 'just', 'back', 'tv']), calls: EVENT_CALLS, next: 'l3s46c_ink1', name: () => EDITOR, stand: () => {},
    label: V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), button: V('Hình này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Máy in ầm ầm, ông biên tập phải nói to. Nghe rồi tới đúng hình!', 'The press roars, and the editor has to shout. Listen, and go to the right picture!'),
    after: V('Ồn thế mà bạn vẫn nghe ra. Đúng là dân nhà báo!', 'You heard it through all that noise. You belong here!'),
  })),
  l3s46c_ink1: press(mend({
    who: 'tripitaka', words: ['发生', '后来', '刚才'], trace: true, hide: true, next: 'l3s46c_teach2',
    get only() { return { 刚: PARTS.刚, ...gaps({ 发: [2, 3, 4], 后: [3, 4, 5] }) }; },
    holes: [
      { hz: '发生什么', at: 0, caption: V('xảy ra chuyện gì', 'what happened'), line: '发生' },
      { hz: '后来呢', at: 0, caption: V('rồi về sau thì sao', 'and later on'), line: '后来' },
      { hz: '刚才谁来', at: 0, caption: V('vừa nãy ai tới', 'who came just now'), line: '刚才' },
    ],
    say: i => [V('Dấu chân ướt làm nhòe giấy ghi! “Xảy ra chuyện gì”: thiếu 发.', 'The wet feet walked over the notes! “What happened”: 发 is missing.'), V('“Rồi về sau thì sao”: thiếu 后.', '“And later on”: 后 is missing.'), V('“Vừa nãy ai tới”: thiếu 刚.', '“Who came just now”: 刚 is missing.')][i],
    after: V('Đủ chữ rồi. Còn mấy chữ chỉ thời gian nữa là kể được trọn chuyện!', 'All there again. A few more time words, and the whole story can be told!'),
  })),
  l3s46c_teach2: press(teach({
    who: 'tripitaka', next: 'l3s46c_signs',
    list: [
      { ch: '久', word: '不久', say: V('Ba nét: 久, LÂU. Thêm 不: 不久, CHẲNG BAO LÂU!', 'Three strokes: 久, LONG. With 不: 不久, BEFORE LONG!'), does: alone('npsoon') },
      { ch: '近', word: '最近', only: PARTS.近, say: V('Bước chân 辶 ở dưới. Viết 斤: 近, GẦN. Gần nhất 最: 最近, DẠO NÀY!', 'Footsteps 辶 are below. Write 斤: 近, NEAR. The nearest 最: 最近, LATELY!'), does: alone('nphow') },
      { ch: '展', word: '发展', only: PARTS.展, say: V('Mái hiên 尸 ở trên. Viết phần dưới: 展, MỞ RỘNG. 发展, PHÁT TRIỂN!', 'An awning 尸 is on top. Write what is below: 展, to SPREAD. 发展, to DEVELOP!'), does: alone('npcity') },
    ],
    after: V('不久 đứng trước 就: 不久他就来了. 最近 là mấy ngày gần đây.', '不久 likes to stand before 就: 不久他就来了. 最近 is these last few days.'),
  })),
  l3s46c_signs: press(impostor({
    who: 'sandy', words: ['不久', '最近', '发展', '后来'], next: 'l3s46c_hear2',
    say: V('Trang hai có ba tấm ảnh, và một chú thích in nhầm. Tấm nào?', 'Page two has three photos, and one wrong caption. Which?'),
    after: V('Trang hai xong rồi. Nghe nốt mấy cuộc gọi cuối nào!', 'Page two is done. Now for the last few calls!'),
    rounds: [
      { said: V('Đúng! Nhà cao tầng là 发展很快. Thêm lượt nữa.', 'Right! Tall towers: 发展很快. Once more.'), stands: [
        { hz: '后来回来了', under: thing('npback', .95), no: V('Đi rồi quay về: 后来 đúng rồi.', 'She left and returned: 后来 is right.'), words: ['后来'] },
        { hz: '你最近好吗', under: thing('npcity', .95), lies: true, truth: '发展很快', said: lineOf('l3s46_city'), words: ['最近', '发展'] },
        { hz: '不久就来了', under: thing('npsoon', .95), no: V('Đợi một chút, bạn ấy chạy tới: 不久 đúng rồi.', 'A short wait, and he comes running: 不久 is right.'), words: ['不久'] },
      ] },
      { said: V('Đúng! Bạn ấy 不久就来了. Lượt cuối.', 'Right! He 不久就来了. Last one.'), stands: [
        { hz: '你最近好吗', under: thing('nphow', .95), no: V('Hai bạn hỏi thăm nhau: 你最近好吗 đúng rồi.', 'Two friends ask after each other: 你最近好吗 is right.'), words: ['最近'] },
        { hz: '发展很快', under: thing('npcity', .95), no: V('Từ nhà nhỏ tới nhà cao tầng: 发展很快 đúng rồi.', 'From a small house to towers: 发展很快 is right.'), words: ['发展'] },
        { hz: '发展很快', under: thing('npsoon', .95), lies: true, truth: '不久就来了', said: lineOf('l3s46_soon'), words: ['发展', '不久'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '不久就来了', under: thing('nphow', .95), lies: true, truth: '你最近好吗', said: lineOf('l3s46_how'), words: ['不久', '最近'] },
        { hz: '发展很快', under: thing('npcity', .95), no: V('Từ nhà nhỏ tới nhà cao tầng: 发展很快 đúng rồi.', 'From a small house to towers: 发展很快 is right.'), words: ['发展'] },
        { hz: '后来回来了', under: thing('npback', .95), no: V('Đi rồi quay về: 后来 đúng rồi.', 'She left and returned: 后来 is right.'), words: ['后来'] },
      ] },
    ],
  })),
  l3s46c_hear2: press(hearFour({
    row: TIMES, calls: TIME_CALLS, next: 'l3s46c_say', name: () => CALLER, stand: () => {},
    label: V('Nghe rồi tìm đúng cảnh', 'Listen and find the scene'), button: V('Cảnh này', 'This one'), next1: V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.'),
    say: V('Bạn đọc gọi tới tòa soạn. Nghe rồi tới đúng cảnh!', 'Readers call the paper. Listen, and go to the right scene!'),
    after: V('Cuộc gọi nào cũng tới đúng chỗ. Cạch! Ơ, cửa vừa mở?', 'Every call found its place. Click! Was that the door?'),
  })),
  l3s46c_say: press(counted(() => { turnC.n = 0; }, errands(beside(asking(turnC, ['npjustnow', 'npcity', 'npplateall'])), {
    who: 'wukong', words: ['刚才', '谁', '来', '城市', '发展', '快', '拍照', '照片'], whole: true, next: 'l3s46c_ink2',
    after: V('谁拍的照片？ Cả nhà in im bặt. Một năm rồi mà chưa ai hỏi câu đó!', '谁拍的照片？ The whole room falls silent. In a year, nobody had asked that!'), rounds: EDITION_ASKS,
  }))),
  l3s46c_ink2: press(mend({
    who: 'tripitaka', words: ['不久', '最近', '发展'], hide: true, next: 'l3s46c_time',
    get only() { return { 最: PARTS.最, 近: PARTS.近, 展: PARTS.展, ...gaps({ 不: [2, 3], 久: [2], 发: [2, 3, 4] }) }; },
    holes: [
      { hz: '不久就来', at: [0, 1], caption: V('chẳng bao lâu thì tới', 'came before long'), line: '不久' },
      { hz: '最近好吗', at: [0, 1], caption: V('dạo này khỏe không', 'how are you lately'), line: '最近' },
      { hz: '发展很快', at: [0, 1], caption: V('phát triển rất nhanh', 'developing fast'), line: '发展' },
    ],
    say: i => [V('Viết trang hai, từ trí nhớ! “Chẳng bao lâu thì tới”: 不, rồi 久.', 'Write page two, by heart! “Came before long”: 不, then 久.'), V('“Dạo này khỏe không”: 最, rồi 近.', '“How are you lately”: 最, then 近.'), V('“Phát triển rất nhanh”: 发, rồi 展.', '“Developing fast”: 发, then 展.')][i],
    after: V('Trang hai xong. Giờ xếp bốn tấm hình của trang nhất theo thời gian!', 'Page two is done. Now put the four pictures of page one in order of time!'),
  })),
  l3s46c_time: press(timeStep()),
  l3s46c_press: press(rollStep()),
  l3s46c_pig: press(readable(lies({
    words: ['最近', '发生', '不久', '发展'], next: 'l3s46c_film',
    say: V('Lượt hai: các tấm hình đã đổi chỗ, và Bát Giới rao báo ngoài phố. Khớp thì tới 对, không khớp thì tới 不对!', 'Second pass: the pictures have changed places, and Pigsy cries the news in the street. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới bán hết báo, chỉ giữ lại tờ để gói bánh bao.', 'Pigsy sells every copy, but for the one around his bun.'),
    rounds: [
      { line: lineOf('l3s46_city'), honest: true, words: ['发展'], no: V('Nhà nhỏ thành nhà cao tầng: 城市发展很快 là đúng!', 'A small house, then towers: 城市发展很快 is true!'), scene: () => show('npcity', 1.4, .1) },
      { line: lineOf('l3s46_soon'), honest: false, words: ['不久'], no: V('Đây là một người đang đọc báo, chẳng có ai 不久就来了!', 'Somebody is reading the paper here. Nobody 不久就来了!'), scene: () => show('npreader', 1.4, .1) },
      { line: lineOf('l3s46_how'), honest: false, words: ['最近'], no: V('Ở đây chỉ có cửa mở và dấu chân, chẳng ai hỏi 你最近好吗!', 'There is only an open door and wet footprints. Nobody asks 你最近好吗!'), scene: () => show('npjustnow', 1.4, .1) },
      { line: lineOf('l3s46_happen'), honest: true, words: ['发生'], no: V('Rầm một cái, ai cũng giơ tay: 发生了什么 là đúng!', 'A crash, and all hands are up: 发生了什么 is true!'), scene: () => show('nphappen', 1.4, .1) },
    ],
  }))),
  l3s46c_film: press(halves(tell({
    who: 'villager', name: () => SISTER, line: () => 'l3s46_next', next: 'l3s46c_end', watch: ROOM,
    enter: () => { show('npnotice', -1.75, -3.3, .72); editor(.3, -2.5, { r: -.2 }); sister(1.4, -2.4, { r: -.2, mood: 'cheer' }); pig(2.6, -2.5, { r: -.4 }); place(5, .7); sfx.good(); },
    text: () => V('Chị của cô Lâm đọc tờ thông báo. Ủy ban thị trấn có danh sách tất cả những người được mời chụp tấm ảnh tiếp theo. Ở dòng “người chụp ảnh”, đã có ai đó ký tên rồi!', 'Lin’s sister reads the notice out. The town office has a list of every person invited to the next picture. And on the line for the photographer, somebody has already signed!'),
  }))),
  l3s46c_end: press({
    who: 'wukong', read: true, apart: true, next: 'l3s47a_intro', watch: () => ROOM, card: () => wonCard(NEWS_C, g),
    buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('l3s46a_intro') }],
    enter: () => { show('npedition', -2, -3.4, .9); editor(.2, -2.5, { r: .2, mood: 'cheer' }); sister(1.3, -2.4, { r: -.1, mood: 'cheer' }); pig(2.5, -2.5, { r: -.3, mood: 'cheer' }); place(4.9, .7); tomorrow(...NEWS_C); sfx.win(); },
    say: V('Sáng nay cả thị trấn đọc một câu hỏi: “Ai đã chụp tấm ảnh?” Câu trả lời nằm trong danh sách ở ủy ban. Mai mình tới đó nhé!', 'This morning the whole town reads one question: “Who took the picture?” The answer is on a list at the town office. To be continued!'),
  }),
};

for (const [steps, from] of [[ONE, 'l3s46a_intro'], [TWO, 'l3s46b_intro'], [THREE, 'l3s46c_intro']] as const) onMeadow(steps, from, V('Mọi người đều đã đến', 'Everyone was there'));
