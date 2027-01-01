// E04B (docs/learning-efficiency.md, E04): walks the authored talks and reports what is broken. It calls no talk code.

export interface Line { zh: string; py: string; vi: string; en: string; voice?: string; new?: boolean; words: string[] }
export interface Choice { id: string; line: string; to: string; pays?: number; gets?: number }
export interface Node { line: string; end?: 'done' | 'left'; choices: Choice[] }
export interface Talk { id: string; coins: number; start: string; /** What the player is: the one who pays or the one who is paid. */ role: 'buyer' | 'seller'; lines: Record<string, Line>; nodes: Record<string, Node> }
export interface Path { ids: string[]; coins: number; end: 'done' | 'left' }

const NOT_HAN = /[^\p{Script=Han}]/gu;

/** Every way from the start to an end that passes no node twice, with coins never below zero. */
export function paths(t: Talk): Path[] {
  const out: Path[] = [];
  const walk = (id: string, coins: number, ids: string[], seen: Set<string>): void => {
    const n = t.nodes[id];
    if (!n) return;
    if (n.end) { out.push({ ids, coins, end: n.end }); return; }
    for (const c of n.choices) {
      const left = coins - (c.pays ?? 0) + (c.gets ?? 0);
      if (left < 0 || seen.has(c.to)) continue;
      walk(c.to, left, [...ids, c.id], new Set(seen).add(c.to));
    }
  };
  walk(t.start, t.coins, [], new Set([t.start]));
  return out;
}

/** Everything wrong with a talk, one line each. voiced: the game's recorded lines. known: the words of the lists. */
export function check(t: Talk, voiced: Readonly<Record<string, { zh: string }>>, known: ReadonlySet<string>): string[] {
  const out: string[] = [], say = (text: string): void => { out.push(`${t.id}: ${text}`); };
  if (!t.nodes[t.start]) { say('no start'); return out; }
  const reached = new Set([t.start]);
  for (let grew = true; grew;) {
    grew = false;
    for (const id of reached) for (const c of t.nodes[id]?.choices ?? []) {
      if (!t.nodes[c.to]) say(`${id}: ${c.id} leads nowhere`);
      else if (!reached.has(c.to)) { reached.add(c.to); grew = true; }
    }
  }
  for (const id of Object.keys(t.nodes)) if (!reached.has(id)) say(`${id}: cannot be reached`);
  // A node is safe when some choice from it leads, sooner or later, to an end.
  const safe = new Set(Object.keys(t.nodes).filter(id => t.nodes[id].end));
  for (let grew = true; grew;) {
    grew = false;
    for (const [id, n] of Object.entries(t.nodes)) if (!safe.has(id) && n.choices.some(c => safe.has(c.to) && (c.pays ?? 0) <= t.coins)) { safe.add(id); grew = true; }
  }
  for (const id of reached) if (t.nodes[id] && !safe.has(id)) say(`${id}: a loop with no way out`);
  for (const [id, n] of Object.entries(t.nodes)) {
    if (n.end && n.choices.length) say(`${id}: an end with more to say`);
    if (n.choices.length > 4) say(`${id}: more than 4 choices`);
    for (const key of [n.line, ...n.choices.map(c => c.line)]) if (!t.lines[key]) say(`${id}: no line ${key}`);
  }
  for (const [key, l] of Object.entries(t.lines)) {
    if (!l.zh || !l.py || !l.vi || !l.en) say(`${key}: a language is missing`);
    if (l.voice && voiced[l.voice]?.zh !== l.zh) say(`${key}: the recording ${l.voice} does not say this`);
    if (!l.voice && !l.new) say(`${key}: no recording and not labelled new`);
    if (l.voice && l.new) say(`${key}: both recorded and new`);
    for (const w of l.words) if (!known.has(w)) say(`${key}: ${w} is not in the word lists`);
    // A new line is spelled out by its words; a recorded one keeps the game's list, which may leave out a particle.
    if (l.new ? l.words.join('') !== l.zh.replace(NOT_HAN, '') : l.words.some(w => !l.zh.includes(w))) say(`${key}: words do not spell the line`);
  }
  const done = paths(t).filter(p => p.end === 'done');
  if (new Set(done.map(p => t.role === 'buyer' ? t.coins - p.coins : p.coins - t.coins)).size < 2) say('fewer than two affordable ways with different prices');
  return out;
}
