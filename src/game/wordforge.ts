// The forge for words of the Lightning Workshop: which two word-parts make a word. Only the rules; src/play/spark.ts puts them
// in the world. Every pair a player can make is written down by hand here, so the game never calls a real word "not a word".
import type { Both } from './types';

const V = (vi: string, en: string): Both => ({ vi, en });

/** Pairs that are words the stage teaches. */
export const WORDS: readonly string[] = ['电话', '电视', '电脑', '电影', '好看', '好听', '飞机', '手机', '开车', '火车', '书店'];
/** Pairs that are real words the stage does not teach, with what they mean. */
export const REAL: Readonly<Record<string, Both>> = {
  开火: V('khai hỏa, nổ súng', 'to open fire'),
  书院: V('trường học ngày xưa', 'a school of the old days'),
};
/** Pairs that are not words, whichever part comes first, and what happens to them. */
export const DUDS: Readonly<Record<string, Both>> = {
  电茶: V('Ấm trà sôi sùng sục rồi phun lên trời!', 'The teapot boils over and shoots into the sky!'),
  电雨: V('Mưa rơi xèo xèo, lông Ngộ Không dựng đứng!', 'Sizzling rain, and Wukong’s fur stands on end!'),
  电好: V('Tia lửa giơ ngón cái khen, rồi tắt ngấm.', 'A spark gives a thumbs up, then goes out.'),
  电看: V('Hai con mắt nhấp nháy nhìn nhau, rồi lăn mất.', 'Two eyes blink at each other, then roll away.'),
  电听: V('Một cái tai rung bần bật, kêu “ò... ò...”.', 'An ear shakes and hums a flat “ooo... ooo...”.'),
  好影: V('Cái bóng cúi chào thật lễ phép, rồi tan ra.', 'A shadow takes a very polite bow, then melts away.'),
  影看: V('Cái bóng lấy tay che mắt: “Không nhìn đâu!”', 'A shadow covers its eyes: “I am not looking!”'),
  影听: V('Cái bóng vểnh tai lên nghe... mà bóng thì đâu có tai.', 'A shadow pricks up its ears... but shadows have no ears.'),
  看听: V('Mắt đòi nhìn, tai đòi nghe, hai bên cãi nhau ỏm tỏi!', 'The eye wants to look, the ear wants to listen, and they quarrel!'),
  机雨: V('Mưa nhỏ vào bánh răng: két... két... gỉ hết!', 'Rain drips into the gears: creak... creak... all rust!'),
  机钱: V('Cái máy nuốt mất đồng tiền, ợ một tiếng!', 'The machine swallows the coin and burps!'),
  开视: V('Cánh cửa mở ra, sau cửa... chẳng có gì.', 'A door opens, and behind it... nothing at all.'),
  车视: V('Cái bánh xe mọc ra một con mắt, chóng mặt quá, đổ kềnh!', 'A wheel grows an eye, gets dizzy and falls over!'),
  火视: V('Ngọn lửa trừng mắt nhìn bạn, rồi xì khói.', 'The flame glares at you, then goes up in smoke.'),
  书视: V('Quyển sách mở mắt ra, ngáp dài, rồi gập lại ngủ.', 'The book opens one eye, yawns, and closes again.'),
  店视: V('Cái cửa hàng nháy mắt một cái, rồi kéo rèm xuống.', 'The shop gives you a wink, then pulls down its blind.'),
  店院: V('Hai tòa nhà tranh một chỗ đứng, húc đầu vào nhau: cốp!', 'Two buildings want the same spot and bump heads: bonk!'),
  院视: V('Bức tường nhìn quanh một vòng, rồi nằm xuống.', 'The wall takes a look around, then lies down.'),
};

/** Everything that can lie on the coils of one wish: at most one of the parts is carried from the start. */
export const BENCHES = {
  wake: { carry: '电', parts: ['话', '视', '脑'] },
  call: { carry: '电', parts: ['话', '视', '脑', '茶'] }, show: { carry: '电', parts: ['话', '视', '脑', '雨'] },
  praise: { carry: undefined, parts: ['电', '好', '影', '看', '听'] },
  engine: { carry: '机', parts: ['飞', '手', '雨', '钱'] }, road: { carry: undefined, parts: ['开', '车', '火', '视'] },
  shop: { carry: undefined, parts: ['书', '店', '院', '视'] },
} as const satisfies Record<string, { carry?: string; parts: readonly string[] }>;
export type Bench = keyof typeof BENCHES;

/** What two parts make. word: written the right way round. known: a word of the stage. real: the meaning of another real word.
 *  dud: what happens to a pair that is no word. None of the three: nobody wrote this pair down, so nothing may be claimed. */
export interface Mix { word: string; known?: boolean; real?: Both; dud?: Both }
/** Joins two parts, whichever is picked up first. */
export function mix(a: string, b: string): Mix {
  const ways = [a + b, b + a];
  for (const w of ways) if (WORDS.includes(w)) return { word: w, known: true };
  for (const w of ways) if (REAL[w]) return { word: w, real: REAL[w] };
  for (const w of ways) if (DUDS[w]) return { word: w, dud: DUDS[w] };
  return { word: ways[0] };
}
/** Every pair a player can make on a bench. */
export function pairsOf(bench: Bench): [string, string][] {
  const { carry, parts } = BENCHES[bench] as { carry?: string; parts: readonly string[] };
  return carry ? parts.map(p => [carry, p]) : parts.flatMap((p, i) => parts.slice(i + 1).map((o): [string, string] => [p, o]));
}
