"use client";

import { type FormEvent, type ReactNode, useState } from "react";

import { cn } from "@/shared/lib/cn";
import {
  Button,
  Card,
  DateRange,
  FilterChip,
  SearchIcon,
  Segmented,
  SelectField,
} from "@/shared/ui";

import {
  type AppliedFilter,
  BERTH_STATUS_FILTERS,
  type BerthStatusFilter,
  type ScheduleFilterValues,
} from "./types";

export interface ScheduleFiltersProps {
  values: ScheduleFilterValues;
  statusLabels: Record<BerthStatusFilter, string>;
  status: BerthStatusFilter;
  onStatusChange: (status: BerthStatusFilter) => void;
  filters: AppliedFilter[];
  onSearch: (query: string) => void;
  onRemoveFilter: (filter: AppliedFilter) => void;
  onClearFilters: () => void;
}

function RowLabel({ className, children }: { className: string; children: ReactNode }) {
  return (
    <span className={cn("shrink-0 text-caption-md whitespace-nowrap text-secondary", className)}>
      {children}
    </span>
  );
}

export function ScheduleFilters({
  values,
  statusLabels,
  status,
  onStatusChange,
  filters,
  onSearch,
  onRemoveFilter,
  onClearFilters,
}: ScheduleFiltersProps) {
  const [query, setQuery] = useState("");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    onSearch(trimmed);
    setQuery("");
  };

  return (
    <Card variant="flat" className="gap-3 shadow-xs">
      <form role="search" onSubmit={handleSubmit} className="flex items-center gap-2">
        {/* TODO: 검색 대상(선명/항차) 드롭다운 */}
        <SelectField value={values.searchField} />
        <label className="flex h-9 min-w-0 flex-1 items-center gap-2 rounded-md border border-default px-3 text-tertiary focus-within:border-brand">
          <SearchIcon className="size-4 shrink-0" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={values.searchPlaceholder}
            aria-label="선명 또는 항차 검색"
            className="min-w-0 flex-1 bg-transparent text-body-sm text-primary placeholder:text-tertiary focus:outline-none"
          />
        </label>
        <Button type="submit" variant="outline" size="sm">
          검색
        </Button>
      </form>

      {/* TODO: 조회기간 · 부두 · 선종 변경은 API 연동 시 쿼리 파라미터로 처리합니다. */}
      <div className="flex items-center gap-5">
        <RowLabel className="w-14">조회기간</RowLabel>
        <DateRange range={values.period} />
        <SelectField value={values.periodPreset} />
        <Button variant="outline" size="sm">
          오늘
        </Button>
        <span aria-hidden className="w-6 shrink-0" />
        <RowLabel className="w-9">부두</RowLabel>
        <SelectField value="전체" count={values.pierCount} />
        <span aria-hidden className="w-3 shrink-0" />
        <RowLabel className="w-9">선종</RowLabel>
        <SelectField value="전체" count={values.vesselTypeCount} />
      </div>

      <div className="flex items-center gap-5">
        <RowLabel className="w-11">상태</RowLabel>
        <Segmented
          options={BERTH_STATUS_FILTERS}
          value={status}
          onValueChange={onStatusChange}
          renderLabel={(option) => statusLabels[option]}
        />
        <span className="flex-1" />
        <span className="text-caption-md whitespace-nowrap text-tertiary">적용된 필터</span>
        {filters.map((filter) => (
          <FilterChip
            key={`${filter.field}:${filter.value}`}
            field={filter.field}
            value={filter.value}
            onRemove={() => onRemoveFilter(filter)}
          />
        ))}
        {/* TODO: 꺼 둔 필터를 다시 켜는 동작은 필터 on/off 스펙이 정해지면 연결합니다. */}
        <button type="button" className="text-label-md whitespace-nowrap text-secondary">
          모두 켜기
        </button>
        <button
          type="button"
          onClick={onClearFilters}
          className="text-label-md whitespace-nowrap text-secondary"
        >
          전체 삭제
        </button>
      </div>
    </Card>
  );
}
