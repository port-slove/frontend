import type { ReactNode } from "react";

import { CalendarIcon, ChevronDownIcon, SearchIcon } from "@/shared/ui";

function FilterField({ icon, children }: { icon?: ReactNode; children: ReactNode }) {
  return (
    <button
      type="button"
      className="inline-flex h-9 shrink-0 items-center gap-2 rounded-md border border-default bg-surface pr-2.5 pl-3 text-label-md whitespace-nowrap text-primary hover:bg-page"
    >
      {icon}
      {children}
      <ChevronDownIcon className="size-4 text-tertiary" />
    </button>
  );
}

export function HistoryFilters() {
  return (
    <div className="flex w-full items-center gap-2 pb-4">
      <FilterField icon={<CalendarIcon className="size-4 text-secondary" />}>
        2026.11.07
      </FilterField>
      <FilterField>결과 전체</FilterField>
      <FilterField>부두 전체</FilterField>
      <span className="flex-1" />
      <label className="flex h-9 w-60 items-center gap-2 rounded-md border border-default bg-surface pr-2.5 pl-3">
        <SearchIcon className="size-4 shrink-0 text-tertiary" />
        <input
          type="search"
          placeholder="선박명 검색"
          className="w-full bg-transparent text-body-sm text-primary placeholder:text-tertiary focus:outline-none"
        />
      </label>
    </div>
  );
}
