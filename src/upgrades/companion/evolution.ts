// The ink spirit's forms (docs/upgrades/world.md, U07). Pure. A form once earned is never taken away.

export type Form = 'asleep' | 'seed' | 'creature' | 'companion' | 'guardian' | 'flying' | 'spirit';
export interface Step { form: Form; /** Retained words needed. null: by meeting a word, not by count. */ retained: number | null; vi: string; en: string }

export const STEPS: readonly Step[] = [
  { form: 'asleep', retained: null, vi: 'Đang ngủ', en: 'Asleep' },
  { form: 'seed', retained: null, vi: 'Giọt mực mầm', en: 'Ink seed' },
  { form: 'creature', retained: 20, vi: 'Tiểu linh mực', en: 'Small ink creature' },
  { form: 'companion', retained: 100, vi: 'Bạn đồng hành', en: 'Companion' },
  { form: 'guardian', retained: 300, vi: 'Người giữ chữ', en: 'Guardian of words' },
  { form: 'flying', retained: 500, vi: 'Người giữ chữ biết bay', en: 'Flying guardian' },
  { form: 'spirit', retained: 1000, vi: 'Linh mực', en: 'Ink spirit' },
];
const rank = (f: string): number => STEPS.findIndex(s => s.form === f);

export interface Record_ {
  /** A word has been met and verified at least once. */
  encountered: boolean;
  /** Words retained now. null: not known. */
  retained: number | null;
}
export interface Evolution {
  form: Form;
  /** Everything earned, to be saved. IDs from elsewhere are kept as they are. */
  awards: string[];
  /** The one form to celebrate now: the highest newly earned, or null. */
  fresh: Form | null;
}

const award = (f: Form): string => `companion.${f}`;

export function evolve(before: readonly string[], now: Record_): Evolution {
  const count = typeof now.retained === 'number' && Number.isFinite(now.retained) ? now.retained : 0;
  const met = now.encountered || count > 0;
  const earned = STEPS.filter(s => s.form === 'seed' ? met : s.retained !== null && count >= s.retained).map(s => award(s.form));
  const had = new Set(before), awards = [...new Set([...before, ...earned])].sort();
  const highest = (ids: readonly string[]): Form => ids.reduce<Form>((best, id) => {
    const f = id.replace(/^companion\./, '');
    return id.startsWith('companion.') && rank(f) > rank(best) ? f as Form : best;
  }, 'asleep');
  const form = highest(awards), gained = highest(earned.filter(id => !had.has(id)));
  return { form, awards, fresh: gained !== 'asleep' && rank(gained) > rank(highest(before)) ? gained : null };
}

export type Activity = 'explore' | 'talk' | 'writing' | 'narration' | 'answer' | 'mission' | 'book' | 'cinematic';
/** Where it must not be: when attention is elsewhere, when there is no room, or when the player has hidden it. */
export function suppressed(o: { activity: Activity; width: number; height: number; hidden: boolean }): boolean {
  return o.hidden || (o.activity !== 'explore' && o.activity !== 'talk') || o.width < 320 || o.height < 500;
}
