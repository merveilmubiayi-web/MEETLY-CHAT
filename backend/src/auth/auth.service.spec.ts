import { hashRefreshToken } from './auth.service';

describe('hashRefreshToken', () => {
  it('returns a deterministic SHA-256 digest without exposing the token', () => {
    const token = 'a-long-random-refresh-token-value';
    const first = hashRefreshToken(token);
    expect(first).toHaveLength(64);
    expect(first).toMatch(/^[a-f0-9]+$/);
    expect(hashRefreshToken(token)).toBe(first);
    expect(first).not.toBe(token);
  });

  it('produces different digests for different tokens', () => {
    expect(hashRefreshToken('token-one')).not.toBe(hashRefreshToken('token-two'));
  });
});
