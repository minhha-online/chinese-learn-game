// The spirit drawn as one rig of ink, cut like a leather puppet: each form adds parts to the one before. Original drawing.
import { STEPS, type Form } from './evolution';

export type Accent = 'neutral' | 'listening' | 'reading' | 'writing';
export const ACCENTS: Record<Accent, string> = { neutral: '#f2b32c', listening: '#4fc3e0', reading: '#6fd08c', writing: '#ff8f6b' };

const INK = '#241236', PAPER = '#fff1cf';
const at = (f: Form): number => STEPS.findIndex(s => s.form === f);

/** The drawing of a form. Parts carry a class, for the poses. */
export function art(form: Form, accent: Accent = 'neutral'): string {
  const n = at(form), a = ACCENTS[accent], has = (f: Form): boolean => n >= at(f);
  if (form === 'asleep') return `<ellipse class="puddle" cx="60" cy="98" rx="30" ry="9" fill="${INK}"/><path d="M48 95q5 4 10 0M64 95q5 4 10 0" stroke="${PAPER}" stroke-width="2.5" fill="none"/>`;
  if (form === 'seed') return `<ellipse cx="60" cy="106" rx="22" ry="5" fill="${INK}" opacity=".35"/><g class="body"><path d="M60 52C48 70 38 80 38 90a22 18 0 0 0 44 0c0-10-10-20-22-38z" fill="${INK}" stroke="${a}" stroke-width="2.5"/><path d="M60 52q2-14 14-16-2 13-14 16" fill="${a}"/><circle cx="60" cy="88" r="4" fill="${a}"/></g>`;
  return [
    `<ellipse cx="60" cy="110" rx="28" ry="5" fill="${INK}" opacity=".35"/>`,
    has('spirit') ? `<g class="halo" fill="none" stroke="${INK}" stroke-linecap="round"><path d="M31 27a32 14 0 1 1 20 9" stroke-width="5"/><path d="M39 27a22 9 0 0 1 40-3" stroke="${a}" stroke-width="2.5"/></g>` : '',
    has('flying') ? `<g class="wing left"><path d="M36 66L6 46l6 20-8 6 14 4-4 10 22-8z" fill="${PAPER}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M36 70L12 66M36 74L16 82" stroke="${a}" stroke-width="2"/></g><g class="wing right"><path d="M84 66l30-20-6 20 8 6-14 4 4 10-22-8z" fill="${PAPER}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M84 70l24-4M84 74l20 8" stroke="${a}" stroke-width="2"/></g>` : '',
    has('companion') ? `<g class="tail"><path d="M80 92q24 2 24-18" stroke="${INK}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M104 78q-9-9 0-24 10 14 0 24z" fill="${INK}" stroke="${a}" stroke-width="2"/></g>` : '',
    `<g class="body"><path class="foot" d="M46 102q-4 9 6 8t6-8M62 102q0 9 10 8t2-9" fill="${INK}"/><path d="M60 40c-22 0-32 20-32 40 0 18 14 27 32 27s32-9 32-27c0-20-10-40-32-40z" fill="${INK}" stroke="${a}" stroke-width="2.5"/>`,
    `<g class="eyes"><ellipse cx="49" cy="66" rx="7" ry="9" fill="${PAPER}"/><ellipse cx="71" cy="66" rx="7" ry="9" fill="${PAPER}"/><circle cx="50" cy="68" r="3.5" fill="${INK}"/><circle cx="70" cy="68" r="3.5" fill="${INK}"/></g>`,
    `<path class="mouth" d="M53 80q7 6 14 0" stroke="${PAPER}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`,
    `<g fill="${a}"><circle cx="60" cy="98" r="3"/><circle cx="50" cy="96" r="2"/><circle cx="70" cy="96" r="2"/></g>`,
    has('guardian') ? `<path class="collar" d="M33 84q27 16 54 0l-5 12-7-6-7 9-8-8-8 8-7-9-7 6z" fill="${PAPER}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><circle cx="60" cy="93" r="4" fill="${a}" stroke="${INK}" stroke-width="1.5"/>` : '',
    `</g>`,
  ].join('');
}
/** A still picture with its words, for lists and for those who cannot see it. */
export const icon = (form: Form, lang: 'vi' | 'en', accent: Accent = 'neutral'): string => {
  const name = STEPS[at(form)][lang];
  return `<svg class="u07-icon" viewBox="0 0 120 120" role="img" aria-label="${name}"><title>${name}</title>${art(form, accent)}</svg>`;
};
