// What a player may be told about the choice, in both languages. Drafts: the Vietnamese is not reviewed.
import type { Both } from '../../game/types';
import type { Reason } from './choose';

export const REASONS: Record<Reason, Both> = {
  off: { vi: 'Giữ bài tập như thường.', en: 'The usual exercise.' },
  'no-fit': { vi: 'Không có bài khác phù hợp, giữ như thường.', en: 'No other exercise fits here, so it stays as usual.' },
  'little-history': { vi: 'Chưa đủ lần thử để đổi bài.', en: 'Not enough tries yet to change anything.' },
  'only-previous': { vi: 'Chỉ còn kiểu bài vừa làm, giữ như thường.', en: 'Only the exercise just played fits, so it stays as usual.' },
  'after-misses': { vi: 'Bạn vừa nhầm mấy lần, thử bài dễ hơn nhé.', en: 'A few misses in a row: an easier one.' },
  'more-help': { vi: 'Từ này còn khó, có thêm trợ giúp nhé.', en: 'This word is still hard: more support.' },
  recall: { vi: 'Bạn làm tốt. Giờ thử tự nhớ lại.', en: 'You are doing well. Now from memory.' },
  stretch: { vi: 'Bạn làm tốt. Thử bài khó hơn nhé.', en: 'You are doing well. A harder one.' },
  mixed: { vi: 'Đổi kiểu bài cho đỡ lặp.', en: 'A different kind of exercise, for a change.' },
};
