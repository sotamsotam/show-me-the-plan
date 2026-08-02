'use client';

import { SessionProvider, signOut, useSession } from 'next-auth/react';
import { useEffect, useRef } from 'react';
import { STRAPI_JWT_EXPIRED_ERROR } from '@/lib/strapi-jwt';

function shouldSignOutOnUnauthorized(pathname: string): boolean {
  if (!pathname.startsWith('/api/')) {
    return false;
  }
  if (pathname.startsWith('/api/auth')) {
    return false;
  }
  if (pathname.startsWith('/api/register')) {
    return false;
  }
  return true;
}

function AuthExpiryGuard({ children }: { children: React.ReactNode }) {
  const { data: session } = useSession();
  const signingOutRef = useRef(false);

  useEffect(() => {
    if (
      session?.error === STRAPI_JWT_EXPIRED_ERROR &&
      !signingOutRef.current
    ) {
      signingOutRef.current = true;
      void signOut({ callbackUrl: '/login' });
    }
  }, [session?.error]);

  useEffect(() => {
    const originalFetch = window.fetch.bind(window);

    window.fetch = async (
      ...args: Parameters<typeof fetch>
    ): Promise<Response> => {
      const response = await originalFetch(...args);

      if (response.status !== 401 || signingOutRef.current) {
        return response;
      }

      const input = args[0];
      const rawUrl =
        typeof input === 'string'
          ? input
          : input instanceof Request
            ? input.url
            : String(input);

      let pathname = rawUrl;
      try {
        pathname = new URL(rawUrl, window.location.origin).pathname;
      } catch {
        // keep rawUrl
      }

      if (shouldSignOutOnUnauthorized(pathname)) {
        signingOutRef.current = true;
        void signOut({ callbackUrl: '/login' });
      }

      return response;
    };

    return () => {
      window.fetch = originalFetch;
    };
  }, []);

  return <>{children}</>;
}

export default function AuthSessionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SessionProvider>
      <AuthExpiryGuard>{children}</AuthExpiryGuard>
    </SessionProvider>
  );
}
