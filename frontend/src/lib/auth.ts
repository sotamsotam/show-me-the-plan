import type { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import { getToken } from 'next-auth/jwt';
import { cookies } from 'next/headers';
import type { NextRequest } from 'next/server';
import { buildSubscriptionSession } from '@/lib/subscription-access';
import {
  STRAPI_JWT_EXPIRED_ERROR,
  isStrapiJwtExpired,
} from '@/lib/strapi-jwt';
import { verifyTurnstileToken } from '@/lib/turnstile';
import type { AccountInfo } from '@/types/school';

const STRAPI_URL = process.env.STRAPI_URL ?? 'http://localhost:1337';

async function fetchAccountInfo(jwt: string): Promise<AccountInfo | null> {
  const res = await fetch(`${STRAPI_URL}/api/user-profiles/me`, {
    headers: { Authorization: `Bearer ${jwt}` },
    cache: 'no-store',
  });

  if (!res.ok) {
    return null;
  }

  const data = await res.json();
  return {
    user: data.user ?? null,
    role: data.role ?? null,
    profile: data.profile ?? null,
    subscription: data.subscription ?? null,
  };
}

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        identifier: { label: 'Email or Username', type: 'text' },
        password: { label: 'Password', type: 'password' },
        turnstileToken: { label: 'Turnstile Token', type: 'text' },
      },
      async authorize(credentials) {
        if (!credentials?.identifier || !credentials?.password) {
          return null;
        }

        const turnstileResult = await verifyTurnstileToken(
          credentials.turnstileToken
        );
        if (!turnstileResult.ok) {
          throw new Error(turnstileResult.message);
        }

        const res = await fetch(`${STRAPI_URL}/api/auth/local`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            identifier: credentials.identifier,
            password: credentials.password,
          }),
        });

        const data = await res.json();

        if (!res.ok) {
          return null;
        }

        const account = await fetchAccountInfo(data.jwt);

        return {
          id: String(data.user.id),
          email: data.user.email,
          username: data.user.username,
          strapiJwt: data.jwt,
          roleType: account?.role?.type,
          managerStatus: account?.profile?.managerStatus ?? null,
          schoolLevel: account?.profile?.schoolLevel ?? null,
          isOperator: account?.profile?.isOperator === true,
          subscription: buildSubscriptionSession(account?.subscription),
        };
      },
    }),
  ],
  session: {
    strategy: 'jwt',
  },
  pages: {
    signIn: '/login',
  },
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id;
        token.email = user.email;
        token.username = user.username;
        token.strapiJwt = user.strapiJwt;
        token.roleType = user.roleType;
        token.managerStatus = user.managerStatus;
        token.schoolLevel = user.schoolLevel ?? null;
        token.isOperator = user.isOperator === true;
        token.subscription = user.subscription ?? null;
        delete token.error;
      }

      if (trigger === 'update' && session) {
        if (typeof session.username === 'string') {
          token.username = session.username;
        }
        if (typeof session.email === 'string') {
          token.email = session.email;
        }
      }

      if (
        token.error === STRAPI_JWT_EXPIRED_ERROR ||
        isStrapiJwtExpired(typeof token.strapiJwt === 'string' ? token.strapiJwt : '')
      ) {
        token.strapiJwt = '';
        token.error = STRAPI_JWT_EXPIRED_ERROR;
      }

      return token;
    },
    async session({ session, token }) {
      if (token.error === STRAPI_JWT_EXPIRED_ERROR) {
        session.error = STRAPI_JWT_EXPIRED_ERROR;
      }

      if (session.user) {
        session.user.id = token.id;
        session.user.email = token.email as string;
        session.user.username = token.username;
        session.user.roleType = token.roleType;
        session.user.managerStatus = token.managerStatus;
        session.user.schoolLevel = token.schoolLevel ?? null;
        session.user.isOperator = token.isOperator === true;
        session.user.subscription = token.subscription ?? null;
      }
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
};

export async function getServerStrapiJwt(
  request?: NextRequest
): Promise<string | null> {
  const req: NextRequest =
    request ??
    ({
      headers: {
        cookie: cookies()
          .getAll()
          .map(({ name, value }) => `${name}=${value}`)
          .join('; '),
      },
    } as unknown as NextRequest);

  const token = await getToken({
    req,
    secret: process.env.NEXTAUTH_SECRET,
  });

  const jwt = token?.strapiJwt ?? null;
  if (!jwt || isStrapiJwtExpired(jwt)) {
    return null;
  }

  return jwt;
}
