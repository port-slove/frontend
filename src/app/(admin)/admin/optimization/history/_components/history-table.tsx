"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { type HistoryResult, opsQueries } from "@/shared/api/ops";
import { Button, Chip, type ChipTone } from "@/shared/ui";
import { cn } from "@/shared/lib/cn";
import { HistoryFilters } from "./history-filters";

const RESULT_TONE: Record<HistoryResult, ChipTone> = {
  수용: "success",
  "조정 요청": "warning",
  "수용 불가": "error",
  "자동 보류": "error",
  미응답: "neutral",
};

// 첫·마지막 열 너비는 행 좌우 여백 16px 포함
const COLUMNS = [
  { label: "보낸 시각", className: "w-26.5 pl-4" },
  { label: "선박", className: "" },
  { label: "권고", className: "w-37.5" },
  { label: "Target ETA", className: "w-30" },
  { label: "결과", className: "w-27.5" },
  { label: "응답", className: "w-17.5" },
  { label: "담당", className: "w-22.5" },
  { label: "비고", className: "w-49 pr-4" },
];

const cellClass = "h-13 text-body-sm whitespace-nowrap";

const kstDateDot = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Seoul" });

export function HistoryTable() {
  const { data, isPending } = useQuery(opsQueries.recommendationHistory());
  const rows = useMemo(() => data?.rows ?? [], [data]);

  const [dateMode, setDateMode] = useState<"all" | "today">("all");
  const [resultFilter, setResultFilter] = useState<"전체" | HistoryResult>("전체");
  const [berthFilter, setBerthFilter] = useState("전체");
  const [search, setSearch] = useState("");

  const [todayIso, setTodayIso] = useState("");
  const todayLabel = todayIso ? todayIso.replaceAll("-", ".") : "";
  const handleDateModeChange = (mode: "all" | "today") => {
    if (mode === "today" && !todayIso) {
      setTodayIso(kstDateDot.format(new Date()));
    }
    setDateMode(mode);
  };

  const berthOptions = useMemo(() => {
    const set = new Set<string>();
    for (const row of rows) {
      const match = row.target_eta.match(/\b([A-Z]\d+|B\d+|선석\s*\S+)/i);
      if (match?.[1]) set.add(match[1]);
    }
    return [...set].sort();
  }, [rows]);

  const filteredRows = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return rows.filter((row) => {
      if (dateMode === "today") {
        const sentKst = row.sent_at_utc ? kstDateDot.format(new Date(row.sent_at_utc)) : "";
        if (sentKst !== todayIso) return false;
      }
      if (resultFilter !== "전체" && row.result !== resultFilter) return false;
      if (berthFilter !== "전체" && !row.target_eta.includes(berthFilter)) return false;
      if (
        needle &&
        !row.name.toLowerCase().includes(needle) &&
        !String(row.mmsi).includes(needle)
      ) {
        return false;
      }
      return true;
    });
  }, [rows, dateMode, todayIso, resultFilter, berthFilter, search]);

  return (
    <>
      <HistoryFilters
        dateMode={dateMode}
        onDateModeChange={handleDateModeChange}
        todayLabel={todayLabel}
        result={resultFilter}
        onResultChange={setResultFilter}
        berth={berthFilter}
        berthOptions={berthOptions}
        onBerthChange={setBerthFilter}
        search={search}
        onSearchChange={setSearch}
      />
      <table className="w-full table-fixed">
        <thead>
          <tr>
            {COLUMNS.map((column) => (
              <th
                key={column.label}
                scope="col"
                className={cn(
                  "h-10 bg-page text-left text-label-sm whitespace-nowrap text-secondary first:rounded-l-md last:rounded-r-md",
                  column.className,
                )}
              >
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {isPending && (
            <tr>
              <td colSpan={COLUMNS.length} className="py-8 text-center text-body-sm text-secondary">
                권고 이력을 불러오는 중...
              </td>
            </tr>
          )}
          {!isPending && filteredRows.length === 0 && (
            <tr>
              <td colSpan={COLUMNS.length} className="py-8 text-center text-body-sm text-secondary">
                조건에 맞는 권고 이력이 없습니다.
              </td>
            </tr>
          )}
          {!isPending &&
            filteredRows.map((row) => (
              <tr key={row.id} className="border-b border-default">
                <td className={cn(cellClass, "pl-4 text-secondary")}>{row.sent_at}</td>
                <td className={cn(cellClass, "truncate pr-2 text-label-md text-primary")}>
                  {row.name}
                </td>
                <td className={cn(cellClass, "text-primary")}>{row.recommendation}</td>
                <td className={cn(cellClass, "text-label-md text-primary")}>{row.target_eta}</td>
                <td className={cellClass}>
                  <Chip variant="status" tone={RESULT_TONE[row.result]}>
                    {row.result}
                  </Chip>
                </td>
                <td className={cn(cellClass, "text-secondary")}>{row.response}</td>
                <td className={cn(cellClass, "text-secondary")}>{row.owner}</td>
                <td className={cn(cellClass, "truncate pr-4 text-secondary")}>{row.note}</td>
              </tr>
            ))}
        </tbody>
      </table>
      <div className="flex items-center justify-between pt-3">
        <p className="text-caption-md text-secondary">총 {rows.length}건</p>
        <div className="flex items-center gap-1.5">
          <Button variant="outline" size="sm" disabled>
            이전
          </Button>
          <Button variant="outline" size="sm" disabled>
            다음
          </Button>
        </div>
      </div>
    </>
  );
}
