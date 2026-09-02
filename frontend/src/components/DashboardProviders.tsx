'use client';

import { type ReactNode } from 'react';
import { AccountProvider } from '@/contexts/AccountContext';
import type { AccountInfo } from '@/types/school';

interface DashboardProvidersProps {
  initialAccount: AccountInfo | null;
  children: ReactNode;
}

export default function DashboardProviders({
  initialAccount,
  children,
}: DashboardProvidersProps) {
  return <AccountProvider initialAccount={initialAccount}>{children}</AccountProvider>;
}
