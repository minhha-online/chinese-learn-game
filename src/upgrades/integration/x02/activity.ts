// X02: runs one of the two approved activities inside a window the caller gives it. Each first answer is noted once, as a
// practice exercise; no word counter, story flag or reward is touched.
import './activity.css';
import { canHear, muted, say } from '../../../audio';
import { book } from '../../../content/content';
import type { ActivityId } from '../../../missions/catalogue';
import { drawn } from '../../../play/panel';
import { recorder, rng, save, store, today } from '../../../play/play';
import { newId } from '../../../storage/scope';
import { startErrand } from '../../mistakes/errand';
import { showErrand } from '../../mistakes/view';
import { startExercise } from '../../recall/exercise';
import { ITEMS } from '../../recall/items';
import { showExercise } from '../../recall/view';
import { choiceOf } from '../x01/choice';
import { readRecent } from '../x04/recent';
import { ERRAND, missedOfPair, partFor, see, wasSeen } from './rules';

export type End = (how: 'done' | 'skipped') => void;
const seed = (): number => Math.floor(rng() * 1e9);

function errand(host: HTMLElement, end: End): (() => void) | null {
  const day = today(), missed = missedOfPair(save, day), { events } = readRecent(save, day);
  if (!missed) return null;
  // The words of the save, and those an earlier answer showed as choices.
  const met = new Set([...Object.keys(save.words), ...events.flatMap(e => e.offered ?? [])]);
  const game = startErrand({
    brief: ERRAND, part: partFor(events, day), expected: missed, met, known: new Set(book.byId.keys()), seed: seed(), day, now: () => Date.now(), newId,
    emit: e => {
      // Only the first answer of a question is graded; a hint marks that answer itself.
      if (e.type !== 'first' || !e.context) return;
      recorder.exercised(e.word, 'T4', !!e.ok, !!e.assisted || wasSeen(save, day, e.context), choiceOf(e.selected, e.offered ?? [], e.context));
      see(save, day, e.context); store();
    },
  });
  if ('unavailable' in game) return null;
  return showErrand(host, game, {
    brief: ERRAND, locale: save.lang, glyphs: drawn,
    word: id => { const w = book.byId.get(id)!; return { hanzi: w.hanzi, pinyin: w.pinyin, meaning: w.meaning }; },
    end,
  });
}

function listen(host: HTMLElement, word: string | undefined, end: End): () => void {
  const day = today(), listening = ITEMS.filter(i => i.form === 'listening');
  // Only a word the player has; the route's own word first, then one not explained today.
  const mine = listening.filter(i => !!save.words[i.word]);
  const item = mine.find(i => book.byId.get(i.word)?.hanzi === word) ?? mine.find(i => !wasSeen(save, day, i.id)) ?? mine[0] ?? listening[0]!;
  const again = wasSeen(save, day, item.id);
  const shown = (): void => { see(save, day, item.id); store(); };
  const exercise = startExercise(item, { audio: !muted && canHear(item.zh!), typing: true }, {
    seed: seed(), day,
    emit: x => {
      if (x.scored && x.dimension === 'listen') recorder.exercised(x.word, 'T10', !!x.correct, !x.independent || again);
      shown();
    },
  });
  const away = showExercise(host, exercise, {
    item, locale: save.lang, glyphs: drawn, muted: () => muted,
    play: () => { say(item.zh!); return Promise.resolve(canHear(item.zh!)); },
    end,
  });
  return () => { if (host.querySelector('[data-phase="explaining"]')) shown(); away(); };
}

/** Starts one in `host`. Returns what takes it away, or null when it cannot be played now: then nothing was recorded. */
export const runActivity = (id: ActivityId, host: HTMLElement, word: string | undefined, end: End): (() => void) | null =>
  id === 'village.market.buysell' ? errand(host, end) : listen(host, word, end);
