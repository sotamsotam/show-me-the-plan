import {
  EXAM_STUDY_MANUAL,
  type ManualSubjectSection,
  type ManualWeekGuide,
} from '@/content/guide/exam-study-manual';
import {
  findUserSubject,
  isLegacyStudyPlanSubject,
  type LegacyStudyPlanSubject,
  type UserSubject,
} from '@/lib/user-subject';

export const MAX_EXAM_PREP_MANUAL_WEEK_NUMBER = 4;

export type ExamPrepManualAdviceMatchKind =
  | 'exact'
  | 'combined-d1'
  | 'label-fallback'
  | 'week-only'
  | 'none';

export type ExamPrepManualAdviceInput = Pick<UserSubject, 'id' | 'label' | 'category'>;

export type ExamPrepManualAdviceResult = {
  weekGuide: ManualWeekGuide | null;
  subjectSection: ManualSubjectSection | null;
  matchKind: ExamPrepManualAdviceMatchKind;
  fallbackMessage: string | null;
};

const EXPLORATION_CATEGORIES: LegacyStudyPlanSubject[] = [
  'social',
  'science',
  'history',
  'ethics',
];

const OTHER_CATEGORIES: LegacyStudyPlanSubject[] = [
  'tech_home',
  'info',
  'chinese',
  'other',
];

const SECTION_PREFIX_BY_CATEGORY: Record<LegacyStudyPlanSubject, string> = {
  korean: '국어',
  english: '영어',
  math: '수학',
  social: '사회·과학·역사',
  science: '사회·과학·역사',
  history: '사회·과학·역사',
  ethics: '사회·과학·역사',
  tech_home: '기타 과목',
  info: '기타 과목',
  chinese: '기타 과목',
  other: '기타 과목',
};

const D4_OTHER_OVERVIEW_HINT =
  '제2외국어, 기가, 정보 등 음미체 및 기타 과목은 4주 차에 절대 건드리지 않습니다.';

const NO_SUBJECT_SECTION_MESSAGE =
  '이 주차·과목에 대한 과목별 조언이 없습니다. 실전 메뉴얼 전체를 참고해 주세요.';

export function isExamPrepManualAdviceAvailable(weekNumber: number): boolean {
  return Number.isInteger(weekNumber) && weekNumber >= 1 && weekNumber <= MAX_EXAM_PREP_MANUAL_WEEK_NUMBER;
}

function resolveWeekGuide(weekNumber: number): ManualWeekGuide | null {
  if (!isExamPrepManualAdviceAvailable(weekNumber)) {
    return null;
  }

  return EXAM_STUDY_MANUAL.weekGuides.find((week) => week.id === `d${weekNumber}`) ?? null;
}

function matchesSectionTitle(sectionTitle: string, prefix: string): boolean {
  return sectionTitle === prefix || sectionTitle.startsWith(prefix);
}

function findSectionByPrefix(
  subjects: ManualSubjectSection[],
  prefix: string
): ManualSubjectSection | null {
  return subjects.find((section) => matchesSectionTitle(section.title, prefix)) ?? null;
}

function isD1CombinedCategory(category: LegacyStudyPlanSubject): boolean {
  return (
    category === 'korean' ||
    EXPLORATION_CATEGORIES.includes(category) ||
    OTHER_CATEGORIES.includes(category)
  );
}

function findSubjectSection(
  weekGuide: ManualWeekGuide,
  weekNumber: number,
  category: LegacyStudyPlanSubject
): ManualSubjectSection | null {
  const subjects = weekGuide.subjects;

  if (weekNumber === 1) {
    if (category === 'english') {
      return findSectionByPrefix(subjects, '영어');
    }

    if (category === 'math') {
      return findSectionByPrefix(subjects, '수학');
    }

    if (isD1CombinedCategory(category)) {
      return findSectionByPrefix(subjects, '국어·탐구·기타 과목');
    }

    return null;
  }

  const prefix = SECTION_PREFIX_BY_CATEGORY[category];
  return findSectionByPrefix(subjects, prefix);
}

function resolveCategoryFromLabel(label: string): LegacyStudyPlanSubject | null {
  const normalized = label.trim();

  if (!normalized) {
    return null;
  }

  if (/국어/.test(normalized)) {
    return 'korean';
  }

  if (/영어/.test(normalized)) {
    return 'english';
  }

  if (/수학/.test(normalized)) {
    return 'math';
  }

  if (/사회|과학|역사|도덕|탐구|생활/.test(normalized)) {
    return 'science';
  }

  if (/기가|정보|한문|한자|외국어|일본|중국/.test(normalized)) {
    return 'other';
  }

  return null;
}

function buildWeekOnlyFallbackMessage(
  weekGuide: ManualWeekGuide,
  category: LegacyStudyPlanSubject
): string {
  if (weekGuide.id === 'd4' && OTHER_CATEGORIES.includes(category)) {
    const overviewHint = weekGuide.overview.find((paragraph) =>
      paragraph.includes('건드리지 않')
    );

    return overviewHint ?? D4_OTHER_OVERVIEW_HINT;
  }

  return NO_SUBJECT_SECTION_MESSAGE;
}

function resolveAdviceCategory(
  subject: ExamPrepManualAdviceInput,
  subjects?: UserSubject[]
): { category: LegacyStudyPlanSubject | null; fromLabel: boolean } {
  if (isLegacyStudyPlanSubject(subject.id)) {
    return { category: subject.id, fromLabel: false };
  }

  if (subject.category) {
    return { category: subject.category, fromLabel: false };
  }

  const found = findUserSubject(subject.id, subjects);
  if (found?.category) {
    return { category: found.category, fromLabel: false };
  }

  const labelCategory = resolveCategoryFromLabel(subject.label);
  if (labelCategory) {
    return { category: labelCategory, fromLabel: true };
  }

  return { category: null, fromLabel: false };
}

export function resolveExamPrepManualAdvice(
  weekNumber: number,
  subject: ExamPrepManualAdviceInput,
  subjects?: UserSubject[]
): ExamPrepManualAdviceResult {
  const weekGuide = resolveWeekGuide(weekNumber);

  if (!weekGuide) {
    return {
      weekGuide: null,
      subjectSection: null,
      matchKind: 'none',
      fallbackMessage: null,
    };
  }

  const { category: resolvedCategory, fromLabel } = resolveAdviceCategory(subject, subjects);

  if (!resolvedCategory) {
    return {
      weekGuide,
      subjectSection: null,
      matchKind: 'week-only',
      fallbackMessage: NO_SUBJECT_SECTION_MESSAGE,
    };
  }

  let matchKind: ExamPrepManualAdviceMatchKind = fromLabel ? 'label-fallback' : 'exact';

  const subjectSection = findSubjectSection(weekGuide, weekNumber, resolvedCategory);

  if (subjectSection) {
    if (weekNumber === 1 && isD1CombinedCategory(resolvedCategory)) {
      matchKind = 'combined-d1';
    } else if (fromLabel) {
      matchKind = 'label-fallback';
    }

    return {
      weekGuide,
      subjectSection,
      matchKind,
      fallbackMessage: null,
    };
  }

  const fallbackMessage =
    weekGuide.id === 'd4' && OTHER_CATEGORIES.includes(resolvedCategory)
      ? buildWeekOnlyFallbackMessage(weekGuide, resolvedCategory)
      : NO_SUBJECT_SECTION_MESSAGE;

  return {
    weekGuide,
    subjectSection: null,
    matchKind: 'week-only',
    fallbackMessage,
  };
}
