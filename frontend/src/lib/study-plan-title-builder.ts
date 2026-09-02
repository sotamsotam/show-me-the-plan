export interface StudyPlanTitleParts {
  selectedTextbooks: string[];
  selectedStudyMethod: string | null;
  rangeSuffix: string;
}

export function createEmptyStudyPlanTitleParts(): StudyPlanTitleParts {
  return {
    selectedTextbooks: [],
    selectedStudyMethod: null,
    rangeSuffix: '',
  };
}

export function formatSelectedTextbooks(textbooks: string[]): string | null {
  if (textbooks.length === 0) {
    return null;
  }

  return textbooks.join(', ');
}

export function composeStudyPlanTitle(parts: StudyPlanTitleParts): string {
  const textbookPart = formatSelectedTextbooks(parts.selectedTextbooks);

  return [textbookPart, parts.selectedStudyMethod, parts.rangeSuffix.trim()]
    .filter(Boolean)
    .join(' ');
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
