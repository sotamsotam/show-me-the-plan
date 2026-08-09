import { describe, expect, it } from 'vitest';

import {
  buildNeisTimetableQueryParams,
  getAcademicYearAndSemester,
} from './neis';

describe('getAcademicYearAndSemester', () => {
  it('treats March–July as semester 1', () => {
    expect(getAcademicYearAndSemester('20260301')).toEqual({ ay: '2026', sem: '1' });
    expect(getAcademicYearAndSemester('20260731')).toEqual({ ay: '2026', sem: '1' });
  });

  it('treats August onwards as semester 2', () => {
    expect(getAcademicYearAndSemester('20260801')).toEqual({ ay: '2026', sem: '2' });
    expect(getAcademicYearAndSemester('20260810')).toEqual({ ay: '2026', sem: '2' });
  });

  it('treats September–February as semester 2 with correct academic year', () => {
    expect(getAcademicYearAndSemester('20260901')).toEqual({ ay: '2026', sem: '2' });
    expect(getAcademicYearAndSemester('20270215')).toEqual({ ay: '2026', sem: '2' });
  });
});

describe('buildNeisTimetableQueryParams', () => {
  const base = {
    atptOfcdcScCode: 'E10',
    sdSchulCode: '7341080',
    grade: '1',
    className: '1',
  };

  it('passes AY+SEM when the range stays in one term (개학 주)', () => {
    const query = buildNeisTimetableQueryParams({
      ...base,
      fromDate: '20260809',
      toDate: '20260816',
    });

    expect(query.AY).toBe('2026');
    expect(query.SEM).toBe('2');
  });

  it('passes AY+SEM=1 for a July-only range', () => {
    const query = buildNeisTimetableQueryParams({
      ...base,
      fromDate: '20260720',
      toDate: '20260726',
    });

    expect(query.AY).toBe('2026');
    expect(query.SEM).toBe('1');
  });

  it('omits SEM (keeps AY) when month view spans July into August', () => {
    const query = buildNeisTimetableQueryParams({
      ...base,
      fromDate: '20260726',
      toDate: '20260906',
    });

    expect(query.AY).toBe('2026');
    expect(query.SEM).toBeUndefined();
  });

  it('omits AY and SEM when the range crosses academic-year boundary', () => {
    const query = buildNeisTimetableQueryParams({
      ...base,
      fromDate: '20270222',
      toDate: '20270307',
    });

    expect(query.AY).toBeUndefined();
    expect(query.SEM).toBeUndefined();
  });
});
