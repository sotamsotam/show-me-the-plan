'use client';

import { useCallback, useEffect, useState } from 'react';
import { useStudentApi } from '@/hooks/useStudentApi';
import {
  createEmptyExamPrepWeeklyPlansContext,
  fetchExamPrepWeeklyPlansContext,
  type ExamPrepWeeklyPlansContext,
} from '@/lib/exam-prep-weekly-plans-context';
import type { ExamPrepWeeklyPlans } from '@/lib/exam-prep-weekly-plan';

export function useExamPrepWeeklyPlansContext(options?: { enabled?: boolean }) {
  const enabled = options?.enabled ?? true;
  const { withStudent, studentUserId } = useStudentApi();
  const [context, setContext] = useState<ExamPrepWeeklyPlansContext>(
    createEmptyExamPrepWeeklyPlansContext
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const patchPlans = useCallback(
    (updater: (plans: ExamPrepWeeklyPlans) => ExamPrepWeeklyPlans) => {
      setContext((previous) => ({
        ...previous,
        plans: updater(previous.plans),
      }));
    },
    []
  );

  const refresh = useCallback(async (): Promise<ExamPrepWeeklyPlansContext> => {
    setLoading(true);
    setError(null);

    const result = await fetchExamPrepWeeklyPlansContext(withStudent);

    if (result.ok) {
      setContext(result.context);
      setLoading(false);
      return result.context;
    }

    const empty = createEmptyExamPrepWeeklyPlansContext();
    setContext(empty);
    setError(result.error ?? null);
    setLoading(false);
    return empty;
  }, [withStudent]);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    void refresh();
  }, [enabled, refresh, studentUserId]);

  return { context, loading, error, refresh, patchPlans };
}
