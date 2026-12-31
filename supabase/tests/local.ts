// The local stack the database tests run against (supabase/README.md): where it is, and players to sign in as.
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { execFileSync } from 'node:child_process';

interface Stack { url: string; anonKey: string; serviceKey: string; dbUrl: string }

/** From the environment in CI, else asked of the running stack. It is always a local one: these tests delete what they make. */
function stack(): Stack {
  let { SUPABASE_URL: url, SUPABASE_ANON_KEY: anonKey, SUPABASE_SERVICE_KEY: serviceKey, SUPABASE_DB_URL: dbUrl } = process.env;
  if (!url || !anonKey || !serviceKey || !dbUrl) {
    const s = JSON.parse(execFileSync('npx', ['-y', 'supabase@3.6.0', 'status', '-o', 'json'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })) as Record<string, string>;
    url = s.API_URL; anonKey = s.ANON_KEY; serviceKey = s.SERVICE_ROLE_KEY; dbUrl = s.DB_URL;
  }
  for (const u of [url, dbUrl]) if (!['127.0.0.1', 'localhost'].includes(new URL(u).hostname)) throw new Error('The database tests only run against a local stack.');
  return { url, anonKey, serviceKey, dbUrl };
}
export const LOCAL = stack();

const quiet = { auth: { persistSession: false, autoRefreshToken: false } };
export const anonymous = (): SupabaseClient => createClient(LOCAL.url, LOCAL.anonKey, quiet);
export const admin = (): SupabaseClient => createClient(LOCAL.url, LOCAL.serviceKey, quiet);

export interface Player { id: string; db: SupabaseClient }
/** A new player, signed in with a session of their own. */
export async function newPlayer(): Promise<Player> {
  const email = `test-${crypto.randomUUID()}@example.test`, password = crypto.randomUUID();
  const made = await admin().auth.admin.createUser({ email, password, email_confirm: true });
  if (made.error) throw made.error;
  const db = anonymous(), got = await db.auth.signInWithPassword({ email, password });
  if (got.error) throw got.error;
  return { id: made.data.user.id, db };
}

/** Runs SQL as the owner of the database, for what no player can see. */
export const sql = (text: string): string => execFileSync('psql', [LOCAL.dbUrl, '-v', 'ON_ERROR_STOP=1', '-qtAc', text], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
