// Lighter graphics for a slow phone (docs/upgrades/release.md, X05): the player's choice for this device, and what the
// renderer is then made with. Standard is what the game always did. It changes the picture only: no timing, no grade.
// The choice belongs to the device, not to the learner, so it is not part of the save.
import { graphics, type Device, type Graphics, type Quality } from '../../mobile/presets';

/** false: no button, and the standard picture. A stored choice is then ignored. */
export const LIGHT_GRAPHICS = true;
export const STORED = 'stolen-words-graphics';

/** Only the two that have been measured are offered: 'high' is not. */
export type Choice = Extract<Quality, 'lite' | 'standard'>;

/** What is chosen. ask: ?quality=lite, for measuring; read: what this device kept. Anything unreadable is standard. */
export function chosen(ask: string | null, read: () => string | null, on = LIGHT_GRAPHICS): Choice {
  if (!on) return 'standard';
  let kept: string | null = null;
  try { kept = ask ?? read(); } catch { /* no storage: standard */ }
  return kept === 'lite' ? 'lite' : 'standard';
}

export const rendererFor = (choice: Choice, device: Device): Graphics => graphics(choice, device);

export const label = (choice: Choice, lang: 'vi' | 'en'): string => lang === 'vi' ? `Đồ họa nhẹ: ${choice === 'lite' ? 'bật' : 'tắt'}` : `Lighter graphics: ${choice === 'lite' ? 'on' : 'off'}`;

/**
 * The button on the title screen. Pressing it keeps the other choice and loads the page again, since the picture cannot be
 * smoothed or unsmoothed while it runs. Where nothing can be kept, it says so by staying as it is.
 */
export function button(choice: Choice, store: (value: Choice) => void, reload: () => void): HTMLButtonElement {
  const b = document.createElement('button');
  b.id = 'bGraphics'; b.type = 'button'; b.dataset.own = '';
  b.setAttribute('aria-pressed', String(choice === 'lite'));
  b.addEventListener('click', () => {
    b.blur();
    try { store(choice === 'lite' ? 'standard' : 'lite'); } catch { return; }
    reload();
  });
  return b;
}
