import { afterEach, describe, expect, it, vi } from 'vitest';
import { accountsConfig } from '../../src/account/config';

const settings = (accounts: string): void => {
  vi.stubEnv('VITE_ACCOUNTS', accounts);
  vi.stubEnv('VITE_SUPABASE_URL', 'https://project.example');
  vi.stubEnv('VITE_SUPABASE_PUBLISHABLE_KEY', 'sb_publishable_example');
};
afterEach(() => vi.unstubAllEnvs());

describe('accountsConfig', () => {
  it('signs in for everyone when accounts are on', () => {
    settings('on');
    expect(accountsConfig('')).toMatchObject({ url: 'https://project.example' });
  });
  it('signs in only on the try-out address when accounts are being tried', () => {
    settings('test');
    expect(accountsConfig('')).toBeNull();
    expect(accountsConfig('?lang=en')).toBeNull();
    expect(accountsConfig('?accounts=on')).toMatchObject({ url: 'https://project.example' });
  });
  it('stays off without the setting, whatever the address says', () => {
    settings('');
    expect(accountsConfig('?accounts=on')).toBeNull();
  });
});
