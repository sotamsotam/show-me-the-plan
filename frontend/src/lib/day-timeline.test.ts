import { describe, expect, it } from 'vitest';

import {
  buildExecutedTodoBlocks,
  buildPlannedTodoBlocks,
} from '@/lib/day-timeline';
import type { ExpandedStudyPlanTodoEvent, StudyPlanTodo } from '@/lib/study-plan-todo';
import type { UserSubject } from '@/lib/user-subject';

const profileSubjects: UserSubject[] = [
  { id: 'neis-english1', label: '영어Ⅰ', category: 'english', source: 'neis' },
  { id: 'custom-essay', label: '논술', source: 'custom' },
];

function makeEvent(
  overrides: Partial<ExpandedStudyPlanTodoEvent> & Pick<ExpandedStudyPlanTodoEvent, 'id'>
): ExpandedStudyPlanTodoEvent {
  return {
    todoId: 1,
    subject: 'english',
    title: '3단원 복습',
    start: '2026-06-12T10:00:00',
    end: '2026-06-12T11:00:00',
    date: '2026-06-12',
    recurrenceType: 'once',
    hasOverride: false,
    ...overrides,
  };
}

function makeTodo(
  partial: Partial<StudyPlanTodo> & Pick<StudyPlanTodo, 'id'>
): StudyPlanTodo {
  return {
    subject: 'english',
    title: '3단원 복습',
    startTime: '10:00',
    endTime: '11:00',
    recurrenceType: 'once',
    daysOfWeek: [],
    validFrom: null,
    validUntil: null,
    date: '2026-06-12',
    excludedDates: [],
    overrides: {},
    executionRecords: {},
    ...partial,
  };
}

describe('buildPlannedTodoBlocks titles', () => {
  it('uses profile subject labels when subjects are provided', () => {
    const blocks = buildPlannedTodoBlocks(
      [
        makeEvent({ id: '1', subject: 'neis-english1', title: '3단원 복습' }),
        makeEvent({
          id: '2',
          todoId: 2,
          subject: 'custom-essay',
          title: '기출 분석',
          start: '2026-06-12T12:00:00',
          end: '2026-06-12T13:00:00',
        }),
        makeEvent({
          id: '3',
          todoId: 3,
          subject: 'english',
          title: '단어 암기',
          start: '2026-06-12T14:00:00',
          end: '2026-06-12T15:00:00',
        }),
      ],
      profileSubjects
    );

    expect(blocks.map((block) => block.title)).toEqual([
      '[영어Ⅰ] 3단원 복습',
      '[논술] 기출 분석',
      '[영어] 단어 암기',
    ]);
  });

  it('falls back to 기타 for unknown custom ids without a matching profile subject', () => {
    const [block] = buildPlannedTodoBlocks(
      [makeEvent({ id: '1', subject: 'deleted-id', title: '남은 플랜' })],
      profileSubjects
    );

    expect(block?.title).toBe('[기타] 남은 플랜');
  });
});

describe('buildExecutedTodoBlocks titles', () => {
  it('uses profile subject labels for executed bars', () => {
    const event = makeEvent({ id: '1', todoId: 7, subject: 'neis-english1' });
    const todosById = new Map<number, StudyPlanTodo>([
      [
        7,
        makeTodo({
          id: 7,
          subject: 'neis-english1',
          executionRecords: {
            '2026-06-12': {
              status: 'completed',
              executedStartTime: '10:00',
              executedEndTime: '11:00',
            },
          },
        }),
      ],
    ]);

    const [block] = buildExecutedTodoBlocks([event], todosById, profileSubjects);

    expect(block?.title).toBe('[영어Ⅰ] 3단원 복습');
  });
});
