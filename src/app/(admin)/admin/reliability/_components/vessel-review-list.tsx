"use client";

import type { ReactNode } from "react";

import { Card } from "@/shared/ui";
import { cn } from "@/shared/lib/cn";
import { useNow } from "@/shared/lib/use-now";

import { AI_LEVEL_LABELS } from "@/app/(admin)/admin/_api/ai-analysis";
import { formatKstTimeFrom } from "@/app/(admin)/admin/_lib/format";
import { trustTone } from "@/app/(admin)/admin/_lib/reliability";
import { aiSummary, type ReviewItem, ruleSummary } from "@/app/(admin)/admin/_lib/review";
import { REVIEW_ACTIONS, type ReviewActionRecord } from "@/app/(admin)/admin/_lib/review-actions";

export type ReviewTab = "검증 필요" | "처리 완료" | "전체";

export interface ReviewListEntry {
  item: ReviewItem;
  resolvedBy?: ReviewActionRecord;
}

const toneText = {
  error: "text-error",
  warning: "text-warning",
  success: "text-success",
} as const;

function scoreBadge(item: ReviewItem) {
  if (item.rule) {
    return { label: `${item.rule.score}점`, className: toneText[trustTone(item.rule.score)] };
  }
  if (item.ai?.alert_level) {
    return {
      label: `AI ${AI_LEVEL_LABELS[item.ai.alert_level]}`,
      className: item.ai.alert_level === "CRITICAL" ? "text-error" : "text-warning",
    };
  }
  return null;
}

function itemSummary(item: ReviewItem) {
  return [item.rule ? ruleSummary(item.rule) : null, item.ai ? aiSummary(item.ai) : null]
    .filter(Boolean)
    .join(", ");
}

function ListRow({
  selected,
  onSelect,
  title,
  badge,
  meta,
  time,
  muted = false,
}: {
  selected: boolean;
  onSelect: () => void;
  title: string;
  badge: { label: string; className: string } | null;
  meta: string[];
  time: string;
  muted?: boolean;
}) {
  return (
    <div
      role="option"
      aria-selected={selected}
      tabIndex={0}
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect();
        }
      }}
      className={cn(
        "flex w-full cursor-pointer items-start gap-2.5 rounded-md px-2 py-3 focus-visible:outline-2 focus-visible:outline-brand",
        selected ? "bg-brand-subtle" : "hover:bg-page",
      )}
    >
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <div className="flex min-w-0 items-center gap-1.5">
          <p className={cn("truncate text-label-md", muted ? "text-secondary" : "text-primary")}>
            {title}
          </p>
          {badge && (
            <p className={cn("shrink-0 text-caption-md whitespace-nowrap", badge.className)}>
              {badge.label}
            </p>
          )}
        </div>
        <p className="flex min-w-0 gap-2.5 text-caption-md text-tertiary">
          {meta.map((text, index) => (
            <span key={index} className={cn(index === 0 ? "min-w-0 truncate" : "shrink-0")}>
              {text}
            </span>
          ))}
        </p>
      </div>
      <p className="shrink-0 text-caption-md whitespace-nowrap text-tertiary">{time}</p>
    </div>
  );
}

export interface VesselReviewListProps {
  tab: ReviewTab;
  count: number;
  pending: ReviewListEntry[];
  resolved: ReviewListEntry[];
  selectedMmsi: number | null;
  onSelect: (mmsi: number) => void;
  message?: ReactNode;
}

export function VesselReviewList({
  tab,
  count,
  pending,
  resolved,
  selectedMmsi,
  onSelect,
  message,
}: VesselReviewListProps) {
  const now = useNow();
  const reference = now === null ? undefined : new Date(now).toISOString();
  const resolvedLabel = tab === "검증 필요" ? "오늘 처리 완료" : "처리 완료";

  return (
    <Card variant="flat" className="w-75 shrink-0 gap-1">
      <div className="flex items-center gap-2 px-2 pb-2">
        <h2 className="text-h4 whitespace-nowrap text-primary">{tab}</h2>
        <span className="text-body-sm text-tertiary">{count}척</span>
      </div>
      <div
        role="listbox"
        aria-label={tab}
        className="flex max-h-160 flex-col gap-1 overflow-y-auto"
      >
        {pending.map(({ item }) => (
          <ListRow
            key={item.mmsi}
            selected={item.mmsi === selectedMmsi}
            onSelect={() => onSelect(item.mmsi)}
            title={item.title}
            badge={scoreBadge(item)}
            meta={[itemSummary(item)]}
            time={formatKstTimeFrom(item.latestAt, reference)}
          />
        ))}
        {tab === "검증 필요" && pending.length === 0 && resolved.length > 0 && (
          <p className="px-2 py-3 text-body-sm text-secondary">검증이 필요한 선박이 없어요</p>
        )}
        {resolved.length > 0 && (pending.length > 0 || tab === "검증 필요") && (
          <p className="px-2 pt-4 pb-1 text-caption-md text-tertiary">{resolvedLabel}</p>
        )}
        {resolved.map(({ item, resolvedBy }) =>
          resolvedBy ? (
            <ListRow
              key={item.mmsi}
              muted
              selected={item.mmsi === selectedMmsi}
              onSelect={() => onSelect(item.mmsi)}
              title={item.title}
              badge={{
                label: `· ${REVIEW_ACTIONS[resolvedBy.action]}`,
                className: "text-tertiary",
              }}
              meta={[resolvedBy.memo, resolvedBy.actor].filter(Boolean)}
              time={formatKstTimeFrom(resolvedBy.recordedAt, reference)}
            />
          ) : null,
        )}
      </div>
      {message}
    </Card>
  );
}
