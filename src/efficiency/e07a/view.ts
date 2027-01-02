// E07A: the quest on a page, with the places as buttons. Only the clue in hand is drawn.
import { act, actions, idle, type State, type World } from './quest';

const WORDS = {
  discover: { vi: 'Tìm bí mật (không bắt buộc)', en: 'Look for a secret (optional)' },
  hint: { vi: 'Gợi ý', en: 'Hint' },
  alt: { vi: 'Không đi bộ', en: 'Without walking' },
  next: { vi: 'Đầu mối tiếp', en: 'Next clue' },
  cancel: { vi: 'Thôi, để sau', en: 'Not now' },
  return: { vi: 'Về chỗ cũ', en: 'Go back' },
  hide: { vi: 'Cất bức tranh', en: 'Put the picture away' },
  go: { vi: 'Đến', en: 'Go to' },
  walk: { vi: 'Đi bộ tới đó', en: 'Walk there' },
  wrong: { vi: 'Không phải chỗ này.', en: 'Not here.' },
  found: { vi: 'Tìm thấy rồi!', en: 'You found it!' },
  finished: { vi: 'Bạn đã tìm ra bí mật!', en: 'You found the secret!' },
  none: { vi: 'Chưa có gì để tìm.', en: 'Nothing to look for yet.' },
};

/** start: a quest already in hand, to go on from. walk: offered beside the place buttons for a clue whose place can really be
 *  walked to (P3.3); it takes the quest as it stands. */
export function showQuest(root: HTMLElement, world: World, o: { locale: 'vi' | 'en'; placeName?: (id: string) => string; changed?: (s: State) => void; start?: State; walk?: { can: (landmark: string) => boolean; go: (s: State) => void } }): () => void {
  const T = (w: { vi: string; en: string }): string => w[o.locale];
  let state = o.start ?? idle();
  const el = (tag: string, text: string, cls = ''): HTMLElement => Object.assign(document.createElement(tag), { textContent: text, className: cls });
  const button = (cls: string, text: string, go: () => State): HTMLElement => {
    const b = el('button', text, cls) as HTMLButtonElement;
    b.type = 'button';
    b.addEventListener('click', () => { state = go(); paint(); o.changed?.(state); });
    return b;
  };
  const paint = (): void => {
    const box = el('div', '', 'e07'), clue = world.clues.find(c => c.id === state.clueId), now = actions(world, state);
    if (!now.length) box.append(el('p', T(WORDS.none), 'e07-none'));
    if (clue && (state.step === 'seeking' || state.step === 'found')) {
      const zh = el('p', clue.zh, 'e07-zh');
      zh.lang = 'zh-CN';
      box.append(zh);
      if (state.hinted) box.append(el('p', T(clue.hint), 'e07-hint'));
    }
    const note = el('p', state.outcome === 'wrong-place' ? T(WORDS.wrong) : state.outcome === 'found' ? T(WORDS.found) : state.outcome === 'finished' ? T(WORDS.finished) : '', 'e07-note');
    note.setAttribute('role', 'status');
    box.append(note);
    if (state.reveal) box.append(el('p', '🏮', 'e07-reveal'));
    const row = el('div', '', 'e07-actions');
    if (o.walk && clue && state.step === 'seeking' && o.walk.can(clue.landmark)) {
      const b = el('button', T(WORDS.walk), 'e07-walk') as HTMLButtonElement;
      b.type = 'button';
      b.addEventListener('click', () => o.walk!.go(state));
      row.append(b);
    }
    for (const a of now) {
      if (a === 'go') for (const place of world.landmarks) {
        const b = button('e07-go', `${T(WORDS.go)} ${o.placeName?.(place) ?? place}`, () => act(world, state, 'go', place));
        b.dataset.place = place;
        row.append(b);
      } else {
        const b = button('e07-do', a === 'alt' && clue ? T(clue.altAction) : T(WORDS[a]), () => act(world, state, a));
        b.dataset.action = a;
        row.append(b);
      }
    }
    box.append(row);
    root.replaceChildren(box);
    box.querySelector<HTMLElement>('button')?.focus();
  };
  paint();
  return () => { root.replaceChildren(); };
}
