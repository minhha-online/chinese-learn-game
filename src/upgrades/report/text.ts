// The report in words, Vietnamese and English.
import type { Action, Both, Dimension } from './summary';

const V = (vi: string, en: string): Both => ({ vi, en });
export const TEXT = {
  title: V('Bảy ngày vừa qua', 'Your last seven days'), none: V('Chưa có dữ liệu. Chơi một chút rồi quay lại nhé.', 'No data yet. Play a little and come back.'),
  partial: V('Mới ghi được một phần của tuần.', 'Only part of this week is recorded.'), days: V('Ngày có học', 'Active days'), time: V('Thời gian học', 'Active time'), atLeast: V('ít nhất', 'at least'),
  minutes: V('phút', 'min'), discovered: V('Từ mới gặp', 'Words discovered'), became: V('Từ vừa nhớ lâu', 'Words newly retained'), now: V('Từ đang nhớ lâu', 'Words retained now'),
  skills: V('Tự làm đúng ngay lần đầu', 'Right at once, without help'), few: V('chưa đủ để biết', 'not enough yet'), points: V('điểm phần trăm', 'percentage points'),
  grammar: V('Mẫu câu đã luyện', 'Grammar practiced'), correct: V('đúng', 'right'), transferred: V('dùng được ở tình huống mới', 'used in a new situation'),
  confusions: V('Hay nhầm', 'Often mixed up'), practice: V('Luyện', 'Practise'), can: V('Bạn đã làm được', 'What you did'), guided: V('có hướng dẫn', 'with guidance'),
  next: V('Việc tiếp theo', 'Next'), go: V('Đi tiếp', 'Continue'), close: V('Đóng', 'Close'),
} as const;

export const SKILL: Record<Dimension, Both> = { listen: V('Nghe', 'Listening'), read: V('Đọc', 'Reading'), write: V('Viết', 'Writing'), use: V('Dùng', 'Use') };
export const ACTION: Record<Action, { one: Both; general: Both }> = {
  order_drink: { one: V('Bạn đã gọi đồ uống', 'You ordered a drink'), general: V('Bạn gọi được đồ uống', 'You can order a drink') },
  ask_price: { one: V('Bạn đã hỏi giá', 'You asked a price'), general: V('Bạn hỏi được giá', 'You can ask a price') },
  follow_directions: { one: V('Bạn đã đi theo chỉ đường', 'You followed directions'), general: V('Bạn đi theo được chỉ đường', 'You can follow directions') },
};
