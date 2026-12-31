// What src/boot.ts settled, for the screens of the running game (src/account/ingame.ts).
import type { Auth } from '../auth/types';
import type { AccountsConfig } from './config';
import type { Guest } from '../sync/import';
import type { Runtime } from './runtime';

export interface Accounts {
  auth: Auth;
  config: AccountsConfig;
  /** null: playing as a guest. */
  runtime: Runtime | null;
  /** Something to say once the game has started, such as a sign-in that was given up. */
  note: 'cancelled' | 'failed' | null;
  /** A guest's adventure on this device that the player is to be asked about. */
  offer: Guest | null;
}
export let accounts: Accounts | null = null;
export const settle = (a: Accounts): void => { accounts = a; };
