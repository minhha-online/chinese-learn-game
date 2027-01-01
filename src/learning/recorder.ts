// Turns what the game does with a question into events (docs/accounts-and-personal-paths.md, L1, "Instrumentation and
// scoring"). It keeps one graded first outcome per question and word, and never invents a failure.
import { KINDS, type KindId } from '../game/kinds';
import { fitting, type Choice } from '../upgrades/integration/x01/choice';
import type { Attempt, EventType, Source } from './events';

export interface Asked {
  kind: KindId | null;
  source: Source;
  /** A teaching scene: nothing is tested. */
  teach?: boolean;
  /** A first guess: it may be wrong, and that says nothing. */
  guess?: boolean;
  /** A listening test played with the sound off. */
  deaf?: boolean;
  /** The optional activity it is part of (src/missions/catalogue.ts). */
  mission?: string;
  variant?: string;
  /** What was chosen, where the options were words. */
  choice?: Choice;
}

export interface RecorderOptions { emit(e: Attempt): void; newId(): string; now(): number; day(at: number): number; content: string }

export function makeRecorder({ emit, newId, now, day, content }: RecorderOptions) {
  let question = newId();
  const graded = new Map<string, 'right' | 'missed' | 'resolved'>(), helped = new Set<string>();
  const untested = (a: Asked): boolean => !!a.teach || !!a.guess || !a.kind;

  function send(type: EventType, word: string, a: Pick<Asked, 'kind' | 'source' | 'mission' | 'variant'>, more: Partial<Attempt> = {}): void {
    const at = now(), skill = a.kind ? KINDS[a.kind].skill : null;
    emit({ eventId: newId(), question, type, word, skill, kind: a.kind, day: day(at), at, source: a.source, content, ...a.mission ? { mission: a.mission, variant: a.variant } : {}, ...a.kind && KINDS[a.kind].memory ? { memory: true } : {}, ...more });
  }

  return {
    /** A new question. Its retries stay the same question. */
    open(): void { question = newId(); graded.clear(); helped.clear(); },
    exposure(words: readonly string[], a: Pick<Asked, 'kind' | 'source' | 'mission' | 'variant'>): void { for (const w of words) send('exposure', w, a); },
    /** A wrong answer about these words. Only the first one of a word counts. */
    missed(words: readonly string[], a: Asked): void {
      if (untested(a)) return;
      for (const w of words) if (!graded.has(w)) { graded.set(w, 'missed'); send('first', w, a, { ok: false, ...helped.has(w) || a.deaf ? { assisted: true } : {}, ...fitting(a.choice, words, false) }); }
    },
    /** Help was asked for before answering. */
    hint(words: readonly string[], a: Asked): void {
      if (untested(a)) return;
      for (const w of words) if (!helped.has(w)) { helped.add(w); send('hint', w, a); }
    },
    /** The question is answered. spoiled: words that were helped with or slipped on. */
    solved(words: readonly string[], spoiled: readonly string[], a: Asked): void {
      if (untested(a)) { for (const w of words) send('exposure', w, a); return; }
      for (const w of words) {
        const before = graded.get(w);
        if (before === 'missed') { graded.set(w, 'resolved'); send('resolved', w, a, { ok: true }); }
        else if (!before) { graded.set(w, 'right'); send('first', w, a, { ok: true, ...spoiled.includes(w) || helped.has(w) || a.deaf ? { assisted: true } : {}, ...fitting(a.choice, words, true) }); }
      }
    },
    /** One prompt of the optional short check: it says how this went, and nothing about what is retained. */
    probed(word: string, kind: KindId, ok: boolean): void { this.open(); send('first', word, { kind, source: 'assessment' }, { ok }); },
    /** A flashcard the player judged for themselves. */
    rated(word: string, rating: 0 | 1 | 2 | 3): void { this.open(); send('rating', word, { kind: null, source: 'practice' }, { rating }); },
    /** A practice exercise whose answer could be checked. */
    exercised(word: string, kind: KindId, ok: boolean, assisted = false, choice?: Choice): void { this.open(); send('first', word, { kind, source: 'practice' }, { ok, ...assisted ? { assisted: true } : {}, ...fitting(choice, [word], ok) }); },
  };
}
export type Recorder = ReturnType<typeof makeRecorder>;
