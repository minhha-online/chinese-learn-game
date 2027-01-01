// E09B (docs/learning-efficiency.md, E09): rosters for the rematch, and what any deal for them must keep. It calls no dealer.

export interface Kind { skill: 'read' | 'listen' | 'write'; /** Wrong choices it needs standing beside the answer. */ others: number }
export interface Candidate { wordId: string; weakness: number; kinds: string[]; /** Known words that can stand as wrong choices. */ distractors: string[] }
export interface Roster {
  caseId: string;
  seed: number;
  locale: 'vi' | 'en';
  input: {
    bossComplete: boolean;
    candidates: Candidate[];
    skillEvidence: { wordId: string; skill: string; misses: number }[];
    knownIds: string[];
    capabilities: { sound: boolean; writing: boolean };
    priorKinds: string[];
  };
  actions: string[];
  /** rounds: how many questions; 0 for the replay alone. */
  expected: { rounds: number; firstWord?: string; skill?: string };
}

/** The questions a deal for this roster may hold. */
export function legal(r: Roster, kinds: Readonly<Record<string, Kind>>): { wordId: string; kind: string }[] {
  const { capabilities: c, knownIds } = r.input;
  if (!r.input.bossComplete) return [];
  return r.input.candidates.filter(w => knownIds.includes(w.wordId)).flatMap(w => w.kinds
    .filter(k => kinds[k] && (kinds[k].skill !== 'listen' || c.sound) && (kinds[k].skill !== 'write' || c.writing))
    .map(kind => ({ wordId: w.wordId, kind })));
}

export const SITUATIONS = ['first-visit', 'strong-read-weak-write', 'no-sound', 'one-word', 'all-mastered', 'repeated-misses'] as const;

export function check(rosters: readonly Roster[], kinds: Readonly<Record<string, Kind>>): string[] {
  const out: string[] = [];
  for (const s of SITUATIONS) if (!rosters.some(r => r.caseId === s)) out.push(`no roster for ${s}`);
  if (new Set(rosters.map(r => r.caseId)).size !== rosters.length) out.push('a case id is used twice');
  for (const r of rosters) {
    const say = (text: string): void => { out.push(`${r.caseId}: ${text}`); };
    const known = new Set(r.input.knownIds);
    if (r.input.candidates.length !== new Set(r.input.candidates.map(c => c.wordId)).size) say('a word twice');
    for (const c of r.input.candidates) {
      for (const d of c.distractors) if (!known.has(d) || d === c.wordId) say(`${c.wordId}: ${d} cannot stand beside it`);
      if (new Set(c.distractors).size !== c.distractors.length) say(`${c.wordId}: a distractor twice`);
      for (const k of c.kinds) {
        if (!kinds[k]) say(`${c.wordId}: no kind ${k}`);
        else if (c.distractors.length < kinds[k].others) say(`${c.wordId}: ${k} needs ${kinds[k].others} wrong choices`);
      }
    }
    const can = legal(r, kinds), n = r.expected.rounds;
    if (n > Math.min(3, can.length)) say(`expects ${n} rounds from ${can.length} questions`);
    if (n === 0 && can.length && r.input.bossComplete) say('expects nothing though something can be asked');
    if (r.expected.firstWord && !can.some(q => q.wordId === r.expected.firstWord)) say('the first word cannot be asked');
    if (r.expected.skill && !can.some(q => q.wordId === r.expected.firstWord && kinds[q.kind].skill === r.expected.skill)) say('the skill cannot be asked of the first word');
  }
  return out;
}
