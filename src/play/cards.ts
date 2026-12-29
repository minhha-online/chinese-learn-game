// Paper cards for words: what they mean, how far they have come, and the picture inside each character.
import { tune } from '../config';
import { book, hanVietOf } from '../content/content';
import type { Both } from '../game/types';
import { learned } from '../game/progress';
import { RULES, T, V, save } from './play';
import { rich, svg } from './panel';

/** real: where the character comes from. Anything else is a memory trick, and says so. draw: SVG lines in a 100 by 100 box. */
interface Picture { draw: string; real: boolean; text: Both }
const P = (draw: string, vi: string, en: string, real = true): Picture => ({ draw, real, text: V(vi, en) });
/** The pictures of Stage 1. */
export const PICTURES: Record<string, Picture> = {
  人: P('<circle cx="50" cy="20" r="9"/><path d="M50 30V52L24 88M50 52L76 88"/>', 'một người đang đứng.', 'a person, standing.'),
  大: P('<circle cx="50" cy="15" r="9"/><path d="M12 38H88M50 25V54L22 90M50 54L78 90"/>', 'một người dang rộng hai tay: to thế này!', 'a person with arms spread wide: this big!'),
  口: P('<path d="M18 30Q50 14 82 30Q92 52 78 74Q50 92 22 74Q8 52 18 30ZM30 44Q50 36 70 44"/>', 'một cái miệng mở. Ngày nay khi nói, người ta gọi miệng là 嘴.', 'an open mouth. In speech today, people call a mouth 嘴.'),
  小: P('<path d="M50 18V40M26 52L20 66M74 52L80 66"/>', 'ba hạt bé tí.', 'three tiny grains.'),
  一: P('<path d="M14 50H86"/>', 'một que.', 'one stick.'),
  二: P('<path d="M24 34H76M14 68H86"/>', 'hai que.', 'two sticks.'),
  三: P('<path d="M22 24H78M27 50H73M12 78H88"/>', 'ba que.', 'three sticks.'),
  上: P('<path d="M12 76H88M50 76V44"/><circle cx="50" cy="30" r="5"/>', 'một dấu nằm trên vạch ngang.', 'a mark above a line.'),
  下: P('<path d="M12 24H88M50 24V56"/><circle cx="50" cy="70" r="5"/>', 'một dấu nằm dưới vạch ngang.', 'a mark below a line.'),
  日: P('<circle cx="50" cy="50" r="33"/><circle cx="50" cy="50" r="4"/>', 'mặt trời có một chấm ở giữa. Ngày nay khi nói, mặt trời là 太阳.', 'the sun with a dot inside. In speech today, the sun is 太阳.'),
  月: P('<path d="M64 12A40 40 0 1 0 64 88A32 40 0 0 1 64 12Z"/>', 'trăng lưỡi liềm. Ngày nay khi nói, mặt trăng là 月亮.', 'a crescent moon. In speech today, the moon is 月亮.'),
  天: P('<path d="M16 10H84"/><circle cx="50" cy="26" r="8"/><path d="M14 46H86M50 35V58L24 92M50 58L76 92"/>', 'một người 大, phía trên đỉnh đầu là trời.', 'a person 大, and above the top of the head, the sky.'),
  水: P('<path d="M50 8Q40 30 50 50T50 92M28 26Q20 40 26 54M22 66Q16 76 20 88M72 26Q80 40 74 54M78 66Q84 76 80 88"/>', 'dòng nước chảy, hai bên là những giọt bắn ra.', 'a flowing stream with drops on both sides.'),
  睡: P('<path d="M10 40Q50 66 90 40M20 52L14 66M38 60L35 75M62 60L65 75M80 52L86 66"/>', 'con mắt ở bên trái, và mí mắt rủ xuống ở bên phải.', 'an eye on the left, and drooping lids on the right.'),
  喝: P('<path d="M12 36Q32 22 52 36Q58 56 46 70Q32 80 18 70Q6 56 12 36ZM94 24L62 50M94 24V46M94 24H74"/>', 'cái miệng ở bên trái. Phần bên phải chỉ cho biết âm đọc.', 'a mouth on the left. The right side only gives the sound.'),
  我: P('<path d="M58 8V70Q58 90 80 88M24 34H84M58 60L84 48M34 34V84L20 78M18 60L46 52"/>', 'ngày xưa vẽ một món vũ khí có răng cưa. Sau đó người ta mượn chữ này để nói “tôi”.', 'once a picture of a weapon with teeth. Later it was borrowed to say “I”.'),
  你: P('<circle cx="30" cy="20" r="9"/><path d="M30 30V56L14 88M30 56L44 88M58 48H88M78 36L90 48L78 60"/>', 'một người ở bên trái. Bên phải là 尔, tiếng xưa cũng nghĩa là “bạn”.', 'a person on the left. The right side, 尔, is an old word for “you”.'),
  要: P('<circle cx="50" cy="16" r="9"/><path d="M50 26V58L30 92M50 58L70 92M50 34L22 44L42 58M50 34L78 44L58 58"/>', 'ngày xưa vẽ một người chống hai tay vào eo. Sau đó mượn để nói “muốn”.', 'once a person with both hands on the waist. Later borrowed to say “want”.'),
  不: P('<path d="M12 24H88M50 24V88M50 42L22 66M50 42L78 66"/>', 'mầm cây bị chặn dưới mặt đất: không lên được! 不 + 要 = 不要.', 'a shoot stuck below the ground: it can not come up! 不 + 要 = 不要.', false),
  雨: P('<path d="M12 16H88M20 40Q50 22 80 40M30 54V66M50 50V62M70 54V66M30 78V90M50 74V86M70 78V90"/>', 'những giọt nước rơi từ trên trời.', 'drops falling from the sky.'),
  雪: P('<path d="M12 16H88M50 34V92M25 48L75 78M75 48L25 78"/>', 'phía trên là mưa 雨: tuyết cũng rơi từ trời xuống.', 'the top is rain 雨: snow falls from the sky too.'),
  学: P('<path d="M12 42L50 14L88 42M50 66V92M32 74H68"/><circle cx="50" cy="56" r="10"/>', 'một đứa trẻ 子 ngồi học dưới mái nhà.', 'a child 子 learning under a roof.'),
  四: P('<path d="M16 20H84M16 40H84M16 60H84M16 80H84"/>', 'ngày xưa viết bằng bốn vạch. Dễ nhầm quá, nên người ta đổi sang chữ khác.', 'once written as four lines. Too easy to miscount, so another character took over.'),
  十: P('<path d="M50 10V90"/><circle cx="50" cy="50" r="8"/>', 'ban đầu là một vạch đứng, sau có thêm một chấm ở giữa, rồi chấm dài ra thành vạch ngang.', 'at first one upright line, then a dot in the middle, and the dot grew into a line across.'),
  冷: P('<path d="M50 8V92M14 29L86 71M86 29L14 71M50 24L40 14M50 24L60 14M50 76L40 86M50 76L60 86"/>', 'hai chấm bên trái là băng. Phần bên phải cho biết âm đọc.', 'the two dots on the left are ice. The right side gives the sound.'),
  热: P('<path d="M50 8Q82 40 74 66Q68 90 50 90Q32 90 26 66Q22 50 38 34Q42 50 50 50Q58 34 50 8Z"/>', 'bốn chấm ở dưới là ngọn lửa.', 'the four dots at the bottom are a fire.'),
};

/** The strokes that carry the meaning, in characters too long to write whole from memory. */
export const PARTS: Record<string, number[]> = { 睡: [0, 1, 2, 3, 4], 喝: [0, 1, 2], 雪: [0, 1, 2, 3, 4, 5, 6, 7], 学: [5, 6, 7], 冷: [0, 1], 热: [6, 7, 8, 9] };

/** The words won, and how far each one has come: the card at the end of a stage. */
export function wonCard(words: readonly string[], o: { clean: number; asked: number }): string {
  const few = (s: string): string => s.replace(/\s*\([^)]*\)/g, '');
  const one = (w: string): string => {
    const e = book.get(w), r = save.words[e.id], hv = hanVietOf(w), dots = Array.from({ length: tune.learn_kinds }, (_, i) => `<i class="${r && i < r.kinds.length ? 'on' : ''}"></i>`).join('');
    return `<div class="card"><b>${rich(w)}</b><span class="p">${e.pinyin}</span><span class="m">${few(T(e.meaning))}</span>${save.lang === 'vi' && hv ? `<span class="v">Hán Việt: ${hv}</span>` : ''}<span class="dots">${dots}</span>${learned(r, RULES) ? `<span class="v">${T(V('Đã thuộc', 'Learned'))}</span>` : ''}</div>`;
  };
  return `<h2>${T(V('Những chữ vừa giành lại', 'Words you won back'))}</h2><div class="grid${words.length > 8 ? ' many' : ''}">${words.map(one).join('')}</div><p>${o.asked ? `${T(V('Đúng ngay lần đầu', 'Right first time'))}: ${o.clean}/${o.asked}. ` : ''}${T(V(`Qua đủ ${tune.learn_kinds} kiểu thử thách khác nhau, trong đó có viết từ trí nhớ, là thuộc một chữ.`, `A word is learned after ${tune.learn_kinds} different kinds of test, one of them from memory.`))}</p>`;
}

/** New words, each with the picture that turns into its character. */
export function pictureCard(words: readonly string[]): string {
  const one = (w: string): string => {
    const e = book.get(w), p = PICTURES[w], hv = hanVietOf(w);
    return `<div class="card"><div class="pic"><svg class="draw" viewBox="0 0 100 100" aria-hidden="true">${p.draw}</svg>${svg(w)}</div><span class="p">${e.pinyin}</span><span class="m">${T(e.meaning)}</span>${save.lang === 'vi' && hv ? `<span class="v">Hán Việt: ${hv}</span>` : ''}<span class="o"><b>${T(p.real ? V('Gốc chữ:', 'Real origin:') : V('Mẹo nhớ:', 'Memory trick:'))}</b> ${rich(p.text)}</span></div>`;
  };
  return `<h2>${T(V('Bạn có thấy hình trong chữ không?', 'Can you see the picture inside?'))}</h2><div class="grid pics">${words.map(one).join('')}</div>`;
}
