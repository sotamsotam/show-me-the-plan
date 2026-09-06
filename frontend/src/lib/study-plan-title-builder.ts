export interface StudyPlanTitleParts {
  selectedTextbooks: string[];
  selectedStudyMethods: string[];
  rangeSuffix: string;
}

export function createEmptyStudyPlanTitleParts(): StudyPlanTitleParts {
  return {
    selectedTextbooks: [],
    selectedStudyMethods: [],
    rangeSuffix: '',
  };
}

export function formatSelectedTitleList(items: string[]): string | null {
  if (items.length === 0) {
    return null;
  }

  return items.join(', ');
}

export function formatSelectedTextbooks(textbooks: string[]): string | null {
  return formatSelectedTitleList(textbooks);
}

export function composeStudyPlanTitle(parts: StudyPlanTitleParts): string {
  const textbookPart = formatSelectedTitleList(parts.selectedTextbooks);
  const studyMethodPart = formatSelectedTitleList(parts.selectedStudyMethods);

  return [textbookPart, studyMethodPart, parts.rangeSuffix.trim()]
    .filter(Boolean)
    .join(' ');
}

export function hasSelectedStudyPlanTitleChips(parts: StudyPlanTitleParts): boolean {
  return parts.selectedTextbooks.length > 0 || parts.selectedStudyMethods.length > 0;
}

export function resolveWeeklyPlanDraftPrefix(
  currentPrefix: string,
  inputValue: string,
  parts: StudyPlanTitleParts
): string {
  return hasSelectedStudyPlanTitleChips(parts) ? currentPrefix : inputValue.trim();
}

export function composeWeeklyPlanDraftTitle(
  prefix: string,
  parts: StudyPlanTitleParts
): string {
  const chipPart = composeStudyPlanTitle({
    ...parts,
    rangeSuffix: '',
  });

  return [prefix.trim(), chipPart].filter(Boolean).join(' ');
}

export function toggleStudyPlanTitleSelection(
  current: string | null,
  value: string
): string | null {
  return current === value ? null : value;
}

export function toggleStudyPlanTitleListSelection(
  current: string[],
  value: string,
  presetOrder?: string[]
): string[] {
  const next = current.includes(value)
    ? current.filter((item) => item !== value)
    : [...current, value];

  if (!presetOrder || presetOrder.length === 0) {
    return next;
  }

  return presetOrder.filter((item) => next.includes(item));
}
