// Who Will You Become? (design/stage-14-plan.md): Stage 14, on from the homework at the end of Stage 13. The Word-Eater has never thought
// further than its next meal. Chapter 1 asks which pupil it is, chapter 2 how old it is, chapter 3 what it can do.
import { say, sfx } from '../audio';
import { lineOf } from '../content/content';
import type { Both } from '../game/types';
import { PARTS, wonCard } from '../play/cards';
import { WIDE, byEar, type Heard, type Spot } from '../play/craft';
import { fresh, poof } from '../play/feedback';
import { about, readable } from '../play/listen';
import { hour, onMeadow, place } from '../play/meadow/life';
import { speech, tomorrow } from '../play/meadow/support';
import { later } from '../play/meadow/timers';
import { mend } from '../play/mend';
import { order as errands } from '../play/order';
import { V, g, me, q, to, type Step } from '../play/play';
import { child, put, shine, show } from '../play/props';
import { ROOM, close } from '../play/views';
import { clearCloth, type Guest, type Thing } from '../world/picnic';
import { burst } from '../world/scene';
import { craft, gaps, guess, impostor, lies, teach } from './feast';
import { at, beside } from './lost';
import { itsName } from './name';
import { tell } from './picnic';
import { TAILOR, hears, its } from './shop';

/** The new words of the three chapters. */
export const PUPILS = ['小学', '小学生', '中学', '中学生', '大学', '大学生'], YEARS = ['年', '今年', '去年', '明年', '岁'], WORK = ['国', '中国', '工作', '公司', '会'];
const GOLD = [0xffc23a, 0xfff1cf, 0xff8a2a];
const TEACHER = V('Thầy giáo', 'The teacher'), GIRL = V('Cô bé', 'The little girl');
const lane = at('lane');
/** In the classroom, by lamplight. */
const room = (s: Step): Step => { const { enter } = s; return at('school')(Object.assign(s, { enter: () => { hour(-.12); enter?.(); } })); };
const it = (x: number, z: number, more: Partial<Guest> = {}): void => put('eater', x, z, { wears: 'new', ...more }), teacher = (x: number, z: number, more: Partial<Guest> = {}): void => put('teacher', x, z, more);
const thing = (k: Thing, size = 1) => (x: number, z: number): void => show(k, x, z, size);
const both = (a: Both, b: Both): Both => V(`${a.vi} ${b.vi}`, `${a.en} ${b.en}`);
/** The three pupils, smallest first: one of each school. */
const small = (x: number, z: number, mood: Guest['mood'] = ''): void => put('mei', x, z, { book: true, mood });
const middle = (x: number, z: number, mood: Guest['mood'] = ''): void => put('ge', x, z, { book: true, mood });
const grown = (x: number, z: number, mood: Guest['mood'] = ''): void => put('jie', x, z, { book: true, mood });
const three = (mood: Guest['mood'] = ''): void => { small(-3.2, -.2, mood); middle(0, -.2, mood); grown(3.2, -.2, mood); };
/** A board on legs with a mark on it: the year that is gone, the one that is now, the one to come. */
const PAST: Thing = 'slate←', NOW: Thing = 'slate●', NEXT: Thing = 'slate→';
const SPOTS = (b: [Both, Both, Both], ids: [string, string, string], y = 3): Record<string, Spot> => Object.fromEntries(ids.map((id, i) => [id, { x: (i - 1) * 3.3, z: .9, y, button: b[i] }]));

// ---- Chapter 1: three schools ------------------------------------------------------------------------------------------------------
const PUPIL = [
  { need: 'small', words: ['小学生'], short: 'gr_i_primary', full: 'gr_i_primary_not' }, { need: 'grown', words: ['大学生'], short: 'gr_i_college', full: 'gr_i_college_not' }, { need: 'middle', words: ['中学生'], short: 'gr_i_middle', full: 'gr_i_middle_not' },
] as const;
const IS_PUPIL: Record<string, Both> = {
  small: V('Bé nhất, cặp to hơn người: 小学生, học sinh tiểu học.', 'The smallest one, with a bag bigger than herself: a 小学生, a primary school pupil.'),
  middle: V('Cao vừa vừa, đang tuổi lớn: 中学生, học sinh trung học.', 'Half grown: a 中学生, a middle school student.'),
  grown: V('Chị đã lớn, ôm sách dày cộp: 大学生, sinh viên.', 'Grown up, with a very thick book: a 大学生, a college student.'),
}, SAID: Record<string, Both> = { small: V('Người vừa nói là 小学生.', 'The one who spoke is a 小学生.'), middle: V('Người vừa nói là 中学生.', 'The one who spoke is a 中学生.'), grown: V('Người vừa nói là 大学生.', 'The one who spoke is a 大学生.') };
const whose = (): Step => {
  const s = byEar(craft, {
    who: 'sandy', kind: 'T10', words: ['小学生', '中学生', '大学生'], from: [1.6, 4.8], folk: [], next: 'ua_say', watch: { ...WIDE, y: 1.6, d: 11.4, pitch: .2, tall: { y: 1.2, d: 18 } }, enter: () => { clearCloth(); three(); }, calm: () => { clearCloth(); three(); },
    spots: SPOTS([V('Người này nói', 'This one spoke'), V('Người này nói', 'This one spoke'), V('Người này nói', 'This one spoke')], ['small', 'middle', 'grown']),
    say: V('Ba anh chị em đứng quay lưng ra nắng, chẳng rõ ai đang nói. Nghe rồi đi tới đúng người!', 'Three of them stand with the sun behind them, and one cannot tell who is speaking. Listen, and walk to the one who is!'), after: () => V('Ai cũng là học sinh, chỉ khác trường: nhỏ, giữa, lớn. 小, 中, 大!', 'All of them are students, only at different schools: small, middle, big. 小, 中, 大!'),
    rounds: () => PUPIL.map((p): Heard => ({ line: hears(p.short, p.full), need: p.need, words: [...p.words], win: () => sfx.good(), next: V('Đúng người rồi! Nghe tiếp.', 'That is the one! Listen again.'), wrong: id => both(IS_PUPIL[id], SAID[p.need]) })),
  });
  return Object.assign(s, { label: V('Nghe xem ai nói', 'Listen: who is speaking?'), name: () => null });
};
const enrol = ([who, is, what]: string[], right: boolean): void => { clearCloth(); teacher(-1.6, 0, { r: .4, mood: right ? 'cheer' : '' }); it(.8, .3, { r: -.4, mood: right ? 'cheer' : 'sad', book: right }); if (who === '他') middle(2.6, 0, what === '中学生' && is === '是' ? 'cheer' : 'wave'); poof(right); };
const enrolGag = ([who, is, what]: string[]): Both => who === '他' ? V(`他${is}${what}: thầy đang hỏi về NÓ cơ, không phải cậu kia. Cậu kia ngơ ngác: “Em ấy ạ?” Nó là 它.`, `他${is}${what}: the teacher asks about IT, not about the boy. “Me?” says the boy. It is 它.`)
  : is === '不是' ? V(`它不是${what}: nói nó KHÔNG phải thì thầy biết xếp vào đâu? Nó sắp khóc.`, `它不是${what}: you only say what it is NOT. Where is the teacher to put it? It is close to tears.`)
  : what === '大学生' ? V('它是大学生: “Nó là SINH VIÊN.” Thầy đưa quyển sách dày. Nó ngửi một cái, rồi gối đầu ngủ.', '它是大学生: “It is a COLLEGE student.” The teacher hands it a very thick book. It sniffs it and uses it as a pillow.') : V('它是中学生: “Nó là học sinh TRUNG HỌC.” Thầy lắc đầu: nó mới biết có mấy chục chữ!', '它是中学生: “It is a MIDDLE school student.” The teacher shakes his head: it knows only a few dozen characters!');

const ONE: Record<string, Step> = {
  ua_intro: lane(tell({ who: 'villager', name: () => TEACHER, line: () => 'gr_what', next: 'ua_guess', watch: ROOM, enter: () => { fresh(); teacher(-1, -3.1, { r: .3, mood: 'wave' }); it(1, -2.7, { r: -.4, mood: 'sad' }); child(2.4, -3, { r: -.3 }); place(4.4, .2); },
    text: () => V(`Sáng hôm sau, thầy thu bài. Tờ giấy của ${itsName()} trắng tinh, chỉ có một vết nước miếng. Thầy không mắng. “Muốn biết mình làm gì, thì đi xem người ta học ở đâu đã.”`, `The next morning the teacher collects the homework. ${itsName()}’s sheet is blank, but for a spot of drool. He does not scold. “To find out what you want to do, first go and see where people learn.”`) })),
  ua_guess: lane(guess({ who: 'tripitaka', next: 'ua_teach1', after: V('学 là học, 小 là nhỏ: 小学 là trường của người NHỎ, trường tiểu học.', '学 is to study and 小 is small: a 小学 is the school for the SMALL ones, a primary school.'), list: [{ word: '小学', said: V('', ''), say: V('小 là nhỏ, 学 là học. Vậy 小学 là trường của ai? Đoán thử!', '小 is small, 学 is to study. So whose school is the 小学? Take a guess!'), spots: [
    { put: (x, z) => small(x, z), button: V('Cô bé tí hon', 'The little girl') },
    { put: (x, z) => grown(x, z), button: V('Chị đã lớn', 'The grown girl'), no: V('Chị cao hơn cả cái cửa. 小 là NHỎ cơ mà!', 'She is taller than the door. 小 means SMALL!') },
    { put: (x, z) => teacher(x, z), button: V('Ông thầy râu bạc', 'The old teacher'), no: V('Thầy cười: “Thầy học xong trường ấy năm mươi năm rồi.”', '“I left that school fifty years ago,” laughs the teacher.') },
  ] }] })),
  ua_teach1: lane(about(teach({ who: 'sandy', next: 'ua_signs', list: [
    { ch: '小', word: '小学', say: V('Ba nét bé xíu: 小. Trường cho người nhỏ.', 'Three tiny strokes: 小. The school for the small ones.'), does: () => { clearCloth(); small(0, -2); show('schoolhouse', 1.8, -3, .7); shine(); } },
    { ch: '中', word: '中学', say: V('Một nét xuyên qua giữa cái hộp: 中, ở GIỮA. Trường ở giữa hai trường kia.', 'One stroke through the middle of a box: 中, the MIDDLE. The school between the other two.'), does: () => { clearCloth(); middle(0, -2); show('schoolhouse', 1.9, -3.1, 1); shine(); } },
    { ch: '大', word: '大学', say: V('Người dang rộng tay: 大, TO. Trường to nhất.', 'Someone with arms spread wide: 大, BIG. The biggest school.'), does: () => { clearCloth(); grown(0, -2); show('schoolhouse', 2.2, -3.4, 1.35); shine(2); } },
  ], after: V('小学, 中学, 大学: tiểu học, trung học, đại học. Thêm 生 là thành người học ở đó.', '小学, 中学, 大学: primary school, middle school, university. Add 生 for the one who learns there.') }), ['小学', '中学', '大学'])),
  ua_signs: lane(impostor({ who: 'sandy', words: ['小学生', '中学生', '大学生'], next: 'ua_lead', say: V('Mỗi người đeo một tấm biển, mà có một tấm đeo nhầm. Tấm nào? Đi tới đó!', 'Each of them has a sign, and one has the wrong one. Which? Walk there!'), after: V('Cô bé giật lại biển của mình, lau thật sạch. Biển của mình, mình giữ!', 'The girl snatches back her own sign and wipes it clean. A sign of one’s own is worth keeping!'), rounds: [
    { said: V('Đúng! Bé tí thế kia thì chưa phải sinh viên. Thêm lượt nữa.', 'Right! So small a person is no college student. Once more.'), stands: [
      { hz: '大学生', under: (x, z) => small(x, z), lies: true, truth: '小学生', words: ['大学生', '小学生'] }, { hz: '中学生', under: (x, z) => middle(x, z), no: V('Cậu này đang tuổi lớn: 中学生 đúng rồi.', 'He is half grown: 中学生 is right.'), words: ['中学生'] }, { hz: '大学生', under: (x, z) => grown(x, z), no: V('Chị đã lớn: 大学生 đúng rồi.', 'She is grown up: 大学生 is right.'), words: ['大学生'] }] },
    { said: V('', ''), stands: [
      { hz: '小学生', under: (x, z) => small(x, z, 'wave'), no: V('Đúng cỡ: 小学生.', 'Just the right size: 小学生.'), words: ['小学生'] }, { hz: '大学生', under: (x, z) => grown(x, z, 'wave'), no: V('Chị vẫy tay: 大学生 đúng rồi.', 'She waves: 大学生 is right.'), words: ['大学生'] }, { hz: '小学生', under: (x, z) => middle(x, z, 'wave'), lies: true, truth: '中学生', words: ['小学生', '中学生'] }] },
  ] })),
  ua_lead: lane(readable(whose())),
  ua_say: lane(errands(beside(() => { it(-2.35, 2.6, { r: .2, mood: 'sad' }); teacher(3.4, .2, { r: -.4 }); }), { who: 'wukong', words: ['它', '是', '小学生'], whole: true, next: 'ua_ink', after: V('Thầy ghi tên nó vào sổ lớp nhỏ nhất. Ghế thì bé, mà nó ngồi vừa khít.', 'The teacher writes it into the book of the youngest class. The stool is tiny, and it fits it exactly.'), rounds: [
    { slots: [['它', '他'], ['是', '不是'], ['小学生', '中学生', '大学生']], want: ['它', '是', '小学生'], line: lineOf('gr_it_primary'), does: enrol, gag: enrolGag, say: V('Thầy hỏi nên xếp nó vào đâu. Nó mới học chữ từ hôm qua. Nói: NÓ LÀ HỌC SINH TIỂU HỌC.', 'The teacher asks where to put it. It began to read yesterday. Say: IT IS A PRIMARY SCHOOL PUPIL.') },
  ] })),
  ua_ink: lane(mend({ who: 'tripitaka', words: ['小学', '中学', '大学'], next: 'ua_pig', hide: true, get only() { return gaps({ 中: [3], 大: [2] }); },
    holes: [{ hz: '小学', at: 0, caption: V('tiểu học', 'primary school') }, { hz: '中学', at: 0, caption: V('trung học', 'middle school') }, { hz: '大学', at: 0, caption: V('đại học', 'university') }],
    say: i => [V('Ba cổng trường mất biển. Viết lại từ trí nhớ. “Trường nhỏ”.', 'Three school gates have lost their signs. Write them from memory. “The small school”.'), V('“Trường giữa”.', '“The middle school”.'), V('“Trường lớn”.', '“The big school”.')][i], after: V('Ba tấm biển thẳng hàng: nhỏ, giữa, lớn.', 'Three signs in a row: small, middle, big.') })),
  ua_pig: lane(readable(lies({ words: ['小学生', '中学生', '大学生'], next: 'ua_wish', say: V('Bát Giới giới thiệu học sinh cho bạn. Khớp thì tới 对, không khớp thì tới 不对.', 'Pigsy introduces the students to you. If it fits, walk to 对. If not, to 不对.'), after: V('Hắn hỏi có trường nào dạy ăn không. Không có. Hắn thôi không đi học nữa.', 'He asks if any school teaches eating. None does. He gives up the idea of school.'), rounds: [
    { line: lineOf('gr_is_primary'), honest: true, words: ['小学生'], no: V('Cô bé tí hon ôm sách: 小学生, đúng!', 'A tiny girl with a book: a 小学生, true!'), scene: () => small(1.4, .2) },
    { line: lineOf('gr_is_college'), honest: false, words: ['大学生'], no: V('Vẫn là cô bé. 大学生 gì mà chưa cao bằng cái bàn!', 'It is the little girl again. No 大学生 is shorter than a table!'), scene: () => small(1.4, .2, 'wave') },
    { line: lineOf('gr_is_middle'), honest: true, words: ['中学生'], no: V('Cậu đang tuổi lớn: 中学生, đúng!', 'A boy half grown: a 中学生, true!'), scene: () => middle(1.4, .2) },
    { line: lineOf('gr_is_college'), honest: true, words: ['大学生'], no: V('Chị lớn ôm sách dày: 大学生, đúng!', 'A grown girl with a thick book: a 大学生, true!'), scene: () => grown(1.4, .2) },
  ] }))),
  ua_wish: room(tell({ who: 'villager', name: its, line: () => 'gr_i_primary', next: 'ua_end', watch: close(0), enter: () => { it(0, -2.8, { mood: 'cheer' }); small(-1.7, -3.2, 'cheer'); teacher(1.7, -3.6, { r: -.5 }); place(4.4, .4); },
    text: () => V('Nó già bằng quả núi, mà ngồi ghế bé nhất lớp. Nó không thấy xấu hổ. Nó đứng lên ghế, nói thật to cho cả lớp nghe.', 'It is as old as the hills and sits on the smallest stool in the room. It is not ashamed. It climbs on the stool and says it loud enough for all to hear.') })),
  ua_end: room({ who: 'wukong', read: true, apart: true, next: 'ub_intro', watch: () => ROOM, card: () => wonCard(PUPILS, g), enter: () => { teacher(-1.6, -3.3, { r: .3 }); it(0, -2.6, { mood: 'cheer' }); small(1.4, -2.9); place(4.8, .2); tomorrow(...PUPILS); sfx.win(); },
    say: V('Cô bé ghé tai nó hỏi nhỏ một câu. Nó ngẩn ra. Câu ấy nó chưa từng nghĩ tới... Nghỉ ở đây là đẹp nhất, mai trả lời!', 'The little girl whispers a question into its ear. It stares. That is a thing it has never thought about... This is the best place to stop. It answers tomorrow!') }),
};

// ---- Chapter 2: how old are you? ----------------------------------------------------------------------------------------------------
const line3 = (): void => { show(PAST, -3.3, 0); show(NOW, 0, 0); show(NEXT, 3.3, 0); };
const YEAR = [
  { need: 'past', words: ['去年'], short: 'gr_y_last', full: 'gr_y_last_not' }, { need: 'next', words: ['明年'], short: 'gr_y_next', full: 'gr_y_next_not' }, { need: 'now', words: ['今年'], short: 'gr_y_this', full: 'gr_y_this_not' },
] as const;
const IS_YEAR: Record<string, Both> = { past: V('Mũi tên chỉ về sau: năm đã qua.', 'The arrow points back: the year that is gone.'), now: V('Chấm tròn: ngay năm này.', 'The round dot: this very year.'), next: V('Mũi tên chỉ tới trước: năm sắp tới.', 'The arrow points ahead: the year to come.') },
  WANT_YEAR: Record<string, Both> = { past: V('Câu ấy nói 去年.', 'The sentence said 去年.'), now: V('Câu ấy nói 今年.', 'The sentence said 今年.'), next: V('Câu ấy nói 明年.', 'The sentence said 明年.') };
const when = (): Step => {
  const s = byEar(craft, {
    who: 'villager', kind: 'T10', words: ['去年', '今年', '明年'], from: [1.6, 4.8], folk: [], next: 'ub_teach2', watch: { ...WIDE, y: 1.6, d: 11.4, pitch: .2, tall: { y: 1.2, d: 18 } }, enter: () => { clearCloth(); line3(); }, calm: () => { clearCloth(); line3(); },
    spots: SPOTS([V('Năm đã qua', 'The year gone'), V('Năm này', 'This year'), V('Năm tới', 'The year to come')], ['past', 'now', 'next']),
    say: V('Trên sân là dòng thời gian: ← đã qua, ● bây giờ, → sắp tới. Mỗi bạn kể một chuyện. Chuyện ấy vào năm nào?', 'A line of time is drawn in the yard: ← gone, ● now, → to come. Each of them tells something. In which year is it?'), after: () => V('去, đi mất. 今, bây giờ. 明, sáng mai. Ba năm, ba chữ đầu!', '去, gone. 今, now. 明, the morrow. Three years, told apart by the first character!'),
    rounds: () => YEAR.map((y): Heard => ({ line: hears(y.short, y.full), need: y.need, words: [...y.words], win: () => sfx.good(), next: V('Đúng năm rồi! Nghe tiếp.', 'That is the year! Listen again.'), wrong: id => both(IS_YEAR[id], WANT_YEAR[y.need]) })),
  });
  return Object.assign(s, { label: V('Năm nào?', 'Which year?'), name: () => GIRL });
};
const age = ([who, year, old]: string[], right: boolean): void => { clearCloth(); it(.2, .4, { mood: right ? 'cheer' : who === '我' ? 'wave' : 'sad' }); small(-1.6, .1, right ? 'cheer' : ''); show(year === '今年' ? NOW : PAST, 2.2, -.2, .8); show(old === '一岁' ? 'slate1' : 'slate10', -3.3, -.3, .8); poof(right); };
const ageGag = ([who, year, old]: string[]): Both => who === '我' ? V(`我${year}${old}: “TÔI ${old === '一岁' ? 'một' : 'mười'} tuổi.” Cô bé tròn mắt nhìn bạn. Bạn đang nói hộ NÓ: 它.`, `我${year}${old}: “I am ${old === '一岁' ? 'one' : 'ten'}.” The girl stares at you. You are speaking for IT: 它.`)
  : year === '去年' ? V(`它去年${old}: “NĂM NGOÁI nó ${old === '一岁' ? 'một' : 'mười'} tuổi.” Cô bé hỏi: “Thế năm nay?” Cô hỏi NĂM NAY mà.`, `它去年${old}: “LAST year it was ${old === '一岁' ? 'one' : 'ten'}.” “And now?” asks the girl. She asked about THIS year.`)
  : V('它今年十岁: “Năm nay nó MƯỜI tuổi.” Nó giơ bàn chân lên đếm, đếm mãi không đủ mười.', '它今年十岁: “It is TEN this year.” It tries to count ten on its paw, and runs out.');

const TWO: Record<string, Step> = {
  ub_intro: room(tell({ who: 'villager', name: () => GIRL, line: () => 'gr_how_old', next: 'ub_teach1', watch: close(0), enter: () => { fresh(); small(-1, -2.9, 'wave'); it(.9, -2.7, { r: -.4, mood: 'sad' }); place(4.4, .2); },
    text: () => V(`Mấy tuổi? ${itsName()} giơ một móng, rồi năm móng, rồi giơ cả đuôi. Nó nhớ mình ăn chữ từ rất lâu, mà chưa bao giờ đếm năm.`, `How old? ${itsName()} holds up one claw, then five, then its tail. It remembers eating words for a very long time, and it has never counted the years.`) })),
  ub_teach1: room(about(teach({ who: 'sandy', next: 'ub_guess', list: [
    { ch: '年', word: '年', say: V('Người xưa vẽ một người gánh bó lúa về: mỗi mùa gặt là một NĂM.', 'Long ago this was a man carrying home a sheaf of grain: one harvest, one YEAR.'), does: () => { clearCloth(); show(NOW, 0, -2); shine(); } },
    { ch: '今', word: '今年', say: V('Bốn nét: 今, bây giờ. 今天 bạn biết rồi: hôm nay.', 'Four strokes: 今, now. You know 今天 already: today.'), does: () => { clearCloth(); show(NOW, 0, -2); small(1.7, -2.3, 'cheer'); shine(); } },
    { ch: '去', word: '去年', say: V('去 là đi. Năm đã đi mất rồi thì gọi là gì?', '去 is to go. What does one call the year that has gone?'), does: () => { clearCloth(); show(PAST, 0, -2); shine(); } },
  ], after: V('年 là năm, 今年 là năm nay, 去年 là năm ngoái.', '年 is a year, 今年 is this year, 去年 is last year.') }), ['年', '今年', '去年'])),
  ub_guess: room(guess({ who: 'tripitaka', next: 'ub_signs', after: V('明天 là ngày mai, 明年 là NĂM SAU.', '明天 is tomorrow, 明年 is NEXT YEAR.'), list: [{ word: '明年', said: V('', ''), say: V('明天 là ngày mai. Vậy 明年 là tấm nào? Đoán thử!', '明天 is tomorrow. So which board is 明年? Take a guess!'), spots: [
    { put: thing(NEXT), button: V('Mũi tên tới trước', 'The arrow ahead') },
    { put: thing(PAST), button: V('Mũi tên về sau', 'The arrow back'), no: V('Về sau là năm đã qua: 去年. Còn 明 là ngày CHƯA tới.', 'Back is the year that is gone: 去年. And 明 is what has NOT come yet.') },
    { put: thing(NOW), button: V('Chấm tròn', 'The dot'), no: V('Ngay bây giờ thì là 今年.', 'Right now is 今年.') },
  ] }] })),
  ub_signs: room(impostor({ who: 'sandy', words: ['去年', '今年', '明年'], next: 'ub_lead', say: V('Ba tấm biển năm treo trên dòng thời gian, mà có một tấm treo nhầm. Tấm nào?', 'Three signs for the years hang on the line of time, and one is wrong. Which?'), after: V('Dòng thời gian ngay ngắn lại. Không năm nào chen ngang.', 'The line of time is in order again. No year pushes in.'), rounds: [
    { said: V('Đúng! Mũi tên về sau thì là năm ngoái. Thêm lượt nữa.', 'Right! An arrow back is last year. Once more.'), stands: [
      { hz: '明年', under: thing(PAST), lies: true, truth: '去年', words: ['明年', '去年'] }, { hz: '今年', under: thing(NOW), no: V('Chấm tròn: 今年 đúng rồi.', 'The dot: 今年 is right.'), words: ['今年'] }, { hz: '明年', under: thing(NEXT), no: V('Mũi tên tới trước: 明年 đúng rồi.', 'The arrow ahead: 明年 is right.'), words: ['明年'] }] },
    { said: V('', ''), stands: [
      { hz: '去年', under: thing(PAST), no: V('去年: đã đi mất. Đúng rồi.', '去年: gone. That is right.'), words: ['去年'] }, { hz: '去年', under: thing(NOW), lies: true, truth: '今年', words: ['去年', '今年'] }, { hz: '明年', under: thing(NEXT), no: V('明年 đúng rồi: còn chưa tới.', '明年 is right: not here yet.'), words: ['明年'] }] },
  ] })),
  ub_lead: room(readable(when())),
  ub_teach2: room(about(teach({ who: 'tripitaka', next: 'ub_say', list: [
    { ch: '明', word: '明年', only: PARTS.明, say: V('日 mặt trời đã có. Thêm 月 mặt trăng: SÁNG, và ngày mai.', 'The sun 日 is there. Add the moon 月: BRIGHT, and the morrow.'), does: () => { clearCloth(); show(NEXT, 0, -2); shine(); } },
    { ch: '岁', word: '岁', say: V('山 quả núi ở trên, 夕 buổi chiều ở dưới: mặt trời lặn sau núi, lại thêm một TUỔI.', 'A mountain 山 above an evening 夕: the sun sets behind it, and one is a YEAR older.'), does: () => { clearCloth(); small(-1, -2, 'wave'); show('slate7', 1.2, -2.4); shine(); } },
  ], after: V('明年 là năm sau, 岁 là tuổi. 我今年七岁: năm nay tôi bảy tuổi.', '明年 is next year, 岁 counts the years of one’s age. 我今年七岁: I am seven this year.') }), ['明年', '岁'])),
  ub_say: room(errands(beside(() => it(-2.35, 2.6, { r: .2 })), { who: 'wukong', words: ['它', '今年', '岁'], whole: true, next: 'ub_ink', after: V(`Một tuổi! Tính từ ngày nó có tên. ${itsName()} gật gù: trước ngày ấy, chẳng ai đếm, nó cũng chẳng đếm.`, `One! Counted from the day it was given a name. ${itsName()} nods: before that day nobody counted, and neither did it.`), rounds: [
    { slots: [['它', '我'], ['今年', '去年'], ['一岁', '十岁']], want: ['它', '今年', '一岁'], about: ['它', '今年', '岁'], line: lineOf('gr_it_one'), does: age, gag: ageGag, say: V('Nó thì thầm: “Tính từ ngày tôi có tên.” Vậy nói hộ nó: NĂM NAY NÓ MỘT TUỔI.', 'It whispers: “Count from the day I got my name.” So say it for it: IT IS ONE YEAR OLD THIS YEAR.') },
  ] })),
  ub_ink: room(mend({ who: 'tripitaka', words: ['今年', '去年', '明年', '岁'], next: 'ub_pig', hide: true, get only() { return { 明: PARTS.明, ...gaps({ 今: [2, 3], 去: [3, 4] }) }; },
    holes: [{ hz: '今年', at: 0, caption: V('năm nay', 'this year') }, { hz: '去年', at: 0, caption: V('năm ngoái', 'last year') }, { hz: '明年', at: 0, caption: V('năm sau', 'next year') }, { hz: '一岁', at: 1, caption: V('một tuổi', 'one year old'), line: '岁' }],
    say: i => [V('Cuốn lịch bị gặm mất góc. Viết lại từ trí nhớ! “Năm nay”.', 'The calendar has lost its corners. Write them from memory! “This year”.'), V('“Năm ngoái”: năm đã ĐI.', '“Last year”: the year that has GONE.'), V('“Năm sau”: mặt trăng bên mặt trời.', '“Next year”: the moon beside the sun.'), V('“Tuổi”: núi và buổi chiều.', '“Years old”: the mountain and the evening.')][i], after: V('Cuốn lịch lại đủ. Cô bé khoanh một vòng đỏ: sinh nhật của nó.', 'The calendar is whole again. The girl draws a red ring on it: its birthday.') })),
  ub_pig: room(readable(lies({ words: ['今年', '岁'], next: 'ub_wish', say: V('Mỗi người khoe tuổi, bảng phấn ghi số tuổi thật. Khớp thì tới 对, không khớp thì tới 不对.', 'Each tells an age, and the board shows the true one. If it fits, walk to 对. If not, to 不对.'), after: V('Bát Giới khai ba tuổi để được ăn suất trẻ em. Không ai tin.', 'Pigsy claims to be three, to eat at the children’s price. Nobody believes him.'), rounds: [
    { line: lineOf('gr_she_seven'), honest: true, words: ['岁'], no: V('Bảng ghi 7: 七岁, đúng!', 'The board says 7: 七岁, true!'), scene: () => { small(.7, .2); show('slate7', 2, -.2, .8); } },
    { line: lineOf('gr_pig_three'), honest: false, words: ['岁'], no: V('Bảng ghi 500! Ba tuổi gì mà râu ria thế kia!', 'The board says 500! No three-year-old has a belly like that!'), scene: () => { put('pigsy', .2, .2, { r: .3 }); show('slate500', 1.9, -.2, .8); } },
    { line: lineOf('gr_it_one'), honest: true, words: ['岁'], no: V('Bảng ghi 1: 一岁, đúng như sổ lớp.', 'The board says 1: 一岁, as the class book has it.'), scene: () => { it(.6, .2); show('slate1', 2, -.2, .8); } },
    { line: lineOf('gr_she_seven'), honest: false, words: ['岁'], no: V('Bảng ghi 70. Cô hàng xóm đâu phải 七岁!', 'The board says 70. The neighbour is not 七岁!'), scene: () => { put('ma', .6, .2); show('slate70', 2, -.2, .8); } },
  ] }))),
  ub_wish: room(tell({ who: 'villager', name: its, line: () => 'gr_i_one', next: 'ub_end', watch: close(0), enter: () => { it(0, -2.8, { mood: 'cheer' }); small(-1.7, -3.2, 'cheer'); teacher(1.7, -3.6, { r: -.5 }); show('slate1', -3, -4); show('buns', -.85, -1.6, .65); place(4.4, .4); sfx.win(); later(.5, () => burst(0, 2.4, -3, 60, GOLD, 6)); },
    text: () => V('Cả lớp chia bánh mừng sinh nhật đầu tiên. Nó cầm phần của mình thật lâu, rồi mới ăn. Một tuổi, và mới chỉ bắt đầu.', 'The class shares a cake for its first birthday. It holds its piece for a long while before it eats it. One year old, and only just begun.') })),
  ub_end: room({ who: 'wukong', read: true, apart: true, next: 'uc_intro', watch: () => ROOM, card: () => wonCard(YEARS, g), enter: () => { teacher(-1.6, -3.3, { r: .3 }); it(0, -2.6, { mood: 'cheer' }); small(1.4, -2.9); show('slate1', 3, -3.8); place(4.8, .2); tomorrow(...YEARS); sfx.win(); },
    say: V('Một tuổi thì còn nhiều năm phía trước. Nhiều năm thế, để làm gì? Nghỉ ở đây cũng được, mai đi hỏi người lớn.', 'One year old has a lot of years ahead. What are they all for? A good place to stop; tomorrow we ask the grown-ups.') }),
};

// ---- Chapter 3: what can you do? -----------------------------------------------------------------------------------------------------
const COMPANY = [
  { need: 'office', words: ['公司'], short: 'gr_go_company', full: 'gr_go_company_not' }, { need: 'cook', words: ['会'], short: 'gr_can_cook', full: 'gr_can_cook_not' }, { need: 'map', words: ['中国'], short: 'gr_to_china', full: 'gr_to_china_not' },
] as const;
const places = (): void => { clearCloth(); show('office', -3.3, -.3, .9); put('pigsy', 0, 0); show('pot', .9, .4, .8); show('map', 3.3, -.2); };
const IS_PLACE: Record<string, Both> = { office: V('Nhà cao nhiều cửa sổ, người ra người vào: 公司, công ty.', 'A tall house full of windows, people going in and out: a 公司, a company.'), cook: V('Bát Giới đứng bên nồi: hắn BIẾT nấu.', 'Pigsy stands by the pot: cooking is what he CAN do.'), map: V('Tấm bản đồ: 中国, nước Trung Quốc.', 'The map: 中国, China.') },
  WANT_PLACE: Record<string, Both> = { office: V('Người ta muốn tới 公司.', 'Somebody is going to the 公司.'), cook: V('Người ta nói 会做饭: biết nấu ăn.', 'Somebody said 会做饭: able to cook.'), map: V('Người ta nói 中国.', 'Somebody said 中国.') };
const errand = (): Step => {
  const s = byEar(craft, {
    who: 'sandy', kind: 'T10', words: ['公司', '会', '中国'], from: [1.6, 4.8], folk: [], next: 'uc_say', watch: { ...WIDE, y: 1.6, d: 11.4, pitch: .2, tall: { y: 1.2, d: 18 } }, enter: places, calm: places,
    spots: SPOTS([V('Tới toà nhà', 'To the tall house'), V('Tới bếp', 'To the cooking pot'), V('Tới bản đồ', 'To the map')], ['office', 'cook', 'map']),
    say: V('Ngoài ngõ, mỗi người một việc. Nghe xem họ đi đâu, cần gì, rồi đi tới.', 'Out in the lane everybody has something to do. Listen for where they go and what they need, and walk there.'), after: () => V(`${itsName()} đứng ngó hết người này tới người kia. Ai cũng biết làm một thứ gì đó!`, `${itsName()} watches one after the other. Everybody can do something!`),
    rounds: () => COMPANY.map((c): Heard => ({ line: hears(c.short, c.full), need: c.need, words: [...c.words], win: () => sfx.good(), next: V('Đúng rồi! Nghe tiếp.', 'That is right! Listen again.'), wrong: id => both(IS_PLACE[id], WANT_PLACE[c.need]) })),
  });
  return Object.assign(s, { label: V('Nghe rồi đi', 'Listen and go'), name: () => null });
};
const can = ([who, able, what]: string[], right: boolean): void => { clearCloth(); it(.2, .4, { mood: right ? 'cheer' : 'sad', book: what === '写字' }); put('tailor', -1.8, -.1, { r: .4, mood: right ? 'cheer' : '' }); if (what === '做饭') { put('pigsy', 2.2, 0, { r: -.4 }); show('pot', 1.2, .5, .7); } else show('slate字', 2.2, -.2, .9); poof(right); };
const canGag = ([who, able, what]: string[]): Both => who === '他' ? V(`他${able}${what}: bà thợ may hỏi NÓ, mà bạn lại nói về “ông ấy”. Dùng 我: nói thay lời nó.`, `他${able}${what}: the tailor asked IT, and you speak of some “him”. Use 我: these are its own words.`)
  : able === '不会' ? V(`我不会${what}: “Tôi KHÔNG biết ${what === '写字' ? 'viết chữ' : 'nấu ăn'}.” ${what === '写字' ? 'Nó lắc đầu nguầy nguậy: biết mà! Đúng là biết mà!' : 'Đúng thật, mà bà đâu cần biết điều đó.'}`, `我不会${what}: “I can NOT ${what === '写字' ? 'write' : 'cook'}.” ${what === '写字' ? 'It shakes its head hard: it can! It really can!' : 'True, but that is not what she needs to hear.'}`)
  : V('我会做饭: “Tôi biết NẤU ĂN.” Bát Giới đưa ngay cái chảo. Nó nếm nguyên liệu trước, rồi nếm cả cái chảo.', '我会做饭: “I can COOK.” Pigsy hands it the pan. It tastes what goes in first, and then the pan.');

const THREE: Record<string, Step> = {
  uc_intro: lane(tell({ who: 'villager', name: () => TAILOR, line: () => 'gr_can_what', next: 'uc_teach1', watch: ROOM, enter: () => { fresh(); put('tailor', -1.1, -3.1, { r: .4, mood: 'wave' }); it(1.1, -2.7, { r: -.4 }); child(2.5, -3, { r: -.3 }); place(4.6, .3); },
    text: () => V('Bà thợ may đang đi giao áo. “Muốn biết mai làm gì, thì xem tay mình biết làm gì. Cháu biết làm gì nào?” Nó nhìn hai bàn chân trước của mình.', 'The tailor is out delivering coats. “To know what you will do, look at what your hands can do. So what can you do?” It looks at its two front paws.') })),
  uc_teach1: lane(about(teach({ who: 'sandy', next: 'uc_guess', list: [
    { ch: '工', word: '工作', say: V('Ba nét, hình cái thước thợ: 工, công việc.', 'Three strokes, a craftsman’s square: 工, work.'), does: () => { clearCloth(); put('tailor', 0, -2, { mood: 'wave' }); shine(); } },
    { ch: '作', word: '工作', only: [2, 3, 4, 5, 6], say: V('亻 là người. Viết phần bên phải 乍: người bắt tay vào LÀM.', '亻 is a person. Write the right side: a person who gets DOING.'), does: () => { clearCloth(); put('ba', 0, -2, { mood: 'cheer' }); shine(); } },
    { ch: '公', word: '公司', say: V('八 mở ra, 厶 của riêng: mở cái riêng ra là CHUNG.', '八 opens, 厶 is private: what is opened up is SHARED.'), does: () => { clearCloth(); show('office', 0, -2.6); shine(2); } },
    { ch: '司', word: '公司', say: V('Một cái miệng 口 ra lệnh dưới mái: người quản. 公司 là nơi nhiều người cùng làm.', 'A mouth 口 giving orders under a roof: one who runs things. A 公司 is where many work together.'), does: () => { clearCloth(); show('office', 0, -2.6); teacher(1.9, -2.2); shine(2); } },
  ], after: V('工作 là làm việc, công việc. 公司 là công ty. Hán Việt: “công tác”, “công ty”.', '工作 is work, and to work. 公司 is a company.') }), ['工作', '公司'])),
  uc_guess: lane(guess({ who: 'tripitaka', next: 'uc_teach2', after: V('中 ở giữa, 国 đất nước: 中国, “nước ở giữa”, Trung Quốc.', '中 is middle and 国 a land: 中国, the “middle land”, China.'), list: [{ word: '中国', said: V('', ''), say: V('Bạn biết 中 từ 中文, tiếng Trung. Vậy 中国 là cái gì? Đoán thử!', 'You know 中 from 中文, Chinese. So what is 中国? Take a guess!'), spots: [
    { put: thing('map'), button: V('Tấm bản đồ', 'The map') },
    { put: thing('office', .8), button: V('Toà nhà cao', 'The tall house'), no: V('Đó là chỗ làm: 公司. 国 to hơn thế nhiều!', 'That is a place of work: 公司. A 国 is far bigger!') },
    { put: thing('cow', .62), button: V('Con bò', 'The cow'), no: V('Con bò kêu một tiếng. Không phải tiếng Trung.', 'The cow moos. Not in Chinese.') },
  ] }] })),
  uc_teach2: lane(about(teach({ who: 'sandy', next: 'uc_signs', list: [
    { ch: '国', word: '中国', only: [2, 3, 4, 5, 6], say: V('Vòng 囗 là biên giới. Viết viên ngọc 玉 quý bên trong: NƯỚC là chỗ giữ của quý.', 'The frame 囗 is the border. Write the jade 玉 inside: a LAND keeps what is precious.'), does: () => { clearCloth(); show('map', 0, -2, 1.2); shine(); } },
    { ch: '会', word: '会', say: V('人 che trên 云: người ta đã nói, đã quen tay: BIẾT làm.', 'A person 人 over 云: what one has practised, one CAN do.'), does: () => { clearCloth(); put('tailor', 0, -2, { mood: 'cheer' }); shine(); } },
  ], after: V('中国 là Trung Quốc, 国 là nước. 我会写字: tôi biết viết chữ.', '中国 is China, 国 is a country. 我会写字: I can write.') }), ['国', '中国', '会'])),
  uc_signs: lane(impostor({ who: 'sandy', words: ['中国', '公司', '工作'], next: 'uc_lead', say: V('Ngõ nhỏ treo biển mới, mà có một tấm treo nhầm. Tấm nào? Đi tới đó!', 'New signs in the lane, and one is wrong. Which? Walk there!'), after: V('Con bò nhận luôn việc đứng gác. Không lương, trả bằng cỏ.', 'The cow takes a job as watchman. No pay, only grass.'), rounds: [
    { said: V('Đúng! Nằm ngủ thì sao gọi là làm việc. Thêm lượt nữa.', 'Right! Sleeping is not work. Once more.'), stands: [
      { hz: '公司', under: thing('office', .8), no: V('Nhà cao, nhiều cửa sổ: 公司 đúng rồi.', 'A tall house with many windows: 公司 is right.'), words: ['公司'] }, { hz: '中国', under: thing('map'), no: V('Bản đồ: 中国 đúng rồi.', 'A map: 中国 is right.'), words: ['中国'] }, { hz: '工作', under: (x, z) => put('pigsy', x, z, { mood: 'nap' }), lies: true, truth: '睡觉', words: ['工作'] }] },
    { said: V('', ''), stands: [
      { hz: '工作', under: (x, z) => put('tailor', x, z, { mood: 'wave' }), no: V('Bà đang đi giao áo: 工作 đúng rồi.', 'She is delivering coats: 工作 is right.'), words: ['工作'] }, { hz: '公司', under: thing('cow', .62), lies: true, truth: '不是公司', words: ['公司'] }, { hz: '中国', under: thing('map'), no: V('中国 đúng rồi.', '中国 is right.'), words: ['中国'] }] },
  ] })),
  uc_lead: lane(readable(errand())),
  uc_say: lane(errands(beside(() => { it(-2.35, 2.6, { r: .2 }); put('tailor', 3.4, .2, { r: -.4 }); }), { who: 'wukong', words: ['我', '会', '写', '字'], whole: true, next: 'uc_ink', after: V('Bà thợ may vỗ đùi: “Biết viết chữ! Cả phố này biển hiệu mòn hết rồi.”', 'The tailor slaps her knee: “You can write! Every sign in this street has worn away.”'), rounds: [
    { slots: [['我', '他'], ['会', '不会'], ['写字', '做饭']], want: ['我', '会', '写字'], about: ['我', '会', '写'], line: lineOf('gr_i_can_write'), does: can, gag: canGag, say: V('Nó nghĩ mãi: ăn thì giỏi nhất, nhưng đó không phải việc. Rồi mắt nó sáng lên. Mách nó: TÔI BIẾT VIẾT CHỮ.', 'It thinks hard: eating is what it does best, but that is no job. Then its eyes light up. Tell it: I CAN WRITE.') },
  ] })),
  uc_ink: lane(mend({ who: 'tripitaka', words: ['中国', '工作', '公司', '会'], next: 'uc_pig', hide: true, get only() { return { 国: [2, 3, 4, 5, 6], 会: [2, 3, 4, 5], ...gaps({ 作: [2, 3, 4, 5, 6] }) }; },
    holes: [{ hz: '中国', at: 1, caption: V('Trung Quốc', 'China') }, { hz: '工作', at: [0, 1], caption: V('công việc', 'work') }, { hz: '公司', at: 0, caption: V('công ty', 'company') }, { hz: '会', at: 0, caption: V('biết làm', 'can') }],
    say: i => [V('Việc đầu tiên: viết lại biển cho phố! “Trung Quốc”: chữ thứ hai.', 'The first job: the signs of the street! “China”: the second character.'), V('“Làm việc”: cái thước, rồi người bắt tay vào làm.', '“Work”: the square, then the person who gets doing.'), V('“Công ty”: chữ đầu.', '“Company”: the first of the two.'), V('“Biết làm”: người che trên mây.', '“Can”: the person over the rest.')][i], after: V('Bốn tấm biển mới, nét còn hơi run. Người qua đường dừng lại, đọc thành tiếng.', 'Four new signs, a little shaky. People passing stop and read them aloud.') })),
  uc_pig: lane(readable(lies({ words: ['会', '公司', '中国'], next: 'uc_work', say: V('Bát Giới cũng đi xin việc, khoe đủ thứ. Khớp thì tới 对, không khớp thì tới 不对.', 'Pigsy wants a job too, and boasts of everything. If it fits, walk to 对. If not, to 不对.'), after: V('Hắn được nhận làm người nếm thử. Đúng sở trường!', 'He is taken on as a taster. The very job for him!'), rounds: [
    { line: lineOf('gr_pig_cooks'), honest: true, words: ['会'], no: V('Nồi sôi, cơm thơm: hắn 会做饭 thật!', 'The pot is boiling: he really 会做饭!'), scene: () => { put('pigsy', -.2, .2, { r: .5 }); show('pot', 1.1, .1); show('rice', 2.2, .1, .9); } },
    { line: lineOf('gr_pig_company'), honest: false, words: ['公司'], no: V('Đó là cái ổ chó, đâu phải 公司!', 'That is a dog kennel, and no 公司!'), scene: () => { put('pigsy', -.6, .2, { r: .5, mood: 'wave' }); show('home', 1.5, .1); show('dog', 2.5, .6, .8); } },
    { line: lineOf('gr_pig_china'), honest: true, words: ['中国'], no: V('Bản đồ Trung Quốc thật: 中国.', 'It really is a map of China: 中国.'), scene: () => { put('pigsy', -.6, .2, { r: .5, mood: 'wave' }); show('map', 1.5, .1); } },
    { line: lineOf('gr_pig_company'), honest: false, words: ['公司'], no: V('Con bò. Công ty không biết kêu “bò ò”.', 'A cow. No company says moo.'), scene: () => show('cow', 1.6, .1, .62) },
  ] }))),
  uc_work: lane(tell({ who: 'villager', name: its, line: () => 'gr_want_work', next: 'uc_you', watch: close(0), enter: () => { it(0, -2.8, { mood: 'wave' }); put('tailor', -1.7, -3.2, { r: .4, mood: 'cheer' }); show('slate书店', 2.2, -3.6); place(4.4, .4); },
    text: () => V('Bao năm nó gặm biển hiệu của người ta. Giờ nó muốn viết trả lại, từng tấm một. Câu trả lời cho bài tập đây rồi.', 'For years it gnawed the signs off people’s doors. Now it wants to write them back, one by one. Here is the answer to the homework.') })),
  uc_you: lane(tell({ who: 'villager', name: its, line: () => 'gr_what', next: 'uc_end', watch: close(0), enter: () => { it(-.7, -2.7, { r: .5, mood: 'wave' }); place(1, -2.6); me.r = -.5; small(-2.2, -3.2, 'cheer'); put('tailor', 2.3, -3.3, { r: -.4 }); sfx.win(); },
    text: () => V('Rồi nó quay sang BẠN, và hỏi lại đúng câu của thầy. Không cần trả lời ngay. Người lớn cũng có khi nghĩ cả đời.', 'Then it turns to YOU, and asks what the teacher asked. No need to answer now. Some grown-ups think about it all their lives.') })),
  uc_end: lane({ who: 'wukong', read: true, apart: true, next: 'da_intro', watch: () => ROOM, card: () => wonCard(WORK, g), buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('ua_intro') }], enter: () => { it(-.6, -2.6, { r: .3, mood: 'sad' }); child(.8, -2.7, { r: -.2 }); put('ba', 2.2, -3, { r: -.3, mood: 'sad' }); place(3.9, -.6); me.r = 0; tomorrow(...WORK); sfx.win(); later(1.2, () => sfx.thud()); },
    say: () => V(`Đất rung lên: khụ... KHỤ! Tiếng ho vọng từ ngoài đồng cỏ, nơi hôm qua làm gì có quả đồi nào. Ra xem sao!`, `The ground shakes: cough... COUGH! It comes from the meadow, where there was no hill yesterday. Let us go and look!`) }),
};
for (const [steps, from] of [[ONE, 'ua_intro'], [TWO, 'ub_intro'], [THREE, 'uc_intro']] as const) onMeadow(steps, from, V('Lớn lên làm gì?', 'Who Will You Become?'));
