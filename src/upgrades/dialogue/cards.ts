// Twelve short greetings that remember what is true (docs/upgrades/world.md, U06). They add to a visit; none of them carries
// the story, a goal or an answer. All are drafts until a person who reads Chinese and Vietnamese has reviewed them (U04).

export interface Both { vi: string; en: string }
export type Speaker = 'villager' | 'merchant' | 'guide' | 'seller';
/** What the game knows happened. X03 derives these from the save (facts.ts); none is guessed. */
export type Fact = 'well_restored' | 'market_sale' | 'word_eater_small' | 'picnic_held' | 'cup_shared';
export type Kind = 'first' | 'event' | 'away' | 'talk';
export type Place = 'square' | 'market';

/** A line in Chinese with the IDs of every word in it, and its two translations. `{name}，` at its start is left out without a name. */
export interface Line { zh: string; vi: string; en: string; words: readonly string[] }
export interface Card extends Line {
  key: string;
  speaker: Speaker;
  kind: Kind;
  scenes: readonly Place[];
  /** Facts that must all be true. */
  requires: readonly Fact[];
  /** Facts after which it would be out of date or tell too much. */
  forbids: readonly Fact[];
  /** For 'away': the fewest days without playing. */
  awayDays?: number;
  level: number;
  /** No recording has been approved for any of these: the text is shown, and nothing waits for sound. */
  audio: null;
  /** Said instead when a word of the line has not been met. */
  short?: Line;
}

export const AWAY_DAYS = 14;

const W = {
  你: 'hsk1_0146', 好: 'hsk1_0072', 欢迎: 'hsk3_0178', 来: 'hsk1_0106', 现在: 'hsk1_0231', 有: 'hsk1_0263', 水: 'hsk1_0193', 喝: 'hsk1_0078', 了: 'hsk1_0108', 谢谢: 'hsk1_0240',
  好久: 'hsk3_0163', 不见: 'hsk3_0040', 今天: 'hsk1_0094', 很: 'hsk1_0079', 忙: 'hsk1_0118', 吗: 'hsk1_0114', 请: 'hsk1_0165', 坐: 'hsk1_0297', 茶: 'hsk1_0017', 吧: 'hsk1_0002',
  想: 'hsk1_0229', 买: 'hsk1_0116', 什么: 'hsk1_0183', 会: 'hsk1_0082', 卖: 'hsk1_0115', 东西: 'hsk1_0040', 看: 'hsk1_0099', 苹果: 'hsk1_0159', 好看: 'hsk1_0074', 您: 'hsk1_0150',
  一下: 'hsk1_0259', 我们: 'hsk1_0222', 一起: 'hsk2_0173', 走: 'hsk2_0193', 字: 'hsk1_0296', 回: 'hsk1_0081', 大家: 'hsk1_0026', 都: 'hsk1_0041', 高兴: 'hsk1_0057', 路: 'hsk2_0090',
  不: 'hsk1_0013', 认识: 'hsk1_0171', 的: 'hsk1_0030', 可以: 'hsk1_0103', 问: 'hsk1_0219', 我: 'hsk1_0221', 学: 'hsk1_0247',
} as const;
const w = (...hanzi: (keyof typeof W)[]): string[] => hanzi.map(h => W[h]);
const L = (zh: string, vi: string, en: string, words: string[]): Line => ({ zh, vi, en, words });
const C = (key: string, speaker: Speaker, kind: Kind, level: number, line: Line, more: Partial<Card> = {}): Card =>
  ({ key, speaker, kind, level, scenes: speaker === 'merchant' ? ['market'] : ['square'], requires: [], forbids: [], audio: null, ...line, ...more });

/** What is said when nothing is known, and the last resort. Safe everywhere; taught by its translation. */
export const NEUTRAL: Line = L('你好！', 'Chào bạn!', 'Hello!', w('你', '好'));

export const CARDS: readonly Card[] = [
  C('villager.first', 'villager', 'first', 3, L('你好！欢迎你来！', 'Chào bạn! Mừng bạn đến!', 'Hello! Welcome!', w('你', '好', '欢迎', '来'))),
  C('villager.well', 'villager', 'event', 1, L('现在有水喝了。谢谢你！', 'Giờ có nước uống rồi. Cảm ơn bạn!', 'Now there is water to drink. Thank you!', w('现在', '有', '水', '喝', '了', '谢谢', '你')), { requires: ['well_restored'] }),
  C('villager.away', 'villager', 'away', 3, L('{name}，好久不见！', '{name}, lâu rồi không gặp!', '{name}, long time no see!', w('好久', '不见')), { awayDays: AWAY_DAYS, short: L('你来了！', 'Bạn đến rồi!', 'You are here!', w('你', '来', '了')) }),
  C('villager.talk', 'villager', 'talk', 2, L('今天很忙吗？请坐，喝茶吧。', 'Hôm nay bận lắm không? Mời ngồi, uống trà nhé.', 'Busy today? Sit down and have some tea.', w('今天', '很', '忙', '吗', '请', '坐', '喝', '茶', '吧'))),
  C('merchant.first', 'merchant', 'first', 1, L('你好！你想买什么？', 'Chào bạn! Bạn muốn mua gì?', 'Hello! What would you like to buy?', w('你', '好', '想', '买', '什么'))),
  C('merchant.sale', 'merchant', 'event', 1, L('你很会卖东西！', 'Bạn bán hàng giỏi thật!', 'You are good at selling!', w('你', '很', '会', '卖', '东西')), { requires: ['market_sale'] }),
  C('merchant.away', 'merchant', 'away', 3, L('好久不见！来看看吧。', 'Lâu quá không gặp! Vào xem đi.', 'Long time no see! Come and have a look.', w('好久', '不见', '来', '看', '吧')), { awayDays: AWAY_DAYS, short: L('来看看吧！', 'Vào xem đi!', 'Come and have a look!', w('来', '看', '吧')) }),
  C('merchant.talk', 'merchant', 'talk', 1, L('今天的苹果很好看，您想看一下吗？', 'Táo hôm nay đẹp lắm, bạn có muốn xem thử không?', 'The apples look lovely today. Would you like a look?', w('今天', '的', '苹果', '很', '好看', '您', '想', '看', '一下', '吗'))),
  C('guide.first', 'guide', 'first', 2, L('你好！我们一起走吧。', 'Chào bạn! Mình cùng đi nhé.', 'Hello! Let’s walk together.', w('你', '好', '我们', '一起', '走', '吧'))),
  C('guide.words', 'guide', 'event', 1, L('字回来了，大家都很高兴。', 'Chữ đã về, mọi người đều vui lắm.', 'The words are back, and everyone is glad.', w('字', '回', '来', '了', '大家', '都', '很', '高兴')), { requires: ['word_eater_small'] }),
  C('guide.away', 'guide', 'away', 2, L('你回来了！我们看看路吧。', 'Bạn về rồi! Mình xem đường nhé.', 'You are back! Let’s look at the road.', w('你', '回', '来', '了', '我们', '看', '路', '吧')), { awayDays: AWAY_DAYS, short: L('你回来了！', 'Bạn về rồi!', 'You are back!', w('你', '回', '来', '了')) }),
  C('guide.talk', 'guide', 'talk', 1, L('不认识的字，可以问我，我们一起学。', 'Chữ nào chưa biết, cứ hỏi mình, mình cùng học.', 'Ask me about any word you don’t know, and we’ll learn it together.', w('不', '认识', '的', '字', '可以', '问', '我', '我们', '一起', '学'))),
];

/** The tea seller's greetings (P6.2), apart from the twelve above: she is there only with ?seller=on. Drafts too. */
export const SELLER_CARDS: readonly Card[] = [
  C('seller.first', 'seller', 'first', 3, L('你好！请坐。', 'Chào bạn! Mời ngồi.', 'Hello! Please sit down.', w('你', '好', '请', '坐'))),
  C('seller.cup', 'seller', 'event', 1, L('你来了！请喝茶。', 'Bạn đến rồi! Mời uống trà.', 'You are here! Have some tea.', w('你', '来', '了', '请', '喝', '茶')), { requires: ['cup_shared'] }),
  C('seller.talk', 'seller', 'talk', 2, L('今天很忙吗？请坐，喝茶吧。', 'Hôm nay bận lắm không? Mời ngồi, uống trà nhé.', 'Busy today? Sit down and have some tea.', w('今天', '很', '忙', '吗', '请', '坐', '喝', '茶', '吧'))),
];
