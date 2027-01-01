import { describe, expect, it } from 'vitest';
import { guestOnCloudflare } from '../../tools/build/guest';

const live = () => ({ VITE_ACCOUNTS: 'on', VITE_SUPABASE_URL: 'https://players.example', VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_example', VITE_SUPABASE_GOOGLE: 'on' });
const off = { VITE_ACCOUNTS: 'off', VITE_SUPABASE_URL: '', VITE_SUPABASE_PUBLISHABLE_KEY: '', VITE_SUPABASE_GOOGLE: '' };

describe('guestOnCloudflare', () => {
  it('takes every account setting away from a Cloudflare build', () => {
    for (const marker of ['CF_PAGES', 'WORKERS_CI']) {
      const env = { ...live(), [marker]: '1' };
      expect(guestOnCloudflare(env)).toBe(true);
      expect(env).toMatchObject(off);
    }
  });
  it('leaves any other build as it was set', () => {
    const env = live();
    expect(guestOnCloudflare(env)).toBe(false);
    expect(env).toEqual(live());
  });
});
