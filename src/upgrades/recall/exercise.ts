// One question of any of the three forms, from the prompt to the end (docs/upgrades/learning.md, U02). Pure: no page, sound,
// save or clock. What it found goes out once through `emit`, and never holds what was typed.
import { makeRng, shuffle } from '../../game/math';
import { judge, type Verdict } from './answer';
import type { Choice, Item } from './items';

/** listen, read: skills of the learner record. use: apart from them until that record knows it. */
export type Dimension = 'listen' | 'read' | 'use';
export interface Outcome {
  item: string;
  word: string;
  dimension: Dimension;
  /** null: not graded. */
  correct: boolean | null;
  /** No help and no shown answer before it. */
  independent: boolean;
  /** recall: nothing to choose from. */
  response: 'recall' | 'recognition';
  scored: boolean;
  day: number;
}
/** What this device can do right now. */
export interface Caps { audio: boolean; typing: boolean }
export type Phase = 'answering' | 'explaining' | 'done' | 'skipped';
export interface View {
  phase: Phase;
  mode: 'recall' | 'choice';
  /** listening: the recording has been played, so an answer can be given. */
  heard: boolean;
  /** listening with no sound: the words are shown, and nothing counts for listening. */
  silent: boolean;
  helped: boolean;
  /** The answer has been shown. */
  revealed: boolean;
  /** The last answer given. */
  verdict: Verdict | null;
  choices: readonly Choice[];
}
export interface Exercise {
  readonly view: View;
  /** The recording was played, again or for the first time. Replays are no help. */
  played(): void;
  /** The sound was turned off or failed. A listening question no longer counts, whatever is answered. */
  soundLost(): void;
  help(): void;
  /** Shows the choices instead of asking from memory. */
  useChoices(): void;
  /** An empty answer is no answer. */
  submit(text: string): void;
  choose(id: string): void;
  /** Shows the answer without one having been given. */
  reveal(): void;
  /** The learner's own word after the answer was shown: practice only. */
  selfCheck(right: boolean): void;
  retry(): void;
  finish(): void;
  skip(): void;
}

export function startExercise(item: Item, caps: Caps, o: { seed: number; day: number; emit: (x: Outcome) => void }): Exercise {
  const choices = shuffle(item.choices, makeRng(o.seed)), listening = item.form === 'listening';
  const v: View = { phase: 'answering', mode: caps.typing ? 'recall' : 'choice', heard: false, silent: listening && !caps.audio, helped: false, revealed: false, verdict: null, choices };
  // Set by the one answer that is graded, or by what ends any chance of grading.
  let graded = false, sent = false, choiceAnswer = false;
  const send = (correct: boolean | null): void => {
    if (sent) return;
    sent = true;
    o.emit({
      item: item.id, word: item.word, dimension: item.form === 'usage' ? 'use' : item.form === 'listening' ? 'listen' : 'read', day: o.day,
      correct, scored: correct !== null, independent: !v.helped && !v.revealed, response: choiceAnswer ? 'recognition' : 'recall',
    });
  };
  const answering = (): boolean => v.phase === 'answering' && (!listening || v.heard || v.silent);
  const take = (verdict: Verdict, chosen: boolean): void => {
    v.verdict = verdict;
    if (!graded && verdict !== 'unsure') {
      graded = true; choiceAnswer = chosen;
      // A shown answer or a silent recording proves nothing about hearing or recall.
      send(v.silent || v.revealed ? null : verdict === 'right');
    }
    v.phase = verdict === 'unsure' ? 'answering' : 'explaining';
  };
  return {
    get view() { return { ...v }; },
    played() { if (listening && !v.silent) v.heard = true; },
    soundLost() { if (listening && !graded) v.silent = true; },
    help() { if (v.phase === 'answering') v.helped = true; },
    useChoices() { if (v.phase === 'answering') v.mode = 'choice'; },
    submit(text) { if (answering() && v.mode === 'recall' && text.trim()) take(judge(text, item.answers), false); },
    choose(id) { if (answering() && v.mode === 'choice' && choices.some(c => c.id === id)) take(id === item.choices[0].id ? 'right' : 'wrong', true); },
    reveal() { if (v.phase === 'answering') { v.revealed = true; v.phase = 'explaining'; } },
    selfCheck(right) {
      if (v.phase !== 'explaining' || !v.revealed || graded) return;
      graded = true; v.verdict = right ? 'right' : 'wrong';
      send(null);
    },
    retry() { if (v.phase === 'explaining' && v.verdict === 'wrong' && !v.revealed) { v.phase = 'answering'; v.verdict = null; } },
    finish() { if (v.phase === 'explaining') { send(null); v.phase = 'done'; } },
    skip() { if (v.phase !== 'done') v.phase = 'skipped'; },
  };
}
