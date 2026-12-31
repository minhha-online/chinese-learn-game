// Is this build able to sign in? Only with all three public settings, and never as a single file (docs/accounts-runbook.md).

export interface AccountsConfig { url: string; key: string; google: boolean }

/** null: this is a game that keeps progress in the browser only. The test is first, so a build without accounts drops them. */
export function accountsConfig(): AccountsConfig | null {
  if (import.meta.env.VITE_ACCOUNTS !== 'on' || import.meta.env.MODE === 'single' || import.meta.env.MODE === 'trial') return null;
  const url = import.meta.env.VITE_SUPABASE_URL, key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  return url && key ? { url, key, google: import.meta.env.VITE_SUPABASE_GOOGLE === 'on' } : null;
}
