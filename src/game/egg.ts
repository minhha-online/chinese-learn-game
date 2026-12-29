// Who Ate the Egg? (Stage 7), the rules only: which questions the boards can build, what each suspect answers, what is true in
// the house, and which clues leave one thief. src/stages/egg.ts puts it in the world.

export type Suspect = 'pigsy' | 'cat' | 'dog' | 'dad';
export const SUSPECTS: readonly Suspect[] = ['pigsy', 'cat', 'dog', 'dad'];

// ---- The questions ----------------------------------------------------------------------------------------------------
/** The boards of the two interrogations, one row after the other. After the third the player adds 吗 or asks at once. */
export const SLOTS = {
  first: [['你', '谁', '鸡蛋'], ['在', '有'], ['哪儿', '什么', '鸡蛋']],
  second: [['你', '谁', '杯子里'], ['有', '吃', '吃了', '看见了'], ['谁', '什么', '鸡蛋']],
} as const satisfies Record<string, readonly (readonly string[])[]>;
export type Round = keyof typeof SLOTS;

/** What the boards came to.
 *  ask: a question anyone can answer. odd: said correctly, but nobody can make sense of it. tell: a statement, as 吗 is missing.
 *  any: 什么 or 谁 as the object, with 吗: good Chinese for “anything” or “anyone”, a yes-or-no question that brings no clue.
 *  double: 吗 after 哪儿, or after a sentence that 谁 begins: these ask already. place: 在 with no place after it. where: 哪儿 with no 在 before it.
 *  inside: a place that eats or sees. about: the word that was misused. */
export type Verdict = { kind: 'ask'; q: string } | { kind: 'odd' | 'any' } | { kind: 'tell' | 'double' | 'place' | 'where' | 'inside'; about: string };

/** Judges a sentence of three boards, with or without 吗. */
export function judge([who, verb, what]: readonly string[], ma: boolean): Verdict {
  if (verb === '在' && what !== '哪儿') return { kind: 'place', about: '在' };
  if (what === '哪儿' && verb !== '在') return { kind: 'where', about: '哪儿' };
  if (who === '杯子里' && verb !== '有') return { kind: 'inside', about: '里' };
  const asks = who === '谁' || what === '谁' || what === '什么' || what === '哪儿';
  if (ma && (who === '谁' || what === '哪儿')) return { kind: 'double', about: '吗' };
  if (who === '鸡蛋' && verb === '有') return { kind: 'odd' };
  if (asks && ma) return { kind: 'any' };
  if (what === '谁' && who !== '杯子里' && (verb === '有' || verb === '吃' || (verb === '吃了' && who === '谁'))) return { kind: 'odd' };
  if (!asks && !ma) return { kind: 'tell', about: '吗' };
  return { kind: 'ask', q: `${who}${verb}${what}${ma ? '吗' : ''}？` };
}

// ---- The answers, by the key of the line (data/stages/egg_lines.json) -------------------------------------------------------
const all = (key: string): Record<Suspect, string> => ({ pigsy: key, cat: key, dog: key, dad: key });
const HAS = { pigsy: 'eg_a_two', cat: 'eg_a_water', dog: 'eg_a_one', dad: 'eg_a_cup' }, WHERE = { pigsy: 'eg_a_home', cat: 'eg_a_under', dog: 'eg_a_out', dad: 'eg_a_home' };
const EATS = { pigsy: 'eg_a_eatbuns', cat: 'eg_a_tasty', dog: 'eg_a_eatbuns', dad: 'eg_a_loves' }, ATE = { pigsy: 'eg_a_ate2', cat: 'eg_a_nothing', dog: 'eg_a_nothing', dad: 'eg_a_nothing' };
const EGGS = { pigsy: 'eg_a_loves', cat: 'eg_a_noeggs', dog: 'eg_a_loves', dad: 'eg_a_loves' };
const MET = { pigsy: 'eg_a_sawdog', cat: 'eg_a_sawdad', dog: 'eg_a_sawpig', dad: 'eg_a_sawpig2' }, SAW = { pigsy: 'eg_a_saw5', cat: 'eg_a_sawegg', dog: 'eg_a_saw5', dad: 'eg_a_saw5' }, SAWEGG = { pigsy: 'eg_a_notseen', cat: 'eg_a_seen', dog: 'eg_a_notseen', dad: 'eg_a_notseen' };
/** What each suspect answers to each question the boards can build. */
export const ANSWERS: Readonly<Record<string, Readonly<Record<Suspect, string>>>> = {
  '你在哪儿？': WHERE, '谁在哪儿？': WHERE, '你有什么？': HAS, '谁有什么？': HAS,
  '你有鸡蛋吗？': { pigsy: 'eg_a_no2', cat: 'eg_a_havenot', dog: 'eg_a_havenot', dad: 'eg_a_havenot' },
  '谁有鸡蛋？': { pigsy: 'eg_a_havenot', cat: 'eg_a_havenot', dog: 'eg_a_havenot', dad: 'eg_a_pighas' },
  '鸡蛋在哪儿？': { pigsy: 'eg_table_noegg', cat: 'eg_cup_thing', dog: 'eg_a_noegg', dad: 'eg_a_pighas' },
  '你吃什么？': EATS, '谁吃什么？': EATS, '你吃鸡蛋吗？': EGGS, '谁吃鸡蛋？': EGGS, '你吃了谁？': all('eg_a_nobody'),
  '你吃了什么？': ATE, '谁吃了什么？': ATE, '你吃了鸡蛋吗？': all('eg_a_didnot'),
  '谁吃了鸡蛋？': { pigsy: 'eg_a_dunno', cat: 'eg_a_secret', dog: 'eg_a_dunno', dad: 'eg_a_pigate' },
  '你看见了谁？': MET, '谁看见了谁？': MET, '你看见了什么？': SAW, '谁看见了什么？': SAW, '你看见了鸡蛋吗？': SAWEGG, '谁看见了鸡蛋？': SAWEGG,
  '杯子里有谁？': all('eg_a_empty'),
  '杯子里有什么？': { pigsy: 'eg_a_dunno', cat: 'eg_cup_thing', dog: 'eg_a_dunno', dad: 'eg_a_tea' },
  '杯子里有鸡蛋吗？': { pigsy: 'eg_a_dunno', cat: 'eg_a_secret', dog: 'eg_a_dunno', dad: 'eg_a_tea' },
};

// ---- What is true ---------------------------------------------------------------------------------------------------------
type Claim = readonly [about: string, what: string, thing?: string, count?: number];
/** The house that morning, and the night before. */
export const TRUTH = {
  at: { pigsy: '家里', cat: '桌子下', dog: '外边', dad: '家里', cup: '椅子上' } as Record<string, string>,
  has: { pigsy: { 包子: 2 }, cat: { 水: 1 }, dog: { 包子: 1 }, dad: { 杯子: 1 } } as Record<string, Record<string, number>>,
  ate: { pigsy: { 包子: 2 }, cat: {}, dog: {}, dad: { 鸡蛋: 1 } } as Record<string, Record<string, number>>,
  eats: { pigsy: ['包子', '鸡蛋'], cat: ['好吃的'], dog: ['包子', '鸡蛋'], dad: ['包子', '鸡蛋'] } as Record<string, string[]>,
  saw: { pigsy: { dog: 1, 包子: 5 }, cat: { dad: 1, 鸡蛋: 1 }, dog: { pigsy: 1, 包子: 5 }, dad: { pigsy: 1, 包子: 5, 鸡蛋: 1 } } as Record<string, Record<string, number>>,
  inside: { 杯子里: ['东西', '蛋壳'], 桌子上: [], 外边: ['dog', '包子'] } as Record<string, string[]>,
  /** Who knows who did it. */
  knows: ['cat', 'dad'],
};
/** Whether one thing said is true. */
export function holds([about, what, thing = '', count]: Claim): boolean {
  const n = (r: Record<string, number>): boolean => count === undefined ? thing in r : r[thing] === count, T = TRUTH;
  switch (what) {
    case 'at': return T.at[about] === thing;
    case 'has': return n(T.has[about]);
    case 'has not': return !(thing in T.has[about]);
    case 'eats': return T.eats[about].includes(thing);
    case 'eats not': return !T.eats[about].includes(thing);
    case 'ate': return n(T.ate[about]);
    case 'ate not': return thing ? !(thing in T.ate[about]) : !Object.keys(T.ate[about]).length;
    case 'saw': return n(T.saw[about]);
    case 'saw not': return !(thing in T.saw[about]);
    case 'holds': return T.inside[about].includes(thing);
    case 'holds not': return !T.inside[about].includes(thing);
    case 'knows': return T.knows.includes(about);
    case 'knows not': return !T.knows.includes(about);
    default: throw new Error(`no such claim: ${what}`);
  }
}
/** What a line claims, when this one says it. */
export const CLAIMS: Readonly<Record<string, (me: Suspect) => readonly Claim[]>> = {
  eg_a_home: me => [[me, 'at', '家里']], eg_a_under: me => [[me, 'at', '桌子下']], eg_a_out: me => [[me, 'at', '外边']],
  eg_a_two: me => [[me, 'has', '包子', 2]], eg_a_water: me => [[me, 'has', '水']], eg_a_one: me => [[me, 'has', '包子', 1]], eg_a_cup: me => [[me, 'has', '杯子', 1]],
  eg_a_no2: me => [[me, 'has not', '鸡蛋'], [me, 'has', '包子', 2]], eg_a_havenot: me => [[me, 'has not', '鸡蛋']], eg_a_pighas: () => [['pigsy', 'has', '鸡蛋']],
  eg_a_noegg: () => [['外边', 'holds not', '鸡蛋']], eg_table_noegg: () => [['桌子上', 'holds not', '鸡蛋']], eg_cup_thing: () => [['杯子里', 'holds', '东西']],
  eg_a_eatbuns: me => [[me, 'eats', '包子']], eg_a_tasty: me => [[me, 'eats', '好吃的']], eg_a_loves: me => [[me, 'eats', '鸡蛋']], eg_a_noeggs: me => [[me, 'eats not', '鸡蛋']],
  eg_a_nobody: me => [[me, 'ate not', '人']], eg_a_ate2: me => [[me, 'ate', '包子', 2]], eg_a_nothing: me => [[me, 'ate not']], eg_a_didnot: me => [[me, 'ate not', '鸡蛋']],
  eg_a_sawdog: me => [[me, 'saw', 'dog']], eg_a_sawdad: me => [[me, 'saw', 'dad']], eg_a_sawpig: me => [[me, 'saw', 'pigsy'], ['pigsy', 'ate', '包子']], eg_a_sawpig2: me => [[me, 'saw', 'pigsy']],
  eg_a_saw5: me => [[me, 'saw', '包子', 5]], eg_a_sawegg: me => [[me, 'saw', '鸡蛋', 1]], eg_a_notseen: me => [[me, 'saw not', '鸡蛋']], eg_a_seen: me => [[me, 'saw', '鸡蛋']],
  eg_a_dunno: me => [[me, 'knows not']], eg_a_secret: me => [[me, 'knows']], eg_a_pigate: () => [['pigsy', 'ate', '鸡蛋']], eg_a_empty: () => [['杯子里', 'holds not', '人']], eg_a_tea: () => [['杯子里', 'holds', '茶']],
  eg_cup_table: () => [['cup', 'at', '桌子上']],
};
/** Whether this one lies when they say this line. */
export const lies = (who: Suspect, line: string): boolean => !CLAIMS[line](who).every(holds);

// ---- The clues ------------------------------------------------------------------------------------------------------------
/** A clue: who said it, any of the lines that say it, and who can still be the thief when it is known. */
export interface Clue { id: string; who: Suspect; lines: readonly string[]; leaves: readonly Suspect[] }
/** What each interrogation is after. */
export const CLUES: Readonly<Record<Round, readonly Clue[]>> = {
  first: [
    { id: 'buns', who: 'pigsy', lines: ['eg_a_no2', 'eg_a_havenot'], leaves: SUSPECTS }, // what he has not now, he may have eaten
    { id: 'cup', who: 'dad', lines: ['eg_a_cup'], leaves: SUSPECTS },
    { id: 'thing', who: 'cat', lines: ['eg_cup_thing'], leaves: SUSPECTS },
  ],
  second: [
    { id: 'ate', who: 'pigsy', lines: ['eg_a_ate2'], leaves: SUSPECTS },
    { id: 'alibi', who: 'dog', lines: ['eg_a_sawpig'], leaves: ['cat', 'dad'] }, // Pigsy and the dog were outside together
    { id: 'night', who: 'cat', lines: ['eg_a_sawdad'], leaves: SUSPECTS },
    { id: 'tea', who: 'dad', lines: ['eg_a_tea'], leaves: SUSPECTS },
  ],
};
/** What the player sees in the cup: the shell, peeled off in neat pieces. Paws cannot do that. */
export const SHELL: readonly Suspect[] = ['pigsy', 'dad'];
/** Who can still be the thief, by the clues found and with or without a look into the cup. */
export const stillPossible = (found: readonly string[], shell: boolean): Suspect[] =>
  [...CLUES.first, ...CLUES.second].filter(c => found.includes(c.id)).reduce<Suspect[]>((left, c) => left.filter(s => c.leaves.includes(s)), SUSPECTS.filter(s => !shell || SHELL.includes(s)));

/** The clue in an answer, if it is one this round is after. */
export const clueIn = (round: Round, who: Suspect, line: string): Clue | undefined => CLUES[round].find(c => c.who === who && c.lines.includes(line));
/** The clues this round is still after. */
export const missing = (round: Round, found: readonly string[]): Clue[] => CLUES[round].filter(c => !found.includes(c.id));

/** Whether what is on the boards so far can still become a question that gives a missing clue. */
export function promising(round: Round, got: readonly string[], ma: boolean | null, found: readonly string[]): boolean {
  const [a, b, c] = SLOTS[round] as readonly (readonly string[])[], fits = (i: number, w: string): boolean => i >= got.length || got[i] === w, open = missing(round, found);
  return a.some(x => fits(0, x) && b.some(y => fits(1, y) && c.some(z => fits(2, z) && [true, false].some(m => {
    if (ma !== null && ma !== m) return false;
    const v = judge([x, y, z], m);
    return v.kind === 'ask' && open.some(o => o.lines.includes(ANSWERS[v.q][o.who]));
  }))));
}

// ---- The scene: 在 and 有 ---------------------------------------------------------------------------------------------------
const PLACES = ['桌子下', '椅子上', '外边', '杯子里', '杯子下'];
/** What an order about where things are does to the world. right: a thing is put in a place. upside: 桌子下在猫, the place is at the
 *  thing. owns: 猫有桌子下, the thing owns the place. same: two things or two places. */
export type Arranged = { kind: 'right' | 'upside' | 'owns'; thing: string; place: string } | { kind: 'same'; thing: string; place: string };
export function arrange([a, verb, b]: readonly string[]): Arranged {
  const pa = PLACES.includes(a), pb = PLACES.includes(b);
  if (pa === pb) return { kind: 'same', thing: a, place: b };
  const [thing, place] = pa ? [b, a] : [a, b];
  return { kind: pb === (verb === '在') ? 'right' : pb ? 'owns' : 'upside', thing, place };
}
/** The words an order used wrongly: 在 or 有 when it is turned round, else the place or the thing that is not the one wanted. */
export function misplaced(got: readonly string[], thing: string, place: string): string[] {
  const r = arrange(got);
  if (r.kind === 'upside') return ['在'];
  if (r.kind === 'owns') return ['有'];
  return [...new Set([got[0], got[2]])].filter(w => w !== thing && w !== place).concat(r.kind === 'same' && got[0] === got[2] ? [got[0]] : []);
}
