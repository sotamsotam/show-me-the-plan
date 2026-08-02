import { describe, expect, it } from 'vitest';
import { getStrapiJwtExpiryMs, isStrapiJwtExpired } from '@/lib/strapi-jwt';

function makeJwt(payload: Record<string, unknown>): string {
  const header = Buffer.from(
    JSON.stringify({ alg: 'HS256', typ: 'JWT' })
  ).toString('base64url');
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  return `${header}.${body}.sig`;
}

describe('strapi-jwt', () => {
  it('reads exp as milliseconds', () => {
    const jwt = makeJwt({ exp: 1_700_000_000 });
    expect(getStrapiJwtExpiryMs(jwt)).toBe(1_700_000_000_000);
  });

  it('treats empty or invalid tokens as expired', () => {
    expect(isStrapiJwtExpired('')).toBe(true);
    expect(isStrapiJwtExpired('not-a-jwt')).toBe(true);
    expect(isStrapiJwtExpired(makeJwt({ sub: '1' }))).toBe(true);
  });

  it('detects past and future expiry', () => {
    const now = 1_700_000_000_000;
    const expired = makeJwt({ exp: Math.floor(now / 1000) - 1 });
    const valid = makeJwt({ exp: Math.floor(now / 1000) + 60 });

    expect(isStrapiJwtExpired(expired, now)).toBe(true);
    expect(isStrapiJwtExpired(valid, now)).toBe(false);
  });
});
