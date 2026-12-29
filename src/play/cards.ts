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
};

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
