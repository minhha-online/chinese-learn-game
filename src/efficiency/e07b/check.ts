// E07B (docs/learning-efficiency.md, E07): walks the two clue chains on a small map with locked paths and missing things.
// It calls no quest code.

export interface Both { vi: string; en: string }
export interface Clue { id: string; needsStage: number; needsWords: string[]; landmark: string; zh: string; words: string[]; hint: Both; altAction: Both; next?: string }
export interface Chain { id: string; start: string; ending: Both; clues: Clue[] }
export interface Map_ { places: string[]; /** [from, to, stage that opens the path]. Paths run both ways. */ paths: [string, string, number?][]; returnPoint: string }

/** Where a player who has finished these stages can walk to from the return point. */
export function reach(map: Map_, stages: readonly number[], missing: readonly string[] = []): Set<string> {
  const seen = new Set<string>(missing.includes(map.returnPoint) ? [] : [map.returnPoint]);
  for (let grew = true; grew;) {
    grew = false;
    for (const [a, b, gate] of map.paths) {
      if (gate !== undefined && !stages.includes(gate)) continue;
      for (const [x, y] of [[a, b], [b, a]]) if (seen.has(x) && !seen.has(y) && !missing.includes(y)) { seen.add(y); grew = true; }
    }
  }
  return seen;
}

/** Is a chain offered: every clue's stage done, its words known and its place within reach. */
export function offered(map: Map_, chain: Chain, stages: readonly number[], known: readonly string[], missing: readonly string[] = []): boolean {
  const open = reach(map, stages, missing);
  return chain.clues.every(c => stages.includes(c.needsStage) && c.needsWords.every(w => known.includes(w)) && open.has(c.landmark));
}

export function check(map: Map_, chains: readonly Chain[], words: ReadonlySet<string>): string[] {
  const out: string[] = [];
  if (chains.length !== 2) out.push('needs two chains');
  for (const chain of chains) {
    const say = (text: string): void => { out.push(`${chain.id}: ${text}`); };
    if (chain.clues.length !== 2) say('needs two clues');
    // The chain from its start: each clue once, to an ending.
    const seen: string[] = [];
    for (let id: string | undefined = chain.start; id; id = chain.clues.find(c => c.id === id)?.next) {
      if (seen.includes(id)) { say(`goes round at ${id}`); break; }
      if (!chain.clues.some(c => c.id === id)) { say(`no clue ${id}`); break; }
      seen.push(id);
    }
    for (const c of chain.clues) if (!seen.includes(c.id)) say(`${c.id} is never come to`);
    if (!chain.ending.vi || !chain.ending.en) say('no ending');
    for (const c of chain.clues) {
      if (!map.places.includes(c.landmark)) say(`${c.id}: no such place`);
      if (!c.hint.vi || !c.hint.en || !c.altAction.vi || !c.altAction.en) say(`${c.id}: a language is missing`);
      if (!c.needsWords.length) say(`${c.id}: needs no words to read`);
      for (const w of [...c.words, ...c.needsWords]) if (!words.has(w)) say(`${c.id}: ${w} is not in the word lists`);
      if (c.words.join('') !== c.zh.replace(/[^\p{Script=Han}]/gu, '')) say(`${c.id}: words do not spell the clue`);
      for (const w of c.needsWords) if (!c.words.includes(w)) say(`${c.id}: asks for ${w}, which is not in the clue`);
    }
    // With everything done and known, it can be walked; without any one of its paths' stages or places, it is not offered
    // rather than stuck.
    const stages = [...new Set([...chain.clues.map(c => c.needsStage), ...map.paths.map(p => p[2]).filter(x => x !== undefined)])];
    const known = chain.clues.flatMap(c => c.needsWords);
    if (!offered(map, chain, stages, known)) say('cannot be done even with everything');
    if (offered(map, chain, [], [])) say('is offered to a beginner');
    for (const c of chain.clues) if (offered(map, chain, stages, known, [c.landmark])) say(`is offered without ${c.landmark}`);
  }
  return out;
}
