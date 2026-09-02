'use client';

import { type ReactNode, useEffect, useState } from 'react';
import ManagerStudentGuard from '@/components/ManagerStudentGuard';
import ManagerStudentSelector from '@/components/ManagerStudentSelector';
import { useAccount } from '@/contexts/AccountContext';
import { ManagerStudentProvider } from '@/contexts/ManagerStudentContext';
import { ProfileSubjectsProvider } from '@/contexts/ProfileSubjectsContext';
import type { ManagedStudent } from '@/lib/manager-student';

interface DashboardShellProps {
  children: ReactNode;
}

export default function DashboardShell({ children }: DashboardShellProps) {
  const { isApprovedManager: isManagerMode } = useAccount();
  const [initialStudents, setInitialStudents] = useState<ManagedStudent[]>([]);

  useEffect(() => {
    if (!isManagerMode) {
      setInitialStudents([]);
      return;
    }

    let cancelled = false;

    async function loadStudents() {
      try {
        const studentsRes = await fetch('/api/profile/manager/students', {
          credentials: 'include',
        });
        const studentsData = await studentsRes.json();

        if (cancelled) {
          return;
        }

        if (studentsRes.ok) {
          setInitialStudents(studentsData.students ?? []);
        } else {
          setInitialStudents([]);
        }
      } catch {
        if (!cancelled) {
          setInitialStudents([]);
        }
      }
    }

    void loadStudents();

    return () => {
      cancelled = true;
    };
  }, [isManagerMode]);

  return (
    <div className="flex min-h-0 w-full flex-1 flex-col overflow-hidden">
      <ManagerStudentProvider isManagerMode={isManagerMode} initialStudents={initialStudents}>
        <ProfileSubjectsProvider>
          <ManagerStudentSelector />
          <ManagerStudentGuard>{children}</ManagerStudentGuard>
        </ProfileSubjectsProvider>
      </ManagerStudentProvider>
    </div>
  );
}
