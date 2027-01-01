// The spirit on screen: it greets, celebrates and rests, and asks the game for a hint when the player taps. It grades nothing.
import './companion.css';
import { art, type Accent } from './art';
import { STEPS, suppressed, type Activity, type Form } from './evolution';

export type Pose = 'neutral' | 'greet' | 'celebrate' | 'rest' | 'invite';
export type Action = 'hint' | 'dismiss' | 'hide';
export interface CompanionOptions {
  form: Form;
  lang: 'vi' | 'en';
  accent?: Accent;
  reducedMotion?: boolean;
  /** The game's existing help, its own "hidden" setting and the like. Asked for; never decided here. */
  onAction: (a: Action) => void;
}
export interface Companion {
  /** An empty place for a short explanation (U12). */
  readonly bubble: HTMLElement;
  pose(p: Pose): void;
  evolve(form: Form): void;
  /** What the player is doing and the room there is. */
  context(c: { activity: Activity; width: number; height: number; hidden: boolean }): void;
  /** A new question: the hint may be asked for again. */
  newAttempt(): void;
  dispose(): void;
}

const TEXT = { hint: { vi: 'Xin gợi ý', en: 'Ask for a hint' }, dismiss: { vi: 'Đóng', en: 'Close' }, hide: { vi: 'Ẩn bạn đồng hành', en: 'Hide companion' } };

export function mountCompanion(parent: HTMLElement, o: CompanionOptions): Companion {
  const el = (tag: string, cls: string): HTMLElement => { const e = document.createElement(tag); e.className = cls; return e; };
  const root = el('div', 'u07'), figure = el('div', 'figure'), bubble = el('div', 'bubble'), tools = el('div', 'tools');
  let form = o.form;
  const draw = (): void => {
    const name = STEPS.find(s => s.form === form)![o.lang];
    figure.innerHTML = `<svg viewBox="0 0 120 120" role="img" aria-label="${name}"><title>${name}</title>${art(form, o.accent)}</svg>`;
    root.dataset.form = form;
    // Asleep it only lies there: nothing to press, and nothing in the way of the opening.
    tools.hidden = form === 'asleep';
  };
  const button = (kind: Action, label: string): HTMLButtonElement => {
    const b = el('button', kind) as HTMLButtonElement;
    b.type = 'button'; b.textContent = label;
    return b;
  };
  const hint = button('hint', TEXT.hint[o.lang]), close = button('dismiss', TEXT.dismiss[o.lang]), hide = button('hide', TEXT.hide[o.lang]);
  hint.addEventListener('click', () => { hint.disabled = true; o.onAction('hint'); });
  // Closing puts the tools away; the figure stays, and a tap on it brings them back.
  const open = (yes: boolean): void => { tools.classList.toggle('open', yes); toggle.setAttribute('aria-expanded', String(yes)); };
  const toggle = el('button', 'toggle') as HTMLButtonElement;
  toggle.type = 'button';
  toggle.setAttribute('aria-label', o.lang === 'vi' ? 'Bạn đồng hành' : 'Companion');
  toggle.addEventListener('click', () => open(!tools.classList.contains('open')));
  close.addEventListener('click', () => { open(false); toggle.focus(); o.onAction('dismiss'); });
  hide.addEventListener('click', () => o.onAction('hide'));
  const key = (e: KeyboardEvent): void => { if (e.key === 'Escape' && tools.classList.contains('open')) close.click(); };
  root.addEventListener('keydown', key);
  toggle.append(figure);
  tools.append(hint, close, hide);
  root.append(bubble, tools, toggle);
  if (o.reducedMotion) root.classList.add('still');
  parent.append(root);
  draw(); open(false);
  return {
    bubble,
    pose(p) { root.dataset.pose = p; if (p === 'invite' && form !== 'asleep') open(true); },
    evolve(next) { form = next; draw(); },
    context(c) { root.hidden = suppressed(c); },
    newAttempt() { hint.disabled = false; },
    dispose() { root.removeEventListener('keydown', key); root.remove(); },
  };
}
