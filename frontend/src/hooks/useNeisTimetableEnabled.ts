'use client';

import { useSession } from 'next-auth/react';
import { useManagerStudent } from '@/contexts/ManagerStudentContext';
import { useAccount } from '@/contexts/AccountContext';
import { isNeisStudent } from '@/types/school';

export function useNeisTimetableEnabled() {
  const { account, hydrated: accountHydrated } = useAccount();
  const { isManagerMode, selectedStudent } = useManagerStudent();
  const { data: session, status: sessionStatus } = useSession();

  const schoolLevel = isManagerMode
    ? (selectedStudent?.schoolLevel ?? null)
    : (account?.profile?.schoolLevel ?? session?.user?.schoolLevel ?? null);

  const loading =
    !isManagerMode &&
    !schoolLevel &&
    (sessionStatus === 'loading' || !accountHydrated);

  return {
    loading,
    usesNeisTimetable: schoolLevel ? isNeisStudent(schoolLevel) : false,
  };
}
