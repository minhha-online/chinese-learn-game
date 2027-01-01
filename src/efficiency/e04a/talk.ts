// E04A (docs/learning-efficiency.md, E04): a conversation as a small graph of places to be and things to say. Pure: the
// purse lives in the state of this one talk, so leaving it changes nothing anywhere else.
export interface Both { vi: string; en: string }
export interface Line extends Both { zh: string; py: string; /** The recording to play, when the game has one. */ voice?: string; /** Written for this talk: no recording yet. */ new?: boolean }
export interface Choice {
  id: string;
  /** What the player says. */
  line: string;
  to: string;
  /** Coins the player hands over, and coins the player is given. */
  pays?: number;
  gets?: number;
}
export interface Node { /** What the other one says here. */ line: string; end?: 'done' | 'left'; choices: Choice[] }
export interface Graph { id: string; coins: number; start: string; lines: Record<string, Line>; nodes: Record<string, Node> }

export interface State {
  node: string;
  coins: number;
  outcome: 'done' | 'left' | null;
  /** Counts the choices taken: a tap made on an older screen carries an older turn and does nothing. */
  turn: number;
  /** Why the last choice was not taken. */
  feedback: Both | null;
}

export const MAX_NODES = 30;
export const MAX_CHOICES = 4;

/** What is wrong with the graph, if anything: it is not run unless this is empty. */
export function faults(g: Graph): string[] {
  const out: string[] = [], ids = Object.keys(g.nodes);
  if (ids.length > MAX_NODES) out.push(`more than ${MAX_NODES} nodes`);
  if (!g.nodes[g.start]) out.push('no start');
  if (!(g.coins >= 0)) out.push('a purse below zero');
  for (const id of ids) {
    const n = g.nodes[id];
    if (!g.lines[n.line]) out.push(`${id}: no line ${n.line}`);
    if (n.choices.length > MAX_CHOICES) out.push(`${id}: more than ${MAX_CHOICES} choices`);
    if (!n.end && !n.choices.length) out.push(`${id}: nothing to say and no end`);
    if (new Set(n.choices.map(c => c.id)).size !== n.choices.length) out.push(`${id}: a choice id is there twice`);
    for (const c of n.choices) {
      if (!g.nodes[c.to]) out.push(`${id}: ${c.id} leads nowhere`);
      if (!g.lines[c.line]) out.push(`${id}: no line ${c.line}`);
      if ((c.pays ?? 0) < 0 || (c.gets ?? 0) < 0) out.push(`${id}: ${c.id} has a price below zero`);
    }
  }
  return out;
}

export const start = (g: Graph): State => ({ node: g.start, coins: g.coins, outcome: g.nodes[g.start].end ?? null, turn: 0, feedback: null });

/** The things that can be said now, the ones too dear included: choosing one of those says why. */
export const replies = (g: Graph, s: State): readonly Choice[] => s.outcome ? [] : g.nodes[s.node].choices;

/** Says a thing. turn is the state's turn when the button was drawn. */
export function choose(g: Graph, s: State, choiceId: string, turn: number): State {
  if (turn !== s.turn) return s;
  const c = replies(g, s).find(x => x.id === choiceId);
  if (!c) return s;
  const pays = c.pays ?? 0;
  if (pays > s.coins) {
    return { ...s, turn: s.turn + 1, feedback: { vi: `Cần ${pays} đồng, bạn có ${s.coins} đồng. Thử cách khác nhé.`, en: `That takes ${pays} coins and you have ${s.coins}. Try another way.` } };
  }
  return { node: c.to, coins: s.coins - pays + (c.gets ?? 0), outcome: g.nodes[c.to].end ?? null, turn: s.turn + 1, feedback: null };
}

/** Walks away, from anywhere. Nothing was bought that was not already paid for. */
export const leave = (s: State): State => s.outcome ? s : { ...s, outcome: 'left', turn: s.turn + 1, feedback: null };

/** The same talk from the beginning. The turn goes on, so a button of the old run stays dead. */
export const retry = (g: Graph, s: State): State => ({ ...start(g), turn: s.turn + 1 });
