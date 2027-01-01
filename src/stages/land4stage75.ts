// Two ways to say home (design/stage-75-plan.md): Stage 75, the twenty-second of Land 4 (HSK 4).
// Chapter 75A lays what was said beside what was written down, chapter 75B asks for examples until everybody means the same thing, and chapter 75C moves 仅 about and puts both names of the village on one house.
// The local name is as right as the official one: nothing here tests an accent, and the child stays without a name until Stage 76.
import { say, sfx } from '../audio';
import { lineOf } from '../content/content';
import { PARTS, wonCard } from '../play/cards';
import { mend } from '../play/mend';
import { order as errands, type Errand } from '../play/order';
import { V, g, solved, to, type Step, type Target } from '../play/play';
import { clearCloth, scenery, type Guest, type Thing } from '../world/picnic';
import { burst, clearProps } from '../world/scene';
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
export const HOME_A = ['普通话', '口语', '听力', '语法', '词语', '文字', '翻译'];
export const HOME_B = ['交流', '流利', '答', '答案', '举例', '例如', '例子'];
export const HOME_C = ['解释', '理解', '仅', '仅仅', '区别', '说法'];

type Both = ReturnType<typeof V>;
const TRANSLATOR = V('Người phiên dịch', 'The translator'), KEEPER = V('Bác giữ hồ sơ', 'The school archivist'), CHILD = V('Giọng trên cuộn băng', 'The voice on the tape');

/** In the old classroom (Stage 22), by day, with nobody outside the window. */
const room = (s: Step): Step => { const { enter } = s; return at('class')(Object.assign(s, { enter: () => { hour(.3); scenery.pupil = 4; enter?.(); } })); };
/** Somebody else than the one who stands there is heard. */
const heard = (who: Both, s: Step): Step => Object.assign(s, { name: () => who });
type Put = (x: number, z: number, more?: Partial<Guest>) => void;
const translator: Put = (x, z, more = {}) => put('translator', x, z, more), keeper: Put = (x, z, more = {}) => put('keeper', x, z, more), teacher: Put = (x, z, more = {}) => put('teacher', x, z, more), pupil: Put = (x, z, more = {}) => put('an', x, z, more), pig: Put = (x, z, more = {}) => put('pigsy', x, z, more);
/** Shows one thing alone while a character is taught. */
const alone = (what: Thing, size = 1.05) => (): void => { clearCloth(); show(what, 0, -2, size); shine(); };
/** What a chapter's orders do: somebody is glad when it is right, and a fish gets the school desk when it is not. */
const acts = (glad: Put, turn: () => number, good: readonly Thing[]) => (right: boolean): void => {
  clearCloth(); if (right) glad(-1.6, .3, { r: .4, mood: 'cheer' }); else pig(-1.5, .3, { r: .3, mood: 'sad' });
  show(right ? good[turn()] : 'nmdeskfish', 1.2, 0, .9); poof(right);
};
/** A jar with a question mark stands among the things to listen for: nobody speaks of it. */
const spare = (i: number): Row[string] => one(i, 'bmspare', 'Cái lọ có dấu hỏi. Không ai nhắc tới nó.', 'A jar with a question mark. Nobody spoke of it.', .9);
const FIND = V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), THIS = V('Hình này', 'This one'), MORE = V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.');
const GO = V('Đọc rồi tới đúng hình', 'Read and go there'), HERE = V('Đặt ở đây', 'Put it here');
const WHERE = [-4.2, -1.4, 1.4, 4.2] as const;

// ---- Chapter 75A: Two scripts ---------------------------------------------------------------------------------------------------------------
const FOUR_A: Row = {
  listening: one(0, 'nmlistening', 'Đeo tai nghe, đồng hồ chỉ nửa tiếng: 练习半小时听力.', 'Headphones on, and half an hour on the clock: 练习半小时听力.', .9),
  mandarin: one(1, 'nmmandarin', 'Nói “你好”, ba dấu đúng xanh: 普通话很标准.', 'A “你好”, and three green ticks: 普通话很标准.', .9),
  grammar: one(2, 'nmgrammar', 'Ba khối chữ xếp đúng thứ tự một, hai, ba: 语法很清楚.', 'Three blocks in the right order, one, two, three: 语法很清楚.', .9),
  spoken: one(3, 'nmspoken', 'Hai người bạn nói qua nói lại: 练习口语.', 'Two friends who talk back and forth: 练习口语.', .9),
};
const LINE_A = {
  mandarin: V('她的普通话说得很标准: nói TIẾNG PHỔ THÔNG rất chuẩn.', '她的普通话说得很标准: very standard MANDARIN.'),
  spoken: V('她每天都跟中国朋友练习口语: luyện KHẨU NGỮ.', '她每天都跟中国朋友练习口语: she practises SPEAKING.'),
  listening: V('我每天练习半小时听力: luyện NGHE nửa tiếng.', '我每天练习半小时听力: half an hour of LISTENING.'),
  grammar: V('这个句子的语法很清楚: NGỮ PHÁP rõ ràng.', '这个句子的语法很清楚: the GRAMMAR is clear.'),
  term: V('请解释一下这个词语的意思: nghĩa của TỪ NGỮ này.', '请解释一下这个词语的意思: what this WORD means.'),
  text: V('这本书的文字很简单: CHỮ VIẾT đơn giản.', '这本书的文字很简单: the WRITING is simple.'),
  translate: V('把这段话翻译成中文: DỊCH sang tiếng Trung.', '把这段话翻译成中文: TRANSLATE it into Chinese.'),
};
const CALLS_A: Call[] = [
  { need: 'spoken', words: ['口语'], short: 'rv_s75_spoken', full: 'rv_s75_spoken_not', meant: LINE_A.spoken },
  { need: 'grammar', words: ['语法'], short: 'rv_s75_grammar', full: 'rv_s75_grammar_not', meant: LINE_A.grammar },
  { need: 'mandarin', words: ['普通话'], short: 'rv_s75_mandarin', full: 'rv_s75_mandarin_not', meant: LINE_A.mandarin },
  { need: 'listening', words: ['听力'], short: 'rv_s75_listening', full: 'rv_s75_listening_not', meant: LINE_A.listening },
];
const PAPERS: Row = {
  text: one(0, 'nmtext', 'Quyển sách mở, chỉ có mấy chữ to: 文字很简单.', 'An open book with a few big characters: 文字很简单.', .9),
  spare: spare(1),
  term: one(2, 'nmterm', 'Tấm thẻ một chữ, bên cạnh là hình và dấu hỏi: 这个词语的意思.', 'A card with one word, a picture and a question mark: 这个词语的意思.', .9),
  translate: one(3, 'nmtranslate', 'Từ ABC, mũi tên chỉ sang 中文: 翻译成中文.', 'From ABC, an arrow points to 中文: 翻译成中文.', .9),
};
const PAPER_CALLS: Call[] = [
  { need: 'translate', words: ['翻译'], short: 'rv_s75_translate', full: 'rv_s75_translate_not', meant: LINE_A.translate },
  { need: 'text', words: ['文字'], short: 'rv_s75_text', full: 'rv_s75_text_not', meant: LINE_A.text },
  { need: 'term', words: ['词语'], short: 'rv_s75_term', full: 'rv_s75_term_not', meant: LINE_A.term },
];

let turnA = 0;
const askA = (): void => { translator(-3.6, .2, { r: .4, mood: turnA === 0 ? 'wave' : '' }); show((['nmmandarin', 'nmspoken', 'nmterm'] as const)[turnA] ?? 'nmterm', 3.6, -.3, .7); };
const doA = acts(translator, () => turnA, ['nmmandarin', 'nmlistening', 'nmtranslate']);
const actA = (_: string[], right: boolean): void => { doA(right); if (right) turnA++; };
const ASKS_A: Errand[] = [
  { slots: [['她的普通话', '她的葡萄酒'], ['说得', '卖得'], ['很标准', '很新鲜']], want: ['她的普通话', '说得', '很标准'], about: ['普通话', '说', '标准'], line: lineOf('rv_s75_ask_mandarin'), does: actA,
    say: V('Giọng cô giáo trên băng ai cũng hiểu. Nói: TIẾNG PHỔ THÔNG CỦA CÔ ẤY RẤT CHUẨN.', 'Everybody understands the teacher on the tape. Say: SHE SPEAKS VERY STANDARD MANDARIN.'), said: V('Đúng thế! Vậy mà các bạn trong lớp vẫn phải luyện thêm.', 'Quite so! And still the class has to practise.'),
    gag: got => told(got.join(''), `${{ 她的普通话: 'Tiếng phổ thông', 她的葡萄酒: 'Rượu vang' }[got[0]]} của cô ấy ${{ 说得: 'nói', 卖得: 'bán' }[got[1]]} rất ${{ 很标准: 'chuẩn', 很新鲜: 'tươi' }[got[2]]}.`, `Her ${{ 她的普通话: 'Mandarin', 她的葡萄酒: 'wine' }[got[0]]} ${{ 说得: 'is spoken', 卖得: 'is sold' }[got[1]]} very ${{ 很标准: 'correctly', 很新鲜: 'freshly' }[got[2]]}.`, [
      V('Bát Giới ghé tai vào chai rượu, chờ nó lên tiếng. TIẾNG PHỔ THÔNG là 普通话.', 'Pigsy puts his ear to the bottle and waits for it to speak. MANDARIN is 普通话.'), V('Bát Giới hỏi mua nửa cân tiếng phổ thông. NÓI là 说.', 'Pigsy asks for half a kilo of Mandarin. To SPEAK is 说.'), V('Bát Giới ngửi thử: đúng là chưa ôi! CHUẨN là 标准.', 'Pigsy sniffs at it: not off yet! STANDARD is 标准.')], got, ['她的普通话', '说得', '很标准']) },
  { slots: [['我们每天', '我们一百年'], ['练习', '不要'], ['口语和听力', '饼干和汽水']], want: ['我们每天', '练习', '口语和听力'], about: ['天', '练习', '口语'], line: lineOf('rv_s75_ask_daily'), does: actA,
    say: V('Người phiên dịch hỏi lớp luyện gì. Nói: CHÚNG TÔI LUYỆN NÓI VÀ NGHE MỖI NGÀY.', 'The translator asks what the class practises. Say: WE PRACTISE SPEAKING AND LISTENING EVERY DAY.'), said: V('Chăm quá! Giờ có một từ mà cả lớp không ai hiểu.', 'How diligent! Now here is a word that nobody understands.'),
    gag: got => told(got.join(''), `Chúng tôi ${{ 练习: 'luyện', 不要: 'không cần' }[got[1]]} ${{ 口语和听力: 'nói và nghe', 饼干和汽水: 'bánh quy và nước ngọt' }[got[2]]} ${{ 我们每天: 'mỗi ngày', 我们一百年: 'một trăm năm' }[got[0]]}.`, `${{ 我们每天: 'Every day', 我们一百年: 'For a hundred years' }[got[0]]} we ${{ 练习: 'practise', 不要: 'refuse' }[got[1]]} ${{ 口语和听力: 'speaking and listening', 饼干和汽水: 'biscuits and pop' }[got[2]]}.`, [
      V('Bát Giới đếm ngón tay, rồi xin nghỉ sớm. MỖI NGÀY là 每天.', 'Pigsy counts on his fingers, and asks to leave early. EVERY DAY is 每天.'), V('Cả lớp bịt tai, ngậm miệng. Yên tĩnh thật! LUYỆN là 练习.', 'The class covers its ears and shuts its mouth. How quiet! To PRACTISE is 练习.'), V('Bát Giới xung phong luyện môn này tới khuya. NÓI VÀ NGHE là 口语和听力.', 'Pigsy volunteers to practise that until midnight. SPEAKING AND LISTENING are 口语和听力.')], got, ['我们每天', '练习', '口语和听力']) },
  { slots: [['请帮我', '请别'], ['翻译', '打扫'], ['这个词语', '这个月亮']], want: ['请帮我', '翻译', '这个词语'], about: ['帮', '翻译', '词语'], line: lineOf('rv_s75_ask_translate'), does: actA,
    say: V('Từ lạ nằm trong sổ. Nhờ người phiên dịch: XIN GIÚP TÔI DỊCH TỪ NÀY.', 'The strange word stands in the register. Ask the translator: PLEASE HELP ME TRANSLATE THIS WORD.'),
    gag: got => told(got.join(''), `Xin ${{ 请帮我: 'giúp tôi', 请别: 'đừng' }[got[0]]} ${{ 翻译: 'dịch', 打扫: 'quét dọn' }[got[1]]} ${{ 这个词语: 'từ này', 这个月亮: 'mặt trăng này' }[got[2]]}.`, `Please ${{ 请帮我: 'help me', 请别: 'don’t' }[got[0]]} ${{ 翻译: 'translate', 打扫: 'sweep' }[got[1]]} this ${{ 这个词语: 'word', 这个月亮: 'moon' }[got[2]]}.`, [
      V('Người phiên dịch lặng lẽ cất từ điển đi. GIÚP TÔI là 帮我.', 'The translator quietly puts the dictionary away. HELP ME is 帮我.'), V('Bát Giới quét một nhát, từ ấy bay ra cửa sổ. DỊCH là 翻译.', 'One sweep from Pigsy, and it flies out of the window. To TRANSLATE is 翻译.'), V('Người phiên dịch ngước lên trời, rồi xin thêm thời gian. TỪ NGỮ là 词语.', 'The translator looks up at the sky, and asks for more time. A WORD is 词语.')], got, ['请帮我', '翻译', '这个词语']) },
];

type Side = 'mf' | 'ms' | 'pf' | 'ps';
const SIDES: Spot<Side>[] = [
  { k: 'ps', x: WHERE[0], open: 'nmqps', full: 'nmlps', is: V('Tờ giấy có ngôi trường: chữ viết.', 'A sheet with a school on it: the written side.') },
  { k: 'mf', x: WHERE[1], open: 'nmqmf', full: 'nmlmf', is: V('Cái miệng đang nói ra con cá: khẩu ngữ.', 'A mouth that says a fish: the spoken side.') },
  { k: 'pf', x: WHERE[2], open: 'nmqpf', full: 'nmlpf', is: V('Tờ giấy có con cá: chữ viết.', 'A sheet with a fish on it: the written side.') },
  { k: 'ms', x: WHERE[3], open: 'nmqms', full: 'nmlms', is: V('Cái miệng đang nói ra ngôi trường: khẩu ngữ.', 'A mouth that says a school: the spoken side.') },
];
const LABELS: Told<Side>[] = [
  { need: 'mf', key: 'rv_s75_to_mf', words: ['口语'], meant: V('请把鱼放在口语这边: con cá, bên KHẨU NGỮ.', '请把鱼放在口语这边: the fish, on the SPOKEN side.'), said: V('Đúng: bạn ấy nói ra con cá! Nhãn tiếp theo.', 'Right: a fish is what the child said! Next label.') },
  { need: 'ps', key: 'rv_s75_to_ps', words: ['文字'], meant: V('请把学校放在文字这边: trường học, bên CHỮ VIẾT.', '请把学校放在文字这边: the school, on the WRITTEN side.'), said: V('Đúng: trong sổ có ghi trường học! Còn hai nhãn.', 'Right: the school is in the register! Two labels left.') },
  { need: 'ms', key: 'rv_s75_to_ms', words: ['口语'], meant: V('请把学校放在口语这边: trường học, bên KHẨU NGỮ.', '请把学校放在口语这边: the school, on the SPOKEN side.'), said: V('Đúng: bạn ấy cũng nhắc tới trường! Nhãn cuối.', 'Right: the child spoke of the school as well! Last label.') },
  { need: 'pf', key: 'rv_s75_to_pf', words: ['文字'], meant: V('请把鱼放在文字这边: con cá, bên CHỮ VIẾT.', '请把鱼放在文字这边: the fish, on the WRITTEN side.'), said: V('', '') },
];

const ONE: Record<string, Step> = {
  rv_s75a_intro: room(halves(tell({
    who: 'villager', name: () => TRANSLATOR, line: () => 'rv_s75_first', next: 'rv_s75a_teach1', watch: ROOM,
    enter: () => { fresh(); show('nmslate', -2.6, -3.8, .95); translator(.2, -2.6, { r: -.2, mood: 'wave' }); keeper(1.8, -2.5, { r: -.4 }); place(4.9, .7); },
    text: () => V('Cuộn băng còn chạy tiếp: “我家在鱼村。” Làng Cá? Sổ không có làng nào tên ấy, nên bác giữ hồ sơ định gạch luôn. Người phiên dịch cầm phấn vẽ một con cá lên bảng: “先别写，听她怎么说。”', 'The tape runs on: “我家在鱼村。” Fish Village? There is no such village in the register, and the archivist is about to strike it out. The translator picks up the chalk and draws a fish: “先别写，听她怎么说。”'),
  }))),
  rv_s75a_teach1: room(teach({
    who: 'sandy', next: 'rv_s75a_signs',
    list: [
      { ch: '话', word: '普通话', only: PARTS.话, say: V('讠 lời nói ở bên trái. Viết 舌 cái lưỡi: 话, lời. 普通 chung + 话: TIẾNG PHỔ THÔNG!', '讠, speech, is on the left. Write 舌, a tongue: 话, talk. 普通, common + 话: MANDARIN!'), does: alone('nmmandarin') },
      { ch: '语', word: '口语', only: PARTS.语, say: V('讠 lại ở bên trái. Viết 吾 (五 trên 口): 语, ngôn ngữ. 口 miệng + 语: KHẨU NGỮ!', '讠 again on the left. Write 吾 (五 above 口): 语, language. 口, the mouth + 语: SPOKEN LANGUAGE!'), does: alone('nmspoken') },
      { ch: '听', word: '听力', only: PARTS.听, say: V('口 ở bên trái. Viết 斤 bên phải: 听, nghe. 听 + 力 sức: KỸ NĂNG NGHE!', '口 is on the left. Write 斤 on the right: 听, to listen. 听 + 力, power: LISTENING!'), does: alone('nmlistening') },
      { ch: '法', word: '语法', only: PARTS.法, say: V('氵 nước ở bên trái. Viết 去 đi: 法, phép tắc. 语 + 法: NGỮ PHÁP!', '氵, water, is on the left. Write 去, to go: 法, a rule. 语 + 法: GRAMMAR!'), does: alone('nmgrammar') },
    ],
    after: V('口语 thì nói ra, 听力 thì nghe vào!', '口语 goes out of the mouth, and 听力 goes into the ear!'),
  })),
  rv_s75a_signs: room(impostor({
    who: 'sandy', words: ['普通话', '口语', '听力', '语法', '白酒', '寒假', '工资'], next: 'rv_s75a_hear1',
    say: V('Tranh dạy tiếng treo quanh lớp, mà mỗi lượt có một nhãn dán nhầm. Tấm nào?', 'Language posters hang round the classroom, and each time one has the wrong label. Which one?'),
    after: V('Nhãn đúng hết rồi. Giờ nghe nhé!', 'All the labels are right. Now listen!'),
    rounds: [
      { said: V('Đúng! Hai người bạn trò chuyện là 口语. Thêm lượt nữa.', 'Right! Two friends who talk are 口语. Once more.'), stands: [
        { hz: '听力', under: thing('nmlistening', .9), no: V('Tai nghe và nửa tiếng: 听力 đúng rồi.', 'Headphones and half an hour: 听力 is right.'), words: ['听力'] },
        { hz: '白酒', under: thing('nmspoken', .9), lies: true, truth: '口语', words: ['白酒', '口语'] },
        { hz: '语法', under: thing('nmgrammar', .9), no: V('Ba khối chữ đúng thứ tự: 语法 đúng rồi.', 'Three blocks in order: 语法 is right.'), words: ['语法'] },
      ] },
      { said: V('Đúng! Chữ xếp đúng thứ tự là 语法. Lượt cuối.', 'Right! Words in the right order are 语法. Last one.'), stands: [
        { hz: '寒假', under: thing('nmgrammar', .9), lies: true, truth: '语法', words: ['寒假', '语法'] },
        { hz: '普通话', under: thing('nmmandarin', .9), no: V('“你好”, ba dấu đúng: 普通话 đúng rồi.', '“你好” with three ticks: 普通话 is right.'), words: ['普通话'] },
        { hz: '听力', under: thing('nmlistening', .9), no: V('Cái tai nghe to thế kia: 听力 đúng rồi.', 'Such big headphones: 听力 is right.'), words: ['听力'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '口语', under: thing('nmspoken', .9), no: V('Nói qua nói lại: 口语 đúng rồi.', 'Talk that goes back and forth: 口语 is right.'), words: ['口语'] },
        { hz: '语法', under: thing('nmgrammar', .9), no: V('我, 吃, 鱼, một, hai, ba: 语法 đúng rồi.', '我, 吃, 鱼, one, two, three: 语法 is right.'), words: ['语法'] },
        { hz: '工资', under: thing('nmmandarin', .9), lies: true, truth: '普通话', words: ['工资', '普通话'] },
      ] },
    ],
  })),
  rv_s75a_hear1: room(heard(TRANSLATOR, hearFour({
    row: FOUR_A, calls: CALLS_A, next: 'rv_s75a_ink1', name: () => TRANSLATOR, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Người phiên dịch kể chuyện học tiếng. Nghe rồi tới đúng hình!', 'The translator talks about learning a language. Listen, and go to the right picture!'),
    after: V('Bốn câu, bạn nghe ra cả bốn! 听力 của bạn tốt thật!', 'Four sentences, and you heard them all! Your 听力 is very good!'),
  }))),
  rv_s75a_ink1: room(mend({
    who: 'tripitaka', words: ['普通话', '口语', '听力', '语法'], trace: true, hide: true, next: 'rv_s75a_teach2',
    get only() { return { 话: PARTS.话, 语: PARTS.语, 听: PARTS.听, 法: PARTS.法 }; },
    holes: [
      { hz: '普通话', at: 2, caption: V('tiếng phổ thông', 'Mandarin'), line: '普通话' },
      { hz: '口语', at: 1, caption: V('khẩu ngữ', 'spoken language'), line: '口语' },
      { hz: '听力', at: 0, caption: V('kỹ năng nghe', 'listening'), line: '听力' },
      { hz: '语法', at: 1, caption: V('ngữ pháp', 'grammar'), line: '语法' },
    ],
    say: i => [V('Bụi phấn che mất mấy tấm bảng! “TIẾNG PHỔ THÔNG”: chữ cuối, 话.', 'Chalk dust has covered the signs! “MANDARIN”: the last character, 话.'), V('“KHẨU NGỮ”: chữ cuối, 语.', '“SPOKEN LANGUAGE”: the last character, 语.'), V('“KỸ NĂNG NGHE”: chữ đầu, 听.', '“LISTENING”: the first character, 听.'), V('“NGỮ PHÁP”: chữ cuối, 法.', '“GRAMMAR”: the last character, 法.')][i],
    after: V('Bảng sạch rồi. Giờ xem thử những gì nằm trên giấy.', 'The signs are clean. Now have a look at what is on paper.'),
  })),
  rv_s75a_teach2: room(teach({
    who: 'tripitaka', next: 'rv_s75a_read',
    list: [
      { ch: '词', word: '词语', only: PARTS.词, say: V('讠 ở bên trái. Viết 司 bên phải: 词, một từ. 词 + 语: TỪ NGỮ!', '讠 is on the left. Write 司 on the right: 词, a word. 词 + 语: a WORD, an expression!'), does: alone('nmterm') },
      { ch: '文', word: '文字', say: V('Bốn nét đan nhau như hình vẽ: 文. 文 + 字: CHỮ VIẾT!', 'Four strokes that cross like a pattern: 文. 文 + 字: WRITING!'), does: alone('nmtext') },
      { ch: '译', word: '翻译', only: PARTS.译, say: V('讠 ở bên trái. Viết phần bên phải: 译, dịch. 翻 lật qua + 译: DỊCH!', '讠 is on the left. Write the right side: 译, to interpret. 翻, to turn over + 译: to TRANSLATE!'), does: alone('nmtranslate') },
    ],
    after: V('翻译 vừa là việc dịch, vừa là người dịch!', '翻译 is the work, and also the person who does it!'),
  })),
  rv_s75a_read: room(readTo({
    who: 'sandy', name: V('Giấy nhớ của người phiên dịch', 'The translator’s notes'), label: GO, button: HERE, words: ['词语', '文字', '翻译'], row: PAPERS, next: 'rv_s75a_hear2',
    say: V('Người phiên dịch dán ba mẩu giấy lên bảng. Đọc từng mẩu: nó nói về hình nào?', 'The translator has stuck three notes on the board. Read each one: which picture is it about?'),
    after: V('Đọc được cả ba mẩu rồi!', 'You have read all three!'),
    notices: [
      { line: 'rv_s75_text', words: ['文字'], need: 'text', meant: LINE_A.text, said: V('Đúng: sách chỉ có mấy chữ to! Mẩu tiếp theo.', 'Right: a book with a few big characters! Next note.') },
      { line: 'rv_s75_translate', words: ['翻译'], need: 'translate', meant: LINE_A.translate, said: V('Đúng: từ ABC sang 中文! Còn một mẩu.', 'Right: from ABC to 中文! One left.') },
      { line: 'rv_s75_term', words: ['词语'], need: 'term', meant: LINE_A.term, said: V('', '') },
    ],
  })),
  rv_s75a_hear2: room(heard(TRANSLATOR, hearFour({
    row: PAPERS, calls: PAPER_CALLS, next: 'rv_s75a_say', name: () => TRANSLATOR, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Giờ người phiên dịch đọc to lên, giấy nhớ thì gỡ hết. Nghe rồi tới đúng hình!', 'Now the notes are gone, and the translator reads them out. Listen, and go to the right picture!'),
    after: V('Không cần nhìn chữ mà vẫn hiểu!', 'You understood without seeing a word!'),
  }))),
  rv_s75a_say: room(counted(() => { turnA = 0; }, errands(beside(askA), {
    who: 'wukong', words: ['她', '普通话', '说', '标准', '我们', '天', '练习', '口语', '听力', '请', '帮', '我', '翻译', '词语'], whole: true, next: 'rv_s75a_ink2',
    after: V('“鱼村”: người phiên dịch gật gù, chưa vội trả lời.', '“鱼村”: the translator nods, and is in no hurry to answer.'), rounds: ASKS_A,
  }))),
  rv_s75a_ink2: room(mend({
    who: 'tripitaka', words: ['词语', '文字', '翻译', '普通话'], hide: true, next: 'rv_s75a_sides',
    get only() { return { 词: PARTS.词, 译: PARTS.译, 话: PARTS.话 }; },
    holes: [
      { hz: '词语', at: 0, caption: V('từ ngữ', 'a word'), line: '词语' },
      { hz: '文字', at: 0, caption: V('chữ viết', 'writing'), line: '文字' },
      { hz: '翻译', at: 1, caption: V('dịch', 'to translate'), line: '翻译' },
      { hz: '普通话', at: 2, caption: V('tiếng phổ thông', 'Mandarin'), line: '普通话' },
    ],
    say: i => [V('Viết nhãn cho hồ sơ, từ trí nhớ! “TỪ NGỮ”: chữ đầu, 词.', 'Write labels for the files from memory! “A WORD”: the first character, 词.'), V('“CHỮ VIẾT”: chữ đầu, 文.', '“WRITING”: the first character, 文.'), V('“DỊCH”: chữ cuối, 译.', '“To TRANSLATE”: the last character, 译.'), V('“TIẾNG PHỔ THÔNG”: chữ cuối, 话.', '“MANDARIN”: the last character, 话.')][i],
    after: V('Nhãn xong rồi. Giờ đặt lời nói bên cạnh sổ!', 'The labels are done. Now lay what was said beside what was written!'),
  })),
  rv_s75a_sides: room(heard(TRANSLATOR, filling(SIDES, LABELS, {
    label: V('Nghe rồi đặt đúng nhãn', 'Listen and place the label'), words: ['口语', '文字'], next: 'rv_s75a_pig', button: V('Đặt ở đây', 'Put it here'), slip: 'nmdeskfish',
    say: V('Cái miệng là lời bạn ấy nói, tờ giấy là sổ ghi. Nghe hai điều: 鱼 hay 学校, và bên 口语 hay bên 文字!', 'The mouth is what the child said, and the sheet is the register. Listen for two things: 鱼 or 学校, and is it the 口语 or the 文字 side?'),
    oops: V('Nhãn sai chỗ, thế là con cá được ngồi bàn học. Nghe lại nhé.', 'The label goes astray, and a fish is given the school desk. Listen again.'), after: V('Hai bên giờ khớp nhau rồi! Con cá không phải lỗi, nó là một chỗ.', 'Now both sides agree! The fish is no mistake: it is a place.'),
  }))),
  rv_s75a_pig: room(readable(lies({
    words: ['听力', '语法', '词语', '翻译'], next: 'rv_s75a_end',
    say: V('Bát Giới làm phiên dịch một buổi. Hắn nói khớp với hình thì tới 对, không khớp thì tới 不对!', 'Pigsy is the translator for today. If what he says fits the picture, walk to 对. If not, to 不对!'),
    after: V('Bát Giới dịch mọi câu thành “tới giờ ăn rồi”.', 'Pigsy translates every sentence as “time to eat”.'),
    rounds: [
      { line: lineOf('rv_s75_listening'), honest: true, words: ['听力'], no: V('Tai nghe, nửa tiếng: 练习半小时听力 nói đúng!', 'Headphones and half an hour: 练习半小时听力 is true!'), scene: () => show('nmlistening', 1.4, .1, .95) },
      { line: lineOf('rv_s75_grammar'), honest: false, words: ['语法'], no: V('Đây là hai người trò chuyện, đâu có câu nào để xem 语法!', 'Two people talk here. There is no sentence whose 语法 you could see!'), scene: () => show('nmspoken', 1.4, .1, .95) },
      { line: lineOf('rv_s75_term'), honest: false, words: ['词语'], no: V('Có tiếng phổ thông với ba dấu đúng, đâu có ai hỏi nghĩa một 词语!', 'That is good Mandarin with three ticks. Nobody asks what a 词语 means!'), scene: () => show('nmmandarin', 1.4, .1, .95) },
      { line: lineOf('rv_s75_translate'), honest: true, words: ['翻译'], no: V('ABC biến thành 中文: 翻译成中文 nói đúng!', 'ABC turns into 中文: 翻译成中文 is true!'), scene: () => show('nmtranslate', 1.4, .1, .95) },
    ],
  }))),
  rv_s75a_end: room({
    who: 'wukong', read: true, apart: true, next: 'rv_s75b_intro', watch: () => ROOM, card: () => wonCard(HOME_A, g),
    enter: () => { show('nmslate', -2.6, -3.8, .95); translator(-.1, -2.7, { r: .1, mood: 'cheer' }); keeper(1.8, -2.6, { r: -.3 }); place(4.9, .6); tomorrow(...HOME_A); sfx.win(); },
    say: V('Lời nói và sổ sách đã nằm cạnh nhau! Bạn ấy nói về nhà mình, còn người ghi sổ lại tưởng là món cá. Nghỉ ở đây hay đi tiếp?', 'What was said and what was written lie side by side! The child spoke of home, and the clerk thought of dinner. Rest here, or go on?'),
  }),
};

// ---- Chapter 75B: Give an example -----------------------------------------------------------------------------------------------------------
const FOUR_B: Row = {
  reply: one(0, 'nmreply', 'Giơ tay, ba câu hỏi, ba dấu đúng: 答对了所有问题.', 'A raised hand, three questions and three ticks: 答对了所有问题.', .9),
  solution: one(1, 'nmsolution', 'Tờ giấy có phép tính, bút viết số 2 đỏ: 答案写在纸上.', 'A sum on a sheet, and a red 2 from the pencil: 答案写在纸上.', .9),
  exchange: one(2, 'nmexchange', 'Bốn người, mũi tên qua lại quanh quyển sách: 交流学习经验.', 'Four people, and arrows to and from a book: 交流学习经验.', .9),
  fluent: one(3, 'nmfluent', 'ABCD chảy ra như dòng nước: 英语说得非常流利.', 'ABCD runs out like a river: 英语说得非常流利.', .9),
};
const LINE_B = {
  exchange: V('大家经常在一起交流学习经验: TRAO ĐỔI kinh nghiệm.', '大家经常在一起交流学习经验: they EXCHANGE study tips.'),
  fluent: V('她的英语说得非常流利: nói TRÔI CHẢY.', '她的英语说得非常流利: she speaks FLUENTLY.'),
  reply: V('他答对了老师问的所有问题: TRẢ LỜI đúng hết.', '他答对了老师问的所有问题: he ANSWERED them all.'),
  solution: V('请把你的答案写在纸上: viết ĐÁP ÁN lên giấy.', '请把你的答案写在纸上: write the ANSWER on paper.'),
  show: V('你能举例说明一下吗: NÊU VÍ DỤ được không?', '你能举例说明一下吗: could you GIVE AN EXAMPLE?'),
  such: V('我喜欢运动，例如跑步和游泳: VÍ DỤ NHƯ chạy và bơi.', '我喜欢运动，例如跑步和游泳: SUCH AS running and swimming.'),
  sample: V('老师举了一个很容易懂的例子: một VÍ DỤ dễ hiểu.', '老师举了一个很容易懂的例子: an EXAMPLE that is easy to get.'),
};
const CALLS_B: Call[] = [
  { need: 'exchange', words: ['交流'], short: 'rv_s75_exchange', full: 'rv_s75_exchange_not', meant: LINE_B.exchange },
  { need: 'reply', words: ['答'], short: 'rv_s75_reply', full: 'rv_s75_reply_not', meant: LINE_B.reply },
  { need: 'fluent', words: ['流利'], short: 'rv_s75_fluent', full: 'rv_s75_fluent_not', meant: LINE_B.fluent },
  { need: 'solution', words: ['答案'], short: 'rv_s75_solution', full: 'rv_s75_solution_not', meant: LINE_B.solution },
];
const EXAMPLES: Row = {
  show: one(0, 'nmshow', 'Có người hỏi, người kia đưa ra ba hình: 举例说明一下.', 'Somebody asks, and gets three pictures: 举例说明一下.', .9),
  such: one(1, 'nmsuch', 'Một người chạy, một người bơi: 例如跑步和游泳.', 'One runs, and one swims: 例如跑步和游泳.', .9),
  spare: spare(2),
  sample: one(3, 'nmsample', 'Thầy vẽ con cá lên bảng, bóng đèn sáng trên đầu trò: 很容易懂的例子.', 'The teacher draws a fish, and a light goes on: 很容易懂的例子.', .9),
};
const EXAMPLE_CALLS: Call[] = [
  { need: 'sample', words: ['例子'], short: 'rv_s75_sample', full: 'rv_s75_sample_not', meant: LINE_B.sample },
  { need: 'show', words: ['举例'], short: 'rv_s75_show', full: 'rv_s75_show_not', meant: LINE_B.show },
  { need: 'such', words: ['例如'], short: 'rv_s75_such', full: 'rv_s75_such_not', meant: LINE_B.such },
];

let turnB = 0;
const askB = (): void => { teacher(-3.6, .2, { r: .4, mood: turnB === 0 ? 'wave' : '' }); show((['nmfluent', 'nmshow', 'nmseqpaper'] as const)[turnB] ?? 'nmseqpaper', 3.6, -.3, .7); };
const doB = acts(teacher, () => turnB, ['nmfluent', 'nmsample', 'nmsolution']);
const actB = (_: string[], right: boolean): void => { doB(right); if (right) turnB++; };
const ASKS_B: Errand[] = [
  { slots: [['她', '她的椅子'], ['答得', '睡得'], ['很流利', '很香']], want: ['她', '答得', '很流利'], about: ['她', '答', '流利'], line: lineOf('rv_s75_ask_fluent'), does: actB,
    say: V('Nghe lại cuộn băng: không hề ngập ngừng! Nói: BẠN ẤY ĐÁP RẤT TRÔI CHẢY.', 'Listen to the tape again: not one pause! Say: SHE ANSWERS VERY FLUENTLY.'), said: V('Thầy giáo cũ gật đầu. Nhưng 鱼村 là làng nào?', 'The old teacher nods. But which village is 鱼村?'),
    gag: got => told(got.join(''), `${{ 她: 'Bạn ấy', 她的椅子: 'Cái ghế của bạn ấy' }[got[0]]} ${{ 答得: 'đáp', 睡得: 'ngủ' }[got[1]]} rất ${{ 很流利: 'trôi chảy', 很香: 'ngon' }[got[2]]}.`, `${{ 她: 'She', 她的椅子: 'Her chair' }[got[0]]} ${{ 答得: 'answers', 睡得: 'sleeps' }[got[1]]} very ${{ 很流利: 'fluently', 很香: 'soundly' }[got[2]]}.`, [
      V('Bát Giới hỏi cái ghế thêm một câu cho chắc. BẠN ẤY là 她.', 'Pigsy asks the chair one more question, to make sure. SHE is 她.'), V('Bát Giới bảo hắn cũng giỏi môn này. ĐÁP là 答.', 'Pigsy says that he is good at this too. To ANSWER is 答.'), V('Bát Giới hít một hơi: câu trả lời có mùi bánh bao. TRÔI CHẢY là 流利.', 'Pigsy takes a sniff: the answer smells of buns. FLUENT is 流利.')], got, ['她', '答得', '很流利']) },
  { slots: [['请你', '请冰箱'], ['举例', '唱歌'], ['说明一下', '休息一下']], want: ['请你', '举例', '说明一下'], about: ['你', '举例', '说明'], line: lineOf('rv_s75_ask_example'), does: actB,
    say: V('Nhờ người phiên dịch: XIN BẠN NÊU VÍ DỤ GIẢI THÍCH MỘT CHÚT.', 'Ask the translator: PLEASE GIVE AN EXAMPLE TO EXPLAIN.'), said: V('Con cá trên bảng chính là ví dụ! Giờ ghi lại đáp án.', 'The fish on the board is the example! Now write down the answer.'),
    gag: got => told(got.join(''), `Xin ${{ 请你: 'bạn', 请冰箱: 'tủ lạnh' }[got[0]]} ${{ 举例: 'nêu ví dụ', 唱歌: 'hát' }[got[1]]} ${{ 说明一下: 'giải thích một chút', 休息一下: 'nghỉ một chút' }[got[2]]}.`, `${{ 请你: 'Please', 请冰箱: 'Dear fridge, please' }[got[0]]} ${{ 举例: 'give an example', 唱歌: 'sing' }[got[1]]} to ${{ 说明一下: 'explain', 休息一下: 'have a rest' }[got[2]]}.`, [
      V('Cửa tủ mở ra. Ví dụ lạnh ngắt: một cái bánh. BẠN là 你.', 'The fridge door opens. Its example is ice cold: a cake. YOU is 你.'), V('Người phiên dịch hắng giọng. Cả lớp vội bịt tai. NÊU VÍ DỤ là 举例.', 'The translator clears her throat, and the class covers its ears. To GIVE AN EXAMPLE is 举例.'), V('Bát Giới nằm xuống, nêu ví dụ rất sinh động. GIẢI THÍCH là 说明.', 'Pigsy lies down, and gives a very vivid example. To EXPLAIN is 说明.')], got, ['请你', '举例', '说明一下']) },
  { slots: [['请把答案', '请把月饼'], ['写在', '丢在'], ['纸上', '雪上']], want: ['请把答案', '写在', '纸上'], about: ['答案', '写', '纸'], line: lineOf('rv_s75_ask_paper'), does: actB,
    say: V('Đừng để mất lần nữa. Nói: XIN VIẾT ĐÁP ÁN LÊN GIẤY.', 'It must not get lost again. Say: PLEASE WRITE THE ANSWER ON THE PAPER.'),
    gag: got => told(got.join(''), `Xin ${{ 写在: 'viết', 丢在: 'vứt' }[got[1]]} ${{ 请把答案: 'đáp án', 请把月饼: 'bánh trung thu' }[got[0]]} lên ${{ 纸上: 'giấy', 雪上: 'tuyết' }[got[2]]}.`, `Please ${{ 写在: 'write', 丢在: 'throw' }[got[1]]} the ${{ 请把答案: 'answer', 请把月饼: 'mooncake' }[got[0]]} on the ${{ 纸上: 'paper', 雪上: 'snow' }[got[2]]}.`, [
      V('Bát Giới xin phép kiểm tra bài bằng miệng. ĐÁP ÁN là 答案.', 'Pigsy offers to mark it with his mouth. The ANSWER is 答案.'), V('Bốp! Đáp án bật vào trán Bát Giới. VIẾT là 写.', 'Smack! The answer bounces off Pigsy’s forehead. To WRITE is 写.'), V('Sáng ra nắng lên, đáp án chảy thành vũng. GIẤY là 纸.', 'In the morning the sun comes out, and the answer is a puddle. PAPER is 纸.')], got, ['请把答案', '写在', '纸上']) },
];

type Pair = 'fo' | 'fb' | 'bo' | 'bb';
const OUTSIDE: Spot<Pair>[] = [
  { k: 'bb', x: WHERE[0], open: 'nmqbb', full: 'nmlbb', is: V('Tấm này có chim và cầu.', 'This one has a bird and a bridge.') },
  { k: 'fo', x: WHERE[1], open: 'nmqfo', full: 'nmlfo', is: V('Tấm này có cá và thuyền.', 'This one has a fish and a boat.') },
  { k: 'bo', x: WHERE[2], open: 'nmqbo', full: 'nmlbo', is: V('Tấm này có chim và thuyền.', 'This one has a bird and a boat.') },
  { k: 'fb', x: WHERE[3], open: 'nmqfb', full: 'nmlfb', is: V('Tấm này có cá và cầu.', 'This one has a fish and a bridge.') },
];
const SEEN: Told<Pair>[] = [
  { need: 'fb', key: 'rv_s75_to_fb', words: ['例如'], meant: V('例如鱼和桥: VÍ DỤ NHƯ cá và cầu.', '例如鱼和桥: SUCH AS fish and bridges.'), said: V('Đúng: cá và cầu! Bạn ấy kể tiếp.', 'Right: fish and bridges! The voice goes on.') },
  { need: 'fo', key: 'rv_s75_to_fo', words: ['例如'], meant: V('例如鱼和船: VÍ DỤ NHƯ cá và thuyền.', '例如鱼和船: SUCH AS fish and boats.'), said: V('Đúng: cá và thuyền! Còn một ví dụ.', 'Right: fish and boats! One example left.') },
  { need: 'bb', key: 'rv_s75_to_bb', words: ['例如'], meant: V('例如鸟和桥: VÍ DỤ NHƯ chim và cầu.', '例如鸟和桥: SUCH AS birds and bridges.'), said: V('', '') },
];
/** Small scenes with the word missing. */
const NOTES: Scene[] = [
  { strip: 'nmseqpaper', start: '老师，□写在哪儿？', want: '答案', signs: ['流利', '答案', '寒假'], line: 'rv_s75_seq_paper', words: ['答案'], about: V('Bài toán còn một ô trống.', 'The sum still has an empty box.'), said: V('Đúng: ĐÁP ÁN viết vào ô trống! Tấm tiếp theo.', 'Right: the ANSWER goes in the box! Next picture.'),
    oops: { 流利: ['nmfluent', V('流利 là trôi chảy, nói về cách nói. Ô trống này chờ một con số!', '流利 is fluent, and tells how somebody speaks. This box waits for a number!')], 寒假: ['rcwinter', V('寒假 là nghỉ đông. Nghỉ thì ai lại viết vào ô trống!', '寒假 is the winter break. Nobody writes a holiday in that box!')] } },
  { strip: 'nmseqfluent', start: '她说得真□！', want: '流利', signs: ['流利', '例子', '功课'], line: 'rv_s75_seq_fluent', words: ['流利'], about: V('Lời nói tuôn ra như ba dòng nước.', 'The words flow like three streams.'), said: V('Đúng: nói TRÔI CHẢY thật! Còn hai tấm.', 'Right: so FLUENT! Two pictures left.'),
    oops: { 例子: ['nmsample', V('例子 là một ví dụ. Nói thì “rất ví dụ” sao được!', '例子 is an example. Nobody speaks “very example”!')], 功课: ['rchomework', V('功课 là bài tập. Bạn ấy đang nói, có làm bài đâu!', '功课 is homework. This one is talking, not doing homework!')] } },
  { strip: 'nmseqshare', start: '我们每天用中文□。', want: '交流', signs: ['答案', '学费', '交流'], line: 'rv_s75_seq_share', words: ['交流'], about: V('Hai người bạn, lời chào bay qua bay lại.', 'Two friends, and greetings that fly both ways.'), said: V('Đúng: TRÒ CHUYỆN qua lại! Tấm cuối.', 'Right: they COMMUNICATE! Last picture.'),
    oops: { 答案: ['nmsolution', V('答案 là đáp án trên giấy. Ở đây cần một việc hai người cùng làm!', '答案 is an answer on paper. Here two people do something together!')], 学费: ['rctuition', V('学费 là học phí. Chào bạn thì đâu mất tiền!', '学费 is tuition. Saying hello costs nothing!')] } },
  { strip: 'nmseqsample', start: '我不懂，请给我一个□。', want: '例子', signs: ['交流', '例子', '流利'], line: 'rv_s75_seq_sample', words: ['例子'], about: V('Có người chưa hiểu, bên cạnh là tờ giấy vẽ hình.', 'Somebody doesn’t understand, and here is a sheet with pictures.'), said: V('', ''),
    oops: { 交流: ['nmexchange', V('交流 là trao đổi. Sau 一个 phải là một món, chẳng hạn cái hình kia!', '交流 is to exchange. After 一个 comes a thing, like those pictures!')], 流利: ['nmfluent', V('流利 là trôi chảy. Đâu xin ai “một cái trôi chảy” được!', '流利 is fluent. You can’t ask anybody for “one fluent”!')] } },
];

type Leaf = 'af' | 'as' | 'ef' | 'es';
const LEAVES: Spot<Leaf>[] = [
  { k: 'ef', x: WHERE[0], open: 'nmqef', full: 'nmlef', is: V('Số 1, có hình vẽ: ví dụ của câu một.', 'A 1 and some pictures: the example for question one.') },
  { k: 'as', x: WHERE[1], open: 'nmqas', full: 'nmlas', is: V('Số 2, có dấu đúng: đáp án của câu hai.', 'A 2 and a tick: the answer to question two.') },
  { k: 'es', x: WHERE[2], open: 'nmqes', full: 'nmles', is: V('Số 2, có hình vẽ: ví dụ của câu hai.', 'A 2 and some pictures: the example for question two.') },
  { k: 'af', x: WHERE[3], open: 'nmqaf', full: 'nmlaf', is: V('Số 1, có dấu đúng: đáp án của câu một.', 'A 1 and a tick: the answer to question one.') },
];
const FETCH: Told<Leaf>[] = [
  { need: 'as', key: 'rv_s75_to_a2', words: ['答案'], meant: V('请拿第二题的答案: ĐÁP ÁN của câu hai.', '请拿第二题的答案: the ANSWER to question two.'), said: V('Đúng: câu hai, dấu đúng! Tờ tiếp theo.', 'Right: question two, with a tick! Next sheet.') },
  { need: 'ef', key: 'rv_s75_to_e1', words: ['例子'], meant: V('请拿第一题的例子: VÍ DỤ của câu một.', '请拿第一题的例子: the EXAMPLE for question one.'), said: V('Đúng: câu một, có hình! Tờ cuối.', 'Right: question one, with pictures! Last sheet.') },
  { need: 'af', key: 'rv_s75_to_a1', words: ['答案'], meant: V('请拿第一题的答案: ĐÁP ÁN của câu một.', '请拿第一题的答案: the ANSWER to question one.'), said: V('', '') },
];

const CLOSE = [['far', WHERE[0]], ['big', WHERE[1]], ['near', WHERE[2]], ['small', WHERE[3]]] as const;
const APART: Record<'far' | 'big' | 'small', Both> = {
  far: V('家很远: nhà ở xa. Đi có năm phút thì đâu có xa! Tìm câu nói cùng một ý.', '家很远: the home is far away. Five minutes on foot is not far! Look for the same meaning.'),
  big: V('家很大: nhà to. Câu kia nói về đường đi, đâu nói nhà to hay nhỏ! Tìm câu nói cùng một ý.', '家很大: the home is big. The other sentence is about the way, not the size! Look for the same meaning.'),
  small: V('家很小: nhà nhỏ. Người ta nói đi mất mấy phút, đâu nói nhà mấy phòng! Tìm câu nói cùng một ý.', '家很小: the home is small. It says how long the walk is, not how many rooms there are! Look for the same meaning.'),
};
/** One meaning in two sentences. It asks for no new word, so it counts for none. */
const same: Step = {
  who: 'villager', name: () => TRANSLATOR, label: V('Tìm câu cùng một ý', 'Find the same meaning'), next: 'rv_s75b_pig', apart: true, max: 4, watch: () => FOUR,
  say: V('Người phiên dịch giải thích bằng câu khác: “走路五分钟就到学校。” Tấm nào nói cùng một ý?', 'The translator says it with another sentence: “走路五分钟就到学校。” Which board means the same?'),
  after: V('Hai câu, một ý: 家很近! Đổi cách nói, nghĩa vẫn còn nguyên.', 'Two sentences, one meaning: 家很近! The words change, and the meaning stays.'),
  enter: () => { clearCloth(); clearProps(); for (const [k, x] of CLOSE) show(`nmhome${k}`, x, -.7, .92); place(2.8, 4.8); },
  go: (): Target[] => CLOSE.map(([k, x]): Target => ({ x, z: 1.1, reach: 1.3, y: 3.4, id: k, button: V('Câu này', 'This one'), ...k === 'near'
    ? { act: () => { clearCloth(); show('nmhomenear', 0, -1.9, 1.1); translator(-3.4, -1.3, { r: .4, mood: 'cheer' }); teacher(3.4, -1.3, { r: -.4, mood: 'cheer' }); burst(0, 2, -1.2, 34, [0xe0523a, 0xffffff, 0xf2c14e]); solved(lineOf('rv_s75_near')); } }
    : { no: APART[k] } })),
};

const TWO: Record<string, Step> = {
  rv_s75b_intro: room(halves(tell({
    who: 'villager', name: () => TRANSLATOR, line: () => 'rv_s75_smooth', next: 'rv_s75b_teach1', watch: ROOM,
    enter: () => { fresh(); show('rctape', -2.6, -3.8, .95); translator(-.1, -2.6, { r: -.1 }); teacher(1.8, -2.6, { r: -.4, mood: 'wave' }); place(4.9, .7); },
    text: () => V('Thầy giáo cũ thở dài: chắc hồi ấy bạn nhỏ nói chưa sõi. Người phiên dịch lắc đầu: “她答得很流利，你们没听懂。” Muốn hiểu nhau thì cứ xin một ví dụ.', 'The old teacher sighs: perhaps the child could not speak well yet. The translator shakes her head: “她答得很流利，你们没听懂。” If you want to understand, ask for an example.'),
  }))),
  rv_s75b_teach1: room(teach({
    who: 'sandy', next: 'rv_s75b_signs',
    list: [
      { ch: '流', word: '交流', only: PARTS.流, say: V('氵 nước ở bên trái. Viết phần bên phải: 流, chảy. 交 trao + 流: TRAO ĐỔI!', '氵, water, is on the left. Write the right side: 流, to flow. 交, to hand over + 流: to EXCHANGE!'), does: alone('nmexchange') },
      { ch: '利', word: '流利', only: PARTS.利, say: V('禾 cây lúa ở bên trái. Viết 刂 con dao: 利, sắc bén, trơn tru. 流 + 利: TRÔI CHẢY!', '禾, grain, is on the left. Write 刂, a knife: 利, sharp and smooth. 流 + 利: FLUENT!'), does: alone('nmfluent') },
      { ch: '答', word: '答', only: PARTS.答, say: V('⺮ thẻ tre ở trên. Viết 合 khớp ở dưới: 答, TRẢ LỜI cho khớp câu hỏi!', '⺮, bamboo slips, is on top. Write 合, to fit, below: 答, to ANSWER what was asked!'), does: alone('nmreply') },
      { ch: '案', word: '答案', only: PARTS.案, say: V('木 gỗ ở dưới. Viết 安 ở trên: 案, cái bàn viết. 答 + 案: ĐÁP ÁN!', '木, wood, is below. Write 安 on top: 案, a writing desk. 答 + 案: the ANSWER!'), does: alone('nmsolution') },
    ],
    after: V('答 là việc trả lời, 答案 là thứ viết ra giấy!', '答 is what you do, and 答案 is what ends up on the paper!'),
  })),
  rv_s75b_signs: room(impostor({
    who: 'sandy', words: ['交流', '流利', '答', '答案', '加班', '学费', '红包'], next: 'rv_s75b_hear1',
    say: V('Tranh trong giờ hỏi đáp, có một tấm dán nhầm nhãn. Tấm nào?', 'Pictures from question time, and one has the wrong label. Which one?'),
    after: V('Nhãn khớp hết rồi. Giờ nghe nhé!', 'All the labels fit. Now listen!'),
    rounds: [
      { said: V('Đúng! Lời chảy như nước là 流利. Thêm lượt nữa.', 'Right! Words that run like water are 流利. Once more.'), stands: [
        { hz: '答案', under: thing('nmsolution', .9), no: V('Con số đỏ trên giấy: 答案 đúng rồi.', 'A red number on paper: 答案 is right.'), words: ['答案'] },
        { hz: '交流', under: thing('nmexchange', .9), no: V('Mũi tên qua lại giữa bốn người: 交流 đúng rồi.', 'Arrows between four people: 交流 is right.'), words: ['交流'] },
        { hz: '加班', under: thing('nmfluent', .9), lies: true, truth: '流利', words: ['加班', '流利'] },
      ] },
      { said: V('Đúng! Giơ tay đáp trúng ba câu là 答. Lượt cuối.', 'Right! A raised hand and three ticks are 答. Last one.'), stands: [
        { hz: '学费', under: thing('nmreply', .9), lies: true, truth: '答', words: ['学费', '答'] },
        { hz: '流利', under: thing('nmfluent', .9), no: V('ABCD tuôn ra một mạch: 流利 đúng rồi.', 'ABCD in one long stream: 流利 is right.'), words: ['流利'] },
        { hz: '交流', under: thing('nmexchange', .9), no: V('Người đưa, người nhận quanh quyển sách: 交流 đúng rồi.', 'They give and take around a book: 交流 is right.'), words: ['交流'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '流利', under: thing('nmfluent', .9), no: V('Nói mà như sông chảy: 流利 đúng rồi.', 'Speech like a river: 流利 is right.'), words: ['流利'] },
        { hz: '红包', under: thing('nmsolution', .9), lies: true, truth: '答案', words: ['红包', '答案'] },
        { hz: '答', under: thing('nmreply', .9), no: V('Ba câu hỏi, ba dấu đúng: 答 đúng rồi.', 'Three questions, three ticks: 答 is right.'), words: ['答'] },
      ] },
    ],
  })),
  rv_s75b_hear1: room(heard(TRANSLATOR, hearFour({
    row: FOUR_B, calls: CALLS_B, next: 'rv_s75b_ink1', name: () => TRANSLATOR, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Người phiên dịch kể về một lớp học ai cũng chịu nói. Nghe rồi tới đúng hình!', 'The translator tells of a class where everybody talks. Listen, and go to the right picture!'),
    after: V('Bạn đã 答对了 cả bốn câu!', 'You have 答对了 all four!'),
  }))),
  rv_s75b_ink1: room(mend({
    who: 'tripitaka', words: ['交流', '流利', '答', '答案'], trace: true, hide: true, next: 'rv_s75b_teach2',
    get only() { return { 流: PARTS.流, 利: PARTS.利, 答: PARTS.答, 案: PARTS.案 }; },
    holes: [
      { hz: '交流', at: 1, caption: V('trao đổi', 'to exchange'), line: '交流' },
      { hz: '流利', at: 1, caption: V('trôi chảy', 'fluent'), line: '流利' },
      { hz: '答对了', at: 0, caption: V('trả lời đúng rồi', 'answered it right'), line: '答' },
      { hz: '答案', at: 1, caption: V('đáp án', 'the answer'), line: '答案' },
    ],
    say: i => [V('Bát Giới tựa lưng vào bảng, chữ dính hết vào áo hắn! “TRAO ĐỔI”: chữ cuối, 流.', 'Pigsy leaned on the board, and the words are on his coat! “To EXCHANGE”: the last character, 流.'), V('“TRÔI CHẢY”: chữ cuối, 利.', '“FLUENT”: the last character, 利.'), V('“TRẢ LỜI đúng rồi”: chữ đầu, 答.', '“ANSWERED it right”: the first character, 答.'), V('“ĐÁP ÁN”: chữ cuối, 案.', '“The ANSWER”: the last character, 案.')][i],
    after: V('Bảng lại đầy đủ. Giờ học cách xin một ví dụ!', 'The board is whole again. Now learn how to ask for an example!'),
  })),
  rv_s75b_teach2: room(teach({
    who: 'tripitaka', next: 'rv_s75b_read',
    list: [
      { ch: '举', word: '举例', only: PARTS.举, say: V('Phần trên có sẵn. Viết bàn tay ở dưới: 举, giơ lên. 举 + 例: NÊU VÍ DỤ!', 'The top is there. Write the hand below: 举, to hold up. 举 + 例: to GIVE AN EXAMPLE!'), does: alone('nmshow') },
      { ch: '例', word: '例如', only: PARTS.例, say: V('亻 ở bên trái. Viết 列 xếp hàng: 例, ví dụ. 例 + 如 như: VÍ DỤ NHƯ!', '亻 is on the left. Write 列, a row: 例, an example. 例 + 如, like: SUCH AS!'), does: alone('nmsuch') },
      { ch: '子', word: '例子', say: V('Cái đuôi nhỏ quen thuộc: 子. 例 + 子: một VÍ DỤ!', 'The little tail that you know: 子. 例 + 子: an EXAMPLE!'), does: alone('nmsample') },
    ],
    after: V('举例 là việc nêu ra, 例子 là ví dụ, 例如 thì đứng trước danh sách!', '举例 is what you do, 例子 is what you give, and 例如 stands before the list!'),
  })),
  rv_s75b_read: room(readTo({
    who: 'sandy', name: V('Câu hỏi của cả lớp', 'Questions from the class'), label: GO, button: HERE, words: ['举例', '例如', '例子'], row: EXAMPLES, next: 'rv_s75b_hear2',
    say: V('Trên bàn thầy có ba mẩu giấy. Đọc từng mẩu: nó nói về hình nào?', 'There are three notes on the teacher’s desk. Read each one: which picture is it about?'),
    after: V('Ba mẩu, ba kiểu dùng chữ 例!', 'Three notes, and three uses of 例!'),
    notices: [
      { line: 'rv_s75_such', words: ['例如'], need: 'such', meant: LINE_B.such, said: V('Đúng: chạy bộ và bơi lội! Mẩu tiếp theo.', 'Right: running and swimming! Next note.') },
      { line: 'rv_s75_sample', words: ['例子'], need: 'sample', meant: LINE_B.sample, said: V('Đúng: con cá trên bảng, ai cũng hiểu! Còn một mẩu.', 'Right: a fish on the board, and all is clear! One left.') },
      { line: 'rv_s75_show', words: ['举例'], need: 'show', meant: LINE_B.show, said: V('', '') },
    ],
  })),
  rv_s75b_hear2: room(heard(TRANSLATOR, hearFour({
    row: EXAMPLES, calls: EXAMPLE_CALLS, next: 'rv_s75b_say', name: () => TRANSLATOR, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Người phiên dịch hỏi to, không đưa giấy nữa. Nghe rồi tới đúng hình!', 'The translator asks aloud this time, without the notes. Listen, and go to the right picture!'),
    after: V('Nghe ra ví dụ rồi, giờ tới lượt bạn nói!', 'You can hear an example. Now it is your turn to speak!'),
  }))),
  rv_s75b_say: room(counted(() => { turnB = 0; }, errands(beside(askB), {
    who: 'wukong', words: ['她', '答', '流利', '请', '你', '举例', '说明', '一下', '答案', '写', '纸'], whole: true, next: 'rv_s75b_ink2',
    after: V('Lần này đáp án nằm trên giấy, không trôi đi đâu được!', 'This time the answer is on paper, and it cannot run away!'), rounds: ASKS_B,
  }))),
  rv_s75b_ink2: room(mend({
    who: 'tripitaka', words: ['举例', '例如', '例子', '答案'], hide: true, next: 'rv_s75b_outside',
    get only() { return { 举: PARTS.举, 例: PARTS.例, 答: PARTS.答 }; },
    holes: [
      { hz: '举例', at: 0, caption: V('nêu ví dụ', 'to give an example'), line: '举例' },
      { hz: '例如', at: 0, caption: V('ví dụ như', 'such as'), line: '例如' },
      { hz: '例子', at: 1, caption: V('ví dụ', 'an example'), line: '例子' },
      { hz: '答案', at: 0, caption: V('đáp án', 'the answer'), line: '答案' },
    ],
    say: i => [V('Làm thẻ xin ví dụ, viết từ trí nhớ! “NÊU VÍ DỤ”: chữ đầu, 举.', 'Make cards to ask with, from memory! “To GIVE AN EXAMPLE”: the first character, 举.'), V('“VÍ DỤ NHƯ”: chữ đầu, 例.', '“SUCH AS”: the first character, 例.'), V('“VÍ DỤ”: chữ cuối, 子.', '“An EXAMPLE”: the last character, 子.'), V('“ĐÁP ÁN”: chữ đầu, 答.', '“The ANSWER”: the first character, 答.')][i],
    after: V('Thẻ xong rồi. Hỏi cuộn băng xem ngoài nhà bạn ấy có gì!', 'The cards are ready. Ask the tape what there is outside that home!'),
  })),
  rv_s75b_outside: room(heard(CHILD, filling(OUTSIDE, SEEN, {
    label: V('Nghe rồi tìm đúng ví dụ', 'Listen and find the example'), words: ['例如'], next: 'rv_s75b_notes', button: V('Hình này', 'This one'), slip: 'nmdeskfish',
    say: V('Bạn ấy kể rất nhanh và trôi chảy: ngoài nhà em có gì. Sau 例如 là hai thứ: tìm tấm có đủ cả hai!', 'The child tells fluently what there is outside. After 例如 come two things: find the board that has both!'),
    oops: V('Thiếu một thứ, và con cá lại chiếm bàn học. Nghe lại nhé.', 'One of the two is wrong, and the fish takes the school desk again. Listen again.'), after: V('Có cá, có thuyền, có cầu: một ngôi làng bên sông!', 'Fish, boats and a bridge: a village by the river!'),
  }))),
  rv_s75b_notes: room(finishing(NOTES, {
    who: 'sandy', name: () => V('Tranh của lớp học cũ', 'Pictures from the old class'), label: V('Chữ nào còn thiếu?', 'Which word is missing?'), words: ['答案', '流利', '交流', '例子'], next: 'rv_s75b_leaves', ask: V('Chọn chữ còn thiếu!', 'Choose the missing word!'), size: .95, from: .45,
    after: V('Bốn tấm tranh, bốn lời ghi. Giờ lấy giấy tờ ra!', 'Four pictures, and four captions. Now for the papers!'),
  })),
  rv_s75b_leaves: room(heard(TRANSLATOR, filling(LEAVES, FETCH, {
    label: V('Nghe rồi lấy đúng tờ', 'Listen and find the sheet'), words: ['答案', '例子'], next: 'rv_s75b_same', button: V('Tờ này', 'This sheet'), slip: 'nmdeskfish',
    say: V('Bốn tờ giấy trong hồ sơ của bạn ấy. Nghe hai điều: câu 一 hay câu 二, và 答案 hay 例子!', 'Four sheets from the child’s file. Listen for two things: question 一 or 二, and 答案 or 例子!'),
    oops: V('Con cá trả lời thay, và được điểm A+. Nghe lại nhé.', 'The fish hands in that one, and gets an A+. Listen again.'), after: V('Câu một hỏi: nhà em ở đâu? Có ví dụ, có đáp án. Chỉ còn phải nói sao cho mọi người hiểu.', 'Question one: where is your home? There is an example, and an answer. Now it only has to be said so that everybody understands.'),
  }))),
  rv_s75b_same: room(same),
  rv_s75b_pig: room(readable(lies({
    words: ['交流', '答', '举例', '例子'], next: 'rv_s75b_end',
    say: V('Bát Giới tả tranh cho thầy giáo cũ nghe. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy describes the pictures to the old teacher. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới nêu ví dụ về món ngon: cả thực đơn.', 'Pigsy gives examples of good food: the whole menu.'),
    rounds: [
      { line: lineOf('rv_s75_exchange'), honest: false, words: ['交流'], no: V('Chỉ có một người nói một mình, đâu có ai 交流 với ai!', 'One person talks alone. Nobody 交流 with anybody here!'), scene: () => show('nmfluent', 1.4, .1, .95) },
      { line: lineOf('rv_s75_reply'), honest: true, words: ['答'], no: V('Ba câu hỏi, ba dấu đúng: 答对了所有问题 nói đúng!', 'Three questions and three ticks: 答对了所有问题 is true!'), scene: () => show('nmreply', 1.4, .1, .95) },
      { line: lineOf('rv_s75_show'), honest: false, words: ['举例'], no: V('Đây là một phép tính trên giấy, không ai xin ai 举例 cả!', 'That is a sum on paper. Nobody asks anybody to 举例!'), scene: () => show('nmsolution', 1.4, .1, .95) },
      { line: lineOf('rv_s75_sample'), honest: true, words: ['例子'], no: V('Con cá trên bảng, bóng đèn bật sáng: 很容易懂的例子 nói đúng!', 'A fish on the board, and a light goes on: 很容易懂的例子 is true!'), scene: () => show('nmsample', 1.4, .1, .95) },
    ],
  }))),
  rv_s75b_end: room({
    who: 'wukong', read: true, apart: true, next: 'rv_s75c_intro', watch: () => ROOM, card: () => wonCard(HOME_B, g),
    enter: () => { show('nmslate', -2.6, -3.8, .95); teacher(-.1, -2.7, { r: .1, mood: 'cheer' }); translator(1.8, -2.6, { r: -.2, mood: 'cheer' }); place(4.9, .6); tomorrow(...HOME_B); sfx.win(); },
    say: V('Hiểu rồi! 鱼村 có cá, có thuyền, có cầu, y như làng của Tiểu Mãn. Thế sao sổ lại ghi tên khác? Nghỉ ở đây hay đi tiếp?', 'Now it is clear! 鱼村 has fish, boats and a bridge, just like Xiaoman’s village. So why does the register have another name? Rest here, or go on?'),
  }),
};

// ---- Chapter 75C: Only a nickname -----------------------------------------------------------------------------------------------------------
const FOUR_C: Row = {
  five: one(0, 'nmfive', 'Từ nhà tới trường, đồng hồ chỉ 5 phút: 仅需要五分钟.', 'From home to school, and 5 minutes on the clock: 仅需要五分钟.', .9),
  understand: one(1, 'nmunderstand', 'Hai người nắm tay, ở giữa có trái tim: 这么理解我.', 'Two people hold hands, with a heart between them: 这么理解我.', .9),
  spare: spare(2),
  explain: one(3, 'nmexplain', 'Dấu hỏi trên bảng, mũi tên quay lại lần hai: 再解释一遍.', 'A question mark on the board, and an arrow back for a second time: 再解释一遍.', .9),
};
const LINE_C = {
  explain: V('你能再解释一遍这个问题吗: GIẢI THÍCH lại lần nữa.', '你能再解释一遍这个问题吗: EXPLAIN it once more.'),
  understand: V('谢谢你一直这么理解我: luôn THẤU HIỂU tôi.', '谢谢你一直这么理解我: you always UNDERSTAND me.'),
  five: V('从这里走路仅需要五分钟: CHỈ mất năm phút.', '从这里走路仅需要五分钟: ONLY five minutes.'),
  months: V('他来中国仅仅三个月: MỚI VỎN VẸN ba tháng.', '他来中国仅仅三个月: MERELY three months.'),
  differ: V('这两个词有什么区别: KHÁC NHAU chỗ nào?', '这两个词有什么区别: what is the DIFFERENCE?'),
  saying: V('我不太同意他的这种说法: không đồng ý CÁCH NÓI này.', '我不太同意他的这种说法: I don’t agree with that WAY OF SAYING it.'),
};
const CALLS_C: Call[] = [
  { need: 'understand', words: ['理解'], short: 'rv_s75_understand', full: 'rv_s75_understand_not', meant: LINE_C.understand },
  { need: 'explain', words: ['解释'], short: 'rv_s75_explain', full: 'rv_s75_explain_not', meant: LINE_C.explain },
  { need: 'five', words: ['仅'], short: 'rv_s75_five', full: 'rv_s75_five_not', meant: LINE_C.five },
];
const WAYS: Row = {
  spare: spare(0),
  saying: one(1, 'nmsaying', 'Người này nói, người kia chau mày, dấu nhân đỏ: 不同意这种说法.', 'One talks, the other frowns under a red cross: 不同意这种说法.', .9),
  months: one(2, 'nmmonths', 'Lịch ghi số 3, đã chào 你好: 仅仅三个月.', 'A 3 on the calendar, and a “你好” already: 仅仅三个月.', .9),
  differ: one(3, 'nmdiffer', 'Hai chữ 大 và 太, dấu hỏi ở giữa: 有什么区别.', '大 and 太 with a question mark between them: 有什么区别.', .9),
};
const WAY_CALLS: Call[] = [
  { need: 'differ', words: ['区别'], short: 'rv_s75_differ', full: 'rv_s75_differ_not', meant: LINE_C.differ },
  { need: 'months', words: ['仅仅'], short: 'rv_s75_months', full: 'rv_s75_months_not', meant: LINE_C.months },
  { need: 'saying', words: ['说法'], short: 'rv_s75_saying', full: 'rv_s75_saying_not', meant: LINE_C.saying },
];

let turnC = 0;
const askC = (): void => { keeper(-3.6, .2, { r: .4, mood: turnC === 0 ? 'wave' : '' }); show((['nmseqagain', 'nmdiffer', 'nmunderstand'] as const)[turnC] ?? 'nmunderstand', 3.6, -.3, .7); };
const doC = acts(keeper, () => turnC, ['nmexplain', 'nmhouse', 'nmunderstand']);
const actC = (_: string[], right: boolean): void => { doC(right); if (right) turnC++; };
const ASKS_C: Errand[] = [
  { slots: [['请你', '请鱼'], ['再解释', '再跳'], ['一遍', '一年']], want: ['请你', '再解释', '一遍'], about: ['你', '解释', '遍'], line: lineOf('rv_s75_ask_again'), does: actC,
    say: V('Bác giữ hồ sơ nghe chưa kịp. Nói giúp bác: XIN BẠN GIẢI THÍCH LẠI MỘT LẦN.', 'That was too fast for the archivist. Say it for him: PLEASE EXPLAIN IT ONCE MORE.'), said: V('Lần này bác hiểu rồi! Thế cái tên nào mới đúng?', 'This time he understands! So which name is the right one?'),
    gag: got => told(got.join(''), `Xin ${{ 请你: 'bạn', 请鱼: 'con cá' }[got[0]]} ${{ 再解释: 'giải thích', 再跳: 'nhảy' }[got[1]]} lại ${{ 一遍: 'một lần', 一年: 'một năm' }[got[2]]}.`, `${{ 请你: 'Please', 请鱼: 'Dear fish, please' }[got[0]]} ${{ 再解释: 'explain', 再跳: 'jump' }[got[1]]} again ${{ 一遍: 'once', 一年: 'for a year' }[got[2]]}.`, [
      V('Con cá trên bảng há miệng: ục ục. BẠN là 你.', 'The fish on the board opens its mouth: blub, blub. YOU is 你.'), V('Người phiên dịch nhảy lên, đánh rơi từ điển vào chân. GIẢI THÍCH là 解释.', 'The translator jumps, and drops the dictionary on her foot. To EXPLAIN is 解释.'), V('Bác giữ hồ sơ đi lấy chăn gối. MỘT LẦN là 一遍.', 'The archivist goes to fetch a blanket. ONCE is 一遍.')], got, ['请你', '再解释', '一遍']) },
  { slots: [['这两种说法', '这两个盘子'], ['都', '都不'], ['对', '饿']], want: ['这两种说法', '都', '对'], about: ['说法', '都', '对'], line: lineOf('rv_s75_ask_both'), does: actC,
    say: V('Đừng gạch tên nào cả! Nói: HAI CÁCH NÓI NÀY ĐỀU ĐÚNG.', 'Don’t strike out either name! Say: BOTH WAYS OF SAYING IT ARE RIGHT.'), said: V('Bác giữ hồ sơ đặt bút đen xuống. Còn một câu cuối.', 'The archivist puts the black pen down. One last thing to say.'),
    gag: got => told(got.join(''), `Hai ${{ 这两种说法: 'cách nói', 这两个盘子: 'cái đĩa' }[got[0]]} này ${{ 都: 'đều', 都不: 'đều không' }[got[1]]} ${{ 对: 'đúng', 饿: 'đói' }[got[2]]}.`, `${{ 都: 'Both', 都不: 'Neither' }[got[1]]} of these ${{ 这两种说法: 'ways of saying it', 这两个盘子: 'plates' }[got[0]]} ${{ 都: 'are', 都不: 'is' }[got[1]]} ${{ 对: 'right', 饿: 'hungry' }[got[2]]}.`, [
      V('Bát Giới giơ hai cái đĩa trống lên làm chứng. CÁCH NÓI là 说法.', 'Pigsy holds up two empty plates as proof. A WAY OF SAYING it is 说法.'), V('Bác giữ hồ sơ lại cầm bút đen lên. Khoan đã! ĐỀU là 都, không có 不.', 'The archivist reaches for the black pen again. Wait! BOTH is 都, without 不.'), V('Bát Giới đi lấy cơm cho chúng ngay. ĐÚNG là 对.', 'Pigsy hurries off to get them some rice. RIGHT is 对.')], got, ['这两种说法', '都', '对']) },
  { slots: [['谢谢你', '谢谢桌子'], ['理解', '检查'], ['我', '我的鞋']], want: ['谢谢你', '理解', '我'], about: ['你', '理解', '我'], line: lineOf('rv_s75_ask_thanks'), does: actC,
    say: V('Bạn nhỏ trên băng chờ câu này lâu lắm rồi. Nói: CẢM ƠN BẠN ĐÃ HIỂU TÔI.', 'The child on the tape has waited long for this. Say: THANK YOU FOR UNDERSTANDING ME.'),
    gag: got => told(got.join(''), `Cảm ơn ${{ 谢谢你: 'bạn', 谢谢桌子: 'cái bàn' }[got[0]]} đã ${{ 理解: 'hiểu', 检查: 'kiểm tra' }[got[1]]} ${{ 我: 'tôi', 我的鞋: 'đôi giày của tôi' }[got[2]]}.`, `Thank you, ${{ 谢谢你: 'my friend', 谢谢桌子: 'dear table' }[got[0]]}, for ${{ 理解: 'understanding', 检查: 'checking' }[got[1]]} ${{ 我: 'me', 我的鞋: 'my shoes' }[got[2]]}.`, [
      V('Cái bàn lặng im. Nó vẫn luôn biết lắng nghe. BẠN là 你.', 'The table says nothing. It has always been a good listener. YOU is 你.'), V('Bác giữ hồ sơ lấy kính lúp ra soi tai bạn. HIỂU là 理解.', 'The archivist takes out a magnifier and looks into your ears. To UNDERSTAND is 理解.'), V('Đôi giày của Bát Giới xúc động bật khóc. TÔI là 我.', 'Pigsy’s shoes are so moved that they start to cry. ME is 我.')], got, ['谢谢你', '理解', '我']) },
];
/** Notes for the register. 仅 and 仅仅 are both right where a time is meant. */
const LIMITS: Scene[] = [
  { strip: 'nmseqagain', start: '我没听懂，请再□一遍。', want: '解释', signs: ['解释', '区别', '仅仅'], line: 'rv_s75_seq_again', words: ['解释'], about: V('Một người chưa hiểu, một người sẵn lòng nói lại.', 'One doesn’t understand, and the other is happy to say it again.'), said: V('Đúng: GIẢI THÍCH lại một lần! Tấm tiếp theo.', 'Right: EXPLAIN it once more! Next picture.'),
    oops: { 区别: ['nmdiffer', V('区别 là chỗ khác nhau. Người này cần nghe lại lời giảng cơ!', '区别 is a difference. This one needs to hear it again!')], 仅仅: ['nmmonths', V('仅仅 là chỉ vỏn vẹn. Chỗ trống cần một việc để làm!', '仅仅 is merely. The gap needs something that one does!')] } },
  { strip: 'nmseqonly', start: '从我家到学校□需要五分钟。', want: '仅', also: ['仅仅'], signs: ['说法', '仅', '仅仅'], line: 'rv_s75_seq_only', words: ['仅'], about: V('Nhà và trường, ở giữa chỉ có 5 phút. Ở đây có hai chữ đều đúng!', 'Home and school, with only 5 minutes between them. Two of the words are right here!'), said: V('Đúng: CHỈ năm phút! 仅 hay 仅仅 đều được. Còn hai tấm.', 'Right: ONLY five minutes! 仅 and 仅仅 both work. Two pictures left.'),
    oops: { 说法: ['nmsaying', V('说法 là cách nói. Chỗ này nói đường đi ngắn thế nào!', '说法 is a way of saying it. This is about how short the walk is!')] } },
  { strip: 'nmseqdiffer', start: '一个大，一个小，这就是□。', want: '区别', signs: ['理解', '解释', '区别'], line: 'rv_s75_seq_differ', words: ['区别'], about: V('Hai con cá y hệt nhau, chỉ có cỡ là không giống.', 'Two fish that are just the same, but for their size.'), said: V('Đúng: đó là chỗ KHÁC NHAU! Tấm cuối.', 'Right: that is the DIFFERENCE! Last picture.'),
    oops: { 理解: ['nmunderstand', V('理解 là hiểu cho nhau. Con cá to đâu có thở than gì!', '理解 is to understand somebody. The big fish has no troubles to tell!')], 解释: ['nmexplain', V('解释 là giảng cho rõ. To và nhỏ là thứ mắt nhìn thấy ngay!', '解释 is to explain. Big and small are plain to see!')] } },
  { strip: 'nmseqlocal', start: '鱼村是那里的□。', want: '说法', signs: ['仅仅', '说法', '理解'], line: 'rv_s75_seq_local', words: ['说法'], about: V('Tiểu Mãn chỉ vào nhà mình bên sông.', 'Xiaoman points to her home by the river.'), said: V('', ''),
    oops: { 仅仅: ['nmfive', V('仅仅 là chỉ vỏn vẹn. Câu này cần một danh từ ở cuối!', '仅仅 is merely. This sentence needs a noun at the end!')], 理解: ['nmunderstand', V('理解 là thấu hiểu. Còn 鱼村 là thứ người ta nói ra miệng!', '理解 is to understand. But 鱼村 is something that people say!')] } },
];

type Limit = 'xo' | 'xw' | 'to' | 'tw';
const PENS: Spot<Limit>[] = [
  { k: 'tw', x: WHERE[0], open: 'nmqtw', full: 'nmltw', is: V('Thầy giáo với đúng một chữ to.', 'The teacher with one big character.') },
  { k: 'xo', x: WHERE[1], open: 'nmqxo', full: 'nmlxo', is: V('Tiểu Mãn cầm bút, hai người kia không biết viết.', 'Xiaoman has the pencil, and the other two can’t write.') },
  { k: 'to', x: WHERE[2], open: 'nmqto', full: 'nmlto', is: V('Thầy giáo cầm bút, hai người kia không biết viết.', 'The teacher has the pencil, and the other two can’t write.') },
  { k: 'xw', x: WHERE[3], open: 'nmqxw', full: 'nmlxw', is: V('Tiểu Mãn với đúng một chữ to.', 'Xiaoman with one big character.') },
];
const MOVES: Told<Limit>[] = [
  { need: 'xo', key: 'rv_s75_to_xo', words: ['仅'], meant: V('仅小满一个人会写: CHỈ một người biết.', '仅小满一个人会写: ONLY one person can.'), said: V('Đúng: 仅 đứng trước người, nên chỉ có một người! Câu tiếp theo.', 'Right: 仅 stands before the person, so there is only one who can! Next one.') },
  { need: 'xw', key: 'rv_s75_to_xw', words: ['仅仅'], meant: V('小满仅仅会写一个字: VỎN VẸN một chữ.', '小满仅仅会写一个字: MERELY one character.'), said: V('Đúng: 仅仅 dời ra sau, nên chỉ có một chữ! Còn hai câu.', 'Right: 仅仅 has moved behind, so there is just one character! Two left.') },
  { need: 'to', key: 'rv_s75_to_to', words: ['仅'], meant: V('仅老师一个人会写: CHỈ một người biết.', '仅老师一个人会写: ONLY one person can.'), said: V('Đúng: chỉ mình thầy giáo! Câu cuối.', 'Right: the teacher alone! Last one.') },
  { need: 'tw', key: 'rv_s75_to_tw', words: ['仅仅'], meant: V('老师仅仅会写一个字: VỎN VẸN một chữ.', '老师仅仅会写一个字: MERELY one character.'), said: V('', '') },
];

const TIES = [['nofish', WHERE[0]], ['fishfirst', WHERE[1]], ['noecho', WHERE[2]], ['echofirst', WHERE[3]]] as const;
const LOST: Record<'nofish' | 'noecho', Both> = {
  nofish: V('Gạch 鱼村 đi thì bạn nhỏ lại mất nhà lần nữa! Tìm trang giữ cả hai tên.', 'Without 鱼村 the child loses her home all over again! Look for a page that keeps both names.'),
  noecho: V('Gạch 回声村 đi thì thư của Tiểu Mãn hết đường gửi! Tìm trang giữ cả hai tên.', 'Without 回声村 nobody can write to Xiaoman any more! Look for a page that keeps both names.'),
};
/** Two names, one house: whichever comes first, both pages are right. It asks for no new word, so it counts for none. */
const join: Step = {
  who: 'villager', name: () => KEEPER, label: V('Chọn trang sổ đúng', 'Choose the right page'), next: 'rv_s75c_pig', apart: true, max: 4, watch: () => FOUR,
  say: V('Bác giữ hồ sơ có bốn cách ghi. Tên làng trong sổ và tên người làng gọi: ghi sao để không ai mất nhà?', 'The archivist has four ways to write it. The name in the register, and the name that people use there: how does nobody lose a home?'),
  after: V('Tên nào đứng trước cũng được: 两个名字，一个家!', 'It doesn’t matter which name comes first: 两个名字，一个家!'),
  enter: () => { clearCloth(); clearProps(); for (const [k, x] of TIES) show(`nmjoin${k}`, x, -.7, .92); place(2.8, 4.8); },
  go: (): Target[] => TIES.map(([k, x]): Target => ({ x, z: 1.1, reach: 1.3, y: 3.4, id: k, button: V('Trang này', 'This page'), ...k === 'nofish' || k === 'noecho' ? { no: LOST[k] }
    : { act: () => { clearCloth(); show('nmhouse', 0, -1.9, 1.1); keeper(-3.4, -1.3, { r: .4, mood: 'cheer' }); translator(3.4, -1.3, { r: -.4, mood: 'cheer' }); burst(0, 2, -1.2, 34, [0xf08a3a, 0xffffff, 0x2f78c4]); solved(lineOf('rv_s75_same')); } } })),
};

const THREE: Record<string, Step> = {
  rv_s75c_intro: room(halves(tell({
    who: 'villager', name: () => KEEPER, line: () => 'rv_s75_question', next: 'rv_s75c_teach1', watch: ROOM,
    enter: () => { fresh(); show('nmslate', -2.6, -3.8, .95); keeper(-.1, -2.6, { r: -.1 }); translator(1.8, -2.6, { r: -.4, mood: 'wave' }); place(4.9, .7); },
    text: () => V('Bác giữ hồ sơ đặt hai cái tên cạnh nhau: 鱼村 bạn ấy nói, và 回声村 trong sổ. “这两种说法有什么区别？” Người phiên dịch mỉm cười: chỉ là biệt danh thôi!', 'The archivist lays two names side by side: 鱼村, as the child said, and 回声村 from the register. “这两种说法有什么区别？” The translator smiles: it is only a nickname!'),
  }))),
  rv_s75c_teach1: room(teach({
    who: 'sandy', next: 'rv_s75c_signs',
    list: [
      { ch: '释', word: '解释', only: PARTS.释, say: V('Phần bên trái có sẵn. Viết phần bên phải: 释, thả ra. 解 gỡ + 释: GIẢI THÍCH!', 'The left side is there. Write the right side: 释, to let go. 解, to untie + 释: to EXPLAIN!'), does: alone('nmexplain') },
      { ch: '理', word: '理解', only: PARTS.理, say: V('王 ở bên trái. Viết 里 bên phải: 理, lẽ phải. 理 + 解: HIỂU cho nhau!', '王 is on the left. Write 里 on the right: 理, reason. 理 + 解: to UNDERSTAND!'), does: alone('nmunderstand') },
      { ch: '仅', word: '仅', say: V('亻 người, 又 bàn tay: 仅. Một người, một tay, CHỈ có thế!', '亻, a person, and 又, a hand: 仅. One person, one hand, ONLY that!'), does: alone('nmfive') },
    ],
    after: V('Người này 解释, thì người kia mới 理解!', 'First one 解释, and then the other 理解!'),
  })),
  rv_s75c_signs: room(impostor({
    who: 'sandy', words: ['解释', '理解', '仅', '红包', '加班', '学费'], next: 'rv_s75c_hear1',
    say: V('Tranh của người phiên dịch, có một tấm dán nhầm nhãn. Tấm nào?', 'The translator’s own pictures, and one has the wrong label. Which one?'),
    after: V('Nhãn đúng cả rồi. Giờ nghe nhé!', 'All the labels are right. Now listen!'),
    rounds: [
      { said: V('Đúng! Dấu hỏi, giảng thêm lần nữa là 解释. Thêm lượt nữa.', 'Right! A question mark, and once more from the start: 解释. Once more.'), stands: [
        { hz: '理解', under: thing('nmunderstand', .9), no: V('Nắm tay, có trái tim: 理解 đúng rồi.', 'Hands held, and a heart: 理解 is right.'), words: ['理解'] },
        { hz: '仅五分钟', under: thing('nmfive', .9), no: V('Đồng hồ chỉ có 5 phút: 仅五分钟 đúng rồi.', 'Only 5 minutes on the clock: 仅五分钟 is right.'), words: ['仅'] },
        { hz: '红包', under: thing('nmexplain', .9), lies: true, truth: '解释', words: ['红包', '解释'] },
      ] },
      { said: V('Đúng! Hiểu lòng nhau là 理解. Lượt cuối.', 'Right! To feel with somebody is 理解. Last one.'), stands: [
        { hz: '加班', under: thing('nmunderstand', .9), lies: true, truth: '理解', words: ['加班', '理解'] },
        { hz: '解释', under: thing('nmexplain', .9), no: V('Giảng lại lần thứ hai: 解释 đúng rồi.', 'Told for a second time: 解释 is right.'), words: ['解释'] },
        { hz: '仅五分钟', under: thing('nmfive', .9), no: V('Nhà gần trường thế kia: 仅五分钟 đúng rồi.', 'Home is so close to school: 仅五分钟 is right.'), words: ['仅'] },
      ] },
      { said: V('', ''), stands: [
        { hz: '解释', under: thing('nmexplain', .9), no: V('Mũi tên quay lại, nói thêm lần nữa: 解释 đúng rồi.', 'The arrow goes back, to say it again: 解释 is right.'), words: ['解释'] },
        { hz: '学费', under: thing('nmfive', .9), lies: true, truth: '仅五分钟', said: lineOf('rv_s75_five'), words: ['学费', '仅'] },
        { hz: '理解', under: thing('nmunderstand', .9), no: V('Trái tim ở giữa hai người: 理解 đúng rồi.', 'A heart between two people: 理解 is right.'), words: ['理解'] },
      ] },
    ],
  })),
  rv_s75c_hear1: room(heard(TRANSLATOR, hearFour({
    row: FOUR_C, calls: CALLS_C, next: 'rv_s75c_ink1', name: () => TRANSLATOR, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Người phiên dịch nói thong thả từng câu. Nghe rồi tới đúng hình!', 'The translator speaks slowly, one sentence at a time. Listen, and go to the right picture!'),
    after: V('Chẳng cần 解释 thêm lần nào!', 'No need to 解释 it again!'),
  }))),
  rv_s75c_ink1: room(mend({
    who: 'tripitaka', words: ['解释', '理解', '仅'], trace: true, hide: true, next: 'rv_s75c_teach2',
    get only() { return { 释: PARTS.释, 理: PARTS.理, 解: PARTS.解 }; },
    holes: [
      { hz: '解释', at: 1, caption: V('giải thích', 'to explain'), line: '解释' },
      { hz: '理解', at: 0, caption: V('hiểu', 'to understand'), line: '理解' },
      { hz: '仅五分', at: 0, caption: V('chỉ năm phút', 'only five minutes'), line: '仅' },
      { hz: '解释', at: 0, caption: V('giải thích', 'to explain'), line: '解释' },
    ],
    say: i => [V('Gió lùa qua cửa sổ, giấy nhớ rách mất góc! “GIẢI THÍCH”: chữ cuối, 释.', 'Wind through the window has torn the notes! “To EXPLAIN”: the last character, 释.'), V('“HIỂU”: chữ đầu, 理.', '“To UNDERSTAND”: the first character, 理.'), V('“CHỈ năm phút”: chữ đầu, 仅.', '“ONLY five minutes”: the first character, 仅.'), V('Lại “GIẢI THÍCH”: chữ đầu, 解.', '“To EXPLAIN” again: the first character, 解.')][i],
    after: V('Giấy nhớ lành rồi. Giờ so hai cái tên!', 'The notes are whole. Now compare the two names!'),
  })),
  rv_s75c_teach2: room(teach({
    who: 'tripitaka', next: 'rv_s75c_read',
    list: [
      { ch: '仅', word: '仅仅', say: V('Nói hai lần cho mạnh hơn: 仅 + 仅, CHỈ VỎN VẸN!', 'Say it twice to make it stronger: 仅 + 仅, MERELY!'), does: alone('nmmonths') },
      { ch: '别', word: '区别', only: PARTS.别, say: V('Phần bên trái có sẵn. Viết 刂 con dao: 别, tách ra. 区 khu + 别: SỰ KHÁC BIỆT!', 'The left side is there. Write 刂, a knife: 别, to part. 区, a district + 别: a DIFFERENCE!'), does: alone('nmdiffer') },
      { ch: '说', word: '说法', only: PARTS.说, say: V('讠 ở bên trái. Viết 兑 bên phải: 说, nói. 说 + 法 cách: CÁCH NÓI!', '讠 is on the left. Write 兑 on the right: 说, to say. 说 + 法, a way: a WAY OF SAYING it!'), does: alone('nmsaying') },
    ],
    after: V('Hai 说法 có 区别, mà vẫn là một nhà!', 'Two 说法 with a 区别, and still one home!'),
  })),
  rv_s75c_read: room(readTo({
    who: 'sandy', name: V('Ghi chú bên lề sổ', 'Notes in the margin'), label: GO, button: HERE, words: ['仅仅', '区别', '说法'], row: WAYS, next: 'rv_s75c_hear2',
    say: V('Bên lề sổ có ba dòng ghi chú cũ. Đọc từng dòng: nó nói về hình nào?', 'There are three old notes in the margin. Read each one: which picture is it about?'),
    after: V('Lề sổ kể nhiều chuyện hơn cả trang sổ!', 'The margin tells more than the page!'),
    notices: [
      { line: 'rv_s75_saying', words: ['说法'], need: 'saying', meant: LINE_C.saying, said: V('Đúng: chau mày vì không đồng ý! Dòng tiếp theo.', 'Right: a frown, as they don’t agree! Next note.') },
      { line: 'rv_s75_differ', words: ['区别'], need: 'differ', meant: LINE_C.differ, said: V('Đúng: 大 và 太, chỉ khác một chấm! Còn một dòng.', 'Right: 大 and 太, just one dot apart! One left.') },
      { line: 'rv_s75_months', words: ['仅仅'], need: 'months', meant: LINE_C.months, said: V('', '') },
    ],
  })),
  rv_s75c_hear2: room(heard(TRANSLATOR, hearFour({
    row: WAYS, calls: WAY_CALLS, next: 'rv_s75c_say', name: () => TRANSLATOR, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Người phiên dịch đọc to mấy dòng bên lề. Nghe rồi tới đúng hình!', 'The translator reads the margin aloud. Listen, and go to the right picture!'),
    after: V('Hai cách nói, bạn nghe ra cả hai!', 'Two ways of saying it, and you hear both!'),
  }))),
  rv_s75c_say: room(counted(() => { turnC = 0; }, errands(beside(askC), {
    who: 'wukong', words: ['请', '你', '再', '解释', '遍', '这', '两', '种', '说法', '都', '对', '谢谢', '理解', '我'], whole: true, next: 'rv_s75c_ink2',
    after: V('Bác giữ hồ sơ tháo kính ra lau, lau rất lâu.', 'The archivist takes off his glasses and wipes them for a long time.'), rounds: ASKS_C,
  }))),
  rv_s75c_ink2: room(mend({
    who: 'tripitaka', words: ['仅仅', '区别', '说法', '理解'], hide: true, next: 'rv_s75c_limits',
    get only() { return { 别: PARTS.别, 说: PARTS.说, 理: PARTS.理 }; },
    holes: [
      { hz: '仅仅', at: 1, caption: V('chỉ vỏn vẹn', 'merely'), line: '仅仅' },
      { hz: '区别', at: 1, caption: V('sự khác biệt', 'a difference'), line: '区别' },
      { hz: '说法', at: 0, caption: V('cách nói', 'a way of saying it'), line: '说法' },
      { hz: '理解', at: 0, caption: V('hiểu', 'to understand'), line: '理解' },
    ],
    say: i => [V('Viết lời ghi cho trang sổ mới, từ trí nhớ! “CHỈ VỎN VẸN”: chữ cuối, 仅.', 'Write notes for the new page from memory! “MERELY”: the last character, 仅.'), V('“SỰ KHÁC BIỆT”: chữ cuối, 别.', '“A DIFFERENCE”: the last character, 别.'), V('“CÁCH NÓI”: chữ đầu, 说.', '“A WAY OF SAYING it”: the first character, 说.'), V('“HIỂU”: chữ đầu, 理.', '“To UNDERSTAND”: the first character, 理.')][i],
    after: V('Trang sổ mới đã sẵn sàng!', 'The new page is ready!'),
  })),
  rv_s75c_limits: room(finishing(LIMITS, {
    who: 'sandy', name: () => V('Lời ghi cho sổ mới', 'Captions for the new page'), label: V('Chữ nào còn thiếu?', 'Which word is missing?'), words: ['解释', '仅', '区别', '说法'], next: 'rv_s75c_only', ask: V('Chọn chữ còn thiếu!', 'Choose the missing word!'), size: .95, from: .45,
    after: V('Bốn lời ghi đã đủ. Giờ xem 仅 đứng ở đâu nhé!', 'Four captions, all complete. Now watch where 仅 stands!'),
  })),
  rv_s75c_only: room(heard(TRANSLATOR, filling(PENS, MOVES, {
    label: V('Nghe xem chỉ có gì', 'Listen: only what?'), words: ['仅', '仅仅'], next: 'rv_s75c_join', button: V('Hình này', 'This one'), slip: 'nmdeskfish',
    say: V('仅 đứng trước cái gì thì giới hạn cái đó. Nghe: chỉ một NGƯỜI biết viết, hay chỉ viết được một CHỮ?', '仅 limits whatever comes right after it. Listen: can only one PERSON write, or is it only one CHARACTER?'),
    oops: V('仅 đứng nhầm chỗ, thế là chỉ có con cá được đi học. Nghe lại nhé.', 'With 仅 in the wrong place, only the fish may go to school. Listen again.'), after: V('仅 dời một chỗ là nghĩa đổi hẳn! Giờ ghi tên làng cho đúng.', 'Move 仅, and the meaning moves with it! Now write the village down properly.'),
  }))),
  rv_s75c_join: room(join),
  rv_s75c_pig: room(readable(lies({
    words: ['解释', '仅', '仅仅', '区别'], next: 'rv_s75c_film',
    say: V('Bát Giới đọc sổ mới cho cả lớp nghe. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy reads the new register to the class. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới xin ghi cho hắn hai tên: Bát Giới, và Đói Bụng.', 'Pigsy would like two names as well: Pigsy, and Hungry.'),
    rounds: [
      { line: lineOf('rv_s75_five'), honest: true, words: ['仅'], no: V('Đường ngắn, đồng hồ 5 phút: 仅需要五分钟 nói đúng!', 'A short walk, and 5 minutes: 仅需要五分钟 is true!'), scene: () => show('nmfive', 1.4, .1, .95) },
      { line: lineOf('rv_s75_differ'), honest: false, words: ['区别'], no: V('Hai người nắm tay, đâu có hai chữ nào để tìm 区别!', 'Two people hold hands. There are no two words with a 区别!'), scene: () => show('nmunderstand', 1.4, .1, .95) },
      { line: lineOf('rv_s75_months'), honest: true, words: ['仅仅'], no: V('Lịch ghi số 3, đã biết chào: 仅仅三个月 nói đúng!', 'A 3 on the calendar, and already a greeting: 仅仅三个月 is true!'), scene: () => show('nmmonths', 1.4, .1, .95) },
      { line: lineOf('rv_s75_explain'), honest: false, words: ['解释'], no: V('Hai người đang cãi về một câu nói, chưa ai nhờ 解释 lại!', 'Two people disagree here. Nobody asks to 解释 it again!'), scene: () => show('nmsaying', 1.4, .1, .95) },
    ],
  }))),
  rv_s75c_film: room(halves(tell({
    who: 'villager', name: () => KEEPER, line: () => 'rv_s75_keep', next: 'rv_s75c_end', watch: ROOM,
    enter: () => { show('nmhouse', -2.6, -3.8, .95); keeper(-.1, -2.6, { r: -.1, mood: 'cheer' }); translator(1.5, -2.6, { r: -.4, mood: 'cheer' }); place(4.9, .7); sfx.good(); burst(.8, 2, -2.4, 34, [0xf08a3a, 0xffffff, 0x2f78c4]); },
    text: () => V('Bác giữ hồ sơ mở trang mới, tẩy vệt mực đen, rồi viết lại dòng cuối cùng: “两个名字都对，我都写上。” Bạn nhỏ của Làng Cá lại có tên trong lớp.', 'The archivist opens a new page, without the black bar, and writes the last line again: “两个名字都对，我都写上。” The child from Fish Village belongs to the class once more.'),
  }))),
  rv_s75c_end: room({
    who: 'wukong', read: true, apart: true, next: 'rv_s76a_intro', watch: () => ROOM, card: () => wonCard(HOME_C, g),
    buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('rv_s75a_intro') }],
    enter: () => { show('nmhouse', -2.6, -3.8, .95); translator(-.1, -2.7, { r: .1, mood: 'cheer' }); keeper(1.8, -2.6, { r: -.2, mood: 'cheer' }); place(4.9, .6); tomorrow(...HOME_C); sfx.win(); later(.6, () => say(lineOf('rv_s75_later'))); },
    say: V('Hai cái tên, một mái nhà! Trong tủ hồ sơ còn một tờ phiếu thi, nhiều năm sau mới nộp, vẫn ghi đúng cái tên ngày ấy. Hôm khác mình mở ra xem nhé!', 'Two names, one home! There is one more paper in the cabinet: an exam form from years later, with that very same name on it. Another day we’ll open it!'),
  }),
};

for (const [steps, from] of [[ONE, 'rv_s75a_intro'], [TWO, 'rv_s75b_intro'], [THREE, 'rv_s75c_intro']] as const) onMeadow(steps, from, V('Hai cách gọi quê nhà', 'Two ways to say home'));
