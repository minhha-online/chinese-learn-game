// What the companion and the greetings keep, as flags of the save, and nothing else: the forms earned (never taken away),
// whether the companion is hidden, which speakers were met and the last lines said. No chat, name or text is kept.
import type { Save } from '../../../game/progress';
import { STEPS, evolve, type Form } from '../../companion/evolution';
import type { Greeting } from '../../dialogue/select';

/** false: neither shows. What was kept stays in the save. */
export const FRIENDS = true;
const RECENT = 12;
const list = (text: string | undefined): string[] => (text ?? '').split(',').filter(Boolean);

/** The companion's form now, with every form ever earned kept. changed: the save should be written. */
export function companionNow(save: Pick<Save, 'at'>, encountered: boolean, retained: number): { form: Form; fresh: Form | null; changed: boolean } {
  const before = list(save.at.companion), { form, awards, fresh } = evolve(before, { encountered, retained });
  const text = awards.join(','), changed = text !== (save.at.companion ?? '') && awards.length > 0;
  if (changed) save.at.companion = text;
  return { form, fresh, changed };
}

/** Every form ever earned. */
export const formsEarned = (save: Pick<Save, 'at'>): Form[] => STEPS.map(s => s.form).filter(f => list(save.at.companion).includes(`companion.${f}`));
/** The look the player chose among the earned forms (P11.2), or the newest form. */
export const companionLook = (save: Pick<Save, 'at'>, form: Form): Form => formsEarned(save).find(f => f === save.at.ink_look) ?? form;

export const companionHidden = (save: Pick<Save, 'at'>): boolean => save.at.companion_hidden === '1';
export function hideCompanion(save: Pick<Save, 'at'>, hide: boolean): void { if (hide) save.at.companion_hidden = '1'; else delete save.at.companion_hidden; }

export const metBefore = (save: Pick<Save, 'at'>, speaker: string): boolean => list(save.at.greet_met).includes(speaker);
export const saidBefore = (save: Pick<Save, 'at'>): string[] => list(save.at.greet_said);
export function remember(save: Pick<Save, 'at'>, g: Pick<Greeting, 'key' | 'speaker'>): void {
  save.at.greet_met = [...new Set([...list(save.at.greet_met), g.speaker])].join(',');
  save.at.greet_said = [g.key, ...saidBefore(save)].slice(0, RECENT).join(',');
}
