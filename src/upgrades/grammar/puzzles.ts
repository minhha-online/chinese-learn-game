// The three puzzles that can be played: 是, 在 and 有/没有 (docs/upgrades/learning.md, U03). Drafts until a native reader has seen them.
import type { Both, Intent, Pattern, Stage, Tile } from './evaluate';

const B = (vi: string, en: string): Both => ({ vi, en });
const T = (text: string, pinyin: string, vi: string, en: string, cls: Tile['class'], ...words: string[]): Tile => ({ text, pinyin, meaning: B(vi, en), class: cls, words });

export const TILES: Record<string, Tile> = Object.fromEntries([
  T('我', 'wǒ', 'tôi', 'I', 'who', 'hsk1_0221'), T('他', 'tā', 'anh ấy', 'he', 'who', 'hsk1_0200'), T('她', 'tā', 'cô ấy', 'she', 'who', 'hsk1_0202'),
  T('老师', 'lǎoshī', 'giáo viên', 'teacher', 'who', 'hsk1_0107'), T('学生', 'xuéshēng', 'học sinh', 'student', 'who', 'hsk1_0249'), T('医生', 'yīshēng', 'bác sĩ', 'doctor', 'who', 'hsk1_0258'),
  T('妈妈', 'māma', 'mẹ', 'mum', 'who', 'hsk1_0117'),
  T('书', 'shū', 'sách', 'book', 'thing', 'hsk1_0190'), T('苹果', 'píngguǒ', 'quả táo', 'apple', 'thing', 'hsk1_0159'), T('水', 'shuǐ', 'nước', 'water', 'thing', 'hsk1_0193'), T('钱', 'qián', 'tiền', 'money', 'thing', 'hsk1_0162'),
  T('书包里', 'shūbāo lǐ', 'trong cặp sách', 'in the schoolbag', 'place', 'hsk2_0133', 'hsk1_0110'), T('桌子上', 'zhuōzi shàng', 'trên bàn', 'on the table', 'place', 'hsk1_0295', 'hsk1_0174'),
  T('学校', 'xuéxiào', 'trường học', 'school', 'place', 'hsk1_0251'), T('医院', 'yīyuàn', 'bệnh viện', 'hospital', 'place', 'hsk1_0261'),
  T('是', 'shì', 'là', 'am, is', 'word', 'hsk1_0186'), T('不', 'bù', 'không', 'not', 'word', 'hsk1_0013'), T('有', 'yǒu', 'có', 'have, there is', 'word', 'hsk1_0263'),
  T('没有', 'méiyǒu', 'không có', 'have not, there is no', 'word', 'hsk1_0123'), T('在', 'zài', 'ở', 'at, in', 'word', 'hsk1_0271'), T('再', 'zài', 'lại, nữa', 'again', 'word', 'hsk1_0270'),
].map(t => [t.text, t]));

const who = { role: 'subject', of: ['who'] } as const, as = { role: 'identity', of: ['who'] } as const;
const owner = { role: 'owner', of: ['who', 'place'] } as const, thing = { role: 'thing', of: ['thing'] } as const;
const figure = { role: 'figure', of: ['who', 'thing'] } as const, place = { role: 'place', of: ['place'] } as const;

export const PATTERNS: Record<'shi' | 'you' | 'zai', Pattern> = {
  shi: { id: 'fixture.identity', contrasts: ['有', '在'], templates: [
    { slots: [who, { lit: '是' }, as], negated: false, tested: true }, { slots: [who, { lit: '不' }, { lit: '是' }, as], negated: true, tested: true },
  ] },
  you: { id: 'fixture.existence', contrasts: ['是', '在'], templates: [
    { slots: [owner, { lit: '有' }, thing], negated: false, tested: true }, { slots: [owner, { lit: '没有' }, thing], negated: true, tested: true },
  ] },
  zai: { id: 'fixture.location', contrasts: ['再', '是'], templates: [
    { slots: [figure, { lit: '在' }, place], negated: false, tested: true }, { slots: [figure, { lit: '不' }, { lit: '在' }, place], negated: true, tested: true },
    // The same fact told from the place: natural, but it is 有 that is used.
    { slots: [place, { lit: '有' }, { role: 'figure', of: ['thing'] }], negated: false, tested: false },
  ] },
};

export interface Prompt {
  id: string;
  stage: Stage;
  situation: Both;
  intent: Intent;
  /** The tiles on the table. Some are never needed. */
  offered: readonly string[];
  /** Shown from the start in a guided prompt, and on asking in the others. */
  hint: Both;
}
export interface Puzzle { id: keyof typeof PATTERNS; action: 'identify' | 'pack' | 'deliver'; title: Both; explain: Both; prompts: readonly Prompt[] }

const P = (id: string, stage: Stage, vi: string, en: string, roles: Record<string, string>, negated: boolean, offered: string, hint: Both): Prompt =>
  ({ id, stage, situation: B(vi, en), intent: { roles, negated }, offered: offered.split(' '), hint });

export const PUZZLES: readonly Puzzle[] = [
  {
    id: 'shi', action: 'identify', title: B('Người này là ai?', 'Who is this?'),
    explain: B('“A 是 B” nói A là B. Phủ định thì thêm 不 trước 是.', '“A 是 B” says that A is B. To deny it, put 不 before 是.'),
    prompts: [
      P('shi.intro', 'intro', 'Một em bé đeo cặp sách tự giới thiệu: “Em là học sinh.”', 'A child with a schoolbag introduces themselves: “I am a student.”', { subject: '我', identity: '学生' }, false, '我 是 学生', B('Ai đứng trước, là gì đứng sau.', 'Who comes first, what they are comes after.')),
      P('shi.guided', 'guided', 'Anh ấy cầm phấn và đứng trước lớp. Anh ấy là ai?', 'He holds chalk and stands in front of a class. Who is he?', { subject: '他', identity: '老师' }, false, '他 是 老师 有', B('Đặt người trước, rồi 是, rồi nghề.', 'Put the person first, then 是, then the job.')),
      P('shi.independent', 'independent', 'Cô ấy mặc áo trắng và đang khám bệnh. Cô ấy là ai?', 'She wears a white coat and is examining a patient. Who is she?', { subject: '她', identity: '医生' }, false, '是 她 医生 有 老师', B('Người nào, rồi là gì.', 'The person, then what they are.')),
      P('shi.transfer', 'transfer', 'Anh ấy ngồi ở bàn học sinh, không mặc áo trắng. Bạn nói anh ấy không phải bác sĩ.', 'He sits at a pupil’s desk and wears no white coat. Say that he is not a doctor.', { subject: '他', identity: '医生' }, true, '医生 他 是 不 学生', B('Chữ phủ định đứng ngay trước 是.', 'The word of denial goes right before 是.')),
    ],
  },
  {
    id: 'you', action: 'pack', title: B('Trong cặp có gì?', 'What is in the bag?'),
    explain: B('“Nơi hoặc người + 有 + vật” nói là có; 没有 nói là không có.', '“Place or person + 有 + thing” says it is there; 没有 says it is not.'),
    prompts: [
      P('you.intro', 'intro', 'Bạn mở cặp ra: có một quyển sách.', 'You open the bag: there is a book.', { owner: '书包里', thing: '书' }, false, '书包里 有 书', B('Nơi đứng trước, vật đứng sau.', 'The place comes first, the thing after.')),
      P('you.guided', 'guided', 'Danh sách đồ có táo, và táo đã nằm trong cặp. Báo lại.', 'The list has an apple, and it is in the bag. Report it.', { owner: '书包里', thing: '苹果' }, false, '书包里 有 苹果 是', B('Nơi, rồi 有, rồi vật.', 'The place, then 有, then the thing.')),
      P('you.independent', 'independent', 'Bạn tìm khắp cặp mà không thấy chai nước. Báo lại.', 'You search the whole bag and find no water. Report it.', { owner: '书包里', thing: '水' }, true, '水 有 书包里 没有 苹果', B('Nói là không có.', 'Say that it is not there.')),
      P('you.transfer', 'transfer', 'Người bán đòi tiền, bạn lộn túi ra: không có đồng nào.', 'The seller asks for money and you turn out your pockets: there is none.', { owner: '我', thing: '钱' }, true, '钱 我 没有 有 书', B('Lần này người đứng đầu câu.', 'This time a person comes first.')),
    ],
  },
  {
    id: 'zai', action: 'deliver', title: B('Giao đến đâu?', 'Where does it go?'),
    explain: B('“Người hoặc vật + 在 + nơi” nói ai hay cái gì ở đâu. 再 đọc giống 在 nhưng nghĩa là “lại”.', '“Person or thing + 在 + place” says where it is. 再 sounds like 在 but means “again”.'),
    prompts: [
      P('zai.intro', 'intro', 'Người giao hàng chỉ: quyển sách đang ở trên bàn.', 'The courier points: the book is on the table.', { figure: '书', place: '桌子上' }, false, '书 在 桌子上', B('Vật đứng trước, nơi đứng sau.', 'The thing comes first, the place after.')),
      P('zai.guided', 'guided', 'Gói hàng là của thầy giáo, thầy đang ở trường. Nói cho người giao hàng.', 'The parcel is for the teacher, who is at school. Tell the courier.', { figure: '老师', place: '学校' }, false, '老师 在 再 学校', B('Người, rồi 在, rồi nơi.', 'The person, then 在, then the place.')),
      P('zai.independent', 'independent', 'Người giao hàng hỏi quả táo ở đâu. Nó nằm trong cặp sách.', 'The courier asks where the apple is. It is in the schoolbag.', { figure: '苹果', place: '书包里' }, false, '书包里 苹果 在 再 有', B('Hỏi về nơi chốn.', 'The question is about a place.')),
      P('zai.transfer', 'transfer', 'Có thư cho mẹ bạn, mẹ đang ở bệnh viện.', 'There is a letter for your mum, who is at the hospital.', { figure: '妈妈', place: '医院' }, false, '在 医院 妈妈 再 学校', B('Mẹ ở đâu?', 'Where is mum?')),
    ],
  },
];
/** Every word a puzzle needs. */
export const needsOf = (p: Puzzle, prompt: Prompt): string[] => [...new Set([...Object.values(prompt.intent.roles), ...prompt.offered].flatMap(t => TILES[t].words))];
