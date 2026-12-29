// Any won word as any kind of test, for the Word-Eater's fight (Stage 8). What is asked comes from src/game/boss.ts, all from data;
// here it is put into the hall: boards, lanterns, parts, a voice. The instruction is a short line of Chinese; help in the player's
// language comes when it is asked for (Show.full).
import { recorded, say, sfx } from '../audio';
import { tune } from '../config';
import { about, book, HZ, lineOf, linesOfStages } from '../content/content';
import { near as sameWord, pose, type Bite, type Facts, type Quiz } from '../game/boss';
import { SPLIT, strayParts } from '../game/forge';
import { shuffle } from '../game/math';
import { shapeKey, tonesOf, type Tone } from '../game/tones';
import type { Both } from '../game/types';
import { WORDS, mix } from '../game/wordforge';
import { burst, clearProps, glyphs, putBoard, putGlyph, putProp, type Prop } from '../world/scene';
import { putRibbon } from '../world/ribbons';
import { clearHall, putPaper, speakers } from '../world/boss';
import { NAMED, putStick } from '../world/shadow';
import { PARTS } from './cards';
import { byEar, type Craft, type Heard } from './craft';
import { hunt } from './crowd';
import { forge } from './forge';
import { T, V, nextRound, paint, q, rng, solved, type Focus, type Step, type Target } from './play';

// ---- What the rules need to know of a word ------------------------------------------------------------------------------------
/** Words with a thing to show, and what puts it there. */
const THINGS: Record<string, Prop> = { 水: 'water', 茶: 'tea', 包子: 'buns', 一: 'one', 二: 'two', 三: 'three', 日: 'sun', 月: 'moon' };
const COUNT = new Set(['一', '二', '三']);
const short = (c: string): boolean => HZ[c]?.s.length <= tune.write_max_strokes;
/** The word list and the lines of all stages, as the rules read them. The fight's own lines are orders, not sentences to ask about. */
export const facts: Facts = {
  pinyin: w => book.get(w).pinyin, mean: w => book.get(w).meaning, single: w => [...w].length === 1 && !!HZ[w],
  whole: w => [...w].every(short), part: w => [...w].every(c => !!HZ[c] && (short(c) || !!PARTS[c])),
  flies: w => [...w].length === 1 && tonesOf(book.get(w).pinyin).length === 1, parts: w => SPLIT[w] ?? (WORDS.includes(w) ? [w[0], w.slice(1)] : null),
  thing: w => w in THINGS || NAMED.includes(w), heard: recorded,
  sentences: linesOfStages().filter(l => (!l.key.startsWith('bo_') || l.key === 'bo_who') && l.words.length > 1 && l.words.join('') === l.zh.replace(/[^\p{Script=Han}]/gu, '')).map(l => ({ zh: l.zh, words: l.words, mean: { vi: l.vi, en: l.en } })),
};
/** A meaning in one short piece. */
export const brief = (w: string): Both => { const m = facts.mean(w), cut = (s: string): string => s.replace(/\s*\([^)]*\)/g, '').split(';')[0].trim(); return { vi: cut(m.vi), en: cut(m.en) }; };
/** A meaning with its remark, which tells 两 from 二. */
const exact = (w: string): Both => { const m = facts.mean(w), cut = (s: string): string => s.split(';')[0].trim(); return { vi: cut(m.vi), en: cut(m.en) }; };

// ---- Putting a question into the hall ----------------------------------------------------------------------------------------------
/** What the fight lends to a test. gag: what the Word-Eater does with a wrong word, said and done. full: is the long help shown? tip: was
 *  a hint asked for? plank: Wukong turns into the character and falls towards the bridge, or beside it. */
export interface Show { craft: Craft; who: Step['who']; next: Step['next']; words?: string[]; known: ReadonlySet<string>; gag: (chosen: string) => Both; full: () => boolean; tip: () => boolean; plank: (ch: string, right: boolean, then: () => void) => void }
const GOLD = [0xffc23a, 0xfff1cf, 0xff8a2a], GREY = [0x8f8aa8, 0xffffff];
const X = (i: number, n = 3): number => (i - (n - 1) / 2) * (n > 3 ? 2.55 : 3.1), Z = -.9;
/** The choices in front, the big head behind them. */
export const FRONT: Focus = { x: 0, y: 1.75, z: -1.2, d: 11.6, yaw: 0, pitch: .24, tall: { y: 1.5, d: 17.5 } };
const WIDER: Focus = { ...FRONT, d: 12.6, tall: { y: 1.5, d: 20 } }, RING: Focus = { x: 0, y: 1.4, z: .8, d: 12.4, yaw: 0, pitch: .46, tall: { d: 20.5, y: 1 } };
const join = (...l: (Both | null | undefined | false)[]): Both => { const all = l.filter(Boolean) as Both[]; return V(all.map(b => b.vi).join(' '), all.map(b => b.en).join(' ')); };
const cue = (key: string): Both => V(lineOf(key), lineOf(key));
const quoted = (b: Both): Both => V(`“${b.vi}”`, `“${b.en}”`);

/** The step for one bite. */
export function summon(b: Bite, won: readonly string[], o: Show, choices: number): Step {
  const z: Quiz = pose(b, o.known, won, facts, rng, choices), w = z.w, main = exact(w), c = o.craft;
  const home = (x = 1.55): void => { c.place(x, 3.5); q.look = 0; };
  const base = { who: o.who, kind: z.k, words: [w], next: o.next, apart: true, at: () => ({ x: 0, z: -1 }), watch: () => FRONT } satisfies Partial<Step>;
  /** Chinese first; what is wanted; how it goes, when help is on. */
  const text = (key: string, want: Both | null, how: Both, tip?: Both) => (): Both => join(cue(key), want, o.full() || o.tip() ? how : null, o.tip() ? tip : null);
  const py = V(`Tiếng cần tìm: ${facts.pinyin(w)}.`, `The sound you want: ${facts.pinyin(w)}.`);
  const speak = (key: string): void => { if (z.k !== 'T9') say(lineOf(key)); };
  const wrongAt = (x: number, z0: number): void => { burst(x, 2, z0, 16, GREY); };

  if (z.k === 'T5') {
    const [a, d, lent = a] = z.others, order = shuffle([{ hz: w, mean: exact(lent), lies: true }, { hz: a, mean: exact(a), lies: false }, { hz: d, mean: exact(d), lies: false }], rng);
    return {
      ...base, line: w, enter: () => { home(); order.forEach((s, i) => putBoard(i, { hz: s.hz, caption: T(s.mean) }, X(i), Z, X(i), 9, .2)); speak('bo_c_wrong'); },
      say: text('bo_c_wrong', null, V('Một tấm biển nói dối: chữ và nghĩa không khớp. Đi tới tấm đó!', 'One board lies: its word and its meaning do not match. Walk to it!')),
      go: () => order.map((s, i): Target => ({ x: X(i), z: Z + 1.1, reach: 1.15, y: 3.9, id: s.hz, words: [w], button: V('Tấm này nói dối', 'This one lies'), ...(s.lies ? { act: () => { burst(X(i), 2.2, Z, 30, GOLD); solved(w); } } : { no: join(V(`Tấm này nói thật: ${s.hz} là “${brief(s.hz).vi}”.`, `This one is honest: ${s.hz} means “${brief(s.hz).en}”.`), V('Quỷ cười hềnh hệch.', 'The Word-Eater sniggers.')), act: () => wrongAt(X(i), Z) }) })),
    };
  }
  if (z.k === 'T10') {
    const order = shuffle([w, ...z.others], rng), known = new Set<string>(), n = order.length; let last: string | undefined;
    return {
      ...base, hear: true, ears: true, max: 4, get line() { return q.done ? w : last; }, watch: () => n > 3 ? WIDER : FRONT,
      enter: () => { q.spoke = true; home(n > 3 ? 0 : 1.55); putPaper({ caption: T(main) }, 0, -3, 1.75); order.forEach((_, i) => { speakers[i].position.set(X(i, n), 0, Z + .3); speakers[i].visible = true; speakers[i].userData.on = false; }); },
      say: text('bo_c_which', quoted(main), V('Chạm vào từng chiếc đèn để nghe nó nói. Rồi chọn chiếc nói đúng từ ghi trên giấy.', 'Touch each lantern to hear its word. Then choose the one that says what the paper asks for.'), py),
      go: () => order.map((x, i): Target => {
        const at = { x: X(i, n), z: Z + 1.2, reach: 1.05, y: 3, words: [w] };
        if (!known.has(x)) return { ...at, id: `?${x}`, poor: x !== w, button: V('Chạm để nghe', 'Touch to hear'), act: () => { known.add(x); last = x; speakers[i].userData.on = true; burst(X(i, n), 2, Z + .3, 12, GOLD); say(x); paint(); } };
        return { ...at, id: x, button: V('Chọn đèn này', 'Choose this lantern'), ...(x === w ? { act: () => { burst(X(i, n), 2, Z, 30, GOLD); solved(w); } } : { no: o.gag(x), act: () => { wrongAt(X(i, n), Z); q.spoke = true; } }) };
      }),
      buttons: () => last && !q.done ? order.filter(x => known.has(x) && !q.gone.includes(x)).map((x): { text: Both; key: string; press: () => void } => { const i = order.indexOf(x); return { text: V(`♪ Đèn ${i + 1}`, `♪ Lantern ${i + 1}`), key: '', press: () => { last = x; say(x); speakers[i].userData.on = true; } }; }) : [],
    };
  }
  if (z.k === 'T9') {
    const rounds = [...z.rounds!]; let r = 0;
    const lay = (): void => putPaper({ caption: T(rounds[r].show) }, 0, -1.9, .55);
    const answer = (yes: boolean): Partial<Target> => {
      const now = rounds[r], really = about(now.say)!, last = r === rounds.length - 1;
      if (yes === now.honest) return { act: () => { if (last) { solved(now.say); return; } r++; nextRound(V('Đúng! Nghe câu nữa.', 'Right! Listen again.')); home(0); lay(); } };
      // The other answer is plain now, so something new is said instead.
      return { no: V(`Quỷ khoái chí. Nó vừa nói ${now.say} là “${really.mean.vi}”.`, `The Word-Eater is delighted. It said ${now.say}: “${really.mean.en}”.`), act: () => { rounds.splice(r + 1, 0, ...(last ? [pose(b, o.known, won, facts, rng).rounds![Math.floor(rng() * 2)]] : [])); r++; q.gone = []; home(0); c.later(.05, lay); } };
    };
    return {
      ...base, hear: true, ears: true, get line() { return rounds[r]?.say; },
      enter: () => { home(0); putBoard(0, { hz: '对' }, -3.4, Z, 0, 7); putBoard(1, { hz: '不对' }, 3.4, Z, 0, 7); lay(); },
      say: () => join(cue('bo_c_right'), o.full() || o.tip() ? V('Quỷ nói một tiếng. Tờ giấy ghi đúng nghĩa thì tới 对 (đúng), sai thì tới 不对 (sai).', 'It says something. If the paper gives its meaning, walk to 对 (right); if not, to 不对 (wrong).') : null, o.tip() ? V(`Nó vừa nói: ${about(rounds[r].say)!.py}`, `It said: ${about(rounds[r].say)!.py}`) : null),
      go: () => [{ x: -3.4, z: Z + 1, reach: 1.25, y: 3.4, id: 'yes', words: [w], button: V('Đúng', 'Right'), ...answer(true) }, { x: 3.4, z: Z + 1, reach: 1.25, y: 3.4, id: 'no', words: [w], button: V('Sai', 'Wrong'), ...answer(false) }],
    };
  }
  if (z.k === 'T2') {
    const mine = tonesOf(facts.pinyin(w)), rest = shuffle(([1, 2, 3, 4] as Tone[]).filter(t => t !== mine[0]), rng).slice(0, 2), shapes = shuffle([mine, ...rest.map((t): Tone[] => [t])], rng), size = innerHeight > innerWidth ? 1.9 : 2.2;
    return {
      ...base, hear: true, ears: true, line: w,
      enter: () => { home(); shapes.forEach((s, i) => putRibbon(s, 'pick', X(i), 2.1, Z, size, { turn: 0 })); },
      say: text('bo_c_which', null, V('Nghe rồi đi tới làn gió có hình giống giọng nói.', 'Listen, then walk to the wind that has the shape of the voice.'), V(`Từ này là “${brief(w).vi}”.`, `The word means “${brief(w).en}”.`)),
      go: () => shapes.map((s, i): Target => ({ x: X(i), z: Z + .9, reach: 1.15, y: 4, id: shapeKey(s), words: [w], button: V('Hình này', 'This shape'), ...(s === mine ? { act: () => solved() } : { no: V(`Hình này là “${toned(facts.pinyin(w), s[0])}”, Quỷ hát theo, lạc giọng khủng khiếp. Nghe lại nhé.`, `This shape is “${toned(facts.pinyin(w), s[0])}”. The Word-Eater sings along, badly out of tune. Listen again.`), act: () => wrongAt(X(i), Z) }) })),
    };
  }
  if (z.k === 'T1') {
    const order = shuffle([w, ...z.others], rng); let busy = false;
    const lay = (): void => order.forEach((x, i) => { if (q.gone.includes(x)) glyphs[i].visible = false; else putGlyph(i, x, X(i), 2.05, Z + .1, 1.75); });
    const become = (x: string, i: number, right: boolean): void => { busy = true; glyphs[i].visible = false; say(x); o.plank(x, right, () => { busy = false; if (right) solved(w); else { home(); lay(); } paint(); }); };
    return {
      ...base, line: w, enter: () => { home(); lay(); putPaper({ caption: T(main) }, 0, -3.1, 1.35); speak('bo_c_you'); },
      say: text('bo_c_you', quoted(main), V('Cầu thiếu một tấm ván. Đi tới chữ có nghĩa ghi trên giấy: Ngộ Không sẽ biến thành chữ đó.', 'The bridge lacks a plank. Walk to the character that means what the paper says: Wukong will turn into it.')),
      go: () => busy ? [] : order.map((x, i): Target => ({ x: X(i), z: Z + .2, reach: 1.05, y: 3.9, id: x, words: [w], button: V('Biến thành chữ này', 'Turn into this'), ...(x === w ? { act: () => become(x, i, true) } : { no: join(o.gag(x), V('Tõm!', 'Splash!')), act: () => become(x, i, false) }) })),
    };
  }
  if (z.k === 'T4') {
    const h = hunt({ chars: shuffle([w, ...z.others], rng), seek: [w], ring: { x: 0, z: 1.5, r: 3.6 }, ask: () => main, wrong: ch => o.gag(ch) });
    return {
      ...base, ...h, words: [w], line: w, watch: () => RING, enter: () => { home(0); h.enter!(); putPaper({ caption: T(main) }, 0, -3.1, .9); speak('bo_c_where'); }, go: () => h.go!().map(t => ({ ...t, words: [w] })),
      say: text('bo_c_where', quoted(main), V('Mấy chữ chạy tán loạn. Đuổi theo và bắt chữ có nghĩa ghi trên giấy!', 'The characters are running about. Chase the one that means what the paper says!')),
    };
  }
  if (z.k === 'T3') {
    const how = V('Nhặt hai mảnh ghép lại thành chữ có nghĩa ghi trên giấy.', 'Pick up two parts that make the word on the paper.');
    if (SPLIT[w]) {
      const f = forge({ rounds: [{ ch: w, word: w, stray: strayParts(w, 2, Math.floor(rng() * 9)), say: main }], where: (i, n) => ({ x: X(i, n) * .92, z: .5 }), anvil: { x: 0, y: 3.4, z: -1.6, turn: 0 }, size: 1.35, again: () => home(0) });
      return { ...base, ...f, words: [w], line: w, enter: () => { home(0); f.enter!(); putPaper({ caption: T(main) }, 0, -3.2, 1.5); speak('bo_c_word'); }, onSolved: clearHall, watch: () => WIDER, say: text('bo_c_word', quoted(main), how) };
    }
    // Parts of other words lie beside the right two, but none that would make a word meaning the same.
    const [a, d] = facts.parts(w)!, spare = [...new Set(WORDS.flatMap(x => [x[0], x.slice(1)]))].filter(p => p !== a && p !== d && ![a, d].some(x => { const m = mix(x, p); return m.known && sameWord(m.word, w, facts); }));
    const list = shuffle([a, d, ...shuffle(spare, rng).slice(0, 2)], rng); let held: number | null = null;
    const board = (): void => putBoard(3, { hz: (held === null ? '□' : list[held]) + '□' }, 0, -2.4, 0, 9, 1.3), lay = (): void => { list.forEach((p, i) => putGlyph(i, p, X(i, 4), 1.05, .4, 1.4)); if (held !== null) glyphs[held].visible = false; board(); };
    return {
      ...base, line: w, max: 4, watch: () => WIDER, enter: () => { home(0); held = null; lay(); speak('bo_c_word'); }, say: text('bo_c_word', quoted(main), how),
      go: () => list.flatMap((p, i): Target[] => {
        if (i === held) return [];
        const at = { x: X(i, 4), z: .4, reach: 1.05, y: 2.9, id: `${p}${i}`, words: [w] };
        if (held === null) return [{ ...at, button: V('Nhặt mảnh này', 'Pick this up'), poor: p !== a && p !== d, act: () => { held = i; say(p); sfx.good(); lay(); paint(); } }];
        const h = list[held], m = mix(h, p), ok = m.word === w;
        if (ok) return [{ ...at, button: V('Ghép vào', 'Join it'), act: () => { putBoard(3, { hz: w }, 0, -2.4, 0, 9, 1.3); glyphs[i].visible = false; burst(0, 3, -2.4, 40, GOLD); solved(w); } }];
        const real = m.known ? facts.mean(m.word) : m.real;
        return [{ ...at, button: V('Ghép vào', 'Join it'), id: `${p}${i}+`, no: real ? V(`${m.word} là “${real.vi}”: từ có thật! Nhưng ta cần “${brief(w).vi}”.`, `${m.word} is “${real.en}”: a real word! But we need “${brief(w).en}”.`) : V(`${h} và ${p} bật tung ra, Quỷ hứng một mảnh vào mũi. Ta cần “${brief(w).vi}”.`, `${h} and ${p} fly apart, and one lands on the Word-Eater’s nose. We need “${brief(w).en}”.`), act: () => { held = null; q.gone = []; burst(0, 2.5, -2, 18, GREY); lay(); home(0); } }];
      }),
    };
  }
  if (z.k === 'T14') {
    const { a, b: twin, at } = z.twin!, n = a.words.length, claim = V(`Bát Giới đọc to: “Câu này nghĩa là: ${twin.mean.vi}”`, `Pigsy reads it out: “This says: ${twin.mean.en}”`);
    return {
      ...base, who: 'pigsy', line: a.zh, max: 4, watch: () => n > 3 ? WIDER : FRONT, enter: () => { home(n % 2 ? 1.55 : 0); a.words.forEach((x, i) => putBoard(i, { hz: x }, X(i, n), Z, X(i, n), 9, .2)); speak('bo_c_wrong'); },
      say: text('bo_c_wrong', claim, V('Hắn hiểu sai đúng một từ. Đi tới từ đó!', 'He got exactly one word wrong. Walk to it!')),
      go: () => a.words.map((x, i): Target => ({ x: X(i, n), z: Z + 1, reach: 1.05, y: 3.6, id: `${x}${i}`, words: [w], button: V('Hắn sai ở từ này', 'He got this one wrong'), ...(i === at ? { act: () => { burst(X(i, n), 2, Z, 30, GOLD); solved(a.zh); } } : { no: V(`“${x} thì ta hiểu đúng mà!” Bát Giới phụng phịu. Quỷ vỗ tay cho hắn.`, `“But I got ${x} right!” Pigsy sulks. The Word-Eater claps for him.`), act: () => wrongAt(X(i, n), Z) }) })),
    };
  }
  if (z.k === 'T6') {
    const s = z.sentence!, holes = z.holes!; let got: string[] = [], still = false;
    const all = holes.map(h => s.words[h.at]), filled = (): string => s.words.map((x, i) => { const n = holes.findIndex(h => h.at === i); return n < 0 ? x : got[n] ?? '□'.repeat([...x].length > 1 ? 2 : 1); }).join('');
    const lay = (): void => { clearProps(); q.gone = []; if (got.length < holes.length) holes[got.length].boards.forEach((x, i) => putBoard(i, { hz: x }, X(i), Z + .2, X(i), 9)); putBoard(3, { hz: filled() }, 0, -2.6, 0, 9, 2.1); };
    const again = (): void => { got = []; still = false; lay(); home(); };
    return {
      ...base, who: 'pigsy', words: [w, ...all.filter(x => x !== w)], line: s.zh, enter: () => { again(); speak('bo_c_say'); }, watch: () => ({ ...FRONT, y: 2.2, d: 12.4, tall: { y: 1.9, d: 18 } }),
      say: () => join(text('bo_c_say', quoted(s.mean), V('Chọn từng từ cho đúng câu này. Bát Giới sẽ làm y như bạn nói.', 'Choose word by word to say this. Pigsy will do exactly what you say.'), V(`Câu cần nói: ${about(s.zh)!.py}`, `What to say: ${about(s.zh)!.py}`))(), q.done ? null : V(filled(), filled())),
      go: () => still || got.length >= holes.length ? [] : holes[got.length].boards.map((x, i): Target => {
        const n = got.length, now = [...got, x], at = { x: X(i), z: Z + 1.3, reach: 1.15, y: 3.3, id: x, button: V('Chọn từ này', 'Take this one') };
        if (n < holes.length - 1) return { ...at, poor: now.some((y, k) => y !== all[k]), act: () => { got = now; if (recorded(x)) say(x); sfx.good(); burst(X(i), 1.8, Z, 14, GOLD); lay(); home(); paint(); } };
        if (now.every((y, k) => y === all[k])) return { ...at, act: () => { got = now; lay(); burst(0, 4, -2.6, 40, GOLD); solved(s.zh); } };
        const off = now.findIndex((y, k) => y !== all[k]), said = s.words.map((y, k) => { const h = holes.findIndex(v => v.at === k); return h < 0 ? y : now[h]; }).join('');
        return { ...at, words: all.filter((y, k) => now[k] !== y), no: join(V(`Bạn vừa nói: ${said}.`, `You said: ${said}.`), o.gag(now[off])), act: () => { got = now; still = true; lay(); c.later(2.6, again); } };
      }),
    };
  }
  if (z.k === 'T7') {
    const three = shuffle([w, ...z.others], rng), at = (i: number): [number, number] => [X(i), Z + .9];
    const step = byEar(c, {
      who: o.who, kind: 'T7', words: three, from: [1.55, 3.5], next: '', say: V('', ''), after: () => V('', ''), watch: FRONT, folk: [[0, -3.6], [0, -3.6], [0, -3.6], [0, -3.6]],
      spots: Object.fromEntries(three.map((x, i) => [x, { x: at(i)[0], z: at(i)[1], y: 3.8, button: V('Hứng ở đây', 'Catch it here') }])),
      enter: () => three.forEach((x, i) => putBoard(i, { caption: T(exact(x)) }, X(i), Z, X(i), 9, .2)),
      rounds: () => z.calls!.map((x): Heard => ({ line: x, need: x, words: [x], win: () => {}, next: V('Hứng được rồi! Ợ... lại một chữ nữa!', 'Got it! Hic... here comes another!'), wrong: id => join(V(`Quỷ nấc ra ${x}, “${brief(x).vi}”.`, `It hiccupped ${x}, “${brief(x).en}”.`), o.gag(id)) })),
    });
    const hiccup = V('Quỷ no quá, nấc ra từng chữ. Nghe chữ, rồi chạy tới tấm biển có nghĩa của nó, trước khi nó nuốt lại!', 'It is so full that it hiccups words. Hear one, then run to the board with its meaning before it is swallowed again!');
    return Object.defineProperties({ ...base, ...step, kind: 'T7', label: V('Hứng chữ', 'Catch the Words'), next: o.next, words: three, who: o.who, say: () => join(cue('bo_c_which'), o.full() || o.tip() ? hiccup : null, o.tip() && step.line ? V(`Nó vừa nói: ${facts.pinyin(step.line)}`, `It said: ${facts.pinyin(step.line)}`) : null) } as Step, { line: { get: () => step.line, enumerable: true }, after: { value: undefined, enumerable: true, writable: true, configurable: true } });
  }

  // ---- From memory: the sheet lies open ----------------------------------------------------------------------------------------------
  const chars = [...w], only = Object.fromEntries(chars.filter(ch => !short(ch)).map(ch => [ch, PARTS[ch]])), partly = chars.some(ch => !short(ch));
  const sheet = { ...base, apart: false, watch: undefined, aside: true, line: w, focus: (): Focus => ({ x: 0, y: z.k === 'T13' ? 1.3 : 2.1, z: Z - .4, d: 6.8, side: .2, yaw: 0, pitch: .14, tall: { d: z.k === 'T13' ? 5.8 : 6.4 } }), at: () => ({ x: 0, z: Z }) } satisfies Partial<Step>;
  const some = partly ? V('Chỉ viết phần còn thiếu.', 'Write only what is missing.') : null;
  if (z.k === 'T12') {
    const s = z.sentence!, hole = s.zh.replace(w, '□'.repeat(chars.length));
    return { ...sheet, line: s.zh, pad: { text: w, rounds: ['blank'], only }, enter: () => { c.place(3.6, .8); putPaper({ hz: hole.replace(/[。！？，]/g, ''), caption: T(s.mean) }, 0, Z - .4, .35); speak('bo_c_word'); }, say: text('bo_c_word', null, join(V('Câu này bị cắn mất một chỗ. Viết lại từ trí nhớ.', 'A bite is missing from this sentence. Write it back from memory.'), some)) };
  }
  if (z.k === 'T13') return {
    ...sheet, pad: { text: w, rounds: ['blank'], only }, enter: () => { c.place(3.6, .8); if (THINGS[w]) putProp(THINGS[w], 0, Z - .4); else putStick(0, w, 0, Z - .4); speak('bo_c_this'); },
    say: text('bo_c_this', COUNT.has(w) ? V('Có mấy quả?', 'How many are there?') : null, join(COUNT.has(w) ? V('Đếm, rồi viết số đó từ trí nhớ.', 'Count them, then write the number from memory.') : V('Không ai nói gì. Viết tên của nó từ trí nhớ.', 'Nobody says a word. Write its name from memory.'), some)),
  };
  return {
    ...sheet, pad: { text: w, rounds: ['fade'], only }, enter: () => { c.place(3.6, .8); putPaper({ caption: T(main) }, 0, Z - .4, .35); },
    say: text('bo_c_word', quoted(main), join(V('Nhìn nhanh! Quỷ sắp liếm sạch mực. Rồi viết lại từ trí nhớ.', 'Look quickly! The Word-Eater is about to lick the ink off. Then write it from memory.'), some)),
  };
}

/** A syllable with another tone, as pinyin writes it: mǎi with the fourth is mài. */
function toned(py: string, t: number): string {
  const bare = py.normalize('NFD').replace(/[\u0300\u0301\u0304\u030c]/g, ''), mark = ['', '\u0304', '\u0301', '\u030c', '\u0300'][t], at = /[ae]/.exec(bare)?.index ?? (bare.includes('ou') ? bare.indexOf('o') : Math.max(...['i', 'o', 'u'].map(v => bare.lastIndexOf(v))));
  const end = bare.slice(at + 1).startsWith('\u0308') ? at + 2 : at + 1; return (bare.slice(0, end) + mark + bare.slice(end)).normalize('NFC');
}
