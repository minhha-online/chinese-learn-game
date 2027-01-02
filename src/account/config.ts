// Is this build able to sign in? Only with all three public settings, and never as a single file (docs/accounts-runbook.md).

/** Where the browser keeps who was last signed in: a name to show, and nothing that proves anything. */
export const LAST_ACCOUNT = 'stolen-words-account';

export interface AccountsConfig { url: string; key: string; google: boolean }

/**
 * null: this is a game that keeps progress in the browser only. The test is first, so a build without accounts drops them.
 * VITE_ACCOUNTS=on signs in for everyone; =test only on an address with ?accounts=on, to try it before the players see it.
 */
export function accountsConfig(search = location.search): AccountsConfig | null {
  const setting = import.meta.env.VITE_ACCOUNTS;
  if (setting !== 'on' && setting !== 'test' || import.meta.env.MODE === 'single' || import.meta.env.MODE === 'trial') return null;
  if (setting === 'test' && new URLSearchParams(search).get('accounts') !== 'on') return null;
  const url = import.meta.env.VITE_SUPABASE_URL, key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  return url && key ? { url, key, google: import.meta.env.VITE_SUPABASE_GOOGLE === 'on' } : null;
}
