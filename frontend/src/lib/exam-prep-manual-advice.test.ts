import { describe, expect, it } from 'vitest';

import {
  isExamPrepManualAdviceAvailable,
  resolveExamPrepManualAdvice,
} from '@/lib/exam-prep-manual-advice';
import type { UserSubject } from '@/lib/user-subject';

function subject(
  id: string,
  label: string,
  category?: UserSubject['category']
): UserSubject {
  return {
    id,
    label,
    category,
    source: 'neis',
  };
}

describe('isExamPrepManualAdviceAvailable', () => {
  it('returns true for D-4 through D-1 week numbers', () => {
    expect(isExamPrepManualAdviceAvailable(4)).toBe(true);
    expect(isExamPrepManualAdviceAvailable(1)).toBe(true);
  });

  it('returns false for week numbers outside the manual range', () => {
    expect(isExamPrepManualAdviceAvailable(5)).toBe(false);
    expect(isExamPrepManualAdviceAvailable(0)).toBe(false);
  });
});

describe('resolveExamPrepManualAdvice', () => {
  it('maps D-4 korean to the 국어 section', () => {
    const result = resolveExamPrepManualAdvice(4, subject('korean', '국어', 'korean'));

    expect(result.weekGuide?.id).toBe('d4');
    expect(result.subjectSection?.title).toBe('국어');
    expect(result.matchKind).toBe('exact');
    expect(result.fallbackMessage).toBeNull();
  });

  it('maps D-1 korean to the combined section', () => {
    const result = resolveExamPrepManualAdvice(1, subject('korean', '국어', 'korean'));

    expect(result.weekGuide?.id).toBe('d1');
    expect(result.subjectSection?.title).toBe('국어·탐구·기타 과목');
    expect(result.matchKind).toBe('combined-d1');
  });

  it('maps D-1 science to the combined section', () => {
    const result = resolveExamPrepManualAdvice(1, subject('science', '과학', 'science'));

    expect(result.subjectSection?.title).toBe('국어·탐구·기타 과목');
    expect(result.matchKind).toBe('combined-d1');
  });

  it('maps D-3 tech_home to the 기타 과목 section', () => {
    const result = resolveExamPrepManualAdvice(3, subject('tech_home', '기가', 'tech_home'));

    expect(result.weekGuide?.id).toBe('d3');
    expect(result.subjectSection?.title.startsWith('기타 과목')).toBe(true);
    expect(result.matchKind).toBe('exact');
  });

  it('returns week-only guidance for D-4 기타 과목 without a dedicated section', () => {
    const result = resolveExamPrepManualAdvice(4, subject('tech_home', '기가', 'tech_home'));

    expect(result.weekGuide?.id).toBe('d4');
    expect(result.subjectSection).toBeNull();
    expect(result.matchKind).toBe('week-only');
    expect(result.fallbackMessage).toContain('건드리지 않');
  });

  it('returns no week guide for week numbers beyond the manual', () => {
    const result = resolveExamPrepManualAdvice(5, subject('korean', '국어', 'korean'));

    expect(result.weekGuide).toBeNull();
    expect(result.subjectSection).toBeNull();
    expect(result.matchKind).toBe('none');
  });

  it('falls back to label hints for custom subjects without category', () => {
    const result = resolveExamPrepManualAdvice(3, subject('custom-life', '생활과학'));

    expect(result.subjectSection?.title.startsWith('사회·과학·역사')).toBe(true);
    expect(result.matchKind).toBe('label-fallback');
  });

  it('returns week-only fallback when label hints do not match', () => {
    const result = resolveExamPrepManualAdvice(3, subject('custom-essay', '논술 특강'));

    expect(result.weekGuide?.id).toBe('d3');
    expect(result.subjectSection).toBeNull();
    expect(result.matchKind).toBe('week-only');
    expect(result.fallbackMessage).toContain('과목별 조언이 없습니다');
  });
});
