"use client";

import { CalendarIcon, ChevronDownIcon, SearchIcon } from "@/shared/ui";
import type { HistoryResult } from "@/shared/api/ops";

export const RESULT_FILTER_OPTIONS: readonly ("전체" | HistoryResult)[] = [
  "전체",
  "수용",
  "조정 요청",
  "수용 불가",
  "자동 보류",
  "미응답",
];

export interface HistoryFiltersProps {
  dateMode: "all" | "today";
  onDateModeChange: (mode: "all" | "today") => void;
  todayLabel: string;
  result: "전체" | HistoryResult;
  onResultChange: (value: "전체" | HistoryResult) => void;
  berth: string;
  berthOptions: string[];
  onBerthChange: (value: string) => void;
  search: string;
  onSearchChange: (value: string) => void;
}

export function HistoryFilters({
  dateMode,
  onDateModeChange,
  todayLabel,
  result,
  onResultChange,
  berth,
  berthOptions,
  onBerthChange,
  search,
  onSearchChange,
}: HistoryFiltersProps) {
  return (
    <div className="flex w-full flex-wrap items-center gap-2 pb-4">
      <label className="relative inline-flex h-9 shrink-0 items-center gap-2 rounded-md border border-default bg-surface pr-7 pl-3 text-label-md whitespace-nowrap text-primary hover:bg-page">
        <CalendarIcon className="size-4 text-secondary" />
        <select
          aria-label="날짜 필터"
          value={dateMode}
          onChange={(e) => onDateModeChange(e.target.value as "all" | "today")}
          className="appearance-none bg-transparent pr-2 text-label-md text-primary focus:outline-none"
        >
          <option value="all">전체 기간</option>
          <option value="today">오늘 ({todayLabel})</option>
        </select>
        <ChevronDownIcon className="pointer-events-none absolute right-2 size-4 text-tertiary" />
      </label>

      <label className="relative inline-flex h-9 shrink-0 items-center rounded-md border border-default bg-surface pr-7 pl-3 text-label-md whitespace-nowrap text-primary hover:bg-page">
        <select
          aria-label="결과 필터"
          value={result}
          onChange={(e) => onResultChange(e.target.value as "전체" | HistoryResult)}
          className="appearance-none bg-transparent pr-2 text-label-md text-primary focus:outline-none"
        >
          {RESULT_FILTER_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              {opt === "전체" ? "결과 전체" : opt}
            </option>
          ))}
        </select>
        <ChevronDownIcon className="pointer-events-none absolute right-2 size-4 text-tertiary" />
      </label>

      <label className="relative inline-flex h-9 shrink-0 items-center rounded-md border border-default bg-surface pr-7 pl-3 text-label-md whitespace-nowrap text-primary hover:bg-page">
        <select
          aria-label="부두 필터"
          value={berth}
          onChange={(e) => onBerthChange(e.target.value)}
          className="appearance-none bg-transparent pr-2 text-label-md text-primary focus:outline-none"
        >
          <option value="전체">부두 전체</option>
          {berthOptions.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
        <ChevronDownIcon className="pointer-events-none absolute right-2 size-4 text-tertiary" />
      </label>

      <span className="flex-1" />

      <label className="flex h-9 w-60 items-center gap-2 rounded-md border border-default bg-surface pr-2.5 pl-3">
        <SearchIcon className="size-4 shrink-0 text-tertiary" />
        <input
          type="search"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="선박명 또는 MMSI 검색"
          aria-label="선박명 검색"
          className="w-full bg-transparent text-body-sm text-primary placeholder:text-tertiary focus:outline-none"
        />
      </label>
    </div>
  );
}
