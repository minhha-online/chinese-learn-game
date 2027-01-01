// The drafts the three exercises are tried with. Sentences are examples of the word lists; every answer list needs the language review (U04).
import type { Answers } from './answer';

export interface Both { vi: string; en: string }
export type Form = 'listening' | 'reading' | 'usage';
export interface Choice { id: string; label: Both }
export interface Item {
  id: string;
  form: Form;
  /** The word the answer shows something about. */
  word: string;
  /** What is asked. */
  prompt: Both;
  /** listening: what is played. reading: what is shown. usage: the line to complete, ＿ for the gap; none for a whole reply. */
  zh?: string;
  /** listening: the name of its recording, in assets/audio/voice. */
  clip?: string;
  answers: Answers;
  /** The visible-choice version: recognition, or for usage a word bank. The first one is right. */
  choices: readonly Choice[];
  /** Shown on asking, and then the answer is no longer unaided. It names no answer. */
  help: Both;
  explain: Both;
}

const B = (vi: string, en: string): Both => ({ vi, en });
const C = (id: string, vi: string, en = vi): Choice => ({ id, label: B(vi, en) });

export const ITEMS: readonly Item[] = [
  {
    id: 'listen.water', form: 'listening', word: 'hsk1_0193', zh: '请给我一杯水。', clip: 'hsk1_0193_ex',
    prompt: B('Người nói xin thứ gì?', 'What is the speaker asking for?'),
    answers: { accepted: ['nước', 'một cốc nước', 'một ly nước', 'cốc nước', 'water', 'a glass of water', 'a cup of water'], rejected: ['trà', 'cà phê', 'sữa', 'tea', 'coffee', 'milk'] },
    choices: [C('water', 'nước', 'water'), C('tea', 'trà', 'tea'), C('coffee', 'cà phê', 'coffee')],
    help: B('Đó là một thứ để uống, đựng trong cốc.', 'It is something to drink, in a glass.'),
    explain: B('请给我一杯水: làm ơn cho tôi một cốc nước. 水 (shuǐ) là nước.', '请给我一杯水: please give me a glass of water. 水 (shuǐ) is water.'),
  },
  {
    id: 'listen.coffee', form: 'listening', word: 'hsk1_0252', zh: '我要一杯咖啡。', clip: 'hsk1_0252_ex',
    prompt: B('Người nói muốn gì?', 'What does the speaker want?'),
    answers: { accepted: ['cà phê', 'một cốc cà phê', 'một ly cà phê', 'coffee', 'a cup of coffee'], rejected: ['trà', 'nước', 'sữa', 'tea', 'water', 'milk'] },
    choices: [C('coffee', 'cà phê', 'coffee'), C('tea', 'trà', 'tea'), C('milk', 'sữa', 'milk')],
    help: B('Đó là một thứ để uống.', 'It is something to drink.'),
    explain: B('我要一杯咖啡: tôi muốn một cốc cà phê.', '我要一杯咖啡: I want a cup of coffee.'),
  },
  {
    id: 'read.father', form: 'reading', word: 'hsk1_0017', zh: '我爸爸喜欢喝茶。',
    prompt: B('Bố của người viết thích uống gì?', "What does the writer's father like to drink?"),
    answers: { accepted: ['trà', 'nước trà', 'chè', 'tea'], rejected: ['nước', 'cà phê', 'sữa', 'water', 'coffee', 'milk'] },
    choices: [C('tea', 'trà', 'tea'), C('coffee', 'cà phê', 'coffee'), C('water', 'nước', 'water')],
    help: B('Xem chữ đứng sau 喝.', 'Look at the character after 喝.'),
    explain: B('我爸爸喜欢喝茶: bố tôi thích uống trà. 茶 (chá) là trà.', '我爸爸喜欢喝茶: my dad likes drinking tea. 茶 (chá) is tea.'),
  },
  {
    id: 'read.shop', form: 'reading', word: 'hsk1_0115', zh: '这家店卖水果。',
    prompt: B('Cửa hàng này làm gì với trái cây: mua hay bán?', 'What does this shop do with fruit: buy it or sell it?'),
    answers: { accepted: ['bán', 'bán trái cây', 'sell', 'sells', 'sells it', 'selling'], rejected: ['mua', 'mua trái cây', 'buy', 'buys', 'buys it', 'buying'] },
    choices: [C('sell', 'bán', 'sells it'), C('buy', 'mua', 'buys it')],
    help: B('Xem chữ đứng sau 店.', 'Look at the character after 店.'),
    explain: B('卖 (mài) là bán, 买 (mǎi) là mua.', '卖 (mài) is to sell; 买 (mǎi) is to buy.'),
  },
  {
    id: 'use.drink', form: 'usage', word: 'hsk1_0078', zh: '我想＿水。',
    prompt: B('Bạn đang khát. Nói với bạn mình rằng bạn muốn làm gì với nước. Viết chữ còn thiếu.', 'You are thirsty. Tell your friend what you want to do with water. Write the missing word.'),
    answers: { accepted: ['喝'], rejected: ['渴', '吃', '看'] },
    choices: [C('drink', '喝'), C('thirsty', '渴'), C('eat', '吃')],
    help: B('Đó là việc bạn làm bằng miệng.', 'It is something you do with your mouth.'),
    explain: B('我想喝水: tôi muốn uống nước. 喝 là uống, 渴 là khát.', '我想喝水: I would like to drink water. 喝 is to drink, 渴 is thirsty.'),
  },
  {
    id: 'use.goodbye', form: 'usage', word: 'hsk1_0272',
    prompt: B('Tan học, bạn chào thầy giáo để về. Bạn nói gì bằng tiếng Trung?', 'School is over and you are leaving. What do you say to your teacher in Chinese?'),
    answers: { accepted: ['再见', '老师再见', '老师，再见'], rejected: ['你好', '谢谢'] },
    choices: [C('bye', '再见'), C('hello', '你好'), C('thanks', '谢谢')],
    help: B('Đó là lời nói khi chia tay.', 'It is what you say when you part.'),
    explain: B('再见 (zàijiàn) là tạm biệt.', '再见 (zàijiàn) is goodbye.'),
  },
];
