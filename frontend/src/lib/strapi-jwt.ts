export const STRAPI_JWT_EXPIRED_ERROR = 'StrapiJwtExpired' as const;

export type StrapiJwtExpiredError = typeof STRAPI_JWT_EXPIRED_ERROR;

function decodeJwtPayload(jwt: string): { exp?: number } | null {
  const parts = jwt.split('.');
  if (parts.length < 2) {
    return null;
  }

  try {
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(
      base64.length + ((4 - (base64.length % 4)) % 4),
      '='
    );
    const json =
      typeof atob === 'function'
        ? atob(padded)
        : Buffer.from(padded, 'base64').toString('utf8');
    return JSON.parse(json) as { exp?: number };
  } catch {
    return null;
  }
}

/** Strapi JWT `exp`(초)를 ms로 반환. 없거나 파싱 실패 시 null. */
export function getStrapiJwtExpiryMs(jwt: string): number | null {
  const payload = decodeJwtPayload(jwt);
  if (typeof payload?.exp !== 'number') {
    return null;
  }
  return payload.exp * 1000;
}

/** 만료·파싱 실패·빈 토큰은 모두 만료로 간주. */
export function isStrapiJwtExpired(jwt: string, nowMs = Date.now()): boolean {
  if (!jwt) {
    return true;
  }
  const expiryMs = getStrapiJwtExpiryMs(jwt);
  if (expiryMs == null) {
    return true;
  }
  return expiryMs <= nowMs;
}
