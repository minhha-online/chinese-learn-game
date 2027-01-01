// E07A (docs/learning-efficiency.md, E07): an optional village discovery, one Chinese clue at a time. Pure: it reads what the
// player has done and knows, and gives nothing but a picture that can be taken away again. No ribbons, no daily question.
export interface Both { vi: string; en: string }
export interface Clue {
  id: string;
  /** What must be behind the player, and the words they must know to read it. */
  needsStage: number;
  needsWords: readonly string[];
  /** Where it leads. Where that place is missing, the clue is not offered. */
  landmark: string;
  zh: string;
  hint: Both;
  /** A way that needs no walking, for anyone who cannot or would rather not. */
  altAction: Both;
  /** The next clue of the chain, or none: this is the last. */
  next?: string;
}
export interface World { completedStages: readonly number[]; knownIds: readonly string[]; landmarks: readonly string[]; clues: readonly Clue[]; returnPoint: string }
export type Step = 'idle' | 'seeking' | 'found' | 'ended';
export type Action = 'discover' | 'hint' | 'go' | 'alt' | 'next' | 'cancel' | 'return' | 'hide';
export type Outcome = null | 'wrong-place' | 'found' | 'finished' | 'cancelled' | 'unavailable';
export interface State {
  step: Step;
  clueId: string | null;
  hinted: boolean;
  outcome: Outcome;
  /** Where the player is to be put, when the action moves them: back where they came from. */
  destination: string | null;
  /** The little picture the chain leaves behind. It can be hidden again. */
  reveal: boolean;
}
export interface Output { clueId: string | null; availableActions: Action[]; outcome: Outcome; destination: string | null }

const can = (w: World, c: Clue | undefined): c is Clue => !!c && w.completedStages.includes(c.needsStage) && c.needsWords.every(id => w.knownIds.includes(id)) && w.landmarks.includes(c.landmark);
/** The clue a chain begins with: one no other clue leads to. */
export const firstClues = (w: World): Clue[] => w.clues.filter(c => !w.clues.some(x => x.next === c.id));
/** A chain is offered only when all of it can be done. */
export function whole(w: World, first: Clue): boolean {
  const seen = new Set<string>();
  for (let c: Clue | undefined = first; ; c = w.clues.find(x => x.id === c!.next)) {
    if (!can(w, c) || seen.has(c.id)) return false;
    seen.add(c.id);
    if (!c.next) return true;
  }
}

export const idle = (): State => ({ step: 'idle', clueId: null, hinted: false, outcome: null, destination: null, reveal: false });

export function actions(w: World, s: State): Action[] {
  if (s.step === 'idle') return firstClues(w).some(c => whole(w, c)) ? ['discover'] : [];
  if (s.step === 'seeking') return [...s.hinted ? [] : ['hint' as const], 'go', 'alt', 'cancel'];
  if (s.step === 'found') return ['next', 'return'];
  return s.reveal ? ['hide', 'return'] : ['return'];
}

export function output(w: World, s: State): Output {
  return { clueId: s.clueId, availableActions: actions(w, s), outcome: s.outcome, destination: s.destination };
}

/** One action. place: where the player goes for 'go'; the chain to begin for 'discover'. What is not offered does nothing. */
export function act(w: World, s: State, action: Action, place?: string): State {
  if (!actions(w, s).includes(action)) return s;
  const clue = w.clues.find(c => c.id === s.clueId);
  const back = (outcome: Outcome): State => ({ ...idle(), outcome, destination: w.returnPoint, reveal: s.reveal });
  // The world may have changed under a quest in hand (a reload, another player): it ends safely.
  if (s.step === 'seeking' && !can(w, clue) && action !== 'cancel') return back('unavailable');
  const found = (): State => clue!.next ? { ...s, step: 'found', outcome: 'found', destination: null } : { ...s, step: 'ended', outcome: 'finished', destination: null, reveal: true };
  switch (action) {
    case 'discover': {
      const first = firstClues(w).find(c => whole(w, c) && (!place || c.id === place));
      return first ? { ...idle(), step: 'seeking', clueId: first.id } : s;
    }
    case 'hint': return { ...s, hinted: true, outcome: null };
    case 'go': return place === clue!.landmark ? found() : { ...s, outcome: 'wrong-place', destination: null };
    case 'alt': return found();
    case 'next': return { ...s, step: 'seeking', clueId: clue!.next!, hinted: false, outcome: null };
    case 'cancel': return back('cancelled');
    case 'return': return back(null);
    case 'hide': return { ...s, reveal: false };
  }
}

/** What is kept over an interruption, for the session only, and brought back if it still fits the world. */
export function resume(w: World, saved: State): State {
  if (saved.step === 'seeking' || saved.step === 'found') return can(w, w.clues.find(c => c.id === saved.clueId)) ? { ...saved, destination: null } : { ...idle(), outcome: 'unavailable', destination: w.returnPoint };
  return saved;
}
