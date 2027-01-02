// X03: the ink companion and the villager's greeting (docs/upgrades/release.md). Only while the player walks about the
// village with no question asked and no window open. Neither grades, rewards or blocks anything.
import './friends.css';
import { CONFIG } from '../../../config';
import { counts } from '../../../game/journey';
import { aside, drawn } from '../../../play/panel';
import { RULES, plug, save, store, today } from '../../../play/play';
import { mountCompanion, type Companion } from '../../companion/view';
import { factsFrom } from '../../dialogue/facts';
import { daysAway, select } from '../../dialogue/select';
import { showGreeting } from '../../dialogue/view';
import { FRIENDS, companionHidden, companionLook, companionNow, hideCompanion, metBefore, remember, saidBefore } from './memory';

/** How long a greeting stays if it is not closed, in frames (about 12 seconds). */
const STAYS = 720;
/** The last day a word was practised, read before this visit records anything. */
const lastDay = Math.max(-1, ...Object.values(save.words).map(r => r.last));

let holder: HTMLElement | null = null, companion: Companion | null = null;
let bubble: HTMLElement | null = null, close: (() => void) | null = null, left = 0;
let there = false, greeted = false, lang = save.lang;

/** Game keys go on working after a tap: only a keyboard's own focus stays on the button. */
function ownButtons(root: HTMLElement): void {
  root.querySelectorAll('button').forEach(b => { b.dataset.own = ''; });
  root.addEventListener('click', e => { if (e.detail > 0) (document.activeElement as HTMLElement | null)?.blur(); });
}

/** Keeps both just above the panel, whatever its height, and above the small buttons on its edge. */
function place(): void {
  const panel = document.getElementById('panel');
  const top = panel && !panel.hidden ? (aside.offsetHeight ? aside : panel).getBoundingClientRect().top : innerHeight;
  for (const e of [holder, bubble]) if (e) e.style.bottom = `${Math.max(8, innerHeight - top + 6)}px`;
  companion?.context({ activity: 'explore', width: innerWidth, height: innerHeight, hidden: false });
}
addEventListener('resize', place);

function arrive(): void {
  lang = save.lang;
  const words = Object.keys(save.words);
  const { form, fresh, changed } = companionNow(save, words.length > 0, counts(save, words, RULES, CONFIG.retained_days).retained);
  if (changed) store();
  if (!companionHidden(save)) {
    holder = document.createElement('div');
    holder.className = 'x03friend';
    document.body.append(holder);
    companion = mountCompanion(holder, {
      form: companionLook(save, form), lang: save.lang, reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches,
      onAction: a => { if (a === 'hide') { hideCompanion(save, true); store(); dismiss(); } },
    });
    ownButtons(holder);
    companion.pose(fresh ? 'celebrate' : 'greet');
    place();
  }
  if (greeted) return;
  greeted = true;
  const line = select(
    { facts: factsFrom(save.at), met: metBefore(save, 'villager'), daysAway: daysAway(lastDay, today()), words: new Set(words), recent: saidBefore(save) },
    { speaker: 'villager', scene: 'square', visible: ['villager'], busy: false },
  );
  if (!line) return;
  remember(save, line); store();
  bubble = document.createElement('div');
  bubble.className = 'x03greet';
  document.body.append(bubble);
  close = showGreeting(bubble, line, save.lang, () => { bubble?.remove(); bubble = null; close = null; });
  const zh = bubble.querySelector<HTMLElement>('.zh');
  if (zh) { zh.setAttribute('aria-label', line.zh); zh.innerHTML = drawn(line.zh); }
  ownButtons(bubble);
  place();
  left = STAYS;
}

function dismiss(): void { companion?.dispose(); companion = null; holder?.remove(); holder = null; }
function leave(): void { dismiss(); close?.(); }

/** Called every frame by the square. free: the player is walking about the village, its own story told. */
export function friends(free: boolean): void {
  const on = FRIENDS && free && !document.querySelector('dialog[open]');
  if (on !== there) { there = on; if (on) arrive(); else leave(); }
  else if (on && lang !== save.lang) { leave(); arrive(); }
  // The panel is drawn a frame or two after the step changes.
  else if (on) { place(); if (close && --left <= 0) close(); }
}
// Going on to another stage stops the square's frames, so the step itself says when the walk is over.
plug({ enter: id => { if (id !== 'free') friends(false); } });
