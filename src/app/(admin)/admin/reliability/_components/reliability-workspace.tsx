"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";

import { PageTitle, Tab } from "@/shared/ui";

import { CardMessage } from "@/app/(admin)/admin/_components/card-message";
import { vesselLabel } from "@/app/(admin)/admin/_lib/review";
import { resolvingRecord, useReviewActions } from "@/app/(admin)/admin/_lib/review-actions";
import { useReviewItems } from "@/app/(admin)/admin/_lib/use-review-items";
import { VesselActionPanel } from "./vessel-action-panel";
import { VesselEvidenceCard } from "./vessel-evidence-card";
import { type ReviewListEntry, VesselReviewList } from "./vessel-review-list";

const TABS = ["검증 필요", "처리 완료", "전체"] as const;
type ReviewTab = (typeof TABS)[number];

function HistoryIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" className="size-4">
      <circle cx="8" cy="8.5" r="5.5" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M8 5.5V8.5L10 10"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function parseMmsi(value: string | null) {
  if (!value || !/^\d{1,9}$/.test(value)) return null;
  return Number(value);
}

export function ReliabilityWorkspace() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [tab, setTab] = useState<ReviewTab>("검증 필요");

  const { items, names, isPending, isError, ruleError, aiError, refetch } = useReviewItems();
  const { records, addRecord } = useReviewActions();

  const entries = useMemo<ReviewListEntry[]>(() => {
    const live = items.map((item) => ({ item, resolvedBy: resolvingRecord(item, records) }));
    const seen = new Set(items.map((item) => item.mmsi));
    const cleared: ReviewListEntry[] = [];
    for (const record of records) {
      if (seen.has(record.mmsi)) continue;
      seen.add(record.mmsi);
      cleared.push({
        item: {
          mmsi: record.mmsi,
          name: record.vesselName,
          severity: "warning",
          latestAt: record.recordedAt,
          signature: record.signature ?? "",
          title: record.vesselName,
          meta: "",
        },
        resolvedBy: record,
      });
    }
    return [...live, ...cleared];
  }, [items, records]);
  const pendingCount = entries.filter((entry) => !entry.resolvedBy).length;
  const visible = entries.filter((entry) => {
    if (tab === "검증 필요") return !entry.resolvedBy;
    if (tab === "처리 완료") return entry.resolvedBy !== undefined;
    return true;
  });

  const requestedMmsi = parseMmsi(searchParams.get("mmsi"));
  const selectedMmsi = requestedMmsi ?? visible[0]?.item.mmsi ?? null;
  const selectedEntry = entries.find((entry) => entry.item.mmsi === selectedMmsi);
  const selectedName =
    selectedMmsi === null ? null : (selectedEntry?.item.name ?? vesselLabel(selectedMmsi, names));

  const select = (mmsi: number) => {
    const params = new URLSearchParams(searchParams);
    params.set("mmsi", String(mmsi));
    router.replace(`${pathname}?${params}`, { scroll: false });
  };

  let message = null;
  if (isPending) message = <CardMessage message="검증 대상을 불러오는 중" />;
  else if (isError)
    message = <CardMessage message="데이터를 불러오지 못했어요" onRetry={() => refetch()} />;
  else if (visible.length === 0)
    message = (
      <CardMessage
        message={tab === "처리 완료" ? "처리한 선박이 없어요" : "검증이 필요한 선박이 없어요"}
      />
    );

  let warning: string | null = null;
  if (!isError && ruleError) warning = "규칙 기반 경고를 불러오지 못해 AI 경고만 표시합니다";
  else if (!isError && aiError) warning = "AI 판정을 불러오지 못해 규칙 기반 경고만 표시합니다";

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <PageTitle
          title="신뢰도 검사"
          subtitle={`기준 40점 미만 · 항적 이상 · AI 경고 · 검증 필요 ${isPending ? "—" : pendingCount}척`}
        />
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setTab("처리 완료")}
            className="flex h-10 items-center gap-2 px-5 text-label-md whitespace-nowrap text-secondary"
          >
            조치 이력
            <HistoryIcon />
          </button>
          <div role="tablist" className="flex items-center gap-1 rounded-md bg-surface p-1.5">
            {TABS.map((label) => (
              <Tab
                key={label}
                role="tab"
                aria-selected={tab === label}
                active={tab === label}
                onClick={() => setTab(label)}
              >
                {label}
              </Tab>
            ))}
          </div>
        </div>
      </div>

      {warning && <p className="text-body-sm text-warning">{warning}</p>}

      <div className="flex items-start gap-4">
        <VesselReviewList
          title={tab}
          entries={visible}
          selectedMmsi={selectedMmsi}
          onSelect={select}
          message={message}
        />
        {selectedMmsi !== null && selectedName !== null ? (
          <>
            <VesselEvidenceCard
              key={`evidence-${selectedMmsi}`}
              mmsi={selectedMmsi}
              name={selectedName}
              item={selectedEntry?.item}
            />
            <VesselActionPanel
              key={`action-${selectedMmsi}`}
              mmsi={selectedMmsi}
              name={selectedName}
              item={selectedEntry?.item}
              resolved={selectedEntry?.resolvedBy !== undefined}
              records={records.filter((record) => record.mmsi === selectedMmsi)}
              onRecorded={addRecord}
            />
          </>
        ) : (
          <div className="flex min-h-100 flex-1 items-center justify-center rounded-2xl border border-default bg-surface text-body-sm text-tertiary">
            선박을 선택하면 근거와 조치가 표시됩니다.
          </div>
        )}
      </div>
    </div>
  );
}
