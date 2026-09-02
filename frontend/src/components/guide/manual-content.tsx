import type { ReactNode } from 'react';
import type {
  ManualCallout,
  ManualCalloutType,
  ManualListItem,
  ManualSubjectSection,
  ManualTable,
} from '@/content/guide/exam-study-manual';

export const MANUAL_CALLOUT_STYLES: Record<
  ManualCalloutType,
  { container: string; icon: string; label: string }
> = {
  tip: {
    container:
      'border-emerald-200/80 bg-emerald-50/80 dark:border-emerald-900/40 dark:bg-emerald-950/30',
    icon: 'text-emerald-600 dark:text-emerald-400',
    label: 'TIP',
  },
  warning: {
    container: 'border-red-200/80 bg-red-50/80 dark:border-red-900/40 dark:bg-red-950/30',
    icon: 'text-red-600 dark:text-red-400',
    label: '주의',
  },
  mission: {
    container:
      'border-[#1b76e0]/30 bg-[#1b76e0]/5 dark:border-[#3b8eea]/40 dark:bg-[#1b76e0]/10',
    icon: 'text-[#1b76e0] dark:text-[#6eb0ff]',
    label: '미션',
  },
  key: {
    container:
      'border-amber-200/80 bg-amber-50/80 dark:border-amber-900/40 dark:bg-amber-950/30',
    icon: 'text-amber-600 dark:text-amber-400',
    label: '핵심',
  },
};

export function ManualSectionBadge({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-md bg-[#1b76e0]/10 px-2.5 py-1 text-[11px] font-bold tracking-[0.12em] text-[#1b76e0] dark:bg-[#1b76e0]/20 dark:text-[#6eb0ff]">
      {children}
    </span>
  );
}

export function ManualCalloutCard({ callout }: { callout: ManualCallout }) {
  const style = MANUAL_CALLOUT_STYLES[callout.type];

  return (
    <div className={`rounded-xl border p-4 ${style.container}`}>
      <div className="flex items-start gap-3">
        <span
          className={`mt-0.5 inline-flex shrink-0 rounded-md bg-white/70 px-2 py-0.5 text-[10px] font-bold tracking-wider dark:bg-black/20 ${style.icon}`}
        >
          {callout.title ?? style.label}
        </span>
        <p className="text-sm leading-relaxed text-gray-700 dark:text-gray-300">{callout.text}</p>
      </div>
    </div>
  );
}

export function ManualBulletList({ items }: { items: ManualListItem[] }) {
  return (
    <ul className="space-y-3">
      {items.map((item, index) => (
        <li key={`${item.title ?? ''}-${index}`} className="flex gap-3">
          <span
            className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#1b76e0]"
            aria-hidden
          />
          <div className="min-w-0">
            {item.title ? (
              <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                {item.title}
              </p>
            ) : null}
            <p
              className={`text-sm leading-relaxed text-gray-600 dark:text-gray-400 ${
                item.title ? 'mt-0.5' : ''
              }`}
            >
              {item.text}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function ManualDataTable({ table }: { table: ManualTable }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-neutral-700">
      <table className="w-full min-w-[28rem] text-left text-sm">
        <thead>
          <tr className="border-b border-gray-200 bg-gray-50 dark:border-neutral-700 dark:bg-zinc-800/80">
            {table.headers.map((header) => (
              <th
                key={header}
                className="px-4 py-3 font-semibold text-gray-900 dark:text-gray-100"
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row, rowIndex) => (
            <tr
              key={rowIndex}
              className="border-b border-gray-100 last:border-0 dark:border-neutral-800"
            >
              {row.map((cell, cellIndex) => (
                <td
                  key={cellIndex}
                  className={`px-4 py-3 leading-relaxed text-gray-600 dark:text-gray-400 ${
                    cellIndex === 0 ? 'font-medium text-gray-900 dark:text-gray-200' : ''
                  }`}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function ManualSubjectCard({ subject }: { subject: ManualSubjectSection }) {
  return (
    <div className="rounded-xl border border-gray-200 bg-gray-50/50 p-4 dark:border-neutral-700 dark:bg-zinc-800/40 md:p-5">
      <div className="flex flex-wrap items-baseline gap-2">
        <h5 className="text-base font-bold text-gray-900 dark:text-gray-100">{subject.title}</h5>
        {subject.subtitle ? (
          <span className="text-sm font-medium text-[#1b76e0] dark:text-[#6eb0ff]">
            {subject.subtitle}
          </span>
        ) : null}
      </div>

      {subject.paragraphs && subject.paragraphs.length > 0 ? (
        <div className="mt-3 space-y-2">
          {subject.paragraphs.map((paragraph) => (
            <p
              key={paragraph}
              className="text-sm leading-relaxed text-gray-600 dark:text-gray-400"
            >
              {paragraph}
            </p>
          ))}
        </div>
      ) : null}

      {subject.bullets ? (
        <div className="mt-4">
          <ManualBulletList items={subject.bullets} />
        </div>
      ) : null}

      {subject.table ? (
        <div className="mt-4">
          <ManualDataTable table={subject.table} />
        </div>
      ) : null}

      {subject.callouts ? (
        <div className="mt-4 space-y-3">
          {subject.callouts.map((callout) => (
            <ManualCalloutCard key={callout.text} callout={callout} />
          ))}
        </div>
      ) : null}
    </div>
  );
}
