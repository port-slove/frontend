"use client";

import { useQuery } from "@tanstack/react-query";

import { opsQueries } from "@/shared/api/ops";
import { cn } from "@/shared/lib/cn";

// 값 색: 결과 유형별 상태색
const VALUE_TONE: Record<string, string> = {
  수용: "text-success",
  "조정 요청": "text-warning",
  "수용 불가": "text-error",
};

const SUB_TONE: Record<string, string> = {
  수용: "text-success",
};

export function HistoryStats() {
  const { data } = useQuery(opsQueries.recommendationHistory());
  const stats = data?.stats ?? [];

  return (
    <div className="flex w-full items-stretch rounded-2xl bg-surface">
      {stats.map((stat, index) => (
        <div
          key={stat.label}
          className={cn(
            "flex min-w-0 flex-1 flex-col gap-1 px-6 py-5",
            index < stats.length - 1 && "border-r border-default",
          )}
        >
          <p className="text-caption-md whitespace-nowrap text-secondary">{stat.label}</p>
          <div className="flex items-end gap-1 whitespace-nowrap">
            <p className={cn("text-h2", VALUE_TONE[stat.label] ?? "text-primary")}>{stat.value}</p>
            {stat.unit && <p className="pb-1 text-body-sm text-secondary">{stat.unit}</p>}
          </div>
          {stat.sub && (
            <p
              className={cn(
                "text-caption-md whitespace-nowrap",
                SUB_TONE[stat.label] ?? "text-tertiary",
              )}
            >
              {stat.sub}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}
