// The facts the greetings may speak of, read from what the save already says (`save.at`). Nothing new is stored for them.
import type { Fact } from './cards';

export function factsFrom(at: Readonly<Record<string, string | undefined>>): Fact[] {
  const small = at.boss_done === '1', picnic = at.picnic_done === '1';
  const out: Fact[] = [];
  // The square saves 'free' once the well is full; anyone further on has passed it.
  if (at.square === 'free' || small || at.picnic !== undefined) out.push('well_restored');
  if (at.market === 'done') out.push('market_sale');
  if (small) out.push('word_eater_small');
  if (picnic) out.push('picnic_held');
  return out;
}
