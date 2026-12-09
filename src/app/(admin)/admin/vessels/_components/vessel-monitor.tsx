"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { Sparkles, X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";

import { llmApi, type VesselFilterResponse, type VesselFilterStatus } from "@/shared/api/llm";
import { Button, Card, ChevronDownIcon, CloseIcon, PageTitle, Tab, TextField } from "@/shared/ui";
import { downloadCsv } from "@/shared/lib/csv";

import { aiAnalysisQueries, toAiAnalysisMap } from "@/app/(admin)/admin/_api/ai-analysis";
import { aisQueries, toShipNameMap } from "@/app/(admin)/admin/_api/ais";
import { mvpQueries } from "@/app/(admin)/admin/_api/mvp";
import { formatKstTime } from "@/app/(admin)/admin/_lib/format";
import { CardMessage } from "@/app/(admin)/admin/_components/card-message";
import { toVesselDetail, toVesselRow } from "./mappers";
import { VESSEL_ZONE_FILTERS, type VesselZoneFilter } from "./types";
import { VesselDetailPanel } from "./vessel-detail-panel";
import { VesselTable } from "./vessel-table";

const ZONE_BY_STATUS: Record<VesselFilterStatus, VesselZoneFilter> = {
  all: "전체",
  under_way: "항해 중",
  stationary: "묘박",
  verification_required: "검증 필요",
};

export function VesselMonitor() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const query = searchParams.get("q")?.trim() ?? "";

  const vesselsQuery = useQuery(mvpQueries.vessels());
  const { data: ais } = useQuery(aisQueries.positions());
  const { data: aiData } = useQuery(aiAnalysisQueries.latest());

  const [zone, setZone] = useState<VesselZoneFilter>("전체");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [nlInput, setNlInput] = useState("");
  const [aiFilter, setAiFilter] = useState<VesselFilterResponse | null>(null);

  const filterMutation = useMutation({
    mutationFn: (q: string) => llmApi.vesselFilter(q),
    onSuccess: (res) => {
      setAiFilter(res);
      setZone(ZONE_BY_STATUS[res.status]);
      setSelectedId(null);
    },
  });

  const names = useMemo(() => (ais ? toShipNameMap(ais) : new Map<number, string>()), [ais]);
  const analyses = useMemo(() => toAiAnalysisMap(aiData), [aiData]);
  const data = vesselsQuery.data;
  const rows = useMemo(
    () =>
      data
        ? data.vessels.map((v) =>
            toVesselRow(v, names, data.evaluated_at_utc, analyses.get(v.mmsi)),
          )
        : [],
    [data, names, analyses],
  );
  const needle = query.toLowerCase();
  const aiNeedle = aiFilter?.keyword.trim().toLowerCase() ?? "";
  const visibleRows = rows.filter((row) => {
    if (zone !== "전체" && row.zone !== zone) return false;
    if (needle && !row.name.toLowerCase().includes(needle) && !row.id.includes(needle))
      return false;
    if (aiNeedle && !row.name.toLowerCase().includes(aiNeedle) && !row.id.includes(aiNeedle))
      return false;
    if (aiFilter) {
      const score = Number.parseInt(row.trust.label, 10);
      if (aiFilter.max_score !== null && (!Number.isFinite(score) || score > aiFilter.max_score))
        return false;
      if (aiFilter.min_score !== null && (!Number.isFinite(score) || score < aiFilter.min_score))
        return false;
    }
    return true;
  });

  const clearQuery = () => {
    const params = new URLSearchParams(searchParams);
    params.delete("q");
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const exportRows = () =>
    downloadCsv(
      `vessels-${data?.evaluated_at_utc.slice(0, 10) ?? "export"}.csv`,
      ["MMSI", "선박", "구역", "항만까지", "SOG/COG", "신뢰도", "AI 판정", "마지막 수신"],
      visibleRows.map((row) => [
        row.id,
        row.name,
        row.zone,
        row.distance,
        `${row.sog} / ${row.cog}`,
        row.trust.label,
        row.ai.label,
        row.lastReceived.label,
      ]),
    );

  const selectedVessel = visibleRows.some((row) => row.id === selectedId)
    ? data?.vessels.find((vessel) => String(vessel.mmsi) === selectedId)
    : undefined;
  const detail =
    data && selectedVessel
      ? toVesselDetail(
          selectedVessel,
          names,
          data.evaluated_at_utc,
          analyses.get(selectedVessel.mmsi),
        )
      : undefined;

  let summary: string[] = ["불러오는 중"];
  if (vesselsQuery.data) {
    const fresh = vesselsQuery.data.vessels.filter((v) => v.freshness === "fresh").length;
    summary = [
      `총 ${rows.length}척`,
      `실시간 수신 ${fresh}척`,
      `마지막 갱신 ${formatKstTime(vesselsQuery.data.evaluated_at_utc)}`,
    ];
  } else if (vesselsQuery.isError) {
    summary = ["갱신 실패"];
  }

  let message = null;
  if (vesselsQuery.isPending) message = <CardMessage message="선박 목록을 불러오는 중" />;
  else if (vesselsQuery.isError)
    message = (
      <CardMessage message="데이터를 불러오지 못했어요" onRetry={() => vesselsQuery.refetch()} />
    );
  else if (visibleRows.length === 0) message = <CardMessage message="해당하는 선박이 없어요" />;

  return (
    <div className="flex flex-1 flex-col gap-5">
      <PageTitle title="선박 모니터링" subtitle={summary} />

      <form
        className="flex flex-wrap items-center gap-2 rounded-xl bg-surface p-3"
        onSubmit={(e) => {
          e.preventDefault();
          const trimmed = nlInput.trim();
          if (trimmed) filterMutation.mutate(trimmed);
        }}
      >
        <Sparkles className="size-4 shrink-0 text-brand" />
        <TextField
          value={nlInput}
          onChange={(e) => setNlInput(e.target.value)}
          placeholder='AI 자연어 검색 (예: "신뢰도 40점 미만 검증 필요 선박 보여줘")'
          aria-label="AI 자연어 선박 필터"
          className="min-w-60 flex-1"
        />
        <Button type="submit" variant="primary" size="sm" disabled={filterMutation.isPending}>
          {filterMutation.isPending ? "분석 중..." : "AI 필터"}
        </Button>
        {aiFilter && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setAiFilter(null);
              setNlInput("");
              setZone("전체");
            }}
          >
            <X className="size-3.5" />
            초기화
          </Button>
        )}
      </form>

      <div className="flex items-end gap-4">
        <div role="tablist" className="flex flex-1 gap-6 border-b border-default">
          {VESSEL_ZONE_FILTERS.map((option) => (
            <Tab
              key={option}
              role="tab"
              variant="underline"
              active={zone === option}
              aria-selected={zone === option}
              onClick={() => {
                setZone(option);
                setSelectedId(null);
              }}
            >
              {option}
            </Tab>
          ))}
        </div>
        <div className="flex items-center gap-2 pb-1.5">
          {query && (
            <Button variant="secondary" size="sm" onClick={clearQuery}>
              검색: {query}
              <CloseIcon />
            </Button>
          )}
          <Button variant="outline" size="sm" className="gap-1.5 pr-2.5 pl-3">
            선종 전체
            <ChevronDownIcon />
          </Button>
        </div>
      </div>

      <div className="flex flex-1 items-stretch gap-5">
        <VesselTable
          vessels={visibleRows}
          total={rows.length}
          selectedId={selectedId}
          onSelect={setSelectedId}
          message={message}
          onExport={exportRows}
        />
        {detail ? (
          <VesselDetailPanel
            detail={detail}
            onClose={() => setSelectedId(null)}
            onShowOnMap={() => router.push(`/admin?vessel=${detail.id}`)}
          />
        ) : (
          <Card
            variant="flat"
            className="w-95 shrink-0 items-center justify-center text-body-sm text-tertiary"
          >
            선박을 선택하면 상세 정보가 표시됩니다.
          </Card>
        )}
      </div>
    </div>
  );
}
