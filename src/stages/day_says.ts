// What the people of The Stuck Day answer to every order and every visit. Nothing here touches the page, so tests/unit/day.test.ts can go
// through all of them: each answer must be true to data/stages/day_routines.json.
import type { Both } from '../game/types';
import { VISITS, doesAt, readTime, serves, type Does, type Folk } from '../game/day';

const V = (vi: string, en: string): Both => ({ vi, en });

// ---- Pigsy's day (dy_order1) ---------------------------------------------------------------------------------------
/** The boards: a part of the day, then something to do. */
export const MORNING: [string[], string[]] = [['早上', '中午', '晚上'], ['起床', '吃午饭', '睡觉']];
/** need: what is wished, as the answers repeat it. */
export interface Wish { want: [string, string]; line: string; say: Both; need: Both; said?: Both }
export const PIGSY_WISHES: Wish[] = [
  { want: ['早上', '起床'], line: 'dy_o_up', need: V('dậy vào buổi sáng', 'up in the morning'), say: V('Bát Giới dậy muộn, ngày nào cũng lỡ bữa sáng rồi khóc. Bảo hắn dậy vào buổi sáng! Bạn nói sao, mặt trời và hắn làm đúng vậy.', 'Pigsy gets up late, misses breakfast every day, and cries. Tell him to get up in the morning! The sun and he do exactly what you say.'), said: V('Hắn dậy cùng gà trống! Lệnh tiếp theo.', 'Up with the rooster! Next order.') },
  { want: ['中午', '吃午饭'], line: 'dy_o_lunch', need: V('ăn trưa lúc giữa trưa', 'have lunch at noon'), say: V('Nồi cơm chín đúng lúc mặt trời đứng bóng. Bảo hắn ăn trưa lúc giữa trưa.', 'The rice is ready when the sun is at its highest. Tell him to have lunch at noon.'), said: V('Nhoàm! Bụng hết réo. Lệnh cuối.', 'Chomp! His belly stops growling. Last order.') },
  { want: ['晚上', '睡觉'], line: 'dy_o_sleep', need: V('ngủ vào buổi tối', 'asleep in the evening'), say: V('Đêm qua hắn thức gõ nồi, cả làng mất ngủ. Bảo hắn ngủ vào buổi tối.', 'Last night he sat up drumming on pots, and nobody slept. Tell him to sleep in the evening.') },
];
/** What Pigsy does with an order, and at what hour. */
export const pigsyDoes = ([part, act]: string[]): { hour: number; act: string } => ({ hour: ({ 早上: 6.5, 中午: 12, 晚上: 21 } as Record<string, number>)[part], act });
const DID: Record<string, Both> = {
  早上起床: V('Hắn bật dậy cùng gà trống.', 'He jumps up with the rooster.'),
  早上吃午饭: V('Hắn chén bữa trưa ngay lúc bình minh, tới trưa bụng lại réo.', 'He eats his lunch at sunrise, and by noon his belly growls again.'),
  早上睡觉: V('Mặt trời vừa lên, hắn chui lại vào chăn.', 'The sun comes up, and he crawls back under the blanket.'),
  中午起床: V('Giữa trưa hắn mới bò dậy. Bữa sáng hết sạch từ lâu!', 'He crawls out at noon. Breakfast is long gone!'),
  中午吃午饭: V('Hắn ăn trưa đúng bữa, no căng bụng.', 'He has lunch right on time, and a round belly.'),
  中午睡觉: V('Hắn ngủ trưa ngay dưới nắng, má đỏ như tôm luộc.', 'He naps in the blazing sun and turns red as a lobster.'),
  晚上起床: V('Trời tối om, hắn dậy thật, rồi đâm sầm vào cột.', 'It is pitch dark. Up he gets, straight into a post.'),
  晚上吃午饭: V('Hắn ngồi ăn bữa trưa... dưới ánh trăng.', 'He sits down to lunch... by moonlight.'),
  晚上睡觉: V('Hắn ngủ khò dưới trăng.', 'He snores under the moon.'),
};
/** What the game says of an order that is not the one wished for. */
export const pigsyGag = (w: Wish) => (got: string[]): Both => { const d = DID[got.join('')]; return V(`${d.vi} Nhưng lần này ta cần hắn ${w.need.vi}.`, `${d.en} But this time we need him ${w.need.en}.`); };

// ---- The first favour: orders to the sun (dy_link1) ---------------------------------------------------------------
export interface SunOrder { visit: 'tea' | 'paper'; slots: [string[], string[]]; want: [string, string]; line: string; say: Both; said?: Both }
const PARTS = ['上午', '下午', '晚上'];
export const LINK1: SunOrder[] = [
  { visit: 'paper', slots: [PARTS, ['八点', '四点', '四点半']], want: ['下午', '四点半'], line: 'dy_at_430', say: V('Cần giấy làm đèn. Chị vừa tan làm là lấy hết giấy ra gấp diều! Đọc bảng của chị, rồi ra lệnh cho mặt trời: tới đúng lúc chị tan làm.', 'We need paper for the lantern. As soon as Big Sister is off work, she folds it all into kites! Read her notice, then order the sun: the very moment she finishes work.'), said: V('Có giấy rồi! Giờ tới ấm trà.', 'We have the paper! Now for the tea.') },
  { visit: 'tea', slots: [PARTS, ['五点', '九点', '九点半']], want: ['上午', '九点半'], line: 'dy_at_930', say: V('Cần ấm trà đầu tiên trong ngày, pha đúng lúc mẹ mở quán. Trễ một chút là khách uống hết! Đọc bảng của mẹ rồi ra lệnh.', 'We need the first pot of tea of the day, made the moment Mom opens. A little later, and the guests have drunk it! Read her notice, then give the order.') },
];
/** The hour an order sends the sun to. */
export const orderHour = (order: string): number => readTime(order)!;
interface Answer { does: Does; text: Both }
/** What one finds at an hour that is not the right one. */
export function linkGag(visit: 'tea' | 'paper', order: string): Answer {
  const h = orderHour(order), does = doesAt(VISITS[visit].who, h), late = h > 12;
  if (visit === 'paper') return { does, text: does === 'free' ? V('Chậm mất rồi! Giấy đã thành diều, bay phấp phới trên mái nhà.', 'Too late! The paper has turned into kites, dancing over the roof.') : does === 'work' ? V('Chị đang đứng lớp: “我很忙!” Chưa tan làm đâu.', 'She is in the middle of a lesson: “我很忙!” Not off work yet.') : V('Trời tối om, đèn nhà chị đã tắt. Chị đang ngủ say.', 'It is dark, and so is her window. Big Sister is fast asleep.') };
  if (does === 'up') return { does, text: V('Mẹ vừa thức dậy, tóc còn rối bù. Quán chưa mở!', 'Mom has just got up, her hair all in a tangle. The tea house is still shut!') };
  if (does === 'sleep') return { does, text: V('Trời tối, mẹ ngủ rồi. Ấm trà úp trên kệ.', 'It is dark, and Mom is asleep. The teapot stands empty on its shelf.') };
  return { does, text: late ? V('Mẹ tan làm rồi, cửa quán đã khép. Trà bán hết từ lâu.', 'Mom is off work and the shutters are down. The tea sold out long ago.') : V('Cửa quán vẫn đóng im ỉm, mẹ còn đang lau ấm. Đợi thêm một chút nữa!', 'The shutters are still down, and Mom is wiping the pot. Just a little longer!') };
}

// ---- The second favour: visits (dy_link2) --------------------------------------------------------------------------
/** What someone says and shows at an hour that does not suit them; null when it does. zh: a line of data/stages/day_lines.json. */
export function visitSays(name: 'fire' | 'glass', h: number): (Answer & { zh?: string }) | null {
  const v = VISITS[name], does = doesAt(v.who, h); if (serves(v, h)) return null;
  if (name === 'fire') return does === 'work' ? { does, zh: 'dy_at_work', text: V('Anh đang cầm chiêng đi tuần: “我在上班!” Lúc này anh không uống trà.', 'He is on his round with the gong: “我在上班!” No time for tea now.') } : { does, zh: 'dy_sleeping', text: V('Khò khò... Anh nói mớ: “我在睡觉!” Gọi mãi không dậy.', 'Zzz... He mumbles: “我在睡觉!” Nothing wakes him.') };
  const at: Partial<Record<Does, Both>> = {
    up: V('Trên cầu chẳng có ai. Em vừa thức dậy, còn dụi mắt ở nhà.', 'Nobody on the bridge. She has just got up and is still rubbing her eyes at home.'),
    breakfast: V('Trên cầu chẳng có ai. Em đang ăn sáng ở nhà.', 'Nobody on the bridge. She is at home, having breakfast.'),
    free: V('Trên cầu chẳng có ai. Em đang chơi ở nhà.', 'Nobody on the bridge. She is playing at home.'),
    lunch: V('Cầu vắng tanh. Em đi ăn trưa rồi!', 'The bridge is empty. She has gone to have lunch!'),
    dinner: V('Trên cầu chẳng có ai. Em đang ăn tối ở nhà.', 'Nobody on the bridge. She is at home, having dinner.'),
    sleep: V('Trên cầu chẳng có ai. Em đang ngủ ở nhà.', 'Nobody on the bridge. She is asleep at home.'),
  };
  return { does, text: at[does]! };
}

// ---- The third favour: by ear (dy_link3) ---------------------------------------------------------------------------
/** now: the hour when the words are heard. need: the clock to walk to, "now" or c and its hour. */
export interface Told { key: 'ma' | 'ba' | 'glue'; who: Folk; line: string; now: number; need: ClockId }
export type ClockId = 'now' | 'c18' | 'c18.5' | 'c21.5';
export const LINK3: Told[] = [
  { key: 'ma', who: 'ma', line: 'dy_come_now', now: 17, need: 'now' },
  { key: 'ba', who: 'ba', line: 'dy_630', now: 17, need: 'c18.5' },
  { key: 'glue', who: 'ba', line: 'dy_come_930', now: 18.5, need: 'c21.5' },
];
export const EAR_GAGS: Record<Told['key'], Partial<Record<ClockId, Answer>>> = {
  ma: { c18: { does: 'free', text: V('Mẹ đợi mãi không thấy, đã cất nồi hồ đi rồi.', 'Mom waited and waited, and has put the pot of glue away.') }, 'c18.5': { does: 'dinner', text: V('Mẹ đang ăn tối. Hồ nguội cứng như đá!', 'Mom is having dinner. The glue is as hard as a rock!') }, 'c21.5': { does: 'sleep', text: V('Mẹ ngủ mất rồi. Nồi hồ khô queo.', 'Mom is asleep, and the glue has dried up.') } },
  ba: { now: { does: 'work', text: V('Cộc, cộc, cộc! Bố không ngẩng đầu lên: “我很忙!”', 'Tap, tap, tap! Dad does not even look up: “我很忙!”') }, c18: { does: 'free', text: V('Bố vừa tan làm, còn đang quét xưởng. Chưa tới giờ hẹn!', 'Dad is just off work and still sweeping the floor. It is not time yet!') }, 'c21.5': { does: 'free', text: V('Bố đợi đúng hẹn mà không thấy ai, giờ đang ngâm chân rồi.', 'Dad waited at the hour he named, and nobody came. Now he is soaking his feet.') } },
  glue: { now: { does: 'free', text: V('Bố vừa dán xong, hồ còn ướt nhẹp, dính cả vào tay bạn!', 'Dad has only just glued it. It is still wet, and sticks to your fingers!') }, c18: { does: 'free', text: V('Mặt trời lùi lại: đèn còn chưa dán! Bố đang quét xưởng.', 'The sun goes back: the lantern is not even glued! Dad is sweeping the floor.') }, 'c18.5': { does: 'free', text: V('Bố vừa dán xong, hồ còn ướt nhẹp, dính cả vào tay bạn!', 'Dad has only just glued it. It is still wet, and sticks to your fingers!') } },
};
