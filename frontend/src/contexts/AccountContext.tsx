'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { isApprovedManager, type AccountInfo } from '@/types/school';

interface AccountContextValue {
  account: AccountInfo | null;
  isApprovedManager: boolean;
  hydrated: boolean;
  updateAccount: (account: AccountInfo | null) => void;
  refreshAccount: () => Promise<void>;
}

const AccountContext = createContext<AccountContextValue | null>(null);

export function mergeAccountInfo(
  current: AccountInfo | null,
  next: AccountInfo
): AccountInfo {
  return {
    user: next.user ?? current?.user ?? null,
    role: next.role ?? current?.role ?? null,
    profile: next.profile ?? current?.profile ?? null,
    subscription:
      next.subscription !== undefined ? next.subscription : current?.subscription ?? null,
  };
}

function hasResolvedSchoolLevel(account: AccountInfo | null): boolean {
  return Boolean(account?.profile?.schoolLevel) || isApprovedManager(account);
}

export function AccountProvider({
  initialAccount,
  children,
}: {
  initialAccount: AccountInfo | null;
  children: ReactNode;
}) {
  const [account, setAccount] = useState<AccountInfo | null>(initialAccount);
  const [hydrated, setHydrated] = useState(() => hasResolvedSchoolLevel(initialAccount));

  useEffect(() => {
    setAccount(initialAccount);
    if (hasResolvedSchoolLevel(initialAccount)) {
      setHydrated(true);
    }
  }, [initialAccount]);

  const refreshAccount = useCallback(async () => {
    try {
      const res = await fetch('/api/profile/me', { credentials: 'include' });
      const data = await res.json();

      if (!res.ok) {
        return;
      }

      setAccount({
        user: data.user ?? null,
        role: data.role ?? null,
        profile: data.profile ?? null,
        subscription: data.subscription ?? null,
      });
    } catch {
      // keep existing account on failure
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (hasResolvedSchoolLevel(initialAccount)) {
      return;
    }

    void refreshAccount();
  }, [initialAccount, refreshAccount]);

  const updateAccount = useCallback((next: AccountInfo | null) => {
    if (next === null) {
      setAccount(null);
    } else {
      setAccount((current) => mergeAccountInfo(current, next));
    }
    setHydrated(true);
  }, []);

  const value = useMemo(
    () => ({
      account,
      isApprovedManager: isApprovedManager(account),
      hydrated,
      updateAccount,
      refreshAccount,
    }),
    [account, hydrated, refreshAccount, updateAccount]
  );

  return <AccountContext.Provider value={value}>{children}</AccountContext.Provider>;
}

export function useAccount(): AccountContextValue {
  const context = useContext(AccountContext);

  if (!context) {
    return {
      account: null,
      isApprovedManager: false,
      hydrated: true,
      updateAccount: () => {},
      refreshAccount: async () => {},
    };
  }

  return context;
}
