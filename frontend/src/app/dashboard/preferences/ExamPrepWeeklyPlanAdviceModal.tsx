'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import {
  ManualCalloutCard,
  ManualSubjectCard,
} from '@/components/guide/manual-content';
import type { ExamPrepManualAdviceResult } from '@/lib/exam-prep-manual-advice';
import { formatPrepWeekLabel } from '@/lib/exam-countdown';

interface ExamPrepWeeklyPlanAdviceModalProps {
  open: boolean;
  onClose: () => void;
  weekNumber: number;
  subjectLabel: string;
  advice: ExamPrepManualAdviceResult;
}

export default function ExamPrepWeeklyPlanAdviceModal({
  open,
  onClose,
  weekNumber,
  subjectLabel,
  advice,
}: ExamPrepWeeklyPlanAdviceModalProps) {
  useEffect(() => {
    if (!open) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose();
      }
    }

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) {
    return null;
  }

  const weekLabel = formatPrepWeekLabel(weekNumber);
  const { weekGuide, subjectSection, fallbackMessage } = advice;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={onClose}
    >
      <div
        className="flex max-h-[min(36rem,calc(100vh-2rem))] w-full max-w-2xl flex-col rounded-xl border border-gray-200 bg-white shadow-lg dark:border-neutral-700 dark:bg-zinc-900"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="exam-prep-advice-title"
        aria-describedby="exam-prep-advice-description"
      >
        <div className="border-b border-gray-200 p-6 dark:border-neutral-700">
          <h2
            id="exam-prep-advice-title"
            className="text-lg font-semibold text-gray-900 dark:text-gray-100"
          >
            {weekLabel} · {subjectLabel} 조언
          </h2>
          {weekGuide ? (
            <p id="exam-prep-advice-description" className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              {weekGuide.tagline} — {weekGuide.goal}
            </p>
          ) : (
            <p id="exam-prep-advice-description" className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              실전 메뉴얼에서 해당 주차 조언을 찾을 수 없습니다.
            </p>
          )}
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-6">
          {weekGuide?.mission ? (
            <div className="mb-4">
              <ManualCalloutCard
                callout={{ type: 'mission', title: '금주의 미션', text: weekGuide.mission }}
              />
            </div>
          ) : null}

          {subjectSection ? (
            <ManualSubjectCard subject={subjectSection} />
          ) : fallbackMessage ? (
            <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-400">
              {fallbackMessage}
            </p>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-200 p-6 dark:border-neutral-700">
          <Link
            href="/dashboard/guide/exam-study-manual"
            className="text-sm font-medium text-[#1b76e0] hover:underline dark:text-[#6eb0ff]"
          >
            실전 메뉴얼 전체 보기
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium hover:bg-gray-50 dark:border-neutral-700 dark:hover:bg-zinc-800"
          >
            닫기
          </button>
        </div>
      </div>
    </div>
  );
}
