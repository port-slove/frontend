"use client";

import type { ReactNode } from "react";

import { AlertItem, CardHeader } from "@/shared/ui";
import { cn } from "@/shared/lib/cn";
import { useNow } from "@/shared/lib/use-now";

import { formatKstTimeFrom } from "@/app/(admin)/admin/_lib/format";
import type { ReviewItem } from "@/app/(admin)/admin/_lib/review";
import { REVIEW_ACTIONS, type ReviewActionRecord } from "@/app/(admin)/admin/_lib/review-actions";

function WarningIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" className="size-5">
      <path
        d="M10 3.5 2.5 16h15L10 3.5Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path d="M10 8v3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="10" cy="13.5" r="0.75" fill="currentColor" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" className="size-5">
      <path
        d="m4 10.5 4 4 8-9"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export interface ReviewListEntry {
  item: ReviewItem;
  resolvedBy?: ReviewActionRecord;
}

export interface VesselReviewListProps {
  title: string;
  entries: ReviewListEntry[];
  selectedMmsi: number | null;
  onSelect: (mmsi: number) => void;
  message?: ReactNode;
}

export function VesselReviewList({
  title,
  entries,
  selectedMmsi,
  onSelect,
  message,
}: VesselReviewListProps) {
  const now = useNow();
  const reference = now === null ? undefined : new Date(now).toISOString();

  return (
    <div className="flex w-90 shrink-0 flex-col gap-2 rounded-2xl border border-default bg-surface p-4">
      <CardHeader
        title={title}
        badge={<span className="text-label-sm text-secondary">{entries.length}건</span>}
      />
      <div role="listbox" aria-label={title} className="flex max-h-160 flex-col overflow-y-auto">
        {entries.map(({ item, resolvedBy }) => {
          const selected = item.mmsi === selectedMmsi;
          return (
            <div
              key={item.mmsi}
              role="option"
              aria-selected={selected}
              tabIndex={0}
              onClick={() => onSelect(item.mmsi)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelect(item.mmsi);
                }
              }}
              className={cn(
                "cursor-pointer rounded-xl px-3 py-1 focus-visible:outline-2 focus-visible:outline-brand",
                selected ? "bg-brand-subtle" : "hover:bg-page",
              )}
            >
              {resolvedBy ? (
                <AlertItem
                  severity="success"
                  icon={<CheckIcon />}
                  title={`${item.title} · ${REVIEW_ACTIONS[resolvedBy.action]}`}
                  meta={[resolvedBy.memo, resolvedBy.actor].filter(Boolean).join(" · ")}
                  time={formatKstTimeFrom(resolvedBy.recordedAt, reference)}
                />
              ) : (
                <AlertItem
                  severity={item.severity}
                  icon={<WarningIcon />}
                  title={item.title}
                  meta={item.meta}
                  time={formatKstTimeFrom(item.latestAt, reference)}
                />
              )}
            </div>
          );
        })}
      </div>
      {message}
    </div>
  );
}
