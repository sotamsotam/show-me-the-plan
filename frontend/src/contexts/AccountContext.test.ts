import { describe, expect, it } from 'vitest';

import { mergeAccountInfo } from '@/contexts/AccountContext';
import type { AccountInfo } from '@/types/school';

describe('mergeAccountInfo', () => {
  const base: AccountInfo = {
    user: { id: 1, username: 'student', email: 'student@example.com' },
    role: { id: 1, name: 'Student', type: 'student' },
    profile: {
      schoolLevel: 'middle',
      schoolName: '테스트중',
      grade: '1',
      className: '2',
    },
    subscription: {
      status: 'active',
      planLabel: '월간',
      expiresAt: '2026-12-31',
    },
  };

  it('preserves subscription when a partial profile update omits it', () => {
    const merged = mergeAccountInfo(base, {
      user: base.user,
      role: base.role,
      profile: {
        ...base.profile!,
        grade: '2',
      },
    });

    expect(merged.profile?.grade).toBe('2');
    expect(merged.subscription).toEqual(base.subscription);
  });

  it('replaces subscription when the next account includes it', () => {
    const merged = mergeAccountInfo(base, {
      ...base,
      subscription: {
        status: 'expired',
        planLabel: '월간',
        expiresAt: '2026-01-01',
      },
    });

    expect(merged.subscription?.status).toBe('expired');
  });
});
