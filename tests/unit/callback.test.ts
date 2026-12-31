// What a sign-in leaves in the address, and where it may return to (accounts A3).
import { describe, expect, it } from 'vitest';
import { readCallback, returnAddress } from '../../src/auth/callback';

const HOME = 'https://example.github.io/chinese-learn-game/';

describe('the address a sign-in comes back to', () => {
  it('takes the code and leaves the address clean, with the game’s own settings and place', () => {
    expect(readCallback(`${HOME}?lang=en&code=abc&state=s#day-3`)).toEqual({ code: 'abc', failed: false, clean: `${HOME}?lang=en#day-3` });
  });
  it('knows a refusal, and tokens after the # are never used or left', () => {
    expect(readCallback(`${HOME}?error=access_denied&error_description=no`)).toEqual({ code: null, failed: true, clean: HOME });
    expect(readCallback(`${HOME}#access_token=a&refresh_token=b`)).toEqual({ code: null, failed: false, clean: HOME });
    expect(readCallback(`${HOME}#error=server_error`).failed).toBe(true);
  });
  it('leaves an ordinary address alone', () => {
    expect(readCallback(`${HOME}?lang=en#picnic`).clean).toBeNull();
  });
  it('returns to this page only, whatever a parameter asks for', () => {
    expect(returnAddress(`${HOME}?lang=en&redirect_to=https://evil.example/&code=old#x`)).toBe(`${HOME}?lang=en`);
  });
});
