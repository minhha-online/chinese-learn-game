// A Cloudflare preview plays as a guest, whatever settings its build was given: it must never reach the players' database.
// Cloudflare sets CF_PAGES in a Pages build and WORKERS_CI in a Workers build. Saves stay in the browser, under the preview's own address.

/** Turns accounts off in a Cloudflare build, before Vite reads the settings. Settings given here win over the .env files. */
export function guestOnCloudflare(env: Record<string, string | undefined> = process.env): boolean {
  if (!env.CF_PAGES && !env.WORKERS_CI) return false;
  env.VITE_ACCOUNTS = 'off';
  env.VITE_SUPABASE_URL = '';
  env.VITE_SUPABASE_PUBLISHABLE_KEY = '';
  env.VITE_SUPABASE_GOOGLE = '';
  return true;
}
