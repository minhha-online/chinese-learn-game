// A jar of rain (design/stage-96-plan.md): Stage 96, the forty-third of Land 4 (HSK 4).
// Chapter 96A finds the recording that the director of the children's home was given, chapter 96B puts a life back in its order, and chapter 96C answers a discouraged child and takes a rude label off a machine.
// How the player answers the director, with a wave or with a hug, is never scored. The story can be heard again from the end of 96A, and that earns nothing.
import { sfx, say } from '../audio';
import { lineOf } from '../content/content';
import { PARTS, wonCard } from '../play/cards';
import { mend } from '../play/mend';
import { order as errands, type Errand } from '../play/order';
import { V, g, solved, to, type Step, type Target } from '../play/play';
import { clearCloth, showScene, type Guest, type Thing } from '../world/picnic';
import { HOME, jar, weather } from '../world/rainjar';
import { burst, clearProps } from '../world/scene';
import { fresh, impostor, lies, poof, show, teach } from './feast';
import { counted, one, readTo, told } from './journey';
import { finishing, type Scene } from './land3stage39';
import { filling, type Spot, type Told } from './land3stage47';
import { beside, readable } from './lost';
import { hour, later, onMeadow, place, put, tell, tomorrow } from './picnic';
import { halves } from './school';
import { ROOM, shine, thing } from './shop';
import { FOUR, hearFour, type Call, type Row } from './stop';

/** The new words of the three chapters (20 HSK 4 entries). */
export const JAR_A = ['院长', '抱', '爱心', '感动', '感人', '感受', '感觉'];
export const JAR_B = ['幸福', '人生', '一生', '放弃', '失去', '羡慕', '信心'];
export const JAR_C = ['自信', '笨', '面对', '困难', '好好', '可惜'];

type Both = ReturnType<typeof V>;
type Name = Parameters<typeof jar>[0];
const DEAN = V('Viện trưởng', 'The director'), TAPE = V('Cuộn băng cũ', 'The old tape'), RADIO = V('Đài Làng Tiếng Vọng', 'Echo Village Radio');

/** In the children's home on a rainy afternoon. dry: the rain behind the window has stopped. */
const home = (s: Step, dry = false): Step => { const { enter } = s; return Object.assign(s, { enter: () => { showScene(HOME); weather.rain = !dry; hour(.34); enter?.(); } }); };
/** Somebody else than the one who stands there is heard. */
const heard = (who: Both, s: Step): Step => Object.assign(s, { name: () => who });
type Put = (x: number, z: number, more?: Partial<Guest>) => void;
const dean: Put = (x, z, more = {}) => put('matron', x, z, more), pig: Put = (x, z, more = {}) => put('pigsy', x, z, more);
const see = (what: Name, x: number, z: number, size = 1): void => show(jar(what), x, z, size);
/** Shows one thing alone while a character is taught. */
const alone = (what: Name, size = 1.05) => (): void => { clearCloth(); see(what, 0, -2, size); shine(); };
/** What a chapter's orders do: the director is glad when it is right, and a tape runs out in loops when it is not. */
const acts = (turn: () => number, good: readonly Name[]) => (right: boolean): void => {
  clearCloth(); if (right) dean(-1.6, .3, { r: .4, mood: 'cheer' }); else pig(-1.5, .3, { r: .3, mood: 'sad' });
  see(right ? good[turn()] : 'tangle', 1.2, 0, .9); poof(right);
};
const pic = (i: number, what: Name, vi: string, en: string): Row[string] => one(i, jar(what), vi, en, .9);
/** A jar with a question mark stands among the things to listen for: nobody speaks of it. */
const spare = (i: number): Row[string] => pic(i, 'spare', 'Cái lọ có dấu hỏi. Không ai nhắc tới nó.', 'A jar with a question mark. Nobody spoke of it.');
const under = (what: Name): ReturnType<typeof thing> => thing(jar(what), .9);
const FIND = V('Nghe rồi tìm đúng hình', 'Listen and find the picture'), THIS = V('Hình này', 'This one'), MORE = V('Đúng rồi! Nghe tiếp.', 'Right! Listen again.');
const GO = V('Đọc rồi tới đúng hình', 'Read and go there'), HERE = V('Đặt ở đây', 'Put it here'), HOLE = V('Chữ nào còn thiếu?', 'Which word is missing?'), CHOOSE = V('Chọn chữ còn thiếu!', 'Choose the missing word!');
const GOLD = [0xffc23a, 0xfff1cf, 0xff8a2a];

/** A step that asks for no word, so it counts for none. A board without a no is a good answer, and then says what is heard after it. */
const chosen = (o: Pick<Step, 'label' | 'next' | 'say' | 'after'> & { line: string; who?: Both; button: Both; boards: readonly { k: string; what: Name; no?: Both; then?: string; button?: Both }[] }): Step => {
  const X = (i: number): number => (i - (o.boards.length - 1) / 2) * 2.8;
  return {
    who: 'villager', name: () => o.who ?? DEAN, label: o.label, next: o.next, apart: true, hear: true, watch: () => FOUR, say: o.say, after: o.after,
    get line() { return lineOf(o.line); },
    enter: () => { clearCloth(); clearProps(); o.boards.forEach((b, i) => see(b.what, X(i), -.7, .92)); place(2.8, 4.8); },
    go: (): Target[] => o.boards.map(({ k, what, no, then, button }, i): Target => ({ x: X(i), z: 1.1, reach: 1.3, y: 3.4, id: k, button: button ?? o.button, ...no ? { no }
      : { act: () => { clearCloth(); see(what, 0, -1.9, 1.1); dean(-3.4, -1.3, { r: .4, mood: 'cheer' }); burst(0, 2, -1.2, 34, GOLD); solved(lineOf(then!)); } } })),
  };
};
/** Three groups of words, two of each, and what a wrong one means. */
type Pair = readonly [zh: string, vi: string, en: string];
type Order = { slots: readonly (readonly [Pair, Pair])[]; about: string[]; line: string; say: Both; said?: Both; no: Both[]; vi: (a: string, b: string, c: string) => string; en: (a: string, b: string, c: string) => string };
/** The first of each pair is right. The second stands first in the list in every other slot, so that the place gives nothing away. */
const asks = (list: readonly Order[], does: (right: boolean) => void): Errand[] => list.map((o, n): Errand => {
  const want = o.slots.map(s => s[0][0]), word = (got: string[], i: number): Pair => o.slots[i].find(p => p[0] === got[i])!;
  return { slots: o.slots.map((s, i) => ((i + n) % 2 ? [s[1][0], s[0][0]] : [s[0][0], s[1][0]])), want, about: o.about, line: lineOf(o.line), does: (_, right) => does(right), say: o.say, ...o.said ? { said: o.said } : {},
    gag: got => { const [a, b, c] = [0, 1, 2].map(i => word(got, i)); return told(got.join(''), o.vi(a[1], b[1], c[1]), o.en(a[2], b[2], c[2]), o.no, got, want); } };
});
type Stand = Parameters<typeof impostor>[0]['rounds'][number]['stands'][number];
const good = (hz: string, what: Name, vi: string, en: string): Stand => ({ hz, under: under(what), no: V(vi, en), words: [hz] });
const bad = (hz: string, what: Name, truth: string): Stand => ({ hz, under: under(what), lies: true, truth, words: [hz, truth] });
const call = (need: string, word: string, meant: Both, key = need): Call => ({ need, words: [word], short: `rv_s96_${key}`, full: `rv_s96_${key}_not`, meant });
/** One of Pigsy's sentences beside a picture. */
const claim = (key: string, honest: boolean, word: string, what: Name, vi: string, en: string): Parameters<typeof lies>[0]['rounds'][number] => ({ line: lineOf(`rv_s96_${key}`), honest, words: [word], no: V(vi, en), scene: () => see(what, 1.4, .1, .95) });

// ---- Chapter 96A: A gift to hear ----------------------------------------------------------------------------------------------------------------
const FOUR_A: Row = {
  kind: pic(0, 'kind', 'Một người tặng quà cho cụ già, trái tim đỏ trên áo: 很有爱心.', 'Somebody with a big red heart gives an old person a gift: 很有爱心.'),
  dean: pic(1, 'dean', 'Viện trưởng nói trước mọi người, bên cạnh là biển 会议室.', 'The director speaks to a room, and the sign says 会议室.'),
  moved: pic(2, 'moved', 'Một người đọc truyện, mỉm cười mà rơi nước mắt: 非常感动.', 'A reader smiles with a tear over a story: 非常感动.'),
  hug: pic(3, 'hug', 'Hai người bạn ôm nhau: 抱了一下朋友.', 'Two friends hug: 抱了一下朋友.'),
};
const LINE_A = {
  dean: V('今天上午院长在会议室发表了讲话: VIỆN TRƯỞNG phát biểu.', '今天上午院长在会议室发表了讲话: the DIRECTOR gave a speech.'),
  hug: V('他高兴地抱了一下朋友: ÔM bạn một cái.', '他高兴地抱了一下朋友: he HUGGED his friend.'),
  kind: V('他是一个很有爱心的人: người có LÒNG NHÂN ÁI.', '他是一个很有爱心的人: a person with a CARING HEART.'),
  moved: V('这个故事让我非常感动: làm tôi CẢM ĐỘNG.', '这个故事让我非常感动: it MOVED me.'),
  film: V('昨晚看的那部电影非常感人: bộ phim LÀM NGƯỜI TA CẢM ĐỘNG.', '昨晚看的那部电影非常感人: the film was MOVING.'),
  feel: V('旅行后，请说说你的感受: kể CẢM NHẬN của bạn.', '旅行后，请说说你的感受: tell us how you FELT.'),
  better: V('休息以后，我感觉舒服多了: tôi CẢM THẤY khỏe hơn.', '休息以后，我感觉舒服多了: I FEEL better.'),
};
const CALLS_A: Call[] = [call('hug', '抱', LINE_A.hug), call('moved', '感动', LINE_A.moved), call('dean', '院长', LINE_A.dean), call('kind', '爱心', LINE_A.kind)];
const HEARTS: Row = {
  better: pic(0, 'better', 'Vừa ngủ dậy, vươn vai dưới nắng: 感觉舒服多了.', 'Out of bed, a good stretch in the sun: 感觉舒服多了.'),
  film: pic(1, 'film', 'Cả rạp phim lau nước mắt: 电影非常感人.', 'A whole cinema in tears: 电影非常感人.'),
  spare: spare(2),
  feel: pic(3, 'feel', 'Va li còn đó, người đi xa về đang kể: 说说你的感受.', 'The suitcase is still there, and the traveller tells about it: 说说你的感受.'),
};
const HEART_CALLS: Call[] = [call('feel', '感受', LINE_A.feel), call('better', '感觉', LINE_A.better), call('film', '感人', LINE_A.film)];

let turnA = 0;
const askA = (): void => { dean(-3.6, .2, { r: .4, mood: turnA === 0 ? 'wave' : '' }); see('jars', 3.6, -.3, .7); };
const doA = acts(() => turnA, ['kind', 'moved', 'feel']);
const ASKS_A = asks([
  { slots: [[['院长', 'Viện trưởng', 'The director'], ['西瓜', 'Quả dưa hấu', 'The watermelon']], [['很有', 'rất có', 'has a very'], ['没有', 'không có', 'has no']], [['爱心', 'lòng nhân ái', 'caring heart'], ['帽子', 'cái mũ', 'hat']]], about: ['院长', '有', '爱心'], line: 'rv_s96_ask_kind',
    say: V('Đài làng hỏi ai chăm bọn trẻ. Nói: VIỆN TRƯỞNG RẤT CÓ LÒNG NHÂN ÁI.', 'The radio asks who looks after the children. Say: THE DIRECTOR IS VERY CARING.'), said: V('Đúng! Viện trưởng đỏ mặt. Giờ nói về câu chuyện.', 'Right! The director blushes. Now about the story.'),
    vi: (a, b, c) => `${a} ${b} ${c}.`, en: (a, b, c) => `${a} ${b} ${c}.`,
    no: [V('Quả dưa hấu được mời ngồi ghế viện trưởng. VIỆN TRƯỞNG là 院长.', 'A melon gets the director’s chair. The DIRECTOR is 院长.'), V('Bọn trẻ lắc đầu quầy quậy. RẤT CÓ là 很有.', 'All the children shake their heads. To HAVE MUCH is 很有.'), V('Bát Giới đem tới mười cái mũ. LÒNG NHÂN ÁI là 爱心.', 'Pigsy brings ten hats. A CARING HEART is 爱心.')] },
  { slots: [[['这个故事', 'Câu chuyện này', 'This story'], ['这条裙子', 'Cái váy này', 'This skirt']], [['让我', 'làm tôi', 'makes me'], ['让鱼', 'làm con cá', 'makes the fish']], [['很感动', 'rất cảm động', 'feel moved'], ['很生气', 'rất tức giận', 'angry']]], about: ['故事', '让', '感动'], line: 'rv_s96_ask_story',
    say: V('Nói với viện trưởng: CÂU CHUYỆN NÀY LÀM TÔI RẤT CẢM ĐỘNG.', 'Tell the director: THIS STORY MOVES ME A LOT.'), said: V('Đúng! 感动 là lòng mình. Còn một câu nữa.', 'Right! 感动 is what happens in you. One more.'),
    vi: (a, b, c) => `${a} ${b} ${c}.`, en: (a, b, c) => `${a} ${b} ${c}.`,
    no: [V('Ai cũng nhìn cái váy treo trên dây. CÂU CHUYỆN là 故事.', 'Everybody stares at a skirt on a line. A STORY is 故事.'), V('Con cá trong chậu ngơ ngác. LÀM TÔI là 让我.', 'The goldfish is puzzled. MAKES ME is 让我.'), V('Viện trưởng giật mình lùi lại. CẢM ĐỘNG là 感动.', 'The director takes a step back. MOVED is 感动.')] },
  { slots: [[['请说说', 'Xin hãy kể', 'Please tell us'], ['请忘记', 'Xin hãy quên', 'Please forget']], [['你的', 'của bạn', 'your'], ['月亮的', 'của mặt trăng', 'the moon’s']], [['感受', 'cảm nhận', 'feelings'], ['椅子', 'cái ghế', 'chair']]], about: ['说', '你', '感受'], line: 'rv_s96_ask_feel',
    say: V('Mời một bạn nhỏ nói. Nói: XIN HÃY KỂ CẢM NHẬN CỦA BẠN.', 'Invite a child to speak. Say: PLEASE TELL US HOW YOU FEEL.'),
    vi: (a, b, c) => `${a} ${c} ${b}.`, en: (a, b, c) => `${a} ${b} ${c}.`,
    no: [V('Bạn nhỏ vừa mở miệng đã quên mất. KỂ là 说说.', 'The child opens its mouth, and forgets. To TELL is 说说.'), V('Cả phòng chờ mặt trăng trả lời. CỦA BẠN là 你的.', 'The room waits for the moon to answer. YOUR is 你的.'), V('Cái ghế được đặt trước micrô. CẢM NHẬN là 感受.', 'A chair stands at the microphone. FEELINGS is 感受.')] },
], right => { doA(right); if (right) turnA++; });

/** 感人 is what the story is, 感动 is what it does to somebody. */
const APART: Scene[] = [
  { strip: jar('film'), start: '电影非常□。', want: '感人', signs: ['感动', '感人', '抱'], line: 'rv_s96_film', words: ['感人'], about: V('Nói về bộ phim: nó thế nào?', 'About the film: what is it like?'), said: V('Đúng: phim, truyện thì 感人. Câu tiếp theo.', 'Right: a film or a story is 感人. Next one.'),
    oops: { 感动: [jar('moved'), V('感动 là người xem cảm động. Còn bộ phim LÀM NGƯỜI TA cảm động: 感人!', '感动 is what the viewer feels. The film itself is MOVING: 感人!')], 抱: [jar('hug'), V('Bộ phim không ôm ai cả. Nó LÀM NGƯỜI TA CẢM ĐỘNG: 感人!', 'The film hugs nobody. It is MOVING: 感人!')] } },
  { strip: jar('moved'), start: '故事让我很□。', want: '感动', signs: ['感受', '感人', '感动'], line: 'rv_s96_moved', words: ['感动'], about: V('Nói về lòng mình: tôi thế nào?', 'About me: what happens in me?'), said: V('Đúng: 让我 rồi tới 感动. Câu cuối.', 'Right: after 让我 comes 感动. Last one.'),
    oops: { 感人: [jar('film'), V('感人 nói về câu chuyện. Ở đây là 让我, lòng TÔI rung động: 感动!', '感人 describes the story. Here it is 让我, so I AM MOVED: 感动!')], 感受: [jar('feel'), V('感受 là điều mình cảm nhận, một danh từ ở đây. Tôi CẢM ĐỘNG: 感动!', '感受 is the experience itself. I AM MOVED: 感动!')] } },
  { strip: jar('feel'), start: '请说说你的□。', want: '感受', signs: ['感受', '感动', '感人'], line: 'rv_s96_feel', words: ['感受'], about: V('Người đi xa về được hỏi chuyện.', 'Somebody back from a trip is asked about it.'), said: V('', ''),
    oops: { 感动: [jar('moved'), V('Chuyến đi có thể vui, có thể mệt, không chỉ cảm động. Hỏi CẢM NHẬN: 感受!', 'The trip may have been fun or tiring, not only moving. Ask how it FELT: 感受!')], 感人: [jar('film'), V('感人 tả bộ phim, câu chuyện. Thứ CỦA BẠN để kể ra là 感受!', '感人 describes a film or a story. What is YOURS to tell is 感受!')] } },
];

type Sound = 'laugh' | 'rain' | 'sea' | 'train';
const SOUNDS: Spot<Sound>[] = [
  { k: 'sea', x: -4.2, open: jar('qsea'), full: jar('lsea'), is: V('Lọ này: tiếng biển.', 'This jar: the sea.') },
  { k: 'laugh', x: -1.4, open: jar('qlaugh'), full: jar('llaugh'), is: V('Lọ này: tiếng trẻ con cười.', 'This jar: a child’s laugh.') },
  { k: 'train', x: 1.4, open: jar('qtrain'), full: jar('ltrain'), is: V('Lọ này: tiếng tàu hỏa.', 'This jar: a train.') },
  { k: 'rain', x: 4.2, open: jar('qrain'), full: jar('lrain'), is: V('Lọ này: tiếng mưa.', 'This jar: the rain.') },
];
const RECALLS: Told<Sound>[] = [
  { need: 'train', key: 'rv_s96_to_train', words: ['院长'], meant: V('院长坐火车去看孩子们: VIỆN TRƯỞNG đi tàu hỏa.', '院长坐火车去看孩子们: the DIRECTOR takes the train.'), said: V('Đúng: tàu hỏa! Nghe chuyện tiếp.', 'Right: the train! The story goes on.') },
  { need: 'laugh', key: 'rv_s96_to_laugh', words: ['抱'], meant: V('那个孩子抱着瓶子笑了: đứa trẻ ÔM cái lọ và cười.', '那个孩子抱着瓶子笑了: the child HUGGED the jar and laughed.'), said: V('Đúng: tiếng cười! Còn hai lọ.', 'Right: the laugh! Two jars left.') },
  { need: 'rain', key: 'rv_s96_to_rain', words: ['感动'], meant: V('听见家乡的雨，我很感动: nghe mưa quê nhà, tôi CẢM ĐỘNG.', '听见家乡的雨，我很感动: the rain back home MOVED me.'), said: V('Đúng: tiếng mưa! Lọ cuối.', 'Right: the rain! The last jar.') },
  { need: 'sea', key: 'rv_s96_to_sea', words: ['感觉'], meant: V('听着大海的声音，我感觉很舒服: nghe biển, tôi CẢM THẤY dễ chịu.', '听着大海的声音，我感觉很舒服: by the sea I FEEL at ease.'), said: V('', '') },
];

const ONE: Record<string, Step> = {
  rv_s96a_intro: home(halves(tell({
    who: 'villager', name: () => DEAN, line: () => 'rv_s96_open', next: 'rv_s96a_teach1', watch: ROOM,
    enter: () => { fresh(); see('jar', -2.6, -3, .95); dean(.2, -2.6, { r: -.2, mood: 'wave' }); see('radio', 2.6, -3, .95); place(4.9, .7); },
    text: () => V('Áp cái lọ rỗng vào tai, nghe trẻ con cười.', 'Hold the empty jar to your ear, and a child laughs.'),
  }))),
  rv_s96a_teach1: home(teach({
    who: 'sandy', next: 'rv_s96a_signs',
    list: [
      { ch: '院', word: '院长', only: PARTS.院, say: V('阝 có sẵn. Viết 完 bên phải: 院, viện. 院 + 长 người đứng đầu: VIỆN TRƯỞNG!', '阝 is there. Write 完 on the right: 院, an institution. 院 + 长, its head: the DIRECTOR!'), does: alone('dean') },
      { ch: '抱', word: '抱', only: PARTS.抱, say: V('扌 bàn tay có sẵn. Viết 包 bên phải, tay vòng quanh: 抱, ÔM!', '扌, a hand, is there. Write 包 on the right, arms all round: 抱, to HUG!'), does: alone('hug') },
      { ch: '爱', word: '爱心', only: PARTS.爱, say: V('Phần trên có sẵn. Viết 友 bạn bè bên dưới: 爱, yêu. 爱 + 心: LÒNG NHÂN ÁI!', 'The top is there. Write 友, a friend, under it: 爱, love. 爱 + 心, heart: a CARING HEART!'), does: alone('kind') },
      { ch: '动', word: '感动', only: PARTS.动, say: V('云 có sẵn. Viết 力 sức bên phải: 动, lay động. 感 cảm + 动: CẢM ĐỘNG!', '云 is there. Write 力, strength, on the right: 动, to move. 感, to feel, + 动: MOVED!'), does: alone('moved') },
    ],
    after: V('院长 có 爱心, nên bọn trẻ cứ chạy tới 抱.', 'The 院长 has 爱心, so the children run up to 抱.'),
  })),
  rv_s96a_signs: home(impostor({
    who: 'sandy', words: ['院长', '抱', '爱心', '感动', '警察', '停止', '勇敢'], next: 'rv_s96a_hear1',
    say: V('Nhãn trên kệ lọ bị dán lẫn, mỗi lượt có một nhãn sai. Cái nào?', 'The labels on the shelf of jars are muddled, one of them wrong each time. Which one?'),
    after: V('Nhãn nào về lọ nấy. Giờ mở lọ ra nghe!', 'Every label is on its jar. Now open them and listen!'),
    rounds: [
      { said: V('Đúng! Hai người bạn ôm nhau là 抱. Thêm lượt nữa.', 'Right! Two friends in a hug: 抱. Once more.'), stands: [
        good('院长', 'dean', 'Người phát biểu ở phòng họp: 院长 đúng rồi.', 'The one who gives the speech: 院长 is right.'), bad('警察', 'hug', '抱'), good('爱心', 'kind', 'Tặng quà cho cụ già: 爱心 đúng rồi.', 'A gift for an old person: 爱心 is right.')] },
      { said: V('Đúng! Đọc truyện mà rơi nước mắt là 感动. Lượt cuối.', 'Right! A tear over a story: 感动. Last one.'), stands: [
        bad('勇敢', 'moved', '感动'), good('抱', 'hug', 'Vòng tay ôm nhau: 抱 đúng rồi.', 'Arms round each other: 抱 is right.'), good('院长', 'dean', 'Viện trưởng ở phòng họp: 院长 đúng rồi.', 'The director in the meeting room: 院长 is right.')] },
      { said: V('', ''), stands: [
        good('感动', 'moved', 'Mỉm cười mà rơi nước mắt: 感动 đúng rồi.', 'A smile with a tear: 感动 is right.'), good('抱', 'hug', 'Hai người bạn ôm nhau: 抱 đúng rồi.', 'Two friends hug: 抱 is right.'), bad('停止', 'kind', '爱心')] },
    ],
  })),
  rv_s96a_hear1: home(heard(TAPE, hearFour({
    row: FOUR_A, calls: CALLS_A, next: 'rv_s96a_ink1', name: () => TAPE, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Mỗi cái lọ giữ một câu. Nghe rồi tới đúng hình!', 'Every jar holds one sentence. Listen, and go to the right picture!'),
    after: V('Bốn cái lọ, bốn câu chuyện nhỏ!', 'Four jars, four little stories!'),
  }))),
  rv_s96a_ink1: home(mend({
    who: 'tripitaka', words: ['院长', '抱', '爱心', '感动'], trace: true, hide: true, next: 'rv_s96a_teach2',
    get only() { return { 院: PARTS.院, 抱: PARTS.抱, 爱: PARTS.爱, 动: PARTS.动 }; },
    holes: [
      { hz: '院长', at: 0, caption: V('viện trưởng', 'the director'), line: '院长' },
      { hz: '抱', at: 0, caption: V('ôm', 'to hug'), line: '抱' },
      { hz: '爱心', at: 0, caption: V('lòng nhân ái', 'a caring heart'), line: '爱心' },
      { hz: '感动', at: 1, caption: V('cảm động', 'moved'), line: '感动' },
    ],
    say: i => [V('Hơi nước làm nhòe nhãn lọ! “VIỆN TRƯỞNG”: chữ đầu, 院.', 'Damp has smudged the labels! “THE DIRECTOR”: the first character, 院.'), V('“ÔM”: 抱.', '“TO HUG”: 抱.'), V('“LÒNG NHÂN ÁI”: chữ đầu, 爱.', '“A CARING HEART”: the first character, 爱.'), V('“CẢM ĐỘNG”: chữ cuối, 动.', '“MOVED”: the last character, 动.')][i],
    after: V('Nhãn đọc được rồi. Còn ba chữ bắt đầu bằng 感!', 'The labels can be read. Three more words begin with 感!'),
  })),
  rv_s96a_teach2: home(teach({
    who: 'tripitaka', next: 'rv_s96a_read',
    list: [
      { ch: '感', word: '感人', only: PARTS.感, say: V('Phần trên có sẵn. Viết 心 trái tim bên dưới: 感, cảm. 感 + 人: LÀM NGƯỜI TA CẢM ĐỘNG!', 'The top is there. Write 心, the heart, under it: 感, to feel. 感 + 人, people: MOVING!'), does: alone('film') },
      { ch: '受', word: '感受', only: PARTS.受, say: V('Phần trên có sẵn. Viết 又 bàn tay bên dưới: 受, nhận lấy. 感受: CẢM NHẬN!', 'The top is there. Write 又, a hand, under it: 受, to receive. 感受: what one FEELS!'), does: alone('feel') },
      { ch: '觉', word: '感觉', only: PARTS.觉, say: V('Phần trên có sẵn. Viết 见 thấy bên dưới: 觉, nhận ra. 感觉: CẢM THẤY!', 'The top is there. Write 见, to see, under it: 觉, to notice. 感觉: to FEEL!'), does: alone('better') },
    ],
    after: V('Câu chuyện thì 感人. Người nghe thì 感动.', 'The story is 感人. The listener is 感动.'),
  })),
  rv_s96a_read: home(readTo({
    who: 'sandy', name: V('Ba mẩu giấy trong nắp lọ', 'Three notes in the lids'), label: GO, button: HERE, words: ['感人', '感受', '感觉'], row: HEARTS, next: 'rv_s96a_hear2',
    say: V('Trong nắp lọ có ba mẩu giấy. Đọc từng mẩu: nó thuộc về hình nào?', 'Three notes were in the lids. Read each one: which picture does it belong to?'),
    after: V('Mẩu nào về chỗ nấy!', 'Every note is in its place!'),
    notices: [
      { line: 'rv_s96_better', words: ['感觉'], need: 'better', meant: LINE_A.better, said: V('Đúng: nghỉ xong khỏe hẳn! Mẩu tiếp theo.', 'Right: well rested! Next note.') },
      { line: 'rv_s96_film', words: ['感人'], need: 'film', meant: LINE_A.film, said: V('Đúng: rạp chiếu phim! Còn một mẩu.', 'Right: the cinema! One left.') },
      { line: 'rv_s96_feel', words: ['感受'], need: 'feel', meant: LINE_A.feel, said: V('', '') },
    ],
  })),
  rv_s96a_hear2: home(heard(DEAN, hearFour({
    row: HEARTS, calls: HEART_CALLS, next: 'rv_s96a_say', name: () => DEAN, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Giờ không nhìn chữ nữa. Nghe viện trưởng đọc rồi tới đúng hình!', 'No text this time. Listen to the director, and go to the right picture!'),
    after: V('Ba chữ 感, nghe là phân biệt được!', 'Three words with 感, and you can tell them apart by ear!'),
  }))),
  rv_s96a_say: home(counted(() => { turnA = 0; }, errands(beside(askA), {
    who: 'wukong', words: ['院长', '有', '爱心', '故事', '让', '感动', '说', '你', '感受'], whole: true, next: 'rv_s96a_ink2',
    after: V('Viện trưởng gật đầu, lấy cái lọ quý nhất xuống!', 'The director nods, and takes down the dearest jar!'), rounds: ASKS_A,
  }))),
  rv_s96a_ink2: home(mend({
    who: 'tripitaka', words: ['感人', '感受', '感觉', '院长'], hide: true, next: 'rv_s96a_apart',
    get only() { return { 感: PARTS.感, 受: PARTS.受, 觉: PARTS.觉 }; },
    holes: [
      { hz: '感人', at: 0, caption: V('làm người ta cảm động', 'moving, touching'), line: '感人' },
      { hz: '感受', at: 1, caption: V('cảm nhận', 'what one feels'), line: '感受' },
      { hz: '感觉', at: 1, caption: V('cảm thấy', 'to feel'), line: '感觉' },
      { hz: '院长', at: 1, caption: V('viện trưởng', 'the director'), line: '院长' },
    ],
    say: i => [V('Viết nhãn mới từ trí nhớ! “LÀM NGƯỜI TA CẢM ĐỘNG”: chữ đầu, 感.', 'Write new labels from memory! “MOVING”: the first character, 感.'), V('“CẢM NHẬN”: chữ cuối, 受.', '“WHAT ONE FEELS”: the last character, 受.'), V('“CẢM THẤY”: chữ cuối, 觉.', '“TO FEEL”: the last character, 觉.'), V('“VIỆN TRƯỞNG”: chữ cuối, 长.', '“THE DIRECTOR”: the last character, 长.')][i],
    after: V('Nhãn mới xong rồi. Nhưng 感人 với 感动 dễ lẫn lắm!', 'The new labels are done. But 感人 and 感动 are easy to mix up!'),
  })),
  rv_s96a_apart: home(finishing(APART, {
    who: 'sandy', name: () => V('Cuốn sổ của trại trẻ', 'The notebook of the home'), label: HOLE, words: ['感人', '感动', '感受'], next: 'rv_s96a_jars', ask: CHOOSE, size: .95, from: .45,
    after: V('Truyện 感人, người 感动. Không lẫn nữa!', 'Stories are 感人, people are 感动. No more mix-ups!'),
  })),
  rv_s96a_jars: home(heard(DEAN, filling(SOUNDS, RECALLS, {
    label: V('Nghe rồi tìm đúng lọ', 'Listen and find the jar'), words: ['院长', '抱', '感动', '感觉'], next: 'rv_s96a_gift', button: V('Mở lọ này', 'Open this jar'), slip: jar('tangle'),
    say: V('Viện trưởng kể chuyện ngày xưa. Mỗi câu hợp với tiếng trong lọ nào?', 'The director tells of long ago. Which jar holds the sound of each sentence?'),
    oops: V('Băng rối tung, viện trưởng kể lại.', 'The tape gets into a tangle, and the director tells it again.'), after: V('Bốn tiếng đã về đúng lọ!', 'Four sounds are back in their jars!'),
  }))),
  rv_s96a_gift: home(chosen({
    label: V('Món quà nào?', 'Which gift?'), next: 'rv_s96a_greet', line: 'rv_s96_gift', button: THIS,
    say: V('Ngày ấy một đứa trẻ tặng viện trưởng một món quà. Hình nào đúng với lời kể?', 'Long ago a child gave the director a gift. Which picture fits the account?'),
    after: V('Bên dưới tiếng mưa còn có một đứa trẻ đang cười!', 'Under the rain, a child is laughing!'),
    boards: [
      { k: 'sweets', what: 'giftsweets', no: V('Lọ này đầy kẹo. Viện trưởng nói 瓶子是空的: cái lọ trống không!', 'This jar is full of sweets. The director says 瓶子是空的: the jar is empty!') },
      { k: 'rain', what: 'giftrain', then: 'rv_s96_inside' },
      { k: 'silent', what: 'giftsilent', no: V('Lọ này rỗng và im lặng. Viện trưởng nói 里面有雨声: bên trong có tiếng mưa!', 'This jar is empty and silent. The director says 里面有雨声: there is rain inside!') },
    ],
  })),
  rv_s96a_greet: home(chosen({
    label: V('Bạn muốn làm gì?', 'What would you like to do?'), next: 'rv_s96a_pig', line: 'rv_s96_inside', button: THIS,
    say: V('Viện trưởng nghe tiếng cười mà rưng rưng. Bạn muốn vẫy tay hay ôm? Cách nào cũng được.', 'The laugh brings tears to the director’s eyes. A wave or a hug? Either is fine.'),
    after: V('Viện trưởng lau kính và mỉm cười.', 'The director wipes the glasses and smiles.'),
    boards: [{ k: 'wave', what: 'greetwave', then: 'rv_s96_thanks_wave', button: V('Vẫy tay', 'Wave') }, { k: 'hug', what: 'greethug', then: 'rv_s96_thanks_hug', button: V('Ôm một cái', 'Give a hug') }],
  })),
  rv_s96a_pig: home(readable(lies({
    words: ['院长', '抱', '感人', '感觉'], next: 'rv_s96a_end',
    say: V('Bát Giới đọc nhãn dưới từng hình. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy reads out the label under each picture. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới áp tai vào lọ dưa muối, nghe thấy tiếng bụng mình.', 'Pigsy holds a pickle jar to his ear, and hears his own stomach.'),
    rounds: [
      claim('film', true, '感人', 'film', 'Cả rạp lau nước mắt: 非常感人 nói đúng!', 'The whole cinema is in tears: 非常感人 is true!'),
      claim('dean', false, '院长', 'hug', 'Đây là hai người bạn ôm nhau, không ai phát biểu cả!', 'Those are two friends in a hug, and nobody gives a speech!'),
      claim('better', false, '感觉', 'feel', 'Người này vừa đi xa về, còn xách va li, đâu có nghỉ ngơi!', 'That one is just back from a trip with a suitcase, and has not rested!'),
      claim('hug', true, '抱', 'hug', 'Vòng tay ôm nhau: 抱了一下朋友 nói đúng!', 'Arms round each other: 抱了一下朋友 is true!'),
    ],
  }))),
  rv_s96a_end: home({
    who: 'wukong', read: true, apart: true, next: 'rv_s96b_intro', watch: () => ROOM, card: () => wonCard(JAR_A, g),
    buttons: () => [{ text: V('Nghe lại câu chuyện', 'Hear the story again'), key: 'G', press: () => to('rv_s96a_again') }],
    enter: () => { see('jar', -2.6, -3, .95); dean(.2, -2.6, { r: .1, mood: 'cheer' }); place(4.9, .6); tomorrow(...JAR_A); sfx.win(); later(.6, () => say(lineOf('rv_s96_found'))); },
    say: V('第一个录音找到了: bản ghi đầu tiên đây rồi. Nhưng cái lọ lại phát đoạn cuối trước. Nghỉ ở đây hay đi tiếp?', '第一个录音找到了: here is the first recording. But the jar plays the ending first. Rest here, or go on?'),
  }),
  // Only to listen: it asks for nothing and counts for nothing, and it leads back to where the player was.
  rv_s96a_again: home(halves(tell({
    who: 'villager', name: () => DEAN, line: () => 'rv_s96_to_laugh', next: 'rv_s96a_end', watch: ROOM,
    enter: () => { see('llaugh', -2.6, -3, .95); dean(.2, -2.6, { r: -.2 }); see('lrain', 2.6, -3, .95); place(4.9, .7); },
    text: () => V('Đứa trẻ tặng cái lọ rỗng, bên trong là tiếng mưa quê nhà.', 'The child gave an empty jar, with the rain of home inside.'),
  }))),
};

// ---- Chapter 96B: What lasted -------------------------------------------------------------------------------------------------------------------
const FOUR_B: Row = {
  trip: pic(0, 'trip', 'Cuốn album cũ, người già nhớ chuyến đi trên núi: 一生难忘的旅行.', 'An old album, and somebody old who remembers the mountains: 一生难忘的旅行.'),
  goal: pic(1, 'goal', 'Con đường lên đồi, trên đỉnh có lá cờ: 人生目标.', 'A road up a hill with a flag on top: 人生目标.'),
  dont: pic(2, 'dont', 'Người leo núi vẫn bám dây: 千万不要放弃.', 'A climber still holds on to the rope: 千万不要放弃.'),
  happy: pic(3, 'happy', 'Cả nhà ba người dưới một mái nhà: 幸福的生活.', 'A family of three under one roof: 幸福的生活.'),
};
const LINE_B = {
  happy: V('他们一家人过着幸福的生活: cuộc sống HẠNH PHÚC.', '他们一家人过着幸福的生活: a HAPPY life.'),
  goal: V('每个人都应该有自己的人生目标: mục tiêu CUỘC ĐỜI.', '每个人都应该有自己的人生目标: a goal in LIFE.'),
  trip: V('这是一次让我一生难忘的旅行: CẢ ĐỜI khó quên.', '这是一次让我一生难忘的旅行: unforgettable ALL MY LIFE.'),
  dont: V('遇到困难的时候，千万不要放弃: đừng TỪ BỎ.', '遇到困难的时候，千万不要放弃: never GIVE UP.'),
  match: V('虽然输了比赛，但他没有失去信心: không MẤT niềm tin.', '虽然输了比赛，但他没有失去信心: he did not LOSE confidence.'),
  envy: V('我很羡慕他会说三种语言: tôi NGƯỠNG MỘ anh ấy.', '我很羡慕他会说三种语言: I ENVY him.'),
  exam: V('只要认真准备，我就有信心通过考试: tôi có NIỀM TIN.', '只要认真准备，我就有信心通过考试: I have CONFIDENCE.'),
};
const CALLS_B: Call[] = [call('goal', '人生', LINE_B.goal), call('happy', '幸福', LINE_B.happy), call('trip', '一生', LINE_B.trip), call('dont', '放弃', LINE_B.dont)];
const LASTED: Row = {
  spare: spare(0),
  exam: pic(1, 'exam', 'Sách xếp gọn, bài thi toàn dấu đúng: 有信心通过考试.', 'A tidy pile of books and a test full of ticks: 有信心通过考试.'),
  envy: pic(2, 'envy', 'Một người chào bằng ba thứ tiếng, người kia nhìn theo: 我很羡慕他.', 'One greets in three languages, and the other looks on: 我很羡慕他.'),
  match: pic(3, 'match', 'Thua 1 : 3 mà vẫn giơ tay cười: 没有失去信心.', 'Lost by 1 : 3, and still a smile: 没有失去信心.'),
};
const LAST_CALLS: Call[] = [call('envy', '羡慕', LINE_B.envy), call('match', '失去', LINE_B.match), call('exam', '信心', LINE_B.exam)];

let turnB = 0;
const askB = (): void => { dean(-3.6, .2, { r: .4, mood: turnB === 0 ? 'wave' : '' }); see('machine', 3.6, -.3, .7); };
const doB = acts(() => turnB, ['dont', 'radio', 'children']);
const ASKS_B = asks([
  { slots: [[['我们', 'Chúng ta', 'We'], ['小猫', 'Mèo con', 'The kitten']], [['不要', 'đừng', 'will not'], ['快点儿', 'mau mau', 'will quickly']], [['放弃', 'từ bỏ', 'give up'], ['洗澡', 'tắm', 'take a bath']]], about: ['我们', '不要', '放弃'], line: 'rv_s96_ask_dont',
    say: V('Cuộn băng rối, ai cũng thở dài. Nói: CHÚNG TA ĐỪNG TỪ BỎ.', 'The tape is in a tangle, and everybody sighs. Say: LET’S NOT GIVE UP.'), said: V('Đúng! Băng gỡ được rồi. Giờ khen giọng đứa trẻ.', 'Right! The tape comes loose. Now praise the child’s voice.'),
    vi: (a, b, c) => `${a} ${b} ${c}.`, en: (a, b, c) => `${a} ${b} ${c}.`,
    no: [V('Mèo con nằm lên cuộn băng ngủ. CHÚNG TA là 我们.', 'The kitten goes to sleep on the tape. WE is 我们.'), V('Mọi người đứng dậy ra về. ĐỪNG là 不要.', 'Everybody gets up to leave. DO NOT is 不要.'), V('Cuộn băng vẫn rối, chỉ có Bát Giới là chưa tắm. TỪ BỎ là 放弃.', 'The tape is still a tangle, and Pigsy skips his bath. To GIVE UP is 放弃.')] },
  { slots: [[['我', 'Tôi', 'I'], ['西瓜', 'Quả dưa hấu', 'The watermelon']], [['很羡慕', 'rất ngưỡng mộ', 'envy'], ['很害怕', 'rất sợ', 'fear']], [['你的声音', 'giọng của bạn', 'your voice'], ['你的面条儿', 'bát mì của bạn', 'your noodles']]], about: ['我', '羡慕', '声音'], line: 'rv_s96_ask_envy',
    say: V('Giọng trong băng trong veo. Nói: TÔI RẤT NGƯỠNG MỘ GIỌNG CỦA BẠN.', 'The voice on the tape is so clear. Say: I REALLY ENVY YOUR VOICE.'), said: V('Đúng! Còn lời động viên cuối.', 'Right! One last word of cheer.'),
    vi: (a, b, c) => `${a} ${b} ${c}.`, en: (a, b, c) => `${a} ${b} ${c}.`,
    no: [V('Quả dưa hấu chẳng nói gì. TÔI là 我.', 'The melon says nothing. I is 我.'), V('Đứa trẻ trong băng im bặt. NGƯỠNG MỘ là 羡慕.', 'The child on the tape falls silent. To ENVY is 羡慕.'), V('Bát Giới ôm chặt bát mì. GIỌNG là 声音.', 'Pigsy holds on to his noodles. A VOICE is 声音.')] },
  { slots: [[['大家', 'Mọi người', 'Everybody'], ['椅子', 'Cái ghế', 'The chair']], [['都有', 'đều có', 'has'], ['都丢了', 'đều làm mất', 'lost']], [['信心', 'niềm tin', 'confidence'], ['裙子', 'cái váy', 'a skirt']]], about: ['大家', '有', '信心'], line: 'rv_s96_ask_sure',
    say: V('Đài hỏi có sửa kịp không. Nói: MỌI NGƯỜI ĐỀU CÓ NIỀM TIN.', 'The radio asks if it can be mended. Say: EVERYBODY HAS CONFIDENCE.'),
    vi: (a, b, c) => `${a} ${b} ${c}.`, en: (a, b, c) => `${a} ${b} ${c}.`,
    no: [V('Cái ghế đứng yên, không ý kiến. MỌI NGƯỜI là 大家.', 'The chair has no opinion. EVERYBODY is 大家.'), V('Cả phòng cúi xuống tìm dưới gầm bàn. ĐỀU CÓ là 都有.', 'The whole room looks under the table. All HAVE is 都有.'), V('Mỗi người được phát một cái váy. NIỀM TIN là 信心.', 'Everybody is handed a skirt. CONFIDENCE is 信心.')] },
], right => { doB(right); if (right) turnB++; });

/** The back of three photographs, each with a word gone. */
const BACKS: Scene[] = [
  { strip: jar('goal'), start: '自己的□目标。', want: '人生', signs: ['羡慕', '放弃', '人生'], line: 'rv_s96_goal', words: ['人生'], about: V('Con đường dài lên tới lá cờ.', 'A long road up to a flag.'), said: V('Đúng: 人生 là cuộc đời. Tấm tiếp theo.', 'Right: 人生 is life. Next one.'),
    oops: { 羡慕: [jar('envy'), V('羡慕 là ngưỡng mộ người khác. Mục tiêu của CUỘC ĐỜI mình: 人生!', '羡慕 is to envy somebody. A goal of one’s own LIFE: 人生!')], 放弃: [jar('dont'), V('放弃 là bỏ cuộc, ngược với có mục tiêu. CUỘC ĐỜI: 人生!', '放弃 is to give up, the opposite of a goal. LIFE: 人生!')] } },
  { strip: jar('trip'), start: '让我□难忘。', want: '一生', signs: ['一生', '信心', '失去'], line: 'rv_s96_trip', words: ['一生'], about: V('Tóc bạc rồi mà vẫn nhớ chuyến đi.', 'Grey hair, and the trip is still remembered.'), said: V('Đúng: 一生 là cả đời. Tấm cuối.', 'Right: 一生 is all one’s life. Last one.'),
    oops: { 信心: [jar('exam'), V('信心 là niềm tin. Nhớ suốt CẢ ĐỜI: 一生!', '信心 is confidence. Remembered ALL ONE’S LIFE: 一生!')], 失去: [jar('match'), V('失去 là mất đi, mà ký ức này vẫn còn. CẢ ĐỜI: 一生!', '失去 is to lose, and this memory is still here. ALL ONE’S LIFE: 一生!')] } },
  { strip: jar('match'), start: '他没有□信心。', want: '失去', signs: ['幸福', '失去', '羡慕'], line: 'rv_s96_match', words: ['失去'], about: V('Thua trận mà vẫn cười.', 'A lost match, and still a smile.'), said: V('', ''),
    oops: { 幸福: [jar('happy'), V('幸福 là hạnh phúc. Câu còn thiếu một việc: không MẤT niềm tin, 失去!', '幸福 is happiness. The sentence lacks a verb: he did not LOSE confidence, 失去!')], 羡慕: [jar('envy'), V('Không ai ngưỡng mộ niềm tin ở đây. Không MẤT nó: 失去!', 'Nobody envies confidence here. He did not LOSE it: 失去!')] } },
];

type Memory = 'home' | 'flood' | 'bird' | 'tape';
const MEMORIES: Spot<Memory>[] = [
  { k: 'tape', x: -4.2, open: jar('qtape'), full: jar('ltape'), is: V('Ảnh này: đứa trẻ bên máy ghi âm.', 'This photo: the child at the recorder.') },
  { k: 'home', x: -1.4, open: jar('qhome'), full: jar('lhome'), is: V('Ảnh này: ngôi nhà bên sông.', 'This photo: the house by the river.') },
  { k: 'bird', x: 1.4, open: jar('qbird'), full: jar('lbird'), is: V('Ảnh này: con chim đang hót.', 'This photo: a bird that sings.') },
  { k: 'flood', x: 4.2, open: jar('qflood'), full: jar('lflood'), is: V('Ảnh này: ngôi nhà giữa mưa lớn.', 'This photo: a house in heavy rain.') },
];
/** Told in the order in which it happened: the photographs lie in another. */
const LIFE: Told<Memory>[] = [
  { need: 'home', key: 'rv_s96_to_home', words: ['幸福'], meant: V('那个孩子小时候住在河边，很幸福: hồi nhỏ ở bên sông, HẠNH PHÚC.', '那个孩子小时候住在河边，很幸福: HAPPY by the river.'), said: V('Đúng: ngôi nhà bên sông là đầu tiên! Rồi sao nữa?', 'Right: the house by the river comes first! And then?') },
  { need: 'flood', key: 'rv_s96_to_flood', words: ['失去'], meant: V('后来下大雨，他们失去了房子: mưa lớn, họ MẤT căn nhà.', '后来下大雨，他们失去了房子: they LOST the house in the rain.'), said: V('Đúng: trận mưa lớn. Rồi đứa trẻ tới đây.', 'Right: the heavy rain. Then the child came here.') },
  { need: 'bird', key: 'rv_s96_to_bird', words: ['羡慕'], meant: V('在新家，孩子很羡慕会唱歌的鸟: NGƯỠNG MỘ con chim biết hót.', '在新家，孩子很羡慕会唱歌的鸟: the child ENVIED a singing bird.'), said: V('Đúng: con chim! Còn đoạn cuối.', 'Right: the bird! Only the end is left.') },
  { need: 'tape', key: 'rv_s96_to_tape', words: ['信心'], meant: V('最后孩子有了信心，开始录音: có NIỀM TIN, bắt đầu ghi âm.', '最后孩子有了信心，开始录音: with CONFIDENCE, the child began to record.'), said: V('', '') },
];

const TWO: Record<string, Step> = {
  rv_s96b_intro: home(halves(tell({
    who: 'villager', name: () => DEAN, line: () => 'rv_s96_why', next: 'rv_s96b_teach1', watch: ROOM,
    enter: () => { fresh(); see('machine', -2.6, -3, .95); dean(.2, -2.6, { r: -.2, mood: 'wave' }); see('jar', 2.6, -3, .95); place(4.9, .7); },
    text: () => V('Cái lọ phát đoạn cuối trước. Phải xếp lại!', 'The jar plays the ending first. Put it in order!'),
  }))),
  rv_s96b_teach1: home(teach({
    who: 'sandy', next: 'rv_s96b_signs',
    list: [
      { ch: '福', word: '幸福', only: PARTS.福, say: V('礻 có sẵn. Viết 一, 口, 田 bên phải: 福, phúc. 幸福: HẠNH PHÚC!', '礻 is there. Write 一, 口 and 田 on the right: 福, a blessing. 幸福: HAPPY!'), does: alone('happy') },
      { ch: '生', word: '人生', say: V('生: sống, như mầm cây mọc lên. 人 người + 生: CUỘC ĐỜI!', '生: to live, like a sprout. 人, a person, + 生: LIFE!'), does: alone('goal') },
      { ch: '一', word: '一生', say: V('一 một, trọn vẹn + 生 đời: CẢ ĐỜI!', '一, one and whole, + 生, life: ALL ONE’S LIFE!'), does: alone('trip') },
      { ch: '弃', word: '放弃', only: PARTS.弃, say: V('Phần trên có sẵn. Viết hai bàn tay bên dưới: 弃, vứt đi. 放弃: TỪ BỎ!', 'The top is there. Write the two hands under it: 弃, to throw away. 放弃: to GIVE UP!'), does: alone('dont') },
    ],
    after: V('人生 là cuộc đời. 一生 là suốt cả đời.', '人生 is life. 一生 is a whole life long.'),
  })),
  rv_s96b_signs: home(impostor({
    who: 'sandy', words: ['幸福', '人生', '一生', '放弃', '警察', '停止', '勇敢'], next: 'rv_s96b_hear1',
    say: V('Chú thích ảnh bị dán lẫn, mỗi lượt một cái sai. Cái nào?', 'The captions of the photographs are muddled, one of them wrong each time. Which one?'),
    after: V('Ảnh nào chú thích nấy. Giờ bật băng lên!', 'Every photograph has its caption. Now play the tape!'),
    rounds: [
      { said: V('Đúng! Chuyến đi nhớ tới già là 一生. Thêm lượt nữa.', 'Right! Remembered until old age: 一生. Once more.'), stands: [
        bad('停止', 'trip', '一生'), good('幸福', 'happy', 'Cả nhà dưới một mái nhà: 幸福 đúng rồi.', 'A family under one roof: 幸福 is right.'), good('人生', 'goal', 'Con đường tới lá cờ: 人生 đúng rồi.', 'The road to the flag: 人生 is right.')] },
      { said: V('Đúng! Cả nhà quây quần là 幸福. Lượt cuối.', 'Right! A family together: 幸福. Last one.'), stands: [
        good('放弃', 'dont', 'Người leo núi được nhắc 不要放弃: đúng rồi.', 'The climber is told 不要放弃: that is right.'), good('一生', 'trip', 'Tóc bạc vẫn nhớ: 一生 đúng rồi.', 'Grey hair, and still remembered: 一生 is right.'), bad('警察', 'happy', '幸福')] },
      { said: V('', ''), stands: [
        good('幸福', 'happy', 'Ba người cười dưới mái nhà: 幸福 đúng rồi.', 'Three smiles under a roof: 幸福 is right.'), bad('勇敢', 'goal', '人生'), good('放弃', 'dont', 'Đang leo giữa vách núi: 放弃 hay không? Nhãn đúng rồi.', 'Halfway up the cliff: 放弃, or not? The caption is right.')] },
    ],
  })),
  rv_s96b_hear1: home(heard(TAPE, hearFour({
    row: FOUR_B, calls: CALLS_B, next: 'rv_s96b_ink1', name: () => TAPE, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Cuộn băng phát từng câu. Nghe rồi tới đúng hình!', 'The tape plays one sentence at a time. Listen, and go to the right picture!'),
    after: V('Bốn câu, không lẫn câu nào!', 'Four sentences, and none mixed up!'),
  }))),
  rv_s96b_ink1: home(mend({
    who: 'tripitaka', words: ['幸福', '人生', '一生', '放弃'], trace: true, hide: true, next: 'rv_s96b_teach2',
    get only() { return { 福: PARTS.福, 弃: PARTS.弃 }; },
    holes: [
      { hz: '幸福', at: 1, caption: V('hạnh phúc', 'happy'), line: '幸福' },
      { hz: '人生', at: 0, caption: V('cuộc đời', 'life'), line: '人生' },
      { hz: '一生', at: 1, caption: V('cả đời', 'all one’s life'), line: '一生' },
      { hz: '放弃', at: 1, caption: V('từ bỏ', 'to give up'), line: '放弃' },
    ],
    say: i => [V('Mặt sau ảnh bị ướt! “HẠNH PHÚC”: chữ cuối, 福.', 'The backs of the photographs got wet! “HAPPY”: the last character, 福.'), V('“CUỘC ĐỜI”: chữ đầu, 人.', '“LIFE”: the first character, 人.'), V('“CẢ ĐỜI”: chữ cuối, 生.', '“ALL ONE’S LIFE”: the last character, 生.'), V('“TỪ BỎ”: chữ cuối, 弃.', '“TO GIVE UP”: the last character, 弃.')][i],
    after: V('Chữ rõ lại rồi. Còn ba chữ nữa!', 'The writing is clear again. Three more words!'),
  })),
  rv_s96b_teach2: home(teach({
    who: 'tripitaka', next: 'rv_s96b_read',
    list: [
      { ch: '去', word: '失去', say: V('去: đi. 失 mất + 去 đi mất: MẤT ĐI!', '去: to go. 失, to lose, + 去, gone: to LOSE!'), does: alone('match') },
      { ch: '慕', word: '羡慕', only: PARTS.慕, say: V('Phần trên có sẵn. Viết trái tim bên dưới: 慕, mến. 羡慕: NGƯỠNG MỘ!', 'The top is there. Write the heart under it: 慕, to admire. 羡慕: to ENVY!'), does: alone('envy') },
      { ch: '信', word: '信心', only: PARTS.信, say: V('亻 có sẵn. Viết 言 lời nói bên phải: 信, tin. 信 + 心 lòng: NIỀM TIN!', '亻 is there. Write 言, words, on the right: 信, to trust. 信 + 心, heart: CONFIDENCE!'), does: alone('exam') },
    ],
    after: V('Có thể 失去 một trận đấu, mà vẫn giữ 信心.', 'One can 失去 a match, and still keep 信心.'),
  })),
  rv_s96b_read: home(readTo({
    who: 'sandy', name: V('Ba dòng trong cuốn sổ', 'Three lines in the notebook'), label: GO, button: HERE, words: ['失去', '羡慕', '信心'], row: LASTED, next: 'rv_s96b_hear2',
    say: V('Cuốn sổ của trại trẻ có ba dòng. Đọc từng dòng: nó nói về hình nào?', 'The notebook of the home has three lines. Read each one: which picture is it about?'),
    after: V('Dòng nào hình nấy!', 'Every line has its picture!'),
    notices: [
      { line: 'rv_s96_match', words: ['失去'], need: 'match', meant: LINE_B.match, said: V('Đúng: thua mà không nản! Dòng tiếp theo.', 'Right: beaten, and not discouraged! Next line.') },
      { line: 'rv_s96_exam', words: ['信心'], need: 'exam', meant: LINE_B.exam, said: V('Đúng: bài thi! Còn một dòng.', 'Right: the exam! One left.') },
      { line: 'rv_s96_envy', words: ['羡慕'], need: 'envy', meant: LINE_B.envy, said: V('', '') },
    ],
  })),
  rv_s96b_hear2: home(heard(RADIO, hearFour({
    row: LASTED, calls: LAST_CALLS, next: 'rv_s96b_say', name: () => RADIO, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Đài làng đọc lại ba dòng ấy. Nghe rồi tới đúng hình!', 'The village radio reads those three lines. Listen, and go to the right picture!'),
    after: V('Nghe là hiểu, không cần nhìn chữ!', 'You understand by ear, with no text at all!'),
  }))),
  rv_s96b_say: home(counted(() => { turnB = 0; }, errands(beside(askB), {
    who: 'wukong', words: ['我们', '不要', '放弃', '我', '羡慕', '声音', '大家', '有', '信心'], whole: true, next: 'rv_s96b_ink2',
    after: V('Cuộn băng quay đều trở lại!', 'The tape runs smoothly again!'), rounds: ASKS_B,
  }))),
  rv_s96b_ink2: home(mend({
    who: 'tripitaka', words: ['失去', '羡慕', '信心', '放弃'], hide: true, next: 'rv_s96b_backs',
    get only() { return { 慕: PARTS.慕, 信: PARTS.信, 放: PARTS.放 }; },
    holes: [
      { hz: '失去', at: 1, caption: V('mất đi', 'to lose'), line: '失去' },
      { hz: '羡慕', at: 1, caption: V('ngưỡng mộ', 'to envy'), line: '羡慕' },
      { hz: '信心', at: 0, caption: V('niềm tin', 'confidence'), line: '信心' },
      { hz: '放弃', at: 0, caption: V('từ bỏ', 'to give up'), line: '放弃' },
    ],
    say: i => [V('Chép lại cuốn sổ từ trí nhớ! “MẤT ĐI”: chữ cuối, 去.', 'Copy the notebook from memory! “TO LOSE”: the last character, 去.'), V('“NGƯỠNG MỘ”: chữ cuối, 慕.', '“TO ENVY”: the last character, 慕.'), V('“NIỀM TIN”: chữ đầu, 信.', '“CONFIDENCE”: the first character, 信.'), V('“TỪ BỎ”: chữ đầu, 放.', '“TO GIVE UP”: the first character, 放.')][i],
    after: V('Sổ chép xong. Còn ba tấm ảnh thủng chữ.', 'The notebook is copied. Three photographs still have a hole.'),
  })),
  rv_s96b_backs: home(finishing(BACKS, {
    who: 'sandy', name: () => V('Mặt sau tấm ảnh', 'The back of a photograph'), label: HOLE, words: ['人生', '一生', '失去'], next: 'rv_s96b_life', ask: CHOOSE, size: .95, from: .45,
    after: V('Ảnh nào cũng đủ chữ rồi!', 'Every photograph has its words!'),
  })),
  rv_s96b_life: home(heard(DEAN, filling(MEMORIES, LIFE, {
    label: V('Nghe rồi tìm đúng ảnh', 'Listen and find the photo'), words: ['幸福', '失去', '羡慕', '信心'], next: 'rv_s96b_order', button: V('Ảnh này', 'This photo'), slip: jar('tangle'),
    say: V('Viện trưởng kể đời đứa trẻ từ đầu tới cuối. Mỗi câu là tấm ảnh nào?', 'The director tells the child’s life from the beginning. Which photograph is each sentence?'),
    oops: V('Băng rối, viện trưởng kể lại câu ấy.', 'The tape tangles, and the director says it again.'), after: V('Bốn tấm ảnh, một cuộc đời!', 'Four photographs, one life!'),
  }))),
  rv_s96b_order: home(chosen({
    label: V('Thứ tự nào đúng?', 'Which order?'), next: 'rv_s96b_one', line: 'rv_s96_order', button: V('Phát theo thứ tự này', 'Play it like this'),
    say: V('Cái lọ phải phát theo đúng thứ tự. Hàng ảnh nào đúng với lời vừa nghe?', 'The jar must play in the right order. Which row fits what you hear?'),
    after: V('Giờ cái lọ không kể đoạn cuối trước nữa!', 'The jar no longer gives the ending away!'),
    boards: [
      { k: 'back', what: 'orderback', no: V('Hàng này phát đoạn cuối trước. 最后才是瓶子: cái lọ phải ở cuối cùng!', 'This row plays the ending first. 最后才是瓶子: the jar must come last!') },
      { k: 'mixed', what: 'ordermixed', no: V('Hàng này bắt đầu bằng trận mưa. 先是河边的家: trước tiên là ngôi nhà bên sông!', 'This row starts with the heavy rain. 先是河边的家: the home by the river comes first!') },
      { k: 'right', what: 'orderright', then: 'rv_s96_ordered' },
    ],
  })),
  rv_s96b_one: home(chosen({
    label: V('Hôm ấy ai ở lại?', 'Who stayed that day?'), next: 'rv_s96b_pig', line: 'rv_s96_one', who: RADIO, button: THIS,
    say: V('Đài làng cũng nhớ ngày ấy. Hình nào đúng với lời đài kể?', 'The village radio remembers that day too. Which picture fits its account?'),
    after: V('Nhờ một đứa trẻ không bỏ cuộc mà tiếng mưa còn tới hôm nay!', 'One child did not give up, and so the rain can still be heard today!'),
    boards: [
      { k: 'one', what: 'whoone', then: 'rv_s96_kept' },
      { k: 'all', what: 'whoall', no: V('Ở đây ai cũng còn ghi âm. Đài nói 大家都放弃了: mọi người đều bỏ cuộc rồi!', 'Here everybody still records. The radio says 大家都放弃了: everybody gave up!') },
      { k: 'none', what: 'whonone', no: V('Ở đây không còn ai. Đài nói 只有一个孩子: vẫn còn một đứa trẻ!', 'Here nobody is left. The radio says 只有一个孩子: one child was!') },
    ],
  })),
  rv_s96b_pig: home(readable(lies({
    words: ['幸福', '一生', '放弃', '信心'], next: 'rv_s96b_end',
    say: V('Bát Giới đọc chú thích ảnh. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy reads the captions out. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới nói mình không bao giờ 放弃 bữa trưa.', 'Pigsy says that he will never 放弃 lunch.'),
    rounds: [
      claim('trip', false, '一生', 'exam', 'Đây là bài thi, đâu phải chuyến du lịch!', 'That is an exam, and no journey!'),
      claim('happy', true, '幸福', 'happy', 'Cả nhà cười dưới mái nhà: 幸福的生活 nói đúng!', 'A family smiles under its roof: 幸福的生活 is true!'),
      claim('dont', true, '放弃', 'dont', 'Người leo núi vẫn bám dây: 不要放弃 nói đúng!', 'The climber holds on: 不要放弃 is true!'),
      claim('exam', false, '信心', 'envy', 'Đây là người chào bằng ba thứ tiếng, không có bài thi nào!', 'That one greets in three languages, and there is no exam!'),
    ],
  }))),
  rv_s96b_end: home({
    who: 'wukong', read: true, apart: true, next: 'rv_s96c_intro', watch: () => ROOM, card: () => wonCard(JAR_B, g),
    enter: () => { see('orderright', -2.6, -3, .95); dean(.2, -2.6, { r: .1, mood: 'cheer' }); place(4.9, .6); tomorrow(...JAR_B); sfx.win(); later(.6, () => say(lineOf('rv_s96_mended'))); },
    say: V('录音又能听了: cuộn băng chạy đúng thứ tự. Trong hộp băng còn một tờ giấy nhàu. Nghỉ ở đây hay đi tiếp?', '录音又能听了: the tape runs in order. A crumpled paper is still in its box. Rest here, or go on?'),
  }),
};

// ---- Chapter 96C: A second attempt ----------------------------------------------------------------------------------------------------------------
const FOUR_C: Row = {
  slow: pic(0, 'slow', 'Người học cạnh con ốc sên: chậm thôi mà vẫn tới, 他不笨.', 'A learner next to a snail: slow, and getting there, 他不笨.'),
  face: pic(1, 'face', 'Hai người đứng trước dấu hỏi khổng lồ: 面对这个问题.', 'Two people before a giant question mark: 面对这个问题.'),
  spare: spare(2),
  stage: pic(3, 'stage', 'Đứng giữa ánh đèn, trước micrô, mỉm cười: 非常自信.', 'In the spotlight at a microphone, with a smile: 非常自信.'),
};
const LINE_C = {
  stage: V('她在台上说话非常自信: nói rất TỰ TIN.', '她在台上说话非常自信: she speaks with SELF-CONFIDENCE.'),
  slow: V('他不笨，只是学得慢一点儿: không NGỐC, chỉ chậm.', '他不笨，只是学得慢一点儿: not STUPID, only slow.'),
  face: V('我们必须面对这个问题: phải ĐỐI MẶT.', '我们必须面对这个问题: we must FACE it.'),
  stuck: V('遇到困难的时候别轻易放弃: khi gặp KHÓ KHĂN.', '遇到困难的时候别轻易放弃: when DIFFICULTIES come.'),
  rest: V('周末在家应该好好休息一下: nghỉ CHO THẬT TỐT.', '周末在家应该好好休息一下: rest PROPERLY.'),
  missed: V('这么好看的电影没看到，真可惜: TIẾC thật.', '这么好看的电影没看到，真可惜: what a PITY.'),
};
const CALLS_C: Call[] = [call('face', '面对', LINE_C.face), call('stage', '自信', LINE_C.stage), call('slow', '笨', LINE_C.slow)];
const TRY: Row = {
  missed: pic(0, 'missed', 'Cửa rạp đóng, trong tay còn cái vé: 真可惜.', 'The cinema door is shut, and the ticket is still in hand: 真可惜.'),
  spare: spare(1),
  rest: pic(2, 'rest', 'Tờ lịch 周末, một giấc ngủ trên sofa: 好好休息.', 'The calendar says 周末, and somebody naps on a sofa: 好好休息.'),
  stuck: pic(3, 'stuck', 'Đẩy tảng đá to tướng: 遇到困难.', 'Pushing a huge rock: 遇到困难.'),
};
const TRY_CALLS: Call[] = [call('rest', '好好', LINE_C.rest), call('missed', '可惜', LINE_C.missed), call('stuck', '困难', LINE_C.stuck)];

let turnC = 0;
const askC = (): void => { dean(-3.6, .2, { r: .4, mood: turnC === 0 ? 'wave' : '' }); see('draft', 3.6, -.3, .7); };
const doC = acts(() => turnC, ['machine', 'face', 'rest']);
const ASKS_C = asks([
  { slots: [[['别说', 'Đừng nói', 'Don’t say that'], ['快说', 'Mau nói', 'Quick, say that']], [['机器', 'cái máy', 'the machine'], ['月亮', 'mặt trăng', 'the moon']], [['笨', 'ngốc', 'is stupid'], ['饿', 'đói', 'is hungry']]], about: ['别', '说', '笨'], line: 'rv_s96_ask_label',
    say: V('Bát Giới mắng cái máy ghi âm. Nói: ĐỪNG NÓI CÁI MÁY NGỐC.', 'Pigsy scolds the recorder. Say: DON’T CALL THE MACHINE STUPID.'), said: V('Đúng! Bát Giới xin lỗi cái máy. Câu tiếp theo.', 'Right! Pigsy says sorry to the machine. Next one.'),
    vi: (a, b, c) => `${a} ${b} ${c}.`, en: (a, b, c) => `${a} ${b} ${c}.`,
    no: [V('Bát Giới càng mắng to hơn. ĐỪNG NÓI là 别说.', 'Pigsy scolds even louder. DON’T SAY is 别说.'), V('Cả nhà ngẩng lên nhìn trời. CÁI MÁY là 机器.', 'Everybody looks up at the sky. A MACHINE is 机器.'), V('Bát Giới đút cho cái máy một miếng bánh. NGỐC là 笨.', 'Pigsy feeds the machine some cake. STUPID is 笨.')] },
  { slots: [[['我们', 'Chúng ta', 'We'], ['小鱼', 'Lũ cá con', 'The little fish']], [['一起', 'cùng', 'together'], ['不要', 'đừng', 'never']], [['面对困难', 'đối mặt với khó khăn', 'face the difficulty'], ['面对面条儿', 'đối mặt với bát mì', 'face the noodles']]], about: ['我们', '一起', '面对', '困难'], line: 'rv_s96_ask_face',
    say: V('Đứa trẻ ngồi một mình với cái máy. Nói: CHÚNG TA CÙNG ĐỐI MẶT VỚI KHÓ KHĂN.', 'The child sits alone with the machine. Say: WE FACE THE DIFFICULTY TOGETHER.'), said: V('Đúng! Không ai phải một mình. Câu cuối.', 'Right! Nobody has to be alone. Last one.'),
    vi: (a, b, c) => `${a} ${b} ${c}.`, en: (a, b, c) => `${a} ${b} ${c}.`,
    no: [V('Lũ cá con bơi quanh cái máy. CHÚNG TA là 我们.', 'The little fish swim round the machine. WE is 我们.'), V('Mọi người quay lưng bỏ đi. CÙNG NHAU là 一起.', 'Everybody turns away. TOGETHER is 一起.'), V('Bát Giới nhìn bát mì rất lâu. KHÓ KHĂN là 困难.', 'Pigsy stares at the noodles for a long time. A DIFFICULTY is 困难.')] },
  { slots: [[['你', 'Bạn', 'You'], ['雪人', 'Người tuyết', 'The snowman']], [['要', 'phải', 'must'], ['不要', 'đừng', 'must not']], [['好好休息', 'nghỉ ngơi cho tốt', 'have a good rest'], ['好好跳舞', 'nhảy múa cho tốt', 'dance well']]], about: ['你', '好好', '休息'], line: 'rv_s96_ask_rest',
    say: V('Trời tối, đứa trẻ vẫn thử. Nói: BẠN PHẢI NGHỈ NGƠI CHO TỐT.', 'It is late, and the child still tries. Say: YOU MUST HAVE A GOOD REST.'),
    vi: (a, b, c) => `${a} ${b} ${c}.`, en: (a, b, c) => `${a} ${b} ${c}.`,
    no: [V('Người tuyết nằm xuống giường và tan ra. BẠN là 你.', 'The snowman lies down in bed, and melts. YOU is 你.'), V('Đứa trẻ thức tới sáng. PHẢI là 要.', 'The child stays up until morning. MUST is 要.'), V('Cả phòng nhảy múa, không ai ngủ được. NGHỈ NGƠI là 休息.', 'The whole room dances, and nobody can sleep. To REST is 休息.')] },
], right => { doC(right); if (right) turnC++; });

type Place = 'bed' | 'friend' | 'mic' | 'window';
const PLACES: Spot<Place>[] = [
  { k: 'mic', x: -4.2, open: jar('qmic'), full: jar('lmic'), is: V('Chỗ này: cái micrô.', 'This place: the microphone.') },
  { k: 'bed', x: -1.4, open: jar('qbed'), full: jar('lbed'), is: V('Chỗ này: cái giường.', 'This place: the bed.') },
  { k: 'window', x: 1.4, open: jar('qwindow'), full: jar('lwindow'), is: V('Chỗ này: cửa sổ.', 'This place: the window.') },
  { k: 'friend', x: 4.2, open: jar('qfriend'), full: jar('lfriend'), is: V('Chỗ này: hai người bạn.', 'This place: two friends.') },
];
const NOTES: Told<Place>[] = [
  { need: 'window', key: 'rv_s96_to_window', words: ['可惜'], meant: V('雨停了，真可惜，在窗边等等吧: TIẾC thật, đợi bên cửa sổ.', '雨停了，真可惜，在窗边等等吧: a PITY, so wait by the window.'), said: V('Đúng: bên cửa sổ! Mẩu tiếp theo.', 'Right: by the window! Next note.') },
  { need: 'friend', key: 'rv_s96_to_friend', words: ['困难'], meant: V('遇到困难，就去找朋友帮忙: gặp KHÓ KHĂN thì tìm bạn.', '遇到困难，就去找朋友帮忙: with a DIFFICULTY, go to a friend.'), said: V('Đúng: tìm bạn bè! Còn hai mẩu.', 'Right: to a friend! Two notes left.') },
  { need: 'bed', key: 'rv_s96_to_bed', words: ['好好'], meant: V('你累了，今天好好睡觉吧: mệt rồi, ngủ CHO NGON.', '你累了，今天好好睡觉吧: tired, so sleep WELL.'), said: V('Đúng: đi ngủ thôi! Mẩu cuối.', 'Right: off to bed! The last note.') },
  { need: 'mic', key: 'rv_s96_to_mic', words: ['自信'], meant: V('你说话很自信，来广播吧: nói TỰ TIN, tới phát thanh.', '你说话很自信，来广播吧: so SELF-CONFIDENT, come and broadcast.'), said: V('', '') },
];

/** The child's second draft, with a word gone from each line. */
const DRAFT: Scene[] = [
  { strip: jar('stage'), start: '她说话非常□。', want: '自信', signs: ['自信', '困难', '可惜'], line: 'rv_s96_stage', words: ['自信'], about: V('Đứng trước micrô mà mỉm cười.', 'A smile at the microphone.'), said: V('Đúng: 自信 là tin ở mình. Dòng tiếp theo.', 'Right: 自信 is trust in oneself. Next line.'),
    oops: { 困难: [jar('stuck'), V('Nói năng khó nhọc thì đã nhăn mặt. Đây đang cười, TỰ TIN: 自信!', 'If speaking were hard, there would be a frown. This is a smile, SELF-CONFIDENT: 自信!')], 可惜: [jar('missed'), V('可惜 là đáng tiếc. Ở đây đâu có gì tiếc, TỰ TIN: 自信!', '可惜 is a pity. There is nothing to regret here, SELF-CONFIDENT: 自信!')] } },
  { strip: jar('face'), start: '必须□这个问题。', want: '面对', signs: ['好好', '面对', '自信'], line: 'rv_s96_face', words: ['面对'], about: V('Dấu hỏi to đứng chắn trước mặt.', 'A big question mark stands in the way.'), said: V('Đúng: không quay lưng, 面对 nó. Dòng cuối.', 'Right: no turning away, 面对 it. Last line.'),
    oops: { 好好: [jar('rest'), V('好好 phải đi kèm một việc, như 好好休息. ĐỐI MẶT: 面对!', '好好 needs something to do, as in 好好休息. To FACE it: 面对!')], 自信: [jar('stage'), V('自信 là tính cách, không làm gì được vấn đề. ĐỐI MẶT: 面对!', '自信 is what somebody is, and does nothing to a problem. To FACE it: 面对!')] } },
  { strip: jar('missed'), start: '没看到，真□。', want: '可惜', signs: ['面对', '好好', '可惜'], line: 'rv_s96_missed', words: ['可惜'], about: V('Tới nơi thì cửa rạp đã đóng.', 'The cinema was already shut.'), said: V('', ''),
    oops: { 面对: [jar('face'), V('面对 là một việc. Sau 真 là điều mình thấy: TIẾC, 可惜!', '面对 is something one does. After 真 comes how it is: a PITY, 可惜!')], 好好: [jar('rest'), V('好好 đứng trước một việc. Lỡ phim thì TIẾC: 可惜!', '好好 goes before something to do. To miss a film is a PITY: 可惜!')] } },
];

const THREE: Record<string, Step> = {
  rv_s96c_intro: home(halves(tell({
    who: 'villager', name: () => V('Tờ nháp của đứa trẻ', 'The child’s draft'), line: () => 'rv_s96_draft', next: 'rv_s96c_teach1', watch: ROOM,
    enter: () => { fresh(); see('draft', -2.6, -3, .95); dean(.2, -2.6, { r: -.2 }); see('machine', 2.6, -3, .95); place(4.9, .7); },
    text: () => V('Đứa trẻ viết dở, vì máy cứ hỏng hoài.', 'The child never finished it. The machine kept failing.'),
  }))),
  rv_s96c_teach1: home(teach({
    who: 'sandy', next: 'rv_s96c_signs',
    list: [
      { ch: '自', word: '自信', say: V('自: chính mình, xưa vẽ cái mũi. 自 + 信 tin: TỰ TIN!', '自: oneself, once a picture of a nose. 自 + 信, to trust: SELF-CONFIDENT!'), does: alone('stage') },
      { ch: '笨', word: '笨', only: PARTS.笨, say: V('竹 cây tre ở trên có sẵn. Viết 本 bên dưới: 笨, NGỐC, chậm hiểu!', '竹, bamboo, is on top. Write 本 under it: 笨, STUPID, slow!'), does: alone('slow') },
      { ch: '对', word: '面对', only: PARTS.对, say: V('又 có sẵn. Viết 寸 bên phải: 对, hướng vào. 面 khuôn mặt + 对: ĐỐI MẶT!', '又 is there. Write 寸 on the right: 对, towards. 面, the face, + 对: to FACE!'), does: alone('face') },
    ],
    after: V('笨 là chữ buồn. Học chậm không phải là 笨.', '笨 is a sad word. To learn slowly is not to be 笨.'),
  })),
  rv_s96c_signs: home(impostor({
    who: 'sandy', words: ['自信', '笨', '面对', '警察', '停止', '勇敢'], next: 'rv_s96c_hear1',
    say: V('Nhãn trên hộp băng bị lẫn, mỗi lượt một nhãn sai. Cái nào?', 'The labels on the tape boxes are muddled, one of them wrong each time. Which one?'),
    after: V('Hộp băng gọn rồi. Giờ nghe tiếp!', 'The boxes are tidy. Now listen on!'),
    rounds: [
      { said: V('Đúng! Đứng trước vấn đề là 面对. Thêm lượt nữa.', 'Right! To stand before a problem: 面对. Once more.'), stands: [
        good('自信', 'stage', 'Mỉm cười dưới ánh đèn: 自信 đúng rồi.', 'A smile in the spotlight: 自信 is right.'), good('笨', 'slow', '不笨, chỉ chậm như ốc sên: nhãn đúng rồi.', '不笨, only slow like a snail: the label is right.'), bad('警察', 'face', '面对')] },
      { said: V('Đúng! Tươi cười trước micrô là 自信. Lượt cuối.', 'Right! A smile at the microphone: 自信. Last one.'), stands: [
        bad('停止', 'stage', '自信'), good('面对', 'face', 'Đứng trước dấu hỏi: 面对 đúng rồi.', 'Before the question mark: 面对 is right.'), good('笨', 'slow', 'Câu của hình này là 他不笨: nhãn đúng rồi.', 'This picture goes with 他不笨: the label is right.')] },
      { said: V('', ''), stands: [
        good('面对', 'face', 'Hai người không quay lưng: 面对 đúng rồi.', 'Neither turns away: 面对 is right.'), bad('勇敢', 'slow', '笨'), good('自信', 'stage', 'Đứng thẳng dưới ánh đèn: 自信 đúng rồi.', 'Standing tall in the light: 自信 is right.')] },
    ],
  })),
  rv_s96c_hear1: home(heard(TAPE, hearFour({
    row: FOUR_C, calls: CALLS_C, next: 'rv_s96c_ink1', name: () => TAPE, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Một giọng nói trong hộp băng. Nghe rồi tới đúng hình!', 'A voice in the tape box. Listen, and go to the right picture!'),
    after: V('他不笨: nghe rõ chữ 不 nhé!', '他不笨: mind the 不!'),
  }))),
  rv_s96c_ink1: home(mend({
    who: 'tripitaka', words: ['自信', '笨', '面对'], trace: true, hide: true, next: 'rv_s96c_teach2',
    get only() { return { 笨: PARTS.笨, 对: PARTS.对 }; },
    holes: [
      { hz: '自信', at: 0, caption: V('tự tin', 'self-confident'), line: '自信' },
      { hz: '笨', at: 0, caption: V('ngốc, chậm hiểu', 'stupid, slow'), line: '笨' },
      { hz: '面对', at: 1, caption: V('đối mặt', 'to face'), line: '面对' },
    ],
    say: i => [V('Nước mắt làm nhòe tờ nháp! “TỰ TIN”: chữ đầu, 自.', 'Tears have smudged the draft! “SELF-CONFIDENT”: the first character, 自.'), V('“NGỐC”: 笨.', '“STUPID”: 笨.'), V('“ĐỐI MẶT”: chữ cuối, 对.', '“TO FACE”: the last character, 对.')][i],
    after: V('Tờ nháp đọc được rồi. Mặt sau còn chữ!', 'The draft can be read. There is more on the back!'),
  })),
  rv_s96c_teach2: home(teach({
    who: 'tripitaka', next: 'rv_s96c_read',
    list: [
      { ch: '难', word: '困难', only: PARTS.难, say: V('又 có sẵn. Viết 隹 con chim bên phải: 难, khó. 困 mắc kẹt + 难: KHÓ KHĂN!', '又 is there. Write 隹, a bird, on the right: 难, hard. 困, stuck, + 难: a DIFFICULTY!'), does: alone('stuck') },
      { ch: '好', word: '好好', say: V('好 tốt, nói hai lần: 好好, làm CHO THẬT TỐT!', '好, good, said twice: 好好, to do it PROPERLY!'), does: alone('rest') },
      { ch: '惜', word: '可惜', only: PARTS.惜, say: V('忄 trái tim có sẵn. Viết 昔 ngày xưa bên phải: 惜, tiếc. 可惜: ĐÁNG TIẾC!', '忄, the heart, is there. Write 昔, the past, on the right: 惜, to regret. 可惜: WHAT A PITY!'), does: alone('missed') },
    ],
    after: V('Gặp 困难 thì 好好 nghỉ, mai thử lại. Bỏ cuộc mới 可惜.', 'With a 困难, rest 好好 and try tomorrow. To give up would be 可惜.'),
  })),
  rv_s96c_read: home(readTo({
    who: 'sandy', name: V('Mặt sau tờ nháp', 'The back of the draft'), label: GO, button: HERE, words: ['困难', '好好', '可惜'], row: TRY, next: 'rv_s96c_hear2',
    say: V('Mặt sau có ba dòng. Đọc từng dòng: nó nói về hình nào?', 'The back has three lines. Read each one: which picture is it about?'),
    after: V('Dòng nào hình nấy!', 'Every line has its picture!'),
    notices: [
      { line: 'rv_s96_stuck', words: ['困难'], need: 'stuck', meant: LINE_C.stuck, said: V('Đúng: tảng đá to! Dòng tiếp theo.', 'Right: the big rock! Next line.') },
      { line: 'rv_s96_missed', words: ['可惜'], need: 'missed', meant: LINE_C.missed, said: V('Đúng: lỡ mất phim! Còn một dòng.', 'Right: the film was missed! One left.') },
      { line: 'rv_s96_rest', words: ['好好'], need: 'rest', meant: LINE_C.rest, said: V('', '') },
    ],
  })),
  rv_s96c_hear2: home(heard(DEAN, hearFour({
    row: TRY, calls: TRY_CALLS, next: 'rv_s96c_say', name: () => DEAN, stand: () => {}, label: FIND, button: THIS, next1: MORE,
    say: V('Viện trưởng đọc ba dòng ấy cho cả phòng. Nghe rồi tới đúng hình!', 'The director reads those three lines to the room. Listen, and go to the right picture!'),
    after: V('Nghe một lần là nhớ!', 'Heard once, and remembered!'),
  }))),
  rv_s96c_say: home(counted(() => { turnC = 0; }, errands(beside(askC), {
    who: 'wukong', words: ['别', '说', '笨', '我们', '一起', '面对', '困难', '你', '好好', '休息'], whole: true, next: 'rv_s96c_ink2',
    after: V('Ba câu ấm áp, đủ để thử lại lần nữa!', 'Three kind sentences, enough for one more try!'), rounds: ASKS_C,
  }))),
  rv_s96c_ink2: home(mend({
    who: 'tripitaka', words: ['困难', '好好', '可惜', '自信'], hide: true, next: 'rv_s96c_reply',
    get only() { return { 难: PARTS.难, 惜: PARTS.惜, 信: PARTS.信 }; },
    holes: [
      { hz: '困难', at: 1, caption: V('khó khăn', 'a difficulty'), line: '困难' },
      { hz: '好好', at: 0, caption: V('cho thật tốt', 'properly'), line: '好好' },
      { hz: '可惜', at: 1, caption: V('đáng tiếc', 'what a pity'), line: '可惜' },
      { hz: '自信', at: 1, caption: V('tự tin', 'self-confident'), line: '自信' },
    ],
    say: i => [V('Viết thư trả lời từ trí nhớ! “KHÓ KHĂN”: chữ cuối, 难.', 'Write the answer from memory! “A DIFFICULTY”: the last character, 难.'), V('“CHO THẬT TỐT”: 好, hai lần.', '“PROPERLY”: 好, twice.'), V('“ĐÁNG TIẾC”: chữ cuối, 惜.', '“WHAT A PITY”: the last character, 惜.'), V('“TỰ TIN”: chữ cuối, 信.', '“SELF-CONFIDENT”: the last character, 信.')][i],
    after: V('Thư xong rồi. Vậy năm ấy viện trưởng đã nói gì?', 'The letter is done. And what did the director say back then?'),
  })),
  rv_s96c_reply: home(chosen({
    label: V('Viện trưởng đã nói gì?', 'What did the director say?'), next: 'rv_s96c_places', line: 'rv_s96_reply', button: THIS,
    say: V('Đứa trẻ viết 我太笨了. Đây là câu trả lời năm ấy. Hình nào đúng?', 'The child wrote 我太笨了. This was the answer. Which picture fits it?'),
    after: V('Không mắng, không làm thay: chỉ là thử lại cùng nhau!', 'No scolding, and nobody else did it: they just tried again together!'),
    boards: [
      { k: 'throw', what: 'replythrow', no: V('Vứt cái máy đi thì hết thử. Viện trưởng nói 明天再试一次: mai thử lại!', 'With the machine in the bin there is no trying. The director says 明天再试一次: try again tomorrow!') },
      { k: 'again', what: 'replyagain', then: 'rv_s96_again' },
      { k: 'other', what: 'replyother', no: V('Ở đây người khác làm thay đứa trẻ. Viện trưởng nói 我们: chúng ta cùng thử!', 'Here somebody else does it. The director says 我们: we, the two of us!') },
    ],
  })),
  rv_s96c_places: home(heard(DEAN, filling(PLACES, NOTES, {
    label: V('Nghe rồi tới đúng chỗ', 'Listen and find the place'), words: ['可惜', '困难', '好好', '自信'], next: 'rv_s96c_draft', button: V('Tới đây', 'Go here'), slip: jar('tangle'),
    say: V('Viện trưởng từng dặn đứa trẻ bốn điều. Mỗi lời dặn đưa bạn ấy tới đâu?', 'The director once gave the child four pieces of advice. Where does each one lead?'),
    oops: V('Băng rối, viện trưởng dặn lại.', 'The tape tangles, and the director says it again.'), after: V('Bốn lời dặn, bốn chỗ!', 'Four pieces of advice, four places!'),
  })), true),
  rv_s96c_draft: home(finishing(DRAFT, {
    who: 'sandy', name: () => V('Bản nháp thứ hai', 'The second draft'), label: HOLE, words: ['自信', '面对', '可惜'], next: 'rv_s96c_label', ask: CHOOSE, size: .95, from: .45,
    after: V('Bản thứ hai không còn chữ 笨 nào!', 'There is no 笨 in the second draft!'),
  })),
  rv_s96c_label: home(chosen({
    label: V('Dán nhãn nào?', 'Which label?'), next: 'rv_s96c_pig', line: 'rv_s96_label', button: V('Dán nhãn này', 'Use this label'),
    say: V('Trên máy còn dán chữ 笨. Nhãn nào nói đúng khó khăn thật sự của nó?', 'The machine still wears a label with 笨. Which label tells what is really difficult?'),
    after: V('Gỡ nhãn mắng, dán nhãn giúp. Ai đọc cũng biết phải sửa gì!', 'The insult is off, and a useful label is on. Now anyone can see what to mend!'),
    boards: [
      { k: 'low', what: 'labellow', then: 'rv_s96_labelled' },
      { k: 'stupid', what: 'labelstupid', no: V('Nhãn này chỉ mắng cái máy. Viện trưởng nói 机器不笨: cái máy không ngốc!', 'This label only insults it. The director says 机器不笨: the machine is not stupid!') },
      { k: 'heavy', what: 'labelheavy', no: V('Nhãn này nói máy nặng quá. Viện trưởng nói 声音太小: tiếng quá nhỏ!', 'This label says it is too heavy. The director says 声音太小: the sound is too low!') },
    ],
  })),
  rv_s96c_pig: home(readable(lies({
    words: ['自信', '笨', '好好', '可惜'], next: 'rv_s96c_film',
    say: V('Bát Giới đọc nhãn hộp băng. Khớp thì tới 对, không khớp thì tới 不对!', 'Pigsy reads the labels of the tape boxes. If it fits, walk to 对. If not, to 不对!'),
    after: V('Bát Giới dán lên bụng mình tấm nhãn: 声音太大.', 'Pigsy puts a label on his own stomach: 声音太大, too loud.'),
    rounds: [
      claim('rest', true, '好好', 'rest', 'Cuối tuần, một giấc ngủ trên sofa: 好好休息 nói đúng!', 'The weekend and a nap: 好好休息 is true!'),
      claim('stage', false, '自信', 'stuck', 'Đây là người đẩy tảng đá, đâu có sân khấu nào!', 'That one pushes a rock, and there is no stage!'),
      claim('slow', true, '笨', 'slow', 'Chậm như ốc sên mà vẫn học: 他不笨 nói đúng!', 'Slow as a snail, and still learning: 他不笨 is true!'),
      claim('missed', false, '可惜', 'face', 'Đây là dấu hỏi khổng lồ, đâu phải rạp phim!', 'That is a giant question mark, and no cinema!'),
    ],
  }))),
  rv_s96c_film: home(halves(tell({
    who: 'villager', name: () => DEAN, line: () => 'rv_s96_first', next: 'rv_s96c_end', watch: ROOM,
    enter: () => { fresh(); see('children', -2.4, -2.9, 1); dean(.5, -2.6, { r: -.3 }); see('radio', 2.8, -3, .9); place(5.1, .8); },
    text: () => V('Gửi tới những đứa trẻ xa nhà.', 'It went to children away from home.'),
  }))),
  rv_s96c_end: home({
    who: 'wukong', read: true, apart: true, next: 'rv_s97a_intro', watch: () => ROOM, card: () => wonCard(JAR_C, g),
    buttons: () => [{ text: V('Chơi lại chặng này', 'Play this stage again'), key: 'N', press: () => to('rv_s96a_intro') }],
    enter: () => { see('request', -2.5, -2.9, 1); dean(.3, -2.6, { r: .1, mood: 'cheer' }); see('jar', 2.8, -3, .9); place(5, .7); tomorrow(...JAR_C); sfx.win(); later(.6, () => say(lineOf('rv_s96_wrong'))); },
    say: V('有人以为，听见雨声就是收到信: có người đã tính tiếng mưa là “đã nhận”. Ai đã sửa cái máy? Chơi lại chặng này, hay nghỉ ở đây?', '有人以为，听见雨声就是收到信: somebody made the sound of rain count as “delivered”. Who changed the machine? Play this stage again, or rest here?'),
  }),
};

for (const [steps, from] of [[ONE, 'rv_s96a_intro'], [TWO, 'rv_s96b_intro'], [THREE, 'rv_s96c_intro']] as const) onMeadow(steps, from, V('Lọ mưa', 'A jar of rain'));
