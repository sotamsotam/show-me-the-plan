import { describe, expect, it } from 'vitest';
import {
  composeStudyPlanTitle,
  createEmptyStudyPlanTitleParts,
  formatSelectedTextbooks,
  toggleStudyPlanTitleListSelection,
  toggleStudyPlanTitleSelection,
} from './study-plan-title-builder';

describe('study-plan-title-builder', () => {
  it('composeStudyPlanTitle joins selected parts with spaces', () => {
    expect(
      composeStudyPlanTitle({
        selectedTextbooks: ['쎈 수학'],
        selectedStudyMethod: '유형',
        rangeSuffix: '1과 - 2과',
      })
    ).toBe('쎈 수학 유형 1과 - 2과');
  });

  it('composeStudyPlanTitle joins multiple textbooks with commas', () => {
    expect(
      composeStudyPlanTitle({
        selectedTextbooks: ['교과서', '자습서'],
        selectedStudyMethod: '단권화',
        rangeSuffix: '',
      })
    ).toBe('교과서, 자습서 단권화');
  });

  it('composeStudyPlanTitle skips empty parts', () => {
    expect(
      composeStudyPlanTitle({
        ...createEmptyStudyPlanTitleParts(),
        selectedTextbooks: ['RPM'],
      })
    ).toBe('RPM');
  });

  it('formatSelectedTextbooks returns null for an empty list', () => {
    expect(formatSelectedTextbooks([])).toBeNull();
    expect(formatSelectedTextbooks(['교과서', '자습서'])).toBe('교과서, 자습서');
  });

  it('toggleStudyPlanTitleSelection deselects the same value', () => {
    expect(toggleStudyPlanTitleSelection('개념', '개념')).toBeNull();
    expect(toggleStudyPlanTitleSelection(null, '개념')).toBe('개념');
  });

  it('toggleStudyPlanTitleListSelection toggles values and preserves preset order', () => {
    const order = ['교과서', '자습서', '평가문제집'];

    expect(toggleStudyPlanTitleListSelection([], '자습서', order)).toEqual(['자습서']);
    expect(
      toggleStudyPlanTitleListSelection(['교과서'], '자습서', order)
    ).toEqual(['교과서', '자습서']);
    expect(
      toggleStudyPlanTitleListSelection(['교과서', '자습서'], '교과서', order)
    ).toEqual(['자습서']);
    expect(
      toggleStudyPlanTitleListSelection(['자습서', '교과서'], '평가문제집', order)
    ).toEqual(['교과서', '자습서', '평가문제집']);
  });
});
