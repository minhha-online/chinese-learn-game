// The selector with made-up facts, and all twelve cards written out. No save is read or written.
import { CARDS, type Place, type Speaker } from '../../../src/upgrades/dialogue/cards';
import { select } from '../../../src/upgrades/dialogue/select';
import { showGreeting } from '../../../src/upgrades/dialogue/view';

const form = document.querySelector('form')!, bubble = document.querySelector<HTMLElement>('#bubble')!, all = document.querySelector<HTMLElement>('#all')!;
const field = (name: string): string => (form.elements.namedItem(name) as HTMLInputElement | HTMLSelectElement).value;
const ALL_WORDS = new Set(CARDS.flatMap(c => [...c.words, ...(c.short?.words ?? [])]));
let recent: string[] = [], close = (): void => {};

form.addEventListener('submit', e => {
  e.preventDefault();
  const speaker = field('speaker') as Speaker, scene: Place = speaker === 'merchant' ? 'market' : 'square', met = field('met'), away = field('away');
  const g = select({
    facts: [...form.querySelectorAll<HTMLInputElement>('[name=facts]:checked')].map(x => x.value),
    met: met === 'unknown' ? null : met === 'yes', daysAway: away === 'unknown' ? null : Number(away),
    words: form.querySelector<HTMLInputElement>('[name=words]')!.checked ? ALL_WORDS : new Set(), name: field('nickname'), recent,
  }, { speaker, scene, visible: [speaker], busy: false });
  close();
  bubble.dataset.key = g?.key ?? '';
  if (!g) return;
  recent = [g.key, ...recent].slice(0, 12);
  close = showGreeting(bubble, g, field('lang') as 'vi' | 'en');
});

for (const c of CARDS) {
  const s = document.createElement('section');
  s.dataset.card = c.key;
  const add = (tag: string, cls: string, text: string): void => { const e = document.createElement(tag); e.className = cls; e.textContent = text; s.append(e); };
  add('h2', 'key', c.key);
  add('p', 'zh', c.zh);
  add('p', 'vi', c.vi);
  add('p', 'en', c.en);
  add('p', 'when', `${c.speaker} · ${c.scenes.join(', ')} · ${c.kind}${c.awayDays ? ` ${c.awayDays}+ days` : ''} · needs ${c.requires.join(', ') || 'nothing'} · level ${c.level} · text only${c.short ? ` · short: ${c.short.zh}` : ''}`);
  all.append(s);
}
