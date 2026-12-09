"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";

import { Button, PageTitle } from "@/shared/ui";
import { cn } from "@/shared/lib/cn";

import { CardMessage } from "@/app/(admin)/admin/_components/card-message";
import { vesselLabel } from "@/app/(admin)/admin/_lib/review";
import { resolvingRecord, useReviewActions } from "@/app/(admin)/admin/_lib/review-actions";
import { useReviewItems } from "@/app/(admin)/admin/_lib/use-review-items";
import { VesselActionPanel } from "./vessel-action-panel";
import { VesselEvidenceCard } from "./vessel-evidence-card";
import { type ReviewListEntry, type ReviewTab, VesselReviewList } from "./vessel-review-list";
import { VesselXaiPanel } from "./vessel-xai-panel";

const TABS = ["검증 필요", "처리 완료", "전체"] as const satisfies readonly ReviewTab[];

function parseMmsi(value: string | null) {
  if (!value || !/^\d{1,9}$/.test(value)) return null;
  return Number(value);
}

const kstDate = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul" });

function isToday(iso: string) {
  return kstDate.format(new Date(iso)) === kstDate.format(new Date());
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

  const pending = entries.filter((entry) => !entry.resolvedBy);
  const resolved = entries.filter((entry) => entry.resolvedBy !== undefined);
  // 검증 필요 탭은 오늘 처리한 선박을 아래에 함께 보여줍니다.
  const visibleResolved =
    tab === "검증 필요"
      ? resolved.filter((entry) => entry.resolvedBy && isToday(entry.resolvedBy.recordedAt))
      : resolved;
  const visiblePending = tab === "처리 완료" ? [] : pending;
  const visible = [...visiblePending, ...visibleResolved];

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
    <div className="flex flex-col gap-5">
      <div className="flex items-end gap-4">
        <PageTitle
          title="신뢰도 검사"
          subtitle={[
            "기준 40점 미만 또는 항적·AI 이상",
            `검증 필요 ${isPending ? "—" : pending.length}척`,
          ]}
          className="flex-1"
        />
        <Button variant="outline" size="sm" onClick={() => setTab("처리 완료")}>
          조치 이력
        </Button>
      </div>

      <div role="tablist" className="flex items-start gap-6 border-b border-default">
        {TABS.map((label) => {
          const active = tab === label;
          return (
            <button
              key={label}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(label)}
              className={cn(
                "-mb-px border-b-2 pt-2 pb-2.5 text-label-md whitespace-nowrap",
                active ? "border-brand text-primary" : "border-transparent text-tertiary",
              )}
            >
              {label}
            </button>
          );
        })}
      </div>

      {warning && <p className="text-body-sm text-warning">{warning}</p>}

      <div className="flex items-start gap-5">
        <VesselReviewList
          tab={tab}
          count={tab === "처리 완료" ? resolved.length : pending.length}
          pending={visiblePending}
          resolved={visibleResolved}
          selectedMmsi={selectedMmsi}
          onSelect={select}
          message={message}
        />
        {selectedMmsi !== null && selectedName !== null ? (
          <>
            <div className="flex min-w-0 flex-1 flex-col gap-5">
              <VesselEvidenceCard
                key={`evidence-${selectedMmsi}`}
                mmsi={selectedMmsi}
                name={selectedName}
                item={selectedEntry?.item}
              />
              <VesselXaiPanel key={`xai-${selectedMmsi}`} mmsi={selectedMmsi} />
            </div>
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
          <div className="flex min-h-100 flex-1 items-center justify-center rounded-2xl bg-surface text-body-sm text-tertiary">
            선박을 선택하면 근거와 조치가 표시됩니다.
          </div>
        )}
      </div>
    </div>
  );
}
