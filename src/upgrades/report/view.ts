// The report on one screen. Only plain text, nothing stored or sent; `clear` takes it all away, as on sign-out.
import './report.css';
import { ACTION, SKILL, TEXT } from './text';
import { DIMENSIONS, type Both, type Dimension, type Summary } from './summary';

export function mountReport(parent: HTMLElement, o: { lang: keyof Both; onPractice: (id: string) => void; onClose?: () => void; /** The skills to list; all four if left out. */ dimensions?: readonly Dimension[] }): { show: (s: Summary) => void; clear: () => void } {
  const L = o.lang, t = (k: keyof typeof TEXT): string => TEXT[k][L];
  const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = ''): HTMLElementTagNameMap[K] => { const e = document.createElement(tag); if (cls) e.className = cls; e.textContent = text; return e; };
  let root: HTMLElement | null = null;
  const clear = (): void => { root?.remove(); root = null; };
  const section = (name: string, title: string, rows: (string | HTMLElement)[]): HTMLElement | null => {
    if (!rows.length) return null;
    const s = el('section', name), list = el('ul');
    for (const r of rows) { const li = el('li'); li.append(r); list.append(li); }
    s.append(el('h3', '', title), list);
    return s;
  };
  return {
    clear,
    show(s) {
      clear();
      root = el('article', 'u09');
      root.dataset.coverage = s.coverage;
      const parts: (HTMLElement | null)[] = [el('h2', '', t('title'))];
      if (s.coverage === 'none') parts.push(el('p', 'none', t('none')));
      else {
        if (s.coverage === 'partial') parts.push(el('p', 'note', t('partial')));
        const totals = [`${t('days')}: ${s.activeDays}/7`];
        if (s.minutes !== null) totals.push(`${t('time')}: ${s.minutesPartial ? `${t('atLeast')} ` : ''}${s.minutes} ${t('minutes')}`);
        if (s.discovered !== null) totals.push(`${t('discovered')}: ${s.discovered}`);
        if (s.retained) totals.push(`${t(s.retained.kind)}: ${s.retained.count}`);
        const list = el('ul', 'totals');
        for (const line of totals) list.append(el('li', '', line));
        parts.push(list);
        parts.push(section('skills', t('skills'), (o.dimensions ?? DIMENSIONS).map(k => {
          const v = s.skills[k], change = s.change[k];
          const share = v.percent === null ? `${t('few')} (${v.right}/${v.of})` : `${v.right}/${v.of} · ${v.percent}%`;
          return `${SKILL[k][L]}: ${share}${change === null ? '' : ` (${change > 0 ? '+' : ''}${change} ${t('points')})`}`;
        })));
        parts.push(section('abilities', t('can'), s.abilities.map(a => a.general ? ACTION[a.action].general[L] : `${ACTION[a.action].one[L]} · ${a.where![L]}${a.guided ? ` (${t('guided')})` : ''}`)));
        parts.push(section('grammar', t('grammar'), s.grammar.map(g => `${g.name[L]}: ${g.correct}/${g.of} ${t('correct')}${g.transferred ? ` · ${t('transferred')}` : ''}`)));
        parts.push(section('confusions', t('confusions'), s.confusions.map(c => {
          const row = el('div');
          row.append(el('span', 'pair', `${c.from} → ${c.to}`), el('span', 'why', c.explanation[L]));
          if (c.practice) {
            const b = el('button', 'practice', t('practice'));
            b.type = 'button';
            b.addEventListener('click', () => o.onPractice(c.id));
            row.append(b);
          }
          return row;
        })));
        parts.push(el('p', 'next', `${t('next')}: ${s.next ? s.next.title[L] : t('go')}`));
      }
      if (o.onClose) {
        const close = el('button', 'close', t('close'));
        close.type = 'button';
        close.addEventListener('click', o.onClose);
        parts.push(close);
      }
      root.append(...parts.filter((p): p is HTMLElement => p !== null));
      parent.append(root);
    },
  };
}
