// Who is playing, as the game asks it (docs/accounts-and-personal-paths.md, A3). src/auth/supabase.ts answers.
import type { Transport } from '../sync/transport';

export interface Identity { userId: string; email: string | null }

/** signed-in: proven, or only unreachable to prove again (offline true). expired: this browser knew who it was, and can no
 *  longer prove it. guest: nobody signed in here. */
export type Restored =
  | { state: 'guest' }
  | { state: 'signed-in'; identity: Identity; offline: boolean }
  | { state: 'expired'; identity: Identity };

/** bad-code: wrong or old. offline: no answer. rate: too many tries. cancelled: the player stopped. other: something else. */
export type AuthFailure = 'bad-code' | 'offline' | 'rate' | 'cancelled' | 'other';
export class AuthError extends Error { constructor(readonly kind: AuthFailure) { super(kind); this.name = 'AuthError'; } }

export interface Auth {
  restore(): Promise<Restored>;
  /** Mails a six-digit code. It is typed on this device, so what waits here is kept. */
  sendCode(email: string): Promise<void>;
  verifyCode(email: string, code: string): Promise<Identity>;
  /** Leaves the page; it comes back to `returnTo` with a code to finish with. */
  withGoogle(returnTo: string): Promise<void>;
  /** Finishes a sign-in that came back with a code. */
  finish(code: string): Promise<Identity>;
  signOut(everywhere?: boolean): Promise<void>;
  /** Mails a code that proves the player is there, before something that cannot be undone. */
  reauthenticate(): Promise<void>;
  /** Called when another tab signs in or out, or the session ends. null: nobody. */
  watch(f: (identity: Identity | null) => void): void;
  /** Requests made as this player and nobody else: once someone else is signed in, they fail with 'auth'. */
  transport(userId: string): Transport;
}
