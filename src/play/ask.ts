// Tests made from any word: the Morning Gate and the escaped words use them. Each is something standing in
// the world: boards on posts, a thing on the ground, a sheet to write on. Never a question page.
import { tune } from '../config';
import { recorded } from '../audio';
import { book, HZ } from '../content/content';
import type { KindId } from '../game/kinds';
import type { Question } from '../game/gate';
import { holds } from '../game/holds';
import { shapeKey, tonesOf, type Tone } from '../game/tones';
import { hanziOf, type Word } from '../game/words';
import { putRibbon } from '../world/ribbons';
import { putBoard, putProp, type Prop } from '../world/scene';
import { PARTS } from './cards';
import { SPLIT, strayParts } from '../game/forge';
import { forge } from './forge';
import { hunt } from './crowd';
import { V, me, save, solved, T, type Step, type Target } from './play';

/** Words with a thing to look at. */
const PROP: Record<string, Prop> = { 水: 'water', 茶: 'tea', 包子: 'buns', 一: 'one', 二: 'two', 三: 'three', 日: 'sun', 月: 'moon' };
/** Where a test stands: its middle, and where the player stands. */
export interface Spot { x: number; z: number; px: number; pz: number }

/** Boards of a test hang above the heads of the four in front of them. */
const LIFT = .95;

const word = (id: string): Word => book.byId.get(id)!;
const single = (w: Word): boolean => [...w.hanzi].length === 1 && !!HZ[w.hanzi];
const short = (c: string): boolean => HZ[c].s.length <= tune.write_max_strokes;
const writable = (w: Word): boolean => hanziOf(w.hanzi).every(c => HZ[c] && short(c));

/** One syllable with a tone of its own and a recording: it can be flown. */
const flies = (w: Word): boolean => [...w.hanzi].length === 1 && tonesOf(w.pinyin).length === 1 && recorded(w.hanzi);

/** Words of Stages 9 to 11 that are met by ear and eye only, so far: nobody showed the player how to write all of them. */
const UNWRITTEN = ['牛奶', '苹果', '水果', '喜欢', '面条儿', '一点儿', '孩子', '小朋友', '认识', '高兴', '没关系', '不客气'];
/** The kinds of test this word can be asked in, of those built so far. all: also in writing where nobody showed it yet, for a word that is still missing at the end of a land. */
export function kindsFor(id: string, poolSize: number, all = false): KindId[] {
  const w = word(id), out: KindId[] = [], twin = book.shared(w), written = all || !UNWRITTEN.includes(w.hanzi);
  if (poolSize >= 3) out.push('T5');
  if (poolSize >= 3 && single(w)) out.push('T4');
  if (recorded(twin ? w.example.hanzi : w.hanzi)) out.push('T9');
  if (!twin && flies(w)) out.push('T2'); // 过 by itself could be either word
  if (SPLIT[w.hanzi]) out.push('T3');
  if (!written) return out;
  if (writable(w)) {
    if (hanziOf(w.hanzi).length === 1) out.push('T8');
    if (w.example.hanzi.includes(w.hanzi)) out.push('T12');
    if (PROP[w.hanzi]) out.push('T13');
  } else if (hanziOf(w.hanzi).every(c => HZ[c] && (short(c) || PARTS[c])) && w.example.hanzi.includes(w.hanzi)) out.push('T12'); // too long to write whole: the part with the meaning
  return out;
}

const parts = (s: string): string[] => s.toLowerCase().split(/[;,]/).map(p => p.replace(/\(.*?\)/g, '').trim()).filter(Boolean);
/** Too close in sound or meaning to stand side by side. */
export function alike(a: string, b: string): boolean {
  const x = word(a), y = word(b), share = (k: 'vi' | 'en'): boolean => parts(x.meaning[k]).some(p => parts(y.meaning[k]).includes(p));
  return holds(x.hanzi, y.hanzi) || x.hanzi === y.hanzi || x.pinyin === y.pinyin || share('vi') || share('en');
}

/** A step that asks one question at a spot. */
export function ask(qn: Question, at: Spot, base: Pick<Step, 'who' | 'next' | 'once' | 'buttons' | 'onSolved'>): Step {
  const w = word(qn.id), key = book.key(w), twin = book.shared(w), shown = word(qn.shown), len = Math.hypot(at.x - at.px, at.z - at.pz), ux = (at.x - at.px) / len, uz = (at.z - at.pz) / len;
  /** A point of the row the boards stand in: side steps to the player's right. */
  const row = (side: number, near = 0): { x: number; z: number } => ({ x: at.x - uz * side - ux * near, z: at.z + ux * side - uz * near });
  const stand = (i: number, side: number, text: Parameters<typeof putBoard>[1]): void => { const p = row(side); putBoard(i, text, p.x, p.z, at.px, at.pz, LIFT); };
  const go = (side: number, o: Partial<Target>): Target => ({ ...row(side, .9), reach: 1.1, y: 4.3, ...o });
  const all = { ...base, kind: qn.kind, words: [key], line: key, at: () => at };
  const prop = qn.kind === 'T13';
  /** A game that names its word by the character alone, made to count for the word that was asked: 过 is two. */
  const mine = (s: ReturnType<typeof hunt>): ReturnType<typeof hunt> => ({ ...s, words: [key], go: () => (s.go?.() ?? []).map(t => ({ ...t, words: t.words?.map(x => x === w.hanzi ? key : x), pick: picks.get(t.id!) })) });
  /** Which word each runner of a hunt stands for: only a word that is the one character caught. */
  const picks = new Map([qn.id, ...qn.others].filter(id => single(word(id))).map(id => [word(id).hanzi, id]));
  /** Wukong steps to the right, so the question is in plain sight. */
  const stepAside = (): void => { const p = row(2.9, .6); Object.assign(me, { x: p.x, z: p.z, r: Math.atan2(at.x - p.x, at.z - p.z) }); };
  const focus = (): ReturnType<NonNullable<Step['focus']>> => ({ x: at.x, y: prop ? 1 : 1.75 + LIFT, z: at.z, d: prop ? 5.6 : 6.4, side: .2, yaw: Math.atan2(-ux, -uz) });

  if (qn.kind === 'T5') {
    const [a, b] = qn.others.map(word), side = [-2.7, 0, 2.7], turn = Number(qn.id.slice(-1)) % 3; // the liar's place differs by word
    const boards = [{ hz: w, mean: a, lies: true }, { hz: a, mean: a, lies: false }, { hz: b, mean: b, lies: false }].map((o, i) => ({ ...o, side: side[(i + turn) % 3], i }));
    // The liar borrows a true board's meaning, so two boards say the same and only reading tells which one lies.
    return {
      ...all,
      say: V('Một tấm biển nói dối. Chữ và nghĩa của nó không khớp. Đi tới tấm đó!', 'One board lies: its word and its meaning do not match. Walk to it!'),
      enter: () => boards.forEach(o => stand(o.i, o.side, { hz: o.hz.hanzi, caption: T(o.mean.meaning) })),
      go: () => boards.map(o => go(o.side, { id: `b${o.i}`, ...(o.lies ? { act: () => solved() } : { no: V(`Tấm này nói thật: ${o.hz.hanzi} là “${o.hz.meaning.vi}”.`, `This one is honest: ${o.hz.hanzi} means “${o.hz.meaning.en}”.`) }) })).sort((p, r) => p.x - r.x),
    };
  }
  if (qn.kind === 'T4') {
    const chars = [w, ...qn.others.map(word)].flatMap(x => hanziOf(x.hanzi).slice(0, 1)), name = (ch: string): Word => [w, ...qn.others.map(word)].find(x => x.hanzi.startsWith(ch))!;
    return {
      ...all, ...mine(hunt({
        chars: [...new Set(chars)], seek: [w.hanzi], ring: { x: at.x, z: at.z, r: Math.min(2.6, len * .75) },
        ask: () => V(`Mấy chữ chạy tán loạn! Bắt chữ có nghĩa là “${w.meaning.vi}”.`, `The characters are running about! Catch the one that means “${w.meaning.en}”.`),
        wrong: ch => { const x = name(ch); return V(`Nhầm rồi! Đây là ${x.hanzi}: “${x.meaning.vi}”.`, `Not this one! This is ${x.hanzi}: “${x.meaning.en}”.`); },
      })), line: key,
    };
  }
  if (qn.kind === 'T9') {
    const honest = shown.id === w.id, no = V(`Không phải! Bạn vừa nghe ${w.hanzi}, là “${w.meaning.vi}”.`, `No! You heard ${w.hanzi}, which means “${w.meaning.en}”.`);
    return {
      ...all, hear: true, ...twin && { line: w.example.hanzi },
      say: twin ? V(`Nghe cả câu. Chữ ${w.hanzi} trong câu có nghĩa như tấm biển ở giữa không? Có thì tới 对, không thì tới 不对.`, `Hear the whole sentence. Does its ${w.hanzi} mean what the middle board says? If so, walk to 对. If not, to 不对.`) : V('Nghe một từ, rồi nhìn tấm biển ở giữa. Khớp nhau thì tới 对 (đúng), không khớp thì tới 不对 (sai).', 'Hear a word, then look at the middle board. If they match, walk to 对 (right). If not, walk to 不对 (wrong).'),
      enter: () => { stand(0, 0, { caption: T(shown.meaning) }); stand(1, -2.8, { hz: '对' }); stand(2, 2.8, { hz: '不对' }); },
      go: () => [go(-2.8, { id: 'yes', ...(honest ? { act: () => solved() } : { no }) }), go(2.8, { id: 'no', ...(honest ? { no } : { act: () => solved() }) })],
    };
  }
  if (qn.kind === 'T2') {
    const mine = tonesOf(w.pinyin), turn = Number(qn.id.slice(-1)), rest = ([1, 2, 3, 4] as Tone[]).filter(t => t !== mine[0]);
    const shapes: Tone[][] = [[rest[turn % 3]], [rest[(turn + 1) % 3]]]; shapes.splice(turn % 3, 0, mine); // where the right one hangs differs by word
    const [gap, size] = innerHeight > innerWidth ? [1.8, 1.45] : [2.5, 1.9]; // closer together on a phone held upright
    return {
      ...all, hear: true,
      say: V('Nghe một từ, rồi đi tới làn gió có hình giống giọng nói.', 'Hear a word, then walk to the wind that has the shape of the voice.'),
      enter: () => shapes.forEach((s, i) => { const p = row((i - 1) * gap); putRibbon(s, 'pick', p.x, 1.9 + LIFT, p.z, size, { turn: Math.atan2(-ux, -uz) }); }),
      go: () => shapes.map((s, i) => go((i - 1) * gap, { id: shapeKey(s), ...(s === mine ? { act: () => solved() } : { no: V(`Không phải! ${w.hanzi} đọc là “${w.pinyin}”.`, `No! ${w.hanzi} is said “${w.pinyin}”.`) }) })),
    };
  }
  if (qn.kind === 'T3') {
    const turn = Math.atan2(-ux, -uz), middle = row(0, -.6), gap = innerHeight > innerWidth ? 1.5 : 1.9;
    return {
      ...all, ...mine(forge({
        rounds: [{ ch: w.hanzi, word: w.hanzi, stray: strayParts(w.hanzi, 2, Number(qn.id.slice(-1))), say: V(`Rèn chữ có nghĩa là “${w.meaning.vi}”: nhặt hai mảnh ghép lại.`, `Forge the word that means “${w.meaning.en}”: pick up two parts that join.`) }],
        where: (i, n) => row((i - (n - 1) / 2) * gap, .9), anvil: { ...middle, y: 2.9, turn }, size: 1.2,
      })), line: key,
    };
  }
  if (qn.kind === 'T12') {
    const hole = w.example.hanzi.replace(w.hanzi, '□'.repeat(hanziOf(w.hanzi).length)).replace(/[。！？]$/, '');
    return {
      ...all, focus, aside: true, line: w.example.hanzi, pad: { text: w.hanzi, rounds: ['blank'], only: Object.fromEntries(hanziOf(w.hanzi).filter(c => !short(c)).map(c => [c, PARTS[c]])) },
      say: V(`Câu này bị cắn mất một chỗ: ${hole}. Viết lại chữ còn thiếu.`, `A bite is missing from this sentence: ${hole}. Write what is gone.`),
      enter: () => { stepAside(); stand(0, 0, { hz: hole, caption: T(w.example.meaning) }); },
    };
  }
  if (qn.kind === 'T13') return {
    ...all, focus, aside: true, pad: { text: w.hanzi, rounds: ['blank'] },
    say: V('Không ai nói gì. Thứ này tên là gì? Viết ra!', 'Nobody says a word. What is this called? Write it!'),
    enter: () => { stepAside(); putProp(PROP[w.hanzi], at.x, at.z); },
  };
  return {
    ...all, focus, aside: true, pad: { text: w.hanzi, rounds: ['fade'] },
    say: V('Nhìn nhanh! Mực sắp biến mất. Rồi viết lại từ trí nhớ.', 'Look quickly! The ink is about to disappear. Then write it from memory.'),
    enter: () => { stepAside(); stand(0, 0, { caption: T(w.meaning) }); },
  };
}

/** Every word that was in a test or a teaching scene and has a loaded entry. */
export const pool = (): string[] => Object.keys(save.words).filter(id => save.words[id].last >= 0 && book.byId.has(id));
