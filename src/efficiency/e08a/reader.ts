// E08A (docs/learning-efficiency.md, E08): reading a finished chapter again, a page at a time. Pure: it reads which stages are
// done and changes nothing but its own place, which the caller keeps in memory for the session.
export interface Both { vi: string; en: string }
export interface Page {
  pageId: string;
  book: string;
  /** Its place in the book. */
  order: number;
  /** The stage that must be finished before the page exists. */
  needsStage: number;
  zh: string;
  words: { id: string; text: string; py: string; meaning: Both }[];
  meaning: Both;
  /** Which drawing, and what it says to someone who cannot see it. */
  art: string;
  alt: Both;
  /** The recording, where there is one. */
  playback?: string;
}
export interface State {
  pageId: string | null;
  /** The word being looked up, or the whole page's meaning, or neither. */
  revealState: { wordId: string | null; meaning: boolean };
  playbackState: 'stopped' | 'playing';
  open: boolean;
}
export interface Input { completedStages: readonly number[]; pages: readonly Page[]; startPage?: string | null; capabilities: { sound: boolean } }
export interface Output { pageId: string | null; visibleWordIds: string[]; revealState: State['revealState']; playbackState: State['playbackState'] }

const HIDDEN = { wordId: null, meaning: false };

/** The pages of one player, in order. */
export const shelf = (input: Input): Page[] => input.pages.filter(p => input.completedStages.includes(p.needsStage)).sort((a, b) => a.book.localeCompare(b.book) || a.order - b.order);

export function open(input: Input): State {
  const pages = shelf(input), page = pages.find(p => p.pageId === input.startPage) ?? pages[0];
  return { pageId: page?.pageId ?? null, revealState: HIDDEN, playbackState: 'stopped', open: !!page };
}

export type Action = { type: 'next' | 'previous' | 'meaning' | 'replay' | 'ended' | 'close' } | { type: 'word'; id: string };

export function act(input: Input, s: State, action: Action): State {
  if (!s.open) return s;
  const pages = shelf(input), at = pages.findIndex(p => p.pageId === s.pageId), page = pages[at];
  // The page is gone (another player): close.
  if (!page) return { pageId: null, revealState: HIDDEN, playbackState: 'stopped', open: false };
  const turn = (to: number): State => {
    const next = pages[to];
    return next && next.book === page.book ? { ...s, pageId: next.pageId, revealState: HIDDEN, playbackState: 'stopped' } : s;
  };
  switch (action.type) {
    case 'next': return turn(at + 1);
    case 'previous': return turn(at - 1);
    case 'word': return page.words.some(w => w.id === action.id) ? { ...s, revealState: { ...s.revealState, wordId: s.revealState.wordId === action.id ? null : action.id } } : s;
    case 'meaning': return { ...s, revealState: { ...s.revealState, meaning: !s.revealState.meaning } };
    case 'replay': return input.capabilities.sound && page.playback ? { ...s, playbackState: 'playing' } : s;
    case 'ended': return { ...s, playbackState: 'stopped' };
    case 'close': return { ...s, revealState: HIDDEN, playbackState: 'stopped', open: false };
  }
}

export function output(input: Input, s: State): Output {
  const page = s.open ? shelf(input).find(p => p.pageId === s.pageId) : undefined;
  return { pageId: page?.pageId ?? null, visibleWordIds: page?.words.map(w => w.id) ?? [], revealState: s.revealState, playbackState: s.playbackState };
}
