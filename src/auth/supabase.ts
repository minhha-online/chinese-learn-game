// Sign-in through Supabase Auth, with PKCE; the game never sees a password, for there is none.
import { createClient, isAuthRetryableFetchError, type Session, type SupabaseClient } from '@supabase/supabase-js';
import type { AccountsConfig } from '../account/config';
import { supabaseTransport } from '../sync/supabase';
import { SyncError } from '../sync/transport';
import { AuthError, type Auth, type Identity, type Restored } from './types';

const SESSION = 'stolen-words-auth';
/** Who was last signed in here: a name to show, and nothing that proves anything. */
const LAST = 'stolen-words-account';
/** A session that has not answered by now is taken as offline. */
const PATIENCE_MS = 6000;

const identityOf = (s: Session): Identity => ({ userId: s.user.id, email: s.user.email ?? null });
const remember = (who: Identity | null): void => { try { if (who) localStorage.setItem(LAST, JSON.stringify(who)); else localStorage.removeItem(LAST); } catch { /* no store */ } };
const remembered = (): Identity | null => {
  try { const v = JSON.parse(localStorage.getItem(LAST) ?? 'null') as Identity | null; return v && typeof v.userId === 'string' ? { userId: v.userId, email: typeof v.email === 'string' ? v.email : null } : null; } catch { return null; }
};

function failure(e: unknown): AuthError {
  const x = e as { status?: number; code?: string };
  if (isAuthRetryableFetchError(e) || e instanceof TypeError) return new AuthError('offline');
  if (x.status === 429 || x.code?.startsWith('over_')) return new AuthError('rate');
  if (x.code === 'otp_expired' || x.status === 401 || x.status === 403) return new AuthError('bad-code');
  return new AuthError('other');
}

export function supabaseAuth({ url, key }: AccountsConfig, client: SupabaseClient = createClient(url, key, { auth: { flowType: 'pkce', persistSession: true, autoRefreshToken: true, detectSessionInUrl: false, storageKey: SESSION } })): Auth {
  const signedIn = (s: Session | null): Identity => { if (!s) throw new AuthError('other'); const who = identityOf(s); remember(who); return who; };
  /** The session if it is this player's, else nothing is sent. */
  const sessionOf = async (userId: string): Promise<Session> => {
    const { data, error } = await client.auth.getSession();
    if (error && isAuthRetryableFetchError(error)) throw new SyncError('offline');
    if (!data.session || data.session.user.id !== userId) throw new SyncError('auth');
    return data.session;
  };

  return {
    async restore(): Promise<Restored> {
      const last = remembered();
      const late = new Promise<'late'>(ok => setTimeout(() => ok('late'), PATIENCE_MS));
      const got = await Promise.race([client.auth.getSession(), late]).catch(() => 'late' as const);
      if (got !== 'late' && got.data.session) return { state: 'signed-in', identity: signedIn(got.data.session), offline: false };
      // No answer in time is not an answer: the player stays who they were.
      if (got === 'late' || got.error && isAuthRetryableFetchError(got.error)) return last ? { state: 'signed-in', identity: last, offline: true } : { state: 'guest' };
      return last ? { state: 'expired', identity: last } : { state: 'guest' };
    },

    async sendCode(email) {
      const { error } = await client.auth.signInWithOtp({ email, options: { shouldCreateUser: true } }).catch((e: unknown) => ({ error: e }));
      if (error) throw failure(error);
    },

    async verifyCode(email, code) {
      const got = await client.auth.verifyOtp({ email, token: code.trim(), type: 'email' }).catch((e: unknown) => ({ data: { session: null }, error: e }));
      if (got.error) throw failure(got.error);
      return signedIn(got.data.session);
    },

    async withGoogle(returnTo) {
      const { error } = await client.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: returnTo } });
      if (error) throw failure(error);
    },

    async finish(code) {
      const got = await client.auth.exchangeCodeForSession(code).catch((e: unknown) => ({ data: { session: null }, error: e }));
      if (got.error) throw failure(got.error);
      return signedIn(got.data.session);
    },

    async signOut(everywhere = false) {
      remember(null);
      // This browser forgets the session even when the server cannot be told.
      await client.auth.signOut({ scope: everywhere ? 'global' : 'local' }).catch(() => {});
      try { localStorage.removeItem(SESSION); } catch { /* no store */ }
    },

    async reauthenticate() {
      const { error } = await client.auth.reauthenticate().catch((e: unknown) => ({ error: e }));
      if (error) throw failure(error);
    },

    watch(f) {
      client.auth.onAuthStateChange((event, session) => {
        if (event === 'SIGNED_OUT') f(null);
        else if (event === 'SIGNED_IN' && session) f(identityOf(session));
      });
    },

    transport(userId) {
      // Each request carries the very token that was checked, so it cannot be sent as whoever signs in meanwhile.
      return supabaseTransport({
        rpc: ((name: string, args: Record<string, unknown>) => ({
          abortSignal: async (signal: AbortSignal) => {
            const session = await sessionOf(userId);
            return client.rpc(name, args).setHeader('Authorization', `Bearer ${session.access_token}`).abortSignal(signal);
          },
        })) as unknown as SupabaseClient['rpc'],
      });
    },
  };
}
