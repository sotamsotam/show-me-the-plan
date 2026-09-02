'use client';

import { ClipboardEvent, DragEvent, KeyboardEvent, useMemo, useState } from 'react';
import ExecutionStatusCheckbox from '@/components/ExecutionStatusCheckbox';
import {
  appendWeeklyPlanItemsFromTitles,
  getUnscheduledWeeklyPlanItems,
  isScheduledWeeklyPlanItem,
  MAX_WEEKLY_PLAN_ITEMS_PER_CELL,
  MAX_WEEKLY_PLAN_ITEM_TITLE_LENGTH,
  parseWeeklyPlanItemTitlesFromMultilineText,
  type WeeklyPlanItem,
} from '@/lib/weekly-plan-item';
import {
  getWeeklyPlanItemRowSurfaceClasses,
  removeUnscheduledWeeklyPlanItem,
  reorderUnscheduledWeeklyPlanItems,
  resolveWeeklyPlanItemRowKind,
  updateUnscheduledWeeklyPlanItemTitle,
  type WeeklyPlanItemRowKind,
} from '@/lib/exam-prep-weekly-plan-item-display';
import {
  composeStudyPlanTitle,
  createEmptyStudyPlanTitleParts,
  toggleStudyPlanTitleListSelection,
  type StudyPlanTitleParts,
} from '@/lib/study-plan-title-builder';
import type { StudyPlanTodo } from '@/lib/study-plan-todo';

export interface WeeklyPlanItemListAdviceButton {
  label?: string;
  onClick: () => void;
  disabled?: boolean;
}

export interface WeeklyPlanItemListProps {
  items: WeeklyPlanItem[];
  onChange: (unscheduledItems: WeeklyPlanItem[]) => void;
  todoById?: ReadonlyMap<number, StudyPlanTodo>;
  placeholder?: string;
  disabled?: boolean;
  inputId?: string;
  inputLabel?: string;
  textbooks?: string[];
  studyMethods?: string[];
  adviceButton?: WeeklyPlanItemListAdviceButton;
}

function MultiPresetChipRow({
  label,
  items,
  selectedItems,
  disabled,
  onToggle,
}: {
  label: string;
  items: string[];
  selectedItems: string[];
  disabled?: boolean;
  onToggle: (value: string) => void;
}) {
  if (items.length === 0) {
    return null;
  }

  return (
    <div className="space-y-1">
      <span className="text-xs font-medium text-gray-500 dark:text-gray-400">{label}</span>
      <div className="flex flex-wrap gap-1.5">
        {items.map((item) => {
          const isSelected = selectedItems.includes(item);

          return (
            <button
              key={item}
              type="button"
              disabled={disabled}
              onClick={() => onToggle(item)}
              className={`rounded-full border px-2.5 py-1 text-xs transition-colors disabled:opacity-50 ${
                isSelected
                  ? 'border-amber-400 bg-amber-50 text-amber-900 dark:border-amber-600 dark:bg-amber-950/40 dark:text-amber-100'
                  : 'border-gray-200 bg-gray-50 text-gray-700 hover:bg-gray-100 dark:border-neutral-600 dark:bg-zinc-800 dark:text-gray-200 dark:hover:bg-zinc-700'
              }`}
            >
              {item}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function PresetChipRow({
  label,
  items,
  selected,
  disabled,
  onSelect,
}: {
  label: string;
  items: string[];
  selected: string | null;
  disabled?: boolean;
  onSelect: (value: string | null) => void;
}) {
  if (items.length === 0) {
    return null;
  }

  return (
    <div className="space-y-1">
      <span className="text-xs font-medium text-gray-500 dark:text-gray-400">{label}</span>
      <div className="flex flex-wrap gap-1.5">
        {items.map((item) => {
          const isSelected = selected === item;

          return (
            <button
              key={item}
              type="button"
              disabled={disabled}
              onClick={() => onSelect(isSelected ? null : item)}
              className={`rounded-full border px-2.5 py-1 text-xs transition-colors disabled:opacity-50 ${
                isSelected
                  ? 'border-amber-400 bg-amber-50 text-amber-900 dark:border-amber-600 dark:bg-amber-950/40 dark:text-amber-100'
                  : 'border-gray-200 bg-gray-50 text-gray-700 hover:bg-gray-100 dark:border-neutral-600 dark:bg-zinc-800 dark:text-gray-200 dark:hover:bg-zinc-700'
              }`}
            >
              {item}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function inputValueFromTitleParts(parts: StudyPlanTitleParts): string {
  return composeStudyPlanTitle({ ...parts, rangeSuffix: '' });
}

function AdviceIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      className="h-3.5 w-3.5 shrink-0"
      aria-hidden
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M10 3.5a4.5 4.5 0 0 0-4.5 4.5v1.25a4.5 4.5 0 0 0 9 0V8a4.5 4.5 0 0 0-4.5-4.5Z"
      />
      <path strokeLinecap="round" d="M8.5 17.25h3M9.25 14.25h1.5" />
    </svg>
  );
}

function ScheduledPendingIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      className="h-4 w-4 shrink-0 self-start pt-0.5 text-blue-600 dark:text-blue-400"
      role="img"
      aria-label="캘린더에 배치됨"
    >
      <rect x="3" y="4" width="14" height="13" rx="2" />
      <path d="M3 8h14" strokeLinecap="round" />
      <path d="M7 2.5v3M13 2.5v3" strokeLinecap="round" />
    </svg>
  );
}

function WeeklyPlanItemStatusIcon({ kind }: { kind: WeeklyPlanItemRowKind }) {
  if (kind === 'editable') {
    return null;
  }

  if (kind === 'scheduled_pending') {
    return <ScheduledPendingIcon />;
  }

  return <ExecutionStatusCheckbox status={kind} size="xs" className="self-start pt-0.5" />;
}

function emitUnscheduledChange(
  allItems: WeeklyPlanItem[],
  onChange: WeeklyPlanItemListProps['onChange']
) {
  onChange(getUnscheduledWeeklyPlanItems(allItems));
}

export default function WeeklyPlanItemList({
  items,
  onChange,
  todoById,
  placeholder = '공부 항목 추가',
  disabled = false,
  inputId,
  inputLabel,
  textbooks = [],
  studyMethods = [],
  adviceButton,
}: WeeklyPlanItemListProps) {
  const [inputValue, setInputValue] = useState('');
  const [titleParts, setTitleParts] = useState(createEmptyStudyPlanTitleParts());
  const [inputError, setInputError] = useState('');
  const [dragUnscheduledIndex, setDragUnscheduledIndex] = useState<number | null>(null);
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [titleEditError, setTitleEditError] = useState('');

  const todoLookup = todoById ?? new Map<number, StudyPlanTodo>();

  const unscheduledIndexByItemId = useMemo(() => {
    const map = new Map<string, number>();
    let index = 0;

    for (const item of items) {
      if (!isScheduledWeeklyPlanItem(item)) {
        map.set(item.id, index);
        index += 1;
      }
    }

    return map;
  }, [items]);

  function applyAllItems(nextItems: WeeklyPlanItem[], error?: string) {
    emitUnscheduledChange(nextItems, onChange);
    setInputError(error ?? '');
  }

  function resetDraftFields() {
    setInputValue('');
    setTitleParts(createEmptyStudyPlanTitleParts());
  }

  function clearTitleEdit() {
    setEditingItemId(null);
    setEditingTitle('');
    setTitleEditError('');
  }

  function addTitles(titles: string[]) {
    const result = appendWeeklyPlanItemsFromTitles(items, titles);
    if ('error' in result) {
      setInputError(result.error);
      return;
    }

    applyAllItems(result.items);
    resetDraftFields();
  }

  function addItem() {
    addTitles([inputValue]);
  }

  function handleToggleTextbook(textbook: string) {
    const nextParts: StudyPlanTitleParts = {
      ...titleParts,
      selectedTextbooks: toggleStudyPlanTitleListSelection(
        titleParts.selectedTextbooks,
        textbook,
        textbooks
      ),
    };
    setTitleParts(nextParts);
    setInputValue(inputValueFromTitleParts(nextParts));
    if (inputError) {
      setInputError('');
    }
  }

  function handleSelectStudyMethod(studyMethod: string | null) {
    const nextParts: StudyPlanTitleParts = {
      ...titleParts,
      selectedStudyMethod: studyMethod,
    };
    setTitleParts(nextParts);
    setInputValue(inputValueFromTitleParts(nextParts));
    if (inputError) {
      setInputError('');
    }
  }

  function commitTitleEdit(itemId: string) {
    if (editingItemId !== itemId) {
      return;
    }

    const result = updateUnscheduledWeeklyPlanItemTitle(items, itemId, editingTitle);

    if ('error' in result) {
      if (!editingTitle.trim()) {
        clearTitleEdit();
        setInputError(result.error);
        return;
      }
      setTitleEditError(result.error);
      return;
    }

    applyAllItems(result.items);
    clearTitleEdit();
  }

  function startTitleEdit(itemId: string, title: string) {
    if (disabled) {
      return;
    }

    if (editingItemId && editingItemId !== itemId) {
      commitTitleEdit(editingItemId);
    }

    setEditingItemId(itemId);
    setEditingTitle(title);
    setTitleEditError('');
  }

  function cancelTitleEdit() {
    clearTitleEdit();
  }

  function handleTitleEditKeyDown(
    event: KeyboardEvent<HTMLInputElement>,
    itemId: string
  ) {
    if (event.key === 'Enter') {
      event.preventDefault();
      commitTitleEdit(itemId);
      return;
    }

    if (event.key === 'Escape') {
      event.preventDefault();
      cancelTitleEdit();
    }
  }

  function removeItem(itemId: string) {
    if (editingItemId === itemId) {
      clearTitleEdit();
    }
    applyAllItems(removeUnscheduledWeeklyPlanItem(items, itemId));
  }

  function copyItem(title: string) {
    const result = appendWeeklyPlanItemsFromTitles(items, [title]);
    if ('error' in result) {
      setInputError(result.error);
      return;
    }

    applyAllItems(result.items);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter') {
      event.preventDefault();
      addItem();
    }
  }

  function handlePaste(event: ClipboardEvent<HTMLInputElement>) {
    const pastedText = event.clipboardData.getData('text');
    const titles = parseWeeklyPlanItemTitlesFromMultilineText(pastedText);

    if (titles.length <= 1) {
      return;
    }

    event.preventDefault();
    addTitles(titles);
  }

  function handleDragStart(unscheduledIndex: number) {
    if (disabled) {
      return;
    }

    setDragUnscheduledIndex(unscheduledIndex);
  }

  function handleDragOver(event: DragEvent<HTMLLIElement>, unscheduledIndex: number) {
    event.preventDefault();

    if (
      dragUnscheduledIndex === null ||
      dragUnscheduledIndex === unscheduledIndex ||
      disabled
    ) {
      return;
    }

    applyAllItems(
      reorderUnscheduledWeeklyPlanItems(items, dragUnscheduledIndex, unscheduledIndex)
    );
    setDragUnscheduledIndex(unscheduledIndex);
  }

  function handleDragEnd() {
    setDragUnscheduledIndex(null);
  }

  const atCapacity = items.length >= MAX_WEEKLY_PLAN_ITEMS_PER_CELL;
  const showPresets = textbooks.length > 0 || studyMethods.length > 0;
  const canAddDraft = inputValue.trim().length > 0;

  return (
    <div className="weekly-plan-item-list space-y-2">
      {items.length > 0 ? (
        <ul className="space-y-1.5">
          {items.map((item) => {
            const rowKind = resolveWeeklyPlanItemRowKind(item, todoLookup);
            const isEditable = rowKind === 'editable';
            const isEditing = editingItemId === item.id;
            const unscheduledIndex = unscheduledIndexByItemId.get(item.id) ?? -1;
            const canDrag = isEditable && !disabled && !isEditing;

            return (
              <li
                key={item.id}
                onDragOver={(event) => {
                  if (unscheduledIndex >= 0) {
                    handleDragOver(event, unscheduledIndex);
                  }
                }}
                onDragEnd={handleDragEnd}
                className={`flex flex-wrap items-start gap-2 rounded-md border px-2 py-1.5 text-sm ${getWeeklyPlanItemRowSurfaceClasses(rowKind)} ${
                  dragUnscheduledIndex === unscheduledIndex
                    ? 'ring-2 ring-blue-400 ring-offset-1 dark:ring-offset-zinc-900'
                    : ''
                } ${isEditing ? 'ring-2 ring-blue-400 ring-offset-1 dark:ring-offset-zinc-900' : ''}`}
              >
                {isEditable ? (
                  <span
                    aria-hidden
                    draggable={canDrag}
                    onDragStart={() => {
                      if (unscheduledIndex >= 0) {
                        handleDragStart(unscheduledIndex);
                      }
                    }}
                    className="cursor-grab select-none pt-0.5 text-gray-400 active:cursor-grabbing"
                    title="드래그해 순서 변경"
                  >
                    ≡
                  </span>
                ) : (
                  <span aria-hidden className="w-3 shrink-0" />
                )}

                {isEditable && isEditing ? (
                  <input
                    type="text"
                    value={editingTitle}
                    onChange={(event) => {
                      setEditingTitle(event.target.value);
                      if (titleEditError) {
                        setTitleEditError('');
                      }
                    }}
                    onBlur={() => commitTitleEdit(item.id)}
                    onKeyDown={(event) => handleTitleEditKeyDown(event, item.id)}
                    disabled={disabled}
                    autoFocus
                    maxLength={MAX_WEEKLY_PLAN_ITEM_TITLE_LENGTH}
                    aria-label={`${item.title} 제목 수정`}
                    aria-invalid={titleEditError ? true : undefined}
                    className="min-w-0 flex-1 rounded border border-gray-300 bg-white px-1 py-0.5 text-sm outline-none focus:border-blue-500 dark:border-neutral-600 dark:bg-zinc-900"
                  />
                ) : isEditable ? (
                  <button
                    type="button"
                    onClick={() => startTitleEdit(item.id, item.title)}
                    disabled={disabled}
                    className="min-w-0 flex-1 break-words text-left text-gray-800 hover:underline disabled:opacity-40 dark:text-gray-100"
                    title="클릭해 제목 수정"
                  >
                    {item.title}
                  </button>
                ) : (
                  <span className="min-w-0 flex-1 break-words text-gray-800 dark:text-gray-100">
                    {item.title}
                  </span>
                )}

                {isEditable ? (
                  <div className="flex shrink-0 items-start gap-0.5">
                    <button
                      type="button"
                      onClick={() => copyItem(item.title)}
                      disabled={disabled || atCapacity}
                      aria-label={`${item.title} 복사`}
                      title="복사"
                      className="rounded px-1 text-gray-500 hover:bg-gray-200 hover:text-gray-800 disabled:opacity-40 dark:hover:bg-neutral-700 dark:hover:text-gray-100"
                    >
                      ⧉
                    </button>
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      disabled={disabled}
                      aria-label={`${item.title} 삭제`}
                      className="rounded px-1 text-gray-500 hover:bg-gray-200 hover:text-gray-800 disabled:opacity-40 dark:hover:bg-neutral-700 dark:hover:text-gray-100"
                    >
                      ×
                    </button>
                  </div>
                ) : (
                  <WeeklyPlanItemStatusIcon kind={rowKind} />
                )}

                {isEditing && titleEditError ? (
                  <p className="basis-full text-xs text-red-600 dark:text-red-400">
                    {titleEditError}
                  </p>
                ) : null}
              </li>
            );
          })}
        </ul>
      ) : null}

      <div className="flex gap-2">
        <input
          id={inputId}
          type="text"
          value={inputValue}
          onChange={(event) => {
            setInputValue(event.target.value);
            if (showPresets) {
              setTitleParts(createEmptyStudyPlanTitleParts());
            }
            if (inputError) {
              setInputError('');
            }
          }}
          onKeyDown={handleKeyDown}
          onPaste={handlePaste}
          disabled={disabled || atCapacity}
          placeholder={placeholder}
          maxLength={MAX_WEEKLY_PLAN_ITEM_TITLE_LENGTH}
          aria-label={inputLabel ?? placeholder}
          className="min-w-0 flex-1 rounded-lg border border-gray-300 px-2.5 py-1.5 text-sm outline-none focus:border-blue-500 disabled:opacity-60 dark:border-neutral-700 dark:bg-zinc-800"
        />
        <button
          type="button"
          onClick={() => addItem()}
          disabled={disabled || atCapacity || !canAddDraft}
          className="shrink-0 rounded-lg border border-gray-300 px-2.5 py-1.5 text-xs font-medium hover:bg-gray-50 disabled:opacity-50 dark:border-neutral-700 dark:hover:bg-zinc-800"
        >
          추가
        </button>
      </div>

      {showPresets ? (
        <div className="space-y-2 rounded-lg border border-dashed border-gray-200 bg-white p-2 dark:border-neutral-700 dark:bg-white">
          <MultiPresetChipRow
            label="교재명"
            items={textbooks}
            selectedItems={titleParts.selectedTextbooks}
            disabled={disabled || atCapacity}
            onToggle={handleToggleTextbook}
          />
          <PresetChipRow
            label="공부방법"
            items={studyMethods}
            selected={titleParts.selectedStudyMethod}
            disabled={disabled || atCapacity}
            onSelect={handleSelectStudyMethod}
          />
        </div>
      ) : null}

      {adviceButton ? (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={adviceButton.onClick}
            disabled={disabled || adviceButton.disabled}
            className="inline-flex items-center gap-1 rounded-md border border-[#1b76e0]/40 bg-[#1b76e0]/5 px-2 py-0.5 text-[11px] font-medium leading-tight text-[#1b76e0] transition-colors hover:bg-[#1b76e0]/10 disabled:opacity-50 dark:border-[#3b8eea]/50 dark:bg-[#1b76e0]/10 dark:text-[#6eb0ff] dark:hover:bg-[#1b76e0]/20"
          >
            <AdviceIcon />
            <span>{adviceButton.label ?? '조언'}</span>
          </button>
        </div>
      ) : null}

      {inputError ? (
        <p className="text-xs text-red-600 dark:text-red-400">{inputError}</p>
      ) : null}
    </div>
  );
}
