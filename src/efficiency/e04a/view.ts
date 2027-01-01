// E04A: the conversation on a page. Buttons only, so taps and the keyboard both work.
import { choose, faults, leave, replies, retry, start, type Graph, type Line, type State } from './talk';

const WORDS = {
  coins: { vi: 'Xu của bạn', en: 'Your coins' },
  leave: { vi: 'Đi đây', en: 'Leave' },
  again: { vi: 'Làm lại từ đầu', en: 'Start over' },
  done: { vi: 'Xong việc!', en: 'All done!' },
  left: { vi: 'Bạn đã rời đi.', en: 'You left.' },
};

/** Shows the talk in root. play is asked to sound a line that has a recording. Returns a way to take it down, and null for a
 *  graph with faults: the caller then shows its ordinary content. */
export function showTalk(root: HTMLElement, g: Graph, o: { locale: 'vi' | 'en'; play?: (voice: string) => void; done?: (s: State) => void }): (() => void) | null {
  if (faults(g).length) return null;
  const T = (w: { vi: string; en: string }): string => w[o.locale];
  let state = start(g), told = false;
  const box = document.createElement('div');
  box.className = 'e04';
  const el = (tag: string, text: string, cls = ''): HTMLElement => Object.assign(document.createElement(tag), { textContent: text, className: cls });
  const button = (cls: string, act: () => State): HTMLButtonElement => {
    const b = el('button', '', cls) as HTMLButtonElement;
    b.type = 'button';
    b.addEventListener('click', () => {
      const next = act();
      if (next !== state) { state = next; paint(); }
    });
    return b;
  };
  const words = (line: Line, into: HTMLElement): void => {
    const zh = el('span', line.zh, 'e04-zh');
    zh.lang = 'zh-CN';
    into.append(zh, el('span', line.py, 'e04-py'), el('span', line[o.locale], 'e04-mean'));
  };
  const paint = (): void => {
    const turn = state.turn, node = g.nodes[state.node], said = el('p', '', 'e04-said'), other = el('p', '', 'e04-other'), note = el('p', '', 'e04-note');
    words(g.lines[node.line], other);
    note.setAttribute('role', 'status');
    note.textContent = state.feedback ? T(state.feedback) : state.outcome ? T(WORDS[state.outcome]) : '';
    said.textContent = `${T(WORDS.coins)}: ${state.coins}`;
    const list = el('div', '', 'e04-choices');
    for (const c of replies(g, state)) {
      const b = button('e04-choice', () => {
        const next = choose(g, state, c.id, turn);
        const line = g.lines[c.line];
        if (next !== state && !next.feedback && line.voice) o.play?.(line.voice);
        return next;
      });
      b.dataset.choice = c.id;
      words(g.lines[c.line], b);
      list.append(b);
    }
    const foot = el('div', '', 'e04-foot');
    if (!state.outcome) { const b = button('e04-leave', () => leave(state)); b.textContent = T(WORDS.leave); foot.append(b); }
    const again = button('e04-again', () => { told = false; return retry(g, state); });
    again.textContent = T(WORDS.again);
    foot.append(again);
    box.replaceChildren(said, other, note, list, foot);
    box.querySelector<HTMLElement>('button')?.focus();
    if (state.outcome && !told) { told = true; o.done?.(state); }
  };
  root.replaceChildren(box);
  paint();
  const first = g.lines[g.nodes[g.start].line];
  if (first.voice) o.play?.(first.voice);
  return () => { root.replaceChildren(); };
}
