// Short explanations written for the game (docs/upgrades/delivery.md, U12). A nudge points the eye or ear before an answer and
// holds none of it; the contrast comes after. All are drafts: no native speaker or Vietnamese reader has reviewed them.

export interface Both { vi: string; en: string }
export type Group = 'meaning' | 'shape' | 'tone' | 'role';
export interface Example { id: string; zh: string; text: Both; words: readonly string[] }
export interface Concept {
  key: string;
  group: Group;
  nudge: Both;
  short: Both;
  long: Both;
  examples: readonly Example[];
  /** What the nudge must not contain, in any of its languages: it would give the answer. */
  hides: readonly string[];
}

const V = (vi: string, en: string): Both => ({ vi, en });
const E = (id: string, zh: string, vi: string, en: string, words: string): Example => ({ id, zh, text: V(vi, en), words: words.split(' ') });

export const CONCEPTS: readonly Concept[] = [
  { key: 'mai', group: 'meaning', nudge: V('Ai là người nhận táo?', 'Who receives the apples?'),
    short: V('买 mǎi là mua, 卖 mài là bán.', '买 mǎi is to buy, 卖 mài is to sell.'),
    long: V('Người 买 (mǎi, mua) nhận đồ và trả tiền. Người 卖 (mài, bán) đưa đồ và nhận tiền. Hai tiếng khác thanh: mǎi xuống rồi lên, mài đi xuống.', 'Whoever 买 (mǎi, buys) gets the thing and pays. Whoever 卖 (mài, sells) hands it over and is paid. The tones differ: mǎi dips, mài falls.'),
    examples: [E('mai.apples', '我想买苹果。', 'Tôi muốn mua táo.', 'I want to buy apples.', 'hsk1_0221 hsk1_0229 hsk1_0116 hsk1_0159')], hides: ['买', '卖', 'mǎi', 'mài', 'mua', 'bán', 'buy', 'sell'] },
  { key: 'he_ke', group: 'meaning', nudge: V('Câu này nói một việc làm, hay một cảm giác?', 'Is this about doing something, or about how someone feels?'),
    short: V('喝 hē là uống, 渴 kě là khát.', '喝 hē is to drink, 渴 kě is thirsty.'),
    long: V('喝 (hē, uống) là việc làm. 渴 (kě, khát) là cảm giác trong người. Khát thì uống.', '喝 (hē, drink) is something you do. 渴 (kě, thirsty) is something you feel. When thirsty, you drink.'),
    examples: [E('he_ke.water', '我想喝水。', 'Tôi muốn uống nước.', 'I want to drink water.', 'hsk1_0221 hsk1_0229 hsk1_0078 hsk1_0193')], hides: ['喝', '渴', 'hē', 'kě', 'uống', 'khát', 'drink', 'thirst'] },
  { key: 'zai', group: 'meaning', nudge: V('Câu này nói về nơi chốn, hay về số lần?', 'Is the sentence about a place, or about how many times?'),
    short: V('在 chỉ nơi chốn, 再 là thêm lần nữa. Cả hai đọc zài.', '在 marks a place, 再 means once more. Both are read zài.'),
    long: V('在 (zài) nói ai hay vật ở đâu, như 我在家 (tôi ở nhà). 再 (zài) nói làm thêm lần nữa, như 请再说 (xin nói lại). Nghe giống nhau, chỉ câu mới cho biết là chữ nào.', '在 (zài) says where someone or something is, as in 我在家 (I am at home). 再 (zài) says something happens once more, as in 请再说 (please say it again). They sound alike; only the sentence tells them apart.'),
    examples: [E('zai.home', '我在家。', 'Tôi ở nhà.', 'I am at home.', 'hsk1_0221 hsk1_0271 hsk1_0085'), E('zai.again', '请再说。', 'Xin nói lại.', 'Please say it again.', 'hsk1_0165 hsk1_0270 hsk1_0196')], hides: ['在', '再', 'zài', 'nữa', 'again'] },
  { key: 'lai_qu', group: 'meaning', nudge: V('Chuyển động hướng về phía người nói, hay rời ra?', 'Is the movement towards the speaker, or away from them?'),
    short: V('来 lái là lại đây, 去 qù là đi tới chỗ khác.', '来 lái is coming here, 去 qù is going there.'),
    long: V('来 (lái) là chuyển động về phía người đang nói. 去 (qù) là chuyển động ra khỏi chỗ người nói, đến nơi khác.', '来 (lái) moves towards the person speaking. 去 (qù) moves away from them, to somewhere else.'),
    examples: [E('lai_qu.teacher', '我去看老师。', 'Tôi đi thăm thầy cô.', 'I am going to see the teacher.', 'hsk1_0221 hsk1_0167 hsk1_0099 hsk1_0107')], hides: ['来', '去', 'lái', 'qù', 'đến', 'come', 'going'] },
  { key: 'qing', group: 'shape', nudge: V('Nhìn kỹ phần bên trái của chữ.', 'Look closely at the left part of the character.'),
    short: V('请 (bên trái 讠) là mời, xin; 清 (bên trái 氵) là trong.', '请 (讠 on the left) is please or invite; 清 (氵 on the left) is clear.'),
    long: V('请 (qǐng) có 讠, hình lời nói. 清 (qīng) có 氵, hình nước. Phần bên phải giống nhau và gợi âm đọc. Ở hai chữ này phần trái gợi nghĩa, nhưng không phải chữ nào cũng rõ như vậy.', '请 (qǐng) has 讠, for speech. 清 (qīng) has 氵, for water. The right part is shared and hints at the sound. In these two the left part hints at the meaning, though not every character is this clear.'),
    examples: [E('qing.tea', '请喝茶。', 'Mời uống trà.', 'Please have some tea.', 'hsk1_0165 hsk1_0078 hsk1_0017')], hides: ['请', '清', 'qǐng', 'qīng', 'mời', 'please', 'clear', '讠', '氵'] },
  { key: 'ren_ru', group: 'shape', nudge: V('Xem nét nào nhô lên trên ở chỗ hai nét gặp nhau.', 'See which stroke sticks out on top where the two meet.'),
    short: V('人 rén là người, 入 rù là vào.', '人 rén is a person, 入 rù is to enter.'),
    long: V('Ở 人 (rén, người), nét trái bắt đầu từ trên và nét phải tựa vào. Ở 入 (rù, vào), nét phải là nét nhô lên che đầu nét trái.', 'In 人 (rén, person) the left stroke starts at the top and the right one leans on it. In 入 (rù, enter) it is the right stroke that reaches over the top.'),
    examples: [E('ren_ru.good', '他是好人。', 'Anh ấy là người tốt.', 'He is a good person.', 'hsk1_0200 hsk1_0186 hsk1_0072 hsk1_0170')], hides: ['人', '入', 'rén', 'rù', 'người', 'person', 'enter'] },
  { key: 'da_tai', group: 'shape', nudge: V('Đếm nét xem có thêm gì không.', 'Count the strokes: is there anything extra?'),
    short: V('大 dà là to; 太 tài là quá, có thêm một chấm.', '大 dà is big; 太 tài is too, with one more dot.'),
    long: V('大 (dà) nghĩa là to, lớn. 太 (tài) thêm một chấm ở dưới, nghĩa là quá: 太大了 là to quá.', '大 (dà) means big. 太 (tài) adds a dot below and means too: 太大了 is too big.'),
    examples: [E('da_tai.hot', '水太热了。', 'Nước nóng quá.', 'The water is too hot.', 'hsk1_0193 hsk1_0203 hsk1_0169 hsk1_0108')], hides: ['大', '太', 'dà', 'tài', 'quá', 'big', 'too'] },
  { key: 'tang', group: 'tone', nudge: V('Nghe xem giọng đi ngang hay đi lên.', 'Listen: does the voice stay level or rise?'),
    short: V('汤 tāng là canh, 糖 táng là đường.', '汤 tāng is soup, 糖 táng is sugar.'),
    long: V('汤 (tāng, canh) đọc thanh một: cao và ngang. 糖 (táng, đường, kẹo) đọc thanh hai: đi lên, gần như dấu sắc.', '汤 (tāng, soup) has the first tone: high and level. 糖 (táng, sugar or candy) has the second: rising, like a question.'),
    examples: [E('tang.soup', '我想喝汤。', 'Tôi muốn ăn canh.', 'I want to have some soup.', 'hsk1_0221 hsk1_0229 hsk1_0078 hsk4_0719')], hides: ['汤', '糖', 'tāng', 'táng', 'canh', 'soup', 'sugar'] },
  { key: 'yanjing', group: 'tone', nudge: V('Nghe kỹ tiếng cuối cùng.', 'Listen closely to the last syllable.'),
    short: V('眼睛 yǎnjing là mắt, 眼镜 yǎnjìng là kính.', '眼睛 yǎnjing is eyes, 眼镜 yǎnjìng is glasses.'),
    long: V('Trong 眼睛 (yǎnjing, mắt), tiếng sau đọc nhẹ và ngắn. Trong 眼镜 (yǎnjìng, kính), tiếng sau đọc rõ, đi xuống.', 'In 眼睛 (yǎnjing, eyes) the second syllable is light and short. In 眼镜 (yǎnjìng, glasses) it is full and falling.'),
    examples: [], hides: ['眼', 'yǎn', 'mắt', 'kính', 'eye', 'glasses'] },
  { key: 'hao', group: 'tone', nudge: V('Chữ này có hơn một cách đọc: câu đang muốn nói gì?', 'This character has more than one reading: what is the sentence saying?'),
    short: V('好 hǎo là tốt; đọc hào là ham thích.', '好 hǎo is good; read hào it means fond of.'),
    long: V('Thường gặp nhất là 好 hǎo (tốt, khỏe). Khi đọc hào, nghĩa là ham thích, như 好学 hàoxué (ham học).', 'Most often it is 好 hǎo (good, well). Read hào it means to be fond of, as in 好学 hàoxué (eager to learn).'),
    examples: [E('hao.study', '他很好学。', 'Anh ấy rất ham học.', 'He is very eager to learn.', 'hsk1_0200 hsk1_0079 hsk5_0465 hsk1_0247')], hides: ['好', 'hǎo', 'hào', 'tốt', 'ham', 'good', 'fond'] },
  { key: 'shi', group: 'role', nudge: V('Bạn đang nói ai đó làm nghề gì: cần từ nối nào?', 'You are telling what someone does for a living: which linking word goes there?'),
    short: V('是 shì nối một người với người ấy là gì.', '是 shì joins someone to what they are.'),
    long: V('是 (shì) nối hai danh từ: 我是学生 (tôi là học sinh). Trước tính từ thường không dùng 是 mà dùng 很: 我很高 (tôi cao).', '是 (shì) joins two nouns: 我是学生 (I am a student). Before a describing word Chinese usually takes 很, not 是: 我很高 (I am tall).'),
    examples: [E('shi.teacher', '他是老师。', 'Anh ấy là giáo viên.', 'He is a teacher.', 'hsk1_0200 hsk1_0186 hsk1_0107')], hides: ['是', 'shì', ' là ', ' is '] },
  { key: 'ma', group: 'role', nudge: V('Người nói đang kể hay đang hỏi?', 'Is the speaker telling or asking?'),
    short: V('吗 ở cuối câu biến câu kể thành câu hỏi.', '吗 at the end turns a statement into a question.'),
    long: V('Thêm 吗 (ma) vào cuối một câu kể là thành câu hỏi có hay không. Thứ tự các từ giữ nguyên: 你是学生 → 你是学生吗？', 'Put 吗 (ma) at the end of a statement and it becomes a yes-or-no question. The word order stays: 你是学生 → 你是学生吗？'),
    examples: [E('ma.student', '你是学生吗？', 'Bạn là học sinh phải không?', 'Are you a student?', 'hsk1_0146 hsk1_0186 hsk1_0249 hsk1_0114')], hides: ['吗', ' ma ', 'particle'] },
  { key: 'place_first', group: 'role', nudge: V('Trong câu tiếng Trung, nơi chốn đứng trước hay sau việc làm?', 'In a Chinese sentence, does the place come before or after the action?'),
    short: V('在 + nơi chốn đứng trước việc làm.', '在 + place comes before the action.'),
    long: V('Tiếng Việt nói “ăn cơm ở nhà”. Tiếng Trung thường nói nơi chốn trước: 我在家吃饭 (tôi ở nhà ăn cơm).', 'English says “eat at home”. Chinese usually puts the place first: 我在家吃饭 (I at home eat).'),
    examples: [E('place.eat', '我在家吃饭。', 'Tôi ăn cơm ở nhà.', 'I eat at home.', 'hsk1_0221 hsk1_0271 hsk1_0085 hsk1_0021 hsk1_0050')], hides: ['在', 'zài', 'trước việc làm', 'before the action.'] },
];

/** Said when there is no explanation to give. It says nothing about the question. */
export const GENERIC: Both = V('Cứ thử nhé. Sai cũng là một cách học.', 'Have a go. A miss is a way of learning too.');
