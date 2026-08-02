'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function OpsComplimentaryEditor({
  userId,
  initial,
}: {
  userId: number;
  initial: {
    complimentary: boolean;
    complimentaryGrantedAt: string | null;
    complimentaryGrantedBy: string | null;
    complimentaryNote: string | null;
  } | null;
}) {
  const router = useRouter();
  const [note, setNote] = useState(initial?.complimentaryNote ?? '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const isComplimentary = initial?.complimentary === true;

  async function handleUpdate(complimentary: boolean) {
    setSaving(true);
    setError(null);
    setSuccess(null);

    const res = await fetch(`/api/ops/subscriptions/${userId}/complimentary`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        complimentary,
        complimentaryNote: complimentary ? note.trim() || null : null,
      }),
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      setError(data.error ?? '영구 무료 설정 변경에 실패했습니다.');
      setSaving(false);
      return;
    }

    setSuccess(complimentary ? '영구 무료 회원으로 설정했습니다.' : '영구 무료를 해제했습니다.');
    setSaving(false);
    router.refresh();
  }

  return (
    <section className="rounded-lg border border-slate-800 bg-slate-900/40 p-4">
      <h3 className="text-sm font-medium text-slate-300">영구 무료 회원</h3>
      <p className="mt-2 text-sm text-slate-400">
        기간·결제와 무관하게 앱 접근을 허용합니다. 자동 청구·만료 대상에서도 제외됩니다.
      </p>

      <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-slate-500">현재</dt>
          <dd className={isComplimentary ? 'text-emerald-300' : 'text-slate-200'}>
            {isComplimentary ? '영구 무료' : '일반'}
          </dd>
        </div>
        <div>
          <dt className="text-slate-500">부여자</dt>
          <dd>{initial?.complimentaryGrantedBy ?? '-'}</dd>
        </div>
        <div>
          <dt className="text-slate-500">부여 시각</dt>
          <dd>
            {initial?.complimentaryGrantedAt
              ? new Intl.DateTimeFormat('ko-KR', {
                  dateStyle: 'medium',
                  timeStyle: 'short',
                }).format(new Date(initial.complimentaryGrantedAt))
              : '-'}
          </dd>
        </div>
      </dl>

      <label className="mt-4 block text-sm">
        <span className="text-slate-400">메모</span>
        <input
          type="text"
          value={note}
          onChange={(event) => setNote(event.target.value)}
          placeholder="예: 파트너십 / CS 보상"
          className="mt-1 w-full rounded border border-slate-700 bg-slate-950 px-3 py-2 text-white"
        />
      </label>

      <div className="mt-4 flex flex-wrap gap-3">
        {!isComplimentary ? (
          <button
            type="button"
            disabled={saving}
            onClick={() => handleUpdate(true)}
            className="rounded bg-emerald-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
          >
            {saving ? '처리 중...' : '영구 무료 부여'}
          </button>
        ) : (
          <button
            type="button"
            disabled={saving}
            onClick={() => {
              if (window.confirm('영구 무료를 해제할까요? 기간이 지났다면 즉시 만료될 수 있습니다.')) {
                void handleUpdate(false);
              }
            }}
            className="rounded border border-amber-700 bg-amber-950/40 px-4 py-2 text-sm font-medium text-amber-200 disabled:opacity-60"
          >
            {saving ? '처리 중...' : '영구 무료 해제'}
          </button>
        )}
        {isComplimentary ? (
          <button
            type="button"
            disabled={saving}
            onClick={() => handleUpdate(true)}
            className="rounded bg-slate-700 px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
          >
            {saving ? '처리 중...' : '메모 저장'}
          </button>
        ) : null}
      </div>

      {error ? <p className="mt-3 text-sm text-red-300">{error}</p> : null}
      {success ? <p className="mt-3 text-sm text-emerald-300">{success}</p> : null}
    </section>
  );
}
