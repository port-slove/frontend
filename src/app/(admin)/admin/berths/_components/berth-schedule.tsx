"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { Button, Card, PageTitle, Toggle } from "@/shared/ui";

import { CardMessage } from "@/app/(admin)/admin/_components/card-message";
import { berthQueries } from "../_api/berth-simulation";
import { SCENARIO_PIERS } from "../_api/scenario";
import { AssignmentDrawer } from "./assignment-drawer";
import { BerthGantt } from "./berth-gantt";
import {
  filterByStatus,
  toAssignmentDraft,
  toGanttRange,
  toPeriodLabel,
  toRecommendationItem,
  toScheduleItems,
  toScheduleSummary,
  toStatusLabels,
} from "./mappers";
import { ScheduleFilters } from "./schedule-filters";
import { AlertToast } from "./alert-toast";
import type {
  AppliedFilter,
  BerthStatusFilter,
  ScheduleFilterValues,
  ScheduleToast,
} from "./types";

export interface BerthScheduleProps {
  filterValues: Omit<ScheduleFilterValues, "period">;
  initialFilters: AppliedFilter[];
  toasts: ScheduleToast[];
}

const EMPTY_STATUS_LABELS = toStatusLabels([]);

export function BerthSchedule({
  filterValues,
  initialFilters,
  toasts: initialToasts,
}: BerthScheduleProps) {
  const queryClient = useQueryClient();
  const timeline = useQuery(berthQueries.timeline());
  const recommendation = useQuery(berthQueries.recommendation());

  const [detailEnabled, setDetailEnabled] = useState(true);
  // TODO: 검색 필터는 선석 일정 API 가 생기면 쿼리로 넘깁니다.
  const [status, setStatus] = useState<BerthStatusFilter>("전체");
  const [filters, setFilters] = useState(initialFilters);
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [toasts, setToasts] = useState(initialToasts);

  const addSearchFilter = (query: string) => {
    setFilters((prev) =>
      prev.some((f) => f.value === query) ? prev : [...prev, { field: "선명", value: query }],
    );
  };

  const range = timeline.data ? toGanttRange(timeline.data) : null;
  const scheduleItems = timeline.data ? toScheduleItems(timeline.data) : [];
  const recommendItem = recommendation.data ? toRecommendationItem(recommendation.data) : null;
  const items = recommendItem ? [...scheduleItems, recommendItem] : scheduleItems;
  const draft = recommendation.data ? toAssignmentDraft(recommendation.data) : null;

  let summary: string[] = ["불러오는 중"];
  if (range) summary = toScheduleSummary(range);
  else if (timeline.isError) summary = ["갱신 실패"];

  const refresh = () => queryClient.invalidateQueries({ queryKey: berthQueries.all() });

  const removeFilter = (target: AppliedFilter) => {
    setFilters((prev) =>
      prev.filter((f) => !(f.field === target.field && f.value === target.value)),
    );
  };

  return (
    <>
      <div className="flex items-end justify-between gap-4">
        <PageTitle title="선석 스케줄" subtitle={summary} />
        <div className="flex items-center gap-2">
          {/* TODO: 간트 전체 화면 보기 */}
          <Button variant="ghost" size="sm">
            크게보기
          </Button>
          <Button variant="outline" size="sm" onClick={refresh}>
            데이터 새로고침
          </Button>
          {/* Figma 는 일반 버튼이지만 켜짐/꺼짐이 보이지 않아 기존 토글을 유지합니다. */}
          <label className="ml-2 flex items-center gap-2">
            <span className="text-label-md text-secondary">상세 조회</span>
            <Toggle checked={detailEnabled} onCheckedChange={setDetailEnabled} />
          </label>
        </div>
      </div>

      <ScheduleFilters
        values={{ ...filterValues, period: range ? toPeriodLabel(range) : "—" }}
        statusLabels={timeline.data ? toStatusLabels(items) : EMPTY_STATUS_LABELS}
        status={status}
        onStatusChange={setStatus}
        filters={filters}
        onSearch={addSearchFilter}
        onRemoveFilter={removeFilter}
        onClearFilters={() => setFilters([])}
      />

      <div className="flex items-stretch gap-5">
        <div className="relative flex min-w-0 flex-1">
          {range ? (
            <BerthGantt
              range={range}
              piers={SCENARIO_PIERS}
              items={filterByStatus(items, status)}
              detailEnabled={detailEnabled}
            />
          ) : (
            <Card variant="flat" className="min-h-120 min-w-0 flex-1 shadow-xs">
              {timeline.isError ? (
                <CardMessage
                  message="스케줄을 불러오지 못했어요"
                  onRetry={() => timeline.refetch()}
                />
              ) : (
                <CardMessage message="스케줄을 불러오는 중" />
              )}
            </Card>
          )}

          {toasts.length > 0 && (
            <div aria-live="polite" className="absolute right-4 bottom-0 z-10 flex flex-col gap-3">
              {toasts.map((toast) => (
                <AlertToast
                  key={toast.id}
                  tone={toast.tone}
                  title={toast.title}
                  description={toast.description}
                  time={toast.time}
                  actionLabel={toast.actionLabel}
                  // TODO: 영향 권고 / 위치 검증 화면이 생기면 onAction 연결
                  onClose={() => setToasts((prev) => prev.filter((t) => t.id !== toast.id))}
                />
              ))}
            </div>
          )}
        </div>
        {drawerOpen &&
          (draft ? (
            <AssignmentDrawer
              key={draft.selectedOptionId}
              draft={draft}
              onClose={() => setDrawerOpen(false)}
            />
          ) : (
            <Card variant="flat" className="w-84 shrink-0 shadow-xs">
              {recommendation.isError ? (
                <CardMessage
                  message="배정 추천을 불러오지 못했어요"
                  onRetry={() => recommendation.refetch()}
                />
              ) : (
                <CardMessage message="배정 추천을 계산하는 중" />
              )}
            </Card>
          ))}
      </div>
    </>
  );
}
